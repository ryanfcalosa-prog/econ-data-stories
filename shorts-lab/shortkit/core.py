"""shortkit.core: flat-vector Shorts renderer (PIL + ffmpeg, CPU only).

Everything is drawn at SS x resolution and box-reduced per frame for clean
anti-aliased edges. A video is a list of Scene objects; each scene draws its
illustration for progress p in [0, 1] and carries a two-line caption
(small line + big coloured keyword line), the format of the reference style.
"""
from __future__ import annotations

import json
import math
import os
import subprocess
from dataclasses import dataclass, field
from typing import Callable, Optional

from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
SS = 2  # supersampling factor
FPS = 30
GAP = 0.22  # pause after each spoken line (TTS silence is trimmed)
LOUDNESS = -14  # LUFS target, YouTube only turns loud videos down
HERE = os.path.dirname(os.path.abspath(__file__))
FONT_DIR = os.path.join(HERE, "fonts")

# palette: flat pastels + one ink colour for outlines
INK = (38, 40, 58)
CREAM = (250, 243, 230)
WHITE = (255, 255, 255)
YELLOW = (255, 204, 77)
ORANGE = (255, 140, 66)
RED = (232, 72, 85)
GREEN = (88, 196, 140)
TEAL = (64, 170, 190)
BLUE = (86, 130, 230)
PURPLE = (150, 110, 210)
PINK = (255, 170, 185)
GREY = (170, 172, 185)
SKY = (205, 232, 245)
MINT = (214, 242, 226)
PEACH = (255, 228, 210)
LILAC = (232, 224, 248)

_font_cache: dict = {}


def font(size: int, weight: str = "Black") -> ImageFont.FreeTypeFont:
    key = (size, weight)
    if key not in _font_cache:
        _font_cache[key] = ImageFont.truetype(
            os.path.join(FONT_DIR, f"Inter-{weight}.otf"), size * SS)
    return _font_cache[key]


# ---------- easing ----------
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease_out(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3


def ease_in_out(x):
    x = clamp(x)
    return 3 * x * x - 2 * x * x * x


def ease_back(x, s=1.70158):
    x = clamp(x)
    x -= 1
    return x * x * ((s + 1) * x + s) + 1


def seg(p, a, b):
    """local progress of p inside window [a, b]"""
    return clamp((p - a) / max(1e-6, b - a))


def lerp(a, b, t):
    return a + (b - a) * t


def mix(c1, c2, t):
    return tuple(int(lerp(x, y, t)) for x, y in zip(c1, c2))


# ---------- drawing helpers (coordinates in 1080x1920 space) ----------
class Pen:
    """Thin wrapper so scene code uses 1x coordinates while drawing at SS."""

    def __init__(self, img: Image.Image):
        self.img = img
        self.d = ImageDraw.Draw(img)

    @staticmethod
    def _s(v):
        return [c * SS for c in v]

    def circle(self, cx, cy, r, fill=None, outline=INK, width=8):
        self.d.ellipse(self._s((cx - r, cy - r, cx + r, cy + r)), fill=fill,
                       outline=outline, width=int(width * SS) if outline else 0)

    def ellipse(self, box, fill=None, outline=INK, width=8):
        self.d.ellipse(self._s(box), fill=fill, outline=outline,
                       width=int(width * SS) if outline else 0)

    def rect(self, box, fill=None, outline=INK, width=8, r=0):
        if r:
            self.d.rounded_rectangle(self._s(box), radius=r * SS, fill=fill,
                                     outline=outline,
                                     width=int(width * SS) if outline else 0)
        else:
            self.d.rectangle(self._s(box), fill=fill, outline=outline,
                             width=int(width * SS) if outline else 0)

    def poly(self, pts, fill=None, outline=INK, width=8):
        sp = [(x * SS, y * SS) for x, y in pts]
        self.d.polygon(sp, fill=fill)
        if outline:
            self.line(list(pts) + [pts[0]], outline, width)

    def line(self, pts, color=INK, width=8):
        sp = [(x * SS, y * SS) for x, y in pts]
        self.d.line(sp, fill=color, width=int(width * SS), joint="curve")
        r = width * SS / 2
        for x, y in (sp[0], sp[-1]):
            self.d.ellipse((x - r, y - r, x + r, y + r), fill=color)

    def arc(self, box, start, end, color=INK, width=8):
        self.d.arc(self._s(box), start, end, fill=color, width=int(width * SS))

    def arrow(self, x1, y1, x2, y2, t=1.0, color=INK, width=10, head=28):
        """arrow that draws itself in as t goes 0 -> 1"""
        if t <= 0:
            return
        x2 = lerp(x1, x2, t)
        y2 = lerp(y1, y2, t)
        self.line([(x1, y1), (x2, y2)], color, width)
        ang = math.atan2(y2 - y1, x2 - x1)
        p1 = (x2 + head * math.cos(ang), y2 + head * math.sin(ang))
        p2 = (x2 + head * 0.9 * math.cos(ang + 2.5), y2 + head * 0.9 * math.sin(ang + 2.5))
        p3 = (x2 + head * 0.9 * math.cos(ang - 2.5), y2 + head * 0.9 * math.sin(ang - 2.5))
        self.poly([p1, p2, p3], fill=color, outline=None)

    def text(self, x, y, s, size=48, color=INK, weight="Bold", anchor="mm",
             stroke=0, stroke_color=WHITE):
        if size < 4:
            return
        self.d.text((x * SS, y * SS), s, font=font(size, weight), fill=color,
                    anchor=anchor, stroke_width=int(stroke * SS),
                    stroke_fill=stroke_color)

    def text_width(self, s, size, weight="Bold"):
        return self.d.textlength(s, font=font(size, weight)) / SS

    def label(self, x, y, s, size=40, fill=WHITE, color=INK, pad=18, t=1.0):
        """rounded pill label that pops in with t"""
        if t <= 0:
            return
        k = ease_back(t)
        w = self.text_width(s, size) + pad * 2
        h = size + pad * 1.4
        w2, h2 = w * k / 2, h * k / 2
        self.rect((x - w2, y - h2, x + w2, y + h2), fill=fill, outline=INK,
                  width=6, r=int(h2))
        if k > 0.6:
            self.text(x, y, s, size=int(size * k), color=color)


def wrap(pen: Pen, s: str, size: int, max_w: float, weight="Black"):
    words, lines, cur = s.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if pen.text_width(t, size, weight) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w_
    if cur:
        lines.append(cur)
    return lines


def draw_caption(pen: Pen, small: str, big: str, color, t_local: float,
                 y=1290):
    """small white line + big coloured keyword line, popping in."""
    k1 = ease_out(seg(t_local, 0.0, 0.25))
    k2 = ease_back(seg(t_local, 0.12, 0.45))
    if k1 > 0:
        pen.text(W / 2, y - 20 * (1 - k1), small, size=50, color=WHITE,
                 weight="Bold", stroke=5, stroke_color=INK)
    if k2 > 0:
        # centred at x=540, so 760 px keeps it left of the Shorts buttons (x>930)
        size, max_w = 104, 760
        lines = wrap(pen, big, size, max_w)
        while size > 60 and (len(lines) > 2 or
                             max(pen.text_width(ln, size, "Black") for ln in lines) > max_w):
            size -= 6
            lines = wrap(pen, big, size, max_w)
        s = int(size * (0.6 + 0.4 * k2))
        for i, ln in enumerate(lines):
            pen.text(W / 2, y + 95 + i * (size + 8), ln, size=s, color=color,
                     weight="Black", stroke=6, stroke_color=INK)


# ---------- scenes & timeline ----------
@dataclass
class Scene:
    narration: str
    small: str
    big: str
    draw: Callable  # draw(pen, p, t) ; p progress in scene, t seconds in scene
    bg: tuple = CREAM
    color: tuple = YELLOW
    source: str = ""
    clip: Optional[str] = None  # optional AI clip (e.g. LTX) used as background
    duration: float = 0.0
    audio: Optional[str] = None


def estimate_duration(text: str, wps: float = 2.6) -> float:
    return max(2.5, len(text.split()) / wps + 0.35)


def load_timings(scenes, timing_json: Optional[str]):
    """timing_json: list of {"wav": path, "duration": s} from the TTS step."""
    if timing_json and os.path.exists(timing_json):
        data = json.load(open(timing_json))
        for sc, tm in zip(scenes, data):
            sc.duration = float(tm["duration"]) + GAP
            sc.audio = tm.get("wav")
    for sc in scenes:
        if not sc.duration:
            sc.duration = estimate_duration(sc.narration)


class ClipReader:
    """Streams frames of a background clip, cover-cropped to W x H."""

    def __init__(self, path, fit=None):
        # fit: scene length; a longer clip is sped up so its ending (the payoff) is shown
        speed = ""
        if fit:
            try:
                dur = float(subprocess.run(
                    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                     "csv=p=0", path], capture_output=True, text=True).stdout.strip())
                if dur > fit + 0.1:
                    speed = f"setpts=PTS*{fit / dur:.4f},"
            except ValueError:
                pass
        self.proc = subprocess.Popen(
            ["ffmpeg", "-v", "error", "-i", path, "-vf",
             f"{speed}scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS}",
             "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
            stdout=subprocess.PIPE)
        self.last = None

    def next(self):
        buf = self.proc.stdout.read(W * H * 3)
        if len(buf) == W * H * 3:
            self.last = Image.frombytes("RGB", (W, H), buf)
        return self.last  # hold last frame if the clip is shorter


def caption_panel(img, y0=1150, y1=1630, alpha=0.55):
    """darken a rounded band behind the caption so it reads over AI clips."""
    box = (40 * SS, y0 * SS, (W - 40) * SS, y1 * SS)
    region = img.crop(box)
    dark = Image.new("RGB", region.size, INK)
    mask = Image.new("L", region.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, *region.size), radius=60 * SS,
                                           fill=int(255 * alpha))
    img.paste(Image.composite(dark, region, mask), box[:2])


TRANSITION = 0.28  # seconds of whip-slide between scenes
ZOOM = 0.07        # slow push-in per scene ("camera" move)


def camera(img, p, idx):
    """slow push-in (alternating left/right drift) on the picture."""
    z = 1 + ZOOM * ease_in_out(p)
    w, h = img.size
    cw, ch = w / z, h / z
    drift = (1 if idx % 2 else -1) * (w - cw) * 0.15 * p
    cx = w / 2 + drift
    cy = h * 0.36  # zoom toward the illustration, not the captions
    left = min(max(0, cx - cw / 2), w - cw)
    top = min(max(0, cy - ch * 0.36), h - ch)
    return img.resize((w, h), Image.BILINEAR, box=(left, top, left + cw, top + ch))


def slide_in(prev, new, k):
    """new scene whips in from the right while the old one leaves to the left."""
    e = ease_out(k)
    w, h = new.size
    off = int(w * (1 - e))
    out = Image.new("RGB", (w, h))
    out.paste(prev, (off - w, 0))
    out.paste(new, (off, 0))
    return out


def progress_bar(pen: Pen, frac: float):
    pen.rect((0, 0, W, 14), fill=(255, 255, 255), outline=None)
    pen.rect((0, 0, W * frac, 14), fill=YELLOW, outline=None)


def render(scenes, out_path, timing_json=None, music=None, footer=""):
    load_timings(scenes, timing_json)
    total = sum(s.duration for s in scenes)
    n_total = int(round(total * FPS))
    tmp_video = out_path + ".noaudio.mp4"
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264",
         "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", tmp_video],
        stdin=subprocess.PIPE)
    fi = 0
    prev_last = None
    for sc in scenes:
        n = int(round(sc.duration * FPS))
        reader = ClipReader(sc.clip, fit=sc.duration) if sc.clip else None
        for i in range(n):
            t = i / FPS
            p = i / max(1, n - 1)
            if reader:
                base = reader.next()
                img = base.resize((W * SS, H * SS)) if base else Image.new("RGB", (W * SS, H * SS), sc.bg)
            else:
                img = Image.new("RGB", (W * SS, H * SS), sc.bg)
            if reader:
                caption_panel(img)
            pen = Pen(img)
            sc.draw(pen, p, t)
            if not reader:
                img = camera(img, p, scenes.index(sc))
                if prev_last is not None and t < TRANSITION:
                    img = slide_in(prev_last, img, t / TRANSITION)
                if i == n - 1:
                    prev_last = img.copy()
                pen = Pen(img)
            else:
                prev_last = None
            # dark accents (blue/purple) fade on the dark panel: lighten them over clips
            cap = mix(sc.color, WHITE, 0.45) if reader and sum(sc.color) < 520 else sc.color
            # first scene: caption already fully shown on frame 0 (it doubles as the thumbnail)
            draw_caption(pen, sc.small, sc.big, cap, t + (1.0 if fi == i and scenes.index(sc) == 0 else 0.0))
            if sc.source:
                pen.text(W / 2, 1205, sc.source, size=28, color=INK,
                         weight="SemiBold", stroke=4, stroke_color=WHITE)
            progress_bar(pen, (fi + 1) / n_total)
            ff.stdin.write(img.reduce(SS).tobytes())
            fi += 1
        if reader:
            reader.proc.kill()
    ff.stdin.close()
    ff.wait()

    # audio: concatenate per-scene wavs padded to scene length
    wavs = [s for s in scenes if s.audio and os.path.exists(s.audio)]
    if len(wavs) == len(scenes):
        inputs, filt = [], []
        for k, s in enumerate(scenes):
            inputs += ["-i", s.audio]
            filt.append(f"[{k}:a]aresample=48000,apad=whole_dur={s.duration:.3f}[a{k}]")
        filt.append("".join(f"[a{k}]" for k in range(len(scenes))) +
                    f"concat=n={len(scenes)}:v=0:a=1,loudnorm=I={LOUDNESS}:TP=-1.5:LRA=11[voice]")
        subprocess.run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex",
                        ";".join(filt), "-map", "[voice]", out_path + ".voice.wav"],
                       check=True)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp_video, "-i",
                        out_path + ".voice.wav", "-c:v", "copy", "-c:a", "aac",
                        "-b:a", "192k", "-shortest", out_path], check=True)
        os.remove(out_path + ".voice.wav")
        os.remove(tmp_video)
    else:
        os.replace(tmp_video, out_path)
    return total

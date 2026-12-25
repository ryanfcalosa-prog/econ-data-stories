"""Vertical Shorts (1080x1920) cut from a motion story.

Each Short reuses the long video's templates: a hook title on top, the 16:9 scene scaled into the
middle, and big word-by-word captions below. A story may carry

  "shorts": [{"title": "...", "hook": "34 YEARS", "hook_sub": "TO GET BACK", "description": "...",
              "scenes": [{"from": 0, "narration": "optional rewrite", ...param overrides},
                         ...,
                         {"type": "end", "narration": "...", "line": "...", "ask": "...", ...}]}]

`from` copies a scene of the long story; any other key overrides it. The last scene must be `end`.

python -m econpipe.motion_short story.json OUTDIR --work DIR [--seed N] [--stills]
"""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from . import motion as M

SW, SH = 1080, 1920
TOP, MID_H = 560, 608          # scene band: 1080x608 at y=560


def short_story(story: dict, sh: dict) -> dict:
    scenes = []
    for sc in sh["scenes"]:
        base = dict(story["scenes"][sc["from"]]) if "from" in sc else {}
        base.update({k: v for k, v in sc.items() if k != "from"})
        base.pop("chapter", None)
        scenes.append(base)
    return {"meta": {"title": sh["title"]}, "series": story.get("series", {}), "scenes": scenes}


def validate(story: dict) -> list[str]:
    probs = []
    for k, sh in enumerate(story.get("shorts", [])):
        for p in M.validate(short_story(story, sh)):
            probs.append(f"short {k}: {p}")
        if len(sh.get("title", "")) > 90: probs.append(f"short {k}: title too long")
    return probs


def _chunks(text: str, n: int = 4) -> list[str]:
    w = text.split(); return [" ".join(w[i:i + n]) for i in range(0, len(w), n)]


def caption_at(scenes, gt):
    for c in scenes:
        if c.start <= gt < c.start + c.dur:
            lt = gt - c.start - c.lead
            if lt < 0 or lt > c.speech: return ""
            ch = _chunks(c.s["narration"]); txt = c.s["narration"]
            # place chunks by character position, same approximation as cue timing
            pos, starts = 0, []
            for x in ch: starts.append(c.speech * pos / max(1, len(txt))); pos += len(x) + 1
            i = max(j for j, s in enumerate(starts) if s <= lt)
            return ch[i]
    return ""


def wrap(d, text, font, width):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= width or not cur: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines


def frame(scenes, gt, total, sh, bg_static):
    img = bg_static.copy(); d = ImageDraw.Draw(img)
    land = M.render_at(scenes, gt, total).resize((SW, MID_H), Image.LANCZOS)
    img.paste(land, (0, TOP))
    cap = caption_at(scenes, gt)
    if cap:
        f = M.F("InterDisplay-Black", 74)
        y = 1300
        for ln in wrap(d, cap.upper(), f, 960):
            d.text((SW // 2, y), ln, font=f, fill=M.NAVY, anchor="mm"); y += 92
    d.rectangle((0, SH - 12, int(SW * gt / total), SH), fill=M.RED)
    return img


def static_bg(sh):
    img = Image.new("RGB", (SW, SH), M.BG); d = ImageDraw.Draw(img)
    M.spaced(d, (SW // 2, 150), "MEDIAN WORLD", M.F("Inter-SemiBold", 30), M.GREY, track=6, anchor="m")
    f = M.F("InterDisplay-Black", 120)
    hook = sh.get("hook", "")
    while d.textlength(hook, font=f) > 980 and f.size > 70: f = M.F("InterDisplay-Black", f.size - 6)
    d.text((SW // 2, 320), hook, font=f, fill=M.RED, anchor="mm")
    if sh.get("hook_sub"):
        M.spaced(d, (SW // 2, 450), sh["hook_sub"].upper(), M.F("Inter-Bold", 44), M.NAVY, track=5, anchor="m")
    d.rectangle((0, TOP - 4, SW, TOP), fill=M.NAVY); d.rectangle((0, TOP + MID_H, SW, TOP + MID_H + 4), fill=M.NAVY)
    return img


def render(story: dict, k: int, out_mp4: Path, cfg_voice: dict, workdir: Path, seed: int = 7, stills: Path | None = None):
    import soundfile as sf
    from . import music
    sh = story["shorts"][k]; st = short_story(story, sh)
    probs = M.validate(st)
    if probs: raise ValueError("short invalid: " + "; ".join(probs[:5]))
    speech = M.narrate(st, workdir, cfg_voice)
    scenes = M.build(st, [s for _, s in speech]); total = scenes[-1].start + scenes[-1].dur
    bg = static_bg(sh)
    if stills:
        stills.mkdir(parents=True, exist_ok=True)
        for i, c in enumerate(scenes):
            frame(scenes, c.start + c.dur * 0.6, total, sh, bg).save(stills / f"short{k}_{i:02d}.jpg", quality=85)
        return {"duration": total}
    SR = 24000
    nar = np.zeros(int((total + 0.5) * SR), np.float32)
    for (a, _), c in zip(speech, scenes):
        o = int((c.start + M.LEAD) * SR); nar[o:o + len(a)] += a
    wav = workdir / f"short{k}_mix.wav"; sf.write(wav, music.mix(nar, seed=seed), SR)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{SW}x{SH}",
                          "-r", str(M.FPS), "-i", "-", "-i", str(wav), "-c:v", "libx264", "-preset", "medium", "-crf", "21",
                          "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart",
                          str(out_mp4)], stdin=subprocess.PIPE)
    for f in range(int(total * M.FPS)):
        p.stdin.write(frame(scenes, f / M.FPS, total, sh, bg).tobytes())
    p.stdin.close()
    if p.wait() != 0: raise RuntimeError("ffmpeg failed")
    return {"duration": total}


if __name__ == "__main__":
    import argparse
    from .config import settings
    ap = argparse.ArgumentParser()
    ap.add_argument("story"); ap.add_argument("outdir")
    ap.add_argument("--work", default="/tmp/motion-work"); ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--stills", action="store_true"); ap.add_argument("--only", type=int, default=None)
    a = ap.parse_args()
    st = json.loads(Path(a.story).read_text()); st = st.get("motion", st)
    out = Path(a.outdir); out.mkdir(parents=True, exist_ok=True)
    for k in range(len(st.get("shorts", []))):
        if a.only is not None and k != a.only: continue
        r = render(st, k, out / f"short_{k + 1}.mp4", settings()["voice"], Path(a.work), seed=a.seed + 100 + k,
                   stills=out / "stills" if a.stills else None)
        print(k, r)

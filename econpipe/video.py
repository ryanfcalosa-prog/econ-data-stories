"""Assembly with MoviePy (per-scene clips, rendered lazily to keep memory low)
and ffmpeg (lossless concat + audio mux)."""
from __future__ import annotations

import re
import shutil
import subprocess
import wave
from pathlib import Path

import numpy as np
from moviepy import VideoClip

from . import music
from .charts import Renderer
from .tts import SR


def write_wav(path: Path, samples: np.ndarray) -> None:
    pcm = (np.clip(samples, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def _fit(samples: np.ndarray, n_frames: int, fps: int) -> np.ndarray:
    need = int(round(n_frames / fps * SR))
    if len(samples) >= need:
        return samples[:need]
    return np.concatenate([samples, np.zeros(need - len(samples), dtype=np.float32)])


def chunk_captions(text: str, max_words: int) -> list[str]:
    out = []
    for sent in re.split(r"(?<=[.!?;:,])\s+", text.strip()):
        words = sent.split()
        while words:
            out.append(" ".join(words[:max_words]))
            words = words[max_words:]
    return [c for c in out if c]


def timed_chunks(text: str, start: float, dur: float, max_words: int) -> list[tuple[float, float, str]]:
    chunks = chunk_captions(text, max_words)
    total = sum(len(c) for c in chunks) or 1
    t, out = start, []
    for c in chunks:
        d = dur * len(c) / total
        out.append((t, t + d, c))
        t += d
    return out


def _zoom(img: np.ndarray, z: float) -> np.ndarray:
    """Centered push-in by factor z (>= 1), resized back to the frame size."""
    if z <= 1.0005:
        return img
    from PIL import Image
    h, w = img.shape[:2]
    cw, ch = int(w / z), int(h / z)
    x0, y0 = (w - cw) // 2, (h - ch) // 2
    return np.asarray(Image.fromarray(img[y0:y0 + ch, x0:x0 + cw]).resize((w, h), Image.BILINEAR))


def render_scene(renderer: Renderer, spec: dict, duration: float, fps: int, reveal: float, path: Path,
                 captions: list[tuple[float, float, str]] | None = None, zoom: float = 0.0,
                 hook: tuple[str, float] | None = None) -> int:
    """reveal: seconds the chart takes to draw itself; zoom: total slow push-in after the reveal (0.04 = 4%);
    hook: (text, seconds) big overlay text at the start (Shorts)."""
    n_frames = max(1, int(round(duration * fps)))
    cache: dict = {}
    anim_fps = 15  # the reveal is drawn at 15 fps and each drawing reused for 2 frames: half the render time

    def frame(t: float):
        prog = min(1.0, t / reveal) if reveal > 0 else 1.0
        cap = None
        if captions:
            cap = next((c for a, b, c in captions if a <= t < b), captions[-1][2] if t >= captions[-1][0] else None)
        over = hook[0] if hook and t < hook[1] else None
        if prog < 1.0:
            q = round(t * anim_fps) / anim_fps
            key = ("anim", q, cap, over)
            if key not in cache:
                if len(cache) > 4:
                    cache.clear()
                cache[key] = renderer.draw(spec, min(1.0, q / reveal), caption=cap, overlay=over)
            return cache[key]
        key = ("static", cap, over)  # static part: only re-render when the caption changes
        if key not in cache:
            cache.clear()
            cache[key] = renderer.draw(spec, 1.0, caption=cap, overlay=over)
        img = cache[key]
        if zoom and duration > reveal:
            img = _zoom(img, 1 + zoom * (t - reveal) / max(0.1, duration - reveal))
        return img

    clip = VideoClip(frame, duration=n_frames / fps)
    clip.write_videofile(str(path), fps=fps, codec="libx264", audio=False, preset="veryfast",
                         ffmpeg_params=["-crf", "20", "-pix_fmt", "yuv420p"], logger=None)
    return n_frames


def concat_and_mux(parts: list[Path], audio_wav: Path, out: Path) -> None:
    listing = out.with_suffix(".txt")
    listing.write_text("".join(f"file '{p.resolve()}'\n" for p in parts))
    tmp = out.with_suffix(".noaudio.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(listing),
                    "-c", "copy", str(tmp)], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-i", str(audio_wav), "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "160k", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-movflags", "+faststart", "-shortest", str(out)], check=True)
    tmp.unlink(missing_ok=True)
    listing.unlink(missing_ok=True)


def srt_time(t: float) -> str:
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def write_srt(entries: list[tuple[float, float, str]], path: Path) -> None:
    path.write_text("".join(f"{i}\n{srt_time(a)} --> {srt_time(b)}\n{t}\n\n" for i, (a, b, t) in enumerate(entries, 1)),
                    encoding="utf-8")


def build_long(segments: list[dict], narrator, brand: str, palette: int, vcfg: dict, workdir: Path, out: Path,
               log=print) -> dict:
    """segments: [{"chart": spec, "narration": str}] in order. Returns timing info."""
    fps, reveal = vcfg["fps"], vcfg["reveal_seconds"]
    r = Renderer(1920, 1080, brand, palette)
    base = "cream" if palette % 2 else "dark"
    other = "dark" if base == "cream" else "cream"
    parts, audio, srt = [], [], []
    t = 0.0
    for i, seg in enumerate(segments):
        samples = narrator.say(seg["narration"])
        dur = len(samples) / SR + 0.4
        kind = seg["chart"]["type"]
        # rhythm: number cards and title/credits use the other theme than the charts
        r.set_theme(other if kind in ("stat", "title", "credits", "map") else base)
        if kind == "race":
            rv = dur * 0.9  # the years tick by while the overtakes are narrated
        elif kind in ("line", "slope"):
            rv = min(max(reveal, dur * 0.55), 22.0)  # the line grows while it is being described
        elif kind in ("scatter", "dotstrip"):
            rv = min(reveal * 1.5, dur * 0.5)
        else:
            rv = min(1.6, dur * 0.5)
        path = workdir / f"scene_{i:02}.mp4"
        n = render_scene(r, seg["chart"], dur, fps, min(rv, dur * 0.8), path,
                         zoom=0.0 if kind in ("title", "credits", "race") else 0.045)
        audio.append(_fit(samples, n, fps))
        srt += timed_chunks(seg["narration"], t, n / fps - 0.4, 12)
        t += n / fps
        parts.append(path)
        log(f"[video] scene {i + 1}/{len(segments)} {kind} {n / fps:.1f}s")
    wav = workdir / "narration.wav"
    narration = np.concatenate(audio)
    write_wav(wav, music.mix(narration, seed=palette) if vcfg.get("music", True) else narration)
    concat_and_mux(parts, wav, out)
    write_srt(srt, out.with_suffix(".srt"))
    return {"duration": t, "srt": str(out.with_suffix(".srt"))}


def build_short(chart: dict, narration: str, narrator, brand: str, palette: int, vcfg: dict, workdir: Path,
                out: Path, hook: str | None = None) -> float:
    fps = vcfg["fps"]
    samples = narrator.say(narration)
    if len(samples) / SR > vcfg["shorts_max_seconds"] - 1:
        samples = narrator.say(narration, speed=1.25)
    samples = samples[: int((vcfg["shorts_max_seconds"] - 1) * SR)]
    dur = len(samples) / SR + 0.5
    r = Renderer(1080, 1920, brand, palette, theme="cream" if palette % 2 else "dark")
    hook_s = 2.2 if hook else 0.0
    caps = [(a + hook_s, b + hook_s, c) for a, b, c in timed_chunks(narration, 0.0, dur - 0.5, 6)]
    dur += hook_s
    voice_pad = np.zeros(int(hook_s * SR), dtype=np.float32)
    samples = np.concatenate([voice_pad, samples])
    path = workdir / (out.stem + "_v.mp4")
    growing = chart.get("type") in ("line", "slope", "race")
    reveal = (dur - hook_s) * 0.7 if growing else min(vcfg["reveal_seconds"], dur * 0.5)
    n = render_scene(r, chart, dur, fps, hook_s + reveal, path, captions=caps, zoom=0.05,
                     hook=(hook, hook_s) if hook else None)
    wav = workdir / (out.stem + ".wav")
    voice = _fit(samples, n, fps)
    write_wav(wav, music.mix(voice, seed=palette + 1, level=0.09) if vcfg.get("music", True) else voice)
    concat_and_mux([path], wav, out)
    return n / fps


def thumbnail(chart: dict, text: str, brand: str, palette: int, out: Path, stats: list[dict] | None = None) -> None:
    from .charts import thumbnail_image
    import matplotlib.image as mpimg
    mpimg.imsave(str(out), thumbnail_image(chart, text, brand, stats))


def ffprobe_duration(path: Path) -> float:
    if not shutil.which("ffprobe"):
        return 0.0
    res = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True)
    return float(res.stdout.strip() or 0)

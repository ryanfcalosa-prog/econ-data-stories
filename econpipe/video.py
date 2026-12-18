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


def render_scene(renderer: Renderer, spec: dict, duration: float, fps: int, reveal: float, path: Path,
                 captions: list[tuple[float, float, str]] | None = None) -> int:
    n_frames = max(1, int(round(duration * fps)))
    cache: dict = {}

    def frame(t: float):
        prog = min(1.0, t / reveal) if reveal > 0 else 1.0
        cap = None
        if captions:
            cap = next((c for a, b, c in captions if a <= t < b), captions[-1][2] if t >= captions[-1][0] else None)
        if prog >= 1.0:  # static part: only re-render when the caption changes
            key = cap
            if key not in cache:
                cache.clear()
                cache[key] = renderer.draw(spec, 1.0, caption=cap)
            return cache[key]
        return renderer.draw(spec, prog, caption=cap)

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
    parts, audio, srt = [], [], []
    t = 0.0
    for i, seg in enumerate(segments):
        samples = narrator.say(seg["narration"])
        dur = len(samples) / SR + 0.6
        kind = seg["chart"]["type"]
        rv = reveal if kind in ("line", "slope", "scatter", "dotstrip") else 1.6
        path = workdir / f"scene_{i:02}.mp4"
        n = render_scene(r, seg["chart"], dur, fps, min(rv, dur * 0.6), path)
        audio.append(_fit(samples, n, fps))
        srt += timed_chunks(seg["narration"], t, n / fps - 0.6, 12)
        t += n / fps
        parts.append(path)
        log(f"[video] scene {i + 1}/{len(segments)} {kind} {n / fps:.1f}s")
    wav = workdir / "narration.wav"
    write_wav(wav, np.concatenate(audio))
    concat_and_mux(parts, wav, out)
    write_srt(srt, out.with_suffix(".srt"))
    return {"duration": t, "srt": str(out.with_suffix(".srt"))}


def build_short(chart: dict, narration: str, narrator, brand: str, palette: int, vcfg: dict, workdir: Path,
                out: Path) -> float:
    fps = vcfg["fps"]
    samples = narrator.say(narration)
    if len(samples) / SR > vcfg["shorts_max_seconds"] - 1:
        samples = narrator.say(narration, speed=1.12)
    samples = samples[: int((vcfg["shorts_max_seconds"] - 1) * SR)]
    dur = len(samples) / SR + 0.5
    r = Renderer(1080, 1920, brand, palette)
    caps = timed_chunks(narration, 0.0, dur - 0.5, 6)
    path = workdir / (out.stem + "_v.mp4")
    n = render_scene(r, chart, dur, fps, min(vcfg["reveal_seconds"], dur * 0.5), path, captions=caps)
    wav = workdir / (out.stem + ".wav")
    write_wav(wav, _fit(samples, n, fps))
    concat_and_mux([path], wav, out)
    return n / fps


def thumbnail(chart: dict, text: str, brand: str, palette: int, out: Path) -> None:
    r = Renderer(1280, 720, brand, palette)
    frame = r.draw({**chart, "subtitle": ""}, 1.0, overlay=text)
    import matplotlib.image as mpimg
    mpimg.imsave(str(out), frame)


def ffprobe_duration(path: Path) -> float:
    if not shutil.which("ffprobe"):
        return 0.0
    res = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True)
    return float(res.stdout.strip() or 0)

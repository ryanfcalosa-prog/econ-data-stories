"""Kokoro (ONNX, CPU) narration."""
from __future__ import annotations

import re

import numpy as np

from .config import ROOT

SR = 24000


def _speakable(text: str) -> str:
    """Spell out symbols so the voice reads numbers naturally."""
    t = re.sub(r"\$(\d[\d,]*(?:\.\d+)?)", r"\1 dollars", text)
    t = re.sub(r"(\d)%", r"\1 percent", t)
    t = re.sub(r"(\d)x\b", r"\1 times", t)
    t = t.replace("–", " to ").replace("—", ", ").replace("#", "number ")
    t = re.sub(r"\b(\d{4})s\b", r"\1s", t)
    return t


class Narrator:
    def __init__(self, cfg: dict):
        from kokoro_onnx import Kokoro
        self.k = Kokoro(str(ROOT / cfg["kokoro_model"]), str(ROOT / cfg["kokoro_voices"]))
        self.voice, self.speed, self.lang = cfg["voice"], cfg["speed"], cfg["lang"]

    def say(self, text: str, speed: float | None = None) -> np.ndarray:
        parts = [p.strip() for p in re.split(r"(?<=[.!?])\s+", _speakable(text)) if p.strip()]
        out = []
        for chunk in _batch(parts, 350):
            samples, sr = self.k.create(chunk, voice=self.voice, speed=speed or self.speed, lang=self.lang)
            assert sr == SR
            out.append(samples.astype(np.float32))
            out.append(np.zeros(int(0.18 * SR), dtype=np.float32))
        return np.concatenate(out) if out else np.zeros(SR, dtype=np.float32)


class SilentNarrator:
    """Offline stand-in when the model files are missing: ~2.6 words per second of silence."""

    def say(self, text: str, speed: float | None = None) -> np.ndarray:
        return np.zeros(int(len(text.split()) / 2.6 * SR) + SR // 2, dtype=np.float32)


def _batch(sentences: list[str], max_chars: int):
    cur = ""
    for s in sentences:
        if len(cur) + len(s) > max_chars and cur:
            yield cur
            cur = s
        else:
            cur = f"{cur} {s}".strip()
    if cur:
        yield cur

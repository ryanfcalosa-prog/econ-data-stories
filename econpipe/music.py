"""Procedural ambient music bed: generated from scratch each run, so there is no licence or Content ID risk."""
from __future__ import annotations

import numpy as np

from .tts import SR

# Four-chord progressions (semitones from the root, minor/major triads + 7ths), calm and neutral.
PROGRESSIONS = [
    [[0, 3, 7, 10], [-4, 0, 3, 7], [-9, -5, -2, 3], [-2, 2, 5, 9]],   # i - VI - III - VII
    [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 5], [-5, -1, 2, 7]],   # I - vi - IV - V
    [[0, 3, 7, 10], [-7, -3, 0, 5], [-4, 0, 3, 7], [-5, -1, 2, 7]],   # i - iv - VI - V
]
ROOTS_HZ = [196.0, 220.0, 174.6]  # G3, A3, F3


def _pad(freqs: list[float], seconds: float, rng: np.random.Generator) -> np.ndarray:
    t = np.arange(int(seconds * SR)) / SR
    out = np.zeros_like(t, dtype=np.float32)
    for f in freqs:
        for detune in (-0.25, 0.25):
            ph = rng.uniform(0, 2 * np.pi)
            ff = f * (1 + detune / 100)
            out += (np.sin(2 * np.pi * ff * t + ph) + 0.25 * np.sin(4 * np.pi * ff * t + ph)).astype(np.float32)
    env = np.minimum(1.0, t / 1.2) * np.minimum(1.0, (seconds - t) / 1.2)  # soft attack and release
    trem = 1 + 0.08 * np.sin(2 * np.pi * 0.15 * t)
    return out * env.astype(np.float32) * trem.astype(np.float32)


def _lowpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    # vectorised enough for a 16 s loop
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def bed(seconds: float, seed: int = 0) -> np.ndarray:
    rng = np.random.default_rng(seed)
    prog = PROGRESSIONS[seed % len(PROGRESSIONS)]
    root = ROOTS_HZ[(seed // 3) % len(ROOTS_HZ)]
    chord_len = 4.0
    loop = np.concatenate([_pad([root * 2 ** (n / 12) for n in ch] + [root / 2 * 2 ** (ch[0] / 12)], chord_len + 1.2, rng)
                           for ch in prog])
    # overlap the chord tails a little: rebuild with crossfades
    seg = int(chord_len * SR)
    tail = int(1.2 * SR)
    one = np.zeros(seg * len(prog) + tail, dtype=np.float32)
    for i, ch in enumerate(prog):
        part = loop[i * (seg + tail):(i + 1) * (seg + tail)]
        one[i * seg:i * seg + len(part)] += part
    one = one[:seg * len(prog)]
    one = _lowpass(one, 1800.0)
    one /= (np.abs(one).max() or 1)
    reps = int(np.ceil(seconds * SR / len(one)))
    full = np.tile(one, reps)[: int(seconds * SR)]
    fade = min(len(full) // 4, int(2.5 * SR))
    if fade:
        full[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
        full[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
    return full.astype(np.float32)


def mix(narration: np.ndarray, seed: int = 0, level: float = 0.10, duck: float = 0.45) -> np.ndarray:
    """Narration on top; music sits low and dips further while someone is speaking."""
    m = bed(len(narration) / SR, seed)
    m = m[: len(narration)]
    if len(m) < len(narration):  # bed() can round one sample short
        m = np.pad(m, (0, len(narration) - len(m)))
    win = int(0.3 * SR)
    env = np.convolve(np.abs(narration), np.ones(win, dtype=np.float32) / win, mode="same")
    speaking = np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
    gain = level * (1 - duck * speaking)
    return (narration + m * gain).astype(np.float32)

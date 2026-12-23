"""Sound made in code (no samples, no licences, no Content ID claims): a soft plucked music bed and
small effects. Every video gets a different bed (key, tempo, chord order, pattern come from a seed),
which also helps keep videos from sounding mass-produced.

usage: python tools/sfx.py OUT_DIR [seconds] [seed]   -> music.wav, whoosh.wav, pop.wav for listening
"""
import os
import sys

import numpy as np
import soundfile as sf

SR = 24000
PROGS = [[0, 7, 9, 5], [0, 5, 7, 5], [9, 5, 0, 7], [0, 9, 5, 7], [0, 4, 9, 7]]   # I V vi IV, ...
MAJOR = {0: [0, 4, 7], 2: [2, 5, 9], 4: [4, 7, 11], 5: [5, 9, 12], 7: [7, 11, 14], 9: [9, 12, 16]}


def pluck(freq, dur, rng, bright=0.5):
    """Karplus-Strong plucked string: y[n] = d * (a*y[n-p] + (1-a)*y[n-p-1])"""
    n = int(SR * dur)
    p = max(2, int(round(SR / freq)))
    y = np.zeros(n + p + 1, dtype=np.float32)
    y[:p + 1] = rng.uniform(-1, 1, p + 1)
    y[:p + 1] -= y[:p + 1].mean()
    a = 0.5 + 0.3 * bright
    for i in range(p + 1, n + p + 1):
        y[i] = 0.996 * (a * y[i - p] + (1 - a) * y[i - p - 1])
    out = y[p + 1:]
    return out * np.exp(-np.arange(n) / SR * 2.5).astype(np.float32)


def music(seconds, seed=0):
    rng = np.random.default_rng(seed)
    bpm = rng.integers(92, 116)
    beat = 60 / bpm
    root = 196.0 * 2 ** (rng.integers(-3, 4) / 12)        # around G3
    prog = PROGS[rng.integers(len(PROGS))]
    pattern = [[0, 1, 2, 1], [0, 2, 1, 2], [0, 1, 2, 0], [2, 1, 0, 1]][rng.integers(4)]
    n = int(SR * (seconds + 2))
    y = np.zeros(n, dtype=np.float32)
    cache = {}
    t, bar = 0.0, 0
    while t < seconds + 1:
        ch = MAJOR[prog[bar % 4]]
        for step in range(8):                              # eighth notes
            st = t + step * beat / 2
            if st > seconds + 1:
                break
            note = ch[pattern[step % 4]] + (12 if step in (5, 6) and rng.random() < 0.4 else 0)
            f = root * 2 ** (note / 12)
            key = round(f, 1)
            if key not in cache:
                cache[key] = pluck(f, beat * 1.6, rng, 0.35)
            s = int(st * SR)
            if s >= n:
                continue
            w = cache[key] * (0.55 if step % 2 else 0.8)
            y[s:s + len(w)] += w[: n - s]
        bass = root / 2 * 2 ** (ch[0] / 12)                 # soft bass on beats 1 and 3
        for b in (0, 2):
            s = int((t + b * beat) * SR)
            if s >= n:              # beat 3 of the last bar can start after the end
                continue
            tt = np.arange(int(beat * 1.8 * SR)) / SR
            w = np.sin(2 * np.pi * bass * tt) * np.exp(-tt * 3) * 0.5
            y[s:s + len(w)] += w[: n - s].astype(np.float32)
        t += 4 * beat
        bar += 1
    y = y[: int(seconds * SR)]
    fade = int(1.5 * SR)
    y[-fade:] *= np.linspace(1, 0, fade)
    return y / (np.max(np.abs(y)) + 1e-6) * 0.5


def whoosh(dur=0.45, seed=1):
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    x = rng.normal(0, 1, n)
    out, lp = np.zeros(n), 0.0
    for i in range(n):                                    # sweeping one-pole low-pass
        a = 0.02 + 0.25 * np.sin(np.pi * i / n)
        lp += a * (x[i] - lp)
        out[i] = lp
    env = np.sin(np.pi * np.arange(n) / n) ** 2
    out *= env
    return (out / np.max(np.abs(out)) * 0.35).astype(np.float32)


def pop(f0=660, dur=0.12):
    t = np.arange(int(SR * dur)) / SR
    f = f0 * (1 + 1.5 * np.exp(-t * 40))
    w = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)
    return (w * 0.3).astype(np.float32)


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    secs = float(sys.argv[2]) if len(sys.argv) > 2 else 20
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    sf.write(os.path.join(out, "music.wav"), music(secs, seed), SR)
    sf.write(os.path.join(out, "whoosh.wav"), whoosh(), SR)
    sf.write(os.path.join(out, "pop.wav"), pop(), SR)
    print("written to", out)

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


# ---------------------------------------------------------------- more beds, each a clearly different sound
# All synthesised here (no samples), so no licence and no Content ID match. Pick one with spec "music": <style>.
STYLES = ["pluck", "lofi", "mallet", "ambient", "pulse", "mystery"]
MOOD = {"pluck": "warm, homely (kitchen, home objects)", "lofi": "relaxed, chill (everyday habits, comfort)",
        "mallet": "playful, curious (surprising facts, small gadgets)", "ambient": "calm, wide (space, weather, nature)",
        "pulse": "techy, driving (electronics, signals, machines)", "mystery": "mysterious, minor key (myths, hidden things)"}
MINOR = {0: [0, 3, 7], 3: [3, 7, 10], 5: [5, 8, 12], 7: [7, 10, 14], 8: [8, 12, 15], 10: [10, 14, 17]}


def _env(n, a, d):
    t = np.arange(n) / SR
    return (np.minimum(1, t / max(a, 1e-4)) * np.exp(-t * d)).astype(np.float32)


def _add(y, w, s):
    if 0 <= s < len(y):
        y[s:s + len(w)] += w[: len(y) - s]


def _kick(n=None):
    t = np.arange(int(0.35 * SR)) / SR
    f = 50 + 70 * np.exp(-t * 30)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)).astype(np.float32)


def _hat(rng, d=0.05):
    n = int(d * SR)
    w = rng.uniform(-1, 1, n).astype(np.float32)
    w = np.diff(np.concatenate([[0], w])).astype(np.float32)
    return w * _env(n, 0.001, 60)


def _ep(f, dur):      # electric-piano-ish: sine + soft overtones, tremolo
    n = int(dur * SR); t = np.arange(n) / SR
    w = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    return (w * (1 + 0.15 * np.sin(2 * np.pi * 5 * t)) * _env(n, 0.01, 1.6)).astype(np.float32)


def _mallet(f, dur):  # FM mallet: bright attack, fast decay
    n = int(dur * SR); t = np.arange(n) / SR
    m = 3.5 * np.exp(-t * 18)
    return (np.sin(2 * np.pi * f * t + m * np.sin(2 * np.pi * 4 * f * t)) * _env(n, 0.002, 5)).astype(np.float32)


def _pad(fs, dur):    # detuned soft saw-ish pad, slow attack/release
    n = int(dur * SR); t = np.arange(n) / SR; w = np.zeros(n, np.float32)
    for f in fs:
        for dt in (-0.004, 0, 0.004):
            ff = f * (1 + dt)
            w += (np.sin(2 * np.pi * ff * t) + 0.35 * np.sin(4 * np.pi * ff * t) + 0.15 * np.sin(6 * np.pi * ff * t)).astype(np.float32)
    a = np.minimum(1, t / (dur * 0.35)); r = np.minimum(1, (dur - t) / (dur * 0.35))
    return (w * a * r / (3 * len(fs))).astype(np.float32)


def music_style(style, seconds, seed=0):
    if style == "pluck":
        return music(seconds, seed)
    rng = np.random.default_rng(seed)
    n = int(SR * (seconds + 2)); y = np.zeros(n, np.float32)
    root = 196.0 * 2 ** (rng.integers(-3, 3) / 12)
    if style == "lofi":
        bpm = rng.integers(72, 86); beat = 60 / bpm
        prog = [[0, 9, 5, 7], [9, 5, 0, 7], [0, 5, 9, 7]][rng.integers(3)]
        crack = (rng.random(n) < 0.0006).astype(np.float32) * rng.uniform(-0.6, 0.6, n).astype(np.float32)
        y += crack * 0.25 + rng.normal(0, 0.004, n).astype(np.float32)
        t, bar = 0.0, 0
        while t < seconds + 1:
            ch = MAJOR[prog[bar % 4]]
            for h in (0, 2.5):                                  # lazy chord stabs
                for i, nt in enumerate(ch + [ch[0] + 12]):
                    _add(y, _ep(root * 2 ** (nt / 12), beat * 2.2) * 0.32, int((t + h * beat + i * 0.012) * SR))
            for b in range(4):
                if b in (0, 2): _add(y, _kick() * 0.55, int((t + b * beat) * SR))
                _add(y, _hat(rng) * 0.18, int((t + b * beat + beat / 2 + 0.03 * (b % 2)) * SR))
                if b in (1, 3): _add(y, _hat(rng, 0.12) * 0.25, int((t + b * beat) * SR))
            t += 4 * beat; bar += 1
    elif style == "mallet":
        bpm = rng.integers(112, 128); beat = 60 / bpm
        prog = PROGS[rng.integers(len(PROGS))]
        pat = [[0, 2, 1, 2, 0, 2, 1, 3], [0, 1, 2, 3, 2, 1, 0, 2]][rng.integers(2)]
        t, bar = 0.0, 0
        while t < seconds + 1:
            ch = MAJOR[prog[bar % 4]] + [MAJOR[prog[bar % 4]][0] + 12]
            for st in range(8):
                if rng.random() < 0.12: continue
                _add(y, _mallet(root * 2 * 2 ** (ch[pat[st]] / 12), beat) * 0.45, int((t + st * beat / 2) * SR))
            tt = np.arange(int(beat * 1.5 * SR)) / SR
            bass = (np.sin(2 * np.pi * root / 2 * 2 ** (ch[0] / 12) * tt) * np.exp(-tt * 4)).astype(np.float32)
            _add(y, bass * 0.5, int(t * SR)); _add(y, bass * 0.35, int((t + 2 * beat) * SR))
            for b in range(4): _add(y, _hat(rng, 0.03) * 0.12, int((t + b * beat + beat / 2) * SR))
            t += 4 * beat; bar += 1
    elif style == "ambient":
        prog = [[0, 5, 9, 7], [0, 9, 5, 5], [9, 7, 5, 0]][rng.integers(3)]
        t, bar, L = 0.0, 0, 6.0
        while t < seconds + 1:
            ch = MAJOR[prog[bar % 4]]
            _add(y, _pad([root / 2 * 2 ** (x / 12) for x in ch + [ch[0] + 12]], L * 1.4) * 0.8, int(t * SR))
            for k in range(3):                                   # sparse bell sparkle
                if rng.random() < 0.7:
                    nt = ch[rng.integers(3)] + 24
                    _add(y, _mallet(root * 2 ** (nt / 12), 2.0) * 0.12, int((t + rng.uniform(0, L)) * SR))
            t += L; bar += 1
    elif style == "pulse":
        bpm = rng.integers(100, 118); beat = 60 / bpm
        prog = [[0, 8, 3, 10], [0, 5, 8, 7], [0, 3, 8, 7]][rng.integers(3)]
        t, bar = 0.0, 0
        while t < seconds + 1:
            ch = MINOR.get(prog[bar % 4] % 12, MINOR[0])
            bass = root / 2 * 2 ** (prog[bar % 4] / 12)
            for st in range(16):                                # 16th-note pulse bass
                nn = int(beat / 4 * SR * 0.9); tt = np.arange(nn) / SR
                w = np.sign(np.sin(2 * np.pi * bass * tt)) * 0.5 + np.sin(2 * np.pi * bass * tt) * 0.5
                _add(y, (w * np.exp(-tt * 14)).astype(np.float32) * 0.22, int((t + st * beat / 4) * SR))
            for st in range(8):
                _add(y, _mallet(root * 2 * 2 ** (ch[st % 3] / 12), beat / 2) * 0.18, int((t + st * beat / 2) * SR))
            for b in range(4):
                _add(y, _kick() * 0.5, int((t + b * beat) * SR))
                _add(y, _hat(rng) * 0.15, int((t + b * beat + beat / 2) * SR))
            t += 4 * beat; bar += 1
    elif style == "mystery":
        bpm = rng.integers(76, 90); beat = 60 / bpm
        prog = [[0, 8, 5, 7], [0, 5, 8, 7], [0, 10, 8, 7]][rng.integers(3)]
        t, bar = 0.0, 0
        while t < seconds + 1:
            deg = prog[bar % 4]; ch = MINOR.get(deg, [deg, deg + 4, deg + 7])
            _add(y, _pad([root / 2 * 2 ** (x / 12) for x in ch], beat * 5) * 0.55, int(t * SR))
            for st in range(8):                                  # pizzicato-ish minor walk
                if st % 2 and rng.random() < 0.5: continue
                nt = ch[(st * 2) % 3] + (12 if st >= 6 else 0)
                _add(y, pluck(root * 2 ** (nt / 12), beat * 0.8, rng, 0.2) * 0.5, int((t + st * beat / 2) * SR))
            t += 4 * beat; bar += 1
    else:
        raise ValueError(f"unknown music style {style}; use one of {STYLES}")
    y = y[: int(seconds * SR)]
    fade = int(1.5 * SR); y[-fade:] *= np.linspace(1, 0, fade)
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
    style = sys.argv[4] if len(sys.argv) > 4 else "pluck"
    sf.write(os.path.join(out, "music.wav"), music_style(style, secs, seed), SR)
    sf.write(os.path.join(out, "whoosh.wav"), whoosh(), SR)
    sf.write(os.path.join(out, "pop.wav"), pop(), SR)
    print("written to", out)

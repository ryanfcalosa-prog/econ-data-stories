"""Synthesise a short 'subscribe bell' (soft click + two-strike ding) - copyright free.
Usage: python tools/bell_sfx.py OUT.wav [sr]"""
import sys
import numpy as np
import wave

def ding(sr, f0, dur, amp):
    t = np.arange(int(sr * dur)) / sr
    # inharmonic bell partials with their own decays
    parts = [(1.0, 1.0, 3.2), (2.0, 0.55, 4.5), (2.76, 0.35, 6.0), (5.4, 0.18, 9.0), (8.9, 0.08, 14.0)]
    y = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-d * t) for r, a, d in parts)
    att = np.minimum(1, t / 0.003)
    return amp * y * att

def main(out, sr=48000):
    n = int(sr * 1.6)
    y = np.zeros(n)
    # click of the button press
    c = np.random.default_rng(1).normal(0, 1, int(sr * 0.012)) * np.exp(-np.linspace(0, 8, int(sr * 0.012)))
    y[:len(c)] += 0.25 * c
    for start, f0, amp in [(0.05, 1568.0, 0.5), (0.20, 2093.0, 0.42)]:
        d = ding(sr, f0, 1.3, amp)
        i = int(start * sr)
        y[i:i + len(d)] += d[:n - i]
    y = y / np.max(np.abs(y)) * 0.7
    pcm = (np.stack([y, y], 1) * 32767).astype('<i2')
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())

if __name__ == '__main__':
    main(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 48000)

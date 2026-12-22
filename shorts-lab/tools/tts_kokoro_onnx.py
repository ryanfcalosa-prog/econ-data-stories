"""Same output as tts_kokoro.py (scene WAVs + timings.json) but on kokoro-onnx,
which runs on a plain CPU without torch. Same model (Kokoro v1.0) and voice.

usage: python tools/tts_kokoro_onnx.py SPEC.json OUTDIR --model DIR [--voice af_heart] [--speed 1.1]
model files: kokoro-v1.0.onnx + voices-v1.0.bin from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
"""
import argparse
import json
import os
import sys
import time

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

ap = argparse.ArgumentParser()
ap.add_argument("spec")
ap.add_argument("outdir")
ap.add_argument("--model", required=True)
ap.add_argument("--voice", default="af_heart")
ap.add_argument("--speed", type=float, default=1.1)
a = ap.parse_args()

spec = json.load(open(a.spec))
os.makedirs(a.outdir, exist_ok=True)
k = Kokoro(os.path.join(a.model, "kokoro-v1.0.onnx"), os.path.join(a.model, "voices-v1.0.bin"))


def trim(wav, thresh=0.01, keep=0.04, sr=24000):
    idx = np.where(np.abs(wav) > thresh)[0]
    if len(idx) == 0:
        return wav
    n = int(keep * sr)
    return wav[max(0, idx[0] - n): min(len(wav), idx[-1] + n)]


out, t0 = [], time.time()
for i, sc in enumerate(spec["scenes"], 1):
    wav, sr = k.create(sc["narration"], voice=a.voice, speed=a.speed, lang="en-us")
    wav = trim(np.asarray(wav), sr=sr)
    path = os.path.abspath(os.path.join(a.outdir, f"scene{i:02d}.wav"))
    sf.write(path, wav, sr)
    out.append({"wav": path, "duration": len(wav) / sr})
    print(f"scene {i}: {out[-1]['duration']:.2f}s")
json.dump(out, open(os.path.join(a.outdir, "timings.json"), "w"), indent=1)
print(f"TTS done in {time.time() - t0:.1f}s, total audio {sum(o['duration'] for o in out):.1f}s")

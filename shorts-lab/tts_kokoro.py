"""Kokoro TTS per scene -> WAVs + timings.json (input for the renderer).

usage: python tts_kokoro.py episodes.onion OUTDIR [--voice af_heart] [--speed 1.0]
       python tts_kokoro.py spec.json OUTDIR      (JSON spec from tools/muse_script.py)
"""
import argparse
import importlib
import json
import os
import time

import numpy as np
import soundfile as sf
from kokoro import KPipeline

ap = argparse.ArgumentParser()
ap.add_argument("episode")
ap.add_argument("outdir")
ap.add_argument("--voice", default="af_heart")
ap.add_argument("--speed", type=float, default=1.1)
a = ap.parse_args()

if a.episode.endswith(".json"):
    from shortkit.templates import scenes_from_spec
    scenes = scenes_from_spec(json.load(open(a.episode)))
else:
    scenes = importlib.import_module(a.episode).SCENES
os.makedirs(a.outdir, exist_ok=True)


def trim(wav, thresh=0.01, keep=0.04, sr=24000):
    """cut leading/trailing silence, keep a few ms so words are not clipped"""
    idx = np.where(np.abs(wav) > thresh)[0]
    if len(idx) == 0:
        return wav
    k = int(keep * sr)
    return wav[max(0, idx[0] - k): min(len(wav), idx[-1] + k)]


pipe = KPipeline(lang_code="a")
out, t0 = [], time.time()
for i, sc in enumerate(scenes, 1):
    chunks = [np.asarray(audio) for _, _, audio in pipe(sc.narration, voice=a.voice, speed=a.speed)]
    wav = trim(np.concatenate(chunks))
    path = os.path.abspath(os.path.join(a.outdir, f"scene{i:02d}.wav"))
    sf.write(path, wav, 24000)
    out.append({"wav": path, "duration": len(wav) / 24000})
    print(f"scene {i}: {out[-1]['duration']:.2f}s")
json.dump(out, open(os.path.join(a.outdir, "timings.json"), "w"), indent=1)
print(f"TTS done in {time.time() - t0:.1f}s, total audio {sum(o['duration'] for o in out):.1f}s")

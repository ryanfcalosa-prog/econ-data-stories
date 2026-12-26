# Makes narration (Kokoro af_heart), sound design, music bed -> mix.m4a (-14 LUFS) and timeline.js (shot start times).
import json, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from lines import LINES, TAIL
SR = 48000
k = Kokoro("/tmp/tts/kokoro.onnx", "/tmp/tts/voices.bin")
clips, t, cues, shots = [], 0.0, [], {}
for shot, gap, text in LINES:
    a, sr = k.create(text, voice="af_heart", speed=1.0, lang="en-us")
    a = np.interp(np.arange(int(len(a) * SR / sr)) / SR, np.arange(len(a)) / sr, a)
    t += gap
    if shot not in shots: shots[shot] = round(t - min(gap, 0.6), 2)
    clips.append((t, a)); cues.append({"shot": shot, "t": round(t, 2), "dur": round(len(a) / SR, 2), "text": text})
    t += len(a) / SR
T = round(t + TAIL, 2)
n = int(SR * T); x = np.zeros(n); tt = np.arange(n) / SR; rng = np.random.default_rng(7)
def env(pts): return np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])
S = shots
# low rumble (filtered noise) that dies to silence as the ship crosses, back after the question
w = np.cumsum(rng.standard_normal(n)); w -= np.convolve(w, np.ones(4801) / 4801, "same"); w /= np.abs(w).max()
cross_cut = 2.6
x += w * env([(0, .0), (.5, .35), (cross_cut - .05, .55), (cross_cut, 0), (S["mother"], 0), (S["mother"] + 1, .15), (S["question"], .2),
              (S["question"] + .2, 0), (S["rewind"], 0), (S["rewind"] + 1, .18), (S["galaxy"], .25), (S["hole"], .18), (S["drift"], .3), (T - 1, .45), (T, 0)]) * .45
x += np.sin(2 * np.pi * 34 * tt) * env([(0, .05), (cross_cut, .12), (cross_cut + .01, 0), (S["drift"], 0), (T - 2, .14), (T, 0)])
def put(t0, sig):
    i = int(t0 * SR); x[i:i + len(sig)] += sig[:n - i]
def heartbeat(t0):
    for d in (0, .28):
        m = int(.25 * SR); u = np.arange(m) / SR; put(t0 + d, np.sin(2 * np.pi * 52 * u) * np.exp(-u * 18) * (.7 if d == 0 else .45))
heartbeat(cross_cut + 1.2)
# thin high string note under the telescope view (never resolves)
m = int((S["question"] - S["scope"]) * SR); u = np.arange(m) / SR
put(S["scope"], (np.sin(2 * np.pi * 1318 * u) + .4 * np.sin(2 * np.pi * 1322 * u)) * np.minimum(u / 2, 1) * np.minimum((m / SR - u) / .5, 1) * .03)
# rewind whoosh (falling noise sweep)
m = int(1.4 * SR); u = np.arange(m) / SR; nz = rng.standard_normal(m); nz = np.convolve(nz, np.ones(6) / 6, "same")
put(S["rewind"], nz * np.sin(np.pi * u / 1.4) ** 2 * .35)
# docking clamps release + hiss
m = int(.12 * SR); u = np.arange(m) / SR; put(S["undock"] + .1, np.sin(2 * np.pi * 180 * u) * np.exp(-u * 40) * .6)
m = int(1.6 * SR); u = np.arange(m) / SR; put(S["undock"] + .2, rng.standard_normal(m) * np.exp(-u * 2.2) * .12)
# low swell at galaxy, shutter click at ring, tiny "tink" at marble, soft ticks for suns
m = int(4 * SR); u = np.arange(m) / SR; put(S["galaxy"], np.sin(2 * np.pi * (55 + 8 * u) * u) * np.sin(np.pi * u / 4) * .3)
m = int(.06 * SR); u = np.arange(m) / SR; put(S["ring"] + 6.0, rng.standard_normal(m) * np.exp(-u * 80) * .5)
marble = [c["t"] for c in cues if c["text"].startswith("Squeeze")][0]
m = int(1.2 * SR); u = np.arange(m) / SR; put(marble + 3.0, np.sin(2 * np.pi * 2093 * u) * np.exp(-u * 6) * .18)
suns = [c["t"] for c in cues if c["text"].startswith("Roughly")][0]
for i in range(18):
    m = int(.05 * SR); u = np.arange(m) / SR; put(suns + .1 + i * .11, np.sin(2 * np.pi * 1600 * u) * np.exp(-u * 90) * .12)
for t0, a in clips: put(t0, a * 1.0)
sf.write("/tmp/bh2_pre.wav", np.stack([x, x * .98], 1).astype(np.float32), SR)
# music: quiet under cold open, out for the silence/question, then rises from the rewind
vol = (f"if(lt(t,{cross_cut}),0.05,if(lt(t,{S['rewind']+0.8}),0,0.06+0.10*min((t-{S['rewind']})/40,1)))")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "/tmp/bh2_pre.wav", "-stream_loop", "-1", "-i", "/mnt/project-files/molipedia-musik/6-mystery.mp3",
  "-filter_complex", f"[1:a]atrim=0:{T},asetpts=N/SR/TB,aresample=48000,volume='{vol}':eval=frame,afade=t=out:st={T-2}:d=2[m];"
  f"[0:a][m]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1:LRA=11[a]", "-map", "[a]", "-ar", "48000", "-t", str(T), "-c:a", "aac", "-b:a", "192k", "mix.m4a"], check=True)
open("timeline.js", "w").write("// written by audio.py\nexport const TL=" + json.dumps({"T": T, "shots": S, "cues": cues, "crossCut": cross_cut}, indent=1) + ";\n")
print("T", T); print(json.dumps(S))

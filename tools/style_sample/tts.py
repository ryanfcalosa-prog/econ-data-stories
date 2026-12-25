import json, sys, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M="/home/user/econ-data-stories/models/"
k=Kokoro(M+"kokoro-v1.0.int8.onnx", M+"voices-v1.0.bin")
sc=json.load(open(sys.argv[1])); out={}
def sp(t):
    t=re.sub(r"(\d)%",r"\1 percent",t); return t
for s in sc:
    a,sr=k.create(sp(s["text"]),voice="am_michael",speed=1.15,lang="en-us")
    sf.write(f"/tmp/mw/audio/{s['id']}.wav",a,sr); out[s["id"]]=len(a)/sr; print(s["id"],round(len(a)/sr,2),flush=True)
json.dump(out,open("/tmp/mw/audio/dur.json","w"))

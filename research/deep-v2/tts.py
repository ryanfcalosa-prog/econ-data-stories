import numpy as np, soundfile as sf, json
from kokoro_onnx import Kokoro
k = Kokoro("/tmp/tts/kokoro.onnx", "/tmp/tts/voices.bin")
lines = [
 "Almost five miles down, in total darkness, something is still alive.",
 "To find it, we have to sink to the deepest point in the ocean. Nearly seven miles, straight down.",
 "Sunlight fades fast. Below about six hundred fifty-six feet, only a dim blue twilight is left.",
 "The bottom is about thirty-five thousand, eight hundred seventy-six feet down. Drop Mount Everest in, and its peak would still be about seven thousand feet underwater.",
 "Past three thousand, two hundred eighty feet, sunlight doesn't reach at all. The only light here is made by living things.",
 "Deeper still, a snailfish. Soft bones, a gooey body, built for crushing depths.",
 "At the bottom, the pressure is more than a thousand times what you feel at the surface. Welcome to the Challenger Deep.",
]
gaps=[0,0.9,0.35,0.4,0.45,0.4,0.4]
sr=24000; out=[np.zeros(int(.3*sr),np.float32)]; t=.3; marks=[]
for i,l in enumerate(lines):
    a,sr = k.create(l, voice="af_heart", speed=1.03, lang="en-us")
    out.append(np.zeros(int(gaps[i]*sr),np.float32)); t+=gaps[i]
    marks.append([round(t,2),round(t+len(a)/sr,2)]); out.append(a.astype(np.float32)); t+=len(a)/sr
out.append(np.zeros(int(1.0*sr),np.float32)); a=np.concatenate(out)
sf.write("v2/narr.wav",a,sr); print(marks, len(a)/sr)

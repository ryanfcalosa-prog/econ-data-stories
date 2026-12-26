import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("/tmp/tts/kokoro.onnx", "/tmp/tts/voices.bin")
lines = [
 "Sunlight fades fast. Below about six hundred fifty-six feet, only a dim blue twilight is left.",
 "Past three thousand, two hundred eighty feet, sunlight doesn't reach at all.",
 "Then, at about four thousand, four hundred eighty feet, a NOAA camera found this. A snailfish.",
 "Its relatives hold the record for the deepest fish ever filmed, more than twenty-seven thousand feet down.",
 "And the bottom? Nearly seven miles down. The Challenger Deep.",
]
gaps=[0,0.7,0.9,1.0,0.8]
sr=24000; out=[np.zeros(int(.8*sr),np.float32)]; t=.8; marks=[]
for i,l in enumerate(lines):
    a,sr = k.create(l, voice="af_heart", speed=1.0, lang="en-us")
    out.append(np.zeros(int(gaps[i]*sr),np.float32)); t+=gaps[i]
    marks.append([round(t,2),round(t+len(a)/sr,2)]); out.append(a.astype(np.float32)); t+=len(a)/sr
out.append(np.zeros(int(2.0*sr),np.float32)); a=np.concatenate(out)
sf.write("narr.wav",a,sr); print(marks, len(a)/sr)

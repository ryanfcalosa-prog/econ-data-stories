import numpy as np, soundfile as sf, subprocess
from kokoro_onnx import Kokoro
k=Kokoro("/tmp/tts/kokoro.onnx","/tmp/tts/voices.bin")
sr2=48000;T=20.5;n=int(sr2*T);t=np.arange(n)/sr2
lines=[(0.8,"Light that passes close to a black hole doesn't travel in a straight line."),
       (6.6,"Gravity bends it, so the far side of the glowing disk shows up above the hole."),
       (13.3,"And inside the dark shadow, nothing comes back out. Not even light.")]
x=np.zeros(n);rng=np.random.default_rng(9)
w=rng.standard_normal(n);b=np.cumsum(w);b-=np.convolve(b,np.ones(9601)/9601,'same');b/=np.abs(b).max()
x+=b*np.interp(t,[0,6,13,18,20.5],[.2,.3,.45,.6,0])*.5
x+=np.sin(2*np.pi*36*t)*np.interp(t,[0,10,17,20.5],[.03,.07,.12,0])          # deepening drone
x+=np.sin(2*np.pi*72.4*t)*np.interp(t,[0,10,17,20.5],[0,.03,.06,0])
i=int(13.0*sr2);m=int(4*sr2);tt=np.arange(m)/sr2;x[i:i+m]+=np.sin(2*np.pi*(48-18*tt/4)*tt)*np.exp(-tt*.7)*.45   # low swell at the shadow
for st,l in lines:
    a,sr=k.create(l,voice="af_heart",speed=1.0,lang="en-us");a=np.interp(np.arange(int(len(a)*sr2/sr))/sr2,np.arange(len(a))/sr,a)
    j=int(st*sr2);x[j:j+len(a)]+=a[:n-j];print(st,round(len(a)/sr2,2))
sf.write("pre.wav",np.stack([x,x*.98],1).astype(np.float32),sr2)
subprocess.run(["ffmpeg","-loglevel","error","-y","-i","pre.wav","-stream_loop","-1","-i","/mnt/project-files/molipedia-musik/6-mystery.mp3","-filter_complex",
 f"[1:a]atrim=0:{T},asetpts=N/SR/TB,aresample=48000,volume='0.10+0.12*min(t/14,1)':eval=frame,afade=t=in:d=1.5,afade=t=out:st={T-1.5}:d=1.5[m];[0:a][m]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1:LRA=9[a]","-map","[a]","-ar","48000","-t",str(T),"-c:a","aac","-b:a","192k","mix.m4a"],check=True)

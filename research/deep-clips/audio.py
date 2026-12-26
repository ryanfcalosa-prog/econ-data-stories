import numpy as np, soundfile as sf, subprocess
from kokoro_onnx import Kokoro
k = Kokoro("/tmp/tts/kokoro.onnx", "/tmp/tts/voices.bin")
sr2=48000; T=10.5; n=int(sr2*T); t=np.arange(n)/sr2
def tts(line):
    a,sr=k.create(line, voice="af_heart", speed=1.0, lang="en-us")
    x=np.interp(np.arange(int(len(a)*sr2/sr))/sr2, np.arange(len(a))/sr, a); return x.astype(np.float32)
rng=np.random.default_rng(5)
def bed(reveal):
    w=rng.standard_normal(n); b=np.cumsum(w); b-=np.convolve(b,np.ones(4801)/4801,'same'); b/=np.abs(b).max()
    rumble=b*np.interp(t,[0,reveal-.5,reveal+.5,T],[.25,.4,.15,.12])*.5
    hum=np.sin(2*np.pi*46*t)*.06*np.interp(t,[0,reveal,T],[1,.3,.3])
    x=rumble+hum
    i=int(reveal*sr2); m=int(3*sr2); tt=np.arange(m)/sr2
    x[i:i+m]+= (np.sin(2*np.pi*1150*tt)*np.exp(-tt*1.4)*.3)[:n-i]       # sonar ping at the reveal
    sw=np.sin(2*np.pi*(55+30*tt)*tt)*np.exp(-tt*1.2)*.35; x[i:i+m]+=sw[:n-i]  # low swell
    return x
for name,line,reveal,start in [("A","Then, at about four thousand, four hundred eighty feet, something moves into the lights. A snailfish.",4.1,.8),
                               ("B","Then, at about four thousand, four hundred eighty feet, the camera picks something up. A snailfish.",3.05,.8)]:
    v=tts(line); x=bed(reveal); i=int(start*sr2); x[i:i+len(v)]+=v[:n-i]*1.0
    sf.write(f"pre_{name}.wav",np.stack([x,x],1).astype(np.float32),sr2)
    subprocess.run(["ffmpeg","-loglevel","error","-y","-i",f"pre_{name}.wav","-stream_loop","-1","-i","/mnt/project-files/molipedia-musik/6-mystery.mp3","-filter_complex",
      f"[1:a]atrim=0:{T},asetpts=N/SR/TB,aresample=48000,volume='if(lt(t,{reveal}),0.10,0.22)':eval=frame,afade=t=out:st={T-1.2}:d=1.2[m];[0:a][m]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.0:LRA=9[a]",
      "-map","[a]","-ar","48000","-t",str(T),f"mix_{name}.wav"],check=True)

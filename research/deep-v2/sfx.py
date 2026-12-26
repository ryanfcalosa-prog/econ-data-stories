import numpy as np, soundfile as sf
sr=48000; T=48.3; n=int(sr*T); t=np.arange(n)/sr
rng=np.random.default_rng(1)
w=rng.standard_normal(n).astype(np.float32); b=np.cumsum(w); b-=np.convolve(b,np.ones(4801)/4801,'same'); b/=np.abs(b).max()
env=np.interp(t,[0,4.6,4.8,10,17,28,35,41,46,48.3],[.6,.6,.15,.25,.3,.5,.6,.75,.6,0])
duck=np.where((t>17.2)&(t<27.8),.4,1.0)
rumble=b*env*duck*.35
hum=np.sin(2*np.pi*48*t)*.05*np.interp(t,[0,4.8,5,28,35,46,48.3],[.8,.8,0,.3,.8,1,0])
def ping(t0,f=1250,dec=1.6,amp=.22):
    x=np.zeros(n); i=int(t0*sr); m=int(sr*3); tt=np.arange(m)/sr
    s=np.sin(2*np.pi*f*tt)*np.exp(-tt*dec)*amp; s+= .5*np.roll(s,int(.33*sr))*(tt>.33)
    x[i:i+m]+=s[:n-i]; return x
def click(t0,amp=.5):
    x=np.zeros(n); i=int(t0*sr); m=int(.08*sr); tt=np.arange(m)/sr
    x[i:i+m]+=rng.standard_normal(m)*np.exp(-tt*80)*amp; return x
def whoosh(t0,d=0.8,amp=.35):
    x=np.zeros(n); i=int(t0*sr); m=int(d*sr); tt=np.arange(m)/sr; nz=rng.standard_normal(m)
    nz=np.convolve(nz,np.ones(30)/30,'same'); x[i:i+m]+=nz*np.sin(np.pi*tt/d)**2*amp*3; return x
fx=rumble+hum+ping(0.4,900,1.2,.18)+whoosh(4.3)+click(14.7)+click(14.85,.3)+ping(28.3,1250)+ping(31.5,1180,amp=.12)+click(35.1,.3)+ping(45.5,620,1.0,.25)
sf.write('fx.wav',np.stack([fx,fx*.97],1).astype(np.float32),sr)

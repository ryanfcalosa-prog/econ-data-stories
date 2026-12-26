import numpy as np, soundfile as sf
sr=48000; T=31.25; n=int(sr*T); t=np.arange(n)/sr
rng=np.random.default_rng(3)
w=rng.standard_normal(n).astype(np.float32); b=np.cumsum(w); b-=np.convolve(b,np.ones(4801)/4801,'same'); b/=np.abs(b).max()
env=np.interp(t,[0,7,12,19,25,29,31.25],[.15,.3,.45,.45,.75,.6,0])
rumble=b*env*.33
hum=np.sin(2*np.pi*46*t)*.05*np.interp(t,[0,7,12,25,29,31.25],[0,.2,.6,1,.8,0])
def ping(t0,f=1250,dec=1.6,amp=.2):
    x=np.zeros(n); i=int(t0*sr); m=min(int(sr*3),n-i); tt=np.arange(m)/sr
    s=np.sin(2*np.pi*f*tt)*np.exp(-tt*dec)*amp; s+=.5*np.roll(s,int(.33*sr))*(tt>.33); x[i:i+m]+=s; return x
def boom(t0,amp=.5):
    x=np.zeros(n); i=int(t0*sr); m=min(int(sr*2.5),n-i); tt=np.arange(m)/sr
    x[i:i+m]+=np.sin(2*np.pi*(38+20*np.exp(-tt*4))*tt)*np.exp(-tt*2.2)*amp; return x
fx=rumble+hum+ping(5.9,1000,1.4,.12)+ping(12.3,1250)+ping(24.0,900,1.2,.12)+boom(28.3)
sf.write('fx.wav',np.stack([fx,fx*.97],1).astype(np.float32),sr)

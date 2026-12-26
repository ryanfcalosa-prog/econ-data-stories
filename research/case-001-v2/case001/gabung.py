# Gabung gambar + suara + teks. python gabung.py <folder gambar> <hasil.mp4>
import json,subprocess,sys,wave,os,numpy as np
D=os.path.dirname(os.path.abspath(__file__)); F,H=(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:])[:2]; W=json.load(open(D+'/waktu.json'))
w=wave.open(D+'/suara.wav'); sr=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768; N=len(a); r=np.random.default_rng(1); b=np.zeros(N)
def awal(n): return next(x['mulai'] for x in W if x['adegan']==n)-.06
def taruh(t,x):
    i=int(t*sr); x=x[:max(0,N-i)]; b[i:i+len(x)]+=x
def T(d): return np.arange(int(d*sr))/sr
def lembut(x,k): return np.convolve(x,np.ones(k)/k,'same')
b+=lembut(r.normal(0,1,N),120)*.012                                             # udara ruangan
def klik(t,v=.10): x=T(.05); taruh(t,v*lembut(r.normal(0,1,len(x)),3)*np.exp(-x*110))
def desir(t,d=.35,v=.05): x=T(d); taruh(t,v*lembut(r.normal(0,1,len(x)),8)*np.sin(np.pi*x/d)**2)
def debum(t,v=.22,f=70): x=T(.5); taruh(t,v*np.sin(2*np.pi*(f*x+1.6*(1-np.exp(-x*20))))*np.exp(-x*11))
for k in range(8): debum(.15+k*.29,.05,95)                                       # langkah
debum(2.76,.25); desir(3.1); desir(awal(2)); klik(awal(2)+.3)
for k in range(3): debum(awal(4)+.1+k*.3,.06,95)
x=T(5.7); g=lembut(r.normal(0,1,len(x)),60)*.10*np.minimum(1,np.minimum(x/.3,(5.7-x)/.3)); taruh(awal(5),g)   # kereta
for k in range(7): klik(awal(5)+.4+k*.78,.09); klik(awal(5)+.54+k*.78,.07)
for t in(.85,1.45): klik(awal(7)+t,.22); klik(awal(7)+t+.07,.14)                  # kamera
desir(awal(9)+2.4,.6); desir(awal(10),.4,.07)
x=T(1.4); taruh(awal(12)+.02,.13*sum(np.sin(2*np.pi*f*x)*np.exp(-x*k) for f,k in((212,4),(347,5),(561,7),(913,10)))); debum(awal(12),.30,58)  # jeruji
for t in(.12,1.45,2.75): klik(awal(14)+t,.13); debum(awal(14)+t,.10,120)
debum(awal(15)+.1,.15,90); x=T(1.2); taruh(awal(15)+1.35,.05*(np.sin(2*np.pi*392*x)+np.sin(2*np.pi*466.2*x))*np.exp(-x*3))
m=np.clip(a+b,-1,1); o=wave.open(F+'/campur.wav','w'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes((m*32767).astype(np.int16).tobytes()); o.close()
G=lambda n,al,mv:f"Style: {n},DejaVu Sans,104,&H00FFFFFF,&H00140E10,&H80000000,-1,1,12,3,{al},50,50,{mv}"
s=["[Script Info]","PlayResX: 1080","PlayResY: 1920","[V4+ Styles]","Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV",G('B',2,400),G('A',8,170),"[Events]","Format: Layer,Start,End,Style,Text"]
c=lambda t:f"0:{int(t//60):02d}:{t%60:05.2f}"; AB={'mr.':0}; KUNCI=('princess','tablecloth','prison','brooklyn','subway','fake','evidence','no such','real','president','closed')
for y in W:
    q=y['teks'].split(); g=[]
    while q:
        k=1
        while k<len(q) and k<3 and len(' '.join(q[:k+1]))<=14 and q[k-1][-1] not in '.,?': k+=1
        g.append(' '.join(q[:k])); q=q[k:]
    if len(g)>1 and len(g[-1])<4 and len(g[-2])+len(g[-1])<15: g[-2:]=[g[-2]+' '+g[-1]]
    L=sum(len(x)+3 for x in g); t=y['mulai']; atas=y['adegan'] in(2,9,11,13,14,15) or y['mulai']>2.7 and y['adegan']==1
    for x in g:
        e=t+(y['akhir']-y['mulai'])*(len(x)+3)/L; w_='{\\c&H3DC8FF&}' if any(k in x.lower() for k in KUNCI) else ''
        s.append(f"Dialogue: 0,{c(t)},{c(e)},{'A' if atas else 'B'},{{\\fad(40,0)}}{w_}{x.rstrip('.,')}"); t=e
s.append(f"Dialogue: 1,{c(awal(4)+2.6)},{c(awal(5)-.05)},A,{{\\fs44\\b0}}Some dialogue is dramatized")
open(F+'/teks.ass','w').write('\n'.join(s))
fr=os.environ.get('FR','24'); subprocess.run(['ffmpeg','-v','error','-y','-framerate',fr,'-pattern_type','glob','-i',F+'/f*.png','-i',F+'/campur.wav','-vf',f"scale=1080:1920:flags=lanczos,ass={F}/teks.ass:fontsdir={D}/aset",'-af','loudnorm=I=-14:TP=-1.5','-ar','48000','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',H],check=True)

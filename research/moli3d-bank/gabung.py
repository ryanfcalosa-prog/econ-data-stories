import json,subprocess,sys,os,numpy as np,soundfile as sf
F=sys.argv[1]; W=json.load(open('waktu.json')); a,sr=sf.read('suara.wav'); N=int(8.58*sr); a=np.pad(a,(0,max(0,N-len(a))))[:N]
rng=np.random.default_rng(1); t=np.arange(N)/sr; b=np.convolve(rng.normal(0,1,N),np.ones(90)/90,'same')*.012
for k in range(9): i=int((k+.4)*sr); n=int(.012*sr); b[i:i+n]+=rng.normal(0,.035,n)*np.linspace(1,0,n)**2
i=int(3.2*sr); n=int(.7*sr); x=np.arange(n)/sr; b[i:i+n]+=.28*np.sin(2*np.pi*(62*x+18*np.exp(-x*18)/18))*np.exp(-x*6)
i=int(7.9*sr); n=N-i; x=np.arange(n)/sr; b[i:]+=.13*(np.sin(2*np.pi*196*x)+np.sin(2*np.pi*207.6*x))*np.exp(-x*3)
sf.write(F+'/mix.wav',a+b,sr)
ass=["[Script Info]","PlayResX: 1080","PlayResY: 1920","[V4+ Styles]","Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV","Style: D,DejaVu Sans,84,&H00FFFFFF,&H00140E10,&H80000000,-1,1,9,3,2,60,60,470","[Events]","Format: Layer,Start,End,Style,Text"]
c=lambda s:f"0:00:{s:05.2f}"
for w in W:
    q=w['text'].replace('.','').replace(',','').split(); g=[]; 
    while q: k=2 if len(q)!=3 and len(q[0])+len(q[1] if len(q)>1 else '')<13 else (1 if len(q)!=3 else 2); g.append(' '.join(q[:k])); q=q[k:]
    L=sum(len(x)+2 for x in g); s=w['start']
    for x in g:
        e=s+(w['end']-w['start'])*(len(x)+2)/L; col='{\\c&H3DC8FF&}' if any(z in x for z in('died','deceased','using')) else ''
        ass.append(f"Dialogue: 0,{c(s)},{c(e)},D,{{\\fad(40,0)}}{col}{x}"); s=e
open(F+'/t.ass','w').write('\n'.join(ass))
subprocess.run(['ffmpeg','-v','error','-y','-framerate',os.environ.get('FR','24'),'-pattern_type','glob','-i',F+'/f*.png','-i',F+'/mix.wav','-vf',f'scale=1080:1920:flags=lanczos,unsharp=5:5:.5,fps=24,ass={F}/t.ass','-af','loudnorm=I=-14:TP=-1.5','-ar','48000','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t','8.58','-movflags','+faststart',os.environ.get('HASIL','moli-3d-bank-24fps.mp4')],check=True)

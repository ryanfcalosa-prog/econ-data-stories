# Gerak tiap adegan. Dijalankan oleh adegan.py bila ANIM=1. Nomor gambar bersifat global (24 fps).
import json,wave,time
FPS=24; WK=json.load(open(D+'/waktu.json')); _w=wave.open(D+'/suara.wav'); SR=_w.getframerate(); SU=np.frombuffer(_w.readframes(_w.getnframes()),np.int16).astype(float)/32768; TOTAL=len(SU)/SR
urut=[('01a',WK[0]['mulai']),('01b',WK[1]['mulai'])]+[(f'{n:02d}',next(x['mulai'] for x in WK if x['adegan']==n)) for n in range(2,16)]
mul=dict(urut); T0=max(0,mul[SC]-.06) if SC!='01a' else 0; nx=[m for _,m in urut if m>mul[SC]]; T1=(nx[0]-.06) if nx else TOTAL
F0=int(round(T0*FPS)); F1=int(round(T1*FPS)); DUR=(F1-F0)/FPS; BARIS=[x for x in WK if mul[SC]<=x['mulai']<(nx[0] if nx else 1e9)]
def amp(t):
    i=int(t*SR); a=SU[max(0,i-SR//40):i+SR//40]; return min(1,float(np.sqrt((a**2).mean()))/.13) if len(a) else 0
def bicara(t,siapa): return any(x['siapa']==siapa and x['mulai']-.02<=t<=x['akhir'] for x in WK)
ss=lambda x:(lambda q:q*q*(3-2*q))(min(1,max(0,x))); naik=lambda t,a,b:ss((t-a)/(b-a)); 
def pantul(x): x=min(1,max(0,x)); return 1-math.exp(-6*x)*math.cos(11*x) if x<1 else 1
def hidup(d,t,bib=0,siapa=None,**u):
    """napas, kedip, goyang kepala, mulut; u = penimpaan ekspresi"""
    e=dict(d['e0']); kd=u.pop('dk',(0,0,0)); e.update(u); k=list(e['kepala']); w=bib*1.7
    k=[k[0]+.018*math.sin(t*1.9+w)+kd[0],k[1]+.022*math.sin(t*1.3+w*2)+kd[1],k[2]+.030*math.sin(t*.95+w*3)+kd[2]]
    p=(t+bib*.83+.4)%2.9; tut=max(0,1-abs(p-1.5)/.085); op=e['op']*(1-tut)
    if siapa and bicara(t,siapa):
        a=amp(t); k[0]+=.045*a; k[2]+=.02*math.sin(t*7); e['up']+=.006*a
        if a>.10: e['buka']=.16+.75*a; e['senyum']=0
        else: e['buka']=0; e['senyum']=e['senyum'] or .6
    e['op']=op; e['kepala']=tuple(k); x=d['mouth'].scale[0]; ekspresi(d,**e)
    if e['buka']: d['mouth'].scale[0]=.95+.13*math.sin(t*23+bib)
    R=d['root']; R.location.z=d['r0'][0].z+.0025*math.sin(t*2.1+w)
def jalan(d,t,laju=7.2,amp_=.42,arm=True):
    k=KK.get(d['root'].name,{}); s_=math.sin(t*laju)
    for s,q in k.items(): q.rotation_euler.x=amp_*s_*s
    d['root'].location.z=d['r0'][0].z+.018*abs(math.cos(t*laju)); d['root'].rotation_euler.y=.018*math.sin(t*laju)
    if arm: pose(d,((-.265,.005-.05*s_,.98),(-.255,-.055+.13*-s_,.73)))
CH=[x for x in (globals().get(n) for n in('a','b','d','p','w')) if isinstance(x,dict) and 'v0' in x]+list(globals().get('PN',[]))+([f] if isinstance(globals().get('f'),dict) else [])
for q in CH: q['e0']=dict(q['e']); q['r0']=(q['root'].location.copy(),q['root'].rotation_euler.copy())
KM=S.camera; K0=KM.location.copy(); KQ=KM.rotation_euler.copy(); ARAH=KM.matrix_basis.to_quaternion()@V((0,0,-1)); FD=KM.data.dof.focus_distance
def dorong(m,t,geser=(0,0,0)):
    u=t/DUR; e=u*.6+.4*ss(u); KM.location=K0+ARAH*(m*(e-.0))+V(geser)*(e-.5); KM.data.dof.focus_distance=FD-m*e
def L(i): return BARIS[i]['mulai']-T0
EX0=float(os.environ.get('EXP','-.02')); kilat=lambda t,t0:max(0,1-(t-t0)/.28)*2.6 if t>=t0 else 0
def gambar_ke(t):   # t = detik di dalam adegan
    g=T0+t; ex=EX0
    if SC=='01a':
        y=1.15*(1-min(1,t/(DUR*.86))); jl=1 if t<DUR*.86 else 0
        for q,i in((a,0),(b,1)):
            hidup(q,g,i); q['root'].location.y=q['r0'][0].y+y
            if jl: jalan(q,t,arm=(q is a),amp_=.40)
        if not jl: [setattr(k,'rotation_euler',(0,0,0)) for k in KK[a['root'].name].values()]
        dorong(.12,t); KM.data.dof.focus_distance=FD+y
    elif SC=='01b': LB.location.x=.115+.55*(1-pantul((t-.35)/.7)); LB.rotation_euler.y=.25*(1-pantul((t-.35)/.8)); TP.rotation_euler.z=.18+.10*t/DUR; dorong(.22,t); ex+=kilat(t,0)*.45
    elif SC=='02':
        z=.34*(1-pantul(t/.45)); hidup(d,g,0,'moli'); f_=globals()['f']; f_.location.z=1.10-z; pose(d,*[[(x[0],x[1],x[2]-z*(.5 if j==0 else 1)) for j,x in enumerate(depan(s))] for s in(-1,1)]); dorong(.10,t)
    elif SC=='03':
        k=naik(t,1.2,2.0)-naik(t,3.6,4.4); h=naik(t,5.9,6.6); hidup(d,g,0,op=.80-.22*h,dk=(.10*h,0,.16*k),lihat=(.25+.15*k,-.12-.1*h)); q=naik(t,5.8,6.6); pose(d,campur(depan(-1),turun(-1),q*.8),campur(depan(1),turun(1),q*.8)); dorong(.30,t,(.06,0,0))
    elif SC=='04':
        m=naik(t,.0,.95); d['root'].location.x=-.62*(1-m)+d['r0'][0].x; hidup(d,g,0,'perwira',dk=(.10*(naik(t,2.7,3.0)-naik(t,4.4,4.9)),0,0)); jalan(d,t,arm=False,amp_=.36*(1-naik(t,.75,.95))) if t<.95 else None
        up=naik(t,1.15,1.45); dn=naik(t,2.75,3.25); dada=lambda s:((s*.31,-.09,1.03),(s*.20,-.20,1.12),(s*.05,-.215,1.17)); pose(d,turun(-1),campur(campur(turun(1),hormat(1),up),dada(1),dn)); pose(b,*[((s*.27,.02,1.02),(s*.11,-.215,.97)) for s in(-1,1)]); hidup(b,g,1,dk=(0,0,.06*naik(t,1.2,1.6))); dorong(.24,t)
    elif SC=='05':
        r=.028*math.sin(t*3.1)+.010*math.sin(t*8.3); d['root'].rotation_euler.y=r; KM.rotation_euler.z=KQ.z-.35*r; KM.location.z=K0.z
        hidup(d,g,0,tl=.10,tr=-.20-.12*naik(t,3.9,4.2),lihat=(.30-.55*(naik(t,1.6,1.8)-naik(t,3.8,4.0)),0),dk=(0,0,-.12*(naik(t,1.6,1.9)-naik(t,3.8,4.1)))); d['root'].rotation_euler.y=r
        x=.34*0; TS.location.x=.345-r*1.2; st_=((.34,-.03,1.36),(.33-r*1.9,-.05,1.80)); pose(d,turun(-1),st_)
        for i,q in enumerate(PN): hidup(q,g,i+2); q['root'].rotation_euler.x=r*1.1
        dorong(.26,t); KM.location.z+=.006*math.sin(t*11)
    elif SC=='06':
        h=.030*math.sin(t*9.5)*(1-naik(t,2.6,3.4)); [pose(q,**{('kanan' if i else 'kiri'):[(x[0],x[1],x[2]+h*(.4 if j==0 else 1)) for j,x in enumerate(jb(1 if i else -1))]}) for q,i in((f,1),(p,0))]
        hidup(f,g,1,dk=(.05*naik(t,1.5,2),0,0)); hidup(p,g,2,dk=(.07*abs(math.sin(t*2.2)),0,0)); hidup(w,g,0,senyum=1.7+.5*naik(t,1.6,2.2),tr=-.18-.2*naik(t,2.6,2.9),op=1-(naik(t,3.1,3.2)-naik(t,3.35,3.45))*.9); dorong(.34,t)
    elif SC=='07': hidup(a,g,0,senyum=1.9); hidup(b,g,1); pose(a,turun(-1),campur(turun(1),hormat(1),naik(t,.1,.45))); ex+=kilat(t,.85)+kilat(t,1.45)*.8*(t>=1.45); dorong(.20,t)
    elif SC=='08':
        s_=.045*math.sin(t*7.5)*(1-naik(t,.75,.95)); q=((.36,-.10,1.16),(.185-s_,-.165,1.555)); pose(d,turun(-1),campur(q,turun(1),naik(t,.85,1.25))); hidup(d,g,0,op=.42+.5*naik(t,.9,1.1),senyum=1.1+1.3*naik(t,.9,1.2),dk=(-.06*naik(t,.9,1.2),0,0)); dorong(.14,t)
    elif SC=='09':
        m=naik(t,2.4,3.3); x=.13*m; TP.location.x=x; LB.location.x=.03+x; hidup(b,g,1,lihat=(.2,.15),dk=(.0,0,.12*m)); hidup(a,g,0,lihat=(-.35+.2*m,.25),dk=(.05*m,0,0),tr=-.22-.15*m); pose(b,kanan=[(.27,-.10,1.06),(.10+x,-.42,1.15+.014*abs(math.sin(t*6))*(t<2.3))]); dorong(.30,t,(.05,0,0))
    elif SC=='10': e.location=V((-.01,-.02-.55*(1-ss(t/.45)),1.016)); e.rotation_euler.z=.10+.25*(1-ss(t/.5)); dorong(.17,t)
    elif SC=='11': hidup(d,g,0,'perwira',up=.004+.014*naik(t,.0,.25),tr=-.40*naik(t,0,.3),dk=(0,.10*naik(t,.9,1.2),0),op=1); dorong(.22,t)
    elif SC=='12':
        hidup(d,g,0,dk=(.05,0,.16*math.sin(t*4.2)*naik(t,.35,.6)),op=.66); KM.location=K0+ARAH*(.42*(1-ss(t/.55)))-ARAH*.05*t; ex+=-1.2*(1-ss(t/.18))
    elif SC=='13':
        l=naik(t,2.0,2.35); hidup(d,g,0,'moli',lihat=(0,.28*(1-l)),op=.80+.18*l,dk=(.10*(1-l)-.03,0,0),tr=-.30-.12*l); dorong(.16,t)
    elif SC=='14':
        for i,(q,tm) in enumerate(zip(FT,(.12,1.45,2.75))): v=pantul((t-tm)/.42) if t>tm else .001; q.scale=(max(.001,v),)*3
        for i,q in enumerate(TL): q.hide_render=t<(1.75,3.05)[i]
        dorong(.20,t)
    elif SC=='15':
        z=.012*math.sin(min(1,t/.35)*math.pi*2)*(t<.35); kd=naik(t,1.62,1.70)-naik(t,1.92,2.02); hidup(d,g,0,'moli',tr=-.34-.12*naik(t,1.2,1.4),dk=(0,.05*naik(t,1.2,1.5),0)); globals()['f'].location.z=1.10+z
        if kd>0: d['lids'][1].rotation_euler.x=math.radians(85-130*.95*(1-kd))
        dorong(.10,t)
    S.view_settings.exposure=ex
atur(); r_=S.render; r_.use_persistent_data=False; O=os.environ['OUT']; os.makedirs(O,exist_ok=True); ST=int(os.environ.get('ST','1')); C_=[int(x) for x in os.environ['F'].split(',')] if 'F' in os.environ else [n for n in range(F0,F1) if n%ST==0]
print('ADEGAN',SC,F0,F1,round(DUR,2),flush=True)
for n in C_:
    q=f'{O}/f{n:05d}.png' if 'F' not in os.environ else f'{O}/{SC}_{n:05d}.png'
    if os.path.exists(q) and 'F' not in os.environ: continue
    t_=time.time(); gambar_ke((n if 'F' not in os.environ else F0+n)/FPS-F0/FPS); r_.filepath=q; bpy.ops.render.render(write_still=True); print('GAMBAR',n,round(time.time()-t_,2),flush=True)

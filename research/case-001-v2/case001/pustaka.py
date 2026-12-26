# Pustaka Molipedia: tokoh, pose, ekspresi, properti. Dipakai ulang di semua kasus.
import os,sys,math
AKAR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); _f=__file__
__file__=AKAR+'/moli3d/adegan.py'; _s=open(__file__).read(); _s=_s[:_s.index("moli=person(")]
def _r(a,b):
    global _s
    assert _s.count(a)==1,(_s.count(a),a); _s=_s.replace(a,b)
_r("    if female:\n        def cap(c):","    if G.get('hair'): G['hair'](H,HZ,hm)\n    elif female:\n        def cap(c):")
_r("    if female:\n        tube([(-.02,-.092,1.325)","    if G.get('baju'): G['baju'](R,c1,c2)\n    elif female:\n        tube([(-.02,-.092,1.325)")
_r("dv=(en-pr).normalized()","\n        if G.get('arm'): el,pr,en=[V(q) for q in G['arm'][s]]\n        dv=(en-pr).normalized()")
_r("        d['hands'].append(h)\n","        d['hands'].append(h)\n        if G.get('arm'): h.rotation_euler=dv.to_track_quat('-Y','Z').to_euler()\n        d.setdefault('lengan',{})[s]=dict(el=V(el),en=V(en),cuff=ck,hand=h)\n")
G={}; exec(_s); __file__=_f
S.render.engine='CYCLES'
def halus(m,ro,sc=0,st=0):
    t=m.node_tree; b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value=ro; b.inputs['Coat Weight'].default_value=0
    if sc and not any(n.type=='BUMP' for n in t.nodes):
        c=t.nodes.new('ShaderNodeTexCoord'); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=st; u.inputs['Distance'].default_value=.002
        t.links.new(c.outputs['Object'],n.inputs['Vector']); t.links.new(n.outputs[0],u.inputs['Height']); t.links.new(u.outputs['Normal'],b.inputs['Normal'])
def torus(loc,R0,r0,m,p=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R0,minor_radius=r0,major_segments=56,minor_segments=14,location=loc,rotation=rot); return fin(bpy.context.object,m,p)
GOLD=lambda: mat('#e0ad3e',.28,metal=1)
# ---------- pose lengan: siku, pergelangan awal, ujung
def turun(s): return ((s*.265,.005,.98),(s*.262,-.035,.80),(s*.250,-.055,.72))
from mathutils import Quaternion
def rapat(s): return ((s*.285,-.045,1.02),(s*.100,-.232-.012*s,1.005+.012*s))   # tangan bertaut di depan perut
def depan(s): return ((s*.27,-.07,1.03),(s*.205,-.24,1.05),(s*.150,-.335,1.045))
def pegang(s,z=1.10,y=-.36,x=.10): return ((s*.29,-.07,1.02),(s*.21,-.24,z-.01),(s*x,y,z))
def hormat(s): return ((s*.40,-.05,1.24),(s*.300,-.125,1.46),(s*.225,-.150,1.565))
def ekspresi(d,op=.95,up=0,tl=0,tr=0,buka=0,senyum=0,kepala=(0,0,0),lihat=(0,0)):
    d['e']=dict(op=op,up=up,tl=tl,tr=tr,buka=buka,senyum=senyum,kepala=kepala,lihat=lihat)
    for q in d['lids']: q.rotation_euler.x=math.radians(min(BAWAH,85-130*op))
    for q,b,t in zip((-1,1),d['brow'],(tl,tr)): b.location=(q*.062,-.156,.258+up); b.rotation_euler.y=-q*t
    d['mouth'].scale=(.95,1,buka) if buka else (.01,)*3; d['smile'].scale=(.01,)*3 if buka else (1,1,senyum or -.35)
    d['head'].rotation_euler=kepala
    for g in d['eyes']: g.rotation_euler=(lihat[1],0,lihat[0])
BAWAH=58; KK={}; DASAR={}   # DASAR['kanan']: bangun badan langsung dengan lengan ini (untuk lengan yang terus terangkat)
def kaki(R,c,lebar=.075,sepatu='#1d1a1a'):
    m=mat(c,.75); KK[R.name]={}
    for s in(-1,1):
        q=emp('pinggul',(0,0,.66),R); KK[R.name][s]=q; tube([(s*lebar,.0,0),(s*lebar*1.05,.0,-.31),(s*lebar*1.1,.01,-.61)],.085,m,q,[1.15,.95,.80]); sph((s*lebar*1.15,-.05,-.62),(.065,.13,.05),mat(sepatu,.3,coat=.4),q)
# ---------- lengan bergerak: tubuh dibangun dengan lengan terentang, lalu dibengkokkan per gambar
import numpy as np
def rentang(s): return ((s*.40,-.02,1.05),(s*.50,-.03,.965),(s*.60,-.04,.88))
def siapkan(d,female):
    o=d['body']; bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=me; n=len(me.vertices); v=np.empty(n*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); d['v0']=v; d['L']={}; E=np.empty(len(me.edges)*2,int); me.edges.foreach_get('vertices',E); E=E.reshape(-1,2); d['E']=E; d['der']=np.maximum(1,np.bincount(E.ravel(),minlength=n)); d['sendi']=np.zeros(n)
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
    for s in(-1,1):
        g=d['lengan'][s]; sh=np.array((s*(.150 if female else .180),0,1.215)); el=np.array(g['el']); en=np.array(g['en'])
        def dekat(a,b): t=np.clip(((v-a)@(b-a))/((b-a)@(b-a)),0,1); return t,np.linalg.norm(v-(a+t[:,None]*(b-a)),axis=1)
        t1,d1=dekat(sh,el); t2,d2=dekat(el,en); di=np.minimum(d1,d2); sisi=(v[:,0]*s>.10); w=ss((.115-di)/.035)*sisi; panjang=np.where(d2<d1,1+t2,t1)
        w=w*ss((panjang-.02)/.42); f=ss((panjang-.86)/.28); d['sendi']=np.maximum(d['sendi'],np.maximum(4*w*(1-w),4*f*(1-f)*(w>0))); d['L'][s]=dict(sh=sh,el=el,en=en,wu=w*(1-f),wf=w*f)
def _putar(a,b):
    q=V(a).rotation_difference(V(b)); M=np.array(q.to_matrix()); u=a/np.linalg.norm(a); k=np.linalg.norm(b)/np.linalg.norm(a); return M@(np.eye(3)+(k-1)*np.outer(u,u))
def pose(d,kiri=None,kanan=None):
    P=d.setdefault('pose',{}); 
    for s,q in((-1,kiri),(1,kanan)):
        if q is not None: P[s]=(np.array(q[0],float),np.array(q[-1],float))
    v=d['v0']; o=v.copy()
    for s in(-1,1):
        L=d['L'][s]; el,en=P[s]; U=_putar(L['el']-L['sh'],el-L['sh']); F=_putar(L['en']-L['el'],en-el)
        o+=L['wu'][:,None]*((v-L['sh'])@U.T+L['sh']-v)+L['wf'][:,None]*((v-L['el'])@F.T+el-v)
        dv=V(en-el).normalized(); g=d['lengan'][s]; g['cuff'].location=V(en); g['cuff'].rotation_euler=dv.to_track_quat('Z','Y').to_euler(); g['hand'].location=V(en)+dv*.052+V((0,0,-.004)); g['hand'].rotation_euler=(Quaternion(dv,d.get('puntir',{}).get(s,0))@dv.to_track_quat('-Y','Z')).to_euler()
    # haluskan pergeseran di bahu dan siku supaya lipatan tidak patah
    e0,e1=d['E'].T; dp=o-v; k=np.clip(d['sendi']*1.6,0,1)[:,None]
    for _ in range(14):
        a=np.stack([np.bincount(e0,dp[e1,i],len(v))+np.bincount(e1,dp[e0,i],len(v)) for i in range(3)],1)/d['der'][:,None]; dp=dp+k*.7*(a-dp)
    o=v+dp
    d['body'].data.vertices.foreach_set('co',o.ravel()); d['body'].data.update()
def campur(a,b,t):
    t=min(1,max(0,t)); t=t*t*(3-2*t); a=[np.array(x,float) for x in(a[0],a[-1])]; b=[np.array(x,float) for x in(b[0],b[-1])]; q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]; k=math.sin(math.pi*t)*.05; q[1]=q[1]+np.array((0,-k,0)); return q
def tubuh(nama,loc,rz,skin,c1,c2,iris,hair,female,shirt='#f4efe4',arm=None,rambut=None,baju=None):
    G.clear()
    G['arm']={-1:rentang(-1),1:DASAR.pop('kanan',None) or rentang(1)}
    if rambut: G['hair']=rambut
    if baju: G['baju']=baju
    d=person(nama,loc,rz,skin,c1,c2,iris,hair,female,shirt); G.clear(); halus(d['body'].data.materials[0],.72,240,.3); siapkan(d,female); arm=arm or (depan,depan); pose(d,arm[0](-1),arm[1](1)); return d
def tempurung(H,HZ,hm,cut=.55,bawah=-.28):
    o=sph((0,0,HZ+.012),1,hm,H,lambda c:(c.x*.170,c.y*.172+.012,c.z*.194),64,rm=lambda c:(c.y<-.25 and c.z<cut) or c.z<bawah); a=o.modifiers.new('so','SOLIDIFY'); a.thickness=.014; a.offset=-1
# ---------- Weyman
def topi(H,HZ,hm):
    tempurung(H,HZ,hm); t=emp('topi',(0,.012,HZ+.120),H); t.rotation_euler.x=.10; nv=mat('#1b2848',.6); wh=mat('#f7f4ec',.65)
    lathe([(.140,-.022),(.158,-.020),(.160,.020),(.158,.034)],nv,t); lathe([(.150,.026),(.200,.050),(.213,.066),(.200,.084),(.10,.096),(0,.098)],wh,t); torus((0,0,.0),.1605,.006,GOLD(),t)
    sph((0,-.150,-.022),(.115,.075,.010),mat('#15161a',.12,coat=1),t,rot=(.38,0,0)); sph((0,-.166,.030),(.022,.010,.026),GOLD(),t)
def seragam(R,c1,c2):
    sh=mat('#f5f1e8',.7); tube([(0,-.07,1.34),(0,-.112,1.28),(0,-.132,1.19)],.045,sh,R,[1,.9,.3]); tube([(0,-.118,1.318),(0,-.148,1.26),(0,-.150,1.18)],.017,mat('#15161a',.5),R,[1,.9,1])
    nv=mat('#16213d',.6)
    for s in(-1,1):
        tube([(s*.088,-.05,1.335),(s*.066,-.118,1.27),(s*.014,-.148,1.14)],.027,nv,R,[.8,1.05,.5])
        for z in(1.10,1.0,.90): sph((s*.052,-.146,z),(.014,.009,.014),GOLD(),R,seg=18)
        sph((s*.185,.0,1.268),(.058,.050,.014),GOLD(),R,rot=(0,s*.42,0))
        for i in range(7): tube([(s*(.222+.004*math.sin(i)),-.040+i*.0135,1.248),(s*.234,-.040+i*.0135,1.205)],.0055,GOLD(),R)
    for i,c in enumerate(('#c8382f','#e8c24a','#3f7fb5')): box((.108+.0*i,-.137,1.20-i*.017),(.052,.008,.013),mat(c,.6),R,.001,(0,0,.33))
def weyman(loc=(0,0,0),rz=0,arm=(turun,turun)):
    d=tubuh('W',loc,rz,'#efc09c','#1f2f58','#d9a441','#3d6b7a','#4a2c1b',False,arm=arm,rambut=topi,baju=seragam); kaki(d['root'],'#1f2f58'); return d
def tahanan(R,c1,c2):
    pass
    tube([(-.09,-.04,1.335),(0,-.10,1.31),(.09,-.04,1.335)],.022,mat('#e9e6dc',.85),R)
def acak(H,HZ,hm):
    tempurung(H,HZ,hm)
    for i in range(9): x=-.10+.2*i/8; tube([(x,-.112+.05*(x/.1)**2,HZ+.135-.02*(x/.1)**2),(x*1.05,-.095,HZ+.180),(x*.9+.01*math.sin(i*2),.0,HZ+.212)],.019,hm,H,[.4,1.15,.7])
def loreng():
    m=mat('#e9e6dc',.86).copy(); t=m.node_tree; N=t.nodes; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); c=N.new('ShaderNodeTexCoord'); x=N.new('ShaderNodeSeparateXYZ'); q=N.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=12.5; f=N.new('ShaderNodeMath'); f.operation='FRACT'; g=N.new('ShaderNodeMath'); g.operation='GREATER_THAN'; g.inputs[1].default_value=.60
    mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; A=[i for i in mx.inputs if i.type=='RGBA']; A[0].default_value=(.80,.78,.70,1); A[1].default_value=(.025,.028,.036,1)
    t.links.new(c.outputs['Object'],x.inputs[0]); t.links.new(x.outputs[2],q.inputs[0]); t.links.new(q.outputs[0],f.inputs[0]); t.links.new(f.outputs[0],g.inputs[0]); t.links.new(g.outputs[0],mx.inputs[0]); t.links.new([o for o in mx.outputs if o.type=='RGBA'][0],b.inputs['Base Color']); return m
def weyman_penjara(loc=(0,0,0),rz=0,arm=(turun,turun)):
    d=tubuh('WP',loc,rz,'#efc09c','#e9e6dc','#e9e6dc','#3d6b7a','#4a2c1b',False,arm=arm,rambut=acak,baju=tahanan); kaki(d['root'],'#e9e6dc'); L_=loreng(); d['body'].data.materials[0]=L_
    for o in d['root'].children_recursive:
        if o.type=='CURVE' and o.data.materials and o.data.materials[0].name.startswith('#e9e6dc') and abs(o.data.splines[0].bezier_points[0].co.z)<.01: o.data.materials[0]=L_
    return d
# ---------- Putri Fatima
def kerudung(H,HZ,hm):
    tempurung(H,HZ,hm,.50,-.35)
    for q in(-1,1):
        for i in range(6):
            t=i/5; tube([(q*.004,-.085+.03*t,HZ+.196),(q*(.050+.045*t),-.142+.045*t,HZ+.165-.012*t),(q*(.118+.034*t),-.112+.055*t,HZ+.100-.03*t),(q*(.150+.010*t),-.075+.05*t,HZ+.030-.03*t)],.0165,hm,H,[.6,1.1,1.05,.6])
        for i in range(3): tube([(q*.150,-.060+.035*i,HZ+.06),(q*.166,-.066+.035*i,HZ-.05),(q*.150,-.082+.035*i,HZ-.16),(q*.128,-.100+.03*i,HZ-.27)],.026,hm,H,[.7,1.05,1,.5])
        torus((q*.150,-.098,HZ-.075),.016,.0035,GOLD(),H,(math.pi/2,0,q*.5)); sph((q*.150,-.100,HZ-.103),(.010,.010,.014),mat('#1f9a8c',.1,coat=1),H,seg=16)
    tube([(q*.125,-.118+.02*abs(q),HZ+.112-.028*abs(q)+.040*(1-abs(q))) for q in(-1,-.5,0,.5,1)],.0050,GOLD(),H)
    sph((0,-.148,HZ+.128),(.016,.010,.022),mat('#c23b52',.1,coat=1),H,seg=20); sph((0,-.142,HZ+.128),(.021,.008,.027),GOLD(),H,seg=20); sph((.017,-.176,HZ-.036),.0042,mat('#ffffff',.05,coat=1),H,seg=12)
def selendang(R,c='#f3d9b4',k=1):
    # kain jatuh dari atas kepala ke punggung dan bahu; depan terbuka
    P=[(.004,.004,1.752,1.9),(.095,.095,1.735,1.9),(.165,.165,1.668,1.72),(.198,.192,1.570,1.70),(.200,.190,1.480,1.74),(.186,.165,1.395,1.82),(.205,.160,1.320,1.98),(.262,.178,1.235,2.06),(.300,.196,1.120,1.98),(.312,.206,.960,1.86),(.318,.212,.780,1.78),(.322,.216,.600,1.74)]
    n=56; vs=[]; fs=[]; m=mat(c,.62)
    for a,(rx,ry,z,T) in enumerate(P):
        w=max(0,a-4)/7
        for i in range(n+1):
            t=-T+2*T*i/n; f=1+.045*w*math.sin(t*9+a*.25); vs.append((rx*f*math.sin(t),ry*f*math.cos(t)+.012*(a<7),z-.03*w*math.cos(t*2)))
    for a in range(len(P)-1): fs+=[(a*(n+1)+i,a*(n+1)+i+1,(a+1)*(n+1)+i+1,(a+1)*(n+1)+i) for i in range(n)]
    me=bpy.data.meshes.new('sl'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('sl',me); S.collection.objects.link(o); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.007; q.offset=1; u=o.modifiers.new('su','SUBSURF'); u.levels=u.render_levels=1; fin(o,m,R)
    for e in(0,n): tube([vs[a*(n+1)+e] for a in range(1,len(P))],.0075,GOLD(),R)
def jubah(R,c1,c2):
    selendang(R)
    for z in(1.02,.94,.86): sph((0,-.150,z),(.013,.009,.013),GOLD(),R,seg=16)
    tube([(-.085,-.055,1.335),(-.055,-.112,1.275),(0,-.138,1.225),(.055,-.112,1.275),(.085,-.055,1.335)],.0085,GOLD(),R); sph((0,-.150,1.205),(.018,.010,.024),mat('#1f9a8c',.1,coat=1),R,seg=20)
    for q in(-1,1): tube([(q*.030,-.137,1.17),(q*.036,-.146,1.0),(q*.040,-.158,.78)],.0055,GOLD(),R)
    lathe([(.224,.74),(.236,.60),(.285,.30),(.325,.06),(.330,.03),(.322,.022),(.0,.02)],mat('#7b2447',.8),R,1,.85); torus((0,0,.05),.326,.012,GOLD(),R).scale=(1,.85,1); torus((0,0,.735),.226,.011,GOLD(),R).scale=(1,.80,1)
def fatima(loc=(0,0,0),rz=0,arm=None):
    arm=arm or (rapat,rapat); d=tubuh('F',loc,rz,'#c98f66','#7b2447','#d9a441','#4a2f1c','#1b1210',True,arm=arm,rambut=kerudung,baju=jubah)
    d['puntir']={s:(-s*1.15 if arm[0 if s<0 else 1] is rapat else 0) for s in(-1,1)}; pose(d); return d
# ---------- pria tua (menteri, presiden)
def ubanan(H,HZ,hm):
    tempurung(H,HZ,hm)
    for i in range(11): x=-.105+.21*i/10; a=abs(x)/.115; tube([(x,-.112+.05*a*a,HZ+.130-.026*a*a),(x*.98,-.098+.035*a*a,HZ+.176-.032*a*a),(x*.9,-.02,HZ+.203-.034*a*a),(x*.8,.10,HZ+.178-.03*a*a)],.0165,hm,H,[.45,1.15,1.1,.6])
def menteri(loc=(0,0,0),rz=0,arm=(depan,depan)):
    d=tubuh('M',loc,rz,'#f0c4a6','#4a4038','#332b25','#5a6f7f','#d8d5cd',False,arm=arm,rambut=lambda H,HZ,hm:(ubanan(H,HZ,hm),[tube([(s*.004,-.168,HZ-.052),(s*.034,-.170,HZ-.058),(s*.066,-.146,HZ-.078)],.0145,hm,H,[.8,1.15,.35]) for s in(-1,1)]),baju=jas('#7a2f2f')); kaki(d['root'],'#4a4038'); return d
def jas(dasi):
    def f(R,c1,c2):
        for s in(-1,1): tube([(s*.085,-.05,1.33),(s*.055,-.118,1.27),(s*.012,-.146,1.13)],.026,c2,R,[.8,1,.5])
        tube([(0,-.07,1.34),(0,-.112,1.27),(0,-.137,1.15)],.045,mat('#f5f1e8',.7),R,[1,.9,.3]); tube([(0,-.118,1.315),(0,-.150,1.25),(0,-.162,1.13)],.018,mat(dasi,.5),R,[.9,.9,1.2])
        for z in(1.05,.95): sph((0,-.146,z),(.012,.008,.012),mat('#1b1714',.4),R,seg=16)
    return f
def presiden(loc=(0,0,0),rz=0,arm=(turun,turun)):
    d=tubuh('P',loc,rz,'#f2c7a8','#2c2f38','#20232a','#5a6f7f','#c9c7c2',False,arm=arm,rambut=ubanan,baju=jas('#294d8f')); kaki(d['root'],'#2c2f38'); return d
# ---------- Moli A2
def moli(loc=(0,0,0),rz=0,arm=None,kamera=True):
    G.clear()
    G['arm']={-1:rentang(-1),1:rentang(1)}
    d=person('Moli',loc,rz,'#e9b28b','#f7b41c','#c67f0a','#6b3f1f','#35201a',True,'#fff'); G.clear(); H=d['head']; R=d['root']; siapkan(d,True); arm=arm or (depan,depan); pose(d,arm[0](-1),arm[1](1))
    halus(d['body'].data.materials[0],.68,260,.35); halus(mat('#c67f0a',.5),.72,260,.35); halus(mat('#35201a',.42),.56); halus(mat('#f07a12',.4),.52)
    H.scale=(.93,.95,1.0); d['smile'].children[0].data.materials[0]=mat('#a83a35',.35)
    for g in d['eyes']: g.parent.scale=(.90,.92,.88)
    for b in d['brow']: b.scale=(1.05,1,1.25)
    tube([(.150,.075,1.255),(.140,.010,1.292),(.118,-.070,1.268),(.080,-.128,1.200),(-.02,-.150,1.08),(-.13,-.135,.93),(-.20,-.09,.82)],.0125,mat('#6b3d22',.5),R); kaki(R,'#2f3b52',sepatu='#7a4526')
    if kamera:
        k=mat('#23272c',.35,coat=.4)
        for s in(-1,1): tube([(s*.085,-.060,1.345),(s*.088,-.112,1.285),(s*.060,-.165,1.232)],.006,k,R)
        kam(R,(0,-.180,1.205))
    return d
def kam(p,loc):
    k=mat('#23272c',.35,coat=.4); e=emp('kam',loc,p); box((0,0,0),(.125,.05,.078),k,e,.010); box((0,0,.044),(.045,.04,.018),k,e,.006); cyl((0,-.035,-.002),.032,.035,mat('#8f979c',.25,metal=1),e,(math.pi/2,0,0)); cyl((0,-.054,-.002),.024,.006,mat('#1b2c44',.08,coat=1),e,(math.pi/2,0,0),.002); return e
def map_kasus(p,loc,rot,a='CASE 001',b='TRUE STORY'):
    f=emp('map',loc,p); f.rotation_euler=rot; box((0,.004,.0),(.262,.008,.166),mat('#c99a52',.75),f,.002); box((0,-.002,-.004),(.262,.005,.158),mat('#e2b56a',.75),f,.002); box((-.075,.004,.088),(.09,.007,.018),mat('#c99a52',.75),f,.002)
    rd=mat('#c5281f',.6); text(a,(0,-.0055,.018),.040,mat('#3a2415',.7),f,ex=.0003); text(b,(0,-.0055,-.036),.025,rd,f,ex=.0003)
    for z in(-.017,-.055): box((0,-.0052,z),(.178,.001,.003),rd,f,0)
    for x in(-.0875,.0875): box((x,-.0052,-.036),(.003,.001,.041),rd,f,0)
    return f
def jari(p,xs,y,z0,skin):
    for q in(-1,1):
        for i in range(4): sph((q*(xs-.003*(i%3)),y,z0+i*.0185),(.024,.0085,.0088),mat(skin,.48,.12),p,seg=20)
# ---------- cahaya, kamera, dunia
def area(loc,tgt,e,sz,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=sz; l.color=c; o=bpy.data.objects.new('a',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(V(tgt)-V(loc)).to_track_quat('-Z','Y').to_euler(); return o
def tiga(t=(0,0,1.45),k=1,hangat=(1,.91,.78),dingin=(.76,.87,1)):
    t=V(t); area(t+V((-1.3,-1.6,1.15)),t,38*k,.9,hangat); area(t+V((1.6,-1.1,.35)),t,12*k,1.1,dingin); area(t+V((.8,1.1,.95)),t,32*k,.6,hangat)
def dunia(c=(.75,.82,.95),k=.3):
    S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; n=S.world.node_tree.nodes; b=n.get('Background') or n.new('ShaderNodeBackground'); b.inputs[0].default_value=(*c,1); b.inputs[1].default_value=k
def kamera(pos,tgt,lens=50,f=3.2,fokus=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.sensor_fit='VERTICAL'; c.sensor_height=36; c.clip_start=.02; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); o.location=pos; o.rotation_euler=(V(tgt)-V(pos)).to_track_quat('-Z','Y').to_euler(); S.camera=o
    c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(V(fokus or tgt)-V(pos)).length-.12; return o
def atur():
    r=S.render; r.resolution_x=1080; r.resolution_y=1920; r.resolution_percentage=int(os.environ.get('PCT','35')); r.threads_mode='FIXED'; r.threads=int(os.environ.get('TH','1'))
    S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.exposure=float(os.environ.get('EXP','-.02'))
    if os.environ.get('ENGINE')=='EEVEE': S.render.engine='BLENDER_EEVEE'; S.eevee.taa_render_samples=int(os.environ.get('SPP','32'))
    else:
        C=S.cycles; C.device='CPU'; C.samples=int(os.environ.get('SPP','12')); C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=5; C.sample_clamp_indirect=4
def simpan(p): atur(); S.render.filepath=p; bpy.ops.render.render(write_still=True)

def gambar(p,loc,w,h,file,rot=(0,0,0)):
    me=bpy.data.meshes.new('g'); me.from_pydata([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[],[(0,1,2,3)]); u=me.uv_layers.new()
    for i,q in enumerate(((0,0),(1,0),(1,1),(0,1))): u.data[i].uv=q
    m=bpy.data.materials.new('foto'); m.use_nodes=True; t=m.node_tree; b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED'); im=t.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(file); t.links.new(im.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.45
    o=bpy.data.objects.new('g',me); me.materials.append(m); S.collection.objects.link(o); o.parent=p; o.location=loc; o.rotation_euler=rot; return o

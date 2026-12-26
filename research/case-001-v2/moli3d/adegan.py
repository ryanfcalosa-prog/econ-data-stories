import bpy,json,math,sys,random,os
from mathutils import Vector as V
HERE=os.path.dirname(os.path.abspath(__file__)); W=json.load(open(HERE+'/waktu.json')); FPS=24
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; random.seed(4)
_m={}
def mat(c,r=.55,sss=0,em=0,metal=0,coat=0):
    k=(c,r,sss,em,metal,coat)
    if k in _m: return _m[k]
    h=c.lstrip('#'); f=lambda x:((x+.055)/1.055)**2.4 if x>.04045 else x/12.92
    rgb=[f(int(h[i:i+2],16)/255) for i in (0,2,4)]+[1]
    m=bpy.data.materials.new(c); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); I=b.inputs
    I['Base Color'].default_value=rgb; I['Roughness'].default_value=r; I['Metallic'].default_value=metal
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.02,.008,.005); I['Subsurface Scale'].default_value=1
    if coat: I['Coat Weight'].default_value=coat
    if em: I['Emission Color'].default_value=rgb; I['Emission Strength'].default_value=em
    _m[k]=m; return m
def fin(o,m,p=None,sm=True):
    o.data.materials.append(m)
    if sm and o.type=='MESH': o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    if p: o.parent=p
    return o
def emp(n,loc=(0,0,0),p=None):
    o=bpy.data.objects.new(n,None); S.collection.objects.link(o); o.location=loc; o.parent=p; return o
def sph(loc,sc,m,p=None,fn=None,seg=40,rot=(0,0,0),rm=None):
    import bmesh
    b=bmesh.new(); bmesh.ops.create_uvsphere(b,u_segments=seg,v_segments=seg//2,radius=1)
    if rm: bmesh.ops.delete(b,geom=[f for f in b.faces if rm(f.calc_center_median())],context='FACES')
    if fn:
        for v in b.verts: v.co=V(fn(v.co))
    me=bpy.data.meshes.new('s'); b.to_mesh(me); b.free(); o=bpy.data.objects.new('s',me); S.collection.objects.link(o)
    o.location=loc; o.scale=sc if hasattr(sc,'__len__') else (sc,)*3; o.rotation_euler=rot; return fin(o,m,p)
def box(loc,sz,m,p=None,bev=.01,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=sz; bpy.ops.object.transform_apply(location=False,rotation=False)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    return fin(o,m,p,False)
def cyl(loc,r,h,m,p=None,rot=(0,0,0),bev=.005):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,rotation=rot,vertices=48); o=bpy.context.object
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'; fin(o,m,p); o.modifiers.new('w','WEIGHTED_NORMAL'); return o
def tube(pts,r,m,p=None,radii=None):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; c.resolution_u=12
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for i,q in enumerate(pts):
        b=s.bezier_points[i]; b.co=q; b.handle_left_type=b.handle_right_type='AUTO'; b.radius=radii[i] if radii else 1
    o=bpy.data.objects.new('c',c); S.collection.objects.link(o); return fin(o,m,p)
def lathe(prof,m,p=None,sx=1,sy=1,loc=(0,0,0)):
    n=48; vs=[];fs=[]
    for r,z in prof: vs+=[(r*sx*math.cos(2*math.pi*i/n),r*sy*math.sin(2*math.pi*i/n),z) for i in range(n)]
    for j in range(len(prof)-1): fs+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
    me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('l',me); S.collection.objects.link(o); o.location=loc; s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2; return fin(o,m,p)
def text(t,loc,size,m,p=None,rot=(math.pi/2,0,0),ex=.004):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=size; c.extrude=ex; c.align_x='CENTER'; c.align_y='CENTER'; o=bpy.data.objects.new('t',c); S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.data.materials.append(m)
    try: c.font=bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'case001','aset','DejaVuSans-Bold.ttf'),check_existing=True)
    except Exception: pass
    if p: o.parent=p
    return o
def fuse(objs,par,m,vox,it):
    import bmesh
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); inv=par.matrix_world.inverted(); b=bmesh.new()
    for o in objs:
        e=o.evaluated_get(dg); me=e.to_mesh(); me.transform(inv@o.matrix_world); b.from_mesh(me); e.to_mesh_clear()
    bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5); bmesh.ops.recalc_face_normals(b,faces=b.faces)
    me=bpy.data.meshes.new('fu'); b.to_mesh(me); b.free(); me.materials.clear()
    n=bpy.data.objects.new('fu',me); S.collection.objects.link(n); me.materials.append(m); n.parent=par
    q=n.modifiers.new('r','REMESH'); q.mode='VOXEL'; q.voxel_size=vox; q.use_smooth_shade=True
    if it: k=n.modifiers.new('k','SMOOTH'); k.factor=.5; k.iterations=it
    for o in objs: bpy.data.objects.remove(o)
    return n
def pipi(skin,HZ):
    m=mat(skin,.48,.12).copy(); t=m.node_tree; N=t.nodes; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); c0=tuple(b.inputs['Base Color'].default_value)
    tc=N.new('ShaderNodeTexCoord'); ab=N.new('ShaderNodeVectorMath'); ab.operation='ABSOLUTE'; di=N.new('ShaderNodeVectorMath'); di.operation='DISTANCE'; di.inputs[1].default_value=(.098,.112,HZ-.045)
    mr=N.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs['From Min'].default_value=.004; mr.inputs['From Max'].default_value=.046; mr.inputs['To Min'].default_value=.42; mr.inputs['To Max'].default_value=0
    mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; A=[i for i in mx.inputs if i.type=='RGBA']; A[0].default_value=c0; A[1].default_value=(.80,.17,.12,1)
    t.links.new(tc.outputs['Object'],ab.inputs[0]); t.links.new(ab.outputs[0],di.inputs[0]); t.links.new(di.outputs['Value'],mr.inputs['Value']); t.links.new(mr.outputs[0],mx.inputs[0]); t.links.new([o for o in mx.outputs if o.type=='RGBA'][0],b.inputs['Base Color']); return m
# ---------- orang; menghadap -Y
def person(name,loc,rz,skin,coat,coat2,iris,hair,female,shirt):
    R=emp(name,loc); R.rotation_euler.z=rz; sk=mat(skin,.48,.12); H=emp(name+'H',(0,0,1.36),R); d={'root':R,'head':H}
    def face(c):
        x,y,z=c; t=max(0,-z); x*=1-(.26 if female else .16)*t**1.5; y*=1-.10*t
        if y<0 and z<0: y-=.03*t
        return x*.158,y*.158,z*.178
    HZ=.17; hp=[sph((0,0,HZ),1,sk,H,face,64)]
    for s in(-1,1): hp.append(sph((s*.157,.01,HZ-.01),(.02,.03,.04),sk,H))
    hp.append(lathe([(0,-.12),(.054,-.12),(.05,-.02),(.054,.06),(0,.07)],sk,H))
    hp.append(sph((0,-.164,HZ-.030),(.021,.021,.017),sk,H)); hp.append(sph((0,-.153,HZ-.004),(.012,.018,.036),sk,H))
    fuse(hp,H,pipi(skin,HZ) if female else sk,.0036,7)
    d['lids']=[];d['eyes']=[];d['brow']=[]
    for s in(-1,1):
        e=emp('e',(s*.062,-.118,HZ+.022),H); r=.043 if female else .037
        sph((0,0,0),(r,r*.92,r*1.04),mat('#fbf8f2',.15,coat=.6),e)
        g=emp('g',(0,0,0),e); d['eyes'].append(g)
        sph((0,-r*.655,0),(r*.60,r*.31,r*.64),mat(iris,.2,coat=1),g); sph((0,-r*.855,0),(r*.33,r*.13,r*.36),mat('#120c0c',.1,coat=1),g); sph((r*.2,-r*.925,r*.18),r*.10,mat('#ffffff',.2,em=2),g,seg=12)
        L=sph((0,0,0),(r*1.075,)*3,sk,e,rm=lambda c:c.z<0); d['lids'].append(L)
        if not female: tube([(1.0*math.sin(q),-1.0*math.cos(q),0) for q in(-1.05,-.7,-.35,0,.35,.7,1.05)],.065,mat('#3a2a22',.6),L,[.35,.8,1,1.1,1,.8,.35])
        if female:
            tube([(-r*1.0,-r*.42,0),(0,-r*1.0,0),(r*1.0,-r*.42,0)],.0042,mat('#20130f',.5),L).scale=(1/(r*1.09),1/(r*.98),1/(r*1.17))
            L.children[0].scale=(1,)*3; 
            for q,b in zip(L.children[0].data.splines[0].bezier_points,[(-1.0,-.35,0),(0,-1.02,0),(1.0,-.35,0)]): q.co=b
            L.children[0].data.bevel_depth=.085
        b=emp('b',(s*.062,-.151,HZ+.092),H); d['brow'].append(b); w=.034 if female else .037
        tube([(-w,.012 if s<0 else .001,-.004),(0,-.004,.005),(w,.001 if s<0 else .012,-.004)],.0058 if female else .0075,mat(hair,.7),b,[.6,1,.6] )
    M=emp('m',(0,-.147,HZ-.088),H); d['mouth']=M
    sph((0,.004,0),(.033,.014,.02),mat('#4a1518',.5),M); sph((0,.0,.0095),(.024,.012,.0065),mat('#f7f2ea',.25),M); sph((0,-.001,-.0125),(.017,.011,.006),mat('#c25a5c',.4),M)
    lip=mat('#b4524e' if female else '#a8674f',.4)
    d['smile']=tube([(-.034,-.001,.003),(0,-.0125,-.003),(.034,-.001,.003)],.0036,lip,emp('sm',(0,-.147,HZ-.088),H),[.5,1,.5]).parent
    if female:
        pass
    hm=mat(hair,.42)
    if female:
        def cap(c):
            x,y,z=c
            if z<-.05: k=(-z-.05); x*=1+.55*k; y=y*(1-.1*k); z=-.05-k*1.12
            return x*.186,y*.182+.014,z*.200
        o=sph((0,0,HZ+.012),1,hm,H,cap,72,rm=lambda c:(c.y<-.30 and c.z<.62 and abs(c.x)<.90) or c.z<-.88)
        a=o.modifiers.new('so','SOLIDIFY'); a.thickness=.02; a.offset=-1; b=o.modifiers.new('su','SUBSURF'); b.levels=b.render_levels=1
        def lock(p,r,m): tube(p,r,m,H,[.45,1.05,1,.35])
        for i in range(7):
            t=i/6; x0=-.03+.02*t; x1=-.165+t*.14; lock([(x0,-.085-.02*t,HZ+.192),((x0+x1)/2-.012,-.150,HZ+.165-.01*t),(x1,-.158+.05*(1-t)**2,HZ+.142-.03*(1-t)),(x1-.012,-.140+.06*(1-t)**2,HZ+.118-.07*(1-t))],.021,hm)
        OR=mat('#f07a12',.4)
        for q in(-.028,-.004,.018): lock([(q,.02,HZ+.205),(q,-.06,HZ+.196),(q*1.3,-.125,HZ+.176),(q*1.8,-.152,HZ+.146)],.021,hm)
        for i in range(5):
            t=i/4; x1=.03+t*.135; lock([(0,-.088,HZ+.192),(.03+t*.05,-.145+.01*t,HZ+.172),(x1,-.160+.055*t*t,HZ+.142-.03*t),(x1+.014,-.142+.065*t*t,HZ+.120-.09*t)],.021,OR if i in(1,2) else hm)
        for s in(-1,1):
            for j in range(3): tube([(s*(.150+.008*j),-.075+.05*j,HZ+.09),(s*(.176+.006*j),-.08+.05*j,HZ-.01),(s*(.176+.004*j),-.085+.05*j,HZ-.10),(s*.150,-.082+.05*j,HZ-.165)],.030,hm,H,[.8,1,1,.45])
    else:
        o=sph((0,0,HZ+.012),1,hm,H,lambda c:(c.x*.170,c.y*.170+.012,c.z*.196),64,rm=lambda c:(c.y<-.25 and c.z<.55) or c.z<-.28)
        a=o.modifiers.new('so','SOLIDIFY'); a.thickness=.014; a.offset=-1
        for i in range(11):
            t=i/10; x=-.105+.22*t; a=abs(x)/.115; tube([(x,-.112+.050*a*a,HZ+.128-.026*a*a),(x*.98+.004,-.098+.035*a*a,HZ+.176-.032*a*a),(x*.9+.008,-.02,HZ+.204-.034*a*a),(x*.8,.10,HZ+.178-.03*a*a)],.0165,hm,H,[.45,1.15,1.1,.6])
        for s in(-1,1): tube([(s*.004,-.166,HZ-.054),(s*.028,-.166,HZ-.058),(s*.052,-.150,HZ-.068)],.0095,hm,H,[.8,1.1,.3])
    c1=mat(coat,.38 if female else .7,coat=.35 if female else 0); c2=mat(coat2,.5)
    prof=[(.0,1.335),(.075,1.33),(.135,1.295),(.183,1.235),(.196,1.13),(.188,1.0),(.205,.85),(.235,.62),(.24,.55),(0,.55)] if female else [(.0,1.335),(.08,1.33),(.155,1.30),(.215,1.235),(.225,1.12),(.21,.95),(.205,.75),(.20,.55),(0,.55)]
    bp=[lathe(prof,c1,R,1,.68)]
    if female:
        tube([(-.02,-.092,1.325),(-.098,-.04,1.36),(-.10,.06,1.375),(0,.11,1.375),(.10,.06,1.375),(.098,-.04,1.36),(.02,-.092,1.325)],.032,c2,R)
        for q in(-1,1): sph((q*.02,-.092,1.325),.032,c2,R)
        tube([(0,-.10,1.31),(0,-.131,1.20),(0,-.135,1.05),(0,-.142,.8)],.006,c2,R)
        for z in(1.22,1.10,.98): cyl((.028,-.137,z),.013,.012,mat('#fff3d6',.3),R,(math.pi/2,0,0),.003)
        for s in(-1,1): tube([(s*.035,-.115,1.30),(s*.038,-.138,1.24),(s*.036,-.142,1.17)],.0045,mat('#fff3d6',.5),R)
    else:
        for s in(-1,1): tube([(s*.085,-.05,1.33),(s*.055,-.118,1.27),(s*.012,-.146,1.13)],.026,c2,R,[.8,1,.5])
        sh=mat(shirt,.7); tube([(0,-.07,1.34),(0,-.112,1.27),(0,-.137,1.15)],.045,sh,R,[1,.9,.3])
        tie=mat('#8d2f33',.5); tube([(0,-.118,1.315),(0,-.150,1.25),(0,-.165,1.12)],.018,tie,R,[.9,.9,1.2]); sph((0,-.118,1.318),(.018,.014,.014),tie,R)
        box((.115,-.152,1.17),(.07,.008,.024),mat('#e9c65a',.3,metal=.6),R,.003,(0,0,.25)); text('PAUL',(.115,-.1575,1.17),.016,mat('#2b2b2b'),R,(math.pi/2,0,.25),.0004)
    def hand(p,rz):
        h=emp('hd',p,R); h.rotation_euler=(0,0,rz); q=[sph((0,0,0),(.036,.046,.019),sk,h)]
        q.append(tube([(-.020*(1 if p[0]<0 else -1)*-1,.004,0),(.042*(1 if p[0]<0 else -1),-.018,0),(.046*(1 if p[0]<0 else -1),-.042,-.004)],.0105,sk,h,[1.1,1,.85])); q.append(sph((0,.030,.002),(.026,.03,.018),sk,h))
        for i in range(4): x=-.026+i*.0175; l=[.045,.054,.052,.042][i]; tube([(x,-.03,.004),(x*1.1,-.03-l*.6,.008),(x*1.15,-.03-l,-.005)],.0098,sk,h,[1,1,.85]) if False else q.append(tube([(x,-.02,.003),(x*1.12,-.03-l*.6,.007),(x*1.2,-.03-l,-.004)],.0088,sk,h,[1.1,1,.85]))
        fuse(q,h,sk,.0026,4); return h
    d['hands']=[]
    for s in(-1,1):
        sh=(s*(.10 if female else .12),.01,1.245); hd=(s*.115,-.40,1.045) if female else (s*.16,-.36,1.045); el=(s*(.27 if female else .29),-.07,1.03)
        pr=V((s*(.205 if female else .235),-.24,1.05)); en=V((s*(.150 if female else .185),-.335,1.045)); dv=(en-pr).normalized()
        bp.append(sph((s*(.150 if female else .180),0,1.215),(.070,.070,.066),c1,R)); bp.append(tube([sh,(s*(.185 if female else .215),-.005,1.195),el,pr,en],.052,c1,R,[1.1,1.2,1.08,.92,.86]))
        ck=lathe([(.030,-.020),(.049,-.020),(.0515,-.012),(.0515,.012),(.049,.020),(.030,.020)],c2,R,loc=en); ck.rotation_euler=dv.to_track_quat('Z','Y').to_euler()
        h=hand(en+dv*.052+V((0,0,-.004)),math.atan2(dv.x,-dv.y))
        d['hands'].append(h)
    d['body']=fuse(bp,R,c1,.0075,10)
    return d
moli=person('Moli',(0,0,0),0,'#eab48c','#f5b21e','#d18a0c','#6b3f1f','#3a221a',True,'#fff')
paul=person('Paul',(0,-1.22,.06),math.pi,'#c68a63','#2c5561','#1f3f49','#3b5b46','#2a2320',False,'#f3eee2')
# ---------- bank
wood=mat('#8a5a36',.45); teal=mat('#1f5c5e',.6); cream=mat('#efe2c6',.8); gold=mat('#d9a441',.3,metal=.8)
box((0,-.60,.985),(3.4,.62,.05),mat('#e9e0cf',.22,coat=.3),bev=.012); box((0,-.60,.48),(3.3,.46,.96),wood)
box((0,-1,-.02),(9,9,.04),mat('#c9b28c',.3,coat=.2),bev=0)
for i in range(-4,5): box((i*.38,-.36,.5),(.03,.02,.8),mat('#6d4527',.5),bev=.004)
Y=-2.9; box((0,Y,1.6),(7,.1,3.4),teal,bev=0)
for i in range(-5,6): box((i*.6,Y+.06,1.0),(.5,.03,1.5),mat('#286f70',.55),bev=.015)
box((0,Y+.08,1.84),(7,.08,.06),gold); 
text('HOLLOW CREEK BANK',(0,Y+.10,2.12),.17,gold,rot=(math.pi/2,0,math.pi),ex=.012)
cyl((.95,Y+.09,1.32),.42,.08,mat('#a9b0b3',.28,metal=.9),rot=(math.pi/2,0,0)); cyl((.95,Y+.14,1.32),.30,.06,mat('#8b9396',.3,metal=.9),rot=(math.pi/2,0,0))
for a in range(4): t=a*math.pi/4; tube([(.95-.2*math.cos(t),Y+.21,1.32-.2*math.sin(t)),(.95+.2*math.cos(t),Y+.21,1.32+.2*math.sin(t))],.013,gold)
cyl((-.85,Y+.10,1.55),.19,.05,mat('#f7f2e6',.4),rot=(math.pi/2,0,0)); tube([(-.85,Y+.135,1.55),(-.85,Y+.135,1.68)],.008,mat('#222222')); tube([(-.85,Y+.135,1.55),(-.77,Y+.135,1.52)],.008,mat('#222222'))
# lobi di belakang Moli
Y2=3.0; box((0,Y2,1.6),(7,.1,3.4),cream,bev=0); box((0,Y2-.06,.35),(7,.05,.7),wood)
for x in(-1.35,0,1.35):
    box((x,Y2-.06,1.75),(.98,.06,1.75),mat('#ffffff',.6)); box((x,Y2-.08,1.75),(.84,.05,1.6),mat('#bfe4f7',.4,em=2.2),bev=0); box((x,Y2-.12,1.75),(.03,.03,1.6),mat('#ffffff',.6)); box((x,Y2-.12,1.9),(.84,.03,.03),mat('#ffffff',.6))
for x in(-.68,.68): cyl((x,2.5,1.6),.13,3.4,mat('#f4ead4',.5)); cyl((x,2.5,.1),.18,.2,gold)
def plant(x,y,z=0,k=1):
    cyl((x,y,z+.14*k),.12*k,.28*k,mat('#c4583a',.6))
    for i in range(14): a=i*2.4; l=(.22+.12*random.random())*k; q=.35+.5*random.random(); sph((x+l*.62*math.cos(a),y+l*.62*math.sin(a),z+.36*k+l*q),(l*.6,.05*k,.014),mat(['#2f7d46','#3f9a55','#27693d'][i%3],.4),rot=(0,-q*1.1,a),seg=16)
plant(-1.0,1.5,0,2.0); plant(1.15,1.7,0,1.8); plant(.80,-.62,1.01,.55)
for x,y,c,h in((-.62,1.55,'#7a4a8c','#2a1c18'),(.55,1.95,'#b5463a','#c9a35a')):
    sph((x,y,1.42),(.13,.13,.15),mat('#d9a27c',.5,.1)); sph((x,y+.015,1.46),(.142,.142,.14),mat(h,.6),rm=lambda q:q.y<-.3 and q.z<.3); lathe([(0,1.28),(.09,1.26),(.19,1.15),(.19,.8),(.2,.5)],mat(c,.7),None,1,.7,(x,y,0)); cyl((x,y,.3),.12,.6,mat('#2d3547',.8))
# monitor + meja
MO=emp('mon',(.36,-.74,1.01)); MO.rotation_euler.z=math.radians(-25)
def mon(p):
    dk=mat('#23272c',.35); box((0,0,.20),(.40,.03,.27),dk,p); box((0,-.017,.20),(.37,.004,.24),mat('#e8f0f2',.5,em=.55),p,0); cyl((0,.03,.05),.02,.1,dk,p); cyl((0,.03,.006),.08,.012,dk,p)
    k=mat('#1c2b33',.6); f=(math.pi/2,0,0); box((0,-.0205,.297),(.37,.003,.045),mat('#1f5c5e',.5,em=.5),p,0); text('ACCOUNT RECORD',(0,-.024,.297),.024,mat('#ffffff',.5,em=1),p,f,.0002)
    text('MOLI HART',(0,-.024,.243),.036,k,p,f,.0002); text('STATUS',(0,-.024,.196),.018,mat('#5f7078',.6),p,f,.0002)
    box((0,-.0205,.140),(.31,.003,.062),mat('#cf2f2b',.5,em=.7),p,0); text('DECEASED',(0,-.024,.140),.047,mat('#ffffff',.5,em=1.4),p,f,.0002)
mon(MO)
box((-.30,-.52,1.018),(.21,.15,.012),mat('#fffaf0',.8),rot=(0,0,.2),bev=.001); tube([(-.24,-.50,1.03),(-.34,-.56,1.03)],.005,mat('#24344d',.3))
card=box((.02,-.50,1.016),(.086,.054,.004),mat('#e6553f',.3,coat=.5),bev=.001,rot=(0,0,-.3))
# ---------- cahaya
def area(loc,tgt,e,sz,c): 
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=sz; l.color=c; o=bpy.data.objects.new('a',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(V(tgt)-V(loc)).to_track_quat('-Z','Y').to_euler(); return o
area((-1.3,-1.5,2.7),(0,0,1.45),34,.9,(1,.90,.76)); area((1.6,-.7,1.9),(0,0,1.45),9,1.0,(.72,.86,1)); area((.7,1.3,2.5),(0,0,1.5),34,.6,(1,.82,.55))
area((1.1,.7,2.6),(0,-1.2,1.5),36,.9,(1,.90,.76)); area((-1.5,-.3,1.9),(0,-1.2,1.5),9,1.0,(.72,.86,1)); area((-.8,-2.5,2.5),(0,-1.2,1.5),26,.5,(1,.8,.5))
area((0,1.7,3.0),(0,1.7,0),45,2.2,(1,.95,.86)); area((0,-2.1,3.0),(0,-2.7,1),24,1.8,(1,.93,.82))
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; bg=S.world.node_tree.nodes.get('Background') or S.world.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.75,.82,.95,1); bg.inputs[1].default_value=.28
# ---------- animasi
def tree(o): return [o]+[y for c in o.children for y in tree(c)]
HID={0:'paul',2:'paul',3:'paul',4:'moli'}
fr=lambda t:1+t*FPS; END=int(8.58*FPS)
def key(o,p,t,v): 
    setattr(o,p,v); o.keyframe_insert(p,frame=fr(t))
def lids(d,t,a):  # a: 0 tertutup .. 1 terbuka
    for L in d['lids']: key(L,'rotation_euler',t,(math.radians(-88+110*a if False else 85-130*a),0,0))
def brow(d,t,up,tilt):
    for s,b in zip((-1,1),d['brow']): z0=.17+(.086 if d is moli else .092); key(b,'location',t,(s*.062,-.156,z0+up)); key(b,'rotation_euler',t,(0,-s*tilt,0))
def look(d,t,x,z):
    for g in d['eyes']: key(g,'rotation_euler',t,(z,0,x))
def head(d,t,rx,ry,rz): key(d['head'],'rotation_euler',t,(rx,ry,rz))
def talk(d,who):
    for f in range(END+2):
        t=f/FPS; a=0
        for w in W:
            if w['who']==who and w['start']<=t<w['end']:
                e=w['env']; i=min(len(e)-1,int((t-w['start'])*FPS)); a=min(1,e[i]/(.75*max(e)))
        v=.12+.88*a if a>.10 else 0
        key(d['mouth'],'scale',t,(.92-.22*v+.12*math.sin(f*1.7)*v,1,max(.02,v*(.85+.25*math.sin(f*2.3)))) if v else (.01,.01,.01)); key(d['smile'],'scale',t,(.01,.01,.01) if v else ((1,1,-.75) if who=='moli' else (1,1,1)))
talk(moli,'moli'); talk(paul,'clerk')
OP=.96
for d,bl in((moli,(1.25,4.75)),(paul,(2.6,3.7))):
    lids(d,0,OP)
    for b in bl: lids(d,b,OP); lids(d,b+.08,0.0); lids(d,b+.2,OP)
brow(moli,0,.004,-.10); brow(moli,.7,.012,-.22); brow(moli,1.9,.010,-.24); look(moli,0,0,.0); look(moli,1.0,.12,.0); look(moli,1.2,0,0)
head(moli,0,.02,.03,.10); head(moli,.7,-.03,.07,-.04); head(moli,1.3,.05,.03,.0); head(moli,2.0,.02,.05,.02)
head(moli,4.3,.04,.02,.05); brow(moli,4.35,.006,-.05); head(moli,5.2,.0,-.05,-.03); head(moli,5.95,.03,-.03,0); brow(moli,6.0,.004,0); brow(moli,6.3,-.006,.24); head(moli,6.35,.10,-.09,-.03); lids(moli,6.05,OP); lids(moli,6.35,.70); lids(moli,6.9,.70); lids(moli,7.2,.70); head(moli,7.6,.13,-.10,.0); head(moli,8.4,.13,-.10,.0)
brow(paul,0,.004,-.05); brow(paul,2.3,.008,-.20); brow(paul,3.6,.008,-.22); head(paul,0,.06,0,-.1); head(paul,2.2,.02,.04,-.04); head(paul,2.9,.08,-.05,.03); head(paul,3.9,.04,-.05,0); look(paul,0,0,0); look(paul,7.8,0,0); look(paul,8.05,.35,.05); brow(paul,7.8,.004,-.05); brow(paul,8.0,.026,-.12); lids(paul,7.85,OP); lids(paul,8.0,.98); head(paul,7.8,.04,0,0); head(paul,8.05,-.05,0,.03)
# ---------- kamera: potongan (mulai, akhir, dari, ke, sasaran, lensa, fstop)
CUT=[(0,2.06,(-.22,-1.62,1.58),(-.16,-1.40,1.57),(0,0,1.40),44,2.8),(2.06,3.20,(-.36,.42,1.66),(-.33,.36,1.655),(-.03,-1.22,1.49),52,3.2),(3.20,4.25,(.16,-1.62,1.27),(.18,-1.50,1.26),(.36,-.74,1.20),62,4),(4.25,7.90,(.15,-1.32,1.56),(.07,-1.02,1.55),(0,0,1.50),52,2.8),(7.90,8.7,(.10,-.06,1.60),(.09,-.12,1.60),(0,-1.22,1.54),58,2.8)]
for i,(a,b,p,q,tg,lens,fs) in enumerate(CUT):
    c=bpy.data.cameras.new(f'c{i}'); c.lens=lens; c.sensor_fit='VERTICAL'; c.sensor_height=36; c.clip_start=.02; o=bpy.data.objects.new(f'c{i}',c); S.collection.objects.link(o)
    for t,x in((a,p),(b,q)): key(o,'location',t,x); o.rotation_euler=(V(tg)-V(x)).to_track_quat('-Z','Y').to_euler(); o.keyframe_insert('rotation_euler',frame=fr(t))
    c.dof.use_dof=True; c.dof.aperture_fstop=fs; 
    for t,x in((a,p),(b,q)): c.dof.focus_distance=(V(tg)-V(x)).length-.13; c.dof.keyframe_insert('focus_distance',frame=fr(t))
    m=S.timeline_markers.new(f'm{i}',frame=int(round(fr(a)))); m.camera=o
S.frame_start=1; S.frame_end=END; S.render.fps=FPS; S.render.engine='CYCLES'; C=S.cycles; C.device='CPU'
if os.environ.get('DEV')=='GPU':
    pf=bpy.context.preferences.addons['cycles'].preferences; ok=False
    for ty in ('OPTIX','CUDA'):
        try:
            pf.compute_device_type=ty; pf.get_devices(); g=[d for d in pf.devices if d.type==ty]
            if g:
                for d in pf.devices: d.use=d.type==ty
                C.device='GPU'; ok=True; print('GPU',ty,[d.name for d in g],flush=True); break
        except Exception as e: print('GPU gagal',ty,e,flush=True)
    if not ok: sys.exit('GPU TIDAK TERDETEKSI - uji dihentikan')
C.samples=int(os.environ.get('SPP','24')); C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=5; C.diffuse_bounces=2; C.glossy_bounces=2; C.use_adaptive_sampling=True; C.adaptive_threshold=.05; C.sample_clamp_indirect=4; C.caustics_reflective=C.caustics_refractive=False
r=S.render; r.resolution_x=1080; r.resolution_y=1920; r.resolution_percentage=int(os.environ.get('PCT','50')); r.use_persistent_data=True; r.use_motion_blur=False
S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.exposure=float(os.environ.get('EXP','-.35'))
if os.environ.get('ENGINE')=='EEVEE': S.render.engine='BLENDER_EEVEE'; S.eevee.taa_render_samples=int(os.environ.get('SPP','24'))
print('MESIN',S.render.engine,C.device,flush=True)
import time
fl=[int(x) for x in os.environ['F'].split(',')] if 'F' in os.environ else range(int(os.environ['A']),int(os.environ['B'])+1,int(os.environ.get('ST','1')))
for f in fl:
    p=f"{os.environ['OUT']}/f{f:04d}.png"
    if os.path.exists(p) and 'F' not in os.environ: continue
    t=time.time(); S.frame_set(f); 
    mk=[m for m in S.timeline_markers if m.frame<=f]; mm=max(mk,key=lambda m:m.frame); S.camera=mm.camera; hd=HID.get(int(mm.name[1:]))
    for nm,d in(('moli',moli),('paul',paul)):
        for o in tree(d['root']): o.hide_render=(nm==hd)
    r.filepath=p; bpy.ops.render.render(write_still=True); print('FRAME',f,round(time.time()-t,1),'s',flush=True)

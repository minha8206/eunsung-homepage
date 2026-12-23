# 은성 세라믹 하우스 — 모델링 도구. 단위 m, 블렌더 좌표(x 오른쪽, y 안쪽, z 위)
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Vector, Matrix
SR=ROOT+'/scandi/images/showroom/'
MATS={}; UVM={}; XF=[Matrix.Identity(4)]
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
def mat(name,color=(.8,.8,.8),tex=None,rough=.5,metal=0,emit=None):
    m=bpy.data.materials.new(name); nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if tex:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex,check_existing=True); t.extension='MIRROR'; u=nt.nodes.new('ShaderNodeUVMap'); u.uv_map='uv'
        nt.links.new(u.outputs['UV'],t.inputs['Vector']); nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
    if emit: b.inputs['Emission Color'].default_value=(*emit[0],1); b.inputs['Emission Strength'].default_value=emit[1]
    MATS[name]=m; return m
class at:   # 가구를 제자리에 놓는다: with at(x,y,z,rot도):
    def __init__(s,x=0,y=0,z=0,rot=0,sc=1): s.m=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Scale(sc,4)
    def __enter__(s): XF.append(XF[-1]@s.m)
    def __exit__(s,*a): XF.pop()
def fin(name,bm,m,smooth=None):
    bm.transform(XF[-1]); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    ms=m if isinstance(m,list) else [m]
    for x in ms: me.materials.append(MATS[x])
    if smooth is not None:
        for p in me.polygons: p.use_smooth=smooth if isinstance(smooth,bool) else smooth(p)
    return o
def uvl(bm): return bm.loops.layers.uv.get('uv') or bm.loops.layers.uv.new('uv')
def boxuv(bm,scale=(3.2,1.6),off=(0,0),swap=False):
    L=uvl(bm); bm.normal_update()
    for f in bm.faces:
        n=f.normal; a=max(range(3),key=lambda i:abs(n[i]))
        for l in f.loops:
            c=l.vert.co; u,v=((c.y,c.z),(c.x,c.z),(c.x,c.y))[a]
            if swap: u,v=v,u
            l[L].uv=((u+off[0])/scale[0],(v+off[1])/scale[1])
DIR={'b':(0,0,-1),'t':(0,0,1),'l':(-1,0,0),'r':(1,0,0),'n':(0,-1,0),'f':(0,1,0)}
def bx(x0,x1,y0,y1,z0,z1,m,side=None,bevel=0,uv=None,drop='',name='bx',seg=1):
    """side: {'n':'재질'} 면마다 다른 재질. drop: 빼는 면"""
    x0,x1=min(x0,x1),max(x0,x1); y0,y1=min(y0,y1),max(y0,y1); z0,z1=min(z0,z1),max(z0,z1)
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((x0+(v.co.x+.5)*(x1-x0),y0+(v.co.y+.5)*(y1-y0),z0+(v.co.z+.5)*(z1-z0)))
    bm.normal_update(); ms=[m]
    for k,mm in (side or {}).items():
        if mm not in ms: ms.append(mm)
        for f in bm.faces:
            if f.normal.dot(Vector(DIR[k]))>.9: f.material_index=ms.index(mm)
    if bevel: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bevel,segments=seg,profile=.5,affect='EDGES',clamp_overlap=True); bm.normal_update()
    kill=[f for f in bm.faces if any(f.normal.dot(Vector(DIR[k]))>.9 for k in drop)]
    if kill: bmesh.ops.delete(bm,geom=kill,context='FACES')
    boxuv(bm,**(uv or UVM.get(m,{})))
    if side:
        L=uvl(bm)
        for i,mm in enumerate(ms[1:],1):
            c=UVM.get(mm,{}); sc=c.get('scale',(3.2,1.6)); of=c.get('off',(0,0)); sw=c.get('swap',False)
            for f in bm.faces:
                if f.material_index!=i: continue
                a=max(range(3),key=lambda k:abs(f.normal[k]))
                for l in f.loops:
                    p=l.vert.co; u,v=((p.y,p.z),(p.x,p.z),(p.x,p.y))[a]
                    if sw: u,v=v,u
                    l[L].uv=((u+of[0])/sc[0],(v+of[1])/sc[1])
    return fin(name,bm,ms,(lambda p:False) if not bevel or seg==1 else None)
def wall(axis,p0,p1,a0,a1,z0,z1,m,holes=(),side=None):
    """axis 'x': x=p0..p1 두께, y 방향으로 a0..a1. holes: (a,b,za,zb) 구멍"""
    cuts=sorted({a0,a1,*[h[0] for h in holes],*[h[1] for h in holes]})
    def put(a,b,za,zb):
        if b-a<1e-4 or zb-za<1e-4: return
        bx(p0,p1,a,b,za,zb,m,side) if axis=='x' else bx(a,b,p0,p1,za,zb,m,side)
    for a,b in zip(cuts,cuts[1:]):
        hs=sorted([(h[2],h[3]) for h in holes if h[0]<=a+1e-6 and h[1]>=b-1e-6]); z=z0
        for za,zb in hs: put(a,b,z,za); z=zb
        put(a,b,z,z1)
def cyl(x,y,z0,z1,r,m,seg=36,r2=None,cap=True):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=cap,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=z1-z0)
    for v in bm.verts: v.co+=Vector((x,y,(z0+z1)/2))
    boxuv(bm,**UVM.get(m,{})); return fin('cyl',bm,m,lambda p:len(p.vertices)==4)
def lathe(x,y,z,prof,m,seg=56,sx=1,sy=1):
    bm=bmesh.new(); rings=[]
    for r,h in prof:
        if r<1e-5: rings.append([bm.verts.new((x,y,z+h))])
        else: rings.append([bm.verts.new((x+sx*r*math.cos(2*math.pi*i/seg),y+sy*r*math.sin(2*math.pi*i/seg),z+h)) for i in range(seg)])
    for a,b in zip(rings,rings[1:]):
        for i in range(seg):
            j=(i+1)%seg; q=[a[i%len(a)],a[j%len(a)],b[j%len(b)],b[i%len(b)]]; q=list(dict.fromkeys(q))
            if len(q)>2: bm.faces.new(q)
    boxuv(bm); return fin('lathe',bm,m,True)
def tube(pts,r,m,seg=10,up=(0,0,1),close=False):
    bm=bmesh.new(); pts=[Vector(p) for p in pts]; n=len(pts); rings=[]; up=Vector(up)
    for i,p in enumerate(pts):
        t=(pts[(i+1)%n]-pts[i-1]) if close else (pts[min(i+1,n-1)]-pts[max(i-1,0)]); t.normalize(); s=t.cross(up); s=s.normalized() if s.length>1e-4 else Vector((1,0,0)); u=s.cross(t)
        rings.append([bm.verts.new(p+(s*math.cos(a)+u*math.sin(a))*r) for a in [2*math.pi*k/seg for k in range(seg)]])
    for a,b in list(zip(rings,rings[1:]))+([(rings[-1],rings[0])] if close else []):
        for i in range(seg): bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]))
    if not close: bm.faces.new(rings[0]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); boxuv(bm); return fin('tube',bm,m,lambda p:len(p.vertices)==4)
from mathutils import noise as _nz
def soft(x0,x1,y0,y1,z0,z1,m,r=.05,puff=.0,mid=3,pinch=0,tilt=None,wr=.0,pipe=None,seed=0,fit=None):
    """모서리가 둥근 쿠션. puff: 가운데가 부푸는 정도, pinch: 가장자리로 갈수록 얇아짐(베개), wr: 잔주름 깊이, pipe: 솔기 재질"""
    c=Vector(((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); h=[abs(x1-x0)/2,abs(y1-y0)/2,abs(z1-z0)/2]; r=min(r,min(h)*.98); inn=[a-r for a in h]
    def line(a,i): e=[0,.16,.48,1.] if r>.02 else [0,.4,1.]; mid_=max(1,min(mid,int(2*a/.115))); return [-a+i*q for q in e]+[(-a+i)+(2*(a-i))*k/(mid_+1) for k in range(1,mid_+1)]+[a-i*q for q in e[::-1]]
    ax=[line(h[i],r) for i in range(3)]; bm=bmesh.new(); off=Vector((seed*3.7+c.x*2.3,c.y*1.9,c.z))
    for a in range(3):
        u,v=[(1,2),(2,0),(0,1)][a]
        for sg in(-1,1):
            g=[]
            for s in ax[u]:
                row=[]
                for t in ax[v]:
                    q=[0,0,0]; q[a]=sg*h[a]; q[u]=s; q[v]=t; k=[max(-inn[i],min(inn[i],q[i])) for i in range(3)]; d=Vector([q[i]-k[i] for i in range(3)]); d=d.normalized() if d.length>1e-9 else Vector((0,0,0)); p=Vector(k)+d*r
                    e=max(0,(1-(s/h[u])**2)*(1-(t/h[v])**2)); p[a]+=sg*puff*e**.7
                    if wr:
                        w=p+off; f=_nz.noise(w*Vector((3.1,3.1,3.1)))*.9+_nz.noise(w*7.3)*.45+abs(_nz.noise(w*Vector((9.,4.5,9.))))*-.5; ed=max(abs(s)/h[u],abs(t)/h[v]); p+=d*(f*wr*(.6+.8*ed**3)) if d.length>0 else Vector((0,0,0)); p[a]+=sg*f*wr*(.7 if d.length==0 else .25)
                    row.append(p)
                g.append(row)
            vs=[[bm.verts.new(p) for p in row] for row in g]
            for i in range(len(g)-1):
                for j in range(len(g[0])-1):
                    f=(vs[i][j],vs[i+1][j],vs[i+1][j+1],vs[i][j+1]); bm.faces.new(f if sg>0 else f[::-1])
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=max(2e-5,wr*.35))
    def post(w):
        if pinch:
            a=min(range(3),key=lambda i:h[i]); u,v=[i for i in range(3) if i!=a]; e=max(abs(w[u])/h[u],abs(w[v])/h[v]); k=(abs(w[u])/h[u])*(abs(w[v])/h[v]); w[a]*=1-pinch*e**4; w[u]*=1+.05*k; w[v]*=1+.05*k
        return w
    for w in bm.verts: w.co=post(w.co)
    R=Matrix.Rotation(math.radians(tilt[1]),4,tilt[0]) if tilt else Matrix.Identity(4)
    bm.transform(R)
    def rnd(w):     # 뒤쪽을 둥근 등받이 안에 맞춘다
        if fit and w.y>0:
            q=math.hypot(w.x,w.y/fit[1])
            if q>fit[0]: w.x*=fit[0]/q; w.y*=fit[0]/q
        return w
    for w in bm.verts: w.co+=c; rnd(w.co)
    boxuv(bm); o=fin('soft',bm,m,True)
    if pipe:   # 가장 넓은 면 둘레의 솔기
        a=min(range(3),key=lambda i:h[i]); u,v=[i for i in range(3) if i!=a]; rr=min(r*1.6,h[u]*.5,h[v]*.5)
        for sg in ((-1,1) if pinch==0 else (0,)):
            P=[]
            for cu,cv,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
                for k in range(6): t=math.radians(a0+k*18); q=[0,0,0]; q[u]=cu*(h[u]-rr)+math.cos(t)*rr; q[v]=cv*(h[v]-rr)+math.sin(t)*rr; q[a]=sg*(h[a]-r*.30); P.append(q)
                n=5; nx=[(-1,1,90),(-1,-1,180),(1,-1,270),(1,1,360)][[(1,1),(-1,1),(-1,-1),(1,-1)].index((cu,cv))]; q0=P[-1]; q1=[0,0,0]; t=math.radians(nx[2]); q1[u]=nx[0]*(h[u]-rr)+math.cos(t)*rr; q1[v]=nx[1]*(h[v]-rr)+math.sin(t)*rr; q1[a]=q0[a]
                for k in range(1,n): P.append([q0[i]+(q1[i]-q0[i])*k/n for i in range(3)])
            out=.0015 if pinch==0 else .004
            for q in P:
                w=Vector(q); w2=post(w.copy()); w2[u]+=out*(1 if w2[u]>0 else -1)*min(1,abs(w2[u])/h[u])**6; w2[v]+=out*(1 if w2[v]>0 else -1)*min(1,abs(w2[v])/h[v])**6; e=rnd(R@w2+c); q[0],q[1],q[2]=e
            tube(P,.0042,pipe,4,up=(0,0,1) if a==2 else (1,0,0) if a==1 else (0,1,0),close=True)
    return o
def shell(r,A,z0,hb,ha,t,m,n=32,k=5,flare=.0,sy=1.):
    """등받이가 둥글게 감싸는 의자 껍데기(가장자리까지 둥글다). 앞은 -y"""
    bm=bmesh.new(); A=math.radians(A); sec=[]; RM=4
    def section(a,th,dz=0.):
        e=max(0,1-abs(a)/A); top=ha+(hb-ha)*(e*e*(3-2*e)); d=Vector((math.sin(a),math.cos(a)*sy,0)); L=[]
        def at(v,o): return d*(r+flare*v+o)+Vector((0,0,z0+(top-z0)*v))
        for j in range(k+1): L.append(at(j/k,th/2))
        for j in range(1,RM): q=math.pi*j/RM; L.append(at(1,math.cos(q)*th/2)+Vector((0,0,math.sin(q)*th/2)))
        for j in range(k,-1,-1): L.append(at(j/k,-th/2))
        for j in range(1,RM): q=math.pi*j/RM; L.append(at(0,-math.cos(q)*th/2)-Vector((0,0,math.sin(q)*th/2)))
        return L
    for q in(1.,.97,.86,.62,.30): sec.append(section(-A-(q-.0)*t/2/r*1.,t*math.sqrt(max(1-q*q,.0))))
    for i in range(n+1): sec.append(section(-A+2*A*i/n,t))
    for q in(.30,.62,.86,.97,1.): sec.append(section(A+q*t/2/r,t*math.sqrt(max(1-q*q,.0))))
    R=[[bm.verts.new(p) for p in L] for L in sec]; M=len(R[0])
    for a_,b_ in zip(R,R[1:]):
        for i in range(M): bm.faces.new((a_[i],a_[(i+1)%M],b_[(i+1)%M],b_[i]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); boxuv(bm); return fin('shell',bm,m,True)
def boolean(a,b,op):
    md=a.modifiers.new('b','BOOLEAN'); md.object=b; md.operation=op; md.solver='EXACT'; dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(a.evaluated_get(dg)); a.modifiers.clear(); a.data=me; bpy.data.objects.remove(b)
def waterfall(x0,x1,y0,y1,H,t,m,front=True,sides=True,back=False,cut=None,z0=0,uoff=0,voff=.35):
    """상판·앞판·옆판이 한 덩어리로 이어진 아일랜드. 무늬가 모서리를 타고 흐른다"""
    def cb(a,b,c,d,e,f): 
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts: v.co=Vector((a+(v.co.x+.5)*(b-a),c+(v.co.y+.5)*(d-c),e+(v.co.z+.5)*(f-e)))
        uvl(bm); me=bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(o); me.materials.append(MATS[m]); return o
    o=cb(x0,x1,y0,y1,H-t,H)
    if front: boolean(o,cb(x0,x1,y0,y0+t,z0,H),'UNION')
    if back: boolean(o,cb(x0,x1,y1-t,y1,z0,H),'UNION')
    if sides:
        for a,b in((x0,x0+t),(x1-t,x1)): boolean(o,cb(a,b,y0,y1,z0,H),'UNION')
    for c in cut or []: boolean(o,cb(c[0],c[1],c[2],c[3],H-.3,H+.1),'DIFFERENCE')
    me=o.data; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-5); bmesh.ops.dissolve_limit(bm,angle_limit=.01,verts=bm.verts[:],edges=bm.edges[:]); bm.normal_update()
    es=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>1.2 and all(v.co.z>z0+.01 for v in e.verts) and e.calc_length()>.3 and all(abs(v.co.z-H)<1e-4 for v in e.verts)]
    es+=[e for e in bm.edges if e not in es and len(e.link_faces)==2 and e.calc_face_angle(0)>1.2 and abs(e.verts[0].co.z-e.verts[1].co.z)>.3 and all((abs(v.co.x-x0)<1e-4 or abs(v.co.x-x1)<1e-4) and (abs(v.co.y-y0)<1e-4 or abs(v.co.y-y1)<1e-4) for v in e.verts)]
    bmesh.ops.bevel(bm,geom=es,offset=.0025,segments=1,affect='EDGES',clamp_overlap=True); bm.normal_update(); L=uvl(bm)
    for f in bm.faces:
        f.smooth=False; n=f.normal
        for l in f.loops:
            c=l.vert.co; u=(c.x-x0+uoff)/3.2; h=H-c.z; v=(c.y-y0+voff+h*0)/1.6
            if abs(n.y)>.75: v=(voff-h)/1.6 if n.y<0 else (y1-y0+voff+h)/1.6
            elif abs(n.x)>.75: u=(uoff-h)/3.2 if n.x<0 else (x1-x0+uoff+h)/3.2
            l[L].uv=(u,v)
    bm.transform(XF[-1]); bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(MATS[m])
    for p in me.polygons: p.material_index=0
    return o
def curtain(x0,x1,y,z0,z1,m,amp=.05,wl=.16,axis='x',n=6,seed=0):
    r=random.Random(seed); bm=bmesh.new(); N=max(8,int(abs(x1-x0)/wl*n)); rows=[]
    for j in range(4):
        z=z0+(z1-z0)*j/3; row=[]
        for i in range(N+1):
            s=x0+(x1-x0)*i/N; k=1+.25*(1-j/3); d=amp*k*math.sin(2*math.pi*i/n+.4*math.sin(i*.37+seed)); row.append(bm.verts.new((s,y+d,z) if axis=='x' else (y+d,s,z)))
        rows.append(row)
    for a,b in zip(rows,rows[1:]):
        for i in range(N): bm.faces.new((a[i],a[i+1],b[i+1],b[i]))
    bm.normal_update(); boxuv(bm); return fin('curtain',bm,m,True)
def disc(x,y,z,r,m,seg=48,sx=1,sy=1):
    bm=bmesh.new(); bmesh.ops.create_circle(bm,cap_ends=True,segments=seg,radius=r)
    for v in bm.verts: v.co=Vector((x+v.co.x*sx,y+v.co.y*sy,z))
    bm.normal_update()
    if bm.faces[:][0].normal.z<0: bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
    boxuv(bm); return fin('disc',bm,m)
def ring(x,y,z,R,w,h,m,g,seg=72):
    """고리 조명: 청동 테 + 아래 빛나는 면"""
    bm=bmesh.new(); rs=[]
    for i in range(seg):
        a=2*math.pi*i/seg; c,s=math.cos(a),math.sin(a); rs.append([bm.verts.new((x+c*q,y+s*q,z+zz)) for q,zz in((R-w/2,0),(R+w/2,0),(R+w/2,h),(R-w/2,h))])
    for i in range(seg):
        a,b=rs[i],rs[(i+1)%seg]
        for k in range(4): f=bm.faces.new((a[k],b[k],b[(k+1)%4],a[(k+1)%4])); f.material_index=1 if k==0 else 0
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); boxuv(bm); return fin('ring',bm,[m,g])

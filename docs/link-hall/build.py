# 은성 링크 페이지 — 석재 홀 모델. 단위 m. 블렌더 좌표(x 오른쪽, y 안쪽, z 위)
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix
SR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../scandi/images/showroom/')
W=8.0; HX=W/2; H=10.4; Y0=-12.8; Y1=14.4; PLAT=0.30
SUN=Vector((0.80,0.45,-0.75)).normalized()

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------- 재질 ----------
def mat(name, color=(.8,.8,.8), tex=None, rough=.5, metal=0, rot=0, emit=None):
    m=bpy.data.materials.new(name)
    try: m.use_nodes=True
    except Exception: pass
    nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if tex:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex,check_existing=True); t.extension='MIRROR'
        u=nt.nodes.new('ShaderNodeUVMap'); u.uv_map='uv'
        nt.links.new(u.outputs['UV'],t.inputs['Vector']); nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
    if emit:
        b.inputs['Emission Color'].default_value=(*emit[0],1); b.inputs['Emission Strength'].default_value=emit[1]
    return m
MATS={}
def materials():
    s=lambda c:SR+c+'.webp'
    MATS.update(
      env=mat('env',tex=s('ST105'),rough=.55), ground=mat('ground',(.52,.50,.46),rough=.9), bark=mat('bark',(.24,.20,.16),rough=.9), leaf=mat('leaf',(.20,.25,.13),rough=.5),
      oak=mat('oak',tex=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../scandi/link/hall/OAK.webp'),rough=.5), glass=mat('glass',(.012,.012,.014),rough=.08), mark=mat('mark',(.34,.34,.35),rough=.5), lamp=mat('lamp',(.10,.075,.055),rough=.35,metal=1),
      plaster=mat('plaster',(.80,.785,.76),rough=.9),
      floor=mat('floor',tex=s('CC102'),rough=.32),
      WM105=mat('WM105',tex=s('WM105'),rough=.32), WM101=mat('WM101',tex=s('WM101'),rough=.32),
      isl=mat('isl',tex=s('CM104'),rough=.26), CM104=mat('CM104',tex=s('CM104'),rough=.3), ST107=mat('ST107',tex=s('ST107'),rough=.4),
      ST105=mat('ST105',tex=s('ST105'),rough=.45), ST112=mat('ST112',tex=s('ST112'),rough=.4),
      ST104=mat('ST104',tex=s('ST104'),rough=.45), CC101=mat('CC101',tex=s('CC101'),rough=.45),
      bronze=mat('bronze',(.10,.075,.055),rough=.35,metal=1), steel=mat('steel',(.55,.55,.55),rough=.3,metal=1),
      soil=mat('soil',(.09,.07,.055),rough=1), ceramic=mat('ceramic',(.78,.76,.72),rough=.55), glow=mat('glow',(.9,.9,.9),emit=((1,.86,.68),6)),
    )

# ---------- 형상 ----------
def obj_from_bm(name,bm,m):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(MATS[m]); return o
def uvlayer(bm): return bm.loops.layers.uv.get('uv') or bm.loops.layers.uv.new('uv')
def boxuv(bm,scale=(3.2,1.6),off=(0,0),swap=False):
    """면 방향에 맞춰 미터 단위로 사진을 붙인다"""
    L=uvlayer(bm); bm.normal_update()
    for f in bm.faces:
        n=f.normal; a=max(range(3),key=lambda i:abs(n[i]))
        for l in f.loops:
            c=l.vert.co
            u,v=((c.y,c.z),(c.x,c.z),(c.x,c.y))[a]
            if swap: u,v=v,u
            l[L].uv=((u+off[0])/scale[0],(v+off[1])/scale[1])
def box(name,x0,x1,y0,y1,z0,z1,m,bevel=0,uv=dict(),drop=''):
    """drop: 보이지 않는 면을 뺀다 (예 'b'=바닥, 't'=위, 'l','r','n'=앞(-y),'f'=뒤(+y))"""
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((x0+(v.co.x+.5)*(x1-x0),y0+(v.co.y+.5)*(y1-y0),z0+(v.co.z+.5)*(z1-z0)))
    bm.normal_update()
    if bevel: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bevel,segments=2,profile=.5,affect='EDGES',clamp_overlap=True); bm.normal_update()
    dirs={'b':(0,0,-1),'t':(0,0,1),'l':(-1,0,0),'r':(1,0,0),'n':(0,-1,0),'f':(0,1,0)}
    kill=[f for f in bm.faces if any(f.normal.dot(Vector(dirs[k]))>.9 for k in drop)]
    if kill: bmesh.ops.delete(bm,geom=kill,context='FACES')
    boxuv(bm,**uv); return obj_from_bm(name,bm,m)

def slab(name,m,center,normal,flipu=False,flipv=False,size=(1.6,3.2),t=.02,up=0,bevel=.0015):
    """세워 둔 원장 한 장(1600×3200). 사진은 가로 3200 이라 세워 붙인다"""
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); w,h=size
    for v in bm.verts: v.co=Vector((v.co.x*w,v.co.y*t,v.co.z*h))
    bm.normal_update(); L=uvlayer(bm)
    for f in bm.faces:
        for l in f.loops:
            c=l.vert.co; u=(c.z/h+.5); v=(c.x/w+.5)
            if flipu: u=1-u
            if flipv: v=1-v
            if abs(f.normal.y)<.5: v=min(max(v,.01),.99); u=min(max(u,.01),.99)
            l[L].uv=(u,v)
    if bevel: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bevel,segments=1,affect='EDGES')
    n=Vector(normal).normalized(); xaxis=Vector((0,0,1)).cross(-n)*-1
    M=Matrix((( xaxis.x,-n.x,0,center[0]),(xaxis.y,-n.y,0,center[1]),(0,0,1,center[2]),(0,0,0,1)))
    bm.transform(M); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); return obj_from_bm(name,bm,m)

def cyl(name,x,y,z0,z1,r,m,seg=32,r2=None):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=z1-z0)
    for v in bm.verts: v.co+=Vector((x,y,(z0+z1)/2))
    boxuv(bm); o=obj_from_bm(name,bm,m)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    return o
def lathe(name,x,y,z,prof,m,seg=48):
    bm=bmesh.new(); rings=[]
    for r,h in prof: rings.append([bm.verts.new((x+r*math.cos(a),y+r*math.sin(a),z+h)) for a in [2*math.pi*i/seg for i in range(seg)]])
    for a,b in zip(rings,rings[1:]):
        for i in range(seg): bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); boxuv(bm); o=obj_from_bm(name,bm,m)
    for p in o.data.polygons: p.use_smooth=True
    return o
def tube(name,pts,r,m,seg=16,up=(0,1,0)):
    bm=bmesh.new(); rings=[]; pts=[Vector(p) for p in pts]
    up=Vector(up)
    for i,p in enumerate(pts):
        t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized(); s=t.cross(up).normalized(); u=s.cross(t)
        rings.append([bm.verts.new(p+(s*math.cos(a)+u*math.sin(a))*r) for a in [2*math.pi*k/seg for k in range(seg)]])
    for a,b in zip(rings,rings[1:]):
        for i in range(seg): bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]))
    bm.faces.new(rings[0]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); boxuv(bm); o=obj_from_bm(name,bm,m)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    return o

OPEN=[(k*3.2,k*3.2+1.6) for k in range(-4,4)]      # 왼쪽 벽의 세로 창(너비 1.6, 사이 기둥 1.6)
OH=9.2; TW=.95                                      # 창 높이, 벽 두께
def hall():
    # 바닥, 단, 단 위 바닥
    box('floor',-HX,HX,Y0,6.4,-.1,0,'floor',drop='blrnf')
    box('step1',-HX-.05,HX+.05,6.4,7.05,-.1,.15,'floor',bevel=.004,drop='blrf',uv=dict(off=(.3,.4)))
    box('plat',-HX-.05,HX+.05,6.95,Y1+.05,-.02,PLAT,'floor',bevel=.004,drop='blrf',uv=dict(off=(.9,.2)))
    box('out',-HX-14,-HX,Y0-8,Y1+8,-.1,-.02,'ground',drop='blrnf')
    # 왼쪽 벽: 기둥과 창 위 벽
    ys=[Y0]; 
    piers=[]; prev=Y0
    for a,b in OPEN:
        if a>prev+.01: piers.append((prev,a))
        prev=b
    piers.append((prev,Y1))
    for i,(a,b) in enumerate(piers): box(f'pier{i}',-HX-TW,-HX,a,b,-.06,OH+.05,'env',bevel=.006,drop='btl',uv=dict(swap=True,off=(0,.4*i)))
    box('lintel',-HX-TW,-HX,Y0,Y1,OH,H+.05,'env',drop='tl',uv=dict(swap=True,off=(-OH+.2,0)))
    # 오른쪽 벽: 아래는 슬랩을 세우는 벽감, 위는 통벽
    NY0,NY1,NH,ND=-6.4,7.2,3.9,.9
    box('rw_up',HX,HX+.2,Y0,Y1,NH,H+.05,'env',drop='tr',uv=dict(swap=True,off=(-NH if 'up' in """'rw_up',HX,HX+.2,Y0,Y1,NH,H+.05""" else 0,0))); box('rw_a',HX,HX+ND,Y0,NY0,0,NH,'env',drop='tr',uv=dict(swap=True,off=(-NH if 'up' in """'rw_a',HX,HX+ND,Y0,NY0,0,NH""" else 0,0))); box('rw_b',HX,HX+ND,NY1,Y1,0,NH,'env',drop='tr',uv=dict(swap=True,off=(-NH if 'up' in """'rw_b',HX,HX+ND,NY1,Y1,0,NH""" else 0,0)))
    box('niche_back',HX+ND,HX+ND+.1,NY0,NY1,0,NH,'plaster',drop='tr'); box('niche_top',HX+.2,HX+ND,NY0,NY1,NH,NH+.1,'plaster',drop='tlr')
    box('niche_floor',HX,HX+ND,NY0,NY1,-.1,0,'floor',drop='blrnf')
    # 천장: 창 사이마다 내려온 보
    SK0=11.9                                           # 여기부터 끝벽까지는 천창
    box('ceil',-HX,HX,Y0,SK0,H,H+.2,'plaster',drop='tlrn')
    for a,b in OPEN[:-1]: box('beam',-HX-.05,HX+.05,b+.45,b+1.15,H-.7,H+.06,'plaster',bevel=.01,drop='tlr')
    PW,PH=1.6,6.4
    box('back_l',-HX-TW,-PW,Y0-.8,Y0,-.05,PH,'env',drop='nlb',uv=dict(swap=True)); box('back_r',PW,HX,Y0-.8,Y0,-.05,PH,'env',drop='nrb',uv=dict(swap=True)); box('back_t',-HX-TW,HX,Y0-.8,Y0,PH,H+.05,'env',drop='nlrt',uv=dict(swap=True))
    box('back_f',-PW,PW,Y0-.8,Y0,-.1,0,'floor',drop='blrnf'); box('out2',-HX-14,HX+14,Y0-16,Y0-.8,-.1,-.02,'ground',drop='blrnf')
    # 천창 우물
    box('sk_n',-HX,HX,SK0-.2,SK0,H-.0,H+1.8,'plaster',drop='ntlrb'); box('sk_f',-HX,HX,Y1,Y1+.1,0,H+1.8,'plaster',drop='ftlrb')
    box('sk_l',-HX-.1,-HX,SK0,Y1,H,H+1.8,'plaster',drop='ltnf'); box('sk_r',HX,HX+.1,SK0,Y1,H,H+1.8,'plaster',drop='rtnf')
    # 북매치 석벽: 1600×3200 원장 12장, 좌우·상하로 결을 거울처럼 맞춘다. 벽에서 떨어져 홀로 선다
    WY=12.55
    box('mono',-3.2+.002,3.2-.002,WY+.018,WY+.34,PLAT,PLAT+9.6,'plaster',drop='b')
    for r in range(3):
        for c in range(4):
            o=slab(f'w{r}{c}','WM105',(-2.4+1.6*c,WY+.011,PLAT+1.6+3.2*r),(0,-1,0),size=(1.6,3.2),bevel=0)
            uvl=o.data.uv_layers['uv'].data
            for lp in o.data.loops:
                p=o.data.vertices[lp.vertex_index].co; uvl[lp.index].uv=(1-(p.z-PLAT)/9.6,.333+.66*abs(p.x)/3.2)
    for sx in (-1,1): box('mono_s',sx*3.2-.006,sx*3.2+.006,WY,WY+.34,PLAT,PLAT+9.6,'WM105',uv=dict(swap=True))
    # 아일랜드
    island()
    # 세워 둔 원장들
    kinds=['ST105','CC101','WM101','ST104','ST107','CM104','ST112']
    for i,k in enumerate(kinds):
        slab('disp'+k,k,(3.18,-4.9+1.75*i,.06+1.6),(-.60,-.80,0),flipv=(i%2==1),t=.024)
        # 받침
        n=Vector((-.62,-.78,0)).normalized(); 
    box('rail',2.45,4.3,-6.1,6.35,0,.06,'bronze',bevel=.004,drop='b')
    # 긴 조명
    box('pend',-1.25,1.25,9.13,9.17,2.36,2.42,'lamp',bevel=.004); box('pendg',-1.23,1.23,9.135,9.165,2.352,2.36,'glow')
    for x in (-1.1,1.1): cyl('cable',x,9.15,2.42,H,.004,'lamp',seg=6)
    # 화분(올리브나무 자리)
    lathe('pot',TX,TY,PLAT,[(.0,0),(.34,0),(.40,.03),(.47,.28),(.48,.50),(.465,.56),(.44,.56),(.43,.48)],'ceramic'); 
    bm=bmesh.new(); bmesh.ops.create_circle(bm,cap_ends=True,segments=40,radius=.435)
    for v in bm.verts: v.co+=Vector((TX,TY,PLAT+.48))
    boxuv(bm); obj_from_bm('soil',bm,'soil')

TX,TY=-2.95,11.0
IX,IY0,IY1,IZ=1.6,8.55,9.75,PLAT+.92
SX,SY,CX,CY=.74,9.30,-.78,9.20          # 싱크볼 · 쿡탑 가운데(뒤쪽이 일하는 자리)
def cube_obj(x0,x1,y0,y1,z0,z1,m='isl',vbev=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((x0+(v.co.x+.5)*(x1-x0),y0+(v.co.y+.5)*(y1-y0),z0+(v.co.z+.5)*(z1-z0)))
    if vbev:
        es=[e for e in bm.edges if abs((e.verts[0].co-e.verts[1].co).z)>.05]; bmesh.ops.bevel(bm,geom=es,offset=vbev,segments=6,profile=.5,affect='EDGES')
    uvlayer(bm); return obj_from_bm('tmp',bm,m)
def boolean(a,b,op):
    md=a.modifiers.new('b','BOOLEAN'); md.object=b; md.operation=op; md.solver='EXACT'
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(a.evaluated_get(dg)); a.modifiers.clear(); a.data=me; bpy.data.objects.remove(b)
def island():
    # 상판 · 앞판 · 양옆판을 하나의 덩어리로 합친다(맞닿는 틈이 없어야 이음매가 까매지지 않는다)
    t=.04; o=cube_obj(-IX,IX,IY0,IY1,IZ-t,IZ)
    boolean(o,cube_obj(-IX,IX,IY0,IY0+t,PLAT-.02,IZ),'UNION')
    for sx in(-1,1): boolean(o,cube_obj(min(sx*IX,sx*(IX-t)),max(sx*IX,sx*(IX-t)),IY0,IY1,PLAT-.02,IZ),'UNION')
    boolean(o,cube_obj(SX-.38,SX+.38,SY-.205,SY+.205,IZ-.2,IZ+.1,vbev=.018),'DIFFERENCE')
    me=o.data; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-5); bmesh.ops.dissolve_limit(bm,angle_limit=.01,verts=bm.verts[:],edges=bm.edges[:]); bm.normal_update()
    # 모서리를 아주 조금 접는다: 빛을 받아 가는 선으로 빛난다
    es=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>1.2 and all(v.co.z>PLAT+.01 for v in e.verts) and (all(abs(v.co.z-IZ)<1e-4 for v in e.verts) or (abs(e.verts[0].co.x-e.verts[1].co.x)<1e-4 and abs(abs(e.verts[0].co.x)-IX)<1e-4 and abs(e.verts[0].co.y-e.verts[1].co.y)<1e-4))]
    es+=[e for e in bm.edges if e not in es and len(e.link_faces)==2 and all(abs(v.co.y-IY0)<1e-4 and abs(abs(v.co.x)-IX)<1e-4 for v in e.verts)]
    bmesh.ops.bevel(bm,geom=es,offset=.0022,segments=2,profile=.5,affect='EDGES',clamp_overlap=True); bm.normal_update(); L=uvlayer(bm)
    for f in bm.faces:
        f.smooth=False; n=f.normal
        for l in f.loops:
            c=l.vert.co; u=(c.x+1.6)/3.2; v=(c.y-IY0+.67)/1.6; h=IZ-c.z
            if abs(n.y)>.75 and abs(n.y)>=abs(n.x): v=(.67-h)/1.6 if n.y<0 else (c.y-IY0+.67+h)/1.6
            elif abs(n.x)>.75: u=-h/3.2 if n.x<0 else 1+h/3.2
            l[L].uv=(u,v)
    bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(MATS['isl'])
    for p in me.polygons: p.material_index=0
    # 뒤쪽 하부장: 문 · 서랍 · 오븐. 상판보다 6cm 들어가 상판 두께가 드러난다
    F=IY1-.06; ZB,ZT=PLAT+.09,IZ-t-.028
    box('core',-IX+t,IX-t,F-.10,F-.022,PLAT,IZ-t,'bronze',drop='bntlr'); box('plinth',-IX+t,IX-t,F-.16,F-.05,PLAT,ZB-.004,'bronze',drop='bnlr')
    g=.0016
    def front(x0,x1,z0,z1,m='oak',off=0): box('door',x0+g,x1-g,F-.021,F,z0+g,z1-g,m,bevel=.0016,drop='n',uv=dict(scale=(1.6,.8),swap=True,off=(off*.37,off*.53)))
    front(-1.56,-1.08,ZB,ZT,off=1); front(-1.08,-.48,ZB,ZB+.17,off=2); front(-1.08,-.48,ZB+.17,ZT,'glass')
    for k in range(3): z0=ZB+(ZT-ZB)*(0,.38,.72)[k]; z1=ZB+(ZT-ZB)*(.38,.72,1)[k]; front(-.48,.28,z0,z1,off=3+k)
    front(.28,.74,ZB,ZT,off=7); front(.74,1.20,ZB,ZT,off=8); front(1.20,1.56,ZB,ZT,off=9)
    tube('ovh',[(-1.02,F+.035,ZT-.075),(-.54,F+.035,ZT-.075)],.008,'bronze',seg=12,up=(0,0,1))
    for x in(-.98,-.58): tube('ovp',[(x,F,ZT-.075),(x,F+.035,ZT-.075)],.006,'bronze',seg=10,up=(0,0,1))
    # 싱크볼
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((SX+v.co.x*.784,SY+v.co.y*.434,IZ-t-.10+v.co.z*.20))
    bm.normal_update(); es=[e for e in bm.edges if min(v.co.z for v in e.verts)<IZ-t-.19 or abs((e.verts[0].co-e.verts[1].co).z)>.1]; bmesh.ops.bevel(bm,geom=es,offset=.022,segments=5,profile=.5,affect='EDGES'); bm.normal_update()
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.normal.z>.9],context='FACES'); bmesh.ops.reverse_faces(bm,faces=bm.faces[:]); boxuv(bm); so=obj_from_bm('sink',bm,'steel')
    for p in so.data.polygons: p.use_smooth=True
    lathe('drain',SX,SY,IZ-t-.1985,[(0,0),(.030,0),(.034,.003),(.045,.0035),(.047,.0005)],'steel',seg=36)
    # 수전(앞쪽에 서서 뒤로 물이 떨어진다)
    fx,fy=SX,8.985; pts=[(fx,fy,IZ),(fx,fy,IZ+.30)]+[(fx,fy+.105-.105*math.cos(a),IZ+.30+.105*math.sin(a)) for a in [math.pi*i/18 for i in range(1,19)]]+[(fx,fy+.21,IZ+.235)]
    tube('tap',pts,.0125,'bronze',up=(1,0,0)); cyl('tapb',fx,fy,IZ,IZ+.03,.024,'bronze'); tube('taph',[(fx+.024,fy,IZ+.06),(fx+.09,fy,IZ+.075)],.006,'bronze',seg=10)
    # 쿡탑: 검은 유리 + 화구 표시
    box('hob',CX-.39,CX+.39,CY-.25,CY+.25,IZ+.0003,IZ+.006,'glass',bevel=.0018,drop='b')
    def ring(x,y,r,w=.0013):
        bm=bmesh.new(); n=72; a=[bm.verts.new((x+(r)*math.cos(2*math.pi*i/n),y+r*math.sin(2*math.pi*i/n),IZ+.0064)) for i in range(n)]; b=[bm.verts.new((x+(r+w)*math.cos(2*math.pi*i/n),y+(r+w)*math.sin(2*math.pi*i/n),IZ+.0064)) for i in range(n)]
        for i in range(n): bm.faces.new((a[i],b[i],b[(i+1)%n],a[(i+1)%n]))
        boxuv(bm); obj_from_bm('ring',bm,'mark')
    for x,y,r in((-.20,-.09,.105),(-.20,.12,.080),(.19,-.09,.080),(.19,.10,.105)): ring(CX+x,CY+y,r); box('cr',CX+x-.012,CX+x+.012,CY+y-.0006,CY+y+.0006,IZ+.006,IZ+.0064,'mark',drop='blrnf'); box('cr',CX+x-.0006,CX+x+.0006,CY+y-.012,CY+y+.012,IZ+.006,IZ+.0064,'mark',drop='blrnf')
    for k in range(5): box('key',CX-.10+k*.05-.004,CX-.10+k*.05+.004,CY+.222,CY+.2235,IZ+.006,IZ+.0064,'mark',drop='blrnf')
    lathe('bowl',.02,8.88,IZ,[(0,.0),(.07,0),(.08,.008),(.15,.05),(.185,.10),(.18,.10),(.14,.052),(.07,.018),(0,.014)],'ceramic')

def lights(sky=1.0,sun=1.0,warm=.55):
    sc=bpy.context.scene
    def area(name,loc,rot,sx,sy,power,col):
        l=bpy.data.lights.new(name,'AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=power; l.color=col
        o=bpy.data.objects.new(name,l); o.location=loc; o.rotation_euler=rot; sc.collection.objects.link(o); 
        try: o.visible_camera=False
        except Exception: pass
        return o
    skycol=(.86,.93,1.0)
    if sky:
        for a,b in OPEN: area('w',(-HX-TW-.02,(a+b)/2,OH/2),(0,-math.pi/2,0),OH,b-a,sky*1.6*OH*17,skycol)
        area('door',(0,Y0-.85,3.2),(math.pi/2,0,0),3.2,6.4,sky*3.2*6.4*9,skycol)
        area('sk',(0,(11.9+Y1)/2,H+1.8),(0,0,0),W,Y1-11.9,sky*W*(Y1-11.9)*46,skycol)
    if sun:
        l=bpy.data.lights.new('sun','SUN'); l.energy=sun*40; l.angle=math.radians(.6); l.color=(1,.90,.76); o=bpy.data.objects.new('sun',l)
        o.rotation_euler=SUN.to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
    if warm:
        area('cove',(HX+.62,.4,3.86),(0,0,0),.12,13.0,warm*90,(1,.84,.66))
    w=bpy.data.worlds.new('w'); sc.world=w
    try: w.use_nodes=True
    except Exception: pass
    bg=next((n for n in w.node_tree.nodes if n.type=='BACKGROUND'),None)
    if bg: bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=0

def tree():
    import numpy as np
    d=np.load('tree.npz'); off=np.array([TX,TY,PLAT+.47])
    def mk(name,v,f,m):
        me=bpy.data.meshes.new(name); me.from_pydata((v+off).tolist(),[],f.tolist()); me.update(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); me.materials.append(MATS[m]); return o
    o=mk('trunk',d['bv'],d['bf'],'bark')
    for p in o.data.polygons: p.use_smooth=True
    L=d['L']; p=L[:,0:3]; dr=L[:,3:6]; n=L[:,6:9]; s=np.cross(dr,n); l=L[:,9:10]; w=l*.115
    prof=[(0,.0),(.3,.9),(.55,1.),(.8,.62),(1,0)]
    vs=[p]; 
    for t,k in prof[1:4]: vs+= [p+dr*l*t+s*w*k+n*w*.35, p+dr*l*t-s*w*k+n*w*.35]
    vs.append(p+dr*l); V=np.stack(vs,1).reshape(-1,3); N=len(L); b=np.arange(N)[:,None]*8
    q=np.array([(0,1,2),(1,3,4),(1,4,2),(3,5,6),(3,6,4),(5,7,6)]); F=(b[:,:,None]+q[None]).reshape(-1,3)
    mk('leaves',V,F,'leaf')

def cam(x,y,z,yaw=0,hfov=42,shift=0,res=(390,844),pitch=0):
    sc=bpy.context.scene; c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o
    o.location=(x,y,z); o.rotation_euler=(math.pi/2+math.radians(pitch),0,-math.radians(yaw)); c.sensor_fit='HORIZONTAL'; c.angle=math.radians(hfov); c.clip_start=.02
    c.shift_y=shift; sc.render.resolution_x,sc.render.resolution_y=res; sc.render.resolution_percentage=100; return o
def render(path,spp=48,exposure=0):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=spp; cy.use_denoising=True; cy.max_bounces=8; cy.diffuse_bounces=6; cy.glossy_bounces=3; cy.sample_clamp_indirect=6
    sc.view_settings.view_transform='AgX'; sc.view_settings.exposure=exposure
    sc.render.filepath=path; sc.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    import time
    reset(); materials(); hall(); tree(); lights()
    t=time.time()
    which=sys.argv[1] if len(sys.argv)>1 else 'pw'
    if 'p' in which: cam(0,-.9,1.5,hfov=46,shift=.36); render('out/p1.png',36,-.9)
    if 'b' in which: cam(-.9,12.2,1.95,yaw=163,hfov=74,pitch=-14,res=(900,620)); render('out/b_.png',36,-.9)
    if 't' in which: cam(1.1,6.1,3.1,yaw=-18,hfov=56,pitch=-34,res=(900,620)); render('out/t_.png',36,-.9)
    print('T',time.time()-t)

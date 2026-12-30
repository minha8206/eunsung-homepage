# 은성 세라믹 하우스 — 거실 · 주방 · 침실 · 욕실 · 로비. 단위 m, 블렌더 좌표(x 오른쪽, y 안쪽, z 위)
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import sys; from kit import *
SUN=Vector((.52,.62,-.60)).normalized()
STONE=dict(art='WM105',floor='CC102',ctab='CM104',stair='CC102',island='CM104',splash='WM101',dtab='WM101',head='ST107',bwall='ST112',van='CM104',bfloor='CC102',desk='WM105',lwall='CM104',lfloor='ST104',col='ST105',terr='CC102',ltab='WM101')
def materials():
    for k,c in STONE.items(): mat(k,tex=SR+c+'.webp',rough=.35)
    for c in('WM105','WM101','ST107','CC102','ST104','ST112','CM104'): mat('sl'+c,tex=SR+c+'.webp',rough=.35)
    for k in('art','lwall','col','head','bwall'): UVM[k]=dict(swap=False)
    mat('oak',tex=HALL+'/oak.png',rough=.5); mat('wood',tex=HALL+'/oak.png',rough=.5); mat('bwood',tex=HALL+'/oak.png',rough=.45); UVM['oak']=dict(scale=(3.2,1.6),swap=True); UVM['wood']=dict(scale=(3.2,1.6))
    for k,c,r in [('plaster',(.80,.785,.755),.9),('fabric',(.74,.70,.64),.95),('linen',(.86,.845,.81),.95),('taupe',(.40,.35,.30),.95),('sage',(.36,.38,.33),.95),('rug',(.60,.555,.49),1),('curtain',(.84,.82,.78),.95),('white',(.86,.855,.84),.35),('black',(.012,.012,.014),.1),('char',(.05,.048,.045),.5),('leather',(.33,.19,.11),.55),('pot',(.62,.59,.54),.8),('soil',(.09,.07,.055),1),('lawn',(.17,.22,.09),1),('gravel',(.62,.60,.56),1),('book',(.55,.45,.36),.8),('green',(.14,.20,.08),.7),('lemon',(.78,.56,.06),.45),('coffee',(.05,.025,.012),.2),('shade',(.86,.84,.79),.95),('soilbed',(.10,.08,.06),1),('hill',(.12,.15,.07),1)]: mat(k,c,rough=r)
    mat('sign',(.80,.70,.55),rough=.4); mat('bronze',(.17,.125,.085),rough=.36,metal=1); mat('steel',(.55,.55,.56),rough=.3,metal=1); mat('mirror',(.9,.9,.9),rough=.03,metal=1)
    mat('glow',(.9,.9,.9),emit=((1,.84,.64),5)); mat('fire',(.02,.02,.02)); mat('water',(.05,.12,.13),rough=.05)
    p=mat('pane',(1,1,1)); b=next(n for n in p.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Alpha'].default_value=.04
PORTALS=[]
LAMPS=[]   # 저녁 조명: (종류, 위치, 방향/크기, 세기)
def spot(x,y,z,tx,ty,tz,e,ang=50,w=.06): LAMPS.append(('S',(x,y,z),(tx,ty,tz),e,ang,w))
def area(x,y,z,sx,sy,e,d='d'): LAMPS.append(('A',(x,y,z),(sx,sy),e,d,0))
def pt(x,y,z,e,r=.08): LAMPS.append(('P',(x,y,z),r,e,0,0))
def down(x,y,z,e=22,ang=62):   # 매입등: 작은 테와 빛나는 원
    cyl(x,y,z-.012,z+.001,.052,'white',12); disc(x,y,z-.0125,.036,'glow',12); bpy.context.object; spot(x,y,z-.02,x,y,0,e,ang)
def glazing(axis,p,a0,a1,z0,z1,step,mid=(),d=.10,w=.045,frame=True):
    """통유리: 청동 틀 + 유리"""
    B=(lambda a,b,c,e: bx(p-d/2,p+d/2,a,b,c,e,'bronze')) if axis=='x' else (lambda a,b,c,e: bx(a,b,p-d/2,p+d/2,c,e,'bronze'))
    n=max(1,round((a1-a0)/step)); st=(a1-a0)/n
    for i in range(n+1): c=a0+st*i; c=min(max(c,a0+w/2),a1-w/2); B(c-w/2,c+w/2,z0+w,z1-w)
    B(a0,a1,z0,z0+w); B(a0,a1,z1-w,z1); PORTALS.append((axis,p,a0,a1,z0,z1))
    for m in mid: B(a0,a1,m-w/2,m+w/2)
    bx(p-.004,p+.004,a0,a1,z0+w,z1-w,'pane',drop='tbnf') if axis=='x' else bx(a0,a1,p-.004,p+.004,z0+w,z1-w,'pane',drop='tblr')
def ceiling(x0,x1,y0,y1,z,drop=.22,wd=.7,cove=True,up=.0):
    """우물천장: 가장자리를 낮추고 그 위에 간접조명을 숨긴다"""
    if not cove: bx(x0,x1,y0,y1,z,z+.2,'plaster',drop='tlrnf'); return
    lo=z; hi=z+drop; bx(x0+wd-.18,x1-wd+.18,y0+wd-.18,y1-wd+.18,hi,hi+.05,'plaster',drop='tlrnf')
    for a in((x0,x1,y0,y0+wd),(x0,x1,y1-wd,y1),(x0,x0+wd,y0+wd,y1-wd),(x1-wd,x1,y0+wd,y1-wd)): bx(*a,lo,lo+.05,'plaster')
    for a in((x0+wd-.18,x1-wd+.18,y0+wd-.2,y0+wd-.18),(x0+wd-.18,x1-wd+.18,y1-wd+.18,y1-wd+.2),(x0+wd-.2,x0+wd-.18,y0+wd-.2,y1-wd+.2),(x1-wd+.18,x1-wd+.2,y0+wd-.2,y1-wd+.2)): bx(*a,lo+.05,hi+.05,'plaster')
    L,W=x1-x0-2*wd,y1-y0-2*wd
    area((x0+x1)/2,y0+wd-.09,lo+.07,L,.05,L*11,'u'); area((x0+x1)/2,y1-wd+.09,lo+.07,L,.05,L*11,'u'); area(x0+wd-.09,(y0+y1)/2,lo+.07,.05,W,W*11,'u'); area(x1-wd+.09,(y0+y1)/2,lo+.07,.05,W,W*11,'u')
    for a in((x0+wd,x1-wd,y0+wd-.12,y0+wd-.09),(x0+wd,x1-wd,y1-wd+.09,y1-wd+.12),(x0+wd-.12,x0+wd-.09,y0+wd,y1-wd),(x1-wd+.09,x1-wd+.12,y0+wd,y1-wd)): bx(*a,lo+.051,lo+.065,'glow',drop='b')
def pillow(x,y,z,w,h,t,m,rot=0,lean=18,seed=0):
    with at(x,y,z,rot): soft(-w/2,w/2,-t/2,t/2,0,h,m,r=t*.45,puff=.03,mid=7,pinch=.62,tilt=('X',lean),wr=.007,pipe=m,seed=seed+x*3)
def throw(w,m,seed=0,hang=(.34,.42),top=.62,arm=.20):
    """팔걸이에 걸친 담요. 원점은 팔걸이 가운데 위, 폭은 y 방향"""
    import mathutils; bm=bmesh.new(); L=[]; n=44; k=20
    prof=[(-arm/2-.014,top-hang[0]+(hang[0]-.05)*i/11) for i in range(12)]+[(-arm/2-.014+(1-math.cos(t))*.06,top-.05+math.sin(t)*.062) for t in [math.pi/2*i/5 for i in range(1,6)]]+[(-arm/2+.046+(arm-.092)*i/4,top+.012) for i in range(1,4)]+[(arm/2+.014-(1-math.cos(t))*.06,top-.05+math.sin(t)*.062) for t in [math.pi/2*i/5 for i in range(5,0,-1)]]+[(arm/2+.014,top-.05-(hang[1]-.05)*i/13) for i in range(14)]
    for j,(px,pz) in enumerate(prof):
        row=[]
        for i in range(k+1):
            y=(i/k-.5)*w; dn=max(0,top-pz-.02)/.4; f=math.sin(y*46+seed)*.010+math.sin(y*23+1.7*seed)*.012; o=(f+.012)*dn*(-1 if px<0 else 1); y2=y*(1-.10*dn)+math.sin(pz*9+seed)*.006; row.append(bm.verts.new((px+o,y2,pz+.004*math.sin(y*17+j))))
        L.append(row)
    for a_,b_ in zip(L,L[1:]):
        for i in range(k): bm.faces.new((a_[i],b_[i],b_[i+1],a_[i+1]))
    bm.normal_update(); boxuv(bm); return fin('throw',bm,m,True)
def sofa(w,d=1.0,m='fabric',arms=True,seats=3,legs=True,pil=('linen','taupe'),seed=0,blanket=None):
    """앞은 -y. 원점은 가운데 바닥. 덩어리끼리 같은 면에서 겹치지 않게 조금씩 물린다"""
    a=.22 if arms else 0; r=random.Random(seed)
    bx(-w/2+.05,w/2-.05,-d/2+.07,d/2-.05,.04,.105,'char'); soft(-w/2+.006,w/2-.006,-d/2+.006,d/2-.006,.10,.272,m,r=.035,mid=6,wr=.0022,pipe=m)
    sw=(w-2*a-.012)/seats
    for i in range(seats): x=-w/2+a+.006+sw*i; soft(x+.003,x+sw-.003,-d/2-.012,d/2-.245,.276,.462,m,r=.058,puff=.026,mid=8,wr=.0065,pipe=m,seed=seed+i)
    soft(-w/2+a+.004,w/2-a-.004,d/2-.235,d/2-.004,.262,.70,m,r=.06,mid=8,wr=.003)
    for i in range(seats): x=-w/2+a+.006+sw*i; soft(x+.008,x+sw-.008,d/2-.425,d/2-.205,.445,.815,m,r=.08,puff=.034,mid=8,tilt=('X',-9),wr=.009,pipe=m,seed=seed+i+9)
    if arms:
        for s in(-1,1): soft(min(s*w/2,s*(w/2-a)),max(s*w/2,s*(w/2-a)),-d/2,d/2,.262,.64,m,r=.06,puff=.006,mid=7,wr=.0035,pipe=None)
    for i,c in enumerate(pil): s=-1 if i%2 else 1; pillow(s*(w/2-a-.30-.11*(i//2)),d/2-.47-.08*(i//2),.47,.50,.46,.17,c,rot=s*-12+r.uniform(-5,5),lean=-20,seed=seed+i)
    if blanket:
        with at(-(w/2-a/2),-.06,0): throw(.52,blanket,seed,top=.645,arm=a)
def armchair(m='taupe',base='bronze'):
    shell(.40,116,.30,.76,.56,.075,m,sy=.98); soft(-.345,.345,-.42,.315,.27,.45,m,r=.06,puff=.022,mid=7,wr=.005,pipe=m,fit=(.366,.98))
    cyl(0,0,0,.018,.26,base,48); cyl(0,0,.018,.28,.035,base,16); pillow(0,.19,.45,.44,.34,.14,'linen',lean=-16)
def chair(m='linen',leg='char'):
    shell(.255,110,.40,.78,.62,.036,m,n=26,k=5,sy=.95); soft(-.225,.225,-.25,.215,.412,.478,m,r=.03,puff=.010,mid=5,wr=.002,fit=(.238,.95))
    for sx in(-1,1):
        for sy in(-1,1): tube([(sx*.17,sy*.16-.01,.42),(sx*.215,sy*.21-.01,0)],.0115,leg,10)
def cup(x,y,z,m='white',rot=0,sau=True):
    if sau: lathe(x,y,z,[(0,0),(.045,0),(.072,.010),(.070,.012),(.045,.004),(0,.004)],m,40)
    z+=.006; lathe(x,y,z,[(0,0),(.024,0),(.034,.020),(.038,.055),(.036,.055),(.031,.022),(0,.012)],m,40); disc(x,y,z+.044,.0355,'coffee',32); a=math.radians(rot); c=Vector((math.cos(a),math.sin(a),0)); tube([Vector((x,y,z+.046))+c*.036,Vector((x,y,z+.048))+c*.056,Vector((x,y,z+.034))+c*.062,Vector((x,y,z+.020))+c*.050,Vector((x,y,z+.018))+c*.033],.0032,m,8)
def plate(x,y,z,r=.135,m='white'): lathe(x,y,z,[(0,0),(r*.55,0),(r*.66,.004),(r*.97,.016),(r,.0185),(r*.985,.021),(r*.66,.009),(r*.55,.0055),(0,.005)],m,64)
def lemons(x,y,z,n=7,seed=1,m='lemon'):
    r=random.Random(seed)
    for i in range(n):
        a=i*2.4; q=.075*math.sqrt(i/n)+.004; zz=z+.036+(.045 if i>=5 else 0); X,Y=x+q*math.cos(a)*(.5 if i>=5 else 1),y+q*math.sin(a)*(.5 if i>=5 else 1)
        with at(X,Y,zz,r.uniform(0,360)): 
            bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=14,radius=.031)
            for v in bm.verts: v.co.x*=1.22; v.co.x+=.012*(1 if v.co.x>0 else -1)*max(0,abs(v.co.x)/.038-.82)*3
            boxuv(bm); fin('lemon',bm,m,True)
def stool(m='leather'):
    shell(.215,100,.655,.88,.74,.032,m,n=24,k=4,sy=.95); soft(-.198,.198,-.21,.185,.645,.702,m,r=.026,puff=.008,mid=5,wr=.0015,fit=(.200,.95))
    for sx in(-1,1):
        for sy in(-1,1): tube([(sx*.14,sy*.13,.65),(sx*.20,sy*.20,0)],.011,'bronze',8)
    tube([(-.175,-.175,.24),(.175,-.175,.24),(.175,.175,.24),(-.175,.175,.24)],.008,'bronze',8,close=True)
def vase(x,y,z,s=1,m='white',k=0):
    P=[[(0,0),(.055,0),(.10,.05),(.115,.13),(.085,.22),(.045,.27),(.052,.30),(.044,.30),(.036,.27),(0,.24)],[(0,0),(.05,0),(.06,.02),(.062,.34),(.055,.35),(.05,.34),(.048,.05),(0,.05)],[(0,0),(.09,0),(.16,.05),(.18,.09),(.172,.09),(.15,.055),(0,.02)]][k]
    P2=[P[0]]
    for p_,q_ in zip(P,P[1:]): P2+=[((p_[0]*2+q_[0])/3,(p_[1]*2+q_[1])/3),((p_[0]+q_[0]*2)/3,(p_[1]+q_[1]*2)/3)]     # 윤곽을 한 번 더 둥글린다
    P2.append(P[-1]); lathe(x,y,z,[(a*s,b*s) for a,b in P2],m,48 if s>.85 else 30)
def books(x,y,z,rot=0,n=3,seed=0):
    r=random.Random(seed); h=z
    for i in range(n):
        t=r.uniform(.022,.038)
        with at(x,y,h,rot+r.uniform(-9,9)): bx(-.15,.15,-.11,.11,0,t,['linen','book','char','taupe'][(seed+i)%4],bevel=.002)
        h+=t
def branch(x,y,z,seed=0,h=.7,n=7):
    """화병에 꽂은 가지"""
    r=random.Random(seed)
    for i in range(n):
        a=r.uniform(0,6.28); s=r.uniform(.25,.5)*h; p=[(x,y,z),(x+math.cos(a)*s*.25,y+math.sin(a)*s*.25,z+h*.45),(x+math.cos(a)*s*.8,y+math.sin(a)*s*.8,z+h*r.uniform(.8,1.05))]; tube(p,.0035,'book',5)
        for j in range(9):
            t=.35+.65*j/8; q=Vector(p[1]).lerp(Vector(p[2]),(t-.35)/.65); d=Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-.2,.8))).normalized(); e=d.cross(Vector((0,0,1))).normalized()*.014; l=.065
            bm=bmesh.new(); v=[bm.verts.new(q),bm.verts.new(q+d*l*.5+e),bm.verts.new(q+d*l),bm.verts.new(q+d*l*.5-e)]; bm.faces.new(v); boxuv(bm); fin('lf',bm,'green')
def lamp_floor(x,y,h=1.55):
    cyl(x,y,0,.02,.15,'bronze',24); cyl(x,y,.02,h-.05,.011,'bronze',10); lathe(x,y,h-.28,[(.16,0),(.20,.0),(.155,.26),(.150,.262),(.145,.26),(.155,.01)],'shade',56); disc(x,y,h-.27,.12,'glow',20); pt(x,y,h-.36,26,.06); pt(x,y,h+.06,12,.05)
def pendant(x,y,z,top,m='bronze',r=.07,h=.26,e=20):
    cyl(x,y,z+h,top,.004,'char',6); cyl(x,y,z,z+h,r,m,20); disc(x,y,z-.002,r*.8,'glow',18); spot(x,y,z-.03,x,y,0,e,80)
# ───────────────────────── 거실
def living():
    for a,b,y1 in((-19,-7.1,9.0),(-7.1,7.2,11.25)): bx(a,b,-.0,y1,-.05,0,'floor',drop='blrnf',uv=dict(scale=(3.2,1.6),off=(1.6,0)))
    bx(-7.1,7.2,11.25,11.4,-.05,0,'lfloor',drop='blrnf',uv=dict(scale=(3.2,1.6),off=(1.6,0)))
    H=6.4
    # 북쪽 아트월: 원장 네 장을 책 펼치듯 마주 붙인다. 가운데 낮게 가로로 긴 벽난로
    for k in range(-3,3):
        n0=len(bpy.context.scene.objects); a,b=1.6*k,1.6*(k+1); hs=[(max(a,-2.2),min(b,2.2),.62,1.06)] if a<2.2 and b>-2.2 else []; wall('y',10.75,11.1,a,b,0,H,'art',holes=hs); i=k if k>=0 else -k-1
        for o in list(bpy.context.scene.objects)[n0:]:
            L=o.data.uv_layers['uv'].data
            for p in o.data.polygons:
                for li in p.loop_indices: c=o.data.vertices[o.data.loops[li].vertex_index].co; v=abs(c.x)/1.6-i+(c.y-10.75)/1.6*(abs(p.normal.x)>.5); v=min(max(v,0),1) if abs(p.normal.y)>.5 else v; L[li].uv=(c.z/3.2+(0,1,0)[i],v+(0,0,1)[i] if i<2 else 2-v)
    bx(-2.2,2.2,10.98,11.0,.6,1.08,'char',drop='f'); bx(-2.16,2.16,10.80,10.96,.625,.65,'char'); bx(-2.0,2.0,10.86,10.90,.651,.655,'fire',drop='b')
    LAMPS.append(('A',(0,10.80,.80),(4.0,.2),34,'n',1))
    bx(-4.8,4.8,10.25,10.75,.20,.36,'art',bevel=.003,uv=dict(scale=(3.2,1.6),off=(1.6,0))); bx(-4.7,4.7,10.4,10.75,.0,.2,'char'); bx(-4.7,4.7,10.42,10.44,.17,.19,'glow'); area(0,10.36,.185,9.3,.05,30,'d')
    # 아트월 양옆
    wall('y',11.1,11.4,-7.2,7.2,0,H,'plaster',holes=[(4.95,6.75,0,2.9)]); 
    for a,b in((4.87,4.962),(6.738,6.83)): bx(a,b,11.04,11.46,0,2.89,'bronze')
    bx(4.868,6.832,11.038,11.462,2.888,2.98,'bronze')
    # 서쪽: 주방으로 넓게 트고 위는 나무 벽
    wall('x',-7.2,-7.0,0,11.1,0,H,'plaster',holes=[(.5,8.6,0,3.0)])
    n=9
    for i in range(n): a=.5+8.1*i/n; bx(-7.0,-6.955,a+.012,a+8.1/n-.012,3.12,6.14,'oak',bevel=.003,uv=dict(scale=(3.2,1.6),swap=True,off=(i*.37,i*.9)))
    bx(-7.0,-6.985,.5,8.6,3.1,6.16,'char')
    bx(-7.26,-6.94,.42,.512,0,2.99,'bronze'); bx(-7.26,-6.94,8.588,8.68,0,2.99,'bronze'); bx(-7.262,-6.938,.418,8.682,2.988,3.06,'bronze')
    # 동쪽: 떠 있는 세라믹 계단과 2층 복도
    wall('x',7.0,7.2,0,11.1,0,H,'plaster',holes=[(.6,3.0,0,2.7),(1.4,10.3,3.4,6.0)])
    bx(6.94,7.26,.52,.612,0,2.69,'bronze'); bx(6.94,7.26,2.988,3.08,0,2.69,'bronze'); bx(6.938,7.262,.518,3.082,2.688,2.78,'bronze')
    N=20; rise=3.4/N; go=.285; y0=9.15
    for i in range(1,N):
        y=y0-go*i; z=rise*i; bx(5.72,7.0,y-.02,y+go+.03,z-.07,z,'stair',bevel=.003,uv=dict(scale=(3.2,1.6),off=(i*.31,i*.23))); bx(5.85,6.95,y+.06,y+.075,z-.074,z-.068,'glow')
        if i%2: area(6.4,y+.07,z-.08,1.1,.02,3.2,'d')
    ye=y0-go*(N-1)-.02; bx(5.72,7.0,1.55,ye,3.26,3.4,'stair',bevel=.003); bx(5.72,7.0,1.55,ye,3.2,3.26,'plaster')
    # 유리 난간
    g=lambda pts: (lambda bm:( bm.faces.new([bm.verts.new(p) for p in pts]), boxuv(bm), fin('rail',bm,'pane')))(bmesh.new())
    yb=y0-go+.02; zb=rise; g([(5.70,yb,zb-.12),(5.70,ye,3.4-.12),(5.70,ye,4.42),(5.70,yb,zb+.95)]); g([(5.70,ye,3.2),(5.70,1.53,3.2),(5.70,1.53,4.42),(5.70,ye,4.42)]); g([(5.70,1.53,3.2),(7.0,1.53,3.2),(7.0,1.53,4.42),(5.70,1.53,4.42)])
    tube([(5.70,yb,zb+.96),(5.70,ye,4.43),(5.70,1.53,4.43),(6.98,1.53,4.43)],.018,'bronze',10)
    g([(7.02,3.3,3.4),(7.02,10.3,3.4),(7.02,10.3,4.42),(7.02,3.3,4.42)]); tube([(7.02,3.3,4.43),(7.02,10.28,4.43)],.018,'bronze',10)
    # 2층 복도
    bx(7.2,9.9,.4,11.1,3.3,3.4,'floor',drop='b'); bx(9.9,10.1,.4,11.1,3.4,6.0,'plaster',drop='rtb'); bx(7.2,9.9,.3,.4,3.4,6.0,'plaster',drop='ltb'); bx(7.2,9.9,11.1,11.2,3.4,6.0,'plaster',drop='tb'); bx(7.2,9.9,.4,11.1,6.0,6.1,'plaster',drop='t')
    for a in(2.2,5.0,7.8): bx(9.84,9.9,a,a+1.9,3.7,5.6,'art',uv=dict(scale=(3.2,1.6),off=(a,a))); spot(8.9,a+.95,5.95,9.9,a+.95,4.4,34,60); down(8.5,a+.95,6.0,14)
    area(8.5,5.8,5.96,.1,9,60,'d')
    # 남쪽 통유리
    glazing('y',0,-7.0,7.0,0,H,1.75,mid=(3.1,),d=.16,w=.055)
    bx(-7.2,7.2,-1.7,.1,H,H+.35,'plaster'); bx(-7.2,-7.0,-1.7,.0,0,H,'plaster'); bx(7.0,7.2,-1.7,0,0,H,'plaster')
    ceiling(-7.0,7.0,0,11.1,H-.24,drop=.30,wd=.85)
    for x in(-3.6,-1.2,1.2,3.6): spot(x,9.3,6.1,x,11,3.2,95,46); cyl(x,9.3+.55,6.145,6.165,.06,'white',14); disc(x,9.85,6.144,.045,'glow',14)
    for x in(-6.55,6.55):
        for y in(1.2,3.8,6.4): down(x,y,H-.24,40)
    # 큰 고리 조명 셋
    for x,y,z,R in((-.55,5.5,4.35,1.35),(.75,5.9,3.75,.92),(-.1,4.7,5.05,.62)):
        ring(x,y,z,R,.05,.07,'bronze','glow',72)
        for k in range(3): a=k*2.094+.5; tube([(x+R*math.cos(a),y+R*math.sin(a),z+.07),(x+R*.0*math.cos(a),y,6.44)],.003,'char',5)
        for k in range(8): a=k*.785; pt(x+R*math.cos(a),y+R*math.sin(a),z-.06,R*15,.05)
    bx(-7.2,10.1,-1.7,11.4,H+.33,H+.36,'plaster',drop='lrnf'); bx(-7.0,7.0,.02,.10,H-.26,H,'bronze')     # 지붕 · 창 위 가로대
    # 가구
    bx(-3.6,3.6,3.0,8.7,.0,.016,'rug',drop='b',bevel=.004)
    with at(0,3.35,0,180): sofa(4.4,1.08,'linen',seats=4,pil=('taupe','fabric','fabric','sage'),seed=1,blanket='taupe')
    with at(-3.35,6.1,0,90): sofa(2.7,1.0,'fabric',seats=2,pil=('linen','taupe'),seed=2,blanket='sage')
    with at(2.95,5.35,0,-68): armchair('leather')
    with at(3.05,7.05,0,-104): armchair('leather')
    for a in((-1.35,.55,5.15,6.45,.30,.34),(.35,1.55,5.85,7.05,.40,.44)): bx(a[0],a[1],a[2],a[3],a[4]-.0,a[5],'ctab',bevel=.004,uv=dict(scale=(3.2,1.6),off=(1.2,.4))); bx(a[0]+.16,a[1]-.16,a[2]+.16,a[3]-.16,.016,a[4],'ctab',uv=dict(scale=(3.2,1.6),off=(1.2,.4)))
    books(-1.0,5.55,.34,20,3,1); cup(-.62,5.42,.34,'white',40); cup(3.05,6.08,.525,'white',200); vase(-.25,6.0,.34,1.0,'white',2); vase(1.1,6.4,.44,1.1,'pot',0); branch(1.1,6.4,.72,3,.75)
    cyl(3.15,6.2,.016,.50,.03,'bronze',12); cyl(3.15,6.2,.50,.525,.22,'ctab',32); vase(3.15,6.2,.525,.6,'white',1)
    bx(-1.9,1.9,2.42,2.76,.72,.76,'ctab',bevel=.003); 
    for x in(-1.7,1.7): bx(x-.03,x+.03,2.44,2.74,0,.72,'bronze')
    vase(-1.3,2.59,.76,1.25,'pot',0); vase(-.95,2.6,.76,.9,'white',1); books(1.1,2.6,.76,5,4,2); vase(1.45,2.6,.76,.7,'char',1)
    lamp_floor(-4.35,4.05,1.6)
    lathe(-6.0,9.75,0,[(0,.0),(.42,0),(.52,.12),(.56,.62),(.52,.64),(.48,.56),(0,.56)],'pot',40); disc(-6.0,9.75,.57,.48,'soil',32)
    for s in(0,1): x=(-6.86,6.86)[s]; curtain(x-.16+(0 if s==0 else -.55),x+.16+(.55 if s==0 else 0),.28,.02,6.12,'curtain',amp=.055,wl=.15,seed=s)
# ───────────────────────── 주방 · 다이닝
def kitchen():
    H=3.0
    wall('y',9.0,9.2,-19.2,-7.2,0,H+.5,'plaster'); wall('x',-19.2,-19.0,0,9.0,0,H+.5,'plaster',holes=[(.35,4.7,0,H)])
    glazing('x',-19.1,.35,4.7,0,H,1.45); glazing('y',0,-19.0,-7.2,0,H,1.475,d=.12)
    bx(-19.2,-7.2,-1.4,.1,H,H+.5,'plaster')
    ceiling(-19.0,-7.2,.0,9.0,H,drop=.22,wd=.75)
    # 붙박이장: 나무 문짝, 오븐, 사이의 세라믹 벽
    def tall(x0,n,w=.62):
        bx(x0,x0+n*w,8.42,9.0,0,.08,'char'); bx(x0,x0+n*w,8.40,9.0,.08,H,'char',drop='bf')
        for i in range(n): bx(x0+i*w+.0025,x0+(i+1)*w-.0025,8.375,8.40,.085,H-.01,'oak',bevel=.0015,uv=dict(scale=(3.2,1.6),swap=True,off=(i*.41+x0,i*.7)))
    tall(-18.98,5); tall(-9.72,4)
    for z in(.95,1.56): bx(-17.10,-16.54,8.358,8.376,z,z+.57,'black',bevel=.002); tube([(-17.06,8.33,z+.51),(-16.58,8.33,z+.51)],.007,'bronze',8)
    x0,x1=-15.88,-9.72
    bx(x0,x1,8.42,9.0,0,.08,'char'); nn=8; w=(x1-x0)/nn
    for i in range(nn):
        a=x0+w*i; bx(a+.0025,a+w-.0025,8.395,8.42,.085,.62,'oak',bevel=.0015,uv=dict(scale=(3.2,1.6),swap=True,off=(i*.41,i*.3))); bx(a+.0025,a+w-.0025,8.395,8.42,.63,.865,'oak',bevel=.0015,uv=dict(scale=(3.2,1.6),swap=True,off=(i*.41,i*.3)))
    bx(x0,x1,8.42,9.0,.08,.88,'char',drop='bft'); bx(x0,x1,8.36,9.0,.88,.92,'splash',bevel=.002); bx(x0,x1,8.965,9.0,.92,H,'splash',uv=dict(scale=(3.2,1.6),off=(0,-.92)))
    bx(x0+.0,x1,8.68,8.965,1.58,1.62,'oak',bevel=.002,uv=dict(scale=(3.2,1.6))); bx(x0,x1,8.90,8.915,1.572,1.58,'glow'); area((x0+x1)/2,8.9,1.565,x1-x0,.03,60,'d')
    r=random.Random(4)
    for i in range(16):
        x=x0+.3+i*.37
        if i in(4,9,10): continue
        [lambda:vase(x,8.82,1.62,r.uniform(.55,.8),['white','pot','char'][i%3],i%3),lambda:cyl(x,8.82,1.62,1.62+r.uniform(.1,.2),.045,['white','pot'][i%2],20),lambda:vase(x,8.82,1.62,.6,'white',2)][i%3]()
    vase(-15.3,8.7,.92,1.2,'pot',0); branch(-15.3,8.7,1.2,8,.5,5); bx(-10.6,-10.25,8.75,8.79,.92,1.34,'wood',bevel=.004); bx(-10.75,-10.45,8.70,8.73,.92,1.22,'oak',bevel=.004)
    # 아일랜드 4.2 m
    X0,X1,Y0,Y1=-14.0,-9.8,5.15,6.45
    waterfall(X0,X1,Y0,Y1,.92,.04,'island',front=False,sides=True,cut=[(-12.75,-11.95,5.75,6.2)])
    bx(X0+.04,X1-.04,Y0+.38,Y1-.04,.0,.88,'oak',drop='bt',uv=dict(scale=(3.2,1.6),swap=True))
    for i in range(1,7): x=X0+.04+(X1-X0-.08)*i/7; bx(x-.002,x+.002,Y0+.376,Y0+.381,.0,.88,'char')
    cx0,cx1,cy0,cy1=-12.74,-11.96,5.76,6.19
    bx(cx0-.01,cx1+.01,cy0-.01,cy1+.01,.68,.69,'steel'); [bx(*q,.69,.905,'steel') for q in((cx0-.012,cx0,cy0,cy1),(cx1,cx1+.012,cy0,cy1),(cx0,cx1,cy0-.012,cy0),(cx0,cx1,cy1,cy1+.012))]
    tube([(-12.35,6.30,.92),(-12.35,6.30,1.28),(-12.35,6.285,1.345),(-12.35,6.23,1.37),(-12.35,6.02,1.37),(-12.35,5.985,1.345),(-12.35,5.98,1.29)],.0125,'bronze',12,up=(1,0,0)); cyl(-12.35,6.30,.92,.93,.026,'bronze',20); tube([(-12.33,6.30,1.0),(-12.27,6.30,1.02)],.006,'bronze',8)
    bx(-11.35,-10.55,5.62,6.14,.918,.924,'black',bevel=.002)
    lathe(-10.15,5.8,.92,[(0,0),(.06,0),(.13,.035),(.175,.085),(.171,.088),(.125,.042),(.055,.010),(0,.010)],'white',64); lemons(-10.15,5.8,.932,8,3); cup(-10.72,6.28,.92,'white',120); vase(-13.45,5.8,.92,.95,'char',0); branch(-13.45,5.8,1.18,5,.6,6)
    for i in range(4):
        with at(-13.25+i*.9,5.02,0,180+(-8,5,-4,9)[i]): stool()
    # 아일랜드 위 긴 조명
    bx(-13.6,-10.2,5.77,5.83,1.86,1.92,'bronze'); bx(-13.58,-10.22,5.78,5.82,1.857,1.8605,'glow',drop='t'); area(-11.9,5.8,1.85,3.3,.04,130,'d')
    for x in(-13.3,-10.5): cyl(x,5.8,1.92,3.2,.004,'char',6)
    # 식탁 3.8 m
    TX0,TX1=-15.1,-11.3; bx(TX0,TX1,1.75,2.95,.715,.75,'dtab',bevel=.003,uv=dict(scale=(3.2,1.6),off=(15.1,-1.55)))
    for x in(TX0+.55,TX1-.55-.36): bx(x,x+.36,2.05,2.65,0,.715,'dtab',bevel=.003,uv=dict(scale=(3.2,1.6)))
    for i in range(4):
        x=TX0+.52+i*.92
        with at(x,1.45,0,180+(-6,3,-3,7)[i]): chair('taupe')
        with at(x,3.25,0,(4,-5,6,-3)[i]): chair('taupe')
    vase(-13.2,2.35,.75,1.35,'white',0); branch(-13.2,2.35,1.12,11,.8,9)
    for i in range(4):
        x=TX0+.52+i*.92
        for y in(2.02,2.68): plate(x,y,.75)
    for i,x in enumerate((-14.4,-13.8,-13.2,-12.6,-12.0)): pendant(x,2.35,1.72+(.0,.14,-.06,.10,.02)[i],3.2,'bronze',r=.045,h=.34,e=24)
    for x in(-17.6,-15.6,-13.0,-10.4,-8.2):
        for y in(.55,8.05): down(x,y,H,16)
    curtain(-18.93,-18.2,.25,.02,2.98,'curtain',amp=.05,seed=5); curtain(-7.95,-7.26,.25,.02,2.98,'curtain',amp=.05,seed=6)
    bx(-16.9,-10.0,1.0,3.7,0,.014,'rug',drop='b')
    lathe(-18.3,5.6,0,[(0,0),(.26,0),(.33,.1),(.34,.42),(.31,.43),(.29,.38),(0,.38)],'pot',32); disc(-18.3,5.6,.385,.29,'soil',28)
# ───────────────────────── 침실
def bedroom():
    H=3.0; X0,X1=7.2,16.0
    bx(X0,X1,0,8.0,-.05,0,'bwood',drop='blrnf',uv=dict(scale=(3.2,1.6)))
    wall('y',8.0,8.2,X0,X1,0,H+.3,'plaster'); wall('x',X1,X1+.2,0,8.0,0,H+.5,'plaster',holes=[(.6,2.5,0,2.6)])
    for a,b in((.52,.612),(2.488,2.58)): bx(X1-.05,X1+.25,a,b,0,2.59,'bronze')
    bx(X1-.052,X1+.252,.518,2.582,2.588,2.68,'bronze')
    glazing('y',0,X0,X1,0,H,1.76,d=.12); bx(X0,X1+.2,-1.4,.1,H,H+.5,'plaster'); ceiling(X0,X1,0,8.0,H-.0,drop=.22,wd=.7)
    # 머리맡 세라믹 벽
    bx(8.6,15.0,7.86,7.93,0,2.96,'head',uv=dict(scale=(3.2,1.6),off=(-8.6-.0,.0))); bx(8.5,15.1,7.93,8.0,0,2.98,'char',drop='f')
    for x in(8.52,15.05): bx(x,x+.03,7.95,7.97,.05,2.9,'glow'); 
    LAMPS.append(('A',(8.45,7.95,1.5),(2.8,.05),40,'l',0)); LAMPS.append(('A',(15.15,7.95,1.5),(2.8,.05),40,'r',0))
    for a,b in((7.22,8.42),(15.18,15.98)):
        n=round((b-a)/.10)
        for i in range(n): c=a+(b-a)*(i+.5)/n; bx(c-.03,c+.03,7.93,7.985,0,2.98,'oak',uv=dict(scale=(3.2,1.6),swap=True,off=(i*.2,i*.3)))
        bx(a,b,7.985,8.0,0,2.98,'char',drop='f')
    C=11.8
    [soft(C-2.1+1.05*i+.007,C-2.1+1.05*(i+1)-.007,7.625,7.855,.18,1.08,'taupe',r=.045,puff=.012,mid=7,wr=.003,pipe='taupe',seed=i) for i in range(4)]
    bx(C-1.18,C+1.18,5.35,7.65,.06,.26,'wood',bevel=.004); soft(C-1.05,C+1.05,5.45,7.62,.262,.50,'linen',r=.06,mid=8,wr=.002,pipe='linen'); soft(C-1.10,C+1.10,5.392,6.95,.455,.60,'linen',r=.065,puff=.022,mid=16,wr=.014,seed=4); soft(C-1.125,C+1.125,5.378,6.05,.572,.640,'taupe',r=.03,puff=.012,mid=16,wr=.009,seed=7)
    for sx in(-1,1): pillow(C+sx*.52,7.34,.50,.80,.50,.20,'linen',lean=-24); pillow(C+sx*.50,7.12,.52,.66,.46,.17,'fabric',lean=-28)
    pillow(C,6.95,.53,.62,.32,.13,'sage',lean=-32)
    for sx in(-1,1):
        x=C+sx*1.62; bx(x-.32,x+.32,7.18,7.62,.24,.56,'head',bevel=.003,uv=dict(scale=(3.2,1.6),off=(x,0))); cyl(x+sx*.05,7.42,1.02,3.05,.004,'char',6); lathe(x+sx*.05,7.42,.80,[(0,.0),(.055,.01),(.095,.06),(.105,.115),(.09,.17),(.05,.21),(.012,.225)],'glow',22); pt(x+sx*.05,7.42,.70,14,.09); pt(x+sx*.05,7.42,1.12,8,.09)
        books(x-sx*.12,7.4,.56,10,2,3) if sx<0 else vase(x-.12,7.38,.56,.55,'white',1)
    bx(C-1.9,C+1.9,3.6,7.0,.0,.016,'rug',drop='b')
    soft(C-.85,C+.85,4.62,5.12,.16,.44,'fabric',r=.05,puff=.016,mid=10,wr=.004,pipe='fabric'); [bx(C+s*.7-.02,C+s*.7+.02,4.68,5.06,0,.17,'bronze') for s in(-1,1)]
    with at(9.2,2.9,0,150): armchair('fabric')
    with at(10.75,2.7,0,-150): armchair('fabric')
    cyl(9.98,2.55,.0,.42,.05,'bronze',14); cyl(9.98,2.55,.42,.45,.27,'head',36); vase(9.98,2.55,.45,.8,'white',2); lamp_floor(8.35,3.55,1.6)
    # 옷장
    for i in range(7): a=3.5+.62*i; bx(7.2,7.82,a+.0025,a+.6175,.06,2.97,'oak',bevel=.002,uv=dict(scale=(3.2,1.6),swap=True,off=(i*.41,i*.6)))
    bx(7.2,7.76,3.5,7.84,0,.06,'char')
    bx(15.35,16.0,4.3,6.9,.32,.72,'wood',bevel=.004); bx(15.30,16.0,4.25,6.95,.72,.75,'head',bevel=.002); vase(15.65,6.4,.75,1.1,'pot',0); branch(15.65,6.4,1.05,14,.6,6); books(15.62,5.2,.75,85,3,6); bx(15.965,15.995,4.6,6.6,1.05,2.2,'black',bevel=.003)
    for x in(8.8,10.8,12.8,14.8): down(x,.45,H,14)
    for x in(9.2,14.4): down(x,5.2,H+.22,14)
    curtain(7.28,8.15,.28,.02,2.97,'curtain',amp=.05,seed=7); curtain(15.05,15.92,.28,.02,2.97,'curtain',amp=.05,seed=8)
# ───────────────────────── 욕실
def bath():
    H=3.0; X0,X1=16.2,23.0
    bx(X0-.2,X1,0,8.0,-.05,0,'bfloor',drop='blrnf'); wall('y',8.0,8.2,X0,X1+.2,0,H+.5,'bwall'); wall('x',X1,X1+.2,0,8.0,0,H+.5,'bwall',holes=[(.4,3.6,0,H)])
    glazing('y',0,X0,X1,0,H,1.7,d=.12); glazing('x',X1+.1,.4,3.6,0,H,1.6); bx(X0-.2,X1+.2,-1.4,.1,H,H+.5,'plaster')
    bx(X0,X0+.02,2.6,8.0,0,H,'bwall',drop='lb')
    ceiling(X0,X1,0,8.0,H,drop=.22,wd=.7)
    # 욕조
    with at(19.4,2.35,0,0):
        lathe(0,0,0,[(0,.02),(.62,.02),(.66,.06),(.74,.30),(.84,.56),(.855,.585),(.845,.60),(.80,.60),(.785,.585),(.72,.36),(.60,.17),(.40,.13),(0,.125)],'white',56,sx=1.12,sy=.56); disc(0,0,.46,.735,'water',48,sx=1.12,sy=.545)
    cyl(18.5,3.15,0,.92,.018,'bronze',14); tube([(18.5,3.15,.90),(18.5,3.0,.94),(18.5,2.82,.94),(18.52,2.74,.92)],.013,'bronze',10,up=(1,0,0)); cyl(18.5,3.15,0,.012,.06,'bronze',20)
    bx(20.62,21.02,2.0,2.4,0,.44,'van',bevel=.004); 
    with at(20.82,2.2,.44,8): soft(-.15,.15,-.12,.12,0,.05,'linen',r=.02); soft(-.14,.14,-.11,.11,.05,.10,'linen',r=.02)
    # 떠 있는 세면대 3.6 m
    vx0,vx1=16.75,20.35; waterfall(vx0,vx1,7.36,7.99,.86,.20,'van',front=False,sides=False); bx(vx0+.03,vx1-.03,7.42,7.99,.36,.66,'wood',bevel=.003); bx(vx0+.06,vx1-.06,7.5,7.52,.350,.358,'glow'); area((vx0+vx1)/2,7.6,.345,3.4,.05,34,'d')
    for x in(17.6,19.5):
        lathe(x,7.66,.86,[(0,.0),(.13,.0),(.19,.05),(.215,.12),(.205,.125),(.175,.06),(.10,.022),(0,.018)],'white',36,sx=1.15,sy=.85); tube([(x,7.93,1.13),(x,7.74,1.13)],.012,'bronze',10,up=(1,0,0)); cyl(x+.13,7.95,1.115,1.145,.018,'bronze',12)
        bx(x-.42,x+.42,7.955,7.965,1.28,2.38,'glow'); bx(x-.40,x+.40,7.93,7.956,1.30,2.36,'mirror',bevel=.002); LAMPS.append(('A',(x,7.90,1.85),(.9,1.15),26,'n',0))
    vase(18.55,7.7,.86,.9,'white',1); branch(18.55,7.7,1.14,21,.45,5); cyl(16.98,7.7,.86,1.0,.035,'pot',18); cyl(17.07,7.62,.86,.97,.028,'white',18)
    bx(16.75,20.35,7.3,7.35,0,.0,'char') if 0 else None
    # 샤워 자리
    bx(20.95,20.962,4.75,8.0,.0,2.5,'pane',drop='tb'); bx(20.94,20.97,4.75,8.0,2.5,2.525,'bronze'); bx(20.94,20.97,4.72,4.75,0,2.525,'bronze')
    bx(22.52,23.0,4.6,7.99,.36,.42,'van',bevel=.003); bx(22.56,23.0,4.6,7.99,0,.36,'bwall'); bx(21.85,22.15,6.15,6.45,2.62,2.64,'bronze'); cyl(22.0,6.3,2.64,3.0,.012,'bronze',10); tube([(21.3,7.95,1.05),(21.3,7.95,2.0)],.011,'bronze',10,up=(1,0,0)); cyl(21.3,7.90,1.0,1.10,.03,'bronze',14)
    bx(21.6,22.4,7.93,8.0,1.2,1.55,'char') if 0 else None
    # 수건 · 화분 · 러그
    tube([(16.26,4.2,1.25),(16.26,5.3,1.25)],.01,'bronze',10); soft(16.24,16.30,4.35,4.85,.62,1.27,'linen',r=.02); soft(16.24,16.30,4.93,5.2,.80,1.27,'taupe',r=.02)
    bx(17.4,19.7,6.1,6.95,0,.014,'rug',drop='b')
    lathe(22.35,1.0,0,[(0,0),(.24,0),(.30,.1),(.31,.40),(.28,.41),(.26,.36),(0,.36)],'pot',32); disc(22.35,1.0,.365,.26,'soil',28)
    for x in(17.0,19.2,21.4): down(x,.45,H,14)
    down(22.0,5.3,H+.22,30); down(22.0,7.3,H+.22,30); down(19.4,4.6,H+.22,22); down(17.4,4.6,H+.22,16)
    LAMPS.append(('A',(22.95,6.3,.30),(3.2,.05),14,'l',0))
# ───────────────────────── 로비
def lobby():
    H=4.4; Y1=20.6
    bx(-7,7,11.4,Y1,-.05,0,'lfloor',drop='blrnf',uv=dict(scale=(3.2,1.6),off=(1.6,0))); wall('y',Y1,Y1+.2,-7.2,7.2,0,H+.5,'plaster')
    for x in(-7.1,7.1): wall('x',x-.1,x+.1,11.4,Y1,0,H+.5,'plaster',holes=[(12.2,19.4,0,H-.3)]); glazing('x',x,12.2,19.4,0,H-.3,1.8)
    ceiling(-7,7,11.4,Y1,H,drop=.30,wd=.95)
    # 뒷벽: 떠 있는 듯한 세라믹 벽과 빛 테두리
    s=1.6; 
    for i in range(6):
        for z0,z1 in((.12,3.32),(3.32,4.28)):
            o=bx(-4.8+i*s,-4.8+(i+1)*s,Y1-.22,Y1-.16,z0,z1,'lwall'); L=o.data.uv_layers['uv'].data
            for p in o.data.polygons:
                for li in p.loop_indices: c=o.data.vertices[o.data.loops[li].vertex_index].co; L[li].uv=((c.z-.12)/3.2,c.x/1.6)
    bx(-4.72,4.72,Y1-.16,Y1-.02,.2,4.2,'char',drop='f')
    for a in((-4.86,-4.82,.12,4.28),(4.82,4.86,.12,4.28)): bx(a[0],a[1],Y1-.13,Y1-.10,a[2],a[3],'glow')
    LAMPS.append(('A',(-4.92,Y1-.12,2.2),(4.1,.05),110,'l',0)); LAMPS.append(('A',(4.92,Y1-.12,2.2),(4.1,.05),110,'r',0)); area(0,Y1-.12,4.34,9.4,.05,80,'u')
    for x in(-3.6,-1.8,0,1.8,3.6): spot(x,Y1-1.5,4.35,x,Y1-.2,2.1,80,44); disc(x,Y1-1.25,4.398,.04,'glow',12)
    # 이름
    cu=bpy.data.curves.new('sign','FONT'); cu.font=bpy.data.fonts.load(HERE+'/cg.ttf'); cu.body='EUNSUNG'; cu.size=.62; cu.space_character=1.18; cu.extrude=.018; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.resolution_u=3
    t=bpy.data.objects.new('sign',cu); bpy.context.scene.collection.objects.link(t); t.location=(0,Y1-.26,2.62); t.rotation_euler=(math.pi/2,0,0); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(t.matrix_world); bpy.data.objects.remove(t); bm=bmesh.new(); bm.from_mesh(me); boxuv(bm); fin('sign',bm,'sign',False)
    # 리셉션 데스크 5.2 m
    waterfall(-2.6,2.6,17.35,18.15,1.10,.05,'desk',front=True,sides=True,z0=.0,uoff=.2,voff=.6); bx(-2.5,2.5,17.55,18.1,.0,.78,'wood',drop='b'); bx(-2.55,2.55,17.31,17.34,.03,.05,'glow') if 0 else None
    bx(-2.55,2.55,18.15,18.75,.72,.76,'wood',bevel=.003); [bx(x-.03,x+.03,18.2,18.7,0,.72,'char') for x in(-2.5,2.5)]
    vase(1.7,17.75,1.10,1.5,'white',0); branch(1.7,17.75,1.52,31,1.0,11); books(-1.6,17.75,1.10,8,2,5); bx(-.55,-.05,17.86,17.88,1.12,1.42,'black',bevel=.003); bx(-.33,-.27,17.86,17.9,1.10,1.14,'char')
    # 기둥
    for x in(-4.75,4.75):
        for y in(13.9,17.3): bx(x-.35,x+.35,y-.35,y+.35,0,H,'col',drop='tb',uv=dict(scale=(1.6,3.2),swap=False,off=(.35-x,0))); bx(x-.42,x+.42,y-.42,y+.42,0,.10,'bronze',bevel=.004); [spot(x+dx*.62,y+dy*.62,4.36,x+dx*.36,y+dy*.36,1.2,22,50) for dx,dy in((1,0),(-1,0),(0,-1),(0,1))]
    # 천장에서 쏟아지는 유리관 조명
    r=random.Random(9)
    for i in range(46):
        a=i*2.39996; q=1.75*math.sqrt((i+.5)/46); x,y=q*math.cos(a),15.0+q*math.sin(a)*.8; z=2.55+.55*(q/1.75)**1.5+r.uniform(-.12,.28); h=r.uniform(.34,.62); cyl(x,y,z,z+h,.016,'glow',8); cyl(x,y,z+h,z+h+.05,.019,'bronze',8); cyl(x,y,z+h+.05,4.7,.0018,'char',3,cap=False)
    cyl(0,15.0,4.66,4.70,1.95,'bronze',64)
    for k in range(9): a=k*.698; pt(1.1*math.cos(a),15+.9*math.sin(a),2.95,34,.12)
    # 세라믹 원장 전시 벽: 일곱 장을 걸고 하나씩 비춘다
    for i,c in enumerate(('WM105','WM101','ST107','CC102','ST104','ST112','CM104')):
        x=-6.35+i*1.56; o=bx(x,x+1.25,11.46,11.50,.35,3.55,'sl'+c); L=o.data.uv_layers['uv'].data
        for p in o.data.polygons:
            for li in p.loop_indices: q=o.data.vertices[o.data.loops[li].vertex_index].co; L[li].uv=((q.z-.35)/3.2,(x+1.25-q.x)/1.6+.1)
        bx(x+.05,x+1.2,11.41,11.46,.45,3.45,'char',drop='n'); spot(x+.62,12.75,4.36,x+.62,11.5,1.9,46,46); disc(x+.62,12.55,4.398,.036,'glow',12); bx(x+.30,x+.95,11.41,11.42,.16,.24,'bronze')
    # 라운지
    for s in(-1,1):
        bx(s*2.55,s*6.5,12.3,16.6,0,.016,'rug',drop='b')
        with at(s*5.85,15.6 if s<0 else 15.6,0,-90 if s>0 else 90): sofa(2.6,.98,'fabric',seats=3,pil=('taupe','linen'),seed=5+s)
        with at(s*3.45,15.05,0,(80 if s>0 else -80)): armchair('taupe')
        with at(s*3.45,16.1,0,(100 if s>0 else -100)): armchair('taupe')
        cyl(s*4.55,15.62,.016,.05,.34,'bronze',32); cyl(s*4.55,15.62,.05,.36,.07,'bronze',16); cyl(s*4.55,15.62,.36,.395,.52,'ltab',48); vase(s*4.45,15.55,.395,.8,'white',2 if s>0 else 0)
        lathe(s*6.2,12.5,0,[(0,0),(.34,0),(.42,.12),(.44,.55),(.40,.56),(.38,.5),(0,.5)],'pot',36); disc(s*6.2,12.5,.505,.38,'soil',28)
    for x in(-6.4,6.4):
        for y in(13.0,15.2,17.4,19.6): down(x,y,H,26)
# ───────────────────────── 바깥
def outside():
    bx(-21,25,-3.4,-.0,-.12,-.02,'terr',drop='b',uv=dict(scale=(3.2,1.6),off=(1.6,.2)))
    for a,b in((23.2,25.0),(-21.0,-19.2)): bx(a,b,-.02,8.2 if a>0 else 9.2,-.12,-.02,'terr',drop='b',uv=dict(scale=(3.2,1.6),off=(1.6,.2)))
    # 수영장
    px0,px1,py0,py1=-7.0,7.0,-11.4,-4.2
    bx(px0-.45,px1+.45,py1,-3.4,-.12,-.02,'terr',drop='b'); bx(px0-.45,px0,py0,py1,-.12,-.02,'terr',drop='b'); bx(px1,px1+.45,py0,py1,-.12,-.02,'terr',drop='b')
    bx(px0,px1,py0,py1,-.075,-.07,'water',drop='blrnf'); bx(px0-.45,px1+.45,py0-.28,py0,-.9,-.075,'terr',drop='b')
    for a in((-27,px0-.45,-14.5,-3.72),(px1+.45,31,-14.5,-3.72),(-27,-21,-3.4,9.2),(25,31,-3.4,8.2)): bx(*a,-.10,-.04,'lawn',drop='b')
    for a in((-27,px0-.45,-3.72,-3.4),(px1+.45,31,-3.72,-3.4)): bx(*a,-.10,-.05,'gravel',drop='b')
    # 잔디 끝부터 바다 쪽으로 떨어지는 언덕
    for x0,x1,y0,z0 in((-70,px0-.45,-14.5,-.06),(px0-.45,px1+.45,py0-.28,-.75),(px1+.45,70,-14.5,-.06)):
        bm=bmesh.new(); n=10; L=[[bm.verts.new((x,y0-26*(j/n)**1.0,z0-20*(j/n)**1.35)) for x in(x0,x1)] for j in range(n+1)]
        for p,q in zip(L,L[1:]): bm.faces.new((p[0],q[0],q[1],p[1]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); [bmesh.ops.reverse_faces(bm,faces=[f]) for f in bm.faces[:] if f.normal.z<0]; boxuv(bm); fin('hill',bm,'hill',False)
    # 뒤뜰: 자갈 마당과 낮은 담
    for s in(-1,1):
        a,b=(-13.6,-7.2) if s<0 else (7.2,13.6); y=9.2 if s<0 else 8.2; bx(a,b,y,21,-.10,-.03,'gravel',drop='b'); c=a if s<0 else b
        bx(min(c,c+s*.25),max(c,c+s*.25),y,21,-.1,2.5,'terr'); bx(a,b,20.8,21,-.1,2.5,'terr')
        for k in range(5): bx(a+.9,b-.6,11.6+k*1.6,12.6+k*1.6,-.04,.0,'terr',bevel=.003) if 0 else None
    for x in(-4.6,-2.9): 
        with at(x+9.0+2.4,-2.2,0,0): bx(-.35,.35,-.95,.95,.18,.24,'wood',bevel=.01); soft(-.34,.34,-.95,.55,.24,.33,'linen',r=.035); soft(-.34,.34,.45,1.0,.30,.39,'linen',r=.035,tilt=('X',34)); [bx(sx*.28-.02,sx*.28+.02,sy*.8-.02,sy*.8+.02,0,.18,'bronze') for sx in(-1,1) for sy in(-1,1)]
    for x in(-9.6,9.8): bx(x-.85,x+.85,-3.1,-1.5,-.02,.42,'terr',bevel=.004); bx(x-.78,x+.78,-3.03,-1.57,.36,.424,'soil',drop='b')
TREES=[(-6.0,9.75,.56,.92,0),(-9.6,-2.3,.40,1.25,1),(9.8,-2.3,.40,1.2,2),(-18.3,5.6,.38,.52,3),(22.35,1.0,.36,.50,4),(-10.6,13.6,-.03,1.35,5),(10.6,14.2,-.03,1.35,6),(-10.2,18.2,-.03,1.15,7),(10.2,18.4,-.03,1.2,8),(-15.5,-7.0,-.04,1.45,9),(15.5,-7.4,-.04,1.4,10),(-6.2,12.5,.5,.7,11),(6.2,12.5,.5,.7,12)]
def tree_preview():
    t=np.load(HALL+'/tree.npz')
    for m,c in(('bark',(.24,.20,.16)),('leaf',(.20,.25,.13))): mat(m,c,rough=.7)
    me=bpy.data.meshes.new('tb'); me.from_pydata(t['bv'].tolist(),[],t['bf'].tolist()); me.materials.append(MATS['bark']); L=t['L']; vs=[];fs=[]
    for r in L[::2]:
        p=Vector(r[:3]); D=Vector(r[3:6]).normalized(); N=Vector(r[6:9]); S=D.cross(N).normalized(); l=r[9]*1.35; k=len(vs); vs+=[tuple(p),tuple(p+D*l*.5+S*l*.16),tuple(p+D*l),tuple(p+D*l*.5-S*l*.16)]; fs.append((k,k+1,k+2,k+3))
    ml=bpy.data.meshes.new('tl'); ml.from_pydata(vs,[],fs); ml.materials.append(MATS['leaf'])
    for x,y,z,s,k in TREES:
        for q in(me,ml): o=bpy.data.objects.new('tree',q); o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler=(0,0,k*1.1); bpy.context.scene.collection.objects.link(o)
def house(): living(); kitchen(); bedroom(); bath(); lobby(); outside()
def lights(sky=1.,sun=1.,lamp=0.):
    sc=bpy.context.scene
    if sun:
        l=bpy.data.lights.new('sun','SUN'); l.energy=sun*40; l.angle=math.radians(.6); l.color=(1,.90,.77); o=bpy.data.objects.new('sun',l); o.rotation_euler=SUN.to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
    if lamp:
        rot={'d':(0,0,0),'u':(math.pi,0,0),'n':(-math.pi/2,0,0),'l':(math.pi/2,0,math.pi/2),'r':(math.pi/2,0,-math.pi/2)}
        for k,p,a,e,b,w in LAMPS:
            l=bpy.data.lights.new('lp',{'S':'SPOT','A':'AREA','P':'POINT'}[k]); l.energy=e*lamp; l.color=(1,.80,.58)
            o=bpy.data.objects.new('lp',l); o.location=p; sc.collection.objects.link(o)
            if k=='S': l.spot_size=math.radians(b); l.spot_blend=.85; l.shadow_soft_size=w; o.rotation_euler=(Vector(a)-Vector(p)).to_track_quat('-Z','Y').to_euler()
            elif k=='A':
                l.shape='RECTANGLE'; l.size,l.size_y=a; o.rotation_euler=rot[b]
                if b in 'lr': l.size,l.size_y=a[1],a[0]
                if w: l.color=(1,.50,.20)
            else: l.shadow_soft_size=a
            o.visible_camera=False
    if sky:   # 창마다 하늘빛이 들어오는 문을 알려 주어 잡티를 줄인다
        for ax,p,a0,a1,z0,z1 in PORTALS:
            l=bpy.data.lights.new('portal','AREA'); l.shape='RECTANGLE'; l.size,l.size_y=a1-a0,z1-z0; l.cycles.is_portal=True; o=bpy.data.objects.new('portal',l); sc.collection.objects.link(o)
            if ax=='y': o.location=((a0+a1)/2,p-.12,(z0+z1)/2); o.rotation_euler=(math.pi/2,0,math.pi)     # 안쪽(+y)을 본다
            else: s=1 if (p<-15 or (p<0 and p>-8)) else -1; o.location=(p-s*.12,(a0+a1)/2,(z0+z1)/2); o.rotation_euler=(math.pi/2,0,s*-math.pi/2 if False else (math.pi/2+math.pi if s>0 else math.pi/2))
    w=bpy.data.worlds.new('w'); sc.world=w; nt=w.node_tree; bg=next(n for n in nt.nodes if n.type=='BACKGROUND')
    if os.path.exists(HERE+'/tx/sky_day.hdr'): e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(HERE+'/tx/sky_day.hdr',check_existing=True); nt.links.new(e.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=sky
    else: bg.inputs[0].default_value=(.8,.88,1,1); bg.inputs[1].default_value=sky*4.6
VIEW=dict(sofaC=(-4.9,1.7,1.35,30,-14,60),chairC=(-10.9,3.9,1.35,-118,-18,58),bedC=(14.2,3.9,1.5,-42,-14,60),armC=(1.2,6.9,1.3,100,-16,55),  # 이름: (x,y,z, 바라보는 방향도(0=+y, 90=+x), 위아래, 가로 화각)
    living=(-5.6,1.1,1.6,35,4,82),living2=(2.8,1.0,1.6,-12,6,80),livingS=(3.6,9.6,1.6,200,4,84),kitchen=(-7.8,1.0,1.6,-58,-3,80),kitchen2=(-17.8,3.9,1.6,75,-4,80),dining=(-9.0,4.3,1.6,-112,-6,78),
    bed=(8.6,1.0,1.55,40,-3,80),bed2=(14.9,6.6,1.55,222,-3,80),bath=(16.9,1.6,1.55,40,-3,82),bath2=(21.6,6.8,1.55,222,-6,82),lobby=(0,12.2,1.6,0,3,84),lobby2=(-1.5,16.9,1.6,186,2,84),lobbyE=(6.0,11.9,1.6,-38,3,84),pool=(-6,-9.5,2.2,24,4,78),enf=(-18.4,1.3,1.6,88,0,70))
def render(name,spp=48,res=(1200,750),exp=-1.6):
    sc=bpy.context.scene; x,y,z,yaw,pitch,hf=VIEW[name]; c=bpy.data.cameras.new('c'); c.angle=math.radians(hf); c.clip_start=.05; o=bpy.data.objects.new('c',c); o.location=(x,y,z); o.rotation_euler=(math.radians(90+pitch),0,math.radians(-yaw)); sc.collection.objects.link(o); sc.camera=o
    sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=spp; cy.use_denoising=True; cy.max_bounces=7; cy.sample_clamp_indirect=6; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.05; sc.render.resolution_x,sc.render.resolution_y=res; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Base Contrast'; sc.view_settings.exposure=exp; sc.render.use_persistent_data=True
    sc.render.image_settings.file_format='PNG'; return sc
if __name__=='__main__':
    a=sys.argv[1:]; views=a[0].split(','); spp=int(a[1]) if len(a)>1 else 40; night='night' in a; tag=a[a.index('tag')+1] if 'tag' in a else ''
    import time; t0=time.time(); reset(); materials(); house(); print('build %.1fs'%(time.time()-t0),len(bpy.data.objects),sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'),'lamps',len(LAMPS)); tree_preview()
    for o in bpy.data.objects:
        if o.type=='MESH' and o.data.materials and o.data.materials[0]==MATS['pane']: o.hide_render=True
    if night: lights(.012,0,1.)
    else: lights(1,1,.35)
    for v in views:
        sc=render(v,spp,(800,500) if 'sm' in a else (1200,750),.35 if night else -1.75); sc.render.filepath=HERE+f'/out/{v}{"_n" if night else ""}{tag}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print(v,'%.0fs'%(time.time()-t))

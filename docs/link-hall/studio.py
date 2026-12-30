# 은성 링크 페이지 — 360° 돌려 보기 전용 방(주방). 아일랜드 자리와 바닥 줄눈은 석재 홀(build.py)과 똑같고 둘레만 다르다
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(os.path.dirname(HERE)); sys.path[:0]=[HERE+'/house',HERE]
# 블렌더 좌표(x 오른쪽, y 안쪽, z 위), 단위 m. 미리보기: python studio.py a,b,c 40
import sys,math,time;
import bpy,bmesh
from mathutils import Vector
import build as B, build_house as H
from kit import at,bx,cyl,lathe,tube,curtain,wall,mat,MATS,UVM,uvl
F0=.30; ZC=3.65; XL,XR,YF,YB=-6.4,6.2,1.4,14.3                 # 바닥, 천장, 왼쪽 통창, 오른쪽 벽, 앞쪽 통창, 뒷벽
SUN=Vector((.80,.42,-.50)).normalized()
CY0,CZ=6.75,3.05                                                 # 나무 천장이 시작되는 자리와 높이
def clear(names):
    for o in list(bpy.data.objects):
        if o.name.split('.')[0] in names or (o.type=='MESH' and o.data.materials and o.data.materials[0].name in names): bpy.data.objects.remove(o)
def materials():
    B.materials(); H.materials()
    mat('swall',tex=B.SR+'CC101.webp',rough=.55); mat('ctop',tex=B.SR+'CC102.webp',rough=.36); mat('slat',(.40,.275,.165),rough=.6); UVM['slat']=dict(scale=(3.2,1.6),swap=True); mat('cab',tex=ROOT+'/scandi/link/hall/OAK.webp',rough=.5); UVM['cab']=dict(scale=(3.2,1.6),swap=True)
    mat('terr',tex=B.SR+'CC102.webp',rough=.5); mat('dtop',tex=B.SR+'WM101.webp',rough=.36); mat('pool',(.07,.12,.125),rough=.1)
XC=3.3; YC=YB-.64; GR=5.0                                       # 나무 띠의 반너비, 뒤쪽 붙박이장 앞면, 오른쪽 통창이 끝나는 곳
def room():
    fuv=dict(scale=(3.2,1.6),off=(.9,.2))
    bx(XL,XR,YF,YB,F0-.1,F0,'floor',drop='blrnf',uv=fuv)          # 바닥: 홀의 단 위 바닥과 같은 줄눈
    # 바깥: 테라스 → 호수로 이어지는 수공간
    T=2.6; z=F0-.02
    bx(XL-T,XL-.05,YF-T,YB+3,z-.1,z,'terr',drop='bnf',uv=fuv); bx(XL-.05,XR+T,YF-T,YF-.05,z-.1,z,'terr',drop='bl',uv=fuv); bx(XR+.05,XR+T,YF-.05,YB,z-.1,z,'terr',drop='blnf',uv=fuv)
    bx(-22,XL-T,-14,YB+8,z-.2,z-.12,'pool',drop='bnlrf'); bx(XL-T,XR+16,-14,YF-T,z-.2,z-.12,'pool',drop='bnlrf'); bx(XR+T,XR+16,YF-T,YB+8,z-.2,z-.12,'pool',drop='bnlrf')
    # 통창 세 면. 모서리에서 만난다
    H.glazing('x',XL,YF,YB,F0,ZC,1.62); H.glazing('y',YF,XL,XR,F0,ZC,1.58); H.glazing('x',XR,YF,GR,F0,ZC,1.8); clear(['pane'])
    # 뒷벽: 가운데는 붙박이장, 양옆은 무늬가 잔잔한 원장
    for x0,x1 in((XL,-XC),(XC,XR)): bx(x0,x1,YB,YB+.1,F0+.06,ZC+.2,'swall',drop='tblrf',uv=dict(scale=(3.2,1.6),off=(0,-F0),swap=False)); bx(x0,x1,YB+.02,YB+.12,F0,F0+.07,'char',drop='brlf')
    # 천장과 가장자리로 새는 빛
    bx(XL,XR,YF,YB-.16,ZC,ZC+.2,'plaster',drop='tlrnf'); bx(XL,XR,YB-.18,YB-.16,ZC,ZC+.2,'plaster',drop='tlrn'); bx(XL,XR,YB-.17,YB+.1,ZC+.18,ZC+.2,'plaster',drop='tlrnf')
    for x in((XL-XC)/2,(XR+XC)/2): H.area(x,YB-.07,ZC+.15,2.9,.06,26,'d')
    for x,y in((-4.9,4.0),(-4.9,8.0),(-4.9,11.6),(4.7,3.4),(4.7,7.0),(4.7,11.6),(-1.4,3.6),(1.8,3.6)): cyl(x,y,ZC-.004,ZC+.01,.036,'glow',seg=24); cyl(x,y,ZC-.006,ZC+.008,.046,'white',seg=24,cap=False); H.LAMPS.append(('S',(x,y,ZC-.03),(x,y,0),30,70,.05))
def ribbon():
    """아일랜드 위를 덮고 뒷벽으로 내려오는 나무 띠: 천장 루버 + 붙박이장 + 조명 든 선반"""
    g=.0025; e=.05
    bx(-XC,XC,CY0,YC,CZ,CZ+.10,'slat',drop='tlrnf')
    for a in((-XC-e,XC+e,CY0-e,CY0),(-XC-e,-XC,CY0,YC),(XC,XC+e,CY0,YC)): bx(*a,CZ-.035,CZ+.10,'cab',bevel=.002,uv=dict(scale=(3.2,1.6),off=(.3,.2)))
    for x,y,sx,sy in((0,CY0+.16,6.2,.05),(-XC+.16,10.1,.05,6.4),(XC-.16,10.1,.05,6.4)): H.area(x,y,CZ+.115,sx,sy,max(sx,sy)*20,'u')
    H.area(0,10.15,CZ+.12,5.7,6.2,230,'u')                          # 나무 천장 위쪽도 고르게 밝힌다(가운데만 어두우면 얼룩져 보인다)
    bx(-1.23,1.23,9.132,9.168,CZ-.004,CZ+.02,'glow',drop='t')     # 아일랜드 바로 위 긴 조명
    NB,NT=F0+.90,F0+2.10; NX=1.86
    bx(-XC,XC,YC+.05,YB,F0,F0+.08,'char',drop='bf')
    for x0,x1,z0,z1 in((-XC,-NX,F0+.06,CZ+.1),(NX,XC,F0+.06,CZ+.1),(-NX,NX,F0+.06,NB-.04),(-NX,NX,NT+.02,CZ+.1)): bx(x0,x1,YC+.026,YC+.04,z0,z1,'char',drop='tbflr')
    for x in(-1,1): bx(x*XC,x*(XC+.022),YC-.002,YB,F0,CZ+.10,'cab',drop='bf')
    def doors(a,b,z0,z1,n,s):
        st=(b-a)/n
        for i in range(n): bx(a+st*i+g,a+st*(i+1)-g,YC,YC+.022,z0+g,z1-g,'cab',bevel=.0015,drop='f',uv=dict(scale=(3.2,1.6),swap=True,off=((i+s)*.37,(i+s)*.61)))
    doors(-XC,-NX,F0+.08,CZ-.008,2,1); doors(NX,XC,F0+.08,CZ-.008,2,5); doors(-NX,NX,NT+.02,CZ-.008,4,9); doors(-NX,NX,F0+.08,F0+.47,4,14); doors(-NX,NX,F0+.47,NB-.045,4,19)
    bx(-NX,NX,YC-.002,YB-.10,NB-.04,NB,'ctop',bevel=.002,drop='f'); bx(-NX,NX,YB-.11,YB-.10,NB,NT,'ctop',drop='ftblr',uv=dict(scale=(3.2,1.6),off=(.4,.2)))
    for x in(-1,1): bx(x*NX,x*(NX+.02),YC,YB-.1,NB,NT+.02,'cab',drop='fbt')
    bx(-NX,NX,YC,YB-.1,NT,NT+.02,'cab',drop='tlrf'); zs=NB+.66; bx(-NX,NX,YB-.36,YB-.11,zs,zs+.03,'cab',bevel=.002,drop='flr',uv=dict(scale=(3.2,1.6)))
    bx(-NX+.02,NX-.02,YB-.128,YB-.118,zs-.006,zs,'glow',drop='t'); H.area(0,YB-.16,zs-.012,3.6,.05,34,'d'); bx(-NX+.02,NX-.02,YB-.128,YB-.118,NT-.006,NT,'glow',drop='t'); H.area(0,YB-.17,NT-.012,3.6,.05,34,'d')
    y=YB-.33
    with at(-1.42,y,NB): H.vase(0,0,0,.95,'white')
    with at(-1.08,YB-.22,NB,rot=90): bx(-.012,.012,-.16,.16,0,.42,'oak',bevel=.004)
    with at(-.92,YB-.27,NB,rot=90): bx(-.011,.011,-.11,.11,0,.31,'cab',bevel=.004)
    lathe(1.12,y,NB,[(0,0),(.075,0),(.085,.01),(.15,.055),(.178,.105),(.172,.105),(.142,.06),(.07,.02),(0,.016)],'pot',72)
    for x,r,h in((1.44,.055,.20),(1.58,.05,.15)): lathe(x,YB-.27,NB,[(0,0),(r,0),(r+.003,.004),(r+.003,h-.02),(r-.004,h),(0,h)],'white',40); cyl(x,YB-.27,NB+h,NB+h+.018,r+.002,'oak',seg=36)
    with at(1.30,YB-.24,zs+.031,rot=0): H.books(0,0,0,4,3)
    for x,r,h in((-1.45,.042,.11),(-1.33,.042,.11),(-1.21,.042,.11),(-1.09,.042,.11)): lathe(x,YB-.24,zs+.031,[(0,0),(r*.7,0),(r*.86,.006),(r,h),(r*.93,h),(r*.80,.012),(0,.010)],'white',36)
    with at(.10,YB-.24,zs+.031,sc=.75): H.vase(0,0,0,.8,'pot')
def side():
    """슬랩이 있던 오른쪽 벽: 조명 든 긴 선반 + 떠 있는 낮은 원목 장"""
    a,b=6.35,11.95; z0,z1=F0+1.16,F0+1.78; g=.0025
    wall('x',XR,XR+.34,GR,YB+.1,F0,ZC+.2,'swall',holes=[(a,b,z0,z1)]); bx(XR-.0,XR+.02,GR+.0,YB,F0-.0,F0+.0601,'char',drop='brnf')
    bx(XR+.30,XR+.32,a,b,z0,z1,'cab',drop='rtbnf',uv=dict(scale=(3.2,1.6))); e=.022
    for p in((a,b,z0-.001,z0+e),(a,b,z1-e,z1+.001)): bx(XR-.004,XR+.31,*p,'cab',drop='rnf',uv=dict(scale=(3.2,1.6)))
    for p in((a-.001,a+e),(b-e,b+.001)): bx(XR-.004,XR+.31,*p,z0,z1,'cab',drop='rtb')
    bx(XR+.285,XR+.295,a+.03,b-.03,z1-e-.006,z1-e,'glow',drop='t'); H.area(XR+.25,(a+b)/2,z1-e-.012,.05,b-a-.1,62,'d')
    d=.46; c0,c1=F0+.24,F0+.66; bx(XR-d+.03,XR,a+.0,b-.0,c0,c1,'char',drop='rtb'); n=5; st=(b-a)/n
    bx(XR-d+.03,XR,a+.01,b-.01,c0,c0+.01,'cab',drop='rt')
    for i in range(n): bx(XR-d,XR-d+.022,a+st*i+g,a+st*(i+1)-g,c0,c1-.002,'cab',bevel=.0015,drop='r',uv=dict(scale=(3.2,1.6),swap=False,off=(i*.0,.31)))
    bx(XR-d-.004,XR,a-.004,b+.004,c1,c1+.02,'ctop',bevel=.002,drop='r'); H.area(XR-.16,(a+b)/2,c0-.01,.05,b-a-.3,26,'d')
    zz=z0+e
    with at(XR+.15,7.0,zz,sc=.86): H.vase(0,0,0,.72,'white')
    lathe(XR+.15,7.42,zz,[(0,0),(.075,0),(.085,.01),(.13,.045),(.142,.075),(.136,.075),(.12,.048),(.07,.02),(0,.016)],'pot',64)
    with at(XR+.15,8.55,zz,rot=90): H.books(0,0,0,5,3)
    lathe(XR+.15,9.55,zz,[(0,0),(.05,0),(.062,.01),(.098,.09),(.10,.15),(.07,.235),(.034,.27),(.034,.33),(.040,.345),(.034,.345),(.028,.33),(0,.32)],'pot',64)
    lathe(XR+.15,9.86,zz,[(0,0),(.04,0),(.050,.01),(.070,.06),(.062,.12),(.030,.16),(.030,.20),(.024,.20),(0,.18)],'white',56)
    for y,r,h in((10.75,.042,.12),(10.87,.042,.12),(10.99,.042,.12)): lathe(XR+.15,y,zz,[(0,0),(r*.7,0),(r*.86,.006),(r,h),(r*.93,h),(r*.80,.012),(0,.010)],'white',36)
    with at(XR+.15,11.5,zz,sc=.8): H.vase(0,0,0,.72,'pot')
    with at(XR-.22,7.15,c1+.02): H.vase(0,0,0,1.25,'pot')
    with at(XR-.24,10.9,c1+.02,rot=84): H.books(0,0,0,3,11)
def lounge():
    bx(-6.0,-1.95,2.15,5.35,F0,F0+.014,'rug',bevel=.004,drop='b')
    with at(-5.05,3.75,F0+.012,rot=90): H.sofa(2.7,1.0,'fabric',seed=4,blanket='sage')
    with at(-2.75,4.55,F0+.012,rot=-112): H.armchair('leather')
    with at(-2.75,2.95,F0+.012,rot=-68): H.armchair('leather')
    lathe(-3.85,3.75,F0+.014,[(0,0),(.17,0),(.18,.01),(.17,.30),(.16,.31),(0,.31)],'char',56); lathe(-3.85,3.75,F0+.324,[(0,0),(.50,0),(.505,.004),(.505,.020),(.50,.024),(0,.024)],'dtop',72)
    with at(-3.95,3.65,F0+.348): H.vase(0,0,0,.62,'white')
    with at(-3.66,3.90,F0+.348,rot=24): H.books(0,0,0,2,8)
TREE=(-5.12,12.95)                                               # 화분 자리: 뒤 왼쪽 구석(나무 천장을 비켜 창가로, 카메라가 도는 길 밖)
def greens():
    TX,TY=TREE; k=.86; B.lathe('pot',TX,TY,F0,[(r*k,z*k) for r,z in[(.0,0),(.34,0),(.40,.03),(.47,.28),(.48,.50),(.465,.56),(.44,.56),(.43,.48)]],'ceramic',seg=72)
    bm=bmesh.new(); bmesh.ops.create_circle(bm,cap_ends=True,segments=40,radius=.435*k)
    for v in bm.verts: v.co+=Vector((TX,TY,F0+.48*k))
    B.boxuv(bm); B.obj_from_bm('soil',bm,'soil')
def drapes():
    for a,b in((12.15,14.05),(1.62,2.55)): curtain(a,b,XL+.17,F0+.012,ZC-.004,'curtain',amp=.045,wl=.15,axis='y',seed=int(a*7))
    curtain(4.55,6.0,YF+.17,F0+.012,ZC-.004,'curtain',amp=.045,wl=.15,axis='x',seed=5)
def island():
    B.island(); clear(['bowl'])
    p=[(0,0),(.066,0),(.074,.003),(.082,.010)]+[(.082+.103*math.sin(t*math.pi/2*.94),.010+.092*(1-math.cos(t*math.pi/2*.98))) for t in[i/12 for i in range(1,13)]]; r,h=p[-1]; p+=[(r-.0015,h+.0025),(r-.005,h+.002)]+[(q[0]-.006,q[1]+.004) for q in p[-2:3:-1]]+[(.06,.0135),(0,.0125)]
    B.lathe('bowl',.02,8.88,B.IZ,p,'ceramic',seg=120)
def studio(): room(); ribbon(); side(); lounge(); greens(); drapes(); island()
def lights(sky=1.,sun=1.,lamp=0.): H.SUN=SUN; H.lights(sky,sun,lamp)
def orb(az,el,d,hf=62,res=(960,600),t=(0,9.15,.95)):
    a,e=math.radians(az),math.radians(el); B.cam(t[0]+math.sin(a)*math.cos(e)*d,t[1]-math.cos(a)*math.cos(e)*d,t[2]+math.sin(e)*d,yaw=-az,hfov=hf,res=res,pitch=-el)
VIEW=dict(z=(27,13,7.2,72),a=(27,13,5.4),b=(180,9,4.7,74),c=(160,7,4.7),d=(270,10,5.8,74),e=(90,10,5.6,74),f=(215,8,5.0,74),g=(320,10,6.6,74))
if __name__=='__main__':
    H.reset(); materials(); studio(); lights(1.,1.,1.)
    for n in (sys.argv[1] if len(sys.argv)>1 else 'b').split(','):
        t=time.time(); orb(*VIEW[n],res=tuple(int(v) for v in sys.argv[3].split('x')) if len(sys.argv)>3 else (960,600)); spp=int(sys.argv[2]) if len(sys.argv)>2 else 32; B.render(HERE+f'/out/st_{n}.png',spp,-1.7); print(n,'%.0fs'%(time.time()-t))

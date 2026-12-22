# 형상 · 빛 지도 · 나무 · 잎 그림자 · 돌 사진을 웹용으로 묶는다
import numpy as np, json, struct, sys, os
from PIL import Image, ImageFilter
D=sys.argv[1] if len(sys.argv)>1 else 'bake'; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../scandi/link/hall/')
def write(path,meta,bufs):
    off=0; parts=[]; meta['b']={}
    for k,a in bufs.items():
        a=np.ascontiguousarray(a); pad=(-off)%4; off+=pad; parts.append(b'\0'*pad); meta['b'][k]=[off,int(a.size),{'float32':'f','uint16':'H','int16':'h','int8':'b','uint8':'B','uint32':'I'}[a.dtype.name]]; b=a.tobytes(); parts.append(b); off+=len(b)
    j=json.dumps(meta,separators=(',',':')).encode(); j+=b' '*((-(len(j)+4))%4)
    open(path,'wb').write(struct.pack('<I',len(j))+j+b''.join(parts)); print(path,os.path.getsize(path)//1024,'KB')
s=np.load(D+'/static.npz'); nv=len(s['p']); assert nv<65536
P=s['p'].copy(); NR=s['n'].copy(); U1=s['u1'].copy(); I3=s['idx'].reshape(-1,3); GR={n:(a//3,(a+c)//3) for n,a,c in json.loads(str(s['groups']))}
# ── 아주 작은 면 손질: 싱크볼 모서리 · 손잡이처럼 빛 지도에서 점 하나도 못 받은 면은 검게 구워진다. 바로 옆 면의 빛을 쓰게 한다
_L=(np.load(D+'/sky_cl.npy').astype(np.float32)+np.load(D+'/sun_cl.npy').astype(np.float32)).mean(2)
def lum(T): j=np.clip((U1[T].mean(1)*_L.shape[0]).astype(int),0,_L.shape[0]-1); return _L[j[:,1],j[:,0]]
def borrow(name,box,q=.5,dark=.35):
    T=I3[slice(*GR[name])]; C=P[T].mean(1); w=np.all((C>=np.array(box[0]))&(C<=np.array(box[1])),axis=1); T=T[w]; l=lum(T); ok=T[l>=dark]; bad=T[l<dark]
    if len(ok) and len(bad): lo=lum(ok); U1[np.unique(T)]=U1[ok[np.argsort(lo)[int(len(ok)*q)]]].mean(0)
    print('borrow',name,len(bad),'/',len(T))
# 싱크볼 구멍의 모서리: ㄱ 자로 꺾인 것을 18mm 로 비스듬히 펴고 결을 둥글게 준다(build.py 는 고쳐 두었으니 다시 구우면 걸리는 점이 없다)
_iv=np.unique(I3[slice(*GR['isl'])]); _n=0; R18=.018
_T=I3[slice(*GR['isl'])]; _f=np.max([np.linalg.norm(P[_T[:,i]]-P[_T[:,j]],axis=1) for i,j in((0,1),(1,2),(2,0))],axis=0); _big=np.zeros(nv,bool); _big[np.unique(_T[_f>.06])]=True   # 큰 면의 꼭짓점은 빛 자리를 바꾸지 않는다
for sx in(-1,1):
    for sz in(-1,1):
        cx,cz=.74+sx*.38,-9.30+sz*.205; a=(cx-P[_iv,0])*sx; b=(cz-P[_iv,2])*sz; y=P[_iv,1]                       # 모서리에서 안쪽으로 잰 거리
        d1=np.where((a>=-.003)&(a<=R18+.001),b-R18,9); d2=np.where((b>=-.003)&(b<=R18+.001),a-R18,9); near=(np.minimum(abs(d1),abs(d2))<.0032)&(y>1.17)&(np.maximum(a,b)<R18+.0032)&(np.minimum(a,b)>-.0032)&(np.minimum(a,b)<R18-.0005+.004)
        near&=~((a<.0005)&(b>R18+.0005))&~((b<.0005)&(a>R18+.0005)); v=_iv[near]
        if not len(v): continue
        a,b=a[near],b[near]; t=np.where(abs(b-R18)<=abs(a-R18),a/(2*R18),1-b/(2*R18)); t=np.clip(t,0,1); off=np.where(abs(b-R18)<=abs(a-R18),b-R18,a-R18); off=np.clip(off,-.0025,.0025); th=t*np.pi/2; mv=(a>.0005)&(b>.0005)   # 꺾인 점만 두 끝을 잇는 선 위로 옮긴다(양 끝은 그대로)
        na,nb=R18*t+off*.707,R18*(1-t)+off*.707; P[v[mv],0]=(cx-sx*na)[mv]; P[v[mv],2]=(cz-sz*nb)[mv]; wall=(abs(NR[v,1])<.6)&~_big[v]; NR[v[wall]]=np.stack([-sx*np.cos(th),0*th,-sz*np.sin(th)],1)[wall]; _n+=len(v)
        T=I3[slice(*GR['isl'])]; C=P[T].mean(1); fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-12
        lw=T[(abs(abs(C[:,2]+9.30)-.205)<.002)&(abs(C[:,0]-.74)<.3)&(abs(fn[:,2])>.9)&((C[:,2]+9.30)*sz>0)&(C[:,1]>1.17)]; src=U1[lw[np.argmax(lum(lw))]].mean(0) if len(lw) else None
        if src is not None: U1[v[wall]]=src
print('sink corner verts',_n)
# 싱크볼 윗단: 상판 밑에 가려 검게 구워진 끝을 조금 아래 빛으로 당긴다
_T=I3[slice(*GR['steel'])]; _u=U1.copy()
for i,j in((0,1),(1,2),(2,0),(1,0),(2,1),(0,2)):
    v,w=_T[:,i],_T[:,j]; m=(P[v,1]>1.165)&(P[w,1]<1.10)&(np.hypot(P[v,0]-P[w,0],P[v,2]-P[w,2])<.004); _u[v[m]]=U1[v[m]]*.7+U1[w[m]]*.3
print('sink rim',int((_u!=U1).any(1).sum())); U1=_u
borrow('bronze',((.60,1.22,-9.26),(.80,1.70,-8.75)),.4); borrow('bronze',((-1.0,1.05,-9.76),(-.5,1.10,-9.68)),.4); borrow('steel',((.65,.96,-9.40),(.85,1.02,-9.20)),.5)
q=lambda a:np.clip(np.round(a*127),-127,127).astype(np.int8)
nn=np.zeros((nv,4),np.int8); nn[:,:3]=q(NR)
write(OUT+'space.bin',{'g':json.loads(str(s['groups']))},{'p':P.astype(np.float32),'n':nn,'u':s['u0'].astype(np.float32),'l':np.clip(np.round(U1*65535),0,65535).astype(np.uint16),'i':s['idx'].astype(np.uint16)})
t=np.load('tree.npz'); yup=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1)
bv=yup(t['bv']); bn=np.zeros((len(bv),4),np.int8); bn[:,:3]=q(yup(t['bn'])); L=t['L']; n=len(L)
def h3(a): 
    o=np.zeros((len(a),4),np.int16); o[:,:3]=np.round(a/4*32767); return o
lp=h3(yup(L[:,:3])); lp[:,3]=np.round(L[:,9]/.1*32767); ld=np.zeros((n,4),np.int8); ld[:,:3]=q(yup(L[:,3:6])); ld[:,3]=np.round(L[:,10]*127); ln=np.zeros((n,4),np.int8); ln[:,:3]=q(yup(L[:,6:9])); ln[:,3]=np.round(t['occ']*127)
write(OUT+'tree.bin',{},{'p':h3(bv),'n':bn,'i':t['bf'].reshape(-1).astype(np.uint16),'lp':lp,'ld':ld,'ln':ln})
# 빛 지도
R={'sky':6.0,'sun':6.0}
for k in R:
    a=np.load(f'{D}/{k}_cl.npy')[::-1]; e=(np.clip(a/R[k],0,1)**(1/2.2)*255); e=e+np.random.default_rng(1).random(e.shape)-.5
    Image.fromarray(np.clip(np.round(e),0,255).astype(np.uint8)).save(f'{OUT}{k}.webp',quality=90,method=6); print(k,os.path.getsize(f'{OUT}{k}.webp')//1024,'KB')
# 잎 그림자: 나무 잎을 해 방향에서 본 모양
rng=np.random.default_rng(5); S=768; M=5.0; from PIL import ImageDraw
im=Image.new('L',(S,S),255); d=ImageDraw.Draw(im)
def stamp(cx,cy,sc,rot,frac):
    P=t['L']; c,s_=np.cos(rot),np.sin(rot)
    for r in P[rng.random(len(P))<frac]:
        x,y,z=r[0],r[1],r[2]-2.4; dx,dy,dz=r[3:6]; X=(c*x-s_*y)*sc; Y=z*sc; DX=(c*dx-s_*dy); DY=dz; l=r[9]*1.7*sc
        a=np.array([cx+X,cy+Y]); b=a+np.array([DX,DY])*l; m=(a+b)/2; pn=np.array([-DY,DX])*l*.13
        d.polygon([tuple((v[0]*S/M,S-v[1]*S/M)) for v in (a,m+pn,b,m-pn)],fill=0)
    V=t['bv']; F=t['bf'][::1]; 
    for f in F[:: 3]:
        pts=[((cx+(c*V[k][0]-s_*V[k][1])*sc)*S/M,S-(cy+(V[k][2]-2.4)*sc)*S/M) for k in f]; d.polygon(pts,fill=0)
stamp(1.1,3.5,1.25,.4,.75); stamp(2.6,4.0,1.2,2.1,.6); stamp(.6,2.0,1.1,4.0,.5)
im=im.filter(ImageFilter.GaussianBlur(4.2)); g=np.asarray(im).astype(float)/255; e=np.minimum(np.minimum(np.arange(S)[:,None],np.arange(S)[None]),np.minimum(S-1-np.arange(S)[:,None],S-1-np.arange(S)[None]))/40.; w=np.clip(e,0,1); g=1-(1-g)*w
Image.fromarray((g*255).astype(np.uint8)).save(OUT+'gobo.webp',quality=80); print('gobo',os.path.getsize(OUT+'gobo.webp')//1024)
# 잔 무늬용 잡음(방향이 없는 구름 무늬, 이어 붙여도 티가 안 난다)
def fbm(S,seed,pw):
    r=np.random.default_rng(seed); f=np.fft.fft2(r.normal(size=(S,S))); k=np.hypot(*np.meshgrid(np.fft.fftfreq(S)*S,np.fft.fftfreq(S)*S)); k[0,0]=1; f*=k**-pw; f[0,0]=0; a=np.real(np.fft.ifft2(f)); return np.clip(a/a.std()*.17+.5,0,1)
Image.fromarray((np.stack([fbm(512,3,1.0),fbm(512,4,1.0),fbm(512,5,1.15)],2)*255).astype(np.uint8)).save(OUT+'noise.webp',quality=82); print('noise',os.path.getsize(OUT+'noise.webp')//1024)
# 돌 사진
SR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../scandi/images/showroom/')
for c in ['WM105','WM101','CM104','ST107','ST108','ST112','CC102','ST104','ST105','CC101']:
    a=Image.open(SR+c+'.webp').convert('RGB'); w,h=a.size; m=int(w*.012); a=a.crop((m,m,w-m,h-m))
    a.resize((1600,800),Image.LANCZOS).save(f'{OUT}{c}.webp',quality=80,method=6); a.resize((800,400),Image.LANCZOS).save(f'{OUT}s/{c}.webp',quality=78,method=6)
print({f:os.path.getsize(OUT+f)//1024 for f in sorted(os.listdir(OUT)) if f!='s'},{f:os.path.getsize(OUT+'s/'+f)//1024 for f in os.listdir(OUT+'s')})

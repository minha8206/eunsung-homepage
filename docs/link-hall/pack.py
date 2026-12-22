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
P=s['p'].copy(); w=(abs(P[:,1]-1.179)<.0006); P[w,1]=1.1805   # 아일랜드 상판과 옆면 사이 틈을 닫는다
q=lambda a:np.clip(np.round(a*127),-127,127).astype(np.int8)
nn=np.zeros((nv,4),np.int8); nn[:,:3]=q(s['n'])
write(OUT+'space.bin',{'g':json.loads(str(s['groups']))},{'p':P.astype(np.float32),'n':nn,'u':s['u0'].astype(np.float32),'l':np.clip(np.round(s['u1']*65535),0,65535).astype(np.uint16),'i':s['idx'].astype(np.uint16)})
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

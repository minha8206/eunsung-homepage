# 형상 · 빛 지도 · 걸을 수 있는 자리 → 웹용
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import numpy as np, json, struct, sys, os, gzip
from PIL import Image
D=sys.argv[1]; OUT=ROOT+'/scandi/link/house/'; os.makedirs(OUT,exist_ok=True); LR=int(sys.argv[2]) if len(sys.argv)>2 else 0
def write(path,meta,bufs):
    off=0; parts=[]; meta['b']={}
    for k,a in bufs.items():
        a=np.ascontiguousarray(a); pad=(-off)%4; off+=pad; parts.append(b'\0'*pad); meta['b'][k]=[off,int(a.size),{'float32':'f','uint16':'H','int16':'h','int8':'b','uint8':'B','uint32':'I'}[a.dtype.name]]; b=a.tobytes(); parts.append(b); off+=len(b)
    j=json.dumps(meta,separators=(',',':')).encode(); j+=b' '*((-(len(j)+4))%4); raw=struct.pack('<I',len(j))+j+b''.join(parts); z=gzip.compress(raw,9)
    open(path,'wb').write(z); print(path,len(raw)//1024,'→',len(z)//1024,'KB')
s=np.load(D+'/static.npz'); P=s['p']; nv=len(P); U0=s['u0'].copy(); U1=s['u1']; I=s['idx'].astype(np.uint32); G=json.loads(str(s['groups'])); print('verts',nv,'tris',len(I)//3)
# 방마다 정점을 따로 모아 다시 번호를 붙인다(16비트 번호로 줄이기 위해)
rooms={}; 
for g,a,c in G: r,m=g.split(':'); rooms.setdefault(r,[]).append((m,I[a:a+c]))
meta={'r':{}}; bufs={}
def order(ix):   # 처음 나온 순서로 번호를 붙이면 압축이 잘 된다
    u,first,inv=np.unique(ix,return_index=True,return_inverse=True); rank=np.empty(len(u),np.int64); o=np.argsort(first); rank[o]=np.arange(len(u)); return u[o],rank[inv.reshape(-1)]
for r,L in rooms.items():
    ix=np.concatenate([i for _,i in L]); vs,ni=order(ix); gs=[]; p=0
    for m,i in L: gs.append([m,p,len(i)]); p+=len(i)
    meta['r'][r]=gs; nm=np.zeros((len(vs),4),np.int8); nm[:,:3]=np.clip(np.round(s['n'][vs]*127),-127,127)
    ps=np.zeros((len(vs),3),np.int16); q=np.round(P[vs]*1000); assert abs(q).max()<32767,(r,abs(q).max(0)); ps[:]=q
    uu=np.round(U0[vs]*2048); assert abs(uu).max()<32767,(r,abs(uu).max())
    bufs.update({r+'p':ps,r+'n':nm,r+'u':uu.astype(np.int16),r+'l':np.clip(np.round(U1[vs]*65535),0,65535).astype(np.uint16),r+'i':ni.astype(np.uint16 if len(vs)<65536 else np.uint32)}); print(r,len(vs),len(ix)//3,len(gs))
# 유리
pv=np.load(D+'/pane.npy'); pv=np.stack([pv[...,0],pv[...,2],-pv[...,1]],-1)
def rid(c): x,y,z=c; z=-z; return 4 if z>11.25 else 1 if x<-7.1 else 3 if x>16.05 else 2 if (x>7.1 and y<3.3) else 0
pr=np.array([rid(t.mean(0)) for t in pv]); o=np.argsort(pr,kind='stable'); pv=pv[o]; pr=pr[o]; bufs['gp']=np.round(pv.reshape(-1,3)*1000).astype(np.int16); meta['g']=[[int(k),int(np.where(pr==k)[0][0]*3),int((pr==k).sum()*3)] for k in np.unique(pr)]
# 걸을 수 있는 자리: 키 0.12~1.8 m 사이에 뭔가 있으면 막힌 칸
C=.15; X0,X1,Z0,Z1=-19.2,23.25,-20.7,.3; nx,nz=round((X1-X0)/C),round((Z1-Z0)/C); B=np.zeros((nz,nx),bool); T=P[I.reshape(-1,3)]; keep=(T[:,:,1].max(1)>.10)&(T[:,:,1].min(1)<1.85); T=np.concatenate([T[keep],pv[(pv[:,:,1].min(1)<1.85)]])
e=np.max([np.linalg.norm(T[:,a]-T[:,b],axis=1) for a,b in((0,1),(1,2),(2,0))],0)
for lo,hi in((0,.2),(.2,1),(1,4),(4,99)):
    q=T[(e>=lo)&(e<hi)]; n=max(2,int(np.ceil(min(hi,30)/(C*.5)))); 
    if n>120: n=120+0
    a,b=np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,n+1)); m=a+b<=1+1e-9; a,b=a[m],b[m]
    for k in range(0,len(q),2000):
        w=q[k:k+2000]; pts=(w[:,None,0]*(1-a-b)[None,:,None]+w[:,None,1]*a[None,:,None]+w[:,None,2]*b[None,:,None]).reshape(-1,3); pts=pts[(pts[:,1]>.10)&(pts[:,1]<1.85)]; ix=((pts[:,0]-X0)/C).astype(int); iz=((pts[:,2]-Z0)/C).astype(int); ok=(ix>=0)&(ix<nx)&(iz>=0)&(iz<nz); B[iz[ok],ix[ok]]=True
# 큰 삼각형은 촘촘히 못 찍으므로 벽은 따로
yy,xx=np.mgrid[-2:3,-2:3]; F=np.zeros_like(B)
for dy,dx in zip(yy.ravel(),xx.ravel()):
    if dy*dy+dx*dx<=5: F|=np.roll(B,(dy,dx),(0,1))
F[0]=F[-1]=True; F[:,0]=F[:,-1]=True
# 거실에서 걸어 닿는 칸만 남긴다
from collections import deque
s0=(int((-1.5-Z0)/C),int((4.5-X0)/C)); W=np.zeros_like(B); Q=deque([s0]); assert not F[s0]; W[s0]=True
while Q:
    j,i=Q.popleft()
    for a,b in((1,0),(-1,0),(0,1),(0,-1)):
        q=(j+a,i+b)
        if 0<=q[0]<nz and 0<=q[1]<nx and not F[q] and not W[q]: W[q]=True; Q.append(q)
print('walk cells',W.sum()); Image.fromarray(np.where(W,255,np.where(B,0,110)).astype(np.uint8)).resize((nx*4,nz*4),0).save('out/nav.png')
meta['nav']=[nx,nz,X0,Z0,C]; bufs['nav']=np.packbits(W.reshape(-1)).astype(np.uint8)
write(OUT+'house.bin',meta,bufs)
R={'sky':6.0,'sun':5.0,'lamp':10.0}
for k in R:
    f=f'{D}/{k}_dn.npy'
    if not os.path.exists(f): continue
    a=np.load(f)[::-1]
    if k=='lamp': a=np.repeat((a@np.array([.2126,.7152,.0722]))[...,None],3,2)     # 밝기만 담고 전구빛 색은 화면에서 곱한다(색 얼룩이 생기지 않는다)
    e=(np.clip(a/R[k],0,1)**(1/2.2)*255); e=e+np.random.default_rng(1).random(e.shape[:2])[...,None]-.5; im=Image.fromarray(np.clip(np.round(e),0,255).astype(np.uint8))
    if LR: im=im.resize((LR,LR),Image.LANCZOS)
    im.save(f'{OUT}{k}.webp',quality=86,method=6); print(k,'p99.5',np.percentile(a,99.5),os.path.getsize(f'{OUT}{k}.webp')//1024,'KB')

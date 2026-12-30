# 형상 · 빛 지도 · 걸을 수 있는 자리 → 웹용
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import numpy as np, json, struct, sys, os, gzip
from PIL import Image
D=sys.argv[1]; OUT=ROOT+'/scandi/link/house/'; os.makedirs(OUT,exist_ok=True); LR=int(sys.argv[2]) if len(sys.argv)>2 else 0
def write(path,meta,bufs):
    off=0; parts=[]; meta['b']={}
    for k,a in bufs.items():
        a=np.ascontiguousarray(a); pad=(-off)%4; off+=pad; parts.append(b'\0'*pad); meta['b'][k]=[off,int(a.size),{'float32':'f','uint16':'H','int16':'h','int8':'b','uint8':'B','uint32':'I'}[a.dtype.name]]; b=a.tobytes(); parts.append(b); off+=len(b)
    j=json.dumps(meta,separators=(',',':')).encode(); j+=b' '*((-(len(j)+4))%4); raw=struct.pack('<I',len(j))+j+b''.join(parts); z=gzip.compress(raw,9,mtime=0)
    open(path,'wb').write(z); print(path,len(raw)//1024,'→',len(z)//1024,'KB')
s=np.load(D+'/static.npz'); P=s['p'].astype(np.float64); N0=s['n'].copy(); U0=s['u0'].copy(); U1=s['u1'].astype(np.float64).copy(); I=s['idx'].astype(np.int64); G=json.loads(str(s['groups'])); nv=len(P); print('verts',nv,'tris',len(I)//3)
for g,a_,c_ in G:     # 잔디를 언덕 끝까지 넓힌다(창가에서 빈틈이 보이지 않게)
    if g in('X:lawn','X:gravel'): v=np.unique(I[a_:a_+c_]); P[v,0]=np.where(P[v,0]<-26.9,-32.6,np.where(P[v,0]>30.9,32.6,P[v,0])); print(g,P[v].min(0).round(3),P[v].max(0).round(3)); P[v,1]+=.038   # 테라스 옆면의 어두운 틈을 덮는다
MAP={k:np.load(f'{D}/{k}_fx.npy' if os.path.exists(f'{D}/{k}_fx.npy') else f'{D}/{k}_dn.npy') for k in('sky','sun','lamp') if os.path.exists(f'{D}/{k}_dn.npy')}; RS=MAP['sky'].shape[0]; W3=np.array([.2126,.7152,.0722]); TOT=MAP['sky']@W3+MAP['sun']@W3+MAP['lamp']@W3*.5
def at(m,u): x=np.clip(u[...,0]*RS-.5,0,RS-1.001); y=np.clip(u[...,1]*RS-.5,0,RS-1.001); i=x.astype(int); j=y.astype(int); f=(x-i); g=(y-j); f=f[...,None] if m.ndim>2 else f; g=g[...,None] if m.ndim>2 else g; return (m[j,i]*(1-f)+m[j,i+1]*f)*(1-g)+(m[j+1,i]*(1-f)+m[j+1,i+1]*f)*g
# ① 가는 모서리(깎은 면)는 빛 지도에서 한 점도 안 되어 검게 얼룩진다 → 맞닿은 넓은 면의 빛을 빌린다
T=I.reshape(-1,3); E=np.stack([np.linalg.norm(P[T[:,a]]-P[T[:,b]],axis=1) for a,b in((0,1),(1,2),(2,0))],1); A2=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1); alt=A2/np.maximum(E.max(1),1e-9); add={'p':[],'n':[],'u0':[],'u1':[]}; T=T.copy(); nb=0
from collections import defaultdict
for g,a,c in G:
    m=g.split(':')[1]
    if m in('glow','lawn','gravel','hill','water','pane','linen','fabric','taupe','sage','leather','lemon','curtain'): continue
    ix=np.arange(a//3,(a+c)//3); lip=m=='rug' or m in('island','dtab','van','desk','splash','ctab','ltab'); thin=ix[((alt[ix]<.0075)&(E[ix].max(1)>.12))|(lip&(alt[ix]<.052)&(E[ix].max(1)>.35))]; big=ix[alt[ix]>(.09 if lip else .03)]
    if not len(thin) or not len(big): continue
    H=defaultdict(list)
    for t in big:
        cu=U1[T[t]].mean(0)
        for v in T[t]: d=cu-U1[v]; H[tuple(np.round(P[v]*250).astype(int))].append((v,U1[v]+d/max(np.linalg.norm(d),1e-9)*min(max(2.2/RS,1.5/2048),np.linalg.norm(d)*.5),t))
    for t in thin:
        cand=[]
        for v in T[t]:
            k=np.round(P[v]*250).astype(int)
            for dx in(-1,0,1):
                for dy in(-1,0,1):
                    for dz in(-1,0,1): cand+=H.get((k[0]+dx,k[1]+dy,k[2]+dz),[])
        if not cand: continue
        by=defaultdict(list)
        for q in cand: by[tuple(np.round(N0[q[0]]*4).astype(int))].append(q)
        best=None
        for k,L in by.items():
            pp=np.array([P[q[0]] for q in L]); uu=np.array([q[1] for q in L]); d=np.linalg.norm(P[T[t]][:,None]-pp[None],axis=2); j=d.argmin(1); near=d.min(1); u=uu[j]
            if near.max()>.06: continue
            dp=np.linalg.norm(pp[j[0]]-pp[j],axis=1).max(); du=np.linalg.norm(u-u[0],axis=1).max()
            if dp>.05 and not(.003<du/dp<.06): continue
            l=float(at(TOT,u).mean())
            if best is None or l>best[0]: best=(l,u)
        if best is None or best[0]<=float(at(TOT,U1[T[t]]).mean())*(.35 if lip and alt[t]>.0075 else 1): continue
        for q in range(3): v=T[t,q]; add['p'].append(P[v]); add['n'].append(N0[v]); add['u0'].append(U0[v]); add['u1'].append(best[1][q]); T[t,q]=nv+len(add['p'])-1
        nb+=1
if nb: P=np.concatenate([P,add['p']]); N0=np.concatenate([N0,add['n']]); U0=np.concatenate([U0,add['u0']]); U1=np.concatenate([U1,add['u1']])
print('모서리',nb); I=T.reshape(-1).astype(np.uint32); nv=len(P)
def comps(t):
    key=np.round(P[t.reshape(-1)]*1000).astype(np.int64); _,w=np.unique(key,axis=0,return_inverse=True); w=w.reshape(-1,3); par=list(range(w.max()+1))
    def f(x):
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    for a_,b_,c_ in w.tolist(): par[f(a_)]=f(b_); par[f(b_)]=f(c_)
    return np.array([f(x) for x in w[:,0].tolist()])
# ② 의자처럼 작고 굽은 것은 꼭짓점마다 빛을 고르게 펴서 싣는다(빛 지도의 얼룩이 안 보인다)
VL=np.zeros((nv,4),np.uint8); VR=(6.,5.,10.)
for g,a,c in G:
    if g.split(':')[1] not in('leather','taupe','linen','fabric','sage','curtain') or g[0]=='X': continue
    t=T[a//3:(a+c)//3]; vs=np.unique(t); cen=U1[t].mean(1); acc=np.zeros((nv,3)); w=np.zeros(nv); ar=np.linalg.norm(np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]),axis=1)
    val=np.stack([at(MAP[k]@W3,cen) for k in('sky','sun','lamp')],1)
    kc=comps(t); lm_=val@np.array([1.,1.,.5])
    for k in np.unique(kc):                                                  # 다른 덩어리 속에 묻혀 검게 구워진 조각은 빼고 평균 낸다
        i=np.where(kc==k)[0]; md=np.median(lm_[i]); ar[i[lm_[i]<md*.30]]*=1e-4
    for q in range(3): np.add.at(acc,t[:,q],val*ar[:,None]); np.add.at(w,t[:,q],ar)
    key=np.concatenate([np.round(P[vs]*500),np.round(N0[vs]*1.2)],1); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1); K=inv.max()+1; S=np.zeros((K,3)); SW=np.zeros(K); np.add.at(S,inv,acc[vs]); np.add.at(SW,inv,w[vs]); S/=np.maximum(SW,1e-12)[:,None]
    mp=np.full(nv,-1); mp[vs]=inv; e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); e=mp[e]
    for _ in range(2 if g.endswith('curtain') else 9): Q=S*1.; q=np.ones(K); np.add.at(Q,e[:,0],S[e[:,1]]); np.add.at(q,e[:,0],1); np.add.at(Q,e[:,1],S[e[:,0]]); np.add.at(q,e[:,1],1); S=Q/q[:,None]
    VL[vs,:3]=np.clip(np.round(np.sqrt(S[inv]/np.array(VR))*255),1,255); VL[vs,3]=255; print('꼭짓점 빛',g,len(vs))
# 천은 무늬와 빛 지도를 쓰지 않으므로 자리와 방향이 같은 꼭짓점을 하나로 합친다(용량이 크게 준다)
cl=np.zeros(nv,bool)
for g,a,c in G:
    if g.split(':')[1] in('leather','taupe','linen','fabric','sage','curtain') and g[0]!='X': cl[np.unique(T[a//3:(a+c)//3])]=True
UV1=U1.copy(); ix=np.where(cl)[0]; key=np.concatenate([np.round(P[ix]*1000),np.round(N0[ix]*3),VL[ix,2:3]//6],1); _,fi,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); mp=np.arange(nv); mp[ix]=ix[fi][inv.reshape(-1)]
print('합친 꼭짓점',len(ix),'→',len(fi))
VT={}
for r in 'LKBWH':     # 방마다 하늘빛 · 튕긴 햇빛의 색(꼭짓점 빛은 밝기만 담는다)
    t=np.concatenate([T[a//3:(a+c)//3] for g,a,c in G if g[0]==r and g.split(':')[1] in('leather','taupe','linen','fabric','sage')]) if any(g[0]==r and g.split(':')[1] in('leather','taupe','linen','fabric','sage') for g,_,_ in G) else None
    if t is None: continue
    ce=U1[t].mean(1); VT[r]=[[round(float(x),3) for x in (lambda v:v/(v@W3))(at(MAP[k],ce).mean(0))] for k in('sky','sun')]
print('방별 빛 색',VT)
# ③ 넓은 천장과 벽: 계산 얼룩을 눌러 고르게. 빛이 급하게 바뀌는 곳(간접조명 옆)은 그대로 둔다
import cv2
lab=np.zeros((RS,RS),np.int32); L=0; LIM=[]
for g,a,c in G:
    if g.split(':')[1]!='plaster' or g[0]=='X': continue
    t=T[a//3:(a+c)//3]; par={}
    def f(x):
        while par.setdefault(x,x)!=x: par[x]=par[par[x]]; x=par[x]
        return x
    for x,y,z in t.tolist(): par[f(x)]=f(y); par[f(y)]=f(z)
    R=defaultdict(list)
    for k,(x,y,z) in enumerate(t.tolist()): R[f(x)].append(k)
    for ks in R.values():
        q=t[ks]; ar=np.linalg.norm(np.cross(P[q[:,1]]-P[q[:,0]],P[q[:,2]]-P[q[:,0]]),axis=1).sum()/2
        if ar<.25: continue
        L+=1; LIM.append((.05,.10) if ar>=2.5 else (.22,.25))     # 좁은 벽 끝은 얼룩이 더 심하므로 더 세게 누른다
        for tri in q: cv2.fillConvexPoly(lab,np.round((U1[tri]*RS-.5)*16).astype(np.int32),L,shift=4)
for k in MAP:
    m=MAP[k].astype(np.float32).copy()
    for i in range(1,L+1):
        ys,xs=np.where(lab==i)
        if len(ys)<400: continue
        y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; w=(lab[y0:y1,x0:x1]==i).astype(np.float32); a=m[y0:y1,x0:x1]; b=cv2.GaussianBlur(a*w[...,None],(0,0),9)/np.maximum(cv2.GaussianBlur(w,(0,0),9),1e-3)[...,None]; d=np.abs(b-a).mean(-1)/np.maximum(b.mean(-1),1e-3); d=cv2.GaussianBlur(d*w,(0,0),4)/np.maximum(cv2.GaussianBlur(w,(0,0),4),1e-3); q=(1-np.clip((d-LIM[i-1][0])/LIM[i-1][1],0,1))*w; m[y0:y1,x0:x1]=a*(1-q[...,None])+b*q[...,None]
    MAP[k]=m
print('천장·벽',L)
T=mp[T]; I=T.reshape(-1).astype(np.uint32); U0[cl]=0; U1=U1.copy(); U1[cl]=0
# 방마다 정점을 따로 모아 다시 번호를 붙인다(16비트 번호로 줄이기 위해)
rooms={}; 
for g,a,c in G: r,m=g.split(':'); rooms.setdefault(r,[]).append((m,I[a:a+c]))
meta={'r':{},'vt':VT}; bufs={}
def order(ix):   # 처음 나온 순서로 번호를 붙이면 압축이 잘 된다
    u,first,inv=np.unique(ix,return_index=True,return_inverse=True); rank=np.empty(len(u),np.int64); o=np.argsort(first); rank[o]=np.arange(len(u)); return u[o],rank[inv.reshape(-1)]
for r,L in rooms.items():
    ix=np.concatenate([i for _,i in L]); vs,ni=order(ix); gs=[]; p=0
    for m,i in L: gs.append([m,p,len(i)]); p+=len(i)
    meta['r'][r]=gs; nm=np.zeros((len(vs),4),np.int8); nm[:,:3]=np.clip(np.round(N0[vs]*127),-127,127)
    ps=np.zeros((len(vs),3),np.int16); q=np.round(np.clip(P[vs],-32.6,32.6)*1000) if r=='X' else np.round(P[vs]*1000); assert abs(q).max()<32767,(r,abs(q).max(0)); ps[:]=q
    uu=np.round(np.clip(U0[vs],-15.9,15.9)*2048); assert abs(uu).max()<32767,(r,abs(uu).max())
    bufs.update({r+'p':ps,r+'n':nm,r+'u':uu.astype(np.int16),r+'v':VL[vs],r+'l':np.clip(np.round(U1[vs]*65535),0,65535).astype(np.uint16),r+'i':ni.astype(np.uint16 if len(vs)<65536 else np.uint32)}); print(r,len(vs),len(ix)//3,len(gs))
# 유리
pv=np.load(D+'/pane.npy'); pv=np.stack([pv[...,0],pv[...,2],-pv[...,1]],-1)
# 테라스로 나가는 문: 창틀 칸 하나씩 유리를 연다 (방 유리의 x 범위, 여는 칸들, 여는 높이)
OPEN=[(-7.0,7.0,[(-3.5,-1.75),(1.75,3.5)],3.1),(-19.0,-7.2,[(-10.15,-8.675)],9),(7.2,16.0,[(8.96,10.72)],9)]; keepP=[]; doors=[]
for t in pv:
    c=t.mean(0); hit=[o for o in OPEN if abs(c[2])<.02 and abs(t[:,0].min()-o[0])<.35 and abs(t[:,0].max()-o[1])<.35 and np.ptp(t[:,0])>1]
    if hit: doors.append((hit[0],t)); continue
    keepP.append(t)
for o in OPEN:
    ts=[t for h,t in doors if h is o]; assert ts,o; a=np.concatenate(ts); x0,x1,y0,y1,z=a[:,0].min(),a[:,0].max(),a[:,1].min(),a[:,1].max(),a[:,2].max(); cuts=sorted(o[2]); X=[x0]+[v for c in cuts for v in c]+[x1]; Q=[(X[i],X[i+1],y0,y1) for i in range(0,len(X),2)]+[(c[0],c[1],o[3],y1) for c in cuts if o[3]<y1]
    for a0,a1,b0,b1 in Q: p=[np.array(v,float) for v in((a0,b0,z),(a1,b0,z),(a1,b1,z),(a0,b1,z))]; keepP+=[np.stack([p[0],p[1],p[2]]),np.stack([p[0],p[2],p[3]])]
pv=np.stack(keepP)
def rid(c): x,y,z=c; z=-z; return 4 if z>11.25 else 1 if x<-7.1 else 3 if x>16.05 else 2 if (x>7.1 and y<3.3) else 0
pr=np.array([rid(t.mean(0)) for t in pv]); o=np.argsort(pr,kind='stable'); pv=pv[o]; pr=pr[o]; bufs['gp']=np.round(pv.reshape(-1,3)*1000).astype(np.int16); meta['g']=[[int(k),int(np.where(pr==k)[0][0]*3),int((pr==k).sum()*3)] for k in np.unique(pr)]
# 걸을 수 있는 자리: 키 0.12~1.8 m 사이에 뭔가 있으면 막힌 칸
C=.15; X0,X1,Z0,Z1=-26.1,30.0,-20.7,13.2; nx,nz=round((X1-X0)/C),round((Z1-Z0)/C); B=np.zeros((nz,nx),bool); T=P[I.reshape(-1,3)]; keep=(T[:,:,1].max(1)>.10)&(T[:,:,1].min(1)<1.85); T=np.concatenate([T[keep],pv[(pv[:,:,1].min(1)<1.85)]])
e=np.max([np.linalg.norm(T[:,a]-T[:,b],axis=1) for a,b in((0,1),(1,2),(2,0))],0)
for lo,hi in((0,.2),(.2,1),(1,4),(4,99)):
    q=T[(e>=lo)&(e<hi)]; n=max(2,int(np.ceil(min(hi,30)/(C*.5)))); 
    if n>120: n=120+0
    a,b=np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,n+1)); m=a+b<=1+1e-9; a,b=a[m],b[m]
    for k in range(0,len(q),2000):
        w=q[k:k+2000]; pts=(w[:,None,0]*(1-a-b)[None,:,None]+w[:,None,1]*a[None,:,None]+w[:,None,2]*b[None,:,None]).reshape(-1,3); pts=pts[(pts[:,1]>.10)&(pts[:,1]<1.85)]; ix=((pts[:,0]-X0)/C).astype(int); iz=((pts[:,2]-Z0)/C).astype(int); ok=(ix>=0)&(ix<nx)&(iz>=0)&(iz<nz); B[iz[ok],ix[ok]]=True
# 바깥: 물 · 땅이 없는 곳 · 나무
gx=X0+(np.arange(nx)+.5)*C; gz=Z0+(np.arange(nz)+.5)*C; GX,GZ=np.meshgrid(gx,gz)
B|=(abs(GX)<7.1)&(GZ>4.15)&(GZ<11.75); B|=(GZ<-9.1)&(GX<-14); B|=(GZ<-8.1)&(GX>14)&(GX>23.3); B|=(GZ<-9.1)&(GX<-7.3); B|=(GZ<-8.1)&(GX>7.3); B|=(abs(GX)<7.8)&(GZ>11.6)
for tx,tz,tr in((-17.2,9.2,.3),(17.6,10.0,.3),(-23.4,5.6,.3),(24.2,7.2,.3),(-16.4,8.9,.5),(-18.1,9.7,.5),(16.9,9.6,.5),(18.5,10.5,.5),(-23,5.1,.5),(-24.2,6.2,.5),(24.9,6.8,.5),(23.5,7.8,.5)): B|=(GX-tx)**2+(GZ-tz)**2<tr*tr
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
    if k not in MAP: continue
    a=MAP[k][::-1]
    if k=='lamp': a=np.repeat((a@W3)[...,None],3,2)
    for S_,suf in((2048,'.webp'),(RS,'-4k.webp')):
        b=cv2.resize(a.astype(np.float32),(S_,S_),interpolation=cv2.INTER_AREA) if S_!=RS else a
        e=(np.clip(b/R[k],0,1)**(1/2.2)*255); e=e+np.random.default_rng(1).random(e.shape[:2])[...,None]-.5; Image.fromarray(np.clip(np.round(e),0,255).astype(np.uint8)).save(f'{OUT}{k}{suf}',quality=88,method=6 if S_<=2048 else 4); print(k,suf,'p99.5',np.percentile(b,99.5).round(2),os.path.getsize(f'{OUT}{k}{suf}')//1024,'KB')

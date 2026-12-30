# 360° 전용 방(studio)을 웹용으로 묶는다: studio.bin(gzip) · studio-sky.webp · studio-sun.webp. 사용: python pack_studio.py bakes [출력폴더]
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(os.path.dirname(HERE)); sys.path[:0]=[HERE+'/house',HERE]
import numpy as np,json,struct,sys,os,gzip
from PIL import Image
D=sys.argv[1]; OUT=(sys.argv[2] if len(sys.argv)>2 else ROOT+'/scandi/link/hall/').rstrip('/')+'/'
s=np.load(D+'/static.npz'); P=s['p'].astype(np.float64).copy(); N=s['n'].copy(); U0=s['u0']; U1=s['u1'].copy(); I=s['idx'].reshape(-1,3).astype(np.int64); G=json.loads(str(s['groups'])); assert len(P)<65536,len(P); names=[g[0] for g in G]; mat=np.zeros(len(I),int)
for k,(n,a,c) in enumerate(G): mat[a//3:(a+c)//3]=k
src=lambda n: np.load(f'{D}/{n}_dn.npy' if os.path.exists(f'{D}/{n}_dn.npy') else f'{D}/{n}.npy').astype(np.float32)
sky,sun=src('sky'),src('sun'); R=sky.shape[0]
# ── 점마다 어느 면에 속하는지 다시 그려 본다
M=np.full((R,R),-1,np.int32); W=np.full((R,R,3),np.nan,np.float32)
for t,(a,b,c) in enumerate(I):
    q=U1[[a,b,c]]*R-.5; x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0); x1,y1=np.minimum(np.ceil(q.max(0)).astype(int),R-1); d=(q[1,0]-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(q[1,1]-q[0,1])
    if abs(d)<1e-9: continue
    X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); w1=((X-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(Y-q[0,1]))/d; w2=((q[1,0]-q[0,0])*(Y-q[0,1])-(X-q[0,0])*(q[1,1]-q[0,1]))/d; w0=1-w1-w2; ok=(w0>=-.01)&(w1>=-.01)&(w2>=-.01)
    if ok.any(): yy,xx=Y[ok],X[ok]; M[yy,xx]=t; W[yy,xx]=w0[ok][:,None]*P[a]+w1[ok][:,None]*P[b]+w2[ok][:,None]*P[c]
cov=M>=0; print('덮인 점',round(cov.mean(),3))
def grow(v,good,need,n):      # 비어 있거나 못 쓰는 점을 바로 옆 값으로 메운다
    v=np.where(good[...,None],v,0); good=good.copy()
    for _ in range(n):
        f0=need&~good
        if not f0.any(): break
        acc=np.zeros_like(v); cnt=np.zeros((R,R),np.float32)
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)): g=np.roll(good,(dy,dx),(0,1)); acc+=np.roll(v,(dy,dx),(0,1))*g[...,None]; cnt+=g
        f=f0&(cnt>0); v[f]=acc[f]/cnt[f][:,None]; good|=f
    return v
fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); ar=np.linalg.norm(fn,axis=1)/2; fn/=ar[:,None]*2+1e-12; C=P[I].mean(1); m=lambda n:(mat==names.index(n)) if n in names else np.zeros(len(I),bool); T=np.where(cov,M,0)
bad=np.zeros_like(cov)
def split(ts,each=False):      # 이 면들만의 꼭짓점을 따로 만든다. 옆 면과 나눠 쓰는 점의 빛 자리를 옮기면 옆 면이 지도를 가로질러 반짝이는 점이 생긴다
    global P,N,U0,U1
    ts=np.asarray(ts,int)
    if not len(ts): return
    if each: old=I[ts].reshape(-1); new=np.arange(len(old))+len(P); I[ts]=new.reshape(-1,3)
    else:
        rest=np.ones(len(I),bool); rest[ts]=False; vs=np.unique(I[ts]); old=vs[np.isin(vs,I[rest])]
        if not len(old): return
        mp=np.arange(len(P)); mp[old]=len(P)+np.arange(len(old)); I[ts]=mp[I[ts]]
    P=np.concatenate([P,P[old]]); N=np.concatenate([N,N[old]]); U0=np.concatenate([U0,U0[old]]); U1=np.concatenate([U1,U1[old]])
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'studio_fix.py')).read()) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'studio_fix.py')) else None
# 커튼: 바깥을 보는 면은 한낮의 하늘빛을 그대로 받아 구워진다. 천을 한 겹 지난 만큼 줄인다
cu=m('curtain'); out_=cu&((fn[:,2]*np.sign(C[:,2]+7.85)>0)&(abs(C[:,2]+1.57)<.2)|((fn[:,0]<0)&(C[:,0]<-6))); cut=cov&out_[T]; print('커튼 바깥면',int(cut.sum()))
maps={}
for n,a in(('sky',sky),('sun',sun)):
    a=a.copy(); a[cut]*=.42; maps[n]=np.where((cov&~bad)[...,None],a,grow(a,cov&~bad,np.ones_like(cov),8))
# ── 붙박이장 위쪽 틈(천장 아래)으로 바깥이 비치지 않게 벽을 이어 붙인다. 빛은 옆 벽의 같은 높이 것을 쓴다
_w=np.where(cov&(mat[T]==names.index('swall'))&(abs(W[...,2]+14.3)<.01)&(abs(W[...,0]-3.75)<.12)&(abs(W[...,1]-3.38)<.06)); assert len(_w[0]); _uv=np.array([_w[1].mean()+.5,_w[0].mean()+.5])/R
_q=np.array([[-3.3,3.0,-14.3],[3.3,3.0,-14.3],[3.3,3.85,-14.3],[-3.3,3.85,-14.3]]); I=np.concatenate([I,len(P)+np.array([[0,1,2],[0,2,3]])]); P=np.concatenate([P,_q]); N=np.concatenate([N,np.tile([[0,0,1.]],(4,1))]); U0=np.concatenate([U0,np.stack([_q[:,0]/3.2,(_q[:,1]-.3)/1.6],1)]); U1=np.concatenate([U1,np.tile(_uv,(4,1))]); mat=np.concatenate([mat,[names.index('swall')]*2])
_o=np.argsort(mat,kind='stable'); I=I[_o]; mat=mat[_o]; _r=np.empty(len(_o),int); _r[_o]=np.arange(len(_o)); M=np.where(M>=0,_r[M],-1); _n=np.bincount(mat,minlength=len(names)); G=[[names[k],int(_n[:k].sum()*3),int(_n[k]*3)] for k in range(len(names))]
fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); ar=np.linalg.norm(fn,axis=1)/2; fn/=ar[:,None]*2+1e-12; C=P[I].mean(1); m=lambda n:(mat==names.index(n)) if n in names else np.zeros(len(I),bool)
# ── 아주 작은 면: 빛 지도에서 점 하나도 못 받아 검게 나온다. 같은 재질의 가장 가까운 밝은 면의 빛을 빌린다
L=maps['sky'].mean(2)+maps['sun'].mean(2); j=np.clip((U1[I].mean(1)*R).astype(int),0,R-1); lum=L[j[:,1],j[:,0]]; own=M[j[:,1],j[:,0]]; miss=(own!=np.arange(len(I)))&(ar<4e-4); nfix=0
BORROW={'bronze','steel','white','mark'}      # 문 틈 · 석재 모서리의 어두움은 진짜 그늘이니 그대로 둔다
for k,n in enumerate(names):
    if n not in BORROW: continue
    w=np.where((mat==k)&miss&(lum<.16))[0]; ok=np.where((mat==k)&~miss&(lum>=.16))[0]
    if not len(w) or not len(ok): continue
    split(w,each=True)
    for t in w:
        d=((C[ok]-C[t])**2).sum(1)+(1-(fn[ok]@fn[t]))*.0004; b=ok[d.argmin()]; vs=I[t]; U1[vs]=U1[I[b]].mean(0); nfix+=1
print('빛을 빌린 면',nfix,'검은 면(남음)',{n:int(((mat==k)&(lum<.05)&~miss).sum()) for k,n in enumerate(names) if ((mat==k)&(lum<.05)&~miss).any()})
_k=np.concatenate([np.round(P,4),np.round(N,2),np.round(U0,3),np.round(U1*65535)],1); _,_f,_v=np.unique(_k[I.reshape(-1)],axis=0,return_index=True,return_inverse=True); _o=I.reshape(-1)[_f]; I=_v.reshape(-1,3); P,N,U0,U1=P[_o],N[_o],U0[_o],U1[_o]      # 따로 떼어 둔 점 가운데 같은 것은 다시 합친다
print('꼭짓점',len(P)); assert len(P)<65536; C0=np.array([-.1,1.9,-8.05]); K=1/3000; q=np.round((P-C0)/K); assert abs(q).max()<32767,abs(q).max(); p=np.zeros((len(P),4),np.int16); p[:,:3]=q; nn=np.zeros((len(P),4),np.int8); nn[:,:3]=np.clip(np.round(N*127),-127,127); u=np.round(U0*1024); assert abs(u).max()<32767,abs(u).max()
import studio as ST
bufs={'p':p,'n':nn,'u':u.astype(np.int16),'l':np.clip(np.round(U1*65535),0,65535).astype(np.uint16),'i':I.reshape(-1).astype(np.uint16)}; meta={'g':[[str(a),int(b),int(c)] for a,b,c in G],'c':[*C0.tolist(),K],'tree':[ST.TREE[0],ST.F0+.40,-ST.TREE[1],.56,.35],'sun':[round(v,5) for v in ST.SUN],'b':{}}; off=0; parts=[]
for k,a in bufs.items(): a=np.ascontiguousarray(a); pad=(-off)%4; off+=pad; parts.append(b'\0'*pad); meta['b'][k]=[off,int(a.size),{'float32':'f','uint16':'H','int16':'h','int8':'b'}[a.dtype.name]]; b=a.tobytes(); parts.append(b); off+=len(b)
j=json.dumps(meta,separators=(',',':')).encode(); j+=b' '*((-(len(j)+4))%4); raw=struct.pack('<I',len(j))+j+b''.join(parts); open(OUT+'studio.bin','wb').write(gzip.compress(raw,9,mtime=0)); print('studio.bin',len(raw)//1024,'→',os.path.getsize(OUT+'studio.bin')//1024,'KB')
for n in maps:
    e=np.clip(maps[n][::-1]/6,0,1)**(1/2.2)*255; e=e+np.random.default_rng(1).random(e.shape)-.5; Image.fromarray(np.clip(np.round(e),0,255).astype(np.uint8)).save(f'{OUT}studio-{n}.webp',quality=88,method=6); print(n,os.path.getsize(f'{OUT}studio-{n}.webp')//1024,'KB')

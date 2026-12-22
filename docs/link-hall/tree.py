# 올리브나무: 빈 공간을 채우며 가지가 자라는 방식(space colonization). 화분 흙 위(0,0,0) 기준, z 위
import numpy as np, math
from scipy.spatial import cKDTree
def grow(seed=11):
    rng=np.random.default_rng(seed)
    # 수관: 겹친 덩어리 여러 개(한 덩어리면 빗자루처럼 보인다)
    lobes=[((-.42,.05,2.05),(.62,.58,.50)),((.50,-.10,2.25),(.66,.60,.52)),((.05,.25,2.75),(.70,.62,.55)),((-.35,-.25,2.62),(.50,.48,.42)),((.62,.22,2.80),(.45,.45,.38)),((-.75,.1,2.42),(.38,.40,.32)),((.12,-.42,2.05),(.42,.36,.32))]
    A=[]
    for c,r in lobes:
        p=rng.normal(size=(340,3)); p/=np.linalg.norm(p,axis=1)[:,None]; p*=(rng.random(340)**(1/2.4))[:,None]
        A.append(p*np.array(r)+np.array(c))
    A=np.concatenate(A)
    nodes=[np.array([0,0,-.02])]; parent=[-1]
    def ext(i,d,n,step=.05,wob=.12):
        d=np.array(d,float); d/=np.linalg.norm(d)
        for _ in range(n):
            d=d+rng.normal(size=3)*wob*np.array([1,1,.4]); d/=np.linalg.norm(d)
            nodes.append(nodes[i]+d*step); parent.append(i); i=len(nodes)-1
        return i
    t=ext(0,(.10,.02,1),9); t=ext(t,(-.16,.05,1),8); 
    a=ext(t,(-.62,.05,1),11); b=ext(t,(.55,-.08,1),12); c=ext(b,(.05,.35,1),6); d=ext(a,(-.1,-.35,1),4)
    step=.045; infl=.55; kill=.075; alive=np.ones(len(A),bool)
    for it in range(170):
        P=np.array(nodes); T=cKDTree(P); idx=np.where(alive)[0]
        if len(idx)==0: break
        dist,ni=T.query(A[idx]); ok=dist<infl if it>2 else dist<1.6
        acc={}
        for k,n in zip(idx[ok],ni[ok]):
            v=A[k]-P[n]; acc.setdefault(n,np.zeros(3)); acc[n]+=v/np.linalg.norm(v)
        if not acc: break
        for n,v in acc.items():
            if n<8: continue
            v=v/ (np.linalg.norm(v)+1e-9)+rng.normal(size=3)*.18+np.array([0,0,.06]); v/=np.linalg.norm(v)
            nodes.append(P[n]+v*step); parent.append(n)
        T=cKDTree(np.array(nodes)); dist,_=T.query(A); alive&=dist>kill
    P=np.array(nodes); par=np.array(parent); n=len(P)
    # 굵기(파이프 모델)
    kids=[[] for _ in range(n)]
    for i in range(1,n): kids[par[i]].append(i)
    r=np.zeros(n); e=2.35
    for i in range(n-1,-1,-1):
        r[i]=.0021 if not kids[i] else sum(r[k]**e for k in kids[i])**(1/e)
    r=np.minimum(r,.075); 
    base=P[:,2]<.25; r[base]*=1+(.25-P[base,2])*1.6
    return P,par,kids,r,rng
def branches(P,par,kids,r):
    """가지를 이어진 줄기 단위로 묶어 관으로 만든다"""
    V=[];N=[];F=[]; done=set()
    def strand(i):
        s=[par[i]] if par[i]>=0 else []
        while True:
            s.append(i)
            if not kids[i]: return s
            ks=sorted(kids[i],key=lambda k:-r[k]); 
            for k in ks[1:]: stack.append(k)
            i=ks[0]
    stack=[0]; strands=[]
    while stack: strands.append(strand(stack.pop()))
    for s in strands:
        pts=P[s]; rad=r[s].copy()
        if len(s)>1 and s[0]!=0: rad[0]=min(rad[0],rad[1]*1.15)
        if len(pts)>6:                    # 가는 가지는 마디를 줄인다
            st=1 if rad[1]>.012 else 2
            keep=list(range(0,len(pts)-1,st))+[len(pts)-1]; pts=pts[keep]; rad=rad[keep]
        if len(pts)<2: continue
        seg=12 if rad[1]>.03 else 7 if rad[1]>.01 else 4
        ref=np.array([1,.2,0]); base=len(V)
        for j in range(len(pts)):
            t=pts[min(j+1,len(pts)-1)]-pts[max(j-1,0)]; t/=np.linalg.norm(t)+1e-9
            u=np.cross(t,ref); u/=np.linalg.norm(u)+1e-9; w=np.cross(t,u); ref=-np.cross(t,u) if False else ref
            for k in range(seg):
                a=2*math.pi*k/seg; nn=u*math.cos(a)+w*math.sin(a)
                bump=1+(.10*math.sin(3*a+pts[j][2]*9)+.06*math.sin(5*a-pts[j][2]*17) if rad[j]>.02 else 0)
                V.append(pts[j]+nn*rad[j]*bump); N.append(nn)
        for j in range(len(pts)-1):
            for k in range(seg):
                a=base+j*seg+k; b=base+j*seg+(k+1)%seg; F+= [(a,b,b+seg),(a,b+seg,a+seg)]
    return np.array(V),np.array(N),np.array(F)
def leaves(P,par,kids,r,rng,target=7000):
    out=[]; cand=[i for i in range(1,len(P)) if r[i]<.0062]
    per=target/len(cand)
    for i in cand:
        t=P[i]-P[par[i]]; t/=np.linalg.norm(t)+1e-9
        ref=rng.normal(size=3); s=np.cross(t,ref); s/=np.linalg.norm(s)
        n=int(per)+(rng.random()<per%1)
        for k in range(n):
            a=k*math.pi+rng.normal()*.5; ph=rng.random()*2*math.pi if k%2==0 else ph+math.pi
            side=s*math.cos(ph)+np.cross(t,s)*math.sin(ph)
            d=side*rng.uniform(.7,1.1)+t*rng.uniform(.35,1.1)+np.array([0,0,rng.uniform(-.25,.25)]); d/=np.linalg.norm(d)
            up=np.array([0,0,1.])+rng.normal(size=3)*.55; nrm=up-d*np.dot(up,d); nrm/=np.linalg.norm(nrm)+1e-9
            pos=P[par[i]]+(P[i]-P[par[i]])*rng.random()
            out.append((*pos,*d,*nrm,rng.uniform(.75,1.25)*.058,rng.random()))
    return np.array(out)
def occlusion(L,sundir):
    """잎마다 하늘빛이 얼마나 닿는지(잎 밀도 격자를 따라가며 잰다)"""
    pos=L[:,:3]; lo=pos.min(0)-.2; hi=pos.max(0)+.2; g=.09; dim=np.ceil((hi-lo)/g).astype(int); D=np.zeros(dim)
    ix=((pos-lo)/g).astype(int); np.add.at(D,tuple(ix.T),1); D/=g**3
    k=.0005*.55                                              # 잎 한 장 넓이 × 투영
    dirs=[]; m=26
    for i in range(m):
        z=(i+.5)/m*1.15-.15; a=i*2.39996; q=math.sqrt(max(0,1-z*z)); d=np.array([q*math.cos(a),q*math.sin(a),z]); w=max(0,.35-.9*d[0]+.4*d[2]); dirs.append((d,w))
    T=np.zeros(len(L)); S=0
    for d,w in dirs:
        o=np.zeros(len(L))
        for s in np.arange(.5,16)*g:
            j=((pos+d*s-lo)/g).astype(int); ok=np.all((j>=0)&(j<dim),axis=1); o[ok]+=D[tuple(j[ok].T)]*g
        T+=w*np.exp(-k*o); S+=w
    return T/S
def make(seed=11,target=7000):
    P,par,kids,r,rng=grow(seed); bv,bn,bf=branches(P,par,kids,r); L=leaves(P,par,kids,r,rng,target); occ=occlusion(L,None)
    return dict(bv=bv,bn=bn,bf=bf,L=L,occ=occ,nodes=P)
if __name__=='__main__':
    d=make(); print('nodes',len(d['nodes']),'branch v/t',len(d['bv']),len(d['bf']),'leaves',len(d['L']),'occ',d['occ'].min(),d['occ'].max(),'bbox',d['L'][:,:3].min(0),d['L'][:,:3].max(0)); np.savez('tree.npz',**d)

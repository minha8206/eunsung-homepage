# pack_studio.py 안에서 실행된다: 아일랜드의 좁은 옆면(상판 두께 · 싱크볼 테두리 · 옆판 뒤끝)과 모서리 접은 면의 빛을 매끈하게 고친다
# ① 좁은 면은 빛 지도에서 폭이 서너 칸뿐이라 얼룩진다 → 면마다 길이 방향으로 완만한 식을 맞춰 다시 칠한다
_is=m('isl'); _t=np.where(_is)[0]; _key={}
for t in _t: _key.setdefault(tuple(np.round(fn[t],1)+0.)+(round(float(fn[t]@C[t]),3),int(C[t,0]>1.555)-int(C[t,0]<-1.555)),[]).append(t)      # 같은 평면이라도 양 끝판과 가운데는 따로
_n=0; _big=[]
for k,ts in _key.items():
    ts=np.array(ts); q=P[I[ts]].reshape(-1,3); e=q.max(0)-q.min(0); ax=np.argsort(-e); A=ar[ts].sum()
    if A>.004: _big+=[t for t in ts if ar[t]>.0004]
    if not(.004<A<.2 and e[ax[1]]<.07 and k[1]<.9): continue
    if os.environ.get('DBG'): print('묶음',k,'넓이%.4f'%A,'크기',e.round(3),'칸',int((np.isin(M,ts)&cov).sum()))
    w=np.isin(M,ts)&cov
    if w.sum()<12: continue
    X=W[w]; c=(q.max(0)+q.min(0))/2; u=(X[:,ax[0]]-c[ax[0]])/(e[ax[0]]/2); v=(X[:,ax[1]]-c[ax[1]])/max(e[ax[1]]/2,1e-6); B_=np.stack([np.ones_like(u),u,u*u,u**3,v],1)
    for a_,nm_ in((sky,'sky'),(sun,'sun')):
        y=np.load(f'{D}/{nm_}.npy')[w]; l=y.mean(1); top=np.percentile(l,96)+1e-6; y=y*np.minimum(1,top/np.maximum(l,1e-6))[:,None]; ok=abs(v)<.8                # 튀는 점은 눌러 두고, 폭의 가장자리는 옆 면이 섞였을 수 있어 뺀다
        if ok.sum()<8: continue
        k_=np.linalg.lstsq(B_[ok],y[ok],rcond=None)[0]
        a_[w]=np.clip(B_@k_,y[ok].mean(0)*.35,None)
    _n+=1
# 싱크볼 벽 · 바닥도 같은 방법으로(넓어서 두 방향 모두 완만한 식)
_kk={}
for t in np.where(m('steel')&(ar>.004))[0]: _kk.setdefault(tuple(np.round(fn[t],1)+0.)+(round(float(fn[t]@C[t]),3),),[]).append(t)
for k,ts in _kk.items():
    q=P[I[ts]].reshape(-1,3); e=q.max(0)-q.min(0); ax=np.argsort(-e); w=np.isin(M,ts)&cov
    if w.sum()<60: continue
    X=W[w]; c=(q.max(0)+q.min(0))/2; u=(X[:,ax[0]]-c[ax[0]])/(e[ax[0]]/2); v=(X[:,ax[1]]-c[ax[1]])/(e[ax[1]]/2); B_=np.stack([np.ones_like(u),u,v,u*u,u*v,v*v,u**3,v**3],1)
    for a_,nm_ in((sky,'sky'),(sun,'sun')): y=np.load(f'{D}/{nm_}.npy')[w]; l=y.mean(1); top=np.percentile(l,97)+1e-6; y=y*np.minimum(1,top/np.maximum(l,1e-6))[:,None]; ok=(abs(v)<.92)&(abs(u)<.97); k_=np.linalg.lstsq(B_[ok],y[ok],rcond=None)[0]; a_[w]=np.clip(B_@k_,y[ok].mean(0)*.2,None)
print('좁은 면 다시 칠함',_n,'싱크볼 면',len(_kk))
# ② 접은 모서리(폭 1~2mm)와 둥근 귀퉁이: 바로 옆 넓은 면의 빛을 그대로 이어 쓴다
_big=np.array(sorted(set(_big))); _own=np.bincount(M[cov],minlength=len(I)); _small=[t for t in _t if t not in set(_big.tolist()) or (_own[t]<3 and ar[t]<.004)]; _c=0
split(_small,each=True)
for t in _small:
    d=[]
    for b in _big:
        if b==t: continue
        g=fn[b]@fn[t]
        if g<.35: continue
        a0,a1,a2=P[I[b]]; h=abs((C[t]-a0)@fn[b]); p0=C[t]-fn[b]*((C[t]-a0)@fn[b]); e1,e2=a1-a0,a2-a0; G_=np.array([[e1@e1,e1@e2],[e1@e2,e2@e2]]); r=np.linalg.solve(G_,[(p0-a0)@e1,(p0-a0)@e2]); o=max(0,-r[0],-r[1],r.sum()-1)*np.sqrt(ar[b]); d.append((h+o+(1-g)*.01,b))
    if not d: continue
    b=min(d)[1]; a0,a1,a2=P[I[b]]; e1,e2=a1-a0,a2-a0; G_=np.array([[e1@e1,e1@e2],[e1@e2,e2@e2]]); q=P[I[t]]-a0; r=np.linalg.solve(G_,np.stack([q@e1,q@e2])).T; U1[I[t]]=U1[I[b][0]]+r[:,:1]*(U1[I[b][1]]-U1[I[b][0]])+r[:,1:]*(U1[I[b][2]]-U1[I[b][0]]); _c+=1
print('모서리 이어 붙임',_c)
# ③ 그릇과 화분(돌려 깎은 모양): 조각조각 펼쳐 구운 이음매가 줄로 보인다 → 둘레 · 옆선 방향으로 완만한 식을 맞춰, 지도 빈자리에 한 장으로 새로 칠한다
from numpy.polynomial import chebyshev as _ch
_taken=cov.copy()
for _ in range(9): _taken|=np.roll(_taken,1,0)|np.roll(_taken,-1,0)|np.roll(_taken,1,1)|np.roll(_taken,-1,1)
def room_for(h,w):             # 지도에서 비어 있는 네모를 찾는다
    c=np.pad(np.cumsum(np.cumsum(_taken,0),1),((1,0),(1,0))); s_=c[h:,w:]-c[:-h,w:]-c[h:,:-w]+c[:-h,:-w]; z=np.argwhere(s_==0); assert len(z),('빈자리 없음',h,w); return z[0]
def relathe(name,cx,cz,rad,y0,y1,h,w,K=3,Q=9):
    global U1
    ts=np.where(m(name)&(np.hypot(C[:,0]-cx,C[:,2]-cz)<rad)&(C[:,1]>y0)&(C[:,1]<y1))[0]; split(ts,each=True); q=P[I[ts]]; r=np.hypot(q[...,0]-cx,q[...,2]-cz); th=np.arctan2(q[...,2]-cz,q[...,0]-cx)
    # 옆선: 바깥쪽(법선이 밖 · 아래)과 안쪽을 이어 한 줄로 편다
    pr=np.unique(np.round(np.stack([r.reshape(-1),q[...,1].reshape(-1)],1),4),axis=0); nr=((N[I[ts]][...,0]*(q[...,0]-cx)+N[I[ts]][...,2]*(q[...,2]-cz))/np.maximum(r,1e-5)).mean(1); inn=(nr<0)|((fn[ts][:,1]>.6)&(q[...,1].mean(1)<q[...,1].max()-.004)); top=q[...,1].max(); H=top-q[...,1].min()
    lat=np.where(inn[:,None],1+(top-q[...,1])/H*.5+(1-r/r.max())*.5,1-(top-q[...,1])/H*.5-(1-r/r.max())*.5)          # 0 바깥 바닥 → 1 테두리 → 2 안쪽 바닥
    c0=th[:,:1]; th=c0+(th-c0+np.pi)%(2*np.pi)-np.pi; low=r<1e-4; th[low]=np.repeat(th[:,:1],3,1)[low]; base=np.where(th.min(1)<-np.pi,2*np.pi,0)-np.where(th.max(1)>np.pi+1e-6,0,0); th=th+base[:,None]           # 한 바퀴 넘는 면은 이어서
    w_=np.isin(M,ts)&cov; X=W[w_]; tt=M[w_]; pos=np.full(len(I),-1); pos[ts]=np.arange(len(ts)); ii=inn[pos[tt]]; rr=np.hypot(X[:,0]-cx,X[:,2]-cz); la=np.where(ii,1+(top-X[:,1])/H*.5+(1-rr/r.max())*.5,1-(top-X[:,1])/H*.5-(1-rr/r.max())*.5); ph=np.arctan2(X[:,2]-cz,X[:,0]-cx)
    def basis(ph,la): F=[np.ones_like(ph)]+[f(k*ph) for k in range(1,K+1) for f in(np.cos,np.sin)]; T=_ch.chebvander(la-1,Q); return np.concatenate([F[0][:,None]*T]+[f_[:,None]*T[:,:Q-3] for f_ in F[1:]],1)
    B_=basis(ph,la); y0_,x0_=room_for(h,w); _taken[max(0,y0_-9):y0_+h+9,max(0,x0_-9):x0_+w+9]=True
    gy,gx=np.meshgrid(np.arange(h),np.arange(w),indexing='ij'); G=basis(((gx+.5-4)/(w-8)*2.5-1.25).reshape(-1)*np.pi,np.clip((gy+.5-3)/(h-6),0,1).reshape(-1)*2)
    for a_,nm_ in((sky,'sky'),(sun,'sun')):
        y=np.load(f'{D}/{nm_}.npy')[w_]; l=y.mean(1); tp=np.percentile(l,98)+1e-6; y=y*np.minimum(1,tp/np.maximum(l,1e-6))[:,None]; R_=np.eye(B_.shape[1])*len(y)*2e-4; k_=np.linalg.solve(B_.T@B_+R_,B_.T@y); a_[y0_:y0_+h,x0_:x0_+w]=np.clip(G@k_,.03,None).reshape(h,w,3)
    cov[y0_:y0_+h,x0_:x0_+w]=True; M[y0_:y0_+h,x0_:x0_+w]=ts[0]
    U1[I[ts]]=np.stack([(x0_+4+(th/np.pi+1.25)/2.5*(w-8))/R,(y0_+3+np.clip(lat,0,2)/2*(h-6))/R],2); print('다시 칠한 그릇',name,len(ts),'칸',int(w_.sum()),'자리',(y0_,x0_))
relathe('ceramic',.02,-8.88,.25,1.2199,1.40,56,150)
relathe('ceramic',-5.12,-12.95,.6,.29,.9,36,96)
# 커튼: 주름마다 조각나 구워져 모서리에 검은 점이 남는다 → 주름 기둥 하나에 지도 한 칸씩, 높이로는 완만하게 새로 칠한다
def recurtain(ax,lo,hi,n,out,h=12):      # ax 0: x 를 따라, 2: z 를 따라
    b=2-ax; q0=C[:,ax]; ts=np.where(m('curtain')&(q0>lo-.01)&(q0<hi+.01)&((abs(C[:,2]+1.57)<.2) if ax==0 else (C[:,0]<-6)))[0]; split(ts,each=True); s0=P[I[ts]][...,ax]; y=P[I[ts]][...,1]; ya,yb=y.min(),y.max(); col=np.clip(np.round((s0-lo)/(hi-lo)*n),0,n).astype(int)
    nm=np.zeros((n+1,3)); np.add.at(nm,col.reshape(-1),N[I[ts]].reshape(-1,3)); nm/=np.linalg.norm(nm,axis=1)[:,None]+1e-9
    w_=np.isin(M,ts)&cov; X=W[w_]; nt=fn[M[w_]]; nt=nt*np.sign((nt*nm[np.clip(np.round((X[:,ax]-lo)/(hi-lo)*n),0,n).astype(int)]).sum(1))[:,None]; hh=(X[:,1]-ya)/(yb-ya)*2-1; y0_,x0_=room_for(h+2,n+3); _taken[max(0,y0_-6):y0_+h+8,max(0,x0_-6):x0_+n+9]=True; gh=(np.arange(h+2)-1+.0)/(h-1)*2-1
    for a_,nm_ in((sky,'sky'),(sun,'sun')):
        v=np.load(f'{D}/{nm_}.npy')[w_]; l=v.mean(1); med=np.median(l); v=v*np.minimum(1,med*3.5/np.maximum(l,1e-6))[:,None]; good=l>med*.25; V_=np.zeros((h+2,n+1,3))
        for i in range(n+1):
            ww=np.exp(-((X[:,ax]-(lo+(hi-lo)*i/n))/.03)**2)*np.clip(nt@nm[i],0,1)**3*good+1e-9; A_=np.stack([np.ones_like(hh),hh,hh*hh],1); L_=A_.T@(A_*ww[:,None])+np.diag([1e-6,.02*ww.sum(),.05*ww.sum()]); k_=np.linalg.solve(L_,A_.T@(v*ww[:,None])); V_[:,i]=np.stack([np.ones_like(gh),gh,gh*gh],1)@k_
        V_=np.clip(V_,V_.mean()*.25,None)*(.42 if out else 1.); a_[y0_:y0_+h+2,x0_:x0_+n+3]=np.concatenate([V_[:,:1],V_,V_[:,-1:]],1)
    cov[y0_:y0_+h+2,x0_:x0_+n+3]=True; U1[I[ts]]=np.stack([(x0_+1.5+col)/R,(y0_+1.5+(y-ya)/(yb-ya)*(h-1))/R],2); print('커튼 다시 칠함',len(ts),'기둥',n+1,'자리',(y0_,x0_))
recurtain(0,4.55,6.0,58,True); recurtain(2,-14.05,-12.15,76,False); recurtain(2,-2.55,-1.62,37,False)
# ④ 벽과 같은 자리에 겹친 걸레받이를 3mm 앞으로
_v=np.unique(I[m('char')&(abs(C[:,0]-6.2)<.002)&(C[:,1]<.4)]); P[_v,0]-=.004; print('걸레받이 점',len(_v))
if os.environ.get('DBG'):
    w=np.where(_is&(fn[:,2]<-.9)&(C[:,2]<-9.7)&(ar>.001))[0]
    for t in w:
        z=np.where((M==t)&cov);
        if len(z[0])<4: print('면',t,'칸',len(z[0])); continue
        X=W[z]; o=np.argsort(X[:,0]+X[:,1]); print('면',t,'칸',len(o),'x',X[:,0].min().round(2),X[:,0].max().round(2),'y',X[:,1].min().round(3),X[:,1].max().round(3));
        for a_,nm_ in((sky,'하늘'),(sun,'해')): print('   ',nm_,'고친',a_[z].mean(1)[o][::max(1,len(o)//14)].round(2)); r_=np.load(f'{D}/{"sky" if nm_=="하늘" else "sun"}.npy')[z].mean(1)[o]; print('   ',nm_,'원래',r_[::max(1,len(o)//14)].round(2))

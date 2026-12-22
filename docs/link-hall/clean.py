# 빛 지도 손질: 부재끼리 겹쳐서 검게 구워진 가장자리를 바로 옆 값으로 메운다
import numpy as np, json, sys
def clean(D):
    s=np.load(D+'/static.npz'); G=json.loads(str(s['groups'])); P,N,U,I=s['p'],s['n'],s['u1'],s['idx'].reshape(-1,3); names=[g[0] for g in G]; mat=np.zeros(len(I),np.int16)
    for k,(n,a,c) in enumerate(G): mat[a//3:(a+c)//3]=k
    R=np.load(D+'/sky_dn.npy').shape[0]; W=np.full((R,R,3),np.nan,np.float32); NN=np.zeros((R,R,3),np.float32); M=np.full((R,R),-1,np.int16)
    for t,(a,b,c) in enumerate(I):
        q=U[[a,b,c]]*R-.5; x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0); x1,y1=np.minimum(np.ceil(q.max(0)).astype(int),R-1)
        d=(q[1,0]-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(q[1,1]-q[0,1])
        if abs(d)<1e-9: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); w1=((X-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(Y-q[0,1]))/d; w2=((q[1,0]-q[0,0])*(Y-q[0,1])-(X-q[0,0])*(q[1,1]-q[0,1]))/d; w0=1-w1-w2; e=-.02; ok=(w0>=e)&(w1>=e)&(w2>=e)
        if not ok.any(): continue
        yy,xx=Y[ok],X[ok]; W[yy,xx]=w0[ok][:,None]*P[a]+w1[ok][:,None]*P[b]+w2[ok][:,None]*P[c]; NN[yy,xx]=N[a]; M[yy,xx]=mat[t]
    cov=M>=0; x,y,z=W[...,0],W[...,1],W[...,2]; nx,ny,nz=NN[...,0],NN[...,1],NN[...,2]; m=lambda n:M==names.index(n)
    with np.errstate(invalid='ignore'):
        bad=(abs(x+4)<.02)&(y>9.13)&(y<9.32)&(abs(nx)>.9)
        bad|=(abs(abs(x)-4)<.02)&(y>10.34)&(abs(nx)>.9)&((z>-11.95)|(y<10.5))
        bad|=m('plaster')&(abs(nz)>.9)&(y>10.35)&(y<10.47)&(z>-11.8)
        foot=np.zeros_like(cov)
        for k in range(-4,3): b=k*3.2+1.6; foot|=(-z>b+.45-.045)&(-z<b+1.15+.045)
        bad|=m('plaster')&(abs(y-10.4)<.01)&(ny<-.9)&foot
        bad|=m('env')&(y<.03)&(abs(ny)<.5)
        bad|=m('floor')&(ny>.9)&(abs(y-.15)<.01)&(z<-6.915)
        bad|=m('floor')&(abs(nz)>.9)&(abs(z+6.95)<.02)&(y<.18); bad|=m('floor')&(abs(nz)>.9)&(abs(z+6.4)<.02)&(y<.03)
        wall=m('WM105')&(nz>.9)&(abs(z+12.55)<.02); ex=abs((x/1.6+.5)%1-.5)*1.6; ey=abs(((y-.3)/3.2+.5)%1-.5)*3.2; bad|=wall&((ex<.05)|((ey<.05)&(y>.6)))
    bad&=cov; print('texels',cov.sum(),'bad',bad.sum()); out={}
    for n in('sky','sun'):
        a=np.load(f'{D}/{n}_dn.npy').astype(np.float32); good=cov&~bad; v=np.where(good[...,None],a,0)
        for it in range(60):
            need=(bad|(~cov if it<5 else False))&~good
            if it>=5: need=bad&~good
            if not need.any(): break
            acc=np.zeros_like(v); cnt=np.zeros((R,R),np.float32)
            for dy,dx in((0,1),(0,-1),(1,0),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)):
                g=np.roll(good,(dy,dx),(0,1)); acc+=np.roll(v,(dy,dx),(0,1))*g[...,None]; cnt+=g
            f=need&(cnt>0); v[f]=acc[f]/cnt[f][:,None]; good=good|f
        v[~good]=a[~good]; np.save(f'{D}/{n}_cl.npy',v)
if __name__=='__main__': clean(sys.argv[1])

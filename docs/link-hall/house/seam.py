# 빛 지도 경계 정리(얇은 면에 옆 칸의 어둠이 섞이는 것을 없앤다): python3 seam.py 빛폴더 → *_dn.npy 를 고쳐 *_fx.npy
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import numpy as np, ctypes, sys, time
D=sys.argv[1]; L=ctypes.CDLL('./seam.so'); s=np.load(D+'/static.npz'); U=s['u1'].astype(np.float32); I=s['idx'].astype(np.int64).reshape(-1,3); P=s['p']
_,w=np.unique(np.concatenate([np.round(P*2000),np.round(U*20000)],1).astype(np.int64),axis=0,return_inverse=True); T=w.reshape(-1)[I]
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
e=np.concatenate([T[:,[0,1]],T[:,[1,2]]]); n=w.max()+1; k,lab=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False); id_=(lab[T[:,0]]+1).astype(np.int32); print('조각',k)
R=np.load(D+'/sky_dn.npy',mmap_mode='r').shape[0]; uv=U[I].reshape(-1,6).copy(); a=np.zeros((R,R),np.int32); b=np.zeros((R,R),np.int32); p=lambda x:x.ctypes.data_as(ctypes.c_void_p); t=time.time()
L.raster(R,len(I),p(uv),p(id_),p(a),p(b))
for m in('sky','sun','lamp'):
    raw=np.minimum(np.load(f'{D}/{m}.npy'),14).astype(np.float32)[...,:3].copy(); dn=np.load(f'{D}/{m}_dn.npy').astype(np.float32)[...,:3].copy(); c=np.zeros(4,np.int32); L.fix(R,p(a),p(b),p(raw),p(dn),p(c)); np.save(f'{D}/{m}_fx.npy',dn); print(m,'가장자리',c[1],'여백',c[0],'얇은 곳',c[2],round(time.time()-t,1),'s')

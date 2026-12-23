# 스캔한 나무의 잎을 하나하나 떼어 "사각 잎 한 장"으로 줄인다: 자리 · 방향 · 크기 · 사진 속 위치
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import bpy,sys,numpy as np
f,objn,mat=sys.argv[1:4]; out=sys.argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f)
o=next(x for x in bpy.data.objects if x.type=='MESH' and x.name.startswith(objn)); me=o.data; me.calc_loop_triangles()
co=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); T=np.zeros(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',T); T=T.reshape(-1,3); L=np.zeros(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('loops',L); L=L.reshape(-1,3); M=np.zeros(len(me.loop_triangles),np.int32); me.loop_triangles.foreach_get('material_index',M)
uv=np.zeros(len(me.loops)*2,np.float32); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); names=[m.name for m in me.materials]; print(names,[int((M==i).sum()) for i in range(len(names))])
np.savez(out,co=co,T=T,M=M,uv=uv[L].reshape(-1,3,2),names=names)
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
k=T[M==names.index(mat)]; _,w=np.unique(np.round(co*1e5).astype(np.int64),axis=0,return_inverse=True); w=w.reshape(-1); kk=w[k]; n=w.max()+1
g=coo_matrix((np.ones(len(kk)*2),(np.r_[kk[:,0],kk[:,1]],np.r_[kk[:,1],kk[:,2]])),shape=(n,n)); nc,lab=connected_components(g,directed=False); c=lab[kk[:,0]]; u,cnt=np.unique(c,return_counts=True); print('덩어리',len(u),'삼각형/덩어리',np.percentile(cnt,[5,50,95,100]))
U=uv[L[M==names.index(mat)]]; ids=np.searchsorted(u,c); lo=np.full((len(u),2),9.); hi=np.full((len(u),2),-9.); np.minimum.at(lo,ids,U.min(1)); np.maximum.at(hi,ids,U.max(1)); r=np.round(np.concatenate([lo,hi],1),2); q,cc=np.unique(r,axis=0,return_counts=True); o_=np.argsort(-cc); print('사진 속 잎 종류',len(q)); print(np.c_[q[o_][:14],cc[o_][:14]])
P0=np.full((len(u),3),9e9); P1=-P0; V=co[k]; np.minimum.at(P0,ids,V.min(1)); np.maximum.at(P1,ids,V.max(1)); s=np.linalg.norm(P1-P0,axis=1); print('크기',np.percentile(s,[5,50,95]))

# 같은 자리에 같은 방향으로 겹친 면을 찾는다(까맣게 깨져 보이는 원인)
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import sys; import build_house as B, bpy, numpy as np, collections
from mathutils.bvhtree import BVHTree; from mathutils import Vector
B.reset(); B.materials(); B.house(); obs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials[0].name not in('pane','fire','water')]
V=[];F=[];W=[];n=0; cnt=collections.Counter()
for k,o in enumerate(obs):
    me=o.data; cnt[me.materials[0].name]+=sum(len(p.vertices)-2 for p in me.polygons); V+=[v.co.copy() for v in me.vertices]; F+=[[i+n for i in p.vertices] for p in me.polygons]; W+=[(k,p.material_index) for p in me.polygons]; n+=len(me.vertices)
t=BVHTree.FromPolygons(V,F); print('삼각형',sum(len(f)-2 for f in F),cnt.most_common(14)); hit=collections.defaultdict(lambda:[0,None])
rng=np.random.default_rng(0)
for i,f in enumerate(F):
    P=[V[j] for j in f]; c=sum(P,Vector())/len(P); a=(P[1]-P[0]).cross(P[2]-P[0]); ar=a.length
    if ar<4e-4: continue
    N=a.normalized(); S=[c]+[P[j]*.8+c*.2 for j in range(len(P))]
    if ar>.5: S+=[sum((p*w for p,w in zip(P,rng.dirichlet([1]*len(P)))),Vector()) for _ in range(40)]
    for q in S:
        h=t.ray_cast(q+N*.0016,-N,.0032)
        # 두 번째로 맞는 면
        o=q+N*.0016; d=0.
        for _ in range(4):
            loc,no,idx,dist=t.ray_cast(o,-N,.0032-d)
            if loc is None: break
            if idx!=i and W[idx][0]!=W[i][0] and no.dot(N)>.995:
                k=tuple(sorted((W[i][0],W[idx][0]))); hit[k][0]+=1; hit[k][1]=tuple(round(x,2) for x in q); break
            o=loc-N*1e-5; d+=dist+1e-5
for (a,b),(c,p) in sorted(hit.items(),key=lambda x:-x[1][0])[:70]: A,Bb=obs[a],obs[b]; print(c,p,A.name.split('.')[0]+':'+A.data.materials[0].name,'|',Bb.name.split('.')[0]+':'+Bb.data.materials[0].name)
print('겹친 쌍',len(hit))

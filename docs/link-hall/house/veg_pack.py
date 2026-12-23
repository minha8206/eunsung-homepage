# 스캔한 나무 · 관목 · 풀(Poly Haven, CC0) → 웹용: 줄기는 줄인 형상, 잎은 "사진 붙인 사각 잎" 여러 장
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import bpy,numpy as np,cv2,struct,json,gzip,os,sys
from PIL import Image
Z=HERE+'/src/'; OUT=ROOT+'/scandi/link/house/'
def q3(P,s): return np.round(P*s).astype(np.int16)
def comps(T,n):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    g=coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),shape=(n,n)); return connected_components(g,directed=False)[1]
def leaves(npz,mats,pick=None):
    """잎 덩어리마다 (사진 좌표 → 공간) 관계를 구해 네모 한 장으로 바꾼다"""
    d=np.load(npz); nm=list(d['names']); co=d['co']; out=[]
    for m in mats:
        k=d['M']==nm.index(m); T=d['T'][k]; U=d['uv'][k]; _,w=np.unique(np.round(co*1e5).astype(np.int64),axis=0,return_inverse=True); w=w.reshape(-1); lab=comps(w[T],w.max()+1)[w[T[:,0]]]; o=np.argsort(lab,kind='stable'); lab=lab[o]; T=T[o]; U=U[o]; cut=np.r_[0,np.flatnonzero(np.diff(lab))+1,len(lab)]
        for a,b in zip(cut,cut[1:]):
            P=co[T[a:b].reshape(-1)]; u=U[a:b].reshape(-1,2); lo,hi=u.min(0),u.max(0); A=np.c_[u-(lo+hi)/2,np.ones(len(u))]; s,res,rk,_=np.linalg.lstsq(A,P,rcond=None)
            if rk<3: continue
            if 'tree2' in npz and (lo[0]>.86 or (lo[0]>.75 and hi[1]<.3) or (lo[0]>.45 and hi[1]<.45 and lo[1]<.05)): continue      # 원통으로 된 작은 가지는 뺀다
            out.append(np.r_[s[2],s[0]*(hi[0]-lo[0])/2,s[1]*(hi[1]-lo[1])/2,lo,hi])
    return np.array(out,np.float32)       # 자리3 · 가로3 · 세로3 · 사진 상자4
def sprites(L):
    r=np.round(L[:,9:13]*64)/64; u,i,c=np.unique(r,axis=0,return_inverse=True,return_counts=True); i=i.reshape(-1); B=np.stack([np.r_[L[i==k][:,9:11].min(0),L[i==k][:,11:13].max(0)] for k in range(len(u))]); return B,i,c
def occ(P,R=.42):
    from scipy.spatial import cKDTree; t=cKDTree(P); n=np.array([len(x) for x in t.query_ball_point(P[::1],R*.5)],np.float32); c=P.mean(0); d=np.linalg.norm((P-c)/np.maximum(P.std(0)*2.1,1e-3),axis=1); return np.clip(.35+.65*np.clip(d,0,1)**1.4-.18*np.clip(n/np.percentile(n,90),0,1),.2,1)
def stem(f,obj,mats,target):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); o=next(x for x in bpy.data.objects if x.type=='MESH' and x.name.startswith(obj)); R=[]
    for m,tg in zip(mats,target):
        me=o.data.copy(); q=bpy.data.objects.new('q',me); bpy.context.scene.collection.objects.link(q); ix=[x.name for x in me.materials].index(m); import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm,geom=[g for g in bm.faces if g.material_index!=ix],context='FACES'); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-5); n=len(bm.faces); bm.to_mesh(me); bm.free()
        md=q.modifiers.new('d','DECIMATE'); md.ratio=min(1,tg/n); e=bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); e.calc_loop_triangles(); uv=e.uv_layers[0].data; P=[];N=[];U=[];I={};idx=[]
        for t in e.loop_triangles:
            for l,v in zip(t.loops,t.vertices):
                k=(v,round(uv[l].uv[0],3),round(uv[l].uv[1],3))
                if k not in I: I[k]=len(P); P.append(e.vertices[v].co[:]); N.append(e.vertices[v].normal[:]); U.append(uv[l].uv[:])
                idx.append(I[k])
        R.append((np.array(P,np.float32),np.array(N,np.float32),np.array(U,np.float32),np.array(idx,np.int64))); print(m,n,'→',len(idx)//3,'면',len(P),'점')
    return R
yup=lambda a:np.stack([a[...,0],a[...,2],-a[...,1]],-1)
meta={'v':{}}; bufs={}; rng=np.random.default_rng(3)
def put(name,L,B,ids,St,keep,scale=7000.):
    p=rng.permutation(len(L))[:keep]; L=L[p]; ids=ids[p]; oc=occ(L[:,:3]); X=yup(L[:,3:6]); Y=yup(L[:,6:9]); a=np.zeros((len(L),4),np.int16); a[:,:3]=q3(yup(L[:,:3]),scale); a[:,3]=ids*256+np.round(oc*255).astype(int)
    def dirs(V): n=np.linalg.norm(V,axis=1); o=np.zeros((len(V),4),np.int8); o[:,:3]=np.round(V/np.maximum(n,1e-9)[:,None]*127); o[:,3]=np.clip(np.round(n/.14*127),1,127); return o
    bufs[name+'c']=a; bufs[name+'x']=dirs(X); bufs[name+'y']=dirs(Y); P=np.concatenate([s[0] for s in St]); N=np.concatenate([s[1] for s in St]); U=np.concatenate([s[2]*[1,1] for s in St]); mi=np.concatenate([np.full(len(s[0]),i) for i,s in enumerate(St)]); off=np.cumsum([0]+[len(s[0]) for s in St]); I=np.concatenate([s[3]+off[i] for i,s in enumerate(St)])
    if len(St)>1:     # 가지를 줄이다 납작하게 뭉개진 조각은 뺀다(나무에 종이가 걸린 것처럼 보인다)
        T=I.reshape(-1,3); t=P[T]; e=np.max([np.linalg.norm(t[:,a]-t[:,b],axis=1) for a,b in((0,1),(1,2),(2,0))],0); alt=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/np.maximum(e,1e-9); I=T[(mi[T[:,0]]==0)|(alt<.045)].reshape(-1); print('뺀 조각',len(T)-len(I)//3)
    b=np.zeros((len(P),4),np.int16); b[:,:3]=q3(yup(P),scale); b[:,3]=mi; n=np.zeros((len(P),4),np.int8); n[:,:3]=np.round(yup(N)*127); bufs[name+'p']=b; bufs[name+'n']=n; bufs[name+'u']=np.clip(np.round(U*4096),-32767,32767).astype(np.int16); bufs[name+'i']=I.astype(np.uint16); meta['v'][name]=dict(s=scale,box=np.round(B,4).tolist(),n=len(L)); print(name,'잎',len(L),'줄기',len(I)//3)
# 나무
L=leaves('tree2_raw.npz',['tree_small_02_leaves']); B,ids,c=sprites(L); print('나무 잎 종류',len(B),c)
f=Z+'polyhaven-models-nature-5/tree_small_02/1k/tree_small_02_1k.gltf'; St=stem(f,'tree_small',['tree_small_02_trunk','tree_small_02_branches'],[2200,5200]); put('t',L,B,ids,St,30000)
f=Z+'polyhaven-models-nature-5/searsia_lucida/1k/searsia_lucida_1k.gltf'
for nme,q in(('a','a'),('b','c'),('c','e')):
    if not os.path.exists(f'shrub_{q}.npz'): continue
    L=leaves(f'shrub_{q}.npz',['searsia_lucida_leaves','searsia_lucida_twigs']); B,ids,c=sprites(L); St=stem(f,'searsia_lucida_'+q,['searsia_lucida'],[700]); put(nme,L,B,ids,St,99999)
# 풀 포기(형상 그대로)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=Z+'polyhaven-models-nature-2/grass_medium_01/1k/grass_medium_01_1k.gltf')
for k,on in(('g','grass_medium_01_tall_a'),('h','grass_medium_01_tall_c'),('j','grass_medium_01_small_b')):
    o=next(x for x in bpy.data.objects if x.name.startswith(on)); e=o.data; e.calc_loop_triangles(); uv=e.uv_layers[0].data; I={};P=[];N=[];U=[];idx=[]
    for t in e.loop_triangles:
        for l,v in zip(t.loops,t.vertices):
            kk=(v,l)
            if v not in I: I[v]=len(P); P.append(e.vertices[v].co[:]); N.append(e.vertices[v].normal[:]); U.append(uv[l].uv[:])
            idx.append(I[v])
    b=np.zeros((len(P),4),np.int16); b[:,:3]=q3(yup(np.array(P)),60000); n=np.zeros((len(P),4),np.int8); n[:,:3]=np.round(yup(np.array(N))*127); bufs[k+'p']=b; bufs[k+'n']=n; bufs[k+'u']=np.round(np.array(U)*4096).astype(np.int16); bufs[k+'i']=np.array(idx,np.uint16); print(on,len(idx)//3)
def write(path,meta,bufs):
    off=0; parts=[]; meta['b']={}
    for k,a in bufs.items():
        a=np.ascontiguousarray(a); pad=(-off)%4; off+=pad; parts.append(b'\0'*pad); meta['b'][k]=[off,int(a.size),{'float32':'f','uint16':'H','int16':'h','int8':'b','uint8':'B','uint32':'I'}[a.dtype.name]]; b=a.tobytes(); parts.append(b); off+=len(b)
    j=json.dumps(meta,separators=(',',':')).encode(); j+=b' '*((-(len(j)+4))%4); raw=struct.pack('<I',len(j))+j+b''.join(parts); z=gzip.compress(raw,9,mtime=0); open(path,'wb').write(z); print(path,len(raw)//1024,'→',len(z)//1024,'KB')
write(OUT+'garden.bin',meta,bufs)
# 잎 사진: 윤곽(투명)은 형상에서 얻고, 빈 곳은 잎 색으로 채워 가장자리에 검은 테가 없게
def cutout(img,npz,mats,S,out,q):
    d=np.load(npz); nm=list(d['names']); a=cv2.imread(img)[:,:,::-1]; m=np.zeros((2048,2048),np.uint8)
    for mt in mats:
        U=np.unique(np.round(d['uv'][d['M']==nm.index(mt)].reshape(-1,6),4),axis=0).reshape(-1,3,2)
        for t in U: cv2.fillConvexPoly(m,np.round(np.c_[t[:,0],1-t[:,1]]*2048*8).astype(np.int32),255,shift=3)
    a=cv2.resize(a,(1024,1024)).astype(np.float32); al=cv2.resize(m,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    if 'searsia' in img: al*=np.clip((a.max(2)-14)/20,0,1)
    w=(al>.6).astype(np.float32); w=cv2.erode(w,np.ones((3,3))); f=a*w[...,None]; F=f.copy(); W=w.copy()
    for s in(1.5,3,8,24,80): b=cv2.GaussianBlur(f,(0,0),s); bw=cv2.GaussianBlur(w,(0,0),s); k=(W<=0)&(bw>1e-3); F[k]=(b/np.maximum(bw,1e-5)[...,None])[k]; W[k]=1
    o=np.dstack([F,al*255]).clip(0,255).astype(np.uint8); o=cv2.resize(o,(S,S),interpolation=cv2.INTER_AREA); Image.fromarray(o[:,:,:3]).save(OUT+out+'.webp',quality=q,method=6); Image.fromarray(o[:,:,3]).save(OUT+out+'-a.webp',quality=80,method=6); print(out,os.path.getsize(OUT+out+'.webp')//1024,os.path.getsize(OUT+out+'-a.webp')//1024,'KB')
P5=Z+'polyhaven-models-nature-5/'; cutout(P5+'tree_small_02/1k/textures/tree_small_02_leaves_diff_1k.jpg','tree2_raw.npz',['tree_small_02_leaves'],1024,'leaf-t',80); cutout(P5+'searsia_lucida/1k/textures/searsia_lucida_diff_1k.jpg','shrub_a.npz',['searsia_lucida_leaves','searsia_lucida_twigs'],1024,'leaf-s',80)
def jpg(p,out,S=512,q=82): a=Image.open(p).convert('RGB').resize((S,S),Image.LANCZOS); a.save(OUT+out,quality=q,method=6); print(out,os.path.getsize(OUT+out)//1024,'KB')
jpg(P5+'tree_small_02/1k/textures/tree_small_02_diff_1k.jpg','bark.webp'); jpg(Z+'polyhaven-models-nature-2/grass_medium_01/1k/textures/grass_medium_01_diff_1k.jpg','tuft.webp')

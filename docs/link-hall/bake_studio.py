# 360° 전용 방의 빛 계산: sky(하늘빛 + 매입등 · 간접조명, 직접+간접) · sun(햇빛이 튕긴 빛). 사용: python bake_studio.py 1536 64 bakes
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(os.path.dirname(HERE)); sys.path[:0]=[HERE+'/house',HERE]
import bpy,bmesh,numpy as np,time,sys,json,math,os

import studio as R, build as B, build_house as H
from mathutils import Vector
RES=int(sys.argv[1]); SPP=int(sys.argv[2]); D=sys.argv[3]; ONLY=sys.argv[4].split(',') if len(sys.argv)>4 else ['sky','sun']; os.makedirs(D,exist_ok=True)
H.reset(); R.materials(); R.studio(); sc=bpy.context.scene
for m in bpy.data.materials:
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Metallic'].default_value=0; b.inputs['Specular IOR Level'].default_value=.22; b.inputs['Emission Strength'].default_value=0
obs=[o for o in sc.objects if o.type=='MESH' and o.data.materials[0].name!='pool']; pool=[o for o in sc.objects if o.type=='MESH' and o.data.materials[0].name=='pool']
bpy.ops.object.select_all(action='DESELECT')
for o in obs: o.select_set(True)
bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.view_layer.objects.active; o.name='static'; me=o.data; names=[m.name for m in me.materials]
bm=bmesh.new(); bm.from_mesh(me)
def hid(f):
    n=f.normal; c=f.calc_center_median(); m=names[f.material_index].split('.')[0]
    if f.calc_area()<1e-9: return True
    if n.z<-.9 and c.z<R.F0+.012: return True                       # 바닥에 붙은 밑면
    if m=='swall' and (n.y>.9 or n.x>.9): return True               # 벽 뒤쪽
    if m=='swall' and abs(n.z)>.9 and c.z>R.ZC: return True
    return False
k=[f for f in bm.faces if hid(f)]; print('faces',len(bm.faces),'hidden',len(k)); bmesh.ops.delete(bm,geom=k,context='FACES'); bm.to_mesh(me); bm.free()
lm=me.uv_layers.new(name='lm'); me.uv_layers.active=lm
SM={'glow','char','book','mark'}; IZ=B.IZ
def share(mn,c,A,nz):      # 면마다 빛 지도에서 차지할 크기: 아일랜드와 바닥은 크게, 천장 · 바깥 · 안 보이는 데는 작게
    if mn=='terr': return .30
    if mn=='isl': return 2.6 if A<.16 else 2.4 if (c.z>IZ-.01 or abs(c.y-B.IY0)<.01 or abs(abs(c.x)-B.IX)<.01) else .9
    if mn=='plaster': return .42
    if mn=='swall': return .62 if A>.4 else 1.
    if mn=='slat': return .6
    if mn=='curtain': return .45
    if mn=='floor': return .95
    if mn=='bronze': return .5 if c.z<3.7 and (c.y<1.6 or abs(c.x+6.4)<.2 or c.x>6.) else 2.4 if A<.1 else .5
    if mn in('steel','glass'): return 1.5
    if mn=='white': return 1.5
    if mn=='char': return .3 if A>.3 else .7
    if mn in SM: return .8
    if mn=='cab': return .85 if A>.12 else 1.2
    if mn=='ctop': return 1.1
    if mn in('fabric','linen','taupe','sage'): return 1.35
    return 1.8 if A<.5 else 1.4 if A<3 else 1.
def unwrap(res):
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(64),island_margin=.0,area_weight=0,correct_aspect=False,scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    bm=bmesh.new(); bm.from_mesh(me); L=bm.loops.layers.uv['lm']; bm.faces.ensure_lookup_table(); seen=set(); n=0
    for f0 in bm.faces:
        if f0.index in seen: continue
        st=[f0]; isl=[]; seen.add(f0.index)
        while st:
            f=st.pop(); isl.append(f)
            for l in f.loops:
                for l2 in l.edge.link_loops:
                    g=l2.face
                    if g.index in seen: continue
                    a={l.vert:l[L].uv,l.link_loop_next.vert:l.link_loop_next[L].uv}; b={l2.vert:l2[L].uv,l2.link_loop_next.vert:l2.link_loop_next[L].uv}
                    if all((a[v]-b[v]).length<1e-6 for v in a if v in b): seen.add(g.index); st.append(g)
        A=sum(f.calc_area() for f in isl) or 1e-9; c=sum((f.calc_center_median()*f.calc_area() for f in isl),start=Vector((0,0,0)))/A; k=share(names[isl[0].material_index].split('.')[0],c,A,isl[0].normal.z)
        uv=[l[L].uv for f in isl for l in f.loops]; m=sum(uv,start=Vector((0,0)))/len(uv)
        for u in uv: u[:]=(m+(u-m)*k)[:]
        n+=1
    bm.to_mesh(me); bm.free()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); t=time.time()
    bpy.ops.uv.pack_islands(rotate=True,rotate_method='CARDINAL',scale=True,margin_method='FRACTION',margin=2.4/res,shape_method='CONCAVE' if n<6000 else 'AABB'); bpy.ops.object.mode_set(mode='OBJECT')
    uv=np.zeros(len(me.loops)*2,np.float32); me.uv_layers['lm'].data.foreach_get('uv',uv); me.calc_loop_triangles(); tri=np.array([t.loops[:] for t in me.loop_triangles]); U=uv.reshape(-1,2)[tri]; e1=U[:,1]-U[:,0]; e2=U[:,2]-U[:,0]; ua=abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])/2; V=np.array([v.co[:] for v in me.vertices])[np.array([l.vertex_index for l in me.loops])[tri]]; ar=np.linalg.norm(np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0]),axis=1)/2
    print('islands',n,'pack %.0fs'%(time.time()-t),'fill %.2f'%ua.sum(),'바닥 1m 에 %.0f칸'%(res*np.sqrt(ua.sum()/ar.sum())),flush=True); return uv,tri
def export():
    N=len(me.loops); vi=np.zeros(N,np.int32); me.loops.foreach_get('vertex_index',vi); co=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); P=co.reshape(-1,3)[vi]
    nr=np.array([c.vector[:] for c in me.corner_normals],np.float32); u0=np.zeros(N*2,np.float32); me.uv_layers['uv'].data.foreach_get('uv',u0); u0=u0.reshape(-1,2); u1=uv.reshape(-1,2)
    mi=np.array([t.material_index for t in me.loop_triangles]); order=[];groups=[];pos=0
    nm=np.array([n.split('.')[0] for n in names])[mi]                  # build.py 와 집의 재질 이름이 겹치면 하나로 합친다(bronze · bronze.001)
    for g in sorted(set(nm)): w=np.where(nm==g)[0]; order.append(w); groups.append((g,pos*3,len(w)*3)); pos+=len(w)
    T=tri[np.concatenate(order)]; P3=np.stack([P[:,0],P[:,2],-P[:,1]],1); N3=np.stack([nr[:,0],nr[:,2],-nr[:,1]],1)
    key=np.concatenate([np.round(P3,3),np.round(N3,1),np.round(u0,3),np.round(u1,4)],1); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); idx=inv[T].reshape(-1)
    np.savez(D+'/static.npz',p=P3[first],n=N3[first],u0=u0[first],u1=u1[first],idx=idx,groups=json.dumps(groups)); print('export v',len(first),'tri',len(T)); print({g:c//3 for g,_,c in groups})
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_denoising=False; cy.max_bounces=8; cy.diffuse_bounces=6; cy.sample_clamp_indirect=6; cy.use_adaptive_sampling=False; sc.render.use_persistent_data=False
def bake(name,flt,res=RES,keep=True,**kw):
    for l in [x for x in sc.objects if x.type=='LIGHT']: bpy.data.objects.remove(l)
    R.lights(**kw); img=bpy.data.images.new(name,res,res,float_buffer=True,alpha=False); img.colorspace_settings.name='Non-Color'
    for m in me.materials: nt=m.node_tree; nd=nt.nodes.get('BK') or nt.nodes.new('ShaderNodeTexImage'); nd.name='BK'; nd.image=img; nt.nodes.active=nd
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; t=time.time(); bpy.ops.object.bake(type='DIFFUSE',pass_filter=flt,margin=4,margin_type='EXTEND',use_clear=True)
    a=np.zeros(res*res*4,np.float32); img.pixels.foreach_get(a); a=a.reshape(res,res,4)[:,:,:3];
    if not keep: return a
    np.save(f'{D}/{name}.npy',a); print(name,'bake %.0fs'%(time.time()-t),'mean',a.mean(),'p99',np.percentile(a,99.5),'max',a.max(),flush=True)
# 먼저 거칠게 구워, 빛이 한 점도 닿지 않는 면(가구끼리 파묻힌 자리)을 찾아 지운다
uv,tri=unwrap(768); cy.samples=16; a0=bake('t0',{'DIRECT','INDIRECT'},res=768,keep=False,sky=1.,sun=0.,lamp=1.); a1=bake('t1',{'DIRECT','INDIRECT'},res=768,keep=False,sky=0.,sun=1.,lamp=0.); A=(a0+a1).mean(2); w=np.random.default_rng(0).dirichlet([.7,.7,.7],40); q=np.einsum('kj,tjd->tkd',w,uv.reshape(-1,2)[tri]); j=np.clip((q*768).astype(int),0,767); lum=A[j[...,1],j[...,0]].max(1); pi=np.array([t.polygon_index for t in me.loop_triangles]); lit=np.zeros(len(me.polygons)); np.maximum.at(lit,pi,lum)
bm=bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); k=[f for f in bm.faces if lit[f.index]<.002]; print('faces',len(bm.faces),'빛이 닿지 않는 면',len(k),{n:sum(1 for f in k if names[f.material_index].split('.')[0]==n) for n in sorted({names[f.material_index].split('.')[0] for f in k})}); bmesh.ops.delete(bm,geom=k,context='FACES'); bm.to_mesh(me); bm.free()
uv,tri=unwrap(RES); export(); cy.samples=SPP
if 'sky' in ONLY: bake('sky',{'DIRECT','INDIRECT'},sky=1.,sun=0.,lamp=1.)
if 'sun' in ONLY: bake('sun',{'INDIRECT'},sky=0.,sun=1.,lamp=0.)

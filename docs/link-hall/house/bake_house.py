# 빛 계산: 하늘빛(sky) · 햇빛이 튕긴 빛(sun) · 실내 조명(lamp) 세 장
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import bpy, bmesh, numpy as np, time, sys, json, math, os
import build_house as B
from mathutils import Vector
RES=int(sys.argv[1]); SPP=int(sys.argv[2]); D=sys.argv[3]; ONLY=sys.argv[4].split(',') if len(sys.argv)>4 else ['sky','sun','lamp']; os.makedirs(D,exist_ok=True)
B.reset(); B.materials(); B.house(); sc=bpy.context.scene
for m in bpy.data.materials:
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Metallic'].default_value=0; b.inputs['Specular IOR Level'].default_value=.2; b.inputs['Emission Strength'].default_value=0
def room(c):   # 블렌더 좌표
    x,y,z=c
    if y>11.25 and abs(x)<7.2 and y<20.85 and z>-.02: return 'H'
    if z<-.015 or y<-.12: return 'X'
    if -7.1<=x<=7.1 and y<11.4: return 'L'
    if 7.1<x<10.2 and z>3.29 and y<11.3: return 'L'
    if x<-7.1 and x>-19.25 and y<9.25: return 'K'
    if 7.1<x<16.1 and y<8.25: return 'B'
    if 16.1<=x<23.3 and y<8.25: return 'W'
    return 'X'
# 유리 · 수영장 물 · 불꽃은 따로 내보낸다(빛 지도 없음)
pv=[]; 
for o in list(sc.objects):
    if o.type!='MESH': continue
    n=o.data.materials[0].name
    if n=='pane' and o.name.startswith('rail') or n=='pane':
        o.data.calc_loop_triangles()
        for t in o.data.loop_triangles: pv.append([[*o.data.vertices[i].co] for i in t.vertices])
        bpy.data.objects.remove(o)
    elif n=='fire' or (n=='water' and o.data.vertices[0].co.z<0): bpy.data.objects.remove(o)
np.save(D+'/pane.npy',np.array(pv,np.float32)); print('pane tris',len(pv))
obs=[o for o in sc.objects if o.type=='MESH']
for o in obs: o.select_set(True)
bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.view_layer.objects.active; o.name='static'; me=o.data
bm=bmesh.new(); bm.from_mesh(me); nm=[m.name for m in me.materials]
def hid(f):
    n=f.normal; c=f.calc_center_median()
    if n.z<-.9 and -.13<c.z<.03: return True
    if n.z>.9 and (c.z>6.6 or c.z>3.32 and not(-7.3<c.x<10.2 and c.y<11.5)): return True                     # 지붕 윗면
    if f.calc_area()<1e-9: return True
    if n.y>.9 and c.y>11.05 and c.y<11.12 and nm[f.material_index]=='art': return True
    return False
k=[f for f in bm.faces if hid(f)]; print('faces',len(bm.faces),'hidden',len(k)); bmesh.ops.delete(bm,geom=k,context='FACES'); bm.to_mesh(me); bm.free()
lm=me.uv_layers.new(name='lm'); me.uv_layers.active=lm
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.0,area_weight=0,correct_aspect=False,scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
bm=bmesh.new(); bm.from_mesh(me); L=bm.loops.layers.uv['lm']; bm.faces.ensure_lookup_table(); seen=set(); n=0; names=[m.name for m in me.materials]
SM={'lemon','coffee','sign','bronze','glow','steel','char','book','green','black'}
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
    A=sum(f.calc_area() for f in isl) or 1e-9; c=sum((f.calc_center_median()*f.calc_area() for f in isl),start=Vector((0,0,0)))/A; mn=names[isl[0].material_index]; r=room(c); nz=isl[0].normal.z; k=1.
    if r=='X': k=.05 if mn=='hill' else .10 if mn in('lawn','gravel') else .22 if mn in('terr','plaster') else .4
    elif mn in SM: k=.75
    elif mn=='plaster': k=.62 if nz<-.8 else .72          # 천장 · 벽은 빛이 완만하다
    elif mn=='curtain': k=.42
    elif mn in('floor','lfloor','bfloor','bwood') and A>8: k=1.12
    elif mn in('art','lwall','head','bwall','splash') : k=.92
    elif A<.5: k=1.9
    elif A<3: k=1.5
    if r=='L' and c.x>7.25: k*=.6
    if A<.02: k=min(k,1.4)
    uv=[l[L].uv for f in isl for l in f.loops]; m=sum(uv,start=Vector((0,0)))/len(uv)
    for u in uv: u[:]=(m+(u-m)*k)[:]
    n+=1
bm.to_mesh(me); bm.free(); print('islands',n)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); t=time.time()
bpy.ops.uv.pack_islands(rotate=True,rotate_method='CARDINAL',scale=True,margin_method='FRACTION',margin=2.0/RES,shape_method='AABB' if n>9000 else 'CONCAVE'); print('pack %.0fs'%(time.time()-t))
bpy.ops.object.mode_set(mode='OBJECT')
uv=np.zeros(len(me.loops)*2,np.float32); me.uv_layers['lm'].data.foreach_get('uv',uv); print('uv range',uv.min(),uv.max())
me.calc_loop_triangles(); tri=np.array([t.loops[:] for t in me.loop_triangles]); U=uv.reshape(-1,2)[tri]; e1=U[:,1]-U[:,0]; e2=U[:,2]-U[:,0]; ua=abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum()/2; print('fill %.2f'%ua)
def export():
    N=len(me.loops); vi=np.zeros(N,np.int32); me.loops.foreach_get('vertex_index',vi); co=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); P=co.reshape(-1,3)[vi]
    nr=np.array([c.vector[:] for c in me.corner_normals],np.float32); u0=np.zeros(N*2,np.float32); me.uv_layers['uv'].data.foreach_get('uv',u0); u0=u0.reshape(-1,2); u1=uv.reshape(-1,2)
    mi=np.array([t.material_index for t in me.loop_triangles]); C=P[tri].mean(1); rm=np.array([room(c) for c in C]); V=P[tri]; ar=np.linalg.norm(np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0]),axis=1)/2; print('area',{r:round(float(ar[rm==r].sum())) for r in 'LKBWHX'})
    key2=np.array([f'{r}:{names[m]}' for r,m in zip(rm,mi)]); gs=sorted(set(key2)); order=[];groups=[];pos=0
    for g in gs: w=np.where(key2==g)[0]; order.append(w); groups.append((g,pos*3,len(w)*3)); pos+=len(w)
    T=tri[np.concatenate(order)]; P3=np.stack([P[:,0],P[:,2],-P[:,1]],1); N3=np.stack([nr[:,0],nr[:,2],-nr[:,1]],1)
    flat=np.isin(np.array(names)[np.repeat(mi,3)[np.argsort(tri.reshape(-1),kind='stable')] if False else 0],[]) if False else None
    key=np.concatenate([np.round(P3,3),np.round(N3,1),np.round(u0,3),np.round(u1,4)],1); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); idx=inv[T].reshape(-1)
    np.savez(D+'/static.npz',p=P3[first],n=N3[first],u0=u0[first],u1=u1[first],idx=idx,groups=json.dumps(groups)); print('export v',len(first),'tri',len(T),len(groups),'groups')
export()
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_denoising=False; cy.max_bounces=8; cy.diffuse_bounces=6; cy.sample_clamp_indirect=6; cy.use_adaptive_sampling=False; sc.render.use_persistent_data=False
def bake(name,flt,**kw):
    for l in [x for x in sc.objects if x.type=='LIGHT']: bpy.data.objects.remove(l)
    B.lights(**kw); img=bpy.data.images.new(name,RES,RES,float_buffer=True,alpha=False); img.colorspace_settings.name='Non-Color'
    for m in me.materials: nt=m.node_tree; nd=nt.nodes.get('BK') or nt.nodes.new('ShaderNodeTexImage'); nd.name='BK'; nd.image=img; nt.nodes.active=nd
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; t=time.time(); bpy.ops.object.bake(type='DIFFUSE',pass_filter=flt,margin=4,margin_type='EXTEND',use_clear=True)
    a=np.zeros(RES*RES*4,np.float32); img.pixels.foreach_get(a); a=a.reshape(RES,RES,4)[:,:,:3]; np.save(f'{D}/{name}.npy',a); print(name,'bake %.0fs'%(time.time()-t),'mean',a.mean(),'p99',np.percentile(a,99.5),'max',a.max(),flush=True)
if 'sky' in ONLY: bake('sky',{'DIRECT','INDIRECT'},sky=1,sun=0,lamp=0)
if 'sun' in ONLY: bake('sun',{'INDIRECT'},sky=0,sun=1,lamp=0)
if 'lamp' in ONLY: bake('lamp',{'DIRECT','INDIRECT'},sky=0,sun=0,lamp=1)

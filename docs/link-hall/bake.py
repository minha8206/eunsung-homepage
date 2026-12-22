import bpy, bmesh, numpy as np, time, sys, json, math
sys.argv=[sys.argv[0]]+sys.argv[1:]
import build as B
RES=int(sys.argv[1]) if len(sys.argv)>1 else 1024; SPP=int(sys.argv[2]) if len(sys.argv)>2 else 64
B.reset(); B.materials(); B.hall()
sc=bpy.context.scene
# 금속도 빛을 받게(굽기용)
for m in bpy.data.materials:
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Metallic'].default_value=0; b.inputs['Specular IOR Level'].default_value=.25
    if m.name=='glow': b.inputs['Emission Strength'].default_value=0
obs=[o for o in sc.objects if o.type=='MESH']
for o in obs: o.select_set(True)
bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.view_layer.objects.active; o.name='static'
me=o.data; print('verts',len(me.vertices),'faces',len(me.polygons),[m.name for m in me.materials])
bm=bmesh.new(); bm.from_mesh(me); nm=[m.name for m in me.materials]
def hid(f):
    n=f.normal; c=f.calc_center_median(); m=nm[f.material_index]
    if m=='WM105' and n.y>.9 and 12.5<c.y<12.6: return True
    if m=='plaster' and n.y<-.9 and abs(c.y-12.568)<.01 and abs(c.x)<3.3: return True
    if m=='isl' and n.y>.9 and abs(c.y-9.19)<.005: return True
    if m=='isl' and abs(n.x)>.9 and abs(abs(c.x)-1.56)<.005: return True
    if m=='isl' and n.z>.9 and c.z<B.IZ-.03: return True
    if n.z<-.9 and c.z<.07: return True
    return False
k=[f for f in bm.faces if hid(f)]; print('hidden',len(k)); bmesh.ops.delete(bm,geom=k,context='FACES'); bm.to_mesh(me); bm.free()
lm=me.uv_layers.new(name='lm'); me.uv_layers.active=lm
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.0,area_weight=0,correct_aspect=False,scale_to_bounds=False)
bpy.ops.uv.average_islands_scale()
bpy.ops.object.mode_set(mode='OBJECT')
# 섬마다 중요도에 따라 크기를 다르게: 카메라 뒤 · 바깥 · 천창 속은 작게, 아일랜드와 원장은 크게
bm=bmesh.new(); bm.from_mesh(me); L=bm.loops.layers.uv['lm']; bm.faces.ensure_lookup_table(); seen=set(); n=0
names=[m.name for m in me.materials]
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
    A=sum(f.calc_area() for f in isl) or 1e-9; c=sum((f.calc_center_median()*f.calc_area() for f in isl),start=B.Vector((0,0,0)))/A
    mn=names[isl[0].material_index]; k=1.0
    if c.y<-4.5: k=.35
    if mn=='ground': k=.06
    if c.z>10.5: k=.4
    if mn in('isl','ceramic','soil'): k=1.9
    if mn in('bronze','steel','glow'): k=1.3
    if mn=='floor' and c.y>-4: k=1.35
    if c.z>9.9 and c.y>-4.5: k=min(k,.8)
    uv=[l[L].uv for f in isl for l in f.loops]; m=sum(uv,start=B.Vector((0,0)))/len(uv)
    for u in uv: u[:]=(m+(u-m)*k)[:]
    n+=1
bm.to_mesh(me); bm.free(); print('islands',n)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(rotate=True,rotate_method='CARDINAL',scale=True,margin_method='FRACTION',margin=3.0/RES,shape_method='CONCAVE')
bpy.ops.object.mode_set(mode='OBJECT')
uv=np.zeros(len(me.loops)*2,np.float32); me.uv_layers['lm'].data.foreach_get('uv',uv); print('uv range',uv.min(),uv.max())
me.calc_loop_triangles(); tri=np.array([t.loops[:] for t in me.loop_triangles]); U=uv.reshape(-1,2)[tri]; e1=U[:,1]-U[:,0]; e2=U[:,2]-U[:,0]; print('fill %.2f'%(abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum()/2))
V3=np.array([v.co[:] for v in me.vertices])[np.array([l.vertex_index for l in me.loops])][tri]; ar=np.linalg.norm(np.cross(V3[:,1]-V3[:,0],V3[:,2]-V3[:,0]),axis=1).sum()/2; print('area m2 %.0f'%ar)
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_denoising=False; cy.max_bounces=10; cy.diffuse_bounces=8; cy.sample_clamp_indirect=8; cy.use_adaptive_sampling=False
def bake(name,flt,**kw):
    for l in [x for x in sc.objects if x.type=='LIGHT']: bpy.data.objects.remove(l)
    B.lights(**kw)
    img=bpy.data.images.new(name,RES,RES,float_buffer=True,alpha=False); img.colorspace_settings.name='Non-Color'
    for m in me.materials:
        nt=m.node_tree; nd=nt.nodes.get('BK') or nt.nodes.new('ShaderNodeTexImage'); nd.name='BK'; nd.image=img; nt.nodes.active=nd
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    t=time.time(); bpy.ops.object.bake(type='DIFFUSE',pass_filter=flt,margin=4,margin_type='EXTEND',use_clear=True); print(name,'bake %.0fs'%(time.time()-t))
    a=np.zeros(RES*RES*4,np.float32); img.pixels.foreach_get(a); a=a.reshape(RES,RES,4)[:,:,:3]; np.save(f'bake/{name}.npy',a); print(name,'mean',a.mean(),'p99',np.percentile(a,99.5),'max',a.max()); return a
bake('sky',{'DIRECT','INDIRECT'},sky=1,sun=0,warm=.55)
bake('sun',{'INDIRECT'},sky=0,sun=1,warm=0)
# 형상 내보내기
def export():
    N=len(me.loops); vi=np.zeros(N,np.int32); me.loops.foreach_get('vertex_index',vi); co=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); P=co.reshape(-1,3)[vi]
    nr=np.array([c.vector[:] for c in me.corner_normals],np.float32); u0=np.zeros(N*2,np.float32); me.uv_layers['uv'].data.foreach_get('uv',u0); u0=u0.reshape(-1,2); u1=uv.reshape(-1,2)
    mi=np.array([t.material_index for t in me.loop_triangles]); order=np.argsort(mi,kind='stable'); T=tri[order]; mi=mi[order]
    P3=np.stack([P[:,0],P[:,2],-P[:,1]],1); N3=np.stack([nr[:,0],nr[:,2],-nr[:,1]],1)
    key=np.concatenate([np.round(P3,4),np.round(N3,2),np.round(u0,5),np.round(u1,5)],1); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1)
    idx=inv[T].reshape(-1); groups=[]; 
    for k,nm in enumerate(names):
        w=np.where(mi==k)[0]
        if len(w): groups.append((nm,int(w[0]*3),int(len(w)*3)))
    np.savez('bake/static.npz',p=P3[first],n=N3[first],u0=u0[first],u1=u1[first],idx=idx,groups=json.dumps(groups)); print('export v',len(first),'tri',len(T),groups)
export()
bpy.ops.wm.save_as_mainfile(filepath='bake/scene.blend')

import bpy, numpy as np, sys
def denoise(a):
    h,w,_=a.shape; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
    img=bpy.data.images.new('in',w,h,float_buffer=True,alpha=True); img.colorspace_settings.name='Non-Color'
    b=np.ones((h,w,4),np.float32); b[:,:,:3]=a; img.pixels.foreach_set(b.ravel()); img.update()
    img.filepath_raw='/tmp/_in.exr'; img.file_format='OPEN_EXR'; img.save(); img=bpy.data.images.load('/tmp/_in.exr'); img.colorspace_settings.name='Non-Color'
    ng=bpy.data.node_groups.new('c','CompositorNodeTree'); sc.compositing_node_group=ng
    ng.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    i=ng.nodes.new('CompositorNodeImage'); i.image=img; d=ng.nodes.new('CompositorNodeDenoise'); o=ng.nodes.new('NodeGroupOutput')
    try: d.inputs['HDR'].default_value=True
    except Exception as e: print(e)
    ng.links.new(i.outputs[0],d.inputs[0]); ng.links.new(d.outputs[0],o.inputs[0])
    sc.camera=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(sc.camera)
    sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=100; sc.render.engine='CYCLES'; sc.cycles.samples=1; sc.render.use_compositing=True
    sc.view_settings.view_transform='Raw'; sc.render.image_settings.file_format='OPEN_EXR'; sc.render.image_settings.color_depth='32'; sc.render.filepath='/tmp/_out.exr'
    bpy.ops.render.render(write_still=True)
    r=bpy.data.images.load('/tmp/_out.exr'); r.colorspace_settings.name='Non-Color'; q=np.zeros(w*h*4,np.float32); r.pixels.foreach_get(q); return q.reshape(h,w,4)[:,:,:3]
if __name__=='__main__':
    from PIL import Image; import os; D=sys.argv[1] if len(sys.argv)>1 else 'bake'
    for n in ('sky','sun'):
        a=np.load(f'{D}/{n}.npy'); a=np.minimum(a,12); q=denoise(a); np.save(f'{D}/{n}_dn.npy',q); print(n,a.mean(),q.mean(),q.shape)
        t=lambda x:Image.fromarray((np.clip(x/3,0,1)**(1/2.2)*255).astype(np.uint8)[::-1])
        s=Image.new('RGB',(1610,800)); s.paste(t(a).resize((800,800)),(0,0)); s.paste(t(q).resize((800,800)),(810,0)); os.makedirs('out',exist_ok=True); s.save(f'out/lm_{D}_{n}.png')

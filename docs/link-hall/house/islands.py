# 바다 건너 섬과 산줄기: 숲으로 덮인 지형을 만들어 해와 하늘빛으로 계산하고, 색 · 덮임 · 안개 정도를 띠 그림으로 저장
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import bpy,bmesh,numpy as np,math,sys
from mathutils import Vector
SPP=int(sys.argv[1]) if len(sys.argv)>1 else 48; W,H=6144,208; LAT0,LAT1=-1.25,4.84; EYE=38.
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def noise(shape,cell,seed):   # 부드러운 격자 잡음
    r=np.random.default_rng(seed); h,w=shape; gy,gx=int(h/cell)+3,int(w/cell)+3; g=r.random((gy,gx)); y=np.arange(h)/cell; x=np.arange(w)/cell; yi=y.astype(int); xi=x.astype(int); fy=(y-yi)[:,None]; fx=(x-xi)[None]; fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx); a=g[yi][:,xi]; b=g[yi][:,xi+1]; c=g[yi+1][:,xi]; d=g[yi+1][:,xi+1]; return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy
def fbm(sh,cell,seed,o=6,ridge=False):
    s=0;a=1;t=0
    for i in range(o):
        n=noise(sh,max(cell/2**i,1.01),seed+i*17)
        if ridge: n=1-abs(n*2-1); n=n*n
        s=s+a*n; t+=a; a*=.5
    return s/t
def canopy(sh,cell,seed):     # 나무 갓이 촘촘히 모인 울퉁불퉁한 숲
    r=np.random.default_rng(seed); h,w=sh; gy,gx=int(h/cell)+2,int(w/cell)+2; px=r.random((gy,gx)); py=r.random((gy,gx)); ph=.55+.45*r.random((gy,gx)); Y,X=np.mgrid[0:h,0:w]/cell; best=np.zeros(sh)
    for dy in(-1,0,1):
        for dx in(-1,0,1):
            j=np.clip(Y.astype(int)+dy,0,gy-1); i=np.clip(X.astype(int)+dx,0,gx-1); d2=(Y-(j+py[j,i]))**2+(X-(i+px[j,i]))**2; best=np.maximum(best,ph[j,i]*np.sqrt(np.maximum(0,1-d2*1.15)))
    return best
ISL=[(-39,3300,1700,185,1),(-15,6900,2600,270,2),(9.5,2500,420,46,3),(33,8600,4200,360,4),(61,4700,2500,285,5),(-73,5400,3200,330,6),(86,3600,2200,230,7),(-60,9800,5200,420,8),(13,13500,9000,470,9),(-95,3900,2400,260,10)]
mats=[]
def material():
    m=bpy.data.materials.new('isl'); nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); v=nt.nodes.new('ShaderNodeVertexColor'); v.layer_name='c'; nt.links.new(v.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.95; b.inputs['Specular IOR Level'].default_value=.1; return m
M=material()
for az,d,w,h,seed in ISL:
    st=max(3.2,d/1050); nx=int(w*1.25/st); ny=int(w*.62/st); sh=(ny,nx); y,x=np.mgrid[-1:1:ny*1j,-1:1:nx*1j]
    warp=fbm(sh,nx/3,seed*31,4)*.9-.45; r=np.sqrt((x*1.22+warp*.45)**2+(y*1.25+(fbm(sh,nx/3,seed*37,4)-.5)*.8)**2); mask=np.clip((1-r)*2.1,0,1); base=mask**.62
    rg=fbm(sh,nx/3.4,seed*41,7,True); z=h*base*(.34+.72*rg)-3.5*(mask<=0)-1.2; z=np.where(mask<=0,-8,z); gy,gx=np.gradient(z,st); sl=np.hypot(gx,gy)
    tree=np.clip((z-2.5)/6,0,1)*np.clip(1.75-sl*.95,0,1); tree*=np.clip(fbm(sh,28,seed*43,4)*3.4-.75,0,1)**.3; c=canopy(sh,max(8.5/st,1.9),seed*47); zz=z+tree*c*7.5
    n=fbm(sh,40,seed*53,5); n2=fbm(sh,7,seed*59,3); g=np.stack([.040+.034*n+.030*c*n2,.066+.036*n+.040*c*n2,.026+.014*n],-1); rk=np.stack([.33+.16*n2,.285+.15*n2,.235+.13*n2],-1); wet=np.clip((z-1)/4,.35,1)[...,None]; dry=np.stack([.17+.06*n,.155+.05*n,.085+.03*n],-1)
    col=np.where((z<2.2+3*n2)[...,None],rk*wet,dry*(1-tree[...,None])+g*(tree*(.55+.45*c))[...,None]); col=np.where(((sl>1.25)&(z<h*.6))[...,None],rk*.8,col)
    a=math.radians(az); cx,cy=-math.sin(a)*d,-math.cos(a)*d; ux,uy=math.cos(a),-math.sin(a); vx,vy=-math.sin(a),-math.cos(a)
    X=x*w*.625; Y=y*w*.31; P=np.stack([cx+ux*X+vx*Y,cy+uy*X+vy*Y,zz],-1).reshape(-1,3).astype(np.float32); i=np.arange(ny*nx).reshape(ny,nx); q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); keep=(zz.reshape(-1)[q]>-3).any(1); q=q[keep]
    me=bpy.data.meshes.new('i'); me.vertices.add(len(P)); me.vertices.foreach_set('co',P.reshape(-1)); me.loops.add(len(q)*4); me.loops.foreach_set('vertex_index',q.reshape(-1).astype(np.int32)); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start',np.arange(0,len(q)*4,4,dtype=np.int32)); me.update(calc_edges=True); me.validate()
    ca=me.color_attributes.new('c','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',np.concatenate([col.reshape(-1,3),np.ones((ny*nx,1))],1).astype(np.float32).reshape(-1)); me.materials.append(M); o=bpy.data.objects.new('i',me); sc.collection.objects.link(o); print(az,d,nx,ny,len(q))
# 바다(그림자와 되비침만)
bm=bmesh.new(); bmesh.ops.create_circle(bm,cap_ends=True,segments=64,radius=40000); me=bpy.data.meshes.new('sea'); bm.to_mesh(me); bm.free(); sm=bpy.data.materials.new('sea'); b=next(n for n in sm.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(.02,.05,.07,1); me.materials.append(sm); o=bpy.data.objects.new('sea',me); sc.collection.objects.link(o); o.is_holdout=True
l=bpy.data.lights.new('sun','SUN'); l.energy=36; l.angle=.01; l.color=(1,.90,.77); o=bpy.data.objects.new('sun',l); o.rotation_euler=Vector((.52,.62,-.60)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
w=bpy.data.worlds.new('w'); sc.world=w; nt=w.node_tree; bg=next(n for n in nt.nodes if n.type=='BACKGROUND'); e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(HERE+'/tx/sky_day.hdr'); nt.links.new(e.outputs[0],bg.inputs[0])
c=bpy.data.cameras.new('c'); c.type='PANO'; t=c if hasattr(c,'panorama_type') else c.cycles; t.panorama_type='EQUIRECTANGULAR'; t.latitude_min=math.radians(LAT0); t.latitude_max=math.radians(LAT1); t.longitude_min=-math.pi/2; t.longitude_max=math.pi/2; c.clip_end=60000
o=bpy.data.objects.new('c',c); o.location=(0,0,EYE); o.rotation_euler=(math.pi/2,0,math.pi); sc.collection.objects.link(o); sc.camera=o      # 남쪽을 본다
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=SPP; cy.use_denoising=True; cy.max_bounces=3; sc.render.film_transparent=True; sc.render.resolution_x,sc.render.resolution_y=W,H; sc.render.resolution_percentage=100; vl=sc.view_layers[0]; vl.use_pass_z=True
sc.view_settings.view_transform='Raw'; ims=sc.render.image_settings
try: ims.media_type='MULTI_LAYER_IMAGE'
except Exception as ex: print(ex)
ims.file_format='OPEN_EXR_MULTILAYER'; ims.color_depth='32'; sc.render.filepath=HERE+'/tx/islands.exr'; bpy.ops.render.render(write_still=True); print('done')

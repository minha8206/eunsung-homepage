# 실제로 찍은 호숫가 360도 사진(낮 · 해 질 녘, 같은 자리)에서 지평선 띠를 만들고, 위쪽은 하늘 사진으로 이어 붙인다 → site/house/vista-day/-eve(.webp 4096, -8k.webp)
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
# 원본: Poly Haven small_harbour_morning · small_harbour_sunset (CC0). day_4.png · eve_4.png 는 기둥과 둑길을 지우고 4배로 키운 것
import cv2,numpy as np
P=HERE+'/pano/'; W,H=8192,640; E=13.36-(np.arange(H)+.5)/H*28.13; SOUTH=900/2048.
def sky(n,rng,shift=0):    # 엔진의 skyCol 과 같은 식으로 띠 자리의 하늘빛을 읽는다
    a=cv2.imread(fROOT+'/scandi/link/house/{n}.webp')[:,:,::-1].astype(np.float32)/255; h,w=a.shape[:2]; u=(np.arange(W)+.5)/W; phi=(u-SOUTH)*2*np.pi; x=-np.sin(phi); z=np.cos(phi); U=(np.arctan2(z,x)/(2*np.pi)+.5+shift)%1
    e=np.radians(np.clip(E,.25,None)); v=1-np.clip((np.pi/2-e)/(np.pi/2),0,.9988); mx,my=np.meshgrid(U*w-.5,(1-v)*h-.5); return cv2.remap(np.hstack([a,a[:,:4]]),mx.astype(np.float32)%w,my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)**2.2*rng
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def build(n,scale,S,rng,gain_ref,green):
    a=(cv2.imread(P+f'{n}_4.png')[:,:,::-1].astype(np.float32)/255)**2.2/scale; lum=a@np.array([.2126,.7152,.0722],np.float32); r,g,b=a[...,0],a[...,1],a[...,2]
    # 물 이음매: 고친 자리의 밝기를 옆과 맞춘다
    for x0,x1 in((-110*4,302*4),(1180*4,1262*4)):
        X=np.arange(x0-200,x1+200)%W; L=cv2.GaussianBlur(a[:,X],(0,0),sigmaX=14,sigmaY=10); t=np.linspace(0,1,len(X))[None,:,None]; t=t*t*(3-2*t); want=L[:,:60].mean(1,keepdims=True)*(1-t)+L[:,-60:].mean(1,keepdims=True)*t; k=np.clip(want/np.maximum(L,1e-4),.4,2.5); f=np.clip(np.minimum(np.arange(len(X)),np.arange(len(X))[::-1])/120.,0,1)[None,:,None]; boat=((X>=0)&(X<100*4))|(X>W-120*4); r0=np.where(boat,470,372)[None,:,None]; rows=np.clip((np.arange(H)[:,None,None]-r0)/16.,0,1); a[:,X]*=1+(k-1)*f*rows
    lum=a@np.array([.2126,.7152,.0722],np.float32); r,g,b=a[...,0],a[...,1],a[...,2]
    top=np.median(lum[:24],0); top=cv2.GaussianBlur(top[None],(0,0),60)[0]
    blue=(b-r)/np.maximum(lum,1e-4); isky=(((blue>.24)&(lum>.42*top[None]))|((blue>-.01)&(lum>.80*top[None]))) if n=='day' else (lum>.62*top[None]); isky[E<.2]=False
    land=(~isky).astype(np.uint8); land[:, :]=cv2.morphologyEx(land,cv2.MORPH_OPEN,np.ones((2,2),np.uint8)); cc,lab,st,_=cv2.connectedComponentsWithStats(land,connectivity=8); base=lab[int((13.36+.6)/28.13*H)]; keep=np.isin(lab,np.unique(base[base>0]))|((lab>0)&(np.isin(lab,np.where(st[:,4]>60)[0]))); al=cv2.GaussianBlur(keep.astype(np.float32),(0,0),.8); al[E<.05]=1
    s=sky(*S); 
    # 사진의 하늘(지평선 가까이)과 구름 하늘을 잇는다
    sk=a.copy(); m=keep; sk[m]=0; w=(~m).astype(np.float32); bl=lambda q:cv2.GaussianBlur(q,(0,0),40)
    num=np.dstack([bl(sk[...,c]*w) for c in range(3)]); den=bl(w)[...,None]; psky=num/np.maximum(den,1e-3); hz=s[(E>2)&(E<8)].mean((0,1)); own=np.median(psky[(E>2)&(E<8)].reshape(-1,3),0); G=float(hz@[.2126,.7152,.0722])/float(own@[.2126,.7152,.0722])*gain_ref; print(n,'gain',round(G,2),'hz',hz.round(2),'own',(own*G).round(2))
    t=sm(E,.6,6.5)[:,None,None]; loc=psky*G; loc=loc*np.clip((s.mean((0,1),keepdims=True).mean()/np.maximum(loc.mean(2,keepdims=True),1e-3)),.35,1.0)**.6; back=loc*(1-t)+s*t
    c=a*G
    if green:   # 마른 풀빛을 여름 풀빛 쪽으로 조금
        hsv=cv2.cvtColor((np.clip(c/G/ .9,0,1)**(1/2.2)).astype(np.float32),cv2.COLOR_RGB2HSV); h0,s0,v0=hsv[...,0],hsv[...,1],hsv[...,2]; h0=np.where(h0>300,h0-360,h0); k=(1-sm(h0,52,66))*sm(s0,.06,.18)*(np.arange(H)[:,None]<404)*sm(b/np.maximum(r,1e-4),1.25,1.0); h1=(h0+k*(green+np.clip(24-h0,0,30)*.8))%360; hsv2=np.dstack([h1,s0*(1-.12*k),v0*(1-.06*k)]); c=(cv2.cvtColor(hsv2.astype(np.float32),cv2.COLOR_HSV2RGB)**2.2*.9*G)*k[...,None]+c*(1-k[...,None])
    if n=='day': y=(c@np.array([.2126,.7152,.0722],np.float32))[...,None]; bl2=(c[...,2]/np.maximum(c[...,0],1e-4))[...,None]; w=((np.arange(H)<404)[:,None,None])*.46*np.clip(1.6-bl2,0,1); c=c*(1-w)+y*np.array([.93,1.05,.70],np.float32)*w
    if n=='eve': y=(c@np.array([.2126,.7152,.0722],np.float32))[...,None]; w=((np.arange(H)<404)[:,None,None])*.52; c=c*(1-w)+y*np.array([1.06,.99,.90],np.float32)*w
    o=back*(1-al[...,None])+c*al[...,None]; return o,rng
def save(o,rng,n):
    q=np.clip(o/rng,0,1)**(1/2.2)*255; q+=np.random.default_rng(1).random(q.shape)-.5; q=np.clip(q+.0,0,255).astype(np.uint8)[:,:,::-1]
    cv2.imwrite(fROOT+'/scandi/link/house/vista-{n}-8k.webp',q,[cv2.IMWRITE_WEBP_QUALITY,84]); cv2.imwrite(fROOT+'/scandi/link/house/vista-{n}.webp',cv2.resize(q,(4096,320),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84]); return q
v=[]
for n,sc,S,rng,gr,green in(('day',1.15,('sky-day',12.),12.,.92,38),('eve',.33,('sky-eve',8.,.229),12.,.8,0)):
    o,r=build(n,sc,S,rng,gr,green); q=save(o,r,n); t=np.clip((o*.12/(1+o*.12*.6)),0,1)**(1/2.2); v.append(np.roll((t*255).astype(np.uint8)[:,:,::-1],int((.5-SOUTH)*W),1))
cv2.imwrite('out/vista.jpg',np.vstack([x for a in v for x in(cv2.resize(a[:,:4096],(2048,320)),cv2.resize(a[:,4096:],(2048,320)))]),[1,90])
import os; print({f:os.path.getsize(ROOT+'/scandi/link/house/'+f)//1024 for f in os.listdir('site/house') if f.startswith('vista')})

# 실제 천 · 가죽 · 잔디 · 자갈 사진 → 작은 타일. 천과 가죽은 색 대신 결(노멀)과 밝기만 쓴다
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import cv2,numpy as np,os,glob
from PIL import Image
Z=HERE+'/src/'; O=ROOT+'/scandi/link/house/'
def save(a,n,q=84): Image.fromarray(np.clip(a,0,255).round().astype(np.uint8)).save(O+n,quality=q,method=6); print(n,os.path.getsize(O+n)//1024,'KB')
def cloth(p,out,S=512,amp=1.,crop=1024):
    nor=cv2.imread(glob.glob(p+'/*nor_gl_1k.jpg')[0])[:,:,::-1].astype(np.float32); dif=cv2.imread(glob.glob(p+'/*diff_1k.jpg')[0]).astype(np.float32).mean(2); dif=cv2.resize(dif,(1024,1024)); nor=cv2.resize(nor,(1024,1024)); lo=cv2.GaussianBlur(np.tile(dif,(3,3)),(0,0),60)[1024:2048,1024:2048]; d=dif/np.maximum(lo,1); d=(d-1)/max(d.std(),1e-3)*.12+.72
    nor=cv2.resize(nor,(S,S),interpolation=cv2.INTER_AREA); d=cv2.resize(d,(S,S),interpolation=cv2.INTER_AREA); n=nor-nor.reshape(-1,3).mean(0); s=n[:,:,:2].std(); n=n/s*24*amp; save(np.dstack([127.5+n[:,:,0],127.5+n[:,:,1],d*255]),out,86)
T=Z+'polyhaven-textures-textiles-and-leather'
cloth(T+'/curly_teddy_natural/1k','cloth-boucle.webp'); cloth(T+'-2/rough_linen/1k','cloth-linen.webp'); cloth(T+'-2/leather_white/1k','cloth-leather.webp')
g=cv2.imread(glob.glob(Z+'ambientcg-materials-grass/Grass001/1K-JPG/*Color.jpg')[0])[:,:,::-1].astype(np.float32); h=cv2.imread(glob.glob(Z+'ambientcg-materials-grass/Grass004/1K-JPG/*Color.jpg')[0])[:,:,::-1].astype(np.float32); print(g.mean((0,1)),h.mean((0,1)))
save(g,'lawn.webp',82); k=cv2.imread(glob.glob(Z+'ambientcg-materials-gravel/Gravel006/1K-JPG/*Color.jpg')[0])[:,:,::-1].astype(np.float32); save(cv2.resize(k,(512,512),interpolation=cv2.INTER_AREA),'gravel.webp',80)
# 바다 물결: 바람 방향이 있는 파도 스펙트럼을 뒤집어 만든 타일(이어 붙여도 끊기지 않는다). RG = 기울기, B = 높이
N=512; L=90.; r=np.random.default_rng(11); k=np.fft.fftfreq(N,1/N)*2*np.pi/L; KX,KY=np.meshgrid(k,k); K=np.hypot(KX,KY); K[0,0]=1; V=6.4; Lw=V*V/9.81; wd=np.array([.35,.94]); c=(KX*wd[0]+KY*wd[1])/K
P=np.exp(-1/(K*Lw)**2)/K**4*(.18+.82*c**2)*np.exp(-(K*.055)**2); P[0,0]=0; H=(r.normal(size=(N,N))+1j*r.normal(size=(N,N)))*np.sqrt(P); f=lambda q: np.real(np.fft.ifft2(q)); h=f(H); sx=f(1j*KX*H); sy=f(1j*KY*H); s=np.sqrt((sx**2+sy**2).mean()); print('기울기 rms',s)
a=np.dstack([127.5+sx/s*30,127.5+sy/s*30,127.5+h/h.std()*36]); save(a,'waves.webp',90)
im=np.hstack([cv2.resize(cv2.imread(O+n),(480,480)) for n in('cloth-boucle.webp','cloth-linen.webp','cloth-leather.webp','lawn.webp','gravel.webp','waves.webp')]); cv2.imwrite('out/tex.jpg',np.vstack([im[:,:1440],im[:,1440:]]))

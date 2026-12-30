# 거리별 나무 그림자 → 세 겹(가까운 · 중간 · 먼) 한 장. 화면에서 겹마다 따로 흔들어 바람을 만든다
# 순서: node shade.js r2 "x=-2.2&y=-3.4&z=1.4&s=1.05&rot=5.4&dens=.13&ww=2.55&wx=-.225&wy=-.425" "0,1.0,1.7,2.5,3.4,9" → python3 shade_make.py r2
import numpy as np,cv2,sys,os
from PIL import Image
from shade import comb
cuts=[0,1.0,1.7,2.5,3.4,9]; _,L=comb(sys.argv[1],cuts,2.55); print([round(1-float(l.mean()),3) for l in L])
near=L[0]*L[1]; mid=L[2]; far=L[3]*L[4]; N=1200; r=lambda a,s: cv2.resize(np.rot90(a,2),(s,s),interpolation=cv2.INTER_AREA)
A=np.ones((N,N*3//2),np.float32); n1=r(near,N); yy,xx=np.mgrid[0:N,0:N]/N; k=np.clip(1-np.maximum(np.abs(xx-.715)/.030,np.abs(yy-.500)/.062),0,1); n1=np.maximum(n1,np.clip(k*5,0,1)); A[:,:N]=n1.astype(np.float32);   # 끊겨 보이는 굵은 가지 끝은 지운다
A[:N//2,N:]=r(mid,N//2); A[N//2:,N:]=r(far,N//2)
im=Image.fromarray((A*255).round().astype(np.uint8)); T=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../scandi/link/hall/'); im.save(T+'shade.webp',quality=70,method=6); print(os.path.getsize(T+'shade.webp')//1024,'KB')

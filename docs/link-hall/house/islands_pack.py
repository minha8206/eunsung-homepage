import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import OpenEXR,numpy as np,os
from PIL import Image
f=OpenEXR.File('tx/islands.exr'); p=f.parts[0] if len(f.parts)==1 else None
ch={}
for q in f.parts:
    for k,v in q.channels.items(): ch[(q.name() if callable(getattr(q,'name',None)) else '')+'|'+k]=v.pixels
print({k:v.shape for k,v in ch.items()})
g=lambda s:next(v for k,v in ch.items() if s in k)
C=g('Combined').astype(np.float32); Z=g('Depth').astype(np.float32); Z=Z[...,0] if Z.ndim>2 else Z
A=np.clip(C[...,3],0,1); rgb=C[...,:3]/np.maximum(A,1e-3)[...,None]; T=np.exp(-np.clip(Z,0,60000)/11500.); T=np.where(A>.02,T,0)
np.savez('tx/islands.npz',rgb=rgb,A=A,T=T); print(rgb[A>.9].mean(0),np.percentile(rgb[A>.9],99),T[A>.9].min(),T.max())
# 색은 빈 곳까지 번지게 채워 가장자리가 지저분하지 않게
import cv2
w=(A>.5).astype(np.float32); fil=rgb*w[...,None]
for s in(2,5,12,40): b=cv2.GaussianBlur(rgb*w[...,None],(0,0),s); bw=cv2.GaussianBlur(w,(0,0),s); m=(w<.5)&(bw>1e-3)&(fil.sum(-1)==0); fil[m]=(b/np.maximum(bw,1e-4)[...,None])[m]
tt=T*w; 
for s in(2,5,12,40): b=cv2.GaussianBlur(T*w,(0,0),s); bw=cv2.GaussianBlur(w,(0,0),s); m=(w<.5)&(bw>1e-3)&(tt==0); tt[m]=(b/np.maximum(bw,1e-4))[m]
e=np.clip(fil/6.,0,1)**(1/2.2)*255; Image.fromarray(e.round().astype(np.uint8)).save(ROOT+'/scandi/link/house/isle.webp',quality=88,method=6)
m=np.stack([A,tt,A*0],-1)*255; Image.fromarray(m.round().astype(np.uint8)).save(ROOT+'/scandi/link/house/isle-a.webp',quality=90,method=6); print(os.path.getsize(ROOT+'/scandi/link/house/isle.webp')//1024,os.path.getsize(ROOT+'/scandi/link/house/isle-a.webp')//1024,'KB')
sky=np.load('tx/day.npy'); H=sky.shape[0]-8; print(sky.shape)
hz=sky[H-14:H-2,int(.5*4096):].mean(0); hz=cv2.resize(hz[None],(6144,1))[0]     # 남쪽 반: u .5~1
v=hz[None]*(1-T[...,None])*A[...,None]+rgb*T[...,None]*A[...,None]+hz[None]*(1-A[...,None]); v=v[:,::1]; v=np.clip(v*.16,0,1)**(1/2.2)*255; cv2.imwrite('out/isl.jpg',np.vstack([v[:,i*1536:(i+1)*1536] for i in range(4)])[:,:,::-1].astype(np.uint8))

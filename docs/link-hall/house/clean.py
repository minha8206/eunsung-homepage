import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import cv2,numpy as np
D=cv2.imread('day_raw.png').astype(np.float32); E=np.roll(cv2.imread('eve_raw.png').astype(np.float32),-670,1)
def blend(a,src_dx,x0,x1,y0,y1,f=5,flip=False,top=3):
    """(x0..x1,y0..y1) 를 같은 높이의 옆 자리(src_dx)로 덮는다"""
    h,w=a.shape[:2]; X=np.arange(x0-f,x1+f); S=(X+src_dx) if not flip else (2*src_dx-X); m=np.ones((h,len(X)),np.float32); m[:y0]=0; m[y1:]=0
    m=cv2.GaussianBlur(m,(0,0),1.2) if top else m; gx=np.clip(np.minimum(np.arange(len(X))+1,np.arange(len(X))[::-1]+1)/(f+1),0,1); m=(m*gx)[...,None]; a[:,X%w]=a[:,X%w]*(1-m)+a[:,S%w]*m
for a in(D,E):
    # 기둥: 왼쪽 절반은 왼쪽 옆, 오른쪽 절반은 오른쪽 옆에서
    blend(a,-26,1207,1219,18,160,3); blend(a,26,1219,1231,18,160,3); blend(a,-40,1213,1225,18,160,4)
    # 기둥 자리의 물: 양옆 밝기를 넓게 이어 준다
    X=np.arange(1196,1243); t=((X-1196)/46.)[None,:,None]; t=t*t*(3-2*t); a[92:,X]=a[92:,X-47]*(1-t)+a[92:,X+47]*t
for a,dA in((D,-560),(E,-560)):
    # 둑길과 밧줄: 왼쪽(항구 물)에서 오른쪽(먼 물)으로 서서히
    for x0,x1,y0 in((88,300,91),(-24,96,113)):
        X=np.arange(x0,x1); k=np.clip((X-60)/230.,0,1)[None,:,None]; k=k*k*(3-2*k); src=a[:,(X+dA)%2048]*(1-k)+a[:,(X+205)%2048]*k; m=np.zeros((160,len(X)),np.float32); m[y0:]=1; m=cv2.GaussianBlur(m,(0,0),1.0); m*=np.clip(np.minimum(np.arange(len(X))+1,np.arange(len(X))[::-1]+1)/10.,0,1); m=m[...,None]; a[:,X%2048]=a[:,X%2048]*(1-m)+src*m
cv2.imwrite('day_c.png',np.clip(D,0,255).astype(np.uint8)); cv2.imwrite('eve_c.png',np.clip(E,0,255).astype(np.uint8))
v=[np.hstack([a[:,1100:1350],np.roll(a,60,1)[:,:400]]) for a in(D,E)]; cv2.imwrite('c_v.jpg',cv2.resize(np.vstack(v),None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC))

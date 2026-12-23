# 실제 촬영한 하늘(Poly Haven, CC0): 낮 kloofendal_48d_partly_cloudy_puresky · 저녁 industrial_sunset_puresky
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
# 해가 집의 햇빛 방향과 맞게 돌리고, 웹용(윗반구만)과 빛 계산용(hdr)으로 저장한다
import cv2,numpy as np,math,sys
S=HERE+'/src/'; O='tx/'
def load(f): return cv2.imread(f,cv2.IMREAD_UNCHANGED)[:,:,2::-1].astype(np.float32)
def sun(a): l=cv2.GaussianBlur(a.mean(2),(0,0),12); y,x=np.unravel_index(l[:a.shape[0]//2].argmax(),l[:a.shape[0]//2].shape); return x/a.shape[1],y/a.shape[0]
def u_of(bx,by): return (-math.atan2(by,bx)/(2*math.pi)+.5)%1
def roll(a,u0,u1): return np.roll(a,round((u1-u0)*a.shape[1]),axis=1)
day=load(S+'kloofendal48.hdr'); print('day sun',sun(day),day.max()); day=roll(day,sun(day)[0],u_of(-.52,-.62))
eve=load(S+'indsunset.hdr'); print('eve sun',sun(eve),eve.max()); eve=roll(eve,sun(eve)[0],u_of(-.40,-.92))
W3=np.array([.2126,.7152,.0722],np.float32)
def up(a): return a[:a.shape[0]//2]
def norm(a,m): u=up(a); w=np.cos((np.arange(u.shape[0])+.5)/u.shape[0]*math.pi/2*-1+math.pi/2)[:,None]; l=np.minimum(u@W3,np.percentile(u@W3,97)); return a*(m/((l*w).sum()/(w.sum()*u.shape[1])))
day=day*np.array([.93,1.02,.97],np.float32); day=norm(day,4.3); eve=norm(eve,1.0)
for n,a in(('day',day),('eve',eve)): u=up(a)@W3; print(n,'pct',np.percentile(u,[1,10,50,90,99,100]).round(2),'horizon',a[a.shape[0]//2-20].mean(0).round(2),'zen',a[200].mean(0).round(2))
np.save('tx/eve.npy',eve[:1024+8]); 
# 빛 계산용: 해는 따로 비추므로 눌러 두고, 지평선 아래는 바다와 땅에서 되비친 빛으로
b=np.minimum(day,30*day/np.maximum(day.max(2,keepdims=True),1e-6)*1.0); b=np.where(day.max(2,keepdims=True)>16,day*16/np.maximum(day.max(2,keepdims=True),1e-6),day); hz=b[1000:1022].mean((0,1)); h=b.shape[0]//2; k=np.linspace(0,1,h)[:,None,None]; lowc=np.array([1.15,1.30,1.20],np.float32); b[h:]=(hz*.55)*(1-np.minimum(k*6,1))+lowc*np.minimum(k*6,1)
cv2.imwrite('tx/sky_day.hdr',cv2.resize(b.astype(np.float32),(2048,1024),interpolation=cv2.INTER_AREA)[:,:,::-1])
np.save('tx/day.npy',day[:1024+8])
def web(a,R,f,q,size,cut=0): 
    u=a[:1024]; e=np.clip(u/R,0,1)**(1/2.2)*255; e=cv2.resize(e,size,interpolation=cv2.INTER_AREA); e+=np.random.default_rng(1).random(e.shape[:2])[...,None]-.5; from PIL import Image; Image.fromarray(np.clip(e,0,255).round().astype(np.uint8)).save(f,quality=q,method=6); import os; print(f,os.path.getsize(f)//1024,'KB')
web(day,12.,ROOT+'/scandi/link/house/sky-day.webp',84,(4096,1024)); web(eve,8.,ROOT+'/scandi/link/house/sky-eve.webp',84,(4096,1024))
v=np.clip(np.concatenate([day[:1032]*.16,eve[:1032]*.5]),0,1)**(1/2.2)*255; cv2.imwrite('out/sky.jpg',cv2.resize(v,(2048,1032))[:,:,::-1])

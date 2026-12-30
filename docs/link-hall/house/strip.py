import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import numpy as np,cv2
R0,R1=436,596
def enc(a,s): return np.clip((np.clip(a*s,0,None)/(1+.0*a))**(1/2.2),0,1)
for n,f,s in(('day','m.npy',1.15),('eve','s.npy',.33)):
    a=np.load(f)[R0:R1].astype(np.float32); print(n,a.shape,np.percentile(a.mean(2),[5,50,95,99]))
    b=(enc(a,s)*255+.5).astype(np.uint8); cv2.imwrite(f'{n}_raw.png',b)

# 거리별 그림자를 해의 크기(0.53도)만큼 흐려서 겹친다
import sys,os,numpy as np,cv2; HERE=os.path.dirname(os.path.abspath(__file__))
def comb(name,cuts,ww,N=1400):
    out=np.ones((N,N),np.float32); L=[]
    for i in range(len(cuts)-1):
        a=cv2.imread(f'{HERE}/sl/{name}_{i}.png',0).astype(np.float32)/255; t=(cuts[i]+min(cuts[i+1],cuts[i]*1.35+.3))/2; r=t*.0093*N/ww*.5; a=cv2.GaussianBlur(a,(0,0),max(.6,r*.50)); L.append(a); out*=a
    return out,L
if __name__=='__main__':
    ims=[]
    for n in sys.argv[2:]:
        o,_=comb(n,[0,.7,1.1,1.6,2.2,3,9],1.5); ims.append((o**1*110+140).clip(0,255))
    h=[cv2.resize(i,(700,700),interpolation=cv2.INTER_AREA) for i in ims]; rows=[np.hstack(h[i:i+3]+[np.zeros((700,700))]*(3-len(h[i:i+3]))) for i in range(0,len(h),3)]; cv2.imwrite(sys.argv[1],np.vstack(rows))

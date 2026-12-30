# python3 up.py in.png out.png : 조각으로 나눠 4배
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import onnxruntime as ort,cv2,numpy as np,sys,time
o=ort.SessionOptions(); o.intra_op_num_threads=2; S=ort.InferenceSession('x4.onnx',o,providers=['CPUExecutionProvider'])
a=cv2.imread(sys.argv[1])[:,:,::-1].astype(np.float32)/255; h,w=a.shape[:2]; t,p=192,12; out=np.zeros((h*4,w*4,3),np.float32); t0=time.time(); b=cv2.copyMakeBorder(a,p,p,p,p,cv2.BORDER_REFLECT)
for y in range(0,h,t):
    for x in range(0,w,t):
        c=b[y:min(y+t,h)+2*p,x:min(x+t,w)+2*p]; r=S.run(None,{'x':c.transpose(2,0,1)[None]})[0][0].transpose(1,2,0); hh,ww=min(t,h-y),min(t,w-x); out[y*4:(y+hh)*4,x*4:(x+ww)*4]=r[p*4:(p+hh)*4,p*4:(p+ww)*4]
    print(y,round(time.time()-t0),flush=True)
cv2.imwrite(sys.argv[2],(np.clip(out,0,1)*255+.5).astype(np.uint8)[:,:,::-1])

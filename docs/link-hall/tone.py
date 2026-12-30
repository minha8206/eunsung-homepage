# tone.js 가 찍은 그림에서 앞면 · 윗면 평균색을 사진 평균색과 견준다
import json,os,numpy as np
from PIL import Image,ImageDraw
def lab(rgb):
    c=np.asarray(rgb,float)/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); M=np.array([[.4124564,.3575761,.1804375],[.2126729,.7151522,.0721750],[.0193339,.1191920,.9503041]]); x=c@M.T/np.array([.95047,1,1.08883]); f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116); return np.array([116*f[1]-16,500*(f[0]-f[1]),200*(f[1]-f[2])])
q=json.load(open('/tmp/tone.json')); T=[]
for c in ['CM104','WM105','WM101','ST107','ST112','CC102','ST104']:
    s=np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),f'../../scandi/link/hall/{c}.webp')).convert('RGB')).reshape(-1,3).mean(0); a=Image.open(f'/tmp/tone_{c}.png').convert('RGB'); r=[]
    for k in('front','top'): m=Image.new('L',a.size); ImageDraw.Draw(m).polygon([tuple(p) for p in q[k]],fill=255); A=np.asarray(a); w=np.asarray(m)>0; r.append(A[w].mean(0))
    S=lab(s); F,U=lab(r[0]),lab(r[1]); print(c,'사진',s.round().astype(int),'앞',r[0].round().astype(int),'위',r[1].round().astype(int),'| 사진 Lab',S.round(1),'앞 차이',(F-S).round(1),'위 차이',(U-S).round(1)); T.append(np.r_[F-S,U-S])
print('평균 차이',np.mean(T,0).round(1))

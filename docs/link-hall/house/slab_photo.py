# 연락처 원장에 까는 선명한 돌 사진: 원장 사진을 up.py 로 4배 키운 것(st4_*.png)에서 결만 가져오고, 넓은 색은 원본 사진 그대로 둔다 → hall/slab-*.webp
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
from PIL import Image, ImageFilter
import numpy as np
P=HERE+'/pano/'; T=ROOT+'/scandi/link/hall/'; blur=lambda im: np.asarray(im.filter(ImageFilter.GaussianBlur(24)),np.float32)
for c in('WM101','CM104'):
    b=Image.open(P+f'st4_{c}.png').convert('RGB').resize((3200,1600),1); o=Image.open(T+c+'.webp').convert('RGB').resize((3200,1600),3)
    Image.fromarray(np.clip(np.asarray(b,np.float32)-blur(b)+blur(o),0,255).round().astype(np.uint8)).save(T+f'slab-{c}.webp',quality=84,method=6)

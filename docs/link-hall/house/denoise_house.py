import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import numpy as np, sys; from denoise import denoise
import os
D=sys.argv[1]
for n in('sky','sun','lamp'):
    if os.path.exists(f'{D}/{n}.npy'): a=np.minimum(np.load(f'{D}/{n}.npy'),14); q=denoise(a); np.save(f'{D}/{n}_dn.npy',q); print(n,a.mean(),q.mean())

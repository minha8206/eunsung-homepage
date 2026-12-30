# 집에서 쓰는 식물만 garden.bin 에 남기고(나무 + 풀), 석재 홀에 심을 같은 나무를 hall/tree.bin 으로 따로 낸다. veg_pack.py 다음에 한 번 돌린다
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import gzip,json,struct,numpy as np,shutil,os
G=ROOT+'/scandi/link/house/'; T=ROOT+'/scandi/link/hall/'; K=15000   # K: 홀에 심는 잎 수(큰 잎부터 차례로 들어 있다)
raw=gzip.decompress(open(G+'garden.bin','rb').read()); n=struct.unpack('<I',raw[:4])[0]; m=json.loads(raw[4:4+n]); B=raw[4+n:]; D={'f':'f4','H':'u2','h':'i2','b':'i1','B':'u1','I':'u4'}
g=lambda k:np.frombuffer(B,D[m['b'][k][2]],m['b'][k][1],m['b'][k][0])
def pack(path,meta,bufs):
    b={};o=0;out=[]
    for k,a in bufs.items():
        t={'float32':'f','uint16':'H','int16':'h','int8':'b','uint8':'B','uint32':'I'}[a.dtype.name]; b[k]=[o,int(a.size),t]; x=a.tobytes(); x+=b'\0'*((-len(x))%4); out.append(x); o+=len(x)
    j=json.dumps({**meta,'b':b},separators=(',',':')).encode(); j+=b' '*((-(4+len(j)))%4); open(path,'wb').write(gzip.compress(struct.pack('<I',len(j))+j+b''.join(out),9,mtime=0)); print(path,os.path.getsize(path)//1024,'KB')
pack(T+'tree.bin',{'box':m['v']['t']['box'],'n':K},{**{k:g(k) for k in('tp','tn','tu','ti')},**{k:g(k)[:K*4] for k in('tc','tx','ty')}})
pack(G+'garden.bin',{**{k:x for k,x in m.items() if k not in('b','v')},'v':{k:x for k,x in m['v'].items() if k in 'tghj'}},{k:g(k) for k in m['b'] if k[0] in 'tghj'})
for f in('leaf-t','leaf-t-a','bark'): shutil.copy(G+f+'.webp',T+f+'.webp')

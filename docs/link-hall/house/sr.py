# RealESRGAN_x4plus 를 torch 없이: pth(zip+pickle) → onnx → onnxruntime
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); HALL=os.path.dirname(HERE); ROOT=os.path.dirname(os.path.dirname(HALL)); sys.path[:0]=[HERE,HALL]
import zipfile,pickle,numpy as np,onnx,onnxruntime as ort,sys,cv2,time,io
from onnx import helper as H,numpy_helper as N,TensorProto as T
def load(p):
    z=zipfile.ZipFile(p); root=z.namelist()[0].split('/')[0]; C={}
    class St: pass
    class U(pickle.Unpickler):
        def find_class(s,m,n):
            if n=='_rebuild_tensor_v2':
                def f(st,off,size,stride,*a):
                    a=np.frombuffer(z.read(f'{root}/data/{st[0]}'),st[1]); k=int(np.prod(size)); return a[off:off+k].reshape(size).copy()
                return f
            if n=='_rebuild_parameter': return lambda d,*a:d
            if n=='OrderedDict': import collections; return collections.OrderedDict
            if n.endswith('Storage'): return {'FloatStorage':np.float32,'HalfFloatStorage':np.float16}.get(n,np.float32)
            raise Exception((m,n))
        def persistent_load(s,i): return (i[2],i[1])
    return U(io.BytesIO(z.read(f'{root}/data.pkl'))).load()
sd=load('x4.pth'); sd=sd.get('params_ema',sd); print(len(sd),list(sd)[:3])
I=[N.from_array(v.astype(np.float32),k) for k,v in sd.items()]; I+=[N.from_array(np.float32(.2),'c2'),N.from_array(np.array([1,1,2,2],np.float32),'s2')]; nodes=[]; k=[0]
def nm(): k[0]+=1; return f't{k[0]}'
def op(t,i,**a): o=nm(); nodes.append(H.make_node(t,i,[o],**a)); return o
conv=lambda x,n:op('Conv',[x,n+'.weight',n+'.bias'],kernel_shape=[3,3],pads=[1,1,1,1]); lr=lambda x:op('LeakyRelu',[x],alpha=.2)
f0=conv('x','conv_first'); x=f0
for b in range(23):
    r0=x
    for d in(1,2,3):
        p=f'body.{b}.rdb{d}'; L=[x]
        for c in range(1,5): L.append(lr(conv(op('Concat',L,axis=1) if len(L)>1 else L[0],f'{p}.conv{c}')))
        y=conv(op('Concat',L,axis=1),f'{p}.conv5'); x=op('Add',[x,op('Mul',[y,'c2'])])
    x=op('Add',[r0,op('Mul',[x,'c2'])])
x=op('Add',[f0,conv(x,'conv_body')])
for n in('conv_up1','conv_up2'): x=lr(conv(op('Resize',[x,'','s2'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'),n))
x=conv(lr(conv(x,'conv_hr')),'conv_last'); nodes.append(H.make_node('Identity',[x],['y']))
g=H.make_graph(nodes,'g',[H.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[H.make_tensor_value_info('y',T.FLOAT,[1,3,None,None])],I); m=H.make_model(g,opset_imports=[H.make_opsetid('',13)]); m.ir_version=8; onnx.save(m,'x4.onnx'); print('onnx ok')

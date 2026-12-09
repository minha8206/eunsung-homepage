# Minimal sample-based piano renderer (Salamander Grand Piano V3 samples, natural tuning).
import numpy as np, subprocess, functools
from fractions import Fraction
from scipy.signal import resample_poly
SR=48000
D="samples/"   # Salamander Grand Piano V3 의 Samples/*.flac 을 받아 둔 폴더 (파일 이름의 # 은 s 로 바꿔 저장: D#4v5.flac -> Ds4v5.flac)
NAMES=['C','Cs','D','Ds','E','F','Fs','G','Gs','A','As','B']
LAYERS=[(3,35,36),(4,37,43),(5,44,46),(6,47,50),(7,51,56),(8,57,64),(9,65,72),(10,73,80)]
def name(m): return f"{NAMES[m%12]}{m//12-1}"
@functools.lru_cache(None)
def raw(center,layer):
    f=f"{D}{name(center)}v{layer}.flac"
    b=subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    a=np.frombuffer(b,dtype=np.float32).reshape(-1,2).astype(np.float64)
    # trim pre-attack silence: keep 1.5 ms before the first sample above -50 dB of peak
    env=np.abs(a).max(1); th=env.max()*10**(-50/20); i=int(np.argmax(env>th)); i=max(0,i-int(0.0015*SR))
    return a[i:]
def center_for(m):
    # samples sit on A, C, D#, F# ; each covers its keycenter +-1 semitone (same as the .sfz)
    for d in (0,-1,1):
        if (m+d)%3==0: return m+d
def layer_for(vel):
    for l,lo,hi in LAYERS:
        if vel<=hi: return l,lo,hi
    return LAYERS[-1]
@functools.lru_cache(None)
def tone(m,layer):
    c=center_for(m); a=raw(c,layer)
    if c==m: return a
    fr=Fraction(2**((c-m)/12)).limit_denominator(2000)   # new length ratio = 1/pitch ratio
    return resample_poly(a,fr.numerator,fr.denominator,axis=0)

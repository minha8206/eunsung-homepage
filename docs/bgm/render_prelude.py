# J.S. Bach - Prelude No.1 in C major, BWV 846 (public domain composition), rendered with Salamander piano samples.
import sys; sys.path.insert(0,".")
import numpy as np, pianolib as P, wave
from scipy.signal import fftconvolve, butter, sosfilt
SR=P.SR; rng=np.random.default_rng(846)
BARS=[[60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76],[60,64,69,76,81],[60,62,66,69,74],[59,62,67,74,79],
[59,60,64,67,72],[57,60,64,67,72],[50,57,62,66,72],[55,59,62,67,71],[55,58,64,67,73],[53,57,62,69,74],[53,56,62,65,71],
[52,55,60,67,72],[52,53,57,60,65],[50,53,57,60,65],[43,50,55,59,65],[48,52,55,60,64],[48,55,58,60,64],[41,53,57,60,64],
[42,48,57,60,63],[44,53,59,60,62],[43,53,55,59,62],[43,52,55,60,64],[43,50,55,60,65],[43,50,55,59,65],[43,51,57,60,66],
[43,52,55,60,67],[43,50,55,60,65],[43,50,55,59,65],[36,48,55,58,64]]
BAR33=[36,48,53,57,60,65,60,57,60,57,53,57,53,50,53,50]
BAR34=[36,47,67,71,74,77,74,71,74,71,67,71,62,65,64,62]
FINAL=[36,48,64,67,72]
VEL=[44,45,46,45, 47,48,49,48,48,49,47, 49,50,49,48,47,47,48,45, 47,50,52,53, 54,53,54,55,57,56,55,52, 49]
TEMPO=[1.05,1.02,1.0,1.02, 1.0,1.0,1.0,1.0,1.0,1.0,1.03, 1.0,1.0,1.0,1.0,1.0,1.0,1.01,1.04, 1.0,0.99,0.98,0.99, 1.0,1.0,1.0,1.0,1.0,1.0,1.01,1.03, 1.06]
PHRASE_END={4,11,19,23,31,32}
D0=0.264   # seconds per sixteenth at tempo 1.0  (quarter ~ 57 bpm)
notes=[]   # (t_on, midi, vel, bar)
bar_starts=[]; t=0.30
for b,ch in enumerate(BARS,1):
    bar_starts.append(t); seq=[ch[0],ch[1],ch[2],ch[3],ch[4],ch[2],ch[3],ch[4]]*2
    for i,m in enumerate(seq):
        d=D0*TEMPO[b-1]
        if i==0: d*=1.05                      # a little weight on the downbeat
        if b in PHRASE_END and i>=13: d*=1.0+0.05*(i-12)   # breathe out at phrase ends
        v=VEL[b-1]+((5 if m>=48 else 2) if i%8==0 else 1 if i%8==1 else 2 if i%8==4 else 1 if i%8==7 else 0)-(1.5 if i>=8 else 0)+rng.normal(0,1.2)
        notes.append((t+rng.normal(0,0.004),m,v,b)); t+=d
for b,seq,v0,v1,r0,r1 in ((33,BAR33,50,46,1.08,1.20),(34,BAR34,47,40,1.22,2.05)):
    bar_starts.append(t)
    for i,m in enumerate(seq):
        f=i/15; d=D0*(r0+(r1-r0)*f**1.6)
        v=v0+(v1-v0)*f+(2 if i==0 else 1 if i==1 else 0)+rng.normal(0,1.0)
        notes.append((t+rng.normal(0,0.004),m,v,b)); t+=d
t+=0.55; bar_starts.append(t)                 # breath before the last chord
for k,m in enumerate(FINAL):                  # softly rolled final chord
    notes.append((t+0.11*k+(0.05 if k>=2 else 0),m,(43 if k==0 else 40 if k==1 else 39+k*0.8),35))
t_final=t; END_RING=t_final+8.5
pedal=[bs+0.035 for bs in bar_starts[1:]]+[END_RING]     # pedal is changed just after each new bass note
# effective damping time for every note; a re-struck key cuts its own earlier sound
notes.sort(); offs=[]; last={}
for idx,(ton,m,v,b) in enumerate(notes):
    offs.append([pedal[b-1], 0.11 if m>=60 else 0.15])
    if m in last:
        j=last[m]
        if offs[j][0]>ton: offs[j]=[ton,0.045]
    last[m]=idx
offs[-len(FINAL):]=[[END_RING,0.9]]*len(FINAL)
total=int((END_RING+6.5)*SR); mix=np.zeros((total,2))
for (ton,m,v,b),(toff,tau) in zip(notes,offs):
    l,lo,hi=P.layer_for(int(round(v))); a=P.tone(m,l)
    g=10**(((v-(lo+hi)/2)*0.25)/20)
    n0=int(ton*SR); n=min(len(a),int((toff-ton+7*tau)*SR)); seg=a[:n]*g
    k=int((toff-ton)*SR)
    if k<n:
        env=np.ones(n); env[k:]=np.exp(-np.arange(n-k)/(tau*SR)); seg=seg*env[:,None]
    seg[-256:]*=np.linspace(1,0,256)[:,None]
    mix[n0:n0+n]+=seg[:max(0,min(n,total-n0))]
dry=sosfilt(butter(2,28,'hp',fs=SR,output='sos'),mix,axis=0)
# room: synthetic hall impulse response (band-dependent decay, short pre-delay, a few early reflections)
L=int(3.2*SR); tt=np.arange(L)/SR; ir=np.zeros((L,2))
for ch in range(2):
    nz=rng.standard_normal(L)
    lowb=sosfilt(butter(2,500,'lp',fs=SR,output='sos'),nz)*np.exp(-6.91*tt/2.3)
    midb=sosfilt(butter(2,[500,3500],'bp',fs=SR,output='sos'),nz)*np.exp(-6.91*tt/1.9)
    hib=sosfilt(butter(2,3500,'hp',fs=SR,output='sos'),nz)*np.exp(-6.91*tt/0.95)*0.6
    tail=(lowb*0.8+midb+hib)*np.minimum(1,tt/0.06)       # diffuse tail builds in over 60 ms
    ir[:,ch]=tail
    for _ in range(7):
        d=rng.uniform(0.012,0.075); ir[int(d*SR),ch]+=rng.uniform(4,9)*rng.choice([-1,1])*np.sqrt((tail**2).mean())*6
pre=int(0.022*SR); ir=np.vstack([np.zeros((pre,2)),ir])
ir=sosfilt(butter(2,160,'hp',fs=SR,output='sos'),ir,axis=0)
wet=np.stack([fftconvolve(dry[:,c],ir[:,c])[:total] for c in range(2)],1)
wet*=np.sqrt((dry**2).mean())/np.sqrt((wet**2).mean())*10**(-13/20)
out=dry+wet
fade=int(1.5*SR); out[-fade:]*=np.linspace(1,0,fade)[:,None]**2
out/=np.abs(out).max()/0.5
pcm=(np.clip(out,-1,1)*32767).astype('<i2')
w=wave.open("prelude_raw.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print("notes",len(notes),"duration %.1fs"%(total/SR),"final chord at %.1fs"%t_final,"bars",len(bar_starts))
print("bar1 onsets",[round(n[0],3) for n in notes[:8]])

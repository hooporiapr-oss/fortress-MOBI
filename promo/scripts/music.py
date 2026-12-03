"""Original backing track for the Hooporia promo (generated, no samples). 96 BPM, 120 s, stereo 48 kHz."""
import numpy as np, wave
SR=48000; BPM=96; BEAT=60/BPM; DUR=121.0; N=int(SR*DUR)
L=np.zeros(N); R=np.zeros(N); rng=np.random.default_rng(7)
def add(sig,t,pan=0.0,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig)); s=sig[:j-i]*g
    L[i:j]+=s*(1-max(pan,0)); R[i:j]+=s*(1+min(pan,0))
def env(n,a=0.003,d=0.2):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def kick():
    n=int(.45*SR); t=np.arange(n)/SR; f=48+90*np.exp(-t*22); ph=2*np.pi*np.cumsum(f)/SR; return np.sin(ph)*env(n,.001,.18)*1.0
def snare():
    n=int(.25*SR); t=np.arange(n)/SR; nz=rng.standard_normal(n); nz=np.convolve(nz,[1,-1],'same')
    return (nz*0.35+np.sin(2*np.pi*190*t)*0.4)*env(n,.001,.09)
def hat(o=False):
    n=int((.18 if o else .05)*SR); nz=np.diff(rng.standard_normal(n+1)); return nz*env(n,.0005,.06 if o else .015)*0.18
def swish():
    n=int(.7*SR); t=np.arange(n)/SR; nz=rng.standard_normal(n); out=np.zeros(n); a=0
    k=np.exp(-2*np.pi*3000/SR); 
    for i in range(n): a=k*a+(1-k)*nz[i]; out[i]=nz[i]-a
    return out*np.sin(np.pi*t/t[-1])**2*0.12
def bass(f,d):
    n=int(d*SR); t=np.arange(n)/SR; s=np.sin(2*np.pi*f*t)+0.35*np.sin(2*np.pi*2*f*t); return np.tanh(1.6*s)*env(n,.005,d*.7)*0.42
def pluck(f,d):
    n=int(d*SR); t=np.arange(n)/SR; s=np.sign(np.sin(2*np.pi*f*t))*0.25+np.sin(2*np.pi*f*t)*0.6; return s*env(n,.002,.16)*0.16
K=kick(); S=snare(); SW=swish()
root=55.0  # A
scale=[0,3,5,7,10,12]
bassline=[0,0,7,5, 0,0,10,7]; mel=[12,10,7,10, 12,15,12,10, 7,10,12,7, 5,7,3,0]
bars=int(DUR/(4*BEAT))
for b in range(bars):
    t0=b*4*BEAT; intro=b<2; outro=b>=bars-2
    for q in range(4):
        tb=t0+q*BEAT
        if not intro or q in (0,2): add(K,tb,0,0.9)
        if q in (1,3) and not intro: add(S,tb,0.1,0.8)
        for e in range(2):
            add(hat(o=(e==1 and q==3)),tb+e*BEAT/2,-0.3 if e else 0.3)
        add(bass(root*2**(bassline[(b%2)*4+q]/12),BEAT*.95),tb,0,0.0 if intro else 1.0)
    if b%4==3: add(SW,t0+3.5*BEAT,0,1.0)
    if b>=4 and not outro:
        for s in range(8):
            if (s+b)%3==0: add(pluck(root*4*2**(mel[(b*8+s)%16]/12),BEAT*.5),t0+s*BEAT/2,(-.4 if s%2 else .4))
mix=np.stack([L,R],1); mix/=np.max(np.abs(mix))*1.12
fade=int(3*SR); mix[-fade:]*=np.linspace(1,0,fade)[:,None]; mix[:int(.5*SR)]*=np.linspace(0,1,int(.5*SR))[:,None]
w=wave.open('music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close(); print('ok',DUR)

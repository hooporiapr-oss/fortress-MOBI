"""HOOPORIA LEGENDS, gallery introduction: original score (GOSTAR STUDIOS), written note by note here, played by FluidR3 GM (MIT licence), under the six supplied soundtracks.
Clock: kingdoms last 4.4583 s = 8 beats. Impacts of the supplied films are where the timpani and cymbals fall."""
import subprocess, numpy as np, mido
SR=48000; X=14/24; S=[0]; D=[241/24]+[121/24]*4+[241/24]
for d in D[:-1]: S.append(S[-1]+d-X)
END=45.75; B=(D[1]-X)/8; H=[9.10,13.46,15.70,17.77,19.67,22.0,27.03,31.90,34.50]; TITLE=37.42
P=dict(strings=48,trem=44,choir=52,ooh=53,horn=60,bone=57,brass=61,timp=47,harp=46,cel=8,bell=14,cello=42,bass=43,flute=73,vln=40)
EV={k:[] for k in P}; EV['perc']=[]
def n(i,t,d,p,v):
    for q in (p if isinstance(p,(list,tuple)) else [p]): EV[i].append((t,1,q,v)); EV[i].append((t+d,0,q,0))
def swell(i,t0,t1,a,b):
    for k in range(25): EV[i].append((t0+(t1-t0)*k/24,2,11,int(a+(b-a)*(k/24)**1.5)))
def roll(t0,t1,p,a,b):
    t=t0
    while t<t1: u=(t-t0)/(t1-t0); n('timp',t,.12,p,int(a+(b-a)*u**1.6)); t+=.075
A1,C2,E2,F1,G1=33,36,40,29,31
# 1 THE CREATION: one low A, voices, light rising
n('bass',0,9.1,[A1,45],70); swell('bass',0,9,40,110); n('ooh',.8,4.2,[57,64],62); n('choir',4.6,4.5,[53,60,64,69],72); swell('choir',4.6,9.05,50,125); swell('ooh',.8,3,30,100)
n('horn',2.2,1.0,57,58); n('horn',3.2,1.6,64,64); n('horn',4.9,.9,65,68); n('horn',5.8,1.0,64,70); n('horn',6.8,2.2,69,80)
n('strings',4.6,4.5,[41,53,57],64); swell('strings',4.6,9.05,35,125)
for k in range(24): n('harp',5+k*.17,.5,[57,60,64,69,72,76,81,84][k%8],34+k)
roll(7.2,9.05,45,18,100)
# 2-5 four kingdoms: Am F C G, one voice each, one pulse
CH=[([45,57,60,64,69],A1),([41,57,60,65,69],F1),([48,55,60,64,67],C2),([43,55,59,62,67],G1)]
MEL=[('horn',[(0,2,69),(2,1,71),(3,1,72),(4,3,76)]),('vln',[(0,2,77),(2,1,76),(3,1,72),(4,3,81)]),('cel',[(0,1,79),(1,1,84),(2,1,88),(3,1,91),(4,3,88)]),('flute',[(0,2,79),(2,1,81),(3,1,83),(4,3,86)])]
for k,((c,b),(ins,m)) in enumerate(zip(CH,MEL)):
    t=S[k+1]; L=8*B
    n('bass',t,L,[b,b+12],78); n('strings',t,L,c[1:],70); n('choir',t,L,c[2:],60+5*k)
    for a,d,p in m: n(ins,t+a*B,d*B*.98,p,96); n('strings' if ins!='vln' else 'horn',t+a*B,d*B*.98,p-12,62)
    for e in range(16): n('cello',t+e*B/2,B*.42,[b+12,b+19,b+24,b+19][e%4],(84 if e%4==0 else 64)+4*k)
    for e in ([0,3,4,6,7] if k<3 else [0,2,3,4,5,6,7]): n('timp',t+e*B,.4,b+12 if b+12>=40 else b+24,70+6*k)
    if k==2:
        for e in range(32): n('harp',t+e*B/4,.5,[72,76,79,84,88,84,79,76][e%8],50)
# 6 THE CONVERGENCE: everyone
t=S[5]
for a,L,c,b in ((0,4,[57,60,64,69],A1),(4,4,[57,60,65,69],F1),(8,4.94,[55,59,62,67,71],G1)):
    u=t+a*B; n('bass',u,L*B,[b,b+12],84); n('strings',u,L*B,c,80); n('choir',u,L*B,[x for x in c]+[c[0]+12],78); n('trem',u,L*B,[c[-1]+12,c[1]+12],60)
    for e in range(int(L*2)): n('cello',u+e*B/2,B*.42,[b+12,b+19,b+24,b+19][e%4],92 if e%4==0 else 74)
    for e in range(int(L)): n('timp',u+e*B,.4,b+12 if b+12>=40 else b+24,78+a*2)
for i,v in (('horn',92),('vln',84)):
    o=0 if i=='horn' else 12
    for a,d,p in ((0,2,64),(2,1,69),(3,1,71),(4,2,72),(6,1,71),(7,1,69),(8,2,71),(10,1,74),(11,1.9,79)): n(i,t+a*B,d*B*.98,p+o,v)
swell('choir',t,34.45,75,127); swell('trem',t,34.45,30,120); roll(32.4,34.45,43,30,115)
# the climax, then the title
for u,L,c,b,v in ((34.5,1.45,[53,57,60,65,69,72],F1,112),(35.95,1.47,[55,59,62,67,71,74],G1,114),(TITLE,6.6,[57,61,64,69,73,76],A1,118)):
    n('bass',u,L,[b,b+12],100); n('strings',u,L,c,96); n('choir',u,L,c[2:]+[c[2]+12],104); n('brass',u,L*.97,c[1:5],86); n('bone',u,L*.97,[c[0]-12,c[0]],96); n('trem',u,L,[c[-1],c[-1]+12],70); n('timp',u,.8,b+12 if b+12>=40 else b+24,122)
for u,d,p in ((34.5,.72,81),(35.22,.73,84),(35.95,.72,83),(36.67,.75,86),(TITLE,3.6,88)): n('horn',u,d*.98,p-12,112); n('vln',u,d*.98,p,96)
n('bell',34.5,3,[69,81],96); n('bell',TITLE,5,[69,76,81],104); roll(36.8,37.38,45,50,115)
for k,p in enumerate([69,73,76,81,85,88,93]): n('harp',TITLE+.1+k*.11,2.5,p,72)
for k,p in enumerate((81,85,88)): n('cel',(39.0,40.2,41.3)[k],2,[p,p-12],74)   # one light note per line of the billboard
for i in ('choir','strings','trem','brass','bone','vln','horn','bass'): swell(i,42.6,45.6,120,14)
for h in H[:-1]: EV['perc'].append((h,1,49,64+4*H.index(h))); n('timp',h,1,45,110)
for h in (34.5,TITLE): n('perc',h,3,[49,57],120)
def stem(name,ev,gain):
    m=mido.MidiFile(ticks_per_beat=1000); T=mido.MidiTrack(); m.tracks.append(T); ch=9 if name=='perc' else 0; last=0
    if ch==0: T.append(mido.Message('program_change',channel=0,program=P[name]))
    T.append(mido.Message('control_change',channel=ch,control=91,value=90))
    for t,k,a,b in sorted(ev,key=lambda e:(round(e[0]*2000),e[1])):   # tempo 120: 2000 ticks a second
        x=round(t*2000); d=x-last; last=x
        T.append(mido.Message('note_on',channel=ch,note=a,velocity=min(b,127),time=d) if k==1 else mido.Message('note_off',channel=ch,note=a,time=d) if k==0 else mido.Message('control_change',channel=ch,control=a,value=max(0,min(b,127)),time=d))
    m.save(f'mid/{name}.mid'); subprocess.run(['fluidsynth','-ni','-q','-r',str(SR),'-g','.5','-R','1','-C','0','-o','synth.reverb.room-size=.85','-o','synth.reverb.width=60','-o','synth.reverb.level=.7','-O','float','-T','wav','-F',f'mid/{name}.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',f'mid/{name}.mid'],check=True)
    return load(f'mid/{name}.wav')*10**(gain/20)
N=int(END*SR)
def load(f,af='anull'):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
    o=np.zeros((max(N,0),2)); o[:min(N,len(a))]=a[:N]; return o
if __name__=='__main__':
    import os; os.makedirs('mid',exist_ok=True)
    G=dict(strings=0,trem=-6,choir=1,ooh=0,horn=1,bone=-3,brass=-4,timp=0,harp=-3,cel=-2,bell=-6,cello=-2,bass=0,flute=0,vln=-5,perc=-7); mus=sum(stem(k,v,G[k]) for k,v in EV.items() if v)
    # the six supplied soundtracks, in full, joined where the pictures join
    fx=np.zeros((N,2)); LV={1:-1,2:0,3:-1,4:-3,5:2,6:-1}
    for k in range(6):
        a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'src/{k+1}.mp4','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float); L=len(a); w=np.ones(L); x=int(X*SR)
        if k: w[:x]=np.sin(np.linspace(0,np.pi/2,x))
        e=x if k<5 else int(1.2*SR); w[-e:]*=np.cos(np.linspace(0,np.pi/2,e)); i=int(S[k]*SR); L=min(L,N-i); fx[i:i+L]+=(a*w[:,None])[:L]*10**(LV[k+1]/20)
    r=lambda a:20*np.log10(np.sqrt((a**2).mean())+1e-9); print('music',r(mus),'films',r(fx)); mus*=10**((r(fx[:int(37*SR)])+1.5-r(mus[:int(37*SR)]))/20)
    np.save('mus.npy',mus.astype(np.float32)); np.save('fx.npy',fx.astype(np.float32)); env=np.interp(np.arange(N)/SR,[0,4.6,9.0,9.1,10.2,13.9,27.0,27.6,31.9,34.4,34.5,END],[-5,-3,-1.5,0,-3,-2.5,-2,-2.5,-2,-1,1.2,1.2]); mix=(mus+fx)*10**(env/20)[:,None]; mix[-int(1.2*SR):]*=np.linspace(1,0,int(1.2*SR))[:,None]**1.5; mix/=abs(mix).max()*1.05
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_f32le','mix.wav'],input=mix.astype(np.float32).tobytes(),check=True)

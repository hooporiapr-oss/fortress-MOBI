"""HOOPORIA LEGENDS, gallery introduction. film.py land|port en|es  [still t t t]. The six films are read, never written. Nothing is generated and nothing is stretched: the portrait edition is a moving camera over the original pictures (one scale for width and height); above and below, the night sky and the polished floor continue from the picture itself."""
import sys,subprocess,numpy as np,cv2,os
cv2.setNumThreads(1); F,Lg=sys.argv[1:3]; FPS=24; X=14; LEN=[241,121,121,121,121,241]; S=[0]
for l in LEN[:-1]: S.append(S[-1]+l-X)
W,H=(1920,1080) if F=='land' else (1080,1920); BB=884; TOTAL=1098; TITLE=898   # billboard begins, title lands (37.42 s), end 45.75 s
ease=lambda x:(lambda t:t*t*t*(t*(t*6-15)+10))(min(1,max(0,x)))
def path(keys,t):
    for (a,*u),(b,*v) in zip(keys,keys[1:]):
        if t<=b: e=ease((t-a)/(b-a)); return [p+(q-p)*e for p,q in zip(u,v)]
    return list(keys[-1][1:])
# camera of the portrait edition: second, centre (part of the width), width of the picture shown
CAM=[[(0,.5,.44),(9,.5,.40),(10.1,.5,.40)],[(0,.385,.40),(2.6,.405,.40),(4.3,.56,.42),(5.1,.565,.42)],[(0,.30,.40),(2.5,.33,.40),(4.3,.65,.42),(5.1,.66,.42)],[(0,.29,.40),(2.5,.31,.40),(4.3,.645,.42),(5.1,.655,.42)],[(0,.215,.40),(2.6,.23,.40),(4.2,.70,.44),(5.1,.71,.44)],
     [(0,.245,.42),(1.7,.255,.42),(4.6,.745,.42),(5.0,.745,.42),(6.9,.51,.78),(8.5,.505,.50),(10.1,.505,.47)]]
rng=np.random.default_rng(52)
def stars(w,h,n):
    im=np.zeros((h,w,3),np.float32); ph=rng.random((h,w)).astype(np.float32)*6.28
    for _ in range(n):
        x,y=rng.integers(3,w-3),rng.integers(3,h-3); b=rng.random()**4*230+25; c=np.array([1,.93,.82] if rng.random()<.5 else [.8,.9,1.])[::-1]; cv2.circle(im,(int(x),int(y)),int(rng.choice([0,0,0,1])),(c*b).tolist(),-1,cv2.LINE_AA)
    return cv2.GaussianBlur(im,(0,0),.7)+cv2.GaussianBlur(im,(0,0),3)*.8,ph
SKY,SPH=stars(W,H,int(W*H/2600))
def portrait(fr,k,t):
    c,w=path(CAM[k],t); w*=1920; s=W/w; h=1080*s; x0=min(1920-w,max(0,c*1920-w/2)); y0=(H-h)*(.46 if k<5 else .52)
    pic=cv2.warpAffine(fr,np.float32([[s,0,-x0*s],[0,s,y0]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101).astype(np.float32)
    pic+=.22*(pic-cv2.GaussianBlur(pic,(0,0),1.6))
    Y=np.arange(H,dtype=np.float32); up=np.clip((y0+96-Y)/94,0,1); dn=np.clip((Y-(y0+h-46))/92,0,1); up=up*up*(3-2*up); dn=dn*dn*(3-2*dn)
    sm=cv2.resize(pic,(W//8,H//8),interpolation=cv2.INTER_AREA)
    a=int(max(1,(y0+12)//8)); 
    # sky: the colours of the picture's upper edge, far out of focus, sinking into a night of stars
    band=cv2.GaussianBlur(sm[a:a+10].mean(0,keepdims=True),(0,0),7,sigmaY=.01); fall=np.exp(-np.clip(y0+60-Y,0,None)/125)[:,None,None]; sky=cv2.resize(band,(W,1))*fall*.85+np.array([15,7,5],np.float32)+SKY*1.9*(1-fall*.8)*(.75+.25*np.sin(SPH+t*2.2))[...,None]
    # floor: its own reflection, softer and darker with distance
    r=cv2.resize(cv2.GaussianBlur(sm,(0,0),1.6,sigmaY=5),(W,H),interpolation=cv2.INTER_CUBIC); fl=np.exp(-np.clip(Y-(y0+h-46),0,None)/190)[:,None,None]*.80; floor=r*fl+np.array([14,8,6],np.float32)*(1-fl)
    u,d=up[:,None,None],dn[:,None,None]; return np.clip(pic*(1-u-d)+sky*u+floor*d,0,255)
class Src:
    def __init__(s,k,skip=0): s.k=k; s.i=skip-1; s.p=subprocess.Popen(['ffmpeg','-v','error','-i',f'src/{k+1}.mp4','-vf',f'select=gte(n\\,{skip}),format=bgr24','-fps_mode','passthrough','-f','rawvideo','-'],stdout=subprocess.PIPE); s.f=None
    def at(s,i):
        while s.i<i:
            b=s.p.stdout.read(1920*1080*3)
            if len(b)<1920*1080*3: break
            s.f=np.frombuffer(b,np.uint8).reshape(1080,1920,3); s.i+=1
        return s.f.astype(np.float32) if F=='land' else portrait(s.f,s.k,i/FPS)
def bloom(im,sg): s=cv2.resize(im,(W//8,H//8),interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(np.clip(s-70,0,None),(0,0),sg/8),(W,H),interpolation=cv2.INTER_CUBIC)
def join(A,B,u):   # one picture becomes the next through its own light
    e=ease(u); g=np.sin(np.pi*u); M=A*(1-e)+B*e; return 255-(255-M)*(1-np.clip((bloom(A,90)*(1-e)+bloom(B,90)*e)*g*1.05,0,255)/255)
def reveal(A,B,u,c):   # a ring of light, like the rings inside the films, opens from the raised ball and leaves the next kingdom behind it
    r=np.hypot(XX-c[0]*W,YY-c[1]*H)/np.hypot(max(c[0],1-c[0])*W,max(c[1],1-c[1])*H); R=-.12+1.32*(u*u*(3-2*u)*.55+u*.45); m=np.clip((R-r)/.07+.5,0,1); m=(m*m*(3-2*m))[...,None]
    ring=np.exp(-((r-R)/.013)**2)*.95+np.exp(-((r-R)/.045)**2)*.42+np.exp(-((r-R)/.15)**2)*.26; M=A*(1-m)+B*m; g=np.sin(np.pi*min(1,max(0,u))); return 255-(255-M)*(1-np.clip(ring*min(1,3*g),0,1)[...,None]*np.array([.58,.84,1.],np.float32))
BALL=[None,None,(.365,.05),(.455,.07),(.445,.06),(.345,.06)] if F=='land' else [None,None,(.55,.20),(.5,.21),(.55,.21),(.5,.42)]
# billboard
ST=[None,None]
def neb():
    n=np.zeros((H,W),np.float32)
    for q,a in((5,1.),(11,.5),(23,.25),(47,.12)): n+=a*cv2.resize(rng.random((q*H//W+2,q+2)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    n=(n-n.min())/(n.max()-n.min()); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); d=np.sqrt(((xx-W/2)/W)**2+((yy-H*.5)/H)**2); v=np.clip(1-d*1.35,0,1)
    a=np.clip(n-.38,0,1)[...,None]*v[...,None]; return np.array([20,9,6],np.float32)+a*np.array([120,46,62],np.float32)+np.exp(-(d/.30)**2)[...,None]*np.array([8,22,40],np.float32)*n[...,None]
XX,YY=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
DUST=[(rng.random(),rng.random(),rng.random()*.5+.2,rng.random()*6.28,rng.random()) for _ in range(150)]
def load(i): a=cv2.imread(f'text/{F}-{Lg}-{i}.png',cv2.IMREAD_UNCHANGED).astype(np.float32); return a[...,:3],a[...,3:]/255
TXT={i:load(i) for i in 'tcde'}; NEB=None
XX,YY=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
def board(f):
    global NEB
    if NEB is None: NEB=neb()
    t=(f-BB)/FPS; z=1+.018*t/9; M=np.float32([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)]]); im=cv2.warpAffine(NEB,M,(W,H),borderMode=cv2.BORDER_REFLECT)+SKY*(.7+.3*np.sin(SPH+t*2))[...,None]
    d=np.zeros((H,W),np.float32)
    for x,y,v,p,s in DUST: cv2.circle(d,(int((x*W+20*np.sin(t*.5+p))*16),int(((y-v*t*.07)%1)*H*16)),int((.7+1.7*s)*16),float(.35+.35*np.sin(t*1.6+p)),-1,cv2.LINE_AA,4)
    im+=cv2.GaussianBlur(d,(0,0),1.1)[...,None]*np.array([90,185,255],np.float32)
    for i,t0 in(('t',TITLE-6),('c',936),('d',965),('e',991)):
        a=ease((f-t0)/(14 if i=='t' else 20))
        if a<=0: continue
        c,al=TXT[i]
        if i=='t' and f<t0+60: k=1+.10*(1-ease((f-t0)/60)); m=np.float32([[k,0,W/2*(1-k)],[0,k,H/2*(1-k)]]); c=cv2.warpAffine(c,m,(W,H),flags=cv2.INTER_CUBIC); al=cv2.warpAffine(al,m,(W,H),flags=cv2.INTER_CUBIC)[...,None]
        al=np.clip(al.reshape(H,W,1),0,1); sw=(f-t0)/FPS; pos=-.2+((sw-.35)/1.5)*1.5; b=np.exp(-(((XX+YY*.35)/W-pos)/.055)**2)[...,None]*105 if 0<sw<2.2 else 0
        im=im*(1-al*a)+(np.clip(c+b,0,255))*al*a
    g=np.exp(-((f-TITLE)/9)**2) if f<TITLE else np.exp(-(f-TITLE)/11)
    if g>.01: q=np.exp(-(((XX-W/2)/(W*.75))**2+((YY-H*.42)/(H*.40))**2))[...,None]; im=255-(255-np.clip(im,0,255))*(1-q*g*.95*np.array([.22,.62,1.],np.float32))*(1-q**5*g*.75*np.array([.75,.95,1.],np.float32))
    return np.clip(im,0,255)
SRC={}
def frame(f):
    L=[k for k in range(6) if S[k]<=f<S[k]+LEN[k]]
    def g(k):
        if k not in SRC: SRC[k]=Src(k,f-S[k])
        return SRC[k].at(f-S[k])
    if not L: im=board(f)
    else:
        im=g(L[0])
        if len(L)>1: u=(f-S[L[1]]+1)/(X+1); im=join(im,g(L[1]),u) if L[1]==1 else reveal(im,g(L[1]),u,BALL[L[1]])
        elif f>=BB: im=join(im,board(f),(f-BB+1)/(S[5]+241-BB+1))
    for k in list(SRC):
        if f>S[k]+LEN[k]: SRC.pop(k).p.kill()
    if f<12: im=im*ease((f+1)/13)
    if f>TOTAL-16: e=ease((f-TOTAL+16)/15); im=im*(1-e)+np.array([36,10,18],np.float32)*e
    return np.clip(im+(rng.random((H,W,1),np.float32)-.5)*1.6,0,255).astype(np.uint8)
if len(sys.argv)>3 and sys.argv[3]=='still':
    for q in sys.argv[4:]: SRC.clear(); cv2.imwrite(f'out/{F}-{Lg}-{q}.jpg',frame(round(float(q)*FPS)),[1,88])
else:
    a,b=map(int,sys.argv[3:5]); o=sys.argv[5]
    e=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','14','-g','48','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',o+'.part.mp4'],stdin=subprocess.PIPE)
    for f in range(a,b): e.stdin.write(frame(f).tobytes())
    e.stdin.close(); assert e.wait()==0; os.rename(o+'.part.mp4',o); print('done',o)

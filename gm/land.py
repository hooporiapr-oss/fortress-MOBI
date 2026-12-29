"""HOOPORIA Grand Opening, native landscape 1920x1080 made from the approved portrait film only: no generation, no stretching.
A virtual camera frames the film at about 1.2x; beyond its left and right edges the arena continues in correct perspective: floor and ceiling are planes, so an enlargement about their vanishing point is the same plane, nearer."""
import cv2, numpy as np, subprocess, sys
from concurrent.futures import ProcessPoolExecutor as X
N=241; W,H=1080,1920; VP=np.load('vps.npy')
def curve(keys):
    from scipy.interpolate import PchipInterpolator as P
    k=np.array(keys,float); return P(k[:,0],k[:,1])(np.arange(1,N+1))
# frame height taken from the film, and its center, in film pixels
HT=curve([(1,905),(48,905),(84,885),(108,850),(150,865),(168,920),(200,930),(241,905)]); CY=curve([(1,1140),(48,1130),(70,1090),(86,1025),(104,945),(128,930),(150,925),(168,935),(186,955),(206,1015),(224,1055),(241,1065)])
LOW=curve([(1,12.5),(70,12.5),(96,9),(156,9),(180,12),(241,12.5)])                       # where the stands end and the dark wall begins, in degrees above the horizon
UP=curve([(1,43),(72,43),(80,68),(100,68),(110,43),(150,43),(156,66),(173,66),(182,43),(241,43)])   # its upper limit at the left, higher while the sign crosses the edge of the film
TOT=HT*16/9-W                                                   # width to add
L=TOT/2*curve([(1,1),(58,1),(104,0),(152,0),(212,1),(241,1)]); assert (L<=np.maximum(0,1.05*(VP[:,0]-90))+1).all()      # the frame glides; the left side is only extended where the film allows it
# the clean outer strip of the film on each side (outside the player, the ball and the signs), as a fraction of the width
SL=curve([(1,.13),(60,.13),(84,.06),(100,.05),(150,.05),(176,.06),(200,.10),(241,.13)])*W; SR=W-curve([(1,.13),(60,.13),(84,.08),(100,.10),(150,.10),(176,.07),(200,.08),(241,.13)])*W
sm=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
def clean(im,vx,vy,low,i):
    """The wall between the stands and the ceiling, without signs or backboards: they appear once, in the film itself, and are never repeated in the added arena."""
    u8=np.clip(im,0,255).astype(np.uint8); b=cv2.morphologyEx(u8,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(71,71))); b=cv2.GaussianBlur(b.astype(np.float32),(0,0),22)
    lu=b.mean(2,keepdims=True); b=lu*np.array([1.06,1,.96],np.float32)+(b-lu)*(.2+.8*sm((lu-35)/60))     # a dark wall stays neutral; a lit one keeps its color
    Y,Xx=np.mgrid[0:H,0:W].astype(np.float32); a=np.degrees(np.arctan2(vy-Y,np.abs(Xx-vx)+1)); m=sm((a-low+1.5)/3)*np.where(Xx<vx,sm((UP[i-1]-a)/6),sm((43-a)/6))
    if i<34: m=np.maximum(m,sm((34-i)/14)*sm((a+16)/3)*sm((3-a)/3)*(Xx<vx))                     # the table at the left edge of the first second
    return im+(b-im)*m[...,None]
def frame(i):
    im=cv2.imread(f'f/{i:04d}.png').astype(np.float32); n=i-1; vx,vy=VP[n]; h=HT[n]; w=h*16/9; k=h/1080; x0=-L[n]; y0=CY[n]-h/2
    X0,Y0=np.meshgrid(x0+(np.arange(1920)+.5)*k-.5,y0+(np.arange(1080)+.5)*k-.5); cl=clean(im,vx,vy,LOW[n],i); g=lambda src,x,y:cv2.remap(src,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LANCZOS4 if src is im else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)
    r=g(im,X0,Y0); m=5; band=64
    for side in (0,1):
        near=float(sm((vx-105)/60)) if side==0 else 1.
        if near<=0: continue                                                  # the vanishing point is at the edge itself: nothing is added on this side
        edge=m if side==0 else W-1-m; inner=SL[n] if side==0 else SR[n]; s=(edge-vx)/(inner-vx) if abs(inner-vx)>1 else 1.2; s=max(s,1.03)
        dist=(X0-edge) if side==0 else (edge-X0); c=np.nonzero((dist<band).any(0))[0]
        if not len(c) or (dist.min()>=band): continue
        c0,c1=c[0],c[-1]+1; xx,yy,dd=X0[:,c0:c1],Y0[:,c0:c1],dist[:,c0:c1]; rat=np.maximum((xx-vx)/(edge-vx),1e-3); u=np.log(rat)/np.log(s); q=np.maximum(np.ceil(u),0); f=u-q+1
        def copy(p): z=s**p; return g(cl,vx+(xx-vx)/z,vy+(yy-vy)/z)
        ext=copy(np.maximum(q,1)); wt=np.where(q>=1,sm((f-.45)/.55),0)[...,None]; ext=ext*(1-wt)+copy(np.maximum(q,1)+1)*wt
        # inside the film: its last pixels melt into the arena beyond
        inn=near*sm(1-dd/band)[...,None]; inside=(dd>0)[...,None]; one=copy(np.ones_like(q)); film=r[:,c0:c1]
        res=np.where(inside,film*(1-inn)+one*inn,ext); fall=1-.38*np.clip(-dd/540,0,1)**1.1; r[:,c0:c1]=res*fall[...,None]
    return np.clip(r,0,255).astype(np.uint8)
def png(i): cv2.imwrite(f'o/{i:04d}.png',frame(i)); return i
if __name__=='__main__' and sys.argv[1]=='all':
    import os; os.makedirs('o',exist_ok=True); cv2.setNumThreads(1)
    with X(2) as p: list(p.map(png,range(1,N+1),chunksize=4))
    print('done')
elif __name__=='__main__':
    ids=[int(a) for a in sys.argv[1:]]; rows=[]
    for i in ids: rows.append(frame(i)[::2,::2])
    cv2.imwrite('t.png',np.vstack([np.hstack(rows[j:j+2]) for j in range(0,len(rows),2)]))

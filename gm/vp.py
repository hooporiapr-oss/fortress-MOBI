import cv2, numpy as np, json
from concurrent.futures import ProcessPoolExecutor as X
K=4   # quarter size
def prep(i):
    g=cv2.imread(f'f/{i:04d}.png'); g=cv2.resize(g,(270,480),interpolation=cv2.INTER_AREA).astype(np.float32).max(2); b=np.clip(g-cv2.GaussianBlur(g,(0,0),5),0,40); return b
def score(b,vx,vy,ys,xs,w):
    a=np.arctan2(ys-vy,xs-vx); lo,hi=-np.pi,np.pi; n=1440; h=np.bincount(((a-lo)/(hi-lo)*n).astype(int)%n,w,n); c=np.bincount(((a-lo)/(hi-lo)*n).astype(int)%n,minlength=n)+4; r=h/c; m=c>12; r=r[m]; return r.std()/(r.mean()+1e-3)
def one(i):
    b=prep(i); m=np.zeros_like(b,bool); m[10:180,:]=1; ys,xs=np.nonzero(m); w=b[ys,xs]; best=None
    for st,rad in ((12,None),(4,12),(1.5,4)):
        cx=np.arange(20,251,st) if rad is None else np.arange(best[1]-rad,best[1]+rad+.1,st); cy=np.arange(190,281,st) if rad is None else np.arange(best[2]-rad,best[2]+rad+.1,st)
        best=max((score(b,x,y,ys,xs,w),x,y) for x in cx for y in cy)
    return [i,float(best[1]*K),float(best[2]*K),float(best[0])]
if __name__=='__main__':
    with X() as p: r=list(p.map(one,range(1,242,4)))
    json.dump(r,open('vp.json','w'))
    for x in r: print(x[0],round(x[1]),round(x[2]),round(x[3],2),end=' | ')

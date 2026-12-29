"""Corrects the arena sign of the approved film: RISE TO / TO THE / CHALLENGE -> RISE / TO THE / CHALLENGE. Only the duplicated word's own area changes; every other pixel stays."""
import cv2,numpy as np
def load(i): return cv2.imread(f'sg/f/{i:04d}.png')
def white(im):
    m=im.min(2).astype(np.float32); return cv2.GaussianBlur(np.clip((m-130)/90,0,1),(0,0),1.)
REF=57; ox,oy=780,870; ref=white(load(REF))[oy:oy+190,ox:ox+230]
s=1/3.2
TO=np.float32([[312,56],[476,56],[476,172],[312,172]])*s                 # the word, in the reference crop
right=(int(312*s),int(50*s),int(540*s),int(402*s)); full=(int(6*s),int(50*s),int(540*s),int(402*s))   # crops: TO / HE / NGE, visible longest; and the whole sign
def track(i,M,c):
    im=white(load(i)); x0,y0,x1,y1=c; A=M.copy().astype(np.float32); A[:,2]+=A[:,:2]@np.float32([x0,y0])
    try: cc,A=cv2.findTransformECC(ref[y0:y1,x0:x1],im,A,cv2.MOTION_AFFINE,(3,200,1e-6),None,3)
    except cv2.error as e: return 0,M
    A=A.copy(); A[:,2]-=A[:,:2]@np.float32([x0,y0]); return cc,A
T={}
def run(seq,M):
    prev=None
    for i in seq:
        g=M if prev is None else 2*M-prev
        best=max((track(i,g0,k)+(n,) for g0 in (g,M) for n,k in (('full',full),('right',right))),key=lambda a:a[0]+(.03 if a[2]=='full' else 0))
        if best[0]<.6: print('stop',i,round(best[0],3)); break
        T[i]=(best[1],best[0],best[2]); prev,M=M,best[1]
I=np.float32([[1,0,ox],[0,1,oy]])
run(range(57,0,-1),I); run(range(57,110),I)
k=1.14; G=np.float32([[k,0,820-ox*0-7.],[0,k,720-4.]])
run(range(205,242),G); run(range(205,155,-1),G)
np.save('sg/T.npy',T,allow_pickle=True)
print(min(T),max(T),len(T)); print([(i,round(T[i][1],2),T[i][2][0]) for i in sorted(T) if T[i][1]<.93 or T[i][2]=='right'])
for i in (1,57,93,175,205,241): print(i,np.round(T[i][0],2).tolist() if i in T else None)

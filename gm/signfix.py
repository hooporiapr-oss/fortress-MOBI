"""Removes the duplicated word TO of the first line in every frame where it is seen; the wall behind it is rebuilt from the same frame's own pixels around the sign."""
import cv2,numpy as np,sys
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
T=np.load('sg/T.npy',allow_pickle=True).item(); s=1/3.2
A0=cv2.imread('sg/f/0057.png')[870:1060,780:1010]; let=(A0.min(2)>105).astype(np.uint8); let[int(395*s):]=0; let[:int(58*s)]=0; let[:,int(530*s):]=0; let[:,:int(12*s)]=0
B=np.zeros_like(let); B[int(58*s):int(174*s),int(314*s):int(474*s)]=1; to=let*B
# frames where he covers part of the sign: word box by eye (x0,x1,y0,y1), and the edge of his body
MAN={94:(720,770,800,839),163:(763,819,757,799),164:(776,831,754,798),165:(789,844,753,796),166:(800,857,751,793),167:(814,872,748,791),168:(827,887,746,789)}
BODY={93:((731,803),(738,838)),94:((742,802),(749,838)),163:((796,760),(803,797)),164:((783,755),(793,797))}
def laplace(im,unk):
    h,w=unk.shape; idx=-np.ones((h,w),int); ys,xs=np.nonzero(unk); n=len(ys); idx[ys,xs]=range(n); r,c,v=[],[],[]; b=np.zeros((n,3)); d=np.zeros(n)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
        y,x=ys+dy,xs+dx; ok=(y>=0)&(y<h)&(x>=0)&(x<w); d+=ok; k=np.nonzero(ok)[0]; j=idx[y[k],x[k]]; u=j>=0
        r+=list(k[u]); c+=list(j[u]); v+=[-1.]*u.sum(); np.add.at(b,k[~u],im[y[k][~u],x[k][~u]])
    M=coo_matrix((v+list(d),(r+list(range(n)),c+list(range(n)))),shape=(n,n)).tocsc(); o=im.copy(); sol=np.stack([spsolve(M,b[:,q]) for q in range(3)],1); o[ys,xs]=sol; return o
def fix(i,im):
    if i not in T and i not in MAN: return im
    if i in MAN:
        x0,x1,y0,y1=MAN[i]; kx=(x1-x0)/(145*s); ky=(y1-y0)/(106*s); M=np.float32([[kx,0,x0-319*s*kx],[0,ky,y0-64*s*ky]])
    else: M=T[i][0]
    X0=int(M[0,2])-40; Y0=int(M[1,2])-40; X1=min(1080,X0+400); Y1=Y0+330; X0=max(X0,0); M=M.copy(); M[:,2]-=(X0,Y0); c=im[Y0:Y1,X0:X1].astype(np.float32); sz=(c.shape[1],c.shape[0])
    w=lambda m:cv2.warpAffine(m.astype(np.float32),M,sz,flags=cv2.INTER_LINEAR)
    ell=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)); blur=i in range(86,95) or i in range(162,173); r=6 if i in MAN else 5 if blur else 4
    allm=cv2.dilate((w(let)>.3).astype(np.uint8),ell(r+1)); tom=cv2.dilate((w(to)>.3).astype(np.uint8),ell(r))
    if i not in range(187,200): tom=cv2.morphologyEx(cv2.copyMakeBorder(tom,40,40,40,40,cv2.BORDER_CONSTANT),cv2.MORPH_CLOSE,np.ones((31,31),np.uint8))[40:-40,40:-40]; allm|=tom
    if i in MAN: tom[max(0,y0-Y0-4):y1-Y0+3,max(0,x0-X0-4):x1-X0+5]=1; allm|=tom
    # never touch the second line: cut in the middle of the gap between both lines
    Yg,Xg=np.mgrid[0:sz[1],0:sz[0]].astype(np.float32); Mi=cv2.invertAffineTransform(M); ry=(Mi[1,0]*Xg+Mi[1,1]*Yg+Mi[1,2])/s; rx=(Mi[0,0]*Xg+Mi[0,1]*Yg+Mi[0,2])/s
    if i in MAN: ry=(Yg+Y0-y0)/(y1-y0)*106+64
    lim=175.; soft=np.clip((lim-ry)/3.2+.5,0,1)*np.clip((rx-(292 if i not in MAN else -999))/3.2,0,1)
    unk=allm.copy(); body=np.zeros(sz[::-1],np.float32)
    if i in BODY:
        (ax,ay),(bx,by)=BODY[i]; e=ax+(Yg+Y0-ay)*(bx-ax)/(by-ay); body=np.clip(e-(Xg+X0)+.5,0,1); unk|=(Xg+X0<e+5).astype(np.uint8)
    elif i in (90,91,92,165): unk[:, :max(0,int({90:640,91:672,92:700,165:798}[i]-X0))]=1
    smooth=cv2.GaussianBlur(c,(0,0),1.2); f=laplace(smooth,unk>0)
    hp=c-cv2.GaussianBlur(c,(0,0),1.2); sd=np.median(np.abs(hp[unk==0]))*1.48; sd=min(sd,1.1); g=np.random.default_rng(i).normal(0,1,sz[::-1]).astype(np.float32); g=cv2.GaussianBlur(g,(0,0),.8); f+=(g/g.std()*sd)[...,None]
    a=cv2.GaussianBlur(tom.astype(np.float32),(0,0),1.)*1.; a=np.maximum(a,(cv2.erode(tom,ell(1))).astype(np.float32))*soft*(1-body); o=im.copy(); o[Y0:Y1,X0:X1]=np.clip(c+(f-c)*a[...,None]+.5,0,255).astype(np.uint8); return o
if __name__=='__main__':
    if sys.argv[1]=='all':
        for i in range(1,242): cv2.imwrite(f'f/{i:04d}.png',fix(i,cv2.imread(f'sg/f/{i:04d}.png')))
    else:
        R=[]
        for i in [1,20,57,80,88,91,92,93,94,163,164,165,166,167,168,170,175,184,186,187,188,190,205,241]:
            o=fix(i,cv2.imread(f'sg/f/{i:04d}.png')); M=T[i][0] if i in T else None; x=int(M[0,2]) if i in T else MAN[i][0]-110; y=int(M[1,2]) if i in T else MAN[i][2]-20; x=min(max(0,x-10),840); c=o[y-10:y+160,x:x+240]; c=cv2.resize(c,None,fx=1.7,fy=1.7,interpolation=cv2.INTER_CUBIC); cv2.putText(c,str(i),(4,280),0,.6,(0,255,255),1); R.append(c)
        cv2.imwrite('sg/z.png',np.vstack([np.hstack(R[k:k+6]) for k in range(0,24,6)]))

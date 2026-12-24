# one frame of the dive as drawing data : flat colour, tone, part labels, depth order.  photo heroes are posterised by nearest colour (an image filter on the photos)
import sys;sys.path.insert(0,'@ROOT@/v2/py')
import cv2,numpy as np,anim as A,hero2d as h2
from exr import read
from seacomp import hx,l2s,G
W,H=1080,1920
PAL=dict(mint='#a4e0dc',lid='#7db1dc',deep='#4f8cc4',white='#fff8ee',black='#35343d',lip='#f29a90',pink='#f3a9b2',red='#e2473c',coral='#ee6a5f',sun='#ffc650',cream='#fff1d8',leaf='#59b58f',ink='#39424f',steel='#c9d2da',wood='#f3d3a6',plush='#a9dbe4')
NAMES=list(PAL);RGB=np.array([hx(PAL[n]) for n in NAMES],np.float32);IX={n:i for i,n in enumerate(NAMES)}
def lab(x):return cv2.cvtColor(x.astype(np.float32).clip(0,1),cv2.COLOR_RGB2LAB)
LB=lab(RGB[None])[0]
def nearest(im,names,wl=.45):
    """index of the closest palette colour (lightness counts less, so shading does not split a surface)"""
    q=lab(im);ids=np.array([IX[n] for n in names]);best=None
    for i in ids:
        d=(q[...,0]-LB[i,0])**2*wl+(q[...,1]-LB[i,1])**2+(q[...,2]-LB[i,2])**2
        if best is None:best=d.copy();o=np.full(d.shape,i,np.uint8)
        else:m=d<best;best[m]=d[m];o[m]=i
    return o
CUPN=('mint','lid','deep','white','black','lip');PLN=('plush','deep','white','black','pink','red');HATN=('coral','white','black');STN=('white','coral')
def smooth_labels(l,a,k=5):
    l=cv2.medianBlur(l,k);return l
def hero_layers(d,k=1.,center=None,scale=1.,W=W,H=H):
    """list of (part, box, label map, alpha, tone, colour) from back to front, cropped"""
    out=[]
    for part,f in h2.plan(d,k,center,scale):
        i,m=f();sh,sw=i.shape[:2];c=(m@np.array([[0,sw,0,sw],[0,0,sh,sh],[1,1,1,1.]]))[:2];x0,y0=np.floor(c.min(1)).astype(int)-2;x1,y1=np.ceil(c.max(1)).astype(int)+2;x0,y0,x1,y1=max(0,x0),max(0,y0),min(int(W*k),x1),min(int(H*k),y1)
        if x1-x0<4 or y1-y0<4:continue
        r=np.zeros((y1-y0,x1-x0,4),np.float32);h2.place(r,i,h2.Tr(-x0,-y0)@m,part if part in('hatb','head','straw') else None);a=r[...,3];names=dict(cup=CUPN,hatb=HATN,plush=PLN,head=HATN,straw=STN)[part]
        un=lambda q:np.where(q[...,3:]>.02,q[...,:3]/np.maximum(q[...,3:],.02),1.).astype(np.float32);cc=un(r);g1=lambda x:cv2.cvtColor(x.clip(0,1).astype(np.float32),cv2.COLOR_RGB2GRAY)
        if part=='cup':
            i2,m2=f(True);r2=np.zeros_like(r);h2.place(r2,i2,h2.Tr(-x0,-y0)@m2);fc=un(r2);l=nearest(fc,names,.5);l=cv2.medianBlur(l,5);t=g1(cc)/np.maximum(g1(fc),.12)
            l[(l==IX['white'])&(cv2.erode((a>.5).astype(np.uint8),np.ones((9,9)))==0)]=IX['mint']
        else:
            q=cv2.bilateralFilter(cc,5,.12,3) if part=='plush' else cc;l=nearest(q,names,.45)
            if part=='plush':                                               # shadows are not black : only real pupils and stitches stay dark
                n2=nearest(q,[n for n in names if n!='black'],.10);dk=(l==IX['black']);sat=q.max(2)-q.min(2);l=np.where(dk&((g1(q)>.20)|(sat>.13)),n2,l).astype(np.uint8);b_=(l==IX['black']).astype(np.uint8);c_,lb,st,_=cv2.connectedComponentsWithStats(b_);wn=cv2.dilate(np.isin(l,[IX['white'],IX['red']]).astype(np.uint8),np.ones((7,7)))
                for z in range(1,c_):
                    if wn[lb==z].mean()<.30:l[lb==z]=n2[lb==z]
            l=cv2.medianBlur(l,3 if part=='straw' else 5);t=g1(cc)/np.maximum(g1(RGB[l]),.12)
        le=l.copy()                                                          # lettering and the smile line are print, not separate pieces
        if part=='cup':
            c_,lb,st,_=cv2.connectedComponentsWithStats((l==IX['white']).astype(np.uint8));lim=2100*(scale*k)**2;lipd=cv2.dilate((l==IX['lip']).astype(np.uint8),np.ones((9,9)))
            for z in range(1,c_):
                if st[z,4]<lim:q_=lb==z;le[q_]=IX['lip'] if lipd[q_].mean()>.8 else IX['mint']
        out.append((part,np.s_[y0:y1,x0:x1],l,a,t,cc,le))
    return out
class Scene:
    """flat : HxW palette index (255 = open water)   tone : light 0..1.3   oid : object ids   alpha, rgb (lit colour)"""
    def __init__(s,path,b,d=None,hero=True,center=None,scale=1.):
        s.b=b;s.t=b*A.SPB;c=read(path);s.dc=l2s(c['Diffuse Color'].clip(0,1));n=c['Normal'];s.oid=c['Object Index'].astype(np.int32);s.mid=c['Material Index'].astype(np.int32);s.z=c['Depth'];bub=s.oid==999;s.cr=(s.oid>0)&~bub;s.bub=bub
        L=np.array([-.42,-.62,.66],np.float32);L/=np.linalg.norm(L);nl=(n*L).sum(2);s.tone=np.where(s.cr,.60+.52*np.clip(nl,0,1)+.10*np.clip(n[...,2],-1,1),1.).astype(np.float32);s.n=n
        s.rgb=np.where(s.cr[...,None],s.dc,1.).astype(np.float32);s.lab_=np.where(s.cr,s.oid*100+s.mid,0);s.ha=np.zeros(s.z.shape,np.float32);s.hl=np.zeros(s.z.shape,np.int32);s.hc=np.zeros(s.rgb.shape,np.float32);s.ht=np.ones(s.z.shape,np.float32);s.he=np.zeros(s.z.shape,np.int32)
        s.d=A.hero(b) if d is None else d
        if hero:
            for i,(p,bx,l,a,t,c_,le) in enumerate(hero_layers(s.d,center=center,scale=scale)):
                m=a>.5;s.hl[bx][m]=(-100*(i+1)-l.astype(np.int32)-1)[m];s.he[bx][m]=(-100*(i+1)-le.astype(np.int32)-1)[m];s.hc[bx][m]=RGB[l][m];s.ht[bx][m]=t[m];s.ha[bx]=np.maximum(s.ha[bx],a)
        s.front=s.cr&(s.z<3.98);h=(s.hl!=0)&~s.front;s.h=h
        s.lab=np.where(h,s.hl,s.lab_);s.labe=np.where(h,s.he,s.lab_);s.col=np.where(h[...,None],s.hc,s.rgb);s.light=np.where(h,s.ht,s.tone);s.obj=s.cr|h                 # everything that is not water
def edges(l,r=1):
    e=np.zeros(l.shape,bool);e[:,1:]|=l[:,1:]!=l[:,:-1];e[1:]|=l[1:]!=l[:-1];return e
def soft(m,s=.7):return G(m.astype(np.float32),s)
def dil(m,r):
    return cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))
def shift(m,dx,dy,fill=0):
    return cv2.warpAffine(m,np.float32([[1,0,dx],[0,1,dy]]),(m.shape[1],m.shape[0]),borderValue=fill)
def mix(a,b,m):m=m[...,None] if m.ndim==2 else m;return a*(1-m)+b*m
_N={}
def fbm(h,w,scale,seed,oct=4,tile=True):
    """tileable value noise 0..1"""
    k=(h,w,scale,seed,oct)
    if k in _N:return _N[k]
    r=np.random.default_rng(seed);o=np.zeros((h,w),np.float32);a=1.;t=0
    for i in range(oct):
        ny,nx=max(1,int(round(h/scale*2**i))),max(1,int(round(w/scale*2**i)));g=r.random((ny,nx)).astype(np.float32);g=np.pad(g,2,mode='wrap');q=cv2.resize(g,(int(w*(nx+4)/nx),int(h*(ny+4)/ny)),interpolation=cv2.INTER_CUBIC);y,x=int(2*h/ny),int(2*w/nx);o+=a*q[y:y+h,x:x+w];t+=a;a*=.5
    _N[k]=o/t;return _N[k]
def roll(im,dy,dx=0):return np.roll(np.roll(im,int(round(dy))%im.shape[0],0),int(round(dx))%im.shape[1],1)

# act one : grey monday.  b = beats from the first frame (28 frames each)
import sys,os,math;sys.path.insert(0,'@ROOT@/v2/py')
import cv2,numpy as np;cv2.setNumThreads(1)
from plt import *;import anim as A
from seacomp import hx,G
K=1.;PD=R+'plates/';W,H=1080,1920
def setup(k=1.,pd=None):
    global K,PD,W,H;K=k;PD=pd or PD;W,H=int(1080*k),int(1920*k)
_pc={}
def pl_(n):
    if n not in _pc:
        i=plate(PD+n+'.png').astype(np.float32);_pc[n]=pm(i) if i.shape[2]==4 else i
        if len(_pc)>26:_pc.pop(next(iter(_pc)))
    return _pc[n]
class Cam:
    """nominal still pixel (cx,cy) -> middle of the frame, zoom z"""
    def __init__(s,view,NW,NH,cx,cy,z,sh=(0,0)):
        s.NW,s.NH=NW,NH;s.z=z*K;s.ox=(cx*z-540+sh[0])*K;s.oy=(cy*z-960+sh[1])*K;s.v=view.scaled(s.z,s.ox,s.oy)
    def still(s,n,box=None,dx=0,dy=0,filt=None):
        """box = (x0,y0,x1,y1) fractions of the full still, y from the top, when only a part was rendered"""
        i=pl_(n) if isinstance(n,str) else n;x0,y0=(0,0) if box is None else (box[0]*s.NW,box[1]*s.NH);bw=s.NW if box is None else (box[2]-box[0])*s.NW;r=bw/i.shape[1];q=s.z*r;M_=np.float32([[q,0,x0*s.z-s.ox+dx*K+.5*q-.5],[0,q,y0*s.z-s.oy+dy*K+.5*q-.5]]);return cv2.warpAffine(i,M_,(W,H),flags=cv2.INTER_AREA if q<.6 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE if i.shape[2:]==(3,) else cv2.BORDER_CONSTANT)
def lay(im,c):return im*(1-c[...,3:])+c[...,:3]
def canvas():return np.zeros((H,W,4),np.float32)
def smooth(x,a,b):return A.ease((x-a)/(b-a))
def flash_of(b,t,d):return math.exp(-max(0,b-t)/d) if b>=t else 0.
def shake(b,hits,amp=9):
    x=y=0.
    for t,a in hits:
        u=(b-t)*A.SPB
        if 0<=u<.5:e=math.exp(-u*11)*amp*a;y+=e*math.cos(u*62);x+=e*.45*math.sin(u*49+t)
    return x,y
def finish(im,seed,g=.012,v=.20):
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);q=1-v*np.clip(np.hypot((xx-W/2)/(W*.80),(yy-H/2)/(H*.74))-.55,0,1);n=np.random.default_rng(seed).normal(0,1,(H//2+1,W//2+1)).astype(np.float32);n=cv2.resize(n,(W,H));return im*q[...,None]+n[...,None]*g*.6
_rs={}
def rain(im,m,b,k=1.):
    """streaks outside + beads running down the pane, only where the glass is"""
    if 'n' not in _rs:
        r=np.random.default_rng(3);n=np.zeros((960,540),np.float32)
        for i in range(520):x,y,l=r.integers(0,540),r.integers(0,960),r.integers(26,80);cv2.line(n,(int(x),int(y)),(int(x-l*.10),int(y+l)),float(.35+.65*r.random()),1,cv2.LINE_AA)
        _rs['n']=cv2.GaussianBlur(n,(0,0),.8);_rs['d']=[(r.random(),r.random(),r.uniform(3,8),r.uniform(.10,.34),r.random()*6) for _ in range(46)]
    t=b*A.SPB;s=np.zeros((H,W),np.float32)
    for sp,sc_,o in((1.9,1.,.8),(1.35,.7,.5)):q=np.roll(_rs['n'],int(t*sp*960)%960,0);q=cv2.resize(q,(int(W*sc_),int(H*sc_)));q=np.tile(q,(2,2))[:H,:W];s+=q*o
    d=np.zeros((H,W),np.float32)
    for x,y,rr,sp,ph in _rs['d']:
        yy=(y+sp*(t*.45+.22*math.sin(t*2.1+ph)+.08*math.sin(t*5+ph*2)))%1.05;px,py=x*W+3*K*math.sin(t+ph),yy*H*.62;cv2.ellipse(d,((px,py),(rr*2*K,rr*2.6*K),0),.75,-1,cv2.LINE_AA);cv2.ellipse(d,((px+rr*.2*K,py-rr*.6*K),(rr*1.2*K,rr*1.4*K),0),.28,-1,cv2.LINE_AA)
    d=cv2.GaussianBlur(d,(0,0),1.6*K);return im+(m*(s*.10+d*.16)*k)[...,None]*np.array([.9,.96,1.],np.float32)
# ---- sheets of paper in space
DOCS={}
def doc(i,ring=0.):
    k=(i%8,round(ring,1))
    if k not in DOCS:
        t=cv2.imread(R+f'tex/doc/doc{i%8}.png')[...,::-1].astype(np.float32)/255;h_=int(t.shape[0]*420/t.shape[1]);t=cv2.resize(t,(420,h_),interpolation=cv2.INTER_AREA)
        if ring>0:t=stamp(t,i)
        DOCS[k]=np.dstack([t,np.ones(t.shape[:2],np.float32)]).astype(np.float32)
    return DOCS[k]
def stamp(t,seed):
    """the wet ring a cup leaves, with a tiny fish in it : the seal of approval"""
    h,w=t.shape[:2];S_=4;m=np.zeros((h*S_//2,w*S_//2),np.uint8);q=S_/2;cx,cy=w/2,h*.47;R0=w*.315;p=lambda *a:[int(round(v*q*16)) for v in a];cv2.circle(m,tuple(p(cx,cy)),p(R0)[0],255,int(w*.030*q),cv2.LINE_AA,4);cv2.circle(m,tuple(p(cx,cy)),p(R0*.84)[0],255,int(w*.008*q),cv2.LINE_AA,4)
    a=np.linspace(0,2*np.pi,60);fx,fy=cx-R0*.10+R0*.42*np.cos(a),cy+R0*.24*np.sin(a);cv2.fillPoly(m,[np.round(np.c_[fx,fy]*q*16).astype(np.int32)],255,cv2.LINE_AA,4);cv2.fillPoly(m,[np.round(np.array([[cx+R0*.24,cy],[cx+R0*.58,cy-R0*.26],[cx+R0*.50,cy],[cx+R0*.58,cy+R0*.26]])*q*16).astype(np.int32)],255,cv2.LINE_AA,4);cv2.circle(m,tuple(p(cx-R0*.30,cy-R0*.05)),p(R0*.055)[0],0,-1,cv2.LINE_AA,4)
    m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255;r=np.random.default_rng(seed);n=cv2.resize(r.random((h//9+2,w//9+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);m=m*np.clip(.62+.62*n,0,1);M_=cv2.getRotationMatrix2D((cx,cy),float(r.uniform(-24,24)),1.);m=cv2.warpAffine(m,M_,(w,h))[...,None];return t*(1-m*.92)+t*hx('#3f6f9e')*m*.92
def quad(im,v,tex,P3,light=1.,lm=None,shadow=0.,mb=None):
    """perspective card.  P3 : 4 corners (tl,tr,br,bl) in the scene.  lm : light map of the desk"""
    p=np.float32([v.P(*q) for q in P3]);x0,y0=np.floor(p.min(0)).astype(int)-int(14*K)-2;x1,y1=np.ceil(p.max(0)).astype(int)+int(14*K)+2;x0,y0,x1,y1=max(0,x0),max(0,y0),min(W,x1),min(H,y1)
    if x1-x0<3 or y1-y0<3:return im
    h,w=tex.shape[:2];e1,e2=p[1]-p[0],p[3]-p[0];A_=abs(float(e1[0]*e2[1]-e1[1]*e2[0]))/(w*h);src=tex
    if A_<.28:f=max(.12,math.sqrt(A_)*1.25);src=cv2.resize(tex,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);h,w=src.shape[:2]
    T_=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),p-np.float32([x0,y0]));t=cv2.warpPerspective(src,T_,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR);a=t[...,3:].copy();s=np.s_[y0:y1,x0:x1]
    if shadow:im[s]=im[s]*(1-cv2.GaussianBlur(cv2.warpAffine(a[...,0],np.float32([[1,0,4*K],[0,1,7*K]]),(x1-x0,y1-y0)),(0,0),5*K)[...,None]*shadow)
    c=t[...,:3]*(lm[s]*light if lm is not None else light);im[s]=im[s]*(1-a)+c;return im
def flat(x,y,phi,w=.60,h=.84,z=.013):
    c,s=math.cos(math.radians(phi)),math.sin(math.radians(phi));return [(x+a*c-b_*s,y+a*s+b_*c,z) for a,b_ in((-w/2,h/2),(w/2,h/2),(w/2,-h/2),(-w/2,-h/2))]
def fly(x,y,z,rx,ry,rz,w=.60,h=.84):
    R_=cv2.Rodrigues(np.float32([rx,0,0]))[0]@cv2.Rodrigues(np.float32([0,ry,0]))[0]@cv2.Rodrigues(np.float32([0,0,rz]))[0];o=[]
    for a,b_ in((-w/2,h/2),(w/2,h/2),(w/2,-h/2),(-w/2,-h/2)):q=R_@np.float32([a,0,b_]);o.append((x+q[0],y+q[1],z+q[2]))
    n=R_@np.float32([0,-1,0]);return o,.62+.40*abs(float(n[1]*-.75+n[2]*.55))
# ------------------------------------------------------------------ S1  sunday turns into monday
def s1(b):
    z=1.0+.055*A.ease(b/4);sx,sy=shake(b,[(2.02,.7)],7);c=Cam(View(3000,310,490),1300,2300,684+6*b,1150+4*b,z,(sx,sy));T0,T1=1.22,2.10;u=(b-T0)/(T1-T0);im=c.still('k_sun')
    if u>0:
        p=canvas();mo=c.still('k_sunM',(.50,.38,1,.70));y0,y1=int((.38*2300*c.z-c.oy)),int((.70*2300*c.z-c.oy));x0=int(.50*1300*c.z-c.ox);x0,y0,y1=max(0,x0+3),max(0,y0+3),min(H,y1-3);im[y0:y1,x0:]=mo[y0:y1,x0:]
    g=smooth(b,1.98,2.45);ra=c.still('k_rain') if g>0 else None;px,py=c.v.P(.61,.34,.25);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);r=np.hypot(xx-px,yy-py)/K;wv=np.clip((g*2100-r)/260,0,1)*(g>0)
    if g>0:wv=A.ease(1) and wv*wv*(3-2*wv);im=im*(1-wv[...,None])+gray(ra)*wv[...,None]
    # the star, half out of frame, watches it happen
    lk=A.hold(b,[(-1,(.25,-.35)),(.55,(-.3,-.5)),(1.15,(.85,.10)),(2.95,(.10,.05)),(3.45,(-.12,.0))],.22);gulp=A.ringS((b-2.02)*A.SPB,4.2,7) if b>2.02 else 0;cu=canvas();cup_at(cu,c.v,22+3*math.sin(b*.8),lk,sx=1+.018*gulp,sy=1-.028*gulp);cg=gray(cu);im=lay(im,cu*(1-wv[...,None])+cg*wv[...,None])
    if 0<=u<=1:
        i=min(29,int(3+u*26.99));f=c.still('flip_%02d'%i,(.45,0,1,.75));fg=gray(f);im=lay(im,f*(1-wv[...,None])+fg*wv[...,None])
    dk=1-.10*flash_of(b,2.02,.10)-.05*smooth(b,2,2.6);return im*dk
# ------------------------------------------------------------------ S2  the paper piles up
DROP=[4.5,5.0,5.5,6.0,6.5,7.0]
def s2(b):
    n=sum(b>=t for t in DROP);sh=shake(b,[(t,.75+.09*i) for i,t in enumerate(DROP)],12);z=1.0+.07*A.ease((b-4)/4);c=Cam(WIDE,1300,2300,650,1225,z,sh);im=c.still('v_0');BX=(.10,.48,.92,.90)
    if n:
        s=c.still('v_%d'%n,BX);x0,x1=[int(q*1300*c.z-c.ox) for q in(BX[0],BX[2])];y0,y1=[int(q*2300*c.z-c.oy) for q in(BX[1],BX[3])];x0,x1,y0,y1=max(0,x0+3),min(W,x1-3),max(0,y0+3),min(H,y1-3);im[y0:y1,x0:x1]=s[y0:y1,x0:x1]
    m=c.still('w_v')[...,3];im=gray(rain(im,m,b))
    # hops with every thud, eyes follow the last one
    dz=0;sq=0
    for i,t in enumerate(DROP):
        u=(b-t)/.40
        if 0<=u<1:dz+=.075*4*u*(1-u)
        w=(b-t-.40)*A.SPB
        if 0<=w<.3:sq+=A.ringS(w,5,12)*.05
    lk=A.hold(b,[(3,(0.,0.)),(4.42,(-.8,.35)),(4.92,(.8,.35)),(5.42,(-.8,.15)),(5.92,(.8,.1)),(6.42,(-.8,-.1)),(6.92,(.8,-.1)),(7.42,(0.,0.))],.12);cu=canvas();cup_at(cu,c.v,14,lk,dz=dz,sx=1+sq,sy=1-sq);cu=gray(cu)
    if dz>.004:im=im*1
    im=lay(im,cu)
    for i,t in enumerate(DROP):
        u=(b-t+.46)/.46
        if 0<u<1:
            f=pl_('c_%d'%i);acc=canvas();N=5
            for q in range(N):uu=u-q*.012;acc+=c.still(f,BX,0,-1750*(1-uu*uu))/N
            im=lay(im,gray(acc))
        w=(b-t)*A.SPB
        if 0<=w<.55:                                                           # dust and loose pages
            X=-.64 if i%2==0 else .66;px,py=c.v.P(X,-.1,.03);p=np.zeros((H,W),np.float32)
            for q in range(9):a=(q-4)/4;r_=(26+34*A.eo(w/.4))*K*(1-.25*abs(a));cv2.circle(p,(int(px+a*(60+150*A.eo(w/.4))*K),int(py-(10+16*math.cos(a*1.4))*A.eo(w/.4)*K)),max(1,int(r_*.6)),.5*(1-w/.55),-1,cv2.LINE_AA)
            im=im+(G(p,12*K)*.42)[...,None]*np.array([.95,.98,1.03],np.float32)
            rr=np.random.default_rng(20+i)
            for q in range(2):
                vx,vz=rr.uniform(-.9,.9),rr.uniform(.9,1.7);P3,li=fly(X+vx*w*.8,-.1-.3*w*rr.random(),.35+.1*i*.5+vz*w-2.6*w*w,rr.uniform(-1,1)+w*rr.uniform(-5,5),rr.uniform(-1,1)+w*rr.uniform(-6,6),rr.uniform(-1,1),.27,.38);im=quad(im,c.v,doc(int(rr.integers(0,8))),P3,li*.86)
    return gray(im,.10)
# ------------------------------------------------------------------ S3  approved, approved, approved ...
HIT=[8.0,9.0,10.0,10.5,11.0,11.5,12.0,12.25,12.5,12.75,13.0,13.25,13.5,13.75]
def hop(b,hits=HIT,hmax=.34):
    """height, squash, index of the last stamp"""
    n=sum(b>=t for t in hits)
    if n==0:
        u=(b-7.55)/.45;return (hmax*.7*(1-u*u) if 0<=u<1 else 0),-.05*(0<=u<1),n
    t0=hits[n-1];t1=hits[n] if n<len(hits) else None;e=(b-t0)*A.SPB;sq=.13*math.exp(-e*17)*math.cos(e*40)
    if t1 is None:return 0,sq,n
    g=t1-t0;rest=min(.42,g*.38);u=(b-t0-rest)/(g-rest)
    if u<=0:
        an=A.clamp(1+u*3) if g>.4 else 0;return 0,sq+.06*an*(g>.4),n
    hm=min(hmax,hmax*(g/1.)**.55);return hm*4*u*(1-u) if g<.6 else hm*(4*u*(1-u))**.85,-.045*math.cos(u*math.pi*2)*.6-.02,n
def desk(b):
    """papers on the mat : (doc, stamped, x, y, angle, z order)"""
    o=[];n=sum(b>=t for t in HIT);r=np.random.default_rng(77)
    for i,t in enumerate(HIT):
        gap=(HIT[i]-HIT[i-1]) if i else 1.;d_in=min(.42,gap*.62);out0=HIT[i+1]-min(.42,(HIT[i+1]-t)*.60) if i+1<len(HIT) else 99;phi=r.uniform(-5,5);ex=r.uniform(-7,7);sx=-1 if i%2==0 else 1;fx,fy,fp=sx*r.uniform(.80,1.35),-r.uniform(.55,1.05),r.uniform(-34,34);u=(b-(t-d_in))/(d_in*.86)
        if u<=0:continue
        x,y,p=0.,-.13,phi
        if u<1:e=1-A.eo(u,2.4);x=1.7*e;y=-.13-.75*e;p=phi+26*e
        if b>out0:w=A.eo((b-out0)/.40,2.6);x,y,p=fx*w,-.13+(fy+.13)*w,phi+(fp-phi)*w
        o.append((i,b>=t,x,y,p))
    return o
def s3(b,cam_=None,plush=None):
    dz,sq,n=hop(b);sh=shake(b,[(t,.55+.25*(i>5)) for i,t in enumerate(HIT)],8);z=.862+.075*A.ease((b-8)/6)
    c=Cam(MASTER,1800,3000,900,1640,z,sh);im=deskstill(c,b,A.clamp(dz/.10));cu=canvas();fast_=b>11.9;lk=A.hold(b,[(7,(0.,0.)),(8.5,(0.,.75)),(9.4,(0.,.0)),(10.7,(-.55,.55)),(11.2,(.55,.55)),(11.7,(-.5,.6)),(12.2,(0.,0.))],.16);wob=(2.6*math.sin(b*math.pi*4) if fast_ else 0);cup_at(cu,c.v,14,lk,dz=dz,sx=1+sq,sy=1-sq*1.1,tilt=wob*(dz>0),pl=(0,max(0,-sq)*.25+A.ringS((b-HIT[max(0,n-1)])*A.SPB,6,9)*.010*(n>0),A.ringS((b-HIT[max(0,n-1)])*A.SPB,5,8)*5*(n>0)));im=lay(im,gray(cu))
    # a storm of paperwork in front of the lens
    if b>11.4:
        r=np.random.default_rng(5)
        for i in range(26):
            t0=11.4+i*.115;u=(b-t0)/1.25
            if not 0<u<1:continue
            sd=-1 if i%2 else 1;x=sd*(.25+.95*r.random())+sd*.5*u;y=-r.uniform(.45,1.35);zz=-.15+3.0*u*(1.35-u)*r.uniform(.75,1.15);P3,li=fly(x,y,zz,r.uniform(-2,2)+u*r.uniform(-5,5),r.uniform(-2,2)+u*r.uniform(-6,6),r.uniform(-2,2)+u*2,.46,.65);im=quad(im,c.v,doc(i,1 if i%3 else 0),P3,li*.92)
    return gray(im,.10)
def deskstill(c,b,air,rainy=True):
    im=c.still('m_rain')*(1-air)+c.still('m_rainN')*air if air>0 else c.still('m_rain');BX=(0,.5,1,1);lm=c.still('m_lm',BX);lm=lm*(1-air)+c.still('m_lmN',BX)*air if air>0 else lm;lm=np.clip(lm*1.06,0,1.1)
    for i,st,x,y,p in desk(b):im=quad(im,c.v,doc(i,1 if st else 0),flat(x,y,p,z=.013+i*.0012),1.,lm,.42)
    return gray(rain(im,c.still('w_m')[...,3],b))
# ------------------------------------------------------------------ S4  somebody is here
TL,TR_=.41,.70
def mask(c,n):return c.still(n)[...,3:]
def s4(b):
    w=A.ease((b-17.05)/.75);z=.83+.03*A.ease((b-14)/3)-.05*w;sh=shake(b,[(17.62,.9)],9);c=Cam(MASTER,1800,3000,925+125*w,1600-30*w,z,sh);im=deskstill(c,14.6 if b<14.6 else b,0);cu=canvas()
    pop=lambda a,e:A.back((b-a)/.24,2.2)*(1-A.ei((b-e)/.13,2)) if a<=b<e+.13 else 0.
    look=A.hold(b,[(13,(0.,0.)),(14.92,(-.85,-.05)),(15.45,(0.,0.)),(15.95,(.85,-.05)),(16.40,(0.,0.)),(17.10,(0.,-.85)),(17.35,(0.,0.)),(17.66,(.85,-.05)),(19.0,(-.05,.0))],.13)
    # 1 left, behind the pile ; 2 right, behind the pile ; 3 straight behind the cup ; 4 on the pile
    h=pop(14.45,14.86)
    if h:p=canvas();plush_at(p,c.v,-.50,.46,-.32+.58*h,'pf',(.85,.15),20,20,tilt=8);im=lay(im,p*(1-mask(c,'x_L')))
    h=pop(15.48,15.89)
    if h:p=canvas();plush_at(p,c.v,.60,.46,-.02+.56*h,'pf',(-.85,.15),20,20,tilt=-8);im=lay(im,p*(1-mask(c,'x_R')))
    h=pop(16.46,17.28)
    if h:p=canvas();plush_at(p,c.v,.02,.32,.30+.46*h,'pf',(0.,.85) if b<16.95 else (0.,.0),70,70,tilt=3*math.sin(b*9));im=lay(im,p)
    rot=14+A.keys(b,[(13,0),(17.7,0),(18.1,24),(18.8,24),(19.05,0),(30,0)]);sq=A.ringS((b-17.62)*A.SPB,5,9)*.045 if b>17.62 else 0;cup_at(cu,c.v,rot,look,sx=1+sq,sy=1-sq);im=lay(im,gray(cu))
    if b>17.30:
        u=(b-17.30)/.32;y=.13;lnd=A.ringS((b-17.62)*A.SPB,4,8)*.13 if b>17.62 else 0;zz=TR_+.02+(.62*4*u*(1-u) if u<1 else 0)-(.30*(1-u) if u<1 else 0);n='pf' if b<17.95 or b>=19.02 else 'pl';lk=(-.7,.1) if b<17.95 else (0.,0.) if b<19.0 else (0.,0.);lk=(-.85,-.65) if b>19.5 else lk;p=canvas();shd(im,c.v,.66,y,TR_,.5*(1 if u>=1 else .3));plush_at(p,c.v,.64,y,zz,n,lk,(12+(60*(1-min(1,u))) if n=='pf' else 0),(12+(60*(1-min(1,u))) if n=='pf' else 0),sx=1+lnd,sy=1-lnd,tilt=0);im=lay(im,p)
    return im
def shd(im,v,x,y,z,k):
    px,py=v.P(x,y,z);r=.20*v.f/(v.D+y);m=np.zeros((H,W),np.float32);cv2.ellipse(m,((px,py),(2*r,r*.62)),1.,-1,cv2.LINE_AA) if False else cv2.ellipse(m,((float(px),float(py)),(float(2*r),float(r*.62)),0.),1.,-1,cv2.LINE_AA);im*=1-(G(m,9*K)*k*.55)[...,None]
# ------------------------------------------------------------------ S5  one ... two ... three
PULL=[21.0,22.0,23.0]
ROWS=436                                                                    # octo.png : below this row there is only straw
LID=1.026
def plug(cv,v,e,an,by_=0.,sq=1.,x0=0.):
    """the photographed plug, pulled e units out of the lid and leaning an degrees : only the bare straw below the ring gets longer"""
    u=v.u;bx,by=v.P(x0,0,by_);hx_,hy_=bx+(775-766)*u,by-(1668-662)*u*sq;q=u/1.288;G0=M(Tr(hx_,hy_),Ro(an));cx=(775-680)*1.288;L_=canvas();place(L_,OCTO[ROWS:468],M(G0,Sc(q,(e*u+44*q+.8)/32),Tr(-cx,-32)));place(L_,OCTO[:ROWS],M(G0,Tr(0,-e*u-44*q),Sc(q),Tr(-cx,-ROWS)))
    yy,xx=np.ogrid[0:H,0:W];r=25*u;hq=by-1024*u*sq;d=(yy-hq)-.24*np.sqrt(np.clip(r*r-(xx-hx_)**2,0,None));L_*=np.clip(.5-d,0,1)[...,None].astype(np.float32)
    if e>3:cv2.ellipse(cv,((float(hx_),float(hq)),(2*r,2*r*.24),0.),(.10,.12,.14,1.),-1,cv2.LINE_AA)
    return lay_(cv,L_)
def lay_(a,c):return a*(1-c[...,3:])+c
def pull(b):
    """how far the plug is out (photo units), and the effort 0..1"""
    if b<PULL[0]:return 0.,0.
    for a,z,am in((PULL[0],PULL[1],44),(PULL[1],PULL[2],86)):
        if b<z:u=b-a;return (am*A.eo(u/.16) if u<.46 else am*math.exp(-(u-.46)*9)*math.cos((u-.46)*26)),A.eo(u/.16)*(u<.46)+max(0,1-(u-.46)*6)*(u>=.46)
    u=b-PULL[2];return 104*A.eo(u/.16)+118*A.ei(u/1.0,1.7)+4*math.sin(b*95)*min(1,u*2),1.
def s5(b):
    e,k=pull(b);w=A.ei((b-23)/1.,2) if b>23 else 0;z=1.02+.07*A.ease((b-20)/3.9)+.05*w;tr=A.ei((b-23.05)/.95,1.6) if b>23.05 else 0;hs=[(20.52,.8)];qx,qy=shake(b,hs,8);c=Cam(MASTER,1800,3000,1040-20*A.ease((b-20)/1.),1345-75*A.ease((b-20)/4),z,(math.sin(b*83)*7*tr+qx,math.cos(b*97)*7*tr+qy));im=deskstill(c,b,0);cu=canvas();s_=e/1000;st=1+s_*.30
    ld=A.ringS((b-20.52)*A.SPB,5,9)*(b>20.52);sq=ld*.05;ti=2.4*A.clamp(e/250)+1.6*ld
    lk=A.hold(b,[(19,(0.,0.)),(20.2,(.85,-.45)),(20.55,(.55,-.9)),(21.55,(0.,0.)),(22.05,(.5,-.9)),(22.6,(0.,.0)),(23.05,(.45,-.95))],.14);cup_at(cu,c.v,14,lk,sx=(1-s_*.30)*(1+sq),sy=st*(1-sq),plug=False,tilt=ti);an=A.clamp(e/222)*40;p=canvas();p=plug(p,c.v,e,an,0,st*(1-sq),x0=.036*math.radians(ti)/math.radians(2.4)*.95);cu=lay_(cu,p);im=lay(im,gray(cu))
    f=A.clamp(e/200);p=canvas();lz=LID*st*(1-sq)
    if b<20.52:
        u=A.clamp((b-20.12)/.40);x=.64+(.245-.64)*u;zz=TR_+.02+(lz-.014-TR_-.02)*u+.22*4*u*(1-u);cr=A.ease(b/1.-20.)*0;an_=math.sin(A.clamp((b-20)/.12)*math.pi)*.10
        if u<=0:shd(im,c.v,.66,.10,TR_,.55)
        plush_at(p,c.v,x,.0*u+.10*(1-u),zz,'pf',(-.8,.0),14+78*A.clamp(u*2),14+78*A.clamp(u*2),tilt=-10*math.sin(u*math.pi),sx=1+an_,sy=1-an_)
    else:
        g=A.eo((b-20.60)/.28);gl=A.hold(b,[(20.5,(-.3,.2)),(20.66,(-.85,-.25)),(21.55,(0.,0.)),(21.95,(-.85,-.3)),(22.6,(0.,0.)),(22.95,(-.85,-.3))],.12);n_=k*(5+20*f)+17*w
        plush_at(p,c.v,.245+.012*k+.02*f,.0,lz-.014,'pf',gl,30-4*g+(-4+26*f)*k,18+20*k+70*w+5*math.sin(b*50)*tr,tilt=2+n_+1.6*math.sin(b*70)*tr,sx=1+ld*.10,sy=1-ld*.12)
    im=lay(im,p);return im
SH=[(0,4,s1),(4,8,s2),(8,14,s3),(14,20,s4),(20,24,s5)]
def frame(f):
    b=f/28.
    for a,e,fn in SH:
        if a<=b<e:return finish(fn(b),f).clip(0,1)
if __name__=='__main__':
    pass

# act two : pop, fountain, flood, the desk wakes up.  global beats 24..40
import sys,os,math;sys.path.insert(0,'@ROOT@/v2/py')
import office_comp as O
from office_comp import *
import hero2d as h2,seacomp as sc,glyph,seqs
from exr import read
V2=R
def G(a,s):return cv2.GaussianBlur(a,(0,0),max(.3,s*O.K))
def grid():
    global _g
    k=(O.W,O.H)
    if '_g' not in globals() or _g[0]!=k:yy,xx=np.mgrid[0:O.H,0:O.W].astype(np.float32);_g=(k,xx,yy)
    return _g[1],_g[2]
_z={}
def zmap(n,c):
    if n not in _z:_z[n]=np.minimum(read(O.PD+n+'.exr')['Depth'],12.).astype(np.float32)
    return c.still(_z[n][...,None],filt=1)
# ---- tileable caustics and ripples
def _tile(n,seed,kmax,p):
    r=np.random.default_rng(seed);return [(int(r.integers(-kmax,kmax+1)),int(r.integers(-kmax,kmax+1)),r.random()*6.28,r.uniform(.6,1.4)) for _ in range(n)]
_W=_tile(14,5,5,1);_t={}
def ripple(t):
    """tileable height gradient 256x256 (2 channels)"""
    y,x=np.mgrid[0:256,0:256].astype(np.float32)*(6.28318/256);gx=np.zeros_like(x);gy=np.zeros_like(x)
    for a,b,p,q in _W:
        k=math.hypot(a,b)
        if k<1:continue
        c=np.cos(a*x+b*y+p+t*q*1.6*math.sqrt(k))/k**.5;gx+=c*a/k;gy+=c*b/k
    return np.dstack([gx,gy])*.32
def causticT(t,n=384):
    y,x=np.mgrid[0:n,0:n].astype(np.float32)*(6.28318/n);px,py=x-250*0,y;ix,iy=px.copy(),py.copy();c=np.ones_like(x)
    for q in range(4):
        tt=t*(1-3.5/(q+1));a=px+np.cos(tt-ix)+np.sin(tt+iy);b=py+np.sin(tt-iy)+np.cos(tt+ix);ix,iy=a,b;s1=np.sin(ix+tt);c1=np.cos(iy+tt);c+=1/np.maximum(np.hypot((px-314.16)*.005/np.where(np.abs(s1)<1e-4,1e-4,s1),(py-314.16)*.005/np.where(np.abs(c1)<1e-4,1e-4,c1)),1e-4)
    return np.clip(np.abs(1.17-(c/4)**1.4),0,1.35).astype(np.float32)**7
def wrap(T,u,v):
    n=T.shape[0];return cv2.remap(T,np.mod(u*n,n).astype(np.float32),np.mod(v*n,n).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def bilin(im,x,y):return cv2.remap(im,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
ZG=1.28
def flood(im,Z,c,b,h,dens=.42,mag=1.05,hero=None,dep=.06,calm=1.,extra=None):
    """im : dry picture, Z planar depth, c camera, h water height.  the tank has a glass front at depth ZG"""
    if h<=.003:return im
    X,Y=grid();v=c.v;f=v.f;t=b*A.SPB;zc=v.zc;sx=(X-v.cx)/f;sz=-(Y-v.yh)/f;K=O.K
    wl=h+calm*(.012*np.sin(X/K*.0105+t*4.1)+.008*np.sin(X/K*.023-t*5.3+1)+.004*np.sin(X/K*.05+t*8));zg=zc+sz*ZG;ug=np.clip((wl-zg)*f/ZG+.5,0,1)          # under the glass line ?
    # -- plane hit
    with np.errstate(divide='ignore',invalid='ignore'):ts=(h-zc)/np.where(np.abs(sz)<1e-5,1e-5,sz)
    hit=(ts>ZG)&(ts<Z);wx=sx*ts;wy=ts-v.D;rp=ripple(t);gr=wrap(rp,wx*.62+.03*t,wy*.62)+.6*wrap(rp,wx*1.7-.05*t,wy*1.7+.07*t);far=np.clip(1.25-np.abs(ts-ZG)/5,.15,1)[...,None];gr=gr*far
    top,bot=sc.water(dep);S_=(top*.45+bot*.55)*np.array([.80,.98,1.02],np.float32);Hh=O.H
    def under(x,y,Zq,L0):
        """looking through water at the plate, sampled at x,y"""
        p=bilin(im,x,y);z=bilin(Z,x,y) if Zq is None else Zq;sx_=(x-v.cx)/f;sz_=-(y-v.yh)/f;px=sx_*z;pz=zc+sz_*z;ca=wrap(_ca,(px+pz*.35)*.85,(z-v.D+pz*.7)*.85);below=np.clip(h-pz,0,3);p=p*(1+.75*ca*np.exp(-below*.55)*np.clip(below*8,0,1))[...,None];L=np.clip(z-L0,0,9);L=L if extra is None else L+bilin(extra,x,y);T_=np.exp(-L[...,None]*np.array([.95,.58,.42],np.float32)*dens);g=S_*(1.06-.30*np.clip((y/Hh),0,1))[...,None];return p*T_+g*(1-T_)
    _ca=causticT(t*1.35);wob=2.6*K
    # A. below the glass line
    if ug.max()>0:
        cx0,cy0=v.cx,v.yh;xm=cx0+(X-cx0)/mag+wob*np.sin(Y/K*.014+t*3.1)+wob*.6*np.sin(Y/K*.031-t*4.3+X/K*.01);ym=cy0+(Y-cy0)/mag+wob*.7*np.sin(X/K*.017+t*2.7);A_=under(xm,ym,None,ZG)
        if h>zc:                                                               # the silver ceiling
            yb=v.yh+(zc-h)*f/(v.D+1.31);yr=2*yb-Y+gr[...,1]*95*K;xr=X+gr[...,0]*70*K;yr=np.clip(yr,0,O.H*1.9);mir=under(xr,yr,None,ZG);sk=np.clip(.55+gr[...,1]*.9+gr[...,0]*.3,0,1.3)[...,None];ce=mir*.62+np.array([.72,.96,.98],np.float32)*(.18+.42*sk*np.clip(ts/2.2,0,1)[...,None]);Lq=np.exp(-np.clip(ts-ZG,0,9)[...,None]*np.array([.8,.40,.30],np.float32)*dens);ce=ce*Lq+S_*(1-Lq);up=(hit&(sz>0)).astype(np.float32);up=cv2.GaussianBlur(up,(0,0),.8)[...,None];A_=A_*(1-up)+ce*up
    else:A_=im
    # B. above it : the surface seen from above, or dry air
    B_=im
    if h<zc:
        on=(hit&(sz<0)).astype(np.float32)
        if on.any():
            yb=v.yh+(zc-h)*f/(v.D+1.31);ymir=2*yb-Y+gr[...,1]*60*K;xmir=X+gr[...,0]*46*K;rf=bilin(im,xmir,np.clip(ymir,0,O.H-1))
            if hero is not None:yc=v.yh+(zc-h)*f/2.40;hr=cv2.remap(hero,xmir.astype(np.float32),(2*yc-Y+gr[...,1]*60*K).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT);rf=rf*(1-hr[...,3:])+hr[...,:3]
            tr=under(X+gr[...,0]*16*K,Y+gr[...,1]*16*K,None,np.minimum(ts,8.));cs=np.clip(-sz/np.hypot(1,sz)+gr[...,1]*.10,.02,1);fr=(.03+.97*(1-cs)**5)[...,None]*.86;sp=np.clip((gr[...,1]*.8+gr[...,0]*.5-.52)*2.6,0,1)[...,None]*far*.7;sf=tr*(1-fr)+rf*fr+sp*.55;on=cv2.GaussianBlur(on,(0,0),.8)[...,None];B_=im*(1-on)+sf*on
    u=ug[...,None];o=A_*u+B_*(1-u)
    d=(wl-zg)*f/ZG/K;ln=np.exp(-((d+3)/3.2)**2)*.75+np.exp(-((d-7)/5.)**2)*-.28+np.exp(-((d-22)/13.)**2)*.16;o=o+(ln*(np.abs(d)<70))[...,None]*np.array([.80,1.,1.],np.float32)
    if h>zc-.1:r=cv2.resize(sc.rays(O.W//4,O.H//4,t,seed=5),(O.W,O.H))[...,None];o=o+r*.15*A.clamp((h-zc+.1)/.7)*u
    return o
# ---- bubbles
def _bs():
    n=96;y,x=np.mgrid[0:n,0:n].astype(np.float32);x=(x-n/2+.5)/(n/2-2);y=(y-n/2+.5)/(n/2-2);r=np.hypot(x,y);a=np.clip((1-r)*(n/2-2),0,1);z=np.sqrt(np.clip(1-r*r,0,1));rim=np.clip(r,0,1)**5;hl=np.exp(-(((x+.36)/.17)**2+((y+.42)/.12)**2)*1.2)+.45*np.exp(-(((x-.42)/.13)**2+((y-.48)/.09)**2));al=a*(.07+.62*rim+hl);c=np.dstack([np.full_like(x,.90),np.full_like(x,1.),np.full_like(x,1.)]);return np.dstack([c*np.clip(al,0,1)[...,None],np.clip(al,0,1)]).astype(np.float32)
_BS=_bs()
def bub(cv,x,y,r,al=1.):
    if r<.6:return
    h2.place(cv,_BS,h2.M(h2.Tr(x,y),h2.Sc(r/46.),h2.Tr(-48,-48)),'bub',al)
def bubbles(b,L):
    """L : list of (t0,t1,x fn,y0,y1,r)"""
    pass
# ---- the fountain : ballistic blobs, thresholded and shaded like clear water
class Jet:
    def __init__(s,t0,t1,n=760,seed=4):r=np.random.default_rng(seed);m=int((t1-t0)*n);s.t0=t0;s.tt=t0+np.sort(r.random(m))*(t1-t0);s.vx=r.normal(0,1,m)*.095+np.sign(r.normal(0,1,m))*.05*r.random(m);s.vy=r.uniform(1.02,1.18,m);s.r=r.uniform(.6,1.25,m);s.ph=r.random(m)*6.28
    def field(s,t,ox,oy,ap,g=6.4,floor=None,u=1.):
        """ox,oy : hole on screen (full-res px).  ap : apex height px at the start and later"""
        W2,H2=O.W//2,O.H//2;m=np.zeros((H2,W2),np.uint8);k=O.K/2;al=(s.tt<=t)&(s.tt>t-1.7);G_=g*1000
        for i in np.nonzero(al)[0]:
            a=t-s.tt[i];grow=A.clamp((s.tt[i]-s.t0)/.20,.0,1.);V=math.sqrt(2*G_*ap*(.30+.70*grow))*s.vy[i];x=lambda q:s.vx[i]*V*q*(1+.0)+7*math.sin(s.ph[i]+q*20);y=lambda q:-V*q+.5*G_*q*q;x1,y1=ox+x(a),oy+y(a);a0=max(0,a-.016);x0,y0=ox+x(a0),oy+y(a0)
            if floor is not None and y1>floor(x1):continue
            if y1>oy-30 and abs(x1-ox)<205 and a>.3 and (i*7919)%100>12:continue
            if a<.3 and y1>oy-4:continue
            rr=s.r[i]*(24*(1-A.clamp(a/.55))+13+9*A.clamp(a/1.0))*u;cv2.line(m,(int(x0*k*16),int(y0*k*16)),(int(x1*k*16),int(y1*k*16)),255,max(1,int(2*rr*k)),cv2.LINE_AA,4)
        return m.astype(np.float32)/255
_st=None
def streak(t):
    global _st
    if _st is None:
        r=np.random.default_rng(12);n=r.random((128,128)).astype(np.float32);n=np.tile(n,(3,3));a=cv2.GaussianBlur(n,(0,0),sigmaX=1.3,sigmaY=9);b=cv2.GaussianBlur(n,(0,0),sigmaX=3,sigmaY=16);f=lambda q:(q-q.mean())/q.std();_st=(f(a)*.5+f(b)*.7)[128:256,128:256]
    X,Y=grid();K=O.K;u=X/K/760;v=Y/K/1500;return (wrap(_st,u+.02*np.sin(v*9+t*3),v+t*1.25)*.6+wrap(_st,u*1.7+.3,v*1.3+t*1.7)*.5).astype(np.float32)
def watery(im,m,tint='#7fdcec',k=1.,th=.42,flow=None):
    """draw a blob mask (half res) as refracting water"""
    if m.max()<=0:return im
    K=O.K;f=cv2.GaussianBlur(m,(0,0),5.2*K);f2=cv2.GaussianBlur(m,(0,0),12*K);W_,H_=O.W,O.H;f=cv2.resize(f,(W_,H_),interpolation=cv2.INTER_LINEAR);f2=cv2.resize(f2,(W_,H_),interpolation=cv2.INTER_LINEAR);a=np.clip((f-th)*9*max(.6,K)+.5,0,1);ys=np.nonzero(a.max(1)>0)[0]
    if len(ys)==0:return im
    y0,y1=max(0,ys[0]-4),min(H_,ys[-1]+5);s=np.s_[y0:y1];a=a[s];hg=np.clip((f[s]*.6+f2[s]*.9-th*.8)/(1.1-th*.6),0,1);hs=np.sqrt(np.clip(hg,0,1));hs=hs if flow is None else hs+.085*streak(flow)[s]*np.clip(hg*1.6,0,1);gx=cv2.Sobel(hs,cv2.CV_32F,1,0,ksize=5)*.055/K**0;gy=cv2.Sobel(hs,cv2.CV_32F,0,1,ksize=5)*.055;X,Y=grid();X,Y=X[s],Y[s];D_=46*K;rf=bilin(im,X-gx*D_*2.2,np.clip(Y-gy*D_*2.2,0,H_-1));nz=1/np.sqrt(1+(gx*7)**2+(gy*7)**2);nx,ny=-gx*7*nz,-gy*7*nz;lt=np.clip(nx*-.45+ny*-.70+nz*.55,0,1);sp=np.clip((lt-.86)/.10,0,1)**1.5;rim=(1-nz)**1.6;tc=hx(tint);c=rf*(1-.34*k)+tc*.34*k;c=c*(1-.30*rim[...,None])+np.array([.80,.98,1.],np.float32)*(sp[...,None]*.85+(.20*np.clip(-ny,0,1)*rim)[...,None]);
    if flow is not None:                                                       # air in the water : white where it is torn
        q=streak(flow+.4)[s];ed=np.exp(-((f[s]-th)/.16)**2);fo=np.clip(ed*.75+np.clip(q-.75,0,1.2)*.42,0,1)[...,None]*.62;c=c*(1-fo)+np.array([.94,1.,1.],np.float32)*fo
    o=im.copy();o[s]=im[s]*(1-a[...,None])+c*a[...,None];return o
# ---- the word 'pop' as a balloon letter
_gl={}
SPEC=(.86,.13)
def balloon(ch,size,col='#ee6a5f'):
    """a puffy vinyl letter with a white border.  modelled at four times the size, so that the rim and the shine stay smooth"""
    if (ch,size) not in _gl:
        S=size*4;m=glyph.mask(ch,S,pad=.16,ss=2);b=(m>.5).astype(np.uint8);d=cv2.distanceTransform(b,cv2.DIST_L2,cv2.DIST_MASK_PRECISE);Rr=S*.052;q=np.clip(d/Rr,0,1);hgt=G(np.sqrt(np.clip(1-(1-q)**2,0,1))*Rr,S*.010);gx=cv2.Sobel(hgt,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(hgt,cv2.CV_32F,0,1,ksize=3)/8;nz=1/np.sqrt(1+gx*gx+gy*gy);nx,ny=-gx*nz,-gy*nz
        df=np.clip(nx*-.35+ny*-.62+nz*.70,0,1);sp=np.clip((nx*-.42+ny*-.66+nz*.62-SPEC[0])/SPEC[1],0,1);sp=G(sp*sp*(3-2*sp),S*.004)*np.clip(d/(S*.010)-.6,0,1)
        c=hx(col)*(.62+.50*df)[...,None]+np.array([.30,.10,.08],np.float32)*np.clip(ny,0,1)[...,None]*.6+sp[...,None]*.85;o=np.clip(S*.036-cv2.distanceTransform(1-b,cv2.DIST_L2,cv2.DIST_MASK_PRECISE)+.5,0,1);al=np.maximum(m,o);cc=np.array([1.,.995,.97],np.float32)*(1-m[...,None])+c*m[...,None]
        n=int(size*1.32);_gl[(ch,size)]=cv2.resize(np.dstack([cc.clip(0,1)*al[...,None],al]).astype(np.float32),(n,n),interpolation=cv2.INTER_AREA)
    return _gl[(ch,size)]
def cast_shadow(im,cv,dx,dy,s,k):
    a=cv2.warpAffine(cv[...,3],np.float32([[1,0,dx*O.K],[0,1,dy*O.K]]),(O.W,O.H));return im*(1-(G(a,s)*k)[...,None])
def vivid(i,k=1.):
    l=(i*np.array([.30,.55,.15],np.float32)).sum(2,keepdims=True);return (l+(i-l)*(1+.22*k))*(1+.05*k)
# ---- the desk creatures (30 fps pass, office camera)
_cr={}
def creat(kf,c):
    """premultiplied colour + depth of the wake-up pass at pass-frame kf, in this camera"""
    q_=seqs.at(kf,'wake')
    if q_ is None:return None
    p,z=q_;h,w=p.shape[:2];q=1080/w;s=c.z/.80*q;M_=np.float32([[s,0,((0-540)/.80+900)*c.z-c.ox+.5*s-.5],[0,s,((0-960)/.80+1560)*c.z-c.oy+.5*s-.5]]);return cv2.warpAffine(p,M_,(O.W,O.H),flags=cv2.INTER_LINEAR if s>=.7 else cv2.INTER_AREA),cv2.warpAffine(z,M_,(O.W,O.H),flags=cv2.INTER_NEAREST,borderValue=12.)
# ---- story
POP=24.;JT=26.25
def level(b):return A.keys(b,[(27.2,0.),(28.3,.13),(29.4,.40),(30.4,.82),(31.2,1.22),(32.2,1.85),(33.4,2.7),(40,3.4)]) if b>27.2 else 0.
JET=Jet(JT*A.SPB,31.0*A.SPB)
def cupstate(b):
    """centre (scene x, z of the base), tilt, squash, look, rot"""
    q=dict(x=0.,z=0.,tilt=0.,sx=1.,sy=1.,look=(0.,0.),rot=14.)
    r=A.ringS((b-POP)*A.SPB,4.2,5)*.15 if b>=POP else 0;q['sx'],q['sy']=1+r*.8,1-r
    if 25.0<b<26.3:w=A.ei((b-25.35)/.9,2) if b>25.35 else 0;q['x']+=.010*w*math.sin(b*150);q['sx']+=.05*w;q['sy']-=.05*w
    if b>=JT:e=math.exp(-(b-JT)*2.4);k=A.clamp((31.0-b)/.6);q['sy']+=(.10*e+.012*math.sin(b*70))*k;q['sx']-=(.06*e+.008*math.sin(b*63+1))*k;q['x']+=.006*math.sin(b*88)*k
    q['look']=A.hold(b,[(23,(.45,-.95)),(24.25,(0.,-.95)),(25.0,(0.,0.)),(25.45,(0.,-.95)),(25.95,(0.,0.)),(26.4,(0.,-.95)),(27.3,(0.,0.)),(28.3,(-.55,.9)),(29.0,(.55,.9)),(29.8,(0.,.75)),(30.35,(0.,0.)),(31.2,(-.85,-.1)),(32.2,(.85,-.1)),(33.1,(.8,-.65)),(34.6,(.1,-.95)),(35.35,(0.,0.)),(36.4,(0.,.9)),(37.6,(-.4,.7))],.13)
    f=A.ease((b-31.0)/1.6);q['z']+=f*(.055+.030*math.sin((b-31)*math.pi*.5));q['tilt']+=f*(5*math.sin((b-31)*math.pi/4));return q
def frame(f):
    b=f/28.;t=b*A.SPB;z=.80+.05*A.ease((b-26)/6)-.05*A.ease((b-32)/3);cr=A.ease((b-35.6)/2.8);sh=shake(b,[(24.0,1.6),(JT,1.8)],13);jt=A.clamp((b-JT)*4)*A.clamp((30.8-b)/1.5);sh=(sh[0]+2.4*jt*math.sin(b*71),sh[1]+2.4*jt*math.cos(b*83));cy=1560-30*A.ease((b-26)/6)+560*cr
    c=Cam(MASTER,1800,3000,900,cy,z,sh);h=level(b);K=O.K;W,H=O.W,O.H
    # 1 the room, with and without paper piles
    w=A.ease((b-29.6)/1.7)
    im=c.still('m_rain') if w<1 else c.still('m_rainE');Z=zmap('z_rain' if w<1 else 'z_rainE',c)
    if 0<w<1:
        im2=c.still('m_rainE');Z2=zmap('z_rainE',c);n=fb(H,W);m=A.ease(0)+np.clip((w*1.5-.25*n-.2)*3,0,1);im=im*(1-m[...,None])+im2*m[...,None];Z=np.where(m>.5,Z2,Z)
    im=rain(im,c.still('w_m')[...,3],b,1-w*.9) if w<1 else im
    lm=c.still('m_lm',(0,.5,1,1)) if b<33 else None
    if b<33:
        for i,st,x,y,p in desk(14.6):
            u=A.clamp((b-28.4-.12*(i%5))/3.2)
            if u<=0:im=quad(im,c.v,doc(i,1 if st else 0),flat(x,y,p,z=.013+i*.0012),1.,np.clip(lm*1.06,0,1.1),.42)
            elif u<1:
                e=u*u*(3-2*u);P3,li=fly(x+.35*math.sin(i*2.3)*e+.08*math.sin(b*2+i),y+.5*e,.02+1.55*e+.03*math.sin(b*3+i),-1.57+1.2*e*math.sin(i+1)+.25*math.sin(b*1.6+i)*e,.5*math.sin(b*1.3+i*2)*e,math.radians(p)+e*1.4*math.sin(i*1.7));im=quad(im,c.v,doc(i,1 if st else 0),P3,li*(1-0*u))
    if b<25.2:                                                                 # colour comes back, starting at the lid
        px,py=c.v.P(0,0,1.03);X,Y=grid();r=np.hypot(X-px,Y-py)/K;R_=2400*A.eo((b-POP)/.95,2.);wv=np.clip((R_-r)/170,0,1);wv=(wv*wv*(3-2*wv))[...,None];im=gray(im)*(1-wv)+vivid(im)*wv;im=im+(np.exp(-((r-R_+30)/36)**2)*.5*A.clamp((25-b)*1.6))[...,None]*np.array([.8,1.,1.],np.float32)
    else:im=vivid(im)
    # 2 creatures
    if b>=29.5:
        q=creat((b-28)*14,c)
        if q is not None:a=q[0][...,3:];im=im*(1-a)+q[0][...,:3]*.90;Z=np.where(a[...,0]>.4,q[1],Z)          # paper is white enough once the caustics are on it
    # 3 the cup, and 4 its friend
    s=cupstate(b);u_=c.v.u;e=A.ease((b-35.9)/2.1);d=A.hero(b-40.);ox,oy=c.v.P(s['x'],0,s['z']+.478);SX,SY=(540+d['x']*495.75)*K,(960-(d['z']-.28)*495.75)*K;cx,cy_=ox+(SX-ox)*e,oy+(SY-oy)*e;so=u_/h2.UP/K;sc_=so+(1-so)*e
    L_=lambda a,q:a+(q-a)*e
    ti=L_(s['tilt'],d['tilt']);hv=canvas();cd=dict(d);cd.update(x=0,z=0,tilt=ti,rot=L_(s['rot'],d['rot']),look=tuple(L_(p,q) for p,q in zip(s['look'],d['look'])),sx=s['sx'],sy=s['sy'],strawOn=0)
    G0=h2.M(h2.Tr(cx,cy_),h2.Ro(ti));U=h2.UP*sc_*K;base=G0@np.array([0,478*U,1.]);cd['ctr']=(base[0]+math.sin(math.radians(ti))*478*U*s['sy'],base[1]-math.cos(math.radians(ti))*478*U*s['sy']);hl=1022*U*s['sy'];an=math.radians(ti);hx_,hy_=base[0]+math.sin(an)*hl+7*U,base[1]-math.cos(an)*hl
    for n,fn in h2.plan(cd,1.,cd['ctr'],sc_*K):
        if n=='cup':q,m=fn();h2.place(hv,q,m)
    r=25*U;cv2.ellipse(hv,((float(hx_),float(hy_)),(2*r,2*r*.24),float(ti)),(.10,.12,.14,1.),-1,cv2.LINE_AA)
    pv=canvas();friend(pv,b,c,(hx_,hy_),cd,sc_)
    im=im*(1-pv[...,3:])+pv[...,:3] if b<32.0 else im;im=im*(1-hv[...,3:])+hv[...,:3]
    if b>=32.0:im=im*(1-pv[...,3:])+pv[...,:3]
    ha=np.maximum(hv[...,3],pv[...,3]);Z=Z*(1-ha)+(2.30-.94*A.ease((b-31.5)/2.5))*ha
    # 5 the word
    if b<27.2:im=word(im,b,c,hx_,hy_)
    # 6 the fountain
    if 25.0<=b<25.9:                                                           # first only one drop
        a=(b-25.0)/.9;yy=hy_-235*K*4*a*(1-a);m=np.zeros((H//2,W//2),np.uint8);rr=17*K*A.clamp(a*8);cv2.ellipse(m,((hx_/2,yy/2),(rr*(1-.15*(1-2*a)),rr*(1+.25*abs(1-2*a))),0),255,-1,cv2.LINE_AA);im=watery(im,m.astype(np.float32)/255,th=.30)
    if b>=JT and b<32.8:
        ln=lambda x:c.v.yh+(c.v.zc-h)*c.v.f/2.483+14*K;m=JET.field(t,hx_/K,hy_/K+6,hy_/K+90,floor=(lambda x:ln(x)/K) if h>.02 else None);cw=max(1,int(hy_/2));m[cw:,max(0,int(hx_/2-34*K)):int(hx_/2+34*K)]*=(b>27.6);im=watery(im,m,flow=t)
        if h>.02:im=splash(im,b,c,h)
    # 7 the flood
    im=flood(im,Z,c,b,h,dens=.42+1.9*A.ease((b-34.6)/3.2),mag=1.05-.05*A.ease((b-35.5)/2.),hero=hv if h<c.v.zc else None,dep=.06,extra=(1-ha)*1.1*A.ease((b-35.4)/2.4) if b>35.4 else None)
    if h>.3:im=bubs(im,b,c,h,(hx_,hy_))
    if JT+.55<b<33:im=lens(im,b)
    if b>=38:
        import dive_comp as dc
        if O.K==1:q=dc.real(int(round((b-38)*28)))
        else:q=cv2.resize(dc.real(int(round((b-38)*28))),(W,H),interpolation=cv2.INTER_AREA)
        k=A.ease((b-38)/1.7);im=im*(1-k)+q*k
    return finish(im,f,.012*(1-A.ease((b-36)/2)),.20).clip(0,1)
_fb={}
def fb(h,w):
    if (h,w) not in _fb:r=np.random.default_rng(9);_fb[(h,w)]=sum(cv2.resize(r.random((n*16//9+2,n+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*a for n,a in((5,.5),(11,.3),(27,.2)))
    return _fb[(h,w)]
def word(im,b,c,hx_,hy_):
    K=O.K;u=b-POP
    if u<0:return im
    s=A.back(u/.22,2.4) if u<.22 else 1+.035*math.sin((u-.22)*9)*math.exp(-(u-.22)*2);x,y,r=hx_-10*K,hy_-300*K,-7+3*math.sin(u*4)
    if b>JT:q=(b-JT-.03)*A.SPB;q=max(0,q);y-=(3300*q+800*q*q)*K;r-=520*q;x-=210*q*K;s*=1+.8*q
    if y<-500*K:return im
    g=balloon('啵',int(470*K));n=g.shape[0];cv=canvas();h2.place(cv,g,h2.M(h2.Tr(x,y),h2.Ro(r),h2.Sc(max(.02,s)),h2.Tr(-n/2,-n/2)));im=cast_shadow(im,cv,14,26,18,.30);return im*(1-cv[...,3:])+cv[...,:3]
def splash(im,b,c,h):
    """little crowns where the water lands"""
    K=O.K;t=b*A.SPB;v=c.v;m=np.zeros((O.H//2,O.W//2),np.uint8)
    for i in range(int((t-1.2)*70),int(t*70)+1):
        r=np.random.default_rng(i+999);t0=i/70+r.random()*.01;u=(t-t0)/.42
        if not 0<=u<1 or t0<(JT+1.35)*A.SPB or t0>31.2*A.SPB:continue
        x=r.normal(0,.42);y=r.uniform(-.35,.45);px,py=v.P(x,y,h);sc_=v.f/(v.D+y)/740/K
        for q in range(4):vx,vy=r.uniform(-170,170),r.uniform(260,620);a=u*.42;cv2.circle(m,(int((px+vx*a*K*sc_)*8),int((py-(vy*a-1500*a*a)*K*sc_)*8)),max(2,int(r.uniform(4,10)*(1-u)*K*sc_*8)),255,-1,cv2.LINE_AA,4)
    return watery(im,m.astype(np.float32)/255,th=.20)
def bubs(im,b,c,h,hole):
    """bubbles : a plume under the falling water, a stream out of the cup"""
    K=O.K;t=b*A.SPB;v=c.v;L_=canvas();ys=v.yh+(v.zc-h)*v.f/2.2
    for i in range(int((t-2.6)*46),int(t*46)+1):
        r=np.random.default_rng(i+5000);t0=i/46+r.random()*.02;a=t-t0
        if a<0 or t0*28/28<(28.6)*A.SPB:continue
        far=r.random();str_=r.random()<(.55 if b<32.5 else .22)
        if str_ and b>30.6:x0,y0=hole[0]+r.normal(0,16)*K,hole[1]-6*K
        else:x0,y0=r.uniform(-.05,1.05)*O.W,O.H*r.uniform(.55,1.1)
        sp=r.uniform(260,520);x=x0+(18*math.sin(a*6+i)+r.normal(0,24)*a)*K;y=y0-(sp*a)*K;q=r.uniform(3,15)*(1+.5*far)*K*(1+.15*a)
        if y<ys+q or a>2.6:continue
        bub(L_,x,y,q,min(1,a*6)*(.55+.4*far))
    return im*(1-L_[...,3:])+L_[...,:3]
def lens(im,b):
    """a few heavy drops in front of the camera"""
    K=O.K;t=b*A.SPB;m=np.zeros((O.H//2,O.W//2),np.uint8)
    for i in range(int((t-.6)*9),int(t*9)+1):
        r=np.random.default_rng(i+77);t0=i/9+r.random()*.1;u=(t-t0)/.5
        if not 0<=u<1 or t0>30.6*A.SPB or t0<(JT+.5)*A.SPB:continue
        x=r.uniform(.02,.98)*O.W/2;y=(-.10+1.25*u*u+.1*u)*O.H/2;q=r.uniform(16,34)*K/2;v=(2.5*u+.1)*.5*16;cv2.ellipse(m,((x,y),(2*q,2*q*(1.25+.5*u)),0),255,-1,cv2.LINE_AA)
    return watery(im,cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),3*K+.3),th=.40)
def friend(cv,b,c,hole,s,sc_=1.):
    """thrown off by the pop, later back with the plug on the head"""
    K=O.K;v=c.v;u_=v.u
    if b<25.2:
        a=(b-POP)*A.SPB;x,z=.32+3.6*a,1.12+2.5*a-3.6*a*a*.6;an=16+900*a;px,py=v.P(x,0,z);k=.66*u_;i,p=F.plush('pf',(0.,0.) if 0 else (-.3,-.6),100+20*math.sin(b*40),100+20*math.sin(b*40+2),1.);G0=h2.M(h2.Tr(px,py-.30*1000*u_),h2.Ro(an));h2.place(cv,OCTO,h2.M(G0,h2.Tr(-250*u_,-150*u_),h2.Ro(-30),h2.Sc(u_/1.288),h2.Tr(-120,-230)));h2.place(cv,i,h2.M(G0,h2.Sc(k),h2.Tr(-470-p,-500-p)));return
    if b<32.3:return
    # swims in from the right, one loop, lands on the lid
    d=A.hero(b-40.);u=A.clamp((b-32.3)/2.7);e=A.ease(u);hd=dict(d);hd.update(s);land=A.ringS((b-35.0)*A.SPB,4,7)*(b>35.0);w=A.ease((b-35.)/1.5);v2=A.ease((b-37.)/1.)
    x=1.30*(1-e)+.10*math.sin(u*math.pi*2)*(1-u);zz=-.72*(1-e)**1.3+.13*math.sin(u*math.pi);hd['px']=d['px']*w+x;hd['pz']=zz+d['pz']*w;hd['ptilt']=A.keys(u,[(0,-62),(.35,-70),(.7,-24),(1,0)])+d['ptilt']*w;hd['armL']=40+46*math.sin(b*math.pi*4) if u<1 else d['armL'];hd['armR']=36+46*math.sin(b*math.pi*4+1.2) if u<1 else d['armR'];hd['pose']='pf';lk=A.hold(b,[(32,(-.85,-.1)),(34.8,(-.3,.9)),(35.35,(0.,0.)),(36.4,(-.2,.9)),(37.2,(0.,0.))],.13);hd['plook']=lk;hd['hat']=(8*math.sin(b*5)*(1-u)-hd['ptilt']*.10)*(1-v2)+d['hat']*v2;hd['psx'],hd['psy']=1+land*.10,1-land*.12
    for n,fn in h2.plan(hd,1.,s['ctr'],sc_*K):
        if n not in('cup','straw') or (n=='straw' and b>=35):
            i,m=fn();h2.place(cv,i,m,n if n in('hatb','head','straw') else None)

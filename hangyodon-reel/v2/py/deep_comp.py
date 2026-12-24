# act three, the bottom of the sea : dark, two pairs of eyes, a desk lamp with teeth.  global beats 76..84
import sys,os,math;sys.path.insert(0,'@ROOT@/v2/py')
import cv2,numpy as np;cv2.setNumThreads(1)
import anim as A,hero2d as h2,fast as F,seacomp as sc,abyss_path as AP
from hero2d import M,Tr,Ro,Sc,place,pm
from exr import read
R='@ROOT@/v2/';W,H=1080,1920;YY,XX=np.mgrid[0:H,0:W].astype(np.float32);hx=sc.hx;PX=495.75;SPB=A.SPB
def G(a,s):return cv2.GaussianBlur(a,(0,0),s)
def shot(d,center=None,scale=1.,normals=False,eyes=False,plushtop=False):
    """layers of the two friends : colour, and normals (x right, y up, z to the camera)"""
    C=np.zeros((H,W,4),np.float32);N=np.zeros((H,W,4),np.float32) if normals else None;u=h2.UP*scale;s=round(min(1.6,max(.30,u*1.10)),2);n=d['pose'];pk=.66*u*d.get('ps',1);f=1. if pk>.62 else .5
    for nm,fn in h2.plan(d,1.,center,scale):
        i,m=fn()
        if eyes:
            if nm=='cup':i=pm(F.cup(d['rot'],d['look'],s,True,eyesonly=True));i[...,3]*=0
            elif nm=='plush':i,_=F.plush_eyes(n,d['plook'],f)
            else:continue
        place(C,i,m,nm if nm in('hatb','head') else None)
        if normals:
            an=math.atan2(m[1,0],m[0,0]);q=F.cup_normals(s) if nm=='cup' else F.plush_normals(n,f)[:i.shape[0],:i.shape[1]] if nm=='plush' else None;a=i[...,3:]
            if q is None:q=np.broadcast_to(np.float32([0,.25,.95]),i.shape[:2]+(3,));an=0
            c_,s_=math.cos(an),math.sin(an);q=np.dstack([q[...,0]*c_+q[...,1]*s_,-q[...,0]*s_+q[...,1]*c_,q[...,2]]);place(N,np.dstack([q*a,a]).astype(np.float32),m)
    return (C,N) if normals else C
def glow(im,L_,col,parts):
    q=cv2.resize(L_,(W//4,H//4),interpolation=cv2.INTER_AREA);o=np.zeros_like(q)
    for s,k in parts:o+=cv2.GaussianBlur(q,(0,0),s/4)*k
    return im+cv2.resize(o,(W,H),interpolation=cv2.INTER_LINEAR)[...,None]*col
def lampfish(b):
    """60 fps from the 30 fps pass"""
    k=(b-77.5)*14
    if k<0:return None
    import seqs;return seqs.full(min(k,seqs.have('abyss')[-1]),'abyss')
def motes(b,seed,n=150):
    r=np.random.default_rng(seed);L=np.zeros((H,W),np.float32);t=b*SPB
    for i in range(n):x=(r.random()*W+14*math.sin(t*.8+i))%W;y=(r.random()*H*1.1-t*(16+30*r.random()))%(H*1.1)-H*.05;q=r.uniform(.9,3.4);cv2.circle(L,(int(x*8),int(y*8)),int(q*8),float(.3+.6*r.random()),-1,cv2.LINE_AA,3)
    return G(L,1.0)
BX=-.27                                                                      # left of the middle : the lamp needs room
def pose(b):
    """the two friends in the dark"""
    d=A.hero(min(b-40.,36.6));t=b*SPB;w=A.ease((b-76.4)/1.);d['x']=d['x']*(1-w)+(BX+.012*math.sin(t*1.3))*w;d['z']=d['z']*(1-w)+(.02+.02*math.sin(t*1.7))*w;d['tilt']=d['tilt']*(1-w)+2.2*math.sin(t*1.1)*w;d['rot']=d['rot']*(1-w)+14*w;d['ptilt']*=(1-w);d['pose']='pf';d['px']=0.;d['pz']=0;d['hat']=6*math.sin(t*1.4)*w+d['hat']*(1-w);d['armL']=34+6*math.sin(t*2);d['armR']=28+6*math.sin(t*2+1)
    d['look']=A.hold(b,[(70,(0.,0.)),(77.0,(0.,-.55)),(77.25,(0.,-.9)),(77.5,(0.,0.)),(78.25,(.85,-.45)),(78.75,(0.,0.)),(79.4,(.9,-.35)),(80.7,(.9,-.05)),(81.75,(0.,0.)),(82.3,(0.,-.95)),(82.7,(0.,0.))],.11)
    d['plook']=A.hold(b,[(70,(0.,0.)),(77.12,(0.,.7)),(77.25,(-.2,.95)),(77.5,(0.,0.)),(78.0,(.9,-.35)),(78.75,(0.,0.)),(79.5,(.9,-.3)),(80.7,(.9,.15)),(81.75,(0.,0.)),(82.05,(-.2,.95)),(82.75,(0.,0.))],.11)
    # shrinking from the light, step by step
    for i,q in enumerate((80.4,81.0,81.5)):
        e=A.back((b-q)/.24,1.6) if b>q else 0;d['x']-=.028*e;d['tilt']-=1.6*e
    # two pats on the lid, then head over heels
    for q in(82.0,82.33):
        if 0<=b-q<.33:u=(b-q)/.33;d['pz']+=.075*4*u*(1-u);e=0
        v=(b-q-.33)*SPB
        if 0<=v<.4:k=.055*A.ringS(v,6,12);d['sx']=1+k;d['sy']=1-k
    if b>=82.66:
        u=A.clamp((b-82.66)/.40);e=A.io(u,2.2);d['tilt']=d['tilt']*(1-e)+180*e;hp=.62*4*u*(1-u);d['pz']=hp*(1-e)*1.+(-1.044)*e-hp*e*.55;d['ptilt']=180*e;d['z']+=.10*4*u*(1-u);d['look']=(0.,0.);v=(b-83.06)*SPB
        if v>0:k=.08*A.ringS(v,5,9);d['sx']=1+k;d['sy']=1-k
    if b>=83.06:
        q=A.clamp((b-83.06)/.38);d['x']+=.012*math.sin(b*140)*q;d['sy']=d.get('sy',1)*(1-.13*A.ease(q)*(b<83.46));d['sx']=d.get('sx',1)*(1+.09*A.ease(q)*(b<83.46));d['armL']=d['armR']=110
        if b>83.46:u=(b-83.46)/.24;d['z']+=3.6*A.ei(u,1.7) if u<2 else 9;d['sy']=1.10;d['sx']=.93
    return d
def bub_layer(L):
    import flood_comp as FL
    cv=np.zeros((H,W,4),np.float32)
    for x,y,r,a in L:
        if -r<x<W+r and -r<y<H+r:place(cv,FL._BS,M(Tr(x,y),Sc(r/46.),Tr(-48,-48)),'bub',a)
    return cv
def jetbub(b):
    """bubbles : first a fart, then a rocket"""
    t=b*SPB;o=[]
    for i in range(int(82.0*SPB*150),int(t*150)+1):
        r=np.random.default_rng(i+31);t0=i/150+r.random()*.006;a=t-t0;b0=t0/SPB
        if a<0 or a>1.5:continue
        if b0<83.06:
            k=max(math.exp(-(b0-82.33)*9)*(b0>=82.33),math.exp(-(b0-82.66)*7)*(b0>=82.66))
            if r.random()>k*.8:continue
            d=pose(b0);x0,y0=540+d['x']*PX+r.normal(0,12),960-(d['z']-.28)*PX-560*h2.UP;vx,vy=r.normal(0,150),-r.uniform(260,620)
        else:
            d=pose(b0);x0,y0=540+d['x']*PX+r.normal(0,16),960-(d['z']-.28)*PX+560*h2.UP;vx,vy=r.normal(0,330),r.uniform(500,1500)
            if y0<-500:continue
        q=1-math.exp(-a*3.4);x=x0+vx*q/3.4+14*math.sin(a*9+i);y=y0+vy*q/3.4-190*a*a*(1.4 if b0>=83.06 else 1);o.append((x,y,r.uniform(5,34)*(.5+.9*min(1,a*3)),min(1,a*12)*max(0,1-a/1.5)))
    return bub_layer(o)
WARM=np.array([1.,.80,.47],np.float32)
def frame(f):
    b=f/28.;t=b*SPB
    if b<76.46:
        import dive_comp as dc;return dc.frame(int(round((b-38)*28)))
    d=pose(b);im=np.repeat((np.array([.018,.040,.115],np.float32)*(1-YY[:,:1,None]/H*.75)),W,1).astype(np.float32);(lx,ly,lz),on=AP.bulb(b);lsx,lsy=540+lx*1983/(4+ly),960-(lz-.28)*1983/(4+ly);u_in=A.ease((b-76.5)/.5);lf=lampfish(b)
    mt=motes(b,3)
    if on>0:
        r2=((XX-lsx)**2+(YY-lsy)**2);hz=np.exp(-r2/(2*330.**2))*.30+np.exp(-r2/(2*760.**2))*.16;im=im+(hz*on)[...,None]*WARM
        # cone of light once it points at them
        (_,v,_)=AP.lamp(b);n=math.sqrt(sum(q*q for q in v));dx,dy=v[0]/n,-v[2]/n;l2=math.hypot(dx,dy)
        if l2>.25:
            ux,uy=dx/l2,dy/l2;s=(XX-lsx)*ux+(YY-lsy)*uy;p=-(XX-lsx)*uy+(YY-lsy)*ux;wd=170+np.clip(s,0,2000)*.36;co=np.clip(1-np.abs(p)/wd,0,1)**.8*np.clip(s/60,0,1)*np.exp(-np.clip(s,0,None)/820)*l2;im=im+(co*on*.40)[...,None]*WARM;mt=mt*(1+2.2*co*on)
        im=im+(mt*(.16+.9*on*np.exp(-r2/(2*620.**2))))[...,None]*(WARM*.6+.4)
    else:im=im+(mt*.10)[...,None]*np.array([.5,.7,1.],np.float32)
    behind=ly>.0
    def fish(im):
        p,z=lf;a=p[...,3:].clip(0,1);im=im*(1-a)+p[...,:3];hot=np.clip(p[...,:3].max(2)-.80,0,1)*(p[...,0]>p[...,2]+.05)*on;return glow(im,hot.astype(np.float32),WARM,((26,.9),(80,1.1),(230,1.3)))
    if lf is not None and behind:im=fish(im)
    if b<83.95:
        C,N=shot(d,normals=True);a=C[...,3:];n=N[...,:3]/np.maximum(N[...,3:],.05);amb=np.array([.055,.085,.17],np.float32)*(.25+.75*min(1,on+.0))*(1. if b>77.5 else .0)
        X_=(XX-540)/PX;Z_=.28-(YY-960)/PX;vx,vz,vy=lx-X_,lz-Z_,-ly if behind else max(.75-.27*A.ease((b-79.2)/1.),-ly+.25-.30*A.ease((b-79.2)/1.));ds=np.sqrt(vx*vx+vz*vz+vy*vy);lam=np.clip((n[...,0]*vx+n[...,1]*vz+n[...,2]*vy)/ds,0,1);fa=1.9/(1+(ds/.95)**2);rim=np.clip(1-n[...,2],0,1)**1.5*np.clip((n[...,0]*vx+n[...,1]*vz)/np.maximum(np.hypot(vx,vz),.05)*.8+.3,0,1)*(1.6 if behind else .35)*fa
        li=amb+((lam**.9*(1.25 if behind else 1.25+.80*A.ease((b-78.6)/.8))+rim*.9)*fa*on)[...,None]*WARM;hc=C[...,:3]*li;hc=1-np.exp(-hc*1.25);im=im*(1-a)+hc
    # eyes that are simply there in the dark
    if 76.7<b<77.62:
        k=A.clamp((77.62-b)/.10);E=shot(d,eyes=True);cu=E[...,:3].copy();oc,op=(b>=76.75),(b>=77.0)
        bl=lambda q0:0. if b<q0 else A.clamp((b-q0)/.07)
        ymid=960-(d['z']-.28)*PX-70;top=(YY<ymid-230);w_=np.where(top,bl(77.0),bl(76.75));im=np.maximum(im,cu*np.array([.80,.92,1.],np.float32)*(w_*k)[...,None])
    if lf is not None and not behind:im=fish(im)
    if b>82.2:j=jetbub(b);im=im*(1-j[...,3:])+j[...,:3]*(np.array([.35,.55,.9],np.float32)*.8+WARM*on*.7)
    im=im*(1-.22*np.clip(np.hypot((XX-540)/900,(YY-960)/1400)-.55,0,1))[...,None];g=np.random.default_rng(f).normal(0,.006,(H//2,W//2)).astype(np.float32);im=im+cv2.resize(g,(W,H))[...,None]
    if 83.0<b<83.9:
        k=5*A.clamp((b-83.0)*4)*A.clamp((83.9-b)*4);im=cv2.warpAffine(im,np.float32([[1,0,k*math.sin(b*150)],[0,1,k*math.cos(b*131)]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
    return im.clip(0,1)

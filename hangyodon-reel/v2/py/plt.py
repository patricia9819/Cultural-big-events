# photo sprites on the office stills
import sys;sys.path.insert(0,'@ROOT@/v2/py')
import cv2,numpy as np,hero2d as h2,fast as F,anim as A
from hero2d import pm,load,Tr,Ro,Sc,M,place
R='@ROOT@/v2/'
OCTO=pm(load('@ROOT@/work/hangyodon/public/img/octo.png'))      # the straw plug as photographed : units x680.. y235..
class View:
    """maps photo units to the pixels of a still.  f focal px, (cx,yh) axis column and horizon row, D distance, zc camera height"""
    def __init__(s,f,cx,yh,D=2.483,zc=.983):s.f,s.cx,s.yh,s.D,s.zc=f,cx,yh,D,zc;s.u=f/D/1000
    def P(s,x,y,z):d=s.D+y;return s.cx+x*s.f/d,s.yh+(s.zc-z)*s.f/d
    def scaled(s,k,ox=0,oy=0):v=View(s.f*k,s.cx*k-ox,s.yh*k-oy,s.D,s.zc);return v
MASTER=View(2300,900,1350);WIDE=View(2300,650,1060,4.5,1.42);CAL=View(3400,110,560)
def cup_at(cv,v,rot=14,look=(0,0),dx=0,dz=0,tilt=0,sx=1,sy=1,plug=True,pl=(0,0,0),alpha=1.,gray=None):
    """dz up in scene units ; squash about the base"""
    u=v.u;bx,by=v.P(dx,0,dz);s=round(min(1.6,max(.30,u*1.05)),2);G0=M(Tr(bx,by),Ro(tilt),Sc(sx,sy));i=pm(F.cup(rot,look,s))
    if gray is not None:i=gray(i)
    place(cv,i,M(G0,Sc(u/s),Tr(-(766-480)*s,-(1668-604)*s)),None,alpha)
    if plug:o=OCTO if gray is None else gray(OCTO);place(cv,o,M(G0,Tr((680-766)*u+pl[0]*1000*u,(235+32-1668)*u-pl[1]*1000*u),Sc(u/1.288),Tr(100,365),Ro(pl[2]),Tr(-100,-365)),None,alpha)
    return cv
def plush_at(cv,v,x,y,z,n='pf',look=(0,0),aL=0,aR=0,tilt=0,sx=1,sy=1,s=1.,alpha=1.,piv=0.):
    d=v.D+y;u=v.f/d/1000;px,py=v.P(x,y,z);k=.66*u*s;f=1. if k>.62 else .5;i,p=F.plush(n,look,aL,aR,f);an=h2.FEET[n];place(cv,i,M(Tr(px,py),Ro(tilt),Sc(sx,sy),Sc(k/f),Tr(-an[0]*f-p,-(an[1]-piv)*f-p)),None,alpha);return cv
def plate(p,k=1.):
    i=cv2.imread(p,cv2.IMREAD_UNCHANGED);i=i.astype(np.float32)/(65535. if i.dtype==np.uint16 else 255.);i=np.dstack([i[...,2::-1],i[...,3]]) if i.shape[2]==4 else i[...,::-1];return i.copy() if k==1 else cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
def gray(c,sat=.14,k=1.):
    """grey monday"""
    a=c[...,3:] if c.shape[2]==4 else None;r=c[...,:3];l=(r*np.array([.30,.55,.15],np.float32)).sum(2,keepdims=True);t=l*np.array([.93,.985,1.075],np.float32);o=t*(1-sat)+r*sat;o=r*(1-k)+o*k;return o if a is None else np.dstack([o,a]).astype(np.float32)
def show(p,i,q=93):cv2.imwrite(p,(i[...,2::-1].clip(0,1)*255+.5).astype(np.uint8),[1,q])

# same photo sprites as cup_sprite / plush_sprite, with everything that does not change cached
import sys;sys.path.insert(0,'@ROOT@/v2/py')
import cv2,numpy as np,cup_sprite as cs,plush_sprite as ps
from cup_sprite import *
_T={};_G={}
def tex(m,sig):
    """texture set at mip m (1,2,3,4 = divide by m), pre-blurred by sig px"""
    k=(m,round(sig,2))
    if k not in _T:
        f=lambda a:cv2.GaussianBlur(a,(0,0),sig) if sig>.3 else a
        r=lambda a:f(cv2.resize(a.astype(np.float32),(WW//m,HH//m),interpolation=cv2.INTER_AREA));_T[k]=dict(blank=r(cs.BLANK),un=r(UN),eye={n:r(EYE[n]) for n in'LR'},pup={n:r(PUP[n]) for n in'LR'})
        for n in'LR':
            px,py=BBP[n][4:];_T[k]['c'+n]=UN[int(py)-12:int(py)+12,int(px)-20:int(px)+20].mean((0,1))
    return _T[k]
def fstrip(T,m,look,big=1.,lids=0.):
    if tuple(look)==(0,0) and big==1:return T['un']
    u=T['blank'].copy();hh,ww=u.shape[:2]
    for n in 'LR':
        ex0,ex1,ey0,ey1,ex,ey=[q/m for q in BBE[n]];px0,px1,py0,py1,px,py=[q/m for q in BBP[n]];rx,ry=(ex1-ex0)/2-(px1-px0)/2-9/m,(ey1-ey0)/2-(py1-py0)/2-9/m
        hx_,hy_=(px-ex)/rx,(py-ey)/ry;tx=hx_*(1-abs(look[0]))+look[0];ty=hy_*(1-abs(look[1]))+look[1];d=max(1,np.hypot(tx,ty));dx,dy=ex+tx/d*rx-px,ey+ty/d*ry-py
        x0,x1,y0,y1=int(ex0)-6,int(ex1)+7,int(ey0)-6,int(ey1)+7;M_=np.array([[big,0,px*(1-big)+dx-x0],[0,big,py*(1-big)+dy-y0]],np.float32);a=(cv2.warpAffine(T['pup'][n],M_,(x1-x0,y1-y0))*T['eye'][n][y0:y1,x0:x1])[...,None];u[y0:y1,x0:x1]=u[y0:y1,x0:x1]*(1-a)+T['c'+n]*a
    return u
def geo(s,box):
    k=(round(s,4),box)
    if k in _G:return _G[k]
    if len(_G)>14:_G.pop(next(iter(_G)))
    x0,y0,x1,y1=box;w,h=int(round((x1-x0)*s)),int(round((y1-y0)*s));X,Y=np.meshgrid(x0+(np.arange(w,dtype=np.float32)+.5)/s,y0+(np.arange(h,dtype=np.float32)+.5)/s);mp=((X-CX0)*cs.k).astype(np.float32),((Y-CY0)*cs.k).astype(np.float32)
    if s<.9:cc=np.dstack([cv2.GaussianBlur(CC.astype(np.float32),(0,0),.42*1.288/s),cv2.GaussianBlur(CA,(0,0),.36*1.288/s)])
    else:cc=np.dstack([CC.astype(np.float32),CA])
    c0=cv2.remap(cc[...,:3].copy(),*mp,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);a=cv2.remap(cc[...,3].copy(),*mp,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT).clip(0,1);hgt=Y.copy();th=np.zeros_like(Y)
    for _ in range(7):
        r=rad(hgt);M_=1/(1-(r/D)*np.cos(th));th=np.arcsin(np.clip((X-ctr(hgt))/(r*M_),-1,1));hgt=(YH+(Y-YH)/M_).astype(np.float32)
    bp=np.dstack([np.interp(hgt,BH,BP[:,i],left=1,right=.60) for i in range(3)]);bp=np.where((hgt<1555)[...,None],1,bp);f=np.clip((Y-782)/8,0,1)[...,None];t=np.sin(th)
    _G[k]=dict(th=np.degrees(th).astype(np.float32),v=hgt,c0=(c0*(1-f)).astype(np.float32),b=(bp*f).astype(np.float32),sh=(shade(t)[...,None]*tint(t)).astype(np.float32),a=a.astype(np.float32),t=t.astype(np.float32));return _G[k]
BOX=(480,604,1050,1784)
def cup(rot=0,look=(0,0),s=1.288,shaded=True,box=BOX,big=1.,flat=False,eyesonly=False):
    g=geo(s,box);q=2.4/s;m=1 if q<1.7 else 2 if q<3.4 else 3 if q<5 else 4;sig=.42*q/m if q/m>1.25 else 0;T=tex(m,sig);ang=(g['th']-rot+180)%360-180;src=fstrip(T,m,look,big)
    if eyesonly:
        src=src*np.maximum(T['eye']['L'],T['eye']['R'])[...,None];b=cv2.remap(src,((ang+90)*PXD/m-.5).astype(np.float32),((g['v']-Y0)*PYU/m-.5+.5/m).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT);b[np.abs(ang)>84]=0;return np.dstack([(b*(g['b']>0)).clip(0,1),g['a']]).astype(np.float32)
    b=cv2.remap(src,((ang+90)*PXD/m-.5).astype(np.float32),((g['v']-Y0)*PYU/m-.5+.5/m).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=tuple(map(float,MINT)));b[np.abs(ang)>84]=MINT;col=g['c0']+(b*(g['b']>0) if flat else b*g['b'])
    if shaded:col=col*g['sh']
    return np.dstack([col.clip(0,1),g['a']]).astype(np.float32)
# ---- plush
_P={}
def _pset(f):
    if f not in _P:
        r=(lambda a:cv2.resize(a,None,fx=f,fy=f,interpolation=cv2.INTER_AREA)) if f<1 else(lambda a:a);def_={}
        for n in('pf','pr','pl'):
            i=ps.IM[n].copy();i[...,:3]*=i[...,3:];i=r(i);b=ps.BASE[n].copy();b[...,:3]*=b[...,3:];b=r(b);def_[n]=dict(im=i,base=b,pup=[r(p) for p in ps.PUP[n]])
        cut=1-np.clip(ps.AL*(1-ps._red*np.clip((np.arange(ps._sh[1])-180)/6,0,1)[None])+ps.AR*(1-ps._red)+ps.STR,0,1);def_['cut']=r(cut.astype(np.float32));def_['al']=r((ps.AL*(1-ps._red)).astype(np.float32));def_['ar']=r((ps.AR*(1-ps._red)).astype(np.float32));_P[f]=def_
    return _P[f]
def plush(n='pf',look=(0,0),armL=0,armR=0,f=.5,pad=ps.PAD):
    """premultiplied RGBA at scale f, padded by pad*f"""
    S_=_pset(f);q=S_[n];b=q['im']
    if tuple(look)!=(0,0):
        b=q['base'].copy();lx,ly=look
        for k,((px,py,rx,ry,a),(ex,ey,erx,ery)) in enumerate(ps.EY[n]):
            RX,RY=erx-rx-3,ery-ry-3;hx,hy=(px-ex)/RX,(py-ey)/RY;tx=hx*(1-abs(lx))+lx;ty=hy*(1-abs(ly))+ly;d=max(1,np.hypot(tx,ty));x0,x1,y0,y1=[int(v*f) for v in(max(0,ex-erx-30),ex+erx+30,max(0,ey-ery-30),ey+ery+30)];M_=np.float32([[1,0,(ex+tx/d*RX-px)*f-x0],[0,1,(ey+ty/d*RY-py)*f-y0]]);z=(x1-x0,y1-y0);m=cv2.warpAffine(q['pup'][k],M_,z)[...,None];c=cv2.warpAffine(q['im'],M_,z);t=b[y0:y1,x0:x1];z2=t.shape[:2];b[y0:y1,x0:x1]=t*(1-m[:z2[0],:z2[1]])+c[:z2[0],:z2[1]]*m[:z2[0],:z2[1]]
    p=int(round(pad*f));B=lambda i:cv2.copyMakeBorder(i,p,p,p,p,cv2.BORDER_CONSTANT,value=(0,0,0,0))
    if n!='pf' or (armL==0 and armR==0):return B(b),p
    body=B(b*S_['cut'][...,None]);out=np.zeros_like(body)
    for m,pv,an,sg in((S_['al'],ps.PVL,armL,1),(S_['ar'],ps.PVR,armR,-1)):
        t=B(b*m[...,None]);M_=cv2.getRotationMatrix2D((pv[0]*f+p,pv[1]*f+p),-an*sg,1.0);r=cv2.warpAffine(t,M_,(t.shape[1],t.shape[0]));out=out*(1-r[...,3:])+r
    return out*(1-body[...,3:])+body,p

_N={}
def plush_normals(n,f,pad=ps.PAD):
    k=(n,f)
    if k not in _N:q=ps.inflate(ps.IM[n][...,3].copy());q=cv2.resize(q,None,fx=f,fy=f,interpolation=cv2.INTER_AREA) if f<1 else q;p=int(round(pad*f));_N[k]=cv2.copyMakeBorder(q,p,p,p,p,cv2.BORDER_REPLICATE)
    return _N[k]
def plush_eyes(n,look,f,pad=ps.PAD):
    """only the felt eyes of the photo (for the dark)"""
    i,p=plush(n,look,0,0,f,pad);m=np.zeros(ps.IM[n].shape[:2],np.float32)
    for _,(ex,ey,erx,ery) in ps.EY[n]:m=np.maximum(m,ps.el(m.shape,ex,ey,erx-4,ery-4,0,2.))
    m=cv2.resize(m,None,fx=f,fy=f,interpolation=cv2.INTER_AREA) if f<1 else m;m=cv2.copyMakeBorder(m,p,p,p,p,cv2.BORDER_CONSTANT,value=0)[:i.shape[0],:i.shape[1]];return i*m[...,None],p
def cup_normals(s,box=BOX):t=geo(s,box)['t'];return np.dstack([t,np.zeros_like(t),np.sqrt(np.clip(1-t*t,0,1))]).astype(np.float32)

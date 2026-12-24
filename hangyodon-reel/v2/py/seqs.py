# in-betweens for the transparent 3d passes, whatever frames exist : seqs.at(k,dir) with a fractional pass frame k
import sys,os;sys.path.insert(0,'@ROOT@/v2/py')
import cv2,numpy as np,seacomp as sc
from exr import read
R='@ROOT@/v2/seq/';_R={};_F={};_X={};_D=None
def have(d):
    if d not in _X:_X[d]=sorted(int(f[:4]) for f in os.listdir(R+d) if f.endswith('.exr') and f[4:]=='.exr')
    return _X[d]
def raw(k,d):
    q=(d,k)
    if q not in _R:
        while len(_R)>3:_R.pop(next(iter(_R)))
        c=read(R+'%s/%04d.exr'%(d,k));im=c['Combined'];a=im[...,3:].clip(0,1);_R[q]=(np.dstack([sc.l2s(sc.shoulder(im[...,:3]/np.maximum(a,1e-3)*.92))*a,a]).astype(np.float32).clip(0,1.2),cv2.erode(np.minimum(c['Depth'],60.).astype(np.float32),np.ones((5,5),np.uint8)))      # edge pixels take the depth of the animal, not of what is behind it
    return _R[q]
def flow(k0,k1,d):
    global _D
    q=(d,k0,k1)
    if q not in _F:
        while len(_F)>1:_F.pop(next(iter(_F)))
        if _D is None:_D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
        g=lambda p:(cv2.resize((cv2.cvtColor((p[...,:3]+.45*(1-p[...,3:])).clip(0,1).astype(np.float32),cv2.COLOR_RGB2GRAY)*255),None,fx=.66,fy=.66,interpolation=cv2.INTER_AREA)).astype(np.uint8);p0,p1=raw(k0,d)[0],raw(k1,d)[0];h,w=p0.shape[:2];f=_D.calc(g(p0),g(p1),None);_F[q]=cv2.resize(f,(w,h))*(w/f.shape[1])
    return _F[q]
def at(k,d):
    """premultiplied colour (display space) and depth, at the size of the pass; None outside of it"""
    X=have(d)
    if not X or k<X[0]-.01 or k>X[-1]+.01:return None
    i=int(np.searchsorted(X,k+1e-6))-1;i=max(0,min(i,len(X)-1));k0=X[i];k1=X[min(i+1,len(X)-1)];t=0. if k1==k0 else (k-k0)/(k1-k0)
    if t<.02 or k1-k0>4:return raw(k0,d)
    if t>.98:return raw(k1,d)
    p0,z0=raw(k0,d);p1,z1=raw(k1,d);f=flow(k0,k1,d);h,w=z0.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);m0=(xx-f[...,0]*t,yy-f[...,1]*t);m1=(xx+f[...,0]*(1-t),yy+f[...,1]*(1-t));return cv2.remap(p0,*m0,cv2.INTER_LINEAR)*(1-t)+cv2.remap(p1,*m1,cv2.INTER_LINEAR)*t,np.minimum(cv2.remap(z0,*m0,cv2.INTER_NEAREST),cv2.remap(z1,*m1,cv2.INTER_NEAREST))
def full(k,d,W=1080,H=1920):
    q=at(k,d)
    if q is None:return None
    return cv2.resize(q[0],(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1.2),cv2.resize(q[1],(W,H),interpolation=cv2.INTER_NEAREST)

import sys;sys.path.insert(0,'@ROOT@/v2/py')
import cv2,numpy as np,anim as A,hero2d as h2
from seacomp import *
def real(path,b,k,depth=None,hero=True):
    c=read(path);im=c['Combined'];h,w=im.shape[:2];a=im[...,3:].clip(0,1);z=c['Depth'];t=b*A.SPB;depth=.06+.022*b if depth is None else depth;depth=min(depth,.75);top,bot=water(depth);bg=background(w,h,depth,t)
    col=l2s(shoulder(im[...,:3]/np.maximum(a,1e-3)*.92));f=1-np.exp(-np.clip(z-3.2,0,30)*.16);f=np.where(z>1e6,0,f)[...,None];col=col*(1-f)+(bg*.75+(top+bot)*.125)*f
    zn=cv2.erode(z,np.ones((3,3)));fr=(zn<3.98).astype(np.float32)[...,None];o=bg*(1-a*(1-fr))+col*a*(1-fr)
    if hero:H=h2.stack(A.hero(b),k=w/1080);o=o*(1-H[...,3:])+H[...,:3]
    return o*(1-a*fr)+col*a*fr
if __name__=='__main__':
    import glob,os
    fs=sorted(glob.glob(sys.argv[1]+'/*.exr'));o=[]
    for f in fs:n=int(os.path.basename(f)[:4]);o.append(real(f,-2+n/14,1))
    r=[np.hstack(o[i:i+8]) for i in range(0,len(o),8)];show(sys.argv[2],np.vstack([q for q in r if q.shape==r[0].shape]))

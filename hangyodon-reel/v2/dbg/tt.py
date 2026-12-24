import sys;sys.path.insert(0,'@ROOT@/v2/py')
from cup_sprite import *
o=[]
for bx,sc in (((480,604,1050,1200),2.0),((480,1200,1050,1784),2.0)):
    im,_=sprite(16.7,(-.55,.1),sc,True,bx);bg=np.array([.93,.80,.78]);o.append(im[...,:3]*im[...,3:]+bg*(1-im[...,3:]))
h=max(a.shape[0] for a in o);cv2.imwrite('@ROOT@/v2/dbg/close.jpg',(np.hstack([np.pad(a,((0,h-a.shape[0]),(0,0),(0,0))) for a in o])[...,::-1]*255).astype(np.uint8))

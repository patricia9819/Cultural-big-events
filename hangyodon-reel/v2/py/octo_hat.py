# the straw plug from the photo, taken off its straw : straw pixels made transparent, nothing redrawn
import cv2,numpy as np
P='@ROOT@/work/hangyodon/public/img/octo.png';k=1.288;x0,y0=680,235
i=cv2.imread(P,cv2.IMREAD_UNCHANGED).astype(np.float32)/255;h,w=i.shape[:2];yy,xx=np.mgrid[0:h,0:w];Y=yy/k+y0;X=xx/k+x0
b,g,r=i[...,0],i[...,1],i[...,2];red=np.clip((r-(g+b)/2-.10)/.12,0,1)
straw=((Y>418)&(X>738)&(X<806)).astype(np.float32);lowstub=(Y>572).astype(np.float32)
a=i[...,3]*(1-straw*(1-red))*(1-lowstub*(X>735)*(X<812))
# tidy : keep the main pieces
m=(a>.5).astype(np.uint8);c,l,st,_=cv2.connectedComponentsWithStats(m);keep=np.isin(l,[q for q in range(1,c) if st[q,4]>400]).astype(np.uint8);a=a*cv2.dilate(keep,np.ones((3,3)))
o=np.dstack([i[...,:3],a]);cv2.imwrite('@ROOT@/v2/tex/hat.png',(o*255).astype(np.uint8))
head=o.copy();head[...,3]*=(Y<470)*(1-np.clip((X-846)/2,0,1)*(Y>345));cv2.imwrite('@ROOT@/v2/tex/head.png',(head*255).astype(np.uint8))
bg=np.array([.8,.85,.75]);v=np.hstack([q[...,:3]*q[...,3:]+bg*(1-q[...,3:]) for q in(i,o,head)]);cv2.imwrite('@ROOT@/v2/dbg/hat.png',cv2.resize((v*255).astype(np.uint8),None,fx=1.6,fy=1.6));print(w,h)

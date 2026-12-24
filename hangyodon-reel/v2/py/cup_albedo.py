# photo retouch in unrolled space: even out room light and window glare. Every printed shape stays the photographed one.
import cv2,numpy as np
S=np.load('tex/unroll_raw.npy');H,W=S.shape[:2];q=2.5
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def box(x0,y0,x1,y1):
    m=np.zeros((H,W),np.float32);m[int(y0*q):int(y1*q),int(x0*q):int(x1*q)]=1;return m
def ell(cx,cy,rx,ry): return ((((xx/q-cx)/rx)**2+((yy/q-cy)/ry)**2)<1).astype(np.float32)
Z=dict(hair=box(385,96,640,214),eyeL=ell(350,339,112,71),eyeR=ell(591,343,105,71),mouth=box(203,402,735,482),fin=box(706,308,838,432),finL=box(60,300,232,430),title=box(205,508,745,600),brand=box(338,724,610,784),mark=box(488,216,515,244))
allp=np.clip(sum(Z.values()),0,1);deg=xx/16-90;ok=((allp<.5)&(deg>-58)&(deg<52)&(yy<770*q)).astype(np.float32)
def fill(im,w,sig):
    out=np.zeros_like(im);have=np.zeros(im.shape[:2],np.float32)
    for s in sig:
        d=G(w,s);n=np.dstack([G(im[...,i]*w,s) for i in range(3)]);f=np.clip((d-.08)/.2,0,1)*(1-have);out+=f[...,None]*n/np.maximum(d,1e-4)[...,None];have+=f
    d=G(w,260);n=np.dstack([G(im[...,i]*w,260) for i in range(3)]);return out+(1-have)[...,None]*n/np.maximum(d,1e-5)[...,None]
sm=cv2.resize(S,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);ws=(cv2.resize(ok,(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_AREA)>.99).astype(np.float32)
body=cv2.resize(fill(sm,ws,(3,6,12,24,48)),(W,H),interpolation=cv2.INTER_CUBIC)
R=np.dstack([G(S[...,i],1.4) for i in range(3)])/np.maximum(body,.02);rg=R[...,0]/R[...,1]
EL=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def big(b,n=1,holes=True):
    b=b.astype(np.uint8);c,l,st,_=cv2.connectedComponentsWithStats(b);o=np.isin(l,np.argsort(-st[1:,4])[:n]+1).astype(np.uint8)
    if holes:
        c,l,st,_=cv2.connectedComponentsWithStats(1-o);o=1-np.isin(l,[i for i in range(1,c) if st[i,4]>H*W*.1]).astype(np.uint8)
    return o
M={}
M['mouth']=big(cv2.morphologyEx(((rg>1.2)&(Z['mouth']>0)).astype(np.uint8),cv2.MORPH_CLOSE,EL(9)))
M['smile']=big((rg<1.385)&(cv2.erode(M['mouth'],EL(25))>0),1,False)
for n in('eyeL','eyeR'):
    M[n]=big(cv2.morphologyEx((((rg>1.12)&(Z[n]>0)&(Z['mouth']<1))|((R[...,1]<.9)&(rg>1.05)&(Z[n]>0)&(Z['mouth']<1))).astype(np.uint8),cv2.MORPH_CLOSE,EL(15)))
    M['p'+n]=big((R[...,1]<.86)&(cv2.erode(M[n],EL(15))>0))
for n in('hair','fin'):
    M[n]=big(cv2.morphologyEx(((rg<.945)&(Z[n]>0)).astype(np.uint8),cv2.MORPH_CLOSE,EL(11)));M[n+'2']=big((rg<.835)&(cv2.erode(M[n],EL(13))>0),2,False)
v=np.zeros((H,W,3),np.uint8)
for i,(n,m) in enumerate(M.items()): v[m>0]=np.array([[80,90,240],[255,255,255],[240,240,200],[40,40,40],[240,240,200],[40,40,40],[200,150,90],[140,90,40],[200,150,90],[140,90,40]][i%10])
cv2.imwrite('dbg/reg.png',cv2.resize(v[int(80*q):int(500*q),int(180*q):int(860*q)],None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA));print(list(M))
np.savez_compressed('tex/regions.npz',body=body.astype(np.float16),**M)

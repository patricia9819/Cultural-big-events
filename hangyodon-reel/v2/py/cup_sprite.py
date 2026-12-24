# turn / glance / relight the cup PHOTO : an inverse warp of the unrolled picture, lid and base taken straight from the cut-out
import cv2,numpy as np,sys
sys.path.insert(0,'@ROOT@/v2/py')
from cup_geo import *
B='@ROOT@/v2/tex/';PXD,PYU,Y0=16,2.4,776.
MINT=np.array([0xa4,0xe0,0xdc],np.float32)/255
UN=cv2.imread(B+'unroll.png')[...,::-1].astype(np.float32)/255;_r=np.load(B+'reg2.npz')
HH,WW=UN.shape[:2]
def _soft(m,s=1.6): return cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
EYE={n:_soft(_r['e'+n]) for n in 'LR'};PUP={n:_soft(_r['p'+n]) for n in 'LR'}
_bp=np.load(B+'base_prof.npz');BH,BP=_bp['h'],cv2.GaussianBlur(np.clip(_bp['P'],.60,1.02).astype(np.float32),(1,0),0.01) if False else np.clip(_bp['P'],.60,1.02)
def _bb(m): y,x=np.where(m>.5);return x.min(),x.max(),y.min(),y.max(),(x.min()+x.max())/2,(y.min()+y.max())/2
BBE={n:_bb(EYE[n]) for n in 'LR'};BBP={n:_bb(PUP[n]) for n in 'LR'}
def _white():
    u=UN.copy()
    for n in 'LR':
        m=np.clip(cv2.dilate(PUP[n],np.ones((13,13)))*1.5,0,1);w=np.clip(EYE[n]-cv2.dilate(PUP[n],np.ones((17,17))),0,1)
        f=np.dstack([cv2.GaussianBlur(UN[...,i]*w,(0,0),45) for i in range(3)])/np.maximum(cv2.GaussianBlur(w,(0,0),45),1e-4)[...,None];u=u*(1-m[...,None])+f*m[...,None]
    return u
BLANK=_white()
def strip(look=(0,0),big=1.0):
    """look: (0,0)=as photographed; +-1 = to the rim of the eye.  The photographed pupils are slid inside the photographed eye."""
    if look==(0,0) and big==1: return UN
    u=BLANK.copy()
    for n in 'LR':
        ex0,ex1,ey0,ey1,ex,ey=BBE[n];px0,px1,py0,py1,px,py=BBP[n];rx,ry=(ex1-ex0)/2-(px1-px0)/2-9,(ey1-ey0)/2-(py1-py0)/2-9
        hx_,hy_=(px-ex)/rx,(py-ey)/ry;tx=hx_*(1-abs(look[0]))+look[0];ty=hy_*(1-abs(look[1]))+look[1];d=max(1,np.hypot(tx,ty));dx,dy=ex+tx/d*rx-px,ey+ty/d*ry-py
        M=np.array([[big,0,px*(1-big)+dx],[0,big,py*(1-big)+dy]],np.float32);a=cv2.warpAffine(PUP[n],M,(WW,HH),flags=cv2.INTER_LINEAR)*EYE[n];c=cv2.warpAffine(UN,M,(WW,HH),flags=cv2.INTER_LINEAR)
        pc=UN[int(py)-12:int(py)+12,int(px)-20:int(px)+20].mean((0,1));u=u*(1-a[...,None])+pc*a[...,None]
    return u
# v1 cut-out, with its painted-in shading divided back out
_c=cv2.imread('@ROOT@/work/hangyodon/public/img/cup.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/255
CA=_c[...,3];CC=_c[...,2::-1];CX0,CY0=470.,600.
def shade(t):
    s=.90+.13*np.exp(-((t+.42)/.33)**2)-.17*np.clip((t-.25)/.75,0,1)**1.6-.12*np.clip((-t-.72)/.28,0,1)**1.5+.07*np.exp(-((t-.93)/.05)**2);return s
def tint(t): return 1-np.clip((t+.2)/1.2,0,1)[...,None]*np.array([.10,.03,.0],np.float32)
_h,_w=CA.shape;_Y,_X=np.mgrid[0:_h,0:_w].astype(np.float32);_Yu=_Y/k+CY0;_Xu=_X/k+CX0
_t=np.clip((_Xu-ctr(_Yu))/((rr(_Yu)-l(_Yu))/2),-1,1);CC=CC/np.maximum(shade(_t)[...,None]*tint(_t),.05)
def sprite(rot=0,look=(0,0),s=1.288,shaded=True,box=(480,604,1050,1784),big=1.0,un=None):
    """rot deg : + turns the face to the viewer's right.  returns float RGBA (straight), theta"""
    x0,y0,x1,y1=box;w,h=int(round((x1-x0)*s)),int(round((y1-y0)*s));X,Y=np.meshgrid(x0+(np.arange(w,dtype=np.float32)+.5)/s,y0+(np.arange(h,dtype=np.float32)+.5)/s)
    mp=((X-CX0)*k).astype(np.float32),((Y-CY0)*k).astype(np.float32);c0=cv2.remap(CC.astype(np.float32),*mp,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);a=cv2.remap(CA,*mp,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT).clip(0,1)
    hgt=Y.copy();th=np.zeros_like(Y)
    for _ in range(7):
        r=rad(hgt);M=1/(1-(r/D)*np.cos(th));th=np.arcsin(np.clip((X-ctr(hgt))/(r*M),-1,1));hgt=(YH+(Y-YH)/M).astype(np.float32)
    ang=np.degrees(th)-rot;ang=(ang+180)%360-180;u=((ang+90)*PXD-.5).astype(np.float32);v=((hgt-Y0)*PYU).astype(np.float32)
    ss=max(1.,2.4/s);src=strip(look,big) if un is None else un
    if ss>1.3: src=cv2.GaussianBlur(src,(0,0),.42*ss)
    b=cv2.remap(src,u,v,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=tuple(map(float,MINT)))
    b=np.where((np.abs(ang)>84)[...,None],MINT,b)
    bp=np.dstack([np.interp(hgt,BH,BP[:,i],left=1,right=.60) for i in range(3)]);bp=np.where((hgt<1555)[...,None],1,bp)
    f=np.clip((Y-782)/8,0,1);col=c0*(1-f[...,None])+b*bp*f[...,None]
    if shaded: t=np.sin(th);col=col*shade(t)[...,None]*tint(t)
    return np.dstack([col.clip(0,1),a]).astype(np.float32),th
if __name__=='__main__':
    o=[]
    for r,lk in ((0,(0,0)),(16.7,(0,0)),(-35,(-.8,0)),(60,(.8,.2)),(100,(0,0)),(180,(0,0))):
        im,_=sprite(r,lk,1.0);bg=np.array([.93,.80,.78]);o.append(im[...,:3]*im[...,3:]+bg*(1-im[...,3:]))
    cv2.imwrite('@ROOT@/v2/dbg/turn.jpg',(np.hstack(o)[...,::-1]*255).astype(np.uint8))

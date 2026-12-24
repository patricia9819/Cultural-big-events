# the three plush PHOTOS as a paper-puppet : arms swing on their seams, embroidered pupils slide on the felt
import cv2,numpy as np
P='@ROOT@/work/hangyodon/public/img/'
IM={n:cv2.cvtColor(cv2.imread(P+n+'.png',cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA).astype(np.float32)/255 for n in('pf','pr','pl')}
def el(sh,cx,cy,rx,ry,a=0,s=1.5):
    m=np.zeros(sh,np.float32);cv2.ellipse(m,((cx,cy),(2*rx,2*ry),a),1.,-1,cv2.LINE_AA);return cv2.GaussianBlur(m,(0,0),s)
def poly(sh,p,s=1.5):
    m=np.zeros(sh,np.float32);cv2.fillPoly(m,[np.round(np.array(p,np.float32)*8).astype(np.int32)],1.,cv2.LINE_AA,3);return cv2.GaussianBlur(m,(0,0),s)
# pupil (cx,cy,rx,ry,tilt) , white felt inside the stitched ring (cx,cy,rx,ry)
EY={'pf':[((368,287,46,49,8),(342,288,84,92)),((595,292,44,49,-6),(613,293,70,90))],'pr':[((410,282,39,47,-6),(369,282,80,87))],'pl':[((234,190,45,43,-28),(279,188,92,80))]}
rng=np.random.default_rng(5);BASE={};PUP={}
for n,im in IM.items():
    b=im.copy();sh=im.shape[:2];PUP[n]=[]
    for (px,py,rx,ry,a),(ex,ey,erx,ery) in EY[n]:
        pm=el(sh,px,py,rx,ry,a,1.6);hole=el(sh,px,py,rx+7,ry+7,a,2.);w=np.clip(el(sh,ex,ey,erx-4,ery-4,0,1)-el(sh,px,py,rx+12,ry+12,a,1),0,1)
        f=np.dstack([cv2.GaussianBlur(im[...,i]*w,(0,0),26) for i in range(3)])/np.maximum(cv2.GaussianBlur(w,(0,0),26),1e-4)[...,None]
        g=cv2.GaussianBlur(rng.normal(0,1,sh).astype(np.float32),(0,0),1.4)*.030;b[...,:3]=b[...,:3]*(1-hole[...,None])+(f+g[...,None])*hole[...,None];PUP[n].append(pm)
    BASE[n]=b
_sh=IM['pf'].shape[:2];_red=((IM['pf'][...,0]-IM['pf'][...,1])>.25).astype(np.float32);_red=cv2.GaussianBlur(cv2.dilate(_red,np.ones((5,5))),(0,0),1)
AL=poly(_sh,[(188,522),(199,560),(199,690),(190,745),(80,745),(20,700),(25,580),(100,535),(158,518)]);AR=poly(_sh,[(747,528),(850,560),(890,690),(850,745),(796,722),(797,690),(770,640),(747,612)])
PVL,PVR=(212,572),(728,580);STR=poly(_sh,[(150,495),(186,495),(186,560),(150,560)],1)
def eyes(n,look):
    b=BASE[n].copy();sh=b.shape[:2];lx,ly=look
    for k,((px,py,rx,ry,a),(ex,ey,erx,ery)) in enumerate(EY[n]):
        RX,RY=erx-rx-3,ery-ry-3;hx,hy=(px-ex)/RX,(py-ey)/RY;tx=hx*(1-abs(lx))+lx;ty=hy*(1-abs(ly))+ly;d=max(1,np.hypot(tx,ty));M=np.float32([[1,0,ex+tx/d*RX-px],[0,1,ey+ty/d*RY-py]])
        m=cv2.warpAffine(PUP[n][k],M,sh[::-1]);c=cv2.warpAffine(IM[n][...,:3],M,sh[::-1]);b[...,:3]=b[...,:3]*(1-m[...,None])+c*m[...,None]
    return b
def over(b,t): a=t[...,3:];oa=a+b[...,3:]*(1-a);return np.dstack([np.where(oa>1e-4,(t[...,:3]*a+b[...,:3]*b[...,3:]*(1-a))/np.maximum(oa,1e-4),b[...,:3]),oa])
PAD=230
def sprite(n='pf',look=(0,0),armL=0,armR=0,pad=PAD):
    """armL / armR in degrees, + = raised outwards.  look (0,0)= as photographed."""
    b=eyes(n,look) if look!=(0,0) else IM[n].copy();h,w=b.shape[:2]
    if n!='pf' or (armL==0 and armR==0): return cv2.copyMakeBorder(b,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0)) if pad else b
    body=b.copy();body[...,3]*=1-np.clip(AL*(1-_red*np.clip((np.arange(w)-180)/6,0,1)[None])+AR*(1-_red)+STR,0,1);body=cv2.copyMakeBorder(body,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0))
    out=np.zeros_like(body)
    for m,pv,an,sg in((AL,PVL,armL,1),(AR,PVR,armR,-1)):
        t=b.copy();t[...,3]*=m*(1-_red);t=cv2.copyMakeBorder(t,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0));M=cv2.getRotationMatrix2D((pv[0]+pad,pv[1]+pad),-an*sg,1.0)
        t[...,:3]*=t[...,3:];r=cv2.warpAffine(t,M,(w+2*pad,h+2*pad),flags=cv2.INTER_LINEAR);ra=r[...,3:].clip(0,1);out=over(out,np.dstack([np.where(ra>1e-3,r[...,:3]/np.maximum(ra,1e-3),0).clip(0,1),ra]))
    out=over(out,body)
    return out.astype(np.float32)
def inflate(a,scale=.25,gain=1.0):
    """soft pillow normals from the cut-out's outline (for relighting the photo)"""
    s=cv2.resize(a,None,fx=scale,fy=scale,interpolation=cv2.INTER_AREA);m=(s>.5).astype(np.uint8);d=cv2.distanceTransform(m,cv2.DIST_L2,5);R=max(d.max()*.8,1);z=np.sqrt(np.clip(1-(1-np.clip(d/R,0,1))**2,0,1))*R;z=cv2.GaussianBlur(z,(0,0),5)*gain
    gx,gy=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3)/8,cv2.Sobel(z,cv2.CV_32F,0,1,ksize=3)/8;nrm=np.dstack([-gx,gy,np.ones_like(z)]);nrm/=np.linalg.norm(nrm,axis=2,keepdims=True);return cv2.resize(nrm,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_LINEAR)
if __name__=='__main__':
    o=[]
    for a in(('pf',(-.9,0),110,110),('pf',(0,-.9),145,150),('pf',(.9,.2),45,-15),('pr',(-.9,0),0,0),('pl',(.9,0),0,0)):
        i=sprite(*a);i=cv2.resize(i,None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA);o.append(i[...,:3]*i[...,3:]+np.array([.95,.86,.80])*(1-i[...,3:]))
    cv2.imwrite('@ROOT@/v2/dbg/puppet.jpg',(np.hstack(o)[...,::-1]*255).clip(0,255).astype(np.uint8))

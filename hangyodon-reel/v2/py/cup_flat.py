import cv2,numpy as np
S=np.load('tex/unroll_raw.npy');H,W=S.shape[:2];q=2.5;Z=np.load('tex/regions.npz');body=Z['body'].astype(np.float32)
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s);EL=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);deg=xx/16-90
mint=hx('#a4e0dc');T=dict(mouth='#f29a90',smile='#fff3e6',eyeL='#fff6ec',eyeR='#fff6ec',peyeL='#565257',peyeR='#565257',hair='#6fa9cc',hair2='#4a86b0',fin='#6fa9cc',fin2='#4a86b0')
R=S/np.maximum(body,.02)
def bx(x0,y0,x1,y1,s=5):
    m=np.zeros((H,W),np.float32);m[int(y0*q):int(y1*q),int(x0*q):int(x1*q)]=1;return G(m,s)
pr=np.clip(bx(375,90,650,220)+bx(232,264,475,412)+bx(478,268,705,414)+bx(200,388,740,486)+bx(700,304,842,436),0,1)   # printed picture area
tx=np.clip(bx(200,505,750,602)+bx(334,720,614,786),0,1)
base=np.ones_like(R)*(1+(G(np.random.default_rng(1).normal(0,1,(H,W)).astype(np.float32),1.0)*.012)[...,None])
out=R.copy()
def even(name,mask,sig,ex=None):
    """divide out the slow light changes inside one printed area, keep the photographed detail"""
    global out
    w=cv2.erode(mask,EL(9)).astype(np.float32)
    if ex is not None: w*=(cv2.dilate(ex,EL(9))==0)
    n=np.dstack([G(R[...,i]*w,sig) for i in range(3)]);d=G(w,sig);n2=np.dstack([G(R[...,i]*w,sig*4) for i in range(3)]);d2=G(w,sig*4);t=np.clip(d/.15,0,1)[...,None]
    L=n/np.maximum(d,1e-4)[...,None]*t+n2/np.maximum(d2,1e-5)[...,None]*(1-t);a=G(mask.astype(np.float32),1.6)[...,None]
    fl=R/np.maximum(L,.05);fl=1+(fl-1)*.55                                   # calm the glare streaks
    c=(hx(T[name])/mint)*fl;out=out*(1-a)+c*a
hair=cv2.morphologyEx(Z['hair'],cv2.MORPH_CLOSE,EL(61))
# the two humps meet in a notch : keep the notch open
rgb=np.dstack([G(R[...,i],2.0) for i in range(3)]);blue=(rgb[...,0]/rgb[...,2]<.955).astype(np.uint8);hair=hair&cv2.morphologyEx(blue,cv2.MORPH_CLOSE,EL(41))
c,l,st,_=cv2.connectedComponentsWithStats(hair);hair=(l==1+st[1:,4].argmax()).astype(np.uint8)
hu=cv2.convexHull(cv2.findContours(hair,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0][0]);hm=np.zeros_like(hair);cv2.fillPoly(hm,[hu],1);hair=(hair|(hm&(yy>(150+(xx/q-398)*.10)*q))).astype(np.uint8)
def big(b):
    c,l,st,_=cv2.connectedComponentsWithStats(b);return (l==1+st[1:,4].argmax()).astype(np.uint8)
def dark(zone,m,th):
    med=np.dstack([cv2.medianBlur((np.clip(R[...,i]/2,0,1)*255).astype(np.uint8),151) for i in range(3)]).astype(np.float32)/255*2
    d=(1-rgb/np.maximum(med,.05)).mean(2);b=((d>th)&(cv2.erode(m,EL(13))>0)).astype(np.uint8);b=cv2.morphologyEx(cv2.morphologyEx(b,cv2.MORPH_OPEN,EL(7)),cv2.MORPH_CLOSE,EL(15));c,l,st,_=cv2.connectedComponentsWithStats(b);return np.isin(l,np.argsort(-st[1:,4])[:2]+1).astype(np.uint8)
h2=dark('hair',hair,.055);f2=cv2.morphologyEx(Z['fin2'],cv2.MORPH_CLOSE,EL(9))
rnd=lambda m,s=7:(G(m.astype(np.float32),s)>.5).astype(np.uint8)
even('eyeL',rnd(Z['eyeL']),16,Z['peyeL']);even('eyeR',rnd(Z['eyeR']),16,Z['peyeR']);even('peyeL',rnd(Z['peyeL'],5),14);even('peyeR',rnd(Z['peyeR'],5),14)
mo=big(cv2.morphologyEx(((rgb[...,0]/rgb[...,1]>np.where((xx/q<266)&(yy/q>408),1.18,1.37))&(bx(196,384,740,486,1)>.5)).astype(np.uint8),cv2.MORPH_CLOSE,EL(25)));even('mouth',rnd(mo),12,Z['smile']);even('smile',rnd(Z['smile'],2.5),10);even('hair',rnd(hair,5),16,h2);even('hair2',rnd(h2,3),9);even('fin',rnd(Z['fin'],5),16,f2);even('fin2',rnd(f2,3),9)
# lettering : same shapes, contrast evened (the lens blurred its left end)
x=np.clip(G(R[...,0],1.2)-1.03,0,9)*tx*np.clip((xx/q-212)/8,0,1);pk=G(cv2.dilate(G(x,3),np.ones((61,61))),34);a=np.clip(x/np.maximum(pk,.13)*1.12-.06,0,1);lc=(hx('#fff3e6')/mint)
let=(1-a)[...,None]+a[...,None]*lc
mask=G(np.clip(sum([rnd(Z[n]) for n in('eyeL','eyeR','fin')])+rnd(hair,5)+rnd(mo),0,1).astype(np.float32),5);mask=np.clip(cv2.dilate(mask,EL(9))*1.6,0,1)[...,None]
alb=base*(1-mask)+out*mask;alb=alb*(1-tx[...,None])+let*tx[...,None]
# the far side fin sits in the window glare : use the clear one, mirrored
cx=469.5*q;fx=slice(int(700*q),int(842*q));fy=slice(int(300*q),int(440*q));pat=alb[fy,fx][:,::-1];x1=int(2*cx-842*q);alb[fy,x1:x1+pat.shape[1]]=pat
im=np.clip(alb*mint,0,1);cv2.imwrite('tex/unroll.png',(im[...,::-1]*255+.5).astype(np.uint8));cv2.imwrite('dbg/unroll.jpg',cv2.resize((im[...,::-1]*255).astype(np.uint8),None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA))
np.savez_compressed('tex/reg2.npz',pL=rnd(Z['peyeL'],5),pR=rnd(Z['peyeR'],5),eL=rnd(Z['eyeL']),eR=rnd(Z['eyeR']),mouth=rnd(mo),smile=rnd(Z['smile'],2.5),hair=rnd(hair,5),fin=rnd(Z['fin'],5),let=(a*255).astype(np.uint8))

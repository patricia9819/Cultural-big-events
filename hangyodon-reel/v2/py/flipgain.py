# the cup throws a blue-green light on the resting calendar page; the turning page (plates.py flip) is rendered without it.
# match the first turning frame to the resting page, then let the difference fade out while the page lifts.   run once, from v2/
import cv2,numpy as np,os,shutil
P='plates/';N=P+'flipnew/';os.makedirs(N,exist_ok=True)
for i in range(3,13):
    if not os.path.exists(N+'flip_%02d.png'%i):shutil.copy(P+'flip_%02d.png'%i,N)
rd=lambda p:(lambda i:i.astype(np.float32)/(65535 if i.dtype==np.uint16 else 255))(cv2.imread(p,-1))
k=rd(P+'k_sun.png')[...,:3];H,W=k.shape[:2];f3=rd(N+'flip_03.png');h,w=f3.shape[:2];R=cv2.resize(k[0:int(round(.75*H)),int(round(.45*W)):],(w,h),interpolation=cv2.INTER_AREA)
a=cv2.erode((f3[...,3]>.98).astype(np.float32),np.ones((5,5)));F=f3[...,:3]/np.maximum(f3[...,3:],1e-3)
def nb(x,s):return cv2.GaussianBlur(x*a[...,None],(0,0),s)/np.maximum(cv2.GaussianBlur(a,(0,0),s)[...,None],1e-4)
g=nb(R,9)/np.maximum(nb(F,9),.02);far=nb(R,60)/np.maximum(nb(F,60),.02);m=np.clip(cv2.GaussianBlur(a,(0,0),9)*3-.3,0,1)[...,None];g=np.clip(g*m+far*(1-m),.45,1.4);print('left over',np.abs(F*g-R)[a>0].mean())
for i in range(3,13):
    f=rd(N+'flip_%02d.png'%i);x=min(1,(i-3)/9);wt=1-x*x*(3-2*x);f[...,:3]=np.minimum(f[...,:3]*(1+(g-1)*wt),1);cv2.imwrite(P+'flip_%02d.png'%i,(f.clip(0,1)*65535+.5).astype(np.uint16))

# under-water finish for the 3D dive : depth fog, light shafts, plankton, colour
import sys;sys.path.insert(0,'@ROOT@/v2/py')
import cv2,numpy as np
from exr import read
W,H=1080,1920
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
s2l=lambda x:np.where(x<=.04045,x/12.92,((np.maximum(x,0)+.055)/1.055)**2.4).astype(np.float32)
l2s=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-8)**(1/2.4)-.055).astype(np.float32)
def shoulder(x,k=.72):return np.where(x<k,x,k+(1-k)*(1-np.exp(-(x-k)/(1-k)))).astype(np.float32)
def G(a,s):return cv2.GaussianBlur(a,(0,0),s)
_n={}
def noise1(x,seed):
    r=np.random.default_rng(seed).random(4096).astype(np.float32);i=np.floor(x).astype(int);f=x-i;f=f*f*(3-2*f);return r[i%4096]*(1-f)+r[(i+1)%4096]*f
def rays(w,h,t,ang=.32,seed=0,src=(.38,-.55)):
    """soft light shafts fanning out from above the surface"""
    y,x=np.mgrid[0:h,0:w].astype(np.float32);x=x/w;y=y/h*(h/w);a=np.arctan2(x-src[0],y-src[1]*(h/w));r=np.hypot(x-src[0],y-src[1]*(h/w))
    v=noise1(a*13+t*.10,seed)*.55+noise1(a*29-t*.16+9,seed+1)*.30+noise1(a*61+t*.21+4,seed+2)*.15;v=np.clip((v-.46)/.36,0,1)**1.3;return v*np.clip(1.28-r/2.9,0,1)
def water(depth):
    """top / bottom colour of the sea at a story depth 0 (surface) .. 1 (abyss)"""
    K=[(0,'#9be9ee','#2fb0d4'),(.25,'#62d3e6','#1c8ec6'),(.55,'#2f9fd4','#14549f'),(.8,'#1b5fae','#0c2a66'),(1,'#0c2257','#050b26')]
    for (a,t0,b0),(c,t1,b1) in zip(K[:-1],K[1:]):
        if depth<=c:u=(depth-a)/(c-a);return hx(t0)*(1-u)+hx(t1)*u,hx(b0)*(1-u)+hx(b1)*u
    return hx(K[-1][1]),hx(K[-1][2])
def background(w,h,depth,t,ray=1.):
    top,bot=water(depth);v=np.linspace(0,1,h,dtype=np.float32)[:,None,None];bg=top*(1-v)**1.25+bot*(1-(1-v)**1.25);bg=np.repeat(bg,w,1).astype(np.float32);r=cv2.resize(rays(w//4,h//4,t),(w,h),interpolation=cv2.INTER_CUBIC)[...,None];return bg+r*np.array([.30,.34,.30],np.float32)*ray*(1-depth)
def plankton(im,t,v,seed=3,n=170,op=.5):
    h,w=im.shape[:2];r=np.random.default_rng(seed);L=np.zeros((h,w),np.float32)
    for i in range(n):
        z=.4+r.random()**2*2.2;x=(r.random()*w+18*np.sin(t*1.1+i))%w;y=(r.random()*h*1.2-t*v*300*z*h/1920)%(h*1.2)-h*.1;q=(.7+z*1.1)*w/1080*(1+.3*np.sin(t*5+i));cv2.circle(L,(int(x*8),int(y*8)),int(q*8),float(.35+.4*r.random()),-1,cv2.LINE_AA,3)
    return im+G(L,w/1080*.9)[...,None]*op*np.array([.8,.95,1],np.float32)
def sea(path,t,depth,ray=1.,fog=.16,near=3.2):
    c=read(path);rgba=c['Combined'];h,w=rgba.shape[:2];a=rgba[...,3:].clip(0,1);z=c['Depth'];bg=background(w,h,depth,t,ray);top,bot=water(depth);emi=(c['Emission'].max(2)>.004).astype(np.float32)
    col=l2s(shoulder(rgba[...,:3]/np.maximum(a,1e-3)*.92));f=1-np.exp(-np.clip(z-near,0,30)*fog);f=np.where(z>1e6,0,f)[...,None];fc=(bg*.75+(top+bot)*.125);col=col*(1-f)+fc*f
    im=bg*(1-a)+col*a;r=cv2.resize(rays(w//4,h//4,t,seed=5),(w,h))[...,None];im=im+r*.10*ray*(1-depth);im=plankton(im,t,1.);return im
def show(p,im):cv2.imwrite(p,(im[...,::-1].clip(0,1)*255+.5).astype(np.uint8))
if __name__=='__main__':
    B='@ROOT@/v2/dbg/';o=[sea(B+f'dv_{b:05.2f}.exr',b*.4667,.10+.02*b) for b in map(float,sys.argv[1].split(','))];show(B+'dv.jpg',np.hstack(o))

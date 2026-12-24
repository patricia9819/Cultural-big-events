# the real desk.  the owner's own photograph, only the pupils (and the plug, a little) are moved.  global beats 112..128
import sys,os,math;sys.path.insert(0,'@ROOT@/v2/py')
import cv2,numpy as np;cv2.setNumThreads(1)
import anim as A,hero2d as h2,fast as F,flood_comp as FL,office_comp as O
from hero2d import M,Tr,Ro,Sc,place,pm
R='@ROOT@/v2/';W,H=1080,1920;YY,XX=np.mgrid[0:H,0:W].astype(np.float32);SPB=A.SPB;hx=O.hx;U=.7986
def G(a,s):return cv2.GaussianBlur(a,(0,0),s)
_c={}
def photo():
    if 'p' not in _c:_c['p']=cv2.imread('@ROOT@/work/hangyodon/public/img/plate.jpg')[...,::-1].astype(np.float32)/255
    return _c['p']
EYES=[((606,1170,56,70,-12.6),(620,1179,19),(28,42),'#5d5652'),((769,1183,71,69,0),(742,1191,23),(42,40),'#4a413d')]
def pupils(im,look):
    """the printed pupils, moved inside the printed eyes"""
    lx,ly=look;S_=4;x0,y0,x1,y1=350,1180,620,1345;h,w=(y1-y0),(x1-x0);o=im[y0:y1,x0:x1].copy();p=lambda u,v:(((u*U-71)-x0)*S_,((v*U+323)-y0)*S_)
    for (ex,ey,rx,ry,an),(px,py,r),(ax,ay),c in EYES:
        e=np.zeros((h*S_,w*S_),np.uint8);q=np.zeros_like(e);cv2.ellipse(e,(p(ex,ey),(2*rx*U*S_,2*ry*U*S_),an),255,-1,cv2.LINE_AA);hx_,hy_=(px-ex)/ax,(py-ey)/ay;tx=hx_*(1-abs(lx))+lx;ty=hy_*(1-abs(ly))+ly;d=max(1,math.hypot(tx,ty));cv2.ellipse(q,(p(ex+tx/d*ax,ey+ty/d*ay),(2*r*U*S_*1.04,2*r*1.12*U*S_*1.04),an*.5),255,-1,cv2.LINE_AA);m=cv2.resize(np.minimum(e,q),(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255;m=G(m,.9)[...,None];gl=np.clip((o-np.array([.86,.80,.76]))*1.2,0,1)          # keep the shine of the steel
        o=o*(1-m)+(hx(c)*(1+.10*(1-(np.mgrid[0:h,0:w][0]/h)))[...,None]+gl*.5)*m
    im=im.copy();im[y0:y1,x0:x1]=o;return im.astype(np.float32)
def nod(im,a,sy=1.):
    """the plug bends a little : only the blurred wall moves with it"""
    if abs(a)<.02 and abs(sy-1)<.002:return im
    x0,y0,x1,y1=330,400,800,836;X,Y=XX[y0:y1,x0:x1],YY[y0:y1,x0:x1];cx,cy=543.,818.;w=np.clip(1-np.hypot((X-568)/220,(Y-650)/205),0,1);w=np.clip(w*2.6,0,1);w=w*w*(3-2*w)*np.clip((cy-Y)/60,0,1);t=np.radians(a)*w;dx,dy=X-cx,(Y-cy)/(1+(sy-1)*w);sx_,sy_=cx+dx*np.cos(t)+dy*np.sin(t),cy-dx*np.sin(t)+dy*np.cos(t);o=im.copy();o[y0:y1,x0:x1]=cv2.remap(im,sx_.astype(np.float32),sy_.astype(np.float32),cv2.INTER_CUBIC);return o
# ---------------------------------------------------------------- the friend
def looks(b):
    c=A.hold(b,[(111,(0.,0.)),(113.5,(-.95,.05)),(114.5,(0.,0.)),(116.0,(-.75,-.75)),(117.0,(-.40,-.9)),(117.5,(0.,-.95)),(118.0,(.40,-.9)),(119.0,(.75,-.75)),(120.0,(0.,0.)),(121.0,(-.95,.0)),(122.0,(0.,0.)),(122.75,(0.,-.95)),(123.3,(-.55,-.85)),(124.2,(-.95,-.40)),(125.62,(0.,0.)),(127.2,(-.35,-.95))],.11)
    p=A.hold(b,[(111,(0.,0.)),(113.0,(.9,.0)),(114.0,(0.,0.)),(116.1,(-.3,-.9)),(117.1,(.0,-.9)),(118.1,(.35,-.9)),(119.1,(.7,-.75)),(120.0,(0.,0.)),(121.0,(.9,.0)),(122.0,(0.,0.)),(122.9,(.7,-.75)),(123.6,(.35,-.9)),(124.4,(.12,-.95)),(125.70,(0.,0.))],.11);return c,p
def friend(b,look):
    d=A.hero(0.);r=sum(A.ringS((b-q)*SPB,3.6,7)*k for q,k in((112.,.5),(121.,1.),(122.,1.2),(125.5,.8)) if b>q);up=A.clamp((b-121.)*9)*A.clamp((121.55-b)*7)+A.clamp((b-122.)*9)*A.clamp((122.62-b)*7);t=b*SPB
    d.update(x=0,z=0,tilt=0,sx=1,sy=1,strawOn=0,hatOn=False,pose='pf',plook=look,ps=.86,px=-.424+.075,pz=-1.044+.02,ptilt=1.2*math.sin(t*1.7)+3*r,psx=1+.045*r,psy=1-.06*r+.006*math.sin(t*2.6),armL=26+5*math.sin(t*2)+84*up,armR=22+5*math.sin(t*2+1)+84*up);cv=np.zeros((H,W,4),np.float32)
    for n,fn in h2.plan(d,1.,(540.7,1655-478*U),U/h2.UP):
        if n=='plush':i,m=fn();place(cv,i,m)
    return cv
def grade(cv):
    """bring the cut-out into the light of the photo : softer, warmer, screen glow from the left"""
    a=cv[...,3:];c=cv[...,:3]/np.maximum(a,1e-3);c=.045+c*.90;c=c*np.array([1.03,.985,.955],np.float32);sh=np.clip((XX-90)/330,0,1);c=c*(1.05-.17*sh)[...,None];v=np.clip((YY-1420)/260,0,1);c=c*(1-.16*v)[...,None];cv=np.dstack([np.clip(c,0,1)*a,a]).astype(np.float32);return cv2.GaussianBlur(cv,(0,0),.75)
# ---------------------------------------------------------------- what he is thinking
def sea(b):
    k=int(round((b-121.6)*28*1.0))+30;p=R+'seq/dive/%04d.jpg'%max(0,k);return cv2.imread(p)[...,::-1].astype(np.float32)/255
def bubble(im,cx,cy,r,b,wob):
    """a soap bubble with the whole sea in it"""
    if r<2:return im
    R_=int(r*1.12)+3;x0,y0,x1,y1=max(0,int(cx-R_)),max(0,int(cy-R_)),min(W,int(cx+R_)),min(H,int(cy+R_));X,Y=(XX[y0:y1,x0:x1]-cx)/r,(YY[y0:y1,x0:x1]-cy)/r;an=np.arctan2(Y,X);q=np.hypot(X,Y)/(1+wob*np.sin(2*an+b*5)+.35*wob*np.sin(3*an-b*7));a=np.clip((1-q)*r+.5,0,1);q=np.clip(q,0,1);z=np.sqrt(1-q*q);bg=im[y0:y1,x0:x1]
    f=(.62+.38*q**2.2);S_=690*f;s=sea(b);sx_,sy_=540+X*S_,900+Y*S_;sc_=cv2.remap(cv2.GaussianBlur(s,(0,0),max(.4,620/r*.42)),sx_.astype(np.float32),sy_.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    k=np.clip((r-26)/70,0,1);inn=np.clip((1-q)*3.4,0,1)**.8*.94*k;rf=cv2.remap(im,(cx-X*r*1.5).astype(np.float32).clip(0,W-1),(cy-Y*r*1.5).astype(np.float32).clip(0,H-1),cv2.INTER_LINEAR);c=bg*(1-inn[...,None])+sc_*inn[...,None]
    ph=q**3*7+Y*1.6+.5*np.sin(X*3+b*2.1)+b*.9;ir=np.dstack([.62+.38*np.cos(ph),.70+.30*np.cos(ph+2.1),.78+.22*np.cos(ph+4.0)]);rim=(q**7*.62+np.exp(-((q-.975)/.022)**2)*.45)[...,None];c=c*(1-rim*.55)+ir*rim*.95+rf*(q**4)[...,None]*.10
    # two window reflections, bent round the sphere
    def win(x,y,w,h,k):
        t=math.atan2(y,x);u=X*math.cos(t)+Y*math.sin(t)-math.hypot(x,y);v=np.arctan2(Y,X)-t;v=(v+np.pi)%(2*np.pi)-np.pi;m=np.clip((h-np.abs(u))*30,0,1)*np.clip((w-np.abs(v))*18,0,1)*np.clip(np.abs(u)*46-.30,0,1)*np.clip(np.abs(v)*34-.30,0,1);return m*k*np.clip(.75-u*2.2,.2,1.2)
    hl=win(-.52,-.56,.27,.115,.62)+win(.53,.57,.17,.06,.30)+.55*np.exp(-(((X+.74)/.035)**2+((Y+.10)/.075)**2));c=c+hl[...,None]*np.array([1.,1.,.98]);o=im.copy();o[y0:y1,x0:x1]=bg*(1-a[...,None])+c.clip(0,1.1)*a[...,None];return o.astype(np.float32)
MOUTH=(503.,592.);BPOP=125.5
def bstate(b):
    """centre, radius, wobble"""
    g=A.ease((b-122.2)/1.15);r=118*g+58*A.ease((b-123.3)/1.9);e=A.ease((b-123.25)/2.1);x,y=MOUTH[0]-r*.93,MOUTH[1]+r*.10+10*g;x=x*(1-e)+232*e;y=y*(1-e)+770*e;d=b-123.35;wob=.016+(.055*math.exp(-d*2.6)*math.cos(d*13) if d>0 else 0);return x+6*math.sin(b*2.3)*e,y+9*math.sin(b*1.7)*e,r,wob
def burst(im,b):
    u=(b-BPOP)*SPB
    if not 0<=u<.5:return im
    x,y,r,_=bstate(BPOP);m=np.zeros((H//2,W//2),np.uint8)
    for i in range(54):
        q=np.random.default_rng(i+880);an=q.random()*6.283;sp=q.uniform(160,620);k=1-math.exp(-u*7);px,py=x+math.cos(an)*(r+sp*k*.55),y+math.sin(an)*(r+sp*k*.55)+900*u*u;rr=q.uniform(2.5,8)*A.clamp(1-u/.5);cv2.circle(m,(int(px*8),int(py*8)),max(1,int(rr*8)),255,-1,cv2.LINE_AA,4)
    im=FL.watery(im,m.astype(np.float32)/255,th=.18,tint='#dff8ff',k=.5);q=np.hypot(XX-x,YY-y);an=np.arctan2(YY-y,XX-x);rg=np.exp(-((q-r-420*A.eo(u/.3,2)*.45-9*np.sin(an*5+1)*u*8)/(4+20*u))**2)*A.clamp(1-u/.17)*np.clip(.55+.45*np.sin(an*3+2)+.35*np.sin(an*7),0,1);return im+(rg*.55)[...,None]
TXT=[('乖',116.,-1.),('乖',117.,1.),('上',117.5,-1.),('班',118.,1.),('吧',119.,-1.)]          # shave and a haircut ; the two hops at 121 and 122 are the two bits
def words(im,b):
    if b<116:return im
    cv=np.zeros((H,W,4),np.float32);n0=196
    for i,(ch,t,sg) in enumerate(TXT):
        if b<t:continue
        u=(b-t)*SPB;s=A.back(u/.13,2.6) if u<.13 else 1+.05*A.ringS(u-.13,4.6,8);g=FL.balloon(ch,n0);n=g.shape[0];x=540+(i-2)*184;y=372+(10 if i%2 else -8);ro=sg*3.2+7*sg*A.ringS(u,3.4,6)
        for q,k in((121.,.5),(122.,.7),(BPOP,1.)):
            if b>q:v=A.ringS((b-q)*SPB-.018*abs(i-1),3.8,6);y-=22*k*v;ro+=5*k*v*sg
        # the bubble's little push
        place(cv,g,M(Tr(x,y),Ro(ro),Sc(max(.02,s)),Tr(-n/2,-n/2)))
    sh=cv2.warpAffine(cv[...,3],np.float32([[1,0,9],[0,1,20]]),(W,H));im=im*(1-(G(sh,15)*.42)[...,None]);return im*(1-cv[...,3:])+cv[...,:3]
def frame(f):
    b=f/28.;cl,pl=looks(b);im=pupils(photo(),cl);a=2.2*A.ringS((b-112)*SPB,3.2,5) if b>112 else 0
    if 121.9<b<123.6:a+=-3.4*A.ease((b-122.0)/1.1)*(1-A.ease((b-123.28)/.05))
    if b>123.3:a+=5.5*A.ring((b-123.3)*SPB,3.4,5.5)*(1 if b>123.33 else 0)
    im=nod(im,a);cv=grade(friend(b,pl))
    # contact shadow, and a little dimming where the friend stands in front of the shelf
    m=np.zeros((H,W),np.float32);cv2.ellipse(m,((206.,1643.),(316.,50.),0),1.,-1,cv2.LINE_AA);m2=np.zeros((H,W),np.float32);cv2.ellipse(m2,((204.,1632.),(236.,30.),0),1.,-1,cv2.LINE_AA);im=im*(1-(G(m,20)*.50)[...,None])*(1-(G(m2,8)*.62)[...,None]);s=cv2.warpAffine(cv[...,3],np.float32([[1,0,16],[0,1,10]]),(W,H));im=im*(1-(G(s,26)*.26)[...,None]);im=im*(1-cv[...,3:])+cv[...,:3]
    if 122.2<b<BPOP:x,y,r,w=bstate(b);im=bubble(im,x,y,r,b,w)
    if b>126.85:                                                               # and one more, tiny
        u=(b-126.85)*SPB;r=19*A.eo(u/.22,2);k=max(0,u-.24);im=bubble(im,MOUTH[0]-r*.9+16*math.sin(k*9)-30*k,MOUTH[1]+4-190*k-60*k*k,r,b,.03)
    im=burst(im,b);im=words(im,b);z=1+.034*A.ease((b-112)/16.)
    im=cv2.warpAffine(im.astype(np.float32),np.float32([[z,0,540*(1-z)],[0,z,1180*(1-z)]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    if b<112.45:im=im+(1-im)*.85*math.exp(-(b-112)*SPB/.045)
    n=np.random.default_rng(f).normal(0,.0065,(H//2,W//2)).astype(np.float32);return (im+cv2.resize(n,(W,H))[...,None]).clip(0,1)

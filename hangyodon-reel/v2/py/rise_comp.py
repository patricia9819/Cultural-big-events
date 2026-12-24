# act four : straight up through every style, out of the sea, slow motion, and down again.  global beats 84..100
import sys,os,math;sys.path.insert(0,'@ROOT@/v2/py')
import seqs;import cv2,numpy as np;cv2.setNumThreads(1)
import anim as A,hero2d as h2,fast as F,seacomp as sc,scene as S,dive_comp as dc,flood_comp as FL,office_comp as O
from hero2d import M,Tr,Ro,Sc,place,pm
from exr import read
from leap_time import tau
from scene import mix,W,H
R='@ROOT@/v2/';YY,XX=np.mgrid[0:H,0:W].astype(np.float32);hx=sc.hx;PX=495.75;SPB=A.SPB;OCTO=O.OCTO
def G(a,s):return cv2.GaussianBlur(a,(0,0),s)
# ------------------------------------------------------------------ straight up
SEG=[('glass',84,34.7,32.7),('pen',85,31.0,28.5),('knit',86,27.1,24.6),('pop',87,23.1,20.5),('brick',88,19.5,16.7),('pixel',89,15.2,12.6),('paper',90,11.1,8.6),('real',91,6.6,-1.2)]
def rocket(g):
    """upside down, water jet out of the lid, the friend holds on to the base"""
    d=A.hero(0.);t=g*SPB;k=1-A.clamp((g-84)/.6);d['x']=.055*math.sin(g*2.1)+.010*math.sin(g*61);d['z']=.20+.05*math.sin(g*1.7)+.012*math.sin(g*77)-1.7*k*k;d['tilt']=180+4.5*math.sin(g*2.6);sp=0
    for q in(85.6,88.6):sp+=360*A.io((g-q)/.8,2.)
    d['rot']=14+sp;d['look']=A.hold(g,[(84,(0.,0.)),(85.2,(0.,.9)),(86.5,(0.,0.)),(87.2,(-.8,.2)),(88.2,(.8,.2)),(89.6,(0.,0.)),(90.6,(0.,.9)),(91.4,(0.,0.))],.12);d['sx'],d['sy']=.965,1.045;d['pose']='pf';d['px']=.0;d['pz']=-1.044;d['ptilt']=180-4.5*math.sin(g*2.6-.6)+3*math.sin(g*9);d['armL']=96+26*math.sin(g*19);d['armR']=92+26*math.sin(g*19+1.4);d['plook']=A.hold(g,[(84,(0.,-.9)),(86,(.6,-.6)),(87.5,(0.,0.)),(89,(-.6,-.7)),(90.5,(0.,-.9)),(91.4,(0.,0.))],.12);d['hat']=-7+8*math.sin(g*11);d['strawOn']=0;return d
def plume(g,d,n0=0):
    """bubble trail as discs (x,y,r), screen px"""
    t=g*SPB;o=[]
    for i in range(int((t-.62)*95),int(t*95)+1):
        r=np.random.default_rng(i+4000);t0=i/95+r.random()*.01;a=t-t0
        if a<0 or a>.62:continue
        q=rocket(t0/SPB);x0,y0=540+q['x']*PX,960-(q['z']-.28)*PX+566*h2.UP;x=x0+r.normal(0,1)*(26+300*a)+10*math.sin(a*16+i);y=y0+(620+1500*r.random())*a+30;o.append((x,y,r.uniform(12,40)*(.65+1.3*a)))
    return o
def inject(s,L):
    """the trail joins the drawing data, so that every style draws it its own way"""
    lb=np.zeros((H,W),np.int32);ri=np.zeros((H,W),np.uint8)
    for i,(x,y,r) in enumerate(L):
        c=(int(x*8),int(y*8));cv2.circle(lb,c,int(r*8),70000+(i%90)*10,-1,cv2.LINE_8,3);cv2.circle(lb,(int((x-r*.12)*8),int((y-r*.12)*8)),int(r*.66*8),70001+(i%90)*10,-1,cv2.LINE_8,3)
    m=(lb>0)&(s.hl==0)&~s.front
    if not m.any():return s
    inn=(lb%10)==1;s.cr=s.cr|m;s.lab_=np.where(m,lb,s.lab_);s.oid=np.where(m,900+(lb//10)%90,s.oid);s.mid=np.where(m,lb%10,s.mid);s.rgb=np.where(m[...,None],np.where(inn[...,None],hx('#e9fbff'),hx('#8fdcec')),s.rgb).astype(np.float32);s.tone=np.where(m,1.,s.tone).astype(np.float32);s.z=np.where(m,5.,s.z);s.n=np.where(m[...,None],np.float32([0,-1,0]),s.n)
    s.front=s.cr&(s.z<3.98);h=(s.hl!=0)&~s.front;s.h=h;s.lab=np.where(h,s.hl,s.lab_);s.labe=np.where(h,s.he,s.lab_);s.col=np.where(h[...,None],s.hc,s.rgb);s.light=np.where(h,s.ht,s.tone);s.obj=s.cr|h;return s
def layer(k,g):
    n,g0,b0,b1=SEG[k];b=b0+(b1-b0)*(g-g0);d=rocket(g);L=plume(g,d)
    if n=='real':return realup(b,g,d,L)
    j=int(np.clip(round((b+2)*28),252,1079));s=S.Scene(R+'seq/aov/%04d.exr'%j,b,d);return dc.FN[n](inject(s,L))
def realup(b,g,d,L):
    """the photographic sea, rushing down past them"""
    t=g*SPB;b=max(-2.,b);p,z=dc.inter(int(np.clip(round((b+2)*28),0,300)));k=A.clamp((g-91)/1.);bg=sc.background(W,H,.16*(1-k)+.0,t)*(1+.10*k);bg=np.roll(bg,0,0);sf=np.clip(1-(YY+260-1500*A.ei(k,1.6)*0)/ (900+900*k),0,1)**1.5;n=dc.caustic(270,480,t*2.,1.3);n=cv2.resize(n,(W,H));bg=bg+(sf*(.20+.9*k)*(.5+.6*n))[...,None]*np.array([.75,.95,.92],np.float32)
    a=p[...,3:].clip(0,1);im=bg*(1-a)+p[...,:3];cv=bubcv(L);im=im*(1-cv[...,3:])+cv[...,:3];q=h2.stack(d);ca=cv2.resize(dc.caustic(270,480,t*1.7,1.9),(W,H))[...,None];im=im*(1-q[...,3:])+q[...,:3]*(1.02+.28*ca);r=cv2.resize(sc.rays(W//4,H//4,t*2,seed=5),(W,H))[...,None];im=im+r*.14;return im
def bubcv(L):
    cv=np.zeros((H,W,4),np.float32)
    for x,y,r in L:place(cv,FL._BS,M(Tr(x,y),Sc(r/46.),Tr(-48,-48)),'bub',.95)
    return cv
def strata(g):
    k=min(7,int(g-84));im=layer(k,g);D_=.17
    nb=None
    if k<7 and g-(85+k)>-D_:nb=(im,layer(k+1,g),g-(85+k))
    elif k>0 and g-(84+k)<D_:nb=(layer(k-1,g),im,g-(84+k))
    if nb:
        lo,up,u=nb;u=(u+D_)/(2*D_);yb=-140+(H+300)*u;e=yb+34*np.sin(XX*.0125+g*9)+16*np.sin(XX*.031-g*14)+7*np.sin(XX*.07+g*23)-YY;m=np.clip(e+.5,0,1);im=mix(lo*(1-(np.exp(-np.clip(-e,0,None)/46)*.34*(e<0))[...,None]),up,m);w=np.clip(1-np.abs(e-7)/9.,0,1)*1.;w=np.clip(w*2,0,1);im=mix(im,np.array([1.,1.,.98],np.float32),w);w2=np.clip(1-np.abs(e-30)/3.2,0,1);im=mix(im,np.array([1.,1.,.98],np.float32),np.clip(w2*2,0,1)*.8)
    v=1-.14*np.clip(np.hypot((XX-540)/900,(YY-960)/1400)-.55,0,1);return im*v[...,None]
# ------------------------------------------------------------------ the open air
YH=1250.;FC=1983.;CH=1.03;D0=4.;SUN=(250.,330.);CON=(540.,YH+CH*FC/D0)
def puff(w,h,seed,n=13):
    """a clay-soft cloud : union of balls, lit from the upper left"""
    r=np.random.default_rng(seed);y,x=np.mgrid[0:h,0:w].astype(np.float32);z=np.full((h,w),-1.,np.float32);nx=np.zeros_like(z);ny=np.zeros_like(z)
    for i in range(n):
        u=(i+.5)/n;rr=h*(.19+.23*math.sin(math.pi*u))*r.uniform(.85,1.15);cx=w*(.14+.72*u)+r.normal(0,w*.02);cy=h*(.70-.30*math.sin(math.pi*u)*r.uniform(.55,1.15));q=rr*rr-(x-cx)**2-(y-cy)**2;s_=np.sqrt(np.clip(q,0,None));m=(q>0)&(s_>z);z[m]=s_[m];nx[m]=((x-cx)/rr)[m];ny[m]=((y-cy)/rr)[m]
    a=(z>0).astype(np.float32);a*=np.clip((h*.80-y)/(h*.05)+.5,0,1);a=G(a,h*.012);sm=lambda q:G(q,h*.022);nx,ny=sm(nx),sm(ny);l=np.clip(.62-.42*nx*.8-.50*ny,0,1);c=hx('#b9cdf0')*(1-l[...,None])+hx('#fffdf8')*l[...,None];c=c+np.clip(ny-.35,0,1)[...,None]*np.array([.10,.02,.0],np.float32);return np.dstack([c.clip(0,1)*a[...,None],a]).astype(np.float32)
_sk={}
def sky(oy=0.,cl=1.,t=0.):
    """tall sky; oy px of downward camera travel"""
    if 'c' not in _sk:
        o=[];r=np.random.default_rng(8)
        for i,(x,y,w,sp) in enumerate(((150,1010,620,5),(840,1080,760,6),(470,1150,900,4),(930,640,520,11),(70,560,430,12),(760,250,360,16),(1010,900,360,8),(300,880,300,7))):o.append((x,y,sp,puff(int(w),int(w*.52),20+i,9+int(w/110))))
        _sk['c']=o
    v=np.clip((YY+oy)/YH,0,1.2);K_=[(0,'#3f9be6'),(.45,'#7cc6f2'),(.80,'#c6ebf4'),(1.,'#fff0d8'),(1.2,'#fff0d8')];im=np.dstack([np.interp(v[:,0],[k for k,_ in K_],[hx(c)[i] for _,c in K_]) for i in range(3)]).reshape(H,1,3).astype(np.float32);im=np.repeat(im,W,1);r=np.hypot(XX-SUN[0],YY+oy-SUN[1]);im=im+(np.exp(-(r/520)**2)*.30+np.exp(-(r/170)**2)*.50+np.clip(92-r,0,1))[...,None]*np.array([1.,.93,.74],np.float32)
    # faint rainbow in the spray
    q=(np.hypot(XX-600,(YY+oy-1420))-760)/86;al=np.exp(-np.clip(np.abs(q-.5)-.42,0,None)**2*40)*.20*cl;hu=np.dstack([np.clip(1.5-np.abs(q*3.2-c),0,1) for c in(3.0,1.9,.55)]);im=im*(1-al[...,None])+(hu*.55+.55)*al[...,None]
    if cl>0:
        for x,y,sp,c in _sk['c']:place(im4(im),c,M(Tr(x-c.shape[1]/2+t*sp,y-oy-c.shape[0]*.5)),None,cl) if 0 else paste(im,c,x-c.shape[1]/2+t*sp,y-oy-c.shape[0]*.5,cl)
    return im
def paste(im,c,x,y,al=1.):
    h,w=c.shape[:2];x0,y0=int(math.floor(x)),int(math.floor(y));fx,fy=x-x0,y-y0;t=cv2.warpAffine(c,np.float32([[1,0,fx],[0,1,fy]]),(w+1,h+1));a0,b0,a1,b1=max(0,y0),max(0,x0),min(H,y0+h+1),min(W,x0+w+1)
    if a1<=a0 or b1<=b0:return
    q=t[a0-y0:a1-y0,b0-x0:b1-x0]*al;im[a0:a1,b0:b1]=im[a0:a1,b0:b1]*(1-q[...,3:])+q[...,:3]
def ocean(im,g,ts):
    """the sea seen from just above it : mirror of the sky, glitter, foam where they came out"""
    t=ts*1.0+g*.10;d=np.clip(YY-YH,.6,None);dist=CH*FC/d;wx=(XX-540)/FC*dist;rp=FL.ripple(t*1.4);lo=np.clip(1.5/dist*3.2,.12,1.);gr=FL.wrap(rp,wx*.34+.02*t,dist*.34-.05*t)*.9+FL.wrap(rp,wx*1.05-.05*t,dist*1.05)*.55;gr=gr*lo[...,None];up=np.clip(YH-(YY-YH)*.62+gr[...,1]*230-10,0,YH-3);xs=np.clip(XX+gr[...,0]*120,0,W-1);rf=cv2.remap(im,xs.astype(np.float32),up.astype(np.float32),cv2.INTER_LINEAR);cs=np.clip(CH/np.hypot(CH,dist)+gr[...,1]*.16,.02,1);fr=(.04+.96*(1-cs)**5)[...,None];q=np.clip((YY-YH)/(H-YH),0,1)[...,None];body=hx('#2fb7cf')*(1-q)+hx('#0f7fb4')*q;body=body*(1+.22*gr[...,1:2]);o=body*(1-fr)+rf*fr*.98
    gx=np.exp(-((XX-SUN[0]-60)/(60+(YY-YH)*.42))**2);sp=np.clip((gr[...,1]*.9+gr[...,0]*.35-.10)*3.,0,1)**1.6;o=o+(gx*sp*1.1)[...,None]*np.array([1.,.95,.80],np.float32);o=o+(np.clip(gr[...,1]-.34,0,1)*1.4*lo)[...,None]*np.array([.9,1.,1.],np.float32)
    # foam ring
    if ts>0:
        rr=np.hypot(wx,(dist-D0)*1.);R_=.25+1.35*A.eo(ts/1.6,2);n=FL.wrap(_fo(),wx*.55+.01*t,dist*.55);fo=np.clip(np.exp(-((rr-R_)/(.16+.18*ts))**2)*1.25+np.exp(-(rr/(.42+.3*ts))**2)*max(0,1.25-ts*.75)-.55*n-.10,0,1);fo=np.clip(fo*2.2,0,1);o=o*(1-fo[...,None])+np.array([.97,1.,1.],np.float32)*fo[...,None]
    m=np.clip(YY-YH+.5,0,1)[...,None];hz=np.exp(-((YY-YH)/26)**2)[...,None]*.45;r=im*(1-m)+o*m;return r*(1-hz)+hx('#fff3dc')*hz
def _fo():
    if 'fo' not in _sk:
        r=np.random.default_rng(3);n=np.zeros((256,256),np.float32)
        for s_,a in((3,.35),(7,.4),(16,.45)):q=np.tile(r.normal(0,1,(256,256)).astype(np.float32),(3,3));q=cv2.GaussianBlur(q,(0,0),s_)[256:512,256:512];n+=a*q/q.std()
        _sk['fo']=np.clip(.5+n*.42,0,1)
    return _sk['fo']
GR=2800.
class Crown:
    def __init__(s,n=1150,seed=2):
        r=np.random.default_rng(seed);a=r.random(n)*2*np.pi;ring=r.random(n)<.62;s.vx=np.where(ring,np.cos(a)*r.uniform(300,560,n),r.normal(0,120,n));s.vy=np.where(ring,r.uniform(760,1720,n),r.uniform(900,2500,n));s.dz=np.where(ring,np.sin(a),0)*.0;s.t0=np.where(ring,r.random(n)*.10,r.random(n)*.34);s.x0=np.where(ring,np.cos(a)*120,r.normal(0,46,n));s.y0=np.where(ring,np.sin(a)*34,0);s.r=r.uniform(7,26,n)*np.where(ring,1.,1.25);s.fr=np.where(ring,np.sin(a)>0,r.random(n)>.5)
    def field(s,ts,front,h=.010):
        m=np.zeros((H//2,W//2),np.uint8);a=ts-s.t0;ok=(a>0)&(s.fr==front)
        for i in np.nonzero(ok)[0]:
            q=a[i];x=CON[0]+s.x0[i]+s.vx[i]*q;y=CON[1]+s.y0[i]-s.vy[i]*q+.5*GR*q*q
            if y>CON[1]+s.y0[i]+18:continue
            q1=max(0,q-h);x1=CON[0]+s.x0[i]+s.vx[i]*q1;y1=CON[1]+s.y0[i]-s.vy[i]*q1+.5*GR*q1*q1;rr=s.r[i]*(1-.42*A.clamp(q/1.2));cv2.line(m,(int(x*8),int(y*8)),(int(x1*8),int(y1*8)),255,max(1,int(rr)),cv2.LINE_AA,4)
        return m.astype(np.float32)/255
CR=Crown();_CA={}
def up(ts,v,y0=0.,t0=0.):q=ts-t0;return CON[1]+y0-v*q+.5*GR*q*q
def drops(im,ts,seed,n,sz,al=1.,mask=None):
    """bright droplets with a tiny highlight, some of them out of focus close to the lens"""
    r=np.random.default_rng(seed);L=np.zeros((H,W),np.float32);S_=np.zeros((H,W),np.float32)
    for i in range(n):
        vx,vy,t0=r.normal(0,330),r.uniform(900,2650),r.random()*.25;q=ts-t0;rr=r.uniform(*sz)
        if q<=0:continue
        x,y=CON[0]+r.normal(0,120)+vx*q,CON[1]-vy*q+.5*GR*q*q
        if not(-20<x<W+20 and -20<y<CON[1]+80):continue
        cv2.circle(L,(int(x*8),int(y*8)),int(rr*8),.55,-1,cv2.LINE_AA,3);cv2.circle(S_,(int((x-rr*.3)*8),int((y-rr*.35)*8)),max(4,int(rr*.38*8)),1.,-1,cv2.LINE_AA,3)
    if mask is not None:L=L*mask;S_=S_*mask
    im=im*(1-L[...,None]*.45*al)+L[...,None]*.45*al*np.array([.86,.98,1.],np.float32);return im+(G(S_,.8)*.9*al)[...,None]
def air(g):
    ts=tau(g);t=g*SPB;sh=O.shake(g,[(92.0,2.2)],15);O.setup(1.);zoom=1+.07*A.ease((g-92.5)/5.5)
    im=sky(0,1.,(g-92)*1.);im=ocean(im,g,ts)
    # water column behind
    im=FL.watery(im,CR.field(ts,False),tint='#8fe3f0',k=.8,flow=t*.35)
    # the desk animals
    k=(g-92)*14
    q=seqs.full(k,'leap')
    fa=None
    if q is not None:p,z=q;fa=(z<3.7)[...,None]*p[...,3:];a=p[...,3:].clip(0,1);im=im*(1-a+fa)+(p[...,:3]*(1-(z<3.7)[...,None]))
    im=drops(im,ts,41,170,(1.6,5.5))
    im=stars(im,g,ts)
    # the spray leaves the faces free as soon as time slows down
    ca=G(_CA['a'],5)*A.ease((g-92.75)/.5);im=FL.watery(im,CR.field(ts,True)*(1-cv2.resize(ca,(W//2,H//2),interpolation=cv2.INTER_AREA)),tint='#9beaf4',k=.7,flow=t*.35);im=drops(im,ts,42,90,(3,10),1.,1-.8*ca)
    if fa is not None:im=im*(1-fa)+p[...,:3]*(z<3.7)[...,None]
    if g<92.55:                                                                # the burst itself
        w=A.clamp((92.55-g)/.55);r=np.hypot((XX-540)/1.1,(YY-CON[1]+140)/1.5);im=im+(np.exp(-(r/(330+900*(1-w)))**2)*1.25*w**1.5)[...,None]
    Z_=cv2.warpAffine(im,np.float32([[zoom,0,540*(1-zoom)+sh[0]],[0,zoom,880*(1-zoom)+sh[1]]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101);return Z_
def sunlit(c,amt=.16):
    """a little sun on the cut-outs : warm light from the upper left edge"""
    a=c[...,3];e=np.clip(a-FL_sh(a,9,12),0,1);e=G(e,3.5)*a;o=c.copy();o[...,:3]=np.clip(c[...,:3]*1.05+(e*amt*2.4)[...,None]*np.array([1.,.93,.72],np.float32),0,1.15);return o
def FL_sh(a,dx,dy):return cv2.warpAffine(a,np.float32([[1,0,dx],[0,1,dy]]),(W,H))
def stars(im,g,ts,fall=False):
    """cup, friend and octopus plug, each on its own arc"""
    j=A.ease((g-96.9)/1.2);cy=max(720.,up(ts,2330,60)) if ts<.83 else 720+.0;cy=up(ts,2330,60) if ts<.80 else up(.80,2330,60)+18*math.sin((g-95.5)*1.3)*0
    sway=10*math.sin(g*1.3);d=A.hero(0.);d.update(x=0,z=0,strawOn=0,sx=1,sy=1);ti=180+180*A.ease((g-92.15)/2.35);d['tilt']=ti+3.5*math.sin(g*1.1)*A.ease((g-94.4)/1.);d['rot']=14+360*A.io((g-94.9)/2.1,2.2);d['look']=A.hold(g,[(90,(0.,0.)),(97.3,(0.,.95)),(97.75,(0.,0.))],.12);cx=540-26*A.ease((g-93)/3)+sway*(1-j)
    C=np.zeros((H,W,4),np.float32);s=1.10
    for n,fn in h2.plan(d,1.,(cx,cy),s):
        if n=='cup':i,m=fn();place(C,i,m)
    # friend : let go at the top of the push, one lazy backflip, back on the lid
    lid=h2.UP*s;hx0,hy0=cx-75*lid*0+0,cy-552*lid;px,py=540+250*A.eo((g-92.2)/3.2,2),up(min(ts,.80),2480,-250,0) if ts<.8 else up(.80,2480,-250);px=px*(1-j)+(cx-.075*1000*lid)*j;py=(py+14*math.sin(g*1.9))*(1-j)+hy0*j;pt=(-0+360*A.ease((g-92.6)/3.6))*1.;pd=dict(d);pd.update(tilt=0,rot=14,ptilt=pt+(6*math.sin(g*2))*(1-j),px=.075,pz=-.566,armL=70+44*math.sin(g*math.pi*2),armR=66+44*math.sin(g*math.pi*2+.9),pose='pf',plook=A.hold(g,[(90,(0.,-.6)),(94,(-.7,.3)),(95.5,(0.,0.)),(97.3,(0.,.95)),(97.75,(0.,0.))],.12),psx=1,psy=1,hat=0.)
    hat=j>.98;pd['hatOn']=hat;Pc=np.zeros((H,W,4),np.float32);mid=np.array([0,-.46*1000*.66*lid,1.]) # spin about the belly
    a=math.radians(pt);bx,by=px+ (0-math.sin(a)*(-mid[1])),py+mid[1]+(math.cos(a)*(-mid[1]))
    for n,fn in h2.plan(pd,1.,(bx,by),s):
        if n!='cup':i,m=fn();place(Pc,i,m,n if n in('hatb','head') else None)
    # plug : twirls high up on the left, comes down on the friend's head
    if not hat:
        ox,oy=540-250*A.eo((g-92.2)/3.,2),up(min(ts,.80),2700,-420);tx,ty=px,py-(-0+.88*1000*.66*lid)-20;ox=ox*(1-j)+tx*j;oy=(oy+16*math.sin(g*1.6+1))*(1-j)+ty*j-150*math.sin(math.pi*j);Q=np.zeros((H,W,4),np.float32);k=lid/1.288*(1-.18*j);place(Q,h2.HATP,M(Tr(ox,oy),Ro(-540*(1-A.ease((g-92.3)/5.6))),Sc(k),Tr(-150,-150)),'hatb');place(Q,h2.HEADP,M(Tr(ox,oy),Ro(-540*(1-A.ease((g-92.3)/5.6))),Sc(k),Tr(-150,-150)),'head')
        Q=sunlit(Q);im=im*(1-Q[...,3:])+Q[...,:3]
    _CA['a']=np.maximum(C[...,3],Pc[...,3]).clip(0,1);C,Pc=sunlit(C),sunlit(Pc);first,sec=(Pc,C) if g<96.6 else (C,Pc)
    for c in(first,sec):im=im*(1-c[...,3:])+c[...,:3]
    return im
def fall(g):
    """down again, clouds streak past"""
    u=(g-98.2)/1.8;v=A.ease((g-98.2)/.5);oy=5200*A.ei(u,1.5)+200*u;im=np.zeros((H,W,3),np.float32);n=5;sp=5200*1.5*u**.5/1.8/28
    for q in range(n):
        o=oy-sp*q/n*1.0;s=sky(-((-o)%0 if 0 else 0),0.);break
    s=skytile();y=np.mod(YY+oy,s.shape[0]);base=cv2.remap(s,XX,y.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP);bl=max(1,int(sp*1.2));im=cv2.GaussianBlur(cv2.blur(base,(1,bl|1)) if bl>2 else base,(0,0),sigmaX=1+20*v,sigmaY=1+3*v)
    r=np.random.default_rng(6);L=np.zeros((H,W),np.float32)
    for i in range(34):
        x=r.choice([r.uniform(0,250),r.uniform(830,W)]) if i<26 else r.uniform(0,W);l=r.uniform(160,560);y0=(r.random()*3200-oy*1.35*(1+r.random()*.4))%3200-600;cv2.line(L,(int(x),int(y0)),(int(x),int(y0+l)),float(r.uniform(.25,.75)),int(r.integers(2,6)),cv2.LINE_AA)
    im=im+(G(L,1.2)*.75*v)[...,None];d=A.hero(0.);d.update(x=.012*math.sin(g*53),z=0,tilt=4*math.sin(g*3.1),rot=14,look=A.hold(g,[(97,(0.,0.)),(98.7,(0.,.95)),(99.35,(0.,0.))],.12),strawOn=0,sx=.97,sy=1.035,px=0.,pz=.10*A.ease(u*2)+.02*math.sin(g*21),ptilt=5*math.sin(g*5),armL=128+16*math.sin(g*31),armR=128+16*math.sin(g*31+1),pose='pf',plook=A.hold(g,[(97,(0.,0.)),(98.6,(0.,.95)),(99.45,(0.,0.))],.12),hat=6*math.sin(g*17),psx=.97,psy=1.05);cy=up(.80,2330,60)*(1-A.ease(u*1.6))+930*A.ease(u*1.6);c=h2.stack(d,center=(514+26*A.ease(u*2),cy),scale=1.10-.06*u)
    c=sunlit(c);return im*(1-c[...,3:])+c[...,:3]
def skytile():
    if 'tile' not in _sk:
        T=np.empty((2600,W,3),np.float32);v=np.linspace(0,2*np.pi,2600,dtype=np.float32);a=(.5-.5*np.cos(v))[:,None,None];T[:]=hx('#58aeea')*(1-a)+hx('#8fd0f3')*a;r=np.random.default_rng(3)
        for i in range(9):
            w=int(r.uniform(420,900));c=puff(w,int(w*.55),60+i,10+w//120);x=r.uniform(-200,W-150);y=int(r.uniform(0,2600))
            for yy in(y,y-2600):
                h_=c.shape[0];a0,a1=max(0,yy),min(2600,yy+h_);x0=int(x);b0,b1=max(0,x0),min(W,x0+w)
                if a1>a0 and b1>b0:q=c[a0-yy:a1-yy,b0-x0:b1-x0]*.92;T[a0:a1,b0:b1]=T[a0:a1,b0:b1]*(1-q[...,3:])+q[...,:3]
        _sk['tile']=T
    return _sk['tile']
def frame(f):
    g=f/28.
    if g<92:im=strata(g)
    elif g<98.2:im=air(g)
    else:
        im=fall(g)
        if g<98.5:k=A.ease((g-98.2)/.3);z=air(g);z=cv2.blur(z,(1,int(1+160*k)|1));im=z*(1-k)+im*k
    if g<98.5 and g>=91.8:                                                     # white water while they break through
        w=A.clamp(1-abs(g-92.0)/.16);im=im*(1-w)+np.array([.97,1.,1.],np.float32)*w
    n=np.random.default_rng(f).normal(0,.005,(H//2,W//2)).astype(np.float32);return (im+cv2.resize(n,(W,H))[...,None]).clip(0,1)

# act four b : home again, and the sea goes back where it came from.  global beats 100..112
import sys,os,math;sys.path.insert(0,'@ROOT@/v2/py')
import office_comp as O,flood_comp as FL
from flood_comp import *
import flood_comp
PLUG=106.;LAND=100.95;PX_=-.424
def back_t(b):return A.keys(b,[(99.6,34.6),(101.2,33.5),(102.2,32.3),(103.2,30.5),(104.1,28.4),(104.75,26.95),(105.05,26.27),(105.2,25.95),(105.75,25.0),(106.4,24.9)])
def camera(b):
    e=A.ease((b-101.2)/4.6);return .80+.062*e,1535-80.7*e
def cuph(b):
    """the cup : sinks in, swallows the sea, gets the plug"""
    q=dict(x=0.,z=0.,tilt=0.,sx=1.,sy=1.,rot=14.);u=(b-99.9)/(LAND-99.9)
    if u<1:q['z']=1.5*(1-u)**1.25;q['tilt']=13*math.sin(u*5.4)*(1-u)**.6;q['rot']=14+60*(1-u)**2
    else:
        r=A.ringS((b-LAND)*A.SPB,4.,6);q['sx']+=.07*r;q['sy']-=.09*r;q['tilt']+=2.*r
    s=back_t(b);k=A.clamp((b-101.6)/.8)*A.clamp((105.05-b)/.18);q['x']+=.0065*math.sin(b*88)*k;q['sy']+=(.018+.014*math.sin(b*70))*k;q['sx']+=(.010+.010*math.sin(b*63+1))*k;fat=A.ease((b-102.)/3.)*(1-A.ease((b-106.)/.12));q['sx']+=.055*fat;q['sy']+=.004*fat
    if 105.75<b:r=A.ringS((b-105.75)*A.SPB,5,14);q['sy']-=.05*r;q['sx']+=.04*r
    if b>=PLUG:r=A.ringS((b-PLUG)*A.SPB,4.2,5.5);q['sy']-=.16*r;q['sx']+=.12*r
    q['look']=A.hold(b,[(99,(0.,0.)),(100.5,(0.,.9)),(101.05,(0.,0.)),(101.5,(0.,-.95)),(104.3,(0.,0.)),(104.7,(0.,-.95)),(105.02,(0.,0.)),(105.15,(-.85,.0)),(105.45,(-.45,-.9)),(105.62,(.0,-.95)),(106.12,(0.,0.)),(107.25,(-.9,.05)),(107.62,(0.,0.)),(109.9,(-.9,-.15)),(110.9,(0.,0.))],.11);return q
def friendh(b):
    """floats down like a leaf, braces itself against the current, then heads the plug home"""
    d=dict(ps=.86,px=0,pz=0,ptilt=0.,psx=1.,psy=1.,armL=34.,armR=28.,pose='pf',hat=0.,hatOn=b<105.27);u=A.clamp((b-99.9)/2.5);x,z=PX_,0.
    if u<1:v=1-u;x=PX_+.20*math.sin(u*8.2+.6)*v**.6-.10*v;z=1.75*v**1.15;d['ptilt']=22*math.sin(u*8.2+1.9)*v**.5;d['armL']=70+40*math.sin(b*8);d['armR']=66+40*math.sin(b*8+1.3)
    k=A.clamp((b-102.35)/.5)*A.clamp((104.95-b)/.14)
    if k>0:x+=.045*k*A.ease((b-102.4)/2.4);d['ptilt']+=k*(13*A.ease((b-102.4)/1.6)+1.8*math.sin(b*61));d['armL']+=k*(78+10*math.sin(b*50));d['armR']+=k*(84+10*math.sin(b*47+2));d['hat']+=k*(14+5*math.sin(b*40))
    if b>104.95:r=A.ringS((b-104.95)*A.SPB,3.4,7);d['ptilt']-=16*r
    if 105.0<b<105.27:w=A.eo((b-105.0)/.20);d['psy']=1-.17*w;d['psx']=1+.11*w
    if b>=105.27:r=A.ring((b-105.27)*A.SPB,3.6,7.5);d['psy']=1+.17*r*(b>105.27)-.0;d['psx']=1-.10*r;z+=.085*max(0,1-((b-105.45)/.18)**2)
    if 106.1<b<107.3:w=A.clamp((b-106.1)*5)*A.clamp((107.3-b)*5);d['armL']+=w*(74+16*math.sin(b*math.pi*4));d['armR']+=w*(78+16*math.sin(b*math.pi*4+.6));z+=.035*abs(math.sin((b-106.1)*math.pi*2))*w
    d['plook']=A.hold(b,[(99,(0.,.9)),(101.0,(.85,.2)),(102.5,(.85,-.35)),(104.95,(0.,0.)),(105.05,(.3,-.9)),(105.62,(.6,-.8)),(105.85,(.85,-.4)),(106.12,(0.,0.)),(107.35,(.9,.0)),(107.75,(0.,0.)),(110.1,(-.9,-.2)),(111.35,(0.,0.))],.11);d['px']=x+.075;d['pz']=-1.044+z;d['x_'],d['z_']=x,z;return d
def tossed(cv,v,b,sq):
    """the plug in the air, then home"""
    u=(b-105.27)/(PLUG-105.27);dx=(PX_-.01)*(1-u);dz=(-.385)*(1-u)+4*1.02*u*(1-u);an=-360*(1-A.eo(u,1.35))-14*(1-u)
    if u>=1:return plug(cv,v,0,3.5*A.ringS((b-PLUG)*A.SPB,5,6),0,sq)
    if dz<.09 and u>.6:return plug(cv,v,dz*1000,0,0,sq)
    q=v.u/1.288;hx_,hy_=v.P(0,0,0);hx_+=9*v.u;hy_-=1006*v.u*sq;cx=(775-680)*1.288;s=1+.0*u;L_=canvas();place(L_,OCTO,M(Tr(hx_+dx*1000*v.u,hy_-(280)*q-dz*1000*v.u),Ro(an),Sc(q*s),Tr(-cx,-200)));return lay_(cv,L_)
def wake_bubbles(im,b,c,U):
    cv=canvas();K=O.K;t=b*A.SPB
    for i in range(170):
        r=np.random.default_rng(i+6100);w=r.random()<.62;t0=(100.0+(r.random()*.95 if w else r.random()*2.2))*A.SPB;a=t-t0
        if a<0 or a>1.6:continue
        if w:q=cuph(t0/A.SPB);x0,y0=c.v.P(q['x'],0,q['z']+.5+r.uniform(-.4,.5))
        else:q=friendh(t0/A.SPB);x0,y0=c.v.P(q['x_'],0,q['z_']+r.uniform(.1,.6))
        x=x0+(r.normal(0,170)+16*math.sin(a*7+i))*K;y=y0-(r.uniform(160,520)*a+80*a*a)*K;bub(cv,x,y,r.uniform(4,24)*K*(1+.3*a),min(1,a*9)*A.clamp((1.6-a)*2))
    return im*(1-cv[...,3:])+cv[...,:3]
def bare():
    """the desk plate has the cup's own footprint in it (black, always covered while the cup stands there) : a copy without it for when the cup is in the water"""
    i=O.pl_('m_sunE')[...,:3].copy();h_,w_=i.shape[:2];x0,y0,x1,y1=[int(q) for q in(.33*w_,.70*h_,.66*w_,.805*h_)];r=i[y0:y1,x0:x1];m=np.zeros(r.shape[:2],np.float32);cx,cy,rx,ry=.496*w_-x0,.7515*h_-y0,.106*w_,.0290*h_
    cv2.ellipse(m,((float(cx),float(cy)),(float(2*rx),float(2*ry)),0.),1.,-1,cv2.LINE_AA);k=1-m;f=r*k[...,None]
    for sg in(6,12,24,48,90):                                                  # fill from the rim inwards, fine to coarse
        a,g=cv2.GaussianBlur(k,(0,0),sg),cv2.GaussianBlur(f,(0,0),sg);t=(np.clip((a-.10)*12,0,1) if sg<90 else 1.)*(1-k)*(k<.999)
        f=f+g/np.maximum(a,1e-4)[...,None]*t[...,None];k=k+t
    f=f/np.maximum(k,1e-4)[...,None];s_=cv2.GaussianBlur(f,(0,0),7);e=cv2.GaussianBlur(m,(0,0),5)[...,None];rng=np.random.default_rng(5);s_=s_+cv2.GaussianBlur(rng.normal(0,1,m.shape).astype(np.float32),(0,0),1.1)[...,None]*.006
    e=np.clip(e+m[...,None],0,1);i[y0:y1,x0:x1]=r*(1-e)+s_*e;return i
_BARE=[]
def room(b):
    q=back_t(b);z,cy=camera(b);sh=shake(b,[(LAND,1.2),(PLUG,1.5)],12);jt=A.clamp((b-101.8)*1.2)*A.clamp((105.05-b)*5);sh=(sh[0]+2.6*jt*math.sin(b*71),sh[1]+2.6*jt*math.cos(b*83));c=Cam(MASTER,1800,3000,900,cy,z,sh);h=level(q);K=O.K;W,H=O.W,O.H
    late=b>108.6;w=A.ease((q-29.6)/1.7)
    im=c.still('m_sun' if late else 'm_sunN') if w<1 else c.still('m_sunE');Z=zmap('z_sun' if w<1 else 'z_rainE',c)
    if 0<w<1:im2=c.still('m_sunE');Z2=zmap('z_rainE',c);n=fb(H,W);m=np.clip((w*1.5-.25*n-.2)*3,0,1);im=im*(1-m[...,None])+im2*m[...,None];Z=np.where(m>.5,Z2,Z)
    zc=cuph(b)['z']
    if w>=1 and zc>0:                                                          # not standing yet : no footprint, only a soft shadow that tightens as it comes down
        if not _BARE:_BARE.append(bare())
        k=A.clamp(1-zc/.10)**2;im=c.still(_BARE[0])*(1-k)+im*k;px,py=c.v.P(cuph(b)['x'],0,0);r_=.150*c.v.f/c.v.D*(1+.5*zc);sm=np.zeros((H,W),np.float32);cv2.ellipse(sm,((float(px),float(py)),(float(2*r_),float(.72*r_)),0.),1.,-1,cv2.LINE_AA);im=im*(1-(G(sm,(10+46*min(zc,1.2))*K)*.62*A.clamp(1-zc/.95)*(1-k))[...,None])
    im=vivid(im,.6)
    if q>=29.5:
        e=creat((q-28)*14,c)
        if e is not None:a=e[0][...,3:];im=im*(1-a)+np.minimum(e[0][...,:3]*np.array([1.09,1.03,.95],np.float32),a*1.02);Z=np.where(a[...,0]>.4,e[1],Z)
    # the two of them
    s,p=cuph(b),friendh(b);u_=c.v.u;so=u_/h2.UP/K;U=u_
    if p['z_']<.5 and h<.6:shd(im,c.v,p['x_'],-.02,0,.62*A.clamp(1-p['z_']*3))
    bx,by=c.v.P(s['x'],0,s['z']);ti=math.radians(s['tilt']);cd=A.hero(0.);cd.update(x=0,z=0,tilt=s['tilt'],rot=s['rot'],look=s['look'],sx=s['sx'],sy=s['sy'],strawOn=0);ctr=(bx+math.sin(ti)*478*U*s['sy'],by-math.cos(ti)*478*U*s['sy']);hv,pv=canvas(),canvas()
    for n,fn in h2.plan(cd,1.,ctr,so*K):
        if n=='cup':i,m=fn();h2.place(hv,i,m)
    hl=1022*U*s['sy'];hx_,hy_=bx+math.sin(ti)*hl+7*U,by-math.cos(ti)*hl;r=25*U;cv2.ellipse(hv,((float(hx_),float(hy_)),(2*r,2*r*.24),float(s['tilt'])),(.10,.12,.14,1.),-1,cv2.LINE_AA)
    if b>=105.27:hv=tossed(hv,c.v,b,s['sy'])
    pd=dict(cd);pd.update(tilt=0,sx=1,sy=1);pd.update(p);c0=c.v.P(0,-.02,.478)
    for n,fn in h2.plan(pd,1.,c0,so*K):
        if n!='cup':i,m=fn();h2.place(pv,i,m,n if n in('hatb','head') else None)
    im=im*(1-hv[...,3:])+hv[...,:3]
    if q>=JT and q<32.8:                                                       # the fountain, backwards
        t=q*A.SPB;ln=lambda x:c.v.yh+(c.v.zc-h)*c.v.f/2.483+14*K;m=JET.field(t,hx_/K,hy_/K+6,hy_/K+90,floor=(lambda x:ln(x)/K) if h>.02 else None);cw=max(1,int(hy_/2));m[cw:,max(0,int(hx_/2-34*K)):int(hx_/2+34*K)]*=(q>27.6);im=watery(im,m,flow=t)
        if h>.02:im=splash(im,q,c,h)
    elif 25.0<=q<25.9:
        a=(q-25.0)/.9;yy=hy_-235*K*4*a*(1-a);m=np.zeros((H//2,W//2),np.uint8);rr=17*K*A.clamp(a*8);cv2.ellipse(m,((hx_/2,yy/2),(rr*(1-.15*(1-2*a)),rr*(1+.25*abs(1-2*a))),0),255,-1,cv2.LINE_AA);im=watery(im,m.astype(np.float32)/255,th=.30)
    im=im*(1-pv[...,3:])+pv[...,:3];ha=np.maximum(hv[...,3],pv[...,3]);Z=Z*(1-ha)+1.75*ha
    im=flood(im,Z,c,q,h,dens=.42,mag=1.05,hero=hv if h<c.v.zc else None,dep=.05)
    if h>.3:im=bubs(im,q,c,h,(hx_,hy_))
    if b<103:im=wake_bubbles(im,b,c,U)
    if PLUG<=b<106.9:                                                          # ring of joy
        u=(b-PLUG)*A.SPB;X,Y=grid();r=np.hypot((X-hx_),(Y-hy_+110*U)*1.25)/K;rg=np.exp(-((r-150-1500*A.eo(u/.42,2)*.42)/(16+30*u))**2)*A.clamp(1-u/.32);im=im+(rg*.55)[...,None]*np.array([1.,.98,.9],np.float32);im=sprinkle(im,b,hx_,hy_,U)
    return im
def sprinkle(im,b,hx_,hy_,U):
    K=O.K;t=(b-PLUG)*A.SPB;m=np.zeros((O.H//2,O.W//2),np.uint8)
    for i in range(22):r=np.random.default_rng(i+300);an=r.uniform(-1.25,1.25);sp=r.uniform(380,980);x=hx_+(math.sin(an)*sp*t+math.sin(an)*60)*K;y=hy_-20*K-(math.cos(an)*sp*t-1500*t*t)*K;rr=r.uniform(4,11)*K*A.clamp(1.2-t*2);cv2.circle(m,(int(x*8),int(y*8)),max(1,int(rr/2*16)),255,-1,cv2.LINE_AA,4)
    return watery(im,m.astype(np.float32)/255,th=.20)
CLK=(.40,.585)
def clock(b):
    """one minute later.  a last drop runs down the case : so it was real ?"""
    K=O.K;W,H=O.W,O.H;u=(b-109.)*A.SPB*60/1.25;im=pl_('cl_0' if u<0 else 'cl_1')
    if 0<=u<9:
        f=pl_('clf_%02d'%int(u));y0=int(round(im.shape[0]*(1-.72)));im=im.copy();im[y0:y0+f.shape[0]]=f[...,:3]
    z=1.16+.07*(b-108)/2.2;sh=shake(b,[(109.07,.55)],9);s=z*W/im.shape[1];cx,cy=CLK[0]*im.shape[1],CLK[1]*im.shape[0];M_=np.float32([[s,0,W*.5-cx*s+sh[0]*K],[0,s,H*.52-cy*s+sh[1]*K]]);im=cv2.warpAffine(im,M_,(W,H),flags=cv2.INTER_CUBIC if s>1.05 else cv2.INTER_AREA if s<.6 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101);im=vivid(im,.6);m=np.zeros((H//2,W//2),np.uint8)
    # the drop : hangs on the upper edge, lets go at 108.35, stops above the 9
    top=H*.52-.083*1920*K*z;x=W*.5-188*K*z;g=A.clamp((b-108.3)/.95);yy=top+(10+150*(.25*g+.75*A.ease(g))*1.)*K*z;x+=5*math.sin(g*9)*K;rr=11*K*z;cv2.ellipse(m,((x/2,yy/2),(rr,rr*1.35),0),255,-1,cv2.LINE_AA);n=int(26*g)
    for i in range(n):q=i/26;yq=top+(10+150*(.25*q+.75*A.ease(q)))*K*z;cv2.circle(m,(int((x-5*math.sin(g*9)*K+5*math.sin(q*9)*K)/2*16),int(yq/2*16)),int(max(1,(1.2+2.0*((i*7)%5==0))*K*z*8*(1-.5*(g-q)))),150,-1,cv2.LINE_AA,4)
    return watery(im,cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),1.2*K+.2),th=.22,tint='#e6fbff',k=.35)
def frame(f):
    b=f/28.;im=clock(b) if 108.<=b<110.2 else room(b)
    if b<100.2:w=A.clamp(1-abs(b-100.0)/.18);im=im*(1-w)+np.array([.97,1.,1.],np.float32)*w
    return finish(im,f,.010,.16).clip(0,1)

# the whole dive, 60 fps : realistic sea -> paper -> pixels -> bricks -> pop -> knitting -> pen -> stained glass -> lights out
import sys,os;sys.path.insert(0,'@ROOT@/v2/py')
import cv2,numpy as np,math;cv2.setNumThreads(1)
import anim as A,hero2d as h2
from exr import read
import seacomp as sc
from seacomp import hx,l2s,G,shoulder
import scene as S,styles_a as SA,styles_b as SB
from scene import mix,soft,dil,shift,fbm,roll,W,H
R='@ROOT@/v2/';YY,XX=np.mgrid[0:H,0:W].astype(np.float32);SPB=A.SPB
def caustic(w,h,t,sc_=1.):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);px=(x/h*sc_*6.28)%6.283-250;py=(y/h*sc_*6.28)%6.283-250;ix,iy=px.copy(),py.copy();c=np.ones_like(x)
    for n in range(4):
        tt=t*(1-3.5/(n+1));a=px+np.cos(tt-ix)+np.sin(tt+iy);b=py+np.sin(tt-iy)+np.cos(tt+ix);ix,iy=a,b;c+=1/np.maximum(np.hypot(px*.005/np.where(np.abs(np.sin(ix+tt))<1e-4,1e-4,np.sin(ix+tt)),py*.005/np.where(np.abs(np.cos(iy+tt))<1e-4,1e-4,np.cos(iy+tt))),1e-4)
    return np.clip(np.abs(1.17-(c/4)**1.4),0,1.4)**7
_R={}
def raw(k,d='real'):
    q=(d,k)
    if q not in _R:
        if len(_R)>3:_R.pop(next(iter(_R)))
        c=read(R+'seq/%s/%04d.exr'%(d,k));im=c['Combined'];a=im[...,3:].clip(0,1);z=np.minimum(c['Depth'],60.);col=l2s(shoulder(im[...,:3]/np.maximum(a,1e-3)*.92));up=lambda x,i=cv2.INTER_CUBIC:cv2.resize(x.astype(np.float32),(W,H),interpolation=i);p=up(np.dstack([col*a,a])).clip(0,1.2);_R[q]=(p,up(z,cv2.INTER_NEAREST))
    return _R[q]
_D=None
def inter(j,d='real',k0=0):
    """60 fps from the 30 fps render : the in-between is flowed from both neighbours"""
    global _D
    k=j//2-k0
    if j%2==0:return raw(k,d)
    p0,z0=raw(k,d)
    try:p1,z1=raw(k+1,d)
    except Exception:return p0,z0
    if _D is None:_D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    g=lambda p:(cv2.resize((cv2.cvtColor((p[...,:3]+.45*(1-p[...,3:])).clip(0,1).astype(np.float32),cv2.COLOR_RGB2GRAY)*255),(W//2,H//2),interpolation=cv2.INTER_AREA)).astype(np.uint8)
    f=cv2.resize(_D.calc(g(p0),g(p1),None),(W,H))*2;m0=(XX-f[...,0]*.5,YY-f[...,1]*.5);m1=(XX+f[...,0]*.5,YY+f[...,1]*.5);a=cv2.remap(p0,*m0,cv2.INTER_LINEAR);b=cv2.remap(p1,*m1,cv2.INTER_LINEAR);return (a+b)*.5,np.minimum(cv2.remap(z0,*m0,cv2.INTER_NEAREST),cv2.remap(z1,*m1,cv2.INTER_NEAREST))
def surface(im,b):
    """the wobbling mirror of the water surface, seen from below, while it is still near"""
    y0=-40-(b+2)*420
    if y0<-1500:return im
    t=b*SPB;d=(YY-y0)/520;n=caustic(270,480,t*1.2,1.4);n=cv2.resize(n,(W,H));v=np.clip(1-d,0,1)**1.6;w=.5+.5*np.sin(XX*.010+YY*.028+t*3+2*np.sin(XX*.004-t));return im+(v*(.25+.35*w+n*.8))[...,None]*np.array([.55,.80,.75],np.float32)*.9
def real(j,hero=True):
    b=-2+j/28;t=b*SPB;p,z=inter(j);dep=np.clip(.05+.028*max(b,-1),0,.6);top,bot=sc.water(dep);bg=sc.background(W,H,dep,t);bg=surface(bg,b);a=p[...,3:].clip(0,1);f=1-np.exp(-np.clip(z-3.2,0,30)*.15);f=np.where(z>50,0,f)[...,None];col=p[...,:3]*(1-f)+(bg*.75+(top+bot)*.125)*f*a
    zn=cv2.erode(z,np.ones((3,3)));fr=(zn<3.98).astype(np.float32)[...,None];ca=cv2.resize(caustic(270,480,t*1.5,1.9),(W,H),interpolation=cv2.INTER_CUBIC)[...,None];o=bg*(1-a*(1-fr))+col*(1-fr)
    if hero:
        d=A.hero(b);h=h2.stack(d);ha=h[...,3:];lit=1+.30*ca-.05;gr=(np.linspace(1.10,.90,H,dtype=np.float32))[:,None,None];hc=h[...,:3]*lit*gr*np.array([.965,1.0,1.02],np.float32);sh=G(shift(h[...,3],0,26),30)[...,None]*.16;o=o*(1-sh);o=o*(1-ha)+hc
    o=o*(1-a*fr)+col*fr*(1+.12*ca);r=cv2.resize(sc.rays(W//4,H//4,t,seed=5),(W,H))[...,None];o=o+r*.09*(1-dep);return sc.plankton(o,t,1.)
ST=[('paper',7.0,12.3),('pixel',11.4,16.4),('brick',15.4,20.4),('pop',19.7,24.4),('knit',23.4,28.3),('pen',27.4,32.5),('glass',31.2,36.6)]
FN=dict(paper=SA.paper,pixel=SA.pixel,brick=SA.brick,pop=SB.pop,knit=SB.knit,pen=SB.pen,glass=SB.glass)
def scene(j):return S.Scene(R+'seq/aov/%04d.exr'%j,-2+j/28)
def hpos(b):d=A.hero(b);return 540+d['x']*495.75,960-(d['z']-.28)*495.75
def band(b,a,c):return A.clamp((b-a)/(c-a))
def shadowed(new,m,dx=14,dy=22,s=16,k=.5):return new*(1-(G(shift(1-m,dx,dy,1.),s)*m*k)[...,None])
_u={}
def cellnoise(q,seed):
    k=(q,seed)
    if k not in _u:_u[k]=np.random.default_rng(seed).random((H//q+2,W//q+2)).astype(np.float32)
    return _u[k]
def bite(b,old,new):
    m=np.zeros((H,W),np.float32)
    for (t0,x,y,R0,n) in ((7.0,930,1570,285,9),(7.5,640,1660,350,10),(8.0,330,1330,520,12)):
        if b<t0-.001:continue
        u=(b-t0);R1=R0*(1+.05*A.ringS(u*SPB,6,14));
        if t0==8.0:R1=R0+(2350-R0)*A.ei(u/.34,1.6)
        r=np.hypot(XX-x,YY-y);a=np.arctan2(YY-y,XX-x);rr=R1-(30+R1*.05)*(1-np.abs(np.sin(a*n/2+.4)));m=np.maximum(m,np.clip(rr-r+.5,0,1))
    rag=(fbm(H,W,26,61,3)-.5)*16;rim=np.clip(dil((m<.5).astype(np.float32),1),0,1);d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5);im=mix(old,shadowed(new,m,16,26,18,.55),m);w=np.clip((13+rag-d)*.7,0,1)*(d>0);im=mix(im,hx('#fffaf0')*(.93+.09*fbm(H,W,9,62,2)[...,None]),w)
    # crumbs
    for t0,x,y,n,seed in((7.0,930,1520,9,1),(7.5,640,1590,11,2),(8.0,420,1200,16,3)):
        u=(b-t0)*SPB
        if not 0<=u<.75:continue
        r=np.random.default_rng(seed)
        for i in range(n):
            vx,vy=r.uniform(-900,900),r.uniform(-1150,-250);px,py=x+r.uniform(-120,120)+vx*u,y+vy*u+1500*u*u;sz=r.uniform(12,34)*(1-u/.8);an=r.uniform(0,6)+r.uniform(-9,9)*u;k=int(r.integers(4,7));rad=r.uniform(.65,1.,k);pt=np.array([[px+np.cos(an+q*2*np.pi/k)*sz*rad[q],py+np.sin(an+q*2*np.pi/k)*sz*rad[q]] for q in range(k)]);v=np.zeros((H,W),np.uint8);cv2.fillPoly(v,[np.round(pt*8).astype(np.int32)],255,cv2.LINE_AA,3);v2=np.zeros((H,W),np.uint8);cv2.fillPoly(v2,[np.round(((pt-[px,py])*.74+[px,py])*8).astype(np.int32)],255,cv2.LINE_AA,3);x0,x1,y0,y1=[int(np.clip(z,0,l)) for z,l in((px-50,W),(px+50,W),(py-50,H),(py+50,H))]
            if x1-x0<3 or y1-y0<3:continue
            s=np.s_[y0:y1,x0:x1];im[s]=mix(im[s],hx('#fffaf0'),v[s]/255.);im[s]=mix(im[s],hx(['#3fb4dc','#2c9fd2','#6fd0e6'][i%3]),v2[s]/255.)
    return im
def blocks(b,old,new,q=40):
    cx,cy=hpos(b);h,w=H//q,W//q;yy,xx=np.mgrid[0:h,0:w];d=np.hypot(xx*q+q/2-cx,yy*q+q/2-cy)/1250;t=11.5+.42*d+.24*cellnoise(q,3)[:h,:w];u=(b-t)/.10;up=lambda a:np.repeat(np.repeat(a.astype(np.float32),q,0),q,1);m=up(u>=1);fl=up((u>0)&(u<1));im=mix(old,new,m);im=mix(im,hx('#dffbff'),fl*.9);k=up((u>=1)&(u<2.2));e=np.zeros((H,W),np.float32);g=np.arange(q)
    ln=np.zeros((q,q),np.float32);ln[:4]=ln[-4:]=1;ln[:,:4]=ln[:,-4:]=1;return mix(im,hx('#ffffff'),k*np.tile(ln,(h,w))*.55)
def build(b,old,new,q=60):
    im=old.copy();h,w=H//q,W//q;n=cellnoise(q,7);late=[]
    for i in range(h):
        for k in range(w):
            t0=15.45+.50*(1-i/h)+.13*n[i,k];u=(b-t0)/.17
            if u>=1:im[i*q:(i+1)*q,k*q:(k+1)*q]=new[i*q:(i+1)*q,k*q:(k+1)*q]
            elif u>0:late.append((u,i,k))
    if late:
        sh=np.zeros((H,W),np.float32)
        for u,i,k in late:e=1-A.ei(u,2);o=int(40*e);y0,x0=i*q+o,k*q+int(24*e);sh[max(0,y0):y0+q,max(0,x0):x0+q]=.55
        im=im*(1-G(sh,7)[...,None])
        for u,i,k in sorted(late):
            e=1-A.ei(u,2);s=1+.75*e;z=int(q*s);t=cv2.resize(new[i*q:(i+1)*q,k*q:(k+1)*q],(z,z))*(1+.10*e);y0,x0=int(i*q+q/2-z/2-90*e),int(k*q+q/2-z/2);a0,b0,a1,b1=max(0,y0),max(0,x0),min(H,y0+z),min(W,x0+z)
            if a1>a0 and b1>b0:im[a0:a1,b0:b1]=t[a0-y0:a1-y0,b0-x0:b1-x0]
    return im
def star(b,old,new):
    cx,cy=hpos(b);u=band(b,19.74,20.22);R0=2300*A.ei(u,2.2)+30*u;n=16;a=np.arctan2(YY-cy,XX-cx)+b*.5;q=a*n/(2*np.pi);tri=np.abs(q-np.round(q))*2;r=np.hypot(XX-cx,YY-cy);e=(R0*(.72+.34*tri)-r)*.75;im=mix(old,hx('#201531'),np.clip(e+58,0,1));im=mix(im,hx('#fffdf5'),np.clip(e+40,0,1));im=mix(im,hx('#201531'),np.clip(e+12,0,1));return mix(im,new,np.clip(e,0,1))
def needles(b,old,new,ch=10):
    u=band(b,23.42,24.22);yb=H+70-(H+190)*A.io(u,1.6);yq=np.floor(yb/ch)*ch;m=(YY>yq).astype(np.float32);bump=(np.abs(((XX%24)-12))/12)**2*9;m=np.maximum(m,((YY>yq-14+bump)).astype(np.float32));im=mix(old,new,m);sh=G(shift(m,0,-10),12)*(1-m)*.4;im=im*(1-sh[...,None]);lp=np.exp(-((YY-(yq-6)-3*np.sin(XX*.26))/4.5)**2);im=mix(im,hx('#fff1da'),np.clip(lp*1.4,0,1)*(.75+.25*np.sin(XX*.52)))
    for sg in(-1,1):
        ph=np.sin(b*2*np.pi*4+(0 if sg>0 else np.pi));cx,cy=540+sg*(250+46*ph),yq-14+14*ph;an=math.radians(-sg*(17+5*ph));ux,uy=np.cos(an),np.sin(an);d=(XX-cx)*ux+(YY-cy)*uy;p=-(XX-cx)*uy+(YY-cy)*ux;L=560;tip=-sg*d;wd=17*np.clip((L-tip)/90,0,1)**.7;ins=np.clip(wd-np.abs(p)+.5,0,1)*(tip<L)*(tip>-L*1.2);s2=G(shift(ins.astype(np.float32),10,22),10)*.35;im=im*(1-s2[...,None]);pr=p/np.maximum(wd,1);c=hx('#eebd78')*(1.06-.42*np.clip(pr,0,1)**2-.05*np.sin(d*.05+p*.5))[...,None]+np.exp(-((pr+.42)/.18)**2)[...,None]*.28;im=mix(im,c,ins)
        bx,by=cx+ux*sg*L*1.2,cy+uy*sg*L*1.2;r=np.hypot(XX-bx,YY-by);im=mix(im,hx('#ee6a5f')*(1.1-.35*np.clip((XX-bx+YY-by)/80,-1,1))[...,None],np.clip(44-r,0,1))
    return im
def page(b,old,new):
    u=band(b,27.48,28.0);e=1-A.eo(u,2.6);an=-15*e;M=h2.M(h2.Tr(W/2,H/2+2350*e),h2.Ro(an),h2.Sc(1+.05*e),h2.Tr(-W/2,-H/2));sq=.012*A.ringS((b-28.0)*SPB,5,12) if b>28 else 0;M=M@h2.Tr(W/2,H/2)@h2.Sc(1+max(0,sq)+ (0.002 if u<1 else 0))@h2.Tr(-W/2,-H/2);p=np.dstack([new,np.ones((H,W),np.float32)]).astype(np.float32);t=cv2.warpAffine(p,M[:2],(W,H),flags=cv2.INTER_LINEAR);a=t[...,3:];s=G(shift(t[...,3],-6,-34),30)*.55*min(1,e*6+.0);im=old*(1-s[...,None]);d=cv2.distanceTransform((t[...,3]>.5).astype(np.uint8),cv2.DIST_L2,3);im=im*(1-a)+t[...,:3];return im
def leadin(b,old,g):
    im,bid,lead=g;cx,cy=540.,860.;r=np.hypot(XX-cx,YY-cy);B=cv2.resize(bid.astype(np.float32),(W,H),interpolation=cv2.INTER_NEAREST).astype(np.int64);n=np.random.default_rng(21).random(4096).astype(np.float32)[(B*37)%4096]
    l=np.clip((b-31.22)/.62*2100-r+260*(n-.5),0,60)/60;o=mix(old,hx('#171a26'),l*lead);t=31.58+.36*r/1150+.24*n;u=np.clip((b-t)/.16,0,1);fl=np.exp(-((b-t-.12)/.09)**2)*(b>t);o=mix(o,im,u);return o+(fl*(1-lead)*.45)[...,None]*im
def lightsout(b,g):
    im,bid,lead=g;r=np.hypot(XX-540,YY-860);B=cv2.resize(bid.astype(np.float32),(W,H),interpolation=cv2.INTER_NEAREST).astype(np.int64);n=np.random.default_rng(22).random(4096).astype(np.float32)[(B*37)%4096];ring=np.searchsorted(np.array([250,400,560,740,950,1200,1500]),r);t=np.where(B<-1000,36.05+.10*n,35.0+(7-ring.clip(0,7))*.125+.10*n);u=np.clip((b-t)/.10,0,1);k=1-u*(1-.035);k=np.where((u>0)&(u<1),k*(1+.35*np.sin(u*3.14)),k);fade=1-A.clamp((b-36.15)/.3);return im*G(k.astype(np.float32),.8)[...,None]*fade
def grade(im,b):
    v=1-.16*np.clip(np.hypot((XX-540)/900,(YY-960)/1400)-.55,0,1);return im*v[...,None]
def frame(j):
    b=-2+j/28;act=[n for n,a,c in ST if a<=b<c];im=None
    if b<8.4:im=real(j)
    if act:
        s=scene(j);I={n:(SB.glass(s,True) if n=='glass' else FN[n](s)) for n in act}
        if b<8.4 and 'paper' in I:im=bite(b,im,I['paper'])
        elif len(act)==1:im=I[act[0]] if act[0]!='glass' else lightsout(b,I['glass'])
        else:
            o,n=I[act[0]],I[act[1]];im=dict(pixel=blocks,brick=build,pop=star,knit=needles,pen=page,glass=leadin)[act[1]](b,o,n)
            if isinstance(im,tuple):im=im[0]
    return grade(im,b).clip(0,1)
def save(j,out,q=96):
    p=out+'/%04d.jpg'%(j-56)
    if os.path.exists(p):return
    im=frame(j);cv2.imwrite(p+'.tmp.jpg',(im[...,::-1]*255+.5).astype(np.uint8),[1,q]);os.replace(p+'.tmp.jpg',p)
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True);js=[]
    for a in sys.argv[2].split(','):
        q=[int(x) for x in a.split(':')];js+=list(range(*q)) if len(q)>1 else q
    n=int(sys.argv[3]) if len(sys.argv)>3 else 1
    if n<2:
        for j in js:save(j,out)
    else:
        from multiprocessing import Pool
        with Pool(n,maxtasksperchild=60) as p:
            list(p.imap_unordered(__import__('functools').partial(save,out=out),js,chunksize=2))

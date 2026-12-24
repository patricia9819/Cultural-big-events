# pop print / knitting / ball pen / stained glass
from scene import *;from scene import _N
from styles_a import grain
YY,XX=np.mgrid[0:H,0:W].astype(np.float32)
def sil(m,r):return soft(dil(m,r),.8)
def dots(sp,ang,ox=0.,oy=0.):
    """distance to the nearest centre of a rotated dot screen, in units of the spacing"""
    c,s_=np.cos(np.radians(ang)),np.sin(np.radians(ang));u=((XX+ox)*c+(YY+oy)*s_)/sp;v=(-(XX+ox)*s_+(YY+oy)*c)/sp;return np.hypot(u-np.round(u),v-np.round(v))
def ht(dark,d,sp):return np.clip((np.sqrt(np.clip(dark,0,1))*.72-d)*sp*.9+.5,0,1)
# ------------------------------------------------------------------ 4 pop
def pop(s):
    b=s.b;SC=[('#ffd640','#ffc21c','#ff7b54'),('#ff8fb4','#ff7aa5','#ffe14d'),('#5fd4ea','#3fc4e2','#fff36b'),('#ff8a70','#ff745a','#ffe0a8')];i=int(np.floor(b-20))%4;u=b-np.floor(b);c0,c1,c2=[hx(c) for c in SC[i]]
    cx,cy=540+s.d['x']*495.75,930-(s.d['z']-.28)*495.75+140;a=np.arctan2(YY-cy,XX-cx);r=np.hypot(XX-cx,YY-cy);ray=np.clip(np.sin(a*11+b*.55)*r*.055+.5,0,1);im=mix(np.broadcast_to(c0,(H,W,3)).copy(),np.broadcast_to(c1,(H,W,3)),ray)
    # the next colour arrives as a growing disc on every beat
    p0,p1,p2=[hx(c) for c in SC[(i-1)%4]];R=A.eo(u/.55,3)*1500
    if u<.55 and b>20.2:
        old=mix(np.broadcast_to(p0,(H,W,3)).copy(),np.broadcast_to(p1,(H,W,3)),ray);k=np.clip(R-r+.5,0,1);im=mix(old,im,k);ring=np.clip(18-np.abs(r-R)+.5,0,1);im=mix(im,hx('#fffdf5'),ring)
    d=dots(22,24);g=np.clip((r-430)/1150,0,1)*.9;im=mix(im,np.broadcast_to(c2,(H,W,3)),ht(g,d,22)*.92)
    # burst behind the star of the show
    pul=1+.07*np.exp(-u*5);n=18;q=(a+b*.12)*n/(2*np.pi);tri=np.abs(q-np.round(q))*2;Rb=(505+210*tri+26*np.sin(np.round(q)*2.4))*pul;e=(Rb-r)*.72;im=mix(im,hx('#201531'),np.clip(e+13,0,1));im=mix(im,hx('#fffdf5'),np.clip(e,0,1));dd=dots(16,45);im=mix(im,mix(hx('#fffdf5')[None,None],c0[None,None],np.float32(1)),ht(np.clip((r-190)/640,0,1)*.62,dd,16)*np.clip(e-4,0,1))
    ink=hx('#201531');fr=np.where(s.front,s.lab_,0);bk=np.where(s.cr&~s.front,s.lab_,0)
    def lay(im,lb,col,tone,o,w,le=None):
        m=(lb!=0).astype(np.uint8)
        if not m.any():return im
        im=mix(im,ink,shift(sil(m,o+w),10,12)*.9);im=mix(im,hx('#fffdf5'),sil(m,o+w));im=mix(im,ink,sil(m,o))
        c=lab(col);c[...,0]=np.clip(c[...,0]*1.03+1.5,0,100);c[...,1:]*=1.42;c=cv2.cvtColor(c,cv2.COLOR_LAB2RGB).clip(0,1);dk=c*np.array([.74,.66,.80],np.float32);t=ht(np.clip((1.03-G(tone,2.))/.42,0,1),dots(12,20),12);c=mix(c,dk,t);li=np.clip((G(tone,2)-1.10)/.2,0,1);c=mix(c,np.ones(3,np.float32),ht(li*.8,dots(12,20),12)*.8)
        mm=soft(m,.7);cs_=np.dstack([shift(c[...,q].astype(np.float32),4,3) for q in range(3)]);ms=shift(mm,4,3);im=mix(im,c,mm);im=mix(im,cs_,ms*mm)
        e=edges(lb if le is None else le)&(m>0);im=mix(im,ink,np.clip(soft(dil(e,1),.8)*1.15,0,1));return im
    im=lay(im,bk,s.rgb,s.tone,5,5);im=lay(im,s.hl,s.hc,s.ht,7,8,s.he);im=lay(im,fr,s.rgb,s.tone,6,5);return im*(1+.010*grain(9)[...,None])
# ------------------------------------------------------------------ 5 knit
def stitch(cw,ch):
    """per pixel of one repeat : which row the visible yarn belongs to, its light"""
    k='st%d_%d'%(cw,ch)
    if k not in _N:
        S=6;n,m=ch*S,cw*S;y,x=np.mgrid[0:n,0:m].astype(np.float32);x=(x+.5)/S;y=(y+.5)/S;best=np.full((n,m),-9.,np.float32);row=np.zeros((n,m),np.int32);li=np.full((n,m),.35,np.float32)
        for dr in(-1,0,1,2):
            for sg in(-1,1):
                cx,cy=cw/2+sg*cw*.245,ch*(dr+.18);an=np.radians(90-sg*-27);ux,uy=np.cos(an),np.sin(an);dx,dy=x-cx,y-cy;a=dx*ux+dy*uy;p=-dx*uy+dy*ux;L,Rr=ch*.98,cw*.262;q=(a/L)**2+(p/Rr)**2;hgt=np.sqrt(np.clip(1-q,0,1))+.18*dr*0-.55*(a/L)*1.0;z=(q<1)&(hgt>best);best[z]=hgt[z];row[z]=dr;tw=.10*np.sin(a*2.1+p*1.5);l=.70+.42*np.sqrt(np.clip(1-q,0,1))-.16*(p/Rr)*1+tw*.9;li[z]=l[z]
        yi=row[S//2::S,S//2::S];sh=cv2.resize(li,(cw,ch),interpolation=cv2.INTER_AREA);_N[k]=(yi,sh)
    return _N[k]
BAND=[('navy',['.....x....','....xxx...','...xxxxx..','..xxxxxxx.','.xxxxxxxxx','xxxxxxxxxx'],'c1'),('c0',['..xx....','.x..x...','x....x..','......xx'],'c2'),('c0',['...xxx.....x..','.xxxxxxx..xx..','xxoxxxxxxxxx..','.xxxxxxx..xx..','...xxx.....x..'],'c3'),('c0',['x...','.x..','..x.','...x'],'c4'),('c1',['....x....','...xxx...','..xx.xx..','.xx...xx.','..xx.xx..','...xxx...','....x....'],'c5')]
def knitmap(rows,cols,off):
    C=dict(navy='#1f3a78',c0='#24509c',c1='#2f74bd',c2='#8fd6e6',c3='#ff9d86',c4='#ffd36b',c5='#fff1da');Y=(np.arange(rows)+off);per=[];
    for bg,mo,fc in BAND+[('navy',['x.','.x'],'c2'),('c0',['...x...x..x.....','..x.....x..x.x..'],'c5')]:
        per+=[(bg,None,None)]*2+[(bg,r,fc) for r in mo]+[(bg,None,None)]*2+[(None,'x','c5')]
    T=len(per);im=np.empty((rows,cols,3),np.float32)
    for j in range(rows):
        bg,mo,fc=per[int(Y[j])%T];im[j]=hx(C[bg]) if bg else hx(C[fc])
        if mo and bg:
            for q,ch_ in enumerate(mo):
                if ch_!='.':im[j,q::len(mo)]=hx(C[fc]) if ch_=='x' else hx('#1f3a78')
    return im
def yarn(cmap,cw,ch,oy=0):
    """lay stitches over a colour map (rows x cols)"""
    yi,sh=stitch(cw,ch);R,Cc=cmap.shape[:2];y=np.arange(H)+oy;r0=y//ch;ry=y%ch;x=np.arange(W);c0=np.minimum(x//cw,Cc-1);rx=x%cw;rr=np.clip(r0[:,None]+yi[ry][:,rx],0,R-1);return cmap[rr,np.broadcast_to(c0[None],(H,W))],sh[ry][:,rx]
def knit(s,cw=12,ch=10):
    b=s.b;px_=b*150;o=int(px_//ch);im,sh=yarn(knitmap(H//ch+4,W//cw+1,o),cw,ch,int(px_%ch));f=fbm(H,W,520,31,3);wave=.86+.30*np.clip(roll(f,-px_),0,1);out=im*sh[...,None]*wave[...,None]
    # animals and heroes : a second, thicker knitted piece
    w,h=W//cw,H//ch;sm=lambda a:cv2.resize(a.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);a=sm(s.obj);q=2;c=s.col[::q,::q];key=(np.round(c*255).astype(np.int32)*np.array([65536,256,1])).sum(2);key[~s.obj[::q,::q]]=-1;L=lab(c);pal=np.array([hx(z) for z in('#a4e0dc','#7db1dc','#4f8cc4','#fff6e8','#2c2b36','#f2917f','#f5a5b2','#e2473c','#ffc650','#59b58f','#c9d2da','#f3d3a6','#ee6a5f')],np.float32);PL=lab(pal[None])[0];bd=np.full(L.shape[:2],1e9,np.float32);kk=np.zeros(L.shape[:2],np.uint8)
    for i in range(len(pal)):dd=((L-PL[i])**2*np.array([.6,1,1],np.float32)).sum(2);z=dd<bd;bd[z]=dd[z];kk[z]=i
    kk[~s.obj[::q,::q]]=255;V=np.stack([sm(kk==i)*(3.0 if i==4 else 1.45 if i in(2,5,6) else 1.1 if i==3 else 1.) for i in range(len(pal))],2);k=V.argmax(2);r=np.random.default_rng(5).random((h,w)).astype(np.float32);cm=pal[k]*(.95+.09*r[...,None]);t=sm(s.light);cm=cm*np.clip(.72+.32*t,.80,1.12)[...,None];m=a>.45
    c2,sh2=yarn(cm,cw,ch);M_,_=yarn(np.repeat(m[...,None].astype(np.float32),3,2),cw,ch);M_=M_[...,0]>.5;edge=dil(M_,3);S_=G(shift(edge.astype(np.float32),9,15),9)*.55;out=out*(1-S_[...,None]);rim=(edge>0)&~M_;out[rim]=out[rim]*.45;out=np.where(M_[...,None],c2*(sh2*1.03)[...,None],out)
    # wool : stray fibres and a soft halo
    fz=grain(12);out=out*(1+.040*fz[...,None]);out=np.clip(out,0,1);h_=cv2.GaussianBlur(out,(0,0),3.2);out=out+np.maximum(h_-out,0)*.42;return out
# ------------------------------------------------------------------ 6 ball pen
def boil(seed,amp,sc=70):
    k='boil%d_%d'%(seed%5,sc)
    if k not in _N:
        r=np.random.default_rng(seed%5+40);f=lambda:cv2.resize(r.normal(0,1,(H//sc+3,W//sc+3)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);_N[k]=(f(),f())
    a,c=_N[k];return a*amp,c*amp
def wob(m,seed,amp=2.2,sc=70):
    dx,dy=boil(seed,amp,sc);return cv2.remap(m.astype(np.float32),XX+dx,YY+dy,cv2.INTER_LINEAR)
def scrib(seed,n=46):
    """loose pen doodles : waves, spirals, stars, bubbles, little fish.  one tall tile"""
    k='doodle%d'%seed
    if k not in _N:
        r=np.random.default_rng(seed);T=2600;im=np.zeros((T,W),np.uint8);P=[]
        for i in range(400):
            x,y,R=r.uniform(40,W-40),r.uniform(0,T),r.uniform(34,92)
            if any(np.hypot(x-a,min(abs(y-c),T-abs(y-c)))<(R+d)*1.05 for a,c,d in P):continue
            P.append((x,y,R));kind=len(P)%6;a0=r.uniform(-.5,.5);u=np.linspace(0,1,90)
            if kind==0:q=[np.c_[(u-.5)*2*R,np.sin(u*6*np.pi+z)*R*.16+z*R*.32] for z in(-1,0,1)]
            elif kind==1:q=[np.c_[np.cos(u*7*np.pi)*u*R,np.sin(u*7*np.pi)*u*R]]
            elif kind==2:v=np.arange(6)*4*np.pi/5-np.pi/2;q=[np.c_[np.cos(v)*R*.8,np.sin(v)*R*.8]]
            elif kind==3:q=[np.c_[np.cos(u*2*np.pi*1.08)*R*z,np.sin(u*2*np.pi*1.08)*R*z]+np.array(o) for z,o in((.55,(0,0)),(.25,(R*.7,-R*.5)),(.16,(R*.2,-R*.85)))]
            elif kind==4:v=u*2*np.pi;q=[np.c_[R*.62*np.cos(v),R*.34*np.sin(v)],np.array([[R*.6,0],[R,-R*.32],[R*.92,0],[R,R*.32],[R*.6,0]]),np.c_[-R*.32+R*.05*np.cos(v),-R*.08+R*.05*np.sin(v)],np.c_[-R*.05+R*.10*np.cos(v*.5-1.57),R*.16*np.sin(v*.5-1.57)]]
            else:q=[np.array([[-R*.7,z*R*.34],[R*.7,z*R*.34-R*.1]]) for z in(-1,0,1)]+[np.array([[z*R*.34,-R*.7],[z*R*.34+R*.1,R*.7]]) for z in(-1,0,1)]
            for l in q:
                l=l@np.array([[np.cos(a0),np.sin(a0)],[-np.sin(a0),np.cos(a0)]])+np.array([x,y]);l=l+r.normal(0,1.1,l.shape)
                for oy in(-T,0,T):cv2.polylines(im,[np.round((l+[0,oy])*16).astype(np.int32)],False,255,3,cv2.LINE_AA,4)
        _N[k]=cv2.GaussianBlur(im.astype(np.float32)/255,(0,0),.7)
    return _N[k]
def pen(s):
    b=s.b;sd=int(np.floor(s.t*10));sc=b*170;pap=hx('#fbf6e6')*(1+.012*grain(14)[...,None])*(1-.05*np.clip(roll(fbm(H,W,700,8,3),-sc)-.5,0,1)[...,None]);Y=(YY+sc)%54;ln=np.clip(1.3-np.abs(Y-27),0,1)*.55;im=mix(pap,hx('#9fc4e4'),ln);im=mix(im,hx('#ef9a94'),np.clip(1.6-np.abs(XX-128),0,1)*.75)
    yh=((YY+sc)%860)-430;r=np.hypot(XX-52,yh);im=im*(1-.45*np.clip((26-r)/3,0,1)*np.clip((r-17)/6,0,1))[...,None];im=mix(im,hx('#d9d2c2'),np.clip(22-r,0,1))
    blue,red,blk=hx('#2546b8'),hx('#e0463f'),hx('#1c2c74');D=scrib(3);yo=int(sc)%2600;d=np.concatenate([D[yo:],D[:yo]])[:H];im=mix(im,blue,wob(d,sd,1.3)*.55)
    def hatch(ang,sp,th,seed):
        c_,s_=np.cos(np.radians(ang)),np.sin(np.radians(ang));dx,dy=boil(seed,3.4,46);p=((XX+dx*1.3)*c_+(YY+dy*1.3)*s_)/sp;return np.clip((th-np.abs(p-np.round(p))*sp)*1.0+.5,0,1)
    gr=np.clip(.80+.10*grain(15),.35,1)                                                       # ink that skips on the paper grain
    def lay(im,lb,col,tone,hero,le=None):
        m=(lb!=0).astype(np.uint8)
        if not m.any():return im
        mm=wob(soft(m,.8),sd,2.0);im=mix(im,hx('#fffcf2'),mm);L=lab(col);t=G(tone,3.)
        warm=(L[...,1]>14)&(L[...,0]<86);dark=L[...,0]<34;cool=(L[...,2]<-8)&~dark;mid=(L[...,0]<80)&~warm&~cool&~dark
        fill=np.where(dark,.05,np.where(cool,.50,np.where(warm,.52,np.where(mid,.74,.93))))*np.clip(t,.6,1.12);fill=G(fill.astype(np.float32),.8)
        h1=hatch(38,8.5,2.0,sd)*np.clip((.90-fill)*5,0,1);h2_=hatch(-46,8.5,1.9,sd+1)*np.clip((.66-fill)*6,0,1);h3=hatch(4,6.5,2.2,sd+2)*np.clip((.36-fill)*8,0,1);h=np.maximum(np.maximum(h1,h2_),h3);ex=np.clip((.20-fill)*7,0,1)*.88;h=np.maximum(h,ex)*mm*gr;w=G(warm.astype(np.float32),.7)[...,None];im=mix(im,red*w+blue*(1-w),np.clip(h,0,1)*.90)
        le=lb if le is None else le;pr=(le!=lb);im=mix(im,mix(np.broadcast_to(blk,(H,W,3)),np.broadcast_to(hx('#fffcf2'),(H,W,3)),(warm|(cv2.dilate(warm.astype(np.uint8),np.ones((9,9)))>0)).astype(np.float32)),wob(soft(pr,.6),sd,2.0));e=edges(le)&(dil(m,1)>0);e2=dil(edges(m.astype(np.int32)),1);k=np.maximum(wob(soft(dil(e,1),.7),sd,2.2),wob(soft(dil(e2,2 if hero else 1),.8),sd+3,2.8,90));k=np.maximum(k,wob(soft(dil(edges(m.astype(np.int32)),1),.7),sd+2,4.5,110)*.55);k=k*(1-.62*np.clip((G(k,5)-.34)/.22,0,1));return mix(im,blk,np.clip(k*1.2,0,1)*np.clip(gr*1.12,0,1))
    fr=np.where(s.front,s.lab_,0);bk=np.where(s.cr&~s.front,s.lab_,0);im=lay(im,bk,s.rgb,s.tone,False);im=lay(im,s.hl,s.hc,s.ht,True,s.he);im=lay(im,fr,s.rgb,s.tone,False);v=1-.12*np.clip((np.hypot((XX-540)/760,(YY-960)/1250)-.75),0,1);return im*v[...,None]
# ------------------------------------------------------------------ 7 stained glass
def voro(px_,py_,pts,chunk=24):
    """nearest and second nearest seed for the given pixels"""
    d1=np.full(px_.shape,1e9,np.float32);d2=d1.copy();i1=np.zeros(px_.shape,np.int32);i2=i1.copy()
    for i,(x,y) in enumerate(pts):
        d=np.hypot(px_-x,py_-y).astype(np.float32);a=d<d1;c=(~a)&(d<d2);d2=np.where(a,d1,np.where(c,d,d2));i2=np.where(a,i1,np.where(c,i,i2));d1=np.where(a,d,d1);i1=np.where(a,i,i1)
    return i1,d2-d1
def glass(s,ids=False):
    b=s.b;q=2;h,w=H//q,W//q;yy,xx=YY[::q,::q],XX[::q,::q];cx,cy=540.,860.;r=np.hypot(xx-cx,yy-cy);a=np.arctan2(yy-cy,xx-cx)+b*.05;ringw=np.array([0,250,400,560,740,950,1200,1500,1900.]);ri=np.searchsorted(ringw,r)-1;n=np.array([8,8,16,16,24,24,32,32,32])[ri.clip(0,8)];ph=np.where(ri%2==0,.5,0.);ai=np.floor(a/(2*np.pi)*n+ph).astype(np.int32);fa=(a/(2*np.pi)*n+ph)-ai;da=np.minimum(fa,1-fa)*2*np.pi*r/n;dr=np.minimum(r-ringw[ri.clip(0,8)],ringw[(ri+1).clip(0,8)]-r)
    # petals inside each pane
    pet=np.abs(fa-.5)*2;pr=(r-ringw[ri.clip(0,8)])/(ringw[(ri+1).clip(0,8)]-ringw[ri.clip(0,8)]+1e-3);pf=np.sqrt(np.clip(1-pet**2,0,1));ins=(pr<pf*.86).astype(np.int32);dp=np.abs(pr-pf*.86)*np.minimum(150.,(ringw[(ri+1).clip(0,8)]-ringw[ri.clip(0,8)]));bid=ri*1000+(ai%64)*2+ins;bd=np.minimum(np.minimum(da,dr),dp)
    K=np.array([hx(c) for c in('#0d3b9e','#1763d6','#1496d8','#17c3cf','#5b3fb8','#e0477a','#ffb02e','#12a58c')]);rs=np.random.default_rng(4).random((9,2,4));kk=np.zeros(bid.shape,np.int32);seq=[[6,0],[1,3],[0,2],[4,1],[1,5],[0,3],[2,4],[0,1],[1,2]];R_=ri.clip(0,8);sq=np.array(seq);kk=sq[R_,ins];alt=(ai%4==0)&(ins==1)&(R_%2==0);kk=np.where(alt,6,kk);col=K[kk].astype(np.float32);jit=np.random.default_rng(7).random(20000).astype(np.float32);col=col*(.78+.42*jit[(bid*37)%20000])[...,None]
    lb=s.labe[::q,::q];ob=s.obj[::q,::q]
    # the photo heroes are cut into panes that travel with them ; animals keep one pane per part
    c0,c1=np.cos(np.radians(-s.d['tilt'])),np.sin(np.radians(-s.d['tilt']));hxp,hyp=540+s.d['x']*495.75,960-(s.d['z']-.28)*495.75;lx=(xx-hxp)*c0-(yy-hyp)*c1;ly=(xx-hxp)*c1+(yy-hyp)*c0;rr=np.random.default_rng(12);pts=[(-190+i*96+rr.uniform(-26,26)+(j%2)*48,-720+j*100+rr.uniform(-28,28)) for j in range(11) for i in range(5)]
    hm=s.h[::q,::q];ys,xs=np.where(hm);vid=np.zeros(hm.shape,np.int32);vd=np.full(hm.shape,99.,np.float32)
    if len(ys):
        y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;i1,dd=voro(lx[y0:y1,x0:x1],ly[y0:y1,x0:x1],pts);big=np.isin((-lb[y0:y1,x0:x1]-1)%100,[IX['mint'],IX['lid'],IX['plush'],IX['red']])&(lb[y0:y1,x0:x1]<0);vid[y0:y1,x0:x1]=np.where(big,i1+1,0);vd[y0:y1,x0:x1]=np.where(big,dd*.5,99)
    c=s.col[::q,::q];Lb=lab(c);hh=s.h[::q,::q];Lb[...,1:]*=np.where(hh,2.0,1.55)[...,None];wt=(np.abs(Lb[...,1])+np.abs(Lb[...,2]))<26;Lb[...,0]=np.where(wt,np.minimum(Lb[...,0],84),np.where(hh,Lb[...,0]*.84,Lb[...,0]*.90));cc=cv2.cvtColor(Lb,cv2.COLOR_LAB2RGB).clip(0,1)*(.86+.28*jit[(vid*53+np.abs(lb)*7)%20000])[...,None];cc=cc*np.clip(.55+.5*s.light[::q,::q],.6,1.15)[...,None];col=np.where(ob[...,None],cc,col);bid=np.where(ob,lb*1000-vid,bid)
    e=edges(bid)|edges(lb);out=edges(ob.astype(np.int32));dist=cv2.distanceTransform((~e).astype(np.uint8),cv2.DIST_L2,5)*q;dist2=cv2.distanceTransform((~out).astype(np.uint8),cv2.DIST_L2,5)*q;up=lambda z,i=cv2.INTER_LINEAR:cv2.resize(z.astype(np.float32),(W,H),interpolation=i);D=np.minimum(up(dist),up(dist2)-3.2);lw=5.2;D=cv2.GaussianBlur(D,(0,0),1.1)
    C_=cv2.GaussianBlur(up(col),(0,0),1.0)
    # light through hand made glass
    f1=roll(fbm(H,W,34,51,3),b*20);f2=fbm(H,W,240,52,3);gx=cv2.Sobel(f1,cv2.CV_32F,1,1,ksize=3);tr=.72+.42*f2+.55*np.clip(gx,-.4,.6);R1=np.hypot(XX-540,YY-700);glow=1.22-.62*np.clip(R1/1250,0,1);bright=C_*tr[...,None]*glow[...,None]*1.28;bright=bright*(.62+.38*np.clip(D/20,0,1))[...,None]
    # lead : rounded, with a cool glint
    p=np.clip(D/lw,0,1);hgt=np.sqrt(1-p*p);nx,ny=cv2.Sobel(hgt,cv2.CV_32F,1,0,ksize=5)/16,cv2.Sobel(hgt,cv2.CV_32F,0,1,ksize=5)/16;sp=np.clip(-(nx*.5+ny*.8)*1.9,0,1);lead=hx('#1a1d2b')*(.55+.6*hgt[...,None])+sp[...,None]*np.array([.55,.60,.70],np.float32);m=np.clip((lw-D)*.8+.2,0,1);im=mix(bright,lead,m)
    bl=cv2.resize(np.clip(cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA)-.62,0,1),(W//4,H//4));bl=cv2.GaussianBlur(bl,(0,0),9)*.8+cv2.GaussianBlur(bl,(0,0),30)*.8;im=im+cv2.resize(bl,(W,H))*.7;return (im,bid,m) if ids else im

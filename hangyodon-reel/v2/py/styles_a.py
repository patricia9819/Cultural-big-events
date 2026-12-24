# paper cut / pixels / bricks
from scene import *;from scene import _N
def grain(seed=1):
    k='grain%d'%seed
    if k not in _N:
        r=np.random.default_rng(seed);n=r.normal(0,1,(H,W)).astype(np.float32);f=cv2.GaussianBlur(n,(0,0),sigmaX=5,sigmaY=.7)*2.6+cv2.GaussianBlur(r.normal(0,1,(H,W)).astype(np.float32),(0,0),sigmaX=.7,sigmaY=5)*2.6+cv2.GaussianBlur(n,(0,0),1.1)*1.2;_N[k]=f
    return _N[k]
# ------------------------------------------------------------------ 1 paper
def reef(i,scroll,side):
    """edge of paper sheet i on one side, as x offsets per row"""
    r=np.random.default_rng(100+i*2+side);y=np.arange(H,dtype=np.float32)+scroll;P=2600.;a=np.zeros(H,np.float32)
    for q in range(1,7):a+=np.sin(2*np.pi*q*y/P*(1 if q<3 else 2)+r.random()*6.28)*(1/(.6+q*.55))*r.uniform(.5,1)
    return a
def paper(s):
    b,t=s.b,s.t;K=['#0f3f73','#175c93','#1f7cae','#33a0c3','#63c3d2','#9fdfe0'];im=np.empty((H,W,3),np.float32);yy=np.linspace(0,1,H,dtype=np.float32)[:,None];im[:]=hx('#d9f5ec')
    X=np.arange(W,dtype=np.float32)[None];g=grain(1)
    im=im*(1+.012*g[...,None])
    # sheets : far (light, narrow opening) to near (dark, wide opening)
    for j in range(6):
        i=5-j;depth=j/5.;sc=(b-6)*(150+150*depth*1.5)*.9;amp=64+34*depth;inset=(.40-.085*j)*W
        L=inset+amp*reef(i,sc,0);R=W-inset+amp*reef(i,sc,1)
        # little scallops, like cut with small scissors
        yq=np.arange(H,dtype=np.float32)+sc;L=L+15*np.abs(np.sin(yq/(38+6*j)+i));R=R-15*np.abs(np.sin(yq/(41+5*j)+2*i))
        d=np.minimum(X-L[:,None],R[:,None]-X);m=np.clip(.5-d,0,1).astype(np.float32);sh=G(shift(m,10+4*j,20+6*j),10+5*j)*(.24+.10*depth);im=im*(1-sh[...,None]*np.array([.95,.80,.62],np.float32));gg=roll(g,-sc)
        c=hx(K[i])*(1+.022*gg[...,None]);edge=np.clip(1-np.abs(d+2.4)/2.2,0,1)*.55;c=c+(1-c)*edge[...,None]*.55
        im=mix(im,c,m)
        if j==3:                                                                                   # cut-out bubbles float between the sheets
            r=np.random.default_rng(6)
            for q in range(22):
                x=r.uniform(.12,.88)*W;y=(r.random()*2400-(b*260*(.6+r.random())))%2400-200;ra=r.uniform(9,30);v=np.zeros((H,W),np.uint8);cv2.circle(v,(int(x*8),int(y*8)),int(ra*8),255,max(3,int(ra*.34)),cv2.LINE_AA,3);y0,y1,x0,x1=[int(np.clip(z_,0,l_)) for z_,l_ in((y-70,H),(y+80,H),(x-70,W),(x+80,W))]
                if y1-y0<4 or x1-x0<4:continue
                w=v[y0:y1,x0:x1].astype(np.float32)/255;p=im[y0:y1,x0:x1];p=p*(1-G(shift(w,6,9),4)[...,None]*.35);im[y0:y1,x0:x1]=mix(p,hx('#f6fffb'),w)
    ang=np.arctan2(np.arange(H,dtype=np.float32)[:,None]+500,X-W*.40)
    # animals behind, hero, animals in front : each a paper sticker with a cream rim
    fr=np.where(s.front,s.lab_,0)
    def lay(im,lab_,col,rim,sh1,seed):
        m=(lab_!=0).astype(np.uint8)
        if not m.any():return im
        o=soft(dil(m,rim),.8);im=im*(1-G(shift(o,14*sh1,24*sh1),15*sh1)[...,None]*np.array([.52,.44,.34],np.float32));im=mix(im,hx('#fffaf0')*(1+.02*grain(seed)[...,None]),o)
        f=lab_.astype(np.float32);e=edges(lab_);sd=(f!=shift(f,4,5))&(m>0);sd=G(sd.astype(np.float32),2.0)*.30;hi=(f!=shift(f,-2,-2))&(m>0);c=col*(1+.030*grain(seed)[...,None])*(1-sd[...,None])+G(hi.astype(np.float32),.8)[...,None]*.12
        for q in range(3):c[...,q]=np.where(m>0,c[...,q],0)
        a=soft(m,.8);cc=np.dstack([G(c[...,q]*m,.8) for q in range(3)])/np.maximum(a,.05)[...,None];return mix(im,cc,np.clip(a*1.15-.08,0,1))
    bk=np.where(s.cr&~s.front,s.lab_,0);im=lay(im,bk,s.rgb,4,.6,2);im=lay(im,s.hl,s.hc,6,1.,3);im=lay(im,fr,s.rgb,5,1.5,4)
    return im
# ------------------------------------------------------------------ 2 pixels
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],np.float32)/16
SPR={'coin':["..oooo..",".oyyyyo.","oywyyyyo","oywyayyo","oywyayyo","oyyyayyo",".oyyyyo.","..oooo.."],'heart':[".oo.oo..","orrorro.","orwrrro.","orrrrro.",".orrro..","..oro...","...o....","........"],'fish':["...ooo....o.",".oobbboo.obo","obwbbbbboobo","obkbbbbbbbbo",".obbbbboo.bo","..oooo....o."],'star':["...o...","...o...",".o.w.o.","oowwwoo",".o.w.o.","...o...","...o..."]}
SPC=dict(o='#1b2350',y='#ffcf3f',w='#ffffff',a='#e39a1b',r='#ff5a5f',b='#ff9d6c',k='#1b2350',g='#59d6a0')
def px(im,name,x,y,flip=False,cm=None):
    s=SPR[name]
    for j,row in enumerate(s):
        for i,ch in enumerate(row):
            if ch=='.':continue
            xx_=int(x)+(len(row)-1-i if flip else i);yy_=int(y)+j
            if 0<=yy_<im.shape[0] and 0<=xx_<im.shape[1]:im[yy_,xx_]=hx((cm or {}).get(ch,SPC[ch]))
def pixel(s,q=8):
    b=s.b;h,w=H//q,W//q;yy,xx=np.mgrid[0:h,0:w];im=np.empty((h,w,3),np.float32);B=np.tile(BAY,(h//4+1,w//4+1))[:h,:w]
    R=np.array([hx(c) for c in('#1a2a6c','#1f3f8f','#2660b4','#2f86d6','#45aeea','#74d3f2')]);v=(1-yy/h)*4.2+.8+.5*np.sin(xx/w*3.1);v=v+(B-.5)*.95;im=R[np.clip(np.round(v),0,5).astype(int)]
    # chunky light shafts
    f=int(b*8);ray=((xx+yy*.55-f*.5)%44<9)&(yy<h*.8)&(B>yy/h*1.1);im[ray]=im[ray]*.72+hx('#a8ecff')*.28
    # two parallax reefs of blocks on both sides
    for lay,(sp,c0,c1,wd,sd) in enumerate(((9,'#2351a3','#3b74c9',22,3),(17,'#15306f','#2a56a8',12,8))):
        r=np.random.default_rng(sd);T=360;pl=np.repeat(r.integers(2,wd,T//6),6);pr=np.repeat(r.integers(2,wd,T//6),6);o=int(np.floor(b*sp*1.0))
        l=pl[(yy[:,0]+o)%T][:,None];rr=pr[(yy[:,0]+o+77)%T][:,None];m=(xx<l)|(xx>=w-rr);im[m]=hx(c0);e=m&(((xx==l-1))|(xx==w-rr));im[e]=hx(c1);te=m&~np.roll(m,1,0);im[te]=hx(c1);dot=m&(((xx*7+((yy+o)//2)*13)%29)==0);im[dot]=hx(c1)
    r=np.random.default_rng(4)
    for i in range(26):
        x=r.integers(4,w-4);y=int((r.random()*h*1.2-np.floor(b*(9+r.random()*12)))%(h*1.2)-h*.1);z=int(r.integers(1,4));cv2.rectangle(im,(int(x),y),(int(x)+z,y+z),tuple(map(float,hx('#c9f6ff'))),1 if z>1 else -1)
    # small passing fish, coins that the cup collects
    for i in range(5):
        dr=1 if i%2 else -1;x=int((i*37+np.floor(b*(13+3*i))*dr)%(w+30))-15;y=int(34+i*43+3*np.sin(b*2+i));px(im,'fish',x,y,dr<0,{'b':('#ff9d6c','#ffd166','#7ae7c7','#ff8fb1','#c3a6ff')[i]})
    a=G(s.obj.astype(np.float32),q*.30)[q//2::q,q//2::q]>.5
    # majority colour per block
    cc=cv2.resize((s.col*s.obj[...,None]).astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);aa=cv2.resize(s.obj.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);ctr_=s.col[q//2::q,q//2::q];tn=cv2.resize(s.light.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA)
    dark=cv2.erode(cv2.cvtColor(s.col,cv2.COLOR_RGB2GRAY)*s.obj+(~s.obj)*1.,np.ones((3,3)));use=ctr_.copy();lv=np.where(tn+(B-.5)*.16<.84,.80,np.where(tn+(B-.5)*.16>1.12,1.10,1.));use=np.clip(use*lv[...,None],0,1)
    m=aa>.5;im=np.where(m[...,None],use,im);o=cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3)))>0;im[o&~m]=hx('#1b2350')
    # coins on a line through the cup, with a sparkle when taken
    cx,cy=int((540+s.d['x']*495.75)/q),int((960-(s.d['z']-.28)*495.75)/q)
    for i in range(12):
        bt=12.0+i*.5;y=cy+42+int((bt-b)*34);x=w//2-4+int(9*np.sin(bt*1.6))
        if b<bt and y<h+8:
            ph=int(b*8+i)%4;nm='coin';px(im,nm,x,y)
            if ph==3:im[max(0,y):max(0,y+8),x+2:x+6]=im[max(0,y):max(0,y+8),x+2:x+6]
        elif 0<=b-bt<.42:
            k=(b-bt)/.42
            for a_ in range(8):
                rx,ry=x+4+np.cos(a_*np.pi/4)*k*17,cy+44+np.sin(a_*np.pi/4)*k*17;yy_,xx_=int(ry),int(rx)
                if 0<=yy_<h-1 and 0<=xx_<w-1:im[yy_:yy_+2,xx_:xx_+2]=hx('#fff3b0')
    for i in range(3):px(im,'heart',4+i*9,32)
    out=cv2.resize(im.astype(np.float32),(W,H),interpolation=cv2.INTER_NEAREST);k=np.ones((H,W),np.float32);k[::q]*=.93;k[:,::q]*=.93;k[1::q]*=1.03;return out*k[...,None]
# ------------------------------------------------------------------ 3 bricks
BRK=['#a4e0dc','#7db1dc','#4a86c2','#fff4e4','#35343d','#f08c80','#f3a9b2','#e2473c','#ffc650','#59b58f','#c9d2da','#f3d3a6','#1d4f9e','#2a6fc4','#3f97dd','#69c1ea','#8fd6cd']
BRK=np.array([hx(c) for c in BRK],np.float32);BLB=lab(BRK[None])[0]
def studs(q):
    k='stud%d'%q
    if k not in _N:
        ss=8;n=q*ss;y,x=np.mgrid[0:n,0:n].astype(np.float32);u,v=(x+.5)/n*2-1,(y+.5)/n*2-1;r=np.hypot(u,v);R=.62;m=np.clip((R-r)*n/2/ss+.5,0,1);rim=np.exp(-((r-R*.93)/.09)**2);li=(-u*.62-v*.78)/np.maximum(r,1e-3);l=np.ones_like(r);l=l*(1-.30*np.exp(-(np.maximum(0,np.hypot(u-.17,v-.24)-R*.92)/.16)**2)*(1-m));l=l+m*(.045+rim*li*.30);e=np.minimum(1-np.abs(u),1-np.abs(v));l=l*(1-.32*np.exp(-(e/.035)**2));l+=.10*np.exp(-((1+v-.075)/.03)**2)*(1-m)+.07*np.exp(-((1+u-.075)/.03)**2)*(1-m);l=cv2.resize(l,(q,q),interpolation=cv2.INTER_AREA);_N[k]=l
    return _N[k]
def brick(s,q=15):
    b=s.b;h,w=H//q,W//q;yy,xx=np.mgrid[0:h,0:w];sc=int(np.floor(b*6));Y=yy+sc
    # wall of waves and round corals built from plates
    v=np.sin(xx*.33+Y*.10)+np.sin(xx*.13-Y*.21+1.3)*.9+.55*np.sin(Y*.33);idx=np.clip(np.round(1.6+v*.75-yy/h*.8+.5),0,3).astype(int);base=BRK[12:16][idx];r=np.random.default_rng(3);hh=np.zeros((h,w),np.float32)
    for i in range(12):
        cx=(r.integers(-1,9) if i%2 else r.integers(w-8,w+2));cy=(r.integers(0,170)-sc*1.0)%170-30;R=r.uniform(3,6.5);d=np.hypot(xx-cx,yy-cy);m=d<R;c=[5,8,6,9,3,16][i%6];base=np.where(m[...,None],BRK[c],base);hh=np.where(m,1,hh);m2=(d<R*.55);base=np.where(m2[...,None],BRK[[8,3,3,8,5,6][i%6]],base);hh=np.where(m2,2,hh)
    aa=cv2.resize(s.obj.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);m=aa>.48
    # each plate takes the colour that wins most of its area ; small features (pupils, lips, fins) get extra votes
    small=cv2.resize(s.col,(W//2,H//2),interpolation=cv2.INTER_NEAREST);cc=lab(small);kk=np.zeros(cc.shape[:2],np.uint8);bd=np.full(cc.shape[:2],1e9,np.float32)
    for i in range(12):dd=((cc-BLB[i])**2*np.array([.6,1,1],np.float32)).sum(2);z=dd<bd;bd[z]=dd[z];kk[z]=i
    kk[~s.obj[::2,::2]]=255;V=np.stack([cv2.resize((kk==i).astype(np.float32),(w,h),interpolation=cv2.INTER_AREA)*(1.9 if i==4 else 1.5 if i in(2,5,6) else 1.12 if i==3 else 1.) for i in range(12)],2);k=V.argmax(2);im=np.where(m[...,None],BRK[k],base);hh=np.where(m,3,hh)
    rnd=np.random.default_rng(8).random((400,w)).astype(np.float32);jit=.955+.09*rnd[(Y%400).clip(0,399),xx];jit=np.where(m,.965+.07*rnd[yy,xx],jit);im=im*jit[...,None]
    out=np.repeat(np.repeat(im,q,0),q,1)[:H,:W].astype(np.float32);S=np.tile(studs(q),(h,w));S=S[:H,:W];HH=np.repeat(np.repeat(hh,q,0),q,1).astype(np.float32)
    # taller stacks throw a shadow and show their side
    sh=np.zeros_like(HH);
    for st in(4,8,12,16,21):sh=np.maximum(sh,np.clip(shift(HH,st*.75,st,0)-HH,0,3)*(1 if st<=20 else .6))
    sh=cv2.GaussianBlur(np.clip(sh,0,2)/2,(0,0),2.4);out=out*S[...,None]*(1-.46*sh[...,None]);ed=(HH>shift(HH,-3,-3,0)+.5);out=out*(1+.12*ed[...,None]);lo=(HH>shift(HH,3,4,0)+.5);out=out*(1-.0*lo[...,None])
    sp=np.linspace(1.10,.84,H,dtype=np.float32)[:,None,None];return out*sp

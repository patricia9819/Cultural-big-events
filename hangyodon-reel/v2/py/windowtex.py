# what is outside the window : a drenched grey city / a clear morning
import cv2,numpy as np
O='@ROOT@/v2/tex/doc/';W,H=1800,1350;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def city(sky0,sky1,cols,win,seed=4):
    r=np.random.default_rng(seed);t=(yy/H)[...,None];im=hx(sky0)*(1-t)+hx(sky1)*t
    for lay,c in enumerate(cols):
        x=-40;base=H
        while x<W+40:
            w=int(r.integers(90,230));h=int((.20+.16*lay+r.random()*.30)*H*(.95-.12*lay));y=base-h;im[max(0,y):base,max(0,x):x+w]=hx(c)*(1+r.normal(0,.02))
            if win and lay>0:
                for wy in range(y+26,base-10,42):
                    for wx in range(x+18,x+w-26,34):
                        if r.random()<.55:im[wy:wy+20,max(0,wx):wx+16]=hx(win)*(.75+.25*r.random())
            x+=w+int(r.integers(-6,26))
    return im
rain=city('#8f9aa6','#aab3bb',['#8a94a0','#78828f','#666f7d'],'#c7ccd0');fog=np.clip((yy/H-.15)/.85,0,1)[...,None];rain=G(rain*(1-.35*fog)+hx('#a3adb6')*.35*fog,9)
r=np.random.default_rng(9);h=np.zeros((H,W),np.float32)
def drop(x,y,rx,ry):
    x0,x1,y0,y1=int(max(0,x-rx-2)),int(min(W,x+rx+3)),int(max(0,y-ry-2)),int(min(H,y+ry+3))
    if x1<=x0 or y1<=y0:return
    Y,X=np.mgrid[y0:y1,x0:x1];d=((X-x)/rx)**2+((Y-y)/(ry*(1+.25*np.sign(y-Y)*-1)))**2;b=np.sqrt(np.clip(1-d,0,1))*rx;h[y0:y1,x0:x1]=np.maximum(h[y0:y1,x0:x1],b)
for i in range(2600):drop(r.random()*W,r.random()*H,*(lambda s:(s,s*(1+.3*r.random())))(1.2+r.gamma(1.4,1.5)))
for i in range(150):
    s=6+r.gamma(2,2.6);x,y=r.random()*W,r.random()*H;drop(x,y,s,s*1.25)
    if r.random()<.45:
        for k in range(int(r.integers(4,16))):y-=s*(1.1+.8*r.random());x+=r.normal(0,1.2);drop(x,y,max(1.4,s*(.55-.03*k)*r.random()+.8),max(1.6,s*.5*r.random()+1))
def wet(bg,h):
    hs=G(h,.8);gx=cv2.Sobel(hs,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(hs,cv2.CV_32F,0,1,ksize=3)/8;m=np.clip(hs/1.2,0,1);k=70.
    w=cv2.remap(bg.astype(np.float32),(xx-gx*k).clip(0,W-1),(yy-gy*k-hs*3).clip(0,H-1),cv2.INTER_LINEAR);l=1+np.clip(gy*.42,-.45,.5)-np.clip(hs*.0,0,.2);sp=np.clip((-gx-gy*1.3)-.75,0,1)*.55
    return bg*(1-m[...,None])+(w*l[...,None]+sp[...,None])*m[...,None]
cv2.imwrite(O+'win_rain_bg.png',(rain[...,::-1].clip(0,1)*255).astype(np.uint8));cv2.imwrite(O+'win_rain.png',(wet(rain,h)[...,::-1].clip(0,1)*255).astype(np.uint8))
sunny=city('#7cc7ee','#d9f1f7',['#c9e4ee','#a9d3e6','#8fc3dd'],'#fff6dc');m=np.zeros((H,W),np.float32);r=np.random.default_rng(2)
for cx,cy,s in((330,300,1.2),(1180,190,1.0),(1500,470,.8),(760,520,.6)):
    for k in range(9):cv2.circle(m,(int(cx+(k-4)*46*s+r.normal(0,8)),int(cy-abs(np.sin(k*1.1))*46*s)),int((40+34*r.random())*s),1.,-1,cv2.LINE_AA)
    cv2.rectangle(m,(int(cx-190*s),int(cy)),(int(cx+190*s),int(cy+58*s)),1.,-1)
m=G(m,3);sunny=sunny*(1-m[...,None]*.95)+m[...,None]*.95;cv2.imwrite(O+'win_sun.png',(G(sunny,3)[...,::-1].clip(0,1)*255).astype(np.uint8))

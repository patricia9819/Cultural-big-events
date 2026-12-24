# printed matter for the set : documents, calendar pages, screen, rainy window.  No readable text except the calendar word.
import cv2,numpy as np,sys
sys.path.insert(0,'@ROOT@/v2/py')
from glyph import word
O='@ROOT@/v2/tex/doc/';hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
def save(n,im): cv2.imwrite(O+n,(im[...,::-1].clip(0,1)*255+.5).astype(np.uint8))
def aa(im,f,col,ss=4):
    h,w=im.shape[:2];m=np.zeros((h*ss,w*ss),np.uint8);f(m,ss);a=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255;im[:]=im*(1-a[...,None])+np.array(col,np.float32)*a[...,None]
def rr(m,x0,y0,x1,y1,r,v=255):
    x0,y0,x1,y1,r=[int(q) for q in(x0,y0,x1,y1,r)];cv2.rectangle(m,(x0+r,y0),(x1-r,y1),v,-1);cv2.rectangle(m,(x0,y0+r),(x1,y1-r),v,-1)
    for a,b in((x0+r,y0+r),(x1-r,y0+r),(x0+r,y1-r),(x1-r,y1-r)): cv2.circle(m,(a,b),r,v,-1)
ink=hx('#5a6270');lite=hx('#aab2bd')
for k in range(8):
    r=np.random.default_rng(20+k);W,H=700,990;im=np.ones((H,W,3),np.float32)*hx('#fbf9f4')
    aa(im,lambda m,s:rr(m,60*s,58*s,(60+150+r.integers(0,120))*s,80*s,8*s),hx(['#ee5f55','#5b9ccc','#3f4957','#f2b84b'][k%4]));aa(im,lambda m,s:rr(m,(W-150)*s,56*s,(W-60)*s,84*s,6*s),lite)
    y=118
    while y<H-90:
        t=r.random()
        if t<.55 or y>H-300:
            n=r.integers(3,7)
            def lines(m,s,y=y,n=n):
                for i in range(n):
                    x=60
                    end=W-60 if i<n-1 else 60+r.integers(160,420)
                    while x<end-14:
                        w=int(r.integers(14,58));w=min(w,end-x)
                        if w<8:break
                        rr(m,x*s,(y+i*22)*s,(x+w)*s,(y+i*22+9)*s,4*s);x+=w+9
            aa(im,lines,ink*.9+.1);y+=n*22+20
        elif t<.8:
            rows=r.integers(4,7);hh=rows*30
            def grid(m,s,y=y,rows=rows):
                for i in range(rows+1): cv2.line(m,(60*s,(y+i*30)*s),((W-60)*s,(y+i*30)*s),255,2*s)
                for j in range(6): cv2.line(m,(int(60+j*(W-120)/5)*s,y*s),(int(60+j*(W-120)/5)*s,(y+rows*30)*s),255,2*s)
            aa(im,lambda m,s,y=y:rr(m,60*s,y*s,(W-60)*s,(y+30)*s,1),hx('#dfe6ec'));aa(im,grid,lite)
            def cells(m,s,y=y,rows=rows):
                for i in range(rows):
                    for j in range(5):
                        if r.random()<.86:x=60+j*(W-120)/5+14;rr(m,x*s,(y+i*30+10)*s,(x+r.integers(24,80))*s,(y+i*30+20)*s,4*s)
            aa(im,cells,ink);y+=hh+26
        else:
            hh=170;n=9;v=r.random(n)*.75+.2
            def bars(m,s,y=y,v=v):
                for i in range(n):x=80+i*(W-160)/n;rr(m,x*s,(y+hh-v[i]*hh)*s,(x+38)*s,(y+hh)*s,5*s)
            aa(im,bars,hx(['#7db7d6','#f29a90','#a9b4c0'][k%3]));aa(im,lambda m,s,y=y:cv2.line(m,(60*s,(y+hh)*s),((W-60)*s,(y+hh)*s),255,3*s),ink);y+=hh+28
    im+=(cv2.GaussianBlur(r.normal(0,1,(H,W)).astype(np.float32),(0,0),1.2)*.012)[...,None];save(f'doc{k}.png',im)
# calendar : cheerful weekend page + the Monday page
W,H=900,1000
def page(top,bg): im=np.ones((H,W,3),np.float32)*hx(bg);aa(im,lambda m,s:rr(m,0,0,W*s,150*s,1),hx(top));return im
def dots(im,hot,c1,c2):
    for i in range(35):
        x,y=150+(i%7)*100,700+(i//7)*56
        if i>=31:break
        aa(im[int(y-24):int(y+24),int(x-40):int(x+40)],lambda m,s:rr(m,22*s,15*s,58*s,33*s,9*s) if i!=hot else cv2.circle(m,(40*s,24*s),21*s,255,-1),hx(c2) if i==hot else hx(c1))
a=page('#ee5f55','#fff8ee')
def sun(m,s):
    cv2.circle(m,(450*s,410*s),118*s,255,-1)
    for i in range(12):
        t=i*np.pi/6;p=[(450+np.cos(t+d)*q,410+np.sin(t+d)*q) for d,q in((-.10,150),(.10,150),(0.0,222))];cv2.fillPoly(m,[(np.array(p)*s).astype(np.int32)],255)
aa(a,sun,hx('#ffc24a'));dots(a,13,'#e6d8c6','#ee5f55');save('cal_sun.png',a)
b=page('#6b7684','#fbfaf6');word(b,'星期一',450,410,268,hx('#39424f'),.985);dots(b,14,'#d5d9de','#39424f');save('cal_mon.png',b)
# monitor : a very serious spreadsheet
W,H=1600,1000;im=np.ones((H,W,3),np.float32)*hx('#f4f7f9');r=np.random.default_rng(3)
aa(im,lambda m,s:rr(m,0,0,W*s,64*s,1),hx('#3f8f7f'),2);aa(im,lambda m,s:[cv2.circle(m,(int(40+i*38)*s,32*s),11*s,255,-1) for i in range(3)],hx('#e8f3ef'),2);aa(im,lambda m,s:rr(m,0,64*s,W*s,124*s,1),hx('#e3eaee'),2)
aa(im,lambda m,s:[rr(m,(30+i*84)*s,80*s,(30+i*84+52)*s,108*s,6*s) for i in range(15)],hx('#b7c3cc'),2)
def g(m,s):
    for i in range(23): cv2.line(m,(0,(124+i*40)*s),(W*s,(124+i*40)*s),255,2*s)
    for j in range(12): cv2.line(m,((70+j*140)*s,124*s),((70+j*140)*s,H*s),255,2*s)
aa(im,lambda m,s:rr(m,0,124*s,W*s,164*s,1),hx('#d6dfe5'),2);aa(im,g,hx('#ccd5dc'),2)
aa(im,lambda m,s:[rr(m,(70+j*140+16)*s,(124+i*40+14)*s,(70+j*140+16+int(r.integers(30,100)))*s,(124+i*40+27)*s,5*s) for i in range(1,22) for j in range(11) if r.random()<.72],hx('#8493a0'),2)
aa(im,lambda m,s:rr(m,760*s,420*s,1420*s,850*s,14*s),hx('#ffffff'),2);v=[.9,.82,.7,.74,.55,.42,.46,.3,.2,.12]
aa(im,lambda m,s:[rr(m,(800+i*58)*s,(800-v[i]*300)*s,(800+i*58+36)*s,800*s,5*s) for i in range(10)],hx('#8fc4de'),2);aa(im,lambda m,s:cv2.polylines(m,[np.array([((818+i*58)*s,(770-v[i]*290)*s) for i in range(10)],np.int32)],False,255,9*s,cv2.LINE_AA),hx('#ee5f55'),2)
save('screen.png',im)
# flip clock cards
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('@ROOT@/v2/fonts/rocknroll.ttf',330)
for t in('09','00','01'):
    c=Image.new('RGB',(520,440),(57,66,79));d=ImageDraw.Draw(c);bb=d.textbbox((0,0),t,font=F);d.text((260-(bb[0]+bb[2])/2,220-(bb[1]+bb[3])/2),t,font=F,fill=(250,246,238));d.rectangle((0,217,520,223),fill=(30,36,44));c.save(O+f'clk{t}.png')

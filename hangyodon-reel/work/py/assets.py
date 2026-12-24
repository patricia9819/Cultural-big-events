import cv2,numpy as np
k=1932/1500
A=cv2.imread('cut/A.png').astype(np.float32)/255;B=cv2.imread('cut/B.png').astype(np.float32)/255
mA=cv2.imread('cut/A_mask.png',0).astype(np.float32)/255
O='hangyodon/public/img/'
def hexc(h): return np.array([int(h[i:i+2],16) for i in (5,3,1)],np.float32)/255
def save(n,im,a):
    out=np.dstack([im.clip(0,1),a.clip(0,1)]);cv2.imwrite(O+n,(out*255+.5).astype(np.uint8))
def poly(shape,pts,off=(0,0),blur=1.0,smooth=True):
    p=np.array(pts,np.float32)
    if smooth:
        # Catmull-Rom closed
        q=[];n=len(p)
        for i in range(n):
            a,b,c,d=p[i-1],p[i],p[(i+1)%n],p[(i+2)%n]
            for t in np.linspace(0,1,10,endpoint=False):
                q.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
        p=np.array(q)
    p=((p-np.array(off))*k*8).astype(np.int32)
    m=np.zeros(shape[:2],np.float32);cv2.fillPoly(m,[p],1.0,lineType=cv2.LINE_AA,shift=3)
    return cv2.GaussianBlur(m,(0,0),blur) if blur else m
# ---------- cup ----------
x0,y0,x1,y1=470,600,1060,1790
c=A[round(y0*k):round(y1*k),round(x0*k):round(x1*k)].copy();m=mA[round(y0*k):round(y1*k),round(x0*k):round(x1*k)].copy()
H,W=c.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32);Y=yy/k+y0;X=xx/k+x0
# silhouette, geometric smoothing
L=np.full(H,np.nan);R=np.full(H,np.nan)
for i in range(H):
    idx=np.where(m[i]>.55)[0]
    if len(idx)>200:L[i],R[i]=idx[0],idx[-1]
rows=np.arange(H)/k+y0
def fit(sel,arr,deg):
    s=sel&~np.isnan(arr);p=np.polyfit(rows[s]-1000,arr[s],deg);r=np.abs(np.polyval(p,rows[s]-1000)-arr[s]);
    s2=np.where(s)[0][r<np.percentile(r,85)];return np.polyfit(rows[s2]-1000,arr[s2],deg)
body=(rows>785)&(rows<1680)
pl,pr=fit(body,L,4),fit(body,R,4)
print('edges',[(r,round(np.polyval(pl,r-1000)/k+x0,1),round(np.polyval(pr,r-1000)/k+x0,1)) for r in (780,1000,1300,1600,1700)])
al=np.zeros((H,W),np.float32)
bl=np.polyval(pl,rows-1000)+3;br=np.polyval(pr,rows-1000)-3
for i in range(H):
    if rows[i]>=768: al[i]=np.clip(xx[i]-bl[i]+.5,0,1)*np.clip(br[i]-xx[i]+.5,0,1)
# bottom ellipse + rounded corners : body ends along an ellipse arc
cxb=(np.polyval(pl,690)+np.polyval(pr,690))/2;rxb=(np.polyval(pr,690)-np.polyval(pl,690))/2-3
yb0=1690;ryb=(1772-yb0)*k;cyb=(yb0-y0)*k
d=np.abs((xx-cxb)/rxb)**2.35+np.clip((yy-cyb)/ryb,0,9)**2.35
al*=np.where(yy>cyb,np.clip((1-d)*ryb*.5+.5,0,1),1)
# lid from mask (cleaned)
lm=cv2.GaussianBlur((m>.6).astype(np.float32),(0,0),2.2);lm=np.clip((lm-.62)/.2,0,1)
topcurve=626+10*((X-766)/255)**2   # lid front rim
lid=lm*(Y<775)*np.clip((Y-topcurve)*k,0,1)
al=np.where(Y<771,lid,np.maximum(al,lid*(Y<776)))
# print mask to remove
pm=np.zeros((H,W),np.uint8)
def ell(cx,cy,rx,ry,ang=0): cv2.ellipse(pm,(int((cx-x0)*k),int((cy-y0)*k)),(int(rx*k),int(ry*k)),ang,0,360,255,-1)
def box(a,b,cc,d): cv2.rectangle(pm,(int((a-x0)*k),int((b-y0)*k)),(int((cc-x0)*k),int((d-y0)*k)),255,-1)
box(616,904,808,1028);ell(606,1170,70,84);ell(769,1183,82,80);box(505,1085,872,1346);box(496,1110,546,1248);box(852,1138,940,1276);box(690,1036,712,1066)
face=pm.copy()
txt=np.zeros_like(pm);cv2.fillPoly(txt,[((np.array([(545,1351),(575,1350),(640,1374),(700,1392),(830,1386),(872,1383),(872,1475),(540,1475)],np.float32)-np.array([x0,y0]))*k).astype(np.int32)],255);cv2.rectangle(txt,(int((605-x0)*k),int((1590-y0)*k)),(int((780-x0)*k),int((1675-y0)*k)),255,-1)
def smoothfill(im,hole,valid):
    # multi-scale normalised convolution
    w=((hole==0)&(valid>.95)).astype(np.float32);out=np.zeros_like(im);have=np.zeros(im.shape[:2],np.float32)
    for s in (6,12,24,48,96,200):
        num=np.dstack([cv2.GaussianBlur(im[...,i]*w,(0,0),s) for i in range(3)]);den=cv2.GaussianBlur(w,(0,0),s)
        f=np.clip((den-.12)/.2,0,1)*(1-have);out+=f[...,None]*num/np.maximum(den,1e-4)[...,None];have+=f
    num=np.dstack([cv2.GaussianBlur(im[...,i]*w,(0,0),300) for i in range(3)]);den=cv2.GaussianBlur(w,(0,0),300)
    return out+(1-have)[...,None]*num/den[...,None]
bodyv=al*(Y>785);lidv=al*(Y<764)
er=lambda a,n:cv2.erode(a,np.ones((n,n)))
illB=smoothfill(c,cv2.bitwise_or(face,txt),er(bodyv,13));illL=smoothfill(c,np.zeros_like(pm),er(lidv,9))
rng=np.random.default_rng(3)
cl=c.copy();fm=cv2.GaussianBlur(face.astype(np.float32)/255,(0,0),3)[...,None]
grain=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),.8)[...,None]*.006
cl=cl*(1-fm)+(illB+grain)*fm
ctr=(bl+br)/2;half=(br-bl)/2;t=((xx-ctr[:,None])/half[:,None]).clip(-1,1)
def shade(t):
    s=.90+.13*np.exp(-((t+.42)/.33)**2)-.17*np.clip((t-.25)/.75,0,1)**1.6-.12*np.clip((-t-.72)/.28,0,1)**1.5
    s+=.07*np.exp(-((t-.93)/.05)**2);return s
sh=shade(t)[...,None]
mint=hexc('#a4e0dc');lidc=hexc('#8cc6e4')
shadow=1-np.clip((t+.2)/1.2,0,1)[...,None]*np.array([.0,.03,.10])   # cool shadow side
tb=mint*sh*shadow;tl=lidc*sh*shadow
# local background with text excluded, iterated
tz=cv2.GaussianBlur((txt>0).astype(np.float32),(0,0),3)
cu=(cl*255).clip(0,255).astype(np.uint8);med=np.dstack([cv2.medianBlur(cu[...,i],75) for i in range(3)]).astype(np.float32)/255
def excess(bg): return (cl[...,2]-bg[...,2])/np.maximum(bg[...,2],.05)
tmask=np.zeros((H,W),np.float32);bg=med
for it in range(3):
    e=excess(bg);tmask=((e>.055)&(txt>0)).astype(np.float32);wt=(1-cv2.dilate(tmask,np.ones((7,7))))*er(al,5)
    num=np.dstack([cv2.GaussianBlur(cl[...,i]*wt,(0,0),16) for i in range(3)]);den=cv2.GaussianBlur(wt,(0,0),16)
    bg=np.where((den>.02)[...,None],num/np.maximum(den,1e-3)[...,None],med)
e=excess(bg);pk=cv2.GaussianBlur(cv2.dilate(np.clip(e,0,1)*(txt>0),np.ones((25,25))),(0,0),14)
ta=np.clip((e/np.maximum(pk,.10)-.30)/.38,0,1)*(txt>0)*(e>.03)
det=np.clip(cl/np.maximum(bg,.02),.85,1.15)*(1-ta[...,None])+ta[...,None]
fs=np.clip(cv2.GaussianBlur(cv2.dilate(face,np.ones((21,21))).astype(np.float32)/255,(0,0),5),0,1)[...,None];det=det*(1-fs)+(1+grain*2)*fs
# keep long-wave product shading (seam at the base) outside the text zone
rel=np.where((Y<769)[...,None],cl/np.maximum(illL,.02)*tl,(det*(1-0)+0)*tb)
low=np.clip(cl/np.maximum(illB,.02),.72,1.2);seam=((Y>1660)|(Y<800))[...,None]
rel=np.where(seam&(Y>=769)[...,None],low*tb,rel)
g=rel.copy();cream=hexc('#fff3e4')*np.clip(sh*1.04,0,1)
g=g*(1-ta[...,None])+cream*ta[...,None]
lg=np.zeros((H,W,3),np.float32)+hexc('#fff3e4');yy0,yy1=round((1335-y0)*k),round((1480-y0)*k);xx0,xx1=round((535-x0)*k),round((880-x0)*k)
save('logo.png',lg[yy0:yy1,xx0:xx1],ta[yy0:yy1,xx0:xx1])
# limit fringe artefacts
lo,hi=tb*.80,tb*1.35
g=np.where(((Y>800)&(ta<.02))[...,None],g.clip(lo,hi),g)
# seam under the lid
save('cup.png',g,al);print('cup',W,H)
# ---------- octopus ----------
ox0,oy0,ox1,oy1=680,235,925,632
o=A[round(oy0*k):round(oy1*k),round(ox0*k):round(ox1*k)].copy();om=mA[round(oy0*k):round(oy1*k),round(ox0*k):round(ox1*k)].copy()
strawm=poly(o.shape,[(747,418),(799,418),(797,520),(797,602),(743,602),(746,520)],(ox0,oy0),.8,False)
om=np.clip((cv2.GaussianBlur(om,(0,0),.7)-.5)/.35,0,1);
h2,w2=om.shape;oy=np.mgrid[0:h2,0:w2][0]/k+oy0;om*=(oy<600)
# straw: neutral bright gradient
oxx=np.mgrid[0:h2,0:w2][1]/k+ox0;st=(oxx-747)/50
isred=np.clip((o[...,2]-o[...,1]-.10)/.10,0,1)
stc=np.dstack([np.clip(.93-.16*np.abs(st-.35)**1.3*2,0,1)*f for f in (.985,.96,1.0)])
sm=strawm*(1-isred);sm=cv2.GaussianBlur(sm,(0,0),.7)
o2=np.power(o,.62);hsv=cv2.cvtColor(o2,cv2.COLOR_BGR2HSV);hsv[...,1]=np.clip(hsv[...,1]*1.30,0,1);hsv[...,2]=np.clip(hsv[...,2]*1.06,0,1);o2=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)
o2=o2*(1-sm[...,None])+stc*sm[...,None];oa=np.maximum(om,strawm*(oy<600))
save('octo.png',o2,oa);print('octo',w2,h2)
# ---------- plush ----------
P=[(1048,480),(1085,462),(1120,453),(1155,450),(1195,460),(1232,484),(1258,518),(1270,560),(1268,605),(1255,650),(1243,682),(1247,705),(1240,730),(1218,742),(1200,752),(1222,768),(1230,795),(1222,828),(1196,864),(1160,882),(1128,884),(1104,893),(1078,888),(1072,876),(1094,862),(1100,836),(1062,832),(1034,834),(1018,858),(1010,876),(985,889),(958,886),(932,868),(914,840),(909,808),(916,782),(930,768),(920,745),(934,718),(956,690),(984,668),(988,650),(980,628),(983,580),(990,545),(1008,512)]
bx=(885,430,1295,915);p=B[round(bx[1]*k):round(bx[3]*k),round(bx[0]*k):round(bx[2]*k)].copy();pa=poly(p.shape,P,bx[:2],.9)
# tame plastic glints
gray=cv2.cvtColor((p*255).astype(np.uint8),cv2.COLOR_BGR2GRAY);th=cv2.morphologyEx(gray,cv2.MORPH_TOPHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23)))
sat=p.max(2)-p.min(2);gl=((th>34)&(sat<.33)).astype(np.uint8)*255
eye=np.zeros_like(gl);cv2.ellipse(eye,(int((1201-bx[0])*k),int((600-bx[1])*k)),(int(58*k),int(70*k)),0,0,360,255,-1);gl[eye>0]=0
gl=cv2.dilate(gl,np.ones((5,5)));p=cv2.inpaint((p*255).astype(np.uint8),gl,7,cv2.INPAINT_TELEA).astype(np.float32)/255
ring=poly(p.shape,[(975,530),(985,470),(1050,440),(1175,432),(1175,470),(1125,500),(1060,516),(1010,530)],bx[:2],3)[...,None]
sh_=np.roll(p,(-round(64*k),-round(14*k)),(0,1));p=p*(1-ring)+sh_*ring;p=p.astype(np.float32)
orange=((p[...,2]-p[...,0]>.13)&(np.mgrid[0:p.shape[0],0:p.shape[1]][0]<(512-bx[1])*k)).astype(np.uint8)*255
p=cv2.inpaint((p*255).astype(np.uint8),cv2.dilate(orange,np.ones((9,9))),9,cv2.INPAINT_TELEA).astype(np.float32)/255
lab=cv2.cvtColor(p,cv2.COLOR_BGR2LAB);l=lab[...,0]/100;base=cv2.GaussianBlur(l,(0,0),60);l2=np.clip(l+(.62-base)*.45,0,1);l2=np.power(l2,.78);lab[...,0]=l2*100
px=np.mgrid[0:p.shape[0],0:p.shape[1]];lab[...,1]-=5*(np.abs(lab[...,1])<14);lab[...,2]-=7*(np.abs(lab[...,1])<14);lab[...,1:]*=1.25;p=cv2.cvtColor(lab,cv2.COLOR_LAB2BGR)
def sticker(n,im,a,bw,col='#fffaf2',pad=26):
    im=cv2.copyMakeBorder(im,pad,pad,pad,pad,cv2.BORDER_REPLICATE);a=cv2.copyMakeBorder(a,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=0)
    e=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*bw+1,2*bw+1));o=cv2.GaussianBlur(cv2.dilate((a>.5).astype(np.float32),e),(0,0),1.6);o=np.clip((o-.35)/.3,0,1)
    im=im*a[...,None]+hexc(col)*(1-a[...,None]);save(n,im,o);print(n,im.shape)
sticker('plush.png',p,pa,13)
# ---------- pouch ----------
Q=[(790,1060),(840,1040),(900,1017),(955,1000),(998,986),(1014,974),(1032,973),(1062,990),(1100,1012),(1122,1028),(1140,1052),(1165,1078),(1192,1140),(1216,1230),(1240,1330),(1262,1420),(1278,1490),(1262,1512),(1180,1518),(1080,1525),(980,1536),(905,1545),(880,1542),(860,1522),(836,1460),(818,1405),(808,1300),(798,1180)]
bx=(775,955,1295,1560);p=B[round(bx[1]*k):round(bx[3]*k),round(bx[0]*k):round(bx[2]*k)].copy();h3,w3=p.shape[:2];pa=poly(p.shape,Q,bx[:2],.9)
gy,gx=np.mgrid[0:h3,0:w3];GX=gx/k+bx[0];GY=gy/k+bx[1]
hi=p-cv2.GaussianBlur(p,(0,0),5) # weave texture
# texture patch from the cleanest region, mirrored tile
sx=slice(round((880-bx[0])*k),round((1060-bx[0])*k));sy=slice(round((1345-bx[1])*k),round((1500-bx[1])*k))
patch=hi[sy,sx].mean(2);tile=np.block([[patch,patch[:,::-1]],[patch[::-1],patch[::-1,::-1]]]);tile=np.tile(tile,(3,3))[:h3,:w3]
u=(GX-790)/480;v=(GY-973)/570
s=.985+.06*np.exp(-((u-.45)/.3)**2)-.20*np.clip((u-.62-.10*v)/.35,0,1)**1.4-.16*np.clip((.16-u)/.16,0,1)-.10*np.clip((.30-v)/.3,0,1)-.08*np.clip((v-.9)/.1,0,1)
col=hexc('#cfeeea')*s[...,None]+tile[...,None]*1.5
sticker('pouch.png',col,pa,11)
save('pouch_shade.png',np.zeros((h3,w3,3),np.float32),np.clip(1-s,0,1)*.6)
# ---------- box ----------
src=np.array([(30,93),(1468,283),(1440,1656),(70,1838)],np.float32)*k;S=1400;dst=np.array([(0,0),(S,0),(S,S),(0,S)],np.float32)
M=cv2.getPerspectiveTransform(src,dst);b=cv2.warpPerspective(B,M,(S,S),flags=cv2.INTER_AREA)
win=cv2.perspectiveTransform(np.array([[(258,345),(1333,447),(1313,1503),(275,1618)]],np.float32)*k,M)[0];print('window',win.round(1))
b=np.power(b,.82);hsv=cv2.cvtColor(b,cv2.COLOR_BGR2HSV);hsv[...,1]=np.clip(hsv[...,1]*1.25,0,1);b=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR);b=(b*np.array([1.06,1.05,.97])).clip(0,1)
r=np.zeros((S,S),np.float32);cv2.rectangle(r,(18,18),(S-18,S-18),1,-1);ra=np.clip((cv2.GaussianBlur(r,(0,0),14)-.35)/.08,0,1)
save('box.png',b.astype(np.float32),ra)
w=np.ones((S,S),np.float32);cv2.fillPoly(w,[win.astype(np.int32)],0.,cv2.LINE_AA);save('box_frame.png',b.astype(np.float32),ra*w)

# ---------- end plate (real photo, pupils removed) ----------
f=A.copy()
def eye(cx,cy,rx,ry,ang,px_,py_,pr_):
    h=np.zeros(f.shape[:2],np.uint8);cv2.ellipse(h,(int(px_*k),int(py_*k)),(int(pr_*k),int((pr_+3)*k)),0,0,360,255,-1)
    return h
u8=(f*255).astype(np.uint8)
for h in (eye(0,0,0,0,0,620,1179,26),eye(0,0,0,0,0,742,1191,29)): u8=cv2.inpaint(u8,h,5,cv2.INPAINT_TELEA)
s_=.62;ph=cv2.resize(u8,None,fx=s_,fy=s_,interpolation=cv2.INTER_AREA).astype(np.float32)/255
hh,ww=ph.shape[:2];top=1920-hh;ox=int(round(985*s_-540));print('plate',hh,ww,'top',top,'ox',ox)
ph=ph[:,ox:ox+1080]
ext=cv2.copyMakeBorder(ph,top,0,0,0,cv2.BORDER_REFLECT);bl_=cv2.GaussianBlur(ext,(0,0),26);w_=np.clip((top+70-np.arange(1920))/110,0,1)[:,None,None];ext=ext*(1-w_)+bl_*w_
ext=np.power(ext,.66);hsv=cv2.cvtColor(ext.astype(np.float32),cv2.COLOR_BGR2HSV);hsv[...,1]=np.clip(hsv[...,1]*1.38,0,1);ext=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)*np.array([.97,1.0,1.04])
cv2.imwrite(O+'plate.jpg',(ext.clip(0,1)*255).astype(np.uint8),[1,94])

import cv2,numpy as np,sys
from PIL import Image,ImageOps
U='@PHOTOS@/';O='hangyodon/public/img/'
F={
'pf':('e189d20c-image.jpg',[(718,350),(745,322),(785,316),(820,330),(835,365),(828,412),(880,420),(960,455),(1030,510),(1090,580),(1125,650),(1138,690),(1175,695),(1205,750),(1212,810),(1190,865),(1150,905),(1135,915),(1138,1020),(1160,1020),(1200,1035),(1270,1070),(1310,1130),(1325,1200),(1310,1265),(1270,1290),(1238,1290),(1245,1340),(1235,1400),(1200,1470),(1160,1520),(1100,1555),(1075,1600),(1010,1625),(960,1632),(900,1632),(840,1612),(780,1605),(725,1590),(700,1612),(620,1622),(540,1620),(470,1595),(430,1560),(370,1535),(335,1480),(328,1420),(345,1365),(385,1325),(375,1290),(340,1310),(270,1310),(205,1300),(165,1260),(150,1190),(155,1120),(190,1070),(260,1035),(310,1015),(340,985),(362,950),(355,880),(352,852),(320,840),(295,790),(288,720),(305,670),(345,645),(375,635),(395,590),(440,520),(510,460),(600,425),(700,408),(718,395)]),
'pr':('b6832832-image.jpg',[(648,375),(665,335),(700,320),(745,325),(785,360),(795,415),(860,440),(940,490),(990,550),(1020,620),(1045,690),(1060,760),(1065,830),(1075,850),(1110,855),(1120,890),(1115,940),(1085,985),(1082,1005),(1095,1025),(1092,1045),(1130,1037),(1180,1060),(1220,1110),(1240,1180),(1235,1250),(1205,1320),(1160,1380),(1110,1410),(1105,1435),(1080,1465),(1015,1485),(985,1505),(920,1535),(860,1538),(835,1535),(835,1570),(820,1630),(770,1675),(700,1690),(630,1675),(560,1640),(500,1590),(470,1530),(470,1468),(430,1465),(385,1440),(368,1390),(360,1290),(365,1200),(388,1135),(380,1095),(378,1060),(370,960),(360,880),(350,800),(340,740),(338,640),(350,590),(390,520),(450,460),(530,415),(600,400),(640,408)]),
'pl':('024634cc-image.jpg',[(530,205),(560,170),(610,155),(660,170),(685,200),(760,215),(840,255),(900,305),(940,355),(985,360),(1030,410),(1055,490),(1050,570),(1020,640),(1000,670),(1025,690),(1020,740),(1000,780),(1050,790),(1085,840),(1100,920),(1095,1020),(1080,1100),(1040,1170),(990,1205),(935,1205),(893,1240),(898,1290),(890,1335),(882,1350),(878,1400),(900,1450),(908,1500),(890,1560),(893,1610),(890,1632),(840,1645),(780,1640),(720,1665),(660,1672),(600,1645),(570,1610),(500,1600),(430,1595),(350,1580),(310,1530),(300,1470),(265,1400),(262,1350),(225,1240),(165,1215),(150,1160),(150,1080),(180,1035),(220,1015),(218,950),(215,890),(170,885),(150,850),(160,780),(190,700),(215,660),(215,620),(225,560),(245,480),(270,410),(290,350),(350,290),(430,240)])}
def hexc(h): return np.array([int(h[i:i+2],16) for i in (5,3,1)],np.float32)/255
prev=[]
for n,(f,P) in F.items():
    im=np.array(ImageOps.exif_transpose(Image.open(U+f)).convert('RGB'))[:,:,::-1].copy();k=im.shape[1]/1500
    p=(np.array(P,np.float32)*k).astype(np.int32);m=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(m,[p],255)
    x,y,w,h=cv2.boundingRect(p);pad=70;x-=pad;y-=pad;w+=2*pad;h+=2*pad;x=max(x,0);y=max(y,0)
    im=im[y:y+h,x:x+w];m=m[y:y+h,x:x+w]
    E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
    small=.5;ims=cv2.resize(im,None,fx=small,fy=small,interpolation=cv2.INTER_AREA);ms=cv2.resize(m,(ims.shape[1],ims.shape[0]),interpolation=cv2.INTER_NEAREST)
    gc=np.full(ms.shape,cv2.GC_BGD,np.uint8);gc[cv2.dilate(ms,E(9))>0]=cv2.GC_PR_BGD;gc[ms>0]=cv2.GC_PR_FGD;gc[cv2.erode(ms,E(10))>0]=cv2.GC_FGD
    cv2.grabCut(ims,gc,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK)
    g=((gc==1)|(gc==3)).astype(np.uint8)*255;g=cv2.morphologyEx(cv2.morphologyEx(g,cv2.MORPH_OPEN,E(5)),cv2.MORPH_CLOSE,E(6))
    nl,lab,st,_=cv2.connectedComponentsWithStats(g);g=(lab==1+st[1:,4].argmax()).astype(np.float32)
    a=cv2.resize(g,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC);a=cv2.GaussianBlur(a,(0,0),3.2);a=np.clip((a-.52)/.22,0,1)
    r=im.astype(np.float32)/255
    ol=((r[...,1]-r[...,0]>.10)&(r[...,2]-r[...,0]>.13)&(r[...,2]-r[...,1]<.22)).astype(np.uint8);ol=cv2.morphologyEx(ol,cv2.MORPH_OPEN,E(2));ol=cv2.GaussianBlur(cv2.dilate(ol,E(4)).astype(np.float32),(0,0),1.5)
    a=a*(1-np.clip(ol*1.6,0,1))
    # neutralise warm room light, brighten
    r=r*np.array([1.06,1.0,.965],np.float32);r=np.power(r.clip(0,1),.80)
    hsv=cv2.cvtColor(r.astype(np.float32),cv2.COLOR_BGR2HSV);hsv[...,1]=np.clip(hsv[...,1]*1.10,0,1);r=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)
    # edge colour decontamination : push inner colour outward
    core=(cv2.erode((a>.95).astype(np.uint8),E(4))).astype(np.float32);num=np.dstack([cv2.GaussianBlur(r[...,i]*core,(0,0),7) for i in range(3)]);den=cv2.GaussianBlur(core,(0,0),7);fill=num/np.maximum(den,1e-3)[...,None]
    c=cv2.GaussianBlur(core,(0,0),2)[...,None];r=np.where((den>.01)[...,None],r*c+fill*(1-c),r)
    s=1000/r.shape[0];r=cv2.resize(r,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);a=cv2.resize(a,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_AREA)
    out=np.dstack([r.clip(0,1),a]);cv2.imwrite(O+n+'.png',(out*255+.5).astype(np.uint8));print(n,r.shape)
    prev.append((r*a[...,None]+np.array([.80,.72,.98])*(1-a[...,None]))*255)
cv2.imwrite('cut/s5.jpg',np.hstack(prev).astype(np.uint8))

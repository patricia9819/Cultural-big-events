# the two stars as photo layers : cup (turned / glancing) + plush riding on the lid + octopus plug as a hat
import sys;sys.path.insert(0,'@ROOT@/v2/py')
import cv2,numpy as np,math,anim as A,plush_sprite as ps,fast as F
T='@ROOT@/v2/tex/'
def load(p):
    i=cv2.imread(p,cv2.IMREAD_UNCHANGED).astype(np.float32)/255;return np.dstack([i[...,2::-1],i[...,3]])
HAT,HEAD=load(T+'hat.png'),load(T+'head.png')
def pm(i):o=i.copy();o[...,:3]*=o[...,3:];return o
HATP,HEADP=pm(HAT),pm(HEAD)
def over(b,t):return b*(1-t[...,3:])+t                       # premultiplied
def M(*m):
    r=np.eye(3)
    for q in m:r=r@q
    return r
def Tr(x,y):return np.array([[1,0,x],[0,1,y],[0,0,1.]])
def Ro(a):a=math.radians(a);return np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1.]])   # + = clockwise on screen
def Sc(x,y=None):return np.array([[x,0,0],[0,x if y is None else y,0],[0,0,1.]])
_mip={}
def place(cv,src,m,key=None,alpha=1.):
    """draw a premultiplied RGBA sprite through a 3x3 transform, with proper minification"""
    s=math.sqrt(abs(np.linalg.det(m[:2,:2])));k=1.
    if s<.72:
        k=max(s*1.15,.02);q=(id(src) if key is None else key,round(k,2))
        if key is None or q not in _mip:
            r=cv2.resize(src,(max(1,round(src.shape[1]*round(k,2))),max(1,round(src.shape[0]*round(k,2)))),interpolation=cv2.INTER_AREA)
            if key is not None:
                if len(_mip)>60:_mip.clear()
                _mip[q]=r
        else:r=_mip[q]
        m=m@np.array([[src.shape[1]/r.shape[1],0,.5*src.shape[1]/r.shape[1]-.5],[0,src.shape[0]/r.shape[0],.5*src.shape[0]/r.shape[0]-.5],[0,0,1.]]);src=r
    h,w=cv.shape[:2];sh,sw=src.shape[:2];c=(m@np.array([[0,sw,0,sw],[0,0,sh,sh],[1,1,1,1.]]))[:2];x0,y0=np.floor(c.min(1)).astype(int)-2;x1,y1=np.ceil(c.max(1)).astype(int)+2;x0,y0,x1,y1=max(0,x0),max(0,y0),min(w,x1),min(h,y1)
    if x1<=x0 or y1<=y0:return cv
    t=cv2.warpAffine(src,(Tr(-x0,-y0)@m)[:2],(x1-x0,y1-y0),flags=cv2.INTER_LINEAR);t=t*alpha if alpha<1 else t;cv[y0:y1,x0:x1]=over(cv[y0:y1,x0:x1],t);return cv
STRAW=None
CX,CY,PX=540.,960.,495.75
UP=PX*1.18/1000      # screen px per photo unit for the dive
STR_PX=1000.
FEET={'pf':(470,945),'pr':(330,940),'pl':(330,950)}
def plan(d,k=1.,center=None,scale=1.):
    """sprites and their transforms, back to front.  d = pose from anim.hero"""
    global STRAW
    if STRAW is None:STRAW=pm(load(T+'straw.png'))
    u=UP*scale;sx,sy=(CX+d['x']*PX,CY-(d['z']-.28)*PX) if center is None else center;G0=M(Sc(k),Tr(sx,sy),Ro(d['tilt']),Sc(d.get('sx',1),d.get('sy',1)))
    s=round(min(1.6,max(.30,u*k*1.10)),2);n=d['pose'];an=FEET[n];ds=d.get('ps',1);pk=.66*u*ds;f=1. if pk*k>.62 else .5;hk=.80*u/1.288*ds
    L=M(G0,Tr((-.075+d['px'])*1000*u,(-.566-d['pz'])*1000*u),Ro(d['ptilt']),Sc(d.get('psx',1),d.get('psy',1)));Hm=M(L,Tr({'pf':-2,'pr':14,'pl':-26}[n]*pk,(-880 if n=='pf' else -885)*pk),Ro(d['hat']),Sc(hk),Tr(-150,-232));o=[('cup',lambda flat=False:(pm(F.cup(d['rot'],d['look'],s,not flat,flat=flat)),M(G0,Sc(u/s),Tr(-(766-480)*s,-(1190-604)*s))))]
    if d.get('hatOn',1):o.append(('hatb',lambda:(HATP,Hm)))
    def pl():
        i,p=F.plush(n,d['plook'],d['armL'],d['armR'],f);return i,M(L,Sc(pk/f),Tr(-an[0]*f-p,-an[1]*f-p))
    if d.get('plushOn',1):o.append(('plush',pl))
    if d.get('hatOn',1):o.append(('head',lambda:(HEADP,Hm)))
    if d.get('strawOn',1):o.append(('straw',lambda:(STRAW,M(G0,Tr(78*u,-572*u),Sc(u*1000/STR_PX),Tr(-STRAW.shape[1]/2,-STRAW.shape[0])))))
    return o
def stack(d,W=1080,H=1920,k=1.,only=None,center=None,scale=1.):
    cv=np.zeros((int(H*k),int(W*k),4),np.float32)
    for n,f in plan(d,k,center,scale):
        if only is None or n in only:i,m=f();place(cv,i,m,n if n in('hatb','head','straw') else None)
    return cv

# shared motion curves (used by blender and by the image tools).  b = beats since the dive starts
import math
S,C,PI=math.sin,math.cos,math.pi
clamp=lambda x,a=0.,b=1.:min(b,max(a,x))
def ease(x):x=clamp(x);return x*x*(3-2*x)
def eo(x,p=3):x=clamp(x);return 1-(1-x)**p
def ei(x,p=3):x=clamp(x);return x**p
def io(x,p=3):x=clamp(x);return .5*(2*x)**p if x<.5 else 1-.5*(2-2*x)**p
def back(x,k=1.7):x=clamp(x);return 1+(k+1)*(x-1)**3+k*(x-1)**2
def ring(t,hz=2.2,d=5):return 0. if t<0 else math.exp(-d*t)*C(2*PI*hz*t)
def ringS(t,hz=2.2,d=5):return 0. if t<0 else math.exp(-d*t)*S(2*PI*hz*t)
def keys(t,K):
    """monotone-ish smooth interpolation through (t,value or tuple)"""
    if t<=K[0][0]:return K[0][1]
    if t>=K[-1][0]:return K[-1][1]
    for i in range(len(K)-1):
        if K[i][0]<=t<=K[i+1][0]:break
    t0,p0=K[i];t1,p1=K[i+1];h=t1-t0;u=(t-t0)/h;tup=hasattr(p0,'__len__')
    def m(j):
        if j<=0 or j>=len(K)-1:
            a,b=(K[0],K[1]) if j<=0 else(K[-2],K[-1]);f=lambda q,r:(r-q)/(b[0]-a[0])
        else:a,b=K[j-1],K[j+1];f=lambda q,r:(r-q)/(b[0]-a[0])
        return tuple(f(q,r) for q,r in zip(a[1],b[1])) if tup else f(a[1],b[1])
    m0,m1=m(i),m(i+1);h00=(1+2*u)*(1-u)**2;h10=u*(1-u)**2;h01=u*u*(3-2*u);h11=u*u*(u-1);g=lambda a,ma,c,mc:h00*a+h10*h*ma+h01*c+h11*h*mc
    return tuple(g(*q) for q in zip(p0,m0,p1,m1)) if tup else g(p0,m0,p1,m1)
def hold(t,K,d=.18):
    """snappy holds : jumps to each value over d"""
    v=K[0][1]
    for tk,vk in K[1:]:
        if t>=tk:
            u=eo((t-tk)/d);v=tuple(a+(b-a)*u for a,b in zip(v,vk)) if hasattr(v,'__len__') else v+(vk-v)*u
    return v
# ---------------------------------------------------------------- the dive
SPB=28/60.                 # seconds per beat
def hero(b):
    t=b*SPB;d={}
    d['x']=.10*S(b*PI/4+.4)+.05*S(b*PI/2.7);d['z']=.05*S(b*PI)+keys(b,[(-2,.42),(0,.30),(1.6,-.12),(3,.0),(60,0)]);d['tilt']=9*S(b*PI/4)+3.5*S(b*PI/2+.6)
    d['rot']=14+keys(b,[(0,0),(2,-22),(4,24),(6,-10),(8,18),(10,-26),(12,8),(14,28),(16,-14),(18,-30),(20,0),(22,0),(24,0),(26,26),(28,-20),(30,20),(32,-12),(34,-30),(36,0),(60,0)])
    d['look']=hold(b,[(-9,(0.,0.)),(1,(-.7,.1)),(2.5,(.75,-.2)),(4,(-.6,-.5)),(5.5,(.55,.8)),(8,(-.85,.1)),(10,(.8,.1)),(12,(.8,-.3)),(14,(-.8,-.2)),(16,(-.2,-.8)),(17,(.7,.3)),(18.5,(-.8,.2)),(20,(0.,0.)),(24,(-.6,-.6)),(26,(.7,-.5)),(28,(0.,.8)),(30,(-.7,.1)),(32,(.85,-.1)),(34,(-.85,-.1)),(36,(0.,0.))])
    d['blink']=max([max(0,1-abs(b-q)/.16) for q in(3.4,7.0,11.2,15.3,19.1,23.4,27.2,31.1,35.0)])
    # the friend on the lid follows with a lag
    L=b-.55;d['ptilt']=-(9*S(L*PI/4)+3.5*S(L*PI/2+.6))*.55+6*S(b*PI/2);d['px']=.022*S(b*PI/2+1);d['pz']=.016*abs(S(b*PI))+.0
    d['armL']=38+22*S(b*PI*1.0)+10*S(b*2.3);d['armR']=30+18*S(b*PI*1.0+2.2);d['pose']=('pf','pf','pr','pf','pl','pf')[int(b//2)%6] if b<36 else 'pf'
    d['plook']=hold(b,[(-9,(0.,0.)),(1.5,(.8,.1)),(3,(-.8,-.3)),(5,(.3,.9)),(7,(.8,.4)),(8.5,(-.8,.2)),(11,(.8,0.)),(13,(.6,-.6)),(15,(-.8,-.1)),(17,(.8,.4)),(19,(-.7,.3)),(21,(0.,-.8)),(24,(.7,-.6)),(27,(-.7,-.4)),(29,(0.,.8)),(31,(.8,.2)),(33,(.8,-.3)),(35,(-.8,-.2)),(36,(0.,0.))])
    d['hat']=-d['ptilt']*.6+9*S((b-.9)*PI/2+.4);d['strawOn']=0;return d

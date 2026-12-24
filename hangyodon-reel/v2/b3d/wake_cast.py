# the desk wakes up under water.  b = global beats (28..40), office camera
from dive import *
def cast():
    random.seed(11);L=[];K=A.keys
    def add(*a,**k):L.append(Act(*a,**k))
    # sticky notes peel off the screen and the partition as soon as the water reaches them, then circle the cup
    NT=[('sun',(-.62,.52,.585),29.6,0.),('pink',(-.74,.53,.565),29.7,.9),('mint',(-.40,1.22,.62),29.9,1.9),('coral',(.30,1.22,.74),30.2,2.9),('sun',(1.04,1.22,.60),30.4,3.9),('cream',(-1.2,1.2,.62),30.6,4.8),('pink',(.98,1.2,.80),30.9,5.6)]
    for i,(c,p,t0,a0) in enumerate(NT):
        def fn(b,p=p,t0=t0,a0=a0,i=i):
            u=A.ease((b-t0)/1.7);a=a0+(b-30)*.86;r=.64+.14*S(i*2.1)+.05*S(b*1.3+i);q=(r*C(a),.84*r*S(a)+.12,.62+.30*S(i*1.7)+.13*S(b*1.1+i*2)+.16*S(a)+A.ei((b-37.0)/3.,2)*(-2.4 if i%2 else 2.2));return tuple(m+(n-m)*u for m,n in zip(p,q))
        add(note_fish(c),fn,t0,40.2,scale=.92+.12*(i%3))
    # the paper on the desk is a ray
    add(ray(),lambda b:K(b,[(29.6,(.42,-.62,.05)),(30.6,(.30,-.45,.26)),(32.0,(-.55,.05,.66)),(33.4,(-.92,.75,1.05)),(35.0,(.10,1.2,1.42)),(37.0,(1.9,.7,1.9))]),29.6,37.0,'-Y',.18,1.05)
    # pencils shoot out of the cup
    for i in range(4):add(pencil_fish(['sun','coral','mint','pink'][i]),lambda b,i=i:K(b,[(31.0+i*.25,(1.02+.02*i,.12,.18)),(31.5+i*.25,(.96-.04*i,.12,.72)),(32.3+i*.25,(.40,.30+.05*i,1.18+.07*i)),(33.6+i*.25,(-.70,.35,.92-.12*i)),(35.2+i*.25,(-.30,-.55,.34+.10*i)),(36.8+i*.25,(1.30,-.35,.62+.16*i))]),31.0+i*.25,36.8+i*.25,scale=.80)
    # the keyboard next door is a whale
    add(kbwhale(1.0),lambda b:K(b,[(32.2,(-2.6,.95,.10)),(34.2,(-.95,1.05,.52)),(36.4,(.55,1.15,.90)),(39.4,(2.7,1.1,1.6))]),32.2,39.4,'-X',.10,.92)
    add(snip('coral'),lambda b:K(b,[(31.8,(1.00,.10,.30)),(33.0,(.78,.10,.95)),(34.4,(.62,.05,1.42)),(36.0,(.20,.25,2.1))]),31.8,36.0,'+Z' if 0 else '+X',fixed=lambda b:(-90,0,0) if 0 else (90,-18*S(b),0),scale=.85,speed=1.1)
    for i,(x,y,z,t0,s) in enumerate(((-.78,.75,-.75,32.6,.72),(.84,.95,-.9,33.4,.80),(-.62,-.5,-.7,35.4,.62))):add(jelly([1,3,0][i],s),lambda b,x=x,y=y,z=z,t0=t0,i=i:(x+.05*S(b*1.3+i),y,z+(b-t0)*.46+.05*S(b*PI)),t0,40.2,fixed=lambda b,i=i:(5*S(b+i),8*S(b*1.1+i),20*i),scale=1.)
    add(turtle(),lambda b:K(b,[(33.6,(-1.5,-.2,.02)),(35.2,(-.62,-.62,.22)),(37.0,(.35,-.72,.30)),(39.0,(1.6,-.2,1.0))]),33.6,39.0,fixed=lambda b:(30,0,-90+18*S(b)+A.ease((b-35)/2)*20),scale=.92)
    return L

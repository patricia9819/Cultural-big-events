from dive import *
def cast():
    random.seed(7);L=[];K=A.keys;cs=['sun','pink','mint','coral','cream','sun','pink']
    def add(*a,**k):L.append(Act(*a,**k))
    # 1  open sea : a spiral of sticky notes, a ray, the pencils, then the stapler shark comes up
    for i in range(15):
        a0=i*.46;r=.98+.24*random.random();zz=random.uniform(-.25,.25);h=random.uniform(.9,1.25)
        add(note_fish(cs[i%7]),lambda b,a0=a0,r=r,zz=zz:(r*C(a0+b*.98),r*1.15*S(a0+b*.98)+.1,-2.7+a0*.36+b*.62+zz+.06*S(b*3+a0)+.62*S(a0+b*.98)-.30*max(0,-S(a0+b*.98))),-2,8.9,scale=h)
    add(ray(),lambda b:K(b,[(1.2,(2.3,1.7,-.9)),(3,(.8,1.9,.35)),(4.8,(-1.0,1.6,.95)),(6.6,(-2.9,.6,1.7))]),1.2,6.6,'-Y',.25,1.5)
    add(turtle(),lambda b:K(b,[(2.6,(-.95,-1.1,-2.3)),(4.4,(-.72,-1.0,-.35)),(6.6,(-.95,-.9,2.3))]),2.6,6.6,fixed=lambda b:(38,0,24+10*S(b)),scale=1.35)
    for i in range(5):add(pencil_fish(['sun','coral','mint','pink','cream'][i]),lambda b,i=i:K(b,[(4.6+i*.22,(-2.6,1.5+.1*i,-1.9+.28*(i%3))),(6.4+i*.22,(.1,1.3,.15+.30*(i%3)-.1*i)),(8.6+i*.22,(2.8,.7,2.2+.2*i))]),4.6+i*.22,8.6+i*.22,scale=1.15)
    sh=shark();add(sh,lambda b:K(b,[(5.5,(1.9,.2,-2.4)),(6.4,(1.25,-.7,-1.35)),(7.0,(.80,-1.05,-.80)),(7.5,(.42,-1.2,-.78)),(8.0,(-.12,-1.3,-.58)),(8.8,(-.72,-1.1,.15)),(10.2,(-2.4,-.5,1.7))]),5.5,10.2,scale=1.9);sh.g['shark']=1
    # 2  paper sea
    for i,(x,y,s) in enumerate(((-1.12,-.9,1.7),(1.18,-.7,1.6),(-1.7,1.4,2.2),(1.75,1.8,2.4))):
        c=Cr(plant(droop=.15,c=['#59b58f','#49a58c','#77c6a0','#63b7a6'][i],seed=i+3),lambda t:None);add(c,lambda b,x=x,y=y,i=i:(x,y,-3.4+(b-7.8-.3*i)*1.05),7.8+.3*i,14.5,fixed=lambda b,i=i:(0,7*S(b*1.7+i),i*50),scale=s)
    add(jelly(3,.9),lambda b:(-.95+.1*S(b),1.5,-2.6+(b-8.2)*.86),8.2,14.2,fixed=lambda b:(0,8*S(b*1.3),15))
    # 3  pixels : the pencil squadron
    for r_ in range(2):
        for i in range(5):q=abs(i-2);add(pencil_fish(['sun','coral','mint','coral','sun'][i]),lambda b,i=i,q=q,r_=r_:(lambda Y,Z:K(b,[(12.2+r_*1.9,((2.5+q*.32)*(1-2*r_),Y,Z+.10)),(13.6+r_*1.9,((.1+q*.32)*(1-2*r_),Y,Z)),(15.0+r_*1.9,((-2.6+q*.32)*(1-2*r_),Y,Z+.16))]))((-.62,.5,.5,.5,-.62)[i],(1.42,.62,.12,-.38,-.86)[i]),12.2+r_*1.9,15.0+r_*1.9,scale=1.25)
    for i in range(4):add(seahorse(['sun','coral','mint','pink'][i]),lambda b,i=i:((-.86,.88,-.98,.95)[i]+.05*S(b*2+i),.4,(-2.6-.9*i)+(b-11.6)*.92),11.6,17,fixed=lambda b,i=i:(0,0,180*(i%2)),scale=2.0)
    # 4  bricks : turtles, the ray very close
    for i in range(4):add(turtle(),lambda b,i=i:((.95,-.95,.70,-.75)[i],(.5,.9,1.4,-.2)[i],-2.6-.75*i+(b-15.6)*.98),15.6,22,fixed=lambda b,i=i:(35,0,(-28,28,-20,20)[i]+8*S(b*2+i)),scale=1.7)
    add(ray('mint'),lambda b:K(b,[(17,(-2.4,-.3,-1.2)),(18.4,(-.35,-1.15,-.55)),(19.9,(2.4,-.6,.9))]),17,19.9,'-Y',-.3,1.8)
    # 5  pop : synchronised scissors
    for i in range(8):add(snip(['coral','sun'][i%2]),lambda b,i=i:((1.02+.16*S(b*PI))*S(i*PI/4+b*.42)*K(b,[(19.6,2.2),(20.8,1.),(23.4,1.),(24.6,2.4)]),.62,(1.32+.16*S(b*PI))*C(i*PI/4+b*.42)*K(b,[(19.6,2.2),(20.8,1.),(23.4,1.),(24.6,2.4)])+.22),19.6,24.6,fixed=lambda b,i=i:(-90,0,0) if 0 else(90,-math.degrees(-(i*PI/4+b*.42))+0,0),scale=1.45,speed=.95)
    # 6  knitted sea : jellyfish
    for i,(x,y,z,s) in enumerate(((-.98,.3,-2.5,1.15),(1.0,.9,-3.4,1.1),(-.35,1.9,-3.1,1.3),(.92,-.5,-4.9,1.25),(-1.05,1.2,-4.7,1.0))):add(jelly([1,0,4,6,2][i],s),lambda b,x=x,y=y,z=z,i=i:(x+.07*S(b*1.3+i),y,z+(b-23.6)*1.02+.10*S(b*PI)),23.6,30.4,fixed=lambda b,i=i:(6*S(b+i),9*S(b*1.1+i),20*i),scale=s,speed=1.86/1.0)
    # 7  ball-pen sea
    for i in range(8):a0=i*PI/4;add(note_fish(cs[i%7]),lambda b,a0=a0,i=i:(1.04*C(a0-b*.8),.95*S(a0-b*.8),.22+(1.02+.12*(i%3))*S(a0-b*.8)+.10*S(b*2+i)+K(b,[(27.7,-3.2),(29.0,0.),(31.6,0.),(33.4,3.0)])),27.7,33.4,scale=1.4)
    for i in range(3):add(seahorse(['coral','mint','sun'][i]),lambda b,i=i:((-.82,.86,-.7)[i],-.4,(-2.3-.95*i)+(b-27.6)*.98),27.6,33.8,fixed=lambda b,i=i:(0,0,180*((i+0)%2)),scale=2.6)
    # 8  stained glass : the keyboard whale
    add(kbwhale(1.0),lambda b:K(b,[(31.6,(3.3,1.9,-.9)),(33.4,(1.15,1.7,-.25)),(35.0,(-.75,1.6,.35)),(37.2,(-3.6,1.7,1.0))]),31.6,37.2,'-X',.12,1.28)
    for i in range(7):add(note_fish(cs[i%7]),lambda b,i=i:K(b,[(32.4+i*.12,(2.5,-.2+.2*(i%3),-1.5+.36*(i%4))),(34.4+i*.12,(.3+.1*i,-.7,-1.28+.17*(i%4))),(36.4+i*.12,(-2.4,-.3,-.5+.3*(i%4)))]),32.4+i*.12,36.4+i*.12,scale=1.1)
    return L,sh
def shark_jaw(sh,b):
    """snap  snap  SNAP : shut exactly on 7, 7.5 and 8"""
    o=16+6*S(b*9)
    for hit,op,pre in((7.0,34,.34),(7.5,36,.36),(8.0,52,.42)):
        if hit-pre<=b<hit:u=(b-hit+pre)/pre;o=op*A.ease(u/.72) if u<.72 else op*(1-A.clamp((u-.78)/.22))
        elif hit<=b<hit+.12:o=0
    sh.g['open']=o

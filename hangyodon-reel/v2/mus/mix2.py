import numpy as np,sys,soundfile as sf,subprocess
sys.path.insert(0,'@ROOT@/work/py');import os;os.chdir('@ROOT@/work')
from smp import *
from scipy.signal import fftconvolve,butter,sosfilt,lfilter
from pedalboard import Pedalboard,Compressor,HighpassFilter,LowShelfFilter,HighShelfFilter,PeakFilter,Limiter
rng=np.random.default_rng(5);FPS=60;TOTAL=3584/FPS;Z=np.load('@ROOT@/v2/mus/stems.npz');NS=len(Z['bass']);F=lambda f:f/FPS
# ---------- loudness helper (BS.1770 K-weighting)
def kw(x):
    b1,a1=[1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585];b2,a2=[1,-2,1],[1,-1.99004745483398,.99007225036621]
    return lfilter(b2,a2,lfilter(b1,a1,x,axis=0),axis=0)
def lufs(x,a=0,b=TOTAL):
    y=kw(x[int(a*SR):int(b*SR)]);n=int(.4*SR);p=np.array([(y[i:i+n]**2).mean(0).sum() for i in range(0,max(1,len(y)-n),n//4)]);p=p[p>1e-7];
    if len(p)==0:return -99
    g=p[p>p.mean()*.1];return -0.691+10*np.log10(g.mean())
# ---------- sfx
sfx=np.zeros((NS,2),np.float32)
def put(y,f,g=1,pan=0.):
    y=np.asarray(y,np.float32);y=np.repeat(y[:,None],2,1) if y.ndim==1 else y;i=int(F(f)*SR);a=(pan+1)*np.pi/4;n=min(len(y),NS-i);sfx[i:i+n]+=y[:n]*np.array([np.cos(a),np.sin(a)])*1.414*g
t_=lambda d:np.arange(int(d*SR))/SR
bp=lambda x,lo,hi,o=2:sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
nz=lambda d:rng.normal(0,1,int(d*SR))
def pop(f,g=.5,p=1.,pan=0):
    t=t_(.11);fr=(320+900*(1-np.exp(-t/.022)))*p;y=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t/.022)*(1-np.exp(-t/.0008));c=bp(nz(.11),1500*p,6000)*np.exp(-t/.003)*.25;put(y+c,f,g,pan)
def bigpop(f,g=.8): # cork / suction-cup
    t=t_(.25);fr=170+620*np.exp(-((t-.03)/.028)**2)+90*t;y=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t/.05)*(1-np.exp(-t/.0015));y+=bp(nz(.25),700,3800)*np.exp(-t/.006)*.5+np.sin(2*np.pi*95*t)*np.exp(-t/.05)*.5;put(y,f,g)
def thud(f,g=.8,p=1.,click=.5):
    t=t_(.4);y=np.sin(2*np.pi*np.cumsum((48+90*np.exp(-t/.03))*p)/SR)*np.exp(-t/.09);n=sosfilt(butter(2,900*p,fs=SR,output='sos'),nz(.4))*np.exp(-t/.022)*.9+bp(nz(.4),1200,4500)*np.exp(-t/.006)*click;put(y+n,f,g)
def slap(f,g=.7,i=1): put(load('samples/dsmolken.double-bass/pizz/noises/pizz_noise_body_slap_'+('low_1','low_2','3')[(i-1)%3]+'.wav',1.),f,g)
def whoosh(f0,f1,lo,hi,g=.4,peak=.6,pan0=0,pan1=0):
    d=(f1-f0)/FPS;n=int(d*SR);u=np.linspace(0,1,n);cs=np.geomspace(150,9000,16);x=rng.normal(0,1,n+2000);o=np.zeros(n);c=np.exp(np.log(lo)+(np.log(hi)-np.log(lo))*u)
    for k in cs: o+=bp(x,k*.8,min(k*1.25,20000),1)[2000:]*np.exp(-(np.log(c/k)/.42)**2)
    e=np.where(u<peak,(u/peak)**1.7,((1-u)/(1-peak))**1.3);o*=e;pan=(np.linspace(pan0,pan1,n)+1)*np.pi/4;put(np.stack([o*np.cos(pan),o*np.sin(pan)],1)*1.4,f0,g)
def slide(f0,f1,a,b,g=.25,curve=1.): # slide whistle with breath
    d=(f1-f0)/FPS;t=t_(d);u=t/d;fr=a*(b/a)**(u**curve)*(1+.012*np.sin(2*np.pi*7*t)*np.clip(u*3,0,1));ph=2*np.pi*np.cumsum(fr)/SR;y=np.sin(ph)+.18*np.sin(2*ph)+.10*np.sin(3*ph);br=sosfilt(butter(2,300,fs=SR,output='sos'),nz(d)[:len(t)])*2.5*np.cos(ph)*.3;put((y+br)*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.03),f0,g)
def boing(f,g=.4,p=1.,d=.75):
    t=t_(d);wob=1+.16*np.exp(-t/.25)*np.sin(2*np.pi*(17-9*t/d)*t);ph=np.cumsum(118*p*wob)/SR;saw=2*(ph%1)-1;c=700+900*np.abs(np.sin(2*np.pi*(8.5-4*t/d)*t));o=np.zeros_like(t)
    for k in (500,750,1100,1600,2300): o+=bp(saw,k*.88,k*1.12,1)*np.exp(-(np.log(c/k)/.25)**2)
    put((o*1.6+saw*.05)*np.exp(-t/.24)*(1-np.exp(-t/.002)),f,g)
def paper(f,g=.25,pan=0):
    t=t_(.12);y=bp(nz(.12),900,7000,1)*np.exp(-t/.016)+bp(nz(.12),180,700,1)*np.exp(-t/.02)*1.6;put(y,f,g*rng.uniform(.7,1.1),pan)
def bubbles(f0,f1,n,g=.12,lo=350,hi=1300):
    for _ in range(n):
        f=rng.uniform(f0,f1);d=rng.uniform(.03,.09);t=t_(d);a=rng.uniform(lo,hi);y=np.sin(2*np.pi*np.cumsum(a*(1+1.1*(t/d)**2))/SR)*np.sin(np.pi*np.minimum(1,t/d))**.6*np.exp(-t/(d*.6));put(y,f,g*rng.uniform(.3,1),rng.uniform(-.7,.7))
def ice(f,g=.3,pan=0):
    t=t_(.3);y=sum(np.sin(2*np.pi*fr*rng.uniform(.96,1.04)*t)*np.exp(-t/dd)*a for fr,dd,a in ((2350,.035,1),(3900,.028,.7),(5650,.018,.5),(7400,.012,.35)));y+=bp(nz(.3),2500,9000)*np.exp(-t/.004)*.7;put(y*.5,f,g,pan)
def smp(p,f,g,pan=0,ml=2.): put(load(p,ml),f,g,pan)
VP='samples/virtuosity_drums/Samples/perc/close/';VS='samples/VSCO-2-CE/'

# ================================================================ sound effects, times in beats
B_=lambda b:b*28.
rs=lambda a,b:rng.uniform(a,b)
def bed(b0,b1,lo,hi,g,fi=.3,fo=.3,mod=None,o=1,wide=.35):
    d=(b1-b0)*28/60;n=int(d*SR);t=np.arange(n)/SR;c=bp(rng.normal(0,1,n),lo,hi,o);w=bp(rng.normal(0,1,n),lo,hi,o);e=np.minimum(1,t/max(fi,1e-3))*np.minimum(1,(d-t)/max(fo,1e-3));e=e*(mod(t) if mod else 1);put(np.stack([(c+wide*w)*e,(c-wide*w)*e],1),B_(b0),g)
def splash(b,g=.8,d=1.6,lo=250,hi=7500,p=1.):
    t=t_(d);y=bp(nz(d),lo,hi,1)*(np.exp(-t/(.10*p))+.45*np.exp(-t/(.42*p)))*(1-np.exp(-t/.004));y+=np.sin(2*np.pi*np.cumsum(46+70*np.exp(-t/.05))/SR)*np.exp(-t/.16)*.9;put(y,B_(b),g)
    for _ in range(int(22*g)):drip(b+rs(.10,1.1)*p,rs(.03,.10)*g,rs(700,2400),rs(-.8,.8))
def drip(b,g=.2,f=900,pan=0.,up=1.5):
    d=rs(.045,.09);t=t_(d);y=np.sin(2*np.pi*np.cumsum(f*(1+up*(t/d)**2.2))/SR)*np.exp(-t/(d*.34))*(1-np.exp(-t/.0008));put(y,B_(b),g,pan)
def click(b,g=.4,f=2600,d=.03,pan=0.):t=t_(d);put(bp(nz(d),f*.6,min(f*2.6,19000))*np.exp(-t/.0035)+np.sin(2*np.pi*f*.42*t)*np.exp(-t/.006)*.5,B_(b),g,pan)
def tink(b,g=.2,f=1850,pan=0.,d=.35):t=t_(d);put(sum(np.sin(2*np.pi*f*k*t+i)*np.exp(-t/(q))*a for i,(k,q,a) in enumerate(((1,.09,1),(2.76,.05,.6),(5.4,.028,.35),(8.9,.014,.2)))),B_(b),g,pan)
def squeak(b0,b1,a,z,g=.12,rough=26,pan=0.,cur=1.):
    """rubber : a scraped, slightly broken tone"""
    d=(b1-b0)*28/60;t=t_(d);u=t/d;fr=a*(z/a)**(u**cur)*(1+.03*np.sin(2*np.pi*rough*t)+.012*np.interp(t,np.arange(0,d+.02,.01),rng.normal(0,1,len(np.arange(0,d+.02,.01)))));ph=2*np.pi*np.cumsum(fr)/SR;y=np.tanh(2.2*np.sin(ph)+.9*np.sin(2*ph+.6));y=bp(y,300,5200,1)*(.62+.38*np.sin(2*np.pi*rough*1.3*t));put(y*np.minimum(1,t/.012)*np.minimum(1,(d-t)/.018),B_(b0),g,pan)
def slurp(b0,b1,g=.4):
    """the last of the sea goes up the straw"""
    d=(b1-b0)*28/60;n=int(d*SR);t=np.arange(n)/SR;u=t/d;x=rng.normal(0,1,n+3000);o=np.zeros(n);c=340*(3400/340)**(u**1.25);cs=np.geomspace(220,6500,18)
    for k in cs:o+=bp(x,k*.86,min(k*1.16,20000),1)[3000:]*np.exp(-(np.log(c/k)/.26)**2)*(1+.5*(k/900)**.3)
    gur=.62+.38*np.sin(2*np.pi*np.cumsum(9+26*u**2)/SR);o*=gur**(1+1.5*u)*np.clip(u*4,0,1)**.8*(.35+.65*u);o*=np.minimum(1,(d-t)/.02);put(o,B_(b0),g)
    for k in range(34):q=k/34;drip(b0+(b1-b0)*(.25+.75*q**.8),.10+.10*q,rs(320,700)*(1+1.4*q),rs(-.5,.5),1.1)
def lampclick(b,g=.5):click(b,g,2100,.04);click(b+.10,g*.8,3000,.03);thud(B_(b),.25*g,1.9,.2)
# --- sunday, monday
for i in range(9):                                                              # birds behind the window
    b0=rs(.05,1.75);f0_=rs(3100,4600);pn=rs(-.7,.7)
    for k in range(int(rs(2,5))):
        d=.055;t=t_(d);put(np.sin(2*np.pi*np.cumsum(f0_*(1+.22*np.sin(np.pi*t/d)*(1 if k%2 else -1)))/SR)*np.sin(np.pi*t/d)**1.3,B_(b0)+k*5.2,.030*rs(.6,1.2),pn)
whoosh(B_(1.15),B_(2.02),500,3800,.42,.86);[paper(B_(1.25+i*.15),.34+.05*i,.3) for i in range(5)];thud(B_(2.02),.95,.85,.7);slap(B_(2.02),.6,2);tink(2.03,.12,1400,.3);slide(B_(2.02),B_(2.75),900,240,.07,.7)
t=t_(3.2);put(bp(nz(3.2),28,130,1)*np.minimum(1,t/.25)*np.exp(-t/.9)*3.2,B_(2.15),.32)   # far thunder
bed(2.1,24.0,1300,7800,.040,.8,.02);bed(2.1,24.0,250,900,.045,.8,.02)
for i in range(150):drip(rs(2.4,23.8),rs(.006,.024),rs(1500,4200),rs(-.9,.9),.4)
for i,t0 in enumerate((4.5,5,5.5,6,6.5,7.)):
    whoosh(B_(t0-.42),B_(t0+.02),2600,420,.16+.02*i,.92);thud(B_(t0),.72+.07*i,.95-.035*i,.85);slap(B_(t0),.35+.05*i,1+i%3);[paper(B_(t0+.03+.05*k),.30-.05*k,(-.5,.5)[i%2]) for k in range(4)]
    tink(t0+.40,.075,1650+90*i);thud(B_(t0+.40),.18,1.6,.1)
pop(B_(7.42),.12,1.5)
HIT=[8.0,9.0,10.0,10.5,11.0,11.5,12.0,12.25,12.5,12.75,13.0,13.25,13.5,13.75]
for i,h in enumerate(HIT):
    thud(B_(h),.66,1.15,.5);slap(B_(h),.30,1+i%3);t=t_(.09);put(bp(nz(.09),500,2400,1)*np.exp(-t/.018),B_(h)+1.5,.30);tink(h,.05,1500);gp=(HIT[i]-HIT[i-1]) if i else 1.
    whoosh(B_(h-min(.42,gp*.6)),B_(h-.02),900,3400,.10,.8,.7 if i%2 else -.7,0);paper(B_(h-.05),.16)
for i in range(30):paper(B_(rs(11.5,14)),.10+.12*rng.random(),rs(-.8,.8))
whoosh(B_(12.),B_(13.98),300,3600,.26,.93)
# --- peekaboo
for b0,p,pn in((14.45,1.,-.6),(15.48,1.15,.6),(16.46,1.3,0)):pop(B_(b0),.34,p,pn);squeak(b0+.03,b0+.18,900*p,1250*p,.035,40,pn)
for b0,p,pn in((14.86,.62,-.6),(15.89,.7,.6)):pop(B_(b0),.22,p,pn)
whoosh(B_(17.05),B_(17.34),900,2400,.10,.6);slide(B_(17.30),B_(17.60),420,980,.06);thud(B_(17.62),.42,1.2,.4);[paper(B_(17.63+k*.06),.24-.04*k,.5) for k in range(4)];squeak(17.74,18.02,520,820,.035,18);squeak(19.05,19.20,840,560,.030,18)
slide(B_(20.12),B_(20.48),500,1150,.06);thud(B_(20.52),.42,1.35,.3);tink(20.52,.09,1700);pop(B_(20.62),.14,1.2)
# --- one, two, three
for a,z,f0_,f1_ in((21.,21.44,420,640),(22.,22.44,470,820)):squeak(a,z,f0_,f1_,.13,24);boing(B_(z+.02),.16,1.5,.45);[drip(a+.1+.09*k,.03,1200+200*k) for k in range(4)]
squeak(23.,23.55,500,900,.13,22);squeak(23.52,23.99,880,1900,.17,34,0.,1.4);bed(23,24,60,240,.10,.35,.01)
bigpop(B_(24.),1.25);whoosh(B_(24.02),B_(25.2),420,5200,.34,.30,-.2,.4);slide(B_(24.05),B_(24.95),640,2300,.075,.8)
drip(25.0,.26,620,0,1.2);drip(25.9,.30,980,0,1.7);bed(25.42,26.27,45,170,.30,.35,.02,lambda t:.6+.4*np.sin(2*np.pi*17*t));[tink(25.6+.11*k,.02+.01*k,1700+40*k) for k in range(6)]
# --- the fountain fills the office
splash(26.25,.85,1.4);bigpop(B_(26.25),.5)
bed(26.25,31.2,420,6200,.125,.03,.35,lambda t:.80+.20*np.sin(2*np.pi*5.3*t+2*np.sin(t*3)));bed(26.4,31.4,120,520,.12,.5,.4)
for i in range(120):drip(rs(27.4,31.),rs(.015,.07),rs(500,2600),rs(-.9,.9))
for i in range(7):whoosh(B_(27.6+i*.45),B_(28.2+i*.45),700+i*90,2300+i*160,.06,.5,rs(-.7,.7),rs(-.7,.7))
t=t_(.7);put(bp(nz(.7),90,700,1)*np.exp(-t/.2)*(1-np.exp(-t/.02))+np.sin(2*np.pi*np.cumsum(190*np.exp(-t/.16)+55)/SR)*np.exp(-t/.16)*.8,B_(30.70),.62)          # and we are under
bed(30.75,47,55,320,.085,.4,1.2);bubbles(B_(30.8),B_(33),46,.12,260,900);bubbles(B_(33),B_(40),46,.07);bubbles(B_(40),B_(47),50,.055)
for b0,p,pn in((29.55,1.1,-.5),(29.9,1.3,.5),(30.25,.9,-.2),(31.4,1.5,.6),(31.9,1.2,-.6),(33.2,1.6,.3)):pop(B_(b0),.16,p,pn);squeak(b0+.06,b0+.24,1100*p,1500*p,.022,30,pn)
whoosh(B_(32.4),B_(34.2),300,1100,.12,.6,.8,0.);whoosh(B_(34.2),B_(35.05),500,1500,.12,.8);pop(B_(35.),.30,.9);squeak(35.02,35.2,700,980,.05,30)
for b0,a,z in((37.2,.8,-.6),(41.,-.8,.7),(43.6,.8,-.7),(45.4,-.6,.6)):whoosh(B_(b0),B_(b0+1.3),240,900,.10,.5,a,z)
# --- through the styles
for b0,g in((47.,.55),(47.5,.68),(48.,.95)):thud(B_(b0),.8*g,.8,.5);[paper(B_(b0)+k*1.3,.55*g,rs(-.5,.5)) for k in range(5)];t=t_(.16);put(bp(nz(.16),1400,8500,1)*np.exp(-t/.05)*(np.sign(np.sin(2*np.pi*58*t))*.5+.5),B_(b0),.30*g)
for k in range(6):paper(B_(48.7+k*.55),.20,rs(-.6,.6))
for k in range(15):                                                             # little computer
    f=(659,784,988,1175,1319,1568)[int(rng.integers(0,6))]*(2 if k%4==0 else 1);d=.045;t=t_(d);put(np.sign(np.sin(2*np.pi*f*t))*np.exp(-t/.02),B_(51.48+k*.052),.045,rs(-.6,.6))
for b0 in(53.,54.5):
    for k,(fq,dd) in enumerate(((988,.06),(1319,.24))):t=t_(dd);put(np.sign(np.sin(2*np.pi*fq*t))*np.exp(-t/(.03 if k==0 else .09)),B_(b0)+k*4,.075,.3)
for k in range(34):b0=55.45+.78*(k/34)**.8;click(b0,.16+.10*rng.random(),rs(900,1900),.03,rs(-.7,.7))
thud(B_(56.22),.5,1.2,.4)
for b0 in(57.,58.,59.):[click(b0+k*.06,.13,1300+k*130,.03,rs(-.5,.5)) for k in range(4)]
whoosh(B_(59.45),B_(60.02),700,4200,.34,.9);bigpop(B_(60.),.55)
for b0 in(61.,62.,63.):whoosh(B_(b0-.05),B_(b0+.22),2500,6500,.12,.4,-.6,.6);click(b0+.08,.12,4200,.03)     # scissors
for k in range(9):click(63.42+k*.095,.20,3300 if k%2 else 2700,.025,-.3 if k%2 else .3)
bed(63.4,64.25,900,4200,.06,.1,.12);[click(64.5+k*.5,.05,2900,.02,(-.4,.4)[k%2]) for k in range(6)]
whoosh(B_(67.45),B_(67.98),600,3000,.30,.88,.8,0);paper(B_(68.),.75);slap(B_(68.),.45,2);thud(B_(68.),.35,1.3,.3)
for k in range(12):                                                             # the pen
    d=rs(.07,.13);t=t_(d);put(bp(nz(d),2300,8200,1)*np.sin(np.pi*t/d)*(1+.5*np.sin(2*np.pi*70*t)),B_(68.25+k*.25+rs(-.03,.03)),.15*rs(.6,1),rs(-.5,.5))
for k in range(18):ice(B_(71.25+.85*k/18),.07+.05*(k/18),rs(-.7,.7))
whoosh(B_(71.3),B_(72.02),900,5200,.22,.92);[ice(B_(72.+rs(0,2.6)),.05,rs(-.8,.8)) for _ in range(9)]
for k in range(9):b0=75.+k*.125;thud(B_(b0),.30,1.5-.05*k,.45);click(b0,.26,1500-90*k,.04,rs(-.4,.4))
slide(B_(76.05),B_(76.6),210,55,.16,.8)
# --- the lamp
bed(76.4,83.5,38,130,.16,.5,.2);bed(76.4,83.5,300,800,.018,.5,.2)
pop(B_(76.75),.14,1.7,-.1);pop(B_(77.),.14,2.,.1);lampclick(77.5,.85)
t=t_(2.72);put((np.tanh(3*np.sin(2*np.pi*100*t))*.5+np.sin(2*np.pi*200*t)*.3)*np.minimum(1,t/.03)*np.minimum(1,(2.72-t)/.05)*(np.where(t<.2,np.sign(np.sin(2*np.pi*29*t))*.5+.5,1.)),B_(77.52),.035,.3)
whoosh(B_(78.),B_(79.9),130,520,.24,.55,-.2,.8)
for b0,a,z in((79.45,300,430),(80.0,360,300),(80.36,330,520),(80.96,360,560),(81.46,380,640)):squeak(b0,b0+.20,a,z,.055,15,.5)
for b0 in(80.4,81.,81.5):thud(B_(b0+.02),.34,1.4,.3);tink(b0+.02,.05,1300)
for b0 in(82.,82.33):tink(b0,.26,1180);thud(B_(b0),.32,2.0,.4);click(b0,.22,1500)
for k in range(9):drip(82.36+k*.035,.12,rs(190,330),0,.8)
slide(B_(82.66),B_(83.05),420,1500,.12);thud(B_(83.06),.55,1.2,.5);tink(83.06,.12,1300)
for k in range(16):drip(83.08+.40*(k/16)**.8,.13+.10*(k/16),rs(150,300)*(1+k/16),rs(-.3,.3),.9)
bed(83.06,83.52,50,260,.36,.25,.02,lambda t:.55+.45*np.sin(2*np.pi*(18+40*t)*t))
splash(83.5,.62,1.2,160,3200)
# --- the rocket
bed(83.5,92.02,180,2600,.17,.05,.03,lambda t:.75+.25*np.sin(2*np.pi*11*t)*np.sin(2*np.pi*1.7*t)+.35*t/4);bed(83.5,92.02,45,160,.20,.05,.03);bubbles(B_(83.6),B_(91.8),120,.10,300,1500)
for k in range(1,8):whoosh(B_(84+k-.20),B_(84+k+.22),500,4600,.26,.5);splash(84+k,.16,.5,500,7000)
for k in range(8):ice(B_(84+rs(0,.9)),.08,rs(-.6,.6));click(84.1+k*.11,.08,2300)
for k in range(6):click(86.1+k*.14,.10,3100,.025,(-.4,.4)[k%2]);click(88.05+k*.15,.13,rs(1000,1800))
for k in range(8):d=.04;t=t_(d);put(np.sign(np.sin(2*np.pi*(784,988,1175,1568)[k%4]*t))*np.exp(-t/.02),B_(89.05+k*.115),.045,rs(-.5,.5))
[paper(B_(90.05+k*.16),.26,rs(-.5,.5)) for k in range(5)];whoosh(B_(90.9),B_(92.),400,5200,.42,.96)
# --- out !
splash(92.,1.35,2.6,200,8000,1.7);thud(B_(92.),1.0,.6,.6);bed(92.1,98.2,700,5200,.036,.6,.5)
for i in range(70):drip(rs(92.7,98.1),rs(.012,.045),rs(900,3600),rs(-.9,.9),.7)
d=2.2;t=t_(d);u=t/d;put(np.sin(2*np.pi*np.cumsum(230+150*np.sin(np.pi*u)**2-60*u+9*np.sin(2*np.pi*5*t))/SR)*np.sin(np.pi*u)**.8*.8,B_(93.6),.085,-.3)    # whale
whoosh(B_(92.7),B_(94.9),260,900,.13,.5,-.5,.5);whoosh(B_(95.),B_(97.4),300,1000,.10,.5,.5,-.5)
pop(B_(97.3),.12,1.4,-.1);pop(B_(97.36),.12,1.7,.1)
whoosh(B_(98.15),B_(100.),420,4600,.50,.95);slide(B_(98.2),B_(99.93),1750,300,.10,1.35)
# --- home
splash(100.,1.05,1.8,160,5200,1.2);bed(100.05,103.2,55,330,.10,.1,.5);bubbles(B_(100.1),B_(102.5),64,.13,260,950);thud(B_(100.95),.72,.8,.2);tink(100.95,.05,900)
slurp(101.45,105.06,.62);bed(103.0,105.04,500,5200,.055,.5,.02)
drip(105.2,.26,900,0,1.5);drip(105.75,.30,640,0,1.2);squeak(105.05,105.24,520,380,.05,20,-.4);boing(B_(105.27),.13,1.9,.35);slide(B_(105.29),B_(105.62),700,1700,.075);slide(B_(105.63),B_(105.98),1700,620,.075)
bigpop(B_(106.),1.05);thud(B_(106.),.55,1.1,.3);tink(106.,.16,1250);[drip(106.05+rs(0,.4),.06,rs(900,2200),rs(-.5,.5)) for _ in range(10)]
[squeak(106.15+k*.25,106.27+k*.25,980,1240,.028,30,-.4) for k in range(4)]
pop(B_(107.28),.10,1.4,.1);pop(B_(107.36),.10,1.7,-.3)
bed(106.6,112.,180,900,.010,.4,.05)
for b0,g in((108.,.8),(108.5,.6),(109.5,.8),(110.,.6)):click(b0,.20*g,3600,.02);click(b0+.012,.12*g,1700,.03)
click(109.0,.30,1900,.03);thud(B_(109.08),.30,2.1,.5);click(109.13,.55,1500,.04);drip(109.30,.12,1300,-.1,1.4)
pop(B_(109.93),.10,1.5);pop(B_(110.9),.12,1.3,.1);pop(B_(111.35),.10,1.7,-.4)
# --- click
for k,(dt,g) in enumerate(((0,.85),(4.6,.62))):t=t_(.05);put(bp(nz(.05),1500,9500)*np.exp(-t/.0045)+bp(nz(.05),260,900)*np.exp(-t/.009)*1.1,B_(112.)+dt,g)
bed(112.1,128,140,620,.010,.5,.4)
for b0,p,pn in((113.02,1.7,-.4),(113.5,1.25,.1),(114.02,1.6,-.4),(114.5,1.15,.1)):pop(B_(b0),.11,p,pn)
for i,b0 in enumerate((116.,117.,117.5,118.,119.)):bigpop(B_(b0),.36);thud(B_(b0),.42,1.35,.3);squeak(b0+.02,b0+.20,620+70*i,900+90*i,.045,28,(-.5,-.25,0,.25,.5)[i])
for b0 in(121.,122.):squeak(b0,b0+.16,880,1180,.045,30,-.4);thud(B_(b0),.35,1.3,.3)
squeak(122.25,123.3,300,760,.040,13,-.1,.8);drip(123.3,.22,700,-.1,1.6);[ice(B_(123.4+rs(0,1.9)),.03,rs(-.6,0)) for _ in range(6)]
pop(B_(125.5),.95,1.05,-.3);t=t_(.08);put(bp(nz(.08),2200,11000,1)*np.exp(-t/.012),B_(125.5),.34,-.3);[drip(125.58+rs(0,.35),.07,rs(1200,3000),rs(-.6,.1)) for _ in range(9)]
pop(B_(125.62),.12,1.4,.1);pop(B_(125.7),.10,1.7,-.4);pop(B_(127.2),.12,1.6,.1);drip(127.22,.24,1150,-.1,1.7)
# ---------- music mix
def ir(rt,pre,bright,n=1.4):
    L=int(n*SR);t=np.arange(L)/SR;o=np.zeros((L+int(pre*SR),2),np.float32)
    for c in range(2):
        x=rng.normal(0,1,L);lo=sosfilt(butter(1,bright,fs=SR,output='sos'),x);y=lo*np.exp(-t*6.9/rt)*(1-np.exp(-t/.006))
        for _ in range(14): i=int(rng.uniform(.004,.045)*SR);y[i]+=rng.choice([-1,1])*rng.uniform(4,9)*np.exp(-i/SR/.03)
        o[int(pre*SR):,c]=y
    return o/np.sqrt((o**2).sum(0).mean())
room,hall=ir(.42,.004,5200),ir(1.1,.018,4200,1.8)
# target loudness of each stem while it is playing (LUFS, gated), room send, hall send, fx
CF={'drums':(-20.0,.06,.03,[HighpassFilter(35),Compressor(-18,3,8,90),HighShelfFilter(8000,2)]),'perc':(-30,.12,.10,[HighpassFilter(200)]),'clap':(-27.0,.22,.10,[HighpassFilter(350)]),
'gtr':(-22.5,.12,.06,[HighpassFilter(140),PeakFilter(2600,2.5,.9),Compressor(-20,2.5,6,80)]),'bass':(-21.0,.05,.0,[HighpassFilter(38),Compressor(-18,3.5,12,120),PeakFilter(900,3,.8)]),
'str':(-24.0,.14,.18,[HighpassFilter(160)]),'mallet':(-23.0,.08,.16,[HighpassFilter(220)]),'wood':(-22.0,.14,.12,[HighpassFilter(80)]),'brass':(-22.0,.14,.18,[HighpassFilter(150),PeakFilter(1500,1.5,.8),Compressor(-20,2.2,8,90)]),'tuba':(-23.0,.08,.06,[HighpassFilter(40)]),'whis':(-21.5,.08,.24,[HighpassFilter(400)]),
'harp':(-25.0,.08,.24,[HighpassFilter(90)]),'strs':(-23.0,.10,.32,[HighpassFilter(90),PeakFilter(3000,-1.5,.8)]),'spic':(-25.5,.14,.18,[HighpassFilter(90)]),'flute':(-26.0,.10,.24,[HighpassFilter(300)]),'clar':(-25.0,.12,.16,[HighpassFilter(120)]),'horn':(-23.5,.10,.30,[HighpassFilter(80)]),'timp':(-22.5,.08,.18,[HighpassFilter(32),Compressor(-16,2.5,5,120)]),'cymb':(-25.0,.05,.16,[HighpassFilter(250)])}
mix=np.zeros((NS,2),np.float32);wr=np.zeros_like(mix);wh=np.zeros_like(mix)
for k,(tg,r,h,fx) in CF.items():
    y=Z[k];y=y/np.abs(y).max()*.7;y=Pedalboard(fx)(y.T.astype(np.float32),SR).T;l=lufs(y);g=10**((tg-l)/20);y=y*g;mix+=y;wr+=y*r;wh+=y*h;print(f'{k:7s} gain {20*np.log10(g):+.1f} dB peak {np.abs(y).max():.2f}')
for w,i in ((wr,room),(wh,hall)): mix+=np.stack([fftconvolve(w[:,c],i[:,c])[:NS] for c in range(2)],1)
LPA=[(0,2e4),(30.55,2e4),(30.95,620),(33.5,760),(36.,1800),(38.6,9000),(39.6,2e4),(99.97,2e4),(100.06,520),(101.6,800),(102.7,2200),(103.5,9000),(103.9,2e4)]
from scipy.signal import sosfiltfilt
cb=np.arange(NS)/SR/(28/60);cu=np.interp(cb,[p for p,_ in LPA],[np.log(q) for _,q in LPA]);bank=[420,700,1150,1900,3200,5600,10000,2e4];lb=np.log(bank);w_=np.clip((cu-lb[0])/(lb[-1]-lb[0]),0,1)*(len(bank)-1);dry=mix.copy();o_=np.zeros_like(mix)
for i,c in enumerate(bank):
    w=np.clip(1-np.abs(w_-i),0,1)
    if w.max()<=0:continue
    y=dry if c>=2e4 else sosfiltfilt(butter(2,c,fs=SR,output='sos'),dry,axis=0);o_+=(y*(1+.35*(c<2500)))*w[:,None]
mix=o_.astype(np.float32)
sw=np.stack([fftconvolve(sfx[:,c],room[:,c])[:NS] for c in range(2)],1)*.10+np.stack([fftconvolve(sfx[:,c],hall[:,c])[:NS] for c in range(2)],1)*.05
S=sfx+sw;S*=10**((-19.5-lufs(S))/20)
def auto(K,w=.12):
    """section gains in dB, short ramps"""
    t=np.arange(NS)/SR/(28/60);p=[];v=[]
    for i,(b,g) in enumerate(K):
        if i:p+=[b-w];v+=[K[i-1][1]]
        p+=[b+(w if i else 0)];v+=[g]
    return (10**(np.interp(t,p,v)/20))[:,None].astype(np.float32)
S=S*auto([(0,1.),(4,0.),(7.9,3.),(14,4.),(20.9,6.),(23.95,-1.),(25,2.),(26.2,0.),(29,3.),(30.6,1.),(31.2,6.),(46.9,5.5),(51.4,8.),(55.3,8.),(59.4,6.),(63.3,9.),(67.4,5.),(71.2,6.),(75,5.),(77.4,2.),(80,5.),(83.4,2.),(84.7,4.5),(91.8,0.),(98.1,1.),(99.95,-1.),(101.4,3.),(105.1,2.),(105.95,-6.),(106.3,1.),(107.9,2.),(112,-2.),(113,2.),(115.9,5.),(120.9,5.),(122.2,4.),(125.4,1.)])
mix=mix*auto([(0,0.),(4,-1.),(8,-.5),(14,0.),(24,0.),(26.2,0.),(31,-2.5),(37.5,-1.),(40,-.5),(47.9,-1.5),(52,-1.5),(56,-.5),(60,0.),(64,-1.),(68,0.),(71.9,-.3),(75,-1.),(76.4,-3.5),(80,-2.5),(83.4,-1.6),(92,0.),(98.1,0.),(99.95,-1.),(103.5,0.),(107.9,0.),(112.2,1.5),(115.9,-.5),(122.3,1.)])
env=np.abs(S).max(1);n=int(.02*SR);env=sosfilt(butter(1,9,fs=SR,output='sos'),env);duck=1/(1+2.2*np.clip(env-.05,0,.5))
print('music',round(lufs(mix),1),'sfx',round(lufs(S),1),'max duck dB',round(20*np.log10(duck.min()),1))
out=mix*duck[:,None]+S;out=Pedalboard([HighpassFilter(30),Compressor(-14,1.8,15,160),LowShelfFilter(110,1.0),HighShelfFilter(9000,1.5)])(out.T.astype(np.float32),SR).T
from scipy.ndimage import minimum_filter1d,uniform_filter1d
from scipy.signal import resample_poly
def limit(x,ceil=10**(-1.5/20),la=.004,rel=.07):
    pk=np.maximum.reduceat(np.abs(resample_poly(x,4,1,axis=0)).max(1),np.arange(0,len(x)*4,4))
    g=np.minimum(1,ceil/np.maximum(pk,1e-9));w=int(la*SR)|1;g=minimum_filter1d(g,2*w+1)
    o=np.empty_like(g);c=1.;k=np.exp(-1/(rel*SR))
    gl=g.tolist();ol=[0.]*len(gl)
    for n,v in enumerate(gl): c=v if v<c else v+(c-v)*k; ol[n]=c
    return x*uniform_filter1d(np.array(ol),w)[:,None]
g0=-14.0-lufs(out)
for _ in range(3): up=limit(out*10**(g0/20));g0+=-14.0-lufs(up)
print('final gain',round(g0,2),'lufs',round(lufs(up),2),'peak',round(20*np.log10(np.abs(up).max()),2))
N=int(TOTAL*SR);up=up[:N].copy();fd=int(.35*SR);up[-fd:]*=np.linspace(1,0,fd)[:,None]**1.5
sf.write('@ROOT@/v2/mus/mix.wav',up,SR,subtype='PCM_24')

q=lambda b:b*28/60
for a,b,nm in((0,4,'S1'),(4,8,'S2'),(8,14,'S3'),(14,20,'S4'),(20,24,'S5'),(24,26.2,'pop'),(26.2,30.7,'fountain'),(30.7,40,'under'),(40,48,'real'),(48,52,'paper'),(52,56,'pixel'),(56,60,'brick'),(60,64,'pop-art'),(64,68,'knit'),(68,71.5,'pen'),(71.5,76,'glass'),(76.4,83.4,'deep'),(83.5,92,'rocket'),(92,98.2,'waltz'),(98.2,100,'fall'),(100,105,'slurp'),(105,108,'plug'),(108,112,'clock'),(112,116,'photo'),(116,122.3,'words'),(122.3,128,'bubble')):print(f"{nm:9s} mix {lufs(up,q(a),q(b)):6.1f} | music {lufs(mix,q(a),q(b)):6.1f} | sfx {lufs(S,q(a),q(b)):6.1f}")
BD=[(30,60),(60,120),(120,250),(250,500),(500,1000),(1000,2000),(2000,4000),(4000,8000),(8000,16000)]
for a,b,nm in((26.3,30.5,'fount'),(40,47,'real'),(60,64,'pop'),(72,75,'glass'),(84,92,'rocket'),(93,98,'waltz'),(116,122.5,'words')):x=up[int(q(a)*SR):int(q(b)*SR)].mean(1);X=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2;f_=np.fft.rfftfreq(len(x),1/SR);l=[10*np.log10(X[(f_>=c)&(f_<d)].sum()) for c,d in BD];print(f'{nm:7s}',' '.join(f'{v-max(l):5.0f}' for v in l))
M=mix*duck[:,None];Bq=lambda x:bp(x.mean(1),300,6000);sb,mb=Bq(S),Bq(M);row=[]
for nm,b in dict(flip=2.02,drop1=4.5,drop6=7,stamp=8,stamp10=12.75,peek=14.45,hop=17.62,pull=21.1,POP=24,drip=25.9,gush=26.25,under=30.72,friend=35,bite=48,pixel=51.6,brick=55.8,star=60,needle=63.6,page=68,glass=71.9,out=75.5,lamp=77.5,pat=82,flip2=82.9,launch=83.5,breach=92,splash=100,slurp=104.6,plop=105.75,plug=106,flap=109.12,shutter=112,word1=116,word5=119,bubble=125.5,tiny=127.22).items():
    a=int(q(b)*SR);w=int(.09*SR);r=lambda x:10*np.log10((x[a:a+w]**2).mean()+1e-10);row.append(f'{nm} {r(sb)-r(mb):+.0f}')
print(' | '.join(row))

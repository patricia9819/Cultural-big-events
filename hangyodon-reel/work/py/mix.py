import numpy as np,sys,soundfile as sf,subprocess
sys.path.insert(0,'py')
from smp import *
from scipy.signal import fftconvolve,butter,sosfilt,lfilter
from pedalboard import Pedalboard,Compressor,HighpassFilter,LowShelfFilter,HighShelfFilter,PeakFilter,Limiter
rng=np.random.default_rng(5);FPS=60;TOTAL=3520/FPS;Z=np.load('stems.npz');NS=len(Z['bass']);F=lambda f:f/FPS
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
# --- A
for f in (0,14,28): thud(f,.55,.9);slap(f,.35,1)
for f,p in zip((112,119,126,140),(1,.95,.9,.75)): thud(f,.7,p);slap(f,.4,1+int(f)%3)
for i in range(22): paper(50+i*7,.16,-.6 if i%2==0 else .6)
slide(174,222,420,190,.05,1.4)
whoosh(226,262,250,900,.10,.7);pop(228,.18,.6)
bigpop(280,.95);whoosh(281,320,400,4200,.42,.85);slide(284,318,260,1500,.09,1.6);whoosh(316,336,900,3500,.2,.4)
# --- B
whoosh(318,336,2500,500,.25,.85);thud(336,.9,.8);paper(336,.4)
for i,f in enumerate((364,392,420)): thud(f,.6,1+.1*i,.3);paper(f,.22);pop(f+2,.25,1+.18*i,(-.3,.3)[i%2]);
for f in range(430,448,3): paper(f,.13,(-.4,.4)[f%2])
bigpop(448,.6);whoosh(446,500,300,5200,.42,.35)
for i in range(10): pop(450+i*5,.16,.8+.09*i,(-.5,.5)[i%2])
slide(450,498,380,1250,.10,.8);whoosh(532,552,900,3000,.22,.5,-.6,.6);slide(546,560,1500,300,.14,1)
thud(560,1.15,.75,.8);slap(560,.8,2);smp(VS+'VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_mp_loose.wav',560,.16);boing(562,.42,1.05,.95)
for i,f in enumerate((574,588,602)): pop(f,.3,.8+.14*i,(-.5,.5)[i%2]);thud(f,.25,1.6,.2)
thud(616,.5,1.2);slap(616,.4,3);pop(700,.10,1.7);pop(711,.08,1.5)
whoosh(756,785,500,3800,.32,.9)
# --- C
for i in range(4): ice(784+56*i,.75,.75 if i%2 else -.75);whoosh(784+56*i+4,784+56*i+50,900,1800,.07,.5,-.6 if i%2==0 else .6,.6 if i%2==0 else -.6)
for i in range(6): pop(896+7*i,.18,.9+.08*i)
slide(984,1010,1300,320,.09);whoosh(988,1028,900,220,.34,.8);bigpop(1010,.35)
for f in (1032,1046,1072,1086,1100): # one cricket
    for k in range(3): t=t_(.035);put(np.sin(2*np.pi*4300*t)*np.sin(np.pi*t/.035)*(1+.6*np.sin(2*np.pi*115*t)),f+k*3.2,.035,.55)
for k,f in enumerate((1036,1059,1082,1105)): smp(VP+'claves/Claves1_Hit_v1_rr%d_Close.wav'%(k+1),f,.05,-.6+.35*k)
whoosh(1118,1144,300,2600,.26,.3);pop(1156,.12,1.6)
for f,g in ((1180,.2),(1208,.22)): whoosh(f-6,f+8,1200,500,g,.6);pop(f+5,.2,.55)
whoosh(1222,1246,600,3000,.25,.4)
# --- D
whoosh(1238,1262,2500,700,.18,.3);bubbles(1246,1310,46,.13);whoosh(1246,1296,350,900,.20,.6)
for i in range(7): ice(1262+i*8,.22,(-.4,.3,-.1,.5,-.5,.1,.4)[i]);pop(1263+i*8,.12,.6+.05*i)
for a,n in ((1260,2),(1344,4),(1456,6)):
    for i in range(n): pop(a+7*i,.26,.65+.07*i);thud(a+7*i,.18,1.7,.1)
bubbles(1310,1640,60,.05);bubbles(1344,1372,20,.12);bubbles(1456,1486,26,.12)
for f in (1346,1352,1458,1466): ice(f,.13,rng.uniform(-.5,.5))
slide(1344,1366,500,780,.05);slide(1456,1480,520,980,.07)
# sun gives up : deflating balloon
d=.62;t=t_(d);u=t/d;fr=(820*(1-u)**1.1+170)*(1+.05*np.sin(2*np.pi*23*t));ph=np.cumsum(fr)/SR;y=np.tanh(3*np.sin(2*np.pi*ph))*(.55+.45*np.sign(np.sin(2*np.pi*(34-14*u)*t)));y=bp(y,300,3200,1)*np.minimum(1,t/.01)*(1-u)**.6;put(y,1568,.20,-.35)
pop(1567,.25,.6);bubbles(1566,1584,8,.12)
for i in range(6): pop(1584+4*i,.12,1.1)
whoosh(1640,1678,250,2600,.55,.85);bubbles(1644,1712,70,.14)
for i in range(8): ice(1650+i*4+rng.uniform(-1,1),.18,rng.uniform(-.8,.8))
whoosh(1680,1714,2200,280,.38,.25)
# --- E
t=t_(1.4);put(bp(nz(1.4),1800,5200,1)*.35*(.6+.4*np.sin(2*np.pi*9*t))*np.minimum(1,t/.05)*np.minimum(1,(1.4-t)/.1),1712,.05)
for f in (1792,1820,1848): pop(f,.26,.6)
pop(1906,.18,1.5);whoosh(1916,1928,800,3200,.30,.7)
for i in range(6): smp(VS+'VSCO 1 Percussion/varWood/claves_mp.wav',1918+i*1.2,.05,-.6+.24*i) if False else None
for f in (1932,1946,1960): pop(f,.10,1.8)
whoosh(1984,2002,2500,700,.18,.4)
whoosh(2006,2016,2000,600,.2,.9);thud(2016,.8,.95);slap(2016,.6,1);whoosh(2034,2044,2400,500,.25,.9);thud(2044,1.2,.7,.9);slap(2044,.9,2);slap(2044,.5,3)
for i in range(6): thud(2060+i*2.3,.12,1.8,.2)
whoosh(2090,2132,300,2400,.36,.75)
# --- F
t=t_(1.9);put(bp(nz(1.9),250,900,1)*np.sin(np.pi*t/1.9)*(.7+.3*np.sin(2*np.pi*1.3*t)),2120,.10)
for i in range(4): pop(2156+7*i,.24,.8+.1*i)
smp('samples/VSCO-2-CE/Percussion/Ratchet1-Fast_v1_rr1_Sum.wav',2206,.12,0,.2);slide(2212,2240,1700,360,.17,1.2);whoosh(2212,2236,600,3000,.2,.4)
thud(2240,1.05,.8,.6);boing(2242,.36,1.3,.7)
for i in range(1,8): pop(2240+14*i,.17,1.0+(i%2)*.3,(-.3,.3)[i%2]);
for i in range(6): pop(2296+4*i,.12,1.3)
for b in range(8): # marching feet, squeaky toy shoes
    f=2352+28*b;thud(f,.40,1.7,.4);paper(f,.25);t=t_(.07);fr=(1500 if b%2 else 1250)*(1+.35*np.sin(np.pi*t/.07));put(np.sin(2*np.pi*np.cumsum(fr)/SR)*np.sin(np.pi*t/.07)**.7,f+1,.11,.3)
for f in (2352,2464): bigpop(f,.4);whoosh(f,f+26,3000,1200,.16,.15)
whoosh(2546,2574,3200,500,.30,.85);bigpop(2574,.3)
# --- G
def cut(f,g=.22): whoosh(f-5,f+7,1800,5200,g,.5)
for i in range(1,8): cut(2576+56*i if i<=6 else 2940)
for f in (2578,2606): # coin
    for k,(fq,dd) in enumerate(((988,.07),(1319,.28))): t=t_(dd);put(np.sign(np.sin(2*np.pi*fq*t))*np.exp(-t/(.03 if k==0 else .10)),f+k*4,.17,.3)
for k in range(5): paper(2634+k*7,.6,(-.4,.4)[k%2])
for f in (2688,2702,2716,2730): pop(f,.3,.7);slap(f,.2,3)
for k in range(9): t=t_(.09);put(bp(nz(.09),2200,8000,1)*np.sin(np.pi*t/.09),2744+k*5.4,.22*rng.uniform(.6,1),rng.uniform(-.4,.4))
t=t_(.9);bz=np.tanh(4*np.sin(2*np.pi*120*t))*.5+np.sin(2*np.pi*240*t)*.3;put(bp(bz,200,2600,1)*np.minimum(1,(.9-t)/.08)*(np.where(t<.18,np.sign(np.sin(2*np.pi*31*t))*.5+.5,1)),2801,.16)
for f in (2803,2806,2810,2843): ice(f,.10)
for f in (2856,2870,2884,2898): thud(f,.22,1.9,.2);pop(f,.16,.8)
for k in range(5): pop(2912+k*3,.14,.9+.1*k)
for k in range(9): smp(VP+'claves/Claves1_Hit_v1_rr%d_Close.wav'%(k%4+1),2940+k*2.6,.06,rng.uniform(-.5,.5))
for i in range(8): cut(2968+7*i,.16);slap(2968+7*i,.16,1+i%3)
# --- H
bigpop(3024,.45);whoosh(3022,3080,300,1500,.34,.7,-.7,.7);whoosh(3060,3136,900,3600,.40,.88,.7,-.7)
for i in range(20): pop(3052+i*4.2,.16,.6+.045*i,rng.uniform(-.5,.5))
thud(3136,1.05,.85,.9);slap(3136,.7,2);ice(3136,.25);thud(3164,.35,1.2,.1);pop(3164,.2,.45)
slide(3172,3192,1300,520,.08);bigpop(3192,1.0);boing(3194,.20,1.6,.5)
# burp
d=.34;t=t_(d);u=t/d;ph=np.cumsum((88+26*np.sin(np.pi*u))*(1+.06*np.sin(2*np.pi*27*t)))/SR;saw=2*(ph%1)-1;y=bp(saw,330,560,1)*1.4+bp(saw,850,1200,1)*.7+saw*.08;put(y*np.sin(np.pi*u)**.5*(.7+.3*np.sin(2*np.pi*31*t)),3220,.42,-.25);bubbles(3222,3242,5,.1)
whoosh(3226,3250,500,3600,.34,.8)
for f,g in ((3247,.5),(3252,.38)): t=t_(.05);put(bp(nz(.05),1800,9000)*np.exp(-t/.004)+bp(nz(.05),300,900)*np.exp(-t/.008),f,g)
for f in (3248,3276,3292,3304,3332): thud(f,.55,1.3,.35);slap(f,.38,1)
pop(3388,.40,1.2,-.2);pop(3416,.75,1.7,.2)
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
CF={'drums':(-20.5,.06,.03,[HighpassFilter(35),Compressor(-18,3,8,90),HighShelfFilter(8000,2)]),'perc':(-31,.12,.10,[HighpassFilter(200)]),'clap':(-27.5,.22,.10,[HighpassFilter(350)]),
'gtr':(-21.5,.12,.06,[HighpassFilter(140),PeakFilter(2600,2.5,.9),Compressor(-20,2.5,6,80)]),'bass':(-21.0,.05,.0,[HighpassFilter(38),Compressor(-18,3.5,12,120),PeakFilter(900,3,.8)]),
'str':(-24.5,.14,.16,[HighpassFilter(160)]),'mallet':(-22.0,.08,.16,[HighpassFilter(220)]),'wood':(-21.5,.14,.12,[HighpassFilter(80)]),'brass':(-21.0,.14,.16,[HighpassFilter(150),PeakFilter(1500,1.5,.8),Compressor(-20,2.2,8,90)]),'tuba':(-23.0,.08,.06,[HighpassFilter(40)]),'whis':(-21.0,.08,.24,[HighpassFilter(400)])}
mix=np.zeros((NS,2),np.float32);wr=np.zeros_like(mix);wh=np.zeros_like(mix)
for k,(tg,r,h,fx) in CF.items():
    y=Z[k];y=y/np.abs(y).max()*.7;y=Pedalboard(fx)(y.T.astype(np.float32),SR).T;l=lufs(y);g=10**((tg-l)/20);y=y*g;mix+=y;wr+=y*r;wh+=y*h;print(f'{k:7s} gain {20*np.log10(g):+.1f} dB peak {np.abs(y).max():.2f}')
for w,i in ((wr,room),(wh,hall)): mix+=np.stack([fftconvolve(w[:,c],i[:,c])[:NS] for c in range(2)],1)
sw=np.stack([fftconvolve(sfx[:,c],room[:,c])[:NS] for c in range(2)],1)*.10+np.stack([fftconvolve(sfx[:,c],hall[:,c])[:NS] for c in range(2)],1)*.05
S=sfx+sw;S*=10**((-19.5-lufs(S))/20)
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
sf.write('hangyodon/public/mix.wav',up,SR,subtype='PCM_24')
for a,b,nm in ((0,5.6,'A'),(5.6,13,'B'),(13,20.5,'C'),(20.5,28,'D'),(28,35.4,'E'),(35.4,42.9,'F'),(42.9,50.4,'G'),(50.4,58.6,'H')): print(nm,'mix',round(lufs(up,a,b),1),'| music',round(lufs(mix,a,b),1),'sfx',round(lufs(S,a,b),1))

M=mix*duck[:,None]
print('event audibility: sfx peak-window level minus music level (dB, 300Hz-6k)')
B=lambda x:bp(x.mean(1),300,6000)
sb,mb=B(S),B(M);row=[]
for nm,f in dict(slam=0,clock=112,po=280,box=336,hop=364,burst=448,land=560,badge=616,ice=784,into=1010,blink=1180,cube=1262,txt1=1260,txt3=1456,sun=1575,flood=1665,dots=1820,ding=1906,concl=2016,stamp=2044,drop=2225,plush=2240,march=2380,coin=2606,paper=2634,pop=2688,neon=2803,cut=2982,lid=3136,plug=3192,burp=3226,shut=3247,yang=3332,look=3416).items():
    a=int(F(f)*SR);w=int(.09*SR);q=lambda x:10*np.log10((x[a:a+w]**2).mean()+1e-10);row.append(f'{nm} {q(sb)-q(mb):+.0f}')
print(' | '.join(row))

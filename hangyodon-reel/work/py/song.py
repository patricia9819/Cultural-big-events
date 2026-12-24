import numpy as np,glob,re,os,sys
sys.path.insert(0,'py')
from smp import *
from scipy.signal import resample,fftconvolve,butter,sosfilt,sosfiltfilt
import soundfile as sf
rng=np.random.default_rng(12)
FPS=60;BF=28;BT=BF/FPS;TOTAL=3520/FPS;NS=int((TOTAL+3)*SR)
SW=.575
def T(b,swing=True):
    i=np.floor(b);f=b-i
    if swing: f=f/.5*SW if f<=.5 else SW+(f-.5)/.5*(1-SW)
    return (i+f)*BT
V='samples/VSCO-2-CE/';D='samples/virtuosity_drums/Samples/'
class Inst:
    def __init__(s,pat,rx,off=0,maxlen=3.):
        s.m={}
        for p in sorted(glob.glob(pat,recursive=True)):
            m=re.search(rx,p)
            if m: s.m.setdefault(midi(m[1])+off,[]).append(p)
        s.maxlen=maxlen;s.rr=0;s.cents={}
    def note(s,q,dur,vel=1.,rel=.06,detune=0,bright=None):
        ks=np.array(sorted(s.m));k=ks[np.argmin(np.abs(ks-q)+.01*(ks>q))];l=s.m[k];s.rr+=1+int(rng.integers(0,2));p=l[s.rr%len(l)]
        x=load(p,s.maxlen)
        if p not in s.cents:
            b=f0(x,k);c=(12*np.log2(b[2]/440)+69-k-b[1])*100;s.cents[p]=c if abs(c)<30 else 0
        r=2**((q-k-s.cents[p]/100+detune/100)/12);n=int(min(len(x)/r,(dur+rel)*SR+400));src=x[:int(n*r)+8]
        y=resample(src,max(16,int(len(src)/r)),axis=0).astype(np.float32)[:n]
        e=np.ones(len(y));a=int(dur*SR);
        if a<len(y): e[a:]=np.exp(-(np.arange(len(y)-a))/(rel*SR/3.5))
        y=y*e[:,None]
        if vel<.85: # softer = darker
            fc=2500+9000*vel;y=sosfilt(butter(1,min(fc,20000),fs=SR,output='sos'),y,axis=0)
        return y*vel
gtr=Inst('samples/tonejs-instruments/samples/guitar-acoustic/*.wav',r'/([A-G]s?\d)\.wav')
bas=Inst('samples/dsmolken.double-bass/pizz/pizz_*_[fm][abcd].wav',r'pizz_([a-g]b?\d)_')
vln=Inst(V+'Strings/Violin Section/Pizz/*v2*.wav',r'Pizz_([A-G]#?\d)_',12);vla=Inst(V+'Strings/Viola Section/pizz/*v2*.wav',r'pizz_([A-G]#?\d)_',12)
bsn=Inst(V+'Woodwinds/Bassoon/stac/*v2*.wav',r'oon_([A-G]#?\d)_',12);tpt=Inst(V+'Brass/Trumpet/stac/*v2*.wav',r'stac_([A-G]#?\d)_',12);hrm=Inst(V+'Brass/Trumpet/harmonM-sus/*v3*.wav',r'sus_([A-G]#?\d)_',12)
tub=Inst(V+'Brass/Tuba/stac/*v2*.wav',r'stac_([A-G]#?\d)_',12);glk=Inst(V+'Percussion/Glock/*.wav',r'medium_([A-G]#?\d)',12);xyl=Inst(V+'Percussion/Xylo/*.wav',r'Medium_([A-G]#?\d)_',12);mar=Inst(V+'Percussion/Marimba/*.wav',r'rigger_([A-G]#?\d)_',12)
bus={}
def put(name,y,t,pan=0.,g=1.,human=.006,wid=.5):
    b=bus.setdefault(name,np.zeros((NS,2),np.float32));t=t+(rng.normal(0,human) if human else 0);i=max(0,int(t*SR))
    if y.ndim==1:y=np.repeat(y[:,None],2,1)
    m=y.mean(1,keepdims=True);y=m+(y-m)*wid*2 if wid!=.5 else y
    a=(pan+1)*np.pi/4;y=y*np.array([np.cos(a),np.sin(a)])*1.414*g;n=min(len(y),NS-i);
    if n>0:b[i:i+n]+=y[:n]
def v(x,s=.07): return float(np.clip(x*(1+rng.normal(0,s)),.05,1.3))
# ---------------- drums
def pick(pat):
    l=sorted(glob.glob(pat));assert l,pat;return l
_rr={}
def dr(key,mics,t,g,pan=0,human=.004,maxlen=1.2,bus_='drums'):
    # mics: list of (glob, gain) with same round robin index
    _rr[key]=_rr.get(key,-1)+1+int(rng.integers(0,2));h=rng.normal(0,human)
    for pat,mg in mics:
        l=pick(pat);put(bus_,load(l[_rr[key]%len(l)],maxlen)*1.,t+h,pan,g*mg,0)
def kick(t,g=1):  vl=3 if g>.8 else 2;dr('k%d'%vl,[(D+f'kickmic/kick/*snoff_vl{vl}*',.95),(D+f'oh/kick/*snoff_vl{vl}*',.28),(D+f'room/kick/*snoff_vl{vl}*',.25)],t,g)
def snare(t,g=1,art='center'):
    fs=sorted(glob.glob(D+f'snaremic/snare/*snare_{art}_*'),key=lambda f:int(re.search(r'vl(\d+)',f)[1]) if 'vl' in f else 0);n=len(fs)
    i=int(np.clip(round((.25+.7*min(g,1))*(n-1)+rng.normal(0,.05*n)),0,n-1));nm=os.path.basename(fs[i])[len('snaremic'):]
    h=rng.normal(0,.004)
    for mc,mg in (('snaremic',.75),('oh',.35),('room',.35)): put('drums',load(D+f'{mc}/snare/{mc}{nm}',1.2),t+h,0,g*mg,0)
    return
    dr('s'+art,[(D+f'snaremic/snare/*snare_{art}*',.75),(D+f'oh/snare/*snare_{art}*',.35),(D+f'room/snare/*snare_{art}*',.35)],t,g)
def xst(t,g=1): snare(t,g,'crossstick')
def hat(t,g=1,art='closed',vl=2): dr(f'h{art}{vl}',[(D+f'oh/hh/*hh_{art}_vl{vl}*',.6),(D+f'room/hh/*hh_{art}_vl{vl}*',.25)],t,g,.25,maxlen=.6 if art!='open' else 1.5)
P=D+'perc/close/'
def perc(k,pat,t,g,pan=0,maxlen=1.5,human=.005,b='perc'): dr('p'+k+pat,[(P+k+'/'+pat,1.)],t,g,pan,human,maxlen,b)
def shaker(t,g): perc('shaker','LShaker_Shake1*',t,g,-.35,.35)
def crash(t,g=1,kind='ff'): put('drums',load(pick(V+f'VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_{kind}_loose.wav')[0],3.5),t,-.1,g,0)
def clap(t,g=1):  # several people
    for i in range(7):
        n=int(.09*SR);x=rng.normal(0,1,n);fc=rng.uniform(900,1700);y=sosfilt(butter(2,[fc*.62,fc*1.7],'band',fs=SR,output='sos'),x)*np.exp(-np.arange(n)/SR/rng.uniform(.010,.019))
        hi=sosfilt(butter(1,3500,'high',fs=SR,output='sos'),x)*np.exp(-np.arange(n)/SR/.005)*.18
        put('clap',((y+hi)*.55).astype(np.float32),t+abs(rng.normal(0,.007)),rng.uniform(-.6,.6),g*rng.uniform(.6,1),0)
# ---------------- pitched helpers
CH={'C':[67,60,64,72],'A7':[67,61,64,69],'Dm':[69,62,65,69],'G7':[67,62,65,71],'D7':[69,62,66,72],'E7':[68,62,64,71],'Am':[69,60,64,69],'F':[69,60,65,69],'Fm':[68,60,65,72],
'D':[69,62,66,74],'B7':[69,63,66,71],'Em':[67,64,67,71],'G':[67,62,67,71],'Gm':[67,62,67,70],'A':[69,61,64,69]}
RT={'C':36,'A7':33,'Dm':38,'G7':31,'D7':38,'E7':40,'Am':33,'F':41,'Fm':41,'D':38,'B7':35,'Em':40,'G':31,'Gm':31,'A':33}
def strum(ch,t,g=.8,up=False,dur=.35,sp=.011,b='gtr',pan=-.28):
    ns=CH[ch] if not up else CH[ch][::-1][:3]
    for i,q in enumerate(ns): put(b,gtr.note(q,dur,v(g)*(1 if not up else .8),.05,rng.normal(0,3)),t+i*sp*rng.uniform(.75,1.3)+rng.normal(0,.003),pan,.62,0)
def chunk(t,g=.5): # muted strum
    for i,q in enumerate([60,64,67,69]): put('gtr',gtr.note(q,.022,v(g),.018),t+i*.004,-.28,.7,.001)
def bass(q,t,dur=.33,g=.9): put('bass',bas.note(q,dur,v(g,.05),.07,rng.normal(0,3)),t,0,1.,.004)
def groove(b0,chs,dens=1,g=1,oom=True):
    """chs: list of chords, 2 beats each"""
    for i,c in enumerate(chs):
        b=b0+i*2;r=RT[c]
        strum(c,T(b),.62*g,dur=.25);chunk(T(b+.5),.34*g)
        strum(c,T(b+1),.88*g,dur=.16);strum(c,T(b+1.5),.60*g,True,.18)
        if oom:
            fifth=r+7 if r+7<46 else r-5
            bass(r,T(b));bass(fifth,T(b+1),.28,.78)
            if dens>1 and i%2==1: bass(RT[chs[(i+1)%len(chs)]]-1,T(b+1.5),.14,.6)
def beat(b0,n,lvl=1,hatart='closed',claps=True):
    for b in range(n):
        t=b0+b
        if b%2==0: kick(T(t),.95*min(lvl,1.1))
        else:
            (snare if lvl>=.9 else xst)(T(t),.62*lvl)
            if claps: clap(T(t),.62)
        if lvl>=.9 and b%4==2: kick(T(t+.5),.55)
        hat(T(t),.34*lvl,hatart,2);hat(T(t+.5),.24*lvl,hatart,1)
        shaker(T(t),.16*lvl);shaker(T(t+.5),.24*lvl)
        if lvl>=1 and b%4==3 : snare(T(t+.5),.16,'offcenter') if False else None
def mel(notes,b0,fn,tr=0):
    for b,q,d,*r in notes: fn(q+tr,T(b0+b),d*BT,r[0] if r else .9)
def M(ins,b,pan,g,rel=.06,leg=.92,maxd=9): return lambda q,t,d,vv:put(b,ins.note(q,min(d*leg,maxd),v(vv,.06),rel,rng.normal(0,4)),t,pan,g,.006)
# ---------------- whistle : physically-flavoured (sine + turbulent breath, scoops, drift)
def whistle(seq,b0,tr=0,g=.5,pan=.12):
    t0=T(b0+seq[0][0])-.1;t1=T(b0+seq[-1][0]+seq[-1][2])+.35;n=int((t1-t0)*SR);tt=np.arange(n)/SR+t0;p=np.zeros(n);a=np.zeros(n)
    pr=None
    for b,q,d,*r in seq:
        s=T(b0+b)+rng.normal(0,.008);e=T(b0+b+d);q=q+tr;i0,i1=int((s-t0)*SR),int((e-t0)*SR)
        x=np.arange(n-i0)/SR;st=(pr if pr is not None and abs(pr-q)<8 and s-pe<.05 else q-rng.uniform(.9,1.8));gl=.035 if pr is not None else .05
        cur=q+(st-q)*np.exp(-x/gl*1.6)+rng.normal(0,.04);vib=np.clip((x-.16)/.2,0,1)*.20*np.sin(2*np.pi*rng.uniform(5.2,6.0)*x+rng.uniform(0,6));p[i0:]=cur+vib
        L=max(i1-i0,900);en=np.minimum(1,np.arange(L)/(.028*SR))*np.minimum(1,(L-np.arange(L))/(.045*SR));en*=(.78+.22*np.exp(-np.arange(L)/SR/.12))*(r[0] if r else 1);a[i0:i0+L]=np.maximum(a[i0:i0+L],en[:n-i0]);pr,pe=q,e
    if p[0]==0:p[:np.argmax(p>0)]=p[np.argmax(p>0)]
    dr_=np.cumsum(rng.normal(0,1,n//480+2));dr_-=np.linspace(dr_[0],dr_[-1],len(dr_));p+=np.interp(np.arange(n),np.arange(len(dr_))*480,dr_)*.012
    f=440*2**((p-69)/12);ph=2*np.pi*np.cumsum(f)/SR;am=sosfilt(butter(1,18,fs=SR,output='sos'),rng.normal(0,1,n))*1.1;am=1+np.clip(am,-.25,.25)
    y=(np.sin(ph)+.035*np.sin(2*ph+.4)+.012*np.sin(3*ph))*am
    # breath noise ring-modulated onto the pitch + open air
    nb=sosfilt(butter(2,260,fs=SR,output='sos'),rng.normal(0,1,n))*3.2;air=sosfilt(butter(1,[1800,7500],'band',fs=SR,output='sos'),rng.normal(0,1,n))
    y=(y+nb*np.cos(ph)*.22+air*.035)*a;put('whis',(y*.5).astype(np.float32),t0,pan,g,0)
HOOK=[(0,79,.5,1),(.5,76,.5,.8),(1,79,.5,1),(1.5,81,.5,.85),(2,79,.75,1),(3,76,.5,.85),(3.5,73,.5,.8),
(4,74,.5,1),(4.5,77,.5,.8),(5,81,.5,1),(5.5,77,.5,.85),(6,79,1,1),(7.5,77,.5,.75),
(8,76,.5,1),(8.5,79,.5,.8),(9,84,1,1.05),(10,83,.5,.95),(10.5,81,.5,.8),(11,79,.5,.95),(11.5,76,.5,.8),
(12,77,.5,1),(12.5,81,.5,.85),(13,79,.5,1),(13.5,71,.5,.8),(14,72,.9,1.05),(15,84,.35,1.1)]
B=lambda bar:bar*4
MT,MX,MG,MB=M(tpt,'brass',.18,.52,.08,.8),M(xyl,'mallet',.35,.42,.25,1,.5),M(glk,'mallet',-.35,.26,.8,1,1.),M(bsn,'wood',-.12,.62,.07,.8)
MP,MV=M(vln,'str',.25,.7,.2,1,.5),M(vla,'str',-.3,.6,.2,1,.5);MM=M(mar,'mallet',-.2,.7,.3,1,.5);MU=M(tub,'tuba',.05,.75,.07,.8);MH=M(hrm,'brass',.15,.45,.09,.95)
# ======== A  bars 0-2 : grey Monday
for b,q in ((0,36),(1,43-12),(2,34),(3,41-12)): MU(q,T(b),.36*BT*1.6,.8)
for b,q,d in ((4,36,.8),(5,35,.8),(6,34,.8),(7,33,1.3)): MU(q,T(b),d*BT,.8)
mel([(0,63,.6,.8),(1.5,62,.4,.6),(2,60,.8,.8),(3.5,59,.4,.6),(4,60,.5,.75),(5,59,.5,.7),(6,58,.5,.65),(7,57,1,.65)],0,MB,-12)
for b in np.arange(0,8,1.): perc('claves','Claves1_Hit_v1*',T(b),.13 if b%2 else .2,.3)
# bar 2 : hush, pop, whoosh
MP(48+12,T(8),.3,.55);MP(47+12,T(9),.3,.45)
g_=load(V+'Miscellania Raw/Misc 2/glock_glisses/glock_fx_up_pentatonic_med_01.wav',2.5);put('mallet',g_,T(10)+.02,-.1,.4,0)
snare(T(11),.35);snare(T(11.5),.45);snare(T(11.75),.5)
# ======== B  bars 3-6
A8=['C','A7','Dm','G7','C','A7','Dm','G7']
groove(12,A8[:4],1);beat(12,8,.8)
for b,q in ((12,72),(12.5,72),(13,76),(14.5,73),(15,69)): MX(q,T(b),.3,.85)
crash(T(12),.32,'mp')
for i,q in enumerate([62,65,69,74,77,81,83,86]): MX(q,T(16+i*.5),.3,.6+.05*i);MP(q-12,T(16+i*.5),.3,.6+.05*i)
for b in (18,18.5,19,19.25,19.5,19.75): snare(T(b,False) if b%1 in(.25,.75) else T(b),.3+.25*(b-18)/2)
crash(T(20),.62);groove(20,['C','A7','Dm','G7'],2,1.05);beat(20,8,1.05)
mel(HOOK[:7]+[h for h in HOOK[7:13]],20,MT);mel(HOOK[:13],20,MX,0)
for b,q in ((20,60),(22,61),(24,62),(26,59)): MH(q+7,T(b),1.6*BT,.5);MH(q+4 if q!=62 else 65,T(b),1.6*BT,.45)
snare(T(27.5),.4);kick(T(27),.8)
# ======== C  bars 7-10 : staring contest
for i,(r,c) in enumerate((('Am',69),('E7',68),('Am',69),('F',69))):
    b=28+i*2;bass(RT[r],T(b),.3,.8);bass(RT[r]+7 if RT[r]<40 else RT[r]-5,T(b+1),.25,.6)
    for k_ in (.5,1.5):
        for q in CH[r][1:4]: MP(q,T(b+k_),.2,.42)
    xst(T(b+1),.35)
for i,b in enumerate((28,30,32,34)):   # ice cube bonks, left/right with the picture
    pan=.75 if i%2 else -.75
    put('mallet',xyl.note(88 if i%2 else 81,.3,.9,.3),T(b),pan,.55,0);put('mallet',xyl.note(93 if i%2 else 86,.3,.6,.3),T(b)+.05,pan,.3,0)
mel([(0,57,.4),(.75,60,.25,.7),(1,64,.4),(2,62,.4),(2.75,59,.25,.7),(3,56,.7),(4,57,.4),(4.75,60,.25,.7),(5,64,.4),(6,65,.4),(6.75,64,.25,.7),(7,60,.5)],28,MB)
perc('triangle','Triangle1_HitM_v1*',T(38),.32,.2)      # the void
MP(64,T(40.5),.3,.5);MP(65,T(41),.3,.6);MP(66,T(41.5),.3,.7)
for i,q in enumerate([67,69,71,74]): MP(q,T(42+i*.5),.3,.6+.08*i);MX(q+12,T(42+i*.5),.2,.45+.08*i)
snare(T(43),.3);snare(T(43.5),.42);MM(43,T(42),.3,.8)
# ======== D  bars 11-14 : ice, whistle tune
crash(T(44),.45);groove(44,A8,2,.95);beat(44,15,.92)
WH=[(0,79,.5),(.5,81,.5,.9),(1,84,1),(2,81,.5,.9),(2.5,79,.5,.85),(3,76,.9),(4,77,.5),(4.5,81,.5,.9),(5,79,.5),(5.5,77,.5,.85),(6,74,1.4),(8,79,.5),(8.5,81,.5,.9),(9,84,.5),(9.5,86,.5,.95),(10,88,.75),(10.75,85,.25,.8),(11,81,.9),(12,86,.5),(12.5,84,.5,.9),(13,83,.5),(13.5,79,.5,.85),(14,84,1.4)]
whistle(WH,44,0,.62)
for b,q in ((1,84),(1.5,88),(5,86),(5.5,89),(9,88),(9.5,91),(13,86),(13.5,83)): MG(q,T(44+b),.5,.5)
for b in np.arange(0,16,2): MM(CH[A8[int(b//2)]][1]-12,T(44+b),.4,.45);MM(CH[A8[int(b//2)]][2]-12,T(44+b+1.5),.4,.35)
# ======== E  bars 15-18 : meeting
for i,q in enumerate([36,38,39,40,41,40,39,38]): bass(q,T(60+i),.3,.7)
for b in np.arange(60,68): perc('claves','Claves1_Hit_v1*',T(b),.2 if b%2==0 else .13,.35 if b%2 else -.35)
for b,q in ((61.5,67),(63.5,66),(65.5,67)): MP(q,T(b),.2,.5);MP(q-5,T(b),.2,.4)
for i in range(3): MB(48-i,T(64+i),.2,.6)      # ......
perc('triangle','Triangle1_HitM_v1*',T(68),.5,.0)
MP(76,T(68.5),.2,.55);MP(75,T(69),.2,.5);MP(74,T(69.5),.2,.45);MP(73,T(70),.2,.4);MB(45,T(71),.2,.6)
for b,q in ((72,36),(73,31)): MU(q,T(b),.3,1.);bass(q,T(b),.35,1.);kick(T(b),.9)
mel([(0,60,.35),(1,55,.35)],72,MT,0)
for i,q in enumerate([67,69,71,72,74,76,77,79]): MX(q,T(74+i*.25,False),.2,.5+.05*i)
snare(T(75),.35);snare(T(75.5),.45)
# ======== F  bars 19-22 : rescue + parade
for i,c in enumerate(['F','Fm','C','A7']):
    b=76+i*2 if i<2 else None
    if b is not None:
        for j,q in enumerate([CH[c][1],CH[c][2],CH[c][0],CH[c][3],CH[c][0],CH[c][2]]): put('gtr',gtr.note(q,.9,v(.6),.2),T(b+j*.33,False),-.2,.6)
        bass(RT[c],T(b),.8,.7);MG(CH[c][3]+12,T(b+1),1,.4);MG(CH[c][0]+24-12,T(b+1.66,False),1,.3)
whistle([(0,84,1.5),(1.5,81,.5,.8),(2,80,1.2),(3.33,77,.6,.8)],76,0,.5)
kick(T(80),1.);crash(T(80),.35,'mp')
def march(b0,chs,g=1):
    for i,c in enumerate(chs):
        b=b0+i*2;r=RT[c];MU(r if r>33 else r+0,T(b),.3,.95*g);MU((r+7 if r+7<44 else r-5),T(b+1),.3,.85*g);bass(r,T(b),.25,.7);bass(r+7 if r+7<46 else r-5,T(b+1),.25,.6)
        strum(c,T(b+.5),.7*g,dur=.12);strum(c,T(b+1.5),.7*g,dur=.12);kick(T(b),.8*g);kick(T(b+1),.6*g)
        for s_,gg in ((0,.32),(.5,.5),(.75,.26),(1,.32),(1.5,.55),(1.75,.3)): snare(T(b+s_),gg*g*.8,'center')
march(80,['C','G7','C','G7'],.8)
mel([(0,76,.4),(.5,76,.25,.8),(.75,76,.25,.7),(1,79,.4),(1.5,76,.4,.8),(2,74,.4),(2.5,74,.25,.8),(2.75,74,.25,.7),(3,77,.4),(3.5,74,.4,.8)],80,MX);
whistle([(0,88,.45),(.5,88,.22,.8),(.75,88,.22,.8),(1,91,.45),(1.5,88,.45,.9),(2,86,.45),(2.5,86,.22,.8),(2.75,86,.22,.8),(3,89,.45),(3.5,86,.45,.9),(4,84,.45),(4.5,88,.45,.9),(5,91,.9),(6,89,.45),(6.5,86,.45,.9),(7,83,.8)],80,-12,.42)
crash(T(84),.45);march(84,A8[:4][:0] or ['C','A7','Dm','G7','C','A7'],1);crash(T(88),.4)
mel(HOOK[:20],84,MT);mel(HOOK[:20],84,MX,0)
for b in range(84,92): clap(T(b+.0) if b%2 else T(b),.5 if b%2 else .0001)
for b in np.arange(84,92,.5): perc('sleighbells','Sleighbells_Hit*',T(b),.16 if b%1==0 else .1,-.4)
# lift to D
groove(92-2+2,[],1)
for i,q in enumerate([57,61,64,69,73,76,79,81]): MX(q+12-12,T(90+i*.25,False),.2,.5+.06*i);MP(q,T(90+i*.25,False),.2,.5+.05*i)
MH(69,T(90),1.8*BT,.7);MH(73,T(90),1.8*BT,.6)
for i in range(8): snare(T(90+i*.25,False),.22+.06*i)
# ======== G  bars 23-26 : style parade, D major, everybody
D8=['D','B7','Em','A7','D','B7','Em','A7'];crash(T(92),.65);groove(92,D8,2,1.08);beat(92,14,1.08)
H=[h for h in HOOK];mel(H[:-2],92,MT,2);mel(H[:-2],92,MX,2);mel([h for h in H if h[0]%1==0][:-2],92,MG,14-12);whistle(H[:-2],92,2,.36)
for i,c in enumerate(D8):
    b=92+i*2;MU(RT[c],T(b),.3,.75);MU(RT[c]+7 if RT[c]+7<44 else RT[c]-5,T(b+1),.28,.6)
    for q in CH[c][1:4]: MV(q,T(b+.5),.2,.4);MV(q,T(b+1.5),.2,.4)
    MH(CH[c][0],T(b),1.5*BT,.42)
for b in (96,100,104): crash(T(b),.4)
for i in range(8): # flicker stabs
    b=106+i*.25;q=[74,78,81,86,74,78,81,86][i];MX(q,T(b,False),.12,.9);MP(q-12,T(b,False),.1,.8);snare(T(b,False),.35+.05*i);kick(T(b,False),.5)
MT(74+0,T(106),.2,.9);MT(81,T(107),.2,.9)
# ======== H  bars 27-30
crash(T(108),.5);kick(T(108),1)
for i in range(16):
    q=[86,83,81,78,76,74,71,69,66,64,62,59,57,54,52,50][i];MX(q,T(108+i*.25,False),.2,.75-.02*i);MP(q-12 if q>66 else q,T(108+i*.25,False),.2,.6)
    if i%2==0:snare(T(108+i*.25,False),.18+.03*i)
for b,q in ((112,38),): MU(q,T(b),.4,1.);bass(q,T(b),.6,1.);kick(T(b),1.);crash(T(b),.4,'mp')
MB(50,T(115),.2,.8);MB(45,T(115.5),.2,.7)
# shave and a haircut ... two bits
SH=[(0,74),(1,69),(1.5,69),(2,71),(3,69)]
for b,q in SH:
    MT(q,T(116+b),.36,.95);MX(q+12,T(116+b),.3,.9);MP(q,T(116+b),.3,.8);MU(q-36+ (0 if q-36>30 else 12),T(116+b),.3,.8);strum({74:'D',69:'A7',71:'G'}[q],T(116+b),.85,dur=.22);kick(T(116+b),.7)
for b,q in ((1,73),(2,74)):
    MT(q,T(120+b),.3 if b==1 else .42,1.);MX(q+12,T(120+b),.4,1.);MG(q+12,T(120+b),1.2,.8);MP(q,T(120+b),.3,.9);MU(q-36,T(120+b),.35,.95);strum('A7' if b==1 else 'D',T(120+b),.95,dur=.3 if b==1 else 1.3);bass(33 if b==1 else 38,T(120+b),.4 if b==1 else 1.2,1.);kick(T(120+b),.95);clap(T(120+b),.8);snare(T(120+b),.5)
crash(T(122),.45,'mp')
np.savez('stems.npz',**bus);print({k:round(float(np.abs(v).max()),2) for k,v in bus.items()})

import numpy as np,glob,re,os,sys
sys.path.insert(0,'@ROOT@/work/py');os.chdir('@ROOT@/work')
from smp import *
from scipy.signal import resample,fftconvolve,butter,sosfilt,sosfiltfilt
import soundfile as sf
rng=np.random.default_rng(12)
FPS=60;BF=28;BT=BF/FPS;TOTAL=3584/FPS;NS=int((TOTAL+3)*SR)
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

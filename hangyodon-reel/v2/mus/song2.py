# <what is he thinking about> : score, 128 beats at 128.57 bpm.  every sound is a recording of a real instrument (whistle excepted)
import sys;sys.path.insert(0,'@ROOT@/v2/mus');from inst import *
import inst
def I(pat,rx,off=12,ml=3.):
    i=Inst(V+pat,rx,off,ml);assert i.m,pat;return i
harp=I('Strings/Harp/*.wav',r'Harp_([A-G]#?\d)_',0,4.);vsus=I('Strings/Violin Section/susVib/*v2*.wav',r'Vib_([A-G]#?\d)_',12,5.);vlas=I('Strings/Viola Section/susvib/*.wav',r'_([A-G]#?\d)_v',12,5.);vcs=I('Strings/Cello Section/susvib/*v3*.wav',r'vib_([A-G]#?\d)_',12,5.);vcp=I('Strings/Cello Section/pizzT/*v2*.wav',r'T_([A-G]#?\d)_')
vsp=I('Strings/Violin Section/Spic/*v2*.wav',r'_([A-G]#?\d)_v');vlsp=I('Strings/Viola Section/spic/*v2*.wav',r'_([A-G]#?\d)_v');vcsp=I('Strings/Cello Section/spic/*v2*.wav',r'_([A-G]#?\d)_v');vtr=I('Strings/Violin Section/Trem/*v2*.wav',r'_([A-G]#?\d)_v',12,4.)
fls=I('Woodwinds/Flute/stac/*.wav',r'stac_([A-G]#?\d)_');flv=I('Woodwinds/Flute/susvib/*.wav',r'vib_([A-G]#?\d)_',12,4.);cls=I('Woodwinds/Clarinet/stac/*.wav',r'stac_([A-G]#?\d)_');cll=I('Woodwinds/Clarinet/susLong/*v2*.wav',r'Long_([A-G]#?\d)_',12,4.)
hrs=I('Brass/F Horn/sus/*v3*.wav',r'sus_([A-G]#?\d)_',12,4.);hst=I('Brass/F Horn/stac/*v3*.wav',r'stac_([A-G]#?\d)_');tbn=I('Brass/Tenor Trombone/stac/*v3*.wav',r'stac_([A-G]#?\d)_')
# a few recordings are out of tune (measured, in cents) : they are pulled back
OFF_=((cls,{'D2_v2':-32,'A#2_v2':-40,'A#2_v3':-31,'D3_v2':-29,'D3_v3':-29,'F3_v3':-29}),(cll,{'F#5_v2':-98}),(vcp,{'D4_v2_RR1':47}),(hrs,{'G1_v3':-85}),(tub,{'A#0_v2_rr3':-108}))
for i_,t_ in OFF_:
    for l_ in i_.m.values():
        for p_ in l_:
            for k_,c_ in t_.items():
                if k_ in os.path.basename(p_):i_.cents[p_]=c_
def N(ins,b_,pan,g,rel=.08,leg=.92,maxd=9,lead=0.,hum=.006,det=4):
    """player : (pitch, beat, length in beats, velocity)"""
    def f(q,b,d=.5,vel=.9,sw=True):put(b_,ins.note(q,min(d*BT*leg,maxd),v(vel,.05),rel,rng.normal(0,det)),max(0,T(b,sw)-lead),pan,g,hum)
    return f
HP=N(harp,'harp',-.25,.75,.9,1.);VS=N(vsus,'strs',.22,.6,.28,.98,9,.055);VL=N(vlas,'strs',-.25,.55,.28,.98,9,.055);CS=N(vcs,'strs',-.1,.6,.28,.98,9,.05);CP=N(vcp,'str',-.15,.9,.25);PZ=N(vln,'str',.25,.7,.2);PA=N(vla,'str',-.3,.6,.2)
SPV=N(vsp,'spic',.25,.6,.10);SPA=N(vlsp,'spic',-.25,.55,.10);SPC=N(vcsp,'spic',-.1,.7,.12);TR=N(vtr,'strs',.1,.5,.20,1.)
FL=N(fls,'flute',.3,.6,.08);FV=N(flv,'flute',.3,.6,.16,.96,9,.03);CL=N(cls,'clar',-.3,.6,.07);CG=N(cll,'clar',-.3,.6,.14,.96,9,.03)
HN=N(hst,'horn',-.35,.6,.10);HS=N(hrs,'horn',-.35,.55,.25,.97,9,.04);TB=N(tbn,'horn',.35,.6,.08)
XY=N(xyl,'mallet',.35,.42,.25,1.);GL=N(glk,'mallet',-.35,.26,.8,1.);MA=N(mar,'mallet',-.2,.7,.3,1.);BN=N(bsn,'wood',-.12,.62,.07);TP=N(tpt,'brass',.18,.52,.08);HA=N(hrm,'brass',.15,.45,.09);TU=N(tub,'tuba',.05,.75,.07)
def BA(q,b,d=.6,g=.9,sw=True):bass(q,T(b,sw),d*BT,g)
def smp(p,b,g,pan=0.,ml=4.,end=None,bus_='cymb',fo=.02):
    """one recording; with end= the crescendo is cut so that its peak lands on that beat"""
    x=load(V+p,ml)
    if end is not None:
        e=np.convolve(np.abs(x).max(1),np.ones(2400)/2400,'same');k=int(e.argmax());x=x[:k].copy();n=int((T(end,False)-T(b,False))*SR);x=x[-n:] if len(x)>n else x;m=min(len(x)//3,4000);x[:m]*=np.linspace(0,1,m)[:,None];q=int(fo*SR);x[-q:]*=np.linspace(1,0,q)[:,None];put(bus_,x,T(end,False)-len(x)/SR,pan,g,0,.5);return
    put(bus_,x,T(b,False),pan,g,0)
def timp(q,b,g=.8,sw=False):
    """five kettles, retuned a little"""
    TM={1:38,2:41,3:45,4:48,5:52};k=min(TM,key=lambda i:abs(TM[i]-q));l=sorted(glob.glob(V+f'Percussion/Timpani/Timpani{k}_Hit_v3*'));p=l[int(rng.integers(0,len(l)))];x=load(p,2.2);r=2**((q-TM[k])/12);y=resample(x,int(len(x)/r),axis=0).astype(np.float32);put('timp',y,T(b,sw),-.05,g*v(1,.04),.002)
def troll(b0,b1,g,k=1):x=load(V+f'Percussion/Timpani/Rolls/Timpani{k}_Roll_v5_rr1_Sum.wav',4.);n=int((T(b1,False)-T(b0,False))*SR);x=x[:n].copy();x*=(np.linspace(.15,1,len(x))**1.6)[:,None];q=int(.02*SR);x[-q:]*=np.linspace(1,0,q)[:,None];put('timp',x,T(b0,False),-.05,g,0)
def sroll(b0,b1,g,a=.12):x=load(V+'Percussion/Snare2-rollNS_v5_rr1_Sum.wav',4.);n=int((T(b1,False)-T(b0,False))*SR);x=np.tile(x,(1+n//len(x),1))[:n].copy();x*=(a+(1-a)*np.linspace(0,1,n)**1.8)[:,None];q=int(.012*SR);x[-q:]*=np.linspace(1,0,q)[:,None];put('drums',x,T(b0,False),.05,g,0)
def bd(b,g=.9):x=load(V+'Percussion/BDrumNewhit_v6_rr1_Sum.wav',2.);put('timp',x,T(b,False),0,g,0)
def gliss(b0,b1,q0,q1,scale=(0,2,4,7,9),root=0,g=.5,ins=None,curve=1.,g1=None):
    ns=[q for q in range(min(q0,q1),max(q0,q1)+1) if (q-root)%12 in scale];ns=ns[::-1] if q1<q0 else ns
    for i,q in enumerate(ns):u=i/max(1,len(ns)-1);(ins or HP)(q,b0+(b1-b0)*u**curve,.6,(g if g1 is None else g+(g1-g)*u),False)
def chord(ns,b,d,vel,fns):
    for i,q in enumerate(ns):fns[i%len(fns)](q,b,d,vel)
def lead(notes,b0,fn,tr=0,a=0,e=99,k=1.):
    for b,q,d,*r in notes:
        if a<=b<e:fn(q+tr,b0+b,d,(r[0] if r else .9)*k)
P_=lambda k,pat,b,g,pan=0,sw=True,ml=1.5:perc(k,pat,T(b,sw),g,pan,ml)
# ======================================================================= act one : grey monday
strum('C',T(0),.55,dur=.5);strum('C',T(1),.5,dur=.4);strum('C',T(1.5),.35,True,.2);BA(36,0,.8,.6);BA(43,1,.6,.55);gliss(0,.42,60,84,g=.32)
whistle([(0,79,.45,.8),(.5,76,.45,.7),(1,79,.45,.85),(1.5,84,.62,.9)],0,0,.50)
for b in(0,.5,1,1.5):shaker(T(b),.12)
timp(36,2.02,.55);TU(36,2.02,1.,.75);CP(36,2.02,1.,.8);BN(51,2.5,.45,.75);BN(50,3.,.45,.7);BN(49,3.5,.42,.66);CL(63,3.0,.3,.35)
for i,(t,q) in enumerate(zip((4.5,5,5.5,6,6.5,7.),(36,37,38,39,40,31))):
    g=.55+.075*i;timp(q if q>33 else q+12,t,g*.95);TU(q,t,.36,g+.1,False);SPC(q+12,t,.3,g+.15,False);SPC(q+(18 if i%2 else 19),t,.3,g,False);TB(q+12,t,.3,g*.72,False) if i>2 else None
    if i<5:PA(q+31,t+.25,.2,.35+.03*i,False);PZ(q+32,t+.25,.2,.33+.03*i,False)
put('cymb',load(V+'VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_mp_loose.wav',1.2),T(7,False),-.1,.20,0);BN(48,7.45,.4,.55)
HIT=[8.0,9.0,10.0,10.5,11.0,11.5,12.0,12.25,12.5,12.75,13.0,13.25,13.5,13.75];LB=[36,43,36,39,43,39,36,38,39,41,43,44,46,47]
for i,(t,q) in enumerate(zip(HIT,LB)):CP(q,t,.4,.85,False);BA(q,t,.35,.7,False);(TU(q,t,.28,.6,False) if i<8 or i%2==0 else None);xst(T(t,False),.30+.012*i)
for b,q,g in((8.5,67,.55),(8.75,68,.45),(9.0,67,.5),(9.5,63,.55),(9.75,65,.45),(10.0,67,.6),(10.25,68,.5),(10.5,70,.6),(10.75,68,.5),(11.0,67,.6),(11.25,65,.5),(11.5,63,.6),(11.75,62,.5)):CL(q,b,.24,g+.15,False);PZ(q+12,b,.2,g*.7,False) if b>=10 else None
for i in range(8):
    q=[72,74,75,77,79,80,82,83][i];b=12+i*.25;CL(q-12,b,.2,.7+.02*i,False);XY(q+12,b,.2,.45+.05*i,False);PZ(q,b,.2,.6+.04*i,False);PA(q-12,b+.125,.12,.4+.04*i,False);snare(T(b,False),.16+.035*i);snare(T(b+.125,False),.10+.03*i)
troll(12.5,13.97,.45,1);smp('Percussion/susCymb1-cresc-Short_v1.wav',12.6,.30,.1,4.,13.97)
# tiptoe : somebody is hiding
for b,q in((14,36),(15,39),(16,41),(17,42)):CP(q,b,.35,.62,False);BA(q,b,.3,.45,False)
for b,a,c in((14.45,75,79),(15.48,77,80),(16.46,79,84)):XY(c+12,b,.2,.5,False);FL(a,b,.16,.6,False);FL(c,b+.12,.2,.7,False);PZ(c,b+.12,.2,.5,False)
for b,q in((14.86,70),(15.89,72)):PA(q,b,.2,.5,False);CL(q-12,b,.2,.45,False)
P_('triangle','Triangle1_HitM_v1*',17.12,.16,.3,False);gliss(17.30,17.58,60,79,(0,3,5,7,10),0,.4);TU(36,17.62,.4,.7,False);timp(36,17.62,.35);CP(36,17.62,.4,.8,False)
BN(48,18.12,.35,.6,False);BN(51,18.45,.35,.6,False);BN(47,19.05,.6,.62,False);CL(67,19.5,.2,.55,False);CL(71,19.75,.2,.6,False)
gliss(20.12,20.46,55,74,(0,2,3,5,7,8,11),0,.4);TU(36,20.52,.4,.65,False);timp(36,20.52,.3);PZ(72,20.75,.2,.4,False)
# one ... two ... three
for a,z,qs in((21,21.46,(60,63)),(22,22.46,(63,67))):
    TR(qs[0],a,.24,.55,False);TR(qs[1],a+.2,.30,.7,False);TR(qs[0]-12,a,.46,.5,False);BN(qs[0]-12,a,.42,.6,False);troll(a,z,.26);PZ(qs[1]-7,z+.05,.2,.55,False);PA(qs[1]-14,z+.16,.2,.5,False);CP(qs[1]-21,z+.27,.25,.55,False)
for i in range(12):b=23+i*.08;q=60+i;SPV(q,b,.08,.45+.04*i,False);SPA(q-12,b,.08,.45+.04*i,False);(CL(q,b,.07,.4+.03*i,False) if i%2==0 else None)
TR(67,23.,.45,.6,False);TR(71,23.45,.5,.8,False);troll(23,23.96,.55);sroll(23.1,23.96,.50);smp('Percussion/susCymb1-cresc-Short_v1.wav',22.9,.42,.1,4.,23.96)
# ======================================================================= act two : pop
gliss(24.06,24.95,60,96,(0,2,4,7,9),0,.42,None,.8,.62);smp('Percussion/BellTree_Stroke1_v1_Sum.wav',24.1,.20,.3,2.5)
for q,f in((48,CS),(55,CS),(64,VL),(71,VS),(74,VS),(79,VS)):f(q,24.15,2.1,.42)
GL(91,24.5,1.,.4);GL(96,24.9,1.,.35);PZ(84,25.0,.2,.5,False);PZ(91,25.9,.2,.55,False);GL(91,25.9,.6,.4,False)
bd(26.25,.8);put('cymb',load(V+'VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_ff_loose.wav',3.),T(26.25,False),-.1,.42,0);gliss(26.25,27.0,55,91,(0,2,4,5,7,9,11),0,.5,None,1.,.6)
for b,q in((26.25,60),(26.5,64),(26.75,67),(27.,72),(27.5,67),(27.75,71)):HN(q,b,.24,.85,False);TP(q+12,b,.22,.62,False);TB(q-12,b,.22,.7,False)
for i in range(7):snare(T(26.25+i*.25,False),.28+.06*i)
BA(43,26.25,.4,.9);BA(43,27.,.4,.8);BA(47,27.5,.3,.8)
A8=['C','A7','Dm','G7','C','A7','Dm','G7'];D8=['D','B7','Em','A7','D','B7','Em','A7']
crash(T(28),.55);groove(28,A8[:4],2,1.05);beat(28,8,1.02)
lead(HOOK,28,TP,0,0,8,1.);lead(HOOK,28,XY,0,0,8,.8);lead(HOOK,28,FL,12,0,8,.55)
for i,c in enumerate(A8[:4]):TU(RT[c],28+2*i,.3,.8);TU(RT[c]+7 if RT[c]<37 else RT[c]-5,29+2*i,.28,.65);HS(CH[c][0]-12+(0 if c!='Dm' else 0),28+2*i,1.6,.45);HN(CH[c][2]-12,28.5+2*i,.2,.6);HN(CH[c][2]-12,29.5+2*i,.2,.6)
# under the surface : everything floats
for i,(c,b) in enumerate((('C',36),('A7',37),('Dm',38),('G7',39))):
    bass(RT[c],T(b),.8*BT,.75);ar=[RT[c]+24]+[q for q in CH[c][1:]]+[CH[c][1]+12,CH[c][2]+12]
    for j,q in enumerate(ar):HP(q,b+j/6,.7,.45,False)
    VS(CH[c][3],b,1.,.36);VL(CH[c][2]-0,b,1.,.34)
FV(84,36,.95,.5);FV(85,37,.95,.48);FV(86,38,.95,.52);FV(83,39,.9,.5);xst(T(37),.3);xst(T(39),.35);kick(T(36),.6);kick(T(38),.6)
whistle([(0,79,.45,.8),(.5,81,.45,.85),(1,83,.5,.9)],38.5,0,.44)
# ======================================================================= act three : the dive
# 40 open water : whistled
groove(40,A8[:4],1,.95);beat(40,7,.82,'closed',False);whistle([h for h in HOOK if h[0]<8],40,0,.62)
for b in range(40,47):clap(T(b),.34) if b%2 else None
for b,q in((41.5,88),(42,91),(43.5,88),(45.5,86),(46,89)):FL(q-12,b,.3,.6);HP(q-12,b,.6,.45)
for i in range(16):c=A8[i//4];HP(([RT[c]+24]+CH[c][1:])[i%4]+(12 if i%4==0 else 0),40+i*.5,.6,.36) if i<14 else None
# the shark bites : 47 , 47.5 , 48
for b,ns_ in((47,(67,62,59)),(47.5,(71,65,62)),(48,(72,67,64))):
    q=ns_[0];chord(ns_,b,.22,.9,[TP,HN,TB]);kick(T(b),.9);snare(T(b),.55);SPV(q+12,b,.2,.8);SPC(q-24,b,.2,.8)
# 48 paper : plucked strings and wood
lead(HOOK,40,PZ,0,8,12,1.1);lead(HOOK,40,MA,0,8,12,1.);lead(HOOK,40,PA,-12,8,12,.8);lead(HOOK,40,FL,0,8,12,.6)
for i,c in enumerate(('C','A7')):BA(RT[c],48+2*i);BA(RT[c]+7,49+2*i,.5,.75);[PA(q,48.5+2*i+j,.2,.55) for j in(0,1) for q in CH[c][1:4]]
for b in np.arange(48,52,.5):P_('claves','Claves1_Hit_v1*',b,.16 if b%1 else .10,.35);clap(T(b),.36) if b%2==1 else None;shaker(T(b),.2);P_('guiro','*',b,.10,-.4) if b%2==0 else None
# 52 pixels : arpeggios on the bars
for i in range(32):
    c=('Dm','C')[i//16];ns=[CH[c][1]+12,CH[c][2]+12,CH[c][3]+12,CH[c][1]+24];XY(ns[i%4],52+i*.125,.1,.46+.12*(i%4==0),False);(CL(ns[i%4]-12,52+i*.125,.1,.42,False) if i%2==0 else None)
lead(HOOK,40,GL,12,12,15.4,.9);lead(HOOK,40,TP,0,12,15.4,.85);groove(52,['Dm','C'],2,.9);beat(52,4,.95,'closed',True)
for i in range(4):XY((91,95,98,103)[i],55.5+i*.125,.1,.6,False)
# 56 bricks : hammer and tuba
for i,(q,g) in enumerate(((33,1),(45,.7),(40,.9),(45,.7),(33,1),(43,.8),(42,.85),(40,.9))):TU(q,56+i*.5,.26,g);BA(q,56+i*.5,.3,.85*g)
for b in range(56,60):kick(T(b),.95);clap(T(b+.5),.55);P_('cowbell','*',b,.26,.3);P_('cowbell','*',b+.5,.14,.3);snare(T(b+.5),.5 if b%2 else .4)
for i,q in enumerate((57,61,64,67,69,73,76,79)):b=56+i*.5;chord((q,q-12),b,.2,.62+.04*i,[HN,TB]);MA(q+12,b+.25,.2,.6)
for i in range(8):snare(T(59+i*.125,False),.2+.06*i)
gliss(59.3,59.98,57,93,(1,2,4,6,7,9,11),0,.45)
# 60 pop art : the whole band, a tone higher
crash(T(60),.7);groove(60,D8[:2],2,1.1);beat(60,4,1.12);lead(HOOK,60,TP,2,0,4,1.05);lead(HOOK,60,XY,2,0,4,.9);lead(HOOK,60,HN,-10,0,4,.7);lead(HOOK,60,FL,14,0,4,.55)
for i,c in enumerate(D8[:2]):
    for h in(.5,1.5):[TB(q-12,60+2*i+h,.18,.75) for q in CH[c][1:3]];HN(CH[c][0]-12,60+2*i+h,.18,.7)
    TU(RT[c],60+2*i,.3,.9);TU(RT[c]+7 if RT[c]<37 else RT[c]-5,61+2*i,.28,.75)
# 64 knitting : woodwinds, sleigh bells
groove(64,D8[2:4],1,.85);beat(64,4,.78,'closed',False);lead(HOOK,60,FL,2,4,8,1.);lead(HOOK,60,CL,-10,4,8,1.);lead(HOOK,60,GL,14,4,8,.6)
for b in np.arange(64,68,.5):P_('sleighbells','Sleighbells_Hit*',b,.26 if b%1==0 else .16,-.35)
for i,c in enumerate(D8[2:4]):[PZ(q+0,64.5+2*i+j,.2,.5) for j in(0,1) for q in CH[c][1:4]];HA(CH[c][0],64+2*i,1.7,.42);HA(CH[c][3],64+2*i,1.7,.38);VL(CH[c][2]-12,64+2*i,1.9,.35)
# 68 ball-point pen : only a whistle and a few scratches
whistle([(b,q,d,*r) for b,q,d,*r in HOOK if 8<=b<11.4],60,2,.60)
for i,c in enumerate(('D','B7')):BA(RT[c],68+2*i,.5,.8);BA(RT[c]+7,69+2*i,.4,.7) if i==0 else None;chunk(T(68.5+2*i),.5);chunk(T(69.5+2*i),.45) if i==0 else None
for b,q in((68.5,74),(69.5,78),(70.5,75)):PZ(q,b,.2,.45)
for b in np.arange(68,71.5,.5):hat(T(b),.18,'closed',1)
gliss(71.0,71.55,62,86,(1,2,4,6,7,9,11),0,.4);smp('Percussion/susCymb1-cresc-Short_v1.wav',70.4,.34,.1,4.,71.95)
# 72 stained glass : full strings, horns, harp
crash(T(72),.45);bd(72,.5);timp(40,72,.5);timp(45,74,.5)
MS=[(12,77,.5,1),(12.5,81,.5,.85),(13,79,.5,1),(13.5,71,.5,.8),(14,72,.95,1.05)]
for b,q,d,g in MS:VS(q+2,60+b,d,.75*g);VS(q+14,60+b,d,.62*g);FV(q+2,60+b,d,.5*g);HS(q-10,60+b,d,.62*g)
for ns,b,d in(((40,52,55,59),72,1.),((45,52,55,61),73,1.),((38,54,57,62),74,1.05)):[(CS if q<56 else VL)(q,b,d,.6) for q in ns];BA(ns[0] if ns[0]<46 else 33,b,.8,.8)
for i in range(24):c=((64,67,71,76,79,83),(61,64,67,73,76,79),(62,66,69,74,78,81),(62,66,69,74,78,81))[i//6];HP(c[i%6],72+i/6*.75,.7,.5,False) if i<18 else None
GL(98,72,1.,.5);GL(90,74,1.,.5);kick(T(73),.6);clap(T(73),.3)
# 75 lights out, ring by ring
for i,q in enumerate((98,93,90,86,81,78,74,69,62)):b=75+i*.125;GL(q if q>=79 else q+12,b,.3,.5-.03*i,False);HP(q-12,b,.3,.55,False);PZ(q-12,b,.12,.5,False)
TU(38,76.12,.5,.6,False);CP(38,76.12,.5,.7,False);timp(38,76.12,.3)
# ======================================================================= the bottom of the sea
PZ(87,76.75,.15,.55,False);PZ(88,77.0,.15,.55,False)
for q in(62,63,68):TR(q,77.52,2.2,.42,False);TR(q,79.8,2.15,.55,False)
timp(38,77.52,.42);TB(38,77.52,.4,.5,False);smp('Percussion/susCymb1-bow-1.wav',77.6,.10,.2,2.) if os.path.exists(V+'Percussion/susCymb1-bow-1.wav') else None
for b,q in((78,38),(78.5,44),(79,38),(79.5,43),(80,38)):CP(q,b,.35,.72,False);BA(q,b,.3,.6,False)
for b,q in((78.25,50),(78.5,51),(78.75,53),(79.25,56),(79.5,55),(79.75,51)):CL(q,b,.22,.55,False)
BN(38,79.95,.4,.55,False);P_('triangle','Triangle1_HitM_v1*',79.4,.14,.4,False)
for b,q in((80.4,45),(81.0,44),(81.5,43)):CP(q,b,.3,.85,False);SPC(q,b,.25,.8,False);timp(q,b,.38);CL(q+24,b+.12,.12,.5,False)
for b in(82.0,82.33):MA(84,b,.2,.75,False);XY(96,b,.15,.5,False);P_('claves','Claves1_Hit_v1*',b,.4,0,False);PZ(72,b,.2,.6,False)
gliss(82.66,83.04,57,93,(1,2,4,6,7,9,11),0,.5);[CL(57+i*2,82.66+i*.045,.06,.5,False) for i in range(9)]
troll(83.06,83.5,.6);sroll(83.06,83.5,.6,.3);HS(57,83.06,.5,.6,False);HS(64,83.06,.5,.6,False)
# ======================================================================= act four : straight up, eight worlds in eight beats
bd(83.5,.8);crash(T(83.5,False),.6)
UP=[(38,(62,66,69,74)),(40,(64,67,69,73)),(42,(66,69,74,78)),(43,(67,71,74,79)),(45,(69,74,78,81)),(47,(71,74,79,83)),(49,(73,76,79,85)),(45,(76,79,81,88))]
for i,(r,ar) in enumerate(UP):
    b=84+i;g=.72+.035*i
    for j,q in enumerate(ar):TP(q,b+j*.25,.2,g+(.1 if j==0 else 0),False);SPV(q+12,b+j*.25,.18,g,False);SPA(q,b+j*.25,.18,g*.8,False);XY(q+12,b+j*.25,.18,g*.75,False);SPV(q+12,b+j*.25+.125,.1,g*.6,False)
    HS(ar[0]-(12 if ar[0]>68 else 0),b,.95,g*.85,False);HS(ar[2]-12,b,.95,g*.75,False);TB(r+12,b,.3,g,False);TB(r+12,b+.5,.2,g*.8,False);TU(r,b,.3,g+.1,False);TU(r,b+.5,.22,g*.8,False);BA(r,b,.3,.9,False);BA(r,b+.5,.25,.75,False);SPC(r+12,b,.2,g,False);SPC(r+12,b+.25,.1,g*.7,False);SPC(r+12,b+.5,.2,g*.9,False);SPC(r+12,b+.75,.1,g*.7,False)
    kick(T(b),.95);kick(T(b+.5,False),.55);clap(T(b),.36);timp(r if r>37 else r+12,b,.32+.03*i)
    for j in range(4):snare(T(b+j*.25,False),(.42 if j in(0,3) else .24)+.03*i);
    hat(T(b+.5,False),.3,'open',2) if i%2==0 else None
crash(T(88),.42);smp('Percussion/susCymb1-cresc-Median_v1.wav',89.2,.60,.1,5.,91.98);troll(90.6,91.98,.75);sroll(90,91.98,.62,.2)
# ======================================================================= slow motion : two bars of waltz in the air
put('cymb',load(V+'VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_ff_loose.wav',4.),T(92,False),-.1,.62,0);bd(92,1.);timp(38,92,.85);TU(38,92,.6,.9,False)
for b,q,d,g in((92.,81,2.,.8),(94.,78,.96,.72),(95.,86,2.,.92),(97.,85,.62,.8),(97.62,83,.62,.74)):VS(q,b,d,g);VS(q-12,b,d,g*.8);FV(q,b,d,g*.62);HS(q-24 if q>80 else q-12,b,d,g*.55)
whistle([(0,81,1.95,.85),(2,78,.95,.8),(3,86,1.95,1.),(5,85,.6,.85),(5.62,83,.55,.8)],92,0,.40)
for ns,b in(((50,57,62,66,69,74),92),((55,59,62,67,71,74),95)):
    for j in range(12 if b==92 else 8):HP((ns+tuple(q+12 for q in ns[2:]))[(j if j<9 else 16-j)%10],b+j*.25,.7,.44,False)
TU(43,95,.6,.75,False);timp(43,95,.4);TU(45,97,.4,.7,False)
for b,ns in((93,(66,69,74)),(94,(66,69,74)),(96,(67,71,74)),(97,(67,69,73))):[PZ(q,b,.25,.62) for q in ns];[PA(q-12,b,.25,.55) for q in ns[:2]];strum({93:'D',94:'D',96:'G',97:'A7'}[b],T(b),.5,dur=.2)
for q in(50,57):CS(q,92.05,2.9,.5)
for q in(43,59):CS(q,95,2.,.5)
VL(57,97,1.15,.5);CS(45,97,1.15,.5);GL(93,92.9,1.,.4);GL(98,95.05,1.2,.5);P_('triangle','Triangle1_HitM_v1*',95,.22,.3,False)
# and down
ns=list(range(86,49,-1))
for i,q in enumerate(ns):u=i/len(ns);b=98.22+1.72*(u**.72);XY(q+12,b,.1,.5+.12*u,False);(PZ(q,b,.1,.55,False) if i%2==0 else CL(q-12 if q>62 else q,b,.08,.5,False));(PA(q-12,b,.1,.5,False) if i%3==0 and q>62 else None)
troll(99.,99.97,.4)
bd(100,.8);put('cymb',load(V+'VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_mp_loose.wav',3.),T(100,False),-.1,.36,0)
# ======================================================================= home : the sea goes back into the cup
for q,f in((38,CS),(50,CS),(57,VL),(62,VL),(66,VS)):f(q,100.1,1.7,.40)
for i,q in enumerate((74,69,78,74,81,76)):HP(q,100.2+i*.22,.6,.4,False)
TU(38,100.95,.5,.8,False);timp(38,100.95,.55);CP(38,100.95,.4,.8,False)
b,gap,i=101.55,.5,0
while b<105.0:
    u=(b-101.55)/3.5;q=50+int(round(36*u**1.15));[(PA if q<66 else PZ)(q,b,.2,.5+.3*u,False),(MA if q<74 else XY)(q+(12 if q<74 else 12),b,.15,.45+.35*u,False)];(SPV(q+12 if q<76 else q,b,.1,.4+.4*u,False) if u>.45 else None);(CL(q if q<80 else q-12,b,.1,.4+.2*u,False) if i%2 else None)
    b+=gap;gap=max(.0625,.5*(1-u)**1.15);i+=1
for b_ in np.arange(101.5,105,.5):BA(38,b_,.3,.5+.10*(b_-101.5),False);SPC(38+int((b_-101.5)*2),b_,.2,.45+.1*(b_-101.5),False)
sroll(103.2,105.03,.52,.05);troll(103.6,105.03,.5);smp('Percussion/susCymb1-cresc-Median_v1.wav',101.8,.5,.1,5.,105.03)
PZ(86,105.2,.15,.5,False);PZ(81,105.75,.15,.55,False);GL(93,105.75,.4,.35,False)
for b_,ns,r,k,c in((106.5,(61,67,69,76),33,.85,'A7'),(107.,(62,66,69,74),38,1.,'D')):
    chord(ns,b_,.24 if b_<107 else .5,k*.9,[TP,TP,HN,HN]);[PZ(q+12,b_,.3,.7*k,False) for q in ns];TB(r+12,b_,.3,.85*k,False);TU(r,b_,.32,.95*k,False);BA(r,b_,.4,1.*k,False);kick(T(b_,False),.9*k);snare(T(b_,False),.5*k);strum(c,T(b_,False),.85,dur=.22 if b_<107 else .7);XY(ns[-1]+12,b_,.3,.8*k,False)
crash(T(107,False),.32,'mp');GL(98,107,1.,.5,False);HP(86,107,1.,.5,False)
PZ(78,107.32,.15,.35,False);PZ(74,107.68,.15,.38,False)
for b_,g in((108,.34),(108.5,.24),(109.5,.30),(110,.24)):P_('claves','Claves1_Hit_v1*',b_,g,-.15 if b_%1 else .15,False)
BN(50,109.62,.28,.5,False)
for b_,q in((110.5,38),(111.,37),(111.5,36)):CP(q,b_,.3,.62,False);BA(q,b_,.25,.45,False)
# ======================================================================= the photograph
PZ(66,113.5,.2,.45,False);BN(50,113.52,.2,.35,False);PZ(62,114.5,.2,.45,False);BN(45,114.52,.2,.35,False)
SH=[(0,74),(1,69),(1.5,69),(2,71),(3,69)]
for b,q in SH:
    TP(q,116+b,.36/BT*.5,.95);XY(q+12,116+b,.5,.9);PZ(q,116+b,.4,.85);HN(q-12,116+b,.3,.7);FL(q+12,116+b,.25,.7);TU(q-36+(0 if q-36>30 else 12),116+b,.5,.85);strum({74:'D',69:'A7',71:'G'}[q],T(116+b),.85,dur=.22);kick(T(116+b),.7);timp(q-36 if q-36>37 else q-24,116+b,.32,True)
for b,q in((1,73),(2,74)):
    TP(q,120+b,.55 if b==1 else .8,1.);XY(q+12,120+b,.6,1.);GL(q+24,120+b,2.,.7);PZ(q,120+b,.4,.9);HN(q-12,120+b,.4,.85);TB(q-24,120+b,.4,.8);FL(q+12,120+b,.3,.75);TU(q-36,120+b,.6,.95);strum('A7' if b==1 else 'D',T(120+b),.95,dur=.3 if b==1 else .9);BA(33 if b==1 else 38,120+b,.7 if b==1 else 1.4,1.);kick(T(120+b),.95);clap(T(120+b),.8);snare(T(120+b),.5);timp(45 if b==1 else 38,120+b,.5,True)
crash(T(122),.36,'mp')
# the bubble grows ... and what is in it is the whole tune, far away
for q,f,g in((62,VL,.30),(69,VL,.30),(78,VS,.30),(85,VS,.26)):f(q,122.35,3.12,g)
for i,q in enumerate((62,66,69,73,74,78,81,85,86,90,93,97)):HP(q,122.4+i*.255,.9,.34+.012*i,False)
for b,q in((123.0,90),(123.5,93),(124.,90),(124.5,97),(125.,98)):GL(q,b,.8,.28)
whistle([(0,79,.45,.5),(.5,76,.45,.45),(1,79,.45,.5),(1.5,81,.45,.5),(2,79,.6,.55)],123.,2,.26)
PZ(98-12,127.22,.2,.5,False);GL(98,127.22,1.,.5,False)
np.savez('@ROOT@/v2/mus/stems.npz',**bus);print({k:round(float(np.abs(v).max()),2) for k,v in bus.items()})

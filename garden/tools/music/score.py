# 〈花園的早晨〉總譜：旋律與對位手寫，伴奏依和聲與聲部進行鋪陳
import re, itertools, numpy as np
PC={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def pit(s): return 12*(int(s[-1])+1)+PC[s[0].lower()]+(1 if '#' in s else -1 if len(s)==3 and s[1]=='b' else 0)
QUAL={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'maj7':(0,4,7,11),'m7':(0,3,7,10),'6':(0,4,7,9),'m6':(0,3,7,9),'add9':(0,4,7,2),'sus4':(0,5,7),'7sus4':(0,5,7,10),'dim7':(0,3,6,9),'m7b5':(0,3,6,10),'9':(0,4,7,10,2),'maj9':(0,4,7,11,2),'m9':(0,3,7,10,2)}
class Chord:
    def __init__(s,t,tr=0):
        m=re.match(r'([A-G][#b]?)([^/]*)(?:/([A-G][#b]?))?$',t); f=lambda x:(PC[x[0].lower()]+(1 if '#' in x else -1 if 'b' in x[1:] else 0)+tr)%12
        s.t=t; s.root=f(m[1]); s.q=m[2]; s.bass=f(m[3]) if m[3] else s.root; s.iv=QUAL[m[2]]; s.pcs=[(s.root+i)%12 for i in s.iv]; s.third=s.pcs[1]; s.sev=[p for p,i in zip(s.pcs,s.iv) if i in (9,10,11)]
TOK=re.compile(r'^(\()?(?:\^([a-g][#b]?\d);)?([a-g][#b]?\d(?:\+[a-g][#b]?\d)*|r)(?:/(\d*\.?\d+))?([.>~m\-]*)(\))?$')
class Song:
    def __init__(s): s.bars=[]; s.beat=0.0; s.ev={}; s.ped=[]; s.tm=[]; s.sec={}; s.r=np.random.default_rng(77); s.prev={}
    def section(s,name,chords,bpm,meter=4,tr=0,dyn=0.6,rit=None):
        b0=len(s.bars); s.sec[name]=b0
        for k,c in enumerate([q.strip() for q in chords.split('|') if q.strip()]):
            cs=[Chord(t,tr) for t in c.split()]; n=len(cs); L=[meter/n]*n if n!=3 else [meter/2,meter/4,meter/4]; o=0; S=[]
            for l,q in zip(L,cs): S.append((o,l,q)); o+=l
            s.bars.append(dict(b=s.beat,m=meter,bpm=bpm,ch=S,sec=name,k=k,rit=(rit or {}).get(k,1.0))); s.beat+=meter
        return b0
    def add(s,i,b,d,p,v,**k): s.ev.setdefault(i,[]).append(dict(b=b,d=d,p=p,v=v,**k))
    # 旋律：每小節以 | 分隔，「,」是換氣；(…) 連弓；. 斷奏 > 重音 m 波音 ^x; 裝飾音
    def mel(s,inst,bar,text,dyn=0.7,tr=0,unit=0.5,arc=0.12):
        cur=s.bars[bar]['b']; leg=False; tie=False; ph=[]; k=bar; allp=[]
        for t in text.replace('|',' | ').replace(',',' , ').split():
            if t=='|':
                want=s.bars[k]['b']+s.bars[k]['m']; assert abs(cur-want)<1e-6,(inst,'小節',k-bar+1,'差',cur-want); k+=1; continue
            if t==',': allp.append(ph); ph=[]; continue
            m=TOK.match(t); assert m,(inst,t); d=float(m[4] or 1)*unit
            if m[1]: opened=True
            if m[3]!='r':
                ps=[pit(x)+tr for x in m[3].split('+')]; n=dict(b=cur,d=d,p=ps[0] if len(ps)==1 else ps,v=dyn,leg=(leg and not m[1]) or tie,art='.' if '.' in m[5] else '',acc='>' in m[5],m='m' in m[5],gr=pit(m[2])+tr if m[2] else None); s.ev.setdefault(inst,[]).append(n); ph.append(n); tie='~' in m[5]
            else: tie=False
            if m[1]: leg=True
            if m[6]: leg=False
            cur+=d
        want=s.bars[k]['b'] if k<len(s.bars) else s.beat
        assert abs(cur-want)<1e-6 or abs(cur-(s.bars[min(k,len(s.bars)-1)]['b']+s.bars[min(k,len(s.bars)-1)]['m']))<1e-6,(inst,'結尾',cur-want); allp.append(ph)
        for ph in allp:
            if not ph: continue
            a,b=ph[0]['b'],ph[-1]['b']+ph[-1]['d']; tops=[max(n['p']) if isinstance(n['p'],list) else n['p'] for n in ph]; mean=np.mean(tops)
            for n,q in zip(ph,tops): x=(n['b']-a)/max(b-a,1e-6); on=n['b']%1; n['v']=float(n['v']*(1-arc*0.55+arc*np.sin(np.pi*min(1,x**0.85+0.02)))+0.0055*(q-mean)+(0.018 if n['b']%2==0 else 0 if on==0 else -0.018)); 
            ph[-1]['end']=True
    # ---- 聲部進行 ----
    def voice(s,c,n,lo,hi,key,top=None,root=False,w=1.0):
        prev=s.prev.get(key); cand=[p for p in range(lo,hi+1) if p%12 in c.pcs]; best=None
        for v in itertools.combinations(cand,n):
            g=[b-a for a,b in zip(v,v[1:])]
            if any(x<2 for x in g) or any(x>10 for x in g): continue
            pcs={p%12 for p in v}; cost=0
            if c.third not in pcs: cost+=9
            if c.sev and n>=3 and not (set(c.sev)&pcs): cost+=4
            if not root and c.root in pcs and n<=3 and c.sev: cost+=1.5
            cost+=3*(n-len(pcs)); cost+=sum(2.0 for x in g if x==2)
            if prev and len(prev)==n: cost+=w*sum(abs(a-b) for a,b in zip(v,prev))*0.7+(2 if v[-1]==prev[-1] and False else 0)
            else: cost+=abs(np.mean(v)-(lo+hi)/2)*0.4
            if top is not None: cost+=abs(v[-1]-top)*0.8
            if best is None or cost<best[0]: best=(cost,v)
        s.prev[key]=best[1]; return list(best[1])
    def low(s,pc,lo,near=None):
        c=[p for p in range(lo,lo+12) if p%12==pc][0]; return c if near is None else min((c,c+12,c-12),key=lambda p:(abs(p-near)+(20 if p<lo-2 or p>lo+16 else 0)))
    def each(s,b0,n): return [(b0+k,k,s.bars[b0+k]) for k in range(n)]
    # ---- 鋼琴織體 ----
    def leggiero(s,b0,n,v=0.42,hi=(62,79),lh=True):
        for i,k,B in s.each(b0,n):
            for o,l,c in B['ch']:
                b=B['b']+o; V=s.voice(c,3,hi[0],hi[1],'pn'); lo,mi,tp=V; pat=[lo,tp,mi,tp] if l<4 else ([lo,tp,mi,tp,lo+0,tp,mi,tp] if k%2==0 else [mi,tp,lo,tp,mi,lo,mi,tp])
                if lh:
                    r=s.low(c.bass,41); s.add('pn',b,0.5,r,v*0.98,h='l'); 
                    if l>=4: f=[p for p in range(r+3,r+17) if p%12 in c.pcs and p%12!=c.bass]; f=min(f,key=lambda p:abs(p-r-9)); s.add('pn',b+2,0.45,f,v*0.82,h='l')
                for j,p in enumerate(pat):
                    if j==0 and lh and l>=4 and k%4!=0: continue
                    s.add('pn',b+j*0.5,0.34,p,v*(0.86 if j%2==0 else 0.74),h='r')
                    if j in (2,6) and l>=4: s.add('pn',b+j*0.5,0.34,tp,v*0.7,h='r')
    def tresillo(s,b0,n,v=0.5,rng=(60,77),octv=False,fill=True):
        for i,k,B in s.each(b0,n):
            for o,l,c in B['ch']:
                b=B['b']+o; V=s.voice(c,3,rng[0],rng[1],'pn'); r=s.low(c.bass,38); hits=[0,1.5,3] if l>=4 else [0,1.5]
                s.add('pn',b,0.85,r,v*1.0,h='l'); octv and s.add('pn',b,0.85,r+12,v*0.8,h='l')
                if l>=4: f=min([p for p in range(r+4,r+18) if p%12 in c.pcs and p%12!=c.bass],key=lambda p:abs(p-r-8)); s.add('pn',b+2,0.5,f,v*0.85,h='l'); (k%2==1) and s.add('pn',b+3.5,0.4,min([p for p in range(r+2,r+14) if p%12 in c.pcs],key=lambda p:abs(p-r-5)),v*0.7,h='l')
                for q,x in enumerate(hits):
                    for j,p in enumerate(V): s.add('pn',b+x,0.42 if x!=1.5 else 0.6,p,v*(0.92 if q!=1 else 1.0)*(1 if j==2 else 0.86),h='r')
                if fill and l>=4:
                    for x,p in ((0.5,V[0]),(1,V[1]),(2,V[0]),(2.5,V[2]),(3.5,V[1])): s.add('pn',b+x,0.3,p,v*0.6,h='r')
    def flow(s,b0,n,v=0.5,rng=(62,79),big=False,rh=True):
        for i,k,B in s.each(b0,n):
            for o,l,c in B['ch']:
                b=B['b']+o; r=s.low(c.bass,36 if big else 38); up=[p for p in range(r+5,r+32) if p%12 in c.pcs]; f=min(up,key=lambda p:abs(p-r-7)); q=min([p for p in up if p>f],key=lambda p:abs(p-r-12)); t=min([p for p in up if p>q],key=lambda p:abs(p-r-16)); w=min([p for p in up if p>t] or [t],key=lambda p:abs(p-r-19)); A=[r,f,q,t,w,t,q,t] if l>=4 else [r,f,q,t]
                for j,p in enumerate(A): s.add('pn',b+j*0.5,0.55,p,v*(1.0 if j==0 else 0.70+0.05*(j%4==0)+0.03*np.sin(j/7*np.pi)),h='l')
                big and s.add('pn',b,1.2,r+12 if r<40 else r-12 if r-12>=24 else r+12,v*0.72,h='l'); s.ped.append((b+0.06,b+l-0.02))
                if rh:
                    V=s.voice(c,3,rng[0],rng[1],'pf'); H=[(1.5,1.4),(3,0.9)] if l>=4 else [(0.5,1.2)]
                    for x,d in H:
                        for j,p in enumerate(V): s.add('pn',b+x+0.012*j,d,p,v*(0.78 if j==2 else 0.66),h='r')
                    if big and l>=4:
                        for j,p in enumerate((V[2]+12 if V[2]<76 else V[2],V[1]+12 if V[1]<76 else V[1])): s.add('pn',b+0.5+j*0.5,0.6,p,v*0.62,h='r')
    def ballad(s,b0,n,v=0.42,rng=(60,76)):
        for i,k,B in s.each(b0,n):
            for o,l,c in B['ch']:
                b=B['b']+o; r=s.low(c.bass,38); up=[p for p in range(r+5,r+22) if p%12 in c.pcs]; f=min(up,key=lambda p:abs(p-r-7)); t=min([p for p in up if p>f],key=lambda p:abs(p-r-15)); s.add('pn',b,1.4,r,v*1.0,h='l'); s.ped.append((b+0.06,b+l-0.03)); V=s.voice(c,3,rng[0],rng[1],'pb')
                for x,p in (((1.5,f),(2,t)) if l>=4 else ((1,f),)): s.add('pn',b+x,0.8,p,v*0.74,h='l')
                H=((0.5,V),(1.5,V[1:]),(2.5,V),(3.5,V[:2] if k%2 else V[1:])) if l>=4 else ((0.5,V),(1.5,V[1:]))
                for x,P in H:
                    for j,p in enumerate(P): s.add('pn',b+x+0.01*j,0.45,p,v*(0.80 if x==2.5 else 0.70)*(1 if p==V[-1] else 0.88),h='r')
    def waltz(s,b0,n,v=0.45,rng=(59,76),arp=()):
        for i,k,B in s.each(b0,n):
            o,l,c=B['ch'][0]; b=B['b']; r=s.low(c.bass,38); V=s.voice(c,3,rng[0],rng[1],'pw'); s.add('pn',b,0.9,r,v*1.02,h='l'); s.ped.append((b+0.04,b+1.9))
            if k in arp:
                for j,p in enumerate([V[0],V[1],V[2],V[1]+12 if V[1]+12<88 else V[1],V[2]]): s.add('pn',b+0.5+j*0.5,0.5,p,v*(0.62+0.05*j),h='r')
            else:
                for x,w in ((1,0.80),(2,0.70)):
                    for j,p in enumerate(V): s.add('pn',b+x+0.008*j,0.38,p,v*w*(1 if j==2 else 0.88),h='r')
    def hop(s,b0,n,v=0.45,rng=(62,79),skip=()):
        for i,k,B in s.each(b0,n):
            if k in skip: continue
            for o,l,c in B['ch']:
                b=B['b']+o; r=s.low(c.bass,40); V=s.voice(c,3,rng[0],rng[1],'ph'); s.add('pn',b,0.3,r,v*0.95,h='l')
                if l>=4: f=min([p for p in range(r-7,r+10) if p%12 in c.pcs and p!=r and p>=36],key=lambda p:abs(p-r+5)); s.add('pn',b+2,0.3,f,v*0.85,h='l')
                for x in ((1,3) if l>=4 else (1,)):
                    for j,p in enumerate(V): s.add('pn',b+x,0.26,p,v*(0.86 if j==2 else 0.74),h='r')
                    if x==3 and k%2: s.add('pn',b+3.5,0.24,V[2],v*0.66,h='r')
    def glitter(s,b0,n,v=0.3,rng=(74,93)):
        for i,k,B in s.each(b0,n):
            for o,l,c in B['ch']:
                V=s.voice(c,4,rng[0],rng[1],'pg'); pat=[0,2,1,3,2,3,1,2]
                for j in range(int(l*4)): 
                    if j%16 in (0,): continue
                    s.add('pn',B['b']+o+j*0.25,0.3,V[pat[j%8]],v*(0.95 if j%4==0 else 0.8),h='r')
    # ---- 弦樂織體 ----
    def pizzbass(s,b0,n,v=0.55,walk=True,inst='pzc'):
        for i,k,B in s.each(b0,n):
            nx=s.bars[i+1]['ch'][0][2].bass if i+1<len(s.bars) else None
            for o,l,c in B['ch']:
                b=B['b']+o; r=s.low(c.bass,38); s.add(inst,b,0.9,r,v)
                if l>=4:
                    f=min([p for p in range(r-6,r+9) if p%12 in c.pcs and p!=r and p>=36],key=lambda p:abs(abs(p-r)-6)); s.add(inst,b+2,0.9,f,v*0.84)
                    if walk and k%2==1 and nx is not None:
                        t=s.low(nx,38); a=t+(2 if f>t else -2 if t>40 else 1); a=a if (a%12) in s.scale else a+(-1 if a>t else 1); s.add(inst,b+3.5,0.4,a,v*0.66)
    def pizzoff(s,b0,n,v=0.45,rng=(55,70),inst='pzv',beats=(1,3)):
        for i,k,B in s.each(b0,n):
            for o,l,c in B['ch']:
                V=s.voice(c,2,rng[0],rng[1],'po'+inst)
                for x in beats:
                    if x<l:
                        for j,p in enumerate(V): s.add(inst,B['b']+o+x+0.01*j,0.8,p,v*(0.9 if j else 1)*(1 if x==beats[0] else 0.9))
    def spic(s,b0,n,v=0.35,rng=(55,72),inst='spv'):
        for i,k,B in s.each(b0,n):
            for o,l,c in B['ch']:
                V=s.voice(c,2,rng[0],rng[1],'sp'+inst)
                for j in range(int(l*2)): s.add(inst,B['b']+o+j*0.5,0.3,V[[0,1,1,0,1,1,0,1][j%8]],v*(1.12 if j%8 in (0,3,6) else 0.82))
    def pad(s,b0,n,v=0.4,vs=(('vs2',62,79),('va2',53,69),('vc2',41,58)),swell=0.0):
        for q,(inst,lo,hi) in enumerate(vs):
            last=None
            for i,k,B in s.each(b0,n):
                for o,l,c in B['ch']:
                    if q==0: V=s.voice(c,1 if len(vs)>3 else 2,lo,hi,'pad'+inst) if inst=='vs2' else s.voice(c,1,lo,hi,'pad'+inst)
                    else: V=s.voice(c,1,lo,hi,'pad'+inst) if inst!='vc2' else [s.low(c.bass,41)]
                    if q==1: # 中提琴優先補三音或七音
                        have={p%12 for p in s.prev.get('padvs2',())}|{c.bass}; miss=[p for p in ([c.third]+c.sev+c.pcs) if p not in have]; t=miss[0] if miss else c.third; pr=s.prev.get('vA',(60,))[0]; V=[min([p for p in range(lo,hi+1) if p%12==t],key=lambda p:abs(p-pr))]; s.prev['vA']=V
                    x=(i-b0)/max(n-1,1)
                    for z,p in enumerate(V):
                        key=inst+(str(z) if len(V)>1 else ''); s.add(key if len(V)>1 else inst,B['b']+o,l,p,v*(1+swell*x),leg=(i>b0 or o>0),pad=True)
    def merge(s,inst):
        # 同音就不換弓，直接延長
        E=sorted(s.ev.get(inst,[]),key=lambda e:e['b']); out=[]
        for e in E:
            if out and e.get('pad') and out[-1].get('pad') and out[-1]['p']==e['p'] and abs(out[-1]['b']+out[-1]['d']-e['b'])<1e-6 and out[-1]['d']<8: out[-1]['d']+=e['d']; continue
            if out and e.get('leg') and abs(out[-1]['b']+out[-1]['d']-e['b'])>0.02: e['leg']=False
            out.append(e)
        s.ev[inst]=out
    def roll(s,b,c,v=0.4,lo=50,n=7,step=0.11,inst='hp'):
        P=[p for p in range(lo,96) if p%12 in c.pcs][:n]
        for j,p in enumerate(P): s.add(inst,b+j*step,4,p,v*(0.85+0.15*j/n))
    def gliss(s,b0,b1,p0,p1,scale,v=0.35,inst='hp'):
        P=[p for p in range(min(p0,p1),max(p0,p1)+1) if p%12 in scale]; P=P if p1>p0 else P[::-1]
        for j,p in enumerate(P): s.add(inst,b0+(b1-b0)*(j/len(P))**0.92,2,p,v*(0.7+0.4*j/len(P)))
    # ---- 時間：每小節速度、句子呼吸、漸慢 ----
    def times(s):
        g=16; n=int(s.beat*g)+1; sp=np.zeros(n)
        for i,B in enumerate(s.bars):
            a,b=int(B['b']*g),int((B['b']+B['m'])*g); x=np.arange(b-a)/(b-a); ph=((B['k']%4)+x)/4; t=B['bpm']*(1+0.014*np.sin(np.pi*ph)-0.010*(ph>0.93)); r0=s.bars[i-1]['rit'] if i and s.bars[i-1]['sec']==B['sec'] else 1.0; t=t*(r0+(B['rit']-r0)*x if r0<=1 and (B['rit']!=1.0) else 1.0); sp[a:b]=t
        sp[-1]=sp[-2]; dt=60/sp/g; T=np.concatenate([[0],np.cumsum(dt[:-1])]); return lambda b: np.interp(b,np.arange(n)/g,T)
G_MAJ=(7,9,11,0,2,4,6); BB=(10,0,2,3,5,7,9); D_MAJ=(2,4,6,7,9,11,1); A_MAJ=(9,11,1,2,4,6,8)
def compose():
    s=Song(); s.scale=G_MAJ
    # ===== 前奏（G 大調）：鋼琴像陽光點點，長笛學鳥叫 =====
    i0=s.section('intro','Gadd9 | Cmaj7/G | Gadd9 | Cmaj7/G | Em7 | Cmaj7 | Am7 | D7sus4 D7',116)
    s.mel('pn',i0,'r d5. g5. a5. b5/2 d6/2 | (c6/3 b5) g5/2. e5/2. | r d5. g5. a5. b5/2 g6/2 | (e6/3 d6) b5/2. g5/2. , | r g5. b5. d6. g6/2 f#6/2 | (e6/3 d6) b5/2. g5/2. | r e5. g5. a5. c6/2 e6/2 | (d6/2 c6/2) (a5/2 f#5/2)',0.56)
    for i,k,B in s.each(i0,8):
        for o,l,c in B['ch']:
            r=s.low(c.bass,43); V=s.voice(c,2,55,69,'il'); s.add('pn',B['b']+o,1.2,r,0.4,h='l'); 
            for x in ((1.0,2.5,3.0) if l>=4 else (1.0,)):
                for p in V: s.add('pn',B['b']+o+x,0.4,p,0.32,h='l')
            s.ped.append((B['b']+o+0.05,B['b']+o+min(l,2)-0.1))
    s.pizzbass(i0+4,4,0.42); s.roll(s.bars[i0]['b'],s.bars[i0]['ch'][0][2],0.42,55,8,0.1); s.roll(s.bars[i0+4]['b'],s.bars[i0+4]['ch'][0][2],0.3,52,7,0.1)
    s.mel('fl',i0,'r/8 | r/8 | r/8 | r/4 (d6/2m b5) r , | r/8 | r/4 b5. b5. (e6/2 | d6/2m) c6/2. r/4 , | r/6 (d5 g5)',0.6)
    s.mel('gl',i0,'r/4 b5/2 d6/2 | r/8 | r/4 b5/2 g6/2 | r/8 | r/8 | r/8 | r/8 | r/8',0.4)
    # ===== A1：長笛主題 =====
    A='G | D/F# | Em7 | Bm7 | Cmaj7 | G/B | Am7 | D7 | G | D7/F# | Em7 | B7/D# | Cmaj7 | Cm6 | G/D D7 | G'
    TH1='(b5/3 a5) g5/2. d5/2. | (a5/3 g5) f#5/2. d5/2. , | (g5 a5 b5) d6/3> b5/2. | a5/4 (f#5/2 e5 d5) , | (e5 g5) (c6/3 b5) a5. g5. | (b5/3 a5) g5/2. d5/2. , | (c5 e5) (a5/3 g5) f#5. e5. | d5/2. f#5/2. a5/2. (d5 g5) , |'
    TH2='(b5/3 a5) g5/2. d5/2. | (a5/3 g5) f#5/2. d5/2. , | (g5 a5 b5) d6/3> e6/2 | (b5/2 a5) (b5/2 f#5) d#5/2 , | (e5 g5) (c6/3 b5 c6 d6) | (d6/2 c6) (a5/2 g5) eb5/2 , | (d5 g5) b5/2 (a5/2 f#5/2) | '
    a1=s.section('A1',A,118)
    s.mel('fl',a1,TH1+TH2+'g5/4 r/4',0.66)
    s.leggiero(a1,16,0.40); s.pizzbass(a1,16,0.46); s.pizzoff(a1+8,8,0.36)
    s.mel('vn',a1+8,'(b4/4 d5/4 | c5/4 a4/4) , | (b4/6 g4/2 | f#4/4 a4/4) , | (g4/4 e5/4 | eb5/4 c5/4) , | (b4/4 c5/4 | b4/4) r/2 (d4 g4)',0.40)
    s.roll(s.bars[a1]['b'],s.bars[a1]['ch'][0][2],0.3,55,6,0.09)
    # ===== A2：小提琴接手，長笛在上面繞 =====
    a2=s.section('A2',A,119)
    s.mel('vn',a2,TH1,0.72,tr=-12); s.mel('vn',a2+8,TH2+'g5/5 (e5 f#5 g5)',0.74)
    s.mel('fl',a2,'r/4 (d6 e6 d6 b5) | a5/2. r/2 (d6 c6 a5 f#5) , | g5/2. r/2 (g5 b5 e6 g6) | (f#6/3 e6) (d6 b5 a5 f#5) , | g5/2. r/2 (e6 d6 c6 b5) | d6/2. r/2 (d6 e6 d6 b5) , | c6/2. r/2 (e6 d6 c6 a5) | r/2 (a5/.5 b5/.5 c6/.5 d6/.5 e6/.5 f#6/.5 g6/.5 a6/.5) f#6/2. , | g6/2. r/2 (d6 e6 d6 b5) | a5/2. r/2 (d6 e6 f#6 a6) , | (g6/4 e6/4 | f#6/4 d#6/4) , | (e6/4 g6/4 | g6/4 eb6/4) , | (d6/4 c6/4) | b5. d6. g6. b6. g6/2. r/2',0.50)
    s.tresillo(a2,16,0.43); s.pizzbass(a2,16,0.50); s.spic(a2,8,0.30); s.spic(a2+8,8,0.34); s.pad(a2+8,8,0.32,(('va2',55,69),('vc2',43,58)))
    # ===== B1：歌唱的副歌，小提琴＋中提琴六度 =====
    b_='Cadd9 | D | Bm7 | Em7 | Am7 | D7 | G | G7/F | C/E | D7 | B7/D# | Em7 | Am7 | G/B | Cadd9 Am7 | D7sus4 D7'
    BV='(e5 g5) (c6/4 b5 a5) | (a5/3 f#5 d5/4) , | (d5 f#5) (b5/4 a5 g5) | (g5/3 e5 b4/4) , | (c5 e5) (a5/4 g5 f#5) | (f#5/2 e5/2) (d5/2 f#5/2) | g5/6 (g5 a5) | (b5/4 g5/2 f5/2) , | (e5 g5) (c6/4 b5 c6) | (d6/3 c6 a5/4) , | (b5 d#6) (f#6/4> e6 d#6) | (e6/3 d6 b5/4) , | (a5 c6) (e6/4 d6 c6) | (b5/3 c6) (d6/2 g5/2) | (e5 g5) (c6/2 b5/2 a5/2) | '
    b1=s.section('B1',b_,117)
    s.mel('vn',b1,BV+'a5/4 r/2 (d5 g5)',0.78,arc=0.16)
    s.mel('va',b1,'r/2 (e5/4 d5 c5) | (c5/3 a4 f#4/4) , | r/2 (d5/4 c5 b4) | (b4/3 g4 e4/4) , | r/2 (c5/4 b4 a4) | (a4/2 c5/2) (a4/2 c5/2) | b4/6 r/2 | (d5/4 b4/2 g4/2) , | r/2 (e5/4 d5 e5) | (f#5/3 e5 c5/4) , | r/2 (a5/4 g5 f#5) | (g5/3 f#5 d5/4) , | r/2 (g5/4 f#5 e5) | (d5/3 e5) (g5/2 b4/2) | r/2 (e5/2 d5/2 c5/2) | (d5/2 c5/2) r/4',0.55)
    s.mel('fl',b1,'r/8 | r/4 (d6 f#6 a6 f#6) , | r/8 | r/4 (e6 g6 b6 g6) , | r/8 | r/8 | r/2 (b5 d6 g6/4) | (f6/3 e6) (d6/2 b5/2) , | (g6/4 e6/4) | (f#6/3 a6 f#6/4) , | r/8 | r/4 (g6 f#6 e6 d6) , | r/8 | r/4 (b5 d6 g6 b6) , | (g6/4 e6/2 c6/2) | (d6 c6 b5 a5 g5 f#5) r/2',0.56)
    s.flow(b1,16,0.46); s.pad(b1,16,0.36,(('vs2',60,76),('vc2',40,58)),0.18); s.roll(s.bars[b1]['b'],s.bars[b1]['ch'][0][2],0.36,48,8,0.1); s.roll(s.bars[b1+8]['b'],s.bars[b1+8]['ch'][0][2],0.38,52,8,0.1)
    # ===== A3：全體回到主題後半 =====
    a3=s.section('A3','G | D7/F# | Em7 | B7/D# | Cmaj7 | Cm6 | G/D D7 | G',119,rit={7:0.90})
    s.mel('fl',a3,TH2+'g5. b5. d6. g6. g6/2. r/2',0.74); s.mel('vn',a3,TH2+'g5/4 r/4',0.70,tr=-12)
    s.mel('va',a3,'(d5/4 b4/4 | c5/4 a4/4) , | (b4/6 g4/2 | f#4/4 a4/4) , | (g4/4 e5/4 | c5/4 g4/4) , | (b4/4 c5/4 | b4/4) r/4',0.46)
    s.tresillo(a3,8,0.50,octv=True); s.pizzbass(a3,8,0.55); s.pizzoff(a3,7,0.42); s.mel('gl',a3,'b6/8 | r/8 | r/3 d7/5 | r/8 | r/8 | r/8 | r/8 | r/4 g6/4',0.42)
    # ===== 間奏：鋼琴獨白，G 悄悄轉到降 B =====
    n1=s.section('inter','G | Em7 | Cmaj7 | D7 | G/B | Bbmaj7 | Cm7 | F7sus4 F7',112,rit={7:0.88})
    s.mel('pn',n1,'(d6/3 b5) g5/4 | (b5/3 g5) e5/4 | (e5 g5) (c6/3 b5) g5/2 | a5/6 (b5 c6) , | (d6/3 b5) g5/4 | (d6/3 bb5) f5/4 | (eb5 g5) (c6/3 bb5) g5/2 | a5/4 (g5 a5 bb5 c6)',0.56,arc=0.18); s.flow(n1,8,0.38,rh=False)
    s.roll(s.bars[n1]['b'],s.bars[n1]['ch'][0][2],0.3,55,7,0.12); s.roll(s.bars[n1+5]['b'],s.bars[n1+5]['ch'][0][2],0.36,46,9,0.11)
    s.mel('fl',n1,'r/8 | r/8 | r/8 | r/8 | r/8 | r/8 | r/8 | r/8',0.4)
    s.pad(n1+4,4,0.28,(('vs2',58,74),('va2',53,67),('vc2',41,58)),0.25)
    # ===== C1：中提琴的獨唱（降 B 大調） =====
    s.scale=BB; c1=s.section('C1','Bbadd9 | Gm7 | Ebmaj7 | F7 | Dm7 | Gm7 | Cm7 F7 | Bb | Bbadd9 | D7/F# | Gm7 | Bb7sus4/F Bb7/F | Ebadd9 | Bb/D | Cm7 F7 | Bb',113)
    s.mel('va',c1,'(d4/3 f4 bb4/4) | (a4/2 g4 f4 d4/4) , | (eb4/3 g4) (c5/2 bb4/2) | (a4/3 g4 f4/4) , | (f4/2 a4/2) (d5/3 c5) | (bb4/3 a4) (g4/2 d4/2) | (eb4/2 g4/2) (f4 eb4 c4/2) | d4/5 r (f4 g4) , | (bb4/3 a4 bb4 c5 d5/2) | (c5/3 a4) (f#4/2 d4/2) , | (g4/2 bb4/2) (d5/3 f5) | (eb5/3 d5 bb4/4) , | (c5/3 bb4) (g4/2 eb4/2) | (bb4/3 f4 d4/4) , | (eb4 f4 g4 a4) (c5/2 a4/2) | bb4/6 r/2',0.74,arc=0.18)
    s.mel('fl',c1,'r/8 | r/8 | r/8 | r/4 (c6 d6 c6 a5) , | r/8 | r/8 | r/8 | r/2 (f5 bb5 d6/2 c6 bb5) , | r/8 | r/8 | r/8 | r/4 (g5 bb5 d6 f6) , | (g6/3 f6 eb6/4) | (d6/3 bb5 f5/4) , | r/8 | r/4 (d6 eb6 f6 g6)',0.46)
    s.ballad(c1,16,0.40); s.pizzbass(c1,16,0.44,walk=True); s.pad(c1+8,8,0.28,(('vs2',60,75),('vc2',43,58)),0.2)
    for k in (0,4,8,12): s.roll(s.bars[c1+k]['b']+2,s.bars[c1+k]['ch'][0][2],0.26,58,6,0.25)
    # ===== C2：小提琴與長笛對話，走向 D =====
    c2=s.section('C2','Ebadd9 | F/Eb | Dm7 | Gm7 | Em7b5 | A7sus4 | A7 | A7',115,rit={6:0.97,7:0.94})
    s.mel('vn',c2,'(g5 bb5) (eb6/4 d6 c6) | (c6/3 a5 f5/4) , | (f5 a5) (d6/4 c6 bb5) | (bb5/3 g5 d5/4) , | (e5 g5) (bb5/4 a5 g5) | (a5/4 d6/4) | (c#6/4 e6/4) | (e6/2 c#6/2) r/4',0.76,arc=0.16)
    s.mel('fl',c2,'r/8 | r/4 (f6 eb6 c6 a5) , | r/8 | r/4 (d6 f6 g6 d6) , | r/8 | (e6/4 g6/4) | (g6/4 e6/4) | (a5/.5 b5/.5 c#6/.5 d6/.5 e6/.5 f#6/.5 g6/.5 g#6/.5) a6/2.> r/2',0.60)
    s.mel('va',c2,'(bb4/4 g4/4 | a4/4 c5/4) , | (f4/4 a4/4 | g4/4 bb4/4) , | (g4/4 e4/4 | d4/4 e4/4 | e4/4 g4/4 | g4/4) r/4',0.52); s.flow(c2,7,0.44); s.pad(c2,7,0.34,(('vs2',58,74),('vc2',40,57)),0.35)
    s.add('pn',s.bars[c2+7]['b'],1.5,45,0.45,h='l'); [s.add('pn',s.bars[c2+7]['b'],1.5,p,0.42,h='r') for p in (61,64,67)]; s.gliss(s.bars[c2+7]['b']+0.2,s.bars[c2+7]['b']+3.0,57,88,D_MAJ,0.36)
    # ===== D：撥弦嬉戲，貓咪踮腳追蝴蝶（D 大調） =====
    s.scale=D_MAJ; d1=s.section('D','D | D | D#dim7 | Em7 | A7 | A7 | D B7 | Em7 A7 | D | F#7 | Bm | E7/G# | Gmaj7 | Gm6 | D/A A7 | D7',121)
    s.mel('pzs',d1,'d5. f#5. a5. f#5. b5. a5. r/2 | r/8 | d#5. f#5. a5. f#5. c6. a5. r/2 | r/8 | c#5. e5. g5. e5. b5. a5. g5. e5. | r/8 | d5. r a5. r d#5. r b4. r | g5. g5. r a5. a5. r/3 | r/2 f#4+a4. r/4 r | r/2 e4+a#4. r/5 | r/2 f#4+b4. r/5 | r/2 e4+b4. r/5 | r/2 d5+f#5. r/5 | r/2 d5+e5. r/5 | f#5. r a5. r g5. r e5. r | d5. f#5. a5. c6. r/4',0.62)
    s.mel('fl',d1,'r/8 | r a5. d6. f#6. (a6/2 g6) f#6. , | r/8 | r b5. e6. g6. (b6/2 a6) g6. , | r/8 | (a6/2 g6) e6. c#6. a5. b5. c#6. , | d6. r a5. r d#6. r b5. r | g5. g5. r a5. a5. r/3 , | (f#6/2 e6) d6. a5/2. f#5. a5. | (e6/2 c#6) a#5. f#5/2. a#5. c#6. , | d6/2. (f#6 e6 d6) b5/2. d6. | (e6/2 d6) b5. g#5/2. b5. d6. , | b5. d6. (g6/3> f#6 e6 d6) | (bb5/2 d6) (e6/3 d6 bb5) , | a5. d6. (f#6/2 e6/2 c#6/2) | d6/2. (d5/.5 e5/.5 f#5/.5 g5/.5 a5/.5 b5/.5 c6/.5 d6/.5) e6 f#6',0.62)
    s.mel('gl',d1,'r/8 | r/4 a6/4 | r/8 | r/4 b6/4 | r/8 | r/8 | d6/2 r/2 d#6/2 r/2 | r/6 a6/2 | r/8 | r/8 | r/8 | r/8 | r/2 g6/6 | r/3 e6/5 | r/8 | d6/8',0.40)
    s.hop(d1,15,0.42,skip=(7,)); s.pizzbass(d1,15,0.50); s.pizzoff(d1+8,6,0.34,rng=(57,71)); s.mel('pn',d1+7,'g4+b4+e5. g4+b4+e5. r g4+a4+c#5. g4+a4+c#5. r a5. a6.',0.5)
    s.mel('vn',d1+8,'r/8 | r/8 | (f#4/4 d5/4 | d5/4 b4/4) , | (b4/4 d5/4 | d5/4 bb4/4) , | (a4/4 g4/4) | f#4/4 r/4',0.42)
    # ===== W：圓舞曲（G 大調） =====
    s.scale=G_MAJ; W='G | G/B | C6 | C#dim7 | G/D | Em7 | A7 | D7 | G | B7/D# | Em7 | G7/D | C6 | Cm6 | D7 | G | Em7 | Bm7 | Cmaj7 | G/B | Am7 | D7 | G | G7/F | C/E | Cm6/Eb | G/D | E7/G# | Am7 | D7 | G | G | C6 | C#dim7 | G/D | Em7 | Bm7 | E7sus4 | E7 | E7'
    w1=s.section('W',W,170,meter=3,rit={38:0.95,39:0.82})
    s.mel('vn',w1,'(d5/2 g5/2) b5/2. | (a5/3 g5) d5/2. , | (e5/2 g5/2) c6/2. | (bb5/3 a5) g5/2. , | (b5/2 d6/2) b5/2. | (a5/3 g5) e5/2. , | (a5/2 c#6/2 e6/2) | (d6/3 c6) a5/2. , | (d5/2 g5/2) b5/2. | (a5/3 f#5) d#5/2. , | (e5/2 g5/2) b5/2. | (a5/3 g5) f5/2. , | (e5/2 c6/2 b5/2) | (a5/3 g5 eb5/2) , | (d5/2 c6/2 f#5/2) | g5/6 , | (b4/6 | d5/6) | (e5/6 | d5/6) , | (c5/6 | c5/6) | (b4/6 | b4/6) , | (g4/6 | c5/6) | (b4/6 | d5/4 b4/2) , | (c5/6 | c5/6 | b4/4) r/2 | r/4 (d5/2 , | e5/2 g5/2) c6/2. | (bb5/3 a5) g5/2. , | (b5/2 d6/2 g6/2) | (f#6/3 e6) b5/2. , | (d6/4 f#5/2) | (e6/6 | d6/3 b5 g#5/2) | (b5/2 e6/2) r/2',0.70,arc=0.14)
    s.mel('fl',w1,'r/6 | r/6 | r/6 | r/6 | r/6 | r/6 | r/6 | r/2 (f#5 a5 c6 d6) , | b5/2. r/4 | r/6 | r/2 (b5 e6) g6/2. | (f6/3 e6) d6/2. , | c6/2. r/4 | r/6 | r/6 | r/2 (g5 b5 d6 f#6) , | (g6/3 f#6) e6/2. | (f#6/3 e6) d6/2. , | (e6/3 d6) c6/2. | (b5/2 d6/2 g6/2) , | (a5 b5 c6 d6 e6 f#6) | (f#6/3 e6) c6/2. , | b5/2 (d6 c6 b5 a5) | (g5/2 b5/2 f6/2) , | (e6/3 d6) c6/2. | (eb6/3 d6) c6/2. , | (d6/2 g5/2 b5/2) | (d6/3 b5) g#5/2. , | (c6/2 e6/2 g6/2) | (f#6/3 e6) d6/2. , | g6/6 | r/2 (b5 d6 g6 b6) , | g6/2. r/4 | r/2 (e6 g6 bb6 g6) , | d6/2. r/4 | r/2 (g6 b6 g6 e6) , | f#6/6 | (b6/4 a6/2) | (g#6/3 f#6) e6/2. | (e5/.5 f#5/.5 g#5/.5 a5/.5 b5/.5 c#6/.5 d6/.5 e6/.5) f#6 g#6',0.66)
    s.mel('va',w1+16,'(g4/6 | f#4/6) | (g4/6 | g4/6) , | (e4/6 | f#4/6) | (g4/6 | f4/6) , | (e4/6 | eb4/6) | (g4/6 | g#4/6) , | (a4/6 | a4/6) | g4/6 | r/6 | (e4/6 | g4/6) | (g4/6 | b4/6) , | (a4/6 | a4/6) | (g#4/6 | d5/4) r/2',0.44)
    s.waltz(w1,39,0.42,arp=(7,15,23,30,31)); [s.add('pn',s.bars[w1+39]['b']+x,1.0,p,0.5,h='r') for x,P in ((0,(56,62,64)),(1,(62,68,71))) for p in P]
    for i,k,B in s.each(w1,38): c=B['ch'][0][2]; s.add('pzc',B['b'],0.9,s.low(c.bass,40),0.46)
    s.pizzoff(w1+8,8,0.32,beats=(1,2)); s.pizzoff(w1+32,6,0.36,beats=(1,2)); s.pad(w1+16,22,0.28,(('vs2',60,76),('vc2',41,58)),0.45)
    s.mel('gl',w1,'r/6 | r/6 | r/6 | r/6 | r/6 | r/6 | r/6 | r/6 | r/4 b6/2 | r/6 | r/6 | r/6 | r/6 | r/6 | r/6 | r/4 g6/2 | r/6 | r/6 | r/6 | r/4 g6/2 | r/6 | r/6 | r/6 | r/6 | r/6 | r/6 | r/6 | r/6 | r/6 | r/6 | g6/6 | r/6 | r/4 c7/2 | r/6 | r/4 g6/2 | r/6 | r/6 | r/6 | r/6 | r/6',0.36)
    for k in (0,16,30): s.roll(s.bars[w1+k]['b'],s.bars[w1+k]['ch'][0][2],0.34,50,8,0.12)
    s.gliss(s.bars[w1+39]['b'],s.bars[w1+39]['b']+2.8,52,92,A_MAJ,0.42)
    # ===== A4：A 大調，全體合奏 =====
    s.scale=A_MAJ; a4=s.section('A4',A,120,tr=2)
    s.mel('fl',a4,TH1+TH2+'g5. b5. d6. g6. g6/2. r/2',0.78,tr=2); s.mel('vn',a4,TH1,0.74,tr=-10); s.mel('vn',a4+8,TH2+'g5/5 (e5 f#5 g5)',0.74,tr=2)
    s.mel('va',a4,'(g4/3 a4 b4/4 | a4/4 f#4/4) , | (b4/2 d5/2 b4/4 | a4/3 b4 d5/4) , | (c5/3 b4 g4/4 | b4/3 a4 g4/4) , | (e4/2 a4/2 c5/4 | a4/2 c5/2 f#4/4) , | (b4/4 d5/4 | c5/4 a4/4) , | (b4/3 g4 e4/4 | f#4/4 a4/4) , | (g4/4 e5/4 | eb5/4 c5/4) , | (b4/4 c5/4 | b4/4) r/4',0.56,tr=2)
    s.tresillo(a4,8,0.52,octv=True); s.tresillo(a4+8,8,0.48,octv=True,fill=False); s.glitter(a4+8,8,0.30); s.pizzbass(a4,16,0.58); s.spic(a4,16,0.38); s.pad(a4+8,8,0.36,(('vs2',62,78),('vc2',41,58)),0.15)
    s.mel('gl',a4,'b6/3 a6 g6/2 d6/2 | r/8 | r/3 d7/5 | r/8 | r/2 c7/6 | r/8 | r/8 | r/8 | b6/3 a6 g6/2 d6/2 | r/8 | r/3 d7/3 e7/2 | r/8 | r/8 | r/8 | r/8 | r/4 g6/4',0.38,tr=2)
    # ===== B2：副歌高點 =====
    b2=s.section('B2',b_,118,tr=2,rit={15:0.94})
    s.mel('vn',b2,BV+'a5/4 r/2 (d5 g5)',0.88,tr=2,arc=0.14); s.mel('vs',b2,BV+'a5/4 r/4',0.66,tr=-10,arc=0.14)
    s.mel('va',b2,'r/2 (e5/4 d5 c5) | (c5/3 a4 f#4/4) , | r/2 (d5/4 c5 b4) | (b4/3 g4 e4/4) , | r/2 (c5/4 b4 a4) | (a4/2 c5/2) (a4/2 c5/2) | b4/6 r/2 | (d5/4 b4/2 g4/2) , | r/2 (e5/4 d5 e5) | (f#5/3 e5 c5/4) , | r/2 (a5/4 g5 f#5) | (g5/3 f#5 d5/4) , | r/2 (g5/4 f#5 e5) | (d5/3 e5) (g5/2 b4/2) | r/2 (e5/2 d5/2 c5/2) | (d5/2 c5/2) r/4',0.62,tr=2)
    s.mel('fl',b2,'r/4 (e6 g6 e6 c6) | r/4 (d6 f#6 a6 f#6) , | r/4 (d6 f#6 d6 b5) | r/4 (e6 g6 b6 g6) , | r/4 (c6 e6 a6 e6) | r/8 | r/2 (b5 d6 g6/4) | (f6/3 e6) (d6/2 b5/2) , | (g6/4 e6/4) | (f#6/3 a6 f#6/4) , | r/8 | r/4 (g6 f#6 e6 d6) , | (c6/4 g6/4) | (g6/3 f#6 d6/4) , | (g6/4 e6/2 c6/2) | (d6 c6 b5 a5 g5 f#5) r/2',0.66,tr=2)
    s.flow(b2,16,0.56,big=True); s.pad(b2,16,0.40,(('vs2',60,76),('vc2',38,57)),0.2)
    for k in (0,4,8,12): s.roll(s.bars[b2+k]['b'],s.bars[b2+k]['ch'][0][2],0.42,45,10,0.09)
    s.mel('gl',b2,'r/2 c7/6 | r/8 | r/2 b6/6 | r/8 | r/2 a6/6 | r/8 | g6/8 | r/8 | r/2 c7/6 | r/8 | r/2 b6/6 | r/8 | r/2 e7/6 | r/8 | r/8 | r/8',0.36,tr=2)
    # ===== 尾聲 =====
    e1=s.section('coda','A | E/G# | F#m7 | C#m7 | Dmaj7 | Dm6 | A/E | E7sus4 E7 | A | D/A | A | Aadd9',116,rit={6:0.95,7:0.84,8:0.97,10:0.92,11:0.74})
    s.mel('fl',e1,'(c#6/3 b5) a5/2. e5/2. | (b5/3 a5) g#5/2. e5/2. , | (a5 b5 c#6) e6/3> c#6/2. | b5/4 (g#5/2 f#5 e5) , | (f#5 a5) (d6/4 c#6 b5) | (b5/3 a5 f5/4) , | (e5 a5) (c#6/4 b5 a5) | (b5/2 a5/2) (g#5/2 b5/2) | a5/4 r/4 , | (f#6/2m e6 d6) (a5/2 b5 c#6) | e5. a5. b5. c#6. e6. a6. r/2 | a6/8',0.60)
    s.mel('vn',e1,'r/8 | r/4 (e5 g#5 b5/2) , | r/8 | r/4 (e5/2 g#5/2) , | r/2 (a5/4 a5/2) | (a5/4 f5/2 d5/2) , | (c#5/4 e5/4 | d5/4 d5/4) | (c#5 e5 a5/2) (c#6/4 | d6/4 a5/4 | c#6/4) r/4 | (c#5/8)',0.46)
    s.mel('va',e1,'(e4/4 c#5/4 | b4/4 g#4/4) , | (a4/4 e4/4 | g#4/4 e4/4) , | (f#4/4 a4/4 | b4/4 a4/4) , | (a4/4 c#5/4 | b4/4 g#4/4) | (a4/8 | f#4/8 | e4/4) r/4 | e4/8',0.40)
    s.leggiero(e1,8,0.38,hi=(64,81)); s.pizzbass(e1,8,0.44); s.flow(e1+8,2,0.34,rh=False); s.glitter(e1+8,2,0.28,rng=(73,93)); s.pad(e1+4,6,0.26,(('vs2',61,76),('vc2',43,57)))
    f=s.bars[e1+10]['b']; [s.add('pn',f+j*0.5,0.3,p,0.42+0.02*j,h='r') for j,p in enumerate((69,73,76,81,85,88))]; s.add('pn',f,1.0,45,0.42,h='l')
    [s.add('pzs',f+j*0.5,0.4,p,0.44) for j,p in enumerate((69,73,76,81))]; [s.add('gl',f+j*0.5,1,p,0.32) for j,p in enumerate((81,85,88,93))]
    f=s.bars[e1+11]['b']; [s.add('pn',f+0.02*j,4,p,0.46 if p>60 else 0.5,h='r') for j,p in enumerate((33,45,52,57,61,64,69,71,76))]; s.ped.append((f+0.05,f+8)); s.roll(f,s.bars[e1+11]['ch'][0][2],0.42,45,12,0.09); s.add('gl',f+1.2,4,88,0.36); s.add('gl',f+1.6,4,93,0.32); s.add('pzc',f,2,45,0.5); s.add('vc2',f,4,45,0.34); s.add('vs20',f,4,64,0.30); s.add('vs21',f,4,69,0.30)
    # ===== 輕打擊 =====
    def tamb(b0,n,v,beats=(1,3),ups=True):
        for i,k,B in s.each(b0,n):
            for x in beats: s.add('tb',B['b']+x,0.5,0,v*(1 if x==beats[0] else 0.9))
            if ups:
                for x in (0.5,1.5,2.5,3.5): s.add('tu',B['b']+x,0.3,0,v*(0.8 if x!=3.5 else 1))
    tamb(a2,16,0.45); tamb(a3,7,0.55); tamb(d1+8,7,0.40,ups=False); tamb(a4,16,0.60); tamb(b2,15,0.5,ups=False)
    for i,k,B in s.each(d1,8):
        for x in ((0,1,2,3) if k!=7 else ()): s.add('wd',B['b']+x,0.2,x%2,0.5)
    for b,v in ((s.bars[a1]['b'],.4),(s.bars[b1]['b'],.5),(s.bars[a3]['b'],.5),(s.bars[w1]['b'],.4),(s.bars[w1+16]['b'],.4),(s.bars[w1+32]['b'],.45),(s.bars[a4]['b'],.6),(s.bars[b2]['b'],.6),(s.bars[e1+11]['b'],.4)): s.add('tr',b,3,0,v)
    for i,k,B in s.each(w1+16,14):
        if k%2==0: s.add('tr',B['b']+2,1,1,0.28)
    s.add('wc',s.bars[n1+5]['b']-0.6,4,0,0.45); s.add('wc',s.bars[w1+39]['b']-0.5,4,0,0.55); s.add('wc',s.bars[e1+11]['b']-0.2,4,1,0.4)
    for k in list(s.ev): 
        if k[:2] in ('vs','va','vc','vn','fl') : s.merge(k)
    return s
if __name__=='__main__':
    s=compose(); T=s.times(); print('小節',len(s.bars),'長度',round(float(T(s.beat)),1),'秒'); 
    for k,b in s.sec.items(): print(k.ljust(6),'第',b+1,'小節',round(float(T(s.bars[b]['b'])),1),'秒')
    print({k:len(v) for k,v in s.ev.items()}); print({k:(min(min(n['p']) if isinstance(n['p'],list) else n['p'] for n in v),max(max(n['p']) if isinstance(n['p'],list) else n['p'] for n in v)) for k,v in s.ev.items()})

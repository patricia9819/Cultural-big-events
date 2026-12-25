# 取樣演奏引擎：把「音符＋表情」變成真實樂器的錄音
import json, os, numpy as np, soundfile as sf
from functools import lru_cache
from scipy.signal import sosfilt, sosfiltfilt, fftconvolve, butter, lfilter
SR=44100; HERE=os.path.dirname(os.path.abspath(__file__))
TUNE=json.load(open(HERE+'/tune.json')); BY={}
for t in TUNE: BY.setdefault(t['k'],[]).append(t)
db=lambda x:10**(x/20)
# ---- 濾波 ----
def biquad(kind,f,g=0,q=0.707,sr=SR):
    A=10**(g/40); w=2*np.pi*f/sr; c,s=np.cos(w),np.sin(w); a=s/(2*q)
    if kind=='peak': b=[1+a*A,-2*c,1-a*A]; d=[1+a/A,-2*c,1-a/A]
    elif kind=='hs': r=2*np.sqrt(A)*a; b=[A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)]; d=[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r]
    elif kind=='ls': r=2*np.sqrt(A)*a; b=[A*((A+1)-(A-1)*c+r),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-r)]; d=[(A+1)+(A-1)*c+r,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-r]
    elif kind=='hp': b=[(1+c)/2,-(1+c),(1+c)/2]; d=[1+a,-2*c,1-a]
    elif kind=='lp': b=[(1-c)/2,1-c,(1-c)/2]; d=[1+a,-2*c,1-a]
    return np.array([[b[0]/d[0],b[1]/d[0],b[2]/d[0],1,d[1]/d[0],d[2]/d[0]]])
def eq(x,*bands): return sosfilt(np.vstack([biquad(*b) for b in bands]),x,axis=0).astype(np.float32) if bands else x
KW=np.vstack([biquad('hs',1681.97,3.9998,0.7071),biquad('hp',38.1355,0,0.5003)])
def loud(x): # 近似 LUFS（整段）
    y=sosfilt(KW,x,axis=0); return -0.691+10*np.log10(max(1e-12,float(np.mean(y**2,axis=0).sum())))
# ---- 高品質變速讀取：32 點 sinc 查表 ----
TAPS=24; PH=512
def _table():
    n=np.arange(TAPS)-(TAPS//2-1); out=np.zeros((PH+1,TAPS),np.float32); beta=8.0
    for i in range(PH+1):
        f=i/PH; x=n-f; w=np.i0(beta*np.sqrt(np.clip(1-(x/(TAPS/2))**2,0,1)))/np.i0(beta); out[i]=np.sinc(x*0.97)*0.97*w
    return out/out.sum(1,keepdims=True)
TAB=_table()
def read(x,pos):
    # x: (n,2)；pos：小數位置
    i=np.floor(pos).astype(np.int64); f=((pos-i)*PH+0.5).astype(np.int64); i0=i-(TAPS//2-1); ok=(i0>=0)&(i0+TAPS<len(x)); out=np.zeros((len(pos),x.shape[1]),np.float32)
    if not ok.any(): return out
    a=i0[ok]; w=TAB[f[ok]]; acc=np.zeros((len(a),x.shape[1]),np.float32)
    for k in range(TAPS): acc+=x[a+k]*w[:,k:k+1]
    out[ok]=acc; return out
@lru_cache(maxsize=420)
def raw(p,sec=20.0):
    i=sf.info(p); x,_=sf.read(p,dtype='float32',always_2d=True,frames=int(min(i.frames,sec*i.samplerate))); return np.vstack([np.zeros((TAPS,2),np.float32),x,np.zeros((TAPS*2,2),np.float32)])
def rms_env(m,sr,win=0.12,hop=0.01):
    h=int(sr*hop); w=int(sr*win); c=np.concatenate([[0],np.cumsum(m.astype(np.float64)**2)]); n=len(m)//h+1; k=np.arange(n)*h; a=np.clip(k-w//2,0,len(m)); b=np.clip(k+w//2,0,len(m)); return np.sqrt((c[b]-c[a])/np.maximum(b-a,1)+1e-14),h
@lru_cache(maxsize=420)
def flat(p,on,sr,keep=0.75):
    # 長音樣本：把錄音本身忽大忽小的包絡攤平，之後由樂句的表情來決定強弱
    x=raw(p); m=sosfilt(KW,x.mean(1)); e,h=rms_env(m,sr,0.16); i0=int((on+0.09)*sr/h); i1=max(i0+20,int(len(e)*0.72)); ref=float(np.exp(np.mean(np.log(e[i0:min(i1,i0+300)]+1e-7)))); g=(ref/np.maximum(e,ref*0.12))**keep; g=np.minimum(g,3.2); g[:i0]=g[i0]; g=np.convolve(np.pad(g,4,'edge'),np.ones(9)/9,'valid'); G=np.interp(np.arange(len(x)),np.arange(len(g))*h,g).astype(np.float32); return x*G[:,None]*(db(-23)/ref)
@lru_cache(maxsize=900)
def shot(p,on,sr,ratio,sec=8.0,norm=None):
    # 單發樣本：先轉好音高存起來，之後每個音只要乘包絡
    x=raw(p,sec*1.3+0.3); a=max(TAPS//2,int((on-0.004)*sr)+TAPS); n=int(min(sec,(len(x)-a-TAPS*2)/sr/ratio)*SR); y=read(x,a+np.arange(n)*ratio*sr/SR); f=int(0.003*SR); y[:f]*=np.linspace(0,1,f)[:,None]
    if norm is not None: m=sosfilt(KW,y.mean(1)); e,_=rms_env(m,SR,0.05,0.005); y=y*(db(norm)/max(float(e.max()),1e-6))
    q=int(min(0.3,n/SR/4)*SR); y[-q:]*=np.linspace(1,0,q)[:,None]**1.5; return y.astype(np.float32)
class Stem:
    def __init__(s,sec): s.x=np.zeros((int(sec*SR),2),np.float32)
    def add(s,t,y):
        i=int(round(t*SR)); 
        if i<0: y=y[-i:]; i=0
        n=min(len(y),len(s.x)-i)
        if n>0: s.x[i:i+n]+=y[:n]
# ---- 選樣本 ----
def pool(ks,filt=None): return [t for k in ks for t in BY[k] if t['ok'] and (filt is None or filt(t))]
class Pick:
    def __init__(s,items): s.items=items; s.last={}
    def __call__(s,pitch,rng,spread=2.2):
        d=sorted(s.items,key=lambda t:abs(t['note']+t['cents']/100-pitch)); best=abs(d[0]['note']-pitch); c=[t for t in d if abs(t['note']-pitch)<=max(best+0.01,0)]; c=c if len(c)>1 else c+[t for t in d if t is not d[0] and abs(t['note']-pitch)<=spread and abs(t['note']-pitch)<=best+2][:1]
        last=s.last.get(pitch); e=[t for t in c if t['p']!=last] or c; t=e[int(rng.integers(len(e)))] if len(e)>1 and best==abs(e[-1]['note']-pitch) else e[0]; s.last[pitch]=t['p']; return t
# ---- 長音樂器（弓弦、長笛）：一條旋律線 ----
class Line:
    def __init__(s,soft,loud_,short=None,glide=0.5,gt=0.02,xf=0.05,skip=0.13,rel=0.09,lead=0.02,br=(2600,15000),seed=1,det=3,split=0.45,shortdb=-3,sec=0):
        s.soft=Pick(soft); s.loud=Pick(loud_); s.short=short; s.o=dict(glide=glide,gt=gt,xf=xf,skip=skip,rel=rel,lead=lead,br=br,det=det,split=split,shortdb=shortdb); s.r=np.random.default_rng(seed); s.sr={k:Pick(v) for k,v in (short or {}).items()}
    def play(s,st,notes):
        # notes：依時間排好的 dict(t,d,p,v,leg(接前一音),art,end(句尾),acc)
        o=s.o; r=s.r
        for i,n in enumerate(notes):
            nx=notes[i+1] if i+1<len(notes) else None; pv=notes[i-1] if i else None; to=nx is not None and nx.get('leg') and nx['t']-(n['t']+n['d'])<0.06
            if s.sr and not n.get('leg') and not to and (n.get('art')=='.' or n['d']<0.16): s._short(st,n); continue
            leg=bool(n.get('leg')) and pv is not None; T=(s.loud if n['v']>=o['split'] else s.soft)(n['p'],r); x=flat(T['p'],T['on'],T['sr']); fast=n['d']<0.2; xf=min(o['xf'],n['d']*0.4) if leg else 0
            d=n['d']+(o['xf']*0.8 if to else 0); rel=o['rel']*(1.7 if n.get('end') else 1) if not to else o['xf']*0.9; lead=o['lead'] if not leg else xf*0.55; L=int((lead+d+rel)*SR); 
            if L<200: continue
            tt=np.arange(L)/SR; cents=np.zeros(L); k=len(tt)
            if leg: iv=n['p']-pv['p']; g=np.clip(iv,-1,1)*o['glide']*(0.6+0.4*min(1,abs(iv)/5)); cents=cents-g*100*np.exp(-np.maximum(tt-lead*0.4,0)/o['gt'])
            else: cents-=o['det']*3*np.exp(-tt/0.03)  # 起音時音高略低，馬上到位
            w=r.normal(0,o['det']); cents+=w+np.interp(tt,np.linspace(0,max(tt[-1],0.01),6),r.normal(0,o['det']*0.7,6))
            ratio=2**((n['p']-T['note']-T['cents']/100+cents/100)/12)*T['sr']/SR; a=TAPS+(T['on']-0.012)*T['sr'] if not leg else TAPS+(T['on']+o['skip']*(0.6 if fast else 1)*r.uniform(0.85,1.5))*T['sr']
            y=read(x,np.maximum(a,TAPS)+np.cumsum(ratio))
            # 強弱：力度＋音內起伏＋重音
            u=np.clip((tt-lead)/max(d,0.05),0,1); G=(n['v']-1)*17
            sh=np.zeros(L)
            if n['d']>0.42: sh+=2.6*np.sin(np.pi*np.clip(u,0,1)**0.8)-1.2-(2.4*u**3 if n.get('end') else 0)
            elif not to: sh-=2.2*u
            if n.get('acc'): sh+=2.8*np.exp(-np.maximum(tt-lead,0)/0.12)
            if n.get('cresc'): sh+=n['cresc']*u
            env=db(G+sh); 
            if leg: f=int((xf+0.012)*SR); env[:f]*=np.sin(np.linspace(0,np.pi/2,f))**1.3
            else: f=int(0.006*SR); env[:f]*=np.linspace(0,1,f)
            q=int(rel*SR); c=np.cos(np.linspace(0,np.pi/2,q)); env[-q:]*=c**(1.2 if to else 2.0)
            y*=env[:,None].astype(np.float32); y=s._tone(y,n['v']); st.add(n['t']-lead,y)
    def _tone(s,y,v):
        lo,hi=s.o['br']; f=lo*(hi/lo)**np.clip(v,0,1); return sosfilt(biquad('hs',min(f,16000),-7*(1-np.clip(v,0,1))**0.7,0.6),y,axis=0).astype(np.float32) if v<0.95 else y
    def _short(s,st,n):
        v=n['v']; ks=sorted(s.sr); k=ks[min(len(ks)-1,int(np.clip(v,0,0.999)*len(ks)))]; T=s.sr[k](n['p'],s.r); c=round(float(s.r.normal(0,3)),0); ratio=2**((n['p']-T['note']-np.clip(T['cents'],-20,20)/100+c/100)/12)*T['sr']/SR; y=shot(T['p'],T['on'],T['sr'],ratio,1.6,-23+s.o['shortdb']); d=max(n['d'],0.09); L=min(len(y),int((d+0.16)*SR)); y=y[:L].copy(); q=int(0.15*SR); q=min(q,L//2); y[-q:]*=np.linspace(1,0,q)[:,None]**1.6; y*=db((v-1)*17+(2 if n.get('acc') else 0)); st.add(n['t']-0.004,s._tone(y,v))
# ---- 撥弦、豎琴、鐘琴：單發 ----
def plucks(st,notes,layers,seed=2,sec=2.5,norm=-20,rng_db=22,lead=0.004,damp=None,tone=None):
    r=np.random.default_rng(seed); P=[Pick(l) for l in layers]
    for n in notes:
        v=float(np.clip(n['v'],0,1)); T=P[min(len(P)-1,int(v*0.999*len(P)))](n['p'],r); ratio=2**((n['p']-T['note']-np.clip(T['cents'],-22,30)/100+round(float(r.normal(0,2.5)))/100)/12)*T['sr']/SR; y=shot(T['p'],T['on'],T['sr'],ratio,sec,norm); L=len(y)
        if damp or n.get('damp'): L=min(L,int((n['d']+(damp or 0.25))*SR)); y=y[:L].copy(); q=min(L//2,int(0.22*SR)); y[-q:]*=np.linspace(1,0,q)[:,None]**2
        y=y*db((v-1)*rng_db); 
        if tone: y=sosfilt(biquad('hs',tone[0]*(tone[1]/tone[0])**v,-8*(1-v),0.6),y,axis=0).astype(np.float32)
        st.add(n['t']-lead,y)
# ---- 鋼琴 ----
LAY=[3,5,7,9,11,13]
def _pl():
    d={}
    for t in BY['piano']:
        b=os.path.basename(t['p']); v=int(b.split('v')[1].split('.')[0]); d.setdefault(v,[]).append(t)
    return d
def piano(st,notes,pedal,seed=3,sec=9.0,bright=0.0):
    # notes：dict(t,d,p,v)；pedal：[(踩下, 放開)…]
    r=np.random.default_rng(seed); D=_pl(); LV={v:float(np.median([t['rms'] for t in D[v] if 45<=t['note']<=84])) for v in LAY}; ped=sorted(pedal); q=np.array([LV[v] for v in LAY]); relS={}
    for n in sorted(notes,key=lambda n:n['t']):
        v=float(np.clip(n['v'],0.02,1)); want=np.interp(v,[0,0.25,0.5,0.75,1],[q[0]-7,q[1]-1,q[2]+1.0,q[4]-1.0,q[5]+0.5]); lay=LAY[int(np.argmin(np.abs(q-want)))]; T=min(D[lay],key=lambda t:abs(t['note']-n['p'])); 
        c=T['cents']*0.6 if T['note']<88 else T['cents']*0.6; ratio=2**((n['p']-T['note']-c/100)/12)*T['sr']/SR; y=shot(T['p'],T['on'],T['sr'],round(ratio,7),sec,None); off=n['t']+n['d']
        for a,b in ped:
            if a<=off<b: off=b; break
        g=db(want-LV[lay]); d=off-n['t']; hold=int(max(0.03,d)*SR); tau=0.055+0.10*max(0,(60-n['p'])/40); 
        if n['p']>=89: L=len(y); e=np.ones(L)
        else: L=min(len(y),hold+int(tau*6*SR)); e=np.ones(L); m=L-hold; 
        if n['p']<89 and m>0: e[hold:]=np.exp(-np.arange(m)/SR/tau)*np.linspace(1,0,m)**0.3
        y=y[:L]*(e*g)[:,None].astype(np.float32); 
        if v<0.6: y=sosfilt(biquad('hs',5200,-5*(0.6-v)/0.6+bright,0.6),y,axis=0).astype(np.float32)
        st.add(n['t']-0.004,y)
# ---- 空間：小型演奏廳（鏡像聲源＋擴散尾音） ----
ROOM=np.array([21.0,15.0,8.5]); MIC=np.array([10.5,4.2,2.6])
def room_ir(src,seed=5,beta=0.875,t60=(1.9,1.55,0.75),n=2.4):
    src=np.array(src,float); N=int(n*SR); out=np.zeros((N,2),np.float32); c=343.0; K=[np.arange(-4,5),np.arange(-5,6),np.arange(-8,9)]; g=np.array(np.meshgrid(*K,indexing='ij')).reshape(3,-1).T; buckets={}
    for ux in (0,1):
        for uy in (0,1):
            for uz in (0,1):
                u=np.array([ux,uy,uz]); pos=(1-2*u)*src+2*g*ROOM; order=np.abs(g-u).sum(1)+np.abs(g).sum(1)
                for ch,(dx,ang) in enumerate(((-0.28,-50),(0.28,50))):
                    v=pos-(MIC+np.array([dx,0,0])); d=np.linalg.norm(v,axis=1); ax=np.array([np.sin(np.radians(ang)),np.cos(np.radians(ang)),0.0]); cosv=(v@ax)/d; pat=0.55+0.45*cosv; a=pat*beta**order/np.maximum(d,1.0); s=d/c*SR; ok=(order>0)&(s<0.32*SR)
                    for o in range(1,13):
                        m=ok&(order==o) if o<12 else ok&(order>=12); 
                        if not m.any(): continue
                        b=buckets.setdefault((o,ch),np.zeros(int(0.34*SR),np.float32)); i=np.floor(s[m]).astype(int); f=s[m]-i; np.add.at(b,i,a[m]*(1-f)); np.add.at(b,i+1,a[m]*f)
    for (o,ch),b in buckets.items():
        f=max(1800,15000*0.80**o); y=lfilter([1-np.exp(-2*np.pi*f/SR)],[1,-np.exp(-2*np.pi*f/SR)],b); out[:len(y),ch]+=y.astype(np.float32)
    d0=np.linalg.norm(src-MIC); lead=int(d0/c*SR); out=np.vstack([out[max(0,lead-8):],np.zeros((max(0,lead-8),2),np.float32)])
    r=np.random.default_rng(seed); t=np.arange(N)/SR; z=r.normal(0,1,(N,2)); mid=(z[:,0]+z[:,1])*0.25; z[:,0]=z[:,0]*0.85+mid; z[:,1]=z[:,1]*0.85+mid; tail=np.zeros((N,2)); bands=((None,450),(450,2800),(2800,None))
    for (lo,hi),T in zip(bands,t60):
        so=butter(2,[lo,hi],'band',fs=SR,output='sos') if lo and hi else butter(2,lo or hi,'high' if lo else 'low',fs=SR,output='sos'); y=sosfilt(so,z,axis=0); tail+=y*(np.exp(-6.91*t/T)*(1.0 if hi is None else 1.0))[:,None]*(0.55 if hi is None else 1)
    a,b=int(0.10*SR),int(0.24*SR); fin=np.clip((np.arange(N)-a)/(b-a),0,1); e1=np.sqrt(np.mean(out[int(0.10*SR):int(0.16*SR)]**2)); e2=np.sqrt(np.mean(tail[int(0.10*SR):int(0.16*SR)]**2)); y=out*np.cos(fin*np.pi/2)[:,None]+tail*(e1/e2)*np.sin(fin*np.pi/2)[:,None]; y=eq(y,('hp',140,0,0.7),('peak',420,-2.5,0.8),('hs',7500,-3,0.7)); e=np.sqrt((y**2).sum(0).mean()); return (y/e).astype(np.float32)
def place(x,pan=0.0,width=0.8,src=(10.5,9,1.4),wet=-14,pre=0.0,seed=5):
    # pan −1～1；wet：反射與殘響相對直接音的響度
    m=(x[:,0]+x[:,1])*0.5; s=(x[:,0]-x[:,1])*0.5*width; L=m+s; R=m-s; th=(pan+1)*np.pi/4; gl,gr=np.cos(th)*1.4142,np.sin(th)*1.4142; dl=int(max(0,pan)*0.00028*SR); dr=int(max(0,-pan)*0.00028*SR); y=np.stack([np.concatenate([np.zeros(dl),L])[:len(L)]*gl,np.concatenate([np.zeros(dr),R])[:len(R)]*gr],1).astype(np.float32); ir=room_ir(src,seed); w=np.stack([fftconvolve(m,ir[:,k])[:len(m)] for k in (0,1)],1).astype(np.float32); k=int(pre*SR); 
    if k: w=np.vstack([np.zeros((k,2),np.float32),w])[:len(m)]
    return y+w*db(wet)

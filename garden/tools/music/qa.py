# 逐音檢查：每個音的實際音高、音量是不是符合樂譜
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import render as R; from engine import *; from scan import f0
from concurrent.futures import ProcessPoolExecutor
CFG={'fl':(R.FL,(-3,4,4,1)),'vn':(R.VN,(-2,4,5,2,0.55)),'va':(lambda:R.SECT('va_sus','va_spic',seed=14,xf=0.07,glide=0.5),(3,5,6,3,0.6)),'vs':(lambda:R.SECT('vs_sus','vs_spic',seed=15),(7,7,6,4,0.6))}
NM='C C# D Eb E F F# G Ab A Bb B'.split(); nn=lambda p:NM[p%12]+str(p//12-1)
def run(k):
    I,a=CFG[k]; st=Stem(R.TOTAL); N=R.human(k,*a); I().play(st,N); y=sosfilt(KW,st.x.mean(1)); raw=st.x.mean(1); out=[]
    for i,n in enumerate(N):
        if n['d']<0.11: continue
        a=int((n['t']+min(0.05,n['d']*0.25))*SR); b=int((n['t']+n['d']*(0.92 if n['d']>0.2 else 0.8))*SR); e=float(np.sqrt((y[a:b]**2).mean())); f=0
        if n['d']>0.17 and n.get('art')!='.': 
            s=raw[a:b]; Z=1<<18; w=s*np.hanning(len(s)); F=np.abs(np.fft.rfft(w,Z)); q=440*2**((n['p']-69)/12); lo,hi=int(q*2**(-1.5/12)*Z/SR),int(q*2**(1.5/12)*Z/SR); j=lo+int(np.argmax(F[lo:hi])); f=1200*np.log2(j*SR/Z/q)
        out.append((n['b'],n['p'],round(n['d'],2),round(20*np.log10(e+1e-9)-(n['v']-1)*17,1),round(f),n.get('art'),bool(n.get('leg')),n['v']))
    return k,out
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex: R_=dict(ex.map(run,CFG))
    for k,o in R_.items():
        L=[x for x in o if x[5]!='.']; S_=[x for x in o if x[5]=='.']; m=np.median([x[3] for x in L]); print(k,'長音',len(L),'音量中位',m,'標準差',round(float(np.std([x[3] for x in L])),2),'| 斷奏',len(S_),'中位',np.median([x[3] for x in S_]) if S_ else None,'標準差',round(float(np.std([x[3] for x in S_])),2) if S_ else None,'| 音準中位',np.median([x[4] for x in L if x[4]]),'標準差',round(float(np.std([x[4] for x in L if x[4]])),1))
        by={}
        for x in L: by.setdefault(x[1],[]).append(x[3]-m)
        print('  各音高偏差',{nn(p):round(float(np.mean(v)),1) for p,v in sorted(by.items())})
        bad=[x for x in L if abs(x[3]-m)>5.5 or abs(x[4])>28]; print('  離群',len(bad),[(R.sec_of(x[0])['sec'],R.sec_of(x[0])['k']+1,nn(x[1]),x[2],round(x[3]-m,1),x[4]) for x in bad][:24])

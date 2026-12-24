# 用前三個泛音的頻譜峰值，量每個樣本和平均律差幾音分
import json, sys, numpy as np, soundfile as sf, os
from concurrent.futures import ProcessPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); R=json.load(open(HERE+'/scan.json')); OFF={'fl_sus':12,'fl_exp':12,'fl_nv':12,'fl_stac':12,'vn_arco':0,'vn_spic':12,'vn_pizz':0,'vs_sus':12,'vs_spic':12,'vs_pizz':12,'va_sus':12,'va_spic':12,'va_pizz':12,'vc_sus':12,'vc_spic':12,'vc_pizz':12,'harp':0,'glock':12,'piano':0,'cb_pizz':12,'mar':12}
def one(r):
    if r['midi'] is None: return None
    x,sr=sf.read(r['p'],dtype='float32',always_2d=True); m=x.mean(1); a=int((r['on']+ (0.12 if r['len']>1.2 else 0.03))*sr); n=min(len(m)-a,int(sr*1.5)); s=m[a:a+n]*np.hanning(n); Z=1<<int(np.ceil(np.log2(n*4))); F=np.abs(np.fft.rfft(s,Z)); note=r['midi']+OFF[r['k']]; f=440*2**((note-69)/12); L=[]
    for k in (1,2,3):
        lo=int(f*k*2**(-0.6/12)*Z/sr); hi=int(f*k*2**(0.6/12)*Z/sr)+2
        if hi>=len(F): continue
        i=lo+int(np.argmax(F[lo:hi])); 
        if i in (lo,hi-1): continue
        y0,y1,y2=np.log(F[i-1:i+2]+1e-12); o=0.5*(y0-y2)/(y0-2*y1+y2); L.append((1200*np.log2((i+o)*sr/Z/(f*k)),F[i]))
    if not L: return dict(r,note=note,cents=0.0,ok=False)
    w=np.array([q[1] for q in L]); c=float(np.sum(np.array([q[0] for q in L])*w)/w.sum()); return dict(r,note=note,cents=round(c,1),ok=True,each=[round(float(q[0]),1) for q in L])
if __name__=='__main__':
    R=[r for r in R if r['k'] in OFF]
    with ProcessPoolExecutor(4) as ex: T=[t for t in ex.map(one,R,chunksize=8) if t]
    json.dump(T,open(HERE+'/tune.json','w')); by={}
    for t in T: by.setdefault(t['k'],[]).append(t)
    for k,L in by.items(): c=np.array([t['cents'] for t in L if t['ok']]); print(k.ljust(8),len(L),'中位',round(float(np.median(c)),1),'範圍',round(float(c.min()),1),round(float(c.max()),1),'量不到',sum(not t['ok'] for t in L))
    P=sorted([t for t in by['piano'] if 'v7' in t['p']],key=lambda t:t['note']); print([(t['note'],t['cents']) for t in P])

# 掃描取樣：真正的音高、起音位置、音量、長度、有沒有錄好的循環點
import sys, os, re, json, glob
import numpy as np, soundfile as sf
from concurrent.futures import ProcessPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); V=os.environ['VSCO'].rstrip('/')+'/'; P=os.environ['SALAMANDER'].rstrip('/')+'/Samples/'  # 兩套取樣下載後的資料夾
SETS={'fl_sus':V+'Woodwinds/Flute/susvib','fl_exp':V+'Woodwinds/Flute/expvib','fl_nv':V+'Woodwinds/Flute/susNV','fl_stac':V+'Woodwinds/Flute/stac',
'vn_arco':V+'Strings/Solo Violin/Arco Vib','vn_spic':V+'Strings/Solo Violin/spic','vn_pizz':V+'Strings/Solo Violin/Pizz',
'vs_sus':V+'Strings/Violin Section/susVib','vs_spic':V+'Strings/Violin Section/Spic','vs_pizz':V+'Strings/Violin Section/Pizz',
'va_sus':V+'Strings/Viola Section/susvib','va_spic':V+'Strings/Viola Section/spic','va_pizz':V+'Strings/Viola Section/pizz',
'vc_sus':V+'Strings/Cello Section/susvib','vc_spic':V+'Strings/Cello Section/spic','vc_pizz':V+'Strings/Cello Section/pizzT',
'harp':V+'Strings/Harp','glock':V+'Percussion/Glock','cb_pizz':V+'Strings/Solo Contrabass/Pizz','piano':P,
'oboe':V+'Woodwinds/Oboe','clar':V+'Woodwinds/Clarinet','picc':V+'Woodwinds/Piccolo','mar':V+'Percussion/Marimba','tri':V+'Percussion'}
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def f0(x,sr,guess=None):
    # YIN 風格：在穩定段取中位數
    n=int(sr*0.09); lo=20 if guess is None else max(20,440*2**((guess-69-14)/12)); hi=5000 if guess is None else 440*2**((guess-69+26)/12)
    out=[]
    for k in np.linspace(0.12,0.55,7):
        a=int(len(x)*k); s=x[a:a+2*n]
        if len(s)<2*n: continue
        s=s-s.mean()
        if np.abs(s).max()<1e-5: continue
        F=np.fft.rfft(s,4*n); r=np.fft.irfft(np.abs(F)**2)[:n]; e=np.cumsum(s**2); L=np.arange(1,n)
        m=e[-1-L]+ (e[-1]-e[L-1]); d=1-2*r[1:]/np.maximum(m,1e-12)
        t0=max(2,int(sr/hi)); t1=min(n-2,int(sr/lo)); dd=d[t0:t1]
        if len(dd)<3: continue
        th=dd.min()+0.08; i=np.argmax(dd<th)
        while i+1<len(dd) and dd[i+1]<dd[i]: i+=1
        i+=t0; y0,y1,y2=d[i-1],d[i],d[i+1] if i+1<len(d) else d[i]; den=y0-2*y1+y2; o=0.5*(y0-y2)/den if abs(den)>1e-12 else 0
        out.append(sr/(i+1+o))
    return float(np.median(out)) if out else 0
def one(a):
    k,p=a
    try:
        x,sr=sf.read(p,dtype='float32',always_2d=True)
    except Exception as e: return None
    m=x.mean(1); pk=float(np.abs(x).max()); 
    if len(m)<2000: return None
    w=int(sr*0.005); env=np.sqrt(np.convolve(m**2,np.ones(w)/w,'same')); mx=env.max(); on=int(np.argmax(env>mx*0.1)); 
    b=os.path.basename(p); g=re.search(r'(?:^|_)([A-G]#?)(-?\d)(?=v|_|\.)',b); midi=None
    if g: midi=12*(int(g[2])+1)+N[g[1][0]]+(1 if '#' in g[1] else 0)
    seg=m[on:]; f=f0(seg,sr); mm=69+12*np.log2(f/440) if f>0 else 0
    # 起音：從 10% 到 90%
    a90=int(np.argmax(env>mx*0.7)); r=float(np.sqrt(np.mean(m[on:on+int(sr*1.0)]**2)))
    return dict(k=k,p=p,sr=sr,ch=x.shape[1],len=round(len(m)/sr,2),pk=round(pk,3),on=round(on/sr,3),at=round((a90-on)/sr,3),rms=round(20*np.log10(max(r,1e-6)),1),midi=midi,f=round(float(mm),2))
jobs=[]
for k,d in SETS.items():
    if len(sys.argv)>1 and k not in sys.argv[1:]: continue
    for p in sorted(glob.glob(d+'/*.wav')+glob.glob(d+'/*.flac')): jobs.append((k,p))
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex: R=[r for r in ex.map(one,jobs,chunksize=8) if r]
    json.dump(R,open(HERE+'/scan.json','w'))
    by={}
    for r in R: by.setdefault(r['k'],[]).append(r)
    for k,L in by.items():
        d=[r['f']-r['midi'] for r in L if r['midi'] is not None and r['f']>0]
        print(k,len(L),'sr',set(r['sr'] for r in L),'ch',set(r['ch'] for r in L),'偏移中位數',round(float(np.median(d)),2) if d else None,'長',min(r['len'] for r in L),'~',max(r['len'] for r in L),'起音前',max(r['on'] for r in L),'rms',min(r['rms'] for r in L),max(r['rms'] for r in L))

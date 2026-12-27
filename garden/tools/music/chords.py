# 聽出每首曲子「現在正在演奏什麼和弦」，寫成 src/ui/harmony.js，讓遊戲的豎琴提示音永遠用和弦裡的音。
# 每半秒一格：看接下來 1.2 秒的泛音，挑一個最合、又不會和正在響的音差半音的三和弦；同時量出整首和 A=440 差幾音分。
# 用法：python chords.py ../../music/*.mp3 > ../../src/ui/harmony.js
import sys, subprocess, json, os, numpy as np
SR=22050; N=8192; HOP=2048; STEP=.5; WIN=1.2
def mono(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32)
def peaks(x):
    w=np.hanning(N); T=[]
    for i in range(0,max(1,len(x)-N),HOP):
        F=np.abs(np.fft.rfft(x[i:i+N]*w,2*N)); k=np.where((F[1:-1]>F[:-2])&(F[1:-1]>=F[2:]))[0]+1; f=k*SR/(2*N); k=k[(f>90)&(f<3600)]
        if not len(k): T.append((np.zeros(0),np.zeros(0))); continue
        a,b,c=np.log(F[k-1]+1e-9),np.log(F[k]+1e-9),np.log(F[k+1]+1e-9); T.append(((k+.5*(a-c)/(a-2*b+c))*SR/(2*N),F[k]))
    return T
def tuning(T): f=np.concatenate([t[0] for t in T]); m=np.concatenate([t[1]/(t[1].max()+1e-9) if len(t[1]) else t[1] for t in T]); s=(m>.06)&(f>180)&(f<2000); return float(np.angle(np.sum(m[s]**.5*np.exp(2j*np.pi*12*np.log2(f[s]/440))))/2/np.pi*100)
def chroma(T,cent):
    A=np.zeros((len(T),72)) # MIDI 36～107
    for i,(f,m) in enumerate(T):
        if len(f): q=69+12*np.log2(f/440)-cent/100; r=np.round(q); g=m*np.maximum(0,1-((q-r)/.45)**2); ok=(r>=36)&(r<108); np.maximum.at(A[i],(r[ok]-36).astype(int),g[ok])
    B=A.copy(); H=[(12,.55),(19,.45),(24,.35),(28,.3),(31,.24),(34,.2),(36,.18)]
    for n in range(72): # 由低到高把泛音還給基音，不然單一個音聽起來也會像五度和三度
        for d,k in H:
            if n+d<72: B[:,n+d]=np.maximum(0,B[:,n+d]-k*np.minimum(B[:,n],A[:,n]))
    return np.stack([B[:,[n for n in range(72) if (36+n)%12==c]].sum(1) for c in range(12)],1)
TRI=[(r,(r+4)%12,(r+7)%12) for r in range(12)]+[(r,(r+3)%12,(r+7)%12) for r in range(12)]; SYM='ABCDEFGHIJKLabcdefghijkl'
def timeline(C,sec):
    hop=HOP/SR; tot=np.convolve(C.sum(1),np.ones(9)/9,'same'); ref=np.median(tot[tot>0]); out=''; S=[]
    for i in range(int(np.ceil(sec/STEP))):
        a=int(i*STEP/hop); b=max(a+1,int((i*STEP+WIN)/hop)+1); c=C[a:b]
        if not len(c) or tot[a:b].mean()<.02*ref: S.append(None); continue
        e=(c*np.linspace(1,.6,len(c))[:,None]).sum(0); S.append(e/e.sum())
    prev=None
    for e in S:
        if e is None: out+='.'; continue
        sc=[sum(e[p] for p in t)-.75*sum(e[q] for p in t for q in ((p+1)%12,(p-1)%12) if q not in t)+.3*min(e[p] for p in t)+.05*e[t[0]]+(.03 if j==prev else 0) for j,t in enumerate(TRI)]; prev=int(np.argmax(sc)); out+=SYM[prev]
    return out
def one(p): x=mono(p); T=peaks(x); c=tuning(T); return dict(sec=round(len(x)/SR),cents=round(c,1),harm=timeline(chroma(T,c),len(x)/SR))
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    P=sorted(sys.argv[1:])
    with ProcessPoolExecutor(3) as ex: R=dict(zip([os.path.basename(p)[:-4] for p in P],ex.map(one,P)))
    print('// 由 tools/music/chords.py 從錄音算出：長度（秒）、和標準音高差幾音分、每半秒的和弦（代號見 harp.js）\nexport const HARMONY = {'); [print(f'  {k}: {json.dumps(v,separators=(", ",": ")).replace(chr(34)+"sec"+chr(34),"sec").replace(chr(34)+"cents"+chr(34),"cents").replace(chr(34)+"harm"+chr(34),"harm").replace(chr(34),chr(39))},') for k,v in R.items()]; print('};')

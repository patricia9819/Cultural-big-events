import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from engine import *; import score
from scipy.ndimage import minimum_filter1d, uniform_filter1d
S=score.compose(); T=S.times(); OUT=HERE+'/out/'; TOTAL=float(T(S.beat))+5.5
# 每一軌「有在演奏的時候」的目標響度（相對值）；gain 由量測換算
TARGET=dict(fl=-19.0,vn=-19.0,va=-20.2,vs=-23.5,pn=-21.0,pad=-28.5,pz=-26.0,sp=-31.0,hp=-28.0,gl=-33.0,tb=-35.5,tr=-34.0)
def short(x,w=0.4,h=0.1):
    y=sosfilt(KW,x,axis=0); p=(y**2).sum(1); c=np.concatenate([[0],np.cumsum(p,dtype=np.float64)]); n=int((len(p)/SR-w)/h); a=(np.arange(n)*h*SR).astype(int); return -0.691+10*np.log10((c[a+int(w*SR)]-c[a])/(w*SR)+1e-12)
def active(x): L=short(x); g=L[L>L.max()-28]; return 10*np.log10(np.mean(10**(g/10)))
def master(x):
    x=eq(x,('hp',34,0,.7),('ls',140,-1.5,.7),('peak',300,-1.2,.8),('peak',3200,-0.6,1.0),('hs',8500,2.2,.7)); p=uniform_filter1d((x**2).mean(1),int(0.05*SR)); L=10*np.log10(p+1e-10); th=np.percentile(L[L>-60],60); over=np.maximum(0,L-th); g=-over*(1-1/1.7); a=np.exp(-1/(0.12*SR)); g=lfilter([1-a],[1,-a],g[::-1])[::-1]; g=lfilter([1-a],[1,-a],g); x=x*db(g)[:,None]
    return x.astype(np.float32)
def limit(x,ceil):
    pk=np.abs(x).max(1); w=int(0.004*SR)|1; g=np.minimum(1,ceil/np.maximum(pk,1e-9)); g=minimum_filter1d(g,w); g=uniform_filter1d(g,w); return x*g[:,None]
def hall(x,lv=-15.5):
    # 整團一起在廳堂裡的尾韻：左右各收一點對側，低頻收掉以免混濁
    ir=room_ir((10.5,12.0,2.0),seed=31,t60=(2.1,1.9,1.0),n=2.6); k=int(0.045*SR); ir=ir[k:]; ir=ir*np.minimum(1,np.arange(len(ir))/(0.02*SR))[:,None].astype(np.float32); ir/=np.sqrt((ir**2).sum(0).mean()); s=eq(x,('hp',220,0,0.7),('hs',5000,-3,0.7)); L=s[:,0]*0.8+s[:,1]*0.35; R=s[:,1]*0.8+s[:,0]*0.35; pre=int(0.018*SR)
    w=np.stack([fftconvolve(q,ir[:,c])[:len(x)] for c,q in enumerate((L,R))],1); w=np.vstack([np.zeros((pre,2)),w])[:len(x)]; return (x+w*db(lv)).astype(np.float32)
def integrated(x): L=short(x); L=L[L>-70]; r=10*np.log10(np.mean(10**(L/10)))-10; L=L[L>r]; return 10*np.log10(np.mean(10**(L/10)))
if __name__=='__main__':
    X={k:np.load(OUT+f'st_{k}.npy') for k in TARGET}; G={k:TARGET[k]-active(X[k]) for k in X}; Y={k:X[k]*db(G[k]) for k in X}; secs=list(S.sec.items()); ed=[float(T(S.bars[b]['b']))+0.35 for _,b in secs]+[TOTAL-5]
    print('段落'.ljust(6),' '.join(k.rjust(6) for k in X)); 
    for (n,_),a,b in zip(secs,ed,ed[1:]): print(n.ljust(8),' '.join((f'{loud(Y[k][int(a*SR):int(b*SR)]):6.1f}' if np.abs(Y[k][int(a*SR):int(b*SR)]).max()>1e-4 else '     –') for k in X))
    m=sum(Y.values()); mid=[(a+b)/2 for a,b in zip(ed,ed[1:])]; WANT=dict(intro=-18.2,A1=-16.9,A2=-16.4,B1=-15.6,A3=-15.6,inter=-18.4,C1=-16.8,C2=-16.2,D=-17.0,W=-16.4,A4=-15.2,B2=-14.8,coda=-17.2)
    # 段落之間的大起伏收斂到背景音樂剛好的範圍，句子裡的強弱保留
    pts=[]; 
    for (n,_),a,b in zip(secs,ed,ed[1:]): g=WANT[n]-loud(m[int(a*SR):int(b*SR)]); pts+=[(a+0.9,g),(b-0.9,g)]
    if '-v' in sys.argv: print('段落增益',[round(p[1],1) for p in pts[::2]])
    m=m*db(np.interp(np.arange(len(m))/SR,[p[0] for p in pts],[p[1] for p in pts]))[:,None].astype(np.float32); m=hall(m); m=master(m); 
    for _ in range(3): m=m*db(-16.0-integrated(m)); m=limit(m,db(-1.3))
    n=int((TOTAL-0.2)*SR); m=m[:n]; q=int(3.0*SR); m[-q:]*=(np.cos(np.linspace(0,np.pi/2,q))**1.2)[:,None]; sf.write(OUT+'mix.wav',m,SR,subtype='PCM_24'); np.save(OUT+'mix.npy',m)
    print('整體響度',round(integrated(m),1),'LUFS  峰值',round(20*np.log10(np.abs(m).max()),2),'dB 長度',round(len(m)/SR,1)); F=np.abs(np.fft.rfft(m.mean(1)))**2; f=np.fft.rfftfreq(len(m),1/SR); tot=F[(f>30)].sum(); print('頻帶能量 %',{f'{a}-{b}':round(float(F[(f>=a)&(f<b)].sum()/tot*100),1) for a,b in ((30,120),(120,300),(300,800),(800,2000),(2000,5000),(5000,16000))})
    print('各段響度',{n:round(loud(m[int(a*SR):int(b*SR)]),1) for (n,_),a,b in zip(secs,ed,ed[1:])}); print('左右相關',round(float(np.corrcoef(m[:,0],m[:,1])[0,1]),2),'左右差',round(20*np.log10(np.sqrt((m[:,0]**2).mean()/(m[:,1]**2).mean())),2),'dB')

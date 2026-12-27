# 把一首錄音整理成遊戲配樂：修掉頭尾的空白、把過大和過小的段落慢慢拉近、統一響度，再存成 mp3。不改動演奏內容，也不做降噪。
# 用法：python master.py 錄音檔 輸出.mp3 [--from 秒] [--to 秒] [--fade 秒] [--low 低音增減幾分貝] [--q 4]
import sys, argparse, subprocess, numpy as np
from scipy.signal import sosfilt
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR=44100; AIM=-18.0; PEAK=10**(-1.6/20)
db=lambda x:10**(x/20)
def bq(kind,f,g=0,q=0.707):
    A=10**(g/40); w=2*np.pi*f/SR; c,s=np.cos(w),np.sin(w); a=s/(2*q); r=2*np.sqrt(A)*a
    b,d={'hs':([A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)],[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r]),'ls':([A*((A+1)-(A-1)*c+r),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-r)],[(A+1)+(A-1)*c+r,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-r]),'hp':([(1+c)/2,-(1+c),(1+c)/2],[1+a,-2*c,1-a]),'pk':([1+a*A,-2*c,1-a*A],[1+a/A,-2*c,1-a/A])}[kind]
    return np.array([[b[0]/d[0],b[1]/d[0],b[2]/d[0],1,d[1]/d[0],d[2]/d[0]]])
KW=np.vstack([bq('hs',1681.97,3.9998,.7071),bq('hp',38.1355,0,.5003)])
def load(p): b=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout; return np.frombuffer(b,np.float32).reshape(-1,2).astype(np.float64)
def loud(x,win=.4,hop=.1): # 每 0.1 秒一格的響度（ITU-R BS.1770）
    p=(sosfilt(KW,x,axis=0)**2).sum(1); c=np.concatenate([[0],np.cumsum(p)]); n=max(1,int((len(x)/SR-win)/hop)+1); a=(np.arange(n)*hop*SR).astype(int); b=np.minimum(a+int(win*SR),len(x)); return -.691+10*np.log10((c[b]-c[a])/(win*SR)+1e-12)
def total(L): g=L[L>-70]; r=10*np.log10(np.mean(10**(g/10)))-10; g=g[g>r]; return 10*np.log10(np.mean(10**(g/10)))
def span(L): s=10*np.log10(np.convolve(10**(L/10),np.ones(30)/30,'valid')+1e-12); s=s[s>total(L)-20]; return np.percentile(s,95)-np.percentile(s,10)
def edges(x): # 第一個和最後一個音在哪裡
    L=loud(x,.1,.02); on=np.where(L>total(loud(x))-26)[0]; return on[0]*.02,on[-1]*.02+.1
def ride(x,ratio=.5,up=6,down=5,win=3.0): # 慢慢推音量，讓安靜的樂段不會被鳥鳴蓋過、大聲的樂段也不會嚇人；停頓處不推
    L=loud(x,win,.1); T=total(loud(x)); k=np.arange(len(L)); q=L>T-24; L=np.interp(k,k[q],L[q]) if q.any() else L; g=np.clip((T-L)*ratio,-down,up); n=21; g=np.convolve(np.pad(g,n,'edge'),np.hanning(2*n+1)/np.hanning(2*n+1).sum(),'valid'); t=(k*.1+win/2)*SR; return x*db(np.interp(np.arange(len(x)),t,g))[:,None]
def limit(x): # 只擋住最尖的峰：提前 3 毫秒收、慢慢放
    p=np.abs(x).max(1); w=int(.003*SR); g=np.minimum(1,PEAK/np.maximum(p,1e-9)); g=minimum_filter1d(g,2*w+1); r=int(.05*SR); g=minimum_filter1d(g,r) if g.min()<1 else g; g=uniform_filter1d(uniform_filter1d(g,w),r); g=np.minimum(g,PEAK/np.maximum(p,1e-9)); return x*g[:,None],float(20*np.log10(g.min())),float((g<.98).mean()*100)
def make(src,a=None,b=None,fade=1.5,ratio=.5,eq=()):
    x=load(src); x=sosfilt(np.vstack([bq('hp',32,0,.707)]+[bq(*e) for e in eq]),x-x.mean(0),axis=0); a0,b0=edges(x if a is None and b is None else x[int((a or 0)*SR):int((b or len(x)/SR)*SR)]); o=a or 0; A=max(0,o+a0-.12) if a is None else a; B=min(len(x)/SR,o+b0+1.6) if b is None else b
    x=x[int(A*SR):int(B*SR)]; before=span(loud(x)); x=ride(x,ratio); x*=db(AIM-total(loud(x))); x,cut,much=limit(x); x*=db(min(1.0,AIM-total(loud(x)))) if much<2 else 1; n=int(.05*SR); x[:n]*=np.linspace(0,1,n)[:,None]; n=int(fade*SR); x[-n:]*=(np.cos(np.linspace(0,np.pi/2,n))**1.5)[:,None]; L=loud(x); return x,dict(start=round(A,2),end=round(B,2),sec=round(len(x)/SR,1),lufs=round(total(L),1),span0=round(before,1),span=round(span(L),1),peak=round(20*np.log10(np.abs(x).max()),1),limit=round(cut,1),limited=round(much,2))
def save(x,out,q): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-codec:a','libmp3lame','-q:a',str(q),'-map_metadata','-1','-id3v2_version','0',out],input=x.astype(np.float32).tobytes(),check=True)
if __name__=='__main__':
    P=argparse.ArgumentParser(); P.add_argument('src'); P.add_argument('out'); P.add_argument('--from',dest='a',type=float); P.add_argument('--to',dest='b',type=float); P.add_argument('--fade',type=float,default=1.5); P.add_argument('--q',type=int,default=4); P.add_argument('--ratio',type=float,default=.5); P.add_argument('--low',type=float,default=0); o=P.parse_args(); x,i=make(o.src,o.a,o.b,o.fade,o.ratio,[('ls',170,o.low)] if o.low else ()); save(x,o.out,o.q); print(o.out.split('/')[-1],i)

# 提示音用的單音：豎琴 10 個音、鐵琴 3 個音（VSCO 2 Community Edition，CC0），每個音都校到標準音高。
# 遊戲會依照配樂當下的和弦挑音來彈，所以這裡不寫旋律。用法：python notes.py ../../music/notes.js
import sys, os, glob, json, base64, subprocess, tempfile, numpy as np, soundfile as sf
from scipy.signal import resample_poly
SR=44100; VSCO=os.environ.get('VSCO','VSCO-2-CE')
HARP={62:'D4',65:'F4',69:'A4',72:'C5',76:'E5',79:'G5',83:'B5',86:'D6',89:'F6',93:'A6'}; GLOCK={84:'C5',91:'G5',96:'C6'} # 鐵琴的檔名比實際低一個八度
hz=lambda m:440*2**((m-69)/12)
def cents(x,m):
    # 只在該音附近 ±80 音分找最強的峰，用長窗量到 0.5 音分以內
    n=1<<17; s=x[int(.03*SR):int(1.6*SR)]; F=np.abs(np.fft.rfft(s*np.hanning(len(s)),n)); f=np.fft.rfftfreq(n,1/SR); k=np.where((f>hz(m-.8))&(f<hz(m+.8)))[0]; i=k[np.argmax(F[k])]; a,b,c=np.log(F[i-1:i+2]+1e-12); return 1200*np.log2((i+.5*(a-c)/(a-2*b+c))*SR/n/hz(m))
def shift(x,c): # 極小的變速來校音
    p=np.arange(int(len(x)/2**(-c/1200))-2)*2**(-c/1200); return np.interp(p,np.arange(len(x)),x)
def one(p,m,sec):
    x,sr=sf.read(p,dtype='float64',always_2d=True); assert sr==SR; x=x.mean(1); e=np.abs(x); on=int(np.argmax(e>e.max()*.12)); x=x[max(0,on-int(.004*SR)):][:int((sec+.4)*SR)]; c0=cents(x,m); up=resample_poly(x,4,1); q=2**(-c0/1200); t=np.arange(int(len(x)/q)-8)*q*4; x=np.interp(t,np.arange(len(up)),up); c1=cents(x,m); x=x[:int(sec*SR)]; w=int(.05*SR); r=np.sqrt(np.convolve(x**2,np.ones(w)/w,'same').max()); x*=10**(-17/20)/r; x[:int(.002*SR)]*=np.linspace(0,1,int(.002*SR)); k=int(sec*.55*SR); x[-k:]*=np.cos(np.linspace(0,np.pi/2,k))**1.6; pk=np.abs(x).max(); x*=min(1,.89/pk); return x,c0,c1,20*np.log10(min(1,.89/pk))
if __name__=='__main__':
    out={}; tmp=tempfile.mkdtemp()
    for key,M,pat,sec in (('h',HARP,'Strings/Harp/KSHarp_%s_mf.wav',2.6),('g',GLOCK,'Percussion/Glock/glock_medium_%s.wav',2.2)):
        for m,n in M.items():
            x,c0,c1,cut=one(os.path.join(VSCO,pat%n),m,sec if m<88 or key=='g' else 1.9); w=f'{tmp}/{key}{m}.wav'; sf.write(w,x,SR,subtype='PCM_24'); q=w[:-3]+'mp3'; subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-codec:a','libmp3lame','-b:a','64k','-ac','1','-map_metadata','-1','-id3v2_version','0','-write_xing','0',q],check=True); b=open(q,'rb').read(); out[f'{key}{m}']=base64.b64encode(b).decode(); print(f'{key}{m} 原本偏 {c0:+.1f} 音分 → {c1:+.1f}　{len(x)/SR:.1f} 秒　{len(b)//1024} KB　峰值保護 {cut:.1f} dB')
    s='// 由 tools/music/notes.py 產生：豎琴與鐵琴的單音（VSCO 2 Community Edition，CC0），音高由配樂當下的和弦決定\nwindow.gardenNotes='+json.dumps(out,separators=(',',':'))+';\n'; open(sys.argv[1],'w').write(s); print('共',len(s)//1024,'KB')

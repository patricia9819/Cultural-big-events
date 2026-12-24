import subprocess,soundfile as sf,numpy as np,sys,concurrent.futures as F
b,sr=sf.read('mus/mix.wav')
def go(o):
    n='dbg/a%d'%abs(hash(o));subprocess.run(['ffmpeg','-v','error','-y','-i','mus/mix.wav','-c:a','aac',*o.split(),n+'.m4a'],check=True);subprocess.run(['ffmpeg','-v','error','-y','-i',n+'.m4a','-c:a','pcm_f32le',n+'.wav'],check=True)
    a,_=sf.read(n+'.wav');m=min(len(a),len(b));e=a[:m]-b[:m];w=1024;k=m//w*w;r=np.sqrt((e[:k].reshape(-1,w,2)**2).mean(1)).max(1);import os;s=os.path.getsize(n+'.m4a');os.remove(n+'.wav');os.remove(n+'.m4a')
    return '%-62s peak %.2f dB  worst error block %.4f at %.2fs  total error %.5f  %d kB'%(o,20*np.log10(np.abs(a).max()),r.max(),r.argmax()*w/sr,np.sqrt((e**2).mean()),s//1000)
O=['-b:a 320k','-b:a 320k -aac_tns 0','-b:a 320k -aac_pns 0','-b:a 320k -aac_is 0','-b:a 320k -aac_ms 0','-b:a 320k -aac_tns 0 -aac_pns 0 -aac_is 0','-b:a 256k -aac_tns 0 -aac_pns 0 -aac_is 0','-b:a 320k -aac_coder fast','-b:a 320k -aac_coder fast -aac_tns 0 -aac_pns 0 -aac_is 0']
with F.ThreadPoolExecutor(3) as ex:
    for r in ex.map(go,O):print(r)

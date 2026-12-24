import numpy as np,soundfile as sf,cv2,sys
x,sr=sf.read('@ROOT@/v2/mus/mix.wav');m=x.mean(1);n=4096;hop=int(sr*28/60/12);w=np.hanning(n);F=np.stack([np.abs(np.fft.rfft(m[i:i+n]*w)) for i in range(0,len(m)-n,hop)],1)
fr=np.fft.rfftfreq(n,1/sr);ed=np.geomspace(35,16000,181);S=np.stack([np.sqrt((F[(fr>=a)&(fr<max(b,a+12))]**2).mean(0)+1e-9) for a,b in zip(ed[:-1],ed[1:])]);D=20*np.log10(S+1e-6);D=np.clip((D-D.max()+72)/72,0,1);im=cv2.applyColorMap((D[::-1]*255).astype(np.uint8),cv2.COLORMAP_MAGMA)
rows=[]
W=im.shape[1]//4+1
for r in range(4):
    s=im[:,r*W:(r+1)*W];s=cv2.resize(s,(s.shape[1]*4,260),interpolation=cv2.INTER_NEAREST);p=np.zeros((262,W*4,3),np.uint8);p[:260,:s.shape[1]]=s
    for b in range(0,130,4):
        X=int((b*12-r*W)*4)
        if 0<=X<W*4:p[:260,X]=(120,120,120);cv2.putText(p,str(b),(X+3,14),0,.45,(255,255,255),1)
    rows.append(p)
cv2.imwrite('@ROOT@/v2/dbg/spec.jpg',np.vstack(rows),[1,90])
print(np.abs(x).max(),x.mean(0),len(x)/sr)
# clicks : sample-to-sample jumps far above the local level
d=np.abs(np.diff(m,2));e=np.convolve(d,np.ones(480)/480,'same')+1e-4;r=d/e;i=np.argsort(-r*(d>.05))[:12];print([(round(a/sr/(28/60),2),round(float(d[a]),2),round(float(r[a]),1)) for a in sorted(i)])

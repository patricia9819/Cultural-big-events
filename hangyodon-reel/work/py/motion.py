import cv2,numpy as np,sys
c=cv2.VideoCapture(sys.argv[1]);P=[];i=0;p=None;d=[]
while True:
    ok,f=c.read()
    if not ok:break
    f=cv2.resize(f,(135,240),interpolation=cv2.INTER_AREA).astype(np.float32);d.append(0 if p is None else np.abs(f-p).mean());p=f
d=np.array(d);print(len(d),'frames')
med=np.array([np.median(d[max(0,i-8):i+9]) for i in range(len(d))])
print('spikes:',[(i,round(float(d[i]),1)) for i in np.where((d>18)&(d>6*med+4))[0]])
# single-frame flashes: frame differs from both neighbours, neighbours similar -> second pass
c=cv2.VideoCapture(sys.argv[1]);F=[]
while True:
    ok,f=c.read()
    if not ok:break
    F.append(cv2.resize(f,(68,120),interpolation=cv2.INTER_AREA).astype(np.int16))
F=np.array(F);a=np.abs(F[1:-1]-F[:-2]).mean((1,2,3));b=np.abs(F[2:]-F[1:-1]).mean((1,2,3));e=np.abs(F[2:]-F[:-2]).mean((1,2,3))
print('flash frames:',[(int(i)+1,round(float(a[i]),1),round(float(e[i]),1)) for i in np.where((a>6)&(b>6)&(e<.5*np.minimum(a,b)))[0]])
s=(d<.12).astype(int);r=[];st=None
for i,v in enumerate(s):
    if v and st is None:st=i
    if not v and st is not None:
        if i-st>=20:r.append((st,i-1))
        st=None
print('static runs >=20f:',r)

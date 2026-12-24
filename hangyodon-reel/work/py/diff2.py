# compare two independent renders frame by frame; a race shows up as an isolated outlier
import cv2,numpy as np,sys
a,b=cv2.VideoCapture(sys.argv[1]),cv2.VideoCapture(sys.argv[2]);d=[]
while True:
    o,x=a.read();p,y=b.read()
    if not(o and p):break
    s=(135,240);x=cv2.resize(x,s,interpolation=cv2.INTER_AREA).astype(float);y=cv2.resize(y,s,interpolation=cv2.INTER_AREA).astype(float);d.append(np.abs(cv2.blur(x,(3,3))-cv2.blur(y,(3,3))).mean())
d=np.array(d);m=np.array([np.median(d[max(0,i-6):i+7]) for i in range(len(d))]);print(o,p,len(d),'frames, mean diff %.2f max %.2f'%(d.mean(),d.max()));print('outliers:',[(int(i),round(float(d[i]),2),round(float(m[i]),2)) for i in np.where(d>m*1.8+.35)[0]])

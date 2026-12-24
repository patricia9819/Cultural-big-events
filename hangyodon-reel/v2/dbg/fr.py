import sys,time;sys.path.insert(0,'@ROOT@/v2/py');import importlib,cv2,numpy as np;from plt import show
m=importlib.import_module(sys.argv[1]);o=[];k=float(sys.argv[4]);n=int(sys.argv[5]) if len(sys.argv)>5 else 8
for b in map(float,sys.argv[2].split(',')):t=time.time();i=m.frame(int(round(b*28)));o.append(cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_AREA));print(b,'%.1f'%(time.time()-t),end=' ',flush=True)
while len(o)%n:o.append(np.zeros_like(o[0]))
show(sys.argv[3],np.vstack([np.hstack(o[i:i+n]) for i in range(0,len(o),n)]))

import sys,time;sys.path.insert(0,'@ROOT@/v2/py');import office_comp as O,importlib;from plt import show;import numpy as np
m=importlib.import_module(sys.argv[1]);O.setup(float(sys.argv[4]),O.R+(sys.argv[6] if len(sys.argv)>6 else 'dbg/pl/'));o=[]
for b in map(float,sys.argv[2].split(',')):t=time.time();o.append(m.frame(int(round(b*28))));print(b,'%.1f'%(time.time()-t),end=' ',flush=True)
n=int(sys.argv[5]) if len(sys.argv)>5 else 8
while len(o)%n:o.append(np.zeros_like(o[0]))
show(sys.argv[3],np.vstack([np.hstack(o[i:i+n]) for i in range(0,len(o),n)]))

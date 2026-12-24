import sys,time;sys.path.insert(0,'@ROOT@/v2/py');import office_comp as O,flood_comp as FL;from plt import show;import numpy as np
O.setup(float(sys.argv[3]),O.R+(sys.argv[5] if len(sys.argv)>5 else 'dbg/pl/'));o=[]
for b in map(float,sys.argv[1].split(',')):t=time.time();o.append(FL.frame(int(round(b*28))));print(b,'%.1f'%(time.time()-t),end=' ',flush=True)
n=int(sys.argv[4]) if len(sys.argv)>4 else 8
while len(o)%n:o.append(np.zeros_like(o[0]))
show(sys.argv[2],np.vstack([np.hstack(o[i:i+n]) for i in range(0,len(o),n)]))

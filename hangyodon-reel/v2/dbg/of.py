import sys,time;sys.path.insert(0,'@ROOT@/v2/py');import office_comp as O;from plt import show;import numpy as np
O.setup(.25,O.R+'dbg/pl/');o=[]
for b in map(float,sys.argv[1].split(',')):t=time.time();o.append(O.frame(int(b*28)));print(b,'%.1f'%(time.time()-t),end=' ')
n=int(sys.argv[3]) if len(sys.argv)>3 else 8
while len(o)%n:o.append(np.zeros_like(o[0]))
show(sys.argv[2],np.vstack([np.hstack(o[i:i+n]) for i in range(0,len(o),n)]))

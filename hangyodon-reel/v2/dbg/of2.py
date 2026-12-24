import sys,time;sys.path.insert(0,'@ROOT@/v2/py');import office_comp as O;from plt import show;import numpy as np
K=float(sys.argv[3]);O.setup(K,O.R+('dbg/pl/' if len(sys.argv)<6 else 'plates/'));o=[]
c=[float(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 else [0,0,1,1]
for b in map(float,sys.argv[1].split(',')):i=O.frame(int(b*28));h,w=i.shape[:2];o.append(i[int(c[1]*h):int(c[3]*h),int(c[0]*w):int(c[2]*w)])
show(sys.argv[2],np.hstack(o))

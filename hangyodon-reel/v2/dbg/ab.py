import sys;sys.path.insert(0,'@ROOT@/v2/py')
from exr import read;import glob,numpy as np,seacomp as sc
o=[]
for f in sorted(glob.glob('dbg/ab/*.exr')):c=read(f);r=c['Combined'];a=r[...,3:].clip(0,1);o.append(sc.l2s(sc.shoulder(r[...,:3]))+np.array([.01,.02,.06])*(1-a))
sc.show('dbg/ab.jpg',np.hstack(o))

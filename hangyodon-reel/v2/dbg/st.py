import sys,time;sys.path.insert(0,'@ROOT@/v2/py');from scene import *;import importlib
mod,fn=sys.argv[1].split('.');f=getattr(importlib.import_module(mod),fn);o=[]
for j in map(int,sys.argv[2].split(',')):
    t=time.time();s=Scene(f'@ROOT@/v2/dbg/aov/{j:04d}.exr',-2+j/28);t1=time.time();o.append(f(s));print(j,'scene %.1f style %.1f'%(t1-t,time.time()-t1))
v=np.hstack(o);cv2.imwrite(sys.argv[3],(v[...,::-1].clip(0,1)*255).astype(np.uint8),[1,93])

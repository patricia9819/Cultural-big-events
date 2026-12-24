import sys,time;sys.path.insert(0,'@ROOT@/v2/b3d');from office import *
t=time.time();l,cam,out=sys.argv[1:4];s=reset(1080,1920,int(sys.argv[4]),int(sys.argv[5]));build(l);tb=time.time()-t
if cam=='hero':camera(dof=2.45,fstop=1.1)
if cam=='wide':camera((0,-4.5,1.42),f=1983,shift=(0,.045),dof=4.4,fstop=.8)
render(out);print('build %.1f total %.1f'%(tb,time.time()-t))

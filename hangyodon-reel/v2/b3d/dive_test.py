import sys;sys.path.insert(0,'@ROOT@/v2/b3d');from dive_cast import *
s=reset(1080,1920,16,50,True);W=light_sea();H=Hero();L,sh=cast();bb=bubbles(46,2,((-1.3,1.3),(-1.2,2),(-2.3,2.3)),2.6);cam=camera((0,-4.0,.28),f=1983,shift=(0,0));passes()
for b in map(float,sys.argv[2].split(',')):
    t=time.time();W.default_value=b*.35;H.pose(b);shark_jaw(sh,b)
    for a in L:a.pose(b)
    bb.anim(b*A.SPB);out_ml(sys.argv[1]+'_%05.2f.exr'%b);print('F',b,'%.1fs'%(time.time()-t),flush=True)

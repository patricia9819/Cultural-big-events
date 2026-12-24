# usage: wake_render.py outdir pct spp k0 k1 step      frame k -> global beat 28 + k/14
import sys,os;sys.path.insert(0,'@ROOT@/v2/b3d');from wake_cast import *
out,pct,spp,k0,k1,st=sys.argv[1],*map(int,sys.argv[2:7])
s=reset(1080,1920,spp,pct,True);W=light_sea();px=lathe('proxy',[(0,0),(.17,0),(.184,.03),(.258,.985),(.248,1.046),(0,1.05)],mat('prox',P['mint'],.5),(0,0,0));px.visible_camera=False
L=cast();camera((0,-2.483,.983),f=1840,shift=(0,(792-960)/1080));passes();os.makedirs(out,exist_ok=True)
for k in range(k0,k1,st):
    f='%s/%04d.exr'%(out,k)
    if os.path.exists(f):continue
    b=28+k/14;t=time.time();W.default_value=b*.35
    for a in L:a.pose(b)
    if not any(a.b0<=b<=a.b1 for a in L):continue
    out_ml(f+'.tmp.exr');os.replace(f+'.tmp.exr',f);print('F',k,'%.2f %.1fs'%(b,time.time()-t),flush=True)

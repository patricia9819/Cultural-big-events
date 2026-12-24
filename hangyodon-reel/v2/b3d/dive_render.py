# usage: dive_render.py outdir pct spp  k0 k1 step [threads]     frame k -> beat = -2 + k/14   (30 fps)
import sys,os;sys.path.insert(0,'@ROOT@/v2/b3d');from dive_cast import *
out,pct,spp,k0,k1,st=sys.argv[1],*map(int,sys.argv[2:7]);th=int(sys.argv[7]) if len(sys.argv)>7 else 0
s=reset(1080,1920,spp,pct,True)
if th:s.render.threads_mode='FIXED';s.render.threads=th
W=light_sea();px=lathe('proxy',[(0,-.58),(.20,-.58),(.27,.40),(.25,.57),(0,.57)],mat('prox',P['mint'],.5),(0,.25,0));px.visible_camera=False
L,sh=cast();bb=bubbles(46,2,((-1.3,1.3),(-1.2,2),(-2.3,2.3)),2.6);cam=camera((0,-4.0,.28),f=1983,shift=(0,0));passes()
for i,m in enumerate(bpy.data.materials):m.pass_index=i+1
for i,a in enumerate(L):
    for o in [a.c.g]+list(a.c.g.children_recursive):o.pass_index=i+1
for o in bpy.data.objects:
    if o.name.startswith('bub'):o.pass_index=999
os.makedirs(out,exist_ok=True)
for k in range(k0,k1,st):
    f='%s/%04d.exr'%(out,k)
    if os.path.exists(f):continue
    b=-2+k/14;t=time.time();W.default_value=b*.35;d=A.hero(b);px.location=(d['x'],.25,d['z']);px.rotation_euler=(0,math.radians(d['tilt']),0);shark_jaw(sh,b)
    for a in L:a.pose(b)
    bb.anim(b*A.SPB);out_ml(f+'.tmp.exr');os.replace(f+'.tmp.exr',f);print('F',k,'%.2f %.1fs'%(b,time.time()-t),flush=True)

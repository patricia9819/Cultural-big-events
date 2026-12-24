# data passes only (albedo / normal / ids / depth) for the drawn styles :  dive_aov.py outdir k0 k1 step [threads] [pct]
import sys,os;sys.path.insert(0,'@ROOT@/v2/b3d');from dive_cast import *
out,k0,k1,st=sys.argv[1],*map(int,sys.argv[2:5]);th=int(sys.argv[5]) if len(sys.argv)>5 else 0;pct=int(sys.argv[6]) if len(sys.argv)>6 else 100
s=reset(1080,1920,1,pct,True);c=s.cycles;c.use_denoising=False;c.use_adaptive_sampling=False;c.max_bounces=0;c.diffuse_bounces=c.glossy_bounces=c.transmission_bounces=0;c.transparent_max_bounces=2;c.pixel_filter_type='BOX';c.filter_width=.01
if th:s.render.threads_mode='FIXED';s.render.threads=th
world('#ffffff',0);L,sh=cast();bb=bubbles(46,2,((-1.3,1.3),(-1.2,2),(-2.3,2.3)),2.6);cam=camera((0,-4.0,.28),f=1983,shift=(0,0))
vl=s.view_layers[0];vl.use_pass_z=vl.use_pass_object_index=vl.use_pass_material_index=vl.use_pass_normal=vl.use_pass_diffuse_color=True
solid=mat('bubsolid','#ffffff',1)
for o in bpy.data.objects:
    if o.name.startswith('bub'):o.pass_index=999
for m in bpy.data.materials:
    if m.name=='bubm':continue
    for n in m.node_tree.nodes:
        if n.type=='BSDF_PRINCIPLED':
            for q in('Metallic','Coat Weight','Transmission Weight','Subsurface Weight','Sheen Weight','Specular IOR Level','Emission Strength'):n.inputs[q].default_value=0
for i,m in enumerate(bpy.data.materials):m.pass_index=i+1
for i,a in enumerate(L):
    for o in [a.c.g]+list(a.c.g.children_recursive):o.pass_index=i+1
os.makedirs(out,exist_ok=True)
for k in range(k0,k1,st):
    f='%s/%04d.exr'%(out,k)
    if os.path.exists(f):continue
    b=-2+k/28;t=time.time();shark_jaw(sh,b)
    for a in L:a.pose(b)
    bb.anim(b*A.SPB);t1=time.time();out_ml(f+'.tmp.exr');os.replace(f+'.tmp.exr',f);print('F',k,'%.2f pose %.1fs all %.1fs'%(b,t1-t,time.time()-t),flush=True)

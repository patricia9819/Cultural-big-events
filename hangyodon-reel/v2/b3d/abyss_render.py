# usage: abyss_render.py outdir pct spp k0 k1 step     frame k -> global beat 77.5 + k/14 (30 fps)
import sys,os;sys.path.insert(0,'@ROOT@/v2/b3d');from dive import *;import abyss_path as P_
out,pct,spp,k0,k1,st=sys.argv[1],*map(int,sys.argv[2:7]);s=reset(1080,1920,spp,pct,True);world('#2b57a8',.30);area('rim',(-2.0,2.6,3.2),(.8,.2,.5),2.4,420,'#6f9cff');area('fill',(.3,-4.4,2.6),(.8,0,.4),2.5,95,'#9fbcff');px=lathe('proxy',[(0,-.58),(.20,-.58),(.27,.40),(.25,.57),(0,.57)],mat('prox',P['mint'],.5),(-.26,.0,.05));px.visible_camera=False
a=angler(26);a.g.scale=(P_.SC,)*3;em=[m for m in bpy.data.materials if m.name.startswith('bulbL')][0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'];sk=[m for m in bpy.data.materials if m.name.startswith('lampskin')][0].node_tree.nodes['on'].inputs[1];camera((0,-4.0,.28),f=1983,shift=(0,0));passes();os.makedirs(out,exist_ok=True)
for k in ([int(q) for q in os.environ['KS'].split(',')] if 'KS' in os.environ else range(k0,k1,st)):
    f='%s/%04d.exr'%(out,k)
    if os.path.exists(f):continue
    b=77.5+k/14;t=time.time();p,v,on=P_.lamp(b);a.g.location=p;face(a.g,Vector(v));em.default_value=max(.02,26*on);sk.default_value=.42*on;px.hide_render=b>83.5;a.anim(b*A.SPB*.8);out_ml(f+'.tmp.exr');os.replace(f+'.tmp.exr',f);print('F',k,'%.2f %.1fs'%(b,time.time()-t),flush=True)

import sys,time;sys.path[:0]=['@ROOT@/v2/b3d','@ROOT@/v2/py']
from creatures import *;import anim as A
T=R+'tex/';V=2.1             # units / s of descent
def card(name,w,h,ox,oz,par,img,y=0.):
    """photo on a card.  ox,oz = offset of its lower-left corner"""
    me=bpy.data.meshes.new(name);me.from_pydata([(ox,0,oz),(ox+w,0,oz),(ox+w,0,oz+h),(ox,0,oz+h)],[],[(0,1,2,3)]);l=me.uv_layers.new()
    for i,u in enumerate(((0,0),(1,0),(1,1),(0,1))):l.data[i].uv=u
    m=bpy.data.materials.new('card_'+name);m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;N.clear();o=N.new('ShaderNodeOutputMaterial');t=N.new('ShaderNodeTexImage');t.interpolation='Cubic';t.extension='CLIP';t.image=bpy.data.images.load(img,check_existing=False);e=N.new('ShaderNodeEmission');L.new(t.outputs[0],e.inputs[0]);tr=N.new('ShaderNodeBsdfTransparent');mx=N.new('ShaderNodeMixShader');L.new(t.outputs[1],mx.inputs[0]);L.new(tr.outputs[0],mx.inputs[1]);L.new(e.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],o.inputs[0])
    ob=link(me,name,m,(0,y,0),par=par,smooth=0);ob.visible_diffuse=False;ob.visible_shadow=False;ob['img']=1;return ob
def setimg(o,p):
    i=[n for n in o.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE'][0].image
    if i.filepath!=p:i.filepath=p;i.reload()
class Hero:
    PS=.00066
    def __init__(s,tex=lambda n:T+f't_{n}.png'):
        s.g=empty('hero');s.q=empty('squash',par=s.g);s.cup=card('cup',.570,1.180,-.286,-.584,s.q,tex('cup'));s.straw=empty('strawg',(.075,-.004,.55),par=s.q);sm=mat('strawm','#f3eef0',.25,coat=.4,sss=.2);lathe('straw',[(.0205,0),(.0262,0),(.0262,.265),(.024,.268),(.0205,.265),(.0205,0)],sm,par=s.straw);lathe('strawr',[(.027,0),(.034,.001),(.034,.018),(.027,.019)],mat('hatc','#e0645b',.45),par=s.straw)
        k=s.PS;s.pl=empty('plg',(-.075,.05,.555),par=s.q);s.pf=card('plush',903*k,1000*k,-470*k,-(1000-945)*k,s.pl,tex('pl'));s.hat=empty('hatg',(.005,-.004,.86*945*k+.02),par=s.pl);hk=.00082;s.hatc=card('hat',315*hk,511*hk,-150*hk,-(511-232)*hk,s.hat,T+'hat.png')
        # bodies that only cast light shadows
        s.px=lathe('proxy',[(0,-.58),(.20,-.58),(.27,.40),(.25,.57),(0,.57)],mat('prox',P['mint'],.5),(0,.25,0),par=s.q);s.px.visible_camera=False
    def pose(s,b):
        d=A.hero(b);s.g.location=(d['x'],0,d['z']);s.g.rotation_euler=(0,math.radians(d['tilt']),0);s.pl.location=(-.075+d['px'],.05,.555+d['pz']);s.pl.rotation_euler=(0,math.radians(d['ptilt']),0);s.hat.rotation_euler=(0,math.radians(d['hat']),0);return d
def face(o,v,front='+X',roll=0.):
    v=Vector(v)
    if v.length<1e-6:return
    yaw=math.atan2(v.y,v.x);pit=math.atan2(v.z,math.hypot(v.x,v.y))
    if front=='-Y':o.rotation_euler=(Matrix.Rotation(yaw+PI/2,3,'Z')@Matrix.Rotation(-pit,3,'X')@Matrix.Rotation(roll,3,'Y')).to_euler()
    elif front=='-X':o.rotation_euler=(Matrix.Rotation(yaw+PI,3,'Z')@Matrix.Rotation(pit,3,'Y')@Matrix.Rotation(roll,3,'X')).to_euler()
    else:o.rotation_euler=(Matrix.Rotation(yaw,3,'Z')@Matrix.Rotation(-pit,3,'Y')@Matrix.Rotation(roll,3,'X')).to_euler()
class Act:
    """one animal on one path, alive between b0 and b1"""
    def __init__(s,cr,fn,b0,b1,front='+X',roll=0.,scale=1.,fixed=None,speed=1.):s.c,s.fn,s.b0,s.b1,s.front,s.roll,s.scale,s.fixed,s.speed=cr,fn,b0,b1,front,roll,scale,fixed,speed;cr.g['ph']=random.random()*6
    def pose(s,b):
        on=s.b0<=b<=s.b1
        for o in [s.c.g]+list(s.c.g.children_recursive):o.hide_render=not on
        if not on:return
        p=Vector(s.fn(b));q=Vector(s.fn(b+.05));s.c.g.location=p;s.c.g.scale=(s.scale,)*3
        if s.fixed:s.c.g.rotation_euler=[math.radians(a) for a in s.fixed(b)]
        else:face(s.c.g,q-p,s.front,s.roll)
        s.c.anim(b*A.SPB*s.speed)
def light_sea():
    world('#a8dbee',.60);area('key',(-2.2,-3.2,5.2),(0,0,0),2.6,470,'#fff6e2');area('rim',(2.6,2.6,3.2),(0,0,0),2.2,250,'#d6f6ff');area('fill',(3.2,-3,-2.6),(0,0,0),3,80,'#8ad8f2')
    l=bpy.data.lights.new('caus','SPOT');l.energy=2600;l.spot_size=math.radians(74);l.spot_blend=.5;l.shadow_soft_size=.02;l.use_nodes=True;nt=l.node_tree;N=nt.nodes;L=nt.links;em=[n for n in N if n.type=='EMISSION'][0];tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(9,9,0);vo=N.new('ShaderNodeTexVoronoi');vo.voronoi_dimensions='4D';vo.feature='SMOOTH_F1';vo.inputs['Scale'].default_value=1.;vo.inputs['Smoothness'].default_value=.35;rp=N.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.42;rp.color_ramp.elements[0].color=(0,0,0,1);rp.color_ramp.elements[1].position=.95;rp.color_ramp.elements[1].color=(1,1,1,1);L.new(tc.outputs['Normal'],mp.inputs[0]);L.new(mp.outputs[0],vo.inputs['Vector']);L.new(vo.outputs['Distance'],rp.inputs[0]);L.new(rp.outputs[0],em.inputs['Strength']);o=bpy.data.objects.new('caus',l);bpy.context.scene.collection.objects.link(o);o.location=(-.4,-2.0,5.4);o.rotation_euler=(Vector((0,.2,0))-o.location).to_track_quat('-Z','Y').to_euler();return vo.inputs['W']
def passes():
    vl=bpy.context.scene.view_layers[0];vl.use_pass_z=True;vl.use_pass_object_index=True;vl.use_pass_material_index=True;vl.use_pass_normal=True;vl.use_pass_diffuse_color=True;vl.use_pass_emit=True;vl.pass_alpha_threshold=.5
def out_ml(path):
    r=bpy.context.scene.render;i=r.image_settings
    try:i.media_type='MULTI_LAYER_IMAGE'
    except Exception:pass
    i.file_format='OPEN_EXR_MULTILAYER';i.color_depth='16';i.exr_codec='ZIPS';r.filepath=path;bpy.ops.render.render(write_still=True)

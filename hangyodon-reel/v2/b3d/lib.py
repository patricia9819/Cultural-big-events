import bpy,bmesh,math,random,addon_utils,os,warnings
warnings.filterwarnings('ignore')
from mathutils import Vector,Matrix,Euler
R='@ROOT@/v2/';DOC=R+'tex/doc/'
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple((x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in c)+(1.,)
def reset(w=1080,h=1920,spp=64,pct=100,transparent=False):
    _m.clear();bpy.ops.wm.read_factory_settings(use_empty=True);addon_utils.enable('cycles',default_set=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.02
    c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL';c.max_bounces=6;c.diffuse_bounces=3;c.glossy_bounces=3;c.transmission_bounces=6;c.transparent_max_bounces=12;c.sample_clamp_indirect=4;c.caustics_reflective=False;c.caustics_refractive=False;c.blur_glossy=1
    r=s.render;r.resolution_x,r.resolution_y,r.resolution_percentage=w,h,pct;r.film_transparent=transparent;s.view_settings.view_transform='Standard';s.view_settings.look='None';r.use_persistent_data=True;r.fps=60
    s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;return s
_m={}
def mat(name,col='#ffffff',rough=.45,spec=.5,metal=0,coat=0,sheen=0,sss=0,trans=0,ior=1.45,emit=None,es=1,tex=None,bump=None,wood=None,vary=0,alpha=None,tscale=None):
    if name in _m and _m[name].name in bpy.data.materials: return _m[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];I=b.inputs;I['Base Color'].default_value=lin(col) if isinstance(col,str) else col
    I['Roughness'].default_value=rough;I['Specular IOR Level'].default_value=spec;I['Metallic'].default_value=metal;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.12;I['Sheen Weight'].default_value=sheen;I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=(.05,.03,.02);I['Transmission Weight'].default_value=trans;I['IOR'].default_value=ior
    N=nt.nodes;L=nt.links
    if tex:
        t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(tex,check_existing=True);t.interpolation='Cubic';t.extension='CLIP' if alpha else 'REPEAT';L.new(t.outputs['Color'],I['Base Color'])
        if alpha: L.new(t.outputs['Alpha'],I['Alpha'])
        if emit=='tex': L.new(t.outputs['Color'],I['Emission Color']);I['Emission Strength'].default_value=es
    elif emit: I['Emission Color'].default_value=lin(emit);I['Emission Strength'].default_value=es
    if wood or bump or vary:
        co=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');L.new(co.outputs['Object'],mp.inputs['Vector'])
    if wood:
        mp.inputs['Scale'].default_value=wood[2] if len(wood)>2 else (.55,7,7);n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.2;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.62;n.inputs['Distortion'].default_value=.9;L.new(mp.outputs[0],n.inputs['Vector']);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.70;r.color_ramp.elements[0].color=lin(wood[0]);r.color_ramp.elements[1].color=lin(wood[1]);L.new(n.outputs[0],r.inputs[0]);L.new(r.outputs[0],I['Base Color'])
        bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.08;bp.inputs['Distance'].default_value=.01;L.new(n.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],I['Normal'])
    if bump:
        n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=bump[0];n.inputs['Detail'].default_value=3;L.new(mp.outputs[0],n.inputs['Vector']);bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump[1];bp.inputs['Distance'].default_value=bump[2] if len(bump)>2 else .004;L.new(n.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],I['Normal'])
        if vary:
            h=N.new('ShaderNodeHueSaturation');h.inputs['Color'].default_value=I['Base Color'].default_value;mr=N.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=1-vary;mr.inputs['To Max'].default_value=1+vary;L.new(n.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],h.inputs['Value']);L.new(h.outputs[0],I['Base Color'])
    _m[name]=m;return m
def link(me,name,m=None,loc=(0,0,0),rot=(0,0,0),par=None,smooth=35,scale=None):
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot]
    if scale is not None:o.scale=scale if hasattr(scale,'__len__') else(scale,)*3
    if m is not None and hasattr(me,'materials') and len(me.materials)==0:me.materials.append(m)
    if par:o.parent=par
    if smooth and hasattr(me,'shade_smooth') and len(me.polygons):me.shade_smooth();me.set_sharp_from_angle(angle=math.radians(smooth))
    return o
def empty(name,loc=(0,0,0),rot=(0,0,0),par=None,scale=None):
    o=bpy.data.objects.new(name,None);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot]
    if scale:o.scale=(scale,)*3
    if par:o.parent=par
    return o
def rbox(name,size,m,loc=(0,0,0),rot=(0,0,0),b=.02,seg=4,par=None,taper=None):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=size,verts=bm.verts)
    if taper:
        for v in bm.verts:
            if v.co.z>0:v.co.x*=taper[0];v.co.y*=taper[1]
    b=min(b,min(size)*.499);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=b,segments=seg,profile=.5,affect='EDGES',clamp_overlap=True);uv=bm.loops.layers.uv.new()
    for f in bm.faces:
        for l in f.loops:l[uv].uv=(l.vert.co.x/size[0]+.5,l.vert.co.y/size[1]+.5) if abs(f.normal.z)>.5 else (l.vert.co.x/size[0]+.5,l.vert.co.z/size[2]+.5)
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();return link(me,name,m,loc,rot,par,smooth=60)
def lathe(name,prof,m,loc=(0,0,0),rot=(0,0,0),seg=64,par=None,smooth=40,scale=None):
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg;c,s=math.cos(a),math.sin(a);v+=[(r*c,r*s,z) for r,z in prof]
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1):f.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return link(me,name,m,loc,rot,par,smooth,scale)
def cyl(name,r,h,m,loc=(0,0,0),rot=(0,0,0),b=.006,seg=48,par=None,r2=None):
    r2=r if r2 is None else r2;b=min(b,h*.45,max(r,r2)*.45);p=[(0,0),(r-b,0)]+[(r-b+b*math.sin(t),b-b*math.cos(t)) for t in(.4,.8,1.2,1.571)]+[(r2-b+b*math.cos(t),h-b+b*math.sin(t)) for t in(0,.4,.8,1.2,1.571)]+[(0,h)];return lathe(name,p,m,loc,rot,seg,par,50)
def ball(name,r,m,loc=(0,0,0),par=None,scale=None,seg=32,rot=(0,0,0)):
    me=bpy.data.meshes.new(name);bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=r);bm.to_mesh(me);bm.free();return link(me,name,m,loc,rot,par,180,scale)
def tube(name,pts,r,m,loc=(0,0,0),rot=(0,0,0),par=None,cyclic=False,res=10,kind='NURBS',bres=6,taper=None,mesh=True):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=bres;cu.use_fill_caps=True;cu.resolution_u=res;sp=cu.splines.new(kind);sp.points.add(len(pts)-1)
    for i,p in enumerate(pts):sp.points[i].co=(*p,1);sp.points[i].radius=(taper[i] if taper else 1)
    if kind=='NURBS':sp.order_u=min(4,len(pts));sp.use_endpoint_u=not cyclic
    sp.use_cyclic_u=cyclic
    if not mesh:
        return link(cu,name,m,loc,rot,par,0)
    t=bpy.data.objects.new('t',cu);bpy.context.scene.collection.objects.link(t);dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(t.evaluated_get(dg));bpy.data.objects.remove(t);me.materials.clear();return link(me,name,m,loc,rot,par,60)
def sheet(name,w,h,m,loc=(0,0,0),rot=(0,0,0),par=None,curl=lambda u,v:0,nx=16,ny=22,thick=0):
    v=[];uv=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u,t=i/nx,j/ny;v.append(((u-.5)*w,(t-.5)*h,curl(u,t)));uv.append((u,t))
    f=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)];me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);l=me.uv_layers.new()
    for p in me.polygons:
        for li in p.loop_indices:l.data[li].uv=uv[me.loops[li].vertex_index]
    o=link(me,name,m,loc,rot,par,180)
    if thick:s=o.modifiers.new('s','SOLIDIFY');s.thickness=thick;s.offset=-1
    return o
def dup(o,loc,rot=(0,0,0),par=None,scale=None,name=None):
    n=bpy.data.objects.new(name or o.name+'_',o.data);bpy.context.scene.collection.objects.link(n);n.location=loc;n.rotation_euler=[math.radians(a) for a in rot]
    if scale:n.scale=(scale,)*3
    if par:n.parent=par
    return n
def area(name,loc,look,size,power,col='#ffffff',par=None,size_y=None,spread=180):
    l=bpy.data.lights.new(name,'AREA');l.energy=power;l.color=lin(col)[:3];l.size=size;l.spread=math.radians(spread)
    if size_y:l.shape='RECTANGLE';l.size_y=size_y
    o=bpy.data.objects.new(name,l);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False
    if par:o.parent=par
    return o
def point(name,loc,power,col='#ffffff',r=.05,par=None):
    l=bpy.data.lights.new(name,'POINT');l.energy=power;l.color=lin(col)[:3];l.shadow_soft_size=r;o=bpy.data.objects.new(name,l);bpy.context.scene.collection.objects.link(o);o.location=loc
    if par:o.parent=par
    return o
def spot(name,loc,look,power,col='#ffffff',ang=60,blend=.6,r=.1):
    l=bpy.data.lights.new(name,'SPOT');l.energy=power;l.color=lin(col)[:3];l.spot_size=math.radians(ang);l.spot_blend=blend;l.shadow_soft_size=r;o=bpy.data.objects.new(name,l);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def sun(name,direction,strength,col='#ffffff',ang=1.):
    l=bpy.data.lights.new(name,'SUN');l.energy=strength;l.color=lin(col)[:3];l.angle=math.radians(ang);o=bpy.data.objects.new(name,l);bpy.context.scene.collection.objects.link(o);o.rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler();return o
def world(col,strength):
    n=bpy.context.scene.world.node_tree.nodes['Background'];n.inputs[0].default_value=lin(col);n.inputs[1].default_value=strength
F0=1983.   # focal length in px (for a 1080 px wide frame) of the camera that took the desk photo
def camera(loc=(0,-2.483,.983),look=None,f=F0,shift=(0,-80/1920),dof=None,fstop=None,rot=None):
    s=bpy.context.scene;c=bpy.data.cameras.new('cam');o=bpy.data.objects.new('cam',c);s.collection.objects.link(o);s.camera=o;o.location=loc;c.sensor_fit='HORIZONTAL';c.sensor_width=36;c.lens=36*f/1080;c.clip_start=.01;c.clip_end=200
    c.shift_x=shift[0]*1920/1080;c.shift_y=shift[1]*1920/1080
    if rot:o.rotation_euler=[math.radians(a) for a in rot]
    elif look is None:o.rotation_euler=(math.pi/2,0,0)
    else:o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if dof:c.dof.use_dof=True;c.dof.focus_distance=dof;c.dof.aperture_fstop=fstop
    return o
def render(path,fmt='PNG',spp=None,pct=None,border=None):
    s=bpy.context.scene;r=s.render
    if spp:s.cycles.samples=spp
    if pct:r.resolution_percentage=pct
    r.use_border=border is not None;r.use_crop_to_border=border is not None
    if border:r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=border
    i=r.image_settings;i.file_format=fmt;i.color_mode='RGBA' if r.film_transparent else 'RGB'
    if fmt=='OPEN_EXR':i.color_depth='16';i.exr_codec='DWAA'
    if fmt=='PNG':i.color_depth='16' if '/plates/' in path else '8';i.compression=30
    if fmt=='JPEG':i.quality=95
    r.filepath=path;bpy.ops.render.render(write_still=True)

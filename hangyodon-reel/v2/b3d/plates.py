# office stills.  plates.py name pct spp
import sys,os,time;sys.path.insert(0,'@ROOT@/v2/b3d');from office import *
OUT=os.environ.get('POUT',R+'plates/')
def cupproxy(plug=True):
    m=mat('cupm','#a4e0dc',.4,coat=.2);g=empty('cupp');lathe('cp',[(0,.002),(.170,.002),(.184,.03),(.258,.985),(.248,1.046),(0,1.050)],m,(-.006,-.004,0),par=g)
    if plug:cyl('cs',.027,.30,mat('white','#ffffff',.4),(.02,0,1.05),par=g);ball('co',.105,mat('coralp','#ee6a5f',.5),(.03,0,1.33),g)
    for o in g.children:o.visible_camera=False
    return g
CH=[('L',-.64,.13,0,13,3),('R',.66,.13,0,21,8),('L',-.64,.13,1,13,5),('R',.66,.13,1,22,9),('L',-.64,.13,2,12,6),('R',.66,.13,2,21,12)]     # the six drops of S2
def piles(upto=6):
    """paper piles growing chunk by chunk.  returns list of chunk roots and pile heights"""
    top={'L':0.,'R':0.};o=[]
    for i,(sd,x,y,lv,n,seed) in enumerate(CH[:upto]):
        g=stack(loc=(x+(.012 if lv%2 else -.010),y,top[sd]),n=n,seed=seed,rot=(6 if sd=='L' else -7)+(lv*5-4));top[sd]+=g['top']+.004;o.append(g)
    return o,top
def cam(F,Wp,Hp,yh,loc=(0,-2.483,.983),xc=.0,dof=2.45,fs=1.5):
    """F focal px, horizon at pixel row yh, optical axis at column Wp/2-xc"""
    s=bpy.context.scene;s.render.resolution_x,s.render.resolution_y=Wp,Hp;c=camera(loc,f=F*1080/Wp,shift=(0,0),dof=dof,fstop=fs*F/Wp*1080/1983);c.data.shift_y=(yh-Hp/2)/Wp;c.data.shift_x=xc/Wp;return c
MF,MW,MH,MY=2300,1800,3000,1350          # master : focal, size, horizon row
VF,VW,VH,VY,VL=2300,1300,2300,1060,(0,-4.5,1.42)   # wide
KF,KW,KH,KY,KX=3000,1300,2300,490,340    # calendar close-up (axis shifted right)
def master(spp):cam(MF,MW,MH,MY)
def go(name,pct,spp):
    t=time.time();L='sun' if name in('m_sun','m_sunN','m_sunE','k_sun','k_sunM','v_sun') else 'rain';s=reset(1080,1920,spp,pct,False);s.cycles.adaptive_threshold=.012;bd=None
    if name.startswith('m_'):
        if name in('m_rain','m_rainN','m_lm','m_lmN','m_rainNP'):
            build('rain',stacks=False);piles(0 if name=='m_rainNP' else 6);
            if name in('m_rain','m_lm','m_rainNP'):cupproxy()
        if name in('m_sun','m_sunN'):
            build('sun',clock=('09','01') if name=='m_sun' else ('09','00'),stacks=False)
            cupproxy()
        if name=='m_sunE':build('sun',clock=('09','00'),stacks=False,small=False,pcup=True);cupproxy()
        if name=='m_rainE':build('rain',stacks=False,small=False,pcup=True)
        if name in('m_lm','m_lmN'):rbox('lm',(3.4,1.9,.002),mat('lmw','#ffffff',.95,spec=0),(0,-.62,.0125),b=.0005,seg=1)
        cam(MF,MW,MH,MY)
        if name in('m_lm','m_lmN'):bd=(0,0,1,.50)
    if name.startswith('v_'):
        n=int(name[2:]) if name[2:].isdigit() else 0;build(L,stacks=False);o,_=piles(n);cupproxy();cam(VF,VW,VH,VY,VL,0,4.35,1.2)
        if n:bd=(.10,.10,.92,.52)
    if name.startswith('c_'):                       # one falling chunk, alone
        n=int(name[2:]);s.render.film_transparent=True;build('rain',stacks=False);keep=set(bpy.data.objects);o,_=piles(n+1)
        for q in bpy.data.objects:
            if q.type=='MESH':q.hide_render=True
        for q in [o[n]]+list(o[n].children_recursive):q.hide_render=False
        cam(VF,VW,VH,VY,VL,0,4.35,1.2);bd=(.10,.10,.92,.52)
    if name.startswith('k_'):
        build(L,page='cal_sun.png' if name=='k_sun' else 'cal_mon.png',stacks=False);cupproxy();cam(KF,KW,KH,KY,xc=KX,dof=2.78,fs=1.2)
        if name=='k_sunM':bd=(.50,.30,1,.62)
    if name.startswith('w_'):                       # where the window glass shows (everything else is a hold-out)
        s.render.film_transparent=True;g=build('rain',stacks=False);piles(6)
        for q in bpy.data.objects:
            if q.type=='MESH' and q is not g['outside']:q.is_holdout=True
        cam(MF,MW,MH,MY) if name=='w_m' else cam(VF,VW,VH,VY,VL,0,4.35,1.2)
    if name=='flip':return flip(s,pct,spp)
    if name=='clock':return clockshot(s,pct,spp)
    if name.startswith('x_'):                       # coverage of one occluder (soft edge from the lens)
        s.render.film_transparent=True;build('rain',stacks=False);o,_=piles(6);show={'x_mon':('mon','riser','rleg'),'x_cal':('cal',),'x_L':('stack',),'x_R':('stack',)}[name]
        for q in bpy.data.objects:
            if q.type=='MESH':q.hide_render=True
        roots=[q for q in bpy.data.objects if q.name.split('.')[0] in show and (q.name.split('.')[0]!='stack' or (q.location.x<0)==(name=='x_L'))]
        for r_ in roots:
            for q in [r_]+list(r_.children_recursive):q.hide_render=False
        cam(MF,MW,MH,MY)
    for p in(OUT+name+'.png',):
        r=s.render;r.image_settings.color_depth='16';render(p,border=bd);print('P',name,'%.0fs'%(time.time()-t),flush=True)
def flip(s,pct,spp,n=30):
    s.render.film_transparent=True;build('sun',page='cal_mon.png',stacks=False);cam(KF,KW,KH,KY,xc=KX,dof=2.78,fs=1.2)
    for q in bpy.data.objects:
        if q.type=='MESH':q.is_holdout=True
    w=.40;h=w*10/9;R0=empty('cal2',(.61,.34,0),(0,0,-9));t0=math.radians(17);py,pz=-.0225-.5*h*math.sin(t0)*-1,h*.525+.5*h*math.cos(t0)
    m=bpy.data.materials.new('two');m.use_nodes=True;nt=m.node_tree;N=nt.nodes;Lk=nt.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=.8;tx=N.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(DOC+'cal_sun.png');ge=N.new('ShaderNodeNewGeometry');mx=N.new('ShaderNodeMix');mx.data_type='RGBA';Lk.new(ge.outputs['Backfacing'],mx.inputs[0]);Lk.new(tx.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=lin('#fbf8f0');Lk.new(mx.outputs[2],b.inputs['Base Color'])
    pg=sheet('fl',w,h,m,(0,0,0),(0,0,0),R0,nx=2,ny=26)
    for i in ([int(q) for q in os.environ['FL'].split(',')] if 'FL' in os.environ else range(n)):
        u=i/(n-1);ph=math.radians(2+338*(.55*u**1.5+.45*u**2.6));bend=math.radians(-58*math.sin(math.pi*min(1,u*1.1))+30*max(0,u-.62)/.38);co=[None]*len(pg.data.vertices);pts=[];y,z=py,pz;ds=h/26
        for j in range(27):
            pts.append((y,z));a=ph+bend*(j/26);y2,z2=y-math.sin(a)*ds,z-math.cos(a)*ds;fr=lambda q:py-(pz-q)*math.tan(t0)-.0022
            if u<.6 and y2>fr(z2):z2=z-math.cos(t0)*ds;y2=fr(z2)          # it lies on the leaning page until it is lifted off
            y,z=y2,z2
        for q,v in enumerate(pg.data.vertices):pass
        k=0;fl=[]
        for j in range(27):
            for x in(-w/2,0,w/2):yy,zz=pts[26-j];fl+=[x,yy,zz]
        pg.data.vertices.foreach_set('co',fl);pg.data.update();render(OUT+'flip_%02d.png'%i,border=(.45,.25,1,1))
    print('P flip',flush=True)
def hidebind():
    for o in list(bpy.data.objects):
        if o.name.split('.')[0]=='binder' or (o.name.split('.')[0]=='clip' and o.location.x<0):
            for q in [o]+list(o.children_recursive):q.hide_render=True
def clockshot(s,pct,spp):
    """insert : one minute goes by.  cl_0 (09 00), cl_1 (09 01), clf_00.. the flap falling"""
    a=math.radians(17);D_=1.02;P0=Vector((-.60,.24,.105));C0=P0+Vector((math.sin(a)*D_,-math.cos(a)*D_,.10))
    def setup(t):
        reset(1080,1920,spp,pct,False);bpy.context.scene.cycles.adaptive_threshold=.012;build('sun',clock=('09',t),stacks=False);cupproxy();hidebind();c=camera(tuple(C0),f=2050,shift=(0,0),dof=(P0-C0).length-.07,fstop=1.7);c.rotation_euler=(math.pi/2,0,a);c.data.shift_x=.10;c.data.shift_y=(960-1000)/1080-.0;return c
    for n,t in(('cl_0','00'),('cl_1','01')):
        if not os.path.exists(OUT+n+'.png'):setup(t);render(OUT+n+'.png');print('P',n,flush=True)
    import numpy as np
    A_,B_=[bpy.data.images.load(DOC+'clk%s.png'%q) for q in('00','01')];w,h=A_.size;pa,pb=[np.array(i.pixels[:]).reshape(h,w,4) for i in(A_,B_)];m=pa.copy();m[h//2:]=pb[h//2:];im=bpy.data.images.new('mix',w,h);im.pixels=m.ravel().tolist();im.filepath_raw=DOC+'clkmix.png';im.file_format='PNG';im.save()
    setup('mix');ck=[o for o in bpy.data.objects if o.name=='clock'][0];hg=empty('hg',(.090,-.0965,.137),(0,0,0),ck);W_,H_=.165,.070
    def half(name,tex,v0,v1,z0,z1,y):
        me=bpy.data.meshes.new(name);me.from_pydata([(-W_/2,y,z0),(W_/2,y,z0),(W_/2,y,z1),(-W_/2,y,z1)],[],[(0,1,2,3)]);l=me.uv_layers.new()
        for i,u in enumerate(((0,v0),(1,v0),(1,v1),(0,v1))):l.data[i].uv=u
        return link(me,name,mat('hf'+name,tex=DOC+tex,rough=.5),par=hg,smooth=0)
    f_=half('fa','clk00.png',.5,1,0,H_,-.001);b_=half('fb','clk01.png',.5,0,0,H_,.001)
    for i in range(9):
        u=(i+1)/9;hg.rotation_euler=(math.radians(178*u**1.7),0,0);render(OUT+'clf_%02d.png'%i,border=(.0,.28,1,.72))
    print('P clf',flush=True)
if __name__=='__main__':
    for n in sys.argv[1].split(','):
        if not os.path.exists(OUT+n+'.png'):go(n,int(sys.argv[2]),int(sys.argv[3]))

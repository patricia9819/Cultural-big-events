# the same stationery, awake: original sea animals made of office things.  every maker returns an object with .g (root) and .anim(t seconds)
from supplies import *
S,C,PI=math.sin,math.cos,math.pi
class Cr:
    def __init__(s,g,fn):s.g=g;s.fn=fn
    def anim(s,t):s.fn(t)
def shade_in(m):return m
def fin(name,pts,m,par,loc=(0,0,0),rot=(0,0,0),th=.012):
    """little felt fin from an outline (x,z)"""
    n=len(pts);me=bpy.data.meshes.new(name);me.from_pydata([(x,0,z) for x,z in pts],[],[tuple(range(n))]);o=link(me,name,m,loc,rot,par,40);s=o.modifiers.new('s','SOLIDIFY');s.thickness=th;s.offset=0;b=o.modifiers.new('b','BEVEL');b.width=th*.45;b.segments=2;return o
def note_fish(c='sun',s=1.):
    g=empty('nfish',scale=s);m=mat('stk_'+c,P.get(c,c),.75,sss=.0);W=[]
    for k in(-1,1):
        h=empty('wing',(0,0,0),par=g);me=bpy.data.meshes.new('nf');nx=8;v=[];f=[]
        for i in range(nx+1):
            u=i/nx
            for j in range(9):
                w=j/8;x=(w-.5)*.30;top=min(.15,.15*(1+0*w));y=k*u*.16*(1-.35*abs(w-.5)*0);v.append((x+ -.02*u,y,.012*u*u))
        for i in range(nx):
            for j in range(8):q=i*9+j;f.append((q,q+1,q+10,q+9))
        me.from_pydata(v,[],f);o=link(me,'nw',m,par=h,smooth=180);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.006;W.append((h,k))
    tl=empty('tail',(-.15,0,0),par=g);fin('nt',[(0,0),(-.11,.07),(-.09,0),(-.11,-.07)],m,tl,rot=(90,0,0),th=.006)
    for k in(-1,1):
        e=ball('ne',.020,mat('eyew','#fffaf2',.25,coat=.4),(.115,k*.032,.012),g);ball('np',.0115,mat('eyeb','#33323d',.2,coat=.5),(.121,k*.040,.022),g)
    def an(t,ph=0):
        a=38+30*S(t*13+g.get('ph',0))
        for h,k in W:h.rotation_euler=(math.radians(k*a),0,0)
        tl.rotation_euler=(0,0,math.radians(22*S(t*13+1+g.get('ph',0))))
    return Cr(g,an)
def ray(c='white'):
    g=empty('ray');m=pl(c,.32,.3);b=mouse(g,(0,0,0),c=c,cable=False);wings=[]
    for k in(-1,1):
        me=bpy.data.meshes.new('rw');nx,ny=12,14;v=[];f=[]
        for i in range(nx+1):
            u=i/nx
            for j in range(ny+1):
                w=j/ny;y0=.13-.02*u;y1=-.13+.03*u;ch=(1-u**2.2);yc=-.02-.05*u;L=.26*(1-u)**.62;v.append((k*(.055+u*.31),yc+(w-.5)*L*1.05,.03))
        for i in range(nx):
            for j in range(ny):q=i*(ny+1)+j;f.append((q,q+1,q+ny+2,q+ny+1))
        me.from_pydata(v,[],f);o=link(me,'rw',mat('raywing','#ffd9cf',.6,sheen=.3),par=g,smooth=180);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.014;so.offset=0;sb=o.modifiers.new('sb','SUBSURF');sb.levels=sb.render_levels=1;base=[tuple(q) for q in v];wings.append((o,k,base))
    cu=bpy.data.curves.new('rc','CURVE');cu.dimensions='3D';cu.bevel_depth=.0085;cu.bevel_resolution=4;cu.resolution_u=6;sp=cu.splines.new('NURBS');N=12;sp.points.add(N-1);sp.order_u=4;sp.use_endpoint_u=True;to=link(cu,'rtail',m,par=g,smooth=0);pg=rbox('usb',(.045,.075,.018),steel(),(0,0,0),b=.004,par=g)
    for k in(-1,1):ball('re',.024,mat('eyew','#fffaf2',.25,coat=.4),(k*.052,-.118,.062),g);ball('rp',.0135,mat('eyeb','#33323d',.2,coat=.5),(k*.055,-.134,.071),g)
    def an(t):
        for o,k,base in wings:
            co=[]
            for x,y,z in base:u=(abs(x)-.055)/.31;co+= [x*(1-.06*u*u),y,z+ .16*u**1.5*S(t*5.2-u*1.5-y*4)]
            o.data.vertices.foreach_set('co',co);o.data.update()
        for i in range(N):
            u=i/(N-1);p=(.075*u*S(t*5.2-u*6),.16+u*.62,.03+.05*u*S(t*4-u*5));sp.points[i].co=(*p,1);sp.points[i].radius=1
        pg.location=(p[0],p[1]+.03,p[2])
    g['front']='-Y';return Cr(g,an)
def pencil_fish(c='sun'):
    g=empty('pfish');h=empty('ph',(-.24,0,0),(0,90,0),g);pencil(h,(0,0,0),(0,0,12),c,.50);mf=mat('stk_coral',P['coral'],.75);tl=empty('ptail',(-.33,0,0),par=g);fin('pt',[(0,0),(-.09,.075),(-.065,0),(-.09,-.075)],mf,tl,th=.008);f1=empty('pf',(-.02,0,.012),par=g);fin('pd',[(-.07,0),(.05,0),(-.05,.075)],mf,f1,th=.008)
    for k in(-1,1):ball('pe',.0165,mat('eyew','#fffaf2',.25,coat=.4),(.115,k*.017,.008),g);ball('pp',.0092,mat('eyeb','#33323d',.2,coat=.5),(.121,k*.026,.011),g)
    def an(t):tl.rotation_euler=(0,0,math.radians(34*S(t*16+g.get('ph',0))))
    return Cr(g,an)
def shark(c='coral'):
    """stapler shark : bites by closing the stapler.  faces +X"""
    g=empty('shark');b=stapler(g,(0,0,0),c=c,open_=0);h=[o for o in b.children if o.name.startswith('st_hinge')][0];m=pl(c);fin('sd',[(-.10,0),(.07,0),(-.09,.115)],m,h,(.13,0,.088),th=.022);fin('sd2',[(-.05,0),(.05,0),(-.055,.10)],m,b,(-.02,.055,.03),(100,0,0),.018);fin('sd3',[(-.05,0),(.05,0),(-.055,.10)],m,b,(-.02,-.055,.03),(-100,0,0),.018);tl=empty('st',(-.215,0,.05),par=g);fin('stf',[(0,.02),(0,-.02),(-.13,-.085),(-.085,0),(-.15,.13)],m,tl,th=.020)
    for i in range(7):
        for k in(-1,1):lathe('tooth',[(0,0),(.0085,0),(0,-.024)],pl('cream',.4,.2),(.10+i*.046,k*.034,-.002),par=h,seg=12)
    for k in(-1,1):ball('se',.034,mat('eyew','#fffaf2',.25,coat=.4),(.31,k*.044,.086),h);ball('sp',.0185,mat('eyeb','#33323d',.2,coat=.5),(.331,k*.060,.092),h)
    g['bite']=0.
    def an(t):
        o=g.get('open',18+14*S(t*7));h.rotation_euler=(0,math.radians(-o),0);tl.rotation_euler=(0,0,math.radians(26*S(t*9)))
    return Cr(g,an)
def turtle():
    g=empty('turtle');b=binder(g,(0,0,0),(0,0,0),'mint',1.15,0);hs=[o for o in b.children if o.name.startswith('bd_h')]
    for k in(-1,1):ball('te',.021,mat('eyew','#fffaf2',.25,coat=.4),(k*.024,-.100,.066),g);ball('tp',.0115,mat('eyeb','#33323d',.2,coat=.5),(k*.026,-.117,.070),g)
    def an(t):
        for k,o in zip((-1,1),hs):o.rotation_euler=(0,math.radians(k*(74+30*S(t*6))),0)
    g['front']='-Y';return Cr(g,an)
def snip(c='coral'):
    """scissor fish : the two finger rings are its goggles.  swims towards -Y local (rings first)"""
    g=empty('snip');b=scissors(g,(0,0,0),(0,0,0),c,12);hv=[o for o in b.children if o.name.startswith('sc_half')]
    for h in hv:
        k=h['half'];ball('sne',.043,mat('eyew','#fffaf2',.25,coat=.4),(-k*.055,-.150,0),h,scale=(1,1.28,.8));ball('snp',.022,mat('eyeb','#33323d',.2,coat=.5),(-k*.050,-.158,.024),h,scale=(1,1.2,.8))
    def an(t):
        for h in hv:h.rotation_euler=(0,0,math.radians(h['half']*(13+11*S(t*9+g.get('ph',0)))))
    g['front']='-Y';return Cr(g,an)
def seahorse(c='sun',s=1.6):
    g=empty('horse',scale=s);b=clip(g,(0,0,0),(90,0,0),c,1.,.0062);f=fin('hf',[(0,-.02),(.045,.0),(.0,.03)],mat('stk_pink',P['pink'],.75),g,(.036,0,.0),th=.006)
    ball('he',.0155,mat('eyew','#fffaf2',.25,coat=.4),(-.012,-.012,.048),g);ball('hp',.0088,mat('eyeb','#33323d',.2,coat=.5),(-.016,-.024,.049),g)
    def an(t):b.rotation_euler=(math.radians(90),math.radians(9*S(t*3.4+g.get('ph',0))),0);f.rotation_euler=(0,0,math.radians(40*S(t*22)))
    return Cr(g,an)
def jelly(k=1,s=1.):
    """half-shredded document"""
    g=empty('jelly',scale=s);m=mat(f'doc{k}',tex=DOC+f'doc{k}.png',rough=.8);n=16;st=[];dome=sheet('jd',.66,.52,m,(0,0,0),(0,0,0),g,nx=24,ny=18);db=[tuple(v.co) for v in dome.data.vertices];cm=mat('paperw','#fbf8f0',.85)
    for i in range(n):
        o=sheet('js',.026,.62,cm if i%3 else m,(0,0,0),(0,0,0),g,nx=1,ny=22);st.append(o)
    for q in(-1,1):ball('je',.042,mat('eyew','#fffaf2',.25,coat=.4),(q*.075,-.215,.105),g);ball('jp',.022,mat('eyeb','#33323d',.2,coat=.5),(q*.078,-.252,.108),g)
    def an(t):
        ph=g.get('ph',0);pu=.5+.5*S(t*3.6+ph);co=[]
        for x,y,z in db:
            r=math.hypot(x/.33,y/.26);co+=[x*(.92-.14*pu*min(1,r)),y*(.92-.14*pu*min(1,r)),.20-.17*r**2*(.8+.45*pu)]
        dome.data.vertices.foreach_set('co',co);dome.data.update()
        for i,o in enumerate(st):
            a=2*PI*i/n;R0=(.29-.05*pu);x0,y0=R0*C(a)*1.0,R0*.78*S(a);co=[]
            for j in range(23):
                u=j/22;w=.045*u+.09*u*u;px=x0*(1-.35*u*pu)+w*S(t*3.6-u*4.5+i*.8+ph);py=y0*(1-.35*u*pu)+w*.7*C(t*3.1-u*4.2+i*1.3);pz=.02-.03*pu-u*(.56+.12*(1-pu))
                for q in(-1,1):co+=[px+q*.013*C(u*2.2+i),py+q*.013*S(u*2.2+i),pz]
            o.data.vertices.foreach_set('co',co);o.data.update()
    return Cr(g,an)
def kbwhale(s=1.):
    """keyboard whale : its keys ripple.  faces -X"""
    g=empty('kwhale',scale=s);body=lathe('kwb',[(0,-1.05),(.10,-1.03),(.24,-.93),(.33,-.74),(.375,-.45),(.37,-.10),(.31,.32),(.20,.72),(.10,1.02),(.05,1.16),(0,1.19)],pl('blue',.45,.2),(0,0,0),(0,90,0),par=g,scale=(1,1,1));bl=lathe('kwl',[(0,-1.06),(.11,-1.035),(.245,-.93),(.337,-.74),(.382,-.45),(.377,-.10),(.316,.32),(.18,.70)],pl('cream',.55,.05),(0,0,-.018),(0,90,0),par=g);bl.scale=(.96,1.0,1);tl=empty('kt',(1.12,0,0),par=g);sh=pl('blue',.45,.2)
    for k in(-1,1):fin('kf',[(0,-.03),(0,.03),(.16,.30*1),(.30,.36),(.24,.18),(.20,.0)],sh,tl,(0,0,0),(-90 if k<0 else 90,0,0),.045)
    fl=[]
    for k in(-1,1):h=empty('kp',(-.42,k*.33,-.12),par=g);fin('kpf',[(-.12,0),(.10,0),(.22,.34),(.10,.36)],sh,h,(0,0,0),(k*-118,0,0),.04);fl.append((h,k))
    ks=[];r=random.Random(3)
    for j in range(5):
        for i in range(12):
            x=-.74+i*.094;yy=(j-2)*.092;R=.37-.10*max(0,(x+.1)/.5)**1.6-(.05 if x<-.65 else 0)
            if abs(yy)>R*.80:continue
            z=math.sqrt(max(0,R*R-yy*yy));a=math.degrees(math.asin(yy/R));c=r.choice(['white']*8+['pink','sun','mint','coral']);o=rbox('kk',(.078,.078,.060),pl(c,.5,.1),(x,yy,z),(-a,0,0),b=.016,seg=3,par=g,taper=(.86,.86));ks.append((o,x,yy,z))
    for k in(-1,1):ball('ke',.052,mat('eyew','#fffaf2',.25,coat=.4),(-.83,k*.235,.035),g);ball('kp_',.028,mat('eyeb','#33323d',.2,coat=.5),(-.862,k*.270,.038),g)
    tube('ksm',[(-1.03,-.11,-.06),(-.98,-.20,-.075),(-.86,-.30,-.075),(-.70,-.352,-.05)],.0075,pl('ink'),par=g);tube('ksm2',[(-1.03,.11,-.06),(-.98,.20,-.075),(-.86,.30,-.075),(-.70,.352,-.05)],.0075,pl('ink'),par=g)
    def an(t):
        tl.rotation_euler=(0,math.radians(24*S(t*2.6)),0)
        for h,k in fl:h.rotation_euler=(math.radians(k*16*S(t*2.6+1)),0,0)
        for o,x,y,z in ks:q=max(0,S(t*6-x*7+y*3));o.location=(x,y*(1+0*q),z+.034*q**3)
    return Cr(g,an)
def lampskin():
    """enamel that lets a little of the bulb through : warm near the mouth, plain paint at the neck"""
    m=mat('lampskin',P['sun'],.36,coat=.35);nt=m.node_tree;N,Lk=nt.nodes,nt.links;b=N['Principled BSDF'];co=N.new('ShaderNodeTexCoord');sx=N.new('ShaderNodeSeparateXYZ');mr=N.new('ShaderNodeMapRange');ml=N.new('ShaderNodeMath');ml.operation='MULTIPLY';ml.name='on';ml.inputs[1].default_value=.0
    mr.inputs['From Min'].default_value=.10;mr.inputs['From Max'].default_value=-.40;mr.inputs['To Min'].default_value=.10;mr.inputs['To Max'].default_value=1.;Lk.new(co.outputs['Object'],sx.inputs[0]);Lk.new(sx.outputs['Z'],mr.inputs[0]);Lk.new(mr.outputs[0],ml.inputs[0]);Lk.new(ml.outputs[0],b.inputs['Emission Strength']);b.inputs['Emission Color'].default_value=lin('#ff9f1e');return m
def angler(lit=30):
    """desk lamp anglerfish.  faces +X; lamp head hangs in front"""
    g=empty('angler');m=mat('lampbody',P['sun'],.38,coat=.3,emit='#ff9a1c',es=.13);sk=lampskin();dk=mat('lampdk','#e8842a',.42,coat=.3);hd=empty('ah',(0,0,0),(0,-100,0),g);prof=[(.0,.075),(.055,.062),(.085,.030),(.11,-.03),(.15,-.12),(.255,-.275),(.262,-.302),(.254,-.302),(.244,-.276),(.142,-.12),(.10,-.03),(.045,.010)]
    pr=[(r*1.35,z*1.35) for r,z in prof];lathe('as',pr,sk,par=hd,seg=96);lathe('ai',[(.33,-.37),(.195,-.165),(.135,-.045),(0,-.02)],mat('lampin','#fffaf0',.6),par=hd);n=14
    lathe('arim',[(.349+.017*C(q),-.404+.017*S(q)) for q in[2*PI*j/10 for j in range(11)]],dk,par=hd,seg=96)
    for i in range(n):a=2*PI*i/n;lathe('at',[(0,0),(.020,0),(0,-.075)],pl('cream',.4,.2),(.335*C(a),.335*S(a),-.395),par=hd,seg=12)
    b=ball('ab',.085,mat('bulbL','#fff3d8',.3,emit='#ffdf9a',es=lit),(0,0,-.19),hd,scale=(1,1,1.2))
    def rad(z):
        for (r0,z0),(r1,z1) in zip(pr[1:6],pr[2:7]):
            if z0>=z>=z1:return r0+(r1-r0)*(z0-z)/(z0-z1)
        return pr[6][0]
    # freckles on its forehead, gills on both cheeks, an enamel ring round the neck       (in the lamp, +x is up on the screen side)
    rr=random.Random(4)
    for z,a,q in((-.10,.25,.021),(-.145,-.42,.026),(-.20,.10,.030),(-.235,.62,.020),(-.265,-.22,.024),(-.30,.36,.033),(-.325,-.66,.024),(-.345,-.02,.022),(-.215,-.80,.018),(-.16,.78,.018)):ball('afr',q,dk,((rad(z)+.001)*C(a),(rad(z)+.001)*S(a),z),hd,scale=(.30,1,1),rot=(0,-34,math.degrees(a)))
    for k in(-1,1):
        for j,z in enumerate((-.115,-.165,-.215)):tube('agl',[((rad(z+w_)+.004)*C(q),(rad(z+w_)+.004)*S(q),z+w_) for q,w_ in[(k*1.57+(-.34+.68*u/6)*(1-.12*j),.022*math.cos((-1+2*u/6)*1.5)) for u in range(7)]],.0068,pl('ink'),par=hd)
    lathe('ang',[(.150+.010*C(q),-.045+.010*S(q)) for q in[2*PI*j/8 for j in range(9)]],dk,par=hd)
    eyw=mat('eyewA','#fffaf2',.25,coat=.4,emit='#cfe0ff',es=.10)
    for k in(-1,1):
        cyl('ast',.018,.20,m,(.20,k*.13,.22),(0,14,0),par=g,b=.004,seg=16);ball('ae',.095,eyw,(.25,k*.135,.44),g);ball('ap',.050,mat('eyeb','#33323d',.2,coat=.5),(.318,k*.118,.452),g);ball('agl_',.012,mat('glint','#ffffff',.3,emit='#ffffff',es=1.6),(.361,k*.118+.014,.474),g)
        lathe('alid',[(.1035*S(q),.1035*C(q)) for q in[1.36*j/12 for j in range(13)]]+[(.0985*S(q),.0985*C(q)) for q in[1.36*j/12 for j in range(12,-1,-1)]],m,(.25,k*.135,.44),(k*13,-26,0),par=g)           # heavy lids : it is monday down here too
    fs=[]
    for k in(-1,1):h=empty('aph',(-.02,k*.13,-.02),(0,0,0),g);fin('apf',[(.04,.02),(-.07,.135),(-.21,.165),(-.17,.075),(-.245,.030),(-.17,-.020),(-.19,-.095),(-.06,-.055)],m,h,(0,0,0),(k*62,0,0),th=.018);fs.append((h,k))
    seg=[];p=g;L=.34
    for i in range(3):
        j=empty('aj%d'%i,(-.13,0,0) if i==0 else(-L,0,0),(0,0,0),p);ball('an',.040,pl('ink'),(0,0,0),j)
        for k in(-1,1):cyl('aa',.014,L,m,(0,k*.026,0),(0,-90,0),par=j,b=.003,seg=20)
        seg.append(j);p=j
    tl=empty('atl',(-L,0,0),par=p);cyl('abase',.20,.05,m,(-.04,0,0),(0,-90,0),b=.02,par=tl);fin('afd',[(-.13,0),(.10,0),(.03,.07),(.02,.13),(-.05,.10),(-.08,.18),(-.13,.12),(-.20,.19)],m,g,(-.06,0,.13),th=.022)
    def an(t):
        for i,j in enumerate(seg):j.rotation_euler=(0,math.radians(10*S(t*2.4-i*.8)),math.radians(17*S(t*3.0-i*.9)))
        for h,k in fs:h.rotation_euler=(math.radians(k*24*S(t*4.2)),0,math.radians(k*(10+12*S(t*4.2+1))))
        tl.rotation_euler=(0,0,math.radians(20*S(t*3-2.7)))
    return Cr(g,an)
def bubbles(n,seed,box,zspeed=1.,r=(.012,.05)):
    """rising bubbles as thin glass shells (instanced)"""
    rr=random.Random(seed);m=mat('bubble','#e9fbff',.03,spec=.6,trans=1,ior=1.03,coat=1);m2=bpy.data.materials.get('bub2')
    b0=ball('bub',1,bubmat(),(0,0,-99));O=[]
    for i in range(n):o=dup(b0,(0,0,-99));o['p']=(rr.uniform(*box[0]),rr.uniform(*box[1]),rr.random(),r[0]+(r[1]-r[0])*rr.random()**2.4,rr.random()*6.28);O.append(o)
    z0,z1=box[2]
    def an(t):
        for o in O:
            x,y,u,q,ph=o['p'];z=(u*(z1-z0)+t*zspeed*(.75+q*9))%(z1-z0)+z0;o.location=(x+.05*S(t*3+ph),y,z);w=.09*S(t*9+ph);o.scale=(q*(1+w),q*(1+w),q*(1-w))
    return Cr(b0,an)
def bubmat():
    if 'bubm' in bpy.data.materials:return bpy.data.materials['bubm']
    m=bpy.data.materials.new('bubm');m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;N.clear();o=N.new('ShaderNodeOutputMaterial');mx=N.new('ShaderNodeMixShader');tr=N.new('ShaderNodeBsdfTransparent');gl=N.new('ShaderNodeEmission');gl.inputs[0].default_value=(.92,.99,1,1);gl.inputs[1].default_value=1.0;lw=N.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.32;rm=N.new('ShaderNodeValToRGB');e=rm.color_ramp.elements;e[0].position=.30;e[0].color=(.05,.05,.05,1);e[1].position=.93;e[1].color=(.9,.9,.9,1);L.new(lw.outputs['Facing'],rm.inputs[0]);g2=N.new('ShaderNodeBsdfGlossy');g2.inputs['Roughness'].default_value=.08;ad=N.new('ShaderNodeAddShader');L.new(gl.outputs[0],ad.inputs[0]);L.new(g2.outputs[0],ad.inputs[1]);L.new(rm.outputs[0],mx.inputs[0]);L.new(tr.outputs[0],mx.inputs[1]);L.new(ad.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],o.inputs[0]);return m

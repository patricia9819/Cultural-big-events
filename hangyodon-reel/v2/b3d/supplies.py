# original stationery designs.  each returns an empty holding the parts; the same objects are the sea animals later on
from lib import *
P=dict(coral='#ee6a5f',mint='#8fd6cd',blue='#6fa9d8',cream='#fff4e6',sun='#ffc650',pink='#f9b3ab',navy='#3d4a73',ink='#39424f',white='#f8f6f2',steel='#c9d2da')
def pl(c,rough=.38,coat=.25): return mat('pl_'+c,P.get(c,c),rough,coat=coat)
def steel(): return mat('steel',P['steel'],.28,metal=1)
def eyes(par,d,r,loc,face='-Y',white=True,pr=.52):
    """bead eyes for the sea version : hidden in the office"""
    o=[]
    for s in(-1,1):
        e=ball('eye',r,mat('eyew','#fffaf2',.25,coat=.4),(loc[0]+s*d,loc[1],loc[2]),par);e['eye']=1;o.append(e);dv={'-Y':(s*r*.10,-r*.62,0),'+X':(r*.62,0,0),'X':(r*.62,s*r*.0,0)}[face]
        p=ball('pup',r*pr,mat('eyeb','#33323d',.2,coat=.5),(loc[0]+s*d+dv[0],loc[1]+dv[1],loc[2]+dv[2]),par);p['eye']=1;o.append(p)
    return o
def stapler(par=None,loc=(0,0,0),rot=(0,0,0),c='coral',open_=8):
    g=empty('stapler',loc,rot,par);L=.46
    rbox('st_base',(L,.105,.030),pl('ink',.5,.1),(0,0,.015),b=.014,par=g);rbox('st_pad',(.07,.07,.012),steel(),(L/2-.055,0,.034),b=.004,par=g);h=empty('st_hinge',(-L/2+.045,0,.058),(0,-open_,0),g);g['hinge']=1
    rbox('st_mag',(L*.93,.055,.036),steel(),(L*.93/2-.035,0,.012),b=.006,par=h);bd=rbox('st_top',(L*.98,.098,.070),pl(c),(L*.98/2-.045,0,.062),b=.034,seg=6,par=h);rbox('st_grip',(.15,.099,.010),pl('cream',.6,0),(L*.62,0,.096),b=.004,par=h)
    cyl('st_pin',.022,.118,steel(),(0,.059,.016),(90,0,0),par=h);return g
def tapedisp(par=None,loc=(0,0,0),rot=(0,0,0),c='mint'):
    g=empty('tape',loc,rot,par);rbox('tp_base',(.40,.17,.075),pl(c),(0,0,.038),b=.034,seg=6,par=g)
    for s in(-1,1):rbox('tp_side',(.20,.026,.15),pl(c),(-.055,s*.068,.11),b=.012,par=g,taper=(.62,1))
    t=lathe('tp_roll',[(.062,-.044),(.118,-.044),(.118,.044),(.062,.044),(.062,-.044)],mat('tapey','#ffdf9a',.22,coat=.6),(-.055,0,.165),(90,0,0),par=g);lathe('tp_core',[(.040,-.052),(.064,-.052),(.064,.052),(.040,.052),(.040,-.052)],pl('cream',.6,0),(-.055,0,.165),(90,0,0),par=g)
    rbox('tp_arm',(.10,.09,.050),pl(c),(.155,0,.085),(0,-14,0),b=.018,par=g);n=12
    for i in range(n):rbox('tp_tooth',(.010,.0068,.016),steel(),(.207,-.040+i*.0073,.117),(0,12,45),b=.001,seg=1,par=g)
    sheet('tp_tongue',.13,.082,mat('tapes','#ffe6ad',.2,coat=.5,trans=.2),(.150,0,.142),(0,-6,0),g,lambda u,v:.028*(1-u)**2,8,2,.002);return g
def mouse(par=None,loc=(0,0,0),rot=(0,0,0),c='white',cable=True):
    g=empty('mouse',loc,rot,par);me=bpy.data.meshes.new('mouse');bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=28,radius=1)
    for v in bm.verts:
        x,y,z=v.co;zz=z if z>0 else z*.28;v.co=(x*.105*(1-.10*y),y*.168,zz*.078*(1-.22*y))
    bm.to_mesh(me);bm.free();link(me,'ms_body',pl(c,.32,.3),(0,0,.022),(0,0,0),g,180)
    tube('ms_seam',[(0,.150,.055),(0,.10,.076),(0,.04,.0895),(0,-.005,.096)],.0022,pl('ink'),par=g);lathe('ms_wheel',[(.0,-.011),(.019,-.011),(.022,-.006),(.022,.006),(.019,.011),(0,.011)],pl('coral'),(0,.085,.082),(0,90,0),par=g,seg=32)
    if cable:tube('ms_cable',[(0,.165,.03),(.0,.24,.03),(.05,.36,.012),(.16,.44,.012),(.20,.56,.012),(.12,.70,.012),(.16,.90,.012)],.0085,pl(c,.5),par=g)
    return g
def pencil(par=None,loc=(0,0,0),rot=(0,0,0),c='sun',L=.52):
    g=empty('pencil',loc,rot,par);r=.0185;lathe('pc_body',[(0,0),(r,0),(r,L-.10)],mat('pcl_'+c,P.get(c,c),.35,coat=.35),(0,0,0),par=g,seg=6,smooth=20);lathe('pc_wood',[(r,L-.10),(.0068,L-.022)],mat('pcw','#f3d3a6',.7),(0,0,0),par=g,seg=24);lathe('pc_tip',[(.0068,L-.022),(.0012,L),(0,L)],mat('pct','#3b3a44',.4),(0,0,0),par=g,seg=20)
    lathe('pc_fer',[(r*1.06,-.045),(r*1.10,-.036),(r*1.06,-.028),(r*1.10,-.018),(r*1.06,-.008),(r*1.06,.004)],steel(),par=g,seg=28);lathe('pc_rub',[(0,-.088),(r*.7,-.086),(r,-.074),(r,-.044)],mat('pcr','#f59b94',.7),par=g,seg=28);return g
def clip(par=None,loc=(0,0,0),rot=(0,0,0),c='coral',s=1.,r=.0052):
    g=empty('clip',loc,rot,par,s);W,H=.036,.150;p=[]
    def arc(cx,cy,rad,a0,a1,n=9):
        for i in range(n+1):a=math.radians(a0+(a1-a0)*i/n);p.append((cx+rad*math.cos(a),cy+rad*math.sin(a),0))
    p.append((-W,-.028,0));arc(0,H/2-W,W,180,0);arc(.0055,-H/2+W*.86,W*.86-.0055,0,-180);arc(-.004+.0,H/2-W*1.62,W*.70,180,0);p.append((W*.70-.004,-.034,0));tube('clipw',p,r,mat('clip_'+c,P.get(c,c),.25,metal=.35,coat=.5),par=g,kind='POLY',bres=5);return g
def binder(par=None,loc=(0,0,0),rot=(0,0,0),c='ink',s=1.,op=0):
    g=empty('binder',loc,rot,par,s);w=.16;m=pl(c,.3,.4);pts=[(-.052,0),(-.060,.010),(-.012,.092),(.012,.092),(.060,.010),(.052,0),(.046,.006),(.006,.080),(-.006,.080),(-.046,.006)]
    me=bpy.data.meshes.new('bd');v=[(x,y*w,z) for y in(-.5,.5) for x,z in pts];n=len(pts);f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))];me.from_pydata(v,[],f);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();link(me,'bd_body',m,par=g,smooth=30)
    for sgn in(-1,1):
        h=empty('bd_h',(sgn*.056,0,.004),(0,sgn*(-28+op),0),g);tube('bd_wire',[(0,-.030,0),(0,-.030,.060),(0,-.040,.105),(0,-.022,.150),(0,0,.156),(0,.022,.150),(0,.040,.105),(0,.030,.060),(0,.030,0)],.0052,steel(),par=h,kind='POLY',bres=4)
    return g
def scissors(par=None,loc=(0,0,0),rot=(0,0,0),c='coral',op=14,s=1.):
    g=empty('scissors',loc,rot,par,s)
    for k in(-1,1):
        h=empty('sc_half',(0,0,k*.0045),(0,0,k*op),g);h['half']=k;me=bpy.data.meshes.new('bl');v=[(k*-.002,-.02),(k*.026,-.03),(k*.024,.10),(k*.004,.265),(k*-.004,.262),(k*-.006,.05)];n=len(v);t=.0045;me.from_pydata([(x,y,z) for z in(-t,t) for x,y in v],[],[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();link(me,'sc_blade',steel(),par=h,smooth=20)
        tube('sc_neck',[(k*.012,.015,0),(-k*.004,-.05,0),(-k*.022,-.095,0)],.0165,pl(c),par=h);tube('sc_ring',[(-k*.055+.046*math.cos(a*math.pi/6),-.150+.062*math.sin(a*math.pi/6),0) for a in range(12)],.0165,pl(c),par=h,cyclic=True)
    cyl('sc_pin',.014,.024,steel(),(0,0,-.012),par=g);return g
def lamp(par=None,loc=(0,0,0),rot=(0,0,0),c='sun',lit=0,a1=28,a2=-62,a3=-10,L1=.72,L2=.66):
    g=empty('lamp',loc,rot,par);cyl('lp_base',.17,.035,pl(c),(0,0,0),b=.014,par=g);cyl('lp_stub',.03,.06,steel(),(0,0,.03),par=g);j=empty('lp_j1',(0,0,.09),(0,a1,0),g)
    ball('lp_n1',.034,pl('ink'),(0,0,0),j)
    for s in(-1,1):cyl('lp_a1',.0105,L1,pl(c),(0,s*.020,0),par=j,b=.003,seg=20)
    k=empty('lp_j2',(0,0,L1),(0,a2,0),j);ball('lp_n2',.034,pl('ink'),(0,0,0),k)
    for s in(-1,1):cyl('lp_a2',.0105,L2,pl(c),(0,s*.020,0),par=k,b=.003,seg=20)
    h=empty('lp_head',(0,0,L2),(0,a3,0),k);ball('lp_n3',.030,pl('ink'),(0,0,0),h)
    prof=[(.045,.010),(.075,.0),(.090,-.03),(.120,-.10),(.205,-.235),(.212,-.262),(.206,-.262),(.198,-.236),(.113,-.10),(.080,-.03),(.045,-.010)]
    hd=empty('lp_tilt',(0,0,0),(0,0,0),h);lathe('lp_shade',prof,pl(c),par=hd);lathe('lp_in',[(.196,-.240),(.112,-.102),(.078,-.032),(0,-.022)],mat('lampin','#fffaf0',.6),par=hd);ball('lp_bulb',.062,mat('bulb%d'%(lit>0),'#fff3d8',.3,emit='#ffe2a6',es=lit) if lit else mat('bulb0','#fbf6ea',.25,coat=.5),(0,0,-.135),hd,scale=(1,1,1.2));return g
def pencup(par=None,loc=(0,0,0),c='blue'):
    g=empty('cup',loc,(0,0,0),par);lathe('pcup',[(0,0),(.095,0),(.104,.008),(.112,.27),(.110,.278),(.104,.27),(.096,.014),(0,.012)],pl(c),par=g);r=random.Random(4)
    for i,cc in enumerate(['sun','coral','mint','cream','pink']):
        a=i*1.25+.4;pencil(g,(.035*math.cos(a),.035*math.sin(a),.09+.02*r.random()),(-14*math.sin(a),14*math.cos(a),r.random()*60),cc,.46+.05*r.random())
    rbox('ruler',(.050,.007,.56),mat('ruler','#ffe9b8',.35,coat=.4),(-.03,.045,.33),(5,-8,12),b=.003,par=g);sc=scissors(g,(.028,-.022,.40),(-92,4,26),'coral',4);return g
def plant(par=None,loc=(0,0,0),droop=1.,c='#6fb38c',seed=2):
    g=empty('plant',loc,(0,0,0),par);lathe('pot',[(0,0),(.085,0),(.092,.006),(.118,.15),(.126,.155),(.126,.185),(.116,.188),(.108,.17),(0,.165)],mat('pot','#f3a08f',.75,bump=(60,.15)),par=g);lathe('soil',[(0,.172),(.112,.166)],mat('soil','#5b4a45',.95,bump=(90,.6)),par=g);r=random.Random(seed);m=mat('leaf',c,.5,sss=.15,coat=.15)
    for i in range(11):
        a=i*2.4;L=.26+.16*r.random();el=1.25-.75*droop*(.45+.5*r.random());n=9;v=[];x=0;z=.17;t=el
        for k in range(n):
            u=k/(n-1);w=.036*math.sin(math.pi*min(1,u*1.05+.02))**.7+.003;v.append((x,z,w));x+=math.cos(t)*L/n;z+=math.sin(t)*L/n;t-=droop*.36+.05
        me=bpy.data.meshes.new('leaf');vs=[];ca,sa=math.cos(a),math.sin(a)
        for (x,z,w) in v:
            for s,dz in((-1,.010),(0,-.004),(1,.010)):vs.append((x*ca-s*w*sa,x*sa+s*w*ca,z+dz))
        me.from_pydata(vs,[],[(k*3+j,k*3+j+1,k*3+j+4,k*3+j+3) for k in range(n-1) for j in range(2)]);o=link(me,'leaf',m,par=g,smooth=180);sb=o.modifiers.new('s','SUBSURF');sb.levels=sb.render_levels=2;so=o.modifiers.new('t','SOLIDIFY');so.thickness=.004
    return g
def speaker(par=None,loc=(0,0,0),rot=(0,0,0),s=1.):
    g=empty('speaker',loc,rot,par,s);lathe('sp_body',[(0,-.20),(.16,-.19),(.25,-.10),(.275,0),(.265,.035),(.245,.045)],pl('ink',.35,.3),par=g);lathe('sp_ring',[(.262,.030),(.262,.050),(.250,.060),(.182,.060),(.172,.048),(.172,.02)],mat('silver','#d9dee3',.32,metal=.85),par=g);lathe('sp_cone',[(.176,.040),(.160,.052),(.146,.036),(.060,-.045),(0,-.045)],pl('ink',.6,0),par=g);ball('sp_dome',.062,mat('gold','#f3c98b',.3,metal=.6),(0,0,-.030),g,scale=(1,1,.55));return g
def calendar(par=None,loc=(0,0,0),rot=(0,0,0),page='cal_mon.png',w=.46):
    g=empty('cal',loc,rot,par);h=w*10/9;t=17;rbox('cal_b1',(w*1.06,h*1.10,.010),mat('board','#e9d3b6',.7),(0,0,h*.53),(90-t,0,0),b=.004,par=g);rbox('cal_b2',(w*1.06,h*1.10,.010),mat('board','#e9d3b6',.7),(0,.30*h,h*.53),(90+t,0,0),b=.004,par=g)
    for i in range(7):sheet('cal_p%d'%i,w,h,mat('paperw','#fbf8f0',.85),(0,-.008-.0017*i,h*.525),(90-t,0,(i%3-1)*.25),g,nx=2,ny=2)
    pg=sheet('cal_page',w,h,mat('pg_'+page,tex=DOC+page,rough=.8),(0,-.0225,h*.525),(90-t,0,0),g);n=13
    for i in range(n):
        x=(i-(n-1)/2)*w*.92/(n-1);tube('ring',[(x,.150*h*math.cos(a)*.27+.150*h-.008,h*1.045+.030*math.sin(a)) for a in[q*math.pi/5 for q in range(10)]],.0052,mat('ringm','#59626e',.3,metal=.8),par=g,cyclic=True,bres=3,res=4)
    return g
def flipclock(par=None,loc=(0,0,0),rot=(0,0,0),t=('09','00'),s=1.):
    g=empty('clock',loc,rot,par,s);rbox('ck_body',(.44,.17,.235),pl('mint'),(0,0,.135),b=.055,seg=7,par=g);rbox('ck_in',(.375,.02,.170),pl('ink',.4),(0,-.080,.137),b=.012,par=g)
    for i,q in enumerate(t):
        c=rbox('ck_card%d'%i,(.165,.012,.140),mat('ck_'+q,tex=DOC+f'clk{q}.png',rough=.5),((-1,1)[i]*.090,-.0895,.137),b=.006,par=g)
    for s_ in(-1,1):cyl('ck_foot',.022,.03,pl('ink'),(s_*.13,0,0),par=g)
    return g
def keyboard(par=None,loc=(0,0,0),rot=(0,0,0)):
    g=empty('kbd',loc,rot,par);rbox('kb_base',(1.02,.36,.030),pl('white'),(0,0,.018),b=.014,par=g);k0=None;r=random.Random(1);cols=['white']*9+['pink','mint','sun']
    ks={}
    for j in range(5):
        x=-.48;row=[1]*14 if j else [1.5,1.25,1.25,6.2,1.25,1.25,1.5]
        for i,w in enumerate(row):
            c='coral' if(j==4 and i==0) else 'mint' if(j==0 and i==3) else 'cream' if(i in(0,13)) else 'white';ww=w*.0686-.008;key=(round(ww,4),c)
            if key not in ks:ks[key]=rbox('key',(ww,.056,.030),pl(c,.55,.05),(0,0,-9),b=.010,seg=3,par=g,taper=(.9,.86))
            dup(ks[key],(x+ww/2,-.130+j*.065,.044),(6,0,0),g);x+=w*.0686
    return g
def stack(par=None,loc=(0,0,0),n=30,seed=0,w=.42,h=.594,t=.006,jit=.02,ja=5,folders=True,rot=0):
    g=empty('stack',loc,(0,0,rot),par);r=random.Random(seed);z=0;pm=mat('paperw','#fbf8f0',.85);cl=[mat('fold_'+c,P[c],.55,coat=.1) for c in('coral','mint','blue','sun','pink')];base=None;fb={}
    for i in range(n):
        if folders and r.random()<.16:
            c=r.randrange(5);tt=.010
            if c not in fb:fb[c]=rbox('folder',(w*1.05,h*1.03,tt),cl[c],(0,0,-9),b=.004,seg=2,par=g)
            dup(fb[c],(r.gauss(0,jit),r.gauss(0,jit),z+tt/2),(0,0,r.gauss(0,ja)),g);z+=tt
        else:
            tt=t*r.choice([1,1,2,3])
            if tt not in fb:
                fb[tt]=rbox('ream',(w,h,tt),pm,(0,0,-9),b=.0012,seg=1,par=g)
            dup(fb[tt],(r.gauss(0,jit),r.gauss(0,jit),z+tt/2),(0,0,r.gauss(0,ja)),g);z+=tt+.0006
    k=r.randrange(8);sheet('stop',w,h,mat(f'doc{k}',tex=DOC+f'doc{k}.png',rough=.8),(0,0,z+.002),(0,0,r.gauss(0,ja)),g,lambda u,v:.010*max(0,u-.6)**2*6,10,10);g['top']=z;return g

# usage: leap_render.py outdir pct spp k0 k1 step     frame k -> global beat 92 + k/14 : the desk animals jump with them, slow motion
import sys,os;sys.path.insert(0,'@ROOT@/v2/b3d');from dive import *;from leap_time import tau
out,pct,spp,k0,k1,st=sys.argv[1],*map(int,sys.argv[2:7]);s=reset(1080,1920,spp,pct,True);world('#bfe4f7',.75);sun('sun',(.55,.75,-.75),3.6,'#fff0d0',.6);area('key',(-3.4,-3.4,3.8),(0,0,.4),3,190,'#fff4e0');area('bounce',(0,-2.5,-3.2),(0,0,.4),3.4,70,'#7fd6ea')
random.seed(5);L=[];cs=['sun','pink','mint','coral','cream','sun','pink'];g=2.35
def leap(c,x0,x1,y,t0,T,zt,front='+X',scale=1.,roll=0.,z0=-1.25,sp=1.):
    """ballistic arc : leaves the water at t0, comes back at t0+T, highest point zt"""
    def fn(t):u=(t-t0)/T;return (x0+(x1-x0)*u,y,z0+(zt-z0)*4*u*(1-u))
    c.g['ph']=random.random()*6;L.append((c,fn,t0,T,front,scale,roll,sp))
leap(kbwhale(1.0),-2.1,2.3,2.9,.10,1.75,1.78,'-X',1.45,.10)
leap(ray(),1.7,-1.5,1.7,.18,1.45,2.05,'-Y',1.25,-.25)
for i in range(5):leap(pencil_fish(['sun','coral','mint','pink','cream'][i]),1.35-.06*i,-1.15+.10*i,.9+.16*i,.16+.085*i,1.18,1.02+.10*(i%3),scale=1.0)
for i in range(9):sd=-1 if i%2 else 1;leap(note_fish(cs[i%7]),sd*(.30+.05*i),sd*(.86+.10*(i%4)),.15+.28*(i%4)-.5*(i%3==0),.10+.05*(i%5),1.15+.10*(i%3),1.12+.20*(i%5),scale=1.15)
leap(turtle(),-.35,-1.05,-.35,.12,1.25,.62,scale=1.25);leap(snip('coral'),.42,.92,-.2,.10,1.3,1.75,scale=1.1);leap(jelly(3,.62),-.75,-.82,.7,.16,1.45,1.48,scale=1.)
camera((0,-4.0,.28),f=1983,shift=(0,(1250-960)/1080));passes();os.makedirs(out,exist_ok=True)
for k in ([int(q) for q in os.environ['KS'].split(',')] if 'KS' in os.environ else range(k0,k1,st)):
    f='%s/%04d.exr'%(out,k)
    if os.path.exists(f):continue
    b=92+k/14;t=tau(b);T0=time.time()
    for c,fn,t0,T,fr,sc_,ro,sp in L:
        on=t0<=t<=t0+T
        for o in [c.g]+list(c.g.children_recursive):o.hide_render=not on
        if not on:continue
        p,q=Vector(fn(t)),Vector(fn(t+.02));c.g.location=p;c.g.scale=(sc_,)*3
        if c is L[-3][0]:c.g.rotation_euler=[math.radians(a) for a in(55,0,20+160*(t-t0))]
        elif c is L[-2][0]:c.g.rotation_euler=[math.radians(a) for a in(90,120*(t-t0)-40,0)]
        elif c is L[-1][0]:c.g.rotation_euler=[math.radians(a) for a in(0,14*S(t*4),40*t)]
        else:face(c.g,q-p,fr,ro)
        c.anim(t*1.15+c.g['ph'])
    out_ml(f+'.tmp.exr');os.replace(f+'.tmp.exr',f);print('F',k,'%.2f %.1fs'%(b,time.time()-T0),flush=True)

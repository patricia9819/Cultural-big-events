from supplies import *
import numpy as np
def build(light='rain',page='cal_mon.png',clock=('09','00'),lamp_on=0,stacks=True,seed=0,pg=True,small=True,pcup=True):
    """the desk.  cup stands at the origin.  light: rain | sun | none"""
    g={};wall=mat('wall','#f7d3c3',.9,bump=(38,.05));wood=mat('wood',rough=.42,coat=.12,wood=('#e2b98c','#f0d2a8'));white=mat('frame','#f7f4ee',.45,coat=.1)
    rbox('desk',(9,3.6,.14),wood,(0,-.25,-.07),b=.03)
    matm=mat('mat','#3f4c78',.82,bump=(420,.35,.002),vary=.05);rbox('mat',(2.5,1.62,.016),matm,(0,-.42,.002),b=.008,seg=3);st=mat('stitch','#8f93c9',.6)
    hx_,hy=1.225,.785
    n=150
    for i in range(n):
        for sy in(-1,1):
            if i==0 and sy==-1:g['st']=cyl('stc',.0062,.024,st,(0,0,-9),(90,0,0),b=.002,seg=10)
            dup(g['st'],(-hx_+2*hx_*i/(n-1),-.42+sy*hy-.012,.011),(90,0,24))
    for i in range(96):
        for sx in(-1,1):dup(g['st'],(sx*hx_,-.42-hy+2*hy*i/95,.011),(90,0,66))
    # partition with a rail, little pinned things
    fab=mat('fabric','#e9b9a6',.95,bump=(520,.5,.003),vary=.06);rbox('part',(7,.09,1.02),fab,(0,1.36,.51),b=.02);rbox('rail',(7,.12,.05),white,(0,1.36,1.035),b=.018)
    for x in(-1.9,1.9):rbox('post',(.07,.13,1.06),white,(x,1.352,.53),b=.02)
    pin=lambda x,z,c:(lathe('pin',[(0,0),(.012,0),(.010,.02),(.020,.028),(.020,.036),(0,.038)],pl(c),(x,1.312,z),(90,0,0),seg=20))
    for x,z,w,h,k,rz in((-.42,.62,.20,.28,1,3),(.30,.74,.21,.29,3,-4),(1.06,.58,.24,.17,None,2),(-1.3,.6,.2,.28,5,-3),(1.5,.66,.2,.28,6,3)):
        m_=mat(f'doc{k}',tex=DOC+f'doc{k}.png',rough=.8) if k is not None else mat('card','#fdeecb',.8);sheet('note',w,h,m_,(x,1.309,z),(90,0,rz),curl=lambda u,v:.022*(1-v)**2);pin(x,z+h*.43,('coral','sun','mint','blue','coral')[int(abs(x*10))%5])
    # wall and window
    ww,z0,z1=1.92,1.26,3.75;y=2.05
    rbox('w_l',(3,.16,5),wall,(-ww-1.5,y,2),b=.01);rbox('w_r',(3,.16,5),wall,(ww+1.5,y,2),b=.01);rbox('w_b',(2*ww+.1,.16,1.4),wall,(0,y,z0-.7),b=.01);rbox('w_t',(2*ww+.1,.16,1.2),wall,(0,y,z1+.6),b=.01);rbox('sill',(2*ww+.22,.34,.06),white,(0,y-.13,z0-.01),b=.02)
    for x in(-ww+.03,-.64,.64,ww-.03):rbox('mull',(.075,.10,z1-z0),white,(x,y,(z0+z1)/2),b=.015)
    for z in(z0+.05,z1-.03,2.56):rbox('mulh',(2*ww,.095,.075),white,(0,y,z),b=.015)
    if light!='none':
        w=sheet('outside',2*ww*1.12,2*ww*1.12*.75,mat('out',tex=DOC+('win_rain.png' if light=='rain' else 'win_sun.png'),emit='tex',es=.92 if light=='rain' else 1.25,rough=1,spec=0,col='#000000'),(0,y+.10,2.55),(90,0,0),nx=1,ny=1);nt=w.data.materials[0].node_tree;b=nt.nodes['Principled BSDF'];[nt.links.remove(l) for l in list(b.inputs['Base Color'].links)];b.inputs['Base Color'].default_value=(0,0,0,1);w.visible_diffuse=False;w.visible_shadow=False;g['outside']=w
    bl=mat('blind','#fbf7ef',.6,trans=.0);sl=None
    for i in range(17):
        z=3.70-i*.068
        if sl is None:sl=rbox('slat',(2*ww-.1,.085,.006),bl,(0,1.90,z),(28,0,0),b=.002,seg=2)
        else:dup(sl,(0,1.90,z),(28,0,0))
    rbox('blbar',(2*ww-.1,.06,.035),bl,(0,1.90,3.70-17*.068),b=.012)
    for x in(-1.2,0,1.2):cyl('bcord',.004,1.2,bl,(x,1.855,2.55),b=.001,seg=8)
    cyl('bpull',.004,1.0,bl,(1.62,1.86,1.62),b=.001,seg=8);lathe('bknob',[(0,0),(.022,.01),(.010,.075),(0,.08)],white,(1.62,1.86,1.55),seg=20)
    # monitor on a riser
    rbox('riser',(1.42,.46,.030),wood,(-1.22,.62,.165),b=.010)
    for x in(-1.88,-.56):rbox('rleg',(.03,.42,.15),white,(x,.62,.075),b=.008)
    M=empty('mon',(-1.13,.72,.18),(0,0,9));cyl('mfoot',.24,.022,pl('white'),(0,.03,0),par=M);rbox('mneck',(.10,.05,.34),pl('white'),(0,.06,.17),b=.02,par=M);rbox('mbody',(1.30,.055,.80),pl('white'),(0,0,.70),(4,0,0),b=.024,par=M);sc=sheet('screen',1.23,.735,mat('scr',tex=DOC+'screen.png',emit='tex',es=.62,rough=.2),(0,-.031,.702),(94-0,0,0),M,nx=1,ny=1);g['screen']=sc
    for x,z,c,rz in((.515,.405,'sun',4),(.40,.385,'pink',-5),(-.50,.39,'mint',3)):sheet('sticky',.115,.115,mat('stk_'+c,P[c],.8),(x,-.040,z),(84,0,rz),M,lambda u,v:.030*(1-v)**2,6,6)
    calendar(loc=(.61,.34,0),rot=(0,0,-9),page=page,w=.40) if pg else None
    flipclock(loc=(-.60,.24,0),rot=(0,0,17),t=clock,s=.72);speaker(loc=(1.17,.62,.255),rot=(82,0,-14),s=.95);rbox('spf',(.20,.24,.03),pl('ink'),(1.17,.68,.015),b=.012)
    lamp(loc=(1.62,.55,0),rot=(0,0,180+14),lit=lamp_on,a1=6,a2=68,a3=52,L1=1.18,L2=.86);(pencup(loc=(1.02,.10,0)) if pcup else None);plant(loc=(1.62,.0,0),droop=.95 if light=='rain' else .35)
    if small:
      stapler(loc=(.92,-.36,.01),rot=(0,0,152),open_=7);tapedisp(loc=(-1.02,-.02,.01),rot=(0,0,12));mouse(loc=(.98,-.86,.010),rot=(0,0,8))
    keyboard(loc=(-1.12,-.78,.008),rot=(0,0,7))
    if small:clip(loc=(.50,-.52,.017),rot=(0,0,40));clip(loc=(.60,-.44,.017),rot=(0,0,-30),c='blue');clip(loc=(-.47,-.36,.017),rot=(0,0,75),c='sun');binder(loc=(-.55,-.16,.010),rot=(0,0,28),c='ink',s=.8);pencil(loc=(.44,-.86,.027),rot=(90,0,72));
    tube('cable',[(2.2,.2,.01),(1.6,-.2,.01),(1.35,-.55,.01),(1.55,-.95,.01),(2.1,-1.0,.01),(2.8,-.8,.01)],.013,pl('white'))
    if stacks:g['sL']=stack(loc=(-1.42,.12,0),n=18,seed=3,rot=9);g['sR']=stack(loc=(2.0,.62,0),n=36,seed=8,rot=-6)
    if light=='rain':
        world('#93a0b0',.50);area('win',(0,1.84,2.4),(0,-.6,.4),3.4,46,'#cfdcec',size_y=1.5);area('key',(-3.2,-2.6,3.3),(0,0,.3),2.6,78,'#dfe7f1');area('top',(.5,-1,4.2),(0,0,0),3.5,24,'#d6e0ee')
    if light=='sun':
        world('#cfe6f5',.62);sun('sun',(.50,-.80,-.60),5.2,'#ffe0b0',1.6);area('win',(0,1.84,2.4),(0,-.6,.4),3.4,50,'#e2f2ff',size_y=1.5);area('key',(-3.0,-2.8,3.2),(0,0,.4),3,95,'#fff3e0')
    return g

import sys,time;sys.path.insert(0,'@ROOT@/v2/b3d');from creatures import *
s=reset(1600,1000,20);world('#8fd4ea',.9);rbox('bg',(14,.1,9),mat('bgw','#4fb7d6',1),(0,3,0),b=.01)
L=[(note_fish('sun'),(-1.75,0,1.0),(0,0,-20)),(note_fish('pink'),(-1.35,0,.85),(0,0,-30)),(ray(),(-.65,0,.95),(35,0,15)),(pencil_fish(),(.25,0,1.05),(0,0,-15)),(pencil_fish('mint'),(.40,0,.80),(0,0,-15)),(shark(),(1.25,0,.85),(0,0,-28)),(turtle(),(-1.7,0,.2),(30,0,30)),(snip(),(-1.05,0,.15),(70,0,20)),(seahorse(),(-.45,0,.15),(0,0,0)),(seahorse('coral'),(-.2,0,.1),(0,0,180)),(jelly(),(.35,0,.05),(0,0,0)),(kbwhale(.62),(1.45,0,-.05),(14,0,22)),(angler(6),(-1.0,0,-.75),(0,0,-35))]
for c,l,r in L:c.g.location=l;c.g.rotation_euler=[math.radians(a) for a in r];c.anim(.37)
bubbles(40,1,((-2,2),(-.3,1),(-1.4,1.5))).anim(.5)
area('k',(-3,-4,4.5),(0,0,0),3,420,'#fff6e8');area('f',(4,-3,-2),(0,0,.3),3,90,'#9fe4ff')
camera((0,-6.2,.35),(0,0,.05),f=2350,shift=(0,0));render(sys.argv[1],pct=80)

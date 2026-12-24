import sys;sys.path.insert(0,'@ROOT@/v2/b3d')
from supplies import *;import time
t=time.time();s=reset(1600,1000,24);world('#dfeaf2',.55)
rbox('floor',(12,12,.1),mat('fl','#f7d9cc',.8),(0,0,-.05),b=.01)
stapler(loc=(-1.5,-.6,0),rot=(0,0,-25),open_=14);tapedisp(loc=(-.85,-.55,0),rot=(0,0,-20));mouse(loc=(-.25,-.7,0),rot=(0,0,150));clip(loc=(.25,-.85,.006),rot=(0,0,30));clip(loc=(.42,-.75,.006),rot=(0,0,-20),c='blue');binder(loc=(.72,-.72,0),rot=(0,0,35));scissors(loc=(1.25,-.62,.02),rot=(0,0,40));pencil(loc=(1.55,-.9,.02),rot=(90,0,60))
pencup(loc=(-1.55,.45,0));plant(loc=(-1.05,.5,0),droop=.55);lamp(loc=(-.35,.55,0),lit=0,rot=(0,0,-20));calendar(loc=(.45,.35,0),rot=(0,0,-8));flipclock(loc=(1.05,.25,0),rot=(0,0,-14));speaker(loc=(1.65,.55,.27),rot=(80,0,-20));keyboard(loc=(0,-1.25,0));stack(loc=(2.2,.1,0),n=28,rot=12);stack(loc=(-2.2,0,0),n=16,seed=5,rot=-10)
area('k',(-3,-3,4.5),(0,0,0),2.5,260,'#fff3e2');area('f',(4,-2,3),(0,0,.3),3,60,'#dfeaff')
camera((0,-4.6,2.7),(0,-.05,.28),f=1500,shift=(0,0));render(sys.argv[1],pct=80);print('t',time.time()-t)

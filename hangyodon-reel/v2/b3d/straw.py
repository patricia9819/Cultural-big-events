import sys;sys.path.insert(0,'@ROOT@/v2/b3d');from supplies import *
s=reset(140,420,64,100,True);world('#ffffff',.55);area('k',(-2,-3,3),(0,0,0),2,170,'#fff8ee');area('r',(2.5,1,1),(0,0,0),1.5,45,'#e8fbff')
sm=mat('strawm','#f6f1f2',.25,coat=.4,sss=.2);lathe('straw',[(.0215,0),(.0275,0),(.0275,.262),(.0255,.268),(.0215,.265),(.0215,0)],sm);lathe('sr',[(.028,0),(.037,.001),(.037,.020),(.028,.021)],mat('hatc','#e0645b',.45))
camera((0,-2.483,.983-.62),(0,0,.12),f=2483*1080/140);render(R+'tex/straw_raw.png')

import sys;sys.path.insert(0,'@ROOT@/v2/b3d')
from plates import *
reset(100,100,1);o,t=piles(6);print('TOP',t,[round(q['top'],3) for q in o])

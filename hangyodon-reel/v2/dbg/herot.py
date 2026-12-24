import sys;sys.path.insert(0,'@ROOT@/v2/py')
import cup_sprite as cs,plush_sprite as ps,cv2,numpy as np
T='@ROOT@/v2/tex/'
def w(n,i):cv2.imwrite(T+n,(np.dstack([i[...,2::-1],i[...,3]])*255+.5).clip(0,255).astype(np.uint8))
i,_=cs.sprite(14,(.0,-.3),1.2);w('t_cup.png',i);w('t_pl.png',ps.sprite('pf',(.3,-.2),42,-10,pad=0));print(i.shape)

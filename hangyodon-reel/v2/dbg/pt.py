import sys;sys.path.insert(0,'@ROOT@/v2/py');from plt import *
k=.25;o=[]
i=plate('dbg/pl/m_rain.png');v=MASTER.scaled(k);c=np.zeros(i.shape[:2]+(4,),np.float32);cup_at(c,v);j=i*(1-c[...,3:])+c[...,:3];c2=np.zeros_like(c);plush_at(c2,v,.66,.05,.74,'pf',(-.8,.2),20,10);j=gray(j)*(1-c2[...,3:])+c2[...,:3];o.append(j)
i=plate('dbg/pl/v_6.png');bg=np.zeros((575,325,3),np.float32)+.5;h,w=i.shape[:2];y0=575-int(.10*575)-h;x0=int(.10*325);bg[y0:y0+h,x0:x0+w]=i[...,:3];v=WIDE.scaled(k);c=np.zeros(bg.shape[:2]+(4,),np.float32);cup_at(c,v);o.append(gray(bg*(1-c[...,3:])+c[...,:3]))
i=plate('dbg/pl/k_sun.png');v=CAL.scaled(k);c=np.zeros(i.shape[:2]+(4,),np.float32);cup_at(c,v,-6,(.8,.3));o.append(i*(1-c[...,3:])+c[...,:3])
H_=max(q.shape[0] for q in o);show('dbg/pt.jpg',np.hstack([np.vstack([q,np.zeros((H_-q.shape[0],q.shape[1],3),np.float32)]) for q in o]))

# camera / shape of the photographed cup, in photo units (1500 x 2000), measured from the photo itself
import numpy as np
k=1.288;D=2483.;YH=697.                       # camera distance and horizon height in photo units
_p=np.load('@ROOT@/v2/tex/prof.npz')
l=lambda y:np.polyval(_p['pl'],np.clip(y,776,1690)-1200);rr=lambda y:np.polyval(_p['pr'],np.clip(y,776,1690)-1200)
ctr=lambda y:(l(y)+rr(y))/2
def rad(y):
    y=np.asarray(y,float);r=(rr(y)-l(y))/2/1.006-1.
    return r
def proj(th,y,r=None,c=None):
    """angle (rad, 0 = towards camera), height y on the axis plane -> photo x,y"""
    r=rad(y) if r is None else r;c=ctr(y) if c is None else c
    M=1/(1-(r/D)*np.cos(th));return c+r*np.sin(th)*M,YH+(np.asarray(y)-YH)*M

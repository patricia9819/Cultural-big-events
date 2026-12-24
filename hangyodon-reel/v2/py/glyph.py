# lettering cut from the user's own sample picture (outlines in glyph/glyphs.json, 1000-unit em, centre origin)
import json,cv2,numpy as np
from svgpathtools import parse_path
R='@ROOT@/v2/glyph/glyphs.json';G=json.load(open(R));_c={}
def outline(ch,n=10):
    if ch in _c: return _c[ch]
    o=[]
    for sub in parse_path(G[ch]).continuous_subpaths():
        p=[]
        for s in sub: k=1 if s.__class__.__name__=='Line' else n; p+= [s.point(i/k) for i in range(k)]
        o.append(np.array([[z.real,z.imag] for z in p],np.float32))
    _c[ch]=o;return o
def mask(ch,size,pad=.08,ss=4):
    """float mask, square of size*(1+2pad)"""
    n=int(size*(1+2*pad));m=np.zeros((n*ss,n*ss),np.uint8);cv2.fillPoly(m,[np.round((c*size/1000+n/2)*ss*16).astype(np.int32) for c in outline(ch)],255,cv2.LINE_AA,4);return cv2.resize(m,(n,n),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def word(img,t,cx,cy,size,col,adv=1.0):
    """draw t centred at cx,cy on float RGB img"""
    for i,ch in enumerate(t):
        m=mask(ch,size);n=m.shape[0];x=int(round(cx+(i-(len(t)-1)/2)*size*adv-n/2));y=int(round(cy-n/2));y0,x0=max(0,y),max(0,x);y1,x1=min(img.shape[0],y+n),min(img.shape[1],x+n)
        if y1<=y0 or x1<=x0: continue
        a=m[y0-y:y1-y,x0-x:x1-x,None];img[y0:y1,x0:x1]=img[y0:y1,x0:x1]*(1-a)+np.array(col,np.float32)*a
    return img

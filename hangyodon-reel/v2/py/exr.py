import OpenEXR,numpy as np
def read(p):
    """{'Combined':HxWx4,'Depth':HxW,...}"""
    f=OpenEXR.File(p,separate_channels=True);d={}
    for q in f.parts:
        for k,v in q.channels.items():
            a=k.split('.');d.setdefault(a[-2],{})[a[-1]]=np.asarray(v.pixels,np.float32)
    o={}
    for n,c in d.items():
        ks=[x for x in('R','G','B','A','X','Y','Z') if x in c] if len(c)>1 else list(c);o[n]=np.dstack([c[x] for x in ks]) if len(ks)>1 else c[ks[0]]
    return o

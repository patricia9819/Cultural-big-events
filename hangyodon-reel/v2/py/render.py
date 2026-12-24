# usage: render.py module f0:f1[,f0:f1..] nproc      writes v2/out/%04d.jpg by global video frame, skips what is there
import sys,os,importlib;sys.path.insert(0,'@ROOT@/v2/py')
OUT='@ROOT@/v2/out/'
def one(a):
    mod,f=a;p=OUT+'%04d.jpg'%f
    if os.path.exists(p):return 0
    import cv2,numpy as np
    m=importlib.import_module(mod);im=m.frame(f);cv2.imwrite(p+'.tmp.jpg',(im[...,2::-1].clip(0,1)*255+.5).astype(np.uint8),[1,97,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]);os.replace(p+'.tmp.jpg',p);return 1
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);fs=[]
    for a in sys.argv[2].split(','):q=[int(x) for x in a.split(':')];fs+=list(range(q[0],q[1],q[2] if len(q)>2 else 1)) if len(q)>1 else q
    from multiprocessing import Pool
    with Pool(int(sys.argv[3]),maxtasksperchild=80) as p:n=sum(p.imap_unordered(one,[(sys.argv[1],f) for f in fs],chunksize=3))
    print('done',sys.argv[1],n,flush=True)

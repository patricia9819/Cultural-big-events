# photosensitivity check (WCAG 2.3.1 style): opposing relative-luminance swings >=10% with darker side <0.8, >3 per second over >25% of the picture
import cv2,numpy as np,sys
c=cv2.VideoCapture(sys.argv[1]);L=[];R=[]
while True:
    ok,f=c.read()
    if not ok:break
    v=cv2.resize(f,(27,48),interpolation=cv2.INTER_AREA).astype(np.float32)/255;v=np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);L.append((v@np.array([.0722,.7152,.2126])).ravel());s=v.sum(2);R.append(((v[...,2]/np.maximum(s,1e-4)>=.8)*np.maximum(0,(v[...,2]-v[...,1]-v[...,0])*320)).ravel())
def count(X,th,dark):
    n,m=X.shape;ev=np.zeros((n,m),np.int8);ext=X[0].copy();d=np.zeros(m,np.int8)
    for i in range(1,n):
        x=X[i];up=(x-ext>=th)&(np.minimum(x,ext)<dark);dn=(ext-x>=th)&(np.minimum(x,ext)<dark)
        ev[i]=((up&(d!=1))|(dn&(d!=-1))).astype(np.int8);d=np.where(up,1,np.where(dn,-1,d));
        ext=np.where(up|dn,x,np.where(d==1,np.maximum(ext,x),np.where(d==-1,np.minimum(ext,x),ext)))
    cs=np.cumsum(ev.astype(np.int32),0);w=60;win=cs.copy();win[w:]-=cs[:-w];return win//2
for nm,X,th,dk in (('luminance',np.array(L),.10,.8),('red',np.array(R),20,1e9)):
    F=count(X,th,dk);area=(F>3).mean(1);bad=np.where(area>.25)[0];runs=np.split(bad,np.where(np.diff(bad)>1)[0]+1) if len(bad) else [];O=int(sys.argv[2]) if len(sys.argv)>2 else 0;print(nm,'worst area with >3 flashes/s: %.0f%% at frame %d'%(area.max()*100,area.argmax()+(int(sys.argv[2]) if len(sys.argv)>2 else 0)),'| failing frames:',[(int(r[0])+O,int(r[-1])+O,'%d%%'%(area[r].max()*100)) for r in runs] or 'none')

"""flashmap.py out f0 f1 [..pairs]  : where in the picture more than 3 light-dark swings per second happen, and one typical cell over time"""
import cv2,numpy as np,sys,os,concurrent.futures as Fu
cv2.setNumThreads(1)
def rd(k):
    p='%s/%04d.jpg'%(sys.argv[1],k)
    if not os.path.exists(p):p='seq/dive/%04d.jpg'%(k-1120)
    v=cv2.resize(cv2.imread(p,cv2.IMREAD_REDUCED_COLOR_4),(27,48),interpolation=cv2.INTER_AREA).astype(np.float32)/255;return np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)@np.array([.0722,.7152,.2126],np.float32)
def count(X,th=.10,dark=.8):
    n=len(X);X=X.reshape(n,-1);ev=np.zeros(X.shape,np.int8);ext=X[0].copy();d=np.zeros(X.shape[1],np.int8)
    for i in range(1,n):
        x=X[i];up=(x-ext>=th)&(np.minimum(x,ext)<dark);dn=(ext-x>=th)&(np.minimum(x,ext)<dark);ev[i]=((up&(d!=1))|(dn&(d!=-1)));d=np.where(up,1,np.where(dn,-1,d));ext=np.where(up|dn,x,np.where(d==1,np.maximum(ext,x),np.where(d==-1,np.minimum(ext,x),ext)))
    c=np.cumsum(ev.astype(np.int32),0);w=c.copy();w[60:]-=c[:-60];return w//2,ev
if __name__=='__main__':
    for a in sys.argv[2:]:
        f0,f1=map(int,a.split(':'));K=list(range(max(0,f0-62),min(3584,f1+2)))
        with Fu.ThreadPoolExecutor(3) as ex:X=np.stack(list(ex.map(rd,K)))
        W,ev=count(X);area=(W>3).mean(1);i=int(area.argmax());m=(W[i]>3).reshape(48,27);print('%s worst %.0f%% at %d'%(a,area.max()*100,K[i]),'mean luminance step events per frame (share of picture):',[(K[j],round(float(ev[j].mean()),2)) for j in range(max(0,i-60),i+1) if ev[j].mean()>.12])
        for r in range(0,48,4):print('   '+''.join('#' if q else '.' for q in m[r]))
        c=int(np.argmax(W[i]));s=X[max(0,i-60):i+1].reshape(-1,27*48)[:,c];print('   cell',divmod(c,27),' '.join('%.2f'%q for q in s[::2]))

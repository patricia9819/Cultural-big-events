"""flash2.py out [refresh]   : broadcast-style flash check.  A flash = at least a quarter of the picture getting lighter together, then darker together (or the other way round), 10 % or more.
   More than 3 of those in one second is what people with photosensitive epilepsy must be protected from."""
import cv2,numpy as np,sys,os,concurrent.futures as Fu
cv2.setNumThreads(1);D=sys.argv[1];C='dbg/lum.npy'
def rd(k):
    p='%s/%04d.jpg'%(D,k)
    if not os.path.exists(p):p='seq/dive/%04d.jpg'%(k-1120)
    v=cv2.resize(cv2.imread(p,cv2.IMREAD_REDUCED_COLOR_8),(27,48),interpolation=cv2.INTER_AREA).astype(np.float32)/255;return (np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)@np.array([.0722,.7152,.2126],np.float32)).ravel()
if os.path.exists(C) and len(sys.argv)<3:X=np.load(C)
else:
    X=np.load(C) if os.path.exists(C) else np.zeros((3584,1296),np.float32);rg=range(3584) if len(sys.argv)<3 or sys.argv[2]=='all' else [k for a in sys.argv[2:] for k in range(*map(int,a.split(':')))]
    with Fu.ThreadPoolExecutor(3) as ex:
        for k,v in zip(rg,ex.map(rd,rg)):X[k]=v
    np.save(C,X)
def events(X,th=.10,dark=.8):
    n,m=X.shape;U=np.zeros((n,m),bool);W=U.copy();ext=X[0].copy();d=np.zeros(m,np.int8)
    for i in range(1,n):
        x=X[i];up=(x-ext>=th)&(np.minimum(x,ext)<dark);dn=(ext-x>=th)&(np.minimum(x,ext)<dark);U[i]=up&(d!=1);W[i]=dn&(d!=-1);d=np.where(up,1,np.where(dn,-1,d));ext=np.where(up|dn,x,np.where(d==1,np.maximum(ext,x),np.where(d==-1,np.minimum(ext,x),ext)))
    return U,W
U,W=events(X);w=5;box=lambda E:np.stack([E[max(0,i-w+1):i+1].any(0).mean() for i in range(len(E))])
au,ad=box(U),box(W);last=0;T=[]
for i in range(len(X)):
    if au[i]>=.25 and au[i]>1.5*ad[i] and last!=1:T.append((i,1));last=1
    elif ad[i]>=.25 and ad[i]>1.5*au[i] and last!=-1:T.append((i,-1));last=-1
t=np.array([a for a,_ in T]);cnt=np.array([((t>k-60)&(t<=k)).sum()//2 for k in range(len(X))])
print('most flashes in one second:',cnt.max(),'at',int(cnt.argmax()));b=np.where(cnt>3)[0];r=np.split(b,np.where(np.diff(b)>1)[0]+1) if len(b) else [];print('over the limit of 3:',[(int(q[0]),int(q[-1]),int(cnt[q].max())) for q in r] or 'none')
print('all transitions:',' '.join('%d%s'%(a,'+' if s>0 else '-') for a,s in T))

# every instrument of the new score : play one note of each sample zone, measure its pitch, compare with the written note
import sys,re;sys.argv=['x'];src=open('@ROOT@/v2/mus/song2.py').read();exec(src[:src.index('# ======================================================================= act one')])
def f0(x,exp):
    """yin : first dip of the normalised difference function"""
    m=x.mean(1) if x.ndim>1 else x;k=int(np.argmax(np.convolve(m**2,np.ones(2400)/2400,'same')));a_=max(0,min(k,len(m)-9000));m=m[a_:a_+9000].astype(float);W_=4500;mx=min(3000,len(m)-W_-1);d=np.array([((m[:W_]-m[t:t+W_])**2).sum() for t in range(mx)]);cm=d.copy();cs=np.cumsum(d[1:]);cm[1:]=d[1:]*np.arange(1,mx)/np.maximum(cs,1e-12);cm[0]=1;lo=int(SR/4500)
    t=lo;th=.18
    while t<mx-1:
        if cm[t]<th:
            while t+1<mx and cm[t+1]<cm[t]:t+=1
            break
        t+=1
    else:t=lo+int(np.argmin(cm[lo:]))
    if 0<t<mx-1:y0,y1,y2=cm[t-1:t+2];t=t+.5*(y0-y2)/(y0-2*y1+y2+1e-12)
    return 1200*np.log2(SR/t/exp)
B={'harp':(harp,48,96),'vsus':(vsus,57,90),'vlas':(vlas,50,76),'vcs':(vcs,38,64),'vcp':(vcp,36,60),'vsp':(vsp,58,96),'vlsp':(vlsp,50,86),'vcsp':(vcsp,37,60),'vtr':(vtr,57,76),'fls':(fls,64,94),'flv':(flv,64,95),'cls':(cls,50,84),'cll':(cll,50,80),'hrs':(hrs,45,74),'hst':(hst,48,74),'tbn':(tbn,37,66),'xyl':(xyl,72,108),'glk':(glk,79,108),'mar':(mar,48,90),'bsn':(bsn,36,62),'tpt':(tpt,60,86),'hrm':(hrm,60,80),'tub':(tub,28,52),'vln':(vln,58,96),'vla':(vla,48,80)}
for k,(i,a,b) in B.items():
    if len(sys.argv)>9:pass
    r=[]
    for q in range(a,b+1,2):
        try:x=i.note(q,.6,1.,.1,0)
        except Exception as e:r.append((q,'ERR',str(e)[:30]));continue
        c=f0(x,440*2**((q-69)/12))
        if abs(c)>35:r.append((q,int(c)))
    print(k,'ok' if not r else r)

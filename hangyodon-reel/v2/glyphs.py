import cv2,numpy as np,json,os
from skimage import measure
# sample pictures of the font : file, black border to ignore, (first row, last row, text)
# for more characters : type them in the same font, add the screenshot here.  A picture that is not there is skipped, its outlines are kept
PH='@PHOTOS@/'
PICS=[('8e399719-image.jpg',14,[(130,292,'星期一'),(288,446,'他在想什麼'),(444,600,'人魚漢頓'),(600,752,'啵')]),
      ('d51b013e-image.jpg',0,[(150,310,'乖乖上班吧')])]
# ---- Schneider cubic fitting
def bez(c,t): t=np.asarray(t)[...,None];return (1-t)**3*c[0]+3*(1-t)**2*t*c[1]+3*(1-t)*t**2*c[2]+t**3*c[3]
def unit(v): n=np.hypot(*v);return v/n if n>1e-9 else v
def gen(p,u,t1,t2):
    b1=3*(1-u)**2*u;b2=3*(1-u)*u**2;A1=t1*b1[:,None];A2=t2*b2[:,None]
    C=np.array([[ (A1*A1).sum(),(A1*A2).sum()],[(A1*A2).sum(),(A2*A2).sum()]]);base=p[0]*((1-u)**3+b1)[:,None]+p[-1]*(u**3+b2)[:,None]
    X=np.array([(A1*(p-base)).sum(),(A2*(p-base)).sum()]);d=np.linalg.det(C);seg=np.hypot(*(p[-1]-p[0]))
    if abs(d)>1e-9: a=np.linalg.solve(C,X)
    else: a=np.array([0,0])
    if a[0]<1e-3*seg or a[1]<1e-3*seg or a.max()>2*seg: a=np.array([seg/3,seg/3])
    return np.array([p[0],p[0]+t1*a[0],p[-1]+t2*a[1],p[-1]])
def fit(p,t1,t2,err,out,depth=0):
    if len(p)<3 or depth>8: L=np.hypot(*(p[-1]-p[0]))/3;out.append(np.array([p[0],p[0]+t1*L,p[-1]+t2*L,p[-1]]));return
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];u=s/s[-1];c=gen(p,u,t1,t2)
    for _ in range(12):
        q=bez(c,u);d=((q-p)**2).sum(1)
        if d.max()<err*err: break
        d1=3*((1-u)**2)[:,None]*(c[1]-c[0])+6*((1-u)*u)[:,None]*(c[2]-c[1])+3*(u**2)[:,None]*(c[3]-c[2]);d2=6*(1-u)[:,None]*(c[2]-2*c[1]+c[0])+6*u[:,None]*(c[3]-2*c[2]+c[1])
        nu=((q-p)*d1).sum(1);de=(d1**2).sum(1)+((q-p)*d2).sum(1);u=np.clip(np.where(np.abs(de)>1e-9,u-nu/np.where(np.abs(de)>1e-9,de,1),u),0,1);u=np.maximum.accumulate(u);c=gen(p,u,t1,t2)
    d=((bez(c,u)-p)**2).sum(1)
    if d.max()<err*err: out.append(c);return
    k=int(np.clip(d.argmax(),2,len(p)-3)) if len(p)>5 else len(p)//2;w=min(6,k,len(p)-1-k);tc=unit(p[max(0,k-w)]-p[min(len(p)-1,k+w)])
    fit(p[:k+1],t1,tc,err,out,depth+1);fit(p[k:],-tc,t2,err,out,depth+1)
def resample(c,step):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))];n=max(12,int(d[-1]/step));t=np.linspace(0,d[-1],n+1)[:-1];return np.stack([np.interp(t,d,c[:,i]) for i in (0,1)],1)
def process(c,step=.25):
    p=resample(c,step);n=len(p);w=int(3.2/step);g=int(.9/step)
    # chord directions either side of each point, skipping the blurred corner itself
    A=np.roll(p,g,0)-np.roll(p,g+w,0);B=np.roll(p,-(g+w),0)-np.roll(p,-g,0);an=np.abs((np.degrees(np.arctan2(A[:,0]*B[:,1]-A[:,1]*B[:,0],(A*B).sum(1)))))
    r=int(2.2/step);cor=[i for i in range(n) if an[i]>32 and an[i]>=max(an[(i+k)%n] for k in range(-r,r+1))]
    cc=[]
    for i in cor:
        if not cc or (i-cc[-1])>r: cc.append(i)
    if len(cc)>1 and (cc[0]+n-cc[-1])<=r: cc.pop()
    if not cc: cc=[0]
    segs=[]
    m=len(cc)
    for k in range(m):
        a=cc[k];b=cc[(k+1)%m]+(n if k==m-1 else 0);L=b-a;cut=int(min(1.3/step,L*.28));q=p[np.arange(a+cut,b-cut+1)%n]
        # light smoothing along the segment (ends kept)
        if len(q)>9:
            kq=np.ones(7)/7;s=np.stack([np.convolve(np.pad(q[:,j],3,mode='reflect',reflect_type='odd'),kq,'valid') for j in (0,1)],1);q=s
        e=min(len(q)-1,int(3/step));t1=unit(q[e]-q[0]);t2=unit(q[-1-e]-q[-1]);out=[];fit(q,t1,t2,.30,out);segs.append(out)
    # rebuild sharp corners : extend neighbouring ends to their intersection
    pts=[]
    for k in range(m):
        s0=segs[k-1][-1];s1=segs[k][0];p0,d0=s0[3],unit(s0[3]-s0[2]);p1,d1=s1[0],unit(s1[0]-s1[1]);M=np.stack([d0,-d1],1);J=p[cc[k]];X=None
        if m>1 and abs(np.linalg.det(M))>.25:
            t=np.linalg.solve(M,p1-p0)
            if -.5<t[0]<3.2 and -.5<t[1]<3.2: X=p0+d0*t[0]
        pts.append(J if X is None or np.hypot(*(X-J))>2.2 else X)
    return segs,pts,m
R=.62 # tiny softening of every corner (source px) so the outline is not razor sharp
out=json.load(open('glyph/glyphs.json')) if os.path.exists('glyph/glyphs.json') else {}
for fn,edge,rows in PICS:
    im=cv2.imread(PH+fn,0)
    if im is None:print('no picture',fn,': its characters stay as they are');continue
    im=im.astype(np.float64)
    if edge:im[:,:edge]=255;im[:,-edge:]=255
    for y0,y1,t in rows:
        r=im[y0:y1];b=(r<128);col=b.any(0);xs=np.where(col)[0];n=len(t);x0,x1=xs[0],xs[-1]+1
        gaps=[];i=x0
        while i<x1:
            if not col[i]:
                j=i
                while not col[j]: j+=1
                gaps.append((i,j));i=j
            else:i+=1
        pitch=(x1-x0)/n;cuts=[min(gaps,key=lambda g:abs((g[0]+g[1])/2-(x0+k*pitch))) for k in range(1,n)];bd=[x0-8]+[(a+c)/2 for a,c in cuts]+[x1+8]
        ADV=np.mean(np.diff([x0-2]+[(a+c)/2 for a,c in cuts]+[x1+2]));ys=np.where(b.any(1))[0];print(t,'pitch %.1f'%ADV,[round(c[1]-c[0]) for c in cuts],'ink h',ys[-1]-ys[0]+1)
        for k,ch in enumerate(t):
            a,c=int(np.floor(bd[k])),int(np.ceil(bd[k+1]));g=np.pad(r[:,a:c],4,constant_values=255);U=4;big=cv2.resize(g,None,fx=U,fy=U,interpolation=cv2.INTER_LANCZOS4);big=cv2.GaussianBlur(big,(0,0),1.6)
            cx=((bd[k]+bd[k+1])/2-a+4);yy=np.where((g<128).any(1))[0];S=1000/131.5;gy=(ys[0]+ys[-1]+1)/2+4
            T=lambda q:f'{((q[1]+.5)/U-cx)*S:.1f},{((q[0]+.5)/U-gy)*S:.1f}'
            d=''
            for cont in measure.find_contours(big,128):
                if len(cont)<40: continue
                segs,pts,m=process(cont/1.0,step=.25*U)if False else process(cont/U)
                Q=lambda q:f'{((q[1]*U+.5)/U-cx)*S:.1f},{((q[0]*U+.5)/U-gy)*S:.1f}'
                for s in range(m):
                    X=pts[s];sg=segs[s];Y=pts[(s+1)%m]
                    h=sg[0][0];v=unit(h-X);st=X+v*min(R,np.hypot(*(h-X)))
                    if s==0: d+='M'+Q(st)
                    d+='L'+Q(h)
                    for z in sg: d+=f'C{Q(z[1])} {Q(z[2])} {Q(z[3])}'
                    e=sg[-1][3];v=unit(e-Y);en=Y+v*min(R,np.hypot(*(e-Y)));nh=segs[(s+1)%m][0][0];v2=unit(nh-Y);ns=Y+v2*min(R,np.hypot(*(nh-Y)));d+=f'L{Q(en)}Q{Q(Y)} {Q(ns)}'
                d+='Z'
            out[ch]=d
json.dump(out,open('glyph/glyphs.json','w'),ensure_ascii=False);print({k:len(v) for k,v in out.items()})
svg=lambda t,x,y,s:''.join(f'<path transform="translate({x+i*s} {y}) scale({s/1000})" d="{out[c]}" fill-rule="evenodd"/>' for i,c in enumerate(t))
open('glyph/t.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="1900" height="1660"><rect width="100%" height="100%" fill="#fff"/>{svg("星期一啵",240,210,400)}{svg("他在想什麼",200,620,376)}{svg("人魚漢頓",240,1030,400)}{svg("乖乖上班吧",200,1440,376)}</svg>')

import cv2,numpy as np,glob,sys
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
im=cv2.imread('@PHOTOS@/8e399719-image.jpg',0)
b=(im<128).astype(np.uint8);b[:,:14]=0;b[:,-14:]=0
rows=[(140,285,'星期一'),(295,440,'他在想什麼'),(450,595,'人魚漢頓'),(605,745,'啵')]
G={}
for y0,y1,t in rows:
    r=b[y0:y1];col=r.sum(0);xs=np.where(col>0)[0];x0,x1=xs[0],xs[-1]+1
    # split into len(t) cells by equal advance around the row centre, then refine by gaps
    n=len(t);adv=133.6 if n>1 else 130;cx=(x0+x1)/2;best=None
    for a in np.arange(128,140,.4):
        for c in np.arange(cx-10,cx+10,1):
            cut=[c+(k-n/2)*a for k in range(n+1)];s=sum(col[int(max(0,v-1)):int(v+2)].sum() for v in cut[1:-1]);
            if best is None or s<best[0]:best=(s,a,c)
    s,a,c=best
    for k,ch in enumerate(t):
        q=r[:,int(c+(k-n/2)*a):int(c+(k+1-n/2)*a)];yy,xx=np.where(q);G[ch]=q[yy.min():yy.max()+1,xx.min():xx.max()+1]
    print(t,'advance',round(a,1),'cut cost',s)
SPL={}
def pick(p,ch):
    if not p.endswith('.split'): return p
    for q in sorted(glob.glob(open(p).read().strip())):
        if q not in SPL: SPL[q]=set(TTFont(q).getBestCmap())
        if ord(ch) in SPL[q]: return q
    return None
def rend(p,ch,S=400):
    p=pick(p,ch);f=ImageFont.truetype(p,S);I=Image.new('L',(S*2,S*2),0);ImageDraw.Draw(I).text((S//2,S//4),ch,font=f,fill=255);a=np.array(I)>128;yy,xx=np.where(a)
    return a[yy.min():yy.max()+1,xx.min():xx.max()+1].astype(np.uint8) if len(yy) else None
def norm(g,s=160):
    h,w=g.shape;k=s/max(h,w);r=cv2.resize(g*255,(max(1,round(w*k)),max(1,round(h*k))),interpolation=cv2.INTER_AREA);o=np.zeros((s,s),np.uint8);y=(s-r.shape[0])//2;x=(s-r.shape[1])//2;o[y:y+r.shape[0],x:x+r.shape[1]]=r;return o>127
res=[]
for p in sorted(glob.glob('fonts/*.?tf')+glob.glob('fonts/*.split')):
    cm=None if p.endswith('.split') else TTFont(p).getBestCmap();sc={}
    for ch,g in G.items():
        if (cm is not None and ord(ch) not in cm) or (cm is None and pick(p,ch) is None): sc[ch]=None;continue
        a=norm(g);best=0
        r=rend(p,ch);n=norm(r)
        for dx in range(-6,7,2):
            for dy in range(-6,7,2):
                m=np.roll(np.roll(n,dx,1),dy,0);best=max(best,(a&m).sum()/(a|m).sum())
        sc[ch]=best
    v=[x for x in sc.values() if x is not None];res.append((np.mean(v) if v else 0,p,sc))
for m,p,sc in sorted(res,reverse=True): print('%.3f'%m,p.split('/')[-1].ljust(16),' '.join(f'{c}{"--" if s is None else "%.2f"%s}' for c,s in sc.items()))
# visual : reference vs top 4
top=[p for m,p,_ in sorted(res,reverse=True)[:4]];W=170;sh=np.full((W*(len(top)+1),W*len(G),3),255,np.uint8)
for i,(ch,g) in enumerate(G.items()):
    sh[0:160,i*W:i*W+160][norm(g)]=(0,0,0)
    for j,p in enumerate(top):
        r=rend(p,ch) if pick(p,ch) else None
        if r is not None: sh[(j+1)*W:(j+1)*W+160,i*W:i*W+160][norm(r)]=(160,60,20)
cv2.imwrite('fontmatch.png',sh)

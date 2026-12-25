import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import score, numpy as np
s=score.compose(); T=s.times(); NM='C C# D Eb E F F# G Ab A Bb B'.split(); nn=lambda p:NM[p%12]+str(p//12-1)
SUS={'fl','vn','va','vs','vs20','vs21','va2','vc2'}; PIT=SUS|{'pn','hp','pzc','pzv','pzs','gl','spv'}
E=[]
for k,v in s.ev.items():
    if k not in PIT: continue
    for n in v:
        for p in (n['p'] if isinstance(n['p'],list) else [n['p']]): E.append((n['b'],n['b']+min(n['d'],1.0 if k in('hp',) else n['d']),p,k,n['v']))
def bar(b):
    i=max(j for j,B in enumerate(s.bars) if B['b']<=b+1e-6); return i
seen=set(); out=[]
for i,(a0,a1,p,k,v) in enumerate(E):
    for (b0,b1,q,k2,v2) in E[i+1:]:
        lo,hi=max(a0,b0),min(a1,b1)
        if hi-lo<0.74: continue
        d=abs(p-q)
        if d in (1,13) or (d==11 and False): 
            B=bar(lo); key=(B,k,k2,p,q)
            if key in seen: continue
            seen.add(key); out.append((lo,B,k,nn(p),k2,nn(q),round(hi-lo,2)))
out.sort()
for lo,B,k,p,k2,q,d in out: BB=s.bars[B]; print(BB['sec'].ljust(6),'第',str(BB['k']+1).rjust(2),'小節 拍',round(lo-BB['b']+1,2),[c.t for _,_,c in BB['ch']],k,p,'×',k2,q,'重疊',d,'拍')
print(len(out),'處')
# 旋律強拍的非和弦音（長音）
for k in ('fl','vn','va','vs'):
    for n in s.ev[k]:
        if n['d']<1.0: continue
        B=s.bars[bar(n['b'])]; o=n['b']-B['b']; c=[c for a,l,c in B['ch'] if a<=o+1e-6<a+l][0]; pc=n['p']%12
        if pc not in c.pcs and pc!=c.bass and (pc-c.root)%12 not in (2,9): print('  非和弦長音',k,B['sec'],B['k']+1,'拍',o+1,c.t,nn(n['p']),n['d'],'拍')

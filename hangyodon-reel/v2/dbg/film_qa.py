"""film_qa.py out [mp4]   : 1/8 size, all frames, ~30 s.  Jumps, frozen or doubled frames, the seams between segments, and whether the MP4 shows every frame at its own time."""
import sys,os,subprocess,numpy as np,cv2,concurrent.futures as F
cv2.setNumThreads(1);N=3584;D=sys.argv[1]
def rd(k):
    p='%s/%04d.jpg'%(D,k)
    if not os.path.exists(p) and 1120<=k<2128:p='seq/dive/%04d.jpg'%(k-1120)
    return cv2.imread(p,cv2.IMREAD_REDUCED_COLOR_8).astype(np.int16) if os.path.exists(p) else None
with F.ThreadPoolExecutor(3) as ex:S=list(ex.map(rd,range(N)))
miss=[k for k in range(N) if S[k] is None];print('missing',len(miss),miss[:6])
d=np.array([np.abs(S[i+1]-S[i]).mean() if S[i] is not None and S[i+1] is not None else np.nan for i in range(N-1)])
sec=lambda k:'%d (beat %.2f, %.2fs)'%(k,k/28,k/60)
seams=dict(office_flood=671,flood_dive=1119,dive_deep=2127,deep_rise=2351,rise_back=2799,back_end=3135)
for n,k in seams.items():
    w=d[max(0,k-8):k+9];print('seam %-13s step %.2f, around it %.2f'%(n,d[k],np.nanmedian(w)))
med=np.array([np.nanmedian(d[max(0,i-7):i+8]) if np.isfinite(d[max(0,i-7):i+8]).any() else np.nan for i in range(N-1)])
j=[i for i in range(N-1) if d[i]>3*med[i]+3];print('sudden steps',len(j));print('  '+', '.join('%s %.0f'%(sec(i+1),d[i]) for i in j))
z=[i+1 for i in range(N-1) if d[i]<.02];r=[];
for k in z:
    if r and k==r[-1][1]+1:r[-1][1]=k
    else:r.append([k,k])
print('identical neighbours',len(z),[(a,b) for a,b in r][:20])
dup=[i+1 for i in range(1,N-2) if d[i]<.35*min(d[i-1],d[i+1]) and min(d[i-1],d[i+1])>1.2];print('one-frame stutters',len(dup),[sec(k) for k in dup[:20]])
if len(sys.argv)>2:
    p=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[2],'-vf','scale=135:240:flags=area','-pix_fmt','bgr24','-f','rawvideo','-'],capture_output=True).stdout;V=np.frombuffer(p,np.uint8).reshape(-1,240,135,3).astype(np.int16);print('mp4 frames',len(V))
    bad=[];tot=0;e0=[]
    for k in range(3,N-3):
        if S[k] is None or not np.isfinite(d[k]) or min(d[k-1],d[k])<2.0:continue
        e=[np.abs(V[k]-S[k+o]).mean() for o in(-2,-1,0,1,2)];tot+=1;e0.append(e[2])
        if int(np.argmin(e))!=2:bad.append((k,int(np.argmin(e))-2))
    print('in time : %d of %d moving frames, off : %s ; mean difference %.2f'%(tot-len(bad),tot,bad[:10],np.mean(e0)))

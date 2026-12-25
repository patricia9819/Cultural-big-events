import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from engine import *; import score, time, os
from concurrent.futures import ProcessPoolExecutor
import glob
S=score.compose(); T=S.times(); TOTAL=float(T(S.beat))+5.5; OUT=HERE+'/out/'; os.makedirs(OUT,exist_ok=True)
VP=os.environ['VSCO'].rstrip('/')+'/VSCO 1 Percussion/'
BOUNCE={'A1','A2','A3','A4','D','coda','intro'}
def sec_of(b):
    B=[x for x in S.bars if x['b']<=b+1e-6][-1]; return B
def human(inst,off=0,jit=5,drift=5,seed=0,stac=0.5):
    r=np.random.default_rng(1000+seed); n=int(S.beat/2)+3; D=np.convolve(r.normal(0,drift,n+4),[.2,.3,.3,.2],'same')[2:n+2]; out=[]
    for e in sorted(S.ev.get(inst,[]),key=lambda e:e['b']):
        B=sec_of(e['b']); o=(e['b']-B['b'])%1; sw=0.018 if B['sec'] in BOUNCE and abs(o-0.5)<1e-3 else 0; j=(off+np.interp(e['b'],np.arange(n)*2,D)+r.normal(0,jit)*(0.35 if e.get('leg') else 1))/1000; t=float(T(e['b']+sw))+0.35+j; d=float(T(e['b']+e['d'])-T(e['b'])); art=e.get('art','')
        if art=='.': d*=stac
        elif not e.get('pad'): d-=0.09 if e.get('end') and d>0.3 else 0.0
        for q,p in enumerate(e['p'] if isinstance(e['p'],list) else [e['p']]):
            v=float(np.clip(e['v']+r.normal(0,0.012),0.05,1)); z=dict(t=t+0.007*q,d=d,p=p,v=v*(0.94 if isinstance(e['p'],list) and q<len(e['p'])-1 else 1),leg=e.get('leg',False),art=art,end=e.get('end'),acc=e.get('acc'),b=e['b'],h=e.get('h'))
            if e.get('gr'): out.append(dict(z,t=t-0.065,d=0.065,p=e['gr'],v=v*0.85,leg=False,art='',end=None)); z['leg']=True
            if e.get('m'):
                up=p+2 if (p+2)%12 in score.G_MAJ else p+1; out+=[dict(z,d=0.075,art='',end=None),dict(z,t=t+0.075,d=0.07,p=up,v=v*0.9,leg=True,art='',end=None)]; z=dict(z,t=t+0.145,d=max(0.08,d-0.145),leg=True,art='')
            out.append(z)
    # 連弓裡的同音要換氣重吹；單音旋律不能互相疊到
    for a,b in zip(out,out[1:]):
        if b.get('leg') and b['p']==a['p']: b['leg']=False; a['d']=min(a['d'],max(0.05,b['t']-a['t']-0.03))
        if b.get('leg') and not isinstance(a['p'],list): a['d']=max(0.03,b['t']-a['t'])
    return out
f_=lambda t,s:s in os.path.basename(t['p'])
def FL(seed=11): return Line(pool(['fl_sus','fl_nv'],lambda t:'_v1' in t['p'] and t['rms']>-45),pool(['fl_sus']),{0:pool(['fl_stac'],lambda t:f_(t,'_v1')),1:pool(['fl_stac'],lambda t:f_(t,'_v2')),2:pool(['fl_stac'],lambda t:f_(t,'_v3'))},glide=0.22,gt=0.009,xf=0.042,skip=0.12,rel=0.085,lead=0.028,br=(3200,14000),det=2.5,split=0.30,shortdb=-2,seed=seed)
def VN(seed=12): return Line(pool(['vn_arco'],lambda t:f_(t,'_p.')),pool(['vn_arco'],lambda t:f_(t,'_f.')),{0:pool(['vn_spic'],lambda t:f_(t,'_v1')),1:pool(['vn_spic'],lambda t:f_(t,'_v2'))},glide=0.75,gt=0.024,xf=0.062,skip=0.17,rel=0.12,lead=0.030,br=(2400,12000),det=3.5,split=0.36,shortdb=-2,seed=seed)
def SECT(sus,sp,lo='_v1',hi='_v2',seed=13,xf=0.075,glide=0.35): return Line(pool([sus],lambda t:f_(t,lo)),pool([sus],lambda t:f_(t,hi)),{0:pool([sp],lambda t:f_(t,'_v1')),1:pool([sp],lambda t:f_(t,'_v2'))} if sp else None,glide=glide,gt=0.026,xf=xf,skip=0.22,rel=0.15,lead=0.045,br=(2200,11000),det=3,split=0.34,shortdb=-2,seed=seed)
def perc(st,ev,files,sr_=None,gain=0,hp=None,rngv=20,seed=1):
    r=np.random.default_rng(seed); last=-1
    for e in ev:
        F=files(e); i=int(r.integers(len(F))); i=(i+1)%len(F) if i==last and len(F)>1 else i; last=i; x,sr=sf.read(F[i],dtype='float32',always_2d=True); m=np.abs(x).max(1); a=max(0,int(np.argmax(m>m.max()*0.12))-int(0.003*sr)); y=x[a:]/max(m.max(),1e-6)*0.3; y=eq(y,('hp',hp,0,0.7)) if hp else y; q=min(len(y)//2,int(0.05*sr)); y=y.copy(); y[-q:]*=np.linspace(1,0,q)[:,None]; st.add(e['t'],y*db((e['v']-1)*rngv+gain))
def stem(k):
    t0=time.time(); st=Stem(TOTAL)
    if k=='fl': FL().play(st,human('fl',-3,4,4,1)); y=place(eq(st.x,('hp',220,0,.7),('peak',2600,-1.5,1.0),('hs',9000,1.5,.7)),-0.16,0.55,(8.8,8.6,1.5),-10.5)
    elif k=='vn': VN().play(st,human('vn',-2,4,5,2,0.55)); y=place(eq(st.x,('hp',180,0,.7),('peak',1100,1.0,1.0),('peak',3300,-2.5,1.1),('hs',8000,-1.5,.7)),-0.42,0.5,(6.6,8.2,1.4),-10)
    elif k=='va': SECT('va_sus','va_spic',seed=14,xf=0.07,glide=0.5).play(st,human('va',3,5,6,3,0.6)); y=place(eq(st.x,('hp',130,0,.7),('peak',330,-1.5,1.0),('peak',1500,1.2,1.0)),0.34,0.55,(13.2,8.6,1.4),-10)
    elif k=='vs': SECT('vs_sus','vs_spic',seed=15).play(st,human('vs',7,7,6,4,0.6)); y=place(eq(st.x,('hp',180,0,.7)),-0.5,0.9,(5.6,9.8,1.4),-9)
    elif k=='pad':
        for q,(n,sus,lo,hi) in enumerate((('vs20','vs_sus','_v1','_v2'),('vs21','vs_sus','_v1','_v2'),('vs2','vs_sus','_v1','_v2'),('va2','va_sus','_v1','_v2'),('vc2','vc_sus','_v1','_v3'))):
            s2=Stem(TOTAL); SECT(sus,None,lo,hi,seed=20+q,xf=0.13,glide=0.2).play(s2,human(n,8,9,6,20+q)); st.x+=place(eq(s2.x,('hp',90 if n=='vc2' else 170,0,.7),('peak',260,-2,1.0)),{'vs20':-0.6,'vs21':-0.35,'vs2':-0.5,'va2':0.3,'vc2':0.62}[n],0.9,{'v':(5.6,10.4,1.4)}['v'] if n[:2]=='vs' else (13,10.6,1.4) if n=='va2' else (15.4,9.6,1.2),-8)*{'vs20':1,'vs21':1,'vs2':1,'va2':0.9,'vc2':0.95}[n]
        y=st.x
    elif k=='pn': N=human('pn',0,3.5,3,5,0.62); piano(st,N,[(float(T(a))+0.35,float(T(b))+0.35) for a,b in S.ped]); y=place(eq(st.x,('hp',45,0,.7),('peak',240,-2.0,0.9),('peak',2600,1.0,0.9),('hs',9000,1.5,.7)),0.08,0.75,(11.4,9.4,1.2),-13)
    elif k=='pz':
        for n,ks,pan,src,seed,lay in (('pzc',['vc_pizz'],0.5,(15.2,9.0,1.2),6,('_v1','_v2')),('pzv',['va_pizz'],0.28,(13.0,9.8,1.4),7,('_v1','_v2')),('pzs',['vs_pizz'],-0.45,(6.2,9.4,1.4),8,('_v1','_v2'))):
            s2=Stem(TOTAL); plucks(s2,human(n,-3 if n=='pzc' else 2,5,4,seed),[pool(ks,lambda t:f_(t,l)) for l in lay],seed=seed,sec=2.4,norm=-20,rng_db=20,damp=0.35 if n=='pzc' else 0.6,tone=(2500,12000)); st.x+=place(eq(s2.x,('hp',55 if n=='pzc' else 150,0,.7)),pan,0.8,src,-10)*{'pzc':1.0,'pzv':0.85,'pzs':1.05}[n]
        y=st.x
    elif k=='sp': plucks(st,human('spv',2,6,4,9),[pool(['vs_spic'],lambda t:f_(t,l)) for l in ('_v1','_v2')],seed=9,sec=1.1,norm=-20,rng_db=22,tone=(2500,11000)); y=place(eq(st.x,('hp',200,0,.7)),-0.3,0.9,(7.0,10.4,1.4),-8)
    elif k=='hp': plucks(st,human('hp',0,3,2,10),[pool(['harp'],lambda t:t['note']<97)],seed=10,sec=5.5,norm=-20,rng_db=20,tone=(3000,14000)); y=place(eq(st.x,('hp',80,0,.7),('hs',7000,2,.7)),-0.66,0.8,(4.2,10.6,1.2),-9)
    elif k=='gl': plucks(st,human('gl',2,3,2,11),[pool(['glock'])],seed=11,sec=4.5,norm=-20,rng_db=20,tone=(5000,16000)); y=place(st.x,0.55,0.8,(15.0,11.5,1.3),-8)
    elif k=='tb':
        W=VP+'varWood/'; M=VP+'varMetal/'
        perc(st,human('tb',4,5,3,12),lambda e:[W+f'tambourine_down_{i}.wav' for i in (2,3,4,7,8)],hp=1500,gain=-4); perc(st,human('tu',4,6,3,13),lambda e:[W+f'tambourine_up_{i}.wav' for i in (2,3,4,6,7,8)],hp=1500,gain=-11); perc(st,human('wd',0,4,3,14),lambda e:[W+('wood_click_mp.wav' if e['p'] else 'wood_click_pp_3.wav')],hp=300,gain=-7); y=place(st.x,0.42,0.8,(13.6,12.2,1.4),-8)
    elif k=='tr':
        tri=sorted(glob.glob(VP+'varMetal/triangle/*/*.wav')); L=[p for p in tri if 'hit' in p and 'muted' not in p and '_pt' not in p]; M=VP+'varMetal/various/'
        perc(st,human('tr',2,4,2,15),lambda e:L[:6],hp=900,gain=-4); perc(st,human('wc',0,0,0,16),lambda e:[M+('windchimes_asc1.wav' if e['p']==0 else 'windchimes_slowDesc1.wav')],hp=700,gain=-6); y=place(st.x,-0.35,0.9,(6.0,12.4,1.6),-8)
    np.save(OUT+f'st_{k}.npy',y.astype(np.float32)); return k,round(time.time()-t0,1),round(loud(y),1)
ALL=['pn','vn','fl','va','pad','pz','vs','hp','sp','gl','tb','tr']
if __name__=='__main__':
    ks=sys.argv[1:] or ALL; t0=time.time()
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(stem,ks): print(*r,flush=True)
    print('共',round(time.time()-t0,1),'秒；曲長',round(TOTAL-5.5,1))

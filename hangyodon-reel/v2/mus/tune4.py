import sys;src=open('@ROOT@/v2/mus/tune3.py').read();exec(src[:src.index("for nm,i in(('tub'")])
A={'harp':harp,'vsus':vsus,'vlas':vlas,'vcs':vcs,'vcp':vcp,'vsp':vsp,'vlsp':vlsp,'vcsp':vcsp,'vtr':vtr,'fls':fls,'flv':flv,'cls':cls,'cll':cll,'hrs':hrs,'hst':hst,'tbn':tbn,'bsn':bsn,'tpt':tpt,'hrm':hrm,'tub':tub,'vln':vln,'vla':vla}
n=0
for nm,i in A.items():
    for q in sorted(i.m):
        for p in i.m[q]:
            x=load(p,2.);n+=1;e=440*2**((q-69)/12);c=f0(x,e);cc=(c+600)%1200-600
            if abs(cc)>28:
                d=(c-702+600)%1200-600
                if abs(d)<25:continue                       # third partial, pitch itself is fine
                print(nm,q,os.path.basename(p),'yin %+.0f'%c,'spec %+d'%spec(x,e))
print('samples',n)

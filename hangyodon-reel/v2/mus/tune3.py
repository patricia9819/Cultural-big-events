import sys;src=open('@ROOT@/v2/mus/tune2.py').read();exec(src[:src.index("B={'harp'")])
def spec(x,exp):
    """fundamental from the spacing of the partials"""
    m=x.mean(1);k=int(np.argmax(np.convolve(m**2,np.ones(4800)/4800,'same')));m=m[max(0,k-2000):k+18000];m=m*np.hanning(len(m));N=1<<19;F=np.abs(np.fft.rfft(m,N));f=np.fft.rfftfreq(N,1/SR);best=(0,0)
    for c in np.arange(-1400,1401,10):
        z=exp*2**(c/1200);s=0
        for h in range(1,13):
            i=int(z*h/SR*N);w=max(2,int(i*.004))
            if i+w<len(F):s+=np.log(F[i-w:i+w+1].max()+1e-6)-np.log(np.median(F[int(i*.9):int(i*1.1)+2])+1e-6)
        if s>best[0]:best=(s,c)
    return best[1]
for nm,i in(('tub',tub),('hst',hst),('bsn',bsn)):
    print(nm,type(i.m),len(i.m))
    for q in sorted(i.m)[:40]:
        x=load(i.m[q][0] if isinstance(i.m[q],(list,tuple)) else i.m[q],2.);e=440*2**((q-69)/12);print('  ',q,os.path.basename(i.m[q][0] if isinstance(i.m[q],(list,tuple)) else str(i.m[q])),'yin %+.0f'%f0(x,e),'spec %+d'%spec(x,e))

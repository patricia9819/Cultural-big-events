import numpy as np,soundfile as sf,glob,re,os
from scipy.signal import resample_poly
from fractions import Fraction
SR=48000;S='samples/'
N={'C':0,'Cs':1,'C#':1,'Db':1,'D':2,'Ds':3,'D#':3,'Eb':3,'E':4,'F':5,'Fs':6,'F#':6,'Gb':6,'G':7,'Gs':8,'G#':8,'Ab':8,'A':9,'As':10,'A#':10,'Bb':10,'B':11}
def midi(n): m=re.match(r'^([A-Ga-g](?:#|b|s)?)(-?\d)$',n);k=m[1][0].upper()+m[1][1:];return N[k]+12*(int(m[2])+1)
_c={}
def load(p,maxlen=4.0):
    if p in _c:return _c[p]
    x,sr=sf.read(p,dtype='float32',always_2d=True)
    x=x[:int(sr*(maxlen+1))]
    if x.shape[1]==1:x=np.repeat(x,2,1)
    x=x[:,:2]
    if sr!=SR: f=Fraction(SR,sr);x=resample_poly(x,f.numerator,f.denominator,axis=0).astype(np.float32)
    e=np.abs(x).max(1);pk=e.max()+1e-9;on=np.argmax(e>pk*.06);on=max(0,on-int(.002*SR));x=x[on:on+int(maxlen*SR)]/pk
    x=x.copy();f=min(len(x)//4,2000);x[-f:]*=np.linspace(1,0,f)[:,None];_c[p]=x;return x
def f0(x,guess):
    y=x.mean(1)[int(.03*SR):int(.45*SR)];y=y*np.hanning(len(y));n=1<<17;F=np.abs(np.fft.rfft(y,n));fr=np.fft.rfftfreq(n,1/SR)
    best=None
    for o in(-12,0,12,24):
        f=440*2**((guess+o-69)/12);c=f*2**(np.linspace(-.6,.6,49)/12);sc=np.zeros(49)
        for h in range(1,7):
            sc+=np.interp(c*h,fr,F)/h**.5
        # penalise if odd harmonics absent (octave too low)
        i=sc.argmax();odd=np.interp(c[i],fr,F)+np.interp(c[i]*3,fr,F);ev=np.interp(c[i]*2,fr,F)+np.interp(c[i]*4,fr,F)
        v=sc[i]*(odd/(odd+ev*.6+1e-9))
        if best is None or v>best[0]:best=(v,o,c[i])
    return best
if __name__=='__main__':
    G=[('gtr',S+'tonejs-instruments/samples/guitar-acoustic/*.wav',r'/([A-G]s?\d)\.wav'),('bass',S+'dsmolken.double-bass/pizz/*_fa.wav',r'pizz_([a-g]b?\d)_'),
    ('vln',S+'VSCO-2-CE/Strings/Violin Section/Pizz/*v2_rr1.wav',r'Pizz_([A-G]#?\d)_'),('bsn',S+'VSCO-2-CE/Woodwinds/Bassoon/stac/*v2_rr1.wav',r'oon_([A-G]#?\d)_'),
    ('tpt',S+'VSCO-2-CE/Brass/Trumpet/stac/*v2_rr1*.wav',r'stac_([A-G]#?\d)_'),('hrm',S+'VSCO-2-CE/Brass/Trumpet/harmonM-sus/*v3*.wav',r'sus_([A-G]#?\d)_'),('tuba',S+'VSCO-2-CE/Brass/Tuba/stac/*v2_rr1*.wav',r'stac_([A-G]#?\d)_'),
    ('glk',S+'VSCO-2-CE/Percussion/Glock/*.wav',r'medium_([A-G]#?\d)'),('xyl',S+'VSCO-2-CE/Percussion/Xylo/*.wav',r'Medium_([A-G]#?\d)_'),('mar',S+'VSCO-2-CE/Percussion/Marimba/*.wav',r'rigger_([A-G]#?\d)_'),('tbn',S+'VSCO-2-CE/Brass/OldTrombone/**/*stac*.wav',r'_([A-G]#?\d)_')]
    for n,g,r in G:
        o=[]
        for p in sorted(glob.glob(g,recursive=True)):
            m=re.search(r,p)
            if not m: continue
            q=midi(m[1]);b=f0(load(p),q);o.append(f"{m[1]}:{b[1]:+d}{(12*np.log2(b[2]/440)+69-q-b[1])*100:+.0f}c")
        print(n,len(o),' '.join(o[:40]))

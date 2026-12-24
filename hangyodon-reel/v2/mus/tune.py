import sys;sys.path.insert(0,'@ROOT@/work/py');import os;os.chdir('@ROOT@/work')
from smp import *
V=S+'VSCO-2-CE/'
G=[('harp',V+'Strings/Harp/*.wav',r'Harp_([A-G]#?\d)_'),('vsus',V+'Strings/Violin Section/susVib/*v2*.wav',r'Vib_([A-G]#?\d)_'),('vlas',V+'Strings/Viola Section/susvib/*v*.wav',r'_([A-G]#?\d)_v'),('vcs',V+'Strings/Cello Section/susvib/*v3*.wav',r'vib_([A-G]#?\d)_'),('vcp',V+'Strings/Cello Section/pizzT/*v2_RR1.wav',r'T_([A-G]#?\d)_'),
('vsp',V+'Strings/Violin Section/Spic/*v2*1.wav',r'_([A-G]#?\d)_v'),('vlsp',V+'Strings/Viola Section/spic/*v2*1.wav',r'_([A-G]#?\d)_v'),('vcsp',V+'Strings/Cello Section/spic/*v2*1.wav',r'_([A-G]#?\d)_v'),('vtr',V+'Strings/Violin Section/Trem/*v2*.wav',r'_([A-G]#?\d)_v'),
('fls',V+'Woodwinds/Flute/stac/*v2_rr1.wav',r'stac_([A-G]#?\d)_'),('flv',V+'Woodwinds/Flute/susvib/*.wav',r'vib_([A-G]#?\d)_'),('cls',V+'Woodwinds/Clarinet/stac/*v2_rr1*.wav',r'stac_([A-G]#?\d)_'),('cll',V+'Woodwinds/Clarinet/susLong/*v2*.wav',r'Long_([A-G]#?\d)_'),('pic',V+'Woodwinds/Piccolo/**/*.wav',r'_([A-G]#?\d)[_.]'),
('hrs',V+'Brass/F Horn/sus/*v3*.wav',r'sus_([A-G]#?\d)_'),('hst',V+'Brass/F Horn/stac/*v3_rr1.wav',r'stac_([A-G]#?\d)_'),('tbn',V+'Brass/Tenor Trombone/stac/*v3_rr1.wav',r'stac_([A-G]#?\d)_')]
for n,g,r in G:
    o=[];l=sorted(glob.glob(g,recursive=True))
    for p in l[::max(1,len(l)//5)]:
        m=re.search(r,p)
        if not m:o.append('?'+os.path.basename(p));continue
        q=midi(m[1]);b=f0(load(p,2.),q);o.append(f"{m[1]}:{b[1]:+d}{(12*np.log2(b[2]/440)+69-q-b[1])*100:+.0f}c")
    print(n,len(l),' '.join(o))

# 遊戲裡的小提示音：用同一批真實樂器取樣（豎琴、鐵琴、撥弦、三角鐵）與同一間音樂廳
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from engine import *; import render as R, glob, subprocess, base64, json, os
OUTD=HERE+'/out/sting/'; os.makedirs(OUTD,exist_ok=True)
D4,G4,A4,D5,E5,G5,A5,B5,D6,E6,G6,A6,D7,E7=62,67,69,74,76,79,81,83,86,88,91,93,98,100
def note(t,p,v,d=1.5): return dict(t=t,p=p,v=v,d=d,leg=False,art='',end=None,b=0)
# 名稱：(秒數, [(樂器, [(時間, 音高, 力度)…])…])。用 D、A、G 為主，和配樂的四個調都合得來
S=dict(
 coin=(1.5,[('gl',[(0,A6,.62),(.075,D7,.74)])]),
 plant=(1.5,[('pz',[(0,D4,.62),(.13,A4,.55)]),('hp',[(.13,D5,.42)])]),
 grow=(1.7,[('hp',[(0,D5,.55),(.11,A5,.62)])]),
 bloom=(3.0,[('hp',[(0,D4,.5),(.085,A4,.52),(.17,D5,.56),(.255,G5,.6),(.34,A5,.64),(.43,D6,.7)]),('gl',[(.43,D7,.5),(.62,A6,.34)]),('pz',[(0,D4,.4)])]),
 found=(4.2,[('hp',[(i*.062,p,.44+.03*i) for i,p in enumerate((62,64,67,69,71,74,76,79,81,83,86,88))]+[(.80,G4,.5),(.83,B5-12,.5),(.86,D5,.55),(.89,G5,.62)]),('gl',[(.80,D7,.66),(.98,A6,.44),(1.16,D6+0,.4),(1.36,G6,.5)]),('pz',[(.80,55,.6),(.80,D4,.55)]),('tr',[(.80,0,.5)])]),
 pod=(1.9,[('gl',[(0,D6,.42),(.07,A6,.5),(.14,D7,.62)]),('hp',[(0,A5,.42)])]),
 chime=(2.2,[('gl',[(0,A6,.26),(.12,D7,.3),(.27,E7,.24)]),('hp',[(.05,D6,.3)])]),
 shine=(1.4,[('gl',[(0,D7,.34),(.09,A6+0,.22)])]),
 daily=(2.6,[('hp',[(0,G4,.5),(.1,D5,.52),(.2,G5,.56),(.34,B5,.6),(.34,D6,.62)]),('gl',[(.34,G6,.4)])]),
)
def make(n):
    sec,parts=S[n]; L=sec+0.6; tot=np.zeros((int(L*SR),2),np.float32)
    for ins,ev in parts:
        st=Stem(L); N=[note(0.02+t,p,v) for t,p,v in ev]
        if ins=='gl': plucks(st,N,[pool(['glock'])],seed=11,sec=3.5,norm=-20,rng_db=20,tone=(4500,15000)); y=place(st.x,0.18,0.8,(11.5,8.0,1.3),-9)*db(-6)
        elif ins=='hp': plucks(st,N,[pool(['harp'],lambda t:t['note']<97)],seed=10,sec=4,norm=-20,rng_db=20,tone=(3000,14000)); y=place(eq(st.x,('hp',90,0,.7),('hs',7000,2,.7)),-0.12,0.9,(9.6,8.0,1.2),-10)
        elif ins=='pz': plucks(st,N,[pool(['va_pizz'],lambda t:R.f_(t,l)) for l in ('_v1','_v2')],seed=7,sec=2.0,norm=-20,rng_db=20,damp=0.6,tone=(2500,12000)); y=place(eq(st.x,('hp',120,0,.7)),0.05,0.8,(10.5,8.0,1.4),-10)*db(-1)
        else:
            tri=sorted(glob.glob(R.VP+'varMetal/triangle/*/*.wav')); F=[p for p in tri if 'hit' in p and 'muted' not in p and '_pt' not in p]; R.perc(st,N,lambda e:F[:1],hp=900,gain=-20); y=place(st.x,-0.1,0.9,(9.0,9.0,1.6),-9)
        tot+=y[:len(tot)]
    x=eq(tot,('ls',200,-2,.7),('hs',8000,1,.7)); q=int(0.5*SR); x=x[:int(sec*SR)]; x[-q:]*=(np.cos(np.linspace(0,np.pi/2,q))**1.4)[:,None]; x*=db(-3.5)/np.abs(x).max(); return x
if __name__=='__main__':
    B={}
    for n in S:
        x=make(n); w=OUTD+n+'.wav'; sf.write(w,x,SR,subtype='PCM_24'); m=OUTD+n+'.mp3'; subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-codec:a','libmp3lame','-b:a','96k','-joint_stereo','1','-map_metadata','-1','-id3v2_version','0','-write_xing','0',m],check=True); b=open(m,'rb').read(); B[n]=base64.b64encode(b).decode(); print(n,round(len(x)/SR,2),'秒',len(b),'bytes  響度',round(loud(x),1))
    js='// 由 tools/music/sting.py 產生：豎琴、鐵琴、撥弦的小提示音（VSCO 2 Community Edition，CC0）\nwindow.gardenSounds='+json.dumps(B,separators=(',',':'))+';\n'
    open(sys.argv[1],'w').write(js); print('共',len(js)//1024,'KB')

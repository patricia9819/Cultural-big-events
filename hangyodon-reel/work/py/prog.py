"""frames written so far in an mp4 that is still being encoded"""
import sys,struct,mmap
for p in sys.argv[1:]:
    f=open(p,'rb');m=mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ);i=0;n=0
    while i+8<=len(m):
        s,t=struct.unpack('>I4s',m[i:i+8]);h=8
        if s==1:s=struct.unpack('>Q',m[i+8:i+16])[0];h=16
        if t==b'mdat':
            i+=h
            while i+5<=len(m):
                l=struct.unpack('>I',m[i:i+4])[0]
                if l==0 or i+4+l>len(m):break
                n+=(m[i+4]&31) in(1,5);i+=4+l
            break
        i+=max(s,8)
    print(n,'frames',round(len(m)/1e6,1),'MB',end=' | ')
print()

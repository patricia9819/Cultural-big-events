# the breach runs in slow motion : story time (s) as a function of global beats 92..100
import anim as A
K=[(91.5,-.25),(92.,.0),(92.6,.30),(93.2,.46),(97.2,1.10),(98.2,1.36),(99.0,1.72),(100.,2.45)]
def tau(b):return A.keys(b,K)

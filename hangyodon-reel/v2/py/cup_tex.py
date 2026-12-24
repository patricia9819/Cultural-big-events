import cv2,numpy as np,sys
sys.path.insert(0,'py')
from PIL import Image,ImageOps
from scipy.ndimage import map_coordinates
from cup_geo import *
U='@PHOTOS@/'
A=np.array(ImageOps.exif_transpose(Image.open(U+'100445d1-image.jpg')).convert('RGB')).astype(np.float32)/255
def samp(im,X,Y,o=3): return np.dstack([map_coordinates(im[...,c],[Y*k,X*k],order=o,mode='nearest') for c in range(im.shape[2])])
PX,PY=16,2.4;Y0,Y1=776,1690;NT=180*PX;th=np.radians((np.arange(NT)+.5)/PX-90);ys=np.arange(Y0,Y1,1/PY);TH,YS=np.meshgrid(th,ys)
S=samp(A,*proj(TH,YS)).clip(0,1).astype(np.float32)
cv2.imwrite('dbg/unroll_raw.jpg',cv2.resize((S[...,::-1]*255).astype(np.uint8),None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA));np.save('tex/unroll_raw.npy',S);print(S.shape)

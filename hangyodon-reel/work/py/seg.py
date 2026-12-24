import cv2,numpy as np,onnxruntime as ort,sys
U='@PHOTOS@/'
s=ort.InferenceSession('dl/model/isnet.onnx',providers=['CPUExecutionProvider']);inp=s.get_inputs()[0].name
def seg(im):
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)/255.
    x=(x-.5).transpose(2,0,1)[None]
    m=s.run(None,{inp:x.astype(np.float32)})[0][0,0]; m=(m-m.min())/(m.max()-m.min())
    return cv2.resize(m,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)
from PIL import Image,ImageOps
def load(p): return np.array(ImageOps.exif_transpose(Image.open(p)).convert('RGB'))[:,:,::-1].copy()
b=load(U+'59976734-image.jpg'); a=load(U+'100445d1-image.jpg'); print(a.shape,b.shape)
for n,im in (('A',a),('B',b)):
    cv2.imwrite(f'cut/{n}.png',im); m=seg(im); cv2.imwrite(f'cut/{n}_mask.png',(m*255).astype(np.uint8))
    print(n,(m>.5).mean())
def pv(im,m,out):
    g=np.zeros_like(im);g[:]=(255,0,255);o=(im*m[...,None]+g*(1-m[...,None])).astype(np.uint8);cv2.imwrite(out,cv2.resize(o,None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA))
for n,im in (('A',a),('B',b)): pv(im,cv2.imread(f'cut/{n}_mask.png',0)/255.,f'cut/{n}_pv.jpg')

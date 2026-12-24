import cv2,numpy as np
A=cv2.imread('cut/A.png');B=cv2.imread('cut/B.png');k=1932/1500
def crop(im,x0,y0,x1,y1,out,w=1000):
    c=im[int(y0*k):int(y1*k),int(x0*k):int(x1*k)];s=w/c.shape[1];c=cv2.resize(c,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)
    # grid labelled in 1500-scale
    st=50
    for gx in range((int(x0)//st+1)*st,int(x1),st):
        X=int((gx-x0)*k*s);cv2.line(c,(X,0),(X,c.shape[0]),(255,255,255),1);cv2.putText(c,str(gx),(X+2,12),0,.42,(0,255,255),1)
    for gy in range((int(y0)//st+1)*st,int(y1),st):
        Y=int((gy-y0)*k*s);cv2.line(c,(0,Y),(c.shape[1],Y),(255,255,255),1);cv2.putText(c,str(gy),(2,Y-2),0,.42,(0,255,255),1)
    cv2.imwrite(out,c)
crop(B,760,400,1340,950,'cut/g_plush.jpg');crop(B,770,940,1340,1570,'cut/g_pouch.jpg')
crop(A,480,880,1050,1500,'cut/g_face.jpg');crop(A,640,220,960,680,'cut/g_octo.jpg',800)

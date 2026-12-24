import cv2,numpy as np
o=[]
for n in ('cup','octo','plush','pouch','box'):
    i=cv2.imread(f'hangyodon/public/img/{n}.png',-1).astype(np.float32);s=820/i.shape[0];i=cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    a=i[...,3:]/255;o.append((i[...,:3]*a+np.array([170,190,255])*(1-a)).astype(np.uint8))
cv2.imwrite('cut/sheet.jpg',np.hstack(o))

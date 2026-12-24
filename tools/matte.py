"""Removes the dark halo left around sprites that were cut from a black background.
The halo is a glow painted on black: it is found from the outside in, and turned into real see-through light."""
import numpy as np, cv2
def unhalo(im, vmax=112, gmax=26, pockets=0):
    a=im.astype(np.float32); rgb=a[...,:3]; al=a[...,3]
    v=rgb.max(2); vb=cv2.GaussianBlur(np.where(al>30,v,25),(3,3),0)
    g=np.hypot(cv2.Sobel(vb,cv2.CV_32F,1,0,ksize=3),cv2.Sobel(vb,cv2.CV_32F,0,1,ksize=3))/4
    out=(al<120).astype(np.uint8)
    edge=cv2.dilate(out,np.ones((3,3),np.uint8))
    ok=(((v<vmax)&(g<gmax*np.clip(v/60,.35,1)))|(edge>0)&(v<vmax)).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(ok,connectivity=4)
    keep=np.zeros(n,bool)
    keep[np.unique(lab[(edge>0)&(ok>0)])]=True
    if pockets:
        for i in range(1,n):
            if st[i,4]>pockets and np.median(v[lab==i])<58: keep[i]=True
    keep[0]=False
    # thin strands along outlines do not count
    h=(keep[lab]).astype(np.uint8)
    core=cv2.morphologyEx(h,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    h=(cv2.dilate(core,np.ones((5,5),np.uint8))&h)|((edge>0)&(v<60)).astype(np.uint8)
    f=cv2.GaussianBlur(h.astype(np.float32),(3,3),0.7); f=np.where(h>0,1,f*.6)
    light=np.clip((v-26)/150,0,1)
    na=al*(1-f)+al*f*light
    boost=np.where(h[...,None]>0,rgb*(225/np.maximum(v,1))[...,None],rgb)
    return np.dstack([np.clip(boost,0,255),na]).astype(np.uint8)

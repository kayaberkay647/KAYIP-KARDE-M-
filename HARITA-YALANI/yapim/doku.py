# Uydu görüntüsü + kabartma -> tek büyük doku (3 boy). Girdi: veri/dunya.jpg (NASA Blue Marble), veri/kabartma.tif (Natural Earth)
import sys,cv2,numpy as np
bm=cv2.imread(sys.argv[1]);sr=cv2.imread(sys.argv[2],cv2.IMREAD_GRAYSCALE);W,H=8192,4096
c=cv2.resize(bm,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255;s=cv2.resize(sr,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32);s/=np.median(s)
c=np.clip(c**.8*1.18,0,1)*(np.clip(s,.3,1.35)**1.1)[...,None];c=np.clip(c,0,1)
g=c.mean(2,keepdims=True);c=np.clip(g+(c-g)*1.12,0,1);u=(c*255).astype(np.uint8)
for k in range(3):np.save(f'veri/doku{k}.npy',np.concatenate([u[:,-8:],u,u[:,:8]],1));u=cv2.resize(u,(u.shape[1]//2,u.shape[0]//2),interpolation=cv2.INTER_AREA)

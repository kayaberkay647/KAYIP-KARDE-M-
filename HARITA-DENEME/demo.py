import json,sys,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
Image.MAX_IMAGE_PIXELS=None
W,H,FPS,N=720,1280,30,195
L0,L1,B0,B1=-75,100,-8,86      # kullanılan bölge
def kirp(p,mod):
    im=Image.open(p).convert(mod);w,h=im.size;k=w/360
    return np.asarray(im.crop((int((L0+180)*k),int((90-B1)*k),int((L1+180)*k),int((90-B0)*k)))).astype(np.float32),k
bm,kb=kirp('bm2.jpg','RGB');sr,ks=kirp('sr/sr.tif','L');med=np.median(sr)
def ornek(a,k,lon,lat):
    x=np.clip((lon-L0)*k-.5,0,a.shape[1]-2.01);y=np.clip((B1-lat)*k-.5,0,a.shape[0]-2.01);i=x.astype(int);j=y.astype(int);u=x-i;v=y-j
    if a.ndim==3:u=u[...,None];v=v[...,None]
    return (a[j,i]*(1-u)+a[j,i+1]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,i+1]*u)*v
def uydu(lon,lat):
    c=ornek(bm,kb,lon,lat)/255;s=(ornek(sr,ks,lon,lat)/med)[...,None]
    c=np.clip(c**.8*1.18,0,1);return np.clip(c*np.clip(s,.3,1.35)**1.25,0,1)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def ters(lo,la,R,cx,cy):       # ekran -> boylam/enlem (ortografik küre)
    x=(xx-cx)/R;y=-(yy-cy)/R;r=np.sqrt(x*x+y*y);r=np.minimum(r,.999);c=np.arcsin(r);sn,cs=r,np.cos(c);p=np.radians(la);rr=np.maximum(r,1e-6)
    lat=np.arcsin(np.clip(cs*np.sin(p)+y*sn*np.cos(p)/rr,-1,1));lon=np.arctan2(x*sn,rr*np.cos(p)*cs-y*np.sin(p)*sn)
    return np.degrees(lon)+lo,np.degrees(lat)
def ileri(pts,lo,la,R,cx,cy):
    a=np.radians(np.asarray(pts,float));l=a[:,0]-np.radians(lo);p=a[:,1];q=np.radians(la)
    return np.c_[cx+R*np.cos(p)*np.sin(l),cy-R*(np.cos(q)*np.sin(p)-np.sin(q)*np.cos(p)*np.cos(l))]
G=json.load(open('ulke50.json'))['features']
def hal(g):return [p[0] for p in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates'])]
TR=[h for f in G if f['properties']['ADM0_A3']=='TUR' for h in hal(f['geometry'])]
AV=[h for f in G if f['properties']['ADM0_A3']!='TUR' for h in hal(f['geometry']) if any(L0<x<L1 and B0<y<B1 for x,y in h)]
yum=lambda t:(lambda t:t*t*t*(t*(6*t-15)+10))(min(1,max(0,t)))
le=lambda a,b,t:a+(b-a)*t
F=lambda px,w=700:(lambda f:(f.set_variation_by_axes([w]),f)[1])(ImageFont.truetype('rc.ttf',px))
f1,f2=F(46),F(27)
YAZI=[(.0,"Eğer Türkiye'yi"),(1.1,"Avrupa Kıtasının"),(2.1,"Üzerine Yerleştirseydiniz"),(3.9,"Paris'ten Varşova'ya\nKadar Uzanırdı")]
def altyazi(im,t):
    k=[i for i,y in enumerate(YAZI) if t>=y[0]][-1];t0,m=YAZI[k];u=(t-t0)*FPS
    g=Image.new('L',(W,H),0);ImageDraw.Draw(g).multiline_text((W/2,900),m,font=f1,fill=255,anchor='mm',align='center',spacing=10)
    if u<4:                     # referanstaki dikey bulanık geçiş
        a=np.asarray(g).astype(np.float32);n=int([26,16,8,3][int(u)]);a=np.mean([np.roll(a,d,0) for d in range(-n,n+1,1)],0)*[1.6,1.7,1.7,1.3][int(u)];g=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    s=g.filter(ImageFilter.GaussianBlur(7)).point(lambda v:min(230,int(v*1.7)));d=Image.new('L',(W,H),0);d.paste(s,(0,4))
    im.paste((0,0,0),(0,0),d);im.paste((255,255,255),(0,0),g)
def kare(n):
    t=n/FPS;v=yum((t-1.7)/2.0);cx,cy=W/2,560;lo,la=le(35.2,11.7,v),le(39.0,50.0,v);R=le(1850+60*t,1330,v)+max(0,t-3.7)*14
    kal=yum((t-.9)/.6)*(1-yum((t-3.4)/.5))      # kalkma miktarı
    im=Image.fromarray((uydu(*ters(lo,la,R,cx,cy))*255).astype(np.uint8))
    d=ImageDraw.Draw(im,'RGBA')
    for h in AV:
        q=ileri(h,lo,la,R,cx,cy)
        if q[:,0].max()>0 and q[:,0].min()<W and q[:,1].max()>0 and q[:,1].min()<H:d.line([tuple(z) for z in q],fill=(255,255,255,70),width=1)
    # kesilen ülke
    RR=R*(1+.05*kal);oy=cy-26*kal
    P=[[tuple(z) for z in ileri(h,35.2,39.0,RR,cx,oy)] for h in TR]
    def maske(dy=0,b=0):
        m=Image.new('L',(W*2,H*2),0);md=ImageDraw.Draw(m)
        for h in P:md.polygon([(x*2,(y+dy)*2) for x,y in h],fill=255)
        m=m.resize((W,H),Image.LANCZOS);return m.filter(ImageFilter.GaussianBlur(b)) if b else m
    on=yum((t-.5)/.5)
    if on>0:
        if kal>.02 or v>.9:im.paste((0,0,0),(0,0),maske(10+34*kal,6+14*kal).point(lambda z:int(z*.6*max(kal,.5*(v>.9)))))
        for k in range(int(14*kal),0,-1):im.paste((46,40,30),(0,0),maske(k))       # kalınlık
        c=uydu(*ters(35.2,39.0,RR,cx,oy));c=np.clip(c*le(1,1.12,on)+np.array([.05,.09,.02])*on,0,1)
        im.paste(Image.fromarray((c*255).astype(np.uint8)),(0,0),maske().point(lambda z:int(z*le(1,.86,v))))
        d=ImageDraw.Draw(im,'RGBA')
        for h in P:d.line(h+[h[0]],fill=(236,255,190,int(235*on)),width=3,joint='curve')
    w=yum((t-4.1)/.9)
    if w>0:
        a,b=ileri([(2.35,48.86),(21.01,52.23)],lo,la,R,cx,cy);d=ImageDraw.Draw(im,'RGBA');ad=20;uz=np.hypot(*(b-a));m=int(uz*w/ad)
        for i in range(m):
            p,q=a+(b-a)*i*ad/uz,a+(b-a)*min(1,(i*ad+12)/uz);d.line([tuple(p),tuple(q)],fill=(0,0,0,190),width=9);d.line([tuple(p),tuple(q)],fill=(255,255,255,255),width=5)
        for p,s,g in ((a,'Paris',w>0),(b,'Varşova',w>.95)):
            if g:
                x,y=p;d.ellipse((x-8,y-8,x+8,y+8),fill=(255,255,255,255),outline=(20,20,20,255),width=2);d.text((x,y-26),s,font=f2,fill=(255,255,255,255),anchor='mm',stroke_width=3,stroke_fill=(0,0,0,200))
    altyazi(im,t);return im
if __name__=='__main__':
    if sys.argv[1]=='k':
        ks_=[10,45,70,95,125,190];o=Image.new('RGB',(W*6//2,H//2))
        for i,n in enumerate(ks_):o.paste(kare(n).resize((W//2,H//2)),(i*W//2,0))
        o.save('kon.png')
    else:
        i,m=map(int,sys.argv[1].split('/'))
        for n in range(i,N,m):kare(n).save(f'kr/{n:04d}.jpg',quality=94)

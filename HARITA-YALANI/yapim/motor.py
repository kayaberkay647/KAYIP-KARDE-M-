# Harita çizim motoru: izdüşümler, uydu dokusu, yerinden kalkan ülke parçaları, yazılar
import json,functools,numpy as np,cv2,numba as nb
from PIL import Image,ImageDraw,ImageFont,ImageFilter
cv2.setNumThreads(1)
W,H=1080,1920;RE=6371.;D=np.pi/180
DOKU=[np.load(f'veri/doku{k}.npy') for k in range(3)];PAD=[8,4,2]
XX,YY=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
yum=lambda t:(lambda t:t*t*t*(t*(6*t-15)+10))(min(1.,max(0.,t)))
def ara(t,a,b):return yum((t-a)/(b-a))
le=lambda a,b,u:a+(b-a)*u
def geri(t):                         # hafif zıplayan büyüme
    t=min(1.,max(0.,t));return 1+2.2*(t-1)**3+1.2*(t-1)**2
merc=lambda la:np.degrees(np.log(np.tan(np.pi/4+np.clip(np.asarray(la,float),-85.05,85.05)*D/2)))
gd=lambda my:np.degrees(2*np.arctan(np.exp(np.asarray(my)*D))-np.pi/2)
def vek(ll):
    l,p=ll[...,0]*D,ll[...,1]*D;c=np.cos(p);return np.stack([c*np.cos(l),c*np.sin(l),np.sin(p)],-1)
def lonlat(v):return np.stack([np.arctan2(v[...,1],v[...,0])/D,np.arcsin(np.clip(v[...,2],-1,1))/D],-1)
def cerceve(c):
    l,p=c[0]*D,c[1]*D;e=[-np.sin(l),np.cos(l),0];n=[-np.sin(p)*np.cos(l),-np.sin(p)*np.sin(l),np.cos(p)];u=[np.cos(p)*np.cos(l),np.cos(p)*np.sin(l),np.sin(p)];return np.array([e,n,u]).T
def tasi(c0,c1,spin=0.):            # c0 merkezini c1'e götüren dönme; spin: ekranda saat yönünde derece
    a=-spin*D;Z=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]]);return cerceve(c1)@Z@cerceve(c0).T
@nb.njit(cache=True,fastmath=True)
def _don(lon,lat,M):                 # lon/lat ızgarasını M^T ile geri döndür
    o1=np.empty_like(lon);o2=np.empty_like(lon);r=np.pi/180
    for i in range(lon.size):
        l=lon.flat[i]*r;p=lat.flat[i]*r;c=np.cos(p);x=c*np.cos(l);y=c*np.sin(l);z=np.sin(p)
        a=M[0,0]*x+M[1,0]*y+M[2,0]*z;b=M[0,1]*x+M[1,1]*y+M[2,1]*z;d=M[0,2]*x+M[1,2]*y+M[2,2]*z
        o1.flat[i]=np.arctan2(b,a)/r;o2.flat[i]=np.arcsin(max(-1.,min(1.,d)))/r
    return o1,o2
@nb.njit(cache=True,fastmath=True)
def _laea(x,y,lo,la,R):
    o1=np.empty_like(x);o2=np.empty_like(x);r=np.pi/180;sp=np.sin(la*r);cp=np.cos(la*r)
    for i in range(x.size):
        X=x.flat[i]/R;Y=y.flat[i]/R;q=np.sqrt(X*X+Y*Y)
        if q<1e-7:o1.flat[i]=lo;o2.flat[i]=la;continue
        c=2*np.arcsin(min(q/2,1.));s=np.sin(c);k=np.cos(c)
        o2.flat[i]=np.arcsin(max(-1.,min(1.,k*sp+Y*s*cp/q)))/r;o1.flat[i]=lo+np.arctan2(X*s,q*cp*k-Y*sp*s)/r
    return o1,o2
@nb.njit(cache=True,fastmath=True)
def _ag(X,Y,Z,A,B,C,w,h):            # üçgen ağı -> piksel başına (A,B,C) ; öndeki kazanır
    a=np.zeros((h,w),np.float32);b=np.zeros((h,w),np.float32);cc=np.zeros((h,w),np.float32);zb=np.full((h,w),-1e9,np.float32)
    n,m=X.shape
    for i in range(n-1):
        for j in range(m-1):
            for k in range(2):
                if k==0:p=((i,j),(i,j+1),(i+1,j))
                else:p=((i+1,j+1),(i+1,j),(i,j+1))
                x0,y0=X[p[0]],Y[p[0]];x1,y1=X[p[1]],Y[p[1]];x2,y2=X[p[2]],Y[p[2]]
                d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
                if abs(d)<1e-9 or not np.isfinite(d):continue
                xa=max(0,int(np.ceil(min(x0,x1,x2))));xb=min(w-1,int(np.floor(max(x0,x1,x2))));ya=max(0,int(np.ceil(min(y0,y1,y2))));yb=min(h-1,int(np.floor(max(y0,y1,y2))))
                for y in range(ya,yb+1):
                    for x in range(xa,xb+1):
                        u=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/d;v=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/d;q=1-u-v
                        if u<-1e-4 or v<-1e-4 or q<-1e-4:continue
                        z=q*Z[p[0]]+u*Z[p[1]]+v*Z[p[2]]
                        if z>zb[y,x]:
                            zb[y,x]=z;a[y,x]=q*A[p[0]]+u*A[p[1]]+v*A[p[2]];b[y,x]=q*B[p[0]]+u*B[p[1]]+v*B[p[2]];cc[y,x]=q*C[p[0]]+u*C[p[1]]+v*C[p[2]]
    return a,b,cc,zb>-1e8
def doku(lon,lat,olcek):             # olcek: ekranda derece başına piksel
    k=0 if olcek>8 else 1 if olcek>4.2 else 2;T=DOKU[k];w=T.shape[1]-2*PAD[k];s=w/360
    x=(np.mod(lon+180,360)*s-.5+PAD[k]).astype(np.float32);y=((90-lat)*s-.5).astype(np.float32)
    return cv2.remap(T,x,y,cv2.INTER_CUBIC if olcek>18 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
class Merc:                          # düz dünya haritası
    def __init__(s,lon0,my0,k,cx=540,cy=960):s.lon0,s.my0,s.k,s.cx,s.cy=lon0,my0,k,cx,cy;s.olcek=k
    def ileri(s,ll):
        l=(ll[:,0]-s.lon0+180)%360-180
        if len(l)>1:l=np.unwrap(l,period=360);l-=360*np.round(l.mean()/360)
        return np.c_[s.cx+l*s.k,s.cy-(merc(ll[:,1])-s.my0)*s.k]
    def ters(s,x,y):
        my=s.my0-(y-s.cy)/s.k;return (s.lon0+(x-s.cx)/s.k).astype(np.float32),gd(np.clip(my,-180,180)).astype(np.float32)
    def gecer(s,x,y):return (np.abs(s.my0-(y-s.cy)/s.k)<179.9)&(np.abs((x-s.cx)/s.k)<180)
class Laea:                          # alanları doğru gösteren görünüm; k: km başına piksel
    def __init__(s,lon0,lat0,k,cx=540,cy=760):s.c=(lon0,lat0);s.k,s.cx,s.cy=k,cx,cy;s.olcek=k*111
    def ileri(s,ll):
        l=(ll[:,0]-s.c[0])*D;a=ll[:,1]*D;q=s.c[1]*D;k=np.sqrt(2/np.maximum(1e-3,1+np.sin(q)*np.sin(a)+np.cos(q)*np.cos(a)*np.cos(l)))*RE*s.k
        return np.c_[s.cx+k*np.cos(a)*np.sin(l),s.cy-k*(np.cos(q)*np.sin(a)-np.sin(q)*np.cos(a)*np.cos(l))]
    def ters(s,x,y):return _laea((x-s.cx).astype(np.float32),(s.cy-y).astype(np.float32),s.c[0],s.c[1],RE*s.k)
    def gecer(s,x,y):return np.hypot(x-s.cx,y-s.cy)<1.99*RE*s.k
class Karisik:                       # iki izdüşüm arasında biçim değiştiren görünüm (kutu içindeki ağ ile)
    def __init__(s,A,B,u,kutu):s.A,s.B,s.u,s.kutu=A,B,u,kutu;s.olcek=le(A.olcek,B.olcek,u)
    def ileri(s,ll):return (1-s.u)*s.A.ileri(ll)+s.u*s.B.ileri(ll)
    def ters(s,x,y):
        a,b,c,d=s.kutu;lo,la=np.meshgrid(np.arange(a,b+.1,1.),np.arange(c,d+.1,1.));P=s.ileri(np.c_[lo.ravel(),la.ravel()]);x0,y0=x[0,0],y[0,0];dx=x[0,1]-x0
        A,B,_,_=_ag(((P[:,0]-x0)/dx).reshape(lo.shape),((P[:,1]-y0)/dx).reshape(lo.shape),np.zeros(lo.shape),lo,la,lo,x.shape[1],x.shape[0]);return A,B
class Acilan:                        # küre (u=0) -> düz Mercator haritası (u=1)
    def __init__(s,u,lon0,egim,R,cx,cy):s.u,s.lon0,s.eg,s.R,s.cx,s.cy=u,lon0,egim*(1-u)*D,R,cx,cy;s.c=max(1-u,1e-3);s.olcek=R*D
    def f(s,lo,la):
        l=lo*D;w=le(np.cos(la*D),1,s.u);x=s.R/s.c*np.sin(s.c*l)*w;z=s.R/s.c*(np.cos(s.c*l)-1)*w+s.R*(1-s.u)*w;y=s.R*le(np.sin(la*D),merc(la)*D,s.u)
        Y=y*np.cos(s.eg)-z*np.sin(s.eg);Z=y*np.sin(s.eg)+z*np.cos(s.eg);n=np.cos(s.c*l)*w
        nx,ny,nz=np.sin(s.c*l)*np.cos(la*D*(1-s.u)),np.sin(la*D*(1-s.u)),np.cos(s.c*l)*np.cos(la*D*(1-s.u));return s.cx+x,s.cy-Y,Z,ny*np.sin(s.eg)+nz*np.cos(s.eg)
    def ciz(s,im):
        lo,la=np.meshgrid(np.arange(-180,180.1,1.),np.concatenate([[-90,-88,-86.5],np.arange(-85,85.1,1.),[86.5,88,90]]));X,Y,Z,N=s.f(lo,la)
        a,b,n,ok=_ag(X,Y,Z,lo,la,N,W,H);c=doku(a+s.lon0,b,s.olcek).astype(np.float32);isik=le(.30+.85*np.sqrt(np.clip(n,0,1)),1.,s.u**2);c*=isik[...,None]
        al=cv2.GaussianBlur(ok.astype(np.float32),(3,3),0)*(cv2.erode(ok.astype(np.uint8),np.ones((3,3),np.uint8))*.5+.5)
        if s.u<.4:                   # atmosfer halkası
            q=np.hypot(XX-s.cx,YY-s.cy)-s.R;g=np.exp(-np.maximum(q,0)/26)*(q>-2)*.75*(1-s.u/.4);im[:]=np.clip(im+g[...,None]*np.array([255,170,90],np.float32),0,255)
        im[:]=np.clip(im*(1-al[...,None])+np.clip(c,0,255)*al[...,None],0,255).astype(np.uint8)
def zemin(im,V,koyu=1.,gri=0.):
    lo,la=V.ters(XX,YY);c=doku(lo,la,V.olcek)
    if gri>0:c=cv2.addWeighted(c,1-gri,cv2.merge([cv2.cvtColor(c,cv2.COLOR_BGR2GRAY)]*3),gri,0)
    if koyu<1:c=cv2.convertScaleAbs(c,alpha=koyu)
    g=V.gecer(XX,YY)
    if g.all():im[:]=c
    else:im[g]=c[g]
# --- ülkeler
G=json.load(open('veri/ulke50.json'))['features']
def sik(h,ad=1.):                    # uzun kenarları böl
    o=[]
    for a,b in zip(h[:-1],h[1:]):n=max(1,int(np.ceil(np.abs(b-a).max()/ad)));o.append(a+(b-a)*np.arange(n)[:,None]/n)
    return np.concatenate(o)
def alan(h):
    l,s=h[:,0]*D,np.sin(h[:,1]*D);return abs(np.sum((np.roll(l,-1)-l)*(np.roll(s,-1)+s)/2))*RE*RE
def pol(kosul,enaz=300.):
    o=[]
    for f in G:
        p=f['properties'];g=f['geometry']
        if not kosul(p):continue
        for i,q in enumerate([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
            h=np.array(q[0],float)
            if p['ADM0_A3']=='RUS' and 32<h[:,0].mean()<37 and 44<h[:,1].mean()<46.5:continue   # Kırım, Rusya'ya sayılmaz
            if alan(h)>=enaz:o.append(sik(h))
    return o
def merkez(P):v=sum(vek(h).mean(0)*alan(h) for h in P);return tuple(lonlat(v/np.linalg.norm(v)))
class Parca:
    def __init__(s,P,c=None):s.V=[vek(h) for h in P];s.c=c or merkez(P);s.b=max(range(len(P)),key=lambda i:alan(P[i]))
    def nokta(s,V,M,kal=0.,buyut=1.,kay=(0,0)):
        q=[V.ileri(lonlat(v if M is None else v@M.T)) for v in s.V];o=V.ileri(np.array([s.c]) if M is None else lonlat(vek(np.array([s.c]))@M.T))[0]
        if isinstance(V,Merc):        # hepsi aynı dünya kopyasında olsun
            for i in range(len(q)):q[i]=q[i]-[360*V.k*round((q[i][:,0].mean()-o[0])/(360*V.k)),0]
        k=buyut*(1+.05*kal);kk=np.array([kay[0],kay[1]-30*kal]);return [(p-o)*k+o+kk for p in q],o,k,kk
    def ciz(s,im,V,M=None,kal=0.,renk=None,ton=.16,cizgi=3.2,alfa=1.,buyut=1.,kay=(0,0),golge=True,parlak=1.12,dolu=True,kesik=False,cizalfa=1.):
        P,o,k,kk=s.nokta(V,M,kal,buyut,kay);A=np.concatenate(P);y=70
        x0,y0=np.floor(A.min(0)-y).astype(int);x1,y1=np.ceil(A.max(0)+y+50*kal).astype(int);x0,y0=max(0,x0),max(0,y0);x1,y1=min(W,x1),min(H,y1)
        if x1-x0<4 or y1-y0<4 or alfa<=0:return o+kk
        w,h=x1-x0,y1-y0;m=np.zeros((h,w),np.uint8)
        for p in P:cv2.fillPoly(m,[np.round((p-[x0,y0])*16).astype(np.int32)],255,cv2.LINE_AA,4)
        m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));R=im[y0:y1,x0:x1].astype(np.float32);mf=m.astype(np.float32)/255
        def kat(al,r):
            al=al[...,None];return R*(1-al)+np.asarray(r,np.float32)*al
        if golge and (kal>.02):
            d=int(12+42*kal);g=cv2.GaussianBlur(cv2.warpAffine(mf,np.float32([[1,0,6*kal],[0,1,d]]),(w,h)),(0,0),6+16*kal);R=kat(g*.62*min(1,kal*1.6)*alfa,(0,0,0))
        n=int(round(20*kal))
        if n>0:
            q=np.zeros((2*n+1,1),np.uint8);q[:n+1]=1;yan=cv2.dilate(mf,cv2.flip(q,0),anchor=(0,n));yan=cv2.dilate(mf,q);R=kat(yan*alfa,(26,34,42))
        if dolu:
            xx,yy=XX[y0:y1,x0:x1],YY[y0:y1,x0:x1];bx=(xx-kk[0]-o[0])/k+o[0];by=(yy-kk[1]-o[1])/k+o[1];lo,la=V.ters(bx,by)
            if M is not None:lo,la=_don(np.ascontiguousarray(lo.astype(np.float32)),np.ascontiguousarray(la.astype(np.float32)),M.astype(np.float32))
            c=doku(lo,la,V.olcek*k).astype(np.float32)*parlak
            if renk is not None:c=c*(1-ton)+np.array(renk,np.float32)*ton
            al=(mf*alfa)[...,None];R=R*(1-al)+np.clip(c,0,255)*al
        if cizgi>0 and renk is not None:
            r=int(np.ceil(cizgi));e=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));kn=cv2.GaussianBlur(cv2.subtract(cv2.dilate(m,e),cv2.erode(m,np.ones((3,3),np.uint8))),(3,3),0).astype(np.float32)/255
            if kesik:kn=kn*np.clip(3*np.sin((XX[y0:y1,x0:x1]+YY[y0:y1,x0:x1])*.21)+.8,0,1)
            R=kat(kn*alfa*cizalfa,renk)
        im[y0:y1,x0:x1]=np.clip(R,0,255).astype(np.uint8);return o+kk
    def cizgi(s,im,V,renk,kal=3,alfa=1.,M=None,buyut=1.,kesik=False):return s.ciz(im,V,M,renk=renk,cizgi=kal,alfa=alfa,buyut=buyut,golge=False,dolu=False,kesik=kesik)
# --- yazı
@functools.lru_cache(None)
def font(px,w=700):f=ImageFont.truetype('veri/rc.ttf',px);f.set_variation_by_axes([w]);return f
@functools.lru_cache(400)
def yazi_g(t,px,w=700,golge=9,ara=12):
    f=font(px,w);d=ImageDraw.Draw(Image.new('L',(4,4)));b=d.multiline_textbbox((0,0),t,font=f,anchor='la',align='center',spacing=ara);p=golge*4+30
    ww,hh=int(b[2]-b[0]+2*p),int(b[3]-b[1]+2*p);g=Image.new('L',(ww,hh),0);ImageDraw.Draw(g).multiline_text((p-b[0],p-b[1]),t,font=f,fill=255,align='center',spacing=ara)
    s=g.filter(ImageFilter.GaussianBlur(golge));s=np.minimum(230,np.asarray(s).astype(np.float32)*1.75);s=np.roll(s,5,0);return np.asarray(g).astype(np.float32)/255,s/255
def bas(im,g,s,x,y,renk=(255,255,255),alfa=1.):
    h,w=g.shape;x=int(round(x-w/2));y=int(round(y-h/2));a,b=max(0,-x),max(0,-y);c,d=min(w,W-x),min(h,H-y)
    if c<=a or d<=b:return
    R=im[y+b:y+d,x+a:x+c].astype(np.float32);S=(s[b:d,a:c]*alfa)[...,None];Q=(g[b:d,a:c]*alfa)[...,None];R=R*(1-S);R=R*(1-Q)+np.array(renk,np.float32)*Q;im[y+b:y+d,x+a:x+c]=np.clip(R,0,255).astype(np.uint8)
def yaz(im,t,x,y,px=70,renk=(255,255,255),alfa=1.,buyut=1.,w=700):
    if alfa<=0 or buyut<=.02:return
    g,s=yazi_g(t,px,w)
    if abs(buyut-1)>.004:g=cv2.resize(g,None,fx=buyut,fy=buyut,interpolation=cv2.INTER_AREA if buyut<1 else cv2.INTER_LINEAR);s=cv2.resize(s,(g.shape[1],g.shape[0]))
    bas(im,g,s,x,y,renk,alfa)
ALT=json.load(open('veri/altyazi.json'))
def altyazi(im,t,son,y=1440):
    i=[k for k,a in enumerate(ALT) if t>=a[0]-.04]
    if not i or t>son:return
    a=ALT[i[-1]];u=int((t-a[0]+.04)*30+1e-6);g,s=yazi_g(a[1],76)
    if u<4:                          # dikey bulanık geçiş
        n=[40,24,12,5][u];g=np.minimum(1,cv2.blur(g,(1,2*n+1))*[1.7,1.8,1.7,1.3][u]);s=np.minimum(.9,cv2.blur(s,(1,2*n+1))*1.1)
    bas(im,g,s,540,y)

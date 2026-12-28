# Harita Seni Yanıltıyor: 9 sahne. t = ses kaydının kendi zamanı (sn); video T0'dan başlar
import sys,subprocess
from motor import *
T0,SON=.18,38.36;N=int(round((SON-T0)*30))
GR,AF,RU,US,CN,IN,TR=(255,227,127),(70,200,255),(140,140,255),(255,178,110),(105,105,255),(120,225,140),(40,25,226)
kod=lambda *k:(lambda p:p['ADM0_A3'] in k)
grl=Parca(pol(kod('GRL')),(-42.4,73.));afr=Parca(pol(lambda p:p['CONTINENT']=='Africa',2000));rus=Parca(pol(kod('RUS'),1500));tur=Parca(pol(kod('TUR')))
usa=pol(kod('USA'),1500);ort=lambda h:h.mean(0)
P7=[('ABD',Parca([h for h in usa if -126<ort(h)[0]<-66 and 24<ort(h)[1]<50],(-97.,39.)),US,25.36),('ALASKA',Parca([h for h in usa if ort(h)[0]<-129 and ort(h)[1]>51],(-152.,64.)),US,25.5),
    ('CIN',Parca(pol(kod('CHN'),1500),(103.,36.)),CN,25.95),('HIND',Parca(pol(kod('IND'),1500),(79.,22.)),IN,26.3)]
YER=json.load(open('veri/yer.json'));C38=json.load(open('veri/parca38.json'))
def malan(P):                         # Mercator haritasındaki alan (ekvator ölçeğinde km2)
    t=0
    for h in P:
        l=np.unwrap(h[:,0],period=360)*D;y=merc(h[:,1])*D;t+=abs(np.sum((np.roll(l,-1)-l)*(np.roll(y,-1)+y)/2))*RE*RE
    return t
KG=float(np.sqrt(sum(alan(h) for h in pol(kod('GRL')))/malan(pol(kod('GRL')))))
VA=lambda s=6.2,lon=-8,ust=70:Merc(lon,166-(960-ust)/s,s)       # açılış görünümü: Grönland üstte, Afrika altta
def karart(im,a):
    if a>.004:im[:]=cv2.convertScaleAbs(im,alpha=1-a)
rng=np.random.default_rng(5);YIL=[(int(rng.integers(0,W)),int(rng.integers(0,H)),float(rng.random())) for _ in range(420)]
def uzay(im):
    g=np.linspace(0,1,H)[:,None,None];im[:]=np.clip(np.array([30,17,9])*(1-g)+np.array([14,8,5])*g,0,255).astype(np.uint8)
    for x,y,b in YIL:cv2.circle(im,(x,y),1 if b<.86 else 2,(int(110+130*b),)*3,-1,cv2.LINE_AA)
def isaret(im,x,y,u,v):               # eşittir -> eşit değil
    if u<=0:return
    k=geri(u);r=tuple(int(le(a,b,v)) for a,b in zip((255,255,255),(60,60,255)));L=int(62*k);d=int(26*k);kt=int(max(2,22*k))
    for renk,ek,oy in (((0,0,0),12,5),(r,0,0)):
        for s in(-1,1):cv2.line(im,(x-L,y+s*d+oy),(x+L,y+s*d+oy),renk,kt+ek,cv2.LINE_AA)
        if v>0:cv2.line(im,(int(x+34),int(y-78+oy)),(int(x+34-68*v),int(y-78+156*v+oy)),renk,kt+ek,cv2.LINE_AA)
def sayi(im,t,a,b,n,alt,x,y,px=210,bas_=1,renk=(255,255,255),bic=str):
    if t<a:return
    u=min(1,(t-a)/(b-a));k=bas_+(n-bas_)*u if u<1 else n;z=1+.16*np.exp(-((t-b)/.09)**2) if t>b-.25 else 1
    s=bic(k);yaz(im,s,x,y,px,renk,buyut=geri((t-a)/.22)*z);yaz(im,alt,x,y+px*.72,int(px*.34),(255,255,255),alfa=min(1,(t-a)/.2))
def daire_ciz(im,ileri,lon0,al):
    kat=im.copy();C=[]
    for la,ad in((-60,60),(-30,30),(0,30),(30,30),(60,60),(78,90)):
        for lo in np.arange(-8-180,172,ad):
            q=np.linspace(0,2*np.pi,49)[:-1];r=6.*D;v=np.stack([np.sin(r)*np.cos(q),np.sin(r)*np.sin(q),np.full(48,np.cos(r))],-1)@cerceve((0.,la)).T;p=lonlat(v);m=(lo-lon0+180)%360-180
            P,on=ileri(p[:,0]+m,p[:,1],m,la)
            if on<=.12 or P[:,0].max()<-50 or P[:,0].min()>W+50:continue
            I=[np.round(P*16).astype(np.int32)];cv2.fillPoly(kat,I,(40,150,255),cv2.LINE_AA,4);C.append((I,min(1,(on-.12)*4)))
    cv2.addWeighted(kat,.5*al,im,1-.5*al,0,im)
    for I,o in C:
        if al*o>.3:cv2.polylines(im,I,True,(90,190,255),3,cv2.LINE_AA,4)
def S1(im,t):
    V=VA(6.2+.05*(t-T0));zemin(im,V);g,a=ara(t,1.25,1.7),ara(t,1.85,2.3);karart(im,.34*max(g,a));s=9*np.exp(-(t-4.4)*5)*np.sin((t-4.4)*60) if t>4.4 else 0
    p=grl.ciz(im,V,parlak=1.,renk=GR if g>0 else None,ton=.10*g,kal=.55*g,cizalfa=g,kay=(s,0)) if g>0 else 0;q=afr.ciz(im,V,renk=AF,ton=.10*a,kal=.55*a,cizalfa=a,kay=(-s,0)) if a>0 else 0
    if g>0:yaz(im,'GRÖNLAND',p[0],p[1]+30,50,alfa=g)
    if a>0:yaz(im,'AFRİKA',q[0]-10,q[1]-40,58,alfa=a)
    isaret(im,470,770,(t-2.68)/.25,ara(t,4.38,4.6))
def S2(im,t):
    uzay(im);u=ara(t,5.62,7.15);V=VA(6.2+.05*5.1);karsi=Laea(18,2,.105,555,945);z=1+.012*(t-5.28)
    afr.ciz(im,Karisik(V,karsi,u,(-26,60,-40,40)),renk=AF,ton=.08,kal=.55,buyut=z);p=grl.ciz(im,Karisik(V,Laea(-42,72,.105,235,285),u,(-76,-8,58,84.5)),renk=GR,ton=.10,kal=.55,buyut=z,parlak=1.)
    yaz(im,'GRÖNLAND',p[0],le(p[1]+30,p[1]+178,u),int(50),alfa=1);yaz(im,'AFRİKA',le(710,560,u),le(1060,840,u),64)
    sayi(im,t,6.6,7.75,14,'KAT',745,235,230,1,AF,lambda k:str(int(round(k))))
def S3(im,t):
    uzay(im);u=ara(t,9.72,10.98);w=min(1,(t-8.22)/1.75);lon=-8-165*(1-w)**2.2;A=Acilan(u,lon,20,le(430,6.2/D,u),540,le(720,70+166*6.2,u));A.ciz(im)
    def il(lo,la,m,l):
        X,Y,Z,_=A.f(lo,la);n=A.f(np.array([m]),np.array([float(l)]))[3][0];return np.c_[X,Y],(n if A.c>.02 else 1)
    daire_ciz(im,il,lon,ara(t,8.3,8.7))
def S4(im,t):
    u=ara(t,12.3,14.0);s=le(6.2,9.4,u);V=VA(s,le(-8,-36,u),le(70,128,u));zemin(im,V)
    def il(lo,la,m,l):return V.ileri(np.c_[lo+V.lon0,la]),1
    k=ara(t,12.62,13.2)*(1-.55*ara(t,13.7,14.1));lat=gd(np.clip(V.my0-(YY[:,:1]-V.cy)/V.k,-180,180));a=(np.clip((lat-48)/30,0,1)*.5*k)[...,None];im[:]=np.clip(im*(1-a)+np.array([40,120,255])*a,0,255).astype(np.uint8)
    d=1-.75*ara(t,13.6,13.95);daire_ciz(im,il,V.lon0,d)
    g=ara(t,13.62,13.95)
    if g>0:
        karart(im,.3*g);grl.ciz(im,V,renk=(200,150,90),ton=.72*g,parlak=le(1,.35,g),golge=False,kesik=True,cizalfa=g*.9)
        v=ara(t,14.3,15.25);p=grl.ciz(im,V,parlak=1.,renk=GR,ton=.08,kal=.8*g,buyut=le(KG,1,v),alfa=g,kay=(0,le(60,0,v)))
        yaz(im,'GERÇEK BOYU',540,1235,60,GR,alfa=g*(1-ara(t,14.35,14.6)));yaz(im,'HARİTADAKİ BOYU',540,1235,60,(140,170,255),alfa=ara(t,14.75,15.0))
def S5(im,t):
    u=ara(t,16.85,18.7);V=Merc(le(-8,18,u),le(166-720/6.2,2,u),le(6.2,10.6,u),540,790);zemin(im,V);a=ara(t,16.7,17.2);karart(im,.28)
    afr.ciz(im,V,renk=AF,ton=.06*a,cizalfa=a,golge=False,parlak=le(.74,1.12,a));v=ara(t,16.5,18.55);k=ara(t,15.98,16.4)*(1-.85*ara(t,18.5,18.9))
    h=ara(t,15.98,16.25);grl.ciz(im,V,renk=(200,150,90),ton=.72,parlak=.35,golge=False,kesik=True,alfa=h,cizalfa=.9)
    c=(le(-42.4,17.,v),float(gd(le(merc(73.),merc(4.),v))));p=grl.ciz(im,V,tasi(grl.c,c),renk=GR,ton=.08,kal=k,parlak=1.)
    if t>18.9:
        for d in(0,.28):
            q=(t-18.9-d)/.7
            if 0<q<1:cv2.circle(im,(int(p[0]),int(p[1])),int(150+170*q),tuple(int(x*(1-q)+60*q) for x in GR),max(1,int(7*(1-q))),cv2.LINE_AA)
        yaz(im,'GRÖNLAND',p[0]+4,p[1]+185,44,alfa=ara(t,18.9,19.1))
    yaz(im,'AFRİKA',540,330,64,alfa=ara(t,18.5,18.9))
def S6(im,t):
    u=ara(t,21.15,22.95);V=Merc(le(102,18,u),le(54.4,2,u),le(5.75,10.4,u),540,le(720,820,u));zemin(im,V);karart(im,.28);a=ara(t,21.9,22.6)
    if a>0:afr.ciz(im,V,renk=AF,ton=.06,cizalfa=a,golge=False,parlak=le(.74,1.12,a))
    g=ara(t,20.17,20.6);k=.45*g+.55*ara(t,20.85,21.2)-.88*ara(t,22.85,23.3);v=ara(t,21.2,22.95)
    h=ara(t,20.85,21.15);rus.ciz(im,V,renk=(190,150,170),ton=.6,parlak=.35,golge=False,kesik=True,alfa=h,cizalfa=.9)
    c=(le(rus.c[0],19.,v),float(gd(le(merc(rus.c[1]),merc(6.),v))));p=rus.ciz(im,V,tasi(rus.c,c),renk=RU,ton=.14*g,kal=k,cizalfa=g);yaz(im,'RUSYA',p[0],p[1]-le(0,10,v),66,alfa=g)
    yaz(im,'AFRİKA',le(540,590,1),1105,60,alfa=ara(t,22.9,23.2));sayi(im,t,23.3,24.05,1.8,'KAT',540,205,190,1.,AF,lambda k:f'{k:.1f}'.replace('.',','))
CY=838;VK=Laea(18,2,.13,540,CY)
_z={}
def koyu_afrika(V,ad,koyu=.40):
    if ad not in _z:
        b=np.zeros((H,W,3),np.uint8);zemin(b,V,koyu,.35);afr.ciz(b,V,renk=AF,ton=.05,golge=False,parlak=1.25);_z[ad]=b
    return _z[ad].copy()
def S7(im,t):
    im[:]=koyu_afrika(VK,'s7')
    for ad,p,r,b in P7:
        if t<b:continue
        g=ara(t,b,b+.5);x,y,a=YER[ad];lo,la=VK.ters(np.array([[540+x*.13]]),np.array([[CY+y*.13]]));o=p.ciz(im,VK,tasi(p.c,(float(lo[0,0]),float(la[0,0])),np.degrees(a)),renk=r,ton=.42,kal=1.2*(1-g)+.12,alfa=min(1,(t-b)/.25))
        e={'ABD':'ABD','CIN':'ÇİN','HIND':'HİNDİSTAN'}.get(ad)
        if e:yaz(im,e,*o,(62 if ad!='HIND' else 42),alfa=g)
    X0,X1,Y0,Y1=80,1000,165,235;cv2.rectangle(im,(X0-6,Y0-6),(X1+6,Y1+6),(12,10,10),-1);x=X0;L=(X1-X0)/30.
    for b,m,r in((25.4,9.4,US),(25.95,9.4,CN),(26.3,3.2,IN)):
        w=m*L*ara(t,b,b+.5);cv2.rectangle(im,(int(x),Y0),(int(x+w),Y1),tuple(int(q*.92) for q in r),-1);x+=w
    n=ara(t,27.95,28.25)
    if n>0:
        q=.55+.45*np.sin((t-27.95)*9);cv2.rectangle(im,(int(x)+3,Y0),(X1,Y1),tuple(int(c*(.25+.3*q)*n) for c in AF),-1)
    cv2.rectangle(im,(X0-4,Y0-4),(X1+4,Y1+4),AF,5,cv2.LINE_AA);yaz(im,'AFRİKA: 30 MİLYON KM²',540,112,50,AF)
    yaz(im,'22 MİLYON KM²',X0+11*L,200,46,alfa=ara(t,27.1,27.35));yaz(im,'YER KALDI',X0+26*L,200,44,AF,alfa=n)
c38=np.array(C38['c']);w38=np.array(C38['w']);_h=None
def hucre():
    global _h
    if _h is None:
        V=VK;m=np.zeros((H,W),np.uint8)
        for v in afr.V:cv2.fillPoly(m,[np.round(V.ileri(lonlat(v))*16).astype(np.int32)],255,cv2.LINE_AA,4)
        m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));x,y=(XX-540)/.13,(YY-CY)/.13;en=np.full((H,W),1e18,np.float32);e=np.zeros((H,W),np.int16)
        for i in range(38):d=((x-c38[i,0])**2+(y-c38[i,1])**2-w38[i]).astype(np.float32);q=d<en;en[q]=d[q];e[q]=i
        s=np.zeros((H,W),np.uint8);s[:,1:]|=(e[:,1:]!=e[:,:-1]);s[1:]|=(e[1:]!=e[:-1]);s=cv2.GaussianBlur(cv2.dilate(s*255,np.ones((3,3),np.uint8)),(3,3),0)
        b=np.argmin(np.hypot(c38[:,0]-1500,c38[:,1]+2300));sira=np.argsort(np.hypot(*(c38-c38[b]).T));no=np.empty(38,int);no[sira]=np.arange(38)
        mk=[np.array([XX[(e==i)&(m>127)].mean(),YY[(e==i)&(m>127)].mean()]) for i in range(38)]
        k=Laea(*tur.c,1.,0,0);ik=[k.ileri(lonlat(v)) for v in tur.V];_h=(m.astype(np.float32)/255,no[e],s.astype(np.float32)/255,[mk[i] for i in sira],ik,sira)
    return _h
def S8(im,t):
    u=ara(t,30.42,31.3);V=Laea(le(35.3,18,u),le(37.5,2,u),.44*(.13/.44)**u,540,le(720,CY,u))
    if u<1:zemin(im,V,le(.62,.40,u),.35*u);a=ara(t,30.6,31.2);afr.ciz(im,V,renk=AF,ton=.05,golge=False,cizalfa=a,parlak=le(.62,1.25,a))
    else:im[:]=koyu_afrika(V,'s8')
    m,no,ks,mk,ik,sira=hucre();g=ara(t,29.44,29.9);v=ara(t,30.45,31.3);lo,la=VK.ters(mk[0][None,None,0],mk[0][None,None,1]);c=(le(tur.c[0],float(lo[0,0]),v),le(tur.c[1],float(la[0,0]),v));n=(t-31.3)/1.12*37+1 if t>=31.3 else 0
    if n>0:
        f=np.clip(n-no,0,1).astype(np.float32)*m;ton=(((no*7)%5)/5.).astype(np.float32);r=np.stack([le(38,62,ton),le(22,48,ton),le(196,238,ton)],-1);al=(f*.86)[...,None];q=im*(1-al)+r*al;s=(ks*f)[...,None];im[:]=np.clip(q*(1-s)+255*s,0,255).astype(np.uint8)
        for i in range(38):
            z=geri((n-i)/3.)
            if n>i and z>.05:cv2.fillPoly(im,[np.round((h*(.036 if mk[i][0]>940 and mk[i][1]>1000 else .054)*z+mk[i])*16).astype(np.int32) for h in ik],(255,255,255),cv2.LINE_AA,4)
    s=1-ara(t,31.3,31.55)
    if s>0:p=tur.ciz(im,V,tasi(tur.c,c),renk=(255,255,255),ton=0,cizgi=4,kal=.9*g*(1-.6*v),alfa=s) if g<.02 else tur.ciz(im,V,tasi(tur.c,c),renk=TR,ton=.50*g,cizgi=4.5,kal=.9*g*(1-.6*v),alfa=s);yaz(im,'TÜRKİYE',*p,int(84),buyut=le(1,.36,v),alfa=g*s)
    if n>0:sayi(im,t,31.3,32.42,38,'TÜRKİYE',540,128,190,1,(255,255,255),lambda k:str(int(k)))
ULK=None
def ulkeler():
    global ULK
    if ULK is None:
        ULK=[]
        for f in G:
            k=f['properties']['ADM0_A3']
            if k=='ATA':continue
            P=[h for h in pol(kod(k),2500)]
            if P:p=Parca(P);p.kt=min(1.,float(np.sqrt(sum(map(alan,P))/malan(P))));p.top=sum(map(alan,P));ULK.append(p)
        ULK.sort(key=lambda p:-p.top)
    return ULK
def S9(im,t):
    u=ara(t,33.1,35.3);V=Merc(le(-8,14,u),le(166-650/6.2,50,u),6.2*(3.75/6.2)**u,540,720);y0,y1=int(le(0,720-122*3.75,u)),int(le(H,720+122*3.75,u));zemin(im,V);v=ara(t,35.85,37.35)
    if v>0:
        if 'h' not in _z:
            m=np.zeros((H,W),np.uint8)
            for p in ulkeler():
                for h in p.nokta(V,None)[0]:cv2.fillPoly(m,[np.round(h*16).astype(np.int32)],255,cv2.LINE_AA,4)
            k=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));kn=cv2.GaussianBlur(cv2.morphologyEx(k,cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8)),(3,3),0);_z['h']=(cv2.GaussianBlur(cv2.dilate(k,np.ones((3,3),np.uint8)),(3,3),0).astype(np.float32)/255,kn.astype(np.float32)/255)
        k,kn=_z['h'];q=min(1,v*6);al=(k*q)[...,None];b=cv2.convertScaleAbs(im,alpha=le(1,.62,min(1,v*3)));x=b*(1-al)+np.array([74,40,22])*al;s=(kn*.75*q)[...,None];im[:]=np.clip(x*(1-s)+np.array([230,170,110])*s,0,255).astype(np.uint8)
        for p in ulkeler():p.ciz(im,V,buyut=le(1,p.kt,v),renk=(235,235,235),ton=0,cizgi=1,cizalfa=.55*q,golge=False,parlak=le(1,1.18,v))
    if u>0:
        im[:y0]=(20,12,8);im[y1:]=(20,12,8)
        if y0>4:cv2.rectangle(im,(-9,y0),(W+9,y1),(235,235,235),6,cv2.LINE_AA)
    yaz(im,'HARİTADA GÖRDÜĞÜN',540,170,58,alfa=ara(t,34.2,34.6)*(1-ara(t,35.8,36.0)));yaz(im,'GERÇEK BOYUTLAR',540,170,64,AF,alfa=ara(t,36.45,36.8))
SAHNE=[(T0,S1),(5.28,S2),(8.22,S3),(11.1,S4),(15.8,S5),(19.95,S6),(25.1,S7),(29.3,S8),(33.08,S9)]
def kare(n):
    t=T0+n/30;im=np.zeros((H,W,3),np.uint8);b,f=[x for x in SAHNE if t>=x[0]-1e-6][-1];f(im,t)
    z=1+(.004*(t-25.1) if f is S7 else .012*max(0,t-23.3) if f is S6 else 0)      # duran görüntüde yavaş yaklaşma
    if z>1.0005:im=cv2.warpAffine(im,np.float32([[z,0,540*(1-z)],[0,z,760*(1-z)]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    if any(b-.05<=q[0]-.04<=t+1e-6 for q in ALT):altyazi(im,t,38.1)               # önceki sahnenin yazısı yeni sahneye taşmasın
    g,s=yazi_g('Görüntü: NASA · Natural Earth',28,600,4);bas(im,g,s,212,1790,alfa=.8);return im
if __name__=='__main__':
    if sys.argv[1]=='k':
        T=list(map(float,sys.argv[2].split(',')));o=np.zeros((960,540*len(T),3),np.uint8)
        for i,t in enumerate(T):o[:,i*540:(i+1)*540]=cv2.resize(kare(int(round((t-T0)*30))),(540,960),interpolation=cv2.INTER_AREA)
        cv2.imwrite(f'/tmp/kon_{sys.argv[2].split(",")[0]}.jpg',o,[1,88])
    else:
        a,b=map(int,sys.argv[2].split('-'));b=min(b,N);p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','16','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-threads','1',sys.argv[3]],stdin=subprocess.PIPE)
        for n in range(a,b):p.stdin.write(kare(n).tobytes())
        p.stdin.close();sys.exit(p.wait())

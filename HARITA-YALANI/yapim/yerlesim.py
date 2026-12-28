# ABD+Çin+Hindistan'ı Afrika'nın içine en az taşma/çakışmayla yerleştir; Afrika'yı 38 eşit alana böl
import json,sys,time,cv2,numpy as np
cv2.setNumThreads(1);R=6371.
def laea(p,c):
    l=np.radians(p[:,0]-c[0]);a=np.radians(p[:,1]);q=np.radians(c[1]);k=np.sqrt(2/(1+np.sin(q)*np.sin(a)+np.cos(q)*np.cos(a)*np.cos(l)))
    return np.c_[R*k*np.cos(a)*np.sin(l),-R*k*(np.cos(q)*np.sin(a)-np.sin(q)*np.cos(a)*np.cos(l))]
G=json.load(open('veri/ulke50.json'))['features']
def pol(k,kut=None):
    o=[]
    for f in G:
        if k(f['properties']):
            g=f['geometry']
            for p in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
                h=np.array(p[0],float)
                if kut is None or (kut[0]<h[:,0].mean()<kut[1] and kut[2]<h[:,1].mean()<kut[3]):o.append(h)
    return o
C=(18.,2.);px=40.;N=230
def mask(L,m=1.):
    a=np.zeros((N,N),np.uint8)
    for h in L:cv2.fillPoly(a,[np.round((h/px+N/2)*16).astype(np.int32)],1,shift=4)
    return a
af=mask([laea(h,C) for h in pol(lambda p:p['CONTINENT']=='Africa')]);af=cv2.morphologyEx(af,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
def pc(c,kut):
    L=[laea(h,c) for h in pol(lambda p:p['ADM0_A3']==kut[0],kut[1])];return [h for h in L if cv2.contourArea(h.astype(np.float32))>3000]
PR={'ABD':((-97.,39.),('USA',(-126,-66,24,50))),'ALASKA':((-152.,64.),('USA',(-180,-129,51,72))),'CIN':((103.,36.),('CHN',None)),'HIND':((79.,22.),('IND',None))}
K=list(PR);P=[pc(*PR[k]) for k in K]
if sys.argv[1]=='yer':
    TOP=sum(int(mask(L).sum()) for L in P);print('parçalar toplam',round(TOP*px*px/1e6,2),[len(L) for L in P],flush=True)
    rng=np.random.default_rng(int(sys.argv[2]));lim=[50,180,75,60]
    def skor(s):
        t=np.zeros((N,N),np.uint8)
        for (x,y,a),L in zip(s,P):
            c,q=np.cos(a),np.sin(a);M=np.array([[c,q],[-q,c]]);t+=mask([h@M+[x,y] for h in L])
        # tuvalden kaçan alan ağır cezalı
        return int(3*max(0,TOP-int(t.sum()))+(t[af==0]>0).sum()*1.0+np.maximum(t.astype(int)-1,0).sum()*1.5)+sum(.15*abs(np.degrees(z[2])) for z in s)
    en=None;t0=time.time()
    while time.time()-t0<50:
        s=np.array([[rng.uniform(-2500,1500),rng.uniform(-3000,2500),np.radians(rng.uniform(-l,l))] for l in lim]);v=skor(s);T=300.;b=time.time()
        while time.time()-b<12:
            u=s.copy();i=rng.integers(4);f=max(.05,T/300);u[i,:2]+=rng.normal(0,700*f+40,2);u[i,2]=np.clip(u[i,2]+rng.normal(0,.6*f+.03),-np.radians(lim[i]),np.radians(lim[i]))
            if rng.random()<.1:j=rng.integers(4);u[[i,j],:2]=u[[j,i],:2]
            w=skor(u)
            if w<v or rng.random()<np.exp((v-w)/max(T*.25,.5)):s,v=u,w
            T=300*(1-(time.time()-b)/12)**2
            if en is None or v<en[0]:en=(v,s.copy())
    print(en[0],round(en[0]/af.sum()*100,1),'%',af.sum()*px*px/1e6);json.dump([en[0],dict(zip(K,en[1].tolist()))],open(f'/tmp/yer{sys.argv[2]}.json','w'))
else:
    # 38 eşit alan: ağırlıklı (power) Voronoi
    y,x=np.nonzero(af);Q=np.c_[x,y].astype(float);n=38;rng=np.random.default_rng(3);c=Q[rng.choice(len(Q),n,False)];w=np.zeros(n);hed=len(Q)/n
    for it in range(1500):
        d=((Q[:,None]-c[None])**2).sum(2)-w[None];e=d.argmin(1);s=np.bincount(e,minlength=n);w+=(hed-s)*.25*(1 if it<1000 else .4)
        if it<900:c=np.array([Q[e==i].mean(0) if s[i] else Q[rng.integers(len(Q))] for i in range(n)])
    print('parça alanı oranı',round(s.min()/hed,2),round(s.max()/hed,2));json.dump({'c':((c-N/2+.5)*px).tolist(),'w':(w*px*px).tolist()},open('veri/parca38.json','w'))

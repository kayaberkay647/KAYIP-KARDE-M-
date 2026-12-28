# Altyazı parçalarının zamanları: cümle içinde hece oranı + en yakın enerji çukuru
import wave,json,re,sys,numpy as np
w=wave.open(sys.argv[1]);x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
h=80;r=20*np.log10(np.array([np.sqrt(np.mean(x[i*h:(i+1)*h]**2)) for i in range(len(x)//h)])+1e-6);r=np.convolve(r,np.ones(7)/7,'same')
S=[(.28,3.51,["Haritaya Bakınca","Grönland'ı","Afrika Kadar","Büyük Sanıyorsun"]),(3.81,5.09,["ama Harita","Seni Yanıltıyor"]),
(5.48,8.03,["Gerçekte Afrika","Grönland'ın","On Dört Katı"]),(8.42,10.84,["Çünkü Dünya Yuvarlak","Harita İse Düz"]),
(11.37,15.45,["Yuvarlağı Düzleştirince","Kutuplara Yakın Yerler","Olduğundan Çok Daha","Büyük Görünüyor"]),
(15.94,18.67,["Grönland'ı Tutup","Afrika'nın Üzerine","Getirseydin"]),(18.89,19.71,["Küçücük Kalırdı"]),
(20.17,22.1,["Rusya Bile","Sandığın Kadar\nBüyük Değil"]),(22.54,24.7,["Afrika, Rusya'nın","Neredeyse İki Katı"]),
(25.36,29.14,["ABD, Çin ve","Hindistan'ı","Toplasan Bile","Bir Afrika Etmiyor"]),(29.44,30.47,["Peki ya Türkiye?"]),
(30.86,32.97,["Afrika","Otuz Sekiz Türkiye","Büyüklüğünde"]),(33.2,35.5,["Yani Yıllardır","Baktığın O Harita"]),(35.71,37.75,["Sana Dünyayı","Hiç Olduğu Gibi","Göstermedi"])]
hc=lambda s:len(re.findall('[aeıioöuüâî]',s.replace('I','ı').replace('İ','i').lower()))+(2 if 'ABD' in s else 0)
out=[]
for a,b,P in S:
    n=np.array([hc(p) for p in P],float);c=np.cumsum(n)/n.sum();t=[a]
    for q in c[:-1]:
        m=a+(b-a)*q;i=int((m-.13)*200);j=int((m+.13)*200);k=np.arange(i,j);t.append(round((i+int(np.argmin(r[i:j]+6*((k/200-m)/.13)**2)))/200,3))
    out+=[(round(u,3),p) for u,p in zip(t,P)]
json.dump(out,open('veri/altyazi.json','w'),ensure_ascii=False,indent=0)
for o in out:print(o[0],o[1].replace('\n',' / '),end=' · ')

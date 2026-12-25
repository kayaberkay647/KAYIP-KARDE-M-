# MECNUN VE NAMAZ KILAN ADAM

Mecnun, Leylâ'sının peşinde çölde yürürken namaz kılan bir adamın önünden geçer. Adam namazını bozup hesap sorar; Mecnun'un cevabı gönle dokunur. Tarihî havada, gün batımından yıldızlı geceye akan bir çölde geçer.

- **Yeni çizim:** kaynak video hazır bir çizgi filmdi. Karakterler, mekânlar ve çekimler sıfırdan tasarlandı; kaynaktan görüntü alınmadı.
- **Leylâ** yalnız arkadan, serapta kaybolan bir siluet olarak görünür.
- **Ağız:** adam ve Mecnun yalnız kendi sözlerinde konuşur; "diyor" denirken ağızlar kapalıdır.
- **Süre:** 26.3 sn anlatım (orijinal ses) + 6 sn kapanış. Kaynağın kendi müziği kapanışta kısılarak sürer. Altyazı fontu Alegreya (OFL).
- **Kapanış:** yıldızların altında yeniden namaz, "Gönlünü uyandıran nice söz seni bekliyor" ve TAKİP ET levhası.

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | gün batımı, Mecnun kum tepesinde Leylâ'nın serabını izler | açılış |
| 5.3 | âşık bakışı, eli göğsünde | sis |
| 7.4 | çadırın önünde namaz, Mecnun önünden geçer | içeri süzülme |
| 10.1 | adam namazını bozar | odak |
| 11.5 | "Namaz kılan adamın önünden geçilir mi?" | odak |
| 14.5 | "Leylâ'nın aşkı benim gözümü kör etti"; akşam geceye döner | sis |
| 18.2 | samanyolunun altında iki kişi, göğü gösteren el | göğe yükselme |
| 21.4 | nurun içinde namaz; Mecnun silinip giden bir gölge | ışık |
| 24.9 | adam başını eğer, gözü yaşarır | sis |
| 26.6 | kapanış: yıldızlı çölde namaz, takip levhası | sis |

## Çıktı
- `cikti/mecnun_ve_namaz.mp4`: 32.3 sn (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```

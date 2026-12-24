# 3 İŞARET

"Allah bir kulunu sevdiğinde üç işaret verir": dünya gözünde küçülür, insanların gerçek yüzü görünür, yalnızlık bir korumaya dönüşür. Günümüzde yaşayan genç bir yolcunun hikâyesi olarak anlatılır.

- **Anlatıcı görünmez.** Kaynak videodaki kişi, isim, logo ve gömülü altyazı kullanılmadı. Karakterler özgündür.
- **Ağız:** bütün sözler anlatıma aittir; hiçbir karakterin ağzı konuşur gibi oynamaz.
- **Süre:** 70.4 sn anlatım (orijinal ses) + 6 sn kapanış. Altyazı fontu Nunito (OFL).
- **Kapanış:** sabah tepesinde yan yana dostlar, "Yalnız değilsin, biz buradayız" ve TAKİP ET düğmesi. Bu bölümdeki rüzgâr, kuş ve çan sesleri bilgisayarda üretilmiştir.

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | yıldızlı tepe: üç ışık sırayla yanar | açılış |
| 3.4 | 1. işaret: kucağındaki dünya avuç içi kadar küçülür | odak |
| 6.8 | gece masa başı: ev, araba, para, telefon, kupa dertleri | odak |
| 8.8 | yuvarlanan altının peşinde koşu | içeri süzülme |
| 10.0 | uykusuz gece; köpükler uzaklaşıp söner, huzurla uyur | odak |
| 13.8 | camdan kalp boşalır, sonra yukarıdan gelen ışıkla dolar | odak |
| 22.3 | kumdan ev, araba ve kupayı dalga siler | ışık |
| 24.8 | seccadede dua | ışık |
| 27.9 | yol ayrımı, başının üstünde yağmur bulutu | odak |
| 31.5 | 2. işaret: gülen maskeler iner | dışarı açılma |
| 35.1 | maskeliler yolda uzaklaşır | odak |
| 38.2 | gece yolu: lambalar tek tek yanar, ufukta cami | odak |
| 43.7 | bankta dostlar bir bir silinir, gökyüzü kalır | odak |
| 48.1 | 3. işaret: kalabalığın ortasında tek başına | içeri süzülme |
| 50.7 | kafede gülenler arasında sessiz | odak |
| 53.3 | yavaş yavaş uzaklaşma | çiçek yaprakları |
| 56.2 | yağmurda ışıktan kubbenin altında huzur | odak |
| 60.7 | sis dağılır, güneş doğar | odak |
| 65.9 | boy aynası | odak |
| 67.9 | gözlerini kapatıp içine bakar, kalpte gün doğumu | odak |
| 70.4 | kapanış: dostlar, takip düğmesi | ışık |

## Çıktı
- `cikti/uc_isaret.mp4`: 76.4 sn (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```

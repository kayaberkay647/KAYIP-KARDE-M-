# ÇABUK SİNİRLENENLER (GÜNÜMÜZ)

`CABUK-SINIRLENENLER` videosunun günümüzde, bir mahallede geçen hâli: camı kırılınca parlayan, bağıran, elleri titreyen; ama öfkesi bir anlık, kalbi tertemiz bir komşu.

- **Anlatıcı görünmez.** Kaynak videodaki kişi, isim, logo ve gömülü altyazı kullanılmadı. Karakterler özgündür.
- **Ağız:** bütün sözler anlatıma aittir; komşu yalnız "bağırır, çağırır" denirken bağırır.
- **Süre:** 26.4 sn anlatım (orijinal ses) + 5.8 sn kapanış. Altyazı fontu Nunito (OFL).
- **Kapanış:** gün batımında çiçekli tepe, "Kalbi temiz olanlar burada buluşuyor" ve TAKİP ET düğmesi. Bu bölümdeki rüzgâr, kuş ve çan sesleri bilgisayarda üretilmiştir.

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | mahalle: kaşları çatık komşu, dostu omzuna dokunur | açılış |
| 3.2 | top camı kırar, komşu pencerede belirir | içeri süzülme |
| 5.3 | bağırıp çağırır, kulaklarından buhar çıkar | içeri süzülme |
| 7.0 | elleri titrer, çay bardağı tıngırdar | odak |
| 9.3 | göğsündeki kalp açılır: çiçekli tepe, çocuklar, kelebekler | odak |
| 12.6 | "en kötü plan": ozalitten çıkan minik öfke bulutu kelebeğe dönüşür | odak |
| 16.9 | akşamüstü: topu çocuklara kendi eliyle getirir | içeri süzülme |
| 20.1 | yağmurda yavru kediye şemsiyesini tutar | odak |
| 21.9 | dostuna ve çocuklara sarılır | dışarı açılma |
| 24.4 | parkta maç: kaleci komşu gol yer, herkes güler | çiçek yaprakları |
| 26.6 | kapanış: gün batımı, takip düğmesi | ışık |

## Çıktı
- `cikti/cabuk_sinirlenenler_gunumuz.mp4`: 32.2 sn (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```

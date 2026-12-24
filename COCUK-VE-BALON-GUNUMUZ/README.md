# ÇOCUK VE BALON (GÜNÜMÜZ)

`COCUK-VE-BALON` hikâyesinin günümüzde, bir oyun parkında geçen hâli: Allah'tan bir balon isteyen çocuk, balonu getiren amcaya "Sen Allah dostu olmalısın" der.

- **Anlatıcı görünmez.** Kaynak videodaki kişi, isim, logo ve gömülü altyazı kullanılmadı. Karakterler özgündür.
- **Ağız:** çocuk ve amca yalnız kendi sözlerinde konuşur, anlatım sırasında ağızlar kapalıdır.
- **Süre:** 35.2 sn anlatım (orijinal ses) + 6.0 sn kapanış. Altyazı fontu Nunito (OFL).
- **Kapanış:** gün batımında çiçekli tepe, gökyüzüne yükselen balonlar, "İçindeki çocuğu kaybetme" ve TAKİP ET düğmesi. Bu bölümdeki rüzgâr, kuş ve çan sesleri bilgisayarda üretilmiştir.

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | oyun parkı, salıncakta sallanan çocuk | açılış |
| 2.8 | salıncak, yakın | içeri süzülme |
| 4.3 | elinde kırmızı balonla gelen amca | odak |
| 6.2 | amca eğilip balonu uzatır | odak |
| 7.5 | ip büyük elden küçük ele geçer | odak |
| 8.6 | balonuyla zıplayan çocuk | dışarı açılma |
| 10.9 | gözlerinde balonun yansıması | içeri süzülme |
| 12.4 | "Amca, sen Allah dostu musun?" | odak |
| 15.0 | "İnşallah yavrum, ama nereden geldi aklına?" | odak |
| 18.2 | "Ben bir balon istediğimi" | odak |
| 19.6 | gece, odasında dua; dua ışık olup pencereye yükselir | odak |
| 21.7 | yıldızlar balona dönüşür, gece sabaha | odak |
| 23.5 | "Sen Allah dostu olmalısın" | odak |
| 25.1 | balonuna sarılan çocuk | içeri süzülme |
| 27.2 | ulu ağacın altında, ışığın içinde | ışık |
| 29.1 | balonuyla koşan çocuk | çiçek yaprakları |
| 32.7 | amcayla el ele | odak |
| 35.2 | kapanış: gün batımı, balonlar, takip düğmesi | ışık |

## Çıktı
- `cikti/cocuk_ve_balon_gunumuz.mp4`: 41.2 sn (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```

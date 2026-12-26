# ANADIR ANA

Doğumdan hemen sonra vefat eden bir ana ve onun yanağına sokulan yenidoğan yavrusu. Yavru ağlarken ananın kapalı gözlerinden de yaş süzülür. Günümüzde, akşam vakti bir hastanede geçer; vefat eden ana saygıyla, uyur gibi gösterilir.

- **Anlatıcı görünmez.** Karakterler özgündür, gerçek kişilere benzetilmedi.
- **Vefat eden ana:** saygıyla, yüzü örtülmeden, uyur gibi gösterilir; doğum anı gösterilmez.
- **Ağız:** hikâyenin tamamı anlatım olduğu için kimsenin ağzı konuşmaz; yalnız yavru ağlar.
- **Koku:** ananın kokusu, yataktan yavruya süzülen ipeksi çizgiler ve taç yapraklarla anlatılır.
- **Kapanış:** yıldızlı tepede babası ve yavrusu; "Kalbine dokunduysa yanımızda kal" ve TAKİP ET levhası.
- **Mekânlar:** akşam vakti hastane, uzun koridor, loş ve sıcak ışıklı hasta odası, yıldızlı tepe.
- **Süre:** 58.6 sn anlatım (orijinal ses) + 6.2 sn TAKİP ET kapanışı. Altyazı fontu Nunito (OFL).

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | "Hastanede bir ana doğum yapıyor," | açılış |
| 2.6 | "doğumdan hemen sonra"  (hemşirenin kucağında yenidoğan) | sis |
| 5.2 | "ana vefat ediyor."  (nabız çizgisi düzleşir, ışık söner; ana uyur gibi) | ışık |
| 9.1 | "Vefat eden ananın kokusunu yavru duysun diye," | sis |
| 14.2 | "o yavruyu, yeni dünyaya gelmiş" | sis |
| 18.4 | "o yavruyu anasının yanına getirdiler." | sis |
| 22.1 | "Ve birçok kamera buna şahitlik yapıyor." | sis |
| 25.7 | "Birçok insan şahittir bu meseleye." | sis |
| 28.4 | "O yeni doğmuş yavru," | sis |
| 30.8 | "o ölmüş anasının yüzüne yapışıyor," | sis |
| 34.4 | "o elleriyle anasından tutunuyor." | sis |
| 38.4 | "Ayırmaya çalışıyorlar ama zordur." | sis |
| 41.5 | "Ve hıçkıra hıçkıra yavru ağlıyor" | sis |
| 44.1 | "ama bir şey daha oluyor."  (yanındakiler donakalır) | sis |
| 47.0 | "Ağlayan yavru ama bir taraftan da ölen ana," | sis |
| 51.0 | "ananın da gözlerinden yaşlar boşanıyor." | sis |
| 55.4 | "Anadır ana." | ışık |
| 58.6 | kapanış: yıldızlı tepede baba ve yavrusu | ışık |

## Çıktı
- `cikti/anadir_ana.mp4`: 64.8 sn (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```

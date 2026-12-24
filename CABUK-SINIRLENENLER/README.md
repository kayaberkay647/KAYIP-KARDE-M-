# ÇABUK SİNİRLENENLER

"Çabuk sinirlenen insanların kıymetini bilin": hemen kızar, bağırır, elleri titrer; ama kalbinde kötülük yoktur. Bir bakırcı ustası ile çırağının hikâyesi üzerinden anlatılır.

- **Anlatıcı görünmez.** Kaynak videodaki kişi, isim, logo ve gömülü altyazı kullanılmadı. Karakterler özgündür.
- **Ağız:** bütün sözler anlatıma aittir. Usta yalnız "bağırır, çağırır" denirken bağırır; başka kimsenin ağzı konuşur gibi oynamaz.
- **Süre:** 26.4 sn anlatım (orijinal ses korunur) + 5.8 sn kapanış. Altyazı fontu Alegreya (OFL).
- **Kapanış:** gün batımında çarşının damı, "Kalbi temiz olanlar burada buluşuyor" ve TAKİP ET levhası. Bu bölümdeki rüzgâr, kuş ve çan sesleri bilgisayarda üretilmiştir.

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | çarşıda kaşları çatık usta, omzuna dokunan eski dostu | suluboya açılış |
| 3.2 | çırağın elindeki bakır kule devrilir | kadife perde |
| 5.3 | "bağırır, çağırır" | içeri süzülme |
| 7.0 | titreyen eller, çalkalanan kahve | odak |
| 9.3 | göğüsteki ışıktan gönül bahçesine | odak, kalp biçimli pencere |
| 12.6 | açılan "en kötü plan": küçük bir öfke bulutu, sonra kelebekler | mürekkep |
| 16.9 | usta, darılan çırağının gönlünü alır | içeri süzülme |
| 20.1 | karlı akşam, yeleğini üşüyen kıza verir | odak |
| 21.9 | en içten dostlar | ışık halkası |
| 24.4 | "Vesselam": akşam çarşısında dost sofrası | geri çekilme |
| 26.6 | kapanış: çarşının damında gün batımı, takip levhası | ışık |

## Çıktı
- `cikti/cabuk_sinirlenenler.mp4`: 32.2 sn (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```

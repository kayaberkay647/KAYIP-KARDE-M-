# ÇOCUK VE BALON

Bir hocanın anlattığı kısa hikâye, eski İstanbul havasında sakin bir çizgi film olarak: parkta çemberiyle oynayan çocuğa bir amca durup dururken kırmızı bir balon verir. Çocuğun gözleri ışıldar: "Amca, sen Allah dostu musun?" Balonu yalnız Allah'tan istemiştir; "seninle gönderdiğine göre sen Allah dostu olmalısın."

- **Anlatıcı görünmez.** Yalnız anlattıkları canlandırıldı; kaynak videodaki kişi, kullanıcı adı ve logo kullanılmadı. Karakterler özgündür.
- **Renk dili:** dünya eskitilmiş sepya tonlarda başlar; tek canlı renk kırmızı balondur. Balon çocuğun eline geçince renkler uyanır, final sahilinde de renkler canlı kalır (`cekimler.js` → `TON`).
- **Mekânlar:** Boğaz'dan eski İstanbul, çınarlı ve çeşmeli park, gece ahşap ev odası (dua), yıldızlı gökyüzünden şafağa, Boğaz kıyısı, gün batımı yolu. Camiler genel silüettir, belirli bir yapı değildir.
- **Ağız:** çocuğun ve amcanın ağzı yalnız kendi sözlerinde oynar.
- **Süre:** 35.2 sn anlatım (orijinal ses korunur) + 6 sn kapanış. Altyazı fontu Alegreya (OFL).
- **Kapanış:** sahilde el ele iki dost, "İçindeki çocuğu kaybetme" ve TAKİP ET levhası (`kapanis.js`). Bu bölümdeki su, rüzgâr ve çan sesleri bilgisayarda üretilmiştir.

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | eski İstanbul, başlık | kâğıda yayılan suluboya |
| 2.8 | çemberle koşan çocuk | içeri süzülme |
| 4.55 | balonla yaklaşan amca | önden geçen çınar gövdesi |
| 6.2 | balonu uzatır | yumuşak erime |
| 7.5 | ip büyük elden küçük ele geçer | yumuşak erime |
| 8.55 | sevinçle zıplayan çocuk | göğe yükselen balon perdesi |
| 10.85 | gözlerde balonun yansıması | gözlere eşleşen yakınlaşma |
| 12.35 | "Allah dostu musun?" | gözlerden geriye çekilme |
| 15.0 | "İnşallah yavrum" | kısa erime |
| 18.2 | "Ben bir balon istediğimi" | kısa erime |
| 19.5 | gece, pencere önünde dua | yandan akan suluboya |
| 21.65 | yıldızlardan balon, geceden sabaha | pencereden göğe yükseliş |
| 23.45 | diz çöken amca, göz göze | balonda eşleşen erime |
| 25.05 | balonuna sarılan çocuk | çocuğa eşleşen yakınlaşma |
| 27.2 | ulu çınarın altında | ışıkta geçiş |
| 29.1 | Boğaz kıyısında koşu | savrulan yapraklar |
| 32.65 | el ele gün batımına | güneş ışığı |
| 35.2 | kapanış: Boğaz kıyısında iki dost, takip levhası | göğe yükselen balon perdesi |

## Çıktı
- `cikti/cocuk_ve_balon.mp4`: 35.2 sn, kapanışsız ilk sürüm (1080×1920, 30 fps)
- Kaynak kod 41.2 sn'lik TAKİP ET kapanışını da içerir (`cikti/cocuk_ve_balon_takip.mp4` olarak üretilir); yayımlanan kapanışlı sürüm `COCUK-VE-BALON-GUNUMUZ` klasöründedir.

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```

# REVİR — çizgi film animasyonu

Askerde revire giden Emin, sobanın başında sivil oturan adamı asker sanır ve doktora sövüp sayar. İki gün sonra muayene
odasında aynı adamı karşısında bulur: doktor eldiven takıp parmaklarını kremler, Emin'i korkutur, sonra affeder.
Orijinal ses korunur. Görüntü tamamen bizim tarzımızla baştan çizildi; kaynak animasyonun görselleri ve filigranı kullanılmadı.

- Süre 127 sn · 1080×1920 · 30 fps · −14.6 LUFS · sonda kapanış/takip kartı **yok**
- Tek erkek anlatıcı: Emin (`EMIN_SATIR`) ve doktor (`DOKTOR_SATIR`) yalnız kendi alıntılarında konuşur; anlatım dış sestir.
- İki küfür (41.64 ve 47.18 sn) yumuşak bıpla kapatıldı, altyazıda `***`.
- Açık sahne yok: Emin paravanın arkasındadır, hiçbir şey gösterilmez.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–3.7 | Koğuş: Emin rahatsız; başlık |
| 2–3 | 3.7–11.05 | Revir: doktor yok; sobanın başında sivil adam + asker ("ASKER?") |
| 4–5 | 11.05–23.3 | "Doktor nerede?" — sivil adam: "Biz de sabahtan beri bekliyoruz" |
| 6–8 | 23.3–41.48 | Küfürler, Emin gaza gelir: "Çatıdan ters asarım!" (fırtına bulutu) |
| 9–10 | 41.48–49.6 | Sivil adam "Ben gideyim" diye çıkar; Emin söve söve gider |
| 11 | 49.6–55.8 | İki gün sonra: sıra, kapı TAK TAK |
| 12–14 | 55.8–74.5 | Muayene odası: masadaki doktor o adam! "İki gündür seni bekliyorum… Geç şuraya!" |
| 15–18 | 74.5–94.2 | Eldiven + krem; "İndir!" — "Abi ne olursun!" — "Esas duruş!" |
| 19–20 | 94.2–108.4 | Paravan arkasında palaska; "Yapsın… ikimiziz." Kabullenir |
| 21–23 | 108.4–127 | "Tamam, kaldır!" Ohohoho! "Bir daha küfür yok" — "Aramızda kalsın" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/revir.mp4
```

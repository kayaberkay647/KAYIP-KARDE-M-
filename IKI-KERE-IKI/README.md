# İKİ KERE İKİ — çizgi film animasyonu

Tiyatro sahnesinde sabahlıklı oyuncunun monoloğu: ruh hastası 2 × 2 = 5'e inanıp mutlu olur, sinir hastası 2 × 2 = 4
olduğunu bilip sinirlenir; kendisinde ikisi birden "gelgitli" olarak vardır. Orijinal ses korunur, görüntü tamamen çizimdir.

- Süre 26.8 sn · 1080×1920 · 30 fps · −15.4 LUFS · sonda kapanış/takip kartı **yok**
- Tek ses: dudak senkronu yalnız oyuncuda; hayal sahnelerindeki "mutlu" ve "sinirli" tiplerin ağzı kapalıdır.
- Gerçek kişi, filigran, logo yok; oyuncu genel bir çizgi film karakteri.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok, kamera yalnızca yavaş yaklaşır.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–3.0 | Oyuncu, başlık, "2 × 2 = 5" kartı |
| 2 | 3.0–6.4 | Hayal: tahtada 2 × 2 = 5, mutlu tip, kalpler — "RUH HASTASI: MUTLU" |
| 3 | 6.4–9.2 | Oyuncu, işaret parmağı, "2 × 2 = 4" kartı |
| 4 | 9.2–13.8 | Hayal: tahtada 2 × 2 = 4, gergin tip, fırtına bulutu — "SİNİR HASTASI: SİNİRLİ" |
| 5 | 13.8–16.5 | Oyuncu: tahterevallide 5 ve 4 gelgit gibi iner kalkar |
| 6 | 16.5–20.3 | Oyuncu yakın — "KLİNİK VAKA" |
| 7 | 20.3–23.5 | Oyuncu gülümser, "2 × 2 = 5", kalpler |
| 8 | 23.5–26.8 | Oyuncu sinirlenir, fırtına bulutu — "SİNİRLENİYORUM!" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/iki_kere_iki.mp4
```

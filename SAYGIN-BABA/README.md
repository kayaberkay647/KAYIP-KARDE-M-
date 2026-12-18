# SAYGIN BABA — çizgi film animasyonu

TV skeci: oğul, babasının her yerde hürmet gördüğünü anlatır: "Alışveriş merkezine gitsin, bütün esnaf dükkânının önüne
çıkar, babamın geçişini ayakta bekler. Neden? Sağdan soldan bir şey çalmasın diye." Orijinal ses korunur, görüntü tamamen çizimdir.

- Süre 14.3 sn · 1080×1920 · 30 fps · −15.1 LUFS · sonda kapanış/takip kartı **yok**
- İki ses: ilk cümle kadın sunucunun (ince ses), gerisi oğlun. Her karakterin ağzı yalnız kendi satırında oynar
  (`SUNUCU_SATIR`, `OGUL_SATIR`); babanın ağzı kapalıdır.
- Gerçek kişi, logo, marka adı yok (seste geçen AVM adı altyazıda "alışveriş merkezi" olarak yazıldı).
- Göz yormayan kurgu (0.4 sn yumuşak geçişler, sarsıntı/flaş yok).

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–1.3 | Talk-show stüdyosu: sunucu; başlık |
| 2 | 1.3–4.7 | Oğul anlatır, baba gururla dinler — "HER YERDE HÜRMET" |
| 3 | 4.7–8.7 | Alışveriş merkezi: baba selam vererek gezer, esnaf dükkân önüne çıkar |
| 4 | 8.7–10.9 | Esnaf kollar bağlı, gözü babada — "AYAKTA BEKLER" |
| 5 | 10.9–14.3 | Stüdyo: "Çalmasın diye!" — sunucu güler, baba bozulur |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/saygin_baba.mp4
```

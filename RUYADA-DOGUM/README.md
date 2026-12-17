# RÜYADA DOĞUM — çizgi film animasyonu

Kamyonda anlatılan fıkra: adam rüyasında çocuk doğurduğunu sanıp terler, inler; karısı uyandırır.
Adam "Rüyamda çocuk doğuruyordum" der; karısı "Kalk, Allah belanı versin!" deyince gerçeği anlar.
Orijinal ses korunur, görüntü tamamen çizimdir.

- Süre 20.0 sn · 1080×1920 · 30 fps · −15.2 LUFS · sonda kapanış/takip kartı **yok**
- Tek erkek anlatıcı. Kocanın sözleri erkek sesiyle olduğu için ağzı yalnız kendi alıntılarında oynar (`KOCA_ALINTI`);
  karısının sözleri konuşma balonunda verilir, kadının ağzı oynamaz.
- Gerçek kişi, logo yok; göz yormayan kurgu (0.4 sn yumuşak geçişler, sarsıntı/flaş yok, lamba yavaşça yanar).

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–3.0 | Kamyon kabini, taş ocağı yolu: şoför anlatır; başlık |
| 2 | 3.0–7.1 | Gece yatak: adam terler, inler; düşünce balonunda ağlayan bebek — "TER İÇİNDE" |
| 3 | 7.1–9.45 | Karısı uyanır, lambayı yakar |
| 4 | 9.45–12.15 | Karısı dürter — balon: "Kalk lan kalk! Ne inleyip duruyon?" |
| 5 | 12.15–16.1 | Adam doğrulur, anlatır; balonda mutlu bebek |
| 6 | 16.1–17.9 | Karısı burnunu tutar — balon: "Kalk, Allah belanı versin!"; yorgandan koku çizgileri |
| 7 | 17.9–20.0 | Adam yorgana bakar, mahcup: "Yatağa sıçıyodum!" — "MEĞER…" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/ruyada_dogum.mp4
```

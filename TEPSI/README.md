# TEPSİ — çizgi film animasyonu

Sahnedeki stand-up komedyeni, asla haksız çıkmayan eşini ve bu huyun "anneden gelen" kaynağını anlatıyor:
kayınvalidenin mutfağında düşen tepsi ve "Aa, tepsiye bak! Atıverdi kendini yere." Orijinal ses korunur, görüntü çizimdir.

- Süre 29.6 sn · 1080×1920 · 30 fps · −14.7 LUFS · sonda kapanış/takip kartı **yok**
- Tek ses (erkek komedyen). Dudak senkronu yalnız sahnedeki komedyende; kadınların alıntı sözleri (erkek sesiyle
  anlatıldığı için) ağızları oynatılmadan konuşma balonuyla verilir.
- Gerçek kişi, logo yok; göz yormayan kurgu (0.4 sn yumuşak geçişler, sarsıntı/flaş yok).

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–3.3 | Sahne (bej perde), başlık |
| 2 | 3.3–6.7 | Salon: eş kollar kavuşuk, koca yalvarır — "MÜMKÜN DEĞİL", "ASLA HAKSIZ ÇIKMAZ" |
| 3 | 6.7–10.1 | Anne-kız aynı pozda, arada DNA sarmalı — "ANNEDEN GELEN" |
| 4 | 10.1–15.2 | Kayınvalidenin mutfağı: cezve, üst dolabın üstünde tepsi |
| 5 | 15.2–18.2 | Eş uzanır, tepsi sallanır — balon "Tepsi düşecek!" |
| 6 | 18.2–20.4 | Tepsi yavaşça düşer — "TANGIR!" |
| 7 | 20.4–24.5 | Kayınvalide tepsiyi gösterir — balon "Aa, tepsiye bak! Atıverdi kendini yere." |
| 8 | 24.5–29.6 | Sahne: "BU AİLEYLE UĞRAŞILMAZ" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/tepsi.mp4
```

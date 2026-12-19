# NE KONUŞACAĞIZ? — çizgi film animasyonu

Kamyoncu bir abi direksiyon başında anlatıyor: eşi "işten gelince oturup konuşalım" diyor, ama ne konuşulacak?
Karşısında bir erkek arkadaşı olsa kamyondan, tırdan, taksiden, köpekten kediden konuşur; kadınla konuşulmuyor,
on yıl önceki laf açılıyor, kavga çıkıyor ve herkes kendi odasına küsüyor. Orijinal ses korunur; görüntü baştan,
kendi tarzımızla çizildi (marka, logo, gerçek kişi yok).

- Süre 27.5 sn · 1080×1920 · 30 fps · sonda kapanış/takip kartı **yok**
- Tek ses (kamyoncu): kabin ve mola çekimlerinde onun ağzı sesle oynar. Evdeki canlandırmalarda yalnız kendi
  repliği "Yav, ne konuşacağız?" (`SOFOR_SATIR`) sırasında ağzı oynar; eşinin sözünü de o aktardığı için eşinin
  ağzı hiç oynamaz. Arkadaşı konuşmaz: ağzı kapalı güler, çayını yudumlar, dizine vurur.
- Eller çizgi film eli: direksiyon tutuşu, açık avuç, işaret parmağı, yumruk; çanta, çay bardağı, tomar, kumanda.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, ev kesitinde yavaş kamera kaydırması; flaş/sarsıntı yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–2.55 | Kamyon kabini: abi direksiyonda anlatır, yan camlarda manzara akar, nazar boncuğu sallanır |
| 2 | 2.55–5.4 | Eve gelir; eşi kanepede yanını gösterir (kalpler) — "Yav, ne konuşacağız?" (soru işaretleri) |
| 3–4 | 5.4–12.95 | Çay ocağında arkadaşıyla: balonlarda kamyon, tır, taksi, köpek, kedi |
| 5 | 12.95–14.95 | Kanepede: söze başlayamaz, "…" balonu, ter damlası |
| 6 | 14.95–17.75 | Eşi "10 YIL ÖNCE" tomarını açıp yüzüne dayar |
| 7 | 17.75–19.4 | Ayakta karşılıklı: fırtına bulutu, "#?!" balonları |
| 8 | 19.4–23.8 | Ev kesiti: eşi yatak odasına, o televizyonlu odaya; sonda iki oda yan yana |
| 9 | 23.8–27.5 | Kabin: "Sohbet edilmiyor ki!" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/ne_konusacagiz.mp4
```

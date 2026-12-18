# AKÜ SUYU — çizgi film animasyonu

Anlatıcı sanayideki çıraklık anısını anlatır: öğlen çayında ona kapakları açık bir akü bırakırlar, akü suyu kot pantolonu
eritir, o da hiçbir şeyden habersiz motora atlar… Orijinal ses korunur. Görüntü tamamen çizimdir. Kaynaktaki stüdyo, logo
ve yazılar kullanılmadı: logosuz kendi stüdyomuzu çizdik.

- Süre 88.3 sn · 1080×1920 · 30 fps · −14.8 LUFS · sonda kapanış/takip kartı **yok**
- Ağız kuralları:
  - anlatıcı yalnız stüdyoda ve kelime aralıklarında konuşur (`KOM_SATIR`);
  - sunucu yalnız güler, eli ağzında;
  - anılarda baba (`BABA_SATIR`), oğul (`OGUL_SATIR`) ve çırak (`CIRAK_SATIR`) yalnız kendi alıntılarında konuşur; kalan anlatım dış sestir.
- Üç küfür (13.48, 21.32, 28.68 sn) yumuşak bıpla kapatıldı, altyazıda `***`.
- Çıplaklık yok: delikli pantolon ve dikiz aynası **SANSÜR** bandıyla gösterilir.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–1.48 | Stüdyo: anlatıcı + gülen sunucu; başlık |
| 2–3 | 1.48–10.0 | Ev: baba "Senden bir şey olmaz, 3 ay çalış, paketimden alma" — oğul "Sana mı eyvallah edeceğim" — ŞAP! ŞAP! |
| 4 | 10.0–13.0 | Sanayi: lastikçinin yanında çırak; HAFTALIK: 3 KURUŞ |
| 5–7 | 13.0–23.7 | Stüdyo ↔ sanayi sırası (lastikçi, oto elektrik…) ve önlerinde çıraklar |
| 8–9 | 23.7–33.1 | Lastik tamiri öğrenir; eski çıraklar fısıldaşır (akülü düşünce bulutu) |
| 10–12 | 33.1–46.5 | Çay molası: kapakları açık akü, çırak üstüne oturur; AKÜ SUYU kartı |
| 13–14 | 46.5–55.5 | "5 × köfte ekmek al"; ayağa kalkar, bir soğukluk… |
| 15–16 | 55.5–61.3 | Sunucu kahkaha; pantolonun arkası delik deşik (sansürlü) |
| 17–19 | 61.3–76.7 | Motorla yola çıkar, dikiz aynası (sansürlü), atlayıp yere oturur |
| 20 | 76.7–78.7 | Sanayi kahkahadan yıkılıyor |
| 21–22 | 78.7–88.3 | Stüdyo: fotoğraf makinesi yoktu; işi bırakır |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/aku_suyu.mp4
```

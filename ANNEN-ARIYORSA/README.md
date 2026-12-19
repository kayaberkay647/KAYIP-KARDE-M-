# ANNEN ARIYORSA — çizgi film animasyonu

Dış ses: "Annen arıyorsa aç; meşgulsen bile aç, toplantıdaysan çık, aç. O seni bir şey sormak için değil,
sesini duymak için arıyor…" Köyde sedirde telefonu kulağında bekleyen anne, şehirde işe gömülü oğul.
Orijinal ses (anlatıcı + hafif müzik) korunur; görüntü baştan, kendi tarzımızla çizildi.

- Süre 24 sn · 1080×1920 · 30 fps · sonda kapanış/takip kartı **yok**
- Ses yalnız dış ses (erkek anlatıcı): ekrandaki hiç kimse konuşmaz, bütün ağızlar kapalı (gülümser, dinler).
- Eller çizgi film eli: telefonu kulağa götürme, özür dileyen açık avuç, ekrana dokunan işaret parmağı, göğse konan el.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, telefon titreşimi küçük yaylarla; flaş/sarsıntı yok, ölüm imgesi yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–1.6 | Köy evi bahçesi: anne sedirde, telefon kulağında bekler |
| 2 | 1.6–3.8 | Ofis: oğul işe gömülü; masadaki telefon titrer ("ANNE arıyor"), oğul açar |
| 3 | 3.8–6.55 | Toplantı: özür dileyip kalkar, telefonu açıp kapıdan çıkar |
| 4 | 6.55–9.12 | Anne yakın: düşünce balonunda üstü çizili soru işareti |
| 5 | 9.12–11.05 | Bölünmüş ekran: oğlun sesi anneye akar, anne gözleri kapalı gülümser (kalpler) |
| 6 | 11.05–14.36 | Koridor: oğul mesaj yazar, kâğıt uçak süzülüp gider |
| 7 | 14.36–17.52 | Gece ofis: masadaki telefon sessiz, ekranı karanlık |
| 8 | 17.52–24 | Gece pencere önü: oğul telefon kulağında; balonda annesinin el sallayan yüzü |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/annen_ariyorsa.mp4
```

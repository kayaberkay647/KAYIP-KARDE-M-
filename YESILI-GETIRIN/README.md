# YEŞİLİ GETİRİN — çizgi film animasyonu

Anlatıcı 15 yaşındaki ameliyat anısını anlatır: kilolu çocuğa anestezi tutmaz, yaşlı uzman "Yeşili getirin!" der,
çocuk bir anda felç olur; doktor da sedyede "File vursam fil devrilir" diye moral verir.
Orijinal ses korunur, görüntü tamamen bizim tarzımızla baştan çizildi (kaynak animasyonun görselleri kullanılmadı).

- Süre 53.6 sn · 1080×1920 · 30 fps · −15.0 LUFS · sonda kapanış/takip kartı **yok**
- Tek erkek anlatıcı tüm sesleri yapar:
  - hemşirelerin sözleri **balonda**, ağızları kapalı;
  - doktor (`DOKTOR_SATIR`) ve çocuk (`COCUK_SATIR`) yalnız kendi alıntılarında konuşur;
  - anlatıcı yalnız masa başı çekimlerinde konuşur (`ANLATICI_SATIR`).
- İki küfür (33.64 ve 43.68 sn) yumuşak bıpla kapatıldı, altyazıda `***`.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–2.8 | Hazırlık odası: hemşire "Kaç yaşındasın?" (balon), çocuk "15" |
| 2 | 2.8–6.55 | İğne; "Bacağını oynatabiliyor musun?" |
| 3 | 6.55–10.32 | Çocuk bacağını "TAK!" diye kaldırır, ikinci iğne, yine TAK! |
| 4 | 10.32–14.0 | Yaşlı anestezi uzmanı içeri girer |
| 5 | 14.0–17.5 | "Ne oldu?" — "Çocuk uyuşmuyor!" |
| 6 | 17.5–19.3 | Anlatıcı masa başında |
| 7 | 19.3–23.0 | Doktor düşünür, yüzü bembeyaz olur |
| 8 | 23.0–25.6 | "Dolaptan yeşili getirin" → yeşil şişe parlar |
| 9 | 25.6–30.8 | Hemşireler itiraz eder (balonlar), çocuk terler |
| 10 | 30.8–33.5 | Doktor yeşil iğneyi yapar |
| 11 | 33.5–35.3 | Anlatıcı (bıp) |
| 12 | 35.3–36.5 | Sedyede kaskatı: FELÇ! |
| 13 | 36.5–40.9 | Koridor: "Ameliyata gidiyorum, ölümle cebelleşeceğim" |
| 14 | 40.9–43.42 | "File vursam fil devrilir" → düşünce bulutunda fil devrilir |
| 15 | 43.42–46.24 | Anlatıcı (bıp): "Böyle mi moral veriyorsun?" |
| 16 | 46.24–47.8 | Çocuk sedyede: "Sedyedeyim ya!" |
| 17 | 47.8–53.6 | Anlatıcı: "Şişman adamın da duyguları var" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/yesili_getirin.mp4
```

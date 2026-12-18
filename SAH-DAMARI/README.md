# ŞAH DAMARI — çizgi film animasyonu

Öğrenci evinde gece dizi izleyen Yaver boynunu kütletir, "tırıt" diye bir ses gelir; şah damarını patlattığını sanıp
özel hastaneye koşar. Tahliller temiz çıkar, ama panik atak serum yemeden geçmez: acilde sırasını bekler, doktor
"hafif bir çatlak" deyip serum takar. Serum öyle iyi gelir ki kalanını paket yaptırmak ister.
Orijinal ses korunur. Görüntü tamamen bizim tarzımızla baştan çizildi.

- Süre 149.4 sn · 1080×1920 · 30 fps · −15.1 LUFS · sonda kapanış/takip kartı **yok**
- Tek erkek anlatıcı: Yaver (`YAVER_SATIR`) ve doktor (`DOKTOR_SATIR`) yalnız kendi alıntılarında konuşur; anlatım dış sestir.
- Hemşirenin "Yok!" sözü balonda, ağzı kapalı. Telefondaki kişi gösterilmez.
- Bir küfür (121.4 sn) yumuşak bıpla kapatıldı, altyazıda `***`.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok.

| # | süre | görüntü |
|---|------|---------|
| 1–4 | 0–19.7 | Gece evi: dizi; boyun KÜT!, körüklü pipet "TIRIT!", "ŞAH DAMARI!" paniği |
| 5–9 | 19.7–46.75 | Özel hastane: "Ölüyorum!", kafa filmi, kan tahlili, "SONUÇ: TEMİZ" |
| 10–12 | 46.75–63.0 | Parkta sigara; "Çatlak?" düşüncesi; panik atak kuralı: serum |
| 13–17 | 63.0–89.9 | Acil: ateşli, çocuk, kolu burkulmuş öne alınır; Yaver patlar; "Gel Yaver" |
| 18–20 | 89.9–107.0 | Doktor filmde "hafif bir çatlak" gösterir, serum; "Okeyim!" |
| 21–23 | 107.0–129.8 | Yatakta serum: yıldızlar, telefonda "Devlette neler var!" |
| 24–26 | 129.8–149.4 | Serumu kapatır, hemşire "Yok!"; doktor gelir; "Kalanını paket yapın!" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/sah_damari.mp4
```

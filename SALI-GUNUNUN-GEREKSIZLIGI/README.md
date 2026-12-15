# SALI GÜNÜNÜN GEREKSİZLİĞİ — çizgi film

15 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Telefonla çekilmiş orijinal videonun birebir uyarlaması:
çocuğun **kendi sesi** korunur, çizgi film karakteri videodaki baş/yüz/el hareketlerinden **hareket yakalama** ile sürülür.

**Çıktı:** `cikti/sali_gununun_gereksizligi.mp4` (H.264 + AAC, -15 LUFS)

## Konuşma (Whisper large-v3 + medium ile çözüldü, elle düzeltildi)

| Zaman | Söz | Balon |
|---|---|---|
| 0.8–3.0 | Salı günü kadar gereksiz bir gün yok! | normal |
| 3.0–4.6 | Yok! Yok! YOK! | bağırma (sivri sarı balon, ekran sarsıntısı) |
| 4.7–8.1 | Ya abi, direkt pazartesiden çarşambaya atlasaydık ya! | normal |
| 8.4–9.4 | Nesi bir gün ya bu? | normal |
| 9.4–10.9 | Bu ne ya bu böyle?! | normal |
| 12.0–15.0 | Lan oğlum... Uuuuuuh! | inilti (dalgalı balon, aşağı çöker) |

Balonlarda söylenen kelime turuncu vurgulanır (karaoke gibi), söylenecek kelimeler soluk görünür.
Metinler ve zamanlar: `proje/araclar/2_veri_hazirla.py` → `SATIRLAR`.

## Nasıl yapıldı

1. **Hareket yakalama** (`1_hareket_yakala.py`): MediaPipe ile her karede yüz noktaları + ifade katsayıları (çene, gülümseme, göz kırpma, kaş), 21 noktalı eller ve omuzlar → `proje/hareket/mocap.json`.
2. **Veri hazırlama** (`2_veri_hazirla.py`): izler yumuşatılıp 30 fps'e çevrilir; yüzün/ellerin görünmediği anlar (el ağızda esneme, kolu savurma, eller havada, kafayı tutup koltuğa kayma) elle koreografiyle doldurulur.
   Dudak senkronu = ses zarfı + videodaki çene açıklığı + harfe göre ağız şekli (a/e/ı-i/o-u/m-b-p).
   Ses: orijinal konuşma temizlenir (gürültü azaltma, kompresör, ses yüksekliği normalize) + hafif "vuuş" efektleri.
3. **Çizim** (`animasyon/`): tarayıcıda Canvas ile kare kare; arka plan orijinal balkonun aynısı (kiremit rengi tavan, krem sıva kolon, büyük pencere, turuncu kuşaklı karşı apartman).
4. **Render** (`3_render.js`): Playwright + ffmpeg, 4 paralel işçi (~30 sn).

```
proje/
  animasyon/index.html      izlemek için aç (Boşluk = oynat, ?t=9.2 ile belirli an)
  animasyon/js/arkaplan.js  balkon, pencere, apartman, gökyüzü
  animasyon/js/karakter.js  kafa, kahkül, gözler, kaşlar, ağız, boyun, fermuarlı polar ceket, kollar, eller
  animasyon/js/balon.js     başlık etiketi + konuşma balonları
  animasyon/js/ana.js       kare oluşturma, ağız şekli yumuşatma, ekran sarsıntısı
  animasyon/veri/           (üretilir) hareket.js, altyazi.js
  araclar/                  1_hareket_yakala.py, 2_veri_hazirla.py, 3_render.js, kare_onizle.js
  hareket/mocap.json        videodan çıkarılan ham hareket verisi
  ses/ses.flac              son ses (ses.wav üretilir, repoda yok)
  altyazi.srt               düz altyazı dosyası
```

## Yeniden üretmek

```bash
pip install numpy mediapipe opencv-python-headless       # + ffmpeg, Node.js, Playwright (Chromium)
cd proje/araclar
python3 1_hareket_yakala.py /yol/orijinal.mp4 ../hareket/mocap.json /yol/modeller   # (isteğe bağlı, mocap.json hazır)
python3 2_veri_hazirla.py /yol/orijinal.mp4      # hareket + balon + ses
node 3_render.js 4                               # → ../../cikti/sali_gununun_gereksizligi.mp4
ALTYAZI=0 node 3_render.js 4                     # balonsuz sürüm
node kare_onizle.js /tmp/onizle 1.5 4.0 9.2      # seçili anları PNG olarak kaydet
```

Orijinal video repoda tutulmuyor (`*.mp4` yok sayılıyor); 2. adım sesi oradan aldığı için videonun yolu gerekir.

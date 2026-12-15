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

---

# 2. sürüm — referans animasyon tarzında "hikâye" videosu

**Çıktı:** `cikti/sali_gununun_gereksizligi_hikaye.mp4` (1080×1920, 30 fps, 15.1 sn, H.264 + AAC, -15 LUFS)

Ses yine çocuğun kendi sesi; görüntü ise gönderilen referans animasyonun diline göre baştan çizildi:
düz renkli, her yerde aynı kalın kahverengi konturlu karakterler (yuvarlak kafa, büyük kulaklar, beyaz yuvarlak gözler,
nokta göz bebekleri, yuvarlak burun, pembe yanaklar, tüp kollar, yuvarlak eller), sık kesmeler, yavaş yakınlaşma,
vuruşlarda ani zoom ve sarsıntı, çizgi roman efekt yazıları, ölçer kartları, beyaz + sarı vurgulu altyazı,
çapraz ışık şeritleri, hafif kâğıt dokusu ve vinyet, sonda "ABONE OL" düğmesi. Müzik yok (referanstaki gibi), yalnız ses efektleri.

| Zaman | Çekim | Söz / olay |
|---|---|---|
| 0.0–0.7 | geniş plan, balkon | esneyen çocuk, "Zzz", başlık |
| 0.7–1.7 | araya giren: duvar takvimi | bezgin suratlı SALI yaprağı, vızıldayan sinek — "Salı günü kadar" |
| 1.7–3.0 | orta plan | avuç yukarı, GEREKSİZLİK ÖLÇER kırmızıya — "gereksiz bir gün yok!" |
| 3.0–4.6 | yakın plan | yumruklar korkuluğa, üç kez "YOK!" yazısı, sarsıntı, patlama |
| 4.6–5.5 | orta plan | işaret parmağı, fikir ampulü — "Ya abi, direkt" |
| 5.5–8.2 | araya giren: takvim blokları | PZT'den ÇAR'a takla atarak zıplar, SALI devrilir — "pazartesiden çarşambaya atlasaydık ya!" |
| 8.2–10.2 | orta-geniş plan | iki kol havada, "?!" ve ter damlası — "Nesi bir gün ya bu? Bu ne ya bu böyle?!" |
| 10.2–11.9 | yakın plan | sırıtma → donuk bakış, SABIR ölçeri üzgün trombonla dolar |
| 11.9–13.1 | orta plan | başını tutar, >_< gözler, öfke damarı — "Lan oğlum..." |
| 13.1–15.1 | orta plan | korkuluğun arkasına kayıp gider, bitkin el sallar, ABONE OL — "Uuuuuuh!" |

```
hikaye/
  animasyon/index.html       izlemek için aç (Boşluk = oynat)
  animasyon/js/karakter.js   referans tarzı karakter (kafa, ifadeler, ağız şekilleri, kollar, bacaklar)
  animasyon/js/mekanlar.js   balkon, ön plandaki balkon duvarı, duvar takvimi, takvim blokları
  animasyon/js/cizim.js      efekt yazısı, ünlem, ?!, ter, öfke damarı, ampul, ölçer kartı, abone düğmesi, doku katmanları
  animasyon/js/cekimler.js   10 çekimlik liste: kamera, pozlar, ifadeler, efekt zamanlaması
  animasyon/js/ana.js        kare oluşturma + altyazı
  animasyon/veri/            ses.js (kare başına ağız açıklığı/şekli), altyazi.js
  araclar/1_ses_hazirla.py   ses temizliği + efektler + dudak/altyazı verisi
  araclar/2_render.js        Playwright + ffmpeg ile MP4 (4 işçi, ~45 sn)
  ses/ses.flac               son ses (ses.wav üretilir, repoda yok)
```

```bash
cd hikaye/araclar
python3 1_ses_hazirla.py /yol/orijinal.mp4    # ses + dudak senkronu + altyazı verisi
node 2_render.js 4                            # → ../../cikti/sali_gununun_gereksizligi_hikaye.mp4
ALTYAZI=0 node 2_render.js 4                  # altyazısız sürüm
node kare_onizle.js /tmp/onizle 2.3 6.6 14.6  # seçili anları PNG olarak kaydet
```

Yazı tipi (Baloo 2) birinci sürümün `proje/animasyon/fontlar/` klasöründen kullanılır.

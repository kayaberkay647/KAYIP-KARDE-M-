# EBE OLUR MUYUM — çizgi film (göz yormayan sürüm)

19.2 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Selfie kamerasıyla çekilmiş, gelen bir soruyu yanıtlayan
anlatıcının sesi korunarak, önceki videolardaki referans tarzında baştan çizildi: düz renkli, her yerde aynı kalın
kahverengi konturlu karakterler, yavaş yakınlaşma, kartlar ve küçük efektler, beyaz + sarı vurgulu altyazı.

Kapüşonlu, sakallı anlatıcı odasında telefona bakıp gelen soruyu okur: "34 puan aldım KPSS'den, ebe olur muyum?"
Soruyu soran genç yatağında telefonuyla hayal kurar (pembe formayla kucağında bebek). Anlatıcının cevabında "EBE"
kartının başına bir "G" iner: "GEBE — OLAMAZ". Sınav salonunda gözlüklü, mezuniyet kepli kalem kendi kendine
işaretler; "ZEKÂ" grafiğinde kalem uzun, "SEN" kısa; ardından "KPSS SONUCU: 34" kâğıdı kırmızı daireyle gelir.
Doğumhanede emektar hemşire pembe formalı genci süzer, ellerini beline koyar; tulumlu bir "ÇIRAK" alet çantasıyla
içeri girer, hemşire alnına vurur. Sonda anlatıcı göz devirir ("müstakbel ebe" fotoğrafı), ekrana birer birer yeni
soru kartları düşer ("Gebe olur muyum?", "34 yeter mi?" …) ve anlatıcı yorgun bakar. "Göz yormasın" ayarları:

- 6 çekim, sert kesme yerine 0.4 sn'lik çapraz geçiş
- sarsıntı, ani zoom, flaş yok; kamera yalnızca yavaşça yakınlaşır/uzaklaşır; doğumhanedeki kayış yumuşak hızlanıp
  sabit hızla gider ve yumuşak durur (kareler arası en büyük değişim geçişlerden bile düşük)
- kartlar ve balonlar hafif büyüyerek gelir; monitör bipi, kalem hışırtısı ve diğer efektler kısık

Sonda abone yazısı yok. Kişiler genel çizgi film karakterleri olarak çizildi; isim, logo, filigran ve uygulama arayüzü
kullanılmadı (soru kartı kendi tasarımımız). Anlatıcının baş eğimi, başı indirip kaldırması, yarı kapalı göz kapakları,
kaşları ve gülümsemesi orijinal videodan hareket yakalamayla alındı; ağız hareketi ses zarfı + harfe göre ağız şekli
ile yapılır. Videoda eller kadraj dışında olduğu için kollar çekimlerde elle ayarlandı. Soruyu soran genç, hayal
sahnesinde sorunun kendi sözlerini dudaklarıyla söyler.

**Çıktı:** `cikti/ebe_olur_muyum.mp4` (H.264 + AAC, −15.6 LUFS)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–2.4 | 34 puan aldım KPSS'den, | selfie: anlatıcı telefona bakar; üstte "SORU" kartı |
| 2.4–4.45 | …ebe olur muyum? Olmak istiyorum. | soran genç yatağında telefonla; hayal bulutu: pembe forma, kucakta bebek, kalpler |
| 4.45–7.05 | Sen bu puanla gebe bile olamazsın. | selfie: "EBE" → "GEBE", "OLAMAZ"; tek kaş kalkar |
| 7.05–10.12 | Sınava girdin, kalem senden daha zekidir. 34 puan nasıl aldın? | sınav salonu: kepli kalem işaretler, "ZEKÂ" grafiği, "KPSS SONUCU: 34" |
| 10.12–14.26 | Bir de sen erkeksin, ebelikle ne işin var senin? Ya sana bir de çırak lazım. Allah'ım yarabbim… | doğumhane: hemşire süzer ("? ?"), tulumlu çırak girer, hemşire alnına vurur |
| 14.26–19.2 | Ebe olacakmış. Sonra yanlış şeyleri çıkarıyorsunuz, biz uğraşıyoruz. | selfie: göz devirme + "müstakbel ebe" fotoğrafı; soru kartları birikir |

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: anlatıcı (kapüşonlu), soran genç (+ pembe forma, steteskop), hemşire (bone), çırak (tulum, kasket)
animasyon/js/mekanlar.js   anlatıcının odası, gencin yatak odası, sınav salonu (tahta, sıra, cevap kâğıdı), doğumhane (monitör)
animasyon/js/esyalar.js    soru kartı, telefon, gözlüklü kepli kalem, zekâ grafiği, puan kâğıdı, harf kartı, alet çantası, anahtar
animasyon/js/cizim.js      bulut/balon, yasak işareti, parıltı, kalp, sakin doku katmanları
animasyon/js/cekimler.js   6 çekimlik liste: kamera, pozlar, ifadeler, efekt zamanlaması
animasyon/js/ana.js        kare oluşturma, çapraz geçiş, altyazı
animasyon/veri/            ses.js (ağız), yuz.js (baş, göz kapağı, kaş), altyazi.js
animasyon/fontlar/         Baloo 2 (OFL)
araclar/                   1_hareket_yakala.py, 2_veri_hazirla.py, 3_render.js, kare_onizle.js
hareket/mocap.json         orijinal videodan yakalanan yüz/beden noktaları
ses/ses.flac               son ses (ses.wav üretilir, repoda yok)
```

## Yeniden üretmek

```bash
pip install mediapipe numpy                       # + ffmpeg, Node.js, Playwright (Chromium)
cd araclar
python3 1_hareket_yakala.py /yol/orijinal.mp4 ../hareket/mocap.json /yol/modeller
python3 2_veri_hazirla.py /yol/orijinal.mp4      # ses + dudak + baş/göz kapağı hareketi + altyazı verisi
node 3_render.js 4                               # → ../cikti/ebe_olur_muyum.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 3.0 8.4 13.8     # seçili anları PNG olarak kaydet
```

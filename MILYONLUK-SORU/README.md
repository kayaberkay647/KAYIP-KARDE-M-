# MİLYONLUK SORU — 1. Bölüm: "Direksiyon Bende"

30 bölümlük bilgi yarışması dizisinin ilk bölümü. 150 saniye, 9:16 dikey (1080×1920, 30 fps), Türkçe seslendirmeli 2D animasyon.

**Çıktı:** `cikti/milyonluk_soru_bolum_01.mp4` (H.264 High + AAC 256 kbps, -14 LUFS, gerçek tepe ≈ -1.4 dBTP)
**Altyazı:** videoya gömülü. Ayrı dosya: `proje/altyazi/milyonluk_soru_bolum_01.srt`

Dizi kendi adını, logosunu ve görsel dilini kullanır. Lacivert ve altın renkler, elmas soru amblemi ve tek sütun yuvarlak şıklar diziye özeldir. Karakterlerin hepsi kurgusaldır.

## Bölüm özeti

Ankaralı dolmuş şoförü **Hasan Yıldız**, tıp fakültesini kazanan kızı **Zeynep**'in okulu yarım kalmasın diye yarışmaya gelir. İlk dört soruyu esprileriyle geçer. Birinci baraj sorusu "Bir ahtapotun kaç kalbi vardır?" olunca ışıklar kararır. Yarı Yarıya jokerini kullanır. Zeynep'le izledikleri bir belgeseli hatırlayıp **C (3)** şıkkını kilitler. Sunucu **Tarık Sönmez** gözlüğünü çıkarır ve "Ve doğru cevap..." der. Bölüm burada biter. Cevap 2. bölümün açılışında verilir.

## Klasörler

```
senaryo/
  Dizi-Rehberi.md                  karakterler, tutarlılık kuralları, stüdyo/arayüz dili, para merdiveni, 30 bölüm planı
  Bolum-01-Direksiyon-Bende.md     soru tablosu, saniye saniye sahne akışı, ses ipuçları
  ElevenLabs-Seslendirme-Metni.md  28 replik, duygu etiketleri, seçilen sesler ve ayarlar
proje/
  animasyon/                       tarayıcıda çalışan animasyon (index.html ile izlenir)
    js/cekirdek.js                 matematik, kamera, vinyet, gren
    js/karakter.js                 katmanlı karakter rigi: ifade karışımı, dudak senkronu, parmaklı eller,
                                   gözlük, bıyık, ter, gözyaşı, at kuyruğu, pankart
    js/studyo.js                   stüdyo (LED ışın duvarı, tavan halkası, konsollar, deri koltuklar),
                                   yakın plan bokeh arka planları, seyirci, hatıra salonu
    js/arayuz.js                   logo, soru paneli (kilit/doğru/silinme), para merdiveni, jokerler,
                                   isim bandı, bitiş kartı
    js/sahneler.js                 karakter zaman çizelgeleri (ifade, el pozu, bakış) + 40 çekimlik liste
    js/ana.js                      kare oluşturma, geçişler (erime, kaydırma, beyaz), altyazı
    veri/diyalog.js                (üretilir) altyazı, kelime zamanları, kare başına ağız açıklığı/şekli
    fontlar/                       Montserrat (OFL), Permanent Marker (Apache 2.0)
  araclar/
    0_elevenlabs_uret.py           28 repliği ElevenLabs Eleven v4 ile üretir (zaman hizalamasıyla)
    0b_efekt_uret.py               ElevenLabs ses efektleri (21) ve müzikler (4)
    1_diyalog_uret.py              replikleri yerleştirir, mekân akustiği ekler → dudak senkronu + SRT
    2_ses_mix.py                   diyalog + efekt + müzik + kalp atışı + stüdyo uğultusu → miks
    3_render.js                    paralel kare çizimi + H.264 + ses → MP4
    4_kontrol.sh                   süre, çözünürlük, çözme testi, ses yüksekliği kontrolü
    kare_onizle.js                 seçili saniyeleri PNG ya da temas sayfası olarak kaydeder
  ses/diyalog/elevenlabs/          ElevenLabs ham kayıtları (L01–L28) + karakter hizalamaları
  ses/diyalog/islenmis/            sahnede kullanılan işlenmiş replikler
  ses/sfx/                         ElevenLabs efektleri ve müzikleri
  ses/bolum_01_ses.flac            son ses miksi
cikti/                             MP4
marka/                             profil resmi (2048 ve 800 px kare PNG, daire kırpma önizlemesi)
```

## Yeniden üretmek

```bash
pip install numpy scipy soundfile pyloudnorm      # + ffmpeg, Node.js, Playwright (Chromium)
cd proje/araclar
python3 0_elevenlabs_uret.py     # (kayıtlar zaten var) eksik replikleri üretir
python3 0b_efekt_uret.py         # (kayıtlar zaten var) eksik efekt/müzikleri üretir
python3 1_diyalog_uret.py        # yerleşim + dudak senkronu + altyazı
python3 2_ses_mix.py             # → ses/bolum_01_ses.wav / .flac
node 3_render.js 4               # 4 paralel işçi → ../../cikti/milyonluk_soru_bolum_01.mp4
ALTYAZI=0 node 3_render.js 4     # altyazısız sürüm
./4_kontrol.sh                   # çıktı kontrolü
node 5_profil_resmi.js           # profil resmi → ../../marka/
```

İzlemek ya da sahneye bakmak için `proje/animasyon/index.html` dosyasını açın (Boşluk tuşu oynatır). Belirli bir kareye gitmek için: `index.html?t=135`.

## Seslendirme

Bütün sesler **ElevenLabs** ile üretildi: replikler, efektler ve müzikler.

| Karakter | Ses | Ses ID |
|---|---|---|
| Tarık Sönmez (sunucu) | Mustafa Çınar | `1dvsL0mGOM4XxvWIPmFg` |
| Hasan Yıldız (yarışmacı) | Kadir Kayışcı | `j82ax9yhzfYwq9lDvRWL` |
| Zeynep Yıldız (kızı) | Gökçe Deniz | `oPC5I9GKjMReiaM29gjY` |

- Model Eleven v4, dil `tr`. Duygu etiketleri İngilizce olarak metnin içinde yer alır (`[friendly, smiling]`, `[sudden panic, half-whisper]`, `[very slow, low, suspenseful]`...).
- **30 bölüm boyunca ses ID'lerini ve ayarlarını değiştirmeyin.** Karakter tutarlılığı buna bağlı.
- Dudak senkronu, ElevenLabs'in karakter zaman hizalamasından (ağız şekli) ve ses enerjisinden (ağız açıklığı) kare kare hesaplanır.
- Mekân akustiği `1_diyalog_uret.py` içinde eklenir: dış ses (L01) geniş stüdyo yankısı alır, seyirciden seslenen Zeynep (L08) uzak salon sesi, hatıra (L23) yumuşak ve tizi kısılmış rüya yankısı.

## Profil resmi

`marka/milyonluk_soru_profil_2048.png` (yüksek çözünürlük) ve `marka/milyonluk_soru_profil_800.png` (YouTube'un önerdiği boyut). Kare görseldir. Instagram, YouTube ve TikTok profil resmini daire olarak kırptığı için bütün yazı ve amblem iç halkanın içinde kalır. Kırpılmış hâli `marka/milyonluk_soru_profil_daire_onizleme.png` dosyasında görülebilir. Tasarım dosyası: `proje/animasyon/profil.html`.

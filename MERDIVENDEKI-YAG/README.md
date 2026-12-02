# MERDİVENDEKİ YAĞ — 1. Bölüm: "Merdivendeki Yağ"

152 saniyelik, 9:16 dikey (1080×1920, 30 fps), Türkçe seslendirmeli 2D animasyon. 30 bölümlük dizinin ilk bölümü.

**Çıktı:** `cikti/merdivendeki_yag_bolum_01.mp4` (H.264 + AAC 256 kbps, -15 LUFS)

Gelin Zeynep, konaktaki ilk gecesinde merdivenden düşer. Basamakta yağ vardır ve düşerken yukarıdan bir kahkaha duymuştur. Kızı Nehir, yağı döken kişinin pembe terlik giydiğini görmüştür. Konakta pembe terlik giyen iki kişi vardır: kaynana Saniye Hanım ve görümce Sevda.

- Dizi planı (30 bölüm): `senaryo/Dizi-Plani-30-Bolum.md`
- 1. bölüm senaryosu, çekim listesi ve referans analizi: `senaryo/Bolum-01-Merdivendeki-Yag.md`
- Sesler, ElevenLabs ayarları ve seçim gerekçeleri: `senaryo/ElevenLabs-Seslendirme-Metni.md`

## Klasörler

```
senaryo/                       dizi planı, bölüm senaryosu, seslendirme metni
proje/
  bolum01.json                 replikler + ElevenLabs yönergeleri + ses kimlikleri (tek kaynak)
  animasyon/                   tarayıcıda çalışan animasyon (index.html ile izlenir)
    js/cekirdek.js             matematik, 3B kamera, gren, vinyet
    js/karakter.js             5 karakterin katmanlı rigi (topuz, örgü, etek, gözyaşı, kırışıklık, ruj…)
    js/mekan.js                konak: merdivenli hol, yatak odası, yemek odası
    js/cekim.js                dudak senkronu, göz kırpma, mekân + karakter katmanları, gece/sabah ışığı
    js/ekler.js                ara çekimler: konağın dışı, yağlı basamak, portre, anı, terlikler, bitiş kartı
    js/sahneler.js             51 çekimin listesi (zamanlar replik sürelerinden)
    js/ana.js                  kare oluşturma, geçişler, referans tarzı altyazı
    veri/zaman.js, diyalog.js  (üretilir) zaman çizelgesi, dudak senkronu
    fontlar/                   Merriweather, Lora, Patrick Hand (OFL)
  araclar/
    0_elevenlabs_uret.py       replikleri Eleven v4 ile üretir, Scribe ile doğrular, en iyisini seçer
    0b_efekt_muzik_uret.py     efektleri ve sahnelere göre zamanlanmış müziği üretir
    1_diyalog_uret.py          sesleri işler → zaman çizelgesi + dudak senkronu + SRT
    2_ses_mix.py               diyalog + müzik + ortam + efekt → ses/bolum_01_ses.wav
    3_render.js                paralel kare çizimi + H.264 + ses → MP4
    kare_onizle.js             seçili saniyeleri PNG olarak kaydeder
  ses/diyalog/elevenlabs/      seçilen ElevenLabs kayıtları (L01–L43) + rapor.json
  ses/diyalog/islenmis/        işlenmiş replikler
  ses/efekt/, ses/muzik/       ElevenLabs efektleri ve müzik
  ses/bolum_01_ses.flac        son ses miksi
  altyazi/                     SRT
cikti/                         MP4
```

## Yeniden üretmek

```bash
pip install numpy scipy soundfile pyloudnorm        # + ffmpeg, Node.js, Playwright (Chromium)
cd proje/araclar
python3 0_elevenlabs_uret.py       # (isteğe bağlı) replikler — ELEVENLABS_API_KEY ya da ortamın bağlı anahtarı
python3 0b_efekt_muzik_uret.py     # (isteğe bağlı) efektler + müzik
python3 1_diyalog_uret.py          # zaman çizelgesi + dudak senkronu + altyazı
python3 2_ses_mix.py               # → ses/bolum_01_ses.wav
node 3_render.js 4                 # 4 paralel işçi → ../cikti/merdivendeki_yag_bolum_01.mp4
ALTYAZI=0 node 3_render.js 4       # altyazısız sürüm
```

İzlemek ya da tek bir sahneye bakmak için `proje/animasyon/index.html` dosyasını açın (Boşluk tuşu oynatır). Belirli bir saniyeye gitmek için: `index.html?t=131`.

Bir repliği değiştirmek için `bolum01.json` dosyasını düzenleyin, ardından `0_elevenlabs_uret.py Lxx`, `1_diyalog_uret.py` ve `2_ses_mix.py` betiklerini çalıştırın. Çekimler yeni sürelere göre kendiliğinden kayar.

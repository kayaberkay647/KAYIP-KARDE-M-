# KAYNANAMIN MUSKASI

30 bölümlük dikey 2D korku dizisi. Gelin Zeynep, kaynanası Nermin ve muskalar.

| Bölüm | Başlık | Süre | Senaryo |
|---|---|---|---|
| 1 | Kına Gecesi Saçımı Kim Kesti? | 2:29 | [`bolum-01/`](bolum-01/SENARYO-VE-CEKIM-LISTESI.md) |
| 2 | Gelinliğimin Astarına Dikilmiş Muska | 2:24 | [`bolum-02/`](bolum-02/SENARYO-VE-CEKIM-LISTESI.md) |
| 3 | Arkamdan Su Döktüler, Ben Geri Dönemedim | 2:27 | [`bolum-03/`](bolum-03/SENARYO-VE-CEKIM-LISTESI.md) |

1080×1920, 30 fps, Türkçe seslendirme (dudak senkronlu) + altyazı. Paylaşım sürümleri: `cikti/kaynanamin_muskasi_bolum_XX_paylasim.mp4`.
- **Seri kuralları ve 30 bölüm akışı:** [`seri/SERI-KITABI.md`](seri/SERI-KITABI.md)

## Klasörler

```
seri/SERI-KITABI.md                 karakterler, sesler, görsel dil, hikâye sırları, 30 bölüm
bolum-01/                           bölümün okunabilir senaryosu ve çekim listesi
proje/
  seri.json                         karakter → ElevenLabs ses kimliği (tüm bölümlerde aynı)
  bolumler/bolum_01/replikler.json  replik metinleri + duygu etiketleri (tek kaynak)
  animasyon/
    index.html?bolum=1              tarayıcıda izle / sahneye bak (Boşluk = oynat, ?t=95 ile belirli an)
    js/cekirdek.js                  matematik, renk, kamera, gren, vinyet
    js/karakter.js                  karakter rigi: Zeynep, Nermin, Selin, misafirler; saç (kesik), başörtüsü, duvak, etek, gözyaşı
    js/mekan.js                     ODA (gündüz/gece) ve kına SALONU
    js/ekler.js                     ara çekimler (avuç + altın, yastık, kilit, makas, çanta, saat) ve kapanış eskizi
    js/ana.js                       zaman çizelgesi, dudak senkronu, renk tonları, geçişler, altyazı
    js/sahne_ortak.js               bölümler arası ortak sahne kurulumları (oda, yatak, ayna, salon, misafirler...)
    js/bolum_01.js … bolum_03.js    bölümlerin çekim listeleri (kamera, oyunculuk, efekt zamanları)
    veri/bolum_01_diyalog.js        (üretilir) replik süreleri, dudak senkronu, altyazı parçaları
    fontlar/                        Merriweather Bold Italic (OFL)
  araclar/
    0_ses_uret.py                   ElevenLabs ile replikleri seslendirir (harf zamanlı) ve işler
    1_efekt_uret.py                 ElevenLabs ses efektleri + seri müziği (önbellekli)
    2_ses_mix.py                    diyalog + ortam + efekt + müzik → −14 LUFS miks
    3_render.js                     kareleri çizer, H.264 + AAC MP4
    onizle.js                       seçili anları PNG olarak kaydeder
    senaryo_yaz.py                  zaman kodlu çekim senaryosunu (bolum-XX/) üretir
    profil.js                       kanal profil resimleri
  ses/diyalog/bolum_01/ham/         ElevenLabs ham kayıtları (önbellek; yeniden üretim kredi harcamaz)
  ses/efekt/, ses/muzik/            seri boyunca ortak efektler ve tema müziği
```

## Yeniden üretmek

```bash
pip install numpy scipy soundfile pyloudnorm         # + ffmpeg, Node.js, Playwright (Chromium)
cd proje/araclar
python3 0_ses_uret.py 1          # sesler (önbellekte olanlar tekrar üretilmez) + dudak senkronu + altyazı
python3 1_efekt_uret.py          # efektler + müzik (önbellekte olanlar tekrar üretilmez)
node 3_render.js 1 zaman         # zaman çizelgesi → ses/bolum_01_zaman.json
python3 2_ses_mix.py 1           # miks → ses/bolum_01_miks.wav
node 3_render.js 1 4             # 4 paralel işçi → cikti/kaynanamin_muskasi_bolum_01.mp4
ALTYAZI=0 node 3_render.js 1 4   # altyazısız sürüm
```

Bir repliği yeniden seslendirmek: `python3 0_ses_uret.py 1 L18` (ardından zaman → miks → render).
ElevenLabs anahtarı ortamın bağlı anahtarından ya da `ELEVENLABS_API_KEY` değişkeninden okunur.

## Sesler (ElevenLabs, Eleven v4)

| Karakter | Ses |
|---|---|
| Zeynep (gelin) | Cansu – Young and Soft |
| Nermin (kaynana) | Hurrem – Clear, Warm and Narrator (gece fısıltısı aynı ses, yankılı) |
| Selin (kuzen) | Beyda – Young and Friendly |
| Emre (damat) | Kaya – Friendly and Powerful |
| Hatice (anne) | Nursel – Natural and Calm |

Efektler ElevenLabs Sound Effects, tema müziği ElevenLabs Music ile üretildi.

## Düzenleme

- Replik metni / duygu: `proje/bolumler/bolum_01/replikler.json` → `0_ses_uret.py`
- Kamera, oyunculuk, kesmeler, efekt zamanı: `proje/animasyon/js/bolum_01.js` (her çekimde `kam`, `kesler`, `ses`, `ciz`)
- Ortam sesi seviyeleri: `proje/araclar/2_ses_mix.py` → `ORTAM`
- Kanal filigranı: `proje/animasyon/js/ana.js` → `FILIGRAN = '@kanaladi'`

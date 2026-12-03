# Kış Gelince — 1. Bölüm üretim hattı

Dikey (1080×1920, 30 fps) 2D animasyon. Referans videonun yapısını izler: soğuk açılış, iki iç ses (Elif / Baran),
~3 sn'lik çekimler, düz (konuşma) / italik (iç ses) altyazı, 18 sn'de bir taraf değiştiren tebeşir filigran,
beyaz flaş ve siyaha geçişler, mum boya "YAKINDA" bitiş kartı.

## Adımlar

| Adım | Komut | Çıktı |
|---|---|---|
| 1. Seslendirme (ElevenLabs TTS + STT doğrulama) | `python3 araclar/1_seslendir.py` | `ses/diyalog/Lxx.wav`, `veri/seslendirme.json` |
| 1b. Tempo düzeltme (bir kez) | `python3 araclar/1b_tempo.py` | süreler güncellenir |
| 2. Efekt + müzik (ElevenLabs) | `python3 araclar/2_efekt_muzik.py --sirali` | `ses/efekt/`, `ses/muzik/` |
| 3. Zaman çizelgesi | `python3 araclar/3_zaman.py` | `veri/zaman.json` (çekimler, replikler, altyazı kartları, ağız zarfı) |
| 4. Ses miksajı (−14 LUFS, ≤ −1 dBTP) | `python3 araclar/4_mix.py` | `cikti/ses_mix.wav` |
| 5. Görüntü (4 paralel parça) | `bash araclar/5_render.sh` | `cikti/video_sessiz.mp4` |
| 6. Birleştirme | `bash araclar/6_birlestir.sh` | `cikti/KIS-GELINCE_Bolum-01.mp4` |

ElevenLabs anahtarı ortamın ağ vekili tarafından eklenir; dosyalarda anahtar yoktur.

## Animasyon (`animasyon/`)

- `cekirdek.js` — çizim yardımcıları, renk, doku, fontlar
- `karakter.js` — karakterler (önden/arkadan, eklemli kollar, ifadeler, ağız, göz kırpma)
- `mekan.js` — gökyüzü, Kara Dağ, taş evler, dolmuş, iç mekân parçaları
- `ortak.js` — kamera, el, telefon, tespih, sınıf fotoğrafları, buz tutmuş yüz
- `s_yol.js` (1–14), `s_sinif.js` (15–25), `s_ev.js` (26–43), `s_gece.js` (44–54), `bitis.js` (bitiş kartı)
- `katman.js` — altyazı, filigran, geçişler, anı tonu, vinyet, gren
- `render.js` — önizleme: `node render.js --kontak 1-14 --cikti x.png`, tek kare: `--kare N`

Filigran adı `katman.js` içindeki `FILIGRAN_AD` sabitidir (şimdilik `@kisgelince`).

## 2. Bölüm — "Yoklamada Okunmayan İsim"

Aynı hat, `BOLUM=02` ortam değişkeniyle çalışır (1. bölüm dosyalarına dokunmaz; değişken verilmezse `01`):

```bash
BOLUM=02 python3 araclar/3_zaman.py
BOLUM=02 python3 araclar/4_mix.py
BOLUM=02 bash araclar/5_render.sh
BOLUM=02 bash araclar/6_birlestir.sh   # → bolum02/cikti/KIS-GELINCE_Bolum-02.mp4
```

- `bolum02/plan.py` — çekim süreleri, efekt/ortam/müzik yerleşimi; `bolum02/veri/`, `bolum02/ses/diyalog/` bölüme özel
- `araclar/yol.py` — bölüme göre dosya yolları; efekt ve müzik kütüphanesi (`ses/efekt`, `ses/muzik`) ortaktır
- `animasyon/b02/` — `ortak2.js` (yoklama defteri, kırağı, lojman kapısı ve sürgüler, kol IK), `s1_sinif.js` (1–22),
  `s3_koy.js` (23–30), `s4_nine.js` (31–38), `s5_gece.js` (39–54), `bitis.js` (bitiş kartı)
- Önizleme: `BOLUM=02 node render.js --kontak 39-54 --cikti x.png`

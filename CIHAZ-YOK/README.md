# CİHAZ YOK — çizgi film animasyonu

Sahnedeki stand-up komedyeni, hasta annesini götürdüğü devlet hastanesini anlatıyor: sevk, "hangi hastane?",
danışmanlık hizmeti ve "Cihazın olmadığını söylemek için buradayım." Orijinal ses korunur, görüntü tamamen çizimdir.

- Süre 23.5 sn · 1080×1920 · 30 fps · −15.3 LUFS · sonda kapanış/takip kartı **yok**
- Tek ses (komedyen). Anıdaki doktorun ve oğlun sözleri de erkek sesiyle anlatıldığı için yalnız o alıntı
  aralıklarında doktorun / oğlun ağzı oynar (`DOKTOR_ALINTI`, `OGUL_ALINTI`); anne hiç konuşmaz.
- Gerçek kişi, logo yok; komedyen genel bir çizgi film karakteri.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok, kamera yalnızca yavaş yaklaşır.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–1.25 | Sahne (kırmızı perde), başlık |
| 2 | 1.25–3.05 | Oğul hasta annesini devlet hastanesine götürür |
| 3 | 3.05–5.84 | Doktor "SEVK" kâğıdını uzatır |
| 4 | 5.84–8.9 | Koridorda yön levhası: 1., 2., 3., 4. hastane — "HANGİ HASTANE?" |
| 5 | 8.9–11.2 | Sahne (kahkaha) |
| 6 | 11.2–13.5 | Danışma bankosunda broşür: "DANIŞMANLIK HİZMETİ" |
| 7 | 13.5–15.05 | Sahne (kahkaha) |
| 8 | 15.05–18.65 | Doktor: "Biz bunu yapamıyoruz… cihazı yok" — duvarda cihazın boş yeri |
| 9 | 18.65–20.1 | Oğul: "Sen burada ne yapıyorsun?" |
| 10 | 20.1–23.5 | Doktor gururla: "GÖREVİM: CİHAZ YOK DEMEK" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/cihaz_yok.mp4
```

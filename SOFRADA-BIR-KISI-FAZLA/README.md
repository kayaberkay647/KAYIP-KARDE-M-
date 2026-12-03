# SOFRADA BİR KİŞİ FAZLA

Aile içi psikolojik korku dizisi — dikey 2D animasyon (1080×1920, 30 fps). Her bölüm 150 sn.

**1. Bölüm — «Dördüncü Tabak»** → `cikti/sofrada_bir_kisi_fazla_bolum_01.mp4`
Senaryo ve zaman çizelgesi: `senaryo/Bolum-01-Dorduncu-Tabak.md`

Açılış kancası (ilk 3 sn): «Üç kişiydik. Ama annem hep dört tabak koyardı.»

## Klasörler
```
senaryo/                      bölüm senaryosu + tam diyalog zaman çizelgesi
cikti/                        render edilmiş MP4
proje/
  veri/replikler.json         tek doğruluk kaynağı: replikler, sesler, ara süreler
  veri/zaman.json             kurulmuş zaman çizelgesi (kelime, altyazı, ağız)
  araclar/                    üretim hattı (aşağıda)
  ses/                        ham diyalog (ElevenLabs), katmanlar, nihai karışım
  animasyon/                  tarayıcıda çalışan animasyon (index.html)
```

## Üretim hattı
```bash
cd proje
python3 araclar/0_ses_uret.py          # ElevenLabs (Eleven v4, tr) ile repliklerin sesi
python3 araclar/0b_ses_dogrula.py      # Scribe ile yazıya döküp metinle karşılaştırır, uyuşmayanı yeniler
python3 araclar/1_zaman_kur.py         # replikleri art arda dizer; altyazı + ağız verisi
python3 araclar/2_ses_mix.py           # oda sesi, efekt, drone, müzik kutusu + diyalog → -14 LUFS
node    araclar/3_render.js 4          # kare kare çizer (Playwright/Chromium) → H.264 + ses
node    araclar/kare_onizle.js out 2.9 41.5 120   # seçilen anların PNG karesi
```
Önizleme için `proje/animasyon/index.html` dosyasını tarayıcıda açmak yeterlidir (ses: `proje/ses/bolum_01_ses.wav`).

Gerekenler: Node.js + Playwright (Chromium), ffmpeg, Python 3 (numpy, scipy, soundfile, pyloudnorm).
ElevenLabs anahtarı ortamın ağ geçidinden eklenir; başka yerde `ELEVENLABS_API_KEY` ver.

## Sesler (replikler.json → `sesler`)
| Karakter | Ses | Not |
|---|---|---|
| ELA (anlatıcı) | `xsGHrtxT5AdDzYXTQT0d` | yetişkin Ela, geçmiş zamanda |
| SEVİL | `Hvrobr8BhLPfiaSv2cHi` | anne |
| ALPER | `j82ax9yhzfYwq9lDvRWL` | baba |

Ses değiştirmek için ilgili `ses` kimliğini değiştirip `0_ses_uret.py --hepsi` çalıştırın.

## Animasyon motoru
Tek bir `kare(t)` fonksiyonu (durumsuz) her kareyi çizer: katmanlı vektör karakterler (iki kemikli kol, göz kırpma, saccade, ses zarfından ağız), üç mekân (yemek odası, mutfak, Ela'nın odası), kamera + alan derinliği bulanıklığı, renk derecelendirme, mum boya final. Çekim listesi `animasyon/js/cekim.js` ve `cekim2.js` içindedir; her kesme repliklerin kelime zamanlarına (`T('L10.k2')`) bağlıdır — bir replik değişirse çekimler kendiliğinden kayar.

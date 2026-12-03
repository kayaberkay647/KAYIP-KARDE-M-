# ANNEMİN KAHVE FALI

Aile içi psikolojik korku dizisi — dikey 2D animasyon (1080×1920, 30 fps). Her bölüm tam 150 sn.

**1. Bölüm — «Fincanın İçi»** → `cikti/annemin_kahve_fali_bolum_01.mp4`
Senaryo ve zaman çizelgesi: `senaryo/Bolum-01-Fincanin-Ici.md`

Açılış kancası (0. saniye, doğrudan konuşma): «Cemal… bu fincanda senin cenazeni gördüm.»

Referans videodan yalnız **biçim** alındı (sert kesme ritmi, anlatıcı + sahne içi diyalog, altyazı düzeni, mum boya final). Hikâye, karakterler ve replikler özgündür.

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
python3 araclar/2_ses_mix.py           # oda yankısı, foley, drone, müzik kutusu + diyalog → -14 LUFS
node    araclar/3_render.js 4          # kare kare çizer (Playwright/Chromium) → H.264 + ses
node    araclar/kare_onizle.js out 2.9 41.5 120   # seçilen anların PNG karesi (ÖLÇEK için OLCEK=0.5)
```
Önizleme için `proje/animasyon/index.html` dosyasını tarayıcıda açmak yeterlidir (ses: `proje/ses/bolum_01_ses.wav`).

Gerekenler: Node.js + Playwright (Chromium), ffmpeg, Python 3 (numpy, scipy, soundfile, pyloudnorm).
ElevenLabs anahtarı ortamın ağ geçidinden eklenir; başka yerde `ELEVENLABS_API_KEY` ver.

## Sesleri değiştirmek
`proje/veri/replikler.json` içindeki `sesler` bölümünde her karakterin ElevenLabs ses kimliği ve kararlılık/benzerlik/stil ayarı durur. Kimliği değiştir, sonra sırayla `0_ses_uret.py --hepsi`, `0b_ses_dogrula.py`, `1_zaman_kur.py`, `2_ses_mix.py`, `3_render.js` çalıştır. Bütün çekimler ve efektler konuşma zamanlarına bağlıdır; replik değişince kesmeler kendiliğinden kayar.

## Ses gerçekçiliği (stüdyo sesi değil)
Sesler sahnedeki odaya yerleştirilir: salon (yumuşak), fayanslı mutfak (parlak ve sert yankı), kapı ardından fısıltı (boğuk), iç ses için yakın mikrofon (kuru, sıcak). Düşük kararlılıklı insansı sesler, hafif sıkıştırma, 's' yumuşatma, satır başı küçük seviye farkları, anlatıcı nefesi ve her sahnede kendi oda tonu kullanılır. Foley ve gerilim katmanları zaman çizelgesine bağlıdır.

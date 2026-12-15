# ÇOCUK YAPMAK İÇİN DOĞRU YAŞ — çizgi film

10 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Telefonla çekilmiş "Hocana sor" videosunun sesi korunarak,
gönderilen referans animasyonun tarzında baştan çizildi: düz renkli, her yerde aynı kalın kahverengi konturlu karakterler,
sık kesmeler, yavaş yakınlaşma, vuruşlarda ani zoom/sarsıntı, çizgi roman efekt yazıları, kartlar ve damgalar,
beyaz + sarı vurgulu altyazı, çapraz ışık şeritleri, hafif kâğıt dokusu ve vinyet. Müzik yok, yalnız ses efektleri.
Sonda abone düğmesi yok; video hocanın bilmiş bakışı ve gözlüğünün parlamasıyla biter.

**Çıktı:** `cikti/cocuk_yapmak_icin_dogru_yas.mp4` (H.264 + AAC, -15.6 LUFS)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–2.4 | Çocuk yapmak için doğru yaş nedir? | genç çift kanepede düşünüyor, düşünce balonunda bebek, "25? 30? 35?" |
| 2.4–3.4 | diye bir soru gelmiş. | hoca telefona bakıyor, "Hocana sor" kartı belirir |
| 3.4–4.6 | Burada sizin yaşınızın | hoca orta plan, parmağıyla "siz"i gösterir |
| 4.6–5.6 | çok bir önemi yok. | mavi ışınlı sahne: "SİZİN YAŞINIZ 30" kartına kırmızı **ÖNEMSİZ** damgası, çift şokta |
| 5.6–7.2 | Annenizin yaşının önemi var. | altın ışınlı sahne: anneanne el sallar, "ANNENİZİN YAŞI 52" kartına yeşil **ÖNEMLİ!** damgası, pazı gösterir |
| 7.2–8.2 | Sonuçta çocuğa | anneanne ağlayan bebeği sallıyor ("INGAA!"), çift kanepede mısır ve telefonla keyif yapıyor |
| 8.2–10.3 | siz bakmayacaksınız. | hoca yakın plan: parmak sallar, gözlüğünü düzeltir, cam parlar |

Hocanın baş eğimi, başı indirmesi, göz kırpmaları, kaş kaldırması ve gülümsemesi orijinal videodan (MediaPipe yüz takibi) alınır;
ağız hareketi ses zarfı + harfe göre ağız şekli (a/e/ı-i/o-u/m-b-p) ile yapılır.

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: hoca (kıvırcık saç, gözlük), genç adam, genç kadın, anneanne, kundaktaki bebek
animasyon/js/mekanlar.js   hocanın odası + masa, oturma odası + kanepe, ışınlı sahne, soru kartı, yaş kartı, damga, düşünce balonu
animasyon/js/cizim.js      efekt yazısı, ter damlası vb., ışık şeritleri, vinyet, grein
animasyon/js/cekimler.js   7 çekimlik liste: kamera, pozlar, ifadeler, efekt zamanlaması
animasyon/js/ana.js        kare oluşturma + altyazı
animasyon/veri/            ses.js (ağız), yuz.js (hocanın yüz hareketi), altyazi.js
animasyon/fontlar/         Baloo 2 (OFL)
araclar/                   1_hareket_yakala.py, 2_veri_hazirla.py, 3_render.js, kare_onizle.js
hareket/mocap.json         videodan çıkarılan ham yüz verisi
ses/ses.flac               son ses (ses.wav üretilir, repoda yok)
```

## Yeniden üretmek

```bash
pip install numpy mediapipe opencv-python-headless       # + ffmpeg, Node.js, Playwright (Chromium)
cd araclar
python3 1_hareket_yakala.py /yol/orijinal.mp4 ../hareket/mocap.json /yol/modeller   # (isteğe bağlı, mocap.json hazır)
python3 2_veri_hazirla.py /yol/orijinal.mp4      # ses + dudak + yüz + altyazı verisi
node 3_render.js 4                               # → ../cikti/cocuk_yapmak_icin_dogru_yas.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 2.9 6.9 9.9      # seçili anları PNG olarak kaydet
```

Orijinal video repoda tutulmuyor (`*.mp4` yok sayılıyor); 2. adım sesi oradan aldığı için videonun yolu gerekir.

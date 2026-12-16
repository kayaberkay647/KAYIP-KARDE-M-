# SOĞAN YOK Kİ — çizgi film (göz yormayan sürüm)

28.35 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Takım elbiseli bir "başkan", yoksul bir aileyi
evinde ziyaret eder ve kameraya konuşur. Orijinal videonun sesi (arka plan müziği dahil) korunarak, önceki videolardaki
referans tarzında baştan çizildi: düz renkli, her yerde aynı kalın kahverengi konturlu karakterler, yavaş yakınlaşma,
çizgi roman efektleri ve kartlar, beyaz + sarı vurgulu altyazı.

Mekân sıcak ışıklı bir oturma odası: çizgili duvar, sekizgen duvar saati, tablo, tül perde, kırmızı halı, kanepe ve
önünde çay bardaklı yuvarlak sini sehpa. "Göz yormasın" ayarları aynen korundu:

- 8 çekim, sert kesme yerine 0.4 sn'lik çapraz geçiş
- sarsıntı, ani zoom, flaş yok; kamera yalnızca çok yavaş yakınlaşır
- kartlar, balonlar ve altyazı hafif büyüyerek ve solarak gelir
- "KAYIT" çerçevesindeki kırmızı nokta yanıp sönmez, yavaşça nabız atar
- kâğıt dokusu sabit ve kısık; efekt sesleri kısık

Sonda abone düğmesi yok; video herkesin güldüğü, tabakta "Photoshop'la eklenmiş" soğanın parladığı geniş planla biter.
Kişiler genel çizgi film karakterleri olarak çizildi; videodaki filigranlar ve reklam logosu kullanılmadı.

**Çıktı:** `cikti/sogan_yok_ki.mp4` (H.264 + AAC)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–3.5 | Bugün açlıktan ağzı kokan, rezil, fakir, perişan bir aileyi ziyarete geldik. | başkan kanepede kameraya konuşur, aileyi gösterir; aile bezgin; "KAYIT" çerçevesi |
| 3.5–6.7 | "Hükümetten memnun muyuz?" — "Değilim." — "Kaç yıldır fakirsin?" — "Doğuştan fakiriz." | başkan + baba ikili plan; baba avuçlarını açıp omuz silker |
| 6.7–11.2 | Arkadaşlar, burası yemin ediyorum bir kara delik. Şurda yarım saat kaldım, benim hayallerim mayallerim hiçbir şeyim yok. | yakın plan: arkada dönen kara delik, "30 DK" saati, düşünce bulutunda ev/araba/yıldız grileşip söner |
| 11.2–15.5 | Kardeşim Cenk 25 yaşında ama bu halde. — Neden? — Ülkenin sinirinden, stresinden. | yorgun Cenk; "25 YAŞINDA / görünüş: 65" kartı; başının üstünde yağmurlu stres bulutu |
| 15.5–19.3 | "Büyüyünce ne olacaksın?" — "Bilmiyorum." — "Yok mu bir şey?" — "Yok." — Evet, gençlerin umudu yok. | arkadaki çocuk omuz silker, başını sallar; başkan kameraya döner, "UMUT" pili %0'a iner |
| 19.3–21.8 | "Başkanım, gitmeden bir soğan kıralım." — "Hadi kıralım." | baba teklif eder, başkan ellerini ovuşturur |
| 21.8–25.3 | "Soğan yok ki." — "Var mı?" — "Ben eklerim ya, Photoshop'la falan bir şeyler." | sehpa planı: boş tabak, aile "yok" diye başını sallar; seçim çerçevesi + "+ SOĞAN", tabakta soğan belirir |
| 25.3–28.35 | (müzik) | geniş plan: herkes güler, başkan başparmak kaldırır, soğan parlar |

Başkanın baş eğimi, baş çevirmesi ve kaş hareketi orijinal videodan (MediaPipe yüz takibi) yarım güçle alınır.
Ağız hareketi ses zarfı + harfe göre ağız şekli (a/e/ı-i/o-u/m-b-p) ile yapılır; arka plan müziği yüzünden zarf
konuşma bandından (250–3500 Hz) çıkarılır ve yalnızca o anda konuşan karakterin ağzı oynar.

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: başkan (takım elbise, kravat), baba, Cenk, kız çocuk, genç kadın, iki oğlan
animasyon/js/mekanlar.js   oturma odası, kanepe, sini sehpa (çay bardakları, çerez, boş tabak)
animasyon/js/esyalar.js    soğan, kara delik, saat, hayal ikonları, kayıt çerçevesi, stres bulutu, seçim çerçevesi, umut pili
animasyon/js/cizim.js      bulut/balon, ışıltı, sakin doku katmanları
animasyon/js/cekimler.js   8 çekimlik liste: kamera, pozlar, ifadeler, efekt zamanlaması
animasyon/js/ana.js        kare oluşturma, çapraz geçiş, altyazı
animasyon/veri/            ses.js (ağız), yuz.js (başkanın yüz hareketi), altyazi.js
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
node 3_render.js 4                               # → ../cikti/sogan_yok_ki.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 8.6 12.9 24.9    # seçili anları PNG olarak kaydet
```

Orijinal video repoda tutulmuyor (`*.mp4` yok sayılıyor); 2. adım sesi oradan aldığı için videonun yolu gerekir.

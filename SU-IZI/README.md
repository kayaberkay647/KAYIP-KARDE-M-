# SU İZİ — çizgi film (göz yormayan sürüm)

27.4 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Bir stand-up gösterisinden alınmış kısa hikâyenin sesi
(salondaki kahkaha dahil) korunarak, önceki videolardaki referans tarzında baştan çizildi: düz renkli, her yerde aynı kalın
kahverengi konturlu karakterler, yavaş yakınlaşma, kartlar ve küçük efektler, beyaz + sarı vurgulu altyazı.

Anlatıcı mor-mavi fonlu, yaldız çerçeveli bir sahnede başlar ve biter. Arada anlattıkları canlandırılır: sokak, salon,
mutfak ve gri set üstü ocağın yakın planı. "Göz yormasın" ayarları aynen korundu:

- 11 çekim, sert kesme yerine 0.4 sn'lik çapraz geçiş
- sarsıntı, ani zoom, flaş yok; kamera yalnızca çok yavaş yakınlaşır
- kartlar, balonlar ve altyazı hafif büyüyerek ve solarak gelir
- kâğıt dokusu sabit ve kısık; efekt sesleri kısık

Sonda abone düğmesi yok. Videonun sonundaki argo kelime sesten kısılıp yumuşak bir "bıp" ile kapatıldı; altyazıda da
yok. Görüntüde anlatıcı o anda elini ağzına kapatır, yanında "#?!" balonu çıkar. Komedyen genel bir çizgi film karakteri
olarak çizildi; adı, tişörtündeki yazı ve logo ile videodaki filigranlar kullanılmadı.

**Çıktı:** `cikti/su_izi.mp4` (H.264 + AAC)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–1.8 | Kadınların detay görmesine hayranım. | sahne: anlatıcı gözünü gösterir, büyüteçte göz |
| 1.8–4.1 | Bundan 10 sene önce bizimkiler Sivas'a köye gitti. | sokak: "10 YIL ÖNCE" kartı; bavullu araba "SİVAS / KÖY YOLU" tabelasına doğru gider, anlatıcı el sallar |
| 4.2–5.9 | Ben de ev boş diye kız arkadaşımı çağırdım. | salon: telefon, "EV BOŞ!" kartı, "DİNG DONG", kapıda kız arkadaş ve kalpler |
| 5.9–7.2 | Bir hafta yedik, içtik, takıldık. | kanepede pizza ve kahkaha; duvar takviminde yedi gün çizilir, "7 GÜN" kartı |
| 7.2–9.1 | Kızcağız sağ olsun, son gün evi de temizledi. | ocağın yakın planı: sarı bez döner, izler kaybolur, cam ışıldar |
| 9.1–10.4 | Ertesi gün bizimkiler geldi. | kapı açılır, anne baba bavullarla girer; anlatıcı masum el sallar, ter damlası |
| 10.5–14.6 | Annem mutfağa girdikten 5 dakika sonra beni çağırıp "Sen bu eve bir kız mı getirdin?" diye sordu. | mutfak: anne ocağa bakar, gözlüğü parlar; "5 DK SONRA", "OĞLUM!"; eller belde sorgu |
| 14.7–18.9 | "Hayır" dedim. — "Doğru söyle" dedi. — "Valla billa getirmedim" dedim. — "Evladım, boşuna yemin etme. | ikili plan: başını sallar, el kalpte yemin, ter; anne parmak sallar |
| 19.1–20.0 | Benim mal oğlum… | annenin yakın planı: bilmiş gülümseme, gözlük parlar |
| 20.0–23.6 | …bu gri set üstü ocağa su izi bırakmadan silemez" dedi ya. | ocak yakın plan: "GRİ SET ÜSTÜ OCAK", büyüteç tarar, "OĞLUM SİLSE:" ekinde su izleri, "SU İZİ: 0" damgası |
| 23.6–27.4 | Ya, ha ha… (kahkaha) | sahne: anlatıcı güler, argo kelimede eli ağzında, sonra kollarını açar |

Sahnedeki anlatıcının baş eğimi, başı kaldırıp indirmesi, baş çevirmesi, göz kırpmaları, kaş kaldırması ve gülümsemesi
orijinal videodan (MediaPipe yüz takibi) alınır. Ağız hareketi ses zarfı + harfe göre ağız şekli (a/e/ı-i/o-u/m-b-p) ile
yapılır. Hikâye sahnelerinde yalnız genç anlatıcının ağzı kendi sözlerinde oynar; annenin sözleri de erkek
anlatıcının sesiyle söylendiği için annenin ağzı kapalı kalır ve sözleri konuşma balonunda verilir.

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: anlatıcı (siyah tişört), kız arkadaş, anne (topuz, yuvarlak gözlük), baba (bıyık)
animasyon/js/mekanlar.js   stand-up sahnesi, salon (kapı, takvim, kanepe), mutfak, sokak, ocak yakın planı (su izi 0..1)
animasyon/js/esyalar.js    mikrofon, bavullu araba, yol tabelası, bavul, telefon, pizza, takvim, bez, büyüteç, kart, bağırma balonu
animasyon/js/cizim.js      bulut/balon, ışıltı, sakin doku katmanları
animasyon/js/cekimler.js   11 çekimlik liste: kamera, pozlar, ifadeler, efekt zamanlaması
animasyon/js/ana.js        kare oluşturma, çapraz geçiş, altyazı
animasyon/veri/            ses.js (ağız), yuz.js (anlatıcının yüz hareketi), altyazi.js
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
node 3_render.js 4                               # → ../cikti/su_izi.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 5.5 13.9 22.7    # seçili anları PNG olarak kaydet
```

Orijinal video repoda tutulmuyor (`*.mp4` yok sayılıyor); 2. adım sesi oradan aldığı için videonun yolu gerekir.

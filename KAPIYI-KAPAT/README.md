# KAPIYI KAPAT — çizgi film animasyonu

Bir baba anlatıyor: ergenliğe giren oğlu odasına çekilir, sorulara bıkkın, yemeğini tepsiyle bilgisayar başına
götürür. Uzmanlar "kendi alanını belirliyor, sorun yok" der ama anne oğlunu özler. Anne kapıyı tıklatır:
"Oğluşum, babanla yemek yiyoruz…" — "Anne. Kapıyı kapat." Sonra gözyaşlarıyla babaya döner: "Bu çocuğun
özgürlüğe ihtiyacı var, bunu ona vereceksin." Orijinal ses korunur; görüntü baştan, kendi tarzımızla çizildi.

- Süre 97 sn · 1080×1920 · 30 fps · sonda kapanış/takip kartı **yok**
- Tek ses (baba): babanın ağzı yalnız kendi konuştuğu çekimlerde oynar. Annenin sözlerini de baba aktardığı için
  annenin ağzı kapalı kalır (`ANNE_ALINTI`); oğlun "Anne." ve "Kapıyı kapat." sözlerinde oğlun ağzı oynar (`OGUL_SATIR`).
- Küfür (54.04–54.66) yumuşak bıpla kapatıldı (orijinaldeki sert bıp da kısıldı), altyazıda `***`.
- Eller yeni çizgi film eli: işaret, açık avuç, yumruk; kapı tıklatma, göz silme, kulaklık kaydırma hareketleri.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, flaş/sarsıntı yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–4.25 | Koridor: kulaklıklı oğul "ÖZEL ALAN" kapısından girer, kapı kapanır (başlık) |
| 2–5 | 4.25–11.5 | Baba anlatır; okuldan / maçtan dönen oğula sorular, etrafında soru işaretleri |
| 6–8 | 11.5–19.4 | Oğul kapıyı kapatır; baba: "Sorun yok dediler… ama karıma anlatamıyorum" |
| 9 | 19.4–23.0 | Anne aile fotoğrafını göğsüne bastırır, kalpler |
| 10–11 | 23.0–28.05 | Sofrada boş sandalye; oğul odasında bilgisayar başında tepsiden yer |
| 12–14 | 28.05–39.0 | Anne parmakla gösterir; içeriden "DIN DIN DIN", bardakta su titrer; baba kırık kalp |
| 15–21 | 39.0–66.0 | Karı-koca tartışması (bıp), anne kalkıp kararlı adımlarla gider |
| 22–24 | 66.0–79.45 | Anne kapıyı tıklatır, başını uzatır; oğul kulaklığını kaydırır: "Anne. Kapıyı kapat." |
| 25–27 | 79.45–91.75 | Anne kapıyı kendi yüzüne kapatır, gözyaşlarıyla sofraya döner, babayı gösterir |
| 28 | 91.75–97 | Baba: "Bu nedir oğlum ya?" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/kapiyi_kapat.mp4
```

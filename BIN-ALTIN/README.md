# BİN ALTIN — çizgi film animasyonu

Mum ışığında masasında oturan bir hoca anlatır: Kâbe'nin karşısında hep "Beni haramdan koruduğun için sana
hamdolsun" diye dua eden genç, yıllar önce bulduğu bin altınlık torbayı eksiksiz sahibine vermiştir. Tüccar ona
otuz altın verir; sonra genç, güzel ahlaklı bir tüccar kızıyla evlenir ve çeyizin arasında o tanıdık torbayı görür:
kalan altınlar, babanın kızının çeyizi için sakladığı paradır. Ders: rızık yolunu bulur; helal dairesinde kal,
Rabbine güven. Orijinal ses korunur; bütün görüntü bizim tarzımızla çizilmiştir (gerçek kişi, logo yoktur).

- Süre 129.3 sn · 1080×1920 · 30 fps · −14.5 LUFS · kapanış/takip kartı **yok**
- Tek erkek anlatıcı. Hoca yalnız kendi çekimlerinde konuşur; genç, soran adam ve tüccar yalnız kendi sözlerinde.
  Gelinin sözü erkek sesiyle anlatıldığı için gelinin ağzı kapalıdır, söyledikleri balonda resimlerle verilir.
- Anı bölümü (19.8–92.3 sn) hafif sıcak bir renk tonuyla ayrılır. Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–3.5 | Hoca masasında; başlık |
| 2–5 | 3.5–19.8 | Kâbe avlusunda dua eden genç; merak edenler soruyor, genç anlatmaya başlıyor ("YILLAR ÖNCE") |
| 6–9 | 19.8–33.3 | Yerde torba, içi altın ("1000 ALTIN"); nefsin düşüncesi, vicdanın reddi, sahibini arayış |
| 10–12 | 33.3–47.5 | Seslenen tüccar, tarif, teslim; tüccarın gözyaşı ve "30 ALTIN" |
| 13–14 | 47.5–58.6 | Evlilik önerisi, kabul; katırlarla gelen çeyiz |
| 15–18 | 58.6–92.3 | Çeyizdeki tanıdık torba; gelinin anlattıkları balonda; "HELAL" |
| 19–23 | 92.3–129.3 | Hoca; rızık yolu, "NEFİS" ✗ / "SABIR" ✓, açılan kapı; "RABBİNE GÜVEN" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/bin_altin.mp4
```

# HAMİLE ERKEK — çizgi film animasyonu

Sahnede bir komedyen "Erkeğin hamile olduğunu düşünelim" diye başlar: banyoda test çubuğunu bir buçuk metre
öteye koyup nişan alan adam, tutturunca sevinir. Sonra evde aşerme: hamile eşler meyve ister, hamile erkek ise
telefonda "Canım, gelirken iki kırmızı alır mısın?" der; eşi sarı getirince gözyaşları, şişen göbek ve "yalnız
bırakır mısın" sahnesi gelir. Orijinal ses korunur; bütün görüntü bizim tarzımızla çizilmiştir (gerçek kişi, logo,
marka yoktur; altyazıdaki marka adları renklerle değiştirilmiştir).

- Süre 50.6 sn · 1080×1920 · 30 fps · −14.7 LUFS · kapanış/takip kartı **yok**
- Tek erkek ses. Komedyen sahnede ve hamile adam rolünde yalnız kendi sözlerinde konuşur; eşin ağzı kapalıdır.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok, düz ve sakin renkler.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–5.1 | Sahnede komedyen; başlık, düşünce balonunda simgeler |
| 2–3 | 5.1–15.2 | Banyo: test çubuğu "1,5 METRE" öteye, nişangâh |
| 4–5 | 15.2–21.8 | "TUTTURDU!" ve pozitif test; sahnede kahkaha |
| 6–8 | 21.8–32.7 | Meyve isteyen hamile eş; telefonda "iki kırmızı"; eşin getirdiği sarı |
| 9–10 | 32.7–44.4 | "Ben sana sarı mı dedim?!" gözyaşı; "ŞİŞ!" göbek |
| 11–12 | 44.4–50.6 | "Yalnız bırakır mısın" — eş çıkar; "İKİ DAKİKA SONRA" ağlayan adam; sahne |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 3                      # → cikti/hamile_erkek.mp4
```

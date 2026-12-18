# STRES YAPMA — çizgi film animasyonu

Aydınlık oturma odasında kanepesine oturmuş bir teyze kameraya dönüp sevgiyle azarlar: "Stres yaptın da ellerine ne
geçti? Ağlama, sabırlı ol, kendine bak, sen can sağlıklısın." Orijinal ses korunur; görüntü tamamen bizim tarzımızla
çizilmiş genel bir teyze karakteridir (gerçek kişi değildir).

- Süre 45.4 sn · 1080×1920 · 30 fps · −15.7 LUFS · sonda siyah ekran kesildi, kapanış/takip kartı **yok**
- Tek kadın sesi: teyzenin ağzı kendi sesiyle oynar; el hareketleri cümlelere göre (avuç açma, parmak sallama, el göğüste).
- Söyledikleri yanında küçük, sakin resimlerle canlanır: fırtına bulutu, gece ve gözyaşı, kum saati, kalp.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–5.6 | Kanepede teyze: "Ellerine ne geçti?"; başlık |
| 2 | 5.6–11.5 | "Stres yapma, kendini harap ettin" — düşünce bulutunda fırtına |
| 3 | 11.5–16.6 | "Sabaha kadar ağladın" — ay, yıldızlar, gözyaşı |
| 4 | 16.6–21.7 | "Ağlama, sabırlı ol, her şey sabır" — SABIR kartı + kum saati |
| 5 | 21.7–29.9 | "Stres iyi değil, sana zarar verir" — yasaklı fırtına bulutu |
| 6 | 29.9–35.0 | "Stres nedir?" — omuz silker |
| 7 | 35.0–39.6 | "Kendine bak, sen can sağlıklısın" — gülümser, kalpler |
| 8 | 39.6–45.4 | "Stres yok! Yapma, yapma." — STRES YOK kartı |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/stres_yapma.mp4
```

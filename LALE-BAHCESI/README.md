# LALE BAHÇESİ — çizgi film animasyonu

"Benim bir sürü dostum var" diyen gence babası bir sınav kurar: gece yarısı çuvalla dostlarının kapısını
çalacak, "Başım belada" diyecektir. Hiçbir kapı açılmaz; babanın tek dostu, lale bahçeli yaşlı adam ise
hiçbir şey sormadan çuvalı bahçesine gömer, üstüne lale diker; ertesi gün yediği tokada bile tebessüm eder.
Orijinal ses korunur; bütün görüntü bizim tarzımızla baştan çizilmiştir (gerçek kişi, logo, yazı yoktur).

- Süre 58.6 sn · 1080×1920 · 30 fps · −15.4 LUFS · sondaki "videoyu ona yolla" çağrısı kesildi, kapanış/takip kartı **yok**
- Erkek anlatıcı; ağızlar yalnızca konuşan karakterin kendi cümlesinde oynar (oğul, baba, ilk dost, yaşlı adam).
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok; tokat anı sakin bir "ŞAK!" rozetiyle gösterilir.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–4.4 | Gece sokağı, kapı çalınır; başlık |
| 2 | 4.4–11.6 | Avluda oğul ve baba: "Dost dediğin bir tane olur" |
| 3 | 11.6–17.6 | Koç çuvala konur, baba planı anlatır |
| 4 | 17.6–25.0 | Oğul sırtında çuval üç kapıyı çalar: azar, çarpılan kapı, sönen ışık |
| 5 | 25.0–31.5 | Lale bahçeli ev: "Gir evladım, ye, yat, dinlen" |
| 6 | 31.5–35.8 | Gece bahçeye çukur kazılır, çuval gömülür, üstüne lale |
| 7 | 35.8–40.1 | Baba: "Sınav daha bitmedi, yarın bir tokat" |
| 8 | 40.1–46.9 | Cami avlusu, abdest; tokat, tebessüm |
| 9 | 46.9–51.5 | "Biz birkaç tokada lale bahçesini bozmayız" |
| 10 | 51.5–58.6 | Lale bahçesi: "Senin lale bahçeni bozmayacak bir dostun var mı?" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/lale_bahcesi.mp4
```

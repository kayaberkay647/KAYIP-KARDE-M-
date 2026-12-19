# İNSAN OL — çizgi film animasyonu

Konuşan kişi gösterilmez; anlatılanlar çizilir. "Ben ilahım ve Rabbim" diyen Firavun'un bile rızkı kesilmez:
Nil kıyısında ekinler, sepetler dolu kalır. Oysa insan, beş dakika geç kalan çalışanını işten kovar. Allah,
Firavun'a söz hakkı verir ("ve mâ Rabbü'l-âlemîn" dediği taht salonunda yüksek pencereden süzülen ışık);
kendi düşmanına bile "buyurun" denmiştir. Son sahnede patron, geç kalan çalışanını dinler: "İNSAN OL".
Orijinal ses korunur; bütün görüntü bizim tarzımızla çizilmiştir (gerçek kişi, logo yoktur).

- Süre 30.5 sn · 1080×1920 · 30 fps · −15.1 LUFS · kapanış/takip kartı **yok**
- Tek erkek ses, anlatım dış sestir; yalnız Firavun kendi alıntı sözlerinde konuşur, diğerlerinin ağzı kapalıdır.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok, düz ve sakin renkler.

| # | süre | görüntü |
|---|------|---------|
| 1–2 | 0–5.5 | Taht salonunda Firavun ("KİBİR"); Nil kıyısında bolluk ("RIZIK") |
| 3–4 | 5.5–14.95 | Ofis: saat 09:05, geç kalan çalışan, kızgın patron; kutusuyla binadan çıkış ("KOVULDU") |
| 5–6 | 14.95–19.7 | Saray terasında meydan okuyan Firavun; bolluk sürüyor ("RIZIK KESİLMEDİ") |
| 7 | 19.7–28.5 | Işık süzülen taht salonu, "SÖZ HAKKI", soru balonu |
| 8 | 28.5–30.5 | Patron çalışanını dinler: "İNSAN OL" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 2                      # → cikti/insan_ol.mp4
```

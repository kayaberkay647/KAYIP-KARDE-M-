# ŞEMSİYE — çizgi film animasyonu

Yağmurda arkadaşına şemsiyesini veren adam, sonra her karşılaşmada bunu başına kakar: "O gün şemsiye çok işine
yaradı, değil mi? Nasıl ıslanırdın ama…" Bir, iki, üç, beş… Havuzun kenarından geçerken arkadaşı kendini suya
atar: "En fazla bu kadar ıslanırdım, tamam mı?" Ders: İnsandan isteme, verse minnet, vermese zillet; Allah'tan
iste, verse nimet, vermese hikmet. Orijinal ses korunur; görüntü tamamen bizim çizimimizdir.

- Süre 53.2 sn · 1080×1920 · 30 fps · −15.0 LUFS · kapanış/takip kartı **yok**
- Erkek anlatıcı; şemsiyeyi veren ve arkadaşı yalnızca kendi cümlelerinde konuşur.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, hafif yağmur, sarsıntı/flaş yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–5.0 | Yağmurlu sokak, şemsiye verilir; başlık |
| 2 | 5.0–10.1 | Arkadaş şemsiyeyle eve gider |
| 3 | 10.1–19.7 | Güneşli gün, karşılaşma: "Çok işine yaradı, değil mi?" / "Allah razı olsun" |
| 4 | 19.7–26.6 | Tekrar tekrar hatırlatma |
| 5 | 26.6–30.0 | Başa kakma sayacı: 1, 2, 3, 5 |
| 6 | 30.0–34.8 | Park ve havuz: arkadaş kendini suya atar |
| 7 | 34.8–39.9 | Sırılsıklam: "Başıma kakıp durma şimdi!" |
| 8 | 39.9–53.2 | Akşam göğü ve gökkuşağı: "İnsandan isteme… Allah'tan iste" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/semsiye.mp4
```

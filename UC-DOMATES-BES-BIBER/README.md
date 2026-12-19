# 3 DOMATES 5 BİBER — çizgi film animasyonu

Sabah kahvaltısında kendine küçük bir tepsi hazırlayan adam, paylaştığı fotoğrafa gelen "Olan var, olmayan var,
sen niye bunu paylaşıyorsun?" yorumuna sinirlenir: "Altı üstü 3 tane domates, 5 tane biber la! Derdin ne senin?"
Orijinal ses korunur; görüntü baştan, kendi çizgi film tarzımızla çizildi.

- Süre 19.2 sn · 1080×1920 · 30 fps · sonda kapanış/takip kartı **yok**
- Tek ses: adamın ağzı yalnız konuşurken oynar; eller yeni çizgi film eli (işaret, açık avuç, yumruk).
- Domates ve biberler tepsiye tek tek konur, yakın çekimde tek tek sayılır (1-2-3, 1-2-3-4-5).
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, flaş/sarsıntı yok. Uygulama adı ya da logo yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–3.0 | Güneşli mutfak, kareli örtülü masa; tepsiye domates ve biberler konur (başlık) |
| 2 | 3.0–5.1 | Tepsi yakın: 3 domates, 5 biber sayılır |
| 3 | 5.1–9.1 | Telefonda paylaşım ve yavaşça gelen yorum |
| 4 | 9.1–14.5 | Sinirli: parmak sallar, avuç açar, yumruk; başında küçük fırtına bulutu |
| 5 | 14.5–17.75 | Bir elinde domates, bir elinde biber: "Altı üstü…" |
| 6 | 17.75–19.2 | Yakın, avuçlar yukarı: "Derdin ne senin la?" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/uc_domates_bes_biber.mp4
```

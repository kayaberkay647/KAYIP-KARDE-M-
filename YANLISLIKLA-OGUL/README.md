# YANLIŞLIKLA OĞUL — çizgi film animasyonu

Motor üstünde anlatılan fıkra: kızı 10.000 lira ister, baba 15.000 yollar ("IBAN'ın ezberimde").
Oğlu 500 isteyince baba onu tanımaz, adını bile soramaz: "Yaptığım yanlışları çabuk unutuyorum ki içime dert olmasın."
Orijinal ses korunur, görüntü tamamen çizimdir.

- Süre 31.6 sn · 1080×1920 · 30 fps · −15.2 LUFS · sonda kapanış/takip kartı **yok**
- Tek anlatıcı üç sesi canlandırır (kız ince sesle, baba ve oğul erkek sesiyle; perdeyle ayrıldı):
  her karakterin ağzı yalnız kendi satırlarında oynar (`KIZ_SATIR`, `BABA_SATIR`, `OGUL_SATIR`). Telefon kulakta, ağzı kapatmaz.
- Telefon görüşmeleri bölünmüş ekranla (üstte çocuk, altta baba) verilir.
- Gerçek kişi, logo yok, banka adı yok; göz yormayan kurgu (0.4 sn yumuşak geçişler, sarsıntı/flaş yok).

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–4.0 | Bölünmüş ekran: kız (pembe oda) / baba (berjer koltuk); başlık — "10.000 TL?" |
| 2 | 4.0–7.9 | Baba tek: havale ekranı "15.000 TL GÖNDERİLDİ" |
| 3 | 7.9–12.1 | "Ezberimde benim" — "Aslan babam benim!" kalpler |
| 4 | 12.1–16.9 | Oğul arar (dağınık oda): "Sen kimsin?" — baba bezgin |
| 5 | 16.9–22.9 | "500 TL?" — babanın düşünce balonu: "Adı neydi?" |
| 6 | 22.9–25.3 | Oğul tek, kırgın: "Adımı sen koydun!" |
| 7 | 25.3–31.6 | Baba tek: "YANLIŞLARIM — 1. OĞLAN" · "YAZ BANA!" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/yanlislikla_ogul.mp4
```

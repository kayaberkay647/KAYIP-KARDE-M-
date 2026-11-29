# GÖRÜMCENİN AYNASI — 1. Bölüm: "Çeyizden Ayna"

Yastığımdaki Muska ile aynı çizim motoru ve tarz. Süre 2:15, 1080×1920, 30 fps.
Senaryo: `../Bolum-01-Ceyizden-Ayna.md` · Dizi planı: `../DIZI-PLANI.md`

## İzlemek / video almak
```
cd GORUMCENIN-AYNASI/bolum01
node video_disa_aktar.js          # → GorumceninAynasi_Bolum1.mp4
```

## Yapı
- `../animasyon/motor.js`, `../animasyon/mekanlar.js` → ortak motor (Yastığımdaki Muska'dan kopya)
- `../animasyon/karakterler.js` → bu dizinin karakterleri (ELIF, MURAT, ZERRIN, SUKRAN, YANSIMA), oymalı ayna (`oymaliAyna`) ve Zerrin'in odası
- Bu klasörde: `replikler.json`, `efektler.json`, `sahneler.js` (35 çekim), `araclar/zaman_cizelgesi.py`, `ses/`

Aynadaki yansıma (`YANSIMA`) Elif'in sesiyle (Gözde) konuşur; `zaman_cizelgesi.py` içindeki `ISLEM['Y01']` filtresi sesi kalınlaştırıp yankı ekler.

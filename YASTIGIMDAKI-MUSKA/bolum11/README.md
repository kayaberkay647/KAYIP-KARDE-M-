# YASTIĞIMDAKİ MUSKA — 11. Bölüm: "Emre Uyanıyor"

1. bölümle aynı tarz, karakterler, sesler ve çizim motoru. Süre 2:15, 1080×1920, 30 fps.
Senaryo: `../Bolum-11-Emre-Uyaniyor.md`

Fısıltı yok, replikler doğal ses tonunda. Giriş: Nazlı elinde Emre'nin büyülü yastığıyla.

## İzlemek / video almak
```
cd YASTIGIMDAKI-MUSKA/bolum11
# index.html'i Chrome'da aç, ya da:
node video_disa_aktar.js          # → YastigimdakiMuska_Bolum11.mp4
```

## Yapı
Bütün bölümler aynı motoru paylaşır:
- `../animasyon/motor.js` → karakterler, iskelet, aksesuarlar (muska, telefon, düğümlü iplik, sarma tabağı…)
- `../animasyon/mekanlar.js` → mutfak, antre, yatak odası, banyo, büyü odası, Hatice'nin salonu, ofis, banyo kapısı
- `../animasyon/fontlar/` → Lora

Bu klasörde yalnızca bölüme özel olanlar var: `replikler.json`, `efektler.json`, `sahneler.js` (29 çekim), `araclar/zaman_cizelgesi.py` (çekim listesi ve fon sesleri), `ses/`.

## Sesi yenilemek
```
python3 araclar/ses_uret.py H05        # bir repliği yeniden üret
python3 araclar/ses_uret.py --kontrol  # telaffuz kontrolü
python3 araclar/efekt_uret.py          # eksik efektleri üret
python3 araclar/zaman_cizelgesi.py     # zamanlama + miksaj
```
Geçmişe dönüş sahneleri (1984) `index.html` içindeki `sepya` renk ayarıyla çizilir. Genç Hatice `motor.js` içindeki `GENC_HATICE` karakteridir.

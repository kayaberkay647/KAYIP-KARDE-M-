# HAM MADDE — çizgi film animasyonu

Köy avlusunda kocasına çıkışan başörtülü kadının sözleri ("Ham madde ve tedarik bizden, taşeron firmanın tavrına bak…"),
orijinal sesi korunarak sakin bir 2B çizgi filme dönüştürüldü (1080×1920, 30 fps, 17.6 sn; son 2.6 sn
"Bulmuşken kaybetme! Takip et, sen de kahkahaya boğul!" kapanış kartı).

- `cikti/ham_madde.mp4` — altyazılı video
- Karakterler genel çizgi film tipleridir; orijinaldeki yazı/filigran alınmadı.
- Göz yormasın: 0.4 sn çapraz geçişler, yalnızca yavaş yaklaşma/kaydırma; sarsıntı ve flaş yok.

## Çekimler
| Süre | Sahne |
|---|---|
| 0–3.1 | Avlu: "HAM MADDE" kartı, düşünce balonunda bebek, "YETENEK!" |
| 3.1–6.5 | Avlu geniş: kocayı gösterir ("BU ADAM!"), koca başını kaşır, fırtına bulutu |
| 6.5–9.55 | Yakın: elini göğsüne koyar, parmak sallar ("KIYMET BİLMEZ") |
| 9.55–11.4 | Üretim bandı: HAM MADDE / TEDARİK kolileri makineye girer, kundakta bebek çıkar ("BİZDEN!") |
| 11.4–15.0 | Avlu: baretli "TAŞERON" koca taburede çay içer, kadın kollarını kavuşturup başını sallar; ardından kapanış kartı |

## Yeniden üretmek
```
cd araclar
python3 2_veri_hazirla.py <video.mp4>   # ses.wav/flac, ağız + yüz verisi, altyazı
node 3_render.js 4                      # → cikti/ham_madde.mp4
```

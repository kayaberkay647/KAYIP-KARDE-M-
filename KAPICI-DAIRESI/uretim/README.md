# Kapıcı Dairesi — üretim hattı

Dikey (1080×1920, 30 fps) 2D animasyon dizisi. Kış Gelince ile aynı yapı:
- **Açılış:** soğuk açılış, ilk replik videonun 0,1. saniyesinde başlar.
- **Çekimler:** ~3 sn'lik çekimler.
- **Altyazı:** düz (konuşma) / italik (iç ses).
- **Geçişler:** beyaz flaş ve siyaha geçiş.
- **Bitiş:** mum boya "YAKINDA" kartı.

Dizi adı, mavi emaye kapı levhası biçiminde bir filigrandır (`KAPICI DAİRESİ`). 18 saniyede bir sol üst ile sağ üst arasında yer değiştirir: önce titreyerek söner, sonra öbür tarafta floresan gibi yanar.

## 1. Bölüm — "Çöpünü Unutma"

Senaryo: `../senaryo/Bolum-01-Copunu-Unutma.md`

| Adım | Komut | Çıktı |
|---|---|---|
| 1. Seslendirme (ElevenLabs TTS + STT doğrulama) | `python3 araclar/1_seslendir.py` | `bolum01/ses/diyalog/Lxx.wav`, `bolum01/veri/seslendirme.json` |
| 2. Efekt + müzik (ElevenLabs) | `python3 araclar/2_efekt_muzik.py` | `ses/efekt/`, `ses/muzik/` (bölümler arasında ortak) |
| 3. Zaman çizelgesi | `python3 araclar/3_zaman.py` | `bolum01/veri/zaman.json` |
| 4. Ses miksajı (−14 LUFS, ≤ −1 dBTP) | `python3 araclar/4_mix.py` | `bolum01/cikti/ses_mix.wav` |
| 5. Görüntü (paralel parçalar) | `bash araclar/5_render.sh` (`P=8` ile parça sayısı) | `bolum01/cikti/video_sessiz.mp4` |
| 6. Birleştirme | `bash araclar/6_birlestir.sh` | `bolum01/cikti/KAPICI-DAIRESI_Bolum-01.mp4` |

Hat, `BOLUM` ortam değişkeniyle çalışır (verilmezse `01`).

ElevenLabs anahtarı ortamın ağ vekili tarafından eklenir; dosyalarda anahtar yoktur.

### Sesler

| Karakter | ElevenLabs sesi | Not |
|---|---|---|
| Defne | Gözde Arıkan | |
| Rıza | Recep Sağlık | İç sesleri `ruh` işlemiyle (yankılı, kalın) karışır |
| Emine | Sultan (tiyatro) | |
| Necdet | Mehmet Derindağ | |
| Arda | Betül Tuna | |

### Plan ve kurallar

`bolum01/plan.py` şunları tanımlar:
- Çekim süreleri ve geçiş türü.
- Replik ofsetleri.
- Efekt, ortam ve müzik yerleşimi.
- `SON_TIK`: 54. çekimde ışığın son kez söndüğü an. Görüntü (`b01/s5_bodrum.js`) aynı formülü kullanır.

## Animasyon (`animasyon/`)

- **`cekirdek.js`, `karakter.js`, `ortak.js`, `katman.js`, `render.js`:** motor, Kış Gelince'den uyarlandı.
  - Yeni karakterler: Defne, Rıza, Emine, Necdet, Arda.
  - Yeni saç stilleri ve gözlük.
  - Kalın bıyık ve önlük.
- **`mumboya.js`:** bitiş kartı için mum boya çizgi ve tarama.
- **`b01/ortak1.js`:** mekânlar ve nesneler.
  - Mekânlar: Güvercin Apt. cephesi, hol, sahanlık, kapı deliği (balık gözü), salon, mutfak, kapı içi, bodrum kapısı, kazan dairesi.
  - Nesneler: ekmek poşeti, torba, not, kürek, koli.
- **`b01/yardim.js`:** yerleşim, oturma, kol IK, telefon, fener, küçük nesneler.
- **Çekim dosyaları:**
  - `b01/s1_tasinma.js` (1–12)
  - `b01/s2_ilkgece.js` (13–21)
  - `b01/s3_sabah.js` (22–30)
  - `b01/s4_kiraci.js` (31–38)
  - `b01/s5_bodrum.js` (39–54)
  - `b01/bitis.js` (bitiş kartı)

Önizleme:

```bash
cd animasyon
BOLUM=01 node render.js --kontak 39-54 --an 0.6 --sutun 8 --cikti x.png
BOLUM=01 node render.js --kare 4500 --cikti kare.png
```

# TEK ERKEK — "Dünyadaki tek erkek sensin"

Dikey (1080×1920, 30 fps) yaklaşık 2 dakikalık animasyon. İkinci tekil şahıs anlatım, kelime kelime büyük altyazı,
üstte konum · gün · saat etiketi, sayaçlar, haritalar, "Kural 1/2/3" kartları ve sonda izleyiciye A/B sorusu.

Senaryo: [`senaryo.md`](senaryo.md)

## Üretim hattı (`uretim/`)

| Adım | Komut | Çıktı |
|---|---|---|
| 1. Seslendirme | `python3 araclar/1_seslendir.py` | `ses/anlatim/*.wav`, `veri/anlatim.json` (kelime zamanları) |
| 2. Efekt + müzik | `python3 araclar/2_efekt_muzik.py` | `ses/efekt/*.mp3`, `ses/muzik/*.mp3` |
| 3. Zaman çizelgesi | `python3 araclar/3_zaman.py` | `veri/zaman.json` (replikler, kelimeler, 44 çekim, efekt/ortam/müzik anları) |
| 4. Ses miksajı | `python3 araclar/4_mix.py` | `cikti/ses_mix.wav` (−14 LUFS) |
| 5. Render | `./araclar/5_render.sh` | `cikti/TEK-ERKEK_Bolum-1.mp4` |

Önizleme: `cd uretim/animasyon && node render.js --kontak all --an 0.6 --cikti /tmp/kontak.png` (ya da `--kare N`).

ElevenLabs anahtarı ortamın ağ vekilinden eklenir; dosyalara anahtar yazılmaz.
Replik metinleri ve vurgu renkleri (sarı / kırmızı / yeşil) `uretim/araclar/metin.py` içindedir.

## Animasyon (`uretim/animasyon/`)

- `motor.js` — Kapıcı Dairesi çizim çekirdeğini (`../../KAPICI-DAIRESI/uretim/animasyon`) kullanır; Burak, Ela ve
  mutant karakterleri, HUD hapı, sayaç, kural kartı, küre, kelime kelime altyazı, telsiz, takvim, A/B kartı.
- `sahne1.js`, `sahne2.js` — 44 çekim (çekim adları `3_zaman.py` içindeki `CEKIMLER` listesiyle eşleşir).
- `render.js` — kontak sayfası, tek kare ve parça render.

**Kadraj kuralı:** karakterler hiçbir çekimde kesik/yarım görünmez; her zaman tam boy çizilir. Yakın plan yalnızca
nesnelerde (termometre, kan tüpü, telsiz, saat) kullanılır.

# ANNESİNİN KUZUSU — kısa komedi animasyonu (tek bölüm)

> *"Bazı erkekler evlenir... ama annesinin kuzusu olmaktan hiç vazgeçmez."*

1 dakika 21 saniyelik, 9:16 dikey (1080×1920, 30 fps), Türkçe seslendirmeli ve altyazılı 2D animasyon.

**Çıktı:** `cikti/annesinin_kuzusu.mp4` (H.264 + AAC 256 kbps, -14 LUFS)

Kaynak: 56 saniyelik, sesli konuşması olmayan, konuşma balonlu bir video. Kaynaktaki 8 durum ve bütün replikler korundu. Eklemeler:
- Kerem'in "Anam olsa..." dediği iki anda **hayal balonu**: annesi gömlekleri ütüleyip asıyor, çay dolduruyor
- Aslı'nın "soğan" şikâyetine sessiz tepkisi (müzik durur, cırcır böcekleri)
- Final: "Annemi özledim" der demez telefon çalar, ekranda **"Annem ❤"**; annesi telefondan: *"Kuzum! Gömleklerini ütüledim, menemen de yaptım. Hadi gel!"* Aslı gözlerini devirip güler. Kapanış cümlesindeki "kuzu" esprisi buraya bağlanır.

Senaryo: `senaryo/Senaryo.md` · Seslendirme metni ve duygu etiketleri: `senaryo/ElevenLabs-Seslendirme-Metni.md`

## Sesler (ElevenLabs, Eleven v4)

| Karakter | Ses |
|---|---|
| Kerem (koca) | Adil (sıcak, esprili) |
| Aslı (eş; başı açık) | Gözde (canlı, oyuncu) |
| Kerem'in annesi (telefonda) | Şükran Kaynana (Net); telefon hoparlörü filtresiyle |

Efektlerin hepsi kodla sentezlendi: kuş sesleri, ayak sesleri, askı, mont fırlatma, koltuk, sprey ve cam gıcırtısı, çatal, akan su, telefon titreşimi ve zil melodisi, yatak yayı, hayal balonu "pop".

**Müzik:** Özgün, kodla sentezlenmiş komedi müziği (`araclar/2_muzik.py`): ukulele (Karplus-Strong), pizzicato bas, glockenspiel, klarnet benzeri melodi; hayal anlarında arp + "aah" koro, espri vuruşlarında hüzünlü trombon, telefondan sonra neşeli fanfar.

## Çizim

İLK EVİM motorunun geliştirilmiş hâli:
- **Sahne ışığı:** Her karakter ayrı katmanda çizilip mekânın ışık yönü ve rengiyle boyanır (ışık alan taraf sıcak, gölge taraf serin).
- **Eller:** Parmaklı eller: açık, yumruk, kavrama, el sallama, işaret.
- **Saç ve kontur:** Dalgalı erkek saçı, kirli sakal, papatyalı toka; renkli, ince kontur.
- **Mekânlar:** Ahşap dokulu mobilyalar, tül perdeden ışık huzmeleri, ön planda bulanık eşyalarla derinlik.

## Klasörler

```
senaryo/                    Senaryo, seslendirme metni
proje/
  animasyon/index.html      Tarayıcıda izlenir (Boşluk = oynat, ?t=63 belirli saniye)
    js/karakter.js          karakter iskeleti (ışık katmanı, eller, saçlar, ifadeler, dudak senkronu)
    js/kadro.js             Kerem, Aslı, anne tasarımları
    js/mekan_kuzu.js        yatak odası, mutfak, salon, lavabo, hayal balonu, telefon, kapanış kartı
    js/sahneler.js          koreografi
    js/cekimler.js          çekim listesi ve kamera
    js/ana.js               kare oluşturma, geçiş, altyazı
  araclar/
    0_sesleri_uret.py       ElevenLabs ile replikleri zaman damgalı üretir
    1_diyalog_isle.py       zamanlama, oda akustiği, telefon filtresi, dudak senkronu, SRT
    2_muzik.py              özgün komedi müziği
    3_ses_mix.py            efekt + ortam + diyalog + müzik → -14 LUFS
    4_render.js             paralel kare çizimi + H.264 + ses → MP4
  ses/diyalog/eleven/       ElevenLabs kayıtları (K01–K22) + harf zamanları
  ses/annesinin_kuzusu_ses.flac   son ses miksi
  altyazi/annesinin_kuzusu.srt
cikti/                      MP4
```

## Yeniden üretmek

```bash
pip install numpy scipy soundfile pyloudnorm          # + ffmpeg, Node.js, Playwright (Chromium)
cd proje/araclar
python3 1_diyalog_isle.py && python3 2_muzik.py && python3 3_ses_mix.py
node 4_render.js 4             # → ../../cikti/annesinin_kuzusu.mp4
ALTYAZI=0 node 4_render.js 4   # altyazısız sürüm
```

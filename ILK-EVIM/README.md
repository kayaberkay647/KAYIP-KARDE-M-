# İLK EVİM — Anneler Günü kısa animasyonu

> *"Bir insanın hayattaki ilk evi... annesinin kalbidir."*

2 dakika 26 saniyelik, 9:16 dikey (1080×1920, 30 fps), Türkçe seslendirmeli ve altyazılı 2D animasyon.

**Çıktı:** `cikti/ilk_evim.mp4` (H.264 + AAC 256 kbps, -14 LUFS)

Kaynak: 47 saniyelik, sesli konuşması olmayan, konuşma balonlu bir Anneler Günü videosu. Kaynaktaki 8 sahne ve bütün replikler korundu; akış bozulmadan yeni anlar eklendi:
- Gebelik gecesi: bebeğin tekmesi, sancı, Murat'ın telaşlı uyanışı
- Doğum: "Bir kızınız oldu!", "Hoş geldin Elif'im"
- Saat 02:00: Murat'ın Zeynep'in omzuna battaniye örtmesi
- Elif'in ilk kelimesi: "Anne!"
- Kapı kapandıktan sonra: "Bir gün sen de anlayacaksın, kızım."
- Otogar: "Anne, ağlama ama." / "Ağlamıyorum... gözüme bir şey kaçtı."
- Yeni final: Elif kendi bebeğinin beşiği başında, saat 02:00, aynı soru, aynı cevap: "Şimdi anlıyorum anne."

Senaryo ve karakterler: `senaryo/Senaryo.md`. Seslendirme metni ve duygu etiketleri: `senaryo/ElevenLabs-Seslendirme-Metni.md`.

## Sesler (ElevenLabs, Eleven v4)

| Karakter | Ses |
|---|---|
| Zeynep (anne, 27 → 56 yaş) | Sultan (olgun, duygusal) |
| Murat (baba) | Hasan Yasin (sıcak, doğal) |
| Hemşire | Ahu (cesaretlendirici) |
| Elif (16, 18, 28 yaş) | Gökçe Deniz (genç, canlı) |
| Elif (1,5 ve 7 yaş) | Gökçe Deniz, perdesi inceltilmiş (×1.30 / ×1.17) |

Efektler: bebek ağlaması, horlama, kıkırdama, okul bahçesi, otobüs ve otogar ElevenLabs Sound Effects ile; kalp monitörü, okul zili, kaşık, kapı, ayak sesleri ve ortam sesleri kodla sentezlendi.

**Müzik:** Özgün, kodla sentezlenmiş (`araclar/2_muzik.py`). Ana tema Re majör bir ninni: saat 02:00'de dönencenin müzik kutusundan çalar, finalde yaylılarla geri döner.

## Klasörler

```
senaryo/                    Senaryo, karakterler, seslendirme metni
proje/
  animasyon/                Tarayıcıda çalışan animasyon (index.html ile izlenir)
    js/cekirdek.js          yardımcılar, kağıt dokusu, gren, ışık
    js/karakter.js          karakter iskeleti: başörtüsü, saç modelleri, sakal, gözlük, ifadeler, gözyaşı, dudak senkronu, kundak, ayıcık
    js/kadro.js             her sahne/yaş için karakter tasarımları
    js/mekan.js, mekan2.js  11 mekân ve eşyalar
    js/sahneler.js, sahneler2.js   koreografi (hareket, ifade, bakış, el pozları)
    js/cekimler.js          çekim listesi: kamera ve geçişler
    js/ana.js               kare oluşturma, geçiş, renk, altyazı
    veri/diyalog.js         (üretilir) altyazı + kare başına ağız açıklığı/şekli
    fontlar/                Lora, Nunito (SIL OFL)
  araclar/
    0_sesleri_uret.py       ElevenLabs ile 29 repliği zaman damgalı üretir
    0b_efekt_uret.py        ElevenLabs Sound Effects
    1_diyalog_isle.py       zamanlama, çocuk sesi, iç ses, oda akustiği, dudak senkronu, SRT
    2_muzik.py              özgün müzik
    3_ses_mix.py            efekt + ortam + diyalog + müzik (konuşmada kısılır) → -14 LUFS
    4_render.js             paralel kare çizimi + H.264 + ses → MP4
    kare_onizle.js          seçili saniyeleri PNG olarak kaydeder
  ses/diyalog/eleven/       ElevenLabs kayıtları (L01–L29) + harf zamanları
  ses/efekt/                ElevenLabs efektleri
  ses/ilk_evim_ses.flac     son ses miksi
  altyazi/ilk_evim.srt
cikti/                      MP4
```

## Yeniden üretmek

```bash
pip install numpy scipy soundfile pyloudnorm          # + ffmpeg, Node.js, Playwright (Chromium)
cd proje/araclar
python3 0_sesleri_uret.py      # (isteğe bağlı) replikleri ElevenLabs ile yeniden üretir
python3 1_diyalog_isle.py      # sesleri işler + dudak senkronu + altyazı
python3 2_muzik.py             # müzik
python3 3_ses_mix.py           # miks → ses/ilk_evim_ses.wav/.flac
node 4_render.js 4             # → ../../cikti/ilk_evim.mp4
ALTYAZI=0 node 4_render.js 4   # altyazısız sürüm
```

İzlemek / kareye bakmak: `proje/animasyon/index.html` (Boşluk = oynat). Belirli kare: `index.html?t=122`.

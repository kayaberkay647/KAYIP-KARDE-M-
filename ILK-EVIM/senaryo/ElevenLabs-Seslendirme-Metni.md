# İLK EVİM · ElevenLabs Seslendirme Metni

Model: **Eleven v4** (`eleven_v4`). Köşeli parantez içindeki İngilizce etiketler **okunmaz**; model bunları oyunculuk yönergesi olarak uygular. Altyazılarda etiketler görünmez.

Üretim: `proje/araclar/0_sesleri_uret.py` her repliği bu dosyadan okur, zaman damgalı (`with-timestamps`) üretir. Dudak senkronu harf zamanlarından hesaplanır.

## Sesler

| Rol | Ses | Ses ID | Stability | Similarity | Not |
|---|---|---|---|---|---|
| ANNE (Zeynep) | Sultan | `gyxPK6bLXQAkBSCeAKvk` | 0.40 | 0.80 | Olgun, sıcak, duygusal |
| BABA (Murat) | Hasan Yasin | `tILIOdKERNNbBHVEXk7I` | 0.50 | 0.80 | Doğal, sıcak |
| HEMSIRE | Ahu | `xyqF3vGMQlPk3e7yA4DI` | 0.50 | 0.80 | Cesaretlendirici |
| ELIF (16, 18, 28 yaş) | Gökçe Deniz | `oPC5I9GKjMReiaM29gjY` | 0.40 | 0.80 | Genç, canlı |
| ELIF_COCUK (7 yaş) | Gökçe Deniz | `oPC5I9GKjMReiaM29gjY` | 0.35 | 0.75 | Sonradan inceltilir (perde ×1.20) |
| ELIF_BEBEK (1,5 yaş) | Gökçe Deniz | `oPC5I9GKjMReiaM29gjY` | 0.30 | 0.70 | Sonradan inceltilir (perde ×1.38) |

## Replikler

Biçim: `**Lxx — ROL** · sahne · en fazla N sn`, altında üretilecek metin.

### Sahne 1 · Gebelik gecesi

**L01 — ANNE** · sahne 1 · en fazla 4.2 sn
```
[exhausted, in pain, soft groan] Çok ağrım var... uyuyamıyorum.
```

**L02 — ANNE** · sahne 1 · en fazla 3.6 sn
```
[tender, smiling through the pain, softly] Sen de mi uyuyamadın, bebeğim?
```

**L03 — ANNE** · sahne 1 · en fazla 3.8 sn
```
[sharp gasp, urgent] Murat... Murat, uyan! Sanırım geliyor!
```

**L04 — BABA** · sahne 1 · en fazla 3.8 sn
```
[startled awake, panicking] Ne? Geliyor mu?! Tamam, tamam... çantayı alıyorum!
```

### Sahne 2 · Doğum

**L05 — HEMSIRE** · sahne 2 · en fazla 4.4 sn
```
[encouraging, calm but urgent] Nefes alın... nefes alın! Az kaldı, çok iyi gidiyorsunuz.
```

**L06 — HEMSIRE** · sahne 2 · en fazla 2.2 sn
```
[joyful, warm] Bir kızınız oldu!
```

**L07 — ANNE** · sahne 2 · en fazla 4.6 sn
```
[crying with joy, breathless] Hoş geldin bebeğim... Hoş geldin, Elif'im.
```

### Sahne 3 · Saat 02:00

**L08 — BABA** · sahne 3 · en fazla 3.0 sn
```
[sleepy, whispering] Zeynep... Bu saatte ne yapıyorsun?
```

**L09 — ANNE** · sahne 3 · en fazla 3.0 sn
```
[whispering, tender] Nefes alıyor mu diye bakıyorum.
```

### Sahne 4 · İlk kelime

**L10 — ANNE** · sahne 4 · en fazla 4.0 sn
```
[worried, anxious, to herself] Ya boğazına kaçarsa... Hiç yedirmesem mi?
```

**L11 — ELIF_BEBEK** · sahne 4 · en fazla 2.4 sn
```
[giggles, babbling like a toddler] An-ne! Anne!
```

**L12 — ANNE** · sahne 4 · en fazla 3.6 sn
```
[stunned, then tearful joy] Anne mi dedin sen? Bir daha söyle...
```

### Sahne 5 · İlkokul

**L13 — ELIF_COCUK** · sahne 5 · en fazla 2.2 sn
```
[cheerful, excited little girl] Hoşça kal anneciğim!
```

**L14 — ANNE** · sahne 5 · en fazla 3.8 sn · iç ses
```
[whispered prayer, emotional] Allah'ım... sen yavrumu koru.
```

### Sahne 6 · On altı yaş

**L15 — ANNE** · sahne 6 · en fazla 3.4 sn
```
[worried but firm, calling after her] Gecikme! Telefonunun sesi açık olsun!
```

**L16 — ELIF** · sahne 6 · en fazla 1.8 sn
```
[annoyed teenager, rolling eyes] Tamam anne ya!
```

**L17 — ANNE** · sahne 6 · en fazla 3.4 sn
```
[softly, bittersweet, to herself] Bir gün sen de anlayacaksın, kızım.
```

### Sahne 7 · Otogar

**L18 — BABA** · sahne 7 · en fazla 2.8 sn
```
[warm, holding back tears] Varınca ara bizi, tamam mı?
```

**L19 — ELIF** · sahne 7 · en fazla 2.6 sn
```
[smiling, teary] Anne... ağlama ama.
```

**L20 — ANNE** · sahne 7 · en fazla 3.6 sn
```
[crying and laughing at the same time] Ağlamıyorum... Gözüme bir şey kaçtı.
```

**L21 — ANNE** · sahne 7 · en fazla 3.8 sn · iç ses
```
[whispered prayer, tearful] Allah'ım... yavrum sana emanet.
```

### Sahne 8 · Lohusa evi

**L22 — ANNE** · sahne 8 · en fazla 3.2 sn
```
[warm, motherly, bustling] Doğum yaptın kızım... Aç kalma!
```

**L23 — ELIF** · sahne 8 · en fazla 2.6 sn
```
[laughing, affectionate] Anne, ev değil lokanta olmuş!
```

### Sahne 9 · Çember kapanıyor

**L24 — ANNE** · sahne 9 · en fazla 2.4 sn
```
[sleepy, whispering] Bu saatte ne yapıyorsun?
```

**L25 — ELIF** · sahne 9 · en fazla 3.0 sn
```
[whispering, tender] Nefes alıyor mu diye bakıyorum...
```

**L26 — ELIF** · sahne 9 · en fazla 3.0 sn
```
[realizing, voice breaking, emotional] Şimdi anlıyorum anne.
```

**L27 — ANNE** · sahne 9 · en fazla 4.0 sn
```
[tearful, tender whisper] Ben hâlâ senin nefesini dinliyorum, kızım.
```

### Sahne 10 · Kapanış

**L28 — ELIF** · sahne 10 · en fazla 5.0 sn · dış ses
```
[soft, heartfelt narration] Bir insanın hayattaki ilk evi... annesinin kalbidir.
```

**L29 — ELIF** · sahne 10 · en fazla 3.0 sn
```
[warm, loving, smiling] Anneler Günün kutlu olsun, anneciğim.
```

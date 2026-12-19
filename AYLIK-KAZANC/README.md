# AYLIK KAZANÇ — çizgi film animasyonu

Televizyon programında sunucu konuğa "Kaç para kazanıyorsun?" diye sorar. Konuk göğsünü gere gere aylık
kazancının "200-300 milyar" olduğunu söyler; sunucu şaşkın: "Dilenerek mi?" — "Ben dilenerek. Çalma çırpma
yok bende." Orijinal ses korunur; stüdyo ve sokak sahneleri baştan çizildi.

- Süre 13.55 sn · 1080×1920 · 30 fps · sonda kapanış/takip kartı **yok**
- İki ses: sunucu kadın (`SUN_SATIR`) ve konuk adam (`KONUK_SATIR`) yalnız kendi sözlerinde konuşur; dinleyenin ağzı kapalı.
- Eller yeni çizgi film eli ile çizildi (açık avuç, işaret parmağı, başparmak yukarı, yumruk).
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, flaş/sarsıntı yok. Gerçek kişi, kanal ya da logo yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–0.9 | Pastel stüdyo, sunucu: "Kaç para kazanıyorsun?" (AYLIK KAZANÇ) |
| 2 | 0.9–3.95 | Konuk elini göğsüne koyar, parmağını kaldırır; havada para kesesi |
| 3 | 3.95–5.1 | Sunucu: "Kaç para?" |
| 4 | 5.1–8.25 | Konuk: "200-300 milyar" — yağan kâğıt paralar, rozet |
| 5 | 8.25–9.6 | İkili çekim, sunucu şaşkın: "Dilenerek mi?" |
| 6 | 9.6–11.15 | Konuk başparmak yukarı: "Ben dilenerek." |
| 7 | 11.15–13.55 | Sokakta taburede; geçen kadın kaba bozuk para atar (İŞ TAVSİYESİ DEĞİLDİR) |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/aylik_kazanc.mp4
```

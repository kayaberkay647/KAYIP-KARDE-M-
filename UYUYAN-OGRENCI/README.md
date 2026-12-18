# UYUYAN ÖĞRENCİ — çizgi film animasyonu

Koltuğunda oturan bir öğretmen anlatır: derste hep uyuyan bir öğrenci vardır. Ders bitince öğretmen yanına gider,
"Zor bir hafta mıydı?" diye sorar; öğrencinin gözleri dolar. Asıl hikâye başka yerdedir: annesi o hafta evi terk
etmiş, öğrenci engelli kardeşiyle tek başına kalmıştır. Ders: insanların davranışlarının arkasındaki gerekçeyi
anlamaya çalışmak, insanlığın mücadelesidir. Orijinal ses korunur; bütün görüntü bizim tarzımızla çizilmiştir.

- Süre 56.4 sn · 1080×1920 · 30 fps · −15.2 LUFS · kapanış/takip kartı **yok**
- **Müzik kısıldı:** fon müziği konuşmadan ayrılıp (demucs htdemucs) yaklaşık 18 dB kısılarak yeniden karıştırıldı;
  anlatıcının sesi artık net duyuluyor.
- Tek erkek anlatıcı. Öğretmen yalnız kendi çekimlerinde konuşur; öğrenci yalnız kendi sözünde, diğerlerinin ağzı kapalı.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok, düz ve sakin renkler.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–3.2 | Öğretmen koltuğunda; başlık |
| 2–4 | 3.2–10.9 | Sınıf: arka sırada uyuyan öğrenci (zzz), "SAYGISIZLIK" |
| 5–7 | 10.9–22.1 | "DERS BİTTİ"; başını kaldıran öğrenci, "Zor bir hafta mıydı?", gözleri dolar |
| 8–9 | 22.1–33.5 | "ESAS HİKÂYE": evden ayrılan anne; engelli kardeşiyle "TEK BAŞINA" |
| 10–12 | 33.5–56.4 | Öğretmen; "ANLAMAK"; buzdağı DAVRANIŞ / GEREKÇE; omzuna el, "İNSANLIĞIN mücadelesi" |

```
python3 araclar/2_veri_hazirla.py <müziği_kısılmış_video.mp4>
node araclar/3_render.js 3                      # → cikti/uyuyan_ogrenci.mp4
```

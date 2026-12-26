# UNUTULMAK

Dünyadan göçen birinin ardından geçen ilk saatten onuncu yıla: toprağın üstünde hayat sürer, altında zaman işler. Kamera iki dünya arasında kesintisiz iner çıkar.

- **Anlatıcı görünmez.** Karakterler özgündür, gerçek kişilere benzetilmedi.
- **Saygı:** Cenaze ve kabir yalnız kefen, toprak, su ve ışıkla anlatılır; çözülme ayrıntısı çizilmez. Son durakta toprağa karışmış, yüzsüz bir iz görünür.
- **Kaynak:** Sayılan süreler anlatıcının sözüdür; tıbbî olarak ayrıca doğrulanmadı.
- **Dudaklar:** Yalnız yıl dönümündeki dost, kendi sözünde ("Vay be, bu kadar oldu mu? Daha dün gibi") ağzını oynatır.
- **Sinema katı:** Derinlik katları, film ışığı, kelime kelime altyazı, üstte on duraklı zaman çizgisi; anlatının çok altında, bu depoda üretilmiş hafif ses efektleri.
- **Mekânlar:** kabristan (dört mevsim), toprağın altı, ev (salon, mutfak, hol), gece sokağı, iş yeri, avukat odası.
- **Süre:** 84.0 sn anlatım (orijinal ses) + 6.4 sn TAKİP ET kapanışı. Altyazı fontu Montserrat (OFL).

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | 1. "Cenazeden bir saat sonra ağlamalar azalır."  (akşam ışığında taze kabir; kalabalık uzaklaşıyor) | açılış |
| 2.6 | 2. "Ailen eve gidip yakınlarının yeme içme işiyle ilgilenmeye başlar." | önden geçen gölge |
| 6.2 | 3. "Bu sırada bedeninde organizmalar çalışmaya başlar." | toprağın altına iniş |
| 9.5 | 4. "İki saat sonra evini arayıp cenazeye katılamayanlar mazeret bildirirler." | toprağın üstüne çıkış |
| 13.9 | 5. "Bu sırada evindeki taziyeye gelenler spor ve siyaset konuşmaya başlar."  (duvardaki fotoğraftan sohbete) | içeri süzülme |
| 18.2 | 6. "Altı saat sonra birinci dereceden yakınlar hariç…"  (kapıda kalanlar) | önden geçen gölge |
| 21.4 | 7. "diğer herkes evine dönüp bir sonraki gününü planlamaya başlar." | sis |
| 24.9 | 8. "Yirmi dört saat sonra iç organların çözülmeye başlar."  (içerideki ışıklar bir bir sönüyor) | toprağın altına iniş |
| 27.8 | 9. "Bu sırada telefonuna öldüğünü bilmeyen kişilerin aramaları, reklam mesajları gelmeye devam etmektedir." | toprağın üstüne çıkış |
| 33.5 | 10. "3 gün sonra iş yerindeki yerini doldurmak için adaylarla görüşme yapılır." | önden geçen gölge |
| 37.7 | 11. "O sırada bedenin şişmeye başlar ve ağız ve burnunuzdan köpüğümsü bir sıvı çıkar."  (toprağa sızan su, yükselen kabarcıklar) | toprağın altına iniş |
| 42.5 | 12. "5 gün sonra kızın veya oğlun işine döner" | toprağın üstüne çıkış |
| 45.5 | 13. "ve kanın organlarını çürütmeye başladığı için bedenin kırmızıya döner." | toprağın altına iniş |
| 49.6 | 14. "2 hafta sonra çocukların miras paylaşımı için bir avukatla görüşür" | toprağın üstüne çıkış |
| 53.6 | 15. "ve tırnakların ve dişlerin dökülmeye başlar."  (dalından düşen yapraklar gibi) | toprağın altına iniş |
| 56.2 | 16. "3 ay sonra eşin televizyonda bir komedi filmine güler" | toprağın üstüne çıkış |
| 59.3 | 17. "ve bedeninin sıvılaşması başlar."  (eriyen kar toprağa iner) | toprağın altına iniş |
| 61.1 | 18. "1 yıl sonra ölüm yıl dönümünde birisi 'Vay be, bu kadar oldu mu? Daha dün gibi' der" | toprağın üstüne çıkış |
| 66.4 | 19. "ve vücudundaki asit kefenini eritir."  (kefenin lifleri ışık tozuna karışıyor) | toprağın altına iniş |
| 68.9 | 20. "10 yıl sonra bir arkadaşın"  (aynı dost, ak saçlarıyla, eski albümün başında) | toprağın üstüne çıkış |
| 70.6 | 21. "eski bir fotoğrafta görüp hatırlar."  (fotoğrafın içine: gençlik günü) | içinden geçiş |
| 72.5 | 22. "Bedeninden geriye kalan sadece kemiklerdir."  (toprağa karışmış bir iz ve üstünde kök salan ağaç) | toprağın altına iniş |
| 75.4 | 23. "İşte bu dünyadaki varlığının tamamen unutulması bu kadar kısa bir süre alır."  (mevsimler geçer, şehir yaşamaya devam eder) | toprağın üstüne çıkış |
| 79.6 | 24. "Şimdi bugün kafana taktığın kişi ve olayları tekrardan gözden geçir."  (düğüm çözülür, sabah olur) | sis |
| 84.0 | 25. kapanış: yeni bir sabah | ışık |

## Çıktı
- `cikti/unutulmak.mp4`: 90.4 sn (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```

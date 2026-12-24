// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.22,
  "m": "Bir genç, [Kâbe'nin karşısında] oturmuş,"
 },
 {
  "a": 2.24,
  "b": 4.0,
  "m": "sürekli aynı duayı yapıyordu:"
 },
 {
  "a": 4.14,
  "b": 7.16,
  "m": "“[Haramlardan] sakınanların Rabbi olan Allah'ım,"
 },
 {
  "a": 7.18,
  "b": 8.6,
  "m": "sana bununla [hamd ederim].”"
 },
 {
  "a": 8.7,
  "b": 11.0,
  "m": "Sürekli bunu tekrar edince etrafındaki insanlar"
 },
 {
  "a": 11.02,
  "b": 12.66,
  "m": "“Neden sürekli aynı duayı yapıyorsun,"
 },
 {
  "a": 12.68,
  "b": 13.84,
  "m": "başka dua mı bilmiyorsun?”"
 },
 {
  "a": 13.86,
  "b": 14.64,
  "m": "diye sordular."
 },
 {
  "a": 14.74,
  "b": 16.58,
  "m": "Dedi ki: “Bundan [yedi sene] önceydi."
 },
 {
  "a": 16.64,
  "b": 18.54,
  "m": "Yine burada, Kâbe'nin karşısında"
 },
 {
  "a": 18.56,
  "b": 19.7,
  "m": "[bir torba] buldum."
 },
 {
  "a": 19.8,
  "b": 21.84,
  "m": "Torbayı açtım, bir de ne göreyim:"
 },
 {
  "a": 21.86,
  "b": 23.6,
  "m": "İçi ağzına kadar [altınla] dolu!"
 },
 {
  "a": 23.7,
  "b": 25.46,
  "m": "Çekildim bir köşeye, saydım onu,"
 },
 {
  "a": 25.48,
  "b": 26.94,
  "m": "tam [bin altın] vardı."
 },
 {
  "a": 26.98,
  "b": 28.66,
  "m": "İçimden bir his dedi ki:"
 },
 {
  "a": 28.68,
  "b": 29.9,
  "m": "“Al bunları, harca.”"
 },
 {
  "a": 29.94,
  "b": 31.24,
  "m": "Ama [imanım] dedi ki:"
 },
 {
  "a": 31.26,
  "b": 32.2,
  "m": "“Bu doğru değil.”"
 },
 {
  "a": 32.32,
  "b": 33.7,
  "m": "[Sahibini] aramaya başladım."
 },
 {
  "a": 33.82,
  "b": 34.82,
  "m": "Derken bir adam"
 },
 {
  "a": 34.84,
  "b": 37.24,
  "m": "“[Torbamı] bulan var mı?” diye bağırmaya başladı."
 },
 {
  "a": 37.3,
  "b": 38.32,
  "m": "Hemen yanına gittim."
 },
 {
  "a": 38.36,
  "b": 39.82,
  "m": "Dedim ki: “Torbanı tarif et.”"
 },
 {
  "a": 39.86,
  "b": 40.86,
  "m": "“[Bin altın] var” dedi."
 },
 {
  "a": 40.88,
  "b": 42.52,
  "m": "Çıkardım torbayı, ona verdim."
 },
 {
  "a": 42.58,
  "b": 44.3,
  "m": "Adam o kadar duygulandı ki,"
 },
 {
  "a": 44.32,
  "b": 46.22,
  "m": "içinden [otuz altını] bana verdi."
 },
 {
  "a": 46.34,
  "b": 48.9,
  "m": "Aldım o otuz altınla çarşıya indim."
 },
 {
  "a": 49.04,
  "b": 51.2,
  "m": "Köle pazarının en pahalı kölesiydi."
 },
 {
  "a": 51.32,
  "b": 53.0,
  "m": "Verdim otuz altını, aldım onu."
 },
 {
  "a": 53.08,
  "b": 55.36,
  "m": "Bir yıl kadar [edebiyle], güzel ahlakıyla"
 },
 {
  "a": 55.38,
  "b": 56.28,
  "m": "yanımda çalıştı."
 },
 {
  "a": 56.32,
  "b": 57.74,
  "m": "Bir gün beraber yürürken"
 },
 {
  "a": 57.76,
  "b": 59.9,
  "m": "karşıdan iki adamın geldiğini gördü."
 },
 {
  "a": 59.96,
  "b": 60.94,
  "m": "Hemen bana dedi ki:"
 },
 {
  "a": 60.98,
  "b": 63.0,
  "m": "“Efendim, ben [Fas Kralı'nın oğluyum]."
 },
 {
  "a": 63.1,
  "b": 65.74,
  "m": "Bu karşıdan gelen adamlar da babamın adamları."
 },
 {
  "a": 65.82,
  "b": 67.96,
  "m": "Onlar ne olursa olsun beni alacaklar."
 },
 {
  "a": 68.12,
  "b": 71.44,
  "m": "Sizden ricam, [otuz bin dirhemin] altına beni satmayın.”"
 },
 {
  "a": 71.52,
  "b": 72.68,
  "m": "Pazarlığa oturuldu."
 },
 {
  "a": 72.78,
  "b": 74.9,
  "m": "Nitekim adam otuz bin altında diretince"
 },
 {
  "a": 74.92,
  "b": 76.4,
  "m": "çaresiz kabul ettiler."
 },
 {
  "a": 76.54,
  "b": 77.78,
  "m": "[Otuz bin altını] verdiler."
 },
 {
  "a": 77.8,
  "b": 80.42,
  "m": "Ve genç diyor ki: “Ben aldım o parayı."
 },
 {
  "a": 80.44,
  "b": 81.86,
  "m": "Nihayet zengin oldum.”"
 },
 {
  "a": 81.88,
  "b": 83.36,
  "m": "Derken [helal süt emmiş]"
 },
 {
  "a": 83.38,
  "b": 84.7,
  "m": "bir kız gösterdiler."
 },
 {
  "a": 84.74,
  "b": 86.22,
  "m": "İyi bir [tüccarın] kızıymış."
 },
 {
  "a": 86.24,
  "b": 87.6,
  "m": "Babası vefat etmiş."
 },
 {
  "a": 87.7,
  "b": 89.1,
  "m": "“Bunu sana isteyelim” dediler."
 },
 {
  "a": 89.24,
  "b": 89.98,
  "m": "Kabul ettim."
 },
 {
  "a": 90.14,
  "b": 92.2,
  "m": "Babasının vefat etmeden önce hazırladığı"
 },
 {
  "a": 92.22,
  "b": 93.26,
  "m": "bir [çeyiz] varmış."
 },
 {
  "a": 93.3,
  "b": 94.26,
  "m": "O çeyiz geldi."
 },
 {
  "a": 94.4,
  "b": 96.7,
  "m": "Katırlar yüküyle gelen çeyizi görünce,"
 },
 {
  "a": 96.72,
  "b": 98.8,
  "m": "içinde [bir torba] dikkatimi çekti."
 },
 {
  "a": 98.88,
  "b": 100.02,
  "m": "Hemen o torbayı aldım"
 },
 {
  "a": 100.04,
  "b": 101.58,
  "m": "ve evleneceğim kıza sordum:"
 },
 {
  "a": 101.66,
  "b": 102.84,
  "m": "“Bu torba [kimindir]?"
 },
 {
  "a": 102.94,
  "b": 103.64,
  "m": "Neyin nesidir?”"
 },
 {
  "a": 103.76,
  "b": 104.58,
  "m": "O da dedi ki:"
 },
 {
  "a": 104.6,
  "b": 107.18,
  "m": "“Babam yıllar evvel, Kâbe'nin karşısında,"
 },
 {
  "a": 107.2,
  "b": 110.6,
  "m": "[bin altın] içinde bulunan bu torbayı kaybetmiş"
 },
 {
  "a": 110.64,
  "b": 113.36,
  "m": "ve [güzel ahlaklı] bir genç o torbayı bulmuş,"
 },
 {
  "a": 113.4,
  "b": 116.7,
  "m": "içinden bir altın bile almadan babama iade etmiş."
 },
 {
  "a": 116.8,
  "b": 119.1,
  "m": "Babam da o gence [otuz altın] vermiş,"
 },
 {
  "a": 119.14,
  "b": 121.34,
  "m": "kalanını da benim [çeyizime] koymuş.”"
 },
 {
  "a": 121.42,
  "b": 123.12,
  "m": "O an beynimden vurulmuşa döndüm."
 },
 {
  "a": 123.2,
  "b": 124.52,
  "m": "[Nasip] öyle bir şey ki,"
 },
 {
  "a": 124.54,
  "b": 126.12,
  "m": "dönüp dolaşıp [seni buluyor]."
 },
 {
  "a": 126.24,
  "b": 129.08,
  "m": "Ama ben başta nefsime mağlup olsaydım,"
 },
 {
  "a": 129.1,
  "b": 131.4,
  "m": "aynı şeyi [haram] olarak yiyecektim."
 },
 {
  "a": 131.48,
  "b": 134.56,
  "m": "İşte dünya, ahiret saadetinin sırrı olan"
 },
 {
  "a": 134.58,
  "b": 136.0,
  "m": "haramdan sakınmanın,"
 },
 {
  "a": 136.02,
  "b": 137.7,
  "m": "[helal lokmanın] bereketi."
 },
 {
  "a": 137.74,
  "b": 141.28,
  "m": "Rabbim hepimizin rızkını bereketli ve bol eylesin,"
 },
 {
  "a": 141.32,
  "b": 143.4,
  "m": "[hayırlı nasiplerle] bizi karşılaştırsın."
 }
];

// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0,
  "b": 1.9,
  "m": "Cehennemde [üç vadi] var."
 },
 {
  "a": 2.04,
  "b": 4.88,
  "m": "Birisi, namazlarını [zâyi] edenlerin"
 },
 {
  "a": 4.9,
  "b": 6.46,
  "m": "kalacağı [Gayya] Vadisi."
 },
 {
  "a": 6.54,
  "b": 9.1,
  "m": "Meryem Suresi 59. âyette şöyle geçiyor:"
 },
 {
  "a": 9.24,
  "b": 11.22,
  "m": "“Sonra öyle bir [nesil] geldi ki,"
 },
 {
  "a": 11.24,
  "b": 13.4,
  "m": "onlar namazları [terk ettiler]."
 },
 {
  "a": 13.56,
  "b": 15.34,
  "m": "[Hevâ ve heveslerine] uydular."
 },
 {
  "a": 15.42,
  "b": 17.0,
  "m": "Onlar cehennemdeki"
 },
 {
  "a": 17.02,
  "b": 18.74,
  "m": "[Gayya Vadisi’ni] boylayacaklar.”"
 },
 {
  "a": 18.88,
  "b": 21.16,
  "m": "İkincisi, namazını [geciktirenlerin],"
 },
 {
  "a": 21.18,
  "b": 22.82,
  "m": "[namaz borçları] olanların"
 },
 {
  "a": 22.84,
  "b": 24.62,
  "m": "gidecekleri ve kalacakları"
 },
 {
  "a": 24.64,
  "b": 25.98,
  "m": "[Veyl] Vadisi’dir."
 },
 {
  "a": 26.02,
  "b": 28.22,
  "m": "Orada, Veyl Deresi üzerinde,"
 },
 {
  "a": 28.24,
  "b": 31.34,
  "m": "[ışıksız, nursuz] ateşin üzerinde"
 },
 {
  "a": 31.36,
  "b": 32.36,
  "m": "namaz kılacaklar."
 },
 {
  "a": 32.4,
  "b": 33.9,
  "m": "Yani namazdan [kaçış yok]."
 },
 {
  "a": 33.98,
  "b": 36.06,
  "m": "Ya burada [rahat halının] üstünde kılacaksın"
 },
 {
  "a": 36.08,
  "b": 39.1,
  "m": "veya orada [azapların] içinde kılacaksın."
 },
 {
  "a": 39.2,
  "b": 40.46,
  "m": "Kısacası [tercih senin]."
 },
 {
  "a": 40.58,
  "b": 42.42,
  "m": "Mâûn Suresi’nde şöyle geçer:"
 },
 {
  "a": 42.46,
  "b": 44.22,
  "m": "“Yazıklar olsun, [veyl olsun]"
 },
 {
  "a": 44.24,
  "b": 45.24,
  "m": "onlara ki onlar"
 },
 {
  "a": 45.26,
  "b": 47.12,
  "m": "namazlarını [ciddiye almazlar].”"
 },
 {
  "a": 47.26,
  "b": 48.86,
  "m": "Bir hadisinde Efendimiz diyor ki:"
 },
 {
  "a": 48.9,
  "b": 51.94,
  "m": "“Veyl Deresi, cehennemde öyle [derin] bir deredir ki,"
 },
 {
  "a": 51.98,
  "b": 54.86,
  "m": "oraya düşen [40 yılda] ancak dibine ulaşır.”"
 },
 {
  "a": 54.96,
  "b": 57.74,
  "m": "Üçüncüsü: Namazlarını [terk edenlerin]"
 },
 {
  "a": 57.76,
  "b": 59.36,
  "m": "gidecekleri ve kalacakları"
 },
 {
  "a": 59.38,
  "b": 60.36,
  "m": "[Sakar] Vadisi."
 },
 {
  "a": 60.44,
  "b": 63.24,
  "m": "Müddessir Suresi 42. âyette şöyle geçer:"
 },
 {
  "a": 63.34,
  "b": 65.96,
  "m": "“Sizi bu Sakar cehennemine [sokan neydi]?”"
 },
 {
  "a": 66.06,
  "b": 68.06,
  "m": "Onlar da cevaben şöyle derler:"
 },
 {
  "a": 68.14,
  "b": 70.24,
  "m": "“Biz [namaz kılanlardan] değildik.”"
 },
 {
  "a": 70.36,
  "b": 72.98,
  "m": "Hatta yine aynı surenin 28. âyetinde de"
 },
 {
  "a": 73.0,
  "b": 74.7,
  "m": "Sakar’ı şöyle [tarif] ediyor:"
 },
 {
  "a": 74.82,
  "b": 77.48,
  "m": "“Sakar cehennemi [geride bir şey bırakmaz],"
 },
 {
  "a": 77.52,
  "b": 78.76,
  "m": "derileri [kavurur],"
 },
 {
  "a": 78.82,
  "b": 82.1,
  "m": "üzerinde [19 zebânî meleği] görevlidir.”"
 },
 {
  "a": 82.42,
  "b": 84.24,
  "m": "Kardeşim, Peygamberimiz (a.s.),"
 },
 {
  "a": 84.26,
  "b": 86.96,
  "m": "“Bizimle kâfirler arasındaki fark [namazdır]” diyor."
 },
 {
  "a": 87.14,
  "b": 89.62,
  "m": "Elbette namaz kılmayan [kâfir olmaz]."
 },
 {
  "a": 89.76,
  "b": 92.46,
  "m": "Fakat kâfirler [namaz kılmaz]."
 },
 {
  "a": 92.52,
  "b": 93.6,
  "m": "Bunu bir [düşünelim]."
 }
];

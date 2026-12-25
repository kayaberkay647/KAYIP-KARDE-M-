// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.7,
  "m": "Köyün birinde bir adam [ölmüş]."
 },
 {
  "a": 1.74,
  "b": 4.72,
  "m": "Ölen adamın bir tane [kızı] var, başka kimse yok."
 },
 {
  "a": 4.78,
  "b": 7.6,
  "m": "Köylüler her nedense adamı [sevmiyorlar],"
 },
 {
  "a": 7.62,
  "b": 9.46,
  "m": "cenaze yıkanmamış, [ortada kalmış]."
 },
 {
  "a": 9.5,
  "b": 12.66,
  "m": "Kız, kısa olarak söylüyorum teferruata girmemek için,"
 },
 {
  "a": 12.74,
  "b": 14.82,
  "m": "kız köyün [dışına], taşraya çıkmış,"
 },
 {
  "a": 14.88,
  "b": 17.66,
  "m": "atıyla gelen bir adamın atının [geminden tutmuş],"
 },
 {
  "a": 17.74,
  "b": 18.68,
  "m": "adama demiş ki:"
 },
 {
  "a": 18.7,
  "b": 20.16,
  "m": "“Babamın cesedi [ortada kaldı]."
 },
 {
  "a": 20.18,
  "b": 22.0,
  "m": "Ben [su dökeyim], sen de yıka.”"
 },
 {
  "a": 22.28,
  "b": 23.55,
  "m": "Bunun üzerine adam:"
 },
 {
  "a": 23.6,
  "b": 25.7,
  "m": "“Ben ceset yıkamayı falan [bilmem]” demiş,"
 },
 {
  "a": 25.72,
  "b": 27.0,
  "m": "ama kız [indirmiş]."
 },
 {
  "a": 27.02,
  "b": 30.26,
  "m": "Su dökülmüş, ceset [yıkanmış], mezara konmuş."
 },
 {
  "a": 30.3,
  "b": 32.36,
  "m": "Kısa söylüyorum, kız demiş ki:"
 },
 {
  "a": 32.38,
  "b": 34.8,
  "m": "“Amca, babama bir de [dua etsene].”"
 },
 {
  "a": 34.96,
  "b": 35.71,
  "m": "Adam demiş:"
 },
 {
  "a": 35.72,
  "b": 38.96,
  "m": "“Yavrum, ben duayı bilmem, ben [dua etmeyi] bilmem."
 },
 {
  "a": 39.0,
  "b": 41.64,
  "m": "Ben [alfabeyi] uyu uyu,"
 },
 {
  "a": 41.68,
  "b": 45.38,
  "m": "yat uyu, kalk yat gene uyu diye [okumuştum]” deyince"
 },
 {
  "a": 45.4,
  "b": 46.6,
  "m": "kız [yalvarmış]:"
 },
 {
  "a": 46.62,
  "b": 49.5,
  "m": "“Amca, [gariplerin duasını] Allah kabul eder."
 },
 {
  "a": 49.58,
  "b": 52.08,
  "m": "Sen de dışarıdan geldin, bir [dua et]” deyince"
 },
 {
  "a": 52.1,
  "b": 53.54,
  "m": "adam [elini açmış],"
 },
 {
  "a": 53.6,
  "b": 55.44,
  "m": "dudakları bir şeyler [mırıldanmış],"
 },
 {
  "a": 55.52,
  "b": 56.94,
  "m": "elini yüzüne [çalmış]."
 },
 {
  "a": 57.02,
  "b": 59.68,
  "m": "Adam gitmiş köy odasına, [kız gitmiş eve]."
 },
 {
  "a": 59.74,
  "b": 61.92,
  "m": "Babasının ölümüyle [dalgın] olan kız,"
 },
 {
  "a": 61.94,
  "b": 65.38,
  "m": "biraz sonra [rüya] görmeye başlamış."
 },
 {
  "a": 65.42,
  "b": 68.0,
  "m": "Bir de bakmış ki babasını [Havz-ı Kevser’in]"
 },
 {
  "a": 68.0,
  "b": 70.4,
  "m": "başında, [cennette] koşarken görmüş."
 },
 {
  "a": 70.44,
  "b": 74.1,
  "m": "“Baba, baba! Seni [cennete] girdiren ne?"
 },
 {
  "a": 74.34,
  "b": 76.84,
  "m": "Hangi [amelinle] cennete girdin?” deyince,"
 },
 {
  "a": 76.86,
  "b": 77.7,
  "m": "baba demiş ki:"
 },
 {
  "a": 77.72,
  "b": 81.0,
  "m": "“O [garibin duasını] Allah kabul etti de"
 },
 {
  "a": 81.02,
  "b": 82.28,
  "m": "onun için buradayım.”"
 },
 {
  "a": 82.34,
  "b": 85.42,
  "m": "Bunun üzerine kız, köy odasındaki [adama gitmiş],"
 },
 {
  "a": 85.46,
  "b": 86.96,
  "m": "kan ter içerisinde:"
 },
 {
  "a": 87.02,
  "b": 89.64,
  "m": "“Amca, amca! Babama sen [nasıl dua ettin] de"
 },
 {
  "a": 89.66,
  "b": 91.86,
  "m": "babamı bu gece Kevser ırmağının"
 },
 {
  "a": 91.88,
  "b": 93.4,
  "m": "başında, [cennette gördüm]?” deyince:"
 },
 {
  "a": 93.42,
  "b": 96.7,
  "m": "“Yavrum, ben dua etmeyi [bilmem], demedim mi sana?"
 },
 {
  "a": 96.78,
  "b": 98.26,
  "m": "Ama senin [ısrarın] üzerine"
 },
 {
  "a": 98.28,
  "b": 100.18,
  "m": "elim açınca [şöyle] demiştim:"
 },
 {
  "a": 100.2,
  "b": 102.52,
  "m": "Ya Rabbi! Köylülerin [yıkamadığı]"
 },
 {
  "a": 102.54,
  "b": 104.9,
  "m": "bu cesedi ben yıkadım, mezara koydum."
 },
 {
  "a": 104.92,
  "b": 106.8,
  "m": "[Ben] bana yakışanı yaptım,"
 },
 {
  "a": 106.84,
  "b": 110.7,
  "m": "[Sen de] Sana yakışanı yap ya Rabbi demiştim.”"
 }
];

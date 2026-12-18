// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0,
  "b": 1.46,
  "m": "Kadın dedi ki: \"[Kaç yaşındasın?]\""
 },
 {
  "a": 1.5,
  "b": 2.78,
  "m": "Dedik ki: \"[15 yaşındayız.]\""
 },
 {
  "a": 2.8,
  "b": 4.0,
  "m": "Kadın bir tane [iğne] vurdu."
 },
 {
  "a": 4.02,
  "b": 6.54,
  "m": "\"Bacağını [oynatabiliyor musun?]\" dedi."
 },
 {
  "a": 6.56,
  "b": 7.88,
  "m": "Ben bacağı [tak!] diye kaldırdım."
 },
 {
  "a": 7.88,
  "b": 10.3,
  "m": "Bir tane daha vurdu… [Tak!] diye kaldırdım."
 },
 {
  "a": 10.34,
  "b": 11.5,
  "m": "Sonra [yaşlı bir adam] geldi."
 },
 {
  "a": 11.7,
  "b": 13.96,
  "m": "Doçent miymiş neymiş, [anestezi uzmanı.]"
 },
 {
  "a": 14.0,
  "b": 14.66,
  "m": "\"[Ne oldu?]\" dedi."
 },
 {
  "a": 14.7,
  "b": 17.4,
  "m": "Dediler ki: \"[Çocuk uyuşmuyor.]\""
 },
 {
  "a": 17.54,
  "b": 19.2,
  "m": "Ama ne kadar vücut [uyuşmuyor] ya!"
 },
 {
  "a": 19.32,
  "b": 20.74,
  "m": "Adam [kara kara] düşündü."
 },
 {
  "a": 20.76,
  "b": 22.66,
  "m": "[Ezine peyniri] gibi oldu, bembeyaz oldu."
 },
 {
  "a": 23.1,
  "b": 25.4,
  "m": "Dolaptan, \"[Yeşili getirin]\" dedi."
 },
 {
  "a": 25.68,
  "b": 28.56,
  "m": "Yeşil deyince diğerleri: \"Hocam, [emin misiniz?]\""
 },
 {
  "a": 28.78,
  "b": 29.92,
  "m": "\"Çocuk [daha ufak.]\""
 },
 {
  "a": 30.0,
  "b": 30.7,
  "m": "\"[Yapmayın!]\""
 },
 {
  "a": 30.86,
  "b": 32.1,
  "m": "\"[Yeşili getirin!]\" dedi."
 },
 {
  "a": 32.18,
  "b": 33.3,
  "m": "Yeşili bana bir [koydu.]"
 },
 {
  "a": 33.64,
  "b": 35.26,
  "m": "***, koyar o [koyarsın!]"
 },
 {
  "a": 35.26,
  "b": 36.44,
  "m": "Ben bir anda [felç!]"
 },
 {
  "a": 36.52,
  "b": 39.48,
  "m": "Adam giderken diyor ki: \"[Ameliyata gidiyorum] ha."
 },
 {
  "a": 39.54,
  "b": 40.86,
  "m": "[Ölümle] cebelleşeceğim.\""
 },
 {
  "a": 40.94,
  "b": 43.38,
  "m": "Bunu diyor: \"[File vursam] fil devrilir.\""
 },
 {
  "a": 43.5,
  "b": 46.2,
  "m": "Ya ***, böyle mi [moral veriyorsun] hastaya?"
 },
 {
  "a": 46.3,
  "b": 47.74,
  "m": "[Sedyedeyim] ya!"
 },
 {
  "a": 47.86,
  "b": 51.34,
  "m": "Ama işte şişman adam [toplumun \"freak show\"u]dur."
 },
 {
  "a": 51.36,
  "b": 53.46,
  "m": "Kimse önemsemez: o adamın [duyguları] var mı?"
 }
];

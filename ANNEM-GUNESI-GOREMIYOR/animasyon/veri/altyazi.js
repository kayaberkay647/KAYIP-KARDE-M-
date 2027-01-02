// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Ben", 0.0, 0.1], ["annem", 0.1, 0.52], ["ve", 0.52, 0.57], ["abimle", 0.54, 0.84], ["yaşıyorum.", 0.84, 1.2], ["Bu", 1.3, 1.44], ["ikisi", 1.44, 1.68], ["beni", 1.68, 1.8], ["okutmak", 1.8, 2.2], ["için", 2.2, 2.3], ["çalışıyor.", 2.3, 2.8], ["Bu", 3.4, 3.72], ["benim", 3.72, 4.04], ["annem", 4.04, 4.54], ["gidiyor,", 4.54, 4.9], ["çalışıyor,", 4.92, 5.64], ["sabah", 5.68, 6.02], ["gidiyor,", 6.02, 6.3], ["akşam", 6.3, 6.6], ["geliyor;", 6.6, 6.8], ["kadın", 6.9, 7.02], ["güneşi", 7.02, 7.4], ["göremiyor.", 7.4, 7.82], ["Bunlar", 7.9, 8.22], ["beni", 8.22, 8.36], ["okutmak", 8.36, 8.7], ["için", 8.7, 8.86], ["çalışıyor.", 8.86, 9.3], ["Bunlar", 9.54, 9.86], ["beni", 9.86, 10.0], ["okutmak", 10.0, 10.36], ["için", 10.36, 10.5], ["niye", 10.5, 10.64], ["bu", 10.64, 10.78], ["kadar", 10.78, 10.94], ["fazla", 10.94, 11.08], ["çalışmak", 11.08, 11.52], ["zorunda?", 11.52, 11.84], ["Bu", 11.96, 12.1], ["okutmak", 12.1, 12.48], ["niye", 12.48, 12.66], ["bu", 12.66, 12.8], ["kadar", 12.8, 12.92], ["basit", 12.92, 13.28], ["bir", 13.28, 13.34], ["şey", 13.34, 13.52], ["değil?", 13.52, 13.74], ["Tamam", 14.14, 14.46], ["mı?", 14.46, 14.64], ["Birini", 14.88, 15.2], ["okutmak", 15.2, 15.52], ["niye", 15.52, 15.68], ["bu", 15.68, 15.76], ["kadar", 15.76, 15.88], ["basit", 15.88, 16.02], ["değil?!", 16.22, 16.38]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.26,
  "m": "Ben [annem ve abimle] yaşıyorum."
 },
 {
  "a": 1.28,
  "b": 2.9,
  "m": "Bu ikisi [beni okutmak için] çalışıyor."
 },
 {
  "a": 3.38,
  "b": 5.66,
  "m": "Bu benim annem gidiyor, [çalışıyor,]"
 },
 {
  "a": 5.67,
  "b": 6.85,
  "m": "sabah gidiyor, akşam geliyor;"
 },
 {
  "a": 6.88,
  "b": 7.86,
  "m": "kadın [güneşi göremiyor.]"
 },
 {
  "a": 7.88,
  "b": 9.36,
  "m": "Bunlar [beni okutmak için] çalışıyor."
 },
 {
  "a": 9.5,
  "b": 11.9,
  "m": "Bunlar beni okutmak için [niye bu kadar fazla] çalışmak zorunda?"
 },
 {
  "a": 11.94,
  "b": 13.8,
  "m": "Bu okutmak [niye bu kadar basit] bir şey değil?"
 },
 {
  "a": 14.1,
  "b": 14.7,
  "m": "[Tamam mı?]"
 },
 {
  "a": 14.84,
  "b": 16.5,
  "m": "Birini okutmak niye [bu kadar basit değil?!]"
 }
];

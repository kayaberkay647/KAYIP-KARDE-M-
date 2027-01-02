// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Kötü", 0.0, 0.24], ["kalpli", 0.24, 0.6], ["insanların", 0.6, 1.14], ["kedisi", 1.14, 1.54], ["olmaz.", 1.54, 1.94], ["Kediler", 2.16, 2.6], ["sahiplerini", 2.6, 3.36], ["kendileri", 3.36, 3.86], ["seçerler.", 3.86, 4.48], ["Ve", 4.56, 4.68], ["eğer", 4.68, 5.06], ["bir", 5.06, 5.18], ["kedi", 5.18, 5.5], ["senin", 5.5, 5.68], ["hayatına", 5.68, 6.22], ["gelmeyi", 6.22, 6.72], ["seçtiyse,", 6.72, 7.34], ["bu,", 7.4, 7.6], ["sen", 7.6, 7.8], ["çok", 7.8, 8.08], ["iyi", 8.08, 8.34], ["kalpli", 8.34, 8.82], ["olduğun", 8.82, 9.32], ["içindir.", 9.32, 9.76], ["Neden", 9.8, 10.02], ["biliyor", 10.02, 10.38], ["musun?", 10.38, 10.66], ["Kediler", 10.88, 11.32], ["doğal", 11.32, 12.0], ["şifacıdırlar.", 12.0, 13.02], ["Oldukları", 13.06, 13.7], ["her", 13.7, 13.92], ["yere", 13.92, 14.24], ["şifa", 14.24, 14.74], ["frekansı", 14.74, 14.87], ["yayarlar…", 14.87, 15.0]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.98,
  "m": "Kötü kalpli insanların [kedisi olmaz.]"
 },
 {
  "a": 2.14,
  "b": 4.5,
  "m": "Kediler sahiplerini [kendileri seçerler.]"
 },
 {
  "a": 4.54,
  "b": 7.36,
  "m": "Ve eğer bir kedi [senin hayatına] gelmeyi seçtiyse,"
 },
 {
  "a": 7.38,
  "b": 9.78,
  "m": "bu, sen [çok iyi kalpli] olduğun içindir."
 },
 {
  "a": 9.79,
  "b": 10.72,
  "m": "Neden [biliyor musun?]"
 },
 {
  "a": 10.86,
  "b": 13.03,
  "m": "Kediler [doğal şifacıdırlar.]"
 },
 {
  "a": 13.04,
  "b": 15.1,
  "m": "Oldukları her yere [şifa frekansı] yayarlar…"
 }
];

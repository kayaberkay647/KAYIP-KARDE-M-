// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Adam", 0.0, 0.24], ["gelmiş", 0.24, 0.52], ["ayakkabı", 0.52, 1.16], ["dükkânına,", 1.16, 1.62], ["sipariş", 1.62, 2.76], ["veriyor.", 2.76, 3.06], ["“Bana", 3.1, 3.22], ["bir", 3.22, 3.42], ["ayakkabı", 3.42, 3.9], ["yap”", 3.9, 4.04], ["diyor.", 4.04, 4.22], ["“10", 4.28, 4.42], ["sene", 4.42, 4.66], ["dayansın”", 4.66, 5.16], ["diyor.", 5.16, 5.32], ["10", 5.98, 6.54], ["sene", 6.54, 6.78], ["giyecek", 6.78, 7.18], ["ayakkabıyı.", 7.18, 7.74], ["İçeride", 7.84, 8.24], ["de", 8.24, 8.38], ["biri", 8.38, 8.54], ["var,", 8.54, 8.76], ["tebessüm", 8.76, 9.28], ["etmiş.", 9.28, 9.6], ["Perdenin", 10.82, 11.38], ["arkasını", 11.38, 11.74], ["görüyor", 11.74, 12.04], ["çünkü.", 12.04, 12.22], ["Çıkınca", 13.16, 13.72], ["sormuş,", 13.72, 14.08], ["“Ne", 14.08, 14.32], ["diye", 14.32, 14.48], ["güldünüz?”", 14.48, 15.02], ["falan", 15.02, 15.26], ["diye,", 15.26, 15.52], ["müşteriye.", 15.52, 16.1], ["“Azrail", 16.82, 17.38], ["aleyhisselam", 17.38, 17.92], ["dışarıda", 17.92, 18.36], ["kendisini", 18.36, 18.76], ["bekliyor.", 18.76, 19.16], ["Çıkar", 19.26, 19.62], ["çıkmaz", 19.62, 19.98], ["canını", 19.98, 20.26], ["alacak.", 20.26, 20.6], ["Yani", 21.3, 21.86], ["birkaç", 21.86, 22.24], ["dakikalık", 22.24, 22.76], ["ömrü", 22.76, 23.0], ["var.", 23.0, 23.2], ["10", 23.36, 23.54], ["yıllık", 23.54, 23.94], ["ayakkabı", 23.94, 24.4], ["sipariş", 24.4, 24.82], ["ediyor.", 24.82, 24.96], ["Çok", 25.06, 25.22], ["da", 25.22, 25.4], ["iştahlı.", 25.4, 25.92], ["Buna", 25.94, 26.14], ["güldüm”", 26.14, 26.56], ["diyor.", 26.56, 26.72], ["Her", 28.28, 29.4], ["birimiz", 29.4, 29.94], ["işte", 29.94, 30.66], ["o", 30.66, 30.8], ["durumdayız.", 30.8, 31.38], ["Birçok", 32.52, 33.64], ["arzumuz", 33.64, 34.08], ["aslında", 34.08, 35.06], ["muhali", 35.06, 37.06], ["beklemek,", 37.06, 37.74], ["olmayacak", 37.76, 38.78], ["işin", 38.78, 39.3], ["peşinde", 39.3, 39.74], ["koşmak,", 39.74, 40.3], ["vara", 40.48, 42.18], ["yoğa", 42.18, 42.6], ["kahır", 42.6, 43.0], ["çekmekten", 43.0, 43.64], ["ibaret.", 43.64, 44.1]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.61,
  "m": "Adam gelmiş [ayakkabı] dükkânına,"
 },
 {
  "a": 1.62,
  "b": 3.08,
  "m": "[sipariş] veriyor."
 },
 {
  "a": 3.1,
  "b": 4.26,
  "m": "“Bana bir [ayakkabı] yap” diyor."
 },
 {
  "a": 4.28,
  "b": 5.96,
  "m": "“[10 sene] dayansın” diyor."
 },
 {
  "a": 5.98,
  "b": 7.82,
  "m": "[10 sene] giyecek ayakkabıyı."
 },
 {
  "a": 7.84,
  "b": 10.5,
  "m": "İçeride de biri var, [tebessüm] etmiş."
 },
 {
  "a": 10.82,
  "b": 13.0,
  "m": "[Perdenin arkasını] görüyor çünkü."
 },
 {
  "a": 13.16,
  "b": 16.6,
  "m": "Çıkınca sormuş, “Ne diye [güldünüz?]” falan diye, müşteriye."
 },
 {
  "a": 16.82,
  "b": 19.2,
  "m": "“[Azrail] aleyhisselam dışarıda kendisini bekliyor."
 },
 {
  "a": 19.26,
  "b": 21.1,
  "m": "Çıkar çıkmaz [canını] alacak."
 },
 {
  "a": 21.3,
  "b": 23.34,
  "m": "Yani [birkaç dakikalık] ömrü var."
 },
 {
  "a": 23.36,
  "b": 25.04,
  "m": "[10 yıllık] ayakkabı sipariş ediyor."
 },
 {
  "a": 25.06,
  "b": 28.1,
  "m": "Çok da iştahlı. Buna [güldüm”] diyor."
 },
 {
  "a": 28.28,
  "b": 32.3,
  "m": "[Her birimiz] işte o durumdayız."
 },
 {
  "a": 32.52,
  "b": 35.04,
  "m": "Birçok [arzumuz] aslında"
 },
 {
  "a": 35.06,
  "b": 37.74,
  "m": "[muhali] beklemek,"
 },
 {
  "a": 37.76,
  "b": 40.46,
  "m": "[olmayacak] işin peşinde koşmak,"
 },
 {
  "a": 40.48,
  "b": 44.0,
  "m": "vara yoğa [kahır] çekmekten ibaret."
 }
];

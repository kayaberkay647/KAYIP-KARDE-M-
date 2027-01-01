// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Hele", 0.0, 0.05], ["hele,", 0.0, 0.18], ["şunların", 0.18, 0.5], ["kalbini", 0.5, 0.88], ["asla", 0.88, 1.12], ["kırma.", 1.12, 1.38], ["Kimlerin", 1.48, 1.9], ["kalbi?", 1.9, 2.3], ["Bir:", 2.32, 2.88], ["yetimin", 3.02, 3.7], ["kalbini", 3.7, 4.08], ["kırma.", 4.08, 4.38], ["İki:", 5.38, 5.98], ["garibin", 5.98, 6.58], ["kalbini", 6.58, 6.92], ["kırma.", 6.92, 7.28], ["Üç:", 7.36, 7.64], ["anne", 7.72, 7.98], ["babanın", 7.98, 8.38], ["kalbini", 8.38, 9.08], ["kırma.", 9.08, 9.42], ["Hele", 9.44, 9.78], ["babanın.", 9.78, 10.2], ["“Allah", 11.04, 11.64], ["Allah,", 11.64, 11.82], ["anne", 11.82, 12.08], ["daha", 12.08, 12.34], ["ileride", 12.34, 12.64], ["değil", 12.64, 12.84], ["miydi?”", 12.84, 13.04], ["Evet,", 13.12, 13.34], ["babanın", 13.34, 13.88], ["üç", 13.88, 14.1], ["misli", 14.1, 14.38], ["hak", 14.38, 14.5], ["sahibidir.", 14.5, 14.98], ["Anne", 15.1, 15.7], ["kolay", 15.7, 16.0], ["affeder,", 16.0, 16.44], ["baba", 16.5, 16.78], ["öyle", 16.78, 16.9], ["değil.", 16.9, 17.18], ["Babanın", 17.34, 17.86], ["kalbini", 17.86, 18.2], ["kırmak", 18.2, 18.52], ["tehlikeli.", 18.52, 19.26], ["O", 20.66, 21.26], ["anne…", 21.26, 21.6], ["Annelik", 21.68, 22.46], ["sonsuz", 22.46, 22.92], ["bir", 22.92, 23.02], ["derya.", 23.02, 23.42], ["Onun", 23.9, 24.2], ["için", 24.2, 24.44], ["rahatız", 24.44, 24.88], ["biz.", 24.88, 25.04], ["Ama", 25.08, 25.42], ["babanın", 25.42, 25.78], ["kalbini", 25.78, 26.1], ["kırmayın.", 26.1, 26.44], ["Çünkü", 26.54, 26.92], ["hadis-i", 26.92, 27.36], ["şerif", 27.36, 27.58], ["var:", 27.58, 27.72], ["“Babanın", 27.72, 28.44], ["kalbini", 28.44, 28.96], ["kırmak,", 28.96, 29.38], ["Kâbe’yi", 29.48, 30.24], ["yıkmak", 30.24, 30.6], ["gibidir.”", 30.6, 31.0], ["Hadis-i", 31.1, 31.58], ["şerif…", 31.58, 31.9], ["Bu", 31.92, 32.14], ["hadistir.", 32.14, 32.6], ["“Babanın", 32.64, 33.26], ["kalbini", 33.26, 33.64], ["incitmek,", 33.64, 34.16], ["Kâbe’yi", 34.28, 34.94], ["yıkmak", 34.94, 35.26], ["gibidir.”", 35.26, 35.58]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.4,
  "m": "Hele hele, şunların kalbini [asla kırma.]"
 },
 {
  "a": 1.42,
  "b": 2.31,
  "m": "[Kimlerin] kalbi?"
 },
 {
  "a": 2.32,
  "b": 4.4,
  "m": "Bir: [yetimin] kalbini kırma."
 },
 {
  "a": 5.3,
  "b": 7.3,
  "m": "İki: [garibin] kalbini kırma."
 },
 {
  "a": 7.34,
  "b": 9.42,
  "m": "Üç: [anne babanın] kalbini kırma."
 },
 {
  "a": 9.44,
  "b": 10.4,
  "m": "Hele [babanın.]"
 },
 {
  "a": 11.0,
  "b": 13.06,
  "m": "“Allah Allah, anne [daha ileride] değil miydi?”"
 },
 {
  "a": 13.1,
  "b": 15.0,
  "m": "Evet, babanın [üç misli] hak sahibidir."
 },
 {
  "a": 15.05,
  "b": 17.22,
  "m": "Anne [kolay affeder,] baba öyle değil."
 },
 {
  "a": 17.3,
  "b": 19.4,
  "m": "Babanın kalbini kırmak [tehlikeli.]"
 },
 {
  "a": 20.6,
  "b": 23.5,
  "m": "O anne… Annelik [sonsuz bir derya.]"
 },
 {
  "a": 23.85,
  "b": 25.05,
  "m": "Onun için [rahatız] biz."
 },
 {
  "a": 25.06,
  "b": 26.45,
  "m": "Ama [babanın kalbini] kırmayın."
 },
 {
  "a": 26.5,
  "b": 27.71,
  "m": "Çünkü [hadis-i şerif] var:"
 },
 {
  "a": 27.72,
  "b": 31.02,
  "m": "“Babanın kalbini kırmak, [Kâbe’yi yıkmak] gibidir.”"
 },
 {
  "a": 31.05,
  "b": 32.62,
  "m": "Hadis-i şerif… [Bu hadistir.]"
 },
 {
  "a": 32.63,
  "b": 35.7,
  "m": "“Babanın kalbini incitmek, [Kâbe’yi yıkmak] gibidir.”"
 }
];

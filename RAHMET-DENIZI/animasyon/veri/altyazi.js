// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Birisi", 0.0, 0.76], ["geldi", 0.76, 0.92], ["Resûlullah’a:", 0.92, 1.6], ["“Ben", 1.62, 1.72], ["ölünce", 1.72, 2.06], ["kime", 2.06, 2.44], ["giderim,", 2.44, 2.74], ["ne", 2.74, 2.8], ["olur", 2.8, 2.98], ["durumum?”", 2.98, 3.6], ["diye", 3.6, 3.7], ["sordu.", 3.7, 4.14], ["“Erhamürrâhimîn’e", 4.7, 5.38], ["gidersin.”", 5.38, 5.9], ["dedi.", 5.9, 6.02], ["Merhametlilerin", 6.9, 7.58], ["en", 7.58, 7.7], ["merhametlisine,", 7.7, 8.38], ["Erhamürrâhimîn’e.", 8.38, 9.36], ["“Yâ", 9.6, 10.08], ["Resûlallah,", 10.08, 10.5], ["hiç", 10.5, 10.64], ["endişem", 10.64, 11.06], ["kalmadı.”", 11.06, 11.38], ["dedi.", 11.38, 11.58], ["“Hiç", 12.46, 12.8], ["endişem", 12.8, 13.26], ["kalmadı.”", 13.26, 13.62], ["dedi.", 13.62, 13.82], ["Bundan", 14.26, 14.94], ["sonrası", 14.94, 15.28], ["düğün", 15.28, 15.46], ["bayram.", 15.46, 15.76], ["“Bak", 16.24, 16.58], ["ey", 16.58, 16.74], ["habîbim.”", 16.74, 17.26], ["Baktı.", 17.4, 18.08], ["İki", 19.08, 19.42], ["cihan", 19.42, 19.6], ["serveri", 19.6, 20.1], ["aleyhissalâtü", 20.1, 20.62], ["vesselâm", 20.62, 21.0], ["baktı", 21.04, 21.36], ["emredilen", 21.36, 22.14], ["yere.", 22.14, 22.38], ["Ne", 22.92, 23.26], ["gördü?", 23.26, 23.72], ["Uçsuz", 24.1, 24.78], ["bucaksız", 24.78, 25.24], ["bir", 25.24, 25.42], ["deniz.", 25.42, 25.84], ["Denizin", 25.88, 26.44], ["ortasında", 26.44, 26.92], ["küçücük", 26.92, 27.44], ["bir", 27.44, 27.56], ["ada.", 27.56, 27.84], ["Adanın", 27.84, 28.78], ["üstünde", 28.78, 29.26], ["bir", 29.26, 29.46], ["ağaç,", 29.46, 29.86], ["ağacın", 30.04, 31.32], ["üstünde", 31.32, 31.64], ["bir", 31.64, 31.8], ["kuş,", 31.8, 32.22], ["kuşun", 32.28, 33.22], ["ağzında", 33.22, 33.6], ["bir", 33.6, 33.8], ["miktar", 33.8, 34.22], ["çamur.", 34.22, 34.58], ["“Yâ", 34.93, 35.32], ["Rabbi,", 35.32, 35.6], ["bu", 35.6, 35.9], ["nedir?”", 35.9, 36.22], ["dedi.", 36.22, 36.36], ["“O", 36.99, 37.38], ["ada", 37.38, 37.66], ["dünyadır.", 37.66, 39.06], ["Ağaç", 40.66, 41.44], ["insanlık.", 41.44, 42.22], ["Kuş", 43.71, 44.1], ["senin", 44.1, 44.7], ["ümmetin,", 44.7, 45.14], ["ağzındaki", 45.24, 46.24], ["çamur", 46.24, 46.7], ["ümmetinin", 46.7, 47.12], ["günahları.", 47.12, 47.64], ["Deniz", 48.1, 48.88], ["benim", 48.88, 49.14], ["rahmetimdir.", 49.14, 49.94], ["Ümmetinin", 50.24, 50.76], ["günahlarına", 50.76, 51.32], ["bak,", 51.32, 51.52], ["rahmet", 51.74, 53.1], ["denizime", 53.1, 53.56], ["bak.”", 53.56, 53.8]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.56,
  "m": "Birisi geldi [Resûlullah’a:]"
 },
 {
  "a": 1.62,
  "b": 4.18,
  "m": "“Ben ölünce [kime giderim,] ne olur durumum?” diye sordu."
 },
 {
  "a": 4.65,
  "b": 6.06,
  "m": "[“Erhamürrâhimîn’e] gidersin.” dedi."
 },
 {
  "a": 6.86,
  "b": 9.4,
  "m": "Merhametlilerin [en merhametlisine,] Erhamürrâhimîn’e."
 },
 {
  "a": 9.55,
  "b": 11.62,
  "m": "“Yâ Resûlallah, hiç [endişem kalmadı.”] dedi."
 },
 {
  "a": 12.42,
  "b": 13.86,
  "m": "“Hiç [endişem kalmadı.”] dedi."
 },
 {
  "a": 14.2,
  "b": 15.8,
  "m": "Bundan sonrası [düğün bayram.]"
 },
 {
  "a": 16.2,
  "b": 17.3,
  "m": "“Bak ey [habîbim.”]"
 },
 {
  "a": 17.38,
  "b": 18.12,
  "m": "[Baktı.]"
 },
 {
  "a": 19.02,
  "b": 21.03,
  "m": "[İki cihan serveri] aleyhissalâtü vesselâm"
 },
 {
  "a": 21.04,
  "b": 22.42,
  "m": "baktı [emredilen] yere."
 },
 {
  "a": 22.88,
  "b": 23.76,
  "m": "Ne [gördü?]"
 },
 {
  "a": 24.06,
  "b": 25.86,
  "m": "[Uçsuz bucaksız] bir deniz."
 },
 {
  "a": 25.87,
  "b": 27.83,
  "m": "Denizin ortasında [küçücük] bir ada."
 },
 {
  "a": 27.84,
  "b": 29.95,
  "m": "Adanın üstünde [bir ağaç,]"
 },
 {
  "a": 30.0,
  "b": 32.25,
  "m": "ağacın üstünde [bir kuş,]"
 },
 {
  "a": 32.27,
  "b": 34.62,
  "m": "kuşun ağzında bir miktar [çamur.]"
 },
 {
  "a": 34.88,
  "b": 36.42,
  "m": "“Yâ Rabbi, bu [nedir?”] dedi."
 },
 {
  "a": 36.94,
  "b": 39.1,
  "m": "“O ada [dünyadır.]"
 },
 {
  "a": 40.6,
  "b": 42.3,
  "m": "Ağaç [insanlık.]"
 },
 {
  "a": 43.66,
  "b": 45.18,
  "m": "Kuş senin [ümmetin,]"
 },
 {
  "a": 45.2,
  "b": 47.7,
  "m": "ağzındaki çamur ümmetinin [günahları.]"
 },
 {
  "a": 48.05,
  "b": 49.98,
  "m": "Deniz benim [rahmetimdir.]"
 },
 {
  "a": 50.2,
  "b": 51.6,
  "m": "Ümmetinin [günahlarına] bak,"
 },
 {
  "a": 51.7,
  "b": 53.9,
  "m": "[rahmet denizime] bak.”"
 }
];

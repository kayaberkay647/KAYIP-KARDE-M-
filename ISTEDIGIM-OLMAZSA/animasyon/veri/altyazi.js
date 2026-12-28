// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["İmam-ı", 0.0, 0.58], ["Azam'ın", 0.58, 0.96], ["bir", 0.96, 1.06], ["ifadesi", 1.06, 1.48], ["var:", 1.48, 1.58], ["“Ben", 1.7, 2.16], ["Allah'tan", 2.16, 2.58], ["bir", 2.58, 2.7], ["şey", 2.7, 2.82], ["istediğimde", 2.82, 3.24], ["oluyorsa", 3.24, 3.6], ["bir", 3.6, 3.78], ["sevinirim,", 3.78, 4.28], ["olmuyorsa", 4.28, 4.7], ["iki.", 4.7, 4.9], ["Benim", 5.84, 6.4], ["isteğim", 6.4, 6.7], ["kendi", 6.7, 6.94], ["nefsimdendir.", 6.94, 7.7], ["Benim", 7.72, 8.0], ["için", 8.0, 8.2], ["hayırlı", 8.2, 8.6], ["mı", 8.6, 8.7], ["değil", 8.7, 8.86], ["mi", 8.86, 8.96], ["bilemem.", 8.96, 9.32], ["Ama", 9.42, 9.94], ["O'nun", 9.94, 10.14], ["vermemesi", 10.14, 10.78], ["kesinlikle", 10.78, 11.26], ["merhametindendir.”", 11.26, 12.2], ["Böyle", 13.14, 13.7], ["baktığında", 13.7, 14.26], ["Allah'ın", 14.26, 14.84], ["bir", 14.84, 14.98], ["şeyi", 14.98, 15.16], ["nasip", 15.16, 15.5], ["etmemesi", 15.5, 16.02], ["diye", 16.02, 16.24], ["bir", 16.24, 16.36], ["şey", 16.36, 16.52], ["yok.", 16.52, 16.72], ["Etmemesi", 17.34, 17.9], ["de", 17.9, 18.04], ["nasiptir", 18.04, 18.58], ["zaten.", 18.58, 18.78], ["Bunu", 19.52, 20.08], ["temelden", 20.08, 20.52], ["çıkardığımızda", 20.52, 21.4], ["bugün", 21.4, 21.78], ["şikayet", 21.78, 22.24], ["ettiğimiz", 22.24, 22.48], ["her", 22.48, 22.66], ["ne", 22.66, 22.76], ["varsa", 22.76, 22.96], ["dışarı", 22.96, 23.3], ["baktığımızda", 23.3, 24.0], ["bununla", 24.0, 24.68], ["karşılaşıyoruz.", 24.68, 25.24], ["“Neden", 25.62, 26.18], ["olmadı?”", 26.18, 26.68], ["diyor.", 26.68, 26.9], ["“Benim", 27.06, 27.46], ["neden", 27.46, 27.68], ["yok?”", 27.68, 27.96], ["diyor.", 27.96, 28.2], ["Sonra", 28.2, 29.28], ["o", 29.28, 29.42], ["delilik", 29.42, 29.82], ["bizi", 29.82, 29.96], ["şuraya", 29.96, 30.3], ["sürüklüyor.", 30.3, 30.78], ["Kazanmak", 30.82, 31.3], ["yetmiyor", 31.3, 31.76], ["ona.", 31.76, 31.94], ["Aynı", 32.0, 32.16], ["zamanda", 32.16, 32.4], ["senin", 32.4, 32.62], ["kaybetmeni", 32.62, 33.18], ["istiyor.", 33.18, 33.46], ["Yani", 34.42, 34.76], ["kazanıyor,", 34.76, 35.2], ["yetmiyor.", 35.2, 35.62], ["“Sen", 36.02, 36.7], ["kaybet”", 36.7, 37.12], ["istiyor.", 37.12, 37.46]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.66,
  "m": "[İmam-ı Azam'ın] bir ifadesi var:"
 },
 {
  "a": 1.68,
  "b": 3.22,
  "m": "“Ben Allah'tan bir şey istediğimde"
 },
 {
  "a": 3.23,
  "b": 4.24,
  "m": "oluyorsa [bir sevinirim],"
 },
 {
  "a": 4.26,
  "b": 5.4,
  "m": "olmuyorsa [iki.]"
 },
 {
  "a": 5.8,
  "b": 7.68,
  "m": "Benim isteğim kendi [nefsimdendir.]"
 },
 {
  "a": 7.7,
  "b": 9.38,
  "m": "Benim için hayırlı mı değil mi [bilemem.]"
 },
 {
  "a": 9.4,
  "b": 11.24,
  "m": "Ama O'nun vermemesi kesinlikle"
 },
 {
  "a": 11.25,
  "b": 12.6,
  "m": "[merhametindendir.”]"
 },
 {
  "a": 13.1,
  "b": 15.14,
  "m": "Böyle baktığında Allah'ın bir şeyi"
 },
 {
  "a": 15.15,
  "b": 17.2,
  "m": "nasip etmemesi diye bir şey [yok.]"
 },
 {
  "a": 17.3,
  "b": 19.2,
  "m": "Etmemesi de [nasiptir] zaten."
 },
 {
  "a": 19.5,
  "b": 21.36,
  "m": "Bunu [temelden] çıkardığımızda"
 },
 {
  "a": 21.38,
  "b": 22.94,
  "m": "bugün [şikayet] ettiğimiz her ne varsa"
 },
 {
  "a": 22.95,
  "b": 25.3,
  "m": "dışarı baktığımızda [bununla] karşılaşıyoruz."
 },
 {
  "a": 25.6,
  "b": 26.98,
  "m": "“Neden olmadı?” diyor."
 },
 {
  "a": 27.04,
  "b": 28.18,
  "m": "“Benim [neden yok?”] diyor."
 },
 {
  "a": 28.19,
  "b": 30.7,
  "m": "Sonra o [delilik] bizi şuraya sürüklüyor."
 },
 {
  "a": 30.8,
  "b": 31.96,
  "m": "[Kazanmak] yetmiyor ona."
 },
 {
  "a": 31.98,
  "b": 33.9,
  "m": "Aynı zamanda senin [kaybetmeni] istiyor."
 },
 {
  "a": 34.4,
  "b": 35.9,
  "m": "Yani kazanıyor, yetmiyor."
 },
 {
  "a": 36.0,
  "b": 37.6,
  "m": "[“Sen kaybet”] istiyor."
 }
];

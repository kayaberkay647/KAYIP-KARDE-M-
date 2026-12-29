// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Âlimin", 0.0, 0.34], ["bir", 0.34, 0.46], ["tanesi", 0.46, 0.86], ["namaz", 0.86, 1.2], ["kılıyor.", 1.2, 1.52], ["O", 1.68, 1.78], ["esnada", 1.78, 2.18], ["Mecnun", 2.18, 2.7], ["da", 2.7, 2.9], ["görmeyip", 2.9, 3.5], ["önünden", 3.5, 3.82], ["geçiyor.", 3.82, 4.34], ["Adam", 4.54, 4.84], ["namazını", 4.84, 5.3], ["bozuyor.", 5.3, 5.8], ["“İmansız!", 6.04, 6.54], ["Seni", 6.54, 6.74], ["görmüyor", 6.74, 7.28], ["musun?", 7.28, 7.44], ["Ben", 7.42, 7.6], ["burada", 7.6, 7.93], ["namaz", 7.93, 8.2], ["kılıyorum!”", 8.2, 8.75], ["diye", 8.75, 8.98], ["Mecnun’a", 8.98, 9.39], ["kızıyor.", 9.39, 9.81], ["Mecnun", 10.2, 10.62], ["da", 10.62, 10.76], ["dönüp", 10.76, 11.08], ["diyor", 11.08, 11.28], ["ki:", 11.28, 11.6], ["“Ben", 11.6, 11.92], ["Leylâ’nın", 11.92, 12.72], ["aşkından", 12.72, 13.24], ["seni", 13.24, 13.56], ["görmedim", 13.56, 14.1], ["de,", 14.1, 14.36], ["sen", 14.36, 14.6], ["Mevlâ", 14.6, 15.14], ["aşkından", 15.14, 15.7], ["beni", 15.7, 16.08], ["nasıl", 16.08, 16.4], ["gördün", 16.4, 16.94], ["yahu?”", 16.94, 17.2], ["Bir", 17.36, 17.66], ["aşığın", 17.66, 18.6], ["gözü,", 18.6, 19.14], ["aşığından", 19.14, 19.82], ["başkasını", 19.82, 20.52], ["görmez.", 20.52, 20.94], ["Zaten", 21.1, 21.6], ["o", 21.6, 21.84], ["gözü", 21.84, 22.2], ["fıldır", 22.2, 22.7], ["fıldır", 22.7, 23.08], ["dönenler", 23.08, 23.58], ["de", 23.58, 23.74], ["âşık", 23.74, 24.26], ["mı,", 24.26, 24.31], ["âşık", 24.3, 24.66], ["olamazlar.", 24.66, 25.24], ["“Aynen", 25.5, 25.82], ["öyle,", 25.82, 26.1], ["aşkım.”", 26.1, 26.6]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.6,
  "m": "Âlimin bir tanesi [namaz] kılıyor."
 },
 {
  "a": 1.62,
  "b": 4.38,
  "m": "O esnada [Mecnun] da görmeyip önünden geçiyor."
 },
 {
  "a": 4.5,
  "b": 5.84,
  "m": "Adam namazını [bozuyor.]"
 },
 {
  "a": 6.0,
  "b": 7.4,
  "m": "“İmansız! Seni [görmüyor] musun?"
 },
 {
  "a": 7.42,
  "b": 9.96,
  "m": "Ben burada [namaz] kılıyorum!” diye Mecnun’a kızıyor."
 },
 {
  "a": 10.16,
  "b": 11.58,
  "m": "Mecnun da dönüp diyor ki:"
 },
 {
  "a": 11.6,
  "b": 14.34,
  "m": "“Ben [Leylâ’nın] aşkından seni görmedim de,"
 },
 {
  "a": 14.36,
  "b": 17.24,
  "m": "sen [Mevlâ] aşkından beni nasıl gördün yahu?”"
 },
 {
  "a": 17.34,
  "b": 20.98,
  "m": "Bir aşığın gözü, aşığından [başkasını] görmez."
 },
 {
  "a": 21.08,
  "b": 25.28,
  "m": "Zaten o gözü [fıldır fıldır] dönenler de âşık mı, âşık olamazlar."
 },
 {
  "a": 25.45,
  "b": 26.7,
  "m": "“Aynen öyle, [aşkım.”]"
 }
];

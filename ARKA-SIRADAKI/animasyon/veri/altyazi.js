// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Bir", 0.0, 0.48], ["gün", 0.48, 0.64], ["ders", 0.64, 0.84], ["anlatıyorum.", 0.84, 1.38], ["En", 1.5, 1.8], ["arka", 1.8, 2.1], ["sırada", 2.1, 2.34], ["bir", 2.34, 2.5], ["öğrenci", 2.5, 2.86], ["var.", 2.86, 3.02], ["Başını", 3.3, 3.74], ["sıraya", 3.74, 4.08], ["koymuş", 4.08, 4.42], ["ve", 4.42, 4.58], ["uyuyor.", 4.58, 4.9], ["Durum", 5.04, 5.36], ["hoşuma", 5.36, 5.58], ["gitmedi", 5.58, 5.98], ["tabii.", 5.98, 6.22], ["Saygısızlık", 6.28, 6.84], ["olarak", 6.84, 7.06], ["gördüm.", 7.06, 7.5], ["Ders", 7.58, 7.8], ["bitti.", 7.8, 8.12], ["Ders", 8.14, 8.34], ["bittikten", 8.34, 8.8], ["sonra", 8.8, 9.08], ["herkes", 9.08, 9.44], ["çıkarken", 9.44, 9.92], ["merak", 9.92, 10.3], ["ettim.", 10.3, 10.8], ["Gözleri", 10.96, 11.52], ["kızarmış", 11.52, 12.04], ["bir", 12.04, 12.12], ["şekilde", 12.12, 12.42], ["başını", 12.42, 12.92], ["sıradan", 12.92, 13.6], ["kaldırdı.", 13.6, 14.22], ["Ve", 14.34, 14.86], ["geçerken", 14.86, 15.36], ["dedim", 15.36, 15.6], ["ki", 15.6, 15.76], ["“Zor", 15.77, 16.0], ["bir", 16.0, 16.18], ["hafta", 16.18, 16.42], ["mıydı?”", 16.42, 16.68], ["Hiçbir", 16.78, 17.12], ["şey", 17.12, 17.28], ["söylemedi.", 17.28, 17.76], ["Gözlerimin", 17.78, 18.24], ["içine", 18.24, 18.48], ["baktı.", 18.48, 18.86], ["Gözleri", 18.88, 19.26], ["sulandı.", 19.26, 19.66], ["Sonra", 19.68, 19.84], ["kendini", 19.84, 20.28], ["tutamadı", 20.28, 20.74], ["ve", 20.74, 20.9], ["ağlamaya", 20.9, 21.52], ["başladı.", 21.52, 21.94], ["Esas", 22.18, 22.56], ["hikâye", 22.56, 23.08], ["şuymuş:", 23.08, 23.68], ["O", 23.78, 24.02], ["hafta", 24.02, 24.46], ["annesi", 24.46, 24.76], ["evi", 24.76, 24.94], ["terk", 24.94, 25.3], ["etmiş.", 25.3, 25.54], ["Babası", 25.72, 26.16], ["da", 26.16, 26.26], ["bu", 26.26, 26.38], ["durumla", 26.38, 26.7], ["baş", 26.7, 26.84], ["edememiş", 26.84, 27.32], ["ve", 27.32, 27.42], ["o", 27.42, 27.56], ["da", 27.56, 27.7], ["evi", 27.7, 27.82], ["terk", 27.82, 28.16], ["etmiş.", 28.16, 28.4], ["Ve", 28.41, 28.74], ["bu", 28.74, 29.04], ["öğrenci", 29.04, 29.54], ["evde", 29.54, 29.86], ["engelli", 29.86, 30.2], ["kardeşiyle", 30.2, 30.78], ["tek", 30.78, 30.96], ["başına", 30.96, 31.26], ["kalmış.", 31.26, 31.66], ["O", 33.7, 34.5], ["gün", 34.5, 34.62], ["şunu", 34.62, 34.78], ["anladım:", 34.78, 35.22], ["İnsanların", 35.28, 36.08], ["doğrularını", 36.08, 36.64], ["değil", 36.64, 36.84], ["de", 36.84, 37.04], ["algılarını", 37.04, 37.88], ["anladığımızda", 37.89, 38.6], ["insan", 38.6, 38.82], ["oluyoruz.", 38.82, 39.36], ["Ve", 40.1, 40.5], ["kendime", 40.5, 40.84], ["şunu", 40.84, 41.0], ["söyledim:", 41.0, 41.56], ["Karşındaki", 42.06, 42.46], ["insan", 42.46, 42.9], ["kim", 42.9, 43.18], ["olursa", 43.18, 43.6], ["olsun,", 43.6, 43.84], ["gösterdiği", 43.85, 45.24], ["davranışın", 45.24, 45.8], ["arkasında", 45.8, 46.18], ["mutlaka", 46.19, 46.72], ["kendisine", 46.72, 47.46], ["göre", 47.46, 47.66], ["bir", 47.66, 47.86], ["gerekçe", 47.86, 48.36], ["vardır.", 48.36, 48.56], ["Bu", 48.86, 49.52], ["gerekçeyi", 49.52, 50.14], ["anlama", 50.14, 50.78], ["mücadelesi", 50.78, 51.68], ["aslında", 51.7, 52.16], ["insanlığın", 52.16, 53.46], ["mücadelesi", 53.46, 54.08], ["olmalı", 54.08, 54.44], ["diye", 54.44, 54.54], ["düşünüyorum.", 54.54, 54.96]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.4,
  "m": "Bir gün [ders] anlatıyorum."
 },
 {
  "a": 1.48,
  "b": 3.04,
  "m": "[En arka sırada] bir öğrenci var."
 },
 {
  "a": 3.26,
  "b": 4.95,
  "m": "Başını sıraya koymuş ve [uyuyor.]"
 },
 {
  "a": 5.02,
  "b": 6.24,
  "m": "Durum hoşuma [gitmedi] tabii."
 },
 {
  "a": 6.26,
  "b": 7.53,
  "m": "[Saygısızlık] olarak gördüm."
 },
 {
  "a": 7.56,
  "b": 8.125,
  "m": "Ders bitti."
 },
 {
  "a": 8.13,
  "b": 10.85,
  "m": "Ders bittikten sonra herkes çıkarken [merak] ettim."
 },
 {
  "a": 10.92,
  "b": 14.25,
  "m": "Gözleri [kızarmış] bir şekilde başını sıradan kaldırdı."
 },
 {
  "a": 14.3,
  "b": 15.76,
  "m": "Ve geçerken dedim ki"
 },
 {
  "a": 15.765,
  "b": 16.72,
  "m": "“[Zor] bir hafta mıydı?”"
 },
 {
  "a": 16.76,
  "b": 17.765,
  "m": "Hiçbir şey [söylemedi.]"
 },
 {
  "a": 17.77,
  "b": 18.87,
  "m": "[Gözlerimin içine] baktı."
 },
 {
  "a": 18.875,
  "b": 19.67,
  "m": "Gözleri [sulandı.]"
 },
 {
  "a": 19.675,
  "b": 22.0,
  "m": "Sonra kendini tutamadı ve [ağlamaya] başladı."
 },
 {
  "a": 22.14,
  "b": 23.72,
  "m": "[Esas hikâye] şuymuş:"
 },
 {
  "a": 23.75,
  "b": 25.6,
  "m": "O hafta [annesi] evi terk etmiş."
 },
 {
  "a": 25.68,
  "b": 27.3,
  "m": "[Babası] da bu durumla baş edememiş"
 },
 {
  "a": 27.316,
  "b": 28.4,
  "m": "ve o da evi terk etmiş."
 },
 {
  "a": 28.405,
  "b": 31.7,
  "m": "Ve bu öğrenci evde [engelli kardeşiyle] tek başına kalmış."
 },
 {
  "a": 33.66,
  "b": 35.25,
  "m": "O gün [şunu] anladım:"
 },
 {
  "a": 35.26,
  "b": 37.885,
  "m": "İnsanların doğrularını değil de [algılarını]"
 },
 {
  "a": 37.89,
  "b": 39.4,
  "m": "anladığımızda [insan] oluyoruz."
 },
 {
  "a": 40.06,
  "b": 41.6,
  "m": "Ve [kendime] şunu söyledim:"
 },
 {
  "a": 42.02,
  "b": 43.845,
  "m": "Karşındaki insan [kim olursa olsun,]"
 },
 {
  "a": 43.85,
  "b": 46.18,
  "m": "gösterdiği [davranışın] arkasında"
 },
 {
  "a": 46.185,
  "b": 48.6,
  "m": "mutlaka kendisine göre bir [gerekçe] vardır."
 },
 {
  "a": 48.82,
  "b": 51.69,
  "m": "Bu gerekçeyi [anlama] mücadelesi"
 },
 {
  "a": 51.695,
  "b": 55.0,
  "m": "aslında [insanlığın] mücadelesi olmalı diye düşünüyorum."
 },
 {
  "a": 55.2,
  "b": 57.45,
  "m": "O çocuk bugün [öğretmen;] kardeşiyle yaşıyor."
 }
];

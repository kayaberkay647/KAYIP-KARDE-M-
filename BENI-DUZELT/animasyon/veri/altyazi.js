// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Allah’ım,", 0.0, 0.5], ["ölmeden", 0.5, 1.02], ["önce", 1.02, 1.34], ["beni", 1.34, 1.6], ["düzelt", 1.6, 2.02], ["ya", 2.02, 2.16], ["Rabbi.", 2.16, 2.4], ["Benden", 2.62, 3.12], ["razı", 3.12, 3.82], ["olduğun", 3.82, 4.38], ["bir", 4.38, 4.5], ["hâl", 4.5, 4.76], ["üzere", 4.76, 5.1], ["canımı", 5.1, 5.44], ["al", 5.44, 5.6], ["ya", 5.6, 5.72], ["Rabbi.", 5.72, 6.0], ["Günahlarımla", 6.36, 7.0], ["sana", 7.0, 7.24], ["gelmeden", 7.24, 7.78], ["önce", 7.78, 8.1], ["tövbeyi", 8.1, 8.58], ["nasip", 8.58, 8.9], ["et", 8.9, 9.08], ["Allah’ım.", 9.08, 9.5], ["Kalbimdeki", 9.58, 10.2], ["kibri,", 10.2, 10.78], ["kini,", 10.9, 11.44], ["hasedi", 11.62, 12.24], ["ve", 12.27, 12.66], ["sana", 12.66, 13.14], ["uzaklaştıran", 13.14, 14.08], ["ne", 14.08, 14.2], ["varsa", 14.2, 14.4], ["temizle", 14.4, 14.9], ["ya", 14.9, 15.08], ["Rabbi.", 15.08, 15.34], ["Kırdığım", 15.46, 15.92], ["gönüller", 15.92, 16.4], ["varsa", 16.4, 16.72], ["helalleşebilmeyi,", 16.72, 17.76], ["üzerimde", 17.84, 18.4], ["kul", 18.4, 18.64], ["hakkı", 18.64, 19.14], ["varsa", 19.14, 19.3], ["ödeyebilmeyi,", 19.3, 20.28], ["ihmal", 20.32, 20.66], ["ettiğim", 20.66, 21.16], ["namazlarım", 21.16, 21.82], ["varsa", 21.82, 22.06], ["namaza", 22.08, 22.84], ["sımsıkı", 22.84, 23.5], ["sarılabilmeyi", 23.5, 24.26], ["nasip", 24.26, 24.62], ["eyle", 24.62, 24.86], ["ya", 24.86, 24.96], ["Rabbi.", 24.96, 25.32], ["Allah’ım,", 25.48, 26.08], ["beni", 26.08, 26.32], ["dünyaya", 26.32, 26.78], ["bağlama", 26.78, 27.24], ["ki", 27.24, 27.46], ["ölümü", 27.46, 27.74], ["unutmayayım.", 27.74, 28.44], ["Ya", 28.45, 28.64], ["Rabbi,", 28.64, 28.84], ["dünyayı", 28.84, 29.7], ["elimde", 29.7, 30.1], ["tut,", 30.1, 30.3], ["kalbime", 30.3, 30.78], ["yerleştirme.", 30.78, 31.64], ["Son", 31.74, 31.96], ["nefesimi", 31.96, 32.56], ["imanla", 32.56, 33.36], ["verebilmeyi", 33.36, 34.06], ["nasip", 34.06, 34.42], ["eyle.", 34.42, 34.74], ["Kabirde", 34.78, 35.3], ["beni", 35.3, 35.48], ["yalnız", 35.48, 35.82], ["bırakma", 35.82, 36.24], ["Allah’ım.", 36.24, 36.72], ["Hesabımı", 36.73, 37.38], ["kolay", 37.38, 37.72], ["eyle.", 37.72, 38.18], ["Amel", 38.3, 38.64], ["defterimi", 38.64, 39.12], ["sağ", 39.12, 39.4], ["elimden", 39.4, 40.04], ["alabilmeyi", 40.04, 40.86], ["nasip", 40.86, 41.24], ["eyle", 41.24, 41.54], ["ya", 41.54, 41.64], ["Rabbi.", 41.64, 42.0], ["Ölüm", 42.18, 42.54], ["bana", 42.54, 42.84], ["gelmeden", 42.84, 43.48], ["ben", 43.48, 43.8], ["sana", 43.8, 44.08], ["döneyim.", 44.08, 44.62], ["Ya", 44.62, 44.86], ["Rabbi,", 44.86, 45.06], ["canımı", 45.06, 45.48], ["almadan", 45.48, 46.0], ["önce", 46.0, 46.28], ["beni", 46.28, 46.52], ["affeyle.", 46.52, 47.12], ["Benden", 47.24, 47.66], ["razı", 47.66, 48.22], ["olmadığın", 48.22, 48.86], ["bir", 48.86, 49.12], ["hâl", 49.12, 49.52], ["üzere", 49.52, 50.08], ["bu", 50.08, 50.26], ["dünyadan", 50.26, 50.7], ["ayrılmama", 50.7, 51.4], ["izin", 51.4, 51.78], ["verme", 51.78, 51.98], ["Allah’ım.", 51.98, 52.28], ["Ya", 52.52, 52.84], ["Rabbi,", 52.84, 53.22], ["beni,", 53.22, 53.58], ["annemi,", 53.82, 54.4], ["babamı,", 54.5, 54.94], ["ailemi", 55.0, 55.72], ["ve", 55.74, 55.98], ["bu", 55.98, 56.2], ["duaya", 56.2, 56.58], ["âmin", 56.58, 57.18], ["diyen", 57.18, 57.48], ["bütün", 57.49, 57.86], ["kardeşlerimi", 57.86, 58.96], ["imanla", 58.96, 59.62], ["yaşat.", 59.62, 60.08], ["İmanla", 60.24, 60.92], ["huzuruna", 60.92, 61.54], ["al", 61.54, 61.72], ["ya", 61.72, 61.88], ["Rab.", 61.88, 62.14], ["Son", 62.32, 62.6], ["durağımızı", 62.6, 63.16], ["cennet", 63.16, 63.98], ["eyle", 63.98, 64.16], ["Allah’ım.", 64.16, 65.19], ["Âmin.", 65.19, 65.78]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.45,
  "m": "Allah’ım, ölmeden önce beni [düzelt] ya Rabbi."
 },
 {
  "a": 2.6,
  "b": 6.1,
  "m": "Benden [razı] olduğun bir hâl üzere canımı al ya Rabbi."
 },
 {
  "a": 6.33,
  "b": 9.52,
  "m": "Günahlarımla sana gelmeden önce [tövbeyi] nasip et Allah’ım."
 },
 {
  "a": 9.55,
  "b": 12.26,
  "m": "Kalbimdeki [kibri, kini, hasedi]"
 },
 {
  "a": 12.27,
  "b": 15.4,
  "m": "ve sana uzaklaştıran ne varsa [temizle] ya Rabbi."
 },
 {
  "a": 15.43,
  "b": 17.8,
  "m": "Kırdığım gönüller varsa [helalleşebilmeyi,]"
 },
 {
  "a": 17.82,
  "b": 20.3,
  "m": "üzerimde [kul hakkı] varsa ödeyebilmeyi,"
 },
 {
  "a": 20.31,
  "b": 22.07,
  "m": "ihmal ettiğim [namazlarım] varsa"
 },
 {
  "a": 22.08,
  "b": 25.4,
  "m": "namaza [sımsıkı] sarılabilmeyi nasip eyle ya Rabbi."
 },
 {
  "a": 25.46,
  "b": 28.44,
  "m": "Allah’ım, beni dünyaya [bağlama] ki ölümü unutmayayım."
 },
 {
  "a": 28.45,
  "b": 31.7,
  "m": "Ya Rabbi, dünyayı elimde tut, [kalbime] yerleştirme."
 },
 {
  "a": 31.72,
  "b": 34.76,
  "m": "Son nefesimi [imanla] verebilmeyi nasip eyle."
 },
 {
  "a": 34.77,
  "b": 36.72,
  "m": "Kabirde beni [yalnız] bırakma Allah’ım."
 },
 {
  "a": 36.73,
  "b": 38.25,
  "m": "Hesabımı [kolay] eyle."
 },
 {
  "a": 38.28,
  "b": 42.1,
  "m": "Amel defterimi [sağ elimden] alabilmeyi nasip eyle ya Rabbi."
 },
 {
  "a": 42.15,
  "b": 44.61,
  "m": "Ölüm bana gelmeden ben [sana] döneyim."
 },
 {
  "a": 44.62,
  "b": 47.2,
  "m": "Ya Rabbi, canımı almadan önce beni [affeyle.]"
 },
 {
  "a": 47.22,
  "b": 50.07,
  "m": "Benden razı [olmadığın] bir hâl üzere"
 },
 {
  "a": 50.08,
  "b": 52.4,
  "m": "bu dünyadan ayrılmama [izin verme] Allah’ım."
 },
 {
  "a": 52.5,
  "b": 55.73,
  "m": "Ya Rabbi, beni, [annemi, babamı,] ailemi"
 },
 {
  "a": 55.74,
  "b": 57.48,
  "m": "ve bu duaya [âmin] diyen"
 },
 {
  "a": 57.49,
  "b": 60.15,
  "m": "bütün kardeşlerimi [imanla] yaşat."
 },
 {
  "a": 60.22,
  "b": 62.25,
  "m": "[İmanla] huzuruna al ya Rab."
 },
 {
  "a": 62.3,
  "b": 64.95,
  "m": "Son durağımızı [cennet] eyle Allah’ım."
 },
 {
  "a": 65.0,
  "b": 65.95,
  "m": "[Âmin.]"
 }
];

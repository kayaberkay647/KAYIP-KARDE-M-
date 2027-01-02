// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Sadakayı", 0.0, 0.44], ["en", 0.44, 0.58], ["hak", 0.58, 0.74], ["eden", 0.74, 0.9], ["kişi", 0.9, 1.18], ["eşindir.", 1.18, 2.22], ["İlk", 2.3, 2.62], ["harcama", 2.62, 2.96], ["yapman", 2.96, 3.34], ["gereken", 3.34, 3.74], ["kişi", 3.74, 4.04], ["eşindir.", 4.04, 5.16], ["Hakikaten", 5.22, 5.8], ["bazı", 5.8, 6.18], ["kocaları", 6.18, 6.52], ["anlayamıyorum;", 6.52, 7.08], ["maşallah,", 7.3, 7.76], ["dışarıya", 7.76, 8.4], ["karşı", 8.4, 8.62], ["çok", 8.62, 8.88], ["cömertler,", 8.88, 9.46], ["ama", 9.48, 9.88], ["bir", 9.88, 10.06], ["o", 10.06, 10.16], ["kadar", 10.16, 10.34], ["da", 10.34, 10.48], ["eşinden,", 10.48, 10.98], ["ailesinden", 11.12, 11.72], ["kısıyor.", 11.72, 12.16], ["Çok", 12.42, 12.56], ["garip", 12.56, 12.88], ["gerçekten.", 12.88, 13.2], ["Acaba", 13.6, 13.9], ["biliyorlar", 13.9, 14.42], ["mıdır?", 14.42, 14.7], ["Eşine", 14.7, 15.34], ["yapman", 15.34, 15.72], ["gereken", 15.72, 16.12], ["harcama,", 16.12, 16.62], ["anne", 16.72, 16.98], ["babana", 16.98, 17.34], ["yapacağın", 17.34, 17.82], ["harcamadan", 17.82, 18.36], ["önce", 18.36, 18.8], ["gelir!", 18.8, 19.12], ["Bunu", 19.42, 19.6], ["biliyorlar", 19.6, 20.12], ["mı", 20.12, 20.26], ["acaba?", 20.26, 20.42], ["Bazıları", 20.7, 21.2], ["bundan", 21.2, 21.54], ["habersiz.", 21.54, 22.22], ["Eşin", 22.28, 22.7], ["sana", 22.7, 22.98], ["emanettir.", 22.98, 23.88], ["Âlimlerin", 24.04, 24.54], ["bu", 24.54, 24.74], ["konudaki", 24.74, 25.14], ["görüşlerine", 25.14, 25.7], ["baktığımızda,", 25.7, 26.44], ["“İlk", 26.45, 26.74], ["harcama", 26.74, 27.16], ["yapılacak", 27.16, 27.56], ["kişi", 27.56, 27.88], ["eştir”", 27.88, 28.7], ["diyorlar.", 28.7, 29.2], ["Zira", 29.2, 29.8], ["İslam", 29.8, 30.2], ["kaynakları", 30.2, 30.7], ["da", 30.7, 30.82], ["bunu", 30.82, 30.98], ["desteklemektedir.", 30.98, 32.06], ["Daha", 32.06, 32.36], ["sonra", 32.36, 32.62], ["çocuklar", 32.62, 33.36], ["ve", 33.36, 33.52], ["anne", 33.52, 33.88], ["baba", 33.88, 34.1], ["gelir.", 34.1, 34.38], ["Gerçekten", 34.66, 35.26], ["çok", 35.26, 35.42], ["acayip:", 35.42, 35.96], ["af", 35.98, 36.28], ["buyurun", 36.28, 36.68], ["ama", 36.68, 36.84], ["bunu", 36.84, 37.22], ["psikolojik", 37.22, 37.86], ["sorun", 37.86, 38.16], ["hâline", 38.16, 38.44], ["getirenler", 38.44, 38.94], ["var.", 38.94, 39.1]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.24,
  "m": "Sadakayı en hak eden kişi [eşindir.]"
 },
 {
  "a": 2.28,
  "b": 5.17,
  "m": "[İlk harcama] yapman gereken kişi [eşindir.]"
 },
 {
  "a": 5.2,
  "b": 7.1,
  "m": "Hakikaten [bazı kocaları] anlayamıyorum;"
 },
 {
  "a": 7.28,
  "b": 9.47,
  "m": "maşallah, dışarıya karşı [çok cömertler,]"
 },
 {
  "a": 9.48,
  "b": 12.2,
  "m": "ama bir o kadar da [eşinden, ailesinden kısıyor.]"
 },
 {
  "a": 12.4,
  "b": 13.3,
  "m": "[Çok garip] gerçekten."
 },
 {
  "a": 13.58,
  "b": 16.64,
  "m": "Acaba biliyorlar mıdır? [Eşine yapman gereken] harcama,"
 },
 {
  "a": 16.68,
  "b": 19.15,
  "m": "[anne babana] yapacağın harcamadan önce gelir!"
 },
 {
  "a": 19.4,
  "b": 20.5,
  "m": "Bunu [biliyorlar mı] acaba?"
 },
 {
  "a": 20.68,
  "b": 22.24,
  "m": "Bazıları bundan [habersiz.]"
 },
 {
  "a": 22.26,
  "b": 23.95,
  "m": "Eşin sana [emanettir.]"
 },
 {
  "a": 24.02,
  "b": 26.44,
  "m": "[Âlimlerin] bu konudaki görüşlerine baktığımızda,"
 },
 {
  "a": 26.45,
  "b": 29.19,
  "m": "“İlk harcama yapılacak kişi [eştir”] diyorlar."
 },
 {
  "a": 29.2,
  "b": 32.05,
  "m": "Zira [İslam kaynakları] da bunu desteklemektedir."
 },
 {
  "a": 32.06,
  "b": 34.45,
  "m": "Daha sonra [çocuklar ve anne baba] gelir."
 },
 {
  "a": 34.64,
  "b": 35.97,
  "m": "Gerçekten [çok acayip:]"
 },
 {
  "a": 35.98,
  "b": 39.2,
  "m": "af buyurun ama bunu [psikolojik sorun] hâline getirenler var."
 }
];

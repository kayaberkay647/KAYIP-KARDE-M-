// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Öyle", 0.0, 0.14], ["bir", 0.14, 0.42], ["zikir", 0.42, 0.82], ["var", 0.82, 0.96], ["ki,", 0.96, 1.2], ["bir", 1.26, 1.66], ["insanın", 1.66, 2.4], ["yüz", 2.4, 2.82], ["sene", 2.82, 3.24], ["boyunca", 3.24, 3.84], ["zikrettiklerinden", 3.84, 4.96], ["daha", 4.96, 5.62], ["eftal,", 5.62, 6.3], ["daha", 6.32, 6.72], ["üstün,", 6.72, 7.38], ["daha", 7.46, 7.86], ["sevaplı.", 7.86, 8.94], ["Nedir", 8.96, 9.52], ["bu", 9.52, 9.64], ["zikir", 9.64, 10.14], ["ve", 10.14, 10.36], ["bu", 10.36, 10.64], ["zikri", 10.64, 11.04], ["bu", 11.04, 11.2], ["kadar", 11.2, 11.5], ["kıymetli", 11.5, 12.12], ["yapan", 12.12, 12.4], ["nedir?", 12.4, 13.02], ["Bu", 13.06, 13.34], ["kadar", 13.34, 13.56], ["kıymetliyse", 13.56, 14.26], ["bir", 14.26, 14.46], ["zikir,", 14.46, 14.96], ["demek", 14.96, 15.38], ["ki", 15.38, 15.56], ["içerisinde", 15.56, 16.26], ["tevhid", 16.26, 17.3], ["meselesini", 17.3, 18.06], ["barındırıyor", 18.06, 19.06], ["demektir.", 19.06, 19.78], ["Üstad", 19.92, 20.16], ["Hazretleri", 20.16, 20.74], ["bu", 20.74, 21.32], ["tevhid", 21.32, 21.7], ["cümlesini", 21.7, 22.18], ["20.", 22.18, 22.38], ["mektupta", 22.62, 23.02], ["ele", 23.02, 23.46], ["almış.", 23.46, 23.82], ["“Lâ", 24.2, 24.36], ["ilâhe", 24.36, 24.76], ["illallâhu", 24.76, 25.26], ["vahdehû", 25.26, 25.72], ["lâ", 25.72, 25.9], ["şerîke", 25.9, 26.36], ["leh,", 26.36, 26.72], ["lehü'l-mülkü", 26.72, 27.34], ["ve", 27.34, 27.46], ["lehü'l-hamdü,", 27.46, 27.94], ["yuhyî", 27.94, 28.28], ["ve", 28.28, 28.36], ["yümît,", 28.36, 28.62], ["ve", 28.62, 28.72], ["hüve", 28.72, 28.94], ["hayyun", 28.94, 29.16], ["lâ", 29.16, 29.32], ["yemût,", 29.32, 30.02], ["bi-yedihi'l-hayr", 30.02, 30.76], ["ve", 30.76, 30.86], ["hüve", 30.86, 31.1], ["alâ", 31.1, 31.26], ["külli", 31.26, 31.52], ["şey'in", 31.52, 31.72], ["kadîr.”", 31.72, 31.98], ["Şimdi,", 32.0, 32.98], ["insan", 32.98, 33.76], ["hiç", 33.76, 34.26], ["dilinden", 34.26, 34.9], ["bu", 34.9, 35.3], ["cümleyi", 35.3, 35.8], ["ayırmasa,", 35.8, 36.6], ["ruhundaki", 36.6, 37.82], ["bütün", 37.82, 38.4], ["yangını", 38.4, 39.14], ["söndürecek", 39.14, 40.0], ["bir", 40.0, 40.48], ["kıymeti", 40.48, 41.2], ["vardır.", 41.2, 41.4], ["Ruhumuzda", 41.66, 42.38], ["sürekli", 42.38, 42.8], ["endişeler", 42.8, 43.3], ["var,", 43.3, 43.58], ["huzursuzluklar", 43.78, 44.66], ["var,", 44.66, 44.9], ["yangınlar", 45.1, 45.66], ["var,", 45.66, 45.92], ["var,", 46.1, 46.24], ["var.", 46.32, 46.48], ["“Lâ", 46.86, 47.12], ["ilâhe", 47.12, 47.44], ["illallâhu", 47.44, 47.94], ["vahdehû", 47.94, 48.4], ["lâ", 48.4, 48.56], ["şerîke", 48.56, 49.04], ["leh,", 49.04, 49.42], ["lehü'l-mülkü", 49.42, 50.02], ["ve", 50.02, 50.14], ["lehü'l-hamdü,", 50.14, 50.62], ["yuhyî", 50.62, 50.96], ["ve", 50.96, 51.06], ["yümît,", 51.06, 51.34], ["ve", 51.34, 51.44], ["hüve", 51.44, 51.62], ["hayyun", 51.62, 51.84], ["lâ", 51.84, 52.02], ["yemût,", 52.02, 52.7], ["bi-yedihi'l-hayr", 52.7, 53.44], ["ve", 53.44, 53.54], ["hüve", 53.54, 53.76], ["alâ", 53.76, 53.92], ["külli", 53.92, 54.18], ["şey'in", 54.18, 54.48], ["kadîr", 54.48, 54.82], ["ve", 54.82, 54.94], ["ileyhi'l-masîr.”", 54.94, 55.6]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.24,
  "m": "Öyle bir [zikir] var ki,"
 },
 {
  "a": 1.26,
  "b": 4.9,
  "m": "bir insanın [yüz sene] boyunca zikrettiklerinden"
 },
 {
  "a": 4.94,
  "b": 7.4,
  "m": "daha eftal, daha [üstün,]"
 },
 {
  "a": 7.44,
  "b": 8.9,
  "m": "daha [sevaplı.]"
 },
 {
  "a": 8.94,
  "b": 11.46,
  "m": "[Nedir] bu zikir ve bu zikri bu kadar"
 },
 {
  "a": 11.5,
  "b": 13.0,
  "m": "[kıymetli] yapan nedir?"
 },
 {
  "a": 13.04,
  "b": 14.94,
  "m": "Bu kadar kıymetliyse bir zikir,"
 },
 {
  "a": 14.95,
  "b": 17.28,
  "m": "demek ki içerisinde [tevhid]"
 },
 {
  "a": 17.3,
  "b": 19.8,
  "m": "meselesini barındırıyor demektir."
 },
 {
  "a": 19.9,
  "b": 21.68,
  "m": "[Üstad Hazretleri] bu tevhid"
 },
 {
  "a": 21.7,
  "b": 23.9,
  "m": "cümlesini 20. mektupta ele almış."
 },
 {
  "a": 24.1,
  "b": 26.68,
  "m": "“[Lâ ilâhe illallâhu] vahdehû lâ şerîke leh,"
 },
 {
  "a": 26.7,
  "b": 28.6,
  "m": "lehü'l-mülkü ve lehü'l-hamdü, yuhyî ve yümît,"
 },
 {
  "a": 28.61,
  "b": 30.0,
  "m": "ve hüve hayyun lâ yemût,"
 },
 {
  "a": 30.01,
  "b": 31.98,
  "m": "bi-yedihi'l-hayr ve hüve alâ külli şey'in kadîr.”"
 },
 {
  "a": 31.99,
  "b": 36.55,
  "m": "Şimdi, insan [hiç] dilinden bu cümleyi ayırmasa,"
 },
 {
  "a": 36.58,
  "b": 39.08,
  "m": "ruhundaki bütün [yangını]"
 },
 {
  "a": 39.12,
  "b": 41.6,
  "m": "[söndürecek] bir kıymeti vardır."
 },
 {
  "a": 41.64,
  "b": 43.6,
  "m": "Ruhumuzda sürekli [endişeler] var,"
 },
 {
  "a": 43.75,
  "b": 44.9,
  "m": "[huzursuzluklar] var,"
 },
 {
  "a": 44.95,
  "b": 46.6,
  "m": "[yangınlar] var, var, var."
 },
 {
  "a": 46.82,
  "b": 49.4,
  "m": "“[Lâ ilâhe illallâhu] vahdehû lâ şerîke leh,"
 },
 {
  "a": 49.41,
  "b": 51.32,
  "m": "lehü'l-mülkü ve lehü'l-hamdü, yuhyî ve yümît,"
 },
 {
  "a": 51.33,
  "b": 52.68,
  "m": "ve hüve hayyun lâ yemût,"
 },
 {
  "a": 52.69,
  "b": 54.8,
  "m": "bi-yedihi'l-hayr ve hüve alâ külli şey'in kadîr"
 },
 {
  "a": 54.81,
  "b": 55.7,
  "m": "ve ileyhi'l-masîr.”"
 }
];

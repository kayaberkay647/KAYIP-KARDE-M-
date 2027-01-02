// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Dünyada", 0.0, 0.54], ["insan", 0.54, 0.94], ["çok", 0.94, 2.58], ["malı", 2.58, 3.0], ["mülkü", 3.0, 3.3], ["olsa,", 3.3, 3.48], ["bütün", 3.7, 4.32], ["dünyaya", 4.32, 4.92], ["malik", 4.92, 5.38], ["olsa", 5.38, 5.52], ["insan,", 5.52, 5.82], ["yapacağı", 6.08, 7.4], ["şey,", 7.4, 7.54], ["daha", 7.54, 7.82], ["fazla", 7.82, 8.1], ["yemek", 8.1, 8.44], ["yemektir.", 8.44, 9.1], ["Çok", 9.72, 10.08], ["çok", 10.08, 10.3], ["yapacağı,", 10.3, 10.9], ["daha", 10.9, 11.0], ["güzel", 11.0, 11.32], ["elbiseler", 11.32, 11.82], ["giymektir.", 11.82, 12.58], ["Çöplüktür,", 12.96, 13.68], ["çöpe", 13.72, 14.06], ["gider.", 14.06, 14.26], ["Başka", 14.48, 15.16], ["da", 15.16, 15.26], ["gideceği", 15.26, 15.66], ["yer", 15.66, 15.8], ["yoktur.", 15.8, 16.18], ["İnsan", 17.28, 18.0], ["daha", 18.0, 18.14], ["güzel", 18.14, 18.54], ["hanelerde", 18.54, 19.54], ["oturur;", 19.54, 20.0], ["harap", 20.56, 21.28], ["olmaya", 21.28, 21.56], ["mahkûmdur", 21.56, 22.08], ["o", 22.08, 22.18], ["haneler.", 22.18, 22.64], ["Hani", 23.48, 23.78], ["Karunların", 23.78, 24.45], ["haneleri,", 24.45, 25.05], ["sarayları", 25.05, 25.65], ["nerededir?", 25.65, 26.32], ["Durmayacaktır.", 26.56, 26.61], ["İnsan", 26.56, 28.16], ["gider,", 28.16, 28.52], ["dünya", 29.05, 29.92], ["metaı", 29.92, 30.18], ["da", 30.18, 30.28], ["gider.", 30.28, 30.56], ["Rabbü'l-âlemîn,", 31.55, 32.6], ["Kur'ân-ı", 32.6, 33.98], ["Azîmüşşân'da", 33.98, 34.66], ["buyurur", 34.66, 34.98], ["ki:", 35.16, 35.3], ["“Dünyadan", 35.34, 35.86], ["nasibini", 35.86, 36.42], ["unutma.”", 36.42, 36.82], ["Dünya", 37.52, 38.2], ["imtihan", 38.2, 38.72], ["sahasıdır", 38.72, 39.32], ["insanoğlu", 39.32, 40.0], ["için.", 40.0, 40.28], ["Rabbü'l-âlemîn,", 41.05, 41.9], ["o", 41.9, 42.08], ["insanoğlunu", 42.08, 42.82], ["o", 42.82, 43.0], ["imtihan", 43.0, 43.48], ["sahasına", 43.48, 44.02], ["sokar;", 44.02, 44.44], ["ama", 44.45, 45.38], ["insan", 45.38, 45.98], ["bilir", 45.98, 46.46], ["ki", 46.46, 46.62], ["o", 46.65, 47.88], ["imtihan", 47.88, 48.44], ["sahasında", 48.44, 49.02], ["durmayacaktır.", 49.02, 49.98]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 3.5,
  "m": "Dünyada insan çok [malı mülkü] olsa,"
 },
 {
  "a": 3.66,
  "b": 5.9,
  "m": "bütün [dünyaya] malik olsa insan,"
 },
 {
  "a": 6.04,
  "b": 9.25,
  "m": "yapacağı şey, daha fazla [yemek yemektir.]"
 },
 {
  "a": 9.68,
  "b": 12.68,
  "m": "Çok çok yapacağı, daha güzel [elbiseler giymektir.]"
 },
 {
  "a": 12.92,
  "b": 14.36,
  "m": "[Çöplüktür,] çöpe gider."
 },
 {
  "a": 14.44,
  "b": 16.35,
  "m": "Başka da gideceği yer yoktur."
 },
 {
  "a": 17.24,
  "b": 20.12,
  "m": "İnsan daha güzel [hanelerde] oturur;"
 },
 {
  "a": 20.5,
  "b": 22.8,
  "m": "[harap olmaya] mahkûmdur o haneler."
 },
 {
  "a": 23.48,
  "b": 26.5,
  "m": "Hani [Karunların] haneleri, sarayları nerededir?"
 },
 {
  "a": 26.54,
  "b": 28.7,
  "m": "Durmayacaktır. [İnsan gider,]"
 },
 {
  "a": 29.05,
  "b": 30.75,
  "m": "[dünya metaı] da gider."
 },
 {
  "a": 31.55,
  "b": 35.33,
  "m": "Rabbü'l-âlemîn, Kur'ân-ı Azîmüşşân'da buyurur ki:"
 },
 {
  "a": 35.34,
  "b": 37.0,
  "m": "“Dünyadan [nasibini unutma.”]"
 },
 {
  "a": 37.52,
  "b": 40.4,
  "m": "Dünya [imtihan sahasıdır] insanoğlu için."
 },
 {
  "a": 41.05,
  "b": 44.44,
  "m": "Rabbü'l-âlemîn, o insanoğlunu o [imtihan sahasına] sokar;"
 },
 {
  "a": 44.45,
  "b": 46.64,
  "m": "ama [insan bilir ki]"
 },
 {
  "a": 46.65,
  "b": 50.1,
  "m": "o imtihan sahasında [durmayacaktır.]"
 }
];

// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Bir", 0.0, 0.32], ["Müslüman", 0.32, 0.86], ["hayatında", 0.86, 2.02], ["bereket", 2.02, 2.44], ["istiyorsa,", 2.44, 2.88], ["işinde", 3.04, 3.94], ["bereket", 3.94, 4.38], ["istiyorsa,", 4.38, 4.8], ["evinde,", 5.0, 5.82], ["çoluk", 5.82, 6.22], ["çocuğunda", 6.22, 6.6], ["huzur,", 6.6, 6.96], ["mutluluk", 6.96, 7.4], ["istiyorsa,", 7.4, 7.8], ["yaptığı", 7.8, 8.84], ["her", 8.84, 9.12], ["şeyi", 9.12, 9.36], ["insanlara", 9.36, 9.96], ["anlatmasın.", 9.96, 10.6], ["Sır", 10.62, 11.06], ["tutmasını", 11.06, 11.54], ["bilsin.", 11.54, 11.98], ["Bir", 12.12, 12.64], ["iş", 12.64, 12.86], ["yapacağınız", 12.86, 13.5], ["zaman,", 13.5, 13.84], ["o", 13.84, 14.24], ["işin", 14.24, 14.62], ["başına,", 14.62, 15.1], ["kardeşlerim,", 15.1, 15.8], ["işi", 15.8, 16.34], ["yapmadan,", 16.34, 17.02], ["bitirmeden", 17.02, 17.68], ["insanlara", 17.68, 18.36], ["bunu", 18.36, 18.5], ["ifşa", 18.5, 18.78], ["etmeyin.", 18.78, 19.28], ["Bir", 19.42, 19.66], ["ay", 19.66, 19.92], ["sonra", 19.92, 20.16], ["yapacağınız", 20.16, 20.8], ["şeyleri", 20.8, 21.16], ["anlatmayın.", 21.16, 21.74], ["Bu,", 21.88, 22.04], ["insanların", 22.04, 22.68], ["hem", 22.68, 22.88], ["hasetliğine", 22.88, 23.54], ["sebep", 23.54, 23.88], ["olur,", 23.88, 24.06], ["hem", 24.06, 24.54], ["nazarına", 24.54, 25.18], ["sebep", 25.18, 25.56], ["olur.", 25.56, 25.76], ["Sonra", 25.76, 26.24], ["senin", 26.24, 26.64], ["işinin", 26.64, 27.12], ["de", 27.12, 27.3], ["gücünün", 27.3, 27.68], ["de", 27.68, 27.82], ["alt", 27.82, 28.22], ["üst", 28.22, 28.42], ["olmasına", 28.42, 29.02], ["sebep", 29.02, 29.34], ["olabilir.", 29.34, 29.58], ["Resulullah", 29.58, 30.3], ["Efendimiz", 30.3, 30.54], ["“Yapacağınız", 30.54, 31.4], ["işleri", 31.4, 31.88], ["bitene", 31.88, 32.62], ["kadar", 32.62, 32.98], ["gizli", 32.98, 33.58], ["tutun”", 33.58, 33.9], ["buyuruyor.", 33.9, 34.3], ["Saklayın,", 34.48, 35.16], ["gizli", 35.16, 35.4], ["tutun,", 35.4, 35.74], ["işinizi", 35.76, 36.32], ["bitirin,", 36.32, 36.76], ["ondan", 36.76, 36.92], ["sonra", 36.92, 37.18], ["anlatın.", 37.18, 37.6], ["Çünkü", 37.66, 38.22], ["o", 38.22, 38.4], ["iş", 38.4, 38.56], ["anında", 38.56, 38.98], ["da", 38.98, 39.1], ["bela,", 39.12, 39.42], ["musibete", 39.42, 39.82], ["sebep", 39.82, 40.16], ["olur.", 40.16, 40.28], ["İşleri,", 40.54, 41.0], ["yani,", 41.0, 41.3], ["sürekli", 41.3, 42.08], ["reklam", 42.08, 42.44], ["ediyorsun", 42.44, 42.7], ["işini.", 42.7, 43.16], ["Bir", 43.18, 43.76], ["yerde", 43.76, 44.0], ["çalışmaya", 44.0, 44.7], ["başlıyorsun,", 44.7, 45.12], ["işçilerinde", 45.26, 45.88], ["sıkıntı", 45.88, 46.32], ["çıkıyor,", 46.32, 46.68], ["yaptıklarında", 46.8, 47.52], ["sıkıntı", 47.52, 47.98], ["çıkıyor.", 47.98, 48.32], ["Ne", 48.4, 48.72], ["bileyim,", 48.72, 49.04], ["planında,", 49.04, 49.58], ["projende", 49.72, 50.38], ["hep", 50.38, 50.52], ["sıkıntı.", 50.52, 50.96], ["Neden?", 50.96, 51.12], ["Çünkü", 51.24, 51.6], ["sen", 51.6, 51.82], ["reklam", 51.82, 52.26], ["ediyorsun", 52.26, 52.5], ["herkese.", 52.5, 52.94]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.98,
  "m": "Bir Müslüman hayatında [bereket] istiyorsa,"
 },
 {
  "a": 3.0,
  "b": 4.96,
  "m": "işinde [bereket] istiyorsa,"
 },
 {
  "a": 5.0,
  "b": 6.58,
  "m": "evinde, çoluk çocuğunda"
 },
 {
  "a": 6.59,
  "b": 7.76,
  "m": "[huzur, mutluluk] istiyorsa,"
 },
 {
  "a": 7.8,
  "b": 10.56,
  "m": "yaptığı her şeyi insanlara [anlatmasın.]"
 },
 {
  "a": 10.6,
  "b": 12.08,
  "m": "[Sır] tutmasını bilsin."
 },
 {
  "a": 12.1,
  "b": 13.8,
  "m": "Bir [iş] yapacağınız zaman,"
 },
 {
  "a": 13.82,
  "b": 15.76,
  "m": "o işin başına, kardeşlerim,"
 },
 {
  "a": 15.78,
  "b": 17.64,
  "m": "işi yapmadan, [bitirmeden]"
 },
 {
  "a": 17.66,
  "b": 19.38,
  "m": "insanlara bunu [ifşa etmeyin.]"
 },
 {
  "a": 19.4,
  "b": 21.84,
  "m": "Bir ay sonra yapacağınız şeyleri [anlatmayın.]"
 },
 {
  "a": 21.86,
  "b": 24.04,
  "m": "Bu, insanların hem [hasetliğine] sebep olur,"
 },
 {
  "a": 24.05,
  "b": 25.74,
  "m": "hem [nazarına] sebep olur."
 },
 {
  "a": 25.75,
  "b": 27.81,
  "m": "Sonra senin işinin de gücünün de"
 },
 {
  "a": 27.82,
  "b": 29.56,
  "m": "[alt üst] olmasına sebep olabilir."
 },
 {
  "a": 29.57,
  "b": 31.38,
  "m": "[Resulullah Efendimiz] “Yapacağınız"
 },
 {
  "a": 31.39,
  "b": 34.44,
  "m": "işleri bitene kadar [gizli tutun”] buyuruyor."
 },
 {
  "a": 34.46,
  "b": 35.74,
  "m": "Saklayın, [gizli] tutun,"
 },
 {
  "a": 35.75,
  "b": 37.64,
  "m": "işinizi [bitirin,] ondan sonra anlatın."
 },
 {
  "a": 37.65,
  "b": 39.09,
  "m": "Çünkü o iş anında da"
 },
 {
  "a": 39.12,
  "b": 40.52,
  "m": "[bela, musibete] sebep olur."
 },
 {
  "a": 40.53,
  "b": 43.14,
  "m": "İşleri, yani, sürekli [reklam] ediyorsun işini."
 },
 {
  "a": 43.16,
  "b": 45.22,
  "m": "Bir yerde [çalışmaya] başlıyorsun,"
 },
 {
  "a": 45.24,
  "b": 46.78,
  "m": "işçilerinde [sıkıntı] çıkıyor,"
 },
 {
  "a": 46.79,
  "b": 48.38,
  "m": "yaptıklarında [sıkıntı] çıkıyor."
 },
 {
  "a": 48.39,
  "b": 50.94,
  "m": "Ne bileyim, planında, projende hep [sıkıntı.]"
 },
 {
  "a": 50.95,
  "b": 51.22,
  "m": "Neden?"
 },
 {
  "a": 51.23,
  "b": 52.98,
  "m": "Çünkü sen [reklam] ediyorsun herkese."
 }
];

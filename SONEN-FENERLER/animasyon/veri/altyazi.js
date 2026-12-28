// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Medine'de", 0.0, 0.42], ["geldi", 0.42, 0.64], ["teyze,", 0.64, 1.28], ["“Yavrum”", 1.36, 2.32], ["dedi,", 2.32, 2.52], ["“ben”", 2.68, 3.36], ["dedi,", 3.36, 3.56], ["“işte", 3.56, 3.74], ["filanca", 3.74, 4.14], ["teyzenim”", 4.14, 4.6], ["dedi,", 4.6, 4.76], ["“iki", 4.9, 5.42], ["çocuğum,", 5.42, 5.9], ["bir", 5.9, 5.98], ["damadım", 5.98, 6.44], ["var”", 6.44, 6.62], ["dedi.", 6.62, 6.82], ["Çocuğum", 7.04, 7.44], ["birisi,", 7.44, 7.94], ["kız", 7.96, 8.14], ["olan", 8.14, 8.3], ["kardeşimiz,", 8.3, 8.92], ["cerrah,", 9.08, 10.34], ["tabii", 10.34, 10.54], ["paşa,", 10.54, 10.86], ["tıp", 10.86, 11.04], ["mezunu,", 11.04, 11.36], ["diğer", 11.42, 11.58], ["oğlanı", 11.58, 11.98], ["böyle", 11.98, 12.06], ["atom", 12.06, 12.34], ["mühendisi", 12.34, 12.72], ["gibi", 12.72, 12.88], ["bir", 12.88, 13.0], ["şey,", 13.0, 13.1], ["bir", 13.14, 13.22], ["de", 13.22, 13.32], ["damadı,", 13.32, 13.72], ["o", 13.72, 13.82], ["da", 13.82, 13.9], ["aynı", 13.9, 14.04], ["şekilde", 14.04, 14.3], ["böyle.", 14.3, 14.6], ["Dedi", 14.96, 15.36], ["ki:", 15.36, 15.48], ["“İki", 15.56, 16.2], ["çocuğum,", 16.2, 16.72], ["damadım", 16.72, 17.28], ["da", 17.28, 17.4], ["küçüklükten", 17.43, 18.1], ["beri”", 18.1, 18.38], ["dedi,", 18.38, 18.48], ["“bu", 18.54, 18.66], ["Risale-i", 18.66, 19.06], ["Nur'ları", 19.06, 19.24], ["tanıyor”", 19.24, 19.58], ["dedi.", 19.58, 19.72], ["Çocukluktan", 20.08, 20.48], ["medreseye", 20.48, 20.94], ["gitmişler,", 20.94, 21.36], ["çocukluktan.", 21.46, 22.0], ["“Damadım", 23.12, 23.52], ["da", 23.52, 23.66], ["aynı,", 23.66, 23.86], ["çocukluktan", 23.86, 24.5], ["medresede”", 24.5, 25.0], ["dedi.", 25.0, 25.2], ["“Bir", 25.2, 26.2], ["ara”", 26.2, 26.66], ["dedi,", 26.66, 26.86], ["“ya,", 26.86, 27.24], ["bu", 27.24, 27.5], ["benim", 27.5, 28.06], ["çocuklar", 28.06, 28.64], ["şu", 28.64, 28.76], ["dünyayı", 28.76, 29.24], ["bir", 29.24, 29.32], ["eline", 29.32, 29.6], ["alsın", 29.6, 29.9], ["da,", 29.9, 30.02], ["zaten", 30.07, 31.04], ["medrese", 31.04, 31.54], ["kültürleri", 31.54, 32.02], ["var,", 32.02, 32.2], ["sonra", 32.2, 32.44], ["yine", 32.44, 32.68], ["medresede", 32.68, 33.2], ["devam", 33.2, 33.46], ["ederler”", 33.46, 33.92], ["dedim,", 33.92, 34.28], ["dedi.", 34.28, 34.62], ["“Şu", 35.64, 35.94], ["an", 35.94, 36.22], ["üçü", 36.22, 36.56], ["de", 36.56, 36.68], ["ateist”", 36.68, 37.02], ["dedi.", 37.02, 37.2], ["Bu,", 37.86, 38.46], ["Risale-i", 38.46, 38.86], ["Nur'daki", 38.86, 39.04], ["yeri", 39.04, 39.28], ["söyledi.", 39.28, 39.64], ["Diyor", 39.68, 39.8], ["ki", 39.8, 39.9], ["orada:", 39.9, 40.1], ["“Çocukları", 40.1, 40.88], ["paşa", 40.88, 41.24], ["olsun", 41.24, 41.42], ["diye", 41.42, 41.74], ["hafız", 41.74, 42.82], ["mekteplerinden", 42.82, 43.52], ["alır,", 43.52, 43.96], ["frengî", 44.0, 44.56], ["Avrupa", 44.56, 44.92], ["mekteplerine", 44.92, 45.64], ["gönderir.”", 45.64, 46.08], ["“Ben", 46.28, 46.88], ["işte", 46.88, 47.1], ["bu", 47.1, 47.32], ["cümleye", 47.32, 47.86], ["muhalif", 47.86, 48.3], ["hareket", 48.3, 48.58], ["ettim,", 48.58, 48.86], ["onun", 48.86, 49.0], ["tokadını", 49.0, 49.4], ["yedim.”", 49.4, 49.66], ["“Üçü", 50.16, 50.76], ["de", 50.76, 50.86], ["şimdi", 50.86, 51.04], ["ateist”", 51.04, 51.5], ["dedi.", 51.5, 51.72], ["Üçü", 53.06, 53.66], ["de.", 53.66, 53.8]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.3,
  "m": "Medine'de [geldi teyze,]"
 },
 {
  "a": 1.34,
  "b": 2.62,
  "m": "[“Yavrum”] dedi,"
 },
 {
  "a": 2.66,
  "b": 4.86,
  "m": "“ben” dedi, “işte [filanca teyzenim”] dedi,"
 },
 {
  "a": 4.88,
  "b": 7.0,
  "m": "“iki çocuğum, [bir damadım] var” dedi."
 },
 {
  "a": 7.02,
  "b": 8.96,
  "m": "Çocuğum birisi, [kız olan] kardeşimiz,"
 },
 {
  "a": 9.04,
  "b": 11.36,
  "m": "cerrah, tabii [paşa, tıp mezunu,]"
 },
 {
  "a": 11.4,
  "b": 13.1,
  "m": "diğer oğlanı böyle [atom mühendisi] gibi bir şey,"
 },
 {
  "a": 13.12,
  "b": 14.8,
  "m": "bir de damadı, [o da aynı şekilde] böyle."
 },
 {
  "a": 14.94,
  "b": 17.36,
  "m": "Dedi ki: “İki çocuğum, [damadım da]"
 },
 {
  "a": 17.43,
  "b": 18.5,
  "m": "[küçüklükten beri]” dedi,"
 },
 {
  "a": 18.52,
  "b": 20.0,
  "m": "“bu [Risale-i Nur'ları] tanıyor” dedi."
 },
 {
  "a": 20.06,
  "b": 22.0,
  "m": "Çocukluktan [medreseye gitmişler,] çocukluktan."
 },
 {
  "a": 23.1,
  "b": 25.18,
  "m": "“Damadım da aynı, [çocukluktan medresede]” dedi."
 },
 {
  "a": 25.2,
  "b": 28.6,
  "m": "“Bir ara” dedi, “ya, [bu benim çocuklar]"
 },
 {
  "a": 28.62,
  "b": 30.0,
  "m": "[şu dünyayı] bir eline alsın da,"
 },
 {
  "a": 30.07,
  "b": 32.18,
  "m": "zaten [medrese kültürleri] var,"
 },
 {
  "a": 32.2,
  "b": 34.62,
  "m": "sonra yine [medresede devam ederler]” dedim, dedi."
 },
 {
  "a": 35.6,
  "b": 37.5,
  "m": "“Şu an [üçü de ateist]” dedi."
 },
 {
  "a": 37.84,
  "b": 39.64,
  "m": "Bu, [Risale-i Nur'daki] yeri söyledi."
 },
 {
  "a": 39.66,
  "b": 41.72,
  "m": "Diyor ki orada: “Çocukları [paşa olsun] diye"
 },
 {
  "a": 41.74,
  "b": 43.98,
  "m": "[hafız mekteplerinden] alır,"
 },
 {
  "a": 44.0,
  "b": 46.2,
  "m": "frengî [Avrupa mekteplerine] gönderir.”"
 },
 {
  "a": 46.26,
  "b": 48.82,
  "m": "“Ben işte bu cümleye [muhalif hareket ettim,]"
 },
 {
  "a": 48.84,
  "b": 49.9,
  "m": "onun [tokadını yedim.]”"
 },
 {
  "a": 50.14,
  "b": 51.9,
  "m": "“Üçü de [şimdi ateist]” dedi."
 },
 {
  "a": 53.02,
  "b": 53.9,
  "m": "[Üçü de.]"
 }
];

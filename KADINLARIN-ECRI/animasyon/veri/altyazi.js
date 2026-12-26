// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Bir", 0.0, 0.06], ["kadın,", 0.06, 0.38], ["Peygamber", 0.38, 1.02], ["Efendimiz", 1.02, 1.28], ["Aleyhissalatü", 1.28, 1.82], ["Vesselam’a", 1.82, 2.24], ["sordu,", 2.24, 2.56], ["dedi", 2.64, 2.78], ["ki:", 2.78, 2.98], ["“Ya", 3.02, 3.14], ["Resulallah,", 3.14, 3.58], ["kadınlar", 3.58, 4.32], ["evlerinde", 4.32, 4.96], ["oturur,", 4.96, 5.44], ["elbiselerinizi", 5.5, 6.3], ["dikerler,", 6.3, 6.88], ["yemeklerinizi", 7.04, 7.74], ["pişirirler,", 7.74, 8.32], ["çocuklarınıza", 8.56, 9.32], ["bakarlar,", 9.32, 9.88], ["onları", 9.98, 10.36], ["emzirirler,", 10.36, 11.08], ["karınlarında", 11.3, 11.9], ["taşırlar,", 11.9, 12.52], ["sırtlarında", 12.66, 13.3], ["taşırlar,", 13.3, 13.9], ["doyururlar,", 14.04, 14.78], ["yetiştirir,", 14.8, 15.42], ["büyütürler.", 15.42, 15.9], ["Erkekler", 16.16, 16.64], ["ise", 16.64, 16.88], ["seninle", 16.88, 17.4], ["cuma", 17.4, 17.58], ["namazına", 17.58, 18.1], ["gelirler,", 18.1, 18.48], ["cemaatle", 18.74, 19.2], ["namazlara", 19.2, 19.74], ["gelirler,", 19.74, 20.16], ["seninle", 20.38, 20.76], ["beraber", 20.76, 21.08], ["cihatlara", 21.08, 21.76], ["gelirler,", 21.76, 22.22], ["bizim", 22.56, 22.72], ["yapamadığımız", 22.72, 23.4], ["amelleri", 23.4, 24.04], ["yaparak", 24.04, 24.36], ["bundan", 24.36, 24.88], ["sevaplar", 24.88, 25.4], ["kazanırlar.", 25.4, 26.0], ["Kadınların", 26.16, 26.72], ["bu", 26.72, 27.0], ["ecirlerden", 27.0, 27.84], ["hissesi", 27.84, 28.58], ["var", 28.58, 28.72], ["mı?”", 28.72, 28.86], ["Resulullah", 28.86, 29.46], ["Aleyhisselatü", 29.46, 29.88], ["Vesselam", 29.88, 30.26], ["da", 30.26, 30.32], ["ona", 30.32, 30.46], ["diyor", 30.46, 30.68], ["ki:", 30.68, 30.92], ["“Beyi", 30.92, 31.42], ["evinden", 31.42, 32.06], ["çıkınca", 32.06, 32.86], ["evini", 32.86, 33.22], ["güzelce", 33.22, 33.78], ["idare", 33.78, 34.26], ["eden", 34.26, 34.46], ["kadına", 34.46, 34.96], ["eşinin", 34.96, 35.64], ["işlediği", 35.64, 36.52], ["her", 36.52, 36.9], ["hayrın", 36.9, 37.54], ["misliyle", 37.54, 38.36], ["sevabı", 38.36, 38.9], ["verilir.”", 38.9, 39.38], ["Yani", 39.44, 39.72], ["mesela", 39.72, 40.04], ["sen", 40.04, 40.4], ["cuma", 40.4, 40.72], ["kıldığında", 40.72, 41.34], ["eşine", 41.72, 42.28], ["de", 42.28, 42.44], ["“cuma", 42.44, 42.7], ["kıldı”", 42.7, 43.18], ["diye", 43.18, 43.42], ["amel", 43.42, 43.9], ["defterine", 43.9, 44.42], ["sevabı", 44.42, 44.92], ["yazılıyor.", 44.92, 45.38], ["Sen", 45.52, 45.76], ["Allah", 45.76, 46.12], ["için", 46.12, 46.44], ["bir", 46.44, 46.64], ["sadaka", 46.64, 47.0], ["verdin,", 47.0, 47.52], ["infak", 47.54, 48.06], ["verdin,", 48.06, 48.58], ["Allah", 48.6, 48.9], ["yolunda", 48.9, 49.54], ["bir", 49.54, 49.84], ["yoksula", 49.84, 50.38], ["yardım", 50.38, 50.66], ["ettin.", 50.66, 51.18], ["Eşinin", 51.2, 51.56], ["de", 51.56, 51.78], ["defterine", 51.78, 52.48], ["“yoksula", 52.48, 52.92], ["yardım", 52.92, 53.2], ["etti”", 53.2, 53.5], ["diye", 53.5, 53.74], ["yazılıyor.", 53.74, 54.24], ["Sen", 54.24, 54.58], ["gittin,", 54.58, 55.16], ["canınla", 55.16, 55.68], ["kanınla", 55.68, 56.18], ["cihat", 56.18, 56.44], ["ettin,", 56.44, 56.86], ["hatta", 56.86, 57.24], ["belki", 57.24, 57.4], ["şehit", 57.4, 57.88], ["oldun;", 57.88, 58.22], ["eşinin", 58.22, 58.72], ["de", 58.72, 58.98], ["defterine", 58.98, 59.6], ["aynı", 59.6, 60.0], ["ameller", 60.0, 60.52], ["yazılıyor.", 60.52, 61.16], ["Eğer", 61.36, 61.58], ["salihaysa,", 61.58, 62.62], ["eğer", 62.62, 63.02], ["isyankâr", 63.02, 63.76], ["değilse.", 63.76, 64.28], ["Bu", 64.36, 64.54], ["o", 64.54, 64.68], ["kadar", 64.68, 64.86], ["güzel", 64.86, 65.2], ["bir", 65.2, 65.42], ["hadis", 65.42, 65.74], ["ki", 65.74, 65.88], ["insanları,", 65.88, 66.8], ["eşleri", 66.8, 67.34], ["Allah", 67.34, 67.82], ["yolunda", 67.82, 68.46], ["birbiriyle", 68.46, 69.18], ["hayır", 69.18, 69.56], ["yarışına", 69.56, 70.16], ["girmeye", 70.16, 70.62], ["sevk", 70.62, 71.14], ["eder,", 71.14, 71.24], ["teşvik", 71.38, 71.72], ["eder.", 71.72, 71.9], ["O", 72.14, 72.3], ["yüzden", 72.3, 72.46], ["Üstad", 72.46, 72.74], ["diyor", 72.74, 73.02], ["ya:", 73.02, 73.2], ["“Ne", 73.2, 73.38], ["mutlu", 73.38, 73.78], ["o", 73.78, 73.88], ["kocaya", 73.88, 74.28], ["ki", 74.28, 74.48], ["hanımının", 74.48, 75.06], ["dindarlığına", 75.06, 76.0], ["bakar,", 76.0, 76.48], ["‘Bu", 76.54, 76.72], ["eşimi", 76.72, 77.04], ["ebedî", 77.04, 77.44], ["hayatta", 77.44, 77.82], ["kaybetmeyeyim’", 77.82, 78.76], ["der,", 78.76, 78.98], ["salih", 79.14, 79.78], ["olmaya", 79.78, 80.14], ["çalışır.", 80.14, 80.7], ["Ne", 80.7, 80.94], ["mutlu", 80.94, 81.4], ["o", 81.4, 81.5], ["kadına", 81.5, 81.92], ["ki", 81.92, 82.12], ["kocasının", 82.12, 82.84], ["dindarlığına", 82.84, 83.58], ["bakar,", 83.58, 83.92], ["ibadetlerine", 83.94, 84.66], ["bakar.", 84.66, 85.1], ["‘Ben", 85.16, 85.36], ["de", 85.36, 85.54], ["bu", 85.54, 85.68], ["ibadetleri", 85.68, 86.3], ["yapmazsam", 86.3, 86.96], ["o", 86.96, 87.22], ["cennete", 87.22, 87.6], ["giderken", 87.6, 88.0], ["ben", 88.0, 88.2], ["cehenneme", 88.2, 88.68], ["giderim.", 88.68, 89.08], ["Ebedî", 89.08, 89.48], ["hayatta", 89.48, 89.92], ["da", 89.92, 90.04], ["o", 90.04, 90.12], ["benim", 90.12, 90.36], ["eşim", 90.36, 90.74], ["olsun,", 90.74, 90.96], ["cennette", 91.14, 91.6], ["de", 91.6, 91.76], ["beraber", 91.76, 92.04], ["olalım’", 92.04, 92.56], ["der.", 92.56, 92.78], ["Birbirlerini", 93.04, 93.72], ["taklit", 93.72, 94.02], ["eder.”", 94.02, 94.2], ["Karşımıza", 94.46, 95.06], ["iki", 95.06, 95.22], ["tane", 95.22, 95.42], ["örnek", 95.42, 95.84], ["çıkıyor.", 95.84, 96.24], ["Evlendiği", 96.36, 96.94], ["zaman", 96.94, 97.16], ["birbirinin", 97.16, 97.84], ["ibadetini", 97.84, 98.6], ["arttıran", 98.6, 99.16], ["eş", 99.16, 99.32], ["modeli,", 99.32, 99.84], ["birbirini", 99.84, 100.34], ["daha", 100.34, 100.54], ["iyi", 100.54, 100.88], ["bir", 100.88, 101.04], ["kul", 101.04, 101.3], ["hâline", 101.3, 101.7], ["getiren", 101.7, 102.06], ["eş", 102.06, 102.32], ["modeli.", 102.32, 102.8], ["Bir", 102.8, 102.92], ["de", 102.92, 103.04], ["birbirini", 103.04, 103.7], ["cehenneme", 103.7, 104.52], ["itmeye", 104.52, 105.0], ["çalışan,", 105.0, 105.58], ["cehennemlerine", 105.64, 106.3], ["odun", 106.3, 106.84], ["taşıyan,", 106.84, 107.28], ["birbirlerinin", 107.36, 108.0], ["ibadetlerini", 108.0, 108.96], ["zayıflattıran,", 108.96, 109.68], ["birbirini", 109.74, 110.08], ["dünyaya", 110.08, 110.56], ["sevk", 110.56, 110.9], ["ettiren", 110.9, 111.24], ["eş", 111.24, 111.64], ["modeli.", 111.64, 112.18], ["Bir", 112.2, 112.4], ["de", 112.4, 112.5], ["arada", 112.5, 112.72], ["kalanlar", 112.72, 113.24], ["var.", 113.24, 113.46], ["Müslüman", 113.62, 114.16], ["olduğu", 114.16, 114.38], ["hâlde", 114.38, 114.98], ["evlenmeden", 114.98, 115.72], ["önce", 115.72, 116.12], ["Allah", 116.12, 116.58], ["yolunda", 116.58, 117.08], ["koştururken", 117.08, 117.78], ["evlendikten", 117.78, 118.64], ["sonra", 118.64, 118.94], ["dünyaya", 118.94, 119.6], ["dalanlar.", 119.6, 120.12], ["Rabbim", 120.3, 120.82], ["gafletin", 120.82, 121.46], ["her", 121.46, 121.6], ["türlüsünden", 121.6, 122.16], ["bizleri", 122.16, 122.54], ["korusun.", 122.54, 123.0]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.98,
  "m": "Bir kadın, [Peygamber Efendimiz] Aleyhissalatü Vesselam’a sordu, dedi ki:"
 },
 {
  "a": 3.02,
  "b": 5.46,
  "m": "“Ya Resulallah, kadınlar [evlerinde] oturur,"
 },
 {
  "a": 5.5,
  "b": 8.4,
  "m": "[elbiselerinizi] dikerler, [yemeklerinizi] pişirirler,"
 },
 {
  "a": 8.56,
  "b": 11.1,
  "m": "[çocuklarınıza] bakarlar, onları emzirirler,"
 },
 {
  "a": 11.3,
  "b": 13.9,
  "m": "[karınlarında] taşırlar, [sırtlarında] taşırlar,"
 },
 {
  "a": 14.04,
  "b": 16.1,
  "m": "doyururlar, yetiştirir, [büyütürler.]"
 },
 {
  "a": 16.16,
  "b": 18.6,
  "m": "Erkekler ise seninle [cuma namazına] gelirler,"
 },
 {
  "a": 18.74,
  "b": 20.25,
  "m": "[cemaatle] namazlara gelirler,"
 },
 {
  "a": 20.38,
  "b": 22.4,
  "m": "seninle beraber [cihatlara] gelirler,"
 },
 {
  "a": 22.56,
  "b": 26.0,
  "m": "bizim yapamadığımız amelleri yaparak bundan [sevaplar] kazanırlar."
 },
 {
  "a": 26.16,
  "b": 28.84,
  "m": "Kadınların bu ecirlerden [hissesi var mı?”]"
 },
 {
  "a": 28.86,
  "b": 30.9,
  "m": "[Resulullah] Aleyhisselatü Vesselam da ona diyor ki:"
 },
 {
  "a": 30.92,
  "b": 34.7,
  "m": "“Beyi evinden çıkınca [evini güzelce idare eden] kadına"
 },
 {
  "a": 34.96,
  "b": 39.3,
  "m": "eşinin işlediği [her hayrın] misliyle [sevabı verilir.”]"
 },
 {
  "a": 39.44,
  "b": 41.3,
  "m": "Yani mesela sen [cuma] kıldığında"
 },
 {
  "a": 41.72,
  "b": 45.4,
  "m": "eşine de “cuma kıldı” diye amel defterine [sevabı yazılıyor.]"
 },
 {
  "a": 45.52,
  "b": 48.4,
  "m": "Sen Allah için bir [sadaka] verdin, infak verdin,"
 },
 {
  "a": 48.6,
  "b": 51.15,
  "m": "Allah yolunda bir [yoksula] yardım ettin."
 },
 {
  "a": 51.2,
  "b": 54.15,
  "m": "Eşinin de defterine [“yoksula yardım etti”] diye yazılıyor."
 },
 {
  "a": 54.24,
  "b": 56.8,
  "m": "Sen gittin, canınla kanınla [cihat] ettin,"
 },
 {
  "a": 56.86,
  "b": 58.2,
  "m": "hatta belki [şehit] oldun;"
 },
 {
  "a": 58.22,
  "b": 61.1,
  "m": "eşinin de defterine [aynı ameller] yazılıyor."
 },
 {
  "a": 61.36,
  "b": 64.2,
  "m": "Eğer [salihaysa,] eğer isyankâr değilse."
 },
 {
  "a": 64.36,
  "b": 67.3,
  "m": "Bu o kadar güzel bir hadis ki insanları, [eşleri]"
 },
 {
  "a": 67.34,
  "b": 70.6,
  "m": "Allah yolunda birbiriyle [hayır yarışına] girmeye"
 },
 {
  "a": 70.62,
  "b": 72.1,
  "m": "sevk eder, teşvik eder."
 },
 {
  "a": 72.14,
  "b": 74.4,
  "m": "O yüzden Üstad diyor ya: “[Ne mutlu o kocaya] ki"
 },
 {
  "a": 74.48,
  "b": 76.5,
  "m": "hanımının [dindarlığına] bakar,"
 },
 {
  "a": 76.54,
  "b": 78.95,
  "m": "‘Bu eşimi [ebedî hayatta] kaybetmeyeyim’ der,"
 },
 {
  "a": 79.14,
  "b": 80.65,
  "m": "[salih] olmaya çalışır."
 },
 {
  "a": 80.7,
  "b": 83.9,
  "m": "[Ne mutlu o kadına] ki kocasının dindarlığına bakar,"
 },
 {
  "a": 83.94,
  "b": 85.1,
  "m": "ibadetlerine bakar."
 },
 {
  "a": 85.16,
  "b": 87.98,
  "m": "‘Ben de bu ibadetleri yapmazsam o [cennete] giderken"
 },
 {
  "a": 88.0,
  "b": 89.05,
  "m": "ben [cehenneme] giderim."
 },
 {
  "a": 89.08,
  "b": 91.1,
  "m": "Ebedî hayatta da o [benim eşim] olsun,"
 },
 {
  "a": 91.14,
  "b": 92.95,
  "m": "cennette de [beraber] olalım’ der."
 },
 {
  "a": 93.04,
  "b": 94.4,
  "m": "Birbirlerini taklit eder.”"
 },
 {
  "a": 94.46,
  "b": 96.3,
  "m": "Karşımıza [iki tane örnek] çıkıyor."
 },
 {
  "a": 96.36,
  "b": 99.8,
  "m": "Evlendiği zaman birbirinin [ibadetini arttıran] eş modeli,"
 },
 {
  "a": 99.84,
  "b": 102.75,
  "m": "birbirini daha [iyi bir kul] hâline getiren eş modeli."
 },
 {
  "a": 102.8,
  "b": 105.6,
  "m": "Bir de birbirini [cehenneme] itmeye çalışan,"
 },
 {
  "a": 105.64,
  "b": 107.3,
  "m": "cehennemlerine [odun taşıyan,]"
 },
 {
  "a": 107.36,
  "b": 109.7,
  "m": "birbirlerinin ibadetlerini [zayıflattıran,]"
 },
 {
  "a": 109.74,
  "b": 112.1,
  "m": "birbirini [dünyaya] sevk ettiren eş modeli."
 },
 {
  "a": 112.2,
  "b": 113.6,
  "m": "Bir de [arada kalanlar] var."
 },
 {
  "a": 113.62,
  "b": 117.7,
  "m": "Müslüman olduğu hâlde evlenmeden önce [Allah yolunda] koştururken"
 },
 {
  "a": 117.78,
  "b": 120.0,
  "m": "evlendikten sonra [dünyaya dalanlar.]"
 },
 {
  "a": 120.3,
  "b": 123.1,
  "m": "Rabbim [gafletin] her türlüsünden bizleri korusun."
 }
];

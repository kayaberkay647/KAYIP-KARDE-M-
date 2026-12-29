// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Hz.", 0.0, 0.52], ["İbrahim:", 0.52, 0.96], ["“Allah’ım", 1.1, 1.62], ["bana", 1.62, 1.94], ["bir", 1.94, 2.22], ["erkek", 2.22, 2.66], ["çocuk", 2.66, 2.9], ["verirsen,", 2.9, 3.56], ["onu", 3.56, 3.86], ["sana", 3.86, 4.16], ["kurban", 4.16, 4.68], ["edeceğim.”", 4.68, 5.08], ["Hz.", 5.16, 5.46], ["İsmail", 5.46, 5.7], ["doğdu", 5.7, 5.94], ["mu?", 5.94, 6.08], ["Yedi", 6.08, 6.56], ["yıl", 6.56, 6.9], ["geçti,", 6.9, 7.44], ["verdiği", 7.46, 7.98], ["sözü", 7.98, 8.32], ["unuttu.", 8.32, 8.7], ["Ve", 8.78, 9.02], ["bir", 9.02, 9.18], ["gün", 9.18, 9.38], ["rüyasında", 9.38, 9.82], ["Cenâb-ı", 9.82, 10.54], ["Hak", 10.54, 10.68], ["şöyle", 10.69, 10.94], ["söylüyor", 10.94, 11.42], ["melekler", 11.42, 11.8], ["vasıtasıyla:", 11.8, 12.2], ["“Ey", 12.3, 12.5], ["İbrahim,", 12.5, 13.1], ["verdiğin", 13.1, 13.92], ["sözü", 13.92, 14.3], ["yerine", 14.3, 14.62], ["getir.”", 14.62, 14.82], ["Üç", 15.06, 15.3], ["gün", 15.3, 15.56], ["peş", 15.56, 15.84], ["peşe", 15.84, 16.0], ["görüyor", 16.0, 16.32], ["bu", 16.32, 16.4], ["rüyayı", 16.4, 16.64], ["ve", 16.64, 16.88], ["bunun", 16.88, 17.16], ["rüya", 17.16, 17.52], ["olmadığını,", 17.52, 18.0], ["vahiy", 18.12, 18.4], ["olduğunu", 18.4, 18.68], ["anlıyor.", 18.68, 19.26], ["Yedi", 19.32, 19.64], ["yaşındaki", 19.64, 20.22], ["İsmail’in", 20.22, 21.04], ["elinden", 21.04, 21.46], ["tutuyor,", 21.46, 21.98], ["bayramlıkları", 22.1, 22.92], ["giydiriyor.", 22.92, 23.4], ["“Ey", 23.5, 23.78], ["İsmail,", 23.78, 24.32], ["seni", 24.32, 24.8], ["gezmeye", 24.8, 25.32], ["götüreyim", 25.32, 25.86], ["mi?”", 25.86, 25.98], ["“Olur", 25.99, 26.46], ["baba”", 26.46, 26.58], ["diyor.", 26.58, 26.88], ["Elinden", 27.0, 27.52], ["tutuyor,", 27.52, 27.98], ["tam", 27.98, 28.16], ["giderlerken", 28.16, 28.82], ["Hacer", 28.82, 29.22], ["annemiz", 29.22, 29.6], ["şüpheleniyor.", 29.6, 30.08], ["Peşlerine", 30.18, 30.62], ["takılıyor.", 30.62, 31.02], ["Şeytan,", 31.16, 31.7], ["Hacer", 31.7, 32.0], ["annemize", 32.0, 32.38], ["musallat", 32.38, 32.9], ["oluyor.", 32.9, 33.02], ["Kulağına", 33.08, 33.38], ["diyor", 33.38, 33.54], ["ki:", 33.54, 33.72], ["“Ey", 33.72, 33.98], ["Hacer,", 33.98, 34.42], ["senin", 34.42, 34.86], ["kocan", 34.86, 35.4], ["İbrahim,", 35.4, 35.8], ["biricik", 35.8, 36.52], ["oğlun", 36.52, 36.86], ["İsmail’i", 36.86, 37.58], ["kesmeye", 37.58, 38.04], ["götürüyor.”", 38.04, 38.46], ["Biz", 38.6, 38.76], ["olsak", 38.76, 39.14], ["ne", 39.14, 39.24], ["yaparız?", 39.24, 39.66], ["Çocuğu", 39.68, 40.04], ["elinden", 40.04, 40.28], ["alırız,", 40.28, 40.64], ["değil", 40.64, 40.76], ["mi?", 40.76, 40.82], ["Yerden", 40.98, 41.36], ["bir", 41.36, 41.58], ["taş", 41.58, 41.78], ["alıp", 41.78, 42.06], ["şeytana", 42.06, 42.54], ["atıyor.", 42.54, 42.8], ["“Git,", 42.9, 43.06], ["ey", 43.06, 43.28], ["lanet", 43.28, 43.7], ["şeytan!", 43.7, 44.04], ["Benim", 44.12, 44.36], ["kocam", 44.36, 44.78], ["peygamberdir.", 44.78, 45.52], ["Allah’ın", 45.6, 46.16], ["emri", 46.16, 46.38], ["olmadan", 46.38, 46.74], ["hareket", 46.74, 47.08], ["etmez.”", 47.08, 47.42], ["Bu", 47.42, 47.84], ["sefer", 47.84, 48.18], ["şeytan", 48.18, 48.56], ["kime", 48.56, 48.8], ["gidiyor?", 48.8, 49.08], ["Hz.", 49.24, 49.72], ["İsmail’e", 49.72, 50.34], ["gidiyor.", 50.34, 50.64], ["Hz.", 50.64, 50.98], ["İsmail", 51.1, 51.44], ["ne", 51.44, 51.58], ["diyor?", 51.58, 51.76], ["“Benim", 51.9, 52.24], ["babam", 52.24, 52.7], ["peygamberdir.”", 52.7, 53.46], ["Yerden", 53.56, 53.9], ["bir", 53.9, 54.14], ["taş", 54.14, 54.34], ["alıp", 54.34, 54.58], ["atıyor,", 54.58, 54.96], ["şeytanın", 55.06, 55.78], ["gözüne", 55.78, 56.16], ["geliyor,", 56.16, 56.42], ["bir", 56.58, 56.7], ["tanesi", 56.7, 57.04], ["kör", 57.04, 57.21], ["oluyor.", 57.21, 57.54], ["Bu", 57.66, 57.76], ["sefer", 57.76, 58.08], ["şeytan", 58.08, 58.6], ["Hz.", 58.6, 58.86], ["İbrahim’e", 58.98, 59.4], ["gidiyor.", 59.4, 59.64], ["“Ey", 59.72, 59.82], ["İbrahim,", 59.82, 60.3], ["biricik", 60.36, 60.88], ["oğlun", 60.88, 61.28], ["yıllar", 61.28, 61.72], ["sonra", 61.72, 61.9], ["geldi,", 61.9, 62.3], ["onu", 62.48, 62.68], ["kurban", 62.68, 63.12], ["mı", 63.12, 63.24], ["edeceksin", 63.24, 63.62], ["bir", 63.62, 63.88], ["rüya", 63.88, 64.2], ["için?”", 64.2, 64.4], ["deyince,", 64.4, 64.76], ["o", 64.88, 65.28], ["da", 65.28, 65.42], ["yerden", 65.42, 65.74], ["bir", 65.74, 65.84], ["taş", 65.84, 66.02], ["alıp", 66.02, 66.24], ["ona", 66.24, 66.36], ["atıyor.", 66.36, 66.64], ["Bu", 66.78, 67.02], ["sefer", 67.02, 67.34], ["Hz.", 67.34, 67.54], ["İbrahim’in", 67.66, 68.2], ["elleri", 68.2, 68.64], ["titriyor,", 68.64, 69.0], ["ağlamaya", 69.02, 69.38], ["başlıyor.", 69.38, 69.72], ["Hz.", 69.84, 70.0], ["İsmail", 70.12, 70.46], ["ne", 70.46, 70.58], ["diyor", 70.58, 70.74], ["biliyor", 70.74, 70.86], ["musunuz?", 70.86, 71.26], ["“Ey", 71.32, 71.5], ["baba,", 71.5, 71.7], ["Allah’ın", 71.9, 72.46], ["emrini", 72.46, 72.78], ["yerine", 72.78, 73.08], ["getir,", 73.08, 73.34], ["beni", 73.52, 73.92], ["teslim", 73.92, 74.3], ["olanlardan", 74.3, 74.74], ["bulacaksın.”", 74.74, 75.18], ["Gözyaşları", 75.18, 76.4], ["Hz.", 76.4, 76.53], ["İsmail’in", 76.53, 77.06], ["yüzüne", 77.06, 77.3], ["damlayınca:", 77.3, 77.78], ["“Baba", 77.78, 78.4], ["ne", 78.4, 78.98], ["olursun,", 78.98, 79.42], ["Allah’ın", 79.42, 79.82], ["emrini", 79.82, 80.08], ["yerine", 80.08, 80.4], ["getir.", 80.4, 80.6], ["Ne", 80.6, 81.08], ["olur", 81.08, 81.32], ["elin", 81.32, 81.54], ["titremesin,", 81.54, 82.08], ["beni", 82.08, 82.3], ["kes", 82.3, 82.6], ["baba.", 82.6, 82.92], ["Madem", 82.92, 83.68], ["göz", 83.68, 84.22], ["göze", 84.22, 84.44], ["gelemeyeceğiz,", 84.44, 84.98], ["bari", 84.98, 85.62], ["benim", 85.62, 85.86], ["gözlerimi", 85.86, 86.44], ["bağla", 86.44, 86.74], ["ki", 86.74, 86.94], ["gözlerin", 86.94, 87.8], ["gözlerime", 87.8, 88.44], ["değmesin", 88.44, 89.02], ["baba.", 89.02, 89.18], ["Vallahi", 89.19, 89.86], ["beni", 89.86, 90.16], ["kurban", 90.16, 90.58], ["et", 90.58, 90.76], ["Allah", 90.76, 90.92], ["için.”", 90.92, 91.22], ["Ve", 91.22, 91.9], ["Hz.", 91.9, 92.38], ["İbrahim,", 92.38, 92.66], ["Hz.", 92.66, 93.34], ["İsmail’in", 93.34, 93.78], ["gözlerini", 93.78, 94.22], ["bağlayacak.", 94.22, 94.72], ["Kocaman", 94.72, 95.24], ["bir", 95.24, 95.44], ["bıçak,", 95.44, 95.74], ["elleri", 95.74, 96.32], ["titriyor", 96.32, 96.66], ["ama", 96.66, 96.84], ["“Bismillâhi", 97.6, 97.92], ["Allâhu", 97.92, 98.12], ["ekber”", 98.12, 98.28], ["diyecek.", 98.28, 98.96], ["Boğazından", 98.96, 99.42], ["çekecek", 99.42, 99.94], ["ama", 99.94, 100.14], ["bıçak", 100.14, 100.56], ["sanki", 100.56, 100.84], ["bir", 100.84, 101.02], ["mermerin", 101.02, 101.48], ["üzerinden", 101.48, 101.82], ["kayıyor.", 101.82, 102.18], ["Hz.", 102.18, 102.68], ["İbrahim", 102.68, 102.86], ["diyecek:", 102.86, 103.12], ["“Acaba", 103.12, 103.32], ["şeytan", 103.32, 103.74], ["bana", 103.74, 103.88], ["musallat", 103.88, 104.32], ["mı", 104.32, 104.4], ["oldu?", 104.4, 104.54], ["Acaba", 104.55, 105.18], ["tereddüt", 105.18, 105.68], ["mü", 105.68, 105.76], ["ettim?”", 105.76, 105.98], ["diyecek.", 105.98, 106.22], ["Yandaki", 106.26, 106.64], ["taşa", 106.64, 107.04], ["vurunca", 107.04, 107.36], ["taş", 107.36, 107.54], ["ikiye", 107.54, 107.8], ["bölünecek.", 107.8, 108.16], ["Bir", 108.24, 108.44], ["daha", 108.44, 108.66], ["bismillâh…", 108.66, 109.5], ["yine", 109.5, 110.16], ["yok.", 110.16, 110.4], ["Tam", 110.52, 110.82], ["üçüncüyü", 110.82, 111.62], ["kesecekken", 111.62, 112.3], ["Cebrail", 112.3, 113.06], ["aleyhisselam", 113.06, 113.58], ["yetmiş", 113.58, 113.88], ["bin", 113.88, 114.22], ["melekle", 114.22, 114.64], ["geliyor,", 114.64, 114.88], ["elinde", 114.88, 115.3], ["kurbanla:", 115.3, 115.8], ["“Ey", 115.92, 116.44], ["İbrahim,", 116.44, 117.02], ["müjdeler", 117.02, 117.52], ["olsun!", 117.52, 117.8], ["Allah,", 118.02, 118.62], ["İsmail’in", 118.62, 119.84], ["yerine", 119.84, 120.18], ["kurban", 120.18, 120.52], ["etmen", 120.52, 120.86], ["için", 120.86, 121.02], ["bu", 121.03, 121.3], ["koçu", 121.3, 121.6], ["gönderdi”", 121.6, 121.96], ["diyecek.", 121.96, 122.3], ["Ve", 122.38, 122.52], ["Hz.", 122.52, 122.98], ["İbrahim,", 122.98, 123.36], ["Hz.", 123.52, 124.2], ["İsmail", 124.2, 124.7], ["ve", 124.7, 125.02], ["Hacer", 125.02, 125.34], ["annemiz", 125.34, 125.8], ["güçlü", 125.8, 126.52], ["bir", 126.52, 126.7], ["imtihandan", 126.7, 127.24], ["geçecekler.", 127.24, 127.9]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.05,
  "m": "[Hz. İbrahim:]"
 },
 {
  "a": 1.06,
  "b": 3.4,
  "m": "“Allah’ım bana bir [erkek çocuk] verirsen,"
 },
 {
  "a": 3.41,
  "b": 5.1,
  "m": "onu sana [kurban] edeceğim.”"
 },
 {
  "a": 5.12,
  "b": 7.4,
  "m": "Hz. İsmail doğdu mu? [Yedi yıl] geçti,"
 },
 {
  "a": 7.42,
  "b": 8.7,
  "m": "verdiği sözü [unuttu.]"
 },
 {
  "a": 8.74,
  "b": 10.67,
  "m": "Ve bir gün rüyasında [Cenâb-ı Hak]"
 },
 {
  "a": 10.69,
  "b": 12.24,
  "m": "şöyle söylüyor [melekler] vasıtasıyla:"
 },
 {
  "a": 12.26,
  "b": 14.86,
  "m": "“Ey İbrahim, [verdiğin sözü] yerine getir.”"
 },
 {
  "a": 15.0,
  "b": 16.62,
  "m": "[Üç gün] peş peşe görüyor bu rüyayı"
 },
 {
  "a": 16.63,
  "b": 18.05,
  "m": "ve bunun [rüya] olmadığını,"
 },
 {
  "a": 18.08,
  "b": 19.26,
  "m": "[vahiy] olduğunu anlıyor."
 },
 {
  "a": 19.28,
  "b": 22.02,
  "m": "Yedi yaşındaki İsmail’in [elinden] tutuyor,"
 },
 {
  "a": 22.06,
  "b": 23.44,
  "m": "[bayramlıkları] giydiriyor."
 },
 {
  "a": 23.46,
  "b": 25.97,
  "m": "“Ey İsmail, seni [gezmeye] götüreyim mi?”"
 },
 {
  "a": 25.99,
  "b": 26.92,
  "m": "“Olur [baba]” diyor."
 },
 {
  "a": 26.96,
  "b": 28.78,
  "m": "Elinden tutuyor, tam [giderlerken]"
 },
 {
  "a": 28.79,
  "b": 30.12,
  "m": "Hacer annemiz [şüpheleniyor.]"
 },
 {
  "a": 30.14,
  "b": 31.08,
  "m": "[Peşlerine] takılıyor."
 },
 {
  "a": 31.12,
  "b": 33.03,
  "m": "[Şeytan,] Hacer annemize musallat oluyor."
 },
 {
  "a": 33.05,
  "b": 33.7,
  "m": "Kulağına [diyor ki:]"
 },
 {
  "a": 33.71,
  "b": 35.78,
  "m": "“Ey Hacer, senin kocan [İbrahim,]"
 },
 {
  "a": 35.79,
  "b": 38.5,
  "m": "biricik oğlun İsmail’i [kesmeye] götürüyor.”"
 },
 {
  "a": 38.56,
  "b": 39.62,
  "m": "Biz olsak [ne yaparız?]"
 },
 {
  "a": 39.65,
  "b": 40.9,
  "m": "Çocuğu elinden [alırız,] değil mi?"
 },
 {
  "a": 40.95,
  "b": 42.86,
  "m": "Yerden bir [taş] alıp şeytana atıyor."
 },
 {
  "a": 42.88,
  "b": 44.08,
  "m": "“Git, ey [lanet şeytan!]"
 },
 {
  "a": 44.1,
  "b": 45.54,
  "m": "Benim kocam [peygamberdir.]"
 },
 {
  "a": 45.57,
  "b": 47.4,
  "m": "[Allah’ın emri] olmadan hareket etmez.”"
 },
 {
  "a": 47.41,
  "b": 49.14,
  "m": "Bu sefer şeytan [kime] gidiyor?"
 },
 {
  "a": 49.2,
  "b": 50.6,
  "m": "[Hz. İsmail’e] gidiyor."
 },
 {
  "a": 50.62,
  "b": 51.84,
  "m": "Hz. İsmail [ne diyor?]"
 },
 {
  "a": 51.87,
  "b": 53.48,
  "m": "“Benim babam [peygamberdir.”]"
 },
 {
  "a": 53.52,
  "b": 55.02,
  "m": "Yerden bir [taş] alıp atıyor,"
 },
 {
  "a": 55.04,
  "b": 56.5,
  "m": "şeytanın [gözüne] geliyor,"
 },
 {
  "a": 56.54,
  "b": 57.62,
  "m": "bir tanesi [kör] oluyor."
 },
 {
  "a": 57.64,
  "b": 59.68,
  "m": "Bu sefer şeytan [Hz. İbrahim’e] gidiyor."
 },
 {
  "a": 59.7,
  "b": 62.4,
  "m": "“Ey İbrahim, biricik oğlun [yıllar sonra] geldi,"
 },
 {
  "a": 62.44,
  "b": 64.84,
  "m": "onu kurban mı edeceksin [bir rüya] için?” deyince,"
 },
 {
  "a": 64.86,
  "b": 66.72,
  "m": "o da yerden bir [taş] alıp ona atıyor."
 },
 {
  "a": 66.75,
  "b": 69.0,
  "m": "Bu sefer Hz. İbrahim’in [elleri titriyor,]"
 },
 {
  "a": 69.01,
  "b": 69.8,
  "m": "[ağlamaya] başlıyor."
 },
 {
  "a": 69.82,
  "b": 71.28,
  "m": "Hz. İsmail ne diyor [biliyor musunuz?]"
 },
 {
  "a": 71.3,
  "b": 73.46,
  "m": "“Ey baba, [Allah’ın emrini] yerine getir,"
 },
 {
  "a": 73.48,
  "b": 75.14,
  "m": "beni [teslim olanlardan] bulacaksın.”"
 },
 {
  "a": 75.16,
  "b": 77.74,
  "m": "[Gözyaşları] Hz. İsmail’in yüzüne damlayınca:"
 },
 {
  "a": 77.76,
  "b": 80.56,
  "m": "“Baba ne olursun, [Allah’ın emrini] yerine getir."
 },
 {
  "a": 80.58,
  "b": 82.88,
  "m": "Ne olur [elin titremesin,] beni kes baba."
 },
 {
  "a": 82.9,
  "b": 84.94,
  "m": "Madem [göz göze] gelemeyeceğiz,"
 },
 {
  "a": 84.95,
  "b": 86.92,
  "m": "bari benim [gözlerimi bağla] ki"
 },
 {
  "a": 86.93,
  "b": 89.17,
  "m": "gözlerin [gözlerime] değmesin baba."
 },
 {
  "a": 89.19,
  "b": 91.2,
  "m": "Vallahi beni kurban et [Allah için.”]"
 },
 {
  "a": 91.21,
  "b": 94.68,
  "m": "Ve Hz. İbrahim, Hz. İsmail’in [gözlerini] bağlayacak."
 },
 {
  "a": 94.7,
  "b": 96.9,
  "m": "Kocaman bir bıçak, elleri [titriyor] ama"
 },
 {
  "a": 97.5,
  "b": 98.92,
  "m": "“Bismillâhi [Allâhu ekber”] diyecek."
 },
 {
  "a": 98.94,
  "b": 99.92,
  "m": "Boğazından [çekecek]"
 },
 {
  "a": 99.93,
  "b": 102.14,
  "m": "ama bıçak sanki [bir mermerin] üzerinden kayıyor."
 },
 {
  "a": 102.16,
  "b": 104.53,
  "m": "Hz. İbrahim diyecek: “Acaba [şeytan] bana musallat mı oldu?"
 },
 {
  "a": 104.55,
  "b": 106.22,
  "m": "Acaba [tereddüt] mü ettim?” diyecek."
 },
 {
  "a": 106.24,
  "b": 108.2,
  "m": "Yandaki taşa vurunca [taş ikiye] bölünecek."
 },
 {
  "a": 108.22,
  "b": 109.48,
  "m": "Bir daha [bismillâh…]"
 },
 {
  "a": 109.49,
  "b": 110.48,
  "m": "yine [yok.]"
 },
 {
  "a": 110.5,
  "b": 112.28,
  "m": "Tam [üçüncüyü] kesecekken"
 },
 {
  "a": 112.29,
  "b": 114.86,
  "m": "[Cebrail aleyhisselam] yetmiş bin melekle geliyor,"
 },
 {
  "a": 114.87,
  "b": 115.86,
  "m": "elinde [kurbanla:]"
 },
 {
  "a": 115.9,
  "b": 117.9,
  "m": "“Ey İbrahim, [müjdeler olsun!]"
 },
 {
  "a": 118.0,
  "b": 121.01,
  "m": "Allah, [İsmail’in yerine] kurban etmen için"
 },
 {
  "a": 121.03,
  "b": 122.34,
  "m": "bu [koçu] gönderdi” diyecek."
 },
 {
  "a": 122.36,
  "b": 125.0,
  "m": "Ve Hz. İbrahim, Hz. İsmail ve"
 },
 {
  "a": 125.01,
  "b": 128.0,
  "m": "Hacer annemiz güçlü bir [imtihandan] geçecekler."
 }
];

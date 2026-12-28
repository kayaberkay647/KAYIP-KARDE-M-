// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Amr", 0.0, 0.26], ["bin", 0.26, 0.42], ["Abdüved.", 0.42, 0.72], ["Bin", 1.02, 1.46], ["savaşçıya", 1.46, 2.12], ["bedel", 2.12, 2.44], ["diyorlar,", 2.44, 2.7], ["gerçekten.", 2.7, 2.94], ["Mekke'nin", 3.42, 4.0], ["cüssesi", 4.0, 4.38], ["en", 4.38, 4.54], ["büyük", 4.54, 4.74], ["olan", 4.74, 4.92], ["adamlarından", 4.92, 5.44], ["birisi.", 5.44, 5.74], ["Hz.", 5.86, 6.12], ["Ömer", 6.12, 6.28], ["zikredilir,", 6.28, 6.76], ["Amr", 6.76, 6.98], ["bin", 6.98, 7.1], ["Abdüved", 7.1, 7.26], ["zikredilir.", 7.26, 7.78], ["Öyle", 7.8, 7.98], ["cüssesi", 7.98, 8.42], ["büyük.", 8.42, 8.62], ["Yanında", 8.88, 9.32], ["birkaç", 9.32, 9.72], ["kişiyle", 9.72, 10.1], ["Hendek'te", 10.1, 10.78], ["bir", 10.78, 10.86], ["yer", 10.86, 11.08], ["buluyor", 11.08, 11.36], ["ve", 11.36, 11.6], ["oradan", 11.6, 11.9], ["karşı", 11.9, 12.1], ["tarafa", 12.1, 12.48], ["atlıyor.", 12.48, 12.74], ["Atlıyor", 13.08, 13.52], ["ama", 13.52, 13.74], ["karşı", 13.74, 14.0], ["tarafa", 14.0, 14.4], ["bağırıyor:", 14.4, 14.84], ["“Hadi", 14.96, 15.22], ["gelsenize!", 15.22, 15.76], ["Hadi", 15.9, 16.28], ["savaşalım!", 16.28, 17.24], ["Ne", 17.46, 17.9], ["oldu?", 17.9, 18.16], ["Hani", 18.36, 18.8], ["siz", 18.8, 19.0], ["cennete", 19.0, 19.4], ["gidiyordunuz", 19.4, 19.86], ["da", 19.86, 20.04], ["biz", 20.04, 20.18], ["cehenneme", 20.18, 20.56], ["gidiyorduk?", 20.56, 20.98], ["Ne", 21.0, 21.1], ["oldu?", 21.1, 21.24], ["Korktunuz", 21.32, 21.64], ["mu?”", 21.64, 21.8], ["diyor.", 21.8, 21.94], ["Hz.", 22.1, 22.5], ["Ali", 22.5, 22.58], ["Efendimiz", 22.58, 22.8], ["kalkıyor.", 22.8, 23.34], ["Diyor:", 23.42, 23.64], ["“Yanına", 23.64, 23.9], ["benim", 23.9, 24.1], ["gitmem", 24.1, 24.38], ["lazım.”", 24.38, 24.6], ["“İclis", 25.06, 25.5], ["yâ", 25.5, 25.68], ["Ali,", 25.68, 25.86], ["innehû", 25.96, 26.4], ["Amr”", 26.4, 26.7], ["diyor.", 26.7, 26.82], ["“Sen", 26.92, 27.06], ["otur", 27.06, 27.26], ["yâ", 27.26, 27.38], ["Ali,", 27.38, 27.54], ["o", 27.66, 27.71], ["Amr'dır”", 27.66, 28.06], ["diyor.", 28.06, 28.2], ["Tekrar", 28.48, 28.92], ["bağırıyor", 28.92, 29.3], ["Amr", 29.3, 29.62], ["bin", 29.62, 29.76], ["Abdüved.", 29.76, 29.9], ["Hz.", 29.9, 30.28], ["Ali", 30.36, 30.52], ["Efendimiz", 30.52, 30.7], ["bir", 30.7, 31.1], ["daha,", 31.1, 31.28], ["bir", 31.28, 31.4], ["daha", 31.4, 31.52], ["deyince,", 31.52, 31.74], ["üçüncüsünde", 31.74, 32.28], ["artık,", 32.28, 32.48], ["o", 32.48, 33.72], ["duyduğu", 33.74, 34.16], ["saygıdan", 34.16, 34.56], ["dolayı", 34.56, 34.92], ["“Yâ", 34.92, 35.04], ["Resûlallah,", 35.04, 35.42], ["benim", 35.42, 35.6], ["kalkmam", 35.6, 35.96], ["lazım”", 35.96, 36.14], ["deyince,", 36.14, 36.5], ["Efendimiz", 36.5, 37.2], ["aleyhisselâm", 37.2, 37.7], ["ellerini", 37.7, 37.88], ["açıyor:", 37.88, 38.14], ["“Yâ", 38.24, 38.29], ["Rab!", 38.28, 38.48], ["Uhud'da", 38.48, 38.96], ["Hamzam", 38.96, 39.24], ["geri", 39.24, 39.38], ["dönmedi.", 39.38, 39.72], ["Ne", 39.72, 39.96], ["olur", 39.96, 40.14], ["şimdi", 40.14, 40.32], ["Ali'm", 40.32, 40.62], ["dönsün”", 40.62, 40.9], ["diyor.", 40.9, 41.06], ["Bir", 41.24, 41.64], ["gidiyor,", 41.64, 41.94], ["Hz.", 41.94, 42.1], ["Ali", 42.2, 42.4], ["Efendimiz'i", 42.4, 42.78], ["tanıyor", 42.78, 43.1], ["Amr", 43.1, 43.28], ["bin", 43.28, 43.44], ["Abdüved", 43.44, 43.72], ["ve", 43.72, 44.28], ["korkuyor", 44.28, 44.72], ["Hz.", 44.72, 44.9], ["Ali", 45.02, 45.22], ["Efendimiz'den.", 45.22, 45.86], ["Hz.", 45.96, 46.36], ["Ali", 46.42, 46.62], ["Efendimiz", 46.62, 46.88], ["daha", 46.88, 47.2], ["genç", 47.2, 47.68], ["ama", 47.68, 47.94], ["çok", 47.94, 48.12], ["ciddi", 48.12, 48.44], ["bir", 48.44, 48.56], ["kahraman.", 48.56, 49.12], ["Diyor", 49.16, 49.56], ["ki:", 49.56, 49.7], ["“Sen", 49.7, 49.86], ["Ebû", 49.86, 50.1], ["Tâlib'in", 50.1, 50.54], ["oğlusun.", 50.54, 50.9], ["Babanla", 51.12, 51.52], ["bir", 51.52, 51.64], ["hukukum", 51.64, 52.06], ["vardı.", 52.06, 52.28], ["Sen", 52.28, 52.8], ["git,", 52.8, 53.02], ["başkası", 53.02, 53.38], ["gelsin”", 53.38, 53.64], ["diyor.", 53.64, 53.76], ["Diyor", 53.92, 54.22], ["ki:", 54.22, 54.34], ["“Konuşmayı", 54.34, 54.78], ["bırak,", 54.78, 54.94], ["işimizi", 54.94, 55.24], ["yapalım”", 55.24, 55.58], ["diyor", 55.58, 55.72], ["Hz.", 55.72, 55.9], ["Ali", 55.94, 56.14], ["Efendimiz.", 56.14, 56.32], ["Amr", 56.58, 56.98], ["bin", 56.98, 57.16], ["Abdüved", 57.16, 57.34], ["sinirleniyor.", 57.34, 57.8], ["Bir", 58.0, 58.4], ["kahramanlık", 58.4, 58.96], ["da", 58.96, 59.04], ["var,", 59.04, 59.18], ["onda", 59.18, 59.32], ["da", 59.32, 59.48], ["var.", 59.48, 59.6], ["Attan", 59.9, 60.18], ["iniyor,", 60.18, 60.44], ["indiği", 60.46, 60.7], ["gibi", 60.7, 60.86], ["kılıcıyla", 60.86, 61.26], ["atının", 61.26, 61.54], ["bacaklarını", 61.54, 61.96], ["kesiyor.", 61.96, 62.32], ["Güya", 62.38, 62.56], ["korkutacak.", 62.56, 62.94], ["Tam", 63.12, 63.34], ["o", 63.34, 63.46], ["esnada", 63.46, 63.7], ["Hz.", 63.7, 64.04], ["Ali", 64.04, 64.14], ["Efendimiz", 64.14, 64.4], ["hamleler", 64.4, 65.08], ["yapıyor.", 65.08, 65.34], ["Sahabe", 65.64, 65.98], ["efendilerimiz", 65.98, 66.48], ["olayı", 66.48, 66.78], ["izleyemiyor.", 66.78, 67.28], ["Niye,", 67.32, 67.4], ["biliyor", 67.4, 67.56], ["musunuz?", 67.56, 67.9], ["Öyle", 68.12, 68.34], ["hızlı", 68.34, 68.72], ["hamleler", 68.72, 69.08], ["oluyor", 69.08, 69.22], ["ki,", 69.22, 69.48], ["o", 69.48, 69.58], ["kadar", 69.58, 69.78], ["ciddi", 69.78, 70.12], ["iki", 70.12, 70.22], ["savaşçı", 70.22, 70.58], ["var", 70.58, 70.68], ["ki,", 70.68, 70.86], ["toz", 70.94, 71.32], ["toprak", 71.32, 71.64], ["içerisinde", 71.64, 72.08], ["gerçekleşiyor", 72.08, 72.74], ["o", 72.74, 72.84], ["aralarındaki", 72.84, 73.26], ["mücadele.", 73.26, 73.72], ["Ve", 73.82, 74.14], ["kimse", 74.14, 74.32], ["göremiyor", 74.32, 74.72], ["mücadeleyi.", 74.72, 75.26], ["Bir", 75.3, 75.78], ["an", 75.78, 76.02], ["o", 76.02, 76.22], ["toz", 76.22, 76.44], ["toprağın", 76.44, 76.82], ["içerisinden", 76.82, 77.36], ["Ali", 77.36, 77.64], ["Efendimiz'in", 77.64, 78.16], ["çıktığını", 78.16, 78.5], ["görüyorlar.", 78.5, 78.88], ["Ali", 78.98, 79.18], ["Efendimiz", 79.18, 79.48], ["şöyle", 79.48, 79.78], ["birkaç", 79.78, 80.24], ["süre", 80.24, 80.44], ["düşünüyor.", 80.44, 80.82], ["Düşündükten", 81.08, 81.64], ["sonra", 81.64, 81.82], ["tekrar", 81.82, 82.1], ["o", 82.1, 82.3], ["toz", 82.3, 82.44], ["toprağın", 82.44, 82.78], ["içerisine", 82.78, 83.14], ["giriyor.", 83.14, 83.46], ["Ve", 83.62, 83.92], ["içeriden", 83.92, 84.44], ["tek", 84.44, 84.66], ["bir", 84.66, 84.82], ["ses", 84.82, 85.08], ["duyduklarında,", 85.08, 85.64], ["dışarıdakiler", 85.64, 86.26], ["de", 86.26, 86.31], ["anlıyorlar", 86.3, 86.62], ["ki:", 86.62, 86.9], ["Tamam,", 86.9, 87.56], ["Amr", 87.56, 87.8], ["bin", 87.8, 88.04], ["Abdüved'in", 88.04, 88.28], ["işi", 88.28, 88.38], ["bitmiş.", 88.38, 88.78], ["Ama", 88.78, 89.34], ["kafada", 89.34, 89.5], ["bir", 89.5, 90.14], ["muamma", 90.14, 90.48], ["var.", 90.48, 90.62], ["Hz.", 90.84, 91.36], ["Ali", 91.36, 91.46], ["Efendimiz'e", 91.46, 91.86], ["soruyorlar", 91.86, 92.2], ["çıktıktan", 92.2, 92.62], ["sonra:", 92.62, 92.72], ["“Yâ", 92.84, 92.89], ["Ali,", 92.86, 93.08], ["böyle", 93.08, 93.54], ["böyle,", 93.54, 93.78], ["sen", 93.78, 93.98], ["neden", 93.98, 94.18], ["acaba", 94.18, 94.42], ["o", 94.42, 94.94], ["tozun", 94.94, 95.2], ["içerisinden", 95.2, 95.56], ["geri", 95.56, 95.76], ["çıktın,", 95.76, 96.1], ["geri", 96.1, 96.34], ["girdin?”", 96.34, 96.72], ["“Tam", 96.78, 97.26], ["kılıcı", 97.26, 97.62], ["vuracağım", 97.62, 98.0], ["anda", 98.0, 98.22], ["Amr", 98.22, 98.46], ["bin", 98.46, 98.66], ["Abdüved", 98.66, 98.74], ["yüzüme", 98.74, 99.06], ["tükürdü”", 99.06, 99.48], ["diyor.", 99.48, 99.62], ["“Dışarı", 99.94, 100.46], ["çıktım,", 100.46, 100.78], ["nefsime", 100.78, 101.08], ["baktım.", 101.08, 101.4], ["Acaba", 101.46, 101.98], ["nefsime", 101.98, 102.4], ["bir", 102.4, 102.56], ["zarar", 102.56, 102.96], ["gelmiş", 102.96, 103.16], ["mi?", 103.16, 103.4], ["Acaba", 103.76, 104.28], ["kendi", 104.28, 104.56], ["üstüme", 104.56, 104.94], ["mi", 104.94, 105.06], ["alınıyorum,", 105.06, 105.46], ["yoksa", 105.46, 105.78], ["hâlâ", 105.78, 106.08], ["İslam", 106.08, 106.34], ["için", 106.34, 106.48], ["mi", 106.48, 106.62], ["mücadele", 106.62, 107.02], ["ediyorum", 107.02, 107.26], ["diye", 107.26, 107.44], ["sorguladım.", 107.44, 107.92], ["Sorgulamam", 108.36, 108.88], ["güzel", 108.88, 109.4], ["çıkınca", 109.4, 110.0], ["onun", 110.0, 110.66], ["tekrar", 110.66, 111.1], ["yanına", 111.1, 111.54], ["gittim", 111.54, 111.98], ["ve", 111.98, 112.16], ["Amr", 112.16, 112.54], ["bin", 112.54, 112.74], ["Abdüved'i", 112.74, 112.96], ["indirdim”", 112.96, 113.54], ["diyor.", 113.54, 113.68], ["Neden", 114.0, 114.52], ["ona", 114.52, 114.86], ["Haydar", 114.86, 115.5], ["dediklerini…", 115.5, 116.14], ["Haydar,", 116.28, 116.58], ["aslan", 116.58, 116.84], ["demek.", 116.84, 116.98], ["Haydar-ı", 117.1, 117.4], ["Kerrâr,", 117.4, 117.58], ["aslanların", 117.58, 118.1], ["aslanı", 118.1, 118.42], ["demek.", 118.42, 118.56], ["Burada", 118.78, 119.04], ["anlıyor", 119.04, 119.32], ["musunuz?", 119.32, 119.64], ["Sadece", 119.64, 120.0], ["savaşçılık", 120.0, 120.96], ["özelliği,", 120.96, 121.4], ["kabiliyetli", 121.4, 122.12], ["ve", 122.12, 122.2], ["güçlü", 122.2, 122.5], ["olduğundan", 122.5, 122.94], ["değil;", 122.94, 123.14], ["İslam'ı", 123.14, 124.18], ["sürekli", 124.18, 124.56], ["muhafaza", 124.56, 124.94], ["için", 124.94, 125.08], ["kendisini", 125.08, 125.58], ["nerede", 125.58, 125.86], ["durduracağını", 125.86, 126.56], ["da", 126.56, 126.66], ["bildiğinden", 126.66, 127.06], ["dolayı.", 127.06, 127.44]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 0.98,
  "m": "[Amr bin Abdüved.]"
 },
 {
  "a": 1.02,
  "b": 3.3,
  "m": "[Bin savaşçıya] bedel diyorlar, gerçekten."
 },
 {
  "a": 3.42,
  "b": 5.8,
  "m": "Mekke'nin cüssesi [en büyük] olan adamlarından birisi."
 },
 {
  "a": 5.86,
  "b": 7.78,
  "m": "[Hz. Ömer] zikredilir, [Amr bin Abdüved] zikredilir."
 },
 {
  "a": 7.8,
  "b": 8.84,
  "m": "Öyle [cüssesi büyük.]"
 },
 {
  "a": 8.88,
  "b": 11.33,
  "m": "Yanında birkaç kişiyle [Hendek'te] bir yer buluyor"
 },
 {
  "a": 11.36,
  "b": 13.04,
  "m": "ve oradan [karşı tarafa] atlıyor."
 },
 {
  "a": 13.08,
  "b": 14.94,
  "m": "Atlıyor ama karşı tarafa [bağırıyor:]"
 },
 {
  "a": 14.96,
  "b": 17.4,
  "m": "“Hadi gelsenize! [Hadi savaşalım!]"
 },
 {
  "a": 17.46,
  "b": 18.34,
  "m": "[Ne oldu?]"
 },
 {
  "a": 18.36,
  "b": 19.85,
  "m": "Hani siz [cennete] gidiyordunuz"
 },
 {
  "a": 19.86,
  "b": 20.96,
  "m": "da biz [cehenneme] gidiyorduk?"
 },
 {
  "a": 21.0,
  "b": 22.08,
  "m": "Ne oldu? [Korktunuz mu?]” diyor."
 },
 {
  "a": 22.1,
  "b": 23.4,
  "m": "[Hz. Ali Efendimiz] kalkıyor."
 },
 {
  "a": 23.42,
  "b": 25.04,
  "m": "Diyor: “Yanına [benim gitmem] lazım.”"
 },
 {
  "a": 25.06,
  "b": 26.9,
  "m": "“[İclis yâ Ali,] innehû Amr” diyor."
 },
 {
  "a": 26.92,
  "b": 28.45,
  "m": "“[Sen otur yâ Ali,] o Amr'dır” diyor."
 },
 {
  "a": 28.48,
  "b": 29.88,
  "m": "[Tekrar bağırıyor] Amr bin Abdüved."
 },
 {
  "a": 29.9,
  "b": 31.73,
  "m": "Hz. Ali Efendimiz [bir daha, bir daha] deyince,"
 },
 {
  "a": 31.74,
  "b": 34.9,
  "m": "[üçüncüsünde] artık, o duyduğu saygıdan dolayı"
 },
 {
  "a": 34.92,
  "b": 36.48,
  "m": "“Yâ Resûlallah, [benim kalkmam] lazım” deyince,"
 },
 {
  "a": 36.5,
  "b": 38.15,
  "m": "Efendimiz aleyhisselâm [ellerini açıyor:]"
 },
 {
  "a": 38.24,
  "b": 39.71,
  "m": "“Yâ Rab! [Uhud'da Hamzam] geri dönmedi."
 },
 {
  "a": 39.72,
  "b": 41.22,
  "m": "Ne olur [şimdi Ali'm] dönsün” diyor."
 },
 {
  "a": 41.24,
  "b": 43.7,
  "m": "Bir gidiyor, Hz. Ali Efendimiz'i [tanıyor] Amr bin Abdüved"
 },
 {
  "a": 43.72,
  "b": 45.9,
  "m": "ve [korkuyor] Hz. Ali Efendimiz'den."
 },
 {
  "a": 45.96,
  "b": 49.1,
  "m": "Hz. Ali Efendimiz daha genç ama [çok ciddi bir kahraman.]"
 },
 {
  "a": 49.16,
  "b": 51.1,
  "m": "Diyor ki: “Sen [Ebû Tâlib'in] oğlusun."
 },
 {
  "a": 51.12,
  "b": 52.27,
  "m": "[Babanla] bir hukukum vardı."
 },
 {
  "a": 52.28,
  "b": 53.9,
  "m": "Sen git, [başkası gelsin]” diyor."
 },
 {
  "a": 53.92,
  "b": 55.56,
  "m": "Diyor ki: “Konuşmayı bırak, [işimizi yapalım”]"
 },
 {
  "a": 55.58,
  "b": 56.54,
  "m": "diyor [Hz. Ali] Efendimiz."
 },
 {
  "a": 56.58,
  "b": 57.98,
  "m": "Amr bin Abdüved [sinirleniyor.]"
 },
 {
  "a": 58.0,
  "b": 59.86,
  "m": "Bir [kahramanlık] da var, onda da var."
 },
 {
  "a": 59.9,
  "b": 62.36,
  "m": "Attan iniyor, indiği gibi kılıcıyla [atının bacaklarını] kesiyor."
 },
 {
  "a": 62.38,
  "b": 63.1,
  "m": "Güya [korkutacak.]"
 },
 {
  "a": 63.12,
  "b": 65.6,
  "m": "Tam o esnada Hz. Ali Efendimiz [hamleler] yapıyor."
 },
 {
  "a": 65.64,
  "b": 67.24,
  "m": "Sahabe efendilerimiz olayı [izleyemiyor.]"
 },
 {
  "a": 67.32,
  "b": 68.1,
  "m": "Niye, [biliyor musunuz?]"
 },
 {
  "a": 68.12,
  "b": 69.46,
  "m": "Öyle [hızlı hamleler] oluyor ki,"
 },
 {
  "a": 69.48,
  "b": 70.92,
  "m": "o kadar ciddi [iki savaşçı] var ki,"
 },
 {
  "a": 70.94,
  "b": 73.8,
  "m": "[toz toprak] içerisinde gerçekleşiyor o aralarındaki mücadele."
 },
 {
  "a": 73.82,
  "b": 75.26,
  "m": "Ve [kimse göremiyor] mücadeleyi."
 },
 {
  "a": 75.3,
  "b": 78.94,
  "m": "Bir an o toz toprağın içerisinden [Ali Efendimiz'in] çıktığını görüyorlar."
 },
 {
  "a": 78.98,
  "b": 81.06,
  "m": "Ali Efendimiz şöyle [birkaç süre] düşünüyor."
 },
 {
  "a": 81.08,
  "b": 83.6,
  "m": "Düşündükten sonra tekrar o toz toprağın [içerisine giriyor.]"
 },
 {
  "a": 83.62,
  "b": 86.86,
  "m": "Ve içeriden [tek bir ses] duyduklarında, dışarıdakiler de anlıyorlar ki:"
 },
 {
  "a": 86.9,
  "b": 88.74,
  "m": "Tamam, Amr bin Abdüved'in [işi bitmiş.]"
 },
 {
  "a": 88.78,
  "b": 90.8,
  "m": "Ama kafada bir [muamma] var."
 },
 {
  "a": 90.84,
  "b": 92.74,
  "m": "[Hz. Ali] Efendimiz'e soruyorlar çıktıktan sonra:"
 },
 {
  "a": 92.84,
  "b": 94.4,
  "m": "“Yâ Ali, böyle böyle, sen neden acaba"
 },
 {
  "a": 94.42,
  "b": 96.74,
  "m": "o tozun içerisinden [geri çıktın, geri girdin?]”"
 },
 {
  "a": 96.78,
  "b": 98.2,
  "m": "“Tam [kılıcı vuracağım] anda"
 },
 {
  "a": 98.22,
  "b": 99.9,
  "m": "Amr bin Abdüved [yüzüme tükürdü]” diyor."
 },
 {
  "a": 99.94,
  "b": 101.44,
  "m": "“Dışarı çıktım, [nefsime baktım.]"
 },
 {
  "a": 101.46,
  "b": 103.72,
  "m": "Acaba nefsime bir [zarar gelmiş mi?]"
 },
 {
  "a": 103.76,
  "b": 105.44,
  "m": "Acaba [kendi üstüme mi] alınıyorum,"
 },
 {
  "a": 105.46,
  "b": 107.24,
  "m": "yoksa hâlâ [İslam için mi] mücadele ediyorum"
 },
 {
  "a": 107.26,
  "b": 108.3,
  "m": "diye [sorguladım.]"
 },
 {
  "a": 108.36,
  "b": 111.96,
  "m": "Sorgulamam güzel çıkınca [onun tekrar yanına] gittim"
 },
 {
  "a": 111.98,
  "b": 113.96,
  "m": "ve [Amr bin Abdüved'i] indirdim” diyor."
 },
 {
  "a": 114.0,
  "b": 116.2,
  "m": "Neden ona [Haydar] dediklerini…"
 },
 {
  "a": 116.28,
  "b": 117.08,
  "m": "Haydar, [aslan] demek."
 },
 {
  "a": 117.1,
  "b": 118.76,
  "m": "[Haydar-ı Kerrâr,] aslanların aslanı demek."
 },
 {
  "a": 118.78,
  "b": 119.62,
  "m": "Burada [anlıyor musunuz?]"
 },
 {
  "a": 119.64,
  "b": 123.1,
  "m": "Sadece savaşçılık özelliği, [kabiliyetli ve güçlü] olduğundan değil;"
 },
 {
  "a": 123.14,
  "b": 125.06,
  "m": "[İslam'ı] sürekli muhafaza için"
 },
 {
  "a": 125.08,
  "b": 127.9,
  "m": "[kendisini nerede durduracağını] da bildiğinden dolayı."
 }
];

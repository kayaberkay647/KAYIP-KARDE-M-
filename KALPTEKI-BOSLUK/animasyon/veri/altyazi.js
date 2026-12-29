// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Allah", 0.0, 0.28], ["insanın", 0.28, 1.2], ["kalbine", 1.2, 1.58], ["rezervler", 1.58, 2.12], ["ayırmış", 2.12, 2.74], ["bak.", 2.74, 2.94], ["Demiş", 3.1, 3.46], ["ki", 3.46, 3.58], ["“Burası", 3.58, 3.92], ["anne", 3.92, 4.14], ["babanın", 4.14, 4.52], ["için.", 4.52, 4.74], ["Buraya", 4.84, 5.22], ["koy", 5.22, 5.58], ["onları.", 5.58, 5.9], ["Kalbin", 6.1, 6.62], ["değeri", 6.62, 6.9], ["var.", 6.9, 7.06], ["Bu", 7.3, 7.86], ["çocukların", 7.86, 8.44], ["için.", 8.44, 8.7], ["Burası", 9.0, 9.6], ["eşin", 9.6, 10.34], ["için,", 10.34, 10.5], ["sevdiğin", 10.6, 11.08], ["için.", 11.08, 11.3], ["Burası", 11.44, 11.8], ["işin", 11.8, 12.22], ["için.", 12.22, 12.46], ["Burası", 12.64, 12.98], ["hobilerin", 12.98, 13.6], ["için,", 13.6, 13.76], ["her", 13.8, 13.92], ["şey", 13.92, 14.12], ["için", 14.12, 14.26], ["bir", 14.26, 14.42], ["yer", 14.42, 14.58], ["var.”", 14.58, 14.74], ["Hepsini", 14.92, 15.18], ["doldurabilirsin.", 15.18, 16.12], ["Fakat", 16.34, 16.82], ["bir", 16.82, 17.08], ["yer", 17.08, 17.34], ["var,", 17.34, 17.48], ["onu", 17.48, 17.6], ["kendine", 17.6, 18.08], ["ayırmış.", 18.08, 18.48], ["“Ben", 18.76, 19.28], ["olmadan", 19.28, 19.62], ["burası", 19.62, 19.96], ["dolmaz”", 19.96, 20.38], ["diyor.", 20.38, 20.64], ["Şimdi", 20.8, 21.14], ["orayı", 21.14, 21.58], ["dolduramadığınız", 21.58, 22.46], ["sürece", 22.46, 22.78], ["mutlu", 22.78, 23.14], ["olamıyorsunuz.", 23.14, 23.9], ["“Çok", 24.02, 24.56], ["param", 24.56, 24.92], ["var", 24.92, 25.1], ["ama", 25.1, 25.26], ["bir", 25.26, 25.62], ["şey", 25.62, 26.04], ["eksik.”", 26.04, 26.52], ["“Çok", 26.52, 27.48], ["istiyordum", 27.48, 28.32], ["başarı,", 28.32, 28.72], ["bir", 28.72, 28.86], ["başarı,", 28.86, 29.2], ["bir", 29.2, 29.4], ["şeyi…", 29.4, 29.8], ["Onu", 29.8, 30.08], ["elde", 30.08, 30.46], ["ettim.", 30.46, 30.8], ["Ya", 30.8, 31.2], ["gene", 31.2, 31.5], ["de…", 31.5, 31.66], ["ama", 31.66, 31.86], ["çok", 31.86, 32.08], ["mutlu", 32.08, 32.66], ["değilim”", 32.66, 33.06], ["diyenler", 33.06, 33.78], ["var", 33.78, 33.96], ["ya,", 33.96, 34.2], ["orayı", 34.2, 35.16], ["dolduramadıklarında…", 35.16, 36.18], ["Oraya", 36.18, 37.24], ["ne", 37.24, 37.4], ["koyarsan", 37.4, 37.92], ["koy,", 37.92, 38.14], ["Allah’ı", 38.14, 39.14], ["oraya", 39.14, 39.4], ["koymadığın", 39.92, 40.44], ["sürece", 40.44, 40.74], ["orası", 40.74, 41.02], ["dolmuyor.", 41.02, 41.54], ["O", 41.54, 41.94], ["boşluğu", 41.94, 42.36], ["doldurmak…", 42.36, 42.88], ["Nasıl", 42.88, 43.52], ["yapacağım", 43.52, 44.04], ["ya,", 44.04, 44.26], ["nasıl", 44.26, 44.58], ["olacağının", 44.58, 45.22], ["cevabı", 45.22, 45.72], ["bir", 45.72, 45.82], ["insan.", 45.82, 46.14], ["Karşınıza", 46.14, 46.92], ["bir", 46.92, 47.08], ["insan", 47.08, 47.36], ["çıkar.", 47.36, 47.68], ["Böyle", 47.68, 48.38], ["bir", 48.38, 48.66], ["derde", 48.66, 49.04], ["düştüğünüz", 49.04, 49.6], ["zaman", 49.6, 49.8], ["Allah", 49.8, 50.12], ["size", 50.12, 50.4], ["birini", 50.4, 50.76], ["çıkarır", 50.76, 51.22], ["zaten.", 51.22, 51.44], ["Bir", 51.44, 51.9], ["arkadaş", 51.9, 52.28], ["olur,", 52.28, 52.64], ["bir", 52.64, 52.98], ["eş", 52.98, 53.2], ["olur,", 53.2, 53.54], ["ne", 53.54, 54.46], ["bileyim,", 54.46, 54.82], ["bir", 54.82, 54.92], ["akraba", 54.92, 55.34], ["olur,", 55.34, 55.66], ["bir", 55.76, 56.0], ["âlim,", 56.0, 56.46], ["bir", 56.46, 56.56], ["insana", 56.56, 56.9], ["denk", 56.9, 57.1], ["gelebilirsiniz;", 57.1, 57.82], ["hiç", 57.86, 58.88], ["âlim", 58.88, 59.46], ["değildir,", 59.46, 59.88], ["cahildir", 59.88, 60.44], ["falan", 60.44, 60.62], ["ama", 60.62, 60.88], ["öyle", 60.88, 61.18], ["bir", 61.18, 61.38], ["laf", 61.38, 61.54], ["söyler", 61.54, 61.92], ["ki", 61.92, 62.02], ["size,", 62.02, 62.24], ["birden", 62.54, 63.08], ["bütün", 63.08, 63.26], ["ışıklarınızı", 63.26, 63.94], ["yakabilir.", 63.94, 64.36], ["Bir", 64.36, 65.02], ["insana", 65.02, 65.46], ["gerek,", 65.46, 66.02], ["ihtiyaç", 66.02, 66.76], ["var", 66.76, 66.88], ["burada.", 66.88, 67.1], ["İşte", 67.1, 67.36], ["ben", 67.36, 67.5], ["öyle", 67.5, 67.7], ["bir", 67.7, 67.88], ["insana", 67.88, 68.22], ["denk", 68.22, 69.08], ["geldim,", 69.08, 69.56], ["Allah", 69.56, 69.84], ["denk", 69.84, 70.2], ["getirdi.", 70.2, 70.68], ["Sonra", 70.68, 71.18], ["bakışınız", 71.18, 72.64], ["değişiyor.", 72.64, 73.3], ["O", 73.3, 73.66], ["Allah’ı", 73.66, 74.24], ["koymaya", 74.24, 74.7], ["çalıştığınız", 74.7, 75.32], ["yer", 75.32, 75.5], ["var", 75.5, 75.66], ["ya,", 75.66, 75.9], ["orayı", 75.9, 76.64], ["biraz", 76.64, 76.9], ["biraz", 76.9, 77.18], ["doldurmaya", 77.18, 77.74], ["başladığınızı", 77.74, 78.36], ["hissederseniz", 78.36, 79.1], ["eğer,", 79.1, 79.34], ["dertleriniz", 79.34, 79.98], ["değişiyor", 79.98, 80.44], ["ilk", 80.44, 80.6], ["önce", 80.6, 80.84], ["zaten.", 80.96, 82.0], ["O", 82.0, 82.64], ["yola", 82.64, 83.0], ["girdiğinizde", 83.0, 83.86], ["“Bir", 83.86, 84.14], ["yol", 84.14, 84.42], ["buldum”", 84.42, 84.9], ["diyorsanız", 84.9, 86.4], ["eğer,", 86.4, 86.82], ["ilk", 86.86, 88.14], ["belirtisi,", 88.14, 88.66], ["dertleriniz", 88.66, 89.36], ["değişir.", 89.36, 89.88], ["Eskiden", 90.82, 91.42], ["çok", 91.42, 91.66], ["dert", 91.66, 92.06], ["edip", 92.06, 92.32], ["“keşke,", 92.36, 93.12], ["keşke”,", 93.12, 93.52], ["“şu", 93.54, 93.88], ["da", 93.88, 94.08], ["bu", 94.08, 94.18], ["da”", 94.18, 94.32], ["dediğin", 94.32, 94.6], ["şeylerin", 94.6, 94.9], ["hepsi", 94.9, 95.16], ["hikâye", 95.16, 95.54], ["oluyor.", 95.54, 95.68], ["Başka", 96.3, 96.9], ["bir", 96.9, 96.96], ["şeyin", 96.96, 97.26], ["peşine", 97.26, 97.54], ["düşüyorsunuz.", 97.54, 98.38], ["O", 98.42, 98.9], ["hiç", 98.9, 99.08], ["bitmiyor.", 99.08, 99.54], ["Ne", 99.68, 100.28], ["kadar", 100.28, 100.52], ["bulsanız", 100.52, 101.08], ["arkasını", 101.08, 101.48], ["istiyorsunuz.", 101.48, 102.26], ["Ne", 102.6, 102.9], ["kadar", 102.9, 103.12], ["bulsanız", 103.12, 103.7], ["dahası", 103.7, 104.02], ["var.", 104.02, 104.22], ["Ne", 104.68, 105.28], ["zamana", 105.28, 105.62], ["kadar?", 105.62, 105.92], ["Ölene", 105.98, 106.3], ["kadar.", 106.3, 106.56], ["Ancak", 106.76, 107.3], ["öldüğünüzde", 107.3, 107.82], ["bitiyor", 107.82, 108.08], ["o", 108.08, 108.18], ["film.", 108.18, 108.32], ["Fakat", 109.1, 110.12], ["bunu", 110.12, 111.14], ["ararken,", 111.14, 111.64], ["benim", 111.72, 112.92], ["için", 112.92, 113.14], ["söylemiyorum,", 113.14, 113.68], ["olan", 113.68, 113.92], ["insanlar", 113.92, 114.28], ["için", 114.28, 114.56], ["söylüyorum,", 114.56, 115.1], ["bunu", 115.12, 115.76], ["ararken", 115.76, 116.22], ["öyle", 116.22, 116.48], ["hâle", 116.48, 116.94], ["gelenler", 116.94, 117.42], ["var", 117.42, 117.6], ["ki", 117.6, 117.82], ["hem", 117.86, 118.92], ["kendine", 118.92, 119.44], ["hem", 119.44, 120.0], ["çevresine", 120.0, 120.64], ["hem", 120.64, 121.26], ["bütün", 121.26, 121.56], ["insanlığa", 121.56, 122.28], ["müthiş", 122.31, 123.44], ["faydaları", 123.44, 123.9], ["olan,", 123.9, 124.14], ["müthiş", 124.14, 125.3], ["hizmetleri", 125.3, 125.84], ["olan", 125.84, 126.0], ["insanlar;", 126.0, 126.34], ["böyle", 126.36, 127.0], ["bir", 127.0, 127.2], ["model", 127.2, 127.44], ["çıkarıyor", 127.44, 127.92], ["bu", 127.92, 128.06], ["arayış", 128.06, 128.4], ["ortaya.", 128.4, 128.78]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.95,
  "m": "Allah insanın kalbine [rezervler] ayırmış bak."
 },
 {
  "a": 3.08,
  "b": 4.75,
  "m": "Demiş ki “Burası [anne babanın] için."
 },
 {
  "a": 4.82,
  "b": 7.07,
  "m": "Buraya koy onları. Kalbin değeri var."
 },
 {
  "a": 7.28,
  "b": 8.72,
  "m": "Bu [çocukların] için."
 },
 {
  "a": 8.98,
  "b": 11.32,
  "m": "Burası [eşin] için, sevdiğin için."
 },
 {
  "a": 11.42,
  "b": 12.47,
  "m": "Burası [işin] için."
 },
 {
  "a": 12.62,
  "b": 14.75,
  "m": "Burası [hobilerin] için, her şey için bir yer var.”"
 },
 {
  "a": 14.9,
  "b": 16.13,
  "m": "Hepsini doldurabilirsin."
 },
 {
  "a": 16.32,
  "b": 18.5,
  "m": "Fakat bir yer var, onu [kendine] ayırmış."
 },
 {
  "a": 18.74,
  "b": 20.65,
  "m": "“[Ben] olmadan burası dolmaz” diyor."
 },
 {
  "a": 20.78,
  "b": 23.92,
  "m": "Şimdi orayı dolduramadığınız sürece [mutlu] olamıyorsunuz."
 },
 {
  "a": 24.0,
  "b": 26.5,
  "m": "“Çok param var ama bir şey [eksik.]”"
 },
 {
  "a": 26.515,
  "b": 29.8,
  "m": "“Çok istiyordum başarı, bir [başarı,] bir şeyi…"
 },
 {
  "a": 29.8,
  "b": 31.65,
  "m": "Onu elde ettim. Ya gene de…"
 },
 {
  "a": 31.655,
  "b": 34.2,
  "m": "ama çok [mutlu] değilim” diyenler var ya,"
 },
 {
  "a": 34.2,
  "b": 36.18,
  "m": "orayı [dolduramadıklarında…]"
 },
 {
  "a": 36.18,
  "b": 38.14,
  "m": "Oraya ne koyarsan koy,"
 },
 {
  "a": 38.14,
  "b": 41.54,
  "m": "[Allah’ı] oraya koymadığın sürece orası dolmuyor."
 },
 {
  "a": 41.54,
  "b": 42.88,
  "m": "O [boşluğu] doldurmak…"
 },
 {
  "a": 42.88,
  "b": 46.14,
  "m": "Nasıl yapacağım ya, nasıl olacağının cevabı [bir insan.]"
 },
 {
  "a": 46.14,
  "b": 47.68,
  "m": "Karşınıza bir insan çıkar."
 },
 {
  "a": 47.68,
  "b": 51.44,
  "m": "Böyle bir derde düştüğünüz zaman Allah size [birini] çıkarır zaten."
 },
 {
  "a": 51.44,
  "b": 53.54,
  "m": "Bir [arkadaş] olur, bir [eş] olur,"
 },
 {
  "a": 53.54,
  "b": 55.76,
  "m": "ne bileyim, bir [akraba] olur,"
 },
 {
  "a": 55.76,
  "b": 57.85,
  "m": "bir [âlim,] bir insana denk gelebilirsiniz;"
 },
 {
  "a": 57.86,
  "b": 60.62,
  "m": "hiç âlim değildir, cahildir falan"
 },
 {
  "a": 60.62,
  "b": 62.5,
  "m": "ama öyle [bir laf] söyler ki size,"
 },
 {
  "a": 62.54,
  "b": 64.36,
  "m": "birden bütün [ışıklarınızı] yakabilir."
 },
 {
  "a": 64.36,
  "b": 67.1,
  "m": "Bir insana gerek, [ihtiyaç] var burada."
 },
 {
  "a": 67.1,
  "b": 70.68,
  "m": "İşte ben öyle bir insana denk geldim, [Allah denk getirdi.]"
 },
 {
  "a": 70.68,
  "b": 73.3,
  "m": "Sonra [bakışınız] değişiyor."
 },
 {
  "a": 73.3,
  "b": 75.9,
  "m": "O Allah’ı koymaya çalıştığınız yer var ya,"
 },
 {
  "a": 75.9,
  "b": 79.3,
  "m": "orayı [biraz biraz] doldurmaya başladığınızı hissederseniz eğer,"
 },
 {
  "a": 79.34,
  "b": 81.98,
  "m": "[dertleriniz] değişiyor ilk önce zaten."
 },
 {
  "a": 82.0,
  "b": 86.85,
  "m": "O yola girdiğinizde “[Bir yol buldum]” diyorsanız eğer,"
 },
 {
  "a": 86.86,
  "b": 89.95,
  "m": "ilk belirtisi, dertleriniz [değişir.]"
 },
 {
  "a": 90.8,
  "b": 93.53,
  "m": "Eskiden çok dert edip “keşke, [keşke]”,"
 },
 {
  "a": 93.54,
  "b": 95.75,
  "m": "“şu da bu da” dediğin şeylerin hepsi [hikâye] oluyor."
 },
 {
  "a": 96.28,
  "b": 98.4,
  "m": "Başka bir şeyin [peşine] düşüyorsunuz."
 },
 {
  "a": 98.41,
  "b": 99.6,
  "m": "O hiç [bitmiyor.]"
 },
 {
  "a": 99.66,
  "b": 102.3,
  "m": "Ne kadar bulsanız [arkasını] istiyorsunuz."
 },
 {
  "a": 102.58,
  "b": 104.3,
  "m": "Ne kadar bulsanız [dahası] var."
 },
 {
  "a": 104.66,
  "b": 106.62,
  "m": "Ne zamana kadar? [Ölene kadar.]"
 },
 {
  "a": 106.74,
  "b": 108.4,
  "m": "Ancak öldüğünüzde bitiyor o film."
 },
 {
  "a": 109.08,
  "b": 111.7,
  "m": "Fakat bunu [ararken,]"
 },
 {
  "a": 111.72,
  "b": 115.1,
  "m": "benim için söylemiyorum, olan insanlar için söylüyorum,"
 },
 {
  "a": 115.12,
  "b": 117.85,
  "m": "bunu ararken [öyle hâle gelenler] var ki"
 },
 {
  "a": 117.86,
  "b": 122.3,
  "m": "hem [kendine] hem [çevresine] hem bütün [insanlığa]"
 },
 {
  "a": 122.31,
  "b": 126.35,
  "m": "müthiş faydaları olan, müthiş [hizmetleri] olan insanlar;"
 },
 {
  "a": 126.36,
  "b": 129.0,
  "m": "böyle bir model çıkarıyor bu [arayış] ortaya."
 }
];

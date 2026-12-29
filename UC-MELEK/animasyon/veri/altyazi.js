// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Bir", 0.0, 0.06], ["kul", 0.06, 0.38], ["hasta", 0.38, 0.72], ["olduğu", 0.72, 1.1], ["zaman", 1.1, 1.52], ["üç", 1.52, 1.82], ["melek", 1.82, 2.36], ["ona", 2.36, 2.5], ["yaklaşırmış.", 2.5, 3.3], ["Birinci", 3.42, 3.78], ["melek", 3.78, 4.14], ["gelir,", 4.14, 4.42], ["o", 4.44, 4.78], ["kulun", 4.78, 5.24], ["ağzının", 5.24, 5.78], ["tadını", 5.78, 6.28], ["alır.", 6.28, 6.6], ["Hani", 6.68, 6.86], ["hastayken", 6.86, 7.46], ["ağzımızda", 7.46, 8.14], ["bir", 8.14, 8.26], ["tat", 8.26, 8.44], ["olmaz", 8.44, 8.84], ["ya,", 8.84, 9.08], ["tat", 9.08, 9.27], ["alamayız", 9.27, 9.78], ["hiçbir", 9.78, 9.92], ["şeyden.", 9.92, 10.3], ["Bunun", 10.34, 10.48], ["sebebi", 10.48, 10.96], ["bu.", 10.96, 11.1], ["İkinci", 11.18, 11.5], ["melek", 11.5, 11.86], ["gelir,", 11.86, 12.16], ["o", 12.18, 12.46], ["kulun", 12.46, 12.88], ["takatini", 12.88, 13.58], ["alır.", 13.58, 13.92], ["Kolunu", 14.0, 14.52], ["kaldıracak", 14.52, 15.08], ["hâlin", 15.08, 15.56], ["olmaz,", 15.56, 15.82], ["halsizleşirsin,", 15.92, 16.8], ["güçten", 16.86, 17.2], ["düşersin", 17.2, 17.7], ["ya,", 17.7, 17.78], ["sebebi", 17.83, 18.26], ["budur.", 18.26, 18.5], ["Üçüncü", 18.66, 18.96], ["melek", 18.96, 19.3], ["gelir,", 19.3, 19.62], ["o", 19.64, 19.9], ["kulun", 19.9, 20.32], ["günahlarını", 20.32, 21.08], ["alır", 21.08, 21.44], ["diyor.", 21.44, 21.62], ["Ne", 21.82, 22.02], ["zaman", 22.02, 22.32], ["ki", 22.32, 22.52], ["bu", 22.52, 22.7], ["kul", 22.7, 23.06], ["şifaya", 23.06, 23.58], ["kavuşur,", 23.58, 24.14], ["sıhhatine", 24.2, 24.6], ["kavuşur,", 24.6, 25.12], ["o", 25.12, 25.24], ["zaman", 25.24, 25.5], ["birinci", 25.5, 26.12], ["melek", 26.12, 26.5], ["ağzının", 26.5, 27.0], ["tadını", 27.0, 27.42], ["geri", 27.42, 27.78], ["o", 27.78, 28.06], ["kula", 28.06, 28.32], ["iade", 28.32, 28.66], ["eder.", 28.66, 28.96], ["İkinci", 28.96, 29.46], ["melek", 29.46, 29.78], ["gelir,", 29.78, 30.08], ["takatini,", 30.2, 30.88], ["gücünü", 30.96, 31.3], ["o", 31.3, 31.38], ["kula", 31.38, 31.7], ["iade", 31.7, 32.12], ["eder.", 32.12, 32.42], ["Fakat", 32.43, 32.82], ["üçüncü", 32.82, 33.26], ["melek", 33.26, 33.7], ["günahları", 33.71, 34.28], ["o", 34.28, 34.38], ["kula", 34.38, 34.76], ["geri", 34.76, 34.96], ["iade", 34.96, 35.54], ["etmekte", 35.54, 36.08], ["tereddüt", 36.08, 36.56], ["eder", 36.56, 36.7], ["ve", 36.72, 36.92], ["Cenâb-ı", 36.92, 37.34], ["Hakk’a", 37.34, 37.62], ["arz", 37.62, 37.88], ["eder.", 37.88, 38.02], ["Cenâb-ı", 38.2, 38.58], ["Hak", 38.58, 38.66], ["da", 38.66, 38.8], ["der", 38.8, 39.02], ["ki:", 39.02, 39.26], ["“Kulumun", 39.3, 39.68], ["günahlarını", 39.68, 40.4], ["bir", 40.4, 40.76], ["kere", 40.76, 41.2], ["ondan", 41.2, 41.4], ["aldıktan", 41.4, 42.28], ["sonra", 42.28, 42.56], ["ona", 42.58, 42.86], ["geri", 42.86, 43.18], ["yüklemek", 43.18, 43.8], ["benim", 43.8, 44.16], ["şanıma", 44.16, 44.8], ["yakışmaz.", 44.8, 45.38], ["O", 45.4, 45.52], ["kulumun", 45.52, 45.98], ["günahlarını", 45.98, 46.42], ["affediyorum.”", 46.42, 47.02], ["İşte", 47.12, 47.3], ["hastayken", 47.3, 48.06], ["eğer", 48.06, 48.5], ["isyan", 48.5, 48.86], ["etmez", 48.86, 49.22], ["de", 49.22, 49.38], ["güzelce", 49.4, 49.9], ["sabredersek", 49.9, 50.68], ["hastalık", 50.69, 51.5], ["günahlarımıza", 51.5, 52.22], ["kefaret", 52.22, 52.86], ["oluyor.", 52.86, 53.04], ["Ermiş", 53.26, 53.54], ["ağacın", 53.54, 53.94], ["silkelendiğinde", 53.94, 54.78], ["meyvelerini", 54.78, 55.46], ["dökmesi", 55.47, 55.9], ["gibi", 55.9, 56.2], ["günahlarımız", 56.2, 56.82], ["dökülüyor.", 56.82, 57.32], ["O", 57.35, 57.48], ["yüzden", 57.48, 57.64], ["ne", 57.64, 57.86], ["diyor", 57.86, 58.04], ["üstad?", 58.04, 58.48], ["“Hastalık", 58.54, 59.1], ["sabun", 59.1, 59.52], ["gibidir.", 59.52, 59.96], ["Günahların", 59.96, 60.52], ["kirlerini", 60.52, 61.24], ["yıkar,", 61.24, 61.76], ["temizler.”", 61.76, 62.24]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.52,
  "m": "Bir kul [hasta] olduğu zaman"
 },
 {
  "a": 1.52,
  "b": 3.32,
  "m": "[üç melek] ona yaklaşırmış."
 },
 {
  "a": 3.4,
  "b": 4.44,
  "m": "[Birinci melek] gelir,"
 },
 {
  "a": 4.44,
  "b": 6.62,
  "m": "o kulun ağzının [tadını alır.]"
 },
 {
  "a": 6.66,
  "b": 9.07,
  "m": "Hani hastayken ağzımızda bir [tat olmaz] ya,"
 },
 {
  "a": 9.08,
  "b": 10.31,
  "m": "[tat alamayız] hiçbir şeyden."
 },
 {
  "a": 10.33,
  "b": 11.12,
  "m": "Bunun [sebebi bu.]"
 },
 {
  "a": 11.16,
  "b": 12.17,
  "m": "[İkinci melek] gelir,"
 },
 {
  "a": 12.18,
  "b": 13.94,
  "m": "o kulun [takatini alır.]"
 },
 {
  "a": 13.96,
  "b": 15.86,
  "m": "[Kolunu kaldıracak] hâlin olmaz,"
 },
 {
  "a": 15.9,
  "b": 17.76,
  "m": "[halsizleşirsin,] güçten düşersin ya,"
 },
 {
  "a": 17.83,
  "b": 18.54,
  "m": "sebebi [budur.]"
 },
 {
  "a": 18.62,
  "b": 19.63,
  "m": "[Üçüncü melek] gelir,"
 },
 {
  "a": 19.64,
  "b": 21.66,
  "m": "o kulun [günahlarını] alır diyor."
 },
 {
  "a": 21.78,
  "b": 24.16,
  "m": "Ne zaman ki bu kul [şifaya] kavuşur,"
 },
 {
  "a": 24.17,
  "b": 25.11,
  "m": "[sıhhatine] kavuşur,"
 },
 {
  "a": 25.12,
  "b": 28.95,
  "m": "o zaman birinci melek ağzının [tadını geri] o kula iade eder."
 },
 {
  "a": 28.96,
  "b": 30.1,
  "m": "[İkinci melek] gelir,"
 },
 {
  "a": 30.15,
  "b": 32.42,
  "m": "takatini, [gücünü] o kula iade eder."
 },
 {
  "a": 32.43,
  "b": 33.7,
  "m": "Fakat [üçüncü melek]"
 },
 {
  "a": 33.71,
  "b": 36.71,
  "m": "günahları o kula geri iade etmekte [tereddüt] eder"
 },
 {
  "a": 36.72,
  "b": 38.06,
  "m": "ve [Cenâb-ı Hakk’a] arz eder."
 },
 {
  "a": 38.16,
  "b": 39.28,
  "m": "Cenâb-ı Hak da [der ki:]"
 },
 {
  "a": 39.3,
  "b": 42.57,
  "m": "“Kulumun günahlarını [bir kere] ondan aldıktan sonra"
 },
 {
  "a": 42.58,
  "b": 45.34,
  "m": "ona geri yüklemek benim [şanıma yakışmaz.]"
 },
 {
  "a": 45.4,
  "b": 47.06,
  "m": "O kulumun günahlarını [affediyorum.”]"
 },
 {
  "a": 47.1,
  "b": 49.39,
  "m": "İşte hastayken eğer [isyan etmez] de"
 },
 {
  "a": 49.4,
  "b": 50.68,
  "m": "güzelce [sabredersek]"
 },
 {
  "a": 50.69,
  "b": 53.1,
  "m": "hastalık günahlarımıza [kefaret] oluyor."
 },
 {
  "a": 53.2,
  "b": 55.46,
  "m": "Ermiş ağacın silkelendiğinde [meyvelerini]"
 },
 {
  "a": 55.47,
  "b": 57.28,
  "m": "dökmesi gibi [günahlarımız dökülüyor.]"
 },
 {
  "a": 57.35,
  "b": 58.5,
  "m": "O yüzden ne diyor [üstad?]"
 },
 {
  "a": 58.52,
  "b": 59.95,
  "m": "“Hastalık [sabun] gibidir."
 },
 {
  "a": 59.96,
  "b": 62.3,
  "m": "Günahların kirlerini [yıkar, temizler.”]"
 }
];

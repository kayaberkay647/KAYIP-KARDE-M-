// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["İhram", 0.0, 0.18], ["demek,", 0.18, 0.34], ["kefen", 0.34, 0.78], ["demek.", 0.78, 1.0], ["Şimdi", 1.12, 1.28], ["biz", 1.28, 1.44], ["Kâbe'ye", 1.44, 1.86], ["gideceğiz,", 1.86, 2.2], ["hepimiz", 2.28, 2.62], ["ihramlarımızı", 2.62, 3.16], ["giyeceğiz,", 3.16, 3.56], ["hepimiz", 3.68, 4.04], ["eşit", 4.04, 4.3], ["olacağız.", 4.3, 4.56], ["Makam,", 4.74, 5.14], ["mal,", 5.14, 5.46], ["mülk,", 5.58, 5.92], ["şöhret", 5.94, 6.34], ["geçmiyor.", 6.34, 6.88], ["Tıraşlarımız", 7.02, 7.46], ["olduğumuz", 7.46, 7.88], ["zaman", 7.88, 8.12], ["işte", 8.12, 8.42], ["hepimiz", 8.42, 8.84], ["aynı", 8.84, 9.1], ["olacak.", 9.1, 9.38], ["Üstünlük", 9.52, 9.92], ["neyde", 9.92, 9.98], ["olacak?", 9.98, 10.14], ["Takvada.", 10.42, 10.86], ["Peki", 10.88, 11.2], ["neden", 11.2, 11.46], ["tıraş", 11.46, 11.86], ["oluyoruz?", 11.86, 12.24], ["Allah'ın", 12.38, 12.74], ["bizim", 12.74, 12.84], ["saçlarımızı", 12.84, 13.26], ["kesmemize", 13.26, 13.62], ["ihtiyacı", 13.62, 13.94], ["var", 13.94, 14.08], ["mı?", 14.08, 14.2], ["Niye", 14.34, 14.5], ["saçlarımızı", 14.5, 15.04], ["kazıtıyoruz?", 15.04, 15.5], ["Allah'ın", 15.68, 16.02], ["Resulü'ne", 16.02, 16.42], ["sahabe", 16.42, 16.84], ["geliyor.", 16.84, 17.02], ["“Ey", 17.18, 17.26], ["Allah'ın", 17.26, 17.56], ["Resulü”", 17.56, 17.84], ["diyor,", 17.84, 18.1], ["“biz", 18.1, 18.22], ["ihramdan", 18.22, 18.7], ["çıkacağız,", 18.7, 19.1], ["umremizi", 19.22, 19.58], ["tamamladık,", 19.58, 20.16], ["saçımızı", 20.16, 20.56], ["kısaltsak", 20.56, 21.1], ["olur", 21.1, 21.26], ["mu?”", 21.26, 21.38], ["diyor.", 21.38, 21.54], ["Resulullah", 21.68, 22.0], ["ne", 22.0, 22.08], ["diyor,", 22.08, 22.22], ["sallallahu", 22.22, 22.46], ["aleyhi", 22.46, 22.51], ["ve", 22.5, 22.55], ["sellem?", 22.52, 22.66], ["“Kazıtana", 22.74, 23.1], ["rahmet", 23.1, 23.42], ["olsun.”", 23.42, 23.64], ["Sahabe", 23.88, 24.32], ["bir", 24.32, 24.42], ["daha", 24.42, 24.54], ["soruyor.", 24.54, 24.86], ["“Kazıtana", 24.86, 25.3], ["rahmet", 25.3, 25.64], ["olsun”", 25.64, 25.86], ["diyor.", 25.86, 26.06], ["Sahabe", 26.1, 26.52], ["bir", 26.52, 26.64], ["daha", 26.64, 26.82], ["soruyor.", 26.82, 27.2], ["“Kazıtana", 27.24, 27.68], ["rahmet", 27.68, 28.06], ["olsun”", 28.06, 28.28], ["diyor.", 28.28, 28.48], ["Sahabe", 28.6, 28.88], ["durmuyor,", 28.88, 29.24], ["bir", 29.24, 29.4], ["daha", 29.4, 29.58], ["soruyor.", 29.58, 29.9], ["“Kısaltana", 29.98, 30.46], ["da", 30.46, 30.58], ["rahmet", 30.58, 30.82], ["olsun”", 30.82, 31.0], ["diyor.", 31.0, 31.16], ["Mesajı", 31.16, 31.56], ["aldınız", 31.56, 31.8], ["mı", 31.8, 31.9], ["erkekler?", 31.9, 32.26], ["Mekke'de", 32.36, 32.76], ["göreceğim", 32.76, 33.06], ["sizi.", 33.06, 33.24], ["Peki", 33.44, 33.62], ["neden", 33.62, 33.8], ["saçımızı", 33.8, 34.24], ["kesiyoruz?", 34.24, 34.66], ["“Ya", 34.9, 35.0], ["Rabbi,", 35.0, 35.3], ["saçlarım", 35.3, 36.14], ["adedince", 36.14, 36.66], ["günahlarımı", 36.66, 37.28], ["bağışladın", 37.28, 37.88], ["ya,", 37.88, 37.96], ["sana", 38.0, 38.16], ["feda", 38.16, 38.58], ["olsun", 38.58, 38.76], ["saçım.", 38.76, 39.18], ["Sana", 39.24, 39.48], ["bütün", 39.48, 39.74], ["saçlarım", 39.74, 40.3], ["feda", 40.3, 40.62], ["olsun.”", 40.62, 40.78], ["Benim", 41.0, 41.2], ["peygamberimin", 41.2, 41.9], ["ömründe", 41.9, 42.42], ["dört", 42.42, 42.78], ["umresi,", 42.78, 43.16], ["bir", 43.16, 43.26], ["haccı", 43.26, 43.66], ["vardır.", 43.66, 43.8], ["Bütün", 43.96, 44.38], ["hepsinde", 44.38, 44.9], ["saçlarını", 44.9, 45.32], ["kazıtmıştır.", 45.32, 45.88], ["Aldınız", 46.04, 46.28], ["mı", 46.28, 46.4], ["mesajı?", 46.4, 46.66], ["Kazıtmak,", 46.96, 47.44], ["makineyle", 47.44, 47.88], ["sıfıra", 47.88, 48.22], ["vurmak", 48.22, 48.48], ["değil,", 48.48, 48.64], ["ustura", 48.88, 49.36], ["ile", 49.36, 49.5], ["kazıtmaktır.", 49.5, 50.16], ["“He", 50.3, 50.42], ["hocam,", 50.42, 51.0], ["ben", 51.0, 51.2], ["devlet", 51.2, 51.62], ["memuruyum,", 51.62, 52.14], ["benim", 52.15, 52.36], ["mazeretim", 52.36, 52.98], ["var”,", 52.98, 53.1], ["ona", 53.1, 53.24], ["bir", 53.24, 53.38], ["şey", 53.38, 53.52], ["diyemem.", 53.52, 53.82], ["Ama", 53.85, 54.1], ["yoksa", 54.1, 54.52], ["kazıtın.", 54.52, 54.86], ["Allah'a", 54.88, 55.5], ["feda", 55.5, 55.86], ["edin.", 55.86, 56.1], ["O", 56.16, 56.34], ["saçı", 56.34, 56.6], ["veren", 56.6, 56.86], ["kim?", 56.86, 57.0], ["Allah.", 57.08, 57.34], ["Bir", 57.46, 57.64], ["ay", 57.64, 57.82], ["sonra", 57.82, 57.98], ["gene", 57.98, 58.18], ["gelecek.", 58.18, 58.5], ["Peki", 58.66, 58.86], ["bayanlar", 58.86, 59.34], ["ne", 59.34, 59.46], ["yapacak?", 59.46, 59.74], ["Bir", 59.8, 59.98], ["parmak", 59.98, 60.6], ["boğumu", 60.6, 60.94], ["kendi", 60.94, 61.18], ["saçlarını", 61.18, 61.84], ["kesecekler.", 61.84, 62.44], ["Ve", 62.58, 62.78], ["o", 62.78, 62.96], ["saçı", 62.96, 63.46], ["peçeteye,", 63.46, 64.02], ["mendile", 64.12, 64.62], ["sarıp", 64.62, 64.96], ["öyle", 64.96, 65.22], ["atacaklar.", 65.22, 65.78], ["Çünkü", 65.84, 66.04], ["Allah", 66.04, 66.44], ["kadının", 66.44, 67.1], ["saçına", 67.1, 67.56], ["bu", 67.56, 67.72], ["kadar", 67.72, 68.0], ["değer", 68.0, 68.2], ["veriyor.", 68.2, 68.48], ["Ne", 68.6, 68.76], ["demek", 68.76, 68.9], ["istediğimi", 68.9, 69.22], ["anladınız", 69.22, 69.54], ["değil", 69.54, 69.64], ["mi?", 69.64, 69.72], ["Kadının", 69.76, 70.1], ["saçı", 70.1, 70.42], ["bu", 70.42, 70.48], ["kadar", 70.48, 70.72], ["değerli.", 70.72, 70.94]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.06,
  "m": "İhram demek, [kefen demek.]"
 },
 {
  "a": 1.1,
  "b": 2.22,
  "m": "Şimdi biz [Kâbe'ye] gideceğiz,"
 },
 {
  "a": 2.26,
  "b": 3.6,
  "m": "hepimiz [ihramlarımızı] giyeceğiz,"
 },
 {
  "a": 3.66,
  "b": 4.6,
  "m": "hepimiz [eşit] olacağız."
 },
 {
  "a": 4.7,
  "b": 6.9,
  "m": "[Makam, mal, mülk, şöhret] geçmiyor."
 },
 {
  "a": 7.0,
  "b": 9.42,
  "m": "Tıraşlarımız olduğumuz zaman işte [hepimiz aynı] olacak."
 },
 {
  "a": 9.5,
  "b": 10.87,
  "m": "Üstünlük neyde olacak? [Takvada.]"
 },
 {
  "a": 10.88,
  "b": 12.3,
  "m": "Peki [neden tıraş] oluyoruz?"
 },
 {
  "a": 12.36,
  "b": 14.24,
  "m": "Allah'ın bizim saçlarımızı kesmemize [ihtiyacı var mı?]"
 },
 {
  "a": 14.3,
  "b": 15.56,
  "m": "Niye saçlarımızı [kazıtıyoruz?]"
 },
 {
  "a": 15.66,
  "b": 17.08,
  "m": "Allah'ın Resulü'ne [sahabe geliyor.]"
 },
 {
  "a": 17.14,
  "b": 19.14,
  "m": "“Ey Allah'ın Resulü” diyor, “biz [ihramdan çıkacağız,]"
 },
 {
  "a": 19.2,
  "b": 21.6,
  "m": "umremizi tamamladık, [saçımızı kısaltsak] olur mu?” diyor."
 },
 {
  "a": 21.66,
  "b": 22.7,
  "m": "Resulullah [ne diyor,] sallallahu aleyhi ve sellem?"
 },
 {
  "a": 22.72,
  "b": 23.7,
  "m": "“[Kazıtana] rahmet olsun.”"
 },
 {
  "a": 23.84,
  "b": 24.84,
  "m": "Sahabe [bir daha] soruyor."
 },
 {
  "a": 24.85,
  "b": 26.08,
  "m": "“[Kazıtana] rahmet olsun” diyor."
 },
 {
  "a": 26.09,
  "b": 27.22,
  "m": "Sahabe [bir daha] soruyor."
 },
 {
  "a": 27.23,
  "b": 28.5,
  "m": "“[Kazıtana] rahmet olsun” diyor."
 },
 {
  "a": 28.58,
  "b": 29.92,
  "m": "Sahabe [durmuyor,] bir daha soruyor."
 },
 {
  "a": 29.96,
  "b": 31.15,
  "m": "“[Kısaltana da] rahmet olsun” diyor."
 },
 {
  "a": 31.16,
  "b": 32.3,
  "m": "[Mesajı] aldınız mı erkekler?"
 },
 {
  "a": 32.34,
  "b": 33.28,
  "m": "[Mekke'de] göreceğim sizi."
 },
 {
  "a": 33.42,
  "b": 34.7,
  "m": "Peki [neden] saçımızı kesiyoruz?"
 },
 {
  "a": 34.88,
  "b": 37.96,
  "m": "“Ya Rabbi, saçlarım adedince [günahlarımı bağışladın] ya,"
 },
 {
  "a": 38.0,
  "b": 39.2,
  "m": "sana [feda olsun] saçım."
 },
 {
  "a": 39.22,
  "b": 40.84,
  "m": "Sana [bütün saçlarım] feda olsun.”"
 },
 {
  "a": 40.98,
  "b": 43.84,
  "m": "Benim peygamberimin ömründe [dört umresi, bir haccı] vardır."
 },
 {
  "a": 43.94,
  "b": 45.9,
  "m": "Bütün hepsinde [saçlarını kazıtmıştır.]"
 },
 {
  "a": 46.02,
  "b": 46.7,
  "m": "Aldınız mı [mesajı?]"
 },
 {
  "a": 46.94,
  "b": 48.7,
  "m": "Kazıtmak, makineyle [sıfıra vurmak değil,]"
 },
 {
  "a": 48.86,
  "b": 50.18,
  "m": "[ustura ile] kazıtmaktır."
 },
 {
  "a": 50.28,
  "b": 52.12,
  "m": "“He hocam, [ben devlet memuruyum,]"
 },
 {
  "a": 52.15,
  "b": 53.84,
  "m": "benim [mazeretim var”,] ona bir şey diyemem."
 },
 {
  "a": 53.85,
  "b": 54.87,
  "m": "Ama yoksa [kazıtın.]"
 },
 {
  "a": 54.88,
  "b": 56.12,
  "m": "[Allah'a] feda edin."
 },
 {
  "a": 56.14,
  "b": 57.36,
  "m": "O saçı veren kim? [Allah.]"
 },
 {
  "a": 57.44,
  "b": 58.54,
  "m": "[Bir ay sonra] gene gelecek."
 },
 {
  "a": 58.64,
  "b": 59.76,
  "m": "Peki [bayanlar] ne yapacak?"
 },
 {
  "a": 59.8,
  "b": 62.46,
  "m": "[Bir parmak boğumu] kendi saçlarını kesecekler."
 },
 {
  "a": 62.56,
  "b": 65.8,
  "m": "Ve o saçı [peçeteye, mendile] sarıp öyle atacaklar."
 },
 {
  "a": 65.82,
  "b": 68.5,
  "m": "Çünkü Allah [kadının saçına] bu kadar değer veriyor."
 },
 {
  "a": 68.58,
  "b": 69.73,
  "m": "Ne demek istediğimi [anladınız] değil mi?"
 },
 {
  "a": 69.75,
  "b": 71.2,
  "m": "[Kadının saçı] bu kadar değerli."
 }
];

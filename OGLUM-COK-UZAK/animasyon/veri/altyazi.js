// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["11", 0.0, 0.1], ["yaşındayım,", 0.1, 0.8], ["İstanbul'a", 0.8, 1.6], ["taşındık,", 1.6, 2.1], ["şok", 2.1, 3.14], ["oldum.", 3.14, 3.48], ["Yani", 3.48, 3.72], ["İstanbul'a", 3.72, 4.26], ["taşınıp", 4.26, 4.58], ["konuşamıyorum", 4.58, 5.14], ["falan.", 5.34, 5.56], ["İlk", 5.56, 5.92], ["yaz", 5.92, 6.18], ["Mardin'e", 6.18, 6.62], ["geri", 6.62, 6.76], ["döndüm.", 6.76, 7.08], ["Dayımla", 7.08, 7.8], ["Mardin'de", 7.8, 8.56], ["bir", 8.56, 8.66], ["televizyonda", 8.66, 9.52], ["bir", 9.52, 9.72], ["şey", 9.72, 9.82], ["izliyoruz,", 9.82, 10.16], ["tek", 10.16, 10.24], ["kanal", 10.24, 10.38], ["var", 10.38, 10.52], ["sadece.", 10.52, 10.84], ["Çok", 10.84, 11.38], ["güzel", 11.38, 11.78], ["bir", 11.78, 11.96], ["görüntü,", 11.96, 12.36], ["yabancı", 12.36, 12.88], ["bir", 12.88, 13.0], ["film.", 13.0, 13.24], ["Dedim", 13.24, 13.84], ["ki:", 13.84, 13.92], ["“Dayı,", 13.92, 14.14], ["çok", 14.14, 14.42], ["güzel", 14.42, 14.82], ["değil", 14.82, 15.0], ["mi?", 15.0, 15.12], ["İnsan", 15.12, 15.36], ["keşke", 15.36, 15.76], ["gitse.”", 15.76, 16.18], ["Dedi", 16.3, 16.48], ["ki:", 16.48, 16.62], ["“Oğlum,", 16.62, 16.8], ["çok", 16.8, 17.12], ["uzak.”", 17.12, 17.66], ["dedi.", 17.66, 18.32], ["Doğal", 18.35, 19.26], ["olarak.", 19.26, 19.42], ["15", 19.42, 19.86], ["yaşında", 19.86, 20.28], ["fabrikada", 20.28, 20.72], ["çalışırken", 20.72, 21.46], ["gece", 21.46, 22.06], ["eve", 22.06, 22.22], ["gittim,", 22.22, 22.54], ["yerel", 22.54, 22.76], ["bir", 22.76, 22.9], ["radyo", 22.9, 23.16], ["var.", 23.16, 23.3], ["Kimseyle", 23.3, 23.8], ["konuşamıyorum", 23.8, 24.42], ["falan.", 24.42, 24.6], ["“Canlı", 24.6, 25.06], ["telefon", 25.06, 25.28], ["bağlantısı”", 25.28, 25.84], ["dediler,", 25.84, 26.14], ["“kuralım.”", 26.14, 26.48], ["Ben", 26.48, 26.82], ["de", 26.82, 27.04], ["hani", 27.04, 27.09], ["karşımda", 27.04, 27.64], ["biri", 27.64, 27.76], ["yok,", 27.76, 27.88], ["konuşayım", 27.88, 28.2], ["istedim.", 28.2, 28.48], ["Açtım,", 28.56, 28.68], ["dediler", 28.68, 28.94], ["ki:", 28.94, 29.06], ["“Hayalin", 29.06, 29.44], ["ne?”", 29.44, 29.6], ["Vallahi", 29.92, 30.32], ["niye", 30.32, 30.56], ["dediğimi", 30.56, 30.9], ["bilmiyorum:", 30.9, 31.16], ["“Kendi", 31.42, 31.74], ["orkestramla,", 31.74, 32.5], ["bin", 32.5, 32.72], ["kişi", 32.72, 32.98], ["önünde", 32.98, 33.54], ["kendi", 33.54, 33.76], ["şiirlerimi", 33.76, 34.2], ["okumak”", 34.2, 34.52], ["dedim.", 34.52, 34.68], ["“O", 34.82, 34.94], ["zaman", 34.94, 35.12], ["yazıyor", 35.12, 35.44], ["muydun?”", 35.44, 35.66], ["Yok.", 35.72, 35.88], ["Şiir,", 36.76, 37.16], ["kitap", 37.16, 37.56], ["okumuyordum", 38.08, 38.48], ["bile.", 38.48, 38.66], ["Hiçbir", 38.78, 39.18], ["şey", 39.18, 39.3], ["yok.", 39.3, 39.42], ["Niye", 39.42, 39.58], ["söyledim", 39.58, 39.92], ["de", 39.92, 39.98], ["bilmiyorum.", 39.98, 40.14], ["Yıllar", 40.42, 40.8], ["geçti,", 40.8, 41.08], ["bir", 41.28, 41.44], ["yerdeyim.", 41.44, 42.0], ["Arkamda", 42.2, 42.6], ["orkestra,", 42.6, 42.96], ["şiir", 43.04, 43.24], ["okuyorum,", 43.24, 43.52], ["manzaraya", 43.58, 43.98], ["bakıyorum:", 43.98, 44.28], ["“Allah'ım,", 44.38, 44.76], ["ya", 44.76, 44.88], ["Rabb'im!”", 44.88, 45.12], ["O", 45.3, 45.44], ["televizyonda", 45.44, 45.84], ["gördüğüm", 45.84, 46.2], ["manzara", 46.2, 46.48], ["var", 46.48, 46.6], ["ya,", 46.6, 46.76], ["Avustralya'da", 47.0, 47.4], ["bir", 47.4, 47.52], ["yer.", 47.52, 47.64], ["Tam", 48.1, 48.5], ["onun", 48.5, 48.67], ["oradayım.", 48.67, 49.0], ["Arkamda", 49.46, 49.86], ["orkestra.", 49.86, 50.24], ["“Uzak", 50.44, 50.74], ["olan", 50.74, 50.88], ["yer.”", 50.88, 51.0], ["Uzak", 51.1, 51.5], ["olan", 51.5, 51.68], ["yer.", 51.68, 51.92], ["“Oğlum,", 52.18, 52.58], ["çok", 52.58, 52.86], ["uzak.”", 52.86, 53.34], ["“İnsan", 53.48, 53.68], ["keşke", 53.68, 54.28], ["gitse.”", 54.28, 54.64], ["Uzak", 54.64, 55.06], ["değil.", 55.06, 55.3]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.1,
  "m": "11 yaşındayım, [İstanbul'a] taşındık,"
 },
 {
  "a": 2.101,
  "b": 3.48,
  "m": "[şok oldum.]"
 },
 {
  "a": 3.481,
  "b": 5.5,
  "m": "Yani İstanbul'a taşınıp [konuşamıyorum] falan."
 },
 {
  "a": 5.56,
  "b": 7.08,
  "m": "İlk yaz [Mardin'e] geri döndüm."
 },
 {
  "a": 7.081,
  "b": 10.12,
  "m": "Dayımla Mardin'de bir [televizyonda] bir şey izliyoruz,"
 },
 {
  "a": 10.161,
  "b": 10.84,
  "m": "tek kanal var sadece."
 },
 {
  "a": 10.841,
  "b": 13.24,
  "m": "[Çok güzel] bir görüntü, yabancı bir film."
 },
 {
  "a": 13.241,
  "b": 15.12,
  "m": "Dedim ki: “Dayı, [çok güzel] değil mi?"
 },
 {
  "a": 15.121,
  "b": 16.2,
  "m": "[İnsan keşke gitse.]”"
 },
 {
  "a": 16.301,
  "b": 18.3,
  "m": "Dedi ki: “[Oğlum, çok uzak.]” dedi."
 },
 {
  "a": 18.35,
  "b": 21.46,
  "m": "Doğal olarak. 15 yaşında [fabrikada] çalışırken"
 },
 {
  "a": 21.461,
  "b": 23.3,
  "m": "gece eve gittim, yerel bir [radyo] var."
 },
 {
  "a": 23.301,
  "b": 24.58,
  "m": "[Kimseyle] konuşamıyorum falan."
 },
 {
  "a": 24.581,
  "b": 26.48,
  "m": "“[Canlı telefon bağlantısı]” dediler, “kuralım.”"
 },
 {
  "a": 26.481,
  "b": 28.5,
  "m": "Ben de hani karşımda [biri yok,] konuşayım istedim."
 },
 {
  "a": 28.501,
  "b": 29.68,
  "m": "Açtım, dediler ki: “[Hayalin ne?]”"
 },
 {
  "a": 29.9,
  "b": 31.2,
  "m": "Vallahi niye dediğimi bilmiyorum:"
 },
 {
  "a": 31.4,
  "b": 33.54,
  "m": "“[Kendi orkestramla,] bin kişi önünde"
 },
 {
  "a": 33.541,
  "b": 34.74,
  "m": "[kendi şiirlerimi] okumak” dedim."
 },
 {
  "a": 34.8,
  "b": 35.68,
  "m": "“O zaman yazıyor muydun?”"
 },
 {
  "a": 35.7,
  "b": 36.2,
  "m": "[Yok.]"
 },
 {
  "a": 36.7,
  "b": 38.7,
  "m": "[Şiir, kitap] okumuyordum bile."
 },
 {
  "a": 38.75,
  "b": 40.2,
  "m": "Hiçbir şey yok. Niye söyledim de bilmiyorum."
 },
 {
  "a": 40.38,
  "b": 42.05,
  "m": "[Yıllar geçti,] bir yerdeyim."
 },
 {
  "a": 42.15,
  "b": 43.55,
  "m": "Arkamda [orkestra,] şiir okuyorum,"
 },
 {
  "a": 43.56,
  "b": 45.2,
  "m": "manzaraya bakıyorum: “[Allah'ım, ya Rabb'im!]”"
 },
 {
  "a": 45.25,
  "b": 46.8,
  "m": "O [televizyonda] gördüğüm manzara var ya,"
 },
 {
  "a": 46.95,
  "b": 47.7,
  "m": "Avustralya'da bir yer."
 },
 {
  "a": 48.05,
  "b": 49.05,
  "m": "Tam [onun oradayım.]"
 },
 {
  "a": 49.4,
  "b": 50.3,
  "m": "Arkamda [orkestra.]"
 },
 {
  "a": 50.4,
  "b": 51.03,
  "m": "“Uzak olan yer.”"
 },
 {
  "a": 51.05,
  "b": 52.0,
  "m": "[Uzak] olan yer."
 },
 {
  "a": 52.12,
  "b": 53.36,
  "m": "“Oğlum, [çok uzak.]”"
 },
 {
  "a": 53.361,
  "b": 54.64,
  "m": "“İnsan keşke gitse.”"
 },
 {
  "a": 54.641,
  "b": 55.5,
  "m": "[Uzak değil.]"
 }
];

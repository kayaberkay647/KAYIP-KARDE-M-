// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Düşün,", 0.0, 0.22], ["bir", 0.22, 0.34], ["gün", 0.34, 0.48], ["uçağa", 0.48, 0.76], ["binmişsin.", 0.76, 1.18], ["Etrafı", 1.36, 1.94], ["seyrediyorsun.", 1.94, 2.4], ["Kapıyı", 2.64, 3.1], ["açmışlar.", 3.1, 3.8], ["Uçak", 3.88, 4.36], ["havadayken", 4.36, 4.82], ["birilerini", 4.82, 5.34], ["içeri", 5.34, 5.64], ["alıyorlar.", 5.64, 5.9], ["Diğer", 6.12, 6.34], ["kapıyı", 6.34, 6.66], ["da", 6.66, 6.76], ["açmışlar.", 6.76, 7.34], ["Uçaktan", 7.36, 7.86], ["birilerini", 7.86, 8.26], ["sırayla", 8.26, 8.62], ["aşağı", 8.62, 8.84], ["atıyorlar.", 8.84, 9.14], ["O", 9.36, 9.44], ["esnada", 9.44, 9.76], ["da", 9.76, 9.88], ["hostes", 9.88, 10.18], ["geliyor:", 10.18, 10.36], ["“Buyurun", 10.68, 10.94], ["efendim,", 10.94, 11.12], ["tabletiniz.", 11.12, 11.76], ["Oyun", 11.98, 12.3], ["oynayın,", 12.3, 12.7], ["film", 12.7, 12.88], ["izleyin,", 12.88, 13.32], ["eğlenin.”", 13.32, 13.66], ["diyor.", 13.66, 13.8], ["Eğlenebilir", 13.88, 14.18], ["misin", 14.18, 14.34], ["böyle", 14.34, 14.54], ["bir", 14.54, 14.7], ["durumda?", 14.7, 14.94], ["Mümkün", 15.1, 15.62], ["değil,", 15.62, 15.78], ["değil", 15.78, 15.92], ["mi?", 15.92, 16.0], ["Bakın,", 16.12, 16.7], ["bir", 16.7, 16.92], ["anda", 16.92, 17.28], ["gözümüzü", 17.28, 17.96], ["açtık", 17.96, 18.28], ["ve", 18.3, 18.44], ["bir", 18.44, 18.52], ["uçağa", 18.52, 18.92], ["bindirildik.", 18.92, 19.46], ["Uçağın", 19.95, 20.41], ["hızı", 20.41, 20.74], ["saatte", 20.74, 21.2], ["108", 21.2, 21.46], ["bin", 21.46, 21.72], ["kilometre.", 21.72, 22.44], ["Dakikalar", 22.68, 23.26], ["seni", 23.26, 23.48], ["ölüme", 23.48, 23.92], ["gönderiyor.", 23.92, 24.38], ["Bir", 24.56, 24.94], ["anda", 24.94, 25.36], ["kolundan", 25.36, 26.5], ["tutup", 26.5, 26.74], ["aşağı", 26.74, 26.96], ["atacaklar.", 26.96, 27.4], ["İnsan:", 27.46, 28.04], ["“Ben", 28.04, 28.26], ["kimim?", 28.26, 28.72], ["Nereden", 29.0, 29.58], ["geldim?", 29.58, 29.9], ["Nereye", 30.0, 30.18], ["gideceğim?", 30.18, 30.6], ["Yani", 30.6, 30.8], ["şu", 30.8, 30.98], ["kapıdan", 30.98, 31.24], ["aşağı", 31.24, 31.54], ["atanları", 31.54, 31.94], ["neden", 31.94, 32.18], ["atıyorlar?”", 32.18, 32.64], ["demesi", 32.64, 33.34], ["gerekir", 33.34, 33.88], ["mi?", 33.88, 33.98], ["Gerekmez", 34.06, 34.72], ["mi?", 34.72, 34.82], ["“Uçağa", 34.92, 35.42], ["bindin;", 35.42, 35.72], ["hemşerim,", 35.8, 36.36], ["nereden", 36.36, 36.9], ["bindin?”", 36.9, 37.2], ["“Bilmiyorum.”", 37.2, 37.5], ["“E,", 37.86, 38.18], ["nereye", 38.18, 38.48], ["gideceksin?”", 38.48, 38.88], ["“Bilmiyorum.”", 38.88, 39.22], ["Bu", 39.34, 39.52], ["adamı", 39.52, 39.82], ["nereye", 39.82, 40.0], ["kaldırırlar?", 40.0, 40.46], ["Tımarhaneye", 40.56, 41.28], ["kaldırırlar.", 41.28, 41.82], ["Bakın,", 41.86, 42.1], ["dünyanın", 42.1, 42.54], ["sultanı", 42.54, 43.08], ["da", 43.08, 43.13], ["olsanız,", 43.1, 43.56], ["toprağın", 43.56, 44.46], ["altında", 44.46, 45.08], ["çürüyüp", 45.08, 45.78], ["hepsine", 45.78, 46.34], ["veda", 46.34, 46.72], ["edeceğiniz", 46.72, 47.24], ["bir", 47.24, 47.4], ["hayatı", 47.4, 47.88], ["düşünmek,", 47.88, 48.24], ["bütün", 48.24, 48.46], ["sultanlığın", 48.46, 49.04], ["sonu", 49.04, 49.3], ["demektir.", 49.3, 49.68], ["Bu", 49.76, 49.96], ["uçaktan", 49.96, 50.86], ["atıldıktan", 50.86, 51.74], ["sonra", 51.74, 52.24], ["Allah'ın", 52.24, 53.06], ["soracağı", 53.06, 53.94], ["bir", 53.94, 54.08], ["hesap", 54.08, 54.58], ["diyarı", 54.58, 54.86], ["var.", 54.86, 55.06], ["Tam", 55.24, 55.6], ["oraya", 55.6, 56.08], ["hazırlık", 56.08, 57.0], ["yapmak", 57.0, 57.48], ["aklın", 57.48, 58.38], ["gereğidir", 58.38, 58.8], ["işte.", 58.8, 59.04]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.3,
  "m": "Düşün, bir gün [uçağa] binmişsin."
 },
 {
  "a": 1.34,
  "b": 2.6,
  "m": "Etrafı [seyrediyorsun.]"
 },
 {
  "a": 2.62,
  "b": 3.8,
  "m": "[Kapıyı] açmışlar."
 },
 {
  "a": 3.86,
  "b": 6.08,
  "m": "Uçak havadayken birilerini [içeri] alıyorlar."
 },
 {
  "a": 6.1,
  "b": 7.3,
  "m": "[Diğer kapıyı] da açmışlar."
 },
 {
  "a": 7.34,
  "b": 9.28,
  "m": "Uçaktan birilerini sırayla [aşağı] atıyorlar."
 },
 {
  "a": 9.36,
  "b": 10.6,
  "m": "O esnada da [hostes] geliyor:"
 },
 {
  "a": 10.66,
  "b": 11.96,
  "m": "“Buyurun efendim, [tabletiniz.]"
 },
 {
  "a": 11.97,
  "b": 13.87,
  "m": "Oyun oynayın, film izleyin, [eğlenin.”] diyor."
 },
 {
  "a": 13.88,
  "b": 15.08,
  "m": "[Eğlenebilir misin] böyle bir durumda?"
 },
 {
  "a": 15.09,
  "b": 16.1,
  "m": "Mümkün [değil,] değil mi?"
 },
 {
  "a": 16.12,
  "b": 18.2,
  "m": "Bakın, bir anda [gözümüzü açtık]"
 },
 {
  "a": 18.3,
  "b": 19.94,
  "m": "ve bir uçağa [bindirildik.]"
 },
 {
  "a": 19.95,
  "b": 22.6,
  "m": "Uçağın hızı saatte [108 bin] kilometre."
 },
 {
  "a": 22.66,
  "b": 24.5,
  "m": "[Dakikalar] seni ölüme gönderiyor."
 },
 {
  "a": 24.54,
  "b": 27.42,
  "m": "Bir anda [kolundan] tutup aşağı atacaklar."
 },
 {
  "a": 27.44,
  "b": 28.96,
  "m": "İnsan: “Ben [kimim?]"
 },
 {
  "a": 28.98,
  "b": 29.96,
  "m": "[Nereden] geldim?"
 },
 {
  "a": 29.98,
  "b": 31.22,
  "m": "[Nereye] gideceğim? Yani şu kapıdan"
 },
 {
  "a": 31.23,
  "b": 32.6,
  "m": "aşağı atanları [neden] atıyorlar?”"
 },
 {
  "a": 32.62,
  "b": 34.0,
  "m": "demesi gerekir mi?"
 },
 {
  "a": 34.02,
  "b": 34.88,
  "m": "[Gerekmez mi?]"
 },
 {
  "a": 34.9,
  "b": 37.18,
  "m": "“Uçağa bindin; hemşerim, [nereden] bindin?”"
 },
 {
  "a": 37.19,
  "b": 37.76,
  "m": "“Bilmiyorum.”"
 },
 {
  "a": 37.84,
  "b": 38.86,
  "m": "“E, [nereye] gideceksin?”"
 },
 {
  "a": 38.87,
  "b": 39.32,
  "m": "“Bilmiyorum.”"
 },
 {
  "a": 39.32,
  "b": 40.5,
  "m": "Bu adamı [nereye] kaldırırlar?"
 },
 {
  "a": 40.54,
  "b": 41.7,
  "m": "[Tımarhaneye] kaldırırlar."
 },
 {
  "a": 41.84,
  "b": 43.5,
  "m": "Bakın, dünyanın [sultanı] da olsanız,"
 },
 {
  "a": 43.54,
  "b": 45.7,
  "m": "toprağın altında çürüyüp"
 },
 {
  "a": 45.74,
  "b": 48.18,
  "m": "hepsine [veda] edeceğiniz bir hayatı düşünmek,"
 },
 {
  "a": 48.22,
  "b": 49.72,
  "m": "bütün sultanlığın [sonu] demektir."
 },
 {
  "a": 49.74,
  "b": 52.2,
  "m": "Bu uçaktan atıldıktan sonra"
 },
 {
  "a": 52.22,
  "b": 55.1,
  "m": "Allah'ın soracağı bir [hesap diyarı] var."
 },
 {
  "a": 55.2,
  "b": 57.4,
  "m": "Tam oraya [hazırlık] yapmak"
 },
 {
  "a": 57.44,
  "b": 59.2,
  "m": "[aklın gereğidir] işte."
 }
];

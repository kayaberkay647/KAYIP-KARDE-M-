// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Devenin", 0.0, 0.46], ["biri", 0.46, 0.62], ["ölüm", 0.62, 0.92], ["döşeğinde", 0.92, 1.32], ["sahibine,", 1.32, 1.8], ["“Otur", 1.8, 2.02], ["masaya,", 2.02, 2.34], ["hesaplaşacağız”", 2.36, 3.06], ["diyor.", 3.06, 3.36], ["Sahibi", 3.58, 3.96], ["de", 3.96, 4.06], ["itiraz", 4.06, 4.36], ["ediyor", 4.36, 4.6], ["tabii.", 4.6, 4.88], ["“Olur", 5.02, 5.26], ["mu?”", 5.26, 5.34], ["diyor.", 5.34, 5.52], ["“Ben", 5.52, 5.66], ["yıllardır", 5.66, 6.2], ["sana", 6.2, 6.36], ["baktım,", 6.36, 7.08], ["yedirdim,", 7.1, 7.6], ["içirdim,", 7.6, 8.08], ["yatırdım.", 8.08, 8.64], ["Neyin", 8.66, 9.0], ["helalleşmesi?”", 9.0, 9.72], ["diyor.", 9.72, 10.0], ["Deve", 10.24, 10.52], ["diyor", 10.52, 10.7], ["ki:", 10.7, 10.92], ["“Günde", 10.92, 11.54], ["20", 11.54, 11.8], ["kilometre", 11.8, 12.44], ["yol", 12.44, 12.6], ["yürüyebilirken", 12.6, 13.44], ["sen", 13.44, 13.64], ["her", 13.64, 13.84], ["gün", 13.84, 14.0], ["40", 14.0, 14.22], ["kilometre", 14.22, 14.74], ["yürüttün", 14.74, 15.14], ["beni.", 15.14, 15.32], ["Buna", 15.48, 15.7], ["dair", 15.7, 16.0], ["bütün", 16.0, 16.18], ["haklarım", 16.18, 16.66], ["helaldir”", 16.66, 17.44], ["diyor.", 17.44, 17.62], ["“Başka?”", 17.72, 18.16], ["“Ben", 18.18, 18.34], ["günde", 18.34, 18.62], ["işte", 18.62, 19.12], ["şu", 19.12, 19.36], ["kadar", 19.36, 19.68], ["arpa,", 19.68, 20.0], ["bu", 20.06, 20.14], ["kadar", 20.14, 20.4], ["su", 20.4, 20.68], ["yemem,", 20.68, 21.36], ["içmem", 21.36, 21.58], ["gerekirken", 21.58, 22.22], ["yarısını", 22.22, 22.78], ["yedirip", 22.78, 23.22], ["içirdin”", 23.22, 23.68], ["diyor.", 23.68, 23.86], ["“O", 23.98, 24.2], ["hakkım", 24.2, 24.54], ["da", 24.54, 24.62], ["sana", 24.62, 24.82], ["helal", 24.82, 25.18], ["olsun”", 25.18, 25.46], ["diyor.", 25.46, 25.7], ["“Başka?”", 25.84, 26.36], ["“100", 26.42, 26.6], ["kilo", 26.6, 26.86], ["yük", 26.86, 27.02], ["taşıyabilirken", 27.02, 27.74], ["200", 27.74, 28.0], ["kilo", 28.0, 28.32], ["yük", 28.32, 28.52], ["yükledin”", 28.52, 28.98], ["diyor.", 28.98, 29.16], ["“Bütün", 29.16, 29.48], ["haklarım", 29.48, 29.94], ["sana", 29.94, 30.08], ["helaldir”", 30.08, 30.66], ["diyor.", 30.66, 30.82], ["“Nedir", 30.94, 31.28], ["hakkın?”", 31.28, 31.62], ["diyor.", 31.62, 31.8], ["“Ben", 31.88, 32.04], ["yolu", 32.04, 32.36], ["bilmeme", 32.36, 32.7], ["rağmen", 32.7, 33.18], ["benim", 33.18, 33.72], ["ipimi", 33.72, 34.06], ["uyuz", 34.06, 34.34], ["bir", 34.34, 34.46], ["eşeğin", 34.46, 34.86], ["yularına", 34.86, 35.3], ["bağladın", 35.3, 35.84], ["ya”", 35.84, 35.94], ["diyor.", 35.94, 36.14], ["“O", 36.32, 36.46], ["hakkımı", 36.46, 36.82], ["sana", 36.82, 37.0], ["helal", 37.0, 37.4], ["etmeyeceğim", 37.4, 37.8], ["işte”", 37.8, 37.98], ["diyor.", 37.98, 38.22], ["Yolu", 38.44, 38.82], ["bilen", 38.82, 39.16], ["devenin", 39.16, 39.64], ["ipi", 39.64, 40.26], ["yol", 40.26, 40.58], ["bilmeyen", 40.58, 41.08], ["uyuz", 41.08, 41.34], ["bir", 41.34, 41.44], ["eşeğin", 41.44, 41.86], ["yularına", 41.86, 42.52], ["bağlanmaz.", 42.52, 43.08]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.78,
  "m": "Devenin biri [ölüm döşeğinde] sahibine,"
 },
 {
  "a": 1.8,
  "b": 3.54,
  "m": "“Otur masaya, [hesaplaşacağız”] diyor."
 },
 {
  "a": 3.58,
  "b": 4.98,
  "m": "Sahibi de [itiraz] ediyor tabii."
 },
 {
  "a": 5.02,
  "b": 5.5,
  "m": "“Olur mu?” diyor."
 },
 {
  "a": 5.52,
  "b": 7.08,
  "m": "“Ben [yıllardır] sana baktım,"
 },
 {
  "a": 7.1,
  "b": 8.62,
  "m": "[yedirdim,] içirdim, yatırdım."
 },
 {
  "a": 8.66,
  "b": 10.2,
  "m": "Neyin [helalleşmesi?”] diyor."
 },
 {
  "a": 10.24,
  "b": 10.9,
  "m": "Deve diyor ki:"
 },
 {
  "a": 10.92,
  "b": 13.42,
  "m": "“Günde [20 kilometre] yol yürüyebilirken"
 },
 {
  "a": 13.44,
  "b": 15.44,
  "m": "sen her gün [40 kilometre] yürüttün beni."
 },
 {
  "a": 15.48,
  "b": 17.68,
  "m": "Buna dair bütün haklarım [helaldir”] diyor."
 },
 {
  "a": 17.72,
  "b": 18.14,
  "m": "“Başka?”"
 },
 {
  "a": 18.18,
  "b": 19.98,
  "m": "“Ben günde işte şu kadar [arpa,]"
 },
 {
  "a": 20.06,
  "b": 22.18,
  "m": "bu kadar [su] yemem, içmem gerekirken"
 },
 {
  "a": 22.22,
  "b": 23.94,
  "m": "[yarısını] yedirip içirdin” diyor."
 },
 {
  "a": 23.98,
  "b": 25.8,
  "m": "“O hakkım da sana [helal olsun”] diyor."
 },
 {
  "a": 25.84,
  "b": 26.38,
  "m": "“Başka?”"
 },
 {
  "a": 26.42,
  "b": 27.7,
  "m": "“[100 kilo] yük taşıyabilirken"
 },
 {
  "a": 27.74,
  "b": 29.12,
  "m": "[200 kilo] yük yükledin” diyor."
 },
 {
  "a": 29.16,
  "b": 30.9,
  "m": "“Bütün haklarım sana [helaldir”] diyor."
 },
 {
  "a": 30.94,
  "b": 31.84,
  "m": "“Nedir [hakkın?”] diyor."
 },
 {
  "a": 31.88,
  "b": 33.14,
  "m": "“Ben [yolu bilmeme] rağmen"
 },
 {
  "a": 33.18,
  "b": 36.28,
  "m": "benim ipimi [uyuz bir eşeğin] yularına bağladın ya” diyor."
 },
 {
  "a": 36.32,
  "b": 38.4,
  "m": "“O hakkımı sana [helal etmeyeceğim] işte” diyor."
 },
 {
  "a": 38.44,
  "b": 40.22,
  "m": "[Yolu bilen] devenin ipi"
 },
 {
  "a": 40.26,
  "b": 43.1,
  "m": "[yol bilmeyen] uyuz bir eşeğin yularına bağlanmaz."
 }
];

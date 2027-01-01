// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Tam", 0.0, 1.22], ["göğsünüzün", 1.22, 2.08], ["ortasında", 2.08, 2.58], ["bir", 2.58, 2.8], ["yeriniz", 2.8, 3.3], ["acıyacak.", 3.3, 3.8], ["Evinizin", 4.92, 5.42], ["sizi", 5.42, 6.04], ["içine", 6.04, 6.56], ["sığdıramayacak", 6.56, 7.32], ["kadar", 7.33, 7.56], ["dar", 7.56, 7.82], ["olduğunu", 7.82, 8.12], ["fark", 8.12, 8.42], ["edeceksiniz.", 8.42, 9.14], ["Sokağa", 9.72, 10.22], ["fırlayacaksınız,", 10.22, 10.96], ["sokaklar", 11.18, 12.38], ["da", 12.38, 12.62], ["dar", 12.62, 12.86], ["gelecek.", 12.86, 13.14], ["Tıpkı", 13.98, 14.48], ["vücudunuzun", 14.48, 15.68], ["yüreğinize", 15.68, 16.3], ["dar", 16.3, 16.52], ["geldiği", 16.52, 17.14], ["gibi.", 17.14, 17.34], ["Ne", 18.28, 18.78], ["denizin", 18.78, 19.28], ["mavisi", 19.28, 19.86], ["açacak", 19.86, 20.18], ["içinizi,", 20.18, 20.84], ["ne", 20.94, 21.64], ["pırıl", 21.64, 22.16], ["pırıl", 22.16, 22.54], ["gökyüzü.", 22.54, 23.08], ["Kendinizi", 23.64, 24.48], ["taşıyamayacak", 24.48, 25.32], ["kadar", 25.32, 25.56], ["çok", 25.56, 25.82], ["büyüyecek,", 25.82, 26.54], ["bir", 26.64, 27.32], ["yandan", 27.32, 27.64], ["da", 27.64, 27.9], ["kaybolacak", 27.9, 29.16], ["kadar", 29.16, 29.44], ["küçüleceksiniz.", 29.44, 30.52], ["Birileri", 31.52, 31.98], ["size", 31.98, 32.54], ["bir", 32.54, 32.82], ["şeyler", 32.82, 33.08], ["anlatacak", 33.08, 33.62], ["durmadan:", 33.62, 34.24], ["“Önemli", 34.26, 35.02], ["olan", 35.02, 35.32], ["sağlık,", 35.32, 35.98], ["yaşamak", 36.0, 36.92], ["güzel,", 36.92, 37.26], ["boş", 37.48, 38.06], ["ver,", 38.06, 38.34], ["her", 38.34, 38.8], ["şey", 38.8, 39.12], ["unutulur.”", 39.12, 39.7], ["Siz", 40.64, 41.1], ["hiçbirini", 41.1, 42.4], ["duymayacaksınız.", 42.4, 43.34], ["Gözyaşlarınızdan", 44.04, 45.18], ["etrafı", 45.18, 45.68], ["göremez", 45.68, 46.14], ["hale", 46.14, 46.36], ["geleceksiniz.", 46.36, 47.06], ["Ondan", 47.76, 48.22], ["ölmesini", 48.22, 48.66], ["isteyecek", 48.66, 49.2], ["kadar", 49.2, 49.44], ["çok", 49.44, 49.7], ["nefret", 49.7, 50.16], ["edecek,", 50.16, 50.6], ["az", 50.6, 51.48], ["sonra", 51.48, 51.76], ["kollarında", 51.76, 52.42], ["ölmek", 52.42, 52.78], ["isteyecek", 52.78, 53.4], ["kadar", 53.4, 53.62], ["çok", 53.62, 53.94], ["seveceksiniz.", 53.94, 55.08], ["Hep", 55.76, 56.26], ["ondan", 56.26, 56.5], ["bahsetmek", 56.5, 57.2], ["isteyeceksiniz.", 57.2, 57.94], ["Ölüme", 58.44, 58.94], ["çare", 58.94, 59.36], ["bulundu.", 59.36, 59.86]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 3.86,
  "m": "Tam [göğsünüzün ortasında] bir yeriniz [acıyacak.]"
 },
 {
  "a": 4.9,
  "b": 7.32,
  "m": "[Evinizin] sizi içine sığdıramayacak"
 },
 {
  "a": 7.325,
  "b": 9.25,
  "m": "kadar [dar olduğunu] fark edeceksiniz."
 },
 {
  "a": 9.7,
  "b": 11.02,
  "m": "[Sokağa] fırlayacaksınız,"
 },
 {
  "a": 11.16,
  "b": 13.25,
  "m": "sokaklar da [dar gelecek.]"
 },
 {
  "a": 13.96,
  "b": 17.42,
  "m": "Tıpkı vücudunuzun [yüreğinize] dar geldiği gibi."
 },
 {
  "a": 18.26,
  "b": 20.9,
  "m": "Ne [denizin mavisi] açacak içinizi,"
 },
 {
  "a": 20.92,
  "b": 23.2,
  "m": "ne pırıl pırıl [gökyüzü.]"
 },
 {
  "a": 23.62,
  "b": 26.6,
  "m": "Kendinizi taşıyamayacak kadar çok [büyüyecek,]"
 },
 {
  "a": 26.62,
  "b": 30.62,
  "m": "bir yandan da kaybolacak kadar [küçüleceksiniz.]"
 },
 {
  "a": 31.5,
  "b": 34.245,
  "m": "[Birileri] size bir şeyler anlatacak durmadan:"
 },
 {
  "a": 34.25,
  "b": 37.35,
  "m": "“Önemli olan [sağlık,] yaşamak [güzel,]"
 },
 {
  "a": 37.45,
  "b": 39.8,
  "m": "boş ver, her şey [unutulur.”]"
 },
 {
  "a": 40.62,
  "b": 43.45,
  "m": "Siz [hiçbirini] duymayacaksınız."
 },
 {
  "a": 44.02,
  "b": 47.16,
  "m": "[Gözyaşlarınızdan] etrafı göremez hale geleceksiniz."
 },
 {
  "a": 47.74,
  "b": 50.595,
  "m": "Ondan ölmesini isteyecek kadar çok [nefret] edecek,"
 },
 {
  "a": 50.6,
  "b": 55.15,
  "m": "az sonra kollarında ölmek isteyecek kadar çok [seveceksiniz.]"
 },
 {
  "a": 55.74,
  "b": 58.02,
  "m": "Hep [ondan] bahsetmek isteyeceksiniz."
 },
 {
  "a": 58.42,
  "b": 59.95,
  "m": "[Ölüme çare] bulundu."
 }
];

// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Peygamber", 0.0, 0.48], ["Efendimiz’e", 0.48, 1.12], ["çok", 1.12, 1.34], ["salavat", 1.34, 1.8], ["getirmenin", 1.8, 2.44], ["faydalarını", 2.44, 3.04], ["biliyor", 3.04, 3.26], ["musun?", 3.26, 3.56], ["Allah", 3.86, 4.46], ["buyuruyor:", 4.46, 5.16], ["“Muhakkak", 5.32, 6.2], ["ki", 6.2, 6.34], ["Allah", 6.34, 6.56], ["ve", 6.56, 6.98], ["melekleri", 6.98, 7.6], ["o", 7.6, 8.06], ["Peygamber’e", 8.06, 8.72], ["salât", 8.72, 9.16], ["ederler.", 9.16, 9.64], ["Ey", 9.92, 10.34], ["iman", 10.34, 10.88], ["edenler!", 10.88, 11.42], ["Siz", 11.44, 11.86], ["de", 11.86, 12.08], ["ona", 12.08, 12.24], ["salât", 12.24, 12.78], ["edin", 12.78, 13.0], ["ve", 13.0, 13.4], ["ona", 13.4, 13.72], ["teslimiyetle", 13.72, 14.68], ["selam", 14.68, 15.2], ["verin.”", 15.2, 15.46], ["İşte", 15.86, 16.3], ["faydalarından", 16.3, 17.04], ["bazıları.", 17.04, 17.7], ["Günahların", 17.96, 18.84], ["affına", 18.84, 19.42], ["vesile", 19.42, 19.84], ["olur.", 19.84, 20.1], ["Kıyamet", 20.34, 20.92], ["günü", 20.92, 21.38], ["Resûlullah’a", 21.38, 22.26], ["yakın", 22.26, 22.66], ["olursun.", 22.66, 23.1], ["Onun", 23.14, 23.54], ["yanında", 23.54, 24.06], ["değerin", 24.06, 24.52], ["artar.", 24.52, 25.02], ["Allah", 25.08, 25.58], ["senden", 25.58, 26.18], ["razı", 26.18, 26.64], ["olur.", 26.64, 26.74], ["Velâyete", 26.77, 27.9], ["giden", 27.9, 28.28], ["en", 28.28, 28.58], ["hızlı", 28.58, 29.08], ["yollardan", 29.08, 29.52], ["biridir.", 29.52, 29.98], ["Dünya", 30.22, 30.88], ["ve", 30.88, 31.08], ["ahiret", 31.08, 31.66], ["kederlerine", 31.66, 32.3], ["çare", 32.3, 32.7], ["olur.", 32.7, 32.92], ["İşlerde", 33.16, 33.8], ["bereket", 33.8, 34.42], ["hâsıl", 34.42, 34.82], ["olur.", 34.82, 35.02], ["Sıkıntılar", 35.18, 36.02], ["kolaylaşır", 36.02, 36.86], ["ve", 36.86, 37.1], ["çözülür.", 37.1, 37.6], ["Efendimiz’i", 37.9, 38.82], ["rüyada", 38.82, 39.22], ["görmeye", 39.22, 39.72], ["vesile", 39.72, 40.12], ["olur.", 40.12, 40.4], ["İnsanların", 40.62, 41.4], ["sevgisine", 41.4, 42.06], ["nail", 42.06, 42.32], ["olursun.", 42.32, 42.96], ["Ahlakıyla", 43.32, 43.96], ["ahlaklanmana", 43.96, 44.88], ["vesile", 44.88, 45.28], ["olur.", 45.28, 45.56], ["Boş", 45.84, 46.32], ["tartışmalardan", 46.32, 47.16], ["seni", 47.16, 47.52], ["uzak", 47.52, 48.0], ["tutar.", 48.0, 48.32], ["Kalbindeki", 48.6, 49.48], ["yakîn", 49.48, 49.92], ["artar.", 49.92, 50.48], ["Müminlere", 50.58, 51.4], ["sevgin", 51.4, 52.12], ["ve", 52.12, 52.34], ["merhametin", 52.34, 53.0], ["çoğalır.", 53.0, 53.54], ["Efendimiz", 53.88, 54.38], ["buyuruyor:", 54.38, 55.12], ["“Kim", 55.12, 55.86], ["bana", 55.86, 56.16], ["bir", 56.16, 56.54], ["defa", 56.54, 57.02], ["salâtü", 57.02, 57.48], ["selâm", 57.48, 57.86], ["getirirse,", 57.86, 58.46], ["bu", 58.56, 59.06], ["sebeple", 59.06, 59.62], ["Allah", 59.62, 59.98], ["Teâlâ", 59.98, 60.5], ["da", 60.5, 60.72], ["ona", 60.72, 60.96], ["on", 60.96, 61.46], ["misli", 61.46, 61.94], ["merhamet", 61.94, 62.44], ["eder.”", 62.44, 62.58], ["Allahümme", 63.52, 64.42], ["salli", 64.42, 64.9], ["alâ", 64.9, 65.2], ["seyyidinâ", 65.2, 65.82], ["Muhammed.", 65.82, 66.54], ["Bunu", 66.95, 67.4], ["birine", 67.4, 67.78], ["gönder,", 67.78, 68.28], ["o", 68.34, 68.64], ["da", 68.64, 68.78], ["salavat", 68.78, 69.2], ["getirsin.", 69.2, 69.64]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 3.7,
  "m": "Peygamber Efendimiz’e çok [salavat] getirmenin faydalarını biliyor musun?"
 },
 {
  "a": 3.8,
  "b": 5.2,
  "m": "Allah buyuruyor:"
 },
 {
  "a": 5.3,
  "b": 9.7,
  "m": "“Muhakkak ki Allah ve melekleri o Peygamber’e [salât] ederler."
 },
 {
  "a": 9.9,
  "b": 11.43,
  "m": "Ey [iman edenler!]"
 },
 {
  "a": 11.44,
  "b": 15.6,
  "m": "Siz de ona salât edin ve ona teslimiyetle [selam verin.]”"
 },
 {
  "a": 15.84,
  "b": 17.8,
  "m": "İşte [faydalarından] bazıları."
 },
 {
  "a": 17.94,
  "b": 20.2,
  "m": "Günahların [affına] vesile olur."
 },
 {
  "a": 20.32,
  "b": 23.12,
  "m": "Kıyamet günü Resûlullah’a [yakın] olursun."
 },
 {
  "a": 23.13,
  "b": 25.05,
  "m": "Onun yanında [değerin] artar."
 },
 {
  "a": 25.07,
  "b": 26.76,
  "m": "Allah senden [razı] olur."
 },
 {
  "a": 26.77,
  "b": 30.1,
  "m": "Velâyete giden en [hızlı yollardan] biridir."
 },
 {
  "a": 30.2,
  "b": 33.0,
  "m": "Dünya ve ahiret kederlerine [çare] olur."
 },
 {
  "a": 33.14,
  "b": 35.1,
  "m": "İşlerde [bereket] hâsıl olur."
 },
 {
  "a": 35.16,
  "b": 37.75,
  "m": "Sıkıntılar kolaylaşır ve [çözülür.]"
 },
 {
  "a": 37.88,
  "b": 40.5,
  "m": "Efendimiz’i [rüyada] görmeye vesile olur."
 },
 {
  "a": 40.6,
  "b": 43.1,
  "m": "İnsanların [sevgisine] nail olursun."
 },
 {
  "a": 43.3,
  "b": 45.7,
  "m": "Ahlakıyla [ahlaklanmana] vesile olur."
 },
 {
  "a": 45.82,
  "b": 48.45,
  "m": "Boş tartışmalardan seni [uzak tutar.]"
 },
 {
  "a": 48.58,
  "b": 50.52,
  "m": "Kalbindeki [yakîn] artar."
 },
 {
  "a": 50.56,
  "b": 53.7,
  "m": "Müminlere [sevgin ve merhametin] çoğalır."
 },
 {
  "a": 53.86,
  "b": 55.11,
  "m": "Efendimiz buyuruyor:"
 },
 {
  "a": 55.12,
  "b": 58.5,
  "m": "“Kim bana [bir defa] salâtü selâm getirirse,"
 },
 {
  "a": 58.54,
  "b": 62.75,
  "m": "bu sebeple Allah Teâlâ da ona [on misli] merhamet eder.”"
 },
 {
  "a": 63.5,
  "b": 66.75,
  "m": "Allahümme salli alâ seyyidinâ [Muhammed.]"
 },
 {
  "a": 66.93,
  "b": 69.8,
  "m": "Bunu birine gönder, o da [salavat] getirsin."
 }
];

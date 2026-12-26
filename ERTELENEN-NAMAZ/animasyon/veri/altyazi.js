// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Bir", 0.0, 0.1], ["genç,", 0.1, 0.54], ["akşam", 0.56, 0.88], ["ezanı", 0.88, 1.22], ["okunmuş,", 1.22, 1.6], ["namazı", 1.76, 2.1], ["kılmak", 2.1, 2.4], ["yerine", 2.4, 2.74], ["koltuğa", 2.74, 3.2], ["uzanmış.", 3.2, 3.64], ["“Nasıl", 3.76, 3.96], ["olsa", 3.96, 4.3], ["namazı", 4.3, 4.68], ["kılarız”", 4.68, 5.06], ["diyor", 5.06, 5.26], ["ve", 5.26, 5.48], ["uyuyor.", 5.48, 5.84], ["O", 6.08, 6.22], ["anda", 6.22, 6.44], ["bir", 6.44, 6.6], ["de", 6.6, 6.76], ["bakıyor", 6.76, 7.08], ["ki", 7.08, 7.34], ["kendisini", 7.2, 7.71], ["mahşer", 7.71, 8.07], ["alanında", 8.07, 8.53], ["görüyor.", 8.53, 8.99], ["Cennetlikler", 9.44, 10.06], ["cennete", 10.06, 10.46], ["gidiyor,", 10.46, 10.84], ["cehennemlikler", 11.0, 11.86], ["cehenneme.", 11.86, 12.36], ["Ona", 12.5, 12.72], ["sıra", 12.72, 13.04], ["geldiği", 13.04, 13.42], ["zaman", 13.42, 13.62], ["ise", 13.62, 13.84], ["melekler", 13.84, 14.38], ["diyor:", 14.38, 14.58], ["“Bunu", 14.7, 14.92], ["cehenneme", 14.92, 15.46], ["götürün.”", 15.46, 15.9], ["O", 15.98, 16.12], ["anda", 16.12, 16.34], ["diyor", 16.34, 16.56], ["ki:", 16.56, 16.82], ["“Ya", 16.92, 17.12], ["Rabbi,", 17.12, 17.36], ["ben", 17.36, 17.62], ["namaz", 17.62, 18.06], ["kılıyordum,", 18.06, 18.52], ["Kur’an", 18.72, 19.06], ["okuyordum,", 19.06, 19.56], ["İslam’a", 19.76, 20.26], ["uygun", 20.26, 20.54], ["yaşıyordum.”", 20.54, 21.1], ["Melekler", 21.26, 21.78], ["onu", 21.78, 21.94], ["cehenneme", 21.94, 22.54], ["doğru", 22.54, 22.74], ["sürüklemeye", 22.74, 23.36], ["başlıyorlar.", 23.36, 23.86], ["Korku", 24.2, 24.54], ["içerisinde", 24.54, 25.04], ["cehenneme", 25.04, 25.56], ["gideceğini", 25.56, 26.04], ["düşünürken,", 26.04, 26.64], ["tam", 26.74, 27.1], ["onu", 27.1, 27.2], ["böyle", 27.2, 27.44], ["cehennem", 27.44, 27.98], ["ateşine", 27.98, 28.32], ["atarlarken,", 28.32, 28.92], ["bir", 28.92, 29.24], ["genç", 29.24, 29.62], ["gelip", 29.62, 29.86], ["onu", 29.86, 29.98], ["yakalıyor", 29.98, 30.46], ["ve", 30.46, 30.68], ["kaldırıyor.", 30.68, 31.22], ["Düşmesini", 31.44, 31.92], ["engelliyor.", 31.92, 32.5], ["Diyor", 32.64, 32.92], ["ki:", 32.92, 33.08], ["“Sen", 33.08, 33.26], ["kimsin?”", 33.26, 33.74], ["O", 33.84, 34.02], ["diyor", 34.02, 34.26], ["ki:", 34.26, 34.54], ["“Ben", 34.54, 34.72], ["senin", 34.72, 34.98], ["kılmış", 34.98, 35.38], ["olduğun", 35.38, 35.84], ["namazlarım.”", 35.84, 36.4], ["“Ben", 36.48, 36.68], ["tam", 36.68, 36.92], ["cehenneme", 36.92, 37.44], ["düşüyordum,", 37.44, 37.96], ["sen", 37.96, 38.2], ["yeni", 38.2, 38.46], ["geldin.", 38.46, 38.9], ["Neredeydin?”", 39.16, 39.64], ["diyor.", 39.64, 39.86], ["O", 40.08, 40.3], ["da", 40.3, 40.36], ["diyor", 40.36, 40.56], ["ki:", 40.56, 40.84], ["“Sen", 40.84, 41.08], ["dünyada", 41.08, 41.6], ["beni", 41.6, 41.8], ["hep", 41.8, 42.08], ["erteliyordun,", 42.08, 42.9], ["en", 42.92, 43.12], ["son", 43.12, 43.34], ["vakte", 43.34, 43.7], ["bırakıyordun.", 43.7, 44.42], ["Ben", 44.42, 44.66], ["de", 44.66, 44.76], ["en", 44.76, 44.94], ["son", 44.94, 45.18], ["vakitte", 45.18, 45.52], ["geldim.”", 45.52, 45.96], ["O", 46.08, 46.26], ["yüzden", 46.26, 46.5], ["namazları", 46.5, 47.12], ["vaktinde", 47.12, 47.54], ["kılmak,", 47.54, 48.0], ["cemaatle", 48.1, 48.52], ["kılmak", 48.52, 48.92], ["en", 48.92, 49.12], ["iyi", 49.12, 49.3], ["yapabileceğimiz", 49.3, 50.16], ["bir", 50.16, 50.24], ["şey.", 50.24, 50.5], ["Allah’ım,", 50.66, 51.18], ["sen", 51.18, 51.32], ["bizleri", 51.32, 51.72], ["cehennemden", 51.72, 52.28], ["koru", 52.28, 52.62], ["ya", 52.62, 52.68], ["Rabbim.", 52.68, 53.04], ["Yoruma", 53.1, 53.54], ["amin", 53.54, 53.96], ["yaz", 53.96, 54.08], ["ve", 54.08, 54.3], ["beğen.", 54.3, 54.7]];
const ALTYAZI = [
 {
  "a": 0,
  "b": 1.6,
  "m": "Bir genç, [akşam ezanı] okunmuş,"
 },
 {
  "a": 1.76,
  "b": 3.64,
  "m": "namazı kılmak yerine [koltuğa uzanmış.]"
 },
 {
  "a": 3.76,
  "b": 5.84,
  "m": "“Nasıl olsa [namazı kılarız”] diyor ve uyuyor."
 },
 {
  "a": 6.08,
  "b": 7.2,
  "m": "O anda bir de bakıyor ki"
 },
 {
  "a": 7.2,
  "b": 9.1,
  "m": "kendisini [mahşer alanında] görüyor."
 },
 {
  "a": 9.44,
  "b": 10.84,
  "m": "[Cennetlikler] cennete gidiyor,"
 },
 {
  "a": 11.0,
  "b": 12.36,
  "m": "[cehennemlikler] cehenneme."
 },
 {
  "a": 12.5,
  "b": 14.58,
  "m": "Ona sıra geldiği zaman ise [melekler] diyor:"
 },
 {
  "a": 14.7,
  "b": 15.9,
  "m": "“Bunu [cehenneme] götürün.”"
 },
 {
  "a": 15.98,
  "b": 16.82,
  "m": "O anda diyor ki:"
 },
 {
  "a": 16.92,
  "b": 18.52,
  "m": "“Ya Rabbi, ben [namaz] kılıyordum,"
 },
 {
  "a": 18.72,
  "b": 19.56,
  "m": "[Kur’an] okuyordum,"
 },
 {
  "a": 19.76,
  "b": 21.1,
  "m": "[İslam’a uygun] yaşıyordum.”"
 },
 {
  "a": 21.26,
  "b": 23.86,
  "m": "Melekler onu cehenneme doğru [sürüklemeye] başlıyorlar."
 },
 {
  "a": 24.2,
  "b": 26.64,
  "m": "[Korku içerisinde] cehenneme gideceğini düşünürken,"
 },
 {
  "a": 26.74,
  "b": 28.9,
  "m": "tam onu böyle [cehennem ateşine] atarlarken,"
 },
 {
  "a": 28.92,
  "b": 31.22,
  "m": "[bir genç] gelip onu yakalıyor ve kaldırıyor."
 },
 {
  "a": 31.44,
  "b": 32.5,
  "m": "Düşmesini [engelliyor.]"
 },
 {
  "a": 32.64,
  "b": 33.74,
  "m": "Diyor ki: “[Sen kimsin?”]"
 },
 {
  "a": 33.84,
  "b": 36.4,
  "m": "O diyor ki: “Ben senin [kılmış olduğun namazlarım.”]"
 },
 {
  "a": 36.48,
  "b": 38.9,
  "m": "“Ben tam cehenneme düşüyordum, sen [yeni geldin.]"
 },
 {
  "a": 39.16,
  "b": 39.86,
  "m": "[Neredeydin?”] diyor."
 },
 {
  "a": 40.08,
  "b": 42.9,
  "m": "O da diyor ki: “Sen dünyada beni [hep erteliyordun,]"
 },
 {
  "a": 42.92,
  "b": 44.42,
  "m": "[en son vakte] bırakıyordun."
 },
 {
  "a": 44.42,
  "b": 45.96,
  "m": "Ben de [en son vakitte] geldim.”"
 },
 {
  "a": 46.08,
  "b": 48.0,
  "m": "O yüzden namazları [vaktinde] kılmak,"
 },
 {
  "a": 48.1,
  "b": 50.5,
  "m": "[cemaatle] kılmak en iyi yapabileceğimiz bir şey."
 },
 {
  "a": 50.66,
  "b": 53.04,
  "m": "Allah’ım, sen bizleri [cehennemden koru] ya Rabbim."
 },
 {
  "a": 53.1,
  "b": 54.7,
  "m": "Yoruma [amin] yaz ve beğen."
 }
];

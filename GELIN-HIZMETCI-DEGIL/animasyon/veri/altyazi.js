// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Hiçbir", 0.0, 0.3], ["gelin", 0.3, 0.68], ["evlendiği", 0.68, 1.36], ["eve", 1.36, 1.56], ["hizmetçi", 1.56, 2.1], ["olsun", 2.1, 2.3], ["diye", 2.3, 2.56], ["gitmez.", 2.56, 2.96], ["O", 3.06, 3.2], ["evin", 3.2, 3.54], ["hanımı,", 3.54, 3.92], ["eşinin", 4.0, 4.42], ["hayat", 4.42, 4.7], ["arkadaşı", 4.7, 5.3], ["ve", 5.3, 5.38], ["gelecekte", 5.36, 5.91], ["evlatlarının", 5.91, 6.63], ["annesidir.", 6.63, 7.23], ["Bir", 7.46, 7.58], ["kadına", 7.58, 7.94], ["değer", 7.94, 8.16], ["verirseniz", 8.16, 8.8], ["onun", 8.83, 9.02], ["da", 9.02, 9.22], ["yuvasına", 9.22, 9.6], ["huzur", 9.6, 9.86], ["katmasına", 9.86, 10.34], ["vesile", 10.34, 10.6], ["olursunuz.", 10.6, 11.0], ["Sürekli", 11.2, 11.54], ["hor", 11.54, 11.68], ["görülen,", 11.68, 12.06], ["kalbi", 12.18, 12.48], ["kırılan,", 12.48, 12.9], ["gözyaşı", 13.02, 13.46], ["döken", 13.46, 13.72], ["bir", 13.72, 13.94], ["kadından", 13.94, 14.36], ["huzurlu", 14.39, 14.88], ["bir", 14.88, 15.02], ["aile", 15.02, 15.38], ["ortamı", 15.38, 15.72], ["oluşturmasını", 15.72, 16.26], ["beklemek", 16.26, 16.74], ["de", 16.74, 16.88], ["kolay", 16.88, 17.34], ["değildir.", 17.34, 17.84], ["Ama", 17.92, 18.1], ["şunu", 18.1, 18.32], ["da", 18.32, 18.46], ["unutmayalım:", 18.46, 18.88], ["Gelinin", 18.96, 19.18], ["de", 19.18, 19.4], ["kayınvalidesini", 19.4, 20.28], ["hor", 20.28, 20.44], ["görmeye,", 20.44, 20.84], ["aşağılamaya", 20.98, 21.66], ["ve", 21.66, 21.84], ["ihmal", 21.84, 22.2], ["etmeye", 22.2, 22.48], ["hakkı", 22.48, 22.7], ["yoktur.", 22.7, 23.04], ["Aynı", 23.14, 23.38], ["şekilde,", 23.38, 23.72], ["kayınvalidenin", 23.72, 24.76], ["de", 24.76, 24.9], ["gelinini", 24.9, 25.36], ["küçümsemeye,", 25.36, 25.92], ["ezmeye", 26.08, 26.56], ["ve", 26.56, 26.74], ["hizmetçi", 26.74, 27.22], ["gibi", 27.22, 27.4], ["görmeye", 27.4, 27.78], ["de", 27.78, 27.88], ["hakkı", 27.88, 28.08], ["yoktur.", 28.08, 28.34], ["Peki,", 28.5, 28.64], ["burada", 28.64, 28.88], ["erkek", 28.88, 29.2], ["ne", 29.2, 29.3], ["yapmalıdır?", 29.3, 29.76], ["Eşine", 29.77, 30.14], ["şunu", 30.14, 30.36], ["söylemelidir:", 30.36, 30.9], ["“Sen", 31.0, 31.26], ["bu", 31.26, 31.42], ["evin", 31.42, 31.68], ["hizmetçisi", 31.68, 32.26], ["değil,", 32.26, 32.63], ["hanımımsın.", 32.63, 33.26], ["Sana", 33.41, 33.52], ["değer", 33.52, 33.76], ["vereceğim,", 33.76, 34.22], ["seni", 34.32, 34.44], ["koruyacağım", 34.44, 35.0], ["ama", 35.03, 35.28], ["anneme", 35.28, 35.78], ["ve", 35.78, 35.92], ["babama", 35.92, 36.24], ["saygısızlık", 36.24, 36.8], ["edilmesine", 36.8, 37.22], ["de", 37.22, 37.36], ["asla", 37.36, 37.8], ["izin", 37.8, 38.14], ["vermem.”", 38.14, 38.44], ["Çünkü", 38.5, 38.66], ["evlilik,", 38.66, 39.26], ["bir", 39.26, 39.4], ["tarafın", 39.4, 39.86], ["ezildiği", 39.86, 40.36], ["değil,", 40.36, 40.58], ["herkesin", 40.68, 41.24], ["hakkının", 41.24, 41.7], ["korunduğu", 41.7, 42.36], ["bir", 42.36, 42.44], ["yuvadır.", 42.44, 42.86], ["Şunu", 42.94, 43.18], ["unutmayalım:", 43.18, 43.7], ["Huzurlu", 43.82, 44.1], ["bir", 44.1, 44.28], ["aile,", 44.28, 44.7], ["gelinin,", 44.8, 45.24], ["kayınvalidenin", 45.42, 46.16], ["ve", 46.16, 46.3], ["erkeğin", 46.3, 46.76], ["birbirine", 46.76, 47.28], ["üstünlük", 47.28, 47.64], ["kurmasıyla", 47.64, 48.04], ["değil,", 48.04, 48.28], ["karşılıklı", 48.4, 48.92], ["saygı", 48.92, 49.24], ["ve", 49.24, 49.36], ["merhametle", 49.36, 49.98], ["kurulur.", 49.98, 50.32]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.98,
  "m": "Hiçbir gelin evlendiği eve [hizmetçi olsun] diye gitmez."
 },
 {
  "a": 3.0,
  "b": 3.94,
  "m": "O [evin hanımı,]"
 },
 {
  "a": 3.96,
  "b": 5.34,
  "m": "eşinin [hayat arkadaşı] ve"
 },
 {
  "a": 5.36,
  "b": 7.35,
  "m": "gelecekte [evlatlarının annesidir.]"
 },
 {
  "a": 7.4,
  "b": 8.82,
  "m": "Bir kadına [değer verirseniz]"
 },
 {
  "a": 8.83,
  "b": 11.1,
  "m": "onun da [yuvasına huzur] katmasına vesile olursunuz."
 },
 {
  "a": 11.15,
  "b": 12.1,
  "m": "Sürekli [hor görülen,]"
 },
 {
  "a": 12.12,
  "b": 12.97,
  "m": "[kalbi kırılan,]"
 },
 {
  "a": 13.0,
  "b": 14.38,
  "m": "[gözyaşı döken] bir kadından"
 },
 {
  "a": 14.39,
  "b": 17.88,
  "m": "[huzurlu bir aile ortamı] oluşturmasını beklemek de kolay değildir."
 },
 {
  "a": 17.9,
  "b": 18.92,
  "m": "Ama [şunu da] unutmayalım:"
 },
 {
  "a": 18.94,
  "b": 20.92,
  "m": "Gelinin de [kayınvalidesini] hor görmeye,"
 },
 {
  "a": 20.95,
  "b": 23.1,
  "m": "aşağılamaya ve [ihmal etmeye] hakkı yoktur."
 },
 {
  "a": 23.12,
  "b": 26.02,
  "m": "Aynı şekilde, kayınvalidenin de [gelinini] küçümsemeye,"
 },
 {
  "a": 26.05,
  "b": 28.42,
  "m": "ezmeye ve [hizmetçi gibi] görmeye de hakkı yoktur."
 },
 {
  "a": 28.45,
  "b": 29.76,
  "m": "Peki, burada [erkek ne yapmalıdır?]"
 },
 {
  "a": 29.77,
  "b": 30.97,
  "m": "Eşine [şunu söylemelidir:]"
 },
 {
  "a": 31.0,
  "b": 33.4,
  "m": "“Sen bu evin hizmetçisi değil, [hanımımsın.]"
 },
 {
  "a": 33.41,
  "b": 34.26,
  "m": "[Sana değer] vereceğim,"
 },
 {
  "a": 34.28,
  "b": 35.02,
  "m": "[seni koruyacağım]"
 },
 {
  "a": 35.03,
  "b": 38.48,
  "m": "ama anneme ve babama [saygısızlık] edilmesine de asla izin vermem.”"
 },
 {
  "a": 38.5,
  "b": 40.62,
  "m": "Çünkü evlilik, [bir tarafın ezildiği] değil,"
 },
 {
  "a": 40.64,
  "b": 42.9,
  "m": "[herkesin hakkının] korunduğu bir yuvadır."
 },
 {
  "a": 42.92,
  "b": 43.76,
  "m": "[Şunu unutmayalım:]"
 },
 {
  "a": 43.78,
  "b": 44.76,
  "m": "[Huzurlu bir aile,]"
 },
 {
  "a": 44.78,
  "b": 48.32,
  "m": "gelinin, kayınvalidenin ve erkeğin [birbirine üstünlük] kurmasıyla değil,"
 },
 {
  "a": 48.34,
  "b": 50.6,
  "m": "[karşılıklı saygı] ve merhametle kurulur."
 }
];

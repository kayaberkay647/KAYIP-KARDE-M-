// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["“Evli", 0.0, 0.22], ["misin", 0.22, 0.4], ["yavrum?”", 0.4, 0.84], ["demiş.", 0.84, 1.1], ["“Hayır", 1.3, 1.56], ["yâ", 1.56, 1.72], ["Resûlallah”", 1.72, 2.16], ["demiş.", 2.16, 2.46], ["“Peki", 3.02, 3.62], ["niye", 3.62, 3.82], ["evlenmiyorsun?”", 3.82, 4.4], ["“Varlığım", 4.78, 5.38], ["müsait", 5.38, 5.84], ["değil,", 5.84, 6.14], ["maddi", 6.34, 6.7], ["imkânım", 6.7, 7.16], ["buna", 7.16, 7.3], ["müsait", 7.3, 7.74], ["değil.”", 7.74, 7.98], ["“Sen", 8.14, 8.32], ["Zilzal", 8.32, 9.48], ["sûresini", 9.48, 10.0], ["biliyor", 10.0, 10.3], ["musun?”", 10.3, 10.56], ["demiş.", 10.56, 10.96], ["Genç", 11.22, 11.5], ["cevap", 11.5, 11.83], ["vermiş:", 11.83, 12.16], ["“Biliyorum", 12.26, 12.64], ["yâ", 12.64, 12.82], ["Resûlallah.”", 12.82, 13.28], ["“Sen", 13.42, 13.62], ["Kâfirûn", 13.62, 14.42], ["sûresini", 14.42, 14.92], ["biliyor", 14.92, 15.18], ["musun?”", 15.18, 15.46], ["demiş.", 15.46, 15.82], ["“Biliyorum", 16.02, 16.44], ["yâ", 16.44, 16.64], ["Resûlallah.”", 16.64, 17.12], ["“Peki", 17.3, 17.64], ["sen", 17.64, 17.94], ["Nasr", 17.94, 18.9], ["sûresini,", 18.9, 19.42], ["“İzâ", 19.5, 20.0], ["câe", 20.0, 20.44], ["nasrullâhi", 20.44, 21.1], ["ve’l-feth”", 21.1, 21.92], ["sûresini", 22.18, 22.78], ["biliyor", 22.78, 22.98], ["musun?”", 22.98, 23.26], ["demiş.", 23.26, 23.6], ["“Biliyorum", 23.98, 24.58], ["yâ", 24.58, 24.74], ["Resûlallah”", 24.74, 25.2], ["demiş.", 25.2, 25.48], ["“Peki", 25.76, 26.12], ["sen", 26.12, 26.4], ["Kul", 26.4, 27.34], ["hüvallâhu", 27.34, 27.94], ["ehad", 27.94, 28.32], ["sûresini", 28.35, 28.86], ["biliyor", 28.86, 29.08], ["musun?”", 29.08, 29.36], ["“Biliyorum", 30.0, 30.44], ["yâ", 30.44, 30.58], ["Resûlallah”", 30.58, 31.04], ["demiş.", 31.04, 31.34], ["“O", 31.58, 31.92], ["hâlde", 31.92, 32.3], ["evlen”", 32.3, 32.78], ["demiş,", 32.78, 33.06], ["“evlen.", 33.24, 33.64], ["Sen", 34.06, 34.5], ["bir", 34.5, 34.9], ["evi", 34.9, 35.38], ["yönetebilecek", 35.38, 36.26], ["bilgi", 36.26, 37.02], ["altyapısına,", 37.02, 37.76], ["inanç", 37.86, 38.58], ["altyapısına,", 38.58, 39.4], ["programına,", 39.54, 40.62], ["düzenine", 40.76, 41.62], ["sahipsin,", 41.62, 42.38], ["evlen”", 42.41, 42.82], ["demiş.", 42.82, 43.08], ["“Korkma,", 43.28, 44.1], ["maddi", 44.18, 45.02], ["varlığının", 45.02, 45.7], ["yoksulluğunu", 45.7, 46.88], ["bu", 46.89, 47.18], ["sûrelerin", 47.18, 47.88], ["hakikati", 47.88, 49.02], ["kapatacaktır.”", 49.02, 49.86]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.12,
  "m": "“[Evli misin] yavrum?” demiş."
 },
 {
  "a": 1.26,
  "b": 2.5,
  "m": "“[Hayır] yâ Resûlallah” demiş."
 },
 {
  "a": 2.98,
  "b": 4.44,
  "m": "“Peki niye [evlenmiyorsun?”]"
 },
 {
  "a": 4.74,
  "b": 6.16,
  "m": "“[Varlığım] müsait değil,"
 },
 {
  "a": 6.3,
  "b": 8.0,
  "m": "[maddi imkânım] buna müsait değil.”"
 },
 {
  "a": 8.1,
  "b": 10.98,
  "m": "“Sen [Zilzal sûresini] biliyor musun?” demiş."
 },
 {
  "a": 11.18,
  "b": 12.18,
  "m": "Genç [cevap vermiş:]"
 },
 {
  "a": 12.24,
  "b": 13.3,
  "m": "“[Biliyorum] yâ Resûlallah.”"
 },
 {
  "a": 13.38,
  "b": 15.84,
  "m": "“Sen [Kâfirûn sûresini] biliyor musun?” demiş."
 },
 {
  "a": 15.98,
  "b": 17.14,
  "m": "“[Biliyorum] yâ Resûlallah.”"
 },
 {
  "a": 17.26,
  "b": 19.42,
  "m": "“Peki sen [Nasr sûresini,]"
 },
 {
  "a": 19.5,
  "b": 22.0,
  "m": "[“İzâ câe nasrullâhi ve’l-feth”]"
 },
 {
  "a": 22.14,
  "b": 23.62,
  "m": "sûresini [biliyor musun?”] demiş."
 },
 {
  "a": 23.94,
  "b": 25.5,
  "m": "“[Biliyorum] yâ Resûlallah” demiş."
 },
 {
  "a": 25.72,
  "b": 28.34,
  "m": "“Peki sen [Kul hüvallâhu ehad]"
 },
 {
  "a": 28.35,
  "b": 29.4,
  "m": "sûresini [biliyor musun?”]"
 },
 {
  "a": 29.96,
  "b": 31.36,
  "m": "“[Biliyorum] yâ Resûlallah” demiş."
 },
 {
  "a": 31.54,
  "b": 33.7,
  "m": "“O hâlde [evlen”] demiş, “[evlen.]"
 },
 {
  "a": 34.02,
  "b": 37.78,
  "m": "Sen bir evi yönetebilecek [bilgi altyapısına,]"
 },
 {
  "a": 37.82,
  "b": 39.42,
  "m": "[inanç altyapısına,]"
 },
 {
  "a": 39.5,
  "b": 42.4,
  "m": "[programına,] [düzenine] sahipsin,"
 },
 {
  "a": 42.41,
  "b": 43.1,
  "m": "[evlen”] demiş."
 },
 {
  "a": 43.24,
  "b": 46.88,
  "m": "“[Korkma,] maddi varlığının yoksulluğunu"
 },
 {
  "a": 46.89,
  "b": 49.9,
  "m": "bu [sûrelerin hakikati] kapatacaktır.”"
 }
];

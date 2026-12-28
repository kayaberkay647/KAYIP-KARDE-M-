// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["İbrahim", 0.0, 0.32], ["aleyhisselamı", 0.32, 0.98], ["ateşe", 0.98, 1.2], ["atacakları", 1.2, 1.66], ["vakit", 1.66, 1.96], ["Cebrail", 1.96, 2.34], ["aleyhisselam", 2.34, 2.84], ["geliyor.", 2.84, 2.96], ["Diyor", 3.14, 3.42], ["ki:", 3.42, 3.62], ["“Ya", 3.66, 3.72], ["İbrahim,", 3.72, 4.14], ["ister", 4.22, 4.82], ["misin", 4.82, 5.06], ["seni", 5.06, 5.32], ["ateşten", 5.32, 5.72], ["kurtarayım?”", 5.72, 6.4], ["İbrahim", 6.42, 7.0], ["aleyhisselam", 7.0, 7.44], ["diyor", 7.44, 7.56], ["ki:", 7.56, 7.76], ["“Allah", 7.78, 8.24], ["benim", 8.24, 9.08], ["halimden", 9.08, 9.66], ["haberdar", 9.66, 10.12], ["mı?”", 10.12, 10.46], ["“Evet", 10.46, 11.06], ["ey", 11.06, 11.26], ["İbrahim.”", 11.26, 11.66], ["“Madem", 11.8, 12.84], ["haberdar,", 12.84, 13.42], ["o", 13.54, 14.08], ["zaman", 14.08, 14.32], ["demek", 14.32, 14.62], ["ki", 14.62, 14.84], ["benim", 14.84, 15.0], ["başıma", 15.0, 15.42], ["bu", 15.42, 15.54], ["belayı", 15.54, 15.86], ["kabul", 15.86, 16.14], ["etmiş.", 16.14, 16.58], ["Madem", 17.02, 17.68], ["Allah", 17.68, 17.92], ["benim", 17.92, 18.3], ["bu", 18.3, 18.5], ["başıma", 18.5, 18.84], ["gelenden", 18.84, 19.22], ["razı,", 19.22, 19.84], ["ben", 19.84, 20.4], ["de", 20.4, 20.56], ["razıyım”", 20.56, 21.06], ["dedi.", 21.06, 21.2], ["Ve", 21.57, 21.9], ["ateş", 21.9, 22.5], ["İbrahim", 22.5, 23.22], ["aleyhisselama", 23.22, 24.04], ["serin", 24.04, 24.4], ["ve", 24.4, 24.9], ["selametli", 24.9, 25.42], ["oldu.", 25.42, 25.72], ["Bizler", 25.72, 27.24], ["de", 27.24, 27.46], ["bu", 27.46, 28.44], ["dünyanın", 28.44, 29.1], ["ateşinde", 29.1, 29.82], ["ne", 29.82, 30.04], ["kadar", 30.04, 30.3], ["yanarsak", 30.3, 30.88], ["yanalım,", 30.88, 31.28], ["“Ya", 31.28, 31.86], ["Rab,", 31.86, 32.12], ["sen", 32.12, 32.3], ["benim", 32.3, 32.68], ["halimi", 32.68, 33.16], ["görüyorsun,", 33.16, 33.56], ["perişanlığımı", 33.56, 34.68], ["biliyorsun.", 34.68, 35.12], ["İstesen", 35.12, 36.1], ["engel", 36.1, 36.58], ["olabilir", 36.58, 36.8], ["miydin?", 36.8, 37.28], ["Olabilirdin.", 37.52, 38.28], ["Demek", 38.28, 39.0], ["ki", 39.0, 39.08], ["olmadın.", 39.08, 39.6], ["Demek", 39.6, 39.92], ["ki", 39.92, 39.97], ["sen", 39.96, 40.14], ["kabul", 40.14, 40.44], ["ettin", 40.44, 40.74], ["ya", 40.74, 40.86], ["Rab.", 40.86, 41.16], ["Ya", 41.16, 41.54], ["Rab,", 41.54, 41.76], ["senin", 41.76, 42.0], ["kabul", 42.0, 42.54], ["ettiğinden", 42.54, 43.14], ["ben", 43.14, 43.48], ["razıyım”", 43.48, 44.14], ["dese", 44.14, 44.34], ["bir", 44.34, 44.54], ["kul,", 44.54, 44.78], ["ahirette", 44.78, 45.88], ["de", 45.88, 46.04], ["inşallah", 46.04, 46.4], ["Cenab-ı", 46.4, 46.9], ["Hak", 46.9, 47.0], ["diyecektir", 47.0, 47.52], ["ki:", 47.52, 47.68], ["“Ey", 47.68, 48.26], ["benim", 48.26, 48.52], ["gönderdiğim", 48.52, 49.28], ["bütün", 49.28, 49.54], ["musibetlere,", 49.54, 50.5], ["sıkıntılara", 50.6, 51.18], ["sabredip", 51.18, 51.88], ["benden", 51.88, 52.72], ["razı", 52.72, 53.26], ["olan", 53.26, 53.38], ["kulum,", 53.38, 53.78], ["gel,", 53.78, 54.48], ["şimdi", 54.48, 55.0], ["de", 55.0, 55.28], ["ben", 55.28, 55.92], ["senden", 55.92, 56.48], ["razı", 56.48, 56.88], ["olayım”", 56.88, 57.06], ["diyecektir.", 57.06, 57.64]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.92,
  "m": "İbrahim aleyhisselamı [ateşe atacakları] vakit"
 },
 {
  "a": 1.96,
  "b": 3.1,
  "m": "[Cebrail] aleyhisselam geliyor."
 },
 {
  "a": 3.14,
  "b": 6.38,
  "m": "Diyor ki: “Ya İbrahim, ister misin seni [ateşten kurtarayım?”]"
 },
 {
  "a": 6.42,
  "b": 7.74,
  "m": "İbrahim aleyhisselam diyor ki:"
 },
 {
  "a": 7.78,
  "b": 10.42,
  "m": "“[Allah] benim halimden haberdar mı?”"
 },
 {
  "a": 10.46,
  "b": 11.76,
  "m": "“Evet ey İbrahim.”"
 },
 {
  "a": 11.8,
  "b": 13.5,
  "m": "“Madem [haberdar,]"
 },
 {
  "a": 13.54,
  "b": 16.96,
  "m": "o zaman demek ki benim başıma bu belayı [kabul etmiş.]"
 },
 {
  "a": 17.02,
  "b": 19.8,
  "m": "Madem Allah benim bu başıma gelenden [razı,]"
 },
 {
  "a": 19.84,
  "b": 21.5,
  "m": "[ben de razıyım”] dedi."
 },
 {
  "a": 21.57,
  "b": 25.66,
  "m": "Ve ateş İbrahim aleyhisselama [serin ve selametli] oldu."
 },
 {
  "a": 25.72,
  "b": 29.78,
  "m": "Bizler de bu [dünyanın ateşinde]"
 },
 {
  "a": 29.82,
  "b": 31.24,
  "m": "ne kadar [yanarsak yanalım,]"
 },
 {
  "a": 31.28,
  "b": 33.52,
  "m": "“Ya Rab, sen benim halimi [görüyorsun,]"
 },
 {
  "a": 33.56,
  "b": 35.08,
  "m": "perişanlığımı [biliyorsun.]"
 },
 {
  "a": 35.12,
  "b": 37.48,
  "m": "İstesen [engel olabilir] miydin?"
 },
 {
  "a": 37.52,
  "b": 38.24,
  "m": "[Olabilirdin.]"
 },
 {
  "a": 38.28,
  "b": 39.56,
  "m": "Demek ki [olmadın.]"
 },
 {
  "a": 39.6,
  "b": 41.12,
  "m": "Demek ki [sen kabul ettin] ya Rab."
 },
 {
  "a": 41.16,
  "b": 44.74,
  "m": "Ya Rab, senin kabul ettiğinden [ben razıyım”] dese bir kul,"
 },
 {
  "a": 44.78,
  "b": 47.64,
  "m": "ahirette de inşallah [Cenab-ı Hak] diyecektir ki:"
 },
 {
  "a": 47.68,
  "b": 51.84,
  "m": "“Ey benim gönderdiğim bütün musibetlere, sıkıntılara [sabredip]"
 },
 {
  "a": 51.88,
  "b": 53.74,
  "m": "benden [razı olan] kulum,"
 },
 {
  "a": 53.78,
  "b": 57.62,
  "m": "gel, şimdi de [ben senden razı olayım”] diyecektir."
 }
];

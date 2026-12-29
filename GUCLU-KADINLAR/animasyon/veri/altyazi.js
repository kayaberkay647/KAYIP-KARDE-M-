// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Güçlü", 0.0, 0.24], ["kadınların", 0.24, 0.88], ["3", 0.88, 1.22], ["özelliği", 1.22, 1.88], ["1-", 2.22, 2.9], ["“Sahte", 2.9, 3.7], ["kalabalıklarım", 3.7, 4.68], ["olacağına", 4.68, 5.24], ["kaliteli", 5.28, 6.36], ["bir", 6.36, 6.62], ["yalnızlığım", 6.62, 7.42], ["olsun”", 7.42, 7.66], ["derler.", 7.66, 8.16], ["Bu", 8.52, 8.94], ["yüzden", 8.94, 9.14], ["çevresinde", 9.14, 9.86], ["birçok", 9.86, 10.62], ["insan", 10.62, 10.92], ["var", 10.92, 11.16], ["gibi", 11.16, 11.44], ["görünür", 11.44, 11.92], ["ama", 11.92, 12.06], ["aslında", 12.06, 12.98], ["çok", 12.98, 13.62], ["az", 13.62, 13.84], ["insan", 13.84, 14.08], ["vardır.", 14.08, 14.4], ["2-", 15.0, 16.16], ["Onun", 16.16, 16.42], ["güven", 16.42, 17.2], ["alanına", 17.2, 17.62], ["girmek", 17.62, 18.02], ["kolay", 18.02, 18.3], ["değildir.", 18.3, 19.06], ["Herkes", 19.44, 19.86], ["giremez.", 19.86, 20.32], ["Zor", 20.9, 21.32], ["insan", 21.32, 21.54], ["alır", 21.54, 21.96], ["ama", 21.96, 22.12], ["aldığı", 22.12, 22.92], ["insan", 22.92, 23.28], ["da", 23.28, 23.56], ["çok", 23.56, 24.2], ["uzun", 24.2, 25.02], ["yıllar", 25.02, 25.54], ["onunla", 25.54, 26.2], ["birlikte", 26.2, 26.5], ["kalır.", 26.5, 26.96], ["Onun", 27.02, 27.84], ["güven", 27.84, 28.24], ["alanına", 28.24, 28.66], ["girmenin", 28.66, 29.16], ["yolu", 29.16, 29.48], ["dürüstlük", 29.48, 30.22], ["ve", 30.22, 30.86], ["samimiyettir.", 30.86, 31.8], ["Bazen", 32.36, 32.84], ["canını", 32.84, 33.38], ["acıtsa", 33.38, 33.88], ["bile", 33.88, 34.06], ["samimi", 34.06, 35.08], ["ve", 35.08, 35.34], ["dürüst", 35.34, 35.74], ["insanları", 35.74, 36.5], ["rol", 36.51, 37.28], ["yapan", 37.28, 37.72], ["insanlara", 37.72, 38.42], ["tercih", 38.42, 39.3], ["eder.", 39.3, 39.44], ["3-", 39.96, 40.44], ["Biriciktir.", 40.58, 41.86], ["Kendine", 42.36, 42.84], ["özgüdür.", 42.84, 43.36], ["Başkalarını", 43.68, 44.64], ["taklit", 44.64, 45.12], ["etmeyi", 45.12, 45.56], ["sevmez.", 45.56, 45.96], ["Taktik", 46.6, 47.08], ["yapmayı", 47.08, 47.56], ["ise", 47.56, 47.88], ["hiç", 47.88, 48.64], ["sevmez.", 48.64, 49.14], ["Güçlü", 49.64, 50.12], ["kadın", 50.12, 50.38], ["der", 50.38, 50.64], ["ki:", 50.64, 50.88], ["“Beni", 50.96, 51.78], ["olduğum", 51.78, 53.1], ["gibi", 53.1, 53.24], ["sev,", 53.24, 53.56], ["olmasını", 53.72, 54.7], ["istediğin", 54.7, 55.3], ["gibi", 55.3, 55.58], ["değil.”", 55.58, 56.18]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.95,
  "m": "Güçlü kadınların [3 özelliği]"
 },
 {
  "a": 2.2,
  "b": 5.26,
  "m": "1- “[Sahte kalabalıklarım] olacağına"
 },
 {
  "a": 5.28,
  "b": 8.2,
  "m": "kaliteli bir [yalnızlığım] olsun” derler."
 },
 {
  "a": 8.5,
  "b": 11.9,
  "m": "Bu yüzden çevresinde [birçok insan] var gibi görünür"
 },
 {
  "a": 11.91,
  "b": 14.5,
  "m": "ama aslında [çok az] insan vardır."
 },
 {
  "a": 15.0,
  "b": 19.1,
  "m": "2- Onun [güven alanına] girmek kolay değildir."
 },
 {
  "a": 19.4,
  "b": 20.4,
  "m": "[Herkes] giremez."
 },
 {
  "a": 20.88,
  "b": 23.5,
  "m": "Zor insan alır ama [aldığı insan] da"
 },
 {
  "a": 23.52,
  "b": 27.0,
  "m": "çok [uzun yıllar] onunla birlikte kalır."
 },
 {
  "a": 27.02,
  "b": 29.46,
  "m": "Onun güven alanına girmenin [yolu]"
 },
 {
  "a": 29.47,
  "b": 31.85,
  "m": "[dürüstlük] ve samimiyettir."
 },
 {
  "a": 32.3,
  "b": 34.05,
  "m": "Bazen canını [acıtsa] bile"
 },
 {
  "a": 34.06,
  "b": 36.5,
  "m": "samimi ve [dürüst] insanları"
 },
 {
  "a": 36.51,
  "b": 39.5,
  "m": "[rol yapan] insanlara tercih eder."
 },
 {
  "a": 39.95,
  "b": 41.95,
  "m": "3- [Biriciktir.]"
 },
 {
  "a": 42.3,
  "b": 43.45,
  "m": "Kendine [özgüdür.]"
 },
 {
  "a": 43.66,
  "b": 46.05,
  "m": "Başkalarını [taklit] etmeyi sevmez."
 },
 {
  "a": 46.58,
  "b": 49.2,
  "m": "[Taktik] yapmayı ise hiç sevmez."
 },
 {
  "a": 49.6,
  "b": 50.94,
  "m": "Güçlü kadın der ki:"
 },
 {
  "a": 50.95,
  "b": 53.65,
  "m": "“Beni [olduğum gibi] sev,"
 },
 {
  "a": 53.7,
  "b": 56.25,
  "m": "olmasını [istediğin gibi] değil.”"
 }
];

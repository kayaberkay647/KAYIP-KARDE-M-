// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Peygamber", 0.0, 0.4], ["Efendimiz", 0.4, 0.68], ["sallallahu", 0.68, 1.52], ["aleyhi", 1.52, 1.82], ["ve", 1.82, 1.94], ["sellem", 1.94, 2.42], ["bu", 2.42, 2.8], ["duaya", 2.8, 3.16], ["“İstiğfarın", 3.16, 4.34], ["Efendisi”", 4.34, 4.96], ["dedi.", 4.96, 5.22], ["Sabah", 5.89, 6.34], ["inanarak", 6.34, 6.84], ["okuyup", 6.84, 7.32], ["akşam", 7.32, 8.0], ["olmadan", 8.0, 8.56], ["vefat", 8.56, 8.96], ["eden", 8.96, 9.2], ["cennet", 9.2, 10.18], ["ehlindendir.", 10.18, 10.94], ["Akşam", 11.49, 11.94], ["okuyan", 11.94, 12.28], ["da", 12.28, 12.44], ["sabaha", 12.44, 13.08], ["kadar.", 13.08, 13.32], ["Benimle", 14.05, 14.5], ["birlikte", 14.5, 14.74], ["oku.", 14.74, 15.2], ["Allâhümme", 15.6, 16.5], ["ente", 16.5, 16.92], ["Rabbî,", 16.92, 17.36], ["lâ", 17.44, 18.0], ["ilâhe", 18.0, 18.8], ["illâ", 18.8, 19.26], ["ente.", 19.26, 19.78], ["Allah’ım!", 19.82, 20.94], ["Sen", 20.94, 21.62], ["benim", 21.62, 21.98], ["Rabbimsin,", 21.98, 22.74], ["senden", 22.76, 23.68], ["başka", 23.68, 23.9], ["ilah", 23.9, 24.36], ["yoktur.", 24.36, 24.8], ["Halaktenî", 24.8, 26.05], ["ve", 26.05, 26.33], ["ene", 26.33, 26.75], ["abdük.", 26.75, 27.44], ["Beni", 27.54, 28.12], ["sen", 28.12, 28.42], ["yarattın,", 28.42, 29.1], ["ben", 29.18, 29.8], ["senin", 29.8, 30.32], ["kulunum.", 30.32, 30.94], ["Ve", 31.06, 31.29], ["ene", 31.29, 31.63], ["alâ", 31.63, 31.97], ["ahdike", 31.97, 32.66], ["ve", 32.66, 32.89], ["va’dike", 32.89, 33.57], ["mesteta’tü.", 33.57, 34.6], ["Gücüm", 34.61, 35.5], ["yettiğince", 35.5, 36.1], ["sana", 36.1, 36.68], ["verdiğim", 36.68, 37.26], ["söz", 37.26, 37.54], ["ve", 37.54, 37.8], ["ahit", 37.8, 38.24], ["üzerindeyim.", 38.24, 39.0], ["Eûzü", 39.38, 39.78], ["bike", 39.78, 40.17], ["min", 40.17, 40.47], ["şerri", 40.47, 40.97], ["mâ", 40.97, 41.16], ["sana’tü.", 41.16, 41.76], ["Yaptıklarımın", 41.77, 42.94], ["şerrinden", 42.94, 43.42], ["sana", 43.42, 44.0], ["sığınırım.", 44.0, 44.58], ["Ebûü", 44.82, 45.23], ["leke", 45.23, 45.64], ["bi-ni’metike", 45.64, 46.67], ["aleyye", 46.67, 47.29], ["ve", 47.29, 47.5], ["ebûü", 47.5, 47.91], ["leke", 47.91, 48.32], ["bi-zenbî.", 48.32, 49.04], ["Bana", 49.05, 49.74], ["verdiğin", 49.74, 50.3], ["nimetleri", 50.3, 50.86], ["ikrar", 50.86, 51.3], ["eder,", 51.3, 51.48], ["günahımı", 51.72, 52.6], ["itiraf", 52.6, 53.3], ["ederim.", 53.3, 53.52], ["Fağfir", 54.14, 54.77], ["lî", 54.77, 54.98], ["fe", 54.98, 55.19], ["innehû", 55.19, 55.82], ["lâ", 55.82, 56.03], ["yağfiru’z-zünûbe", 56.03, 57.5], ["illâ", 57.5, 57.92], ["ente.", 57.92, 58.34], ["Beni", 58.34, 59.04], ["bağışla.", 59.04, 59.64], ["Çünkü", 59.94, 60.46], ["günahları", 60.46, 61.04], ["ancak", 61.04, 61.82], ["sen", 61.82, 62.1], ["bağışlarsın.", 62.1, 62.98], ["Sabah", 63.3, 64.04], ["akşam", 64.04, 64.3], ["hatırlatayım", 64.3, 64.9], ["mı?", 64.9, 65.04], ["Yorumlara", 65.62, 66.14], ["“bana", 66.14, 66.6], ["hatırlat”", 66.6, 67.18], ["yaz.", 67.18, 67.36]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.42,
  "m": "Peygamber Efendimiz [sallallahu aleyhi ve sellem]"
 },
 {
  "a": 2.42,
  "b": 5.4,
  "m": "bu duaya “[İstiğfarın Efendisi]” dedi."
 },
 {
  "a": 5.85,
  "b": 8.56,
  "m": "Sabah [inanarak] okuyup akşam olmadan"
 },
 {
  "a": 8.56,
  "b": 11.1,
  "m": "vefat eden [cennet] ehlindendir."
 },
 {
  "a": 11.45,
  "b": 13.5,
  "m": "[Akşam] okuyan da sabaha kadar."
 },
 {
  "a": 14.0,
  "b": 15.35,
  "m": "Benimle [birlikte] oku."
 },
 {
  "a": 15.55,
  "b": 17.4,
  "m": "Allâhümme ente [Rabbî,]"
 },
 {
  "a": 17.41,
  "b": 19.8,
  "m": "lâ ilâhe [illâ ente.]"
 },
 {
  "a": 19.81,
  "b": 22.75,
  "m": "Allah’ım! Sen benim [Rabbimsin,]"
 },
 {
  "a": 22.76,
  "b": 24.79,
  "m": "senden başka [ilah yoktur.]"
 },
 {
  "a": 24.8,
  "b": 27.5,
  "m": "Halaktenî ve ene [abdük.]"
 },
 {
  "a": 27.52,
  "b": 31.0,
  "m": "Beni sen yarattın, ben senin [kulunum.]"
 },
 {
  "a": 31.02,
  "b": 34.6,
  "m": "Ve ene alâ ahdike ve va’dike [mesteta’tü.]"
 },
 {
  "a": 34.61,
  "b": 39.2,
  "m": "Gücüm yettiğince sana verdiğim [söz ve ahit] üzerindeyim."
 },
 {
  "a": 39.36,
  "b": 41.76,
  "m": "Eûzü bike min şerri [mâ sana’tü.]"
 },
 {
  "a": 41.77,
  "b": 44.75,
  "m": "Yaptıklarımın [şerrinden] sana sığınırım."
 },
 {
  "a": 44.8,
  "b": 47.12,
  "m": "Ebûü leke bi-[ni’metike] aleyye"
 },
 {
  "a": 47.13,
  "b": 49.04,
  "m": "ve ebûü leke [bi-zenbî.]"
 },
 {
  "a": 49.05,
  "b": 51.6,
  "m": "Bana verdiğin [nimetleri] ikrar eder,"
 },
 {
  "a": 51.7,
  "b": 53.95,
  "m": "[günahımı] itiraf ederim."
 },
 {
  "a": 54.12,
  "b": 55.81,
  "m": "[Fağfir lî] fe innehû"
 },
 {
  "a": 55.82,
  "b": 58.33,
  "m": "lâ yağfiru’z-zünûbe [illâ ente.]"
 },
 {
  "a": 58.34,
  "b": 59.8,
  "m": "Beni [bağışla.]"
 },
 {
  "a": 59.92,
  "b": 63.1,
  "m": "Çünkü günahları ancak [sen] bağışlarsın."
 },
 {
  "a": 63.28,
  "b": 65.3,
  "m": "Sabah akşam [hatırlatayım] mı?"
 },
 {
  "a": 65.6,
  "b": 67.5,
  "m": "Yorumlara “[bana hatırlat]” yaz."
 }
];

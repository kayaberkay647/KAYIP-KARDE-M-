// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0,
  "b": 1.46,
  "m": "Ben [Pınarhisar sanayisinde] çalışıyorum."
 },
 {
  "a": 1.5,
  "b": 3.22,
  "m": "Babam dedi ki: \"Senden [bir bok olmaz] zaten.\""
 },
 {
  "a": 3.28,
  "b": 4.98,
  "m": "\"Git yazın [3 ay] sigara paranı kazan."
 },
 {
  "a": 5.0,
  "b": 6.4,
  "m": "[Benim paketimden alma,] ne yaparsan yap.\""
 },
 {
  "a": 6.52,
  "b": 8.32,
  "m": "\"Tamam!\" dedim, \"[Sana mı eyvallah] edeceğim?\""
 },
 {
  "a": 8.42,
  "b": 9.6,
  "m": "Tabii [iki tane yapıştırdı,] gittik."
 },
 {
  "a": 10.06,
  "b": 11.1,
  "m": "[Lastikçinin] yanına verdi."
 },
 {
  "a": 11.18,
  "b": 12.96,
  "m": "İnan, aldığım para [üstümdeki kıyafeti yıkamaz.]"
 },
 {
  "a": 13.04,
  "b": 13.96,
  "m": "Sanayi de *** dolu."
 },
 {
  "a": 14.02,
  "b": 16.0,
  "m": "Bütün [itleri, atmaları, yanaşmaları,]"
 },
 {
  "a": 16.0,
  "b": 18.04,
  "m": "işe yaramayan, [anadan babadan beddualı] ne varsa"
 },
 {
  "a": 18.04,
  "b": 21.06,
  "m": "kimini [lastikçinin], kimini [oto elektrikçinin] yanına vermiş."
 },
 {
  "a": 21.08,
  "b": 23.68,
  "m": "Bu kadar *** olan yerde [olağanüstü] bir hâl olmaz mı? Olur."
 },
 {
  "a": 23.7,
  "b": 26.56,
  "m": "Ben de sanayiye düşmüşüm, [salak salak] etrafıma bakınıyorum."
 },
 {
  "a": 26.58,
  "b": 28.04,
  "m": "[Lastik tamir etmeyi] öğreniyorum."
 },
 {
  "a": 28.08,
  "b": 30.72,
  "m": "Sanayinin bütün ***leri, benden öncekiler, [deviricilik] yapacaklar."
 },
 {
  "a": 30.76,
  "b": 33.08,
  "m": "Bana bir şey yapmaları lazım ama [ben onlara pek yaklaşmıyorum.]"
 },
 {
  "a": 33.14,
  "b": 35.28,
  "m": "Öğlen yemeğine gideceğiz. [Çay] söylediler bir posta."
 },
 {
  "a": 35.3,
  "b": 37.22,
  "m": "Karşı dükkâna gittim, \"[Gel]\" dedi Şenol abi."
 },
 {
  "a": 37.36,
  "b": 38.88,
  "m": "Herkes [sandalyelerine] oturmuş."
 },
 {
  "a": 38.88,
  "b": 40.76,
  "m": "Bana da bir tane [akü] bırakmışlar. [Kapakları da açık.]"
 },
 {
  "a": 40.9,
  "b": 43.5,
  "m": "İlk oturduğumda [kot pantolonla] pek anlayamadım."
 },
 {
  "a": 43.64,
  "b": 46.54,
  "m": "Onlar biliyor, o akü suyunun [pantolonu eriteceğini.]"
 },
 {
  "a": 46.58,
  "b": 47.74,
  "m": "[Çayı] içtim, sigarayı içtim."
 },
 {
  "a": 47.74,
  "b": 49.54,
  "m": "\"Git, [Zahit abiden] köfteyi al.\""
 },
 {
  "a": 49.58,
  "b": 51.4,
  "m": "\"[5 porsiyon] ekmek içine köfte.\" Motosiklet burada."
 },
 {
  "a": 51.58,
  "b": 52.32,
  "m": "[Ayağa kalktım.]"
 },
 {
  "a": 52.34,
  "b": 55.48,
  "m": "İlk başta bir [soğukluk] hissettim ama anlayamadım."
 },
 {
  "a": 55.56,
  "b": 57.5,
  "m": "Abi, arkamdaki don [tülbent bezi] gibi olmuş."
 },
 {
  "a": 58.52,
  "b": 61.02,
  "m": "Pantolon [komple gitmiş.] Yer yer [büyük delikler.]"
 },
 {
  "a": 61.4,
  "b": 63.1,
  "m": "Bir [atladım motora,] ve şöyle…"
 },
 {
  "a": 63.82,
  "b": 65.72,
  "m": "Anladım ama [soğuk bir yerden] alıyor yani."
 },
 {
  "a": 66.06,
  "b": 67.58,
  "m": "Kafayı bir çevirdim [aynadan.]"
 },
 {
  "a": 67.6,
  "b": 69.56,
  "m": "Arkamda [ne pantolon kalmış ne don!]"
 },
 {
  "a": 69.72,
  "b": 71.8,
  "m": "[Kabak gibi] çıkmış, bir de oturmuş motora böyle."
 },
 {
  "a": 71.88,
  "b": 74.62,
  "m": "Onları görür görmez [atladım motordan,] yere oturdum."
 },
 {
  "a": 75.74,
  "b": 77.3,
  "m": "[Hiç kalkmadım.] Sanayiye bir girdim:"
 },
 {
  "a": 77.54,
  "b": 78.7,
  "m": "Sanayi [yıkılıyor] yıkılıyor!"
 },
 {
  "a": 78.74,
  "b": 80.34,
  "m": "Allah'tan o zaman [fotoğraf makinesi yok.]"
 },
 {
  "a": 80.42,
  "b": 83.4,
  "m": "Arkadan bir çekseler… [logo] gibi, amblem böyle!"
 },
 {
  "a": 83.68,
  "b": 85.28,
  "m": "[Bıraktım işi,] bir daha gitmedim zaten."
 },
 {
  "a": 85.42,
  "b": 87.2,
  "m": "Benim illa ki bir [sigara içmem] şart."
 }
];

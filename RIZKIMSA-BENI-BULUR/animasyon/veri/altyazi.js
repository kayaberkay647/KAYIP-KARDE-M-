// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.24,
  "m": "Bir gün bir arkadaşın biri,"
 },
 {
  "a": 1.26,
  "b": 2.36,
  "m": "bir ay bir iş yerinde [çalışmış]."
 },
 {
  "a": 2.38,
  "b": 3.28,
  "m": "Tam [bir gün] kala,"
 },
 {
  "a": 3.3,
  "b": 4.78,
  "m": "patron da [şirret] birisi,"
 },
 {
  "a": 4.8,
  "b": 6.6,
  "m": "çıkarmış, [maaşını] da vermiyor."
 },
 {
  "a": 6.64,
  "b": 8.86,
  "m": "Demiş ki: “O para benim [rızkımsa],"
 },
 {
  "a": 8.88,
  "b": 9.84,
  "m": "sen hiçbir şey yapamazsın,"
 },
 {
  "a": 9.86,
  "b": 10.5,
  "m": "elbet beni [bulur]."
 },
 {
  "a": 10.54,
  "b": 12.1,
  "m": "O para da benim rızkım değilse,"
 },
 {
  "a": 12.12,
  "b": 12.86,
  "m": "çatır çatır ye,"
 },
 {
  "a": 12.88,
  "b": 14.06,
  "m": "sana [helal olsun], bir şey demiyorum.”"
 },
 {
  "a": 14.1,
  "b": 15.46,
  "m": "Adam gece yatıyor, kafayı yiyor:"
 },
 {
  "a": 15.5,
  "b": 17.08,
  "m": "“O para benim rızkımsa beni [bulur]”"
 },
 {
  "a": 17.1,
  "b": 18.24,
  "m": "ne demek böyle bir cümle ya?"
 },
 {
  "a": 18.26,
  "b": 19.1,
  "m": "Adam [korkuyor] yani:"
 },
 {
  "a": 19.14,
  "b": 20.12,
  "m": "“Bu para bunun rızkıysa,"
 },
 {
  "a": 20.14,
  "b": 21.28,
  "m": "çocuğumun [ciğerinden] çıkar,"
 },
 {
  "a": 21.3,
  "b": 21.9,
  "m": "gene bunu bulur.”"
 },
 {
  "a": 21.92,
  "b": 23.58,
  "m": "Allah Allah! Sabah gidiyor kovduğu elemana:"
 },
 {
  "a": 23.62,
  "b": 25.14,
  "m": "“Ya kurban olayım, şöyle al, böyle al.”"
 },
 {
  "a": 25.18,
  "b": 26.42,
  "m": "Hatta yanına çağırmış,"
 },
 {
  "a": 26.44,
  "b": 27.4,
  "m": "bu arkadaş [gitmemiş]."
 },
 {
  "a": 27.44,
  "b": 28.42,
  "m": "“Yok, benim gözüm yok,"
 },
 {
  "a": 28.44,
  "b": 29.7,
  "m": "getiriyorsan sen [getir]” demiş."
 },
 {
  "a": 29.74,
  "b": 31.6,
  "m": "Yanındaki de soruyor: “Ya birader,"
 },
 {
  "a": 31.68,
  "b": 32.64,
  "m": "hani insan böyle bir durumda"
 },
 {
  "a": 32.66,
  "b": 33.62,
  "m": "başka şeylere müracaat…"
 },
 {
  "a": 33.66,
  "b": 34.4,
  "m": "Sen direkt [Allah] diyorsun.”"
 },
 {
  "a": 34.42,
  "b": 35.28,
  "m": "Ne demiş biliyor musun?"
 },
 {
  "a": 35.3,
  "b": 36.86,
  "m": "“Valla, ben ne zaman başım sıkışsa"
 },
 {
  "a": 36.88,
  "b": 37.84,
  "m": "[Allah’a] müracaat ettim."
 },
 {
  "a": 37.86,
  "b": 39.9,
  "m": "Allah da beni hiç [boş çevirmedi]."
 },
 {
  "a": 39.94,
  "b": 42.12,
  "m": "Şimdi ayıp olmaz mı başkasına gitsem?”"
 },
 {
  "a": 42.14,
  "b": 43.8,
  "m": "Şimdi bir şu [itikada] bak!"
 },
 {
  "a": 43.82,
  "b": 46.9,
  "m": "“Bir de işimiz [Allah’a] kaldı…”"
 },
 {
  "a": 46.94,
  "b": 49.18,
  "m": "Karanlıkta kara karıncayı [gören] Allah var."
 },
 {
  "a": 49.22,
  "b": 50.96,
  "m": "Senin [rızkını] mı unutacak aslanım ya?"
 },
 {
  "a": 51.0,
  "b": 52.6,
  "m": "Sen nasıl bir [Allah’a] inanıyorsun ya?"
 },
 {
  "a": 52.64,
  "b": 54.1,
  "m": "Nasıl bir Allah’a inanıyorsun ya?"
 }
];

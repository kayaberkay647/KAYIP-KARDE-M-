// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0,
  "b": 3.72,
  "m": "Yine evdeyim, sabaha kadar [dizi film] izliyorum. Öğrencilik yılları."
 },
 {
  "a": 3.78,
  "b": 6.3,
  "m": "Sigarayı söndürdüm, boynumu böyle yaptım: [kütledi.]"
 },
 {
  "a": 6.3,
  "b": 8.88,
  "m": "Öyle yaptım: [kütlemedi.]"
 },
 {
  "a": 9.62,
  "b": 12.62,
  "m": "[Körüklü pipeti] çekersin de \"tırıt\" diye ses gelir ya…"
 },
 {
  "a": 12.92,
  "b": 14.72,
  "m": "[Öyle bir ses geldi] ve ben böyle oldum."
 },
 {
  "a": 14.88,
  "b": 17.2,
  "m": "\"Şu an [şah damarını patlattın,]"
 },
 {
  "a": 17.2,
  "b": 19.54,
  "m": "kan içeri akıyor, [ölüyorsun!]\""
 },
 {
  "a": 19.72,
  "b": 22.74,
  "m": "Yakında bir [özel hastane] vardı, koştum girdim."
 },
 {
  "a": 22.8,
  "b": 25.84,
  "m": "Doktora bağırıyorum: \"[Şah damarım patladı, ölüyorum!]\""
 },
 {
  "a": 26.22,
  "b": 28.92,
  "m": "[Kafamın filmini] çektiler, kan alıyorlar."
 },
 {
  "a": 28.92,
  "b": 31.58,
  "m": "Zaten buradan akıyor, [bir de buradan alıyorlar!]"
 },
 {
  "a": 32.22,
  "b": 35.26,
  "m": "Büyük ihtimalle [uyuşturucu var mı] diye baktılar."
 },
 {
  "a": 37.02,
  "b": 39.86,
  "m": "Neyse, [sonuçlar geldi,] doktor yanıma geldi."
 },
 {
  "a": 39.98,
  "b": 42.98,
  "m": "\"Yaver Bey, sonuçlarına baktım, [herhangi bir sıkıntın yok.]"
 },
 {
  "a": 43.36,
  "b": 46.66,
  "m": "Kendini kötü hissedersen yine gel. [Evine gidebilirsin.\"]"
 },
 {
  "a": 46.8,
  "b": 50.86,
  "m": "Karşıda park var. [Şah damarım patlamış,] sigara içiyorum."
 },
 {
  "a": 52.96,
  "b": 57.2,
  "m": "Acaba [damarı çatlattım] da bunlar fark edemedi mi?"
 },
 {
  "a": 58.92,
  "b": 62.64,
  "m": "Panik atağın en önemli özelliği: [serum yemeden çıkmayacaksın!]"
 },
 {
  "a": 63.06,
  "b": 65.64,
  "m": "O hizmeti alamadığım için [geri hastaneye döndüm.]"
 },
 {
  "a": 66.16,
  "b": 70.3,
  "m": "İçeri girdim, [ateşli biri] geçiyor. Tabii, şah damarından önemli."
 },
 {
  "a": 71.36,
  "b": 74.58,
  "m": "Alıyorlar, [çocuk geldi,] neyse geçsin."
 },
 {
  "a": 74.72,
  "b": 77.12,
  "m": "Ama en son [kolu burkulmuş] bir adamı aldılar."
 },
 {
  "a": 77.66,
  "b": 79.4,
  "m": "Onu alınca [benim ayar kaçtı.]"
 },
 {
  "a": 79.52,
  "b": 82.18,
  "m": "\"Ben size burada [şah damarım patlamış] diyorum!"
 },
 {
  "a": 82.26,
  "b": 84.66,
  "m": "Siz [kolu burkulan adamı] öne alıyorsunuz!\""
 },
 {
  "a": 84.98,
  "b": 87.64,
  "m": "Doktor çıktı: \"[Gel Yaver, gel.]\""
 },
 {
  "a": 87.72,
  "b": 89.76,
  "m": "Gittim yanına, [oturttu beni.]"
 },
 {
  "a": 90.02,
  "b": 92.4,
  "m": "\"Yaver, [filmini yeniden] inceledim."
 },
 {
  "a": 92.58,
  "b": 94.6,
  "m": "Damarında [hafif bir çatlak] var."
 },
 {
  "a": 95.36,
  "b": 98.82,
  "m": "Sana bir [serum] vereceğim, orayı pıhtılaştıracak."
 },
 {
  "a": 99.16,
  "b": 101.1,
  "m": "[Kendini iyi hissettiğinde] gidebilirsin.\""
 },
 {
  "a": 101.26,
  "b": 103.22,
  "m": "Beni [çocuk kandırır gibi] kandırdı."
 },
 {
  "a": 104.5,
  "b": 106.56,
  "m": "Ama ben okeyim, [serum yiyeceğim] çünkü!"
 },
 {
  "a": 107.14,
  "b": 109.94,
  "m": "Serum verdiler: [diazem] diye bir ilaç."
 },
 {
  "a": 110.56,
  "b": 111.92,
  "m": "[Böyle bir kafa yok!]"
 },
 {
  "a": 113.5,
  "b": 116.84,
  "m": "Serumun bir dakikası oldu. Arkadaşa: \"[Telefonu ver.]\""
 },
 {
  "a": 117.26,
  "b": 118.4,
  "m": "[Aradım torbacıyı.]"
 },
 {
  "a": 120.0,
  "b": 122.34,
  "m": "\"Senin vereceğin malı ***!"
 },
 {
  "a": 123.42,
  "b": 124.6,
  "m": "[Devlette neler var!]\""
 },
 {
  "a": 129.82,
  "b": 132.98,
  "m": "Serumun yarısı oldu, [kapattım.] Hemşireye: \"Doktoru çağırın.\""
 },
 {
  "a": 133.08,
  "b": 135.02,
  "m": "\"[Yok,]\" dedi. \"Doktoru [çağırın!]\""
 },
 {
  "a": 136.16,
  "b": 138.14,
  "m": "Doktor geldi. \"[Hocam!]\""
 },
 {
  "a": 138.34,
  "b": 140.86,
  "m": "\"Sen bana ne verdin? [Allah razı olsun!]"
 },
 {
  "a": 141.94,
  "b": 143.7,
  "m": "[Kanamam durdu.]"
 },
 {
  "a": 144.28,
  "b": 146.14,
  "m": "Ama senden [bir ricam var:]"
 },
 {
  "a": 146.26,
  "b": 148.4,
  "m": "[Kalanını paket yapın,] ben evde…\""
 }
];

// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.04,
  "m": "Bence bir kadının [en büyük düşmanı]"
 },
 {
  "a": 2.04,
  "b": 2.95,
  "m": "[en yakın arkadaşıdır.]"
 },
 {
  "a": 3.08,
  "b": 4.8,
  "m": "Şimdi biz ayrıldığımızda ya da"
 },
 {
  "a": 4.8,
  "b": 6.12,
  "m": "kavga ettiğimizde biz de şöyle oluyor."
 },
 {
  "a": 6.2,
  "b": 7.32,
  "m": "Ben bir yere gidiyorum, [eve] gidiyorum."
 },
 {
  "a": 7.38,
  "b": 8.52,
  "m": "Bana [yakın arkadaşım] şöyle diyor:"
 },
 {
  "a": 8.58,
  "b": 10.0,
  "m": "Atıyorum bir şey oynuyoruz, [konsol] oynuyoruz."
 },
 {
  "a": 10.0,
  "b": 10.7,
  "m": "“[Ne oldu?]” diyor."
 },
 {
  "a": 10.94,
  "b": 11.9,
  "m": "“Yok bir şey.”"
 },
 {
  "a": 12.44,
  "b": 13.85,
  "m": "[10 dakika sonra] diyor ki: “Ne oldu?”"
 },
 {
  "a": 14.42,
  "b": 15.42,
  "m": "Diyorum ki: “Yok bir şey.”"
 },
 {
  "a": 15.48,
  "b": 16.9,
  "m": "10 dakika sonra: “Ne oldu? [Bir şey var.]”"
 },
 {
  "a": 17.1,
  "b": 18.55,
  "m": "Diyorum ki: “S. ile [kavga ettik] ya.”"
 },
 {
  "a": 18.64,
  "b": 20.2,
  "m": "İşte, “[Bardağı] şuraya koyma” dedi."
 },
 {
  "a": 20.46,
  "b": 21.35,
  "m": "“Oğlum, sen bu kızı [seviyor musun?]”"
 },
 {
  "a": 21.76,
  "b": 22.14,
  "m": "“Seviyorum.”"
 },
 {
  "a": 22.18,
  "b": 22.95,
  "m": "“O seni seviyor mu?”"
 },
 {
  "a": 23.14,
  "b": 24.44,
  "m": "“Tamam, [suç sendedir] oğlum. Ara."
 },
 {
  "a": 24.62,
  "b": 25.48,
  "m": "Ara. Özür dile. Ne olacak?"
 },
 {
  "a": 25.48,
  "b": 26.45,
  "m": "Bir [bardak] değil mi?”"
 },
 {
  "a": 26.6,
  "b": 28.05,
  "m": "diyorsun ve bir an [seni arıyorum.]"
 },
 {
  "a": 28.7,
  "b": 30.35,
  "m": "Senin yanında bir [kız arkadaşın] var."
 },
 {
  "a": 30.4,
  "b": 31.6,
  "m": "Diyor ki: “[Açma!]”"
 },
 {
  "a": 32.3,
  "b": 33.9,
  "m": "“Açma! [Yarım saat sonra] story at!”"
 },
 {
  "a": 33.98,
  "b": 36.1,
  "m": "Ya sen zaten açsan [biz zaten barıştık!]"
 },
 {
  "a": 36.26,
  "b": 37.92,
  "m": "Bizim bu kadar [basit] oluyorken"
 },
 {
  "a": 37.92,
  "b": 39.5,
  "m": "kadınların [taktik taktik] üstüne…"
 },
 {
  "a": 39.5,
  "b": 40.1,
  "m": "sonra ne oluyor?"
 },
 {
  "a": 40.22,
  "b": 41.4,
  "m": "Ben seninle [barışıyorum.]"
 },
 {
  "a": 41.68,
  "b": 42.56,
  "m": "Ama ne oldu?"
 },
 {
  "a": 42.68,
  "b": 44.74,
  "m": "[En yakın arkadaş] her şeyi bildiği için"
 },
 {
  "a": 44.74,
  "b": 46.2,
  "m": "biz onunla bir türlü [kaynaşamıyoruz.]"
 },
 {
  "a": 46.56,
  "b": 48.26,
  "m": "Bu sefer ondan başka [info,]"
 },
 {
  "a": 48.34,
  "b": 49.3,
  "m": "benden başka [info.]"
 },
 {
  "a": 49.6,
  "b": 50.55,
  "m": "[Yalnızlaşmaya] başlıyorsun,"
 },
 {
  "a": 50.68,
  "b": 52.26,
  "m": "ortamda çok [çirkin hareketler,]"
 },
 {
  "a": 52.28,
  "b": 53.26,
  "m": "yani böyle [soğuk soğuk.]"
 },
 {
  "a": 53.34,
  "b": 55.82,
  "m": "O yüzden ben daha [mahrem] kalsın isterim yani."
 },
 {
  "a": 55.88,
  "b": 56.52,
  "m": "“Ne oldu kanka?”"
 },
 {
  "a": 56.62,
  "b": 58.38,
  "m": "“S. ile kavga ettik, [bardak] yüzünden.”"
 },
 {
  "a": 58.4,
  "b": 59.84,
  "m": "“Ara oğlum. [Sen haksızsındır.]”"
 },
 {
  "a": 59.86,
  "b": 61.3,
  "m": "[Bizde bu kadar basit.]"
 }
];

// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Zihin", 0.0, 0.46], ["açıklığı", 0.46, 1.14], ["isteyen,", 1.14, 1.7], ["hafızasının", 1.78, 2.56], ["kuvvetlenmesini", 2.56, 3.76], ["isteyen,", 3.76, 4.36], ["ilimle", 4.46, 4.84], ["meşgul", 4.84, 5.4], ["olan,", 5.4, 5.64], ["hayırlı", 5.76, 6.24], ["ilimlere", 6.24, 6.78], ["talip", 6.78, 7.4], ["olan", 7.4, 7.62], ["kardeşlerim", 7.62, 8.54], ["bu", 8.54, 8.68], ["duayı", 8.68, 9.06], ["mutlaka", 9.06, 9.56], ["ezberlesinler.", 9.56, 10.54], ["Ben", 10.62, 10.74], ["çocukken", 10.74, 11.32], ["annem", 11.32, 11.8], ["bunu", 11.8, 11.88], ["bana", 11.88, 12.08], ["ezberletmişti.", 12.08, 13.0], ["Yıllardır", 13.06, 13.66], ["bu", 13.66, 13.82], ["duanın", 13.82, 14.16], ["bereketini", 14.16, 14.86], ["hayatımda", 14.86, 15.44], ["bilfiil", 15.44, 15.86], ["yaşıyorum.", 15.86, 16.26], ["İçinde", 16.42, 16.74], ["Kur'an'da", 16.74, 17.4], ["geçen", 17.4, 17.66], ["Hz.", 17.66, 17.84], ["Musa'nın", 17.9, 18.48], ["duası", 18.48, 18.96], ["var,", 18.96, 19.22], ["içinde", 19.4, 19.68], ["Allah'ın", 19.68, 20.16], ["Esmâ-ül", 20.16, 20.6], ["Hüsnâ'sı", 20.6, 21.1], ["var.", 21.1, 21.26], ["Bereket", 21.48, 21.86], ["kapılarını", 21.86, 22.42], ["açan", 22.42, 22.74], ["bir", 22.74, 22.88], ["anahtar", 22.88, 23.5], ["gibi", 23.5, 23.6], ["âdeta", 23.6, 24.04], ["bu", 24.04, 24.24], ["dua.", 24.24, 24.48], ["Ama", 24.48, 24.78], ["unutmayın,", 24.78, 25.64], ["dua", 25.64, 26.02], ["Allah'ın", 26.02, 26.9], ["hoşnutluğunu", 26.9, 27.62], ["kazanmak,", 27.62, 28.14], ["rızasını", 28.18, 28.66], ["kazanmak", 28.66, 29.2], ["için", 29.2, 29.38], ["yapılan", 29.38, 29.76], ["bir", 29.76, 29.92], ["ibadettir.", 29.92, 30.78], ["Dünyevî", 30.92, 31.26], ["neticeler", 31.26, 31.84], ["sadece", 31.84, 32.26], ["teşvik", 32.26, 32.86], ["edici", 32.86, 33.18], ["veya", 33.18, 33.46], ["tercih", 33.46, 33.96], ["ettirici", 33.96, 34.3], ["olabilir.", 34.3, 34.58], ["Nasıl", 34.94, 35.08], ["zayıflamak", 35.08, 35.76], ["için", 35.76, 35.9], ["oruç", 35.9, 36.14], ["tutmuyoruz,", 36.14, 36.76], ["spor", 36.8, 37.04], ["yapmak", 37.04, 37.48], ["için", 37.48, 37.64], ["namaz", 37.64, 38.0], ["kılmıyoruz;", 38.0, 38.5], ["duada", 38.8, 39.16], ["da", 39.16, 39.3], ["esas", 39.3, 39.56], ["mesele,", 39.56, 40.2], ["bunlar", 40.2, 40.52], ["bahane,", 40.52, 41.02], ["“yâ", 41.02, 41.1], ["Rabbi,", 41.1, 41.32], ["ben", 41.32, 41.54], ["Senin'le", 41.54, 42.12], ["konuşmaya", 42.12, 42.7], ["geldim”", 42.7, 43.06], ["demektir,", 43.06, 43.58], ["“Sana", 43.6, 43.86], ["muhtacım”", 43.86, 44.66], ["demektir.", 44.66, 45.28], ["Dua", 45.34, 45.54], ["bir", 45.54, 45.72], ["ibadettir.", 45.72, 46.38], ["Bu", 46.4, 46.56], ["notu", 46.56, 46.86], ["düşerek,", 46.86, 47.2], ["sizinle", 47.2, 47.8], ["bu", 47.8, 48.12], ["zihin", 48.12, 48.52], ["açıklığı", 48.52, 48.92], ["için,", 48.92, 49.1], ["hafıza", 49.18, 49.62], ["için,", 49.62, 49.76], ["ilim", 49.84, 50.1], ["için", 50.1, 50.2], ["olan", 50.2, 50.4], ["duayı", 50.4, 50.8], ["paylaşayım.", 50.8, 51.36], ["Allahümme", 51.36, 51.94], ["Rabbi", 51.94, 52.1], ["zidnî", 52.1, 52.54], ["ilmen", 52.54, 52.9], ["ve", 52.9, 53.04], ["fehmen", 53.04, 53.44], ["ve", 53.44, 53.58], ["elhıknî", 53.58, 54.02], ["bi's-sâlihîn.", 54.02, 54.64], ["Allahümme", 54.74, 55.26], ["Rabbişrah", 55.26, 55.8], ["lî", 55.8, 55.92], ["sadrî", 55.92, 56.3], ["ve", 56.3, 56.52], ["yessir", 56.52, 56.85], ["lî", 56.85, 56.96], ["emrî", 56.96, 57.14], ["vahlul", 57.14, 57.52], ["ukdeten", 57.52, 57.95], ["min", 57.95, 58.14], ["lisânî", 58.14, 58.5], ["yefkahû", 58.5, 58.84], ["kavlî.", 58.84, 59.28], ["Yâ", 59.3, 59.4], ["Hâfız,", 59.4, 59.94], ["yâ", 59.94, 60.06], ["Nâsır,", 60.06, 60.56], ["yâ", 60.56, 60.66], ["Rakîb,", 60.66, 61.1], ["yâ", 61.1, 61.16], ["Allah.", 61.16, 61.44], ["Rabbi", 61.52, 61.78], ["yessir", 61.78, 62.22], ["velâ", 62.22, 62.38], ["tuassir,", 62.38, 62.9], ["Rabbi", 62.9, 63.14], ["temmim", 63.14, 63.47], ["bi'l-hayr.", 63.47, 63.86]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.74,
  "m": "[Zihin açıklığı] isteyen,"
 },
 {
  "a": 1.76,
  "b": 4.42,
  "m": "[hafızasının] kuvvetlenmesini isteyen,"
 },
 {
  "a": 4.44,
  "b": 5.7,
  "m": "[ilimle] meşgul olan,"
 },
 {
  "a": 5.74,
  "b": 8.53,
  "m": "[hayırlı ilimlere] talip olan kardeşlerim"
 },
 {
  "a": 8.54,
  "b": 10.58,
  "m": "bu duayı mutlaka [ezberlesinler.]"
 },
 {
  "a": 10.6,
  "b": 13.03,
  "m": "Ben çocukken [annem] bunu bana ezberletmişti."
 },
 {
  "a": 13.04,
  "b": 16.34,
  "m": "Yıllardır bu duanın [bereketini] hayatımda bilfiil yaşıyorum."
 },
 {
  "a": 16.4,
  "b": 19.32,
  "m": "İçinde Kur'an'da geçen [Hz. Musa'nın duası] var,"
 },
 {
  "a": 19.36,
  "b": 21.38,
  "m": "içinde Allah'ın [Esmâ-ül Hüsnâ'sı] var."
 },
 {
  "a": 21.44,
  "b": 24.47,
  "m": "Bereket kapılarını açan bir [anahtar] gibi âdeta bu dua."
 },
 {
  "a": 24.48,
  "b": 28.16,
  "m": "Ama unutmayın, dua Allah'ın [hoşnutluğunu] kazanmak,"
 },
 {
  "a": 28.17,
  "b": 30.86,
  "m": "[rızasını] kazanmak için yapılan bir ibadettir."
 },
 {
  "a": 30.9,
  "b": 34.7,
  "m": "Dünyevî neticeler sadece [teşvik edici] veya tercih ettirici olabilir."
 },
 {
  "a": 34.9,
  "b": 36.78,
  "m": "Nasıl [zayıflamak] için oruç tutmuyoruz,"
 },
 {
  "a": 36.79,
  "b": 38.6,
  "m": "[spor yapmak] için namaz kılmıyoruz;"
 },
 {
  "a": 38.76,
  "b": 40.19,
  "m": "duada da [esas mesele,]"
 },
 {
  "a": 40.2,
  "b": 43.59,
  "m": "bunlar bahane, “yâ Rabbi, ben Senin'le [konuşmaya geldim”] demektir,"
 },
 {
  "a": 43.6,
  "b": 45.3,
  "m": "“Sana [muhtacım”] demektir."
 },
 {
  "a": 45.33,
  "b": 46.39,
  "m": "Dua bir [ibadettir.]"
 },
 {
  "a": 46.4,
  "b": 49.13,
  "m": "Bu notu düşerek, sizinle bu [zihin açıklığı] için,"
 },
 {
  "a": 49.15,
  "b": 51.35,
  "m": "[hafıza] için, [ilim] için olan duayı paylaşayım."
 },
 {
  "a": 51.36,
  "b": 53.43,
  "m": "Allahümme Rabbi [zidnî ilmen] ve fehmen"
 },
 {
  "a": 53.44,
  "b": 54.68,
  "m": "ve elhıknî [bi's-sâlihîn.]"
 },
 {
  "a": 54.72,
  "b": 56.29,
  "m": "Allahümme [Rabbişrah lî sadrî]"
 },
 {
  "a": 56.3,
  "b": 57.13,
  "m": "ve [yessir lî emrî]"
 },
 {
  "a": 57.14,
  "b": 58.49,
  "m": "[vahlul ukdeten] min lisânî"
 },
 {
  "a": 58.5,
  "b": 59.28,
  "m": "[yefkahû kavlî.]"
 },
 {
  "a": 59.3,
  "b": 61.48,
  "m": "Yâ [Hâfız,] yâ [Nâsır,] yâ [Rakîb,] yâ [Allah.]"
 },
 {
  "a": 61.5,
  "b": 62.89,
  "m": "Rabbi [yessir] velâ tuassir,"
 },
 {
  "a": 62.9,
  "b": 63.95,
  "m": "Rabbi [temmim bi'l-hayr.]"
 }
];

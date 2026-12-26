// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Genç", 0.35, 0.7], ["bir", 0.7, 0.95], ["sahabi", 0.95, 1.55], ["dayanamadı.", 1.65, 2.35], ["Dedi", 3.35, 3.6], ["ki:", 3.6, 3.75], ["“Ya", 3.78, 3.95], ["Rasulallah,", 3.95, 4.5], ["ben", 4.56, 4.85], ["kendimi", 4.85, 5.34], ["şu", 5.34, 5.52], ["andan", 5.52, 5.8], ["itibaren", 5.8, 6.18], ["anneme", 6.18, 6.56], ["vakfettim.", 6.56, 7.2], ["Ömür", 7.22, 7.76], ["boyu,", 7.76, 8.1], ["o", 8.1, 8.32], ["vefat", 8.32, 8.74], ["edinceye", 8.74, 9.36], ["kadar", 9.36, 9.6], ["hizmetinde", 9.6, 10.3], ["olsam,", 10.3, 10.68], ["her", 10.82, 11.24], ["türlü", 11.24, 11.62], ["ihtiyacını", 11.62, 12.14], ["görsem,", 12.14, 12.56], ["âdeta", 12.66, 13.34], ["ona", 13.34, 13.56], ["kölelik", 13.56, 14.06], ["yapsam,", 14.06, 14.46], ["ödeşir", 14.46, 15.02], ["miyiz?”", 15.02, 15.28], ["dedi.", 16.22, 16.6], ["Efendimiz", 17.1, 17.44], ["Aleyhisselatü", 17.44, 18.2], ["Vesselam", 18.2, 18.56], ["buyurdu", 18.56, 18.92], ["ki:", 18.92, 19.1], ["“Kışın", 20.04, 20.38], ["uzun", 20.38, 20.86], ["gecesinde", 20.86, 21.46], ["bir", 21.46, 21.74], ["kerecik", 21.74, 22.34], ["kalkıp", 22.34, 22.84], ["seni", 22.84, 23.06], ["emzirmesine", 23.06, 24.06], ["karşılık", 24.06, 24.62], ["olamaz.", 24.62, 24.94], ["Kışın", 24.96, 25.64], ["uzun", 25.64, 25.96], ["gecesinde", 25.96, 26.48], ["uykudan", 26.48, 27.1], ["bir", 27.1, 27.26], ["kere", 27.26, 27.52], ["kalkıp", 27.52, 27.98], ["seni", 28.0, 28.64], ["emzirmiş", 28.64, 29.14], ["olmasının", 29.14, 29.62], ["bile", 29.62, 29.78], ["karşılığı", 29.78, 30.26], ["olmaz", 30.26, 30.48], ["bu", 30.48, 30.66], ["yaptıkların.”", 30.66, 31.1], ["Sahabi", 31.14, 31.84], ["hayretler", 31.84, 32.2], ["içinde", 32.2, 32.46], ["“Nasıl", 32.8, 33.3], ["olur", 33.3, 33.6], ["ya", 33.6, 33.76], ["Rasulallah?”", 33.76, 34.24], ["deyince", 34.24, 34.9], ["Efendimiz", 35.24, 35.58], ["buyurdular:", 35.58, 36.16], ["“Çünkü", 36.4, 36.98], ["o", 36.98, 37.5], ["ne", 37.5, 38.66], ["yaptıysa,", 38.66, 39.18], ["sen", 39.18, 39.4], ["yaşayasın", 39.4, 39.92], ["diye", 39.92, 40.06], ["yaptı.", 40.06, 40.5], ["Ama", 40.52, 40.9], ["sen", 40.9, 41.14], ["ne", 41.14, 41.34], ["yaparsan,", 41.34, 41.82], ["onun", 41.82, 42.02], ["ölümünü", 42.02, 42.58], ["bekleyerek", 42.58, 43.12], ["yapacaksın.”", 43.12, 43.6]];
const ALTYAZI = [
 {
  "a": 0.35,
  "b": 2.4,
  "m": "Genç bir sahabi [dayanamadı.]"
 },
 {
  "a": 3.3,
  "b": 4.5,
  "m": "Dedi ki: “Ya Rasulallah,"
 },
 {
  "a": 4.55,
  "b": 7.2,
  "m": "ben kendimi şu andan itibaren [anneme vakfettim.]"
 },
 {
  "a": 7.22,
  "b": 10.68,
  "m": "Ömür boyu, o vefat edinceye kadar [hizmetinde] olsam,"
 },
 {
  "a": 10.82,
  "b": 12.56,
  "m": "[her türlü ihtiyacını] görsem,"
 },
 {
  "a": 12.66,
  "b": 14.46,
  "m": "âdeta ona [kölelik] yapsam,"
 },
 {
  "a": 14.46,
  "b": 16.62,
  "m": "[ödeşir miyiz?”] dedi."
 },
 {
  "a": 17.08,
  "b": 19.1,
  "m": "[Efendimiz] Aleyhisselatü Vesselam buyurdu ki:"
 },
 {
  "a": 20.0,
  "b": 21.46,
  "m": "“Kışın [uzun gecesinde]"
 },
 {
  "a": 21.46,
  "b": 24.94,
  "m": "[bir kerecik kalkıp] seni emzirmesine karşılık olamaz."
 },
 {
  "a": 24.96,
  "b": 27.98,
  "m": "Kışın uzun gecesinde uykudan [bir kere kalkıp]"
 },
 {
  "a": 28.0,
  "b": 31.1,
  "m": "seni emzirmiş olmasının bile [karşılığı olmaz] bu yaptıkların.”"
 },
 {
  "a": 31.14,
  "b": 32.46,
  "m": "Sahabi [hayretler] içinde"
 },
 {
  "a": 32.7,
  "b": 35.2,
  "m": "“[Nasıl olur] ya Rasulallah?” deyince"
 },
 {
  "a": 35.24,
  "b": 36.16,
  "m": "Efendimiz [buyurdular:]"
 },
 {
  "a": 36.4,
  "b": 40.5,
  "m": "“Çünkü o ne yaptıysa, sen [yaşayasın] diye yaptı."
 },
 {
  "a": 40.52,
  "b": 43.6,
  "m": "Ama sen ne yaparsan, onun [ölümünü bekleyerek] yapacaksın.”"
 }
];

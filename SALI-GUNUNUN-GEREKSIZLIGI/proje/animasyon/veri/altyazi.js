// 2_veri_hazirla.py üretti — konuşma balonları (kelime zamanlı)
const ALTYAZI = [
 {
  "tip": "normal",
  "bas": 0.66,
  "son": 2.88,
  "kelimeler": [
   {
    "k": "Salı",
    "a": 0.76,
    "b": 1.24
   },
   {
    "k": "günü",
    "a": 1.24,
    "b": 1.5
   },
   {
    "k": "kadar",
    "a": 1.5,
    "b": 1.74
   },
   {
    "k": "gereksiz",
    "a": 1.74,
    "b": 2.28
   },
   {
    "k": "bir",
    "a": 2.28,
    "b": 2.46
   },
   {
    "k": "gün",
    "a": 2.46,
    "b": 2.6
   },
   {
    "k": "yok!",
    "a": 2.6,
    "b": 3.0
   }
  ]
 },
 {
  "tip": "bagir",
  "bas": 2.9,
  "son": 4.56,
  "kelimeler": [
   {
    "k": "Yok!",
    "a": 3.0,
    "b": 3.46
   },
   {
    "k": "Yok!",
    "a": 3.82,
    "b": 4.18
   },
   {
    "k": "YOK!",
    "a": 4.18,
    "b": 4.56
   }
  ]
 },
 {
  "tip": "normal",
  "bas": 4.58,
  "son": 6.24,
  "kelimeler": [
   {
    "k": "Ya",
    "a": 4.68,
    "b": 4.84
   },
   {
    "k": "abi,",
    "a": 4.84,
    "b": 5.06
   },
   {
    "k": "direkt",
    "a": 5.06,
    "b": 5.4
   },
   {
    "k": "pazartesiden",
    "a": 5.4,
    "b": 6.3
   }
  ]
 },
 {
  "tip": "normal",
  "bas": 6.26,
  "son": 8.32,
  "kelimeler": [
   {
    "k": "çarşambaya",
    "a": 6.36,
    "b": 6.98
   },
   {
    "k": "atlasaydık",
    "a": 6.98,
    "b": 7.68
   },
   {
    "k": "ya!",
    "a": 7.74,
    "b": 8.12
   }
  ]
 },
 {
  "tip": "normal",
  "bas": 8.34,
  "son": 9.32,
  "kelimeler": [
   {
    "k": "Nesi",
    "a": 8.44,
    "b": 8.7
   },
   {
    "k": "bir",
    "a": 8.7,
    "b": 8.86
   },
   {
    "k": "gün",
    "a": 8.86,
    "b": 9.04
   },
   {
    "k": "ya",
    "a": 9.04,
    "b": 9.2
   },
   {
    "k": "bu?",
    "a": 9.2,
    "b": 9.4
   }
  ]
 },
 {
  "tip": "normal",
  "bas": 9.34,
  "son": 11.21,
  "kelimeler": [
   {
    "k": "Bu",
    "a": 9.44,
    "b": 9.62
   },
   {
    "k": "ne",
    "a": 9.94,
    "b": 10.1
   },
   {
    "k": "ya",
    "a": 10.1,
    "b": 10.24
   },
   {
    "k": "bu",
    "a": 10.24,
    "b": 10.44
   },
   {
    "k": "böyle?!",
    "a": 10.52,
    "b": 10.86
   }
  ]
 },
 {
  "tip": "inilti",
  "bas": 11.92,
  "son": 12.92,
  "kelimeler": [
   {
    "k": "Lan",
    "a": 12.02,
    "b": 12.4
   },
   {
    "k": "oğlum...",
    "a": 12.4,
    "b": 13.0
   }
  ]
 },
 {
  "tip": "inilti",
  "bas": 12.94,
  "son": 15.1,
  "kelimeler": [
   {
    "k": "Uuuuuuh!",
    "a": 13.04,
    "b": 15.0
   }
  ]
 }
];

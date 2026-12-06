# -*- coding: utf-8 -*-
"""TEK ERKEK — 1. Bölüm replikleri (senaryo.md ile aynı). vurgu: altyazıda renkli gösterilecek kelimeler."""

SESLER = {
    "ANLATICI": {"id": "tOqnHSMt5y3uRBgH7e8J", "ad": "Yusuf Suratlı (Storyteller)", "stability": 0.42, "similarity": 0.8, "style": 0.25},
    "TELSIZ":   {"id": "4XsbOSxQHw4NUVaEeo2o", "ad": "Elif (Calm & Natural)", "stability": 0.45, "similarity": 0.8},
    "KIZ":      {"id": "6GYyziau4Hk8qdg7od5c", "ad": "Betül Tuna", "stability": 0.4, "similarity": 0.8},
}

# (id, kim, metin, vurgu kelimeleri {kelime: renk}, sonrası boşluk sn)
SARI, KIRMIZI, YESIL = "sari", "kirmizi", "yesil"
REPLIKLER = [
    ("L01", "ANLATICI", "Dünyadaki tek erkek sensin.", {"tek": SARI}, 0.25),
    ("L02", "ANLATICI", "Ve sekiz milyar mutant seni arıyor.", {"mutant": YESIL, "arıyor.": KIRMIZI}, 0.35),
    ("L03", "ANLATICI", "Her şey üç hafta önce, bir hapşırıkla başladı.", {"hapşırıkla": YESIL}, 0.25),
    ("L04", "ANLATICI", "Adını bile koyamadılar. Haberlerde sadece \"Yeşil Grip\" dendi.", {"\"Yeşil": YESIL, "Grip\"": YESIL}, 0.3),
    ("L05", "ANLATICI", "Önce ateş. Sonra uykusuzluk. Sonra... gözler.", {"ateş.": KIRMIZI, "gözler.": YESIL}, 0.3),
    ("L05b", "ANLATICI", "Gözleri yeşil yanan kimse, bir daha uyumadı. Bir daha insan olmadı.", {"yeşil": YESIL, "insan": KIRMIZI}, 0.3),
    ("L06", "ANLATICI", "Yedi günde bütün dünya değişti.", {"bütün": SARI}, 0.2),
    ("L07", "ANLATICI", "Biri hariç.", {"hariç.": SARI}, 0.3),
    ("L08", "ANLATICI", "O bir kişi sensin. Burak, yirmi altı yaşında. Motokurye.", {"sensin.": SARI, "Burak,": SARI}, 0.3),
    ("L09", "ANLATICI", "Virüs sana neden bulaşmadı, bilmiyorsun. Ama onlar biliyor.", {"biliyor.": KIRMIZI}, 0.2),
    ("L10", "ANLATICI", "Kanında aşı var.", {"aşı": YESIL}, 0.45),
    ("L10b", "ANLATICI", "Tek bir damlası, bütün dünyayı geri getirebilir. Ya da seni bir laboratuvara kilitleyebilir.", {"damlası,": KIRMIZI, "kilitleyebilir.": KIRMIZI}, 0.35),
    ("L11", "ANLATICI", "Kural bir: Gece dışarı çıkma.", {"bir:": SARI, "Gece": SARI}, 0.3),
    ("L12", "ANLATICI", "Mutantlar gündüz uyuyor. Gece ise sokaklar onların.", {"uyuyor.": SARI, "onların.": KIRMIZI}, 0.25),
    ("L13", "ANLATICI", "Sen de öğle saatinde motoruna binip markete gidiyorsun.", {"öğle": SARI}, 0.25),
    ("L14", "ANLATICI", "Kasada biri uyuyor. Gözleri açık.", {"açık.": YESIL}, 0.45),
    ("L15", "ANLATICI", "Kural iki: Kalbin hızlı atmasın.", {"iki:": SARI, "Kalbin": KIRMIZI}, 0.25),
    ("L16", "ANLATICI", "Çünkü artık kalp atışını duyabiliyorlar.", {"duyabiliyorlar.": KIRMIZI}, 0.3),
    ("L17", "ANLATICI", "Kasiyer birden başını kaldırıyor. Nabzın yüz otuz.", {"kaldırıyor.": SARI, "otuz.": KIRMIZI}, 0.3),
    ("L18", "ANLATICI", "Nefesini tutuyorsun. O, yavaşça tekrar uykuya dalıyor.", {"tutuyorsun.": SARI}, 0.4),
    ("L18b", "ANLATICI", "İki şişe su, bir paket pil. Kapıdan çıkarken arkana bakmıyorsun.", {"bakmıyorsun.": SARI}, 0.35),
    ("L19", "ANLATICI", "Kural üç: Kimseye güvenme.", {"üç:": SARI, "güvenme.": KIRMIZI}, 0.25),
    ("L20", "ANLATICI", "Çünkü bazıları hâlâ konuşabiliyor. Hem de tıpkı bir insan gibi.", {"konuşabiliyor.": YESIL, "insan": SARI}, 0.35),
    ("L20b", "ANLATICI", "Annenin sesiyle. Kardeşinin sesiyle.", {"Annenin": KIRMIZI, "Kardeşinin": KIRMIZI}, 0.35),
    ("L21", "ANLATICI", "Dokuzuncu gün. Telsizden bir kadın sesi geliyor.", {"Dokuzuncu": SARI, "kadın": SARI}, 0.2),
    ("L22", "TELSIZ",   "Sağlam kalan var mı? Haydarpaşa Limanı. Cumartesi şafakta bir gemi kalkıyor.", {"Haydarpaşa": SARI, "Limanı.": SARI, "gemi": SARI}, 0.35),
    ("L23", "ANLATICI", "Cumartesiye iki gün var.", {"iki": SARI}, 0.35),
    ("L23b", "ANLATICI", "Liman on dört kilometre. Yürüyerek, gündüz, tek başına.", {"on": SARI, "dört": SARI, "tek": KIRMIZI}, 0.35),
    ("L24", "ANLATICI", "O gece kapın çalıyor.", {"çalıyor.": KIRMIZI}, 0.5),
    ("L24b", "ANLATICI", "Saat gece üç.", {"üç.": KIRMIZI}, 0.35),
    ("L25", "ANLATICI", "Kapı deliğinden bakıyorsun.", {}, 0.2),
    ("L26", "ANLATICI", "Küçük bir kız. Gözleri normal.", {"normal.": SARI}, 0.3),
    ("L27", "KIZ",      "Abi, annem limanda. Beni de götür.", {"götür.": SARI}, 0.4),
    ("L28", "ANLATICI", "Ama kızın bileğinde... yeşil bir leke var.", {"yeşil": YESIL, "leke": YESIL}, 0.5),
    ("L28b", "ANLATICI", "Uzaktan bir uğultu yükseliyor. Sürü bu sokağa geliyor.", {"Sürü": KIRMIZI}, 0.4),
    ("L29", "ANLATICI", "Sen olsan ne yapardın?", {"ne": SARI, "yapardın?": SARI}, 0.0),
]
TTS_METIN = {  # okunuşu düzeltilmiş metin (altyazı REPLIKLER'den gelir)
}

// YAYLADA AYAK İZİ — karakter çizimi (önden / arkadan), eklemli kollar, ifadeler
const C = require('./cekirdek');
const { P, egri, elips, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, KONTUR } = C;

// ---------- vücut tipleri (yerel birim; ayak tabanı = 0, yukarı = negatif y) ----------
const TIP = {
  erkek:  { h: 1000, bw: 186, bh: 228, basY: -896, boyunY: -780, boyunW: 46, omuzY: -756, omuzW: 122, belY: -520, belW: 96, kalcaY: -462, kalcaW: 100, kolU: 182, kolA: 170, kolG: 50, el: 27, bacakG: 58, lw: 5 },
  kadin:  { h: 960,  bw: 178, bh: 220, basY: -860, boyunY: -748, boyunW: 38, omuzY: -726, omuzW: 104, belY: -500, belW: 80, kalcaY: -448, kalcaW: 96, kolU: 170, kolA: 160, kolG: 42, el: 24, bacakG: 50, lw: 5 },
  yasli:  { h: 900,  bw: 182, bh: 220, basY: -798, boyunY: -688, boyunW: 40, omuzY: -668, omuzW: 112, belY: -450, belW: 100, kalcaY: -410, kalcaW: 112, kolU: 158, kolA: 150, kolG: 44, el: 24, bacakG: 50, lw: 5 },
  cocuk:  { h: 700,  bw: 178, bh: 206, basY: -594, boyunY: -490, boyunW: 34, omuzY: -474, omuzW: 82, belY: -326, belW: 70, kalcaY: -296, kalcaW: 74, kolU: 118, kolA: 108, kolG: 38, el: 21, bacakG: 42, lw: 4.5 },
};

// ---------- karakterler ----------
const TEN = { acik: '#f6d5bd', bugday: '#eac3a2', esmer: '#d9a982', yasli: '#e8c4a8' };
const K = {
  // ===== 16 YAŞINDAYDIM =====
  ZELAL:  { tip: 'kadin', ten: '#f1d0b5', goz: '#3a2418', kas: '#1c1418', sac: { stil: 'orgu', renk: '#1d1517', parlak: '#4a3c44', toka: '#c4162a' }, kiz: true,
            ust: { tur: 'ceket', renk: '#2c3a5e', ic: '#f4f1ea' }, alt: { tur: 'etek', renk: '#6a6c74' }, ayakkabi: '#2a2224', yanak: 0.34, olcek: 0.94 },
  ZELAL_KINA: { tip: 'kadin', ten: '#f1d0b5', goz: '#3a2418', kas: '#1c1418', sac: { stil: 'basortu', renk: '#c0182c', kenar: '#e8c25a', desen: '#f2d27a' }, kiz: true,
            ust: { tur: 'elbise', renk: '#4a1f5e', isleme: '#e8c25a' }, alt: { tur: 'etek', renk: '#4a1f5e', cicek: '#e8c25a' }, ayakkabi: '#2a1424', kusak: '#e0b84a', yanak: 0.3, olcek: 0.94 },
  ZELAL_GELIN: { tip: 'kadin', ten: '#f1d0b5', goz: '#3a2418', kas: '#1c1418', sac: { stil: 'basortu', renk: '#c0182c', kenar: '#e8c25a', desen: '#f2d27a' }, kiz: true,
            ust: { tur: 'elbise', renk: '#b3182a', isleme: '#e8c25a' }, alt: { tur: 'etek', renk: '#b3182a' }, ayakkabi: '#5a1018', kusak: '#e0b84a', yanak: 0.26, olcek: 0.94 },
  ZELAL_GECE: { tip: 'kadin', ten: '#f1d0b5', goz: '#3a2418', kas: '#1c1418', sac: { stil: 'uzun', renk: '#1d1517', parlak: '#4a3c44' }, kiz: true,
            ust: { tur: 'elbise', renk: '#ece6da' }, alt: { tur: 'etek', renk: '#ece6da' }, ayakkabi: '#e8c4a6', yanak: 0.2, olcek: 0.94 },
  HUSNU:  { tip: 'erkek', ten: '#dfb08b', goz: '#24180f', kas: '#151012', sac: { stil: 'kisa_yetiskin', renk: '#1a1414', parlak: '#4a4448' },
            ust: { tur: 'ceket', renk: '#2a2a31', ic: '#e9e4da' }, alt: { tur: 'pantolon', renk: '#25252b' }, ayakkabi: '#141012', biyik: '#151012', biyikKalin: true,
            gobek: 30, yanak: 0.04, kirisik: 0.5, olcek: 1.06 },
  BABA_16: { tip: 'erkek', ten: '#d9a982', goz: '#3a2a20', kas: '#7c766f', sac: { stil: 'kasket', renk: '#7c766f', sapka: '#4a4038' },
            ust: { tur: 'yelek', renk: '#6a4a32', ic: '#d9d2c2' }, alt: { tur: 'pantolon', renk: '#3d3a3a' }, ayakkabi: '#2a201c', biyik: '#8a847c', yanak: 0.08, kirisik: 0.65 },
  ANNE_16: { tip: 'kadin', ten: '#eac3a2', goz: '#3a2a20', kas: '#3a2a22', sac: { stil: 'basortu', renk: '#f2eee6', kenar: '#d8cfbf' }, kiz: true,
            ust: { tur: 'hirka', renk: '#6a4a7c', ic: '#e8ddd0' }, alt: { tur: 'etek', renk: '#7a3a48', cicek: '#e8b4b8' }, ayakkabi: '#2a201c', yanak: 0.18, kirisik: 0.45 },
  BERFIN: { tip: 'cocuk', ten: '#f2cfb4', goz: '#3a2418', kas: '#1d1517', sac: { stil: 'orgu', renk: '#1d1517', parlak: '#4a3c44', toka: '#d8263a' }, kiz: true,
            ust: { tur: 'kazak', renk: '#e07a3a' }, alt: { tur: 'etek', renk: '#5a4a7a' }, ayakkabi: '#7a3b3b', yanak: 0.6 },
  BERFIN_GECE: { tip: 'cocuk', ten: '#f2cfb4', goz: '#3a2418', kas: '#1d1517', sac: { stil: 'orgu', renk: '#1d1517', parlak: '#4a3c44', toka: '#d8263a' }, kiz: true,
            ust: { tur: 'pijama', renk: '#f0c9d6' }, alt: { tur: 'pantolon', renk: '#f0c9d6', desen: 'nokta' }, ayakkabi: '#e0a0b4', yanak: 0.55 },
  HATICE: { tip: 'yasli', ten: '#dcb79c', goz: '#2a1e18', kas: '#5a5458', sac: { stil: 'tulbent', renk: '#1c1a1e', kenar: '#3a3640', tel: '#b9b3ab' }, kiz: true,
            ust: { tur: 'yelek', renk: '#1f1d22', ic: '#38343c' }, alt: { tur: 'etek', renk: '#18161a' }, ayakkabi: '#141214', yanak: 0, kirisik: 1, olcek: 1.05 },
  OGRETMEN: { tip: 'kadin', ten: '#f3d6c0', goz: '#5b3a24', kas: '#4a3022', sac: { stil: 'atkuyrugu', renk: '#5b3b29', parlak: '#86593d' }, kiz: true,
            ust: { tur: 'ceket', renk: '#6b7a4a', ic: '#f2ede2' }, alt: { tur: 'etek', renk: '#4a4a52' }, ayakkabi: '#4a3328', yanak: 0.3 },
  FADIME: { tip: 'yasli', ten: '#e8c4a8', goz: '#4a3a30', kas: '#b9b2aa', sac: { stil: 'tulbent', renk: '#f3eee4', kenar: '#d8cfbf', tel: '#c9c3bb' }, kiz: true,
            ust: { tur: 'yelek', renk: '#3e5a4a', ic: '#efe8dc' }, alt: { tur: 'etek', renk: '#5a2f3a', cicek: '#e8b4b8' }, ayakkabi: '#3a2c26', yanak: 0.28, kirisik: 1 },
  KOYLU_K1: { tip: 'kadin', ten: '#e6bb98', goz: '#3a2a20', kas: '#3a2a22', sac: { stil: 'basortu', renk: '#3f7a5a', kenar: '#2e5a42', desen: '#f2e6a0' }, kiz: true,
            ust: { tur: 'hirka', renk: '#a8743a', ic: '#efe4d2' }, alt: { tur: 'etek', renk: '#3a4a6a', cicek: '#f2c0a0' }, ayakkabi: '#2a201c', yanak: 0.3, kirisik: 0.2 },
  KOYLU_K2: { tip: 'kadin', ten: '#f0c8a8', goz: '#3a2a20', kas: '#3a2a22', sac: { stil: 'basortu', renk: '#d8a83a', kenar: '#a8802a', desen: '#c0392b' }, kiz: true,
            ust: { tur: 'hirka', renk: '#8a2f4a', ic: '#efe4d2' }, alt: { tur: 'etek', renk: '#2f5a4a', cicek: '#f2e0a0' }, ayakkabi: '#2a201c', yanak: 0.35 },
  // ===== KAPICI DAİRESİ =====
  DEFNE:  { tip: 'kadin', ten: '#f3d2bb', goz: '#3b2a22', kas: '#1f1a22', sac: { stil: 'kakul', renk: '#211c26', parlak: '#4c465c' }, kiz: true,
            gozluk: { renk: '#4a3328', tur: 'yuvarlak' },
            ust: { tur: 'hirka', renk: '#d9a033', ic: '#8f9096' }, alt: { tur: 'pantolon', renk: '#4a6288' }, ayakkabi: '#e6dfd2', yanak: 0.32 },
  DEFNE_KAPICI: { tip: 'kadin', ten: '#f3d2bb', goz: '#3b2a22', kas: '#1f1a22', sac: { stil: 'kakul', renk: '#211c26', parlak: '#4c465c' }, kiz: true,
            gozluk: { renk: '#4a3328', tur: 'yuvarlak' },
            ust: { tur: 'hirka', renk: '#d9a033', ic: '#8f9096' }, alt: { tur: 'pantolon', renk: '#4a6288' }, ayakkabi: '#e6dfd2', yanak: 0.32 , onluk: '#8e9194' },
  DEFNE_GECE: { tip: 'kadin', ten: '#f3d2bb', goz: '#3b2a22', kas: '#1f1a22', sac: { stil: 'kakul', renk: '#211c26', parlak: '#4c465c' }, kiz: true,
            gozluk: { renk: '#4a3328', tur: 'yuvarlak' },
            ust: { tur: 'hirka', renk: '#d9a033', ic: '#c9bfe0' }, alt: { tur: 'pantolon', renk: '#c9bfe0', desen: 'nokta' }, ayakkabi: '#e6dfd2', yanak: 0.25 },
  DEFNE_ONLUK: { tip: 'kadin', ten: '#f3d2bb', goz: '#3b2a22', kas: '#1f1a22', sac: { stil: 'kakul', renk: '#211c26', parlak: '#4c465c' }, kiz: true,
            gozluk: { renk: '#4a3328', tur: 'yuvarlak' },
            ust: { tur: 'hirka', renk: '#c9bfe0', ic: '#c9bfe0' }, alt: { tur: 'pantolon', renk: '#c9bfe0', desen: 'nokta' }, ayakkabi: '#e6dfd2', yanak: 0.2, onluk: '#8e9194' },
  RIZA:   { tip: 'yasli', ten: '#e2b896', goz: '#3a2a20', kas: '#d9d4cc', sac: { stil: 'kel', renk: '#e6e2da', parlak: '#ffffff' },
            ust: { tur: 'yelek', renk: '#5a4f45', ic: '#d8d2c4' }, alt: { tur: 'pantolon', renk: '#3d3a38' }, ayakkabi: '#2d2f3a', biyik: '#cfcac2', biyikKalin: true,
            onluk: '#8e9194', yanak: 0.1, kirisik: 0.8, olcek: 1.06 },
  EMINE:  { tip: 'yasli', ten: '#efcdb5', goz: '#4a3a30', kas: '#a8502e', sac: { stil: 'bigudi', renk: '#b4512f', parlak: '#d8774c', bigudi: ['#f2a7c3', '#9cc9e8', '#f2a7c3', '#f6e08a', '#9cc9e8'] }, kiz: true,
            ust: { tur: 'hirka', renk: '#e99ab4', ic: '#fbf1ec', dantel: true }, alt: { tur: 'etek', renk: '#e48fac' }, ayakkabi: '#c8708e', yanak: 0.4, kirisik: 0.9 },
  NECDET: { tip: 'erkek', ten: '#ecc3a3', goz: '#3a2a20', kas: '#6a6460', sac: { stil: 'kel', renk: '#8f8a84', parlak: '#c9c4be' }, gozluk: { renk: '#231c1a', tur: 'kalin' },
            ust: { tur: 'hirka', renk: '#7a5a3e', ic: '#e3dccb' }, alt: { tur: 'pantolon', renk: '#4a4542' }, ayakkabi: '#2a201c', gobek: 34, yanak: 0.18, kirisik: 0.45 },
  NECDET_GECE: { tip: 'erkek', ten: '#ecc3a3', goz: '#3a2a20', kas: '#6a6460', sac: { stil: 'kel', renk: '#8f8a84', parlak: '#c9c4be' }, gozluk: { renk: '#231c1a', tur: 'kalin' },
            ust: { tur: 'hirka', renk: '#6e2a30', ic: '#d8cfc0' }, alt: { tur: 'pantolon', renk: '#3c3a4a' }, ayakkabi: '#4a2a22', gobek: 34, yanak: 0.18, kirisik: 0.45 },
  // ===== 2. SEZON =====
  NERIMAN:{ tip: 'kadin', ten: '#f1cdb2', goz: '#3a2620', kas: '#5a2e1e', sac: { stil: 'topuz', renk: '#7a3a24', parlak: '#b0623e' }, kiz: true, ruj: '#b51f2e', kolye: '#f7f2e6',
            ust: { tur: 'ceket', renk: '#b8895a', ic: '#f3ebdc' }, alt: { tur: 'etek', renk: '#2c2833' }, ayakkabi: '#6a1a22', yanak: 0.16, kirisik: 0.3, olcek: 1.02 },
  ARDA_PIJAMA: { tip: 'cocuk', ten: '#f2cfb4', goz: '#3a2618', kas: '#5a3820', sac: { stil: 'kivircik', renk: '#7a4a2a', parlak: '#a46a40' },
            ust: { tur: 'pijama', renk: '#8fc0e6' }, alt: { tur: 'pantolon', renk: '#8fc0e6', desen: 'nokta' }, ayakkabi: '#3f6fb5', yanak: 0.55 },
  SELIN:  { tip: 'kadin', ten: '#f3d6c0', goz: '#3b2a22', kas: '#4a3022', sac: { stil: 'uzun', renk: '#6a4a30', parlak: '#9a7050' }, kiz: true,
            ust: { tur: 'kazak', renk: '#e9dfc8' }, alt: { tur: 'etek', renk: '#8fa8c8' }, ayakkabi: '#6a5040', yanak: 0.3 },
  ARDA:   { tip: 'cocuk', ten: '#f2cfb4', goz: '#3a2618', kas: '#5a3820', sac: { stil: 'kivircik', renk: '#7a4a2a', parlak: '#a46a40' },
            ust: { tur: 'kazak', renk: '#3f6fb5', desen: 'roket' }, alt: { tur: 'pantolon', renk: '#555a6b' }, ayakkabi: '#b8452f', yanak: 0.55 },
  ELIF:   { tip: 'kadin', ten: TEN.acik, goz: '#6b4a2e', kas: '#4a3022', sac: { stil: 'atkuyrugu', renk: '#5b3b29', parlak: '#86593d' }, kiz: true,
            ust: { tur: 'mont', renk: '#8e2f3a', ic: '#efe4d2' }, alt: { tur: 'pantolon', renk: '#4b5f86' }, ayakkabi: '#4a3328', yanak: 0.35 },
  ELIF_EV:{ tip: 'kadin', ten: TEN.acik, goz: '#6b4a2e', kas: '#4a3022', sac: { stil: 'atkuyrugu', renk: '#5b3b29', parlak: '#86593d' }, kiz: true,
            ust: { tur: 'balikci', renk: '#eee2cc' }, alt: { tur: 'pantolon', renk: '#4b5f86' }, ayakkabi: '#4a3328', yanak: 0.35 },
  BARAN:  { tip: 'cocuk', ten: '#f0cfb6', goz: '#2b2220', kas: '#1d1718', sac: { stil: 'kisa', renk: '#211b1e', parlak: '#3d3a4a' },
            ust: { tur: 'kazak', renk: '#2f3d63', bol: true }, alt: { tur: 'pantolon', renk: '#6b6b70', yama: '#7d6a55' }, ayakkabi: '#3a2c26', atki: '#c0392b', yanak: 0.18, soluk: true },
  ZEHRA:  { tip: 'cocuk', ten: '#f7d7c0', goz: '#5b3a24', kas: '#5b3a24', sac: { stil: 'orgu', renk: '#7a4a2a', parlak: '#a06a40', toka: '#e86a8a' }, kiz: true,
            ust: { tur: 'hirka', renk: '#e9b949', ic: '#f2a0a8' }, alt: { tur: 'etek', renk: '#c8667a' }, ayakkabi: '#7a3b3b', yanak: 0.6 },
  DILAN:  { tip: 'cocuk', ten: '#f0cfb6', goz: '#2b2220', kas: '#1d1718', sac: { stil: 'uzun', renk: '#1f1a1d', parlak: '#3f3a4a' }, kiz: true,
            ust: { tur: 'pijama', renk: '#d9cfe6' }, alt: { tur: 'pantolon', renk: '#c9bfdc' }, ayakkabi: '#6b5a5a', atki: '#c0392b', yanak: 0.35, olcek: 1.08 },
  NINE:   { tip: 'yasli', ten: TEN.yasli, goz: '#4a3a30', kas: '#b9b2aa', sac: { stil: 'tulbent', renk: '#f3eee4', kenar: '#d8cfbf', tel: '#c9c3bb' }, kiz: true,
            ust: { tur: 'yelek', renk: '#6a4a7c', ic: '#efe8dc' }, alt: { tur: 'etek', renk: '#7a2f3a', cicek: '#e8b4b8' }, ayakkabi: '#3a2c26', yanak: 0.25, kirisik: 1 },
  MUHTAR: { tip: 'erkek', ten: TEN.bugday, goz: '#3a2a20', kas: '#8b847c', sac: { stil: 'kasket', renk: '#8b847c', sapka: '#5a4b3c' },
            ust: { tur: 'ceket', renk: '#7a5a3e', ic: '#d9d2c2' }, alt: { tur: 'pantolon', renk: '#3d3a3a' }, ayakkabi: '#2a201c', biyik: '#8d8680', yanak: 0.12, kirisik: 0.5 },
  SOFOR:  { tip: 'erkek', ten: TEN.esmer, goz: '#2e221c', kas: '#2e2626', sac: { stil: 'kisa_yetiskin', renk: '#3a3434', parlak: '#6a6464' },
            ust: { tur: 'kazak', renk: '#6d7268' }, alt: { tur: 'pantolon', renk: '#3a3a40' }, ayakkabi: '#2a201c', sakal: true, yanak: 0.08, kirisik: 0.4 },
  KADIN:  { tip: 'kadin', ten: TEN.bugday, goz: '#3a2a20', kas: '#3a2a22', sac: { stil: 'basortu', renk: '#8a6aa0', kenar: '#6d5282', desen: '#e7d27a' }, kiz: true,
            ust: { tur: 'hirka', renk: '#5a6b4a', ic: '#d9cdb5' }, alt: { tur: 'etek', renk: '#4a3a52' }, ayakkabi: '#2a201c', yanak: 0.2, kirisik: 0.3 },
  COCUK_A:{ tip: 'cocuk', ten: '#e6bb98', goz: '#2b2220', kas: '#2b2220', sac: { stil: 'kisa', renk: '#3a2a22', parlak: '#5a4636' }, ust: { tur: 'kazak', renk: '#5f8a5a' }, alt: { tur: 'pantolon', renk: '#4b4f60' }, ayakkabi: '#3a2c26', yanak: 0.3 },
  COCUK_B:{ tip: 'cocuk', ten: '#f2cdb0', goz: '#4a3020', kas: '#4a3020', sac: { stil: 'uzun', renk: '#4a2f22', parlak: '#6c4632' }, kiz: true, ust: { tur: 'kazak', renk: '#b8577a' }, alt: { tur: 'etek', renk: '#555a78' }, ayakkabi: '#5a3030', yanak: 0.45 },
  COCUK_C:{ tip: 'cocuk', ten: '#dcae8a', goz: '#2b2220', kas: '#2b2220', sac: { stil: 'kisa', renk: '#141012', parlak: '#33303c' }, ust: { tur: 'kazak', renk: '#a8743a' }, alt: { tur: 'pantolon', renk: '#3f4552' }, ayakkabi: '#3a2c26', yanak: 0.3 },
  COCUK_D:{ tip: 'cocuk', ten: '#f0c8a8', goz: '#3a2a22', kas: '#3a2a22', sac: { stil: 'orgu', renk: '#2a1e1a', parlak: '#4a3a32', toka: '#5aa0d8' }, kiz: true, ust: { tur: 'kazak', renk: '#6f86b8' }, alt: { tur: 'etek', renk: '#6a4a5a' }, ayakkabi: '#3a2c26', yanak: 0.4 },
  COCUK_E:{ tip: 'cocuk', ten: '#e9c09c', goz: '#2b2220', kas: '#2b2220', sac: { stil: 'kisa', renk: '#5a3b26', parlak: '#7d5638' }, ust: { tur: 'kazak', renk: '#8a3f3f' }, alt: { tur: 'pantolon', renk: '#4b4f60' }, ayakkabi: '#3a2c26', yanak: 0.3 },
  // ===== ANNEM ARIYOR =====
  DEFNE_YAS: { tip: 'kadin', ten: '#f2d0b8', goz: '#3a2620', kas: '#2a1c18', sac: { stil: 'uzun', renk: '#3a2620', parlak: '#6a4a3a' }, kiz: true,
            ust: { tur: 'kazak', renk: '#232128' }, alt: { tur: 'pantolon', renk: '#1c1a20' }, ayakkabi: '#141216', yanak: 0.12, soluk: true },
  DEFNE_EV: { tip: 'kadin', ten: '#f2d0b8', goz: '#3a2620', kas: '#2a1c18', sac: { stil: 'uzun', renk: '#3a2620', parlak: '#6a4a3a' }, kiz: true,
            ust: { tur: 'kazak', renk: '#8d9098' }, alt: { tur: 'pantolon', renk: '#4a4d58' }, ayakkabi: '#d8d4cc', yanak: 0.1, soluk: true },
  BABA_TAKIM: { tip: 'erkek', ten: '#e2b896', goz: '#2e221c', kas: '#7a746e', sac: { stil: 'kisa_yetiskin', renk: '#6a6560', parlak: '#a8a39c' }, gozluk: { renk: '#1e1a1a', tur: 'kalin' },
            ust: { tur: 'ceket', renk: '#1d1d23', ic: '#dcd8d0' }, alt: { tur: 'pantolon', renk: '#1a1a20' }, ayakkabi: '#0e0c0e', biyik: '#a09a92', yanak: 0, kirisik: 0.55, olcek: 1.02 },
  BABA_MONT: { tip: 'erkek', ten: '#e2b896', goz: '#2e221c', kas: '#7a746e', sac: { stil: 'kisa_yetiskin', renk: '#6a6560', parlak: '#a8a39c' }, gozluk: { renk: '#1e1a1a', tur: 'kalin' },
            ust: { tur: 'mont', renk: '#1f2a44', ic: '#3a3a42' }, alt: { tur: 'pantolon', renk: '#24242a' }, ayakkabi: '#3a2a1e', biyik: '#a09a92', yanak: 0, kirisik: 0.55, olcek: 1.02 },
  BABA_KAZAK: { tip: 'erkek', ten: '#e2b896', goz: '#2e221c', kas: '#7a746e', sac: { stil: 'kisa_yetiskin', renk: '#6a6560', parlak: '#a8a39c' }, gozluk: { renk: '#1e1a1a', tur: 'kalin' },
            ust: { tur: 'balikci', renk: '#2e3038' }, alt: { tur: 'pantolon', renk: '#24242a' }, ayakkabi: '#2a2420', biyik: '#a09a92', yanak: 0, kirisik: 0.55, olcek: 1.02 },
  EGE_YAS: { tip: 'cocuk', ten: '#f2cfb6', goz: '#3a2618', kas: '#4a3020', sac: { stil: 'kisa', renk: '#4a3224', parlak: '#6e4c36' },
            ust: { tur: 'kazak', renk: '#26242c' }, alt: { tur: 'pantolon', renk: '#2e2e36' }, ayakkabi: '#1a1618', yanak: 0.4 },
  EGE_GECE: { tip: 'cocuk', ten: '#f2cfb6', goz: '#3a2618', kas: '#4a3020', sac: { stil: 'kisa', renk: '#4a3224', parlak: '#6e4c36' },
            ust: { tur: 'pijama', renk: '#9db6d6' }, alt: { tur: 'pantolon', renk: '#9db6d6', desen: 'nokta' }, ayakkabi: '#5a7aa8', yanak: 0.45 },
  TEYZE:  { tip: 'yasli', ten: '#e4bfa2', goz: '#3a2a22', kas: '#6a625c', sac: { stil: 'basortu', renk: '#d6c6a4', kenar: '#b8a682' }, kiz: true,
            ust: { tur: 'hirka', renk: '#1f1d22', ic: '#3a363e' }, alt: { tur: 'etek', renk: '#26242a' }, ayakkabi: '#141214', yanak: 0.1, kirisik: 0.95 },
  ANNE_S: { tip: 'kadin', ten: '#f0cdb2', goz: '#4a3024', kas: '#4a3024', sac: { stil: 'topuz', renk: '#5e3e2c', parlak: '#8a6248' }, kiz: true,
            ust: { tur: 'hirka', renk: '#b06a5a', ic: '#f2e6d6' }, alt: { tur: 'etek', renk: '#5a4a6a' }, ayakkabi: '#4a3030', yanak: 0.35, kirisik: 0.25 },
  MISAFIR_A: { tip: 'erkek', ten: '#dcae8a', goz: '#2b2220', kas: '#3a3030', sac: { stil: 'kisa_yetiskin', renk: '#2a2424', parlak: '#4a4444' },
            ust: { tur: 'ceket', renk: '#2a2a32', ic: '#cfcac0' }, alt: { tur: 'pantolon', renk: '#24242a' }, ayakkabi: '#141012', biyik: '#2a2424', yanak: 0.05, kirisik: 0.3 },
  MISAFIR_B: { tip: 'kadin', ten: '#ecc4a4', goz: '#3a2a20', kas: '#3a2a22', sac: { stil: 'basortu', renk: '#3a3a46', kenar: '#2a2a34' }, kiz: true,
            ust: { tur: 'hirka', renk: '#2e2a30', ic: '#5a5460' }, alt: { tur: 'etek', renk: '#24222a' }, ayakkabi: '#141214', yanak: 0.12, kirisik: 0.3 },
  MISAFIR_C: { tip: 'yasli', ten: '#e2bc9c', goz: '#3a2a22', kas: '#cfc8c0', sac: { stil: 'kel', renk: '#d8d2ca', parlak: '#f2ede6' },
            ust: { tur: 'yelek', renk: '#2a2a30', ic: '#6a6670' }, alt: { tur: 'pantolon', renk: '#26262c' }, ayakkabi: '#141012', biyik: '#d0cac2', yanak: 0.05, kirisik: 0.8 },
  // ===== YAYLADA AYAK İZİ =====
  ELA:    { tip: 'kadin', ten: '#f4d3bc', goz: '#4a2e22', kas: '#2e1e18', sac: { stil: 'uzun', renk: '#3b261e', parlak: '#6e4a3a' }, kiz: true, bere: { renk: '#c33a32', ponpon: '#f4eee4', serit: '#f4eee4' },
            ust: { tur: 'mont', renk: '#27395a', ic: '#1c2638' }, alt: { tur: 'pantolon', renk: '#2a2e3a' }, ayakkabi: '#5a3a2a', atki: '#e8dcc2', yanak: 0.42, olcek: 0.93 },
  ELA_GECE: { tip: 'kadin', ten: '#f4d3bc', goz: '#4a2e22', kas: '#2e1e18', sac: { stil: 'uzun', renk: '#3b261e', parlak: '#6e4a3a' }, kiz: true,
            ust: { tur: 'hirka', renk: '#e2d6c2', ic: '#8a6a7c' }, alt: { tur: 'pantolon', renk: '#7a6a8c' }, ayakkabi: '#e8e2d8', yanak: 0.3, olcek: 0.93 },
  EMIR:   { tip: 'cocuk', ten: '#f3d0b6', goz: '#3a2618', kas: '#4a3020', sac: { stil: 'kisa', renk: '#4a3020', parlak: '#70503a' }, bere: { renk: '#2f6fb0', ponpon: '#f4eee4' },
            ust: { tur: 'mont', renk: '#e0a628', ic: '#b07a18' }, alt: { tur: 'pantolon', renk: '#3a3f56' }, ayakkabi: '#7a2a2a', yanak: 0.55 },
  EMIR_GECE: { tip: 'cocuk', ten: '#f3d0b6', goz: '#3a2618', kas: '#4a3020', sac: { stil: 'kisa', renk: '#4a3020', parlak: '#70503a' },
            ust: { tur: 'pijama', renk: '#8fb0d8' }, alt: { tur: 'pantolon', renk: '#8fb0d8', desen: 'nokta' }, ayakkabi: '#f0cdb4', yanak: 0.45 },
  BABA:   { tip: 'erkek', ten: '#e2b590', goz: '#2e221c', kas: '#241a16', sac: { stil: 'kisa_yetiskin', renk: '#2a201c', parlak: '#54463e' },
            ust: { tur: 'mont', renk: '#4a5236', ic: '#2e3222' }, alt: { tur: 'pantolon', renk: '#2c2a30' }, ayakkabi: '#3a2a1e', sakal: true, biyik: '#2a201c', yanak: 0.05, kirisik: 0.25, olcek: 1.03 },
  BABA_GECE: { tip: 'erkek', ten: '#e2b590', goz: '#2e221c', kas: '#241a16', sac: { stil: 'kisa_yetiskin', renk: '#2a201c', parlak: '#54463e' },
            ust: { tur: 'balikci', renk: '#6a4e3a' }, alt: { tur: 'pantolon', renk: '#3a3640' }, ayakkabi: '#4a4048', sakal: true, biyik: '#2a201c', yanak: 0.05, kirisik: 0.25, olcek: 1.03 },
  ANNE:   { tip: 'kadin', ten: '#f0cbb0', goz: '#4a3024', kas: '#3a2418', sac: { stil: 'topuz', renk: '#4a2e22', parlak: '#7a5240' }, kiz: true,
            ust: { tur: 'mont', renk: '#6e2e44', ic: '#4a1e2e' }, alt: { tur: 'pantolon', renk: '#2e2a36' }, ayakkabi: '#3a2828', atki: '#d8c8a6', yanak: 0.3, kirisik: 0.2 },
  ANNE_GECE: { tip: 'kadin', ten: '#f0cbb0', goz: '#4a3024', kas: '#3a2418', sac: { stil: 'topuz', renk: '#4a2e22', parlak: '#7a5240' }, kiz: true,
            ust: { tur: 'hirka', renk: '#7c7e88', ic: '#e4dacb' }, alt: { tur: 'pantolon', renk: '#4a4658' }, ayakkabi: '#5a5260', yanak: 0.25, kirisik: 0.2 },
  YUSUF:  { tip: 'yasli', ten: '#d9a884', goz: '#3a2a20', kas: '#e8e4dc', sac: { stil: 'kasket', renk: '#e2ddd4', sapka: '#3e362e' },
            ust: { tur: 'mont', renk: '#5a4430', ic: '#3a2c20' }, alt: { tur: 'pantolon', renk: '#3a3430' }, ayakkabi: '#241c16', biyik: '#f2eee8', biyikKalin: true, yanak: 0.12, kirisik: 0.95 },
};

// ---------- kol pozları: [üst kol açısı, dirsek bükümü] derece; 0 = aşağı, + = dışa ----------
const KOL = {
  yan: [7, 3], yan2: [12, -6], bel: [38, -105], onde: [-10, -62], telefon: [-6, -128], kulak: [22, -168],
  salla: [150, -30], uzan: [168, 6], fotograf: [-18, -150], fener: [24, -62], saril: [-14, -142], isaret: [96, 8],
  orgu: [-12, -96], arka: [-8, 18], cep: [6, -20], kapi: [32, -40], tut: [10, -70], cene: [-14, -158], tahta: [62, -40],
};

const RENK_KONTUR = KONTUR;
const lerp6 = (a, b, f) => a + (b - a) * f;

function kolNoktalari(b, taraf, kol, t) {
  // taraf: -1 ekranın solu (karakterin sağ kolu), +1 sağı
  let [a1, buk] = Array.isArray(kol) ? kol : (KOL[kol] || KOL.yan);
  if (kol === 'salla') buk += Math.sin(t * 9) * 22;
  const S = [taraf * (b.omuzW - b.kolG * 0.45), b.omuzY + b.kolG * 0.42];
  const r1 = a1 * Math.PI / 180, r2 = (a1 + buk) * Math.PI / 180;
  const E = [S[0] + Math.sin(r1) * taraf * b.kolU, S[1] + Math.cos(r1) * b.kolU];
  const El = [E[0] + Math.sin(r2) * taraf * b.kolA, E[1] + Math.cos(r2) * b.kolA];
  return { S, E, El };
}

// ---------- saç ----------
function sacArka(ctx, k, b, o) {
  const s = k.sac, w = b.bw, h = b.bh, y0 = b.basY, lw = b.lw;
  const r = o.ruzgar || 0;
  if (s.stil === 'atkuyrugu') {
    // kafanın arkasındaki hacim + boyun arkasına düşen kuyruk ucu
    sekil(ctx, egri([[-w * 0.56, y0 - h * 0.05], [-w * 0.5, y0 - h * 0.45], [0, y0 - h * 0.6], [w * 0.5, y0 - h * 0.45], [w * 0.56, y0 - h * 0.05], [w * 0.46, y0 + h * 0.3], [-w * 0.46, y0 + h * 0.3]]), s.renk, { lw });
    sekil(ctx, egri([[w * 0.28, y0 + h * 0.2], [w * 0.5 + r * 10, y0 + h * 0.5], [w * 0.44 + r * 18, y0 + h * 0.95], [w * 0.3 + r * 14, y0 + h * 1.05], [w * 0.3, y0 + h * 0.6]]), koyu(s.renk, 0.08), { lw });
  } else if (s.stil === 'uzun') {
    const L = o.yon === 'arka' ? 1.25 : 1.15;
    sekil(ctx, egri([[-w * 0.58, y0 - h * 0.1], [-w * 0.5, y0 - h * 0.5], [0, y0 - h * 0.6], [w * 0.5, y0 - h * 0.5], [w * 0.58, y0 - h * 0.1],
      [w * 0.62 + r * 12, y0 + h * 0.6], [w * 0.6 + r * 22, y0 + h * L], [0, y0 + h * (L + 0.05)], [-w * 0.6 + r * 16, y0 + h * L], [-w * 0.62 + r * 8, y0 + h * 0.6]]), s.renk, { lw });
  } else if (s.stil === 'orgu') {
    for (const tr of [-1, 1]) {
      const x0 = tr * w * 0.47, sal = Math.sin((o.t || 0) * 2 + tr) * 4 + r * 10;
      for (let i = 0; i < 6; i++) {
        const yy = y0 + h * 0.25 + i * h * 0.14, xx = x0 + tr * 6 + sal * (i / 5);
        sekil(ctx, elips(xx, yy, w * 0.085, h * 0.085, tr * 0.3), i % 2 ? koyu(s.renk, 0.06) : s.renk, { lw: lw * 0.8 });
      }
      const yy = y0 + h * 0.25 + 6 * h * 0.14 - 8, xx = x0 + tr * 6 + sal;
      sekil(ctx, elips(xx, yy - 10, w * 0.06, h * 0.035), s.toka, { lw: lw * 0.7 });
      cizgi(ctx, [[xx - 8, yy - 2], [xx - 10, yy + 26]], 7, s.renk); cizgi(ctx, [[xx + 6, yy - 2], [xx + 9, yy + 24]], 7, s.renk);
    }
  } else if (s.stil === 'kakul') {
    // küt kesim: yanaklara kadar inen hacim
    sekil(ctx, egri([[-w * 0.6, y0 - h * 0.05], [-w * 0.54, y0 - h * 0.48], [0, y0 - h * 0.62], [w * 0.54, y0 - h * 0.48], [w * 0.6, y0 - h * 0.05],
      [w * 0.62 + r * 8, y0 + h * 0.34], [w * 0.5 + r * 10, y0 + h * 0.44], [-w * 0.5 + r * 8, y0 + h * 0.44], [-w * 0.62 + r * 6, y0 + h * 0.34]]), s.renk, { lw });
  } else if (s.stil === 'topuz') {
    // tepede yuvarlak topuz (yüzün arkasında kalır, üstten görünür)
    sekil(ctx, elips(w * 0.04, y0 - h * 0.6, w * 0.3, h * 0.22), koyu(s.renk, 0.05), { lw, golge: (c) => {
      c.strokeStyle = rgba(s.parlak, 0.7); c.lineWidth = 5; c.lineCap = 'round';
      c.stroke(egri([[-w * 0.16, y0 - h * 0.66], [w * 0.02, y0 - h * 0.76], [w * 0.2, y0 - h * 0.68]], false));
      c.strokeStyle = rgba(koyu(s.renk, 0.4), 0.5); c.lineWidth = 3; c.stroke(egri([[-w * 0.2, y0 - h * 0.56], [w * 0.05, y0 - h * 0.48], [w * 0.28, y0 - h * 0.58]], false)); } });
    sekil(ctx, egri([[-w * 0.56, y0 + h * 0.02], [-w * 0.52, y0 - h * 0.46], [0, y0 - h * 0.6], [w * 0.52, y0 - h * 0.46], [w * 0.56, y0 + h * 0.02], [w * 0.44, y0 + h * 0.16], [-w * 0.44, y0 + h * 0.16]]), s.renk, { lw });
  } else if (s.stil === 'bigudi') {
    sekil(ctx, egri([[-w * 0.6, y0 + h * 0.05], [-w * 0.56, y0 - h * 0.45], [0, y0 - h * 0.62], [w * 0.56, y0 - h * 0.45], [w * 0.6, y0 + h * 0.05], [w * 0.46, y0 + h * 0.22], [-w * 0.46, y0 + h * 0.22]]), s.renk, { lw });
  } else if (s.stil === 'kivircik') {
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.95 + i * 0.137); sekil(ctx, elips(Math.cos(a) * w * 0.52, y0 + Math.sin(a) * h * 0.52 + h * 0.02, w * 0.15, h * 0.13), koyu(s.renk, 0.08), { lw: lw * 0.8 }); }
  } else if (s.stil === 'tulbent' || s.stil === 'basortu') {
    // başörtüsü arka kütlesi: başı sarar, omuzlara iner
    sekil(ctx, egri([[-w * 0.62, y0 - h * 0.05], [-w * 0.55, y0 - h * 0.5], [0, y0 - h * 0.64], [w * 0.55, y0 - h * 0.5], [w * 0.62, y0 - h * 0.05],
      [w * 0.66, y0 + h * 0.45], [w * 0.8, y0 + h * 0.75], [0, y0 + h * 0.8], [-w * 0.8, y0 + h * 0.75], [-w * 0.66, y0 + h * 0.45]]), s.renk, { lw,
      golge: (c) => { c.fillStyle = rgba(s.kenar, 0.5); c.fill(egri([[-w, y0 + h * 0.3], [w, y0 + h * 0.3], [w, y0 + h], [-w, y0 + h]])); } });
  }
}

function sacOn(ctx, k, b, o) {
  const s = k.sac, w = b.bw, h = b.bh, y0 = b.basY, lw = b.lw;
  const dx = (o.don || 0) * w * 0.06;
  if (s.stil === 'atkuyrugu') {
    const yol = egri([[-w * 0.53, y0 + h * 0.06], [-w * 0.52, y0 - h * 0.3], [-w * 0.2, y0 - h * 0.52], [w * 0.25, y0 - h * 0.5], [w * 0.52, y0 - h * 0.28],
      [w * 0.53, y0 + h * 0.05], [w * 0.42, y0 - h * 0.12], [w * 0.1 + dx, y0 - h * 0.26], [-w * 0.18 + dx, y0 - h * 0.16], [-w * 0.42, y0 - h * 0.02]]);
    sekil(ctx, yol, s.renk, { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.9); c.lineWidth = 7; c.lineCap = 'round';
      c.stroke(egri([[-w * 0.3, y0 - h * 0.36], [-w * 0.05, y0 - h * 0.45], [w * 0.2, y0 - h * 0.44]], false)); } });
    // yüzü çerçeveleyen tutamlar
    sekil(ctx, egri([[-w * 0.5, y0 - h * 0.1], [-w * 0.42, y0 + h * 0.1], [-w * 0.46, y0 + h * 0.36], [-w * 0.54, y0 + h * 0.2]]), s.renk, { lw: lw * 0.8 });
    sekil(ctx, egri([[w * 0.5, y0 - h * 0.1], [w * 0.43, y0 + h * 0.1], [w * 0.46, y0 + h * 0.34], [w * 0.54, y0 + h * 0.2]]), s.renk, { lw: lw * 0.8 });
  } else if (s.stil === 'kisa' || s.stil === 'kisa_yetiskin') {
    const ad = s.stil === 'kisa' ? 1 : 0.7;
    const pts = [[-w * 0.53, y0 + h * 0.02], [-w * 0.54, y0 - h * 0.32], [-w * 0.25, y0 - h * 0.56], [w * 0.2, y0 - h * 0.56], [w * 0.52, y0 - h * 0.34], [w * 0.54, y0 + h * 0.0]];
    // kâkül: zikzak alt kenar
    const kakul = [[w * 0.46, y0 - h * 0.12], [w * 0.36 + dx, y0 - h * (0.2 - 0.06 * ad)], [w * 0.26 + dx, y0 - h * 0.15], [w * 0.14 + dx, y0 - h * (0.22 - 0.07 * ad)],
      [w * 0.02 + dx, y0 - h * 0.16], [-w * 0.12 + dx, y0 - h * (0.24 - 0.08 * ad)], [-w * 0.24 + dx, y0 - h * 0.17], [-w * 0.36 + dx, y0 - h * (0.22 - 0.05 * ad)], [-w * 0.46, y0 - h * 0.12]];
    const yol = P(); yol.moveTo(...pts[0]);
    const e = egri([...pts], false); // dış kontur
    const tum = egri([...pts, ...kakul.map(p => p)], true, 0.3);
    sekil(ctx, tum, s.renk, { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.8); c.lineWidth = 6; c.lineCap = 'round';
      c.stroke(egri([[-w * 0.28, y0 - h * 0.42], [0, y0 - h * 0.5], [w * 0.22, y0 - h * 0.45]], false)); } });
    if (s.stil === 'kisa_yetiskin') { // şakaklarda kır
      cizgi(ctx, [[-w * 0.5, y0 - h * 0.12], [-w * 0.5, y0 + h * 0.02]], 6, '#9a9494'); cizgi(ctx, [[w * 0.5, y0 - h * 0.12], [w * 0.5, y0 + h * 0.02]], 6, '#9a9494');
    }
  } else if (s.stil === 'orgu') {
    sekil(ctx, egri([[-w * 0.53, y0 + h * 0.08], [-w * 0.52, y0 - h * 0.3], [-w * 0.22, y0 - h * 0.54], [w * 0.22, y0 - h * 0.54], [w * 0.52, y0 - h * 0.3], [w * 0.53, y0 + h * 0.08],
      [w * 0.44, y0 - h * 0.1], [w * 0.18 + dx, y0 - h * 0.28], [dx, y0 - h * 0.36], [-w * 0.18 + dx, y0 - h * 0.28], [-w * 0.44, y0 - h * 0.1]]), s.renk,
      { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.8); c.lineWidth = 6; c.stroke(egri([[-w * 0.3, y0 - h * 0.4], [-w * 0.08, y0 - h * 0.5]], false)); c.stroke(egri([[w * 0.1, y0 - h * 0.5], [w * 0.3, y0 - h * 0.42]], false)); } });
    cizgi(ctx, [[dx, y0 - h * 0.36], [dx * 0.5, y0 - h * 0.52]], 3, koyu(s.renk, 0.3));
  } else if (s.stil === 'uzun') {
    sekil(ctx, egri([[-w * 0.55, y0 + h * 0.4], [-w * 0.54, y0 - h * 0.3], [-w * 0.2, y0 - h * 0.55], [w * 0.2, y0 - h * 0.55], [w * 0.54, y0 - h * 0.3], [w * 0.55, y0 + h * 0.4],
      [w * 0.42, y0 + h * 0.3], [w * 0.4, y0 - h * 0.08], [w * 0.12 + dx, y0 - h * 0.3], [dx, y0 - h * 0.38], [-w * 0.12 + dx, y0 - h * 0.3], [-w * 0.4, y0 - h * 0.08], [-w * 0.42, y0 + h * 0.3]]), s.renk,
      { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.8); c.lineWidth = 6; c.stroke(egri([[-w * 0.36, y0 - h * 0.3], [-w * 0.12, y0 - h * 0.46]], false)); } });
  } else if (s.stil === 'tulbent' || s.stil === 'basortu') {
    // alında başörtüsü kenarı (yüz oval açıklık)
    const kenar = egri([[-w * 0.6, y0 + h * 0.2], [-w * 0.58, y0 - h * 0.35], [0, y0 - h * 0.62], [w * 0.58, y0 - h * 0.35], [w * 0.6, y0 + h * 0.2], [w * 0.52, y0 + h * 0.42],
      [w * 0.44, y0 + h * 0.1], [w * 0.4, y0 - h * 0.2], [0, y0 - h * 0.34], [-w * 0.4, y0 - h * 0.2], [-w * 0.44, y0 + h * 0.1], [-w * 0.52, y0 + h * 0.42]], true, 0.4);
    if (s.stil === 'tulbent' && s.tel) { // alında kır saç
      sekil(ctx, egri([[-w * 0.36, y0 - h * 0.18], [0, y0 - h * 0.32], [w * 0.36, y0 - h * 0.18], [0, y0 - h * 0.24]]), s.tel, { lw: lw * 0.7 });
    }
    sekil(ctx, kenar, s.renk, { lw, golge: (c) => {
      c.strokeStyle = rgba(s.kenar, 0.9); c.lineWidth = 4; c.setLineDash([3, 9]);
      c.stroke(egri([[-w * 0.44, y0 + h * 0.1], [-w * 0.4, y0 - h * 0.2], [0, y0 - h * 0.34], [w * 0.4, y0 - h * 0.2], [w * 0.44, y0 + h * 0.1]], false)); c.setLineDash([]);
      if (s.desen) { c.fillStyle = s.desen; const r = C.tohum(5); for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, rr = 0.4 + r() * 0.3; c.beginPath(); c.arc(Math.cos(a) * w * rr * 1.1, y0 + Math.sin(a) * h * rr - h * 0.1, 4, 0, 7); c.fill(); } }
    } });
    // çene altında düğüm
    sekil(ctx, elips(w * 0.05, y0 + h * 0.56, w * 0.07, h * 0.04), s.renk, { lw: lw * 0.8 });
  } else if (s.stil === 'kakul') {
    // düz kesik kâkül + yüzü çerçeveleyen küt yanlar
    sekil(ctx, egri([[-w * 0.6, y0 + h * 0.4], [-w * 0.6, y0 - h * 0.28], [-w * 0.26, y0 - h * 0.58], [w * 0.26, y0 - h * 0.58], [w * 0.6, y0 - h * 0.28], [w * 0.6, y0 + h * 0.4],
      [w * 0.42, y0 + h * 0.4], [w * 0.43, y0 - h * 0.02], [w * 0.4, y0 - h * 0.13], [dx + w * 0.2, y0 - h * 0.12], [dx - w * 0.2, y0 - h * 0.12], [-w * 0.4, y0 - h * 0.13], [-w * 0.43, y0 - h * 0.02], [-w * 0.42, y0 + h * 0.4]], true, 0.25), s.renk,
      { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.85); c.lineWidth = 7; c.lineCap = 'round';
        c.stroke(egri([[-w * 0.32, y0 - h * 0.4], [-w * 0.05, y0 - h * 0.5], [w * 0.22, y0 - h * 0.46]], false));
        c.strokeStyle = rgba(koyu(s.renk, 0.5), 0.6); c.lineWidth = 3; for (const fx of [-0.24, -0.08, 0.08, 0.24]) { c.beginPath(); c.moveTo(dx + w * fx, y0 - h * 0.3); c.lineTo(dx + w * fx * 1.05, y0 - h * 0.14); c.stroke(); } } });
  } else if (s.stil === 'topuz') {
    // yandan ayrılmış, geriye sıkıca taranmış saç: alın açık, şakaklarda dalga
    sekil(ctx, egri([[-w * 0.53, y0 + h * 0.1], [-w * 0.54, y0 - h * 0.3], [-w * 0.24, y0 - h * 0.56], [w * 0.22, y0 - h * 0.56], [w * 0.53, y0 - h * 0.32], [w * 0.54, y0 + h * 0.08],
      [w * 0.46, y0 - h * 0.06], [w * 0.36, y0 - h * 0.2], [w * 0.1 + dx, y0 - h * 0.3], [-w * 0.18 + dx, y0 - h * 0.34], [-w * 0.4, y0 - h * 0.22], [-w * 0.47, y0 - h * 0.04]], true, 0.35), s.renk,
      { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.85); c.lineWidth = 6; c.lineCap = 'round';
        c.stroke(egri([[-w * 0.36, y0 - h * 0.3], [-w * 0.12, y0 - h * 0.46], [w * 0.2, y0 - h * 0.48]], false));
        c.strokeStyle = rgba(koyu(s.renk, 0.45), 0.55); c.lineWidth = 3;
        for (const f of [0.0, 0.14, 0.28]) c.stroke(egri([[-w * (0.3 - f), y0 - h * (0.3 + f * 0.3)], [w * (0.1 + f), y0 - h * (0.44 + f * 0.1)], [w * 0.46, y0 - h * (0.3 + f * 0.25)]], false)); } });
    cizgi(ctx, [[-w * 0.18 + dx, y0 - h * 0.34], [-w * 0.12 + dx * 0.5, y0 - h * 0.54]], 3, koyu(s.renk, 0.35)); // yan ayrım
  } else if (s.stil === 'kel') {
    // parlak kafa derisi + kulak üstünde kabarık yan saçlar
    ctx.save(); ctx.fillStyle = rgba('#ffffff', 0.32); ctx.beginPath(); ctx.ellipse(-w * 0.14 + dx * 0.5, y0 - h * 0.38, w * 0.14, h * 0.05, -0.25, 0, 7); ctx.fill(); ctx.restore();
    for (const tr of [-1, 1]) sekil(ctx, egri([[tr * w * 0.47, y0 - h * 0.22], [tr * w * 0.58, y0 - h * 0.12], [tr * w * 0.6, y0 + h * 0.02], [tr * w * 0.54, y0 + h * 0.12], [tr * w * 0.5, y0 + h * 0.04], [tr * w * 0.47, y0 - h * 0.06]]), s.renk, { lw: lw * 0.8 });
  } else if (s.stil === 'bigudi') {
    sekil(ctx, egri([[-w * 0.6, y0 + h * 0.12], [-w * 0.58, y0 - h * 0.3], [-w * 0.25, y0 - h * 0.56], [w * 0.25, y0 - h * 0.56], [w * 0.58, y0 - h * 0.3], [w * 0.6, y0 + h * 0.12],
      [w * 0.46, y0 - h * 0.02], [w * 0.38, y0 - h * 0.2], [w * 0.16 + dx, y0 - h * 0.26], [dx - w * 0.06, y0 - h * 0.2], [-w * 0.26 + dx, y0 - h * 0.27], [-w * 0.44, y0 - h * 0.12], [-w * 0.48, y0 + h * 0.02]], true, 0.45), s.renk,
      { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.8); c.lineWidth = 5; for (let i = -2; i <= 2; i++) c.stroke(egri([[i * w * 0.16 - 10, y0 - h * 0.34], [i * w * 0.16 + 6, y0 - h * 0.42], [i * w * 0.16 + 16, y0 - h * 0.34]], false)); } });
    // bigudiler: başın üstünde dizili silindirler
    s.bigudi.forEach((rk, i) => {
      const a = Math.PI * (1.18 + i * 0.16), bx = Math.cos(a) * w * 0.44 + dx * 0.4, byy = y0 - h * 0.08 + Math.sin(a) * h * 0.5;
      ctx.save(); ctx.translate(bx, byy); ctx.rotate(a + Math.PI / 2);
      sekil(ctx, C.yuvarlakDik(-w * 0.13, -h * 0.065, w * 0.26, h * 0.13, h * 0.06), rk, { lw: lw * 0.8, golge: (c) => { c.strokeStyle = rgba(koyu(rk, 0.3), 0.6); c.lineWidth = 2.5; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * w * 0.045, -h * 0.07); c.lineTo(k * w * 0.045, h * 0.07); c.stroke(); } } });
      ctx.restore();
    });
  } else if (s.stil === 'kivircik') {
    const pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.02 + i * 0.096); pts.push([Math.cos(a) * w * 0.52 + dx * 0.3, y0 - h * 0.02 + Math.sin(a) * h * 0.56]); }
    pts.forEach(([x, y], i) => sekil(ctx, elips(x, y, w * 0.13, h * 0.12, i), i % 2 ? koyu(s.renk, 0.06) : s.renk, { lw: lw * 0.8 }));
    for (let i = 0; i < 5; i++) sekil(ctx, elips(dx + (i - 2) * w * 0.15, y0 - h * 0.26 - Math.abs(i - 2) * h * 0.03, w * 0.11, h * 0.1, i), i % 2 ? s.renk : koyu(s.renk, 0.06), { lw: lw * 0.8,
      golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.8); c.lineWidth = 4; c.beginPath(); c.arc(dx + (i - 2) * w * 0.15 - 4, y0 - h * 0.28 - Math.abs(i - 2) * h * 0.03, w * 0.05, 3.6, 5.2); c.stroke(); } });
  } else if (s.stil === 'kasket') {
    cizgi(ctx, [[-w * 0.5, y0 - h * 0.15], [-w * 0.52, y0 + h * 0.05]], 9, s.renk); cizgi(ctx, [[w * 0.5, y0 - h * 0.15], [w * 0.52, y0 + h * 0.05]], 9, s.renk);
    sekil(ctx, egri([[-w * 0.56, y0 - h * 0.18], [-w * 0.5, y0 - h * 0.48], [0, y0 - h * 0.6], [w * 0.52, y0 - h * 0.5], [w * 0.6, y0 - h * 0.2], [0, y0 - h * 0.25]]), s.sapka,
      { lw, golge: (c) => { c.strokeStyle = rgba('#ffffff', 0.12); c.lineWidth = 5; for (let i = -3; i <= 3; i++) c.stroke(egri([[i * w * 0.12, y0 - h * 0.56], [i * w * 0.14, y0 - h * 0.22]], false)); } });
    sekil(ctx, egri([[-w * 0.6, y0 - h * 0.2], [0, y0 - h * 0.28], [w * 0.62, y0 - h * 0.2], [w * 0.4, y0 - h * 0.12], [0, y0 - h * 0.15], [-w * 0.4, y0 - h * 0.12]]), koyu(s.sapka, 0.15), { lw });
  }
}

function sacArkadan(ctx, k, b, o) { // arka görünüşte kafayı örten saç
  const s = k.sac, w = b.bw, h = b.bh, y0 = b.basY, lw = b.lw, r = o.ruzgar || 0;
  if (s.stil === 'tulbent' || s.stil === 'basortu') {
    sekil(ctx, egri([[-w * 0.6, y0], [-w * 0.55, y0 - h * 0.5], [0, y0 - h * 0.64], [w * 0.55, y0 - h * 0.5], [w * 0.6, y0], [w * 0.75, y0 + h * 0.75], [0, y0 + h * 0.85], [-w * 0.75, y0 + h * 0.75]]), s.renk, { lw });
    return;
  }
  if (s.stil === 'kel') { // kafa derisi + at nalı biçimli kır saç
    ctx.save(); ctx.fillStyle = rgba('#ffffff', 0.25); ctx.beginPath(); ctx.ellipse(-w * 0.1, y0 - h * 0.3, w * 0.16, h * 0.07, -0.3, 0, 7); ctx.fill(); ctx.restore();
    const yol = egri([[-w * 0.44, y0 - h * 0.1], [-w * 0.42, y0 + h * 0.08], [-w * 0.26, y0 + h * 0.26], [0, y0 + h * 0.31], [w * 0.26, y0 + h * 0.26], [w * 0.42, y0 + h * 0.08], [w * 0.44, y0 - h * 0.1],
      [w * 0.36, y0 - h * 0.02], [w * 0.2, y0 + h * 0.1], [0, y0 + h * 0.14], [-w * 0.2, y0 + h * 0.1], [-w * 0.36, y0 - h * 0.02]]);
    // kontursuz, kabarık kenarlı kır saç (bandaj gibi görünmesin)
    ctx.save(); ctx.fillStyle = koyu(s.renk, 0.06); ctx.fill(yol);
    for (let i = 0; i <= 16; i++) { const f = i / 16, a = Math.PI * (0.06 + 0.88 * f), rx = w * 0.43, ry = h * 0.42;
      const px = -Math.cos(a) * rx, py = y0 - h * 0.1 + Math.sin(a) * (ry * 0.98) - Math.sin(a) * h * 0.08;
      ctx.beginPath(); ctx.ellipse(px, py, w * 0.05, h * 0.045, a, 0, 7); ctx.fill(); }
    ctx.strokeStyle = rgba(koyu(s.renk, 0.22), 0.45); ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = -6; i <= 6; i++) { const x = i * w * 0.062, dy = Math.pow(Math.abs(i) / 6, 2) * h * 0.2; ctx.beginPath(); ctx.moveTo(x, y0 + h * 0.15 - dy); ctx.quadraticCurveTo(x + 4, y0 + h * 0.21 - dy, x * 1.04, y0 + h * 0.26 - dy); ctx.stroke(); }
    ctx.restore();
    // ense kırışığı
    cizgi(ctx, [[-w * 0.16, y0 + h * 0.38], [0, y0 + h * 0.4], [w * 0.16, y0 + h * 0.38]], 2.5, rgba(koyu(k.ten, 0.4), 0.5), true);
    return;
  }
  if (s.stil === 'kivircik') {
    for (let i = 0; i < 14; i++) { const a = Math.PI * (0.85 + i * 0.1); sekil(ctx, elips(Math.cos(a) * w * 0.46, y0 + Math.sin(a) * h * 0.5, w * 0.14, h * 0.13, i), i % 2 ? koyu(s.renk, 0.06) : s.renk, { lw: lw * 0.8 }); }
    sekil(ctx, elips(0, y0 - h * 0.05, w * 0.42, h * 0.4), s.renk, { kontur: false });
    return;
  }
  const alt = s.stil === 'uzun' ? 1.25 : (s.stil === 'atkuyrugu' ? 0.35 : s.stil === 'kakul' ? 0.46 : s.stil === 'bigudi' ? 0.25 : s.stil === 'topuz' ? 0.3 : 0.42);
  sekil(ctx, egri([[-w * 0.54, y0 + h * 0.1], [-w * 0.52, y0 - h * 0.32], [0, y0 - h * 0.56], [w * 0.52, y0 - h * 0.32], [w * 0.54, y0 + h * 0.1], [w * 0.4, y0 + h * alt], [0, y0 + h * (alt + 0.05)], [-w * 0.4, y0 + h * alt]]),
    s.stil === 'kasket' ? '#8b847c' : s.renk, { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak || '#ffffff', 0.5); c.lineWidth = 6; c.stroke(egri([[-w * 0.25, y0 - h * 0.4], [0, y0 - h * 0.48], [w * 0.25, y0 - h * 0.4]], false)); } });
  if (s.stil === 'atkuyrugu') {
    sekil(ctx, elips(0, y0 + h * 0.1, w * 0.08, h * 0.05), '#b04a4a', { lw: lw * 0.7 });
    sekil(ctx, egri([[-w * 0.12, y0 + h * 0.12], [w * 0.12, y0 + h * 0.12], [w * 0.14 + r * 30, y0 + h * 0.7], [r * 40, y0 + h * 1.0], [-w * 0.1 + r * 20, y0 + h * 0.7]]), s.renk, { lw });
  }
  if (s.stil === 'kasket') sekil(ctx, egri([[-w * 0.56, y0 - h * 0.15], [-w * 0.5, y0 - h * 0.48], [0, y0 - h * 0.6], [w * 0.52, y0 - h * 0.5], [w * 0.58, y0 - h * 0.15], [0, y0 - h * 0.2]]), s.sapka, { lw });
  if (s.stil === 'topuz') sekil(ctx, elips(0, y0 - h * 0.36, w * 0.28, h * 0.22), koyu(s.renk, 0.05), { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.6); c.lineWidth = 4; c.stroke(egri([[-w * 0.16, y0 - h * 0.42], [0, y0 - h * 0.52], [w * 0.16, y0 - h * 0.42]], false)); } });
  if (s.stil === 'bigudi') s.bigudi.forEach((rk, i) => sekil(ctx, C.yuvarlakDik(-w * 0.36 + i * w * 0.15, y0 - h * 0.5 + Math.abs(i - 2) * h * 0.05, w * 0.12, h * 0.24, w * 0.05), rk, { lw: lw * 0.8 }));
  if (s.stil === 'orgu') for (const tr of [-1, 1]) for (let i = 0; i < 6; i++) sekil(ctx, elips(tr * w * 0.2, y0 + h * 0.3 + i * h * 0.13, w * 0.08, h * 0.08), s.renk, { lw: lw * 0.8 });
}

// ---------- yüz ----------
function yuzYolu(w, h, cocuk) {
  const yan = cocuk ? 0.5 : 0.49, yanak = cocuk ? 0.48 : 0.45, cene = cocuk ? 0.34 : 0.3;
  return egri([[0, -h * 0.5], [w * 0.36, -h * 0.44], [w * yan, -h * 0.16], [w * yanak, h * 0.14], [w * cene, h * 0.36], [w * 0.13, h * 0.48], [0, h * 0.5],
    [-w * 0.13, h * 0.48], [-w * cene, h * 0.36], [-w * yanak, h * 0.14], [-w * yan, -h * 0.16], [-w * 0.36, -h * 0.44]], true, 0.55);
}

function goz(ctx, x, y, rx, ry, k, o, taraf) {
  const ac = C.kis(o.goz == null ? 1 : o.goz, 0, 1);
  const f = o.ifade || {};
  const buyu = 1 + (f.korku || 0) * 0.18;
  ry *= buyu; rx *= 1 + (f.korku || 0) * 0.06;
  const lw = 3.2;
  if (ac < 0.18 || f.uyku) { // kapalı göz
    const p = P(); p.moveTo(x - rx, y); p.quadraticCurveTo(x, y + ry * (f.uyku ? 0.7 : 0.45), x + rx, y);
    ctx.save(); ctx.strokeStyle = RENK_KONTUR; ctx.lineWidth = lw * 1.6; ctx.lineCap = 'round'; ctx.stroke(p); ctx.restore();
    if (k.kiz) cizgi(ctx, [[x + taraf * rx, y], [x + taraf * (rx + 9), y - 6]], 3, RENK_KONTUR);
    return;
  }
  const ryA = ry * ac;
  const ust = (f.kizgin || 0) > 0 ? f.kizgin * ry * 0.35 : 0;
  const yol = P();
  yol.moveTo(x - rx, y);
  yol.bezierCurveTo(x - rx * 0.6, y - ryA * 1.25 + (taraf < 0 ? ust * 0.2 : ust), x + rx * 0.6, y - ryA * 1.25 + (taraf < 0 ? ust : ust * 0.2), x + rx, y);
  yol.bezierCurveTo(x + rx * 0.6, y + ryA * 1.05, x - rx * 0.6, y + ryA * 1.05, x - rx, y);
  yol.closePath();
  ctx.save();
  ctx.fillStyle = '#fbf8f4'; ctx.fill(yol);
  ctx.clip(yol);
  const bx = (o.bakis ? o.bakis[0] : 0) * rx * 0.42, by = (o.bakis ? o.bakis[1] : 0) * ry * 0.3;
  const ir = ry * (0.92 - (f.korku || 0) * 0.15);
  ctx.fillStyle = radyalGrad(ctx, x + bx, y + by + ir * 0.3, 1, ir * 1.1, [[0, acik(k.goz, 0.35)], [0.7, k.goz], [1, koyu(k.goz, 0.35)]]);
  ctx.beginPath(); ctx.arc(x + bx, y + by, ir, 0, 7); ctx.fill();
  ctx.fillStyle = '#140e0e'; ctx.beginPath(); ctx.arc(x + bx, y + by, ir * 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(x + bx + ir * 0.35, y + by - ir * 0.38, ir * 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(x + bx - ir * 0.35, y + by + ir * 0.35, ir * 0.13, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(60,30,30,0.18)'; ctx.fillRect(x - rx, y - ryA * 1.3, rx * 2, ryA * 0.45); // üst kapak gölgesi
  ctx.restore();
  // üst kapak çizgisi
  const kp = P(); kp.moveTo(x - rx * 1.02, y + 1);
  kp.bezierCurveTo(x - rx * 0.6, y - ryA * 1.25 + (taraf < 0 ? ust * 0.2 : ust), x + rx * 0.6, y - ryA * 1.25 + (taraf < 0 ? ust : ust * 0.2), x + rx * 1.02, y + 1);
  ctx.save(); ctx.strokeStyle = RENK_KONTUR; ctx.lineCap = 'round'; ctx.lineWidth = lw * 1.8; ctx.stroke(kp);
  if (k.kiz) { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + taraf * rx, y - 1); ctx.lineTo(x + taraf * (rx + 10), y - ryA * 0.7 - 6); ctx.stroke(); }
  ctx.lineWidth = 2; ctx.strokeStyle = rgba(RENK_KONTUR, 0.5);
  const ap = P(); ap.moveTo(x - rx * 0.8, y + ryA * 0.85); ap.quadraticCurveTo(x, y + ryA * 1.15, x + rx * 0.8, y + ryA * 0.85); ctx.stroke(ap);
  ctx.restore();
}

function yuz(ctx, k, b, o) {
  const w = b.bw, h = b.bh, y0 = b.basY, cocuk = b === TIP.cocuk, f = o.ifade || {};
  const dx = (o.don || 0) * w * 0.12;
  ctx.save(); ctx.translate(0, y0);
  // kulaklar
  for (const tr of [-1, 1]) sekil(ctx, elips(tr * w * 0.49 + dx * 0.3, h * 0.04, w * 0.07, h * 0.1), k.ten, { lw: b.lw * 0.9 });
  const yy = yuzYolu(w, h, cocuk);
  sekil(ctx, yy, k.ten, { lw: b.lw, golge: (c) => {
    c.fillStyle = rgba(koyu(k.ten, 0.3), 0.22); // yan gölge
    c.fill(egri([[w * 0.52, -h * 0.4], [w * 0.52, h * 0.5], [w * 0.28, h * 0.45], [w * 0.4, 0], [w * 0.3, -h * 0.4]]));
    c.fillStyle = rgba(koyu(k.ten, 0.4), 0.18); c.fillRect(-w, -h * 0.5, w * 2, h * 0.12); // saç gölgesi
  } });
  // allık
  const yan = (k.yanak || 0.2) + (f.yanak || 0);
  if (yan > 0) for (const tr of [-1, 1]) {
    ctx.fillStyle = radyalGrad(ctx, tr * w * 0.3 + dx, h * 0.2, 1, w * 0.13, [[0, rgba('#f08a8a', 0.55 * yan)], [1, rgba('#f08a8a', 0)]]);
    ctx.fillRect(tr * w * 0.3 + dx - w * 0.14, h * 0.06, w * 0.28, h * 0.28);
  }
  if (k.soluk) { ctx.fillStyle = rgba('#9aa6c8', 0.12); ctx.fill(yy); }
  // sakal gölgesi
  if (k.sakal) { ctx.save(); ctx.clip(yy); ctx.fillStyle = radyalGrad(ctx, 0, h * 0.5, h * 0.05, h * 0.3, [[0, rgba('#3a3030', 0.2)], [1, rgba('#3a3030', 0)]]); ctx.fillRect(-w, h * 0.22, w * 2, h * 0.4); ctx.restore(); }
  // gözler
  const gy = h * 0.06, gx = w * 0.205, grx = w * (cocuk ? 0.128 : 0.112), gry = h * (cocuk ? 0.092 : 0.074);
  goz(ctx, -gx + dx, gy, grx, gry, k, o, -1);
  goz(ctx, gx + dx, gy, grx, gry, k, o, 1);
  // gözlük
  if (k.gozluk) {
    const g = k.gozluk, kalin = g.tur === 'kalin', rr = grx * (kalin ? 1.5 : 1.55);
    for (const tr of [-1, 1]) {
      const cx = tr * gx + dx, cy = gy + 2;
      const yol = kalin ? C.yuvarlakDik(cx - rr * 1.08, cy - rr * 0.82, rr * 2.16, rr * 1.64, rr * 0.4) : elips(cx, cy, rr, rr * 0.95);
      ctx.save(); ctx.fillStyle = 'rgba(235,242,255,0.10)'; ctx.fill(yol);
      ctx.clip(yol); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - rr * 0.6, cy + rr * 0.2); ctx.lineTo(cx - rr * 0.1, cy - rr * 0.6); ctx.stroke();
      if (o.gozlukIsik) { ctx.fillStyle = o.gozlukIsik; ctx.fillRect(cx - rr * 1.2, cy - rr, rr * 2.4, rr * 2); }
      ctx.restore();
      ctx.save(); ctx.strokeStyle = g.renk; ctx.lineWidth = kalin ? 8 : 5; ctx.stroke(yol);
      ctx.beginPath(); ctx.moveTo(cx + tr * (kalin ? rr * 1.08 : rr), cy - rr * 0.2); ctx.lineTo(tr * w * 0.47 + dx * 0.3, cy - rr * 0.3); ctx.stroke(); ctx.restore();
    }
    const kp = P(); kp.moveTo(-gx + dx + (kalin ? rr * 1.08 : rr) * 0.92, gy - 2); kp.quadraticCurveTo(dx, gy - rr * 0.45, gx + dx - (kalin ? rr * 1.08 : rr) * 0.92, gy - 2);
    ctx.save(); ctx.strokeStyle = g.renk; ctx.lineWidth = kalin ? 7 : 5; ctx.stroke(kp); ctx.restore();
  }
  // kaşlar
  const kas = f.kas || 0, kalk = (f.kasKalk || 0) + (f.korku || 0) * 0.6;
  for (const tr of [-1, 1]) {
    const ky = gy - gry - h * 0.07 - kalk * h * 0.05;
    const ic = [tr * w * 0.08 + dx, ky + kas * h * 0.045 - (kas < 0 ? 0 : 0)];
    const dis = [tr * w * 0.33 + dx, ky + h * 0.01 - kas * h * 0.015];
    const orta = [tr * w * 0.2 + dx, ky - h * 0.025 + (kas < 0 ? kas * h * 0.01 : 0)];
    if (kas < 0) ic[1] = ky + kas * h * 0.05; // üzgün: iç uç yukarı
    cizgi(ctx, [ic, orta, dis], cocuk ? 7 : 7.5, k.kas, true);
  }
  // kırışıklık
  if (k.kirisik) {
    const a = rgba(koyu(k.ten, 0.45), 0.55 * k.kirisik);
    for (const tr of [-1, 1]) {
      cizgi(ctx, [[tr * (gx + grx + 8) + dx, gy - 4], [tr * (gx + grx + 18) + dx, gy - 10]], 2.5, a);
      cizgi(ctx, [[tr * (gx + grx + 8) + dx, gy + 6], [tr * (gx + grx + 18) + dx, gy + 10]], 2.5, a);
      cizgi(ctx, [[tr * w * 0.13 + dx, h * 0.22], [tr * w * 0.18 + dx, h * 0.33]], 3, a, true);
    }
    cizgi(ctx, [[-w * 0.15 + dx, -h * 0.26], [w * 0.15 + dx, -h * 0.26]], 2.5, a, true);
  }
  // burun
  cizgi(ctx, [[-w * 0.02 + dx * 1.1, h * 0.17], [w * 0.035 + dx * 1.1, h * 0.215], [w * 0.0 + dx * 1.1, h * 0.235]], 3.5, rgba(koyu(k.ten, 0.5), 0.9), true);
  // bıyık
  const my = h * 0.33 + (k.biyikKalin ? h * 0.01 : 0);
  const biyikCiz = () => {
  if (k.biyik && k.biyikKalin) sekil(ctx, egri([[-w * 0.27 + dx, my + h * 0.03], [-w * 0.16 + dx, my - h * 0.1], [dx, my - h * 0.08], [w * 0.16 + dx, my - h * 0.1], [w * 0.27 + dx, my + h * 0.03], [w * 0.12 + dx, my - h * 0.01], [dx, my - h * 0.035], [-w * 0.12 + dx, my - h * 0.01]]), k.biyik, { lw: b.lw * 0.8,
    golge: (c) => { c.strokeStyle = rgba(koyu(k.biyik, 0.25), 0.5); c.lineWidth = 2; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(dx + i * w * 0.045, my - h * 0.07); c.lineTo(dx + i * w * 0.05, my - h * 0.01); c.stroke(); } } });
    else if (k.biyik) sekil(ctx, egri([[-w * 0.2 + dx, my - h * 0.02], [-w * 0.1 + dx, my - h * 0.075], [dx, my - h * 0.06], [w * 0.1 + dx, my - h * 0.075], [w * 0.2 + dx, my - h * 0.02], [dx, my - h * 0.035]]), k.biyik, { lw: b.lw * 0.8 });
  };
  if (!k.biyikKalin) biyikCiz();
  // ağız
  const ag = C.kis(o.agiz || 0, 0, 1), gul = f.gulus || 0, mw = w * (0.17 + Math.max(0, gul) * 0.06);
  const mx = dx;
  if (ag < 0.07 && k.ruj) { // kapalı, rujlu dudaklar
    const g6 = gul * mw * 0.45, dh = h * 0.035;
    const ust = P(); ust.moveTo(mx - mw / 2, my); ust.quadraticCurveTo(mx - mw * 0.25, my - dh * 1.1 + g6 * 0.3, mx, my - dh * 0.55); ust.quadraticCurveTo(mx + mw * 0.25, my - dh * 1.1 + g6 * 0.3, mx + mw / 2, my);
    ust.quadraticCurveTo(mx, my + g6, mx - mw / 2, my); ust.closePath();
    const alt = P(); alt.moveTo(mx - mw / 2, my); alt.quadraticCurveTo(mx, my + g6, mx + mw / 2, my); alt.quadraticCurveTo(mx, my + dh * 1.5 + g6, mx - mw / 2, my); alt.closePath();
    sekil(ctx, alt, k.ruj, { lw: 2.5 }); sekil(ctx, ust, koyu(k.ruj, 0.12), { lw: 2.5 });
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(mx + mw * 0.08, my + dh * 0.7 + g6 * 0.8, mw * 0.12, dh * 0.22, 0, 0, 7); ctx.fill(); ctx.restore();
  } else if (ag < 0.07) {
    const p = P(); p.moveTo(mx - mw / 2, my); p.quadraticCurveTo(mx, my + gul * mw * 0.45, mx + mw / 2, my);
    ctx.save(); ctx.strokeStyle = RENK_KONTUR; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke(p); ctx.restore();
  } else {
    const ah = h * (0.03 + ag * 0.075), aw = mw * (0.75 + ag * 0.15);
    const p = P(); p.moveTo(mx - aw / 2, my); p.quadraticCurveTo(mx, my - ah * 0.25 + gul * 6, mx + aw / 2, my);
    p.quadraticCurveTo(mx, my + ah * 1.6 + gul * 6, mx - aw / 2, my); p.closePath();
    sekil(ctx, p, '#6e2a2e', { lw: 3.5, golge: (c) => {
      c.fillStyle = '#e07a82'; c.beginPath(); c.ellipse(mx, my + ah * 1.1, aw * 0.3, ah * 0.45, 0, 0, 7); c.fill();
      if (ag > 0.45) { c.fillStyle = '#fbf6f0'; c.fillRect(mx - aw / 2, my - ah, aw, ah * 1.05); }
    } });
    if (k.ruj) { ctx.save(); ctx.strokeStyle = k.ruj; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(p); ctx.restore(); }
  }
  if (k.biyikKalin) biyikCiz(); // kalın bıyık ağzın üstünü örter
  // gözyaşı
  if (f.yas) for (const tr of [-1, 1]) {
    const x = tr * gx + dx + tr * 4, y1 = gy + gry * 0.9, y2 = y1 + h * 0.18 * f.yas;
    cizgi(ctx, [[x, y1], [x - tr * 3, (y1 + y2) / 2], [x, y2]], 7, rgba('#a8d4f0', 0.85), true);
    cizgi(ctx, [[x - 1.5, y1 + 4], [x - 2, y2 - 4]], 2, rgba('#ffffff', 0.8));
  }
  ctx.restore();
}

// ---------- gövde ----------
function govdeYolu(b, kalin = 0, gobek = 0) {
  const sw = b.omuzW + kalin, bw = b.belW + kalin + gobek, kw = b.kalcaW + kalin + gobek * 0.4;
  return egri([[-b.boyunW * 0.7, b.boyunY + 6], [-sw * 0.8, b.omuzY + 2], [-sw, b.omuzY + 30], [-sw + 6, b.omuzY + 110], [-bw, b.belY], [-kw, b.kalcaY + 30],
    [kw, b.kalcaY + 30], [bw, b.belY], [sw - 6, b.omuzY + 110], [sw, b.omuzY + 30], [sw * 0.8, b.omuzY + 2], [b.boyunW * 0.7, b.boyunY + 6]], true, 0.4);
}

function ustGiysi(ctx, k, b, o, arka) {
  const u = k.ust, lw = b.lw, kal = u.bol ? 14 : 0;
  const g = govdeYolu(b, kal, k.gobek || 0);
  sekil(ctx, g, u.renk, { lw, golge: (c) => {
    c.fillStyle = rgba(koyu(u.renk, 0.35), 0.35); c.fill(egri([[b.omuzW * 0.55, b.omuzY], [b.omuzW + 30, b.omuzY], [b.kalcaW + 30, b.kalcaY + 40], [b.kalcaW * 0.5, b.kalcaY + 40]]));
    if (u.tur === 'kazak' || u.tur === 'balikci') { // örgü dokusu
      c.strokeStyle = rgba(koyu(u.renk, 0.3), 0.25); c.lineWidth = 3;
      for (let x = -b.omuzW; x <= b.omuzW; x += 22) { c.beginPath(); c.moveTo(x, b.omuzY + 40); c.lineTo(x * 0.85, b.kalcaY + 20); c.stroke(); }
      c.fillStyle = rgba(koyu(u.renk, 0.25), 0.7); c.fillRect(-b.kalcaW - 20, b.kalcaY + 6, (b.kalcaW + 20) * 2, 22);
    }
  } });
  if (u.desen === 'roket' && !arka) { // kazakta roket
    const ry = b.omuzY + 150;
    sekil(ctx, egri([[0, ry - 70], [22, ry - 30], [22, ry + 40], [-22, ry + 40], [-22, ry - 30]], true, 0.4), '#f2efe6', { lw: 3.5 });
    sekil(ctx, elips(0, ry - 8, 9, 9), '#7fc4e8', { lw: 2.5 });
    for (const tr of [-1, 1]) sekil(ctx, C.cokgen([[tr * 22, ry + 4], [tr * 40, ry + 44], [tr * 22, ry + 36]]), '#e2553f', { lw: 3 });
    sekil(ctx, egri([[-12, ry + 42], [12, ry + 42], [0, ry + 78 + Math.sin((o.t || 0) * 20) * 6]], true, 0.3), '#f6c244', { lw: 3 });
    ctx.fillStyle = '#f6e9a8'; for (const [sx, sy] of [[-52, ry - 50], [48, ry - 20], [-40, ry + 60]]) { ctx.beginPath(); ctx.arc(sx, sy, 4, 0, 7); ctx.fill(); }
  }
  if (k.onluk) onluk(ctx, k, b, o, arka);
  if (k.kusak) { // altın kuşak
    const kw = b.belW + (k.gobek || 0) + 4;
    sekil(ctx, C.yuvarlakDik(-kw, b.belY - 10, kw * 2, 26, 8), k.kusak, { lw: lw * 0.7, golge: (c) => { c.fillStyle = rgba('#ffffff', 0.3); c.fillRect(-kw, b.belY - 8, kw * 2, 6); } });
    if (!arka) sekil(ctx, elips(0, b.belY + 3, 24, 19), acik(k.kusak, 0.15), { lw: lw * 0.7, golge: (c) => { c.fillStyle = koyu(k.kusak, 0.3); c.beginPath(); c.arc(0, b.belY + 3, 7, 0, 7); c.fill(); } });
  }
  if (arka) return;
  if (u.tur === 'elbise') { // yuvarlak yaka + altın işleme
    const yy = b.boyunY + 4;
    sekil(ctx, egri([[-b.boyunW * 1.2, yy], [0, yy + 34], [b.boyunW * 1.2, yy], [0, yy + 14]]), koyu(u.renk, 0.18), { lw: lw * 0.7 });
    if (u.isleme) {
      ctx.save(); ctx.fillStyle = u.isleme;
      for (let i = 0; i <= 12; i++) { const f = i / 12, x = lerp6(-b.boyunW * 1.4, b.boyunW * 1.4, f), y = yy + 22 + Math.sin(f * Math.PI) * 62; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }
      for (const tr of [-1, 1]) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(tr * (26 + i * 13), b.omuzY + 150 + i * 32, 7, 13, tr * 0.6, 0, 7); ctx.fill(); }
      ctx.restore();
      cizgi(ctx, [[0, b.omuzY + 120], [0, b.belY - 16]], 4, u.isleme);
    }
    return;
  }
  if (u.tur === 'mont' || u.tur === 'ceket' || u.tur === 'hirka' || u.tur === 'yelek') {
    // iç giysi V alanı + yakalar
    const v = egri([[-b.boyunW * 0.75, b.boyunY + 6], [b.boyunW * 0.75, b.boyunY + 6], [0, b.omuzY + (u.tur === 'mont' ? 70 : 150)]]);
    sekil(ctx, v, u.ic || '#ddd', { lw: lw * 0.8 });
    if (u.tur === 'mont') {
      sekil(ctx, egri([[-b.boyunW * 1.25, b.boyunY - 4], [-b.boyunW * 0.4, b.boyunY + 8], [-6, b.omuzY + 80], [-b.boyunW * 1.6, b.omuzY + 30]]), koyu(u.renk, 0.12), { lw: lw * 0.8 });
      sekil(ctx, egri([[b.boyunW * 1.25, b.boyunY - 4], [b.boyunW * 0.4, b.boyunY + 8], [6, b.omuzY + 80], [b.boyunW * 1.6, b.omuzY + 30]]), koyu(u.renk, 0.12), { lw: lw * 0.8 });
      cizgi(ctx, [[0, b.omuzY + 80], [0, b.kalcaY + 30]], 3, rgba(RENK_KONTUR, 0.8));
      for (let i = 0; i < 4; i++) sekil(ctx, elips(-16, b.omuzY + 120 + i * 70, 6, 6), '#d9c9a8', { lw: 2 });
      for (const tr of [-1, 1]) cizgi(ctx, [[tr * b.belW * 0.55, b.belY + 10], [tr * b.belW * 0.2, b.belY + 4]], 4, rgba(RENK_KONTUR, 0.7)); // cepler
    } else {
      cizgi(ctx, [[0, b.omuzY + 150], [0, b.kalcaY + 30]], 3, rgba(RENK_KONTUR, 0.6));
      for (let i = 0; i < 3; i++) sekil(ctx, elips(-12, b.omuzY + 175 + i * 60, 5.5, 5.5), koyu(u.renk, 0.3), { lw: 1.8 });
      if (u.dantel) for (const tr of [-1, 1]) for (let i = 0; i < 5; i++) sekil(ctx, elips(tr * (b.boyunW * 0.75 - i * 4), b.boyunY + 14 + i * 22, 11, 9), '#fbf6f2', { lw: 2 });
      if (u.tur === 'ceket') for (const tr of [-1, 1]) sekil(ctx, egri([[tr * b.boyunW * 0.8, b.boyunY + 8], [tr * b.boyunW * 1.4, b.omuzY + 20], [tr * 8, b.omuzY + 150]]), koyu(u.renk, 0.1), { lw: lw * 0.8 });
    }
  } else if (u.tur === 'balikci') {
    sekil(ctx, C.yuvarlakDik(-b.boyunW * 1.05, b.boyunY - 30, b.boyunW * 2.1, 52, 16), acik(u.renk, 0.05), { lw, golge: (c) => {
      c.strokeStyle = rgba(koyu(u.renk, 0.25), 0.6); c.lineWidth = 3; for (let x = -b.boyunW; x < b.boyunW; x += 10) { c.beginPath(); c.moveTo(x, b.boyunY - 30); c.lineTo(x, b.boyunY + 22); c.stroke(); } } });
  } else if (u.tur === 'kazak' || u.tur === 'pijama') {
    sekil(ctx, egri([[-b.boyunW * 1.05, b.boyunY + 2], [0, b.boyunY + 26], [b.boyunW * 1.05, b.boyunY + 2], [0, b.boyunY + 12]]), koyu(u.renk, 0.15), { lw: lw * 0.8 });
    if (u.tur === 'pijama') for (let i = 0; i < 3; i++) sekil(ctx, elips(0, b.omuzY + 60 + i * 55, 5, 5), '#ffffff', { lw: 1.8 });
  }
}

// kapıcı önlüğü: göğüsten dize gri önlük (arkadan bağcıkları görünür)
function onluk(ctx, k, b, o, arka) {
  const lw = b.lw, renk = k.onluk, ust = b.omuzY + 70, alt = b.kalcaY + (-b.kalcaY) * 0.55, gw = b.belW * 0.95;
  if (arka) {
    cizgi(ctx, [[-b.belW - 4, b.belY + 18], [b.belW + 4, b.belY + 18]], 12, koyu(renk, 0.1));
    sekil(ctx, egri([[-6, b.belY + 18], [-40, b.belY + 2], [-44, b.belY + 30]], true, 0.3), renk, { lw: 3 });
    sekil(ctx, egri([[6, b.belY + 18], [40, b.belY + 2], [44, b.belY + 30]], true, 0.3), renk, { lw: 3 });
    cizgi(ctx, [[-4, b.belY + 22], [-16, b.belY + 90]], 8, renk); cizgi(ctx, [[4, b.belY + 22], [18, b.belY + 86]], 8, renk);
    for (const tr of [-1, 1]) cizgi(ctx, [[tr * b.boyunW * 0.8, b.boyunY + 8], [tr * b.omuzW * 0.5, b.belY + 10]], 9, koyu(renk, 0.08));
    return;
  }
  for (const tr of [-1, 1]) cizgi(ctx, [[tr * b.boyunW * 0.9, b.boyunY + 6], [tr * b.omuzW * 0.48, ust + 6]], 10, koyu(renk, 0.1));
  sekil(ctx, egri([[-b.omuzW * 0.5, ust], [b.omuzW * 0.5, ust], [gw * 0.62, b.belY - 20], [gw * 1.05, b.belY + 20], [gw * 1.1, alt], [0, alt + 8], [-gw * 1.1, alt], [-gw * 1.05, b.belY + 20], [-gw * 0.62, b.belY - 20]], true, 0.2), renk,
    { lw, golge: (c) => { c.fillStyle = rgba(koyu(renk, 0.4), 0.3); c.fillRect(gw * 0.4, ust, gw, alt - ust); c.strokeStyle = rgba(koyu(renk, 0.3), 0.5); c.lineWidth = 3; for (const x of [-0.55, 0.1, 0.6]) { c.beginPath(); c.moveTo(gw * x, b.belY + 40); c.lineTo(gw * x * 1.1, alt); c.stroke(); } } });
  cizgi(ctx, [[-gw * 1.02, b.belY + 18], [gw * 1.02, b.belY + 18]], 7, koyu(renk, 0.15));
  sekil(ctx, C.yuvarlakDik(-gw * 0.55, b.belY + 70, gw * 1.1, 80, 8), koyu(renk, 0.06), { lw: lw * 0.7 }); // cep
  cizgi(ctx, [[0, b.belY + 70], [0, b.belY + 150]], 2.5, rgba(KONTUR, 0.6));
}

function altGiysi(ctx, k, b, o, bacaklar) {
  const a = k.alt, lw = b.lw;
  if (a.tur === 'etek') {
    const uz = b === TIP.cocuk ? 0.45 : 0.9;
    const alt = b.kalcaY + (-b.kalcaY) * uz;
    const sal = Math.sin((o.t || 0) * 2.2) * 6 + (o.ruzgar || 0) * 20;
    sekil(ctx, egri([[-b.belW, b.belY + 10], [b.belW, b.belY + 10], [b.kalcaW * 1.35 + sal, alt], [sal * 0.5, alt + 8], [-b.kalcaW * 1.35 + sal, alt]], true, 0.3), a.renk, { lw, golge: (c) => {
      c.strokeStyle = rgba(koyu(a.renk, 0.3), 0.5); c.lineWidth = 3; for (const x of [-0.6, -0.2, 0.25, 0.65]) { c.beginPath(); c.moveTo(x * b.belW, b.belY + 30); c.lineTo(x * b.kalcaW * 1.3 + sal, alt); c.stroke(); }
      if (a.cicek) { c.fillStyle = a.cicek; const r = C.tohum(9); for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((r() - 0.5) * b.kalcaW * 2.6, b.belY + r() * (alt - b.belY), 5, 0, 7); c.fill(); } }
    } });
  }
}

function bacakCiz(ctx, k, b, o) {
  const a = k.alt, lw = b.lw, faz = o.yuru || 0;
  const ay = [];
  for (const tr of [-1, 1]) {
    const kal = [tr * b.kalcaW * 0.5, b.kalcaY + 30];
    const adim = o.yuru != null ? Math.sin(faz + (tr > 0 ? Math.PI : 0)) : 0;
    const ayak = [tr * b.kalcaW * 0.55 + adim * 6, -Math.max(0, adim) * 18];
    const diz = [tr * b.kalcaW * 0.52, (kal[1] + ayak[1]) / 2];
    const renk = a.tur === 'etek' ? (b === TIP.cocuk ? '#efe6dc' : '#3a3036') : a.renk;
    uzuv(ctx, [kal, diz, [ayak[0], ayak[1] - 20]], b.bacakG, renk, lw);
    if (a.desen === 'nokta') { ctx.save(); ctx.fillStyle = rgba('#ffffff', 0.7); for (let i = 0; i < 7; i++) { const f = (i + 0.5) / 7, px = kal[0] + (ayak[0] - kal[0]) * f + ((i % 2) - 0.5) * b.bacakG * 0.4, py = kal[1] + (ayak[1] - 20 - kal[1]) * f; ctx.beginPath(); ctx.arc(px, py, 5, 0, 7); ctx.fill(); } ctx.restore(); }
    if (a.yama && tr < 0) sekil(ctx, C.yuvarlakDik(diz[0] - 16, diz[1] - 14, 30, 28, 4), a.yama, { lw: 2.5 });
    ay.push(ayak);
  }
  for (const [x, y] of ay) sekil(ctx, egri([[x - b.bacakG * 0.6, y - 4], [x - b.bacakG * 0.55, y - 30], [x + b.bacakG * 0.55, y - 30], [x + b.bacakG * 0.7, y - 4], [x, y + 2]]), k.ayakkabi, { lw });
}

function atki(ctx, k, b, o) {
  const r = o.ruzgar || 0, t = o.t || 0, lw = b.lw;
  const y = b.boyunY + 4;
  sekil(ctx, egri([[-b.boyunW * 1.5, y - 22], [0, y - 4], [b.boyunW * 1.5, y - 22], [b.boyunW * 1.7, y + 12], [0, y + 30], [-b.boyunW * 1.7, y + 12]], true, 0.45), k.atki, { lw,
    golge: (c) => { c.strokeStyle = rgba('#7a1f18', 0.5); c.lineWidth = 3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 14, y - 20); c.lineTo(i * 14, y + 30); c.stroke(); } } });
  // sarkan uç (rüzgârda dalgalanır)
  const sal = Math.sin(t * 5) * 6 * (0.3 + Math.abs(r)) + r * 70;
  const x0 = b.boyunW * 0.9;
  sekil(ctx, egri([[x0 - 18, y + 14], [x0 + 18, y + 10], [x0 + 22 + sal * 0.5, y + 90], [x0 + 18 + sal, y + 160], [x0 - 18 + sal, y + 162], [x0 - 16 + sal * 0.5, y + 90]], true, 0.4), koyu(k.atki, 0.05), { lw });
  for (let i = 0; i < 4; i++) cizgi(ctx, [[x0 - 14 + sal + i * 10, y + 162], [x0 - 14 + sal * 1.05 + i * 10, y + 180]], 4, k.atki);
}


// ---------- bere (örgü, ponponlu) ----------
function bereCiz(ctx, k, b) {
  const r = k.bere; if (!r) return;
  const w = b.bw, h = b.bh, y0 = b.basY, lw = b.lw;
  const kub = egri([[-w * 0.57, y0 - h * 0.2], [-w * 0.55, y0 - h * 0.46], [-w * 0.32, y0 - h * 0.64], [0, y0 - h * 0.69], [w * 0.32, y0 - h * 0.64], [w * 0.55, y0 - h * 0.46], [w * 0.57, y0 - h * 0.2], [0, y0 - h * 0.24]]);
  sekil(ctx, kub, r.renk, { lw, golge: (c) => { c.strokeStyle = rgba(koyu(r.renk, 0.3), 0.45); c.lineWidth = 4; c.lineCap = 'round';
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * w * 0.14, y0 - h * 0.26); c.quadraticCurveTo(i * w * 0.13, y0 - h * 0.46, i * w * 0.07, y0 - h * 0.65); c.stroke(); }
    c.fillStyle = rgba('#ffffff', 0.14); c.beginPath(); c.ellipse(-w * 0.2, y0 - h * 0.5, w * 0.16, h * 0.08, -0.5, 0, 7); c.fill(); } });
  sekil(ctx, C.yuvarlakDik(-w * 0.61, y0 - h * 0.36, w * 1.22, h * 0.18, h * 0.08), koyu(r.renk, 0.12), { lw, golge: (c) => {
    c.strokeStyle = rgba(koyu(r.renk, 0.4), 0.45); c.lineWidth = 3; for (let i = 0; i < 15; i++) { const x = -w * 0.55 + i * w * 0.078; c.beginPath(); c.moveTo(x, y0 - h * 0.33); c.lineTo(x, y0 - h * 0.21); c.stroke(); } } });
  if (r.serit) { ctx.save(); ctx.fillStyle = r.serit; ctx.fillRect(-w * 0.55, y0 - h * 0.31, w * 1.1, h * 0.035); ctx.restore(); }
  if (r.ponpon) {
    sekil(ctx, elips(0, y0 - h * 0.76, w * 0.14, h * 0.115), r.ponpon, { lw: lw * 0.9, golge: (c) => {
      c.strokeStyle = rgba(koyu(r.ponpon, 0.25), 0.6); c.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const a = i * 0.7; c.beginPath(); c.moveTo(Math.cos(a) * w * 0.04, y0 - h * 0.76 + Math.sin(a) * h * 0.03); c.lineTo(Math.cos(a) * w * 0.11, y0 - h * 0.76 + Math.sin(a) * h * 0.09); c.stroke(); } } });
  }
}

// ---------- ana çizim ----------
/*
 o: { x, y, s, yon:'on'|'arka', kolL, kolR, ifade, agiz, goz, bakis:[x,y], don, egim, t, nefes, bacak:true|false, yuru, ruzgar,
      onEl:(ctx, sol, sag)=>{}, govdeYok, sadeceBas }
*/
function ciz(ctx, ad, o) {
  const k = K[ad]; const b = TIP[k.tip];
  const t = o.t || 0;
  const nf = o.nefes === false ? 0 : Math.sin(t * 2 * Math.PI / 3.6 + (o.faz || 0));
  ctx.save();
  ctx.translate(o.x, o.y);
  const s = (o.s || 1) * (k.olcek || 1);
  ctx.scale(s * (o.ayna ? -1 : 1), s);
  // zemine temas gölgesi: ayakta duran karakter havada durmasın (yürürken zeminde kalır)
  if (!o.sadeceBas && o.bacak !== false && o.zeminGolge !== false) {
    const gr = b.kalcaW * 1.9;
    ctx.save(); ctx.scale(1, 0.15);
    ctx.fillStyle = radyalGrad(ctx, 0, 0, 0, gr, [[0, 'rgba(24,16,12,0.34)'], [0.55, 'rgba(24,16,12,0.18)'], [1, 'rgba(24,16,12,0)']]);
    ctx.beginPath(); ctx.arc(0, 0, gr, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (o.yuru != null) ctx.translate(0, -Math.abs(Math.sin(o.yuru)) * 10);
  const arka = o.yon === 'arka';
  const kolL = o.kolL || 'yan', kolR = o.kolR || 'yan';
  const kL = kolNoktalari(b, -1, kolL, t), kR = kolNoktalari(b, 1, kolR, t);
  const kolCiz = (kn, renk) => {
    const elRenk = k.ten;
    uzuv(ctx, [kn.S, kn.E, kn.El], b.kolG, renk, b.lw);
    // manşet
    const yon = [kn.El[0] - kn.E[0], kn.El[1] - kn.E[1]], L = Math.hypot(...yon) || 1;
    const m = [kn.El[0] - yon[0] / L * b.el * 0.9, kn.El[1] - yon[1] / L * b.el * 0.9];
    uzuv(ctx, [[m[0] - yon[0] / L * 6, m[1] - yon[1] / L * 6], m], b.kolG * 1.02, koyu(renk, 0.12), b.lw * 0.6);
    return elRenk;
  };
  const elCiz = (kn) => sekil(ctx, elips(kn.El[0], kn.El[1] + 2, b.el, b.el * 1.12, Math.atan2(kn.El[0] - kn.E[0], kn.El[1] - kn.E[1]) * -0.5), o.elRenk || k.ten, { lw: b.lw * 0.9 });
  const kolRenk = k.ust.tur === 'yelek' ? k.ust.ic : k.ust.renk;

  if (!o.sadeceBas) {
    // nefes: gövde hafif ölçek
    ctx.save();
    ctx.translate(0, b.kalcaY); ctx.scale(1 + nf * 0.006, 1 + nf * 0.01); ctx.translate(0, -b.kalcaY);
    if (!arka) sacArka(ctx, k, b, { ...o, t });
    if (o.bacak !== false) bacakCiz(ctx, k, b, o);
    altGiysi(ctx, k, b, o);
    // arkadan görünüşte kollar gövdenin arkasında değil, yanında
    sekil(ctx, C.yuvarlakDik(-b.boyunW / 2, b.boyunY - 30, b.boyunW, 50, 10), koyu(k.ten, 0.06), { lw: b.lw });
    ustGiysi(ctx, k, b, o, arka);
    if (k.atki && !o.atkiYok) atki(ctx, k, b, { ...o, t });
    if (k.kolye && !arka) for (let i = 0; i <= 14; i++) { // inci kolye
      const f = i / 14, x = lerp6(-b.boyunW * 1.05, b.boyunW * 1.05, f), y = b.boyunY + 4 + Math.sin(f * Math.PI) * 58;
      sekil(ctx, elips(x, y, 7.5, 7.5), k.kolye, { lw: 2, golge: (c) => { c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(x - 2.5, y - 2.5, 2.4, 0, 7); c.fill(); } });
    }
    const sol = kolCiz(kL, kolRenk), sag = kolCiz(kR, kolRenk);
    if (o.onEl) o.onEl(ctx, kL.El, kR.El, s);
    elCiz(kL); elCiz(kR);
    if (o.sonEl) o.sonEl(ctx, kL.El, kR.El, s);
    ctx.restore();
  }
  // baş
  ctx.save();
  const by = b.basY + b.bh * 0.5;
  ctx.translate(0, nf * 2.5);
  ctx.translate(0, by); ctx.rotate(o.egim || 0); ctx.translate(0, -by);
  if (arka) {
    for (const tr of [-1, 1]) sekil(ctx, elips(tr * b.bw * 0.5, b.basY + b.bh * 0.04, b.bw * 0.07, b.bh * 0.1), k.ten, { lw: b.lw * 0.9 });
    sekil(ctx, C.yuvarlakDik(-b.bw * 0.42, b.basY - b.bh * 0.4, b.bw * 0.84, b.bh * 0.85, b.bw * 0.4), k.ten, { lw: b.lw });
    sacArkadan(ctx, k, b, { ...o, t });
    bereCiz(ctx, k, b);
  } else {
    if (o.sadeceBas) sacArka(ctx, k, b, { ...o, t });
    yuz(ctx, k, b, o);
    sacOn(ctx, k, b, o);
    bereCiz(ctx, k, b);
  }
  ctx.restore();
  ctx.restore();
  return { b, s, kL, kR };
}

module.exports = { ciz, K, TIP, KOL, kolNoktalari };

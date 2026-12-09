// 16 YAŞINDAYDIM 2. Bölüm — Çekim 26–30: gece; Zelal Hatice'yi takip eder, Hatice kilitli odaya girer, "kızım", anahtar oyuğa saklanır
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=02 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const Y = require('../b01/yardim');
const B = require('./ortak2');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
const LKOL = [22, -40];
const haticeLamba = (c, s, x, zy, o = {}) => {
  const sc = B.korSc(zy), kol = o.kolR || LKOL;
  A.kisi(c, s, 'HATICE', x, zy, sc, { kolL: 'yan', kolR: kol, sonEl: A.elLamba(s.t), ...o });
  return A.lambaAlevi('HATICE', x, zy, sc, kol, s.t);
};

// 26 — Karanlık koridor: önde Zelal (arkadan) sessizce ilerler; ileride lambasıyla Hatice kilitli kapıya yürür. "O gece Hatice'yi / takip ettim."
S[26] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1200, z: 1.0 }, { x: 520, y: 1180, z: 1.06 }, { ease: yumusak, el: 0.7 });
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0 });
  B.deliklik(c);
  const hz = lerp(1470, 1300, s.u / s.d);
  const [fx, fy] = haticeLamba(c, s, 560, hz, { yon: 'arka', yuru: s.t * 5 });
  const zz = lerp(1840, 1790, s.u / s.d), zs = B.korSc(zz);
  A.kisi(c, s, 'ZELAL_GECE', 330, zz, zs, { yon: 'arka', yuru: s.t * 3, kolL: 'yan', kolR: 'saril' });
  A.karanlik(c, [...L, [fx, fy - 40, 900 * B.korSc(hz) * A.titre(s.t), 1], [330, 1500, 520, 0.4]], 0.9);
};

// 27 — Kapı: Hatice asma kilidi açar, kapı gıcırdar, içeri girer; kapı ardından kapanır, altından ışık sızar.
// "Kilitli odaya girdi, / kapıyı ardından kapattı."
S[27] = (c, s) => {
  const KA = A.efektAn(s, 'kilit_acilir', 0.35, 0.95), KG = A.efektAn(s, 'kapi_gicirti', 0.1, 1.4), KK = A.efektAn(s, 'kapi_kapan', 0.03, 2.73);
  O.kamera(c, s, { x: 560, y: 1080, z: 1.6 }, { x: 560, y: 1090, z: 1.66 }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, KK, 0.3) * 4 });
  const icerde = s.u > KK;
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: icerde ? kis((s.u - KK - 0.15) / 0.4) : 0 });
  B.deliklik(c);
  const ac = s.u < KG ? 0 : s.u < KK - 0.45 ? ioCubic(kis((s.u - KG) / 0.6)) : 1 - Math.pow(kis((s.u - (KK - 0.45)) / 0.45), 2);
  const gir = ioCubic(kis((s.u - KG - 0.3) / 0.6)); // Hatice eşikten içeri
  let fx = 0, fy = 0, lg = 0;
  if (ac > 0.001) B.kapiAcikKoridor(c, s, ac, { icIsik: gir * (1 - (icerde ? 1 : 0)) });
  if (!icerde && gir < 1) {
    const zy = lerp(1236, 1150, gir), x = lerp(520, 560, gir);
    const kolL = s.u < KA + 0.2 ? Y.kolIK('yasli', -1, Y.yerel('HATICE', x, zy, B.korSc(zy), B.KILIT[0] - 40, B.KILIT[1])) : 'yan';
    if (gir > 0.25) { c.save(); c.beginPath(); c.rect(B.KAPI.x0, B.KAPI.y0 - 200, B.KAPI.w, B.KAPI.h + 200 + (zy - B.KAPI.zy)); c.clip(); }
    [fx, fy] = haticeLamba(c, s, x, zy, { yon: 'arka', yuru: gir > 0 && gir < 1 ? s.t * 5 : null, kolL });
    if (gir > 0.25) c.restore();
    lg = 1 - gir * 0.7;
  }
  const isiklar = [...L];
  if (lg > 0) isiklar.push([fx, fy - 40, 520 * A.titre(s.t), lg]);
  if (ac > 0 && !icerde) isiklar.push([B.KAPI.x0 + 80, 1050, 260, 0.8 * gir * ac]);
  A.karanlik(c, isiklar, 0.92);
};

// 28 — Zelal kapıya kulak verir (arkadan); kapı altındaki ışığın önünden gölge geçer. "Artık ninni söyleme, kızım. / Yeni gelin duyuyor."
S[28] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1080, z: 1.75 }, { x: 545, y: 1075, z: 1.86 }, { ease: yumusak, el: 0.5 });
  const g = kis((s.u - 0.8) / 2.2);
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0.9, golge: g > 0 && g < 1 ? 0.9 * Math.sin(g * Math.PI) : 0, golgeX: g });
  B.deliklik(c);
  const zy = 1290, sc = B.korSc(zy);
  A.kisi(c, s, 'ZELAL_GECE', 600, zy, sc, { yon: 'arka', egim: 0.05, kolL: 'kapi', kolR: 'yan' });
  A.karanlik(c, [...L, [560, 1150, 360, 0.55]], 0.9);
};

// 29 — Zelal (önden), kapının önünde donakalmış; arkada kapı altı ışığı. "Hatice ona / 'kızım' diyordu."
S[29] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1130, z: 1.95 }, { x: 540, y: 1135, z: 2.08 }, { ease: yumusak, el: 0.5 });
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0.85 });
  B.deliklik(c);
  const zy = 1330, sc = B.korSc(zy);
  A.kisi(c, s, 'ZELAL_GECE', 540, zy, sc, { bakis: [0.15, 0.1], ifade: { korku: 0.8, kasKalk: 0.9, yas: 0.4 }, kolL: 'saril', kolR: 'cene', nefes: true });
  A.karanlik(c, [...L, [540, 1150, 330, 0.75]], 0.9);
};

// 30 — Hatice çıkar, kilidi kapatır, anahtarı sağ duvardaki oyuğa saklar, uzaklaşır. "Anahtarı duvardaki / oyuğa sakladı."
S[30] = (c, s) => {
  const KK = A.efektAn(s, 'kilit_kapanir', 0.03, 0.33), AH = A.efektAn(s, 'anahtar_halka', 0.4, 2.1);
  O.kamera(c, s, { x: 620, y: 1080, z: 1.6 }, { x: 640, y: 1080, z: 1.66 }, { ease: yumusak, el: 0.4 });
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0.45 });
  B.deliklik(c);
  B.oyuk(c, { anahtar: s.u > AH });
  // yerde lamba
  A.gazLambasi(c, 470, 1252, 0.3, s.t, 1);
  const git = ioCubic(kis((s.u - KK - 0.4) / 0.7));
  const x = lerp(530, 690, git), zy = lerp(1236, 1272, git), sc = B.korSc(zy);
  let kolL = 'yan', kolR = 'yan';
  if (s.u < KK + 0.3) kolL = Y.kolIK('yasli', -1, Y.yerel('HATICE', x, zy, sc, B.KILIT[0] - 30, B.KILIT[1] + 10));
  const uz = kis((s.u - (AH - 0.6)) / 0.4) * (1 - kis((s.u - AH - 0.2) / 0.4));
  if (uz > 0) { const T = Y.kolIK('yasli', 1, Y.yerel('HATICE', x, zy, sc, B.OYUK[0] - 4, B.OYUK[1] + 14)); kolR = [lerp(7, T[0], uz), lerp(3, T[1], uz)]; }
  A.kisi(c, s, 'HATICE', x, zy, sc, { yon: 'arka', yuru: git > 0 && git < 1 ? s.t * 5 : null, kolL, kolR, sonEl: uz > 0.6 && s.u < AH ? B.elAnahtar : null });
  B.belAnahtar(c, x - 6 * sc, zy, sc, s.t, git > 0 && git < 1 ? 1 : 0.2, 0);
  A.karanlik(c, [...L, [470, 1215, 420 * A.titre(s.t), 1]], 0.9);
};

module.exports = S;

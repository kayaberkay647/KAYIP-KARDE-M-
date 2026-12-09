// 16 YAŞINDAYDIM 3. Bölüm — Çekim 28–35: kapının altında ışık ve iki ayak gölgesi; Hüsnü her şeyi duymuştur; Zelal kapıyı yumruklar; ayak sesleri uzaklaşır
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=03 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const D = require('./ortak3');
const R = require('./oda3');
const { kis, lerp, ioCubic, yumusak, cikis } = C;

const S = {};
const MX = 565, MY = 1810, MS = 1.0;
const mumIsik = (c, s, ek = [], g = 0.93, r = 820) => { const [fx, fy] = D.mumAlev(MX, MY, MS); A.karanlik(c, [[fx, fy - 40, r * A.titre(s.t), 1], ...ek], g); };
const GOLGE = [0.36, 0.62];
const ikisi = (c, s, o = {}) => {
  R.gulizarOtur(c, s, { bakis: [0.8, -0.1], don: 0.3, ifade: { korku: 0.7, kasKalk: 0.8 }, kolL: 'saril', kolR: 'saril', ...(o.g || {}) });
  R.zelalOtur(c, s, { bakis: [0.8, -0.1], don: 0.3, ifade: { korku: 0.8, kasKalk: 1 }, kolL: 'onde', kolR: 'onde', sonEl: B.elKagit(), ...(o.z || {}) });
};

// 28 — İkisi birden kapıya döner: kapının altında ışık belirir. "Tam o an kapının ardında / bir gölge kıpırdadı."
S[28] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1320, z: 1.0 }, { x: 660, y: 1320, z: 1.06 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s);
  const don = ioCubic(kis((s.u - 1.4) / 0.5));
  ikisi(c, s, { g: { bakis: [lerp(0.6, 0.8, don), lerp(0.3, -0.1, don)], ifade: { korku: 0.7 * don } }, z: { bakis: [lerp(-0.6, 0.8, don), 0], don: lerp(-0.25, 0.3, don), ifade: { korku: 0.8 * don, kasKalk: don } } });
  D.mum(c, MX, MY, MS, s.t);
  mumIsik(c, s);
  D.kapiAltIsik(c, kis((s.u - 0.3) / 1.2), s.u > 2.2 ? GOLGE : null);
};

// 29 — Kapının altı (insert, içeriden): ışık şeridi, iki ayağın gölgesi gelip durur. Tespih tıkırtısı.
S[29] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1250, z: 1.0 }, { x: 540, y: 1250, z: 1.12 }, { ease: (x) => x, el: 0.2 });
  const k = cikis(kis((s.u - 0.1) / 0.8));
  D.kapiAltiIc(c, s, { ayak: [[lerp(900, 430, k), k], [lerp(1050, 650, k), k]] });
  A.karanlik(c, [[540, 1300, 900, 1]], 0.4);
};

// 30 — Oda: kapı kapalı, altında gölgeler; ikisi donmuş. "Demek kızın yaşıyor, / Gülizar."
S[30] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1320, z: 1.0 }, { x: 660, y: 1310, z: 1.07 }, { ease: yumusak, el: 0.3 });
  R.oda(c, s);
  ikisi(c, s);
  D.mum(c, MX, MY, MS, s.t);
  mumIsik(c, s);
  D.kapiAltIsik(c, 1, GOLGE);
};

// 31 — Kapı (yakın): altındaki ışık, kıpırdamayan iki gölge. "Hem de gelinimin / baba evinde."
S[31] = (c, s) => {
  O.kamera(c, s, { x: 935, y: 1330, z: 1.55 }, { x: 935, y: 1370, z: 1.7 }, { ease: (x) => x, el: 0.2 });
  R.oda(c, s, { besik: false });
  A.karanlik(c, [[700, 1500, 700 * A.titre(s.t), 0.8]], 0.9);
  D.kapiAltIsik(c, 1, [GOLGE[0] + Math.sin(s.t * 1.3) * 0.01, GOLGE[1]]);
};

// 32 — Zelal elini ağzına kapatır; kâğıt kucağına düşer. "Hüsnü her şeyi / duymuştu."
S[32] = (c, s) => {
  O.kamera(c, s, { x: 760, y: 1440, z: 1.42 }, { x: 770, y: 1450, z: 1.52 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s);
  R.zelalOtur(c, s, { bakis: [0.8, -0.1], don: 0.3, ifade: { korku: 1, kasKalk: 1, yas: 0.5 }, kolL: 'onde', kolR: 'cene', nefes: true });
  D.mum(c, MX, MY, MS, s.t);
  mumIsik(c, s, [], 0.92, 900);
  D.kapiAltIsik(c, 1, GOLGE);
};

// 33 — Kapının ardından ses; vuruşla Zelal ayağa fırlar. "Yarın sabah / onu buraya getireceğim."
S[33] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 3.44);
  O.kamera(c, s, { x: 640, y: 1320, z: 1.02 }, { x: 680, y: 1310, z: 1.1 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 6 });
  R.oda(c, s);
  const kalk = s.u >= V;
  R.gulizarOtur(c, s, { bakis: [0.8, -0.1], don: 0.3, ifade: { korku: 0.9, yas: 0.6, kasKalk: 1 }, kolL: 'cene', kolR: 'saril' });
  if (!kalk) R.zelalOtur(c, s, { bakis: [0.8, -0.1], don: 0.3, ifade: { korku: 0.9, kasKalk: 1 }, kolL: 'onde', kolR: 'onde', nefes: true });
  else A.kisi(c, s, 'ZELAL_GECE', 800, 1720, 0.7, { bakis: [0.8, -0.1], don: 0.4, ifade: { korku: 0.6, kas: 0.8, kasKalk: 0.2 }, kolL: 'yan', kolR: 'yan', egim: 0.05 });
  D.mum(c, MX, MY, MS, s.t);
  mumIsik(c, s);
  D.kapiAltIsik(c, 1, GOLGE);
};

// 34 — Zelal kapıyı yumruklar (arkadan); kapı sarsılır. "Dokunma ona! / Berfin daha çocuk!"
S[34] = (c, s) => {
  const Y0 = A.efektAn(s, 'kapi_yumruk', 0, 0.05), per = 0.42;
  const vur = s.u > Y0 ? (s.u - Y0) % per : 9;
  O.kamera(c, s, { x: 680, y: 1300, z: 1.06 }, { x: 690, y: 1300, z: 1.09 }, { ease: yumusak, el: 0.4, sars: s.u < Y0 + 2.4 ? B.darbe(vur, 0, 0.15) * 4 : 0 });
  R.oda(c, s, { kapiSars: s.u > Y0 && s.u < Y0 + 2.4 ? vur + 0.001 : 0 });
  R.gulizarOtur(c, s, { bakis: [0.8, -0.1], don: 0.3, ifade: { korku: 1, yas: 0.8 }, kolL: 'saril', kolR: 'saril' });
  const n = Math.floor(Math.max(0, s.u - Y0) / per), sol = n % 2 === 0, f = Math.min(1, vur / 0.2);
  const kalk = [lerp(70, 34, f), -40], dur = 'kapi';
  A.kisi(c, s, 'ZELAL_GECE', 935, 1660, 0.68, { yon: 'arka', egim: 0.04, kolL: sol ? kalk : dur, kolR: sol ? dur : kalk, nefes: true });
  D.mum(c, MX, MY, MS, s.t);
  mumIsik(c, s);
  D.kapiAltIsik(c, 1, GOLGE);
};

// 35 — Kapının altındaki ışık söner; gölgeler kayar; Zelal kapıya yaslanır. "Ayak sesleri / uzaklaştı."
S[35] = (c, s) => {
  O.kamera(c, s, { x: 690, y: 1300, z: 1.09 }, { x: 680, y: 1310, z: 1.04 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s);
  R.gulizarOtur(c, s, { bakis: [0.8, -0.1], don: 0.3, ifade: { korku: 0.6, yas: 0.8 }, kolL: 'saril', kolR: 'saril' });
  A.kisi(c, s, 'ZELAL_GECE', 935, 1660, 0.68, { yon: 'arka', egim: 0.06, kolL: 'kapi', kolR: 'kapi', nefes: true });
  D.mum(c, MX, MY, MS, s.t);
  mumIsik(c, s);
  const k = kis((s.u - 0.3) / 2.2);
  D.kapiAltIsik(c, 1 - k, [GOLGE[0] + k * 0.8, GOLGE[1] + k * 0.8].filter((x) => x < 1));
};

module.exports = S;

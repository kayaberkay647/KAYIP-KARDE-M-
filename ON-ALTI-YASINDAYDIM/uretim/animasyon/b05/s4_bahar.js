// 16 YAŞINDAYDIM 5. Bölüm — Çekim 34–42: bahar; Zelal ve Berfin okul yolunda; öğretmen; Gülizar ve Anne el sallar;
// boş konak, kapısı ardına kadar açık. Son: karlı bir gece, kapıya uzanan ıslak ayak izleri, tokmakta Hüsnü'nün tespihi.
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=05 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const E4 = require('../b04/ortak4');
const E = require('./ortak5');
const { W, H, kis, lerp, ioCubic, yumusak, cikis, rgba } = C;

const S = {};
const elCanta = (q, eL, eR) => A.canta(q, eR[0], eR[1] + 50, 0.36, 0.1);
const zelal = (c, s, x, zy, sc, o = {}) => A.kisi(c, s, 'ZELAL', x, zy, sc, { bakis: [0.6, 0], don: 0.3, ifade: { gulus: 0.5 }, kolL: 'yan', kolR: 'tut', sonEl: elCanta, ...o });
const berfin = (c, s, x, zy, sc, o = {}) => A.kisi(c, s, 'BERFIN', x, zy, sc, { bakis: [0.6, -0.2], don: 0.3, ifade: { gulus: 0.7 }, kolL: 'yan', kolR: 'yan', ...o });
const ogretmen = (c, s, x, o = {}) => A.kisi(c, s, 'OGRETMEN', x, 1700, 0.64, { bakis: [0.7, 0], don: 0.3, ifade: { gulus: 0.6 }, kolL: 'yan', kolR: 'yan', ...o });
const cocuklar = (c, s) => {
  [['COCUK_A', 760, 1500], ['COCUK_B', 860, 1510], ['COCUK_D', 960, 1495]].forEach(([ad, x, zy], i) => A.kisi(c, s, ad, x, zy, 0.36, { bakis: [-0.5, 0], don: -0.2, ifade: { gulus: 0.6 }, kolL: 'yan', kolR: i === 1 ? 'salla' : 'yan' }));
};

// 34 — Bahar; köy yolunda Zelal (çantalı) ve Berfin el ele yürür. "Bahar geldi. / Kâğıdımı çantama koydum."
S[34] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1360, z: 1.04 }, { x: 540, y: 1360, z: 1.08 }, { ease: (x) => x, el: 0.4 });
  A.koyYolu(c, s, s.u * 180);
  zelal(c, s, 440, 1700, 0.62, { yuru: s.t * 6, kolL: [24, -10] });
  berfin(c, s, 640, 1710, 0.58, { yuru: s.t * 7, kolR: [24, -10], bakis: [-0.4, -0.3] });
};

// 35 — Okul avlusu: öğretmen kapıda karşılar; arkada çocuklar. "Hoş geldin Zelal. / Sıran seni bekliyordu."
S[35] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1360, z: 1.04 }, { x: 560, y: 1370, z: 1.1 }, { ease: yumusak, el: 0.4 });
  A.okulAvlu(c, s);
  cocuklar(c, s);
  ogretmen(c, s, 340, { kolR: kis((s.u - 0.3) / 0.4) > 0.5 ? 'isaret' : 'yan' });
  zelal(c, s, 700, 1720, 0.62, { bakis: [-0.7, 0.1], don: -0.3, ifade: { gulus: 0.6, yas: 0.3 } });
};

// 36 — Berfin zıplar, kolunu kaldırır. "Ben de okuyacağım, / abla!"
S[36] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1400, z: 1.1 }, { x: 560, y: 1400, z: 1.16 }, { ease: yumusak, el: 0.5 });
  A.okulAvlu(c, s);
  cocuklar(c, s);
  const zip = Math.abs(Math.sin(s.t * 6)) * 30 * (s.u < 1.6 ? 1 : 0);
  berfin(c, s, 520, 1730 - zip, 0.6, { bakis: [0.5, -0.3], ifade: { gulus: 1 }, kolR: 'salla' });
  zelal(c, s, 760, 1720, 0.62, { bakis: [-0.6, 0.2], don: -0.3, ifade: { gulus: 0.8 } });
};

// 37 — Zelal okulun kapısına yürür (arkadan); çocuklar önden koşar. "On altı yaşındaydım. / Ama bu kez okula gidiyordum."
S[37] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1380, z: 1.0 }, { x: 520, y: 1360, z: 1.06 }, { ease: yumusak, el: 0.4 });
  A.okulAvlu(c, s);
  const g = ioCubic(kis(s.u / (s.d - 0.3)));
  A.kisi(c, s, 'COCUK_C', lerp(560, 380, g), lerp(1640, 1480, g), lerp(0.46, 0.36, g), { yon: 'arka', yuru: s.t * 9, kolL: 'yan', kolR: 'yan' });
  berfin(c, s, lerp(640, 440, g), lerp(1760, 1560, g), lerp(0.58, 0.44, g), { yon: 'arka', yuru: s.t * 8 });
  A.kisi(c, s, 'ZELAL', lerp(520, 380, g), lerp(1820, 1600, g), lerp(0.64, 0.5, g), { yon: 'arka', yuru: s.t * 6, kolL: 'yan', kolR: 'tut', sonEl: elCanta });
  ogretmen(c, s, 230, { bakis: [0.6, 0] });
};

// 38 — Baba evinin önünde Gülizar ve Anne el sallar. "Gülizar bizim evde / yeniden gülmeyi öğrendi."
S[38] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1380, z: 1.0 }, { x: 560, y: 1400, z: 1.06 }, { ease: yumusak, el: 0.4 });
  E.babaEviBahar(c, s);
  const sal = (k) => (Math.sin(s.t * 6 + k) > 0 ? 'salla' : [130, -40]);
  A.kisi(c, s, 'GULIZAR', 380, 1800, 0.62, { bakis: [0.3, -0.1], ifade: { gulus: 0.9 }, kolL: sal(0), kolR: 'yan' });
  A.kisi(c, s, 'ANNE', 640, 1800, 0.62, { bakis: [-0.2, -0.1], ifade: { gulus: 0.8 }, kolL: 'yan', kolR: sal(1) });
};

// 39 — Boş konak; kapısı ardına kadar açık, önünde çiçekler; kamera kapıya yaklaşır. "Konağın kapısı / ardına kadar açık kaldı."
S[39] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1200, z: 1.0 }, { x: 540, y: 1260, z: 1.18 }, { ease: yumusak, el: 0.3 });
  B.konakCephe(c, s);
  A.cicekler(c, -200, 1300, 1700, 2300, 5, 120);
  C.isik(c, 900, 300, 1500, '#fff4d8', 0.2, 'screen');
  for (let i = 0; i < 3; i++) { const f = ((s.t * 0.08 + i * 0.3) % 1); O.karga(c, -100 + f * 1300, 500 + i * 60 + Math.sin(s.t + i) * 30, 1.4, s.t * 8 + i); }
};

// 40 — Karlı gece, baba evi. Kapı açılır; Zelal elinde lambayla eşikte. "Ta ki o geceye / kadar."
S[40] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1260, z: 1.0 }, { x: 660, y: 1300, z: 1.08 }, { ease: yumusak, el: 0.3 });
  const ac = ioCubic(kis((s.u - 0.3) / 0.9));
  E.babaEviGece(c, s, { kapiAcik: ac });
  if (ac > 0.1) {
    A.kisi(c, s, 'ZELAL_GECE', E4.KAPIX, 1600, 0.56, { bakis: [-0.3, 0.4], ifade: { kasKalk: 0.6, korku: 0.3 }, kolL: 'yan', kolR: 'fener', sonEl: A.elLamba(s.t) });
  }
  E4.karYagar(c, s.t, 80);
  const L = A.lambaAlevi('ZELAL_GECE', E4.KAPIX, 1600, 0.56, 'fener', s.t);
  A.karanlik(c, [[200, 360, 600, 0.4], [E4.KAPIX, 1300, 520 * ac, 0.9], [940, 1220, 400, 0.6], [L[0], L[1], 500 * ac, 1]], 0.6, '6,10,24');
};

// 41 — Eşikten aşağı bakış: dereden kapıya uzanan ıslak ayak izleri (vuruş). "Kapımızın önünde / ıslak ayak izleri vardı."
S[41] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 3.39);
  O.kamera(c, s, { x: 540, y: 700, z: 1.2 }, { x: 540, y: 1300, z: 1.06 + B.yumruk(s.u, V, 0.12) }, { ease: yumusak, el: 0.3, son: V, sars: B.darbe(s.u, V, 0.5) * 7 });
  E.izYakin(c, s);
  A.karanlik(c, [[540, 400, 600, 0.5], [560, 1830, 700, 1]], 0.5, '6,10,24');
};

// 42 — Kapı tokmağında asılı, damlayan siyah tespih (vuruşta siyah). "Ve tokmakta... / Hüsnü'nün tespihi."
S[42] = (c, s) => {
  const SON = A.efektAn(s, 'korku_vurus', 0.03, 3.72);
  if (s.u >= SON) { B.siyah(c, 1); return; }
  O.kamera(c, s, { x: 540, y: 1100, z: 1.0 }, { x: 540, y: 1250, z: 1.2 }, { ease: (x) => x, el: 0.3, son: SON });
  E.tokmakTespih(c, s);
  A.karanlik(c, [[540, 1200, 900 * A.titre(s.t), 1]], 0.55, '6,10,24');
};

module.exports = S;

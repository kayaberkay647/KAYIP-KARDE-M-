// 16 YAŞINDAYDIM 2. Bölüm — Çekim 20–25: bahçe duvarında Berfin; yapıştırılmış kâğıt; Hatice kapıda; Berfin kaçar
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=02 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const Y = require('../b01/yardim');
const B = require('./ortak2');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
const BX = 480, BZ = 1600, BS = 0.62;  // Berfin bahçe kapısı aralığında
const gun = (c) => C.isik(c, 900, 260, 1500, '#fff4d8', 0.14, 'screen');
const sallaKol = (t) => [lerp(118, 160, (Math.sin(t * 12) + 1) / 2), -30];

// 20 — Bahçe kapısının aralığında Berfin el sallar; önde Zelal (arkadan) döner. "Abla! / Abla, buradayım!"
S[20] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1220, z: 1.0 }, { x: 540, y: 1240, z: 1.06 }, { ease: yumusak, el: 0.4 });
  B.bahce(c, s);
  const zip = Math.abs(Math.sin(s.t * 7)) * 10 * (s.u > 0.4 ? 1 : 0);
  A.kisi(c, s, 'BERFIN', BX, BZ - zip, BS, { bakis: [0.3, 0.1], ifade: { gulus: 0.8 }, kolL: 'yan', kolR: s.u > 0.3 ? sallaKol(s.t) : 'yan' });
  A.kisi(c, s, 'ZELAL_GELIN', 820, 1860, 0.78, { yon: 'arka', kolL: 'yan', kolR: 'yan' });
  gun(c);
};

// 21 — Zelal koşarak kapıya gelir, endişeyle konağa bakar. "Berfin! Seni buraya / kim getirdi?"
S[21] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1310, z: 1.18 }, { x: 590, y: 1320, z: 1.22 }, { ease: yumusak, el: 0.4 });
  B.bahce(c, s);
  const p = cikis(kis(s.u / 0.9));
  A.kisi(c, s, 'BERFIN', BX, BZ, BS, { bakis: [0.5, -0.1], don: 0.2, ifade: { gulus: 0.7 }, kolL: 'yan', kolR: 'yan' });
  const geri = s.u > 1.8 && s.u < 2.6;
  A.kisi(c, s, 'ZELAL_GELIN', lerp(900, 690, p), 1650, 0.7, { yuru: p < 1 ? s.t * 14 : null, don: -0.35, bakis: geri ? [0.7, -0.05] : [-0.6, 0.15],
    ifade: { kasKalk: 0.7, korku: 0.35 }, kolL: 'onde', kolR: 'onde', egim: p < 1 ? -0.04 : 0 });
  gun(c);
};

// 22 — Berfin yapıştırılmış kâğıdı uzatır; Zelal eğilip alır. "Kâğıdını yapıştırdım, abla. / Belki okula gidersin."
S[22] = (c, s) => {
  O.kamera(c, s, { x: 570, y: 1330, z: 1.3 }, { x: 570, y: 1340, z: 1.38 }, { ease: yumusak, el: 0.4 });
  B.bahce(c, s);
  const ZX = 680, ZZ = 1650, ZS = 0.7, M = [585, 1320];
  const uz = ioCubic(kis((s.u - 0.3) / 0.7)), al = s.u > 2.6, geri = ioCubic(kis((s.u - 2.7) / 0.6));
  const bT = Y.kolIK('cocuk', 1, Y.yerel('BERFIN', BX, BZ, BS, M[0], M[1]));
  const zT = Y.kolIK('kadin', -1, Y.yerel('ZELAL_GELIN', ZX, ZZ, ZS, M[0] + 8, M[1] - 4));
  const KP = require('../karakter').KOL;
  const lp = (a, b, f) => { const P = Array.isArray(a) ? a : KP[a], Q = Array.isArray(b) ? b : KP[b]; return [lerp(P[0], Q[0], f), lerp(P[1], Q[1], f)]; };
  const kagitSol = (q, eL, eR) => B.elKagit(true)(q, eR, eL);
  A.kisi(c, s, 'BERFIN', BX, BZ, BS, { bakis: [0.6, -0.15], don: 0.25, ifade: { gulus: al ? 0.9 : 0.6 }, kolL: 'onde',
    kolR: al ? lp(bT, 'yan', geri) : lp('onde', bT, uz), sonEl: al ? null : B.elKagit(true) });
  const zUz = ioCubic(kis((s.u - 1.6) / 0.9));
  A.kisi(c, s, 'ZELAL_GELIN', ZX, ZZ, ZS, { don: -0.3, bakis: [-0.6, 0.35], egim: 0.07 * (al ? 1 - geri : zUz), ifade: { kas: -0.6, yas: al ? 0.6 : 0.2 },
    kolL: al ? lp(zT, 'onde', geri) : lp('onde', zT, zUz), kolR: 'onde', sonEl: al ? (geri > 0.6 ? B.elKagit() : kagitSol) : null });
  gun(c);
};

// 23 — Kâğıt (insert): dört parça, bantla yapıştırılmış; köşesinde Berfin'in mum boya kalbi. "Kardeşim hayalimi / dört parçadan yapıştırmıştı."
S[23] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 960, z: 1.0 }, { x: 560, y: 990, z: 1.14 }, { ease: (x) => x, el: 0.3 });
  B.yapismisKagit(c, s, { kalp: kis((s.u - 1.8) / 0.8) });
};

// 24 — Konak kapısında Hatice belirir. "Gelin! / Kimle konuşuyorsun?"
S[24] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1300, z: 1.12 }, { x: 540, y: 1290, z: 1.2 }, { ease: cikis, el: 0.4, sars: B.darbe(s.u, 0.0, 0.3) * 4 });
  B.konakCephe(c, s);
  const p = cikis(kis(s.u / 0.5));
  A.kisi(c, s, 'HATICE', 540, lerp(1610, 1650, p), 0.74, { bakis: [0.45, 0.05], don: 0.1, ifade: { kas: 0.95 }, kolL: 'bel', kolR: 'bel' });
  gun(c);
};

// 25 — Zelal kâğıdı göğsüne saklar; arkasında Berfin patikadan koşarak uzaklaşır. "Kimseyle, / Hatice Hanım."
S[25] = (c, s) => {
  O.kamera(c, s, { x: 580, y: 1260, z: 1.06 }, { x: 590, y: 1270, z: 1.1 }, { ease: yumusak, el: 0.4 });
  B.bahce(c, s);
  const K = A.efektAn(s, 'cocuk_kosu', 0, 1.0);
  if (s.u < K) A.kisi(c, s, 'BERFIN', BX, BZ, BS, { bakis: [0.4, 0], ifade: { korku: 0.5 }, kolL: 'yan', kolR: 'yan' });
  else {
    const f = cikis(kis((s.u - K) / 2.0));
    const zy = lerp(BZ, 1300, f), sc = BS * lerp(1, 0.38, f);
    if (sc > 0.25) A.kisi(c, s, 'BERFIN', lerp(BX, 495, f), zy, sc, { yon: 'arka', yuru: s.t * 16, kolL: 'yan', kolR: 'yan' });
  }
  A.kisi(c, s, 'ZELAL_GELIN', 800, 1780, 0.78, { bakis: [-0.2, -0.05], ifade: { kas: -0.5, korku: 0.5 }, kolL: 'saril', kolR: 'saril', sonEl: B.elKagit(), nefes: true });
  gun(c);
};

module.exports = S;

// 16 YAŞINDAYDIM 3. Bölüm — Çekim 21–27: mum ışığında Berfin'in kâğıdı; "dokuz yaşında"; karlı eşikte bulunan kundak; "Kızım yaşıyor!"
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=03 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const M = require('../mekan');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const D = require('./ortak3');
const R = require('./oda3');
const { kis, lerp, ioCubic, yumusak, cikis, sekil, egri, rgba, tohum, cokgen, dogrusalGrad, W, H } = C;

const S = {};
const MX = 565, MY = 1810, MS = 1.0;          // yerde mum
const mumIsik = (c, s, ek = [], g = 0.93, r = 820) => { const [fx, fy] = D.mumAlev(MX, MY, MS); A.karanlik(c, [[fx, fy - 40, r * A.titre(s.t), 1], ...ek], g); };
const gece = (c, s, o = {}) => R.oda(c, s, { besikAci: 0, ...o });

// 21 — Gece; yerde mum. Zelal göğsünden katlı kâğıdı çıkarıp açar; Gülizar karşısında. "O gece Gülizar'a / Berfin'in kâğıdını gösterdim."
S[21] = (c, s) => {
  O.kamera(c, s, { x: 570, y: 1330, z: 1.0 }, { x: 570, y: 1350, z: 1.08 }, { ease: yumusak, el: 0.4 });
  gece(c, s);
  R.gulizarOtur(c, s, { bakis: [0.6, 0.3], ifade: { kasKalk: 0.3 } });
  const cik = s.u > 1.0;
  R.zelalOtur(c, s, { bakis: [-0.3, 0.5], kolL: cik ? 'onde' : 'saril', kolR: cik ? 'onde' : 'saril', sonEl: cik ? B.elKagit() : null, ifade: { gulus: 0.2 } });
  D.mum(c, MX, MY, MS, s.t);
  mumIsik(c, s);
};

// 22 — Kâğıt (insert) mum ışığında; köşedeki kırmızı kalp. "Bu kalbi / kim çizdi?"
S[22] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1000, z: 1.12 }, { x: 640, y: 1120, z: 1.3 }, { ease: yumusak, el: 0.3 });
  B.yapismisKagit(c, s, { kalp: 1 });
  A.karanlik(c, [[620, 1100, 900 * A.titre(s.t), 1]], 0.72);
  C.isik(c, 700, 1300, 700, '#ffb050', 0.25 * A.titre(s.t), 'screen');
};

// 23 — Zelal, kâğıdı göğsüne bastırır; gözleri dolu, gülümser. "Kardeşim Berfin. / Dokuz yaşında."
S[23] = (c, s) => {
  O.kamera(c, s, { x: 760, y: 1440, z: 1.42 }, { x: 770, y: 1450, z: 1.5 }, { ease: yumusak, el: 0.4 });
  gece(c, s);
  R.zelalOtur(c, s, { bakis: [-0.5, 0.1], ifade: { gulus: 0.45, yas: 0.6 }, kolL: 'saril', kolR: 'saril', sonEl: B.elKagit() });
  D.mum(c, MX, MY, MS, s.t);
  mumIsik(c, s, [], 0.92, 900);
};

// 24 — Gülizar kâğıdı alır, parmakları titrer; fısıltı. "Dokuz... / Kızım da dokuz yaşında olurdu."
S[24] = (c, s) => {
  O.kamera(c, s, { x: 380, y: 1440, z: 1.42 }, { x: 370, y: 1450, z: 1.52 }, { ease: yumusak, el: 0.4 });
  gece(c, s);
  R.gulizarOtur(c, s, { bakis: [0.1, 0.55], don: 0.15, ifade: { yas: 1, kasKalk: 0.5 }, kolL: 'onde', kolR: 'onde', sonEl: B.elKagit(), egim: 0.04 + Math.sin(s.t * 9) * 0.004 });
  D.mum(c, MX, MY, MS, s.t);
  mumIsik(c, s, [[330, 1400, 380, 0.5]], 0.92, 900);
};

// 25 — Geçmiş (dokuz yıl önce, kış sabahı): Zelal'in annesi fenerle kapıyı açar; eşikte karların içinde bir kundak. "Annem Berfin'i bir kış sabahı / kapımızın önünde bulmuştu."
function kisEv(c, s, ac) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1600, [[0, '#0e1424'], [0.7, '#2a3654'], [1, '#4a5674']]); c.fillRect(-400, -400, W + 800, 2000);
  c.save(); c.translate(540, 1600); c.scale(3.4, 3.4); M.tasEv(c, -150, 0, 300, 230, { gece: true, t, kapiX: 0.3, kapiAcik: ac, isikli: true, duman: true }); c.restore();
  // dam üstünde kar
  sekil(c, egri([[-30, 818], [300, 790], [700, 800], [1110, 812], [1110, 840], [-30, 846]], true, 0.3), '#e8eef6', { lw: 4 });
  // karlı zemin
  sekil(c, cokgen([[-400, 1600], [1480, 1600], [1480, 2400], [-400, 2400]]), '#c8d2e0', { kontur: false });
  c.save(); c.strokeStyle = rgba('#8a96aa', 0.5); c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-400, 1660 + i * 110); c.quadraticCurveTo(540, 1630 + i * 120, 1480, 1670 + i * 110); c.stroke(); } c.restore();
}
function kar(c, t, n = 80) { const r = tohum(9); c.fillStyle = 'rgba(240,244,250,0.85)'; for (let i = 0; i < n; i++) { const sp = 0.05 + r() * 0.06, x = r() * 1400 - 160 + Math.sin(t + i) * 30, y = ((r() + t * sp) % 1) * 2300 - 200; c.beginPath(); c.arc(x, y, 2 + r() * 5, 0, 7); c.fill(); } }
function kucukKundak(c, x, y, sc) {
  sekil(c, egri([[x - 70 * sc, y], [x - 60 * sc, y - 60 * sc], [x, y - 76 * sc], [x + 66 * sc, y - 56 * sc], [x + 76 * sc, y]], true, 0.4), '#cdbfa6', { lw: 4 });
  D.hilal(c, x + 20 * sc, y - 30 * sc, 14 * sc, '#e8c25a', 3);
  sekil(c, egri([[x - 110 * sc, y + 6], [x, y - 14 * sc], [x + 110 * sc, y + 6]], true, 0.4), '#eef2f6', { lw: 3 });
}
S[25] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1280, z: 1.0 }, { x: 580, y: 1300, z: 1.06 }, { ease: yumusak, el: 0.3 });
  const ac = ioCubic(kis((s.u - 0.2) / 1.0));
  kisEv(c, s, ac);
  const cik = ioCubic(kis((s.u - 1.0) / 1.0)), gor = kis((s.u - 2.4) / 0.4), egil = ioCubic(kis((s.u - 3.0) / 0.9));
  kucukKundak(c, 790, 1770, 1.5);
  if (ac > 0.3) {
    const LK = [24, -62];
    A.kisi(c, s, 'ANNE', lerp(520, 600, cik), lerp(1600, 1680, cik), lerp(0.62, 0.7, cik), { yuru: cik > 0 && cik < 1 ? s.t * 6 : null, bakis: [lerp(0, 0.6, gor), lerp(0, 0.6, gor)], don: 0.2 * gor,
      egim: 0.14 * egil, ifade: { kasKalk: gor, korku: 0.4 * gor }, kolL: 'onde', kolR: LK, sonEl: (q, eL, eR) => A.gazLambasi(q, eR[0], eR[1] + 226 * A.LSC, A.LSC * 0.9, s.t, 1) });
  }
  kar(c, s.t);
  A.karanlik(c, [[620, 1400, 900, 1]], 0.45);
  R.gecmis(c, 0.8, 'rgba(110,130,170,');
};

// 26 — Eşikte kundak (insert): kar yağar, rüzgâr; köşede aynı sırma hilal. "Hilal işlemeli / bir kundağa sarılıydı."
S[26] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1000, z: 1.0 }, { x: 520, y: 1000, z: 1.22 }, { ease: (x) => x, el: 0.3 });
  D.esikKundak(c, s);
  A.karanlik(c, [[520, 980, 900, 1]], 0.5);
  R.gecmis(c, 0.6, 'rgba(110,130,170,');
};

// 27 — Gülizar atılıp Zelal'in ellerine yapışır (vuruş). "Kızım yaşıyor... / senin evinde!"
S[27] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 2.96);
  O.kamera(c, s, { x: 580, y: 1400, z: 1.22 }, { x: 580, y: 1400, z: 1.3 + B.yumruk(s.u, V, 0.1) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 6 });
  gece(c, s);
  const at = cikis(kis((s.u - 0.1) / 0.5));
  R.gulizarOtur(c, s, { x: lerp(330, 420, at), minder: true, bakis: [0.7, 0], don: 0.3, egim: 0.08 * at, ifade: { korku: 0.6, kasKalk: 1, yas: 0.7 }, kolL: 'onde', kolR: at > 0.3 ? [82, 8] : 'onde' });
  R.zelalOtur(c, s, { x: 730, bakis: [-0.7, 0], ifade: { korku: s.u > V ? 1 : 0.6, kasKalk: 1 }, kolL: at > 0.3 ? [82, 8] : 'onde', kolR: 'onde' });
  D.mum(c, MX, MY + 20, MS, s.t);
  const [fx, fy] = D.mumAlev(MX, MY + 20, MS);
  A.karanlik(c, [[fx, fy - 60, 860 * A.titre(s.t), 1]], 0.92);
  if (s.u > V) B.siyah(c, 0.3 * Math.exp(-(s.u - V) * 6));
};

module.exports = S;

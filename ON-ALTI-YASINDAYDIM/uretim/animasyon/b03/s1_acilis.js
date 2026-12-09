// 16 YAŞINDAYDIM 3. Bölüm — Çekim 1–7: boş beşikten ağlama sesi; beşiği sallayan Gülizar; sabah tepsisiyle Hatice; kapı yine kilitlenir
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=03 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const D = require('./ortak3');
const R = require('./oda3');
const { kis, lerp, ioCubic, yumusak, cikis } = C;
const KO = R.KO;

const S = {};
const sallaKol = (t) => [lerp(22, 38, (Math.sin(t * 2.2) + 1) / 2), lerp(-10, 0, (Math.sin(t * 2.2) + 1) / 2)];
const gulizarSallar = (c, s, o = {}) => A.kisi(c, s, 'GULIZAR', 470, 1665, 0.72, { yon: 'arka', kolL: 'yan', kolR: sallaKol(s.t), egim: 0.07 + Math.sin(s.t * 2.2) * 0.015, ...o });
const gulizarArka = (c, s, o = {}) => A.kisi(c, s, 'GULIZAR', R.GX, R.GZ, R.GS, { yon: 'arka', kolL: 'yan', kolR: 'yan', egim: Math.sin(s.t * 0.9) * 0.012, ...o });

// 1 — Karanlıkta boş beşik (insert) kendi kendine sallanır; bir bebek ağlar. Vuruşla kamera çarpar.
// "Kilitli odada ilk gece, / boş beşikten bir bebek ağladı."
S[1] = (c, s) => {
  const BEB = A.efektAn(s, 'bebek_aglama', 0, 2.1), V = A.efektAn(s, 'korku_vurus', 0.03, 4.2);
  O.kamera(c, s, { x: 560, y: 1250, z: 1.0 }, { x: 560, y: 1300, z: 1.18 + B.yumruk(s.u, V, 0.1) }, { ease: (x) => x, el: 0.2, sars: B.darbe(s.u, V, 0.4) * 7 });
  const g = 0.45 + 0.55 * kis((s.u - BEB + 0.3) / 0.8);
  D.besikYakin(c, s, { aci: Math.sin(s.t * 2.4) * 0.1 * g });
  A.karanlik(c, [[860, 1150, 1150 * A.titre(s.t), 1]], 0.84);
  if (s.u > V) B.siyah(c, 0.25 * Math.exp(-(s.u - V) * 6));
};

// 2 — Gülizar (arkadan) beşiği sallar, fısıldar. "Ağlama kızım... / annen burada."
S[2] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1290, z: 1.22 }, { x: 560, y: 1300, z: 1.28 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { besikAci: R.besikAci(s.t, 1.3) });
  gulizarSallar(c, s);
  D.mum(c, 820, 1790, 0.9, s.t);
  const [fx, fy] = D.mumAlev(820, 1790, 0.9);
  A.karanlik(c, [[fx, fy, 760 * A.titre(s.t), 1], [470, 1300, 520, 0.45]], 0.93);
};

// 3 — Kapının dibinde Zelal kendine sarılmış izler; beşik gıcırdar. "Gülizar on yıldır / boş bir beşiği sallıyordu."
S[3] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1260, z: 1.0 }, { x: 640, y: 1270, z: 1.07 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { besikAci: R.besikAci(s.t, 1.3) });
  gulizarSallar(c, s);
  A.kisi(c, s, 'ZELAL_GECE', 880, 1700, 0.7, { bakis: [-0.8, 0.05], don: -0.3, ifade: { korku: 0.7, kasKalk: 0.6 }, kolL: 'saril', kolR: 'saril', nefes: true });
  D.mum(c, 720, 1790, 0.9, s.t);
  const [fx, fy] = D.mumAlev(720, 1790, 0.9);
  A.karanlik(c, [[fx, fy, 820 * A.titre(s.t), 1]], 0.93);
};

// 4 — Sabah: kilit açılır, kapı gıcırdar; eşikte tepsiyle Hatice. Zelal kapıya atılır. "Hatice Hanım, ne olur, / aç şu kapıyı!"
const sabahIsik = (c, ek = [], g = 0.66) => A.karanlik(c, [[440, 1350, 900, 1], [R.HX, 1250, 420, 0.7], ...ek], g);
S[4] = (c, s) => {
  O.kamera(c, s, { x: 690, y: 1260, z: 1.04 }, { x: 720, y: 1270, z: 1.1 }, { ease: yumusak, el: 0.4 });
  const ac = ioCubic(kis((s.u - 0.4) / 0.9));
  R.oda(c, s, { kapiAcik: ac, sabah: 1 });
  gulizarArka(c, s);
  if (ac > 0.03) {
    c.save(); c.beginPath(); c.rect(KO.kx + KO.kw * (1 - ac), -2000, 4000, 6000); c.clip();
    A.kisi(c, s, 'HATICE', R.HX, R.HZ, R.HS, { bakis: [-0.6, 0.15], don: -0.15, ifade: { kas: 0.8 }, kolL: 'onde', kolR: 'onde', sonEl: R.tepsiEl() });
    c.restore();
  }
  const at = cikis(kis((s.u - 1.0) / 0.6));
  A.kisi(c, s, 'ZELAL_GECE', lerp(600, 700, at), 1700, 0.7, { yuru: at > 0 && at < 1 ? s.t * 10 : null, bakis: [0.7, -0.05], don: 0.35, ifade: { korku: 0.6, kasKalk: 0.9, kas: -0.6 },
    kolL: 'onde', kolR: at > 0.3 ? 'isaret' : 'onde', egim: 0.03 * at });
  sabahIsik(c);
};

// 5 — Hatice eşikte dimdik; tepsi elinde. "Ağa izin vermeden / bu kapı açılmaz, gelin."
S[5] = (c, s) => {
  O.kamera(c, s, { x: 850, y: 1260, z: 1.28 }, { x: 860, y: 1250, z: 1.34 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  A.kisi(c, s, 'HATICE', R.HX, R.HZ, R.HS, { bakis: [-0.7, 0.2], don: -0.15, ifade: { kas: 0.95 }, kolL: 'onde', kolR: 'onde', sonEl: R.tepsiEl() });
  A.kisi(c, s, 'ZELAL_GECE', 680, 1700, 0.7, { bakis: [0.7, -0.1], don: 0.35, ifade: { korku: 0.4, kas: -0.8, yas: 0.4 }, kolL: 'onde', kolR: 'onde', nefes: true });
  sabahIsik(c);
};

// 6 — Hatice eğilip tepsiyi içeri bırakır; gözü köşedeki Gülizar'da, sesi yumuşar. "Yemeğini ye, kızım. / Üşütme."
S[6] = (c, s) => {
  O.kamera(c, s, { x: 690, y: 1270, z: 1.05 }, { x: 680, y: 1270, z: 1.1 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  gulizarArka(c, s);
  const B0 = 0.9, egil = s.u < B0 ? kis((s.u - 0.1) / (B0 - 0.1)) : 1 - kis((s.u - B0 - 0.1) / 0.5);
  const birakti = s.u >= B0;
  if (birakti) A.sini(c, 860, 1640, 0.42);
  A.kisi(c, s, 'HATICE', R.HX, R.HZ, R.HS, { bakis: [-0.85, 0.1], don: -0.25, egim: -0.16 * egil, ifade: { kas: 0.2, yas: 0.25 }, kolL: 'onde', kolR: 'onde', sonEl: birakti ? null : R.tepsiEl() });
  A.kisi(c, s, 'ZELAL_GECE', 660, 1700, 0.7, { bakis: [lerp(0.6, -0.6, kis((s.u - 1.5) / 0.6)), 0], don: 0.2, ifade: { kasKalk: 0.6 }, kolL: 'onde', kolR: 'onde' });
  sabahIsik(c);
};

// 7 — Kapı çarpar, dışarıda kilit döner; Zelal köşedeki kıza bakar. "Gülizar'a yine / 'kızım' dedi."
S[7] = (c, s) => {
  const CARP = A.efektAn(s, 'kapi_kapan', 0.03, 0.18), KK = A.efektAn(s, 'kilit_kapanir', 0.03, 0.93);
  O.kamera(c, s, { x: 650, y: 1270, z: 1.06 }, { x: 600, y: 1280, z: 1.14 }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, CARP, 0.35) * 7 + B.darbe(s.u, KK, 0.2) * 2 });
  const ac = s.u < CARP ? 0.35 * (1 - s.u / CARP) : 0;
  R.oda(c, s, { kapiAcik: ac, kapiSars: s.u > CARP ? s.u - CARP : 0, sabah: 1 });
  gulizarArka(c, s);
  A.sini(c, 860, 1640, 0.42);
  const don = ioCubic(kis((s.u - 1.0) / 0.7));
  A.kisi(c, s, 'ZELAL_GECE', 690, 1700, 0.7, { bakis: [lerp(0.6, -0.8, don), 0.05], don: lerp(0.3, -0.3, don), ifade: { kasKalk: 0.8, korku: 0.3 }, kolL: 'onde', kolR: 'onde', nefes: true });
  sabahIsik(c);
};

module.exports = S;

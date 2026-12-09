// 16 YAŞINDAYDIM 4. Bölüm — Çekim 33–42: Zelal tokayı kapar; "Bu gece sıra Gülizar'da"; Gülizar götürülür; hava deliğinden donmuş dere; fener söner; çığlık
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=04 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const D = require('../b03/ortak3');
const R = require('../b03/oda3');
const E = require('./ortak4');
const { kis, lerp, ioCubic, yumusak, cikis } = C;
const KO = R.KO;

const S = {};
const KIZIL = '255,130,80', AY = '170,190,255';
const isik = (c, ek = [], g = 0.72) => { A.karanlik(c, [[480, 1350, 900, 1], [R.HX, 1250, 380, 0.7], ...ek], g); C.isik(c, 400, 1300, 900, '#ff7040', 0.14, 'screen'); };
const tespihSag = (s) => (q, eL, eR) => O.tespih(q, eR[0], eR[1] + 4, 120, 0.15 + Math.sin(s.t * 2) * 0.1, s.t, '#3a2a22');
const husnu = (c, s, x, o = {}) => A.kisi(c, s, 'HUSNU', x, 1700, 0.72, { bakis: [-0.7, 0.05], don: -0.3, ifade: { kas: 0.5, gulus: 0.3 }, kolL: 'yan', kolR: [10, -70], sonEl: tespihSag(s), ...o });
const oda = (c, s, o = {}) => R.oda(c, s, { kapiAcik: 1, sabah: 1.1, renk: KIZIL, ...o });

// 33 — Zelal tokayı kapıp bağırır. "Ona bir şey yaparsan / bu konağı yakarım!"
S[33] = (c, s) => {
  O.kamera(c, s, { x: 700, y: 1290, z: 1.14 }, { x: 700, y: 1290, z: 1.2 }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, 0.3, 0.3) * 3 });
  oda(c, s);
  husnu(c, s, 840, { ifade: { kas: 0.3, gulus: 0.4 } });
  A.kisi(c, s, 'ZELAL_GECE', 620, 1700, 0.7, { bakis: [0.8, -0.1], don: 0.35, egim: 0.05, ifade: { kas: 1, yas: 0.7 }, kolL: 'yan', kolR: 'tut', sonEl: E.elToka, nefes: true });
  isik(c);
};

// 34 — Hüsnü güler; gözü köşedeki Gülizar'a kayar. "Sen değil, gelin. / Bu gece sıra Gülizar'da."
S[34] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1300, z: 1.04 }, { x: 600, y: 1300, z: 1.1 }, { ease: yumusak, el: 0.4 });
  oda(c, s);
  R.gulizarOtur(c, s, { bakis: [0.8, -0.1], ifade: { korku: 0.4, kasKalk: 0.6 }, kolL: 'onde', kolR: 'onde' });
  const bak = kis((s.u - 1.0) / 0.5);
  husnu(c, s, 840, { bakis: [-0.8, lerp(0.05, 0.25, bak)], ifade: { kas: 0.4 * bak, gulus: 0.7 - 0.4 * bak } });
  A.kisi(c, s, 'ZELAL_GECE', 620, 1700, 0.7, { bakis: [lerp(0.8, -0.7, bak), 0], don: 0.2, ifade: { korku: 0.6 * bak, kas: 0.8 * (1 - bak) }, kolL: 'yan', kolR: 'saril', sonEl: E.elToka });
  isik(c);
};

// 35 — Hüsnü Gülizar'a yürür, elini uzatır (vuruş). "Kalk. / Dereye gidiyoruz."
S[35] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 2.26);
  O.kamera(c, s, { x: 560, y: 1300, z: 1.08 }, { x: 540, y: 1300, z: 1.14 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 5 });
  oda(c, s);
  R.gulizarOtur(c, s, { bakis: [0.7, -0.4], ifade: { korku: 0.7, kasKalk: 0.8 }, kolL: 'onde', kolR: 'onde' });
  const g = cikis(kis(s.u / 1.0));
  husnu(c, s, lerp(800, 560, g), { yuru: g > 0 && g < 1 ? s.t * 7 : null, bakis: [-0.8, 0.3], ifade: { kas: 0.8 }, kolL: g > 0.8 ? 'isaret' : 'yan' });
  A.kisi(c, s, 'ZELAL_GECE', 880, 1700, 0.7, { bakis: [-0.8, 0], don: -0.3, ifade: { korku: 1, kasKalk: 1 }, kolL: 'saril', kolR: 'saril', sonEl: E.elToka, nefes: true });
  isik(c);
};

// 36 — Gülizar direnmeden kalkar, Zelal'e döner; fısıltı. "Kızıma söyle... / annesi onu hiç unutmadı."
S[36] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1290, z: 1.08 }, { x: 620, y: 1290, z: 1.14 }, { ease: yumusak, el: 0.4 });
  oda(c, s);
  A.kisi(c, s, 'GULIZAR', 420, 1690, 0.72, { bakis: [0.8, 0], don: 0.3, ifade: { yas: 0.6, gulus: 0.25 }, kolL: 'yan', kolR: 'yan', nefes: true });
  husnu(c, s, 620, { bakis: [-0.7, 0.05], ifade: { kas: 0.7 }, kolL: [58, -16] });
  A.kisi(c, s, 'ZELAL_GECE', 880, 1700, 0.7, { bakis: [-0.8, 0], don: -0.3, ifade: { yas: 1, kas: -0.8 }, kolL: 'saril', kolR: 'saril', sonEl: E.elToka, nefes: true });
  isik(c);
};

// 37 — Hüsnü Gülizar'ı kapıya çeker; Zelal arkalarından atılır. "Bırak onu! / Gülizar!"
S[37] = (c, s) => {
  O.kamera(c, s, { x: 660, y: 1290, z: 1.04 }, { x: 680, y: 1290, z: 1.08 }, { ease: yumusak, el: 0.4 });
  oda(c, s);
  const g = ioCubic(kis(s.u / 2.2));
  husnu(c, s, lerp(800, 880, g), { yuru: s.t * 6, bakis: [-0.6, 0.1], ifade: { kas: 0.9 }, kolL: [58, -16] });
  A.kisi(c, s, 'GULIZAR', lerp(620, 700, g), 1700, 0.72, { yuru: s.t * 5, bakis: [-0.7, 0], don: 0.3, ifade: { yas: 0.8 }, kolL: 'yan', kolR: [58, -16] });
  const a = cikis(kis(s.u / 0.5));
  A.kisi(c, s, 'ZELAL_GECE', lerp(320, 460, a), 1710, 0.7, { yuru: a < 1 ? s.t * 12 : null, bakis: [0.8, 0], don: 0.35, egim: 0.06, ifade: { kas: 0.5, yas: 1 }, kolL: 'yan', kolR: [62, -14], nefes: true });
  isik(c);
};

// 38 — Kapı çarpar, kilit iki kez döner; Zelal kapıya yapışır (arkadan). "Kapı kapandı. / Kilit iki kez döndü."
S[38] = (c, s) => {
  const CARP = A.efektAn(s, 'kapi_kapan', 0.03, 0.18);
  const kk = (s.efektler || []).filter((e) => e.ad === 'kilit_kapanir').map((e) => e.u + 0.03);
  const sars = B.darbe(s.u, CARP, 0.35) * 7 + kk.reduce((t, k) => t + B.darbe(s.u, k, 0.2) * 3, 0);
  O.kamera(c, s, { x: 720, y: 1290, z: 1.1 }, { x: 700, y: 1300, z: 1.06 }, { ease: yumusak, el: 0.4, sars });
  const ac = s.u < CARP ? 0.3 * (1 - s.u / CARP) : 0;
  oda(c, s, { kapiAcik: ac, kapiSars: s.u > CARP ? s.u - CARP : 0, sabah: lerp(1.1, 0.3, kis(s.u / 4)) });
  const a = cikis(kis(s.u / 0.4));
  A.kisi(c, s, 'ZELAL_GECE', lerp(820, 930, a), 1660, 0.68, { yon: 'arka', egim: 0.05, kolL: 'kapi', kolR: 'kapi', nefes: true });
  A.karanlik(c, [[480, 1350, 900, 1]], lerp(0.72, 0.86, kis(s.u / 4)));
};

// 39 — Gece: Zelal hava deliğinin altında, kollarını uzatıp yukarı tırmanmaya çalışır; ay ışığı. "Hava deliğinden / dereyi gördüm."
S[39] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1100, z: 1.0 }, { x: 660, y: 1000, z: 1.06 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { sabah: 0.8, renk: AY, besikX: 700 });
  A.kisi(c, s, 'ZELAL_GECE', 700, 1640, 0.68, { yon: 'arka', kolL: 'uzan', kolR: 'uzan', egim: -0.02 });
  A.karanlik(c, [[600, 900, 800, 0.8]], 0.86);
};

// 40 — Hava deliğinden (insert): karlı yamaç, donmuş dere; iki fener aşağı iner. "Hüsnü onu donmuş / dereye götürüyordu."
S[40] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 910, z: 1.0 }, { x: 540, y: 920, z: 1.1 }, { ease: (x) => x, el: 0.2 });
  E.delikVadi(c, s, { p: 0.5 * s.u / s.d, fenerA: 1, fenerB: 1 });
};

// 41 — Fenerlerden biri söner (vuruş). "Şirin'i de / böyle götürmüştü."
S[41] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 2.68);
  O.kamera(c, s, { x: 540, y: 920, z: 1.1 }, { x: 520, y: 1000, z: 1.24 + B.yumruk(s.u, V, 0.1) }, { ease: (x) => x, el: 0.2, sars: B.darbe(s.u, V, 0.4) * 5 });
  E.delikVadi(c, s, { p: lerp(0.5, 0.95, s.u / s.d), fenerA: 1, fenerB: s.u < V ? A.titre(s.t * 3) : 0 });
};

// 42 — Zelal hava deliğinde donakalır; buz çatlar: siyah. Uzaktan çığlık. "Sonra dereden / bir çığlık yükseldi."
S[42] = (c, s) => {
  const BUZ = A.efektAn(s, 'buz_catlama', 0.15, 4.1);
  if (s.u >= BUZ) { B.siyah(c, 1); return; }
  if (s.u < 2.0) {
    O.kamera(c, s, { x: 540, y: 1000, z: 1.24 }, { x: 520, y: 1060, z: 1.36 }, { ease: (x) => x, el: 0.2, son: 2.0 });
    E.delikVadi(c, s, { p: 1, fenerA: A.titre(s.t * 2), fenerB: 0, kisiler: s.u < 1.0 });
    return;
  }
  O.kamera(c, s, { x: 660, y: 1050, z: 1.04 }, { x: 680, y: 1080, z: 1.12 }, { ease: (x) => x, el: 0.3, bas: 2.0 });
  R.oda(c, s, { sabah: 0.8, renk: AY, besikX: 700 });
  A.kisi(c, s, 'ZELAL_GECE', 700, 1640, 0.68, { yon: 'arka', kolL: 'kapi', kolR: 'kapi', egim: 0.02, nefes: true });
  A.karanlik(c, [[600, 900, 760, 0.8]], 0.9);
};

module.exports = S;

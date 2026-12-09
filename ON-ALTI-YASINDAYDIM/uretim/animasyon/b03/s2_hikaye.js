// 16 YAŞINDAYDIM 3. Bölüm — Çekim 8–14: Gülizar ilk kez yüzünü döner; hikâyesi; kundaktaki hilal; Hatice bebeği alır (geçmiş); duvardaki günler
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=03 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const Y = require('../b01/yardim');
const B = require('../b02/ortak2');
const D = require('./ortak3');
const R = require('./oda3');
const { kis, lerp, ioCubic, yumusak, cikis } = C;
const KO = R.KO;

const S = {};
const sabahIsik = (c, ek = [], g = 0.64) => A.karanlik(c, [[440, 1350, 900, 1], ...ek], g);

// 8 — Gülizar yavaşça döner (vuruş): ilk kez yüzü görünür; solgun, gözleri dolu. "O gün Gülizar ilk kez / yüzünü bana döndü."
S[8] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 1.63);
  O.kamera(c, s, { x: 500, y: 1260, z: 1.18 }, { x: 470, y: 1250, z: 1.26 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 5 });
  R.oda(c, s, { sabah: 1 });
  const on = s.u >= V;
  A.kisi(c, s, 'GULIZAR', R.GX, R.GZ, R.GS, on
    ? { bakis: [0.6, 0.05], don: 0.2, ifade: { yas: 0.5, kasKalk: 0.2 }, kolL: 'yan', kolR: 'yan', nefes: true }
    : { yon: 'arka', kolL: 'yan', kolR: 'yan', egim: 0.02 * kis((s.u - 0.6) / 0.9) });
  A.kisi(c, s, 'ZELAL_GECE', 760, 1700, 0.7, { bakis: [-0.8, 0], don: -0.3, ifade: { korku: on ? 0.8 : 0.4, kasKalk: on ? 1 : 0.5 }, kolL: on ? 'saril' : 'onde', kolR: on ? 'saril' : 'onde', nefes: true });
  sabahIsik(c, [[R.GX, 1250, 380, 0.6]]);
  if (s.u > V - 0.08 && s.u < V) B.siyah(c, 0.9);
};

// 9 — İkisi yerde, minderlerde; arada tepsi. "Ben de on altı yaşında / bu eve gelin geldim."
S[9] = (c, s) => {
  O.kamera(c, s, { x: 580, y: 1300, z: 1.02 }, { x: 570, y: 1310, z: 1.08 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { sabah: 1 });
  R.gulizarOtur(c, s, { ifade: { yas: 0.3 }, egim: 0.02 });
  A.sini(c, 560, 1800, 0.6);
  R.zelalOtur(c, s, { ifade: { kasKalk: 0.5, korku: 0.2 } });
  sabahIsik(c);
};

// 10 — Gülizar kollarını bir bebek tutar gibi kavuşturur, hafifçe sallanır; yüzünde hüzünlü bir gülümseme. "Bir yıl sonra / bir kızım oldu."
S[10] = (c, s) => {
  O.kamera(c, s, { x: 430, y: 1400, z: 1.36 }, { x: 430, y: 1410, z: 1.44 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { sabah: 1 });
  R.gulizarOtur(c, s, { bakis: [0.1, 0.5], don: 0.1, ifade: { gulus: 0.35, yas: 0.5 }, kolL: 'saril', kolR: 'saril', egim: Math.sin(s.t * 2) * 0.03 });
  sabahIsik(c, [[330, 1400, 420, 0.6]]);
};

// 11 — Kundak (insert): solmuş örtü, köşesinde sırmayla işlenmiş hilal. "Kundağına kendi elimle / bir hilal işledim."
S[11] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1000, z: 1.0 }, { x: 590, y: 1040, z: 1.18 }, { ease: (x) => x, el: 0.3 });
  D.kundakYakin(c, s);
  A.karanlik(c, [[600, 1040, 800, 1]], 0.72);
};

// ---- geçmiş: on yıl önce, aynı oda ----
const HAT_GEL = (u) => ioCubic(kis((u - 0.2) / 1.6));
// 12 — Genç Gülizar kucağında kundakla; Hatice gelir, bebeği kucağından alır. "Hatice onu kucağımdan aldı. / 'Öldü' dediler."
S[12] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1270, z: 1.06 }, { x: 590, y: 1280, z: 1.12 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, besikX: 230 });
  const AL = 2.2, al = s.u >= AL;
  const g = HAT_GEL(s.u), hx = lerp(R.HX, 660, g), hzy = lerp(1600, 1700, g), hsc = lerp(0.6, 0.72, g);
  const M = [560, 1360];
  const gT = Y.kolIK('kadin', 1, Y.yerel('GULIZAR', 420, 1700, 0.72, M[0], M[1]));
  const hT = Y.kolIK('yasli', -1, Y.yerel('HATICE', 660, 1700, 0.72, M[0] + 6, M[1]));
  const uz = ioCubic(kis((s.u - 1.5) / 0.6)), geri = ioCubic(kis((s.u - AL - 0.1) / 0.6));
  const KP = require('../karakter').KOL;
  const lp = (a, b, f) => { const P = Array.isArray(a) ? a : KP[a], Q = Array.isArray(b) ? b : KP[b]; return [lerp(P[0], Q[0], f), lerp(P[1], Q[1], f)]; };
  A.kisi(c, s, 'GULIZAR', 420, 1700, 0.72, { bakis: [0.5, 0.2], don: 0.2, ifade: { korku: al ? 0.9 : 0.4, yas: al ? 0.8 : 0.3, kasKalk: 0.6 },
    kolL: 'onde', kolR: al ? lp(gT, 'isaret', geri) : lp('onde', gT, uz), sonEl: al ? null : R.elKundak });
  A.kisi(c, s, 'HATICE', hx, hzy, hsc, { yuru: g > 0 && g < 1 ? s.t * 6 : null, bakis: [-0.5, 0.2], don: -0.2, ifade: { kas: 0.9 },
    kolL: al ? 'onde' : lp('yan', hT, uz), kolR: 'onde', sonEl: al ? R.elKundak : null });
  A.karanlik(c, [[540, 1300, 1000, 1]], 0.6);
  R.gecmis(c);
};

// 13 — Hatice kundakla kapıdan çıkar, kapı kapanır; Gülizar kapıya uzanır. Vuruş. "Ama ben onun ağladığını duydum. / Kapıdan uzaklaşırken."
S[13] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 4.4);
  O.kamera(c, s, { x: 640, y: 1270, z: 1.06 }, { x: 680, y: 1270, z: 1.14 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 5 });
  const KAP0 = 2.6, ac = 1 - ioCubic(kis((s.u - KAP0) / 0.7));
  R.oda(c, s, { kapiAcik: ac, besikX: 230, kapiSars: s.u > KAP0 + 0.7 ? s.u - KAP0 - 0.7 : 0 });
  const g = ioCubic(kis(s.u / 2.2));
  if (ac > 0.02) {
    c.save(); if (g > 0.85) { c.beginPath(); c.rect(KO.kx + KO.kw * (1 - ac), -2000, 4000, 6000); c.clip(); }
    const ic = g > 0.85;
    A.kisi(c, s, 'HATICE', lerp(660, R.HX, g), lerp(1700, 1600, g), lerp(0.72, 0.6, g), ic
      ? { yon: 'arka', kolL: 'onde', kolR: 'onde', yuru: s.u < KAP0 ? s.t * 6 : null }
      : { yuru: s.t * 6, bakis: [0.7, 0], don: 0.4, ifade: { kas: 0.9 }, kolL: 'onde', kolR: 'onde', sonEl: R.elKundak });
    c.restore();
  }
  const ko = cikis(kis((s.u - 0.3) / 1.4));
  A.kisi(c, s, 'GULIZAR', lerp(420, 560, ko), 1700, 0.72, { yuru: ko > 0 && ko < 1 ? s.t * 8 : null, bakis: [0.8, 0], don: 0.35, ifade: { korku: 1, yas: 1, kasKalk: 1 },
    kolL: 'onde', kolR: 'isaret', egim: 0.05 * ko });
  A.karanlik(c, [[600, 1300, 1000, 1]], 0.6 + (s.u > V ? 0.12 : 0));
  R.gecmis(c);
  if (s.u > V) B.siyah(c, 0.35 * Math.exp(-(s.u - V) * 5));
};

// 14 — Bugün: Zelal duvardaki çiziklere dokunur; Gülizar minderinden onu izler. "O günden beri Gülizar / günleri duvara çiziyordu."
S[14] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1260, z: 1.0 }, { x: 630, y: 1240, z: 1.08 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { sabah: 1 });
  R.gulizarOtur(c, s, { x: 350, bakis: [0.7, -0.2], ifade: { yas: 0.3 } });
  const el = (Math.sin(s.t * 1.2) + 1) / 2;
  A.kisi(c, s, 'ZELAL_GECE', 740, 1640, 0.66, { yon: 'arka', kolL: 'yan', kolR: [lerp(92, 106, el), -30], egim: 0.02 });
  sabahIsik(c, [[740, 1100, 500, 0.7]]);
};

module.exports = S;

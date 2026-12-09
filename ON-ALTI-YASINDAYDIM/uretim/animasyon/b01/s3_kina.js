// 16 YAŞINDAYDIM 1. Bölüm — Çekim 20–28: kına gecesi (Fadime Ana'nın fısıltısı) ve düğün (halay, çanta, giden araba)
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=01 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('./ortak1');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
// ---- kına odası yerleşimi ----
const ZK = { x: 560, ot: 1490, zy: 1650, sc: 0.8 };
const FD = { x: 320, ot: 1530, zy: 1650, sc: 0.78 };
const zelalKina = (c, s, o = {}) => { A.minder(c, ZK.x, ZK.ot + 40, 300); return A.oturan(c, s, 'ZELAL_KINA', ZK.x, ZK.ot, ZK.zy, ZK.sc, { bakis: [0, 0.5], ifade: { kas: -0.7, yas: 0.6 }, kolL: 'onde', kolR: 'onde', ...o }); };
const fadime = (c, s, o = {}) => { A.minder(c, FD.x, FD.ot + 40, 260); return A.oturan(c, s, 'FADIME', FD.x, FD.ot, FD.zy, FD.sc, { bakis: [0.6, 0], don: 0.3, ifade: { kas: 0.3 }, kolL: 'onde', kolR: 'onde', ...o }); };
const tasi = (c, s) => A.kinaTasi(c, ZK.x, 1745, 0.9, s.t);
const tasIsik = (s) => [[ZK.x, 1680, 560 * A.titre(s.t, 1.2), 1]];
// mumlu kadınlar (ayakta)
const mumluKadin = (c, s, ad, x, seed, o = {}) => { A.kisi(c, s, ad, x, 1640, 0.74, { bakis: [x < 540 ? 0.5 : -0.5, 0.3], don: x < 540 ? 0.2 : -0.2, ifade: { kas: -0.3 }, kolR: [-10, -70], sonEl: A.elMum(s.t, seed), ...o });
  const [ex, ey] = A.elDunya(ad, x, 1640, 0.74, [-10, -70], 1, s.t); return [ex, ey - 50, 420, 0.9]; };

// 20 — Siyahtan: mum ışığında kına gecesi; al örtülü Zelal, önünde kına tası. "Kınamı gözyaşımla / yaktılar."
S[20] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1300, z: 1.0 }, { x: 540, y: 1330, z: 1.05 }, { ease: yumusak, el: 0.35 });
  A.kinaOdasi(c, s);
  const L = [...tasIsik(s)];
  L.push(mumluKadin(c, s, 'KOYLU_K1', 165, 1));
  fadime(c, s, { bakis: [0.5, 0.2] });
  zelalKina(c, s);
  L.push(mumluKadin(c, s, 'KOYLU_K2', 900, 2));
  tasi(c, s);
  A.kinaIsik(c, L);
};

// 21 — Fadime Ana Zelal'e eğilir. FADİME (fısıltı): "Hüsnü'nün ilk gelini / dereye düştü derler."
S[21] = (c, s) => {
  O.kamera(c, s, { x: 420, y: 1380, z: 1.32 }, { x: 420, y: 1390, z: 1.4 }, { ease: yumusak, el: 0.3 });
  A.kinaOdasi(c, s);
  fadime(c, s, { egim: 0.12 * yumusak(kis(s.u / 0.5)), bakis: [0.8, 0], don: 0.4, ifade: { kas: 0.4, kasKalk: 0.2 } });
  zelalKina(c, s, { bakis: [-0.3, 0.4] });
  tasi(c, s);
  A.kinaIsik(c, [...tasIsik(s), [FD.x + 60, 1300, 420, 0.55]]);
};

// 22 — Zelal döner. "İlk gelini mi?"
S[22] = (c, s) => {
  O.kamera(c, s, { x: 460, y: 1380, z: 1.36 }, { x: 470, y: 1380, z: 1.42 }, { ease: yumusak, el: 0.3 });
  A.kinaOdasi(c, s);
  fadime(c, s, { egim: 0.12, bakis: [0.8, 0], don: 0.4, ifade: { kas: 0.4 } });
  zelalKina(c, s, { bakis: [-0.9, 0], don: -0.5 * ioCubic(kis(s.u / 0.3)), ifade: { korku: 0.6, kasKalk: 0.6 } });
  tasi(c, s);
  A.kinaIsik(c, [...tasIsik(s), [FD.x + 60, 1300, 420, 0.55]]);
};

// 23 — Fadime Ana, alttan mum ışığı. FADİME (fısıltı): "Cesedi hiç / bulunmadı."
S[23] = (c, s) => {
  O.kamera(c, s, { x: 420, y: 1400, z: 1.42 }, { x: 410, y: 1410, z: 1.5 }, { ease: yumusak, el: 0.25, sars: s.u > 1.4 && s.u < 1.7 ? 3 : 0 });
  A.kinaOdasi(c, s);
  fadime(c, s, { egim: 0.12, bakis: [0.9, -0.1], don: 0.45, ifade: { kas: 0.7 } });
  zelalKina(c, s, { bakis: [-0.9, 0], don: -0.5, ifade: { korku: 0.8, kas: -0.5 } });
  tasi(c, s);
  const sonuk = s.u > 1.4 ? 0.55 + 0.45 * kis((s.u - 1.6) / 0.6) : 1;
  A.kinaIsik(c, [[ZK.x, 1700, 700 * sonuk, 1], [FD.x + 40, 1400, 380 * sonuk, 0.8]]);
};

// 24 — Anne araya girer. "Fadime Ana, sus! / Duyan olur."
S[24] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1350, z: 1.14 }, { x: 550, y: 1350, z: 1.18 }, { ease: yumusak, el: 0.35 });
  A.kinaOdasi(c, s);
  fadime(c, s, { bakis: [0.9, -0.3], don: 0.4, ifade: { kas: 0.2, korku: 0.2 } });
  zelalKina(c, s, { bakis: [0.6, -0.2], don: 0.2, ifade: { korku: 0.5, yas: 0.6 } });
  const p = cikis(kis(s.u / 0.5));
  A.kisi(c, s, 'ANNE', lerp(880, 855, p), 1660, 0.8, { yuru: p < 1 ? s.t * 12 : null, bakis: [-0.7, 0.2], don: -0.3, ifade: { kas: 0.6, kizgin: 0.3, korku: 0.3 }, kolL: [40, -70], kolR: 'yan' });
  tasi(c, s);
  A.kinaIsik(c, [...tasIsik(s), [860, 1250, 520, 0.7], [FD.x + 60, 1300, 420, 0.55]]);
};

// ---- düğün avlusu ----
const HALAY = [['KOYLU_K1', 0], ['KADIN', 1], ['MUHTAR', 2], ['KOYLU_K2', 3]];
function halay(c, s, dur = false) {
  const t = dur ? 0 : s.t, kay = dur ? 0 : Math.sin(t * 2.4) * 30;
  for (const [ad, i] of HALAY) {
    const x = 310 + i * 105 + kay * 0.6, adim = Math.sin(t * 4.8 + i * 0.5);
    A.kisi(c, s, ad, x, 1430 - Math.max(0, adim) * 6, 0.46, { bakis: [0, 0], ifade: { gulus: dur ? 0 : 0.6 }, kolL: [14, 6], kolR: [14, 6], yuru: dur ? null : t * 4.8 + i * 0.5, egim: dur ? 0 : adim * 0.05 });
  }
  // davulcu (solda)
  const vur = dur ? 0 : Math.max(0, Math.sin(t * 9.6));
  A.kisi(c, s, 'SOFOR', 190, 1440, 0.5, { ifade: { gulus: dur ? 0 : 0.4 }, kolL: [lerp(30, 70, vur), -80], kolR: 'onde', onEl: (q, eL, eR) => A.davul(q, eL, eR, t) });
}
const husnuDugun = (c, s, x, o = {}) => A.kisi(c, s, 'HUSNU', x, 1770, 0.86, { bakis: [0.5, 0], don: 0.2, ifade: { kas: 0.3 }, kolL: 'bel', kolR: [10, -70], sonEl: (q, eL, eR) => O.tespih(q, eR[0], eR[1] + 4, 130, 0.15 + Math.sin(s.t * 2) * 0.1, s.t), ...o });
const zelalGelin = (c, s, x, o = {}) => A.kisi(c, s, 'ZELAL_GELIN', x, 1760, 0.82, { bakis: [0, 0.4], ifade: { kas: -0.7, yas: 0.4 }, kolL: 'onde', kolR: 'onde', nefes: true, ...o });

// 25 — Düğün avlusu: davul zurna, halay; Zelal al duvakla kıpırdamadan durur. "Düğünümde herkes oynadı. / Ben hariç."
S[25] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1260, z: 1.0 }, { x: 570, y: 1300, z: 1.08 }, { ease: yumusak, el: 0.4 });
  A.dugunAvlu(c, s);
  halay(c, s);
  husnuDugun(c, s, 720, { ifade: { gulus: 0.3 } });
  zelalGelin(c, s, 905);
};

// 26 — Berfin okul çantasıyla koşar. "Abla, çantanı / unuttun!"
S[26] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1280, z: 1.04 }, { x: 540, y: 1290, z: 1.08 }, { ease: yumusak, el: 0.45 });
  A.dugunAvlu(c, s);
  halay(c, s);
  husnuDugun(c, s, 720, { bakis: [-0.6, 0], don: -0.2 });
  zelalGelin(c, s, 905, { bakis: [-0.6, 0], don: -0.2, ifade: { kas: -0.5, kasKalk: 0.5, yas: 0.3 } });
  const p = cikis(kis(s.u / 1.4));
  A.kisi(c, s, 'BERFIN', lerp(150, 480, p), 1780, 0.86, { yuru: p < 0.98 ? s.t * 16 : null, don: 0.4, bakis: [0.8, -0.2], ifade: { kasKalk: 0.6, gulus: 0.2 }, kolL: 'onde', kolR: 'onde', onEl: (q, eL, eR) => A.canta(q, (eL[0] + eR[0]) / 2, eL[1] - 20, 0.9) });
};

// 27 — Hüsnü çantayı alıp yere atar; davul susar. "Gittiği yerde çanta / lazım değil."
S[27] = (c, s) => {
  O.kamera(c, s, { x: 570, y: 1330, z: 1.08 }, { x: 570, y: 1340, z: 1.12 }, { ease: yumusak, el: 0.4 });
  A.dugunAvlu(c, s);
  halay(c, s, s.u > 0.5);
  const at = kis((s.u - 0.15) / 0.3);
  husnuDugun(c, s, 720, { bakis: [-0.8, 0.2], don: -0.35, ifade: { kas: 0.8, kizgin: 0.5 }, kolL: [lerp(40, 110, at) - (at >= 1 ? 80 : 0), lerp(-60, -10, at)], sonEl: null });
  zelalGelin(c, s, 905, { bakis: [-0.8, 0.3], don: -0.3, ifade: { korku: 0.5, yas: 0.5 } });
  const elde = s.u < 0.3;
  A.kisi(c, s, 'BERFIN', 480, 1780, 0.86, { don: 0.35, bakis: [0.8, -0.3], ifade: { korku: elde ? 0.2 : 0.8, kas: elde ? 0 : -0.6 }, kolL: elde ? 'onde' : [-14, -150], kolR: elde ? 'onde' : [-14, -150], onEl: elde ? (q, eL, eR) => A.canta(q, (eL[0] + eR[0]) / 2, eL[1] - 20, 0.9) : null });
  if (!elde) { // uçan / yere düşen çanta (dünya)
    const f = kis((s.u - 0.3) / 0.23);
    A.canta(c, lerp(500, 580, f), lerp(1500, 1790, giris(f)), 0.78, lerp(0, 1.4, f));
  }
};

// 28 — Berfin çantayı göğsüne bastırır; araba uzaklaşır. "Kardeşim çantamı / göğsüne bastırdı."
S[28] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1300, z: 1.04 }, { x: 520, y: 1300, z: 1.1 }, { ease: yumusak, el: 0.4 });
  A.dugunAvlu(c, s);
  const p = giris(kis((s.u - 0.2) / 3.0));
  A.siyahAraba(c, lerp(640, 1500, p), 1560, 0.62, { t: s.t, hareket: true, tekerAci: s.u * 12, icinde: true });
  A.kisi(c, s, 'BERFIN', 380, 1790, 0.9, { don: 0.3, bakis: [0.8, -0.2], ifade: { kas: -0.9, yas: 0.9 }, kolL: 'saril', kolR: 'saril', onEl: (q, eL, eR) => A.canta(q, (eL[0] + eR[0]) / 2, (eL[1] + eR[1]) / 2 + 10, 0.85) });
};

module.exports = S;

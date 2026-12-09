// ANNEM ARIYOR 1. Bölüm — Çekim 6–10: "BİR GÜN ÖNCE" — mezarlık. Taze toprak, babası ağlamaz, Ege'nin sorusu.
// Kadraj kuralı: her karakter baştan ayağa kadrajda.
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const Y = require('./yardim');
const A = require('./ortak1');
const E = require('./ev');
const { kis, lerp, ioCubic, yumusak, cikis, sekil, elips } = C;

const S = {};
const D = 'DEFNE_YAS', B = 'BABA_TAKIM', G = 'EGE_YAS', T = 'TEYZE';
const hicki = (t, h = 1) => Math.max(0, Math.sin(t * 7 * h)) * Math.max(0, Math.sin(t * 2.3 * h + 1)); // hıçkırık

// 6 — Flaş → "BİR GÜN ÖNCE": bulutlu gök, servili mezarlık, siyahlar içinde aile. "Annem kaza geçirdi, dediler. Arabası dereye uçmuş."
S[6] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1250, z: 0.96 }, { x: 560, y: 1285, z: 1.02 }, { ease: (x) => x, el: 0.4 });
  E.mezarlik(c, s, { karga: true, mezar: false });
  const ar = { bakis: [-0.3, 0.6], ifade: { kas: -0.5 } };
  A.kisi(c, s, 'MISAFIR_C', 640, 1455, 0.42, { ...ar, kolL: 'onde', kolR: 'onde' });
  A.kisi(c, s, 'MISAFIR_A', 770, 1450, 0.42, ar);
  A.kisi(c, s, 'MISAFIR_B', 890, 1445, 0.42, { ...ar, kolL: 'onde', kolR: 'onde' });
  A.kisi(c, s, B, 470, 1610, 0.55, { bakis: [-0.4, 0.4], ifade: { kas: 0.3 }, kolL: 'onde', kolR: 'onde' });
  A.kisi(c, s, D, 610, 1620, 0.55, { bakis: [-0.6, 0.6], egim: 0.03 * hicki(s.t), ifade: { kas: -0.8, yas: 0.8 }, kolL: 'saril', kolR: 'saril' });
  A.kisi(c, s, G, 720, 1630, 0.55, { bakis: [-0.6, 0.5], ifade: { kas: -0.5 } });
  A.kisi(c, s, T, 850, 1615, 0.55, { bakis: [-0.7, 0.5], ifade: { kas: -0.7, yas: 0.5 }, kolL: 'onde', kolR: 'onde' });
  E.tazeMezar(c, 290, 1660, 0.6);
  E.soguk(c, 0.28);
  E.ustYazi(c, 'BİR GÜN ÖNCE', kis((s.u - 0.35) / 0.4) * (1 - kis((s.u - (s.d - 0.6)) / 0.4)));
};

// 7 — Taze toprak, karanfiller, mezar tahtası "SEVİM YILDIZ" (insert). "Telefonu hiç bulunamadı."
S[7] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 760, z: 1.0 }, { x: 540, y: 860, z: 1.1 }, { ease: yumusak, el: 0.4 });
  E.mezarYakin(c, s);
  E.soguk(c, 0.25);
};

// 8 — Babam taş gibi durur; Defne ağlar. "Babam bir kez bile ağlamadı."
S[8] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1250, z: 1.0 }, { x: 560, y: 1262, z: 1.06 }, { ease: (x) => x, el: 0.5 });
  E.mezarlik(c, s, { mezar: false });
  A.kisi(c, s, B, 380, 1720, 0.78, { bakis: [0.05, 0.15], ifade: { kas: 0.5 }, kolL: 'onde', kolR: 'onde', nefes: false });
  const h = hicki(s.t);
  A.kisi(c, s, D, 690, 1730, 0.78, { bakis: [-0.7, 0.2], don: -0.2, egim: 0.02 + 0.03 * h, ifade: { kas: -0.9, yas: 1, korku: 0.1 }, agiz: 0.15 * h, kolL: 'saril', kolR: 'saril' });
  E.soguk(c, 0.28);
};

// 9 — Ege, Defne'nin kolunu çeker: "Abla, annem neden toprağın altında uyuyor?"
S[9] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1300, z: 1.05 }, { x: 540, y: 1300, z: 1.12 }, { ease: (x) => x, el: 0.5 });
  E.mezarlik(c, s, { mezar: false });
  const dx = 420, dz = 1720, ds = 0.8;
  const cek = Math.sin(s.t * 8) * 10 * kis(s.u / 0.4) * (1 - kis((s.u - 2.4) / 0.6));
  const [hx, hy] = A.elDunya(D, dx, dz, ds, 'yan', 1, s.t);
  A.kisi(c, s, D, dx + cek * 0.15, dz, ds, { bakis: [0.6, 0.6], don: 0.15, ifade: { kas: -0.8, yas: 0.7 }, kolL: 'saril', kolR: [10 + cek * 0.4, 3] });
  const gx = 650, gz = 1730, gs = 0.85;
  const kol = Y.kolIK('cocuk', -1, Y.yerel(G, gx, gz, gs, hx + 14 + cek, hy + 6));
  A.kisi(c, s, G, gx, gz, gs, { bakis: [-0.6, -0.7], don: -0.2, ifade: { kas: -0.5, kasKalk: 0.4 }, kolL: kol, kolR: 'yan' });
  E.soguk(c, 0.28);
};

// 10 — Defne, Ege'ye sarılır: "Annem artık melek oldu, Ege."
S[10] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1280, z: 1.15 }, { x: 540, y: 1292, z: 1.22 }, { ease: yumusak, el: 0.4 });
  E.mezarlik(c, s, { mezar: false });
  const dx = 520, dz = 1700, ds = 0.82;
  A.kisi(c, s, D, dx, dz, ds, { bakis: [0.1, 0.5], egim: -0.02, ifade: { kas: -0.8, yas: 1, gulus: 0.1 }, kolL: 'saril', kolR: 'saril' });
  const h = hicki(s.t, 1.3);
  A.kisi(c, s, G, 545, 1735, 0.85, { yon: 'arka', kolL: 'saril', kolR: 'saril', egim: 0.03 * h });
  // Defne'nin elleri Ege'nin sırtında
  const ten = Kr.K[D].ten;
  for (const [ex, ey] of [[478, 1355], [602, 1345]]) sekil(c, elips(ex, ey + h * 3, 22, 26), ten, { lw: 4 });
  E.soguk(c, 0.28);
};

module.exports = S;

// KAPICI DAİRESİ 4. Bölüm — Çekim 31–38: saat 23.00, torbalar, bir numaranın önü boş
// Kadraj kuralı: her karakter baştan ayağa kadrajda.
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('../b02/ortak2');
const T = require('../b03/ortak3');
const F = require('./ortak4');
const { W, H, rgba, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const K = F.K, ELGRI = F.ELGRI;
const defne = (c, s, x, zy, o = {}) => F.kisi(c, s, 'DEFNE_KAPICI', x, zy, 0.84, { bakis: [-0.5, 0], don: -0.3, ifade: { kas: 0.3 }, kolL: 'yan', kolR: 'yan', elRenk: ELGRI, ...o });
const ikiTorba = (a, b) => (c, eL, eR) => { B.torba(c, eL[0] - 6, eL[1] + 200, 0.72, { yazi: a }); B.torba(c, eR[0] + 6, eR[1] + 200, 0.72, { yazi: b }); };
const daireIci = (c) => { c.fillStyle = '#2a2422'; c.fillRect(K.x, K.y, K.w, K.h); isik(c, K.x + K.w * 0.6, K.y + 300, 400, '#ffd9a0', 0.35); };
const necdetIci = T.necdetIci({ bakX: 640, isik: 0.5 });

// 31 — Siyaha geçiş. Gece, 5. kat sahanlığı: önlüklü Defne kapı önlerinden torbaları toplar. "Saat 23.00'te torbaları topladım."
S[31] = (ctx, s) => {
  const u = s.u, al = ioCubic(kis((u - 0.8) / 0.4));
  O.kamera(ctx, s, { x: 600, y: 1180, z: 1.05 }, { x: 620, y: 1200, z: 1.12 }, { ease: yumusak, el: 0.5 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 10, isik: 1, onPlan: (c) => {
    if (al < 1) B.torba(c, 640, 1600, 0.8, { yazi: '10' });
    defne(c, s, 820, 1700, { bakis: [-0.6, 0.5], don: -0.35, egim: 0.05 * Math.sin(al * Math.PI), kolL: [lerp(7, 14, al), lerp(3, -10, al)], kolR: [12, -8],
      sonEl: (cc, eL, eR) => { B.torba(cc, eR[0] + 6, eR[1] + 200, 0.72, { yazi: '9' }); if (al >= 1) B.torba(cc, eL[0] - 6, eL[1] + 200, 0.72, { yazi: '10' }); } });
  } });
  F.geceIsik(ctx);
  B.duvarSaati(ctx, 300, 520, 60, 11, 0, {});
};

// 32 — 3. kat: "6" numaralı kapının önünde torba; Arda aralıktan el sallar. "Torbamı koydum, abla!"
S[32] = (ctx, s) => {
  const sal = Math.sin(s.t * 9) * 30;
  O.kamera(ctx, s, { x: 560, y: 1220, z: 1.15 }, { x: 560, y: 1230, z: 1.2 }, { ease: yumusak, el: 0.5 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 6, isik: 1, kapiAc: 0.6, kapiIci: daireIci, onPlan: (c) => {
    B.torba(c, 600, 1620, 0.8, { yazi: '6' });
    F.kisi(c, s, 'ARDA', 420, 1640, 0.82, { bakis: [0.6, -0.2], don: 0.3, ifade: { gulus: 0.8 }, kolL: 'yan', kolR: [150 + sal * 0.3, -30] });
    defne(c, s, 860, 1720, { bakis: [-0.6, 0], ifade: { gulus: 0.35 }, kolL: [12, -8], kolR: [12, -8], sonEl: ikiTorba('9', '7') });
  } });
  F.geceIsik(ctx, 0.9);
};

// 33 — Hol: "1" numaralı kapının önü bomboş. "Bir numaranın önü boştu."
S[33] = (ctx, s) => {
  O.kamera(ctx, s, { x: 580, y: 1200, z: 1.05 }, { x: 600, y: 1300, z: 1.3 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, { onPlan: (c) => {
    defne(c, s, 810, 1720, { bakis: [-0.7, 0.45], don: -0.4, ifade: { kasKalk: 0.6, korku: 0.2 }, kolL: [12, -8], kolR: [12, -8], sonEl: ikiTorba('3', '2') });
  } });
  F.geceIsik(ctx);
};

// 34 — Necdet kapıyı açar. "Bu gece çöpüm yok, Defne Hanım."
const necdetKapida = (c, s, o = {}) => F.kisi(c, s, 'NECDET', 520, 1690, 0.84, { bakis: [0.5, 0], don: 0.3, ifade: { gulus: 0.25, kas: 0.2 }, kolL: 'yan', kolR: 'kapi', gozlukIsik: rgba('#fff6d0', 0.3), ...o });
S[34] = (ctx, s) => {
  O.kamera(ctx, s, { x: 640, y: 1260, z: 1.22 }, { x: 650, y: 1270, z: 1.3 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, { ac: 0.6, ici: necdetIci, onPlan: (c) => {
    necdetKapida(c, s);
    defne(c, s, 860, 1720, { bakis: [-0.55, 0], ifade: { kas: 0.4 }, kolL: [12, -8], kolR: [12, -8], sonEl: ikiTorba('3', '2') });
  } });
  F.geceIsik(ctx, 0.9);
};

// 35 — Defne. "Kural herkes için."
S[35] = (ctx, s) => {
  O.kamera(ctx, s, { x: 820, y: 1330, z: 1.62 }, { x: 822, y: 1335, z: 1.7 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, { ac: 0.6, ici: necdetIci, onPlan: (c) => {
    defne(c, s, 850, 1720, { bakis: [-0.55, 0], ifade: { kas: 0.8 }, kolL: [12, -8], kolR: [12, -8], sonEl: ikiTorba('3', '2') });
  } });
  F.geceIsik(ctx, 0.9);
};

// 36 — Necdet: "Kuralı ben yazdım." — ardından kapı kapanır (kesme)
S[36] = (ctx, s) => {
  const kes = s.u > 1.65, kap = ioCubic(kis((s.u - 1.7) / 0.35));
  if (!kes) O.kamera(ctx, s, { x: 540, y: 1300, z: 1.55 }, { x: 540, y: 1300, z: 1.6 }, { ease: yumusak, el: 0.4 });
  else O.kamera(ctx, s, { x: 560, y: 1200, z: 1.1 }, { x: 560, y: 1200, z: 1.12 }, { ease: yumusak, el: 0.4, sars: 8 * Math.exp(-Math.max(0, s.u - 2.0) * 10) * (s.u > 2.0 ? 1 : 0) });
  F.kapi1(ctx, s, { ac: kes ? 0.6 * (1 - kap) : 0.6, ici: necdetIci, onPlan: (c) => {
    if (!kes) necdetKapida(c, s, { ifade: { kas: 0.5, gulus: 0.15 }, gozlukIsik: rgba('#fff6d0', 0.55) });
  } });
  F.geceIsik(ctx, 0.9);
};

// 37 — Basınç saati: ibre yükselir. RIZA (iç ses): "Kazan on torba sayar."
S[37] = (ctx, s) => {
  const ti = Y.titre(s.t);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 960, z: 1.12 }, { ease: yumusak, el: 0.5, sars: 1.5 });
  ctx.fillStyle = '#2b2b30'; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 6; i++) ctx.fillRect(-W, 300 + i * 340, W * 3, 14);
  isik(ctx, 100, 1500, 1100, '#ff8a2a', 0.4 * ti);
  D.basincSaati(ctx, 540, 900, 330, lerp(0.55, 0.78, ioCubic(kis(s.u / s.d))) + Math.sin(s.t * 31) * 0.006, s.t);
};

// 38 — Kazan dairesi: Defne, önünde dizili dokuz torba. "Elimde dokuz torba vardı."
S[38] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1200, z: 1.02 }, { x: 560, y: 1230, z: 1.12 }, { ease: yumusak, el: 0.5 });
  F.kazan(ctx, s, { onPlan: (c) => {
    F.torbaSirasi(c, [10, 9, 8, 7, 6, 5, 4, 3, 2], 120, 1820, 105, 0.5);
    defne(c, s, 740, 1690, { bakis: [-0.6, 0.55], don: -0.35, ifade: { kasKalk: 0.6, korku: 0.3 }, kolL: 'yan', kolR: [10, -60], onEl: F.kurekSag() });
  } });
  B.duvarSaati(ctx, 880, 420, 60, 11, 55, {});
  O.karartma(ctx, 0.08);
};

module.exports = S;

// KAPICI DAİRESİ 4. Bölüm — Çekim 13–21: hol, Necdet önlüğü ve kuralları getirir
// Kadraj kuralı: her karakter baştan ayağa kadrajda.
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const T = require('../b03/ortak3');
const F = require('./ortak4');
const { W, H, rgba, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const ELGRI = F.ELGRI;
const ZY = 1650; // hol zemininde duruş çizgisi
const hol = (ctx, s, ciz) => { F.holPano(ctx); ciz(ctx); F.sabahIsik(ctx, 0.7); };
const necdet = (c, s, x, o = {}) => F.kisi(c, s, 'NECDET', x, ZY + 10, 0.84, { bakis: [0.5, 0], don: 0.25, ifade: { gulus: 0.3 }, kolL: 'yan', kolR: 'yan', gozlukIsik: rgba('#fff6d0', 0.25), ...o });
const defne = (c, s, x, o = {}) => F.kisi(c, s, 'DEFNE', x, ZY, 0.84, { bakis: [-0.5, 0], don: -0.3, ifade: { kasKalk: 0.3 }, kolL: 'yan', kolR: [10, -60], elRenk: ELGRI, onEl: F.kurekSag(), ...o });

// 13 — Siyaha geçiş. Hol: Necdet, kolunda katlı gri önlük, elinde anahtarlık. "Öğlen yönetici önlüğü getirdi."
S[13] = (ctx, s) => {
  const u = s.u, p = ioCubic(kis((u - 0.1) / 2.2));
  O.kamera(ctx, s, { x: 560, y: 1170, z: 1.05 }, { x: 600, y: 1190, z: 1.12 }, { ease: yumusak, el: 0.5 });
  hol(ctx, s, (c) => {
    defne(c, s, 300, { bakis: [0.6, 0], don: 0.3 });
    necdet(c, s, lerp(860, 740, p), { bakis: [-0.5, 0], don: -0.3, yuru: p < 1 ? u * 9 : null, kolL: [-12, -60], kolR: 'yan', sonEl: (cc, eL, eR) => { F.onlukSol(cc, eL); Y.anahtarlik(cc, eR[0] + 6, eR[1] + 20, 1.6); } });
  });
};

// 14 — Necdet ile Defne posta kutularının önünde. "Tebrikler Defne Hanım. Kapıcımız oldunuz."
S[14] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1280, z: 1.38 }, { x: 560, y: 1290, z: 1.45 }, { ease: yumusak, el: 0.5 });
  hol(ctx, s, (c) => {
    defne(c, s, 380, { bakis: [0.55, -0.02], don: 0.3 });
    necdet(c, s, 730, { bakis: [-0.5, -0.02], don: -0.3, ifade: { gulus: 0.55 }, kolL: [-12, -60], sonEl: (cc, eL) => F.onlukSol(cc, eL) });
  });
};

// 15 — Necdet önlüğü uzatır. "Kurallar basit: çöpler 23.00'te kapıda."
S[15] = (ctx, s) => {
  const uz = ioCubic(kis((s.u - 0.3) / 0.7));
  O.kamera(ctx, s, { x: 570, y: 1290, z: 1.45 }, { x: 570, y: 1300, z: 1.52 }, { ease: yumusak, el: 0.5 });
  hol(ctx, s, (c) => {
    defne(c, s, 390, { bakis: [0.55, 0], don: 0.3 });
    necdet(c, s, 720, { bakis: [-0.5, 0], don: -0.3, ifade: { gulus: 0.3 }, kolL: [lerp(-12, 70, uz), lerp(-60, -40, uz)], sonEl: (cc, eL) => F.onlukSol(cc, eL) });
  });
};

// 16 — Necdet aşağıyı (bodrumu) gösterir. "Gece yarısı kazan doyar."
S[16] = (ctx, s) => {
  const g = ioCubic(kis((s.u - 0.2) / 0.5));
  O.kamera(ctx, s, { x: 700, y: 1290, z: 1.5 }, { x: 705, y: 1300, z: 1.56 }, { ease: yumusak, el: 0.5 });
  hol(ctx, s, (c) => {
    necdet(c, s, 720, { bakis: [0.6, 0.35], don: 0.35, ifade: { gulus: 0.1, kas: 0.2 }, kolL: [-12, -60], kolR: [lerp(7, 42, g), lerp(3, -8, g)], sonEl: (cc, eL) => F.onlukSol(cc, eL), gozlukIsik: rgba('#fff6d0', 0.4) });
  });
};

// 17 — Defne önlüğü alır. "Ya bir kapı boş kalırsa?"
S[17] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1290, z: 1.45 }, { x: 540, y: 1300, z: 1.5 }, { ease: yumusak, el: 0.5 });
  hol(ctx, s, (c) => {
    defne(c, s, 390, { bakis: [0.55, -0.05], don: 0.3, ifade: { kasKalk: 0.6, korku: 0.2 }, kolL: [-14, -70], sonEl: (cc, eL) => F.onlukSol(cc, eL) });
    necdet(c, s, 720, { bakis: [-0.5, 0], don: -0.3, ifade: { gulus: 0.2 } });
  });
};

// 18 — Necdet gülümser, gözlüğü parlar. "O zaman siz seçersiniz."
S[18] = (ctx, s) => {
  const g = kis((s.u - 1.6) / 0.6), p = kis((s.u - 2.2) / 0.5);
  O.kamera(ctx, s, { x: 700, y: 1310, z: 1.7 }, { x: 705, y: 1300, z: 1.82 }, { ease: yumusak, el: 0.4 });
  hol(ctx, s, (c) => {
    necdet(c, s, 720, { bakis: [-0.45, 0.05], don: -0.25, ifade: { gulus: 0.35 + 0.35 * g }, kolL: 'bel', kolR: 'bel', gozlukIsik: rgba('#fff6d0', 0.3 + 0.4 * g) });
  });
  if (p > 0 && p < 1) { const bY = Y.basYeri('NECDET', ZY + 10, 0.84) + 120; for (const tr of [-1, 1]) isik(ctx, 720 + tr * 26 + lerp(-20, 20, p), bY, 22, '#ffffff', 0.9 * Math.sin(p * Math.PI)); }
};

// 19 — Defne. "Ben kimseyi seçmem."
S[19] = (ctx, s) => {
  O.kamera(ctx, s, { x: 420, y: 1300, z: 1.72 }, { x: 420, y: 1305, z: 1.8 }, { ease: yumusak, el: 0.4 });
  hol(ctx, s, (c) => {
    defne(c, s, 400, { bakis: [0.55, 0], don: 0.3, ifade: { kas: 0.7 }, kolL: [-14, -70], sonEl: (cc, eL) => F.onlukSol(cc, eL) });
  });
};

// 20 — Necdet kapısında, içeri girmeden döner. "Rıza da öyle derdi."
S[20] = (ctx, s) => {
  const don = ioCubic(kis((s.u - 0.2) / 0.5));
  O.kamera(ctx, s, { x: 540, y: 1200, z: 1.12 }, { x: 545, y: 1220, z: 1.2 }, { ease: yumusak, el: 0.5 });
  F.kapi1(ctx, s, { ac: 0.55, ici: T.necdetIci({ bakX: 640 }), onPlan: (c) => {
    F.kisi(c, s, 'NECDET', 760, 1700, 0.85, { yon: don < 0.5 ? 'arka' : undefined, bakis: [-0.5, 0], don: -0.3, ifade: { gulus: 0.15, kas: 0.25 }, kolL: 'yan', kolR: 'yan', gozlukIsik: rgba('#fff6d0', 0.35) });
  } });
  F.sabahIsik(ctx, 0.6);
};

// 21 — Bodrum kapısı, gündüz. Altından turuncu ışık sızar. RIZA (iç ses): "Kapıcı seçmezse... kazan seçer."
S[21] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1120, z: 1.1 }, { x: 600, y: 1330, z: 1.6 }, { ease: yumusak, el: 0.4 });
  B.bodrumKapi(ctx, { t: s.t, isik: 0.6, sizinti: 1 });
  O.karartma(ctx, 0.12);
};

module.exports = S;

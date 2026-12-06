// KAPICI DAİRESİ 4. Bölüm — Çekim 22–30: 3. kat sahanlığı, Arda'nın rüyası, annesi nöbette
// Kadraj kuralı: her karakter baştan ayağa kadrajda.
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const T = require('../b03/ortak3');
const F = require('./ortak4');
const { W, H, sekil, yuvarlakDik, rgba, radyalGrad, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const ELGRI = F.ELGRI;
const AX = 860, OTUR = 1380, AYAK = 1540, AS = 0.85; // basamakta oturan Arda
const sahanlik = (ctx, s, ciz, o = {}) => { B.sahanlik(ctx, { t: s.t, kapiNo: 6, kapiAc: o.ac || 0, kapiIci: o.ici, onPlan: (c) => { boyalar(c); ciz(c); } }); F.sabahIsik(ctx, 0.85); };
function boyalar(c) { for (const [x, y, r, k] of [[1010, 1368, 0.3, '#c0392b'], [1045, 1366, -0.2, '#e8b04a'], [1075, 1369, 0.6, '#3f6fb5']]) { c.save(); c.translate(x, y); c.rotate(r); sekil(c, yuvarlakDik(-22, -7, 44, 14, 6), k, { lw: 2.5 }); c.restore(); } }
const defne = (c, s, x, o = {}) => F.kisi(c, s, 'DEFNE_KAPICI', x, 1700, 0.84, { bakis: [0.55, 0.1], don: 0.3, ifade: { gulus: 0.2 }, kolL: 'yan', kolR: [10, -60], elRenk: ELGRI, onEl: F.kurekSag(), ...o });
const arda = (c, s, x, o = {}) => F.kisi(c, s, 'ARDA', x, 1690, 0.84, { bakis: [-0.5, -0.25], don: -0.3, ifade: { gulus: 0.6 }, kolL: 'yan', kolR: 'yan', ...o });
const resimElde = (s, f = 1) => (c, eL, eR) => { const cx = (eL[0] + eR[0]) / 2, cy = Math.min(eL[1], eR[1]) - 40; T.kagitResim(c, cx, cy, 150, 120, -0.05, (cc, w, h) => F.resim4(cc, w, h, f, s.t)); };

// 22 — Siyaha geçiş. 3. kat: Arda basamakta oturur, mum boyayla çizer; Defne gelir. "Arda merdivende beni bekliyordu."
S[22] = (ctx, s) => {
  const u = s.u, p = ioCubic(kis((u - 0.2) / 2.0)), ciz = Math.sin(s.t * 12) * 6;
  O.kamera(ctx, s, { x: 600, y: 1170, z: 1.02 }, { x: 640, y: 1180, z: 1.1 }, { ease: yumusak, el: 0.5 });
  sahanlik(ctx, s, (c) => {
    Y.oturan(c, 'ARDA', AX, OTUR, AYAK, AS, { t: s.t, goz: s.goz('ARDA'), bakis: [0, 0.6], don: -0.1, egim: 0.1, ifade: { kas: 0.2 }, kolL: [-8 + ciz, -60], kolR: [-14, -70] });
    defne(c, s, lerp(250, 380, p), { yuru: p < 1 ? u * 9 : null, bakis: [0.7, -0.05] });
  });
};

// 23 — Arda kalkar, Defne'ye koşar. "Abla! Artık kapıcı sen misin?"
S[23] = (ctx, s) => {
  const u = s.u, p = ioCubic(kis((u - 0.05) / 0.8));
  O.kamera(ctx, s, { x: 560, y: 1260, z: 1.3 }, { x: 560, y: 1280, z: 1.38 }, { ease: yumusak, el: 0.5 });
  sahanlik(ctx, s, (c) => {
    defne(c, s, 360, { bakis: [0.6, 0.15], ifade: { gulus: 0.35 } });
    arda(c, s, lerp(800, 640, p), { yuru: p < 1 ? u * 14 : null, ifade: { gulus: 0.9 }, kolL: [lerp(40, 20, p), -40], kolR: [lerp(40, 20, p), -40] });
  });
};

// 24 — Defne önlüğüyle. "Öyleymiş."
S[24] = (ctx, s) => {
  O.kamera(ctx, s, { x: 500, y: 1300, z: 1.5 }, { x: 495, y: 1305, z: 1.56 }, { ease: yumusak, el: 0.4 });
  sahanlik(ctx, s, (c) => {
    defne(c, s, 380, { bakis: [0.6, 0.2], ifade: { gulus: 0.4, kasKalk: 0.3 }, kolL: [-14, -40] });
    arda(c, s, 640, { ifade: { gulus: 0.8 } });
  });
};

// 25 — Arda resmi uzatır. "Sana bir resim yaptım."
S[25] = (ctx, s) => {
  const uz = ioCubic(kis((s.u - 0.1) / 0.5));
  O.kamera(ctx, s, { x: 530, y: 1300, z: 1.5 }, { x: 540, y: 1310, z: 1.58 }, { ease: yumusak, el: 0.4 });
  sahanlik(ctx, s, (c) => {
    defne(c, s, 390, { bakis: [0.55, 0.3], ifade: { gulus: 0.3 } });
    arda(c, s, 640, { ifade: { gulus: 0.5, kasKalk: 0.2 }, kolL: [lerp(7, -40, uz), lerp(3, -50, uz)], kolR: [lerp(7, -40, uz), lerp(3, -50, uz)], sonEl: resimElde(s) });
  });
};

// 26 — Resim (basamağın üstünde, mum boya kendiliğinden belirir)
S[26] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 990, z: 1.0 }, { x: 540, y: 975, z: 1.07 }, { ease: yumusak, el: 0.4 });
  ctx.fillStyle = '#d6cfc1'; ctx.fillRect(-W, -H, W * 3, H * 3);
  B.mermerZemin(ctx, -600, 1700, -400, 2600);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-600, 1560, 2300, 30);
  const f = kis((s.u - 0.2) / 2.4);
  T.kagitResim(ctx, 540, 900, 860, 700, -0.03, (c, w, h) => F.resim4(c, w, h, f, s.t));
  for (const [x, y, r, k] of [[210, 1410, 0.4, '#c0392b'], [330, 1440, -0.3, '#e8b04a'], [860, 1420, 0.2, '#3f6fb5']]) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(2, 2); sekil(ctx, yuvarlakDik(-22, -7, 44, 14, 6), k, { lw: 2.5 }); ctx.restore(); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = radyalGrad(ctx, W / 2, H * 0.47, 420, 1100, [[0, 'rgba(0,0,0,0)'], [1, `rgba(20,10,10,${0.35 * kis((s.u - 1.4) / 1.4)})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
};

// 27 — Defne ile Arda. "Bu çocuk kim, Arda?"
S[27] = (ctx, s) => {
  O.kamera(ctx, s, { x: 520, y: 1300, z: 1.5 }, { x: 520, y: 1305, z: 1.56 }, { ease: yumusak, el: 0.4 });
  sahanlik(ctx, s, (c) => {
    defne(c, s, 390, { bakis: [0.6, 0.3], ifade: { kasKalk: 0.6, korku: 0.2 }, kolL: [-14, -60], sonEl: (cc, eL) => T.kagitResim(cc, eL[0], eL[1] - 50, 150, 120, 0.05, (c2, w, h) => F.resim4(c2, w, h, 1, s.t)) });
    arda(c, s, 640, { ifade: { gulus: 0.2 } });
  });
};

// 28 — Arda omuz silker. "Bilmiyorum. Rüyamda gördüm."
S[28] = (ctx, s) => {
  const om = Math.max(0, Math.sin(Math.min(1, s.u / 0.8) * Math.PI));
  O.kamera(ctx, s, { x: 600, y: 1360, z: 1.75 }, { x: 600, y: 1370, z: 1.85 }, { ease: yumusak, el: 0.4 });
  sahanlik(ctx, s, (c) => {
    arda(c, s, 640, { ifade: { kasKalk: 0.6 * om, gulus: 0.1 }, kolL: [lerp(7, 40, om), lerp(3, -80, om)], kolR: [lerp(7, 40, om), lerp(3, -80, om)] });
  });
};

// 29 — Arda kapısına döner. "Annem bu gece nöbette, abla."
S[29] = (ctx, s) => {
  const p = ioCubic(kis((s.u - 0.6) / 1.6));
  O.kamera(ctx, s, { x: 560, y: 1270, z: 1.3 }, { x: 540, y: 1260, z: 1.3 }, { ease: yumusak, el: 0.4 });
  sahanlik(ctx, s, (c) => {
    defne(c, s, 780, { bakis: [-0.6, 0.2], don: -0.3, ifade: { kasKalk: 0.4 } });
    arda(c, s, lerp(620, 520, p), { yuru: p > 0 && p < 1 ? s.u * 10 : null, bakis: [0.5, -0.2], don: lerp(0.2, -0.1, p), ifade: { gulus: 0 } });
  }, { ac: 0.55, ici: (c) => { c.fillStyle = '#3a2e28'; c.fillRect(F.K.x, F.K.y, F.K.w, F.K.h); isik(c, F.K.x + F.K.w * 0.6, F.K.y + 300, 400, '#ffd9a0', 0.3); } });
};

// 30 — Arda'nın kapısı kapanmış; Defne sahanlıkta yalnız. "Arda bu gece evde yalnızdı."
S[30] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1180, z: 1.05 }, { x: 560, y: 1240, z: 1.25 }, { ease: yumusak, el: 0.4 });
  sahanlik(ctx, s, (c) => {
    defne(c, s, 700, { bakis: [-0.6, 0], don: -0.4, ifade: { korku: 0.35, kasKalk: 0.5 } });
  });
  O.gece(ctx, 0.15 * kis(s.u / s.d), '#3a4a7a');
};

module.exports = S;

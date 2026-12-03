// KIŞ GELİNCE 2. Bölüm — Çekim 23–30: köy meydanı, muhtar, bulutlar iner
const C = require('../cekirdek');
const M = require('../mekan');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('./ortak2');
const S1 = require('./s1_sinif')._yardim;
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};

// taş çeşme
function cesme(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.scale(1, 0.14); ctx.fillStyle = radyalGrad(ctx, 0, 0, 0, 260, [[0, 'rgba(20,14,10,0.35)'], [1, 'rgba(20,14,10,0)']]); ctx.beginPath(); ctx.arc(0, 0, 260, 0, 7); ctx.fill(); ctx.restore();
  sekil(ctx, yuvarlakDik(-150, -330, 300, 330, 8), '#9a9384', { lw: 5, golge: (c) => {
    const r = tohum(19); c.strokeStyle = rgba('#4a463e', 0.45); c.lineWidth = 3;
    for (let yy = -300; yy < 0; yy += 60) { c.beginPath(); c.moveTo(-150, yy); c.lineTo(150, yy); c.stroke(); for (let xx = -150 + (yy % 120 ? 50 : 0); xx < 150; xx += 100) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 60); c.stroke(); } }
    c.fillStyle = rgba('#000', 0.12); c.fillRect(70, -330, 80, 330);
  } });
  sekil(ctx, cokgen([[-175, -330], [175, -330], [150, -380], [-150, -380]]), '#7d776a', { lw: 5 });
  sekil(ctx, yuvarlakDik(-60, -270, 120, 90, 50), '#5a5448', { lw: 4 });
  cizgi(ctx, [[0, -200], [0, -170], [16, -160]], 10, '#8a8a8a');
  sekil(ctx, yuvarlakDik(-200, -110, 400, 110, 10), '#8a8476', { lw: 5, golge: (c) => { c.fillStyle = '#6f8aa0'; c.fillRect(-180, -104, 360, 26); } });
  ctx.restore();
}
function meydan(ctx, t, o = {}) {
  S1.gokKursun(ctx, -400, -400, 1900, 1700, t);
  M.dag(ctx, o.dagX || 760, 1080, 560, 760);
  ctx.save(); ctx.globalAlpha = 0.8; ctx.drawImage(S1.bulutDoku(), -260 + t * 5, 200, 1700, 520); ctx.restore();
  M.tepe(ctx, 1150, '#7d7462', 50, 31, -400, 1600);
  M.tasEv(ctx, 380, 1290, 280, 210, { t, duman: true, kapi: false });
  M.tasEv(ctx, -140, 1360, 380, 300, { t: t + 1, duman: false });
  M.tasEv(ctx, 780, 1360, 400, 320, { t: t + 2, kapiX: 0.12 });
  M.odun(ctx, 1190, 1360, 4, 3, 18);
  ctx.fillStyle = '#9c8e74'; ctx.fillRect(-400, 1350, 1900, 1200);
  ctx.fillStyle = '#ad9f84'; ctx.fill(egri([[-400, 1500], [500, 1460], [1500, 1520], [1500, 1700], [400, 1720], [-400, 1680]], true, 0.3));
  const r = tohum(23); ctx.fillStyle = rgba('#6e634e', 0.35); for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.ellipse(-300 + r() * 1700, 1400 + r() * 700, 8 + r() * 16, 4 + r() * 6, 0, 0, 7); ctx.fill(); }
}
const meydanB = () => O.onbellek('b02_meydanB', (c) => { meydan(c, 2, {}); cesme(c, 520, 1760, 1.0); }, W, H, 11);

// 23 — kurşuni gök; Elif muhtarın yanına gelir
S[23] = (ctx, s) => {
  O.kamera(ctx, s, { x: 520, y: 1100, z: 1.0 }, { x: 560, y: 1080, z: 1.05 }, { ease: yumusak });
  meydan(ctx, s.t);
  cesme(ctx, 520, 1760, 1.0);
  const sc = 0.82;
  O.kisi(ctx, 'MUHTAR', 760, 1800 - 896 * sc, sc, { t: s.t, goz: s.goz('MUHTAR'), bakis: [lerp(0.3, -0.7, kis((s.u - 0.6) / 0.4)), 0], don: lerp(0.2, -0.3, kis((s.u - 0.6) / 0.4)), ifade: { kas: 0.2 }, kolL: 'yan', kolR: 'tut',
    sonEl: (c, eL, eR) => O.tespih(c, eR[0], eR[1] + 10, 120, Math.sin(s.t * 2) * 0.1, s.t) });
  const k = kis(s.u / 1.6), ex = lerp(-80, 330, cikis(k));
  O.kisi(ctx, 'ELIF', ex, 1830 - 860 * sc, sc, { t: s.t, yuru: k < 1 ? s.t * 9 : null, goz: s.goz('ELIF'), agiz: s.agiz('ELIF', 1.1), bakis: [0.8, -0.1], don: 0.35, ifade: { korku: 0.2, kasKalk: 0.4 }, kolL: k < 1 ? [10 + Math.sin(s.t * 9) * 14, -20] : 'yan', kolR: [-2, -30], onEl: B.defterTut({ dy: 20 }) });
  O.nefesBuhar(ctx, ex + 50, 1830 - 860 * sc + 60, s.u + 0.8, 0.6);
};

// 24 — muhtarın eli; tespih durur
S[24] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 1000, z: 1.08 }, { ease: yumusak, el: 0.5 });
  ctx.drawImage(meydanB(), -400, -300, W * 1.7, H * 1.4);
  // ceket gövde (yakın)
  sekil(ctx, egri([[120, -100], [960, -100], [1020, 2100], [60, 2100]], true, 0.2), '#7a5a3e', { lw: 6, golge: (c) => {
    c.fillStyle = rgba('#000', 0.14); c.fillRect(700, -100, 400, 2300);
    c.strokeStyle = rgba('#3a2818', 0.6); c.lineWidth = 6; c.beginPath(); c.moveTo(520, -100); c.lineTo(560, 2100); c.stroke();
    for (const y of [300, 700, 1100]) sekil(c, elips(600, y, 22, 22), '#3a2a20', { lw: 3 });
    c.strokeStyle = rgba('#5a3e28', 0.4); c.lineWidth = 3; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(140 + i * 60, -100); c.lineTo(120 + i * 64, 2100); c.stroke(); }
  } });
  const dur = kis((s.u - 0.15) / 0.45), har = 1 - dur;
  const sik = cikis(kis((s.u - 0.15) / 0.3));
  ctx.save(); ctx.translate(500, 900 + sik * 8); ctx.scale(2.4, 2.4);
  O.tespih(ctx, 0, 0, 200, Math.sin(s.t * 2.2) * 0.16 * har, s.t * har + 2.3 * dur, '#7a2f22', har);
  ctx.restore();
  O.el(ctx, 520, 820, 2.6 * (1 + sik * 0.03), -2.45, B.TEN.muhtar, B.KOL.muhtar);
  O.karartma(ctx, 0.08);
};

// 25 — Elif yakın: "Yoklama listesinde hâlâ yazıyor."
S[25] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 920, z: 1.0 }, { x: 540, y: 900, z: 1.05 });
  ctx.drawImage(meydanB(), -500, -300, W * 1.7, H * 1.4);
  O.kisi(ctx, 'ELIF', 540, 820, 1.85, { t: s.t, goz: s.goz('ELIF'), agiz: s.agiz('ELIF'), bakis: [0.55, 0], don: 0.2, ifade: { kasKalk: 0.4, kas: -0.2 }, ruzgar: 0.2, kolL: [-2, -30], kolR: [-2, -30], onEl: B.defterTut({ dy: 30 }) });
};

// muhtar yakın (gri gök, kararan ışık)
function muhtar(ctx, s, o = {}) {
  ctx.drawImage(meydanB(), -900, -300, W * 1.8, H * 1.4);
  if (o.karart) O.karartma(ctx, o.karart);
  O.kisi(ctx, 'MUHTAR', 520, 820, 1.85, { t: s.t, goz: s.goz('MUHTAR', o.goz == null ? 1 : o.goz), agiz: s.agiz('MUHTAR'), bakis: o.bakis || [-0.2, 0], don: o.don || -0.12, egim: o.egim || 0, ifade: o.ifade || { kas: 0.55 }, kolL: 'yan', kolR: 'yan', ruzgar: o.ruzgar || 0.1 });
  if (o.golge) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(80,90,110,${o.golge})`; ctx.fillRect(-600, -600, 2300, 3200); ctx.restore(); }
}
// 26 — "Kaydını silmeye / kimse cesaret edemedi."
S[26] = (ctx, s) => { O.kamera(ctx, s, { x: 540, y: 940, z: 1.0 }, { x: 535, y: 920, z: 1.06 }); muhtar(ctx, s, { ifade: { kas: 0.5 }, bakis: [-0.3, 0.2] }); };
// 27 — ışık kararır: "Bir daha o ismi okuma hocam."
S[27] = (ctx, s) => {
  O.kamera(ctx, s, { x: 535, y: 930, z: 1.06 }, { x: 530, y: 900, z: 1.14 }, { ease: yumusak });
  muhtar(ctx, s, { ifade: { kas: 0.8, kizgin: 0.2 }, bakis: [-0.15, 0], golge: 0.2 + 0.35 * yumusak(s.p) });
};
// 28 — çok yakın, yavaş yaklaşma: "Okunan isim / cevap verir."
S[28] = (ctx, s) => {
  O.kamera(ctx, s, { x: 530, y: 860, z: 1.25 }, { x: 525, y: 820, z: 1.55 }, { ease: yumusak, el: 0.3 });
  muhtar(ctx, s, { ifade: { kas: 0.9 }, bakis: [-0.05, 0], golge: 0.55, ruzgar: 0.3 });
};

// 29 — Kara Dağ: koyu bulutlar zirveyi yutar
S[29] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.05 }, { x: 540, y: 900, z: 1.12 }, { ease: yumusak, el: 0.5 });
  S1.gokKursun(ctx, -400, -400, 1900, 2000, s.t, { seed: 29 });
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(90,96,110,0.5)'; ctx.fillRect(-400, -400, 1900, 2400); ctx.restore();
  M.dag(ctx, 540, 1520, 900, 1180);
  const inis = yumusak(kis(s.u / (s.d - 0.2)));
  // inen koyu bulut perdesi: zirveyi yutar
  const by = lerp(-500, 520, inis);
  ctx.fillStyle = dogrusalGrad(ctx, 0, by - 700, 0, by + 160, [[0, 'rgba(48,52,60,0.97)'], [0.75, 'rgba(58,62,72,0.9)'], [1, 'rgba(58,62,72,0)']]);
  ctx.fillRect(-400, -400, 1900, by + 560);
  for (let k = 0; k < 3; k++) { ctx.save(); ctx.globalAlpha = 0.95; ctx.drawImage(S1.bulutDoku(), -600 + (k % 2 ? -1 : 1) * s.t * (8 + k * 3) - k * 200, by - 280 + k * 60, 2300, 560); ctx.restore(); }
  // köyün damları
  ctx.fillStyle = '#6e6656'; ctx.fillRect(-400, 1500, 1900, 900);
  [[-60, 1640, 300, 200], [280, 1620, 260, 180], [700, 1650, 340, 220]].forEach(([x, y, w, h], i) => M.tasEv(ctx, x, y, w, h, { t: s.t + i, duman: i === 1, kapi: false }));
  ctx.fillStyle = '#7d7462'; ctx.fillRect(-400, 1640, 1900, 900);
  O.karartma(ctx, 0.12);
};

// 30 — Elif arkadan dağa bakar: "İlk kar... bu gece."
S[30] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 540, y: 960, z: 1.05 }, { el: 0.6 });
  S1.gokKursun(ctx, -400, -400, 1900, 1800, s.t, { seed: 30 });
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(90,96,110,0.4)'; ctx.fillRect(-400, -400, 1900, 2400); ctx.restore();
  M.dag(ctx, 560, 1180, 640, 860);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.drawImage(S1.bulutDoku(), -400 + s.t * 8, 160, 1900, 560); ctx.restore();
  M.tepe(ctx, 1240, '#6f6756', 40, 37, -400, 1600);
  ctx.fillStyle = '#8c806a'; ctx.fillRect(-400, 1330, 1900, 1200);
  ctx.fillStyle = '#9c8f76'; ctx.fill(egri([[300, 1330], [700, 1330], [1300, 2100], [-200, 2100]], true, 0.1));
  const sc = 1.0;
  O.kisi(ctx, 'ELIF', 470, 1860 - 860 * sc, sc, { t: s.t, yon: 'arka', kolL: 'yan', kolR: [6, -24], ruzgar: 0.35 + 0.25 * Math.sin(s.t * 1.6) });
  O.karartma(ctx, 0.08);
};

module.exports = S;
module.exports._yardim = { meydan, meydanB, cesme, muhtar };

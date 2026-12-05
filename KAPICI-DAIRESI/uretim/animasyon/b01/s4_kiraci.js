// KAPICI DAİRESİ 1. Bölüm — Çekim 31–38: önceki kiracı Selin
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('./ortak1');
const Y = require('./yardim');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const gunIsik = (ctx, g = 1) => isik(ctx, 900, 700, 900, '#ffe1a8', 0.2 * g);

// 31 — Defne buzdolabını duvardan çeker; arkasından bir kâğıt süzülür
S[31] = (ctx, s) => {
  O.kamera(ctx, s, { x: 430, y: 1160, z: 1.12 }, { x: 420, y: 1240, z: 1.28 }, { ease: yumusak });
  const u = s.u, kay = 70 * ioCubic(kis((u - 0.1) / 0.9));
  const x = 590, zy = 1660, sc = 0.82;
  const T = Y.yerel('DEFNE', x, zy, sc, 335 + kay, 1210);
  const ikL = Y.kolIK('kadin', -1, T), ikR = Y.kolIK('kadin', 1, [T[0], T[1] + 30]);
  const dus = kis((u - 1.45) / 0.85);
  B.mutfak(ctx, { t: s.t, kova: 'bos', dolapKay: kay, saat: [10, 40], onPlan: (c) => {
    // buzdolabının arkasından süzülen kâğıt
    if (u > 1.4) {
      const px = 360 + kay + Math.sin(dus * 7) * 30 + dus * 90, py = lerp(880, 1600, dus * dus * (3 - 2 * dus));
      c.save(); c.translate(px, py); c.rotate(Math.sin(dus * 6) * 0.5 + dus * 1.2); c.scale(1, 0.75 + 0.25 * Math.cos(dus * 9));
      sekil(c, cokgen([[-60, -80], [60, -74], [56, 80], [-56, 76]]), '#f2e7c9', { lw: 4 });
      for (let i = 0; i < 4; i++) cizgi(c, [[-40, -46 + i * 30], [40 - (i % 2) * 14, -44 + i * 30]], 4, '#3a3456');
      c.restore();
    }
    const cek = u < 1.1;
    Y.ayakta(c, 'DEFNE', x, zy, sc, { t: s.t, goz: s.goz('DEFNE'), bakis: u < 1.45 ? [-0.7, 0] : [-0.5, lerp(0, 0.8, dus)], don: -0.25, egim: cek ? 0.05 : 0,
      ifade: { kas: cek ? 0.4 : 0, kasKalk: u > 1.45 ? 0.6 : 0 }, kolL: cek ? ikL : 'yan', kolR: cek ? ikR : 'yan' });
  } });
  isik(ctx, 900, 200, 1000, '#ffe8c0', 0.18);
};

// --- not kâğıdı çizici (kendi dönüşümüyle) ---
function kagit(ctx, x, y, w, h, rot, satirlar, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  B.elNotu(ctx, 0, 0, w, h, satirlar, o);
  if (o.sonra) o.sonra(ctx);
  ctx.restore();
}
function tik(ctx, x, y, f, renk = '#2f2a48') {
  if (f <= 0) return;
  const a = [x - 22, y - 10], b = [x - 4, y + 12], c = [x + 32, y - 34];
  const p = f < 0.4 ? [a, [lerp(a[0], b[0], f / 0.4), lerp(a[1], b[1], f / 0.4)]] : [a, b, [lerp(b[0], c[0], (f - 0.4) / 0.6), lerp(b[1], c[1], (f - 0.4) / 0.6)]];
  cizgi(ctx, p, 8, renk);
}
// 32 — Liste: "23.00 ÇÖP!!!" — 1–13 Ekim işaretli, 14 Ekim boş
S[32] = (ctx, s) => {
  const u = s.u;
  ctx.fillStyle = '#b8b0a0'; ctx.fillRect(-W, -H, W * 3, H * 3); // mutfak zemini
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 640, y: 1430, z: 1.75 }, { ease: ioCubic, bas: 1.75, son: s.d });
  const satir = [{ metin: '23.00 ÇÖP!!!', x: -250, y: -420, boy: 92, kalin: true, renk: '#b8322a', cizgi: '#b8322a' }];
  for (let i = 0; i < 14; i++) { const col = i < 7 ? 0 : 1, row = i % 7; satir.push({ metin: `${i + 1} Ekim`, x: col ? 50 : -330, y: -250 + row * 110, boy: 58 }); }
  kagit(ctx, 540, 1000, 820, 1140, -0.03, satir, { aralik: 110, sonra: (c) => {
    for (let i = 0; i < 13; i++) { const col = i < 7 ? 0 : 1, row = i % 7; tik(c, (col ? 50 : -330) + 250, -268 + row * 110, kis((u - 0.15 - i * 0.11) / 0.12)); }
    // 14 Ekim: boş kutu
    sekil(c, yuvarlakDik(50 + 228, -268 + 6 * 110 - 34, 56, 50, 4), 'rgba(0,0,0,0)', { lw: 4, kontur: '#2f2a48' });
  } });
  isik(ctx, 540, 700, 900, '#ffe8c0', 0.12);
};

// 33 — Titrek el yazısı: "Unuttuğum gece... bodrumdan adımı seslendi..." — S.
S[33] = (ctx, s) => {
  const u = s.u;
  ctx.fillStyle = '#2a2622'; ctx.fillRect(-W, -H, W * 3, H * 3);
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.05 }, { x: 540, y: 1000, z: 1.3 }, { ease: yumusak, el: 1.3 });
  const f = kis((u - 0.2) / 3.3);
  const r = tohum(12);
  const sat = (m, x, y, b) => ({ metin: m, x, y, boy: b, rot: (r() - 0.5) * 0.08, renk: '#2a2440' });
  kagit(ctx, 540, 980, 860, 980, 0.04, [
    sat('Unuttuğum', -340, -250, 76), sat('gece...', -60, -150, 76),
    sat('bodrumdan', -340, 0, 76), sat('adımı seslendi...', -300, 110, 76),
    { metin: 'S.', x: 200, y: 330, boy: 90, rot: -0.1, renk: '#2a2440' },
  ], { ilerle: f, renk: '#ece0c0', aralik: 120, sonra: (c) => {
    // mürekkep lekesi ve gözyaşı izi
    c.fillStyle = 'rgba(40,30,60,0.5)'; c.beginPath(); c.ellipse(260, -60, 18, 12, 0.4, 0, 7); c.fill();
    c.fillStyle = 'rgba(120,100,70,0.18)'; c.beginPath(); c.ellipse(-120, 40, 60, 40, 0, 0, 7); c.fill();
  } });
  // kalp atışıyla nabız gibi kararan kenarlar
  const nabiz = Math.pow(Math.max(0, Math.sin(s.t * 7.5)), 8);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = radyalGrad(ctx, W / 2, H / 2, 300, 1100, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${0.55 + 0.2 * nabiz})`]]); ctx.fillRect(0, 0, W, H);
  ctx.restore();
};

// 34 — Necdet aidat defteriyle merdivenden iner; Defne yolunu keser: "Benden önce oturan Selin nereye taşındı?"
S[34] = (ctx, s) => {
  O.kamera(ctx, s, { x: 720, y: 1160, z: 1.12 }, { x: 760, y: 1150, z: 1.2 });
  const adim = []; for (let i = 5; i >= 2; i--) adim.push([760 + i * 70 + 35, 1500 - (i + 1) * 64]);
  const f = kis(s.u / 1.0) * (adim.length - 1), k = Math.min(adim.length - 2, Math.floor(f)), fr = f - k;
  const nx = lerp(adim[k][0], adim[k + 1][0], fr), ny = lerp(adim[k][1], adim[k + 1][1], fr);
  const dur = s.u > 0.9;
  const kes = cikis(kis((s.u - 0.35) / 0.4));
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, onPlan: (c) => {
    Y.ayakta(c, 'NECDET', nx, ny, 0.8, { t: s.t, goz: s.goz('NECDET'), bakis: dur ? [-0.5, 0.3] : [-0.2, 0.5], don: -0.25, yuru: dur ? null : s.t * 8,
      ifade: { kasKalk: dur ? 0.5 : 0, korku: dur ? 0.2 : 0 }, kolL: 'yan', kolR: [10, -60], sonEl: (cc, eL, eR) => Y.aidatDefteri(cc, eR[0] - 10, eR[1] - 50, 0.7, 0.15) });
    Y.ayakta(c, 'DEFNE', lerp(500, 610, kes), 1650, 0.82, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE'), bakis: [0.65, -0.35], don: 0.3, ifade: { kas: 0.3 },
      kolL: 'yan', kolR: [lerp(7, 100, kes), lerp(3, -25, kes)] });
  } });
  gunIsik(ctx);
};

// 35 — Necdet yakın, terler: "Taşındı işte. Bir gece, eşyalarını bile almadan."
const sahanlikMerdivenB = () => O.onbellek('b01_sahanlikMB', (c) => { c.translate(540, 960); c.scale(1.5, 1.5); c.translate(-900, -1150); B.sahanlik(c, { t: 0, kapiNo: 9 }); isik(c, 900, 700, 900, '#ffe1a8', 0.2); }, W, H, 9);
S[35] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 930, z: 1.12 }, { ease: yumusak });
  ctx.drawImage(sahanlikMerdivenB(), 0, 0);
  const u = s.u, kac = Math.sin(u * 2.2) > 0.3 ? 1 : 0;
  Y.ayakta(ctx, 'NECDET', 540, 2350, 1.6, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: kac ? [0.7, 0.35] : [-0.45, 0.1], don: kac ? 0.15 : -0.1,
    ifade: { kas: 0.4, korku: 0.2 }, kolL: 'bel', kolR: 'yan', sonEl: (c, eL) => Y.aidatDefteri(c, eL[0] + 10, eL[1] - 60, 0.7, -0.2) });
  Y.ter(ctx, 700, 520, 1.4, kis((u - 0.4) / 1.6)); Y.ter(ctx, 380, 560, 1.2, kis((u - 1.9) / 1.6));
};

// 36 — Necdet aşağı kata iner, sırtını döner: "Siz kurallara uyun, yeter." Defne arkasından bakar
S[36] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1180, z: 1.1 }, { x: 520, y: 1200, z: 1.14 });
  const g = kis(s.u / s.d);
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, onPlan: (c) => {
    c.save(); c.beginPath(); c.rect(-800, -900, 2800, 1900 + 760 - 100 * kis((g - 0.55) / 0.45)); c.clip();
    Y.ayakta(c, 'NECDET', lerp(520, -120, g), lerp(1640, 1700, kis((g - 0.5) / 0.5)), 0.8, { t: s.t, yon: 'arka', yuru: s.t * 7, kolL: 'yan', kolR: 'yan' });
    c.restore();
  } });
  gunIsik(ctx);
  Y.ayakta(ctx, 'DEFNE', 920, 2380, 1.1, { t: s.t, yon: 'arka', kolL: 'yan', kolR: 'yan' });
};

// 37 — Posta kutusu 9: "SELİN AKSOY" — hâlâ dolu
S[37] = (ctx, s) => {
  O.kamera(ctx, s, { x: 700, y: 900, z: 2.0 }, { x: 720, y: 965, z: 3.0 }, { ease: ioCubic });
  B.hol(ctx, { dolu: true });
  isik(ctx, 300, 300, 900, '#fff1d0', 0.2);
  isik(ctx, 720, 965, 260, '#fff1d0', 0.1);
};

// 38 — Bodrum kapısı: kapı altından turuncu ışık sızar. Rıza: "Selin iyi kızdı. Bir kere unuttu."
S[38] = (ctx, s) => {
  O.kamera(ctx, s, { x: 620, y: 1060, z: 1.0 }, { x: 510, y: 1250, z: 1.55 }, { ease: yumusak, el: 0.6 });
  const sz = 0.85 + 0.15 * Math.sin(s.t * 3);
  B.bodrumKapi(ctx, { t: s.t, isik: 0.5, sizinti: sz });
  O.karartma(ctx, 0.1);
  isik(ctx, 510, 1530, 520, '#ff8a3a', 0.32 * sz); isik(ctx, 510, 1500, 200, '#ffc070', 0.35 * sz);
};

module.exports = S;

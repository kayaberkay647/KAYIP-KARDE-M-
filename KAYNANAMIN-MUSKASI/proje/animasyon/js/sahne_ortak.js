/* KAYNANAMIN MUSKASI — bölümler arası ortak sahne yardımcıları (karakter kısayolları, mekân + karakter kurulumları).
   Bölüm dosyalarından (bolum_XX.js) önce yüklenir. */
'use strict';
const Z = 'ZEYNEP', N = 'NERMIN', S = 'SELIN';
const MISAFIR = [0, 1, 2, 3, 4, 5].map(i => misafirTasarim(i));
const MISAFIR_YER = [[-246, 'misafir1'], [-200, 'misafir2'], [-154, 'misafir3'], [154, 'misafir4'], [200, 'misafir3'], [246, 'misafir2']];

/* ---------- yardımcılar ---------- */
const isikPencere = { dx: -0.6, dy: 0.5 }, isikMum = { dx: 0.4, dy: -0.7 }, isikAy = { dx: -0.8, dy: 0.3 };
const K = (x, y, z, r) => ({ x, y, z, r });
function oda(ctx, c, o = {}) { odaCiz(ctx, { t: c.T, lw: c.lw, ...o }); }
// Yatakta Zeynep: yat=1 başı yastıkta, yat=0 doğrulmuş
function yatakZeynep(ctx, c, o = {}, od = {}) {
  oda(ctx, c, od);
  const yat = o.yat ?? 1;
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -600, 800, 604); ctx.clip();
  kisi(ctx, Z, { x: 0, y: lerp(-2, 23, yat), otur: 1, kiyafet: 'gecelik', egim: lerp(0, 0.1, yat), golge: 0, isik: od.gece ? isikAy : isikPencere, ...o });
  ctx.restore();
  yorganCiz(ctx, { lw: c.lw }, lerp(-46, -70, yat), lerp(4, 0, yat));
}
function ayPerdesi(ctx, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 * a;
  const g = ctx.createLinearGradient(0, -260, 40, 40); g.addColorStop(0, '#b9c8ff'); g.addColorStop(1, 'rgba(185,200,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-58, -258); ctx.lineTo(58, -258); ctx.lineTo(120, 40); ctx.lineTo(-40, 40); ctx.closePath(); ctx.fill(); ctx.restore();
}
// Ayna yakın planı: yansımada Zeynep
function aynaYakin(ctx, c, o = {}) {
  desenliDuvar(ctx, -200, 200, -500, 300, '#ead6c0', '#d6bea2', 26, 'cicek', c.lw);
  const cx = 0, cy = -118, rx = 52, ry = 74;
  const fr = new Path2D(); fr.ellipse(cx, cy, rx + 9, ry + 9, 0, 0, TAU);
  boya(ctx, fr, '#b07a48', { r: '#8a5a34', dx: 3, dy: 0 }, KONTUR, c.lw);
  const cam = new Path2D(); cam.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  ctx.save(); ctx.clip(cam);
  ctx.fillStyle = '#d9c7b2'; ctx.fillRect(-200, -300, 400, 400);
  desenliDuvar(ctx, -200, 200, -300, -10, '#ddc8b0', '#ccb397', 26, 'cicek', c.lw);
  ctx.fillStyle = rgba('#fff5e0', 0.5); ctx.fillRect(28, -240, 50, 90);
  kisi(ctx, Z, { x: 0, y: 40, kiyafet: 'gecelik', isik: { dx: 0.7, dy: 0.5 }, ...o.z });
  ctx.fillStyle = rgba('#e8f0f2', 0.12); ctx.fillRect(-200, -300, 400, 400);
  ctx.fillStyle = rgba('#ffffff', 0.16); ctx.beginPath(); ctx.moveTo(cx - rx, cy - 10); ctx.lineTo(cx - 10, cy - ry); ctx.lineTo(cx + 8, cy - ry); ctx.lineTo(cx - rx, cy + 14); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = c.lw; ctx.stroke(cam);
  kutuCiz(ctx, -140, -8, 280, 10, '#a06c42', '#7d5232', c.lw, 2);
  kutuCiz(ctx, -132, 2, 264, 60, '#8f5e38', '#704628', c.lw, 1);
  const sise = new Path2D(); sise.roundRect(60, -26, 14, 20, 3); boya(ctx, sise, rgba('#e9b7c4', 0.9), null, KONTUR, c.lw);
}
function salon(ctx, c) { salonCiz(ctx, { t: c.T, lw: c.lw }); }
function misafirler(ctx, c, o = {}) {
  const t = c.T;
  MISAFIR_YER.forEach(([x, kiy], i) => {
    const T = MISAFIR[i];
    const alkis = (o.alkis ?? 1) * (0.5 + 0.5 * Math.cos(t * TAU * 1.85 + i * 0.7));
    const def = i === 1;
    const hedef = o.bakis ?? 0, bas = clamp((hedef - x) / 260, -0.75, 0.75);
    const r = kisi(ctx, T.ad, {
      T, x, y: -36, s: 0.95, otur: 1, kiyafet: kiy, golge: 0, isik: isikMum, bas, govde: bas * 0.4,
      ifade: o.ifade || (i % 2 ? 'mutlu' : 'gulumseme'),
      eller: def ? { sol: { x: -10, y: 26, on: true }, sag: { x: 12 + alkis * 4, y: 24 - alkis * 4, on: true } }
        : { sol: { x: -2 - 5 * alkis, y: 34, on: true }, sag: { x: 2 + 5 * alkis, y: 34, on: true } },
      agiz: { acik: 0.1 + 0.12 * Math.max(0, Math.sin(t * 3.1 + i)), sekil: 'A' },
    });
    if (def) { const p = new Path2D(); p.ellipse(r.el.sol[0] - 2, r.el.sol[1] - 8, 15, 15, 0, 0, TAU); boya(ctx, p, '#e9d2a2', { r: '#c9a970', dx: 2, dy: 0 }, KONTUR, c.lw); ctx.strokeStyle = '#7a4e30'; ctx.lineWidth = 2.6; ctx.stroke(p); }
  });
}
function zeynepKoltuk(ctx, c, o = {}) {
  return kisi(ctx, Z, { x: 0, y: -2, otur: 1, kiyafet: 'bindalli', duvak: 1, golge: 0, isik: isikMum,
    eller: { sol: { x: -6, y: 52, on: true }, sag: { x: 6, y: 52, on: true } }, ...o });
}
function selinYan(ctx, c, o = {}) {
  return kisi(ctx, S, { x: -66, y: 10, kiyafet: 'selin', golge: 0.15, isik: isikMum, bas: 0.25, ...o });
}
function nerminTepsi(ctx, c, o = {}) {
  const r = kisi(ctx, N, { kiyafet: 'nermin', isik: isikMum, eller: { sol: { x: -9, y: 40, on: true }, sag: { x: 9, y: 40, on: true } }, ...o });
  if (o.tepsi !== false) { const tx = (r.el.sol[0] + r.el.sag[0]) / 2, ty = (r.el.sol[1] + r.el.sag[1]) / 2 - 3; kinaTepsisi(ctx, tx, ty, o.s || 1, c.lw, c.T, o.kina ?? 1); }
  return r;
}
function kapidakiNermin(ctx, c, o = {}) {
  return kisi(ctx, N, { x: 194, y: -26, s: 0.97, kiyafet: 'nermin', golge: 0, isik: { dx: -0.4, dy: 0.5 }, ...o });
}
function omuzCanta(ctx, r, lw) { // elden sarkan çanta (sapı elde)
  const x = r.el.sag[0], y = r.el.sag[1] + 4;
  ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 6, y + 6); ctx.quadraticCurveTo(x, y - 6, x + 6, y + 6); ctx.stroke();
  const p = new Path2D(); p.roundRect(x - 11, y + 5, 22, 18, 4); boya(ctx, p, '#5a3a24', { r: '#3e2616', dx: 2, dy: 0 }, KONTUR, lw);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = '#b8873e'; ctx.lineWidth = 0.8; for (let i = -8; i <= 8; i += 5.5) { ctx.beginPath(); ctx.moveTo(x + i, y + 9); ctx.lineTo(x + i + 2.7, y + 12); ctx.lineTo(x + i, y + 15); ctx.lineTo(x + i - 2.7, y + 12); ctx.closePath(); ctx.stroke(); } ctx.restore();
}
// konuşurken el hareketi (jest): genlik a, eller tabanı e
const jest = (t, a, faz = 0) => a * (0.5 + 0.5 * Math.sin(t * 5.3 + faz)) * (0.6 + 0.4 * Math.sin(t * 1.7 + faz));


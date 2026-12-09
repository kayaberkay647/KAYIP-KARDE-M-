// YAYLADA AYAK İZİ — mum boya çizim yardımcıları (bitiş kartı)
const C = require('./cekirdek');
const { W, H, tohum, kis, lerp, cikis, yumusak, rgba } = C;

function kismi(pts, f) {
  if (f >= 1) return pts;
  if (f <= 0) return [];
  let L = 0; const d = [0];
  for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(L); }
  const hedef = L * f, out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (d[i] <= hedef) out.push(pts[i]);
    else { const g = (hedef - d[i - 1]) / (d[i] - d[i - 1]); out.push([lerp(pts[i - 1][0], pts[i][0], g), lerp(pts[i - 1][1], pts[i][1], g)]); break; }
  }
  return out;
}
function incele(pts, adim = 8) { // çizgiyi sık noktalara böl
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / adim)); for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }
  out.push(pts[pts.length - 1]); return out;
}
function mum(ctx, pts, f, renk, lw, seed) {
  const p = kismi(incele(pts), f); if (p.length < 2) return;
  ctx.save(); ctx.strokeStyle = renk; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let k = 0; k < 3; k++) {
    const r = tohum(seed * 31 + k * 977);
    ctx.globalAlpha = [0.85, 0.5, 0.35][k]; ctx.lineWidth = lw * [1, 0.7, 1.3][k];
    ctx.beginPath(); p.forEach(([x, y], i) => { const jx = x + (r() - 0.5) * lw * 0.5, jy = y + (r() - 0.5) * lw * 0.5; i ? ctx.lineTo(jx, jy) : ctx.moveTo(jx, jy); }); ctx.stroke();
  }
  ctx.restore();
}
function tara(ctx, poly, f, renk, aralik, seed, a = 0.7) { // aşağıdan yukarı taranarak dolan
  if (f <= 0) return;
  const xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]);
  const y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs) - 200 - (y1 - y0) * 0.5, x1 = Math.max(...xs) + 200;
  ctx.save(); ctx.clip(C.cokgen(poly)); ctx.beginPath(); ctx.rect(x0, y1 - (y1 - y0) * f - 4, x1 - x0, (y1 - y0) * f + 8); ctx.clip();
  const r = tohum(seed); ctx.strokeStyle = renk; ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (let x = x0; x < x1; x += aralik) { ctx.lineWidth = aralik * (0.9 + r() * 0.5); ctx.beginPath(); ctx.moveTo(x + r() * 4, y1 + 10); ctx.lineTo(x + (y1 - y0) * 0.5 + r() * 6, y0 - 10); ctx.stroke(); }
  ctx.restore();
}

module.exports = { mum, tara, kismi, incele };

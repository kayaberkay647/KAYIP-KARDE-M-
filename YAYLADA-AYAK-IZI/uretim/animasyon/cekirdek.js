// YAYLADA AYAK İZİ — çizim çekirdeği: yardımcılar, şekiller, renk, doku, fontlar
const { createCanvas, GlobalFonts, Path2D } = require('@napi-rs/canvas');
const path = require('path');

const W = 1080, H = 1920;
const KONTUR = '#3a2a22';

// ---------- matematik ----------
const kis = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const yumusak = (t) => { t = kis(t); return t * t * (3 - 2 * t); };
const ioCubic = (t) => { t = kis(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const cikis = (t) => { t = kis(t); return 1 - Math.pow(1 - t, 3); };
const giris = (t) => { t = kis(t); return t * t * t; };
const aralik = (t, a, b) => kis((t - a) / (b - a));
function tohum(s) { // mulberry32
  let a = s >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gurultu1 = (x) => { // yumuşak 1B gürültü
  const i = Math.floor(x), f = x - i;
  const h = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  return lerp(h(i), h(i + 1), yumusak(f)) * 2 - 1;
};

// ---------- renk ----------
function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function rgb2hex([r, g, b]) { return '#' + [r, g, b].map(v => Math.round(kis(v, 0, 255)).toString(16).padStart(2, '0')).join(''); }
const karis = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => lerp(v, B[i], t))); };
const koyu = (c, t = 0.2) => karis(c, '#1e1418', t);
const acik = (c, t = 0.2) => karis(c, '#ffffff', t);
const rgba = (c, a) => { const [r, g, b] = hex2rgb(c); return `rgba(${r},${g},${b},${a})`; };

// ---------- çizim ----------
function P() { return new Path2D(); }
function yuvarlakDik(x, y, w, h, r) { const p = P(); r = Math.min(r, w / 2, h / 2); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p; }
function elips(x, y, rx, ry, rot = 0) { const p = P(); p.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); return p; }
function cokgen(pts, kapali = true) { const p = P(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (kapali) p.closePath(); return p; }
// Catmull-Rom → kapalı/açık yumuşak eğri
function egri(pts, kapali = true, gerg = 0.5) {
  const p = P(); const n = pts.length; if (n < 2) return p;
  const al = (i) => kapali ? pts[(i + n) % n] : pts[kis(i, 0, n - 1)];
  p.moveTo(pts[0][0], pts[0][1]);
  const son = kapali ? n : n - 1;
  for (let i = 0; i < son; i++) {
    const p0 = al(i - 1), p1 = al(i), p2 = al(i + 1), p3 = al(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) * gerg / 3, p1[1] + (p2[1] - p0[1]) * gerg / 3];
    const c2 = [p2[0] - (p3[0] - p1[0]) * gerg / 3, p2[1] - (p3[1] - p1[1]) * gerg / 3];
    p.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1]);
  }
  if (kapali) p.closePath();
  return p;
}
// dolgu + iç gölge + kontur
function sekil(ctx, yol, dolgu, o = {}) {
  ctx.save();
  ctx.fillStyle = dolgu; ctx.fill(yol);
  if (o.golge) { ctx.save(); ctx.clip(yol); o.golge(ctx); ctx.restore(); }
  if (o.kontur !== false) {
    ctx.lineWidth = o.lw || 5; ctx.strokeStyle = o.kontur || KONTUR; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke(yol);
  }
  ctx.restore();
}
// kalın çizgi uzuv: önce kontur, sonra dolgu
function uzuv(ctx, pts, gen, renk, lw = 5, kontur = KONTUR) {
  const p = P(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y));
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = kontur; ctx.lineWidth = gen + lw * 2; ctx.stroke(p);
  ctx.strokeStyle = renk; ctx.lineWidth = gen; ctx.stroke(p);
  ctx.restore();
}
function cizgi(ctx, pts, lw, renk, egik = false) {
  const p = egik ? egri(pts, false) : cokgen(pts, false);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = renk; ctx.lineWidth = lw; ctx.stroke(p); ctx.restore();
}
function dogrusalGrad(ctx, x0, y0, x1, y1, duraklar) { const g = ctx.createLinearGradient(x0, y0, x1, y1); duraklar.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function radyalGrad(ctx, x, y, r0, r1, duraklar) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); duraklar.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function isik(ctx, x, y, r, renk, a = 0.5, mod = 'screen') { // yumuşak ışık lekesi
  ctx.save(); ctx.globalCompositeOperation = mod; ctx.fillStyle = radyalGrad(ctx, x, y, 0, r, [[0, rgba(renk, a)], [1, rgba(renk, 0)]]);
  ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}

// ---------- doku ----------
let _gren = null;
function gren() {
  if (_gren) return _gren;
  const c = createCanvas(512, 512), x = c.getContext('2d'); const img = x.createImageData(512, 512); const r = tohum(7);
  for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (r() - 0.5) * 90; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  x.putImageData(img, 0, 0); _gren = c; return c;
}
let _kagit = null;
function kagitDoku() { // hafif lifli kağıt dokusu (yarı saydam)
  if (_kagit) return _kagit;
  const c = createCanvas(1080, 1920), x = c.getContext('2d'); const r = tohum(21);
  for (let i = 0; i < 2600; i++) {
    const px = r() * 1080, py = r() * 1920, l = 6 + r() * 26, a = r() * Math.PI;
    x.strokeStyle = r() < 0.5 ? 'rgba(90,70,50,0.05)' : 'rgba(255,255,255,0.06)'; x.lineWidth = 1 + r() * 1.5;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  _kagit = c; return c;
}

// ---------- fontlar ----------
let _font = false;
function fontlar() {
  if (_font) return; _font = true;
  const cx = '/usr/share/fonts/truetype/crosextra/';
  GlobalFonts.registerFromPath(cx + 'Caladea-Bold.ttf', 'AltyaziSerif');
  GlobalFonts.registerFromPath(cx + 'Caladea-BoldItalic.ttf', 'AltyaziSerif');
  GlobalFonts.registerFromPath(cx + 'Caladea-Regular.ttf', 'Serif2');
  GlobalFonts.registerFromPath(cx + 'Caladea-Bold.ttf', 'Serif2');
  GlobalFonts.registerFromPath(cx + 'Carlito-Bold.ttf', 'Sans2');
  GlobalFonts.registerFromPath(cx + 'Carlito-Regular.ttf', 'Sans2');
  GlobalFonts.registerFromPath(path.join(__dirname, 'fontlar', 'PatrickHand.ttf'), 'ElYazisi');
}

module.exports = {
  W, H, KONTUR, kis, lerp, yumusak, ioCubic, cikis, giris, aralik, tohum, gurultu1,
  hex2rgb, rgb2hex, karis, koyu, acik, rgba, P, yuvarlakDik, elips, cokgen, egri, sekil, uzuv, cizgi,
  dogrusalGrad, radyalGrad, isik, gren, kagitDoku, fontlar, createCanvas,
};

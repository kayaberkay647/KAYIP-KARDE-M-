/* ANNESİNİN KUZUSU — çekirdek yardımcılar (İLK EVİM motorundan)
   Sahne (stage) koordinatı: 1080x1920. Karakterler "cm" biriminde çizilir, s ile ölçeklenir. */
'use strict';
// SURE: kurgulanmış videonun süresi (veri/harita.js); ESKI_SURE: sahnelerin tanımlı olduğu ham zaman çizelgesi
const W = 1080, H = 1920, FPS = 30, SURE = 81.0, ESKI_SURE = SURE, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = k => k * k * (3 - 2 * k);
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eo = k => 1 - Math.pow(1 - k, 3);
const ei = k => k * k * k;
const sio = k => -(Math.cos(Math.PI * k) - 1) / 2;
const geri = k => { const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }; // hafif taşma
function hash(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gur(t, s = 0) { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hash(i + s * 57.3) * 2 - 1, hash(i + 1 + s * 57.3) * 2 - 1, u); }
function gur2(t, s = 0) { return gur(t, s) * 0.65 + gur(t * 2.3, s + 9) * 0.35; }
// darbe: t0 anında 0→1→0 (sure boyunca)
const darbe = (t, t0, sure) => { const k = (t - t0) / sure; return k < 0 || k > 1 ? 0 : Math.sin(Math.PI * k); };

// Anahtar kare: anim(t, [[t0, v0], [t1, v1, easing?], ...]). v sayı, dizi ya da nesne olabilir.
function anim(t, keys, e = sio) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b[0]) {
      const k = (b[2] || e)(seg(t, a[0], b[0]));
      if (Array.isArray(a[1])) return a[1].map((v, j) => lerp(v, b[1][j], k));
      if (typeof a[1] === 'object') { const o = {}; for (const q in a[1]) o[q] = lerp(a[1][q], b[1][q] ?? a[1][q], k); return o; }
      return lerp(a[1], b[1], k);
    }
  }
  return keys[keys.length - 1][1];
}

// --- renkler ---
function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgb2hex(c) { return '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''); }
function karis(a, b, k) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => lerp(v, B[i], k))); }
function rgba(h, a) { const c = hex2rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }
const koyu = (h, k) => karis(h, '#1a1020', k), acik = (h, k) => karis(h, '#fff8ee', k);

// --- tuval yardımcıları ---
function tuval(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function cokgen(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
// Path2D'yi dolgu + yumuşak gölge + kontur ile boyar. golge: {r: renk, dx, dy}
function boya(ctx, p, dolgu, golge, kontur, lw) {
  ctx.fillStyle = dolgu; ctx.fill(p);
  if (golge) {
    ctx.save(); ctx.clip(p);
    ctx.fillStyle = golge.r; ctx.fill(p);
    ctx.translate(-golge.dx, -golge.dy); ctx.fillStyle = dolgu; ctx.fill(p);
    ctx.restore();
  }
  if (kontur && lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = kontur; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(p); }
}
// dikey degrade dolgu
function degrade(ctx, x0, y0, x1, y1, duraklar) { const g = ctx.createLinearGradient(x0, y0, x1, y1); for (const [k, r] of duraklar) g.addColorStop(k, r); return g; }
function isikTopu(ctx, x, y, r, renk, a, mod = 'lighter') {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = mod;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(renk, a)); g.addColorStop(.35, rgba(renk, a * .45)); g.addColorStop(1, rgba(renk, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function yuvarlakDik(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
// yumuşak zemin gölgesi
function zeminGolge(ctx, x, y, rx, ry, a = 0.25) {
  ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
  g.addColorStop(0, `rgba(40,20,20,${a})`); g.addColorStop(1, 'rgba(40,20,20,0)');
  ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rx, 0, TAU); ctx.fill(); ctx.restore();
}

// --- 2B kamera: odak (x,y) ekranın ortasına, z yakınlaştırma ---
function kamera2B(ctx, k) {
  const ox = k.ox ?? W / 2, oy = k.oy ?? H / 2;
  ctx.translate(ox, oy); if (k.r) ctx.rotate(k.r); ctx.scale(k.z, k.z); ctx.translate(-k.x, -k.y);
}
// el kamerası titreşimi (hafif, yaşayan kamera)
function elKamera(t, g = 1, s = 0) { return { dx: gur2(t * 0.35, s) * 5 * g, dy: gur2(t * 0.3, s + 4) * 4 * g, r: gur(t * 0.25, s + 7) * 0.003 * g }; }

// --- kağıt dokusu + gren (önceden üretilir) ---
let KAGIT = null; const GREN = [];
function dokuHazirla() {
  KAGIT = tuval(1080, 1920);
  const g = KAGIT.getContext('2d'), d = g.createImageData(1080, 1920), r = rng(42);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - 0.5) * 34; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
  // lifler
  g.globalAlpha = 0.07; g.lineWidth = 1;
  for (let i = 0; i < 1400; i++) {
    const x = r() * 1080, y = r() * 1920, a = r() * TAU, l = 6 + r() * 26;
    g.strokeStyle = r() < 0.5 ? '#000' : '#fff';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  // geniş lekeler
  g.globalAlpha = 1;
  for (let i = 0; i < 90; i++) { const x = r() * 1080, y = r() * 1920, rr = 60 + r() * 240; const gg = g.createRadialGradient(x, y, 0, x, y, rr); const v = r() < 0.5 ? 0 : 255; gg.addColorStop(0, `rgba(${v},${v},${v},0.035)`); gg.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gg; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  for (let n = 0; n < 4; n++) {
    const c = tuval(360, 360), gg = c.getContext('2d'), dd = gg.createImageData(360, 360), rr = rng(n * 977 + 13);
    for (let i = 0; i < dd.data.length; i += 4) { const v = rr() * 255; dd.data[i] = dd.data[i + 1] = dd.data[i + 2] = v; dd.data[i + 3] = 255; }
    gg.putImageData(dd, 0, 0); GREN.push(c);
  }
}
function kagitDokusu(ctx, a = 0.22) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(KAGIT, 0, 0); ctx.restore();
}
function gren(ctx, t, a) {
  if (a <= 0) return;
  const c = GREN[Math.floor(t * FPS) % GREN.length];
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay';
  const ox = Math.floor(hash(Math.floor(t * FPS)) * 360), oy = Math.floor(hash(Math.floor(t * FPS) + 3) * 360);
  for (let x = -ox; x < W; x += 360) for (let y = -oy; y < H; y += 360) ctx.drawImage(c, x, y);
  ctx.restore();
}
function vinyet(ctx, a, renk = '#000', ic = 0.42) {
  if (a <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(W / 2, H * 0.47, Math.min(W, H) * ic, W / 2, H / 2, Math.hypot(W, H) * 0.56);
  g.addColorStop(0, rgba(renk, 0)); g.addColorStop(1, rgba(renk, a));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
// Renk düzeni: tüm kareye çarpma + ekran katmanı
function renkDuzeni(ctx, carp, carpA, ekran, ekranA) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (carp && carpA > 0) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = carpA; ctx.fillStyle = carp; ctx.fillRect(0, 0, W, H); }
  if (ekran && ekranA > 0) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = ekranA; ctx.fillStyle = ekran; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
// Toz zerrecikleri (ışık huzmesinde süzülen)
function tozlar(ctx, t, x0, y0, w, h, n, renk = '#fff4d6', a = 0.5, tohum = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const r1 = hash(i * 13.1 + tohum), r2 = hash(i * 7.7 + tohum * 3), r3 = hash(i * 3.3 + tohum * 5);
    const x = x0 + ((r1 * w + gur(t * 0.12, i + tohum) * 40 + t * (6 + r3 * 8)) % w + w) % w;
    const y = y0 + ((r2 * h - t * (4 + r3 * 7) + gur(t * 0.1, i + 50 + tohum) * 30) % h + h) % h;
    const rr = 1.2 + r3 * 2.8, al = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + r1) + i)));
    ctx.fillStyle = rgba(renk, al); ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

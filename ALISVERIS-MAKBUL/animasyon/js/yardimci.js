// ALIŞVERİŞ YAPANI MAKBUL — yardımcılar: matematik, renk, eğri yollar, kalın çizgiler
const W = 1080, H = 1920;
const sinirla = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const kar = (a, b, u) => a + (b - a) * u;
const yumusak = x => { x = sinirla(x); return x * x * (3 - 2 * x); };
const aralik = (t, a, b) => sinirla((t - a) / (b - a));
const zarfAc = (t, a, b, giris = 0.15, cikis = 0.15) => Math.min(yumusak((t - a) / giris), yumusak((b - t) / cikis));
const geriAt = x => { const c = 1.9; x = sinirla(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const derece = d => d * Math.PI / 180;
const uzaklik = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// tekrarlanabilir sözde rastgele (kare kare titremesin)
function rastgele(tohum) { let s = tohum >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function gurultu1(x, tohum = 0) {           // pürüzsüz 1B gürültü
  const i = Math.floor(x), f = x - i;
  const h = n => { const s = Math.sin((n + tohum * 57.31) * 127.1) * 43758.5453; return s - Math.floor(s); };
  return kar(h(i), h(i + 1), f * f * (3 - 2 * f)) * 2 - 1;
}

function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function renkKar(a, b, u) { const x = hex2rgb(a), y = hex2rgb(b); return `rgb(${x.map((v, i) => Math.round(kar(v, y[i], u))).join(',')})`; }
function hexKar(a, b, u) { const x = hex2rgb(a), y = hex2rgb(b); return '#' + x.map((v, i) => Math.round(kar(v, y[i], u)).toString(16).padStart(2, '0')).join(''); }
function rgba(h, a) { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; }

// Catmull-Rom → Bezier: noktalardan geçen yumuşak yol
function egriYol(ctx, p, kapali = false, gerg = 1) {
  const n = p.length; if (n < 2) return;
  const P = i => kapali ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  ctx.moveTo(p[0][0], p[0][1]);
  const son = kapali ? n : n - 1;
  for (let i = 0; i < son; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const k = gerg / 6;
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k,
      p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
  }
  if (kapali) ctx.closePath();
}
function duzYol(ctx, p, kapali = true) { ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); if (kapali) ctx.closePath(); }

function boya(ctx, dolgu, cizgi, kalinlik) {
  if (dolgu) { ctx.fillStyle = dolgu; ctx.fill(); }
  if (cizgi && kalinlik > 0) { ctx.strokeStyle = cizgi; ctx.lineWidth = kalinlik; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}

// değişken kalınlıklı yol (kol yeni, parmak): çokgen olarak döner
function kalinCokgen(p, gen) {
  const n = p.length, sol = [], sag = [];
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const w = gen[i] / 2;
    sol.push([p[i][0] - dy * w, p[i][1] + dx * w]); sag.push([p[i][0] + dy * w, p[i][1] - dx * w]);
  }
  return { sol, sag };
}
function kalinYol(ctx, p, gen, yuvarlakUc = true) {
  const { sol, sag } = kalinCokgen(p, gen);
  const n = p.length;
  ctx.moveTo(sol[0][0], sol[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(sol[i][0], sol[i][1]);
  if (yuvarlakUc) {
    const a = Math.atan2(p[n - 1][1] - p[n - 2][1], p[n - 1][0] - p[n - 2][0]);
    ctx.arc(p[n - 1][0], p[n - 1][1], gen[n - 1] / 2, a + Math.PI / 2, a - Math.PI / 2, true);
  } else ctx.lineTo(sag[n - 1][0], sag[n - 1][1]);
  for (let i = n - 2; i >= 0; i--) ctx.lineTo(sag[i][0], sag[i][1]);
  if (yuvarlakUc) {
    const a = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]);
    ctx.arc(p[0][0], p[0][1], gen[0] / 2, a - Math.PI / 2, a + Math.PI / 2, true);
  }
  ctx.closePath();
}

// kumaş / sıva dokusu için küçük desen tuvalleri
function desenOlustur(boyut, ciz) {
  const c = document.createElement('canvas'); c.width = c.height = boyut;
  ciz(c.getContext('2d'), boyut); return c;
}

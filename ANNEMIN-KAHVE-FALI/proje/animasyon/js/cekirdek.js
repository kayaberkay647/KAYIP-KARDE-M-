// SOFRADA BİR KİŞİ FAZLA — animasyon çekirdeği: matematik, zaman izleri, çizim yardımcıları, doku ve ışık.
const W = 1080, H = 1920, FPS = 30;
const OUT = '#3a2622';                                   // tüm çizgi işleri için sıcak koyu kahve

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeIO = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeIn = t => { t = clamp(t); return t * t * t; };
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }

// Anahtar kare izi: keys = [[t, değer], ...]; değer sayı ya da sayı dizisi. Aralık içinde yumuşak geçiş.
function trk(t, keys, ez = smooth) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const a = keys[i - 1], b = keys[i], u = ez((t - a[0]) / (b[0] - a[0] || 1e-6));
      return Array.isArray(a[1]) ? a[1].map((v, k) => lerp(v, b[1][k], u)) : lerp(a[1], b[1], u);
    }
  }
  return keys[keys.length - 1][1];
}

// renk
function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mixc(a, b, t) { const x = hex(a), y = hex(b); return `rgb(${Math.round(lerp(x[0], y[0], t))},${Math.round(lerp(x[1], y[1], t))},${Math.round(lerp(x[2], y[2], t))})`; }
function rgba(c, a) { const x = hex(c); return `rgba(${x[0]},${x[1]},${x[2]},${a})`; }
function shade(c, k) { const x = hex(c); const f = v => Math.round(clamp(v * k, 0, 255)); return `rgb(${f(x[0])},${f(x[1])},${f(x[2])})`; }

// yol yardımcıları
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(rx, .01), Math.max(ry, .01), rot, 0, Math.PI * 2); }
function fillStroke(c, fill, lw, stroke = OUT) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
function poly(c, pts, close = true) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); }

// tuval oluşturma
function tuval(w, h) { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; }

// ışık/doku önbelleği
let _gren = null, _vin = null;
function grenDoku() {
  if (_gren) return _gren; const k = tuval(256, 256), c = k.getContext('2d'), id = c.createImageData(256, 256), r = rng(7);
  for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  c.putImageData(id, 0, 0); return _gren = k;
}
function vinyet() {
  if (_vin) return _vin; const k = tuval(W, H), c = k.getContext('2d');
  const g = c.createRadialGradient(W / 2, H * .46, H * .22, W / 2, H * .5, H * .72);
  g.addColorStop(0, 'rgba(20,10,5,0)'); g.addColorStop(.6, 'rgba(20,10,5,.16)'); g.addColorStop(1, 'rgba(10,5,3,.55)');
  c.fillStyle = g; c.fillRect(0, 0, W, H); return _vin = k;
}

// zaman çizelgesi erişimi
const Z = window.ZAMAN || { satirlar: [], toplam: 150, hikaye_son: 141.3 };
const SATIR = {}; Z.satirlar.forEach(s => SATIR[s.id] = s);
// 'L05' → konuşma başlangıcı, 'L05.end' → bitişi, 'L05.k2' → 2. kelimenin başı, 'L05.p1' → 1. altyazı cümlesi
function T(ref, dt = 0) {
  const m = /^(L\d\d)(?:\.(end|k(\d+)|p(\d+)))?$/.exec(ref); const s = SATIR[m[1]]; let t = s.t0;
  if (m[2] === 'end') t = s.t1; else if (m[3]) t = s.kelimeler[+m[3]].t0; else if (m[4]) t = s.cumleler[+m[4]].t0;
  return t + dt;
}

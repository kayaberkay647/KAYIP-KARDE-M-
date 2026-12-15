// SALI GÜNÜNÜN GEREKSİZLİĞİ — kare oluşturma
const ANA = document.getElementById('c');
const ctx = ANA.getContext('2d');
const KARELER = HAREKET.kareler, FPS = HAREKET.fps, SURE = HAREKET.sure;
let ARKA = null, ALTYAZI_ACIK = true;

function karistir(a, b, u) {
  if (typeof a === 'number') return a + (b - a) * u;
  if (Array.isArray(a)) return a.map((x, i) => karistir(x, b[i], u));
  if (a && typeof a === 'object') { const o = {}; for (const k in a) o[k] = karistir(a[k], b[k], u); return o; }
  return u < 0.5 ? a : b;
}
function kareAl(t) {
  const f = sinirla(t * FPS, 0, KARELER.length - 1);
  const i = Math.floor(f), j = Math.min(i + 1, KARELER.length - 1);
  return karistir(KARELER[i], KARELER[j], f - i);
}

const AGIZ_SEKIL = {
  A: { gen: 0.30, yuk: 1.0, yuv: 0.0, dis: 0.6 }, E: { gen: 0.32, yuk: 0.75, yuv: 0.0, dis: 0.85 },
  I: { gen: 0.33, yuk: 0.5, yuv: 0.0, dis: 1.0 }, O: { gen: 0.20, yuk: 0.95, yuv: 0.8, dis: 0.3 },
  U: { gen: 0.15, yuk: 0.7, yuv: 1.0, dis: 0.1 }, M: { gen: 0.26, yuk: 0.1, yuv: 0.0, dis: 0.0 },
  '-': { gen: 0.28, yuk: 1.0, yuv: 0.1, dis: 0.5 },
};
function agizParam(t, f) {
  const o = { gen: 0, yuk: 0, yuv: 0, dis: 0 }; let top = 0;
  for (const [d, w] of [[-2, 0.15], [-1, 0.25], [0, 0.4], [1, 0.2]]) {
    const i = sinirla(Math.round(t * FPS) + d, 0, KARELER.length - 1);
    const s = AGIZ_SEKIL[KARELER[i].agiz.sekil] || AGIZ_SEKIL['-'];
    for (const k in o) o[k] += s[k] * w; top += w;
  }
  for (const k in o) o[k] /= top;
  // videodaki yuvarlak dudak (o/u) bilgisi
  o.yuv = Math.max(o.yuv, sinirla((f.bas.yuvarlak - 0.25) / 0.5) * 0.7 * f.yuzGorunur);
  o.acik = f.agiz.acik;
  return o;
}

function sarsinti(t) {
  let x = 0, y = 0;
  for (const [t0, g] of [[3.84, 16], [4.20, 22], [12.12, 12], [6.62, 6]]) {
    const d = t - t0; if (d < 0 || d > 0.45) continue;
    const a = g * Math.exp(-d * 9);
    x += Math.sin(d * 95) * a; y += Math.cos(d * 83) * a * 0.7;
  }
  return [x, y];
}

function kare(t) {
  t = sinirla(t, 0, SURE - 1e-3);
  const f = kareAl(t), onc = t >= 1 / FPS ? kareAl(t - 1 / FPS) : null;
  f._agiz = agizParam(t, f);
  const e = ifadeHesapla(t, f);
  const K = basKur(f.bas);
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  const [sx, sy] = sarsinti(t);
  ctx.translate(sx, sy); ctx.scale(1.02, 1.02); ctx.translate(-W * 0.01, -H * 0.01);
  arkaplanCiz(ctx, t, ARKA);
  yakaArkaCiz(ctx, f, K);
  boyunCiz(ctx, f, K);
  govdeCiz(ctx, f, K, t);
  basCiz(ctx, f, K, e, t);
  kolCiz(ctx, f.kollar.A, onc && onc.kollar.A, -1, t);
  kolCiz(ctx, f.kollar.B, onc && onc.kollar.B, 1, t);
  ctx.restore();
  // vinyet
  const v = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.35, W / 2, H * 0.55, H * 0.75);
  v.addColorStop(0, 'rgba(30,15,10,0)'); v.addColorStop(1, 'rgba(30,15,10,0.28)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  baslikCiz(ctx, t);
  if (ALTYAZI_ACIK) balonCiz(ctx, t, K.tuval(0, 0.29));
}

async function hazirla() {
  await Promise.all(['800 70px "Baloo 2"', '700 70px "Baloo 2"'].map(f => document.fonts.load(f, 'Salı gününün ğüşçöı')));
  ARKA = arkaplanOlustur();
}

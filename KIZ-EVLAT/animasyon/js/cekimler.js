// KIZ EVLAT — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.k…

// ---------------------------------------------------------------- yardımcılar
const kareNo = t => Math.min(SES.acik.length - 1, Math.max(0, Math.round(t * SES.fps)));
function sesAgiz(t, carp = 1) { const i = kareNo(t); return { acik: sinirla(SES.acik[i] * carp), sekil: SES.sekil[i] }; }
// alıntılanan söz (ör. kadının "Allah'a emanet ol"u): amcanın sesinden ağız, yalnız o aralıkta
function alintiAgiz(t, a, b) { if (t < a || t > b) return { acik: 0 }; const i = kareNo(t); return { acik: sinirla(SES.acik[i] * 1.1), sekil: SES.sekil[i] }; }
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const gecis = (t, a, b) => yumusak(aralik(t, a, b));
const karN = (a, b, u) => a.map((v, i) => kar(v, b[i], u));

function kisi(x, zemin, R, t, faz = 0, cocuk = 1) {
  return {
    x, y: zemin - (1 + 4.89 * cocuk) * R, R, basEgim: Math.sin(t * 0.9 + faz) * 2, basY: 0, don: 0, cocuk,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 },
    kirp: ((t + faz * 1.37) % 3.6) < 0.11, elA: [-1.05, 3.3], elB: [1.05, 3.3],
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
function yuru(p, t, hiz, genlik) {
  const f = t * Math.PI * 2 * hiz, s = Math.sin(f);
  p.bacak = { A: [-0.5, 5.55 - 0.22 * Math.max(0, s) * genlik], B: [0.5, 5.55 - 0.22 * Math.max(0, -s) * genlik] };
  p.egim = (p.egim || 0) + 2 * s * genlik; p.y -= 0.05 * p.R * Math.abs(s) * genlik;
  p.elA = karN(p.elA, [-1.05 - 0.15 * s, 3.25], genlik); p.elB = karN(p.elB, [1.05 - 0.15 * s, 3.25], genlik);
}
const kalpler = (ctx, x, y, t, t0, alfa = 1) => {          // yavaşça yükselen kalpler
  if (t < t0) return;
  for (let k = 0; k < 4; k++) { const u = ((t - t0) * 0.45 + k / 4) % 1; kalp(ctx, x + Math.sin(u * 5 + k) * 40 + (k - 1.5) * 50, y - u * 260, 46 - k * 4, alfa * Math.sin(u * Math.PI), (k - 1.5) * 8); }
};

const gul = (p, t, g = 1, faz = 0) => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: (0.22 + 0.1 * Math.sin(t * 11 + faz)) * g, sekil: 'A', gulum: 0.9 }; p.basY = (p.basY || 0) + 0.025 * g * Math.sin(t * 9 + faz); p.kas = { yuk: 0.5, kiz: 0 }; };
function oturan(x, oturak, R, t, faz) { const p = kisi(x, 0, R, t, faz); p.y = oturak - 3.3 * R; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; return p; }
// zaman aralıklı kol pozu: [a, b, hedefA|null, hedefB|null, aciA, aciB, tipA, tipB]
function kolProgrami(p, t, liste) {
  for (const [a, b, hA, hB, aA, aB, tA, tB] of liste) {
    const g = gecis(t, a, a + 0.3) * (1 - gecis(t, b - 0.3, b)); if (g <= 0) continue;
    if (hA) { p.elA = karN(p.elA, hA, g); if (g > 0.4) { p.elTipA = tA || 'acik'; if (aA !== undefined && aA !== null) p.elAciA = derece(aA); } }
    if (hB) { p.elB = karN(p.elB, hB, g); if (g > 0.4) { p.elTipB = tB || 'acik'; if (aB !== undefined && aB !== null) p.elAciB = derece(aB); } }
  }
}

function oturanC(x, oturak, R, t, faz, cocuk = 1) { const p = kisi(x, 0, R, t, faz, cocuk); p.y = oturak - 3.3 * R * cocuk; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; return p; }
const korku = (p, t, bak = [0.8, 0]) => { p.goz = { tip: 'genis', bak }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0.08, sekil: 'O', gulum: -0.35 }; p.basY = (p.basY || 0) - 0.03; };

// @@ÖZEL
// ---------------------------------------------------------------- renk tonu, kâğıt dokusu, başlık
function dokulariHazirla() {
  const r = rastgele(91), c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'), im = g.createImageData(540, 960); for (let i = 0; i < im.data.length; i += 4) { const v = 117 + r() * 22; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0);
  const l = document.createElement('canvas'); l.width = 540; l.height = 960; const lg = l.getContext('2d'), r2 = rastgele(17); for (let i = 0; i < 300; i++) { const x = r2() * 540, y = r2() * 960, s = 6 + r2() * 50; lg.fillStyle = r2() < 0.5 ? `rgba(255,255,255,${0.03 + r2() * 0.06})` : `rgba(0,0,0,${0.03 + r2() * 0.06})`; lg.beginPath(); lg.ellipse(x, y, s, s * (0.6 + r2() * 0.6), r2() * 3, 0, 7); lg.fill(); } g.filter = 'blur(5px)'; g.drawImage(l, 0, 0); g.filter = 'none'; DOKU.grein = c;
}
function tonDegeri() { return ['#ffbf98', 0.1]; }
function tonla(ctx, s) { if (!s || !s[1]) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgba(s[0], s[1]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
function sonKat(ctx, t) {
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.16; ctx.drawImage(DOKU.grein, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.36, W / 2, H * 0.5, H * 0.8); v.addColorStop(0, 'rgba(92,40,62,0)'); v.addColorStop(1, 'rgba(92,40,62,0.32)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (t < 3.4) baslik(ctx, t);
  const s = yumusak(aralik(t, 24.28, 24.7)); if (s > 0) { ctx.save(); const g = ctx.createRadialGradient(540, 900, 60, 540, 900, 500 + 1300 * s); g.addColorStop(0, `rgba(255,250,232,${0.96 * s})`); g.addColorStop(0.5, `rgba(255,236,200,${0.82 * s})`); g.addColorStop(1, `rgba(255,214,190,${0.5 * s * s})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const b = 1 - yumusak(aralik(t, 0, 0.3)); if (b > 0) { ctx.fillStyle = `rgba(255,240,224,${0.55 * b})`; ctx.fillRect(0, 0, W, H); }
}
function baslik(ctx, t) {                       // açılış cümlesi: sözle birlikte belirir
  const c = 1 - yumusak(aralik(t, 2.84, 3.1)); if (c <= 0) return; ctx.save(); ctx.globalAlpha = c; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const yaz = (m, x, y, b, t0, renk, ag = 800) => { const p = yumusak(aralik(t, t0 - 0.06, t0 + 0.26)); if (p <= 0) return; ctx.font = `${ag} ${b}px ${YAZI_TIPI}`; ctx.save(); ctx.globalAlpha *= p; ctx.translate(x, y + 14 * (1 - p)); ctx.shadowColor = 'rgba(80,30,50,0.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6; ctx.strokeStyle = '#6b2f48'; ctx.lineWidth = b * 0.18; ctx.strokeText(m, 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = renk; ctx.fillText(m, 0, 0); ctx.restore(); };
  yaz('Bir kızın', 540, 190, 104, 0.06, '#fffaf0', 900); yaz('varsa eğer…', 540, 302, 84, 1.08, '#fffaf0'); yaz('ne mutlu sana!', 540, 432, 122, 1.98, '#ffd27a', 900); ctx.restore();
}
// ---------------------------------------------------------------- gözler: büyük irisli, yumuşak, bakış
function gozCiz(ctx, K, R, x, y, tip, bak, s, kapak = 0) {
  const rx = 0.2 * R, ry = 0.235 * R; ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#4a2f3a'; ctx.lineWidth = 0.07 * R;
  const kiris = () => { if (!K.yasli) return; ctx.save(); ctx.strokeStyle = rgba(K.deriKoyu, 0.95); ctx.lineWidth = 0.03 * R; for (const a of [-0.1, 0.06, 0.22]) { ctx.beginPath(); ctx.moveTo(s * 0.29 * R, a * R); ctx.lineTo(s * 0.4 * R, (a * 1.6 - 0.02) * R); ctx.stroke(); } ctx.globalAlpha *= 0.45; ctx.beginPath(); ctx.arc(0, 0.08 * R, 0.25 * R, 0.8, Math.PI - 0.8); ctx.stroke(); ctx.restore(); };
  if (tip === 'mutlu') { ctx.beginPath(); ctx.moveTo(-rx * 0.95, 0.06 * R); ctx.quadraticCurveTo(0, -0.2 * R, rx * 0.95, 0.06 * R); ctx.stroke(); kiris(); ctx.restore(); return; }
  if (tip === 'kapali' || kapak > 0.85) { ctx.beginPath(); ctx.moveTo(-rx * 0.95, 0.0); ctx.quadraticCurveTo(0, 0.17 * R, rx * 0.95, 0.0); ctx.stroke(); kiris(); ctx.restore(); return; }
  if (K.yorgun) { ctx.save(); ctx.strokeStyle = rgba('#8a6a92', 0.5 * K.yorgun); ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.arc(0, 0.06 * R, 0.29 * R, 0.55, Math.PI - 0.55); ctx.stroke(); ctx.restore(); }
  const g = tip === 'genis' ? 1.1 : 1, kap = tip === 'yari' ? 0.3 : kapak, RY = ry * g;
  ctx.beginPath(); ctx.ellipse(0, 0, rx * g, RY, 0, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.save(); ctx.clip();
  const ir = 0.155 * R, ix = bak[0] * rx * 0.42, iy = bak[1] * ry * 0.34 + 0.01 * R, gr = ctx.createRadialGradient(ix, iy + ir * 0.4, ir * 0.1, ix, iy, ir); gr.addColorStop(0, hexKar(K.iris, '#d89a50', 0.5)); gr.addColorStop(0.7, K.iris); gr.addColorStop(1, '#2a180c');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.fill(); ctx.fillStyle = '#1c100a'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - ir * 0.36, iy - ir * 0.42, ir * 0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(ix + ir * 0.38, iy + ir * 0.36, ir * 0.14, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(120,80,60,0.28)'; ctx.fillRect(-rx * 1.2, -RY, rx * 2.4, RY * 0.34); const eg = tip === 'yari' ? s * 0.07 * R : 0; if (kap > 0.02) { const ky = -RY + RY * 2 * kap; ctx.fillStyle = K.deri; ctx.beginPath(); ctx.moveTo(-rx * 1.3, -RY - 4); ctx.lineTo(rx * 1.3, -RY - 4); ctx.lineTo(rx * 1.3, ky + eg); ctx.quadraticCurveTo(0, ky - 0.05 * R, -rx * 1.3, ky - eg); ctx.closePath(); ctx.fill(); } ctx.restore();
  ctx.strokeStyle = '#4a2f3a'; ctx.lineWidth = 0.075 * R; ctx.beginPath(); if (kap > 0.05) { const ky = -RY + RY * 2 * kap, w = rx * g * Math.sqrt(Math.max(0, 1 - (ky / RY) ** 2)); ctx.moveTo(-w - 0.02 * R, ky + 0.02 * R - eg * 0.85); ctx.quadraticCurveTo(0, ky - 0.05 * R, w + 0.02 * R, ky + 0.02 * R + eg * 0.85); } else ctx.ellipse(0, 0, rx * g, RY, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
  ctx.strokeStyle = 'rgba(100,60,40,0.55)'; ctx.lineWidth = 0.03 * R; ctx.beginPath(); ctx.ellipse(0, 0, rx * g, RY, 0, 0.35, Math.PI - 0.35); ctx.stroke(); kiris();
  if (K.islak) { ctx.fillStyle = `rgba(214,238,250,${0.85 * K.islak})`; ctx.beginPath(); ctx.ellipse(0, RY * 0.86, rx * 0.72, 0.045 * R, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------- ortak yardımcılar
let OF = null, OFC = null, OF2 = null, OF2C = null;
function katman(ctx, ciz, sonra) { if (!OF) { OF = document.createElement('canvas'); OF.width = W; OF.height = H; OFC = OF.getContext('2d'); } const m = ctx.getTransform(); OFC.setTransform(1, 0, 0, 1, 0, 0); OFC.globalCompositeOperation = 'source-over'; OFC.globalAlpha = 1; OFC.clearRect(0, 0, W, H); OFC.setTransform(m); ciz(OFC); OFC.setTransform(1, 0, 0, 1, 0, 0); sonra(OFC); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(OF, 0, 0); ctx.restore(); }
// figürlere sahnenin ışığı: bir yandan sıcak ışık, öbür yandan yumuşak gölge
function isikli(ctx, ciz, o = {}) {
  katman(ctx, ciz, g => { g.globalCompositeOperation = 'source-atop'; const sol = o.sol, gr = g.createLinearGradient(sol ? 0 : W, 0, sol ? W : 0, H * 0.35); gr.addColorStop(0, rgba(o.isik || '#ffdca0', o.a === undefined ? 0.26 : o.a)); gr.addColorStop(0.5, rgba(o.isik || '#ffdca0', 0)); gr.addColorStop(0.55, rgba(o.golge || '#6a3a5c', 0)); gr.addColorStop(1, rgba(o.golge || '#6a3a5c', o.b === undefined ? 0.26 : o.b)); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
}
function bulanikFigur(ctx, ciz, px, karart = 0.3) {       // ön / arka planda alan derinliği
  if (!OF2) { OF2 = document.createElement('canvas'); OF2.width = W / 2; OF2.height = H / 2; OF2C = OF2.getContext('2d'); } const m = ctx.getTransform();
  OF2C.setTransform(1, 0, 0, 1, 0, 0); OF2C.globalCompositeOperation = 'source-over'; OF2C.clearRect(0, 0, W / 2, H / 2); OF2C.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2); ciz(OF2C); OF2C.setTransform(1, 0, 0, 1, 0, 0); OF2C.globalCompositeOperation = 'source-atop'; OF2C.fillStyle = `rgba(86,48,72,${karart})`; OF2C.fillRect(0, 0, W / 2, H / 2);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${px}px)`; ctx.drawImage(OF2, 0, 0, W, H); ctx.restore();
}
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const plan = (a, b, kam, ciz, o = {}) => Object.assign({ a, b, kam, ciz }, o);
const gc = (t, a, b) => yumusak(aralik(t, a, b));
function dur(x, zemin, R, t, faz, c = 1) { const p = kisi(x, zemin, R, t, faz, c); p.y = zemin - 5.86 * R * c; p.agiz = { acik: 0, gulum: 0.4 }; p.elTipA = p.elTipB = 'yumruk'; p.elA = [-1.05, 2.9]; p.elB = [1.05, 2.9]; return p; }
const bust = (x, y, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = y + R + 0.3 * R * c; return p; };
const cokmus = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { bagdas: true }; return p; };
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const adim = (p, t, hiz, faz = 0) => { const s = Math.sin(t * 6.283 * hiz + faz); p.bacak = { A: [-0.45, 5.55 - 0.26 * Math.max(0, s)], B: [0.45, 5.55 - 0.26 * Math.max(0, -s)] }; p.egim = (p.egim || 0) + 1.6 * s; p.y -= 0.06 * p.R * Math.abs(s); };
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const hedef = (p, c, X, Y) => { const a = -derece(p.egim || 0), x = X - p.x, y = Y - p.y, k = p.R * c; return [(x * Math.cos(a) - y * Math.sin(a)) / k, (x * Math.sin(a) + y * Math.cos(a)) / k]; };
const kolsuz = (ctx, K, p, t) => insanCiz(ctx, K, Object.assign({}, p, { elA: null, elB: null }), t);
const kollar = (ctx, K, p, t) => { const B = p.R * (K.cocuk || 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0)); kolCiz(ctx, K, B, -1, p.elA, p.elTipA || 'acik', t, p.elAciA, p.esyaA); kolCiz(ctx, K, B, 1, p.elB, p.elTipB || 'acik', t, p.elAciB, p.esyaB); ctx.restore(); };
const guler = (p, t, f, a = 0.42) => { p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.7, kiz: 0 }; p.agiz = { acik: a, sekil: 'A', gulum: 1 }; p.basEgim = (p.basEgim || 0) + 1.8 * Math.sin(t * 4 + f); };
const huzur = (p, g = 0.9) => { p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.5, kiz: 0 }; p.agiz = { acik: 0, gulum: g * 0.72, genis: 0.25 }; };
// yetişkinin (K, p) kollarında başka bir figür: gövde → kucaktaki → öndeki kol ve eller
function kucakla(g, K, p, t, ic, o = {}) {
  const B = p.R * (K.cocuk || 1), q = o.kolB ? Object.assign({}, p, { elB: null }) : p; insanCiz(g, K, q, t); g.save(); g.translate(p.x, p.y); g.rotate(derece(p.egim || 0)); ic(g, B);
  if (o.kolB) kolCiz(g, K, B, 1, p.elB, p.elTipB || 'acik', t, p.elAciB); for (const [x, y, yon, aci] of o.el || []) elCiz(g, K, B, [x * B, y * B], yon, 'acik', t, derece(aci)); g.restore();
}
const kucuk = (ctx, x, y, s, ciz) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ciz(ctx); ctx.restore(); };
function kalp(ctx, x, y, s, a, t = 0) { if (a <= 0.01) return; ctx.save(); ctx.translate(x, y); const z = s * (1 + 0.05 * Math.sin(t * 5)); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, z * 5.2, '#ffd08a', 0.62 * a); hale(ctx, 0, 0, z * 2.4, '#ffe6bc', 0.6 * a); ctx.restore(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.moveTo(0, z * 0.95); ctx.bezierCurveTo(-z * 1.5, -z * 0.1, -z * 0.9, -z * 1.15, 0, -z * 0.42); ctx.bezierCurveTo(z * 0.9, -z * 1.15, z * 1.5, -z * 0.1, 0, z * 0.95); const g = ctx.createLinearGradient(0, -z, 0, z); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#ffb9a8'); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }

const GL = KARAKTER.gul, GG = KARAKTER.gulGenc, GB = KARAKTER.gulBuyuk, BA = KARAKTER.baba, BO = KARAKTER.babaOrta, BY = KARAKTER.babaYasli, AN = KARAKTER.anne, AY = KARAKTER.anneYasli;

// ---- 1: babasına koşan kız
const KX = t => { const v = sinirla((t - 1.15) / 0.65); return 520 * (Math.min(t, 1.15) + 0.65 * (v - v * v * v + v * v * v * v / 2)); };
function kosu(ctx, t) {
  const X = KX(t); kosuYolu(ctx, t, X); const Z = 1560, xb = 800 + KX(1.8) - X, y = gc(t, 1.35, 1.95), xk = kar(kar(300, 430, gc(t, 0, 1.3)), xb - 215, y), f = t * 13.5; golge(ctx, xb, Z + 6, 190, 0.3); golge(ctx, xk, Z + 4, 100 * (1 - 0.3 * y), 0.3);
  isikli(ctx, g => {
    const p = cokmus(xb, Z, 122, t, 0.4); p.y = Z - 4.3 * 122; p.bacak = { diz: true }; p.egim = -5 - 3 * y; p.basEgim = -5; p.don = -0.75; guler(p, t, 0, 0.36); p.elA = [-1.95 + 0.25 * y, 0.95]; p.elB = [kar(1.55, 0.2, y), kar(0.9, 1.3, y)]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-72); p.elAciB = derece(58); insanCiz(g, BA, p, t);
    yanKisi(g, GL, { x: xk, zemin: Z - 60 * y, R: 116, faz: f, kos: 0.85, har: 1 - 0.4 * y, gul: true, mutlu: true, egim: -2, elOn: [2.1, -0.15 + 0.2 * Math.sin(f)], elArka: [2.05, -0.65 - 0.2 * Math.sin(f)] }, t);
  }, { sol: false, a: 0.2, b: 0.12 });
  yaprakYagmuru(ctx, t, 16, { boy: 13 });
}
// ---- 2 ve 9: evin önü
const kucakta = (t, kal) => (g, B) => { const c = dur(-1.72 * B, 0, 0.94 * B, t, 0.8, GL.cocuk); c.y = kar(2.0, 1.12, kal) * B; c.egim = 8 + 2 * Math.sin(t * 2.2); c.basEgim = 5; c.don = 0.5; guler(c, t, 1.2, 0.46); c.elA = [-1.5, kar(1.2, -0.9, kal) + 0.12 * Math.sin(t * 7)]; c.elB = [1.9, 0.0]; c.elTipA = c.elTipB = 'acik'; c.elAciA = derece(kar(20, 150, kal)); c.elAciB = derece(-90); const s = Math.sin(t * 4.4); c.bacak = { A: [-0.62 - 0.12 * s, 5.2], B: [0.34 + 0.12 * s, 5.34] }; insanCiz(g, GL, c, t); };
function evOnu(ctx, t) {
  ev(ctx, t, { f: 0.14, gul: 1.2 * gc(t, 2.5, 5.35) }); golge(ctx, 540, 1596, 92, 0.34); golge(ctx, 232, 1452, 62, 0.28);
  kucuk(ctx, 232, 1448, 0.46, g => { const a = dur(0, 0, 112, t, 0.6); nefes(a, t); a.don = 0.45; a.basEgim = 4; huzur(a, 1); a.elA = [-0.24, 1.42]; a.elB = [0.26, 1.5]; a.elTipA = a.elTipB = 'acik'; a.elAciA = derece(58); a.elAciB = derece(-58); insanCiz(g, AN, a, t); });
  kucuk(ctx, 540, 1592, 0.5, g => { const kal = gc(t, 1.6, 2.5), p = dur(0, 0, 124, t, 0.2); p.egim = 2.2 * Math.sin(t * 2.2); p.basEgim = 7; p.don = -0.45; guler(p, t, 0, 0.34); p.elA = [-2.0, kar(2.3, 2.0, kal)]; p.elB = [-0.72, kar(2.3, 1.75, kal)]; p.elTipB = 'acik'; p.elAciB = derece(64); kucakla(g, BA, p, t, kucakta(t, kal), { kolB: 1, el: [[-2.02, kar(3.5, 2.92, kal), -1, 78]] }); });
}
function rahmetEv(ctx, t) {
  const f = GUNF(t), n = geceMi(f); ev(ctx, t, { f }); if (n > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1500, 340, '#ff9f46', 0.12 * n); ctx.restore(); } rahmet(ctx, t, 150, -120, 1200, -100, 1600, gc(t, 18.3, 19.2), 0.44); const aksam = ciz => { if (n < 0.02) return ciz(ctx); katman(ctx, ciz, g => { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(26,24,82,${0.3 * n})`; g.fillRect(0, 0, W, H); const q = g.createLinearGradient(0, H * 0.3, 0, H * 0.75); q.addColorStop(0, `rgba(255,206,130,${0.26 * n})`); q.addColorStop(1, 'rgba(255,206,130,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }); }; aksam(ctx => { golge(ctx, 540, 1596, 60, 0.34);
  for (const [K, x, d, s] of [[AN, 292, 0.4, 0.45], [BA, 790, -0.4, 0.46]]) { golge(ctx, x, 1452, 60, 0.26); kucuk(ctx, x, 1448, s, g => { const a = dur(0, 0, 112, t, d); nefes(a, t); a.don = d; a.basEgim = d * 9; huzur(a, 1); a.elA = [-0.3, 1.7]; a.elB = [0.3, 1.62]; a.elTipA = a.elTipB = 'acik'; a.elAciA = derece(58); a.elAciB = derece(-58); insanCiz(g, K, a, t); }); }
  const kol = gc(t, 18.5, 19.4); kucuk(ctx, 540, 1592, 0.55, g => { const p = dur(0, 0, 122, t, 0.3, GL.cocuk); nefes(p, t); p.basEgim = 3 * Math.sin(t * 1.2); p.basY = -0.05 * kol; p.goz = kol > 0.85 ? { tip: 'mutlu' } : { tip: 'acik', bak: [0.1, -0.85] }; p.kas = { yuk: 0.8, kiz: 0 }; p.agiz = { acik: 0.2 * kol, sekil: 'A', gulum: 1 }; p.elA = [kar(-1.05, -1.9, kol), kar(2.7, 0.3, kol)]; p.elB = [kar(1.05, 1.9, kol), kar(2.7, 0.3, kol)]; p.elTipA = p.elTipB = kol > 0.2 ? 'acik' : 'yumruk'; p.elAciA = derece(kar(0, -88, kol)); p.elAciB = derece(kar(0, 88, kol)); insanCiz(g, GL, p, t); }); });
}
const GUNF = t => kar(0.02, 0.67, gc(t, 15.2, 19.0));
// ---- 3: papatya taçlı babayla oyuncak çay partisi
function cayPartisi(ctx, t) {
  bulanik(ctx, 'cay', g => ev(g, 0, { f: 0.16 }), 13, 330, 1080, 1.5); ctx.fillStyle = gradD(ctx, 1090, 1960, [[0, '#9cc77c'], [0.5, '#86b771'], [1, '#6aa267']]); ctx.beginPath(); ctx.moveTo(-200, 1130); ctx.quadraticCurveTo(540, 1080, 1280, 1130); ctx.lineTo(1280, 2100); ctx.lineTo(-200, 2100); ctx.fill();
  ctx.drawImage(onbellek('caycim', 1480, 960, g => { g.translate(200, -1100); const r = rastgele(8); g.lineCap = 'round'; for (let i = 0; i < 520; i++) { const v = r(), y = 1120 + v * 840, x = -190 + r() * 1460, s = 14 + v * 30; g.strokeStyle = rgba(r() < 0.5 ? '#d8e9a2' : '#568c5a', 0.45); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - s * 0.6, x + (r() - 0.5) * s, y - s); g.stroke(); }
    g.save(); g.beginPath(); g.ellipse(540, 1330, 560, 150, 0, 0, 7); g.fillStyle = '#fff3e4'; g.fill(); g.strokeStyle = KON; g.lineWidth = 5; g.stroke(); g.clip(); g.fillStyle = 'rgba(238,131,152,0.32)'; for (let x = -40; x < 1140; x += 104) { g.beginPath(); g.moveTo(540 + (x - 540) * 0.8, 1170); g.lineTo(540 + (x + 52 - 540) * 0.8, 1170); g.lineTo(540 + (x + 52 - 540) * 1.2, 1490); g.lineTo(540 + (x - 540) * 1.2, 1490); g.fill(); } for (const y of [1190, 1250, 1320, 1402]) g.fillRect(-60, y, 1200, 20 + (y - 1190) * 0.09); g.restore(); }), -200, 1100);
  golge(ctx, 985, 1270, 70, 0.24); ayicik(ctx, 985, 1268, 0.74, t); golge(ctx, 300, 1342, 230, 0.26); golge(ctx, 800, 1342, 170, 0.26);
  const dk = gc(t, 5.5, 5.95) * (1 - gc(t, 6.86, 7.2)), F = [530, 1148 + 3 * Math.sin(t * 2)], D = [642, 1066 + 4 * Math.sin(t * 2.4)];
  isikli(ctx, g => {
    const p = cokmus(300, 1336, 118, t, 0.3); p.don = 0.55; p.egim = 2; p.basEgim = 5 + 2 * Math.sin(t * 1.8); huzur(p, 1); p.agiz = { acik: 0.16, sekil: 'A', gulum: 1 }; p.elA = [-0.95, 2.75]; p.elTipA = 'acik'; p.elAciA = derece(34); p.elB = hedef(p, 1, F[0] - 8, F[1] - 4); p.elTipB = 'acik'; p.elAciB = derece(74); insanCiz(g, BA, p, t); papatyaTaci(g, BA, p); minikFincan(g, F[0], F[1], 0.9, t);
    const c = dur(806, 0, 118, t, 0.9, GL.cocuk); c.y = 1336 - 4.1 * 118 * GL.cocuk; c.bacak = { cok: true }; c.don = -0.55; c.egim = -4; c.basEgim = -4 + 2 * Math.sin(t * 2.2 + 1); c.goz = { tip: 'acik', bak: [-0.6, 0.6] }; c.kas = { yuk: 0.7, kiz: 0 }; c.agiz = { acik: 0, gulum: 0.72, genis: 0.25 }; c.elA = hedef(c, GL.cocuk, D[0] + 62, D[1] + 4); c.elTipA = 'yumruk'; c.elB = [0.5, 2.35]; c.elTipB = 'acik'; c.elAciB = derece(-30); kolsuz(g, GL, c, t); const [ax, ay] = minikDemlik(g, D[0], D[1], 0.86, -0.42 * dk); kollar(g, GL, c, t);
    if (dk > 0.5) { g.save(); g.strokeStyle = 'rgba(196,112,66,0.9)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(kar(ax, F[0], 0.8), ay + 14, F[0], F[1] - 40); g.stroke(); g.restore(); }
  }, { sol: false, a: 0.2, b: 0.1 });
  minikFincan(ctx, 640, 1352, 0.9, t); minikFincan(ctx, 900, 1398, 0.86, t); for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.42 * Math.sin(u * Math.PI)})`; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(F[0] + (i - 1) * 13, F[1] - 50 - 50 * u); ctx.quadraticCurveTo(F[0] + (i - 1) * 13 + 14 * Math.sin(u * 6 + i), F[1] - 74 - 50 * u, F[0] + (i - 1) * 13, F[1] - 98 - 50 * u); ctx.stroke(); }
  yaprakYagmuru(ctx, t, 14, { boy: 12 });
}
// ---- 4: yanak yanağa
const guller_on = ctx => ctx.drawImage(onbellek('onGul', 720, 1200, g => { g.scale(0.5, 0.5); g.translate(180, 240); g.filter = 'blur(7px)'; const r = rastgele(19), L = []; for (let i = 0; i < 64; i++) { const k = i % 4, x = [-60 + r() * 220, 920 + r() * 230, -60 + r() * 260, 900 + r() * 240][k], y = [1480 + r() * 460, 1480 + r() * 460, -80 + r() * 330, -100 + r() * 340][k]; L.push([x, y, 60 + r() * 50, i, r() * 6]); } for (const [x, y, b, i, a] of L) for (const q of [0, 2.2, 4.2]) gulYaprak(g, x, y, b * 1.6, a + q, i); for (const [x, y, b, i, a] of L) gulCiz(g, x, y, b, i, a); }), -180, -240, 1440, 2400);
function yanakYanaga(ctx, t) {
  bulanik(ctx, 'yanak', g => ev(g, 0, { f: 0.16 }), 20, 420, 1040, 1.9); hale(ctx, 540, 800, 900, '#fff0cf', 0.55); const s = Math.sin(t * 2.4);
  isikli(ctx, g => {
    const a = bust(236, 690, 202, t, 0.5); a.egim = 6; a.basEgim = 12 + 1.2 * s; a.don = 0.5; huzur(a, 1); const b = bust(850, 676, 208, t, 0.2); b.egim = -6; b.basEgim = -12 - 1.2 * s; b.don = -0.5; huzur(b, 1); kolsuz(g, AN, a, t); kolsuz(g, BA, b, t);
    const c = bust(542, 1016, 196, t, 1.1, GL.cocuk); guler(c, t, 1, 0.4); c.basEgim = 2.4 * s; c.elA = [-1.0, 3.1]; c.elB = [1.0, 3.1]; insanCiz(g, GL, c, t);
    // sarılan kollar: dirsek dışarıda, el kızın kolunun üstünde
    for (const [K, x, y, yon, ac] of [[AN, 412, 1346, -1, 78], [BA, 672, 1346, 1, -78]]) { const B = 200; tup(g, [[540 + yon * 470, 1130], [540 + yon * 446, 1404], [x + yon * 62, y + 18]], 0.52 * B, K.ust.renk); elCiz(g, K, B * 0.96, [x, y], yon, 'acik', t, derece(ac)); }
  }, { sol: false, a: 0.2, b: 0.1 });
  guller_on(ctx); yaprakYagmuru(ctx, t, 12, { boy: 17 });
}
// ---- 5: yumuşak kalp: şemsiyesini yavru kediye tutan kız
const SEM = [762, 708];
function yagmurda(ctx, t) {
  bulanik(ctx, 'yagmur', g => ev(g, 0, { f: 0.05 }), 14, 700, 1040, 1.5); ctx.fillStyle = 'rgba(120,140,176,0.4)'; ctx.fillRect(-200, -200, 1500, 2400); ctx.fillStyle = gradD(ctx, 1200, 1960, [[0, '#86b083'], [0.5, '#6f9f78'], [1, '#578a6c']]); ctx.beginPath(); ctx.moveTo(-200, 1236); ctx.quadraticCurveTo(540, 1200, 1280, 1236); ctx.lineTo(1280, 2100); ctx.lineTo(-200, 2100); ctx.fill();
  ctx.drawImage(onbellek('yagcim', 1480, 800, g => { g.translate(200, -1210); const r = rastgele(28); g.lineCap = 'round'; for (let i = 0; i < 460; i++) { const v = r(), y = 1236 + v * 700, x = -190 + r() * 1460, s = 14 + v * 30; g.strokeStyle = rgba(r() < 0.5 ? '#b6d6a0' : '#3f7560', 0.45); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - s * 0.6, x + (r() - 0.5) * s, y - s); g.stroke(); } for (const [x, y, w] of [[170, 1420, 150], [930, 1450, 170], [520, 1640, 230]]) { g.fillStyle = 'rgba(206,226,240,0.55)'; g.beginPath(); g.ellipse(x, y, w, w * 0.17, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(70,100,120,0.35)'; g.lineWidth = 3; g.stroke(); } }), -200, 1210);
  for (const [x, y, w] of [[170, 1420, 120], [930, 1450, 130]]) for (let i = 0; i < 3; i++) { const u = (t * 1.3 + i / 3 + x) % 1, X = x + w * 0.6 * Math.sin(i * 2.6 + Math.floor(t * 1.3 + i / 3) * 1.9); ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(X, y, 34 * u + 2, 8 * u + 1, 0, 0, 7); ctx.stroke(); }
  yagmur(ctx, t, 120, 0.42, { hiz: 1300, boy: 60 }); golge(ctx, 386, 1384, 190, 0.3); golge(ctx, 772, 1384, 150, 0.3); const B = 142 * GL.cocuk;
  isikli(ctx, g => {
    yavruKedi(g, 772, 1382, 1.16, t, { bak: [-0.7, -0.5], egim: -4 }); const c = dur(386, 0, 142, t, 0.9, GL.cocuk); c.y = 1384 - 4.1 * B; c.bacak = { cok: true }; c.don = 0.6; c.egim = 5; c.basEgim = 7 + 1.4 * Math.sin(t * 1.6); const k = gc(t, 8.9, 9.25); c.goz = k > 0.6 ? { tip: 'mutlu' } : { tip: 'acik', bak: [0.7, 0.5] }; c.kas = { yuk: 0.8, kiz: 0 }; c.agiz = { acik: 0, gulum: 0.72, genis: 0.25 }; kolsuz(g, GL, c, t); const S = semsiye(g, SEM[0], SEM[1] + 4 * Math.sin(t * 1.9), 1.12, 0.5); c.elB = hedef(c, GL.cocuk, S[0], S[1] - 6); c.elTipB = 'yumruk'; c.elA = [-0.2, 2.5]; c.elTipA = 'acik'; c.elAciA = derece(20); kollar(g, GL, c, t); this_yag = c;
  }, { sol: true, isik: '#ffe6cc', a: 0.16, golge: '#40507c', b: 0.18 });
  // önden geçen yağmur (şemsiyenin altı kuru)
  ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 1700, 2600); ctx.moveTo(500, 900); ctx.lineTo(1010, 780); ctx.lineTo(980, 1420); ctx.lineTo(560, 1420); ctx.closePath(); ctx.clip('evenodd'); yagmur(ctx, t, 46, 0.5, { hiz: 1700, boy: 100, tohum: 12 }); ctx.restore();
}
let this_yag = null;
// ---- 6: gül kemeri altında geçen yıllar
const DONEM = [['bahar', AN, GL, BA], ['guz', AN, GG, BO], ['kis', AY, GB, BY]];
function donemCiz(ctx, t, i) {
  const [ad, A, K, B] = DONEM[i], Z = 1500, c = K.cocuk || 1; ctx.drawImage(mevsim(ad), -160, -140); for (const x of [292, 540, 790]) golge(ctx, x, Z + 4, 110, 0.3); const s = Math.sin(t * 1.5);
  isikli(ctx, g => {
    const a = dur(292, Z, 104, t, 0.4), b = dur(790, Z, 108, t, 0.1); a.basEgim = 4 + s; a.don = 0.25; huzur(a, 0.9); a.elA = [-1.0, 2.7]; b.basEgim = -4 - s; b.don = -0.25; huzur(b, 0.9); b.elB = [1.05, 2.7]; const k = dur(540, Z, 104 * (i === 0 ? 1 : i === 1 ? 0.99 : 1), t, 0.7, c); nefes(k, t); if (i === 0) guler(k, t, 0.4, 0.36); else huzur(k, 1); k.basEgim = (i === 0 ? 2 : -3) * s;
    const ya = i === 0 ? 1196 : i === 1 ? 1206 : 1180, M1 = [i === 0 ? 420 : 408, ya], M2 = [i === 0 ? 660 : 672, ya]; k.elA = hedef(k, c, ...M1); k.elB = hedef(k, c, ...M2); a.elB = hedef(a, 1, ...M1); b.elA = hedef(b, 1, ...M2); a.elTipB = b.elTipA = k.elTipA = k.elTipB = 'yumruk';
    insanCiz(g, A, a, t); insanCiz(g, B, b, t); insanCiz(g, K, k, t); if (i === 2) { baston(g, 902, 1206, Z, 1.1); for (const [q, r1, r2] of [[b, '#c2566c', '#a8455b'], [a, '#d98a9c', '#c37285']]) { if (q === a) continue; g.save(); g.translate(q.x, q.y); g.rotate(derece(q.egim || 0)); const R = q.R; g.beginPath(); g.moveTo(-0.7 * R, -0.12 * R); g.quadraticCurveTo(0, 0.42 * R, 0.7 * R, -0.12 * R); g.lineTo(0.74 * R, 0.24 * R); g.quadraticCurveTo(0, 0.86 * R, -0.74 * R, 0.24 * R); g.closePath(); boya(g, r1, KONTUR, LW); g.beginPath(); g.moveTo(0.16 * R, 0.5 * R); g.lineTo(0.62 * R, 0.4 * R); g.lineTo(0.7 * R, 1.8 * R); g.lineTo(0.26 * R, 1.86 * R); g.closePath(); boya(g, r1, KONTUR, LW); g.strokeStyle = r2; g.lineWidth = 0.09 * R; for (const y of [1.2, 1.5]) { g.beginPath(); g.moveTo(0.24 * R, y * R); g.lineTo(0.68 * R, (y - 0.04) * R); g.stroke(); } g.restore(); } }
  }, i === 2 ? { sol: true, isik: '#eaf2ff', a: 0.2, golge: '#44507c', b: 0.14 } : { sol: false, isik: i ? '#ffc98a' : '#ffe9c0', a: 0.22, b: 0.12 });
  if (ad === 'kis') kar_(ctx, t, 90, 0.95); else yaprakYagmuru(ctx, t, YAGIS[ad].n, { boy: YAGIS[ad].boy, ren: YAGIS[ad].ren, ruzgar: 40 });
}
function yillar(ctx, t) {
  const x1 = kar(-240, 1320, gc(t, 10.42, 10.98)), x2 = kar(-240, 1320, gc(t, 11.1, 11.66)), S = [[x1, 1500], [x2, x1], [-420, x2]]; S.forEach(([a, b], i) => { if (b - a < 2 || a > 1240 || b < -160) return; ctx.save(); ctx.beginPath(); ctx.moveTo(a + 70, -300); ctx.lineTo(b + 70, -300); ctx.lineTo(b - 70, 2200); ctx.lineTo(a - 70, 2200); ctx.closePath(); if (a > -160 || b < 1240) ctx.clip(); donemCiz(ctx, t, i); ctx.restore(); });
  for (const x of [x1, x2]) { if (x <= -230 || x >= 1310) continue; ctx.save(); ctx.translate(x, 960); ctx.rotate(0.056); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(-190, 0, 190, 0); g.addColorStop(0, 'rgba(255,214,140,0)'); g.addColorStop(0.42, 'rgba(255,226,168,0.45)'); g.addColorStop(0.5, 'rgba(255,248,226,0.95)'); g.addColorStop(0.58, 'rgba(255,226,168,0.45)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(-190, -1300, 380, 2600); const r = rastgele(x === x1 ? 3 : 5); for (let i = 0; i < 46; i++) { const X = (r() - 0.62) * 420, Y = (r() - 0.5) * 2100 + 60 * Math.sin(t * 3 + i), b = 4 + r() * 8; hale(ctx, X, Y, b * 5, '#ffe2a0', 0.5); ctx.fillStyle = '#fff6da'; ctx.beginPath(); ctx.arc(X, Y, b * 0.6, 0, 7); ctx.fill(); } ctx.restore(); }
}
// ---- 7: annesinin omzuna şal bırakıp sarılan yetişkin kız
const SALP = [50, 40, 312, 499];
function anneye(ctx, t) {
  ctx.drawImage(onbellek('salon', 1900, 2300, g => { g.translate(400, 300); salon(g); }), -400, -300); ctx.save(); ctx.translate(50, 40); ctx.scale(0.78, 0.78); ctx.translate(-610, -240); ctx.beginPath(); ctx.rect(626, 256, 368, 608); ctx.clip(); const r = rastgele(9); for (let i = 0; i < 40; i++) { const y = 240 + (r() * 660 + t * (40 + r() * 40)) % 660, x = 610 + r() * 400 + 10 * Math.sin(t + i); if (Math.abs(x - 810) < 11 || Math.abs(y - 540) < 11) continue; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x, y, 2.4 + r() * 4, 0, 7); ctx.fill(); } ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 160, 760, 640, '#ffcf8a', 0.5); ctx.restore(); const s = Math.sin(t * 1.6), sar = gc(t, 11.9, 12.75);
  const d = bust(kar(684, 654, sar), kar(462, 508, sar), 150, t, 0.6); d.egim = kar(-3, -9, sar); d.basEgim = kar(-4, -15, sar) + s; d.don = -0.6; huzur(d, 1); d.elA = [-1, 2]; d.elB = [1, 2]; const a = bust(424, 716, 152, t, 0.2); a.basEgim = kar(0, 8, sar) - s; a.don = 0.35; huzur(a, 1); if (sar < 0.4) a.goz = { tip: 'acik', bak: [0.5, -0.5] };
  isikli(ctx, g => {
    kolsuz(g, GB, d, t); koltuk(g, 424, 880, 1.08); kolsuz(g, AY, a, t); g.save(); g.translate(a.x, a.y); const R = 152, y0 = kar(-0.5, 0, sar) * R; g.translate(0, y0); g.beginPath(); g.moveTo(-0.58 * R, 0.24 * R); g.bezierCurveTo(-1.2 * R, 0.1 * R, -1.62 * R, 0.8 * R, -1.6 * R, 2.8 * R); g.lineTo(-0.5 * R, 3.1 * R); g.quadraticCurveTo(-0.5 * R, 2.0 * R, 0, 1.66 * R); g.quadraticCurveTo(0.5 * R, 2.0 * R, 0.5 * R, 3.1 * R); g.lineTo(1.6 * R, 2.8 * R); g.bezierCurveTo(1.62 * R, 0.8 * R, 1.2 * R, 0.1 * R, 0.58 * R, 0.24 * R); g.quadraticCurveTo(0, 1.0 * R, -0.58 * R, 0.24 * R); g.closePath(); boya(g, '#e9a3ae', KONTUR, LW); g.save(); g.clip(); g.strokeStyle = 'rgba(255,246,236,0.75)'; g.lineWidth = 9; for (const q of [0.5, 0.72, 0.94]) for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * q * R * 1.1, 0.2 * R); g.quadraticCurveTo(k * (q + 0.36) * R, 1.2 * R, k * (q + 0.24) * R, 3.2 * R); g.stroke(); } g.restore(); for (const [x, y] of [[-0.7, 2.5], [0.72, 2.5], [-1.3, 2.1], [1.3, 2.1]]) gulCiz(g, x * R, y * R, 17, 2); g.strokeStyle = KONTUR; g.lineWidth = 4; for (let k = -1; k <= 1; k += 2) for (let i = 0; i < 9; i++) { const x = k * (0.54 + i * 0.13) * R, y = (3.08 - i * 0.036) * R; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 26); g.stroke(); } g.restore();
    // kızın elleri annenin omuzlarında, annenin eli kızının elinde
    const k = gc(t, 12.5, 12.95), L = [a.x - 142, a.y + 66 + y0], S = [a.x + 140, a.y + 62 + y0]; a.elA = [kar(-0.7, 0.2, k), kar(2.4, 1.62, k)]; a.elAciA = derece(kar(40, 78, k)); a.elB = [0.3, 2.3]; a.elAciB = derece(-62); a.elTipA = a.elTipB = 'acik'; kollar(g, AY, a, t);
    tup(g, [[d.x + 96, d.y + 66], [d.x + 128, d.y + 178], [S[0] + 52, S[1] + 6]], 76, GB.ust.renk); elCiz(g, GB, 150, S, 1, 'acik', t, derece(80)); elCiz(g, GB, 150, L, -1, 'acik', t, derece(-68));
  }, { sol: true, isik: '#ffd296', a: 0.26, golge: '#4a3a6c', b: 0.2 });
}
// ---- 8: babasıyla kol kola; duvardaki gölgelerde hâlâ küçük kız ve genç baba
function babayla(ctx, t) {
  duvarYol(ctx, t, 170 * (t - 13)); const f = t * 5.0, Z = 1566, zg = 1402;
  ctx.save(); ctx.beginPath(); ctx.rect(-300, 640, 1800, 772); ctx.clip(); ctx.globalAlpha = 0.44; katman(ctx, g => { const R = 80; yanKisi(g, BA, { x: 910, zemin: zg, R, faz: f, har: 0.75, elArka: [-1.12, 2.0] }, t); yanKisi(g, GL, { x: 716, zemin: zg, R: 77, faz: f * 1.3, har: 0.9, elOn: [2.1, -0.3] }, t); }, g => { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#8a4a5e'; g.fillRect(0, 0, W, H); }); ctx.restore();
  golge(ctx, 212, Z + 4, 130, 0.34); golge(ctx, 440, Z + 4, 130, 0.34);
  isikli(ctx, g => { const R = 98; yanKisi(g, GB, { x: 214, zemin: Z - 6, R: 94, faz: f + 0.5, har: 0.62, bak: [0.5, -0.1], mutlu: true, elArka: [0.9, 1.9], elOn: [1.45, 1.4] }, t); const h = [1.22 + 0.16 * Math.sin(f), 1.82]; const r = yanKisi(g, BY, { x: 446, zemin: Z, R, faz: f, har: 0.6, egim: 4, basEgim: 1, bak: [0.4, 0], mutlu: Math.sin(t * 2) > -0.4, elOn: h, elArka: [-0.2, 1.6] }, t); const [ex, ey] = r.elOn; baston(g, ex - 8, ey - 4, Z + 4, 1.05); elCiz2(g, BY, R, ex, ey); g.save(); g.restore(); }, { sol: true, isik: '#ffc27a', a: 0.32, golge: '#6a3a5c', b: 0.1 });
  yaprakYagmuru(ctx, t, 14, { boy: 13, ren: ['#d9823f', '#eaa650', '#f0a0ae', '#fbd0d3'] });
}
const elCiz2 = (g, K, R, x, y) => { g.beginPath(); g.arc(x, y, 0.25 * R, 0, 7); boya(g, K.deri, KONTUR, LW * 0.85); g.strokeStyle = rgba(KONTUR, 0.7); g.lineWidth = LW * 0.6; g.lineCap = 'round'; for (const q of [-0.08, 0.06]) { g.beginPath(); g.moveTo(x + 0.02 * R, y + q * R); g.lineTo(x + 0.2 * R, y + q * R); g.stroke(); } };
// ---- 10: avuçlarda toplanan ışık gül başlı anahtara dönüşür
const ANH = [540, 1168];
function anahtarDogar(ctx, t) {
  bulanik(ctx, 'anahtar', g => ev(g, 0, { f: 0.67 }), 18, 300, 1110, 2.1); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1000, 900, '#ffc676', 0.5); ctx.restore(); rahmet(ctx, t, 34, -40, 1120, -60, 1900, 0.85, 0.95, 77); bokeh(ctx, t, [[130, 420, 60, '#d99a4a', 0], [930, 330, 80, '#c98a5a', 1], [990, 700, 44, '#e0a858', 2], [70, 820, 50, '#c98078', 3], [980, 1060, 66, '#d99a4a', 4], [70, 1180, 58, '#c98a5a', 5]], 0.7); const u = gc(t, 20.8, 21.4), k = gc(t, 20.35, 21.0), y = 5 * Math.sin(t * 2);
  isikli(ctx, g => { const c = bust(540, 690, 286, t, 0.7, GL.cocuk); nefes(c, t); c.basEgim = 2 * Math.sin(t * 1.4); c.goz = t > 21.35 ? { tip: 'mutlu' } : { tip: 'acik', bak: [0, 0.85] }; c.kas = { yuk: 0.95, kiz: 0 }; c.agiz = { acik: 0.22 * u, sekil: 'A', gulum: 1 }; c.elA = [-0.56, 1.5]; c.elB = [0.56, 1.5]; c.elTipA = c.elTipB = 'acik'; c.elAciA = derece(-66); c.elAciB = derece(66); insanCiz(g, GL, c, t); }, { sol: false, isik: '#ffd08a', a: 0.22, golge: '#3a3a7c', b: 0.36 });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1230, 460, '#ffbe5a', 0.6 * Math.max(k, u)); const r = rastgele(31); for (let i = 0; i < 64; i++) { const d = r() * 0.5, v = aralik(t, 20.15 + d, 20.95 + d), a0 = r() * 6.28, R0 = 420 + r() * 420; if (v <= 0 || v >= 1) continue; const e = yumusak(v), a = a0 + 2.4 * e, q = R0 * (1 - e), X = ANH[0] + Math.cos(a) * q, Y = ANH[1] + Math.sin(a) * q * 0.9, b = 5 + r() * 6; hale(ctx, X, Y, b * 5, '#ffdf94', 0.6 * Math.min(1, v * 5)); ctx.fillStyle = `rgba(255,248,222,${Math.min(1, v * 5)})`; ctx.beginPath(); ctx.arc(X, Y, b * 0.6, 0, 7); ctx.fill(); } const p = Math.sin(Math.PI * aralik(t, 20.6, 21.3)); hale(ctx, ANH[0], ANH[1] + y, 260, '#fff3cc', 0.8 * p); ctx.restore();
  anahtar(ctx, ANH[0], ANH[1] + y, 1.08, t, u, 0.06 * Math.sin(t * 1.6)); if (u > 0.5) for (let i = 0; i < 5; i++) { const q = (t * 0.9 + i * 0.37) % 1; parilti(ctx, ANH[0] + 120 * Math.cos(i * 2.3), ANH[1] - 20 + 130 * Math.sin(i * 2.9), 15, Math.sin(q * Math.PI) * u); }
}
// ---- 11: ışıklı bahçe kapısı
function kapida(ctx, t) {
  const ac = gc(t, 22.98, 24.25); kapiSahne(ctx, t, ac); const Z = 1552, uc = gc(t, 21.95, 22.6), don = gc(t, 22.62, 22.92), kx = 540, KY = kapY(972), ky = kar(ANH[1] - 20, KY, uc) - 60 * Math.sin(uc * Math.PI); ctx.save(); ctx.globalCompositeOperation = 'screen'; if (ac > 0) { const g = ctx.createLinearGradient(0, 1360, 0, 1900); g.addColorStop(0, `rgba(255,240,196,${0.7 * ac})`); g.addColorStop(1, 'rgba(255,240,196,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(250, 1360); ctx.lineTo(830, 1360); ctx.lineTo(1120, 1900); ctx.lineTo(-40, 1900); ctx.fill(); } ctx.restore();
  if (t < 23.4) anahtar(ctx, kx, ky, kar(1.0, 0.56, uc), t, 1 - gc(t, 22.98, 23.3), 0.5 * Math.PI * don, 1); if (t > 22.7 && t < 23.6) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const q = Math.sin(Math.PI * aralik(t, 22.7, 23.6)); hale(ctx, 540, KY, 330, '#fff0c0', 0.8 * q); ctx.restore(); }
  const R = 84, XA = 326, XB = 754, Y0 = K => Z - 5.86 * R * (K.cocuk || 1), h = (K, x, M) => { const q = R * (K.cocuk || 1); return [(M[0] - x) / q, (M[1] - Y0(K)) / q]; }, s = Math.sin(t * 1.3), M1 = [434, 1304], M2 = [646, 1304]; for (const x of [XA, 540, XB]) golge(ctx, x, Z + 4, 92, 0.3);
  isikli(ctx, g => { arkaKisi(g, AN, { x: XA, zemin: Z, R, faz: 0, har: 0, basEgim: 3 + s, elA: [-1.05, 2.7], elB: h(AN, XA, M1) }, t); arkaKisi(g, BA, { x: XB, zemin: Z, R, faz: 0, har: 0, basEgim: -3 - s, elB: [1.08, 2.7], elA: h(BA, XB, M2) }, t); arkaKisi(g, GL, { x: 540, zemin: Z, R, faz: 0, har: 0, basEgim: 1.5 * s, elA: h(GL, 540, M1), elB: h(GL, 540, M2) }, t); }, { isik: '#fff0c4', a: 0.12 + 0.12 * ac, golge: '#6a3a5c', b: 0.14 });
}

const EVK = (z, y) => ({ hx: 540, hy: y, sx: 540, sy: 960, z });
const CEKIMLER = [
  // 1 — "Bir kızın varsa eğer"
  plan(0, 1.75, KM(540, 960, 1.02, 960, { zoom: 0.05 }), kosu),
  // 2 — "ne mutlu sana! Evin gül bahçesi" → kucaktan bütün eve, güller açar
  plan(1.75, 5.5, (u, t) => { const e = gc(t, 2.62, 5.3), z = Math.exp(kar(Math.log(2.3), Math.log(1.02), e)); return Object.assign(EVK(z, kar(1262, 1052, (1 / 2.3 - 1 / z) / (1 / 2.3 - 1 / 1.02))), { hx: kar(516, 540, e) }); }, evOnu, { on(ctx, t) { ctx.globalAlpha = gc(t, 3.2, 4.4); yaprakYagmuru(ctx, t, 26, { boy: 13 }); }, gec: { tip: 'sis', s: 0.44, o: 0.55 } }),
  // 3 — "Kız evlatlarınızı"
  plan(5.5, 6.9, KM(540, 960, 1.04, 960, { zoom: 0.05 }), cayPartisi, { gec: { tip: 'gul', s: 1.0, o: 0.52, p: [540, 610] } }),
  // 4 — "çok sevin."
  plan(6.9, 7.94, KM(540, 960, 1.03, 960, { zoom: 0.06 }), yanakYanaga, { gec: { tip: 'iceri', s: 0.46, p: [600, 900], g: 0.4 } }),
  // 5 — "Onların kalpleri yumuşaktır."
  plan(7.94, 9.96, KM(560, 960, 1.04, 960, { zoom: 0.06 }), yagmurda, { ton: ['#c8a8c0', 0.12], ust(ctx, t) { const p = this_yag; if (p) { const [x, y] = elYeri(p, [0.05, 1.5], GL.cocuk); kalp(ctx, x, y, 30, gc(t, 8.6, 9.1), t); } }, gec: { tip: 'semsiye', s: 1.06, p: [540, 900] } }),
  // 6 — "Ne ailesini terk ederler,"
  plan(9.96, 12.1, KM(540, 930, 1.1, 960, { zoom: 0.03 }), yillar, { gec: { tip: 'daire', s: 0.86, o: 0.45, p: [402, 1160], r0: 60 } }),
  // 7 — "ne de annesinden,"
  plan(12.1, 13.45, KM(540, 960, 1.0, 960, { zoom: 0.05 }), anneye, { ton: ['#ffb27a', 0.12], gec: { tip: 'pencere', s: 0.96, r: SALP } }),
  // 8 — "babasından vazgeçerler."
  plan(13.45, 15.8, KM(540, 960, 1.0, 960, { zoom: 0.03 }), babayla, { ton: ['#ffb070', 0.14], gec: { tip: 'govde', s: 0.9 } }),
  // 9 — "Kız çocuğu olan eve her gün rahmet iner."
  plan(15.8, 20.3, (u, t) => { const e = gc(t, 18.4, 20.5), z = Math.exp(kar(Math.log(1.02), Math.log(2.1), e)); return EVK(z * (1 + 0.012 * (t - 15.8)), kar(1052, 1372, (1 / 1.02 - 1 / z) / (1 / 1.02 - 1 / 2.1))); }, rahmetEv, { ust(ctx, t) { const a = gc(t, 18.5, 19.3); if (a > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 120, 600, '#ffb03c', 0.24 * a); ctx.restore(); rahmet(ctx, t, 34, -120, 1200, -100, 1700, a, 0.38, 91); } }, gec: { tip: 'goge', s: 1.36, o: 0.5 } }),
  // 10 — "Kız çocukları"
  plan(20.3, 21.95, KM(540, 960, 1.02, 960, { zoom: 0.05 }), anahtarDogar, { ton: ['#ffb27a', 0.12], gec: { tip: 'iceri', s: 0.6, p: [540, 1000], g: 0.7 } }),
  // 11 — "cennetin anahtarıdır."
  plan(21.95, 24.7, (u, t) => ({ hx: 540, hy: 960, sx: 540, sy: 960, z: 1 + 0.1 * gc(t, 22.6, 24.7) }), kapida, { on(ctx, t) { yaprakYagmuru(ctx, t, 22, { boy: 13 }); havadaToz(ctx, t, 40, 0.9, '#fff0c0'); }, gec: { tip: 'delik', s: 0.96, o: 0.5, p: [540, 1180] } }),
];

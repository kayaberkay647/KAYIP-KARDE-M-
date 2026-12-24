// MORAL 4 İŞARET — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- renk tonu, kâğıt dokusu, başlık, işaret numarası
function dokulariHazirla() {
  const r = rastgele(91), c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'), im = g.createImageData(540, 960); for (let i = 0; i < im.data.length; i += 4) { const v = 117 + r() * 22; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0);
  const l = document.createElement('canvas'); l.width = 540; l.height = 960; const lg = l.getContext('2d'), r2 = rastgele(17); for (let i = 0; i < 300; i++) { const x = r2() * 540, y = r2() * 960, s = 6 + r2() * 50; lg.fillStyle = r2() < 0.5 ? `rgba(255,255,255,${0.03 + r2() * 0.06})` : `rgba(0,0,0,${0.03 + r2() * 0.06})`; lg.beginPath(); lg.ellipse(x, y, s, s * (0.6 + r2() * 0.6), r2() * 3, 0, 7); lg.fill(); } g.filter = 'blur(5px)'; g.drawImage(l, 0, 0); g.filter = 'none'; DOKU.grein = c;
}
function tonDegeri() { return ['#6a78c8', 0.14]; }
function tonla(ctx, s) { if (!s || !s[1]) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgba(s[0], s[1]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
const ISARET = [[1, 2.95, 4.12], [2, 7.05, 9.0], [3, 11.75, 13.9], [4, 17.95, 19.9]];
function sonKat(ctx, t) {
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.2; ctx.drawImage(DOKU.grein, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.32, W / 2, H * 0.5, H * 0.78); v.addColorStop(0, 'rgba(16,18,46,0)'); v.addColorStop(1, 'rgba(16,18,46,0.44)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (t < 3.4) baslik(ctx, t); for (const [n, a, b] of ISARET) if (t > a && t < b) isaretNo(ctx, n, t, a, b);
  const s = yumusak(aralik(t, 27.16, 27.6)); if (s > 0) { ctx.save(); const g = ctx.createRadialGradient(540, 860, 60, 540, 900, 500 + 1300 * s); g.addColorStop(0, `rgba(255,244,214,${0.95 * s})`); g.addColorStop(0.5, `rgba(255,226,160,${0.8 * s})`); g.addColorStop(1, `rgba(255,214,140,${0.45 * s * s})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
function baslik(ctx, t) {                       // sözle birlikte aydınlanan başlık
  const c = 1 - yumusak(aralik(t, 2.68, 2.94)); if (c <= 0) return; ctx.save(); ctx.globalAlpha = c; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const yaz = (m, x, y, b, t0, renk, ag = 800) => { const p = yumusak(aralik(t, t0 - 0.05, t0 + 0.25)); ctx.font = `${ag} ${b}px ${YAZI_TIPI}`; ctx.save(); ctx.translate(x, y); const z = 1 + 0.035 * Math.sin(p * Math.PI); ctx.scale(z, z); ctx.shadowColor = 'rgba(10,12,36,0.6)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6; ctx.strokeStyle = '#1b2046'; ctx.lineWidth = b * 0.17; ctx.strokeText(m, 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = hexKar(hexKar(renk, '#5c6596', 0.42), renk, p); ctx.fillText(m, 0, 0); ctx.restore(); };
  yaz('Bir insanın', 540, 168, 70, 0.0, '#fffaf0'); yaz('moral olarak bittiğini', 540, 272, 96, 0.58, '#ffc65c', 900); yaz('anlamanın', 540, 372, 70, 1.66, '#fffaf0'); yaz('4 yolu', 540, 508, 178, 2.16, '#fffaf0', 900); ctx.restore();
}
function isaretNo(ctx, n, t, a, b) {            // üstte ince ışık halkası içinde işaret numarası, altında dört küçük ışık
  const g = yumusak(aralik(t, a, a + 0.4)), c = g * (1 - yumusak(aralik(t, b - 0.35, b))); ctx.save(); ctx.globalAlpha = c; ctx.translate(540, 236 - 16 * (1 - g)); ctx.beginPath(); ctx.arc(0, 0, 78, 0, 7); ctx.fillStyle = 'rgba(26,30,68,0.62)'; ctx.fill(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,250,240,0.22)'; ctx.lineWidth = 7; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 78, -Math.PI / 2, -Math.PI / 2 + 6.283 * yumusak(aralik(t, a + 0.05, a + 0.9))); ctx.strokeStyle = '#ffc65c'; ctx.stroke();
  ctx.font = `900 104px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#fffaf0'; ctx.fillText(String(n), 0, 37); for (let k = 0; k < 4; k++) { const x = (k - 1.5) * 36, y = 116; ctx.beginPath(); ctx.arc(x, y, 8.5, 0, 7); ctx.fillStyle = k < n ? '#ffc65c' : 'rgba(255,250,240,0.4)'; ctx.fill(); ctx.strokeStyle = 'rgba(26,30,68,0.6)'; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore();
}

// ---------------------------------------------------------------- gözler: büyük irisli, yumuşak, bakış
function gozCiz(ctx, K, R, x, y, tip, bak, s, kapak = 0) {
  const rx = 0.2 * R, ry = 0.235 * R; ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2c2138'; ctx.lineWidth = 0.07 * R;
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
  ctx.strokeStyle = '#2c2138'; ctx.lineWidth = 0.075 * R; ctx.beginPath(); if (kap > 0.05) { const ky = -RY + RY * 2 * kap, w = rx * g * Math.sqrt(Math.max(0, 1 - (ky / RY) ** 2)); ctx.moveTo(-w - 0.02 * R, ky + 0.02 * R - eg * 0.85); ctx.quadraticCurveTo(0, ky - 0.05 * R, w + 0.02 * R, ky + 0.02 * R + eg * 0.85); } else ctx.ellipse(0, 0, rx * g, RY, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
  ctx.strokeStyle = 'rgba(100,60,40,0.55)'; ctx.lineWidth = 0.03 * R; ctx.beginPath(); ctx.ellipse(0, 0, rx * g, RY, 0, 0.35, Math.PI - 0.35); ctx.stroke(); kiris();
  if (K.islak) { ctx.fillStyle = `rgba(214,238,250,${0.85 * K.islak})`; ctx.beginPath(); ctx.ellipse(0, RY * 0.86, rx * 0.72, 0.045 * R, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------- ortak yardımcılar
let OF = null, OFC = null, OF2 = null, OF2C = null;
function katman(ctx, ciz, sonra) { if (!OF) { OF = document.createElement('canvas'); OF.width = W; OF.height = H; OFC = OF.getContext('2d'); } const m = ctx.getTransform(); OFC.setTransform(1, 0, 0, 1, 0, 0); OFC.globalCompositeOperation = 'source-over'; OFC.globalAlpha = 1; OFC.clearRect(0, 0, W, H); OFC.setTransform(m); ciz(OFC); OFC.setTransform(1, 0, 0, 1, 0, 0); sonra(OFC); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(OF, 0, 0); ctx.restore(); }
// figürlere sahnenin ışığı: bir yandan sıcak ışık, öbür yandan yumuşak gölge
function isikli(ctx, ciz, o = {}) {
  katman(ctx, ciz, g => { g.globalCompositeOperation = 'source-atop'; const sol = o.sol, gr = g.createLinearGradient(sol ? 0 : W, 0, sol ? W : 0, H * 0.35); gr.addColorStop(0, rgba(o.isik || '#ffdca0', o.a === undefined ? 0.26 : o.a)); gr.addColorStop(0.5, rgba(o.isik || '#ffdca0', 0)); gr.addColorStop(0.55, rgba(o.golge || '#2c2c5c', 0)); gr.addColorStop(1, rgba(o.golge || '#2c2c5c', o.b === undefined ? 0.26 : o.b)); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
}
function onBulanik(ctx, ciz, px, karart = 0.35, alfa = 1) { katman(ctx, ciz, g => { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(30,30,62,${karart})`; g.fillRect(0, 0, W, H); }); /* bulanıklık için ikinci kat */ }
function bulanikFigur(ctx, ciz, px, karart = 0.3) {       // ön / arka planda alan derinliği
  if (!OF2) { OF2 = document.createElement('canvas'); OF2.width = W / 2; OF2.height = H / 2; OF2C = OF2.getContext('2d'); } const m = ctx.getTransform();
  OF2C.setTransform(1, 0, 0, 1, 0, 0); OF2C.globalCompositeOperation = 'source-over'; OF2C.clearRect(0, 0, W / 2, H / 2); OF2C.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2); ciz(OF2C); OF2C.setTransform(1, 0, 0, 1, 0, 0); OF2C.globalCompositeOperation = 'source-atop'; OF2C.fillStyle = `rgba(34,36,74,${karart})`; OF2C.fillRect(0, 0, W / 2, H / 2);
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
const DE = KARAKTER.deniz, EF = KARAKTER.efe, SE = KARAKTER.selin, ZE = KARAKTER.zeynep, ME = KARAKTER.mert, G1 = KARAKTER.gecen1, G2 = KARAKTER.gecen2, G3 = KARAKTER.gecen3;
// masada oturan: önce gövde, masa çizildikten sonra kollar
const kolsuz = (ctx, K, p, t) => insanCiz(ctx, K, Object.assign({}, p, { elA: null, elB: null }), t);
const kollar = (ctx, K, p, t) => { const B = p.R * (K.cocuk || 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0)); kolCiz(ctx, K, B, -1, p.elA, p.elTipA || 'acik', t, p.elAciA, p.esyaA); kolCiz(ctx, K, B, 1, p.elB, p.elTipB || 'acik', t, p.elAciB, p.esyaB); ctx.restore(); };
const guler = (p, t, f, a = 0.42) => { p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.8, kiz: 0 }; p.agiz = { acik: a, sekil: 'A', gulum: 1 }; p.basEgim = (p.basEgim || 0) + 2.2 * Math.sin(t * 5 + f); p.basY = 0.018 * Math.sin(t * 9 + f); };
// bileğe kol saati (önkol doğrultusunda)
const saatli = (K, h, yon) => (ctx, el, R) => { const om = [yon * 0.98 * (K.omuz || 1) * R, 0.32 * R], { dirsek } = dirsekHesap(om, [h[0] * R, h[1] * R], 1.25 * R, 1.15 * R, yon), a = Math.atan2(el[1] - dirsek[1], el[0] - dirsek[0]); ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(a); kut(ctx, -0.5 * R, -0.29 * R, 0.2 * R, 0.58 * R, 0.06 * R, '#5a3f3c', LW * 0.8, KONTUR); ctx.beginPath(); ctx.arc(-0.4 * R, 0, 0.23 * R, 0, 7); boya(ctx, '#fff6e2', KONTUR, LW * 0.9); ctx.strokeStyle = '#3d3a5c'; ctx.lineWidth = 0.035 * R; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-0.4 * R, -0.14 * R); ctx.lineTo(-0.4 * R, 0); ctx.lineTo(-0.3 * R, 0.06 * R); ctx.stroke(); ctx.restore(); };
// telefon (kucakta, arkadan görünen küçük)
const telKucuk = (g, x, y, s) => { g.save(); g.translate(x, y); kut(g, -0.3 * s, -0.5 * s, 0.6 * s, s, 0.1 * s, '#2a2f58', LW * 0.9, KONTUR); g.fillStyle = '#5a66a8'; g.beginPath(); g.arc(-0.14 * s, -0.33 * s, 0.07 * s, 0, 7); g.fill(); g.restore(); };

// ---- 1. işaret: yürüyüş
const HIZ = 640, SX = t => HIZ * (t - 1.2);
function yuruyus(ctx, t) {
  sokak(ctx, t, SX(t)); const Z = 1530, R = 128;
  const xa = 520 + 430 * (4.0 - t), xb = 520 + 430 * (5.95 - t); golge(ctx, xa, 1452, 90, 0.26); yanKisi(ctx, G1, { x: xa, zemin: 1450, R: 104, faz: t * 4.4, kos: 0, har: 0.75, bak: [0.3, 0.1], agizG: 0.4 }, t);
  golge(ctx, xb, 1462, 90, 0.26); yanKisi(ctx, G3, { x: xb, zemin: 1460, R: 100, faz: t * 4.6 + 1, kos: 0, har: 0.75, bak: [0.3, 0.1] }, t + 0.7);
  for (const x0 of [560, 1650, 2500]) birikinti(ctx, x0 - HIZ * (t - 3.42), Z + 14, 150, 24, t);
  golge(ctx, 520, Z + 2, 150, 0.36); const f = t * 6.283 - 0.9, r = yanKisi(ctx, DE, { x: 520, zemin: Z, R, faz: f, kos: 0.22, har: 1.05, egim: 5, basEgim: -2, bak: [0.7, 0.05], agizG: -0.25, kasK: 0.45 }, t);
  const kx = 520 + 0.34 * R, ky = r.boyunY + 1.46 * R; for (let i = 0; i < 7; i++) { const u = (t * 1.5 + i / 7) % 1; ctx.fillStyle = rgba('#ffb85c', 0.7 * (1 - u)); ctx.beginPath(); ctx.arc(kx - 60 - 330 * u, ky - 16 + 30 * Math.sin(i * 2.4 + u * 5), 7 * (1 - u * 0.7), 0, 7); ctx.fill(); } kor(ctx, kx, ky, 0.36 * R, 0.46 + 0.05 * Math.sin(t * 9), t, { yat: -0.75 });
  sicrama(ctx, 560 - HIZ * (t - 3.42) + 40, Z + 8, aralik(t, 3.44, 4.1), 0.62);
}
// ---- 2. işaret: aynı yüz, değişen gökyüzü
function ruhHali(ctx, t) {
  const yg = gc(t, 7.72, 8.0) * (1 - gc(t, 8.34, 8.62)), ak = gc(t, 8.34, 8.62), gu = 1 - gc(t, 7.72, 8.0); ctx.drawImage(gokSahne('gunes'), -160, -140); if (gu > 0) { ctx.save(); ctx.globalAlpha = gu; hale(ctx, 826, 586, 560, '#fff2c0', 0.85); ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.arc(826, 586, 128, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,226,140,0.55)'; ctx.beginPath(); ctx.arc(826, 586, 146, 0, 7); ctx.fill(); ctx.restore(); bulut(ctx, 250 + 90 * (t - 6.9), 420, 0.8, gu, 3, '#ffffff', '#cfe0f0'); }
  if (yg > 0) { ctx.save(); ctx.globalAlpha = yg; ctx.drawImage(gokSahne('yagmur'), -160, -140); ctx.restore(); for (const [x, y, s, k] of [[180, 330, 1.25, 2], [640, 240, 1.4, 5], [960, 420, 1.2, 7], [420, 520, 1.0, 9]]) bulut(ctx, x + 420 * (1 - gc(t, 7.62, 8.2)) - 260 * gc(t, 8.3, 8.9), y, s, yg, k, '#7e88aa', '#454d74'); }
  if (ak > 0) { ctx.save(); ctx.globalAlpha = ak; ctx.drawImage(gokSahne('aksam'), -160, -140); hale(ctx, 826, 980, 620, '#ffcf86', 0.8); ctx.fillStyle = '#fff0c4'; ctx.beginPath(); ctx.arc(826, 1010 - 30 * ak, 110, 0, 7); ctx.fill(); ctx.restore(); bulut(ctx, 260 + 30 * (t - 8.4), 480, 1.1, ak, 11, '#ffd9b0', '#c77f86'); bulut(ctx, 900, 330, 0.8, ak, 12, '#ffd9b0', '#c77f86'); }
  const p = bust(420, 1000, 205, t, 0.2); p.don = 0.35; nefes(p, t); p.elA = [-1.1, 2.9]; p.elB = [1.1, 2.9]; p.basEgim = -3 * gu + 7 * yg - 2 * ak; p.basY = 0.05 * yg;
  if (gu > 0.5) { p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.8, kiz: 0 }; p.agiz = { acik: 0.34, sekil: 'A', gulum: 1 }; } else if (yg > 0.5) { p.goz = { tip: 'yari', bak: [-0.2, 0.8] }; p.kas = { yuk: 1.1, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.75 }; } else { p.goz = { tip: 'acik', bak: [0.45, -0.25] }; p.kas = { yuk: 0.6, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.45 }; }
  p.onKol = korKol(0.85 * gu + 0.14 * yg + 0.52 * ak, t, 1.36); DE.yorgun = 0.35 + 0.4 * yg; isikli(ctx, g => insanCiz(g, DE, p, t), { isik: yg > 0.5 ? '#a9bfff' : ak > 0.5 ? '#ffb36a' : '#fff0b8', a: 0.32, golge: '#2c3268', b: 0.18 + 0.3 * yg }); DE.yorgun = 0.55;
}
// ---- telefon: yazılan, silinen, gönderilen
const BALON = [446, 812, 384, 118];
function telefonEkran(ctx, t) {
  const X = 210, Y = 330, GW = 660, GH = 1330; ctx.save(); ctx.shadowColor = 'rgba(8,10,30,0.6)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 20; kut(ctx, X, Y, GW, GH, 86, '#12152f', 0); ctx.restore(); kut(ctx, X, Y, GW, GH, 86, '#1a1e40', 7, KONTUR); ctx.strokeStyle = 'rgba(170,184,240,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(X + 9, Y + 9, GW - 18, GH - 18, 78); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(X + 26, Y + 26, GW - 52, GH - 52, 62); ctx.clip(); ctx.fillStyle = gradD(ctx, Y, Y + GH, [[0, '#2b3468'], [1, '#222a57']]); ctx.fillRect(X, Y, GW, GH); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(X, Y, GW, 178); kut(ctx, X + GW / 2 - 70, Y + 44, 140, 30, 15, '#12152f', 0);
  // başlık: kişi
  ctx.beginPath(); ctx.arc(X + 110, Y + 124, 38, 0, 7); boya(ctx, '#d9a7b4', null, 0); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X + 110, Y + 114, 14, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(X + 110, Y + 148, 25, 17, 0, Math.PI, 0); ctx.fill(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fffaf0'; ctx.font = `800 46px ${YAZI_TIPI}`; ctx.fillText('Annem', X + 168, Y + 126);
  const kay = 0; const gelen = (m, y, w) => { kut(ctx, X + 54, y, w, 100, 40, '#3d4884', 0); ctx.fillStyle = '#eef1ff'; ctx.font = `800 42px ${YAZI_TIPI}`; ctx.fillText(m, X + 88, y + 52); }; gelen('Oğlum nasılsın?', 552 + kay, 390); gelen('Sesin yorgun geldi…', 668 + kay, 478);
  // giden balon
  const g = yumusakGeriAt(aralik(t, 17.0, 17.26)); if (g > 0) { const [bx, by, bw, bh] = BALON; ctx.save(); ctx.globalAlpha = Math.min(1, g * 1.4); ctx.translate(bx + bw / 2, by + bh / 2 + 60 * (1 - g)); ctx.scale(g, g); kut(ctx, -bw / 2, -bh / 2, bw, bh, 48, '#ffc65c', 0); ctx.fillStyle = '#4a3318'; ctx.font = `900 50px ${YAZI_TIPI}`; ctx.fillText('İyiyim anne', -bw / 2 + 36, 3); ctx.translate(bw / 2 - 44, 0); ctx.strokeStyle = '#4a3318'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 1, 11, 0.3, Math.PI - 0.3); ctx.stroke(); ctx.fillStyle = '#4a3318'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 7.5, -7, 3.4, 0, 7); ctx.fill(); } ctx.restore(); }
  // yazı alanı
  const uzun = 'Aslında iyi değilim…', kisa = 'İyiyim anne', nSil = Math.round(uzun.length * (1 - aralik(t, 15.98, 16.56))), nYaz = Math.round(kisa.length * aralik(t, 16.62, 16.92)), m = t < 16.58 ? uzun.slice(0, nSil) : t < 17.0 ? kisa.slice(0, nYaz) : ''; kut(ctx, X + 48, 1086, GW - 170, 96, 48, '#161b3e', 3, 'rgba(150,166,230,0.45)'); ctx.font = `800 46px ${YAZI_TIPI}`; ctx.fillStyle = '#fffaf0'; ctx.fillText(m, X + 84, 1137); const mw = ctx.measureText(m).width; if ((t * 2.4) % 1 < 0.62) { ctx.fillStyle = '#ffc65c'; ctx.fillRect(X + 90 + mw, 1112, 5, 48); } const bas = zarfAc(t, 16.93, 17.13, 0.06, 0.1); ctx.beginPath(); ctx.arc(X + GW - 76, 1134, 44 * (1 - 0.12 * bas), 0, 7); ctx.fillStyle = '#ffc65c'; ctx.fill(); ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.moveTo(X + GW - 92, 1114); ctx.lineTo(X + GW - 54, 1134); ctx.lineTo(X + GW - 92, 1154); ctx.lineTo(X + GW - 84, 1134); ctx.closePath(); ctx.fill();
  // tuşlar
  ctx.fillStyle = 'rgba(14,18,46,0.55)'; ctx.fillRect(X, 1206, GW, 500); const sil = t > 15.94 && t < 16.58; for (let j = 0; j < 4; j++) { const n = [10, 9, 9, 5][j], bw = [54, 54, 54, 0][j]; let x = X + 40 + [0, 28, 28, 0][j]; for (let i = 0; i < n; i++) { const w = j < 3 ? bw : [86, 60, 270, 60, 86][i]; const silTus = j === 2 && i === n - 1, r = silTus && sil ? '#ffc65c' : '#48538f'; kut(ctx, x, 1224 + j * 98, w - 8 + (silTus ? 30 : 0), 82, 13, r, 0); if (silTus) { ctx.strokeStyle = sil ? '#3a2a1c' : '#eef1ff'; ctx.lineWidth = 6; ctx.lineCap = ctx.lineJoin = 'round'; const X0 = x + 40, Y0 = 1265 + j * 98; ctx.beginPath(); ctx.moveTo(X0 + 16, Y0); ctx.lineTo(X0 - 16, Y0); ctx.moveTo(X0 - 4, Y0 - 13); ctx.lineTo(X0 - 17, Y0); ctx.lineTo(X0 - 4, Y0 + 13); ctx.stroke(); } x += w + (j < 3 ? 4 : 8); } }
  ctx.restore(); ctx.fillStyle = 'rgba(210,222,255,0.05)'; ctx.beginPath(); ctx.moveTo(X + 60, Y + 30); ctx.lineTo(X + 300, Y + 30); ctx.lineTo(X + 30, Y + 900); ctx.lineTo(X + 30, Y + 90); ctx.closePath(); ctx.fill();
}
function elTelefonda(ctx, t) {                 // sağ el: sol kenarda dört parmak ucu, sağdan gelen başparmak
  const L = 8, kap = (a, b, w, r) => { ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = w + L; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); ctx.strokeStyle = r; ctx.lineWidth = w; ctx.stroke(); };
  [[930, 226], [1052, 234], [1172, 230], [1284, 218]].forEach(([y, x]) => { kap([150, y + 14], [x, y], 88, DE.deri); ctx.fillStyle = '#f9dcc4'; ctx.beginPath(); ctx.ellipse(x + 14, y - 3, 23, 27, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(140,90,80,0.4)'; ctx.lineWidth = 3; ctx.stroke(); });
  // başparmak: silme tuşu → gönder tuşu
  const w1 = gc(t, 15.55, 15.9), w2 = gc(t, 16.56, 16.9), w3 = gc(t, 17.16, 17.5), tik = 5 * Math.sin(t * 34) * (t > 15.96 && t < 16.56 ? 1 : 0) + 7 * zarfAc(t, 16.92, 17.12, 0.06, 0.08), tx = kar(kar(kar(880, 806, w1), 806, w2), 890, w3), ty = kar(kar(kar(1530, 1486, w1), 1168, w2), 1420, w3) + tik;
  const ucgen = () => { ctx.beginPath(); ctx.moveTo(1200, 1980); ctx.bezierCurveTo(1200, 1700, 1130, 1500, 1010, 1470); ctx.bezierCurveTo(930, 1560, 880, 1700, 820, 1980); ctx.closePath(); }; ucgen(); boya(ctx, DE.deri, KONTUR, L); kap([1010, 1640], [kar(1010, tx, 0.55) + 40, kar(1640, ty, 0.5)], 122, DE.deri); kap([kar(1010, tx, 0.55) + 40, kar(1640, ty, 0.5)], [tx, ty], 104, DE.deri); ctx.strokeStyle = DE.deri; ctx.lineWidth = 116; ctx.beginPath(); ctx.moveTo(1030, 1720); ctx.lineTo(kar(1010, tx, 0.55) + 40, kar(1640, ty, 0.5)); ctx.stroke(); const a = Math.atan2(ty - kar(1640, ty, 0.5), tx - kar(1010, tx, 0.55) - 40); ctx.save(); ctx.translate(tx, ty); ctx.rotate(a); ctx.fillStyle = '#f9dcc4'; ctx.beginPath(); ctx.ellipse(14, 0, 34, 28, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(140,90,80,0.4)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(800, 2100); ctx.lineTo(830, 1850); ctx.quadraticCurveTo(1010, 1800, 1240, 1840); ctx.lineTo(1240, 2100); ctx.closePath(); boya(ctx, DE.ust.bant, KONTUR, L);
}
// ---- 4. işaret: özçekim (donup duvardaki fotoğraf olur)
const FT = 21.24, SELFI_KAM = u => ({ hx: 540, hy: 960, sx: 540, sy: 960, z: 1.02 + 0.03 * u });
function selfi(ctx, t0) {
  const t = Math.min(t0, FT); bulanik(ctx, 'parkselfi', g => park(g, 0), 13, 540, 760, 1.15); bokeh(ctx, t, [[150, 260, 44, '#fff2c0', 0], [380, 180, 30, '#ffe0a0', 1], [760, 230, 52, '#fff6d8', 2], [960, 330, 34, '#ffe0a0', 3]], 0.55);
  const k = (K, x, y, R, f, e, d) => { const p = bust(x, y, R, t, f); p.basEgim = e; p.don = d; guler(p, t, f); return [K, p]; }, L = [k(EF, 235, 610, 158, 0.4, 9, 0.5), k(ME, 850, 590, 162, 1.7, -8, -0.5), k(SE, 178, 1010, 160, 2.6, 7, 0.6), k(ZE, 905, 1000, 158, 3.9, -8, -0.6)]; L[0][1].elA = [-1.0, 2.6]; L[1][1].elB = [1.0, 2.6]; L[2][1].elA = [-0.95, 0.35]; L[2][1].elTipA = 'acik'; L[2][1].elAciA = derece(-10); L[2][1].elB = null; L[0][1].elB = L[1][1].elA = L[3][1].elA = null; L[3][1].elB = [0.9, 2.5];
  const p = bust(540, 905, 206, t, 5); guler(p, t, 5, 0.6); p.basEgim = -4 + 1.5 * Math.sin(t * 4); p.elA = [-1.2, 2.7]; p.elB = null; p.onKol = korKol(1, t, 1.08); isikli(ctx, g => { for (const [K, q] of L) insanCiz(g, K, q, t); insanCiz(g, DE, p, t);
    // kameraya uzanan kol
    const a = elYeri(p, [0.98 * DE.omuz, 0.34]); g.beginPath(); g.moveTo(a[0] - 52, a[1] - 40); g.quadraticCurveTo(a[0] + 40, a[1] - 74, a[0] + 100, a[1] + 40); g.quadraticCurveTo(1040, 1500, 1330, 1880); g.lineTo(1010, 2160); g.quadraticCurveTo(820, 1640, a[0] - 46, a[1] + 88); g.closePath(); boya(g, DE.ust.renk, KONTUR, LW * 1.3); g.strokeStyle = 'rgba(120,70,30,0.35)'; g.lineWidth = 8; g.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[a[0] + 66, a[1] + 170, a[0] + 128, a[1] + 120], [a[0] + 130, a[1] + 330, a[0] + 208, a[1] + 262]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 12, (y0 + y1) / 2 + 10, x1, y1); g.stroke(); } }, { isik: '#fff0b8', a: 0.3, golge: '#5a4a80', b: 0.14 }); huzme(ctx, t, 0.7, 980, '#fff0c0');
}
let FK = null; function fotoResmi() { if (!FK) { FK = document.createElement('canvas'); FK.width = W; FK.height = H; const g = FK.getContext('2d'); g.save(); kamera(g, SELFI_KAM(1)); selfi(g, FT); g.restore(); tonla(g, ['#ffd98a', 0.16]); } return FK; }
// ---- odada yerde oturan
function yerde(x, R, t, f) { const p = cokmus(x, 1770, R, t, f); p.kirp = false; nefes(p, t); return p; }

// ---------------------------------------------------------------- ÇEKİMLER
const CEKIMLER = [
  // 0 — "Bir insanın moral olarak bittiğini anlamanın 4 yolu" → yağmurlu gece, tek loş pencere
  plan(0, 2.95, KM(540, 960, 1.0, 960, { zoom: 0.07 }), function (ctx, t) {
    cepheGece(ctx, t, () => { const p = bust(540, 1080, 124, t, 0.4); p.don = -0.45; p.basEgim = -7 + 1.2 * Math.sin(t * 0.8); p.goz = { tip: 'yari', bak: [-0.45, 0.6] }; p.kas = { yuk: 1, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.25 }; p.elA = [-0.52, 2.12]; p.elB = [0.52, 2.12]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(56); p.elAciB = derece(-56); nefes(p, t); p.onKol = (g, B) => { korKol(0.36 + 0.05 * Math.sin(t * 3.1), t, 1.06)(g, B); fincan(g, 0, 2.08 * B, B / 100, t); }; isikli(ctx, g => insanCiz(g, DE, p, t), { isik: '#a9bfff', a: 0.22, golge: '#1c2250', b: 0.32 }); });
  }, { on(ctx, t) { yagmur(ctx, t, 110, 0.34, { hiz: 1250 }); } }),
  // 1 — "Böyle kişiler genelde çok hızlı yürür" → su birikintisindeki adımdan bütün sokağa tek çekim
  plan(2.95, 5.42, (u, t) => { const e = gc(t, 3.5, 4.75); return { hx: kar(560, 540, e), hy: kar(1400, 960, e), sx: 540, sy: kar(1010, 960, e), z: kar(2.35, 1.03, e) * (1 + 0.02 * u) }; }, (ctx, t) => yuruyus(ctx, t), { ton: ['#8f9ad8', 0.12], gec: { tip: 'damla', s: 1.0, o: 0.5, p: [930, -60], h: [600, 1330], r: 30 } }),
  // 2 — "ve her zaman aceleci davranır" → saate bakarak yürüyen genç, hızla dönen sokak saati
  plan(5.42, 6.96, KM(540, 960, 1.0, 960, { zoom: 0.04 }), function (ctx, t) {
    bulanik(ctx, 'cadde', cadde, 12, 540, 960, 1.0); bokeh(ctx, t, [[120, 700, 26, '#ffe0a0', 0], [250, 610, 18, '#ffd08a', 2], [930, 900, 24, '#ffe0a0', 1], [420, 830, 14, '#ffd08a', 3]], 0.6); const L = 5.42;
    bulanikFigur(ctx, g => { const a = dur(120 - 44 * (t - L), 1700, 92 + 10 * (t - L), t, 0.6); adim(a, t, 0.8); insanCiz(g, G2, a, t); const b = dur(965 + 40 * (t - L), 1720, 96 + 10 * (t - L), t, 1.6); adim(b, t, 0.8, 2); insanCiz(g, G1, b, t); }, 5, 0.1); sokakSaati(ctx, 815, 600, 135, 1 + (t - L) * 0.7, 2.4 + (t - L) * 5.4);
    const h = [0.16, 1.36], p = dur(400, 2080, 172, t, 0.9); adim(p, t, 1.55); p.don = 0.3; p.basEgim = 6; const bak = t > 5.75 && t < 6.62; p.goz = bak ? { tip: 'acik', bak: [0.5, 0.95] } : { tip: 'acik', bak: [0.1, 0.05] }; p.kas = { yuk: 0.7, kiz: 0.45 }; p.agiz = { acik: 0, gulum: -0.35 }; p.elA = [-1.2, 2.6 + 0.2 * Math.sin(t * 9.7)]; p.elB = karN([1.12, 2.5], h, gc(t, 5.36, 5.7)); p.elTipB = 'yumruk'; p.esyaB = saatli(DE, p.elB, 1); p.onKol = korKol(0.42 + 0.06 * Math.sin(t * 11), t, 0.74, -0.2 * Math.sin(t * 9.7)); isikli(ctx, g => insanCiz(g, DE, p, t), { isik: '#ffe2b0', a: 0.24, golge: '#39407a', b: 0.16 });
  }, { ton: ['#8f9ad8', 0.12], gec: { tip: 'gecen', s: 0.95 } }),
  // 3 — "Ruh halleri çok hızlı değişir" → aynı yüz, üç gökyüzü
  plan(6.96, 9.16, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => ruhHali(ctx, t), { ton: ['#8f9ad8', 0.04], gec: { tip: 'daire', s: 1.05, o: 0.55, p: [826, 586], r0: 142 }, on(ctx, t) { const yg = gc(t, 7.78, 8.02) * (1 - gc(t, 8.3, 8.54)); yagmur(ctx, t, 130, 0.5 * yg, { hiz: 1700, aci: 0.16 }); } }),
  // 4 — "hiçbir neden yokken aniden hüzünlenir" → neşeli masada sönen gülüş
  plan(9.16, 11.6, (u, t) => ({ hx: 540, hy: 960, sx: 540, sy: 960, z: 1.02 + 0.03 * u + 0.09 * gc(t, 10.3, 11.4) }), function (ctx, t) {
    const h = gc(t, 10.32, 10.95); bulanik(ctx, 'kafe', kafe, 13, 540, 900, 1.05); ampuller(ctx, t, 1 - 0.7 * h); const se = bust(196, 820, 140, t, 0.5), me = bust(886, 795, 146, t, 2.2); se.don = 0.7; me.don = -0.7; se.basEgim = 5; me.basEgim = -5; guler(se, t, 0.4); guler(me, t, 2.1); se.elA = [-0.5, 1.95]; se.elB = [0.72, 1.9]; me.elA = [-0.78, 1.9]; me.elB = [0.5, 1.95]; isikli(ctx, g => { kolsuz(g, SE, se, t); kolsuz(g, ME, me, t); }, { isik: '#ffc98a', a: 0.24, golge: '#3a2c5c', b: 0.2 });
    const kar1 = (a, y) => { if (h <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(110,110,130,${0.8 * h * a})`; ctx.fillRect(0, y, W, H); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(72,84,150,${0.72 * h * a})`; ctx.fillRect(0, y, W, H); ctx.restore(); }; const M = 1370; ctx.fillStyle = gradD(ctx, M, 1950, [[0, '#4a3448'], [1, '#33283f']]); ctx.fillRect(-300, M + 40, 1700, 900); kar1(1, 0);
    const p = this.p = bust(540, 825, 162, t, 1.1); p.basEgim = 2 * Math.sin(t * 3) * (1 - h) + 6 * h; p.basY = 0.07 * h; if (h < 0.35) { p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.8, kiz: 0 }; p.agiz = { acik: 0.4 * (1 - 2.2 * h), sekil: 'A', gulum: 1 - h }; } else { p.goz = { tip: h < 0.7 ? 'acik' : 'yari', bak: [0, 0.35 + 0.6 * h] }; p.kas = { yuk: 1.1, kiz: 0 }; p.agiz = { acik: 0, gulum: kar(0.2, -0.7, aralik(h, 0.35, 1)) }; } p.kirp = false; DE.islak = h; p.onKol = korKol(kar(0.85, 0.12, h), t, 1.0); isikli(ctx, g => kolsuz(g, DE, p, t), { isik: h > 0.5 ? '#b4c6ff' : '#ffc98a', a: 0.26, golge: '#2c2c5c', b: 0.16 + 0.16 * h }); DE.islak = 0; ctx.fillStyle = hexKar('#43304a', '#1f2040', h); ctx.fillRect(-300, M + 90, 1700, 900); masa(ctx, M); ctx.save(); ctx.beginPath(); ctx.ellipse(540, M, 720, 168, 0, 0, 7); ctx.rect(-300, M, 1700, 800); ctx.clip(); kar1(0.8, 0); ctx.restore();
    p.elA = [-0.56, 1.92]; p.elB = [0.56, 1.92]; p.elAciA = derece(52); p.elAciB = derece(-52); ctx.save(); if (h > 0) ctx.filter = `saturate(${1 - 0.6 * h}) brightness(${1 - 0.36 * h})`; cayBardak(ctx, 236, M + 10, 1.12, t); cayBardak(ctx, 850, M + 6, 1.12, t); kollar(ctx, SE, se, t); kollar(ctx, ME, me, t); ctx.restore(); cayBardak(ctx, 540, M + 26, 1.34, t, { soguk: h > 0.6 }); kollar(ctx, DE, p, t);
  }, { ton: ['#ffb27a', 0.08], ust(ctx, t) { gozYasi(ctx, DE, this.p, 1, aralik(t, 10.62, 11.24) * 1.2, 1.5); }, gec: { tip: 'sis', s: 0.64 } }),
  // 5 — "Çoğu zaman etrafa boş boş bakar" → yağmurlu tramvay camında dalıp giden yüz
  plan(11.6, 14.18, (u, t) => ({ hx: 540 + 3 * Math.sin(t * 2.3), hy: 950 + 4 * Math.sin(t * 3.7) + 2 * Math.sin(t * 9), sx: 540, sy: 960, z: 1.02 + 0.07 * u }), function (ctx, t) {
    tramvay(ctx, t, () => { kut(ctx, 180, 1010, 470, 700, 70, '#74485a', 6); kut(ctx, 720, 1060, 380, 700, 70, '#74485a', 6); bulanikFigur(ctx, g => { const q = bust(915, 1010, 122, t, 2.6); q.basEgim = 16; q.goz = { tip: 'kapali' }; q.kirp = false; q.agiz = { acik: 0, gulum: 0 }; q.elA = [-0.7, 2.6]; q.elB = [0.7, 2.6]; insanCiz(g, G1, q, t); }, 4, 0.3);
      const p = bust(415, 905, 176, t, 0.8), d = gc(t, 12.4, 13.6); p.basEgim = -10 + 0.8 * Math.sin(t * 2.3); p.basX = -0.07; p.egim = -3; p.don = 0.15; p.kirp = t > 12.96 && t < 13.12; p.goz = { tip: 'acik', kapak: 0.27, bak: [kar(0.1, 0.34, d), 0.12] }; p.kas = { yuk: 0.6, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.3 }; p.elA = [-0.95, 2.8]; p.elB = [0.95, 2.8]; p.onKol = korKol(0.2 + 0.03 * Math.sin(t * 2.6), t, 1.12); DE.yorgun = 0.9; isikli(ctx, g => insanCiz(g, DE, p, t), { isik: '#ffcf96', a: 0.2 + 0.1 * Math.sin(t * 2.4), golge: '#20264e', b: 0.4, sol: true }); DE.yorgun = 0.55; });
  }, { gec: { tip: 'damla', s: 1.0, o: 0.42, p: [640, 890], h: [540, 1262], r: 19 }, on(ctx, t) { yagmur(ctx, t, 60, 0.26, { hiz: 1500, aci: -0.12, tohum: 8 }); } }),
  // 6 — "devamlı bir şey düşünür" → gece odası, başının üstünde dolanan düşünce yumağı
  plan(14.18, 15.46, KM(500, 1000, 1.2, 930, { zoom: 0.07 }), function (ctx, t) {
    oda(ctx, t); golge(ctx, 480, 1772, 250, 0.5); const p = yerde(480, 134, t, 0.4); p.basEgim = 5; p.goz = { tip: 'yari', bak: [0.05, 0.95] }; p.kas = { yuk: 0.6, kiz: 0.5 }; p.agiz = { acik: 0, gulum: -0.4 }; p.elA = [-0.42, 2.3]; p.elB = [0.42, 2.3]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(48); p.elAciB = derece(-48); p.onKol = (g, B) => { korKol(0.22, t, 1.0)(g, B); telKucuk(g, 0, 2.12 * B, 0.98 * B); }; DE.yorgun = 0.9; isikli(ctx, g => insanCiz(g, DE, p, t), { sol: true, isik: '#b9caff', a: 0.3, golge: '#151a42', b: 0.44 }); DE.yorgun = 0.55; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 480, 1330, 250, '#8fb0ff', 0.34); ctx.restore();
  }, { ust(ctx, t) { yumak(ctx, 486, 868, 520, 560, 330, 175, 0.16 + 0.84 * Math.pow(aralik(t, 13.9, 15.7), 0.9), t); }, gec: { tip: 'tunel', s: 1.0 } }),
  // 7 — "ama düşündüğü şeyden kimseye bahsetmez" → yazar, siler, "İyiyim" gönderir
  plan(15.46, 17.74, KM(540, 960, 1.0, 960, { zoom: 0.03 }), function (ctx, t) { bulanik(ctx, 'odatel', g => oda(g, 0), 16, 560, 1050, 1.15); bokeh(ctx, t, [[120, 520, 40, '#8fa6ff', 0], [930, 700, 30, '#8fa6ff', 2], [980, 360, 46, '#a9b8ff', 1]], 0.4); telefonEkran(ctx, t); elTelefonda(ctx, t); }, { ton: ['#6a78c8', 0.06], gec: { tip: 'iceri', s: 0.85, p: [530, 1310], g: 1.1 } }),
  // 8 — "Bu tür insanlar genellikle dışarıda" → güneşli park, topluluğun en neşelisi
  plan(17.74, 19.72, KM(540, 1010, 1.05, 960, { zoom: 0.08 }), function (ctx, t) {
    park(ctx, t); const Z = 1650, k = (K, x, z, R, f, d) => { const p = dur(x, z, R, t, f); p.don = d; p.bacak = { A: [-0.45, 5.55], B: [0.45, 5.55] }; guler(p, t, f); golge(ctx, x, z + 4, 118, 0.3); return p; }; const ef = k(EF, 128, 1600, 102, 0.3, 0.6), me = k(ME, 952, 1604, 106, 1.9, -0.6), se = k(SE, 322, Z, 104, 2.8, 0.6), ze = k(ZE, 768, Z, 104, 4.1, -0.6), zi = Math.abs(Math.sin((t - 17.6) * 4.4)), de = k(DE, 545, Z + 34, 118, 5, 0); de.y -= 34 * zi; de.agiz.acik = 0.55; const s = 0.12 * Math.sin(t * 8.8); de.elA = [-1.62 + s, -1.8]; de.elB = [1.62 + s, -1.8]; de.elTipA = de.elTipB = 'acik'; de.onKol = korKol(0.95, t, 1.4);
    se.elA = [-0.5, 1.25]; se.elB = [0.42, 1.2]; se.elTipA = se.elTipB = 'acik'; ze.elA = [-0.42, 1.2]; ze.elB = [0.5, 1.25]; ze.elTipA = ze.elTipB = 'acik'; ef.elB = [1.42, 0.1 + 0.1 * Math.sin(t * 7)]; ef.elTipB = 'acik'; ef.elA = [-1.1, 2.8]; me.elA = [-1.45, 0.1 - 0.1 * Math.sin(t * 7)]; me.elTipA = 'acik'; me.elB = [1.1, 2.8]; for (const q of [se, ze]) { const a = 0.1 * Math.abs(Math.sin(t * 8)); q.elA[0] -= a; q.elB[0] += a; }
    isikli(ctx, g => { insanCiz(g, EF, ef, t); insanCiz(g, ME, me, t); insanCiz(g, SE, se, t); insanCiz(g, ZE, ze, t); insanCiz(g, DE, de, t); }, { isik: '#fff0b8', a: 0.26, golge: '#4a4a86', b: 0.16 }); huzme(ctx, t, 0.9, 1000, '#fff0c0'); for (const [x, y, f] of [[250, 700, 0], [840, 660, 2], [430, 560, 4], [690, 580, 5]]) parilti(ctx, x, y + 14 * Math.sin(t * 2 + f), 17, 0.5 + 0.5 * Math.sin(t * 5 + f), '#fff2c0');
  }, { ton: ['#ffd98a', 0.16], gec: { tip: 'balon', s: 0.95, o: 0.3, r: [640, 868, 395, 121] } }),
  // 9 — "güler yüzlüler" → arkadaşlarla özçekim; kare fotoğraf olarak donar
  plan(19.72, 21.44, u => SELFI_KAM(sinirla(u)), (ctx, t) => selfi(ctx, t), { ton: ['#ffd98a', 0.16], gec: { tip: 'iceri', s: 0.8, p: [540, 900] }, on(ctx, t) { const a = Math.sin(Math.PI * aralik(t, 20.96, 21.44)) ** 2; if (a > 0) { ctx.fillStyle = `rgba(255,250,232,${0.24 * a})`; ctx.fillRect(0, 0, W, H); } } }),
  // 10 — "ama yalnız kaldıklarında onları tanıyamazsınız" → fotoğraf karanlık odanın duvarında; altında o
  plan(21.44, 24.16, (u, t) => { const e = yumusak(aralik(t, 21.5, 22.72)), z = 1.13; return { hx: FOTO.x, hy: FOTO.y, sx: kar(540, 540 + (FOTO.x - 580) * z, e), sy: kar(960, 960 + (FOTO.y - 1080) * z, e), z: Math.exp(kar(Math.log(W / FOTO.w), Math.log(z), e)) * (1 + 0.025 * gc(t, 22.6, 24.3)) }; }, function (ctx, t) {
    oda(ctx, t); golge(ctx, 500, 1772, 250, 0.5); const h = gc(t, 22.55, 23.1), p = this.p = yerde(500, 134, t, 0.4); p.don = kar(0.5, -0.1, h); p.basEgim = kar(3, 9, h); p.basY = (p.basY || 0) + 0.09 * h; p.goz = h < 0.45 ? { tip: 'acik', bak: [0.5, -0.5] } : { tip: 'yari', bak: [-0.1, 0.95] }; p.kas = { yuk: kar(0.5, 1.15, h), kiz: 0 }; p.agiz = { acik: 0, gulum: kar(0.85, -0.8, h) }; p.elA = [-0.34, 2.45]; p.elB = [0.34, 2.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(68); p.elAciB = derece(-68); p.onKol = korKol(kar(0.5, 0.09, gc(t, 22.4, 23.4)) + 0.02 * Math.sin(t * 13), t, 1.02); DE.islak = h; DE.yorgun = 0.55 + 0.45 * h; isikli(ctx, g => insanCiz(g, DE, p, t), { sol: true, isik: '#b9caff', a: 0.3, golge: '#151a42', b: 0.46 }); DE.islak = 0; DE.yorgun = 0.55;
  }, { ust(ctx, t) { cerceve(ctx, fotoResmi()); const a = 0.34 * gc(t, 21.6, 22.7); ctx.fillStyle = `rgba(24,30,78,${a})`; ctx.fillRect(FOTO.x - FOTO.w / 2 - 26, FOTO.y - FOTO.h / 2 - 26, FOTO.w + 52, FOTO.h + 52); gozYasi(ctx, DE, this.p, -1, aralik(t, 23.2, 24.1) * 1.3, 1.5); }, on(ctx, t) { havadaToz(ctx, t, 22, 0.4, '#cdd8ff'); } }),
  // 11 — "Bunlardan kurtulmak" → bir dost yanına oturur, ışığını paylaşır
  plan(24.16, 25.46, KM(640, 1190, 1.36, 900, { zoom: 0.08 }), function (ctx, t) {
    oda(ctx, t); const a = gc(t, 23.9, 24.6), y = gc(t, 24.76, 25.06); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(26px)'; ctx.fillStyle = `rgba(255,190,110,${0.42 * a})`; ctx.beginPath(); ctx.moveTo(1300, 620); ctx.lineTo(1300, 1980); ctx.lineTo(180, 1980); ctx.lineTo(420, 1420); ctx.closePath(); ctx.fill(); ctx.restore(); golge(ctx, 480, 1772, 250, 0.5); golge(ctx, 812, 1786, 250, 0.45);
    const p = yerde(480, 134, t, 0.4), q = yerde(812, 138, t, 1.9); q.y += 10; q.don = -0.75; q.basEgim = -5; q.goz = { tip: 'acik', bak: [-0.6, 0.12] }; q.kas = { yuk: 0.7, kiz: 0 }; q.agiz = { acik: 0, gulum: 0.75 }; q.elA = hedef(q, 1, 480 + 136, p.y + 46); q.elTipA = 'acik'; q.elAciA = derece(-64); q.elB = [0.55, 2.5]; q.elTipB = 'acik'; q.elAciB = derece(-40); q.onKol = korKol(0.95, t, 1.36);
    const b = gc(t, 24.3, 24.75); p.don = kar(-0.1, 0.7, b); p.basEgim = kar(9, 3, b); p.goz = b < 0.4 ? { tip: 'yari', bak: [-0.1, 0.95] } : { tip: 'acik', bak: [0.6, -0.05] }; p.kas = { yuk: 1.1, kiz: 0 }; p.agiz = { acik: 0, gulum: kar(-0.6, 0.65, gc(t, 24.6, 25.0)) }; p.elA = [-0.34, 2.45]; p.elB = [0.34, 2.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(68); p.elAciB = derece(-68); p.onKol = korKol(kar(0.1, 0.95, y), t, 1.02); DE.islak = 0.9; isikli(ctx, g => { insanCiz(g, DE, p, t); insanCiz(g, EF, q, t); }, { isik: '#ffc27a', a: 0.12 + 0.28 * a, golge: '#1a1f4c', b: 0.42 }); DE.islak = 0;
    const s = gc(t, 24.42, 24.84); this.p = p; if (s > 0 && s < 1) { for (let i = 0; i < 9; i++) { const v = sinirla(s - i * 0.035), X = kar(812, 480, v), Y = kar(q.y + 1.36 * 138, p.y + 1.02 * 134, v) - 120 * Math.sin(v * Math.PI); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, X, Y, 60 - i * 5, '#ffb85c', 0.7 - i * 0.07); ctx.restore(); if (!i) { ctx.fillStyle = '#fff2cc'; ctx.beginPath(); ctx.arc(X, Y, 11, 0, 7); ctx.fill(); } } }
  }, { ust(ctx, t) { const y = gc(t, 24.76, 25.06); kor(ctx, 480, this.p.y + 1.02 * 134, 0.34 * 134, 0.95 * y, t); }, gec: { tip: 'isik', s: 0.7, p: [1010, 900] } }),
  // 12 — "ve başarıyı keşfetmek için" → tepede gün doğumu
  plan(25.46, 27.6, KM(540, 960, 1.12, 960, { zoom: -0.08 }), function (ctx, t) {
    const u = gc(t, 25.2, 27.5); gunDogumu(ctx, t, u); for (let i = 0; i < 5; i++) kus(ctx, 170 + i * 74 + (t - 25.4) * 60, 560 - i * 30 + (i % 2) * 46 - (t - 25.4) * 16, 0.62 - i * 0.05, t, i * 1.3); const y = gc(t, 25.0, 26.5), har = 1 - gc(t, 26.2, 26.6), kol = gc(t, 26.35, 27.2), Z = kar(1462, 1402, y), R = kar(104, 96, y); golge(ctx, 566, Z + 4, 120, 0.4); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 566, Z - 520, 380, '#ffdc96', 0.5); ctx.restore();
    isikli(ctx, g => arkaKisi(g, DE, { x: 566, zemin: Z, R, faz: t * 7.4, har, basEgim: -3 * kol, elTip: kol > 0.35 ? 'acik' : 'yumruk', elA: [-1.0 - 2.36 * Math.sin(kar(0.08, 2.62, kol)), 0.34 + 2.36 * Math.cos(kar(0.08, 2.62, kol))], elB: [1.0 + 2.36 * Math.sin(kar(0.08, 2.62, kol)), 0.34 + 2.36 * Math.cos(kar(0.08, 2.62, kol))] }, t), { isik: '#ffd68c', a: 0.4, golge: '#4a3a78', b: 0.3 });
  }, { ton: ['#ffce8a', 0.14], on(ctx, t) { havadaToz(ctx, t, 40, 0.9, '#fff0c0'); }, gec: { tip: 'daire', s: 1.05, o: 0.34, p: [318, 1082], r0: 44 } }),
];

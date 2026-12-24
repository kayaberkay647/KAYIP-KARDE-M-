// DÜNYA MALI — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
const plan = (a, b, kam, ciz, o = {}) => Object.assign({ a, b, kam, ciz }, o);
const gc = (t, a, b) => yumusak(aralik(t, a, b));
function dur(x, zemin, R, t, faz, c = 1) { const p = kisi(x, zemin, R, t, faz, c); p.y = zemin - 5.86 * R * c; p.agiz = { acik: 0, gulum: 0.4 }; p.elTipA = p.elTipB = 'yumruk'; p.elA = [-1.05, 2.9]; p.elB = [1.05, 2.9]; return p; }
// yakın plan: başın ortası (x, y)
const bust = (x, y, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = y + R + 0.3 * R * c; return p; };
const cokmus = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.3 * R * c; p.bacak = { diz: true }; return p; };
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const giydir = (K, ust, o = {}) => Object.assign({}, K, { ust: Object.assign({}, K.ust, ust), alt: ust.renk || K.alt }, o);
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const kolBoya = (g, n, w, r, lw) => { g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = w + lw * 2; g.beginPath(); g.moveTo(...n[0]); g.quadraticCurveTo(...n[1], ...n[2]); g.stroke(); g.strokeStyle = r; g.lineWidth = w; g.stroke(); };
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const kus = (ctx, t, L) => { for (const [x, y, s, f, v, k] of L) guvercin(ctx, x + v * t, y + 16 * Math.sin(t * 1.3 + f), s, t, f, v < 0 ? -1 : 1, k); };
const ISIK = { sol: true, a: 0.24, b: 0.2 }, ISAG = { sol: false, a: 0.26, b: 0.2 };

// helal sofra: uzun yer sofrası, aile ve komşular
function sofra(ctx, t) {
  konak(ctx, t, { havuz: 0 }); ctx.fillStyle = 'rgba(70,36,50,0.16)'; ctx.fillRect(-320, -200, 1720, 2350); const arka = [[S2, 180, 0.4], [GLD, 420, 0.1], [GD, 660, -0.1], [KA, 890, -0.4]], yan = [[S4, 40, 1440, 1], [S3, 1040, 1440, -1]];
  isikli(ctx, g => { arka.forEach(([K, x, d], i) => { const p = cokmus(x, 1330, 66, t, i * 1.3); golge(g, x, 1334, 130, 0.35); p.don = d; const m = Math.sin(t * 2.4 + i * 1.7) > 0.2; yuz(p, m ? 'mutlu' : 'acik', [d * 1.4, 0.3], 0.5, 0, 0.85); const w = Math.max(0, Math.sin(t * 2.6 + i * 2)); el(p, [-0.6, 2.5], [0.62, 2.5 - 0.9 * w], 30, -40); nefes(p, t); insanCiz(g, K, p, t); }); for (const [K, x, z, y] of yan) yanKisi(g, K, { x, zemin: z, R: 62, yon: y, diz: true, elOn: [1.4, 1.7 - 0.2 * Math.sin(t * 2.6 + x)], elArka: [1.2, 1.9], mutlu: Math.sin(t * 2 + x) > 0, gul: false }, t); }, { sol: false, a: 0.2, b: 0.12, isik: '#ffcf86' });
  // sofra örtüsü ve yemekler
  ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(74,46,28,0.75)'; ctx.lineWidth = 5; ctx.fillStyle = '#f6ecd2'; ctx.beginPath(); ctx.moveTo(150, 1312); ctx.lineTo(930, 1312); ctx.quadraticCurveTo(1010, 1410, 1050, 1512); ctx.quadraticCurveTo(540, 1560, 30, 1512); ctx.quadraticCurveTo(70, 1410, 150, 1312); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#1f8a5e'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(172, 1330); ctx.lineTo(908, 1330); ctx.quadraticCurveTo(978, 1412, 1010, 1494); ctx.quadraticCurveTo(540, 1534, 70, 1494); ctx.quadraticCurveTo(102, 1412, 172, 1330); ctx.stroke(); ctx.strokeStyle = '#d6a54a'; ctx.lineWidth = 3; ctx.stroke();
  const kap = (x, y, r, c, ic) => { ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x - r * 0.8, y + r * 0.62, x, y + r * 0.64); ctx.quadraticCurveTo(x + r * 0.8, y + r * 0.62, x + r, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, 7); ctx.fill(); ctx.stroke(); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * 0.62 * Math.sqrt(i / 9); ctx.fillStyle = ic[i % ic.length]; ctx.beginPath(); ctx.arc(x + Math.cos(a) * q, y - r * 0.08 + Math.sin(a) * q * 0.3, r * 0.2, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); } };
  ekmekCiz(ctx, 330, 1372, 62, 0.05); ekmekCiz(ctx, 760, 1376, 62, -0.05); ekmekCiz(ctx, 540, 1470, 78, 0); kap(545, 1360, 70, '#c98350', ['#e0c07a', '#c9973f']); kap(220, 1440, 58, '#5f8a88', ['#6b3f28', '#8a5a34']); kap(860, 1440, 58, '#b0683e', ['#a8344a', '#c9546a']); kap(360, 1452, 44, '#d8b070', ['#8a9450', '#6f7a3e']); kap(720, 1456, 44, '#d8b070', ['#f0d28a', '#e8c25a']); for (let i = 0; i < 3; i++) { const v = (t * 0.4 + i / 3) % 1; ctx.strokeStyle = `rgba(255,250,236,${0.5 * Math.sin(v * Math.PI)})`; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(530 + i * 16, 1330 - v * 90); ctx.quadraticCurveTo(516 + i * 16, 1310 - v * 90, 534 + i * 16, 1290 - v * 90); ctx.stroke(); } ctx.restore();
  bulanikFigur(ctx, g => { arkaKisi(g, KK, { x: 330, zemin: 1880, R: 96, har: 0, basEgim: 6 * Math.sin(t * 1.6) }, t); arkaKisi(g, S1, { x: 830, zemin: 1960, R: 96, har: 0, basEgim: 3 }, t); }, 4, 0.2);
}

function muhafizK(g, x, z, R, yon, t, f = 0) { golge(g, x, z + 4, R * 1.7); mizrak(g, x + yon * R * 1.42, z - 4, R * 7.6, R / 60); yanKisi(g, f % 2 ? giydir(HD, { ic: '#33607c' }) : HD, { x, zemin: z, R, yon, faz: 0.5 + f, har: 0, elOn: [1.36, 1.5], elArka: [0.5, 2.5], bak: [0.4, 0] }, t); }

// ---------------------------------------------------------------- TARİHÎ TON: eskitilmiş suluboya dünya
let KAGIT = null, this_el = null;
function dokulariHazirla() {
  const r = rastgele(91), c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'), im = g.createImageData(540, 960);
  for (let i = 0; i < im.data.length; i += 4) { const v = 116 + r() * 24; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0);
  const l = document.createElement('canvas'); l.width = 540; l.height = 960; const lg = l.getContext('2d'), r2 = rastgele(17);
  for (let i = 0; i < 360; i++) { const x = r2() * 540, y = r2() * 960, s = 6 + r2() * 50; lg.fillStyle = r2() < 0.5 ? `rgba(255,255,255,${0.04 + r2() * 0.07})` : `rgba(0,0,0,${0.04 + r2() * 0.07})`; lg.beginPath(); lg.ellipse(x, y, s, s * (0.6 + r2() * 0.6), r2() * 3, 0, 7); lg.fill(); }
  g.filter = 'blur(5px)'; g.drawImage(l, 0, 0); g.filter = 'none'; DOKU.grein = c;
  KAGIT = document.createElement('canvas'); KAGIT.width = 1080; KAGIT.height = 1920; const k = KAGIT.getContext('2d'); k.fillStyle = '#e9d7b0'; k.fillRect(0, 0, 1080, 1920); k.globalCompositeOperation = 'overlay'; k.globalAlpha = 0.8; k.drawImage(c, 0, 0, 1080, 1920); k.globalAlpha = 1; k.globalCompositeOperation = 'multiply';
  const v = k.createRadialGradient(540, 900, 500, 540, 960, 1200); v.addColorStop(0, 'rgba(190,140,80,0)'); v.addColorStop(1, 'rgba(150,100,54,0.6)'); k.fillStyle = v; k.fillRect(0, 0, 1080, 1920);
}
function tonDegeri() { return 0.35; }
function tonla(ctx, s) { if (s <= 0.01) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(178,138,88,${s})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(120,84,50,${s * 0.35})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function sonKat(ctx, t) {                 // bütün karenin üstünde: kâğıt dokusu, vinyet, açılış/kapanış suluboyası
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.26; ctx.drawImage(DOKU.grein, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.76); v.addColorStop(0, 'rgba(46,26,14,0)'); v.addColorStop(1, 'rgba(46,26,14,0.46)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (t < 1.4) kagitta(ctx, kar(0.62, 1.02, yumusak(aralik(t, 0, 1.4))));
  if (t > 49.4) kagitta(ctx, kar(1.02, 0.5, yumusak(aralik(t, 49.4, 50.55))));
  if (t < 2) baslik(ctx, t);
}
function baslik(ctx, t) {
  const a = 1 - yumusak(aralik(t, 1.35, 1.95)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 300 - 14 * yumusak(aralik(t, 0, 2))); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `800 164px ${YAZI_TIPI}`;
  ctx.strokeStyle = 'rgba(250,234,196,0.88)'; ctx.lineWidth = 18; ctx.strokeText('Dünya Malı', 0, 0); ctx.fillStyle = '#55301c'; ctx.fillText('Dünya Malı', 0, 0);
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 50, 126); ctx.lineTo(s * 250, 126); ctx.stroke(); ctx.beginPath(); ctx.arc(s * 266, 126, 7, 0, 7); ctx.fillStyle = '#7a4a2a'; ctx.fill(); } yildiz8(ctx, 0, 126, 24, '#c9963c', '#7a4a2a'); ctx.restore();
}

// ---------------------------------------------------------------- gözler: büyük irisli, yumuşak, sıcak bakış
function gozCiz(ctx, K, R, x, y, tip, bak, s, kapak = 0) {
  const rx = 0.2 * R, ry = 0.235 * R; ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 0.07 * R;
  const kiris = () => { if (!K.yasli) return; ctx.save(); ctx.strokeStyle = rgba(K.deriKoyu, 0.95); ctx.lineWidth = 0.03 * R; for (const a of [-0.1, 0.06, 0.22]) { ctx.beginPath(); ctx.moveTo(s * 0.29 * R, a * R); ctx.lineTo(s * 0.4 * R, (a * 1.6 - 0.02) * R); ctx.stroke(); } ctx.globalAlpha *= 0.45; ctx.beginPath(); ctx.arc(0, 0.08 * R, 0.25 * R, 0.8, Math.PI - 0.8); ctx.stroke(); ctx.restore(); };
  if (tip === 'mutlu') { ctx.beginPath(); ctx.moveTo(-rx * 0.95, 0.06 * R); ctx.quadraticCurveTo(0, -0.2 * R, rx * 0.95, 0.06 * R); ctx.stroke(); kiris(); ctx.restore(); return; }
  if (tip === 'kapali' || kapak > 0.85) { ctx.beginPath(); ctx.moveTo(-rx * 0.95, 0.0); ctx.quadraticCurveTo(0, 0.17 * R, rx * 0.95, 0.0); ctx.stroke(); kiris(); ctx.restore(); return; }
  const g = tip === 'genis' ? 1.1 : 1, kap = tip === 'yari' ? 0.3 : kapak, RY = ry * g;
  ctx.beginPath(); ctx.ellipse(0, 0, rx * g, RY, 0, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.save(); ctx.clip();
  const ir = 0.155 * R, ix = bak[0] * rx * 0.42, iy = bak[1] * ry * 0.34 + 0.01 * R, gr = ctx.createRadialGradient(ix, iy + ir * 0.4, ir * 0.1, ix, iy, ir); gr.addColorStop(0, hexKar(K.iris, '#d89a50', 0.5)); gr.addColorStop(0.7, K.iris); gr.addColorStop(1, '#2a180c');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.fill(); ctx.fillStyle = '#1c100a'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - ir * 0.36, iy - ir * 0.42, ir * 0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(ix + ir * 0.38, iy + ir * 0.36, ir * 0.14, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(120,80,60,0.28)'; ctx.fillRect(-rx * 1.2, -RY, rx * 2.4, RY * 0.34); const eg = tip === 'yari' ? s * 0.07 * R : 0; if (kap > 0.02) { const ky = -RY + RY * 2 * kap; ctx.fillStyle = K.deri; ctx.beginPath(); ctx.moveTo(-rx * 1.3, -RY - 4); ctx.lineTo(rx * 1.3, -RY - 4); ctx.lineTo(rx * 1.3, ky + eg); ctx.quadraticCurveTo(0, ky - 0.05 * R, -rx * 1.3, ky - eg); ctx.closePath(); ctx.fill(); } ctx.restore();
  ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 0.075 * R; ctx.beginPath(); if (kap > 0.05) { const ky = -RY + RY * 2 * kap, w = rx * g * Math.sqrt(Math.max(0, 1 - (ky / RY) ** 2)); ctx.moveTo(-w - 0.02 * R, ky + 0.02 * R - eg * 0.85); ctx.quadraticCurveTo(0, ky - 0.05 * R, w + 0.02 * R, ky + 0.02 * R + eg * 0.85); } else ctx.ellipse(0, 0, rx * g, RY, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
  ctx.strokeStyle = 'rgba(100,60,40,0.55)'; ctx.lineWidth = 0.03 * R; ctx.beginPath(); ctx.ellipse(0, 0, rx * g, RY, 0, 0.35, Math.PI - 0.35); ctx.stroke(); kiris();
  if (K.surme) { ctx.fillStyle = '#1c120c'; ctx.beginPath(); ctx.moveTo(s * rx * 0.8, -0.1 * R); ctx.quadraticCurveTo(s * 0.26 * R, 0.0, s * 0.37 * R, 0.0); ctx.quadraticCurveTo(s * 0.26 * R, 0.07 * R, s * rx * 0.72, 0.13 * R); ctx.closePath(); ctx.fill(); }
  if (K.islak) { ctx.fillStyle = `rgba(214,238,250,${0.85 * K.islak})`; ctx.beginPath(); ctx.ellipse(0, RY * 0.86, rx * 0.72, 0.045 * R, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------- ortak yardımcılar
let OF = null, OFC = null, OF2 = null, OF2C = null;
function katman(ctx, ciz, sonra) { if (!OF) { OF = document.createElement('canvas'); OF.width = W; OF.height = H; OFC = OF.getContext('2d'); } const m = ctx.getTransform(); OFC.setTransform(1, 0, 0, 1, 0, 0); OFC.globalCompositeOperation = 'source-over'; OFC.globalAlpha = 1; OFC.clearRect(0, 0, W, H); OFC.setTransform(m); ciz(OFC); OFC.setTransform(1, 0, 0, 1, 0, 0); sonra(OFC); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(OF, 0, 0); ctx.restore(); }
// figürlere sahnenin ışığı: bir yandan sıcak ışık, öbür yandan yumuşak gölge
function isikli(ctx, ciz, o = {}) {
  katman(ctx, ciz, g => { g.globalCompositeOperation = 'source-atop'; const sol = o.sol, gr = g.createLinearGradient(sol ? 0 : W, 0, sol ? W : 0, H * 0.35); gr.addColorStop(0, rgba(o.isik || '#ffd68c', o.a === undefined ? 0.26 : o.a)); gr.addColorStop(0.5, rgba(o.isik || '#ffd68c', 0)); gr.addColorStop(0.55, rgba(o.golge || '#4a3040', 0)); gr.addColorStop(1, rgba(o.golge || '#4a3040', o.b === undefined ? 0.26 : o.b)); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
}
function onBulanik(ctx, ciz, px, karart = 0.35, alfa = 1) { katman(ctx, ciz, g => { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(60,38,24,${karart})`; g.fillRect(0, 0, W, H); }); /* bulanıklık için ikinci kat */ }
function bulanikFigur(ctx, ciz, px, karart = 0.3) {       // ön / arka planda alan derinliği
  if (!OF2) { OF2 = document.createElement('canvas'); OF2.width = W / 2; OF2.height = H / 2; OF2C = OF2.getContext('2d'); } const m = ctx.getTransform();
  OF2C.setTransform(1, 0, 0, 1, 0, 0); OF2C.globalCompositeOperation = 'source-over'; OF2C.clearRect(0, 0, W / 2, H / 2); OF2C.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2); ciz(OF2C); OF2C.setTransform(1, 0, 0, 1, 0, 0); OF2C.globalCompositeOperation = 'source-atop'; OF2C.fillStyle = `rgba(66,42,26,${karart})`; OF2C.fillRect(0, 0, W / 2, H / 2);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${px}px)`; ctx.drawImage(OF2, 0, 0, W, H); ctx.restore();
}

// Anlatıcı hiç görünmez. Bütün sözler anlatıma ait olduğu için hiçbir karakterin ağzı konuşmaz.
// Mushafın sayfaları süslü ama yazısızdır; kutsal metin yazılmaz.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const Q0 = KARAKTER, BY = Q0.bey, YS = Q0.beyYasli, KR = Q0.karun, HD = Q0.hazinedar, TZ = Q0.terzi, HM = Q0.hizmet, ES = Q0.eskici, GN = Q0.gelin, KZ1 = Q0.kizKucuk, N1 = Q0.kisi1, N2 = Q0.kisi2, N3 = Q0.kisi3, N4 = Q0.kisi4, KN1 = Q0.kisiKadin;
const HM2 = Object.assign({}, HM, { biyik: null, deri: '#e2b088', deriKoyu: '#c78f68', burun: '#d49c76', sac: Object.assign({}, HM.sac, { takke: '#d9c594', golge: '#b39a62' }), ust: Object.assign({}, HM.ust, { yelek: '#7a4a6a', yelekIsik: '#956684' }) });
const YOLCU = [N1, giydir(KN1, { renk: '#a8646a', isik: '#c07f82' }), N3, Q0.yolGenc, N2, giydir(KN1, { renk: '#6f8a7a', isik: '#8aa392' }), N4, YS];
const NENE = giydir(KN1, { renk: '#7d6a72', isik: '#958088' }, { yasli: true, kas: '#d9cfc0' });
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ciz(ctx); ctx.restore(); };
const YOR = ['#2f6b5c', '#8a3b3a', '#2f5578'];
const beyGiy = (r, i) => giydir(BY, { renk: r, isik: hexKar(r, '#fff0cc', 0.22), ic: ['#f3e6c6', '#f7e9cf', '#f6ecd4'][i] , kusak: ['#c9963c', '#2f6b5c', '#b5603c'][i], kusakKoyu: ['#9c7028', '#1f4a40', '#8f4628'][i] });
const ELB = YOR.map(beyGiy);
// yan duran kişinin iki eliyle taşıdığı şey: hx, hy omuz biriminde
const tasiyan = (g, K, x, z, R, yon, t, ne, o = {}) => { const h = o.h || [1.55, 1.3], v = o.v || 0; if (v) yuruyen(g, K, x, z, R, t, Object.assign({ yon, v, elOn: h, elArka: [h[0] - 0.3, h[1] + 0.06], bak: [0.4, 0.2] }, o)); else { golge(g, x, z + 4, R * 1.6); yanKisi(g, K, Object.assign({ x, zemin: z, R, yon, faz: 0.5, har: 0, elOn: h, elArka: [h[0] - 0.3, h[1] + 0.06], bak: [0.4, 0.3] }, o), t); } ne && ne(g, x + yon * h[0] * R, z - 5.86 * R + h[1] * R); };

const CEKIMLER = [
  // "Dünyada insan çok malı mülkü olsa,"
  plan(0, 3.62, KM(540, 960, 1.0, 960, { zoom: 0.10, dy: 34 }), (ctx, t) => {
    hazine(ctx, t); isikli(ctx, g => { const x1 = 250 + 24 * (t - 1), x2 = 944 - 12 * (t - 1); tasiyan(g, HM, x1, 1312, 54, 1, t, (g, x, y) => sandikCiz(g, x + 26, y + 30, 0.36), { v: 26 }); tasiyan(g, HM2, x2, 1304, 52, -1, t, (g, x, y) => altinKap(g, x - 16, y + 12, 0.9, 1), { v: 14, f: 2 }); }, { sol: true, a: 0.16, b: 0.22 });
    isikli(ctx, g => { golge(g, 540, 1416, 210, 0.5); const k = gc(t, 0.7, 1.7), p = dur(540, 1410, 96, t, 0.4); yuz(p, 'acik', [0.7 * k, 0.55 * k], 0.12, 0.12, 0.75); p.basEgim = 4 * k; el(p, [-1.0, 2.1], [1.55, 0.95 + 0.04 * Math.sin(t * 2)], 0, 40); p.elTipA = 'yumruk'; nefes(p, t); insanCiz(g, BY, p, t); kese(g, 540 - 96 * 1.02, 1410 - 5.86 * 96 + 2.42 * 96, 0.62, '#8a3b34'); const [X, Y] = elYeri(p, p.elB); for (let i = 0; i < 6; i++) sikke(g, X - 14 + (i % 3) * 15, Y - 18 - Math.floor(i / 3) * 10, 14, 0, 0.45, 0.4); for (let i = 0; i < 13; i++) { const v = (t * 0.95 + i / 13) % 1, yy = Y - 8 + 470 * v * v + 60 * v; if (yy > 1396) continue; sikke(g, X + 26 + 30 * v + 14 * Math.sin(i * 2.6), yy, 14, i, Math.cos(t * 9 + i * 1.7), 0.8 * Math.max(0, Math.sin(t * 8 + i))); } }, ISIK);
    altinYigini(ctx, 740, 1436, 120, 74, 90, 21, 0, 15);
  }, { on: (ctx, t) => { huzme(ctx, t, 0.6, 300); havadaToz(ctx, t, 34, 0.7, '#ffe6a8'); } }),
  // "bütün dünyaya malik olsa insan,"
  plan(3.62, 5.97, KM(540, 980, 1.0, 960, { zoom: 0.07, dy: -14 }), (ctx, t) => {
    salonBulanik(ctx, t, 14, 540, 760, 1.5); const k = gc(t, 4.1, 5.3);
    isikli(ctx, g => { const p = bust(540, 560, 150, t, 0.4); yuz(p, 'acik', [0.3 * Math.sin(t * 1.1), 0.9], 0.1, 0.2, 0.7); p.basEgim = 3 * Math.sin(t * 0.9); p.basY = 0.05; nefes(p, t); el(p, [-1.2, 2.2], [1.2, 2.2]); p.elA = null; p.elB = null; el(p, [-1.0, 2.6], [1.0, 2.6]); insanCiz(g, BY, p, t); }, ISIK);
    ctx.fillStyle = gradD(ctx, 890, 1960, [[0, '#8a5a38'], [0.2, '#7a4a2c'], [1, '#4a2a1a']]); ctx.strokeStyle = KZ; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(120, 900); ctx.lineTo(960, 900); ctx.lineTo(1290, 1880); ctx.lineTo(-210, 1880); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5d3722'; ctx.fillRect(-320, 1880, 1720, 300); harita(ctx, t);
    // haritayı kucaklayan kollar
    isikli(ctx, g => { const R = 150, B = R * 1.18; for (const s of [-1, 1]) { const o = [540 + s * 150, 812], e = [540 + s * kar(372, 420, k), kar(900, 936, k)], h = [540 + s * kar(300, 372, k), kar(1016, 1130, k)]; kolBoya(g, [o, [e[0] + s * 34, e[1] - 30], h], 80, BY.ust.renk, 5); elCiz(g, BY, R, h, s, 'acik', t, derece(s * 172)); } }, ISIK); for (const [x, y, n] of [[250, 1190, 5], [836, 1240, 7], [700, 1010, 3]]) { golge(ctx, x, y + 6, 40, 0.4); sutun(ctx, x, y, 24, n, t); }
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1240, 620, '#ffe6a4', 0.30 * k); ctx.restore();
  }, { gec: { tip: 'altin', s: 1.3, p: [720, 1010], o: 0.6 }, on: (ctx, t) => havadaToz(ctx, t, 26, 0.6) }),
  // "yapacağı şey daha fazla yemek yemektir."
  plan(5.97, 9.45, KM(540, 960, 1.0, 960, { zoom: 0.08, dy: 40 }), (ctx, t) => {
    salon(ctx, t); isikli(ctx, g => { golge(g, 540, 1352, 260, 0.45); minderCiz(g, 540, 1352, 1.1); const v = (t - 6.1) / 1.5, w = v % 1, yed = Math.pow(Math.sin(Math.PI * sinirla(w * 1.35, 0, 1)), 1.4), cig = w > 0.62; const p = cokmus(540, 1330, 92, t, 0.4); yuz(p, cig ? 'mutlu' : 'acik', [0.1, 0.7], 0.3, 0, cig ? 0.85 : 0.6); p.agiz.acik = 0; p.basEgim = cig ? 1.8 * Math.sin(t * 9) : 2; el(p, [-0.95, 2.2], [kar(0.95, 0.28, yed), kar(2.35, -0.62, yed)], 0, -30 * yed); p.elTipB = 'yumruk'; nefes(p, t); insanCiz(g, BY, p, t); if (w < 0.6) { const [X, Y] = elYeri(p, p.elB); ekmekCiz(g, X - 8, Y - 14, 24, -0.5); } }, ISIK);
    isikli(ctx, g => { const a = kar(-120, 190, yumusak(aralik(t, 6.0, 7.5))), d = gc(t, 7.4, 7.6); tasiyan(g, HM, a, 1404, 72, 1, t, (g, x, y) => tepsi(g, x + 34, y + 4, 0.92, 1), { v: d < 0.5 ? 200 : 0, h: [1.5, 1.35], egim: 5 * d }); tasiyan(g, HM2, 902, 1404, 70, -1, t, (g, x, y) => tepsi(g, x - 34, y + 4, 0.92, 0), { h: [1.5, 1.35 + 0.05 * Math.sin(t * 2)], egim: 4 }); }, ISAG);
    siniSofra(ctx, 540, 1330, t);
  }, { gec: { tip: 'iceri', s: 1.0, p: [540, 1240], g: 0.8 }, on: (ctx, t) => havadaToz(ctx, t, 26, 0.6, '#ffe0a0') }),
  // "Çok çok yapacağı daha güzel elbiseler giymektir."
  plan(9.45, 12.8, KM(540, 960, 1.02, 960, { zoom: 0.07 }), (ctx, t) => {
    dukkanIc(ctx, t); const s1 = aralik(t, 10.2, 10.9), s2 = aralik(t, 11.45, 12.15), i = s2 > 0 ? 1 : 0, u = yumusak(s2 > 0 ? s2 : s1), Y = kar(1450, 430, u);
    isikli(ctx, g => { golge(g, 540, 1420, 260, 0.5); g.fillStyle = '#7a4a2c'; g.strokeStyle = KZ; g.lineWidth = 5; g.beginPath(); g.ellipse(540, 1430, 236, 46, 0, 0, Math.PI); g.lineTo(304, 1404); g.ellipse(540, 1404, 236, 46, 0, Math.PI, 0, true); g.fill(); g.stroke(); g.fillStyle = '#a5503a'; g.beginPath(); g.ellipse(540, 1404, 236, 46, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#d8a845'; g.lineWidth = 5; g.beginPath(); g.ellipse(540, 1404, 212, 38, 0, 0, 7); g.stroke();
      const ciz = K => { const p = dur(540, 1402, 102, t, 0.4), q = Math.sin(t * 1.5); yuz(p, 'acik', [0.8 * q, 0.45], 0.3, 0, 0.85); p.basEgim = 3 * q; p.don = 0.16 * q; el(p, [-1.95, 1.35 + 0.05 * q], [1.95, 1.35 - 0.05 * q], -20, 20); nefes(p, t); insanCiz(g, K, p, t); }; for (const [K, a, b] of [[ELB[i], 0, Y], [ELB[i + 1], Y, 1960]]) { if (u <= 0 && a) continue; if (u >= 1 && !a) continue; g.save(); g.beginPath(); g.rect(-320, a ? a : -300, 1800, (a ? b : b + 300) - (a ? a : 0)); g.clip(); ciz(K); g.restore(); } }, ISIK);
    if (u > 0 && u < 1) { const r = rastgele(8); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = gradD(ctx, Y - 60, Y + 60, [[0, 'rgba(255,226,150,0)'], [0.5, `rgba(255,232,168,${0.5 * Math.sin(u * Math.PI)})`], [1, 'rgba(255,226,150,0)']]); ctx.fillRect(310, Y - 60, 460, 120); ctx.restore(); for (let k = 0; k < 16; k++) parilti(ctx, 330 + r() * 420, Y + (r() - 0.5) * 120, 18 + r() * 16, Math.sin(u * Math.PI) * (0.5 + 0.5 * Math.sin(t * 14 + k * 2))); }
    isikli(ctx, g => { golge(g, 236, 1424, 130); yanKisi(g, TZ, { x: 236, zemin: 1424, R: 72, yon: 1, diz: true, elOn: [1.9, 1.62 + 0.12 * Math.sin(t * 5)], elArka: [1.7, 1.9], egim: 6, bak: [0.4, 0.1] }, t); tasiyan(g, HM2, 922, 1420, 74, -1, t, (g, x, y) => { for (let k = 0; k < 4; k++) kumasTopu(g, x - 92, y - 6 - k * 38, 150 - k * 6, 40, ['#c98f3a', '#4a5f8a', '#a8453a', '#6c7f45'][k]); }, { h: [1.2, 1.7] }); }, ISAG);
  }, { gec: { tip: 'perde', s: 1.05, renk: '#2f6b5c' }, on: (ctx, t) => { huzme(ctx, t, 0.6, 860); havadaToz(ctx, t, 26, 0.6); } }),
  // "Çöplüktür, çöpe gider. Başka da gideceği yer yoktur."
  plan(12.8, 16.62, KM(540, 960, 1.0, 960, { zoom: 0.09, dy: 60 }), (ctx, t) => {
    copluk(ctx, t); const d = aralik(t, 12.6, 14.0), e = 1 - Math.pow(1 - d, 1.8), x = kar(60, 560, e) + 70 * Math.sin(d * 7) * (1 - d), y = kar(180, 1096, Math.pow(d, 1.25)), a = kar(-0.9, 0.28, e) + 0.3 * Math.sin(d * 9) * (1 - d), es = gc(t, 14.0, 15.6);
    isikli(ctx, g => { golge(g, 236, 1416, 150, 0.4); const w = 0.5 + 0.5 * Math.sin(t * 1.9); yanKisi(g, ES, { x: 218, zemin: 1410, R: 70, yon: 1, faz: 0.5, har: 0, egim: 9 + 3 * w, basEgim: 8, elOn: [1.35, 2.0 + 0.3 * w], elArka: [-0.2, 0.9], bak: [0.4, 0.6], uzgun: true }, t); bohca(g, 150, 1410 - 5.86 * 70 + 96, 1.1, '#8a6a48'); }, ISAG);
    karga(ctx, 846, 1196, 0.9, -1, t, 0); karga(ctx, 700, 1112, 0.72, -1, t, 2); bosKaftan(ctx, x, y, 0.92, a, YOR[2], es, t, d < 1 ? 1 : 0.16); if (d >= 1) { const v = aralik(t, 14.0, 14.9), r = rastgele(6); for (let i = 0; i < 14; i++) { const q = (i / 14 - 0.5) * 2; ctx.fillStyle = `rgba(206,178,136,${0.45 * (1 - v)})`; ctx.beginPath(); ctx.arc(560 + q * (190 + 160 * v), 1290 - 70 * v * r(), 18 + 44 * v * r(), 0, 7); ctx.fill(); } }
  }, { gec: { tip: 'murekkep', s: 1.15 }, on: (ctx, t) => { kumRuzgar(ctx, t, 0.4); } }),
  // "İnsan daha güzel hanelerde oturur." → "Harap olmaya mahkûmdur o haneler."  (kesintisiz, zaman akar)
  plan(16.62, 23.2, (u, t) => { const e = yumusak(sinirla(u, 0, 1)); return { hx: 540, hy: 960 + 14 * e, sx: 540, sy: 960, z: 1.09 - 0.09 * e }; }, (ctx, t) => {
    const u = gc(t, 20.5, 22.3), var1 = 1 - gc(t, 20.0, 20.7); kosk(ctx, t, u, gc(t, 20.2, 22.6)); const gc1 = Math.pow(Math.sin(Math.PI * sinirla((t - 20.5) / 1.8, 0, 1)), 2);
    gorun(ctx, var1, c => isikli(c, g => { const y = 1398; golge(g, 540, y + 4, 120, 0.4); const p = dur(540, y, 66, t, 0.4); yuz(p, 'acik', [0, 0.1], 0.3, 0, 0.85); el(p, [-1.0, 2.35], [1.5, 1.2 + 0.05 * Math.sin(t * 2)], 0, 24); p.elTipA = 'yumruk'; nefes(p, t); insanCiz(g, BY, p, t); golge(g, 384, y, 100, 0.4); const q = dur(388, y - 4, 60, t, 1.4); yuz(q, 'mutlu', [0.3, 0], 0.3, 0, 0.8); el(q, [-0.5, 1.9], [0.5, 1.9], 50, -50); nefes(q, t, 1.2); insanCiz(g, GN, q, t); const kx = 640 + 190 * ((t - 16.6) / 3.6); yuruyen(g, KZ1, kx, 1440, 62, t, { yon: 1, v: 150, kos: 0.6, mutlu: true, elOn: [1.1, 0.7], elArka: [-0.9, 1.2] }); tasiyan(g, HM, 60 + 26 * (t - 16.6), 1402, 58, 1, t, (g, x, y) => sepet(g, x + 24, y + 26, 0.8), { v: 26 }); }, { sol: false, a: 0.24, b: 0.14 }));
    if (gc1 > 0) { ctx.fillStyle = `rgba(30,38,70,${0.42 * gc1})`; ctx.fillRect(-320, -200, 1720, 2350); }
    const yo = gc(t, 21.5, 22.1); gorun(ctx, yo, c => isikli(c, g => { const x = 1010 - 74 * (t - 21.2), z = 1412, o = { yon: -1, v: 66, f: 0.6, har: 0.5, egim: 8, basEgim: 6, elOn: [1.35, 1.9], elArka: [0.4, 2.5], uzgun: true, bak: [0.5, -0.3] }; yuruyen(g, N2, x, z, 64, t, o); asa(g, x - 90, z + 2, 330, 0.55); }, { sol: false, a: 0.16, b: 0.24 }));
  }, { gec: { tip: 'goge', s: 1.6, o: 0.4 }, on: (ctx, t) => { const u = gc(t, 20.4, 22.2); havadaToz(ctx, t, 26, 0.6); if (u > 0) { const r = rastgele(7); for (let i = 0; i < 22; i++) { const v = (t * (0.12 + r() * 0.1) + r()) % 1, x = 1200 - v * 1400, y = r() * 1700 + 160 * v + 40 * Math.sin(t * 1.6 + i); ctx.save(); ctx.globalAlpha = u * 0.9; ctx.translate(x, y); ctx.rotate(t * 1.5 + i); ctx.scale(1, 0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))); ctx.fillStyle = ['#a5803c', '#8a5a34', '#b98a3c'][i % 3]; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(0, -12, 18, 0); ctx.quadraticCurveTo(0, 12, -18, 0); ctx.fill(); ctx.restore(); } } } }),
  // "Hani Karunların haneleri, sarayları nerededir? Durmayacaktır."
  plan(23.2, 27.58, KM(540, 960, 1.04, 960, { zoom: -0.05 }), (ctx, t) => {
    const b = yumusak(aralik(t, 24.9, 27.1)), v = 1 - gc(t, 24.6, 25.5); karunCol(ctx, t, b * 0.9);
    gorun(ctx, v, c => isikli(c, g => { for (const [x, z, R, y, f] of [[250, 1366, 58, 1, 0], [838, 1366, 58, -1, 1]]) { muhafizK(g, x, z, R, y, t, f); } golge(g, 540, 1412, 190, 0.45); const p = dur(540, 1406, 88, t, 0.4), k = gc(t, 23.5, 24.2); yuz(p, 'yari', [0, 0.1], -0.05, 0.6, 0.25); p.basEgim = -2 * k; el(p, [-1.2 - 0.62 * k, 2.6 - 1.35 * k], [1.2 + 0.62 * k, 2.6 - 1.35 * k], k > 0.05 ? -30 * k : 0, k > 0.05 ? 30 * k : 0); nefes(p, t); p.onKol = hukumdar; insanCiz(g, KR, p, t); for (const [x, y, f] of [[122, 1, 0], [960, -1, 2]]) tasiyan(g, HD, x, 1410, 66, y, t, (g, X, Y) => sandikCiz(g, X + y * 26, Y + 34, 0.42, { acik: 1, ic: q => altinYigini(q, 0, -168, 170, 74, 60, 4, 0, 18) }), { h: [1.45, 1.5] }); }, ISIK)); kumRuzgar(ctx, t, 0.5 + 0.5 * gc(t, 24.4, 25.4));
  }, { gec: { tip: 'sis', s: 1.0 }, on: (ctx, t) => { const a = Math.sin(Math.PI * sinirla((t - 24.3) / 2.4, 0, 1)); ctx.save(); hale(ctx, 540, 1250, 1200, '#ecc88c', 0.34 * a); ctx.restore(); havadaToz(ctx, t, 40, 0.8, '#ffe9b8'); } }),
  // "İnsan gider. Dünya metaı da gider."
  plan(27.58, 31.25, (u, t) => { const e = yumusak(sinirla(u, 0, 1)); return { hx: 540, hy: 1010 - 60 * e, sx: 540, sy: 960, z: 1.02 + 0.05 * e }; }, (ctx, t) => {
    ufukYol(ctx, t); const s = aralik(t, 26.8, 31.6), zz = kar(1330, 1100, 1 - Math.pow(1 - s, 1.5)), R = kar(62, 25, 1 - Math.pow(1 - s, 1.5)); const git = 1 - gc(t, 29.7, 30.6); golge(ctx, 540 + R * 1.2, zz + 3, R * 2.4, 0.4 * git); gorun(ctx, git, c => isikli(c, g => { arkaKisi(g, YS, { x: 540, zemin: zz, R, faz: t * 4.4, har: 0.8, basEgim: 2, elA: [-1.1, 2.7], elB: [1.35, 2.0] }, t); g.save(); g.lineCap = 'round'; g.strokeStyle = KONTUR; g.lineWidth = R * 0.24; g.beginPath(); g.moveTo(540 + 1.4 * R, zz - 4.2 * R); g.lineTo(540 + 1.55 * R, zz + 0.05 * R); g.stroke(); g.strokeStyle = '#a8784a'; g.lineWidth = R * 0.14; g.stroke(); g.restore(); }, { sol: false, a: 0.1, b: 0.1, isik: '#ffd9a0' }));
    const v = aralik(t, 28.95, 31.15); golge(ctx, 270, 1412, 300, 0.4 * (1 - v)); golge(ctx, 830, 1408, 240, 0.4 * (1 - v)); tozlas(ctx, g => { sandikCiz(g, 250, 1404, 0.74, { acik: 1, ic: q => altinYigini(q, 0, -168, 170, 80, 90, 6, 0, 17) }); kese(g, 430, 1392, 0.8, '#8a3b34'); altinYigini(g, 372, 1420, 96, 44, 46, 8, 0, 14); g.save(); bosKaftan(g, 832, 1296, 0.5, 1.2, YOR[1], 0, 0, 0.1); g.restore(); altinKap(g, 700, 1412, 0.95, 1); altinKap(g, 770, 1424, 0.8, 0); altinYigini(g, 900, 1420, 110, 40, 46, 9, 0, 14); }, v, [60, 1180, 1030, 1430], t);
  }, { ton: 0.2, gec: { tip: 'sis', s: 1.1, o: 0.5 }, on: (ctx, t) => { huzme(ctx, t, 0.5, 540); havadaToz(ctx, t, 30, 0.7, '#ffdfa6'); } }),
  // "Rabbü'l-âlemîn, Kur'ân-ı Azîmüşşân'da buyurur ki:"
  plan(31.25, 35.36, KM(540, 980, 1.0, 960, { zoom: 0.10, dy: 60 }), (ctx, t) => {
    ctx.drawImage(onbellek('rahleOda', 1720, 2350, g => { g.translate(320, 200); rahleOda(g); }), -320, -200); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,236,184,${0.17 + 0.03 * Math.sin(t)})`; ctx.filter = 'blur(18px)'; ctx.beginPath(); ctx.moveTo(446, 420); ctx.lineTo(634, 420); ctx.lineTo(860, 1500); ctx.lineTo(220, 1500); ctx.closePath(); ctx.fill(); ctx.restore();
    isikli(ctx, g => { for (const [K, x, y, f] of [[YS, 112, 1, 0], [Q0.yolCocuk, 936, -1, 2]]) { golge(g, x, 1424, 150, 0.4); const n = 1.2 * Math.sin(t * 1.1 + f); yanKisi(g, K, { x, zemin: 1420, R: 78, yon: y, diz: true, egim: 5 + n, basEgim: 10, elOn: [1.05, 2.3], elArka: [0.9, 2.35], bak: [0.4, 0.6] }, t); } }, { sol: false, a: 0.12, b: 0.12, isik: '#fff0c0' });
    mushafRahle(ctx, 540, 1432, 0.84, t);
  }, { gec: { tip: 'daire', s: 1.5, p: [540, 842], r0: 100, o: 0.5 }, on: (ctx, t) => havadaToz(ctx, t, 44, 0.9, '#fff0c4') }),
  // "Dünyadan nasibini unutma."
  plan(35.36, 37.45, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    bulanikSahne(ctx, 'med_nasip', g => medine(g, 0, 1), 9, 560, 1000, 1.35, t, '#ffe2a0', 8); const k = gc(t, 35.3, 36.1), m = gc(t, 36.0, 36.4);
    isikli(ctx, g => { const n = bust(560, 636, 108, t, 2.1); yuz(n, m > 0.5 ? 'mutlu' : 'yari', [-0.5, 0.2], 0.5, 0, 0.6 + 0.3 * m); el(n, [-0.42, 1.8], [0.42, 1.8], 56, -56); nefes(n, t); insanCiz(g, NENE, n, t); const c = bust(812, 930, 150, t, 1.2, 0.64); yuz(c, m > 0.5 ? 'mutlu' : 'genis', [-0.7, -0.2], 0.7, 0, 0.7 + 0.3 * m); c.don = -0.24; c.basEgim = -4; el(c, [-1.3, 1.1], [-0.1, 1.5], 14, -30); const p = bust(286, 690, 150, t, 0.6); yuz(p, m > 0.5 ? 'mutlu' : 'acik', [0.8, 0.5], 0.35, 0, 0.75); p.don = 0.3; p.basEgim = 5; p.egim = 2; p.elTipA = 'acik'; insanCiz(g, KZ1, c, t); const h = elYeri(c, [-1.3, 0.95], 0.64), hx = (h[0] - 44 - p.x) / p.R, hy = (h[1] - p.y) / p.R; el(p, [-1.0, 2.2], [kar(1.3, hx, k), kar(2.2, hy, k)], 0, 30); nefes(p, t); insanCiz(g, BY, p, t); const [X, Y] = elYeri(p, p.elB); ekmekCiz(g, X + 34, Y - 26, 62, -0.1); ctx.save(); ctx.restore(); }, ISAG);
  }, { gec: { tip: 'iceri', s: 0.95, p: [540, 1040], g: 0.7 }, on: (ctx, t) => { huzme(ctx, t, 0.8, 900); havadaToz(ctx, t, 30, 0.8); } }),
  // "Dünya imtihan sahasıdır insanoğlu için."
  plan(37.45, 40.78, KM(540, 1010, 1.0, 960, { zoom: 0.10, dy: -40 }), (ctx, t) => { vadi(ctx, t); vadiInsan(ctx, t, 17); kus(ctx, t, [[180, 420, 0.42, 0, 40], [90, 480, 0.34, 1.3, 39], [260, 500, 0.3, 2.2, 41]]); }, { gec: { tip: 'disari', s: 1.1, p: [540, 900], g: 0.5 }, on: (ctx, t) => { huzme(ctx, t, 0.5, 540); havadaToz(ctx, t, 26, 0.6); } }),
  // "Rabbü'l-âlemîn o insanoğlunu o imtihan sahasına sokar, ama insan bilir ki"  (ömrün dört mevsimi)
  plan(40.78, 46.68, (u, t) => ({ hx: 250 + 396 * (t - 41.0) + 44, hy: 1040, sx: 540, sy: 960, z: 1.0 }), (ctx, t) => {
    const x = 250 + 396 * (t - 41.0), D = [640, 1240, 1840], k = x < D[0] ? 0 : x < D[1] ? 1 : x < D[2] ? 2 : 3, K = [Q0.yolCocuk, Q0.yolGenc, Q0.yolOlgun, Q0.yolYasli][k], z = 1396; mevsimYol(ctx, t);
    isikli(ctx, g => { yuruyen(g, K, x, z, k ? 82 : 92, t, { yon: 1, v: [420, 396, 380, 330][k], har: [0.95, 0.9, 0.85, 0.6][k], egim: [3, 2, 2, 9][k], basEgim: k === 3 ? 4 : 0, elOn: k === 3 ? [1.35, 1.85] : undefined, bak: [0.4, 0] }); if (k === 3) { const q = 10 * Math.sin(t * 4); asa(g, x + 82 * 1.35 - 4 + q, z + 2, 370, 0.6); } if (k === 0) { const a = t * 5; for (const [dx, dy, c] of [[150, -330, '#f2c14e'], [190, -280, '#fff6e2']]) { g.save(); g.translate(x + dx + 20 * Math.sin(a * 0.5 + dx), z + dy + 18 * Math.cos(a * 0.4 + dy)); g.fillStyle = c; g.strokeStyle = KONTUR; g.lineWidth = 2; for (const s of [-1, 1]) { g.save(); g.scale(s * (0.35 + 0.65 * Math.abs(Math.sin(a * 1.6 + dx))), 1); g.beginPath(); g.ellipse(10, -4, 11, 9, 0.5, 0, 7); g.ellipse(8, 7, 7, 6, 0.3, 0, 7); g.fill(); g.stroke(); g.restore(); } g.restore(); } } }, ISIK);
    mevsimHava(ctx, t, x + 44); bulanikFigur(ctx, g => { D.forEach((d, i) => { const X = x + 10 + (d - x) * 1.9; if (Math.abs(X - x) > 1000) return; g.fillStyle = ['#5f4630', '#5a412c', '#6b5a4c'][i]; g.beginPath(); g.moveTo(X - 178, 2000); g.bezierCurveTo(X - 120, 1500, X - 140, 700, X - 150, -60); g.lineTo(X + 150, -60); g.bezierCurveTo(X + 130, 700, X + 124, 1500, X + 190, 2000); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,18,10,0.5)'; g.lineWidth = 12; for (const q of [-90, -30, 40, 100]) { g.beginPath(); g.moveTo(X + q, -60); g.bezierCurveTo(X + q + 26, 500, X + q - 24, 1200, X + q * 1.2, 2000); g.stroke(); } if (i === 2) { g.fillStyle = 'rgba(250,250,246,0.9)'; g.beginPath(); g.moveTo(X - 150, -60); g.bezierCurveTo(X - 142, 500, X - 130, 1200, X - 178, 2000); g.lineTo(X - 120, 2000); g.bezierCurveTo(X - 90, 1200, X - 110, 500, X - 104, -60); g.closePath(); g.fill(); } }); }, 11, 0.22);
  }, { gec: { tip: 'yaprak', s: 1.25 }, on: (ctx, t) => havadaToz(ctx, t, 20, 0.4) }),
  // "o imtihan sahasında durmayacaktır."
  plan(46.68, 50.6, KM(540, 980, 1.0, 960, { zoom: 0.10, dy: -40 }), (ctx, t) => {
    isikKapi(ctx, t); const s = 1 - Math.pow(1 - aralik(t, 46.2, 50.4), 1.35), z = kar(1420, 1232, s), R = kar(74, 38, s), a = 1 - 0.75 * gc(t, 49.0, 50.4); golge(ctx, 540, z + 4, R * 2.2, 0.35 * a); gorun(ctx, a, c => isikli(c, g => { arkaKisi(g, Q0.yolYasli, { x: 540, zemin: z, R, faz: t * 4.2, har: 0.7, basEgim: 1, elA: [-1.1, 2.7], elB: [1.35, 2.0] }, t); g.save(); g.lineCap = 'round'; g.strokeStyle = KONTUR; g.lineWidth = R * 0.24; g.beginPath(); g.moveTo(540 + 1.4 * R, z - 4.2 * R); g.lineTo(540 + 1.55 * R, z + 0.05 * R); g.stroke(); g.strokeStyle = '#a8784a'; g.lineWidth = R * 0.14; g.stroke(); g.restore(); }, { sol: false, a: 0.2, b: 0.2, isik: '#fff6d8', golge: '#fff0c8' })); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 940, 460, '#fffbe8', 0.25 + 0.4 * gc(t, 48.4, 50.4)); ctx.restore();
  }, { ton: 0.22, gec: { tip: 'isik', s: 1.4, p: [600, 760], o: 0.45 }, on: (ctx, t) => { tacYaprakDus(ctx, t, 18, { ruzgar: 40, boy: 12 }); havadaToz(ctx, t, 40, 0.9, '#fff8de'); } }),
];


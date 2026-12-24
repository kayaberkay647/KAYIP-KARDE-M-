// İNSAN OL — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0.3 }, sesAgiz(t, 1.05)) : Object.assign({}, kapali);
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

// babanın kucağında beyaz örtülü yavru (gövde biriminde)
const kucak = (o = {}) => (g, B) => kundakCiz(g, (o.x === undefined ? -0.62 : o.x) * B, (o.y === undefined ? 1.45 : o.y) * B, (o.s || 0.56) * B, o.aci === undefined ? 0.2 : o.aci, { boy: 3.5, takke: o.takke });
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
function sonKat(ctx, t) {                 // bütün karenin üstünde: kâğıt dokusu, vinyet, açılış suluboyası, kapanış yazısı
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.26; ctx.drawImage(DOKU.grein, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.76); v.addColorStop(0, 'rgba(46,26,14,0)'); v.addColorStop(1, 'rgba(46,26,14,0.46)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (t < 1.4) kagitta(ctx, kar(0.62, 1.02, yumusak(aralik(t, 0, 1.4))));
  kapanisYazi(ctx, t, 31.55);
  if (t < 2) baslik(ctx, t);
}
function baslik(ctx, t) {
  const a = 1 - yumusak(aralik(t, 1.35, 1.95)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 300 - 14 * yumusak(aralik(t, 0, 2))); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `800 176px ${YAZI_TIPI}`;
  ctx.strokeStyle = 'rgba(250,234,196,0.88)'; ctx.lineWidth = 18; ctx.strokeText('İnsan Ol', 0, 0); ctx.fillStyle = '#55301c'; ctx.fillText('İnsan Ol', 0, 0);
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

// Anlatıcı hiç görünmez. Firavun'un ağzı yalnız kendi alıntı sözlerinde oynar; ötekiler susar.
// Kutsal simge/okunur yazı yoktur; Hz. Mûsâ hiçbir biçimde resmedilmez (yalnız bir asa ve yumuşak bir nur).
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const FIR_S = [[2.46, 3.5], [23.5, 24.78]];
const FR = KARAKTER.firavun, MU = KARAKTER.muhafiz, KT = KARAKTER.katip, HZ = KARAKTER.hizmetli, US = KARAKTER.usta, CI = KARAKTER.cirak, K1 = KARAKTER.kalfa1, K2 = KARAKTER.kalfa2;
const HZ2 = giydir(HZ, { renk: '#c9a47a', isik: '#dcbd96', ic: '#4a8a7e' }), SAR = [MU, KT, HZ, HZ2];
function arkaSira(ad, n, R, tohum, bos, T) { const h = R * 10.6; return onbellek('sira_' + ad, 1700, h, g => { const r = rastgele(tohum); for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * 1700 + (r() - 0.5) * R * 0.7; if (bos && Math.abs(x - 850) < bos) continue; arkaKisi(g, T[Math.floor(r() * T.length)], { x, zemin: h - R * 0.5 + (r() - 0.5) * R * 0.3, R: R * (0.94 + r() * 0.12), har: 0, basEgim: (r() - 0.5) * 8, bagli: r() < 0.5 }, 0); } }); }
const siraCiz = (ctx, ad, n, R, tohum, zemin, bos, kay, T) => ctx.drawImage(arkaSira(ad, n, R, tohum, bos, T), -310 + kay, zemin - R * 10.1);
function nemesSirt(g, x, y, R, e) { g.save(); g.translate(x, y); g.rotate(derece(e)); nemesCizgili(g, FR, R, () => { g.moveTo(-1.06 * R, -0.3 * R); g.bezierCurveTo(-1.1 * R, -1.5 * R, 1.1 * R, -1.5 * R, 1.06 * R, -0.3 * R); g.lineTo(1.36 * R, 1.0 * R); g.quadraticCurveTo(0.7 * R, 1.3 * R, 0.24 * R, 1.24 * R); g.lineTo(0.16 * R, 2.1 * R); g.lineTo(-0.16 * R, 2.1 * R); g.lineTo(-0.24 * R, 1.24 * R); g.quadraticCurveTo(-0.7 * R, 1.3 * R, -1.36 * R, 1.0 * R); g.closePath(); }); g.restore(); }
const firavunCiz = (g, p, t) => { p.onKol = hukumdar; insanCiz(g, FR, p, t); };
function tahtta(t, R = 52) { const p = dur(540, 0, R, t, 0.4); p.y = 1106 - 3.3 * R; p.bacak = null; p.elA = [-2.3, 1.42]; p.elB = [2.3, 1.42]; p.elTipA = p.elTipB = 'yumruk'; return yuz(p, 'yari', [0, 0.2], -0.1, 0.75, 0.05); }
function muhafiz(g, x, z, R, yon, t, f = 0) { golge(g, x, z + 4, R * 1.7); mizrak(g, x + yon * R * 1.42, z - 4, R * 7.6, R / 60); yanKisi(g, f % 2 ? giydir(MU, { ic: '#33607c' }) : MU, { x, zemin: z, R, yon, faz: 0.5 + f, har: 0, elOn: [1.36, 1.5], elArka: [0.5, 2.5], bak: [0.4, 0] }, t); g.save(); g.beginPath(); g.restore(); }
const egilen = (g, x, z, R, yon, t, K, k = 0) => { golge(g, x, z + 4, R * 2.2); yanKisi(g, K, { x, zemin: z, R, yon, diz: true, egim: 16 + 3 * Math.sin(t * 0.8 + x) + k, basEgim: 14, elOn: [1.5, 2.1], elArka: [1.3, 2.2], bak: [0.3, 0.9] }, t); };
const salonHalki = (ctx, t) => { isikli(ctx, g => { muhafiz(g, 330, 1296, 44, 1, t, 0); muhafiz(g, 750, 1296, 44, -1, t, 1); muhafiz(g, 172, 1392, 56, 1, t, 2); muhafiz(g, 908, 1392, 56, -1, t, 3); egilen(g, 296, 1420, 46, 1, t, KT); egilen(g, 786, 1420, 46, -1, t, HZ2); }, { sol: false, a: 0.12, b: 0.18 }); for (const [x, z, s] of [[60, 1452, 1.15], [1020, 1452, 1.15]]) mangal(ctx, x, z, s, t); };
const onKalabalik = (ctx, t, zemin = 1960, px = 9) => bulanikFigur(ctx, g => siraCiz(g, 'saray', 7, 104, 5, zemin, 190, 6 * Math.sin(t * 0.5), SAR), px, 0.42);
const ter = (g, p, t, a) => { if (a <= 0) return; const r = p.R, x = p.x + 0.86 * r, y = p.y - 1.75 * r * (p.cocuk ? 1 : 1) + 26 * ((t * 0.9) % 1); g.save(); g.globalAlpha = a; damlaCiz(g, x, y, r * 0.1, { hale: 0 }); g.restore(); };
// usta masa başında (oturmuş)
const masaBasi = (g, x, z, R, t, f) => { const p = cokmus(x, z, R, t, 0.6); f && f(p); insanCiz(g, US, p, t); return p; };
const kalfaCekic = (g, K, x, z, R, yon, t, f = 0) => { golge(g, x, z + 4, R * 2); ors(g, x + yon * R * 2.35, z, R / 62); guvec(g, x + yon * R * 2.35, z - 124 * R / 62, 0.7 * R / 62, 1, BKR[f % 4]); const v = Math.pow(0.5 + 0.5 * Math.sin(t * 5.2 + f), 2), h = [1.3, 1.5 - 0.95 * v]; g.save(); g.translate(x + yon * h[0] * R, z - 0.74 * R - 3.1 * R + h[1] * R); g.scale(yon, 1); cekic(g, R, 0, 0, -0.35 - 0.7 * v); g.restore(); yanKisi(g, K, { x, zemin: z, R, yon, diz: true, elOn: h, elArka: [1.5, 1.95], egim: 6 - 4 * v, bak: [0.4, 0.8] }, t); };

const CEKIMLER = [
  // "Bak, Firavun Allah'a karşı geldi,"
  plan(0, 1.92, KM(540, 1006, 0.97, 930, { zoom: 0.10 }), (ctx, t) => { taht(ctx, t, 0.75); isikli(ctx, g => { const p = tahtta(t); nefes(p, t); golge(g, 540, 1262, 110, 0.4); firavunCiz(g, p, t); tahtKucak(g, p); }, { sol: true, a: 0.18, b: 0.14 }); salonHalki(ctx, t); onKalabalik(ctx, t); }, { on: (ctx, t) => havadaToz(ctx, t, 26, 0.5) }),
  // dedi: "Ben ilahım ve Rabbim."  (kibirli hükümdar yakın plan)
  plan(1.92, 3.56, KM(540, 850, 1.13, 900, { zoom: 0.06 }), (ctx, t) => { tahtBulanik(ctx, t, 16, 540, 900, 1.9); isikli(ctx, g => { const k = gc(t, 2.2, 2.75), p = bust(540, 760, 176, t, 0.4); yuz(p, 'acik', [0, 0.25], -0.1 + 0.2 * k, 0.85, 0.1); p.agiz = soz(t, FIR_S, { acik: 0, gulum: 0.15 }); p.basEgim = -3 * k; p.basY = -0.05 * k; el(p, [-1.2 - 0.62 * k, 2.6 - 1.55 * k], [1.2 + 0.62 * k, 2.6 - 1.55 * k], k > 0.05 ? -34 * k : 0, k > 0.05 ? 34 * k : 0); nefes(p, t); firavunCiz(g, p, t); }, ISIK); }, { gec: { tip: 'iceri', s: 0.8, p: [540, 820], g: 0.7 } }),
  // "Allah Firavun'dan rızkı kesmedi."
  plan(3.56, 5.52, KM(540, 960, 1.0, 960, { zoom: 0.04, dx: 14 }), (ctx, t) => {
    taras(ctx, t); kus(ctx, t, [[520, 420, 0.3, 0, 26], [610, 470, 0.24, 1.4, 24], [440, 500, 0.22, 2.6, 25]]);
    isikli(ctx, g => { golge(g, 540, 1400, 300, 0.4); const w = 0.5 + 0.5 * Math.sin(t * 2.3), p = cokmus(540, 1372, 92, t, 0.4); yuz(p, 'yari', [-0.5, 0.3], 0.3, 0.1, 0.35); el(p, [-0.95, 2.2], [0.62 - 0.1 * w, 1.55 - 0.75 * w], 0, -30); p.elTipA = 'yumruk'; nefes(p, t); firavunCiz(g, p, t); const [X, Y] = elYeri(p, p.elB); salkim(g, X + 4, Y + 6, 0.62); for (const [x, y, K, f] of [[218, 1, HZ, 0], [866, -1, HZ2, 1]]) { golge(g, x, 1404, 110); yanKisi(g, K, { x, zemin: 1400, R: 68, yon: y, faz: 0.6, har: 0, elOn: [1.62, 1.25 + 0.03 * Math.sin(t * 2 + f)], elArka: [1.3, 1.35], bak: [0.4, 0.4], egim: 4 }, t); sepet(g, x + y * 118, 1400 - 5.86 * 68 + 1.1 * 68 + 8, 0.98); } }, { sol: false, a: 0.24, b: 0.16 });
    ziyafet(ctx, 540, 1262, t);
  }, { gec: { tip: 'perde', s: 1.0, renk: '#a5503a' }, on: (ctx, t) => havadaToz(ctx, t, 18, 0.4) }),
  // "Ama siz dünya patronu, bir gün"
  plan(5.52, 7.96, KM(520, 980, 1.0, 960, { zoom: 0.09, dx: 30, dy: 30 }), (ctx, t) => {
    atolye(ctx, t); isikli(ctx, g => { kalfaCekic(g, K1, 700, 1296, 50, 1, t, 0); kalfaCekic(g, K2, 1010, 1330, 54, -1, t, 2); }, ISAG);
    isikli(ctx, g => { golge(g, 330, 1470, 230, 0.4); minderCiz(g, 330, 1470, 1.15); masaBasi(g, 330, 1440, 96, t, p => { yuz(p, 'yari', [0.7 * gc(t, 5.9, 6.6), 0.25], 0.2, 0.55, -0.15); p.don = 0.22 * gc(t, 5.9, 6.6); el(p, [-0.95, 2.45], [0.62, 0.05 + 0.05 * Math.sin(t * 2.1)], 0, -52, 'yumruk'); p.elTipA = 'acik'; nefes(p, t); }); }, ISAG);
    pesTahta(ctx, 420, 1500, 560); defter(ctx, 300, 1330, 1.0); terazi(ctx, 520, 1328, 0.92, 0.09 * Math.sin(t * 1.4)); kumSaati(ctx, 646, 1328, 0.5, kar(0.70, 0.84, aralik(t, 5.5, 8)), t); kese(ctx, 424, 1330, 0.42);
  }, { gec: { tip: 'murekkep', s: 1.2 }, on: (ctx, t) => havadaToz(ctx, t, 26, 0.6, '#ffd9a0') }),
  // "beş dakika işe geç gelirse"  (odak kum saatinden kapıya kayar)
  plan(7.96, 9.8, KM(560, 960, 1.0, 960, { zoom: 0.04, dx: 36 }), function (ctx, t) {
    const f = gc(t, 8.42, 8.84), kos = aralik(t, 8.1, 9.02), x = kar(1230, 838, 1 - Math.pow(1 - kos, 1.7)), dg = 1 - gc(t, 8.86, 9.08); atolye(ctx, t);
    const ku = g => { golge(g, x, 1322, 110); if (dg > 0.02) yanKisi(g, CI, { x, zemin: 1318, R: 76, yon: -1, kos: 0.9 * dg, har: 0.25 + 0.75 * dg, faz: x * -0.026, uzgun: true, bak: [0.4, 0], egim: 4 * dg }, t); else { const p = dur(x, 1318, 76, t, 1.1, 0.84), n = Math.sin(t * 9); yuz(p, 'genis', [-0.7, 0.05], 0.8, 0, -0.25, 0.1); p.don = -0.24; p.egim = -3; p.y += 5 * n; el(p, [-0.42, 1.2 + 0.05 * n], [1.0, 2.55], 40, 0); p.elTipB = 'yumruk'; insanCiz(g, CI, p, t); ter(g, p, t, 1); } };
    if (f < 0.97) { ctx.save(); ctx.globalAlpha = 1 - f; ctx.translate(540, 960); ctx.scale(1.0, 1.0); ctx.translate(-540, -960); atolyeBulanik(ctx, t, 16, 540, 900, 1.0); ctx.restore(); bulanikFigur(ctx, ku, Math.max(0.1, 13 * (1 - f)), 0.05); } else isikli(ctx, ku, ISAG);
    const ms = g => { pesTahta(g, 200, 1930, 1000); kumSaati(g, 300, 1756, 2.2, kar(0.93, 1, aralik(t, 7.6, 8.5)), t); }; if (f > 0.03) bulanikFigur(ctx, ms, 13 * f, 0.10 * f); else ms(ctx);
  }, { gec: { tip: 'iceri', s: 0.8, p: [650, 1250], g: 1.3 } }),
  // "işten kovarsınız."
  plan(9.8, 12.95, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    atolyeBulanik(ctx, t, 10, 640, 930, 1.45); const k = gc(t, 9.9, 10.45) * (1 - 0.0), s = gc(t, 11.2, 12.2);
    isikli(ctx, g => { const c = bust(226, 890, 124, t, 1.2, 0.84); yuz(c, s > 0.4 ? 'yari' : 'acik', [0.5 * (1 - s), 0.1 + 0.7 * s], 0.75, -0.2, -0.45 - 0.2 * s); c.don = 0.12 * (1 - s); c.basEgim = 3 + 8 * s; c.basY = 0.05 * s; el(c, [-0.42, 1.72 + 0.12 * s], [0.42, 1.72 + 0.12 * s], 58, -58); nefes(c, t, 1.3); insanCiz(g, CI, c, t); const p = bust(664, 700, 148, t, 0.6); yuz(p, 'acik', [-0.75, 0.4], -0.35, 0.95, -0.55); p.don = -0.28; p.basEgim = 2 - 3 * k; p.elTipB = k > 0.35 ? 'isaret' : 'yumruk'; el(p, [-1.05, 2.4], [1.2 + 0.7 * k, 2.4 - 1.5 * k], 0, k > 0.1 ? 78 : 0); p.elTipA = 'yumruk'; p.elTipB = k > 0.35 ? 'isaret' : 'yumruk'; nefes(p, t); insanCiz(g, US, p, t); }, ISAG);
  }, { gec: { tip: 'sis', s: 0.7, o: 0.3 } }),
  // "Bir daha işe almazsınız."
  plan(12.95, 15.02, KM(560, 960, 1.02, 960, { zoom: -0.05 }), (ctx, t) => { kapiDis(ctx, t, 1 - gc(t, 13.2, 14.3)); isikli(ctx, g => { const x = 430 - 60 * (t - 12.95), v = 60; bohca(g, x + 74, 1416 - 372, 0.82); yuruyen(g, CI, x, 1416, 84, t, { yon: -1, v, f: 0.4, har: 0.55, egim: 5, basEgim: 13, elOn: [-0.62, 0.36], bak: [0.3, 0.9], uzgun: true }); }, ISIK); aksam(ctx, 560, 900, 1200, 0.42); }, { gec: { tip: 'disari', s: 0.9, p: [560, 900], g: 0.6 }, on: (ctx, t) => { ctx.save(); const r = rastgele(6); for (let i = 0; i < 9; i++) { const v = (t * 0.16 + r()) % 1, x = 1150 - v * 1300, y = 300 + r() * 1300 + 120 * v + 40 * Math.sin(t * 1.7 + i); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.6 + i); ctx.scale(1, 0.4 + 0.5 * Math.abs(Math.sin(t * 2.1 + i))); ctx.fillStyle = ['#b98a3c', '#a5603a', '#c9a04c'][i % 3]; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(0, -13, 20, 0); ctx.quadraticCurveTo(0, 13, -20, 0); ctx.fill(); ctx.restore(); } ctx.restore(); } }),
  // "Ama Firavun Allah'a meydan okudu,"
  plan(15.02, 17.3, KM(540, 900, 1.0, 960, { zoom: 0.05, dy: -20 }), (ctx, t) => {
    tarasFirtina(ctx, t, Math.pow(Math.max(0, Math.sin((t - 15.2) * 1.5)), 6)); const k = gc(t, 15.4, 16.5);
    isikli(ctx, g => { golge(g, 540, 1446, 210, 0.5); const p = dur(540, 1440, 100, t, 0.4); hukumdarPelerin(g, p, t); yuz(p, 'acik', [0, -0.8 * k], -0.1, 0.9, -0.35); p.basEgim = -3 * k; p.basY = -0.07 * k; el(p, [-1.2 - 0.75 * k, 2.7 - 3.1 * k], [1.2 + 0.75 * k, 2.7 - 3.1 * k], k > 0.05 ? -20 * k : 0, k > 0.05 ? 20 * k : 0, k > 0.5 ? 'yumruk' : 'acik'); nefes(p, t); firavunCiz(g, p, t); }, { sol: true, a: 0.16, b: 0.34, isik: '#dfe4f0', golge: '#262838' });
  }, { gec: { tip: 'murekkep', s: 1.1 }, on: (ctx, t) => { ctx.save(); ctx.strokeStyle = 'rgba(214,206,190,0.22)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; const r = rastgele(12); for (let i = 0; i < 26; i++) { const v = (t * (0.5 + r() * 0.4) + r()) % 1, x = -200 + v * 1500, y = r() * 1700 + 60 * Math.sin(v * 5 + i); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 10, x + 90 + r() * 60, y + 6); ctx.stroke(); } ctx.restore(); } }),
  // "Allah Firavun'dan rızkı bile kesmedi."
  plan(17.3, 19.78, KM(520, 960, 1.0, 960, { zoom: 0.03, dx: 46 }), (ctx, t) => {
    nilTarla(ctx, t); ekinler(ctx, t, [[1190, 74, 0.5, 80]]); const bic = (g, K, x, z, R, yon, f) => { golge(g, x, z, R * 2); const w = Math.sin(t * 2.4 + f); yanKisi(g, K, { x, zemin: z, R, yon, faz: 0.8, har: 0.2, egim: 15 + 5 * w, basEgim: 8, elOn: [1.5 + 0.25 * w, 2.3], elArka: [1.7, 2.7], bak: [0.4, 0.8] }, t); }; isikli(ctx, g => { bic(g, HZ, 236, 1322, 34, 1, 0); bic(g, HZ2, 400, 1338, 37, 1, 1.7); bic(g, MU, 850, 1330, 35, -1, 3.0); }, { sol: false, a: 0.26, b: 0.14 });
    ekinler(ctx, t, [[1270, 60, 0.75, 130], [1370, 54, 1.0, 190]], 3); for (const [x, z, s] of [[640, 1470, 1.0], [752, 1486, 0.9]]) { golge(ctx, x, z, 110); sepet(ctx, x, z, s); } ekinler(ctx, t, [[1600, 44, 1.5, 330, -260, 1300], [1790, 36, 1.9, 420, -260, 1300]], 5); kus(ctx, t, [[300, 480, 0.42, 0, 34], [420, 430, 0.34, 1.2, 33], [200, 540, 0.3, 2.3, 35]]);
  }, { gec: { tip: 'goge', s: 1.5, o: 0.34 }, on: (ctx, t) => { huzme(ctx, t, 0.7, 860); havadaToz(ctx, t, 30, 0.6); } }),
  // "Allah Firavun'a söz hakkı verdi."
  plan(19.78, 22.24, KM(540, 1020, 1.02, 930, { zoom: 0.09 }), (ctx, t) => {
    const k = gc(t, 20.5, 21.5); taht(ctx, t, 0.6 + 0.5 * k); salonHalki(ctx, t); isikli(ctx, g => { golge(g, 540, 1322, 130, 0.45); const p = dur(540, 1316, 62, t, 0.4); hukumdarPelerin(g, Object.assign({}, p), t * 0.4, '#8a3b34'); yuz(p, 'acik', [0, 0.1], 0.3, 0.3, 0); el(p, [-0.95, 2.3], [1.0 + 0.85 * k, 2.6 - 1.85 * k], 0, k > 0.05 ? 24 * k : 0); p.elTipA = 'yumruk'; nefes(p, t); firavunCiz(g, p, t); golge(g, 214, 1602, 190, 0.4); const q = cokmus(222, 1560, 74, t, 1.6), u = aralik(t, 20.2, 22.2); yuz(q, 'yari', [0.3, 0.9], 0.3, 0, 0.1); q.basEgim = 6; el(q, [-0.75, 2.35], [0.2 + 0.5 * ((u * 5) % 1), 2.15], 0, -40, 'yumruk'); nefes(q, t); insanCiz(g, KT, q, t); papirusSayfa(g, 232, 1400, 1.0, u); }, { sol: false, a: 0.2, b: 0.16 });
  }, { gec: { tip: 'sutun', s: 1.05 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.7) }),
  // "Kâle Fir'avnu ve mâ Rabbü'l-âlemîn" dedi ya.
  plan(22.24, 25.22, KM(540, 960, 1.0, 960, { zoom: 0.05, dx: 10 }), (ctx, t) => {
    tahtBulanik(ctx, t, 16, 640, 940, 1.7); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 960, 760, 760, '#ffeeb8', 0.62 + 0.05 * Math.sin(t * 1.6)); hale(ctx, 960, 700, 330, '#fffbe8', 0.75); ctx.restore(); asa(ctx, 930, 1900, 1420, 1.25);
    isikli(ctx, g => { const k = gc(t, 22.9, 23.5), p = bust(372, 740, 168, t, 0.4); yuz(p, 'acik', [0.9, 0.0], 0.15 + 0.4 * k, 0.55 - 0.3 * k, 0); p.don = 0.34; p.agiz = soz(t, FIR_S, { acik: 0, gulum: -0.05 }); p.basEgim = 2 * Math.sin(t * 1.3); el(p, [-1.05, 2.5], [1.3 + 0.35 * k, 2.4 - 1.05 * k], 0, k > 0.05 ? 58 * k : 0); p.elTipA = 'yumruk'; nefes(p, t); firavunCiz(g, p, t); }, { sol: false, a: 0.36, b: 0.24, isik: '#fff0bc' });
  }, { gec: { tip: 'iceri', s: 0.9, p: [540, 900], g: 0.7 }, on: (ctx, t) => havadaToz(ctx, t, 30, 0.7, '#fff4cc') }),
  // "Allah kendi düşmanına bile söz hakkı verdi."
  plan(25.22, 28.34, (u, t) => { const e = yumusak(sinirla(u, 0, 1)); return { hx: 540, hy: 930 - 300 * e, sx: 540, sy: 960, z: 1.0 }; }, (ctx, t) => {
    nilGece(ctx, t); ctx.drawImage(onbellek('tarasG', 1720, 1300, g => { g.translate(320, -1060); tarasOn(g, { z1: '#76716c', z2: '#3a3a48', tas: ['#6f6b6a', '#625f62', '#7b7673', '#575560'], k1: '#6f6a66', k2: '#8a847a', g: 'rgba(14,24,48,0.38)' }); }), -320, 1060);
    isikli(ctx, g => { golge(g, 540, 1352, 120, 0.5); const o = { x: 540, zemin: 1346, R: 60, faz: 0, har: 0, basEgim: -3 + Math.sin(t * 0.7), elA: [-1.1, 2.6], elB: [1.1, 2.6] }; arkaKisi(g, FR, o, t); hukumdarPelerin(g, { x: 540, y: 1346 - 5.86 * 60, R: 60 }, t * 0.5); nemesSirt(g, 540, 1346 - 7.16 * 60, 60, o.basEgim); }, { sol: true, a: 0.1, b: 0.4, isik: '#cfdcf2', golge: '#0f1c3a' });
  }, { ton: 0.12, gec: { tip: 'isik', s: 1.5, p: [950, 700], o: 0.4 }, on: (ctx, t) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, -60, 1100, '#fff0c4', 0.34 * gc(t, 25.8, 28.0)); ctx.restore(); } }),
  // "Buyurun" dedi. İnsan ol.
  plan(28.34, 30.95, KM(560, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    atolyeBulanik(ctx, t, 8, 700, 930, 1.35); const k = gc(t, 28.5, 29.2), m = gc(t, 29.2, 29.7);
    isikli(ctx, g => { const c = bust(800 - 10 * k, 890, 132, t, 1.2, 0.84); yuz(c, m > 0.5 ? 'mutlu' : 'acik', [-0.8, -0.3], 0.6, 0, 0.35 + 0.6 * m); c.don = -0.26; c.basEgim = -4 * m; el(c, [-1.0, 2.4], [0.2, 1.35], 0, -62); c.elTipA = 'yumruk'; nefes(c, t); const p = bust(296, 700, 156, t, 0.6); yuz(p, m > 0.5 ? 'mutlu' : 'acik', [0.7, 0.4], 0.35, -0.1, 0.45 + 0.4 * m); p.don = 0.3; p.basEgim = 5 * k; p.egim = 2 * k; p.elTipA = 'acik'; el(p, [-1.0, 2.35], [1.35, 2.3], 0, 0); insanCiz(g, CI, c, t); const h = elYeri(c, [-0.98, 0.32], 0.84), hx = (h[0] - p.x) / p.R, hy = (h[1] - p.y) / p.R; el(p, [-1.0, 2.35], [kar(1.35, hx, k), kar(2.3, hy, k)], 0, k > 0.05 ? 96 * k : 0); nefes(p, t); insanCiz(g, US, p, t); }, Object.assign({}, ISAG, { a: 0.34 }));
  }, { gec: { tip: 'daire', s: 1.5, p: [540, 170], r0: 90, o: 0.55 }, on: (ctx, t) => { huzme(ctx, t, 0.9, 1000); havadaToz(ctx, t, 34, 0.7, '#ffe6b0'); } }),
  // kapanış: "Gönlünün ferahlamasını istiyorsan TAKİP ET" — usta ile çırak göl kıyısında gün doğumunu seyreder
  plan(30.95, 35.5, KM(540, 990, 1.0, 960, { zoom: 0.035, dy: -22 }), (ctx, t) => {
    ferah(ctx, t, c => { const r = rastgele(3); for (let i = 0; i < 9; i++) { const v = (t - 31.2 - i * 0.2) / 3.6, x0 = 690 + r() * 150, y0 = 1440 + r() * 90, y1 = 620 + r() * 430, s = 0.36 + r() * 0.26, e = Math.pow(Math.max(0, v), 0.9); if (v <= 0 || v > 1.2) continue; c.save(); c.globalAlpha = Math.min(1, v * 9); guvercin(c, x0 + (560 + r() * 120) * e * (0.55 + 0.45 * e), y0 + (y1 - y0) * e + 12 * Math.sin(t * 1.7 + i), s * (1 - 0.3 * e), t, i * 1.3, 1); c.restore(); } isikli(c, g => {
      const e = Math.sin(t * 1.5), k = gc(t, 31.4, 32.3), C = { x: 566, zemin: 1668, R: 60 }, U = { x: 414, zemin: 1672, R: 68 }; golge(g, 490, 1674, 230, 0.42);
      arkaKisi(g, CI, { x: C.x, zemin: C.zemin, R: C.R, har: 0, egim: 0.8 * e, basEgim: -3 * k + e, elA: [-1.1, 2.6], elB: [kar(1.1, 1.75, k), kar(2.6, -0.55 + 0.1 * e, k)], elAcik: 1 }, t);
      arkaKisi(g, US, { x: U.x, zemin: U.zemin, R: U.R, har: 0, egim: 0.5 * e, basEgim: 5 + 0.8 * e, elA: [-1.1, 2.7], elB: [1.78, 1.40] }, t);
    }, { sol: false, a: 0.34, b: 0.14, isik: '#ffe9b4', golge: '#3a5a5a' }); });
  }, { ton: 0.10, gec: { tip: 'iceri', s: 1.25, o: 0.45, p: [900, 640], g: 1.5 }, on: (ctx, t) => { ferahDallar(ctx, t); tacYaprakDus(ctx, t, 26, { ruzgar: 40, boy: 13 }); havadaToz(ctx, t, 22, 0.5, '#fff6d6'); } }),
];


// KAPIDAKİ ZİYARETÇİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const giydir = (K, ust, o = {}) => Object.assign({}, K, { ust: Object.assign({}, K.ust, ust), alt: ust.renk || K.alt }, o);
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const ISIK = { sol: true, a: 0.24, b: 0.2 }, ISAG = { sol: false, a: 0.26, b: 0.2 };

// yatağın başında bekleyen yakın: önce umutla bakar, sonra başını öne eğer (v)
function ayakta(g, K, x, z, R, t, faz, v, yon = -1) { golge(g, x, z + 4, R * 1.7, 0.4); const p = dur(x, z, R, t, faz, K.cocuk || 1); yuz(p, v > 0.6 ? 'kapali' : 'acik', [yon * 0.7, 0.6], 0.7 + 0.25 * v, 0, 0.1 - 0.3 * v); p.don = yon * 0.35; p.basEgim = yon * (4 + 6 * v); el(p, [-0.34, 1.9], [0.34, 1.9], 46, -46); nefes(p, t); insanCiz(g, K, p, t); return p; }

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
  if (t > 94.9) kagitta(ctx, kar(1.02, 0.5, yumusak(aralik(t, 94.9, 95.95))));
  if (t < 2.4) baslik(ctx, t);
}
function baslik(ctx, t) {
  const a = 1 - yumusak(aralik(t, 1.75, 2.35)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 505 - 14 * yumusak(aralik(t, 0, 2.4))); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (const [m, y, b] of [['Kapıdaki', -70, 118], ['Ziyaretçi', 62, 156]]) { ctx.font = `800 ${b}px ${YAZI_TIPI}`; ctx.strokeStyle = 'rgba(34,24,44,0.85)'; ctx.lineWidth = 18; ctx.strokeText(m, 0, y); ctx.fillStyle = '#fbe7b4'; ctx.fillText(m, 0, y); }
  ctx.strokeStyle = '#e9c878'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 50, 176); ctx.lineTo(s * 250, 176); ctx.stroke(); ctx.beginPath(); ctx.arc(s * 266, 176, 7, 0, 7); ctx.fillStyle = '#e9c878'; ctx.fill(); } yildiz8(ctx, 0, 176, 24, '#f3d58c', '#7a5a2a'); ctx.restore();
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

// Anlatıcı görünmez, hiçbir karakter konuşmaz (bütün sözler anlatıma aittir).
// Peygamber Efendimiz (s.a.v.) hiçbir şekilde tasvir edilmez: yalnız perdenin ardındaki nur görünür.
// Azrail aleyhisselâm eşikte bekleyen gümüşî ışıktır. Hz. Fâtıma'nın yüzü örtü ve nurla kapalıdır.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const Q0 = KARAKTER, S1 = Q0.sahabi1, S2 = Q0.sahabi2, S3 = Q0.sahabi3, S4 = Q0.sahabi4, YA = Q0.kulYasli, GE = Q0.genc, N1 = Q0.kisi1, N2 = Q0.kisi2, N3 = Q0.kisi3, N4 = Q0.kisi4, KN1 = Q0.kisiKadin, GN = Q0.gelin, KZ1 = Q0.kizKucuk, OGL = Q0.ogul, BB = Q0.baba, AN = Q0.anne, SHZ = Q0.sehzade;
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ciz(ctx); ctx.restore(); };
const DUL = giydir(KN1, { renk: '#5f5668', isik: '#7a7084' }), TORUN = giydir(OGL, { yelek: '#8a4a3c', yelekIsik: '#a5604e' });
const GCE = { sol: true, a: 0.16, b: 0.18, isik: '#ffd890', golge: '#2a2450' };          // gece ışığı: soldan nur, sağdan serin gölge
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const oturK = (g, K, x, z, R, t, faz, o = {}) => { golge(g, x, z + 4, R * 2.4, 0.4); const p = cokmus(x, z, R, t, faz); yuz(p, o.goz || 'acik', o.bak || [0, 0.4], o.yuk === undefined ? 0.5 : o.yuk, 0, o.gulum === undefined ? 0.1 : o.gulum); p.basEgim = (o.basEgim || 0) + 1.2 * Math.sin(t * 0.9 + faz); p.don = o.don || 0; p.egim = o.egim || 0; el(p, o.elA || [-0.62, 2.35], o.elB || [0.62, 2.35], 40, -40); nefes(p, t); insanCiz(g, K, p, t); return p; };
const UMMET = [S1, giydir(KN1, { renk: '#a8646a', isik: '#c07f82' }), N3, S4, giydir(KN1, { renk: '#6f8a7a', isik: '#8aa392' }), N2, S3, giydir(KN1, { renk: '#8a7a5a', isik: '#a59674' }), N4, N1];
function ummetSira(ad, n, R, tohum, bos) { const h = R * 10.6; return onbellek('ummet_' + ad, 1700, h, g => { const r = rastgele(tohum); for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * 1700 + (r() - 0.5) * R * 0.7, k = Math.floor(r() * 10); if (bos && Math.abs(x - 850) < bos) continue; arkaKisi(g, UMMET[k], { x, zemin: h - R * 0.5 + (r() - 0.5) * R * 0.3, R: R * (0.94 + r() * 0.12), har: 0, basEgim: (r() - 0.5) * 8, bagli: r() < 0.4 }, 0); } }); }
const siraKoy = (ctx, ad, n, R, tohum, zemin, bos, kay = 0) => ctx.drawImage(ummetSira(ad, n, R, tohum, bos), -310 + kay, zemin - R * 10.1);
// Selâmın yolu: eşikten perdeye
const SELAM = [[770, 1060], [735, 900], [650, 765], [545, 715], [430, 770], [320, 870], [225, 965]];

const CEKIMLER = [
  // "Peygamber Efendimiz'e (s.a.v.) ölüm yaklaştığı zaman"
  plan(0, 3.55, (u, t) => { const e = yumusak(sinirla(u, 0, 1)); return { hx: kar(540, 590, e), hy: kar(930, 1130, e), sx: 540, sy: 960, z: kar(1.0, 1.36, e) }; }, (ctx, t) => {
    medine(ctx, t, 0); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 625, 1320, 420, '#ffe3a4', 0.55 + 0.05 * Math.sin(t * 1.4)); hale(ctx, 625, 1330, 170, '#fff3cc', 0.6); ctx.restore();
  }, { gece: 1, ton: 0.08, on: (ctx, t) => havadaToz(ctx, t, 26, 0.5, '#ffe9b8') }),
  // "kapısı çalınıyor."
  plan(3.55, 4.94, KM(540, 1060, 1.2, 960, { zoom: 0.05 }), (ctx, t) => {
    evDis(ctx, t, { alt: 0.5, tik: tikGuc(t), pen: 0.9 }); esikNur(ctx, 540, 1378, 560, 0.55 * gc(t, 3.4, 4.2), t); tikHalkalar(ctx, 446, 1096, t, TIK);
  }, { gece: 1, ton: 0.1, gec: { tip: 'iceri', s: 1.1, p: [580, 1120], g: 0.9, o: 0.62 }, on: (ctx, t) => havadaToz(ctx, t, 20, 0.5) }),
  // "Yâ Fâtıma, bak o kim? diyor. Peygamber yatakta. Fâtıma annemiz gelir."
  plan(4.94, 9.7, (u, t) => kamYol(t, [[4.2, 540, 960, 1.0], [6.3, 520, 970, 1.06], [7.9, 360, 970, 1.36], [8.3, 360, 970, 1.36], [9.9, 660, 1000, 1.26]]), (ctx, t) => {
    const n = 0.7 + 0.35 * Math.sin(Math.PI * sinirla((t - 4.9) / 2.0, 0, 1)) + 0.12 * gc(t, 7.0, 7.8); hucre(ctx, t, { n, alt: 0.55 + 0.2 * Math.sin(t * 2.2), tik: tikGuc(t, [5.0, 5.24]) });
    isikliNur(ctx, g => { if (t < 8.35) { const k = gc(t, 5.1, 5.8) * (1 - gc(t, 6.6, 7.3)); fatOn(g, 540, 1412, 70, t, { don: -0.3 + 0.6 * k, basEgim: -4 + 10 * k + 3 * gc(t, 7.0, 7.8) }); } else fatYuru(g, 540 + 62 * (t - 8.35), 1412, 70, 1, t, 62); }, GCE);
  }, { gece: 1, ton: 0.12, gec: { tip: 'iceri', s: 1.0, p: [540, 1080], g: 0.8 }, on: (ctx, t) => havadaToz(ctx, t, 30, 0.7, '#ffe2a0') }),
  // "Biz deriz ya, 'Kim o?'"
  plan(9.7, 11.02, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    bulanikSahne(ctx, 'baba_kimo', g => babaOdaSabit(g, 0), 8, 560, 860, 1.25, t, '#ffe2a0', 8); const k = gc(t, 9.7, 10.4), w = Math.sin(t * 5);
    isikli(ctx, g => { const a = bust(250, 800, 118, t, 2.0); yuz(a, 'acik', [0.9, 0], 0.7, 0, 0.45); a.don = 0.5 * k; el(a, [-0.4, 1.9], [0.4, 1.9], 50, -50); nefes(a, t); insanCiz(g, AN, a, t); const p = bust(560, 690, 150, t, 0.4); yuz(p, 'acik', [0.95, 0], 0.75, 0, 0.45); p.don = 0.55 * k; p.basEgim = 5 * k; el(p, [-1.05, 2.4], [1.55, kar(1.9, 0.75, k) + 0.04 * w], 0, 28); nefes(p, t); insanCiz(g, BB, p, t); const c = bust(840, 1130, 138, t, 1.2, 0.64); yuz(c, 'genis', [0.9, -0.1], 0.8, 0, 0.6); c.don = 0.5 * k; c.basEgim = 6 * k; el(c, [-1.1, 1.9], [1.35, 1.0 + 0.06 * w], 0, 26); insanCiz(g, KZ1, c, t); }, ISAG);
  }, { gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => havadaToz(ctx, t, 24, 0.6) }),
  // "O da diyor: 'Men ente?' Sen kimsin?"
  plan(11.02, 13.24, KM(664, 1010, 1.36, 960, { zoom: 0.07, dy: 6 }), (ctx, t) => {
    hucre(ctx, t, { n: 0.8, alt: 0.65 + 0.25 * Math.sin(t * 2.4) }); isikliNur(ctx, g => fatArka(g, 542, 1410, 72, t, { bagli: false, elA: [-0.5, 2.1], elB: [1.92, 0.62 + 0.03 * Math.sin(t * 1.6)], basEgim: 4 + 1.5 * Math.sin(t), egim: 1.5 }), GCE);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => havadaToz(ctx, t, 26, 0.6, '#ffe2a0') }),
  // "'Ene zâirun.' Ben ziyaretçiyim, diyor."
  plan(13.24, 15.72, KM(540, 1000, 1.08, 960, { zoom: 0.08, dy: 20 }), (ctx, t) => { evDis(ctx, t, { alt: 0.4, pen: 0.9 }); esikNur(ctx, 540, 1384, 620, 0.62 + 0.38 * gc(t, 13.3, 14.4), t); }, { gece: 1, ton: 0.1, gec: { tip: 'disari', s: 1.0, p: [540, 1060], g: 0.6 }, on: (ctx, t) => havadaToz(ctx, t, 26, 0.6, '#eaf0ff') }),
  // "Geliyor Fâtıma annemiz: Yâ Resûlallah, bir ziyaretçi var, kabul eder misin?"
  plan(15.72, 19.86, (u, t) => kamYol(t, [[15.0, 620, 980, 1.14], [17.6, 420, 975, 1.24], [20.2, 400, 975, 1.32]]), (ctx, t) => {
    hucre(ctx, t, { n: 0.78 + 0.14 * gc(t, 17.2, 18.4), alt: 0.6 }); const x = kar(690, 560, yumusak(aralik(t, 15.3, 17.3))), d = gc(t, 17.2, 17.5), k = gc(t, 17.9, 18.7) * (1 - 0.7 * gc(t, 19.2, 19.8));
    isikliNur(ctx, g => { if (d < 0.5) fatYuru(g, x, 1412, 72, -1, t, 72); else fatYan(g, 560, 1412, 72, -1, t, { egim: 3, basEgim: 5 + 3 * k, elOn: [1.05 + 0.75 * k, 1.75 - 0.5 * k], elArka: [0.95, 1.9] }); }, GCE);
  }, { gece: 1, ton: 0.12, gec: { tip: 'iceri', s: 1.0, p: [540, 1060], g: 0.6 }, on: (ctx, t) => havadaToz(ctx, t, 30, 0.7, '#ffe2a0') }),
  // "Efendimiz yatakta. Diyor ki: Kızım, o gelen ziyaretçi değil."
  plan(19.86, 24.1, KM(300, 960, 1.52, 960, { zoom: 0.10, dx: -30 }), (ctx, t) => {
    hucre(ctx, t, { n: 0.86 + 0.32 * gc(t, 21.3, 22.4) - 0.1 * gc(t, 23.2, 24.1) }); isikliNur(ctx, g => fatArka(g, 508, 1420, 72, t, { basEgim: -5 + 1.2 * Math.sin(t) }), GCE);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 1.0 }, on: (ctx, t) => havadaToz(ctx, t, 44, 0.9, '#ffe8b0') }),
  // "O gelen dostu dosttan ayıran,"
  plan(24.1, 26.28, KM(540, 1010, 1.06, 960, { zoom: 0.06 }), (ctx, t) => {
    avlu(ctx, t, {}); aksam(ctx, 560, 1080, 900, 0.7); const v = aralik(t, 24.9, 26.3);
    isikli(ctx, g => { oturK(g, N2, 372, 1404, 92, t, 0.4, { bak: [0.9, 0.1], don: 0.4 * (1 - v), goz: 'acik', gulum: 0.55 - 0.75 * v, elB: [kar(1.45, 0.9, v), kar(1.2, 2.2, v)], basEgim: 4 + 8 * v }); }, ISAG);
    veda(ctx, c => isikli(c, g => oturK(g, YA, 712, 1404, 92, t, 1.7, { bak: [-0.8, 0.1], don: -0.4, gulum: 0.6, goz: 'mutlu', elA: [-1.45, 1.2] }), ISAG), v, 712, 1404, 620, t);
  }, { ton: 0.3, gec: { tip: 'isik', s: 1.2, p: [340, 960] }, on: (ctx, t) => { huzme(ctx, t, 0.6, 900); tacYaprakDus(ctx, t, 16); } }),
  // "çocukları yetim koyan,"
  plan(26.28, 28.04, KM(540, 1010, 1.04, 960, { zoom: 0.07 }), (ctx, t) => {
    ufukYol(ctx, t); const v = aralik(t, 26.7, 28.0), z = 1400; veda(ctx, c => isikli(c, g => { golge(g, 440, z + 4, 170); arkaKisi(g, BB, { x: 440, zemin: z, R: 92, faz: 0, har: 0, elB: [1.36, 2.62], basEgim: 5 }, t); }, { sol: false, a: 0.12, b: 0.12, isik: '#ffd9a0' }), v, 440, z, 700, t);
    isikli(ctx, g => { golge(g, 664, z + 4, 120); arkaKisi(g, OGL, { x: 664, zemin: z, R: 92, faz: 0, har: 0, elA: [kar(-1.62, -1.1, v), kar(1.35, 2.6, v)], basEgim: kar(-8, 5, v) }, t); }, { sol: false, a: 0.12, b: 0.12, isik: '#ffd9a0' });
  }, { ton: 0.24, gec: { tip: 'yaprak', s: 1.1, ren: ['#d9a04a', '#c97f3a', '#e6bd6a', '#b8683a', '#efd08a'] }, on: (ctx, t) => { huzme(ctx, t, 0.5, 540); havadaToz(ctx, t, 26, 0.6); } }),
  // "hanımları dul koyan."
  plan(28.04, 30.75, KM(540, 980, 1.05, 960, { zoom: 0.08 }), (ctx, t) => {
    babaOda(ctx, t, 1); const v = aralik(t, 28.4, 30.0); golge(ctx, 740, 1410, 200, 0.35); minderCiz(ctx, 740, 1410, 1.15); minderCiz(ctx, 360, 1410, 1.15);
    veda(ctx, c => isikli(c, g => oturK(g, giydir(N3, {}), 740, 1396, 90, t, 1.7, { bak: [-0.7, 0.1], don: -0.3, goz: 'mutlu', gulum: 0.6 }), GCE), v, 740, 1400, 620, t);
    isikli(ctx, g => { const p = oturK(g, DUL, 360, 1396, 90, t, 0.4, { bak: [0.8, 0.35 + 0.3 * v], don: 0.3, yuk: 0.6 + 0.3 * v, gulum: 0.35 - 0.6 * v, basEgim: 3 + 6 * v, elA: [-0.35, 1.9], elB: [0.35, 1.9] }); if (v > 0.6) gozYasi(g, DUL, p, 1, (t - 29.2) / 1.2, 1); }, GCE); asmaKandil(ctx, 550, 1010, 1.0, 1 - 0.55 * v, t); aksam(ctx, 520, 1100, 960, 0.8);
  }, { gece: 1, ton: 0.16, gec: { tip: 'sis', s: 0.9 }, on: (ctx, t) => havadaToz(ctx, t, 24, 0.5) }),
  // "Kapıyı aç, gelsin."
  plan(30.75, 32.42, (u, t) => kamYol(t, [[30.2, 420, 970, 1.22], [32.7, 640, 990, 1.24]]), (ctx, t) => {
    hucre(ctx, t, { n: 1.05 - 0.2 * gc(t, 31.6, 32.4), alt: 0.7 }); isikliNur(ctx, g => { if (t < 31.35) fatYan(g, 540, 1412, 72, -1, t, { basEgim: 5 + 6 * Math.sin(Math.PI * sinirla((t - 30.5) / 0.8, 0, 1)) }); else fatYuru(g, 540 + 84 * (t - 31.35), 1412, 72, 1, t, 84); }, GCE);
  }, { gece: 1, ton: 0.12, gec: { tip: 'damla', s: 1.3, p: [446, 900], h: [446, 1300], r: 17 }, on: (ctx, t) => havadaToz(ctx, t, 30, 0.7, '#ffe2a0') }),
  // "Ben kapıyı açtım ama hiç kimseyi görmedim."
  plan(32.42, 36.2, (u, t) => kamYol(t, [[32.0, 680, 1000, 1.34], [33.4, 690, 1000, 1.38], [36.6, 730, 1000, 1.62]]), (ctx, t) => {
    const k = yumusak(aralik(t, 32.9, 34.3)); hucre(ctx, t, { n: 0.8, alt: 0.7 * (1 - k), kapi: k }); isikliNur(ctx, g => { const q = gc(t, 34.5, 35.2) - gc(t, 35.4, 36.2); fatArka(g, 542, 1410, 72, t, { bagli: false, elA: [-0.5, 2.1], elB: [kar(1.92, 1.9, k), kar(0.62, 1.0, k)], basEgim: 4 + 7 * q }); }, GCE);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { const u = gc(t, 34.0, 35.0); if (u > 0) { const r = rastgele(7); for (let i = 0; i < 9; i++) { const v = (t * (0.10 + r() * 0.08) + r()) % 1, x = 1150 - v * 1250, y = 500 + r() * 800 + 40 * Math.sin(t * 1.6 + i); ctx.save(); ctx.globalAlpha = 0.75 * u; ctx.translate(x, y); ctx.rotate(t * 1.2 + i); ctx.scale(1, 0.4 + 0.5 * Math.abs(Math.sin(t * 1.6 + i))); ctx.fillStyle = ['#a59a72', '#8c8a74', '#b9a87c'][i % 3]; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(0, -9, 16, 0); ctx.quadraticCurveTo(0, 9, -16, 0); ctx.fill(); ctx.restore(); } } havadaToz(ctx, t, 24, 0.6, '#e6ecff'); } }),
  // "Melek ya! Gelen ölüm meleği, Azrail aleyhisselâm."
  plan(36.2, 39.0, (u, t) => kamYol(t, [[35.6, 540, 520, 1.0], [38.7, 540, 1000, 1.12]]), (ctx, t) => {
    const u = yumusak(aralik(t, 35.9, 38.1)); evDis(ctx, t, { ac: 0.95, pen: 0.9 }); const y = kar(260, 1386, u), h = kar(230, 620, u); ctx.save(); ctx.globalCompositeOperation = 'screen'; const gr = ctx.createLinearGradient(0, -400, 0, 1380); gr.addColorStop(0, 'rgba(214,226,255,0)'); gr.addColorStop(0.7, `rgba(214,226,255,${0.26 * u})`); gr.addColorStop(1, 'rgba(214,226,255,0)'); ctx.fillStyle = gr; ctx.filter = 'blur(14px)'; ctx.beginPath(); ctx.moveTo(490, -400); ctx.lineTo(590, -400); ctx.lineTo(720, 1380); ctx.lineTo(360, 1380); ctx.closePath(); ctx.fill(); ctx.restore(); esikNur(ctx, 540 + 90 * (1 - u) * Math.sin(u * 5), y, h, 0.95, t);
  }, { gece: 1, ton: 0.08, gec: { tip: 'iceri', s: 1.2, p: [610, 980], g: 1.1 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.7, '#eaf0ff') }),
  // "Kapıyı açtım, bir ses duydum: Esselâmü aleyküm yâ Ehle Beyti'n-nübüvveti ve'r-risâle."
  plan(39.0, 44.9, (u, t) => kamYol(t, [[38.5, 720, 990, 1.24], [40.8, 700, 985, 1.24], [45.4, 520, 965, 1.04]]), (ctx, t) => {
    const s = aralik(t, 40.4, 45.2); hucre(ctx, t, { n: 0.78 + 0.3 * gc(t, 43.6, 44.9), kapi: 1, mel: 0.85 + 0.1 * Math.sin(t * 1.4) }); isikliNur(ctx, g => { const k = gc(t, 39.9, 40.8), q = gc(t, 41.6, 42.8); fatOn(g, 560, 1412, 72, t, { don: 0.45 * (1 - 0.5 * q), basEgim: 7 * k - 2 * q, basY: 0.06 * q, elA: [-0.28, kar(1.95, 1.35, q)], elB: [0.34, kar(1.95, 1.5, q)], aA: 40, aB: -52 }); }, { sol: false, a: 0.20, b: 0.18, isik: '#dfe8ff', golge: '#3a2a40' }); selam(ctx, t, SELAM, s * 1.4, Math.min(1, s * 8));
  }, { gece: 1, ton: 0.12, gec: { tip: 'iceri', s: 1.1, p: [540, 1080], g: 0.9 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.7, '#ffe8b0') }),
  // "Selâm size olsun ey Ehl-i Beyt ve Allah'ın Resûlü."
  plan(44.9, 48.68, KM(560, 1060, 1.24, 960, { zoom: -0.13, dy: -70 }), (ctx, t) => {
    medine(ctx, t, 0.0); const X = 625, Y = 1300; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, X, Y, 520, '#ffe3a4', 0.65); hale(ctx, X, Y + 20, 200, '#fff3cc', 0.75); ctx.filter = 'blur(9px)'; for (let i = 0; i < 4; i++) { const v = ((t - 44.6) / 3.4 + 2 + i / 4) % 1; ctx.strokeStyle = `rgba(255,232,170,${0.30 * Math.sin(v * Math.PI)})`; ctx.lineWidth = 34 * (1 - v) + 12; ctx.beginPath(); ctx.ellipse(X, Y, 60 + 760 * v, (60 + 760 * v) * 0.72, 0, Math.PI, 0); ctx.stroke(); } for (let i = 0; i < 9; i++) { const q = Math.PI * (1.06 + i * 0.11) + 0.02 * Math.sin(t + i), gr = ctx.createRadialGradient(X, Y, 40, X, Y, 1000); gr.addColorStop(0, 'rgba(255,240,196,0.32)'); gr.addColorStop(1, 'rgba(255,240,196,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + Math.cos(q - 0.05) * 1000, Y + Math.sin(q - 0.05) * 1000); ctx.lineTo(X + Math.cos(q + 0.05) * 1000, Y + Math.sin(q + 0.05) * 1000); ctx.fill(); } ctx.restore();
    for (const [x, y, s, f] of [[250, 820, 0.62, 0], [360, 760, 0.5, 2], [170, 740, 0.46, 4]]) guvercin(ctx, x + 46 * (t - 44.9), y - 12 * (t - 44.9), s, t, f, 1);
  }, { gece: 1, ton: 0.08, gec: { tip: 'daire', s: 1.5, p: [234, 960], r0: 130 }, on: (ctx, t) => havadaToz(ctx, t, 40, 0.8, '#ffe9b8') }),
  // "Babam dedi: Ve aleyke's-selâm yâ ahî yâ Azrail. Selâm sana da olsun kardeşim Azrail."
  plan(48.68, 55.3, (u, t) => kamYol(t, [[48.2, 380, 965, 1.3], [50.6, 420, 965, 1.24], [54.6, 520, 965, 1.02], [56, 520, 965, 1.02]]), (ctx, t) => {
    const s = aralik(t, 50.0, 55.0); hucre(ctx, t, { n: 0.85 + 0.35 * Math.sin(Math.PI * sinirla((t - 48.5) / 3.6, 0, 1)) + 0.12 * Math.sin(Math.PI * sinirla((t - 52.4) / 2.4, 0, 1)), kapi: 1, mel: 0.7 + 0.3 * gc(t, 53.2, 54.6) }); isikliNur(ctx, g => fatOn(g, 552, 1424, 74, t, { diz: true, basEgim: -4 + 8 * gc(t, 52.6, 53.8), basY: 0.07, elA: [-0.45, 2.3], elB: [0.45, 2.3], aA: 40, aB: -40 }), GCE); selam(ctx, t, SELAM.slice().reverse(), s * 1.4, Math.min(1, s * 8));
  }, { gece: 1, ton: 0.12, gec: { tip: 'isik', s: 1.2, p: [480, 960] }, on: (ctx, t) => havadaToz(ctx, t, 38, 0.8, '#ffe8b0') }),
  // "Ci'tenî zâiran em kâbıdan?"
  plan(55.3, 58.5, (u, t) => kamYol(t, [[54.8, 700, 990, 1.2], [59.0, 768, 1010, 1.62]]), (ctx, t) => {
    hucre(ctx, t, { n: 0.9, kapi: 1, mel: 0.9 + 0.1 * Math.sin(t * 1.5) }); bulanikFigur(ctx, g => { const w = 6 * Math.sin(t * 0.7); g.fillStyle = '#3d6e59'; g.beginPath(); g.moveTo(150, 200); g.lineTo(520, 200); g.quadraticCurveTo(470 + w, 900, 500 + w, 1800); g.lineTo(150, 1800); g.fill(); g.strokeStyle = 'rgba(20,44,34,0.6)'; g.lineWidth = 22; for (const x of [260, 340, 420, 470]) { g.beginPath(); g.moveTo(x, 200); g.quadraticCurveTo(x - 16 + w, 900, x + w, 1800); g.stroke(); } g.strokeStyle = '#e2c274'; g.lineWidth = 12; g.beginPath(); g.moveTo(506, 200); g.quadraticCurveTo(456 + w, 900, 486 + w, 1800); g.stroke(); }, 13, 0.1); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 360, 1000, 420, '#ffdf98', 0.5); ctx.restore();
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 1.0 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.7, '#eaf0ff') }),
  // "Gerçekten beni ziyarete mi geldin, görevli mi geldin?"
  plan(58.5, 62.16, KM(540, 960, 1.22, 960, { zoom: -0.12, dy: 30 }), (ctx, t) => { evDis(ctx, t, { ac: 0.95, pen: 0.95 }); esikNur(ctx, 540, 1386, 620, 0.9 + 0.1 * Math.sin(t * 1.8), t); for (const [x, y, s, f, d] of [[300, 556, 0.62, 0, 1], [360, 558, 0.56, 2, -1], [742, 556, 0.6, 4, -1]]) guvercin(ctx, x, y, s, t, f, d, 1); }, { gece: 1, ton: 0.1, gec: { tip: 'disari', s: 1.1, p: [540, 1060], g: 0.6 }, on: (ctx, t) => havadaToz(ctx, t, 30, 0.7, '#eaf0ff') }),
  // "Hazret-i Azrail aleyhisselâm dedi: Vallahi yâ Muhammed, Rabbim bana bu görevi vereli"
  plan(62.16, 67.88, KM(540, 960, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    const kay = 150 * (t - 61.6); dunyaGece(ctx, t, kay); const q = 0.5 + 0.5 * Math.sin((t - 62) * 0.9), x = 520 + 60 * Math.sin((t - 62) * 0.7), y = 900 - 70 * q, P = []; for (let i = 0; i < 9; i++) P.push([x - 780 + i * 98, y + 40 * Math.sin(i * 0.9 + t * 0.9) * (1 - i / 9) + 14]); kokuIzi(ctx, P, t, 0, 1, 0.55, 0.9); esikNur(ctx, x, y + 120, 250, 1, t, 0);
  }, { gece: 1, ton: 0.08, gec: { tip: 'goge', s: 1.7, o: 0.42 }, on: (ctx, t) => havadaToz(ctx, t, 22, 0.5, '#eaf0ff') }),
  // "hiç kimsenin ziyaretine gitmedim. Kime gittiysem, kime gittiysem ruhunu aldım götürdüm."
  plan(67.88, 73.9, (u, t) => { const L = [[67.2, UC[0] - 60], [69.2, UC[0] + 30], [70.4, UC[1] - 30], [71.5, UC[1] + 30], [72.6, UC[2] - 30], [74.6, UC[2] + 40]]; const k = kamYol(t, L.map(([a, x]) => [a, x, 1010, 1.0])); return k; }, (ctx, t) => {
    ucEv(ctx, t); const Z = 1384, T = [68.7, 71.0, 73.0]; UC.forEach((x, i) => { if (Math.abs(ctx.getTransform().e / ctx.getTransform().a + x - 540) > 1100) return; const v = gc(t, T[i], T[i] + 0.6), u = aralik(t, T[i], T[i] + 1.5);
      isikli(ctx, g => { const R = 58; if (i === 0) { ayakta(g, GN, x + 206, 1376, 52, t, 1.2, v, -1); ayakta(g, S4, x + 82, 1376, 54, t, 2.2, v, -1); yatan(g, giydir(S2, { renk: '#8a3b3a' }), x - 180, Z - 116, R, t, '#8f3a35', '#e2bd62'); } if (i === 1) { ayakta(g, AN, x + 170, 1376, 53, t, 0.7, v, -1); ayakta(g, KZ1, x + 40, 1376, 56, t, 2.0, v, -1); yatan(g, YA, x - 190, Z - 116, R, t, '#4f6f7a', '#e8d6a8'); } if (i === 2) { ayakta(g, N1, x + 150, 1376, 53, t, 0.7, v, -1); ayakta(g, TORUN, x + 30, 1376, 56, t, 2.0, v, -1); yatan(g, S3, x - 190, Z - 116, R, t, '#7a5a3a', '#e6c98a'); } }, { sol: true, a: 0.1, b: 0.16, golge: '#2a2450' });
      asmaKandil(ctx, x + [-60, -60, -10][i], [960, 1000, 1010][i], 0.85, 1 - 0.85 * v, t, [262, 170, 172][i]); ctx.save(); ctx.globalAlpha = 0.4 * v; ctx.fillStyle = '#1c1a3c'; ucIc(ctx, i); ctx.fill(); ctx.restore();
      if (u > 0 && u < 1) { const X = x - 130 + 60 * Math.sin(u * 4), Y = 1200 - 760 * yumusak(u); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, X, Y, 130, '#fff0c0', 0.8 * Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - 0.6 * u)); hale(ctx, X, Y, 46, '#ffffff', 0.95); for (let k = 1; k < 9; k++) hale(ctx, x - 130 + 60 * Math.sin((u - k * 0.02) * 4), 1200 - 760 * yumusak(Math.max(0, u - k * 0.02)), 34 - 3 * k, '#fff0c0', 0.5); ctx.restore(); } });
    const kx = kamYol(t, [[67.2, UC[0] - 200], [68.8, UC[0] - 20], [70.6, UC[1] - 90], [71.2, UC[1] - 20], [72.8, UC[2] - 60], [74.6, UC[2]]].map(([a, x]) => [a, x, 0, 1])).hx; esikNur(ctx, kx, 660 + 20 * Math.sin(t * 1.2), 260, 0.85, t, 0);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 1.1 }, on: (ctx, t) => havadaToz(ctx, t, 22, 0.5, '#eaf0ff') }),
  // "Ama size gelince Allah'ım dedi ki:"
  plan(73.9, 76.44, (u, t) => kamYol(t, [[73.4, 560, 640, 1.0], [76.8, 600, 1010, 1.16]]), (ctx, t) => {
    medine(ctx, t, 0.0); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 625, 1320, 420, '#ffe3a4', 0.6); hale(ctx, 625, 1330, 170, '#fff3cc', 0.65); ctx.restore(); esikNur(ctx, 625, 1424, 120, 0.8, t);
  }, { ust: (ctx, t) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(12px)'; for (let i = 0; i < 6; i++) { const w = 26 + 12 * Math.sin(i * 2.1), X = 625 + (i - 2.5) * 34, a = 0.18 + 0.05 * Math.sin(t * 0.8 + i), gr = ctx.createLinearGradient(0, -2200, 0, 1400); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.45, `rgba(255,240,200,${a})`); gr.addColorStop(1, 'rgba(255,240,200,0.03)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(X * 0.4 + 375 - w * 0.5, -2200); ctx.lineTo(X * 0.4 + 375 + w * 0.5, -2200); ctx.lineTo(X + w * 1.6 + (i - 2.5) * 20, 1410); ctx.lineTo(X - w * 1.6 + (i - 2.5) * 20, 1410); ctx.fill(); } ctx.restore(); }, gece: 1, ton: 0.08, gec: { tip: 'goge', s: 1.7, o: 0.45 }, on: (ctx, t) => { huzme(ctx, t, 0.25, 640); havadaToz(ctx, t, 34, 0.7, '#ffe9b8'); } }),
  // "Habibim izin verirse ruhunu al, izin vermezse geri dön."
  plan(76.44, 80.46, KM(540, 1000, 1.1, 960, { zoom: 0.05 }), (ctx, t) => {
    const g1 = gc(t, 77.1, 78.2), g2 = gc(t, 78.9, 80.0), h = 620 - 130 * g1 + 190 * g2, x = 540 - 250 * g2, y = 1384 - 14 * g1 + 100 * g2; evDis(ctx, t, { ac: 0.95, pen: 0.95 + 0.15 * g1 }); esikNur(ctx, x, y, h, 0.95 - 0.15 * g2, t);
  }, { gece: 1, ton: 0.1, gec: { tip: 'iceri', s: 1.1, p: [610, 1180], g: 0.8 }, on: (ctx, t) => havadaToz(ctx, t, 30, 0.7, '#eaf0ff') }),
  // "Emir ferman senindir yâ Resûlallah. Seni bekliyorum."
  plan(80.46, 84.04, (u, t) => kamYol(t, [[80.0, 560, 975, 1.06], [82.4, 500, 975, 1.1], [84.6, 330, 985, 1.4]]), (ctx, t) => {
    const e = gc(t, 80.9, 82.0); hucre(ctx, t, { n: 1.08 + 0.1 * Math.sin(t * 1.2), kapi: 1, mel: 0.95, melH: 1 - 0.34 * e, melY: 0 }); isikliNur(ctx, g => fatOn(g, 540, 1424, 74, t, { diz: true, don: -0.3, basEgim: -9 - 2 * Math.sin(t * 1.1), basY: 0.1, elA: [-0.3, 1.75], elB: [0.3, 1.85], aA: 40, aB: -46 }), GCE); const v = aralik(t, 82.3, 83.7); if (v > 0 && v < 1) damlaCiz(ctx, 520, 1216 + 190 * v * v, 9 * Math.min(1, v * 6), { hale: 0.9 });
  }, { gece: 1, ton: 0.12, gec: { tip: 'iceri', s: 1.0, p: [540, 1060], g: 0.7 }, on: (ctx, t) => havadaToz(ctx, t, 40, 0.8, '#ffe8b0') }),
  // "Ey benim kardeşim, ölüm meleği gelmiş, ondan destur istiyor."
  plan(84.04, 88.36, KM(540, 960, 1.04, 960, { zoom: 0.07, dy: 16 }), (ctx, t) => {
    mescidBulanik(ctx, t, 7, 540, 1.3, 0); ctx.fillStyle = 'rgba(30,26,60,0.26)'; ctx.fillRect(-400, -300, 1900, 2500); asmaKandil(ctx, 540, 470, 1.1, 1, t);
    isikli(ctx, g => { const D = [[GE, 330, 640, 98, 2.6, 0.5, 0.2], [S3, 752, 630, 100, 1.1, -0.5, 0.2]]; for (const [K, x, y, R, f, d, b] of D) { const p = bust(x, y, R, t, f); yuz(p, 'acik', [d * 1.4, b], 0.85, 0, -0.1); p.don = d * 0.6; p.basEgim = 3 * Math.sin(t * 0.7 + f); el(p, [-0.35, 1.9], [0.35, 1.9], 46, -46); nefes(p, t); insanCiz(g, K, p, t); }
      const a = bust(210, 900, 132, t, 0.4), b = bust(866, 910, 134, t, 1.9), c = bust(540, 850, 142, t, 3.1), k = gc(t, 85.9, 87.0); yuz(a, 'acik', [0.7, 0.3 - 0.3 * k], 0.9, 0, -0.15); a.don = 0.35; a.basEgim = 7 - 5 * k; el(a, [-0.3, 1.75], [0.4, 1.9], 40, -50); nefes(a, t); insanCiz(g, S1, a, t); yuz(b, 'acik', [-0.7, 0.3 - 0.3 * k], 0.9, 0, -0.15); b.don = -0.35; b.basEgim = -7 + 5 * k; el(b, [-0.4, 1.9], [0.3, 1.75], 50, -40); nefes(b, t); insanCiz(g, S4, b, t); yuz(c, t > 86.7 && t < 87.6 ? 'kapali' : 'acik', [0, 0.5 - 0.6 * k], 1.0, 0, -0.1); c.basEgim = 2 * Math.sin(t * 0.8); el(c, [-0.26, 1.35], [0.3, 1.5], 38, -50); nefes(c, t); insanCiz(g, S2, c, t); gozYasi(g, S2, c, 1, (t - 85.2) / 1.6, 1); gozYasi(g, S1, a, 1, (t - 86.4) / 1.6, 1); gozYasi(g, S4, b, -1, (t - 87.0) / 1.6, 1); }, { sol: true, a: 0.18, b: 0.22, golge: '#2a2450' });
  }, { gece: 1, ton: 0.18, gec: { tip: 'sis', s: 1.1 }, on: (ctx, t) => { huzme(ctx, t, 0.35, 540); havadaToz(ctx, t, 34, 0.8, '#ffe2a0'); } }),
  // "Biz böyle bir peygamberin ümmetiyiz."
  plan(88.36, 90.92, KM(560, 960, 1.04, 960, { zoom: 0.08, dy: -40 }), (ctx, t) => {
    safak(ctx, t); siraKoy(ctx, 'a', 26, 17, 5, 1196, 0, 4 * (t - 88)); siraKoy(ctx, 'b', 17, 29, 9, 1262, 0, -4 * (t - 88)); siraKoy(ctx, 'c', 11, 46, 14, 1356, 300); const y = -5 * (t - 88.4); isikli(ctx, g => { const w = [[BB, 420, 1, 0], [AN, 640, 1, 2], [OGL, 532, 1, 1]]; for (const [K, x, , f] of w) { golge(g, x, 1470 + y, 130, 0.35); arkaKisi(g, K, { x, zemin: 1466 + y, R: 72, faz: t * 5 + f, har: 0.45, basEgim: 2 * Math.sin(t + f), elA: K === OGL ? [-1.5, 1.5] : K === AN ? [-1.3, 2.7] : undefined, elB: K === BB ? [1.3, 2.75] : K === OGL ? [1.55, 1.5] : undefined }, t); } }, { sol: false, a: 0.18, b: 0.1, isik: '#fff0c4' });
    for (const [x, y, s, f] of [[330, 620, 0.6, 0], [420, 560, 0.5, 2], [240, 540, 0.46, 4]]) guvercin(ctx, x + 60 * (t - 88.4), y - 16 * (t - 88.4), s, t, f, 1);
  }, { ton: 0.2, gec: { tip: 'daire', s: 1.5, p: [540, 470], r0: 110 }, on: (ctx, t) => { huzme(ctx, t, 0.6, 680); havadaToz(ctx, t, 30, 0.7); } }),
  // "Elbette onu gözümüzle de görmek isteriz."
  plan(90.92, 94.16, KM(540, 960, 1.0, 960, { zoom: 0.07 }), (ctx, t) => {
    bulanikSahne(ctx, 'safak_yakin', g => safakSabit(g), 11, 600, 800, 1.35, t, '#fff0c0', 14); const k = gc(t, 91.6, 92.6), m = gc(t, 93.0, 93.6);
    isikli(ctx, g => { const a = bust(796, 700, 128, t, 1.7); yuz(a, 'acik', [-0.4, -0.7], 0.8, 0, 0.4); a.basEgim = -5; a.don = -0.25; el(a, [-0.4, 1.8], [0.4, 1.8], 50, -50); nefes(a, t); insanCiz(g, Object.assign({}, KN1, { islak: 0.9 * k }), a, t); const p = bust(318, 700, 142, t, 0.4); yuz(p, m > 0.5 ? 'kapali' : 'acik', [0.4, -0.7], 0.85, 0, 0.45); p.basEgim = 5; p.don = 0.25; el(p, [-0.7, 1.5], [0.75, 1.5], -14, 14); nefes(p, t); insanCiz(g, Object.assign({}, YA, { islak: 0.9 * k }), p, t); gozYasi(g, YA, p, 1, (t - 92.3) / 1.5, 1);
      const c = bust(560, 1090, 168, t, 1.2, 0.64); yuz(c, 'genis', [0, -0.8], 0.8, 0, 0.7); c.basEgim = 2 * Math.sin(t); el(c, [-0.85, 1.25], [0.85, 1.25], -14, 14); nefes(c, t); insanCiz(g, Object.assign({}, OGL, { islak: 0.6 * k }), c, t); }, { sol: false, a: 0.22, b: 0.12, isik: '#fff0c4' });
  }, { ton: 0.2, gec: { tip: 'iceri', s: 1.1, p: [540, 1150], g: 0.8 }, on: (ctx, t) => { huzme(ctx, t, 0.9, 760); havadaToz(ctx, t, 40, 0.9); } }),
  // "Allah âhirette göstersin."
  plan(94.16, 96, KM(540, 980, 1.02, 960, { zoom: 0.08, dy: -50 }), (ctx, t) => {
    ctx.save(); ctx.translate(0, -172); havzArka(ctx, t); havzSu(ctx, t); ctx.restore(); ctx.fillStyle = gradD(ctx, 1560, 1900, [[0, 'rgba(120,150,78,0)'], [0.6, '#78964e'], [1, '#6a8745']]); ctx.fillRect(-320, 1560, 1720, 700); { const r = rastgele(5); for (let i = 0; i < 210; i++) { const x = -60 + r() * 1200, y = 1590 + r() * 330; ctx.strokeStyle = ['#8fae5c', '#5f7d3c', '#a5bd6e'][i % 3]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 12, y - 16 - r() * 18); ctx.stroke(); if (i % 3 === 0) { ctx.fillStyle = ['#fff6ea', '#f3b9b0', '#f3d68a'][(i / 3) % 3]; ctx.beginPath(); ctx.arc(x + 20, y - 8, 4 + r() * 3, 0, 7); ctx.fill(); } } } ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 800, 760, '#fff4cc', 0.55); ctx.restore(); isikli(ctx, g => { for (const [K, x, f] of [[YA, 296, 0], [BB, 452, 1], [OGL, 548, 2], [AN, 646, 3], [KN1, 796, 4]]) { golge(g, x, 1428, 120, 0.3); arkaKisi(g, K, { x, zemin: 1424 - 8 * (t - 94), R: 70, faz: t * 4.6 + f, har: 0.4, basEgim: 1.5 * Math.sin(t + f), elA: K === OGL ? [-1.5, 1.5] : K === AN ? [-1.3, 2.7] : undefined, elB: K === BB ? [1.3, 2.75] : K === OGL ? [1.55, 1.5] : undefined }, t); } }, { sol: false, a: 0.2, b: 0.12, isik: '#fff6d8', golge: '#fff0c8' });
  }, { ton: 0.12, gec: { tip: 'isik', s: 1.4, p: [540, 760] }, on: (ctx, t) => { tacYaprakDus(ctx, t, 22, { boy: 13 }); huzme(ctx, t, 0.7, 540); havadaToz(ctx, t, 40, 0.9, '#fff8de'); } }),
];


// MERHAMET — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- TARİHÎ TON: eskitilmiş sepya dünya; su, gözyaşı ve yavrular renklidir
let KAGIT = null;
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
  if (t < 1.7) kagitta(ctx, kar(0.6, 1.02, yumusak(aralik(t, 0, 1.7))));
  if (t > 95.35) kagitta(ctx, kar(1.02, 0.5, yumusak(aralik(t, 95.35, 96.8))));
  if (t < 2.75) baslik(ctx, t);
}
function baslik(ctx, t) {
  const a = 1 - yumusak(aralik(t, 1.9, 2.6)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 330 - 14 * yumusak(aralik(t, 0, 2.6))); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `800 158px ${YAZI_TIPI}`;
  ctx.strokeStyle = 'rgba(250,234,196,0.85)'; ctx.lineWidth = 16; ctx.strokeText('Merhamet', 0, 0); ctx.fillStyle = '#55301c'; ctx.fillText('Merhamet', 0, 0);
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 44, 118); ctx.lineTo(s * 260, 118); ctx.stroke(); ctx.beginPath(); ctx.arc(s * 276, 118, 7, 0, 7); ctx.fillStyle = '#7a4a2a'; ctx.fill(); } damlaCiz(ctx, 0, 120, 17); ctx.restore();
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
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const plan = (a, b, kam, ciz, o = {}) => Object.assign({ a, b, kam, ciz }, o);
const gc = (t, a, b) => yumusak(aralik(t, a, b));
// ağız: yalnız o kişinin kendi sözlerinde (anlatıda ve "diyor"da kapalı)
const SAH_S = [[23.66, 24.74], [24.88, 26.4]], SU_S = [[53.3, 53.95]], BABA_S = [[64.08, 65.02], [66.12, 66.62]], YAVRU_S = [[68.02, 71.18], [72.02, 73.82]];
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0.3 }, sesAgiz(t, 1.05)) : Object.assign({}, kapali);
function dur(x, zemin, R, t, faz, c = 1) { const p = kisi(x, zemin, R, t, faz, c); p.y = zemin - 5.86 * R * c; p.agiz = { acik: 0, gulum: 0.4 }; p.elTipA = p.elTipB = 'yumruk'; p.elA = [-1.05, 2.9]; p.elB = [1.05, 2.9]; return p; }
// yakın plan: başın ortası (x, y)
const bust = (x, y, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = y + R + 0.3 * R * c; return p; };
const cokmus = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.3 * R * c; p.bacak = { diz: true }; return p; };
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const adim = (p, t, hiz, faz = 0) => { const s = Math.sin(t * 6.283 * hiz + faz); p.bacak = { A: [-0.45, 5.55 - 0.26 * Math.max(0, s)], B: [0.45, 5.55 - 0.26 * Math.max(0, -s)] }; p.egim = (p.egim || 0) + 1.6 * s; p.y -= 0.06 * p.R * Math.abs(s); };
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const BA = KARAKTER.baba, AN = KARAKTER.anne, OG = KARAKTER.ogul, ON = KARAKTER.ogulNur, K1 = KARAKTER.kiz1, O2 = KARAKTER.oglan2, K3 = KARAKTER.kiz3, S1 = KARAKTER.sahabi1, S2 = KARAKTER.sahabi2, S3 = KARAKTER.sahabi3, S4 = KARAKTER.sahabi4, YA = KARAKTER.kulYasli, KA = KARAKTER.kulKadin, AD = KARAKTER.kulAdam;
const CG = OG.cocuk, CN = ON.cocuk;
const sade = K => Object.assign({}, K, { ust: AD.ust, entari: true, salvar: false, alt: AD.alt, corap: AD.corap, ayakkabi: AD.ayakkabi });
const BN = sade(BA), AK = Object.assign({}, AN, { ust: Object.assign({}, KA.ust), alt: KA.alt });      // ahirette sade örtüler içinde anne ve baba
const ABLA = Object.assign({}, K1, { orgu: true, cocuk: 0.72, deri: OG.deri, deriKoyu: OG.deriKoyu, burun: OG.burun, yanak: OG.yanak, iris: OG.iris, sac: { tip: 'atkuyrugu', renk: '#5a3a22', isik: '#80563a', koyu: '#452a18' }, ust: { tip: 'kaftan', renk: '#c58a56', isik: '#d9a572', ic: '#f5e8cc', cizgi: '#d9a98c', kusak: '#7f8a4a', kusakKoyu: '#646e38', sirma: '#e2be72' }, alt: '#c58a56', corap: '#efe0c0', ayakkabi: '#7a4c30' });
const komsu = (K, renk, isik, kus) => Object.assign({}, K, { ust: Object.assign({}, K.ust, { tip: 'kaftan', renk, isik, ic: '#eadcbc', kusak: kus || '#6d5236', kusakKoyu: '#543f2a', sirma: '#b89a62' }), entari: true, salvar: false, alt: renk });
const KO = [komsu(S4, '#6b6f64', '#80857a'), komsu(AN, '#7d6a72', '#958088'), komsu(BA, '#5f584c', '#777062'), komsu(S2, '#7a6248', '#927a5e')];
KO[2].sac = Object.assign({}, BA.sac, { takke: '#8c4b3e', golge: '#6d372d' });
const KULMIN = Object.assign({}, S1, { ust: Object.assign({}, S1.ust, { renk: '#2f8b88', isik: '#4aa8a4', ic: '#f6ead0', cizgi: '#cfae70', kusak: '#c9973f', kusakKoyu: '#a1752c', sirma: '#e6c46c' }), alt: '#2f8b88' });
const KULISY = Object.assign({}, S1, { ust: Object.assign({}, S1.ust, { renk: '#6d4452', isik: '#875a69', ic: '#d9c9b0', cizgi: '#a98a72', kusak: '#3f3440', kusakKoyu: '#2e2530', sirma: '#a58c56' }), alt: '#6d4452' });
const geceBulanik = (ctx, t, px, hx, hy, z) => bulanikSahne(ctx, `gece_${px}_${hx}`, g => { geceOda(g, 0); }, px, hx, hy, z, t, '#ffcf8a', 8);
const odaBulanik = (ctx, t, px, hx, hy, z) => bulanikSahne(ctx, `oda_${px}_${hx}`, g => { g.save(); medineOda(g, 0); g.restore(); }, px, hx, hy, z, t, '#ffe2a0', 10);
const camiBulanik = (ctx, t, px, hx, hy, z) => bulanikSahne(ctx, `cami_${px}_${hx}`, g => { g.save(); camiAvlu(g, 0); g.restore(); }, px, hx, hy, z, t, '#fff0be', 12);
// arkadan görünen kalabalık (durağan sıralar önbellekte)
function arkaSira(ad, n, R, tohum, bos) { const h = R * 10.6; return onbellek('sira_' + ad, 1700, h, g => { const r = rastgele(tohum), T = [KA, AD, sade(S1), sade(S3), sade(S4), AK, sade(S2)]; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * 1700 + (r() - 0.5) * R * 0.7; if (bos && Math.abs(x - 850) < bos) continue; arkaKisi(g, T[Math.floor(r() * T.length)], { x, zemin: h - R * 0.5 + (r() - 0.5) * R * 0.3, R: R * (0.94 + r() * 0.12), har: 0, basEgim: (r() - 0.5) * 8, bagli: r() < 0.5 }, 0); } }); }
const siraCiz = (ctx, ad, n, R, tohum, zemin, bos, kay = 0) => ctx.drawImage(arkaSira(ad, n, R, tohum, bos), -310 + kay, zemin - R * 10.1);
// babanın kucağında beyaz örtülü yavru (gövde biriminde)
const kucak = (o = {}) => (g, B) => kundakCiz(g, (o.x === undefined ? -0.62 : o.x) * B, (o.y === undefined ? 1.45 : o.y) * B, (o.s || 0.56) * B, o.aci === undefined ? 0.2 : o.aci, { boy: 3.5, takke: o.takke });
const kolBoya = (g, n, w, r, lw) => { g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = w + lw * 2; g.beginPath(); g.moveTo(...n[0]); g.quadraticCurveTo(...n[1], ...n[2]); g.stroke(); g.strokeStyle = r; g.lineWidth = w; g.stroke(); };
let HAT = null, HATC = null;                 // hatıra penceresi (kokunun götürdüğü an)
function opus(ctx, t, bebekY) {              // babanın yavrusunu öpüp kokladığı an (çekim 7 ve hatıra)
  const op = gc(t, 9.7, 10.25) * (1 - 0.55 * gc(t, 10.75, 11.1)), p = bust(600, 640 + 26 * op, 205, t * 0, 0.6); p.egim = -5; p.basEgim = -13 - 7 * op; p.basX = -0.1 - 0.12 * op; p.don = -0.7; p.goz = { tip: 'kapali' }; p.kas = { yuk: 0.35, kiz: 0 }; p.agiz = { acik: 0.06 * op, sekil: 'O', gulum: 0.5 }; p.kirp = false; p.basY = 0.05 + 0.012 * Math.sin(t * 1.7); p.elA = [-1.28, 1.86]; p.elB = [0.5, 2.3]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(62); p.elAciB = derece(-70);
  kucakla(ctx, BA, p, t, (g, B) => kundakCiz(g, -1.12 * B, (0.98 + bebekY) * B, 0.62 * B, 0.34, { boy: 3.5 }), { el: [[-1.28, 1.86, -1, 62], [0.5, 2.3, 1, -70]] }); return p;
}

const OG2 = Object.assign({}, O2, { cocuk: 0.6, deri: '#f0c49e', sac: { tip: 'kisa', renk: '#4a2e1c', isik: '#70492f' }, ust: Object.assign({}, O2.ust, { kusak: '#c98a5a', kusakKoyu: '#a56c40' }) });
// havzın kenarına dizili kadehler (arka: 0, ön: 1)
function havzKadeh(ctx, t, on) { for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + 0.12, s = Math.sin(a); if ((s > 0) !== !!on) continue; const x = 540 + Math.cos(a) * 622, y = 1286 + s * 208, k = 0.42 + 0.34 * (s + 1) / 2; kadeh(ctx, x, y - 20 * k, k); if ((i * 7) % 5 === 0) parilti(ctx, x - 8, y - 46 * k, 13 * k, 0.9 * Math.max(0, Math.sin(t * 1.7 + i * 2.1)), '#ffffff'); } }
// berrak suya yakından bakış
function havzYakin(ctx, t) {
  ctx.drawImage(onbellek('havz_yakin', 1400, 2200, g => { g.translate(160, 140); g.fillStyle = gradD(g, -140, 2060, [[0, '#fdf4d4'], [0.24, '#e2f3dc'], [0.4, '#9be4df'], [0.62, '#41bfc4'], [1, '#1c8896']]); g.fillRect(-160, -140, 1400, 2200); const r = rastgele(15); g.filter = 'blur(26px)'; for (let i = 0; i < 26; i++) { g.fillStyle = ['rgba(180,205,130,0.6)', 'rgba(250,206,200,0.7)', 'rgba(255,248,226,0.8)'][i % 3]; g.beginPath(); g.arc(-160 + r() * 1400, 60 + r() * 330, 40 + r() * 80, 0, 7); g.fill(); } g.filter = 'blur(12px)'; g.fillStyle = '#efe3c6'; g.fillRect(-160, 560, 1400, 46); g.fillStyle = 'rgba(214,176,92,0.9)'; g.fillRect(-160, 590, 1400, 10); g.filter = 'none'; }), -160, -140);
  const r = rastgele(61); ctx.lineCap = 'round'; for (let i = 0; i < 120; i++) { const v = r(), y = 640 + v * 1300, x = -100 + r() * 1280 + 20 * Math.sin(t * 0.7 + i), a = 0.62 * Math.max(0, Math.sin(t * (0.7 + r()) + r() * 6.28)), L = (18 + r() * 60) * (0.5 + 1.2 * v); ctx.strokeStyle = `rgba(240,255,252,${a})`; ctx.lineWidth = 2 + 5 * v; ctx.beginPath(); ctx.moveTo(x - L, y); ctx.quadraticCurveTo(x, y - 9, x + L, y); ctx.stroke(); }
}

// ---------------------------------------------------------------- ÇEKİMLER
const CEKIMLER = [
  // 1 — "İki yaşında bir oğlum vefat etti." → hatıra: baharda avlu, babasına koşan oğul
  plan(0, 1.9, KM(560, 1130, 1.1, 960, { zoom: 0.1, dx: -20 }), (ctx, t) => {
    avlu(ctx, t, { bahar: 1 }); const z = 1462, x = 236 + 118 * t, f = t * Math.PI * 2 * 1.5; golge(ctx, x, z + 6, 74); golge(ctx, 704, z + 4, 150);
    isikli(ctx, g => { const p = cokmus(704, z, 70, t, 0.4); p.egim = -4; p.basEgim = -6; p.don = -0.7; p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.9 }; p.elA = [-1.9, 0.9]; p.elB = [1.45, 1.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-70); p.elAciB = derece(60); insanCiz(g, BA, p, t); yanKisi(g, OG, { x, zemin: z, R: 58, faz: f, kos: 0.5, gul: true, mutlu: true, elOn: [1.5, 0.7 + 0.1 * Math.sin(f * 2)], elArka: [1.4, 0.5 - 0.1 * Math.sin(f * 2)] }, t); }, { sol: false });
  }, { ton: 0.3, on(ctx, t) { huzme(ctx, t, 0.9, 1080); tacYaprakDus(ctx, t, 26); } }),
  // 2 — "Mesela benim de ikinci çocuğumdu" → anne, baba, abla ve kucakta küçük oğul
  plan(1.9, 4.85, KM(540, 800, 1.1, 850, { zoom: 0.07 }), (ctx, t) => {
    avluBulanik(ctx, t, 8, 640, 1040, 1.45, 1); const a = bust(822, 700, 136, t, 1.9); a.don = -0.55; a.egim = -3; a.basEgim = -6 + Math.sin(t * 0.9); a.goz = { tip: 'acik', bak: [-0.75, 0.25] }; a.kas = { yuk: 0.6, kiz: 0 }; a.agiz = { acik: 0, gulum: 0.85 }; a.elA = [-0.55, 1.6]; a.elB = [0.5, 1.75]; a.elTipA = a.elTipB = 'acik'; a.elAciA = derece(-34); a.elAciB = derece(-60); nefes(a, t);
    const b = bust(560, 610, 146, t, 0.4), B = 146; b.don = -0.4; b.goz = t > 3.3 ? { tip: 'mutlu' } : { tip: 'acik', bak: [-0.6, 0.3] }; b.kas = { yuk: 0.5, kiz: 0 }; b.basEgim = -5 + 1.5 * Math.sin(t); b.agiz = { acik: 0, gulum: 0.9 }; b.elA = [-1.2, 2.3]; b.elB = [-0.35, 2.5]; b.elTipA = b.elTipB = 'acik'; b.elAciB = derece(-76); nefes(b, t);
    const ogul = g => { const o = dur(-1.2 * B, 0, 0.82 * B, t, 0.9, CG); o.y = 1.12 * B; o.egim = 6; o.don = 0.35; o.basEgim = 5 * Math.sin(t * 2.1); o.goz = t > 2.9 && t < 4.1 ? { tip: 'mutlu' } : { tip: 'acik', bak: [0.3, -0.1] }; o.kas = { yuk: 0.6, kiz: 0 }; o.agiz = { acik: 0.22, sekil: 'A', gulum: 0.95 }; const w = Math.sin(t * 5); o.elA = [-1.85, 0.1 + 0.25 * w]; o.elB = [1.2, 1.5]; o.elTipA = o.elTipB = 'acik'; o.elAciA = derece(-26 + 16 * w); o.elAciB = derece(60); insanCiz(g, OG, o, t); };
    const c = bust(196, 1130, 128, t, 2.6, ABLA.cocuk); c.don = 0.6; c.basEgim = 6; c.goz = { tip: 'acik', bak: [0.7, -0.75] }; c.kas = { yuk: 0.7, kiz: 0 }; c.agiz = { acik: 0, gulum: 0.9 }; c.elB = [0.5, 1.7]; c.elA = [-0.5, 1.7]; c.elTipA = c.elTipB = 'acik'; c.elAciA = derece(52); c.elAciB = derece(-52); nefes(c, t);
    isikli(ctx, g => { insanCiz(g, AN, a, t); kucakla(g, BA, b, t, ogul, { kolB: 1, el: [[-1.62, 2.35, -1, 58]] }); insanCiz(g, ABLA, c, t); }, { sol: false });
  }, { ton: 0.26, gec: { tip: 'iceri', s: 0.9, p: [560, 1150], g: 0.7 }, on(ctx, t) { onCicek(ctx, t, 'avlu'); huzme(ctx, t, 0.8, 1080); tacYaprakDus(ctx, t, 24); } }),
  // 3 — "iki yaşındaydı" → oğlun gülen yüzü, uzattığı çiçek
  plan(4.85, 6.0, KM(540, 860, 1.12, 860, { zoom: 0.07 }), (ctx, t) => {
    avluBulanik(ctx, t, 15, 700, 980, 1.9, 1); const p = bust(540, 800, 235, t, 0.9, CG); p.basEgim = 5 * Math.sin(t * 2); p.goz = t > 5.45 ? { tip: 'mutlu' } : { tip: 'acik', bak: [0, 0] }; p.kas = { yuk: 0.75, kiz: 0 }; p.agiz = { acik: 0.2, sekil: 'A', gulum: 0.95 }; p.elB = [1.2, 0.85]; p.elA = [-0.8, 1.9]; p.elAciB = 0.1; p.esyaB = (g, el, R) => cicekDali(g, el[0], el[1], R / 78, 0.12); nefes(p, t); isikli(ctx, g => insanCiz(g, OG, p, t), { sol: false });
  }, { ton: 0.14, gec: { tip: 'sis', s: 0.6 }, on(ctx, t) { huzme(ctx, t, 0.8, 1080); tacYaprakDus(ctx, t, 34, { boy: 14 }); } }),
  // 4 — "Tabii herkes kaçar" → solan avlu, uzaklaşan komşular; sedirde beyaz örtülü yavru
  plan(6.0, 7.4, KM(560, 1130, 1.16, 930, { zoom: 0.07 }), (ctx, t) => {
    avlu(ctx, t); const g0 = t - 5.7, z = 1452; kundakCiz(ctx, 488, 1184, 25, 0, { boy: 6 });
    for (const [x0, v, y, R, k, i] of [[770, 88, 1362, 47, 1, 0], [352, -84, 1396, 51, -1, 1], [866, 96, 1500, 62, 1, 3], [250, -92, 1530, 64, -1, 2]]) { const x = x0 + v * g0; golge(ctx, x, y + 6, 100); isikli(ctx, g => yanKisi(g, KO[i], { x, zemin: y, R, yon: k, faz: g0 * 6.283 * 0.95 + i, har: 0.7, basEgim: 8, bak: [0.5, 0.7] }, t), { sol: true, a: 0.12 }); }
    golge(ctx, 640, z + 6, 120); isikli(ctx, g => arkaKisi(g, BA, { x: 640, zemin: z, R: 58, har: 0, basEgim: -9 + 2 * Math.sin(t) }, t), { sol: true, a: 0.12 });
  }, { ton: 0.72, gec: { tip: 'yaprak', s: 1.1, o: 0.4 }, on(ctx, t) { havadaToz(ctx, t, 26, 0.4); } }),
  // 5 — "ama ben aldım, koydum" → baba yavrusunu kucağına alır
  plan(7.4, 8.55, KM(540, 880, 1.42, 860, { zoom: 0.07 }), (ctx, t) => {
    avluBulanik(ctx, t, 11, 600, 1100, 1.6); const v = gc(t, 7.1, 8.1), p = bust(560, 640 + 18 * v, 150, t, 0.4); p.egim = -2; p.don = -0.45; p.basEgim = -9 - 4 * v; p.goz = { tip: 'acik', bak: [-0.5, 0.95] }; p.kas = { yuk: 1.05, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.05 }; p.elA = [-1.2, 2.45 - 0.25 * v]; p.elB = [0.6, 2.35 - 0.25 * v]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(66); p.elAciB = derece(-72); p.onKol = kucak({ x: -0.85, y: 1.75 - 0.3 * v, s: 0.52, aci: 0.16 }); nefes(p, t);
    BA.islak = 0.7; isikli(ctx, g => insanCiz(g, BA, p, t), { sol: true }); BA.islak = 0;
  }, { ton: 0.6, gec: { tip: 'sis', s: 0.6 }, on(ctx, t) { havadaToz(ctx, t, 24, 0.5); } }),
  // 6 — "güzelce yıkadım" → ibrikten avuca süzülen su: sepya dünyanın ilk canlı rengi
  plan(8.55, 9.5, KM(540, 900, 1.0, 930, { zoom: 0.06 }), function (ctx, t) {
    avluBulanik(ctx, t, 18, 560, 1200, 2.0); const s = Math.sin(t * 1.6), uc = ibrikCiz(document.createElement('canvas').getContext('2d'), 760, 470, 1.55, -0.62 + 0.03 * s); this.uc = uc;
    isikli(ctx, g => { const lw = LW * 1.9; g.lineJoin = 'round'; g.fillStyle = '#b8733f'; g.strokeStyle = KONTUR; g.lineWidth = 9; g.beginPath(); g.moveTo(110, 1290); g.quadraticCurveTo(180, 1560, 540, 1580); g.quadraticCurveTo(900, 1560, 970, 1290); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d9975e'; g.beginPath(); g.ellipse(540, 1290, 432, 104, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#8a5530'; g.beginPath(); g.ellipse(540, 1294, 398, 86, 0, 0, 7); g.fill();
      kolBoya(g, [[1240, 170], [1120, 330], [985, 420]], 210, BA.ust.renk, lw); kolBoya(g, [[1040, 392], [1000, 416], [960, 440]], 112, BA.deri, lw); ibrikCiz(g, 760, 470, 1.55, -0.62 + 0.03 * s); elCiz(g, BA, 420, [905, 480], 1, 'yumruk', t, derece(-60)); }, { sol: true, a: 0.2, b: 0.2 });
  }, { ton: 0.55, gec: { tip: 'sis', s: 0.5 }, ust(ctx, t) {
    const [x, y] = this.uc; ctx.save(); ctx.beginPath(); ctx.ellipse(540, 1294, 394, 83, 0, 0, 7); ctx.clip(); ctx.fillStyle = '#45bfc4'; ctx.fillRect(100, 1180, 900, 230); ctx.restore(); for (const k of [0, 0.5]) halkalar(ctx, 470, 1300, 330, (t * 0.9 + k) % 1, 0.21, '#e4fffc');
    suAkisi(ctx, x, y + 6, 452, 1040, 46, t); isikli(ctx, g => { const lw = LW * 1.9; kolBoya(g, [[-120, 1420], [120, 1330], [290, 1160]], 190, BA.ust.renk, lw); kolBoya(g, [[210, 1236], [280, 1180], [350, 1122]], 108, BA.deri, lw); elCiz(g, BA, 430, [430, 1062], -1, 'acik', t, derece(72)); }, { sol: true, a: 0.16, b: 0.16 });
    ctx.save(); ctx.globalAlpha = 0.85; for (let i = 0; i < 3; i++) suAkisi(ctx, 380 + i * 78, 1100, 372 + i * 86, 1296, 20 - i * 3, t + i * 0.7, 0.9); ctx.restore();
  }, on(ctx, t) { havadaToz(ctx, t, 20, 0.6); } }),
  // 7 — "seve seve öptüm, kokladım" → alnından öper, kokusunu içine çeker (kokunun altın izi burada doğar)
  plan(9.5, 11.95, KM(500, 850, 1.04, 880, { zoom: 0.08 }), function (ctx, t) {
    avluBulanik(ctx, t, 16, 700, 1080, 1.8); BA.islak = 0.8; isikli(ctx, g => { this.p = opus(g, t, 0); }, { sol: true }); BA.islak = 0;
  }, { ton: 0.45, gec: { tip: 'sis', s: 0.7 }, ust(ctx, t) { gozYasi(ctx, BA, this.p, -1, aralik(t, 10.2, 11.4) * 1.3, 1); const a = gc(t, 10.75, 11.2); kokuIzi(ctx, [[180, 1160], [300, 960], [250, 820], [420, 700], [560, 560], [760, 470], [980, 330], [1200, 160]], t, 0, 0.15 + 0.85 * a, a, 0.9); }, on(ctx, t) { huzme(ctx, t, 0.7, 60); havadaToz(ctx, t, 30, 0.7); } }),
  // 8 — "kefenledim, götürdüm namazını kıldım" → beyaz örtünün ardından cami avlusu, saf tutan cemaat
  plan(11.95, 13.8, KM(540, 1130, 1.04, 930, { zoom: 0.07, dy: 20 }), (ctx, t) => {
    camiAvlu(ctx, t); golge(ctx, 540, 1256, 300); isikli(ctx, g => musalla(g, 540, 1252, 1.75), { sol: true }); golge(ctx, 540, 1452, 110); isikli(ctx, g => arkaKisi(g, BA, { x: 540, zemin: 1446, R: 42, har: 0, bagli: 1, basEgim: 3 }, t), { sol: true });
    const T = [KO[0], S3, KO[3], KO[2], S4, KO[0], S1], c = onbellek('cemaat', 1700, 1000, g => { g.translate(310, -1100); T.forEach((K, i) => arkaKisi(g, K, { x: 540 + (i - 3) * 176 + (i === 3 ? 0 : (i > 3 ? 1 : -1) * -10), zemin: 1720, R: 56, har: 0, bagli: 1, basEgim: (i % 3 - 1) * 2.4 }, 0)); [S2, KO[2], S1, KO[3], S4, KO[0]].forEach((K, i) => arkaKisi(g, K, { x: 540 + (i - 2.5) * 214, zemin: 2010, R: 74, har: 0, bagli: 1, basEgim: (i % 3 - 1) * -2 }, 0)); });
    for (let i = 0; i < 7; i++) golge(ctx, 540 + (i - 3) * 176, 1726, 110); isikli(ctx, g => g.drawImage(c, -310, 1100 + 2 * Math.sin(t * 1.6)), { sol: true });
  }, { ton: 0.42, gec: { tip: 'kumas', s: 1.25 }, on(ctx, t) { huzme(ctx, t, 0.9, 60); havadaToz(ctx, t, 34, 0.8); }, ust(ctx, t) { for (const [x, y, v, f] of [[90, 560, 110, 0], [-60, 640, 124, 2], [-180, 500, 116, 4]]) guvercin(ctx, x + v * (t - 11.6), y - 26 * (t - 11.6) + 10 * Math.sin(t * 2 + f), 0.62, t, f); } }),
  // 9 — "hem de huzuru buldum" → huzurlu yüz, süzülen tek damla
  plan(13.8, 15.15, KM(540, 800, 1.08, 860, { zoom: 0.07 }), function (ctx, t) {
    camiBulanik(ctx, t, 15, 420, 860, 1.7); const p = this.p = bust(550, 740, 216, t, 0.4); p.goz = { tip: 'kapali' }; p.basEgim = -5 + 2 * gc(t, 13.8, 15); p.kas = { yuk: 0.4, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.75 }; p.kirp = false; p.elB = [0.22, 1.75]; p.elA = [-0.95, 2.9]; p.elTipB = 'acik'; p.elAciB = derece(-58); nefes(p, t, 1.5); isikli(ctx, g => insanCiz(g, BA, p, t), { sol: true, a: 0.34 });
  }, { ton: 0.3, gec: { tip: 'sis', s: 0.7 }, ust(ctx, t) { gozYasi(ctx, BA, this.p, -1, Math.min(1, aralik(t, 13.75, 14.6)), 1.3); }, on(ctx, t) { huzme(ctx, t, 1.1, 60); havadaToz(ctx, t, 40, 0.9); } }),
  // 10 — "Hz. İbrahim, Peygamberimizin oğlu, vefat ederken" → eski Medine; nur taşan mütevazı ev
  plan(15.15, 18.4, (u, t) => { const e = gc(t, 15.6, 18.7); return { hx: kar(540, 560, e), hy: kar(880, 1200, e), sx: 540, sy: kar(960, 930, e), z: kar(1.02, 2.0, e) }; }, (ctx, t) => medine(ctx, t, 0.16), { ton: 0.12, gec: { tip: 'damla', s: 1.5, o: 0.45, p: [452, 1010], h: [452, 1180] }, ust(ctx, t) { nur(ctx, 557, 1346, 118 + 6 * Math.sin(t * 1.3), 0.85, t); }, on(ctx, t) { havadaToz(ctx, t, 22, 0.5, '#ffe6b4'); } }),
  // 11 — "Hz. Peygamber'in gözünden yaşlar akmaya başlıyor" → suret yok: yalnız nur ve nurdan süzülen damlalar
  plan(18.4, 21.65, KM(540, 1010, 1.06, 950, { zoom: 0.1, dy: 30 }), (ctx, t) => {
    medineOda(ctx, t); golge(ctx, 540, 1492, 330, 0.4); isikli(ctx, g => { kundakCiz(g, 418, 1340, 74, 0.03, { boy: 4.6, sac: '#4a2e1c' }); besik(g, 540, 1420, 1.3); }, { sol: false, a: 0.1, b: 0.12 }); aksam(ctx, 540, 1040, 900);
  }, { ton: 0.14, gec: { tip: 'iceri', s: 1.1, p: [534, 1222], g: 1.2 }, ust(ctx, t) {
    nur(ctx, 560, 860, 330 + 10 * Math.sin(t * 1.2), 0.95, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 440, 1330, 330, '#ffe6ac', 0.45); ctx.restore();
    for (const [t0, x, y] of [[19.0, 520, 1296], [19.85, 612, 1322], [20.6, 556, 1306]]) { const u = aralik(t, t0, t0 + 1.0), v = aralik(t, t0 + 1.0, t0 + 1.9); if (u > 0 && u < 1) damlaCiz(ctx, x, kar(920, y, u * u), 17 * Math.min(1, u * 4), { hale: 0.7, hr: '#fff0b8', renk: ['#ffffff', '#ffeeb0', '#eec25c'], cizgi: 'rgba(190,140,50,0.6)', boy: 1.15 }); if (v > 0 && v < 1) { halkalar(ctx, x, y, 90, v, 0.32, '#fff0bc'); parilti(ctx, x, y - 6, 20 * (1 - v), 1 - v); } }
  }, on(ctx, t) { havadaToz(ctx, t, 40, 0.9, '#fff0c0'); } }),
  // 12 — "Sahâbe-i kirâm şaşırıyor" → nurun aydınlattığı şaşkın yüzler
  plan(21.65, 23.6, KM(500, 810, 1.52, 860, { zoom: 0.06, dx: 14 }), (ctx, t) => {
    odaBulanik(ctx, t, 11, 420, 960, 1.5); aksam(ctx, 1000, 760, 900); const L = [[S3, 330, 610, 104, 0.2], [S4, 716, 596, 104, 1.7], [S2, 540, 720, 116, 2.4], [S1, 306, 890, 128, 0.9]]; isikli(ctx, g => { for (const [K, x, y, R, f] of L) { const v = gc(t, 21.7 + f * 0.12, 22.3 + f * 0.12), p = bust(x, y, R, t, f); p.don = 0.6; p.goz = { tip: 'genis', bak: [0.75, 0.05] }; p.kas = { yuk: 0.3 + 0.7 * v, kiz: 0 }; p.agiz = { acik: 0.12 * v, sekil: 'O', gulum: 0.05 }; p.basEgim = 2 + 3 * v; if (K === S2) { p.elB = karN([0.9, 2.6], [0.45, 1.35], v); p.elTipB = 'acik'; p.elAciB = derece(-30); } nefes(p, t); insanCiz(g, K, p, t); } }, { sol: false, isik: '#ffe9ae', a: 0.55, golge: '#3a2838', b: 0.4 });
  }, { ton: 0.2, gec: { tip: 'sis', s: 0.8 }, ust(ctx, t) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 1120, 760, 640, '#ffeebc', 0.75); ctx.restore(); }, on(ctx, t) { havadaToz(ctx, t, 34, 0.8, '#fff0c0'); } }),
  // 13 — "Ya Resûlallah, siz de mi ağlıyorsunuz?" → soran sahâbî
  plan(23.6, 26.42, KM(520, 830, 1.12, 860, { zoom: 0.08, dx: 14 }), function (ctx, t) {
    odaBulanik(ctx, t, 16, 300, 900, 1.9); aksam(ctx, 1000, 760, 1050); const p = this.p = bust(500, 760, 206, t, 0.9), v = gc(t, 24.6, 25.1); p.don = 0.6; p.goz = { tip: 'acik', bak: [0.75, -0.05] }; p.kas = { yuk: 0.6 + 0.3 * v, kiz: 0 }; p.agiz = soz(t, SAH_S, { acik: 0, gulum: 0.05 }); p.basEgim = 3 + 3 * v + 1.6 * Math.sin(t * 1.3); p.elB = [0.18, 1.72]; p.elTipB = 'acik'; p.elAciB = derece(-56); p.elA = karN([-1.0, 2.9], [-1.3, 1.95], v); p.elTipA = 'acik'; p.elAciA = derece(-16); nefes(p, t, 1.4); S1.islak = 0.9; isikli(ctx, g => insanCiz(g, S1, p, t), { sol: false, isik: '#ffe9ae', a: 0.5, golge: '#3a2838', b: 0.36 }); S1.islak = 0;
  }, { ton: 0.2, gec: { tip: 'sis', s: 0.4 }, ust(ctx, t) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 1130, 780, 600, '#ffeebc', 0.7); ctx.restore(); }, on(ctx, t) { havadaToz(ctx, t, 30, 0.8, '#fff0c0'); } }),
  // 14 — "Efendimiz diyor" → yalnız nur
  plan(26.42, 27.45, KM(540, 900, 1.12, 900, { zoom: 0.1 }), (ctx, t) => { odaBulanik(ctx, t, 14, 640, 900, 1.4); aksam(ctx, 540, 860, 860); }, { ton: 0.12, gec: { tip: 'sis', s: 0.5 }, ust(ctx, t) { nur(ctx, 540, 860, 400 + 14 * Math.sin(t * 1.4), 1, t); }, on(ctx, t) { havadaToz(ctx, t, 44, 1, '#fff0c0'); } }),
  // 15 — "Ağlamak iki kısımdır…" → murakka sayfası: rahmet ve isyan pencereleri (tek kesintisiz kamera)
  plan(27.45, 38.0, (u, t) => { const N = [[27.0, 540, 1010, 0.96], [28.35, 540, 1006, 0.99], [29.3, 300, 965, 1.95], [31.15, 300, 985, 2.06], [32.1, 780, 965, 1.95], [33.8, 780, 985, 2.05], [35.25, 780, 975, 1.86], [36.3, 300, 1000, 1.98], [38.4, 300, 1020, 2.16]]; let i = 1; while (i < N.length - 1 && t > N[i][0]) i++; const a = N[i - 1], b = N[i], e = yumusak(aralik(t, a[0], b[0])), k = d => kar(a[d], b[d], e), git = Math.abs(a[1] - b[1]) > 300 ? Math.sin(e * Math.PI) : 0; return { hx: k(1), hy: k(2), sx: 540, sy: 930, z: k(3) * (1 - 0.1 * git) }; }, function (ctx, t) {
    murakka(ctx); const z = 1296, R = 50; ctx.save(); kemerYol(ctx, PEN.L); ctx.clip(); rahmetBahce(ctx, t); const p = dur(300, z, R, t, 0.3); p.basEgim = -9 + 2 * Math.sin(t * 0.9); p.don = -0.3; p.goz = { tip: t > 36.4 || (t > 29.4 && t < 30.2) ? 'kapali' : 'yari', bak: [-0.2, 0.9] }; p.kas = { yuk: 1, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.5 }; p.elA = [-0.62, 1.35]; p.elB = [0.62, 1.35]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-14); p.elAciB = derece(14); p.kirp = false; nefes(p, t); golge(ctx, 300, z + 4, 86); KULMIN.islak = 1; insanCiz(ctx, KULMIN, p, t); KULMIN.islak = 0;
    // gözyaşının düştüğü yerde açan çiçekler
    for (const [t0, x, s] of [[30.0, 214, 0.6], [30.6, 392, 0.52], [31.0, 176, 0.42], [36.5, 432, 0.56], [36.9, 246, 0.44], [37.3, 354, 0.46]]) { const g = yumusakGeriAt(aralik(t, t0, t0 + 0.8)); if (g > 0.02) cicekDali(ctx, x, z + 22 + (s < 0.5 ? 16 : 0), s * g, 0.08 * Math.sin(t * 1.4 + x)); }
    for (const [t0, yan] of [[29.3, -1], [30.05, 1], [30.7, -1], [35.9, 1], [36.5, -1], [37.1, 1]]) { const u = aralik(t, t0, t0 + 0.55), v = aralik(t, t0 + 0.5, t0 + 0.95); if (u > 0) gozYasi(ctx, KULMIN, p, yan, u < 1 ? u : 1.35, 1.25); if (v > 0 && v < 1) { const [X, Y] = yuzNokta(KULMIN, p, yan * 0.5, 0.86); damlaCiz(ctx, X, kar(Y, z + 6, v * v), 4.6, { hale: 0.5 }); } const w = aralik(t, t0 + 0.95, t0 + 1.7); if (w > 0 && w < 1) halkalar(ctx, 300 + yan * 26, z + 8, 40, w, 0.28); } ctx.restore();
    ctx.save(); kemerYol(ctx, PEN.R); ctx.clip(); const f = 1 - gc(t, 34.0, 35.2), h = f * gc(t, 31.2, 31.9); isyanFirtina(ctx, t, f); const q = dur(782, z, R, t, 1.4), sar = Math.sin(t * 9) * 0.05 * h; q.egim = 4 * h * Math.sin(t * 3); q.basEgim = kar(-8, 5 + 5 * Math.sin(t * 4.2), h); q.goz = h > 0.4 ? { tip: 'kapali' } : { tip: 'yari', bak: [0, 0.8] }; q.kas = { yuk: 0.3, kiz: 0.95 * h }; q.agiz = { acik: 0, gulum: kar(-0.1, -0.85, h) }; q.kirp = false; q.elA = karN([-0.75, 2.5], [-1.55, -0.55 + sar], h); q.elB = karN([0.75, 2.5], [1.55, -0.6 - sar], h); golge(ctx, 782, z + 4, 86, 0.4); insanCiz(ctx, KULISY, q, t); if (f < 0.5) for (const [t0, yan] of [[34.7, -1]]) gozYasi(ctx, KULISY, q, yan, aralik(t, t0, t0 + 0.9) * 1.2, 1.2); ctx.restore();
    for (const pn of [PEN.L, PEN.R]) { ctx.save(); kemerYol(ctx, pn); ctx.clip(); ctx.strokeStyle = 'rgba(60,34,16,0.42)'; ctx.lineWidth = 22; ctx.filter = 'blur(7px)'; kemerYol(ctx, pn, -4); ctx.stroke(); ctx.restore(); }
  }, { ton: 0.06, gec: { tip: 'isik', s: 1.1, p: [540, 860] } }),
  // 16 — "Onun için biz de tabii iki damla gözümüze yaş gelmiştir" → gece; elde küçük takke, iki damla yaş
  plan(38.0, 41.45, KM(500, 905, 1.24, 900, { zoom: 0.09 }), function (ctx, t) {
    geceOda(ctx, t); const b = this.p = oturan(410, 1096, 108, t, 0.4); b.don = 0.15; b.basEgim = 6 + 1.5 * Math.sin(t * 0.9); b.goz = { tip: t > 39.35 && t < 40.6 ? 'kapali' : 'yari', bak: [0.15, 0.95] }; b.kas = { yuk: 1.0, kiz: 0 }; b.agiz = { acik: 0, gulum: 0.35 }; b.elA = [-0.45, 1.95]; b.elB = [0.45, 1.95]; b.elTipA = b.elTipB = 'acik'; b.elAciA = derece(58); b.elAciB = derece(-58); b.kirp = false; nefes(b, t); b.onKol = (g, B) => kucukTakke(g, 0, 1.78 * B, 0.44 * B, 0.03 * Math.sin(t));
    const a = oturan(690, 1096, 98, t, 1.8); a.don = -0.6; a.egim = -5; a.basEgim = -10; a.goz = { tip: 'acik', bak: [-0.7, 0.9] }; a.kas = { yuk: 1.0, kiz: 0 }; a.agiz = { acik: 0, gulum: 0.25 }; a.elA = [-1.2, 1.35]; a.elB = [0.4, 2.3]; a.elTipA = a.elTipB = 'acik'; a.elAciA = derece(-60); a.elAciB = derece(-50); nefes(a, t);
    BA.islak = AN.islak = 1; isikli(ctx, g => { insanCiz(g, BA, b, t); insanCiz(g, AN, a, t); }, { sol: true, isik: '#ffb860', a: 0.34, golge: '#22305e', b: 0.42 }); BA.islak = AN.islak = 0; gazLambasi(ctx, 150, 1022, 0.86, t);
  }, { ton: 0.1, gec: { tip: 'sis', s: 1.0 }, ust(ctx, t) { gozYasi(ctx, BA, this.p, -1, aralik(t, 39.35, 40.4) * 1.3, 1.5); gozYasi(ctx, BA, this.p, 1, aralik(t, 40.2, 41.25) * 1.3, 1.5); }, on(ctx, t) { havadaToz(ctx, t, 20, 0.5, '#ffe2b0'); } }),
  // 17 — "Ama bir de şu var" → baba başını kaldırır, yüzüne ışık düşer
  plan(41.45, 42.95, KM(540, 800, 1.1, 860, { zoom: 0.08 }), function (ctx, t) {
    geceBulanik(ctx, t, 13, 640, 800, 1.7); const v = gc(t, 41.6, 42.4), p = this.p = bust(500, 760, 204, t, 0.4); p.don = 0.2 + 0.45 * v; p.basEgim = kar(7, 1, v); p.basY = -0.05 * v; p.goz = { tip: v > 0.3 ? 'acik' : 'yari', bak: [kar(0.1, 0.7, v), kar(0.9, -0.6, v)] }; p.kas = { yuk: 1, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.3 + 0.4 * v }; p.elA = [-0.35, 1.85]; p.elB = [0.35, 1.85]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(52); p.elAciB = derece(-52); p.onKol = (g, B) => kucukTakke(g, 0, 1.6 * B, 0.44 * B); nefes(p, t); BA.islak = 1; isikli(ctx, g => insanCiz(g, BA, p, t), { sol: false, isik: '#ffe4a4', a: 0.15 + 0.4 * v, golge: '#22305e', b: 0.4 }); BA.islak = 0;
  }, { ton: 0.1, gec: { tip: 'sis', s: 0.7 }, ust(ctx, t) { const v = gc(t, 41.7, 42.9); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 1080, 300, 900, '#ffe9b0', 0.75 * v); ctx.restore(); }, on(ctx, t) { huzme(ctx, t, 1.2 * gc(t, 41.8, 42.8), 1080); havadaToz(ctx, t, 30, 0.8); } }),
  // 18 — "Allah Resulü bir müjde vermiş" → Medine'de sabah, evden yükselen nur, güvercinler
  plan(42.95, 44.85, KM(560, 1060, 1.14, 960, { zoom: 0.02, dy: -80 }), (ctx, t) => medine(ctx, t, 0.5 + 0.5 * gc(t, 42.6, 44.6)), { ton: 0.08, gec: { tip: 'isik', s: 1.0, p: [900, 460] }, ust(ctx, t) { nur(ctx, 557, 1346, 210 + 120 * gc(t, 42.8, 44.6), 0.95, t); for (let i = 0; i < 9; i++) { const r = rastgele(i + 3), h = 0.36 + r() * 0.12, u = (t - 42.7 - i * 0.12) * h; if (u <= 0 || u > 1.3) continue; const yo = r() < 0.5 ? -1 : 1; guvercin(ctx, 600 + yo * (60 + 520 * u * (0.5 + r())) , 1190 - 900 * u * (0.6 + 0.5 * r()), 0.5 + 0.9 * u, t, i * 1.7, yo); } }, on(ctx, t) { havadaToz(ctx, t, 40, 0.9); } }),
  // 19 — "Ahirette, mahkeme-i kübrada, mahşerde, Rabbim bizi huzuruna alırken, mahşer meydanı…" → gökten iniş; boyun bükmüş kullar; kamera yükselip sonsuz kalabalığı açar (tek çekim)
  plan(44.85, 51.65, (u, t) => { const e = gc(t, 44.9, 48.3), f = gc(t, 48.9, 51.9); return { hx: 540, hy: kar(kar(-420, 1215, e), 1070, f), sx: 540, sy: 940, z: kar(kar(1.0, 1.6, gc(t, 45.6, 48.5)), 0.93, f) }; }, (ctx, t) => {
    mahser(ctx, t, 26, {}); if (t < 45.4) return; siraCiz(ctx, 'a', 15, 24, 3, 1272); siraCiz(ctx, 'b', 12, 33, 5, 1352, 0, 20); golge(ctx, 540, 1462, 100); siraCiz(ctx, 'c', 11, 44, 8, 1462, 130); isikli(ctx, g => { arkaKisi(g, BN, { x: 484, zemin: 1462, R: 48, har: 0, bagli: 1, basEgim: -3 + 2 * Math.sin(t * 0.8) }, t); arkaKisi(g, AK, { x: 606, zemin: 1460, R: 43, har: 0, bagli: 1, basEgim: -6 }, t); }, { sol: true, a: 0.1, b: 0.1 }); siraCiz(ctx, 'd', 9, 60, 11, 1700, 250); siraCiz(ctx, 'e', 7, 82, 14, 2040, 330, 0);
  }, { ton: 0.3, gec: { tip: 'goge', s: 1.5, o: 0.42 }, on(ctx, t) { havadaToz(ctx, t, 44, 0.9, '#fff6da'); } }),
  // 21 — "İnsanlar susayacak: su, su…" → kuruyan dudaklar
  plan(51.65, 54.2, (u, t) => { const e = gc(t, 52.5, 53.5); return { hx: kar(520, 730, e), hy: kar(830, 820, e), sx: 540, sy: 880, z: kar(1.44, 1.72, e) * (1 + 0.03 * u) }; }, (ctx, t) => {
    mahserBulanik(ctx, t, 9, 540, 1.3); const sal = Math.sin(t * 1.5); const y = bust(280, 770, 118, t, 2.2); y.basEgim = 8 + 2 * sal; y.don = 0.2; y.egim = 4; y.goz = { tip: 'kapali' }; y.kas = { yuk: 0.6, kiz: 0 }; y.agiz = { acik: 0.05, sekil: 'O', gulum: -0.4 }; y.elB = [0.35, 0.75]; y.elTipB = 'acik'; y.elAciB = derece(-30); y.kirp = false;
    const k = bust(478, 700, 112, t, 1.1); k.basEgim = -5 - 2 * sal; k.goz = { tip: 'acik', bak: [-0.3, 0.7] }; k.kas = { yuk: 1.05, kiz: 0 }; k.agiz = { acik: 0.04, sekil: 'O', gulum: -0.4 }; k.elA = [-0.15, 0.95]; k.elTipA = 'acik'; k.elAciA = derece(40);
    const a = bust(766, 750, 140, t, 0.5); a.don = -0.15; a.basEgim = -3 + 2.4 * sal; a.goz = { tip: t > 52.6 ? 'acik' : 'yari', bak: [-0.1, -0.35] }; a.kas = { yuk: 0.8, kiz: 0 }; a.agiz = soz(t, SU_S, { acik: 0.06, sekil: 'O', gulum: -0.45 }); a.elB = [0.25, 0.78]; a.elTipB = 'acik'; a.elAciB = derece(-34); a.elA = karN([-1.05, 2.8], [-1.35, 1.7], gc(t, 53.0, 53.4)); a.elTipA = 'acik'; a.elAciA = derece(-24); nefes(a, t, 1.8);
    isikli(ctx, g => { insanCiz(g, YA, y, t); insanCiz(g, KA, k, t); insanCiz(g, AD, a, t); }, { sol: true, isik: '#ffe6a6', a: 0.34, golge: '#7a4a2a', b: 0.24 });
  }, { ton: 0.5, gec: { tip: 'sis', s: 0.7 }, on(ctx, t) { havadaToz(ctx, t, 60, 1, '#ffe9bc'); } }),
  // 22 — "akıl bâliğ olmadan ölen çocukları" → damlanın halkasından havz bahçesi; ışığın içinden gelen yavrular
  plan(54.2, 56.95, (u, t) => { const e = gc(t, 54.4, 57.3); return { hx: 540, hy: kar(960, 940, e), sx: 540, sy: 960, z: kar(1.0, 1.42, e) }; }, (ctx, t) => {
    havzArka(ctx, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 860, 520, '#fff8dc', 0.95); ctx.restore(); havzSu(ctx, t); havzKadeh(ctx, t, 0);
    const v = gc(t, 54.2, 57.6); isikli(ctx, g => { for (const [K, x, f, d] of [[K3, 300, 1.2, 14], [O2, 420, 0.4, 4], [ON, 545, 2.0, 0], [K1, 664, 0.9, 5], [OG2, 778, 1.6, 15]]) { const R = 37 + 11 * v, p = dur(540 + (x - 540) * (0.82 + 0.3 * v), 1062 + d + 12 * v, R, t, f, K.cocuk); adim(p, t, 1.15, f); p.goz = f > 1.1 ? { tip: 'mutlu' } : { tip: 'acik', bak: [0, 0.2] }; p.agiz = { acik: 0, gulum: 0.95 }; if (f !== 2.0) { p.elA = [-1.0 + 0.2 * Math.sin(t * 6 + f), 2.6]; p.elB = [1.0 + 0.2 * Math.sin(t * 6 + f), 2.6]; } else { p.elA = [-1.3, 0.3]; p.elB = [1.3, 0.3]; p.elTipA = p.elTipB = 'acik'; } insanCiz(g, K, p, t); } }, { sol: true, a: 0.2, b: 0.08 }); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 900, 420, '#fffbe6', 0.7 * (1 - v)); ctx.restore(); havzKadeh(ctx, t, 1);
  }, { ton: 0.0, gec: { tip: 'damla', s: 1.4, o: 0.24, p: [1000, -70], h: [1000, 1150], r: 36 }, on(ctx, t) { havadaToz(ctx, t, 50, 1, '#ffffff'); tacYaprakDus(ctx, t, 18); } }),
  // 23 — "yavruları" → beyazlar içinde gülen çocuklar; ortada turkuaz takkeli oğul
  plan(56.95, 59.4, KM(540, 850, 1.24, 850, { zoom: 0.07 }), (ctx, t) => {
    havzBulanik(ctx, t, 9, 540, 1.5, 960); isikli(ctx, g => { for (const [K, x, y, R, f, d] of [[K3, 236, 770, 134, 0.3, 0.35], [O2, 770, 730, 138, 1.4, -0.4], [K1, 890, 1000, 142, 2.6, -0.5], [ON, 500, 900, 172, 0.8, 0]]) { const p = bust(x, y + 7 * Math.sin(t * 2.2 + f), R, t, f, K.cocuk); p.don = d; p.basEgim = 5 * Math.sin(t * 1.5 + f); p.goz = Math.sin(t * 1.1 + f * 2) > 0.2 ? { tip: 'mutlu' } : { tip: 'acik', bak: [d * -0.6, 0] }; p.kas = { yuk: 0.6, kiz: 0 }; p.agiz = { acik: K === ON ? 0.18 : 0, sekil: 'A', gulum: 0.95 }; if (K === ON) { p.elA = [-0.5, 1.75]; p.elB = [0.5, 1.75]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(46); p.elAciB = derece(-46); p.onKol = (q, B) => tasSu(q, 0, 1.52 * B, B / 92, t); } nefes(p, t); insanCiz(g, K, p, t); } }, { sol: true, a: 0.2, b: 0.08 });
  }, { ton: 0.0, gec: { tip: 'sis', s: 0.8 }, on(ctx, t) { onCicek(ctx, t, 'havz'); huzme(ctx, t, 0.6, 200, '#fffbe6'); havadaToz(ctx, t, 50, 1, '#ffffff'); tacYaprakDus(ctx, t, 22); } }),
  // 24 — "Peygamber Efendimiz'in havzundan" → tas berrak suya dalar, dolup yükselir
  plan(59.4, 61.55, KM(540, 960, 1.0, 960, { zoom: 0.07 }), (ctx, t) => {
    havzYakin(ctx, t); const d = gc(t, 59.3, 60.15) * (1 - gc(t, 60.35, 61.3)), y = 820 + 300 * d, sal = 6 * Math.sin(t * 1.3); for (const k of [0, 0.33, 0.66]) halkalar(ctx, 540, 1170, 520, (t * 0.55 + k) % 1, 0.24, '#ffffff');
    if (t > 60.6) { const r = rastgele(8); for (let i = 0; i < 9; i++) { const u = (t * 1.5 + r()) % 1, x = 540 + sal + (r() - 0.5) * 250; damlaCiz(ctx, x, kar(y + 170, 1180, u * u), 9 + r() * 7); } }
    isikli(ctx, g => { const lw = LW * 1.7, kol = (s, K) => { kolBoya(g, [[540 + s * 640, 1560], [540 + s * 520, y + 330], [540 + s * 300, y + 130]], 200, K.ust.renk, lw); kolBoya(g, [[540 + s * 352, y + 176], [540 + s * 320, y + 146], [540 + s * 292, y + 122]], 206, K.ust.kusak, lw); kolBoya(g, [[540 + s * 300, y + 130], [540 + s * 260, y + 100], [540 + s * 226, y + 74]], 92, K.deri, lw); }; kol(-1, ON); kol(1, ON); tasSu(g, 540 + sal, y, 4.1, t); elCiz(g, ON, 360, [330 + sal, y + 50], -1, 'acik', t, derece(52)); elCiz(g, ON, 360, [750 + sal, y + 50], 1, 'acik', t, derece(-52)); }, { sol: true, a: 0.16, b: 0.1 });
    if (d > 0.5) { ctx.save(); ctx.globalAlpha = (d - 0.5) * 1.3; ctx.fillStyle = '#4cc6ca'; ctx.beginPath(); ctx.ellipse(540, y + 214, 236, 84, 0, 0, 7); ctx.filter = 'blur(20px)'; ctx.fill(); ctx.restore(); }
  }, { ton: 0.0, gec: { tip: 'iceri', s: 0.9, p: [530, 1010], g: 1.0 }, on(ctx, t) { havadaToz(ctx, t, 40, 1, '#ffffff'); } }),
  // 25 — "o insanlara su götürecek" → solgun mahşerde renkleriyle yürüyen yavrular
  plan(61.55, 63.05, KM(540, 1160, 1.3, 950, { zoom: 0.03 }), (ctx, t) => { const kay = (t - 61) * 150; mahser(ctx, t, kay); }, { ton: 0.58, gec: { tip: 'isik', s: 0.9, p: [540, 900] }, ust(ctx, t) {
    const z = 1452, u = t - 61.1; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1330, 460, '#e6fff8', 0.36); ctx.restore(); for (const [K, x, f, R] of [[K3, 210, 0.6, 56], [O2, 400, 1.9, 60], [ON, 600, 0, 60], [K1, 800, 2.8, 58]]) { const X = x + 34 * u; golge(ctx, X, z + 6, 74, 0.26); isikli(ctx, g => { const ph = t * 6.283 * 1.25 + f, q = 1.2 + 0.05 * Math.sin(ph * 2), e = yanKisi(g, K, { x: X, zemin: z, R, faz: ph, har: 0.75, gul: K === ON, mutlu: f === 1.9, elOn: [1.42, q], elArka: [1.62, q - 0.05] }, t); tasSu(g, e.elOn[0] + 16, e.elOn[1] - 18, 0.42, t + f); }, { sol: true, a: 0.14, b: 0.06 }); }
  }, on(ctx, t) { havadaToz(ctx, t, 44, 0.9, '#fff6da'); } }),
  // 26 — "Oğlum, yavrum, ben senin annenim, babanım" → susayan büyükler ellerini uzatır
  plan(63.05, 66.68, KM(540, 840, 1.21, 870, { zoom: 0.07 }), (ctx, t) => {
    mahserBulanik(ctx, t, 9, 620, 1.35); const uz = gc(t, 63.1, 64.0), s = Math.sin(t * 2.4); const kb = (K, x, y, R, f, el, fn) => { const p = bust(x, y, R, t, f); p.don = (540 - x) / 500; p.goz = { tip: 'genis', bak: [(500 - x) / 420, 0.7] }; p.kas = { yuk: 0.85, kiz: 0 }; p.agiz = { acik: 0.04, sekil: 'O', gulum: -0.15 }; p.egim = (540 - x) / 60; p.basEgim = 2 * Math.sin(t * 1.4 + f); p.elA = karN([-1.05, 2.6], el[0], uz); p.elB = karN([1.05, 2.6], el[1], uz); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(150 + 5 * s); p.elAciB = derece(-150 - 5 * s); if (fn) fn(p); nefes(p, t); return [K, p]; };
    const L = [kb(YA, 180, 590, 100, 2.2, [[-0.6, 2.3], [1.0, 1.7]]), kb(sade(S4), 900, 570, 102, 1.0, [[-1.1, 1.7], [0.7, 2.3]]), kb(KA, 356, 700, 126, 0.7, [[-0.5, 1.9], [1.15, 1.95]], p => { const k = t > 65.0 && t < 66.15; p.agiz = { acik: 0, gulum: 0.2 }; p.basEgim += k ? 3 : 0; }), kb(AD, 726, 690, 136, 1.6, [[-1.2, 1.9], [0.5, 1.9]], p => { p.agiz = soz(t, BABA_S, { acik: 0, gulum: 0.1 }); })];
    KA.islak = AD.islak = 1; isikli(ctx, g => { for (const [K, p] of L) insanCiz(g, K, p, t); }, { sol: true, isik: '#ffe6a6', a: 0.28, golge: '#7a4a2a', b: 0.22 }); KA.islak = AD.islak = 0;
  }, { ton: 0.5, gec: { tip: 'sis', s: 0.7 }, ust(ctx, t) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1330, 460, '#e6fff8', 0.4); ctx.restore(); bulanikFigur(ctx, g => { arkaKisi(g, K1, { x: 880, zemin: 1990, R: 128, har: 0, basEgim: 4 + 2 * Math.sin(t), elA: [-0.6, 1.4], elB: [0.6, 1.4], bagli: 1 }, t); }, 4, 0.06); isikli(ctx, g => arkaKisi(g, ON, { x: 520, zemin: 1960, R: 150, har: 0, basEgim: -5 + 3 * Math.sin(t * 1.1), bagli: 1 }, t), { sol: true, a: 0.14, b: 0.06 }); sozBalonu(ctx, 384, 420, 392, 142, ['Ben senin', 'annenim!'], -30, 118, gc(t, 64.95, 65.2) * (1 - gc(t, 66.3, 66.6))); }, on(ctx, t) { havadaToz(ctx, t, 50, 0.9, '#ffe9bc'); } }),
  // 27 — "Yok, biz annemizi, babamızı kokusundan tanırız" → çocuk konuşur; altın koku izi ve babanın öptüğü an
  plan(66.68, 71.27, (u, t) => { const e = gc(t, 68.7, 69.6); return { hx: kar(560, 540, e), hy: kar(870, 800, e), sx: 540, sy: 880, z: kar(1.08, 1.02, e) * (1 + 0.05 * u) }; }, (ctx, t) => mahserBulanik(ctx, t, 14, 420, 1.7), { ton: 0.45, gec: { tip: 'sis', s: 0.45 }, ust(ctx, t) {
    const h = gc(t, 69.2, 70.0), yok = gc(t, 67.9, 68.05) * (1 - gc(t, 68.7, 68.95)), kok = gc(t, 69.3, 69.7); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 480, 1000, 620, '#eafff9', 0.34); ctx.restore();
    if (h > 0) { if (!HAT) { HAT = document.createElement('canvas'); HAT.width = 540; HAT.height = 960; HATC = HAT.getContext('2d'); } const g = HATC, T = 10.2 + 0.5 * Math.sin((t - 69.2) * 1.2); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.setTransform(0.5, 0, 0, 0.5, 0, 0); avluBulanik(g, T, 16, 700, 1080, 1.8); opus(g, T, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = 'rgba(214,160,84,0.45)'; g.fillRect(0, 0, 540, 960); g.globalCompositeOperation = 'destination-in'; const m = g.createRadialGradient(250, 390, 120, 250, 390, 262); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, 540, 960); ctx.save(); ctx.globalAlpha = 0.96 * h; hale(ctx, 780, 430, 420, '#ffe7a8', 0.5); ctx.drawImage(HAT, 780 - 250 * 1.02, 430 - 390 * 1.02, 540 * 1.02, 960 * 1.02); ctx.restore(); }
    const k = bust(850, 1090, 140, t, 2.6, K1.cocuk); k.don = -0.5; k.basEgim = -3 + 3 * Math.sin(t * 1.2); k.goz = { tip: h > 0.5 ? 'mutlu' : 'acik', bak: [-0.7, -0.2] }; k.agiz = { acik: 0, gulum: 0.8 }; k.elA = [-0.45, 1.7]; k.elB = [0.45, 1.7]; k.elTipA = k.elTipB = 'acik'; k.elAciA = derece(46); k.elAciB = derece(-46); k.onKol = (q, B) => tasSu(q, 0, 1.46 * B, B / 92, t); nefes(k, t);
    const p = bust(400, 960, 200, t, 0.8, CN); p.don = 0.25 + 0.42 * Math.sin(t * 9.5) * yok; p.basEgim = 3 * Math.sin(t * 1.3) - 4 * kok; p.goz = kok > 0.5 && t < 70.9 ? { tip: 'kapali' } : { tip: 'acik', bak: [0.4 * (1 - yok), -0.35] }; p.kas = { yuk: 0.6, kiz: 0 }; p.agiz = soz(t, YAVRU_S, { acik: 0, gulum: 0.7 }); p.kirp = kok > 0.5 ? false : p.kirp; p.elA = [-0.5, 1.75]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(46); p.elB = [0.5, 1.75]; p.elAciB = derece(-46); p.onKol = (q, B) => tasSu(q, 0, 1.52 * B, B / 92, t); nefes(p, t, 1.4);
    isikli(ctx, g => { insanCiz(g, K1, k, t); insanCiz(g, ON, p, t); }, { sol: true, a: 0.16, b: 0.08 }); kokuIzi(ctx, [[1200, 220], [980, 400], [780, 540], [640, 700], [520, 800], [420, 1010], [300, 860], [120, 760], [-120, 700]], t, 0, 0.6 * h + 0.001, h, 0.9);
  }, on(ctx, t) { havadaToz(ctx, t, 40, 0.9, '#fff6da'); } }),
  // 28 — "Sen benim annem babam değilsin" → nazikçe başını sallar
  plan(71.27, 73.95, KM(524, 890, 1.42, 880, { zoom: 0.06 }), (ctx, t) => {
    mahserBulanik(ctx, t, 11, 700, 1.5); const uz = gc(t, 73.0, 73.7), a = bust(724, 700, 146, t, 1.6); a.don = -0.6; a.egim = -5; a.basEgim = -5 - 5 * uz; a.goz = { tip: uz > 0.5 ? 'yari' : 'acik', bak: [-0.75, 0.55] }; a.kas = { yuk: 0.85, kiz: 0 }; a.agiz = { acik: 0, gulum: kar(0.15, -0.35, uz) }; a.elA = karN([-1.35, 1.75], [-0.9, 2.5], uz); a.elB = [0.4, 1.9]; a.elTipA = a.elTipB = 'acik'; a.elAciA = derece(-110); a.elAciB = derece(-60); nefes(a, t); AD.islak = 1; isikli(ctx, g => insanCiz(g, AD, a, t), { sol: true, isik: '#ffe6a6', a: 0.28, golge: '#7a4a2a', b: 0.22 }); AD.islak = 0;
  }, { ton: 0.5, gec: { tip: 'sis', s: 0.5 }, ust(ctx, t) {
    const yok = gc(t, 72.7, 72.9) * (1 - gc(t, 73.75, 74.0)); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 330, 1050, 520, '#eafff9', 0.36); ctx.restore(); const p = bust(326, 890, 162, t, 0.8, CN); p.don = 0.6 - 0.45 * (0.5 - 0.5 * Math.cos((t - 72.7) * 8.5)) * yok; p.basEgim = 5 + 2 * Math.sin(t * 1.2); p.goz = t < 71.9 && t > 71.45 ? { tip: 'kapali' } : { tip: 'acik', bak: [0.7, -0.55] }; p.kas = { yuk: 0.6, kiz: 0 }; p.agiz = soz(t, YAVRU_S, { acik: 0, gulum: 0.45 }); p.elA = [-0.5, 1.75]; p.elB = [0.5, 1.75]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(46); p.elAciB = derece(-46); p.onKol = (q, B) => tasSu(q, 0, 1.52 * B, B / 92, t); nefes(p, t, 1.3); isikli(ctx, g => insanCiz(g, ON, p, t), { sol: true, a: 0.16, b: 0.08 });
  }, on(ctx, t) { havadaToz(ctx, t, 40, 0.9, '#fff6da'); } }),
  // 29 — "Resûlullah bu müjdeyi verdiği için" → sabah mescidi, nurun karşısında sahâbîler
  plan(73.95, 76.0, KM(540, 1000, 1.04, 940, { zoom: 0.07 }), (ctx, t) => {
    mescid(ctx, t, { sabah: 1 }); }, { ton: 0.12, gec: { tip: 'isik', s: 1.0, p: [540, 860] }, ust(ctx, t) { nur(ctx, 530, 930, 330 + 12 * Math.sin(t * 1.3), 0.95, t); isikli(ctx, g => { for (const [K, x, z, R, f] of [[S3, 250, 1500, 56, 0], [S4, 826, 1500, 56, 1], [S1, 130, 1700, 72, 2], [S2, 950, 1700, 72, 3]]) { golge(g, x, z + 4, R * 1.8, 0.3); arkaKisi(g, K, { x, zemin: z, R, har: 0, bagli: 1, basEgim: (x < 540 ? 5 : -5) + 2 * Math.sin(t * 1.1 + f) }, t); } }, { sol: true, a: 0.1, b: 0.1 }); }, on(ctx, t) { havadaToz(ctx, t, 44, 1, '#fff0c0'); } }),
  // 30 — "böyle sahâbe-i kirâmlar çok sevinmiş" → gülen yüzler, sevinç gözyaşı
  plan(76.0, 78.62, KM(540, 790, 1.36, 860, { zoom: 0.07 }), function (ctx, t) {
    mescidBulanik(ctx, t, 10, 540, 1.4, 1); const v = gc(t, 76.9, 77.6), L = [[S3, 312, 556, 108, 0.2, 0.4], [S4, 772, 552, 108, 1.7, -0.4], [S2, 700, 764, 136, 2.4, -0.55], [S1, 372, 770, 140, 0.9, 0.55]]; isikli(ctx, g => { for (const [K, x, y, R, f, d] of L) { const p = bust(x + (K === S1 ? 26 : K === S2 ? -20 : 0) * v, y + 5 * Math.sin(t * 2.6 + f), R, t, f); p.don = d; p.goz = v > 0.25 || f > 1.5 ? { tip: 'mutlu' } : { tip: 'acik', bak: [d, 0] }; p.kas = { yuk: 0.6, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.95 }; p.basEgim = d * 8 * v + 2 * Math.sin(t * 1.5 + f); if (K === S1) { p.elB = karN([0.9, 2.4], [1.55, 1.1], v); p.elTipB = 'acik'; p.elAciB = derece(70); p.elA = [-0.4, 1.8]; p.elTipA = 'acik'; p.elAciA = derece(56); this.p = p; } if (K === S2) { p.elA = karN([-0.9, 2.4], [-1.3, 1.55], v); p.elTipA = 'acik'; p.elAciA = derece(-70); p.elB = [0.35, 1.7]; p.elTipB = 'acik'; p.elAciB = derece(-56); } nefes(p, t); insanCiz(g, K, p, t); } }, { sol: true, isik: '#ffe9ae', a: 0.34, b: 0.2 });
  }, { ton: 0.16, gec: { tip: 'sis', s: 0.7 }, ust(ctx, t) { gozYasi(ctx, S1, this.p, -1, aralik(t, 77.2, 78.4) * 1.25, 1.2); }, on(ctx, t) { huzme(ctx, t, 1, 60); havadaToz(ctx, t, 44, 1); } }),
  // 31 — "Yani bir yavrunuz ölürse" → sedirde kalan tahta at ve küçük takke
  plan(78.62, 80.55, KM(552, 1120, 1.95, 900, { zoom: 0.1 }), (ctx, t) => { avlu(ctx, t, { bahar: 1, asma: 0 }); isikli(ctx, g => { tahtaAt(g, 486, 1216, 0.62, 0.012 * Math.sin(t * 1.5)); kucukTakke(g, 612, 1206, 34, 0.04); }, { sol: false }); }, { ton: 0.3, gec: { tip: 'murekkep', s: 1.0 }, on(ctx, t) { huzme(ctx, t, 0.9, 1080); tacYaprakDus(ctx, t, 36, { boy: 15 }); } }),
  // 32 — "ahirette size faydası vardır" → koku izini süren yavru babasını bulur
  plan(80.55, 82.72, KM(540, 1130, 1.18, 940, { zoom: 0.07, dx: 30 }), (ctx, t) => {
    mahser(ctx, t, 40); siraCiz(ctx, 'y1', 13, 27, 21, 1276, 0); const p = cokmus(806, 1470, 74, t, 0.4), v = gc(t, 81.0, 81.6); p.don = -0.6; p.egim = -3 * v; p.basEgim = -6 * v + 2; p.goz = { tip: v > 0.5 ? 'genis' : 'yari', bak: [-0.75, 0.3 - 0.2 * v] }; p.kas = { yuk: 0.9 * v, kiz: 0 }; p.agiz = { acik: 0.1 * v, sekil: 'O', gulum: 0.1 + 0.6 * gc(t, 81.6, 82.2) }; const w = gc(t, 81.2, 82.0); p.elA = karN([-0.3, 1.8], [-2.0, 1.15], w); p.elB = karN([0.3, 1.8], [1.9, 1.5], w); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(kar(50, -76, w)); p.elAciB = derece(kar(-50, 84, w)); golge(ctx, 806, 1474, 150); BN.islak = 1; isikli(ctx, g => insanCiz(g, BN, p, t), { sol: true, isik: '#ffe6a6', a: 0.24, b: 0.2 }); BN.islak = 0;
  }, { ton: 0.45, gec: { tip: 'sis', s: 0.9 }, ust(ctx, t) {
    const x = 60 + 235 * (t - 80.3), z = 1474, f = t * 6.283 * 1.45; kokuIzi(ctx, [[-160, 1190], [60, 1100], [240, 1240], [420, 1130], [600, 1210], [720, 1120], [806, 1060], [860, 1010]], t, 0, Math.min(1, 0.45 + 0.5 * gc(t, 80.4, 81.6)), 0.95 * (1 - 0.6 * gc(t, 82.1, 82.7)), 0.7); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, 1330, 260, '#e6fff8', 0.4); ctx.restore(); golge(ctx, x, z + 6, 78, 0.28);
    isikli(ctx, g => { const e = yanKisi(g, ON, { x, zemin: z, R: 60, faz: f, kos: 0.42, gul: true, bak: [0.5, -0.2], elOn: [1.42, 1.15 + 0.06 * Math.sin(f * 2)], elArka: [1.62, 1.1 + 0.06 * Math.sin(f * 2)] }, t); tasSu(g, e.elOn[0] + 16, e.elOn[1] - 18, 0.44, t); }, { sol: true, a: 0.12, b: 0.06 });
  }, on(ctx, t) { havadaToz(ctx, t, 44, 0.9, '#fff6da'); } }),
  // 33 — "Böyle bir şefkate ihtiyacımız var" → küçük eller suyu uzatır; babanın damlası tasa düşer
  plan(82.72, 85.88, KM(508, 890, 1.36, 880, { zoom: 0.07 }), function (ctx, t) {
    mahserBulanik(ctx, t, 10, 600, 1.4); const v = gc(t, 82.7, 83.6), a = this.p = bust(716, 720, 150, t, 0.4); a.don = -0.6; a.egim = -5; a.basEgim = -10 + 1.5 * Math.sin(t); a.goz = { tip: t > 84.6 ? 'mutlu' : 'acik', bak: [-0.8, 0.45] }; a.kas = { yuk: 0.9, kiz: 0 }; a.agiz = { acik: 0, gulum: 0.75 }; const y = 1040 + 4 * Math.sin(t * 1.3); this.y = y; a.elA = karN([-1.5, 1.9], hedef(a, 1, 566, y + 30), v); a.elB = [0.35, 1.7]; a.elTipA = a.elTipB = 'acik'; a.elAciA = derece(-52); a.elAciB = derece(-54); a.kirp = false; nefes(a, t); BN.islak = 1; isikli(ctx, g => insanCiz(g, BN, a, t), { sol: true, isik: '#fff0c0', a: 0.3, b: 0.16 }); BN.islak = 0;
  }, { ton: 0.24, gec: { tip: 'iceri', s: 0.9, p: [640, 1000], g: 0.8 }, ust(ctx, t) {
    const v = gc(t, 82.7, 83.6), e = this.p, x = 494, y = this.y; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 460, 1050, 520, '#eafff9', 0.36); ctx.restore(); const p = bust(306, 900, 156, t, 0.8, CN); p.don = 0.65; p.egim = 3; p.basEgim = 5 + 2 * Math.sin(t * 1.4); p.goz = t > 84.0 ? { tip: 'mutlu' } : { tip: 'acik', bak: [0.8, -0.6] }; p.kas = { yuk: 0.6, kiz: 0 }; p.agiz = { acik: 0.12, sekil: 'A', gulum: 0.95 }; const X = kar(380, x, v); p.elA = hedef(p, CN, X - 62, y + 52); p.elB = hedef(p, CN, X - 18, y + 62); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(40); p.elAciB = derece(14); nefes(p, t);
    isikli(ctx, g => { insanCiz(g, ON, p, t); tasSu(g, X, y, 1.35, t); elCiz(g, ON, 97, [X - 66, y + 20], -1, 'acik', t, derece(58)); if (v > 0.9) elCiz(g, BN, 150, [566, y + 26], 1, 'acik', t, derece(-52)); }, { sol: true, a: 0.14, b: 0.06 });
    const u = aralik(t, 83.7, 84.4); gozYasi(ctx, BN, e, -1, u < 1 ? u : 1.35, 1.2); const q = aralik(t, 84.35, 84.8), b = yuzNokta(BN, e, -0.48, 0.8); if (q > 0 && q < 1) damlaCiz(ctx, kar(b[0], x + 20, q), kar(b[1], y - 20, q * q), 12, { hale: 0.6 }); const w = aralik(t, 84.8, 85.9); if (w > 0 && w < 1) { halkalar(ctx, x + 6, y - 20, 74, w, 0.26, '#ffffff'); parilti(ctx, x + 8, y - 40, 34 * Math.sin(w * Math.PI), 1 - w, '#e6fffb'); }
  }, on(ctx, t) { huzme(ctx, t, 0.7, 200); havadaToz(ctx, t, 44, 1, '#fff6da'); } }),
  // 34 — "Böyle bir dar günde" → uçsuz kalabalığın ortasında, ışığın içindeki ikisi
  plan(85.88, 87.6, (u, t) => { const e = gc(t, 85.5, 87.9); return { hx: 540, hy: kar(1230, 1120, e), sx: 540, sy: 960, z: kar(1.75, 1.05, e) }; }, (ctx, t) => {
    mahser(ctx, t, 60); siraCiz(ctx, 'a', 15, 24, 3, 1262); siraCiz(ctx, 'z1', 12, 30, 31, 1320, 150); siraCiz(ctx, 'z2', 11, 42, 33, 1470, 250); siraCiz(ctx, 'z3', 8, 62, 35, 1740, 290); siraCiz(ctx, 'z4', 6, 82, 37, 2090, 380); }, { ton: 0.5, gec: { tip: 'disari', s: 0.9, p: [540, 1000], g: 0.6 }, ust(ctx, t) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(0, 100, 0, 1440); g.addColorStop(0, 'rgba(255,250,226,0.75)'); g.addColorStop(1, 'rgba(255,250,226,0.12)'); ctx.fillStyle = g; ctx.filter = 'blur(16px)'; ctx.beginPath(); ctx.moveTo(500, -300); ctx.lineTo(580, -300); ctx.lineTo(730, 1420); ctx.lineTo(350, 1420); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; hale(ctx, 540, 1400, 260, '#d9fff6', 0.55); ctx.restore(); const u = gc(t, 85.9, 87.4); ctx.save(); ctx.globalAlpha = 0.55; for (const k of [0, 0.4]) halkalar(ctx, 540, 1420, 330, (t * 0.4 + k) % 1, 0.22, '#7fdcd8'); ctx.restore();
    golge(ctx, 540, 1424, 90, 0.3); isikli(ctx, q => { const p = cokmus(572, 1424, 40, t, 0.4); p.don = -0.6; p.basEgim = -8; p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.9 }; p.elA = [-1.5, 1.6]; p.elB = [-0.3, 2.0]; insanCiz(q, BN, p, t); const c = dur(492, 1430, 36, t, 0.8, CN); c.don = 0.6; c.goz = { tip: 'mutlu' }; c.agiz = { acik: 0, gulum: 0.9 }; c.elB = [1.6, 1.4]; c.elA = [0.5, 1.6]; insanCiz(q, ON, c, t); }, { sol: true, a: 0.1, b: 0.06 });
  }, on(ctx, t) { havadaToz(ctx, t, 44, 0.9, '#fff6da'); } }),
  // 35 — "böyle bir merhamete ihtiyacımız var" → kavuşma: sımsıkı sarılış
  plan(87.6, 89.55, KM(540, 850, 1.08, 880, { zoom: 0.08 }), function (ctx, t) {
    mahserBulanik(ctx, t, 13, 540, 1.6); }, { ton: 0.1, gec: { tip: 'iceri', s: 0.9, p: [540, 1090], g: 1.0 }, ust(ctx, t) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 900, 760, '#fff3cc', 0.6); ctx.restore(); const v = gc(t, 87.4, 88.4), s = 1.6 * Math.sin(t * 1.5), a = this.p = bust(610, 640, 186, t, 0.4), B = 186; a.egim = -4 + s * 0.6; a.don = -0.5; a.basEgim = -15; a.basX = -0.05; a.goz = { tip: 'kapali' }; a.kas = { yuk: 0.6, kiz: 0 }; a.agiz = { acik: 0, gulum: 0.9 }; a.kirp = false; a.elA = [-1.5, 1.9]; a.elB = karN([0.7, 2.6], [-0.42, 2.5], v); a.elTipA = a.elTipB = 'acik'; a.elAciB = derece(-80);
    const yavru = g => { const c = dur(0, 0, 0.94 * B, t, 0.8, CN); c.x = -1.0 * B; c.y = 1.62 * B; c.egim = 7; c.basEgim = 8 + s; c.don = 0.35; c.goz = { tip: 'mutlu' }; c.kas = { yuk: 0.5, kiz: 0 }; c.agiz = { acik: 0, gulum: 0.95 }; c.elA = [-0.35, 1.75]; c.elB = [0.35, 1.6]; c.elTipA = c.elTipB = 'acik'; c.elAciA = derece(52); c.elAciB = derece(-52); insanCiz(g, ON, c, t); }; isikli(ctx, g => kucakla(g, BN, a, t, yavru, { kolB: 1, el: [[-1.86, 2.35, -1, 62]] }), { sol: true, isik: '#fff0c0', a: 0.24, b: 0.12 }); gozYasi(ctx, BN, a, -1, aralik(t, 88.2, 89.3) * 1.25, 1.1);
  }, on(ctx, t) { huzme(ctx, t, 1, 200); havadaToz(ctx, t, 50, 1); } }),
  // 36 — "Onun için her kimin bir yavrusu ölmüşse, üzülmesin" → avluda anne baba, sedire konan güvercin
  plan(89.55, 93.1, KM(545, 850, 1.3, 880, { zoom: 0.08 }), function (ctx, t) {
    avluBulanik(ctx, t, 8, 640, 1040, 1.45, 1); const v = gc(t, 91.9, 92.8), b = bust(394, 650, 134, t, 0.4); b.don = 0.5; b.egim = 2; b.basEgim = 7 - 3 * v; b.goz = v > 0.5 ? { tip: 'mutlu' } : { tip: 'acik', bak: [0.7, 0.45] }; b.kas = { yuk: 0.6, kiz: 0 }; b.agiz = { acik: 0, gulum: 0.45 + 0.45 * v }; b.elB = [1.0, 2.35]; b.elA = [-0.35, 2.2]; b.elTipA = b.elTipB = 'acik'; b.elAciB = derece(-64); b.elAciA = derece(60); nefes(b, t);
    const a = this.p = bust(690, 706, 126, t, 1.8); a.don = -0.4 * (1 - v); a.egim = -3; a.basEgim = -8 + 5 * v; a.goz = v > 0.55 ? { tip: 'mutlu' } : { tip: 'acik', bak: [-0.2, 0.95] }; a.kas = { yuk: 1.0 - 0.4 * v, kiz: 0 }; a.agiz = { acik: 0, gulum: 0.2 + 0.65 * v }; a.elA = [-0.42, 1.95]; a.elB = [0.42, 1.95]; a.elTipA = a.elTipB = 'acik'; a.elAciA = derece(56); a.elAciB = derece(-56); a.onKol = (g, B) => kucukTakke(g, 0, 1.72 * B, 0.44 * B, 0.03 * Math.sin(t)); nefes(a, t);
    BA.islak = AN.islak = 1; isikli(ctx, g => { insanCiz(g, BA, b, t); insanCiz(g, AN, a, t); }, { sol: false }); BA.islak = AN.islak = 0;
  }, { ton: 0.24, gec: { tip: 'yaprak', s: 1.2 }, ust(ctx, t) { gozYasi(ctx, AN, this.p, -1, aralik(t, 90.4, 91.7) * 1.25, 1.1); const u = gc(t, 90.9, 92.3), kon = t > 92.3; guvercin(ctx, kar(1180, 812, u), kar(250, 842, u) - 60 * Math.sin(u * Math.PI), kar(0.9, 1.05, u), t, 0, -1, kon ? 1 : 0); }, on(ctx, t) { onCicek(ctx, t, 'avlu'); huzme(ctx, t, 1.1, 1080); tacYaprakDus(ctx, t, 26); havadaToz(ctx, t, 30, 0.8); } }),
  // 37 — "ahirette ondan çok fayda görecek, merhamet görecek" → havzın başında el ele kavuşan aile
  plan(93.1, 96.8, (u, t) => { const e = yumusak(sinirla(u)); return { hx: 540, hy: kar(1120, 990, e), sx: 540, sy: 960, z: kar(1.3, 1.02, e) }; }, function (ctx, t) {
    havz(ctx, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 820, 620, '#fffbe6', 0.85); ctx.restore(); havzKadeh(ctx, t, 0); havzKadeh(ctx, t, 1); const il = t - 92.6, s = 1 - 0.02 * il, z = 1640 - 14 * il, f = t * 6.283 * 0.62, R1 = 78 * s, R2 = 72 * s, Rc = 66 * s, x1 = 356, xc = 540, x2 = 718, my = z - 230 * s, y1 = z - 5.86 * R1, y2 = z - 5.86 * R2, yc = z - 5.86 * Rc * CN, m1 = 454, m2 = 626;
    for (const [x, r] of [[x1, 140], [xc, 100], [x2, 130]]) golge(ctx, x, z + 6, r * s, 0.34); isikli(ctx, g => { arkaKisi(g, BN, { x: x1, zemin: z, R: R1, faz: f, har: 0.5, basEgim: 6, elB: [(m1 - x1) / R1, (my - y1) / R1], elA: [-1.12, 2.7] }, t); arkaKisi(g, AK, { x: x2, zemin: z, R: R2, faz: f + 1, har: 0.5, basEgim: -6, elA: [(m2 - x2) / R2, (my - y2) / R2], elB: [1.12, 2.7] }, t); arkaKisi(g, ON, { x: xc, zemin: z, R: Rc, faz: f * 1.3, har: 0.6, basEgim: 5 * Math.sin(t * 1.2), elA: [(m1 - xc) / (Rc * CN), (my - yc) / (Rc * CN)], elB: [(m2 - xc) / (Rc * CN), (my - yc) / (Rc * CN)] }, t); }, { sol: true, isik: '#fffbe0', a: 0.16, b: 0.1 });
  }, { ton: 0.02, gec: { tip: 'isik', s: 1.2, p: [540, 700] }, ust(ctx, t) { for (const [x, y, v, f, k] of [[-120, 620, 96, 0, 1], [-260, 760, 108, 2, 1], [1240, 560, 100, 4, -1]]) guvercin(ctx, x + k * v * (t - 92) * 1.4, y - 30 * (t - 92) + 14 * Math.sin(t * 2 + f), 0.72, t, f, k); }, on(ctx, t) { havadaToz(ctx, t, 60, 1, '#ffffff'); tacYaprakDus(ctx, t, 26); } }),
];

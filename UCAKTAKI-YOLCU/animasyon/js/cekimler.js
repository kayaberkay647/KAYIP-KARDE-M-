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
// ================================================================ SİNEMA KATI: renk dünyaları, film ışığı, kenar ışığı, ön plan, sis, açılış kancası, kapanış
// her sahnenin ışığı: ust/alt: ışık ve gölge renkleri (ug/ag güçleri), parla: parıltı, vin: köşe karartısı (vr rengi), net: derinlik
const RENK = {
  gun: { ust: '#ffe0a8', ug: 0.30, alt: '#4a3a86', ag: 0.26, parla: 0.34, vin: 0.42, vr: '#1e1230', net: 0.30 },
  altin: { ust: '#ffc872', ug: 0.42, alt: '#5a2a5e', ag: 0.34, parla: 0.46, vin: 0.5, vr: '#241026', net: 0.34 },
  gece: { ust: '#9ab4ff', ug: 0.22, alt: '#140a3c', ag: 0.42, parla: 0.5, vin: 0.58, vr: '#080618', net: 0.36 },
  mum: { ust: '#ffb45e', ug: 0.36, alt: '#1c0c30', ag: 0.36, parla: 0.55, vin: 0.62, vr: '#0e0616', net: 0.36 },
  kor: { ust: '#ff8a4a', ug: 0.34, alt: '#2a0a24', ag: 0.44, parla: 0.55, vin: 0.6, vr: '#12040e', net: 0.4 },
  toprak: { ust: '#e0a870', ug: 0.2, alt: '#120c24', ag: 0.4, parla: 0.42, vin: 0.66, vr: '#070410', net: 0.36 },
  soguk: { ust: '#c8dcf4', ug: 0.3, alt: '#1c2c5c', ag: 0.36, parla: 0.32, vin: 0.5, vr: '#0a1024', net: 0.32 },
  nur: { ust: '#fff2c8', ug: 0.4, alt: '#8a5a9a', ag: 0.24, parla: 0.6, vin: 0.34, vr: '#2a1634', net: 0.26 },
};
// karenin bütününe film ışığı: aydınlık yerler parlar, ışık sıcak / gölge soğuk ayrılır, köşeler kararır
function sonKat(ctx, t) {                 // bütün karenin üstünde: ince doku, hafif vinyet, başlık, kapanış yazısı
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.15; ctx.drawImage(DOKU.grein, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.36, W / 2, H * 0.5, H * 0.8); v.addColorStop(0, 'rgba(44,24,52,0)'); v.addColorStop(1, 'rgba(44,24,52,0.34)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (typeof ekKat === 'function') ekKat(ctx, t);
  kapanisYazi(ctx, t); if (t < BASLIK.son) baslik(ctx, t);
}
function dokulariHazirla() {
  const r = rastgele(91), c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'), im = g.createImageData(540, 960); for (let i = 0; i < im.data.length; i += 4) { const v = 117 + r() * 22; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0);
  const l = document.createElement('canvas'); l.width = 540; l.height = 960; const lg = l.getContext('2d'), r2 = rastgele(17); for (let i = 0; i < 300; i++) { const x = r2() * 540, y = r2() * 960, s = 6 + r2() * 50; lg.fillStyle = r2() < 0.5 ? `rgba(255,255,255,${0.03 + r2() * 0.06})` : `rgba(0,0,0,${0.03 + r2() * 0.06})`; lg.beginPath(); lg.ellipse(x, y, s, s * (0.6 + r2() * 0.6), r2() * 3, 0, 7); lg.fill(); } g.filter = 'blur(5px)'; g.drawImage(l, 0, 0); g.filter = 'none'; DOKU.grein = c;
}
// figür katmanı: yan ışık + yumuşak gölge + ışığın geldiği kenarda ince parlak çizgi (sinemadaki "rim light")
let OF, OFC, RIM, RIMC;
function katman(ctx, ciz, sonra) { if (!OF) [OF, OFC] = tuval(); const m = ctx.getTransform(); OFC.setTransform(1, 0, 0, 1, 0, 0); OFC.globalCompositeOperation = 'source-over'; OFC.globalAlpha = 1; OFC.filter = 'none'; OFC.clearRect(0, 0, W, H); OFC.setTransform(m); ciz(OFC); OFC.setTransform(1, 0, 0, 1, 0, 0); sonra(OFC); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(OF, 0, 0); ctx.restore(); }
function isikli(ctx, ciz, o = {}) {
  katman(ctx, ciz, g => {
    const sol = o.sol, I = o.isik || '#ffd68c', G = o.golge || '#4a3040', gr = g.createLinearGradient(sol ? 0 : W, 0, sol ? W : 0, H * 0.35); g.globalCompositeOperation = 'source-atop'; gr.addColorStop(0, rgba(I, 0.7 * (o.a === undefined ? 0.26 : o.a))); gr.addColorStop(0.5, rgba(I, 0)); gr.addColorStop(0.55, rgba(G, 0)); gr.addColorStop(1, rgba(G, 0.7 * (o.b === undefined ? 0.26 : o.b))); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const k = o.kenar || 0; if (k > 0) { if (!RIM) [RIM, RIMC] = tuval(W / 2, H / 2); const q = RIMC, d = (o.kal || 9) / 2; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'copy'; q.drawImage(OF, 0, 0, W / 2, H / 2); q.globalCompositeOperation = 'destination-out'; q.drawImage(OF, sol ? d : -d, d * 0.8, W / 2, H / 2); q.globalCompositeOperation = 'source-in'; q.fillStyle = o.kenarRenk || hexKar(I, '#ffffff', 0.35); q.fillRect(0, 0, W, H); g.globalAlpha = k; g.imageSmoothingQuality = 'high'; g.drawImage(RIM, 0, 0, W, H); g.globalAlpha = 1; }
  });
}
const IG = { gun: { sol: true, a: 0.22, b: 0.2, isik: '#fff0c8', golge: '#4a3266' }, altin: { sol: false, a: 0.34, b: 0.34, isik: '#ffc46a', golge: '#3a1c4c' }, altinSol: { sol: true, a: 0.34, b: 0.34, isik: '#ffc46a', golge: '#3a1c4c' }, gece: { sol: false, a: 0.22, b: 0.46, isik: '#a8c4ff', golge: '#0e0a34' }, mum: { sol: false, a: 0.34, b: 0.36, isik: '#ffb050', golge: '#1a0c2c' }, mumSol: { sol: true, a: 0.34, b: 0.36, isik: '#ffb050', golge: '#1a0c2c' }, kor: { sol: false, a: 0.38, b: 0.5, isik: '#ff8240', golge: '#1c0a24' }, nur: { sol: true, a: 0.4, b: 0.12, isik: '#fff4cc', golge: '#7a4a7c' }, soguk: { sol: true, a: 0.26, b: 0.34, isik: '#dceaff', golge: '#1c2450' } };

// ---- derinlik: d = 0 sonsuz uzak … 1 sahne düzlemi … >1 kameraya yakın (kamera kayarken katlar farklı hızda gider)
function kat(ctx, k, d, ciz) { ctx.save(); ctx.translate(k.hx, k.hy); const z = Math.pow(k.z, d - 1); ctx.scale(z, z); ctx.translate(-540 - (k.hx - 540) * d, -960 - (k.hy - 960) * d); ciz(ctx); ctx.restore(); }
// yakın toz: iri, yumuşak ışık tanecikleri
const isikNokta = renk => onbellek('nokta' + renk, 128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, rgba(renk, 0.9)); q.addColorStop(0.35, rgba(renk, 0.5)); q.addColorStop(0.72, rgba(renk, 0.16)); q.addColorStop(1, rgba(renk, 0)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
function yakinToz(ctx, t, k, renk = '#ffe2a8', a = 0.3, n = 16, hiz = 1) { const c = isikNokta(renk), r = rastgele(41); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const x0 = r() * 1400, y0 = r() * 2300, d = 0.6 + r() * 1.7, ph = r() * 6.28, s = 10 + 46 * r() * r() * d, x = ((x0 + 60 * Math.sin(t * 0.3 * hiz + ph) - (k.hx - 540) * d * k.z) % 1400 + 1400) % 1400 - 160, y = ((y0 - t * 26 * d * hiz - (k.hy - 960) * d * k.z) % 2300 + 2300) % 2300 - 190; ctx.globalAlpha = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.6 + 0.5 * d) + ph))); ctx.drawImage(c, x - s, y - s, 2 * s, 2 * s); } ctx.restore(); }
// yavaşça akan sis / duman katı
function sisKat(ctx, t, y, h, a, renk = '#b8a8d8', hiz = 18, tohum = 1) { const c = onbellek('sis' + renk + tohum, 1000, 220, g => { const r = rastgele(17 * tohum + 5); g.filter = 'blur(16px)'; for (let i = 0; i < 46; i++) { const x = r() * 1000, yy = 60 + r() * 100, w = 50 + r() * 110, q = 0.06 + r() * 0.12; g.fillStyle = rgba(renk, q); for (const s of [-1000, 0, 1000]) { g.beginPath(); g.ellipse(x + s, yy, w, 16 + r() * 26, 0, 0, 7); g.fill(); } } }); const w = 2000, x = -((t * hiz) % w + w) % w; ctx.save(); ctx.globalAlpha *= a; for (let i = x - w; i < 1700; i += w) ctx.drawImage(c, i, y - h / 2, w, h); ctx.restore(); }
// ışık demetleri: (x, y) kaynağından yayılan, birbirine ters ağır ağır dönen iki kat
function isinlar(ctx, x, y, R, a, t, renk = '#ffe6ae') { if (a <= 0.01) return; const c = n => onbellek('isin' + renk + n, 700, 700, g => { const r = rastgele(31 + n * 9); g.translate(350, 350); g.filter = 'blur(5px)'; for (let i = 0; i < 22; i++) { const w = 0.03 + r() * 0.09, q = 0.16 + r() * 0.34; g.rotate(6.283 / 22 + (r() - 0.5) * 0.12); const l = g.createRadialGradient(0, 0, 10, 0, 0, 345); l.addColorStop(0, rgba(renk, q)); l.addColorStop(0.4, rgba(renk, q * 0.5)); l.addColorStop(1, rgba(renk, 0)); g.fillStyle = l; g.beginPath(); g.moveTo(0, 0); g.lineTo(345 * Math.cos(-w), 345 * Math.sin(-w)); g.lineTo(345 * Math.cos(w), 345 * Math.sin(w)); g.fill(); } }); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const [n, s, q] of [[0, 0.035, 1], [1, -0.05, 0.8]]) { ctx.save(); ctx.globalAlpha = Math.min(1, a * q); ctx.translate(x, y); ctx.rotate(t * s + n); ctx.drawImage(c(n), -R, -R, 2 * R, 2 * R); ctx.restore(); } ctx.restore(); }
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0, d0 = 0] = L[i], [b, x1, y1, z1, d1 = 0] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: Math.exp(kar(Math.log(z0), Math.log(z1), e)), don: kar(d0, d1, e) }; };
const isikHale = (ctx, x, y, r, a, renk = '#fff0c4') => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, renk, a); ctx.restore(); };
const kararti = (ctx, a, renk = '12,6,24') => { if (a <= 0.005) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${renk},${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);

// ---- açılış kancası: BASLIK = { satir: [[metin, boy, vurgu?, t0?], ...], y, son }
function baslik(ctx, t) {
  const B = BASLIK, a = 1 - yumusak(aralik(t, B.son - 0.42, B.son - 0.02)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; let y = B.y;
  B.satir.forEach(([m, boy, vur, t0 = 0], i) => { const p = t0 > 0 ? yumusak(aralik(t, t0 - 0.08, t0 + 0.24)) : 1; if (i) y += (boy + B.satir[i - 1][1]) * 0.53; if (p <= 0) return; ctx.save(); ctx.globalAlpha = a * p; ctx.translate(540, y + 16 * (1 - p)); const z = 1 + 0.02 * Math.sin(p * Math.PI) * (t0 > 0 ? 1 : 0); ctx.scale(z, z); ctx.font = `900 ${boy}px ${YAZI_TIPI}`; { const w = ctx.measureText(m).width; if (w > 940) ctx.scale(940 / w, 940 / w); } ctx.shadowColor = 'rgba(30,14,40,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 7; ctx.strokeStyle = '#3d2347'; ctx.lineWidth = boy * 0.19; ctx.strokeText(m, 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = vur ? '#ffd05a' : '#fffaf2'; ctx.fillText(m, 0, 0); ctx.restore(); }); ctx.restore();
}
// ---- kapanış: içten bir davet + TAKİP ET. KAP = { t0, y, satir: [[metin, boy, vurgu?], ...], ren: [üst, alt], el }
const hapYol = (c, w, h) => { c.beginPath(); c.roundRect(-w, -h, 2 * w, 2 * h, h); };
const kapBas = (t, a) => { const u = (t - a) / 0.42; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 1.5; };      // parmağın düğmeye bir dokunuşu
function kapKalp(c, x, y, s, renk, a, don = 0) { if (a <= 0 || s <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(don); c.scale(s, s); c.beginPath(); c.moveTo(0, 0.9); c.bezierCurveTo(-1.5, -0.1, -0.95, -1.05, -0.3, -0.92); c.quadraticCurveTo(-0.06, -0.86, 0, -0.56); c.quadraticCurveTo(0.06, -0.86, 0.3, -0.92); c.bezierCurveTo(0.95, -1.05, 1.5, -0.1, 0, 0.9); c.closePath(); c.fillStyle = renk; c.fill(); c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-0.46, -0.5, 0.18, 0.11, -0.7, 0, 7); c.fill(); c.restore(); }
function tonla(ctx, s) {                  // [renk, güç]: yumuşak ışık filtresi | sayı: tarihî sepya (geçmişi anlatan sahneler)
  if (Array.isArray(s)) { if (!s[1]) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgba(s[0], s[1]); ctx.fillRect(0, 0, W, H); ctx.restore(); return; }
  if (!(s > 0.01)) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(178,138,88,${s})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(120,84,50,${s * 0.35})`; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function tonDegeri() { return ['#ffc59a', 0.08]; }
function kapanisYazi(ctx, t) {
  const K = KAP, t0 = K.t0; if (t < t0) return; ctx.save(); ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const n = K.satir.length, tL = t0 + 0.3 * n + 0.35;
  hale(ctx, 540, K.y + 150, 700, K.gece ? '#241a4c' : '#fff6e4', (K.gece ? 0.5 : 0.44) * yumusak(aralik(t, t0, t0 + 1.4)));
  let y = K.y; K.satir.forEach(([m, boy, vur], i) => {      // kelimeler sırayla, yumuşak bir sıçrayışla gelir
    const W_ = m.split(' '); ctx.font = `900 ${boy}px ${YAZI_TIPI}`; const top = ctx.measureText(m).width, bos = ctx.measureText(' ').width; let x = 540 - top / 2; W_.forEach((k, j) => { const w = ctx.measureText(k).width, d = t0 + 0.3 * i + 0.13 * j, p = aralik(t, d, d + 0.5), e = yumusak(p), z = 0.72 + 0.28 * e + 0.07 * Math.sin(Math.PI * p); if (p > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, e * 1.4); ctx.translate(x + w / 2, y + 30 * (1 - e)); ctx.scale(z, z); ctx.shadowColor = 'rgba(30,14,40,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 7; ctx.strokeStyle = '#3d2347'; ctx.lineWidth = boy * 0.19; ctx.strokeText(k, 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = vur ? '#ffd05a' : '#fffaf2'; ctx.fillText(k, 0, 0); ctx.restore(); } x += w + bos; });
    y += (boy + (K.satir[i + 1] ? K.satir[i + 1][1] : boy)) * 0.54; });
  const k = yumusak(aralik(t, tL, tL + 0.55)), Y = y + 74, D = [tL + 1.15, tL + 1.85], bas = Math.max(kapBas(t, D[0]), kapBas(t, D[1])); if (k <= 0) { ctx.restore(); return; }
  const w = 402, h = 100, R = K.ren || ['#ff7a8a', '#f0436a'];
  for (const d of [...D, tL + 3.2]) { const u = (t - d - 0.18) / 0.95; if (u <= 0 || u >= 1) continue; ctx.save(); ctx.translate(540, Y); ctx.strokeStyle = rgba('#ffffff', 0.8 * (1 - u) ** 1.4); ctx.lineWidth = 13 * (1 - u) + 2; hapYol(ctx, w + 120 * u, h + 92 * u); ctx.stroke(); ctx.restore(); }
  ctx.save(); const sic = 1 + 0.1 * Math.sin(Math.PI * aralik(t, tL, tL + 0.55)), nf = 1 + 0.014 * Math.sin((t - t0) * 2.8) * k - 0.055 * bas; ctx.translate(540, Y + 7 * bas); ctx.scale((0.6 + 0.4 * k) * sic * nf, (0.6 + 0.4 * k) * sic * nf); ctx.globalAlpha = k;
  ctx.save(); ctx.shadowColor = rgba(R[1], 0.6); ctx.shadowBlur = 44 - 18 * bas; ctx.shadowOffsetY = 18 - 11 * bas; hapYol(ctx, w, h); ctx.fillStyle = R[1]; ctx.fill(); ctx.restore();
  hapYol(ctx, w + 11, h + 11); ctx.fillStyle = '#fffaf2'; ctx.fill(); hapYol(ctx, w, h); const g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, R[0]); g.addColorStop(1, R[1]); ctx.fillStyle = g; ctx.fill();
  ctx.save(); hapYol(ctx, w, h); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(0, -h * 0.98, w * 0.98, h * 0.92, 0, 0, 7); ctx.fill(); const s = ((t - tL - 0.75) % 2.3) / 1.0; if (t > tL + 0.75 && s < 1) { const X = kar(-620, 620, s), q = ctx.createLinearGradient(X - 120, 0, X + 120, 40); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,0.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = q; ctx.fillRect(-660, -140, 1320, 280); } if (bas > 0) { ctx.fillStyle = `rgba(255,255,255,${0.2 * bas})`; ctx.fillRect(-660, -140, 1320, 280); } ctx.restore();
  // artı → dokununca kalbe dönüşen simge
  const kv = yumusak(aralik(t, D[0] + 0.16, D[0] + 0.5)), ix = -292; ctx.beginPath(); ctx.arc(ix, 0, 64, 0, 7); ctx.fillStyle = '#fffaf2'; ctx.fill(); if (kv < 1) { ctx.save(); ctx.translate(ix, 0); ctx.rotate(kv * 1.6); ctx.globalAlpha = k * (1 - kv); ctx.strokeStyle = R[1]; ctx.lineWidth = 19; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-31, 0); ctx.lineTo(31, 0); ctx.moveTo(0, -31); ctx.lineTo(0, 31); ctx.stroke(); ctx.restore(); } if (kv > 0) kapKalp(ctx, ix, 5, (38 + 9 * Math.sin(Math.PI * kv) + 2.6 * Math.sin(t * 5)) * kv, R[1], k * kv);
  ctx.font = `900 122px ${YAZI_TIPI}`; ctx.fillStyle = 'rgba(110,10,50,0.35)'; ctx.fillText('TAKİP ET', 72, 14); ctx.fillStyle = '#ffffff'; ctx.fillText('TAKİP ET', 72, 7); ctx.restore();
  // düğmeye dokunan el (sağ alttan gelir; kolu karakterin kıyafetinden)
  const e = yumusak(aralik(t, tL + 0.5, tL + 1.12)); if (e > 0 && K.el) { const B = 128, a0 = -0.5, bx = kar(1300, 806, e), by = kar(Y + 540, Y + 182, e) - 42 * bas + 5 * Math.sin(t * 2.2), KE = KARAKTER[K.el], y1 = 0.44 * B; katman(ctx, c => { c.translate(bx, by); c.rotate(a0 - 0.04 * bas); c.lineJoin = 'round'; elCiz(c, KE, B * 1.34, [0, 0], 1, 'isaret', t, 0); c.strokeStyle = KONTUR; c.lineWidth = 6.5; const g = c.createLinearGradient(-0.6 * B, 0, 0.6 * B, 0), R0 = KE.ust.renk; g.addColorStop(0, hexKar(R0, '#ffffff', 0.18)); g.addColorStop(0.45, R0); g.addColorStop(1, hexKar(R0, '#3a2030', 0.28)); c.fillStyle = g; c.beginPath(); c.moveTo(-0.44 * B, y1); c.bezierCurveTo(-0.54 * B, 1.6 * B, -0.5 * B, 3.4 * B, 0.1 * B, 7.5 * B); c.lineTo(2.2 * B, 7.0 * B); c.bezierCurveTo(1.0 * B, 3.6 * B, 0.58 * B, 1.8 * B, 0.46 * B, y1 - 0.02 * B); c.closePath(); c.fill(); c.stroke(); c.save(); c.clip(); c.strokeStyle = 'rgba(60,34,50,0.24)'; c.lineWidth = 5; for (const [q, w] of [[1.3, 0.3], [2.1, 0.1], [2.9, 0.4]]) { c.beginPath(); c.moveTo(-0.6 * B, q * B); c.quadraticCurveTo((w - 0.2) * B, (q + 0.35) * B, w * B, (q + 0.12) * B); c.stroke(); } c.restore(); c.fillStyle = KE.ust.bant || KE.ust.sirma || '#ffffff'; c.beginPath(); c.moveTo(-0.49 * B, y1 - 0.06 * B); c.quadraticCurveTo(0, y1 + 0.10 * B, 0.51 * B, y1 - 0.08 * B); c.lineTo(0.55 * B, y1 + 0.34 * B); c.quadraticCurveTo(0, y1 + 0.52 * B, -0.54 * B, y1 + 0.36 * B); c.closePath(); c.fill(); c.stroke(); }, () => { }); }
  for (const d of D) { const u = (t - d - 0.16) / 1.15; if (u <= 0 || u >= 1) continue; const r = rastgele(Math.round(d * 100)); for (let i = 0; i < 16; i++) { const an = -Math.PI * r(), m = (170 + 330 * r()) * Math.pow(u, 0.55), b = 13 + 17 * r(), c = ['#ff6f8c', '#ffd05a', '#fffaf2', '#ff9d6e'][i % 4]; kapKalp(ctx, 540 + Math.cos(an) * m * 1.25, Y - 30 + Math.sin(an) * m * 0.72 + 210 * u * u, b, c, (1 - u) ** 0.7, Math.sin(i + u * 5) * 0.5); } }
  ctx.restore();
}

const bagdas = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { bagdas: true }; return p; };
const otur = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 5.3 * R * c; p.bacak = { oturma: true }; return p; };

const plan = (a, b, kam, ciz, o = {}) => Object.assign({ a, b, kam, ciz }, o);
const gc = (t, a, b) => yumusak(aralik(t, a, b));
function dur(x, zemin, R, t, faz, c = 1) { const p = kisi(x, zemin, R, t, faz, c); p.y = zemin - 5.86 * R * c; p.agiz = { acik: 0, gulum: 0.4 }; p.elTipA = p.elTipB = 'yumruk'; p.elA = [-1.05, 2.9]; p.elB = [1.05, 2.9]; return p; }
// yakın plan: başın ortası (x, y)
const bust = (x, y, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = y + R + 0.3 * R * c; return p; };
const cokmus = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.3 * R * c; p.bacak = { diz: true }; return p; };
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const dua = (p, k = 0) => { p.elA = [-0.5, 1.0 + k]; p.elB = [0.5, 1.0 + k]; p.dirA = [-1.36, 1.86 + k * 0.5]; p.dirB = [1.36, 1.86 + k * 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(16); p.elAciB = derece(-16); return p; };   // avuçlar göğe açık
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const elde = (x, y, s, o = {}) => (g, B) => torbaCiz(g, x * B, y * B, s * B / 100, o);
// ortak çizim yardımcıları (yedi video): bulanık arka planlar, duruşlar, sayaç
const K0 = { hx: 540, hy: 960, sx: 540, sy: 960, z: 1 };
const IGA = { sol: true, a: 0.3, b: 0.3, isik: '#ffc070', golge: '#3a1c4c' }, IGG = { sol: false, a: 0.2, b: 0.42, isik: '#a8c0ff', golge: '#0e0a34' }, IGM = { sol: false, a: 0.3, b: 0.36, isik: '#ffb860', golge: '#120c38' }, IGP = { sol: false, a: 0.24, b: 0.3, isik: '#ffe0c0', golge: '#2a2448' };
const bulB = (ctx, ad, ciz, px, hx, hy, z) => bulanik(ctx, 'ba' + ad + px + '_' + hx + '_' + hy + '_' + z, ciz, px, hx, hy, z);
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.3); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const sandG = (g, K, x, z, R, t, f, fn) => temel(g, K, otur(x, z, R, t, f), x, z, R * 1.5, t, f, p => { p.elA = [-0.62, 2.35]; p.elB = [0.62, 2.35]; fn && fn(p); });
// çocuk: ayakları tam zemine basar (kisiG'nin boy ayarlı hâli)
const cocG = (g, K, x, z, R, t, f, fn) => temel(g, K, dur(x, z, R, t, f, K.cocuk), x, z, R * 1.6 * K.cocuk, t, f, fn);
const yuruS = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.6, 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z - 5 * Math.abs(Math.sin(t * 3.0 + f)), R, faz: t * 3.0 + f, har: 0.45, egim: 0.9 * Math.sin(t * 3.0 + f), basEgim: 0, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o), t); };
const yurOn = (g, K, x, z, R, t, f, hz, fn) => { const s = Math.sin(t * hz + f); return kisiG(g, K, x, z - 6 * Math.abs(s) * hz / 5, R, t, f, p => { yuz(p, 'acik', [0, -0.05], 0.6, 0, 0.3); p.egim = 1.4 * s; p.elA = [-1.02, 2.5 + 0.16 * s]; p.elB = [1.02, 2.5 - 0.16 * s]; if (fn) fn(p, s); }); };
const duaG = (g, K, x, z, R, t, f) => { const p = duada(g, K, x, z, R, t, f); insanCiz(g, K, p, t); return p; };
const seccG = (g, x, z, s = 1) => { golge(g, x, z - 30 * s, 250 * s, 0.24); seccade(g, x, z - 120 * s, z + 60 * s, 170 * s, 250 * s); };
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

// yatağın başında bekleyen yakın: önce umutla bakar, sonra başını öne eğer (v)
function ayakta(g, K, x, z, R, t, faz, v, yon = -1) { golge(g, x, z + 4, R * 1.7, 0.4); const p = dur(x, z, R, t, faz, K.cocuk || 1); yuz(p, v > 0.6 ? 'kapali' : 'acik', [yon * 0.7, 0.6], 0.7 + 0.25 * v, 0, 0.1 - 0.3 * v); p.don = yon * 0.35; p.basEgim = yon * (4 + 6 * v); el(p, [-0.34, 1.9], [0.34, 1.9], 46, -46); nefes(p, t); insanCiz(g, K, p, t); return p; }

const BASLIK = { satir: [['Bindiğin bu uçak', 88], ['NEREYE GİDİYOR?', 108, 1]], y: 190, son: 3.4 };
const KAP = { t0: 59.8, y: 236, satir: [['Yolculuk var, geç kalma', 80], ['bizimle hazırlan', 100, 1]], ren: ['#ff8a92', '#e04a66'], el: 'kabin' };
const SAYAC = [[20.4, 22.5, '108.000', 'km / saat', 60]];

// Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir. Ağızlar anlatım sırasında kapalıdır; herkes yalnız kendi sözünde konuşur.
const GUN = { sol: true, a: 0.2, b: 0.12, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.2, b: 0.28, isik: '#ffdca8', golge: '#1c2450' }, AKS = { sol: false, a: 0.24, b: 0.16, isik: '#ffd9a0', golge: '#4a3060' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.4, 820, '#fff0c8'); havadaToz(ctx, t, 22, 0.55); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#ffe0ac'), TOZ = (ctx, t) => havadaToz(ctx, t, 30, 0.7, '#fff0c0');
const ara = (A, B, k) => A.map((v, i) => kar(v, B[i], k));
const avucAc = (p, k = 0) => { p.elA = [-0.5, 1.15 + k]; p.elB = [0.5, 1.15 + k]; p.dirA = [-1.36, 1.92 + k * 0.5]; p.dirB = [1.36, 1.92 + k * 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(16); p.elAciB = derece(-16); return p; };
const arkaDur = (g, K, x, z, R, t, f = 0, o = {}) => { golge(g, x, z + 4, R * 1.7 * (K.cocuk || 1), 0.32); return arkaKisi(g, K, Object.assign({ x, zemin: z, R, faz: 0, har: 0, egim: 0.4 * Math.sin(t * 0.8 + f), basEgim: 1.4 * Math.sin(t * 0.6 + f), elA: [-0.98, 2.95], elB: [0.98, 2.95] }, o), t); };
const duada = (g, K, x, z, R, t, f, gz = 'kapali', bak = [0, 0], gulum = 0.4, ek = 0) => { golge(g, x, z + 6, R * 1.66 * (K.cocuk || 1), 0.34); const p = cokmus(x, z, R, t, f, K.cocuk || 1); yuz(p, gz, bak, 0.5, 0, gulum); p.basEgim = ek + 1.5 * Math.sin(t * 0.9 + f); avucAc(p, 0.04 * Math.sin(t * 1.4 + f)); nefes(p, t, 1.4); return p; };
const nurYer = (ctx, x, y, w, a) => { if (a <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, w, '#fff0bc', a); ctx.restore(); };
const isikTane = (ctx, t, x, y, n, h, w, a, renk = '#ffe6a4') => { if (a <= 0.01) return; for (let i = 0; i < n; i++) { const v = (t * 0.17 + i / n) % 1, X = x + w * Math.sin(i * 2.4) * (0.35 + 0.65 * v) + 18 * Math.sin(t * 1.3 + i), Y = y - h * v; parilti(ctx, X, Y, 9 + (i % 4) * 5, a * Math.sin(Math.PI * v), renk); } };
const kalpUcus = (ctx, t, x, y, n, a, w = 70, h = 230) => { if (a <= 0.01) return; for (let i = 0; i < n; i++) { const v = (t * 0.3 + i / n) % 1; ctx.save(); ctx.globalAlpha = a * Math.sin(Math.PI * v); kalpCiz(ctx, x + w * Math.sin(i * 2.2 + t * 0.8) * v, y - h * v, 11 + 4 * (i % 3), ['#f27a92', '#ffb0a0', '#ffd08a'][i % 3]); ctx.restore(); } };
// iki nokta arasında akan ışık taneleri ve yapraklar (dua, söz, sevgi)
const isikAkis = (ctx, t, P0, P1, bom, n, a, yaprak = 0) => { if (a <= 0.01) return; const M = [(P0[0] + P1[0]) / 2, Math.min(P0[1], P1[1]) - bom], B = v => [kar(kar(P0[0], M[0], v), kar(M[0], P1[0], v), v), kar(kar(P0[1], M[1], v), kar(M[1], P1[1], v), v)]; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round'; for (const [w, q] of [[34, 0.1], [14, 0.2]]) { ctx.strokeStyle = `rgba(255,224,150,${q * a})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...P0); ctx.quadraticCurveTo(...M, ...P1); ctx.stroke(); } ctx.restore(); for (let i = 0; i < n; i++) { const v = (t * 0.32 + i / n) % 1, [X, Y] = B(v), s = a * Math.sin(Math.PI * v), dy = 16 * Math.sin(i * 2.1 + t * 2); if (yaprak && i % 2) { ctx.save(); ctx.globalAlpha *= s; tacYaprak(ctx, X, Y + dy, 17, t * 1.4 + i, Math.sin(t * 2 + i), i % 4 === 1 ? '#ffc2cc' : '#fff0b8'); ctx.restore(); } else parilti(ctx, X, Y + dy, 12 + (i % 3) * 5, s, '#ffe9a8'); } };
const kusSuru = (ctx, t, t0, y, n = 5) => { for (let i = 0; i < n; i++) kus(ctx, 120 + i * 180 + 34 * (t - t0), y - (i % 2) * 74 - 12 * (t - t0), 0.62, t, i * 1.2); };
const kisiG = (g, K, x, z, R, t, f, fn) => { golge(g, x, z + 4, R * 1.6, 0.34); const p = dur(x, z, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const bustG = (g, K, x, y, R, t, f, fn) => { const p = bust(x, y, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const oturG = (g, K, x, z, R, t, f, fn) => { golge(g, x, z + 4, R * 1.9, 0.34); const p = bagdas(x, z, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const kon = (p, t, L, gulum = 0.2) => { p.agiz = soz(t, L, { acik: 0, gulum }); };
const acEl = (p, k, d = 0) => { p.elA = ara([-0.95, 2.6], [-2.0, 1.5 + d], k); p.elB = ara([0.95, 2.6], [2.0, 1.5 + d], k); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-44 * k); p.elAciB = derece(44 * k); };
const bas2 = (p, k, t, u = 0) => { p.elA = ara([-0.95, 2.6], [-0.92, -1.72 + u], k); p.elB = ara([0.95, 2.6], [0.92, -1.72 + u], k); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(34 * k); p.elAciB = derece(-34 * k); };
const kalpEl = (p, k) => { p.elA = ara([-0.95, 2.6], [0.05, 1.25], k); p.elTipA = 'acik'; p.elAciA = derece(62 * k); };
const ARKA = K => Object.assign({}, K, { modern: false });
const YLC = KARAKTER.yolcu, HST = KARAKTER.hostes, KBN = KARAKTER.kabin, NNE = KARAKTER.nine, UST = KARAKTER.usta, DDE = KARAKTER.dede, HNM = KARAKTER.hanim, CCK = KARAKTER.coc, KZC = KARAKTER.kiz, SOR = KARAKTER.sor, BBA = KARAKTER.baba, ANH = KARAKTER.ana, HMS = KARAKTER.hemsire, SLT = KARAKTER.sultan, SLA = ARKA(SLT);
const IGK = { sol: false, a: 0.24, b: 0.28, isik: '#fff4dc', golge: '#1c2448' }, NURI = { sol: false, a: 0.32, b: 0.36, isik: '#fff0c0', golge: '#2a2048' };
// kabinin uzak sıraları (duran resim); d -1: yolcunun yanı boş kalsın diye yakın sırayı içermez
const UZAK = [[0.31, -1, 1, DDE, 1], [0.31, -1, 0, HNM, 2], [0.31, 1, 0, UST, 3], [0.31, 1, 1, NNE, 4], [0.42, -1, 1, NNE, 5], [0.42, -1, 0, UST, 6], [0.42, 1, 0, HNM, 7], [0.42, 1, 1, DDE, 8], [0.57, -1, 1, HNM, 9], [0.57, -1, 0, SOR, 10], [0.57, 1, 0, DDE, 11], [0.57, 1, 1, UST, 12], [0.77, -1, 1, UST, 13], [0.77, -1, 0, NNE, 14], [0.77, 1, 0, SOR, 15], [0.77, 1, 1, HNM, 16]];
const kabinDolu = (ctx, t, k, o) => { kabinY(ctx, t, k, o); uzakYolcu(ctx, k, 'hep', UZAK); };
// havada süzülen kişi: dönerek, ağır ağır
const suzulen = (g, K, x, y, R, a, t, f, o = {}) => { g.save(); g.translate(x, y); g.rotate(a); const c = K.cocuk || 1, p = dur(0, 4.4 * R, R, t, f, K.cocuk); yuz(p, o.goz || 'genis', [0, 0.4], 1, -0.6, -0.3); const s = Math.sin(t * 2.4 + f); p.elA = [-1.5, 0.2 + 0.3 * s]; p.elB = [1.5, 0.2 - 0.3 * s]; p.elTipA = p.elTipB = 'acik'; insanCiz(g, K, p, t); g.restore(); };

const CEKIMLER = [
  // 1. kabin: yolcu koltuğunda
  plan(0, 1.34, (u, t) => kamYol(t, [[-0.3, 540, 960, 1.0], [2.0, 500, 990, 1.1]]), (ctx, t, u, k) => {
    kabinDolu(ctx, t, k); isikli(ctx, g => { yolcuY(g, HNM, 1.06, 1, 0, t, 2, p => { p.don = 0.4; yuz(p, 'mutlu', [0.4, 0], 0.6, 0, 0.6); }); yolcuY(g, YLC, 1.06, -1, 0, t, 0.3, p => { yuz(p, 'acik', [0.3 * Math.sin(t * 1.4), -0.1], 0.8, 0, 0.8); }); }, IGK); yakinToz(ctx, t, k, '#fff4e0', 0.24, 12);
  }, { renk: 'gun' }),
  // 2. cam kenarında bulutları seyreder
  plan(1.34, 2.6, (u, t) => kamYol(t, [[0.9, 560, 960, 1.0], [3.1, 600, 940, 1.09]]), (ctx, t, u, k) => {
    camKY(ctx, t, k); isikli(ctx, g => bustG(g, YLC, 270, 1130, 176, t, 0.3, p => { p.don = 0.9; yuz(p, 'acik', [0.9, -0.3], 0.9, 0, 0.9); p.basEgim = 4; }), { sol: false, a: 0.34, b: 0.3, isik: '#eaf6ff', golge: '#28305c' }); yakinToz(ctx, t, k, '#ffffff', 0.26, 12);
  }, { renk: 'gun', gec: { tip: 'suzul', s: 0.7 } }),
  // 3. ön kapı açılır
  plan(2.6, 3.84, (u, t) => kamYol(t, [[2.2, 540, 1010, 1.12], [4.3, 540, 1000, 1.0]]), (ctx, t, u, k) => {
    kapiKY(ctx, t, k, { ac: aralik(t, 2.75, 3.7) }); isikli(ctx, g => { arkaDur(g, HST, 180, 1760, 116, t, 1, { basEgim: 4, elB: [1.35, 1.5], elA: [-0.95, 2.8] }); }, IGK); yakinToz(ctx, t, k, '#ffffff', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'suzul', s: 0.7 } }),
  // 4. uçak havadayken bulut basamaklarından yolcu alır
  plan(3.84, 6.1, (u, t) => kamYol(t, [[3.4, 600, 960, 0.98], [6.6, 520, 960, 1.1]]), (ctx, t, u, k) => {
    bulutDeniz(ctx, t, k); kat(ctx, k, 1, c => ucakY(c, 1110, 800 + 8 * Math.sin(t * 1.1), 1.12, t, { a: 1 })); isikli(ctx, g => { const L = [NNE, KZC, SOR, HNM, CCK, DDE]; for (let i = 0; i < 7; i++) { const v = ((t - 3.4) * 0.24 + i / 7) % 1, K = L[i % 6], x = kar(110, 470, v), y = kar(1420, 905, yumusak(v)) , a = Math.min(1, v * 6) * Math.min(1, (1 - v) * 9); g.save(); g.globalAlpha *= a; bulutDs(g, x, y + 14, 0.32, 0.95, 'gun', 1 + i % 4); const p = dur(x, y - 6 * Math.abs(Math.sin(t * 4 + i)), 25, t, i, K.cocuk); yuz(p, 'mutlu', [0.5, -0.4], 0.7, 0, 0.7); p.don = 0.6; p.elA = [-0.95, 2.4]; p.elB = [0.95, 2.4]; insanCiz(g, K, p, t); g.restore(); } }, IG.gun); isikTane(ctx, t, 300, 1200, 10, 420, 240, 0.6); yakinToz(ctx, t, k, '#ffffff', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.8 } }),
  // 5. öteki kapı da açılır; yolcu irkilir
  plan(6.1, 7.34, (u, t) => kamYol(t, [[5.7, 540, 960, 1.0], [7.8, 540, 940, 1.12]]), (ctx, t, u, k) => {
    kabinDolu(ctx, t, k, { kapi: aralik(t, 6.2, 7.1) }); isikli(ctx, g => bustG(g, YLC, 300, 1150, 150, t, 0.3, p => { const q = gc(t, 6.4, 6.9); p.don = 0.8 * q; yuz(p, q > 0.4 ? 'genis' : 'acik', [0.9 * q, -0.2 * q], 1, -0.6 * q, 0.4 - 0.9 * q); p.basEgim = -4 * q; p.elB = ara([0.95, 2.4], [0.55, 1.25], q); p.elTipB = 'acik'; }), IGK); yakinToz(ctx, t, k, '#eaf6ff', 0.28, 12);
  }, { renk: 'gun', gec: { tip: 'suzul', s: 0.75 } }),
  // 6. arka kapıdan sırayla aşağı bırakılanlar, bulutların içine
  plan(7.34, 9.36, (u, t) => kamYol(t, [[6.9, 540, 900, 1.08], [9.8, 540, 1000, 1.0]]), (ctx, t, u, k) => {
    bulutDeniz(ctx, t, k, { v: 'aksam', alt: 0 }); kat(ctx, k, 1, c => ucakY(c, -20, 660 + 8 * Math.sin(t * 1.1), 1.08, t, { b: 1 })); isikli(ctx, g => { const L = [DDE, UST, HNM, SOR, NNE]; for (let i = 0; i < 6; i++) { const v = ((t - 6.9) * 0.23 + i / 6) % 1, y = 670 + 1180 * v * (0.35 + 0.65 * v), x = 545 + 210 * v + 30 * Math.sin(v * 7 + i), a = Math.min(1, v * 14) * Math.min(1, (1 - v) * 4); g.save(); g.globalAlpha *= a; suzulen(g, L[i % 5], x, y, 25 + 9 * v, 0.5 * Math.sin(v * 5 + i * 2), t, i); g.restore(); } }, IGA); for (const [d, y, s, n, L] of [[0.6, 1660, 2.1, 5, 560], [0.95, 1840, 3.0, 4, 800]]) kat(ctx, k, d, c => { for (let i = 0; i < n; i++) { const P = n * L, X = ((i * L - t * 110 * (0.6 + d)) % P + P) % P - L; bulutDs(c, X, y + 40 * Math.sin(i * 2.3), s, 1, 'aksam', 1 + i % 4); } }); yakinToz(ctx, t, k, '#ffe0c0', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.8 } }),
  // 7. hostes koridorda gülümseyerek gelir
  plan(9.36, 10.64, (u, t) => kamYol(t, [[8.9, 540, 960, 1.0], [11.1, 540, 1000, 1.08]]), (ctx, t, u, k) => {
    kabinDolu(ctx, t, k, { kapi: 1 }); const s = kar(0.62, 0.96, gc(t, 9.1, 10.7)); isikli(ctx, g => { yurOn(g, HST, 540, kbY(s, 700), 92 * s, t, 0, 5, p => { yuz(p, 'mutlu', [-0.2, 0], 0.7, 0, 1); p.elA = [-0.5, 1.5]; p.elB = [0.5, 1.5]; }); tabletY(g, 540, kbY(s, 700) - 392 * s, 0.62 * s, 0, t); yolcuY(g, HNM, 1.12, 1, 0, t, 2, p => { yuz(p, 'mutlu', [-0.2, 0.6], 0.6, 0, 0.6); }); yolcuY(g, YLC, 1.12, -1, 0, t, 0.3, p => { p.don = 0.4; yuz(p, 'genis', [0.8, -0.1], 1, -0.5, -0.4); }); }, IGK); yakinToz(ctx, t, k, '#fff4e0', 0.24, 12);
  }, { renk: 'gun', gec: { tip: 'suzul', yon: -1, s: 0.75 } }),
  // 8. "Buyurun efendim, tabletiniz."
  plan(10.64, 13.86, (u, t) => kamYol(t, [[10.2, 540, 1010, 1.02], [12.0, 540, 1000, 1.08], [14.3, 540, 1040, 1.16]]), (ctx, t, u, k) => {
    bulB(ctx, 'kabin', g => { kabinY(g, 0, K0, { kapi: 1 }); }, 9, 540, 900, 1.1); isikli(ctx, g => { bustG(g, HST, 750, 1030, 156, t, 1, p => { p.don = -0.5; yuz(p, t % 2.4 < 1 ? 'mutlu' : 'acik', [-0.6, 0.2], 0.8, 0, 1); kon(p, t, [[10.68, 13.5]], 0.9); p.basEgim = -4 + 2 * Math.sin(t * 2.2); p.elA = hedef(p, 1, 640, 1300); p.elTipA = 'yumruk'; p.elB = [0.95, 2.4]; }); bustG(g, YLC, 285, 1100, 146, t, 0.3, p => { const s = Math.sin(t * 1.7); p.don = 0.5; yuz(p, 'genis', [s > 0 ? 0.8 : 0.4, s > 0 ? -0.1 : 0.8], 1, -0.6, -0.3); p.basEgim = 3; p.elA = [-0.95, 2.4]; p.elB = [0.5, 1.7]; p.elTipB = 'acik'; }); tabletY(g, 520, 1290, 0.98, -0.07 + 0.02 * Math.sin(t * 2), t); }, IGK); yakinToz(ctx, t, k, '#fff4e0', 0.24, 12);
  }, { renk: 'gun', gec: { tip: 'iceri', p: [540, 960], g: 0.3, s: 0.75 } }),
  // 9. elinde tablet, aklı açık kapıda
  plan(13.86, 16.1, (u, t) => kamYol(t, [[13.4, 540, 1020, 1.0], [16.6, 540, 1000, 1.12]]), (ctx, t, u, k) => {
    kapiKY(ctx, t, k, { ac: 1 }); isikli(ctx, g => { const L = [UST, NNE, DDE]; for (let i = 0; i < 3; i++) { const v = ((t - 13.6) * 0.3 + i / 3) % 1; if (v > 0.86) continue; const x = kar(960, 560, v), a = Math.min(1, v * 6) * Math.min(1, (0.86 - v) * 9); g.save(); g.globalAlpha *= a; arkaKisi(g, L[i], { x, zemin: kar(1650, 1590, v) - 5 * Math.abs(Math.sin(t * 4 + i)), R: 74, faz: t * 4 + i, har: 0.4, egim: 0, basEgim: 4, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, t); g.restore(); } bustG(g, YLC, 330, 1070, 160, t, 0.3, p => { const s = t > 15.05 ? Math.sin((t - 15.05) * 7.5) : 0; p.don = s * 0.5; yuz(p, 'genis', [t < 15 ? 0.6 : 0, t < 15 ? -0.3 : 0], 1, -0.8, -0.6); p.basEgim = 5 * s; p.elA = [-0.55, 1.75]; p.elB = [0.55, 1.75]; p.elTipA = p.elTipB = 'yumruk'; }); tabletY(g, 330, 1360, 0.9, 0.04, t); }, { sol: false, a: 0.34, b: 0.3, isik: '#eaf6ff', golge: '#1c2448' }); yakinToz(ctx, t, k, '#ffffff', 0.3, 14);
  }, { renk: 'soguk', gec: { tip: 'suzul', s: 0.8 } }),
  // 10. gözümüzü açtık: dünyadaki ilk yüzler
  plan(16.1, 18.26, (u, t) => kamYol(t, [[15.7, 540, 960, 1.12], [18.7, 540, 960, 1.0]]), (ctx, t, u, k) => {
    bulB(ctx, 'bahar', g => tepeDs(g, 0, K0, { v: 'safak', ren: CCK_ }), 10, 540, 700, 1.3); isinlar(ctx, 540, 260, 1200, 0.5, t, '#fff4d0'); isikli(ctx, g => { bustG(g, BBA, 760, 830, 168, t, 1, p => { p.don = -0.4; yuz(p, t % 2.7 < 1.5 ? 'mutlu' : 'acik', [-0.4, 0.8], 0.8, 0, 1); p.basEgim = -8; }); bustG(g, ANH, 340, 880, 168, t, 0.2, p => { p.don = 0.4; yuz(p, t % 3 < 1.2 ? 'acik' : 'mutlu', [0.4, 0.8], 0.9, 0, 1); p.basEgim = 8; }); }, NURI); tacYaprakDus(ctx, t, 14); yakinToz(ctx, t, k, '#fff4d8', 0.4, 18);
  }, { renk: 'nur', gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => gozKapak(ctx, gc(t, 16.2, 17.3)) }),
  // 11. bindirildiğimiz uçak: Dünya
  plan(18.26, 19.98, (u, t) => kamYol(t, [[17.8, 540, 960, 1.0], [20.4, 540, 960, 1.1]]), (ctx, t, u, k) => {
    uzayY(ctx, t, k, 70); kat(ctx, k, 0.8, c => dunyaY(c, 560, 930, 400, t)); const q = gc(t, 18.4, 19.9), b = kar(-2.5, -0.5, q); ctx.save(); ctx.translate(560 + Math.cos(b) * 560, 930 + Math.sin(b) * 420); ctx.rotate(b + Math.PI / 2 + 0.1); ctx.scale(-1, 1); ucakY(ctx, 0, 0, 0.13, t, {}); ctx.restore(); yakinToz(ctx, t, k, '#cfe0ff', 0.3, 14);
  }, { renk: 'gece', gec: { tip: 'isik', p: [540, 900], s: 1.0 } }),
  // 12. saatte 108 bin kilometre
  plan(19.98, 22.62, (u, t) => kamYol(t, [[19.6, 540, 960, 1.06], [23.0, 560, 960, 1.0]]), (ctx, t, u, k) => {
    uzayY(ctx, t, k, kar(200, 620, gc(t, 20.0, 21.0))); const x = kar(620, 480, gc(t, 19.9, 22.8)); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 26; i++) { const v = (t * 1.3 + i * 0.137) % 1, y = 950 + (i % 13 - 6) * 44, w = 260 + 300 * ((i * 0.37) % 1), X = x + 200 + 700 * v, a = 0.32 * Math.sin(Math.PI * v), g = ctx.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, `rgba(150,205,255,${a})`); g.addColorStop(1, 'rgba(150,205,255,0)'); ctx.fillStyle = g; ctx.fillRect(X, y, w, 5 + 6 * ((i * 0.61) % 1)); } ctx.restore(); dunyaY(ctx, x, 950 + 5 * Math.sin(t * 9), 300, t, 0.3); yakinToz(ctx, t, k, '#cfe0ff', 0.3, 14);
  }, { renk: 'gece', gec: { tip: 'suzul', yon: -1, s: 0.8 } }),
  // 13. dakikalar akar: gün batımında kum saati
  plan(22.62, 24.52, (u, t) => kamYol(t, [[22.2, 540, 1060, 1.0], [25.0, 540, 1050, 1.1]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); golge(ctx, 730, 1690, 220, 0.4); isikli(ctx, g => { kumSaatiD(g, 730, 1330, 2.5, 0.35 + 0.16 * (t - 22.4), t); arkaDur(g, YLC, 300, 1720, 112, t, 0, { basEgim: 5, elA: [-0.98, 2.9], elB: [0.98, 2.9] }); }, IGA); guzYel(ctx, t, 12, 0.6); yakinToz(ctx, t, k, '#ffc890', 0.36, 16);
  }, { renk: 'altin', gec: { tip: 'isik', p: [540, 950], s: 0.95 } }),
  // 14. bir gün onun da kolundan tutulur
  plan(24.52, 27.44, (u, t) => kamYol(t, [[24.1, 540, 1100, 1.0], [27.9, 540, 1060, 1.14]]), (ctx, t, u, k) => {
    kapiKY(ctx, t, k, { ac: 1, v: 'aksam' }); const q = gc(t, 24.8, 26.8); isikli(ctx, g => { const x = kar(640, 560, q), z = kar(1850, 1770, q); arkaKisi(g, YLC, { x, zemin: z, R: 118, faz: t * 3, har: 0.2 * (1 - q), egim: -2 * q, basEgim: 5, elA: [-1.0, 2.5], elB: [1.0, 2.9] }, t); arkaKisi(g, KBN, { x: x - 300, zemin: z + 20, R: 122, faz: t * 3 + 1, har: 0.2 * (1 - q), egim: 2, basEgim: 4, elA: [-0.98, 2.9], elB: [1.75, 1.3] }, t); }, { sol: false, a: 0.36, b: 0.36, isik: '#ffd8a0', golge: '#241a48' }); yakinToz(ctx, t, k, '#ffe0b8', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'suzul', s: 0.85 } }),
  // 15. "Ben kimim? Nereden geldim?"
  plan(27.44, 29.98, (u, t) => kamYol(t, [[27.0, 540, 1010, 1.02], [30.4, 540, 980, 1.12]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gece' }); isikli(ctx, g => bustG(g, YLC, 540, 1120, 158, t, 0.3, p => { yuz(p, 'acik', [0.2 * Math.sin(t), -0.8], 1, -0.5, 0); kon(p, t, [[27.78, 28.86], [29.0, 29.86]], 0); p.basEgim = -5 + 2 * Math.sin(t * 1.2); p.elB = [0.35, 0.95]; p.elTipB = 'acik'; p.elAciB = derece(-30); p.elA = [-0.95, 2.4]; }), IGG); yakinToz(ctx, t, k, '#c8d4ff', 0.36, 18);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.9 } }),
  // 16. "Nereye gideceğim? Şu kapıdan atılanları neden atıyorlar?"
  plan(29.98, 32.62, (u, t) => kamYol(t, [[29.5, 540, 1000, 1.0], [33.0, 540, 1000, 1.12]]), (ctx, t, u, k) => {
    kabinY(ctx, t, k, { kapi: 1, v: 'aksam' }); uzakYolcu(ctx, k, 'hep', UZAK); isikli(ctx, g => { const v = ((t - 29.8) * 0.36) % 1, a = Math.min(1, v * 5) * Math.min(1, (1 - v) * 5); g.save(); g.globalAlpha *= a; arkaKisi(g, DDE, { x: 540, zemin: kbY(kar(0.46, 0.24, v), 700), R: 92 * kar(0.46, 0.24, v), faz: t * 5, har: 0.4, egim: 0, basEgim: 4, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, t); g.restore(); bustG(g, YLC, 310, 1120, 156, t, 0.3, p => { const s = Math.sin(t * 2.1); p.don = 0.6 + 0.2 * s; yuz(p, 'genis', [0.8, 0], 1, -0.7, -0.3); kon(p, t, [[30.02, 30.9], [30.98, 32.56]], -0.2); p.basEgim = 3 * s; p.elB = ara([0.95, 2.2], [1.45, 0.55 + 0.05 * s], gc(t, 30.6, 31.2)); p.elTipB = 'isaret'; p.elAciB = derece(40); p.elA = [-0.95, 2.4]; }); }, IGK); yakinToz(ctx, t, k, '#ffe8c8', 0.26, 12);
  }, { renk: 'gun', gec: { tip: 'suzul', s: 0.8 } }),
  // 17. demesi gerekmez mi? herkes ekrana dalmış, yalnız o ayakta
  plan(32.62, 34.88, (u, t) => kamYol(t, [[32.2, 540, 940, 1.1], [35.3, 540, 980, 1.0]]), (ctx, t, u, k) => {
    kabinDolu(ctx, t, k, { kapi: 1, v: 'aksam' }); isikli(ctx, g => { kisiG(g, YLC, 540, 1560, 98, t, 0.3, p => { const s = Math.sin(t * 1.6); yuz(p, 'acik', [0.7 * s, 0], 1, -0.7, -0.4); p.don = 0.4 * s; p.basEgim = 5 * s; p.elA = [-1.3, 1.45]; p.elB = [1.3, 1.45]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-44); p.elAciB = derece(44); }); for (const [K, d, f] of [[UST, -1, 1], [HNM, 1, 2]]) { yolcuY(g, K, 1.24, d, 0, t, f, p => { yuz(p, 'yari', [0, 0.9], 0.4, 0, 0.7); p.basEgim = 6; p.elA = [-0.52, 1.6]; p.elB = [0.52, 1.6]; }); const [x, z] = KOLT(1.24, d, 0); tabletY(g, x, z - 372, 0.72, 0, t + f); } }, IGK); yakinToz(ctx, t, k, '#ffe8c8', 0.26, 12);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.8 } }),
  // 18. "Hemşerim, nereden bindin?" "Bilmiyorum."
  plan(34.88, 39.3, (u, t) => kamYol(t, [[34.4, 540, 1060, 1.0], [37.0, 540, 1050, 1.08], [39.8, 540, 1030, 1.16]]), (ctx, t, u, k) => {
    pistY(ctx, t, k, { v: 'safak' }); isikli(ctx, g => { kisiG(g, SOR, 300, 1690, 124, t, 1, p => { const s = Math.sin(t * 3); p.don = 0.7; yuz(p, 'acik', [0.7, 0], 0.9, 0, 0.6); kon(p, t, [[34.94, 37.16], [37.88, 38.82]], 0.5); p.basEgim = 3 * s * (t < 36.9 || (t > 37.8 && t < 38.5) ? 1 : 0.2); p.elB = [1.1, 1.35 + 0.08 * s]; p.elTipB = 'acik'; p.elAciB = derece(40); }); kisiG(g, YLC, 760, 1700, 122, t, 0.3, p => { const a = gc(t, 37.0, 37.25) * (1 - gc(t, 37.65, 37.9)) + gc(t, 38.7, 38.95); p.don = -0.6; yuz(p, a > 0.4 ? 'genis' : 'acik', [-0.7 * (1 - a), -0.3 * a], 1, -0.6 * a, -0.2); kon(p, t, [[37.2, 37.52], [38.88, 39.22]], -0.2); p.basEgim = 6 * a; p.elA = ara([-0.95, 2.4], [-1.4, 1.2], a); p.elB = ara([0.95, 2.4], [1.4, 1.2], a); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-46 * a); p.elAciB = derece(46 * a); }); }, IGP); yakinToz(ctx, t, k, '#fff0d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'isik', p: [540, 960], s: 0.95 } }),
  // 19. böyle birini hastane bahçesine götürürler
  plan(39.3, 41.8, (u, t) => kamYol(t, [[38.9, 540, 1040, 1.0], [42.3, 520, 1060, 1.1]]), (ctx, t, u, k) => {
    okulDs(ctx, t, k, { v: 'gun', ad: 'HASTANE', kantin: 0 }); isikli(ctx, g => { const X = kar(700, 610, gc(t, 39.2, 42.0)); yurOn(g, YLC, X, 1640, 104, t, 0, 4, p => { yuz(p, 'acik', [0.5 * Math.sin(t * 1.4), -0.6], 1, -0.5, 0.1); p.basEgim = 5 * Math.sin(t * 1.4); }); yurOn(g, HMS, X + 225, 1650, 100, t, 1.4, 4, p => { p.don = -0.5; yuz(p, 'mutlu', [-0.6, 0], 0.7, 0, 0.8); p.elA = [-1.2, 1.8]; p.elTipA = 'acik'; }); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.28, 12);
  }, { renk: 'gun', gec: { tip: 'suzul', s: 0.85 } }),
  // 20. dünyanın sultanı da olsan
  plan(41.8, 43.52, (u, t) => kamYol(t, [[41.4, 540, 1040, 1.0], [44.0, 540, 1000, 1.12]]), (ctx, t, u, k) => {
    tahtDY(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { sandG(g, SLT, 540, 1420, 104, t, 0.2, p => { yuz(p, 'acik', [0, 0.1], 0.6, 0.2, 0.3); tacli(p); p.elA = [-1.2, 1.75]; p.elB = [1.2, 1.75]; p.elTipA = p.elTipB = 'yumruk'; }); for (const [x, s] of [[190, 0.9], [890, 0.94]]) sandikCiz(g, x, 1690, s, { ac: 1 }); }, IGA); yakinToz(ctx, t, k, '#ffd890', 0.36, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.85 } }),
  // 21. toprağın altı: taht boş, yapraklar düşer
  plan(43.52, 45.72, (u, t) => kamYol(t, [[43.1, 540, 1060, 1.12], [46.2, 540, 1080, 1.0]]), (ctx, t, u, k) => {
    kabristanB(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { golge(g, 540, 1650, 210, 0.4); mezarTasB(g, 540, 1650, 1.7, 0, 1); g.save(); g.translate(660, 1690); g.rotate(0.24); tacY(g, 78); g.restore(); }, IGA); guzYel(ctx, t, 18, 0.8); sisKat(ctx, t, 1700, 160, 0.4, '#e8c8b8', 14); yakinToz(ctx, t, k, '#ffc890', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'yaprak', s: 1.0 } }),
  // 22. hepsine veda: sultan tacını bırakıp yürür
  plan(45.72, 48.16, (u, t) => kamYol(t, [[45.3, 540, 1080, 1.0], [48.6, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    tahtDY(ctx, t, k, { v: 'aksam' }); const q = gc(t, 45.6, 48.4); isikli(ctx, g => { g.save(); g.translate(540, 1258); tacY(g, 84); g.restore(); yuruS(g, SLA, kar(560, 900, q), kar(1600, 1800, q), kar(100, 126, q), t, 0.4, { basEgim: 7, elA: [-0.98, 2.9], elB: [0.98, 2.9] }); }, IGA); kararti(ctx, 0.14 * q, '30,14,40'); guzYel(ctx, t, 10, 0.5); yakinToz(ctx, t, k, '#ffd0a0', 0.32, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.9 } }),
  // 23. sultanlığın sonu: toprağa düşen taç
  plan(48.16, 49.72, (u, t) => kamYol(t, [[47.7, 540, 1130, 1.04], [50.2, 540, 1180, 1.2]]), (ctx, t, u, k) => {
    bulB(ctx, 'kabir', g => kabristanB(g, 0, K0, { v: 'aksam' }), 7, 540, 1050, 1.25); const v = Math.min(1, aralik(t, 48.1, 48.85)), y = kar(700, 1405, v * v), z = v >= 1 ? 26 * Math.abs(Math.sin((t - 48.85) * 9)) * Math.exp(-(t - 48.85) * 5) : 0; kat(ctx, k, 1, c => { c.fillStyle = gradD(c, 1420, 2100, [[0, '#8a6244'], [0.3, '#6a4632'], [1, '#3a2620']]); c.beginPath(); c.moveTo(-330, 1520); c.quadraticCurveTo(540, 1360, 1410, 1520); c.lineTo(1410, 2200); c.lineTo(-330, 2200); c.fill(); const r = rastgele(5); for (let i = 0; i < 200; i++) { const x = -200 + r() * 1500, Y = 1470 + r() * 560; c.fillStyle = i % 2 ? 'rgba(30,16,14,0.3)' : 'rgba(220,170,120,0.2)'; c.beginPath(); c.ellipse(x, Y, 6 + 16 * r(), 3 + 6 * r(), 0, 0, 7); c.fill(); } }); isikli(ctx, g => { golge(g, 540, 1450, 250 * v, 0.5 * v); g.save(); g.translate(540, y + 118 - z); g.rotate(0.13 * v); tacY(g, 170); g.restore(); }, IGA); if (v >= 1) for (let i = 0; i < 6; i++) { const e = Math.min(1, (t - 48.85) * 1.4); isikHale(ctx, 540 + (i - 2.5) * 110 * (0.6 + e), 1440 - 30 * e, 80, 0.22 * (1 - e), '#e8c8a0'); } guzYel(ctx, t, 10, 0.6); yakinToz(ctx, t, k, '#ffc890', 0.32, 14);
  }, { renk: 'altin', gec: { tip: 'suzul', s: 0.8 } }),
  // 24. uçaktan ayrılınca: bulutların içinden ışığa
  plan(49.72, 52.2, (u, t) => kamYol(t, [[49.3, 540, 900, 1.0], [52.7, 540, 980, 1.12]]), (ctx, t, u, k) => {
    bulutDeniz(ctx, t, k, { v: 'safak', alt: 0 }); isinlar(ctx, 540, 1700, 1500, 0.6, t, '#fff4d0'); for (let i = 0; i < 9; i++) { const v = ((t - 49) * 0.42 + i / 9) % 1, s = 0.8 + 1.5 * ((i * 0.37) % 1); bulutDs(ctx, (i * 311) % 1300 - 100, 2100 - 2500 * v, s, 0.85, 'safak', 1 + i % 4); } isikli(ctx, g => suzulen(g, YLC, 540 + 26 * Math.sin(t * 1.2), 930 + 20 * Math.sin(t * 0.9), 92, 0.16 * Math.sin(t * 1.1), t, 0.3, { goz: 'acik' }), NURI); isikHale(ctx, 540, 1900, 900, 0.7 * gc(t, 50.4, 52.2), '#fff6da'); yakinToz(ctx, t, k, '#ffffff', 0.4, 20);
  }, { renk: 'nur', gec: { tip: 'bulut', s: 1.1 } }),
  // 25. hesap diyarı: uçsuz bucaksız meydan, tek ışık
  plan(52.2, 55.16, (u, t) => kamYol(t, [[51.8, 540, 960, 1.0], [55.6, 540, 940, 1.1]]), (ctx, t, u, k) => {
    mahserS(ctx, t, k, { kor: 0, cen: 0.6 }); isikli(ctx, g => arkaDur(g, YLC, 540, 1720, 112, t, 0, { basEgim: 7, elA: [-0.98, 2.9], elB: [0.98, 2.9] }), NURI); sisKat(ctx, t, 1500, 160, 0.5, '#ffe6c8', 12); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'nur', gec: { tip: 'isik', p: [540, 1200], s: 1.1 } }),
  // 26. hazırlık: seher vakti seccadede dua
  plan(55.16, 57.4, (u, t) => kamYol(t, [[54.7, 540, 1080, 1.0], [57.9, 540, 1100, 1.12]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak' }); isikli(ctx, g => { seccG(g, 540, 1730, 1.15); duaG(g, YLC, 540, 1720, 122, t, 0.3); }, NURI); isikTane(ctx, t, 540, 1420, 14, 560, 240, 0.8); yakinToz(ctx, t, k, '#fff4d0', 0.4, 18);
  }, { renk: 'nur', gec: { tip: 'sis', s: 0.95 } }),
  // 27. aklın gereği: bavula iyilik nuru dolar
  plan(57.4, 59.3, (u, t) => kamYol(t, [[57.0, 540, 1150, 1.02], [59.8, 540, 1140, 1.1]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', ren: CCK_ }); isikli(ctx, g => { kisiG(g, NNE, 790, 1680, 114, t, 1, p => { p.don = -0.5; yuz(p, 'mutlu', [-0.5, 0], 0.7, 0, 1); p.elA = hedef(p, 1, 600, 1330); p.elTipA = 'acik'; }); kisiG(g, YLC, 400, 1690, 124, t, 0.3, p => { p.don = 0.4; yuz(p, t % 2.4 < 1.2 ? 'mutlu' : 'acik', [0.6, 0], 0.8, 0, 1); p.elB = hedef(p, 1, 560, 1340); p.elTipB = 'acik'; p.elA = hedef(p, 1, 270, 1520); p.elTipA = 'yumruk'; }); bavulT(g, 262, 1530, 1.0); }, NURI); isikTane(ctx, t, 262, 1540, 14, 620, 170, 0.9); hale(ctx, 262, 1600, 200, '#ffe08a', 0.4); tacYaprakDus(ctx, t, 12); yakinToz(ctx, t, k, '#fff4d0', 0.4, 18);
  }, { renk: 'nur', gec: { tip: 'suzul', s: 0.85 } }),
  // 28. kapanış: yolcular yan yana; TAKİP ET
  plan(59.3, 67, (u, t) => kamYol(t, [[58.9, 540, 1050, 1.08], [65.6, 540, 1040, 1.0]]), (ctx, t, u, k) => {
    pistY(ctx, t, k, { v: 'safak' }); isikli(ctx, g => { kisiG(g, NNE, 175, 1740, 108, t, 1.4, p => { p.don = 0.3; yuz(p, t % 3.4 < 1.7 ? 'acik' : 'mutlu', [0.2, 0], 0.7, 0, 0.9); kalpEl(p, 1); }); kisiG(g, YLC, 385, 1764, 118, t, 0.3, p => { yuz(p, t % 3.1 < 1.5 ? 'mutlu' : 'acik', [0, 0], 0.8, 0, 1); p.elA = [-0.95, 2.4]; p.elB = ara([0.95, 2.4], [1.45, -0.3 + 0.12 * Math.sin(t * 6)], gc(t, 60.0, 60.5) * (1 - gc(t, 62.4, 62.9))); p.elTipB = 'acik'; p.elAciB = derece(12); }); cocG(g, KZC, 590, 1776, 134, t, 2.2, p => { yuz(p, t % 2.9 < 1.4 ? 'mutlu' : 'acik', [0, -0.1], 0.8, 0, 1); p.basEgim = -4 + 1.5 * Math.sin(t * 1.3); }); }, NURI); kusSuru(ctx, t, 59.2, 560, 5); yakinToz(ctx, t, k, '#fff4d8', 0.36, 16);
  }, { renk: 'nur', gec: { tip: 'isik', p: [540, 960], s: 1.0 } }),
];


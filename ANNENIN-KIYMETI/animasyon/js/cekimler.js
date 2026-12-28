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
// ışık demetleri: (x, y) kaynağından yayılan, birbirine ters ağır ağır dönen iki kat
function isinlar(ctx, x, y, R, a, t, renk = '#ffe6ae') { if (a <= 0.01) return; const c = n => onbellek('isin' + renk + n, 700, 700, g => { const r = rastgele(31 + n * 9); g.translate(350, 350); g.filter = 'blur(5px)'; for (let i = 0; i < 22; i++) { const w = 0.03 + r() * 0.09, q = 0.16 + r() * 0.34; g.rotate(6.283 / 22 + (r() - 0.5) * 0.12); const l = g.createRadialGradient(0, 0, 10, 0, 0, 345); l.addColorStop(0, rgba(renk, q)); l.addColorStop(0.4, rgba(renk, q * 0.5)); l.addColorStop(1, rgba(renk, 0)); g.fillStyle = l; g.beginPath(); g.moveTo(0, 0); g.lineTo(345 * Math.cos(-w), 345 * Math.sin(-w)); g.lineTo(345 * Math.cos(w), 345 * Math.sin(w)); g.fill(); } }); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const [n, s, q] of [[0, 0.035, 1], [1, -0.05, 0.8]]) { ctx.save(); ctx.globalAlpha = Math.min(1, a * q); ctx.translate(x, y); ctx.rotate(t * s + n); ctx.drawImage(c(n), -R, -R, 2 * R, 2 * R); ctx.restore(); } ctx.restore(); }
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0, d0 = 0] = L[i], [b, x1, y1, z1, d1 = 0] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: Math.exp(kar(Math.log(z0), Math.log(z1), e)), don: kar(d0, d1, e) }; };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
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
const comel = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { cok: true }; return p; };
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
// dert bulutu: gri, küçük, ince yağmurlu
const dertB = (ctx, x, y, s, t, a = 1) => { if (a <= 0.01) return; const B = onbellek('dertB', 460, 300, g => { for (const [c, dy, q] of [['#4c4862', 22, 1], ['#6e6a86', 8, 0.98], ['#9a96ae', -8, 0.8], ['#c4c0d2', -24, 0.5]]) { g.filter = `blur(${c === '#4c4862' ? 5 : 8}px)`; g.fillStyle = c; for (const [X, Y, r] of [[120, 170, 48], [180, 130, 62], [250, 116, 70], [318, 142, 56], [360, 176, 42], [240, 176, 70], [170, 182, 50], [310, 182, 48]]) { g.beginPath(); g.arc(230 + (X - 230) * (0.8 + 0.2 * q), Y + dy, r * q, 0, 7); g.fill(); } } g.filter = 'none'; }); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + 6 * Math.sin(t * 1.6 + x)); ctx.scale(s, s); ctx.strokeStyle = 'rgba(120,140,190,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const v = (t * 0.9 + i * 0.37) % 1, X = -105 + i * 42; ctx.globalAlpha = a * Math.sin(Math.PI * v) * 0.8; ctx.beginPath(); ctx.moveTo(X, 60 + 80 * v); ctx.lineTo(X - 4, 80 + 80 * v); ctx.stroke(); } ctx.globalAlpha = a; ctx.drawImage(B, -230, -160); ctx.restore(); };
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

const BASLIK = { satir: [['Annenin kıymetini', 96], ['NE ZAMAN ANLARSIN?', 92, 1]], y: 190, son: 3.0 };
const KAP = { t0: 35.8, y: 236, satir: [['Aklına annen geldiyse', 80], ['bizden ayrılma', 106, 1]], ren: ['#ff8a92', '#e04a66'], el: 'buyuk' };
const SAYAC = [];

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
const NURI = { sol: false, a: 0.32, b: 0.36, isik: '#fff0c0', golge: '#2a2048' };
const ANG = KARAKTER.anneG, ANY = KARAKTER.anneY, CCK = KARAKTER.cocuk, GNK = KARAKTER.genc, BYK = KARAKTER.buyuk, AR1 = KARAKTER.ark1, AR2 = KARAKTER.ark2, AR3 = KARAKTER.ark3, KZN = KARAKTER.kiz;
const koltG = (g, K, x, z, R, t, f, fn) => temel(g, K, otur(x, z, R, t, f, K.cocuk || 1), x, z, R * 1.3, t, f, p => { p.elA = [-0.55, 2.2]; p.elB = [0.55, 2.2]; fn && fn(p); });
const cocG = (g, K, x, z, R, t, f, fn) => temel(g, K, dur(x, z, R, t, f, K.cocuk), x, z, R * 1.6 * K.cocuk, t, f, fn);
const yuruS = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.6 * (K.cocuk || 1), 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z - 5 * Math.abs(Math.sin(t * 3.0 + f)), R, faz: t * 3.0 + f, har: 0.45, egim: 0.9 * Math.sin(t * 3.0 + f), basEgim: 0, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o), t); };
const yurOn = (g, K, x, z, R, t, f, hz, fn) => { const s = Math.sin(t * hz + f); return temel(g, K, dur(x, z - 6 * Math.abs(s), R, t, f, K.cocuk || 1), x, z, R * 1.6 * (K.cocuk || 1), t, f, p => { p.egim = 1.4 * s; p.elA = [-1.02, 2.55 + 0.14 * s]; p.elB = [1.02, 2.55 - 0.14 * s]; fn && fn(p); }); };
const gz = (t, a = 'acik') => t % 3.4 < 0.14 ? 'kapali' : a;
const cicekU = (ctx, t, n = 14) => guzYel(ctx, t, n, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']);
const bahceBul = (ctx, v = 'safak') => bulB(ctx, 'bh' + v, g => tepeDs(g, 0, K0, { v }), 7, 560, 1000, 1.14);
// yan yana sarılan anne ile yetişkin evladı: önce oğul, üstüne anne çizilir
const sarilA = (g, Kan, Kev, x, z, R, t) => { const ox = x - 0.8 * R, ax = x + 0.78 * R; temel(g, Kev, dur(ox, z - 8, R * 1.06, t, 0.3), ox, z - 8, R * 1.6, t, 0.3, p => { yuz(p, 'mutlu', [0.4, 0.4], 0.6, 0, 1); p.basEgim = 12 + 1.2 * Math.sin(t * 0.9); p.egim = 3; p.elA = [-0.85, 2.4]; p.elB = hedef(p, 1, ax, z - 3.7 * R); }); const P = temel(g, Kan, dur(ax, z, R * 0.96, t, 1.2), ax, z, R * 1.6, t, 1.2, p => { yuz(p, 'mutlu', [-0.4, -0.1], 0.6, 0, 1); p.basEgim = -12 + 1.2 * Math.sin(t * 0.9); p.egim = -3; p.elA = hedef(p, 1, x - 1.0 * R, z - 3.35 * R); p.elTipA = 'acik'; p.elB = [0.72, 2.7]; }); elCiz(g, Kev, R, [ax + 1.02 * R, z - 4.72 * R], 1, 'acik', t, derece(200)); return P; };
const yasR = (g, P, t, t0, yon = 1) => { const v = sinirla((t - t0) / 1.1, 0, 1); if (v <= 0 || v >= 1) return; const R = P.R, x = P.x + yon * 0.4 * R, y = P.y + (-0.8 + 0.6 * v * v) * R, r = 0.075 * R; g.save(); g.globalAlpha *= Math.min(1, v * 6, (1 - v) * 5); g.beginPath(); g.moveTo(x, y - 2.1 * r); g.quadraticCurveTo(x + r * 1.1, y - 0.4 * r, x + r, y + 0.2 * r); g.arc(x, y + 0.2 * r, r, 0, Math.PI); g.quadraticCurveTo(x - r * 1.1, y - 0.4 * r, x, y - 2.1 * r); boya(g, '#a8dcf8', KONTUR, 3.4); g.restore(); };
const comG = (g, K, x, z, R, t, f, fn) => temel(g, K, (K.etek ? comel : cokmus)(x, z, R, t, f, K.cocuk || 1), x, z, R * 1.6 * (K.cocuk || 1), t, f, fn);
const KISZ = ['#7a8cac', '#b4c4dc', '#e4edf8', '#ffffff'];

const CEKIMLER = [
  // 1. annenin kıymetini ne zaman anlarsın?
  plan(0, 2.62, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [3.2, 540, 1060, 1.08]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', ren: CCK_ }); isinlar(ctx, 540, 820, 1200, 0.5, t, '#fff0c8'); isikli(ctx, g => { const p = yurOn(g, ANG, 420, 1710, 118, t, 0.3, 4.2, p => { yuz(p, 'yari', [0.6, 0.6], 0.6, 0, 0.9); p.basEgim = 7; p.don = 0.3; p.elB = hedef(p, 1, 590, 1400); p.elTipB = 'yumruk'; }); yurOn(g, CCK, 735, 1740, 140, t, 1.1, 4.2, p => { yuz(p, (t + 1) % 3 < 1.4 ? 'mutlu' : 'acik', [-0.7, -0.7], 0.8, 0, 1); p.basEgim = -8; p.don = -0.3; p.elA = hedef(p, CCK.cocuk, 600, 1405); p.elTipA = 'yumruk'; }); }, NURI); cicekU(ctx, t, 16); yakinToz(ctx, t, k, '#fff0e0', 0.4, 18);
  }, { renk: 'altin' }),
  // 2. çocukken onu sadece annen sanırsın
  plan(2.62, 4.84, (u, t) => kamYol(t, [[2.2, 540, 1000, 1.0], [5.3, 540, 985, 1.08]]), (ctx, t, u, k) => {
    bahceBul(ctx); isikli(ctx, g => { bustG(g, ANG, 370, 850, 160, t, 0.3, p => { yuz(p, gz(t), [0.7, 0.7], 0.6, 0, 0.9); p.don = 0.35; p.basEgim = 8; p.elB = hedef(p, 1, 640, 1330); }); cocG(g, CCK, 800, 2010, 196, t, 1.1, p => { yuz(p, t > 3.8 ? 'mutlu' : 'genis', [-0.7, -0.8], 0.9, 0, 1); p.don = -0.35; p.basEgim = -9; }); }, NURI); cicekU(ctx, t, 10); yakinToz(ctx, t, k, '#fff0e0', 0.4, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 3. yemeğini yapan
  plan(4.84, 5.8, (u, t) => kamYol(t, [[4.4, 540, 1080, 1.0], [6.3, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { const q = gc(t, 4.8, 5.5), kx = kar(560, 660, q), ky = kar(1330, 1385, q); kisiG(g, ANG, 400, 1560, 116, t, 0.3, p => { yuz(p, 'yari', [0.6, 0.7], 0.6, 0, 0.9); p.don = 0.3; p.basEgim = 7; p.elA = [-0.5, 1.9]; p.elB = hedef(p, 1, kx, ky); }); cocG(g, CCK, 845, 1590, 172, t, 1.1, p => { yuz(p, 'genis', [-0.6, 0.6], 0.9, 0, 1); p.don = -0.3; p.basEgim = -4; p.elA = [-0.6, 1.6]; p.elB = [0.6, 1.6]; }); masaN(g, 540, 1720, 860); tencereN(g, 250, 1474, 0.92, t); kaseN(g, kx + 74, ky + 50, 1.0, t); elCiz(g, ANG, 116, [kx, ky], 1, 'acik', t, derece(80)); }, IG.gun || NURI); yakinToz(ctx, t, k, '#fff0e0', 0.3, 12);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.5 } }),
  // 4. üstünü örten
  plan(5.8, 6.8, (u, t) => kamYol(t, [[5.4, 540, 1100, 1.0], [7.3, 540, 1100, 1.05]]), (ctx, t, u, k) => {
    odaY(ctx, t, 0); isikli(ctx, g => { yatakS(g, 610, 1600, 800, '#c99a72'); uyuyanCocuk(g, CCK, 610, 1600, 800, 132, t, '#8fb6d8', '#fdf3dc', 0.7); comG(g, ANG, 868, 1735, 112, t, 0.4, p => { yuz(p, 'yari', [-0.7, 0.6], 0.6, 0, 0.9); p.don = -0.35; p.basEgim = -9; const q = gc(t, 5.8, 6.5); p.elA = hedef(p, 1, kar(745, 640, q), 1330); p.elTipA = 'acik'; p.elB = [0.5, 2.0]; }); }, IG.mum); kalpUcus(ctx, t, 420, 1080, 3, 0.7, 120, 200); kararti(ctx, 0.08);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.5 } }),
  // 5. sana kızan
  plan(6.8, 7.7, (u, t) => kamYol(t, [[6.4, 540, 1080, 1.0], [8.2, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { camurN(g, 700, 1770, 300); kisiG(g, ANG, 330, 1690, 118, t, 0.3, p => { yuz(p, 'acik', [0.7, 0.6], 0.7, 0.75, -0.2); p.don = 0.35; p.basEgim = 6 + 1.6 * Math.sin(t * 7); p.elA = hedef(p, 1, 215, 1330); p.elB = [1.25, 0.75 + 0.12 * Math.sin(t * 9)]; p.elTipB = 'isaret'; }); const p = cocG(g, CCK, 755, 1750, 150, t, 1.1, p => { yuz(p, 'yari', [-0.4, 0.8], 0.7, -0.8, -0.1); p.don = -0.2; p.basEgim = 6; p.elA = [-0.3, 2.1]; p.elB = [0.3, 2.1]; }); lekeN(g, p.x + 48, p.y + 190, 0.95); lekeN(g, p.x - 60, p.y + 236, 0.7); lekeN(g, p.x + 50, p.y + 28, 0.55); futbolTopu(g, 950, 1740, 50, 0.4); }, IG.gun || NURI); yakinToz(ctx, t, k, '#fff0e0', 0.3, 12);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.5 } }),
  // 6. seni koruyan
  plan(7.7, 8.78, (u, t) => kamYol(t, [[7.3, 540, 1080, 1.0], [9.3, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); kararti(ctx, 0.2, '30,40,80'); yagmurZ(ctx, t, 0.9, 90); isikli(ctx, g => { cocG(g, CCK, 760, 1745, 142, t, 1.1, p => { yuz(p, 'mutlu', [-0.5, -0.6], 0.8, 0, 0.9); p.basEgim = -8; }); kisiG(g, ANG, 370, 1720, 118, t, 0.3, p => { yuz(p, 'yari', [0.6, 0.6], 0.6, 0, 0.8); p.don = 0.3; p.basEgim = 8; p.elB = hedef(p, 1, 562, 1060); p.elTipB = 'yumruk'; p.elA = [-0.9, 2.5]; }); }, NURI); semsiye(ctx, 580, 420, 2.05, 0.03); elCiz(ctx, ANG, 118, [562, 1060], 1, 'yumruk', t, 0); yakinToz(ctx, t, k, '#dfe8ff', 0.24, 10);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.5 } }),
  // 7. yıllar geçer: dört mevsim, çocuk büyür
  plan(8.78, 10.1, (u, t) => kamYol(t, [[8.4, 540, 1080, 1.0], [10.6, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    for (const [m, a] of [[0, 0], [1, 9.05], [2, 9.4], [3, 9.75]]) { const q = m ? yumusak(gc(t, a - 0.2, a + 0.2)) : 1; if (q > 0 && !(m < 3 && t > [9.26, 9.61, 9.96][m])) { ctx.save(); ctx.globalAlpha *= q; kat(ctx, k, 1, c => c.drawImage(onbellek('mev' + m, 1320, 2400, g => { g.translate(120, 120); mevsimK(g, 0, K0, m); }), -120, -120)); ctx.restore(); } }
    isikli(ctx, g => { const a = gc(t, 9.1, 9.4), b = gc(t, 9.6, 9.9); if (a < 1) gorun(g, 1 - a, c => yuruS(c, CCK, 540, 1720, 150, t, 0.3)); if (a > 0 && b < 1) gorun(g, a * (1 - b), c => yuruS(c, GNK, 540, 1720, 108, t, 0.3)); if (b > 0) gorun(g, b, c => yuruS(c, BYK, 540, 1720, 118, t, 0.3)); }, NURI); if (t > 9.6) karK(ctx, t); else if (t > 9.2) guzYel(ctx, t, 16, 0.8);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 8. hayat seni yorar
  plan(10.1, 11.46, (u, t) => kamYol(t, [[9.7, 540, 1080, 1.0], [12.0, 540, 1090, 1.08]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'aksam', kay: 0 }); isikli(ctx, g => { bankS(g, 540, 1620, 760); koltG(g, BYK, 540, 1670, 126, t, 0.3, p => { yuz(p, 'yari', [0.1, 0.8], 0.6, -0.9, -0.5); p.agiz = { acik: 0, gulum: -0.5 }; p.basEgim = 6 + 1.5 * Math.sin(t * 1.4); p.egim = 3; }); bavulT(g, 850, 1530, 0.92); }, IGA); dertB(ctx, 540, 520, 0.66, t, gc(t, 10.3, 10.9)); yakinToz(ctx, t, k, '#ffc890', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 9. kimsenin seni koşulsuz sevmediğini fark edersin
  plan(11.46, 14.8, (u, t) => kamYol(t, [[11.0, 540, 1080, 1.0], [15.3, 540, 1060, 1.1]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'aksam', kay: 0 }); const q = gc(t, 12.5, 12.9), h = aralik(t, 12.5, 15.3); isikli(ctx, g => { [[AR1, 165, 1650, 106, 0.6, -1], [AR3, 900, 1650, 104, 1.8, 1]].forEach(([K, x, z, R, f, y]) => { if (q < 1) gorun(g, 1 - q, c => kisiG(c, K, x, z, R, t, f, p => { yuz(p, 'mutlu', [-y * 0.6, 0], 0.6, 0, 1); p.don = -y * 0.3; })); if (q > 0) gorun(g, q * (1 - 0.75 * gc(t, 13.8, 14.8)), c => yuruS(c, K, x + y * 60 * h, z - 130 * h, R * (1 - 0.26 * h), t, f)); }); kisiG(g, BYK, 530, 1720, 124, t, 0.3, p => { const s = gc(t, 12.9, 13.6), w = Math.sin((t - 12.6) * 1.8); yuz(p, t < 12.6 ? 'mutlu' : t < 13.9 ? 'genis' : 'yari', t < 12.6 ? [0, 0] : t < 13.9 ? [0.8 * w, 0] : [0, 0.7], 0.8, -0.9 * s, 0.8 - 1.4 * s); p.agiz = { acik: 0, gulum: 0.8 - 1.4 * s }; p.basEgim = t < 13.9 ? 5 * w * s : 7; const e = gc(t, 12.7, 13.2) * (1 - gc(t, 13.9, 14.5)); p.elB = ara([0.95, 2.6], [1.45, 0.9], e); p.elTipB = 'acik'; }); }, IGA); kararti(ctx, 0.16 * gc(t, 13.0, 14.6), '20,16,50'); yakinToz(ctx, t, k, '#ffc890', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 10. işte o gün anlarsın
  plan(14.8, 16.26, (u, t) => kamYol(t, [[14.4, 540, 1000, 1.0], [16.8, 540, 985, 1.08]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'aksam'); const q = gc(t, 15.0, 15.6); isikli(ctx, g => { const P = bustG(g, BYK, 540, 1000, 170, t, 0.3, p => { yuz(p, q < 0.5 ? 'yari' : 'genis', [0, -0.8 * q], 0.8, -0.5, 0.1 + 0.3 * q); p.basEgim = -4 * q; kalpEl(p, gc(t, 15.2, 15.7)); }); yasR(g, P, t, 15.5); }, IGA); dusBalon(ctx, 540, 455, 330, 215, 540, 800, q, g => { g.save(); g.beginPath(); g.ellipse(0, 0, 322, 208, 0, 0, 7); g.clip(); g.fillStyle = gradD(g, -210, 210, [[0, '#ffe3c0'], [1, '#fff6e0']]); g.fillRect(-330, -215, 660, 430); bustG(g, ANG, -80, 10, 84, t, 0.3, p => { yuz(p, 'mutlu', [0.5, 0.3], 0.6, 0, 1); p.basEgim = 6; }); cocG(g, CCK, 118, 520, 104, t, 1.1, p => { yuz(p, 'mutlu', [-0.5, -0.5], 0.8, 0, 1); p.basEgim = -8; }); g.restore(); }); yakinToz(ctx, t, k, '#ffd8a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 11. annen sana yemek yapmıyormuş
  plan(16.26, 18.22, (u, t) => kamYol(t, [[15.8, 540, 1080, 1.0], [18.8, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam' }); isikHale(ctx, 540, 1300, 620, 0.5, '#ffe0a0'); isikli(ctx, g => { kisiG(g, ANG, 330, 1560, 120, t, 0.3, p => { yuz(p, gz(t, 'yari'), [0.6, 0.6], 0.6, 0, 0.9); p.don = 0.3; p.basEgim = 8; p.elA = [-0.5, 1.9]; p.elB = [0.5, 1.75]; }); cocG(g, CCK, 800, 1590, 176, t, 1.1, p => { yuz(p, 'mutlu', [-0.4, 0.4], 0.9, 0, 1); p.don = -0.3; p.basEgim = -3 + 2 * Math.sin(t * 3); p.elA = [-0.6, 1.6]; p.elB = [0.6, 1.6]; }); masaN(g, 540, 1720, 860); }, IGA); const q = gc(t, 16.9, 17.8); isikHale(ctx, 540, 1400, 330 * q, 0.8 * q, '#ffe7a8'); kaseN(ctx, 540, 1462, 1.25, t, hexKar('#5fa8c0', '#f2c054', q)); isikTane(ctx, t, 540, 1420, 16, 520, 160, q, '#ffe9b0'); yakinToz(ctx, t, k, '#ffd8a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 12. ömrünü sana bölüyormuş
  plan(18.22, 20.64, (u, t) => kamYol(t, [[17.8, 540, 1080, 1.0], [21.2, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); const q = gc(t, 18.75, 19.3), h = yumusak(aralik(t, 19.4, 20.3)); isikHale(ctx, 430, 1180, 560, 0.55, '#ffe0a0'); isikli(ctx, g => { kisiG(g, ANG, 335, 1720, 124, t, 0.3, p => { yuz(p, gz(t, 'yari'), [0.6, 0.5], 0.6, 0, 0.9); p.don = 0.3; p.basEgim = 8; p.elA = hedef(p, 1, 268, 1360); p.elB = hedef(p, 1, kar(430, 560, h), kar(1360, 1345, h)); }); cocG(g, CCK, 800, 1750, 158, t, 1.1, p => { yuz(p, h > 0.5 ? 'mutlu' : 'genis', [-0.6, -0.3], 0.9, 0, 1); p.don = -0.3; p.basEgim = -6; const e = gc(t, 19.5, 20.0); const c = CCK.cocuk; p.elA = ara([-0.95, 2.4], hedef(p, c, 712, 1345), e); p.elB = ara([0.95, 2.4], hedef(p, c, 888, 1345), e); }); }, IGA); somunN(ctx, 350, 1330, 0.86, t, q, 345 * h, 6 * h - 70 * Math.sin(Math.PI * h)); elCiz(ctx, ANG, 124, [kar(258, 238, q), 1372], -1, 'acik', t, derece(-60)); isikAkis(ctx, t, [380, 1290], [760, 1330], 90, 12, h); isikTane(ctx, t, 540, 1500, 16, 900, 380, 0.5 + 0.5 * q, '#ffe9b0'); yakinToz(ctx, t, k, '#ffd8a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 13. anne evladına zaman vermez, ömründen verir
  plan(20.64, 24.98, (u, t) => kamYol(t, [[20.2, 540, 1080, 1.0], [25.5, 540, 1050, 1.09]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', agac: 0 }); isinlar(ctx, 540, 900, 1200, 0.4, t, '#fff0c8'); const v = aralik(t, 20.8, 24.6), a = gc(t, 21.7, 22.3), b = gc(t, 23.2, 23.8), y = gc(t, 22.9, 24.3); isikHale(ctx, 540, 900, 520, 0.5, '#ffe7a8'); golge(ctx, 540, 1690, 190, 0.3); isikli(ctx, g => { kumSaatiD(g, 545, 1290, 1.9, 0.12 + 0.72 * v, t); const fn = p => { yuz(p, gz(t, 'yari'), [0.7, 0.2], 0.6, 0, 0.9); p.don = 0.3; p.basEgim = 6; kalpEl(p, 1); }; if (y < 1) gorun(g, 1 - y, c => kisiG(c, ANG, 205, 1730, 108, t, 0.3, fn)); if (y > 0) gorun(g, y, c => kisiG(c, ANY, 205, 1730, 106, t, 0.3, fn)); const fc = p => { yuz(p, (t + 0.4) % 2.6 < 1.2 ? 'mutlu' : 'acik', [-0.6, 0], 0.8, 0, 1); p.don = -0.3; p.basEgim = -5; }; if (a < 1) gorun(g, 1 - a, c => cocG(c, CCK, 885, 1735, 142, t, 1.1, fc)); if (a > 0 && b < 1) gorun(g, a * (1 - b), c => kisiG(c, GNK, 888, 1735, 102, t, 1.1, fc)); if (b > 0) gorun(g, b, c => kisiG(c, BYK, 888, 1735, 112, t, 1.1, fc)); }, NURI); isikAkis(ctx, t, [240, 1330], [500, 1090], 110, 12, 0.95); isikAkis(ctx, t, [580, 1440], [850, 1330], 60, 12, 0.95); yakinToz(ctx, t, k, '#fff0d0', 0.38, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 14. bir gün herkes seni bırakabilir
  plan(24.98, 26.86, (u, t) => kamYol(t, [[24.6, 540, 1080, 1.0], [27.4, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'aksam' }); const h = aralik(t, 24.6, 27.4); isikli(ctx, g => { [[AR1, 560, 1400, 66, 0.6], [AR2, 700, 1440, 74, 2.6], [AR3, 850, 1480, 78, 1.8]].forEach(([K, x, z, R, f]) => gorun(g, 1 - 0.85 * gc(t, 25.7, 26.9), c => yuruS(c, K, kar(x, 540 + (x - 540) * 0.45, h), z - 190 * h, R * (1 - 0.42 * h), t, f))); arkaDur(g, BYK, 285, 1760, 122, t, 0.3, { basEgim: 5 + 1.5 * Math.sin(t), elA: [-0.9, 2.95], elB: [0.9, 2.95] }); }, IGA); kararti(ctx, 0.18 * gc(t, 25.2, 26.6), '20,16,50'); yakinToz(ctx, t, k, '#ffc890', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 15. annenin duası senden önce yürümeye devam eder
  plan(26.86, 30.5, (u, t) => kamYol(t, [[26.4, 540, 1080, 1.0], [31.0, 540, 1030, 1.12]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'aksam' }); const a = gc(t, 27.0, 27.6), h = yumusak(aralik(t, 27.2, 31.0)), dx = kar(560, 540, h), dy = kar(1090, 1000, h), ds = kar(0.95, 0.72, h), sz = kar(1430, 1300, h), sr = kar(70, 50, h), sx = kar(715, 640, h); yolIsikU(ctx, k, 0.2 + 0.8 * h, t); yolCicekN(ctx, t, 27.6, 0.34); duaN(ctx, dx, dy, ds, t, gc(t, 27.2, 27.8)); isikli(ctx, g => { yuruS(g, BYK, sx, sz, sr, t, 0.3, { basEgim: -2 }); kisiG(g, ANY, 270, 1770, 122, t, 1.2, p => { yuz(p, 'kapali', [0, -0.4], 0.6, 0, 0.7); p.basEgim = -3 + 1.2 * Math.sin(t * 0.9); avucAc(p, 0.04 * Math.sin(t * 1.4)); }); }, NURI); isikHale(ctx, 270, 1330, 260, 0.6 * a, '#fff0c0'); isikAkis(ctx, t, [285, 1310], [dx, dy], 90, 16, a); isikTane(ctx, t, 560, 1650, 14, 900, 380, h); yakinToz(ctx, t, k, '#ffe6b8', 0.4, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 16. annen hayattaysa
  plan(30.5, 31.62, (u, t) => kamYol(t, [[30.1, 540, 1060, 1.0], [32.2, 540, 1050, 1.06]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'safak' }); isikli(ctx, g => { kisiG(g, ANY, 540, 1700, 122, t, 1.2, p => { yuz(p, gz(t), [0.7, -0.1], 0.7, -0.2, 0.6); p.don = 0.3; p.basEgim = 4; p.elA = [-0.42, 1.5]; p.elB = [0.42, 1.5]; }); }, NURI); cicekU(ctx, t, 10); yakinToz(ctx, t, k, '#fff0d0', 0.38, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 17. bu videoyu izledikten sonra
  plan(31.62, 32.94, (u, t) => kamYol(t, [[31.2, 540, 1000, 1.0], [33.4, 540, 985, 1.06]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'gun'); isikli(ctx, g => { const q = gc(t, 32.4, 32.75); const P = bustG(g, BYK, 540, 850, 172, t, 0.3, p => { yuz(p, q > 0.5 ? 'genis' : 'yari', [0, kar(0.9, -0.2, q)], 0.8, kar(-0.5, 0, q), 0.3 + 0.7 * q); p.basEgim = kar(7, -3, q); p.elA = hedef(p, 1, 430, 1270); p.elB = hedef(p, 1, 640, 1270); }); yasR(g, P, t, 31.6); }, IG.gun || NURI); telefonG(ctx, 536, 1235, 2.0, 0); isikHale(ctx, 536, 1225, 260, 0.5, '#fff0c8'); kalpUcus(ctx, t, 536, 1150, 4, 0.9, 110, 240); elCiz(ctx, BYK, 172, [440, 1290], -1, 'yumruk', t, 0); elCiz(ctx, BYK, 172, [632, 1290], 1, 'yumruk', t, 0); yakinToz(ctx, t, k, '#fff0d0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 18. git, ona bir sarıl
  plan(32.94, 35.1, (u, t) => kamYol(t, [[32.5, 540, 1070, 1.0], [35.7, 540, 1040, 1.12]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'safak' }); const h = (1 - Math.pow(1 - aralik(t, 32.5, 33.55), 2.2)), q = gc(t, 33.45, 33.75); isinlar(ctx, 540, 820, 1200, 0.6 * q, t, '#fff0c8'); isikHale(ctx, 540, 1150, 560, 0.55 * q, '#fff0c8'); isikli(ctx, g => { if (q < 1) gorun(g, 1 - q, c => { kisiG(c, ANY, 660, 1730, 116, t, 1.2, p => { yuz(p, 'genis', [-0.7, -0.1], 0.8, -0.2, 1); p.don = -0.3; p.elA = ara([-0.95, 2.4], [-1.5, 1.1], h); p.elB = ara([0.95, 2.4], [1.4, 1.2], h); p.elTipA = p.elTipB = 'acik'; }); yurOn(c, BYK, kar(-90, 420, h), 1722, 122, t, 0.3, 8, p => { yuz(p, 'mutlu', [0.8, 0], 0.7, 0, 1); p.don = 0.4; p.egim = 3; p.elB = [1.45, 1.1]; p.elTipB = 'acik'; p.elA = [-1.2, 1.5]; }); }); if (q > 0) gorun(g, q, c => { const P = sarilA(c, ANY, BYK, 540, 1730, 120, t); yasR(c, P, t, 34.0, -1); }); }, NURI); kalpUcus(ctx, t, 540, 960, 7, 0.95 * q, 200, 330); isikTane(ctx, t, 540, 1650, 16, 1000, 380, q); cicekU(ctx, t, 14); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // kapanış: annenin yanında toplanan aile
  plan(35.1, 41.3, (u, t) => kamYol(t, [[34.6, 540, 1080, 1.0], [41.3, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', ren: CCK_ }); isinlar(ctx, 540, 900, 1400, 0.4, t, '#fff0c8'); isikli(ctx, g => { [[AR3, 630, 1745, 100, 2.4], [BYK, 180, 1760, 108, 0.3], [ANY, 405, 1770, 104, 1.2]].forEach(([K, x, z, R, f]) => kisiG(g, K, x, z, R, t, f, p => { yuz(p, (t + f) % 3.4 < 1.8 ? 'mutlu' : 'acik', [K === BYK ? 0.5 : K === ANY ? 0 : -0.5, 0], 0.7, 0, 1); p.basEgim = (K === BYK ? 5 : K === ANY ? 0 : -5) + 2 * Math.sin(t * 0.9 + f); if (K === ANY) { p.elA = [-0.45, 1.5]; p.elB = [0.45, 1.5]; } })); buketN(g, 392, 1410, 0.92, 0.04 * Math.sin(t)); elCiz(g, ANY, 104, [392, 1462], 1, 'yumruk', t, 0); cocG(g, KZN, 632, 1835, 108, t, 0.8, p => { yuz(p, 'mutlu', [-0.3, -0.3], 0.8, 0, 1); p.elB = [1.2, 0.3 + 0.15 * Math.sin(t * 5)]; p.elTipB = 'acik'; }); }, NURI); kalpUcus(ctx, t, 400, 1080, 6, 0.8, 220, 320); cicekU(ctx, t, 12); yakinToz(ctx, t, k, '#fff0d0', 0.38, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


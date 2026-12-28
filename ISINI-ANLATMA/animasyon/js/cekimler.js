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

const kollar = (ctx, K, p, t) => { const B = p.R * (K.cocuk || 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0)); kolCiz(ctx, K, B, -1, p.elA, p.elTipA || 'acik', t, p.elAciA, p.esyaA); kolCiz(ctx, K, B, 1, p.elB, p.elTipB || 'acik', t, p.elAciB, p.esyaB); ctx.restore(); };
const huzur = (p, g = 0.9) => { p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.5, kiz: 0 }; p.agiz = { acik: 0, gulum: g * 0.72, genis: 0.25 }; };
const bagdas = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { bagdas: true }; return p; };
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
const IGA = { sol: true, a: 0.3, b: 0.3, isik: '#ffc070', golge: '#3a1c4c' }, IGG = { sol: false, a: 0.2, b: 0.42, isik: '#a8c0ff', golge: '#0e0a34' }, IGM = { sol: false, a: 0.3, b: 0.36, isik: '#ffb860', golge: '#120c38' }, IGP = { sol: false, a: 0.24, b: 0.3, isik: '#ffe0c0', golge: '#2a2448' };
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.3); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
// çocuk: ayakları tam zemine basar (kisiG'nin boy ayarlı hâli)
const cocG = (g, K, x, z, R, t, f, fn) => temel(g, K, dur(x, z, R, t, f, K.cocuk), x, z, R * 1.6 * K.cocuk, t, f, fn);
// dert bulutu: gri, küçük, ince yağmurlu
const dertB = (ctx, x, y, s, t, a = 1) => { if (a <= 0.01) return; const B = onbellek('dertB', 460, 300, g => { for (const [c, dy, q] of [['#4c4862', 22, 1], ['#6e6a86', 8, 0.98], ['#9a96ae', -8, 0.8], ['#c4c0d2', -24, 0.5]]) { g.filter = `blur(${c === '#4c4862' ? 5 : 8}px)`; g.fillStyle = c; for (const [X, Y, r] of [[120, 170, 48], [180, 130, 62], [250, 116, 70], [318, 142, 56], [360, 176, 42], [240, 176, 70], [170, 182, 50], [310, 182, 48]]) { g.beginPath(); g.arc(230 + (X - 230) * (0.8 + 0.2 * q), Y + dy, r * q, 0, 7); g.fill(); } } g.filter = 'none'; }); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + 6 * Math.sin(t * 1.6 + x)); ctx.scale(s, s); ctx.strokeStyle = 'rgba(120,140,190,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const v = (t * 0.9 + i * 0.37) % 1, X = -105 + i * 42; ctx.globalAlpha = a * Math.sin(Math.PI * v) * 0.8; ctx.beginPath(); ctx.moveTo(X, 60 + 80 * v); ctx.lineTo(X - 4, 80 + 80 * v); ctx.stroke(); } ctx.globalAlpha = a; ctx.drawImage(B, -230, -160); ctx.restore(); };
const yuruS = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.6, 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z - 5 * Math.abs(Math.sin(t * 3.0 + f)), R, faz: t * 3.0 + f, har: 0.45, egim: 0.9 * Math.sin(t * 3.0 + f), basEgim: 0, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o), t); };
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

const BASLIK = { satir: [['Bereketin kaçmasın', 86], ['KİMSEYE ANLATMA', 104, 1]], y: 190, son: 3.4 };
const KAP = { t0: 53.6, y: 236, satir: [['Sırrın sende kalsın', 88], ['sen bizimle kal', 104, 1]], ren: ['#ff8a92', '#e04a66'], el: 'isl' };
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
const ISL = KARAKTER.isl, ESI = KARAKTER.esi, OGL = KARAKTER.ogl, KIZ = KARAKTER.kiz, BLG = KARAKTER.bilge, KM1 = KARAKTER.kom1, KM2 = KARAKTER.kom2, KM3 = KARAKTER.kom3, KM4 = KARAKTER.kom4, IS_1 = KARAKTER.isc1, IS_2 = KARAKTER.isc2;
const NURI = { sol: false, a: 0.32, b: 0.36, isik: '#fff0c0', golge: '#2a2048' }, IGH = { sol: false, a: 0.2, b: 0.44, isik: '#d8e89a', golge: '#16241c' };
// kıskanan bakış: kaş çatık, göz kısık
const hasetli = (p, b, s = 0) => { yuz(p, 'yari', b, -0.7, 0.9, -0.6); p.basEgim = s; };
// düşünce balonunda dükkân
const dukDus = (g, x, y, cx, cy, a, kilit = 0) => dusBalon(g, x, y, 210, 150, cx, cy, a, c => { c.save(); c.translate(-10, 8); projeS(c, 0, 0, 0.82, -0.03); c.restore(); if (kilit) { c.save(); c.translate(96, 52); c.strokeStyle = '#8a8f9c'; c.lineWidth = 11; c.beginPath(); c.arc(0, -26, 22, Math.PI, 0); c.stroke(); c.fillStyle = gradD(c, -26, 30, [[0, '#ffd870'], [1, '#c88a2c']]); c.beginPath(); c.roundRect(-34, -26, 68, 56, 10); c.fill(); c.fillStyle = '#5a3a1c'; c.beginPath(); c.arc(0, -2, 8, 0, 7); c.fill(); c.fillRect(-4, -2, 8, 18); c.restore(); } });

const CEKIMLER = [
  // 1. bereketli bahçe
  plan(0, 2.44, (u, t) => kamYol(t, [[-0.3, 540, 1060, 1.0], [3.0, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    elmaliY(ctx, t, k, { v: 'safak', h: 1 }); isikli(ctx, g => { kisiG(g, ISL, 420, 1720, 126, t, 0.3, p => { yuz(p, t % 2.8 < 1.4 ? 'mutlu' : 'acik', [0.4, -0.3], 0.8, 0, 1); p.elA = [-0.95, 2.4]; p.elB = hedef(p, 1, 610, 1420); p.elTipB = 'acik'; }); sepetE(g, 690, 1700, 1.25, 12); }, NURI); isikTane(ctx, t, 690, 1580, 12, 620, 190, 0.8); yakinToz(ctx, t, k, '#fff4d8', 0.36, 16);
  }, { renk: 'nur' }),
  // 2. işinde bereket: dükkân dolu, müşteriler memnun
  plan(2.44, 4.96, (u, t) => kamYol(t, [[2.0, 540, 1080, 1.0], [5.4, 540, 1100, 1.1]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'gun', ins: 1 }); isikli(ctx, g => { kisiG(g, ISL, 800, 1650, 104, t, 0.3, p => { p.don = -0.4; yuz(p, 'mutlu', [-0.4, 0], 0.7, 0, 1); p.elA = hedef(p, 1, 640, 1400); p.elTipA = 'acik'; }); kisiG(g, KM2, 480, 1670, 104, t, 1.3, p => { p.don = 0.5; yuz(p, t % 3 < 1.5 ? 'mutlu' : 'acik', [0.5, 0], 0.8, 0, 0.9); p.elB = [1.1, 0.7]; p.elTipB = 'acik'; }); cocG(g, OGL, 250, 1680, 128, t, 2.3, p => { p.don = 0.4; yuz(p, 'acik', [0.5, -0.2], 0.9, 0, 0.9); }); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'suzul', s: 0.8 } }),
  // 3. evinde, çoluk çocuğunda huzur
  plan(4.96, 7.78, (u, t) => kamYol(t, [[4.5, 540, 1060, 1.1], [8.2, 540, 1060, 1.0]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { kisiG(g, ESI, 300, 1700, 112, t, 1.3, p => { p.don = 0.4; yuz(p, t % 3 < 1.5 ? 'mutlu' : 'acik', [0.4, 0.2], 0.8, 0, 1); }); kisiG(g, ISL, 760, 1710, 120, t, 0.3, p => { p.don = -0.4; yuz(p, 'mutlu', [-0.4, 0.2], 0.8, 0, 1); p.elA = [-0.95, 2.4]; p.elB = [0.95, 2.4]; }); const s = Math.abs(Math.sin(t * 3.2)); cocG(g, KIZ, 470, 1740 - 16 * s, 126, t, 2.1, p => { yuz(p, 'mutlu', [0.2, 0], 0.8, 0, 1); p.elA = [-1.5, -0.2]; p.elB = [1.5, -0.2]; p.elTipA = p.elTipB = 'acik'; }); cocG(g, OGL, 610, 1750 - 16 * Math.abs(Math.sin(t * 3.2 + 1)), 128, t, 1.1, p => { yuz(p, 'mutlu', [-0.2, 0], 0.8, 0, 1); p.elA = [-1.5, -0.2]; p.elB = [1.5, -0.2]; p.elTipA = p.elTipB = 'acik'; }); }, IGA); yakinToz(ctx, t, k, '#ffe0b0', 0.36, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.9 } }),
  // 4. her şeyi anlatmasın: caddede megafonla anlatan, omzuna dokunan bilge
  plan(7.78, 10.58, (u, t) => kamYol(t, [[7.3, 540, 1040, 1.0], [11.0, 540, 1020, 1.1]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'gun' }); const q = gc(t, 9.2, 9.9); isikli(ctx, g => { for (const [K, x, f] of [[KM1, 905, 1], [KM2, 1010, 2]]) kisiG(g, K, x, 1600, 92, t, f, p => { p.don = -0.6; yuz(p, 'acik', [-0.7, 0], 0.9, 0, 0.1); }); kisiG(g, BLG, 200, 1690, 114, t, 1.2, p => { p.don = 0.5; yuz(p, 'acik', [0.6, 0], 0.7, 0, 0.4); p.elB = ara([0.95, 2.4], [0.5, 0.42], q); p.elTipB = 'isaret'; p.elAciB = derece(-20 * q); }); kisiG(g, ISL, 530, 1710, 124, t, 0.3, p => { p.don = kar(0.6, -0.5, q); yuz(p, 'acik', [kar(0.7, -0.6, q), 0], 0.9, -0.4 * q, 0.5 - 0.6 * q); p.elB = [0.9, kar(0.9, 1.9, q)]; p.elA = [-0.95, 2.4]; }); megafonS(g, kar(660, 668, q), kar(1210, 1480, q), 0.9, kar(-0.06, 0.7, q), t, 1 - q); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'suzul', s: 0.8 } }),
  // 5. sır tutmasını bilsin: ışık sandığa konur, kapağı iner
  plan(10.58, 12.08, (u, t) => kamYol(t, [[10.2, 540, 1160, 1.0], [12.5, 540, 1200, 1.12]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam' }); const a = 1 - aralik(t, 11.0, 11.7); isikli(ctx, g => { kisiG(g, ISL, 330, 1700, 122, t, 0.3, p => { p.don = 0.4; yuz(p, 'mutlu', [0.5, 0.4], 0.7, 0, 0.9); p.elB = [0.35, 0.62]; p.elTipB = 'isaret'; p.elAciB = derece(-16); }); golge(g, 740, 1705, 210, 0.4); sandikCiz(g, 740, 1690, 1.5, { ac: a }); }, IGA); isikHale(ctx, 740, 1560, 260, 0.6 * a, '#ffe29a'); isikTane(ctx, t, 740, 1560, 12, 420, 160, a); yakinToz(ctx, t, k, '#ffe0b0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.85 } }),
  // 6. işin başı: temel atılır, duvar yükselir
  plan(12.08, 15.78, (u, t) => kamYol(t, [[11.6, 540, 1080, 1.0], [16.2, 540, 1120, 1.1]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'safak', ins: kar(0.04, 0.4, gc(t, 12.2, 15.8)) }); isikli(ctx, g => { kisiG(g, IS_1, 830, 1690, 110, t, 1.3, p => { p.don = -0.5; yuz(p, 'acik', [-0.5, 0.4], 0.8, 0, 0.5); baretli(p); p.elA = [-1.0, 1.7 + 0.25 * Math.sin(t * 5)]; }); kisiG(g, ISL, 300, 1700, 116, t, 0.3, p => { p.don = 0.4; yuz(p, t % 2.8 < 1.2 ? 'mutlu' : 'acik', [0.5, 0.4], 0.8, 0, 0.8); baretli(p, '#ffffff'); p.elA = hedef(p, 1, 220, 1420); p.elB = hedef(p, 1, 470, 1420); p.elTipA = p.elTipB = 'yumruk'; }); projeS(g, 345, 1420, 0.86, -0.04 + 0.01 * Math.sin(t * 2)); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.34, 16);
  }, { renk: 'nur', gec: { tip: 'suzul', s: 0.85 } }),
  // 7. bitirmeden göstermez: bez örtülü, meraklı komşular
  plan(15.78, 19.4, (u, t) => kamYol(t, [[15.3, 540, 1060, 1.08], [19.9, 540, 1080, 1.0]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'gun', ins: 0.5, ortu: gc(t, 15.6, 16.8) }); isikli(ctx, g => { for (const [K, x, f] of [[KM1, 720, 1], [KM2, 900, 2]]) kisiG(g, K, x, 1690, 108, t, f, p => { p.don = -0.6; yuz(p, 'genis', [-0.6 + 0.2 * Math.sin(t * 1.6 + f), -0.3], 1, 0, 0.1); p.egim = -3 + 2 * Math.sin(t * 1.2 + f); }); kisiG(g, ISL, 310, 1710, 120, t, 0.3, p => { p.don = 0.3; yuz(p, 'mutlu', [0.3, 0], 0.7, 0, 1); baretli(p, '#ffffff'); const q = gc(t, 17.2, 17.9); p.elB = ara([0.95, 2.4], [0.35, 0.62], q); p.elTipB = 'isaret'; p.elAciB = derece(-16 * q); }); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.85 } }),
  // 8. bir ay sonrasını bugünden söyleme
  plan(19.4, 21.86, (u, t) => kamYol(t, [[18.9, 540, 1000, 1.0], [22.3, 540, 980, 1.1]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak' }); isikli(ctx, g => { kisiG(g, ISL, 330, 1710, 124, t, 0.3, p => { p.don = 0.3; yuz(p, 'acik', [0.4, -0.5], 0.8, 0, 0.7); p.elA = [-0.95, 2.4]; p.elB = [0.35, 0.62]; p.elTipB = 'isaret'; p.elAciB = derece(-16); }); dukDus(g, 640, 640, 400, 960, gc(t, 19.5, 20.0), 1); takvimS(g, 780, 1290 + 6 * Math.sin(t * 1.4), 1.15, 0.05 * Math.sin(t * 1.1), '1 AY', '30'); }, NURI); yakinToz(ctx, t, k, '#fff4d8', 0.34, 14);
  }, { renk: 'nur', gec: { tip: 'suzul', s: 0.8 } }),
  // 9. haset: gülümseyen yüzlerin ardında kısılan gözler
  plan(21.86, 24.04, (u, t) => kamYol(t, [[21.4, 540, 1000, 1.0], [24.5, 540, 980, 1.12]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'aksam', kay: 300 }); kararti(ctx, 0.2, '16,24,30'); isikli(ctx, g => { bustG(g, KM4, 200, 1010, 140, t, 2, p => { p.don = 0.6; hasetli(p, [0.7, 0], 3); }); bustG(g, KM2, 850, 1030, 140, t, 1, p => { p.don = -0.6; hasetli(p, [-0.7, 0], -3); }); bustG(g, KM1, 530, 1120, 156, t, 0, p => { const s = Math.sin(t * 1.1); p.don = 0.3 * s; hasetli(p, [0.8 * s, 0], 2 * s); }); }, IGH); hasetS(ctx, [200, 1500], [900, 700], t, 0.8 * gc(t, 21.9, 22.8)); yakinToz(ctx, t, k, '#d8e0b0', 0.26, 12);
  }, { renk: 'soguk', gec: { tip: 'sis', s: 0.85 } }),
  // 10. nazar: bakışlar dükkâna yönelir
  plan(24.04, 25.76, (u, t) => kamYol(t, [[23.6, 540, 1060, 1.0], [26.2, 540, 1000, 1.12]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'aksam', ins: 1, yik: 0.1 * gc(t, 24.6, 25.8) }); kararti(ctx, 0.16, '16,20,34'); hasetS(ctx, [260, 1560], [480, 1160], t, gc(t, 24.0, 24.7)); hasetS(ctx, [880, 1560], [600, 1120], t + 1.7, gc(t, 24.2, 24.9)); isikli(ctx, g => { arkaDur(g, KM4, 220, 1790, 124, t, 1); arkaDur(g, KM1, 520, 1830, 128, t, 0); arkaDur(g, KM2, 830, 1800, 122, t, 2); }, IGH); yakinToz(ctx, t, k, '#d8e0b0', 0.26, 12);
  }, { renk: 'soguk', gec: { tip: 'suzul', s: 0.75 } }),
  // 11. işin gücün alt üst olur
  plan(25.76, 29.56, (u, t) => kamYol(t, [[25.3, 540, 1080, 1.0], [30.0, 540, 1100, 1.12]]), (ctx, t, u, k) => {
    const y = 0.1 + 0.9 * gc(t, 27.6, 28.9); dukkanS(ctx, t, k, { v: 'aksam', ins: 1, yik: y, dol: 1 - 0.7 * y }); kararti(ctx, 0.2, '20,18,40'); isikli(ctx, g => kisiG(g, ISL, 540, 1720, 122, t, 0.3, p => { const q = gc(t, 27.7, 28.3); yuz(p, 'genis', [q > 0.5 ? 0.4 : -0.3, -0.4], 1, -0.9, -0.7); p.basEgim = 3 * Math.sin(t * 1.6); p.elA = ara([-0.95, 2.4], [-1.75, 0.42], q); p.elB = ara([0.95, 2.4], [1.75, 0.42], q); p.elTipA = p.elTipB = 'acik'; }), IGA); if (y > 0.3) for (let i = 0; i < 7; i++) { const e = Math.min(1, Math.max(0, t - 28.0) * 0.7); isikHale(ctx, 160 + i * 130, 1600 - 70 * e, 130 + 90 * e, 0.34 * (1 - e), '#e0c8b0'); } yakinToz(ctx, t, k, '#e8d0b0', 0.34, 16);
  }, { renk: 'soguk', gec: { tip: 'sis', s: 0.85 } }),
  // 12. Resulullah Efendimiz buyuruyor: yeşil kubbe, nur (tasvir yok)
  plan(29.56, 34.44, (u, t) => kamYol(t, [[29.1, 540, 1000, 1.0], [34.9, 540, 940, 1.14]]), (ctx, t, u, k) => {
    medineDs(ctx, t, k, { v: 'safak' }); isinlar(ctx, 540, 300, 1300, 0.6, t, '#fff4d0'); isikHale(ctx, 540, 640, 520, 0.4 + 0.05 * Math.sin(t * 1.4), '#fff4d0'); isikTane(ctx, t, 540, 1000, 18, 800, 460, 0.8); kusSuru(ctx, t, 29.8, 560, 6); yakinToz(ctx, t, k, '#fff4d8', 0.42, 20);
  }, { renk: 'nur', gec: { tip: 'isik', p: [540, 700], s: 1.05 } }),
  // 13. sakla, gizli tut: gece sessizce çalışır
  plan(34.44, 36.3, (u, t) => kamYol(t, [[34.0, 540, 1080, 1.0], [36.7, 540, 1100, 1.1]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'gece', ins: kar(0.45, 0.86, gc(t, 34.4, 36.3)) }); hale(ctx, 420, 1420, 420, '#ffc870', 0.36); isikli(ctx, g => { kisiG(g, ISL, 560, 1700, 118, t, 0.3, p => { p.don = 0.5; yuz(p, 'acik', [0.6, -0.2], 0.8, 0, 0.7); baretli(p, '#ffffff'); p.elB = [1.4, 0.55 + 0.35 * Math.sin(t * 4.4)]; p.elTipB = 'yumruk'; p.elA = [-0.95, 2.4]; }); mumD(g, 300, 1700, 1.4, t, 1); }, IG.mum); yakinToz(ctx, t, k, '#ffe0a0', 0.36, 16);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.9 } }),
  // 14. bitir, ondan sonra anlat: örtü kalkar, alkış
  plan(36.3, 37.66, (u, t) => kamYol(t, [[35.8, 540, 1080, 1.1], [38.1, 540, 1080, 1.0]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'safak', ins: 1, ortu: 1 - gc(t, 36.4, 37.0) }); const q = gc(t, 36.5, 37.1); isikHale(ctx, 540, 1100, 620, 0.4 * q, '#fff2c8'); isikli(ctx, g => { kisiG(g, ISL, 540, 1700, 118, t, 0.3, p => { yuz(p, 'mutlu', [0, 0], 0.9, 0, 1); p.elA = [-1.45, 0.3]; p.elB = [1.45, 0.3]; p.elTipA = p.elTipB = 'acik'; }); for (const [K, x, f, d] of [[KM1, 190, 1, 0.5], [BLG, 880, 2, -0.5]]) kisiG(g, K, x, 1720, 110, t, f, p => { p.don = d; yuz(p, 'mutlu', [d, 0], 0.8, 0, 1); const s = 0.09 * Math.sin(t * 13 + f); p.elA = [-0.34 - s, 1.35]; p.elB = [0.34 + s, 1.35]; p.elTipA = p.elTipB = 'acik'; }); }, NURI); isikTane(ctx, t, 540, 1300, 16, 760, 420, q); yakinToz(ctx, t, k, '#fff4d8', 0.4, 18);
  }, { renk: 'nur', gec: { tip: 'isik', p: [540, 1100], s: 0.9 } }),
  // 15. yoksa iş anında bela gelir: yarım dükkânın üstünde kara bulut
  plan(37.66, 40.52, (u, t) => kamYol(t, [[37.2, 540, 1060, 1.0], [41.0, 540, 1020, 1.1]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'aksam', ins: 0.5 }); const a = gc(t, 37.8, 39.0); kararti(ctx, 0.3 * a, '14,16,40'); dertB(ctx, 380, kar(200, 440, a), 1.7, t, a); dertB(ctx, 760, kar(160, 400, a), 1.8, t + 3, a); isikli(ctx, g => kisiG(g, ISL, 540, 1720, 120, t, 0.3, p => { yuz(p, 'genis', [0, -0.8], 1, -0.8, -0.6); baretli(p, '#ffffff'); p.basEgim = -5; p.elA = [-1.35, 0.7]; p.elB = [1.35, 0.7]; p.elTipA = p.elTipB = 'acik'; }), IGA); yagmurZ(ctx, t, 0.7 * gc(t, 38.8, 39.8), 70); yakinToz(ctx, t, k, '#b8c0e0', 0.3, 14);
  }, { renk: 'soguk', gec: { tip: 'sis', s: 0.9 } }),
  // 16. sürekli reklam: telefon elinde, dükkân balonda
  plan(40.52, 43.16, (u, t) => kamYol(t, [[40.0, 540, 1000, 1.0], [43.6, 540, 980, 1.1]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'gun', kay: 0 }); isikli(ctx, g => { kisiG(g, ISL, 470, 1710, 124, t, 0.3, p => { p.don = 0.5; yuz(p, 'acik', [0.7, -0.1], 0.9, 0, 0.9); p.elB = hedef(p, 1, 730, 1230); p.elTipB = 'yumruk'; p.elA = [-0.95, 2.4]; }); telefonG(g, 742, 1170, 1.05, 0.12); dukDus(g, 760, 660, 620, 960, gc(t, 40.6, 41.2)); }, IG.gun); for (let i = 0; i < 7; i++) { const v = ((t - 40) * 0.5 + i / 7) % 1; ctx.save(); ctx.globalAlpha *= 0.85 * Math.sin(Math.PI * v); ctx.fillStyle = i % 2 ? '#ff7a6a' : '#ffc04a'; ctx.translate(760 + 200 * v * Math.sin(i * 2.1), 1090 - 330 * v); ctx.beginPath(); ctx.roundRect(-36, -24, 72, 46, 16); ctx.moveTo(-10, 20); ctx.lineTo(-22, 40); ctx.lineTo(8, 22); ctx.fill(); ctx.fillStyle = '#ffffff'; for (const d of [-16, 0, 16]) { ctx.beginPath(); ctx.arc(d, 0, 4.6, 0, 7); ctx.fill(); } ctx.restore(); } yakinToz(ctx, t, k, '#fff4d8', 0.28, 12);
  }, { renk: 'gun', gec: { tip: 'suzul', s: 0.85 } }),
  // 17. bir yerde çalışmaya başlarsın
  plan(43.16, 45.24, (u, t) => kamYol(t, [[42.7, 540, 1080, 1.0], [45.7, 540, 1100, 1.08]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'gun', ins: kar(0.26, 0.42, gc(t, 43.2, 45.2)) }); isikli(ctx, g => { const q = gc(t, 42.9, 44.9); yuruS(g, ISL, kar(180, 470, q), kar(1760, 1700, q), 116, t, 0.3, { basEgim: 0, elA: [-0.98, 2.9], elB: [0.98, 2.9] }); kisiG(g, IS_2, 830, 1690, 112, t, 1.2, p => { p.don = -0.5; yuz(p, 'mutlu', [-0.5, 0], 0.7, 0, 0.8); baretli(p); p.elA = [-1.45, 0.2 + 0.2 * Math.sin(t * 6)]; p.elTipA = 'acik'; }); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.8 } }),
  // 18. işçilerinde sıkıntı
  plan(45.24, 46.8, (u, t) => kamYol(t, [[44.8, 540, 1040, 1.0], [47.2, 540, 1020, 1.1]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'gun', ins: 0.42 }); kararti(ctx, 0.1, '20,20,50'); isikli(ctx, g => { const s = Math.sin(t * 4); kisiG(g, IS_1, 250, 1720, 118, t, 1.2, p => { p.don = 0.7; yuz(p, 'acik', [0.7, 0], -0.7, 0.9, -0.7); baretli(p); p.elB = [1.3, 1.0 + 0.12 * s]; p.elTipB = 'acik'; p.basEgim = 3 * s; }); kisiG(g, IS_2, 840, 1720, 118, t, 2.2, p => { p.don = -0.7; yuz(p, 'yari', [-0.6, 0.2], -0.6, 0.9, -0.7); baretli(p); p.elA = [-0.62, 1.5]; p.elB = [0.62, 1.5]; }); kisiG(g, ISL, 545, 1740, 116, t, 0.3, p => { p.don = 0.6 * Math.sin(t * 2.4); yuz(p, 'genis', [0.8 * Math.sin(t * 2.4), 0], 1, -0.8, -0.6); p.elA = [-1.4, 1.1]; p.elB = [1.4, 1.1]; p.elTipA = p.elTipB = 'acik'; }); dertB(g, 540, 640, 0.85, t, 1); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.26, 12);
  }, { renk: 'soguk', gec: { tip: 'suzul', s: 0.75 } }),
  // 19. yaptıklarında sıkıntı: duvar iner
  plan(46.8, 48.4, (u, t) => kamYol(t, [[46.4, 540, 1100, 1.0], [48.8, 540, 1120, 1.1]]), (ctx, t, u, k) => {
    const q = gc(t, 47.1, 48.0); dukkanS(ctx, t, k, { v: 'aksam', ins: kar(0.42, 0.2, q) }); for (let i = 0; i < 16; i++) { const v = aralik(t, 47.05 + 0.04 * i, 47.7 + 0.04 * i); if (v <= 0 || v >= 1) continue; ctx.save(); ctx.translate(170 + (i * 137) % 740, kar(960, 1600, v * v)); ctx.rotate(v * (i % 2 ? 3 : -3)); ctx.fillStyle = i % 3 ? '#c86c48' : '#dc8a60'; ctx.fillRect(-42, -16, 84, 32); ctx.restore(); } for (let i = 0; i < 7; i++) { const e = Math.min(1, Math.max(0, t - 47.4) * 0.8); if (e > 0) isikHale(ctx, 150 + i * 130, 1560 - 80 * e, 140 + 90 * e, 0.36 * (1 - e), '#e0c0a8'); } isikli(ctx, g => kisiG(g, ISL, 540, 1750, 118, t, 0.3, p => { yuz(p, 'genis', [0, -0.3], 1, -0.9, -0.8); p.elA = ara([-0.95, 2.4], [-1.75, 0.42], q); p.elB = ara([0.95, 2.4], [1.75, 0.42], q); p.elTipA = p.elTipB = 'acik'; }), IGA); yakinToz(ctx, t, k, '#e8d0b0', 0.3, 14);
  }, { renk: 'soguk', gec: { tip: 'sis', s: 0.8 } }),
  // 20. planında, projende hep sıkıntı: kâğıt rüzgârda
  plan(48.4, 50.94, (u, t) => kamYol(t, [[47.9, 540, 1040, 1.0], [51.4, 540, 1000, 1.1]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam' }); const q = gc(t, 48.9, 50.9); isikli(ctx, g => { kisiG(g, ISL, 340, 1710, 124, t, 0.3, p => { p.don = 0.5; yuz(p, 'genis', [0.7, -0.4 * q], 1, -0.8, -0.6); p.elB = [1.45, 0.62 - 0.4 * q]; p.elTipB = 'acik'; p.elA = [-0.95, 2.4]; }); projeS(g, kar(640, 900, q), kar(1250, 760, q) + 24 * Math.sin(t * 3), kar(1.05, 0.8, q), 0.12 + 0.4 * q + 0.14 * Math.sin(t * 2.6), 0.4 + 0.6 * q); }, IGA); guzYel(ctx, t, 20, 0.9); yakinToz(ctx, t, k, '#ffd8a0', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'suzul', s: 0.85 } }),
  // 21. neden? anlattığın için: megafonu yere bırakır
  plan(50.94, 53.0, (u, t) => kamYol(t, [[50.5, 540, 1040, 1.0], [53.5, 540, 1060, 1.1]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'aksam', kay: 200 }); const q = gc(t, 51.4, 52.3); isikli(ctx, g => { kisiG(g, ISL, 520, 1710, 126, t, 0.3, p => { yuz(p, q > 0.5 ? 'yari' : 'acik', [0.5, 0.3 + 0.4 * q], 0.8, -0.8, -0.4); p.basEgim = 7 * q; p.elB = ara([1.0, 1.1], [0.95, 2.6], q); p.elTipB = 'yumruk'; p.elA = ara([-0.95, 2.4], [-0.05, 1.25], q); p.elTipA = 'acik'; p.elAciA = derece(62 * q); }); megafonS(g, kar(730, 800, q), kar(1330, 1660, q * q), 0.95, kar(-0.1, 0.5, q), t, 1 - gc(t, 51.3, 51.8)); }, IGA); yakinToz(ctx, t, k, '#ffe0b0', 0.32, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.9 } }),
  // 22. kapanış: biten dükkânın önünde aile; TAKİP ET
  plan(53.0, 60, (u, t) => kamYol(t, [[52.5, 540, 1050, 1.08], [59.3, 540, 1040, 1.0]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'safak', ins: 1 }); isikli(ctx, g => { kisiG(g, ESI, 175, 1744, 108, t, 1.4, p => { p.don = 0.3; yuz(p, t % 3.4 < 1.7 ? 'acik' : 'mutlu', [0.2, 0], 0.7, 0, 0.9); kalpEl(p, 1); }); kisiG(g, ISL, 385, 1766, 118, t, 0.3, p => { yuz(p, t % 3.1 < 1.5 ? 'mutlu' : 'acik', [0, 0], 0.8, 0, 1); p.elA = [-0.95, 2.4]; p.elB = [0.35, 0.62]; p.elTipB = 'isaret'; p.elAciB = derece(-16); }); cocG(g, KIZ, 590, 1778, 134, t, 2.2, p => { yuz(p, t % 2.9 < 1.4 ? 'mutlu' : 'acik', [0, -0.1], 0.8, 0, 1); p.basEgim = -4 + 1.5 * Math.sin(t * 1.3); p.elB = ara([0.95, 2.4], [1.5, -0.3 + 0.12 * Math.sin(t * 6)], gc(t, 54.0, 54.5) * (1 - gc(t, 56.4, 56.9))); p.elTipB = 'acik'; p.elAciB = derece(12); }); }, NURI); yakinToz(ctx, t, k, '#fff4d8', 0.36, 16);
  }, { renk: 'nur', gec: { tip: 'isik', p: [540, 960], s: 1.0 } }),
];


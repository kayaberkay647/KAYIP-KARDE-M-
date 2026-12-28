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
// ortak çizim yardımcıları (yedi video): bulanık arka planlar, duruşlar, sayaç
const K0 = { hx: 540, hy: 960, sx: 540, sy: 960, z: 1 };
const IGA = { sol: true, a: 0.3, b: 0.3, isik: '#ffc070', golge: '#3a1c4c' }, IGG = { sol: false, a: 0.2, b: 0.42, isik: '#a8c0ff', golge: '#0e0a34' }, IGM = { sol: false, a: 0.3, b: 0.36, isik: '#ffb860', golge: '#120c38' }, IGP = { sol: false, a: 0.24, b: 0.3, isik: '#ffe0c0', golge: '#2a2448' };
const bulB = (ctx, ad, ciz, px, hx, hy, z) => bulanik(ctx, 'ba' + ad + px + '_' + hx + '_' + hy + '_' + z, ciz, px, hx, hy, z);
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.3); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
// çocuk: ayakları tam zemine basar (kisiG'nin boy ayarlı hâli)
const cocG = (g, K, x, z, R, t, f, fn) => temel(g, K, dur(x, z, R, t, f, K.cocuk), x, z, R * 1.6 * K.cocuk, t, f, fn);
// dert bulutu: gri, küçük, ince yağmurlu
const dertB = (ctx, x, y, s, t, a = 1) => { if (a <= 0.01) return; const B = onbellek('dertB', 460, 300, g => { for (const [c, dy, q] of [['#4c4862', 22, 1], ['#6e6a86', 8, 0.98], ['#9a96ae', -8, 0.8], ['#c4c0d2', -24, 0.5]]) { g.filter = `blur(${c === '#4c4862' ? 5 : 8}px)`; g.fillStyle = c; for (const [X, Y, r] of [[120, 170, 48], [180, 130, 62], [250, 116, 70], [318, 142, 56], [360, 176, 42], [240, 176, 70], [170, 182, 50], [310, 182, 48]]) { g.beginPath(); g.arc(230 + (X - 230) * (0.8 + 0.2 * q), Y + dy, r * q, 0, 7); g.fill(); } } g.filter = 'none'; }); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + 6 * Math.sin(t * 1.6 + x)); ctx.scale(s, s); ctx.strokeStyle = 'rgba(120,140,190,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const v = (t * 0.9 + i * 0.37) % 1, X = -105 + i * 42; ctx.globalAlpha = a * Math.sin(Math.PI * v) * 0.8; ctx.beginPath(); ctx.moveTo(X, 60 + 80 * v); ctx.lineTo(X - 4, 80 + 80 * v); ctx.stroke(); } ctx.globalAlpha = a; ctx.drawImage(B, -230, -160); ctx.restore(); };
const yuruS = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.6, 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z - 5 * Math.abs(Math.sin(t * 3.0 + f)), R, faz: t * 3.0 + f, har: 0.45, egim: 0.9 * Math.sin(t * 3.0 + f), basEgim: 0, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o), t); };
const yurOn = (g, K, x, z, R, t, f, hz, fn) => { const s = Math.sin(t * hz + f); return kisiG(g, K, x, z - 6 * Math.abs(s) * hz / 5, R, t, f, p => { yuz(p, 'acik', [0, -0.05], 0.6, 0, 0.3); p.egim = 1.4 * s; p.elA = [-1.02, 2.5 + 0.16 * s]; p.elB = [1.02, 2.5 - 0.16 * s]; if (fn) fn(p, s); }); };
const nurSutun = (ctx, x, z, w, a, t) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(40px)'; ctx.fillStyle = gradD(ctx, -260, z, [[0, `rgba(255,244,206,${0.62 * a})`], [0.6, `rgba(255,232,176,${0.46 * a})`], [1, `rgba(255,224,150,${0.1 * a})`]]); ctx.beginPath(); ctx.moveTo(x - w * 0.36, -260); ctx.lineTo(x + w * 0.36, -260); ctx.lineTo(x + w * 0.62, z); ctx.lineTo(x - w * 0.62, z); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; hale(ctx, x, z - 10, w * 0.9, '#ffe9b0', 0.4 * a); ctx.restore(); isikTane(ctx, t, x, z - 60, 14, z - 300, w * 0.5, 0.8 * a); };
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

const BASLIK = { satir: [['10 yıllık ayakkabı', 92], ['BİRKAÇ DAKİKA ÖMÜR', 100, 1]], y: 190, son: 3.0 };
const KAP = { t0: 44.7, y: 236, satir: [['Her nefes kıymetli', 88], ['bizimle güzelleşsin', 100, 1]], ren: ['#ff8a92', '#e04a66'], el: 'adam' };
const SAYAC = [[6.0, 7.95, '10', 'yıl', 70]];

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
const KISZ = ['#7a8cac', '#b4c4dc', '#e4edf8', '#ffffff'];
const MUS = KARAKTER.mus, AYA = KARAKTER.aya, ARF = KARAKTER.arf, ADM = KARAKTER.adam, EST = KARAKTER.esi, KIZ_ = KARAKTER.kiz, YO1 = KARAKTER.yol1, YO2 = KARAKTER.yol2, YO3 = KARAKTER.yol3;
const NURI = { sol: false, a: 0.32, b: 0.36, isik: '#fff0c0', golge: '#2a2048' };
const M_SOZ = [[3.1, 3.92], [4.28, 5.12]], U_SOZ = [[14.08, 14.98]], I_SOZ = [[16.82, 18.92], [19.26, 20.9], [21.3, 23.2], [23.36, 24.98], [25.06, 26.32]];
// başın üstünde kalan ömür: küçük kum saati
const omurK = (g, x, y, s, u, t) => { hale(g, x, y, 130 * s * 2, '#ffe6a8', 0.35); kumSaatiD(g, x, y + 4 * Math.sin(t * 1.6 + x), s, u, t); };
// sokağın ucundaki yumuşak ışık: Azrail (a.s.) tasvir edilmez
const bekleyen = (ctx, x, z, a, t) => { nurSutun(ctx, x, z, 150, 0.8 * a, t); isikHale(ctx, x, z - 330, 330, (0.5 + 0.05 * Math.sin(t * 1.3)) * a, '#eef2ff'); };
const ELB = K => Object.assign({}, K, { modern: false }), MUA = ELB(MUS), ARA_ = ELB(ARF);      // tarihî giyimin arkadan görünüşü (yelekli)

const CEKIMLER = [
  // 1. adam çarşıda ayakkabıcıya gelir
  plan(0, 1.62, (u, t) => kamYol(t, [[-0.3, 540, 1040, 1.0], [2.2, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    kunduraK(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { const q = gc(t, -0.6, 1.7); kisiG(g, AYA, 740, 1640, 104, t, 1.2, p => { p.don = -0.4; yuz(p, 'acik', [-0.5, 0], 0.7, 0, 0.7); p.elA = [-1.45, 0.3]; p.elTipA = 'acik'; }); yurOn(g, MUS, kar(110, 330, q), 1700, 112, t, 0.3, 4.6, p => { p.don = 0.6; yuz(p, 'mutlu', [0.6, 0], 0.8, 0, 0.9); }); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun' }),
  // 2. sipariş verir: tezgâhın iki yanında
  plan(1.62, 3.08, (u, t) => kamYol(t, [[1.2, 540, 1080, 1.0], [3.6, 540, 1090, 1.08]]), (ctx, t, u, k) => {
    kunduraK(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { kisiG(g, AYA, 760, 1690, 120, t, 1.2, p => { p.don = -0.5; yuz(p, t % 2.8 < 1.4 ? 'acik' : 'mutlu', [-0.6, 0.1], 0.7, 0, 0.6); p.elA = [-0.95, 2.4]; p.elB = [0.95, 2.4]; }); tezgahK(g, 700, 1760, 520, t); ayakkabiK(g, 700, 1474, 0.9, 1, '#8a6a4a'); kisiG(g, MUS, 270, 1740, 122, t, 0.3, p => { p.don = 0.6; yuz(p, 'acik', [0.7, 0.1], 0.9, 0, 0.8); p.elB = [1.3, 0.75 + 0.06 * Math.sin(t * 4)]; p.elTipB = 'acik'; p.elA = [-0.95, 2.4]; }); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 3. bana bir ayakkabı yap diyor
  plan(3.08, 4.27, (u, t) => kamYol(t, [[2.7, 540, 1000, 1.0], [4.8, 540, 990, 1.08]]), (ctx, t, u, k) => {
    bulB(ctx, 'kun', g => kunduraK(g, 0, K0, { v: 'gun' }), 9, 540, 960, 1.15); isikli(ctx, g => bustG(g, MUS, 420, 960, 178, t, 0.3, p => { p.don = 0.4; yuz(p, 'acik', [0.5, 0], 0.9, 0, 0.8); kon(p, t, M_SOZ, 0.8); p.elB = [1.2, 0.55]; p.elTipB = 'acik'; p.elA = [-0.95, 2.4]; }), IG.gun); dusBalon(ctx, 800, 560, 210, 150, 560, 800, gc(t, 3.2, 3.7), c => ayakkabiK(c, 0, 56, 1.25, 1, '#a8623a')); yakinToz(ctx, t, k, '#fff4d8', 0.3, 12);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 4. on sene dayansın: sapasağlam ayakkabı
  plan(4.27, 5.97, (u, t) => kamYol(t, [[3.9, 540, 1040, 1.0], [6.4, 540, 1030, 1.08]]), (ctx, t, u, k) => {
    kunduraK(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { kisiG(g, AYA, 760, 1690, 120, t, 1.2, p => { p.don = -0.5; const e = gc(t, 4.5, 5.0); yuz(p, 'acik', [-0.6, 0], 0.9, 0.2 * e, 0.4); p.elA = [-0.95, 2.4]; p.elB = [0.95, 2.4]; }); tezgahK(g, 700, 1760, 520, t); ayakkabiK(g, 700, 1474, 1.1, 1, '#a8623a'); kisiG(g, MUS, 270, 1740, 122, t, 0.3, p => { p.don = 0.6; yuz(p, 'acik', [0.7, 0], 0.9, 0, 0.8); kon(p, t, M_SOZ, 0.8); p.elA = [-1.45, 0.2 + 0.05 * Math.sin(t * 3)]; p.elB = [1.45, 0.2 + 0.05 * Math.sin(t * 3)]; p.elTipA = p.elTipB = 'acik'; }); }, IG.gun); isikTane(ctx, t, 700, 1420, 8, 300, 150, 0.7 * gc(t, 4.5, 5.2)); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 5. on sene giyecek: dört mevsim yolda yürüyen aynı ayakkabı
  plan(5.97, 7.83, (u, t) => kamYol(t, [[5.6, 540, 1120, 1.0], [8.4, 540, 1130, 1.06]]), (ctx, t, u, k) => {
    for (const [m, a] of [[0, 0], [1, 6.45], [2, 6.9], [3, 7.35]]) { const q = m ? yumusak(gc(t, a - 0.2, a + 0.2)) : 1; if (q > 0 && !(m < 3 && t > [6.65, 7.1, 7.55][m])) { ctx.save(); ctx.globalAlpha *= q; kat(ctx, k, 1, c => c.drawImage(onbellek('mev' + m, 1320, 2400, g => { g.translate(120, 120); mevsimK(g, 0, K0, m); }), -120, -120)); ctx.restore(); } }
    const x = kar(300, 780, (t - 5.7) / 2.4); isikli(ctx, g => yurOn(g, MUS, x, 1700, 122, t, 0.3, 6, p => { p.don = 0.6; yuz(p, 'mutlu', [0.6, 0], 0.8, 0, 1); }), IG.gun); isikTane(ctx, t, x, 1690, 6, 160, 150, 0.7); yakinToz(ctx, t, k, '#fff4d8', 0.24, 10);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 6. içeride oturan ihtiyar tebessüm eder
  plan(7.83, 10.66, (u, t) => kamYol(t, [[7.4, 540, 1080, 1.0], [11.1, 500, 1060, 1.14]]), (ctx, t, u, k) => {
    kunduraK(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { kisiG(g, MUS, 880, 1720, 108, t, 0.3, p => { p.don = 0.3; yuz(p, 'mutlu', [0.4, 0], 0.7, 0, 0.8); p.elB = [0.95, 2.4]; }); g.save(); ahsapDs(g, 180, 1590, 440, 34, '#a06a40', 0, rastgele(2)); for (const x of [206, 574]) ahsapDs(g, x, 1620, 26, 120, '#7a4e30', 1, rastgele(3)); g.restore(); oturG(g, ARF, 400, 1610, 122, t, 1.2, p => { const q = gc(t, 8.8, 9.5); p.don = 0.3; yuz(p, q > 0.5 && t % 3 < 2.2 ? 'mutlu' : 'acik', [0.7, 0], 0.7, 0, 0.3 + 0.7 * q); p.basEgim = 3 * q; }); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.32, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 7. perdenin arkasını görür: ince perde aralanır, arkası ışık
  plan(10.66, 13.08, (u, t) => kamYol(t, [[10.2, 540, 1000, 1.0], [13.6, 540, 980, 1.1]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gece' }); const q = gc(t, 10.9, 12.6); isikHale(ctx, 700, 700, 620, 0.75 * q, '#f0f2ff'); isinlar(ctx, 700, 640, 1000, 0.5 * q, t, '#e8ecff'); isikli(ctx, g => arkaDur(g, ARA_, 340, 1760, 132, t, 1, { basEgim: 3 }), IGG);
    kat(ctx, k, 1.15, c => { for (const s of [-1, 1]) { const w = kar(560, 190, q), x0 = s < 0 ? -60 : 1140, X = v => x0 - s * w * v; c.save(); c.globalAlpha = 0.72; c.fillStyle = gradD(c, 100, 1800, [[0, '#cfd6f4'], [0.6, '#a8b0dc'], [1, '#7a82b8']]); c.beginPath(); c.moveTo(x0, 60); c.lineTo(X(1), 60); for (let y = 60; y <= 1900; y += 60) c.lineTo(X(1) + 14 * Math.sin(y * 0.006 + t * 1.4 + s), y); c.lineTo(x0, 1900); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 8; for (let i = 1; i < 6; i++) { c.beginPath(); for (let y = 60; y <= 1900; y += 60) c[y === 60 ? 'moveTo' : 'lineTo'](X(i / 6) + 12 * Math.sin(y * 0.006 + t * 1.4 + i), y); c.stroke(); } c.restore(); } }); isikTane(ctx, t, 700, 900, 14, 700, 260, q); yakinToz(ctx, t, k, '#dce4ff', 0.36, 16);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 8. müşteri çıkınca usta sorar: ne diye güldünüz?
  plan(13.08, 16.72, (u, t) => kamYol(t, [[12.6, 540, 1080, 1.0], [17.2, 540, 1060, 1.1]]), (ctx, t, u, k) => {
    kunduraK(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { const q = aralik(t, 12.8, 16.0); if (q < 1) { g.save(); g.globalAlpha *= 1 - gc(t, 15.0, 15.9); yuruS(g, MUA, kar(930, 1090, q), 1600, 98 - 6 * q, t, 0.3); g.restore(); } kisiG(g, ARF, 700, 1720, 118, t, 1.2, p => { p.don = -0.5; yuz(p, t % 3 < 1.6 ? 'mutlu' : 'acik', [-0.6, 0], 0.7, 0, 0.8); p.elA = [-0.42, 1.75]; p.elB = [0.42, 1.75]; }); kisiG(g, AYA, 290, 1730, 120, t, 0.3, p => { p.don = 0.5; yuz(p, 'genis', [0.6, 0], 1, 0.3, 0.2); kon(p, t, U_SOZ, 0.2); p.elB = [1.3, 0.7]; p.elTipB = 'acik'; p.elA = [-0.95, 2.4]; }); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 9. Azrail aleyhisselam dışarıda bekliyor: sokağın ucunda yalnız ışık
  plan(16.72, 19.22, (u, t) => kamYol(t, [[16.3, 540, 1040, 1.0], [19.7, 540, 1000, 1.12]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'aksam' }); bekleyen(ctx, 540, 1180, gc(t, 16.9, 18.3), t); isikli(ctx, g => yuruS(g, MUA, 540, kar(1820, 1730, aralik(t, 16.4, 19.6)), 122, t, 0.3), IGA); yakinToz(ctx, t, k, '#ffe0b0', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 10. çıkar çıkmaz canını alacak: ihtiyar anlatır, usta dinler
  plan(19.22, 21.2, (u, t) => kamYol(t, [[18.8, 540, 1040, 1.0], [21.7, 540, 1020, 1.08]]), (ctx, t, u, k) => {
    bulB(ctx, 'kunA', g => kunduraK(g, 0, K0, { v: 'aksam' }), 7, 540, 980, 1.1); isikli(ctx, g => { bustG(g, ARF, 340, 960, 160, t, 1.2, p => { p.don = 0.4; yuz(p, 'yari', [0.5, 0.2], 0.7, -0.3, 0.2); kon(p, t, I_SOZ, 0.2); p.elA = [-0.95, 2.4]; p.elB = [0.42, 0.66]; p.elTipB = 'acik'; }); bustG(g, AYA, 790, 1000, 154, t, 0.3, p => { p.don = -0.4; yuz(p, 'genis', [-0.6, 0], 1, -0.5, -0.3); kalpEl(p, gc(t, 19.6, 20.2)); }); }, IGA); yakinToz(ctx, t, k, '#ffd8a0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 11. birkaç dakikalık ömrü var: kum saatinin son taneleri
  plan(21.2, 23.35, (u, t) => kamYol(t, [[20.8, 540, 1060, 1.0], [23.8, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { yuruS(g, MUA, 330, 1720, 116, t, 0.3); golge(g, 770, 1590, 170, 0.3); kumSaatiD(g, 770, 1300, 2.0, kar(0.9, 0.985, u), t); }, IGA); yakinToz(ctx, t, k, '#ffe0b0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 12. on yıllık ayakkabı ısmarlıyor: terazide ayakkabı ve kalan ömür
  plan(23.35, 25.05, (u, t) => kamYol(t, [[22.9, 540, 1040, 1.0], [25.5, 540, 1030, 1.08]]), (ctx, t, u, k) => {
    bulB(ctx, 'bahA', g => tepeDs(g, 0, K0, { v: 'aksam', ren: GUZD }), 9, 540, 1000, 1.1); const e = -0.55 * gc(t, 23.5, 24.4) + 0.02 * Math.sin(t * 2); isikli(ctx, g => teraziZ(g, 540, 1660, 1.0, e, q => ayakkabiK(q, 0, -14, 1.0, 1, '#a8623a'), q => kumSaatiD(q, 0, -76, 0.56, 0.97, t)), IGA); yakinToz(ctx, t, k, '#ffe0a0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 13. çok da iştahlı; buna güldüm diyor
  plan(25.05, 28.14, (u, t) => kamYol(t, [[24.6, 540, 1000, 1.0], [28.6, 540, 980, 1.1]]), (ctx, t, u, k) => {
    bulB(ctx, 'kunA', g => kunduraK(g, 0, K0, { v: 'aksam' }), 7, 540, 980, 1.1); isikli(ctx, g => bustG(g, ARF, 540, 960, 180, t, 1.2, p => { const q = gc(t, 26.4, 27.2); yuz(p, q > 0.5 ? 'yari' : 'acik', [0, 0.4 * q], 0.8, -0.3 * q, 0.8 - 0.3 * q); kon(p, t, I_SOZ, 0.7); p.basEgim = 5 * q; p.elA = [-0.95, 2.4]; p.elB = ara([1.2, 0.62], [0.95, 2.4], q); p.elTipB = 'acik'; }), IGA); yakinToz(ctx, t, k, '#ffd8a0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 14. her birimiz o durumdayız: bugünün caddesi, herkesin başında kendi kum saati
  plan(28.14, 32.4, (u, t) => kamYol(t, [[27.7, 540, 1000, 1.0], [32.9, 540, 980, 1.1]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { const a = gc(t, 29.2, 30.2); [[YO2, 170, 1610, 98, 1, 0.55], [YO3, 900, 1620, 98, 2, 0.8], [EST, 720, 1690, 112, 3, 0.35], [ADM, 370, 1710, 116, 0, 0.66]].forEach(([K, x, z, R, f, u0]) => { yurOn(g, K, x, z, R, t, f, 4.2, p => yuz(p, (t + f) % 3 < 0.2 ? 'kapali' : 'acik', [0, 0], 0.7, 0, 0.5)); g.save(); g.globalAlpha *= a; omurK(g, x, z - 9.9 * R, 0.62, u0 + 0.02 * (t - 28), t); g.restore(); }); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 15. birçok arzumuz
  plan(32.4, 35.05, (u, t) => kamYol(t, [[31.9, 540, 1000, 1.0], [35.5, 540, 980, 1.08]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak' }); isikli(ctx, g => { kisiG(g, ADM, 540, 1720, 124, t, 0.3, p => { yuz(p, 'acik', [0.5 * Math.sin(t * 1.5), -0.7], 0.9, 0, 0.8); p.elA = [-0.95, 2.4]; p.elB = [0.95, 2.4]; }); dusBalon(g, 220, 700, 170, 130, 440, 960, gc(t, 32.5, 33.0), c => projeS(c, 0, 0, 0.7, -0.04)); dusBalon(g, 560, 470, 170, 130, 540, 860, gc(t, 32.9, 33.4), c => { for (const [x, y] of [[-60, 40], [0, 40], [60, 40], [-30, 0], [30, 0], [0, -40]]) sikke(c, x, y, 34); }); dusBalon(g, 870, 720, 170, 130, 640, 960, gc(t, 33.3, 33.8), c => ayakkabiK(c, 0, 48, 1.0, 1, '#c08a4a')); }, NURI); yakinToz(ctx, t, k, '#fff4d8', 0.34, 14);
  }, { renk: 'nur', gec: { tip: 'sis', s: 0.6 } }),
  // 16. muhali beklemek: merdivenle aya uzanmak
  plan(35.05, 37.75, (u, t) => kamYol(t, [[34.6, 540, 1000, 1.0], [38.2, 540, 960, 1.08]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gece', agac: 0 }); kat(ctx, k, 1, c => { merdivenK(c, 420, 1740, 640, 900, 130); }); isikli(ctx, g => { arkaKisi(g, ADM, { x: 530, zemin: 1500, R: 104, faz: 0, har: 0, egim: 8, basEgim: -6 + 2 * Math.sin(t * 2), elA: [-0.95, 0.9], elB: [1.2, -0.7 + 0.1 * Math.sin(t * 3)] }, t); }, IGG); yakinToz(ctx, t, k, '#c8d8ff', 0.36, 16);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 17. olmayacak işin peşinde koşmak: kanatlı altın
  plan(37.75, 40.47, (u, t) => kamYol(t, [[37.3, 540, 1040, 1.0], [40.9, 540, 1020, 1.08]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'aksam', kay: 150 * (t - 37.3) }); isikli(ctx, g => { yurOn(g, ADM, 380 + 20 * Math.sin(t * 2), 1720, 122, t, 0.3, 8, p => { p.don = 0.6; yuz(p, 'genis', [0.8, -0.4], 1, 0.2, 0.4); p.egim = 6 + 1.6 * Math.sin(t * 8); p.elB = [1.5, 0.3]; p.elTipB = 'acik'; p.elA = [-1.2, 1.6 + 0.3 * Math.sin(t * 8)]; }); ucanAltin(g, 830 + 30 * Math.sin(t * 2.2), 900 + 46 * Math.sin(t * 3.1), 74, t); }, IGA); yakinToz(ctx, t, k, '#ffd8a0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 18. vara yoğa kahır çekmek: bulutlar dağılır, elindeki güne şükreder
  plan(40.47, 44.1, (u, t) => kamYol(t, [[40.0, 540, 1020, 1.0], [44.6, 540, 1000, 1.1]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', ren: GUZD }); const q = gc(t, 42.6, 43.7); kararti(ctx, 0.2 * (1 - q), '20,16,50'); isikli(ctx, g => kisiG(g, ADM, 540, 1710, 124, t, 0.3, p => { yuz(p, q > 0.6 ? 'mutlu' : q > 0.1 ? 'kapali' : 'yari', [0.2 * Math.sin(t), 0.5], 0.8, -0.8 * (1 - q), -0.7 + 1.5 * q); p.basEgim = 7 * (1 - q); if (q > 0) kalpEl(p, q); }), IGA); dertB(ctx, 540, 560, 1.05, t, gc(t, 40.6, 41.3) * (1 - q)); dertB(ctx, 250, 760, 0.62, t + 2, gc(t, 41.0, 41.7) * (1 - q)); dertB(ctx, 840, 740, 0.66, t + 4, gc(t, 41.3, 42.0) * (1 - q)); guzYel(ctx, t, 14, 0.7); isikTane(ctx, t, 540, 1350, 12, 700, 260, q); yakinToz(ctx, t, k, '#ffe0a0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 19. kapanış: ailesiyle, vaktin kıymetini bilen adam; TAKİP ET
  plan(44.1, 51, (u, t) => kamYol(t, [[43.6, 540, 1050, 1.06], [50.4, 540, 1040, 1.0]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'safak' }); isikli(ctx, g => { kisiG(g, EST, 175, 1744, 108, t, 1.4, p => { p.don = 0.3; yuz(p, t % 3.4 < 1.7 ? 'acik' : 'mutlu', [0.2, 0], 0.7, 0, 0.9); kalpEl(p, 1); }); kisiG(g, ADM, 385, 1766, 118, t, 0.3, p => { yuz(p, t % 3.1 < 1.5 ? 'mutlu' : 'acik', [0, 0], 0.8, 0, 1); p.elA = [-0.95, 2.4]; p.elB = [0.95, 2.4]; }); cocG(g, KIZ_, 590, 1778, 134, t, 2.2, p => { yuz(p, t % 2.9 < 1.4 ? 'mutlu' : 'acik', [0, -0.1], 0.8, 0, 1); p.basEgim = -4 + 1.5 * Math.sin(t * 1.3); p.elB = ara([0.95, 2.4], [1.5, -0.3 + 0.12 * Math.sin(t * 6)], gc(t, 45.1, 45.6) * (1 - gc(t, 47.5, 48.0))); p.elTipB = 'acik'; p.elAciB = derece(12); }); }, NURI); yakinToz(ctx, t, k, '#fff4d8', 0.36, 16);
  }, { renk: 'nur', gec: { tip: 'sis', s: 0.6 } }),
];


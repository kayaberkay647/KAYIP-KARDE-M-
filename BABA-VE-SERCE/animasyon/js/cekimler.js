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

const kolsuz = (ctx, K, p, t) => insanCiz(ctx, K, Object.assign({}, p, { elA: null, elB: null }), t);
const kollar = (ctx, K, p, t) => { const B = p.R * (K.cocuk || 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0)); kolCiz(ctx, K, B, -1, p.elA, p.elTipA || 'acik', t, p.elAciA, p.esyaA); kolCiz(ctx, K, B, 1, p.elB, p.elTipB || 'acik', t, p.elAciB, p.esyaB); ctx.restore(); };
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
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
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
const yurOn = (g, K, x, z, R, t, f, hz, fn) => { const s = Math.sin(t * hz + f); return kisiG(g, K, x, z - 6 * Math.abs(s) * hz / 5, R, t, f, p => { yuz(p, 'acik', [0, -0.05], 0.6, 0, 0.3); p.egim = 1.4 * s; p.elA = [-1.02, 2.5 + 0.16 * s]; p.elB = [1.02, 2.5 - 0.16 * s]; if (fn) fn(p, s); }); };
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

const BASLIK = { satir: [['Babası ve serçe', 92], ['“BU NE?”', 118, 1]], y: 190, son: 3.4 };
const KAP = { t0: 78.1, y: 236, satir: [['Serçe kalbine konduysa', 78], ['sen de bu dala kon', 100, 1]], ren: ['#ff8a92', '#e04a66'], el: 'ogul' };
const SAYAC = [[13.62, 14.7, '4', 'kez', 84], [22.7, 24.5, '25', 'yıl önce', 84], [31.6, 33.16, '23', 'kez', 84]];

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
const BBA = KARAKTER.baba, OGL = KARAKTER.ogul, BGN = KARAKTER.babaG, COC = KARAKTER.cocuk, ANN = KARAKTER.anneY, GNC = KARAKTER.genc, AK1 = KARAKTER.ark1, AK2 = KARAKTER.ark2, EST = KARAKTER.esi, KZS = KARAKTER.kiz;
const B_SOZ = [[7.46, 7.78], [10.62, 11.0]], O_SOZ = [[8.42, 9.0], [11.04, 12.12], [16.22, 17.9]], C_SOZ = [[30.06, 30.64]];
const koltG = (g, K, x, z, R, t, f, fn) => temel(g, K, otur(x, z, R, t, f, K.cocuk || 1), x, z, R * 1.3, t, f, p => { p.elA = [-0.55, 2.2]; p.elB = [0.55, 2.2]; fn && fn(p); });
const cocG = (g, K, x, z, R, t, f, fn) => temel(g, K, dur(x, z, R, t, f, K.cocuk), x, z, R * 1.6 * K.cocuk, t, f, fn);
const yuruS = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.6 * (K.cocuk || 1), 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z - 5 * Math.abs(Math.sin(t * 3.0 + f)), R, faz: t * 3.0 + f, har: 0.45, egim: 0.9 * Math.sin(t * 3.0 + f), basEgim: 0, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o), t); };
const gz = (t, a = 'acik') => t % 3.4 < 0.14 ? 'kapali' : a;
// şimdiki park (sonbahar) ve 25 yıl önceki aynı park (bahar)
const parkS = (ctx, t, k, v = 'gun') => tepeDs(ctx, t, k, { v, ren: GUZD });
const parkO = (ctx, t, k) => { tepeDs(ctx, t, k, { v: 'safak', agac: 0 }); kat(ctx, k, 1, c => fidanS(c, 90, 1440, 1.25, t)); };
const parkBS = (ctx, v = 'gun') => bulB(ctx, 'prk' + v, g => tepeDs(g, 0, K0, { v, ren: GUZD }), 7, 560, 1000, 1.14);
const parkBO = ctx => bulB(ctx, 'prkO', g => { tepeDs(g, 0, K0, { v: 'safak', agac: 0 }); fidanS(g, 90, 1440, 1.25, 0); }, 7, 560, 1000, 1.14);
// yakın planda bankta oturanlar: tek kişi (R büyük) ya da baba solda, oğul sağda
const yakBank = (g, tek) => tek ? bankS(g, 540, 1990, 2000, 1.75) : bankS(g, 540, 1850, 1700, 1.5);
const yakT = (g, K, x, t, f, fn, y = 0) => koltG(g, K, x, 2190 + y, 180, t, f, fn);
const yakB = (g, t, fn) => koltG(g, BBA, 282, 1955, 158, t, 1.2, fn), yakO = (g, t, fn, K = OGL) => koltG(g, K, 800, 1935, 160, t, 0.3, fn);
// bankta ikisi: baba solda, oğul sağda
const bankta = (g, t, fb, fo) => { bankS(g, 545, 1560, 800); const b = koltG(g, BBA, 360, 1610, 112, t, 1.2, p => { yuz(p, gz(t + 0.6, 'yari'), [0.4, 0.2], 0.6, 0, 0.6); kon(p, t, B_SOZ, 0.6); if (fb) fb(p); }), o = koltG(g, OGL, 735, 1610, 112, t, 0.3, p => { yuz(p, gz(t), [-0.4, 0.1], 0.6, 0, 0.5); kon(p, t, O_SOZ, 0.4); if (fo) fo(p); }); return [b, o]; };
const yaprakG = (ctx, t, n = 12) => guzYel(ctx, t, n, 0.9, ['#e8953c', '#f2bc58', '#c8662e']);
const cicekU = (ctx, t, n = 14) => guzYel(ctx, t, n, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']);

const CEKIMLER = [
  // 1. babası, çalışan oğlunu iş yerinde ziyarete gelir
  plan(0, 2.56, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [3.1, 560, 1080, 1.06]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'gun', kay: 0 }); kat(ctx, k, 1, c => isyeriS(c, 800, 1500, 1.02)); isikli(ctx, g => { const q = gc(t, 0.5, 1.5), x = kar(150, 330, aralik(t, -0.4, 1.6)); kisiG(g, OGL, 770, 1700, 116, t, 0.3, p => { p.don = -0.4; yuz(p, t > 1.0 ? 'mutlu' : 'genis', [-0.7, 0], 0.8, 0, 0.9); p.elA = ara([-0.95, 2.6], [-1.45, 0.75], q); p.elB = ara([0.95, 2.6], [1.25, 1.1], q); p.elTipA = p.elTipB = 'acik'; }); yurOn(g, BBA, x, 1720, 114, Math.min(t, 1.6), 1.2, 5, p => { p.don = 0.5; yuz(p, 'mutlu', [0.7, 0], 0.7, 0, 0.9); p.elB = ara([1.0, 2.5], [1.35, 0.9], q); p.elTipB = 'acik'; p.basEgim = 4; }); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun' }),
  // 2. beraber parka giderler
  plan(2.56, 4.44, (u, t) => kamYol(t, [[2.1, 540, 1080, 1.0], [4.9, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    parkS(ctx, t, k); isikli(ctx, g => { const q = aralik(t, 2.0, 5.0); bankS(g, 760, 1440, 420, 0.62); yuruS(g, BBA, kar(300, 360, q), kar(1800, 1700, q), kar(122, 112, q), t, 0.6, { basEgim: 3, elB: [1.1, 2.3] }); yuruS(g, OGL, kar(710, 700, q), kar(1790, 1690, q), kar(124, 114, q), t, 1.6, { basEgim: -3, elA: [-1.1, 2.4] }); }, IG.gun); yaprakG(ctx, t); yakinToz(ctx, t, k, '#fff0d0', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 3. otururlar; baba bir serçe görür
  plan(4.44, 7.16, (u, t) => kamYol(t, [[4.0, 540, 1080, 1.0], [7.7, 540, 1090, 1.06]]), (ctx, t, u, k) => {
    parkS(ctx, t, k); const s = gc(t, 5.9, 6.4); isikli(ctx, g => { bankta(g, t, p => { yuz(p, s > 0.4 ? 'acik' : gz(t, 'yari'), [0.4 * s, 0.75 * s], 0.7 + 0.3 * s, 0, 0.8); p.basEgim = 6 * s; }, p => { yuz(p, gz(t), [0, 0.3], 0.6, 0, 0.5); }); serceKon(g, 560, 1880, 1.35, 1, t, aralik(t, 5.1, 6.0)); }, IG.gun); yaprakG(ctx, t); yakinToz(ctx, t, k, '#fff0d0', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 4. "Bu ne?" — "Serçe baba."
  plan(7.16, 9.4, (u, t) => kamYol(t, [[6.7, 540, 1000, 1.0], [9.9, 540, 990, 1.07]]), (ctx, t, u, k) => {
    parkBS(ctx); isikli(ctx, g => { yakBank(g); const q = gc(t, 7.1, 7.5) * (1 - gc(t, 8.3, 8.8)), s = gc(t, 8.2, 8.5); yakO(g, t, p => { p.don = -0.4; yuz(p, gz(t), s > 0.5 ? [-0.7, 0] : [-0.2, 0.7], 0.7, 0.1, 0.6); kon(p, t, O_SOZ, 0.6); p.basEgim = -3; }); yakB(g, t, p => { p.don = 0.4; yuz(p, 'acik', s > 0.5 ? [0.7, -0.1] : [0.5, 0.7], 0.8, 0.1, 0.5); kon(p, t, B_SOZ, 0.5); p.basEgim = 4; p.elB = ara([0.95, 2.6], [0.5, 1.75], q); p.elTipB = q > 0.3 ? 'isaret' : 'yumruk'; }); }, IG.gun); yaprakG(ctx, t, 8); yakinToz(ctx, t, k, '#fff0d0', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 5. biraz geçer, yine sorar: "Bu ne?"
  plan(9.4, 11.02, (u, t) => kamYol(t, [[8.9, 540, 1000, 1.0], [11.5, 540, 985, 1.07]]), (ctx, t, u, k) => {
    parkBS(ctx); isikli(ctx, g => { yakBank(g, 1); yakT(g, BBA, 430, t, 1.2, p => { p.don = 0.3; yuz(p, gz(t), t > 10.3 ? [0.7, 0] : [0.4, 0.8], 0.8, 0.1, 0.5); kon(p, t, B_SOZ, 0.5); p.basEgim = 5; const q = gc(t, 10.0, 10.5); p.elB = ara([0.95, 2.6], [1.15, 1.35], q); p.elTipB = q > 0.3 ? 'isaret' : 'yumruk'; }); serceBek(g, 885, 1425, 1.5, -1, t); }, IG.gun); yaprakG(ctx, t, 8); yakinToz(ctx, t, k, '#fff0d0', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 6. "Serçe dedim ya baba."
  plan(11.02, 12.18, (u, t) => kamYol(t, [[10.6, 540, 1000, 1.0], [12.7, 540, 990, 1.06]]), (ctx, t, u, k) => {
    parkBS(ctx); isikli(ctx, g => { yakBank(g, 1); yakT(g, OGL, 600, t, 0.3, p => { p.don = -0.4; yuz(p, gz(t, 'yari'), [-0.7, 0], 0.7, -0.2, 0); kon(p, t, O_SOZ, 0); p.basEgim = -4 + 3 * Math.sin(t * 5); p.elA = [-1.35, 0.8]; p.elTipA = 'acik'; }); }, IG.gun); yaprakG(ctx, t, 8); yakinToz(ctx, t, k, '#fff0d0', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 7. beş dakika içinde aynı soru: 4 kez
  plan(12.18, 14.74, (u, t) => kamYol(t, [[11.7, 540, 1080, 1.0], [15.2, 540, 1070, 1.06]]), (ctx, t, u, k) => {
    parkS(ctx, t, k); isikli(ctx, g => { serceBek(g, 545, 1300, 0.95, t % 4.4 < 2.2 ? 1 : -1, t); const n = 0.5 + 0.5 * Math.sin((t - 12.3) * 7.2); arkaKisi(g, BBA, { x: 285, zemin: 1920, R: 122, faz: 0, har: 0, egim: 2, basEgim: 6 + 3 * n, elA: [-0.98, 2.9], elB: ara([1.0, 1.4], [0.85, 0.5], n), elTipB: 'isaret' }, t); arkaKisi(g, OGL, { x: 805, zemin: 1920, R: 122, faz: 0, har: 0, egim: 0, basEgim: -8 * gc(t, 13.2, 14.2), elA: [-0.98, 2.9], elB: [0.98, 2.9] }, t); bankS(g, 545, 1830, 960, 1.15); }, IG.gun); yaprakG(ctx, t, 10); yakinToz(ctx, t, k, '#fff0d0', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 8. oğlu sinirlenmeye başlar
  plan(14.74, 16.2, (u, t) => kamYol(t, [[14.3, 540, 1000, 1.0], [16.7, 540, 980, 1.09]]), (ctx, t, u, k) => {
    parkBS(ctx); isikli(ctx, g => { yakBank(g, 1); const q = gc(t, 14.9, 15.7); yakT(g, kizar(OGL, 0.32 * q), 540, t, 0.3, p => { p.don = -0.3; yuz(p, 'yari', [-0.5, 0.1], 0.6 - 0.2 * q, -1.1 * q, -0.6 * q); p.agiz = { acik: 0, gulum: -0.7 * q }; p.basEgim = 2 * Math.sin(t * 9) * q; }); }, IG.gun); ofkeBulut(ctx, 800, 470, 0.95, t, gc(t, 15.0, 15.5), 0); yakinToz(ctx, t, k, '#fff0d0', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 9. "Baba, kaç kez söyleyeceğim? Serçe!"
  plan(16.2, 18.22, (u, t) => kamYol(t, [[15.8, 540, 1000, 1.0], [18.7, 540, 985, 1.07]]), (ctx, t, u, k) => {
    parkBS(ctx); isikli(ctx, g => { yakBank(g); const w = 0.5 + 0.5 * Math.sin(t * 6); yakB(g, t, p => { const q = gc(t, 16.8, 17.7); p.don = 0.3; yuz(p, 'yari', [0.3, 0.8 * q], 0.7, -0.8 * q, 0.1 - 0.7 * q); p.agiz = { acik: 0, gulum: 0.2 - 0.8 * q }; p.basEgim = 3 + 6 * q; }); yakO(g, t, p => { p.don = -0.45; yuz(p, 'genis', [-0.7, 0.1], 0.6, -1.1, -0.5); kon(p, t, O_SOZ, -0.5); p.basEgim = -4 + 2 * Math.sin(t * 7); p.elA = [-1.3, 0.55 + 0.25 * w]; p.elB = [1.35, 0.7 + 0.25 * w]; p.elTipA = p.elTipB = 'acik'; }, kizar(OGL, 0.32)); }, IG.gun); yaprakG(ctx, t, 8); yakinToz(ctx, t, k, '#fff0d0', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 10. baba sessizce cebinden eski bir defter çıkarır, oğluna uzatır
  plan(18.22, 21.84, (u, t) => kamYol(t, [[17.8, 540, 1080, 1.12], [22.3, 540, 1070, 1.24]]), (ctx, t, u, k) => {
    parkS(ctx, t, k, 'aksam'); isikli(ctx, g => { const c = yumusak(aralik(t, 19.0, 20.2)), v = yumusak(aralik(t, 20.75, 21.4)), X = kar(kar(395, 420, c), 560, v), Y = kar(kar(1330, 1190, c), 1200, v); let P; const [b] = bankta(g, t, p => { P = p; yuz(p, 'yari', [0.2 + 0.4 * v, 0.7 - 0.6 * v], 0.6, -0.4 + 0.3 * v, 0.05 + 0.35 * v); p.basEgim = 6 - 3 * v; p.elB = hedef(p, 1, X, Y); p.elTipB = 'yumruk'; }, p => { yuz(p, v > 0.3 ? 'genis' : 'yari', [-0.7, 0.3], 0.7, -0.2 + 0.4 * v, -0.1); p.elA = ara([-0.55, 2.2], hedef(p, 1, 610, 1235), v); p.elTipA = 'acik'; }); gorun(g, gc(t, 18.9, 19.2), g => defterE(g, X + 6, Y - 44, 0.86, 0.12 + 0.1 * v)); elCiz(g, BBA, 112, [X, Y + 8], 1, 'yumruk', t, 0); }, IGA); yaprakG(ctx, t, 10); yakinToz(ctx, t, k, '#ffe0b0', 0.32, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 11. oğlu bir açar
  plan(21.84, 23.16, (u, t) => kamYol(t, [[21.4, 540, 1000, 1.0], [23.6, 540, 1010, 1.07]]), (ctx, t, u, k) => {
    parkBS(ctx, 'aksam'); isikli(ctx, g => { yakBank(g, 1); yakT(g, OGL, 540, t, 0.3, p => { yuz(p, 'genis', [0, 0.9], 0.8, 0.2, 0); p.basEgim = 3; p.elA = hedef(p, 1, 348, 1478); p.elB = hedef(p, 1, 732, 1478); }); defterA(g, 540, 1278, 1.78, 0.015 * Math.sin(t), t); elCiz(g, OGL, 180, [340, 1470], -1, 'yumruk', t, 0); elCiz(g, OGL, 180, [740, 1470], 1, 'yumruk', t, 0); }, IGA); isikHale(ctx, 540, 1240, 420, 0.4 * gc(t, 22.0, 22.8), '#ffe9b0'); yakinToz(ctx, t, k, '#ffe0b0', 0.32, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 12. yirmi beş yıl öncesine ait günlük; sayfada şu yazar
  plan(23.16, 26.98, (u, t) => kamYol(t, [[22.7, 540, 900, 1.0], [27.5, 560, 860, 1.1]]), (ctx, t, u, k) => {
    parkBS(ctx, 'aksam'); sayfaM(ctx, t, aralik(t, 24.6, 26.8), aralik(t, 23.0, 24.6)); isikHale(ctx, 560, 700, 760, 0.28, '#ffe9b0'); yakinToz(ctx, t, k, '#ffe6b8', 0.36, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 13. "Bugün parkta oğlumla oturduk."  (aynı tepe, 25 yıl önce, bahar)
  plan(26.98, 28.96, (u, t) => kamYol(t, [[26.5, 560, 1080, 1.0], [29.4, 545, 1085, 1.07]]), (ctx, t, u, k) => {
    parkO(ctx, t, k); isinlar(ctx, 860, 300, 1300, 0.4, t, '#fff2cc'); isikli(ctx, g => { bankS(g, 575, 1560, 780); koltG(g, BGN, 425, 1610, 112, t, 1.2, p => { yuz(p, 'mutlu', [0.5, 0.3], 0.7, 0, 0.9); p.basEgim = 6; p.elB = hedef(p, 1, 640, 1330); p.elTipB = 'acik'; }); koltG(g, COC, 720, 1590, 132, t, 0.3, p => { yuz(p, gz(t), [-0.6, -0.4], 0.8, 0, 0.9); p.basEgim = -5 + 2 * Math.sin(t * 2.4); }); }, NURI); cicekU(ctx, t); yakinToz(ctx, t, k, '#fff0e0', 0.36, 16);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.7 } }),
  // 14. bir serçe gördüm; "Bu ne baba?"
  plan(28.96, 31.56, (u, t) => kamYol(t, [[28.5, 540, 1130, 1.08], [32.0, 540, 1130, 1.16]]), (ctx, t, u, k) => {
    parkO(ctx, t, k); isikli(ctx, g => { const q = gc(t, 29.4, 29.9), s = gc(t, 30.7, 31.1); bankS(g, 330, 1500, 560, 0.86); koltG(g, BGN, 330, 1550, 104, t, 1.2, p => { yuz(p, s > 0.5 ? 'mutlu' : gz(t), [0.8, 0.3], 0.7, 0, 0.9); p.basEgim = 5; }); cocG(g, COC, 640, 1640, 148, t, 0.3, p => { p.don = 0.3 - 0.5 * s; yuz(p, 'genis', s > 0.5 || t > 30.0 ? [-0.6, -0.5] : [0.7, 0.8], 1, 0, 0.6); kon(p, t, C_SOZ, 0.7); p.elB = ara([0.95, 2.6], [1.5, 1.45], q); p.elTipB = q > 0.3 ? 'isaret' : 'yumruk'; p.basEgim = t > 30.0 ? -7 : 3; }); serceBek(g, 880, 1870, 1.3, -1, t); }, NURI); cicekU(ctx, t, 10); yakinToz(ctx, t, k, '#fff0e0', 0.36, 16);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 15. yirmi üç kez sordu
  plan(31.56, 33.2, (u, t) => kamYol(t, [[31.1, 540, 1000, 1.0], [33.7, 540, 1000, 1.07]]), (ctx, t, u, k) => {
    parkBO(ctx); isikli(ctx, g => { const e = Math.abs(Math.sin(t * 5.4)); bustG(g, COC, 540, 1010 - 22 * e, 190, t, 0.3, p => { yuz(p, 'genis', [0.3 * Math.sin(t * 5.4), -0.4], 1, 0.1, 0.9); p.basEgim = 6 * Math.sin(t * 5.4); p.elB = [1.35, 0.6 + 0.4 * e]; p.elTipB = 'isaret'; p.elA = [-0.95, 2.4]; }); serceD(g, 890, 760, 0.8, -1, t, { kanat: 0.5 + 0.5 * Math.sin(t * 30) }); }, NURI); cicekU(ctx, t, 10); yakinToz(ctx, t, k, '#fff0e0', 0.36, 16);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 16. yirmi üç kez gülerek cevapladım
  plan(33.2, 35.4, (u, t) => kamYol(t, [[32.8, 540, 1000, 1.0], [35.9, 540, 990, 1.08]]), (ctx, t, u, k) => {
    parkBO(ctx); isikli(ctx, g => { const e = Math.abs(Math.sin(t * 4)); bustG(g, BGN, 400, 910, 172, t, 1.2, p => { p.don = 0.4; yuz(p, 'mutlu', [0.6, 0.4], 0.6, 0.1, 1); p.agiz = { acik: 0.25, gulum: 1 }; p.basEgim = 6 + 2.5 * Math.sin(t * 6); p.elB = [1.0, 1.55]; p.elTipB = 'acik'; }); bustG(g, COC, 780, 1130 - 8 * e, 166, t, 0.3, p => { p.don = -0.4; yuz(p, 'mutlu', [-0.6, -0.5], 0.8, 0, 1); p.basEgim = -6 + 2 * Math.sin(t * 5); }); }, NURI); kalpUcus(ctx, t, 600, 760, 5, 0.85, 160, 260); cicekU(ctx, t, 10); yakinToz(ctx, t, k, '#fff0e0', 0.36, 16);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 17. o küçük sesi duymak için 24 kez daha sorsaydı, yine cevaplardım
  plan(35.4, 39.64, (u, t) => kamYol(t, [[34.9, 540, 1100, 1.02], [40.1, 540, 1130, 1.2]]), (ctx, t, u, k) => {
    parkO(ctx, t, k); isinlar(ctx, 860, 300, 1300, 0.5, t, '#fff2cc'); isikHale(ctx, 540, 1250, 620, 0.5, '#fff0c8'); isikli(ctx, g => { sarilH(g, BGN, COC, 540, 1640, 132, t, 0.4); serceBek(g, 850, 1880, 1.25, -1, t); }, NURI); kalpUcus(ctx, t, 540, 960, 6, 0.9, 170, 320); isikTane(ctx, t, 540, 1620, 16, 900, 360, 0.7); cicekU(ctx, t, 12); yakinToz(ctx, t, k, '#fff0e0', 0.4, 18);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 18. Rabbimiz: onlardan biri veya ikisi senin yanında yaşlanırsa
  plan(39.64, 43.5, (u, t) => kamYol(t, [[39.2, 540, 1080, 1.0], [44.0, 540, 1080, 1.1]]), (ctx, t, u, k) => {
    parkS(ctx, t, k, 'aksam'); const q = gc(t, 39.8, 41.6), h = gc(t, 41.4, 42.4); isikHale(ctx, 540, 260, 900, 0.65 * q, '#fff4d4'); isinlar(ctx, 540, 180, 1500, 0.55 * q, t, '#fff0c8'); isikli(ctx, g => { kisiG(g, OGL, 540, 1520, 112, t, 0.3, p => { yuz(p, 'yari', [0, 0.6], 0.6, 0, 0.7); p.basEgim = 3 * Math.sin(t * 0.8); p.elA = ara([-0.95, 2.6], hedef(p, 1, 372, 1190), h); p.elB = ara([0.95, 2.6], hedef(p, 1, 708, 1190), h); p.elTipA = p.elTipB = 'acik'; }); bankS(g, 540, 1570, 760); koltG(g, BBA, 345, 1625, 106, t, 1.2, p => { yuz(p, t > 41.6 ? 'mutlu' : gz(t, 'yari'), [0.5, -0.1], 0.6, 0, 0.8); p.basEgim = 4; }); koltG(g, ANN, 735, 1625, 106, t, 2.1, p => { yuz(p, t > 41.9 ? 'mutlu' : gz(t + 1, 'yari'), [-0.5, -0.1], 0.6, 0, 0.8); p.basEgim = -4; }); }, IGA); isikTane(ctx, t, 540, 1500, 14, 1000, 420, 0.7 * q); yaprakG(ctx, t, 8); yakinToz(ctx, t, k, '#ffe6b8', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 19. sakın onlara öf bile deme
  plan(43.5, 46.02, (u, t) => kamYol(t, [[43.0, 540, 1000, 1.0], [46.5, 540, 985, 1.08]]), (ctx, t, u, k) => {
    parkBS(ctx, 'aksam'); const q = gc(t, 43.9, 44.5), n = gc(t, 44.62, 45.1) * (1 - gc(t, 45.4, 45.9)); isikli(ctx, g => { yakBank(g, 1); yakT(g, OGL, 540, t, 0.3, p => { yuz(p, t > 45.1 ? 'kapali' : 'acik', [0, 0.2], 0.7, -0.3, 0); p.basEgim = 3 * Math.sin(t * 1.4) + 3 * gc(t, 45, 45.6); p.elB = ara([0.95, 2.6], hedef(p, 1, 578, 1186), q); p.elTipB = q > 0.4 ? 'isaret' : 'yumruk'; }); }, IGA); pufS(ctx, 290, 700 - 60 * gc(t, 44.6, 46.2), 0.8, t, n); isikHale(ctx, 290, 650, 260, 0.6 * gc(t, 45.3, 45.7) * (1 - gc(t, 45.8, 46.4)), '#fff0c8'); yakinToz(ctx, t, k, '#ffe6b8', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 20. "Bağırma" demiyor; "kırma, incitme" demiyor
  plan(46.02, 50.02, (u, t) => kamYol(t, [[45.6, 540, 1080, 1.0], [50.5, 540, 1070, 1.07]]), (ctx, t, u, k) => {
    parkS(ctx, t, k, 'gece'); const a = gc(t, 46.9, 47.5), b = gc(t, 48.4, 49.0); isikli(ctx, g => { kisiG(g, OGL, 540, 1760, 122, t, 0.3, p => { yuz(p, gz(t), t < 48.4 ? [-0.6, -0.8] : [0.6, -0.8], 0.8, -0.2, 0); p.basEgim = t < 48.4 ? -5 : 5; p.elA = [-0.95, 2.4]; p.elB = [0.35, 0.95]; p.elTipB = 'acik'; }); }, IGG); dusBalon(ctx, 262, 620, 220, 190, 430, 960, a, g => { g.save(); g.beginPath(); g.ellipse(0, 0, 214, 186, 0, 0, 7); g.clip(); bustG(g, kizar(OGL, 0.5), -40, 10, 74, t, 0.3, p => { p.don = 0.4; yuz(p, 'kapali', [0.6, 0], 0.4, -1.2, -0.6); p.agiz = { acik: 0.9, gulum: -0.5 }; }); g.save(); g.translate(60, 26); g.scale(0.34, 0.34); g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.strokeStyle = '#d8584c'; g.lineWidth = 24; g.beginPath(); g.arc(0, 0, 90 + i * 90 + 10 * Math.sin(t * 16 + i), -0.5, 0.5); g.stroke(); } g.restore(); g.restore(); }); dusBalon(ctx, 806, 640, 220, 190, 640, 960, b, g => { const c = gc(t, 49.0, 49.4); g.save(); g.scale(1.25, 1.25); for (const s of [-1, 1]) { g.save(); g.translate(s * 13 * c, 6); g.rotate(s * 0.14 * c); g.beginPath(); g.moveTo(0, 76); g.bezierCurveTo(s * 112, 2, s * 84, -84, s * 40, -84); g.quadraticCurveTo(s * 10, -84, 0, -46); if (c > 0.02) { g.lineTo(-10, -18); g.lineTo(10, 8); g.lineTo(-8, 40); } g.closePath(); boya(g, '#e8667a', KONTUR, 5); g.restore(); } g.restore(); }); yakinToz(ctx, t, k, '#c8d8ff', 0.34, 16);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 21. en küçük bir iç çekiş, tek bir nefes: öf
  plan(50.02, 53.54, (u, t) => kamYol(t, [[49.6, 540, 1000, 1.0], [54.0, 540, 985, 1.09]]), (ctx, t, u, k) => {
    parkBS(ctx, 'aksam'); const n = gc(t, 50.9, 51.6), v = aralik(t, 50.9, 54.6); isikli(ctx, g => { yakBank(g); yakB(g, t, p => { const q = gc(t, 52.2, 53.3); p.don = 0.35; yuz(p, 'yari', [0.5, 0.2 + 0.4 * q], 0.7, -0.7 * q, 0.5 - 0.9 * q); p.agiz = { acik: 0, gulum: 0.5 - 0.9 * q }; p.basEgim = 3 + 4 * q; }); yakO(g, t, p => { const q = gc(t, 50.4, 51.0); p.don = -0.3; yuz(p, 'yari', [-0.6, 0.1], 0.6, -0.5, -0.3); p.agiz = { acik: 0.16 * q * (1 - gc(t, 51.9, 52.4)), gulum: -0.5 }; p.basEgim = 5 * q; p.egim = -1.5 * Math.sin(Math.PI * aralik(t, 50.1, 51.6)); }); }, IGA); pufS(ctx, kar(735, 500, Math.sqrt(v)), kar(975, 600, v * v), 0.34 + 0.6 * v, t, n); yakinToz(ctx, t, k, '#ffe6b8', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 22. Allah bunu bile yasaklıyor: nefes, ışıkta dağılır
  plan(53.54, 56.12, (u, t) => kamYol(t, [[53.1, 540, 1000, 1.0], [56.6, 520, 985, 1.09]]), (ctx, t, u, k) => {
    parkBS(ctx, 'aksam'); const q = gc(t, 54.2, 55.0), d = gc(t, 54.7, 55.5); isikHale(ctx, 540, 160, 820, 0.6 * q, '#fff4d4'); isinlar(ctx, 560, 60, 1500, 0.6 * q, t, '#fff0c8'); isikli(ctx, g => { yakBank(g, 1); yakT(g, BBA, 400, t, 1.2, p => { p.don = 0.3; yuz(p, d > 0.5 ? 'acik' : 'yari', [0.6, 0.1], 0.7, -0.6 + 0.7 * d, -0.4 + 1.0 * d); p.agiz = { acik: 0, gulum: -0.4 + 1.0 * d }; p.basEgim = 5 - 3 * d; }); }, IGA); pufS(ctx, 800 - 60 * aralik(t, 53.2, 55), 800, 1.05 + 0.4 * d, t, 1 - d); isikHale(ctx, 750, 800, 330, 0.8 * q * (1 - gc(t, 55.4, 56.2)), '#fff2cc'); isikTane(ctx, t, 750, 940, 18, 420, 200, 0.9 * d); yakinToz(ctx, t, k, '#ffe6b8', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 23. 17-18 yaşında birinin bunu anlaması
  plan(56.12, 59.86, (u, t) => kamYol(t, [[55.7, 540, 1080, 1.0], [60.4, 540, 1070, 1.08]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'gun', kay: 0.4 }); isikli(ctx, g => { kisiG(g, AK1, 200, 1600, 104, t, 1.4, p => { p.don = 0.4; yuz(p, 'mutlu', [0.6, 0], 0.7, 0, 0.9); p.elB = [1.4, 0.5 + 0.12 * Math.sin(t * 6)]; p.elTipB = 'acik'; p.egim = 1.6 * Math.sin(t * 3); }); kisiG(g, AK2, 890, 1610, 104, t, 2.4, p => { p.don = -0.4; yuz(p, 'mutlu', [-0.6, 0], 0.7, 0, 0.9); p.egim = 1.6 * Math.sin(t * 3 + 2); p.elA = [-1.3, 0.9]; p.elTipA = 'acik'; }); const p = kisiG(g, GNC, 545, 1730, 122, t, 0.3, p => { yuz(p, gz(t), [0.1, 0.8], 0.7, 0.1, 0.9); p.basEgim = 4 + 4 * Math.sin(t * 5.2); p.egim = 1.4 * Math.sin(t * 5.2); p.elB = [0.42, 1.35]; p.elTipB = 'yumruk'; p.elA = [-0.95, 2.4]; }); const [X, Y] = elYeri(p, p.elB); telefonG(g, X, Y - 40, 1.0, 0.1); elCiz(g, GNC, 122, [X, Y], 1, 'yumruk', t, 0); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 24. babasının, annesinin kıymetini anlaması çok kolay değil
  plan(59.86, 62.98, (u, t) => kamYol(t, [[59.4, 540, 1080, 1.0], [63.5, 540, 1080, 1.08]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { const q = gc(t, 60.0, 60.8), w = 0.12 * Math.sin(t * 5); kisiG(g, BBA, 215, 1560, 102, t, 1.2, p => { p.don = 0.3; yuz(p, 'yari', [0.7, 0.3], 0.7, -0.4, 0.4); p.elB = ara([0.95, 2.6], [1.4, 0.6 + w], q); p.elTipB = 'acik'; p.basEgim = 4; }); kisiG(g, ANN, 440, 1545, 100, t, 2.1, p => { p.don = 0.3; yuz(p, 'yari', [0.7, 0.3], 0.7, -0.4, 0.4); kalpEl(p, q); p.basEgim = 4; }); const p = kisiG(g, GNC, 790, 1745, 124, t, 0.3, p => { p.don = 0.5; yuz(p, gz(t), [0.5, 0.8], 0.6, 0, 0.7); p.basEgim = 6 + 3 * Math.sin(t * 5.2); p.elB = [0.5, 1.3]; p.elTipB = 'yumruk'; }); const [X, Y] = elYeri(p, p.elB); telefonG(g, X, Y - 40, 1.0, 0.1); elCiz(g, GNC, 124, [X, Y], 1, 'yumruk', t, 0); }, IGA); yakinToz(ctx, t, k, '#ffe6b8', 0.32, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 25. ne kadar anlatırsan anlat, al bu videoyu gönder
  plan(62.98, 65.88, (u, t) => kamYol(t, [[62.5, 540, 960, 1.0], [66.4, 540, 950, 1.06]]), (ctx, t, u, k) => {
    bulB(ctx, 'cadTel', g => caddeDs(g, 0, K0, { v: 'gun', kay: 0 }), 9, 540, 1000, 1.1); const q = yumusak(aralik(t, 64.35, 65.05)); telMakS(ctx, t, q, gc(t, 65.3, 65.5), c => { bankS(c, 172, 372, 250, 0.7); c.save(); c.beginPath(); c.rect(0, 0, 344, 440); c.clip(); for (const [K, x, d] of [[BBA, 118, 0.3], [OGL, 226, -0.3]]) koltG(c, K, x, 388, 35, t, x, p => { yuz(p, 'mutlu', [d * 2, 0], 0.6, 0, 0.8); }); serceD(c, 172, 424, 0.3, 1, t); c.restore(); }, [62.9, 63.3, 63.7, 64.05].map(a => gc(t, a, a + 0.25))); const e = gc(t, 63.9, 64.3) * (1 - gc(t, 64.5, 65.0)); isikli(ctx, g => { elCiz(g, GNC, 260, [kar(900, 770, e), kar(1560, 1470, e)], 1, 'isaret', t, derece(-28)); }, IG.gun); yakinToz(ctx, t, k, '#fff4d8', 0.3, 12);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 26. o gençlik heyecanıyla çok idrak edilmeyebiliyor
  plan(65.88, 69.94, (u, t) => kamYol(t, [[65.4, 540, 1080, 1.0], [70.5, 540, 1080, 1.07]]), (ctx, t, u, k) => {
    parkS(ctx, t, k); const zip = f => 46 * Math.abs(Math.sin(t * 3.4 + f)); isikli(ctx, g => { bankS(g, 905, 1440, 330, 0.62); koltG(g, BBA, 850, 1462, 58, t, 1.2, p => { yuz(p, 'mutlu', [-0.6, 0.2], 0.6, 0, 0.8); }); koltG(g, ANN, 962, 1462, 58, t, 2.2, p => { yuz(p, 'mutlu', [-0.6, 0.2], 0.6, 0, 0.8); }); [[AK1, 150, 1690, 1.3], [AK2, 690, 1690, 2.3], [GNC, 420, 1760, 0]].forEach(([K, x, z, f]) => { const h = zip(f); golge(g, x, z + 4, 150, 0.22); kisiG(g, K, x, z - h, 98, t, f, p => { yuz(p, 'mutlu', [0, -0.4], 0.8, 0.2, 1); const w = 0.2 * Math.sin(t * 6 + f); p.elA = [-1.5, 0.2 + w]; p.elB = [1.5, 0.2 - w]; p.elTipA = p.elTipB = 'acik'; p.egim = 3 * Math.sin(t * 3.4 + f); }); }); futbolTopu(g, 280 + 280 * (0.5 + 0.5 * Math.sin(t * 1.7)), 900 - 170 * Math.abs(Math.sin(t * 3.4)), 44, t * 3); }, IG.gun); yaprakG(ctx, t, 8); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 27. peki ne zaman anlıyor insan annesini, babasını?
  plan(69.94, 72.76, (u, t) => kamYol(t, [[69.5, 540, 1080, 1.02], [73.3, 540, 1080, 1.12]]), (ctx, t, u, k) => {
    parkS(ctx, t, k, 'aksam'); isikli(ctx, g => { bankS(g, 545, 1560, 800); koltG(g, OGL, 545, 1610, 118, t, 0.3, p => { yuz(p, gz(t, 'yari'), t > 71.6 ? [0, -0.6] : [0, 0.8], 0.6, -0.4, 0.05); p.basEgim = t > 71.6 ? -2 : 5; p.elA = [-0.42, 2.0]; p.elB = [0.42, 2.0]; }); defterE(g, 545, 1330, 0.95, 0.08); elCiz(g, OGL, 118, [478, 1370], -1, 'acik', t, derece(60)); elCiz(g, OGL, 118, [612, 1370], 1, 'acik', t, derece(-60)); serceBek(g, 830, 1870, 1.25, -1, t); }, IGA); yaprakG(ctx, t, 16); yakinToz(ctx, t, k, '#ffe0b0', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 28. insan baba olunca anlıyor babasını
  plan(72.76, 75.24, (u, t) => kamYol(t, [[72.3, 540, 1080, 1.0], [75.8, 540, 1085, 1.08]]), (ctx, t, u, k) => {
    parkS(ctx, t, k); isinlar(ctx, 860, 300, 1300, 0.4, t, '#fff2cc'); isikli(ctx, g => { const q = gc(t, 73.5, 74.2), s = gc(t, 74.3, 74.8); bankS(g, 470, 1560, 780); koltG(g, BBA, 265, 1610, 108, t, 1.2, p => { yuz(p, 'mutlu', [0.6, 0.1], 0.6, 0, 1); p.basEgim = 5; }); koltG(g, OGL, 610, 1610, 112, t, 0.3, p => { yuz(p, s > 0.5 ? 'mutlu' : 'acik', s > 0.4 ? [-0.7, 0] : [0.7, 0.5], 0.7, 0, 0.9); p.basEgim = 6 - 10 * s; p.elB = hedef(p, 1, 800, 1420); p.elTipB = 'acik'; p.elA = ara([-0.55, 2.2], hedef(p, 1, 372, 1215), s); p.elTipA = 'acik'; }); cocG(g, KZS, 890, 1700, 128, t, 0.3, p => { p.don = 0.2; yuz(p, 'genis', [-0.3, 0.8], 0.9, 0.1, 0.9); p.elA = ara([-0.95, 2.6], [-1.3, 1.5], q); p.elTipA = 'isaret'; p.basEgim = -4; }); serceBek(g, 560, 1880, 1.3, 1, t); }, IG.gun); kalpUcus(ctx, t, 440, 940, 4, 0.8 * gc(t, 74.3, 74.9), 120, 240); yaprakG(ctx, t, 8); yakinToz(ctx, t, k, '#fff4d8', 0.32, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 29. anne olunca anlıyor annesini
  plan(75.24, 77.5, (u, t) => kamYol(t, [[74.8, 540, 1010, 1.0], [78.0, 540, 1000, 1.07]]), (ctx, t, u, k) => {
    parkBS(ctx, 'aksam'); isikHale(ctx, 560, 900, 700, 0.35, '#fff0c8'); isikli(ctx, g => { bustG(g, ANN, 290, 830, 158, t, 2.1, p => { p.don = 0.4; yuz(p, 'mutlu', [0.6, 0.4], 0.6, 0, 1); p.basEgim = 7; p.elB = [1.3, 1.35]; p.elTipB = 'acik'; }); const p = bust(745, 880, 166, t, 0.4), s = Math.sin(t * 1.9); yuz(p, t > 76.3 ? 'mutlu' : 'yari', t > 76.2 ? [-0.6, 0] : [-0.1, 0.9], 0.5, 0, 0.9); p.don = -0.2; p.basEgim = t > 76.2 ? -7 : 5; p.egim = 1.2 * s; p.elA = [-0.46, 1.62]; p.elB = [0.72, 1.36]; p.elTipA = p.elTipB = 'acik'; nefes(p, t); anneBebek(g, EST, p, t, 166, 0, [762, 1236, 1.75, -0.16 + 0.03 * Math.sin(t * 1.4)]); }, IGA); kalpUcus(ctx, t, 520, 760, 4, 0.8, 140, 240); yakinToz(ctx, t, k, '#ffe6b8', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // kapanış: aynı bank, bir arada; serçe de yanlarında
  plan(77.5, 83.7, (u, t) => kamYol(t, [[77.0, 540, 1080, 1.0], [83.7, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    parkS(ctx, t, k, 'aksam'); isinlar(ctx, 540, 900, 1400, 0.4, t, '#ffe9b8'); isikli(ctx, g => { bankS(g, 400, 1590, 760); koltG(g, BBA, 185, 1640, 100, t, 1.2, p => { yuz(p, t % 3.4 < 1.8 ? 'mutlu' : 'acik', [0.3, 0], 0.7, 0, 1); p.basEgim = 4; }); koltG(g, ANN, 400, 1640, 98, t, 2.1, p => { yuz(p, t % 3 < 1.4 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 1); }); koltG(g, OGL, 615, 1640, 102, t, 0.3, p => { yuz(p, t % 3.8 < 1.8 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 1); p.basEgim = -4; }); cocG(g, KZS, 300, 1790, 116, t, 0.6, p => { yuz(p, 'mutlu', [0.2, 0], 0.8, 0, 1); p.elA = [-1.2, 0.2 + 0.15 * Math.sin(t * 5)]; p.elTipA = 'acik'; }); serceBek(g, 540, 1810, 1.2, -1, t); }, IGA); kalpUcus(ctx, t, 400, 1080, 6, 0.8, 220, 320); yaprakG(ctx, t, 10); yakinToz(ctx, t, k, '#ffe6b8', 0.36, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


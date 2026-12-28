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

const kollar = (ctx, K, p, t) => { const B = p.R * (K.cocuk || 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0)); kolCiz(ctx, K, B, -1, p.elA, p.elTipA || 'acik', t, p.elAciA, p.esyaA); kolCiz(ctx, K, B, 1, p.elB, p.elTipB || 'acik', t, p.elAciB, p.esyaB); ctx.restore(); };
function kalp(ctx, x, y, s, a, t = 0) { if (a <= 0.01) return; ctx.save(); ctx.translate(x, y); const z = s * (1 + 0.05 * Math.sin(t * 5)); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, z * 5.2, '#ffd08a', 0.62 * a); hale(ctx, 0, 0, z * 2.4, '#ffe6bc', 0.6 * a); ctx.restore(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.moveTo(0, z * 0.95); ctx.bezierCurveTo(-z * 1.5, -z * 0.1, -z * 0.9, -z * 1.15, 0, -z * 0.42); ctx.bezierCurveTo(z * 0.9, -z * 1.15, z * 1.5, -z * 0.1, 0, z * 0.95); const g = ctx.createLinearGradient(0, -z, 0, z); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#ffb9a8'); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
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
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

const BASLIK = { satir: [['Umreye gidenler', 104], ['SAÇ NEDEN KAZITILIR?', 90, 1]], y: 190, son: 3.4 };
const KAP = { t0: 72.3, y: 236, satir: [['Kâbe’yi özleyen kalp', 82], ['bizimle yola çıksın', 98, 1]], ren: ['#ff8a92', '#e04a66'], el: 'dede' };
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
const koltG = (g, K, x, z, R, t, f, fn) => temel(g, K, otur(x, z, R, t, f, K.cocuk || 1), x, z, R * 1.3, t, f, p => { p.elA = [-0.55, 2.2]; p.elB = [0.55, 2.2]; fn && fn(p); });
const cocG = (g, K, x, z, R, t, f, fn) => temel(g, K, dur(x, z, R, t, f, K.cocuk), x, z, R * 1.6 * K.cocuk, t, f, fn);
const yuruS = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.6 * (K.cocuk || 1), 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z - 5 * Math.abs(Math.sin(t * 3.0 + f)), R, faz: t * 3.0 + f, har: 0.45, egim: 0.9 * Math.sin(t * 3.0 + f), basEgim: 0, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o), t); };
const yurOn = (g, K, x, z, R, t, f, hz, fn) => { const s = Math.sin(t * hz + f); return temel(g, K, dur(x, z - 6 * Math.abs(s), R, t, f, K.cocuk || 1), x, z, R * 1.6 * (K.cocuk || 1), t, f, p => { p.egim = 1.4 * s; p.elA = [-1.02, 2.55 + 0.14 * s]; p.elB = [1.02, 2.55 - 0.14 * s]; fn && fn(p); }); };
const gz = (t, a = 'acik') => t % 3.4 < 0.14 ? 'kapali' : a;
const cicekU = (ctx, t, n = 14) => guzYel(ctx, t, n, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']);
const NURI = { sol: false, a: 0.26, b: 0.2, isik: '#fff0c0', golge: '#5a4a86' };
const ZNG = KARAKTER.zengin, ISC = KARAKTER.isci, GNC = KARAKTER.genc, DDE = KARAKTER.dede, BRB = KARAKTER.berber, MMR = KARAKTER.memur, HNM = KARAKTER.hanim, KIZ_ = KARAKTER.kiz, NNE = KARAKTER.nine, CCE = KARAKTER.cocuk;
const DORT = [DDE, ZNG, ISC, GNC], DORTX = [130, 402, 676, 950];
const S_DUA = [[34.9, 35.28], [35.32, 37.96], [38.0, 40.76]], S_MEM = [[50.3, 52.96]];
// dört kişilik sıra: kf(i) hangi kılıkta, fn(p, i) duruş
const siraI = (g, t, kf, fn, z = 1690, R = 96) => DORT.forEach((K, i) => kisiG(g, kf(K, i), DORTX[i], z + (i % 2 ? 20 : 0), R, t, i * 1.3 + 0.4, p => { p.onKol = kf(K, i).ust.tip === 'ihram' ? ihramOn : null; fn && fn(p, i, K); }));
const ihrG = (g, K, x, z, R, t, f, fn) => kisiG(g, K, x, z, R, t, f, p => { p.onKol = ihramOn; fn && fn(p); });
const arkI = (g, K, x, z, R, t, f, o) => arkaDur(g, K, x, z, R, t, f, Object.assign({ elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o));
// tıraş koltuğu, müşteri ve berber: u tıraşın ilerleyişi
const berberG = (g, K, x, z, R, t, u, fn) => { koltukI(g, x, z, R / 100); const ciz = kel => { const M = IHRM(K, kel); return temel(g, M, otur(x, z - 0.6 * R, R, t, 0.3, 1), x, z, 1, t, 0.3, p => { p.elA = [-0.5, 2.4]; p.elB = [0.5, 2.4]; yuz(p, 'mutlu', [0, 0], 0.6, 0, 0.9); p.basEgim = 0; p.egim = 0; fn && fn(p); }); }; const P = ciz(1); if (u < 0.99) { g.save(); g.beginPath(); g.rect(P.x + (-1.7 + 3.4 * u) * R, P.y - 3.4 * R, 4 * R, 2.35 * R); g.clip(); ciz(0); g.restore(); } onlukI(g, P.x, P.y, R, z - 1.5 * R); const a = Math.PI * (1.12 + 0.62 * u) + 0.05 * Math.sin(t * 9), kx = P.x, ky = P.y - 1.3 * R, tx = kx + Math.cos(a) * 1.04 * R, ty = ky + Math.sin(a) * 1.1 * R, hx = kx + (Math.cos(a) * 1.04 + 0.56) * R, hy = ky + (Math.sin(a) * 1.1 - 0.34) * R, bx = x + 2.72 * R; kisiG(g, BRB, bx, z - 90, R * 1.04, t, 1.4, p => { yuz(p, gz(t), [-0.8, 0.3], 0.6, 0, 0.9); p.basEgim = -9 + 1.5 * Math.sin(t * 1.1); p.egim = -4; p.elA = hedef(p, 1, hx, hy); p.elB = [0.95, 2.5]; }); usturaI(g, kar(hx, tx, 0.18), kar(hy, ty, 0.18), R / 210, Math.atan2(tx - hx, -(ty - hy))); g.beginPath(); g.arc(hx, hy, 0.3 * R, 0, 7); boya(g, BRB.deri, KONTUR, 5); return P; };
const SH = [KARAKTER.shA, KARAKTER.shB, KARAKTER.shC].map(K => IHRA(K));
const tepeBul = (ctx, v) => bulB(ctx, 'tb' + v, g => gokTepeB(g, 0, K0, { v }), 7, 560, 1000, 1.14);

const CEKIMLER = [
  // 1. ihram demek kefen demek: Kâbe'ye doğru beyaz örtüler
  plan(0, 2.24, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [2.9, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    haremI(ctx, t, k, { v: 'safak' }); isinlar(ctx, 540, 700, 1300, 0.4, t, '#fff0c8'); isikli(ctx, g => { const h = aralik(t, -0.4, 3); [[GNC, 175, 1700, 100, 0.3], [DDE, 905, 1700, 100, 1.4], [ZNG, 540, 1790, 116, 2.2]].forEach(([K, x, z, R, f]) => { const s = Math.sin(t * 3 + f); arkI(g, IHRA(K), x, z - 40 * h - 5 * Math.abs(s), R * (1 - 0.03 * h), t, f, { faz: t * 3 + f, har: 0.35, egim: 0.8 * s }); }); }, NURI); isikTane(ctx, t, 540, 1500, 16, 1000, 420, 0.8, '#fff6dc'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun' }),
  // 2. hepimiz ihramlarımızı giyeceğiz, hepimiz eşit olacağız
  plan(2.24, 4.66, (u, t) => kamYol(t, [[1.8, 540, 1080, 1.0], [5.3, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    haremI(ctx, t, k, { v: 'safak' }); const q = kar(-260, 1340, yumusak(aralik(t, 2.55, 3.6))), ps = (p, i) => { yuz(p, t > 3.7 ? ((t + i * 0.7) % 2.6 < 1.4 ? 'mutlu' : 'acik') : 'acik', [0, 0.1], 0.7, 0, 0.9); }; isikli(ctx, g => { g.save(); g.beginPath(); g.rect(q, -400, 3000, 3200); g.clip(); siraI(g, t, K => K, ps); g.restore(); g.save(); g.beginPath(); g.rect(-900, -400, q + 900, 3200); g.clip(); siraI(g, t, K => IHRM(K), ps); g.restore(); }, NURI); if (q > -200 && q < 1300) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const L = ctx.createLinearGradient(q - 120, 0, q + 60, 0); L.addColorStop(0, 'rgba(255,240,200,0)'); L.addColorStop(0.7, 'rgba(255,246,216,0.75)'); L.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = L; ctx.fillRect(q - 120, 880, 180, 860); ctx.restore(); isikTane(ctx, t, q - 60, 1600, 14, 700, 120, 1, '#fff6dc'); } yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 3. makam, mal, mülk, şöhret geçmiyor
  plan(4.66, 6.96, (u, t) => kamYol(t, [[4.2, 540, 1080, 1.0], [7.5, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    haremI(ctx, t, k, { v: 'safak', tavaf: 0 }); isikli(ctx, g => siraI(g, t, K => IHRM(K), (p, i) => { const b = gc(t, 4.95 + i * 0.4, 5.2 + i * 0.4); yuz(p, b > 0.5 && (t + i) % 1.8 < 1.0 ? 'mutlu' : 'acik', [0, -0.9 + 0.7 * b], 0.7, 0, 0.8); p.basEgim = 2 * Math.sin(t + i); }), NURI); [tacI, malI, mulkI, sohretI].forEach((f, i) => { const t0 = [4.95, 5.42, 5.82, 6.24][i], a = 1 - gc(t, t0 + 0.12, t0 + 0.5), v = gc(t, t0, t0 + 0.7), x = DORTX[i], y = 850 - (i % 2) * 40 - 120 * v + 8 * Math.sin(t * 2 + i); if (a > 0.01) { isikHale(ctx, x, y, 170, 0.5 * a, '#fff0c0'); gorun(ctx, a, c => { c.save(); c.translate(x, y); f(c, 0.98 - 0.2 * v); c.restore(); }); } isikTane(ctx, t, x, y + 80, 9, 260, 90, v * (1 - gc(t, t0 + 1.0, t0 + 1.6)), '#ffe6a0'); }); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 4. tıraş olunca hepimiz aynı
  plan(6.96, 9.46, (u, t) => kamYol(t, [[6.5, 540, 1080, 1.0], [10.0, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    haremI(ctx, t, k, { v: 'safak' }); const a = i => gc(t, 7.35 + i * 0.28, 7.75 + i * 0.28); isikli(ctx, g => { const ps = (p, i) => { yuz(p, (t + i * 0.7) % 2.4 < 1.5 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 1); }; siraI(g, t, (K, i) => IHRM(K, a(i) > 0.5), ps); }, NURI); DORT.forEach((K, i) => { const b = a(i) * (1 - gc(t, 8.0 + i * 0.28, 8.7 + i * 0.28)); isikHale(ctx, DORTX[i], 1070, 190, 0.9 * Math.sin(Math.PI * Math.min(1, a(i) * 0.99)) + 0.3 * b, '#fff4d0'); isikTane(ctx, t, DORTX[i], 1080, 8, 420, 90, b, '#fff0c0'); }); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 5. üstünlük takvada
  plan(9.46, 10.9, (u, t) => kamYol(t, [[9.0, 540, 1030, 1.0], [11.4, 540, 1010, 1.06]]), (ctx, t, u, k) => {
    haremBul(ctx, 'safak'); const n = gc(t, 10.2, 10.6); isinlar(ctx, 540, 1330, 1200, 0.5 * n, t, '#fff0c8'); isikli(ctx, g => ihrG(g, IHRM(ISC, 1), 540, 2120, 176, t, 0.3, p => { yuz(p, 'kapali', [0, 0.2], 0.7, 0, 0.9); p.basEgim = 4 + 1.5 * Math.sin(t); p.elA = [-0.95, 2.5]; kalpEl(p, 1); }), NURI); isikHale(ctx, 590, 1300, 300, 0.85 * n, '#fff0b8'); isikTane(ctx, t, 560, 1350, 16, 700, 220, n, '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 6. neden tıraş oluyoruz?
  plan(10.9, 15.6, (u, t) => kamYol(t, [[10.4, 540, 1050, 1.0], [16.2, 540, 1030, 1.08]]), (ctx, t, u, k) => {
    haremBul(ctx, 'safak'); isikli(ctx, g => { ihrG(g, IHRM(DDE), 800, 1990, 136, t, 1.6, p => { yuz(p, gz(t), [-0.5, -0.5], 0.8, 0, 0.3); p.basEgim = -5 + 2 * Math.sin(t * 0.8); p.elB = [0.5, 1.5]; p.elTipB = 'yumruk'; }); ihrG(g, IHRM(GNC), 300, 2060, 156, t, 0.3, p => { yuz(p, gz(t + 1), [0.5, -0.6], 0.8, 0.15, 0.2); p.basEgim = 6 + 2 * Math.sin(t); p.elA = [-0.9, 2.5]; p.elB = [1.12, -1.75 + 0.06 * Math.sin(t * 3)]; p.elTipB = 'acik'; }); }, NURI); const b = gc(t, 11.4, 12.0); dusBalon(ctx, 620, 560, 300 * b + 1, 220 * b + 1, 420, 960, b, g => { makasI(g, -90, 6, 1.1, -0.5, 0.2 + 0.16 * Math.abs(Math.sin(t * 5))); tutamI(g, 36, 10 + 6 * Math.sin(t * 2.4), 1.5, 0.3, '#2c2428'); g.save(); g.translate(158, 4); g.rotate(0.12 * Math.sin(t * 2)); g.font = '900 200px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = KONTUR; g.strokeText('?', 0, 0); g.fillStyle = '#f2a04c'; g.fillText('?', 0, 0); g.restore(); }); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 7. Allah'ın Resulü'ne sahabe geliyor (yalnız çadırdan taşan nur)
  plan(15.6, 19.16, (u, t) => kamYol(t, [[15.2, 540, 1080, 1.0], [19.8, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'safak', hurma: 1 }); nurCadir(ctx, 730, 1520, 0.94, t, 0.9); isikli(ctx, g => { const h = yumusak(aralik(t, 15.2, 17.2)), y = 1 - gc(t, 17.0, 17.3); [[SH[1], 60, 1690, 88, 1.2], [SH[2], 470, 1850, 104, 2.3], [SH[0], 250, 1770, 100, 0]].forEach(([K, x, z, R, f]) => { const s = Math.sin(t * 5 + f) * y; arkI(g, K, x - 130 * (1 - h), z + 60 * (1 - h) - 6 * Math.abs(s), R, t, f, { faz: t * 5 + f, har: 0.4 * y, egim: s, basEgim: 3 * gc(t, 17.3, 17.8) }); }); }, NURI); yakinToz(ctx, t, k, '#ffe6c0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 8. saçımızı kısaltsak olur mu?
  plan(19.16, 21.62, (u, t) => kamYol(t, [[18.7, 540, 1080, 1.0], [22.2, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'safak', hurma: 1 }); nurCadir(ctx, 880, 1440, 0.62, t, 0.8); isikli(ctx, g => { arkI(g, SH[1], 780, 1790, 104, t, 1.2, { basEgim: -4 }); arkI(g, SH[0], 330, 1810, 128, t, 0.2, { basEgim: 4, elB: ara([1.0, 2.8], [1.3, -0.4], gc(t, 19.3, 19.8)) }); }, NURI); const b = gc(t, 19.8, 20.4); dusBalon(ctx, 610, 520, 290 * b + 1, 205 * b + 1, 430, 930, b, g => { makasI(g, -80, 0, 1.15, 0.9, 0.12 + 0.2 * Math.abs(Math.sin(t * 5))); tutamI(g, 78, -8 + 5 * Math.sin(t * 3), 1.4, 0.2); tutamI(g, 138, 14 + 5 * Math.sin(t * 3 + 1), 0.8, 0.5); }); yakinToz(ctx, t, k, '#ffe6c0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 9. “kazıtana rahmet olsun”: rahmet nur olup yağar
  plan(21.62, 26.08, (u, t) => kamYol(t, [[21.2, 540, 1080, 1.0], [26.7, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'safak', hurma: 1 }); const n1 = gc(t, 22.7, 23.2) * (1 - gc(t, 23.9, 24.5)), n2 = gc(t, 24.85, 25.3), n = Math.max(n1, n2); nurCadir(ctx, 540, 1430, 0.98, t, 0.75 + 0.25 * n); isikSutun(ctx, 540, 1300, 1300, 0.6 * n, t); isinlar(ctx, 540, 1100, 1300, 0.6 * n, t, '#fff0c8'); isikli(ctx, g => { [[150, 1770, 104, 0], [930, 1770, 104, 2]].forEach(([x, z, R, i]) => arkI(g, IHRA(KARAKTER[i ? 'shC' : 'shA'], 1), x, z, R, t, i, { basEgim: 3 })); arkI(g, SH[1], 540, 1840, 104, t, 1, { elB: ara([0.98, 2.9], [1.35, 0.2], gc(t, 23.9, 24.3) * (1 - gc(t, 24.9, 25.3))) }); }, NURI); rahmetI(ctx, t, n, 150); rahmetI(ctx, t, n, 930); yakinToz(ctx, t, k, '#ffe6c0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 10. sahabe bir daha soruyor
  plan(26.08, 28.54, (u, t) => kamYol(t, [[25.6, 540, 1080, 1.0], [29.1, 540, 1050, 1.07]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'gun', hurma: 1 }); const n = gc(t, 27.2, 27.7); nurCadir(ctx, 800, 1480, 0.8, t, 0.75 + 0.25 * n); isinlar(ctx, 800, 1200, 1300, 0.6 * n, t, '#fff0c8'); isikli(ctx, g => { arkI(g, IHRA(KARAKTER.shC, 1), 660, 1820, 112, t, 2, { basEgim: 3 }); arkI(g, SH[1], 270, 1800, 120, t, 1, { basEgim: -3, elB: ara([0.98, 2.9], [1.35, 0.1], gc(t, 26.2, 26.6) * (1 - gc(t, 27.3, 27.8))) }); }, NURI); rahmetI(ctx, t, n, 660); yakinToz(ctx, t, k, '#ffe6c0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 11. “kısaltana da rahmet olsun”
  plan(28.54, 31.18, (u, t) => kamYol(t, [[28.1, 540, 1080, 1.0], [31.8, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'aksam', hurma: 1 }); const n = gc(t, 29.95, 30.5); nurCadir(ctx, 540, 1400, 0.9, t, 0.75 + 0.25 * n); isinlar(ctx, 540, 1100, 1300, 0.6 * n, t, '#fff0c8'); isikli(ctx, g => { arkI(g, IHRA(KARAKTER.shA, 1), 170, 1790, 108, t, 0, { basEgim: 2 }); arkI(g, IHRA(KARAKTER.shC, 1), 910, 1790, 108, t, 2, { basEgim: -2 }); arkI(g, SH[1], 540, 1830, 116, t, 1, { elB: ara([0.98, 2.9], [1.35, 0.1], gc(t, 28.7, 29.1) * (1 - gc(t, 30.0, 30.5))), elA: ara([-0.98, 2.9], [-1.35, 0.1], gc(t, 28.9, 29.3) * (1 - gc(t, 30.0, 30.5))) }); }, IGA); rahmetI(ctx, t, 0.6 * n, 170); rahmetI(ctx, t, 0.6 * n, 910); rahmetI(ctx, t, n, 540); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 12. Mekke'de göreceğim sizi
  plan(31.18, 33.36, (u, t) => kamYol(t, [[30.7, 540, 1080, 1.0], [33.9, 540, 1050, 1.07]]), (ctx, t, u, k) => {
    haremI(ctx, t, k, { v: 'gun' }); isikli(ctx, g => siraI(g, t, K => IHRM(K, 1), (p, i) => { yuz(p, (t + i * 0.6) % 2.2 < 1.4 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 1); p.basEgim = 5 * Math.sin(t * 5 + i) * gc(t, 31.3, 31.6) * (1 - gc(t, 32.2, 32.6)); const w = gc(t, 32.3, 32.7); p.elB = ara([1.0, 2.6], [1.5, 0.2 + 0.18 * Math.sin(t * 8 + i)], i % 2 ? w : 0); p.elA = ara([-1.0, 2.6], [-1.5, 0.2 + 0.18 * Math.sin(t * 8 + i)], i % 2 ? 0 : w); p.elTipA = p.elTipB = w > 0.4 ? 'acik' : 'yumruk'; }), NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 13. “saçlarım adedince günahlarımı bağışladın”
  plan(33.36, 37.98, (u, t) => kamYol(t, [[32.9, 540, 1040, 1.0], [38.6, 540, 1010, 1.09]]), (ctx, t, u, k) => {
    haremBul(ctx, 'gece'); const n = gc(t, 35.2, 36.4); isinlar(ctx, 540, -60, 1700, 0.3 + 0.4 * n, t, '#fff0c8'); isikHale(ctx, 540, 1000, 560, 0.5 * n, '#fff0c0'); let P; isikli(ctx, g => { P = ihrG(g, IHRM(ISC), 540, 2080, 168, t, 0.3, p => { yuz(p, t < 34.8 ? 'acik' : 'kapali', [0, -0.7], 0.8, 0.2, 0.5); p.basEgim = 2 * Math.sin(t * 0.9); kon(p, t, S_DUA, 0.4); avucAc(p, gc(t, 34.0, 34.8)); }); }, IGG); const r = rastgele(7); for (let i = 0; i < 34; i++) { const t0 = 35.6 + i * 0.066, v = (t - t0) / 1.9; const a = Math.PI * (1.04 + 0.92 * r()), w = r(), X = P.x + Math.cos(a) * 168 * (1.12 + 0.12 * w), Y = P.y - 1.3 * 168 + Math.sin(a) * 168 * (1.2 + 0.14 * w); if (v <= 0 || v >= 1) continue; const x = X + (w - 0.5) * 420 * v, y = Y - 900 * v * v - 60 * v, q = gc(v, 0.1, 0.4); ctx.save(); ctx.globalAlpha *= Math.min(1, v * 8) * (1 - v); if (q < 1) { ctx.save(); ctx.globalAlpha *= 1 - q; ctx.fillStyle = '#4a3a44'; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.restore(); } isikHale(ctx, x, y, 46, 0.95 * q, '#fff4c8'); ctx.fillStyle = rgba('#fffbe8', q); ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); ctx.restore(); } yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 14. “sana feda olsun saçım”: tutamlar ışığa dönüşür
  plan(37.98, 40.92, (u, t) => kamYol(t, [[37.5, 540, 1060, 1.0], [41.5, 540, 1030, 1.08]]), (ctx, t, u, k) => {
    haremBul(ctx, 'gece'); const q = yumusak(aralik(t, 38.1, 40.5)); let O; isikHale(ctx, 540, 1000, 620, 0.4, '#fff0c0'); isikli(ctx, g => { O = berberG(g, ISC, 350, 1950, 134, t, q, p => { yuz(p, 'kapali', [0, 0.2], 0.7, 0, 0.7); kon(p, t, S_DUA, 0.6); }); }, IGG); tutamlarI(ctx, t, 38.3, 7, 0.32, O.x, O.y - 1.3 * 134, 134, '#5a3a2c'); isikTane(ctx, t, 540, 1400, 18, 1000, 320, 0.9, '#fff2c8'); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 15. dört umre, bir hac
  plan(40.92, 45.96, (u, t) => kamYol(t, [[40.5, 540, 1000, 1.0], [46.6, 540, 960, 1.1]]), (ctx, t, u, k) => {
    haremI(ctx, t, k, { v: 'gece', s: 1.06, kz: 1290 }); [[190, 640, 42.45], [365, 500, 42.6], [715, 500, 42.75], [890, 640, 42.9]].forEach(([x, y, t0]) => yildizH(ctx, x, y + 8 * Math.sin(t + x), 0.72, t, gc(t, t0, t0 + 0.4))); yildizH(ctx, 540, 360, 1.5, t, gc(t, 43.2, 43.7)); const n = gc(t, 43.9, 44.6); isinlar(ctx, 540, 360, 1500, 0.5 * n, t, '#fff0c8'); isikHale(ctx, 540, 1010, 520, 0.4 * n, '#fff0c0'); isikTane(ctx, t, 540, 1500, 24, 1300, 460, 0.4 + 0.6 * n, '#fff6d8'); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 16. makineyle değil, ustura ile
  plan(45.96, 50.24, (u, t) => kamYol(t, [[45.5, 540, 1040, 1.0], [50.8, 540, 1020, 1.07]]), (ctx, t, u, k) => {
    haremBul(ctx, 'gun'); const a = gc(t, 46.95, 47.3), b = gc(t, 48.7, 49.1); isikHale(ctx, 845, 760, 330, 0.8 * b, '#fff0c0'); isikli(ctx, g => kisiG(g, BRB, 540, 2090, 164, t, 0.3, p => { yuz(p, gz(t), [b > 0.5 ? 0.6 : a > 0.5 ? -0.6 : 0, -0.4], 0.8, 0, b > 0.5 ? 1 : 0.3); p.basEgim = (-7 * a) * (1 - b) + 7 * b + 1.5 * Math.sin(t * 1.2); p.elA = ara([-1.0, 2.5], [-1.62, 0.1], a); p.elB = ara([1.0, 2.5], [1.62, 0.1], b); p.elTipA = a > 0.4 ? 'acik' : 'yumruk'; p.elTipB = b > 0.4 ? 'acik' : 'yumruk'; }), NURI); const Y = 790 + 8 * Math.sin(t * 2); gorun(ctx, a * (1 - 0.35 * b), c => makineI(c, 225, Y, 1.5 * (0.7 + 0.3 * a), -0.15, b < 0.5 ? t : 0)); rozetI(ctx, 130, 985, 0.95, 0, gc(t, 48.05, 48.35)); gorun(ctx, b, c => usturaI(c, 845, Y + 30, 1.6 * (0.7 + 0.3 * b), 0.2)); rozetI(ctx, 955, 985, 0.95, 1, gc(t, 49.4, 49.7)); isikTane(ctx, t, 845, 900, 10, 400, 130, b, '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 17. “ben devlet memuruyum, mazeretim var”
  plan(50.24, 53.86, (u, t) => kamYol(t, [[49.8, 540, 1050, 1.0], [54.5, 540, 1030, 1.07]]), (ctx, t, u, k) => {
    haremBul(ctx, 'gun'); const b = gc(t, 53.0, 53.4); isikli(ctx, g => { ihrG(g, IHRM(DDE, 1), 820, 2010, 142, t, 1.4, p => { yuz(p, b > 0.5 ? 'mutlu' : gz(t), [-0.5, 0], 0.7, 0, 0.8); p.basEgim = -4 + 4 * Math.sin(t * 4) * b; p.elA = [-1.0, 2.5]; }); kisiG(g, MMR, 330, 2050, 158, t, 0.3, p => { yuz(p, gz(t), [0.4, 0], 0.8, -0.3, 0.3); kon(p, t, S_MEM, 0.2); p.basEgim = 4 + 2.5 * Math.sin(t * 2.2); const w = gc(t, 50.6, 51.0); p.elA = ara([-0.95, 2.5], [-1.35, 1.0 + 0.1 * Math.sin(t * 4)], w * (1 - gc(t, 53.0, 53.5))); p.elTipA = 'acik'; kalpEl(p, gc(t, 51.0, 51.5) * (1 - 0)); }); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 18. ama yoksa kazıtın, Allah'a feda edin
  plan(53.86, 56.14, (u, t) => kamYol(t, [[53.4, 540, 1060, 1.0], [56.8, 540, 1040, 1.07]]), (ctx, t, u, k) => {
    haremBul(ctx, 'safak'); const q = yumusak(aralik(t, 53.8, 55.5)); let O; isikli(ctx, g => { O = berberG(g, GNC, 350, 1950, 134, t, q, p => yuz(p, t % 2 < 1.2 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 1)); }, NURI); tutamlarI(ctx, t, 53.95, 6, 0.24, O.x, O.y - 1.3 * 134, 134, '#2c2428'); isikTane(ctx, t, 540, 1400, 16, 1000, 320, gc(t, 54.9, 55.4), '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 19. bir ay sonra gene gelecek
  plan(56.14, 58.62, (u, t) => kamYol(t, [[55.7, 540, 1040, 1.0], [59.2, 540, 1030, 1.05]]), (ctx, t, u, k) => {
    tepeBul(ctx, 'gun'); const n = gc(t, 56.9, 57.3), q = aralik(t, 57.35, 58.3); isinlar(ctx, 330, 200, 1400, 0.3 + 0.4 * n, t, '#fff0c8'); isikli(ctx, g => { const ciz = K => kisiG(g, K, 330, 2010, 152, t, 0.3, p => { yuz(p, q > 0.9 ? 'mutlu' : 'acik', [q > 0 && q < 0.9 ? 0.6 : 0, q > 0 ? -0.2 : -0.8], 0.8, 0, 0.9); p.basEgim = 3 + 2 * Math.sin(t); }); const P = ciz(Object.assign({}, GNC, { sac: { tip: 'kel', renk: '#2c2428' } })); if (q > 0.03) { g.save(); g.beginPath(); g.rect(P.x - 2 * P.R, P.y - 3.2 * P.R, 4 * P.R, 2.6 * P.R * Math.min(1, q * 1.3)); g.clip(); ciz(GNC); g.restore(); } }, NURI); takvimI(ctx, 770, 860, 1.08, q, t); isikTane(ctx, t, 330, 1150, 12, 700, 180, n, '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 20. bayanlar: bir parmak boğumu
  plan(58.62, 62.52, (u, t) => kamYol(t, [[58.2, 540, 1050, 1.0], [63.1, 540, 1030, 1.07]]), (ctx, t, u, k) => {
    haremBul(ctx, 'safak'); isikli(ctx, g => { [[NNE, 190, 1960, 126, 1.4], [HNM, 850, 1980, 132, 2.4], [KIZ_, 520, 2090, 138, 0.3]].forEach(([K, x, z, R, f]) => kisiG(g, K, x, z, R, t, f, p => { yuz(p, (t + f) % 3 < 0.9 ? 'mutlu' : 'acik', [0.1, t > 59.8 ? -0.7 : 0], 0.7, 0, 0.9); p.basEgim = 3 * Math.sin(t * 0.9 + f); })); }, NURI); const b = gc(t, 59.7, 60.2); dusBalon(ctx, 540, 560, 380 * b + 1, 250 * b + 1, 530, 905, b, g => { g.save(); g.translate(-150, 0); boguI(g, t, gc(t, 60.0, 60.7)); g.restore(); const c1 = gc(t, 61.1, 61.6); g.strokeStyle = '#f2a04c'; g.lineWidth = 6; g.setLineDash([12, 10]); for (const y of [-138, -44]) { g.beginPath(); g.moveTo(-96, y); g.lineTo(96, y); g.stroke(); } g.setLineDash([]); sacUcuI(g, 128, c1); makasI(g, 236 - 60 * c1, -44, 0.78, -Math.PI / 2, 0.34 - 0.3 * gc(t, 61.3, 61.6)); }); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 21. peçeteye, mendile sarıp
  plan(62.52, 65.82, (u, t) => kamYol(t, [[62.1, 540, 1050, 1.0], [66.4, 540, 1040, 1.07]]), (ctx, t, u, k) => {
    haremBul(ctx, 'safak'); const q = yumusak(aralik(t, 63.9, 65.1)); isikli(ctx, g => { kisiG(g, HNM, 540, 2060, 164, t, 0.3, p => { yuz(p, 'yari', [0, 0.9], 0.6, 0, 0.9); p.basEgim = 3 + 2 * Math.sin(t * 0.9); p.elA = [-1.15 + 0.3 * q, 1.95]; p.elB = [1.15 - 0.3 * q, 1.95]; p.elTipA = p.elTipB = 'acik'; }); mendilI(g, 540, 1370, 1.0, q); }, NURI); isikHale(ctx, 540, 1360, 300, 0.5 * q, '#fff0c8'); isikTane(ctx, t, 540, 1400, 12, 500, 200, q, '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 22. Allah kadının saçına bu kadar değer veriyor
  plan(65.82, 69.74, (u, t) => kamYol(t, [[65.4, 540, 1040, 1.0], [70.3, 540, 1020, 1.09]]), (ctx, t, u, k) => {
    tepeBul(ctx, 'safak'); const n = gc(t, 66.3, 67.1), y = 960 - 26 * n + 8 * Math.sin(t * 1.8); isinlar(ctx, 540, y, 1500, 0.4 + 0.5 * n, t, '#fff0c8'); isikHale(ctx, 540, y, 520, 0.9, '#fff4d0'); yastikI(ctx, 540, 1240, 1.5); mendilI(ctx, 540, y + 20, 1.75, 1); for (const [i, x, z, s] of [[0, 190, 700, 26], [1, 890, 660, 30], [2, 250, 1010, 22], [1, 850, 1000, 24]]) gulBasY(ctx, x + 10 * Math.sin(t + i), z + 14 * Math.sin(t * 1.2 + x), s * 1.5 * n + 0.1, i); isikTane(ctx, t, 540, 1300, 24, 900, 420, n, '#fff2c8'); guzYel(ctx, t, 10, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 23. kadının saçı bu kadar değerli
  plan(69.74, 71.6, (u, t) => kamYol(t, [[69.3, 540, 1050, 1.0], [72.2, 540, 1030, 1.06]]), (ctx, t, u, k) => {
    haremBul(ctx, 'safak'); isinlar(ctx, 540, 700, 1400, 0.5, t, '#fff0c8'); isikli(ctx, g => { kisiG(g, NNE, 200, 1960, 128, t, 1.4, p => { yuz(p, 'mutlu', [0.4, 0], 0.7, 0, 1); p.basEgim = 6 + 2 * Math.sin(t); }); kisiG(g, KIZ_, 880, 1960, 128, t, 2.4, p => { yuz(p, 'mutlu', [-0.4, 0], 0.7, 0, 1); p.basEgim = -6 + 2 * Math.sin(t + 1); }); kisiG(g, HNM, 540, 2060, 152, t, 0.3, p => { yuz(p, 'acik', [0, 0], 0.7, 0, 1); p.elA = [-0.6, 1.75]; p.elB = [0.6, 1.75]; p.elTipA = p.elTipB = 'acik'; }); mendilI(g, 540, 1420, 0.95, 1); }, NURI); isikHale(ctx, 540, 1400, 280, 0.6, '#fff0c8'); isikTane(ctx, t, 540, 1400, 18, 900, 420, 1, '#fff2c8'); guzYel(ctx, t, 12, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // kapanış: umredeki aile
  plan(71.6, 77.8, (u, t) => kamYol(t, [[71.1, 540, 1080, 1.0], [77.8, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    haremI(ctx, t, k, { v: 'safak', kx: 250, kz: 1130, s: 0.8 }); isinlar(ctx, 540, 700, 1400, 0.35, t, '#fff0c8'); isikli(ctx, g => { ihrG(g, IHRM(DDE, 1), 640, 1730, 100, t, 1.4, p => { yuz(p, (t + 1) % 3 < 1.6 ? 'mutlu' : 'acik', [-0.3, 0], 0.7, 0, 1); p.basEgim = -4 + 2 * Math.sin(t); }); kisiG(g, HNM, 165, 1740, 100, t, 0.4, p => { yuz(p, (t + 2) % 3 < 1.4 ? 'mutlu' : 'acik', [0.3, 0], 0.7, 0, 1); p.basEgim = 4 + 2 * Math.sin(t + 1); }); ihrG(g, IHRM(GNC, 1), 400, 1770, 110, t, 0.3, p => { yuz(p, t % 3 < 1.6 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 1); kalpEl(p, gc(t, 72.6, 73.2)); }); cocG(g, CCE, 548, 1890, 114, t, 0.8, p => { yuz(p, 'mutlu', [-0.2, -0.3], 0.8, 0, 1); p.elB = [1.2, 0.3 + 0.15 * Math.sin(t * 5)]; p.elTipB = 'acik'; }); }, NURI); isikTane(ctx, t, 400, 1500, 12, 900, 300, 0.6, '#fff2d0'); guzYel(ctx, t, 8, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0d0', 0.38, 16);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.7 } }),
];


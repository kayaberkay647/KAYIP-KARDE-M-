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

const bagdas = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { bagdas: true }; return p; };
const otur = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 5.3 * R * c; p.bacak = { oturma: true }; return p; };

// ---------------------------------------------------------------- TARİHÎ TON: eskitilmiş sepya dünya; zümrüt torba ve altınlar renklidir
let KAGIT = null, this_el = null;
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
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.3); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

const BASLIK = { satir: [['Camide tek kişi vardı', 98], ['AMA NE KİŞİ!', 128, 1]], y: 186, son: 3.3 };
const KAP = { t0: 46.0, y: 236, satir: [['Bir kişi de olsan', 88], ['yerin başköşede', 106, 1]], ren: ['#ff8a92', '#e04a66'], el: 'seyis' };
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
const ark6 = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.5 * (K.cocuk || 1), 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z, R, faz: t + f, basEgim: 0, elA: [-0.98, 2.8], elB: [0.98, 2.8] }, o), t); };
const gz = (t, a = 'acik') => t % 3.4 < 0.14 ? 'kapali' : a;
const NURI = { sol: false, a: 0.3, b: 0.28, isik: '#fff0c0', golge: '#3a2c60' };
const SS = { tip: 'sis', s: 0.6 };
const VAZ = KARAKTER.vaiz, SEY = KARAKTER.seyis, COC = KARAKTER.coc, KIZ = KARAKTER.kiz;
const gul2 = (t, f = 0) => (t + f) % 3 < 1.5 ? 'mutlu' : 'acik';

// oturan seyis (bağdaş) ve vaiz; konuşma yalnız kendi sözlerinde
const seyO = (g, x, z, R, t, f, fn) => oturG(g, SEY, x, z, R, t, f, fn);
const vazK = (g, x, z, s, R, t, f, fn) => { kursuArkaV(g, x, z, s); temel(g, VAZ, dur(x, z - 150 * s, R, t, f), x, z + 9999, 1, t, f, fn); kursuOnV(g, x, z, s); };

const VL = [[6.88, 7.48], [7.54, 8.96], [9.14, 10.36], [10.46, 11.98], [13.1, 14.28], [28.78, 29.0], [29.4, 30.64], [37.3, 37.92]];
const SL = [[15.04, 15.24], [15.46, 15.84], [16.3, 16.56], [16.84, 17.82], [18.22, 19.42], [19.8, 19.98], [20.24, 21.1], [21.54, 21.9], [22.16, 23.9], [23.94, 25.68], [38.3, 38.86], [39.12, 39.5], [39.78, 40.34], [40.4, 40.66], [40.94, 43.5]];
const kalabalikV = g => { const L = [[-112, -196, 0], [-8, -212, 1], [100, -196, 2], [-134, -112, 3], [-46, -122, 2], [46, -122, 0], [136, -112, 1], [-92, -34, 1], [0, -40, 3], [92, -34, 2]]; for (const [x, y, i] of L) { const K = KARAKTER[['hA', 'hB', 'hC', 'hD'][i]], p = dur(x, y + 7.2 * 40, 40, 0, x); yuz(p, 'acik', [0.6, -0.2], 0.6, 0, 0.1); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; insanCiz(g, K, p, 0); } };
const CEKIMLER = [
  // 1. aylarca hazırlanmış: ağaç altında kitap ve kâğıt yığını, gün döner
  plan(0, 1.34, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [2.0, 540, 1060, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun' }); const w = aralik(t, -0.2, 1.9); isikli(ctx, g => { golge(g, 540, 1860, 420, 0.3); yiginV(g, 190, 1860, 1.15, 9 + ((w * 7) | 0)); yiginV(g, 900, 1860, 1.15, 7 + ((w * 9) | 0)); kisiG(g, VAZ, 540, 1800, 132, t, 0.3, p => { yuz(p, 'yari', [0.2, 0.9], 0.6, 0, 0.6); p.basEgim = 5; p.elA = [-0.42, 1.95]; p.elB = [0.34 + 0.1 * Math.sin(t * 13), 1.8 + 0.05 * Math.sin(t * 9)]; p.elTipB = 'yumruk'; }); g.beginPath(); g.moveTo(270, 1560); g.lineTo(810, 1560); g.lineTo(850, 1610); g.lineTo(230, 1610); g.closePath(); boya(g, '#d8a066', KONTUR, 6); g.beginPath(); g.rect(230, 1610, 620, 40); boya(g, '#a8683c', KONTUR, 6); for (const x of [262, 780]) { g.beginPath(); g.rect(x, 1650, 38, 210); boya(g, '#a8683c', KONTUR, 6); } }, NURI); for (let i = 0; i < 5; i++) { const v = (w * 1.4 + i / 5) % 1; ctx.save(); ctx.translate(kar(560, i % 2 ? 940 : 170, v), 1500 - 380 * Math.sin(Math.PI * v) + 100 * v); ctx.rotate((i % 2 ? 1 : -1) * 0.8 * v); ctx.globalAlpha = Math.sin(Math.PI * v); ctx.beginPath(); ctx.rect(-44, -30, 88, 60); boya(ctx, '#fff8e6', KONTUR, 5); ctx.strokeStyle = 'rgba(120,84,60,0.6)'; ctx.lineWidth = 4; for (const y of [-12, 2, 16]) { ctx.beginPath(); ctx.moveTo(-28, y); ctx.lineTo(28, y); ctx.stroke(); } ctx.restore(); } yakinToz(ctx, t, k, '#fff6e0', 0.36, 14);
  }, { renk: 'gun' }),
  // 2. gelip vaaz edecek camiye
  plan(1.34, 2.92, (u, t) => kamYol(t, [[0.9, 540, 1080, 1.0], [3.5, 540, 1040, 1.07]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'gun' }); katDs(ctx, k, 0.6, 'camV', g => camiS(g, 540, 1150, 1.18, '#f8e6c8', KONTUR, '#8fd0dc')); isikli(ctx, g => { yurOn(g, VAZ, 540, kar(1770, 1850, aralik(t, 1, 3.4)), 128, t, 0.3, 6.2, p => { yuz(p, gul2(t), [0, 0], 0.8, 0, 1); p.elA = [-0.5, 1.75]; p.elB = [0.5, 1.75]; }); }, NURI); const z = kar(1770, 1850, aralik(t, 1, 3.4)) - 6 * Math.abs(Math.sin(t * 6.2 + 0.3)); isikli(ctx, g => { yiginV(g, 540, z - 480, 1.25, 5); elCiz(g, VAZ, 128, [430, z - 520], -1, 'yumruk', t, 0); elCiz(g, VAZ, 128, [650, z - 520], 1, 'yumruk', t, 0); }, NURI); yakinToz(ctx, t, k, '#fff6e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 3. bakmış ki kimse yok
  plan(2.92, 4.46, (u, t) => kamYol(t, [[2.5, 540, 1100, 1.0], [5.0, 540, 1080, 1.05]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 0); isikli(ctx, g => { kursuArkaV(g, 210, 1500, 0.72); kursuOnV(g, 210, 1500, 0.72, 0); const b = gc(t, 3.3, 3.8); ark6(g, VAZ, 640, 1860, 118, t, 0.3, { basEgim: 10 * Math.sin((t - 3) * 3.2) * b, elA: ara([-0.98, 2.8], [-1.35, 1.9], gc(t, 3.8, 4.2)), elB: ara([0.98, 2.8], [1.35, 1.9], gc(t, 3.8, 4.2)), elTipA: 'acik', elTipB: 'acik' }); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 4. bir tane garip, tek başına oturuyor
  plan(4.46, 6.46, (u, t) => kamYol(t, [[4.0, 540, 1130, 1.0], [7.0, 560, 1190, 1.14]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 0); isikHale(ctx, 560, 1450, 620, 0.4, '#fff0b8'); isikli(ctx, g => { seyO(g, 560, 1760, 140, t, 0.3, p => { yuz(p, gz(t), [0.7 * Math.sin(t * 1.6), 0.1], 0.7, -0.2, 0.7); p.basEgim = 3 * Math.sin(t * 1.6); }); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 5. ya, gideyim
  plan(6.46, 7.5, (u, t) => kamYol(t, [[6.0, 540, 1060, 1.02], [8.0, 520, 1050, 1.07]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 0); isikli(ctx, g => { seyO(g, 860, 1560, 74, t, 1.3, p => yuz(p, gz(t), [-0.6, 0], 0.7, -0.2, 0.6)); kisiG(g, VAZ, 420, 1870, 146, t, 0.3, p => { yuz(p, 'yari', [-0.7, 0.2], 0.7, -0.5, -0.1); kon(p, t, VL, -0.1); p.basEgim = -5; p.elA = ara([-0.95, 2.4], [-1.35, 1.3], gc(t, 6.7, 7.1)); p.elTipA = 'acik'; p.elB = [0.6, 1.9]; }); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 6. ya bu adam buraya kadar gelmiş
  plan(7.5, 9.04, (u, t) => kamYol(t, [[7.0, 540, 1040, 1.0], [9.6, 540, 1020, 1.06]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 0); isikli(ctx, g => kisiG(g, VAZ, 400, 1900, 142, t, 0.3, p => { yuz(p, gz(t), [0.7, -0.8], 0.8, -0.2, 0.3); kon(p, t, VL, 0.3); p.basEgim = 4; p.elB = [0.34, 1.1]; p.elTipB = 'yumruk'; p.elA = [-0.7, 1.9]; }), NURI); dusBalon(ctx, 660, 410, 340, 256, 622, 800, gc(t, 7.45, 7.9), g => { g.save(); g.beginPath(); g.ellipse(0, 0, 330, 252, 0, 0, 7); g.clip(); g.fillStyle = gradD(g, -260, 260, [[0, '#a8daf0'], [1, '#fff4d8']]); g.fillRect(-350, -270, 700, 540); g.fillStyle = '#a4cc78'; g.beginPath(); g.ellipse(-60, 260, 480, 190, 0, 0, 7); g.fill(); g.strokeStyle = '#ecd8a8'; g.lineWidth = 70; g.lineCap = 'round'; g.beginPath(); g.moveTo(-360, 250); g.quadraticCurveTo(0, 210, 250, 116); g.stroke(); camiS(g, 214, 86, 0.36, '#f8e6c8', KONTUR, '#8fd0dc'); const h = aralik(t, 7.4, 9.4), x = kar(-190, 20, h); yurOn(g, SEY, x, 226 - 26 * h, 40, t, 0.3, 7, p => { yuz(p, 'acik', [0.7, 0], 0.7, 0, 0.8); p.egim = 3; }); g.restore(); }); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 7. bari bunun rızasını alayım; bir sorayım
  plan(9.04, 12.52, (u, t) => kamYol(t, [[8.6, 540, 1090, 1.0], [13.0, 560, 1110, 1.07]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 0); const h = yumusak(aralik(t, 9.0, 11.2)); isikli(ctx, g => { seyO(g, 800, 1790, 120, t, 1.3, p => { yuz(p, h > 0.6 ? 'genis' : gz(t), [-0.8 * h, -0.5 * h], 0.7, -0.2, 0.6); p.basEgim = -5 * h; }); const f = p => { yuz(p, gz(t), [0.7, 0.4], 0.7, -0.1, 0.5); kon(p, t, VL, 0.4); p.basEgim = 4; p.elB = [0.42, 1.25]; p.elTipB = 'acik'; p.elA = [-0.6, 1.95]; }; h < 0.98 ? yurOn(g, VAZ, kar(170, 360, h), 1850, 128, t, 0.3, 5, p => f(p)) : kisiG(g, VAZ, 360, 1850, 128, t, 0.3, f); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 8. ne dersin, vaazı yapalım mı
  plan(12.52, 14.95, (u, t) => kamYol(t, [[12.0, 540, 1120, 1.02], [15.5, 540, 1130, 1.1]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 0); isikli(ctx, g => { oturG(g, VAZ, 300, 1800, 128, t, 0.3, p => { yuz(p, gz(t), [0.8, 0], 0.8, -0.1, 0.8); kon(p, t, VL, 0.8); p.basEgim = 5; const e = gc(t, 12.9, 13.3); p.elB = ara([0.55, 2.0], [1.0, 1.15 + 0.08 * Math.sin(t * 5)], e); p.elTipB = 'acik'; }); seyO(g, 790, 1800, 124, t, 1.3, p => { yuz(p, t > 13.6 ? 'genis' : gz(t + 1), [-0.8, 0], 0.7, -0.2, 0.4); p.basEgim = -5; if (t > 14.0) p.elA = ara([-0.55, 2.0], [-0.24, 1.6], gc(t, 14.0, 14.4)); }); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 9. ben bilmem, at seyisiyim, at bakıcısı bir adamım
  plan(14.95, 19.7, (u, t) => kamYol(t, [[14.5, 540, 1080, 1.0], [20.2, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 0); isikli(ctx, g => seyO(g, 400, 1830, 156, t, 0.3, p => { yuz(p, gz(t), [0.4, 0.1], 0.8, -0.3, 0.5); kon(p, t, SL, 0.5); p.basEgim = 2.5 * Math.sin(t * 1.8); const e = gc(t, 15.1, 15.5) * (1 - gc(t, 16.1, 16.5)), b = gc(t, 16.6, 17.0); p.elA = ara([-0.55, 2.0], [-1.2, 1.35], e); p.elB = ara(ara([0.55, 2.0], [1.2, 1.35], e), [0.2, 1.55], b); p.elTipA = p.elTipB = 'acik'; }), NURI); dusBalon(ctx, 660, 410, 350, 262, 640, 810, gc(t, 16.6, 17.2), g => { g.save(); g.beginPath(); g.ellipse(0, 0, 340, 260, 0, 0, 7); g.clip(); g.fillStyle = gradD(g, -260, 260, [[0, '#ffe0b8'], [1, '#fff6e0']]); g.fillRect(-360, -280, 720, 560); g.fillStyle = '#c8d890'; g.beginPath(); g.ellipse(0, 270, 460, 100, 0, 0, 7); g.fill(); atYanV(g, 56, 226, 0.78, t, { bas: 0.06 * Math.sin(t * 2) }); kisiG(g, SEY, -150, 236, 42, t, 1.0, p => { yuz(p, 'mutlu', [0.6, 0], 0.7, 0, 1); p.elB = [1.35 + 0.18 * Math.sin(t * 5), 1.05]; p.elTipB = 'yumruk'; }); g.restore(); }); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 10. ama bir şey biliyorum ben
  plan(19.7, 21.42, (u, t) => kamYol(t, [[19.2, 540, 1100, 1.04], [22.0, 540, 1080, 1.14]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 0); isikHale(ctx, 540, 1150, 620, 0.5 * gc(t, 20.1, 20.7), '#ffe9a0'); isikli(ctx, g => seyO(g, 540, 1830, 168, t, 0.3, p => { yuz(p, t > 20.2 ? 'genis' : 'acik', [0, 0], 0.9, 0.2, 0.9); kon(p, t, SL, 0.9); p.basEgim = 3; p.elB = ara([0.55, 2.0], [0.95, 0.35], gc(t, 19.9, 20.3)); p.elTipB = 'isaret'; }), NURI); isikTane(ctx, t, 540, 1000, 14, 700, 420, gc(t, 20.1, 20.6), '#ffe9a8'); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 11. ahırda yüz tane at da olsa yem veriyoruz
  plan(21.42, 23.93, (u, t) => kamYol(t, [[21.0, 640, 1060, 1.12], [24.4, 470, 1060, 1.02]]), (ctx, t, u, k) => {
    ahirArkaV(ctx, t, k); const hep = () => true; ahirSiraV(ctx, t, k, 0, hep); ahirSiraV(ctx, t, k, 1, hep); ahirSiraV(ctx, t, k, 2, hep); const h = aralik(t, 21.0, 24.4), x = kar(830, 330, h), z = 1870 - 6 * Math.abs(Math.sin(t * 6)); isikli(ctx, g => { samanV(g, 960, 1890, 330, 190); yurOn(g, SEY, x, 1870, 104, t, 0.3, 6, p => { yuz(p, gul2(t), [-0.5, 0], 0.7, 0, 1); kon(p, t, SL, 0.9); p.elA = hedef(p, 1, x - 118, z - 470); p.elB = [0.72, 2.2]; }); kovaV(g, x - 118, z - 366, 0.94, 0.06 * Math.sin(t * 6)); elCiz(g, SEY, 104, [x - 118, z - 420], -1, 'yumruk', t, 0); }, NURI); yakinToz(ctx, t, k, '#fff0c0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 12. bir tane de at da olsa yem veriyoruz
  plan(23.93, 26.0, (u, t) => kamYol(t, [[23.5, 540, 1060, 1.02], [26.5, 580, 1090, 1.12]]), (ctx, t, u, k) => {
    ahirArkaV(ctx, t, k); const yok = () => null; ahirSiraV(ctx, t, k, 0, yok); ahirSiraV(ctx, t, k, 1, yok); ahirSiraV(ctx, t, k, 2, i => i === 0 ? { goz: t > 25 ? 'mutlu' : 'acik', bak: [-0.7, 0.3], renk: ATR[0] } : null); isikli(ctx, g => { kisiG(g, SEY, 240, 1850, 116, t, 0.3, p => { yuz(p, gul2(t, 1), [0.8, 0], 0.8, 0, 1); kon(p, t, SL, 0.9); p.basEgim = 4; p.elB = hedef(p, 1, 424, 1330 + 6 * Math.sin(t * 4)); p.elTipB = 'acik'; p.elA = [-0.6, 2.0]; }); samanV(g, 560, 1610, 250, 118); kovaV(g, 790, 1720, 1.1, 0); }, NURI); kalpUcus(ctx, t, 560, 1130, 5, gc(t, 24.8, 25.2), 160, 300); yakinToz(ctx, t, k, '#fff0c0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 13. çok zeki: kafa müthiş çalışıyor
  plan(26.0, 28.76, (u, t) => kamYol(t, [[25.5, 540, 1080, 1.0], [29.3, 560, 1050, 1.08]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 0); const c = gc(t, 27.2, 27.8); isikli(ctx, g => { oturG(g, VAZ, 290, 1810, 128, t, 0.3, p => { yuz(p, 'genis', [0.8, -0.2], 0.9, 0.2, 0.3); p.agiz = { acik: 0, gulum: 0.4 }; p.basEgim = 3 + 2 * Math.sin(t * 3); p.elA = ara([-0.55, 2.0], [-0.95, 0.72], gc(t, 26.5, 26.9)); p.elTipA = 'acik'; }); seyO(g, 780, 1810, 132, t, 1.3, p => { yuz(p, gul2(t, 1), [-0.4, 0], 0.7, 0, 0.9); p.basEgim = 2 * Math.sin(t * 2); }); }, NURI); if (c > 0) { isikHale(ctx, 780, 660, 330, 0.8 * c, '#ffe08a'); isikli(ctx, g => { g.save(); g.translate(780, 680); g.scale(c, c); g.translate(-780, -680); const a = t * 1.9; carkV(g, 716, 690, 92, 10, a, '#f2b83e'); carkV(g, 868, 640, 74, 8, -a * 1.25 + 0.2, '#e07a5a'); carkV(g, 780, 548, 58, 8, -a * 1.5 + 0.1, '#5aa8a4'); g.restore(); }, NURI); isikTane(ctx, t, 780, 640, 14, 420, 380, c, '#fff0b8'); } yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 14. bu, yüz adamdan kıymetli
  plan(28.76, 30.72, (u, t) => kamYol(t, [[28.3, 540, 1060, 1.0], [31.2, 540, 1040, 1.06]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', agac: 0 }); const e = -0.7 + 1.7 * yumusak(aralik(t, 29.0, 30.0)) + 0.06 * Math.sin((t - 30) * 5) * gc(t, 29.9, 30.1); isinlar(ctx, 850, 900, 900, 0.5 * gc(t, 29.8, 30.4), t, '#fff0c0'); isikli(ctx, g => teraziV(g, 540, 1840, 1.02, e, q => { q.save(); q.beginPath(); q.rect(-230, -420, 460, 414); q.clip(); q.drawImage(onbellek('klbV', 480, 460, c => { c.translate(240, 410); kalabalikV(c); }), -240, -410); q.restore(); }, q => { seyO(q, 0, -6, 66, t, 0.3, p => { yuz(p, gul2(t), [-0.3, 0], 0.7, 0, 1); }); }), NURI); isikTane(ctx, t, 870, 1100, 14, 420, 420, gc(t, 29.8, 30.3), '#fff0b8'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 15. başlamış vaaza; o da iştiyakla dinliyor
  plan(30.72, 33.72, (u, t) => kamYol(t, [[30.3, 540, 1060, 1.0], [34.2, 560, 1080, 1.07]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 0); isikli(ctx, g => { vazK(g, 290, 1740, 1, 112, t, 0.3, p => { yuz(p, gul2(t), [0.6, 0.5], 0.8, 0.1, 0.9); p.basEgim = 4 * Math.sin(t * 2.4); const s = Math.sin(t * 3.4); p.elA = [-1.05, 1.1 + 0.25 * s]; p.elB = [1.05, 1.0 - 0.3 * s]; p.elTipA = 'acik'; p.elTipB = t % 2.4 < 1.2 ? 'isaret' : 'acik'; }); seyO(g, 800, 1840, 122, t, 1.3, p => { yuz(p, 'genis', [-0.8, -0.7], 1, 0.1, 0.9); p.basEgim = -8 + 2 * Math.sin(t * 2.4); p.egim = -4; p.elA = [-0.2, 1.5]; p.elB = [0.2, 1.5]; }); }, NURI); isikTane(ctx, t, 600, 1020, 16, 620, 420, 0.9, '#ffe9a8'); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 16. uzattıkça uzatıyor: tomar kürsüden akar, akşam olur
  plan(33.72, 36.54, (u, t) => kamYol(t, [[33.3, 540, 1080, 1.0], [37.0, 540, 1090, 1.05]]), (ctx, t, u, k) => {
    const n = yumusak(aralik(t, 34.6, 36.2)); camiIcV(ctx, t, k, n); isikli(ctx, g => { vazK(g, 290, 1740, 1, 112, t, 0.3, p => { yuz(p, 'mutlu', [0, 0], 0.8, 0.1, 0.9); p.basEgim = 5 * Math.sin(t * 3.2); const s = Math.sin(t * 4.4); p.elA = [-1.05, 1.0 + 0.3 * s]; p.elB = [1.05, 1.0 - 0.3 * s]; p.elTipA = p.elTipB = 'acik'; }); seyO(g, 800, 1760, 116, t, 1.3, p => { yuz(p, n > 0.75 ? 'yari' : n > 0.35 ? 'acik' : 'genis', [-0.6, 0.2 + 0.5 * n], 0.8, -0.3 * n, 0.8 - 0.9 * n); p.basEgim = -6 + 14 * n + 2 * Math.sin(t * 1.6); p.elA = [-0.4, 1.8]; p.elB = ara([0.4, 1.8], [0.3, 0.95], n); p.elTipB = 'yumruk'; }); tomarV(g, [[290, 1130, 120], [291, 1300, 124], [300, 1560, 132], [430, 1740, 142], [700, 1800, 150], [980, 1770, 150], [1320, 1700, 150]], aralik(t, 33.6, 35.3), t); tomarV(g, [[1330, 1850, 160], [1040, 1892, 164], [720, 1880, 168], [400, 1896, 172], [60, 1880, 176], [-320, 1890, 180]], aralik(t, 35.2, 36.9), t); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 17. nasıl gidiyor?
  plan(36.54, 38.2, (u, t) => kamYol(t, [[36.0, 540, 1000, 1.0], [38.8, 540, 980, 1.07]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 1); isikli(ctx, g => { kursuArkaV(g, 540, 1960, 1.42); temel(g, VAZ, dur(540, 1750, 158, t, 0.3), 540, 9999, 1, t, 0.3, p => { yuz(p, gz(t, 'genis'), [0.5, 0.6], 0.9, 0.1, 0.9); kon(p, t, VL, 0.9); p.basEgim = 6; p.egim = 2; p.elB = ara([0.9, 2.0], [1.12, 0.85], gc(t, 36.9, 37.3)); p.elTipB = 'acik'; p.elA = [-0.7, 1.5]; }); kursuOnV(g, 540, 1960, 1.42, 1); tomarV(g, [[540, 1130, 190], [540, 1400, 196], [540, 1760, 204], [540, 2300, 212]], 1, t); }, NURI); yakinToz(ctx, t, k, '#ffe0a0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 18. ben bilmem, ben seyisim: tomara dolanmış, uykulu
  plan(38.2, 40.38, (u, t) => kamYol(t, [[37.7, 540, 1090, 1.02], [41.0, 540, 1080, 1.1]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 1); const ay = gc(t, 38.0, 38.4); isikli(ctx, g => { seyO(g, 540, 1800, 160, t, 0.3, p => { yuz(p, t < 38.3 ? 'kapali' : t % 1.9 < 0.2 ? 'kapali' : 'yari', [-0.2, -0.1], 0.8, -0.5, 0.1); kon(p, t, SL, 0.1); p.basEgim = 9 * (1 - ay) + 4 * Math.sin(t * 1.6); p.elA = ara([-0.55, 2.0], [-1.15, 1.25], gc(t, 38.5, 38.9)); p.elB = ara([0.55, 2.0], [0.2, 1.5], gc(t, 39.5, 39.8)); p.elTipA = p.elTipB = 'acik'; }); tomarV(g, [[-160, 1660, 150], [120, 1700, 150], [360, 1790, 160], [600, 1820, 168], [860, 1760, 160], [1000, 1700, 156], [1240, 1700, 150]], 1, t); }, NURI); yakinToz(ctx, t, k, '#ffe0a0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 19. yüz atın yemini de bir ata vermeyiz
  plan(40.38, 43.84, (u, t) => kamYol(t, [[40.0, 540, 1040, 1.0], [44.4, 540, 1010, 1.07]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', agac: 0 }); const h = yumusak(aralik(t, 41.4, 42.7)); isikli(ctx, g => { const y = kar(1130, 820, h), H = 1 + 0.004 * Math.sin(t * 3); if (h > 0.01) samanV(g, 660, 1760, kar(380, 1080, h), kar(120, 1130, h) * H); if (h < 0.9) atGovV(g, 640, kar(1330, 1060, h), 1730, 1.12); atBasV(g, 640, y, kar(1.0, 1.24, h), t, { goz: h > 0.7 ? 'donuk' : 'acik', sis: h, cig: h < 0.9 ? 1 : 0, boyun: 190, a: 0.06 * Math.sin(t * 2.6) * h, bak: [-0.5, 0.3], renk: ATR[0] }); samanV(g, 650, 1770, kar(330, 900, h), kar(130, 640, h), 3); kisiG(g, SEY, 205, 1880, 122, t, 0.3, p => { yuz(p, h > 0.5 ? 'genis' : gz(t), [0.7, -0.2], 0.8, 0, 0.5); kon(p, t, SL, 0.6); p.basEgim = h > 0.7 ? 6 * Math.sin(t * 6.5) : 3; p.elB = ara([0.95, 2.2], [1.15, 0.8 + 0.12 * Math.sin(t * 7)], gc(t, 42.2, 42.6)); p.elTipB = 'acik'; p.elA = [-0.6, 1.95]; }); }, NURI); yakinToz(ctx, t, k, '#fff0c0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 20. ikisi de güler
  plan(43.84, 45.5, (u, t) => kamYol(t, [[43.4, 540, 1100, 1.0], [46.2, 540, 1090, 1.07]]), (ctx, t, u, k) => {
    camiIcV(ctx, t, k, 1); isikli(ctx, g => { const s = Math.sin(t * 13) * 3; oturG(g, VAZ, 310, 1800 + s, 132, t, 0.3, p => { yuz(p, 'mutlu', [0, 0], 0.9, 0.1, 1); p.basEgim = 8; p.elA = [-0.86, 0.5]; p.elTipA = 'acik'; p.elB = [0.1, 1.7]; }); seyO(g, 780, 1800 - s, 132, t, 1.3, p => { yuz(p, 'mutlu', [0, 0], 0.9, 0.1, 1); p.basEgim = -8; p.elB = [0.86, 1.4]; p.elA = [-0.1, 1.7]; p.elTipA = p.elTipB = 'acik'; }); }, NURI); kalpUcus(ctx, t, 540, 900, 6, 0.9, 260, 360); yakinToz(ctx, t, k, '#ffe0a0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // kapanış
  plan(45.5, 51.6, (u, t) => kamYol(t, [[45.0, 540, 1080, 1.0], [51.6, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', ren: CCK_ }); isinlar(ctx, 540, 700, 1400, 0.4, t, '#fff0c8'); isikli(ctx, g => { const n = (p, f, b = 0) => { yuz(p, (t + f) % 3 < 1.6 ? 'mutlu' : 'acik', [0.1, 0], 0.7, 0, 1); p.basEgim = b + 2 * Math.sin(t + f); }; atYanV(g, 480, 1700, 1.5, t, { bas: 0.05 * Math.sin(t * 1.6) }); kisiG(g, VAZ, 190, 1790, 108, t, 0.4, p => n(p, 2, 4)); kisiG(g, SEY, 470, 1800, 108, t, 1.4, p => { n(p, 1, -3); }); cocG(g, COC, 320, 1890, 112, t, 0.8, p => { n(p, 0.6, 3); p.elA = [-1.25, 0.3 + 0.15 * Math.sin(t * 5)]; p.elTipA = 'acik'; }); cocG(g, KIZ, 640, 1890, 112, t, 1.8, p => { n(p, 2.2, -3); p.elB = [1.25, 0.3 + 0.15 * Math.sin(t * 5 + 1)]; p.elTipB = 'acik'; }); }, NURI); kalpUcus(ctx, t, 380, 1150, 7, 0.8, 330, 380); guzYel(ctx, t, 14, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


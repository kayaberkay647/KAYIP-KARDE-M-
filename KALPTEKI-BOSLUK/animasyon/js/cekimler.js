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
const bulB = (ctx, ad, ciz, px, hx, hy, z) => bulanik(ctx, 'ba' + ad + px + '_' + hx + '_' + hy + '_' + z, ciz, px, hx, hy, z);
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.3); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

const BASLIK = { satir: [['Kalbindeki', 84], ['DOLMAYAN YER', 124, 1]], y: 186, son: 2.8 };
const KAP = { t0: 129.75, y: 236, satir: [['İçindeki boşluğu duyan', 82], ['bizimle arasın', 116, 1]], ren: ['#ff8a92', '#e04a66'], el: 'gen' };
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
const gul2 = (t, f = 0) => (t + f) % 3 < 1.5 ? 'mutlu' : 'acik';
const IGA = { sol: false, a: 0.28, b: 0.24, isik: '#ffdca0', golge: '#4a2c60' }, IGG = { sol: false, a: 0.42, b: 0.34, isik: '#dfe8ff', golge: '#1c1a4a' }, IGS = { sol: false, a: 0.3, b: 0.3, isik: '#ffeccc', golge: '#4a3a6a' };
const mut = (p, t, f = 0, bx = 0, by = 0, g = 1) => yuz(p, gul2(t, f), [bx, by], 0.7, 0, g);
const uzgun = (p, t, bx = 0, by = 0.5, f = 0) => yuz(p, gz(t + f, 'yari'), [bx, by], 0.6, -0.9, -0.55);
const kapanisAile = (ctx, t, k, L, o = {}) => { tepeDs(ctx, t, k, { v: o.v || 'safak' }); isinlar(ctx, 540, 700, 1400, 0.4, t, '#fff0c8'); const n = (p, f, b = 0) => { yuz(p, (t + f) % 3 < 1.6 ? 'mutlu' : 'acik', [0.1, 0], 0.7, 0, 1); p.basEgim = b + 2 * Math.sin(t + f); }; isikli(ctx, g => { [[200, 1780, 112, 2, 4], [450, 1785, 108, 1, -3], [655, 1800, 98, 0.3, -4]].forEach(([x, z, R, f, b], i) => L[i] && kisiG(g, L[i], x, z, R, t, f, p => n(p, f, b))); [[320, 1892, 114, 0.6, 3, 0], [560, 1892, 112, 2.2, -3, 1]].forEach(([x, z, R, f, b, s], i) => L[3 + i] && cocG(g, L[3 + i], x, z, R, t, f, p => { n(p, f, b); const e = [s ? 1.25 : -1.25, 0.3 + 0.15 * Math.sin(t * 5 + s)]; if (s) { p.elB = e; p.elTipB = 'acik'; } else { p.elA = e; p.elTipA = 'acik'; } })); }, NURI); kalpUcus(ctx, t, 380, 1150, 7, 0.8, 330, 380); guzYel(ctx, t, 14, 0.9, o.yel || ['#f8c0d0', '#ffe0e6', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14); };
const sesE = (t, L) => { let q = 0; for (const [a, b] of L) q = Math.max(q, gc(t, a - 0.1, a + 0.15) * (1 - gc(t, b - 0.1, b + 0.2))); return q * (0.7 + 0.3 * Math.sin(t * 11)); };
const GEN = KARAKTER.gen, YAS = KARAKTER.yas, USTA = KARAKTER.usta, ALM = KARAKTER.alm, ARK_ = KARAKTER.ark, ESI = KARAKTER.esi, ANN = KARAKTER.ann, BAB = KARAKTER.bab, OGL = KARAKTER.ogl, KIZ = KARAKTER.kiz;
const S_GEN = [[24.05, 26.45], [26.6, 29.7], [29.85, 30.75], [30.85, 33.0], [42.9, 44.2], [44.28, 45.2], [83.88, 84.88], [92.36, 93.5]];
const gogsE = p => { p.elA = [0.1, 1.55]; p.elTipA = 'acik'; p.elAciA = derece(58); };
const HRT = (ctx, t, o) => kalpOda(ctx, 540, 520, 0.66, t, o);

const CEKIMLER = [
  // Allah insanın kalbine rezervler ayırmış
  plan(0, 3.02, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [3.7, 540, 1060, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', agac: 0 }); isinlar(ctx, 540, 720, 1300, 0.4, t, '#fff0c8'); kalpOda(ctx, 540, 740, 0.9 * kar(0.7, 1, yumusak(aralik(t, 0.1, 1.1))), t, {}); isikli(ctx, g => kisiG(g, GEN, 540, 1860, 98, t, 0.3, p => { yuz(p, gz(t), [0, -0.9], 0.8, 0, 0.7); p.basEgim = 0; }), NURI); isikTane(ctx, t, 540, 1200, 14, 700, 400, 0.8, '#fff0b8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'altin' }),
  // anne babanın için
  plan(3.02, 7.18, (u, t) => kamYol(t, [[2.6, 540, 1080, 1.0], [7.8, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'gun' }); HRT(ctx, t, { ann: gc(t, 3.95, 4.6) }); isikli(ctx, g => { kisiG(g, ANN, 270, 1800, 108, t, 1, p => { mut(p, t, 1, 0.5, 0); p.basEgim = 6; }); kisiG(g, BAB, 810, 1800, 112, t, 2, p => { mut(p, t, 0.2, -0.5, 0); p.basEgim = -6; }); kisiG(g, GEN, 540, 1840, 116, t, 0.3, p => { mut(p, t, 1.4, 0.5 * Math.sin(t * 1.4), 0); gogsE(p); }); }, NURI); kalpUcus(ctx, t, 540, 1020, 5, gc(t, 5.0, 5.8), 340, 300); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // çocukların için
  plan(7.18, 8.86, (u, t) => kamYol(t, [[6.7, 540, 1080, 1.0], [9.4, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); HRT(ctx, t, { ann: 1, coc: gc(t, 7.9, 8.4) }); isikli(ctx, g => { kisiG(g, GEN, 540, 1800, 116, t, 0.3, p => { mut(p, t, 1.4, 0, 0.5); p.basEgim = 3; }); cocG(g, OGL, 270, 1850, 136, t, 0.6, p => { mut(p, t, 0.5, 0.4, -0.4); p.elB = [0.8, 2.3]; }); cocG(g, KIZ, 815, 1850, 134, t, 1.6, p => { mut(p, t, 1.8, -0.4, -0.4); p.elA = [-0.8, 2.3]; }); }, NURI); kalpUcus(ctx, t, 540, 1100, 4, 0.8, 300, 260); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // eşin için
  plan(8.86, 11.37, (u, t) => kamYol(t, [[8.4, 540, 1080, 1.0], [12.0, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'aksam' }); kiyiE(ctx, k, 1); HRT(ctx, t, { ann: 1, coc: 1, es: gc(t, 9.7, 10.3) }); isikli(ctx, g => { kisiG(g, GEN, 360, 1800, 116, t, 0.3, p => { mut(p, t, 1.4, 0.7, 0.2); p.don = 0.3; p.basEgim = 6; p.elB = hedef(p, 1, 540, 1440); p.elTipB = 'yumruk'; }); kisiG(g, ESI, 720, 1800, 114, t, 1.4, p => { mut(p, t, 0.4, -0.7, 0); p.don = -0.3; p.basEgim = -6; p.elA = hedef(p, 1, 556, 1440); p.elTipA = 'yumruk'; }); }, IGA); kalpUcus(ctx, t, 540, 1080, 4, gc(t, 10, 10.6), 200, 240); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // işin için
  plan(11.37, 12.54, (u, t) => kamYol(t, [[10.9, 540, 1080, 1.0], [13.1, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'gun', kay: 0 }); HRT(ctx, t, { ann: 1, coc: 1, es: 1, is: gc(t, 11.7, 12.15) }); isikli(ctx, g => { yurOn(g, GEN, 540, 1810, 118, t, 0.4, 4, p => { mut(p, t, 1.4, 0, -0.1); }); cantaR(g, 712, 1500 + 6 * Math.sin(t * 8), 1.05); }, NURI); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // hobilerin için, hepsini doldurabilirsin
  plan(12.54, 16.22, (u, t) => kamYol(t, [[12.1, 540, 1080, 1.0], [16.8, 540, 1060, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun', agac: 0 }); HRT(ctx, t, { ann: 1, coc: 1, es: 1, is: 1, hob: gc(t, 13.0, 13.6) }); isikli(ctx, g => { sovaleG(g, 740, 1800, 0.95, c => { c.fillStyle = '#cfe8f6'; c.fillRect(-260, -260, 520, 520); c.fillStyle = '#ffd86a'; c.beginPath(); c.arc(60, -60, 34, 0, 7); c.fill(); c.fillStyle = '#7cc470'; c.beginPath(); c.ellipse(0, 140, 260, 110, 0, 0, 7); c.fill(); c.beginPath(); kalpYolu(c, -40, 40, 46); c.fillStyle = '#f2566e'; c.fill(); }); kisiG(g, GEN, 330, 1820, 116, t, 0.3, p => { mut(p, t, 1.4, 0.7, 0.1); p.don = 0.3; p.basEgim = 5; p.elB = hedef(p, 1, 545 + 14 * Math.sin(t * 4), 1320 + 20 * Math.cos(t * 3)); p.elTipB = 'yumruk'; }); paletR(g, 210, 1455, 1.0); }, NURI); isikTane(ctx, t, 540, 900, 12, 500, 300, gc(t, 14.9, 15.8), '#fff0b8'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // fakat bir yer var, onu kendine ayırmış
  plan(16.22, 18.62, (u, t) => kamYol(t, [[15.8, 540, 1000, 1.0], [19.2, 540, 940, 1.22]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'aksam'); kalpOda(ctx, 540, 930, 1.12, t, { ann: 1, coc: 1, es: 1, is: 1, hob: 1, bos: yumusak(aralik(t, 16.6, 17.6)) }); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // Ben olmadan burası dolmaz
  plan(18.62, 20.72, (u, t) => kamYol(t, [[18.2, 540, 1100, 1.04], [21.3, 540, 1060, 1.0]]), (ctx, t, u, k) => {
    gokH(ctx, t, k, 1, 0.5 + 0.4 * u); zeminS(ctx); isinlar(ctx, 540, 250, 1800, 0.8, t, '#fff6d8'); isikSutun(ctx, 540, 1750, 1700, 0.45, t); isikli(ctx, g => ark6(g, GEN, 540, 1810, 104, t, 0, { elA: [-2.05, 0.75], elB: [2.05, 0.75], elTipA: 'acik', elTipB: 'acik' }), IGG); isikTane(ctx, t, 540, 1600, 26, 1300, 440, 0.9, '#fff4d0'); yakinToz(ctx, t, k, '#e8ecff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // mutlu olamıyorsunuz: yağmurda bank
  plan(20.72, 23.96, (u, t) => kamYol(t, [[20.3, 540, 1080, 1.0], [24.6, 540, 1080, 1.09]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); ctx.save(); ctx.fillStyle = 'rgba(66,76,112,0.5)'; ctx.fillRect(-300, -300, 1700, 2600); ctx.restore(); isikli(ctx, g => { bankS(g, 540, 1650, 720); koltG(g, GEN, 540, 1700, 132, t, 0.3, p => { yuz(p, gz(t, 'yari'), [0, 0.6], 0.6, -0.9, -0.8); p.basEgim = 8; }); }, IGS); boslukR(ctx, 540, 1130, 62, t, 1); yagmurZ(ctx, t, 0.75, 80); yakinToz(ctx, t, k, '#dfe6ff', 0.3, 12);
  }, { renk: 'gece', gec: SS }),
  // çok param var ama bir şey eksik
  plan(23.96, 26.51, (u, t) => kamYol(t, [[23.5, 540, 1070, 1.0], [27.1, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'aksam', kay: 0 }); isikli(ctx, g => { kisiG(g, GEN, 540, 1810, 134, t, 0.3, p => { const q = gc(t, 25.2, 25.8); yuz(p, gz(t), [0, 0.3 * q], 0.7, -0.7 * q, kar(0.6, -0.5, q)); kon(p, t, S_GEN, 0.1); p.basEgim = 5 * q; p.elA = [-1.2, 1.35]; p.elB = [1.2, 1.35]; p.elTipA = p.elTipB = 'acik'; }); for (const [x, z, s] of [[190, 1800, 1.5], [890, 1800, 1.5], [330, 1860, 1.2], [750, 1860, 1.2]]) kese(g, x, z - 40, s, '#c88a4a'); }, IGA); for (let i = 0; i < 12; i++) { const v = (t * 0.45 + i * 0.083) % 1; ctx.save(); ctx.globalAlpha *= Math.sin(Math.PI * v); sikke(ctx, 540 + 440 * Math.sin(i * 2.3), 260 + 1100 * v, 30, Math.sin(t * 5 + i), 1, 0.4); ctx.restore(); } boslukR(ctx, 540, 1180, 62, t, gc(t, 25.0, 25.5)); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // başarıyı elde ettim, yine de mutlu değilim
  plan(26.51, 34.16, (u, t) => kamYol(t, [[26.1, 540, 1080, 1.0], [31.0, 540, 1070, 1.04], [34.8, 540, 1080, 1.1]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun', agac: 0 }); const y = yumusak(aralik(t, 28.4, 29.9)), q = gc(t, 31.0, 31.9); isikHale(ctx, 540, 640, 420, 0.7 * (1 - y), '#fff0a8'); isikli(ctx, g => { golge(g, 540, 1800, 330, 0.4); g.beginPath(); g.roundRect(330, 1690, 420, 150, 18); boya(g, gradD(g, 1690, 1840, [[0, '#f2c85a'], [1, '#c8923a']]), KONTUR, 8); kisiG(g, GEN, 540, 1710, 124, t, 0.3, p => { yuz(p, q > 0.6 ? gz(t, 'yari') : (y > 0.9 ? gul2(t, 0) : gz(t)), y > 0.9 ? [0, 0.4 * q] : [0, -0.9], 0.8, -0.8 * q, kar(0.9, -0.7, q)); kon(p, t, S_GEN, q > 0.5 ? -0.3 : 0.6); p.basEgim = 7 * q; p.elA = hedef(p, 1, kar(290, 462, y), kar(800, 1350, y)); p.elB = hedef(p, 1, kar(790, 618, y), kar(800, 1350, y)); p.elTipA = p.elTipB = y < 0.5 ? 'acik' : 'yumruk'; }); }, NURI); isikli(ctx, g => { kupaY(g, 540, kar(430, 1300, y), kar(1.15, 0.95, y), KUPA_, 0.04 * Math.sin(t * 2)); }, NURI); if (t > 29.9) { ctx.save(); ctx.globalAlpha *= 1 - q; konfeti(ctx, t, 29.9, 540, 700); ctx.restore(); } boslukR(ctx, 540, 1110, 46, t, gc(t, 32.0, 32.6)); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // orayı dolduramadıklarında: herkesin içinde aynı boşluk
  plan(34.16, 36.2, (u, t) => kamYol(t, [[33.7, 540, 1080, 1.0], [36.8, 540, 1080, 1.06]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'aksam', kay: 0 }); isikli(ctx, g => { kisiG(g, ARK_, 215, 1790, 112, t, 1, p => uzgun(p, t, 0, 0.5, 1)); kisiG(g, ESI, 865, 1790, 110, t, 2, p => uzgun(p, t, 0, 0.5, 2)); kisiG(g, GEN, 540, 1820, 118, t, 0.3, p => uzgun(p, t, 0, 0.6, 0.3)); }, IGA); boslukR(ctx, 215, 1240, 44, t, gc(t, 34.5, 35)); boslukR(ctx, 540, 1250, 48, t, gc(t, 34.3, 34.8)); boslukR(ctx, 865, 1250, 44, t, gc(t, 34.7, 35.2)); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // ne koyarsan koy dolmuyor: eşyalar boşlukta kayboluyor
  plan(36.2, 41.56, (u, t) => kamYol(t, [[35.8, 540, 1000, 1.0], [42.2, 540, 960, 1.12]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'aksam'); kalpOda(ctx, 540, 930, 1.12, t, { ann: 1, coc: 1, es: 1, is: 1, hob: 1, bos: 1 }); const E = [[36.4, 120, 380, g => kese(g, 0, 0, 1.3, '#c88a4a')], [37.0, 960, 400, g => kupaY(g, 0, 40, 0.75, KUPA_)], [37.7, 90, 1330, g => arabaM(g, 0, 40, 0.42, 1, t)], [38.5, 1000, 1300, g => telefonG(g, 0, 0, 1.0, 0.1)], [39.3, 540, 300, g => { g.beginPath(); g.moveTo(-70, -10); g.lineTo(-46, -52); g.lineTo(46, -52); g.lineTo(70, -10); g.lineTo(0, 74); g.closePath(); boya(g, '#8ad4f0', KONTUR, 6); g.beginPath(); g.moveTo(-70, -10); g.lineTo(70, -10); g.moveTo(-22, -10); g.lineTo(0, 74); g.lineTo(22, -10); g.strokeStyle = KONTUR; g.lineWidth = 4; g.stroke(); }], [40.0, 140, 860, g => cantaR(g, 0, 0, 1.1)]]; for (const [a, x, y, ciz] of E) { const v = yumusak(aralik(t, a, a + 1.25)); if (v <= 0 || v >= 1) continue; isikli(ctx, g => { g.save(); g.translate(kar(x, 540, v), kar(y, 856, v) - 90 * Math.sin(Math.PI * v)); g.rotate(3 * v * v); const s = kar(1.1, 0.12, v * v); g.scale(s, s); ciz(g); g.restore(); }, IGA); } yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // o boşluğu nasıl dolduracağım: gece yolunda
  plan(41.56, 46.12, (u, t) => kamYol(t, [[41.1, 540, 1080, 1.0], [46.7, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'gece' }); isikHale(ctx, 540, 1120, 300, 0.7 * gc(t, 45.0, 46), '#ffe8a8'); isikli(ctx, g => kisiG(g, GEN, 540, 1820, 128, t, 0.3, p => { yuz(p, gz(t), [0.6 * Math.sin(t * 1.3), -0.5], 0.8, -0.7, -0.1); kon(p, t, S_GEN, 0); p.basEgim = 5 * Math.sin(t * 0.9); p.elA = [-1.2, 1.2]; p.elB = [1.2, 1.2]; p.elTipA = p.elTipB = 'acik'; }), IGG); boslukR(ctx, 540, 1235, 54, t, 1); ctx.save(); ctx.font = '900 150px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; [[250, 640, 42.9], [560, 500, 43.6], [830, 660, 44.3]].forEach(([x, y, a], i) => { ctx.globalAlpha = gc(t, a, a + 0.4) * (1 - gc(t, 45.6, 46.1)); ctx.save(); ctx.translate(x, y + 12 * Math.sin(t * 1.8 + i)); ctx.rotate(0.12 * (i - 1)); ctx.strokeStyle = KONTUR; ctx.lineWidth = 22; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#ffd86a'; ctx.fillText('?', 0, 0); ctx.restore(); }); ctx.restore(); yakinToz(ctx, t, k, '#dfe6ff', 0.36, 14);
  }, { renk: 'gece', gec: SS }),
  // Allah size birini çıkarır: şemsiyeyle gelen amca
  plan(46.12, 51.46, (u, t) => kamYol(t, [[45.7, 540, 1080, 1.0], [52.1, 540, 1070, 1.08]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); const q = yumusak(aralik(t, 46.2, 48.2)), y = gc(t, 49.6, 50.6); ctx.save(); ctx.globalAlpha *= 0.5 * (1 - y); ctx.fillStyle = '#424c70'; ctx.fillRect(-300, -300, 1700, 2600); ctx.restore(); yagmurZ(ctx, t, 0.75 * (1 - y), 80); isinlar(ctx, 540, 400, 1500, 0.5 * y, t, '#fff0c0'); isikli(ctx, g => { bankS(g, 480, 1650, 700); koltG(g, GEN, 370, 1700, 124, t, 0.3, p => { yuz(p, y > 0.5 ? gul2(t, 0) : gz(t, q > 0.7 ? 'acik' : 'yari'), [0.8 * q, 0.5 - 0.8 * q], 0.8, -0.8 * (1 - y), kar(-0.7, 0.9, y)); p.basEgim = 6; }); const X = kar(1300, 760, q); kisiG(g, USTA, X, 1790, 124, t, 1.4, p => { mut(p, t, 0.4, -0.7, 0.2); p.don = -0.3; p.basEgim = -5; p.elA = hedef(p, 1, X - 165, 1090); p.elTipA = 'yumruk'; }); }, y > 0.5 ? NURI : IGS); isikli(ctx, g => semsiye(g, kar(1150, 590, q), 520, 1.95, -0.04), NURI); boslukR(ctx, 370, 1190, 50, t, 1); yakinToz(ctx, t, k, '#fff0e0', 0.34, 12);
  }, { renk: 'gun', gec: SS }),
  // arkadaş, eş, akraba, âlim
  plan(51.46, 57.86, (u, t) => kamYol(t, [[51.0, 540, 1080, 1.0], [58.5, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', agac: 0 }); isikli(ctx, g => { const c = (a, f) => { const q = yumusak(aralik(t, a, a + 0.55)); if (q <= 0.01) return; g.save(); g.globalAlpha *= Math.min(1, q * 1.6); g.translate(0, 60 * (1 - q)); f(); g.restore(); }; c(54.5, () => kisiG(g, BAB, 175, 1690, 104, t, 2, p => { mut(p, t, 0.2, 0.5, 0.2); p.basEgim = 5; })); c(55.9, () => kisiG(g, ALM, 905, 1690, 104, t, 3, p => { mut(p, t, 0.9, -0.5, 0.2); p.basEgim = -5; gogsE(p); })); c(51.5, () => kisiG(g, ARK_, 315, 1800, 116, t, 1, p => { mut(p, t, 1, 0.6, 0); p.basEgim = 6; })); c(52.7, () => kisiG(g, ESI, 765, 1800, 114, t, 1.7, p => { mut(p, t, 1.8, -0.6, 0); p.basEgim = -6; })); kisiG(g, GEN, 540, 1850, 120, t, 0.3, p => { mut(p, t, 0.4, t < 52.6 ? -0.6 : 0.6 * Math.sin(t * 1.3), 0); }); }, NURI); boslukR(ctx, 540, 1295, 50, t, 1, 0.3 * gc(t, 52, 57)); kalpUcus(ctx, t, 540, 900, 5, 0.7, 420, 300); yakinToz(ctx, t, k, '#fff0d0', 0.38, 14);
  }, { renk: 'altin', gec: SS }),
  // cahil sanılan amca öyle bir laf söyler ki: ışıklar yanar
  plan(57.86, 64.38, (u, t) => kamYol(t, [[57.4, 540, 1080, 1.0], [62.4, 540, 1070, 1.04], [65.0, 540, 1080, 1.1]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'gece', kay: 0 }); const q = aralik(t, 62.5, 64.0); ampulR(ctx, t, q); isikli(ctx, g => { kisiG(g, USTA, 300, 1810, 124, t, 1.4, p => { mut(p, t, 0.4, 0.7, 0); p.don = 0.3; p.basEgim = 4; p.elA = hedef(p, 1, 190, 1430); p.elTipA = 'yumruk'; p.elB = t > 60.6 ? hedef(p, 1, 500, 1240) : hedef(p, 1, 250, 1520); p.elTipB = t > 60.6 ? 'acik' : 'yumruk'; }); supurgeR(g, 200, 1690, 0.92, 0.05 + 0.05 * Math.sin(t * 2) * (1 - gc(t, 60, 60.6))); elCiz(g, USTA, 124, [190, 1430], -1, 'yumruk', t, 0); kisiG(g, GEN, 770, 1820, 124, t, 0.3, p => { yuz(p, q > 0.6 ? gul2(t, 0) : gz(t, q > 0.05 ? 'genis' : 'acik'), [-0.7, 0], 0.8, q > 0.05 ? 0.6 : 0, kar(0.1, 1, gc(q, 0.4, 1))); p.don = -0.25; p.basEgim = -4; }); }, q > 0.5 ? IGA : IGG); const b = gc(t, 60.9, 61.4) * (1 - gc(t, 63.6, 64.2)); if (b > 0.01) { ctx.save(); ctx.globalAlpha *= b; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(470, 880); ctx.lineTo(420, 960); ctx.lineTo(540, 890); ctx.closePath(); boya(ctx, '#fffaf0', KONTUR, 7); ctx.beginPath(); ctx.ellipse(560, 800, 130, 100, 0, 0, 7); boya(ctx, '#fffaf0', KONTUR, 7); ctx.beginPath(); kalpYolu(ctx, 560, 806, 58 * (1 + 0.06 * Math.sin(t * 5))); boya(ctx, '#ffc84a', KONTUR, 6); ctx.restore(); isikAkis(ctx, t, [640, 860], [770, 1200], 60, 10, b); } boslukR(ctx, 770, 1245, 54, t, 1, 0.3 + 0.5 * q); yakinToz(ctx, t, k, '#ffe6b0', 0.36, 14);
  }, { renk: 'gece', gec: SS }),
  // bir insana ihtiyaç var
  plan(64.38, 67.12, (u, t) => kamYol(t, [[63.9, 540, 1080, 1.0], [67.7, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'aksam' }); kiyiE(ctx, k, 1); isikli(ctx, g => { arkaOtur(g, USTA, 340, 1790, 118, t, {}); arkaOtur(g, GEN, 740, 1790, 118, t + 1, {}); }, IGA); isikAkis(ctx, t, [430, 1120], [660, 1120], 90, 12, gc(t, 64.8, 65.6)); kusSuru(ctx, t, 540, 560, 0.9, 0.9); isikTane(ctx, t, 540, 1400, 14, 700, 300, 0.8, '#ffe6a4'); yakinToz(ctx, t, k, '#ffd8a8', 0.38, 14);
  }, { renk: 'altin', gec: SS }),
  // Allah denk getirdi: iki yol bir ışıkta kesişir
  plan(67.12, 70.7, (u, t) => kamYol(t, [[66.7, 540, 1080, 1.0], [71.3, 540, 1070, 1.07]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'safak' }); const q = yumusak(aralik(t, 66.9, 69.0)); isikSutun(ctx, 540, 1750, 1700, 0.6 * gc(t, 69.2, 70), t); isikli(ctx, g => { const X = kar(-120, 345, q), Y = kar(1200, 750, q), w = q < 0.98 ? 1 : 0; kisiG(g, GEN, X, 1810 - 8 * w * Math.abs(Math.sin(t * 7)), 124, t, 0.3, p => { mut(p, t, 0.4, 0.7, 0); p.don = 0.3; if (!w) { p.elB = hedef(p, 1, 540, 1420); p.elTipB = 'yumruk'; } }); kisiG(g, USTA, Y, 1810 - 8 * w * Math.abs(Math.sin(t * 7 + 1)), 122, t, 1.4, p => { mut(p, t, 1.4, -0.7, 0); p.don = -0.3; if (!w) { p.elA = hedef(p, 1, 556, 1420); p.elTipA = 'yumruk'; } }); if (q > 0.3) boslukR(g, X, 1240, 50, t, 1, 0.35 + 0.3 * gc(t, 69, 70)); }, NURI); isikTane(ctx, t, 540, 1500, 18, 900, 260, gc(t, 69, 69.8), '#fff0b8'); yakinToz(ctx, t, k, '#fff0d0', 0.38, 14);
  }, { renk: 'altin', gec: SS }),
  // bakışınız değişiyor: gri dünya renklenir
  plan(70.7, 73.32, (u, t) => kamYol(t, [[70.3, 540, 1040, 1.0], [73.9, 540, 960, 1.14]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'gun'); const q = yumusak(aralik(t, 71.4, 72.8)); ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 2000, 3000); ctx.moveTo(540 + 1500 * q, 870); ctx.arc(540, 870, 1500 * q, 0, Math.PI * 2, true); ctx.closePath(); ctx.fillStyle = 'rgba(120,122,138,0.78)'; ctx.fill('evenodd'); ctx.restore(); isikli(ctx, g => bustG(g, GEN, 540, 860, 200, t, 0.3, p => { yuz(p, q > 0.75 ? 'mutlu' : (q > 0.2 ? 'genis' : gz(t, 'yari')), [0, -0.2 * q], 0.8, 0.3 * q, kar(-0.3, 1, q)); }), NURI); isikTane(ctx, t, 540, 1000, 20, 900, 420, q, '#fff0b8'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // orayı biraz biraz doldurmak
  plan(73.32, 79.32, (u, t) => kamYol(t, [[72.9, 540, 1000, 1.0], [80.0, 540, 950, 1.14]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'safak'); const q = 0.15 * gc(t, 75.9, 76.6) + 0.25 * gc(t, 76.7, 77.2) + 0.5 * gc(t, 77.4, 79); isinlar(ctx, 540, 860, 1500, 0.7 * q, t, '#fff0c0'); kalpOda(ctx, 540, 930, 1.12, t, { ann: 1, coc: 1, es: 1, is: 1, hob: 1, bos: 0.7 * (1 - q), nur: q }); for (let i = 0; i < 10; i++) { const v = (t * 0.5 + i * 0.1) % 1, a = i * 2.4; topS(ctx, 540 + 600 * (1 - v) * Math.cos(a), 856 + 640 * (1 - v) * Math.sin(a), 13, Math.sin(Math.PI * v) * gc(t, 75.8, 76.4)); } yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // dertleriniz değişiyor: gölgeler küçülür
  plan(79.32, 81.99, (u, t) => kamYol(t, [[78.9, 540, 1080, 1.0], [82.6, 540, 1070, 1.06]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); const q = aralik(t, 79.6, 81.8); for (let i = 0; i < 6; i++) { const a = Math.PI * (1.05 + i * 0.18); golgeI(ctx, 540 + 420 * Math.cos(a) + 10 * Math.sin(t * 1.5 + i), 1180 + 560 * Math.sin(a), 100 * (1 - 0.62 * gc(q, i * 0.12, i * 0.12 + 0.35)), t, i, 1); } isikli(ctx, g => kisiG(g, GEN, 540, 1820, 128, t, 0.3, p => { yuz(p, q > 0.6 ? gul2(t, 0) : gz(t), [0.5 * Math.sin(t * 1.5), -0.6], 0.8, 0, kar(0, 0.9, q)); gogsE(p); }), IGA); boslukR(ctx, 540, 1235, 54, t, 1, 0.8); isikTane(ctx, t, 540, 1400, 16, 800, 300, q, '#ffe6a4'); yakinToz(ctx, t, k, '#ffd8a8', 0.38, 14);
  }, { renk: 'altin', gec: SS }),
  // bir yol buldum
  plan(81.99, 86.84, (u, t) => kamYol(t, [[81.5, 540, 1090, 1.0], [87.4, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); isinlar(ctx, 540, 900, 1500, 0.6, t, '#fff0c0'); isikHale(ctx, 540, 960, 460, 0.8, '#fff0c0'); isikli(ctx, g => yurOn(g, GEN, 540, kar(1760, 1840, aralik(t, 81.5, 87.4)), kar(108, 126, aralik(t, 81.5, 87.4)), t, 0.4, 3, p => { yuz(p, t > 85 ? gul2(t, 0) : gz(t), [0, -0.1], 0.7, 0.2, 0.8); kon(p, t, S_GEN, 0.7); }), NURI); for (let i = 0; i < 12; i++) { const v = (t * 0.22 + i / 12) % 1; topS(ctx, 540 + (i % 2 ? 1 : -1) * kar(60, 470, v), kar(1080, 1900, v), kar(7, 26, v), Math.sin(Math.PI * v)); } isikTane(ctx, t, 540, 1500, 18, 900, 300, 0.9, '#fff0b8'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // dertler kelebeğe döner
  plan(86.84, 90.3, (u, t) => kamYol(t, [[86.4, 540, 1080, 1.0], [90.9, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'safak' }); isikli(ctx, g => kisiG(g, GEN, 460, 1810, 126, t, 0.3, p => { mut(p, t, 0.4, 0.5, -0.7); p.elB = [1.15, 0.8]; p.elTipB = 'acik'; }), NURI); const C = ['#ff9a6a', '#8ac8f0', '#f29ac0', '#ffd45a', '#a8d87a']; for (let i = 0; i < 5; i++) { const q = gc(t, 87.6 + i * 0.3, 88.1 + i * 0.3), x = [200, 700, 860, 330, 620][i] + 26 * Math.sin(t * 1.2 + i * 2), y = [820, 760, 1010, 600, 520][i] - 90 * q + 22 * Math.sin(t * 1.7 + i); golgeI(ctx, x, y, 70 * (1 - 0.5 * q), t, i, 1 - q); if (q > 0.01) { ctx.save(); ctx.globalAlpha *= q; kelebek(ctx, x, y, 1.5, t + i, C[i]); ctx.restore(); isikHale(ctx, x, y, 150, 0.6 * Math.sin(Math.PI * q), '#fff6d0'); } } yakinToz(ctx, t, k, '#fff0d0', 0.38, 14);
  }, { renk: 'altin', gec: SS }),
  // keşkeler hikâye oluyor: kitabın sayfalarına girerler
  plan(90.3, 96.0, (u, t) => kamYol(t, [[89.9, 540, 1050, 1.0], [96.6, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'aksam'); const q = aralik(t, 92.0, 95.2); isikHale(ctx, 540, 1250, 460, 0.5 + 0.3 * q, '#ffe8b0'); isikli(ctx, g => { bustG(g, GEN, 540, 760, 172, t, 0.3, p => { yuz(p, t > 94.9 ? gul2(t, 0) : gz(t), [0, 0.8], 0.8, -0.3 * (1 - q), kar(-0.1, 0.9, q)); kon(p, t, S_GEN, 0.1); p.basEgim = 5; }); kitapAcik(g, 540, 1260, 1.9, t); elCiz(g, GEN, 172, [318, 1272], -1, 'yumruk', t, 0); elCiz(g, GEN, 172, [762, 1272], 1, 'yumruk', t, 0); }, IGA); for (let i = 0; i < 6; i++) { const v = yumusak(aralik(t, 91.8 + i * 0.5, 93.1 + i * 0.5)), x0 = [130, 950, 200, 890, 110, 970][i], y0 = [420, 460, 700, 720, 960, 980][i]; golgeI(ctx, kar(x0, 540 + (i % 2 ? 90 : -90), v) + 8 * Math.sin(t * 1.6 + i), kar(y0, 1230, v) - 80 * Math.sin(Math.PI * v), 84 * (1 - 0.75 * v), t, i, gc(t, 90.4, 91) * (1 - gc(v, 0.85, 1))); } isikTane(ctx, t, 540, 1220, 16, 500, 240, q, '#ffe6a4'); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // başka bir şeyin peşine düşüyorsunuz: ışığın ardından
  plan(96.0, 98.4, (u, t) => kamYol(t, [[95.5, 540, 1080, 1.0], [99.0, 560, 1060, 1.07]]), (ctx, t, u, k) => {
    geceTepeM(ctx, t); const q = aralik(t, 95.5, 99); topS(ctx, 720 + 60 * Math.sin(t * 2), 760 - 160 * q + 30 * Math.sin(t * 3), 44); isikHale(ctx, 720, 760 - 160 * q, 320, 0.7, '#ffe8a8'); isikli(ctx, g => yuruS(g, GEN, kar(420, 560, q), kar(1840, 1760, q), kar(122, 108, q), t * 1.4, 0, {}), IGG); isikTane(ctx, t, 640, 1300, 16, 800, 260, 0.9, '#fff0c0'); yakinToz(ctx, t, k, '#dfe6ff', 0.38, 14);
  }, { renk: 'gece', gec: SS }),
  // dahası var: bitmeyen ışık basamakları
  plan(98.4, 104.48, (u, t) => kamYol(t, [[98.0, 540, 1080, 1.0], [105.1, 560, 1050, 1.05]]), (ctx, t, u, k) => {
    gokH(ctx, t, k, 1, 0.45); isinlar(ctx, 980, 420, 1500, 0.6, t, '#fff6d8'); bulutAltR(ctx, t); basamakR(ctx, t, (t - 98) * 0.85, (x, y) => isikli(ctx, g => ark6(g, GEN, x, y, 88, t, 0, {}), IGG)); isikTane(ctx, t, 600, 1400, 24, 1100, 440, 0.9, '#fff4d0'); yakinToz(ctx, t, k, '#e8ecff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // ölene kadar; ancak o zaman bitiyor film
  plan(104.48, 108.85, (u, t) => kamYol(t, [[104.0, 540, 1080, 1.0], [109.4, 540, 1070, 1.07]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'aksam' }); kiyiE(ctx, k, 1); const v = (t - 104) * 0.7 - 0.35 * Math.max(0, t - 106.8) * Math.max(0, t - 106.8) * 0.7; filmR(ctx, 520, t, t < 107.6 ? v : (107.6 - 104) * 0.7 - 0.35 * 0.8 * 0.8 * 0.7, 1 - gc(t, 107.6, 108.5)); isikli(ctx, g => { bankS(g, 540, 1650, 720); koltG(g, YAS, 540, 1700, 128, t, 0.3, p => { yuz(p, t % 3.4 < 2 ? 'mutlu' : gz(t), [0, -0.5], 0.7, 0, 0.8); gogsE(p); }); }, IGA); boslukR(ctx, 540, 1150, 52, t, 1, 0.95); isikTane(ctx, t, 540, 1300, 18, 800, 300, 0.9, '#ffe6a4'); yakinToz(ctx, t, k, '#ffd8a8', 0.38, 14);
  }, { renk: 'altin', gec: SS }),
  // bunu ararken: fenerle yürüyen genç, ardındakiler
  plan(108.85, 117.84, (u, t) => kamYol(t, [[108.4, 540, 1090, 1.0], [118.5, 540, 1060, 1.09]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'gece' }); const X = [[ARK_, 230, 1660, 96, 113.9], [ESI, 850, 1660, 94, 114.6], [USTA, 390, 1600, 82, 115.4], [ANN, 700, 1600, 80, 116.1]]; isikli(ctx, g => { for (const [K, x, z, R, a] of X.slice().reverse()) { const q = gc(t, a, a + 0.6); if (q <= 0.01) continue; isikHale(g, x + 120 * R / 100, z - 330 * R / 100, 230, 0.7 * q, '#ffe0a0'); g.save(); g.globalAlpha *= q; yurOn(g, K, x, z, R, t, x * 0.01, 3, p => { mut(p, t, x * 0.01); p.elB = [0.9, 1.4]; p.elTipB = 'yumruk'; }); fenerF(g, x + 112 * R / 100, z - 250 * R / 100, 1.0 * R / 100, 0.06 * Math.sin(t * 3 + x), t); g.restore(); } isikHale(g, 735, 1330, 440, 0.9, '#ffe0a0'); yurOn(g, GEN, 540, 1830, 124, t, 0.4, 3, p => { mut(p, t, 0.4, 0.3 * Math.sin(t), -0.2); p.elB = hedef(p, 1, 735, 1210); p.elTipB = 'yumruk'; }); fenerF(g, 735, 1290, 1.55, 0.06 * Math.sin(t * 3), t); elCiz(g, GEN, 124, [735, 1210], 1, 'yumruk', t, 0); }, IGG); isikTane(ctx, t, 540, 1500, 20, 900, 400, 0.9, '#ffe6b0'); yakinToz(ctx, t, k, '#dfe6ff', 0.38, 14);
  }, { renk: 'gece', gec: SS }),
  // hem kendine hem çevresine: büyüyen fidan
  plan(117.84, 121.2, (u, t) => kamYol(t, [[117.4, 540, 1080, 1.0], [121.8, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun', agac: 0 }); const q = yumusak(aralik(t, 118.2, 120.6)); isikli(ctx, g => { fidanH(g, 690, 1720, 1.5, q, t); kisiG(g, GEN, 330, 1810, 120, t, 0.3, p => { mut(p, t, 0.4, 0.7, 0.2 - 0.8 * q); p.don = 0.25; p.elB = hedef(p, 1, 520, 1440); p.elTipB = 'acik'; }); const c = (a, f) => { const v = gc(t, a, a + 0.5); if (v <= 0.01) return; g.save(); g.globalAlpha *= v; f(); g.restore(); }; c(119.9, () => cocG(g, OGL, 640, 1880, 116, t, 0.6, p => mut(p, t, 0.5, 0, -0.6))); c(120.2, () => cocG(g, KIZ, 880, 1880, 114, t, 1.6, p => mut(p, t, 1.8, -0.3, -0.6))); }, NURI); isikTane(ctx, t, 690, 1500, 16, 800, 260, q, '#fff0b8'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // hem bütün insanlığa
  plan(121.2, 124.2, (u, t) => kamYol(t, [[120.8, 540, 1080, 1.0], [124.8, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    gokH(ctx, t, k, 1, 0.5); bulutAltR(ctx, t); isinlar(ctx, 540, 1010, 1500, 0.6, t, '#fff0c0'); isikHale(ctx, 540, 1010, 620, 0.8, '#fff0c0'); isikli(ctx, g => { const P = [ANN, ARK_, ESI, GEN, USTA, KIZ, BAB]; P.forEach((K, i) => { const a = -Math.PI / 2 + (i - 3) * 0.37, q = gc(t, 121.3 + i * 0.1, 121.8 + i * 0.1); if (q <= 0.01) return; g.save(); g.globalAlpha *= q; g.translate(540 + 272 * Math.cos(a), 1010 + 272 * Math.sin(a)); g.rotate(a + Math.PI / 2); (K === KIZ ? cocG : kisiG)(g, K, 0, 12, K === KIZ ? 46 : 34, t, i, p => { mut(p, t, i * 0.7); p.elA = [-1.9, 1.3]; p.elB = [1.9, 1.3]; p.elTipA = p.elTipB = 'acik'; }); g.restore(); }); dunyaF(g, 540, 1010, 280, t * 0.4); }, NURI); kalpUcus(ctx, t, 540, 620, 8, 0.9, 460, 380); isikTane(ctx, t, 540, 1500, 20, 1100, 440, 0.9, '#fff4d0'); yakinToz(ctx, t, k, '#e8ecff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // müthiş hizmetler: ekmeğini paylaşan genç
  plan(124.2, 126.45, (u, t) => kamYol(t, [[123.8, 540, 1080, 1.0], [127.0, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'aksam', ins: 1 }); isikli(ctx, g => { kisiG(g, GEN, 320, 1790, 120, t, 0.3, p => { mut(p, t, 0.4, 0.7, 0.6); p.don = 0.3; p.basEgim = 6; p.elB = hedef(p, 1, 545, 1440); p.elTipB = 'acik'; }); ekmekCiz(g, 575, 1410, 62, -0.2); cocG(g, OGL, 700, 1850, 138, t, 0.6, p => { mut(p, t, 0.5, -0.7, -0.4); p.elA = hedef(p, 1, 610, 1455); p.elTipA = 'acik'; }); cocG(g, KIZ, 920, 1850, 132, t, 1.6, p => { mut(p, t, 1.8, -0.6, -0.3); ekmekCiz(g, 920, 1610, 50, 0.2); }); }, IGA); kalpUcus(ctx, t, 600, 1100, 4, 0.9, 260, 260); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // bu arayış böyle bir model çıkarıyor: kalbin haritası tamam
  plan(126.45, 129.25, (u, t) => kamYol(t, [[126.0, 540, 1080, 1.0], [129.8, 540, 1060, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', agac: 0 }); const q = gc(t, 126.9, 128.2); isinlar(ctx, 540, 660, 1700, 0.5 + 0.4 * q, t, '#fff0c0'); kalpOda(ctx, 540, 720, 0.92, t, { ann: 1, coc: 1, es: 1, is: 1, hob: 1, nur: 0.4 + 0.6 * q, bos: 0 }); isikli(ctx, g => { ark6(g, ESI, 330, 1830, 90, t, 1, {}); ark6(g, GEN, 555, 1840, 94, t, 0, {}); ark6(g, KIZ, 770, 1850, 96, t, 2, {}); }, NURI); isikTane(ctx, t, 540, 1500, 26, 1200, 460, 0.9, '#fff0b8'); yakinToz(ctx, t, k, '#fff0d0', 0.38, 14);
  }, { renk: 'altin', gec: SS }),
  // kapanış
  plan(129.25, 135.3, (u, t) => kamYol(t, [[128.8, 540, 1080, 1.0], [135.4, 540, 1075, 1.04]]), (ctx, t, u, k) => kapanisAile(ctx, t, k, [GEN, ESI, ANN, OGL, KIZ]), { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


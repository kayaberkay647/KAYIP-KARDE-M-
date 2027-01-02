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
const bulB = (ctx, ad, ciz, px, hx, hy, z) => bulanik(ctx, 'ba' + ad + px + '_' + hx + '_' + hy + '_' + z, ciz, px, hx, hy, z);
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.3); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

const BASLIK = { satir: [['Küçük kızın', 108], ['HAYALİ', 142, 1]], y: 184, son: 3.3 };
const KAP = { t0: 93.5, y: 236, satir: [['Çocuklar gülsün diyen', 88], ['yanımızda yer alsın', 96, 1]], ren: ['#ff8a92', '#e04a66'], el: 'abi' };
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
const KZZ = KARAKTER.kzz, ABI = KARAKTER.abi, AN1 = KARAKTER.an1, AN2 = KARAKTER.an2, BB1 = KARAKTER.bb1, OG1 = KARAKTER.og1, KZ2 = KARAKTER.kz2;
const TZ = (ctx, t, k, c = '#fff0e0') => yakinToz(ctx, t, k, c, 0.34, 14);
const K_K = [[0.0, 1.5], [1.58, 3.3], [3.58, 9.14], [13.26, 13.94], [27.56, 30.98], [32.94, 34.1], [36.61, 37.2], [38.78, 41.4], [44.94, 47.5], [47.55, 49.94], [63.48, 68.08], [68.28, 69.64], [70.0, 72.54], [73.64, 76.38], [76.74, 78.18], [79.5, 83.14], [89.3, 90.28]];
const K_A = [[11.25, 12.84], [14.12, 15.52], [17.96, 21.46], [31.38, 32.56], [34.48, 35.5], [37.94, 38.56], [42.4, 44.76], [50.18, 53.18], [56.58, 61.42], [61.52, 63.08], [72.8, 73.3], [78.64, 79.16], [85.06, 88.04]];
// konuşan yüz: yalnız kendi sözünde ağız oynar
const YK = (p, t, goz, bak, kas, gul) => { yuz(p, goz || gz(t + 0.7), bak, 0.9, kas, gul); kon(p, t, K_K, gul); };
const YA = (p, t, goz, bak, kas, gul) => { yuz(p, goz || gz(t), bak, 0.9, kas, gul); kon(p, t, K_A, gul); };
const solZ = (ctx, a, fn) => { if (a < 0.01) return; ctx.save(); ctx.globalAlpha *= Math.min(1, a); fn(); ctx.restore(); };
let solT = null;
function solK(g, a, fn) { if (a >= 0.995) return fn(g); if (a <= 0.005) return; const w = g.canvas.width, h = g.canvas.height; if (!solT) solT = document.createElement('canvas'); if (solT.width !== w || solT.height !== h) { solT.width = w; solT.height = h; } const c = solT.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, w, h); c.setTransform(g.getTransform()); c.save(); fn(c); c.restore(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= a; g.drawImage(solT, 0, 0); g.restore(); }
const comG = (g, K, x, z, R, t, f, fn) => temel(g, K, cokmus(x, z, R, t, f, K.cocuk || 1), x, z, R * 1.6 * (K.cocuk || 1), t, f, fn);

// bankta ikili: abi solda, kız sağda
const BANK = (g, t, pa, pk, o = {}) => { bankS(g, 540, 1740, 960); koltG(g, ABI, 320, 1810, 130, t, 0.3, p => { p.don = 0.2; p.basEgim = 6 + 1.2 * Math.sin(t * 1.2); pa(p); }); koltG(g, KZZ, 755, 1815, 152, t, 0.9, p => { p.don = -0.15; p.basEgim = -5; pk(p); }); };
const CEKIMLER = [
  // annem babam olmadığı için…
  plan(0, 3.45, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [4.0, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'aksam' }); isikHale(ctx, 540, 1180, 520, 0.6, '#ffe4b0'); isikli(ctx, g => BANK(g, t, p => { YA(p, t, null, [0.6, 0.4], -0.5, 0.1); p.elA = [-0.45, 1.55]; p.elTipA = 'acik'; }, p => { YK(p, t, null, [-0.5, 0.2 + 0.5 * gc(t, 1.5, 1.8)], -0.9, -0.3); p.elA = [-0.35, 1.7]; p.elB = [0.35, 1.7]; p.elTipA = p.elTipB = 'yumruk'; }), IGA); TZ(ctx, t, k, '#ffd8b0');
  }, { renk: 'altin' }),
  // çocukları oyun alanına götürüyor annesi
  plan(3.45, 6.17, (u, t) => kamYol(t, [[2.9, 540, 1080, 1.0], [6.7, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    oyunParki(ctx, t); isikli(ctx, g => { kisiG(g, AN1, 210, 1580, 92, t, 1.2, p => { mut(p, t, 1.1, 0.5, 0.4); p.basEgim = 5; p.elB = [1.1, 1.9]; p.elTipB = 'acik'; }); cocG(g, OG1, 400, 1610, 92, t, 0.4, p => { mut(p, t, 0.4, 0, -0.2); p.y -= 16 * Math.abs(Math.sin(t * 5)); p.elA = [-1.3, 0.5]; p.elB = [1.3, 0.5]; }); kisiG(g, AN2, 890, 1580, 90, t, 2.1, p => { mut(p, t, 2.1, -0.5, 0.4); p.basEgim = -5; p.elA = [-1.1, 1.9]; p.elTipA = 'acik'; }); cocG(g, KZ2, 715, 1610, 92, t, 1.3, p => { mut(p, t, 1.3, 0, -0.2); p.y -= 16 * Math.abs(Math.sin(t * 5 + 1)); p.elA = [-1.3, 0.5]; p.elB = [1.3, 0.5]; }); ark6(g, KZZ, 555, 1930, 122, t, 0.9, {}); }, NURI); kalpUcus(ctx, t, 300, 1050, 4, 0.8, 160, 260); kalpUcus(ctx, t + 2, 800, 1050, 4, 0.8, 160, 260); TZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // ama tek ben gidemiyorum
  plan(6.17, 10.55, (u, t) => kamYol(t, [[5.6, 540, 1080, 1.0], [11.1, 540, 1050, 1.09]]), (ctx, t, u, k) => {
    bulB(ctx, 'odP', g => oyunParki(g, 2), 10, 540, 1000, 1.15); ctx.save(); ctx.globalAlpha *= 0.3; ctx.fillStyle = '#6a78a8'; ctx.fillRect(-300, -300, 1700, 2700); ctx.restore(); isikli(ctx, g => cocG(g, KZZ, 540, 1830, 208, t, 0.9, p => { YK(p, t, t > 9.4 ? 'yari' : null, [0.1 * Math.sin(t), t > 9.4 ? 0.8 : 0.1], -1, -0.5); p.basEgim = 3 * Math.sin(t * 1.1); p.elA = [-0.35, 1.6]; p.elB = [0.35, 1.6]; p.elTipA = p.elTipB = 'yumruk'; }), NURI); yasG(ctx, 540, 1008, 178, t, gc(t, 8.6, 9.3)); TZ(ctx, t, k, '#e0e8ff');
  }, { renk: 'gun', gec: SS }),
  // abin seni götürsün mü? olur
  plan(10.55, 14.05, (u, t) => kamYol(t, [[10.0, 540, 1080, 1.0], [14.6, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'safak' }); const m = gc(t, 13.2, 13.6); isikHale(ctx, 540, 1200, 480, 0.5 + 0.3 * m, '#fff0c0'); isikli(ctx, g => { comG(g, ABI, 300, 1800, 140, t, 0.3, p => { YA(p, t, null, [0.6, 0.1], -0.4, 0.7); p.don = 0.25; p.basEgim = 6; p.elB = [1.15, 1.2]; p.elTipB = 'acik'; p.elA = [-0.5, 1.9]; }); cocG(g, KZZ, 760, 1800, 158, t, 0.9, p => { YK(p, t, m > 0.5 ? (t > 13.95 ? 'mutlu' : 'acik') : null, [-0.6, -0.1], -0.6 + 0.3 * m, -0.1 + 0.9 * m); p.don = -0.2; p.basEgim = -5 - 5 * m * Math.abs(Math.sin(t * 6)) * (t < 14 ? 1 : 0); p.elA = [-0.35, 1.7]; p.elB = [0.35, 1.7]; }); }, NURI); kalpUcus(ctx, t, 560, 980, 5, 0.9 * m, 200, 300); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // gel bir sarılayım
  plan(14.05, 16.1, (u, t) => kamYol(t, [[13.5, 540, 1080, 1.0], [16.7, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'safak' }); const q = yumusak(aralik(t, 14.9, 16.2)); isikHale(ctx, 540, 1200, 560, 0.8, '#fff0c0'); isikli(ctx, g => { comG(g, ABI, 310, 1800, 142, t, 0.3, p => { YA(p, t, null, [0.6, 0], -0.3, 0.9); p.don = 0.2; p.basEgim = 5; p.elA = [-1.35, 1.0]; p.elB = [1.4, 0.9]; p.elTipA = p.elTipB = 'acik'; }); cocG(g, KZZ, kar(850, 690, q), 1800, 158, t, 0.9, p => { YK(p, t, t > 15.3 ? 'mutlu' : null, [-0.6, 0], -0.3, 0.9); p.don = -0.2; p.basEgim = -6; p.elA = ara([-0.95, 2.5], [-1.35, 0.9], gc(t, 14.5, 15.0)); p.elB = ara([0.95, 2.5], [1.3, 0.9], gc(t, 14.5, 15.0)); p.elTipA = p.elTipB = 'acik'; }); }, NURI); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // sen çok güzel bir çocuksun
  plan(16.1, 22.0, (u, t) => kamYol(t, [[15.5, 540, 1100, 1.0], [22.6, 540, 1080, 1.1]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'safak' }); isinlar(ctx, 540, 1000, 1100, 0.6, t, '#fff0c8'); isikHale(ctx, 540, 1250, 620, 0.9, '#fff0c0'); isikli(ctx, g => sarilKo(g, ABI, KZZ, 540, 1740, 164, t, 0.4, { kon: K_A }), NURI); kalpUcus(ctx, t, 540, 960, 9, 0.9, 340, 400); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // parkta salıncak: artık o da gidiyor
  plan(22.0, 27.3, (u, t) => kamYol(t, [[21.4, 540, 1040, 1.0], [27.9, 540, 1010, 1.06]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun' }); const q = Math.sin(t * 2.6), s = 1 + 0.13 * q, y = 1500 - 28 * (1 - q * q) + 50 * q; isikli(ctx, g => { kisiG(g, ABI, 540, 1590, 126, t, 0.3, p => { yuz(p, 'mutlu', [0, 0.5], 0.6, 0, 1); p.basEgim = 4 * Math.sin(t * 2.6); const e = 0.5 - 0.5 * q; p.elA = ara([-1.4, 0.9], [-0.85, 1.75], e); p.elB = ara([1.4, 0.9], [0.85, 1.75], e); p.elTipA = p.elTipB = 'acik'; }); salincakS(g, 540, 430, 1690, 310); ipS(g, 540, 430, 190, y - 90, s); oturakS(g, 540, y - 84, 200, s); const P = otur(540, y + 92 * s, 128 * s, t, 1.1, KZZ.cocuk); yuz(P, 'mutlu', [0, 0], 0.9, 0, 1); P.basEgim = 5 * q; P.elA = hedef(P, KZZ.cocuk, 540 - 190 * s, y - 250 * s); P.elB = hedef(P, KZZ.cocuk, 540 + 190 * s, y - 250 * s); P.elTipA = P.elTipB = 'yumruk'; insanCiz(g, KZZ, P, t); }, NURI); kalpUcus(ctx, t, 540, 760, 6, 0.8, 330, 420); TZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // annemle babam ayrı aslında
  plan(27.3, 31.1, (u, t) => kamYol(t, [[26.7, 540, 1080, 1.0], [31.7, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'safak' }); kiyiE(ctx, k, 0); isikli(ctx, g => BANK(g, t, p => { YA(p, t, null, [0.6, 0.3], -0.8, -0.1); p.elB = [0.5, 1.6]; }, p => { YK(p, t, t > 30 ? 'yari' : null, [-0.2, 0.6], -0.9, -0.3); p.elA = [-0.35, 1.7]; p.elB = [0.35, 1.7]; p.elTipA = p.elTipB = 'yumruk'; }), NURI); dusBalon(ctx, 560, 560, 400, 230, 755, 960, gc(t, 27.9, 28.4), c => { c.save(); c.beginPath(); c.ellipse(0, 0, 388, 220, 0, 0, 7); c.clip(); const a = 34 * gc(t, 29.3, 30.3); kisiG(c, AN1, -170 - a, 205, 47, t, 1.2, p => { uzgun(p, t, -0.5, 0.2, 0.6); p.don = -0.2; }); kisiG(c, BB1, 170 + a, 205, 49, t, 0.3, p => { uzgun(p, t, 0.5, 0.2, 0.6); p.don = 0.2; }); c.strokeStyle = '#a8b4cc'; c.lineWidth = 8; c.lineCap = 'round'; c.setLineDash([22, 24]); c.beginPath(); c.moveTo(0, -190); c.lineTo(0, 210); c.stroke(); c.setLineDash([]); c.restore(); }); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // okula gidiyor musun? birinci sınıf; derslerin nasıl?
  plan(31.1, 36.2, (u, t) => kamYol(t, [[30.5, 540, 1080, 1.0], [36.8, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    okulDs(ctx, t, k, { v: 'gun', kantin: 0 }); const m = gc(t, 32.8, 33.1) * (1 - gc(t, 34.3, 34.6)); isikli(ctx, g => { kisiG(g, ABI, 310, 1800, 134, t, 0.3, p => { YA(p, t, null, [0.6, 0.5], -0.3, 0.7); p.don = 0.25; p.basEgim = 7; p.elB = t > 34.2 ? [0.42, 0.45] : [1.1, 1.2]; p.elTipB = t > 34.2 ? 'isaret' : 'acik'; p.elA = [-0.45, 1.6]; }); cantaO(g, 742, 1800 - 3.25 * 158, 0.0172 * 158, '#e87a7a'); cocG(g, KZZ, 758, 1800, 158, t, 0.9, p => { YK(p, t, m > 0.5 ? 'mutlu' : null, [-0.6, -0.5], -0.3, 0.6 + 0.3 * m); p.don = -0.2; p.basEgim = -6 - 4 * m * Math.sin(t * 5); p.elB = ara([0.95, 2.5], [1.1, 0.3], m); p.elTipB = m > 0.5 ? 'isaret' : 'acik'; }); }, NURI); TZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // çok zor; nasıl ödev veriyorlar ya!
  plan(36.2, 42.05, (u, t) => kamYol(t, [[35.6, 540, 1080, 1.0], [42.6, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); const m = gc(t, 39.6, 39.9), h = yumusak(aralik(t, 39.5, 40.9)); isikli(ctx, g => BANK(g, t, p => { YA(p, t, t > 37.5 && t < 38.7 ? 'genis' : null, [0.6, 0.2], t > 37.5 ? -0.6 : -0.2, 0.5); p.elB = [0.5, 1.6]; p.elA = [-0.45, 1.6]; }, p => { YK(p, t, m > 0.5 ? 'genis' : null, [-0.5, -0.1], m > 0.5 ? -0.9 : -0.5, -0.2); const e = 0.16 * Math.sin(t * 7) * m; p.elA = ara([-0.4, 1.7], [-1.25, 0.8 + e], m); p.elB = ara([0.4, 1.7], [1.25, 0.8 - e], m); p.elTipA = p.elTipB = 'acik'; p.basEgim = -5 + 3 * Math.sin(t * 5) * m; }), NURI); dusBalon(ctx, 560, 520, 330, 270, 755, 960, gc(t, 38.9, 39.4), c => { c.save(); c.beginPath(); c.ellipse(0, 0, 320, 262, 0, 0, 7); c.clip(); const C = ['#e87a7a', '#6ab0c8', '#f0b450', '#8cc46c', '#b08ce0', '#f08aa0', '#5ab0a8']; for (let i = 0; i < 7; i++) { const a = sinirla(h * 7.6 - i, 0, 1); if (a <= 0) continue; kut(c, -130 + 14 * Math.sin(i * 2.3), 170 - i * 56 - (1 - a) * 200, 260, 52, 8, C[i], 6, KONTUR); c.fillStyle = '#fffaf0'; c.fillRect(-120 + 14 * Math.sin(i * 2.3), 182 - i * 56 - (1 - a) * 200, 226, 10); } c.restore(); }); TZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // sen başarırsın, ben sana inanıyorum
  plan(42.05, 44.82, (u, t) => kamYol(t, [[41.5, 540, 1080, 1.0], [45.4, 540, 1055, 1.08]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'safak' }); const m = gc(t, 43.6, 44.2); isikHale(ctx, 600, 1200, 560, 0.85, '#fff0c0'); isikli(ctx, g => { cocG(g, KZZ, 740, 1810, 164, t, 0.9, p => { YK(p, t, null, [-0.6, -0.4], -0.5 + 0.2 * m, 0.1 + 0.8 * m); p.don = -0.2; p.basEgim = -6; p.elA = [-0.35, 1.7]; p.elB = [0.35, 1.7]; }); comG(g, ABI, 340, 1810, 146, t, 0.3, p => { YA(p, t, null, [0.6, -0.1], -0.4, 0.8); p.don = 0.25; p.basEgim = 6; p.elB = hedef(p, 1, 640, 1360); p.elTipB = 'acik'; p.elA = [-0.35, 1.35]; p.elTipA = 'acik'; }); elCiz(g, ABI, 146, [642, 1360], 1, 'acik', t, 0.3); }, NURI); kalpUcus(ctx, t, 560, 940, 6, 0.9 * m, 240, 320); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // çok hızlı, çok güzel yazarım; hep yıldız alırım
  plan(44.82, 50.1, (u, t) => kamYol(t, [[44.2, 540, 1080, 1.0], [50.7, 540, 1055, 1.07]]), (ctx, t, u, k) => {
    okulDs(ctx, t, k, { v: 'gun', kantin: 0 }); isikHale(ctx, 540, 1150, 520, 0.7, '#fff0c0'); const w = t < 48.3 ? 1 : 0, x = 604 + 34 * Math.sin(t * 11) * w, y = 1408 + 10 * Math.sin(t * 23) * w; isikli(ctx, g => { cocG(g, KZZ, 540, 1720, 176, t, 0.9, p => { YK(p, t, t > 48.9 ? 'mutlu' : null, t < 46.4 ? [0.2, 0.9] : [0, -0.1], -0.2, 0.9); p.basEgim = 4 * Math.sin(t * 2); p.elA = [-0.5, 1.5]; p.elB = [0.5, 1.5 + 0.06 * Math.sin(t * 11) * w]; p.elTipA = 'acik'; p.elTipB = 'yumruk'; }); masaN(g, 540, 1800, 900, 1.4); g.save(); g.translate(540, 1440); g.beginPath(); g.moveTo(-170, 26); g.lineTo(-128, -42); g.lineTo(128, -42); g.lineTo(170, 26); g.closePath(); boya(g, '#ffffff', KONTUR, 6); g.strokeStyle = '#8cb0d8'; g.lineWidth = 5; const L = aralik(t, 44.9, 48.0) * 3; for (let i = 0; i < 3; i++) { const a = sinirla(L - i, 0, 1); if (a <= 0) continue; g.beginPath(); for (let j = 0; j <= 30 * a; j++) { const X = -118 + j * 7.8, Y = -24 + i * 18 + 4 * Math.sin(j * 1.3); j ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } g.restore(); }, NURI); [[190, 760, 48.5], [360, 560, 48.75], [720, 560, 49.0], [890, 760, 49.25]].forEach(([X, Y, a], i) => popK(ctx, X, Y + 8 * Math.sin(t * 2 + i), gc(t, a, a + 0.35), g => { isikHale(g, 0, 0, 130, 0.8, '#fff0a0'); g.rotate(0.12 * Math.sin(t * 2 + i)); YLDZ(g, 70); })); TZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // ben sana ne yapabilirim?
  plan(50.1, 56.45, (u, t) => kamYol(t, [[49.5, 540, 1080, 1.0], [57.0, 540, 1055, 1.07]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'aksam' }); kiyiE(ctx, k, 1); const m = gc(t, 53.6, 54.1); isikHale(ctx, 540, 1180, 520, 0.6, '#ffe4b0'); isikli(ctx, g => BANK(g, t, p => { YA(p, t, null, [0.6, 0.3], -0.4, 0.7); p.elB = t < 53.3 ? [1.05, 1.2] : [0.5, 1.6]; p.elTipB = 'acik'; }, p => { YK(p, t, null, m > 0.5 ? [0.5, -0.8] : [-0.6, -0.2], -0.4, 0.4); p.elB = ara([0.4, 1.7], [0.42, 0.45], m); p.elTipB = m > 0.5 ? 'isaret' : 'yumruk'; p.elA = [-0.4, 1.7]; p.basEgim = -5 + 10 * m; }), IGA); solZ(ctx, gc(t, 54.2, 54.7), () => dusBalon(ctx, 640, 560, 250, 190, 800, 960, 1, c => { bebK(c, -110, 10, 1.1); c.save(); c.translate(80, 20); c.lineJoin = 'round'; kut(c, -58, -30, 116, 96, 6, '#fff0d8', 6, KONTUR); c.beginPath(); c.moveTo(-84, -26); c.lineTo(0, -98); c.lineTo(84, -26); c.closePath(); boya(c, '#e8806a', KONTUR, 6); kut(c, -18, 14, 36, 52, 6, '#8a5a40', 5, KONTUR); c.restore(); })); TZ(ctx, t, k, '#ffd8b0');
  }, { renk: 'altin', gec: SS }),
  // odanı düzelteceğim
  plan(56.45, 61.48, (u, t) => kamYol(t, [[55.9, 540, 1080, 1.0], [62.0, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    const y = yumusak(aralik(t, 59.5, 61.0)); odaK(ctx, t, k, { yeni: y }); isikHale(ctx, 540, 1100, 620, 0.8 * y, '#fff0c0'); isikli(ctx, g => { cocG(g, KZZ, 330, 1820, 148, t, 0.9, p => { YK(p, t, t > 60.2 ? 'mutlu' : null, t < 59 ? [0.5, -0.5] : [0, -0.7], -0.3, 0.3 + 0.6 * y); p.basEgim = 5; p.elA = [-0.35, 1.6]; p.elB = [0.35, 1.6]; }); kisiG(g, ABI, 720, 1810, 128, t, 0.3, p => { YA(p, t, null, t < 58.2 ? [-0.6, 0.5] : [-0.2, -0.3], -0.3, 0.8); p.don = -0.15; p.basEgim = -5; p.elB = t < 59.4 ? [1.15, 1.9] : [1.35, 0.7]; p.elTipB = t < 59.4 ? 'yumruk' : 'acik'; p.elA = t < 59.4 ? [-0.45, 1.5] : [-1.3, 0.9]; p.elTipA = 'acik'; }); }, NURI); isikTane(ctx, t, 540, 900, 26, 900, 800, y, '#fff0b0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // odada ne olsun? duvarlara bebekli yapıştırıcılar
  plan(61.48, 68.14, (u, t) => kamYol(t, [[60.9, 540, 1080, 1.0], [68.7, 560, 1040, 1.07]]), (ctx, t, u, k) => {
    odaK(ctx, t, k, { yeni: 1, cik: aralik(t, 65.2, 67.6) }); const m = gc(t, 63.4, 63.8); isikli(ctx, g => { cocG(g, KZZ, 330, 1820, 150, t, 0.9, p => { YK(p, t, null, m > 0.5 ? [0.6, -0.7] : [0.6, -0.2], -0.3, 0.9); p.basEgim = 5 + 2 * Math.sin(t * 2); p.elB = ara([0.95, 2.5], [1.3, 0.3], m); p.elTipB = m > 0.5 ? 'isaret' : 'acik'; p.elA = [-0.5, 1.7]; }); kisiG(g, ABI, 740, 1810, 124, t, 0.3, p => { YA(p, t, null, m > 0.5 ? [-0.1, -0.5] : [-0.6, 0.5], -0.3, 0.8); p.basEgim = -5; p.don = -0.15; p.elA = m > 0.5 ? [-0.42, 1.5] : [-1.1, 1.2]; p.elB = [0.45, 1.5]; p.elTipA = p.elTipB = 'acik'; }); }, NURI); isikTane(ctx, t, 760, 700, 20, 560, 560, aralik(t, 65.2, 66.0), '#fff0b0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // lamba bebekli olsun; bir tane çalışma masası olsun buraya
  plan(68.14, 73.5, (u, t) => kamYol(t, [[67.6, 540, 1050, 1.0], [74.0, 560, 1060, 1.06]]), (ctx, t, u, k) => {
    odaK(ctx, t, k, { yeni: 1, cik: 1, lam: gc(t, 68.7, 69.2), mas: gc(t, 70.9, 71.4) }); const m = gc(t, 69.9, 70.2), v = gc(t, 72.6, 72.9); isikli(ctx, g => { cocG(g, KZZ, 560, 1830, 146, t, 0.9, p => { YK(p, t, t > 72.7 ? 'mutlu' : null, m > 0.5 ? [0.7, 0.3] : [0, -1], -0.3, 0.9); p.basEgim = 6 * m + 2 * Math.sin(t * 2); p.elB = ara([1.15, -0.3], [1.3, 1.1], m); p.elTipB = m > 0.5 ? 'acik' : 'isaret'; p.elA = [-0.5, 1.7]; }); kisiG(g, ABI, 210, 1810, 124, t, 0.3, p => { YA(p, t, v > 0.5 && t > 73.3 ? 'mutlu' : null, m > 0.5 ? [0.6, 0.3] : [0.3, -0.9], -0.3, 0.8); p.basEgim = 5 + 4 * v * Math.sin((t - 72.7) * 9); p.don = 0.15; p.elA = [-0.42, 1.5]; p.elB = [0.42, 1.5]; p.elTipA = p.elTipB = 'acik'; }); }, NURI); isikTane(ctx, t, 760, 900, 16, 560, 800, 0.8, '#fff0b0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // yazma masası olsun burada; yatağım da olsun mesela
  plan(73.5, 79.35, (u, t) => kamYol(t, [[72.9, 540, 1080, 1.0], [79.9, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    odaK(ctx, t, k, { yeni: 1, cik: 1, lam: 1, mas: 1, yaz: gc(t, 74.7, 75.2), yat: gc(t, 77.0, 77.5) }); const m = gc(t, 76.5, 76.8), v = gc(t, 78.5, 78.8); isikli(ctx, g => { kisiG(g, ABI, 628, 1790, 112, t, 0.3, p => { YA(p, t, v > 0.5 && t > 79.16 ? 'mutlu' : null, m > 0.5 ? [-0.6, 0.3] : [0.3, 0.4], -0.3, 0.8); p.basEgim = -4 + 4 * v * Math.sin((t - 78.6) * 9); p.elA = [-0.42, 1.5]; p.elB = v > 0.5 ? [0.9, 0.6] : [0.42, 1.5]; p.elTipA = 'acik'; p.elTipB = 'acik'; }); cocG(g, KZZ, 372, 1850, 144, t, 0.9, p => { YK(p, t, t > 78.3 ? 'mutlu' : null, m > 0.5 ? [-0.7, 0.3] : [0.7, 0.1], -0.3, 0.9); p.y -= 14 * Math.abs(Math.sin(t * 5)) * v; p.basEgim = m > 0.5 ? -6 : 6; p.elB = ara([1.25, 0.9], [0.5, 1.7], m); p.elA = ara([-0.5, 1.7], [-1.25, 1.0], m); p.elTipA = p.elTipB = 'acik'; }); }, NURI); isikTane(ctx, t, 540, 850, 22, 900, 700, 0.9, '#fff0b0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // bu oyuncaklar hep kırık
  plan(79.35, 84.3, (u, t) => kamYol(t, [[78.8, 540, 1080, 1.0], [84.9, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { kisiG(g, ABI, 270, 1690, 118, t, 0.3, p => { YA(p, t, null, [0.5, 0.8], -0.8, -0.1); p.don = 0.2; p.basEgim = 7; p.elB = [0.42, 1.5]; p.elA = [-0.35, 1.35]; p.elTipA = 'acik'; }); cocG(g, KZZ, 720, 1690, 156, t, 0.9, p => { YK(p, t, t > 83.2 ? 'yari' : null, t < 81.3 ? [-0.2, 0.8] : [-0.6, -0.1], -0.9, -0.3); p.basEgim = -4 + 2 * Math.sin(t * 1.5); p.elA = t < 81.3 ? [-0.9, 1.5] : [-0.35, 1.7]; p.elTipA = t < 81.3 ? 'isaret' : 'yumruk'; p.elB = [0.4, 1.7]; }); tasDuvar(g, 1500); kirikO(g, 540, 1500, 0.92, t); }, IGA); TZ(ctx, t, k, '#ffd8b0');
  }, { renk: 'altin', gec: SS }),
  // baban peki, her istediğini alıyor mu?
  plan(84.3, 88.9, (u, t) => kamYol(t, [[83.7, 540, 1080, 1.0], [89.5, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'aksam' }); kiyiE(ctx, k, 0); isikHale(ctx, 540, 1180, 500, 0.5, '#ffe4b0'); isikli(ctx, g => BANK(g, t, p => { YA(p, t, null, [0.6, 0.3], -0.7, 0.2); p.elB = [1.0, 1.3]; p.elTipB = 'acik'; }, p => { YK(p, t, t > 87.6 ? 'yari' : null, t > 87.6 ? [-0.1, 0.8] : [-0.5, 0], -0.8, -0.2); p.elA = [-0.35, 1.7]; p.elB = [0.35, 1.7]; p.elTipA = p.elTipB = 'yumruk'; }), IGA); TZ(ctx, t, k, '#ffd8b0');
  }, { renk: 'altin', gec: SS }),
  // görüşmüyoruz ki
  plan(88.9, 90.9, (u, t) => kamYol(t, [[88.3, 540, 1080, 1.0], [91.5, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    bulB(ctx, 'odG', g => golB(g, 3, K0, { v: 'aksam' }), 12, 540, 1000, 1.2); isikli(ctx, g => cocG(g, KZZ, 540, 1830, 208, t, 0.9, p => { YK(p, t, t > 90.3 ? 'kapali' : null, [-0.3, 0.5], -1, -0.5); p.basEgim = -4; p.elA = [-0.35, 1.6]; p.elB = [0.35, 1.6]; p.elTipA = p.elTipB = 'yumruk'; }), IGA); yasG(ctx, 540, 1008, 178, t, gc(t, 89.6, 90.2)); TZ(ctx, t, k, '#ffd8b0');
  }, { renk: 'altin', gec: SS }),
  // sarılma
  plan(90.9, 93.0, (u, t) => kamYol(t, [[90.3, 540, 1100, 1.0], [93.6, 540, 1080, 1.06]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'aksam' }); isinlar(ctx, 540, 1000, 1100, 0.7, t, '#ffe8b8'); isikHale(ctx, 540, 1250, 620, 0.9, '#ffe8b0'); isikli(ctx, g => sarilKo(g, ABI, KZZ, 540, 1740, 164, t, 0.4, { gz: 'kapali' }), IGA); kalpUcus(ctx, t, 540, 960, 9, 0.9, 340, 400); TZ(ctx, t, k, '#ffd8b0');
  }, { renk: 'altin', gec: SS }),
  // kapanış
  plan(93.0, 99.05, (u, t) => kamYol(t, [[92.4, 540, 1080, 1.0], [99.1, 540, 1075, 1.04]]), (ctx, t, u, k) => kapanisAile(ctx, t, k, [ABI, AN1, AN2, KZZ, OG1]), { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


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

const kollar = (ctx, K, p, t) => { const B = p.R * (K.cocuk || 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0)); kolCiz(ctx, K, B, -1, p.elA, p.elTipA || 'acik', t, p.elAciA, p.esyaA); kolCiz(ctx, K, B, 1, p.elB, p.elTipB || 'acik', t, p.elAciB, p.esyaB); ctx.restore(); };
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

const BASLIK = { satir: [['“Oğlum,', 92], ['ÇOK UZAK”', 136, 1]], y: 184, son: 2.3 };
const KAP = { t0: 56.25, y: 236, satir: [['Hayali olan kalpler', 92], ['burada cesaret bulur', 98, 1]], ren: ['#ff8a92', '#e04a66'], el: 'gen' };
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
const CCK = KARAKTER.cck, GEN = KARAKTER.gen, ADM = KARAKTER.adm, DAY = KARAKTER.day, ARK = KARAKTER.ark, KEM = KARAKTER.kem, CEL = KARAKTER.cel, UDI = KARAKTER.udi, KIZ = KARAKTER.kiz, OGL = KARAKTER.ogl;
const S_CCK = [[13.92, 15.1], [15.14, 16.18]], S_DAY = [[16.62, 17.66]], S_GEN = [[31.42, 33.54], [33.56, 34.5]], S_ARK = [[34.82, 35.66]], S_YOK = [[35.72, 36.0]], S_ALL = [[44.38, 45.14]], S_RUY = [[52.18, 53.34]];

const balIc = (c, rx, ry, ciz) => { c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.save(); c.clip(); ciz(c); c.restore(); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.strokeStyle = KONTUR; c.lineWidth = 6; c.stroke(); c.restore(); };
const ahzK = (g, K, R, x, y, t) => { ahzU(g, x, y, R / 150, Math.PI / 2 + 0.08); elCiz(g, K, R, [x + 0.16 * R, y + 0.05 * R], 1, 'yumruk', t, 0); };
const CEKIMLER = [
  // on bir yaşında, elinde bavuluyla koca şehirde
  plan(0, 2.1, (u, t) => kamYol(t, [[-0.3, 540, 1100, 1.0], [2.6, 540, 1080, 1.06]]), (ctx, t, u, k) => {
    sokakS(ctx, t, k, 'gun'); isikli(ctx, g => { yuruS(g, ARK, 110 + 10 * t, 1600, 84, t, 0); yurOn(g, KEM, 940 - 12 * t, 1610, 84, t, 1, 5, p => mut(p, t, 0.4, 0, 0)); valU(g, 790, 1830, 1.05); cocG(g, CCK, 540, 1830, 168, t, 0.3, p => { yuz(p, 'genis', [0.8 * Math.sin(t * 1.9), -0.8], 1, -0.5, -0.1); p.basEgim = 7 * Math.sin(t * 1.9); }); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.34, 14);
  }, { renk: 'gun' }),
  // oynayan çocukların yanında konuşamayan çocuk
  plan(2.1, 5.53, (u, t) => kamYol(t, [[1.7, 540, 1080, 1.0], [6.0, 560, 1070, 1.08]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); isikli(ctx, g => { const H = q => Math.abs(Math.sin(t * 4 + q)); cocG(g, KIZ, 760, 1560 - 30 * H(0), 92, t, 0, p => { mut(p, t, 0, 0.6, 0); p.elA = [-1.2, 0.4]; p.elB = [1.2, 0.4]; }); cocG(g, OGL, 970, 1570 - 30 * H(1.5), 92, t, 1, p => { mut(p, t, 1, -0.6, 0); p.elA = [-1.2, 0.4]; p.elB = [1.2, 0.4]; }); const b = (t * 0.9) % 1, B = b < 0.5 ? b * 2 : 2 - b * 2; g.beginPath(); g.arc(790 + 150 * B, 1330 - 150 * Math.sin(Math.PI * B), 36, 0, 7); boya(g, '#f0684a', KONTUR, 6); cocG(g, CCK, 330, 1850, 172, t, 0.3, p => { const s = gc(t, 3.9, 4.4); yuz(p, s > 0.5 ? gz(t, 'yari') : gz(t), [0.8, 0.2 + 0.4 * s], 0.7, -0.7, -0.45); p.don = 0.25; p.basEgim = 4 + 5 * s; p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; }); dugumU(g, 480, 690, 1.15, t, yumusak(aralik(t, 3.6, 4.3))); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.34, 14);
  }, { renk: 'gun', gec: SS }),
  // ilk yaz Mardin: dayısına koşar
  plan(5.53, 7.1, (u, t) => kamYol(t, [[5.1, 540, 1100, 1.0], [7.5, 540, 1060, 1.1]]), (ctx, t, u, k) => {
    mardinD(ctx, t, k, { v: 'gun' }); const h = aralik(t, 5.2, 7.5); isikli(ctx, g => { kisiG(g, DAY, 690, 1600, 104, t, 1.2, p => { mut(p, t, 0.2, -0.1, 0.4); p.elA = [-1.5, 1.0]; p.elB = [1.5, 1.0]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-40); p.elAciB = derece(40); }); const H = Math.abs(Math.sin(t * 6)); arkaKisi(g, CCK, { x: kar(270, 370, h), zemin: kar(1870, 1740, h) - 22 * H, R: kar(140, 124, h), faz: t * 6, har: 0.7, elA: [-1.3, -0.3], elB: [1.3, -0.3], basEgim: 0 }, t); }, NURI); kusSuru(ctx, t, 560, 420, 0.6, 0.8); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // damda, eski televizyonun karşısında
  plan(7.1, 10.86, (u, t) => kamYol(t, [[6.7, 540, 1090, 1.0], [11.3, 540, 1040, 1.12]]), (ctx, t, u, k) => {
    damM(ctx, t, k, { v: 'aksam' }); isikHale(ctx, 540, 1080, 520, 0.4, '#d0e8ff'); isikli(ctx, g => { tvM(g, 560, 1390, 0.98, t, 0); g.beginPath(); g.ellipse(540, 1650, 500, 90, 0, 0, 7); boya(g, '#c8504a', KONTUR, 7); g.beginPath(); g.ellipse(540, 1650, 440, 70, 0, 0, 7); g.strokeStyle = '#f4d488'; g.lineWidth = 8; g.stroke(); arkaOtur(g, DAY, 190, 1680, 112, t, { elA: [-0.95, 2.6], elB: [0.95, 2.6] }); arkaOtur(g, CCK, 880, 1670, 166, t, { elA: [-0.95, 2.6], elB: [0.95, 2.6] }); }, IGA); yakinToz(ctx, t, k, '#ffd8a8', 0.32, 12);
  }, { renk: 'altin', gec: SS }),
  // ekrandaki göl
  plan(10.86, 13.26, (u, t) => kamYol(t, [[10.4, 540, 1020, 1.0], [13.7, 500, 1000, 1.14]]), (ctx, t, u, k) => {
    bulB(ctx, 'dmB1', g => damM(g, 0, K0, { v: 'aksam' }), 8, 540, 1000, 1.16); isikHale(ctx, 480, 920, 700, 0.5, '#d8ecff'); isikli(ctx, g => { tvM(g, 610, 1420, 1.66, t, 0.55 * gc(t, 11.2, 12.4)); }, IGA); yakinToz(ctx, t, k, '#d8ecff', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // “dayı, çok güzel değil mi? insan keşke gitse”
  plan(13.26, 16.4, (u, t) => kamYol(t, [[12.8, 540, 1040, 1.0], [16.8, 540, 1020, 1.08]]), (ctx, t, u, k) => {
    bulB(ctx, 'dmB2', g => damM(g, 0, K0, { v: 'gece' }), 7, 540, 1000, 1.16); isikli(ctx, g => { bustG(g, DAY, 770, 800, 156, t, 1.3, p => { yuz(p, gz(t + 1), [-0.7, 0.5], 0.7, 0, 0.45); p.don = -0.25; p.basEgim = -4; }); cocG(g, CCK, 320, 1900, 204, t, 0.3, p => { yuz(p, gz(t), [t < 15.1 ? 0.7 : 0.1, t < 15.1 ? -0.4 : -0.7], 0.95, -0.3, 0.6); kon(p, t, S_CCK, 0.6); p.don = 0.2; p.basEgim = 5 + 2 * Math.sin(t * 2); if (t > 14.9) kalpEl(p, gc(t, 15.0, 15.4)); }); }, Object.assign({}, IGG)); isikHale(ctx, 520, 1900, 700, 0.35, '#cfe4ff'); yakinToz(ctx, t, k, '#d8e4ff', 0.34, 14);
  }, { renk: 'gece', gec: SS }),
  // “oğlum, çok uzak”
  plan(16.4, 18.38, (u, t) => kamYol(t, [[16.0, 540, 1080, 1.0], [18.8, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    damM(ctx, t, k, { v: 'gece' }); isikli(ctx, g => { kisiG(g, DAY, 620, 1800, 138, t, 1.2, p => { const s = gc(t, 16.6, 17.0); yuz(p, t > 17.8 ? gz(t, 'yari') : gz(t), [0.8, -0.2], 0.8, -0.3, 0.2); kon(p, t, S_DAY, 0.2); p.don = 0.3; p.basEgim = 4; p.elB = ara([0.95, 2.6], [1.85, 0.05], s); if (s > 0.4) p.elTipB = 'isaret'; }); cocG(g, CCK, 270, 1830, 160, t, 0.3, p => { yuz(p, t > 17.5 ? gz(t, 'yari') : gz(t), [0.7, -0.3 + 0.7 * gc(t, 17.4, 17.9)], 0.8, -0.7, -0.4 * gc(t, 17.3, 17.8)); p.don = 0.25; p.basEgim = 6 * gc(t, 17.4, 17.9); }); }, IGG); yakinToz(ctx, t, k, '#d8e4ff', 0.34, 14);
  }, { renk: 'gece', gec: SS }),
  // on beş yaşında fabrikada
  plan(18.38, 21.48, (u, t) => kamYol(t, [[18.0, 540, 1080, 1.0], [21.9, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    fabU(ctx, t, k); isikli(ctx, g => { kisiG(g, GEN, 330, 1800, 140, t, 0.3, p => { const s = Math.sin(t * 2.6); yuz(p, gz(t, t > 20.6 ? 'yari' : 'acik'), [0.5, 0.6], 0.7, -0.4, -0.1); p.don = 0.15; p.basEgim = 4 + 3 * s; p.elA = hedef(p, 1, 250, 1330 + 12 * s); p.elB = hedef(p, 1, 420, 1330 + 12 * s); }); const s = Math.sin(t * 2.6); bantU(g, t, 1560); for (let i = 0; i < 5; i++) { const x = -260 + ((i * 360 + t * 110) % 1800); if (x > 500) kutuU(g, x, 1562, 1.05); } kutuU(g, 335, 1410 + 12 * s, 1.15); elCiz(g, GEN, 140, [242, 1345 + 12 * s], -1, 'yumruk', t, 0); elCiz(g, GEN, 140, [428, 1345 + 12 * s], 1, 'yumruk', t, 0); const p = [330, 830]; if (t > 19.8) terH(g, 462, 830 + 90 * ((t * 0.8) % 1), 0.9, 1 - ((t * 0.8) % 1)); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.34, 14);
  }, { renk: 'gun', gec: SS }),
  // gece evde, yerel radyo
  plan(21.48, 24.55, (u, t) => kamYol(t, [[21.0, 540, 1080, 1.0], [25.0, 560, 1080, 1.08]]), (ctx, t, u, k) => {
    odaU(ctx, t, k); isikli(ctx, g => { koltG(g, GEN, 330, 1860, 142, t, 0.3, p => { yuz(p, gz(t, 'yari'), [0.7, 0.4], 0.7, -0.7, -0.3); p.don = 0.25; p.basEgim = 9; p.elB = hedef(p, 1, 410, 1170); p.elTipB = 'yumruk'; }); masaU(g, 600, 1830, 760, 400); radU(g, 680, 1424, 0.98, t, 1); }, IGG); isikHale(ctx, 700, 1310, 260, 0.45, '#ffdc90'); notaU(ctx, t, 5, 0.75, 1180, 420); yakinToz(ctx, t, k, '#ffe0b0', 0.3, 12);
  }, { renk: 'gece', gec: SS }),
  // canlı telefon bağlantısı; karşısındaki sandalye boş
  plan(24.55, 28.5, (u, t) => kamYol(t, [[24.1, 560, 1080, 1.04], [26.4, 540, 1080, 1.0], [28.9, 560, 1080, 1.07]]), (ctx, t, u, k) => {
    odaU(ctx, t, k); const s = gc(t, 27.4, 28.0); isikli(ctx, g => { sandU(g, 950, 1660, 1.5); koltG(g, GEN, 250, 1860, 142, t, 0.3, p => { yuz(p, gz(t), [0.8, t > 26.6 && t < 27.9 ? 0 : 0.4], 0.8, -0.3, 0.05); p.don = 0.25; p.basEgim = 5; if (s > 0) p.elB = ara([0.55, 2.2], hedef(p, 1, 470, 1300), s); }); masaU(g, 560, 1840, 780, 400); radU(g, 790, 1434, 0.72, t, 1); telU(g, 500, 1434, 0.92, t); if (s > 0) elCiz(g, GEN, 142, [kar(400, 480, s), kar(1420, 1296, s)], 1, 'yumruk', t, 0); }, IGG); isikHale(ctx, 790, 1340, 200, 0.45, '#ffdc90'); halkaU(ctx, 500, 1310, t, 0.8 * gc(t, 24.9, 25.3) * (1 - gc(t, 27.2, 27.6)), 90); isikHale(ctx, 890, 1240, 300, 0.3 * gc(t, 26.8, 27.4), '#cfd8ff'); yakinToz(ctx, t, k, '#ffe0b0', 0.3, 12);
  }, { renk: 'gece', gec: SS }),
  // “hayalin ne?”
  plan(28.5, 31.28, (u, t) => kamYol(t, [[28.0, 540, 1040, 1.0], [31.7, 540, 1010, 1.1]]), (ctx, t, u, k) => {
    bulB(ctx, 'odB1', g => odaU(g, 0, K0), 8, 540, 1000, 1.14); isikli(ctx, g => { bustG(g, GEN, 540, 900, 196, t, 0.3, p => { const s = gc(t, 29.0, 29.4); yuz(p, t > 30.2 ? gz(t) : 'genis', [t > 29.8 ? 0.6 * Math.sin(t * 1.6) : 0.3, t > 29.8 ? -0.7 : 0], 0.95, -0.4 * s, 0.1 + 0.25 * gc(t, 30.4, 31)); p.basEgim = 4 + 2 * Math.sin(t * 1.4); p.elB = hedef(p, 1, 800, 940); p.elTipB = 'yumruk'; }); ahzK(g, GEN, 196, 776, 905, t); }, IGG); halkaU(ctx, 792, 760, t, 0.9 * gc(t, 28.7, 29) * (1 - gc(t, 29.7, 30.2)), 50, '#ffe28a', -0.5); isikTane(ctx, t, 540, 760, 14, 560, 420, 0.8 * gc(t, 29.6, 30.4), '#ffe8b0'); yakinToz(ctx, t, k, '#ffe0b0', 0.34, 14);
  }, { renk: 'gece', gec: SS }),
  // hayali: orkestra, bin kişi, kendi şiirleri
  plan(31.28, 34.76, (u, t) => kamYol(t, [[30.8, 540, 1080, 1.0], [35.2, 540, 1030, 1.07]]), (ctx, t, u, k) => {
    bulB(ctx, 'odB1', g => odaU(g, 0, K0), 8, 540, 1000, 1.14); notaU(ctx, t, 6, 0.7 * gc(t, 31.9, 32.4), 1000, 560); isikli(ctx, g => { bustG(g, GEN, 540, 1240, 148, t, 0.3, p => { yuz(p, gz(t), [0, -0.8], 0.95, -0.2, 0.7); kon(p, t, S_GEN, 0.7); p.basEgim = 3 + 3 * Math.sin(t * 1.8); p.elB = hedef(p, 1, 736, 1270); p.elTipB = 'yumruk'; kalpEl(p, gc(t, 33.4, 33.9)); }); ahzK(g, GEN, 148, 718, 1244, t); dusBalon(g, 540, 560, 420, 300, 540, 1000, yumusak(aralik(t, 31.3, 31.9)), c => balIc(c, 386, 262, q => hayalU(q, t))); }, IGG); yakinToz(ctx, t, k, '#ffe0b0', 0.36, 14);
  }, { renk: 'gece', gec: SS }),
  // “o zaman yazıyor muydun?” – “yok”
  plan(34.76, 36.55, (u, t) => kamYol(t, [[34.3, 540, 1060, 1.0], [37.0, 540, 1050, 1.06]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); isikli(ctx, g => { bankS(g, 540, 1740, 820); koltG(g, ARK, 300, 1780, 138, t, 0.3, p => { yuz(p, gz(t), [0.8, 0], 0.9, -0.3, 0.4); kon(p, t, S_ARK, 0.4); p.don = 0.3; p.basEgim = 5; p.elB = [0.5, 1.5]; p.elTipB = 'acik'; p.elAciB = derece(-50); }); koltG(g, ADM, 760, 1780, 138, t, 1.3, p => { yuz(p, t > 35.9 ? 'mutlu' : gz(t), [-0.7, 0], 0.8, -0.2, 0.6); kon(p, t, S_YOK, 0.6); p.don = -0.25; p.basEgim = -3 + (t > 35.7 ? 6 * Math.sin((t - 35.7) * 9) * (1 - gc(t, 36.2, 36.5)) : 0); }); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.34, 14);
  }, { renk: 'gun', gec: SS }),
  // bomboş defter
  plan(36.55, 40.26, (u, t) => kamYol(t, [[36.1, 540, 1080, 1.0], [40.7, 540, 1070, 1.08]]), (ctx, t, u, k) => {
    odaU(ctx, t, k); isikli(ctx, g => { koltG(g, GEN, 540, 1830, 150, t, 0.3, p => { const s = yumusak(aralik(t, 39.2, 39.6)); yuz(p, s > 0.5 ? gz(t) : gz(t, 'yari'), [0.2 * Math.sin(t), s > 0.5 ? 0 : 0.8], 0.8, -0.5, s > 0.5 ? 0.3 : -0.1); p.basEgim = (s > 0.5 ? -6 : 5) + 2 * Math.sin(t * 1.3); p.elA = ara([-0.55, 2.0], [-1.45, 1.15], s); p.elB = ara([0.55, 2.0], [1.45, 1.15], s); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-50 * s); p.elAciB = derece(50 * s); p.omuz = s; }); masaU(g, 540, 1860, 860, 400); defterU(g, 540, 1410, 1.1, 0.02); g.save(); g.translate(790, 1428); g.rotate(-0.5); g.lineCap = 'round'; for (const [w, c] of [[24, KONTUR], [14, '#ffcf50']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-60, 0); g.lineTo(50, 0); g.stroke(); } g.restore(); radU(g, 230, 1440, 0.56, t, 0); }, IGG); yakinToz(ctx, t, k, '#ffe0b0', 0.3, 12);
  }, { renk: 'gece', gec: SS }),
  // yıllar geçer: aynı yolda çocuk, genç, yetişkin
  plan(40.26, 42.08, (u, t) => kamYol(t, [[39.8, 540, 1080, 1.0], [42.5, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: t < 41.2 ? 'gun' : 'gun', agac: 0 }); isikli(ctx, g => { [[CCK, 250, 126, 40.3, 1], [GEN, 530, 120, 40.75, 0], [ADM, 830, 126, 41.2, 0]].forEach(([K, x, R, a, c], i) => { const q = yumusak(aralik(t, a, a + 0.4)); if (q <= 0) return; g.save(); g.globalAlpha *= q; yurOn(g, K, x, 1790, R * (c ? 1.06 : 1), t, i, 5, p => { mut(p, t, i * 0.6, i < 2 ? 0.5 : -0.2, 0, 0.7); }); g.restore(); }); }, NURI); guzYel(ctx, t, 14, 0.9, ['#ffb0c0', '#a8d070', '#f0a850', '#ffffff']); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // arkasında orkestra, şiir okur
  plan(42.08, 43.55, (u, t) => kamYol(t, [[41.7, 540, 1080, 1.0], [44.0, 540, 1050, 1.07]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); isinlar(ctx, 540, 500, 1400, 0.3, t, '#ffe8c0'); notaU(ctx, t, 7, 0.8, 1150, 620); isikli(ctx, g => { orkU(g, t, KEM, CEL, UDI, 1650, 82, [575, 775, 975]); mikU(g, 478, 1870, 560); kisiG(g, ADM, 290, 1880, 138, t, 0.3, p => { yuz(p, gz(t), [0.1, 0.3], 0.8, -0.3, 0.5); kon(p, t, [[43.04, 43.52]], 0.5); p.basEgim = 3 * Math.sin(t * 2); p.elA = hedef(p, 1, 150, 1330); p.elB = [0.95, 2.6]; }); g.save(); g.translate(180, 1290); g.rotate(-0.12); kut(g, -76, -100, 152, 190, 8, '#fffdf4', 6, KONTUR); g.strokeStyle = '#9aa0c0'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-54, -70 + i * 26); g.lineTo(i % 2 ? 30 : 52, -70 + i * 26); g.stroke(); } g.restore(); elCiz(g, ADM, 138, [142, 1376], -1, 'yumruk', t, 0); }, IGA); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // “Allah'ım, ya Rabb'im!”
  plan(43.55, 45.2, (u, t) => kamYol(t, [[43.1, 540, 1030, 1.0], [45.7, 540, 1000, 1.1]]), (ctx, t, u, k) => {
    bulB(ctx, 'tpB1', g => tepeDs(g, 0, K0, { v: 'safak', agac: 0 }), 8, 540, 1000, 1.16); isinlar(ctx, 540, 300, 1500, 0.4, t, '#fff0c0'); isikli(ctx, g => { bustG(g, ADM, 540, 860, 200, t, 0.3, p => { yuz(p, 'genis', [0.15 * Math.sin(t * 3), -0.1], 0.98, -0.6, 0.4); kon(p, t, S_ALL, 0.5); p.basEgim = 2; kalpEl(p, gc(t, 44.2, 44.6)); if (t > 44.5) gozYasi(g, ADM, p, 1, aralik(t, 44.6, 45.8)); }); }, NURI); isikTane(ctx, t, 540, 1300, 16, 900, 520, 0.9, '#ffe8b0'); yakinToz(ctx, t, k, '#ffe8c0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // televizyondaki manzara, şimdi karşısında
  plan(45.2, 47.86, (u, t) => kamYol(t, [[44.8, 540, 1000, 1.0], [48.3, 540, 1020, 1.06]]), (ctx, t, u, k) => {
    golU(ctx, t, k); isikli(ctx, g => { ark6(g, ADM, 760, 1830, 150, t, 0.3, { elA: [-1.0, 2.7], elB: [1.0, 2.7] }); }, NURI); const q = yumusak(aralik(t, 46.55, 47.25)); if (q < 1) { ctx.save(); ctx.globalAlpha *= 1 - q; ctx.fillStyle = 'rgba(60,40,90,0.34)'; ctx.fillRect(-400, -300, 1900, 2600); const s = 1.5 + 0.9 * q; isikHale(ctx, 540, 900, 700, 0.5, '#d8ecff'); tvM(ctx, 540 + 66 * s, 856 + 278 * s, s, t, 0.2 + 0.8 * q); ctx.restore(); } kusSuru(ctx, t, 470, 640, 0.8 * q, 0.9); yakinToz(ctx, t, k, '#fff0d0', 0.38, 16);
  }, { renk: 'gun', gec: SS }),
  // tam orada, arkasında orkestra
  plan(47.86, 50.34, (u, t) => kamYol(t, [[47.4, 540, 1060, 1.1], [50.8, 540, 1080, 1.0]]), (ctx, t, u, k) => {
    golU(ctx, t, k, { kiyi: 2 }); notaU(ctx, t, 9, 0.9, 1200, 760); isikli(ctx, g => { orkU(g, t, KEM, CEL, UDI, 1650, 82, [105, 305, 505]); mikU(g, 590, 1860, 560); kisiG(g, ADM, 790, 1870, 138, t, 0.3, p => { mut(p, t, 0, 0, -0.2); const s = gc(t, 48.1, 48.6); p.elA = ara([-0.95, 2.6], [-1.75, 0.9], s); p.elB = ara([0.95, 2.6], [1.75, 0.9], s); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-44 * s); p.elAciB = derece(44 * s); p.basEgim = 3 * Math.sin(t * 2); }); }, NURI); kusSuru(ctx, t, 420, 640, 0.8, 0.9); yakinToz(ctx, t, k, '#fff0d0', 0.38, 16);
  }, { renk: 'gun', gec: SS }),
  // uzak olan yer: haritada taş şehirden göle
  plan(50.34, 52.06, (u, t) => kamYol(t, [[49.9, 540, 1040, 1.0], [52.5, 560, 1030, 1.08]]), (ctx, t, u, k) => { haritaU(ctx, t, k, yumusak(aralik(t, 50.3, 51.9))); yakinToz(ctx, t, k, '#fff0d0', 0.34, 14); }, { renk: 'gun', gec: SS }),
  // dayısının sözünü hatırlar
  plan(52.06, 53.4, (u, t) => kamYol(t, [[51.6, 540, 1060, 1.0], [53.8, 540, 1040, 1.06]]), (ctx, t, u, k) => {
    golU(ctx, t, k); isikli(ctx, g => { kisiG(g, ADM, 360, 1860, 146, t, 0.3, p => { yuz(p, gz(t), [0.6, -0.8], 0.8, -0.3, 0.6); p.don = 0.15; p.basEgim = 5; kalpEl(p, gc(t, 52.2, 52.6)); }); dusBalon(g, 720, 520, 290, 260, 440, 860, yumusak(aralik(t, 51.9, 52.4)), b => balIc(b, 262, 232, c => { c.fillStyle = gradD(c, -260, 260, [[0, '#2c3a78'], [1, '#6a5a9c']]); c.fillRect(-320, -290, 640, 580); const r = rastgele(4); for (let i = 0; i < 24; i++) { c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(-280 + 560 * r(), -250 + 300 * r(), 2 + 3 * r(), 0, 7); c.fill(); } bustG(c, DAY, 0, 0, 118, t, 1.2, p => { yuz(p, gz(t), [-0.3, 0.2], 0.8, -0.2, 0.3); kon(p, t, S_RUY, 0.3); p.basEgim = -4; }); })); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // çocukluğuyla el ele: uzak değil
  plan(53.4, 55.75, (u, t) => kamYol(t, [[53.0, 540, 1080, 1.0], [56.3, 540, 1050, 1.09]]), (ctx, t, u, k) => {
    golU(ctx, t, k); isinlar(ctx, 800, 420, 1500, 0.3, t, '#fff4d0'); isikli(ctx, g => { const X = 590, Y = 1510; kisiG(g, ADM, 400, 1850, 146, t, 0.3, p => { yuz(p, t > 54.6 ? 'mutlu' : gz(t), [0.7, 0.6], 0.8, -0.2, 0.9); p.don = 0.2; p.basEgim = 7; p.elB = hedef(p, 1, X, Y - 60); }); cocG(g, CCK, 760, 1870, 168, t, 1.1, p => { yuz(p, t > 54.9 ? 'mutlu' : gz(t), [-0.6, -0.8], 0.95, -0.2, 0.9); p.don = -0.2; p.basEgim = -7; p.elA = hedef(p, CCK.cocuk || 1, X, Y - 60); }); elCiz(g, ADM, 146, [X, Y - 60], 1, 'yumruk', t, 0); }, NURI); isikTane(ctx, t, 590, 1450, 18, 1000, 360, 0.9 * gc(t, 54.5, 55), '#ffe8b0'); kusSuru(ctx, t, 420, 640, 0.8, 0.9); yakinToz(ctx, t, k, '#fff0d0', 0.4, 16);
  }, { renk: 'gun', gec: SS }),
  // kapanış
  plan(55.75, 61.85, (u, t) => kamYol(t, [[55.3, 540, 1080, 1.0], [61.9, 540, 1075, 1.04]]), (ctx, t, u, k) => kapanisAile(ctx, t, k, [DAY, GEN, KEM, CCK, KIZ]), { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


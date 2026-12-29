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

function bulanikFigur(ctx, ciz, px, karart = 0.3) {       // ön / arka planda alan derinliği
  if (!OF2) { OF2 = document.createElement('canvas'); OF2.width = W / 2; OF2.height = H / 2; OF2C = OF2.getContext('2d'); } const m = ctx.getTransform();
  OF2C.setTransform(1, 0, 0, 1, 0, 0); OF2C.globalCompositeOperation = 'source-over'; OF2C.clearRect(0, 0, W / 2, H / 2); OF2C.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2); ciz(OF2C); OF2C.setTransform(1, 0, 0, 1, 0, 0); OF2C.globalCompositeOperation = 'source-atop'; OF2C.fillStyle = `rgba(66,42,26,${karart})`; OF2C.fillRect(0, 0, W / 2, H / 2);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${px}px)`; ctx.drawImage(OF2, 0, 0, W, H); ctx.restore();
}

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
// helal sofra: uzun yer sofrası, aile ve komşular
function sofra(ctx, t) {
  konak(ctx, t, { havuz: 0 }); ctx.fillStyle = 'rgba(70,36,50,0.16)'; ctx.fillRect(-320, -200, 1720, 2350); const arka = [[S2, 180, 0.4], [GLD, 420, 0.1], [GD, 660, -0.1], [KA, 890, -0.4]], yan = [[S4, 40, 1440, 1], [S3, 1040, 1440, -1]];
  isikli(ctx, g => { arka.forEach(([K, x, d], i) => { const p = cokmus(x, 1330, 66, t, i * 1.3); golge(g, x, 1334, 130, 0.35); p.don = d; const m = Math.sin(t * 2.4 + i * 1.7) > 0.2; yuz(p, m ? 'mutlu' : 'acik', [d * 1.4, 0.3], 0.5, 0, 0.85); const w = Math.max(0, Math.sin(t * 2.6 + i * 2)); el(p, [-0.6, 2.5], [0.62, 2.5 - 0.9 * w], 30, -40); nefes(p, t); insanCiz(g, K, p, t); }); for (const [K, x, z, y] of yan) yanKisi(g, K, { x, zemin: z, R: 62, yon: y, diz: true, elOn: [1.4, 1.7 - 0.2 * Math.sin(t * 2.6 + x)], elArka: [1.2, 1.9], mutlu: Math.sin(t * 2 + x) > 0, gul: false }, t); }, { sol: false, a: 0.2, b: 0.12, isik: '#ffcf86' });
  // sofra örtüsü ve yemekler
  ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(74,46,28,0.75)'; ctx.lineWidth = 5; ctx.fillStyle = '#f6ecd2'; ctx.beginPath(); ctx.moveTo(150, 1312); ctx.lineTo(930, 1312); ctx.quadraticCurveTo(1010, 1410, 1050, 1512); ctx.quadraticCurveTo(540, 1560, 30, 1512); ctx.quadraticCurveTo(70, 1410, 150, 1312); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#1f8a5e'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(172, 1330); ctx.lineTo(908, 1330); ctx.quadraticCurveTo(978, 1412, 1010, 1494); ctx.quadraticCurveTo(540, 1534, 70, 1494); ctx.quadraticCurveTo(102, 1412, 172, 1330); ctx.stroke(); ctx.strokeStyle = '#d6a54a'; ctx.lineWidth = 3; ctx.stroke();
  const kap = (x, y, r, c, ic) => { ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x - r * 0.8, y + r * 0.62, x, y + r * 0.64); ctx.quadraticCurveTo(x + r * 0.8, y + r * 0.62, x + r, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, 7); ctx.fill(); ctx.stroke(); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * 0.62 * Math.sqrt(i / 9); ctx.fillStyle = ic[i % ic.length]; ctx.beginPath(); ctx.arc(x + Math.cos(a) * q, y - r * 0.08 + Math.sin(a) * q * 0.3, r * 0.2, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); } };
  ekmekCiz(ctx, 330, 1372, 62, 0.05); ekmekCiz(ctx, 760, 1376, 62, -0.05); ekmekCiz(ctx, 540, 1470, 78, 0); kap(545, 1360, 70, '#c98350', ['#e0c07a', '#c9973f']); kap(220, 1440, 58, '#5f8a88', ['#6b3f28', '#8a5a34']); kap(860, 1440, 58, '#b0683e', ['#a8344a', '#c9546a']); kap(360, 1452, 44, '#d8b070', ['#8a9450', '#6f7a3e']); kap(720, 1456, 44, '#d8b070', ['#f0d28a', '#e8c25a']); for (let i = 0; i < 3; i++) { const v = (t * 0.4 + i / 3) % 1; ctx.strokeStyle = `rgba(255,250,236,${0.5 * Math.sin(v * Math.PI)})`; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(530 + i * 16, 1330 - v * 90); ctx.quadraticCurveTo(516 + i * 16, 1310 - v * 90, 534 + i * 16, 1290 - v * 90); ctx.stroke(); } ctx.restore();
  bulanikFigur(ctx, g => { arkaKisi(g, KK, { x: 330, zemin: 1880, R: 96, har: 0, basEgim: 6 * Math.sin(t * 1.6) }, t); arkaKisi(g, S1, { x: 830, zemin: 1960, R: 96, har: 0, basEgim: 3 }, t); }, 4, 0.2);
}

// ortak çizim yardımcıları (yedi video): bulanık arka planlar, duruşlar, sayaç
const K0 = { hx: 540, hy: 960, sx: 540, sy: 960, z: 1 };
const bulB = (ctx, ad, ciz, px, hx, hy, z) => bulanik(ctx, 'ba' + ad + px + '_' + hx + '_' + hy + '_' + z, ciz, px, hx, hy, z);
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.3); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

const BASLIK = { satir: [['Çok salavat getirmenin', 82], ['FAYDALARI', 142, 1]], y: 186, son: 3.4 };
const KAP = { t0: 70.65, y: 236, satir: [['Dili salavatla güzelleşen', 76], ['aramıza hoş geldi', 108, 1]], ren: ['#ff8a92', '#e04a66'], el: 'ded' };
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
const DED = KARAKTER.ded, NIN = KARAKTER.nin, BEY = KARAKTER.bey, GLN = KARAKTER.gln, OGA = KARAKTER.oga, KZA = KARAKTER.kza, K1 = KARAKTER.k1, K2 = KARAKTER.k2;
const S_DED = [[63.52, 64.9], [64.95, 65.8], [65.85, 66.5]];
const rozG = (ctx, t, a, b, n, y = 300) => { const q = gc(t, a, a + 0.35) * (1 - gc(t, b - 0.3, b)); if (q <= 0.01) return; ctx.save(); ctx.globalAlpha *= q; sayacRozet(ctx, 540, y, 1.35 * (0.8 + 0.2 * q), n); ctx.restore(); };
const gogsE = p => { p.elA = [0.1, 1.55]; p.elTipA = 'acik'; p.elAciA = derece(58); };

const CEKIMLER = [
  // çok salavat getirmenin faydalarını biliyor musun
  plan(0, 3.75, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [4.4, 540, 1050, 1.06]]), (ctx, t, u, k) => {
    medineE(ctx, t, k, { v: 'safak', ses: 0.2 }); isikli(ctx, g => { kisiG(g, DED, 330, 1810, 122, t, 0.3, p => { mut(p, t, 0.6, 0.4, 0.2); p.basEgim = 4; p.elA = [0.1, 1.55]; p.elTipA = 'acik'; p.elAciA = derece(58); }); cocG(g, KZA, 585, 1850, 134, t, 0.6, p => mut(p, t, 0.3, -0.5, -0.5)); cocG(g, OGA, 805, 1850, 136, t, 1.6, p => mut(p, t, 1.4, -0.6, -0.5)); }, NURI); kalpUcus(ctx, t, 540, 900, 4, 0.8, 360, 300); isikTane(ctx, t, 540, 1600, 16, 900, 440, 0.8, '#fff0b8'); yakinToz(ctx, t, k, '#fff0d0', 0.38, 16);
  }, { renk: 'altin' }),
  // Allah buyuruyor: göğün nuru
  plan(3.75, 6.5, (u, t) => kamYol(t, [[3.3, 540, 1100, 1.05], [7.1, 540, 1060, 1.0]]), (ctx, t, u, k) => {
    gokH(ctx, t, k, 1, 0.4 + 0.5 * gc(t, 4.4, 6)); zeminS(ctx); isinlar(ctx, 540, 300, 1700, 0.6 * gc(t, 4.2, 5.6), t, '#fff6d8'); isikli(ctx, g => { ark6(g, DED, 420, 1800, 98, t, 0, {}); ark6(g, KZA, 640, 1815, 100, t, 1, {}); }, IGG); isikTane(ctx, t, 540, 1650, 22, 1200, 460, 0.8, '#fff4d0'); yakinToz(ctx, t, k, '#e8ecff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // Allah ve melekleri salât ederler: Medine'nin üstüne inen nurlar
  plan(6.5, 9.8, (u, t) => kamYol(t, [[6.0, 540, 1060, 1.0], [10.4, 540, 1040, 1.09]]), (ctx, t, u, k) => {
    medineE(ctx, t, k, { v: 'gece', ses: 0.3 }); for (let i = 0; i < 16; i++) { const v = (t * 0.12 + i * 0.0625) % 1, x = 540 + (430 * Math.sin(i * 2.4)) * (1 - 0.45 * v), y = -40 + 1050 * v; topS(ctx, x + 14 * Math.sin(t * 1.3 + i), y, 13 + 7 * (i % 3), Math.sin(Math.PI * v) * gc(t, 6.2, 7)); } isikTane(ctx, t, 540, 1300, 24, 1200, 440, 0.9, '#fff0c0'); yakinToz(ctx, t, k, '#e8ecff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // ey iman edenler
  plan(9.8, 15.7, (u, t) => kamYol(t, [[9.3, 540, 1080, 1.03], [16.3, 540, 1060, 1.0]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', agac: 0 }); isinlar(ctx, 540, 700, 1500, 0.5, t, '#fff0c8'); const h = gc(t, 12.0, 12.8); isikli(ctx, g => { [[NIN, 190, 1660, 94], [BEY, 420, 1650, 96], [GLN, 660, 1650, 94], [K2, 890, 1660, 96]].forEach(([K, x, z, R], i) => { const q = gc(t, 9.7 + i * 0.22, 10.2 + i * 0.22); if (q <= 0.01) return; g.save(); g.globalAlpha *= q; kisiG(g, K, x, z, R, t, i * 0.7, p => { yuz(p, h > 0.6 ? ((t + i * 0.7) % 4 < 2.2 ? 'kapali' : 'mutlu') : gz(t + i), [0, -0.4], 0.6, 0, 0.6 + 0.3 * h); p.basEgim = 5 * h; if (h > 0.3) gogsE(p); }); g.restore(); }); kisiG(g, DED, 320, 1840, 116, t, 0.3, p => { yuz(p, h > 0.6 ? 'kapali' : gz(t), [0, -0.3], 0.6, 0, 0.8); p.basEgim = 6 * h; if (h > 0.3) gogsE(p); }); cocG(g, OGA, 580, 1880, 124, t, 0.6, p => { mut(p, t, 0.5); if (h > 0.3) gogsE(p); }); cocG(g, KZA, 800, 1880, 122, t, 1.6, p => { mut(p, t, 1.8); if (h > 0.3) gogsE(p); }); }, NURI); kalpUcus(ctx, t, 540, 800, 6, h, 420, 420); isikTane(ctx, t, 540, 1600, 22, 1000, 460, 0.8, '#fff0b8'); yakinToz(ctx, t, k, '#fff0d0', 0.38, 16);
  }, { renk: 'altin', gec: SS }),
  // işte faydalarından bazıları
  plan(15.7, 17.88, (u, t) => kamYol(t, [[15.2, 540, 1040, 1.0], [18.4, 540, 1050, 1.07]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'gun'); isikHale(ctx, 540, 1180, 480, 0.6, '#ffe8b0'); isikli(ctx, g => { bustG(g, DED, 540, 760, 172, t, 0.3, p => { mut(p, t, 0.6, 0, 0.7); p.basEgim = 5; }); kitapAcik(g, 540, 1250, 1.9, t); elCiz(g, DED, 178, [318, 1262], -1, 'yumruk', t, 0); elCiz(g, DED, 178, [762, 1262], 1, 'yumruk', t, 0); }, NURI); isikTane(ctx, t, 540, 1200, 18, 700, 260, 0.9, '#fff0b8'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 1 günahların affı: kuru yapraklar dökülür
  plan(17.88, 20.26, (u, t) => kamYol(t, [[17.4, 540, 1080, 1.0], [20.9, 540, 1070, 1.06]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'gun' }); isikSutun(ctx, 500, 1750, 1650, 0.45 * gc(t, 18.8, 19.8), t); isikli(ctx, g => kisiG(g, BEY, 500, 1810, 130, t, 0.3, p => { const q = gc(t, 19.0, 19.6); yuz(p, q > 0.5 ? 'mutlu' : 'kapali', [0, 0], 0.5, 0, 0.4 + 0.6 * q); p.basEgim = 5 * (1 - q); gogsE(p); }), NURI); for (let i = 0; i < 13; i++) { const v = aralik(t, 17.7 + (i % 5) * 0.16, 19.5 + (i % 5) * 0.2), a0 = i * 2.4, x = 500 + 170 * Math.sin(a0) + 260 * v * Math.sign(Math.sin(a0)) + 24 * Math.sin(t * 4 + i), y = 960 + 40 * i % 420 + 620 * v * v; ctx.save(); ctx.globalAlpha *= 1 - gc(v, 0.75, 1); kuruYaprakS(ctx, x, y, 0.95, i + 3 * v, v); ctx.restore(); } rozG(ctx, t, 17.95, 20.4, 1); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 2 kıyamet günü yakın olursun: nura doğru yürüyenler
  plan(20.26, 23.1, (u, t) => kamYol(t, [[19.8, 540, 1100, 1.0], [23.7, 540, 1050, 1.1]]), (ctx, t, u, k) => {
    gokH(ctx, t, k, 1, 0.45); zeminS(ctx); isinlar(ctx, 540, 1130, 1500, 0.8, t, '#fff6d8'); isikHale(ctx, 540, 1130, 420, 1, '#fff4c8'); isikHale(ctx, 540, 1130, 200, 1, '#ffffff'); const q = aralik(t, 19.8, 23.7); isikli(ctx, g => { [[NIN, 130, 1760, 78], [K1, 950, 1760, 80], [GLN, 285, 1790, 86], [K2, 800, 1790, 88]].forEach(([K, x, z, R], i) => yuruS(g, K, x, z - 20 * q, R, t, i, {})); yuruS(g, BEY, 540, kar(1850, 1730, q), kar(112, 92, q), t, 0, {}); }, IGG); isikTane(ctx, t, 540, 1600, 26, 1100, 460, 0.9, '#fff4d0'); rozG(ctx, t, 20.35, 23.2, 2); yakinToz(ctx, t, k, '#e8ecff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // 3 onun yanında değerin artar: istiridyedeki inci
  plan(23.1, 25.06, (u, t) => kamYol(t, [[22.6, 540, 1090, 1.0], [25.6, 540, 1090, 1.08]]), (ctx, t, u, k) => {
    kumsalZ(ctx, t, k); isinlar(ctx, 540, 1760, 1100, 0.6 * gc(t, 23.7, 24.6), t, '#fff0c0'); isikli(ctx, g => { kisiG(g, GLN, 290, 1640, 116, t, 1, p => { mut(p, t, 1, 0.6, 0.8); p.don = 0.25; p.basEgim = 6; gogsE(p); }); cocG(g, KZA, 790, 1680, 138, t, 1.6, p => { mut(p, t, 1.8, -0.7, 0.7); p.basEgim = -6; }); istiridyeZ(g, 540, 1890, 1.05, aralik(t, 23.2, 24.3), t); }, NURI); isikHale(ctx, 540, 1760, 300, 0.7 * gc(t, 23.8, 24.7), '#fff4d0'); isikTane(ctx, t, 540, 1650, 22, 900, 300, gc(t, 23.8, 24.6), '#fff4d0'); rozG(ctx, t, 23.2, 25.2, 3); yakinToz(ctx, t, k, '#dfe6ff', 0.38, 14);
  }, { renk: 'gece', gec: SS }),
  // 4 Allah senden razı olur
  plan(25.06, 26.74, (u, t) => kamYol(t, [[24.6, 540, 1080, 1.0], [27.3, 540, 1050, 1.06]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'safak' }); kiyiE(ctx, k, 1); isikSutun(ctx, 540, 1750, 1700, 0.6, t); isikli(ctx, g => { seccade(g, 540, 1610, 1820, 240, 320); duaI(g, NIN, 540, 1760, 130, t, 0.3, { otur: 1, gul: 0.9, goz: t % 3 < 1.4 ? 'kapali' : 'mutlu' }); }, NURI); isikTane(ctx, t, 540, 1600, 20, 900, 320, 0.9, '#fff0b8'); rozG(ctx, t, 25.15, 26.85, 4); yakinToz(ctx, t, k, '#fff0d0', 0.38, 14);
  }, { renk: 'altin', gec: SS }),
  // 5 en hızlı yol: bisikletle ışığa
  plan(26.74, 30.15, (u, t) => kamYol(t, [[26.3, 540, 1090, 1.0], [30.7, 560, 1050, 1.08]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', agac: 0 }); const q = aralik(t, 26.3, 30.7), X = kar(300, 700, q), H = 26 * Math.abs(Math.sin(t * 7)); isikHale(ctx, 1000, 900, 560, 0.8, '#fff0c0'); isinlar(ctx, 1000, 900, 1300, 0.6, t, '#fff6d8'); for (let i = 0; i < 7; i++) { const y = 1180 + i * 80; ctx.save(); ctx.globalAlpha *= 0.75; ctx.lineCap = 'round'; ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = 9; const L = 120 + 60 * Math.sin(t * 6 + i * 2); ctx.beginPath(); ctx.moveTo(X - 330 - L, y); ctx.lineTo(X - 300, y); ctx.stroke(); ctx.restore(); } isikli(ctx, g => atli(g, BEY, X, 1760 - H, 1.3, 68, 1, t, { har: 1, renk: '#f4ece0', koyu: '#d4c6b8', yel: '#b89a84', ortu: '#5a8ab0' }), NURI); isikTane(ctx, t, X - 200, 1650, 22, 700, 420, 0.9, '#fff0b8'); rozG(ctx, t, 26.85, 30.25, 5); yakinToz(ctx, t, k, '#fff0d0', 0.38, 14);
  }, { renk: 'altin', gec: SS }),
  // 6 dünya ve ahiret kederlerine çare
  plan(30.15, 33.07, (u, t) => kamYol(t, [[29.7, 540, 1080, 1.0], [33.6, 540, 1070, 1.06]]), (ctx, t, u, k) => {
    const q = yumusak(aralik(t, 31.3, 32.3)); parkYolu(ctx, t, 0, 9); ctx.save(); ctx.globalAlpha *= 0.55 * (1 - q); ctx.fillStyle = '#4a5478'; ctx.fillRect(-200, -200, 1500, 2400); ctx.restore(); yagmurZ(ctx, t, 0.8 * (1 - q)); isinlar(ctx, 540, 500, 1500, 0.6 * q, t, '#fff0c0'); isikli(ctx, g => { bankS(g, 540, 1650, 720); koltG(g, K1, 540, 1700, 130, t, 0.3, p => { yuz(p, q > 0.6 ? 'mutlu' : gz(t, 'yari'), [0, 0.6 * (1 - q)], 0.6, -0.9 * (1 - q), kar(-0.8, 1, q)); p.basEgim = 9 * (1 - q); if (q > 0.3) gogsE(p); }); }, NURI); isikTane(ctx, t, 540, 1500, 20, 900, 300, q, '#fff0b8'); rozG(ctx, t, 30.25, 33.2, 6); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 7 işlerde bereket
  plan(33.07, 35.13, (u, t) => kamYol(t, [[32.6, 540, 1080, 1.0], [35.7, 540, 1070, 1.06]]), (ctx, t, u, k) => {
    dukkanS(ctx, t, k, { v: 'aksam', ins: 1 }); isikli(ctx, g => { kisiG(g, DED, 540, 1740, 126, t, 0.3, p => { mut(p, t, 0.6, 0, 0.3); p.elA = [-1.3, 1.7]; p.elB = [1.3, 1.7]; p.elTipA = p.elTipB = 'acik'; }); [[170, 1700, 33.0], [910, 1700, 33.4], [330, 1850, 33.8], [750, 1850, 34.2]].forEach(([x, z, a]) => { const q = gc(t, a, a + 0.35); if (q <= 0.01) return; g.save(); g.globalAlpha *= q; sepetE(g, x, z - 70 * (1 - q) * (1 - q), 1.25, 9); g.restore(); }); }, IGA); isikTane(ctx, t, 540, 1700, 20, 700, 420, 0.9, '#ffe6a4'); rozG(ctx, t, 33.2, 35.25, 7); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 8 sıkıntılar çözülür
  plan(35.13, 37.82, (u, t) => kamYol(t, [[34.7, 540, 1040, 1.0], [38.4, 540, 1040, 1.06]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'safak'); const q = yumusak(aralik(t, 36.2, 37.3)); isikHale(ctx, 540, 1200, 520, 0.4 + 0.4 * q, '#ffe8b0'); isikli(ctx, g => { bustG(g, GLN, 540, 760, 172, t, 0.3, p => { yuz(p, q > 0.7 ? 'mutlu' : gz(t), [0, 0.9], 0.8, -0.4 * (1 - q), kar(-0.2, 1, q)); p.basEgim = 5 * (1 - q); }); dugumS(g, 540, 1250, 0.95, q, t); const w = 12 * Math.sin(t * 6) * (1 - q); elCiz(g, GLN, 176, [kar(290, 200, q) + w, 1262], -1, 'yumruk', t, 0); elCiz(g, GLN, 176, [kar(790, 880, q) - w, 1262], 1, 'yumruk', t, 0); }, NURI); isikTane(ctx, t, 540, 1250, 18, 600, 320, q, '#fff0b8'); rozG(ctx, t, 35.25, 37.95, 8); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 9 rüyada görmek: çocuk uyur, rüyasında Medine'nin nuru
  plan(37.82, 40.55, (u, t) => kamYol(t, [[37.4, 540, 1080, 1.0], [41.1, 540, 1040, 1.07]]), (ctx, t, u, k) => {
    cocukOdasi(ctx, t); isikli(ctx, g => uyuyanCocuk(g, OGA, 540, 1600, 800, 132, t, '#7cc0b4', '#e6f4ee', 0.8), IGG); const a = gc(t, 38.0, 38.9); dusBalon(ctx, 560, 750, 400, 285, 400, 1200, a, c => { c.save(); c.beginPath(); c.ellipse(0, 0, 384, 268, 0, 0, 7); c.clip(); c.scale(0.62, 0.62); c.translate(-540, -960); medineE(c, t, k, { v: 'safak', ses: 0.3 }); isinlar(c, 540, 820, 900, 0.7, t, '#fff6d8'); isikHale(c, 540, 980, 420, 0.9, '#fffbe0'); c.restore(); }); isikTane(ctx, t, 560, 900, 18, 600, 340, a, '#fff0b8'); rozG(ctx, t, 37.95, 40.65, 9, 250); yakinToz(ctx, t, k, '#dfe6ff', 0.38, 14);
  }, { renk: 'gece', gec: SS }),
  // 10 insanların sevgisi
  plan(40.55, 43.2, (u, t) => kamYol(t, [[40.1, 540, 1080, 1.0], [43.8, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); isikli(ctx, g => { const q = i => yumusak(aralik(t, 40.4 + i * 0.25, 41.3 + i * 0.25)); kisiG(g, BEY, kar(-160, 190, q(0)), 1760, 112, t, 1, p => { mut(p, t, 1, 0.6, 0); p.don = 0.3; p.basEgim = 5; }); kisiG(g, GLN, kar(1240, 890, q(1)), 1760, 110, t, 2, p => { mut(p, t, 0.2, -0.6, 0); p.don = -0.3; p.basEgim = -5; }); kisiG(g, NIN, 540, 1770, 120, t, 0.3, p => { mut(p, t, 1.4, 0.4 * Math.sin(t * 1.7), 0.2); gogsE(p); }); cocG(g, OGA, kar(-140, 350, q(2)), 1880, 124, t, 0.6, p => { mut(p, t, 0.5, 0.4, -0.5); p.elB = [0.7, 2.3]; }); cocG(g, KZA, kar(1220, 740, q(3)), 1880, 122, t, 1.6, p => { mut(p, t, 1.8, -0.4, -0.5); p.elA = [-0.7, 2.3]; }); }, NURI); kalpUcus(ctx, t, 540, 860, 9, gc(t, 41.4, 42), 460, 420); rozG(ctx, t, 40.7, 43.3, 10); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 11 ahlakıyla ahlaklanmak: kediye su, çocuğa merhamet
  plan(43.2, 45.76, (u, t) => kamYol(t, [[42.8, 540, 1080, 1.0], [46.3, 540, 1090, 1.07]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'safak' }); isikli(ctx, g => { const q = yumusak(aralik(t, 43.6, 44.5)); koltG(g, DED, 350, 1700, 124, t, 0.3, p => { mut(p, t, 0.6, 0.7, 0.8); p.don = 0.3; p.basEgim = 9; p.elB = hedef(p, 1, kar(520, 590, q), kar(1500, 1610, q)); p.elTipB = 'acik'; }); g.beginPath(); g.ellipse(650, 1712, 92, 26, 0, 0, 7); boya(g, '#e8e2f0', KONTUR, 7); g.beginPath(); g.ellipse(650, 1706, 70, 16, 0, 0, 7); boya(g, '#8cc8e8', KONTUR, 4); kediOtur(g, 850, 1720, 1.05, t, { renk: 'sari', yon: -1, goz: 'mutlu', bak: [-0.6, 0.4] }); cocG(g, KZA, 130, 1800, 118, t, 1.6, p => mut(p, t, 1.8, 0.7, 0.4)); }, NURI); kalpUcus(ctx, t, 760, 1300, 4, 0.9, 240, 280); rozG(ctx, t, 43.35, 45.85, 11); yakinToz(ctx, t, k, '#fff0d0', 0.38, 14);
  }, { renk: 'altin', gec: SS }),
  // 12 boş tartışmalardan uzak
  plan(45.76, 48.52, (u, t) => kamYol(t, [[45.3, 540, 1080, 1.0], [49.1, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'gun', kay: 0 }); const q = aralik(t, 45.3, 49.1); isikli(ctx, g => { kisiG(g, K1, 170, 1690, 100, t, 1, p => { yuz(p, 'acik', [0.8, 0], 0.7, 1, -0.7); p.don = 0.3; p.elB = [0.9, 0.9 + 0.12 * Math.sin(t * 12)]; p.elTipB = 'acik'; }); kisiG(g, K2, 430, 1690, 100, t, 2, p => { yuz(p, 'acik', [-0.8, 0], 0.7, 1, -0.7); p.don = -0.3; p.elA = [-0.9, 0.9 + 0.12 * Math.sin(t * 13 + 1)]; p.elTipA = 'acik'; }); }, NURI); karalaS(ctx, 175, 640, 0.95, t, 0, gc(t, 45.8, 46.2)); karalaS(ctx, 440, 540, 0.95, t, 1, gc(t, 46.0, 46.4)); ctx.save(); nurKubbe(ctx, kar(690, 800, q), 1380, 220, 500, 0.8 * gc(t, 46.8, 47.6), t); ctx.restore(); isikli(ctx, g => yurOn(g, BEY, kar(690, 800, q), kar(1790, 1850, q), kar(114, 124, q), t, 0.4, 3, p => { mut(p, t, 0.4, 0.4, -0.2); gogsE(p); }), NURI); rozG(ctx, t, 45.9, 48.65, 12); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 13 kalpteki yakîn
  plan(48.52, 50.54, (u, t) => kamYol(t, [[48.1, 540, 1040, 1.0], [51.1, 540, 1060, 1.08]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gece', agac: 0 }); const q = gc(t, 48.8, 50.1); isinlar(ctx, 540, 1230, 1300, 0.6 * q, t, '#fff0c0'); isikli(ctx, g => bustG(g, GLN, 540, 830, 178, t, 0.3, p => { yuz(p, 'kapali', [0, 0], 0.5, 0, 0.6 + 0.4 * q); p.basEgim = 4; }), IGG); gonulK(ctx, 540, 1230, 70 + 44 * q, '#ffb84a', 0.4 + 0.6 * q, t); isikHale(ctx, 540, 1230, 200 + 320 * q, 0.8 * q, '#ffe6a0'); isikTane(ctx, t, 540, 1230, 20, 700, 300, q, '#fff0b8'); rozG(ctx, t, 48.65, 50.65, 13); yakinToz(ctx, t, k, '#dfe6ff', 0.38, 14);
  }, { renk: 'gece', gec: SS }),
  // 14 müminlere sevgi ve merhamet
  plan(50.54, 53.78, (u, t) => kamYol(t, [[50.1, 540, 1080, 1.0], [54.4, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    iftarS(ctx, t, k); isikli(ctx, g => { kisiG(g, DED, 200, 1660, 106, t, 1, p => { mut(p, t, 1, 0.5, 0.2); p.basEgim = 3; }); kisiG(g, K2, 430, 1650, 106, t, 1.8, p => mut(p, t, 0.8, -0.4, 0.2)); kisiG(g, GLN, 660, 1650, 104, t, 2.4, p => mut(p, t, 2.2, 0.4, 0.2)); kisiG(g, K1, 885, 1660, 106, t, 3, p => { mut(p, t, 0.2, -0.5, 0.2); p.basEgim = -3; }); }, IGA); sofraH(ctx, t, 540, 1850, 1020, 0); kalpUcus(ctx, t, 540, 860, 8, gc(t, 51.6, 52.4), 460, 400); isikTane(ctx, t, 540, 1500, 16, 800, 440, 0.8, '#ffe6a4'); rozG(ctx, t, 50.65, 53.85, 14); yakinToz(ctx, t, k, '#ffd8a8', 0.38, 14);
  }, { renk: 'altin', gec: SS }),
  // Efendimiz buyuruyor: kim bana bir defa (bir ışık yükselir)
  plan(53.78, 58.52, (u, t) => kamYol(t, [[53.3, 540, 1080, 1.0], [59.1, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    medineE(ctx, t, k, { v: 'aksam', ses: 0.5 * sesE(t, [[53.86, 55.1], [55.12, 58.5]]) }); const q = yumusak(aralik(t, 56.3, 58.6)); isikli(ctx, g => ark6(g, DED, 540, 1840, 108, t, 0, { elA: [-2.05, 0.75], elB: [2.05, 0.75], elTipA: 'acik', elTipB: 'acik' }), IGA); topS(ctx, 540 + 40 * Math.sin(q * 5), kar(1180, 520, q), 32, gc(t, 56.1, 56.6)); isikTane(ctx, t, 540, 1500, 18, 900, 380, 0.8, '#ffe6a4'); yakinToz(ctx, t, k, '#ffd8a8', 0.38, 16);
  }, { renk: 'altin', gec: SS }),
  // on misli rahmet
  plan(58.52, 63.1, (u, t) => kamYol(t, [[58.1, 540, 1080, 1.0], [63.7, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); isikSutun(ctx, 540, 1750, 1700, 0.5 * gc(t, 59.6, 61), t); const n = gc(t, 60.8, 61.6); isikli(ctx, g => { duaI(g, DED, 370, 1820, 122, t, 0.3, { goz: n > 0.5 ? 'mutlu' : gz(t), bak: [0.2, -0.9], gul: 0.6 + 0.4 * n }); cocG(g, OGA, 750, 1860, 136, t, 0.6, p => { yuz(p, n > 0.5 ? 'mutlu' : gz(t + 1), [-0.2, -0.9], 0.8, 0, 0.9); p.elA = [-0.88, 0.52]; p.elB = [0.88, 0.52]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-24); p.elAciB = derece(24); }); }, IGA); for (let i = 0; i < 10; i++) { const a = 60.0 + i * 0.16, q = yumusak(aralik(t, a, a + 1.0)), aci = -Math.PI + (i + 0.5) * Math.PI / 10; const x = 540 + 440 * Math.cos(aci) * (0.3 + 0.7 * q), y = 860 + 470 * Math.sin(aci) * q - 500 * (1 - q); topS(ctx, x, y + 9 * Math.sin(t * 2.2 + i), 34, gc(t, a, a + 0.35)); } if (n > 0.01) { ctx.save(); ctx.globalAlpha *= n; sayacRozet(ctx, 540, 600, 1.15 * (0.8 + 0.2 * n), 10); ctx.restore(); } isikTane(ctx, t, 540, 1500, 26, 1100, 440, gc(t, 60, 61), '#fff0b8'); yakinToz(ctx, t, k, '#ffd8a8', 0.38, 16);
  }, { renk: 'altin', gec: SS }),
  // Allahümme salli alâ seyyidinâ Muhammed
  plan(63.1, 66.84, (u, t) => kamYol(t, [[62.7, 540, 1060, 1.0], [67.4, 540, 1040, 1.09]]), (ctx, t, u, k) => {
    medineE(ctx, t, k, { v: 'gece', ses: 0.5 * sesE(t, S_DED) }); isikli(ctx, g => { kisiG(g, DED, 400, 1830, 128, t, 0.3, p => { yuz(p, t % 3.2 < 1.9 ? 'kapali' : 'yari', [0, 0], 0.5, 0, 0.7); kon(p, t, S_DED, 0.7); p.basEgim = 4; gogsE(p); }); cocG(g, KZA, 720, 1860, 142, t, 1.6, p => { yuz(p, 'kapali', [0, 0], 0.5, 0, 0.8); p.basEgim = 4; gogsE(p); }); }, IGG); isikTane(ctx, t, 540, 1600, 24, 1100, 420, 0.9, '#fff0c0'); kalpUcus(ctx, t, 560, 900, 3, 0.7, 260, 300); yakinToz(ctx, t, k, '#e8ecff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // bunu birine gönder
  plan(66.84, 70.15, (u, t) => kamYol(t, [[66.4, 540, 1050, 1.0], [70.7, 560, 1040, 1.06]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun', agac: 0 }); const q = yumusak(aralik(t, 67.7, 70.4)); isikli(ctx, g => { kisiG(g, BEY, 350, 1820, 130, t, 0.3, p => { mut(p, t, 0.6, 0.6, -0.5 * gc(t, 67.8, 68.4)); p.don = 0.25; p.basEgim = 3; p.elB = hedef(p, 1, 590, 1240); p.elTipB = 'yumruk'; }); telefonG(g, 610, 1180, 0.95, 0.12); elCiz(g, BEY, 130, [592, 1250], 1, 'yumruk', t, 0); }, NURI); const X = kar(640, 1000, q), Y = kar(1080, 420, q) + 40 * Math.sin(q * 7); if (t > 67.6) { ctx.save(); ctx.setLineDash([18, 20]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 8; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const v = q * i / 30, x = kar(640, 1000, v), y = kar(1080, 420, v) + 40 * Math.sin(v * 7); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); kagitUcakS(ctx, X, Y, kar(0.7, 1.25, gc(q, 0, 0.4)), -0.6 + 0.2 * Math.sin(t * 3)); } kalpUcus(ctx, t, 700, 760, 4, gc(t, 68.2, 69), 260, 300); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // kapanış
  plan(70.15, 76.2, (u, t) => kamYol(t, [[69.7, 540, 1080, 1.0], [76.3, 540, 1075, 1.04]]), (ctx, t, u, k) => kapanisAile(ctx, t, k, [DED, NIN, GLN, OGA, KZA]), { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


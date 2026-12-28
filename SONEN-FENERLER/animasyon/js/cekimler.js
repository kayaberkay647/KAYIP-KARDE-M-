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

const BASLIK = { satir: [['Bir annenin pişmanlığı', 90], ['“ÜÇÜ DE ATEİST OLDU”', 84, 1]], y: 190, son: 3.4 };
const KAP = { t0: 54.7, y: 236, satir: [['Kalbindeki ışık sönmesin', 76], ['birlikte büyütelim', 98, 1]], ren: ['#ff8a92', '#e04a66'], el: 'teyze' };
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
const yasR = (g, P, t, t0, yon = 1) => { const v = sinirla((t - t0) / 1.1, 0, 1); if (v <= 0 || v >= 1) return; const R = P.R, x = P.x + yon * 0.4 * R, y = P.y + (-0.8 + 0.6 * v * v) * R, r = 0.075 * R; g.save(); g.globalAlpha *= Math.min(1, v * 6, (1 - v) * 5); g.beginPath(); g.moveTo(x, y - 2.1 * r); g.quadraticCurveTo(x + r * 1.1, y - 0.4 * r, x + r, y + 0.2 * r); g.arc(x, y + 0.2 * r, r, 0, Math.PI); g.quadraticCurveTo(x - r * 1.1, y - 0.4 * r, x, y - 2.1 * r); boya(g, '#a8dcf8', KONTUR, 3.4); g.restore(); };
const NURI = { sol: false, a: 0.3, b: 0.28, isik: '#fff0c0', golge: '#3a2c60' };
const TEY = KARAKTER.teyze, ANG = KARAKTER.ana, KZY = KARAKTER.kizi, OGY = KARAKTER.oglu, DMY = KARAKTER.damat, KZK = KARAKTER.kizK, OGK = KARAKTER.oglK, DMK = KARAKTER.damK, BB2 = KARAKTER.baba2, CC2 = KARAKTER.cocuk2;
// teyzenin kendi sözleri
const S_TEY = [[1.36, 1.95], [2.68, 3.0], [3.56, 4.5], [4.9, 6.55], [15.56, 18.3], [18.54, 19.5], [23.12, 24.95], [25.2, 26.55], [26.86, 33.85], [35.64, 36.95], [46.28, 49.65], [50.16, 51.45]];
const SS = { tip: 'sis', s: 0.6 };
const medBul = (ctx, v, hx = 540) => bulB(ctx, 'mdb' + v + hx, g => medineDs(g, 0, K0, { v }), 6, hx, 940, 1.12);
const tepeBul = (ctx, v) => bulB(ctx, 'tb' + v, g => gokTepeB(g, 0, K0, { v }), 7, 560, 1000, 1.14);
const alimBul = (ctx, v) => bulB(ctx, 'alb' + v, g => alimDs(g, 0, K0, { v }), 6, 540, 1040, 1.12);
const ark5 = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.5 * (K.cocuk || 1), 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z, R, faz: t + f, basEgim: 0, elA: [-0.98, 2.8], elB: [0.98, 2.8] }, o), t); };
const uzg = (p, bk = [0, 0], s = 0.8) => yuz(p, 'yari', bk, 0.9, -s, -0.6);
// feneri elinde taşıyan çocuk
const fenC = (g, K, x, z, R, t, f, a, fn) => { const P = cocG(g, K, x, z, R, t, f, p => { p.elB = [1.15, 1.7]; fn && fn(p); }); fenerF(g, P.x + 1.15 * P.R, P.y + 1.62 * P.R, 0.62 * P.R / 100, a, t); return P; };

const CEKIMLER = [
  // 1. Medine'de bir teyze
  plan(0, 2.66, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [3.3, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    medineDs(ctx, t, k, { v: 'safak' }); isinlar(ctx, 540, 700, 1400, 0.35, t, '#fff0c8'); kusSuru(ctx, t, 1.2, 560, 6); isikli(ctx, g => { const h = yumusak(aralik(t, -0.6, 1.4)); yurOn(g, TEY, 540, kar(1790, 1880, h), kar(126, 140, h), t, 0.3, t < 1.4 ? 5 : 0.8, p => { yuz(p, gz(t), [0, 0], 0.8, -0.3, 0.3); kon(p, t, S_TEY, 0.3); p.basEgim = 3 + 2 * Math.sin(t); if (t > 1.2) { p.elB = ara([1.02, 2.5], [1.25, 1.1], gc(t, 1.2, 1.6)); p.elTipB = 'acik'; } }); }, NURI); isikTane(ctx, t, 540, 1500, 14, 1000, 420, 0.7, '#fff6dc'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun' }),
  // 2. ben filanca teyzenim
  plan(2.66, 4.88, (u, t) => kamYol(t, [[2.2, 540, 1050, 1.0], [5.5, 540, 1030, 1.07]]), (ctx, t, u, k) => {
    medBul(ctx, 'safak'); isikli(ctx, g => kisiG(g, TEY, 540, 2080, 168, t, 0.3, p => { yuz(p, gz(t), [0, 0], 0.8, -0.3, 0.5); kon(p, t, S_TEY, 0.4); p.basEgim = 4 + 2 * Math.sin(t * 1.4); kalpEl(p, gc(t, 2.7, 3.2)); }), NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 3. iki çocuğum, bir damadım var
  plan(4.88, 7.0, (u, t) => kamYol(t, [[4.4, 540, 1050, 1.0], [7.6, 540, 1030, 1.06]]), (ctx, t, u, k) => {
    medBul(ctx, 'safak'); isikli(ctx, g => { kisiG(g, TEY, 540, 2110, 150, t, 0.3, p => { yuz(p, t > 6.4 ? 'yari' : 'acik', [0, -0.7], 0.8, -0.5, 0.2); kon(p, t, S_TEY, 0.2); p.basEgim = 3 * Math.sin(t); p.elA = [-1.05, 0.9]; p.elB = [1.05, 0.9]; p.elTipA = p.elTipB = 'acik'; }); [[KZY, 205, 4.95, -0.07], [OGY, 540, 5.15, 0], [DMY, 875, 5.95, 0.07]].forEach(([K, x, t0, a], i) => { const q = gc(t, t0, t0 + 0.4); if (q < 0.02) return; cerceveF(g, x, 600 + (i === 1 ? -60 : 0) + 8 * Math.sin(t * 1.6 + i), 0.98 * q, a, c => kisiG(c, K, 0, 520, 72, t, i, p => { yuz(p, (t + i) % 2.6 < 1.3 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 1); })); }); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 4. kızı cerrah
  plan(7.0, 11.38, (u, t) => kamYol(t, [[6.5, 540, 1040, 1.0], [12.0, 540, 1020, 1.08]]), (ctx, t, u, k) => {
    hastaneY(ctx, t, k, { v: 'gun', vip: 0 }); const b = gc(t, 10.3, 10.8); isikli(ctx, g => { const P = kisiG(g, KZY, 540, 1950, 146, t, 0.3, p => { yuz(p, t > 9.1 && t % 2.6 < 1.3 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 0.9); p.basEgim = 3 * Math.sin(t * 0.9); p.elA = ara([-0.98, 2.5], [-1.3, 0.7], b); p.elB = [0.7, 1.7]; }); if (b > 0.02) diplomaF(g, P.x - 1.45 * P.R, P.y + 0.45 * P.R, 0.95 * b, -0.5 + 0.05 * Math.sin(t * 2)); }, NURI); isikTane(ctx, t, 330, 1150, 10, 500, 200, b, '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 5. oğlu atom mühendisi gibi
  plan(11.38, 13.12, (u, t) => kamYol(t, [[10.9, 540, 1040, 1.0], [13.8, 540, 1020, 1.06]]), (ctx, t, u, k) => {
    okulDs(ctx, t, k, { v: 'gun' }); const b = gc(t, 11.8, 12.2); isikHale(ctx, 780, 760, 260 * b + 1, 0.7 * b, '#e0f4ff'); isikli(ctx, g => { kisiG(g, OGY, 380, 1960, 148, t, 0.3, p => { yuz(p, gz(t), [0.7, -0.4], 0.8, 0, 0.9); p.basEgim = 6 + 2 * Math.sin(t); p.elB = ara([1.0, 2.5], [1.4, 0.4], b); p.elTipB = 'acik'; }); atomF(g, 780, 760, 1.15 * b + 0.01, t); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 6. damadı da aynı şekilde
  plan(13.12, 14.92, (u, t) => kamYol(t, [[12.7, 540, 1050, 1.0], [15.5, 540, 1030, 1.06]]), (ctx, t, u, k) => {
    okulDs(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { [[KZY, 210, 1850, 116, 1.2], [OGY, 870, 1850, 116, 2.3], [DMY, 540, 1950, 144, 0.3]].forEach(([K, x, z, R, f], i) => { const P = kisiG(g, K, x, z, R, t, f, p => { yuz(p, (t + f) % 2.4 < 1.3 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 1); p.basEgim = 2.5 * Math.sin(t * 1.2 + f); if (i === 2) p.elA = [-0.6, 1.6]; }); kepF(g, P, gc(t, 13.2 + i * 0.12, 13.6 + i * 0.12)); if (i === 2) diplomaF(g, P.x - 0.55 * P.R, P.y + 1.5 * P.R, 0.8, -0.35); }); }, NURI); isikTane(ctx, t, 540, 1200, 14, 900, 440, 0.8, '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 7. teyze anlatmaya devam ediyor
  plan(14.92, 17.38, (u, t) => kamYol(t, [[14.4, 540, 1040, 1.0], [18.0, 540, 1020, 1.08]]), (ctx, t, u, k) => {
    medBul(ctx, 'aksam'); isikli(ctx, g => kisiG(g, TEY, 540, 2090, 170, t, 0.3, p => { yuz(p, gz(t, 'yari'), [-0.3, 0.2], 0.9, -0.6, -0.1); kon(p, t, S_TEY, -0.1); p.basEgim = 5 + 2 * Math.sin(t); p.elA = [-0.75, 1.7]; p.elB = [0.75, 1.7]; }), NURI); yakinToz(ctx, t, k, '#ffe0c0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 8. küçüklükten beri: kitaplı, fenerli üç çocuk
  plan(17.38, 20.02, (u, t) => kamYol(t, [[16.9, 540, 1080, 1.0], [20.7, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'safak' }); isinlar(ctx, 540, 600, 1400, 0.4, t, '#fff0c8'); isikli(ctx, g => { const h = aralik(t, 16.9, 20.5); [[KZK, 215, 1780, 1.2], [DMK, 835, 1790, 2.4], [OGK, 525, 1850, 0.2]].forEach(([K, x, z, f]) => fenC(g, K, x, z + 50 * h - 7 * Math.abs(Math.sin(t * 5 + f)), 134 + 8 * h, t, f, 1, p => { yuz(p, (t + f) % 2.4 < 1.4 ? 'mutlu' : 'acik', [0, 0], 0.8, 0, 1); p.egim = 1.6 * Math.sin(t * 5 + f); p.elA = [-0.6, 1.6]; })); }, NURI); isikTane(ctx, t, 540, 1500, 16, 1000, 440, 0.8, '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 9. çocukluktan medreseye gitmişler
  plan(20.02, 23.04, (u, t) => kamYol(t, [[19.6, 540, 1080, 1.0], [23.7, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    alimDs(ctx, t, k, { v: 'safak' }); isikli(ctx, g => { [[KZK, 200, 1700, 1.2], [OGK, 540, 1700, 0.2], [DMK, 880, 1700, 2.4]].forEach(([K, x, z, f]) => cocG(g, K, x, z, 138, t, f, p => { yuz(p, (t + f) % 3 < 0.9 ? 'mutlu' : 'yari', [0, 0.9], 0.7, 0, 0.9); p.basEgim = 3 * Math.sin(t * 1.3 + f); p.egim = 1.4 * Math.sin(t * 1.3 + f); p.elA = [-0.8, 1.7]; p.elB = [0.8, 1.7]; })); siraF(g, 1350, [200, 540, 880], t); }, NURI); for (const x of [30, 370, 710, 1050]) { fenerF(ctx, x, 560 + (x % 3) * 20, 0.8, 1, t); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 560 + (x % 3) * 20); ctx.lineTo(x, -400); ctx.stroke(); } isikTane(ctx, t, 540, 1300, 18, 800, 460, 0.9, '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 10. damadım da çocukluktan medresede
  plan(23.04, 25.2, (u, t) => kamYol(t, [[22.6, 540, 1080, 1.0], [25.8, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    alimBul(ctx, 'gece'); isikli(ctx, g => { cocG(g, DMK, 500, 2010, 210, t, 0.3, p => { yuz(p, t > 24.2 ? 'mutlu' : 'yari', [0, 0.9], 0.7, 0, 1); p.basEgim = 3 + 3 * Math.sin(t * 1.3); p.egim = 1.2 * Math.sin(t * 1.3); p.elA = [-0.75, 1.6]; p.elB = [0.75, 1.6]; }); siraF(g, 1390, [500], t); }, NURI); fenerF(ctx, 850, 1216, 1.0, 1, t, { aci: 0 }); isikHale(ctx, 700, 1100, 520, 0.4, '#ffdc90'); isikTane(ctx, t, 520, 1250, 12, 700, 260, 1, '#fff2c8'); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: SS }),
  // 11. şu dünyayı bir eline alsın
  plan(25.2, 30.02, (u, t) => kamYol(t, [[24.8, 540, 1060, 1.0], [30.7, 540, 1040, 1.08]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { kisiG(g, ANG, 270, 1930, 138, t, 0.3, p => { yuz(p, gz(t), t > 28.3 ? [0.6, -0.8] : [0.7, 0.3], 0.8, 0, 0.6); kon(p, t, S_TEY, 0.4); p.basEgim = 5 + 2 * Math.sin(t); p.elA = [-0.9, 2.5]; p.elB = ara([0.6, 1.7], [1.3, 0.5], gc(t, 28.4, 28.9)); p.elTipB = 'acik'; }); [[KZK, 600, 1830, 1.2, 100], [OGK, 780, 1880, 0.2, 104], [DMK, 960, 1830, 2.4, 100]].forEach(([K, x, z, f, R]) => fenC(g, K, x, z - 24 * Math.abs(Math.sin(t * 2.4 + f)), R, t, f, 0.95, p => { yuz(p, (t + f) % 2.4 < 1.4 ? 'mutlu' : 'acik', [-0.3, 0], 0.8, 0, 1); p.elA = [-1.2, 0.6 + 0.3 * Math.sin(t * 5 + f)]; p.elTipA = 'acik'; })); }, NURI); const b = gc(t, 28.45, 29.0); dusBalon(ctx, 620, 540, 330 * b + 1, 230 * b + 1, 370, 880, b, g => { dunyaF(g, 0, 0, 140, t); diplomaF(g, -210, 60, 0.7, -0.4); nisanF(g, 214, -30, 1.5); }); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 12. yol ayrımı: sonra yine medresede devam ederler
  plan(30.02, 34.8, (u, t) => kamYol(t, [[29.6, 520, 1070, 1.0], [35.4, 570, 1060, 1.08]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'aksam' }); const h = aralik(t, 31.8, 35.4), f0 = 1 - 0.55 * gc(t, 32.4, 34.4); isikli(ctx, g => { tabelaF(g, 670, 1510, 1.25, t); kisiG(g, ANG, 145, 1870, 122, t, 0.3, p => { yuz(p, t > 32.4 && t % 2.4 < 1.2 ? 'mutlu' : 'acik', [0.7, 0.2], 0.8, 0, 0.7); kon(p, t, S_TEY, 0.5); p.basEgim = 6; p.elB = [1.35, 0.7 + 0.18 * Math.sin(t * 5)]; p.elTipB = 'acik'; }); [[KZK, 470, 1790, 1.2], [OGK, 665, 1860, 0.2], [DMK, 880, 1790, 2.4]].forEach(([K, x, z, f], i) => { const X = x + 110 * h, Z = z - 7 * h * Math.abs(Math.sin(t * 5 + f)); bavulF(g, X - 104, Z + 4, 0.72, ['#e0a0a8', '#8cb4d8', '#e0b870'][i]); fenC(g, K, X, Z, 108, t, f, f0, p => { yuz(p, gz(t + f), [h > 0.1 ? -0.7 : 0, 0], 0.8, -0.4 * h, 0.4 - 0.7 * h); p.egim = 1.5 * h * Math.sin(t * 5 + f); p.elA = [-1.0, 2.1]; }); }); }, NURI); yakinToz(ctx, t, k, '#ffe0c0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 13. şu an üçü de ateist: fenerler sönüyor
  plan(34.8, 37.76, (u, t) => kamYol(t, [[34.4, 540, 1080, 1.08], [38.4, 540, 1080, 1.0]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gece' }); isikli(ctx, g => { const h = aralik(t, 34.4, 38.4); [[KZY, 190, 1660, 1.2], [OGY, 540, 1640, 0.2], [DMY, 890, 1660, 2.4]].forEach(([K, x, z, f]) => { const s = Math.sin(t * 3 + f); ark5(g, K, x, z - 60 * h - 4 * Math.abs(s), 96 - 8 * h, t, f, { faz: t * 3 + f, har: 0.4, egim: 0.8 * s, basEgim: 5 }); }); [[220, 0], [540, 0.3], [860, 0.6]].forEach(([x, d], i) => { const a = 0.45 * (1 - gc(t, 35.7 + d, 36.3 + d)); golge(g, x, 1868, 80, 0.3); fenerF(g, x, 1868 - 172 * 1.3, 1.3, a, t, { aci: 0 }); dumanF(g, x, 1868 - 190 * 1.3, 1, t, gc(t, 36.0 + d, 36.6 + d)); }); }, NURI); guzYel(ctx, t, 10, 0.6, ['#8a84a8', '#6c6890', '#a89cc0']); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: SS }),
  // 14. kitaptaki yeri söyledi
  plan(37.76, 39.66, (u, t) => kamYol(t, [[37.3, 540, 1060, 1.0], [40.3, 540, 1060, 1.08]]), (ctx, t, u, k) => {
    medBul(ctx, 'aksam'); isikHale(ctx, 540, 1330, 420, 0.5, '#fff0b8'); isikli(ctx, g => { kisiG(g, TEY, 540, 2080, 168, t, 0.3, p => { yuz(p, 'yari', [0, 0.9], 0.9, -0.6, -0.2); p.basEgim = 5 + 2 * Math.sin(t); p.elA = [-1.0, 1.65]; p.elB = [1.0, 1.65]; p.elTipA = p.elTipB = 'acik'; }); kitapAcik(g, 540, 1350, 1.5, t); }, NURI); isikTane(ctx, t, 540, 1340, 14, 600, 200, 1, '#fff2c8'); yakinToz(ctx, t, k, '#ffe0c0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 15. paşa olsun diye hafız mekteplerinden alır
  plan(39.66, 44.0, (u, t) => kamYol(t, [[39.2, 540, 1070, 1.0], [44.6, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    alimDs(ctx, t, k, { v: 'aksam' }); const h = yumusak(aralik(t, 41.8, 44.4)), b = gc(t, 40.6, 41.1) * (1 - gc(t, 42.0, 42.5)); isikli(ctx, g => { [[OGK, 60, 1.4], [KZK, 220, 2.6]].forEach(([K, x, f]) => cocG(g, K, x, 1660, 96, t, f, p => { yuz(p, gz(t + f), [0.8, 0], 0.9, -0.5, -0.4); p.basEgim = 5; })); const X = kar(0, 150, h); kisiG(g, BB2, 720 + X, 1880, 134, t, 0.3, p => { yuz(p, gz(t), [h > 0.2 ? 0.6 : -0.3, b > 0.4 ? -0.8 : 0], 0.8, 0, 0.7); p.basEgim = 4; p.elA = [-1.3, 1.9]; p.elTipA = 'yumruk'; p.elB = b > 0.1 ? [1.1, 1.0] : [1.0, 2.5]; p.elTipB = 'acik'; p.egim = 2 * h; }); fenC(g, CC2, 425 + X, 1880, 128, t, 1.3, 1 - 0.45 * h, p => { yuz(p, gz(t + 1), [-0.8, 0], 0.9, -0.7 * gc(t, 41.6, 42.2), 0.2 - 0.8 * gc(t, 41.6, 42.2)); p.basEgim = -7 * h; p.elB = [1.0, 1.9]; p.egim = 2.4 * h; }); }, NURI); dusBalon(ctx, 520, 520, 300 * b + 1, 240 * b + 1, 610, 790, b, g => { g.save(); g.beginPath(); g.ellipse(0, 0, 290, 225, 0, 0, 7); g.clip(); const P = cocG(g, Object.assign({}, CC2, { sac: { tip: 'kisa', renk: '#6a4a34', isik: '#946e52' }, ust: { tip: 'takim', renk: '#3f5c4a', isik: '#64846e', bant: '#2e463a', gomlek: '#ffffff', kravat: '#2c2838' } }), 0, 410, 118, t, 0.4, p => { yuz(p, 'acik', [0, 0], 0.7, 0, 0.6); }); pasaF(g, P); nisanF(g, P.x + 0.62 * P.R, P.y + 1.0 * P.R, 0.8); g.restore(); }); yakinToz(ctx, t, k, '#ffe0c0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 16. frengî Avrupa mekteplerine gönderir
  plan(44.0, 46.24, (u, t) => kamYol(t, [[43.6, 540, 1060, 1.0], [46.9, 540, 1000, 1.08]]), (ctx, t, u, k) => {
    avrupaF(ctx, t, k); isikli(ctx, g => { const h = aralik(t, 43.6, 46.8); bavulF(g, 400, 1910 - 60 * h, 0.95, '#c8a070'); const P = ark5(g, CC2, 540, 1910 - 60 * h - 5 * Math.abs(Math.sin(t * 4)), 134, t, 0.3, { basEgim: -4, faz: t * 4, har: 0.3, elB: [1.0, 2.8] }); fenerF(g, 700, 1910 - 60 * h - 172 * 0.95, 0.95, 0.5 - 0.4 * h, t, { aci: 0 }); }, NURI); yakinToz(ctx, t, k, '#e8f0ff', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 17. muhalif hareket ettim, tokadını yedim
  plan(46.24, 50.02, (u, t) => kamYol(t, [[45.8, 540, 1040, 1.0], [50.7, 540, 1010, 1.1]]), (ctx, t, u, k) => {
    medBul(ctx, 'gece'); const q = gc(t, 48.6, 49.1); let P; isikli(ctx, g => { P = kisiG(g, TEY, 540, 2090, 172, t, 0.3, p => { yuz(p, q > 0.5 ? 'kapali' : gz(t, 'yari'), [0, 0.3], 0.95, -0.9, -0.6); kon(p, t, S_TEY, -0.5); p.basEgim = 5 + 7 * q + 1.5 * Math.sin(t); p.elA = [-0.6, 1.7]; p.elB = ara([0.8, 1.7], [0.86, -0.72], q); p.elTipB = 'acik'; }); yasR(g, P, t, 47.4, -1); yasR(g, P, t, 48.8, -1); yasR(g, P, t, 49.5, -1); }, NURI); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: SS }),
  // 18. üçü de şimdi ateist: boş bankta sönük üç fener
  plan(50.02, 52.7, (u, t) => kamYol(t, [[49.6, 540, 1070, 1.0], [53.3, 560, 1070, 1.08]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gece' }); isikli(ctx, g => { bankS(g, 540, 1630, 940, 1.35); const P = koltG(g, TEY, 260, 1630, 128, t, 0.3, p => { yuz(p, 'yari', [0.7, 0.6], 0.9, -0.9, -0.6); kon(p, t, S_TEY, -0.5); p.basEgim = 9 + 1.5 * Math.sin(t); p.elB = [0.9, 1.6]; p.elTipB = 'acik'; }); yasR(g, P, t, 51.2, 1); [530, 700, 870].forEach((x, i) => { fenerF(g, x, 1262, 1.1, 0, t, { aci: 0 }); dumanF(g, x, 1244, 0.8, t + i, 0.7); }); }, NURI); guzYel(ctx, t, 8, 0.6, ['#8a84a8', '#6c6890', '#a89cc0']); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: SS }),
  // 19. üçü de... küçücük bir kıvılcım kalmış
  plan(52.7, 54.0, (u, t) => kamYol(t, [[52.3, 540, 1050, 1.0], [54.7, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    tepeBul(ctx, 'gece'); isikli(ctx, g => { g.lineJoin = 'round'; for (const [y, c] of [[1322, '#c48a54'], [1420, '#a87044']]) { g.beginPath(); g.roundRect(-300, y, 1680, 84, 16); boya(g, c, KONTUR, 7); } [[215, 1350], [540, 1350], [865, 1350]].forEach(([x, z], i) => { golge(g, x, z + 8, 150, 0.34); fenerF(g, x, z - 172 * 2.5, 2.5, i === 1 ? 0.12 + 0.05 * Math.sin(t * 5) : 0, t, { aci: 0 }); dumanF(g, x, z - 480, 1.4, t + i, 0.8); }); }, NURI); isikHale(ctx, 540, 1290, 170, 0.7, '#ffc870'); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: SS }),
  // kapanış: fenerler yeniden yanıyor
  plan(54.0, 60.2, (u, t) => kamYol(t, [[53.5, 540, 1080, 1.0], [60.2, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    medineDs(ctx, t, k, { v: 'safak' }); isinlar(ctx, 540, 900, 1400, 0.4, t, '#fff0c8'); isikli(ctx, g => { [[DMY, 660, 1730, 98, 2.4], [KZY, 160, 1740, 98, 1.4], [TEY, 405, 1770, 108, 0.3]].forEach(([K, x, z, R, f], i) => { kisiG(g, K, x, z, R, t, f, p => { yuz(p, (t + f) % 3 < 1.6 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 1); p.basEgim = (x < 300 ? 4 : x > 600 ? -4 : 0) + 2 * Math.sin(t + f); if (i === 2) kalpEl(p, gc(t, 55, 55.6)); }); }); const P = kisiG(g, OGY, 560, 1890, 92, t, 0.8, p => { yuz(p, (t + 1) % 3 < 1.6 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 1); p.basEgim = 2 * Math.sin(t); p.elB = [1.15, 1.6]; }); fenerF(g, P.x + 1.15 * P.R, P.y + 1.52 * P.R, 0.6, gc(t, 54.4, 55.2), t); fenerF(g, 95, 1330, 0.6, gc(t, 54.7, 55.5), t); }, NURI); isikTane(ctx, t, 420, 1500, 14, 900, 320, 0.8, '#fff2d0'); guzYel(ctx, t, 8, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.7 } }),
];


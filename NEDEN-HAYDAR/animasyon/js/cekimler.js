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
function kalp(ctx, x, y, s, a, t = 0) { if (a <= 0.01) return; ctx.save(); ctx.translate(x, y); const z = s * (1 + 0.05 * Math.sin(t * 5)); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, z * 5.2, '#ffd08a', 0.62 * a); hale(ctx, 0, 0, z * 2.4, '#ffe6bc', 0.6 * a); ctx.restore(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.moveTo(0, z * 0.95); ctx.bezierCurveTo(-z * 1.5, -z * 0.1, -z * 0.9, -z * 1.15, 0, -z * 0.42); ctx.bezierCurveTo(z * 0.9, -z * 1.15, z * 1.5, -z * 0.1, 0, z * 0.95); const g = ctx.createLinearGradient(0, -z, 0, z); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#ffb9a8'); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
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
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

// yatağın başında bekleyen yakın: önce umutla bakar, sonra başını öne eğer (v)
function ayakta(g, K, x, z, R, t, faz, v, yon = -1) { golge(g, x, z + 4, R * 1.7, 0.4); const p = dur(x, z, R, t, faz, K.cocuk || 1); yuz(p, v > 0.6 ? 'kapali' : 'acik', [yon * 0.7, 0.6], 0.7 + 0.25 * v, 0, 0.1 - 0.3 * v); p.don = yon * 0.35; p.basEgim = yon * (4 + 6 * v); el(p, [-0.34, 1.9], [0.34, 1.9], 46, -46); nefes(p, t); insanCiz(g, K, p, t); return p; }

const BASLIK = { satir: [["Hz. Ali'ye neden", 100], ['HAYDAR DEDİLER?', 108, 1]], y: 190, son: 3.4 };
const KAP = { t0: 128.7, y: 236, satir: [['Aslan yürekliler burada', 78], ['sen de safa katıl', 100, 1]], ren: ['#ff8a92', '#e04a66'], el: 'halkA' };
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
const NURI = { sol: false, a: 0.26, b: 0.26, isik: '#fff4cc', golge: '#4a3260' };
const HLA = ARKA(KARAKTER.halkA), HLB = ARKA(KARAKTER.halkB), HLC = KARAKTER.halkC, HLD = ARKA(KARAKTER.halkD), COC = KARAKTER.cocuk, COB = KARAKTER.cocukB;
const S_HADI = [[14.96, 15.8], [15.9, 17.1]], S_NEO = [[17.46, 18.2], [18.36, 20.9]], S_KORK = [[21.0, 21.8]], S_SENO = [[49.7, 51.05]], S_BABA = [[51.12, 52.25], [52.3, 53.62]];
const cocG = (g, K, x, z, R, t, f, fn) => temel(g, K, dur(x, z, R, t, f, K.cocuk), x, z, R * 1.6 * K.cocuk, t, f, fn);
const sert = (p, bk = [0, 0]) => yuz(p, 'acik', bk, 0.75, 0.9, -0.35);
const ayakH = (g, t, L, o = {}) => safH(g, t, L.map(([x, z, R, i]) => [x, z, R, i, 1]), o);
// tekrarlanan hamle: evre 0…1 arasında kalkış, 1 vuruş
const vurus = (t, T, d = 0.55) => { for (const q of T) if (t > q - 0.28 && t < q + 0.3) return t < q ? yumusak(aralik(t, q - 0.28, q)) : 1 - yumusak(aralik(t, q + 0.09, q + 0.3)); return 0; };

const CEKIMLER = [
  // 1. bin savaşçıya bedel: ortada Amr, iki yanda geri çekilen birlikler
  plan(0, 3.38, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [4.0, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'gun', hurma: 0 }); const h = yumusak(aralik(t, 0.8, 2.8)); isikli(ctx, g => { for (const [d, n, q] of [[-1, 34, 4], [1, 34, 9]]) { g.save(); g.translate(540 + d * (350 + 70 * h), 1610); g.scale(1.75, 1.75); birlikH(g, n, q); g.restore(); } amrH(g, 540, 1830, 136, t, 0.3, p => { sert(p, [0.4 * Math.sin(t * 1.3), 0.3]); p.egim = 1.4 * Math.sin(t * 1.7); p.elA = [-1.05, 1.35]; p.elB = hedef(p, 1, 765, 1280); }, { kilic: [765, 1280, 0.34 + 0.05 * Math.sin(t * 2), 1.12] }); }, NURI); for (const e of [-1, 1]) alcakH(ctx, 540 + e * (350 + 70 * h), 1650, 420, 90, t, h); yakinToz(ctx, t, k, '#fff0cc', 0.36, 14);
  }, { renk: 'gun' }),
  // 2. Mekke sokağında herkesten iri
  plan(3.38, 5.82, (u, t) => kamYol(t, [[3.0, 540, 1080, 1.0], [6.4, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    mekkeH(ctx, t, k); isikli(ctx, g => { [[HLB, 165, 1640, 76, 1], [HLD, 935, 1640, 76, -1]].forEach(([K, x, z, R, s], i) => kisiG(g, K, x, z, R, t, i, p => { yuz(p, 'genis', [0.6 * s, -0.7], 0.8, 0.4, -0.1); p.basEgim = -s * 5; })); amrH(g, 540, 1740, 134, t, 0.3, p => { sert(p, [0, 0.4]); p.egim = 1.4 * Math.sin(t * 1.8); p.elA = [-1.05, 1.35]; p.elB = [1.05, 1.35]; }); cocG(g, COC, 205, 1870, 104, t, 0.8, p => { yuz(p, 'genis', [0.5, -0.8], 0.9, 0.3, -0.1); p.basEgim = -4; }); cocG(g, COB, 880, 1870, 104, t, 1.7, p => { yuz(p, 'genis', [-0.5, -0.8], 0.9, 0.3, -0.1); p.basEgim = 4; }); }, NURI); yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 3. Hz. Ömer zikredilir, Amr zikredilir: aynı boyda iki heybetli insan
  plan(5.82, 8.86, (u, t) => kamYol(t, [[5.4, 540, 1080, 1.0], [7.4, 540, 1070, 1.03], [9.2, 640, 985, 1.24]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'gun' }); const a = yumusak(aralik(t, 6.0, 7.0)); isikli(ctx, g => { kalkan(g, KARAKTER.omer, 290, 1760, 128, t, 1, {}); amrH(g, 775, 1760, 130, t, 0.3, p => { sert(p, [0, 0.2]); p.egim = 1.2 * Math.sin(t * 1.8); p.elA = [-1.05, 1.35]; p.elB = [1.05, 1.35]; }); }, NURI); if (a > 0) { const x0 = 80, x1 = kar(80, 1000, a), y = 672; ctx.save(); ctx.globalAlpha *= 1 - 0.6 * gc(t, 7.7, 8.2); ctx.lineCap = 'round'; for (const [w, c] of [[16, KONTUR], [8, '#f8cc60']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash([34, 26]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); } ctx.setLineDash([]); ctx.restore(); isikHale(ctx, x1, y, 90, 0.8 * (1 - gc(t, 7.0, 7.4)), '#fff0c0'); } yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 4. hendeğin karşısında dar bir yer arıyorlar
  plan(8.86, 11.34, (u, t) => kamYol(t, [[8.4, 520, 1080, 1.02], [11.9, 560, 1060, 1.1]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const h = yumusak(aralik(t, 8.5, 11.0)), x = kar(330, 690, h), f = t * 6 * (1 - 0.9 * gc(t, 10.6, 11.0)), hr = 1 - gc(t, 10.6, 11.0); isikHale(ctx, 760, 1420, 210, 0.5 * gc(t, 10.2, 10.8) * (0.8 + 0.2 * Math.sin(t * 6)), '#ffe0a0'); isikli(ctx, g => { atli(g, KARAKTER.binA, x - 390, 1322, 0.6, 35, f + 1, t, { har: hr, renk: '#8a6a4c', koyu: '#6b4f36', yel: '#3a2618', ortu: '#4a5a6a' }); atli(g, KARAKTER.binB, x - 200, 1318, 0.6, 35, f + 2, t, { har: hr, renk: '#b89a78', koyu: '#94785a', yel: '#5a4430', ortu: '#7a6a44' }); atAmrH(g, x, 1326, 0.72, 43, f, t, { har: hr, kilic: 0 }); ayakH(g, t, [[40, 1880, 112, 1], [1040, 1880, 112, 2]], { bas: -2 }); }, NURI); alcakH(ctx, x - 230, 1330, 560, 54, t, 0.9 * hr); yakinToz(ctx, t, k, '#fff0cc', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 5. atıyla hendeğin üstünden atlıyor
  plan(11.34, 13.04, (u, t) => kamYol(t, [[10.9, 440, 1040, 1.0], [12.0, 520, 1000, 1.03], [13.5, 640, 1040, 1.05]]), (ctx, t, u, k) => {
    hendekYanH(ctx, t, k, 'gun'); const g0 = aralik(t, 10.9, 11.7), v = aralik(t, 11.7, 12.6), g1 = aralik(t, 12.6, 13.6), x = t < 11.7 ? kar(-40, 190, g0) : t < 12.6 ? kar(190, 880, v) : kar(880, 990, Math.sin(g1 * 1.57)), y = 1388 - 4 * 270 * v * (1 - v), a = v > 0 && v < 1 ? kar(-0.32, 0.26, v) : 0; alcakH(ctx, 150, 1394, 330, 100, t, gc(t, 11.6, 11.8) * (1 - gc(t, 12.3, 12.9))); isikli(ctx, g => { g.save(); g.translate(x, y); g.rotate(a * Math.min(1, 4 * v * (1 - v) + 0.4)); atAmrH(g, 0, 0, 1.0, 62, v > 0 && v < 1 ? 1.1 : t * 9, t, { kilic: 1, har: v > 0 && v < 1 ? 1.5 : 1 - g1, golge: v > 0 && v < 1 ? 0 : 1 }); g.restore(); }, NURI); alcakH(ctx, 930, 1400, 520, 130, t, gc(t, 12.55, 12.75) * (1 - 0.5 * gc(t, 12.9, 13.5))); yakinToz(ctx, t, k, '#fff0cc', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 6. sahabeye doğru bağırıyor
  plan(13.04, 14.94, (u, t) => kamYol(t, [[12.6, 540, 1080, 1.0], [15.4, 540, 1055, 1.07]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { const H = atAmrH(g, 570, 1650, 1.36, 82, 0.7, t, { kilic: 1, har: 0.12, yon: -1, bas: 0.06 * Math.sin(t * 2) }); }, NURI); sesH(ctx, 500, 930, t, gc(t, 13.9, 14.2), -1); isikli(ctx, g => ayakH(g, t, [[60, 1800, 104, 0], [1025, 1800, 104, 2], [190, 1960, 122, 3], [905, 1960, 122, 1]], { bas: -3 }), NURI); yakinToz(ctx, t, k, '#fff0cc', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 7. “Hadi gelsenize! Hadi savaşalım!”
  plan(14.94, 17.42, (u, t) => kamYol(t, [[14.5, 540, 1010, 1.0], [18.0, 540, 990, 1.08]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'gun'); isikli(ctx, g => { const s = Math.sin(t * 5.2); atAmrOn(g, 520, 2230, 2.2, 158, 0.6, t, p => { sert(p, [0.1 * s, 0.2]); kon(p, t, S_HADI, -0.3); p.basEgim = 2.4 * s; p.egim = 1.2 * s; p.elA = [-1.6, 0.9 + 0.18 * s]; p.elTipA = 'acik'; p.elAciA = derece(14 * s); p.elB = hedef(p, 1, 845, 1330); }, { yon: -1, kilic: [845, 1330, 0.3 + 0.05 * s, 1.3] }); }, NURI); yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 8. “siz cennete gidiyordunuz da biz cehenneme gidiyorduk?”
  plan(17.42, 20.98, (u, t) => kamYol(t, [[17.0, 540, 1080, 1.0], [21.5, 540, 1060, 1.05]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'gun', hurma: 0 }); const a = yumusak(aralik(t, 18.75, 19.3)), b = yumusak(aralik(t, 19.95, 20.5)); isikli(ctx, g => atAmrOn(g, 540, 1830, 1.34, 92, 0.6, t, p => { yuz(p, 'yari', [b > 0.4 ? 0.6 : a > 0.3 ? -0.6 : 0, -0.3], 0.7, 0.3, 0.5); kon(p, t, S_NEO, 0.3); p.basEgim = 3 * Math.sin(t * 2.6) + 4 * b - 4 * a * (1 - b); p.elA = ara([-1.2, 2.3], [-1.75, 0.2], a * (1 - b)); p.elB = ara([1.2, 2.3], [1.75, 0.2], b); if (a > 0.3 && b < 0.5) p.elTipA = 'acik'; if (b > 0.3) p.elTipB = 'acik'; }), NURI);
    dusBalon(ctx, 268, 590, 212, 200, 440, 1000, a, g => { g.save(); g.beginPath(); g.ellipse(0, 0, 205, 193, 0, 0, 7); g.clip(); g.fillStyle = gradD(g, -200, 200, [[0, '#a8dcf4'], [0.55, '#fff4cc'], [0.56, '#9cce74'], [1, '#5fa050']]); g.fillRect(-230, -210, 460, 420); isikHale(g, 0, -30, 220, 0.9, '#fff6d0'); g.lineCap = 'round'; for (const [x, z, s] of [[-110, 70, 1], [112, 80, 0.9]]) { g.strokeStyle = KONTUR; g.lineWidth = 24 * s; g.beginPath(); g.moveTo(x, z); g.lineTo(x, z - 70 * s); g.stroke(); g.strokeStyle = '#9a6a40'; g.lineWidth = 14 * s; g.stroke(); for (const [X, Y, r] of [[-28, -96, 34], [28, -96, 34], [0, -128, 40]]) { g.beginPath(); g.arc(x + X * s, z + Y * s, r * s, 0, 7); boya(g, '#6cb860', KONTUR, 4); } } g.fillStyle = '#7cc8e8'; g.beginPath(); g.moveTo(-18, 30); g.quadraticCurveTo(10, 90, -60, 200); g.lineTo(70, 200); g.quadraticCurveTo(50, 90, 18, 30); g.closePath(); boya(g, '#7cc8e8', KONTUR, 4); for (const [x, y, c] of [[-150, 130, '#f28aa0'], [-90, 150, '#ffd060'], [120, 140, '#f28aa0'], [160, 110, '#ffffff'], [90, 170, '#ffd060']]) { g.beginPath(); g.arc(x, y, 11, 0, 7); boya(g, c, KONTUR, 3); } g.restore(); });
    dusBalon(ctx, 812, 590, 212, 200, 640, 1000, b, g => { g.save(); g.beginPath(); g.ellipse(0, 0, 205, 193, 0, 0, 7); g.clip(); g.fillStyle = gradD(g, -200, 200, [[0, '#3a1a2c'], [1, '#8a2c2c']]); g.fillRect(-230, -210, 460, 420); for (const [x, s, f] of [[-120, 1.1, 0], [0, 1.35, 1.4], [122, 1.1, 2.6]]) { g.save(); g.translate(x, 200); nefsAlev(g, s, t + f); g.restore(); } g.restore(); }); yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 9. “Korktunuz mu?”
  plan(20.98, 22.08, (u, t) => kamYol(t, [[20.5, 540, 1000, 1.0], [22.7, 540, 985, 1.06]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'gun'); isikli(ctx, g => amrH(g, 540, 2420, 214, t, 0.3, p => { const s = Math.sin(t * 6); yuz(p, 'yari', [0, 0.3], 0.7, 0.2, 0.7); kon(p, t, S_KORK, 0.5); p.basEgim = 6 + 2 * s; p.egim = 2; p.elA = [-1.05, 1.6]; p.elB = [1.05, 1.6]; }), NURI); yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 10. oturan sahabenin arasından Hz. Ali kalkıyor
  plan(22.08, 25.04, (u, t) => kamYol(t, [[21.6, 540, 1080, 1.0], [25.6, 500, 1040, 1.1]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const v = yumusak(aralik(t, 22.5, 23.4)), n = gc(t, 23.2, 23.9); isinlar(ctx, 400, 560, 1300, 0.5 * n, t, '#fff0c8'); isikli(ctx, g => { atAmrH(g, 860, 1560, 0.74, 45, 0.6, t, { kilic: 1, har: 0.1, yon: -1 }); safH(g, t, [[110, 1650, 84, 2], [690, 1690, 86, 1], [975, 1700, 86, 0]], { bas: 5 }); aliH(g, 400, 1770, 120, t, { v, nur: 0.4 + 0.8 * n, basEgim: -2 }); safH(g, t + 2, [[130, 1890, 106, 3], [690, 1900, 106, 0], [960, 1890, 104, 2]], { bas: 5 }); }, NURI); isikTane(ctx, t, 400, 1600, 16, 1000, 260, n, '#fff2c8'); yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 11. “İclis yâ Ali”: yalnız çadırdan taşan nur; Hz. Ali oturuyor
  plan(25.04, 28.46, (u, t) => kamYol(t, [[24.6, 540, 1080, 1.0], [29.0, 520, 1060, 1.07]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'gun' }); const s = 0.14 * Math.abs(Math.sin(t * 4.6)), v = 1 - yumusak(aralik(t, 27.3, 28.2)); nurCadir(ctx, 330, 1560, 0.98, t, 0.8 + s); isikAkis(ctx, t, [400, 1430], [740, 1120], 90, 12, 0.7 * v); isikli(ctx, g => aliH(g, 800, 1770, 110, t, { v, basEgim: 6, nur: 0.7 }), NURI); yakinToz(ctx, t, k, '#fff0cc', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 12. Amr tekrar bağırıyor
  plan(28.46, 29.88, (u, t) => kamYol(t, [[28.0, 540, 1080, 1.0], [30.5, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); isikli(ctx, g => atAmrH(g, 500, 1750, 1.74, 104, t * 5, t, { kilic: 1, har: 0.45, yon: 1, bak: [0.5, 0.1] }), NURI); sesH(ctx, 590, 860, t, 1, 1); alcakH(ctx, 470, 1800, 820, 90, t, 0.95); yakinToz(ctx, t, k, '#fff0cc', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 13. bir daha, bir daha; üçüncüsünde: her kalkışta bir ışık yanar
  plan(29.88, 32.46, (u, t) => kamYol(t, [[29.4, 540, 1080, 1.0], [33.0, 540, 1040, 1.09]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'gun' }); const y1 = yumusak(aralik(t, 30.45, 30.85)), i1 = yumusak(aralik(t, 30.9, 31.15)), y2 = yumusak(aralik(t, 31.15, 31.5)), i2 = yumusak(aralik(t, 31.52, 31.72)), y3 = yumusak(aralik(t, 31.72, 32.25)), v = Math.min(1, 0.42 * y1 * (1 - i1) + 0.62 * y2 * (1 - i2) + y3), n = gc(t, 31.9, 32.4); isinlar(ctx, 540, 560, 1300, 0.5 * n, t, '#fff0c8'); for (const [x, y, t0] of [[300, 640, 30.65], [540, 540, 31.3], [780, 640, 31.9]]) yildizH(ctx, x, y, 0.95, t, gc(t, t0, t0 + 0.3)); isikli(ctx, g => { safH(g, t, [[130, 1700, 90, 1], [950, 1700, 90, 3]], { bas: 4 }); aliH(g, 540, 1780, 126, t, { v, nur: 0.5 + 0.6 * n }); }, NURI); isikTane(ctx, t, 540, 1600, 16, 1000, 260, n, '#fff2c8'); yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 14. saygıyla izin istiyor
  plan(32.46, 36.48, (u, t) => kamYol(t, [[32.0, 540, 1080, 1.0], [37.0, 560, 1040, 1.1]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'gun' }); const b = 9 * gc(t, 33.6, 34.4), n = gc(t, 35.2, 35.8); nurCadir(ctx, 330, 1500, 0.84, t, 0.9); isikAkis(ctx, t, [690, 1090], [360, 1330], 120, 14, 0.8 * n); isikli(ctx, g => { safH(g, t, [[965, 1640, 80, 1]], { bas: 4 }); aliH(g, 730, 1800, 128, t, { basEgim: b, egim: 0.2 * b, nur: 0.7 + 0.4 * n }); }, NURI); isikTane(ctx, t, 730, 1600, 12, 900, 240, n, '#fff2c8'); yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 15. Efendimiz ellerini açıyor: nur göğe yükselir
  plan(36.48, 38.22, (u, t) => kamYol(t, [[36.0, 540, 1080, 1.0], [38.8, 540, 1020, 1.07]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'aksam' }); const n = yumusak(aralik(t, 36.6, 37.7)); nurCadir(ctx, 540, 1580, 1.06, t, 1); isikSutun(ctx, 540, 1430, 1500, 0.95 * n, t); isinlar(ctx, 540, 260, 1500, 0.5 * n, t, '#fff0c8'); isikHale(ctx, 540, 380, 620 * n, 0.7 * n, '#fff4d0'); isikli(ctx, g => safH(g, t, [[150, 1850, 104, 1], [540, 1890, 104, 2], [930, 1850, 104, 0]], { bas: 6 }), IGA); isikTane(ctx, t, 540, 1450, 24, 1400, 260, n, '#fff6d8'); yakinToz(ctx, t, k, '#ffe6b8', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 16. Uhud'da Hamza: güller içinde bir kılıç
  plan(38.22, 39.74, (u, t) => kamYol(t, [[37.8, 540, 1080, 1.0], [40.3, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    uhudH(ctx, t, k, 'aksam'); const a = gc(t, 38.5, 39.1), h = yumusak(aralik(t, 38.7, 39.9)); yildizH(ctx, 540, kar(1000, 480, h), kar(0.5, 1.1, h), t, a); sehitH(ctx, 540, 1410, 1.4, t, 0.4 + 0.6 * a); isikTane(ctx, t, 540, 1500, 16, 1000, 320, a, '#fff2c8'); yakinToz(ctx, t, k, '#ffe0b0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 17. “şimdi Ali'm dönsün”
  plan(39.74, 41.22, (u, t) => kamYol(t, [[39.3, 540, 1080, 1.0], [41.8, 540, 1050, 1.07]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'aksam' }); const a = gc(t, 39.8, 40.5); isinlar(ctx, 540, -40, 1700, 0.5 * a, t, '#fff0c8'); isikli(ctx, g => aliH(g, 540, 1760, 124, t, { nur: 1 }), IGA); kubbeH(ctx, 540, 1770, 330, 1090, t, 0.95 * a); isikTane(ctx, t, 540, 1650, 18, 1200, 300, a, '#fff6d8'); yakinToz(ctx, t, k, '#ffe6b8', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 18. bir gidiyor; Amr onu tanıyor
  plan(41.22, 44.0, (u, t) => kamYol(t, [[40.8, 540, 1080, 1.0], [44.5, 560, 1040, 1.1]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const h = yumusak(aralik(t, 41.0, 43.4)), y = h < 0.97 ? 1 : 0; isikli(ctx, g => { atAmrOn(g, 770, 1560, 0.98, 68, 0.6, t, p => { const s = gc(t, 42.7, 43.0); yuz(p, s > 0.5 ? 'genis' : 'acik', [-0.7, 0.3], 0.8, 0.8 - 0.6 * s, -0.3); p.don = -0.25; p.basEgim = -3 * s; }, { yon: -1 }); ayakH(g, t, [[60, 1760, 92, 0]], { bas: -2 }); aliH(g, kar(300, 360, h), kar(1880, 1760, h), kar(130, 112, h), t, { yuru: y, zirh: 1, kilic: 2.7, elB: [1.15, 2.75], nur: 0.9 }); ayakH(g, t + 2, [[1030, 1890, 112, 1]], { bas: -2 }); }, NURI); yakinToz(ctx, t, k, '#fff0cc', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 19. ve korkuyor
  plan(44.0, 45.94, (u, t) => kamYol(t, [[43.6, 540, 1010, 1.0], [46.5, 540, 980, 1.1]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'gun'); const q = gc(t, 44.1, 44.6), s = Math.sin(t * 24) * q, d = aralik(t, 44.7, 45.8); isikli(ctx, g => { const p0 = atAmrOn(g, 540 + 1.6 * s, 2290, 2.24, 166, 0.6, t, p => { yuz(p, 'genis', [-0.5, 0.3], 1.1, 0, -0.5); p.basEgim = -3 * q; p.egim = 2.5 * q; p.elA = [-0.75, 1.5]; p.elB = [0.75, 1.5]; }, { yon: -1 }); const X = p0.x + 0.72 * 166, Y = p0.y - 1.55 * 166; terH(g, X, kar(Y, Y + 120, d * d), 1.05, gc(t, 44.6, 44.8) * (1 - gc(d, 0.85, 1))); terH(g, X - 250, kar(Y + 30, Y + 130, Math.pow(aralik(t, 45.0, 46.2), 2)), 0.85, gc(t, 44.95, 45.15)); }, NURI); isikHale(ctx, -40, 1100, 620, 0.5 * q, '#fff0c0'); yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 20. genç ama çok ciddi bir kahraman
  plan(45.94, 49.14, (u, t) => kamYol(t, [[45.5, 540, 1080, 1.0], [49.7, 540, 1030, 1.13]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'safak' }); const n = gc(t, 47.8, 48.6); isinlar(ctx, 540, 820, 1500, 0.5 + 0.3 * n, t, '#fff0c8'); isikHale(ctx, 540, 1000, 640, 0.5 + 0.2 * n, '#fff0c0'); isikli(ctx, g => aliH(g, 540, 1750, 132, t, { zirh: 1, kilic: 2.9, elB: [1.1, 2.8], nur: 1 + 0.3 * n }), NURI); for (const e of [-1, 1]) alcakH(ctx, 540 + e * (430 + 20 * Math.sin(t * 0.8)), 1800, 460, 84, t + e, 0.8); isikTane(ctx, t, 540, 1550, 20, 1200, 360, n, '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.42, 18);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 21. “Sen Ebû Tâlib'in oğlusun”
  plan(49.14, 51.1, (u, t) => kamYol(t, [[48.7, 540, 1040, 1.0], [51.7, 530, 1020, 1.07]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'gun'); isikli(ctx, g => { atAmrOn(g, 350, 2000, 1.7, 122, 0.6, t, p => { yuz(p, 'acik', [0.6, 0.3], 0.8, 0.3, -0.1); kon(p, t, S_SENO, -0.1); p.don = 0.25; p.basEgim = 3 * Math.sin(t * 2.4); p.elB = ara([1.2, 2.3], [1.75, 0.95], gc(t, 49.5, 49.9)); p.elTipB = 'isaret'; }, { yon: -1 }); aliH(g, 900, 2170, 150, t, { zirh: 1, nur: 0.9 }); }, NURI); yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 22. “Babanla bir hukukum vardı; sen git, başkası gelsin”
  plan(51.1, 53.9, (u, t) => kamYol(t, [[50.7, 540, 1080, 1.0], [54.5, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const a = yumusak(aralik(t, 51.15, 51.65)), w = gc(t, 52.5, 52.8), s = Math.sin(t * 6.4); isikli(ctx, g => atAmrOn(g, 420, 1840, 1.34, 98, 0.6, t, p => { yuz(p, w > 0.5 ? 'acik' : 'yari', [0.5, w > 0.5 ? 0.3 : -0.5], 0.8, 0.1, 0.1); kon(p, t, S_BABA, 0); p.don = 0.2; p.basEgim = 3 * Math.sin(t * 2); p.elB = ara([1.2, 2.3], [1.95, 0.7 + 0.12 * s], w); p.elTipB = 'acik'; p.elAciB = derece(20 * s * w); }, { yon: -1 }), NURI);
    dusBalon(ctx, 690, 530, 320, 226, 500, 960, a, g => { g.save(); g.beginPath(); g.ellipse(0, 0, 312, 218, 0, 0, 7); g.clip(); g.fillStyle = gradD(g, -230, 230, [[0, '#f2a86a'], [0.62, '#ffe0a8'], [0.63, '#d8a468'], [1, '#b07a4c']]); g.fillRect(-340, -240, 680, 480); isikHale(g, 0, 30, 150, 0.9, '#fff4cc'); for (const [X, H, q] of [[-232, 330, '#d8b083'], [236, 380, '#cfa27a']]) { g.save(); g.translate(X, 62); g.scale(0.48, 0.48); evH(g, 0, 0, 270, H, q); g.restore(); } for (const [K, x, e] of [[KARAKTER.ebu, -58, [0.95, 1.1]], [KARAKTER.amr, 62, [1.0, 2.9]]]) arkaKisi(g, K, { x, zemin: 200, R: 42, faz: 0, har: 0, elA: x > 0 ? [-0.95, 1.1] : [-1, 2.9], elB: e, basEgim: 2 * Math.sin(t * 1.4 + x) }, t); g.restore(); }); yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 23. “Konuşmayı bırak, işimizi yapalım”
  plan(53.9, 56.56, (u, t) => kamYol(t, [[53.5, 540, 1080, 1.0], [57.1, 520, 1040, 1.1]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const q = yumusak(aralik(t, 54.5, 55.3)), s = gc(t, 55.0, 55.4); isinlar(ctx, 420, 700, 1200, 0.5 * q, t, '#fff0c8'); isikli(ctx, g => { atAmrOn(g, 850, 1570, 0.98, 68, 0.6, t, p => { yuz(p, s > 0.5 ? 'genis' : 'yari', [-0.7, 0.2], 0.8, 0.4, -0.3); p.don = -0.25; p.egim = 2 * s; }, { yon: -1 }); aliH(g, 360, 1790, 128, t, { zirh: 1, elB: ara([1.2, 2.7], [1.62, 0.15], q), kilic: kar(2.75, 0.12, q) + 0.02 * Math.sin(t * 2), nur: 0.8 + 0.4 * q }); }, NURI); isikTane(ctx, t, 360, 1600, 14, 1000, 240, q, '#fff2c8'); yakinToz(ctx, t, k, '#fff0cc', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 24. Amr sinirleniyor; kahramanlık onda da var
  plan(56.56, 59.88, (u, t) => kamYol(t, [[56.1, 540, 1010, 1.0], [60.4, 540, 985, 1.09]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'gun'); const q = yumusak(aralik(t, 56.6, 57.5)), g1 = gc(t, 58.1, 58.7); kararti(ctx, 0.16 * q, '120,20,20'); isikli(ctx, g => { const s = Math.sin(t * 22) * q * (1 - 0.7 * g1); atAmrOn(g, 540 + 2.2 * s, 2290, 2.24, 166, 0.6, t, p => { yuz(p, 'acik', [0, 0.1], 0.6, 1, -0.7); p.basEgim = 1.2 * s - 3 * g1; p.elA = ara([-1.0, 1.7], [-1.05, 1.35], g1); p.elB = ara([1.25, 2.1], [0.35, 1.25], g1); p.elTipA = p.elTipB = 'yumruk'; }, { yon: -1, K: kizar(KARAKTER.amr, q) }); }, NURI); ofkeBulut(ctx, 250, 470, 0.86, t, q, 0); ofkeBulut(ctx, 850, 500, 0.7, t + 1, q, 0); yakinToz(ctx, t, k, '#ffd8b0', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 25. attan iniyor; at yalnız tozun içinde kaybolur
  plan(59.88, 63.1, (u, t) => kamYol(t, [[59.4, 540, 1080, 1.0], [63.7, 540, 1055, 1.07]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const v = aralik(t, 59.95, 60.6), q = yumusak(aralik(t, 60.9, 61.5)), w = yumusak(aralik(t, 61.6, 61.85)), d = gc(t, 61.5, 61.95), sm = gc(t, 62.35, 62.65); isikli(ctx, g => { if (d < 1) atIs(g, 770, 1650, 1.24, 0.6, { renk: '#4a3a3c', koyu: '#352a2e', yel: '#1e1618', ortu: '#8a2c34', yon: 1, har: 0, bas: 0.05 * Math.sin(t * 1.4) }); const x = kar(740, 330, yumusak(v)), z = kar(1490, 1740, v) - 4 * 120 * v * (1 - v), X = kar(kar(x + 1.4 * 124, x + 1.55 * 124, q), x + 1.9 * 124, w), Y = kar(kar(z - 3.4 * 124, z - 6.4 * 124, q), z - 3.2 * 124, w), A = kar(kar(0.4, -0.35, q), 1.35, w); amrH(g, x, z, 124, t, 0.3, p => { if (sm > 0.5) yuz(p, 'yari', [0, 0.2], 0.7, 0.3, 0.6); else yuz(p, 'acik', [0.6, 0.4], 0.6, 1, -0.6); p.don = 0.25 * (1 - sm); p.egim = 4 * w * (1 - sm); p.basEgim = 4 * sm; p.elB = hedef(p, 1, X, Y); }, { K: kizar(KARAKTER.amr, 0.7 * (1 - 0.6 * sm)), kilic: [X, Y, A, 1.0], pel: v > 0 && v < 1 ? 0 : 1 }); }, NURI); savurH(ctx, 560, 1340, 290, 4.1, 6.9, aralik(t, 61.6, 62.1)); alcakH(ctx, 330, 1775, 520, 100, t, gc(t, 60.5, 60.65) * (1 - gc(t, 60.9, 61.4))); tozH(ctx, 800, 1710, 700 * (0.5 + 0.5 * d), 660 * (0.45 + 0.55 * d), t, d, 'gun', 30); yakinToz(ctx, t, k, '#fff0cc', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 26. Hz. Ali'nin hamleleri
  plan(63.1, 65.62, (u, t) => kamYol(t, [[62.7, 540, 1080, 1.0], [66.2, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const T = [63.95, 64.55, 65.15], q = vurus(t, T), son = T.filter(x => x <= t).pop() || -9, e = aralik(t, son, son + 0.4); isikli(ctx, g => { const R = 118, x = 740 + 14 * (e < 1 ? Math.sin(e * 3.14) : 0); amrH(g, x, 1700, 124, t, 0.3, p => { yuz(p, e < 0.7 ? 'genis' : 'acik', [-0.6, 0.1], 0.9, 0.9, -0.5); p.don = -0.3; p.egim = 3 * Math.sin(Math.min(1, e) * 3.14); p.elA = [-1.2, 1.5]; p.elB = hedef(p, 1, 935, 1240); }, { kilic: [935, 1240, 0.3, 1.0] }); kalkanH(g, x - 128, 1220, 128, -0.1 + 0.1 * (1 - Math.min(1, e))); elCiz(g, KARAKTER.amr, 124, [x - 84, 1240], -1, 'yumruk', t, 0); aliH(g, 296 + 34 * q, 1800, 124, t, { zirh: 1, elB: ara([1.5, 0.2], [1.75, 0.95], q), kilic: kar(-0.25, 0.95, q), egim: 5 * q, nur: 0.9 }); }, NURI); T.forEach((x, i) => { savurH(ctx, 480, 1200, 270, -2.3 + 0.2 * i, 0.2, aralik(t, x - 0.2, x + 0.2)); kivilcimH(ctx, 600, 1160 + 40 * (i - 1), 0.9, aralik(t, x, x + 0.38)); }); alcakH(ctx, 540, 1860, 1240, 170, t, gc(t, 63.6, 65.0)); yakinToz(ctx, t, k, '#fff0cc', 0.4, 16);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 27. sahabe izleyemiyor
  plan(65.62, 68.1, (u, t) => kamYol(t, [[65.2, 540, 1080, 1.0], [68.7, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); tozH(ctx, 540, 1560, 940, 820, t, 1, 'gun', 42); pariltiH(ctx, 540, 1540, 820, 700, t, 0.8); const e = gc(t, 66.2, 66.7); isikli(ctx, g => { ayakH(g, t, [[330, 1800, 92, 1], [750, 1800, 92, 3]], { bas: -2 }); [[120, 1890, 112, 0, 1], [540, 1910, 114, 2, -1], [960, 1890, 112, 1, -1]].forEach(([x, z, R, i, s], j) => kalkan(g, SHB()[i], x, z, R, t + j, 1, { basEgim: s * 4 * Math.sin(t * 1.3 + j), elB: s > 0 ? ara([1.02, 2.9], [0.82, -1.0], e) : [1.02, 2.9], elA: s < 0 ? ara([-1.02, 2.9], [-0.82, -1.0], e) : [-1.02, 2.9] })); }, NURI); yakinToz(ctx, t, k, '#fff0cc', 0.44, 20);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 28. hızlı hamleler: iki kılıç
  plan(68.1, 70.92, (u, t) => kamYol(t, [[67.7, 540, 1080, 1.0], [71.5, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'gun'); tozH(ctx, 540, 1960, 1500, 1500, t, 0.94, 'gun', 40); const T = [68.45, 69.0, 69.55, 70.1, 70.65], q = vurus(t, T), Y5 = [0, -90, 70, -40, 40], i = T.filter(x => x - 0.3 <= t).length - 1, y0 = 950 + Y5.reduce((s, y, j) => j ? s + (y - Y5[j - 1]) * yumusak(aralik(t, T[j] - 0.4, T[j] - 0.05)) : s, 0), yn = i % 2 ? -1 : 1; isikli(ctx, g => { kilicH(g, kar(150, 330, q), y0 + 420 + 60 * (1 - q), 1.9, kar(-0.5, 0.44, q), t); elCiz(g, KARAKTER.ali, 128, [kar(150, 330, q), y0 + 432 + 60 * (1 - q)], 1, 'yumruk', t, 0); kilicH(g, kar(930, 750, q), y0 + 420 + 60 * (1 - q), 1.9, kar(0.5, -0.44, q), t + 1, '#b8bcc4'); elCiz(g, KARAKTER.amr, 134, [kar(930, 750, q), y0 + 432 + 60 * (1 - q)], -1, 'yumruk', t, 0); }, NURI); T.forEach((x, j) => { savurH(ctx, 540, 900, 380, j % 2 ? -0.3 : -2.8, j % 2 ? -2.6 : -0.4, aralik(t, x - 0.22, x + 0.16)); kivilcimH(ctx, 540, 925 + Y5[j], 1.25, aralik(t, x, x + 0.36)); }); yakinToz(ctx, t, k, '#fff0cc', 0.6, 28);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 29. toz toprak içinde; kimse göremiyor
  plan(70.92, 75.28, (u, t) => kamYol(t, [[70.5, 540, 1080, 1.0], [75.9, 540, 1045, 1.1]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const p = gc(t, 73.6, 74.4), s = Math.sin(t * 7); tozH(ctx, 540, 1700, 1040, 1000, t, 1, 'gun', 46); gorun(ctx, 0.72 * (1 - p), c => { c.save(); c.translate(540, 1560); c.fillStyle = '#6a4438'; for (const d of [-1, 1]) { c.save(); c.translate(d * (170 - 20 * s * d), 0); c.scale(d, 1); c.beginPath(); c.arc(0, -470, 62, 0, 7); c.fill(); c.beginPath(); c.moveTo(-70, -400); c.quadraticCurveTo(0, -430, 70, -400); c.lineTo(110, 0); c.lineTo(-110, 0); c.closePath(); c.fill(); c.strokeStyle = '#6a4438'; c.lineCap = 'round'; c.lineWidth = 40; c.beginPath(); c.moveTo(-60, -370); c.lineTo(-130, -330 - 40 * s * d); c.stroke(); c.lineWidth = 16; c.beginPath(); c.moveTo(-130, -330 - 40 * s * d); c.lineTo(-190 - 30 * s, -520 - 50 * s * d); c.stroke(); c.restore(); } c.restore(); }); tozH(ctx, 540, 1660, 900, 560, t + 3, 0.3 + 0.7 * p, 'gun', 26); pariltiH(ctx, 540, 1620, 840, 860, t, 1); isikli(ctx, g => { ayakH(g, t, [[150, 1890, 112, 2], [930, 1890, 112, 0]], { bas: 3 * Math.sin(t * 1.6) }); if (p > 0) ayakH(g, t + 1, [[540, kar(2200, 1930, p), 118, 1]], { bas: 5 * Math.sin(t * 1.8) }); }, NURI); yakinToz(ctx, t, k, '#fff0cc', 0.55, 26);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 30. Hz. Ali tozun içinden çıkıyor
  plan(75.28, 78.96, (u, t) => kamYol(t, [[74.8, 520, 1080, 1.0], [79.5, 580, 1050, 1.08]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const c1 = yumusak(aralik(t, 75.9, 77.7)), n = gc(t, 77.4, 78.1); isikHale(ctx, 800, 1150, 460, 0.5 * n, '#fff0c8'); isikli(ctx, g => aliH(g, kar(230, 800, c1), kar(1690, 1770, c1), kar(108, 120, c1), t, { yuru: c1 > 0.02 && c1 < 0.98 ? 1 : 0, zirh: 1, kilic: 2.8, elB: [1.15, 2.75], nur: 0.6 + 0.5 * n }), NURI); tozH(ctx, 130, 1700, 700, 860, t, 1, 'gun', 36); pariltiH(ctx, 150, 1700, 460, 700, t, 0.3 * (1 - n)); isikTane(ctx, t, 800, 1500, 12, 800, 200, n, '#fff2c8'); isikli(ctx, g => ayakH(g, t, [[210, 2010, 118, 3]], { bas: 4 * gc(t, 77.0, 77.6) }), NURI); yakinToz(ctx, t, k, '#fff0cc', 0.44, 18);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 31. birkaç süre düşünüyor
  plan(78.96, 81.06, (u, t) => kamYol(t, [[78.5, 540, 1080, 1.0], [81.6, 540, 1050, 1.07]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const a = yumusak(aralik(t, 79.1, 79.6)), s = Math.sin(t * 2.2); isikHale(ctx, 400, 1050, 520, 0.5, '#fff0c8'); isikli(ctx, g => aliH(g, 400, 1800, 132, t, { zirh: 1, kilic: 2.9, elB: [1.1, 2.8], basEgim: 8 + 1.2 * s, egim: 0.8 * s, nur: 0.9 }), NURI); dusBalon(ctx, 760, 500, 214, 178, 500, 800, a, g => { isikHale(g, 0, 0, 170, 0.8, '#ffe6a8'); g.save(); const z = 1 + 0.05 * Math.sin(t * 5); g.scale(z, z); kalpY(g, 84); boya(g, '#e8707c', KONTUR, 7); g.restore(); }); tozH(ctx, -40, 1720, 330, 520, t, 0.8, 'gun', 16); yakinToz(ctx, t, k, '#fff0cc', 0.4, 16);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 32. tekrar tozun içine giriyor
  plan(81.06, 83.6, (u, t) => kamYol(t, [[80.6, 540, 1080, 1.0], [84.2, 540, 1050, 1.09]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const h = yumusak(aralik(t, 81.1, 83.2)), g1 = gc(t, 82.7, 83.5); tozH(ctx, 540, 1640, 1000, 980, t, 1, 'gun', 44); isikHale(ctx, 540, kar(1100, 1200, h), 420, 0.55, '#fff0c8'); isikli(ctx, g => aliH(g, 540, kar(1890, 1640, h), kar(136, 86, h), t, { yuru: h < 0.98 ? 1 : 0, zirh: 1, kilic: 2.8, elB: [1.15, 2.75], nur: 1 }), NURI); tozH(ctx, 540, 1680, 760, 760, t + 2, 0.92 * g1, 'gun', 30); isikli(ctx, g => ayakH(g, t, [[110, 1880, 108, 1], [970, 1880, 108, 2]], { bas: -3 }), NURI); yakinToz(ctx, t, k, '#fff0cc', 0.5, 20);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 33. içeriden tek bir ses
  plan(83.6, 86.88, (u, t) => kamYol(t, [[83.2, 540, 1080, 1.0], [87.4, 540, 1045, 1.08]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); tozH(ctx, 540, 1600, 1000, 900, t, 1, 'gun', 44); const q = gc(t, 84.65, 85.0); isikHale(ctx, 540, 850, 620 * q, 0.95 * q, '#fff4cc'); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 4; i++) { const v = (t - 84.7) * 0.6 - i * 0.17; if (v <= 0 || v >= 1) continue; ctx.strokeStyle = rgba('#fff6d8', 0.95 * (1 - v)); ctx.lineWidth = 22 * (1 - v) + 4; ctx.beginPath(); ctx.arc(540, 850, 60 + 620 * v, 0, 7); ctx.stroke(); } ctx.restore(); const b = gc(t, 86.0, 86.5); isikli(ctx, g => { [[170, 1910, 122, 3, 1], [540, 1940, 124, 0, 0], [910, 1910, 122, 1, -1]].forEach(([x, z, R, i, s], j) => kalkan(g, SHB()[i], x, z, R, t + j, 1, { basEgim: s * 9 * b - 3 * q * (1 - b), egim: s * 1.6 * b })); }, NURI); yakinToz(ctx, t, k, '#fff0cc', 0.5, 20);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 34. toz çekiliyor; ayakta kalan Hz. Ali
  plan(86.88, 88.76, (u, t) => kamYol(t, [[86.4, 540, 1080, 1.0], [89.3, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'gun' }); const d = 1 - 0.86 * gc(t, 86.9, 88.0); isinlar(ctx, 540, 900, 1300, 0.6 * (1 - d), t, '#fff0c8'); isikHale(ctx, 540, 1080, 560, 0.6, '#fff0c8'); isikli(ctx, g => aliH(g, 540, 1650, 98, t, { zirh: 1, kilic: 2.9, elB: [1.1, 2.8], nur: 1.2 }), NURI); tozH(ctx, 540, 1700, 1000 * (1.2 - 0.2 * d), 940, t, aralik(d, 0.14, 1), 'gun', 42); alcakH(ctx, 540, 1690, 820, 90, t, 1 - d); isikli(ctx, g => ayakH(g, t, [[130, 1890, 112, 0], [950, 1890, 112, 3]], { bas: -3 }), NURI); isikTane(ctx, t, 540, 1500, 16, 1000, 360, 1 - d, '#fff2c8'); yakinToz(ctx, t, k, '#fff0cc', 0.46, 18);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 35. kafada bir muamma
  plan(88.76, 90.82, (u, t) => kamYol(t, [[88.3, 540, 1080, 1.0], [91.4, 540, 1055, 1.06]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'gun' }); const a = yumusak(aralik(t, 89.2, 89.8)), s = Math.sin(t * 5); isikli(ctx, g => { [[250, 1810, 128, 1, 1], [820, 1810, 128, 2, -1]].forEach(([x, z, R, i, q], j) => kalkan(g, SHB()[i], x, z, R, t + j, 1, { basEgim: q * 7 + 1.4 * Math.sin(t * 1.5 + j), elB: q > 0 ? ara([1.02, 2.9], [0.72, -1.35 + 0.08 * s], a) : [1.02, 2.9] })); }, NURI); dusBalon(ctx, 540, 500, 210, 190, 420, 800, a, g => yaziH(g, '?', 0, 10, 250, 1, t)); yakinToz(ctx, t, k, '#fff0cc', 0.34, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 36. hurmalıkta Hz. Ali'ye soruyorlar
  plan(90.82, 92.84, (u, t) => kamYol(t, [[90.4, 540, 1080, 1.0], [93.4, 540, 1060, 1.05]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'aksam' }); const h = yumusak(aralik(t, 90.7, 92.2)); isikli(ctx, g => { kilimH(g, 400, 1730, 700, 90); aliH(g, 330, 1760, 118, t, { v: 0, nur: 0.9 }); safH(g, t, [[640, 1740, 100, 3]], { bas: -3 }); arkaKisi(g, KARAKTER.shB, { x: kar(1050, 880, h), zemin: kar(1830, 1800, h), R: 112, faz: t * 3, har: h < 0.97 ? 0.4 : 0, elA: ara([-1.02, 2.9], [-1.5, 1.1], gc(t, 92.0, 92.5)), elB: [1.02, 2.9], basEgim: -5 }, t); }, IGA); isikHale(ctx, 330, 1250, 420, 0.4, '#fff0c0'); yakinToz(ctx, t, k, '#ffe0b0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 37. “neden geri çıktın, geri girdin?”: kumdaki ayak izleri
  plan(92.84, 96.76, (u, t) => kamYol(t, [[92.4, 540, 1080, 1.0], [97.3, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'aksam', hurma: 0 }); const L = [], N = 7; for (let i = 0; i < N; i++) { const q = i / (N - 1); L.push([kar(380, 130, Math.sin(q * 1.57)), kar(1350, 1735, q), Math.PI - 0.5 * (1 - q)]); } L.push([270, 1830, 2.2], [440, 1868, 1.7], [630, 1868, 1.45], [800, 1830, 0.95]); for (let i = 0; i < N; i++) { const q = i / (N - 1); L.push([kar(940, 690, 1 - Math.cos(q * 1.57)), kar(1735, 1350, q), -0.5 * q]); } const n = t < 96.0 ? 10 * yumusak(aralik(t, 93.4, 96.0)) : 10 + 8.2 * yumusak(aralik(t, 96.0, 96.85)); izH(ctx, L, n); const m = Math.max(0, Math.min(L.length - 1, Math.floor(n))); if (n > 0.2 && n < 18) isikHale(ctx, L[m][0], L[m][1], 130, 0.7, '#fff0c0'); tozH(ctx, 540, 1250, 860, 640, t, 1, 'aksam', 40); alcakH(ctx, 540, 1390, 1000, 210, t, 1, 'aksam'); pariltiH(ctx, 540, 1180, 660, 460, t, 0.35); yakinToz(ctx, t, k, '#ffe0b0', 0.44, 18);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 38. tam vuracağı anda
  plan(96.76, 99.92, (u, t) => kamYol(t, [[96.3, 540, 1070, 1.0], [98.7, 540, 1060, 1.05], [100.5, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); const q = yumusak(aralik(t, 97.0, 97.8)), p1 = gc(t, 98.7, 98.95), tt = Math.min(t, 98.9); tozH(ctx, 540, 1520, 1250, 420, tt, 0.8, 'aksam', 30); isikli(ctx, g => { amrDizH(g, 330, 1720, 128, tt, 0.3, p => { yuz(p, p1 > 0.5 ? 'acik' : 'yari', [0.7, -0.5], 0.7, 0.9, -0.5); p.don = 0.3; p.basEgim = 6 + 5 * p1; p.agiz = { acik: 0.22 * p1 * (1 - gc(t, 99.2, 99.4)), gulum: -0.4 }; p.elA = [-1.4, 2.3]; p.elB = [1.3, 2.4]; }); kalkanH(g, 92, 1770, 80, -0.5); aliH(g, 780, 1810, 126, tt, { zirh: 1, elB: ara([1.2, 2.6], [1.45, -0.5], q), kilic: kar(2.7, -0.55, q) + (t > 98.9 ? 0.012 * Math.sin(t * 40) : 0), basEgim: 4 * p1 }); }, IGA); if (p1 > 0 && t < 99.7) { const v = aralik(t, 98.85, 99.35); for (let i = 0; i < 7; i++) { ctx.save(); ctx.globalAlpha *= 1 - v; ctx.fillStyle = '#e4f2ff'; ctx.beginPath(); ctx.arc(440 + (60 + 24 * i) * v, 1160 - 50 * Math.sin(Math.PI * v * 0.7) + (i % 3 - 1) * 16 * v, 6 + (i % 3) * 2, 0, 7); ctx.fill(); ctx.restore(); } } kararti(ctx, 0.3 * gc(t, 98.85, 99.2), '40,16,40'); isikHale(ctx, 780, 1000, 460, 0.5 * gc(t, 98.9, 99.3), '#fff0c8'); yakinToz(ctx, tt, k, '#ffd0a0', 0.4, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 39. dışarı çıktı, nefsine baktı: kalbi bir ayna
  plan(99.92, 103.74, (u, t) => kamYol(t, [[99.5, 540, 1080, 1.0], [104.3, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'aksam' }); const a = yumusak(aralik(t, 100.6, 101.3)), tr = aralik(t, 101.7, 103.4); isikAkis(ctx, t, [330, 1230], [690, 930], 60, 12, 0.8 * a); kalpH(ctx, 730, 780, 178, t, { a, tar: tr, al: 0.5 * gc(t, 102.5, 103.4) }); isikli(ctx, g => aliH(g, 300, 1790, 128, t, { zirh: 1, kilic: 2.9, elB: [1.1, 2.8], basEgim: 3 * a, nur: 0.9 }), IGA); isikTane(ctx, t, 730, 1000, 14, 500, 260, a, '#fff2c8'); yakinToz(ctx, t, k, '#ffe0b0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 40. kendi için mi, İslam için mi: kalbin iki yarısı
  plan(103.74, 108.34, (u, t) => kamYol(t, [[103.3, 540, 1010, 1.0], [108.9, 540, 990, 1.08]]), (ctx, t, u, k) => {
    ordugahBul(ctx, 'aksam'); const al = gc(t, 103.8, 104.6) * (1 - gc(t, 107.3, 108.0)), nu = gc(t, 105.5, 106.2), tm = yumusak(aralik(t, 107.3, 108.1)); isinlar(ctx, 540, 800, 1500, 0.5 * nu + 0.3 * tm, t, '#fff0c8'); kalpH(ctx, 540, 800, 262, t, { al: 0.5 + 0.5 * al - 0.5 * tm, nu, tam: tm }); isikli(ctx, g => aliH(g, 540, 2250, 128, t, { zirh: 1, basEgim: -3, nur: 0.8 + 0.5 * tm }), IGA); isikTane(ctx, t, 540, 1100, 22, 700, 460, nu, '#fff6d8'); yakinToz(ctx, t, k, '#ffe0b0', 0.38, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 41. sorgulaması güzel çıkınca nurla geri dönüyor
  plan(108.34, 111.96, (u, t) => kamYol(t, [[107.9, 540, 1080, 1.0], [112.5, 540, 1035, 1.11]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); const h = yumusak(aralik(t, 109.6, 111.8)), a = gc(t, 108.5, 109.3); tozH(ctx, 540, 1600, 1040, 900, t, 1, 'aksam', 44); isinlar(ctx, 540, 1000, 1300, 0.6 * a, t, '#fff0c8'); isikHale(ctx, 540, kar(1120, 1190, h), 620, 0.8 * a, '#fff4cc'); isikli(ctx, g => aliH(g, 540, kar(1870, 1690, h), kar(136, 100, h), t, { yuru: h > 0.01 && h < 0.98 ? 1 : 0, zirh: 1, kilic: kar(2.8, 0.3, gc(t, 108.8, 109.5)), elB: ara([1.15, 2.75], [1.55, 0.5], gc(t, 108.8, 109.5)), nur: 1.3 }), IGA); isikTane(ctx, t, 540, 1550, 24, 1200, 320, a, '#fff6d8'); yakinToz(ctx, t, k, '#ffe0b0', 0.46, 20);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 42. kuma düşen miğfer
  plan(111.96, 113.98, (u, t) => kamYol(t, [[111.5, 540, 1080, 1.0], [114.5, 540, 1090, 1.07]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'aksam' }); const v = aralik(t, 112.1, 112.9), w = aralik(t, 112.9, 113.35), y = t < 112.9 ? kar(560, 1424, v * v) : 1424 - 90 * Math.sin(w * 3.14), a = kar(-1.6, 0.32, aralik(t, 112.1, 113.35)); isikli(ctx, g => { golge(g, 560, 1404, 200 * (0.4 + 0.6 * v), 0.4 * v); migferH(g, 540 + 30 * w, y, 150, a, { t });  }, IGA); for (const e of [-1, 1]) alcakH(ctx, 560 + e * (210 + 90 * w), 1412, 330, 110, t + e, gc(t, 112.86, 113.0) * (1 - 0.6 * gc(t, 113.3, 114.2)), 'aksam'); isikli(ctx, g => ayakH(g, t, [[90, 1960, 120, 1], [990, 1960, 120, 0]], { bas: 4 }), IGA); yakinToz(ctx, t, k, '#ffe0b0', 0.44, 18);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 43. neden Haydar?
  plan(113.98, 116.26, (u, t) => kamYol(t, [[113.5, 540, 1080, 1.0], [116.9, 540, 1060, 1.05]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'aksam' }); tepecikH(ctx, k, 'aksam'); const a = yumusak(aralik(t, 114.75, 115.35)); isinlar(ctx, 540, 760, 1400, 0.5, t, '#fff0c8'); isikHale(ctx, 540, 1000, 560, 0.5, '#fff0c0'); yaziH(ctx, 'HAYDAR', 540, 470, 190, a, t); isikli(ctx, g => aliH(g, 540, 1680, 102, t, { zirh: 1, kilic: 2.9, elB: [1.1, 2.8], nur: 1.2 }), IGA); yakinToz(ctx, t, k, '#ffe0b0', 0.38, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 44. Haydar aslan demek; aslanların aslanı
  plan(116.26, 118.76, (u, t) => kamYol(t, [[115.8, 540, 1080, 1.0], [119.3, 540, 1030, 1.08]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'aksam' }); tepecikH(ctx, k, 'aksam'); const a = yumusak(aralik(t, 116.2, 116.9)), b = yumusak(aralik(t, 117.3, 118.0)); isinlar(ctx, 540, 640, 1600, 0.6 * a + 0.2 * b, t, '#fff0c8'); for (const d of [-1, 1]) aslanH(ctx, 540 + d * 385, 900, 0.36, t + d, b); aslanH(ctx, 540, 610 - 15 * b, kar(0.8, 0.96 + 0.1 * b, a), t, a); isikli(ctx, g => aliH(g, 540, 1690, 92, t, { zirh: 1, kilic: 2.9, elB: [1.1, 2.8], nur: 1.2 }), IGA); isikTane(ctx, t, 540, 1400, 22, 1000, 420, a, '#fff2c8'); yakinToz(ctx, t, k, '#ffe0b0', 0.38, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 45. yalnız güçten değil: kılıç ve kalkan sönükleşir, kalp parlar
  plan(118.76, 123.12, (u, t) => kamYol(t, [[118.3, 540, 1080, 1.0], [123.7, 540, 1055, 1.08]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'gun' }); const p1 = gc(t, 119.7, 120.2), p2 = gc(t, 121.3, 121.8), s = gc(t, 122.4, 122.9), a = yumusak(aralik(t, 122.3, 122.95)); isikHale(ctx, 420, 1150, 330, 0.8 * p1 * (1 - s), '#ffffff'); isikHale(ctx, 690, 1270, 330, 0.8 * p2 * (1 - s), '#ffe0a0'); isikli(ctx, g => { golge(g, 430, 1614, 130, 0.4); g.save(); g.beginPath(); g.rect(100, 300, 700, 1300); g.clip(); kilicH(g, 420, 1150, 1.55, Math.PI + 0.05, t); g.restore(); g.beginPath(); g.ellipse(424, 1606, 96, 24, 0, 0, 7); boya(g, '#e0b078', KONTUR, 5); golge(g, 690, 1480, 170, 0.4); kalkanH(g, 690, 1310, 168, 0.12, '#2f7a50', '#66b080'); if (s > 0) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(70,60,90,${0.42 * s})`; g.fillRect(200, 700, 700, 950); g.restore(); } ayakH(g, t, [[70, 1870, 114, 1], [1010, 1870, 114, 0]], { bas: 3 * Math.sin(t * 1.2) }); }, NURI); kalpH(ctx, 540, 700, 150 * a + 10, t, { a, nu: 1, tam: 1 }); isikTane(ctx, t, 540, 1100, 16, 700, 300, a, '#fff2c8'); yakinToz(ctx, t, k, '#fff0cc', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 46. kendisini nerede durduracağını bilir: altın sınırın önünde durur
  plan(123.12, 128.0, (u, t) => kamYol(t, [[122.7, 540, 1080, 1.0], [128.6, 540, 1035, 1.12]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'safak' }); const h = yumusak(aralik(t, 123.0, 125.3)), a = gc(t, 125.0, 125.7), b = gc(t, 126.7, 127.4); isinlar(ctx, 540, 760, 1500, 0.4 + 0.4 * b, t, '#fff0c8'); isikHale(ctx, 540, 1000, 700, 0.4 + 0.4 * b, '#fff0c0'); isikli(ctx, g => { safH(g, t, [[120, 1640, 80, 1], [960, 1640, 80, 3]], { bas: 2 }); }, NURI); ctx.save(); ctx.lineCap = 'round'; const w = 520 * a; for (const [q, c] of [[34, rgba('#ffd870', 0.35 * a)], [18, rgba('#ffe49a', 0.9 * a)], [7, rgba('#fffdf0', a)]]) { ctx.strokeStyle = c; ctx.lineWidth = q; ctx.beginPath(); ctx.moveTo(540 - w, 1690); ctx.quadraticCurveTo(540, 1660, 540 + w, 1690); if (a > 0.01) ctx.stroke(); } ctx.restore(); isikli(ctx, g => aliH(g, 540, kar(1930, 1730, h), kar(138, 120, h), t, { yuru: h < 0.98 ? 1 : 0, zirh: 1, kilic: kar(0.3, 2.95, gc(t, 125.2, 125.9)), elB: ara([1.55, 0.5], [1.08, 2.85], gc(t, 125.2, 125.9)), nur: 1 + 0.4 * b }), NURI); isikTane(ctx, t, 540, 1550, 24, 1200, 400, a, '#fff6d8'); yakinToz(ctx, t, k, '#fff0d0', 0.4, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // kapanış: hurmalıkta halk ve çocuklar
  plan(128.0, 134.2, (u, t) => kamYol(t, [[127.5, 540, 1080, 1.0], [134.2, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'gun' }); isinlar(ctx, 540, 820, 1400, 0.35, t, '#fff0c8'); isikli(ctx, g => { [[HLB, 640, 1720, 98, 2.4], [HLC, 160, 1720, 98, 1.4], [HLA, 400, 1740, 108, 0.3]].forEach(([K, x, z, R, f]) => kisiG(g, K, x, z, R, t, f, p => { const s = x < 300 ? 1 : x > 500 ? -1 : 0; yuz(p, (t + f) % 3.4 < 1.8 ? 'mutlu' : 'acik', [s * 0.4, 0], 0.7, 0, 1); p.basEgim = s * 4 + 2 * Math.sin(t * 0.9 + f); if (K === HLA) kalpEl(p, gc(t, 128.9, 129.5)); })); cocG(g, COC, 262, 1890, 112, t, 0.8, p => { yuz(p, 'mutlu', [0.2, -0.3], 0.8, 0, 1); p.elA = [-1.2, 0.3 + 0.15 * Math.sin(t * 5)]; p.elTipA = 'acik'; }); cocG(g, COB, 548, 1890, 112, t, 1.9, p => { yuz(p, (t + 1) % 3.1 < 1.5 ? 'mutlu' : 'acik', [-0.2, -0.3], 0.8, 0, 1); p.elA = [-1.05, 1.3]; p.elB = [1.05, 1.3]; }); }, NURI); isikTane(ctx, t, 400, 1500, 12, 900, 300, 0.6, '#fff2d0'); guzYel(ctx, t, 8, 0.9, ['#f8d080', '#ffe6b0', '#f2b860']); yakinToz(ctx, t, k, '#fff0d0', 0.38, 16);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.7 } }),
];


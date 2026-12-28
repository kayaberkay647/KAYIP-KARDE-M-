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

// yatağın başında bekleyen yakın: önce umutla bakar, sonra başını öne eğer (v)
function ayakta(g, K, x, z, R, t, faz, v, yon = -1) { golge(g, x, z + 4, R * 1.7, 0.4); const p = dur(x, z, R, t, faz, K.cocuk || 1); yuz(p, v > 0.6 ? 'kapali' : 'acik', [yon * 0.7, 0.6], 0.7 + 0.25 * v, 0, 0.1 - 0.3 * v); p.don = yon * 0.35; p.basEgim = yon * (4 + 6 * v); el(p, [-0.34, 1.9], [0.34, 1.9], 46, -46); nefes(p, t); insanCiz(g, K, p, t); return p; }

const BASLIK = { satir: [['Tam yenmişken', 108], ['NEDEN GERİ ÇEKİLDİ?', 92, 1]], y: 190, son: 3.4 };
const KAP = { t0: 114.2, y: 236, satir: [['Nefsini yenmek isteyen', 80], ['bizimle yürüsün', 104, 1]], ren: ['#ff8a92', '#e04a66'], el: 'halkA' };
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
const NURI = { sol: false, a: 0.32, b: 0.36, isik: '#fff0c0', golge: '#2a2048' };
const ATI = { sol: false, a: 0.34, b: 0.34, isik: '#ffc27a', golge: '#1c1638' };
const HLA = ARKA(KARAKTER.halkA), HLB = ARKA(KARAKTER.halkB), HLC = KARAKTER.halkC, HLD = ARKA(KARAKTER.halkD), COC = KARAKTER.cocuk;
const S_MEY = [[6.14, 8.6], [8.62, 9.6]], S_MEY2 = [[24.18, 26.46]], S_KIM = [[59.2, 59.82]], S_GIT = [[63.32, 64.24], [64.3, 65.2]];
const cocG = (g, K, x, z, R, t, f, fn) => temel(g, K, dur(x, z, R, t, f, K.cocuk), x, z, R * 1.6 * K.cocuk, t, f, fn);
const yurOn = (g, K, x, z, R, t, f, hz, fn) => { const s = Math.sin(t * hz + f); return temel(g, K, dur(x, z - 6 * Math.abs(s), R, t, f, K.cocuk || 1), x, z, R * 1.6 * (K.cocuk || 1), t, f, p => { p.egim = 1.4 * s; p.elA = [-1.02, 2.55 + 0.14 * s]; p.elB = [1.02, 2.55 - 0.14 * s]; fn && fn(p); }); };
const gz = (t, a = 'acik') => t % 3.4 < 0.14 ? 'kapali' : a;
const sert = (p, bk = [0, 0]) => { yuz(p, 'acik', bk, 0.75, 0.9, -0.35); };
// arkadan ayakta duran sahabeler
const ayakH = (g, t, L, o = {}) => safH(g, t, L.map(([x, z, R, i]) => [x, z, R, i, 1]), o);

const CEKIMLER = [
  // 1. müşriklerin en azgın savaşçısı: atının üstünde Amr
  plan(0, 2.48, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [3.1, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'aksam', hurma: 0 }); const h = yumusak(aralik(t, -0.6, 2.6)), x = kar(380, 600, h); isikli(ctx, g => { atAmrH(g, x, 1690, 1.72, 104, t * 7, t, { kilic: 1, har: 0.8, bak: [0.5, 0.2] }); }, IGA); tozH(ctx, x - 330, 1720, 330, 220, t, 1, 'aksam', 16); yakinToz(ctx, t, k, '#ffd0a0', 0.4, 18);
  }, { renk: 'altin' }),
  // 2. sahabeye meydan okuyor
  plan(2.48, 6.1, (u, t) => kamYol(t, [[2.0, 540, 1080, 1.0], [6.7, 540, 1050, 1.09]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { amrH(g, 540, 1500, 100, t, 0.3, p => { sert(p, [0, 0.4]); p.egim = 1.6 * Math.sin(t * 1.8); p.elB = hedef(p, 1, 705, 1010); p.elA = [-1.3, 1.5]; }, { kilic: [705, 1010, 0.32 + 0.08 * Math.sin(t * 2.2), 0.85] }); safH(g, t, [[130, 1790, 96, 0], [395, 1830, 100, 1], [685, 1830, 100, 2], [950, 1790, 96, 3]], { bas: -2 }); }, IGA); yakinToz(ctx, t, k, '#ffd0a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 3. “cennete gitmek isteyen ayağa kalksın”
  plan(6.1, 10.06, (u, t) => kamYol(t, [[5.7, 540, 1000, 1.0], [10.7, 540, 985, 1.08]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'aksam'); isikli(ctx, g => { const s = Math.sin(t * 2.6); amrH(g, 500, 2170, 190, t, 0.3, p => { sert(p, [0.1 * s, 0.2]); kon(p, t, S_MEY, -0.35); p.basEgim = 3 * s; p.elB = hedef(p, 1, 880, 1200); p.elA = [-1.25, 1.55]; }, { kilic: [880, 1200, 0.2 + 0.07 * s, 1.55] }); }, IGA); yakinToz(ctx, t, k, '#ffd0a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 4. kimse kalkmıyor
  plan(10.06, 12.0, (u, t) => kamYol(t, [[9.7, 540, 1080, 1.0], [12.6, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'aksam' }); const b = 6 * gc(t, 10.6, 11.4); isikli(ctx, g => { safH(g, t, [[95, 1500, 74, 2], [320, 1490, 74, 3], [545, 1486, 74, 0], [770, 1490, 74, 1], [990, 1500, 74, 2]], { bas: b }); safH(g, t + 2, [[210, 1790, 104, 0], [540, 1810, 108, 1], [870, 1790, 104, 3]], { bas: b }); }, IGA); yakinToz(ctx, t, k, '#ffd0a0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 5. ayağa bir kişi kalkıyor: Hz. Ali
  plan(12.0, 16.72, (u, t) => kamYol(t, [[11.6, 540, 1080, 1.0], [17.3, 540, 1030, 1.12]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'aksam' }); const v = yumusak(aralik(t, 13.0, 13.9)), n = gc(t, 14.9, 15.6); isinlar(ctx, 540, 500, 1400, 0.5 * n, t, '#fff0c8'); isikHale(ctx, 540, 1050, 620, 0.5 * n, '#fff0c0'); isikli(ctx, g => { safH(g, t, [[110, 1560, 84, 2], [970, 1560, 84, 1]], { bas: 4 }); aliH(g, 540, 1720, 112, t, { v, nur: 0.3 + 0.7 * n, basEgim: -2 }); safH(g, t + 2, [[190, 1840, 104, 0], [890, 1840, 104, 3]], { bas: 4 }); }, IGA); isikTane(ctx, t, 540, 1600, 18, 1000, 300, n, '#fff2c8'); yakinToz(ctx, t, k, '#ffd0a0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 6. Resûlullah onu oturtuyor (yalnız çadırdan taşan nur)
  plan(16.72, 18.4, (u, t) => kamYol(t, [[16.3, 540, 1080, 1.0], [19.0, 560, 1060, 1.06]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'aksam' }); const s = 0.12 * Math.abs(Math.sin(t * 4.6)); nurCadir(ctx, 720, 1560, 0.98, t, 0.8 + s); isikli(ctx, g => aliH(g, 250, 1750, 106, t, { basEgim: 5 }), IGA); isikAkis(ctx, t, [650, 1430], [330, 1100], 90, 12, 0.7); yakinToz(ctx, t, k, '#ffe0b0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 7. bin kişiye bedel: terazi
  plan(18.4, 20.86, (u, t) => kamYol(t, [[18.0, 540, 1040, 1.0], [21.4, 540, 1030, 1.06]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'aksam'); const e = -0.95 + 0.95 * yumusak(aralik(t, 19.4, 20.3)) + 0.03 * Math.sin(t * 2.6) * gc(t, 20.0, 20.4); isikli(ctx, g => teraziZ(g, 540, 1400, 1.06, e, q => amrH(q, 0, 0, 58, t, 0.3, p => { sert(p); p.elA = [-1.25, 1.5]; p.elB = [1.25, 1.5]; }), q => birlikH(q, Math.round(8 + 52 * aralik(t, 19.0, 20.1)))), IGA); yakinToz(ctx, t, k, '#ffd0a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 8. “otur ey Ali”; Hz. Ali oturuyor
  plan(20.86, 22.56, (u, t) => kamYol(t, [[20.4, 540, 1080, 1.0], [23.1, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'aksam' }); const s = 0.12 * Math.abs(Math.sin(t * 4.6)) * (1 - gc(t, 21.6, 21.8)), v = 1 - yumusak(aralik(t, 21.6, 22.4)); nurCadir(ctx, 720, 1560, 0.98, t, 0.8 + s); isikli(ctx, g => { safH(g, t, [[960, 1790, 88, 1]], { bas: 3 }); aliH(g, 290, 1780, 108, t, { v, basEgim: 6 }); }, IGA); yakinToz(ctx, t, k, '#ffe0b0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 9. Amr yine meydan okuyor
  plan(22.56, 26.9, (u, t) => kamYol(t, [[22.1, 540, 1080, 1.0], [27.5, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { const s = Math.sin(t * 2.4); atIs(g, 190, 1640, 0.96, 0.6, { renk: '#4a3a3c', koyu: '#352a2e', yel: '#1e1618', ortu: '#8a2c34', yon: -1, har: 0, bas: 0.05 * Math.sin(t * 1.4) }); amrH(g, 600, 1730, 136, t, 0.3, p => { sert(p, [0, 0.3]); kon(p, t, S_MEY2, -0.35); p.basEgim = 3 * s; p.elA = [-1.9, 0.9 + 0.1 * s]; p.elTipA = 'acik'; p.elB = hedef(p, 1, 880, 1180); }, { kilic: [880, 1180, 0.35 + 0.1 * s, 1.12] }); }, IGA); yakinToz(ctx, t, k, '#ffd0a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 10. yine Hz. Ali kalkıyor, yine oturtuluyor
  plan(26.9, 30.5, (u, t) => kamYol(t, [[26.4, 540, 1080, 1.0], [31.0, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'aksam' }); const v = yumusak(aralik(t, 27.9, 28.6)) * (1 - yumusak(aralik(t, 29.7, 30.4))), n = gc(t, 28.0, 28.6), s = 0.14 * Math.abs(Math.sin(t * 4.6)) * gc(t, 29.0, 29.2); nurCadir(ctx, 890, 1440, 0.56, t, 0.6 + s); isikli(ctx, g => { safH(g, t, [[640, 1700, 96, 2]], { bas: 4 }); aliH(g, 380, 1770, 118, t, { v, nur: 0.4 + 0.6 * n }); safH(g, t + 2, [[95, 1830, 104, 1], [900, 1840, 108, 0]], { bas: 4 }); }, IGA); isikTane(ctx, t, 380, 1600, 12, 900, 220, 0.8 * n, '#fff2c8'); yakinToz(ctx, t, k, '#ffd0a0', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 11. üçüncü defa: nur da ayağa kalkıyor
  plan(30.5, 33.52, (u, t) => kamYol(t, [[30.1, 540, 1080, 1.0], [34.1, 540, 1040, 1.09]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'aksam' }); const v = yumusak(aralik(t, 31.0, 31.8)), n = yumusak(aralik(t, 32.1, 33.1)); nurCadir(ctx, 730, 1560, 0.98, t, 0.75 + 0.25 * n); isikSutun(ctx, 730, 1440, 1500, 0.75 * n, t); isikHale(ctx, 730, 1000, 640, 0.6 * n, '#fff4d0'); isikli(ctx, g => aliH(g, 270, 1770, 112, t, { v, nur: 0.8, basEgim: 4 }), IGA); isikTane(ctx, t, 730, 1500, 22, 1200, 240, n, '#fff6d8'); yakinToz(ctx, t, k, '#ffe6b8', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 12. zırhını çıkartıyor, Hz. Ali'ye giydiriyor
  plan(33.52, 36.12, (u, t) => kamYol(t, [[33.1, 540, 1080, 1.0], [36.7, 520, 1050, 1.08]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'aksam' }); const u1 = yumusak(aralik(t, 34.0, 35.4)), o = gc(t, 35.35, 35.7), a = gc(t, 33.7, 34.1); nurCadir(ctx, 760, 1540, 0.94, t, 1); isikli(ctx, g => aliH(g, 330, 1760, 118, t, { zirh: o, basEgim: 4 }), IGA); const X = kar(760, 330, u1), Y = kar(1230, 1760 - 5.86 * 118 + 40, u1) - 170 * Math.sin(Math.PI * u1), S = kar(66, 112, u1); isikAkis(ctx, t, [740, 1330], [350, 1180], 260, 14, a * (1 - o)); if (o < 1) { isikHale(ctx, X, Y + 1.6 * S, 330, 0.85 * a * (1 - o), '#fff4cc'); gorun(ctx, a * (1 - o), c => zirhH(c, X, Y, S, 0.06 * Math.sin(t * 2))); } isikHale(ctx, 330, 1240, 420, 0.6 * o, '#fff4cc'); isikTane(ctx, t, 330, 1500, 14, 800, 200, o, '#fff6d8'); yakinToz(ctx, t, k, '#ffe6b8', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 13. nasıl dua ediyor: nur göğe yükselir
  plan(36.12, 38.9, (u, t) => kamYol(t, [[35.7, 540, 1080, 1.0], [39.5, 540, 1010, 1.09]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'gece' }); const n = yumusak(aralik(t, 36.4, 37.8)); nurCadir(ctx, 540, 1540, 1.0, t, 1); isikSutun(ctx, 540, 1400, 1500, 0.95 * n, t); isinlar(ctx, 540, 300, 1500, 0.5 * n, t, '#fff0c8'); isikHale(ctx, 540, 420, 620 * n, 0.7 * n, '#fff4d0'); isikli(ctx, g => safH(g, t, [[130, 1800, 96, 1], [950, 1800, 96, 0]], { bas: 3 }), IGG); isikTane(ctx, t, 540, 1450, 26, 1400, 260, n, '#fff6d8'); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 14. Ubeyde, Hamza, Mus'ab: üç şehit, üç yıldız
  plan(38.9, 44.62, (u, t) => kamYol(t, [[38.5, 540, 1080, 1.0], [45.2, 540, 1040, 1.09]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'gece', hurma: 0 }); [[215, 1470, 1.0, 39.95, 560], [865, 1470, 1.0, 43.5, 540], [540, 1570, 1.28, 41.4, 400]].forEach(([x, z, s, t0, y]) => { const a = gc(t, t0, t0 + 0.6), h = yumusak(aralik(t, t0 + 0.15, t0 + 1.3)); if (h > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const q = ctx.createLinearGradient(0, y, 0, z - 100); q.addColorStop(0, `rgba(255,240,190,${0.5 * h})`); q.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = q; ctx.fillRect(x - 9, kar(z - 200, y, h), 18, (z - 200 - y) * h); ctx.restore(); yildizH(ctx, x, kar(z - 260, y, h), kar(0.4, x === 540 ? 1.15 : 0.9, h), t, a); } sehitH(ctx, x, z, s, t, 0.25 + 0.75 * a); }); isikTane(ctx, t, 540, 1500, 20, 1200, 420, gc(t, 40, 41), '#fff2c8'); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 15. “Ali'mi bana bağışla, Ali'mi koru”
  plan(44.62, 50.58, (u, t) => kamYol(t, [[44.2, 540, 1080, 1.0], [51.2, 540, 1030, 1.12]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'gece' }); const a = gc(t, 45.3, 46.3), b = gc(t, 49.6, 50.1); isinlar(ctx, 540, -40, 1700, 0.45 + 0.25 * b, t, '#fff0c8'); nurCadir(ctx, 880, 1440, 0.5, t, 0.8); isikHale(ctx, 540, 1150, 620, 0.5 * a, '#fff0c0'); isikli(ctx, g => aliH(g, 540, 1750, 126, t, { zirh: 1, nur: 0.8 + 0.4 * b }), IGG); kubbeH(ctx, 540, 1760, 330, 1090, t, a * (0.75 + 0.25 * b)); isikTane(ctx, t, 540, 1650, 22, 1200, 300, a, '#fff6d8'); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 16. Amr'ın karşısına gönderiyor
  plan(50.58, 54.8, (u, t) => kamYol(t, [[50.2, 540, 1080, 1.0], [55.4, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); const h = aralik(t, 50.2, 55.4); isikli(ctx, g => { amrH(g, 730, 1440, 66, t, 0.3, p => { sert(p); p.elB = hedef(p, 1, 845, 1240); }, { kilic: [845, 1240, 0.5, 0.56] }); ayakH(g, t, [[90, 1690, 80, 0], [985, 1690, 80, 1]]); aliH(g, kar(420, 450, h), kar(1760, 1620, h), kar(118, 94, h), t, { yuru: 1, zirh: 1, kilic: 2.7, elB: [1.15, 2.75] }); ayakH(g, t + 2, [[60, 1880, 110, 2], [1025, 1880, 110, 3]]); }, IGA); yakinToz(ctx, t, k, '#ffd0a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 17. ikisinin de üzerinde zırh var
  plan(54.8, 57.86, (u, t) => kamYol(t, [[54.4, 540, 1080, 1.0], [58.4, 540, 1050, 1.07]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); const a = gc(t, 55.9, 56.2) * (1 - gc(t, 56.5, 56.9)), b = gc(t, 57.1, 57.4); isikli(ctx, g => { amrH(g, 740, 1690, 134, t, 0.3, p => { sert(p, [-0.6, 0.2]); p.don = -0.25; p.elB = hedef(p, 1, 945, 1370); }, { kilic: [945, 1370, 0.24, 1.05] }); aliH(g, 275, 1770, 112, t, { zirh: 1, kilic: 2.75, elB: [1.2, 2.7], nur: 0.8 + 0.4 * b }); }, IGA); isikHale(ctx, 740, 1160, 300, 0.7 * a, '#ffffff'); isikHale(ctx, 275, 1290, 330, 0.8 * b, '#fff4cc'); yakinToz(ctx, t, k, '#ffd0a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 18. “Sen kimsin?” “Ben Ali bin Ebî Tâlib'im”
  plan(57.86, 62.52, (u, t) => kamYol(t, [[57.4, 540, 1020, 1.0], [63.1, 540, 1000, 1.08]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'aksam'); const b = gc(t, 60.1, 60.7); isinlar(ctx, 240, 900, 900, 0.5 * b, t, '#fff0c8'); isikli(ctx, g => { amrH(g, 700, 2050, 172, t, 0.3, p => { const s = gc(t, 60.7, 61.2); yuz(p, s > 0.5 ? 'genis' : 'acik', [-0.6, 0.35], 0.8, 0.8 - 0.8 * s, -0.3); kon(p, t, S_KIM, -0.3); p.don = -0.25; p.basEgim = -4 + 5 * s; p.elA = ara([-1.5, 1.2], [-1.2, 2.5], gc(t, 60.0, 60.5)); p.elTipA = 'isaret'; }, {}); aliH(g, 190, 2150, 150, t, { zirh: 1, nur: 0.7 + 0.5 * b, basEgim: 2 - 4 * b }); }, IGA); isikTane(ctx, t, 220, 1500, 14, 900, 220, b, '#fff6d8'); yakinToz(ctx, t, k, '#ffd0a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 19. “sen daha çocuksun, git”
  plan(62.52, 65.5, (u, t) => kamYol(t, [[62.1, 540, 1000, 1.0], [66.1, 540, 985, 1.07]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'aksam'); isikli(ctx, g => { const s = Math.sin(t * 6.4), w = gc(t, 64.1, 64.4); amrH(g, 540, 2170, 188, t, 0.3, p => { yuz(p, (t > 65.2 && t % 0.9 < 0.4) ? 'mutlu' : 'yari', [-0.2, 0.3], 0.7, 0.2, 0.7); kon(p, t, S_GIT, 0.5); p.basEgim = 5 + 2 * s; p.egim = 1.5; p.elB = ara([1.5, 1.4], [1.95, 0.75 + 0.12 * s], w); p.elTipB = 'acik'; p.elAciB = derece(20 * s * w); p.elA = [-1.25, 1.6]; }, {}); }, IGA); yakinToz(ctx, t, k, '#ffd0a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 20. Hz. Ali'nin cevabı
  plan(65.5, 70.15, (u, t) => kamYol(t, [[65.1, 540, 1080, 1.0], [70.7, 520, 1040, 1.1]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); const q = yumusak(aralik(t, 66.7, 67.6)), s = gc(t, 67.7, 68.2); isinlar(ctx, 370, 760, 1200, 0.5 * q, t, '#fff0c8'); isikli(ctx, g => { amrH(g, 800, 1560, 98, t, 0.3, p => { yuz(p, s > 0.5 ? 'genis' : 'yari', [-0.6, 0.1], 0.8, 0.5 - 0.5 * s, 0.2 - 0.6 * s); p.don = -0.25; p.egim = 2 * s; p.basEgim = 3 * s; p.elA = [-1.2, 2.5 - 0.6 * s]; p.elB = [1.2, 2.5]; }, {}); const e = ara([1.2, 2.7], [1.62, 0.15], q); aliH(g, 350, 1770, 128, t, { zirh: 1, elB: e, kilic: kar(2.75, 0.22, q) + 0.02 * Math.sin(t * 2), nur: 0.7 + 0.5 * q }); }, IGA); isikTane(ctx, t, 350, 1600, 14, 1000, 240, q, '#fff2c8'); yakinToz(ctx, t, k, '#ffd0a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 21. Amr kızıyor
  plan(70.15, 73.7, (u, t) => kamYol(t, [[69.7, 540, 1000, 1.0], [74.3, 540, 980, 1.09]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'aksam'); const q = yumusak(aralik(t, 70.3, 71.3)); kararti(ctx, 0.2 * q, '120,20,20'); isikli(ctx, g => { const s = Math.sin(t * 22) * q; amrH(g, 540 + 2.4 * s, 2180, 186, t, 0.3, p => { yuz(p, 'acik', [0, 0.1], 0.6, 1, -0.7); p.agiz = { acik: 0.12 * q, gulum: -0.7 }; p.basEgim = 1.2 * s; p.elA = [-1.0, 1.35]; p.elB = [1.0, 1.35]; p.elTipA = p.elTipB = 'yumruk'; }, { K: kizar(KARAKTER.amr, q) }); }, IGA); ofkeBulut(ctx, 300, 430, 0.9, t, q, 0); ofkeBulut(ctx, 800, 470, 0.7, t + 1, q, 0); yakinToz(ctx, t, k, '#ffb890', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 22. atına kılıç savuruyor (at yalnız tozun içinde kaybolur)
  plan(73.7, 76.06, (u, t) => kamYol(t, [[73.3, 540, 1080, 1.0], [76.6, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); const q = yumusak(aralik(t, 74.3, 74.9)), w = yumusak(aralik(t, 75.05, 75.35)), d = gc(t, 75.0, 75.5); isikli(ctx, g => { if (d < 1) atIs(g, 330, 1640, 1.24, 0.6, { renk: '#4a3a3c', koyu: '#352a2e', yel: '#1e1618', ortu: '#8a2c34', yon: -1, har: 0, bas: 0.05 * Math.sin(t * 1.4) - 0.06 * q }); const X = kar(kar(950, 915, q), 700, w), Y = kar(kar(1380, 960, q), 1330, w), A = kar(kar(0.3, 0.5, q), -1.35, w); amrH(g, 780, 1720, 128, t, 0.3, p => { yuz(p, 'acik', [-0.6, 0.4], 0.6, 1, -0.6); p.don = -0.3; p.egim = -4 * w; p.elB = hedef(p, 1, X, Y); }, { K: kizar(KARAKTER.amr, 0.8), kilic: [X, Y, A, 1.0], yon: 1 }); }, IGA); savurH(ctx, 600, 1330, 290, -1.0, -3.7, aralik(t, 75.05, 75.6)); tozH(ctx, 320, 1700, 760 * (0.5 + 0.5 * d), 640 * (0.45 + 0.55 * d), t, d, 'aksam', 30); yakinToz(ctx, t, k, '#ffd0a0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 23. birbirlerine girecekler
  plan(76.06, 79.42, (u, t) => kamYol(t, [[75.6, 540, 1080, 1.0], [80.0, 540, 1050, 1.09]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); const h = yumusak(aralik(t, 76.0, 79.6)), s = Math.sin(t * 5); isikli(ctx, g => { const x = kar(790, 690, h), z = kar(1500, 1610, h), R = kar(94, 116, h); amrH(g, x, z - 6 * Math.abs(s), R, t, 0.3, p => { sert(p, [-0.5, 0.2]); p.egim = 1.6 * s; p.don = -0.25; p.elB = hedef(p, 1, x + 1.5 * R, z - 4.3 * R); }, { kilic: [x + 1.5 * R, z - 4.3 * R, 0.2 + 0.08 * s] }); aliH(g, kar(270, 350, h), kar(1810, 1750, h), kar(126, 116, h), t, { yuru: 1, zirh: 1, elB: [1.5, 0.5], kilic: 0.25 + 0.05 * s }); }, IGA); tozH(ctx, 520, 1800, 900, 300, t, gc(t, 78.2, 79.4), 'aksam', 24); yakinToz(ctx, t, k, '#ffd0a0', 0.4, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 24. toz duman
  plan(79.42, 82.12, (u, t) => kamYol(t, [[79.0, 540, 1080, 1.0], [82.7, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); tozH(ctx, 540, 1640, 960, 860, t, 1, 'aksam', 42); pariltiH(ctx, 540, 1640, 900, 820, t, 1); isikli(ctx, g => safH(g, t, [[90, 1850, 96, 0], [540, 1890, 100, 2], [990, 1850, 96, 1]], { bas: -3 }), IGA); yakinToz(ctx, t, k, '#ffd0a0', 0.5, 22);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 25. Hz. Ali tozun içinden çıkıyor, nefes alıyor, yeniden giriyor
  plan(82.12, 86.72, (u, t) => kamYol(t, [[81.7, 540, 1080, 1.0], [87.3, 520, 1050, 1.08]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); const c1 = yumusak(aralik(t, 82.7, 84.1)), g1 = yumusak(aralik(t, 85.8, 86.9)), x = kar(860, 265, c1 * (1 - g1)), n = gc(t, 84.2, 84.7) * (1 - gc(t, 85.7, 86.0)), so = 0.5 + 0.5 * Math.sin((t - 84.3) * 3.4); isikHale(ctx, 265, 1150, 460, (0.3 + 0.3 * so) * n, '#fff0c8'); isikli(ctx, g => aliH(g, x, 1760, 114, t, { yuru: c1 < 0.98 || g1 > 0.02 ? 1 : 0, zirh: 1, kilic: 2.8, elB: [1.15, 2.75], egim: -1.5 * so * n, basEgim: -4 * n * so, nur: 0.6 + 0.5 * n }), IGA); tozH(ctx, 960, 1700, 600, 820, t, 1, 'aksam', 34); pariltiH(ctx, 930, 1700, 420, 700, t, 0.35); isikTane(ctx, t, 285, 1500, 12, 800, 200, n, '#fff2c8'); yakinToz(ctx, t, k, '#ffd0a0', 0.44, 18);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 26. tekbir sesi
  plan(86.72, 88.52, (u, t) => kamYol(t, [[86.3, 540, 1080, 1.0], [89.1, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); const q = gc(t, 87.55, 87.9); tozH(ctx, 540, 1640, 960, 860, t, 1, 'aksam', 42); pariltiH(ctx, 540, 1640, 900, 820, t, 1 - q); isikHale(ctx, 540, 1200, 620 * q, 0.9 * q, '#fff4cc'); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 4; i++) { const v = (t - 87.55) * 0.75 - i * 0.16; if (v <= 0 || v >= 1) continue; ctx.strokeStyle = rgba('#ffeab0', 0.8 * (1 - v)); ctx.lineWidth = 16 * (1 - v) + 3; ctx.beginPath(); ctx.arc(540, 1200, 80 + 760 * v, 0, 7); ctx.stroke(); } ctx.restore(); isikli(ctx, g => safH(g, t, [[90, 1850, 96, 0], [540, 1890, 100, 2], [990, 1850, 96, 1]], { bas: -3 }), IGA); yakinToz(ctx, t, k, '#ffd0a0', 0.5, 22);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 27. toz dağılır: yerde yalnız silahları kalmıştır
  plan(88.52, 91.62, (u, t) => kamYol(t, [[88.1, 540, 1080, 1.0], [92.2, 540, 1070, 1.07]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); const d = 1 - gc(t, 88.6, 90.2); isikHale(ctx, 800, 1050, 520, 0.4, '#fff0c8'); isikli(ctx, g => { aliH(g, 810, 1560, 92, t, { zirh: 1, kilic: 2.9, elB: [1.1, 2.8], basEgim: 4 }); yerdeH(g, 430, 1760, 1.0, t); }, IGA); tozH(ctx, 540, 1690 - 60 * (1 - d), 960 * (1 + 0.2 * (1 - d)), 860 * (1 + 0.1 * (1 - d)), t, d, 'aksam', 42); yakinToz(ctx, t, k, '#ffd0a0', 0.5, 22);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 28. üç bin sahabe: Allahu ekber
  plan(91.62, 94.28, (u, t) => kamYol(t, [[91.2, 540, 1080, 1.0], [94.9, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'aksam' }); const q = yumusak(aralik(t, 92.1, 92.7)), b = 0.08 * Math.sin(t * 5); isinlar(ctx, 540, 640, 1500, 0.6 * q, t, '#fff0c8'); kalabalikH(ctx, t, 1150, 13, 0.66, q, 5); kalabalikH(ctx, t + 1, 1270, 10, 0.86, q, 8); kalabalikH(ctx, t + 2, 1420, 8, 1.1, q, 11); isikHale(ctx, 540, 1080, 480, 0.6, '#fff4cc'); isikli(ctx, g => { aliH(g, 540, 1600, 84, t, { zirh: 1, nur: 1.1 }); [[165, 1800, 104, 0], [915, 1800, 104, 3]].forEach(([x, z, R, i], j) => kalkan(g, SHB()[i], x, z, R, t + j, 1, { elB: ara([1.02, 2.9], [1.5, -1.95 + b], q), elA: ara([-1.02, 2.9], [-1.5, -1.95 - b], q), basEgim: -3 * q })); [[165, 1800, 104, 0], [915, 1800, 104, 3]].forEach(([x, z, R, i], j) => { const e = ara([1.02, 2.9], [1.5, -1.95 + b], q); if (q > 0.75) gorun(g, gc(q, 0.75, 1), c => { elCiz(c, SHB()[i], R, [x + e[0] * R, z - 5.86 * R + e[1] * R], 1, 'acik', t, 0); elCiz(c, SHB()[i], R, [x - e[0] * R, z - 5.86 * R + (-1.95 - b) * R], -1, 'acik', t, 0); }); }); }, IGA); isikTane(ctx, t, 540, 1500, 20, 1100, 420, q, '#fff2c8'); yakinToz(ctx, t, k, '#ffe0b0', 0.4, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 29. ateş başında soruyorlar: neden çıktın?
  plan(94.28, 99.78, (u, t) => kamYol(t, [[93.8, 540, 1080, 1.0], [100.4, 540, 1050, 1.07]]), (ctx, t, u, k) => {
    ordugahY(ctx, t, k, { v: 'gece' }); const a = gc(t, 95.9, 96.5); isikli(ctx, g => { safH(g, t, [[140, 1580, 80, 2], [900, 1580, 80, 0]]); }, IGG); kampAtes(ctx, 520, 1640, 0.92, t); isikli(ctx, g => { aliH(g, 290, 1810, 112, t, { v: 0, nur: 0.8 }); safH(g, t + 2, [[790, 1820, 108, 1]], { bas: -2, p: j => ({ elB: ara([1.1, 2.6], [1.5, 1.2], gc(t, 95.0, 95.6)) }) }); }, IGG);
    dusBalon(ctx, 600, 560, 370, 250, 790, 1130, a, g => { g.save(); g.beginPath(); g.ellipse(0, 0, 362, 242, 0, 0, 7); g.clip(); g.fillStyle = gradD(g, -250, 250, [[0, '#ffd9a8'], [0.62, '#ffeccc'], [0.63, '#e0b07a'], [1, '#c89060']]); g.fillRect(-380, -260, 760, 520); const c1 = yumusak(aralik(t, 97.0, 97.7)) * (1 - yumusak(aralik(t, 98.2, 98.9))); const x = kar(140, -190, c1); isikHale(g, x, 60, 170, 0.6, '#fff4cc'); arkaKisi(g, KARAKTER.ali, { x, zemin: 190, R: 40, faz: t * 3, har: 0.4, elA: [-1, 2.9], elB: [1, 2.9], basEgim: 0 }, t); gogusZirh(g, x, 190 - 5.86 * 40 + 14, 40, 32, 74); for (const [X, Y, R] of [[90, 110, 80], [190, 120, 90], [260, 60, 90], [130, 20, 84], [210, -30, 90], [100, -60, 62], [290, -60, 80], [180, 60, 90]]) { g.beginPath(); g.arc(X + 6 * Math.sin(t * 2 + X), Y, R, 0, 7); g.fillStyle = '#c08a5c'; g.fill(); } for (const [X, Y, R] of [[90, 110, 72], [190, 120, 82], [260, 60, 82], [130, 20, 76], [210, -30, 82], [100, -60, 54], [290, -60, 72], [180, 60, 82]]) { g.beginPath(); g.arc(X + 6 * Math.sin(t * 2 + X), Y, R, 0, 7); g.fillStyle = '#f0cc9c'; g.fill(); } g.restore(); }); yakinToz(ctx, t, k, '#ffc890', 0.34, 14);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 30. “tam yatırdım, suratıma tükürdü”
  plan(99.78, 103.92, (u, t) => kamYol(t, [[99.3, 540, 1060, 1.0], [102.8, 540, 1050, 1.05], [104.5, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    hendekY(ctx, t, k, { v: 'aksam' }); const q = yumusak(aralik(t, 100.8, 101.7)), p1 = gc(t, 102.8, 103.05), tt = t < 102.95 ? t : 102.95; isikli(ctx, g => { amrDizH(g, 750, 1690, 122, tt, 0.3, p => { yuz(p, p1 > 0.5 ? 'acik' : 'yari', [-0.7, -0.5], 0.7, 0.9, -0.5); p.don = -0.3; p.basEgim = -6 - 5 * p1; p.agiz = { acik: 0.22 * p1 * (1 - gc(t, 103.2, 103.4)), gulum: -0.4 }; p.elA = [-1.3, 2.4]; p.elB = [1.4, 2.3]; }); kalkanH(g, 985, 1730, 78, 0.5); aliH(g, 300, 1780, 122, tt, { zirh: 1, elB: ara([1.2, 2.6], [1.55, -0.2], q), kilic: kar(2.7, 0.5, q) + (t > 102.95 ? 0.012 * Math.sin(t * 40) : 0), basEgim: -4 * p1 }); }, IGA); if (p1 > 0 && t < 103.7) { const v = aralik(t, 102.95, 103.4); for (let i = 0; i < 7; i++) { ctx.save(); ctx.globalAlpha *= 1 - v; ctx.fillStyle = '#e4f2ff'; ctx.beginPath(); ctx.arc(640 - (60 + 22 * i) * v, 1150 - 50 * Math.sin(Math.PI * v * 0.7) + (i % 3 - 1) * 16 * v, 6 + (i % 3) * 2, 0, 7); ctx.fill(); ctx.restore(); } } kararti(ctx, 0.34 * gc(t, 102.95, 103.3), '40,16,40'); isikHale(ctx, 300, 1000, 460, 0.5 * gc(t, 103.0, 103.4), '#fff0c8'); yakinToz(ctx, tt, k, '#ffd0a0', 0.4, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 31. nefsim için öldürecektim: terazi nefse ağır basar
  plan(103.92, 106.32, (u, t) => kamYol(t, [[103.5, 540, 1040, 1.0], [106.9, 540, 1030, 1.06]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'gece'); const q = yumusak(aralik(t, 104.6, 105.5)), e = -0.85 * q + 0.03 * Math.sin(t * 2.6); isikli(ctx, g => teraziZ(g, 540, 1400, 1.06, e, c => nefsAlev(c, 0.8 + 0.5 * q, t), c => {}), IGG); const a = 0.2 * e, X = 540 + 1.06 * 330 * Math.cos(a), Y = 1400 + 1.06 * (-700 + 330 * Math.sin(a) + 330 - 62); isikHale(ctx, X, Y, 190, 0.8, '#fff0c0'); isikHale(ctx, X, Y, 76, 0.95, '#fffdf0'); isikHale(ctx, 200, 1180, 330 * q, 0.6 * q, '#ff8050'); yakinToz(ctx, t, k, '#ffb890', 0.34, 14);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 32. dışarı çıktım, Allah'a şahitlik ettim
  plan(106.32, 109.92, (u, t) => kamYol(t, [[105.9, 540, 1080, 1.0], [110.5, 540, 1020, 1.12]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'gece' }); tepecikH(ctx, k, 'gece'); const n = gc(t, 107.0, 107.8), e = yumusak(aralik(t, 107.9, 108.7)); isinlar(ctx, 540, -60, 1700, 0.3 + 0.4 * n, t, '#fff0c8'); isikHale(ctx, 540, 1050, 520, 0.6 * n, '#fff0c0'); isikli(ctx, g => aliH(g, 540, 1660, 112, t, { zirh: 1, elB: ara([1.05, 2.85], [1.3, -0.55], e), basEgim: -4 * n, nur: 0.7 + 0.5 * n }), IGG); if (e > 0.6) gorun(ctx, gc(t, 108.4, 108.7), c => elCiz(c, KARAKTER.ali, 112, [540 + 1.3 * 112, 1660 - 6.41 * 112 - 8], 1, 'isaret', t, 0)); isikTane(ctx, t, 540, 1500, 26, 1200, 320, n, '#fff6d8'); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 33. Allah ve Resûlü için: terazi nura ağır basar
  plan(109.92, 111.64, (u, t) => kamYol(t, [[109.5, 540, 1040, 1.0], [112.2, 540, 1030, 1.05]]), (ctx, t, u, k) => {
    hendekBul(ctx, 'gece'); const q = yumusak(aralik(t, 109.9, 110.8)), e = kar(-0.6, 0.85, q) + 0.03 * Math.sin(t * 2.6); isikli(ctx, g => teraziZ(g, 540, 1400, 1.06, e, c => nefsAlev(c, 0.85 - 0.5 * q, t), c => {}), IGG); const a = 0.2 * e, X = 540 + 1.06 * 330 * Math.cos(a), Y = 1400 + 1.06 * (-700 + 330 * Math.sin(a) + 330 - 76); isikHale(ctx, X, Y, 230 + 260 * q, 0.9, '#fff0c0'); isikHale(ctx, X, Y, 80 + 60 * q, 1, '#fffdf0'); yildizH(ctx, X, Y, 0.7 + 0.5 * q, t, 1); isikTane(ctx, t, X, Y + 100, 18, 700, 200, q, '#fff6d8'); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 34. Hazreti Ali böyle işte
  plan(111.64, 113.5, (u, t) => kamYol(t, [[111.2, 540, 1080, 1.0], [114.1, 540, 1040, 1.08]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'aksam' }); tepecikH(ctx, k, 'aksam'); isinlar(ctx, 540, 820, 1400, 0.6, t, '#fff0c8'); isikHale(ctx, 540, 960, 620, 0.55, '#fff0c0'); isikli(ctx, g => aliH(g, 540, 1660, 118, t, { zirh: 1, kilic: 2.9, elB: [1.1, 2.8], nur: 1.2 }), IGA); isikTane(ctx, t, 540, 1550, 22, 1200, 360, 1, '#fff2c8'); yakinToz(ctx, t, k, '#ffe0b0', 0.4, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // kapanış: Medine sokağında halk
  plan(113.5, 119.7, (u, t) => kamYol(t, [[113.0, 540, 1080, 1.0], [119.7, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    medineDs(ctx, t, k, { v: 'safak' }); isinlar(ctx, 540, 900, 1400, 0.4, t, '#fff0c8'); isikli(ctx, g => { [[HLB, 700, 1720, 96, 2.4], [HLC, 165, 1730, 98, 1.4], [HLA, 400, 1760, 110, 0.3]].forEach(([K, x, z, R, f]) => kisiG(g, K, x, z, R, t, f, p => { const s = x < 300 ? 1 : x > 500 ? -1 : 0; yuz(p, (t + f) % 3.4 < 1.8 ? 'mutlu' : 'acik', [s * 0.4, 0], 0.7, 0, 1); p.basEgim = s * 4 + 2 * Math.sin(t * 0.9 + f); if (K === HLA) kalpEl(p, gc(t, 114.4, 115.0)); })); cocG(g, COC, 552, 1890, 114, t, 0.8, p => { yuz(p, 'mutlu', [-0.2, -0.3], 0.8, 0, 1); p.elB = [1.2, 0.3 + 0.15 * Math.sin(t * 5)]; p.elTipB = 'acik'; }); }, NURI); isikTane(ctx, t, 400, 1500, 12, 900, 300, 0.6, '#fff2d0'); guzYel(ctx, t, 10, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0d0', 0.38, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


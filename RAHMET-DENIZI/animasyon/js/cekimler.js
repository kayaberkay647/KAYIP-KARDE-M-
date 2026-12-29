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
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.3); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q, y] of SAYAC) sayacY(ctx, t, a, b, n, m, q, y); }

const BASLIK = { satir: [['Ben ölünce', 88], ['KİME GİDERİM?', 120, 1]], y: 186, son: 3.7 };
const KAP = { t0: 55.2, y: 236, satir: [['Umudu hiç bitmeyenler', 78], ['burada toplanıyor', 104, 1]], ren: ['#ff8a92', '#e04a66'], el: 'bey' };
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
const GEN = KARAKTER.genc, HNM = KARAKTER.hanim, BEY = KARAKTER.bey, COC = KARAKTER.coc, KIZ = KARAKTER.kiz, HLK = KARAKTER.halkA, ALI = KARAKTER.ali, NNE = KARAKTER.nine, DDE = KARAKTER.dede;
const gul2 = (t, f = 0) => (t + f) % 3 < 1.5 ? 'mutlu' : 'acik';
// söz sırasında nurun hafif parlaması
const sesE = (t, L) => { let q = 0; for (const [a, b] of L) q = Math.max(q, gc(t, a - 0.1, a + 0.15) * (1 - gc(t, b - 0.1, b + 0.2))); return q * (0.7 + 0.3 * Math.sin(t * 11)); };

const NS = [[4.65, 6.06], [6.86, 9.4]];
const CEKIMLER = [
  // 1. ben ölünce kime giderim
  plan(0, 4.4, (u, t) => kamYol(t, [[-0.3, 540, 1100, 1.0], [5.0, 540, 1070, 1.08]]), (ctx, t, u, k) => {
    medineE(ctx, t, k, { v: 'aksam', ses: 0 }); const y = yumusak(aralik(t, -0.3, 1.6)), x = kar(150, 300, y); isikli(ctx, g => { if (t < 1.5) yuruS(g, GEN, x, 1880, 112, t, 0.3, { bagli: 1 }); else ark6(g, GEN, x, 1880, 112, t, 0.3, { bagli: 1, basEgim: 4 + 2 * Math.sin(t * 1.3) }); }, NURI); endiseR(ctx, x + 40, 800, 0.9 * yumusak(aralik(t, 1.6, 2.3)) + 0.1, t, gc(t, 1.6, 2.1)); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin' }),
  // 2. Erhamürrâhimîn'e gidersin
  plan(4.4, 6.55, (u, t) => kamYol(t, [[3.9, 540, 1130, 1.08], [7.1, 540, 1150, 1.2]]), (ctx, t, u, k) => {
    medineE(ctx, t, k, { v: 'aksam', ses: sesE(t, NS) }); isikli(ctx, g => ark6(g, GEN, 300, 1880, 112, t, 0.3, { bagli: 1, basEgim: -2 }), NURI); endiseR(ctx, 340, 800, 1, t, 1, 0.45 * gc(t, 5.2, 6.6)); isikTane(ctx, t, 540, 1420, 18, 760, 460, gc(t, 4.7, 5.4), '#fff0c0'); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 3. merhametlilerin en merhametlisine
  plan(6.55, 9.48, (u, t) => kamYol(t, [[6.0, 540, 1060, 1.0], [10.1, 540, 1000, 1.07]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', agac: 0, ren: CCK_ }); const a = gc(t, 6.6, 8.2); isinlar(ctx, 540, 200, 1900, 0.35 + 0.45 * a, t, '#fff0c0'); isikHale(ctx, 540, 300, 900, 0.5 + 0.45 * a, '#fff4d4'); isikli(ctx, g => { const q = yumusak(aralik(t, 7.0, 8.2)); ark6(g, GEN, 540, 1830, 118, t, 0.3, { basEgim: -3 * q, elA: ara([-0.98, 2.8], [-1.95, -0.7], q), elB: ara([0.98, 2.8], [1.95, -0.7], q), elAcik: q > 0.3 ? 12 : 0 }); }, NURI); endiseR(ctx, 560, 720, 0.8, t, 1, 0.45 + 0.55 * gc(t, 6.8, 8.6)); isikTane(ctx, t, 540, 1500, 22, 900, 700, a, '#fff4c8'); guzYel(ctx, t, 16, 0.9 * a, ['#f8c0d0', '#ffe0e6', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 4. hiç endişem kalmadı
  plan(9.48, 14.02, (u, t) => kamYol(t, [[9.0, 540, 1100, 1.0], [14.6, 540, 1070, 1.08]]), (ctx, t, u, k) => {
    medineE(ctx, t, k, { v: 'gun', ses: 0 }); const q = yumusak(aralik(t, 10.7, 11.6)), z = 5 * Math.sin(t * 5) * q; isikli(ctx, g => ark6(g, GEN, 300, 1880 - Math.abs(z) * 2.4, 112, t, 0.3, { basEgim: -3 * q, elA: ara([-0.98, 2.8], [-1.95, -0.75], q), elB: ara([0.98, 2.8], [1.95, -0.75], q), elAcik: q > 0.3 ? 12 : 0 }), NURI); const d = gc(t, 10.6, 11.5); endiseR(ctx, 340, 800, 0.72, t, gc(t, 9.4, 9.9) * 0.9, d); isikli(ctx, g => { for (let i = 0; i < 7; i++) { const v = aralik(t, 10.9 + i * 0.16, 13.4 + i * 0.16); if (v > 0 && v < 1) { g.save(); g.globalAlpha *= Math.min(1, v * 6, (1 - v) * 4); kusE(g, 340 + (i - 2) * 60 + 520 * v * (0.4 + i * 0.13), 820 - 620 * v - 50 * Math.sin(i * 1.7), 0.55 + 0.05 * (i % 3), t + i * 0.3, 1); g.restore(); } } }, NURI); isikTane(ctx, t, 340, 1300, 20, 700, 520, d, '#fff0b8'); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'gun', gec: SS }),
  // 5. bundan sonrası düğün bayram
  plan(14.02, 16.02, (u, t) => kamYol(t, [[13.5, 540, 1090, 1.0], [16.6, 540, 1080, 1.06]]), (ctx, t, u, k) => {
    medineE(ctx, t, k, { v: 'altin' in VKT ? 'altin' : 'gun', mescid: 0 }); kat(ctx, k, 0.9, c => { flamaR(c, -60, 560, 1140, 500, 90, t, 11); flamaR(c, -60, 760, 1140, 800, 70, t + 1, 13); }); isikli(ctx, g => { const zy = f => 16 * Math.abs(Math.sin(t * 5 + f)); kisiG(g, HLK, 190, 1790, 108, t, 0.4, p => { yuz(p, gul2(t, 0), [0.5, 0], 0.7, 0, 1); p.elA = [-1.5, 0.2 + 0.2 * Math.sin(t * 6)]; p.elTipA = 'acik'; }); kisiG(g, HNM, 860, 1790, 104, t, 1.4, p => { yuz(p, gul2(t, 1), [-0.5, 0], 0.7, 0, 1); p.elB = [1.5, 0.2 + 0.2 * Math.sin(t * 6 + 1)]; p.elTipB = 'acik'; }); kisiG(g, BEY, 520, 1770, 108, t, 2.1, p => { yuz(p, gul2(t, 2), [0, 0], 0.7, 0, 1); p.elA = [-1.5, 0.1]; p.elB = [1.5, 0.1]; p.elTipA = p.elTipB = 'acik'; }); cocG(g, COC, 360, 1890 - zy(0), 112, t, 0.6, p => { yuz(p, gul2(t, 0.4), [0, 0], 0.8, 0, 1); p.elA = [-1.3, 0.2]; p.elB = [1.3, 0.2]; p.elTipA = p.elTipB = 'acik'; }); cocG(g, KIZ, 690, 1890 - zy(1.4), 112, t, 1.7, p => { yuz(p, gul2(t, 1.4), [0, 0], 0.8, 0, 1); p.elA = [-1.3, 0.2]; p.elB = [1.3, 0.2]; p.elTipA = p.elTipB = 'acik'; }); }, NURI); guzYel(ctx, t, 34, 1, ['#f8c0d0', '#ffe08a', '#a8e0d0', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'gun', gec: SS }),
  // 6. bak ey habîbim: gök açılır
  plan(16.02, 18.85, (u, t) => kamYol(t, [[15.5, 540, 1040, 1.0], [19.4, 540, 900, 1.12]]), (ctx, t, u, k) => {
    gokGenisY(ctx, t, k, 'gece'); const a = gc(t, 16.1, 18.4); isinlar(ctx, 540, 60, 2000, 0.4 + 0.5 * a, t, '#fff2cc'); isikHale(ctx, 540, 260, 1000, 0.5 + 0.5 * a, '#fff4d8'); kat(ctx, k, 0.8, c => { for (const [x, y, s, d] of [[250, 520, 1.3, -1], [830, 560, 1.35, 1], [110, 860, 1.2, -1], [980, 880, 1.2, 1]]) bulutH(c, x + d * (60 + 330 * a), y - 40 * a, s, 1); }); kat(ctx, k, 0.95, c => c.drawImage(onbellek('kumR', 1500, 760, g => { g.lineJoin = 'round'; for (const [x, y, w, h, q] of [[240, 170, 760, 420, '#8a6a8c'], [1260, 200, 760, 420, '#7e6086'], [750, 80, 900, 560, '#b0866c']]) { g.beginPath(); g.ellipse(x, y + h, w, h, 0, 0, 7); boya(g, gradD(g, y, 760, [[0, hexKar(q, '#ffe6b0', 0.45)], [1, q]]), KONTUR, 7); } }), -210, 1400)); isikHale(ctx, 540, 1390, 420, 0.75 + 0.2 * Math.sin(t * 2), '#fff6da'); nurR(ctx, 540, 1330, 250, t, 0.95); isikTane(ctx, t, 540, 1400, 20, 560, 620, 1, '#fff4d0'); yakinToz(ctx, t, k, '#e8ecff', 0.4, 18);
  }, { renk: 'gece', gec: SS }),
  // 7. bulutların arasından emredilen yere bakış
  plan(18.85, 22.7, (u, t) => kamYol(t, [[18.4, 540, 960, 1.0], [23.3, 540, 970, 1.06]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'safak', y0: 1010, par: 0.4 }); const a = aralik(t, 18.4, 23.2); for (let i = 0; i < 12; i++) { const q = (i / 12 + a * 1.35) % 1.35, s = 0.6 + 2.6 * q * q, b = i * 2.4 + 0.5, X = 540 + Math.cos(b) * (260 + 900 * q * q), Y = 960 + Math.sin(b) * (330 + 1150 * q * q); const al = Math.min(1, q * 5) * (1 - gc(q, 0.95, 1.2)) * (i / 12 + a * 1.35 < 1.35 ? 1 : 0); bulutH(ctx, X, Y, s, al); } isikHale(ctx, 540, 900, 760, 0.5 * (1 - 0.5 * a), '#fff4d8'); yakinToz(ctx, t, k, '#fff0e0', 0.4, 18);
  }, { renk: 'altin', gec: SS }),
  // 8. uçsuz bucaksız bir deniz
  plan(22.7, 25.86, (u, t) => kamYol(t, [[22.2, 540, 1010, 1.12], [26.4, 540, 990, 1.0]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'gun', y0: 900, par: 0.7 }); isikli(ctx, g => { for (let i = 0; i < 5; i++) kusE(g, -80 + (t - 22.2) * 170 - i * 74, 560 + 34 * Math.abs(i - 2) + 14 * Math.sin(t * 1.6 + i), 0.42, t + i * 0.25, 1); }, NURI); yakinToz(ctx, t, k, '#f0ffff', 0.3, 14);
  }, { renk: 'gun', gec: SS }),
  // 9. denizin ortasında küçücük bir ada
  plan(25.86, 27.92, (u, t) => kamYol(t, [[25.4, 540, 1000, 1.0], [28.5, 540, 1110, 1.5]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'gun', y0: 900, par: 0.5 }); kat(ctx, k, 1, c => adaR(c, 540, 1190, 0.3, t)); yakinToz(ctx, t, k, '#f0ffff', 0.3, 14);
  }, { renk: 'gun', gec: SS }),
  // 10. adanın üstünde bir ağaç
  plan(27.92, 29.98, (u, t) => kamYol(t, [[27.4, 540, 1040, 1.0], [30.5, 540, 1010, 1.09]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'gun', y0: 900, par: 0.4 }); kat(ctx, k, 1, c => adaR(c, 540, 1330, 1.22, t)); guzYel(ctx, t, 8, 0.7, ['#a8d878', '#c8e89a']); yakinToz(ctx, t, k, '#f0ffff', 0.3, 14);
  }, { renk: 'gun', gec: SS }),
  // 11. ağacın üstünde bir kuş
  plan(29.98, 32.26, (u, t) => kamYol(t, [[29.5, 560, 1000, 1.06], [32.8, 640, 960, 1.22]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'gun', y0: 900, par: 0.4 }); kat(ctx, k, 1, c => { adaR(c, 540, 1330, 1.22, t); const e = yumusak(aralik(t, 29.7, 31.1)); kusR(c, kar(1180, 762, e), kar(420, 814, e) - 110 * Math.sin(Math.PI * e), 0.62, t, { kanat: 1 - gc(t, 31.0, 31.2), cam: 1, yon: e < 0.97 ? -1 : 1 }); }); yakinToz(ctx, t, k, '#f0ffff', 0.3, 14);
  }, { renk: 'gun', gec: SS }),
  // 12. kuşun ağzında bir miktar çamur
  plan(32.26, 34.76, (u, t) => kamYol(t, [[31.8, 540, 1000, 1.0], [35.4, 580, 980, 1.1]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'gun', y0: 1050, par: 0.3 }); dalR(ctx, t, k, 0); isikli(ctx, g => kusR(g, 420, 1080, 2.15, t, { cam: 1, bx: 0.4, by: 0.4, bas: 0.05 * Math.sin(t * 1.7) }), NURI); yakinToz(ctx, t, k, '#f0ffff', 0.3, 14);
  }, { renk: 'gun', gec: SS }),
  // 13. yâ Rabbi bu nedir
  plan(34.76, 36.72, (u, t) => kamYol(t, [[34.3, 540, 1000, 1.0], [37.3, 540, 980, 1.06]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'aksam', y0: 940, par: 0.4 }); kat(ctx, k, 1, c => { adaR(c, 540, 1300, 0.62, t); kusR(c, 652, 1036, 0.32, t, { cam: 1 }); }); const a = gc(t, 34.9, 36.2); isinlar(ctx, 540, -60, 1900, 0.4 + 0.4 * a, t, '#fff2cc'); isikSutun(ctx, 540, 1240, 1500, 0.4 * a, t); bulutH(ctx, 130, 330, 1.2); bulutH(ctx, 960, 390, 1.25); nurR(ctx, 540, 380, 230, t, 0.9); isikTane(ctx, t, 540, 900, 18, 700, 700, a, '#fff4d0'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 14. o ada dünyadır
  plan(36.72, 40.36, (u, t) => kamYol(t, [[36.2, 540, 1010, 1.0], [41.0, 540, 990, 1.08]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'gun', y0: 900, par: 0.5 }); const e = yumusak(aralik(t, 37.3, 38.3)); kat(ctx, k, 1, c => { if (e < 1) { c.save(); c.globalAlpha *= 1 - e; adaR(c, 540, 1300, 0.9 - 0.1 * e, t); c.restore(); } if (e > 0) { isikHale(c, 540, 1010, 620, 0.6 * Math.sin(Math.PI * Math.min(1, e)) + 0.25 * e, '#fffbe0'); suOnR(c, 540, 1230, t, e, () => dunyaR(c, 540, 1060 + 120 * (1 - e), kar(210, 292, e), t, e)); } for (let i = 0; i < 3; i++) { const b = t * 0.35 + i * 2.1; if (Math.sin(b) > -0.4) bulutH(c, 540 + 430 * Math.cos(b), 900 + 70 * Math.sin(b), 0.32, 0.9 * e); } }); yakinToz(ctx, t, k, '#f0ffff', 0.3, 14);
  }, { renk: 'gun', gec: SS }),
  // 15. ağaç insanlık
  plan(40.36, 43.36, (u, t) => kamYol(t, [[39.9, 540, 1040, 1.0], [43.9, 540, 1020, 1.07]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'gun', y0: 900, par: 0.4 }); kat(ctx, k, 1, c => adaR(c, 540, 1360, 1.42, t, { cic: aralik(t, 40.5, 42.6) })); isikli(ctx, g => { const L = [[NNE, 190, 1385, 44], [HLK, 310, 1395, 47], [HNM, 428, 1402, 46], [ALI, 655, 1402, 48], [KIZ, 762, 1398, 52], [DDE, 872, 1388, 46]]; L.forEach(([K, x, z, R], i) => { const q = yumusak(aralik(t, 40.3 + i * 0.14, 40.8 + i * 0.14)), C = K.cocuk || 1; if (q <= 0) return; g.save(); g.globalAlpha *= Math.min(1, q * 2); (K.cocuk ? cocG : kisiG)(g, K, x, z + 40 * (1 - q), R, t, i * 0.9, p => { yuz(p, gul2(t, i * 0.7), [i < 3 ? 0.4 : -0.4, 0], 0.7, 0, 1); const sl = 6 * Math.sin(t * 2.6), hz = q => [q, 1262 + sl]; const so = [130, 250, 369, 596, 709, 817][i], sg = [250, 369, 487, 709, 817, 930][i]; p.elA = hedef(p, C, ...hz(so)); p.elB = hedef(p, C, ...hz(sg)); p.elTipA = p.elTipB = 'yumruk'; }); g.restore(); }); }, NURI); yakinToz(ctx, t, k, '#f0ffff', 0.3, 14);
  }, { renk: 'gun', gec: SS }),
  // 16. kuş senin ümmetin
  plan(43.36, 45.22, (u, t) => kamYol(t, [[42.9, 540, 980, 1.0], [45.8, 540, 960, 1.08]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'safak', y0: 1120, par: 0.6 }); isikHale(ctx, 540, 880, 620, 0.85, '#fff4d0'); isinlar(ctx, 540, 860, 1100, 0.4, t, '#fff2c8'); isikli(ctx, g => { const RN = [['#7cc0a0', '#b4e4cc', '#fff6e4', '#f2a24c'], ['#e89a6a', '#f8c8a0', '#fff6e4', '#d87a3c'], ['#b094d4', '#d8c8f0', '#fff6e4', '#f2a24c'], ['#f0c04c', '#fae090', '#fff6e4', '#e08a3c']]; for (let i = 0; i < 8; i++) { const a = -2.75 + i * 0.336 + 0.05 * Math.sin(t * 1.4); kusR(g, 540 + 420 * Math.cos(a), 930 + 430 * Math.sin(a) + 12 * Math.sin(t * 2 + i), 0.44, t + i * 0.23, { kanat: 1, ren: RN[i % 4], yon: i < 4 ? 1 : -1 }); } kusR(g, 500, 930 + 14 * Math.sin(t * 2.2), 1.5, t, { kanat: 1, cam: 1 }); }, NURI); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 17. ağzındaki çamur ümmetinin günahları
  plan(45.22, 47.98, (u, t) => kamYol(t, [[44.8, 540, 1000, 1.05], [48.6, 680, 960, 1.3]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'aksam', y0: 1050, par: 0.2 }); dalR(ctx, t, k, 0); isikli(ctx, g => kusR(g, 400, 1080, 2.15, t, { cam: 1.12, goz: t % 2.6 < 0.13 ? 'kapali' : 'uzgun', bx: 0.5, by: 0.7, bas: 0.08 + 0.03 * Math.sin(t * 1.4) }), NURI); for (let i = 0; i < 6; i++) { const v = (t * 0.45 + i / 6) % 1; ctx.save(); ctx.globalAlpha *= 0.8 * Math.sin(Math.PI * v) * gc(t, 45.6, 46.3); lekeH(ctx, 830 + 120 * Math.sin(i * 2.1) * (0.5 + v), 800 - 190 * v, 13 + 5 * (i % 3), i + 2); ctx.restore(); } kararti(ctx, 0.12, '40,30,70'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 18. deniz benim rahmetimdir
  plan(47.98, 50.14, (u, t) => kamYol(t, [[47.5, 540, 960, 1.12], [50.7, 540, 1000, 1.0]]), (ctx, t, u, k) => {
    const a = gc(t, 47.8, 49.2); denizR(ctx, t, k, { v: 'safak', y0: 820, par: 0.6 + 0.4 * a, nur: a }); bulutH(ctx, 90, 420 - 20 * a, 1.0); bulutH(ctx, 1000, 460 - 20 * a, 1.05); isikTane(ctx, t, 540, 1700, 30, 1100, 1200, a, '#fffbe0'); yakinToz(ctx, t, k, '#fff8e0', 0.5, 20);
  }, { renk: 'altin', gec: SS }),
  // 19. ümmetinin günahlarına bak
  plan(50.14, 51.66, (u, t) => kamYol(t, [[49.7, 600, 1000, 1.05], [52.2, 680, 980, 1.18]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'safak', y0: 900, par: 0.5, nur: 0.6 }); isikli(ctx, g => kusR(g, 380, 1000 + 12 * Math.sin(t * 2.4), 1.8, t, { kanat: 1, cam: 1.05, by: 0.8, bx: 0.4 }), NURI); yakinToz(ctx, t, k, '#fff8e0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 20. rahmet denizime bak: çamur denizde kaybolur
  plan(51.66, 54.9, (u, t) => kamYol(t, [[51.2, 540, 990, 1.12], [55.5, 540, 1010, 1.0]]), (ctx, t, u, k) => {
    const d = aralik(t, 51.8, 52.35), h = t - 52.35; denizR(ctx, t, k, { v: 'safak', y0: 820, par: 0.8, nur: 0.7 + 0.3 * gc(t, 52.3, 53.4) }); kat(ctx, k, 1, c => { adaR(c, 250, 960, 0.24, t, { cic: 1 }); if (h > 0) for (let i = 0; i < 4; i++) { const q = aralik(h, i * 0.28, 2.0 + i * 0.28); if (q <= 0 || q >= 1) continue; c.beginPath(); c.ellipse(560, 1250, 40 + 700 * q, 12 + 170 * q, 0, 0, 7); c.strokeStyle = `rgba(255,252,226,${0.95 * (1 - q)})`; c.lineWidth = 12 * (1 - q) + 3; c.stroke(); } if (h > 0) isikHale(c, 560, 1250, 520, 0.8 * gc(h, 0, 0.3) * (1 - 0.6 * gc(h, 0.8, 2.4)), '#fffbe0'); if (d < 1) camurR(c, 560, kar(720, 1250, d * d), 36 * (1 - 0.35 * d), t); }); const u2 = yumusak(aralik(t, 52.0, 54.9)); isikli(ctx, g => kusR(g, kar(430, 700, u2), kar(780, 520, u2) + 14 * Math.sin(t * 2.4), kar(1.0, 0.72, u2), t, { kanat: 1, goz: h > 0.1 ? 'mutlu' : 'acik', agiz: h > 0.1 ? 0.5 + 0.5 * Math.sin(t * 9) : 0.6 }), NURI); if (h > 0) for (let i = 0; i < 12; i++) { const v = aralik(h, 0.1 + i * 0.06, 1.5 + i * 0.06); if (v > 0 && v < 1) { ctx.save(); ctx.globalAlpha *= Math.min(1, v * 6, (1 - v) * 4); cicekR(ctx, 560 + Math.sin(i * 2.7) * 330 * v, 1230 - 420 * v * (0.5 + ((i * 0.61) % 1) * 0.7) + 130 * v * v, 13, ['#ffd0dc', '#fff6ec', '#ffe39a'][i % 3]); ctx.restore(); } } yakinToz(ctx, t, k, '#fff8e0', 0.5, 20);
  }, { renk: 'altin', gec: SS }),
  // kapanış
  plan(54.9, 60.7, (u, t) => kamYol(t, [[54.4, 540, 1080, 1.0], [60.8, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    denizR(ctx, t, k, { v: 'safak', y0: 1120, par: 0.4, nur: 0.3 }); kat(ctx, k, 1, c => c.drawImage(onbellek('kumsalR', 1500, 640, g => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(-20, 90); g.bezierCurveTo(360, 10, 800, 60, 1520, 20); g.lineTo(1520, 660); g.lineTo(-20, 660); g.closePath(); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 40; g.stroke(); boya(g, gradD(g, 20, 640, [[0, '#ffeec4'], [1, '#e8bc80']]), KONTUR, 6); const r = rastgele(6); for (let i = 0; i < 70; i++) { g.fillStyle = ['rgba(170,120,70,0.35)', 'rgba(255,255,255,0.7)'][i % 2]; g.beginPath(); g.ellipse(1500 * r(), 110 + 500 * r(), 7 + 8 * r(), 4 + 3 * r(), 0, 0, 7); g.fill(); } }), -210, 1560)); isikli(ctx, g => { const n = (p, f, b = 0) => { yuz(p, (t + f) % 3 < 1.6 ? 'mutlu' : 'acik', [0.1, 0], 0.7, 0, 1); p.basEgim = b + 2 * Math.sin(t + f); }; kisiG(g, BEY, 205, 1790, 112, t, 0.4, p => n(p, 2, 4)); kisiG(g, HNM, 455, 1795, 108, t, 1.4, p => n(p, 1, -3)); kisiG(g, NNE, 655, 1805, 98, t, 2.0, p => n(p, 0.3, -4)); cocG(g, COC, 325, 1892, 114, t, 0.8, p => { n(p, 0.6, 3); p.elA = [-1.25, 0.3 + 0.15 * Math.sin(t * 5)]; p.elTipA = 'acik'; }); cocG(g, KIZ, 565, 1892, 112, t, 1.8, p => { n(p, 2.2, -3); p.elB = [1.25, 0.3 + 0.15 * Math.sin(t * 5 + 1)]; p.elTipB = 'acik'; }); kusR(g, kar(1240, 820, yumusak(aralik(t, 55.2, 56.8))), 1330 + 10 * Math.sin(t * 2), 0.52, t, { kanat: 1, yon: -1, goz: 'mutlu' }); }, NURI); kalpUcus(ctx, t, 380, 1150, 7, 0.8, 330, 380); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


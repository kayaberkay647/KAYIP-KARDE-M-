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

const BASLIK = { satir: [['Annemin', 92], ['TERLİKLERİ', 124, 1]], y: 184, son: 2.6 };
const KAP = { t0: 132.35, y: 236, satir: [['Özlemi olan kalpler', 88], ['burada sarılıyor', 108, 1]], ren: ['#ff8a92', '#e04a66'], el: 'ogl' };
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
const BAB = KARAKTER.bab, OGL = KARAKTER.ogl, ANN = KARAKTER.ann, NIN = KARAKTER.nin, USTA = KARAKTER.usta, KDN = KARAKTER.kdn, KIZ = KARAKTER.kiz;
const S_BAB = [[7.9, 8.58], [20.54, 21.0], [37.02, 39.46], [105.44, 107.22]], S_OGL = [[10.4, 11.64], [12.32, 13.26], [101.38, 104.08]];
const IGH = { sol: true, a: 0.34, b: 0.2, isik: '#ffe2a0', golge: '#6a4a5c' };
const babG = (g, x, z, R, t, f, fn) => gomT(g, kisiG(g, BAB, x, z, R, t, f, fn)), babB = (g, x, y, R, t, f, fn) => { const p = bustG(g, BAB, x, y, R, t, f, fn); gomT(g, p); return p; }, babK = (g, x, z, R, t, f, fn) => gomT(g, koltG(g, BAB, x, z, R, t, f, fn));
const hatira = (ctx, a = 0.5) => { ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(540, 960, 380, 540, 960, 1180); g.addColorStop(0, 'rgba(255,226,160,0)'); g.addColorStop(1, 'rgba(255,214,140,0.95)'); ctx.fillStyle = g; ctx.fillRect(-200, -200, 1480, 2320); ctx.restore(); };
const SRT = ['#e8a24a', '#d8763c', '#f2c46a'];

const CEKIMLER = [
  // ütüsüzdü babamın üstündeki gömlek
  plan(0, 2.42, (u, t) => kamYol(t, [[-0.3, 540, 1000, 1.0], [3.1, 540, 1010, 1.07]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => babB(g, 540, 900, 186, t, 0.3, p => { yuz(p, gz(t, 'yari'), [0.4, 0.6], 0.6, -0.6, -0.35); p.basEgim = 7; }), IGA); guzYel(ctx, t, 10, 0.8, SRT); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin' }),
  // hiçbir şey bir daha doğru düzgün gitmeyecek
  plan(2.42, 7.68, (u, t) => kamYol(t, [[1.9, 540, 1080, 1.0], [8.3, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { bankS(g, 640, 1560, 560); babK(g, 640, 1560, 112, t, 0.3, p => { yuz(p, 'yari', [0.3, 0.8], 0.5, -0.7, -0.45); p.basEgim = 11 + Math.sin(t * 0.9); }); ark6(g, OGL, 250, 1880, 150, t, 1.2, { basEgim: 4 + 2 * Math.sin(t) }); }, IGA); guzYel(ctx, t, 16, 0.9, SRT); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // “Efendim” dedi, yüzüme bakmadan
  plan(7.68, 10.18, (u, t) => kamYol(t, [[7.2, 540, 1080, 1.0], [10.8, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { bankS(g, 660, 1700, 620); babK(g, 690, 1700, 132, t, 0.3, p => { yuz(p, gz(t, 'yari'), [0.9, 0.5], 0.5, -0.6, -0.3); kon(p, t, S_BAB, -0.3); p.basEgim = 9; p.don = 0.35; }); cocG(g, OGL, 235, 1800, 150, t, 1.2, p => { yuz(p, gz(t + 1), [0.8, -0.4], 0.8, -0.7, -0.4); p.don = 0.3; p.basEgim = 3; p.elA = [-0.5, 2.2]; p.elB = [0.5, 2.2]; }); }, IGA); guzYel(ctx, t, 12, 0.8, SRT); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // “Annem öldü baba”
  plan(10.18, 13.68, (u, t) => kamYol(t, [[9.7, 540, 1000, 1.0], [14.3, 540, 980, 1.08]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'aksam'); const s = gc(t, 11.6, 12.6); isikli(ctx, g => { const P = bustG(g, OGL, 540, 920, 196, t, 1.2, p => { yuz(p, gz(t), [0.1, -0.35], 0.7, -0.9, -0.6); kon(p, t, S_OGL, -0.6); p.basEgim = 2; }); kizarO(g, OGL, P, gc(t, 10.6, 11.6)); gozYasi(g, OGL, P, 1, s * (0.35 + 0.75 * aralik(t, 12.6, 13.9))); gozYasi(g, OGL, P, -1, 0.9 * gc(t, 12.4, 13.8)); }, IGA); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // sesimin tellerinden yüz tane kuş uçmuş gibi
  plan(13.68, 17.72, (u, t) => kamYol(t, [[13.2, 540, 1080, 1.0], [15.2, 540, 1070, 1.02], [18.3, 540, 1020, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); telKusT(ctx, t, 15.25); isikli(ctx, g => cocG(g, OGL, 540, 1810, 158, t, 1.2, p => { yuz(p, gz(t), [0, -0.9], 0.8, -0.85, -0.45); p.basEgim = 1.4 * Math.sin(t * 14) * gc(t, 16.6, 16.9); p.elA = [-0.5, 2.2]; p.elB = [0.5, 2.2]; }), IGA); tuyH(ctx, t, 540, 760, 8, gc(t, 15.6, 16.2)); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // kollarını açıp “Gel buraya”
  plan(17.72, 22.0, (u, t) => kamYol(t, [[17.2, 540, 1080, 1.0], [22.6, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'aksam' }); const n = yumusak(aralik(t, 18.0, 18.7)) * (1 - yumusak(aralik(t, 18.9, 19.6))), q = yumusak(aralik(t, 19.6, 20.5)); isikli(ctx, g => { bankS(g, 540, 1700, 700); babK(g, 540, 1700 - 10 * n, 136 + 3 * n, t, 0.3, p => { yuz(p, n > 0.3 ? 'kapali' : gz(t), [0, 0.1 * (1 - q)], 0.6, kar(-0.6, -0.35, q), kar(-0.3, 0.3, q)); kon(p, t, S_BAB, kar(-0.3, 0.3, q)); p.basEgim = 5 * (1 - q); p.elA = ara([-0.55, 2.2], [-1.95, 0.95], q); p.elB = ara([0.55, 2.2], [1.95, 0.95], q); if (q > 0.2) p.elTipA = p.elTipB = 'acik'; }); }, IGA); isikHale(ctx, 540, 1200, 560, 0.35 * q, '#ffe2a8'); guzYel(ctx, t, 10, 0.8, SRT); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // annemin geri geleceğine inanarak koştum babama
  plan(22.0, 26.72, (u, t) => kamYol(t, [[21.5, 540, 1080, 1.0], [27.3, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'aksam' }); const q = yumusak(aralik(t, 22.6, 27.0)), m = gc(t, 23.6, 24.6); siluetT(ctx, 0.9 * m, c => kisiG(c, ANN, 790, 1500, 104, t, 1.4, p => { mut(p, t, 1, -0.4, 0.2); p.elA = [-1.7, 1.2]; p.elB = [1.7, 1.2]; p.elTipA = p.elTipB = 'acik'; })); isikli(ctx, g => { bankS(g, 430, 1560, 480); babK(g, 430, 1560, 110, t, 0.3, p => { yuz(p, gz(t), [0.1, 0.5], 0.6, -0.4, 0.3); p.elA = [-1.95, 0.95]; p.elB = [1.95, 0.95]; p.elTipA = p.elTipB = 'acik'; }); const R = kar(168, 128, q), z = kar(2010, 1720, q) - 26 * Math.abs(Math.sin(t * 7.4)); arkaKisi(g, OGL, { x: kar(660, 480, q), zemin: z, R, faz: t * 7.4, har: 0.9, egim: 3 * Math.sin(t * 7.4), basEgim: 0, elA: [-1.5, 1.3 + 0.4 * Math.sin(t * 7.4)], elB: [1.5, 1.3 - 0.4 * Math.sin(t * 7.4)], elTipA: 'acik', elTipB: 'acik' }, t); }, IGA); isikTane(ctx, t, 790, 1200, 16, 500, 260, m, '#fff0b8'); guzYel(ctx, t, 10, 0.8, SRT); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // başımı göğsüne dayayıp
  plan(26.72, 32.84, (u, t) => kamYol(t, [[26.2, 540, 1080, 1.0], [33.4, 540, 1050, 1.12]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'aksam' }); isikHale(ctx, 540, 1250, 560, 0.45, '#ffe2a8'); isikli(ctx, g => sarilT(g, BAB, OGL, 540, 1740, 150, t, 0.4, 0.25 + 0.75 * aralik(t, 28, 32)), IGA); guzYel(ctx, t, 14, 0.9, SRT); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // böğüre böğüre ağladım; “Tamam evladım, tamam, tamam”
  plan(32.84, 41.42, (u, t) => kamYol(t, [[32.3, 540, 1040, 1.0], [42.0, 540, 1000, 1.1]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'aksam'); const h = 5 * Math.sin(t * 6) * (1 - gc(t, 38.6, 40.4)); isikli(ctx, g => { const P = babB(g, 540, 780, 190, t, 0.3, p => { yuz(p, t > 40.2 ? 'kapali' : gz(t, 'yari'), [-0.1, 0.7], 0.5, -0.85, -0.45); kon(p, t, S_BAB, -0.35); p.basEgim = -6; p.elA = hedef(p, 1, 470, 1330); p.elB = hedef(p, 1, 610, 1190); }); gozYasi(g, BAB, P, 1, 1.1 * aralik(t, 39.2, 41.0)); arkaKisi(g, OGL, { x: 500, zemin: 2090 + h, R: 205, faz: t, basEgim: 7, egim: 1.2 * Math.sin(t * 6), elA: [-1.75, 0.75], elB: [1.75, 0.75], elTipA: 'acik', elTipB: 'acik' }, t); elCiz(g, BAB, 190, [662 + 5 * Math.sin(t * 2.1), 1180 + 12 * Math.sin(t * 2.1)], -1, 'acik', t, derece(-98 + 4 * Math.sin(t * 2.1))); }, IGA); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // neyin eksik kaldığını anlamıştım: annem ölmüştü
  plan(41.42, 46.86, (u, t) => kamYol(t, [[40.9, 540, 1080, 1.0], [47.5, 540, 1050, 1.06]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'aksam' }); kiyiE(ctx, k, 1); const a = gc(t, 42.8, 43.6), b = yumusak(aralik(t, 45.4, 46.9)); isikli(ctx, g => { gomT(g, Object.assign({ R: 120, x: 230, y: 1130, egim: 0 }), 1); arkaOtur(g, BAB, 225, 1690, 122, t, {}); arkaOtur(g, OGL, 520, 1700, 142, t, {}); }, IGA); siluetT(ctx, 0.92 * a * (1 - b), c => { c.save(); c.translate(0, -260 * b); arkaOtur(c, ANN, 815, 1690, 118, t, {}); c.restore(); }); isikTane(ctx, t, 810, kar(1500, 1000, b), 26, 700, 300, a * (1 - gc(t, 46.4, 47.2)), '#fff0b8'); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // sabah gözümü açtığımda
  plan(46.86, 49.7, (u, t) => kamYol(t, [[46.4, 540, 1080, 1.0], [50.3, 540, 1100, 1.08]]), (ctx, t, u, k) => {
    salonT(ctx, t, { oda: 1, gunes: 1, bos: 1 }); isikli(ctx, g => { yatakS(g, 590, 1680, 820, '#c99a72'); uyuyanCocuk(g, OGL, 590, 1680, 820, 140, t, '#8fc0a8', '#eef6ee', 0.2); }, IGH); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // yokluğunu beynimde bir dinamit patlarcasına hatırlamam
  plan(49.7, 52.72, (u, t) => kamYol(t, [[49.2, 540, 980, 1.0], [53.3, 540, 960, 1.08]]), (ctx, t, u, k) => {
    salonT(ctx, t, { oda: 1, gunes: 0.6, bos: 1 }); kararti(ctx, 0.3 * gc(t, 50.2, 51.0), '60,50,100'); anlamaT(ctx, t, 50.42, 540, 860); isikli(ctx, g => { const P = bustG(g, OGL, 540, 920, 188, t, 1.2, p => { yuz(p, t < 50.0 ? 'yari' : t < 51.6 ? 'genis' : gz(t), [0, kar(0, 0.35, gc(t, 51.6, 52.2))], 0.6, kar(0, -0.95, gc(t, 50.3, 50.7)), kar(0, -0.6, gc(t, 50.3, 50.9))); p.basEgim = 5 * gc(t, 51.5, 52.3); }); gozYasi(g, OGL, P, 1, 1.0 * aralik(t, 51.4, 52.9)); }, IGH); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // mutfak kapısından babamı izledim
  plan(52.72, 57.12, (u, t) => kamYol(t, [[52.2, 540, 1080, 1.0], [57.7, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    mutfakM(ctx, t, 0); isikli(ctx, g => { babG(g, 830, 1700, 118, t, 0.3, p => { yuz(p, gz(t), [-0.5, 0.75], 0.6, -0.55, -0.25); p.basEgim = -7 + 2 * Math.sin(t * 1.6); p.elA = hedef(p, 1, 706 + 8 * Math.sin(t * 3), 1318); p.elB = [0.7, 1.9]; p.elTipA = 'yumruk'; }); }, IGH); tavaT(ctx, 506, 1312 + 4 * Math.sin(t * 3), 1.0, t); isikli(ctx, g => { kut(g, -120, -300, 210, 2500, 0, '#fffaf0', 8, KONTUR); ark6(g, OGL, 165, 1990, 162, t, 1.2, { basEgim: 6 }); }, IGH); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // masada bir tabak ve mutfakta bir anne eksikti
  plan(57.12, 60.4, (u, t) => kamYol(t, [[56.6, 540, 1080, 1.0], [61.0, 540, 1090, 1.07]]), (ctx, t, u, k) => {
    mutfakM(ctx, t, 0); const a = gc(t, 58.4, 58.9) * (1 - gc(t, 59.5, 60.3)), T = 1420; siluetT(ctx, 0.95 * a, c => kisiG(c, ANN, 540, 1660, 108, t, 1.4, p => { mut(p, t, 1, 0, 0.2); })); isikli(ctx, g => { babG(g, 215, 1680, 108, t, 0.3, p => { yuz(p, 'yari', [0.3, 0.8], 0.5, -0.7, -0.4); p.basEgim = 7; }); cocG(g, OGL, 870, 1690, 150, t, 1.2, p => { yuz(p, gz(t), [-0.8, 0.1], 0.6, -0.8, -0.4); p.basEgim = -5; p.don = -0.3; }); masaN(g, 540, 1800, 960, 1.45); tabakS(g, 230, T + 40, 0.95); tabakS(g, 850, T + 40, 0.95); }, IGH); ctx.save(); ctx.setLineDash([24, 17]); ctx.lineDashOffset = -t * 18; ctx.strokeStyle = 'rgba(208,84,112,0.95)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(540, T + 40, 112, 32, 0, 0, 7); ctx.stroke(); ctx.restore(); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // banyoda bir diş fırçası ve bir anne eksikti
  plan(60.4, 65.16, (u, t) => kamYol(t, [[59.9, 540, 1080, 1.0], [65.8, 540, 1080, 1.07]]), (ctx, t, u, k) => {
    banyoY(ctx, t); const a = gc(t, 60.6, 61.4) * (1 - gc(t, 64.2, 65.0)); aynaT(ctx, t, c => { siluetT(c, 0.95 * a, d => bustG(d, ANN, 700, 660, 84, t, 1.4, p => { mut(p, t, 1, -0.4, 0.2); p.basEgim = -6; })); isikli(c, g => bustG(g, OGL, 430, 760, 96, t, 1.2, p => { yuz(p, gz(t), [kar(0.6, 0.1, gc(t, 64.2, 64.8)), kar(-0.1, 0.5, gc(t, 64.2, 64.8))], 0.6, -0.75, -0.4); p.basEgim = 4; }), NURI); });
    kut(ctx, -60, 1290, 1200, 74, 20, '#fffaf0', 8, KONTUR); kut(ctx, 40, 1364, 1000, 800, 10, '#8ab8c8', 8, KONTUR); for (const q of [60, 550]) kut(ctx, q, 1392, 470, 700, 14, '#a4ccd8', 6, KONTUR); ctx.beginPath(); ctx.ellipse(540, 1292, 230, 44, 0, 0, 7); boya(ctx, '#e4f0f4', KONTUR, 8); ctx.beginPath(); ctx.ellipse(540, 1296, 186, 28, 0, 0, 7); boya(ctx, '#c4dce6', KONTUR, 4); kut(ctx, 520, 1130, 40, 130, 12, '#b8c4d4', 7, KONTUR); kut(ctx, 520, 1120, 40, 100, 12, '#dfe6ee', 6, KONTUR); sabunT(ctx, 190, 1236, 1.05); bardakT(ctx, 880, 1226, 1.05, t, gc(t, 62.5, 63.2)); yakinToz(ctx, t, k, '#ffffff', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // salondaki çiçeklerde su, tül perdenin altında güneşlik
  plan(65.16, 70.14, (u, t) => kamYol(t, [[64.7, 540, 1080, 1.0], [67.2, 540, 1080, 1.03], [70.8, 540, 960, 1.16]]), (ctx, t, u, k) => {
    salonT(ctx, t, { gunes: gc(t, 67.2, 68.4) }); isikli(ctx, g => { kut(g, 250, 1180, 580, 44, 14, '#c98e60', 7, KONTUR); for (const q of [286, 760]) kut(g, q, 1220, 34, 440, 6, '#a87048', 6, KONTUR); vazoT(g, 540, 1138, 1.25, t); }, IGH); for (let i = 0; i < 4; i++) yaprakUcT(ctx, [380, 720, 440, 660][i], 1010, 0.9, t, (t - 65.2 - i * 1.1) / 2.4); yakinToz(ctx, t, k, '#fff0d0', 0.5, 20);
  }, { renk: 'gun', gec: SS }),
  // televizyonda saçma bir program ve bir anne eksikti
  plan(70.14, 73.5, (u, t) => kamYol(t, [[69.7, 540, 1080, 1.0], [74.1, 540, 1090, 1.06]]), (ctx, t, u, k) => {
    salonT(ctx, t, {}); const a = gc(t, 70.4, 71.0) * (1 - gc(t, 72.5, 73.3)); isikli(ctx, g => berjerT(g, 330, 1720, 1.04, '#f0b8c4', '#d8909e'), IGH); siluetT(ctx, 0.95 * a, c => koltG(c, ANN, 330, 1700, 122, t, 1.4, p => { mut(p, t, 1, 0.5, 0.1); p.basEgim = 4; })); tvT(ctx, 800, 1640, 0.74, t, 0.6); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // evimizin sokağa bakan camından “hadi hayırlı işler”, “hadi iyi dersler” diyen bir ses eksikti
  plan(73.5, 82.1, (u, t) => kamYol(t, [[73.0, 540, 900, 1.05], [75.6, 540, 1080, 1.0], [82.7, 540, 1050, 1.06]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun', agac: 0 }); const a = gc(t, 74.4, 75.4) * (1 - gc(t, 80.3, 81.3)); cepheT(ctx, t, c => siluetT(c, 0.97 * a, d => bustG(d, ANN, 540, 690, 84, t, 1.4, p => { mut(p, t, 1, 0, 0.5); p.basEgim = 3 * Math.sin(t * 1.5); p.elB = [1.25, 0.1 + 0.16 * Math.sin(t * 6)]; p.elTipB = 'acik'; }))); kalpUcus(ctx, t, 540, 620, 4, a, 220, 220);
    isikli(ctx, g => { const L = gc(t, 80.6, 81.4); babG(g, 320, 1830, 116, t, 0.3, p => { L > 0.5 ? yuz(p, 'yari', [0.2, 0.5], 0.6, -0.7, -0.4) : yuz(p, gz(t), [0.5, -0.9], 0.8, -0.2, 0.3); p.basEgim = kar(8, 4, L); }); cocG(g, OGL, 740, 1850, 156, t, 1.2, p => { L > 0.5 ? yuz(p, gz(t), [0, 0.5], 0.6, -0.8, -0.5) : yuz(p, gz(t + 1), [-0.4, -0.9], 0.8, 0, 0.5); p.basEgim = kar(-7, -2, L); }); cantaR(g, 462, 1500, 0.92); }, NURI); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // hâlimi soran komşular
  plan(82.1, 87.46, (u, t) => kamYol(t, [[81.6, 540, 1080, 1.0], [88.0, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'gun', kay: 0 }); isikli(ctx, g => { kisiG(g, USTA, 180, 1730, 108, t, 0.4, p => { mut(p, t, 0.4, 0.6, 0.4); p.basEgim = 6; p.don = 0.3; }); kisiG(g, KDN, 905, 1730, 106, t, 1.7, p => { mut(p, t, 1.7, -0.6, 0.4); p.basEgim = -6; p.don = -0.3; }); kisiG(g, NIN, 700, 1690, 102, t, 2.6, p => { mut(p, t, 2.4, -0.5, 0.4); p.basEgim = -5; }); cocG(g, OGL, 470, 1830, 158, t, 1.2, p => { yuz(p, gz(t), [0.2, -0.4], 0.7, -0.45, 0.15); p.basEgim = 2 * Math.sin(t); p.elA = [-0.5, 2.2]; p.elB = [0.5, 2.2]; }); }, NURI); [[210, 660, 83.0, 0], [690, 640, 84.0, 1], [900, 780, 85.2, 2]].forEach(([x, y, a, i]) => dusBalon(ctx, x, y - 90, 104, 84, x, y + 150, gc(t, a, a + 0.4), c => gonulK(c, 0, 4, 40, ['#ff8a9c', '#ffc45a', '#b49af0'][i], 1, t))); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // yolladıkları selamda biri eksikti
  plan(87.46, 90.24, (u, t) => kamYol(t, [[87.0, 540, 1000, 1.0], [90.8, 540, 980, 1.07]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'gun', kay: 0 }); const b = gc(t, 88.6, 89.4); dusBalon(ctx, 540, 520, 400, 250, 540, 940, gc(t, 87.4, 87.9), c => { c.save(); c.beginPath(); c.ellipse(0, 0, 372, 226, 0, 0, 7); c.clip(); c.fillStyle = '#fdeedc'; c.fillRect(-420, -270, 840, 540); siluetT(c, 0.95 * (1 - b), d => bustG(d, ANN, 0, -40, 66, t, 1.4, p => mut(p, t, 1, 0, 0))); c.save(); c.globalAlpha *= b; c.setLineDash([20, 15]); c.lineDashOffset = -t * 16; c.strokeStyle = 'rgba(208,84,112,0.95)'; c.lineWidth = 7; c.beginPath(); c.arc(0, -40, 84, 0, 7); c.stroke(); c.restore(); gomT(c, bustG(c, BAB, -205, -34, 62, t, 0.3, p => yuz(p, gz(t), [0.4, 0.2], 0.6, -0.5, -0.2))); bustG(c, OGL, 205, -6, 62, t, 1.2, p => yuz(p, gz(t + 1), [-0.4, 0.1], 0.6, -0.6, -0.3)); c.restore(); }); isikli(ctx, g => { cocG(g, OGL, 540, 1870, 176, t, 1.2, p => { yuz(p, b > 0.5 ? 'yari' : gz(t), [0, kar(-0.9, 0.5, b)], 0.7, -0.75, -0.4); p.elA = [-0.5, 2.2]; p.elB = [0.5, 2.2]; p.basEgim = 4 * b; }); }, NURI); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // aradan kaç hafta geçti
  plan(90.24, 92.0, (u, t) => kamYol(t, [[89.8, 540, 1000, 1.0], [92.6, 540, 1000, 1.05]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'aksam'); takvimT(ctx, t, 90.1, 540, 800, 1.3); guzYel(ctx, t, 16, 0.9, SRT); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // karşılıklı oturmuş, boş boş televizyona bakıyorken
  plan(92.0, 96.7, (u, t) => kamYol(t, [[91.5, 540, 1080, 1.0], [97.3, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    salonT(ctx, t, { gece: 1 }); tvT(ctx, 540, 1470, 0.98, t, 1); isikli(ctx, g => { berjerArkaT(g, 215, 1960, 1.12, '#7a94b8', '#5c749a', c => arkaKisi(c, BAB, { x: 215, zemin: 2070, R: 124, faz: t, basEgim: 3, elA: [-0.9, 2.6], elB: [0.9, 2.6] }, t)); berjerArkaT(g, 865, 1960, 1.12, '#7a94b8', '#5c749a', c => arkaKisi(c, OGL, { x: 865, zemin: 1870, R: 158, faz: t + 1, basEgim: -3, elA: [-0.9, 2.6], elB: [0.9, 2.6] }, t)); }, IGG); yakinToz(ctx, t, k, '#cfd8ff', 0.3, 12);
  }, { renk: 'gece', gec: SS }),
  // gözüm … ilişti
  plan(96.7, 98.5, (u, t) => kamYol(t, [[96.2, 540, 1000, 1.0], [99.1, 540, 990, 1.06]]), (ctx, t, u, k) => {
    salonT(ctx, t, { gece: 1 }); isikli(ctx, g => { const q = gc(t, 97.0, 97.6); berjerT(g, 540, 1760, 1.42, '#7a94b8', '#5c749a', c => koltG(c, OGL, 540, 1745, 205, t, 1.2, p => { yuz(p, q > 0.5 ? 'acik' : gz(t, 'yari'), [kar(0, -0.85, q), kar(0, 0.8, q)], 0.7, kar(-0.3, -0.7, q), -0.25); p.basEgim = kar(0, -5, q); })); }, IGG); isikHale(ctx, 540, 1100, 700, 0.16 + 0.05 * Math.sin(t * 7), '#cfe4ff'); yakinToz(ctx, t, k, '#cfd8ff', 0.3, 12);
  }, { renk: 'gece', gec: SS }),
  // annemin üst üste duran terlikleri
  plan(98.5, 101.18, (u, t) => kamYol(t, [[98.0, 540, 1000, 1.0], [101.8, 540, 1060, 1.2]]), (ctx, t, u, k) => {
    yereT(ctx, t, { gece: 1 }, 470, c => { isikli(c, g => berjerT(g, 540, 1560, 1.42, '#f0b8c4', '#d8909e'), IGG); isikHale(c, 540, 1690, 440, 0.75 * gc(t, 98.8, 99.8), '#ffe6a8'); ustUsteT(c, 530, 1730, 1.3); isikTane(c, t, 540, 1660, 12, 360, 280, gc(t, 99.0, 100.0), '#fff0b8'); }); yakinToz(ctx, t, k, '#ffe8c0', 0.36, 14);
  }, { renk: 'gece', gec: SS }),
  // “Baba, şu terliği fırlatsana bana”
  plan(101.18, 105.22, (u, t) => kamYol(t, [[100.7, 540, 1080, 1.0], [105.8, 540, 1070, 1.06]]), (ctx, t, u, k) => {
    salonT(ctx, t, { gece: 1 }); isikli(ctx, g => { berjerT(g, 265, 1700, 1.05, '#7a94b8', '#5c749a', c => babK(c, 265, 1690, 122, t, 0.3, p => { yuz(p, t > 102.8 ? 'acik' : gz(t, 'yari'), [t > 102.8 ? 0.8 : 0, 0.1], 0.7, t > 102.8 ? 0.4 : -0.4, -0.1); p.basEgim = t > 102.8 ? 5 : 1; })); berjerT(g, 815, 1700, 1.05, '#7a94b8', '#5c749a', c => koltG(c, OGL, 815, 1690, 158, t, 1.2, p => { yuz(p, gz(t), [-0.8, 0.1], 0.7, -0.2, 0.2); kon(p, t, S_OGL, 0.2); p.basEgim = -5; p.don = -0.3; p.elA = [-1.3, 1.9]; p.elTipA = 'acik'; })); }, IGG); isikHale(ctx, 540, 1790, 260, 0.7, '#ffe6a8'); ustUsteT(ctx, 540, 1810, 0.74); yakinToz(ctx, t, k, '#ffe8c0', 0.3, 12);
  }, { renk: 'gece', gec: SS }),
  // “Annen gibi tutturamam ki”; yarı tebessüm, tastamam hüzün
  plan(105.22, 110.52, (u, t) => kamYol(t, [[104.7, 540, 1060, 1.0], [107.8, 540, 1040, 1.02], [111.1, 540, 1000, 1.1]]), (ctx, t, u, k) => {
    salonT(ctx, t, { gece: 1 }); const s = gc(t, 108.0, 108.8), a = gc(t, 105.7, 106.2) * (1 - gc(t, 107.9, 108.6)); isikli(ctx, g => { berjerT(g, 540, 1960, 1.7, '#7a94b8', '#5c749a'); const P = babB(g, 540, 1030, 172, t, 0.3, p => { yuz(p, gz(t, s > 0.5 ? 'yari' : 'acik'), [0.5 * (1 - s), kar(0, 0.4, s)], 0.6, kar(-0.3, -0.8, s), kar(0.3, 0.55, s)); kon(p, t, S_BAB, kar(0.3, 0.55, s)); p.basEgim = 4; }); gozYasi(g, BAB, P, 1, 1.1 * aralik(t, 108.8, 110.8)); }, IGG);
    dusBalon(ctx, 540, 480, 400, 236, 540, 860, a, c => { c.save(); c.beginPath(); c.ellipse(0, 0, 372, 212, 0, 0, 7); c.clip(); c.fillStyle = gradD(c, -230, 230, [[0, '#ffe8c0'], [1, '#ffd0a0']]); c.fillRect(-420, -260, 840, 520); const q = aralik(t, 106.2, 107.4); bustG(c, ANN, -215, -20, 74, t, 1.4, p => { mut(p, t, 1, 0.6, 0); p.basEgim = 5; p.elB = [1.5, 0.3]; p.elTipB = 'acik'; }); bustG(c, OGL, 235, 40, 70, t, 1.2, p => { yuz(p, q > 0.92 ? 'mutlu' : 'genis', [-0.6, -0.2], 0.8, 0.5, 0.8); p.basEgim = 6 * gc(q, 0.7, 1); }); terlikT(c, kar(-90, 150, q), -40 - 130 * Math.sin(Math.PI * q), 0.36, q * 9); c.restore(); }); yakinToz(ctx, t, k, '#ffe8c0', 0.3, 12);
  }, { renk: 'gece', gec: SS }),
  // haftalarca dokunmadık; annem bırakmıştı onları öyle üst üste
  plan(110.52, 115.36, (u, t) => kamYol(t, [[110.0, 540, 1090, 1.05], [115.9, 540, 1080, 1.0]]), (ctx, t, u, k) => {
    const g0 = 0.5 - 0.5 * Math.cos(aralik(t, 110.5, 113.4) * Math.PI * 4), m = gc(t, 113.4, 114.0); yereT(ctx, t, { gunes: 0.9 * (1 - g0) }, 420, c => isikli(c, g => berjerT(g, 420, 1560, 1.36, '#f0b8c4', '#d8909e'), IGH)); kararti(ctx, 0.42 * g0, '34,30,84'); siluetT(ctx, 0.95 * m, c => kisiG(c, ANN, 860, 1400, 122, t, 1.4, p => { yuz(p, 'mutlu', [-0.5, 0.5], 0.6, 0, 1); p.basEgim = -8; p.elA = [-1.15, 1.9]; p.elTipA = 'acik'; })); isikHale(ctx, 430, 1270, 400, 0.35 + 0.4 * m, '#ffe6a8'); ustUsteT(ctx, 415, 1310, 1.22, 0.6 * gc(t, 111.2, 113.2)); isikTane(ctx, t, 600, 1100, 16, 700, 500, m, '#fff0b8'); yakinToz(ctx, t, k, '#fff0d0', 0.5, 18);
  }, { renk: 'gun', gec: SS }),
  // kaybettiğim her şeyin yerini bilen annem vardı
  plan(115.36, 118.3, (u, t) => kamYol(t, [[114.9, 540, 1080, 1.0], [118.9, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'safak' }); isikHale(ctx, 540, 1100, 700, 0.4, '#ffe6a8'); isikli(ctx, g => { kisiG(g, ANN, 690, 1760, 124, t, 1.4, p => { mut(p, t, 1, -0.5, 0.4); p.basEgim = -6; p.don = -0.25; p.elA = hedef(p, 1, 540, 1330); p.elTipA = 'acik'; }); cocG(g, OGL, 300, 1810, 158, t, 1.2, p => { yuz(p, t > 116.6 ? 'mutlu' : 'genis', [0.6, -0.4], 0.8, 0.3, 1); p.basEgim = 5; p.don = 0.3; p.elB = [1.0, 1.4]; p.elTipB = 'acik'; }); [[250, 620, 0], [470, 480, 1], [690, 520, 2], [880, 700, 3]].forEach(([x, y, i]) => { const q = gc(t, 115.5 + i * 0.35, 115.9 + i * 0.35); if (q > 0.01) { isikHale(g, x, y, 120 * q, 0.7, '#fff0c0'); esyaT(g, i, x, y + 12 * Math.sin(t * 2 + i), 1.0 * q, 0.2 * Math.sin(t * 1.5 + i)); } }); }, NURI); hatira(ctx, 0.5); isikTane(ctx, t, 540, 900, 14, 600, 700, 0.8, '#fff0b8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // kendimi kaybettim ama artık annem yoktu
  plan(118.3, 121.04, (u, t) => kamYol(t, [[117.8, 540, 1080, 1.0], [121.6, 540, 1090, 1.05]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gece', agac: 0 }); isikli(ctx, g => arkaOtur(g, OGL, 540, 1650, 158, t, {}), IGG); yakinToz(ctx, t, k, '#cfd8ff', 0.36, 14);
  }, { renk: 'gece', gec: SS }),
  // annemin tırnaklarımı kestiği yıllar; başka da özlemim yok
  plan(121.04, 125.56, (u, t) => kamYol(t, [[120.5, 540, 1080, 1.0], [126.2, 540, 1080, 1.08]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'safak' }); isikHale(ctx, 540, 1200, 700, 0.45, '#ffe6a8'); isikli(ctx, g => { bankS(g, 540, 1700, 800); koltG(g, ANN, 690, 1700, 132, t, 1.4, p => { yuz(p, gul2(t, 1), [-0.6, 0.7], 0.6, 0, 1); p.basEgim = -9; p.don = -0.3; p.elA = hedef(p, 1, 566, 1404); p.elB = hedef(p, 1, 622, 1436); p.elTipA = 'acik'; p.elTipB = 'yumruk'; }); koltG(g, OGL, 370, 1700, 168, t, 1.2, p => { yuz(p, gul2(t), [0.6, 0.3], 0.7, 0, 1); p.basEgim = 6; p.don = 0.3; p.elB = hedef(p, OGL.cocuk, 560, 1376); p.elTipB = 'acik'; }); const m = 0.5 + 0.5 * Math.sin(t * 5); g.save(); g.translate(582, 1396); g.rotate(-0.35); kut(g, -4, -11 - 4 * m, 74, 11, 5, '#dfe6ee', 4, KONTUR); kut(g, -4, 3, 74, 11, 5, '#b8c4d4', 4, KONTUR); g.restore(); }, NURI); hatira(ctx, 0.5); kalpUcus(ctx, t, 540, 960, 5, 0.8, 260, 300); isikTane(ctx, t, 540, 900, 14, 600, 700, 0.8, '#fff0b8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // bu yalan, bu dolan, bu geçmez, bu bitmez, bu tükenmez dünyaya dair
  plan(125.56, 131.85, (u, t) => kamYol(t, [[125.0, 540, 1080, 1.0], [132.4, 540, 1030, 1.07]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); const a = gc(t, 127.6, 129.2); siluetT(ctx, 0.8 * a, c => bustG(c, ANN, 540, 560 + 8 * Math.sin(t), 120, t, 1.4, p => { mut(p, t, 1, 0, 0.6); p.basEgim = 3 * Math.sin(t * 0.8); })); isikTane(ctx, t, 540, 760, 22, 700, 560, a, '#fff0b8'); isikli(ctx, g => { ark6(g, BAB, 360, 1800, 116, t, 0.3, { basEgim: 4, elB: [1.6, 2.85] }); ark6(g, OGL, 700, 1810, 152, t, 1.2, { basEgim: -4, elA: [-1.9, 0.85] }); }, IGA); guzYel(ctx, t, 14, 0.9, SRT); kusSuru(ctx, t, 820, 420, 0.8, 0.8); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // kapanış
  plan(131.85, 137.9, (u, t) => kamYol(t, [[131.4, 540, 1080, 1.0], [138.0, 540, 1075, 1.04]]), (ctx, t, u, k) => kapanisAile(ctx, t, k, [BAB, KDN, NIN, OGL, KIZ]), { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


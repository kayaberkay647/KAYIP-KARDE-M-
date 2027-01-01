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

const BASLIK = { satir: [['Cennette seni', 100], ['KİM BEKLİYOR?', 114, 1]], y: 184, son: 2.9 };
const KAP = { t0: 111.35, y: 236, satir: [['Sonsuz seven kalpler', 92], ['burada el ele', 122, 1]], ren: ['#ff8a92', '#e04a66'], el: 'esl' };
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
const KOC = KARAKTER.koc, KOCC = KARAKTER.kocC, ESL = KARAKTER.esl, ESLC = KARAKTER.eslC, ESLD = KARAKTER.eslD, DED = KARAKTER.ded, NIN = KARAKTER.nin, ARK = KARAKTER.ark, KEM = KARAKTER.kem, ARKC = KARAKTER.arkC, KEMC = KARAKTER.kemC, KRA = KARAKTER.kra, KRB = KARAKTER.krb, KIZ = KARAKTER.kiz, OGL = KARAKTER.ogl;
const TZ = (ctx, t, k, c = '#fff4d8') => yakinToz(ctx, t, k, c, 0.38, 16);
// hayran bakış: gözler büyür, ağız hafif aralanır
const hayran = (p, t, bx, by = 0) => { yuz(p, 'genis', [bx, by], 1, 0, 0.55, 0.28); };
// çiçek tacı: başörtüsünün üstünden geçen yay (kisiG/bustG'nin döndürdüğü p ile)
const tacC = (g, K, p, q = 1) => { if (q <= 0.01) return; const R = p.R, C = ['#ff9fb4', '#fff3c8', '#ffc46a', '#ffffff', '#ffb0c4']; for (let i = -4; i <= 4; i++) { const a = i * 0.24, [x, y] = yuzNokta(K, p, 1.12 * Math.sin(a), -1.16 * Math.cos(a) + 0.1), s = R * (0.15 - 0.008 * Math.abs(i)) * q; if (i % 2) { g.beginPath(); g.ellipse(x, y + s * 0.5, s * 1.25, s * 0.55, a * 0.9, 0, 7); boya(g, '#8ccc7c', KONTUR, 3.4); } } for (let i = -4; i <= 4; i++) { const a = i * 0.24, [x, y] = yuzNokta(K, p, 1.12 * Math.sin(a), -1.16 * Math.cos(a) + 0.1), s = R * (0.15 - 0.008 * Math.abs(i)) * q; if (i % 2 === 0) { for (let j = 0; j < 5; j++) { const b = j * 1.2566 + i; g.beginPath(); g.arc(x + Math.cos(b) * s * 0.72, y + Math.sin(b) * s * 0.72, s * 0.58, 0, 7); boya(g, C[(i + 4) % 5], KONTUR, 3); } g.beginPath(); g.arc(x, y, s * 0.46, 0, 7); boya(g, '#ffd35c', KONTUR, 3); } } };
// eş, kat kat güzelleşen hâliyle: q 0 pembe, 1 altın (ışık içinde geçer)
// saydam belirme: önce ayrı bir tuvale çizilir, sonra bütün olarak saydam basılır (iç çizgiler görünmesin)
let solT = null;
function solK(g, a, fn) { if (a >= 0.995) return fn(g); if (a <= 0.005) return; const w = g.canvas.width, h = g.canvas.height; if (!solT) solT = document.createElement('canvas'); if (solT.width !== w || solT.height !== h) { solT.width = w; solT.height = h; } const c = solT.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, w, h); c.setTransform(g.getTransform()); c.save(); fn(c); c.restore(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= a; g.drawImage(solT, 0, 0); g.restore(); }
const esC = (g, x, z, R, t, f, q, fn) => { if (q < 0.999) { const p = kisiG(g, ESLC, x, z, R, t, f, fn); tacC(g, ESLC, p, 0.85); } if (q > 0.01) solK(g, q, g => { const p = kisiG(g, ESLD, x, z, R, t, f, fn); tacC(g, ESLD, p, 1.15); }); };

const CEKIMLER = [
  // cennete giriş
  plan(0, 4.98, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [5.5, 540, 1040, 1.16]]), (ctx, t, u, k) => {
    cennetY(ctx, t, k, { ac: 0.35 + 0.65 * gc(t, 0.2, 2.4) }); const q = aralik(t, 0, 5.2); isikHale(ctx, 540, 1040, 420, 0.5 * gc(t, 1, 3), '#fff4cc'); isikli(ctx, g => yuruS(g, KOCC, 540, kar(1830, 1600, q), kar(122, 88, q), t, 0), NURI); isikTane(ctx, t, 540, 1500, 18, 1000, 420, 0.9, '#fff0c0'); TZ(ctx, t, k);
  }, { renk: 'altin' }),
  // ilk karşılaşma
  plan(4.98, 8.9, (u, t) => kamYol(t, [[4.4, 540, 1080, 1.0], [9.4, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    cennetC(ctx, t, k); const q = yumusak(aralik(t, 4.6, 6.2)), m = gc(t, 6.2, 6.8); isikHale(ctx, 760, 1100, 560, 0.75, '#fff2c0'); isikli(ctx, g => { esC(g, 765, 1790, 126, t, 1.4, 0, p => { mut(p, t, 0.3, -0.4, 0); p.don = -0.2; p.basEgim = -4; p.elA = [-0.45, 1.5]; p.elB = [0.45, 1.5]; p.elTipA = p.elTipB = 'acik'; }); const P = p => { m > 0.3 ? hayran(p, t, 0.7) : yuz(p, gz(t), [0.7, 0], 0.8, 0, 0.6); p.don = 0.25; p.basEgim = 4; p.elB = ara([0.95, 2.5], [0.5, 1.2], m); p.elA = [-0.95, 2.5]; p.elTipB = 'acik'; }; q < 1 ? yurOn(g, KOCC, kar(60, 290, q), 1800, 128, t, 0, 5, P) : kisiG(g, KOCC, 290, 1800, 128, t, 0.3, P); }, NURI); kalpUcus(ctx, t, 330, 900, 6, 0.9 * m, 160, 300); isikTane(ctx, t, 760, 1500, 20, 1000, 300, 1, '#fff0c0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // kendini kaybetmek
  plan(8.9, 11.62, (u, t) => kamYol(t, [[8.3, 540, 1000, 1.02], [12.1, 540, 980, 1.1]]), (ctx, t, u, k) => {
    bulB(ctx, 'ceA', g => cennetC(g, 3, K0), 12, 540, 1000, 1.2); isikHale(ctx, 980, 760, 760, 0.6 + 0.1 * Math.sin(t * 2), '#fff0c0'); isikli(ctx, g => { bustG(g, KOCC, 540, 980, 214, t, 0.3, p => { hayran(p, t, 0.55, -0.05); p.don = 0.2; p.basEgim = 5 + 3 * Math.sin(t * 1.1); p.elB = [0.5, 1.0]; p.elTipB = 'acik'; }); }, NURI); for (let i = 0; i < 7; i++) { const a = t * 1.5 + i * 0.898, X = 540 + 330 * Math.cos(a), Y = 560 + 74 * Math.sin(a); if (Math.sin(a) > -0.2) i % 2 ? kalpCiz(ctx, X, Y, 24, '#ff8aa0') : yildizC(ctx, X, Y, 27, t + i); } TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // o kadar güzel ki
  plan(11.62, 13.76, (u, t) => kamYol(t, [[11.1, 540, 1060, 1.0], [14.3, 540, 1020, 1.09]]), (ctx, t, u, k) => {
    cennetC(ctx, t, k, { kosk: 0 }); isinlar(ctx, 540, 1000, 1300, 0.5, t, '#fff0c8'); isikHale(ctx, 540, 1000, 660, 0.9, '#fff2c0'); isikli(ctx, g => esC(g, 540, 1810, 142, t, 1.4, 0, p => { mut(p, t, 0.3, 0, 0); p.basEgim = 3 * Math.sin(t * 1.2); p.elA = [-0.45, 1.5]; p.elB = [0.45, 1.5]; p.elTipA = p.elTipB = 'acik'; }), NURI); isikTane(ctx, t, 540, 1700, 26, 1200, 480, 1, '#fff0c0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // dünyadaki hâlinden daha güzel
  plan(13.76, 19.17, (u, t) => kamYol(t, [[13.2, 540, 1080, 1.0], [19.7, 560, 1060, 1.06]]), (ctx, t, u, k) => {
    cennetC(ctx, t, k, { agac: 0 }); const q = gc(t, 14.0, 14.6), e = gc(t, 15.6, 17.0); isikHale(ctx, 760, 1050, 380 + 220 * e, 0.5 + 0.4 * e, '#fff0b8'); isikli(ctx, g => { esC(g, 770, 1810, 134, t, 1.4, 0, p => { mut(p, t, 0.3, -0.3, 0); p.basEgim = -3; p.elA = ara([-0.95, 2.5], [-0.45, 1.5], e); p.elB = ara([0.95, 2.5], [0.45, 1.5], e); p.elTipA = p.elTipB = 'acik'; }); cerceveC(g, 280, 880 + 30 * (1 - q) + 6 * Math.sin(t * 1.3), 1.2, -0.05, c => { c.save(); c.translate(-540 * 0.5, -1150 * 0.5); c.scale(0.5, 0.5); tepeDs(c, t, K0, { v: 'gun', agac: 0 }); c.restore(); kisiG(c, ESL, 0, 352, 62, t, 0.6, p => mut(p, t, 0.9, 0.2, 0)); }); }, NURI); okC(ctx, 520, 940, gc(t, 15.2, 15.7), t); isikTane(ctx, t, 770, 1600, 20, 1000, 300, e, '#fff0c0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // kırk sene
  plan(19.17, 23.74, (u, t) => kamYol(t, [[18.6, 540, 1080, 1.0], [24.3, 540, 1070, 1.05]]), (ctx, t, u, k) => {
    cennetC(ctx, t, k, { agac: 0 }); const q = yumusak(aralik(t, 19.5, 21.7)); isikHale(ctx, 800, 1150, 460, 0.7, '#fff2c0'); katDs(ctx, k, 1, 'ceBos', () => 0); kat(ctx, k, 1, c => { c.save(); c.translate(60, 1560); const s = 0.16 + 0.84 * q; c.scale(s, s); c.translate(-60, -1560); sabit(c, 'ceAg', g => agacDs(g, 60, 1560, 0.94, { tohum: 21, n: 15, sik: 92, ren: CCP })); c.restore(); }); isikli(ctx, g => { esC(g, 800, 1790, 120, t, 1.4, 0, p => { mut(p, t, 0.3, -0.3, 0); p.don = -0.2; p.basEgim = -4; p.elA = [-0.45, 1.5]; p.elB = [0.45, 1.5]; p.elTipA = p.elTipB = 'acik'; }); kisiG(g, KOCC, 340, 1800, 126, 19.4, 0.3, p => { hayran(p, t, 0.7); p.don = 0.25; p.basEgim = 4; p.elB = [0.5, 1.2]; p.elTipB = 'acik'; p.elA = [-0.95, 2.5]; }); [[130, 1, '#ff9fb4', 0], [230, 0.8, '#ffffff', 0.16], [455, 0.85, '#ffc46a', 0.3], [560, 0.7, '#c8a8f0', 0.44], [300, 0.6, '#ff9fb4', 0.52]].forEach(([x, s, c, d]) => cicC(g, x, 1850 + 20 * Math.sin(x), s, yumusak(sinirla((q - d) / 0.45, 0, 1)), c, t)); const b = gc(q, 0.55, 0.9); if (b > 0) kusE(g, kar(-60, 352, b), kar(420, 712, b), 0.95, b < 1 ? t : 1.2 + 0.1 * Math.sin(t), 1); }, NURI); yilC(ctx, 540, 400, 176, t, 40 * q, gc(t, 19.2, 19.6)); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // başını çevirip yeniden bakmak
  plan(23.74, 28.75, (u, t) => kamYol(t, [[23.2, 540, 1080, 1.0], [26.0, 560, 1070, 1.04], [29.3, 620, 1040, 1.12]]), (ctx, t, u, k) => {
    cennetC(ctx, t, k); const d = gc(t, 23.9, 24.5) * (1 - gc(t, 25.0, 25.6)), q = yumusak(aralik(t, 26.2, 27.6)), f = Math.sin(Math.PI * aralik(t, 26.0, 27.9)); isikHale(ctx, 770, 1060, 480 + 260 * q, 0.6 + 0.35 * q, '#fff0b0'); isinlar(ctx, 770, 1000, 1200, 0.55 * q, t, '#fff0c8'); isikli(ctx, g => { esC(g, 770, 1795, kar(124, 130, q), t, 1.4, q, p => { mut(p, t, 0.3, -0.4, 0); p.don = -0.2; p.basEgim = -4; p.elA = [-0.45, 1.5]; p.elB = [0.45, 1.5]; p.elTipA = p.elTipB = 'acik'; }); kisiG(g, KOCC, 290, 1800, 128, t, 0.3, p => { if (d > 0.3) yuz(p, gz(t), [-0.8, 0], 0.7, 0, 0.5); else if (t < 25.5) yuz(p, gz(t), [0.7 - 1.4 * d, 0], 0.8, 0, 0.5); else hayran(p, t, 0.7); p.don = 0.25 - 0.6 * d; p.basEgim = 4 - 10 * d; const m = gc(t, 26.4, 27.0); p.elB = ara([0.95, 2.5], [1.3, 0.8], m); p.elA = ara([-0.95, 2.5], [-0.5, 1.2], m); p.elTipA = p.elTipB = 'acik'; }); }, NURI); isikHale(ctx, 770, 1150, 520, 0.9 * f, '#fffbe6'); for (let i = 0; i < 16; i++) { const a = i * 0.3927 + t * 1.2, r = 140 + 330 * aralik(t, 26.1, 28.0); parilti(ctx, 770 + r * Math.cos(a), 1130 + r * 1.3 * Math.sin(a), 26, f, '#fffbe0'); } kalpUcus(ctx, t, 320, 880, 6, 0.9 * gc(t, 27.0, 27.5), 160, 300); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // sürekli esen rüzgâr
  plan(28.75, 31.68, (u, t) => kamYol(t, [[28.2, 540, 1060, 1.0], [32.2, 580, 1050, 1.06]]), (ctx, t, u, k) => {
    cennetC(ctx, t, k); esintiC(ctx, t, 1); isikli(ctx, g => { yuruS(g, KOCC, 400, kar(1700, 1660, u), 92, t, 0, { elB: [1.1, 2.3] }); yuruS(g, ESLD, 640, kar(1700, 1660, u), 88, t, 1.1, { elA: [-1.1, 2.3] }); }, NURI); guzYel(ctx, t * 1.5, 44, 1, ['#ffb0c4', '#ffe0e8', '#fff6ea', '#ffe0a0']); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // müminler güzelleşiyor
  plan(31.68, 35.22, (u, t) => kamYol(t, [[31.1, 540, 1080, 1.0], [35.8, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    cennetC(ctx, t, k, { agac: 0 }); const L = [[KOCC, 155, 0.2, 0], [KEMC, 410, 0.9, 0.5], [ARKC, 670, 1.7, 1.0], [ESLD, 925, 2.6, 1.5]]; L.forEach(([K, x, f, d]) => isikHale(ctx, x, 1080, 300, 0.95 * gc(t, 32.0 + d, 32.8 + d), '#ffeaa8')); isikli(ctx, g => L.forEach(([K, x, f, d], i) => { const p = kisiG(g, K, x, 1780 + 20 * (i % 2), 94, t, f, p => { t > 32.3 + d ? mut(p, t, f, 0, -0.2) : yuz(p, gz(t + f), [0.4, 0], 0.7, 0, 0.5); p.basEgim = -3 + 2 * Math.sin(t * 1.4 + f); const e = gc(t, 32.0 + d, 32.7 + d); p.elA = ara([-0.95, 2.5], [-0.45, 1.4], e); p.elB = ara([0.95, 2.5], [0.45, 1.4], e); p.elTipA = p.elTipB = 'acik'; }); if (K.sac && K.sac.tip === 'basortu') tacC(g, K, p, gc(t, 32.2 + d, 32.9 + d)); }), NURI); esintiC(ctx, t, 0.9); guzYel(ctx, t * 1.5, 34, 1, ['#ffb0c4', '#ffe0e8', '#fff6ea', '#ffe0a0']); L.forEach(([K, x, f, d]) => isikTane(ctx, t, x, 1300, 8, 600, 110, gc(t, 32.2 + d, 33 + d), '#fff0c0')); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // yüzlerindeki cemal
  plan(35.22, 37.77, (u, t) => kamYol(t, [[34.7, 540, 1020, 1.0], [38.3, 540, 1000, 1.07]]), (ctx, t, u, k) => {
    bulB(ctx, 'ceB', g => cennetC(g, 3, K0, { kosk: 0 }), 11, 540, 1000, 1.2); const q = yumusak(aralik(t, 35.4, 37.2)); for (const x of [285, 795]) { isikHale(ctx, x, 800, 380 + 120 * q, 0.35 + 0.6 * q, '#ffeaa8'); isinlar(ctx, x, 800, 620, 0.4 * q, t, '#fff0c8'); } isikli(ctx, g => { bustG(g, KOCC, 285, 900, 146, t, 0.3, p => { mut(p, t, 0.9, 0.4, 0); p.don = 0.2; p.basEgim = 4; }); const p = bustG(g, ESLD, 795, 910, 142, t, 1.4, p => { mut(p, t, 0.2, -0.4, 0); p.don = -0.2; p.basEgim = -4; }); tacC(g, ESLD, p, 1.15); }, NURI); guzYel(ctx, t * 1.5, 18, 0.9, ['#ffb0c4', '#ffe0e8', '#fff6ea']); isikTane(ctx, t, 540, 1400, 24, 1100, 500, q, '#fff0c0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // dünya ihtiyaçları
  plan(37.77, 41.72, (u, t) => kamYol(t, [[37.2, 540, 1080, 1.0], [42.3, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'gun', kay: 0 }); isikli(ctx, g => { const s = Math.sin(t * 5); yurOn(g, KOC, 320, 1800, 128, t, 0, 5, p => { yuz(p, gz(t), [0.4, 0], 0.7, 0, 0.5); p.don = 0.15; p.elA = [-1.05, 2.55]; }); posetH(g, 320 - 1.08 * 128, 1470 + 8 * s, 1.0, ['#f2b45c', 0]); yurOn(g, ESL, 760, 1800, 124, t, 1.2, 5, p => { mut(p, t, 0.4, -0.4, 0); p.don = -0.15; p.elB = [1.05, 2.55]; }); posetH(g, 760 + 1.08 * 124, 1470 - 8 * s, 1.0, ['#8cc4d8', 1]); }, NURI); [[190, 'ev'], [430, 'ekmek'], [670, 'fatura'], [890, 'esya']].forEach(([x, tip], i) => ihtC(ctx, x, 440 + 40 * (i % 2), 0.95, gc(t, 38.3 + i * 0.35, 38.65 + i * 0.35) * (1 - 0.6 * gc(t, 40.7, 41.3)), tip, t + i)); TZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // ebedî beraberlik
  plan(41.72, 44.62, (u, t) => kamYol(t, [[41.2, 540, 1060, 1.0], [45.1, 540, 1000, 1.08]]), (ctx, t, u, k) => {
    sahilM(ctx, t, 0); isikli(ctx, g => { ark6(g, KOC, 400, 1760, 112, t, 0, { elB: [1.1, 2.3] }); ark6(g, ESL, 690, 1760, 108, t, 1, { elA: [-1.1, 2.3] }); }, IGA); halkaC(ctx, 540, 520, 118, t, aralik(t, 42.1, 43.2), gc(t, 41.8, 42.2)); TZ(ctx, t, k, '#ffe8d0');
  }, { renk: 'altin', gec: SS }),
  // eşimiz ahirette de eşimiz
  plan(44.62, 48.05, (u, t) => kamYol(t, [[44.1, 540, 1080, 1.0], [48.6, 540, 1060, 1.05]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); isikli(ctx, g => { bankS(g, 540, 1740, 900); koltG(g, KOC, 320, 1800, 122, t, 0.3, p => { t > 46 ? mut(p, t, 0.3, 0.3, -0.6) : yuz(p, gz(t), [0.4, -0.5], 0.8, 0.2, 0.5); p.don = 0.15; p.basEgim = 4; }); koltG(g, ESL, 765, 1800, 118, t, 1.3, p => { t > 46.3 ? mut(p, t, 1.0, -0.3, -0.6) : yuz(p, gz(t + 1), [-0.4, -0.5], 0.8, 0.2, 0.5); p.don = -0.15; p.basEgim = -4; }); }, NURI); dusBalon(ctx, 540, 440, 400, 262, 540, 900, gc(t, 45.6, 46.1), c => balIc(c, 372, 236, g => { g.save(); g.scale(0.52, 0.52); g.translate(-540, -1330); cennetC(g, t, K0, { agac: 0 }); g.restore(); kisiG(g, KOCC, -92, 300, 62, t, 0.3, p => { mut(p, t, 0.3, 0.3, 0); p.don = 0.2; p.elB = [1.05, 2.2]; }); tacC(g, ESLD, kisiG(g, ESLD, 92, 300, 60, t, 1.3, p => { mut(p, t, 1.1, -0.3, 0); p.don = -0.2; p.elA = [-1.05, 2.2]; }), 1); kalpCiz(g, 0, -150 + 6 * Math.sin(t * 2), 30, '#f2687a'); })); TZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // “Yandık…” değil tabii ki
  plan(48.05, 50.4, (u, t) => kamYol(t, [[47.5, 540, 1080, 1.0], [50.9, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'gun' }); const y = gc(t, 48.95, 49.2), r = gc(t, 49.66, 49.95); isikli(ctx, g => { kisiG(g, ESL, 760, 1800, 126, t, 1.4, p => { r > 0.5 ? mut(p, t, 0.3, -0.5, 0) : y > 0.3 ? yuz(p, 'acik', [-0.8, 0], 0.7, 0.9, -0.1) : yuz(p, gz(t), [-0.6, 0], 0.8, 0, 0.4); p.don = -0.25; p.basEgim = -4; const e = y * (1 - r); p.elA = ara([-0.95, 2.5], [-1.15, 1.95], e); p.elB = ara([0.95, 2.5], [1.15, 1.95], e); }); const p = kisiG(g, KOC, 310, 1800, 130, t, 0.3, p => { const a = y * (1 - r); if (r > 0.5) mut(p, t, 0.8, 0.5, 0); else if (y > 0.3) yuz(p, 'genis', [0.2, -0.2], 1, -0.9, -0.3); else yuz(p, gz(t), [0.3, 0], 0.8, 0, 0.3); kon(p, t, [[49.1, 49.62]], r > 0.5 ? 1 : -0.2); p.don = 0.15; p.basEgim = 3 + 3 * Math.sin(t * 16) * a; p.elA = ara(ara([-0.95, 2.5], [-1.25, -0.55], y), [-0.95, 2.4], r); p.elB = ara(ara([0.95, 2.5], [1.25, -0.55], y), [0.5, 1.2], r); p.elTipA = p.elTipB = 'acik'; }); if (y * (1 - r) > 0.2) for (let i = 0; i < 3; i++) { const [X, Y] = yuzNokta(KOC, p, 1.1 + 0.25 * i, -0.8 + 0.3 * i); g.beginPath(); g.moveTo(X, Y - 26); g.quadraticCurveTo(X + 22, Y + 8, X, Y + 16); g.quadraticCurveTo(X - 22, Y + 8, X, Y - 26); boya(g, '#a8dcf8', KONTUR, 4); } }, NURI); kalpUcus(ctx, t, 540, 1000, 6, 0.9 * r, 200, 320); TZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // eşine sabredenler
  plan(50.4, 54.1, (u, t) => kamYol(t, [[49.9, 540, 1080, 1.0], [54.7, 540, 1060, 1.05]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'aksam' }); kiyiE(ctx, k, 1); isikli(ctx, g => { bankS(g, 540, 1730, 940); koltG(g, ARK, 290, 1790, 122, t, 0.3, p => { const s = Math.sin(t * 1.5); yuz(p, s > 0.7 ? 'kapali' : 'yari', [-0.7, -0.1], 0.4, -0.4, -0.2); p.don = -0.3; p.basEgim = -6 + 1.5 * s; p.elA = [-0.25, 1.5]; p.elB = [0.25, 1.35]; p.elTipA = p.elTipB = 'yumruk'; }); koltG(g, KEM, 790, 1790, 120, t, 1.3, p => { const s = Math.sin(t * 1.5 + 2); yuz(p, s > 0.7 ? 'kapali' : 'yari', [0.7, -0.1], 0.4, -0.4, -0.2); p.don = 0.3; p.basEgim = 6 + 1.5 * s; p.elA = [-0.25, 1.35]; p.elB = [0.25, 1.5]; p.elTipA = p.elTipB = 'yumruk'; }); }, IGA); for (const [x, f, e] of [[250, 0, 50.9], [830, 1, 52.0]]) { bulutDs(ctx, x, 560 + 6 * Math.sin(t * 1.4 + f), 0.66, gc(t, e, e + 0.5), 'gun', 3 + f); ctx.save(); ctx.globalAlpha = gc(t, e + 0.3, e + 0.8); ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x - 44 + i * 44, 556 + 7 * Math.sin(t * 4 - i), 11, 0, 7); ctx.fillStyle = '#7a8ab0'; ctx.fill(); } ctx.restore(); } TZ(ctx, t, k, '#ffe0c8');
  }, { renk: 'altin', gec: SS }),
  // sabırla dolan kavanoz
  plan(54.1, 56.58, (u, t) => kamYol(t, [[53.5, 540, 1080, 1.0], [57.1, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'safak' }); isikHale(ctx, 540, 300, 520, 0.6, '#fff0c0'); isikli(ctx, g => { kisiG(g, ARK, 235, 1790, 120, t, 0.3, p => { mut(p, t, 0.9, 0.5, -0.4); p.don = 0.2; p.basEgim = -3; p.elB = [1.25, 0.7 + 0.2 * Math.sin(t * 5)]; p.elTipB = 'acik'; }); kisiG(g, KEM, 850, 1790, 118, t, 1.3, p => { mut(p, t, 1.5, -0.5, -0.4); p.don = -0.2; p.basEgim = 3; p.elA = [-1.25, 0.7 + 0.2 * Math.sin(t * 5 + 2)]; p.elTipA = 'acik'; }); g.beginPath(); g.ellipse(540, 1530, 150, 34, 0, 0, 7); boya(g, '#d8a878', KONTUR, 6); g.beginPath(); g.moveTo(390, 1530); g.lineTo(412, 1800); g.quadraticCurveTo(540, 1836, 668, 1800); g.lineTo(690, 1530); g.quadraticCurveTo(540, 1596, 390, 1530); boya(g, gradD(g, 1530, 1810, [[0, '#c48e5e'], [1, '#94643e']]), KONTUR, 6); kavC(g, 540, 1532, 1.35, 9.2 * aralik(t, 53.9, 56.1), t); }, NURI); isikTane(ctx, t, 540, 1300, 18, 900, 200, 1, '#fff0c0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // soranlar
  plan(56.58, 61.6, (u, t) => kamYol(t, [[56.0, 540, 1080, 1.0], [62.2, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun', agac: 0 }); const L = [[KEM, 165, 1740, 104, 0.2, 57.2], [KOC, 415, 1800, 110, 0.9, 58.3], [ESL, 675, 1800, 108, 1.7, 59.1], [ARK, 925, 1740, 106, 2.6, 60.0]]; isikli(ctx, g => [0, 3, 1, 2].forEach(i => { const [K, x, z, R, f, a] = L[i]; kisiG(g, K, x, z, R, t, f, p => { const e = gc(t, a - 0.3, a + 0.2); yuz(p, gz(t + f), [x < 540 ? 0.5 : -0.5, -0.6 * e], 0.8, 0.5 * e, 0.1); p.basEgim = (x < 540 ? 5 : -5) * e; if (i % 2) { p.elB = ara([0.95, 2.5], [0.42, 0.45], e); p.elTipB = 'isaret'; } else { p.elA = ara([-0.95, 2.5], [-1.4, 0.95], e); p.elB = ara([0.95, 2.5], [1.4, 0.95], e); p.elTipA = p.elTipB = 'acik'; } }); }), NURI); L.forEach(([K, x, z, R, f, a]) => soruC(ctx, x, z - 1180 + (z > 1780 ? 0 : 20), 0.84, gc(t, a, a + 0.35), t)); TZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // dünyalık akıl
  plan(61.6, 64.14, (u, t) => kamYol(t, [[61.0, 540, 1080, 1.0], [64.7, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'gece' }); isikli(ctx, g => kisiG(g, KOC, 540, 1800, 136, t, 0.3, p => { yuz(p, gz(t), [0.4 * Math.sin(t * 1.6), -0.8], 0.8, 0.7, -0.15); p.basEgim = -5 + 2 * Math.sin(t * 1.4); p.elB = [1.15, -0.4 + 0.1 * Math.sin(t * 7)]; p.elTipB = 'acik'; p.elA = [-1.1, 1.95]; }), IGG); isikHale(ctx, 540, 450, 320, 0.4, '#c8b0f0'); karalaC(ctx, 540, 450, 190, t, gc(t, 61.8, 63.2)); TZ(ctx, t, k, '#dcd8ff');
  }, { renk: 'gece', gec: SS }),
  // rivayette verilen ölçü
  plan(64.14, 67.07, (u, t) => kamYol(t, [[63.6, 540, 1080, 1.0], [67.6, 540, 1030, 1.1]]), (ctx, t, u, k) => {
    gulAv(ctx, t, k); const q = gc(t, 64.6, 65.6); isinlar(ctx, 540, 1180, 1200, 0.9 * q, t, '#fff0c8'); isikHale(ctx, 540, 1150, 620, 0.8 * q, '#fff0b8'); isikli(ctx, g => { rahC(g, 540, 1680, 1.5); kitapAcik(g, 540, 1340, 2.5, t); }, IGA); isikHale(ctx, 540, 1250, 460, 0.7 * q, '#fff0b8'); isikTane(ctx, t, 540, 1260, 30, 1000, 300, q, '#fff0c0'); TZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'altin', gec: SS }),
  // dünyadaki güzellikler ve gökteki ışık
  plan(67.07, 71.3, (u, t) => kamYol(t, [[66.5, 540, 1120, 1.02], [71.9, 540, 1000, 1.06]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'safak' }); const q = yumusak(aralik(t, 68.9, 70.9)); isinlar(ctx, 540, 360, 1500, 0.3 + 0.6 * q, t, '#fff0c8'); isikHale(ctx, 540, 360, 420 + 420 * q, 0.6 + 0.4 * q, '#fff2c0'); isikHale(ctx, 540, 360, 170 + 120 * q, 0.95, '#fffdf2'); isikli(ctx, g => { [[120, 1560, 1.5, '#ff6a86', 0], [300, 1660, 1.8, '#ffb0c4', 0.2], [470, 1600, 1.4, '#ffd05c', 0.1], [640, 1680, 1.9, '#ff8a70', 0.3], [800, 1600, 1.5, '#c8a8f0', 0.15], [965, 1660, 1.7, '#ff6a86', 0.25]].forEach(([x, y, s, c, d]) => cicC(g, x, y, s, yumusak(aralik(t, 66.9 + d, 67.9 + d)), c, t)); }, NURI); for (let i = 0; i < 6; i++) kelebek(ctx, 180 + i * 150 + 40 * Math.sin(t * 1.3 + i * 2), 1060 + 70 * Math.sin(t * 1.7 + i * 1.4), 2.3, t + i, ['#ff9fb4', '#ffc46a', '#8cc4f0'][i % 3]); isikTane(ctx, t, 540, 1000, 26, 800, 460, q, '#fffbe0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // bir tel saç dünyaya düşse
  plan(71.3, 75.28, (u, t) => kamYol(t, [[70.7, 540, 1080, 1.0], [75.8, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); const q = yumusak(aralik(t, 71.2, 73.0)), s = gc(t, 73.1, 73.6); isikli(ctx, g => { kaleC(g, 425, 1300, 0.44, '#d85a5a', t); kaleC(g, 660, 1300, 0.44, '#4a7ab8', t + 1); for (const [d, K, c1, c2, x] of [[1, KRA, '#c8484e', '#ee8a80', 250], [-1, KRB, '#3f6aa8', '#86b0e0', 830]]) { pelerinM(g, x, 1830, 104, 1, c1, c2); const p = kisiG(g, K, x, 1830, 104, t, d, p => { s > 0.5 ? yuz(p, 'acik', [0.7 * d, 0], -0.3, 1, -0.6) : yuz(p, 'genis', [0.5 * d, -0.9], 1, 0, 0.3, 0.2); p.don = 0.2 * d; p.basEgim = (s > 0.5 ? 5 : -5) * d + (s > 0.5 ? 1.5 * Math.sin(t * 9) : 0); const A = ara([1.25, 0.1], [1.45, 0.95], s), B = [0.95, 2.4]; if (d > 0) { p.elB = A; p.elA = [-B[0], B[1]]; p.elTipB = s > 0.5 ? 'isaret' : 'acik'; } else { p.elA = [-A[0], A[1]]; p.elB = B; p.elTipA = s > 0.5 ? 'isaret' : 'acik'; } }); tacK(g, K, p); } }, IGA); telC(ctx, 540, kar(-120, 760, q), 0.85, t, 1); TZ(ctx, t, k, '#ffe0b8');
  }, { renk: 'altin', gec: SS }),
  // doğuyu ve batıyı kaplayan parıltı
  plan(75.28, 79.94, (u, t) => kamYol(t, [[74.7, 540, 1000, 1.0], [80.5, 540, 980, 1.1]]), (ctx, t, u, k) => {
    ctx.fillStyle = gradD(ctx, -200, 2100, [[0, '#1c2250'], [0.5, '#3a3a7c'], [1, '#6a5a9c']]); ctx.fillRect(-400, -300, 1900, 2600); yildizlar(ctx, t, -300, -180, 1680, 2200, 150, 9, 0.95); const q = yumusak(aralik(t, 76.5, 79.0)); isinlar(ctx, 540, 900, 1500, 0.9 * q, t, '#ffe6a0'); isikHale(ctx, 540, 900, 900, 0.8 * q, '#ffdc8a'); yerC(ctx, 540, 900, 380, t, q); telC(ctx, 540, 480 + 20 * Math.sin(t), 0.5, t, 1 - 0.5 * q); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.9 * q; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const v = (t * 0.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha *= Math.sin(Math.PI * v); ctx.translate(540 + d * (420 + 260 * v), 900); ctx.scale(0.3, 1); hale(ctx, 0, 0, 420, '#ffe9a8', 0.7); ctx.restore(); } ctx.restore(); yonC(ctx, 175, 470, 'BATI', gc(t, 78.3, 78.7), t); yonC(ctx, 900, 470, 'DOĞU', gc(t, 77.7, 78.1), t); TZ(ctx, t, k);
  }, { renk: 'gece', gec: SS }),
  // yetmiş bin kat
  plan(79.94, 85.88, (u, t) => kamYol(t, [[79.4, 540, 1080, 1.0], [86.4, 560, 1050, 1.08]]), (ctx, t, u, k) => {
    cennetC(ctx, t, k); const q = gc(t, 82.0, 83.0); isinlar(ctx, 700, 1000, 1400, 0.35 + 0.35 * q, t, '#fff0c8'); isikHale(ctx, 700, 1060, 560 + 180 * q, 0.85, '#fff0b0'); isikli(ctx, g => { esC(g, 705, 1795, 136, t, 1.4, 1, p => { mut(p, t, 0.3, -0.3, 0); p.don = -0.15; p.basEgim = 3 * Math.sin(t * 1.1) - 2; p.elA = [-0.45, 1.5]; p.elB = [0.45, 1.5]; p.elTipA = p.elTipB = 'acik'; }); kisiG(g, KOCC, 235, 1830, 112, t, 0.3, p => { t < 83 ? hayran(p, t, 0.8) : mut(p, t, 0.8, 0.6, 0); p.don = 0.3; p.basEgim = 5; p.elB = [0.45, 1.25]; p.elA = [-0.45, 1.25]; p.elTipA = p.elTipB = 'acik'; }); }, NURI); isikTane(ctx, t, 700, 1700, 26, 1200, 420, 1, '#fff0c0'); const a = gc(t, 83.9, 84.3); if (a > 0) { const z = 1 + 0.05 * Math.sin(t * 4); ctx.save(); ctx.globalAlpha = a; isikHale(ctx, 540, 400, 420, 0.6, '#fff0b8'); ctx.translate(540, 400); ctx.scale(z * (0.7 + 0.3 * a), z * (0.7 + 0.3 * a)); ctx.font = '900 128px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#3a2448'; ctx.lineWidth = 26; const s = Math.round(70000 * yumusak(aralik(t, 83.9, 85.0)) / 1000) + '.000 KAT'; ctx.strokeText(s, 0, 0); ctx.fillStyle = '#ffd35c'; ctx.fillText(s, 0, 0); ctx.restore(); } TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // mum ve güneş
  plan(85.88, 90.74, (u, t) => kamYol(t, [[85.3, 540, 1080, 1.0], [91.3, 540, 1040, 1.08]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'gece' }); const q = yumusak(aralik(t, 87.9, 89.9)); if (q > 0.01) { ctx.save(); ctx.globalAlpha = q; gokTepeB(ctx, t, k, { v: 'safak' }); ctx.restore(); } const y = kar(1180, 640, q); ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 1900, 1660); ctx.clip(); isinlar(ctx, 540, y, 1500, 0.9 * q, t, '#fff0c8'); isikHale(ctx, 540, y, 760, q, '#ffe9a0'); ctx.globalAlpha = gc(q, 0.02, 0.2); ctx.beginPath(); ctx.arc(540, y, 210, 0, 7); ctx.fillStyle = gradD(ctx, y - 210, y + 210, [[0, '#fffbe0'], [1, '#ffd35c']]); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); masaC(ctx, 540, 1500, t); mumB(ctx, 540, 1490, 0.95, t, 0.95 - 0.55 * q); TZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'altin', gec: SS }),
  // aradaki fark
  plan(90.74, 95.27, (u, t) => kamYol(t, [[90.2, 540, 1080, 1.0], [95.8, 560, 1060, 1.06]]), (ctx, t, u, k) => {
    cennetC(ctx, t, k, { agac: 0 }); const q = yumusak(aralik(t, 91.7, 93.0)); isikHale(ctx, 740, 930, 760, q, '#ffe9a0'); isinlar(ctx, 740, 900, 1400, 0.9 * q, t, '#fff0c8'); ctx.save(); ctx.globalAlpha = 0.55 * q; ctx.beginPath(); ctx.arc(740, 880, 300, 0, 7); ctx.fillStyle = '#fff2b0'; ctx.fill(); ctx.restore(); isikli(ctx, g => { solK(g, gc(t, 91.5, 92.3), g => esC(g, 740, 1800, 136, t, 1.4, 1, p => { mut(p, t, 0.3, -0.2, 0); p.basEgim = 3 * Math.sin(t * 1.1); p.elA = [-0.45, 1.5]; p.elB = [0.45, 1.5]; p.elTipA = p.elTipB = 'acik'; })); }, NURI); masaC(ctx, 235, 1560, t, 0.72); mumB(ctx, 235, 1552, 0.6, t, 0.8); isikTane(ctx, t, 740, 1600, 26, 1200, 380, q, '#fff0c0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // dış güzellik üstüne kurulan kule
  plan(95.27, 99.47, (u, t) => kamYol(t, [[94.7, 540, 1080, 1.0], [100, 540, 1060, 1.05]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'gun' }); const q = Math.pow(aralik(t, 97.9, 98.9), 1.6), d = q * q; isikli(ctx, g => { kisiG(g, KOC, 235, 1800, 122, t, 0.3, p => { q > 0.1 ? yuz(p, 'genis', [0.8, 0], 1, -0.9, -0.5, 0.2) : yuz(p, gz(t), [0.8, -0.5], 0.8, 0, 0.7); p.don = 0.3; p.basEgim = q > 0.1 ? -4 : 3; const e = gc(t, 97.9, 98.2); p.elA = ara([-0.95, 2.5], [-1.3, 0.3], e); p.elB = ara([1.15, 0.9], [1.3, 0.3], e); p.elTipA = p.elTipB = 'acik'; }); golge(g, 660, 1560, 170 + 130 * q, 0.34); kuleC(g, 660, 1560, 0.95, q, t); const hx = 660 + (1 - q) * 14 * Math.sin(t * 3.2) + 290 * d, hy = kar(1560 - 0.95 * (72 + 3 * 142 + 148), 1380, d); g.save(); g.translate(hx, hy); g.rotate(0.9 * d); korC(g, 0, 0, 74, q); g.restore(); }, NURI); TZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // ebediyette süren evlilik
  plan(99.47, 102.55, (u, t) => kamYol(t, [[98.9, 540, 1060, 1.0], [103.1, 540, 1000, 1.1]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); isikHale(ctx, 540, 1000, 420 + 200 * u, 0.9, '#fff4c8'); isinlar(ctx, 540, 1000, 1100, 0.6 * gc(t, 99.8, 100.8), t, '#fff0c8'); isikli(ctx, g => { const q = aralik(t, 99.2, 102.8), z = kar(1800, 1560, q), R = kar(112, 78, q); yuruS(g, KOC, 540 - 1.18 * R, z, R, t, 0, { elB: [1.05, 2.35] }); yuruS(g, ESL, 540 + 1.18 * R, z, R * 0.96, t, 1.1, { elA: [-1.05, 2.35] }); }, NURI); guzYel(ctx, t, 20, 0.9, ['#f8c0d0', '#ffe0e6', '#fff6ea']); isikTane(ctx, t, 540, 1300, 18, 900, 300, 1, '#fff0c0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // kalp ve ruh güzelliği
  plan(102.55, 106.72, (u, t) => kamYol(t, [[102, 540, 1080, 1.0], [107.3, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'safak' }); kiyiE(ctx, k, 0); const a = gc(t, 103.3, 104.2), b = gc(t, 105.3, 106.0); isikli(ctx, g => { kisiG(g, KOC, 300, 1800, 132, t, 0.3, p => { a > 0.5 ? mut(p, t, 0.3, 0.5, 0) : yuz(p, gz(t), [0.7, 0], 0.8, 0, 0.7); p.don = 0.25; p.basEgim = 4; p.elA = [-0.95, 2.5]; p.elB = [0.95, 2.5]; }); kisiG(g, ESL, 780, 1800, 128, t, 1.4, p => { a > 0.5 ? mut(p, t, 1.2, -0.5, 0) : yuz(p, gz(t + 1), [-0.7, 0], 0.8, 0, 0.7); p.don = -0.25; p.basEgim = -4; p.elA = [-0.95, 2.5]; p.elB = [0.95, 2.5]; }); }, NURI); nurC(ctx, 306, 1200, 58 + 8 * b, t, a, '#f2687a'); nurC(ctx, 774, 1225, 58 + 8 * b, t + 0.4, a, '#f2687a'); isikTane(ctx, t, 540, 1300, 24, 900, 480, b, '#fff0c0'); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // suret yaşlanır, ahlak güzelleşir
  plan(106.72, 110.85, (u, t) => kamYol(t, [[106.1, 540, 1080, 1.0], [111.4, 540, 1050, 1.07]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); const q = yumusak(aralik(t, 107.1, 108.3)), h = yumusak(aralik(t, 108.3, 109.9)); const IK = (g, A, B, x, f, d) => { const P = p => { mut(p, t, f, 0.4 * d, 0); p.don = 0.15 * d; p.basEgim = 4 * d; }; const e = 1 - gc(t, 108.3, 108.8); if (e > 0.005) solK(g, e, g => koltG(g, A, x, 1800, 122, t, f, P)); if (q > 0.005) solK(g, q, g => koltG(g, B, x, 1800, 122, t, f, P)); }; isikli(ctx, g => { bankS(g, 540, 1740, 900); IK(g, KOC, DED, 320, 0.3, 1); IK(g, ESL, NIN, 765, 1.3, -1); }, NURI); nurC(ctx, 540, 560, kar(40, 128, h), t, gc(t, 106.9, 107.4), '#f2687a'); isikTane(ctx, t, 540, 1300, 26, 1000, 480, h, '#fff0c0'); guzYel(ctx, t, 22, 0.9, ['#f2b45c', '#e88a4c', '#ffd88a', '#f8c0d0']); TZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // kapanış
  plan(110.85, 116.9, (u, t) => kamYol(t, [[110.3, 540, 1080, 1.0], [117, 540, 1075, 1.04]]), (ctx, t, u, k) => kapanisAile(ctx, t, k, [KOC, ESL, NIN, OGL, KIZ]), { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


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

// yatağın başında bekleyen yakın: önce umutla bakar, sonra başını öne eğer (v)
function ayakta(g, K, x, z, R, t, faz, v, yon = -1) { golge(g, x, z + 4, R * 1.7, 0.4); const p = dur(x, z, R, t, faz, K.cocuk || 1); yuz(p, v > 0.6 ? 'kapali' : 'acik', [yon * 0.7, 0.6], 0.7 + 0.25 * v, 0, 0.1 - 0.3 * v); p.don = yon * 0.35; p.basEgim = yon * (4 + 6 * v); el(p, [-0.34, 1.9], [0.34, 1.9], 46, -46); nefes(p, t); insanCiz(g, K, p, t); return p; }

const BASLIK = { satir: [['Hz. Ömer’in', 96], ['İMAN EDİŞİ', 136, 1]], y: 184, son: 3.3 };
const KAP = { t0: 177.35, y: 236, satir: [['Samimi olan kalpler', 90], ['burada dost oluyor', 104, 1]], ren: ['#ff8a92', '#e04a66'], el: 'ha' };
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
const _akO = arkaKisi; arkaKisi = (g, K, p, t) => { const r = _akO(g, K, p, t); if (!K.modern) { const B = p.R * (K.cocuk || 1); for (const [y, tip, e] of [[-1, p.elTipA, r.elA], [1, p.elTipB, r.elB]]) if (tip === 'acik' || tip === 'isaret') elCiz(g, K, B, e, y, tip, t, (y < 0 ? p.aciA : p.aciB) !== undefined ? (y < 0 ? p.aciA : p.aciB) : y * (tip === 'isaret' ? 1.25 : 0.35)); } return r; };
const OMR = KARAKTER.omr, HAM = KARAKTER.ham, NUA = KARAKTER.nua, SAI = KARAKTER.sai, HAB = KARAKTER.hab, BIL = KARAKTER.bil, FAT = KARAKTER.fat, SHA_ = KARAKTER.shA, SHB_ = KARAKTER.shB, GOL = KARAKTER.gol, M1 = KARAKTER.m1, M2 = KARAKTER.m2, M3 = KARAKTER.m3, HA = KARAKTER.ha, HB = KARAKTER.hb, HC = KARAKTER.hc, COC = KARAKTER.coc, COB = KARAKTER.cob;
const ciftO = (g, t, x, z, R, o = {}) => { arkaOtur(g, SAI, x - (o.ar || 1.9) * R, z, R, t, Object.assign({ basEgim: 5 }, o.a)); arkaOtur(g, FAT, x + (o.ar || 1.9) * R, z, R * 0.94, t + 1, Object.assign({ basEgim: -5 }, o.b)); };
const OTZ = (ctx, t, k, c = '#fff0d0') => yakinToz(ctx, t, k, c, 0.34, 14);

const CEKIMLER = [
  // Mekke gecesi: zehir üreten meclis
  plan(0, 3.6, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [4.0, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    mekkeH(ctx, t, k, 'gece'); isikli(ctx, g => { evH(g, 540, 1500, 620, 640, '#a8808a'); }, IGG); buhurO(ctx, 540, 900, 0.01, t, 0); ctx.save(); for (let i = 0; i < 18; i++) { const v = (t * 0.13 + i / 18) % 1, d = i % 2 ? 1 : -1; ctx.globalAlpha = 0.36 * Math.sin(Math.PI * v); ctx.fillStyle = ['#8a5ac0', '#6a8a4a', '#a06ad0'][i % 3]; ctx.beginPath(); ctx.arc(540 + d * 174 + d * 120 * v + 60 * Math.sin(i * 2 + t) * v, 1130 - 560 * v, 30 + 90 * v, 0, 7); ctx.fill(); } ctx.restore(); for (const d of [-174, 174]) isikHale(ctx, 540 + d, 1140, 130, 0.7, '#b890f0'); isikli(ctx, g => { ark6(g, M1, 250, 1820, 92, t, 0, {}); ark6(g, M2, 830, 1830, 92, t, 1, {}); }, IGG); OTZ(ctx, t, k, '#dfe6ff');
  }, { renk: 'gece' }),
  // Dârünnedve’de konuşulanlar
  plan(3.6, 8.38, (u, t) => kamYol(t, [[3.1, 540, 1080, 1.0], [8.9, 540, 1060, 1.08]]), (ctx, t, u, k) => {
    nedveO(ctx, t, k); kandilO(ctx, 540, 560, 1, t); isikli(ctx, g => { oturG(g, M2, 190, 1690, 116, t, 0.4, p => { yuz(p, gz(t), [0.8, 0], 0.5, 0.7, -0.4); p.don = 0.25; p.basEgim = 5 + 2 * Math.sin(t * 2); p.elB = ara([0.5, 2.1], [0.95, 0.9], gc(t, 4.0, 4.4) * (1 - gc(t, 6.6, 7))); p.elTipB = 'acik'; }); oturG(g, M3, 890, 1690, 116, t, 1.4, p => { yuz(p, gz(t + 1), [-0.8, 0], 0.5, 0.7, -0.4); p.don = -0.25; p.basEgim = -5; }); oturG(g, M1, 540, 1640, 124, t, 2.1, p => { const s = gc(t, 6.9, 7.2); yuz(p, 'acik', [0.1 * Math.sin(t), 0], 0.45, 0.9, -0.5); kon(p, t, [[7.2, 7.9]], -0.4); p.elB = ara([0.5, 2.1], [1.15, 0.2 + 0.14 * Math.sin(t * 9) * s], s); p.elTipB = 'yumruk'; }); }, IGG); buhurO(ctx, 540, 1850, 0.8, t, 1); OTZ(ctx, t, k, '#e0c8ff');
  }, { renk: 'gece', gec: SS }),
  // vazife Hz. Ömer’e düşer
  plan(8.38, 10.54, (u, t) => kamYol(t, [[7.9, 540, 1080, 1.0], [11.0, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    nedveO(ctx, t, k); kandilO(ctx, 540, 480, 0.9, t); isikli(ctx, g => { [[M2, 170, 0, 1], [M3, 910, 1.4, -1]].forEach(([K, x, f, y]) => kisiG(g, K, x, 1600, 92, t, f, p => { yuz(p, gz(t + f), [0.7 * y, 0.1], 0.5, 0.6, -0.3); p.don = 0.25 * y; p.basEgim = 4 * y; if (y > 0) { p.elB = [1.35, 0.8]; p.elTipB = 'isaret'; } else { p.elA = [-1.35, 0.8]; p.elTipA = 'isaret'; } })); omrO(g, OMR, 540, 1850, 138, t, { kil: 0 }); }, IGG); OTZ(ctx, t, k, '#e0c8ff');
  }, { renk: 'gece', gec: SS }),
  // kılıcını kuşanır
  plan(10.54, 13.5, (u, t) => kamYol(t, [[10.1, 540, 1060, 1.0], [14.0, 540, 1120, 1.1]]), (ctx, t, u, k) => {
    avluBulO(ctx, 'safak'); const q = yumusak(aralik(t, 11.4, 12.3)), R = 190, X = 540, Z = 2010; isikli(ctx, g => { omrO(g, OMR, X, Z, R, t, { kil: 0, elA: ara([-1.9, 0.9], [-1.15, 2.1], q), elTipA: 'yumruk' }); kinO(g, kar(X - 1.9 * R, X - 0.95 * R, q), kar(Z - 6.2 * R, Z - 3.72 * R, q), R / 118, kar(0.05, 0.34, q)); elCiz(g, OMR, R, [kar(X - 1.9 * R, X - 1.02 * R, q), kar(Z - 6.6 * R, Z - 4.1 * R, q)], -1, 'yumruk', t, 0); }, NURI); pariltiH(ctx, X - 1.1 * R, Z - 3.4 * R, 120, 300, t, gc(t, 12.3, 12.6) * (1 - gc(t, 13.1, 13.5))); OTZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // yola çıkar
  plan(13.5, 16.36, (u, t) => kamYol(t, [[13.0, 540, 1100, 1.0], [16.9, 540, 1050, 1.1]]), (ctx, t, u, k) => {
    sokakO(ctx, t, k, { v: 'gun' }); const q = aralik(t, 13.0, 16.9); isikli(ctx, g => { kisiG(g, HA, 190, 1600, 86, t, 0, p => { yuz(p, 'genis', [0.8, 0], 0.9, -0.6, -0.3); p.don = 0.25; }); kisiG(g, HC, 900, 1610, 86, t, 1, p => { yuz(p, 'genis', [-0.8, 0], 0.9, -0.6, -0.3); p.don = -0.25; }); omrO(g, OMR, 540, kar(1880, 1690, q), kar(146, 118, q), t, { yuru: 1 }); }, NURI); kumO(ctx, t, 0.5, 0.8); OTZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // Nuaym bin Abdullah ile karşılaşır
  plan(16.36, 18.9, (u, t) => kamYol(t, [[15.9, 540, 1080, 1.0], [19.4, 540, 1060, 1.06]]), (ctx, t, u, k) => {
    sokakO(ctx, t, k, { v: 'gun' }); const q = yumusak(aralik(t, 16.1, 17.8)); isikli(ctx, g => { omrO(g, OMR, 380, 1820, 130, t, { yuru: t < 17.2 ? 1 : 0, basEgim: 8 * gc(t, 17.6, 18) }); yuruS(g, NUA, kar(1180, 760, q), 1800, 118, t, 0, { har: q < 1 ? 0.5 : 0, faz: q < 1 ? t * 5 : 0, basEgim: -9 * gc(t, 17.6, 18), elA: ara([-0.98, 2.8], [-1.75, 0.9], gc(t, 17.7, 18.1)), elTipA: 'acik' }); }, NURI); OTZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // niyetini anlar
  plan(18.9, 22.7, (u, t) => kamYol(t, [[18.4, 540, 1080, 1.0], [23.3, 580, 1050, 1.09]]), (ctx, t, u, k) => {
    sokakO(ctx, t, k, { v: 'aksam' }); isikHale(ctx, 740, 1260, 460, 0.6 * gc(t, 19.6, 20.6), '#fff4cc'); isikli(ctx, g => { omrO(g, OMR, 330, 1850, 138, t, { basEgim: 9, elB: [1.12, 2.5] }); const s = gc(t, 21.6, 22.1); yuruS(g, NUA, 800, 1840, 124, t, 0, { har: 0, faz: 0, basEgim: -8 * (1 - s), elA: ara([-0.98, 2.8], [-0.95, -1.5], s), elB: ara([0.98, 2.8], [0.95, -1.5], s), elTipA: 'acik', elTipB: 'acik' }); }, IGA); ofkeO(ctx, 330, 850, 370, t, 0.5 * gc(t, 19.4, 20.2)); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // yolundan çevirmek için önüne geçer
  plan(22.7, 24.76, (u, t) => kamYol(t, [[22.2, 540, 1080, 1.0], [25.2, 540, 1050, 1.07]]), (ctx, t, u, k) => {
    sokakO(ctx, t, k, { v: 'aksam' }); const s = yumusak(aralik(t, 22.6, 23.5)); isikli(ctx, g => { yuruS(g, NUA, kar(900, 720, s), kar(1720, 1660, s), 108, t, 0, { har: s < 1 ? 0.5 : 0, faz: s < 1 ? t * 6 : 0, elA: ara([-0.98, 2.8], [-2.3, 0.5], s), elB: ara([0.98, 2.8], [2.3, 0.5], s), elTipA: 'acik', elTipB: 'acik' }); omrO(g, OMR, 270, 1870, 142, t, { basEgim: 6 }); }, IGA); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // “Ey Ömer, sen önce kız kardeşine bak”
  plan(24.76, 28.95, (u, t) => kamYol(t, [[24.3, 540, 1040, 1.0], [29.5, 500, 1020, 1.1]]), (ctx, t, u, k) => {
    sokakO(ctx, t, k, { v: 'aksam', nur: 1 }); const s = gc(t, 26.2, 26.9); isikli(ctx, g => { omrO(g, OMR, 800, 1900, 152, t, { basEgim: -7 * s - 3 }); ark6(g, NUA, 390, 1880, 140, t, 0, { basEgim: 7 + 2 * Math.sin(t * 3), elA: ara([-0.98, 2.8], [-1.7, -0.3], s), elTipA: 'isaret', elB: ara([0.98, 2.8], [1.6, 1.3], gc(t, 24.9, 25.3) * (1 - s)), elTipB: 'acik' }); }, IGA); sesH(ctx, 470, 860, t, 0.8 * sesE(t, [[24.76, 25.4], [25.5, 28.9]]), 1); isikHale(ctx, 150, 1180, 260, 0.6 * s, '#ffe6a0'); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // Fatma binti Hattab ve Said bin Zeyd
  plan(28.95, 34.8, (u, t) => kamYol(t, [[28.5, 540, 1100, 1.06], [35.3, 540, 1070, 1.0]]), (ctx, t, u, k) => {
    avluO(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { kilimH(g, 540, 1940, 900, 300); rahleO(g, 540, 1470, 0.9); }, IGA); sayfaO(ctx, 540, 1270, 1.0, t, 0.95); const a = gc(t, 28.9, 29.6), b = gc(t, 31.6, 32.4); isikHale(ctx, 830, 1420, 340, 0.55 * a * (1 - 0.5 * b), '#ffe0c8'); isikHale(ctx, 250, 1420, 340, 0.55 * b, '#d8f0e0'); isikli(ctx, g => ciftO(g, t, 540, 1920, 120, { ar: 2.35 }), IGA); isikTane(ctx, t, 540, 1500, 16, 900, 360, 0.8, '#ffe8b0'); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // “onların iman ettiğinden haberin var mı?”
  plan(34.8, 37.5, (u, t) => kamYol(t, [[34.3, 540, 1040, 1.0], [38.0, 540, 1010, 1.12]]), (ctx, t, u, k) => {
    bulB(ctx, 'skOb', g => sokakO(g, 0, K0, { v: 'aksam' }), 8, 540, 1040, 1.14); const s = gc(t, 36.9, 37.3); isikli(ctx, g => omrO(g, OMR, 540, 2000, 190, t, { basEgim: -6 + 3 * Math.sin(t * 2), elA: ara([-1.06, 2.85], [-1.4, 1.7], s), elB: ara([1.06, 2.85], [1.4, 1.7], s), elTipA: 'yumruk', elTipB: 'yumruk' }), IGA); ofkeO(ctx, 540, 640, 460, t, 0.9 * s); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // öfkeyle yolunu değiştirir
  plan(37.5, 40.82, (u, t) => kamYol(t, [[37.0, 540, 1090, 1.0], [41.3, 420, 1060, 1.1]]), (ctx, t, u, k) => {
    sokakO(ctx, t, k, { v: 'aksam' }); const q = yumusak(aralik(t, 37.3, 41.2)); izH(ctx, Array.from({ length: 7 }, (_, i) => [620 - 50 * i + (i % 2) * 44, 1860 - 42 * i, -0.5]), 7 * q + 1); isikli(ctx, g => omrO(g, OMR, kar(640, 250, q), kar(1880, 1600, q), kar(146, 104, q), t * 1.35, { yuru: 1, egim: -3 }), IGA); kumO(ctx, t, 0.8, 1.5); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // içeride muallimlik yapan Habbab bin Eret
  plan(40.82, 45.8, (u, t) => kamYol(t, [[40.3, 540, 1100, 1.0], [46.3, 540, 1060, 1.09]]), (ctx, t, u, k) => {
    avluO(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { kilimH(g, 540, 1900, 900, 380); arkaOtur(g, HAB, 510, 1600, 108, t + 2, { basEgim: 3 * Math.sin(t * 1.5), elB: ara([0.95, 2.6], [1.7, -0.5], gc(t, 42.6, 43.2)), elTipB: 'acik' }); }, IGA); sayfaO(ctx, 780, 1080, 0.74, t, gc(t, 42.2, 42.9), 0.08); isikHale(ctx, 540, 1180, 420, 0.5 * gc(t, 44.6, 45.0), '#ffe8b0'); isikli(ctx, g => ciftO(g, t, 540, 1940, 114, { ar: 2.6 }), IGA); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // Tâhâ sûresinden ayetler: yalnız ışık
  plan(45.8, 49.6, (u, t) => kamYol(t, [[45.3, 540, 1040, 1.0], [50.1, 540, 1010, 1.12]]), (ctx, t, u, k) => {
    avluBulO(ctx, 'aksam'); isinlar(ctx, 540, 960, 1500, 0.7 * gc(t, 47.2, 48.2), t, '#fff0c0'); isikli(ctx, g => rahleO(g, 540, 1330, 2.3), IGA); sayfaO(ctx, 540, 900, 2.3, t, 1); for (let i = 0; i < 12; i++) { const v = (t * 0.2 + i / 12) % 1; topS(ctx, 540 + (80 + 380 * v) * Math.sin(i * 2.3), 860 - 700 * v, 14 + 6 * (i % 3), Math.sin(Math.PI * v) * gc(t, 47.0, 48.0)); } OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'altin', gec: SS }),
  // kapıya vurur
  plan(49.6, 52.62, (u, t) => { const s = t > 51.35 && t < 52.5 ? 5 * Math.sin(t * 46) * (1 - aralik(t, 51.35, 52.5)) : 0; return kamYol(t, [[49.1, 540 + s, 1060, 1.0], [53.1, 540 + s, 1030, 1.1]]); }, (ctx, t, u, k) => {
    sokakO(ctx, t, k, { v: 'aksam', nur: 0 }); const V = Math.max(0, Math.sin((t - 51.3) * 9)) * gc(t, 51.25, 51.35) * (1 - gc(t, 52.3, 52.6)); isikli(ctx, g => { g.beginPath(); g.rect(40, 380, 1000, 1160); boya(g, gradD(g, 380, 1540, [[0, '#ecc898'], [1, '#c8966a']]), KONTUR, 8); tuglaO(g, 50, 400, 1030, 1500, 31); g.beginPath(); g.rect(10, 340, 1060, 46); boya(g, '#f6deb4', KONTUR, 7); kapiO(g, 620, 1540, 400, 820, 0, '#f8e0b0', 7 * V * Math.sin(t * 60)); }, IGA); isikHale(ctx, 620, 1120, 360, 0.5 * (1 - gc(t, 51.2, 51.6)), '#ffe8b0'); isikli(ctx, g => omrO(g, OMR, 400, 1880, 150, t, { elB: [1.55, -0.5 - 0.35 * (1 - V)], elTipB: 'yumruk', basEgim: 4 }), IGA); if (V > 0.05) sesH(ctx, 660, 900, t, V, 1); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // Habbab saklanır
  plan(52.62, 57.1, (u, t) => kamYol(t, [[52.1, 540, 1080, 1.0], [57.6, 590, 1060, 1.09]]), (ctx, t, u, k) => {
    const q = yumusak(aralik(t, 54.9, 56.6)), v = Math.max(0, Math.sin(t * 8)) * (1 - gc(t, 54, 54.6)); avluO(ctx, t, k, { v: 'aksam', sars: 6 * v * Math.sin(t * 60), acik: q < 1 ? 0.8 * gc(t, 54.6, 55.2) : 0.8 * (1 - gc(t, 56.6, 57.0)), perde: gc(t, 54.8, 55.2) }); isikli(ctx, g => { kilimH(g, 400, 1930, 800, 340); if (q < 0.97) { g.save(); g.globalAlpha *= 1 - gc(q, 0.82, 0.97); ark6(g, HAB, kar(640, 870, q), kar(1640, 1410, q), kar(116, 84, q), t, 0, { faz: q > 0 && q < 1 ? t * 8 : 0, har: q > 0 && q < 1 ? 0.6 : 0, basEgim: -6 * (1 - gc(t, 54.8, 55)) }); g.restore(); } arkaOtur(g, SAI, 150, 1900, 112, t, { basEgim: -9 }); arkaOtur(g, FAT, 440, 1900, 106, t + 1, { basEgim: -9 }); }, IGA); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // kapı açılır: eşikte bir karaltı
  plan(57.1, 60.66, (u, t) => kamYol(t, [[56.6, 540, 1080, 1.0], [61.1, 420, 1080, 1.14]]), (ctx, t, u, k) => {
    const q = yumusak(aralik(t, 59.3, 59.9)); avluO(ctx, t, k, { v: 'aksam', kapi: q, ic: '#ffcf90' }); if (q > 0) { ctx.save(); ctx.globalAlpha = 0.5 * q; ctx.fillStyle = '#ffe0a0'; ctx.beginPath(); ctx.moveTo(90, 1390); ctx.lineTo(300, 1390); ctx.lineTo(700, 1960); ctx.lineTo(160, 1960); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.5 * q; ctx.fillStyle = '#3a2840'; ctx.beginPath(); ctx.moveTo(140, 1400); ctx.lineTo(262, 1400); ctx.lineTo(540, 1960); ctx.lineTo(270, 1960); ctx.closePath(); ctx.fill(); ctx.restore(); isikHale(ctx, 200, 1180, 330, 0.7 * q, '#ffd890'); isikli(ctx, g => { g.save(); g.globalAlpha *= q; arkaKisi(g, GOL, { x: 212, zemin: 1400, R: 48, faz: 0, har: 0, egim: 0, basEgim: 0, elA: [-1.15, 2.5], elB: [1.15, 2.5] }, t); g.restore(); }, {}); } isikli(ctx, g => { ark6(g, SAI, 520, 1830, 118, t, 0, { basEgim: -10, elA: ara([-0.98, 2.8], [-1.5, 1.2], gc(t, 59.5, 59.9)), elTipA: 'acik' }); ark6(g, FAT, 830, 1840, 112, t, 1, { basEgim: -10 }); }, IGA); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // tek eliyle deveyi çöktüren bir adam
  plan(60.66, 62.75, (u, t) => kamYol(t, [[60.2, 540, 1080, 1.0], [63.2, 540, 1060, 1.07]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'gun', hurma: 1 }); const q = yumusak(aralik(t, 61.0, 62.1)); isikli(ctx, g => { g.save(); g.beginPath(); g.rect(-400, -300, 1900, 1900 + 6); g.clip(); deveD(g, 250, 1600 + 140 * q, 1.06, t, { yon: 1, bas: 0.3 + 0.3 * q, goz: q > 0.6 ? 'yari' : 'acik', bak: [0.5, 0.5], semer: 1 }); g.restore(); if (q > 0.1) golge(g, 260, 1606, 300 * q, 0.4); const h = [668, kar(1210, 1350, q)], yk = [kar(600, 600, q), kar(1090, 1300, q)]; g.lineCap = 'round'; for (const [w, c] of [[15, KONTUR], [8, '#c8964c']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(yk[0], yk[1]); g.quadraticCurveTo(yk[0] + 20, h[1] + 30, h[0], h[1]); g.stroke(); } omrO(g, OMR, 900, 1820, 132, t, { kil: 0, elA: [(h[0] - 900) / 132, (h[1] - (1820 - 5.86 * 132)) / 132], elTipA: 'yumruk' }); }, NURI); alcakH(ctx, 340, 1620, 800, 80, t, q * (1 - gc(t, 62.3, 62.75)) * 0.8); OTZ(ctx, t, k);
  }, { renk: 'gun', gec: SS }),
  // bir yumruk: darbe ve kan gösterilmez, yalnız devrilen testi ve kararan avlu
  plan(62.75, 67.7, (u, t) => { const s = t > 63.5 && t < 64.3 ? 6 * Math.sin(t * 50) * (1 - aralik(t, 63.5, 64.3)) : 0; return kamYol(t, [[62.3, 540 + s, 1080, 1.0], [68.2, 540 + s, 1080, 1.08]]); }, (ctx, t, u, k) => {
    avluO(ctx, t, k, { v: 'aksam', kapi: 1, ic: '#e8b080' }); kararti(ctx, 0.3 * gc(t, 63.4, 63.9), '50,16,40'); const q = aralik(t, 63.5, 64.0), e = q * q; isikli(ctx, g => { kilimH(g, 340, 1880, 720, 330); if (q >= 1) { const w = gc(t, 64.0, 65.2); g.beginPath(); g.ellipse(980, 1800, 190 * w, 40 * w, 0, 0, 7); boya(g, '#8ac4dc', KONTUR, 5); g.beginPath(); g.ellipse(960, 1792, 70 * w, 10 * w, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fill(); } g.save(); g.translate(740 + 60 * e, 1790); g.rotate(1.45 * e); testiO(g, 0, 0, 1.15); g.restore(); const s = gc(t, 63.7, 64.6); arkaOtur(g, SAI, 190, 1850, 118, t, { egim: -6 * s, basEgim: -16 * s, elB: ara([0.95, 2.6], [0.7, 0.4], s), elTipB: 'acik' }); arkaOtur(g, FAT, 510, 1860, 112, t + 1, { egim: -6 * s, basEgim: 15 * s, elB: ara([0.95, 2.6], [0.95, -0.9], s), elTipB: 'acik' }); }, IGA); if (t > 63.3 && t < 64.1) isikHale(ctx, 540, 1300, 900, 0.5 * Math.sin(Math.PI * aralik(t, 63.3, 64.1)), '#ffd0a8'); alcakH(ctx, 540, 1700, 1000, 120, t, gc(t, 63.6, 63.9) * (1 - gc(t, 64.6, 66)) * 0.8, 'aksam'); OTZ(ctx, t, k, '#ffd8c8');
  }, { renk: 'altin', gec: SS }),
  // o hâli görür, durur
  plan(67.7, 71.78, (u, t) => kamYol(t, [[67.2, 540, 1080, 1.0], [72.3, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    avluO(ctx, t, k, { v: 'aksam', kapi: 1, ic: '#e8b080' }); kararti(ctx, 0.14, '50,16,40'); isikli(ctx, g => { kilimH(g, 620, 1780, 720, 260); arkaOtur(g, SAI, 870, 1690, 100, t, { egim: 5, basEgim: 12 }); arkaOtur(g, FAT, 560, 1700, 98, t + 1, { basEgim: 13, elB: [0.95, -0.9], elTipB: 'acik' }); const s = gc(t, 69.6, 70.6); omrO(g, OMR, 250, 1890, 146, t, { kil: 0, egim: 2 * s, basEgim: 4 + 12 * s, elA: ara([-1.3, 1.9], [-1.0, 3.0], s), elB: ara([1.3, 1.9], [1.0, 3.0], s), elTipA: s > 0.5 ? 'acik' : 'yumruk', elTipB: s > 0.5 ? 'acik' : 'yumruk' }); }, IGA); OTZ(ctx, t, k, '#ffd8c8');
  }, { renk: 'altin', gec: SS }),
  // yüreği yumuşamaya başlar
  plan(71.78, 73.58, (u, t) => kamYol(t, [[71.3, 540, 980, 1.0], [74.1, 540, 960, 1.08]]), (ctx, t, u, k) => {
    avluBulO(ctx, 'aksam'); ctx.save(); ctx.fillStyle = 'rgba(40,24,60,0.42)'; ctx.fillRect(-400, -300, 1900, 2600); ctx.restore(); tasO(ctx, 540, 900, 250, t, 0.4 * yumusak(aralik(t, 71.9, 73.4)), { sars: 0.4 * gc(t, 72.0, 72.3) * (1 - gc(t, 72.8, 73.2)) }); OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'altin', gec: SS }),
  // “siz ne okuyordunuz?”
  plan(73.58, 78.74, (u, t) => kamYol(t, [[73.1, 540, 1080, 1.0], [79.2, 540, 1060, 1.08]]), (ctx, t, u, k) => {
    avluO(ctx, t, k, { v: 'aksam' }); const s = gc(t, 76.6, 77.2); isikli(ctx, g => { kilimH(g, 540, 1940, 1000, 360); arkaOtur(g, SAI, 955, 1750, 94, t + 2, { basEgim: -8 }); rahleO(g, 452, 1500, 0.95); }, IGA); sayfaO(ctx, 452, 1290, 1.02, t, 0.4 + 0.6 * gc(t, 75.4, 75.9)); isikli(ctx, g => { arkaOtur(g, OMR, 170, 1910, 132, t, { basEgim: 8 * (1 - gc(t, 75.5, 75.8)) + 3, elB: ara([1.05, 2.6], [1.85, 0.9], s), elTipB: s > 0.3 ? 'acik' : 'yumruk' }); arkaOtur(g, FAT, 750, 1910, 110, t + 1, { basEgim: -7 }); }, IGA); sesH(ctx, 350, 1050, t, 0.7 * sesE(t, [[73.7, 75.2], [76.7, 78.3]]), 1); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // Fatma sayfayı sakınır; Ömer söz verir
  plan(78.74, 84.52, (u, t) => kamYol(t, [[78.2, 560, 1060, 1.0], [82.8, 560, 1040, 1.06], [85.0, 500, 1050, 1.06]]), (ctx, t, u, k) => {
    avluO(ctx, t, k, { v: 'aksam' }); const s = gc(t, 82.9, 83.5), h = gc(t, 81.0, 81.5); isikHale(ctx, 900, 940, 420, 0.7, '#fff0b8'); sayfaO(ctx, 905, 890 + 6 * Math.sin(t * 2), 0.92, t, 1, 0.08); isikli(ctx, g => { ark6(g, FAT, 680, 1860, 126, t, 1, { basEgim: -6 + 5 * Math.sin(t * 5) * h * (1 - gc(t, 82.4, 82.8)), elA: ara([-1.05, 2.7], [-1.7, 1.2], h * (1 - s)), elB: [1.6, -0.7], elTipA: h * (1 - s) > 0.3 ? 'acik' : 'yumruk', elTipB: 'acik' }); omrO(g, OMR, 240, 1880, 138, t, { kil: 0, basEgim: 7, elA: ara([-1.06, 2.85], [-1.35, -1.7], s), elTipA: 'acik', elB: [1.06, 2.85] }); }, IGA); isikHale(ctx, 60, 840, 260, 0.6 * s, '#fff0c0'); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // “önce temizlen”
  plan(84.52, 88.34, (u, t) => kamYol(t, [[84.0, 540, 1080, 1.0], [88.9, 540, 1080, 1.08]]), (ctx, t, u, k) => {
    avluO(ctx, t, k, { v: 'safak' }); const s = gc(t, 86.3, 86.9); isikli(ctx, g => { ark6(g, FAT, 180, 1660, 98, t, 1, { basEgim: 8, elB: ara([0.98, 2.8], [1.7, 0.8], gc(t, 85.0, 85.5)), elTipB: 'isaret' }); g.save(); g.translate(-210, 20); golge(g, 700, 1630, 220, 0.36); g.beginPath(); g.moveTo(500, 1500); g.quadraticCurveTo(520, 1630, 620, 1632); g.lineTo(780, 1632); g.quadraticCurveTo(880, 1630, 900, 1500); g.closePath(); boya(g, gradD(g, 1500, 1632, [[0, '#d8a870'], [1, '#a8744a']]), KONTUR, 7); g.beginPath(); g.ellipse(700, 1500, 200, 46, 0, 0, 7); boya(g, '#7cc4e0', KONTUR, 7); g.save(); g.beginPath(); g.ellipse(700, 1500, 196, 42, 0, 0, 7); g.clip(); g.strokeStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 3; i++) { const v = (t * 0.6 + i / 3) % 1; g.lineWidth = 6 * (1 - v); g.beginPath(); g.ellipse(700, 1500, 190 * v, 40 * v, 0, 0, 7); g.stroke(); } g.restore(); g.restore(); omrO(g, OMR, 830, 1880, 138, t, { kil: 0, egim: -4 * s, basEgim: -9 * s, elA: ara([-1.06, 2.85], [-1.85, 1.5 + 0.08 * Math.sin(t * 5)], s), elTipA: s > 0.3 ? 'acik' : 'yumruk' }); }, NURI); for (let i = 0; i < 12; i++) { const v = (t * 0.9 + i * 0.29) % 1; terH(ctx, 500 + (i * 83 % 110), 1340 + 180 * v * v, 0.42 + 0.1 * (i % 3), s * Math.sin(Math.PI * v)); } isikTane(ctx, t, 490, 1480, 14, 600, 240, s, '#e0f6ff'); OTZ(ctx, t, k);
  }, { renk: 'altin', gec: SS }),
  // Kur’an’ı eline alırken
  plan(88.34, 91.98, (u, t) => kamYol(t, [[87.9, 540, 1080, 1.0], [92.5, 540, 1040, 1.1]]), (ctx, t, u, k) => {
    avluO(ctx, t, k, { v: 'gece' }); const q = yumusak(aralik(t, 89.6, 91.0)); isinlar(ctx, 620, 1120, 1500, 0.6 * q, t, '#fff0c0'); isikli(ctx, g => kilimH(g, 540, 1920, 900, 330), IGG); sayfaO(ctx, kar(740, 620, q), kar(1280, 1110, q), 1.2, t, 0.8 + 0.2 * q, 0.1 * (1 - q)); isikli(ctx, g => { arkaOtur(g, FAT, 930, 1800, 104, t + 1, { basEgim: -8, elA: ara([-1.75, 0.7], [-1.05, 2.6], q), elTipA: q < 0.6 ? 'acik' : 'yumruk' }); arkaOtur(g, OMR, 300, 1900, 150, t, { basEgim: 5 + 3 * q, elB: ara([1.8, 1.1], [1.85, -0.35], q), elTipB: 'acik' }); }, Object.assign({}, IGG)); OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'gece', gec: SS }),
  // içeriden Habbab çıkar
  plan(91.98, 94.96, (u, t) => kamYol(t, [[91.5, 560, 1080, 1.0], [95.5, 560, 1060, 1.07]]), (ctx, t, u, k) => {
    avluO(ctx, t, k, { v: 'gece', acik: 0.9 * gc(t, 92.2, 92.8), perde: 1 - gc(t, 93.4, 94.2) }); isikHale(ctx, 850, 1200, 260, 0.8 * gc(t, 92.3, 92.9), '#ffe0a0'); const q = yumusak(aralik(t, 92.8, 94.2)); sayfaO(ctx, 540, 1190, 0.85, t, 1); isikli(ctx, g => { if (q > 0) { g.save(); g.globalAlpha *= gc(q, 0, 0.2); ark6(g, HAB, kar(870, 850, q), kar(1410, 1790, q), kar(76, 118, q), t, 0, { faz: q < 1 ? t * 6 : 0, har: q < 1 ? 0.4 : 0, basEgim: -8 }); g.restore(); } arkaOtur(g, OMR, 250, 1900, 138, t, { basEgim: 7 * gc(t, 92.6, 93.2), elB: [1.8, 0.1], elTipB: 'acik' }); }, IGG); OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'gece', gec: SS }),
  // Resûlullah’ın onun için duası: yalnız nur
  plan(94.96, 99.76, (u, t) => kamYol(t, [[94.5, 540, 1100, 1.05], [100.3, 540, 1060, 1.0]]), (ctx, t, u, k) => {
    sokakO(ctx, t, k, { v: 'gece' }); const q = gc(t, 96.6, 97.8); isikSutun(ctx, 740, 1310, 1300, 0.9 * q, t); for (let i = 0; i < 16; i++) { const v = (t * 0.3 + i / 16) % 1, x = kar(740, 200, v), y = kar(1180, 1160, v) - 620 * Math.sin(Math.PI * v); topS(ctx, x, y, 11 + 5 * (i % 3), Math.sin(Math.PI * v) * gc(t, 97.6, 98.4)); } isikHale(ctx, 190, 1240, 380, 0.6 * gc(t, 98.0, 99), '#fff0c0'); isikli(ctx, g => { omrO(g, OMR, 180, 1880, 128, t, { kil: 0, basEgim: 5 }); ark6(g, HAB, 480, 1880, 114, t, 1, { basEgim: -4, elB: ara([0.98, 2.8], [1.75, 0.3], gc(t, 95.3, 95.9)), elTipB: 'isaret' }); }, IGG); isikTane(ctx, t, 540, 1500, 20, 1200, 500, q, '#fff4d0'); OTZ(ctx, t, k, '#e8ecff');
  }, { renk: 'gece', gec: SS }),
  // kalbi tamamen erir
  plan(99.76, 104.0, (u, t) => kamYol(t, [[99.3, 540, 1000, 1.0], [104.5, 540, 960, 1.1]]), (ctx, t, u, k) => {
    avluBulO(ctx, 'gece'); ctx.save(); ctx.fillStyle = 'rgba(30,20,60,0.36)'; ctx.fillRect(-400, -300, 1900, 2600); ctx.restore(); const q = 0.4 + 0.6 * yumusak(aralik(t, 101.0, 103.6)); isinlar(ctx, 540, 900, 1600, 0.8 * gc(q, 0.6, 1), t, '#fff0c0'); tasO(ctx, 540, 900, 280, t, q, { sars: 0.3 * gc(t, 101.4, 102) * (1 - gc(t, 102.9, 103.4)) }); isikTane(ctx, t, 540, 1200, 26, 900, 420, gc(q, 0.5, 1), '#fff0b8'); OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'gece', gec: SS }),
  // “beni götür ona”
  plan(104.0, 107.1, (u, t) => kamYol(t, [[103.5, 540, 1080, 1.0], [107.6, 480, 1060, 1.08]]), (ctx, t, u, k) => {
    const q = gc(t, 105.9, 106.5); avluO(ctx, t, k, { v: 'gece', kapi: q, ic: '#6a7ac0' }); isikli(ctx, g => { ark6(g, HAB, 780, 1840, 124, t, 1, { basEgim: -8 }); omrO(g, OMR, 400, 1870, 142, t, { kil: 0, basEgim: 7 * (1 - q) - 5 * q, elB: ara([1.06, 2.85], [1.7, 0.9], gc(t, 104.2, 104.7) * (1 - q)), elTipB: 'acik', elA: ara([-1.06, 2.85], [-1.5, 0.3], q), elTipA: 'acik' }); }, IGG); sesH(ctx, 520, 980, t, 0.7 * sesE(t, [[104.3, 105.7], [106.0, 106.7]]), 1); OTZ(ctx, t, k, '#e8ecff');
  }, { renk: 'gece', gec: SS }),
  // Dârülerkam’a götürür
  plan(107.1, 111.54, (u, t) => kamYol(t, [[106.6, 540, 1100, 1.0], [112.1, 620, 1050, 1.12]]), (ctx, t, u, k) => {
    sokakO(ctx, t, k, { v: 'gece' }); const q = aralik(t, 106.6, 112.1); isikHale(ctx, 740, 1230, 560, 0.5 * gc(t, 109.4, 110.4), '#fff4cc'); isikli(ctx, g => { ark6(g, HAB, kar(530, 590, q), kar(1870, 1690, q) - 5 * Math.abs(Math.sin(t * 4)), kar(128, 96, q), t, 0, { faz: t * 4, har: 0.45, elB: [1.45, 1.1], elTipB: 'yumruk' }); omrO(g, OMR, kar(215, 345, q), kar(1890, 1700, q), kar(142, 108, q), t, { yuru: 1, kil: 0 }); const fx = kar(530, 590, q) + 1.45 * kar(128, 96, q), fy = kar(1870, 1690, q) - 4.6 * kar(128, 96, q); isikHale(g, fx, fy, 260, 0.8, '#ffcf80'); fenerCiz(g, fx, fy, kar(0.62, 0.48, q), t); }, IGG); OTZ(ctx, t, k, '#e8ecff');
  }, { renk: 'gece', gec: SS }),
  // Dârülerkam’ın kapısında biri var
  plan(111.54, 115.4, (u, t) => kamYol(t, [[111.0, 540, 1080, 1.0], [115.9, 420, 1070, 1.12]]), (ctx, t, u, k) => {
    erkamIcO(ctx, t, k, { nur: 0.9, kapi: 0 }); nurO(ctx, 960, 1390, t, 0.8); isikli(ctx, g => { arkaOtur(g, SHA_, 640, 1760, 100, t, { basEgim: 6 }); arkaOtur(g, SHB_, 900, 1800, 104, t + 1, { basEgim: 4 }); ark6(g, BIL, 200, 1660, 112, t, 2, { basEgim: -5 }); }, NURI); isikHale(ctx, 200, 1180, 300, 0.5 * gc(t, 114.0, 114.5), '#fff6d8'); OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'altin', gec: SS }),
  // Bilal bin Rebah kapıdan bakar
  plan(115.4, 118.4, (u, t) => kamYol(t, [[114.9, 420, 1060, 1.1], [118.9, 360, 1040, 1.22]]), (ctx, t, u, k) => {
    const q = gc(t, 116.8, 117.3); erkamIcO(ctx, t, k, { nur: 0.8, kapi: 0.55 * q }); nurO(ctx, 960, 1390, t, 0.7); isikli(ctx, g => { arkaOtur(g, SHB_, 860, 1800, 104, t + 1, { basEgim: -4 }); ark6(g, BIL, 300, 1740, 128, t, 2, { basEgim: -8 * q, egim: -3 * q, elA: ara([-0.98, 2.8], [-1.2, 0.4], q), elTipA: 'acik' }); }, NURI); OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'altin', gec: SS }),
  // “Ömer geliyor!”: kapı aralığından görünen karaltı
  plan(118.4, 120.1, (u, t) => kamYol(t, [[117.9, 540, 1080, 1.0], [120.6, 540, 1080, 1.14]]), (ctx, t, u, k) => {
    mekkeH(ctx, t, k, 'gece'); const q = aralik(t, 117.9, 120.6); isikHale(ctx, 540, 1180, 420, 0.5, '#b8c8ff'); isikli(ctx, g => { const z = kar(1470, 1560, q), R = kar(66, 84, q); golge(g, 540, z, R * 2, 0.4); arkaKisi(g, GOL, { x: 540, zemin: z - 5 * Math.abs(Math.sin(t * 5)), R, faz: t * 5, har: 0.5, egim: 0, basEgim: 0, elA: [-1.1, 2.7], elB: [1.1, 2.7] }, t); g.beginPath(); g.rect(-400, -300, 1900, 2600); kemerO(g, 540, 1900, 640, 1500); }, {}); ctx.save(); ctx.beginPath(); ctx.rect(-400, -300, 1900, 2700); ctx.moveTo(860, 1960); ctx.lineTo(860, 720); ctx.arc(540, 720, 320, 0, Math.PI, true); ctx.lineTo(220, 1960); ctx.closePath(); ctx.fillStyle = gradD(ctx, -200, 2100, [[0, '#7a5040'], [1, '#54343a']]); ctx.fill('evenodd'); ctx.beginPath(); ctx.moveTo(860, 1960); ctx.lineTo(860, 720); ctx.arc(540, 720, 320, 0, Math.PI, true); ctx.lineTo(220, 1960); ctx.strokeStyle = KONTUR; ctx.lineWidth = 12; ctx.stroke(); ctx.restore(); OTZ(ctx, t, k, '#e8ecff');
  }, { renk: 'gece', gec: SS }),
  // içeri koşar
  plan(120.1, 124.5, (u, t) => kamYol(t, [[119.6, 480, 1080, 1.0], [125.0, 560, 1060, 1.08]]), (ctx, t, u, k) => {
    erkamIcO(ctx, t, k, { nur: 0.8, kapi: 0 }); nurO(ctx, 960, 1390, t, 0.7); const q = yumusak(aralik(t, 119.9, 121.8)), s = gc(t, 122.3, 123.1); isikli(ctx, g => { kalkan(g, SHA_, 690, 1700, 100, t, s, { basEgim: -7 * q }); kalkan(g, SHB_, 940, 1720, 102, t + 1, s, { basEgim: -7 * q }); ark6(g, BIL, kar(170, 360, q), kar(1560, 1860, q), kar(100, 134, q), t, 2, { faz: q < 1 ? t * 9 : 0, har: q < 1 ? 0.7 : 0, basEgim: 7 * q, elA: ara([-1.3, 1.4], [-1.7, 0.3], s), elB: ara([1.3, 1.4], [1.7, 0.3], s), elTipA: 'acik', elTipB: 'acik' }); }, NURI); sesH(ctx, 500, 920, t, 0.9 * sesE(t, [[122.5, 124.2]]), 1); OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'altin', gec: SS }),
  // içeride bir dev daha var: Hz. Hamza
  plan(124.5, 129.0, (u, t) => kamYol(t, [[124.0, 540, 1120, 1.08], [129.5, 540, 1060, 1.0]]), (ctx, t, u, k) => {
    erkamIcO(ctx, t, k, { nur: 0.9, kapi: 0 }); const q = gc(t, 127.3, 128.0); isinlar(ctx, 540, 700, 1500, 0.5 * q, t, '#ffe8b0'); aslanH(ctx, 540, 440, 0.72, t, 0.9 * q); isikli(ctx, g => { ark6(g, SHA_, 170, 1740, 98, t, 0, { basEgim: 7 }); ark6(g, SHB_, 910, 1740, 98, t, 1, { basEgim: -7 }); omrO(g, HAM, 540, 1900, 138, t, { kil: 0, elA: ara([-1.06, 2.85], [-1.5, 1.6], q), elB: ara([1.06, 2.85], [1.5, 1.6], q), elTipA: 'yumruk', elTipB: 'yumruk' }); }, NURI); OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'altin', gec: SS }),
  // “o Ömer ise ben de Hamza’yım. Açın kapıyı”
  plan(129.0, 133.7, (u, t) => kamYol(t, [[128.5, 540, 1060, 1.0], [134.2, 420, 1040, 1.1]]), (ctx, t, u, k) => {
    const q = gc(t, 133.0, 133.5), s = gc(t, 129.3, 129.8) * (1 - gc(t, 130.4, 130.8)), b = gc(t, 131.0, 131.5) * (1 - gc(t, 132.3, 132.6)), a = gc(t, 132.5, 132.9); erkamIcO(ctx, t, k, { nur: 0.85, kapi: 0.5 * q }); isikli(ctx, g => { ark6(g, BIL, 150, 1660, 92, t, 2, { basEgim: 8 * (1 - a) - 4, elA: ara([-0.98, 2.8], [-1.1, 0.6], q), elTipA: 'acik' }); ark6(g, SHB_, 985, 1720, 90, t, 1, { basEgim: -7 }); omrO(g, HAM, 560, 1910, 146, t, { kil: 0, basEgim: -5 * a, elB: ara(ara([1.06, 2.85], [1.7, 0.9], s), [1.35, -1.2], b), elTipB: s + b > 0.3 ? 'acik' : 'yumruk', elA: ara([-1.06, 2.85], [-1.75, 0.5], a), elTipA: a > 0.4 ? 'isaret' : 'yumruk' }); }, NURI); sesH(ctx, 720, 860, t, 0.8 * sesE(t, [[129.38, 130.3], [130.5, 132.2], [132.5, 133.2]]), 1); OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'altin', gec: SS }),
  // Hz. Ömer içeri girer: karşısında yalnız nur
  plan(133.7, 139.5, (u, t) => kamYol(t, [[133.2, 540, 1100, 1.0], [140.0, 540, 1060, 1.1]]), (ctx, t, u, k) => {
    erkamIcO(ctx, t, k, { nur: 1, kapi: 0.9 }); const q = gc(t, 135.6, 136.8), h = yumusak(aralik(t, 133.4, 136.2)); nurO(ctx, 700, 1400, t, 0.5 + 0.5 * q); isikli(ctx, g => { ark6(g, SHA_, 130, 1700, 92, t, 0, { basEgim: 7 }); ark6(g, HAM, 960, 1760, 116, t, 1, { basEgim: -8 }); omrO(g, OMR, kar(330, 540, h), kar(1900, 1850, h), 142, t, { yuru: h < 1 ? 1 : 0, kil: 1, basEgim: 4 * q }); }, NURI); isikTane(ctx, t, 640, 1500, 24, 1100, 420, q, '#fff6d8'); OTZ(ctx, t, k, '#fff0d0');
  }, { renk: 'altin', gec: SS }),
  // yakasından tutulur: el çizilmez, nur onu kuşatır
  plan(139.5, 143.6, (u, t) => kamYol(t, [[139.0, 540, 1040, 1.0], [144.1, 540, 1010, 1.12]]), (ctx, t, u, k) => {
    erkamIcO(ctx, t, k, { nur: 1, kapi: 0 }); const q = gc(t, 139.7, 140.4), s = q * (0.5 + 0.5 * Math.sin(t * 2.6)), w = Math.sin(t * 11) * q; nurO(ctx, 540, 1300, t, 1); isinlar(ctx, 540, 860, 1700, 0.8 * q, t, '#fffbe8'); isikli(ctx, g => omrO(g, OMR, 540 + 7 * w, 1980, 184, t, { kil: 0, egim: 2.6 * w, basEgim: 3 * w, elA: [-1.15, 2.7], elB: [1.15, 2.7] }), NURI); isikHale(ctx, 540, 930, 300 + 60 * s, 0.55 * q, '#fffdf0'); for (let i = 0; i < 3; i++) { const v = (t * 0.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.7 * q * (1 - v); ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = 10 * (1 - v) + 2; ctx.beginPath(); ctx.ellipse(540, 1180, 260 + 420 * v, 330 + 460 * v, 0, 0, 7); ctx.stroke(); ctx.restore(); } OTZ(ctx, t, k, '#fff0d0');
  }, { renk: 'altin', gec: SS }),
  // şehadet
  plan(143.6, 146.22, (u, t) => kamYol(t, [[143.1, 540, 1080, 1.0], [146.7, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    erkamIcO(ctx, t, k, { nur: 1, kapi: 0 }); nurO(ctx, 540, 1390, t, 1); isinlar(ctx, 540, 900, 1700, 0.9 * gc(t, 144.8, 145.6), t, '#fff6d8'); const s = 1 - yumusak(aralik(t, 143.5, 144.4)); isikli(ctx, g => { kalkan(g, OMR, 540, 1830, 142, t, s, { basEgim: 6, elB: ara([1.05, 2.6], [1.55, -1.1], gc(t, 144.9, 145.4)), elTipB: t > 145.0 ? 'isaret' : 'yumruk', aciB: 0 }); g.save(); g.translate(200, 1890); g.rotate(-1.42); kinO(g, 0, 0, 1.0, 0); g.restore(); }, NURI); isikTane(ctx, t, 540, 1600, 30, 1300, 420, gc(t, 144.8, 145.4), '#fff4d0'); OTZ(ctx, t, k, '#fff0d0');
  }, { renk: 'altin', gec: SS }),
  // “beni salladıkça imanın sineme yerleştiğini hissettim”
  plan(146.22, 152.78, (u, t) => kamYol(t, [[145.7, 540, 1000, 1.0], [153.3, 540, 960, 1.12]]), (ctx, t, u, k) => {
    bulB(ctx, 'eiOb', g => erkamIcO(g, 0, K0, { nur: 0, kapi: 0 }), 8, 540, 1040, 1.14); const s = gc(t, 148.6, 149) * (1 - gc(t, 150.2, 150.8)), q = yumusak(aralik(t, 148.8, 151.9)); isinlar(ctx, 540, 900, 1700, 0.4 + 0.5 * q, t, '#fff0c0'); tasO(ctx, 540, 880, 270, t, 0.5 + 0.5 * q, { sars: s }); for (let i = 0; i < 18; i++) { const v = (t * 0.5 + i / 18) % 1, a = i * 2.4, r = 760 * (1 - v) + 60; topS(ctx, 540 + r * Math.cos(a), 880 + 0.9 * r * Math.sin(a), 13 + 6 * (i % 3), Math.sin(Math.PI * v) * gc(t, 149.2, 150) * (1 - gc(t, 152.2, 152.7))); } OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'altin', gec: SS }),
  // bir Hamza’sı, bir de Ömer’i var
  plan(152.78, 158.0, (u, t) => kamYol(t, [[152.3, 540, 1060, 1.08], [158.5, 540, 1100, 1.0]]), (ctx, t, u, k) => {
    sokakO(ctx, t, k, { v: 'safak', nur: 0 }); nurO(ctx, 540, 1400, t, 1); const a = yumusak(aralik(t, 154.8, 155.7)), b = yumusak(aralik(t, 156.4, 157.2)), y = -5 * Math.abs(Math.sin(t * 3.4)); isikli(ctx, g => { [[SHA_, 400, 1560], [SHB_, 680, 1560]].forEach(([K, x, z], i) => ark6(g, K, x, z + y, 78, t, i, { faz: t * 3.4 + i, har: 0.35 })); omrO(g, HAM, kar(-180, 260, a), 1860, 150, t, { yuru: 1, kil: 1 }); omrO(g, OMR, kar(1260, 820, b), 1860, 150, t + 0.5, { yuru: 1, kil: 1 }); }, NURI); isikTane(ctx, t, 540, 1500, 26, 1200, 460, 0.9, '#fff4d0'); OTZ(ctx, t, k, '#fff0d0');
  }, { renk: 'altin', gec: SS }),
  // kapının arkasındaki o söz
  plan(158.0, 162.7, (u, t) => kamYol(t, [[157.5, 540, 1060, 1.0], [163.2, 460, 1050, 1.1]]), (ctx, t, u, k) => {
    erkamIcO(ctx, t, k, { nur: 0.7, kapi: 0 }); const s = gc(t, 159.7, 160.2) * (1 - gc(t, 161.5, 162)), b = gc(t, 160.7, 161.1); isikHale(ctx, 150, 1160, 360, 0.5, '#b8c8ff'); isikli(ctx, g => { ark6(g, BIL, 920, 1740, 96, t, 2, { basEgim: -7 }); omrO(g, HAM, 430, 1900, 146, t, { kil: 0, basEgim: -4, elA: ara([-1.06, 2.85], [-1.7, 0.6], s), elTipA: s > 0.3 ? 'acik' : 'yumruk', elB: ara([1.06, 2.85], [1.35, -1.2], b * s), elTipB: b * s > 0.3 ? 'acik' : 'yumruk' }); }, NURI); sesH(ctx, 590, 860, t, 0.8 * sesE(t, [[159.65, 161.3]]), 1); OTZ(ctx, t, k, '#ffe8c0');
  }, { renk: 'altin', gec: SS }),
  // daha üçüncü gün
  plan(162.7, 166.56, (u, t) => kamYol(t, [[162.2, 540, 1040, 1.0], [167.1, 540, 1020, 1.07]]), (ctx, t, u, k) => {
    gokH(ctx, t, k, 1, 0.45); colDY(ctx, t, k, { v: 'gece', hurma: 1 }); ucGunO(ctx, t, [[220, 163.2], [540, 163.9], [860, 164.6]]); isikli(ctx, g => omrO(g, HAM, 540, 1890, 118, t, { kil: 1, basEgim: 3 * Math.sin(t * 1.2) }), IGG); isikTane(ctx, t, 540, 1300, 20, 1000, 420, gc(t, 164.7, 165.3), '#fff0c0'); OTZ(ctx, t, k, '#e8ecff');
  }, { renk: 'gece', gec: SS }),
  // canını feda edebilecek kadar sağlam
  plan(166.56, 173.42, (u, t) => kamYol(t, [[166.1, 540, 1060, 1.07], [173.9, 540, 1090, 1.0]]), (ctx, t, u, k) => {
    colDY(ctx, t, k, { v: 'aksam', hurma: 1 }); nurO(ctx, 540, 1390, t, 0.85); const s = gc(t, 169.5, 170.4); isikli(ctx, g => { const Y = { elA: [-1.25, 2.3], elB: [1.25, 2.3], elTipA: 'yumruk', elTipB: 'yumruk' }; [[SHA_, 150, 1640, 88], [BIL, 930, 1640, 88]].forEach(([K, x, z, R], i) => ark6(g, K, x, z, R, t, i, Y)); omrO(g, HAM, 330, 1850, 146, t, Object.assign({ kil: 1 }, Y)); omrO(g, OMR, 760, 1850, 146, t + 0.6, Object.assign({ kil: 1 }, Y)); }, IGA); kumO(ctx, t, 0.9 * s, 2.2); OTZ(ctx, t, k, '#ffd8a8');
  }, { renk: 'altin', gec: SS }),
  // samimiyet
  plan(173.42, 176.85, (u, t) => kamYol(t, [[172.9, 540, 1020, 1.0], [177.4, 540, 990, 1.09]]), (ctx, t, u, k) => {
    gokH(ctx, t, k, 1, 0.6); colDY(ctx, t, k, { v: 'safak', hurma: 1 }); isinlar(ctx, 540, 800, 1700, 0.9, t, '#fff0c0'); tasO(ctx, 540, 800, 220 * (0.9 + 0.1 * gc(t, 174.8, 175.1)), t, 1); isikli(ctx, g => { ark6(g, HAM, 400, 1850, 104, t, 0, {}); ark6(g, OMR, 690, 1850, 104, t, 1, {}); }, NURI); isikTane(ctx, t, 540, 1300, 30, 1100, 520, gc(t, 174.6, 175.2), '#fff0b8'); OTZ(ctx, t, k, '#fff0d0');
  }, { renk: 'altin', gec: SS }),
  // kapanış
  plan(176.85, 182.95, (u, t) => kamYol(t, [[176.4, 540, 1080, 1.0], [183.0, 540, 1075, 1.04]]), (ctx, t, u, k) => kapanisAile(ctx, t, k, [HA, HB, HC, COC, COB]), { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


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

const BASLIK = { satir: [['60 şeytan yapamaz', 86], ['KÖTÜ ARKADAŞ YAPAR', 104, 1]], y: 186, son: 3.35 };
const KAP = { t0: 39.45, y: 236, satir: [['İyi dost arayan', 92], ['tam yerine geldi', 108, 1]], ren: ['#ff8a92', '#e04a66'], el: 'iyi' };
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
const GNC = KARAKTER.gen, KOT = KARAKTER.kot, IYI = KARAKTER.iyi, DED = KARAKTER.dede, SHA = KARAKTER.shA, SHB_ = KARAKTER.shB, SHC = KARAKTER.shC, NNE = KARAKTER.nine, OGL = KARAKTER.ogl, KIZ = KARAKTER.kiz;
const sinsi = (p, t, bx = 0) => { yuz(p, gz(t, 'yari'), [bx, 0], 0.3, 0.9, 0.8); };

const CEKIMLER = [
  // 1. altmış şeytan halatla çeker, genç yerinden kıpırdamaz
  plan(0, 3.2, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [3.8, 540, 1070, 1.07]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); const c = 10 * Math.sin(t * 9); isikli(ctx, g => { [[250, 1130, 0.62], [120, 1165, 0.66], [960, 1140, 0.62], [830, 1120, 0.6]].forEach(([x, y, s], i) => miniSey(g, x + c * 0.5, y, s, t, i + 3, { yor: 1 })); halatK(g, 432, 1290, 24, 1330, 26 + 5 * Math.sin(t * 20)); halatK(g, 648, 1290, 1056, 1330, 26 + 5 * Math.sin(t * 20 + 1)); kisiG(g, GNC, 540, 1790, 122, t, 0.4, p => { mut(p, t, 0.6, 0, 0); p.elA = [-1.5, 1.45]; p.elB = [1.5, 1.45]; p.elTipA = p.elTipB = 'yumruk'; }); g.strokeStyle = KONTUR; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(430, 1286); g.quadraticCurveTo(540, 1322, 650, 1286); g.stroke(); g.strokeStyle = '#dcb070'; g.lineWidth = 22; g.stroke(); [[330, 1380, 0.72], [200, 1398, 0.8], [62, 1408, 0.86], [270, 1770, 0.8], [110, 1800, 0.88]].forEach(([x, y, s], i) => { for (const d of [-1, 1]) miniSey(g, 540 + d * (540 - x) + d * c, y - 60, s, t, i + (d > 0 ? 2 : 0), { yon: -d, a: -d * 0.24, kol: i < 3 ? 1 : 0, yor: 1 }); }); }, IGA); yakinToz(ctx, t, k, '#ffd8a8', 0.36, 14);
  }, { renk: 'altin' }),
  // 2. bir kötü arkadaş gelir, koluna girip götürür
  plan(3.2, 5.45, (u, t) => kamYol(t, [[2.8, 540, 1080, 1.0], [6.0, 560, 1060, 1.08]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'aksam', kay: 0 }); const q = yumusak(aralik(t, 3.1, 3.9)), d = yumusak(aralik(t, 4.2, 6.0)); isikli(ctx, g => { const x = 370 + 130 * d; yurOn(g, GNC, x, 1840, 122, t, 0.4, d > 0 ? 5 : 0, p => { yuz(p, gz(t), [0.7, 0], 0.8, -0.4 * d, 0.4 - 0.3 * d); p.basEgim = 4; }); yurOn(g, KOT, kar(1180, x + 300, q), 1842, 124, t, 1.4, 5 * Math.max(1 - q, d > 0 ? 1 : 0), p => { sinsi(p, t, -0.7); p.don = -0.3; p.basEgim = -8; p.elA = q > 0.9 ? hedef(p, 1, x + 100, 1210) : [-0.9, 2.4]; p.elTipA = 'acik'; p.elB = [1.35, 1.35 + 0.1 * Math.sin(t * 5)]; p.elTipB = 'acik'; }); }, IGA); kararti(ctx, 0.22 * d, '40,20,70'); yakinToz(ctx, t, k, '#ffd8c8', 0.34, 14);
  }, { renk: 'altin', gec: SS }),
  // 3. şeytanlar ayağını kaydıramaz
  plan(5.45, 8.62, (u, t) => kamYol(t, [[5.0, 540, 1090, 1.0], [9.2, 540, 1080, 1.07]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); isikli(ctx, g => { [[190, 1420, 0.72, 1], [900, 1430, 0.72, -1], [310, 1370, 0.6, 1], [780, 1366, 0.6, -1]].forEach(([x, y, s, d], i) => miniSey(g, x, y, s, t, i, { yon: d, kol: 1, a: -0.1 * d })); [[400, 1790, 1.0, 0.3], [668, 1800, 1.05, -0.4], [540, 1866, 1.1, 0.1], [260, 1860, 0.95, 0.7], [830, 1866, 0.95, -0.8]].forEach(([x, y, s, a], i) => { const v = aralik(t, 5.3 + i * 0.22, 5.8 + i * 0.22), b = Math.sin(Math.PI * v); muzK(g, kar(x < 540 ? 200 : 880, x, v), y - 330 * b - 330 * (1 - v), s * 0.95, a + 5 * (1 - v)); }); yurOn(g, GNC, 540, 1770, 126, t, 0.4, 4.2, p => { mut(p, t, 1.2, 0, 0); }); const f = yumusak(aralik(t, 7.4, 7.9)); miniSey(g, 880, kar(1560, 1700, f), 0.95, t, 1, { yon: -1, a: -2.2 * f, yor: f > 0.3 ? 1 : 0, kol: f < 0.2 ? 1 : 0 }); miniSey(g, 190, 1640, 0.95, t, 2, { yor: 1 }); }, NURI); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 4. kötü arkadaş kaydırır
  plan(8.62, 10.42, (u, t) => kamYol(t, [[8.1, 540, 1080, 1.0], [11.0, 540, 1090, 1.08]]), (ctx, t, u, k) => {
    parkYolu(ctx, t, 0, 9); const f = yumusak(aralik(t, 9.5, 10.0)); kararti(ctx, 0.16 * f, '40,20,70'); isikli(ctx, g => { kisiG(g, KOT, 850, 1800, 122, t, 1.4, p => { sinsi(p, t, -0.7); p.don = -0.3; p.basEgim = -6; p.elA = ara([-1.3, 1.6], [-1.6, 1.2], f); p.elTipA = 'acik'; p.elB = [0.55, 1.9]; }); muzK(g, kar(410, 200, f), kar(1812, 1730, f), 1.15, 0.2 - 3 * f); g.save(); g.translate(400 + 210 * f, 1800); g.rotate(-0.5 * f); g.translate(-400, -1800 + 26 * f); kisiG(g, GNC, 400, 1800, 118, t, 0.4, p => { yuz(p, f > 0.2 ? 'genis' : gz(t), [0.6 - 0.6 * f, 0], 0.9, -0.8 * f, 0.4 - 0.9 * f); if (f > 0.3) p.agiz = { acik: 0.5, gulum: -0.3 }; p.basEgim = 8 * f; const s = 0.18 * Math.sin(t * 22) * f; p.elA = ara([-0.95, 2.5], [-1.7, -0.3 + s], f); p.elB = ara([0.95, 2.5], [1.7, -0.1 - s], f); p.elTipA = p.elTipB = 'acik'; }); g.restore(); }, NURI); if (f > 0) for (let i = 0; i < 6; i++) { const a = -0.4 - i * 0.42, r = 60 + 170 * f; ctx.save(); ctx.globalAlpha = 1 - f * 0.6; ctx.strokeStyle = KONTUR; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(430 + Math.cos(a) * r, 1830 + Math.sin(a) * r * 0.5); ctx.lineTo(430 + Math.cos(a) * (r + 44), 1830 + Math.sin(a) * (r + 44) * 0.5); ctx.stroke(); ctx.restore(); } yakinToz(ctx, t, k, '#f0e0f0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 5. Efendimiz buyuruyor: yalnız nur, sahabe arkadan
  plan(10.42, 14.08, (u, t) => kamYol(t, [[9.9, 540, 1080, 1.0], [14.7, 540, 1040, 1.08]]), (ctx, t, u, k) => {
    medineE(ctx, t, k, { v: 'safak', ses: sesE(t, [[10.4, 16.2]]) }); isikli(ctx, g => { arkaOtur(g, SHA, 250, 1800, 104, t, {}); arkaOtur(g, SHB_, 540, 1850, 108, t + 1, {}); arkaOtur(g, SHC, 830, 1800, 104, t + 2, {}); }, NURI); isikTane(ctx, t, 540, 1500, 22, 700, 420, 0.9, '#fff0b8'); yakinToz(ctx, t, k, '#fff0d0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 6. kişi dostunun dini üzeredir: kalbinin rengi arkadaşından geçer
  plan(14.08, 17.75, (u, t) => kamYol(t, [[13.6, 540, 1080, 1.0], [18.3, 540, 1060, 1.09]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'aksam' }); kiyiE(ctx, k, 1); const q = yumusak(aralik(t, 14.9, 16.3)); isikli(ctx, g => { kisiG(g, GNC, 330, 1810, 124, t, 0.3, p => { yuz(p, q > 0.6 ? gul2(t, 0.4) : gz(t), [0.7, 0], 0.7, 0, kar(0.1, 1, q)); p.don = 0.3; p.basEgim = 5; p.elB = hedef(p, 1, 536, 1470); p.elTipB = 'yumruk'; }); kisiG(g, IYI, 750, 1812, 124, t, 1.4, p => { mut(p, t, 0.9, -0.7, 0); p.don = -0.3; p.basEgim = -5; p.elA = hedef(p, 1, 552, 1470); p.elTipA = 'yumruk'; }); }, IGA); gonulK(ctx, 750, 1240, 50, '#ffc23c', 1, t); gonulK(ctx, 330, 1240, 50, hexKar('#c4b8c8', '#ffc23c', q), 1, t); isikAkis(ctx, t, [710, 1230], [372, 1230], 60, 12, gc(t, 14.6, 15.2)); isikTane(ctx, t, 330, 1300, 16, 640, 260, q, '#ffe6a4'); yakinToz(ctx, t, k, '#ffd8a8', 0.38, 16);
  }, { renk: 'altin', gec: SS }),
  // 7. arkadaşına çok dikkat et: iki arkadaş, iki yol
  plan(17.75, 19.95, (u, t) => kamYol(t, [[17.3, 540, 1040, 1.0], [20.5, 540, 1030, 1.07]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'gun'); const s = Math.sin((t - 17.7) * 2.6) > 0 ? 1 : -1, a = gc(t, 17.8, 18.2), b = gc(t, 18.2, 18.6); isikli(ctx, g => { dusBalon(g, 262, 640, 205, 190, 420, 1010, a, c => { c.beginPath(); c.ellipse(0, 0, 197, 182, 0, 0, 7); c.clip(); c.fillStyle = '#d6f0e0'; c.fillRect(-240, -230, 480, 460); isikHale(c, 0, 0, 220, 0.6, '#fff4c0'); bustG(c, IYI, 0, 10, 82, t, 1, p => mut(p, t, 0.3, 0.3, 0.2)); }); dusBalon(g, 818, 640, 205, 190, 660, 1010, b, c => { c.beginPath(); c.ellipse(0, 0, 197, 182, 0, 0, 7); c.clip(); c.fillStyle = '#5c4a7c'; c.fillRect(-240, -230, 480, 460); bustG(c, KOT, 0, 10, 82, t, 2, p => sinsi(p, t, -0.3)); }); bustG(g, GNC, 540, 1180, 172, t, 0.4, p => { yuz(p, gz(t), [0.75 * -s, -0.5], 0.9, -0.3, -0.05); p.basEgim = -4 * s; p.elB = [0.35, 1.05]; p.elTipB = 'yumruk'; p.elA = [-0.5, 2.0]; }); }, NURI); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 8. dostu nereye giderse kişi oraya gider: omuz omuza camiye
  plan(19.95, 22.05, (u, t) => kamYol(t, [[19.5, 540, 1090, 1.0], [22.6, 560, 1050, 1.1]]), (ctx, t, u, k) => {
    iftarS(ctx, t, k); isikHale(ctx, 800, 1210, 420, 0.6, '#ffe0a0'); isikli(ctx, g => { const z = kar(1800, 1740, aralik(t, 19.5, 22.6)); yuruS(g, GNC, 410, z, 116, t, 0, { elB: [1.05, 2.5] }); yuruS(g, IYI, 670, z, 118, t, 1.6, { elA: [-1.05, 2.5] }); }, IGA); isikTane(ctx, t, 540, 1700, 16, 700, 380, 0.8, '#ffe6a4'); yakinToz(ctx, t, k, '#ffd8a8', 0.38, 16);
  }, { renk: 'altin', gec: SS }),
  // 9. hem hayra hem şerre: iyi arkadaşla açan, kötü arkadaşla solan çiçek
  plan(22.05, 26.2, (u, t) => kamYol(t, [[21.6, 540, 1080, 1.0], [26.8, 540, 1070, 1.06]]), (ctx, t, u, k) => {
    const yari = (d, ciz) => { ctx.save(); ctx.beginPath(); ctx.rect(d < 0 ? -200 : 545, -200, 735, 2400); ctx.clip(); ciz(); ctx.restore(); }, a = yumusak(aralik(t, 22.7, 24.0)), b = yumusak(aralik(t, 23.9, 25.2)); yari(-1, () => { ctx.save(); ctx.translate(-150, 0); bahceH(ctx, t, k, { v: 'gun' }); ctx.restore(); isikHale(ctx, 270, 900, 480, 0.4 * a, '#fff2b8'); isikli(ctx, g => { kisiG(g, GNC, 150, 1760, 100, t, 0.3, p => { mut(p, t, 0.4, 0.6, 0.3); p.basEgim = 5; }); kisiG(g, IYI, 400, 1762, 102, t, 1.4, p => { mut(p, t, 1.2, -0.6, 0.3); p.basEgim = -5; }); kuruCicek(g, 275, 1850, 1.25, t, a); }, NURI); isikTane(ctx, t, 275, 1640, 14, 620, 220, a, '#fff0b8'); }); yari(1, () => { tepeDs(ctx, t, k, { v: 'gece', agac: 0 }); kararti(ctx, 0.12 + 0.12 * b, '40,20,60'); isikli(ctx, g => { kisiG(g, GNC, 690, 1760, 100, t, 0.3, p => { yuz(p, gz(t, 'yari'), [0.4, 0.6], 0.6, -0.9 * b, kar(0, -0.6, b)); p.basEgim = 6; }); kisiG(g, KOT, 940, 1762, 102, t, 1.4, p => { sinsi(p, t, -0.6); p.basEgim = -5; }); kuruCicek(g, 815, 1850, 1.25, t, 1 - b); }, IGG); }); ctx.save(); ctx.fillStyle = '#fff6e4'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.beginPath(); ctx.rect(532, -100, 18, 2200); ctx.fill(); ctx.stroke(); ctx.restore(); yakinToz(ctx, t, k, '#fff0e0', 0.3, 12);
  }, { renk: 'gun', gec: SS }),
  // 10. arkadaşına bak, ötekini değerlendir: aynada arkadaşının yüzü
  plan(26.2, 28.87, (u, t) => kamYol(t, [[25.7, 540, 1080, 1.0], [29.4, 560, 1050, 1.09]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'safak' }); const q = gc(t, 27.0, 27.7); isikli(ctx, g => { aynaK(g, 730, 1760, 1.12, c => { c.save(); c.translate(0, -470); bustG(c, GNC, 0, 20, 96, t, 0.4, p => { yuz(p, gz(t), [-0.5, 0], 0.7, 0, 0.3); }); c.restore(); if (q > 0) { c.save(); c.globalAlpha *= q; c.fillStyle = '#cfe8dc'; c.fillRect(-200, -820, 400, 660); c.translate(0, -470); bustG(c, IYI, 0, 20, 96, t, 0.4, p => mut(p, t, 0.6, -0.5, 0)); c.restore(); } }); kisiG(g, GNC, 260, 1830, 126, t, 0.4, p => { yuz(p, q > 0.5 ? gul2(t, 1.4) : gz(t), [0.8, 0], 0.9, 0, 0.4 + 0.5 * q); p.don = 0.4; p.basEgim = 5; p.elB = [1.2, 1.2 + 0.05 * Math.sin(t * 3)]; p.elTipB = 'acik'; }); }, NURI); isikHale(ctx, 730, 1200, 420, 0.4 * Math.sin(Math.PI * aralik(t, 26.9, 28.2)), '#fff2c0'); guzYel(ctx, t, 12, 0.8, ['#f8c0d0', '#ffe0e6', '#fff6ea']); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 11. "bana arkadaşını söyle, kim olduğunu diyeyim"
  plan(28.87, 30.85, (u, t) => kamYol(t, [[28.4, 540, 1090, 1.0], [31.4, 540, 1070, 1.07]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { bankS(g, 430, 1640, 640); koltG(g, DED, 330, 1690, 122, t, 0.3, p => { mut(p, t, 1.6, 0.6, 0); p.basEgim = 5; p.elB = [0.95, 0.75 + 0.05 * Math.sin(t * 4)]; p.elTipB = 'isaret'; p.elA = [-0.55, 2.2]; }); kisiG(g, GNC, 790, 1800, 120, t, 1.4, p => { yuz(p, gz(t), [-0.8, 0], 0.9, 0, 0.5); p.don = -0.35; p.basEgim = -5; }); }, NURI); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 12. nice vecize, nice atasözü
  plan(30.85, 34.08, (u, t) => kamYol(t, [[30.4, 540, 1080, 1.0], [34.6, 540, 1060, 1.08]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'aksam' }); for (let i = 0; i < 7; i++) { const v = (t * 0.22 + i / 7) % 1; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * v); ctx.translate(540 + (i % 2 ? 1 : -1) * (150 + 290 * v), 1340 - 800 * v); ctx.rotate(0.5 * Math.sin(t * 1.5 + i)); ctx.beginPath(); ctx.rect(-32, -42, 64, 84); boya(ctx, '#fffaf0', KONTUR, 4); ctx.strokeStyle = 'rgba(120,90,110,0.55)'; ctx.lineWidth = 4; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(-21, -24 + j * 15); ctx.lineTo(j === 3 ? 4 : 21, -24 + j * 15); ctx.stroke(); } ctx.restore(); } isikli(ctx, g => { oturG(g, DED, 540, 1660, 122, t, 0.3, p => { mut(p, t, 0.6, 0, 0.5); p.basEgim = 3 * Math.sin(t * 1.2); p.elA = hedef(p, 1, 408, 1420); p.elB = hedef(p, 1, 672, 1420); p.elTipA = p.elTipB = 'yumruk'; }); kitapAcik(g, 540, 1395, 2.0, t); elCiz(g, DED, 122, [408, 1430], -1, 'yumruk', t, 0); elCiz(g, DED, 122, [672, 1430], 1, 'yumruk', t, 0); cocG(g, OGL, 200, 1850, 116, t, 0.6, p => { mut(p, t, 0.2, 0.7, -0.4); p.basEgim = 6; }); cocG(g, KIZ, 880, 1850, 114, t, 1.6, p => { mut(p, t, 1.3, -0.7, -0.4); p.basEgim = -6; }); }, IGA); isikHale(ctx, 540, 1380, 380, 0.5, '#fff0b8'); yakinToz(ctx, t, k, '#ffd8a8', 0.38, 16);
  }, { renk: 'altin', gec: SS }),
  // 13. kır atın yanında duran
  plan(34.08, 36.05, (u, t) => kamYol(t, [[33.6, 560, 1290, 1.34], [36.6, 560, 1280, 1.42]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun', agac: 0 }); isikli(ctx, g => { atYanV(g, 640, 1480, 1.15, t, { renk: '#e8e4e4', koyu: '#bcb4bc', yel: '#8a828e', bas: 0.05 * Math.sin(t * 2) }); atYanV(g, 430, 1660, 1.45, t + 0.6, { renk: '#c08650', koyu: '#96623a', yel: '#5a3626', bas: 0.05 * Math.sin(t * 2 + 0.5) }); }, NURI); kalpUcus(ctx, t, 560, 900, 4, 0.8, 160, 260); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 14. üzüm üzüme baka baka kararır
  plan(36.05, 38.95, (u, t) => kamYol(t, [[35.6, 540, 1010, 1.0], [39.5, 540, 1000, 1.08]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'gun'); isikli(ctx, g => { g.strokeStyle = KONTUR; g.lineWidth = 44; g.lineCap = 'round'; g.beginPath(); g.moveTo(-80, 560); g.bezierCurveTo(260, 480, 760, 640, 1180, 520); g.stroke(); g.strokeStyle = '#8a6238'; g.lineWidth = 32; g.stroke(); for (let i = 0; i < 9; i++) { g.save(); g.translate(30 + i * 128, 545 + 30 * Math.sin(i * 1.7)); g.rotate(i * 1.3 + 0.05 * Math.sin(t * 1.4 + i)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(30, -66, 90, -44); g.quadraticCurveTo(140, -40, 120, 6); g.quadraticCurveTo(136, 50, 80, 46); g.quadraticCurveTo(34, 56, 0, 0); g.closePath(); boya(g, ['#8cc468', '#6fae54', '#a2d07a'][i % 3], KONTUR, 5); g.restore(); } uzumK(g, 320, 850, 1.3, 1, t, 1); uzumK(g, 770, 850, 1.3, yumusak(aralik(t, 36.7, 38.6)), t, -1); }, NURI); isikTane(ctx, t, 770, 1200, 12, 600, 260, gc(t, 37.4, 38.4), '#f0d0ff'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // kapanış
  plan(38.95, 45.0, (u, t) => kamYol(t, [[38.5, 540, 1080, 1.0], [45.0, 540, 1075, 1.04]]), (ctx, t, u, k) => kapanisAile(ctx, t, k, [GNC, IYI, NNE, OGL, KIZ]), { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


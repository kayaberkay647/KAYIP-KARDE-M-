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

const BASLIK = { satir: [['Bir babanın', 84], ['EN ZOR İMTİHANI', 104, 1]], y: 186, son: 3.2 };
const KAP = { t0: 128.9, y: 236, satir: [['Rabbine güvenenler', 84], ['bizimle aynı yolda', 100, 1]], ren: ['#ff8a92', '#e04a66'], el: 'bey' };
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
const IBR = KARAKTER.arkadanY, ISM = KARAKTER.ism, ISM0 = KARAKTER.ism0, HCR = KARAKTER.hacer, HA_ = KARAKTER.hA, BEY = KARAKTER.bey, HNM = KARAKTER.hanim, COC = KARAKTER.coc, KIZ = KARAKTER.kiz;
const gul2 = (t, f = 0) => (t + f) % 3 < 1.5 ? 'mutlu' : 'acik';
// söz sırasında nurun hafif parlaması
const sesE = (t, L) => { let q = 0; for (const [a, b] of L) q = Math.max(q, gc(t, a - 0.1, a + 0.15) * (1 - gc(t, b - 0.1, b + 0.2))); return q * (0.7 + 0.3 * Math.sin(t * 11)); };

const DUA = { elA: [-1.95, -0.7], elB: [1.95, -0.7], elAcik: 12 };
const elY = (x, z, R, h) => [x + h[0] * R, z - 5.86 * R + h[1] * R];
const taslik = (c, L) => L.forEach(([x, y, s], i) => { golge(c, x, y + 18 * s, 34 * s, 0.3); tasK(c, x, y, s, i * 0.8); });
// arkadan duran kişinin taş atışı: alış (a0,a1), savuruş anı v
const atis = (t, a0, a1, v) => { const q = yumusak(aralik(t, a0, a1)), r = yumusak(aralik(t, v, v + 0.22)), s = yumusak(aralik(t, v + 0.5, v + 1.1)); return s > 0 ? ara([1.5, 0.5], [1.12, 2.7], s) : r > 0 ? ara([1.5, -1.0], [1.5, 0.5], r) : ara([1.12, 2.7], [1.5, -1.0], q); };
const CEKIMLER = [
  // 1. Allah'ım, bana bir erkek çocuk verirsen
  plan(0, 5.1, (u, t) => kamYol(t, [[-0.3, 540, 1000, 1.0], [5.7, 540, 970, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gece', y0: 1240 }); isinlar(ctx, 540, -40, 1900, 0.3, t, '#fff0c4'); kat(ctx, k, 1, c => { kuruAgacM(c, 960, 1400, 0.9); kayaM(c, 420, 1740, 760, 360); }); const b = gc(t, 2.1, 2.8); isikli(ctx, g => { nurluY(g, 420, 1752, 98, t, Object.assign({ basEgim: -3 }, DUA)); dusBalon(g, 800, 640, 176, 150, 560, 1000, b, c => besikK(c, 0, 96, 0.88, t)); }, NURI); isikTane(ctx, t, 540, 1300, 18, 800, 900, 1, '#fff0c0'); yakinToz(ctx, t, k, '#dfe6ff', 0.4, 16);
  }, { renk: 'gece' }),
  // 2. doğdu, yedi yıl geçti
  plan(5.1, 8.72, (u, t) => kamYol(t, [[4.6, 540, 1040, 1.0], [9.3, 540, 1020, 1.07]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 1060, yes: 0.5 }); const q = yumusak(aralik(t, 5.9, 7.4)); kat(ctx, k, 1, c => { evlerK(c); }); isikli(ctx, g => { nurluY(g, 380, 1800, 104, t, { basEgim: 3 }); g.save(); g.globalAlpha *= 1 - gc(t, 5.9, 6.3); besikK(g, 730, 1395, 1.15, t); g.restore(); if (t > 5.9) { g.save(); g.globalAlpha *= gc(t, 5.9, 6.4); ismK(g, 720, 1800, 104, t, { eski: 1, c: kar(0.3, 0.66, q) }); g.restore(); } }, NURI); for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.16 + 0.68 * i / 6), s = gc(t, 6.1 + i * 0.18, 6.4 + i * 0.18); parilti(ctx, 540 - 400 * Math.cos(a), 760 + 330 * Math.sin(a), 46 * s * (0.9 + 0.1 * Math.sin(t * 3 + i)), s * (1 - 0.7 * gc(t, 7.6, 8.6)), '#ffe48a'); } yakinToz(ctx, t, k, '#fff0d0', 0.4, 16);
  }, { renk: 'gun', gec: SS }),
  // 3. rüyasında Cenâb-ı Hak melekler vasıtasıyla söylüyor
  plan(8.72, 12.26, (u, t) => kamYol(t, [[8.2, 540, 1040, 1.0], [12.9, 540, 980, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gece', y0: 1240 }); kat(ctx, k, 1, c => { hurmaDY(c, 170, 1420, 330, rastgele(3), 0.12); cadirDY(c, 540, 1600, 1.45); taslik(c, [[230, 1650, 1.1], [880, 1660, 1.3], [820, 1720, 0.8]]); }); const a = gc(t, 10.2, 11.2); isikSutun(ctx, 540, 1420, 1500, 0.55 * a, t); isikHale(ctx, 540, 1460, 300, 0.7 * a, '#fff0c0'); [[300, 560, 0.5], [780, 500, 0.55], [540, 720, 0.62], [380, 900, 0.4], [720, 900, 0.42]].forEach(([x, y, s], i) => { const q = yumusak(aralik(t, 10.5 + i * 0.14, 11.5 + i * 0.14)); melekH(ctx, t + i, x, kar(-120, y, q), s, q, i % 2 ? '#e8f0ff' : '#fff0c8'); }); yakinToz(ctx, t, k, '#dfe6ff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // 4. ey İbrahim, verdiğin sözü yerine getir
  plan(12.26, 14.96, (u, t) => kamYol(t, [[11.8, 540, 1000, 1.0], [15.5, 540, 970, 1.09]]), (ctx, t, u, k) => {
    gokH(ctx, t, k, 0.3 + 0.1 * u, 0.8); isinlar(ctx, 540, 200, 1500, 0.6, t, '#fff4d0'); isikHale(ctx, 540, 330, 520, 0.95, '#fffbe6'); bulutM(ctx, 130, 760, 0.8, 0); bulutM(ctx, 960, 700, 0.85, 0); bulutM(ctx, 220, 1500, 1.2, 0); bulutM(ctx, 880, 1510, 1.2, 0); isikli(ctx, g => nurluY(g, 540, 1720, 104, t, { basEgim: -4, hava: 1, elA: [-1.2, 2.75], elB: [1.2, 2.75] }), NURI); bulutM(ctx, 540, 1760, 1.5, 0); bulutM(ctx, 60, 1800, 1.3, 0); bulutM(ctx, 1020, 1810, 1.3, 0); isikTane(ctx, t, 540, 1500, 24, 900, 1100, 1, '#fff4c8');
  }, { renk: 'altin', gec: SS }),
  // 5. üç gün peş peşe; vahiy olduğunu anlıyor
  plan(14.96, 19.28, (u, t) => kamYol(t, [[14.5, 540, 1040, 1.0], [19.9, 540, 990, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gece', y0: 1240 }); kat(ctx, k, 1, c => { cadirDY(c, 860, 1450, 0.95); kuruAgacM(c, 130, 1400, 0.9); }); const v = gc(t, 17.9, 18.7); isinlar(ctx, 540, -40, 1900, 0.8 * v, t, '#fff2cc'); isikSutun(ctx, 540, 1700, 1800, 0.55 * v, t); isikli(ctx, g => { nurluY(g, 540, 1800, 102, t, { basEgim: -3 }); [15.1, 15.7, 16.3].forEach((a, i) => { const q = yumusak(aralik(t, a, a + 0.4)), x = 240 + i * 300, y = 560 - 70 * (i === 1 ? 1 : 0); if (q <= 0) return; g.save(); g.translate(x, y); g.scale(q, q); isikHale(g, 0, 0, 190, 0.6 + 0.4 * v, '#ffeeb8'); g.beginPath(); g.arc(0, 0, 112, 0, 7); boya(g, gradD(g, -112, 112, [[0, '#1c2a62'], [1, '#5a5a9e']]), KONTUR, 7); g.save(); g.clip(); g.fillStyle = '#d8a878'; g.beginPath(); g.ellipse(0, 120, 170, 60, 0, 0, 7); g.fill(); cadirDY(g, 0, 92, 0.24); g.restore(); g.beginPath(); g.arc(-6, -34, 36, 0.5, 5.2); g.quadraticCurveTo(-24, -34, 26, -17); g.closePath(); boya(g, '#fff0b0', KONTUR, 4); g.beginPath(); g.arc(0, 0, 112, 0, 7); g.strokeStyle = '#f0c860'; g.lineWidth = 9; g.stroke(); g.restore(); }); }, { sol: false, a: 0.3, b: 0.3, isik: '#ffe9b8', golge: '#141a44' }); isikTane(ctx, t, 540, 1500, 26, 900, 1100, v, '#fff4c8'); yakinToz(ctx, t, k, '#dfe6ff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // 6. elinden tutuyor, bayramlıkları giydiriyor
  plan(19.28, 23.46, (u, t) => kamYol(t, [[18.8, 540, 1050, 1.0], [24.0, 540, 1030, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1120, yes: 0.4 }); const q = yumusak(aralik(t, 22.0, 22.85)), e = gc(t, 22.7, 23.0); kat(ctx, k, 1, c => { evlerK(c); c.strokeStyle = KONTUR; c.lineWidth = 7; c.lineCap = 'round'; for (const X of [560, 1010]) { c.beginPath(); c.moveTo(X, 1420); c.lineTo(X, 830); c.stroke(); } c.strokeStyle = '#c8a070'; c.lineWidth = 5; c.beginPath(); c.moveTo(560, 850); c.quadraticCurveTo(790, 900, 1010, 850); c.stroke(); }); isikli(ctx, g => { g.save(); ikiK(g, 440, 1800, 108, t, { eski: e < 0.5, bas: 5, basC: -3 }); g.restore(); if (q < 1) kaftanK(g, kar(790, 641, q), kar(880, 1400, q) - 120 * Math.sin(Math.PI * q), kar(0.9, 1.0, q), t, 0.3 * Math.sin(Math.PI * q)); }, NURI); if (t > 22.6) { const s = Math.sin(Math.PI * aralik(t, 22.6, 23.7)); for (let i = 0; i < 12; i++) { const b = i * 0.5236; parilti(ctx, 641 + (150 + 50 * (i % 2)) * Math.cos(b), 1500 + 240 * Math.sin(b), 30 * s, s); } isikHale(ctx, 641, 1500, 300, 0.8 * s, '#fff4c8'); } yakinToz(ctx, t, k, '#fff0e0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 7. seni gezmeye götüreyim mi? olur baba
  plan(23.46, 26.94, (u, t) => kamYol(t, [[23.0, 540, 1050, 1.0], [27.5, 540, 1010, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 1060, yes: 0.6 }); kat(ctx, k, 1, c => { yolK(c, 1060, 560); kuruAgacM(c, 130, 1330, 1.05, 1); hurmaDY(c, 970, 1290, 300, rastgele(6), -0.1); }); const z = Math.abs(Math.sin((t - 25.98) * 5.2)) * gc(t, 25.95, 26.05) * (1 - gc(t, 26.7, 26.95)); isikli(ctx, g => ikiK(g, 510, 1800, 112, t, { yur: 1 - gc(t, 25.7, 25.95), zip: z, bas: 5, basC: -7, elB: z > 0 ? [1.4, 0.2] : undefined }), NURI); for (let i = 0; i < 3; i++) kusE(ctx, 200 + i * 210 + (t - 23) * 46, 640 - i * 70 + 20 * Math.sin(t * 2 + i), 0.5, t + i, 1); yakinToz(ctx, t, k, '#fff0d0', 0.4, 16);
  }, { renk: 'gun', gec: SS }),
  // 8. Hacer annemiz şüpheleniyor, peşlerine takılıyor
  plan(26.94, 31.1, (u, t) => kamYol(t, [[26.4, 540, 1060, 1.0], [31.7, 540, 1040, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 1000, yes: 0.4 }); const w = yumusak(aralik(t, 30.1, 32.0)), d = aralik(t, 26.4, 31.7); kat(ctx, k, 1, c => { yolK(c, 1000, 640); evH(c, 120, 1330, 330, 300, '#dcb488'); hurmaDY(c, 960, 1240, 280, rastgele(6), -0.1); }); isikli(ctx, g => { ikiK(g, kar(700, 670, d), kar(1330, 1200, d), kar(50, 36, d), t, { yur: 1 }); if (t < 30.1) ark6(g, HCR, 330, 1860, 120, t, 0.4, { bagli: 1, basEgim: 5 * gc(t, 28.8, 29.4) }); else yuruS(g, HCR, kar(330, 440, w), kar(1860, 1800, w), kar(120, 108, w), t, 0, { elA: [-1.0, 2.6], elB: [1.0, 2.6], basEgim: 5 }); }, NURI); endiseR(ctx, 330, 740, 0.72, t, gc(t, 28.8, 29.3) * (1 - gc(t, 30.0, 30.4))); yakinToz(ctx, t, k, '#fff0d0', 0.4, 16);
  }, { renk: 'gun', gec: SS }),
  // 9. şeytan Hacer annemize musallat oluyor
  plan(31.1, 33.04, (u, t) => kamYol(t, [[30.6, 540, 1040, 1.0], [33.6, 540, 1030, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1060 }); kat(ctx, k, 1, c => { yolK(c, 1060, 460); kuruAgacM(c, 110, 1330, 1.0); }); kararti(ctx, 0.2, '40,20,70'); const q = yumusak(aralik(t, 31.1, 32.2)); kat(ctx, k, 1, c => { seytanK(c, kar(960, 790, q), kar(1500, 1050, q), 0.5 + 0.6 * q, t, { a: q, yon: -1, el: 1 }); kayaM(c, 880, 1480, 420, 300); }); isikli(ctx, g => ark6(g, HCR, 340, 1820, 110, t, 0.4, { bagli: 1, basEgim: 3 }), { sol: false, a: 0.3, b: 0.36, isik: '#ffc890', golge: '#241a3c' }); yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 10. kulağına diyor ki
  plan(33.04, 38.54, (u, t) => kamYol(t, [[32.5, 540, 1040, 1.0], [39.1, 540, 1000, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1100 }); kararti(ctx, 0.3, '40,20,70'); const b = gc(t, 34.9, 35.6), kn = gc(t, 37.5, 38.0); isikli(ctx, g => { ark6(g, HCR, 370, 1900, 132, t, 0.4, { bagli: 1, basEgim: -5 }); }, { sol: false, a: 0.3, b: 0.36, isik: '#ffc890', golge: '#241a3c' }); seytanK(ctx, 760 - 14 * Math.sin(t * 1.4), 1010, 1.12, t, { yon: -1, el: 1, egim: 0.08 }); if (b > 0) { ctx.save(); ctx.globalAlpha *= b; dusBalon(ctx, 540, 500, 250, 168, 740, 880, b, c => { c.save(); c.globalAlpha *= 1; ikiK(c, -30, 134, 32, t, { yur: 1 }); c.restore(); if (kn > 0) { c.save(); c.globalAlpha *= kn; bicakK(c, 150, 60, 0.3, 0.5, t); c.restore(); } }); ctx.restore(); } yakinToz(ctx, t, k, '#e0c8ff', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 11. biz olsak ne yaparız
  plan(38.54, 40.92, (u, t) => kamYol(t, [[38.0, 540, 1050, 1.0], [41.5, 540, 1030, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 1080, yes: 1 }); kat(ctx, k, 1, c => { evlerK(c); }); const q = yumusak(aralik(t, 39.5, 40.2)), cx = kar(800, 672, q); isikli(ctx, g => { cocG(g, COC, cx, 1880, 140, t, 1.2, p => { yuz(p, gz(t + 1, q > 0.7 ? 'mutlu' : 'genis'), [-0.8, -0.5], 0.8, -0.3 * (1 - q), kar(0, 0.9, q)); p.basEgim = -7 * q; }); kisiG(g, HNM, 430, 1850, 138, t, 0.6, p => { yuz(p, gz(t, 'genis'), [0.7, 0.4], 0.9, -0.9, kar(-0.6, -0.1, q)); p.basEgim = 6; p.egim = 2.5 * q; p.elA = hedef(p, 1, kar(330, 560, q), kar(1420, 1420, q)); p.elB = hedef(p, 1, kar(700, 738, q), kar(1400, 1392, q)); p.elTipA = p.elTipB = 'acik'; }); }, NURI); endiseR(ctx, 430, 545, 0.62, t, gc(t, 38.7, 39.1) * (1 - gc(t, 39.8, 40.3))); yakinToz(ctx, t, k, '#fff0d0', 0.4, 16);
  }, { renk: 'gun', gec: SS }),
  // 12. yerden bir taş alıp şeytana atıyor
  plan(40.92, 42.88, (u, t) => kamYol(t, [[40.4, 540, 1050, 1.0], [43.5, 540, 1030, 1.06]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1100 }); kat(ctx, k, 1, c => { kuruAgacM(c, 110, 1360, 1.0); taslik(c, [[520, 1800, 1.0], [610, 1770, 0.8], [690, 1820, 1.2], [180, 1840, 1.1]]); }); const h = atis(t, 41.2, 41.85, 41.95), P = elY(340, 1840, 114, h); seytanK(ctx, 800 + (t > 42.35 ? 14 * Math.sin(t * 40) * (1 - aralik(t, 42.35, 42.9)) : 0), 960, 1.0, t, { yon: -1, el: 1, egim: -0.2 * gc(t, 42.35, 42.6) }); isikli(ctx, g => { ark6(g, HCR, 340, 1840, 114, t, 0.4, { elB: h, basEgim: 2, egim: 3 * Math.sin(Math.PI * aralik(t, 41.8, 42.4)) }); if (t > 41.35 && t < 42.02) tasK(g, P[0], P[1] - 26, 1.25, t); }, { sol: false, a: 0.3, b: 0.36, isik: '#ffc890', golge: '#241a3c' }); tasAt(ctx, t, 42.02, 42.35, [P[0], P[1]], [790, 880], 60); yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 13. git ey lanet şeytan; benim kocam peygamberdir
  plan(42.88, 47.42, (u, t) => kamYol(t, [[42.4, 540, 1050, 1.0], [48.0, 540, 1000, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1100, yes: 0.3 }); const l = gc(t, 44.1, 45.0), q = yumusak(aralik(t, 42.9, 44.6)); isinlar(ctx, 540, -40, 1900, 0.2 + 0.6 * l, t, '#fff2cc'); isikSutun(ctx, 540, 1700, 1800, 0.45 * gc(t, 45.5, 46.2), t); kat(ctx, k, 1, c => { kuruAgacM(c, 110, 1360, 1.0, 0.5 * l); taslik(c, [[830, 1800, 1.0], [900, 1760, 0.8], [180, 1840, 1.1]]); }); seytanK(ctx, kar(800, 1010, q), kar(900, 560, q), kar(0.95, 0.25, q), t, { yon: 1, a: 1 - gc(t, 44.2, 44.9), egim: 0.3 * q }); isikli(ctx, g => ark6(g, HCR, 540, 1850, 118, t, 0.4, { basEgim: -3, elA: [-1.24, 2.2], elB: [1.24, 2.2] }), NURI); if (l > 0) { isikli(ctx, g => { g.save(); g.globalAlpha *= l; nurluY(g, 830, 1290, 40, t, { faz: t * 3, har: 0.45 }); ismK(g, 896, 1294, 40, t, { faz: t * 3 + 1, har: 0.45 }); g.restore(); }, NURI); } isikTane(ctx, t, 540, 1500, 20, 900, 1000, l, '#fff4c8'); yakinToz(ctx, t, k, '#fff0e0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 14. şeytan Hz. İsmail'e gidiyor
  plan(47.42, 50.62, (u, t) => kamYol(t, [[46.9, 540, 1040, 1.0], [51.2, 540, 1040, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1000 }); kararti(ctx, 0.2, '40,20,70'); kat(ctx, k, 1, c => { yolK(c, 1000, 700); kuruAgacM(c, 960, 1240, 0.8); }); const q = yumusak(aralik(t, 47.3, 50.4)), X = kar(-140, 420, q), Y = 1000 - 150 * Math.sin(Math.PI * q); for (let i = 7; i > 0; i--) { const p = Math.max(0, q - i * 0.05), x = kar(-140, 420, p), y = 1140 - 150 * Math.sin(Math.PI * p); ctx.save(); ctx.globalAlpha *= 0.42 * (1 - i / 8) * Math.min(1, (q - p) * 12); ctx.beginPath(); ctx.arc(x - 20, y, 64 - 4 * i, 0, 7); boya(ctx, '#6c4f9c', KONTUR, 4); ctx.restore(); } seytanK(ctx, X, Y, 0.92, t, { yon: 1, el: 1, egim: 0.14 }); isikli(ctx, g => ismK(g, 770, 1800, 152, t, { basEgim: -4 * gc(t, 49.4, 50.2) }), { sol: false, a: 0.3, b: 0.34, isik: '#ffd8a0', golge: '#241a3c' }); yakinToz(ctx, t, k, '#e0c8ff', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 15. benim babam peygamberdir
  plan(50.62, 53.5, (u, t) => kamYol(t, [[50.1, 540, 1040, 1.0], [54.1, 540, 1020, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1060 }); const n = gc(t, 51.9, 52.8); kararti(ctx, 0.24 * (1 - n), '40,20,70'); seytanK(ctx, 770 + 30 * n, 900 - 20 * n, 1.24 - 0.16 * n, t, { yon: -1, el: 1 }); isikHale(ctx, 360, 1300, 620 * n, 0.8 * n, '#fff0c0'); isikli(ctx, g => ismK(g, 360, 1850, 178, t, { basEgim: -3 }), { sol: false, a: 0.3, b: 0.34, isik: '#ffd8a0', golge: '#241a3c' }); isikTane(ctx, t, 360, 1500, 18, 600, 800, n, '#fff4c8'); yakinToz(ctx, t, k, '#e0c8ff', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 16. taş şeytanın gözüne geliyor
  plan(53.5, 57.64, (u, t) => kamYol(t, [[53.0, 540, 1040, 1.0], [58.2, 540, 1000, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1100 }); kat(ctx, k, 1, c => { kuruAgacM(c, 100, 1360, 1.0); taslik(c, [[560, 1800, 1.0], [640, 1770, 0.8], [900, 1810, 1.2]]); }); const h = atis(t, 53.9, 54.7, 55.0), B = 160 * 0.66, P = elY(330, 1850, B, h), s = t > 55.78 ? (1 - aralik(t, 55.78, 56.7)) * 18 * Math.sin(t * 38) : 0; seytanK(ctx, 760 + s, 900, 1.2, t, { yon: -1, el: 1, kor: t > 55.8, egim: -0.16 * gc(t, 55.78, 56.1) }); isikli(ctx, g => { ismK(g, 330, 1850, 160, t, { elB: h, basEgim: -2 }); if (t > 54.1 && t < 55.08) tasK(g, P[0], P[1] - 24, 1.1, t); }, { sol: false, a: 0.3, b: 0.34, isik: '#ffd8a0', golge: '#241a3c' }); tasAt(ctx, t, 55.08, 55.78, [P[0], P[1]], [714, 812], 120); yakinToz(ctx, t, k, '#e0c8ff', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 17. bu sefer Hz. İbrahim'e gidiyor
  plan(57.64, 59.7, (u, t) => kamYol(t, [[57.1, 540, 1040, 1.0], [60.3, 540, 1030, 1.07]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1080 }); kararti(ctx, 0.2, '40,20,70'); kat(ctx, k, 1, c => { kayaM(c, 330, 1760, 560, 300); kuruAgacM(c, 80, 1330, 0.8); }); const q = yumusak(aralik(t, 57.4, 59.6)); seytanK(ctx, kar(1220, 760, q), kar(800, 960, q), 0.94, t, { yon: -1, el: 1, kor: 1, egim: -0.14 }); isikli(ctx, g => nurluY(g, 330, 1770, 102, t, { basEgim: 1 }), { sol: false, a: 0.3, b: 0.34, isik: '#ffd8a0', golge: '#241a3c' }); yakinToz(ctx, t, k, '#e0c8ff', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 18. biricik oğlun yıllar sonra geldi
  plan(59.7, 64.86, (u, t) => kamYol(t, [[59.2, 540, 1040, 1.0], [65.4, 540, 1000, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1100 }); kararti(ctx, 0.28, '40,20,70'); const b = gc(t, 60.4, 61.0), r = gc(t, 62.4, 63.0); seytanK(ctx, 780 - 16 * Math.sin(t * 1.4), 1000, 1.1, t, { yon: -1, el: 1, kor: 1, egim: 0.06 }); isikli(ctx, g => nurluY(g, 350, 1880, 122, t, { basEgim: 2 + 3 * Math.sin(t * 1.2) }), { sol: false, a: 0.3, b: 0.34, isik: '#ffd8a0', golge: '#241a3c' }); dusBalon(ctx, 540, 500, 250, 168, 760, 860, b, c => { c.save(); c.globalAlpha *= 1 - r; besikK(c, 0, 110, 0.8, t); c.restore(); c.save(); c.globalAlpha *= r; ismK(c, -60, 140, 50, t, {}); c.font = '900 150px Nunito'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 16; c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.fillStyle = '#8a68c0'; c.strokeText('?', 110, 10); c.fillText('?', 110, 10); c.restore(); }); yakinToz(ctx, t, k, '#e0c8ff', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 19. o da bir taş alıp atıyor
  plan(64.86, 66.74, (u, t) => kamYol(t, [[64.3, 540, 1040, 1.0], [67.3, 540, 1020, 1.07]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1100 }); kat(ctx, k, 1, c => { kuruAgacM(c, 100, 1360, 1.0); taslik(c, [[560, 1800, 1.0], [660, 1770, 0.8], [900, 1810, 1.2]]); }); const h = atis(t, 65.1, 65.8, 65.92), P = elY(340, 1840, 116, h), y = aralik(t, 66.3, 67.2); if (y < 1) seytanK(ctx, 800, 930, 1.06 * (1 - 0.7 * yumusak(y)), t, { yon: -1, el: 1, kor: 1, a: 1 - y }); for (let i = 0; i < 12 && y > 0; i++) { const b = i * 0.5236, d = 60 + 260 * yumusak(y); ctx.save(); ctx.globalAlpha *= 1 - y; ctx.beginPath(); ctx.arc(800 + d * Math.cos(b), 940 + d * 0.9 * Math.sin(b), 46 * (1 - 0.5 * y), 0, 7); boya(ctx, i % 2 ? '#7d5cb0' : '#54397e', KONTUR, 5); ctx.restore(); } isikli(ctx, g => { nurluY(g, 340, 1840, 116, t, { elB: h, basEgim: 1, egim: 3 * Math.sin(Math.PI * aralik(t, 65.8, 66.4)) }); if (t > 65.25 && t < 66.0) tasK(g, P[0], P[1] - 26, 1.3, t); }, { sol: false, a: 0.3, b: 0.34, isik: '#ffd8a0', golge: '#241a3c' }); tasAt(ctx, t, 66.0, 66.3, [P[0], P[1]], [790, 870], 60); yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 20. elleri titriyor, ağlamaya başlıyor
  plan(66.74, 69.82, (u, t) => kamYol(t, [[66.2, 540, 1040, 1.0], [70.4, 540, 1060, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 900 }); kararti(ctx, 0.2, '60,30,60'); const n = 5 * Math.sin(t * 34) * gc(t, 67.8, 68.3), m = 4 * Math.sin(t * 31 + 1) * gc(t, 67.8, 68.3); isikHale(ctx, 540, 1140, 520, 0.7, '#ffe8b8'); isikli(ctx, g => { kolK(g, IBR, -40, 2060, 330 + n, 1390 + m, 250, 400, -1, 'acik', t, 0.5, '#fbf4e4', '#e6cfa0'); kolK(g, IBR, 1120, 2060, 750 - m, 1390 + n, 250, 400, 1, 'acik', t, -0.5, '#fbf4e4', '#e6cfa0'); }, NURI); for (let i = 0; i < 4; i++) { const a = 68.6 + i * 0.42, q = aralik(t, a, a + 0.6); if (q > 0 && q < 1) damK(ctx, 540 + [-150, 170, -90, 130][i], kar(560, 1150, q * q), 1.15, Math.min(1, q * 6) * (1 - gc(q, 0.9, 1))); const w = aralik(t, a + 0.56, a + 1.1); if (w > 0 && w < 1) { ctx.strokeStyle = `rgba(224,244,255,${0.9 * (1 - w)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(540 + [-150, 170, -90, 130][i], 1156, 20 + 60 * w, 7 + 20 * w, 0, 0, 7); ctx.stroke(); } } yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 21. Hz. İsmail ne diyor biliyor musunuz
  plan(69.82, 71.3, (u, t) => kamYol(t, [[69.3, 540, 1050, 1.0], [71.9, 540, 1030, 1.06]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1100 }); isinlar(ctx, 540, -40, 1900, 0.4, t, '#fff2cc'); kat(ctx, k, 1, c => { kuruAgacM(c, 120, 1360, 1.0); kayaM(c, 900, 1500, 320, 260); }); isikli(ctx, g => ikiK(g, 515, 1800, 116, t, { bas: 7, basC: -8 }), NURI); yakinToz(ctx, t, k, '#fff0e0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 22. ey baba, Allah'ın emrini yerine getir
  plan(71.3, 75.16, (u, t) => kamYol(t, [[70.8, 540, 1060, 1.0], [75.8, 540, 1020, 1.1]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1100, yes: 0.3 }); const a = gc(t, 73.4, 74.4); isinlar(ctx, 540, -40, 1900, 0.4 + 0.5 * a, t, '#fff2cc'); isikSutun(ctx, 540, 1760, 1800, 0.25 + 0.4 * a, t); kat(ctx, k, 1, c => kayaM(c, 540, 1800, 620, 300)); isikli(ctx, g => ismK(g, 540, 1812, 176, t, { basEgim: -4, elA: ara([-1.12, 2.7], [-1.9, 0.9], a), elB: ara([1.12, 2.7], [1.9, 0.9], a), elAcik: a > 0.4 ? 20 : 0 }), NURI); isikTane(ctx, t, 540, 1500, 26, 800, 1000, a, '#fff4c8'); yakinToz(ctx, t, k, '#fff0e0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 23. gözyaşları damlayınca
  plan(75.16, 77.76, (u, t) => kamYol(t, [[74.6, 540, 1000, 1.0], [78.4, 540, 1060, 1.1]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1180 }); kararti(ctx, 0.16, '60,30,60'); const q = aralik(t, 75.7, 77.1), w = aralik(t, 77.05, 78.0); isikHale(ctx, 540, 1200, 460, 0.6 + 0.4 * w, '#ffe8b8'); isikli(ctx, g => kolK(g, ISM, 560, 2120, 548, 1470, 220, 380, 1, 'acik', t, 0, '#58b098', '#ffd980'), NURI); if (q > 0 && q < 1) damK(ctx, 540, kar(360, 1312, q * q), 2.6 - 0.9 * q, Math.min(1, q * 8)); if (w > 0) { for (let i = 0; i < 2; i++) { const v = sinirla(w * 1.4 - i * 0.3); if (v > 0 && v < 1) { ctx.strokeStyle = `rgba(230,246,255,${1 - v})`; ctx.lineWidth = 9 * (1 - v) + 2; ctx.beginPath(); ctx.ellipse(540, 1330, 30 + 190 * v, 10 + 60 * v, 0, 0, 7); ctx.stroke(); } } for (let i = 0; i < 8; i++) { const b = -Math.PI * (0.1 + 0.8 * i / 7), d = 170 * w; damK(ctx, 540 + d * Math.cos(b), 1310 + d * Math.sin(b) + 160 * w * w, 0.5, 1 - w); } } yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 24. ne olur elin titremesin
  plan(77.76, 82.9, (u, t) => kamYol(t, [[77.2, 540, 1040, 1.0], [83.5, 540, 1060, 1.1]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 960 }); const q = yumusak(aralik(t, 79.4, 81.2)), n = 5 * Math.sin(t * 34) * (1 - gc(t, 81.0, 81.9)); isinlar(ctx, 540, -40, 1900, 0.3 + 0.4 * q, t, '#fff2cc'); isikHale(ctx, 540, 1180, 560, 0.5 + 0.5 * q, '#ffeec4'); isikli(ctx, g => { kolK(g, IBR, -120, 1900, 380 + n, 1290 + n * 0.6, 260, 430, -1, 'acik', t, 0.75, '#fbf4e4', '#e6cfa0'); kolK(g, ISM, 1240, 1980, kar(980, 716, q), kar(1560, 1310, q), 190, 300, 1, 'acik', t, -0.9, '#58b098', '#ffd980'); }, NURI); if (q > 0.8) kalpUcus(ctx, t, 560, 1050, 6, gc(q, 0.8, 1), 280, 360); isikTane(ctx, t, 540, 1300, 20, 700, 700, q, '#fff4c8'); yakinToz(ctx, t, k, '#fff0e0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 25. madem göz göze gelemeyeceğiz, gözlerimi bağla
  plan(82.9, 86.94, (u, t) => kamYol(t, [[82.4, 540, 1050, 1.0], [87.5, 540, 1020, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1100 }); isikHale(ctx, 540, 1040, 620, 0.6, '#ffdca0'); kat(ctx, k, 1, c => { kuruAgacM(c, 110, 1370, 1.0); }); const q = gc(t, 85.0, 85.8), h = ara([1.12, 2.7], [1.9, 0.1], q); isikli(ctx, g => { nurluY(g, 350, 1810, 112, t, { basEgim: 5 }); ismK(g, 640, 1826, 128, t, { basEgim: -4, elB: h }); if (q > 0) { const P = elY(640, 1826, 128 * 0.66, h); g.save(); g.globalAlpha *= q; bezK(g, P[0] + 6, P[1] - 4, P[0] + 190, P[1] - 70, 54, t, 0.8); g.restore(); } }, { sol: false, a: 0.3, b: 0.34, isik: '#ffd8a0', golge: '#241a3c' }); yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 26. gözlerin gözlerime değmesin
  plan(86.94, 89.16, (u, t) => kamYol(t, [[86.4, 540, 1040, 1.0], [89.8, 540, 1060, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1080 }); isikHale(ctx, 540, 1050, 640, 0.8, '#ffe2ac'); isikli(ctx, g => { bezK(g, 250, 1120, 830, 1120, 190, t, 0.8); kolK(g, ISM, 40, 2060, 250, 1330, 200, 300, -1, 'yumruk', t, 0.2, '#58b098', '#ffd980'); kolK(g, ISM, 1040, 2060, 830, 1330, 200, 300, 1, 'yumruk', t, -0.2, '#58b098', '#ffd980'); }, NURI); for (let i = 0; i < 2; i++) { const q = aralik(t, 87.6 + i * 0.6, 88.4 + i * 0.6); if (q > 0 && q < 1) damK(ctx, 430 + 230 * i, kar(520, 1090, q * q), 1.2, Math.min(1, q * 6) * (1 - gc(q, 0.92, 1))); } yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 27. beni kurban et Allah için
  plan(89.16, 91.22, (u, t) => kamYol(t, [[88.6, 540, 1040, 1.0], [91.8, 540, 1000, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gece', y0: 1180 }); isinlar(ctx, 540, -40, 1900, 0.75, t, '#fff2cc'); isikSutun(ctx, 540, 1700, 1800, 0.55, t); kat(ctx, k, 1, c => kayaM(c, 540, 1780, 700, 320)); isikli(ctx, g => { ismK(g, 540, 1792, 150, t, Object.assign({ basEgim: -4 }, DUA)); }, { sol: false, a: 0.34, b: 0.3, isik: '#ffe9b8', golge: '#141a44' }); isikTane(ctx, t, 540, 1500, 26, 800, 1100, 1, '#fff4c8'); yakinToz(ctx, t, k, '#dfe6ff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // 28. gözlerini bağlayacak
  plan(91.22, 94.7, (u, t) => kamYol(t, [[90.7, 540, 1040, 1.0], [95.3, 540, 1020, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1120 }); isikHale(ctx, 540, 1000, 600, 0.6, '#ffe2ac'); const q = yumusak(aralik(t, 92.4, 94.2)); isikli(ctx, g => { ismK(g, 540, 1930, 200, t, { bag: q, basEgim: 0, egim: 0 }); const n = 3 * Math.sin(t * 30), e = gc(t, 94.1, 94.6); kolK(g, IBR, -60, 2040, kar(300, 430, q) - 130 * e + n, kar(1230, 1180, q) + 90 * e, 190, 280, -1, 'acik', t, 0.8, '#fbf4e4', '#e6cfa0'); kolK(g, IBR, 1140, 2040, kar(780, 650, q) + 130 * e - n, kar(1230, 1180, q) + 90 * e, 190, 280, 1, 'acik', t, -0.8, '#fbf4e4', '#e6cfa0'); }, NURI); yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 29. elleri titriyor
  plan(94.7, 97.0, (u, t) => kamYol(t, [[94.2, 540, 1040, 1.0], [97.6, 540, 1000, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1220 }); kararti(ctx, 0.26, '40,24,60'); isinlar(ctx, 540, 700, 1300, 0.4, t, '#ffe2b0'); const n = 6 * Math.sin(t * 36) * gc(t, 95.6, 96.0); isikli(ctx, g => { bicakK(g, 548 + n, 1170, 1.35, 0.05 + n * 0.004, t); kolK(g, IBR, 380, 2120, 536 + n, 1390, 250, 420, 1, 'yumruk', t, 0, '#fbf4e4', '#e6cfa0'); }, NURI); yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 30. Bismillâhi Allâhu ekber
  plan(97.0, 98.94, (u, t) => kamYol(t, [[96.5, 540, 1040, 1.0], [99.5, 540, 1000, 1.07]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gece', y0: 1180 }); isinlar(ctx, 540, -40, 1900, 0.6, t, '#fff2cc'); kat(ctx, k, 1, c => kayaM(c, 540, 1760, 760, 340)); isikli(ctx, g => nurluY(g, 540, 1772, 106, t, { basEgim: -4 }), { sol: false, a: 0.34, b: 0.3, isik: '#ffe9b8', golge: '#141a44' }); [[190, 560], [360, 420], [720, 420], [890, 560], [540, 330]].forEach(([x, y], i) => melekH(ctx, t + i, x, y, 0.34, 0.8 * gc(t, 97.2 + i * 0.1, 97.8 + i * 0.1), i % 2 ? '#e8f0ff' : '#fff0c8')); yakinToz(ctx, t, k, '#dfe6ff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // 31. bıçak sanki bir mermerin üzerinden kayıyor
  plan(98.94, 102.16, (u, t) => kamYol(t, [[98.4, 540, 1040, 1.0], [102.8, 540, 1060, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1120 }); isikHale(ctx, 540, 1130, 640, 0.7, '#fff0c8'); kat(ctx, k, 1, c => mermerK(c, 540, 1660, 760, 420)); const x = 480 + 150 * Math.sin((t - 99.4) * 3.1) * gc(t, 99.3, 99.7), y = 1196; isikli(ctx, g => { bicakK(g, x + 268, y + 26, 1.02, -1.5, t); elBicK(g, x + 334, y + 30, 1330, 1760, 330, 200, t); }, NURI); const hz = Math.abs(Math.cos((t - 99.4) * 3.1)) * gc(t, 99.6, 99.9); for (let i = 0; i < 9; i++) { const v = (t * 1.9 + i * 0.37) % 1, b = -Math.PI * (0.1 + 0.8 * ((i * 0.618) % 1)); parilti(ctx, x - 60 + 130 * v * Math.cos(b), 1190 + 170 * v * Math.sin(b), 26 * (1 - v), hz * (1 - v), '#ffe9a0'); } for (let i = 0; i < 3; i++) { const v = (t * 0.7 + i / 3) % 1; ctx.strokeStyle = `rgba(255,244,206,${0.7 * (1 - v)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(540, 1200, 120 + 330 * v, 16 + 44 * v, 0, 0, 7); ctx.stroke(); } yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 32. acaba şeytan bana musallat mı oldu
  plan(102.16, 106.24, (u, t) => kamYol(t, [[101.6, 540, 1040, 1.0], [106.8, 540, 1010, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1100 }); kararti(ctx, 0.18, '40,24,60'); const f = gc(t, 103.2, 103.8) * (1 - gc(t, 104.6, 105.4)); seytanK(ctx, 900, 930, 0.5, t, { a: 0.5 * f, yon: -1, kor: 1 }); kat(ctx, k, 1, c => { kuruAgacM(c, 120, 1370, 1.0); yarikK(c, 850, 1500, 0.8, 0); }); isikli(ctx, g => nurluY(g, 460, 1830, 116, t, { basEgim: 6 * Math.sin(t * 1.5) }), { sol: false, a: 0.3, b: 0.34, isik: '#ffd8a0', golge: '#241a3c' }); endiseR(ctx, 460, 640, 0.8, t, gc(t, 103.0, 103.6)); yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 33. taş ikiye bölünecek
  plan(106.24, 108.2, (u, t) => kamYol(t, [[105.7, 540, 1050, 1.0], [108.8, 540, 1050, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1100 }); const q = yumusak(aralik(t, 107.35, 107.8)), d = yumusak(aralik(t, 107.05, 107.35)), n = t > 107.35 ? 10 * Math.sin(t * 60) * (1 - aralik(t, 107.35, 107.8)) : 0; ctx.save(); ctx.translate(n, 0); kat(ctx, k, 1, c => yarikK(c, 540, 1660, 1.3, q)); isikli(ctx, g => { const X = kar(760, 566, d), Y = kar(700, 1010, d); g.save(); g.globalAlpha *= 1 - gc(t, 107.9, 108.4); bicakK(g, X + 60, Y - 260, 0.95, Math.PI + 0.24, t); elBicK(g, X + 76, Y - 325, 1260, Y - 760, 330, 200, t); g.restore(); }, NURI); if (t > 107.35) patK(ctx, 540, 1170, aralik(t, 107.35, 108.0), 1.5); ctx.restore(); yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 34. bir daha; yine yok
  plan(108.2, 110.5, (u, t) => kamYol(t, [[107.7, 540, 1040, 1.0], [111.1, 540, 1040, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gece', y0: 1140 }); isinlar(ctx, 540, 1200, 1500, 0.5, t, '#fff2cc'); const x = 480 + 150 * Math.sin((t - 108.9) * 3.4) * gc(t, 108.6, 109.0); kat(ctx, k, 1, c => mermerK(c, 540, 1660, 760, 420)); const a = 0.7 + 0.3 * Math.sin(t * 4); ctx.save(); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.ellipse(540, 1250, 430, 120, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = `rgba(255,240,190,${0.5 * a})`; ctx.fill(); ctx.strokeStyle = 'rgba(255,250,226,0.95)'; ctx.lineWidth = 9; ctx.stroke(); ctx.restore(); isikHale(ctx, 540, 1200, 520, 0.7 * a, '#fff4c8'); const q = (x - 540) / 430; isikli(ctx, g => { bicakK(g, x + 250, 1146 + 30 * q * q, 0.98, -1.5, t); elBicK(g, x + 314, 1150 + 30 * q * q, 1330, 1690, 330, 200, t); }, { sol: false, a: 0.34, b: 0.3, isik: '#ffe9b8', golge: '#141a44' }); isikTane(ctx, t, 540, 1250, 26, 800, 600, 1, '#fff4c8'); yakinToz(ctx, t, k, '#dfe6ff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // 35. Cebrail aleyhisselam yetmiş bin melekle geliyor
  plan(110.5, 115.88, (u, t) => kamYol(t, [[110.0, 540, 1080, 1.06], [116.4, 540, 980, 1.0]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gece', y0: 1300 }); const q = aralik(t, 111.7, 114.6), a = gc(t, 112.0, 113.2); isinlar(ctx, 540, -80, 2000, 0.9 * a, t, '#fff4d4'); isikHale(ctx, 540, 0, 900 * a, 0.95 * a, '#fffbe6'); melekSuru(ctx, t, q, 40); melekH(ctx, t, 540, kar(-260, 470, yumusak(aralik(t, 112.2, 113.6))), 1.05, a, '#fff0c8'); isikSutun(ctx, 540, 1700, 1800, 0.45 * a, t); isikli(ctx, g => { nurluY(g, 390, 1810, 88, t, { basEgim: -4 * a }); ismK(g, 680, 1820, 100, t, { bag: 1, basEgim: -4 * a }); }, { sol: false, a: 0.34, b: 0.3, isik: '#ffe9b8', golge: '#141a44' }); const w = yumusak(aralik(t, 114.3, 116.2)); if (w > 0) { const Y = kar(-200, 1010, w); isikHale(ctx, 540, Y, 300, 0.9, '#fff6d8'); koyunM(ctx, 520, Y + 110, 1.05, t, { boynuz: 1, mutlu: 1, hava: 1 }); } yakinToz(ctx, t, k, '#fff4d8', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // 36. müjdeler olsun
  plan(115.88, 117.98, (u, t) => kamYol(t, [[115.4, 540, 1040, 1.0], [118.6, 540, 1000, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1180, yes: 0.6 }); isinlar(ctx, 540, -40, 1900, 0.9, t, '#fff4d0'); isikHale(ctx, 540, 260, 700, 0.95, '#fffbe6'); melekH(ctx, t, 540, 430, 1.0, 1, '#fff0c8'); melekH(ctx, t + 1, 200, 640, 0.42, 0.9, '#e8f0ff'); melekH(ctx, t + 2, 880, 640, 0.42, 0.9, '#ffe6d8'); isikli(ctx, g => { nurluY(g, 320, 1800, 104, t, Object.assign({ basEgim: -4 }, DUA)); ismK(g, 780, 1816, 118, t, Object.assign({ basEgim: -5 }, DUA)); }, NURI); for (let i = 0; i < 22; i++) { const h = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, v = (t * 0.22 + h) % 1; ctx.save(); ctx.globalAlpha *= Math.sin(Math.PI * v); cicekR(ctx, 1080 * ((i * 0.618) % 1) + 30 * Math.sin(t + i), 200 + 1500 * v, 13, ['#ffd0dc', '#ffe08a', '#ffffff', '#c8b0f0'][i % 4]); ctx.restore(); } yakinToz(ctx, t, k, '#fff0e0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 37. bu koçu gönderdi
  plan(117.98, 122.36, (u, t) => kamYol(t, [[117.5, 540, 1040, 1.0], [122.9, 540, 1030, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1080, yes: 1 }); isinlar(ctx, 540, -40, 1900, 0.7, t, '#fff4d0'); isikSutun(ctx, 540, 1240, 1500, 0.45, t); kat(ctx, k, 1, c => { kuruAgacM(c, 110, 1330, 1.0, 1); kuruAgacM(c, 980, 1310, 0.85, 1); isikHale(c, 540, 1080, 420, 0.9, '#fff4c8'); koyunM(c, 520, 1270, 1.7, t, { boynuz: 1, mutlu: t % 4 < 1.4 }); }); isikli(ctx, g => { nurluY(g, 190, 1890, 104, t, { basEgim: 3 }); ismK(g, 890, 1890, 124, t, { basEgim: -3, elA: ara([-1.12, 2.7], [-1.5, 0.4], gc(t, 121.0, 121.5)) }); }, NURI); isikTane(ctx, t, 540, 1300, 22, 700, 700, 1, '#fff4c8'); yakinToz(ctx, t, k, '#fff0e0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 38. güçlü bir imtihandan geçecekler
  plan(122.36, 128.4, (u, t) => kamYol(t, [[121.8, 540, 1060, 1.0], [129.0, 540, 1000, 1.1]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1060, yes: 1 }); isinlar(ctx, 800, 900, 1500, 0.6, t, '#fff0c8'); kat(ctx, k, 1, c => { yolK(c, 1060, 600); koyunM(c, 655, 1215, 0.5, t, { boynuz: 1, mutlu: 1 }); kuruAgacM(c, 90, 1300, 1.0, 1); kuruAgacM(c, 1000, 1290, 0.85, 1); }); isikli(ctx, g => { const f = t * 3, R = 98, B = R * 0.66, z = 1800; nurluY(g, 215, z - 5 * Math.abs(Math.sin(f)), R, t, { faz: f, har: 0.45, elB: [1.6, 2.5], basEgim: 2 }); ark6(g, HCR, 862, z - 5 * Math.abs(Math.sin(f + 1)), 96, 0, 0, { faz: f + 1, har: 0.45, elA: [-1.6, 2.5], elB: [1.0, 2.7], basEgim: -2 }); const cz = z + 14, y = q => (q - (cz - 5.86 * B)) / B; ismK(g, 540, cz, R, t, { faz: f + 0.6, har: 0.45, elA: [(215 + 1.6 * R - 540) / B + 0.1, y(z - 3.36 * R)], elB: [(862 - 1.6 * 96 - 540) / B - 0.1, y(z - 3.36 * 96)] }); }, NURI); for (let i = 0; i < 4; i++) kusE(ctx, 160 + i * 190 + (t - 122) * 34, 560 - 60 * (i % 2) + 18 * Math.sin(t * 2 + i), 0.5, t + i, 1); isikTane(ctx, t, 540, 1500, 20, 900, 900, 1, '#fff4c8'); yakinToz(ctx, t, k, '#fff0e0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // kapanış
  plan(128.4, 134.4, (u, t) => kamYol(t, [[127.9, 540, 1080, 1.0], [134.5, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1080, yes: 1 }); isinlar(ctx, 540, 400, 1400, 0.4, t, '#fff0c8'); kat(ctx, k, 1, c => { kuruAgacM(c, 50, 1340, 1.1, 1); }); isikli(ctx, g => { const n = (p, f, b = 0) => { yuz(p, (t + f) % 3 < 1.6 ? 'mutlu' : 'acik', [0.1, 0], 0.7, 0, 1); p.basEgim = b + 2 * Math.sin(t + f); }; kisiG(g, BEY, 205, 1790, 112, t, 0.4, p => n(p, 2, 4)); kisiG(g, HNM, 455, 1795, 108, t, 1.4, p => n(p, 1, -3)); kisiG(g, HA_, 690, 1805, 104, t, 2.0, p => n(p, 0.3, -4)); cocG(g, COC, 325, 1892, 114, t, 0.8, p => { n(p, 0.6, 3); p.elA = [-1.25, 0.3 + 0.15 * Math.sin(t * 5)]; p.elTipA = 'acik'; }); cocG(g, KIZ, 575, 1892, 112, t, 1.8, p => { n(p, 2.2, -3); p.elB = [1.25, 0.3 + 0.15 * Math.sin(t * 5 + 1)]; p.elTipB = 'acik'; }); }, NURI); koyunM(ctx, 850, 1840, 0.8, t, { mutlu: 1, yon: -1 }); kalpUcus(ctx, t, 380, 1150, 7, 0.8, 330, 380); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


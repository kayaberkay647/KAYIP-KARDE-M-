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

const BASLIK = { satir: [['Hasta olduğunda', 88], ['ÜÇ MELEK GELİR', 118, 1]], y: 186, son: 3.35 };
const KAP = { t0: 63.0, y: 236, satir: [['Sabreden gönüller', 84], ['burada şifa bulur', 104, 1]], ren: ['#ff8a92', '#e04a66'], el: 'kul' };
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
const KUL = KARAKTER.kul, EST = KARAKTER.es, OGL = KARAKTER.ogl, NNE = KARAKTER.nine, KIZ = KARAKTER.kiz;
const gul2 = (t, f = 0) => (t + f) % 3 < 1.5 ? 'mutlu' : 'acik';
// koltukta oturan hasta: battaniyeli, alnında ıslak bez
const HGR = '#8a96c0', IGR = { sol: false, a: 0.28, b: 0.26, isik: '#fff0c8', golge: '#3a3468' };
const hastaG = (g, K, x, z, s, t, fn, o = {}) => { const R = 112 * s; koltukH(g, x, z, s); const p = koltG(g, K, x, z - 6 * s, R, t, o.f || 0.4, q => { yuz(q, gz(t, 'yari'), [0, 0.4], 0.6, -0.8, -0.45); q.yanakS = 1; q.basEgim = 6 + 1.5 * Math.sin(t * 0.9); if (o.bez !== 0) basKat(q, bezH); fn && fn(q); }); ortuH(g, x, z - 236 * s, 372 * s, 210 * s, t); koltukOnH(g, x, z, s); return p; };

const CEKIMLER = [
  // 1. bir kul hasta olunca üç melek yaklaşır
  plan(0, 3.36, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [4.0, 540, 1060, 1.08]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => hastaG(g, KUL, 540, 1800, 1.12, t), IGR); [[200, 0], [540, 1], [880, 2]].forEach(([x, i]) => { const a = yumusak(aralik(t, 1.5 + i * 0.3, 2.5 + i * 0.3)); melekH(ctx, t, kar(x, kar(x, 540, 0.12), a), kar(200, [760, 560, 760][i], a), 0.86, a, MR[i]); }); yakinToz(ctx, t, k, '#fff0d0', 0.4, 18);
  }, { renk: 'altin' }),
  // 2. birinci melek ağzının tadını alır
  plan(3.36, 6.64, (u, t) => kamYol(t, [[2.9, 540, 980, 1.0], [7.2, 540, 970, 1.09]]), (ctx, t, u, k) => {
    bahceBul(ctx, 'aksam'); const e = yumusak(aralik(t, 5.2, 6.4)); isikli(ctx, g => bustG(g, KUL, 400, 1130, 205, t, 0.4, p => { yuz(p, gz(t, 'yari'), [0.5, kar(0.2, -0.4, e)], 0.6, -0.8, -0.4); p.agiz = { acik: 0.35 * gc(t, 5.0, 5.3) * (1 - gc(t, 5.7, 6.0)), gulum: -0.4 }; p.yanakS = 1; p.basEgim = 5; basKat(p, bezH); }), IGR); const mx = kar(1000, 830, yumusak(aralik(t, 3.4, 4.5))); melekH(ctx, t, mx, 560, 1.05, gc(t, 3.4, 4.2), MR[0]); kureH(ctx, kar(420, mx - 30, e), kar(1080, 610, e) - 90 * Math.sin(Math.PI * e), kar(0.25, 1.05, gc(t, 5.2, 5.8)), t, 0, gc(t, 5.15, 5.4)); isikAkis(ctx, t, [430, 1060], [mx, 600], 80, 9, gc(t, 5.1, 5.6) * 0.8); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 3. hastayken hiçbir şeyin tadı yok
  plan(6.64, 11.14, (u, t) => kamYol(t, [[6.2, 540, 1080, 1.0], [11.7, 540, 1070, 1.08]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'aksam' }); const e = yumusak(aralik(t, 7.3, 8.1)) * (1 - gc(t, 8.7, 9.3)), ex = kar(726, 646, e), ey = kar(1330, 1094, e), gri = gc(t, 7.9, 8.9); isikli(ctx, g => { kisiG(g, KUL, 540, 1860, 130, t, 0.3, p => { yuz(p, t > 8.2 && t < 8.7 ? 'kapali' : gz(t, 'yari'), [0.2, 0.5], 0.6, -0.8, kar(-0.2, -0.7, gri)); p.agiz = { acik: 0.55 * gc(t, 7.8, 8.0) * (1 - gc(t, 8.2, 8.35)), gulum: kar(-0.2, -0.7, gri) }; p.yanakS = 1; p.basEgim = 4 + 5 * Math.sin((t - 8.9) * 6) * gc(t, 8.9, 9.1) * (1 - gc(t, 10.0, 10.4)); p.elA = [-0.6, 2.1]; p.elB = hedef(p, 1, ex, ey); p.elTipB = 'yumruk'; basKat(p, bezH); }); }, IGR); sofraH(ctx, t, 540, 1850, 1020, gri); isikli(ctx, g => { kasikS(g, ex, ey, -0.92, 0.8, t > 8.05 ? 0 : 1); elCiz(g, KUL, 130, [ex, ey], 1, 'yumruk', t, 0); }, IGR); kararti(ctx, 0.12 * gri, '50,44,80'); yakinToz(ctx, t, k, '#e8e0f0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 4. ikinci melek takatini alır
  plan(11.14, 13.95, (u, t) => kamYol(t, [[10.7, 540, 1080, 1.02], [14.5, 540, 1060, 1.1]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'aksam' }); const e = yumusak(aralik(t, 12.6, 13.7)), q = gc(t, 12.7, 13.6); isikli(ctx, g => hastaG(g, KUL, 540, 1800, 1.12, t, p => { p.basEgim = kar(3, 13, q); yuz(p, gz(t, 'yari'), [0.3, 0.2], 0.6, -0.8, -0.5); }), IGR); const mx = kar(1060, 830, yumusak(aralik(t, 11.1, 12.1))); melekH(ctx, t, mx, 620, 1.05, gc(t, 11.1, 11.9), MR[1]); isikAkis(ctx, t, [560, 1330], [mx, 660], 90, 9, 0.8 * gc(t, 12.5, 12.9)); kureH(ctx, kar(545, mx - 24, e), kar(1330, 680, e), kar(0.3, 1.1, gc(t, 12.55, 13.1)), t, 1, gc(t, 12.5, 12.75)); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 5. kolunu kaldıracak hâlin olmaz
  plan(13.95, 18.58, (u, t) => kamYol(t, [[13.5, 540, 1100, 1.0], [19.1, 540, 1100, 1.08]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'aksam' }); const e = yumusak(aralik(t, 14.2, 14.9)) * (1 - gc(t, 15.05, 15.3)), tit = e * 7 * Math.sin(t * 40), d = gc(t, 15.9, 17.4); isikli(ctx, g => { cocG(g, OGL, 880, 1840, 120, t, 0.6, p => { yuz(p, gz(t, 'genis'), [-0.8, 0.1], 0.8, -0.6, -0.3); p.basEgim = -5; const q = gc(t, 15.6, 16.2); p.elA = ara([-0.3, 1.5], [-1.3, 1.15 + 0.05 * Math.sin(t * 3)], q); p.elB = [0.3, 1.7]; p.elTipA = q > 0.4 ? 'acik' : 'yumruk'; }); hastaG(g, KUL, 440, 1800, 1.08, t, p => { yuz(p, d > 0.5 ? 'kapali' : gz(t, 'yari'), [0.6, -0.2 + 0.6 * d], 0.6, -0.9, -0.6); p.basEgim = 5 + 8 * d; p.elB = e > 0.02 ? hedef(p, 1, 640 + tit, kar(1480, 1210, e)) : [0.62, 2.3]; p.elTipB = 'acik'; }); }, IGR); for (let i = 0; i < 3; i++) { const v = (t * 0.4 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.7 * Math.sin(Math.PI * v) * gc(t, 15.6, 16.2); ctx.beginPath(); ctx.arc(600 + 100 * v, 930 - 130 * v, 16 + 20 * v, 0, 7); boya(ctx, '#f0e8f4', KONTUR, 4); ctx.restore(); } yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 6. üçüncü melek günahlarını alır
  plan(18.58, 21.72, (u, t) => kamYol(t, [[18.1, 540, 1080, 1.0], [22.3, 540, 1050, 1.09]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'gece' }); isikli(ctx, g => hastaG(g, KUL, 440, 1800, 1.1, t, p => { yuz(p, 'kapali', [0, 0], 0.4, -0.4, kar(-0.3, 0.3, gc(t, 20.8, 21.6))); p.basEgim = 9; }), { sol: false, a: 0.42, b: 0.34, isik: '#dfe8ff', golge: '#1c1a4a' }); const mx = kar(1060, 800, yumusak(aralik(t, 18.6, 19.5))); melekH(ctx, t, mx, 600, 1.15, gc(t, 18.6, 19.4), MR[2]); isikAkis(ctx, t, [450, 1300], [mx, 640], 100, 10, 0.7 * gc(t, 19.8, 20.2)); for (let i = 0; i < 8; i++) { const v = aralik(t, 19.7 + i * 0.13, 20.8 + i * 0.13); if (v <= 0 || v >= 1) continue; const q = yumusak(v); ctx.save(); ctx.globalAlpha = Math.min(1, v * 6, (1 - v) * 6); lekeH(ctx, kar(440 + 60 * Math.sin(i * 2), mx, q) + 40 * Math.sin(t * 3 + i) * (1 - q), kar(1310, 640, q) - 80 * Math.sin(Math.PI * q), 26 + 6 * (i % 3), i + 2, i % 2 ? '#5c4a6e' : '#4a3a5c'); ctx.restore(); } kureH(ctx, mx - 10, 680, kar(0.2, 1.15, gc(t, 20.3, 21.4)), t, 2, gc(t, 20.2, 20.6)); yakinToz(ctx, t, k, '#dfe6ff', 0.36, 14);
  }, { renk: 'gece', gec: SS }),
  // 7. şifaya kavuşur
  plan(21.72, 25.12, (u, t) => kamYol(t, [[21.3, 540, 1090, 1.0], [25.7, 540, 1080, 1.07]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'safak', ren: CCK_ }); isinlar(ctx, 760, 700, 1300, 0.4, t, '#fff0c8'); const e = yumusak(aralik(t, 22.8, 23.6)); isikli(ctx, g => { koltukH(g, 210, 1700, 0.8); ortuH(g, 210, 1560, 330, 110, 0); koltukOnH(g, 210, 1700, 0.8); kisiG(g, EST, 880, 1790, 112, t, 1.4, p => { yuz(p, gul2(t, 1), [-0.6, 0], 0.7, 0, 1); p.basEgim = -5; p.elA = [-0.45, 1.7]; p.elB = [0.45, 1.7]; }); cocG(g, OGL, 700, 1880, 118, t, 0.6, p => { yuz(p, gul2(t, 0.4), [-0.5, -0.5], 0.8, 0, 1); p.zy = 0; p.elA = [-1.25, 0.3 + 0.2 * Math.sin(t * 7)]; p.elB = [1.25, 0.3 + 0.2 * Math.sin(t * 7 + 1)]; p.elTipA = p.elTipB = 'acik'; }); kisiG(g, KUL, 450, 1840, 126, t, 0.3, p => { yuz(p, t > 23.4 ? gul2(t, 0) : 'kapali', [0, -0.3], 0.7, 0, 1); p.basEgim = -3 * e; p.elA = ara([-0.95, 2.6], [-1.55, 0.1], e); p.elB = ara([0.95, 2.6], [1.55, 0.1], e); p.elTipA = p.elTipB = 'acik'; }); }, NURI); isikTane(ctx, t, 450, 1700, 20, 800, 420, e, '#fff0b8'); guzYel(ctx, t, 20, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 8. birinci melek tadını geri verir
  plan(25.12, 28.96, (u, t) => kamYol(t, [[24.7, 540, 1080, 1.0], [29.5, 540, 1060, 1.08]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'safak' }); const e = yumusak(aralik(t, 26.3, 27.4)), y = gc(t, 27.3, 27.7), ks = yumusak(aralik(t, 27.6, 28.2)), ex = kar(726, 646, ks), ey = kar(1330, 1094, ks); isikli(ctx, g => kisiG(g, KUL, 540, 1860, 130, t, 0.3, p => { yuz(p, y > 0.5 ? (t > 28.2 ? 'mutlu' : 'genis') : 'acik', [0.5 * (1 - e), -0.4 * (1 - e)], 0.8, 0, kar(0.3, 1, y)); p.agiz = { acik: Math.max(0.5 * gc(t, 26.9, 27.2) * (1 - gc(t, 27.35, 27.55)), 0.6 * gc(t, 28.0, 28.15) * (1 - gc(t, 28.3, 28.45))), gulum: kar(0.3, 1, y) }; p.basEgim = 3 * Math.sin(t * 5) * y; p.elA = [-0.6, 2.1]; p.elB = hedef(p, 1, ex, ey); p.elTipB = 'yumruk'; }), NURI); sofraH(ctx, t, 540, 1850, 1020, 1 - y); isikli(ctx, g => { kasikS(g, ex, ey, -0.92, 0.8, t > 28.3 ? 0 : 1); elCiz(g, KUL, 130, [ex, ey], 1, 'yumruk', t, 0); }, NURI); melekH(ctx, t, 850, 520, 1.0, gc(t, 25.0, 25.6) * (1 - gc(t, 28.2, 28.8)), MR[0]); kureH(ctx, kar(820, 560, e), kar(570, 1040, e) - 60 * Math.sin(Math.PI * e), kar(1.05, 0.25, gc(e, 0.55, 1)), t, 0, gc(t, 25.0, 25.5) * (1 - gc(t, 27.25, 27.45))); isikTane(ctx, t, 540, 1200, 18, 700, 380, y, '#ffe08a'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 9. ikinci melek gücünü geri verir
  plan(28.96, 32.44, (u, t) => kamYol(t, [[28.5, 540, 1080, 1.0], [33.0, 540, 1040, 1.07]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'gun' }); const e = yumusak(aralik(t, 30.0, 30.9)), y = yumusak(aralik(t, 30.9, 31.6)), cy = kar(1890, 1180, y) - 120 * Math.sin(Math.PI * y) - 8 * Math.sin(t * 6) * y, cx = kar(850, 540, y), bc = gc(y, 0.9, 1); isikli(ctx, g => { cocG(g, OGL, cx, cy, 118, t, 0.6, p => { yuz(p, y > 0.3 ? gul2(t, 0.2) : 'acik', [0, 0], 0.8, 0, 1); p.elA = [kar(-0.95, -1.7, y), kar(2.6, 0.5 + 0.25 * Math.sin(t * 6), y)]; p.elB = [kar(0.95, 1.7, y), kar(2.6, 0.5 + 0.25 * Math.sin(t * 6 + 1), y)]; p.elTipA = p.elTipB = 'acik'; }); }, NURI); isikli(ctx, g => { kisiG(g, KUL, 540, 1900, 124, t, 0.3, p => { yuz(p, gul2(t, 1), [0, -0.5 * y], 0.7, 0, 1); if (y > 0) { const q = gc(y, 0.3, 1); p.elA = hedef(p, 1, kar(410, 464, q), kar(1560, 1236, q)); p.elB = hedef(p, 1, kar(670, 616, q), kar(1560, 1236, q)); p.elTipA = p.elTipB = 'yumruk'; } }); if (bc > 0) { g.save(); g.globalAlpha *= bc; g.lineJoin = 'round'; for (const d of [-1, 1]) { const w = 5 * Math.sin(t * 6 + d); g.beginPath(); g.moveTo(540 + d * 104, 1120); g.quadraticCurveTo(540 + d * 60, 1110, 540 + d * 52, 1150); g.lineTo(540 + d * 50 + w, 1262); g.lineTo(540 + d * 98 + w, 1262); g.closePath(); boya(g, '#5a6488', KONTUR, 6); g.beginPath(); g.ellipse(540 + d * 78 + w, 1276, 36, 21, 0, 0, 7); boya(g, '#e0704c', KONTUR, 6); elCiz(g, KUL, 124, [540 + d * 76 + w, 1236], d, 'yumruk', t, 0); } g.restore(); } }, NURI); melekH(ctx, t, 250, 560, 0.95, gc(t, 28.9, 29.5) * (1 - gc(t, 31.6, 32.2)), MR[1]); kureH(ctx, kar(280, 540, e), kar(610, 1420, e), kar(1.05, 0.3, gc(e, 0.5, 1)), t, 1, gc(t, 28.9, 29.4) * (1 - gc(t, 30.8, 31.0))); isikHale(ctx, 540, 1420, 500, 0.7 * gc(t, 30.8, 31.1) * (1 - gc(t, 31.6, 32.3)), '#ffc880'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 10. üçüncü melek tereddüt eder
  plan(32.44, 36.74, (u, t) => kamYol(t, [[32.0, 540, 1050, 1.0], [37.3, 540, 1030, 1.08]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { kisiG(g, KUL, 400, 1800, 92, t, 0.3, p => { yuz(p, gul2(t, 1), [0.6, 0.2], 0.7, 0, 1); p.basEgim = 5; p.elB = [1.15, 2.2]; }); cocG(g, OGL, 560, 1815, 100, t, 0.6, p => { yuz(p, gul2(t, 0.2), [-0.4, -0.5], 0.8, 0, 1); p.elA = [-1.0, 1.1]; p.elB = [1.2, 0.4 + 0.2 * Math.sin(t * 6)]; p.elTipB = 'acik'; }); kisiG(g, EST, 730, 1798, 88, t, 1.4, p => { yuz(p, gul2(t, 2), [-0.6, 0.2], 0.7, 0, 1); p.basEgim = -5; p.elA = [-0.45, 1.75]; p.elB = [0.45, 1.75]; }); }, NURI); const q = Math.sin(aralik(t, 33.6, 35.4) * Math.PI), y = 610 + 190 * q, x = 560 + 90 * Math.sin((t - 33) * 1.5); melekH(ctx, t, x, y - 60, 1.15, gc(t, 32.4, 33.2), MR[2]); kureH(ctx, x + 6 * Math.sin(t * 9) * gc(t, 34.6, 35.2), y + 60, 1.25, t, 2, gc(t, 32.5, 33.1)); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 11. Cenâb-ı Hakk'a arz eder: göğe yükseliş
  plan(36.74, 39.3, (u, t) => kamYol(t, [[36.3, 540, 960, 1.0], [39.9, 540, 960, 1.05]]), (ctx, t, u, k) => {
    const h = yumusak(aralik(t, 36.3, 39.6)); gokH(ctx, t, k, h, 0.2 * h); [[160, 300, 1.0, 1.3], [920, 640, 1.1, 1.0], [240, 1120, 1.2, 1.5], [860, 1420, 1.3, 1.2]].forEach(([x, y, s, q]) => bulutH(ctx, x + 14 * Math.sin(t * 0.6 + x), y + 900 * h * q - 300, s, 0.94)); const Y = kar(1420, 760, h); melekH(ctx, t, 540, Y, 1.3, 1, MR[2]); kureH(ctx, 540, Y + 130, 1.35, t, 2, 1); isikAkis(ctx, t, [540, Y + 700], [540, Y + 200], 70, 12, 0.7); yakinToz(ctx, t, k, '#e8ecff', 0.4, 18);
  }, { renk: 'gece', gec: SS }),
  // 12. "günahlarını bir kere ondan aldıktan sonra geri yüklemek şanıma yakışmaz"
  plan(39.3, 45.42, (u, t) => kamYol(t, [[38.9, 540, 980, 1.0], [46.0, 540, 960, 1.07]]), (ctx, t, u, k) => {
    const b = gc(t, 42.6, 45.2); gokH(ctx, t, k, 1, 0.25 + 0.45 * b); bulutH(ctx, 90, 1230, 1.2); bulutH(ctx, 1000, 1250, 1.2); bulutH(ctx, 100, 420, 0.8, 0.8); bulutH(ctx, 990, 520, 0.9, 0.8); const Y = 760 + 12 * Math.sin(t * 1.2); isikSutun(ctx, 540, 1500, 1700, 0.35 + 0.35 * b, t); melekH(ctx, t, 540, Y - 150, 1.0, 0.8, MR[2]); kureH(ctx, 540, Y, 1.7, t, 2, 1); isikHale(ctx, 540, Y, 420, 0.75 * b, '#fff4d0'); tepecikH(ctx, t); isikli(ctx, g => { kisiG(g, KUL, 540, 1650, 74, t, 0.3, p => { yuz(p, gz(t), [0, -0.8], 0.7, -0.3, 0.2); p.basEgim = -3; avucAc(p, 0.04 * Math.sin(t * 1.4)); }); }, { sol: false, a: 0.3, b: 0.4, isik: '#fff0c8', golge: '#2a2860' }); yakinToz(ctx, t, k, '#fff2dc', 0.4, 18);
  }, { renk: 'gece', gec: SS }),
  // 13. affediyorum: lekeler çiçeğe ve ışığa döner
  plan(45.42, 47.08, (u, t) => kamYol(t, [[45.0, 540, 980, 1.02], [47.7, 540, 960, 1.1]]), (ctx, t, u, k) => {
    const q = aralik(t, 46.0, 47.6), e = 1 - Math.pow(1 - q, 3); gokH(ctx, t, k, 1, 0.7 + 0.3 * q); bulutH(ctx, 90, 1230, 1.2); bulutH(ctx, 1000, 1250, 1.2); isikSutun(ctx, 540, 1500, 1700, 0.75, t); kureH(ctx, 540, 760, 1.7 + 0.5 * gc(t, 45.8, 46.1), t, 2, 1 - gc(t, 45.95, 46.15)); if (q > 0) { isikHale(ctx, 540, 760, 900 * e + 200, 0.95 * (1 - 0.6 * q), '#fffbe8'); for (let i = 0; i < 34; i++) { const a = i * 0.7 + 0.5 * Math.sin(i * 5.1), d = (150 + 520 * Math.abs(Math.sin(i * 12.9898 + 0.7))) * e, X = 540 + Math.cos(a) * d, Y = 760 + Math.sin(a) * d * 0.9 + 160 * q * q; ctx.save(); ctx.translate(X, Y); ctx.rotate(a + t * 2); ctx.scale(1, 0.75 + 0.25 * Math.sin(t * 5 + i)); const s = 13 + 10 * ((i * 0.37) % 1); for (let j = 0; j < 5; j++) { const b = j * 1.2566; ctx.beginPath(); ctx.arc(Math.cos(b) * s, Math.sin(b) * s, s * 0.8, 0, 7); ctx.fillStyle = ['#ffd0dc', '#fff6ec', '#ffe39a', '#f8a8bc'][i % 4]; ctx.fill(); } ctx.beginPath(); ctx.arc(0, 0, s * 0.6, 0, 7); ctx.fillStyle = '#ffc24a'; ctx.fill(); ctx.restore(); } } tepecikH(ctx, t); isikli(ctx, g => kisiG(g, KUL, 540, 1650, 74, t, 0.3, p => { yuz(p, q > 0.2 ? 'mutlu' : 'genis', [0, -0.8], 0.8, 0, 1); p.basEgim = -4; avucAc(p, 0.06 * Math.sin(t * 2)); }), NURI); yakinToz(ctx, t, k, '#fff2dc', 0.5, 20);
  }, { renk: 'altin', gec: SS }),
  // 14. sabreden hasta: hastalık kefaret olur
  plan(47.08, 53.12, (u, t) => kamYol(t, [[46.7, 540, 1080, 1.0], [53.7, 540, 1060, 1.09]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'safak' }); isikli(ctx, g => { cocG(g, KIZ, 880, 1850, 122, t, 1.2, p => { yuz(p, gul2(t, 1), [-0.8, 0], 0.8, 0, 0.9); p.basEgim = -6; p.elA = [-1.3, 1.2 + 0.05 * Math.sin(t * 2.6)]; p.elTipA = 'acik'; p.elB = [0.6, 1.9]; }); hastaG(g, NNE, 440, 1800, 1.08, t, p => { const s = gc(t, 49.4, 50.4); yuz(p, t > 50.6 ? gul2(t, 0) : gz(t, 'yari'), [0.4, 0.1], 0.6, -0.2 * (1 - s), kar(0.1, 1, s)); p.yanakS = 1; p.basEgim = 4 - 3 * s; }, { bez: 0 }); }, NURI); for (let i = 0; i < 14; i++) { const v = aralik(t, 50.4 + i * 0.16, 52.2 + i * 0.16); if (v <= 0 || v >= 1) continue; const X = 440 + (i % 2 ? 1 : -1) * (205 + 30 * (i % 4) + 60 * v) + 22 * Math.sin(t * 2 + i), Y = 1330 - 800 * v, d = gc(v, 0.3, 0.6); ctx.save(); ctx.globalAlpha = Math.min(1, v * 7, (1 - v) * 5); if (d < 1) { ctx.save(); ctx.globalAlpha *= 1 - d; lekeH(ctx, X, Y, 24 + 5 * (i % 3), i + 2); ctx.restore(); } if (d > 0) { ctx.save(); ctx.globalAlpha *= d; isikHale(ctx, X, Y, 80, 0.8, '#fff0b8'); ctx.translate(X, Y); ctx.rotate(t + i); for (let j = 0; j < 5; j++) { const b = j * 1.2566; ctx.beginPath(); ctx.arc(Math.cos(b) * 17, Math.sin(b) * 17, 14, 0, 7); boya(ctx, ['#ffd0dc', '#fff6ec', '#f8a8bc'][i % 3], KONTUR, 3); } ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fillStyle = '#ffc24a'; ctx.fill(); ctx.restore(); } ctx.restore(); } yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 15. silkelenen ağaç gibi günahlar dökülür
  plan(53.12, 57.36, (u, t) => kamYol(t, [[52.7, 540, 1090, 1.0], [57.9, 540, 1080, 1.07]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'gun' }); const g0 = gc(t, 53.9, 54.2) * (1 - gc(t, 55.9, 56.4)), sal = 0.026 * Math.sin(t * 13) * g0; meyveH(ctx, t, 610, 1760, 1.02, sal, 54.9, 0.13); isikli(ctx, g => { kisiG(g, KUL, 300, 1830, 112, t, 0.3, p => { yuz(p, gul2(t, 1), [0.7, -0.6], 0.7, 0, 0.9); p.basEgim = 4; p.egim = 2 * Math.sin(t * 13) * g0; p.elA = [-0.75, 2.0]; p.elB = hedef(p, 1, 548, 1400); p.elTipB = 'acik'; }); cocG(g, OGL, 890, 1870, 120, t, 0.6, p => { yuz(p, gul2(t, 0.2), [-0.4, -0.8], 0.8, 0, 1); p.elA = [-1.3, 0.3 + 0.2 * Math.sin(t * 7)]; p.elB = [1.3, 0.3 + 0.2 * Math.sin(t * 7 + 1)]; p.elTipA = p.elTipB = 'acik'; }); }, NURI); for (let i = 0; i < 9; i++) { const v = aralik(t, 55.9 + i * 0.1, 57.1 + i * 0.1); if (v <= 0 || v >= 1) continue; const X = 300 + (i % 2 ? 1 : -1) * (150 + 26 * ((i * 5) % 4)) * (0.9 + 0.2 * v), Y = 1130 + 90 * ((i * 7) % 4) + 420 * v * v; ctx.save(); ctx.globalAlpha = Math.min(1, v * 7, (1 - v) * 4); lekeH(ctx, X, Y, 21 + 4 * (i % 3), i + 3); ctx.restore(); } yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 16. hastalık sabun gibidir
  plan(57.36, 62.6, (u, t) => kamYol(t, [[56.9, 540, 1040, 1.0], [63.2, 560, 1010, 1.09]]), (ctx, t, u, k) => {
    bahceH(ctx, t, k, { v: 'safak' }); const s = aralik(t, 58.6, 61.6), g0 = gc(t, 58.3, 58.7), a = t * 6.2, sx = kar(610, 655 + 34 * Math.sin(a * 0.37), g0) + 40 * Math.cos(a) * g0, sy = kar(1140, 960 + 34 * Math.sin(a * 0.29 + 1), g0) + 28 * Math.sin(a) * g0, br = gc(t, 61.6, 62.2); kalpTemiz(ctx, 740, 890, 208, t, s); isikli(ctx, g => kisiG(g, KUL, 280, 1900, 146, t, 0.3, p => { yuz(p, gul2(t, 1), [0.8, -0.2], 0.7, 0, 1); p.basEgim = 5; p.elA = [-0.6, 2.1]; p.elB = hedef(p, 1, sx, sy + 20); p.elTipB = 'yumruk'; }), NURI); for (let i = 0; i < 18; i++) { const r0 = (i * 0.618) % 1, q = gc(t, 58.7 + i * 0.12, 59.1 + i * 0.12) * (1 - gc(t, 61.3 + 0.03 * i, 61.8 + 0.03 * i)); if (q > 0) kopukH(ctx, 740 + Math.sin(i * 12.9898) * 190 + 6 * Math.sin(t * 3 + i), 870 + Math.sin(i * 78.233 + 1) * 170, (18 + 26 * ((i * 0.77) % 1)) * q); } isikli(ctx, g => { sabunH(g, sx + 34, sy - 20, 0.92, 0.2 * Math.sin(a)); elCiz(g, KUL, 146, [sx, sy + 20], 1, 'yumruk', t, 0); cocG(g, OGL, 870, 1890, 116, t, 0.6, p => { yuz(p, gul2(t, 0.2), [-0.3, -0.8], 0.8, 0, 1); p.elA = [-1.2, 0.5 + 0.15 * Math.sin(t * 5)]; p.elB = [1.2, 0.4 + 0.15 * Math.sin(t * 5 + 1)]; p.elTipA = p.elTipB = 'acik'; }); }, NURI); for (let i = 0; i < 9; i++) { const v = (t * 0.22 + i * 0.111) % 1; kopukH(ctx, 760 + 260 * Math.sin(i * 2.3) + 30 * Math.sin(t + i), 1250 - 1000 * v, 16 + 20 * ((i * 0.6) % 1), Math.min(1, v * 5, (1 - v) * 4) * g0); } isikTane(ctx, t, 740, 1000, 20, 640, 500, br, '#fff0b8'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // kapanış
  plan(62.6, 68.55, (u, t) => kamYol(t, [[62.1, 540, 1080, 1.0], [68.6, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', ren: CCK_ }); isinlar(ctx, 540, 700, 1400, 0.4, t, '#fff0c8'); isikli(ctx, g => { const n = (p, f, b = 0) => { yuz(p, (t + f) % 3 < 1.6 ? 'mutlu' : 'acik', [0.1, 0], 0.7, 0, 1); p.basEgim = b + 2 * Math.sin(t + f); }; kisiG(g, KUL, 200, 1780, 112, t, 0.4, p => n(p, 2, 4)); kisiG(g, EST, 450, 1785, 108, t, 1.4, p => n(p, 1, -3)); kisiG(g, NNE, 655, 1800, 98, t, 2.0, p => n(p, 0.3, -4)); cocG(g, OGL, 320, 1892, 114, t, 0.8, p => { n(p, 0.6, 3); p.elA = [-1.25, 0.3 + 0.15 * Math.sin(t * 5)]; p.elTipA = 'acik'; }); cocG(g, KIZ, 560, 1892, 112, t, 1.8, p => { n(p, 2.2, -3); p.elB = [1.25, 0.3 + 0.15 * Math.sin(t * 5 + 1)]; p.elTipB = 'acik'; }); }, NURI); kalpUcus(ctx, t, 380, 1150, 7, 0.8, 330, 380); guzYel(ctx, t, 14, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


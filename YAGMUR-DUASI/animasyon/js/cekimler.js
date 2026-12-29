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

const BASLIK = { satir: [['Yağmuru durduran', 84], ['GİZLİ GÜNAH', 112, 1]], y: 186, son: 3.0 };
const KAP = { t0: 86.1, y: 236, satir: [['Kusur örten gönüller', 84], ['burada yan yana', 108, 1]], ren: ['#ff8a92', '#e04a66'], el: 'bey' };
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
const KUL = KARAKTER.gun, HA_ = KARAKTER.hA, HC_ = KARAKTER.hC, HD_ = KARAKTER.hD, BEY = KARAKTER.bey, HNM = KARAKTER.hanim, COC = KARAKTER.coc, KIZ = KARAKTER.kiz;
const gul2 = (t, f = 0) => (t + f) % 3 < 1.5 ? 'mutlu' : 'acik';
// söz sırasında nurun hafif parlaması
const sesE = (t, L) => { let q = 0; for (const [a, b] of L) q = Math.max(q, gc(t, a - 0.1, a + 0.15) * (1 - gc(t, b - 0.1, b + 0.2))); return q * (0.7 + 0.3 * Math.sin(t * 11)); };

const CEKIMLER = [
  // 1. ey Musa
  plan(0, 4.46, (u, t) => kamYol(t, [[-0.3, 540, 1000, 1.0], [5.0, 540, 980, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 1180 }); const a = gc(t, 0.2, 1.8); isinlar(ctx, 540, -40, 1900, 0.35 + 0.4 * a, t, '#fff0c4'); kat(ctx, k, 1, c => { kuruAgacM(c, 150, 1420, 1.0); kuruAgacM(c, 960, 1360, 0.8); kayaM(c, 540, 1700, 760, 420); }); isikli(ctx, g => musaM(g, 540, 1712, 104, t, { basEgim: -3 }), NURI); isikTane(ctx, t, 540, 1200, 20, 800, 800, a, '#fff0c0'); yakinToz(ctx, t, k, '#fff0d0', 0.45, 20);
  }, { renk: 'altin' }),
  // 2. kırk yıldır isyan eden birisi var
  plan(4.46, 6.6, (u, t) => kamYol(t, [[4.0, 540, 1000, 1.0], [7.2, 560, 1040, 1.12]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 980 }); kat(ctx, k, 1, c => { kavimM(c, t, { y0: 1040, y1: 1340, n: 6, s0: 0.3, s1: 0.62, tohum: 8 }); }); kararti(ctx, 0.3, '40,26,60'); isikli(ctx, g => ark6(g, KUL, 540, 1880, 104, t, 0.3, { bagli: 1, basEgim: 5 }), { sol: false, a: 0.3, b: 0.42, isik: '#ffc890', golge: '#241a3c' }); for (let i = 0; i < 9; i++) { const b = i * 0.698 + t * 0.3, q = gc(t, 4.7 + i * 0.07, 5.2 + i * 0.07); if (q > 0) { ctx.save(); ctx.globalAlpha *= 0.92 * q; lekeH(ctx, 540 + 260 * Math.cos(b), 1130 + 170 * Math.sin(b), (24 + 7 * (i % 3)) * q, i + 2, i % 2 ? '#5c4a6e' : '#4a3a5c'); ctx.restore(); } } yakinToz(ctx, t, k, '#ffd8b0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 3. o çıkmadıkça yağmur yok: kuraklık
  plan(6.6, 9.8, (u, t) => kamYol(t, [[6.1, 540, 1060, 1.0], [10.4, 540, 1040, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 1060 }); isikHale(ctx, 830, 330, 420, 0.8, '#ffe28a'); isinlar(ctx, 830, 330, 1300, 0.4, t, '#ffe9a8'); kat(ctx, k, 1, c => { cadirDY(c, 900, 1210, 0.5); kuruAgacM(c, 190, 1330, 1.15); kuyuM(c, 720, 1390, 1.0); koyunM(c, 330, 1420, 0.86, t, { uz: 1 }); koyunM(c, 170, 1660, 1.05, t + 1, { uz: 1 }); }); isikli(ctx, g => { kisiG(g, HC_, 830, 1850, 104, t, 1.2, p => { yuz(p, gz(t, 'yari'), [-0.6, 0.6], 0.6, -0.8, -0.5); p.basEgim = -7; p.elA = [-0.42, 1.9]; p.elB = [0.42, 1.9]; }); testiM(g, 830, 1440, 0.95, 0.4 + 0.1 * Math.sin(t * 1.4)); }, NURI); yakinToz(ctx, t, k, '#ffe8c0', 0.5, 26);
  }, { renk: 'gun', gec: SS }),
  // 4. kavmini topla ve tebliğ et
  plan(9.8, 12.84, (u, t) => kamYol(t, [[9.3, 540, 1000, 1.0], [13.4, 540, 960, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1000 }); isinlar(ctx, 540, -40, 1900, 0.55, t, '#fff0c4'); isikSutun(ctx, 540, 1500, 1700, 0.3 * gc(t, 9.9, 10.8), t); kat(ctx, k, 1, c => { cadirDY(c, 170, 1210, 0.6); cadirDY(c, 900, 1190, 0.52); cadirDY(c, 730, 1140, 0.36); cadirDY(c, 330, 1130, 0.34); kayaM(c, 540, 1720, 820, 400); }); isikli(ctx, g => musaM(g, 540, 1732, 100, t, { basEgim: 1.5 }), NURI); isikTane(ctx, t, 540, 1300, 18, 700, 900, 1, '#fff0c0'); yakinToz(ctx, t, k, '#fff0d0', 0.45, 20);
  }, { renk: 'altin', gec: SS }),
  // 5. yetmiş bin kişi sesimi nasıl duysun
  plan(12.84, 17.5, (u, t) => kamYol(t, [[12.4, 540, 1120, 1.12], [18.1, 540, 960, 1.0]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 760 }); kat(ctx, k, 1, c => { kavimM(c, t, { y0: 810, y1: 1470, n: 13, s0: 0.13, s1: 0.66 }); if (t > 15.4) halkaY(c, 540, 1440, t, 15.4, 5, 0.32 * (1 - gc(t, 17.0, 17.6))); kayaM(c, 540, 1760, 660, 360); }); isikli(ctx, g => musaM(g, 540, 1772, 92, t, { basEgim: 2.5 * Math.sin(t * 0.9) }), NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 6. ben hepsine senin sesini duyuracağım
  plan(17.5, 21.44, (u, t) => kamYol(t, [[17.0, 540, 1000, 1.0], [22.0, 540, 960, 1.07]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 760 }); const a = gc(t, 17.6, 18.8); isinlar(ctx, 540, -40, 1900, 0.4 + 0.4 * a, t, '#fff2c8'); isikHale(ctx, 540, 60, 900, 0.7 * a, '#fff4d4'); kat(ctx, k, 1, c => { kavimM(c, t, { y0: 810, y1: 1470, n: 13, s0: 0.13, s1: 0.66, isik: aralik(t, 19.4, 21.3) * 1.3 - 0.1 }); kayaM(c, 540, 1760, 660, 360); }); isikSutun(ctx, 540, 1420, 1500, 0.4 * a, t); isikli(ctx, g => musaM(g, 540, 1772, 92, t, { basEgim: -2 }), NURI); isikTane(ctx, t, 540, 1400, 30, 1050, 800, gc(t, 19.2, 20.0), '#fff0b8'); yakinToz(ctx, t, k, '#fff0d0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 7. kavmini topladı
  plan(21.44, 23.86, (u, t) => kamYol(t, [[20.9, 540, 1090, 1.0], [24.4, 540, 1070, 1.06]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 980 }); kat(ctx, k, 1, c => kavimM(c, t, { y0: 1030, y1: 1290, n: 7, s0: 0.2, s1: 0.5, tohum: 9 })); const e = yumusak(aralik(t, 20.9, 23.0)); isikli(ctx, g => { [[HD_, 150, 1720, 100, -260, 0.2], [HC_, 390, 1700, 98, -160, 1.1], [HA_, 690, 1705, 100, 170, 2.0], [HNM, 930, 1720, 98, 260, 0.7]].forEach(([K, x, z, R, d, f]) => yurOn(g, K, x + d * (1 - e), z, R, t, f, e < 1 ? 7 : 0.6, p => { yuz(p, gz(t + f), [x < 540 ? 0.4 : -0.4, -0.3], 0.7, -0.1, 0.1); })); [[COC, 270, 1880, 108, -220, 0.4], [KIZ, 820, 1880, 108, 220, 1.6]].forEach(([K, x, z, R, d, f]) => yurOn(g, K, x + d * (1 - e), z, R, t, f, e < 1 ? 8 : 0.6, p => { yuz(p, gz(t + f), [x < 540 ? 0.4 : -0.4, -0.4], 0.7, 0, 0.3); })); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 8. ey Allah'a isyan eden, çık aramızdan
  plan(23.86, 26.98, (u, t) => kamYol(t, [[23.4, 540, 980, 1.0], [27.5, 540, 1000, 1.09]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 760 }); const q = yumusak(aralik(t, 23.9, 24.6)); kat(ctx, k, 1, c => { kavimM(c, t, { y0: 810, y1: 1470, n: 13, s0: 0.13, s1: 0.66 }); halkaY(c, 540, 1400, t, 24.1, 7, 0.55, '255,250,226'); kayaM(c, 540, 1760, 660, 360); }); isikli(ctx, g => musaM(g, 540, 1772, 92, t, { basEgim: -2, kal: q }), NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 9. herkes yanındakine bakmaya başladı
  plan(26.98, 28.74, (u, t) => kamYol(t, [[26.5, 540, 1100, 1.0], [29.3, 540, 1090, 1.05]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 980 }); kat(ctx, k, 1, c => kavimM(c, t, { y0: 1030, y1: 1290, n: 7, s0: 0.2, s1: 0.5, tohum: 9 })); isikli(ctx, g => { const bk = (t0, a, b) => kar(a, b, yumusak(aralik(t, t0, t0 + 0.3))); [[HD_, 150, 1720, 100, bk(27.3, 0, 1), 0.2], [HC_, 390, 1700, 98, bk(27.5, 0, -1), 1.1], [HA_, 690, 1705, 100, bk(27.4, 0, 1), 2.0], [HNM, 930, 1720, 98, bk(27.7, 0, -1), 0.7]].forEach(([K, x, z, R, b, f]) => kisiG(g, K, x, z, R, t, f, p => { yuz(p, gz(t + f, 'genis'), [b, 0], 0.9, -0.5, -0.3); p.basX = 0.14 * b; p.basEgim = 6 * b; })); [[COC, 270, 1880, 108, bk(27.6, 0, 1), 0.4], [KIZ, 820, 1880, 108, bk(27.8, 0, -1), 1.6]].forEach(([K, x, z, R, b, f]) => cocG(g, K, x, z, R, t, f, p => { yuz(p, gz(t + f, 'genis'), [b, -0.4], 0.9, -0.3, -0.1); p.basEgim = 6 * b; })); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 10. başkasının çıkmasını bekledi
  plan(28.74, 31.78, (u, t) => kamYol(t, [[28.3, 540, 1100, 1.0], [32.3, 540, 1060, 1.1]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 940 }); kat(ctx, k, 1, c => kavimM(c, t, { y0: 1000, y1: 1440, n: 8, s0: 0.24, s1: 0.8, tohum: 14, arka: 1 })); const b = Math.sin((t - 28.9) * 2.3); isikli(ctx, g => ark6(g, KUL, 540, 1890, 122, t, 0.3, { bagli: 1, basEgim: 9 * b, egim: 0.6 * Math.sin(t * 26) * gc(t, 30.4, 31.0) }), NURI); for (let i = 0; i < 3; i++) { const v = (t * 0.8 + i / 3) % 1; terH(ctx, 540 + [-150, 158, 140][i], 1010 + 90 * v, 0.9, Math.sin(Math.PI * v)); } yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 11. Hz. Musa tekrar seslendi
  plan(31.78, 33.6, (u, t) => kamYol(t, [[31.3, 540, 1010, 1.05], [34.1, 540, 1000, 1.13]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 760 }); const q = yumusak(aralik(t, 31.7, 32.3)); kat(ctx, k, 1, c => { kavimM(c, t, { y0: 810, y1: 1470, n: 13, s0: 0.13, s1: 0.66 }); halkaY(c, 540, 1400, t, 31.9, 6, 0.75, '255,240,196'); kayaM(c, 540, 1760, 660, 360); }); isikli(ctx, g => musaM(g, 540, 1772, 92, t, { basEgim: -2, kal: q }), NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 12. bahsedilenin kendisi olduğunu anladı
  plan(33.6, 37.44, (u, t) => kamYol(t, [[33.1, 540, 1060, 1.0], [38.0, 540, 1010, 1.12]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 940 }); kat(ctx, k, 1, c => kavimM(c, t, { y0: 1000, y1: 1440, n: 8, s0: 0.24, s1: 0.8, tohum: 14, arka: 1 })); kararti(ctx, 0.36 * gc(t, 34.6, 36.0), '36,22,58'); const n = 0.5 + 0.5 * Math.sin(t * 5.6), a = gc(t, 34.8, 35.6); isikli(ctx, g => ark6(g, KUL, 540, 1890, 122, t, 0.3, { bagli: 1, basEgim: 10 * gc(t, 34.8, 36.0) }), { sol: false, a: 0.3, b: 0.4, isik: '#ffc890', golge: '#241a3c' }); isikHale(ctx, 540, 1420, 260, 0.5 * a * (0.5 + 0.5 * n), '#ff9a7a'); for (let i = 0; i < 12; i++) { const q = gc(t, 35.0 + i * 0.1, 35.6 + i * 0.1), b = i * 0.5236 + 0.24 * Math.sin(t * 0.7 + i); if (q > 0) { ctx.save(); ctx.globalAlpha *= 0.92 * q; lekeH(ctx, 540 + (330 + 30 * (i % 2)) * Math.cos(b), 900 + (330 + 40 * (i % 2)) * Math.sin(b) * (Math.sin(b) > 0 ? 0.8 : 1), (28 + 8 * (i % 3)) * q, i + 2, i % 2 ? '#5c4a6e' : '#4a3a5c'); ctx.restore(); } } yakinToz(ctx, t, k, '#ffd8b0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 13. elbisesiyle başını örttü
  plan(37.44, 40.36, (u, t) => kamYol(t, [[37.0, 540, 1080, 1.03], [41.0, 540, 1050, 1.12]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 940 }); kat(ctx, k, 1, c => kavimM(c, t, { y0: 1000, y1: 1440, n: 8, s0: 0.24, s1: 0.8, tohum: 14, arka: 1 })); kararti(ctx, 0.3, '36,22,58'); const q = yumusak(aralik(t, 37.7, 38.7)), c2 = gc(t, 39.0, 39.5); isikli(ctx, g => { if (c2 < 1) { g.save(); g.globalAlpha *= 1 - c2; ark6(g, KUL, 540, 1890, 122, t, 0.3, { basEgim: 6, elA: ara([-0.98, 2.8], [-1.5, 0.1], Math.sin(Math.PI * Math.min(1, q * 1.0))), elB: ara([0.98, 2.8], [1.5, 0.1], Math.sin(Math.PI * Math.min(1, q))) }); basOrtM(g, 540, 1890, 122, q); g.restore(); } if (c2 > 0) { g.save(); g.globalAlpha *= c2; ortuluM(g, 540, 1880, 1.5, t, { diz: 0.4 + 0.6 * gc(t, 39.1, 40.0), dua: gc(t, 39.3, 40.0), eg: 0.4 }); g.restore(); } }, { sol: false, a: 0.3, b: 0.36, isik: '#ffd8a0', golge: '#241a3c' }); yakinToz(ctx, t, k, '#ffd8b0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 14. kırk yıldır günah işledim ama sen gizledin
  plan(40.36, 44.1, (u, t) => kamYol(t, [[39.9, 540, 1030, 1.0], [44.7, 540, 1010, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gece', y0: 1100 }); const q = yumusak(aralik(t, 42.75, 43.7)); for (let i = 0; i < 22; i++) { const s = gc(t, 40.5 + i * 0.07, 40.9 + i * 0.07), sr = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), ic = i - sr * (sr + 1) / 2; if (s > 0) lekeH(ctx, 540 + (ic - sr / 2) * 92, 560 + sr * 78 - 60 * (1 - s), 46 * s, i + 2, ['#4a3a5c', '#5c4a6e', '#3e3050'][i % 3]); } perdeM(ctx, 540, 430, 700, 660, q, t); isikli(ctx, g => ortuluM(g, 540, 1860, 1.45, t, { dua: 1, eg: 0.2 }), { sol: false, a: 0.34, b: 0.36, isik: '#ffe9b8', golge: '#141a44' }); yakinToz(ctx, t, k, '#dfe6ff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // 15. bugün mü beni ifşa edeceksin
  plan(44.1, 45.68, (u, t) => kamYol(t, [[43.6, 540, 1160, 1.12], [46.2, 540, 1080, 1.0]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'aksam', y0: 860 }); kat(ctx, k, 1, c => kavimM(c, t, { y0: 920, y1: 1300, n: 8, s0: 0.24, s1: 0.72, tohum: 21 })); kararti(ctx, 0.36, '36,22,58'); isikHale(ctx, 540, 1560, 420, 0.6, '#ffe4b0'); isikli(ctx, g => ortuluM(g, 540, 1770, 1.2, t, { dua: 1, eg: 1, tit: 1 }), NURI); yakinToz(ctx, t, k, '#ffd8b0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 16. tövbe ediyorum
  plan(45.68, 48.28, (u, t) => kamYol(t, [[45.2, 540, 1060, 1.05], [48.8, 540, 1080, 1.14]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gece', y0: 1060 }); const q = aralik(t, 47.3, 48.6); isinlar(ctx, 540, -40, 1900, 0.3 + 0.4 * q, t, '#fff2cc'); isikli(ctx, g => ortuluM(g, 540, 1880, 1.62, t, { dua: 1, eg: 0.6, damla: aralik(t, 46.2, 47.3) }), { sol: false, a: 0.34, b: 0.36, isik: '#ffe9b8', golge: '#141a44' }); if (q > 0) { isikHale(ctx, 540, 1500, 700 * q + 100, 0.8 * (1 - 0.5 * q), '#fff4d0'); for (let i = 0; i < 16; i++) { const v = aralik(q, i * 0.02, 0.6 + i * 0.02), b = i * 0.3927, d = 130 + 420 * v; ctx.save(); ctx.globalAlpha *= Math.sin(Math.PI * Math.min(1, v + 0.05)); lekeH(ctx, 540 + d * Math.cos(b), 1300 + d * 0.9 * Math.sin(b), 24 * (1 - v) + 2, i + 2, hexKar('#4a3a5c', '#ffe9a8', v)); ctx.restore(); } } yakinToz(ctx, t, k, '#dfe6ff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // 17. yağmurunu yağdır, günahımı ifşa etme
  plan(48.28, 52.06, (u, t) => kamYol(t, [[47.8, 540, 1080, 1.08], [52.6, 540, 1000, 1.0]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1080, kapa: 0.25 * gc(t, 50.5, 52.0) }); isinlar(ctx, 540, -40, 1900, 0.5, t, '#fff2cc'); isikSutun(ctx, 540, 1500, 1700, 0.35, t); kat(ctx, k, 1, c => { kuruAgacM(c, 170, 1400, 1.1); kuruAgacM(c, 930, 1360, 0.9); }); isikli(ctx, g => ortuluM(g, 540, 1720, 1.08, t, { dua: 1, eg: -0.4 }), NURI); const v = yumusak(aralik(t, 49.6, 52.2)); bulutM(ctx, kar(-300, 200, v), 420, 0.9, 1, 1); bulutM(ctx, kar(1380, 900, v), 520, 0.95, 1, 1); yakinToz(ctx, t, k, '#fff0d0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // 18. dört bir taraftan bulutlar toplandı
  plan(52.06, 54.66, (u, t) => kamYol(t, [[51.6, 540, 940, 1.0], [55.2, 540, 960, 1.07]]), (ctx, t, u, k) => {
    const a = gc(t, 52.2, 54.4); vadiM(ctx, t, k, { v: 'gun', y0: 1380, kapa: a }); const L = [[-420, 260, 240, 330, 1.3, 1], [1500, 320, 830, 350, 1.35, 1], [-460, 760, 170, 640, 1.2, 2], [1540, 700, 930, 690, 1.25, 2], [540, -420, 540, 300, 1.5, 2], [-420, 1240, 330, 900, 1.05, 1], [1500, 1220, 760, 930, 1.1, 1], [540, 2300, 550, 620, 1.55, 2]]; L.forEach(([x0, y0, x1, y1, s, n], i) => { const q = yumusak(aralik(t, 51.6 + i * 0.12, 54.2 + i * 0.08)); if (i === 7) { const w = yumusak(aralik(t, 53.2, 54.4)); bulutM(ctx, 550, 620, 1.55 * (0.5 + 0.5 * w), 2, w); } else bulutM(ctx, kar(x0, x1, q) + 8 * Math.sin(t + i), kar(y0, y1, q), s, n, 1); }); yagM(ctx, t, 0.5 * gc(t, 54.2, 54.9), 1450, 60); yakinToz(ctx, t, k, '#e8ecff', 0.3, 12);
  }, { renk: 'gun', gec: SS }),
  // 19. yağmur yağmaya başladı
  plan(54.66, 56.46, (u, t) => kamYol(t, [[54.2, 540, 1090, 1.0], [57.0, 540, 1080, 1.05]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 980, kapa: 0.8, yes: 0.7 * gc(t, 55.0, 56.6) }); bulutM(ctx, 190, 300, 1.2, 2); bulutM(ctx, 880, 330, 1.25, 2); bulutM(ctx, 540, 230, 1.3, 1); kat(ctx, k, 1, c => kavimM(c, t, { y0: 1030, y1: 1290, n: 7, s0: 0.2, s1: 0.5, tohum: 9, sev: gc(t, 54.8, 55.4) })); isikli(ctx, g => { const zy = f => 18 * Math.abs(Math.sin(t * 5.4 + f)); [[HD_, 150, 1720, 100, 0.2], [HC_, 390, 1700, 98, 1.1], [HA_, 690, 1705, 100, 2.0], [HNM, 930, 1720, 98, 0.7]].forEach(([K, x, z, R, f]) => kisiG(g, K, x, z, R, t, f, p => { yuz(p, gul2(t, f), [0, -0.7], 0.8, 0, 1); p.basEgim = 4 * Math.sin(t * 2 + f); p.elA = [-1.2, -0.35 + 0.15 * Math.sin(t * 6 + f)]; p.elB = [1.2, -0.35 + 0.15 * Math.sin(t * 6 + f + 1)]; p.elTipA = p.elTipB = 'acik'; })); [[COC, 270, 1880, 108, 0.4], [KIZ, 820, 1880, 108, 1.6]].forEach(([K, x, z, R, f]) => cocG(g, K, x, z - zy(f), R, t, f, p => { yuz(p, gul2(t, f), [0, -0.6], 0.8, 0, 1); p.elA = [-1.35, 0.1]; p.elB = [1.35, 0.1]; p.elTipA = p.elTipB = 'acik'; })); }, { sol: false, a: 0.2, b: 0.2, isik: '#e8f4ff', golge: '#2a3464' }); yagM(ctx, t, gc(t, 54.6, 55.1), 1300, 120);
  }, { renk: 'gun', gec: SS }),
  // 20. yağmuru verdin ama o kişi ortaya çıkmadı
  plan(56.46, 60.8, (u, t) => kamYol(t, [[56.0, 540, 1000, 1.0], [61.4, 540, 970, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 760, kapa: 0.7, yes: 0.85 }); bulutM(ctx, 180, 260, 1.15, 2); bulutM(ctx, 900, 290, 1.2, 2); bulutM(ctx, 540, 200, 1.2, 1); kat(ctx, k, 1, c => { kavimM(c, t, { y0: 810, y1: 1470, n: 13, s0: 0.13, s1: 0.66, sev: 1 }); kayaM(c, 540, 1760, 660, 360); }); isikli(ctx, g => musaM(g, 540, 1772, 92, t, { basEgim: 5 * Math.sin((t - 58) * 1.5) * gc(t, 57.8, 58.4) }), NURI); yagM(ctx, t, 0.85, 1000, 110);
  }, { renk: 'gun', gec: SS }),
  // 21. kimin için kestiysem yine onun için yağdırdım
  plan(60.8, 66.44, (u, t) => kamYol(t, [[60.3, 540, 1090, 1.0], [67.0, 540, 1040, 1.12]]), (ctx, t, u, k) => {
    const a = gc(t, 63.8, 65.4); vadiM(ctx, t, k, { v: 'safak', y0: 1060, kapa: 0.6 * (1 - 0.6 * a), yes: 0.2 + 0.8 * gc(t, 61.6, 64.6) }); isinlar(ctx, 540, -40, 1900, 0.3 + 0.55 * a, t, '#fff2cc'); isikSutun(ctx, 540, 1700, 1800, 0.25 + 0.4 * a, t); bulutM(ctx, kar(230, 90, a), 330, 1.15, 1); bulutM(ctx, kar(850, 1000, a), 360, 1.2, 1); kat(ctx, k, 1, c => { kuruAgacM(c, 160, 1390, 1.1, gc(t, 62.0, 64.0)); kuruAgacM(c, 930, 1350, 0.9, gc(t, 62.6, 64.6)); }); isikHale(ctx, 540, 1500, 520, 0.6 * a, '#fff2c8'); isikli(ctx, g => ortuluM(g, 540, 1800, 1.24, t, { dua: 1, eg: -0.5, gul: t > 63.8 }), NURI); for (let i = 0; i < 18; i++) { const q = gc(t, 62.2 + i * 0.16, 62.9 + i * 0.16), hs = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, X = 540 + (i % 2 ? 1 : -1) * (290 + 250 * ((i * 0.618) % 1)), Y = 1560 + 300 * ((Math.floor(i / 2) * 0.382 + 0.1 * hs) % 1); if (q > 0) { ctx.strokeStyle = '#4c8a4a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + 4 * Math.sin(t * 1.6 + i), Y - 52 * q); ctx.stroke(); cicekR(ctx, X + 4 * Math.sin(t * 1.6 + i), Y - 56 * q, 15 * q, ['#ffd0dc', '#ffe08a', '#ffffff', '#c8b0f0'][i % 4]); } } yagM(ctx, t, 0.7 - 0.3 * a, 1250, 90); isikTane(ctx, t, 540, 1600, 20, 800, 800, a, '#fff4c8');
  }, { renk: 'altin', gec: SS }),
  // 22. o kişi kimdir, görmek istiyorum
  plan(66.44, 70.0, (u, t) => kamYol(t, [[66.0, 540, 970, 1.05], [70.6, 540, 1000, 1.0]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 760, kapa: 0.3, yes: 1 }); bulutM(ctx, 150, 300, 1.0, 1); bulutM(ctx, 940, 320, 1.05, 1); kat(ctx, k, 1, c => { kavimM(c, t, { y0: 810, y1: 1470, n: 13, s0: 0.13, s1: 0.66 }); const X = 540 + 330 * Math.sin((t - 66.6) * 1.5); isikHale(c, X, 1140, 210, 0.7 * gc(t, 67.4, 67.9), '#fff4cc'); kayaM(c, 540, 1760, 660, 360); }); isikli(ctx, g => musaM(g, 540, 1772, 92, t, { basEgim: 7 * Math.sin((t - 66.6) * 1.5) }), NURI); yagM(ctx, t, 0.45, 1000, 70); yakinToz(ctx, t, k, '#fff0e0', 0.3, 12);
  }, { renk: 'altin', gec: SS }),
  // 23. günah işlerken gizledim, tövbe ettikten sonra mı ifşa edeceğim
  plan(70.0, 74.72, (u, t) => kamYol(t, [[69.5, 540, 1060, 1.0], [75.3, 540, 1030, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gece', y0: 1100, yes: 0.9 }); const a = gc(t, 70.2, 71.4); isinlar(ctx, 540, -40, 1900, 0.4 + 0.4 * a, t, '#fff2cc'); isikHale(ctx, 540, 80, 800, 0.7 * a, '#fff4d8'); isikli(ctx, g => ortuluM(g, 540, 1790, 1.2, t, { dua: 1, eg: 0.2, gul: 1 }), { sol: false, a: 0.34, b: 0.36, isik: '#ffe9b8', golge: '#141a44' }); const q = yumusak(aralik(t, 71.1, 72.4)); perdeM(ctx, 540, 1010, 660, 820, q, t); const y = gc(t, 72.6, 73.6); for (let i = 0; i < 16; i++) { const b = -Math.PI * (0.08 + 0.84 * i / 15), d = 470 + 90 * (i % 2); parilti(ctx, 540 + d * Math.cos(b), 1040 + d * 0.98 * Math.sin(b), (20 + 10 * (i % 3)) * y * (0.8 + 0.2 * Math.sin(t * 3 + i))); } yakinToz(ctx, t, k, '#dfe6ff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // 24. Rabbim günahlarımızı Settâr ismiyle örtsün
  plan(74.72, 79.16, (u, t) => kamYol(t, [[74.2, 540, 980, 1.0], [79.7, 540, 1010, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gece', y0: 1150, yes: 1 }); isikHale(ctx, 540, 360, 800, 0.5 + 0.1 * Math.sin(t), '#dfe8ff'); const q = yumusak(aralik(t, 77.3, 78.6)); if (q > 0) { ctx.save(); ctx.globalAlpha *= 0.85; const Y = kar(-700, 0, q); ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(1140, -60); ctx.lineTo(1140, Y + 760); for (let i = 0; i <= 12; i++) ctx.quadraticCurveTo(1140 - i * 100 + 50, Y + 760 + 60 * (i % 2 ? 1 : 1.5) + 8 * Math.sin(t * 1.4 + i), 1140 - i * 100, Y + 740 + 60 * Math.sin(i / 12 * Math.PI)); ctx.closePath(); ctx.fillStyle = gradD(ctx, 0, 820, [[0, 'rgba(40,52,120,0.2)'], [0.7, 'rgba(90,100,190,0.55)'], [1, 'rgba(230,214,255,0.75)']]); ctx.fill(); ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); isikTane(ctx, t, 540, Y + 800, 26, 1050, 500, q, '#fff6d8'); } isikli(ctx, g => { const D = { elA: [-1.55, -0.6], elB: [1.55, -0.6], elAcik: 12, basEgim: -2 }; ark6(g, HNM, 408, 1760, 74, t, 1.2, D); ark6(g, HD_, 150, 1790, 78, t, 0.2, D); ark6(g, HA_, 676, 1790, 78, t, 2.1, D); ark6(g, COC, 930, 1830, 98, t, 0.7, D); }, { sol: false, a: 0.36, b: 0.34, isik: '#dfe8ff', golge: '#141a44' }); yakinToz(ctx, t, k, '#dfe6ff', 0.4, 16);
  }, { renk: 'gece', gec: SS }),
  // 25. kardeşinin kusurunu örten
  plan(79.16, 82.18, (u, t) => kamYol(t, [[78.7, 540, 1080, 1.0], [82.8, 540, 1060, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'gun', y0: 1040, yes: 1 }); kat(ctx, k, 1, c => { kuruAgacM(c, 130, 1290, 1.0, 1); cadirDY(c, 930, 1230, 0.55); }); const q = yumusak(aralik(t, 80.3, 81.5)), e = yumusak(aralik(t, 79.8, 80.4)); isikli(ctx, g => { kisiG(g, BEY, 660, 1850, 122, t, 0.4, p => { yuz(p, q > 0.7 ? gul2(t, 0.4) : gz(t, 'yari'), [-0.4 - 0.2 * q, 0.5 * (1 - q)], 0.7, -0.7 * (1 - q), kar(-0.4, 1, q)); p.basEgim = kar(7, -3, q); p.elA = [-0.5, 1.9]; p.elB = [0.5, 1.9]; }); for (const [a, b, r, i] of [[-46, -470, 25, 2], [40, -500, 21, 3], [58, -400, 24, 4], [-60, -380, 20, 5], [-8, -350, 23, 6]]) { g.save(); g.globalAlpha *= 1 - gc(q, 0.5, 0.95); lekeH(g, 660 + a, 1850 + b, r, i); g.restore(); } pelerinM(g, 660, 1850, 122, q, '#3f7f86', '#7cb8b8'); kisiG(g, HA_, 330, 1850, 122, t, 1.4, p => { yuz(p, gul2(t, 1.2), [0.8, 0.1], 0.7, 0, 0.9); p.basEgim = 6; p.elB = q > 0 && q < 1 || e > 0 ? hedef(p, 1, kar(470, 520, e), kar(1520, 1190, e)) : [0.95, 2.6]; p.elTipB = 'acik'; }); }, NURI); isikTane(ctx, t, 620, 1300, 18, 600, 520, gc(q, 0.7, 1), '#fff0b8'); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 26. Allah da din gününde onun kusurunu örter
  plan(82.18, 85.6, (u, t) => kamYol(t, [[81.7, 540, 1060, 1.0], [86.2, 540, 1000, 1.08]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1040, yes: 1 }); const a = gc(t, 82.3, 83.6), q = yumusak(aralik(t, 83.3, 84.5)); isinlar(ctx, 540, -40, 1900, 0.4 + 0.5 * a, t, '#fff2cc'); isikHale(ctx, 540, 120, 900, 0.8 * a, '#fff6dc'); isikSutun(ctx, 540, 1700, 1800, 0.45 * a, t); isikli(ctx, g => { ark6(g, BEY, 790, 1810, 104, t, 0.4, { basEgim: -3, bagli: 1 }); ark6(g, HA_, 370, 1820, 112, t, 1.4, { basEgim: -4, bagli: 1 }); altinOrtu(g, 370, 1820, 112, q, t); }, NURI); isikTane(ctx, t, 400, 1700, 30, 640, 900, q, '#fff4c8'); yakinToz(ctx, t, k, '#fff0e0', 0.4, 16);
  }, { renk: 'altin', gec: SS }),
  // kapanış
  plan(85.6, 91.6, (u, t) => kamYol(t, [[85.1, 540, 1080, 1.0], [91.7, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    vadiM(ctx, t, k, { v: 'safak', y0: 1080, yes: 1 }); isinlar(ctx, 540, 400, 1400, 0.4, t, '#fff0c8'); kat(ctx, k, 1, c => kuruAgacM(c, 60, 1340, 1.1, 1)); isikli(ctx, g => { const n = (p, f, b = 0) => { yuz(p, (t + f) % 3 < 1.6 ? 'mutlu' : 'acik', [0.1, 0], 0.7, 0, 1); p.basEgim = b + 2 * Math.sin(t + f); }; kisiG(g, BEY, 205, 1790, 112, t, 0.4, p => n(p, 2, 4)); kisiG(g, HNM, 455, 1795, 108, t, 1.4, p => n(p, 1, -3)); kisiG(g, HA_, 690, 1805, 104, t, 2.0, p => n(p, 0.3, -4)); cocG(g, COC, 325, 1892, 114, t, 0.8, p => { n(p, 0.6, 3); p.elA = [-1.25, 0.3 + 0.15 * Math.sin(t * 5)]; p.elTipA = 'acik'; }); cocG(g, KIZ, 575, 1892, 112, t, 1.8, p => { n(p, 2.2, -3); p.elB = [1.25, 0.3 + 0.15 * Math.sin(t * 5 + 1)]; p.elTipB = 'acik'; }); }, NURI); kalpUcus(ctx, t, 380, 1150, 7, 0.8, 330, 380); yakinToz(ctx, t, k, '#fff0e0', 0.36, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
];


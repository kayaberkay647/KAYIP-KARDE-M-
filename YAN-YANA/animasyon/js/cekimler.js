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

const BASLIK = { satir: [['Zengin ile fakir', 108], ['MEZARDA BİLE AYRI', 98, 1]], y: 190, son: 3.4 };
const KAP = { t0: 52.3, y: 236, satir: [['Gönüller yan yana gelsin', 76], ['sen de aramıza gel', 98, 1]], ren: ['#ff8a92', '#e04a66'], el: 'fakir' };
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
const gz = (t, a = 'acik') => t % 3.4 < 0.14 ? 'kapali' : a;
const yasR = (g, P, t, t0, yon = 1) => { const v = sinirla((t - t0) / 1.1, 0, 1); if (v <= 0 || v >= 1) return; const R = P.R, x = P.x + yon * 0.4 * R, y = P.y + (-0.8 + 0.6 * v * v) * R, r = 0.075 * R; g.save(); g.globalAlpha *= Math.min(1, v * 6, (1 - v) * 5); g.beginPath(); g.moveTo(x, y - 2.1 * r); g.quadraticCurveTo(x + r * 1.1, y - 0.4 * r, x + r, y + 0.2 * r); g.arc(x, y + 0.2 * r, r, 0, Math.PI); g.quadraticCurveTo(x - r * 1.1, y - 0.4 * r, x, y - 2.1 * r); boya(g, '#a8dcf8', KONTUR, 3.4); g.restore(); };
const NURI = { sol: false, a: 0.3, b: 0.28, isik: '#fff0c0', golge: '#3a2c60' };
const ZEN = KARAKTER.zengin, FKR = KARAKTER.fakir, ESF = KARAKTER.es, CCE = KARAKTER.cocuk, YO = [KARAKTER.yol1, KARAKTER.yol2, KARAKTER.yol3, KARAKTER.yol4], DOK = KARAKTER.doktor, HEM = KARAKTER.hemsire, GAR = KARAKTER.garson, ASC = KARAKTER.asci;
// fakirin yamalı kazağı
const yamaY = (c, R) => { c.save(); c.translate(0.52 * R, 2.35 * R); c.rotate(0.12); c.beginPath(); c.roundRect(-0.32 * R, -0.3 * R, 0.64 * R, 0.6 * R, 0.08 * R); boya(c, '#6f8fae', KONTUR, LW * 0.8); c.strokeStyle = '#f6ead0'; c.lineWidth = 0.05 * R; c.setLineDash([0.1 * R, 0.08 * R]); c.beginPath(); c.roundRect(-0.25 * R, -0.23 * R, 0.5 * R, 0.46 * R, 0.05 * R); c.stroke(); c.setLineDash([]); c.restore(); };
const fakG = (g, x, z, R, t, f, fn) => kisiG(g, FKR, x, z, R, t, f, p => { p.onKol = yamaY; fn && fn(p); });
const uzgun = (p, bk = [0, 0], s = 0.8) => yuz(p, 'yari', bk, 0.9, -s, -0.6);
const tepeBul = (ctx, v) => bulB(ctx, 'tb' + v, g => gokTepeB(g, 0, K0, { v }), 7, 560, 1000, 1.14);
const caddeBul = (ctx, v) => bulB(ctx, 'cb' + v, g => caddeDs(g, 0, K0, { v, kay: 0 }), 7, 540, 1000, 1.1);
const ark4 = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.5 * (K.cocuk || 1), 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z, R, faz: t + f, basEgim: 0, elA: [-0.98, 2.8], elB: [0.98, 2.8] }, o), t); };
const hastBul = (ctx, hx, z = 1.2) => bulB(ctx, 'hyb' + hx, g => hastaneY(g, 0, K0, { v: 'gun' }), 6, hx, 1000, z);
const klinBul = ctx => bulB(ctx, 'klb', g => klinikY(g, 0, K0), 6, 520, 960, 1.12);
// metrobüs yolcuları: yorgun, uykulu; dördüncüsü fakir
const uykulu = (p, i) => yuz(p, i % 3 === 1 ? 'kapali' : 'yari', [0, 0.3], 0.7, 0, -0.2);
const YOLCU = [[YO[0], uykulu], [YO[2], uykulu], [YO[1], uykulu], [YO[3], uykulu], [YO[2], uykulu], [FKR, p => { yuz(p, 'kapali', [0, 0], 0.8, 0, -0.2); p.basEgim = 9; }], [YO[0], uykulu], [YO[1], uykulu], [YO[3], uykulu], [YO[0], uykulu], [YO[2], uykulu]];
const zenIc = p => { yuz(p, 'mutlu', [0, 0], 0.6, 0, 1); p.basEgim = -5; };
const tepsiY = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.beginPath(); g.ellipse(0, 0, 118, 24, 0, 0, 7); boya(g, '#dfe5ee', KONTUR, 6); g.beginPath(); g.moveTo(-26, -104); g.lineTo(26, -104); g.lineTo(18, -10); g.lineTo(-18, -10); g.closePath(); boya(g, '#ffb45a', KONTUR, 5); g.beginPath(); g.arc(24, -104, 17, 0, 7); boya(g, '#ffd45a', KONTUR, 4); g.strokeStyle = '#e8705e'; g.lineWidth = 7; g.beginPath(); g.moveTo(2, -40); g.lineTo(-14, -150); g.stroke(); g.restore(); };
const zzY = (c, t, x, y) => { for (let i = 0; i < 3; i++) { const v = (t * 0.45 + i / 3) % 1; c.save(); c.globalAlpha *= Math.sin(Math.PI * v); yaziY(c, 'Z', x + 90 * v + 16 * Math.sin(t * 2 + i), y - 210 * v, 46 + 44 * v, '#fffdf4', 13, 0.16 * Math.sin(t + i)); c.restore(); } };
const tozH4 = (ctx, x, y, t, a) => { ctx.save(); ctx.lineJoin = 'round'; for (let i = 0; i < 5; i++) { const v = (t * 1.3 + i * 0.2) % 1; ctx.globalAlpha = a * 0.8 * Math.sin(Math.PI * v); ctx.beginPath(); ctx.arc(x - 190 * v, y - 26 - 34 * v, 18 + 34 * v, 0, 7); ctx.fillStyle = '#f0e4d4'; ctx.fill(); ctx.strokeStyle = 'rgba(90,60,80,0.5)'; ctx.lineWidth = 4; ctx.stroke(); } ctx.restore(); };

const SS = { tip: 'sis', s: 0.6 };
const CEKIMLER = [
  // 1. zenginle fakir mezarda bile yan yana değil
  plan(0, 3.12, (u, t) => kamYol(t, [[-0.3, 540, 1090, 1.0], [3.8, 540, 1060, 1.08]]), (ctx, t, u, k) => {
    kabristanB(ctx, t, k, { v: 'safak' }); isinlar(ctx, 540, 500, 1400, 0.4, t, '#fff0c8'); isikli(ctx, g => { mezarSadeY(g, 215, 1640, 0.98); mezarLuksY(g, 850, 1620, 0.86); citY(g, 640, 1500, 1690, 0.8); }, NURI); isikTane(ctx, t, 200, 1560, 9, 600, 150, 0.8, '#fff2c8'); isikli(ctx, g => ark4(g, YO[1], 500, 1880, 96, t, 0.3, { basEgim: kar(-9, 9, yumusak(aralik(t, 0.9, 2.0))) }), NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun' }),
  // 2. yaşarken yan yana gelemiyor: araya giren cam duvar
  plan(3.12, 6.02, (u, t) => kamYol(t, [[2.7, 540, 1060, 1.0], [6.7, 540, 1040, 1.07]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'safak', kay: 0 }); const h = yumusak(aralik(t, 2.8, 3.9)), d = gc(t, 3.85, 4.15); isikli(ctx, g => { fakG(g, kar(110, 270, h), 1900, 146, t, 0.3, p => { yuz(p, gz(t), [0.7, 0], 0.9, d > 0.5 ? -0.6 : 0, d > 0.5 ? -0.3 : 0.7); p.basEgim = 5 + 2 * Math.sin(t); p.elB = ara([1.0, 2.5], [1.32, 0.5], gc(t, 3.5, 3.9)); p.elTipB = 'acik'; }); kisiG(g, ZEN, kar(970, 815, h), 1900, 146, t, 1.4, p => { yuz(p, gz(t + 1), [d > 0.5 ? 0.6 : -0.6, 0], 0.7, 0, 0.3); p.basEgim = d > 0.5 ? 5 : -4; p.elA = [-0.75, 2.1]; }); }, NURI); camDuvar(ctx, 540, d, t); isikHale(ctx, 540, 1100, 420, 0.7 * d * (1 - gc(t, 4.2, 4.9)), '#e8f6ff'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 3. fakir metrobüsle işine gidiyor
  plan(6.02, 8.54, (u, t) => kamYol(t, [[5.6, 540, 1000, 1.0], [9.2, 540, 1000, 1.06]]), (ctx, t, u, k) => {
    yolY(ctx, t, k, { v: 'safak', kay: t * 420 }); isikli(ctx, g => otobusY(g, kar(330, 590, aralik(t, 5.6, 9)), 1370, 0.84, t, YOLCU, 1), NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 4. tıklım tıklım metrobüste elini cama dayamış uyuyor
  plan(8.54, 12.48, (u, t) => kamYol(t, [[8.1, 520, 1040, 1.0], [13.1, 600, 1000, 1.12]]), (ctx, t, u, k) => {
    metroIcY(ctx, t, k); const s = Math.sin(t * 2.2), q = gc(t, 9.8, 10.5); isikli(ctx, g => { [[YO[2], 90, 1930, 116, 1.2], [YO[0], 350, 1880, 116, 2.1], [YO[3], 1010, 1900, 112, 0.7], [YO[2], 1000, 1800, 1, 3.0]].slice(0, 3).forEach(([K, x, z, R, f], i) => kisiG(g, K, x + 9 * s, z, R, t, f, p => { yuz(p, i % 2 ? 'yari' : gz(t + f, 'yari'), [i % 2 ? 0.4 : -0.3, 0.3], 0.7, 0, -0.3); p.basEgim = 4 * Math.sin(t * 2.2 + f * 0.3); p.egim = 1.2 * s; if (i < 2) { p.elA = [-0.75, -2.3]; } })); fakG(g, 590 + 7 * s, 2090, 156, t, 0.3, p => { yuz(p, q > 0.5 ? 'kapali' : 'yari', [0, 0.4], 0.9, -0.2, -0.1); p.basEgim = 6 + 10 * q + 2 * Math.sin(t * 1.4); p.egim = 1.2 * s + 2 * q; p.elB = ara([1.0, 2.5], [1.52, 0.7], q); p.elTipB = 'acik'; }); [[YO[1], 60, 2190, 134, 0.8]].forEach(([K, x, z, R, f]) => kisiG(g, K, x + 9 * s, z, R, t, f, p => { yuz(p, 'yari', [0.3, 0.4], 0.7, 0, -0.3); p.basEgim = 5 * Math.sin(t * 2.2); })); }, NURI); ctx.save(); ctx.fillStyle = 'rgba(214,240,252,0.34)'; ctx.fillRect(868, 424, 700, 1412); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.moveTo(900, 1200); ctx.lineTo(1100, 700); ctx.lineTo(1100, 860); ctx.lineTo(960, 1200); ctx.fill(); ctx.restore(); camDuvar(ctx, 868, 1, 0); zzY(ctx, t, 640, 700); yakinToz(ctx, t, k, '#fff0d0', 0.3, 10);
  }, { renk: 'gun', gec: SS }),
  // 5. zengin öyle değil
  plan(12.48, 13.92, (u, t) => kamYol(t, [[12.0, 540, 1030, 1.0], [14.6, 540, 1010, 1.06]]), (ctx, t, u, k) => {
    caddeBul(ctx, 'gun'); isikli(ctx, g => { arabaLY(g, 640, 1500, 1.5, t, {}); kisiG(g, ZEN, 390, 2110, 168, t, 0.3, p => { yuz(p, t > 13.2 ? 'mutlu' : gz(t), [0.2, -0.1], 0.6, 0, 1); p.basEgim = -4 + 5 * Math.sin(t * 3); p.elB = [0.62, 1.5]; }); }, NURI); isikTane(ctx, t, 700, 1200, 8, 500, 300, 0.7, '#fff6dc'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 6. son model arabasında rahat yolculuk
  plan(13.92, 17.26, (u, t) => kamYol(t, [[13.4, 540, 1010, 1.0], [17.9, 540, 1000, 1.08]]), (ctx, t, u, k) => {
    yolY(ctx, t, k, { v: 'gun', kay: t * 620 }); isikli(ctx, g => arabaLY(g, 540 + 26 * Math.sin(t * 0.9), 1380, 1.5, t, { hiz: 1, ic: ZEN, icFn: zenIc, sofor: GAR, soforFn: p => yuz(p, gz(t), [0.5, 0], 0.7, 0, 0.6) }), NURI); ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const v = (t * 1.1 + i * 0.17) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.45 * Math.sin(Math.PI * v)})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(1100 - 1300 * v, 960 + i * 74); ctx.lineTo(1240 - 1300 * v, 960 + i * 74); ctx.stroke(); } ctx.restore(); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 7. çakarı varsa emniyet şeridinden
  plan(17.26, 19.94, (u, t) => kamYol(t, [[16.8, 540, 1010, 1.0], [20.6, 540, 1000, 1.06]]), (ctx, t, u, k) => {
    const K = (t - 17) * 520; yolY(ctx, t, k, { v: 'gun', kay: K }); isikli(ctx, g => { const R = ['#e8a04c', '#7cb48a', '#c87a9a', '#6aa4d4', '#e8d08a']; for (let i = 0; i < 9; i++) { const x = -260 + i * 370 - K * 0.98; if (x > -400 && x < 1500) arabaM(g, x, 1212, 0.62, 1, 0, R[i % 5]); } arabaLY(g, kar(330, 620, aralik(t, 16.9, 19.9)), 1440, 1.28, t, { hiz: 1.4, cakar: 1, ic: ZEN, icFn: zenIc, sofor: GAR, soforFn: p => yuz(p, 'acik', [0.6, 0], 0.7, 0, 0.6) }); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 8. trafikte bile beklemiyor
  plan(19.94, 21.42, (u, t) => kamYol(t, [[19.5, 540, 1000, 1.0], [22.0, 540, 1000, 1.05]]), (ctx, t, u, k) => {
    yolY(ctx, t, k, { v: 'gun', kay: 1500 }); const x = kar(120, 1700, Math.pow(aralik(t, 19.4, 21.7), 1.3)); isikli(ctx, g => { otobusY(g, 520, 1240, 0.78, 0, YOLCU.map(([K, f], i) => [K, p => { yuz(p, gz(t + i), [x > 540 ? 0.8 : -0.4, 0.6], 0.8, 0.3, -0.5); }]), 0); arabaLY(g, x, 1450, 1.1, t, { hiz: 1.6, cakar: 1, ic: ZEN, icFn: zenIc, sofor: GAR }); }, NURI); tozH4(ctx, x - 420, 1440, t, 1); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 9. hastanede de yan yana gelmiyor
  plan(21.42, 24.64, (u, t) => kamYol(t, [[21.0, 540, 1010, 1.0], [25.3, 540, 1000, 1.06]]), (ctx, t, u, k) => {
    hastaneY(ctx, t, k, { v: 'gun' }); isikHale(ctx, 820, 1180, 260, 0.6, '#fff0c0'); isikli(ctx, g => { [[YO[1], 90, 1560, 74, 1.2], [YO[2], 215, 1610, 78, 2.1], [YO[3], 355, 1665, 82, 0.7]].forEach(([K, x, z, R, f], i) => ark4(g, K, x, z, R, t, f, { basEgim: 3 * Math.sin(t + f) })); const h = yumusak(aralik(t, 21.0, 23.6)); halatY(g, [[560, 1420, 0.7], [540, 1600, 0.9], [510, 1860, 1.2]]); kisiG(g, HEM, 655, 1530, 66, t, 1.7, p => { yuz(p, 'mutlu', [0.5, 0], 0.7, 0, 1); p.basEgim = 6; p.elB = [1.3, 1.0]; p.elTipB = 'acik'; }); yuruS(g, ZEN, 855, kar(1840, 1620, h), kar(94, 74, h), t, 0.3, {}); ark4(g, FKR, 230, 1870, 112, t, 0.3, { basEgim: kar(0, 9, gc(t, 22.4, 23.0)) }); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 10. fakir aylarca randevu bekliyor
  plan(24.64, 27.8, (u, t) => kamYol(t, [[24.2, 540, 1040, 1.0], [28.4, 540, 1020, 1.07]]), (ctx, t, u, k) => {
    hastBul(ctx, 240); const q = aralik(t, 24.8, 27.6); isikli(ctx, g => { bankS(g, 540, 1800, 900, 1.35); koltG(g, ESF, 790, 1800, 138, t, 1.3, p => { uzgun(p, [-0.5, 0.1]); p.basEgim = -5 + 2 * Math.sin(t); }); koltG(g, FKR, 320, 1800, 146, t, 0.3, p => { p.onKol = yamaY; yuz(p, t > 26.6 ? 'kapali' : 'yari', [0.3, -0.5 + 0.9 * q], 0.9, -0.8, -0.6); p.basEgim = 3 + 8 * q; p.elB = [0.5, 1.7]; }); }, NURI); aylarY(ctx, 580, 395, 1.12, q); guzYel(ctx, t, 14, 0.9 * gc(t, 25.2, 26), ['#e8a04c', '#c8704c', '#e8c86a']); yakinToz(ctx, t, k, '#fff0d0', 0.3, 12);
  }, { renk: 'gun', gec: SS }),
  // 11. zengin: VIP'nin de VIP'si
  plan(27.8, 31.86, (u, t) => kamYol(t, [[27.4, 540, 1040, 1.0], [32.4, 540, 1020, 1.07]]), (ctx, t, u, k) => {
    klinikY(ctx, t, k); isikli(ctx, g => { kisiG(g, DOK, 180, 1790, 116, t, 1.2, p => { yuz(p, (t + 1) % 3 < 1.4 ? 'mutlu' : 'acik', [0.5, 0], 0.7, 0, 1); p.basEgim = 7 + 5 * gc(t, 28.6, 29.1); p.egim = 3; p.elB = [1.2, 1.1]; p.elTipB = 'acik'; }); kisiG(g, HEM, 905, 1790, 112, t, 2.3, p => { yuz(p, (t + 2) % 3 < 1.4 ? 'mutlu' : 'acik', [-0.5, 0], 0.7, 0, 1); p.basEgim = -7; p.elA = [-1.2, 0.9]; p.elB = [0.8, 1.5]; p.elTipA = 'acik'; }); tepsiY(g, 745, 1155 + 6 * Math.sin(t * 2), 0.9); koltukL(g, 530, 1830, 1.15); koltG(g, ZEN, 530, 1810, 130, t, 0.3, p => { yuz(p, t > 29 ? 'mutlu' : gz(t), [0, 0], 0.6, 0, 1); p.basEgim = 3 * Math.sin(t * 1.4); p.elA = [-1.3, 2.0]; p.elB = [1.3, 2.0]; }); kollukL(g, 530, 1830, 1.15); }, NURI); isikTane(ctx, t, 530, 1200, 16, 900, 440, gc(t, 28.8, 29.3), '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 12. en pahalı özel hastanelerde
  plan(31.86, 33.8, (u, t) => kamYol(t, [[31.4, 540, 1000, 1.0], [34.4, 540, 1010, 1.07]]), (ctx, t, u, k) => {
    klinikY(ctx, t, k); isikli(ctx, g => { kisiG(g, GAR, 160, 1700, 100, t, 1.2, p => { yuz(p, 'yari', [0.5, 0.4], 0.7, 0, 0.8); p.basEgim = 13; p.egim = 6; p.elB = [0.4, 1.7]; }); kisiG(g, HEM, 910, 1700, 100, t, 2.3, p => { yuz(p, 'yari', [-0.5, 0.4], 0.7, 0, 0.8); p.basEgim = -13; p.egim = -6; p.elA = [-0.4, 1.7]; }); { const h = yumusak(aralik(t, 31.4, 34)); yuruS(g, ZEN, 520, kar(1930, 1700, h), kar(138, 112, h), t, 0.3, {}); } }, NURI); isikTane(ctx, t, 520, 900, 12, 700, 300, 0.7, '#fff2c8'); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 13. bir dakika gecikse feveran
  plan(33.8, 36.58, (u, t) => kamYol(t, [[33.4, 540, 1040, 1.0], [37.2, 540, 1010, 1.09]]), (ctx, t, u, k) => {
    klinBul(ctx); const a = gc(t, 34.3, 34.6), o = gc(t, 34.9, 35.6); isikli(ctx, g => { kisiG(g, DOK, 860, 1960, 128, t, 1.2, p => { yuz(p, gz(t), [-0.7, 0], 1, -0.8, -0.4); p.basEgim = -6; p.elA = [-0.9 - 0.3 * o, 1.0]; p.elB = [1.1, 1.0]; p.elTipA = p.elTipB = 'acik'; }); kisiG(g, kizar(ZEN, 0.75 * o), 370 + 5 * o * Math.sin(t * 26), 2080, 164, t, 0.3, p => { yuz(p, 'acik', [0.5, 0], 0.6, o, o > 0.3 ? -1 : 0.2); p.basEgim = 5 + 3 * o * Math.sin(t * 9); p.elB = ara([1.0, 2.5], [1.45, -0.2 + 0.16 * Math.sin(t * 10)], o); p.elTipB = o > 0.4 ? 'yumruk' : 'acik'; }); }, NURI); saatY(ctx, 790, 560, 1.18, t, a); ofkeBulut(ctx, 150, 700, 1.0, t, o, 0); ofkeBulut(ctx, 520, 640, 0.8, t + 1, o, 0); yakinToz(ctx, t, k, '#fff0d0', 0.36, 12);
  }, { renk: 'gun', gec: SS }),
  // 14. lüks restoran: deniz kıyısında tek kişilik sofra
  plan(36.58, 39.42, (u, t) => kamYol(t, [[36.1, 540, 1040, 1.0], [40.1, 540, 1020, 1.07]]), (ctx, t, u, k) => {
    denizZ(ctx, t, k, { v: 'aksam' }); terasY(ctx, t, k); const a = yumusak(aralik(t, 37.3, 38.2)); isikli(ctx, g => { kisiG(g, GAR, 880, 1830, 118, t, 1.3, p => { yuz(p, 'mutlu', [-0.5, 0.2], 0.7, 0, 1); p.basEgim = -8; p.elA = ara([-1.0, 1.9], [-1.35, 0.7], a); p.elTipA = 'yumruk'; }); kisiG(g, ZEN, 440, 1960, 142, t, 0.3, p => { yuz(p, a > 0.6 ? 'mutlu' : 'acik', [0.2, 0.7], 0.8, 0, 1); p.basEgim = 3 + 2 * Math.sin(t); p.elA = [-1.0, 1.9]; p.elB = [0.95, 1.9]; }); masaLY(g, 440, 1420, 360, t); kapakY(g, 440, 1412, 1.05, a, t); samdanY(g, 170, 1412, 0.85, t); }, NURI); buharY(ctx, 440, 1370, 0.7, t, a); isikTane(ctx, t, 440, 1300, 12, 700, 380, a, '#ffe9b0'); yakinToz(ctx, t, k, '#ffe0c0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 15. fakir öyle değil: ucuz yemek kuyruğunda
  plan(39.42, 41.88, (u, t) => kamYol(t, [[39.0, 540, 1050, 1.0], [42.5, 520, 1040, 1.07]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'safak', kay: 300 }); isikli(ctx, g => { bufeY(g, 890, 1580, 1.3, 'UCUZ|YEMEK'); g.save(); g.beginPath(); g.rect(650, 900, 480, 354); g.clip(); kisiG(g, ASC, 890, 1600, 66, t, 2.0, p => { yuz(p, gz(t), [-0.6, 0.2], 0.7, 0, 0.8); p.basEgim = -5; }); g.restore(); [[YO[1], 585, 1740, 98, 1.2], [YO[2], 70, 1760, 104, 2.6], [YO[0], 425, 1790, 106, 3.1]].forEach(([K, x, z, R, f]) => kisiG(g, K, x, z, R, t, f, p => { yuz(p, gz(t + f, 'yari'), [0.6, 0], 0.7, -0.3, -0.3); p.basEgim = 4 + 2 * Math.sin(t + f); })); fakG(g, 240, 1910, 132, t, 0.3, p => { uzgun(p, [0.4, 0.7]); p.basEgim = 7 + 2 * Math.sin(t); p.elA = [-0.5, 1.6]; p.elB = [0.6, 1.5]; p.elTipB = 'acik'; }); }, NURI); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: SS }),
  // 16. bedava dağıtılan çorbanın kuyruğunda
  plan(41.88, 44.6, (u, t) => kamYol(t, [[41.4, 540, 1050, 1.0], [45.2, 560, 1030, 1.08]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'aksam', kay: 900 }); const q = yumusak(aralik(t, 42.5, 43.5)), d = gc(t, 43.2, 43.7); isikli(ctx, g => { kisiG(g, ASC, 830, 1800, 122, t, 1.2, p => { yuz(p, 'mutlu', [-0.6, 0.2], 0.7, 0, 1); p.basEgim = -8; p.elA = ara([-0.7, 1.6], [-1.42, 1.0], q); p.elTipA = 'yumruk'; }); [[YO[3], 60, 1750, 98, 2.1], [YO[2], 205, 1770, 100, 3.1]].forEach(([K, x, z, R, f]) => kisiG(g, K, x, z, R, t, f, p => { yuz(p, gz(t + f, 'yari'), [0.6, 0], 0.7, -0.3, -0.1); p.basEgim = 4 + 2 * Math.sin(t + f); })); kazanY(g, 840, 1790, 0.98, t); fakG(g, 390, 1900, 130, t, 0.3, p => { yuz(p, d > 0.5 ? 'mutlu' : 'yari', [0.5, 0.6], 0.9, -0.4 * (1 - d), d > 0.5 ? 0.9 : -0.3); p.basEgim = 7; p.elA = [0.0, 1.75]; p.elB = [1.12, 1.6]; }); cocG(g, CCE, 175, 1950, 128, t, 1.8, p => { yuz(p, d > 0.5 ? 'mutlu' : 'acik', [0.7, -0.4], 0.9, 0, d > 0.5 ? 1 : 0.1); p.basEgim = 7; }); kaseY(g, 478, 1290, 0.95, d); const X = kar(790, 560, q); kepceY(g, X + 60, 1010 + 30 * q, kar(-0.05, 0.5, q), 0.9); }, NURI); buharY(ctx, 840, 1490, 1.1, t, 1); buharY(ctx, 478, 1280, 0.6, t, d); isikHale(ctx, 478, 1280, 220, 0.5 * d, '#ffe6b0'); yakinToz(ctx, t, k, '#ffe0c0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 17. yaşarken zaten yan yana gelemiyor
  plan(44.6, 47.5, (u, t) => kamYol(t, [[44.2, 540, 1040, 1.0], [48.1, 540, 1020, 1.07]]), (ctx, t, u, k) => {
    caddeBul(ctx, 'aksam'); isikli(ctx, g => { fakG(g, 260, 2060, 152, t, 0.3, p => { const q = gc(t, 45.4, 46.0); uzgun(p, [0.7, 0]); p.basEgim = 6 + 2 * Math.sin(t); p.elA = [-0.95, 2.5]; p.elB = ara([1.0, 2.5], [1.42, 0.6], q); p.elTipB = 'acik'; }); kisiG(g, ZEN, 830, 2060, 152, t, 1.4, p => { yuz(p, t > 45.6 ? 'yari' : gz(t), [0.7, 0], 0.5, 0, 0.5); p.basEgim = 8; p.elB = [0.7, 1.35]; }); telefonG(g, 945, 1320, 1.3, 0.1); }, NURI); camDuvar(ctx, 540, 1, t); yakinToz(ctx, t, k, '#ffe0c0', 0.36, 14);
  }, { renk: 'altin', gec: SS }),
  // 18. mezarda bile yan yana gelemeyecek
  plan(47.5, 51.6, (u, t) => kamYol(t, [[47.1, 540, 1040, 1.1], [52.2, 540, 1080, 1.0]]), (ctx, t, u, k) => {
    kabristanB(ctx, t, k, { v: 'gece' }); const n = gc(t, 49.8, 50.6); isikSutun(ctx, 390, 1620, 1300, 0.5 * n, t); isikSutun(ctx, 770, 1620, 1300, 0.5 * n, t); isikli(ctx, g => { mezarSadeY(g, 390, 1610, 0.9); mezarLuksY(g, 770, 1600, 0.8); citY(g, 590, 1500, 1665, 0.74); ark4(g, ESF, 70, 1820, 88, t, 0.4, { basEgim: 8 }); ark4(g, CCE, 198, 1860, 84, t, 1.4, { basEgim: 6 }); ark4(g, GAR, 985, 1850, 88, t, 2.4, { basEgim: -7 }); }, NURI); isikTane(ctx, t, 540, 1500, 22, 1000, 440, 0.4 + 0.6 * n, '#fff2c8'); yakinToz(ctx, t, k, '#dfe6ff', 0.34, 14);
  }, { renk: 'gece', gec: SS }),
  // kapanış: aynı sofrada
  plan(51.6, 57.8, (u, t) => kamYol(t, [[51.1, 540, 1080, 1.0], [57.8, 540, 1075, 1.04]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak' }); isinlar(ctx, 540, 700, 1400, 0.35, t, '#fff0c8'); isikli(ctx, g => { kisiG(g, ESF, 140, 1750, 98, t, 0.4, p => { yuz(p, (t + 2) % 3 < 1.4 ? 'mutlu' : 'acik', [0.3, 0], 0.7, 0, 1); p.basEgim = 4 + 2 * Math.sin(t + 1); }); kisiG(g, ZEN, 590, 1790, 108, t, 1.4, p => { yuz(p, (t + 1) % 3 < 1.6 ? 'mutlu' : 'acik', [-0.5, 0], 0.7, 0, 1); p.basEgim = -5 + 2 * Math.sin(t); p.elA = [-1.35, 0.95]; p.elTipA = 'acik'; p.elB = [0.85, 1.9]; }); fakG(g, 365, 1790, 108, t, 0.3, p => { yuz(p, t % 3 < 1.6 ? 'mutlu' : 'acik', [0.4, 0], 0.7, 0, 1); p.basEgim = 5 + 2 * Math.sin(t + 2); p.elA = [-0.8, 1.9]; p.elB = [0.75, 1.9]; }); masaLY(g, 400, 1440, 330, t); for (const [x, q] of [[185, 1], [350, 1], [510, 1]]) kaseY(g, x, 1390, 0.62, q); cocG(g, CCE, 690, 1880, 112, t, 0.8, p => { yuz(p, 'mutlu', [-0.2, -0.3], 0.8, 0, 1); p.elB = [1.2, 0.3 + 0.15 * Math.sin(t * 5)]; p.elTipB = 'acik'; }); }, NURI); for (const x of [185, 350, 510]) buharY(ctx, x, 1385, 0.45, t + x, 0.9); isikTane(ctx, t, 400, 1500, 12, 900, 300, 0.6, '#fff2d0'); guzYel(ctx, t, 8, 0.9, ['#f8c0d0', '#ffe0e6', '#f2a0b8']); yakinToz(ctx, t, k, '#fff0d0', 0.36, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.7 } }),
];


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
// ---------------------------------------------------------------- GÜNÜMÜZ TONU: temiz, canlı, göz yormayan renkler
function tonDegeri() { return ['#ffc59a', 0.08]; }
function tonla(ctx, s) {                  // [renk, güç]: yumuşak ışık filtresi | sayı: tarihî sepya (geçmişi anlatan sahneler)
  if (Array.isArray(s)) { if (!s[1]) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgba(s[0], s[1]); ctx.fillRect(0, 0, W, H); ctx.restore(); return; }
  if (!(s > 0.01)) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(178,138,88,${s})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(120,84,50,${s * 0.35})`; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function sonKat(ctx, t) {                 // bütün karenin üstünde: ince doku, hafif vinyet, başlık, kapanış yazısı
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.15; ctx.drawImage(DOKU.grein, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.36, W / 2, H * 0.5, H * 0.8); v.addColorStop(0, 'rgba(44,24,52,0)'); v.addColorStop(1, 'rgba(44,24,52,0.34)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (typeof ekKat === 'function') ekKat(ctx, t);
  kapanisYazi(ctx, t); if (t < BASLIK.son) baslik(ctx, t);
}
// açılış başlığı: BASLIK = { satir: [[metin, boy, vurgu?, t0?], ...], y, son }
function baslik(ctx, t) {
  const B = BASLIK, a = 1 - yumusak(aralik(t, B.son - 0.42, B.son - 0.02)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; let y = B.y;
  B.satir.forEach(([m, boy, vur, t0 = 0], i) => { const p = t0 > 0 ? yumusak(aralik(t, t0 - 0.08, t0 + 0.24)) : 1; if (i) y += (boy + B.satir[i - 1][1]) * 0.53; if (p <= 0) return; ctx.save(); ctx.globalAlpha = a * p; ctx.translate(540, y + 16 * (1 - p)); const z = 1 + 0.02 * Math.sin(p * Math.PI) * (t0 > 0 ? 1 : 0); ctx.scale(z, z); ctx.font = `900 ${boy}px ${YAZI_TIPI}`; ctx.shadowColor = 'rgba(30,14,40,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 7; ctx.strokeStyle = '#3d2347'; ctx.lineWidth = boy * 0.19; ctx.strokeText(m, 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = vur ? '#ffd05a' : '#fffaf2'; ctx.fillText(m, 0, 0); ctx.restore(); }); ctx.restore();
}
// ---------------------------------------------------------------- KAPANIŞ: içten bir davet + TAKİP ET düğmesi
// KAP = { t0, y, satir: [[metin, boy, vurgu?], ...], ren: [üst, alt], el: karakter }
const hapYol = (c, w, h) => { c.beginPath(); c.roundRect(-w, -h, 2 * w, 2 * h, h); };
const kapBas = (t, a) => { const u = (t - a) / 0.42; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 1.5; };      // parmağın düğmeye bir dokunuşu
function kapKalp(c, x, y, s, renk, a, don = 0) { if (a <= 0 || s <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(don); c.scale(s, s); c.beginPath(); c.moveTo(0, 0.9); c.bezierCurveTo(-1.5, -0.1, -0.95, -1.05, -0.3, -0.92); c.quadraticCurveTo(-0.06, -0.86, 0, -0.56); c.quadraticCurveTo(0.06, -0.86, 0.3, -0.92); c.bezierCurveTo(0.95, -1.05, 1.5, -0.1, 0, 0.9); c.closePath(); c.fillStyle = renk; c.fill(); c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-0.46, -0.5, 0.18, 0.11, -0.7, 0, 7); c.fill(); c.restore(); }
function kapanisYazi(ctx, t) {
  const K = KAP, t0 = K.t0; if (t < t0) return; ctx.save(); ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const n = K.satir.length, tL = t0 + 0.3 * n + 0.35;
  hale(ctx, 540, K.y + 150, 700, K.gece ? '#241a4c' : '#fff6e4', (K.gece ? 0.5 : 0.44) * yumusak(aralik(t, t0, t0 + 1.4)));
  let y = K.y; K.satir.forEach(([m, boy, vur], i) => {      // kelimeler sırayla, yumuşak bir sıçrayışla gelir
    const W_ = m.split(' '); ctx.font = `900 ${boy}px ${YAZI_TIPI}`; const top = ctx.measureText(m).width, bos = ctx.measureText(' ').width; let x = 540 - top / 2; W_.forEach((k, j) => { const w = ctx.measureText(k).width, d = t0 + 0.3 * i + 0.13 * j, p = aralik(t, d, d + 0.5), e = yumusak(p), z = 0.72 + 0.28 * e + 0.07 * Math.sin(Math.PI * p); if (p > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, e * 1.4); ctx.translate(x + w / 2, y + 30 * (1 - e)); ctx.scale(z, z); ctx.shadowColor = 'rgba(30,14,40,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 7; ctx.strokeStyle = '#3d2347'; ctx.lineWidth = boy * 0.19; ctx.strokeText(k, 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = vur ? '#ffd05a' : '#fffaf2'; ctx.fillText(k, 0, 0); ctx.restore(); } x += w + bos; });
    y += (boy + (K.satir[i + 1] ? K.satir[i + 1][1] : boy)) * 0.54; });
  const k = yumusak(aralik(t, tL, tL + 0.55)), Y = y + 58, D = [tL + 1.15, tL + 1.85], bas = Math.max(kapBas(t, D[0]), kapBas(t, D[1])); if (k <= 0) { ctx.restore(); return; }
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

function kucakla(g, K, p, t, ic, o = {}) {
  const B = p.R * (K.cocuk || 1), q = o.kolB ? Object.assign({}, p, { elB: null }) : p; insanCiz(g, K, q, t); g.save(); g.translate(p.x, p.y); g.rotate(derece(p.egim || 0)); ic(g, B);
  if (o.kolB) kolCiz(g, K, B, 1, p.elB, p.elTipB || 'acik', t, p.elAciB); for (const [x, y, yon, aci] of o.el || []) elCiz(g, K, B, [x * B, y * B], yon, 'acik', t, derece(aci)); g.restore();
}
function kalp(ctx, x, y, s, a, t = 0) { if (a <= 0.01) return; ctx.save(); ctx.translate(x, y); const z = s * (1 + 0.05 * Math.sin(t * 5)); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, z * 5.2, '#ffd08a', 0.62 * a); hale(ctx, 0, 0, z * 2.4, '#ffe6bc', 0.6 * a); ctx.restore(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.moveTo(0, z * 0.95); ctx.bezierCurveTo(-z * 1.5, -z * 0.1, -z * 0.9, -z * 1.15, 0, -z * 0.42); ctx.bezierCurveTo(z * 0.9, -z * 1.15, z * 1.5, -z * 0.1, 0, z * 0.95); const g = ctx.createLinearGradient(0, -z, 0, z); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#ffb9a8'); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
const bagdas = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { bagdas: true }; return p; };
// ---------------------------------------------------------------- renk tonu, kâğıt dokusu, başlık, işaret numarası
function dokulariHazirla() {
  const r = rastgele(91), c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'), im = g.createImageData(540, 960); for (let i = 0; i < im.data.length; i += 4) { const v = 117 + r() * 22; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0);
  const l = document.createElement('canvas'); l.width = 540; l.height = 960; const lg = l.getContext('2d'), r2 = rastgele(17); for (let i = 0; i < 300; i++) { const x = r2() * 540, y = r2() * 960, s = 6 + r2() * 50; lg.fillStyle = r2() < 0.5 ? `rgba(255,255,255,${0.03 + r2() * 0.06})` : `rgba(0,0,0,${0.03 + r2() * 0.06})`; lg.beginPath(); lg.ellipse(x, y, s, s * (0.6 + r2() * 0.6), r2() * 3, 0, 7); lg.fill(); } g.filter = 'blur(5px)'; g.drawImage(l, 0, 0); g.filter = 'none'; DOKU.grein = c;
}
// ---------------------------------------------------------------- TARİHÎ TON: eskitilmiş sepya dünya; zümrüt torba ve altınlar renklidir
let KAGIT = null, this_el = null;
// ---------------------------------------------------------------- ortak yardımcılar
let OF = null, OFC = null, OF2 = null, OF2C = null;
function katman(ctx, ciz, sonra) { if (!OF) { OF = document.createElement('canvas'); OF.width = W; OF.height = H; OFC = OF.getContext('2d'); } const m = ctx.getTransform(); OFC.setTransform(1, 0, 0, 1, 0, 0); OFC.globalCompositeOperation = 'source-over'; OFC.globalAlpha = 1; OFC.clearRect(0, 0, W, H); OFC.setTransform(m); ciz(OFC); OFC.setTransform(1, 0, 0, 1, 0, 0); sonra(OFC); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(OF, 0, 0); ctx.restore(); }
// figürlere sahnenin ışığı: bir yandan sıcak ışık, öbür yandan yumuşak gölge
function isikli(ctx, ciz, o = {}) {
  katman(ctx, ciz, g => { g.globalCompositeOperation = 'source-atop'; const sol = o.sol, gr = g.createLinearGradient(sol ? 0 : W, 0, sol ? W : 0, H * 0.35); gr.addColorStop(0, rgba(o.isik || '#ffd68c', o.a === undefined ? 0.26 : o.a)); gr.addColorStop(0.5, rgba(o.isik || '#ffd68c', 0)); gr.addColorStop(0.55, rgba(o.golge || '#4a3040', 0)); gr.addColorStop(1, rgba(o.golge || '#4a3040', o.b === undefined ? 0.26 : o.b)); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
}
const plan = (a, b, kam, ciz, o = {}) => Object.assign({ a, b, kam, ciz }, o);
const gc = (t, a, b) => yumusak(aralik(t, a, b));
function dur(x, zemin, R, t, faz, c = 1) { const p = kisi(x, zemin, R, t, faz, c); p.y = zemin - 5.86 * R * c; p.agiz = { acik: 0, gulum: 0.4 }; p.elTipA = p.elTipB = 'yumruk'; p.elA = [-1.05, 2.9]; p.elB = [1.05, 2.9]; return p; }
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const kolBoya = (g, n, w, r, lw) => { g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = w + lw * 2; g.beginPath(); g.moveTo(...n[0]); g.quadraticCurveTo(...n[1], ...n[2]); g.stroke(); g.strokeStyle = r; g.lineWidth = w; g.stroke(); };
const BASLIK = { satir: [['Anadır', 120], ['Ana', 176, 1]], y: 150, son: 2.4 };
const KAP = { t0: 59.5, y: 300, satir: [['Kalbine dokunduysa', 98], ['yanımızda kal', 124, 1]], ren: ['#ff8a92', '#ee4a72'], el: 'babaH' };

const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const deger = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; return kar(L[i][1], L[i + 1][1], yumusak(aralik(t, L[i][0], L[i + 1][0]))); };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);
const isikHale = (ctx, x, y, r, a, renk = '#fff0c4') => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, renk, a); ctx.restore(); };
const GUN = { sol: true, a: 0.2, b: 0.12, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.22, b: 0.32, isik: '#ffc98a', golge: '#262454' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.45, 820, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#ffdca8');
const AN = KARAKTER.anaH, HM = KARAKTER.hemsireM, DR = KARAKTER.doktorM, BB = KARAKTER.babaH, TY = KARAKTER.teyzeH;
const LMB = { sol: true, a: 0.2, b: 0.2, isik: '#ffdca4', golge: '#2c2a5c' };
const TOZ_H = (ctx, t) => havadaToz(ctx, t, 18, 0.45, '#ffe2b0');
// yataktaki ana: uyur gibi, gözleri kapalı; (x, y) başın ortası
function anaYatak(g, t, o = {}) { const R = o.R || 112, x = o.x === undefined ? 540 : o.x, y = o.y || 880; yatakArka(g, x, y); const p = dur(x, 0, R, t, 0.4); p.y = y + 1.3 * R; yuz(p, 'kapali', [0, 0], 0.4, 0, 0.14); p.basEgim = o.bas || 0; p.don = o.don || 0; p.elA = p.elB = null; insanCiz(g, AN, p, t); yatakOn(g, x, y, '#9cc4d6', '#e8f3f4', o.nef || 0); return p; }
// yanağa sokulmuş yavru: s 0 → biraz ötede, 1 → yanak yanağa
const YVR = { R: 58 };
function yavruYanak(g, t, o = {}) { const s = o.s === undefined ? 1 : o.s, x = (o.x === undefined ? 540 : o.x) + kar(212, 166, s) + (o.dx || 0), y = (o.y || 880) + kar(66, 44, s) + (o.dy || 0), tut = o.tut || 0, e = o.uz || 0; yavruCiz(g, x, y, YVR.R, -0.4 - 0.08 * s, t, { agla: o.agla || 0, el: [[kar(-0.75, -1.5, e), kar(1.3, 0.62, e) + 0.05 * Math.sin(t * 3), kar(-0.4, -1.0, e), tut], [0.62, 1.5 + 0.04 * Math.sin(t * 2.6), 0.3, 0.6]] }); return [x, y]; }
// hemşirenin kucağında yavru
function kucakYavru(g, K, x, zemin, R, t, o = {}) { const p = dur(x, zemin, R, t, o.faz || 1.7); yuz(p, o.goz || 'acik', o.bak || [-0.1, 0.8], 0.5, -0.4, o.gulum === undefined ? 0.1 : o.gulum); p.basEgim = o.bas || 6; p.egim = o.egim || 0; el(p, [0.72, 2.24], [-0.36, 2.3], 74, -70); nefes(p, t); if (!o.bos) kucakla(g, K, p, t, (c, B) => yavruCiz(c, -0.66 * B, 1.36 * B + 2 * Math.sin(t * 2), 0.5 * B, -1.12, t, { agla: o.agla || 0, el: [[0.3, 1.24, 0.1, 0.5, 1]] }), { el: [[0.72, 2.24, -1, 74], [-0.36, 2.3, 1, -70]] }); else insanCiz(g, K, p, t); return p; }
// üzgün duruş
const uzgunD = (p, bak, egik = 0.6, gul = -0.35) => yuz(p, 'yari', bak, 0.8, -egik, gul);
const yasAk = (g, K, p, t, t0, ara = 1.5, sur = 1.7, b = 1) => { for (const [yan, f] of [[-1, 0], [1, 0.55]]) for (let i = 0; i < 6; i++) { const u = (t - t0 - f - i * ara) / sur; if (u > 0 && u < 1.35) gozYasi(g, K, p, yan, u, b); } };
// yatağın olduğu oda, ana ve isteğe bağlı yavru
function odada(ctx, t, o, once, sonra) { hastaneOda(ctx, t, 1); isikli(ctx, g => { if (once) once(g); const p = anaYatak(g, t, o); if (sonra) sonra(g, p); }, LMB); }

const CEKIMLER = [
  // "Hastanede bir ana doğum yapıyor,"
  plan(0, 2.6, KM(540, 905, 1.0, 960, { zoom: 0.07, dy: 24 }), (ctx, t) => { hastaneDisM(ctx, t, 1); hale(ctx, 540, 470, 190 + 12 * Math.sin(t * 2), '#ff9aa6', 0.35); }, { on: (ctx, t) => havadaToz(ctx, t, 16, 0.4, '#ffe2b0') }),
  // "doğumdan hemen sonra"  (hemşirenin kucağında yenidoğan)
  plan(2.6, 5.16, (u, t) => kamYol(t, [[2.2, 530, 1010, 1.5], [5.5, 512, 1050, 1.76]]), (ctx, t) => {
    hastaneBul(ctx, t, 1); isikli(ctx, g => { kucakYavru(g, HM, 540, 1720, 128, t, { agla: 0.75, gulum: 0.7, bak: [-0.2, 0.85] }); }, LMB); isikHale(ctx, 470, 1130, 330, 0.35, '#ffe2b4');
  }, { gec: { tip: 'sis', s: 0.9 }, on: TOZ_H }),
  // "ana vefat ediyor."  (nabız çizgisi düzleşir, ışık söner; ana uyur gibi)
  plan(5.16, 9.05, (u, t) => kamYol(t, [[4.8, 540, 985, 1.0], [7.4, 540, 965, 1.05], [9.5, 536, 955, 1.09]]), (ctx, t) => {
    const d = gc(t, 6.3, 7.1); odada(ctx, t, { x: 520, nef: 5 * Math.sin(t * 2.2) * (1 - d), bas: 5 * d }, g => { serumAski(g, 890, 1500, 940, t * (1 - d)); monitorM(g, 122, 840, 0.8, t, d); const p = dur(964, 1640, 104, t, 0.4); uzgunD(p, [-0.7, 0.55], 0.6 * d, -0.3); p.don = -0.24; p.basEgim = -5 + 12 * d; el(p, [-0.32, 1.95], [0.34, 1.85], 42, -46); nefes(p, t); insanCiz(g, DR, p, t); }); ortuRenk(ctx, '#1c2350', 0.24 * d);
    isikHale(ctx, 520, 880, 420, 0.3 * d, '#fff0d0');
  }, { gec: { tip: 'isik', s: 1.0, p: [540, 900], o: 0.35 }, on: (ctx, t) => { TOZ_H(ctx, t); if (t > 6.6) yaprakYagmuru(ctx, t, 6); } }),
  // "Vefat eden ananın kokusunu yavru duysun diye,"
  plan(9.05, 14.25, (u, t) => kamYol(t, [[8.6, 470, 955, 1.14], [11.2, 560, 965, 1.08], [14.7, 640, 985, 1.14]]), (ctx, t) => {
    const a = gc(t, 10.6, 11.6); odada(ctx, t, { x: 350, bas: 5 }, g => { golge(g, 880, 1650, 150, 0.3); kucakYavru(g, HM, 880, 1640, 108, t, { bak: [-0.6, 0.6], bas: 4, gulum: -0.1 }); }); isikHale(ctx, 350, 880, 330, 0.35, '#fff0d0'); kokuYolu(ctx, [420, 850], [812, 1085], t, a, -120);
  }, { gec: { tip: 'sis', s: 1.0 }, on: TOZ_H }),
  // "o yavruyu, yeni dünyaya gelmiş"
  plan(14.25, 18.45, (u, t) => kamYol(t, [[13.8, 540, 1010, 1.24], [18.9, 530, 1010, 1.38]]), (ctx, t) => {
    hastaneBul(ctx, t, 1, 13, 560, 880, 1.2); hale(ctx, 540, 1000, 560, '#ffe2b0', 0.3); isikli(ctx, g => { yavruCiz(g, 540, 850, 150, -0.12 + 0.04 * Math.sin(t * 1.2), t, { agla: 0, el: [[-0.62, 1.34 + 0.05 * Math.sin(t * 2.2), 0.2, 0.7 + 0.3 * Math.sin(t * 1.6)], [0.6, 1.4 + 0.05 * Math.sin(t * 2.2 + 1), -0.2, 0.8]] }); kolBoya(g, [[-120, 1640], [150, 1560], [360, 1330]], 118, HM.ust.renk); kolBoya(g, [[1200, 1640], [930, 1560], [724, 1330]], 118, HM.ust.renk); elCiz(g, HM, 150, [372, 1290], 1, 'acik', t, 0.9); elCiz(g, HM, 150, [712, 1290], -1, 'acik', t, -0.9); }, LMB);
  }, { gec: { tip: 'sis', s: 0.9 }, on: (ctx, t) => { TOZ_H(ctx, t); } }),
  // "o yavruyu anasının yanına getirdiler."
  plan(18.45, 22.1, (u, t) => kamYol(t, [[18, 610, 980, 1.06], [20.6, 590, 955, 1.14], [22.6, 580, 945, 1.2]]), (ctx, t) => {
    const v = yumusak(aralik(t, 18.8, 20.9)); odada(ctx, t, { x: 430, bas: 5 }, g => { golge(g, 930, 1650, 150, 0.3); }, g => { const x = kar(842, 634, v), y = kar(1016, 930, v), H = kar(930, 880, v), p = dur(H, 1640, 108, t, 1.7); uzgunD(p, [-0.6, 0.7], 0.4, -0.05); p.egim = -7 * v; p.don = -0.24; p.basEgim = -6 * v; const X = x, Y = y; el(p, hedef(p, 1, X - 36, Y + 116), hedef(p, 1, X + 92, Y + 104), 40, -30); nefes(p, t); insanCiz(g, HM, p, t); yavruCiz(g, X, Y, 58, kar(-0.9, -0.46, v), t, { agla: 0.25, el: [[-0.75, 1.3, -0.4, 0.4]] }); elCiz(g, HM, 108, [X + 84, Y + 112], -1, 'acik', t, -0.7); });
    isikHale(ctx, 480, 900, 380, 0.3, '#fff0d0');
  }, { gec: { tip: 'sis', s: 0.9 }, on: TOZ_H }),
  // "Ve birçok kamera buna şahitlik yapıyor."
  plan(22.1, 25.7, (u, t) => kamYol(t, [[21.7, 540, 985, 1.0], [26.1, 540, 965, 1.12]]), (ctx, t) => {
    odada(ctx, t, { bas: 5 }, null, g => yavruYanak(g, t, { s: 0.6, agla: 0.2, uz: 0.5 })); isikHale(ctx, 560, 890, 380, 0.3, '#fff0d0');
    isikli(ctx, g => { for (const [K, x, yn, z] of [[TY, 60, 1, 1690], [BB, 1030, -1, 1700]]) { golge(g, x, 1900, 170, 0.3); const h = [yn * 1.5, 0.35 + 0.03 * Math.sin(t * 2 + x)], p = { x, zemin: 1960, R: 132, har: 0, faz: x, egim: yn * 2, elA: [-1.3, 2.6], elB: [1.3, 2.6], elOn: h, elArka: [-yn * 1.2, 2.6] }; if (yn > 0) p.elB = h; else p.elA = h; arkaKisi(g, K, p, t); const X = x + h[0] * 132, Y = 1960 - 5.86 * 132 + h[1] * 132; g.save(); g.translate(X + yn * 8, Y - 96); g.rotate(yn * 0.05); kut(g, -74, -130, 148, 252, 20, '#3a3f5a', 5, KONTUR); g.beginPath(); g.roundRect(-62, -114, 124, 218, 8); g.clip(); g.scale(0.2, 0.2); g.translate(-590, -960); hastaneOda(g, t, 1); anaYatak(g, t, { bas: 5 }); yavruYanak(g, t, { s: 0.6, agla: 0.2, uz: 0.5 }); g.restore(); elCiz(g, K, 132, [X, Y + 10], yn, 'yumruk', t, 0); } }, LMB);
  }, { gec: { tip: 'sis', s: 0.9 }, on: (ctx, t) => { TOZ_H(ctx, t); vizor(ctx, t, gc(t, 22.5, 23.1) * (1 - gc(t, 25.2, 25.6))); } }),
  // "Birçok insan şahittir bu meseleye."
  plan(25.7, 28.4, (u, t) => kamYol(t, [[25.3, 520, 1010, 1.06], [28.8, 570, 1005, 1.16]]), (ctx, t) => {
    hastaneBul(ctx, t, 1); const kisiler = [[TY, 186, 1600, 104, 1.4, 1], [HM, 906, 1600, 104, 2.3, 2], [DR, 400, 1680, 112, 0.7, 3], [BB, 690, 1690, 114, 0.2, 4]];
    isikli(ctx, g => { for (const [K, x, z, R, f, no] of kisiler) { golge(g, x, z + 6, 130, 0.3); const p = dur(x, z, R, t, f); uzgunD(p, [(560 - x) / 700, 0.7], 0.75, -0.4); p.basEgim = (x < 540 ? 1 : -1) * 5 + 1.5 * Math.sin(t * 1.4 + f); if (no === 1) el(p, [-0.4, 2.2], [0.24, 0.62], 30, -30); else if (no === 4) el(p, [-1.05, 2.9], [0.24, 1.74], 0, -62); else el(p, [-0.32, 1.95], [0.34, 1.85], 42, -46); nefes(p, t); insanCiz(g, K, p, t); if (no === 4 || no === 1) yasAk(g, K, p, t, 25.6 + 0.4 * f, 1.4, 1.7, 0.9); } }, LMB);
  }, { gec: { tip: 'sis', s: 0.8 }, on: TOZ_H }),
  // "O yeni doğmuş yavru,"
  plan(28.4, 30.78, (u, t) => kamYol(t, [[28, 640, 930, 1.6], [31.2, 632, 925, 1.74]]), (ctx, t) => {
    odada(ctx, t, { bas: 5 }, null, g => yavruYanak(g, t, { s: 0.25 + 0.1 * Math.sin(t * 1.4), agla: 0.12, uz: 0.35 + 0.2 * Math.sin(t * 2) })); isikHale(ctx, 640, 920, 300, 0.32, '#fff0d0');
  }, { gec: { tip: 'sis', s: 0.8 }, on: TOZ_H }),
  // "o ölmüş anasının yüzüne yapışıyor,"
  plan(30.78, 34.42, (u, t) => kamYol(t, [[30.4, 600, 930, 1.7], [33.2, 580, 915, 1.98], [34.8, 578, 912, 2.02]]), (ctx, t) => {
    const s = yumusak(aralik(t, 32.0, 33.6)); odada(ctx, t, { bas: 5 - 2 * s }, null, g => yavruYanak(g, t, { s: 0.25 + 0.85 * s, uz: 0.35 + 0.65 * s, tut: s })); isikHale(ctx, 610, 900, 320, 0.3 + 0.16 * s, '#fff0d0');
  }, { gec: { tip: 'sis', s: 0.8 }, on: TOZ_H }),
  // "o elleriyle anasından tutunuyor."
  plan(34.42, 38.4, (u, t) => kamYol(t, [[34, 612, 934, 2.5], [38.8, 604, 926, 2.86]]), (ctx, t) => {
    const k = 0.7 + 0.3 * Math.sin(t * 2.4); odada(ctx, t, { bas: 3 }, null, g => yavruYanak(g, t, { s: 1.1, uz: 1, tut: k, dy: 1.5 * Math.sin(t * 2.2) })); isikHale(ctx, 600, 920, 200, 0.4, '#fff0d0');
  }, { gec: { tip: 'sis', s: 0.9 }, on: TOZ_H }),
  // "Ayırmaya çalışıyorlar ama zordur."
  plan(38.4, 41.5, (u, t) => kamYol(t, [[38, 600, 945, 1.6], [41.9, 596, 940, 1.7]]), (ctx, t) => {
    const g1 = yumusak(aralik(t, 38.2, 39.3)), c = Math.sin(Math.PI * aralik(t, 39.2, 40.5)), b = yumusak(aralik(t, 40.6, 41.5)), dx = 20 * c + 2.5 * c * Math.sin(t * 16);
    odada(ctx, t, { bas: 3 + 2 * c }, null, g => { const [X, Y] = yavruYanak(g, t, { s: 1.1, uz: 1, tut: 1, dx, dy: 6 * c, agla: 0.3 + 0.7 * g1 * (0.6 + 0.4 * c) }), q = g1 - 0.62 * b; for (const [ox, oy, sx, sy, yn, aci] of [[96, -14, 1180, 760, -1, -0.5], [104, 118, 1160, 1260, -1, -0.2]]) { const x = kar(sx, X + ox, q), y = kar(sy, Y + oy, q); kolBoya(g, [[sx + 60, sy + 60], [(sx + x) / 2 + 40, (sy + y) / 2 + 40], [x + 22, y + 6]], 66, HM.ust.renk); elCiz(g, HM, 96, [x, y], yn, 'acik', t, aci); } }); isikHale(ctx, 600, 910, 300, 0.32, '#fff0d0');
  }, { gec: { tip: 'sis', s: 0.8 }, on: TOZ_H }),
  // "Ve hıçkıra hıçkıra yavru ağlıyor"
  plan(41.5, 44.14, (u, t) => kamYol(t, [[41.1, 690, 930, 2.3], [44.5, 684, 926, 2.56]]), (ctx, t) => {
    odada(ctx, t, { bas: 3 }, null, g => yavruYanak(g, t, { s: 1.1, uz: 1, tut: 1, agla: 1, dy: 2 * Math.sin(t * 6) })); isikHale(ctx, 690, 920, 240, 0.3, '#fff0d0');
  }, { gec: { tip: 'sis', s: 0.7 }, on: TOZ_H }),
  // "ama bir şey daha oluyor."  (yanındakiler donakalır)
  plan(44.14, 46.95, (u, t) => kamYol(t, [[43.7, 540, 1000, 1.2], [47.3, 540, 985, 1.36]]), (ctx, t) => {
    const s = gc(t, 45.0, 45.4); hastaneBul(ctx, t, 1); isikli(ctx, g => { golge(g, 330, 1650, 130, 0.3); const p = dur(330, 1650, 114, t, 0.4); yuz(p, s > 0.5 ? 'genis' : 'yari', [0.4, 0.7], 0.9, -0.5, -0.2); p.agiz.acik = 0.22 * s; p.don = 0.16; p.basEgim = 5; el(p, [-1.05, 2.9], [kar(0.24, 0.3, s), 1.74], 0, -62); nefes(p, t); insanCiz(g, BB, p, t); golge(g, 750, 1640, 130, 0.3); const h = dur(750, 1640, 110, t, 1.7); yuz(h, s > 0.5 ? 'genis' : 'acik', [-0.4, 0.7], 0.9, -0.4, -0.2); h.don = -0.16; h.basEgim = -4; el(h, [kar(-0.4, -0.1, s), kar(2.0, -0.28, s)], [0.5, 2.1], 30, -40); nefes(h, t); insanCiz(g, HM, h, t); }, LMB); isikHale(ctx, 540, 1560, 620, 0.35 * s, '#ffe9c4');
  }, { gec: { tip: 'sis', s: 0.8 }, on: TOZ_H }),
  // "Ağlayan yavru ama bir taraftan da ölen ana,"
  plan(46.95, 51.0, (u, t) => kamYol(t, [[46.5, 640, 930, 1.8], [49.4, 596, 920, 1.76], [51.4, 556, 910, 1.9]]), (ctx, t) => {
    odada(ctx, t, { bas: 3 }, null, (g, p) => { yasAk(g, AN, p, t, 49.6, 1.5, 1.9); yavruYanak(g, t, { s: 1.1, uz: 1, tut: 1, agla: 0.9 }); }); isikHale(ctx, 590, 900, 320, 0.34, '#fff0d0');
  }, { gec: { tip: 'sis', s: 0.9 }, on: TOZ_H }),
  // "ananın da gözlerinden yaşlar boşanıyor."
  plan(51.0, 55.4, (u, t) => kamYol(t, [[50.6, 548, 896, 2.5], [55.8, 550, 900, 2.9]]), (ctx, t) => {
    odada(ctx, t, { bas: 3 }, null, (g, p) => { yasAk(g, AN, p, t, 50.6, 0.95, 1.9); yavruYanak(g, t, { s: 1.1, uz: 1, tut: 1, agla: 0.5 }); }); isikHale(ctx, 540, 890, 220, 0.36, '#fff0d0');
  }, { gec: { tip: 'sis', s: 0.9 }, on: TOZ_H }),
  // "Anadır ana."
  plan(55.4, 58.6, (u, t) => kamYol(t, [[55, 570, 930, 1.5], [59, 560, 950, 1.16]]), (ctx, t) => {
    const a = gc(t, 55.8, 57.2); odada(ctx, t, { bas: 3 }, null, (g, p) => { yasAk(g, AN, p, t, 53.4, 1.4, 1.9, 0.8); yavruYanak(g, t, { s: 1.1, uz: 1, tut: 1, agla: 0.25 * (1 - a) }); }); isikHale(ctx, 600, 890, 460, 0.3 + 0.24 * a, '#fff0d0'); kalp(ctx, 600, 660 - 24 * a, 44, a, t);
  }, { gec: { tip: 'isik', s: 1.0, p: [540, 900], o: 0.35 }, on: (ctx, t) => { TOZ_H(ctx, t); yaprakYagmuru(ctx, t, 10); } }),
  // kapanış: yıldızlı tepede baba ve yavrusu
  plan(58.6, 64.8, KM(540, 985, 1.0, 960, { zoom: 0.05, dy: -14 }), (ctx, t) => {
    geceTepeM(ctx, t); isikHale(ctx, 540, 1240, 460, 0.4, '#ffe6b8');
    isikli(ctx, g => { golge(g, 540, 1690, 200, 0.3); kucakYavru(g, BB, 540, 1690, 110, t, { goz: Math.sin(t * 0.9) > -0.3 ? 'mutlu' : 'acik', gulum: 0.9, bak: [-0.2, 0.8], bas: 6 + Math.sin(t * 1.3) }); }, GEC);
  }, { gec: { tip: 'isik', s: 1.2, p: [540, 800], o: 0.35 }, on: (ctx, t) => { havadaToz(ctx, t, 22, 0.6, '#ffe2b0'); } }),
];


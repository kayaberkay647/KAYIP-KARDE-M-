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

const kolsuz = (ctx, K, p, t) => insanCiz(ctx, K, Object.assign({}, p, { elA: null, elB: null }), t);
const kollar = (ctx, K, p, t) => { const B = p.R * (K.cocuk || 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0)); kolCiz(ctx, K, B, -1, p.elA, p.elTipA || 'acik', t, p.elAciA, p.esyaA); kolCiz(ctx, K, B, 1, p.elB, p.elTipB || 'acik', t, p.elAciB, p.esyaB); ctx.restore(); };
const huzur = (p, g = 0.9) => { p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.5, kiz: 0 }; p.agiz = { acik: 0, gulum: g * 0.72, genis: 0.25 }; };
function kalp(ctx, x, y, s, a, t = 0) { if (a <= 0.01) return; ctx.save(); ctx.translate(x, y); const z = s * (1 + 0.05 * Math.sin(t * 5)); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, z * 5.2, '#ffd08a', 0.62 * a); hale(ctx, 0, 0, z * 2.4, '#ffe6bc', 0.6 * a); ctx.restore(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.moveTo(0, z * 0.95); ctx.bezierCurveTo(-z * 1.5, -z * 0.1, -z * 0.9, -z * 1.15, 0, -z * 0.42); ctx.bezierCurveTo(z * 0.9, -z * 1.15, z * 1.5, -z * 0.1, 0, z * 0.95); const g = ctx.createLinearGradient(0, -z, 0, z); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#ffb9a8'); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
const bagdas = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { bagdas: true }; return p; };
const otur = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 5.3 * R * c; p.bacak = { oturma: true }; return p; };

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
// yakın plan: başın ortası (x, y)
const bust = (x, y, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = y + R + 0.3 * R * c; return p; };
const cokmus = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.3 * R * c; p.bacak = { diz: true }; return p; };
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const dua = (p, k = 0) => { p.elA = [-0.5, 1.0 + k]; p.elB = [0.5, 1.0 + k]; p.dirA = [-1.36, 1.86 + k * 0.5]; p.dirB = [1.36, 1.86 + k * 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(16); p.elAciB = derece(-16); return p; };   // avuçlar göğe açık
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const elde = (x, y, s, o = {}) => (g, B) => torbaCiz(g, x * B, y * B, s * B / 100, o);
const BASLIK = { satir: [['Yatmadan Önce', 116], ['4 Şey', 190, 1]], y: 150, son: 3.4 };
const KAP = { t0: 100.9, y: 290, satir: [['Gönlü huzur arayan', 100], ['kalpler burada', 124, 1]], ren: ['#7fa8f0', '#5a6fd0'], el: 'gencY' };

// Anlatıcı görünmez. Peygamber Efendimiz ve melek hiçbir şekilde çizilmez, yalnız yumuşak bir ışık görünür; sahabeler yalnız arkadan görünür. Ağızlar anlatım boyunca kapalıdır.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.04 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const isikHale = (ctx, x, y, r, a, renk = '#fff0c4') => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, renk, a); ctx.restore(); };
const kararti = (ctx, a, renk = '20,14,34') => { if (a <= 0.005) return; ctx.fillStyle = `rgba(${renk},${a})`; ctx.fillRect(-400, -300, 1900, 2600); };
const GUN = { sol: true, a: 0.2, b: 0.12, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.2, b: 0.28, isik: '#ffdca8', golge: '#1c2450' }, AKS = { sol: false, a: 0.24, b: 0.16, isik: '#ffd9a0', golge: '#4a3060' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.4, 820, '#fff0c8'); havadaToz(ctx, t, 22, 0.55); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#ffe0ac'), TOZ = (ctx, t) => havadaToz(ctx, t, 30, 0.7, '#fff0c0');
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);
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
const GY = KARAKTER.gencY, GD = KARAKTER.gencG, DO = KARAKTER.dostY, SA = KARAKTER.sahabeA, SO = KARAKTER.sahabeO, SB = KARAKTER.sahabeB;
const YOR1 = '#8fb4e2', YOR2 = '#e6eef9', YTX = 660, YTZ = 1560, YTW = 900;
const uyur = (g, t, gul = 0.7) => { yatakS(g, YTX, YTZ, YTW); uyuyanY(g, GY, YTX, YTZ, YTW, 112, t, YOR1, YOR2, gul); };
// yatağın kenarında oturY genç
const oturY = (g, t, x, R, f = 0.4) => { const p = otur(x, YTZ + 40, R, t, f); nefes(p, t, 1.4); return p; };

let hareTut = [540, 1000];
const CEKIMLER = [
  // 1. "Gece yatmadan önce şu dört şeyi mutlaka her gece yap kardeşim."
  plan(0, 4.0, KM(540, 1000, 1.0, 960, { zoom: 0.06 }), (ctx, t) => {
    odaY(ctx, t); isikHale(ctx, 540, 1200, 560, 0.35, '#ffcf8a'); isikli(ctx, g => { yatakS(g, YTX, YTZ, YTW); battaniye(g, 640, 1096, YTZ - 262, YTZ - 128, 4, YOR1, YOR2); golge(g, 470, 1640, 170, 0.34); const e = gc(t, 0.2, 1.0) * (1 - gc(t, 1.7, 2.5)), p = dur(470, 1634, 108, t, 0.4); yuz(p, e > 0.5 ? 'kapali' : 'acik', [0, -0.3], 0.6, 0, 0.6); p.basEgim = -7 * e + 1.4 * Math.sin(t); p.elA = ara([-0.95, 2.6], [-1.5, -1.5], e); p.elB = ara([0.95, 2.6], [1.5, -1.5], e); nefes(p, t, 1.4); insanCiz(g, GY, p, t); }, GEC);
    [0, 1, 2, 3].forEach(i => simgeY(ctx, 168 + i * 248, 620 + (i === 1 || i === 2 ? -34 : 0), 84, i, gc(t, 1.3 + i * 0.3, 1.8 + i * 0.3), t, 0.5));
  }, { gece: 1, ton: 0, on: HAVA_N }),
  // 2. "Birincisi, yatmadan önce güzelce bir abdestini mutlaka al."
  plan(4.0, 8.1, KM(540, 1000, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    banyoY(ctx, t); const e = Math.sin(t * 5); isikli(ctx, g => { const p = bust(500, 830, 128, t, 0.4); yuz(p, 'yari', [0.1, 0.9], 0.6, 0, 0.75); p.basEgim = 3 + 1.4 * Math.sin(t); p.elA = hedef(p, 1, 520 + 9 * e, 1224); p.elB = hedef(p, 1, 620 + 9 * e, 1230 - 6 * e); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(74); p.elAciB = derece(-74); nefes(p, t); insanCiz(g, GY, p, t); }, GUN);
    muslukY(ctx, 730, 1330, 1.0); suY(ctx, t, 580, 1145, 1222, 11, 1, 1); suY(ctx, t, 580, 1250, 1336, 7, 0.8, 0); lavaboY(ctx, 540, 1330, 1.1); muslukY(ctx, 730, 1330, 1.0); rozetY(ctx, t, 4.2, 8.0, 1, 0);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 3. "Peygamberimiz (a.s.m.) diyor ki"  (yeşil kubbe)
  plan(8.1, 9.96, KM(540, 900, 1.02, 960, { zoom: 0.05 }), (ctx, t) => { safak(ctx, t); }, { ton: 0, gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 4. "Kul güzelce abdestini aldığında"  (yüzünden süzülen damlalar nura döner)
  plan(9.96, 12.56, KM(540, 960, 1.1, 960, { zoom: 0.07 }), (ctx, t) => {
    banyoY(ctx, t); const k = gc(t, 10.6, 11.8); isikHale(ctx, 540, 860, 520, 0.55 * k); isikli(ctx, g => { const p = bust(540, 860, 156, t, 0.4); yuz(p, 'kapali', [0, 0], 0.6, 0, 0.8); p.basEgim = 1.6 * Math.sin(t * 1.2); const e = 1 - gc(t, 10.8, 11.6); p.elA = ara([-0.75, 1.75], [-0.62, -0.62], e); p.elB = ara([0.75, 1.75], [0.62, -0.62], e); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(kar(40, 6, e)); p.elAciB = derece(kar(-40, -6, e)); nefes(p, t, 1.6); insanCiz(g, GY, p, t); for (let i = 0; i < 7; i++) { const v = (t * 0.55 + i * 0.37) % 1, x = 540 + [-96, 88, -40, 60, -112, 108, 6][i], y = 640 + 250 * v; g.save(); g.globalAlpha = Math.sin(Math.PI * v); damlaY(g, x, y, 11); g.restore(); } }, GUN); isikTane(ctx, t, 540, 960, 16, 520, 210, k);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 5. "yatağa girip uyuduğunda, Cenâb-ı Hak onun yanına bir melek yaratır."
  plan(12.56, 16.64, (u, t) => kamYol(t, [[12.2, 540, 1060, 1.0], [14.2, 560, 1050, 1.04], [17.0, 580, 1000, 1.08]]), (ctx, t) => {
    odaY(ctx, t); const k = yumusak(aralik(t, 14.1, 15.9)); isikli(ctx, g => uyur(g, t), GEC); gokIsin(ctx, t, 0.5 * k); melekNur(ctx, t, 760, kar(260, 990, k), 1.35, gc(t, 14.0, 14.8)); isikHale(ctx, 420, 1300, 420, 0.4 * k, '#ffe6b0');
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 6. "O melek, kulu uyanıncaya kadar bekler ve uyanınca"  (gece boyunca bekleyen ışık, ağaran sabah)
  plan(16.64, 19.9, (u, t) => kamYol(t, [[16.2, 540, 1040, 1.08], [20.4, 500, 1070, 1.18]]), (ctx, t) => {
    const s = yumusak(aralik(t, 17.4, 19.5)); odaY(ctx, t, s); isikli(ctx, g => uyur(g, t, 0.7), { sol: false, a: 0.2, b: kar(0.28, 0.12, s), isik: '#ffdca8', golge: '#1c2450' }); melekNur(ctx, t, 760, 990 + 10 * Math.sin(t * 1.2), 1.35, 1 - 0.25 * s); isikHale(ctx, 420, 1300, 420, 0.4, '#ffe6b0');
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 7. "ellerini açar, Rabbine şöyle niyaz eder: 'Yâ Rabbi, bu kulunu bağışla, günahlarını affet;'"  (yükselen ışık)
  plan(19.9, 25.12, (u, t) => kamYol(t, [[19.5, 540, 1120, 1.0], [22.2, 540, 1000, 1.0], [25.6, 540, 900, 1.05]]), (ctx, t) => {
    gokler(ctx, t, { v: kar(0.15, 0.85, yumusak(aralik(t, 20.4, 24.6))) }); const k = yumusak(aralik(t, 19.8, 22.2)), y = kar(1300, 900, k); gokIsin(ctx, t, 0.35 + 0.65 * gc(t, 22.2, 23.6)); melekNur(ctx, t, 540, y, 1.5, 1); for (let i = 0; i < 9; i++) { const v = sinirla(aralik(t, 22.4 + i * 0.22, 23.7 + i * 0.22)), A = i * 0.7 + 0.3, r = 330 + 40 * (i % 3), X = 540 + r * Math.cos(A), Y = 960 + 0.8 * r * Math.sin(A) - 260 * v * v; if (v >= 1) continue; ctx.save(); ctx.globalAlpha = gc(t, 20.6, 21.6) * (1 - v * v); hale(ctx, X, Y, 74 + 14 * Math.sin(i * 2), hexKar('#3a3068', '#ffe6a0', v), 0.85); ctx.restore(); parilti(ctx, X, Y, 30, Math.sin(Math.PI * v), '#ffe6a0'); } isikTane(ctx, t, 540, 1300, 26, 1100, 380, 0.9);
  }, { ton: 0, gec: { tip: 'sis', s: 0.7 } }),
  // 8. "çünkü o abdestli bir şekilde uyudu ve uyanmış."  (dinlenmiş uyanan genç)
  plan(25.12, 27.88, (u, t) => kamYol(t, [[24.7, 540, 1040, 1.04], [28.3, 540, 1010, 1.12]]), (ctx, t) => {
    odaY(ctx, t, 1); const e = gc(t, 25.3, 26.0) * (1 - gc(t, 26.7, 27.3)); huzme(ctx, t, 0.5, 700, '#fff0c8'); isikli(ctx, g => { yatakS(g, YTX, YTZ, YTW); battaniye(g, 700, 1096, YTZ - 262, YTZ - 128, 4, YOR1, YOR2); golge(g, 560, YTZ + 50, 170, 0.32); const p = oturY(g, t, 560, 112); yuz(p, e > 0.4 ? 'kapali' : 'mutlu', [0, -0.2], 0.7, 0, 0.95); p.basEgim = 5 * e + 1.6 * Math.sin(t * 1.3); p.elA = ara([-0.6, 2.4], [-1.5, -1.45], e); p.elB = ara([0.6, 2.4], [1.5, -1.45], e); insanCiz(g, GY, p, t); }, GUN); melekNur(ctx, t, 850, 900, 0.7, 0.7 * (1 - gc(t, 26.6, 27.8))); isikTane(ctx, t, 560, 1300, 12, 640, 200, 0.8);
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_G }),
  // 9. "İki: Ellerini dua pozisyonunda aç."
  plan(27.88, 30.4, KM(540, 1010, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    odaY(ctx, t); isikHale(ctx, 540, 1150, 520, 0.4, '#ffcf8a'); const k = gc(t, 28.7, 29.5); isikli(ctx, g => { yatakS(g, YTX, YTZ, YTW); battaniye(g, 700, 1096, YTZ - 262, YTZ - 128, 4, YOR1, YOR2); golge(g, 540, YTZ + 50, 180, 0.34); const p = oturY(g, t, 540, 120); yuz(p, k > 0.6 ? 'yari' : 'acik', [0, 0.7 * k], 0.6, 0, 0.6); p.basEgim = 1.5 * Math.sin(t); avucAc(p, 0.03 * Math.sin(t * 1.5)); p.elA = ara([-0.6, 2.4], p.elA, k); p.elB = ara([0.6, 2.4], p.elB, k); insanCiz(g, GY, p, t); }, GEC); rozetY(ctx, t, 28.0, 30.3, 2, 1);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 10. "Üç İhlas, Felak ve Nas surelerini avucuna oku. Âyete'l-Kürsî'yi avucuna oku ve avucuna üfle."
  plan(30.4, 37.2, (u, t) => kamYol(t, [[30.0, 540, 1000, 1.0], [33.6, 540, 1010, 1.06], [37.6, 540, 1010, 1.14]]), (ctx, t) => {
    odaYB(ctx, t, 6, 560, 900, 1.1); const f = gc(t, 36.0, 36.25) * (1 - gc(t, 36.95, 37.2)), dolu = gc(t, 31.2, 31.8) * 0.3 + gc(t, 32.1, 32.7) * 0.2 + gc(t, 32.8, 33.4) * 0.2 + gc(t, 34.5, 35.3) * 0.3; isikHale(ctx, 540, 1100, 520, 0.3 + 0.35 * dolu, '#ffd890'); isikli(ctx, g => { const p = bust(540, 770, 146, t, 0.4); yuz(p, 'yari', [0, 0.95], 0.6, 0, 0.55 * (1 - f)); if (f > 0.05) p.agiz = { acik: 0.3 * f, sekil: 'O', gulum: 0 }; p.basEgim = 1.4 * Math.sin(t * 0.9); avucAc(p, 0.12 + 0.03 * Math.sin(t * 1.5)); nefes(p, t, 1.6); insanCiz(g, GY, p, t); }, GEC);
    const Y0 = 1070; [[31.0, -190, 0.8], [31.9, 0, 0.8], [32.6, 190, 0.8], [34.2, 0, 1.3]].forEach(([a, x, s]) => { const v = yumusak(aralik(t, a, a + 0.9)); if (t < a || v >= 1) return; const X = 540 + x * (1 - v), Y = kar(330, Y0, v); isikHale(ctx, X, Y, 150 * s, 0.9, '#ffe6a0'); isikHale(ctx, X, Y, 54 * s, 1, '#fffbe6'); parilti(ctx, X, Y, 44 * s, 0.9, '#fff2c0'); }); isikHale(ctx, 540, Y0, 270, dolu * (0.7 + 0.08 * Math.sin(t * 3)), '#ffe09a'); isikHale(ctx, 540, Y0 - 10, 84, dolu * 0.9, '#fff8dc'); isikTane(ctx, t, 540, Y0, 14, 330, 150, dolu);
    if (f > 0.01) for (let i = 0; i < 14; i++) { const v = (t * 1.6 + i / 14) % 1; parilti(ctx, 540 + (i % 2 ? 1 : -1) * (6 + 76 * v) * ((i * 5) % 7) / 7, kar(760, 1050, v), 12 + 8 * v, f * Math.sin(Math.PI * v), '#e8f4ff'); }
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 11. "Peygamberimiz (a.s.m.) bunu her gece yapardı"  (Hane-i Saadet: yalnız perdenin ardındaki ışık)
  plan(37.2, 39.8, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => { hucre(ctx, t); }, { ton: 0, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // 12. "ve ensesinden başlayarak başının arkasından"  (genç, arkadan)
  plan(39.8, 42.4, KM(540, 960, 1.04, 960, { zoom: 0.06 }), (ctx, t) => {
    odaYB(ctx, t, 6, 560, 900, 1.1); const k = gc(t, 40.0, 40.7), v = yumusak(aralik(t, 40.9, 42.2)); isikHale(ctx, 540, 900, 520, 0.35, '#ffd890'); isikli(ctx, g => { arkaKisi(g, GY, { x: 540, zemin: 1720, R: 142, faz: 0, har: 0, egim: 0.4 * Math.sin(t), basEgim: 1.2 * Math.sin(t * 0.8), elA: ara([-0.98, 2.6], [-0.8, kar(-0.8, -1.25, v)], k), elB: ara([0.98, 2.6], [0.8, kar(-0.8, -1.3, v)], k), elAcik: 10 }, t); gorun(g, gc(t, 40.4, 40.7), c => { for (const q of [-1, 1]) elCiz(c, GY, 142, [540 + q * 70, kar(812, 690, v)], q, 'acik', t, derece(q * -26)); }); }, GEC); const Y = kar(870, 700, v); isikHale(ctx, 540, Y, 260, 0.75 * k, '#ffe09a'); isikTane(ctx, t, 540, Y + 60, 14, 360, 150, k);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // 13. "bütün vücuduna, azalarına krem sürer gibi bunu sürerdi."
  plan(42.4, 46.36, KM(540, 1010, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    odaY(ctx, t); const q = t < 44.3 ? 1 : -1, d = aralik(t, q > 0 ? 42.6 : 44.4, q > 0 ? 44.2 : 46.1), k = gc(t, 42.5, 42.9) * (1 - gc(t, 44.05, 44.3)) + gc(t, 44.35, 44.7) * (1 - gc(t, 46.0, 46.3)), s = Math.sin(Math.PI * Math.min(1, d)); isikHale(ctx, 540, 1150, 540, 0.4, '#ffd890'); isikli(ctx, g => { yatakS(g, YTX, YTZ, YTW); battaniye(g, 700, 1096, YTZ - 262, YTZ - 128, 4, YOR1, YOR2); golge(g, 540, YTZ + 50, 180, 0.34); const p = oturY(g, t, 540, 122); yuz(p, 'yari', [0.55 * q * k, 0.5], 0.6, 0, 0.75); p.basEgim = 4 * q * k + Math.sin(t); const son = q > 0 ? 'elB' : 'elA', ov = q > 0 ? 'elA' : 'elB'; p[son] = ara([q * 0.6, 2.4], [q * 0.98, 2.35], k); p[ov] = ara([-q * 0.6, 2.4], [q * kar(0.86, 1.06, s), kar(0.35, 1.55, s)], k); p[q > 0 ? 'elTipA' : 'elTipB'] = 'acik'; p[q > 0 ? 'elAciA' : 'elAciB'] = derece(q * 60 * k); kolsuz(g, GY, p, t); kollar(g, GY, p, t); const [X, Y] = elYeri(p, p[ov]); p.iz = [X, Y]; hareTut = [X, Y]; }, GEC); isikHale(ctx, hareTut[0], hareTut[1], 190, 0.75 * k, '#ffe09a'); const n = gc(t, 43.0, 45.6); isikHale(ctx, 540, 1180, 430, 0.5 * n, '#ffe6b0'); isikTane(ctx, t, 540, 1480, 18, 800, 230, n);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 14. "Bu şekilde Efendimiz (a.s.m.) yatağa girerdi."  (gecenin huzurundaki ev)
  plan(46.36, 48.58, (u, t) => kamYol(t, [[46.0, 560, 940, 1.0], [49.0, 640, 940, 1.1]]), (ctx, t) => { evDis(ctx, t); isikHale(ctx, 852, 946, 260, 0.75, '#ffe6a8'); isikTane(ctx, t, 852, 940, 10, 420, 120, 0.8); }, { ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 15. "Hatta Hazreti Ömer diyor ki: 'Biz bunu yapmayanın aklından şüphe ederdik.'"  (yalnız arkadan)
  plan(48.58, 52.02, KM(540, 980, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    medine(ctx, t, 0); isikHale(ctx, 540, 1250, 420, 0.4, '#ffe0a0'); isikli(ctx, g => { arkaDur(g, SA, 236, 1610, 90, t, 0.6, { basEgim: 5 + Math.sin(t) }); arkaDur(g, SB, 850, 1614, 92, t, 1.7, { basEgim: -5 + Math.sin(t * 0.9) }); const k = gc(t, 49.5, 50.1) * (1 - gc(t, 51.4, 51.9)); arkaDur(g, SO, 540, 1660, 108, t, 0.2, { elB: ara([0.98, 2.95], [1.55, 0.7 + 0.06 * Math.sin(t * 4)], k), elAcik: 8 }); }, GEC);
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 16. "Demek ki nazarla ilgili, insan uyuduğu vakitteki korunmasız haliyle ilgili çok güzel bir koruyucu meselesi."
  plan(52.02, 57.44, (u, t) => kamYol(t, [[51.6, 540, 1080, 1.0], [55.0, 520, 1100, 1.05], [57.9, 540, 1060, 1.0]]), (ctx, t) => {
    odaY(ctx, t); const d = gc(t, 52.2, 53.6), k = gc(t, 55.5, 56.4); isikli(ctx, g => uyur(g, t, kar(0.1, 0.8, k)), GEC); const a = d * (1 - k); kararti(ctx, 0.2 * a); if (a > 0.01) { ctx.save(); ctx.globalAlpha = a; dumanS(ctx, [-140, 860], [400 - 300 * k, 1040], t, 0.9, 130); dumanS(ctx, [1240, 800], [760 + 300 * k, 1050], t + 2, 0.9, 130); ctx.restore(); } nurKubbe(ctx, 600, YTZ + 30, kar(420, 530, k), kar(420, 640, k), k, t); isikHale(ctx, 560, 1300, 460, 0.4 * k, '#ffe6b0');
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 17. "Üçüncüsü kardeşim, yatağa girmeden önce üç sefer yatağı şöyle çırp."
  plan(57.44, 62.1, KM(560, 1080, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    odaY(ctx, t); isikHale(ctx, 560, 1150, 560, 0.4, '#ffcf8a'); const V = [59.55, 60.4, 61.25], k = V.reduce((m, a) => Math.max(m, Math.sin(Math.PI * aralik(t, a - 0.32, a + 0.5))), 0), n = V.filter(a => t > a).length; isikli(ctx, g => { golge(g, 560, 1470, 190, 0.3); const p = dur(560, 1560, 116, t, 0.4); yuz(p, 'acik', [0, 0.6 * (1 - k)], 0.6, 0, 0.7); p.basEgim = -3 * k + Math.sin(t); const L = [400, kar(1190, 980, k)], R = [724, kar(1190, 980, k)]; p.elA = hedef(p, 1, ...L); p.elB = hedef(p, 1, ...R); p.elTipA = p.elTipB = 'yumruk'; insanCiz(g, GY, p, t); yatakS(g, YTX, YTZ + 20, YTW); yorganSalla(g, L, R, 250, 1090, YTZ - 120, t * 1.4, k, YOR1, YOR2); for (const [q, s] of [[L, -1], [R, 1]]) elCiz(g, GY, 116, q, s, 'yumruk', t, 0); }, GEC); tozUcar(ctx, t, 640, 1400, gc(t, 59.3, 59.8)); V.forEach((a, i) => { const q = gc(t, a - 0.05, a + 0.2); if (q > 0) sayiHap(ctx, 360 + i * 180, 520, String(i + 1), 0.95 + 0.12 * Math.sin(Math.PI * aralik(t, a, a + 0.4)), q, ['#c9d8ff', '#8fa8ee']); }); rozetY(ctx, t, 57.6, 62.0, 3, 2);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 18. "Efendimiz (a.s.m.) yatmadan önce mutlaka üç sefer yatağını böyle çırpar, ondan sonra yatardı."  (sade oda, sade döşek; yalnız ışık)
  plan(62.1, 67.68, (u, t) => kamYol(t, [[61.7, 540, 960, 1.0], [64.4, 540, 1050, 1.08], [68.1, 540, 1060, 1.14]]), (ctx, t) => {
    medineOda(ctx, t); kararti(ctx, 0.12, '40,24,50'); const V = [64.6, 65.35, 66.1], k = V.reduce((m, a) => Math.max(m, Math.sin(Math.PI * aralik(t, a - 0.3, a + 0.45))), 0); isikli(ctx, g => { dosekT(g, 540, 1440, 860); ortuT(g, 540, 1440, 860, k, t); }, { sol: false, a: 0.2, b: 0.16, isik: '#ffd9a0', golge: '#3a2440' }); isikHale(ctx, 600, 1270, 480, 0.35 + 0.3 * k, '#ffe6a8'); isikTane(ctx, t, 600, 1360, 20, 820, 330, 0.9); tozUcar(ctx, t, 600, 1300, gc(t, 64.5, 65) * (1 - gc(t, 66.6, 67.4)), 'rgba(255,232,180,');
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 19. "Dördüncüsü, yatmadan önce kalbindeki bütün kinleri, nefretleri,"
  plan(67.68, 72.2, (u, t) => kamYol(t, [[67.3, 540, 1000, 1.0], [70.0, 540, 1000, 1.04], [72.6, 540, 1010, 1.1]]), (ctx, t) => {
    odaYB(ctx, t, 6, 560, 900, 1.1); const k = gc(t, 69.4, 70.2); kararti(ctx, 0.16 * k); isikli(ctx, g => { const p = bust(540, 800, 140, t, 0.4); yuz(p, k > 0.5 ? 'yari' : 'acik', [0, 0.7 * k], 0.6, -0.4 * k, kar(0.5, -0.45, k)); p.basEgim = 4 * k + Math.sin(t); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; nefes(p, t, 1.6); insanCiz(g, GY, p, t); dusBalon(g, 830, 560, 190 * 1, 150, 640, 640, gc(t, 70.2, 70.9), c => { const d = bust(0, 22, 52, t, 1.2); yuz(d, 'acik', [-0.4, 0], 0.4, 0.75, -0.7); el(d, [-0.4, 1.9], [0.4, 1.9], 30, -30); c.save(); c.beginPath(); c.ellipse(0, 0, 172, 126, 0, 0, 7); c.clip(); insanCiz(c, DO, d, t); c.restore(); }); }, GEC); gorun(ctx, gc(t, 69.2, 69.8), c => kalpBillur(c, 540, 1130 + 6 * Math.sin(t * 1.6), 128, t, { n: 6 * yumusak(aralik(t, 69.6, 71.8)), isik: 0.55 - 0.4 * k })); rozetY(ctx, t, 67.85, 71.0, 4, 3);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 20. "birilerine karşı kalbinde biriktirdiği olumsuzlukları kalbinden çıkar."  (lekeler ışığa döner)
  plan(72.2, 75.88, KM(540, 1000, 1.08, 960, { zoom: 0.05 }), (ctx, t) => {
    odaYB(ctx, t, 6, 560, 900, 1.1); const v = aralik(t, 73.6, 75.5), k = gc(t, 74.2, 75.3); isikHale(ctx, 540, 1080, 560, 0.55 * k, '#ffe0a0'); isikli(ctx, g => { const p = bust(540, 800, 140, t, 0.4); yuz(p, k > 0.7 ? 'mutlu' : 'kapali', [0, 0], 0.6, -0.4 * (1 - k), kar(-0.4, 0.95, k)); p.basEgim = 4 * (1 - k) + Math.sin(t); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; nefes(p, t, 2.2); insanCiz(g, GY, p, t); }, GEC); kalpBillur(ctx, 540, 1130 + 6 * Math.sin(t * 1.6), 128 + 8 * k, t, { n: 6 * (1 - gc(t, 73.6, 74.9)), isik: 0.15 + 0.7 * k }); lekeUcus(ctx, 540, 1130, 128, v, t); isikTane(ctx, t, 540, 1080, 20, 760, 260, k);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.5 }, on: HAVA_N }),
  // 21. "Peygamberimiz (a.s.m.) zamanındaki bir sahabe bunu yaptığı için"  (arkadan)
  plan(75.88, 78.9, KM(540, 1000, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    medine(ctx, t, 0); const k = gc(t, 76.6, 77.8); isikli(ctx, g => arkaDur(g, SB, 540, 1640, 110, t, 0.4, { elA: [-1.62, -0.3], elB: [1.62, -0.3], elAcik: 10 }), GEC); isikHale(ctx, 540, 1130, 330, 0.75 * k, '#ffe09a'); isikTane(ctx, t, 540, 1300, 18, 900, 220, k);
  }, { ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // 22. "Peygamberimiz (a.s.m.) üç kere onu cennetle müjdelemiştir."  (mescitte üç müjde ışığı)
  plan(78.9, 82.54, (u, t) => kamYol(t, [[78.5, 540, 980, 1.0], [83.0, 540, 1010, 1.08]]), (ctx, t) => {
    mescid(ctx, t); nurYer(ctx, 540, 1250, 420, 0.7); isikHale(ctx, 540, 880, 520, 0.75, '#fff0b8'); isikHale(ctx, 540, 880, 190, 0.95, '#fffbe6'); isikTane(ctx, t, 540, 1200, 14, 560, 230, 0.9); isikli(ctx, g => { arkaOtur(g, SA, 210, 1560, 96, t, { basEgim: 4 }); arkaOtur(g, SO, 876, 1566, 98, t, { basEgim: -4 }); arkaOtur(g, SB, 540, 1690, 112, t, {}); }, { sol: false, a: 0.24, b: 0.14, isik: '#ffe6b0', golge: '#4a3040' }); [80.35, 80.95, 81.55].forEach((a, i) => { const v = yumusak(aralik(t, a, a + 0.85)); if (t < a) return; const X = 540 + (i - 1) * 90 * Math.sin(Math.PI * v), Y = kar(880, 1150, v); if (v < 1) { isikHale(ctx, X, Y, 130, 0.95, '#ffe6a0'); parilti(ctx, X, Y, 56, 1, '#fff6d0'); } }); isikHale(ctx, 540, 1240, 330, 0.28 * [81.1, 81.7, 82.3].reduce((s, a) => s + gc(t, a, a + 0.3), 0), '#ffe09a');
  }, { ton: 0, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // 23. "Başka hiçbir ekstra ameli yok. Sadece kalbinde bu nefreti tutmadığı için,"
  plan(82.54, 86.54, KM(540, 1040, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    medineOda(ctx, t); kararti(ctx, 0.12, '40,24,50'); const k = gc(t, 84.6, 85.6); isikli(ctx, g => { dosekT(g, 760, 1500, 620); arkaOtur(g, SB, 430, 1680, 118, t, { basEgim: 2 + 1.2 * Math.sin(t * 0.7) }); }, { sol: false, a: 0.2, b: 0.16, isik: '#ffd9a0', golge: '#3a2440' }); gorun(ctx, k, c => kalpBillur(c, 430, 700 + 8 * Math.sin(t * 1.6), 104, t, { n: 0, isik: 0.85 })); isikTane(ctx, t, 430, 1000, 16, 640, 230, k);
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 24. "yatmadan önce böyle kalbini yoklayıp"
  plan(86.54, 88.36, KM(540, 1000, 1.08, 960, { zoom: 0.05 }), (ctx, t) => {
    odaYB(ctx, t, 6, 560, 900, 1.1); const k = gc(t, 86.6, 87.3); isikHale(ctx, 540, 1080, 460, 0.45, '#ffe0a0'); isikli(ctx, g => { const p = bust(540, 790, 142, t, 0.4); yuz(p, 'kapali', [0, 0], 0.6, 0, 0.8); p.basEgim = 3 + Math.sin(t); p.elB = [0.95, 2.6]; p.elA = ara([-0.95, 2.6], [0.05, 1.25], k); p.elTipA = 'acik'; p.elAciA = derece(62 * k); nefes(p, t, 2); insanCiz(g, GY, p, t); }, GEC); isikHale(ctx, 570, 1010, 210, 0.7 * k, '#ffd0a0'); kalpUcus(ctx, t, 570, 960, 6, k, 150, 330);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 25. "bütün kardeşlerini, Müslümanların lehine kalbinde böyle hisler beslediği için"  (küs arkadaşla barışma)
  plan(88.36, 92.16, (u, t) => kamYol(t, [[88.0, 540, 1040, 1.0], [92.6, 540, 1020, 1.09]]), (ctx, t) => {
    tepeM(ctx, t, 0); const k = yumusak(aralik(t, 88.3, 89.6)), s = gc(t, 89.6, 90.2), f = (1 - gc(t, 89.2, 89.6)) * 8 * Math.abs(Math.sin(t * 6)); isikli(ctx, g => { const xa = kar(230, 352, k), xb = kar(880, 728, k); golge(g, xa, 1640, 150, 0.3); golge(g, xb, 1640, 150, 0.3); const a = dur(xa, 1634 - f, 108, t, 0.4), b = dur(xb, 1638 - f, 108, t, 1.5); yuz(a, s > 0.4 ? 'mutlu' : 'acik', [0.7, 0], 0.7, 0, 0.95); yuz(b, s > 0.4 ? 'mutlu' : 'acik', [-0.7, 0], 0.7, 0, 0.95); a.basEgim = 5 + Math.sin(t * 1.4); b.basEgim = -5 + Math.sin(t * 1.2); nefes(a, t); nefes(b, t); a.elA = [-0.95, 2.7]; b.elB = [0.95, 2.7]; const X = 540, Y = 1236 + 9 * Math.sin(t * 7) * s * (1 - gc(t, 91.0, 91.6)); a.elB = ara([0.9, 2.2], hedef(a, 1, X - 6, Y), s); b.elA = ara([-0.9, 2.2], hedef(b, 1, X + 10, Y), s); a.elTipB = b.elTipA = 'acik'; a.elAciB = derece(78 * s); b.elAciA = derece(-78 * s); insanCiz(g, GD, a, t); insanCiz(g, DO, b, t); gorun(g, gc(t, 89.9, 90.1), c => { elCiz(c, DO, 108, [X + 12, Y], -1, 'acik', t, derece(-78)); elCiz(c, GD, 108, [X - 10, Y + 2], 1, 'acik', t, derece(78)); }); }, GUN); isikHale(ctx, 538, 1230, 260, 0.6 * s, '#ffe6a0'); kalpUcus(ctx, t, 538, 1010, 8, s, 240, 380);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 26. "Allah onu cennetine alacak diyor Efendimiz."
  plan(92.16, 94.4, (u, t) => kamYol(t, [[91.8, 540, 1080, 1.0], [94.9, 540, 1040, 1.1]]), (ctx, t) => {
    dogruYol(ctx, t); rahmetKapi(ctx, t, 540, 1290, 0.95, gc(t, 92.3, 93.4)); isikli(ctx, g => { const u = aralik(t, 92.0, 94.8); arkaDur(g, SB, 540, kar(1690, 1560, u) - 6 * Math.abs(Math.sin(t * 5)), kar(100, 82, u), t, 0.3); }, GUN); yaprakYagmuru(ctx, t, 16); isikTane(ctx, t, 540, 1300, 18, 760, 330, 0.9);
  }, { ton: 0, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // 27. "Bu dört şeyi uygula; Allah'ın izniyle dünyada da ahirette de saadetin bir anahtarıdır bu."
  plan(94.4, 100.4, (u, t) => kamYol(t, [[94.0, 540, 1000, 1.0], [98.0, 540, 980, 1.03], [100.8, 540, 960, 1.08]]), (ctx, t) => {
    odaY(ctx, t); const k = gc(t, 98.2, 98.9), M = i => { const A = -Math.PI / 2 + (i - 1.5) * 0.62; return [540 + 480 * Math.cos(A), 1090 + 560 * Math.sin(A)]; }; isikHale(ctx, 540, 1100, 620, 0.4 + 0.25 * k, '#ffd890'); isikli(ctx, g => { yatakS(g, YTX, YTZ, YTW); battaniye(g, 700, 1096, YTZ - 262, YTZ - 128, 4, YOR1, YOR2); golge(g, 540, YTZ + 50, 180, 0.34); const p = oturY(g, t, 540, 118); yuz(p, k > 0.5 ? 'mutlu' : 'acik', [0, -0.7 * (1 - k)], 0.8, 0, 0.95); p.basEgim = 1.6 * Math.sin(t * 1.2); avucAc(p, 0.2); p.elA = ara([-0.6, 2.4], p.elA, k); p.elB = ara([0.6, 2.4], p.elB, k); insanCiz(g, GY, p, t); }, GEC);
    const v = yumusak(aralik(t, 97.4, 98.5)); [0, 1, 2, 3].forEach(i => { const [x, y] = M(i); simgeY(ctx, kar(x, 540, v), kar(y, 1120, v), 88 * (1 - 0.6 * v), i, gc(t, 94.5 + i * 0.28, 95.0 + i * 0.28) * (1 - gc(t, 98.2, 98.5)), t, 0.6); }); anahtar(ctx, 540, 1100 - 16 * Math.sin(t * 1.5), 1.15, t, k, 0.06 * Math.sin(t * 1.3)); isikTane(ctx, t, 540, 1160, 18, 620, 250, k);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // kapanış: yıldızların altında iki dost
  plan(100.4, 106.8, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -14 }), (ctx, t) => {
    geceTepeM(ctx, t); isikHale(ctx, 540, 1250, 460, 0.4, '#ffe0a8'); isikli(ctx, g => { golge(g, 540, 1694, 330, 0.3); const L = [[GD, 392, 1.1, 1], [DO, 676, 0.3, -1]].map(([K, x, f, q]) => { const p = dur(x, 1690, 108, t, f); yuz(p, Math.sin(t * 0.8 + f) > -0.5 ? 'mutlu' : 'acik', [0.3 * q, 0], 0.6, 0, 0.95); p.basEgim = q * (4 + Math.sin(t * 1.3)); nefes(p, t); return [K, p]; }); const [a, b] = L.map(q => q[1]); a.elA = [-0.95, 2.7]; a.elB = [0.95, 2.7]; b.elA = [-0.95, 2.7]; b.elB = [0.95, 2.7]; for (const [K, p] of L) insanCiz(g, K, p, t); }, GEC); kalpUcus(ctx, t, 534, 1060, 6, 0.8, 260, 300);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
];


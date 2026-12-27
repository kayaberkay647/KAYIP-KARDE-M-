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
const bagdas = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { bagdas: true }; return p; };
const comel = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { cok: true }; return p; };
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
let HC1, HC2;
function hacim(g, sol) {
  if (!HC1) { HC1 = document.createElement('canvas'); HC2 = document.createElement('canvas'); for (const c of [HC1, HC2]) { c.width = 270; c.height = 480; } } const a = HC1.getContext('2d'), b = HC2.getContext('2d'), y = sol ? 1 : -1;
  for (const [renk, dx, dy, bl, al] of [['#2a1238', -5 * y, -4, 6, 0.5], ['#fff2d2', 2.2 * y, 2, 2, 0.26]]) { a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, 270, 480); a.drawImage(g.canvas, 0, 0, 270, 480); a.globalCompositeOperation = 'source-out'; a.fillStyle = renk; a.fillRect(0, 0, 270, 480); b.filter = 'none'; b.clearRect(0, 0, 270, 480); b.filter = `blur(${bl}px)`; b.drawImage(HC1, dx, dy); b.filter = 'none'; g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = al; g.imageSmoothingQuality = 'high'; g.drawImage(HC2, 0, 0, W, H); g.restore(); }
}
function isikli(ctx, ciz, o = {}) {
  katman(ctx, ciz, g => { g.globalCompositeOperation = 'source-atop'; const sol = o.sol, gr = g.createLinearGradient(sol ? 0 : W, 0, sol ? W : 0, H * 0.35); gr.addColorStop(0, rgba(o.isik || '#ffd68c', o.a === undefined ? 0.26 : o.a)); gr.addColorStop(0.5, rgba(o.isik || '#ffd68c', 0)); gr.addColorStop(0.55, rgba(o.golge || '#4a3040', 0)); gr.addColorStop(1, rgba(o.golge || '#4a3040', o.b === undefined ? 0.26 : o.b)); g.fillStyle = gr; g.fillRect(0, 0, W, H);  hacim(g, sol); });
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
// yatağın başında bekleyen yakın: önce umutla bakar, sonra başını öne eğer (v)
function ayakta(g, K, x, z, R, t, faz, v, yon = -1) { golge(g, x, z + 4, R * 1.7, 0.4); const p = dur(x, z, R, t, faz, K.cocuk || 1); yuz(p, v > 0.6 ? 'kapali' : 'acik', [yon * 0.7, 0.6], 0.7 + 0.25 * v, 0, 0.1 - 0.3 * v); p.don = yon * 0.35; p.basEgim = yon * (4 + 6 * v); el(p, [-0.34, 1.9], [0.34, 1.9], 46, -46); nefes(p, t); insanCiz(g, K, p, t); return p; }

const BASLIK = { satir: [['Annesini Kaybedenlere', 82], ['MÜJDE', 176, 1]], y: 150, son: 2.7 };
const KAP = { t0: 117.6, y: 290, satir: [['Annesini özleyen', 98], ['yalnız değil', 128, 1]], ren: ['#ff8a92', '#e04a66'], el: 'gencA' };

// Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir. Ağızlar anlatım sırasında kapalıdır; herkes yalnız kendi sözünde konuşur.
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
const kisiG = (g, K, x, z, R, t, f, fn) => { golge(g, x, z + 4, R * 1.6, 0.34); const p = dur(x, z, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const bustG = (g, K, x, y, R, t, f, fn) => { const p = bust(x, y, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const oturG = (g, K, x, z, R, t, f, fn) => { golge(g, x, z + 4, R * 1.9, 0.34); const p = bagdas(x, z, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const kon = (p, t, L, gulum = 0.2) => { p.agiz = soz(t, L, { acik: 0, gulum }); };
const acEl = (p, k, d = 0) => { p.elA = ara([-0.95, 2.6], [-2.0, 1.5 + d], k); p.elB = ara([0.95, 2.6], [2.0, 1.5 + d], k); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-44 * k); p.elAciB = derece(44 * k); };
const bas2 = (p, k, t, u = 0) => { p.elA = ara([-0.95, 2.6], [-0.92, -1.72 + u], k); p.elB = ara([0.95, 2.6], [0.92, -1.72 + u], k); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(34 * k); p.elAciB = derece(-34 * k); };
const kalpEl = (p, k) => { p.elA = ara([-0.95, 2.6], [0.05, 1.25], k); p.elTipA = 'acik'; p.elAciA = derece(62 * k); };
const ARKA = K => Object.assign({}, K, { modern: false });
const Kge = KARAKTER.gencA, Kco = KARAKTER.cocA, Kd1 = KARAKTER.dostA, Kd2 = KARAKTER.dostB, Kte = KARAKTER.teyzeA, Kk1 = KARAKTER.kuzA, Kk2 = KARAKTER.kuzB, Kan = KARAKTER.anneM, Kba = KARAKTER.babaM;
const SHB = KARAKTER.sahabi, ANN = KARAKTER.anne, ANG = KARAKTER.anneG, CCK = KARAKTER.cocuk, KS1 = KARAKTER.kisi1, KS2 = KARAKTER.kisi2, KS3 = KARAKTER.kisi3;
const S_G = [[0.0, 1.66], [21.4, 22.96]];
const IG_nur = { sol: true, a: 0.16, b: 0.26, isik: '#fff0c0', golge: '#4a2438' }, IG_kis = { sol: false, a: 0.2, b: 0.4, isik: '#b8c8ff', golge: '#141440' }, IG_kan = { sol: false, a: 0.3, b: 0.34, isik: '#ffc070', golge: '#141040' }, IG_guz = { sol: true, a: 0.24, b: 0.34, isik: '#ffb878', golge: '#3a1a48' }, IG_alt = { sol: false, a: 0.26, b: 0.26, isik: '#ffc46a', golge: '#3a1c4c' };
const igKar = (A, B, f) => ({ sol: f > 0.5 ? B.sol : A.sol, a: kar(A.a, B.a, f), b: kar(A.b, B.b, f), isik: hexKar(A.isik, B.isik, f), golge: hexKar(A.golge, B.golge, f), kenar: 1, kenarRenk: hexKar('#ffe8b8', B.kenarRenk || '#ffe0a0', f) });
const K0 = { hx: 540, hy: 960, sx: 540, sy: 960, z: 1 }, TS = 72.35;      // tarihî bölümün kendi saati
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.5); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const cocG = (g, K, x, z, R, t, f, fn) => temel(g, K, dur(x, z, R, t, f, K.cocuk), x, z, R * 0.95, t, f, fn);
const cocB = (g, K, x, z, R, t, f, fn) => temel(g, K, bagdas(x, z, R, t, f, K.cocuk), x, z, R * 1.1, t, f, p => { p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; fn && fn(p); });
const yuruS = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.6 * (K.cocuk || 1), 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z - 5 * Math.abs(Math.sin(t * 3.0 + f)), R, faz: t * 3.0 + f, har: 0.45, egim: 0.9 * Math.sin(t * 3.0 + f), basEgim: 0, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o), t); };
const cemaatA = (g, t, y = 0) => { for (const [K, x, z, R, f] of [[KS3, 168, 1420 + y, 84, 1], [KS1, 912, 1424 + y, 84, 2], [KS2, 320, 1540 + y, 98, 3], [KS3, 780, 1546 + y, 98, 4]]) arkaOtur(g, K, x, z, R, t + f, { basEgim: 1.5 * Math.sin(t * 0.7 + f) }); };
const sahilB = (ctx, t, px, hx, hy, z) => bulanik(ctx, 'sahB' + px + '_' + hx + '_' + hy, g => sahilM(g, 0, 0), px, hx, hy, z);
const mutB = (ctx, t, px, hx, hy, z) => bulanik(ctx, 'mutB' + px + '_' + hx + '_' + hy, g => mutfakM(g, 0, 0), px, hx, hy, z);
const parkB = (ctx, t, px, hx, hy, z) => bulanik(ctx, 'parkB' + px + '_' + hx + '_' + hy, g => parkYolu(g, 0), px, hx, hy, z);
// sahilde oturan üç arkadaş
const ucDost = (ctx, t, G, D1, D2) => isikli(ctx, g => { oturG(g, Kd1, 196, 1640, 98, t, 0.3, D1); oturG(g, Kd2, 884, 1640, 96, t, 1.6, D2); oturG(g, Kge, 540, 1676, 106, t, 0.9, G); }, AKS);
// kahvaltıda oturan çocukların ortak hâli
const cSakin = gz => (p, K, x) => { yuz(p, gz || 'acik', [(540 - x) / 700, 0.5], 0.6, 0, 0.7); };
const cYer = (t, h, f) => (p, K, x) => { const v = Math.pow(sinirla(0.5 + 0.62 * Math.sin(t * h + f)), 1.4); yuz(p, v > 0.7 ? 'mutlu' : 'acik', [0.1, 0.7 * (1 - v)], 0.7, 0, 0.8); p.basEgim = 3 * v; yemeP(p, K, x, v); p.yv = v; };

let G1 = null, K2 = null;
const CEKIMLER = [
  // 1. "Annemin öldüğünü nereden anladım, biliyor musun?"  (gün batımında sahilde üç arkadaş)
  plan(0, 2.66, (u, t) => kamYol(t, [[0, 540, 1000, 1.02], [3.1, 540, 1040, 1.12]]), (ctx, t) => {
    sahilM(ctx, t, 0); ucDost(ctx, t, p => { yuz(p, 'acik', [0.1 * Math.sin(t), 0.1], 0.5, -0.4, 0.1); kon(p, t, S_G, 0.12); p.basEgim = -2 + 2 * Math.sin(t * 1.1); p.elA = [-0.6, 1.95]; p.elTipA = 'acik'; p.elB = [0.75, 1.45 + 0.1 * Math.sin(t * 2.2)]; p.elTipB = 'acik'; p.elAciB = 0.5; }, p => { yuz(p, 'acik', [0.8, 0.1], 0.5, -0.3, 0.15); p.basEgim = 6; }, p => { yuz(p, 'acik', [-0.8, 0.1], 0.5, -0.3, 0.15); p.basEgim = -6; });
  }, { on: TOZ }),
  // 2. "Sabah kahvaltısında patates kızartması vardı."  (teyzesinin evi; dumanı tüten kâse sofraya gelir)
  plan(2.66, 5.04, (u, t) => kamYol(t, [[2.2, 470, 1200, 1.34], [5.5, 540, 1010, 1.02]]), (ctx, t) => {
    const k = gc(t, 2.7, 3.6), y = kar(1190, 1392, k), x = kar(365, 342, k); kahvaltiA(ctx, t, { n: [0, 0, 0], kase: 0, arka: g => kisiG(g, Kte, 365, 1500, 102, t, 0.4, p => { yuz(p, 'mutlu', [0, 0.6], 0.6, 0, 0.9); p.basEgim = 3; const d = 1 - gc(t, 3.6, 4.3); p.elA = ara([-0.95, 2.5], hedef(p, 1, x - 96, y - 6), d); p.elB = ara([0.95, 2.5], hedef(p, 1, x + 96, y - 6), d); }), k: [cSakin('genis'), cSakin('acik'), cSakin('acik')], on: g => kaseP(g, x, y, 0.86, t, 1) }); bugP(ctx, x, y - 60, t, 0.9);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 3. "İşte teyzem onun tabağına,"  (kepçeyle kızının tabağına doldurur)
  plan(5.04, 7.0, (u, t) => kamYol(t, [[4.6, 440, 1080, 1.12], [7.4, 380, 1130, 1.24]]), (ctx, t) => {
    const A = gc(t, 5.5, 5.9) * (1 - gc(t, 6.5, 6.8)), B = gc(t, 7.0, 7.25) * (1 - gc(t, 7.62, 7.85)), C = gc(t, 7.9, 8.2) * (1 - gc(t, 8.95, 9.3)), tx = kar(365, 715, gc(t, 6.55, 7.05)); const dolu = [gc(t, 5.95, 6.5), gc(t, 7.25, 7.6), gc(t, 8.25, 8.8)]; kahvaltiA(ctx, t, { n: [dolu[0], dolu[2], dolu[1]], kase: 0.96, arka: g => kisiG(g, Kte, tx, 1500, 102, t, 0.4, p => { const y = A > 0.3 ? -0.8 : B > 0.3 ? 0.8 : C > 0.3 ? -0.8 : 0; yuz(p, 'acik', [y, 0.8], 0.6, 0, 0.9); p.basEgim = 4 * y; const q = Math.max(A, C); p.elA = ara([-0.95, 2.5], hedef(p, 1, (C > A ? 540 : 190) + 118, 1212), q); p.elB = ara([0.95, 2.5], hedef(p, 1, 772, 1212), B); p.elTipA = p.elTipB = 'yumruk'; }), k: [t < 6.6 ? cSakin('genis') : cYer(t, 2.4, 0.4), t < 8.0 ? cSakin('acik') : cSakin('mutlu'), t < 7.7 ? cSakin('acik') : cYer(t, 2.6, 2.2)], on: (g, P) => { P.forEach(([K, p], i) => { if (p.catH) yemeOn(g, K, p, p.yv, p.yv > 0.4, t); }); for (const [q, x, h, i, t0] of [[A, 190, 308, 0, 5.95], [B, 890, 772, 1, 7.25], [C, 540, 658, 2, 8.25]]) if (q > 0.02) { g.save(); g.globalAlpha *= Math.min(1, q * 2); kepceP(g, [h, 1212], [kar(h, x + 20 * Math.sign(h - x), 0.92), 1226], 1 - gc(t, t0, t0 + 0.45)); elCiz(g, Kte, 102, [h, 1212], h > 540 && i !== 2 ? 1 : -1, 'yumruk', t, h > x ? -1.2 : 1.2); g.restore(); dusenP(g, x, 1240, 1322, t, t0); } } }); bugP(ctx, 342, 1330, t, 0.6);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 4. "onun tabağına, herkes tabağına patates kızartmasını koydu."  (öbür kuzene ve ona da koyar)
  plan(7.0, 9.72, (u, t) => kamYol(t, [[6.6, 700, 1110, 1.18], [7.9, 640, 1110, 1.16], [10.1, 540, 1120, 1.26]]), (ctx, t) => {
    const A = gc(t, 5.5, 5.9) * (1 - gc(t, 6.5, 6.8)), B = gc(t, 7.0, 7.25) * (1 - gc(t, 7.62, 7.85)), C = gc(t, 7.9, 8.2) * (1 - gc(t, 8.95, 9.3)), tx = kar(365, 715, gc(t, 6.55, 7.05)); const dolu = [gc(t, 5.95, 6.5), gc(t, 7.25, 7.6), gc(t, 8.25, 8.8)]; kahvaltiA(ctx, t, { n: [dolu[0], dolu[2], dolu[1]], kase: 0.96, arka: g => kisiG(g, Kte, tx, 1500, 102, t, 0.4, p => { const y = A > 0.3 ? -0.8 : B > 0.3 ? 0.8 : C > 0.3 ? -0.8 : 0; yuz(p, 'acik', [y, 0.8], 0.6, 0, 0.9); p.basEgim = 4 * y; const q = Math.max(A, C); p.elA = ara([-0.95, 2.5], hedef(p, 1, (C > A ? 540 : 190) + 118, 1212), q); p.elB = ara([0.95, 2.5], hedef(p, 1, 772, 1212), B); p.elTipA = p.elTipB = 'yumruk'; }), k: [t < 6.6 ? cSakin('genis') : cYer(t, 2.4, 0.4), t < 8.0 ? cSakin('acik') : cSakin('mutlu'), t < 7.7 ? cSakin('acik') : cYer(t, 2.6, 2.2)], on: (g, P) => { P.forEach(([K, p], i) => { if (p.catH) yemeOn(g, K, p, p.yv, p.yv > 0.4, t); }); for (const [q, x, h, i, t0] of [[A, 190, 308, 0, 5.95], [B, 890, 772, 1, 7.25], [C, 540, 658, 2, 8.25]]) if (q > 0.02) { g.save(); g.globalAlpha *= Math.min(1, q * 2); kepceP(g, [h, 1212], [kar(h, x + 20 * Math.sign(h - x), 0.92), 1226], 1 - gc(t, t0, t0 + 0.45)); elCiz(g, Kte, 102, [h, 1212], h > 540 && i !== 2 ? 1 : -1, 'yumruk', t, h > x ? -1.2 : 1.2); g.restore(); dusenP(g, x, 1240, 1322, t, t0); } } }); bugP(ctx, 342, 1330, t, 0.6);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 5. "Benim tabaktaki patates kızartması bitti."  (son çubuk da biter; boş tabağa bakar)
  plan(9.72, 12.44, (u, t) => kamYol(t, [[9.3, 540, 1120, 1.3], [12.9, 540, 1170, 1.62]]), (ctx, t) => {
    const v = Math.pow(sinirla(0.5 + 0.62 * Math.sin((t - 9.7) * 3.3 - 0.4)), 1.4) * (1 - gc(t, 11.0, 11.3)), n = t < 10.2 ? 0.2 : t < 11.0 ? 0.1 : 0, b = gc(t, 11.2, 11.8); kahvaltiA(ctx, t, { n: [0.8, n, 0.75], kase: 0.8, k: [cYer(t, 2.4, 0.4), (p, K, x) => { yuz(p, v > 0.7 ? 'mutlu' : 'acik', [0, 0.95], 0.6, -0.7 * b, 0.6 - 0.75 * b); p.basEgim = 2 + 3 * b; yemeP(p, K, x, v); p.yv = v; }, cYer(t, 2.6, 2.2)], on: (g, P) => P.forEach(([K, p], i) => yemeOn(g, K, p, p.yv, p.yv > 0.4, t)) });
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 6. "Diyemedim ki: Teyze, bana oradan bir tabak daha koy."  (düşünde ister; gerçekte susar)
  plan(12.44, 16.02, (u, t) => kamYol(t, [[12.0, 540, 960, 1.02], [16.5, 540, 960, 1.08]]), (ctx, t) => {
    const a = gc(t, 12.8, 13.3) * (1 - gc(t, 15.3, 15.9)); kahvaltiA(ctx, t, { n: [0.7, 0, 0.7], kase: 0.7, arka: g => kisiG(g, Kte, 720, 1500, 102, t, 0.4, p => { yuz(p, 'mutlu', [0.8, 0.6], 0.6, 0, 0.9); p.basEgim = 8; p.elB = hedef(p, 1, 838, 1200); p.elTipB = 'acik'; p.elAciB = derece(150); }), k: [cYer(t, 2.2, 0.4), (p, K, x) => { const b = gc(t, 15.2, 15.8); yuz(p, 'acik', [kar(0.8, 0, b), kar(-0.7, 0.9, b)], 0.7, -0.9, -0.15); p.basEgim = kar(5, 0, b); }, cYer(t, 2.5, 2.2)], on: (g, P) => P.forEach(([K, p]) => { if (p.catH) yemeOn(g, K, p, p.yv, p.yv > 0.4, t); }) }); dusH(ctx, 330, 560, 270, 190, 470, 900, a, g => { g.fillStyle = '#fff4dc'; g.fillRect(-320, -240, 640, 480); g.save(); g.translate(-6, 34); g.scale(0.68, 0.68); const p = dur(-120, 330, 118, t, 0.7, Kco.cocuk); yuz(p, 'mutlu', [0.5, -0.2], 0.8, 0, 1); const E = [-30, 142]; p.elA = hedef(p, Kco.cocuk, -190, 150); p.elB = hedef(p, Kco.cocuk, 20, 150); insanCiz(g, Kco, p, t); tabakP(g, -84, 140, 0.92, gc(t, 13.7, 14.6), t); const q = dur(210, 560, 88, t, 0.2); yuz(q, 'mutlu', [-0.5, 0.4], 0.6, 0, 1); q.basEgim = -6; q.elA = hedef(q, 1, 70, 60); q.elB = [0.8, 2.4]; insanCiz(g, Kte, q, t); kepceP(g, [70, 60], [-20, 74], 1 - gc(t, 13.7, 14.3)); elCiz(g, Kte, 88, [70, 60], -1, 'yumruk', t, -1.2); dusenP(g, -70, 84, 130, t, 13.7); g.restore(); });
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 7. "Durdum, durdum, durdum…"  (gözleri dolar)
  plan(16.02, 17.86, (u, t) => kamYol(t, [[15.6, 540, 960, 1.0], [18.3, 540, 930, 1.14]]), (ctx, t) => {
    mutB(ctx, t, 9, 540, 1000, 1.25); isikli(ctx, g => { const p = dur(540, 2010, 262, t, 0.7, Kco.cocuk), b = gc(t, 16.3, 17.6); yuz(p, 'yari', [0.1 * Math.sin(t * 0.7), 0.75], 0.55, -1.1, -0.35 - 0.25 * b); p.basEgim = 1.4 * Math.sin(t * 1.1); p.elA = [-0.6, 2.7]; p.elB = [0.6, 2.7]; nefes(p, t, 1.8); insanCiz(g, Kco, p, t); gozYasi(g, Kco, p, -1, aralik(t, 16.9, 18.0) * 1.1); gozYasi(g, Kco, p, 1, aralik(t, 17.3, 18.5) * 1.1); }, GUN); kararti(ctx, 0.12);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 8. "En son patladım, odaya gittim, ağladım."  (odada tek başına, yüzü ellerinde)
  plan(17.86, 19.76, (u, t) => kamYol(t, [[17.4, 540, 1080, 1.02], [20.2, 540, 1180, 1.2]]), (ctx, t) => {
    odaY(ctx, t, 1); kararti(ctx, 0.16, '40,40,80'); isikli(ctx, g => { cocB(g, Kco, 540, 1640, 136, t, 0.7, p => { const h = 6 * Math.abs(Math.sin(t * 5.2)); yuz(p, 'kapali', [0, 0.8], 0.9, -1.2, -0.7); p.basEgim = 3 + 1.4 * Math.sin(t * 5.2); p.y += h * 0.7; p.elA = [-0.92, -0.25]; p.elB = [0.92, -0.25]; p.elTipA = p.elTipB = 'acik'; p.elAciA = 0.25; p.elAciB = -0.25; }); fotoA(g, 838, 1560, 0.62, 0.16); }, GEC); isikHale(ctx, 540, 1200, 420, 0.22, '#ffe6b8');
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 9. "O zaman annemin öldüğünü anladım."  (tabağını hep dolduran annesi ışığa karışıp kaybolur)
  plan(19.76, 21.3, (u, t) => kamYol(t, [[19.3, 560, 1090, 1.24], [21.8, 560, 1090, 1.32]]), (ctx, t) => {
    const a = 1 - gc(t, 20.2, 21.1); kahvaltiA(ctx, t, { n: [0.5, 0, 0.5], kase: 0.5, arka: g => { isikHale(g, 700, 960, 330, 0.7 * Math.sin(Math.PI * aralik(t, 19.9, 21.3)), '#fff0c4'); gorun(g, a, c => kisiG(c, Kan, 700, 1500, 100, t, 0.4, p => { yuz(p, 'mutlu', [-0.6, 0.5], 0.6, 0, 1); p.basEgim = -9; p.elA = hedef(p, 1, 634, 1196); p.elTipA = 'acik'; p.elAciA = derece(-140); })); }, k: [cSakin('acik'), (p, K, x) => { yuz(p, 'acik', [0.2, 0.8], 0.9, -1.1, -0.4); p.basEgim = 4; }, cSakin('acik')], on: (g, P) => gozYasi(g, Kco, P[1][1], 1, aralik(t, 20.3, 21.4) * 1.1) }); isikTane(ctx, t, 690, 1180, 16, 620, 120, 1 - a);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 10. "Dedim: demek ki benim annem ölmüş."  (yine sahil; arkadaşı omzuna elini koyar)
  plan(21.3, 23.36, (u, t) => kamYol(t, [[20.8, 540, 1050, 1.14], [23.8, 540, 1060, 1.24]]), (ctx, t) => {
    sahilM(ctx, t, 0); const k = gc(t, 21.9, 22.7); ucDost(ctx, t, p => { yuz(p, 'acik', [0, 0.6], 0.8, -0.9, -0.2); kon(p, t, S_G, -0.25); p.basEgim = 2 * Math.sin(t * 0.9); p.elA = [-0.6, 1.95]; p.elB = [0.6, 1.95]; G1 = p; }, p => { yuz(p, 'acik', [0.8, 0.2], 0.6, -0.9, -0.2); p.basEgim = 7; p.elB = ara([0.5, 2.1], hedef(p, 1, 424, 1262), k); }, p => { yuz(p, 'acik', [-0.8, 0.3], 0.6, -0.9, -0.2); p.basEgim = -6; }); isikli(ctx, g => { if (k > 0.8) elCiz(g, Kd1, 98, [430, 1262], 1, 'acik', t, derece(-160)); gozYasi(g, Kge, G1, 1, aralik(t, 22.0, 23.3) * 1.1); }, AKS);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 11. "Şurada bir canımız yansın, ağlama ihtiyacı hissedelim,"  (parkta düşüp dizi sıyrılan çocuk)
  plan(23.36, 26.62, (u, t) => kamYol(t, [[22.9, 540, 1000, 1.04], [27.0, 470, 1110, 1.22]]), (ctx, t) => {
    oyunParki(ctx, t); isikli(ctx, g => { skuterP(g, 800, 1610, 1.0); cocG(g, Kco, 850, 1430, 84, t, 1.4, p => { yuz(p, 'acik', [-0.7, 0.4], 0.8, -0.8, -0.1); }); const b = gc(t, 23.6, 24.2); cocB(g, Kk1, 430, 1640, 138, t, 0.6, p => { yuz(p, t > 25.4 ? 'kapali' : 'acik', [0.3, 0.9], 0.9, -1.2 * b, -0.6 * b); p.basEgim = 4 + Math.sin(t * 4.5); p.elA = [-0.2, 2.35]; p.elB = [0.85, 2.3]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(120); p.elAciB = derece(-130); K2 = p; }); g.save(); g.translate(556, 1580); g.fillStyle = 'rgba(214,60,60,0.8)'; g.beginPath(); g.ellipse(0, 0, 20, 12, 0.2, 0, 7); g.fill(); g.strokeStyle = 'rgba(160,40,46,0.8)'; g.lineWidth = 3; for (const q of [-9, 0, 9]) { g.beginPath(); g.moveTo(q - 8, -7); g.lineTo(q + 6, 8); g.stroke(); } g.restore(); gozYasi(g, Kk1, K2, -1, aralik(t, 24.4, 25.6) * 1.1); gozYasi(g, Kk1, K2, 1, aralik(t, 25.2, 26.4) * 1.1); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 12. "ne deriz? Anne!"  (annesi koşup sarılır; öbür çocuk uzaktan bakar)
  plan(26.62, 28.1, (u, t) => kamYol(t, [[26.2, 500, 1100, 1.16], [28.6, 560, 1090, 1.1]]), (ctx, t) => {
    oyunParki(ctx, t); isikli(ctx, g => { cocG(g, Kco, 900, 1440, 88, t, 1.4, p => { yuz(p, 'acik', [-0.9, 0.3], 0.9, -1.0, -0.2); p.basEgim = -4; p.elA = [-0.4, 2.1]; p.elB = [0.4, 2.1]; }); sarilH(g, Kte, Kk1, 440, 1650, 112, t, 0.4, { cg: 'kapali' }); }, GUN); kalpUcus(ctx, t, 440, 1000, 5, 0.8, 120, 260);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 13. "Böyle diyorum, yaranı deşmiyorum değil mi?"  (dostu elini omzuna koyar; o hafifçe gülümser)
  plan(28.1, 30.06, (u, t) => kamYol(t, [[27.7, 540, 1000, 1.04], [30.5, 540, 1000, 1.12]]), (ctx, t) => {
    parkB(ctx, t, 7, 540, 1000, 1.2); isikli(ctx, g => { const a = kisiG(g, Kge, 380, 1960, 158, t, 0.9, p => { const s = Math.sin((t - 28.9) * 5) * gc(t, 28.9, 29.1) * (1 - gc(t, 29.7, 30.0)); yuz(p, t > 29.0 ? 'yari' : 'acik', [0.5, 0.2], 0.6, -0.7, 0.55); p.don = 1.6 * s; p.basEgim = 2; p.elA = [-0.3, 1.5]; p.elTipA = 'acik'; p.elAciA = derece(60); }); kisiG(g, Kd2, 770, 1980, 156, t, 0.2, p => { yuz(p, 'acik', [-0.7, 0.1], 0.6, -0.8, 0.2); p.basEgim = -6; p.elA = hedef(p, 1, 548, 1114); }); elCiz(g, Kd2, 156, [546, 1118], -1, 'acik', t, derece(150)); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 14. "Kardeşim küçüklük yaşta anne babasını trafik kazasında kaybetti de."  (ay ışığında aile fotoğrafı)
  plan(30.06, 33.12, (u, t) => kamYol(t, [[29.6, 540, 1060, 1.04], [31.6, 540, 1180, 1.2], [33.6, 540, 1290, 1.62]]), (ctx, t) => {
    odaY(ctx, t, 0); isikli(ctx, g => { const p = cocB(g, Kco, 540, 1650, 142, t, 0.7, p => { yuz(p, t > 32.2 ? 'kapali' : 'acik', [0, 0.95], 0.8, -1.0, -0.1); p.basEgim = 3; p.elA = [-1.45, 1.75]; p.elB = [1.45, 1.75]; }); fotoA(g, 540, 1392, 0.84, 0.03 * Math.sin(t)); for (const q of [-1, 1]) elCiz(g, Kco, 80, [540 + q * 134, 1400], q, 'yumruk', t, q * -0.5); }, GEC); isikHale(ctx, 540, 1380, 360, 0.42 * gc(t, 30.8, 32), '#ffe4ac'); isikTane(ctx, t, 540, 1330, 14, 760, 190, 0.9 * gc(t, 31.6, 32.6));
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 15. "O yüzden Allah, Cennet-i Firdevs'inde"  (çiçekli yolun sonunda annesi ve babası bekler)
  plan(33.12, 34.9, (u, t) => kamYol(t, [[32.6, 540, 960, 1.0], [35.4, 540, 1010, 1.12]]), (ctx, t) => {
    parkYolu(ctx, t); isinlar(ctx, 540, 1010, 1000, 0.9, t, '#fff4cc'); isikHale(ctx, 540, 1060, 560, 0.75, '#fff2c4'); isikli(ctx, g => { for (const [K, x, s] of [[Kan, 446, -1], [Kba, 640, 1]]) kisiG(g, K, x, 1330, 50, t, s, p => { yuz(p, 'mutlu', [0, 0], 0.7, 0, 1); acEl(p, 0.7); }); yuruS(g, Kge, 540, 1720 - 34 * (t - 33), 96, t, 0.3); }, GUN); yaprakYagmuru(ctx, t, 16);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 16. "buluştursun inşallah sizleri."  (üçü kucaklaşır)
  plan(34.9, 36.28, (u, t) => kamYol(t, [[34.5, 540, 1080, 1.06], [36.8, 540, 1060, 1.14]]), (ctx, t) => {
    parkYolu(ctx, t); isinlar(ctx, 540, 960, 1000, 1, t, '#fff4cc'); isikHale(ctx, 540, 1000, 640, 0.8, '#fff2c4'); isikli(ctx, g => { const B = []; for (const [K, x, z, R, f, e] of [[Kan, 330, 1630, 100, 1.1, 8], [Kba, 762, 1630, 104, 1.7, -8], [Kge, 545, 1650, 104, 0.3, -4]]) { golge(g, x, z + 4, R * 1.5, 0.28); const p = dur(x, z, R, t, f); yuz(p, 'mutlu', [0, 0], 0.7, -0.2, 1); p.basEgim = e + 1.2 * Math.sin(t + f); p.elA = [-0.8, 2.4]; p.elB = [0.8, 2.4]; if (K === Kge) { p.elA = hedef(p, 1, 262, 1130); p.elB = hedef(p, 1, 832, 1108); } nefes(p, t); B.push([K, p]); } insanCiz(g, Kge, B[2][1], t); insanCiz(g, Kan, B[0][1], t); insanCiz(g, Kba, B[1][1], t); elCiz(g, Kge, 104, [258, 1134], -1, 'acik', t, derece(158)); elCiz(g, Kge, 104, [840, 1112], 1, 'acik', t, derece(-158)); }, GUN); kalpUcus(ctx, t, 540, 960, 8, 0.9, 260, 330); yaprakYagmuru(ctx, t, 16);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 17. "İnşallah çok büyük mükâfatlar var size."  (açılan avuçlarına ışık yağar)
  plan(36.28, 38.24, (u, t) => kamYol(t, [[35.8, 540, 980, 1.02], [38.7, 540, 1000, 1.12]]), (ctx, t) => {
    tepeM(ctx, t, 1); isikHale(ctx, 540, 620, 560, 0.6, '#fff0c0'); isikli(ctx, g => kisiG(g, Kge, 540, 1960, 168, t, 0.9, p => { yuz(p, 'acik', [0, -0.7], 0.8, -0.5, 0.75); p.basEgim = 1.5 * Math.sin(t); avucAc(p, 0.05 * Math.sin(t * 1.4)); }), GUN); for (let i = 0; i < 22; i++) { const v = (t * 0.42 + i / 22) % 1, X = 540 + 330 * Math.sin(i * 2.4) * (1 - 0.72 * v), Y = kar(260, 1150, v * v); parilti(ctx, X, Y, 12 + (i % 4) * 6, 0.95 * Math.sin(Math.PI * Math.min(1, v * 1.04)), i % 3 ? '#ffe29a' : '#fff6d8'); } sihirI(ctx, t, 540, 1160, 240, 0.8 * gc(t, 36.4, 37.4));
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 18. "Yani Allah öyle sevmiş ki demiş: Millet ana babaya sığınsın,"  (herkes anne babasının elinde; o tek başına)
  plan(38.24, 41.4, (u, t) => kamYol(t, [[37.8, 540, 1010, 1.0], [39.8, 560, 1010, 1.02], [41.9, 700, 1080, 1.28]]), (ctx, t) => {
    mahalleM(ctx, t); isikli(ctx, g => { const d = -34 + 5 * (t - 38.2); for (const [K, x, z, R, f] of [[Kd1, 196, 1500, 88, 0.4], [Kte, 520, 1500, 86, 1.3]]) kisiG(g, K, x + d, z, R, t, f, p => { yuz(p, 'mutlu', [0.4, 0.4], 0.6, 0, 0.95); p.basEgim = 5; p.elB = hedef(p, 1, x + d + 84, 1318); }); for (const [K, x, z, R, f] of [[Kk1, 340, 1540, 104, 0.7], [Kk2, 662, 1536, 100, 2.0]]) { cocG(g, K, x + d, z, R, t, f, p => { yuz(p, 'mutlu', [-0.4, -0.4], 0.8, 0, 1); p.basEgim = -4; p.elA = hedef(p, K.cocuk, x + d - 60, 1318); }); elCiz(g, K === Kk1 ? Kd1 : Kte, 86, [x + d - 60, 1318], 1, 'yumruk', t, 0.3); } cocG(g, Kco, 912, 1610, 122, t, 1.4, p => { yuz(p, 'acik', [-0.9, -0.1], 0.9, -1.0, -0.15); p.basEgim = -3; p.elA = [-0.35, 2.0]; p.elB = [0.35, 2.0]; }); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 19. "ama sen sadece Bana sığın, demiş sana. Öyle sevmiş seni."  (yıldızların altında onu saran ışık)
  plan(41.4, 44.82, (u, t) => kamYol(t, [[41, 540, 1000, 1.02], [45.3, 540, 1080, 1.2]]), (ctx, t) => {
    geceTepeM(ctx, t); const a = gc(t, 41.6, 43.2); ctx.save(); ctx.globalCompositeOperation = 'screen'; const q = ctx.createLinearGradient(0, -200, 0, 1660); q.addColorStop(0, `rgba(255,240,190,${0.5 * a})`); q.addColorStop(1, `rgba(255,232,170,${0.12 * a})`); ctx.filter = 'blur(26px)'; ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(440, -260); ctx.lineTo(640, -260); ctx.lineTo(880, 1660); ctx.lineTo(200, 1660); ctx.fill(); ctx.restore(); isikHale(ctx, 540, 1330, 470, 0.75 * a, '#ffe9b4'); nurYer(ctx, 540, 1650, 420, 0.8 * a); isikli(ctx, g => cocB(g, Kco, 540, 1640, 140, t, 0.7, p => { const b = gc(t, 42.4, 43.2); yuz(p, 'acik', [0, kar(0.6, -0.8, a)], 0.8, -0.7 * (1 - b), kar(-0.1, 0.95, b)); p.basEgim = kar(4, -2, a); p.elA = ara([-0.5, 2.1], [-0.42, 1.2], b); p.elB = ara([0.5, 2.1], [0.42, 1.2], b); p.elTipA = p.elTipB = 'acik'; }), a > 0.5 ? GUN : GEC); isikTane(ctx, t, 540, 1560, 20, 900, 300, a);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 20. "Efendimiz'in de anne babasını ufaklık yaşlarında alıyor."  (yeşil kubbe; yalnız nur ve gül yaprakları)
  plan(44.82, 47.98, (u, t) => kamYol(t, [[44.4, 540, 1000, 1.0], [48.4, 560, 900, 1.16]]), (ctx, t) => {
    safak(ctx, t); isikHale(ctx, 680, 700, 460, 0.55 + 0.08 * Math.sin(t * 1.3), '#fff4cc'); isikli(ctx, g => { yuruS(g, Kge, 470, 1700 - 14 * (t - 44.8), 92, t, 0.3, { elB: [1.0, 2.35], har: 0.3 }); yuruS(g, Kco, 640, 1712 - 14 * (t - 44.8), 104, t, 1.1, { elA: [-1.35, 1.75], har: 0.3 }); }, GUN); yaprakYagmuru(ctx, t, 22);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 21. "Öyle diyor yani."  (yüzüne vuran ışık)
  plan(47.98, 49.68, (u, t) => kamYol(t, [[47.5, 540, 980, 1.02], [50.1, 540, 960, 1.1]]), (ctx, t) => {
    bulanik(ctx, 'safB', g => safak(g, 0), 8, 560, 900, 1.3); isikli(ctx, g => { const p = kisiG(g, Kge, 540, 1990, 172, t, 0.9, p => { yuz(p, 'yari', [0.2, -0.3], 0.7, -0.8, 0.6); p.basEgim = 2 * Math.sin(t * 0.8); kalpEl(p, gc(t, 48.0, 48.7)); }); gozYasi(g, Kge, p, -1, aralik(t, 48.2, 49.7) * 1.1); }, GUN); isikHale(ctx, 300, 700, 460, 0.4, '#fff0c0');
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 22. "Sen, Benim çok hususi sevdiğimsin, diyor."  (camide, inen ışığın altında)
  plan(49.68, 52.24, (u, t) => kamYol(t, [[49.2, 540, 1000, 1.02], [52.7, 540, 1040, 1.14]]), (ctx, t) => {
    camiM(ctx, t); const a = gc(t, 49.9, 51); isikHale(ctx, 540, 1020, 520, 0.7 * a, '#fff2c4'); nurYer(ctx, 540, 1660, 420, 0.7 * a); isikli(ctx, g => { const p = duada(g, Kge, 540, 1650, 122, t, 0.7, 'acik', [0, -0.6], 0.85, 0); insanCiz(g, Kge, p, t); }, GUN); isikTane(ctx, t, 540, 1560, 18, 1000, 280, a); kalpUcus(ctx, t, 540, 960, 6, 0.8 * a, 220, 300);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 23. "Sen, Benden başkasına daralınca sığınmayacaksın."  (telefonu bırakır; seccadesi aydınlanır)
  plan(52.24, 55.3, (u, t) => kamYol(t, [[51.8, 540, 1000, 1.02], [55.7, 540, 1030, 1.1]]), (ctx, t) => {
    odaY(ctx, t, 0); const k = gc(t, 53.5, 54.2), n = gc(t, 54.0, 54.9); isikHale(ctx, 790, 1560, 360, 0.7 * n, '#ffe2a0'); seccade(ctx, 800, 1500, 1690, 104, 150); isikli(ctx, g => { const p = kisiG(g, Kge, 370, 1640, 116, t, 0.9, p => { yuz(p, 'acik', [kar(0.3, 0.9, k), kar(0.6, 0.5, k)], 0.7, kar(-0.9, -0.3, k), kar(-0.35, 0.45, k)); p.basEgim = kar(-3, 6, k); p.elA = kar(0, 1, k) > 0.5 ? [-0.95, 2.6] : [-0.85, 2.45]; p.elB = ara([0.75, 0.95], [0.95, 2.55], k); p.elTipB = 'yumruk'; p.elAciB = kar(0.1, 0, k); }); const [X, Y] = elYeri(p, p.elB, 1); telP(g, X + 4, Y - 46 * (1 - k) + 20 * k, 0.86, kar(0.06, 0.3, k), 1 - k); elCiz(g, Kge, 116, [X, Y], 1, 'yumruk', t, 0.1); }, GEC); isikTane(ctx, t, 800, 1560, 14, 760, 130, n);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 24. "Herkes bir perdeye ağlayabilir, anne baba diye. Caizdir de."  (perdeye düşen sıcak gölgeler)
  plan(55.3, 58.88, (u, t) => kamYol(t, [[54.9, 540, 960, 1.0], [59.3, 540, 1000, 1.1]]), (ctx, t) => {
    perdeA(ctx, t, 0, gc(t, 55.7, 56.8)); isikli(ctx, g => { arkaDur(g, Kd2, 540, 1740, 104, t, 0.3, { basEgim: 5 + 1.4 * Math.sin(t * 3.2), egim: 1.2, elA: [-0.98, 2.8], elB: [1.35, 0.5], elTipB: 'acik' }); }, AKS);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 25. "Ama sen, perdeye de ağlamayacaksın, diyor."  (perde açılır; ardı ışık)
  plan(58.88, 60.5, (u, t) => kamYol(t, [[58.4, 540, 960, 1.02], [61.0, 540, 940, 1.16]]), (ctx, t) => {
    perdeA(ctx, t, yumusak(aralik(t, 59.0, 60.4)), 1 - gc(t, 58.8, 59.4)); isikHale(ctx, 540, 820, 700, 0.7 * gc(t, 59.4, 60.4), '#fff6d8'); isikli(ctx, g => { arkaDur(g, Kge, 540, 1740, 106, t, 0.3, { basEgim: -3 * gc(t, 59.4, 60.2) }); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 26. "Kime ağlayacaksın? Bana ağlayacaksın."  (ışığın önünde diz çöker, gözyaşı huzura döner)
  plan(60.5, 62.2, (u, t) => kamYol(t, [[60.1, 540, 1040, 1.06], [62.6, 540, 1060, 1.18]]), (ctx, t) => {
    perdeA(ctx, t, 1, 0); isikHale(ctx, 540, 900, 760, 0.8, '#fff6d8'); nurYer(ctx, 540, 1680, 460, 0.8); isikli(ctx, g => { const p = duada(g, Kge, 540, 1670, 124, t, 0.7, 'kapali', [0, 0], 0.6, 0); insanCiz(g, Kge, p, t); gozYasi(g, Kge, p, -1, aralik(t, 60.7, 61.9) * 1.1); gozYasi(g, Kge, p, 1, aralik(t, 61.0, 62.3) * 1.1); }, GUN); isikTane(ctx, t, 540, 1560, 18, 1000, 300, 0.9);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 27. "Sen özel adamsın yani. Tebrik ediyoruz seni."  (arkadaşları omuz omuza kutlar)
  plan(62.2, 65.5, (u, t) => kamYol(t, [[61.8, 540, 1040, 1.08], [66.0, 540, 1000, 1.0]]), (ctx, t) => {
    tepeM(ctx, t, 0); isikHale(ctx, 540, 1100, 560, 0.5, '#fff0c0'); const k = gc(t, 62.5, 63.3), e = Math.sin(t * 5) * gc(t, 63.3, 63.6) * (1 - gc(t, 64.8, 65.2)); isikli(ctx, g => { const B = []; for (const [K, x, R, f, q] of [[Kd1, 262, 100, 1.1, 6], [Kd2, 818, 98, 1.7, -6], [Kge, 540, 106, 0.3, 0]]) { golge(g, x, 1664, R * 1.5, 0.3); const p = dur(x, 1660, R, t, f); yuz(p, 'mutlu', [0, 0], 0.7, 0, 1); p.basEgim = q + 1.6 * Math.sin(t * 1.3 + f); p.elA = [-0.85, 2.55]; p.elB = [0.85, 2.55]; nefes(p, t); B.push([K, p]); } B[0][1].elA = ara([-0.9, 2.5], [-1.5, -0.6 + 0.12 * e], k); B[0][1].elTipA = 'yumruk'; B[1][1].elB = ara([0.9, 2.5], [1.5, -0.6 - 0.12 * e], k); B[1][1].elTipB = 'yumruk'; B[0][1].elB = hedef(B[0][1], 1, 446, 1108); B[1][1].elA = hedef(B[1][1], 1, 636, 1108); kalpEl(B[2][1], k); insanCiz(g, Kge, B[2][1], t); insanCiz(g, Kd1, B[0][1], t); insanCiz(g, Kd2, B[1][1], t); elCiz(g, Kd1, 100, [450, 1112], 1, 'acik', t, derece(-150)); elCiz(g, Kd2, 98, [632, 1112], -1, 'acik', t, derece(150)); }, GUN); yaprakYagmuru(ctx, t, 18); kalpUcus(ctx, t, 540, 940, 6, 0.8 * k, 280, 260);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 28. "Efendimiz Aleyhisselatü Vesselam"  (tan vakti Medine; ışıklı mescide yürüyen genç)
  plan(65.5, 68.3, (u, t) => kamYol(t, [[65.0, 540, 1010, 1.0], [68.8, 540, 1080, 1.18]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0; yolA(ctx, t, k, 1, { kapi: () => kapiIci(ctx, 1, t) }); isikHale(ctx, 540, 1110, 420, 0.75, '#fff0c0'); isikli(ctx, g => { const x = 552, z = 1640 - 34 * (tt - 65.4), o = { x, zemin: z, R: 76, basEgim: 0, egim: 0.8 * Math.sin(tt * 3.0) }; golge(g, x, z + 4, 120, 0.36); arkaKisi(g, SHB, Object.assign({ faz: tt * 3.0, har: 0.45, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o), tt); taylasan(g, SHB, o, tt); }, IG_nur);
  }, { gec: { tip: 'sis', s: 1.0 }, on: TOZ }),
  // 29. "anne hakkından bahsederken o kadar üzerinde durdular ki,"  (yalnız nur; ashab arkadan)
  plan(68.3, 71.94, (u, t) => kamYol(t, [[67.8, 540, 1080, 1.08], [72.4, 540, 1020, 1.0]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0; mescA(ctx, t, 1); nurA(ctx, 540, 860, 0.8, t, 0.4); isikli(ctx, g => { cemaatA(g, tt, 60); sahA(g, 548, 1660, 106, tt, { basEgim: 2 * Math.sin(tt) }); }, IG_nur);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 30. "genç bir sahabi dayanamadı."  (oturanların arasından ayağa kalkar)
  plan(71.94, 75.1, (u, t) => kamYol(t, [[71.5, 540, 1100, 1.12], [75.6, 540, 1040, 1.02]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0; mescA(ctx, t, 0.95); const v = yumusak(aralik(tt, 72.6, 73.6)), h = gc(tt, 73.6, 74.4); isikli(ctx, g => { for (const [K, x, z, R, f] of [[KS3, 168, 1440, 84, 1], [KS1, 912, 1444, 84, 2]]) arkaOtur(g, K, x, z, R, tt + f, { basEgim: 5 * gc(tt, 73, 73.8) * (x > 540 ? -1 : 1) }); kalkan(g, SHB, 540, 1520, 94, tt, sinirla(v), { elA: [kar(-0.95, -0.5, h), kar(2.6, 1.35, h)], elB: [kar(0.95, 0.5, h), kar(2.6, 1.35, h)], basEgim: 1.5 * Math.sin(tt * 1.2) }); for (const [K, x, z, R, f] of [[KS2, 236, 1660, 108, 3], [KS3, 858, 1666, 108, 4]]) arkaOtur(g, K, x, z, R, tt + f, { basEgim: 6 * gc(tt, 73.1, 73.9) * (x > 540 ? -1 : 1) }); }, IG_nur);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 31. "Dedi ki: Ya Resulallah,"  (nura dönük, eli göğsünde)
  plan(75.1, 76.86, (u, t) => kamYol(t, [[74.7, 540, 1010, 1.04], [77.3, 540, 980, 1.14]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0; mescA(ctx, t, 1); isikli(ctx, g => kalkan(g, SHB, 540, 1820, 140, tt, 1, { elA: [-0.5, 1.35], elB: [0.95, 2.7], basEgim: 3 + 1.5 * Math.sin(tt * 1.2) }), IG_nur);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 32. "ben kendimi şu andan itibaren anneme vakfettim."  (annesinin dizinin dibinde)
  plan(76.86, 79.58, (u, t) => kamYol(t, [[76.4, 540, 1020, 1.0], [80.1, 560, 1070, 1.14]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  evA(ctx, t, k, { mev: 1 }); const h = gc(t, 5.2, 6.0), m = gc(t, 5.9, 6.5); isikli(ctx, g => { golge(g, 640, 1452, 220, 0.4); const p = bagdas(640, 1450, 100, t, 0.6); yuz(p, m > 0.55 ? 'mutlu' : 'acik', [-0.5, 0.6], 0.5, 0, 0.5 + 0.4 * m); p.basEgim = -6 - 3 * m; p.elA = [kar(-0.7, -1.25, h), kar(2.3, 2.32, h)]; p.elB = [0.6, 2.2]; p.elTipA = 'acik'; p.elAciA = derece(kar(30, -40, h)); nefes(p, t); insanCiz(g, ANN, p, t); }, IG_alt); isikli(ctx, g => { sahA(g, 368, 1640, 122, t, { basEgim: 10 + 3 * h, egim: 3 * h, elB: [kar(1.0, 1.36, h), kar(2.2, 0.42, h)], elAcik: 1 }); }, IG_alt); isikHale(ctx, 500, 1180, 360, 0.35 * m, '#ffe6a8');
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 33. "Ömür boyu, o vefat edinceye kadar hizmetinde olsam,"  (pencerede mevsimler geçer, hizmet sürer)
  plan(79.58, 83.12, (u, t) => kamYol(t, [[79.1, 600, 1010, 1.12], [83.6, 560, 1050, 1.02]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  const mv = 1 + 5 * aralik(t, 7.2, 10.7), ge = Math.max(0, 1 - 2.4 * Math.abs(((mv + 0.5) % 5) - 0.5)); evA(ctx, t, k, { mev: mv, gece: 0.8 * sinirla(ge) }); const gf = yumusak(sinirla(ge)), s = (t * 0.85) % 1, y = Math.sin(Math.PI * yumusak(s)); isikli(ctx, g => { golge(g, 650, 1470, 260, 0.4); kut(g, 420, 1410, 480, 66, 26, '#e8d8b8', 6, KTA); const p = bagdas(660, 1440, 98, t, 0.6); yuz(p, 'acik', [-0.5, 0.4], 0.4, 0, 0.6); p.basEgim = -5 + 2 * y; el(p, [-0.6, 2.4], [0.6, 2.4], 30, -30); nefes(p, t); insanCiz(g, ANN, p, t); yorgan(g, 470, 860, 1270, 1480, 10); }, igKar(IG_alt, IG_kan, gf)); const hx = kar(470, 540, y), hy = kar(1430, 1270, y); isikli(ctx, g => { sahA(g, 300, 1680, 132, t, { basEgim: 6, elB: [(hx - 300) / 132, (hy - 1230) / 132] }); hizmetEsya(g, 4, hx + 16, hy + 2, 0.92); }, igKar(IG_alt, IG_kan, gf));
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 34. "her türlü ihtiyacını görsem,"  (annesini sırtında taşır)
  plan(83.12, 85.0, (u, t) => kamYol(t, [[82.7, 540, 1100, 1.18], [85.5, 540, 1030, 1.04]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  kumTepe(ctx, t, k); isikli(ctx, g => sirtta(g, 540 + 6 * Math.sin(t), 1470 - 16 * (t - 10.7), 84, t), { sol: false, a: 0.12, b: 0.52, isik: '#ffc890', golge: '#3a1238', kenar: 1, kenarRenk: '#ffe0a8' }); sisKat(ctx, t, 1480, 240, 0.4, '#ffb890');
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 35. "âdeta ona kölelik yapsam,"  (ellerine su döker)
  plan(85.0, 86.86, (u, t) => kamYol(t, [[84.6, 540, 1060, 1.06], [87.3, 540, 1080, 1.16]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0; evA(ctx, t, k, { mev: 2 }); isikli(ctx, g => { golge(g, 690, 1470, 230, 0.4); const p = bagdas(690, 1460, 102, tt, 0.6), w = 8 * Math.sin(tt * 4); yuz(p, 'mutlu', [-0.4, 0.8], 0.6, 0, 0.9); p.basEgim = -5; p.elA = hedef(p, 1, 560 + w, 1240); p.elB = hedef(p, 1, 632 - w, 1246); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-70); p.elAciB = derece(-80); nefes(p, tt); insanCiz(g, ANN, p, tt); g.save(); g.beginPath(); g.moveTo(480, 1404); g.quadraticCurveTo(590, 1500, 700, 1404); g.closePath(); boya(g, '#c98a4a', KTA, 6); g.beginPath(); g.ellipse(590, 1404, 110, 26, 0, 0, 7); boya(g, '#bfe0ee', KTA, 6); g.restore(); sahA(g, 300, 1690, 128, tt, { basEgim: 8, elB: [1.75, 0.05], elAcik: 1 }); g.save(); g.translate(540, 1166); g.rotate(1.05); hizmetEsya(g, 0, 0, 40, 0.8); g.restore(); }, IG_alt); ctx.save(); ctx.strokeStyle = 'rgba(170,220,244,0.9)'; ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(584, 1150); ctx.quadraticCurveTo(606, 1190, 604, 1398); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.setLineDash([18, 22]); ctx.lineDashOffset = -tt * 260; ctx.stroke(); ctx.restore();
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 36. "ödeşir miyiz? dedi."  (hizmetleri bir terazide; öbür kefe soru)
  plan(86.86, 89.2, (u, t) => kamYol(t, [[86.4, 540, 1000, 1.02], [89.7, 540, 960, 1.08]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  mescA(ctx, t, 0.75); const a = gc(t, 14.5, 15.0), n = aralik(t, 14.5, 15.5) * 6, e = 0.2 * gc(t, 14.7, 15.6) + 0.012 * Math.sin(t * 2.3); if (a > 0) { ctx.save(); ctx.globalAlpha = a; isikHale(ctx, 540, 640, 640, 0.5, '#fff0c0'); buyukTerazi(ctx, 540, 470, 300, -e, g => { YIGIN.slice(0, 6).forEach(([X, Y], i) => { const v = sinirla(n - i); if (v > 0) { g.save(); g.globalAlpha *= Math.min(1, v * 3); hizmetEsya(g, i, X * 0.95, Y + 6 - 260 * (1 - yumusak(v)), 0.86); g.restore(); } }); }, () => {}); ctx.restore(); const q = gc(t, 15.3, 15.8); if (q > 0) { ctx.save(); ctx.globalAlpha = q; ctx.font = `900 170px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const qx = 540 + 300 * Math.cos(e), qy = 470 + 300 * Math.sin(-e) + 160 + 8 * Math.sin(t * 2.4); isikHale(ctx, qx, qy, 150, 0.9, '#fff0b8'); ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(70,30,40,0.9)'; ctx.strokeText('?', qx, qy); ctx.fillStyle = '#ffd45e'; ctx.fillText('?', qx, qy); ctx.restore(); } }
    isikli(ctx, g => { const h = gc(t, 13.2, 14.0), c = Math.sin(t * 2.6); kalkan(g, SHB, 540, 1700, 118, t, 1, { elA: [kar(-1.0, -1.5, h), kar(2.4, 1.0, h) + 0.07 * c], elB: [kar(1.0, 1.5, h), kar(2.4, 1.0, h) - 0.07 * c], basEgim: -3 + 2 * Math.sin(t * 1.3) }); }, IG_nur);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 37. "Efendimiz Aleyhisselatü Vesselam buyurdu ki:"  (yalnız nur ve gül yaprakları)
  plan(89.2, 91.94, (u, t) => kamYol(t, [[88.7, 540, 1040, 1.04], [92.4, 540, 940, 1.18]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  mescA(ctx, t, 1); nurA(ctx, 540, 860, 0.8, t, 0.45 * gc(t, 16.8, 18)); isikli(ctx, g => { cemaatA(g, t, 110); sahA(g, 548, 1600, 104, t, { basEgim: 6 + 2 * Math.sin(t) }); }, IG_nur);  yaprakYagmuru(ctx, tt, 14);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 38. "Kışın uzun gecesinde"  (uyuyan şehirde tek bir ışık yanar)
  plan(91.94, 93.88, (u, t) => kamYol(t, [[91.4, 540, 920, 1.0], [94.3, 540, 1050, 1.24]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  const y = gc(t, 20.4, 21.0); yolA(ctx, t, k, 0, { kapi: () => kapiIci(ctx, y * (0.92 + 0.08 * Math.sin(t * 11)), t) }); isikHale(ctx, 540, 1110, 400, 0.75 * y, '#ffc070'); ctx.save(); ctx.globalAlpha = 0.4 * y; ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(14px)'; ctx.fillStyle = gradD(ctx, 1262, 1800, [[0, 'rgba(255,192,112,1)'], [1, 'rgba(255,192,112,0)']]); ctx.beginPath(); ctx.moveTo(450, 1262); ctx.lineTo(630, 1262); ctx.lineTo(790, 1800); ctx.lineTo(290, 1800); ctx.fill(); ctx.restore(); sisKat(ctx, t, 1420, 260, 0.35, '#a8b8f0');  ruzgarA(ctx, t, 12, 0.7);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 39. "bir kerecik kalkıp seni emzirmesine karşılık olamaz."  (sıcak yatağından kalkıp yavrusunu kucağına alır)
  plan(93.88, 97.4, (u, t) => kamYol(t, [[93.4, 470, 1050, 1.04], [95.4, 560, 1050, 1.08], [97.9, 630, 1020, 1.2]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  evA(ctx, t, k, { mev: 0, gece: 0.9 }); const kl = gc(t, 21.6, 22.25), yr = yumusak(aralik(t, 22.2, 23.0)), al = yumusak(aralik(t, 23.05, 23.85)), uz = gc(t, 22.7, 23.1), sr = gc(t, 23.75, 24.3), x = kar(330, 640, yr), z = kar(1520, 1470, yr), w = Math.sin((t - 22.2) * 9) * Math.sin(Math.PI * aralik(t, 22.2, 23.0)); mumU(ctx, 980, 1330, 1.15, t); isikHale(ctx, 980, 1190, 640, 0.6, '#ffb860'); const bs = 0.05 * Math.sin(t * 4.4) * (1 - al);
    isikli(ctx, g => { kut(g, 90, 1476, 520, 80, 30, '#e8d8b8', 6, KTA); kut(g, 110, 1430, 170, 70, 30, '#f7ead2', 5, KTA); const M = q => { const p = dur(x, z + 250 * (1 - kl) - 8 * Math.abs(w), 92, t, 0.4); yuz(p, kl < 0.5 ? 'yari' : al > 0.7 ? 'mutlu' : 'acik', [0.7, 0.4], 0.5, 0, 0.35 + 0.35 * al); p.don = 0.25 * (1 - sr); p.basEgim = 4 + 8 * al - 6 * (1 - kl); p.egim = 2 * w + 11 * uz * (1 - al); nefes(p, t); if (yr < 0.5) { el(p, [-0.6, 2.2], [0.8, 2.2], 20, -20); insanCiz(q, ANG, p, t); return; } const bk = [kar(856, p.x + 16, al), kar(1404, p.y + 103, al) - 50 * Math.sin(Math.PI * al), kar(1.0, 0.78, al), kar(0, -0.16, al), al < 0.45 ? 1416 : 0], A = hedef(p, 1, bk[0] - 60 * bk[2], bk[1] + 40 * bk[2]), B = hedef(p, 1, bk[0] + 54 * bk[2], bk[1] + 30 * bk[2]); p.elA = [kar(-0.7, A[0], uz), kar(2.3, A[1], uz)]; p.elB = [kar(0.8, B[0], uz), kar(2.3, B[1], uz)]; p.elTipA = p.elTipB = 'acik'; p.elAciA = 0.5 * al; p.elAciB = -0.5 * al; anneBebek(q, ANG, p, t, 92, sr, bk); }; if (yr < 0.5) { g.save(); g.beginPath(); g.rect(-400, 0, 1900, kar(1490, 1545, yr * 2)); g.clip(); M(g); g.restore(); g.save(); g.globalAlpha *= 1 - yr * 2; yorgan(g, 150, 540, kar(1330, 1440, kl), 1552, 10); g.restore(); } else { yorgan(g, 170, 520, 1470, 1552, 4); golge(g, x, z + 6, 130, 0.4); } besikA(g, 850, 1560, 1.0, bs, q => { q.beginPath(); q.ellipse(0, -150, 130, 26, 0, 0, 7); boya(q, '#f7ead2', KTA, 5); if (yr < 0.5) { q.save(); q.beginPath(); q.rect(-300, -500, 600, 356); q.clip(); kundakU(q, 6, -156, 1.0, 0); q.restore(); } }); if (yr >= 0.5) M(g); }, IG_kan); if (t < 23) for (let i = 0; i < 2; i++) { const v = (t * 0.9 + i / 2) % 1; ctx.strokeStyle = `rgba(255,224,170,${0.6 * Math.sin(Math.PI * v) * (1 - al)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(800, 1390, 60 + 90 * v, -2.4, -0.9); ctx.stroke(); } if (kl > 0.5) bugu(ctx, x + 60, z - 640, t, 0.8 * (1 - sr));
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 40. "Kışın uzun gecesinde uykudan bir kere kalkıp"  (şalına sarar, sallar)
  plan(97.4, 100.42, (u, t) => kamYol(t, [[97.0, 530, 930, 1.0], [100.9, 530, 900, 1.12]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  kat(ctx, k, 0.5, c => evABul(c, t, 8, 640, 860, 1.12, { gece: 0.9 })); isikHale(ctx, 150, 1100, 640, 0.6, '#ffb860'); isikli(ctx, g => { const s = Math.sin(t * 1.9), p = bust(540 + 12 * s, 812, 172, t, 0.4); yuz(p, t > 26.6 ? 'mutlu' : 'yari', [-0.3, 0.9], 0.4, 0, 0.65); p.basEgim = -9 + 2 * s; p.egim = 1.6 * s; p.elA = [-0.46, 1.62]; p.elB = [0.72, 1.36]; p.elTipA = p.elTipB = 'acik'; p.elAciA = 0.6; p.elAciB = -0.5; nefes(p, t, 1.3); anneBebek(g, ANG, p, t, 172, 1); }, IG_kan); bugu(ctx, 500, 740, t, 0.6); isikHale(ctx, 470, 1010, 260, 0.35 + 0.08 * Math.sin(t * 2), '#ffe6b0');
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 41. "seni emzirmiş olmasının bile karşılığı olmaz bu yaptıkların."  (tek bir gece ağır basar)
  plan(100.42, 103.54, (u, t) => kamYol(t, [[100.0, 560, 940, 1.06], [104.0, 540, 930, 1.02]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  kat(ctx, k, 0.4, c => { sabit(c, 'terGece', g => { g.fillStyle = gradD(g, -200, 2150, [[0, '#0c1236'], [0.5, '#3a2c68'], [0.85, '#b06a5c'], [1, '#e0a468']]); g.fillRect(-320, -200, 1720, 2350); }); yildizlar(c, t, -320, -200, 1720, 1300, 150, 4, 1); }); const d = yumusakGeriAt(aralik(t, 29.25, 29.9)), i = gc(t, 28.1, 29.2), e = kar(0.3, -0.36, d) + 0.014 * Math.sin(t * 2.1) + 0.05 * Math.exp(-3 * Math.max(0, t - 29.7)) * Math.sin((t - 29.7) * 9) * (t > 29.7 ? 1 : 0), ex = 540 + 330 * Math.cos(e), ey = 520 - 330 * Math.sin(e); isinlar(ctx, ex, ey + 100, 1100, 0.6 * d, t, '#ffe8b0'); isikHale(ctx, ex, ey + 120, 520, 0.4 + 0.4 * d, '#ffd890');
    isikli(ctx, g => buyukTerazi(g, 540, 520, 330, -e, q => { YIGIN.slice(0, 8).forEach(([X, Y], j) => { const f = Math.max(0, t - 29.55 - j * 0.03), ucu = 46 * Math.sin(Math.min(1, f * 1.6) * Math.PI); hizmetEsya(q, j, X, Y + 6 - ucu, 0.9); }); }, q => {}), { sol: false, a: 0.1, b: 0.16, isik: '#ffe0a0', golge: '#1a1448', kenar: 0.8, kenarRenk: '#fff0c0' }); isikHale(ctx, 540, 1640, 420, 0.45, '#ffc890'); isikli(ctx, g => sahA(g, 540, 2140 + 60 * (1 - gc(t, 28.6, 29.6)), 96, t, { basEgim: 7 * d }), { sol: false, a: 0.12, b: 0.4, isik: '#ffe0a0', golge: '#141040', kenar: 1, kenarRenk: '#fff0c0' });
    const my = kar(ey - 330, ey + 128, yumusak(aralik(t, 28.1, 29.3))); madalyonU(ctx, ex, my, 158, 1, g => { g.save(); g.fillStyle = '#ffce88'; g.globalAlpha = 0.5; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill(); g.restore(); const s = Math.sin(t * 1.9), p = bust(4 * s, -22, 62, t, 0.4); yuz(p, 'mutlu', [-0.3, 0.8], 0.4, 0, 0.7); p.basEgim = -9 + 2 * s; p.elA = [-0.46, 1.62]; p.elB = [0.72, 1.36]; p.elTipA = p.elTipB = 'acik'; nefes(p, t); anneBebek(g, ANG, p, t, 62, 1); }, ['#e8a868', '#7a4a78'], { isik: '#ffe0a0', guc: 0.7 }); if (t > 29.25) { const v = aralik(t, 29.3, 30.3); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = `rgba(255,236,180,${0.7 * (1 - v)})`; ctx.lineWidth = 14 * (1 - v); ctx.beginPath(); ctx.arc(ex, ey + 250, 80 + 620 * v, 0, 7); ctx.stroke(); ctx.restore(); }
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 42. "Sahabi hayretler içinde"  (elleri iki yana açılır)
  plan(103.54, 105.02, (u, t) => kamYol(t, [[103.1, 540, 1000, 1.02], [105.5, 540, 980, 1.1]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  const d = yumusak(aralik(t, 31.0, 32.5)), z = kar(1.6, 1.0, d); ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900); mescA(ctx, t, 0.9); ctx.restore(); const h = gc(t, 31.05, 31.5); isikli(ctx, g => { kalkan(g, SHB, 540, 1900, 160, t, 1, { elA: [kar(-1.0, -0.95, h), kar(2.4, -0.55, h)], elB: [kar(1.0, 0.95, h), kar(2.4, -0.55, h)], basEgim: -4 * h + 1.5 * Math.sin(t * 1.5) }); }, IG_nur);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 43. "Nasıl olur, ya Resulallah? deyince Efendimiz buyurdular:"  (diz çöker; bakış nura yükselir)
  plan(105.02, 108.82, (u, t) => kamYol(t, [[104.6, 540, 1120, 1.1], [107.2, 540, 1060, 1.04], [109.3, 540, 900, 1.18]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  const n = gc(t, 34.9, 35.9), v = 1 - gc(t, 32.7, 33.4), h = gc(t, 33.0, 33.7), c = Math.sin(t * 2.4); mescA(ctx, t, 0.85 + 0.15 * n); nurA(ctx, 540, 860, 0.8, t, 0.5 * n); isikli(ctx, g => { cemaatA(g, t, 0); kalkan(g, SHB, 550, 1680, 118, t, v, { elA: [kar(-1.0, -1.45, h), kar(2.2, 0.85, h) + 0.06 * c], elB: [kar(1.0, 1.45, h), kar(2.2, 0.85, h) - 0.06 * c], basEgim: -5 * h + 2 * Math.sin(t * 1.3) }); }, IG_nur);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 44. "Çünkü o ne yaptıysa, sen yaşayasın diye yaptı."  (fidanla birlikte bebek, çocuk, genç)
  plan(108.82, 112.88, (u, t) => kamYol(t, [[108.4, 500, 1110, 1.16], [113.4, 540, 980, 1.0]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  avluA(ctx, t, k, 0); const b = yumusak(aralik(t, 36.5, 40.0)), a2 = gc(t, 37.75, 38.25), a3 = gc(t, 39.1, 39.6); golge(ctx, 740, 1412, 90 + 240 * b, 0.4); agacA(ctx, 740, 1410, 0.08 + 0.92 * b, t, { yap: 0.35 + 0.65 * b, c1: '#f29ab0', c2: '#ffe8e4' }); if (b < 0.4) isikHale(ctx, 740, 1300, 220, 0.6 * (1 - b * 2.5), '#fff0b8');
    const IS = IG_alt; if (a2 < 1) gorun(ctx, 1 - a2, c => isikli(c, g => { golge(g, 430, 1496, 140, 0.4); const s = Math.sin(t * 1.9), p = dur(430 + 5 * s, 1490, 98, t, 0.4); yuz(p, 'mutlu', [0, 0.7], 0.4, 0, 0.85); p.basEgim = -8 + 2 * s; p.elA = [-0.46, 1.62]; p.elB = [0.72, 1.36]; p.elTipA = p.elTipB = 'acik'; nefes(p, t); anneBebek(g, ANG, p, t, 98, 0); }, IS)); if (a2 > 0 && a3 < 1) gorun(ctx, a2 * (1 - a3), c => isikli(c, g => { golge(g, 360, 1496, 130, 0.4); const p = dur(360, 1490, 98, t, 0.4), w = Math.sin(t * 5); yuz(p, 'mutlu', [0.6, 0.6], 0.5, 0, 0.95); p.basEgim = 7; p.elA = [-0.9, 2.5]; p.elB = [1.35, 2.35]; nefes(p, t); insanCiz(g, ANG, p, t); golge(g, 556, 1530, 80, 0.4); arkaKisi(g, CCK, { x: 556, zemin: 1526 - 12 * Math.abs(w), R: 100, faz: 0, har: 0, egim: 1.5 * w, basEgim: -9, elA: [-1.25, 1.35], elB: [1.35, 0.1 + 0.2 * w] }, t); }, IS));
    if (a3 > 0) gorun(ctx, a3, c => isikli(c, g => { golge(g, 330, 1496, 130, 0.4); const p = dur(330, 1490, 96, t, 0.4); yuz(p, 'mutlu', [0.6, -0.3], 0.6, 0, 1); p.basEgim = 6; p.elA = [-0.5, 1.5]; p.elB = [0.35, 1.45]; nefes(p, t); insanCiz(g, ANG, p, t); golge(g, 580, 1540, 150, 0.4); arkaKisi(g, SHB, { x: 580, zemin: 1536, R: 104, faz: 0, har: 0, egim: 0.4 * Math.sin(t), basEgim: -5, elA: [-1.05, 2.4], elB: [1.05, 2.4] }, t); taylasan(g, SHB, { x: 580, zemin: 1536, R: 104, basEgim: -5 }, t); }, IS));
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 45. "Ama sen ne yaparsan, onun ölümünü bekleyerek yapacaksın."  (aynı ağaç, güz; son yaprak düşer)
  plan(112.88, 116.9, (u, t) => kamYol(t, [[112.4, 540, 980, 1.0], [117.4, 510, 1080, 1.16]]), (ctx, tt, u) => {
    const t = tt - TS, k = K0;  const g1 = gc(t, 40.3, 41.3), dk = aralik(t, 40.6, 43.0), son = gc(t, 42.9, 43.7); avluA(ctx, t, k, g1); golge(ctx, 740, 1412, 330, 0.4); agacA(ctx, 740, 1410, 1, t, { yap: 0.95 - 0.92 * dk, c1: hexKar('#f29ab0', '#e8742c', g1), c2: hexKar('#ffe8e4', '#ffc050', g1) }); gorun(ctx, g1, c => gulYap(c, t * 1.6, 30, 0.95 * (1 - 0.7 * son), ['#e8742c', '#ffb040', '#c8502c']));
    isikli(ctx, g => { golge(g, 410, 1510, 230, 0.4); const p = bagdas(400, 1500, 94, t, 0.6); yuz(p, son > 0.6 ? 'kapali' : 'yari', [0.4, 0.4], 0.3, 0, 0.45); p.basEgim = 7 + 6 * son; p.elA = [-0.6, 2.3]; p.elB = [1.2, 2.0]; nefes(p, t, 0.7); insanCiz(g, ANN, p, t); g.save(); salA(g, p, 94, '#7a6a98', '#c8b8e0', 0.6); g.restore(); sahA(g, 640, 1610, 116, t, { basEgim: -12 - 3 * son, egim: -2, elA: [-1.45, 1.75], elAcik: 1 }); }, IG_guz); const v = aralik(t, 42.1, 43.6), X = kar(860, 850, v) + 46 * Math.sin(v * 9), Y = kar(760, 1400, v); if (v > 0) { ctx.save(); ctx.translate(X, Y); ctx.rotate(1.2 * Math.sin(v * 9)); isikHale(ctx, 0, 0, 90, 0.8, '#ffc868'); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(0, -26, 34, 0); ctx.quadraticCurveTo(0, 26, -34, 0); boya(ctx, '#ff9a3c', KTA, 4); ctx.restore(); } kararti(ctx, 0.28 * son);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // kapanış: arkadaşları ve küçük bir çocukla omuz omuza
  plan(116.9, 123.6, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -14 }), (ctx, t) => {
    tepeM(ctx, t, 0); const e = Math.sin(t * 1.3); isikHale(ctx, 440, 1240, 480, 0.45, '#ffe2a8'); isikli(ctx, g => { golge(g, 440, 1694, 400, 0.26); const A = dur(196, 1684, 96, t, 1.1), B = dur(684, 1684, 94, t, 1.6), C = dur(440, 1690, 102, t, 0.3); for (const [p, q] of [[A, 1], [B, -1], [C, 1]]) { yuz(p, Math.sin(t * 0.8 + p.x) > -0.5 ? 'mutlu' : 'acik', [0.3 * q, 0], 0.6, 0, 0.95); p.basEgim = q * (4 + e) * (p === C ? 0.4 : 1); nefes(p, t); } A.elA = [-0.95, 2.6]; A.elB = [0.8, 2.6]; B.elA = [-0.8, 2.6]; B.elB = [0.95, 2.6]; C.elA = hedef(C, 1, 280, 1152); C.elB = hedef(C, 1, 604, 1154); insanCiz(g, Kge, C, t); insanCiz(g, Kd1, A, t); insanCiz(g, Kd2, B, t); elCiz(g, Kge, 102, [278, 1168], -1, 'acik', t, derece(158)); elCiz(g, Kge, 102, [606, 1170], 1, 'acik', t, derece(-158)); }, GUN); kalpUcus(ctx, t, 440, 1090, 6, 0.8, 300, 130);
  }, { ton: 0, gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { havadaToz(ctx, t, 26, 0.7, '#ffe6b0'); yaprakYagmuru(ctx, t, 14); } }),
];


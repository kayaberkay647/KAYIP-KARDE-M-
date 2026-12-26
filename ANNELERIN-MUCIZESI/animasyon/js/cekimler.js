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
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const elde = (x, y, s, o = {}) => (g, B) => torbaCiz(g, x * B, y * B, s * B / 100, o);
const BASLIK = { satir: [['Annelerin', 118], ['Mucizesi', 158, 1]], y: 150, son: 2.3 };
const KAP = { t0: 26.8, y: 300, satir: [['Annesinin kıymetini', 98], ['bilenler burada', 118, 1]], ren: ['#ff8a92', '#ee4a72'], el: 'ogulM' };

const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const deger = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; return kar(L[i][1], L[i + 1][1], yumusak(aralik(t, L[i][0], L[i + 1][0]))); };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);
const isikHale = (ctx, x, y, r, a, renk = '#fff0c4') => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, renk, a); ctx.restore(); };
const GUN = { sol: true, a: 0.2, b: 0.12, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.22, b: 0.32, isik: '#ffc98a', golge: '#262454' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.45, 820, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#ffdca8');
// Anlatıcı hiç görünmez; bütün sözler anlatıma aittir, sahnedeki kimsenin ağzı oynamaz.
const Q0 = KARAKTER, AN = Q0.anneM, AG = Q0.anneGencM, CK = Q0.cocukM, AR = Q0.ardaM, OG = Q0.ogulM, TR = Q0.torunM;
const YGM = { sol: true, a: 0.16, b: 0.22, isik: '#dfe8ff', golge: '#2f3560' };
const CEKIMLER = [
  // "Anneler hakkında bilmediğiniz korkunç mucizeler."  (annesine sokulan çocuk)
  plan(0, 2.45, (u, t) => kamYol(t, [[-1, 700, 1000, 1.08], [2.2, 760, 1030, 1.18], [3.2, 780, 1030, 1.22]]), (ctx, t) => {
    salonM(ctx, t); isikHale(ctx, 780, 960, 640, 0.35 + 0.25 * gc(t, 0.3, 1.6), '#ffe9b8');
    isikli(ctx, g => { salonKanepe(g); golge(g, 860, 1394, 130, 0.28); golge(g, 690, 1394, 90, 0.26); const a = otur(870, 1400, 98, t, 1.7), c = otur(700, 1400, 104, t, 0.5, CK.cocuk); yuz(a, 'mutlu', [-0.5, 0.4], 0.7, 0, 0.95); a.don = -0.26; a.basEgim = -9 + 1.2 * Math.sin(t * 1.4); el(a, [-0.5, 2.4], [0.3, 1.8], 40, -58); nefes(a, t); a.elA = hedef(a, 1, 640, 1196); a.elAciA = derece(-64); insanCiz(g, AG, a, t); yuz(c, t > 1.1 ? 'mutlu' : 'acik', [0.5, -0.5], 0.7, 0, 0.95); c.egim = 5; c.basEgim = 11 + 1.2 * Math.sin(t * 1.4 + 1); el(c, [-0.4, 2.2], [0.8, 1.9], 40, -10); nefes(c, t); insanCiz(g, CK, c, t); elCiz(g, AG, 98, [622, 1196], -1, 'acik', t, derece(-64)); }, GUN); kalpHalka(ctx, 870, 1010, t, 0.3, 4); sevgiKalp(ctx, 780, 800, t, 0.7, 6);
  }, { on: HAVA_G }),
  // "Çocuğunun başına gelecek belayı"  (mutfakta içine doğar)
  plan(2.45, 4.72, (u, t) => kamYol(t, [[2.1, 540, 980, 1.06], [3.4, 540, 960, 1.14], [5.2, 540, 940, 1.34]]), (ctx, t) => {
    mutfakM(ctx, t); const k = gc(t, 3.35, 3.65);
    isikli(ctx, g => { const p = dur(540, 1590, 112, t, 1.7); yuz(p, k > 0.4 ? 'genis' : 'acik', [0.1 - 0.75 * k, 0.6 - 0.65 * k], 0.4 + 0.6 * k, 0, 0.6 - 0.75 * k); p.don = -0.24 * k; p.basEgim = 4 - 8 * k; el(p, [kar(-0.5, -0.62, k), kar(2.1, 2.4, k)], [kar(0.4, 0.24, k), kar(1.9, 1.62, k)], 40, kar(-30, -62, k)); nefes(p, t); insanCiz(g, AG, p, t); const E = elYeri(p, p.elA); sofraM(g, 1330, t); if (k < 0.5) suBardagi(g, E[0] + 34, E[1] - 20, 0.8, 0); else suBardagi(g, 236, 1300, 0.8, 0); }, GUN);
    ctx.save(); ctx.globalAlpha = 0.3 * k; ctx.fillStyle = '#5a4a86'; ctx.fillRect(-400, -300, 1900, 2600); ctx.restore(); isikHale(ctx, 560, 1130, 330, 0.7 * k * (0.75 + 0.25 * Math.sin(t * 8)), '#ffb08a'); kalpHalka(ctx, 556, 1110, t, 3.35, 5, '255,196,170');
  }, { gec: { tip: 'sis', s: 0.6 }, on: (ctx, t) => { HAVA_G(ctx, t); rozet(ctx, t, 2.5, 6.75, '1'); } }),
  // "önceden annenin kalbi hisseder."  (topun peşinden yola koşan çocuğu tutar)
  plan(4.72, 6.86, (u, t) => kamYol(t, [[4.3, 560, 1080, 1.05], [6.0, 580, 1090, 1.12], [7.3, 590, 1090, 1.14]]), (ctx, t) => {
    mahalleM(ctx, t); const tut = gc(t, 5.4, 5.62), cx = kar(430, 640, aralik(t, 4.3, 5.5)), ax = kar(40, 470, yumusak(aralik(t, 4.2, 5.55))), bx = kar(640, 1010, aralik(t, 4.4, 5.5)) + 90 * aralik(t, 5.5, 6.6), top = 1640 + 60 * aralik(t, 5.2, 5.9);
    isikli(ctx, g => { golge(g, cx, 1586, 84, 0.3); golge(g, ax, 1584, 120, 0.3); const c = yanKisi(g, CK, { x: cx, zemin: 1582, R: 118, yon: 1, faz: t * 9, har: 1.1 * (1 - tut), egim: 8 - 14 * tut, basEgim: -8 * tut, elOn: [kar(1.7, 0.9, tut), kar(1.0, 1.9, tut)], elArka: [kar(-1.2, 0.4, tut), kar(1.4, 2.0, tut)], bak: [0.5 - 0.7 * gc(t, 5.8, 6.0), -0.1], mutlu: t > 6.2 }, t);
      const a = yuruyen(g, AG, ax, 1580, 104, t, { v: 330, har: 1.0 * (1 - tut), egim: 12 + 4 * tut, basEgim: 6 + 4 * tut, elOn: [kar(1.3, 1.72, tut), kar(1.7, 2.5, tut)], elArka: [kar(-0.6, 1.5, tut), kar(1.8, 2.72, tut)], bak: [0.5, 0.5], mutlu: t > 6.2 }); futbolTopu(g, bx, top - 34 * Math.abs(Math.sin(t * 6)) * (1 - gc(t, 5.6, 6.2)), 34, t * 8); }, GUN);
    arabaM(ctx, kar(1700, -760, aralik(t, 5.2, 6.7)), 1880, 1.36, -1, t); kalpHalka(ctx, 520, 1200, t, 5.5, 3, '255,170,170'); sevgiKalp(ctx, 540, 960, t, 6.0, 4);
  }, { gec: { tip: 'iceri', s: 0.7, p: [556, 1110], g: 0.8 }, on: (ctx, t) => { HAVA_G(ctx, t); rozet(ctx, t, 2.5, 6.75, '1'); } }),
  // "Anneniz sizin herhangi bir işinize izin vermiyorsa,"
  plan(6.86, 10.36, (u, t) => kamYol(t, [[6.5, 560, 1040, 1.04], [10.6, 580, 1040, 1.14]]), (ctx, t) => {
    salonM(ctx, t); const h = gc(t, 8.0, 8.4), sal = Math.sin(t * 4.4) * h * (1 - gc(t, 10.0, 10.3)), don = gc(t, 9.9, 10.3);
    isikli(ctx, g => { salonKanepe(g); golge(g, 330, 1470, 130, 0.3); golge(g, 780, 1470, 130, 0.3); const r = yanKisi(g, AR, { x: 330, zemin: 1464, R: 100, yon: 1, har: 0, faz: 0.4, egim: 2 - 3 * h, basEgim: 1 + 5 * h, elArka: [0.95, 2.0], elOn: [kar(1.5, 0.95, h), kar(1.35, 2.2, h)], bak: [0.4, -0.1 + 0.5 * h], agizG: h > 0.4 ? -0.4 : 1 }, t); kaykayCiz(g, r.elOn[0] - 10, r.elOn[1] + 66, 0.94, -1.22);  elCiz(g, AR, 100, r.elOn, 1, 'yumruk', t, 0.6);
      yanKisi(g, AN, { x: 780, zemin: 1464, R: 96, yon: -1, har: 0, faz: 1.2, egim: 1, basEgim: 1 + 5 * sal, elOn: [kar(1.0, 1.6, h) + 0.18 * sal, kar(2.2, 0.35, h)], elArka: [0.9, 2.3], bak: [0.4, 0.05], agizG: 0.4 }, t); }, GUN);
  }, { gec: { tip: 'sis', s: 0.7 }, on: (ctx, t) => { HAVA_G(ctx, t); rozet(ctx, t, 6.9, 13.4, '2'); } }),
  // "ısrarla o işi yaparsanız"  (dinlemeyip kaykaya atlar)
  plan(10.36, 11.96, KM(540, 1090, 1.05, 960, { zoom: 0.05 }), (ctx, t) => {
    const v = 460, k = gc(t, 11.3, 11.9); kosuYolu(ctx, t, v * (t - 9)); const e = Math.sin(t * 7);
    isikli(ctx, g => { golge(g, 520, 1578, 150, 0.32); kaykayCiz(g, 520, 1580 + 2 * e, 1.05, 0.02 * e); yanKisi(g, AR, { x: 505, zemin: 1538 + 2 * e, R: 98, yon: 1, har: 0.34, faz: 0.9, egim: 9 + 3 * e, basEgim: -5, elOn: [1.8, 0.8 + 0.25 * e], elArka: [-1.6, 0.9 - 0.25 * e], bak: [0.5, 0], gul: k < 0.5 }, t); g.save(); g.translate(1010 - v * (t - 11.4) * 0.9, 1584); g.beginPath(); g.moveTo(-54, 4); g.quadraticCurveTo(-46, -46, 0, -50); g.quadraticCurveTo(50, -44, 58, 4); g.closePath(); boya(g, '#b9b0bc', KONTUR, 5); g.restore(); }, GUN);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = 330 - ((t * 900 + i * 170) % 700), y = 1060 + i * 82; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 130, y); ctx.stroke(); } ctx.restore();
  }, { gec: { tip: 'iceri', s: 0.7, p: [380, 1180], g: 0.7 }, on: (ctx, t) => { HAVA_G(ctx, t); rozet(ctx, t, 6.9, 13.4, '2'); } }),
  // "kötü sonuçlar alırsınız."  (düşen genç, yine annesi yanında)
  plan(11.96, 13.56, KM(560, 1110, 1.12, 960, { zoom: 0.07, dy: 10 }), (ctx, t) => {
    kosuYolu(ctx, 0, 1420); ortuRenk(ctx, '#a9b0d8', 0.42); const k = yumusak(aralik(t, 11.7, 12.9)), ax = kar(160, 372, k), s = Math.sin(t * 3);
    isikli(ctx, g => { golge(g, 690, 1590, 180, 0.34); const p = bagdas(690, 1592, 98, t, 0.4); yuz(p, 'yari', [-0.4, 0.3 - 0.4 * k], 0.3, 0, -0.5); p.kas = { yuk: 0.9, kiz: -0.5 }; p.basEgim = 6 + 1.5 * s; p.don = -0.14; el(p, [-0.7, 2.5], [0.9, 2.6], 30, -30); nefes(p, t, 1.4); insanCiz(g, AR, p, t); g.save(); g.translate(806, 1478); g.rotate(0.3); kut(g, -34, -12, 68, 24, 12, '#ffe2bd', 3.6, KONTUR); kut(g, -12, -11, 24, 22, 3, '#f3c39a', 2.6, KONTUR); g.restore(); kaykayCiz(g, 990, 1640, 0.95, 0.1, 1);
      golge(g, ax, 1592, 130, 0.32); yanKisi(g, AN, { x: ax, zemin: 1588, R: 96, yon: 1, faz: t * 5, har: 0.4 * (1 - k), egim: 8 + 8 * k, basEgim: 6, elOn: [1.5 + 0.7 * k, 1.9 + 0.28 * k], elArka: [1.1 + 0.6 * k, 2.2], bak: [0.4, 0.4], agizG: 0.2 }, t); }, YGM);
  }, { gec: { tip: 'sis', s: 0.6 }, on: (ctx, t) => { havadaToz(ctx, t, 14, 0.4); rozet(ctx, t, 6.9, 13.4, '2'); } }),
  // "Anneleriniz size nasihat ediyorsa, kulaklarınızı dört açıp dinleyin."
  plan(13.56, 18.26, (u, t) => kamYol(t, [[13.2, 560, 1120, 1.06], [15.9, 560, 1100, 1.14], [16.7, 500, 1070, 1.4], [18.8, 500, 1065, 1.46]]), (ctx, t) => {
    tepeM(ctx, t); const k = gc(t, 16.45, 17.0), s = Math.sin(t * 2.6);
    isikli(ctx, g => { g.fillStyle = 'rgba(60,40,70,0.2)'; g.beginPath(); g.ellipse(570, 1560, 420, 30, 0, 0, 7); g.fill(); bankM(g, 570, 1560, 760); const a = otur(730, 1580, 100, t, 1.7), c = otur(430, 1580, 122, t, 0.5, CK.cocuk); yuz(a, 'acik', [-0.8, 0.35], 0.6 + 0.1 * s, 0, 0.75); a.don = -0.32; a.basEgim = -6 + 1.6 * s; el(a, [-1.35, 1.35 + 0.16 * s], [0.5, 2.4], -20 + 8 * s, -44); nefes(a, t); insanCiz(g, AN, a, t); c.basEgim = 6 + 1.4 * Math.sin(t * 1.8); c.don = 0.24; yuz(c, k > 0.3 ? 'genis' : 'acik', [0.7, -0.35], 0.6 + 0.4 * k, 0, 0.9); el(c, [-0.5, 2.4], [0.5, 2.4], 44, -44); nefes(c, t); insanCiz(g, CK, c, t); dortKulak(g, CK, c, k, t); }, GUN);
    for (let i = 0; i < 11; i++) { const v = (t * 0.55 + i / 11) % 1, x = kar(640, 486, v), y = 1110 - 110 * Math.sin(Math.PI * v) - 20 * v, a = Math.sin(Math.PI * v) * gc(t, 14.4, 15.0); if (i % 3) parilti(ctx, x, y + 16 * Math.sin(i * 2.1), 9 + 5 * (i % 3), a, '#ffe08a'); else { ctx.save(); ctx.globalAlpha = a; tacYaprak(ctx, x, y, 15, i + t, Math.sin(t * 2 + i), '#f7a6b8'); ctx.restore(); } }
  }, { gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { HAVA_G(ctx, t); rozet(ctx, t, 13.62, 18.2, '3'); } }),
  // "Size bir şey olsa"  (hasta çocuğun başında sabahlar)
  plan(18.26, 20.2, (u, t) => kamYol(t, [[17.9, 620, 1050, 1.1], [20.8, 650, 1060, 1.22]]), (ctx, t) => {
    salonM(ctx, t, 1); isikHale(ctx, 1120, 760, 620, 0.5, '#ffc27a'); const s = Math.sin(t * 1.6);
    isikli(ctx, g => { lambader(g, 1150, 1330, 560, 1); salonKanepe(g, 1); const c = otur(800, 1400, 124, t, 0.5, CK.cocuk); yuz(c, 'kapali', [0, 0.3], 0.5, 0, 0.1); c.basEgim = 9; el(c, [-0.4, 2.2], [0.5, 2.2], 50, -50); nefes(c, t, 1.6); insanCiz(g, CK, c, t); const [kx, ky] = kafaMerkezi(c); g.save(); g.translate(kx + 4, ky - 42); g.rotate(0.16); kut(g, -58, -15, 116, 32, 12, '#eaf4fa', 4, KONTUR); g.restore(); battaniye(g, 716, 886, c.y + 0.9 * 77, 1392, 6, '#6f9fc4', '#cfe3f0');
      golge(g, 470, 1466, 180, 0.4); yanKisi(g, AN, { x: 470, zemin: 1462, R: 98, yon: 1, diz: true, egim: 8 + s, basEgim: 4, elOn: [2.35, 0.5], elArka: [2.2, 1.7], bak: [0.45, 0.1], agizG: -0.3 }, t); }, GEC);
  }, { gece: 1, ton: ['#8a7ad8', 0.08], gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { HAVA_N(ctx, t); rozet(ctx, t, 18.32, 22.6, '4'); } }),
  // "gözünü kırpmadan her şeyini feda eder."  (şemsiyeyi yalnız çocuğuna tutar)
  plan(20.2, 22.74, (u, t) => kamYol(t, [[19.8, 560, 1100, 1.06], [23.2, 580, 1090, 1.18]]), (ctx, t) => {
    kosuYolu(ctx, t, 300); ortuRenk(ctx, '#7f8fc8', 0.62); yagmur(ctx, t, 90, 0.35, { hiz: 1300, boy: 60, aci: 0.05 }); const Z = 1566;
    isikli(ctx, g => { golge(g, 350, Z + 26, 140, 0.35); golge(g, 764, Z + 26, 100, 0.35); const s = Math.sin(t * 1.7), n = gc(t, 21.4, 21.8), h = dur(764, Z + 22, 108, t, 0.5, CK.cocuk), a = dur(350, Z + 22, 102, t, 1.7); yuz(h, n > 0.5 ? 'mutlu' : 'acik', [-0.6, -0.5], 0.7, 0, 0.95); h.don = -0.2; h.basEgim = -5 + s; el(h, [-1.1, 2.6], [1.1, 2.6], 6, -6); nefes(h, t); insanCiz(g, CK, h, t);
      yuz(a, 'acik', [0.75, 0.35], 0.6, 0, 0.8); a.don = 0.3; a.basEgim = 5 + s; el(a, [-1.12, 2.9], [2.62, 0.35], 6, 20); nefes(a, t); insanCiz(g, AN, a, t); const E = elYeri(a, a.elB); semsiye(g, E[0] + 92, E[1] - 290, 0.98, 0.29); elCiz(g, AN, 102, E, 1, 'yumruk', t, 0.2); }, YGM);
    for (let i = 0; i < 9; i++) { const q = (t * 1.6 + i * 0.37) % 1, r = [-70, -34, 0, 36, 64, -52, 18, 50, -14][i]; ctx.save(); ctx.globalAlpha = 0.85 * (1 - q); ctx.strokeStyle = '#eaf2ff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(350 + r, 744 - 14 * q - (i % 3) * 6); ctx.lineTo(350 + r * (1 + 0.3 * q), 728 - 30 * q); ctx.stroke(); ctx.restore(); } ctx.save(); ctx.beginPath(); ctx.rect(-400, -300, 1900, 2600); ctx.moveTo(500, 860); ctx.lineTo(980, 860); ctx.lineTo(920, 1620); ctx.lineTo(550, 1620); ctx.closePath(); ctx.clip('evenodd'); yagmur(ctx, t, 60, 0.6, { hiz: 1700, boy: 96, tohum: 12, aci: 0.05 }); ctx.restore(); isikHale(ctx, 764, 1240, 300, 0.4, '#ffd9a0');
  }, { gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => rozet(ctx, t, 18.32, 22.6, '4') }),
  // "Bu videoyu melek gibi olan annenize gönderin."
  plan(22.74, 25.92, (u, t) => kamYol(t, [[22.4, 800, 1040, 1.2], [26.2, 820, 1010, 1.38]]), (ctx, t) => {
    salonM(ctx, t); const k = gc(t, 23.6, 24.1), s = Math.sin(t * 1.5); isikHale(ctx, 830, 900, 620, 0.5 + 0.3 * k, '#fff0c0');
    isikli(ctx, g => { salonKanepe(g); golge(g, 830, 1394, 130, 0.28); const a = otur(830, 1400, 98, t, 1.7); yuz(a, k > 0.6 ? 'mutlu' : 'acik', [0.1, 0.75 - 0.3 * k], 0.6 + 0.3 * k, 0, 0.6 + 0.4 * k); a.basEgim = 5 + 1.4 * s; el(a, [-0.32, 1.95], [kar(0.5, 0.24, k), kar(2.2, 1.66, k)], 40, kar(-40, -62, k)); nefes(a, t); insanCiz(g, AN, a, t); const E = elYeri(a, [-0.2, 1.8]); telefonEl(g, E[0], E[1] - 14, 0.86, -0.12); elCiz(g, AN, 98, elYeri(a, a.elA), -1, 'yumruk', t, derece(24)); }, GUN); sevgiKalp(ctx, 806, 1060, t, 23.4, 8); sevgiKalp(ctx, 830, 960, t, 24.6, 7);
  }, { gec: { tip: 'isik', s: 0.9, p: [540, 860], o: 0.4 }, on: HAVA_G }),
  // kapanış: tepede bankta anne, evladı ve torunu
  plan(25.92, 32.1, KM(540, 985, 1.0, 960, { zoom: 0.05, dy: -14 }), (ctx, t) => {
    tepeM(ctx, t); const e = Math.sin(t * 1.3); isikHale(ctx, 540, 1240, 460, 0.45, '#fff3c8');
    isikli(ctx, g => { golge(g, 540, 1690, 380, 0.24); const o = dur(338, 1680, 92, t, 0.4); yuz(o, 'mutlu', [0.5, 0.1], 0.6, 0, 0.9); o.don = 0.2; o.basEgim = 6 + e; el(o, [-1.12, 2.85], [1.0, 2.2], 6, -10); nefes(o, t); insanCiz(g, OG, o, t); const a = dur(546, 1684, 88, t, 1.7); yuz(a, Math.sin(t * 0.9) > -0.2 ? 'mutlu' : 'acik', [0, 0], 0.6, 0, 0.95); a.basEgim = -3 + e; el(a, [-0.32, 1.95], [0.34, 1.85], 42, -46); nefes(a, t); insanCiz(g, AN, a, t); const c = dur(742, 1690, 94, t, 2.6, TR.cocuk); yuz(c, 'acik', [-0.5, -0.4], 0.7, 0, 1); c.agiz = { acik: 0.35, sekil: 'A', gulum: 1 }; c.basEgim = -9 + 1.5 * e; el(c, [-1.35, 1.4], [1.15, 2.6], 40, -6); nefes(c, t); insanCiz(g, TR, c, t); }, { sol: false, a: 0.2, b: 0.12, isik: '#fff0c8', golge: '#4a3a6a' });
  }, { gec: { tip: 'isik', s: 1.2, p: [540, 800], o: 0.4 }, on: (ctx, t) => { huzme(ctx, t, 0.4, 860, '#fff0c8'); yaprakYagmuru(ctx, t, 16); } }),
];


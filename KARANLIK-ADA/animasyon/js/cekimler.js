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
const BASLIK = { satir: [['Karanlık Adadaki', 112], ['Çuvallar', 176, 1]], y: 150, son: 3.5 };
const KAP = { t0: 179.7, y: 290, satir: [['Çuvalını hayırla', 104], ['dolduranlar burada', 108, 1]], ren: ['#f0b04a', '#d8843a'], el: 'hamdE' };

// Anlatıcı görünmez, adı ve logosu gösterilmez. Peygamber Efendimiz hiçbir şekilde çizilmez: yalnız yeşil kubbe ve ışık görünür. Hikâyedeki kaptan özgün bir deniz reisidir.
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
const KC = KARAKTER.kaptanC, TA1 = KARAKTER.tembelA, TB1 = KARAKTER.tembelB, YA1 = KARAKTER.yarimA, YB1 = KARAKTER.yarimB, SA1 = KARAKTER.sadikA, SB1 = KARAKTER.sadikB, HE = KARAKTER.hamdE, HK_ = KARAKTER.hamdK, PM = KARAKTER.pisman, FK = KARAKTER.fakirG;
const KAR = { sol: false, a: 0.16, b: 0.4, isik: '#c8d4ff', golge: '#141a48' };
const EKIP = [[TA1, -196, 30], [YA1, -40, 30], [KC, 78, 34], [SA1, 276, 30]];
const kisiG = (g, K, x, z, R, t, f, fn) => { golge(g, x, z + 4, R * 1.6, 0.34); const p = dur(x, z, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const bustG = (g, K, x, y, R, t, f, fn) => { const p = bust(x, y, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const oturG = (g, K, x, z, R, t, f, fn) => { golge(g, x, z + 4, R * 1.9, 0.34); const p = bagdas(x, z, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const kon = (p, t, L, gulum = 0.2) => { p.agiz = soz(t, L, { acik: 0, gulum }); };
const acEl = (p, k, d = 0) => { p.elA = ara([-0.95, 2.6], [-2.0, 1.5 + d], k); p.elB = ara([0.95, 2.6], [2.0, 1.5 + d], k); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-44 * k); p.elAciB = derece(44 * k); };
const bas2 = (p, k, t, u = 0) => { p.elA = ara([-0.95, 2.6], [-0.92, -1.72 + u], k); p.elB = ara([0.95, 2.6], [0.92, -1.72 + u], k); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(34 * k); p.elAciB = derece(-34 * k); };
const ARKA = K => Object.assign({}, K, { modern: false });
const HE2 = Object.assign({}, HE, { sac: { tip: 'kisa', renk: '#5a4438', isik: '#86695a' }, ust: Object.assign({}, HE.ust, { renk: '#8a6a9c', isik: '#aa8cba', bant: '#6e5280' }) });
const kalpEl = (p, k) => { p.elA = ara([-0.95, 2.6], [0.05, 1.25], k); p.elTipA = 'acik'; p.elAciA = derece(62 * k); };
const gece3 = (ctx, t, a) => [0, 1, 2].forEach(i => hilalC(ctx, 300 + i * 240, 300 + (i === 1 ? -46 : 0) + 5 * Math.sin(t * 0.9 + i), 50, a));
const HV = (ctx, t) => havadaToz(ctx, t, 16, 0.4, '#dfe6ff');

let gozY1 = null, gozY2 = null, telY = [0, 0], eld = [0, 0], pmP = null;
const vGok = (c, a, b, z) => { c.fillStyle = gradD(c, -260, 260, [[0, a], [1, b]]); c.fillRect(-270, -270, 540, 540); if (z) { c.fillStyle = z; c.fillRect(-270, 120, 540, 160); } };
// iyiliklerin küçük sahneleri: namaz, oruç, infak, ilim, sohbet
const VIN = [
  (c, t) => { vGok(c, '#6f74b4', '#c8a0b0', '#7a5e86'); hilalC(c, 130, -130, 30, 1); seccade(c, 0, 96, 220, 120, 170); insanCiz(c, HE, duada(c, HE, 0, 176, 62, t, 0.3, 'kapali', [0, 0], 0.6), t); },
  (c, t) => { vGok(c, '#f0a878', '#ffe0a8'); hilalC(c, -140, -150, 30, 1); const p = bust(0, -20, 62, t, 0.3); yuz(p, 'mutlu', [0, 0.4], 0.6, 0, 0.9); avucAc(p, 0.1); insanCiz(c, HK_, p, t); c.beginPath(); c.ellipse(0, 215, 300, 90, 0, 0, 7); boya(c, '#d79f70', KONTUR, 5); c.beginPath(); c.ellipse(-20, 168, 62, 20, 0, 0, 7); boya(c, '#fffaf0', KONTUR, 4); for (const [x, y] of [[-46, 160], [-20, 154], [6, 161]]) { c.beginPath(); c.ellipse(x, y, 17, 10, 0.3, 0, 7); boya(c, '#7a3f2c', KONTUR, 3); } kut(c, 80, 120, 40, 62, 8, 'rgba(190,226,244,0.95)', 4, KONTUR); },
  (c, t) => { vGok(c, '#a8d4ea', '#f6ecd0', '#c8b498'); const a = bust(-112, -14, 62, t, 0.3), b = bust(116, 10, 60, t, 1.4); yuz(a, 'mutlu', [0.6, 0], 0.6, 0, 0.9); yuz(b, 'mutlu', [-0.6, 0], 0.7, 0, 0.9); a.basEgim = 7; b.basEgim = -6; a.elA = [-0.95, 2.6]; b.elB = [0.95, 2.6]; a.elB = hedef(a, 1, -8, 150); b.elA = hedef(b, 1, 22, 158); a.elTipB = b.elTipA = 'acik'; insanCiz(c, FK, b, t); insanCiz(c, HE, a, t); kese(c, 6, 122, 0.52, '#a8573f'); },
  (c, t) => { vGok(c, '#d8c8a8', '#f8ecd0'); for (let i = 0; i < 9; i++) kut(c, -250 + i * 58, -250 + (i % 3) * 12, 46, 150 - (i % 3) * 12, 4, ['#c8584a', '#3f8a74', '#d8a040', '#5a78b0'][i % 4], 4, KONTUR); kut(c, -270, -100, 540, 18, 0, '#a8704a', 4, KONTUR); const p = bust(0, 0, 72, t, 0.3); yuz(p, 'yari', [0, 0.8], 0.6, 0, 0.8); p.elA = [-0.8, 1.9]; p.elB = [0.8, 1.9]; insanCiz(c, HK_, p, t); kitapE(c, 0, 92, 0.86); for (const [h, q] of [[p.elA, -1], [p.elB, 1]]) elCiz(c, HK_, 72, elYeri(p, h), q, 'yumruk', t, 0); },
  (c, t) => { vGok(c, '#f0dcc0', '#fff2dc', '#c98a78'); [[FK, -150, 150, 46, 0.3, 1], [HE, 0, 110, 48, 1.2, 0], [PM, 150, 150, 46, 2.0, -1]].forEach(([K, x, z, R, f, q]) => { const p = bagdas(x, z, R, t, f); yuz(p, 'mutlu', [0.6 * q, 0], 0.6, 0, 0.9); p.basEgim = 6 * q; p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; insanCiz(c, K, p, t); }); for (const x of [-60, 60]) cayBardagi(c, x, 178, 0.42, 0, t); },
];
// kaçırılan fırsatlar: uzanan el, serilmemiş seccade, açılmamış mushaf
const VINP = [
  c => { vGok(c, '#a8b0c8', '#d8d0d0', '#b0a49c'); const p = bust(0, 10, 78, 131, 0.3); yuz(p, 'yari', [0, -0.3], 0.6, -0.7, -0.3); p.elA = [-0.95, 2.6]; p.elB = [0.45, 1.5]; p.elTipB = 'acik'; p.elAciB = derece(-30); insanCiz(c, FK, p, 131); },
  c => { vGok(c, '#8088b8', '#c0b8d0', '#8a7a98'); hilalC(c, 120, -120, 34, 1); ruloS(c, -4, 110, 1.0); },
  c => { vGok(c, '#c8b8a8', '#e8dccc'); kut(c, -270, 110, 540, 24, 0, '#a8704a', 5, KONTUR); kut(c, -112, 20, 224, 90, 10, '#2f7d6a', 6, KONTUR); kut(c, -96, 84, 208, 18, 0, '#fff2d8', 4, KONTUR); c.strokeStyle = '#e8c888'; c.lineWidth = 5; c.strokeRect(-94, 34, 186, 40); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3; for (const a of [0, 0.35, 0.75, 1.15, 1.57]) { c.beginPath(); c.moveTo(-268, -268); c.lineTo(-268 + 250 * Math.cos(a), -268 + 250 * Math.sin(a)); c.stroke(); } for (const r of [70, 130, 190]) { c.beginPath(); c.arc(-268, -268, r, 0, 1.57); c.stroke(); } },
];

const CEKIMLER = [
  // 1. "Bir kaptan, mürettebatıyla birlikte bir gemide seyahat ediyordu."
  plan(0, 3.74, KM(540, 985, 1.0, 960, { zoom: 0.05 }), (ctx, t) => { denizde(ctx, t, { v: 0.9, y: 980, yuk: 1 }, 470 + 26 * t, 0.94, { kisi: tayfaS(EKIP, t) }); kusSuru(ctx, t, 0, 640, 5); }, { ton: 0, on: TOZ }),
  // 2. "Şiddetli bir yağmurla beraber bir fırtınaya rast gelince,"
  plan(3.74, 6.71, KM(540, 985, 1.04, 960, { zoom: 0.05 }), (ctx, t) => { const s = Math.max(0, Math.sin(Math.PI * aralik(t, 5.0, 5.7))); denizde(ctx, t, { v: 0, y: 960, yuk: 2.7 }, 540 + 20 * Math.sin(t), 0.92, { yel: 0.2, isikli: 1, kisi: tayfaS(EKIP.map(q => [q[0], q[1], q[2], 'acik']), t, p => { p.agiz = { acik: 0.25, sekil: 'O', gulum: -0.4 }; }), arka: c => isikHale(c, 780, 420, 620, 0.5 * s, '#c8d2ff') }); yagmur(ctx, t, 150, 0.8, { aci: 0.22 }); }, { ton: 0, gec: { tip: 'sis', s: 0.7 } }),
  // 3. "buldukları bir adaya sığındılar."
  plan(6.71, 8.87, KM(560, 985, 1.0, 960, { zoom: 0.04 }), (ctx, t) => { denizde(ctx, t, { v: 0, y: 960, yuk: 1.8 }, kar(210, 440, yumusak(aralik(t, 6.5, 9.0))), 0.56, { yel: 0.4, isikli: 1, kisi: tayfaS(EKIP, t), arka: c => adaUzak(c, 830, 1130, 1.0, '#3c4478', '#1b2046') }); yagmur(ctx, t, 90, 0.55, { aci: 0.18 }); }, { ton: 0, gec: { tip: 'sis', s: 0.6 } }),
  // 4. "Ateş yakamıyorlardı"
  plan(8.87, 10.1, KM(540, 1120, 1.06, 960, { zoom: 0.03 }), (ctx, t) => {
    ada(ctx, t); const k = Math.max(0, Math.sin(Math.PI * aralik(t, 9.0, 9.35)), 0.8 * Math.sin(Math.PI * aralik(t, 9.5, 9.8))); isikli(ctx, g => { for (const [K, x, q, f] of [[YA1, 260, 1, 0.3], [SA1, 820, -1, 1.2]]) oturG(g, K, x, 1450, 92, t, f, p => { yuz(p, 'acik', [0.7 * q, 0.7], 0.6, -0.4, -0.35); p.basEgim = 8 * q; if (q > 0) { p.elA = [0.3, 1.6]; p.elB = [1.35, 1.3 + 0.12 * Math.sin(t * 14)]; } else { p.elB = [-0.3, 1.6]; p.elA = [-1.35, 1.3 - 0.12 * Math.sin(t * 14)]; } }); }, KAR); odunG(ctx, 540, 1462, 1.0, k, t); yagmur(ctx, t, 50, 0.35);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 } }),
  // 5. "ve zifiri karanlık vardı. Göz gözü görmüyordu."  (karanlıkta yalnız gözler)
  plan(10.1, 12.65, KM(540, 960, 1.0, 960, { zoom: 0.04 }), (ctx, t) => { ada(ctx, t); kararti(ctx, kar(0.4, 0.86, gc(t, 10.0, 10.7)), '6,7,26'); const a = gc(t, 10.5, 10.9); ctx.save(); ctx.globalAlpha = a; [[250, 760, 29, 0.1], [760, 700, 31, 0.9], [510, 960, 34, 0.5], [180, 1110, 27, 1.3], [850, 1050, 30, 0.3], [540, 1250, 28, 1.1]].forEach(([x, y, r, f]) => gozler(ctx, x + 5 * Math.sin(t * 1.3 + f * 6), y + 4 * Math.sin(t * 1.7 + f * 4), r, t, f)); ctx.restore(); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.5 } }),
  // 6. "Kaptan, mürettebatına şöyle bir emir verdi."
  plan(12.65, 15.15, KM(540, 1060, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    ada(ctx, t); isikHale(ctx, 540, 980, 480, 0.35, '#aebcff'); isikli(ctx, g => { const k = gc(t, 13.4, 14.0); kisiG(g, KC, 540, 1400, 100, t, 0.3, p => { yuz(p, 'acik', [0, 0.4], 0.6, 0.35, 0.1); p.elA = [-0.98, 2.5]; p.elB = ara([0.95, 2.6], [1.75, -0.35], k); p.elTipB = k > 0.4 ? 'isaret' : 'yumruk'; p.elAciB = derece(14 * k); }); }, KAR); isikli(ctx, g => { arkaDur(g, ARKA(TA1), 176, 1760, 112, t, 0.4, { basEgim: 5 }); arkaDur(g, ARKA(SA1), 900, 1770, 114, t, 1.6, { basEgim: -5 }); }, Object.assign({}, KAR, { b: 0.55 }));
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HV }),
  // 7. "Dedi ki: 'Herkes kendine bir çuval alsın ve adadan toplayabildiği kadar taş toplasın.'"
  plan(15.15, 20.83, (u, t) => kamYol(t, [[14.8, 540, 1000, 1.0], [17.8, 540, 1000, 1.05], [21.2, 560, 1040, 1.1]]), (ctx, t) => {
    adaBul(ctx, t, 5, 540, 1000, 1.08); isikHale(ctx, 540, 900, 560, 0.35, '#aebcff'); const k = gc(t, 16.0, 16.6), e = gc(t, 18.2, 18.8); isikli(ctx, g => { const p = bustG(g, KC, 520, 760, 138, t, 0.3, p => { yuz(p, 'acik', [0.2 * k, 0.4 * e], 0.7, 0.3, 0.2); kon(p, t, [[15.5, 20.8]], 0.2); p.basEgim = 2 + 2 * Math.sin(t * 1.4); p.elA = ara([-0.95, 2.6], [-1.42, 1.0], k); p.elTipA = 'yumruk'; p.elB = ara([0.95, 2.6], [1.95, 1.75 + 0.1 * Math.sin(t * 3)], e); p.elTipB = e > 0.4 ? 'isaret' : 'yumruk'; p.elAciB = derece(128 * e); }); gorun(g, k, c => { const [X, Y] = elYeri(p, p.elA); cuvalB(c, X, Y + 236, 1.0, 0.04 * Math.sin(t * 1.6)); elCiz(c, KC, 138, [X, Y], -1, 'yumruk', t, 0); }); gorun(g, e, c => { [[840, 1660, 40], [930, 1700, 34], [770, 1712, 30], [885, 1610, 26]].forEach(([x, y, r], i) => tasC(c, x, y, r, i)); }); }, KAR);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HV }),
  // 8. "Mürettebat bu emri alınca üç gruba ayrıldılar."
  plan(20.83, 23.41, KM(540, 1110, 1.02, 960, { zoom: 0.03 }), (ctx, t) => {
    ada(ctx, t); const k = yumusak(aralik(t, 21.2, 22.7)), yur = Math.sin(Math.PI * aralik(t, 21.2, 22.7)); [[190, '#b8a8ff'], [540, '#ffd890'], [890, '#90f0d0']].forEach(([x, c]) => { ctx.save(); ctx.translate(x, 1470); ctx.scale(1, 0.24); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, 230, c, 0.95 * k); ctx.restore(); isikHale(ctx, x, 1180, 250, 0.32 * k, c); }); isikli(ctx, g => { [[TA1, 350, 130], [TB1, 420, 262], [YA1, 490, 474], [YB1, 580, 606], [SA1, 660, 818], [SB1, 740, 950]].forEach(([K, a, b], i) => kisiG(g, K, kar(a + (i - 2.5) * 20, b, k), 1470 + (i % 2) * 16 - 8 * yur * Math.abs(Math.sin(t * 7 + i)), 64, t, i * 0.9, p => { yuz(p, 'acik', [(i % 2 ? -0.5 : 0.5) * k, 0], 0.6, 0, [0, 0.3, 0.8][i >> 1]); })); }, KAR);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HV }),
  // 9. "Birinci grup dedi ki: 'Çok yorgunuz, böyle bir şeyle uğraşamayız.'"
  plan(23.41, 26.77, KM(540, 1000, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    adaBul(ctx, t, 5, 540, 1000, 1.08); const k = gc(t, 24.4, 24.9), e = gc(t, 25.2, 25.7); isikli(ctx, g => { bustG(g, TB1, 750, 820, 122, t, 1.3, p => { yuz(p, 'yari', [-0.6, 0], 0.4, -0.3, -0.3); kon(p, t, [[25.22, 26.74]], -0.2); acEl(p, e * 0.9); p.basEgim = -8 - 3 * Math.sin(t * 3) * e; }); bustG(g, TA1, 330, 800, 126, t, 0.3, p => { yuz(p, 'yari', [0.5, 0.2], 0.3, -0.5, -0.35); kon(p, t, [[24.18, 25.2]], -0.3); p.basEgim = 9 + 2 * Math.sin(t); p.elB = [0.95, 2.6]; p.elA = ara([-0.95, 2.6], [-0.62, -0.5], k); p.elTipA = 'acik'; p.elAciA = derece(20 * k); }); }, KAR);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HV }),
  // 10. "Ve bir kenara çekilip uyudular."
  plan(26.77, 28.33, KM(520, 1100, 1.06, 960, { zoom: 0.04 }), (ctx, t) => {
    ada(ctx, t); isikli(ctx, g => { cuvalB(g, 170, 1470, 0.62, -0.1); for (const [K, x, q, f] of [[TA1, 400, 1, 0.3], [TB1, 680, -1, 1.4]]) oturG(g, K, x, 1470, 104, t, f, p => { yuz(p, 'kapali', [0, 0], 0.4, 0, 0.25); p.basEgim = q * (17 + 1.6 * Math.sin(t * 1.2)); }); }, KAR); uykuAy(ctx, t, 420, 860, gc(t, 27.1, 27.6)); uykuAy(ctx, t + 0.9, 700, 870, gc(t, 27.1, 27.6));
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HV }),
  // 11. "İkinci grup dedi ki: 'Kaptanımızın bir bildiği vardır. Biraz taş toplayalım fakat biz de çok yorgunuz, sonra yatarız.'"
  plan(28.33, 34.55, (u, t) => kamYol(t, [[28.0, 540, 1000, 1.0], [31.4, 500, 1000, 1.07], [35.0, 580, 1000, 1.08]]), (ctx, t) => {
    adaBul(ctx, t, 5, 540, 1000, 1.08); const k = gc(t, 29.4, 29.9) * (1 - gc(t, 31.2, 31.6)), e = gc(t, 31.4, 31.9) * (1 - gc(t, 32.4, 32.9)), y = gc(t, 32.8, 33.3); isikli(ctx, g => { bustG(g, YA1, 320, 800, 126, t, 0.3, p => { yuz(p, 'acik', [0.6, 0], 0.7, 0, 0.45); kon(p, t, [[29.5, 31.28]], 0.35); p.basEgim = 5 + 2 * Math.sin(t * 1.5); p.elA = ara([-0.95, 2.6], [-1.5, -0.35], k); p.elTipA = k > 0.4 ? 'isaret' : 'yumruk'; p.elB = [0.95, 2.6]; }); bustG(g, YB1, 760, 820, 124, t, 1.3, p => { yuz(p, y > 0.5 ? 'yari' : 'acik', [-0.6, 0.2 * y], 0.6 - 0.3 * y, -0.4 * y, 0.35 - 0.4 * y); kon(p, t, [[31.34, 34.4]], 0.3 - 0.4 * y); p.basEgim = -5 - 5 * y + 1.5 * Math.sin(t); p.elA = ara([-0.95, 2.6], [-1.6, 1.75], e); p.elTipA = 'acik'; p.elAciA = derece(-44 * e); p.elB = ara([0.95, 2.6], [0.66, -0.35], y); p.elTipB = 'acik'; p.elAciB = derece(-20 * y); }); }, KAR);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HV }),
  // 12. "Üç-beş taş topladıktan sonra"
  plan(34.55, 36.12, KM(540, 1140, 1.1, 960, { zoom: 0.03 }), (ctx, t) => {
    ada(ctx, t); const n = Math.floor(sinirla(aralik(t, 34.5, 35.9)) * 4), v = (aralik(t, 34.5, 35.9) * 4) % 1; isikli(ctx, g => { cuvalG(g, 560, 1480, 0.86, { dolu: 0.3, ic: 'tas', n: 0.1 + 0.12 * n }, t); for (const [K, x, q, f] of [[YA1, 280, 1, 0.3], [YB1, 850, -1, 1.2]]) oturG(g, K, x, 1470, 100, t, f, p => { yuz(p, 'yari', [0.7 * q, 0.6], 0.5, -0.2, 0); p.basEgim = 7 * q; const H = [kar(x + q * 170, 560 + q * -40, v), 1330 - 130 * Math.sin(Math.PI * v)]; if (q > 0) p.elB = hedef(p, 1, ...H); else p.elA = hedef(p, 1, ...H); p.tas = H; }); if (t < 35.85) tasC(g, kar(450, 556, v), 1300 - 130 * Math.sin(Math.PI * v) + 60 * v, 26, 3); }, KAR);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.5 }, on: HV }),
  // 13. "onlar da uykuya çekildiler."
  plan(36.12, 38.23, KM(560, 1100, 1.06, 960, { zoom: 0.04 }), (ctx, t) => {
    ada(ctx, t); isikli(ctx, g => { cuvalG(g, 180, 1480, 0.72, { dolu: 0.3, ic: 'tas', n: 0.45 }, t); for (const [K, x, q, f] of [[YA1, 420, 1, 0.3], [YB1, 700, -1, 1.4]]) oturG(g, K, x, 1470, 104, t, f, p => { yuz(p, 'kapali', [0, 0], 0.4, 0, 0.3); p.basEgim = q * (17 + 1.6 * Math.sin(t * 1.2)); }); }, KAR); uykuAy(ctx, t, 440, 860, gc(t, 36.6, 37.1)); uykuAy(ctx, t + 0.9, 720, 870, gc(t, 36.6, 37.1));
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.5 }, on: HV }),
  // 14. "Üçüncü grupsa: 'Kaptanımız hikmetli bir insandır.'"
  plan(38.23, 41.59, KM(540, 1000, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    adaBul(ctx, t, 5, 540, 1000, 1.08); isikHale(ctx, 540, 920, 520, 0.3, '#a8e8d8'); const k = gc(t, 39.2, 39.8); isikli(ctx, g => { bustG(g, SA1, 330, 800, 128, t, 0.3, p => { yuz(p, 'acik', [0.6, 0], 0.7, 0.1, 0.5); kon(p, t, [[39.02, 41.5]], 0.45); p.basEgim = 4 + 2 * Math.sin(t * 1.4); kalpEl(p, k); p.elB = [0.95, 2.6]; }); bustG(g, SB1, 760, 820, 122, t, 1.3, p => { yuz(p, 'acik', [-0.6, 0], 0.7, 0, 0.7); p.basEgim = -4 + 4 * Math.sin(t * 2.6) * k; }); }, KAR);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HV }),
  // 15. "'Eğer o "toplayın" dediyse, onun emrine uymak bizim sadakatimizin gereğidir' dediler"
  plan(41.59, 46.59, (u, t) => kamYol(t, [[41.2, 600, 1000, 1.06], [44.4, 560, 1000, 1.08], [47.0, 540, 1000, 1.02]]), (ctx, t) => {
    adaBul(ctx, t, 5, 540, 1000, 1.08); isikHale(ctx, 540, 920, 560, 0.35, '#a8e8d8'); const k = gc(t, 41.9, 42.4) * (1 - gc(t, 43.6, 44.1)), e = gc(t, 44.6, 45.1); isikli(ctx, g => { bustG(g, SA1, 320, 806, 126, t, 0.3, p => { yuz(p, 'acik', [0.6, 0], 0.7, 0, 0.6); p.basEgim = 4 + 3 * Math.sin(t * 2.4) * e; kon(p, t, [[44.57, 46.2]], 0.6); kalpEl(p, 1); }); bustG(g, SB1, 760, 800, 128, t, 1.3, p => { yuz(p, 'acik', [-0.5, 0], 0.7, 0.15, 0.55); kon(p, t, [[41.6, 44.5]], 0.5); p.basEgim = -4 + 2 * Math.sin(t * 1.5); p.elB = ara(ara([0.95, 2.6], [1.5, -0.35], k), [-0.05, 1.25], e); p.elTipB = e > 0.3 ? 'acik' : k > 0.4 ? 'isaret' : 'yumruk'; p.elAciB = derece(-62 * e); }); }, KAR);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HV }),
  // 16. "ve çuvallarına taşları doldurdular."
  plan(46.59, 49.13, KM(540, 1120, 1.04, 960, { zoom: 0.04 }), (ctx, t) => {
    ada(ctx, t); isikHale(ctx, 540, 1250, 520, 0.3, '#a8e8d8'); const u = sinirla(aralik(t, 46.4, 48.8)); isikli(ctx, g => { cuvalG(g, 400, 1480, 0.9, { dolu: kar(0.35, 1, u), ic: 'tas', n: kar(0.2, 1, u) }, t); cuvalG(g, 700, 1490, 0.9, { dolu: kar(0.35, 1, u), ic: 'tas', n: kar(0.2, 1, u) }, t + 1); for (const [K, x, q, f, X] of [[SA1, 160, 1, 0, 400], [SB1, 930, -1, 0.5, 700]]) { const v = (t * 1.35 + f) % 1, yk = v < 0.6 ? v / 0.6 : 1 - (v - 0.6) / 0.4, H = [kar(x + q * 120, X - q * 30, yk), kar(1420, 1170, yk) - 80 * Math.sin(Math.PI * yk)]; kisiG(g, K, x, 1500, 96, t, f, p => { yuz(p, 'acik', [0.8 * q, 0.6], 0.7, 0.1, 0.7); p.basEgim = 9 * q; p.egim = 5 * q; const C = hedef(p, 1, ...H); if (q > 0) { p.elB = C; p.elA = [-0.8, 2.4]; } else { p.elA = C; p.elB = [0.8, 2.4]; } }); if (v < 0.6) tasC(g, H[0] + q * 18, H[1] + 6, 30, 2 + f); } }, KAR);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.5 }, on: HV }),
  // 17. "Gün aydınlanmadan evvel kaptan tekrar gemiye dönülmesini emretti."
  plan(49.13, 53.45, (u, t) => kamYol(t, [[48.8, 540, 1060, 1.02], [51.2, 540, 1080, 1.05], [53.9, 560, 1100, 1.0]]), (ctx, t) => {
    ada(ctx, t, kar(0.25, 0.7, aralik(t, 49, 53.4))); ctx.save(); ctx.translate(610, 1120); ctx.scale(0.3, 0.3); gemiG(ctx, t, { yel: 0.3, isikli: 1 }); ctx.restore(); const k = gc(t, 50.6, 51.2), w = aralik(t, 50.8, 54.2); isikli(ctx, g => { kisiG(g, KC, 220, 1440, 94, t, 0.3, p => { yuz(p, 'acik', [0.7 * k, 0], 0.6, 0.2, 0.3); p.elB = ara([0.95, 2.6], [2.1, 0.25], k); p.elTipB = k > 0.4 ? 'isaret' : 'yumruk'; p.elAciB = derece(80 * k); p.basEgim = 4 * k; }); [[ARKA(TA1), 3, 930, 0.62], [ARKA(YA1), 2, 760, 0.72], [ARKA(SB1), 1, 960, 1], [ARKA(SA1), 0, 640, 1]].forEach(([K, i, x0, s]) => { const v = sinirla(w * 1.1 - 0.02 + (i > 1 ? 0.2 : 0)), x = kar(x0, 610 + (x0 - 780) * 0.3, v), z = kar(i > 1 ? 1620 : 1760, 1290, v), R = kar(i > 1 ? 96 : 106, 46, v), y = z - 0.07 * R * Math.abs(Math.sin(t * 5 + i)); arkaDur(g, K, x, y, R, t, i, { elA: [-0.7, 0.3], elB: [1.0, 2.6] }); cuvalB(g, x - R * 0.55, y - R * 3.0, s * R / 92, -0.16); }); }, Object.assign({}, KAR, { b: 0.3 }));
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HV }),
  // 18. "Gemiye döndüler, yola çıktılar."
  plan(53.45, 55.23, KM(540, 985, 1.0, 960, { zoom: 0.04 }), (ctx, t) => { denizde(ctx, t, { v: 0.4, y: 960, yuk: 0.9 }, kar(480, 640, aralik(t, 53.2, 55.6)), 0.72, { yel: gc(t, 53.0, 54.2), isikli: 1, kisi: tayfaS(EKIP, t), arka: c => adaUzak(c, 150, 1080, 0.8, '#6d6796', '#4a4a7a') }); }, { ton: 0, gec: { tip: 'sis', s: 0.6 } }),
  // 19. "Güneş doğduktan sonra, her taraf aydınlanınca"
  plan(55.23, 58.25, KM(540, 960, 1.0, 960, { zoom: 0.04 }), (ctx, t) => { const v = yumusak(aralik(t, 55.0, 57.6)); denizde(ctx, t, { v: kar(0.42, 1, v), y: 960, yuk: 0.9 }, 540 + 8 * (t - 55), 0.86, { kisi: tayfaS(EKIP, t) }); isikHale(ctx, 540, kar(1040, 850, v), 300, 0.7 * v, '#fff0b0'); kusSuru(ctx, t, 55.2, 560, 5); }, { ton: 0, gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 20. "kaptan dedi ki: 'Herkes kendi çuvalına baksın.'"
  plan(58.25, 61.27, KM(540, 1010, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    guverte(ctx, t, { v: 1 }); const k = gc(t, 59.4, 59.9); isikli(ctx, g => { bustG(g, KC, 520, 780, 134, t, 0.3, p => { yuz(p, 'acik', [0.2, 0.3 * k], 0.7, 0.1, 0.6); kon(p, t, [[59.0, 61.2]], 0.55); p.basEgim = 2 * Math.sin(t * 1.4); acEl(p, k, 0.1); }); cuvalB(g, 200, 1620, 1.05); cuvalB(g, 880, 1610, 1.1); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 21. "Herkes kendi çuvalını açınca bir de ne görsün?"
  plan(61.27, 64.31, KM(540, 1150, 1.08, 960, { zoom: 0.05 }), (ctx, t) => {
    guverte(ctx, t, { v: 1 }); const k = gc(t, 62.4, 62.9), a = gc(t, 62.9, 63.8); isikli(ctx, g => { [[SB1, 180, 0.4, 0.9], [YA1, 540, 1.2, 0.35], [TB1, 900, 2.0, 0]].forEach(([K, x, f, d]) => { golge(g, x, 1546, 160, 0.3); const p = cokmus(x, 1540, 96, t, f); yuz(p, 'acik', [0, 0.9], 0.6 + 0.4 * a, 0, 0.3); if (a > 0.4) p.agiz = { acik: 0.22, sekil: 'O', gulum: 0.2 }; p.basEgim = 3 * Math.sin(t * 1.1 + f); p.elA = ara([-0.4, 1.7], [-1.0, 1.95], k); p.elB = ara([0.4, 1.7], [1.0, 1.95], k); p.elTipA = p.elTipB = k > 0.5 ? 'acik' : 'yumruk'; nefes(p, t); insanCiz(g, K, p, t); gorun(g, 1 - k, c => cuvalB(c, x, 1630, 0.86 + 0.2 * d)); gorun(g, k, c => cuvalG(c, x, 1630, 0.94, { dolu: 0.25 + 0.75 * d, ic: null }, t)); }); }, GUN); isikHale(ctx, 170, 1330, 300, 0.95 * a, '#ffe08a'); isikHale(ctx, 540, 1400, 190, 0.75 * a, '#ffe08a'); isikTane(ctx, t, 170, 1340, 12, 420, 130, a);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 22. "Çuvallar altınla dolmuştu."
  plan(64.31, 66.43, KM(540, 1120, 1.04, 960, { zoom: 0.08 }), (ctx, t) => {
    guverte(ctx, t, { v: 1 }); const k = gc(t, 64.4, 65.0); isikHale(ctx, 540, 1080, 620, 0.8 * k, '#ffe08a'); isikli(ctx, g => { [[SA1, 220, 1, 0.3], [SB1, 860, -1, 1.4]].forEach(([K, x, q, f]) => bustG(g, K, x, 850, 114, t, f, p => { yuz(p, 'genis', [0.7 * q, 0.7], 1, 0, 0.8); p.agiz = { acik: 0.26, sekil: 'A', gulum: 0.8 }; p.basEgim = 7 * q; p.elA = [-1.2, 0.9]; p.elB = [1.2, 0.9]; p.elTipA = p.elTipB = 'acik'; })); cuvalG(g, 540, 1530, 1.75, { dolu: 1, ic: 'altin' }, t); [[250, 1560], [350, 1600], [770, 1580], [870, 1610], [690, 1640]].forEach(([x, y], i) => sikke(g, x, y, 34, 0.2 * i, 0.4, 0.5 + 0.5 * Math.sin(t * 3 + i))); }, GUN); isikTane(ctx, t, 540, 1080, 26, 640, 330, k);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 23. "Üçüncü gruptakiler bayram ettiler, çok sevindiler."
  plan(66.43, 69.39, KM(540, 1040, 1.0, 960, { zoom: 0.04 }), (ctx, t) => {
    guverte(ctx, t, { v: 1 }); const h = Math.abs(Math.sin(t * 5)) * 26; isikHale(ctx, 540, 1100, 560, 0.45, '#ffe08a'); isikli(ctx, g => { [[SA1, 270, 0.3], [SB1, 810, 1.6]].forEach(([K, x, f], i) => kisiG(g, K, x, 1540 - (i ? 26 - h : h), 104, t, f, p => { yuz(p, 'mutlu', [0, 0], 0.8, 0, 1); p.agiz = { acik: 0.32, sekil: 'A', gulum: 1 }; p.elA = [-1.72, -1.7 + 0.14 * Math.sin(t * 9)]; p.elB = [1.72, -1.7 - 0.14 * Math.sin(t * 9)]; p.elTipA = p.elTipB = 'acik'; p.basEgim = 5 * Math.sin(t * 4 + f); })); cuvalG(g, 540, 1590, 1.1, { dolu: 1, ic: 'altin' }, t); }, GUN); yaprakYagmuru(ctx, t, 18); isikTane(ctx, t, 540, 1260, 18, 760, 330, 0.9);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 24. "'İyi ki kaptanımızın emrine itaat etmişiz, sadakat göstermişiz. Gerçi az bir şey yorulduk ama kesinlikle buna değdi' dediler."
  plan(69.39, 76.33, (u, t) => kamYol(t, [[69.0, 500, 1010, 1.04], [72.6, 500, 1010, 1.08], [73.6, 590, 1010, 1.08], [76.8, 590, 1010, 1.12]]), (ctx, t) => {
    guverte(ctx, t, { v: 1 }); const k = gc(t, 69.7, 70.2) * (1 - gc(t, 72.7, 73.1)), e = gc(t, 73.0, 73.5) * (1 - gc(t, 74.1, 74.6)), d = gc(t, 74.6, 75.1); isikHale(ctx, 540, 1250, 480, 0.4, '#ffe08a'); isikli(ctx, g => { bustG(g, SA1, 300, 810, 124, t, 0.3, p => { yuz(p, 'mutlu', [0.5, 0], 0.7, 0, 0.9); kon(p, t, [[69.46, 72.9]], 0.9); kalpEl(p, k); p.basEgim = 5 + 2 * Math.sin(t * 1.4); }); bustG(g, SB1, 780, 820, 122, t, 1.3, p => { yuz(p, d > 0.5 ? 'mutlu' : 'acik', [-0.5, 0], 0.7, 0, 0.85); kon(p, t, [[73.0, 75.75]], 0.85); p.basEgim = -5 + 2 * Math.sin(t * 1.5); p.elB = ara([0.95, 2.6], [0.5, -0.85 + 0.12 * Math.sin(t * 6)], e); p.elTipB = 'acik'; p.elAciB = derece(-60 * e); p.elA = ara([-0.95, 2.6], [-1.75, 1.6], d); p.elTipA = 'acik'; p.elAciA = derece(-40 * d); }); cuvalG(g, 540, 1660, 1.2, { dolu: 1, ic: 'altin' }, t); }, GUN); isikTane(ctx, t, 540, 1300, 14, 600, 260, 0.7);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 25. "İkinci gruptakilerse dövünmeye başladı:"
  plan(76.33, 79.03, KM(540, 1060, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    guverte(ctx, t, { v: 0.85 }); const k = gc(t, 77.2, 77.7), s = Math.sin(t * 7); isikli(ctx, g => { [[YA1, 270, 1, 0.3], [YB1, 810, -1, 1.5]].forEach(([K, x, q, f]) => kisiG(g, K, x, 1530, 104, t, f, p => { yuz(p, 'acik', [0.5 * q, 0.7], 0.7, -0.8, -0.8); bas2(p, k); p.basEgim = 6 * q + 4 * s * k; })); cuvalG(g, 540, 1590, 0.95, { dolu: 0.3, ic: 'altin', n: 0.1 }, t); }, GUN); isikHale(ctx, 540, 1430, 150, 0.5, '#ffe08a');
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 26. "'Ah keşke kaptanın sözünü daha çok dinleseydik, daha çok altın toplasaydık. Boşa geçirmişiz zamanımızı' dediler."
  plan(79.03, 85.79, (u, t) => kamYol(t, [[78.7, 500, 1010, 1.04], [81.8, 500, 1010, 1.08], [82.8, 590, 1010, 1.08], [86.2, 590, 1010, 1.12]]), (ctx, t) => {
    guverte(ctx, t, { v: 0.8 }); const e = gc(t, 79.1, 79.5) * (1 - gc(t, 81.6, 82.1)), k = gc(t, 82.2, 82.7) * (1 - gc(t, 83.6, 84.0)), d = gc(t, 83.8, 84.3); isikli(ctx, g => { bustG(g, YA1, 300, 820, 122, t, 0.3, p => { yuz(p, 'yari', [0.4, 0.5], 0.6, -0.8, -0.6); kon(p, t, [[79.04, 82.1]], -0.6); bas2(p, e); p.basEgim = 6 + 3 * Math.sin(t * 2.2); }); bustG(g, YB1, 780, 820, 124, t, 1.3, p => { yuz(p, 'yari', [-0.3, 0.6], 0.6, -0.8, -0.6); kon(p, t, [[82.15, 85.2]], -0.6); p.basEgim = -5 + 4 * Math.sin(t * 2.6) * d; acEl(p, k); p.elA = ara(p.elA, [-0.5, -0.8], d); p.elAciA = derece(-20 * k + 50 * d); }); cuvalG(g, 540, 1650, 0.95, { dolu: 0.3, ic: 'altin', n: 0.1 }, t); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 27. "İlk gruptakilerse kendilerini helak edecek derecede üzüldüler."
  plan(85.79, 89.89, KM(540, 1100, 1.02, 960, { zoom: 0.06 }), (ctx, t) => {
    guverte(ctx, t, { v: 0.62 }); const k = gc(t, 87.0, 87.6); kararti(ctx, 0.12); isikli(ctx, g => { [[TA1, 270, 1, 0.3], [TB1, 810, -1, 1.5]].forEach(([K, x, q, f]) => { golge(g, x, 1536, 190, 0.34); const p = cokmus(x, 1530, 108, t, f); yuz(p, k > 0.5 ? 'kapali' : 'yari', [0.5 * q, 0.8], 0.6, -0.9, -0.9); bas2(p, k); p.basEgim = q * 10 + 2.6 * Math.sin(t * 2.2 + f); nefes(p, t, 1.8); insanCiz(g, K, p, t); gozYasi(g, K, p, q, aralik(t, 87.6 + f * 0.3, 89.4 + f * 0.3), 1); }); cuvalG(g, 540, 1590, 0.8, { dolu: 0, ic: null }, t); }, AKS);
  }, { gec: { tip: 'sis', s: 0.6 } }),
  // 28. "'Nasıl oldu da biz nefsimize, rahatımıza düştük, uykuya yenik düştük, hüsrana uğradık, iflas edenlerden olduk' dediler."
  plan(89.89, 97.81, (u, t) => kamYol(t, [[89.5, 500, 1010, 1.03], [92.8, 500, 1010, 1.08], [93.8, 590, 1010, 1.08], [98.2, 590, 1020, 1.13]]), (ctx, t) => {
    guverte(ctx, t, { v: 0.62 }); kararti(ctx, 0.12); const a = gc(t, 90.0, 90.5) * (1 - gc(t, 92.8, 93.2)), k = gc(t, 93.4, 93.9) * (1 - gc(t, 95.4, 95.9)), d = gc(t, 95.8, 96.3); isikli(ctx, g => { bustG(g, TA1, 300, 820, 122, t, 0.3, p => { yuz(p, 'yari', [0.3, 0.6], 0.6, -0.9, -0.7); kon(p, t, [[89.92, 93.12]], -0.7); acEl(p, a * 0.9, 0.1); p.basEgim = 6 + 4 * Math.sin(t * 2.4) * a; gozY1 = p; }); gozYasi(g, TA1, gozY1, -1, aralik(t, 91.4, 93.2), 1); bustG(g, TB1, 780, 820, 124, t, 1.3, p => { yuz(p, d > 0.6 ? 'kapali' : 'yari', [-0.3, 0.7], 0.6, -0.9, -0.7); kon(p, t, [[93.16, 97.22]], -0.7); p.elA = ara([-0.95, 2.6], [-0.6, -0.7], k); p.elTipA = 'acik'; p.elAciA = derece(30 * k); p.elB = ara([0.95, 2.6], [1.9, 1.5], d); p.elTipB = 'acik'; p.elAciB = derece(44 * d); p.basEgim = -6 + 3 * Math.sin(t * 2); gozY2 = p; }); gozYasi(g, TB1, gozY2, 1, aralik(t, 95.6, 97.4), 1); cuvalG(g, 540, 1650, 0.8, { dolu: 0, ic: null }, t); }, AKS);
  }, { gec: { tip: 'sis', s: 0.6 } }),
  // 29. "İşte bizler de bir geminin içinde, zaman nehrinde yolculuk yapıyoruz."  (günümüz insanları)
  plan(97.81, 102.75, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    const o = zamanNehri(ctx, t, [0, 4]), O = { v: 0.34, y: 960, yuk: 0.8 }, x = kar(430, 600, aralik(t, 97.6, 103)), y = dalgaY(4, x, t, O) - 10; isikHale(ctx, x, 900, 560, 0.4, '#ffe0a0'); ctx.save(); ctx.translate(x, y); ctx.rotate(0.03 * Math.sin(t * 1.1)); ctx.scale(0.86, 0.86); gemiG(ctx, t, { isikli: 1, kisi: tayfaS([[PM, -196, 31], [HK_, -40, 31], [HE, 78, 34], [FK, 276, 30]], t) }); ctx.restore(); okyanus(ctx, t, Object.assign({}, O, { kat: [4, 10] })); isikTane(ctx, t, 540, 1500, 26, 900, 520, 0.8, '#ffe8b0');
  }, { ton: 0, gec: { tip: 'sis', s: 0.8 } }),
  // 30. "Hayatın fırtınalarından bir adaya sığındık."
  plan(102.75, 105.81, KM(560, 985, 1.0, 960, { zoom: 0.05 }), (ctx, t) => { const k = gc(t, 103.8, 105.0); denizde(ctx, t, { v: 0.05 + 0.2 * k, y: 960, yuk: kar(2.3, 1.1, k) }, kar(200, 420, yumusak(aralik(t, 102.6, 106))), 0.56, { yel: 0.6, isikli: 1, kisi: tayfaS([[PM, -196, 31], [HK_, -40, 31], [HE, 78, 34], [FK, 276, 30]], t), arka: c => adaUzak(c, 830, 1130, 1.0, '#8a7ab0', '#55508a', k) }); yagmur(ctx, t, 80, 0.55 * (1 - k), { aci: 0.2 }); }, { ton: 0, gec: { tip: 'sis', s: 0.7 } }),
  // 31. "Bu adanın adı: Üç Aylar."
  plan(105.81, 107.85, KM(540, 940, 1.0, 960, { zoom: 0.05 }), (ctx, t) => { ada(ctx, t, 0.45); isikHale(ctx, 540, 1150, 620, 0.55, '#ffe0a0'); nurYer(ctx, 540, 1480, 520, 0.6); [0, 1, 2].forEach(i => { const a = gc(t, 105.9 + i * 0.3, 106.4 + i * 0.3); hilalC(ctx, 250 + i * 290, 600 - (i === 1 ? 90 : 0) + 6 * Math.sin(t + i), 84, a); parilti(ctx, 250 + i * 290, 600 - (i === 1 ? 90 : 0), 60, a * 0.7, '#fff2c4'); }); isikTane(ctx, t, 540, 1560, 24, 1000, 440, 0.9); }, { ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // 32. "Ve kaptanımız olan Peygamber Efendimiz (a.s.m.) diyor ki:"
  plan(107.85, 111.11, KM(540, 900, 1.02, 960, { zoom: 0.05 }), (ctx, t) => { safak(ctx, t); }, { ton: 0, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // 33. "'Çuvallarınıza toplayabildiğiniz kadar"
  plan(111.11, 113.37, KM(540, 1030, 1.0, 960, { zoom: 0.03 }), (ctx, t) => { geceTepeM(ctx, t, { ay: 0 }); gece3(ctx, t, 1); isikHale(ctx, 540, 1100, 520, 0.35, '#ffe0a0'); isikli(ctx, g => { cuvalG(g, 640, 1560, 1.15, { dolu: 0.4, ic: null }, t); kisiG(g, HE, 270, 1560, 104, t, 0.3, p => { yuz(p, 'acik', [0.4, -0.6], 0.8, 0, 0.8); p.elB = [1.9, 1.75]; p.elTipB = 'acik'; p.elAciB = derece(50); }); }, GEC); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // 34. "namaz altınından, oruç yakutundan, infak elmasından, ilim mücevherinden, sohbet incilerinden, doldurabildiğinizi doldurun' dedi."
  plan(113.37, 122.65, (u, t) => kamYol(t, [[113, 540, 1030, 1.03], [120.6, 540, 1030, 1.05], [123, 560, 1060, 1.12]]), (ctx, t) => {
    geceTepeM(ctx, t, { ay: 0 }); gece3(ctx, t, 1 - gc(t, 113.3, 113.7) + gc(t, 120.9, 121.5)); const T = [113.45, 114.95, 116.32, 117.92, 119.42, 120.85], VX = 620, VY = 640, n = [0, 1, 2, 3, 4].reduce((s, i) => s + gc(t, T[i + 1] - 0.12, T[i + 1] + 0.2), 0) / 5, son = gc(t, 120.9, 121.5); isikHale(ctx, 640, 1250, 480, 0.25 + 0.6 * n, '#ffe0a0');
    isikli(ctx, g => { cuvalG(g, 640, 1560, 1.15, { dolu: 0.4 + 0.6 * n, ic: 'cevher', n: n }, t); kisiG(g, HE, 270, 1560, 104, t, 0.3, p => { yuz(p, son > 0.5 ? 'mutlu' : 'acik', [0.6, -0.4 * (1 - son)], 0.8, 0, 0.95); p.elB = [1.9, 1.75]; p.elTipB = 'acik'; p.elAciB = derece(50); p.basEgim = 3 + 2 * Math.sin(t * 1.2); }); }, GEC);
    VIN.forEach((ciz, i) => { const a = gc(t, T[i], T[i] + 0.3) * (1 - gc(t, T[i + 1] - 0.22, T[i + 1] + 0.05)); vinyet(ctx, VX, VY, 262, a, c => ciz(c, t), 0); const q = gc(t, T[i] + 0.2, T[i] + 0.5), v = yumusak(aralik(t, T[i + 1] - 0.45, T[i + 1] + 0.12)); if (q > 0 && v < 1) { const X = kar(VX + 150, 640, v), Y = kar(VY + 210, 1240, v * v); cevherIsik(ctx, X, Y, 190, i, 0.8 * q); gorun(ctx, q, c => cevherG(c, X, Y, 0.86, i, t)); parilti(ctx, X + 44, Y - 44, 30, q, '#ffffff'); } }); isikTane(ctx, t, 640, 1240, 22, 760, 280, son); kalpUcus(ctx, t, 500, 900, 6, son, 240, 300);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.4 }, on: HAVA_N }),
  // 35. "Kimimiz nefsine mağlup düşecek"
  plan(122.65, 125.0, KM(560, 1050, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    salonM(ctx, t, 1); isikli(ctx, g => { salonKanepe(g, 1); cuvalG(g, 220, 1600, 0.8, { dolu: 0, ic: null }, t); const p = otur(740, 1490, 104, t, 0.4); yuz(p, 'yari', [-0.4, 0.8], 0.3, -0.2, 0.1); p.basEgim = 12 + 1.5 * Math.sin(t); p.egim = 4; p.elA = [-0.35, 1.45]; p.elB = [0.8, 2.3]; nefes(p, t, 1.4); insanCiz(g, PM, p, t); const [X, Y] = elYeri(p, p.elA); telefonG(g, X, Y - 40, 0.8, -0.12); elCiz(g, PM, 104, [X, Y], -1, 'yumruk', t, 0); telY = [X, Y - 40]; }, GEC); isikHale(ctx, telY[0], telY[1], 260, 0.55, '#b0c8ff');
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 36. "ve çuvalı boş bir şekilde ahirete gidince inanılmaz bir pişmanlık yaşayacak."
  plan(125.0, 129.65, (u, t) => kamYol(t, [[124.6, 540, 1000, 0.98], [127.6, 540, 1040, 1.06], [130, 540, 1000, 1.12]]), (ctx, t) => {
    puslu(ctx, t, 0); const k = gc(t, 126.0, 126.6), d = gc(t, 127.6, 128.2); isikli(ctx, g => { const p = kisiG(g, PM, 520, 1560, 112, t, 0.4, p => { yuz(p, d > 0.5 ? 'genis' : 'acik', [0.5 * (1 - d), 0.7 * (1 - d)], 0.8, -0.8, -0.7); p.basEgim = 6 * k + 1.5 * Math.sin(t); p.elB = ara([0.95, 2.6], [1.95, 0.1], k); p.elA = ara([-0.95, 2.6], [-0.92, -1.72], d); p.elTipA = 'acik'; p.elAciA = derece(34 * d); }); const [X, Y] = elYeri(p, p.elB); bosCuval(g, X, Y, 1.0, 0.12 * Math.sin(t * 3.4) * (1 - 0.7 * d), t); elCiz(g, PM, 112, [X, Y], 1, 'yumruk', t, 0); eld = [X, Y]; }, GUN); for (let i = 0; i < 10; i++) { const v = (t * 0.8 + i / 10) % 1; ctx.fillStyle = `rgba(150,130,110,${0.6 * k * (1 - v)})`; ctx.beginPath(); ctx.arc(eld[0] + 40 * Math.sin(i * 2.3), eld[1] + 250 + 210 * v, 6, 0, 7); ctx.fill(); }
  }, { ton: 0, gec: { tip: 'sis', s: 0.8 } }),
  // 37. "Ahirete gittiği zaman: 'Keşke daha fazla sadaka verseydim, keşke daha fazla namaz kılsaydım,"
  plan(129.65, 135.29, (u, t) => kamYol(t, [[129.3, 540, 1000, 1.0], [135.6, 540, 1000, 1.07]]), (ctx, t) => {
    puslu(ctx, t, 0); isikli(ctx, g => { bustG(g, PM, 370, 860, 134, t, 0.4, p => { yuz(p, 'yari', [0.6, -0.3], 0.7, -0.9, -0.6); kon(p, t, [[131.0, 133.2], [133.3, 135.26]], -0.6); p.basEgim = 6 + 3 * Math.sin(t * 1.7); acEl(p, gc(t, 130.9, 131.5) * 0.9, 0.05); pmP = p; }); gozYasi(g, PM, pmP, -1, aralik(t, 132, 134), 1); }, GUN); vinyet(ctx, 770, 560, 232, gc(t, 130.9, 131.5) * (1 - gc(t, 133.0, 133.3)), VINP[0], 1); vinyet(ctx, 770, 560, 232, gc(t, 133.25, 133.7) * (1 - gc(t, 135.0, 135.3)), VINP[1], 1);
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 } }),
  // 38. "keşke daha fazla Kur'an okusaydım, salavat getirseydim, ilim sohbetine gitseydim, ilimle meşgul olsaydım,"
  plan(135.29, 140.93, (u, t) => kamYol(t, [[134.9, 540, 1010, 1.0], [141.3, 540, 1000, 1.07]]), (ctx, t) => {
    puslu(ctx, t, 0); isikli(ctx, g => { golge(g, 690, 1546, 200, 0.3); const p = cokmus(690, 1540, 122, t, 0.4); yuz(p, 'yari', [-0.6, -0.3], 0.7, -0.9, -0.6); kon(p, t, [[135.3, 140.9]], -0.6); p.basEgim = -6 + 3 * Math.sin(t * 1.6); kalpEl(p, gc(t, 135.5, 136)); p.elB = [0.8, 2.3]; nefes(p, t, 1.6); insanCiz(g, PM, p, t); gozYasi(g, PM, p, 1, aralik(t, 137.4, 139.4), 1); cuvalG(g, 220, 1590, 0.8, { dolu: 0, ic: null }, t); }, GUN); vinyet(ctx, 300, 560, 232, gc(t, 135.4, 135.9) * (1 - gc(t, 137.9, 138.2)), VINP[2], 1); vinyet(ctx, 300, 560, 232, gc(t, 138.15, 138.6) * (1 - gc(t, 140.6, 140.9)), c => VIN[4](c, t), 1);
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 } }),
  // 39. "imanımı kuvvetlendirseydim; boşa geçirmişim. Keşke daha fazla yapsaydım. Ebedî hayatım için ne kadar az yatırım yapmışım' diye dövünecek, kahredecek."
  plan(140.93, 149.31, (u, t) => kamYol(t, [[140.6, 540, 1040, 1.16], [144.8, 540, 1040, 1.1], [149.8, 540, 960, 0.94]]), (ctx, t) => {
    puslu(ctx, t, 0); const b = gc(t, 142.6, 143.2) * (1 - gc(t, 144.6, 145.1)), k = gc(t, 147.6, 148.2), a = gc(t, 145.1, 145.7) * (1 - k); isikli(ctx, g => { golge(g, 790, 1546, 130, 0.3); kumSaatiD(g, 800, 1330, 1.0, 1, t); golge(g, 430, 1546, 200, 0.3); const p = cokmus(430, 1540, 118, t, 0.4); yuz(p, k > 0.5 || b > 0.5 ? 'kapali' : 'yari', [0.5, 0.2], 0.6, -0.9, -0.75); kon(p, t, [[140.95, 144.95], [145.0, 147.7]], -0.7); p.elA = [-0.6, 2.3]; p.elB = [0.6, 2.3]; p.elTipA = p.elTipB = 'acik'; const m = Math.max(b, k); if (m > 0.01) { p.elA = ara([-0.6, 2.3], [-0.92, -1.72], m); p.elB = ara([0.6, 2.3], [0.92, -1.72], m); p.elAciA = derece(24 * m); p.elAciB = derece(-24 * m); } if (a > 0.01) { p.elB = ara([0.6, 2.3], [2.0, 1.5], a); p.elAciB = derece(44 * a); } p.basEgim = 5 + 5 * k + 3 * Math.sin(t * (1.6 + k)); nefes(p, t, 1.8); insanCiz(g, PM, p, t); gozYasi(g, PM, p, -1, aralik(t, 143, 145), 1); gozYasi(g, PM, p, 1, aralik(t, 146.6, 148.6), 1); cuvalG(g, 150, 1610, 0.7, { dolu: 0, ic: null }, t); }, GUN); kararti(ctx, 0.12 * k);
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 } }),
  // 40. "Kimisi de Rabbine hamd edecek: 'Elhamdülillah ki ben Peygamber Efendimiz (a.s.m.)'ın sözünü dinledim"
  plan(149.31, 155.85, (u, t) => kamYol(t, [[148.9, 540, 1020, 1.0], [152.2, 540, 1000, 1.05], [156.2, 540, 1000, 1.1]]), (ctx, t) => {
    dogruYol(ctx, t); isikHale(ctx, 540, 1050, 620, 0.5, '#fff0b8'); const k = gc(t, 150.4, 151.1); isikli(ctx, g => { cuvalG(g, 850, 1570, 1.05, { dolu: 1, ic: 'cevher' }, t); kisiG(g, HE, 500, 1570, 122, t, 0.4, p => { yuz(p, t > 153.2 ? 'acik' : 'kapali', [0, -0.4], 0.7, 0, 0.9); kon(p, t, [[151.42, 155.82]], 0.9); p.basEgim = 1.8 * Math.sin(t * 1.1); avucAc(p, 0.03 * Math.sin(t * 1.5)); p.elA = ara([-0.95, 2.6], p.elA, k); p.elB = ara([0.95, 2.6], p.elB, k); }); }, GUN); isikTane(ctx, t, 520, 1240, 22, 900, 330, 0.9); isikHale(ctx, 850, 1230, 260, 0.6, '#ffe6a0');
  }, { ton: 0, gec: { tip: 'sis', s: 0.8 }, on: TOZ }),
  // 41. "ve çuvallarımı doldurdum. Yapabildiğim kadar, maksimum gayretle Allah'ın rızasını kazanacak işler yaptım."
  plan(155.85, 161.95, (u, t) => kamYol(t, [[155.5, 540, 1080, 1.04], [159, 540, 1050, 1.06], [162.4, 540, 1020, 1.1]]), (ctx, t) => {
    dogruYol(ctx, t); isikHale(ctx, 540, 1150, 620, 0.5, '#fff0b8'); const k = gc(t, 156.0, 156.6), d = gc(t, 159.7, 160.3); isikli(ctx, g => { bustG(g, HK_, 830, 850, 114, t, 1.3, p => { yuz(p, 'mutlu', [-0.4, 0], 0.7, 0, 0.95); p.basEgim = -5 + 2 * Math.sin(t * 1.2); el(p, [-0.4, 1.9], [0.4, 1.9], 30, -30); }); bustG(g, HE, 330, 800, 126, t, 0.4, p => { yuz(p, d > 0.5 ? 'kapali' : 'acik', [0.4, 0.2], 0.7, 0, 0.9); kon(p, t, [[155.88, 161.9]], 0.9); p.basEgim = 4 + 2 * Math.sin(t * 1.3); p.elB = ara([0.95, 2.6], [1.75, 1.75], k); p.elTipB = 'acik'; p.elAciB = derece(40 * k); kalpEl(p, d); }); cuvalG(g, 590, 1650, 1.3, { dolu: 1, ic: 'cevher' }, t); }, GUN); isikHale(ctx, 590, 1240, 330, 0.7, '#ffe6a0'); isikTane(ctx, t, 590, 1240, 24, 820, 330, 1);
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 42. "Elhamdülillah, şimdi hizmet bitti, ücret vakti.'"
  plan(161.95, 165.21, (u, t) => kamYol(t, [[161.6, 540, 1090, 1.0], [165.6, 540, 1040, 1.12]]), (ctx, t) => {
    dogruYol(ctx, t); rahmetKapi(ctx, t, 540, 1290, 0.98, gc(t, 162.3, 163.6)); const u = aralik(t, 161.8, 165.6), w = 6 * Math.abs(Math.sin(t * 5)); isikli(ctx, g => { [[HE, 420, -1, 0.3], [HK_, 660, 1, 1.4]].forEach(([K, x, q, f]) => { const X = kar(x, 540 + (x - 540) * 0.8, u), Z = kar(1700, 1570, u) - w, R = kar(100, 84, u); arkaDur(g, K, X, Z, R, t, f, {}); cuvalB(g, X + q * R * 1.5, Z + 8, R / 118, 0.06 * q); }); }, GUN); isikTane(ctx, t, 540, 1300, 22, 820, 340, 1); yaprakYagmuru(ctx, t, 18);
  }, { ton: 0, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // 43. "Rabbim üç ayları en iyi şekilde değerlendirmeyi bizlere nasip etsin."
  plan(165.21, 169.41, KM(540, 1030, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    geceTepeM(ctx, t, { ay: 0 }); [0, 1, 2].forEach(i => hilalC(ctx, 250 + i * 290, 480 - (i === 1 ? 90 : 0) + 6 * Math.sin(t + i), 76, 1)); isikHale(ctx, 540, 1200, 560, 0.35, '#ffe0a0'); isikli(ctx, g => { [[FK, 170, 1440, 88, 0.3], [HK_, 900, 1440, 86, 1.7], [HE, 410, 1500, 98, 0.9], [PM, 668, 1500, 98, 2.3]].forEach(([K, x, z, R, f]) => insanCiz(g, K, duada(g, K, x, z, R, t, f, 'kapali', [0, 0], 0.6), t)); }, GEC); isikTane(ctx, t, 540, 1320, 26, 900, 430, 0.9);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
  // 44. "Şu üç aylarda affedilmiş olanların zümresine dahil olacak işler yapmayı,"
  plan(169.41, 175.29, KM(540, 1050, 1.02, 960, { zoom: 0.07 }), (ctx, t) => {
    salonM(ctx, t, 1); const k = gc(t, 170.6, 172.0); gokIsin(ctx, t, 0.6 * k); seccade(ctx, 540, 1350, 1540, 190, 240); isikHale(ctx, 540, 1130, 460, 0.55 * k); isikli(ctx, g => { const p = duada(g, PM, 540, 1470, 112, t, 0.4, k > 0.8 ? 'mutlu' : 'kapali', [0, 0], kar(-0.2, 0.8, k)); insanCiz(g, PM, p, t); gozYasi(g, PM, p, 1, aralik(t, 170.0, 172.0), 0.9); }, GEC); lekeUcus(ctx, 540, 1230, 110, aralik(t, 171.2, 174.0), t); isikTane(ctx, t, 540, 1300, 24, 900, 280, k);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // 45. "tövbeler etmeyi, ibadetler yapmayı bizlere nasip etsin."
  plan(175.29, 179.2, KM(540, 1010, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    camiM(ctx, t); isikHale(ctx, 540, 860, 560, 0.4, '#ffe8b0'); isikli(ctx, g => { [[FK, 190, 1540, 90, 0.3], [HE, 420, 1540, 94, 1.1], [PM, 660, 1540, 94, 2.0], [HE2, 890, 1540, 90, 2.8]].forEach(([K, x, z, R, f]) => arkaDur(g, K, x, z, R, t, f, { elA: [-1.62, -0.3], elB: [1.62, -0.3], elAcik: 10 })); }, GUN); isikTane(ctx, t, 540, 1300, 22, 900, 420, 0.8);
  }, { gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // kapanış: güneşli denizde, çuvalları dolu yolcular
  plan(179.2, 185.6, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -14 }), (ctx, t) => {
    guverte(ctx, t, { v: 1 }); isikHale(ctx, 540, 1100, 560, 0.4, '#ffe6a8'); isikli(ctx, g => { [[FK, 118, 1604, 82, 0.3], [HK_, 300, 1608, 80, 1.1], [HE, 486, 1612, 86, 2.0], [PM, 668, 1608, 82, 2.8]].forEach(([K, x, z, R, f]) => kisiG(g, K, x, z, R, t, f, p => { yuz(p, Math.sin(t * 0.8 + f) > -0.5 ? 'mutlu' : 'acik', [0, 0], 0.6, 0, 0.95); p.basEgim = 3 * Math.sin(t * 1.3 + f); })); cuvalG(g, 210, 1750, 0.9, { dolu: 1, ic: 'cevher' }, t); cuvalG(g, 578, 1760, 0.9, { dolu: 1, ic: 'altin' }, t); }, GUN); isikTane(ctx, t, 460, 1400, 14, 560, 360, 0.8);
  }, { gec: { tip: 'sis', s: 0.8 }, on: TOZ }),
];


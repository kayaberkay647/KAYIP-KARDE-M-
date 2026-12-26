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
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const BASLIK = { satir: [['Tövbe', 150], ['Kapısı', 176, 1]], y: 150, son: 2.5 };
const KAP = { t0: 124.15, y: 290, satir: [['Umudunu kaybetmeyen', 84], ['gönüller burada', 118, 1]], ren: ['#ffb45e', '#ee7a3e'], el: 'umutK' };

// Anlatıcı görünmez. Allah hiçbir şekilde tasvir edilmez; O'na ait sözlerde yalnız gökyüzü ve ışık görünür. Şeytan yüzsüz bir duman karaltısıdır.
// Ağızlar yalnız kulun ve gafil kişinin kendi alıntı sözlerinde oynar.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const isikHale = (ctx, x, y, r, a, renk = '#fff0c4') => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, renk, a); ctx.restore(); };
const kararti = (ctx, a, renk = '20,14,34') => { if (a <= 0.005) return; ctx.fillStyle = `rgba(${renk},${a})`; ctx.fillRect(-400, -300, 1900, 2600); };
const GUN = { sol: true, a: 0.2, b: 0.12, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.2, b: 0.3, isik: '#c8d4ff', golge: '#1c2450' }, SIC = { sol: false, a: 0.26, b: 0.24, isik: '#ffcf8a', golge: '#2c2656' }, KOR = { sol: false, a: 0.2, b: 0.4, isik: '#ffa878', golge: '#1c1430' }, ALT_ = { sol: true, a: 0.3, b: 0.1, isik: '#fff0b8', golge: '#7a4a4c' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.4, 820, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 22, 0.5, '#ffe0ac'), TOZ = (ctx, t) => havadaToz(ctx, t, 34, 0.75, '#fff0c0');
const UM = KARAKTER.umutK, MRT = KARAKTER.mert, ZY = KARAKTER.zeynep, AMC = KARAKTER.amcaM, DST = KARAKTER.dostM, KIZC = KARAKTER.kizM;
const kilik = (K, renk, alt, omuz) => Object.assign({}, K, { omuz, ust: Object.assign({}, K.ust, { renk, isik: hexKar(renk, '#ffffff', 0.2) }), alt }), KALA = [MRT, DST, kilik(MRT, '#8a5a6a', '#4a4658', 1.04), kilik(DST, '#5f6f9a', '#565066', 1.12), kilik(MRT, '#b08a5a', '#54506a', 1.0)], GAF = Object.assign(kilik(DST, '#8a5a6a', '#4a4658', 1.1), { gozluk: undefined });
const arkaDur = (g, K, x, z, R, t, f = 0, o = {}) => { golge(g, x, z + 4, R * 1.7 * (K.cocuk || 1), 0.32); return arkaKisi(g, K, Object.assign({ x, zemin: z, R, faz: 0, har: 0, egim: 0.4 * Math.sin(t * 0.8 + f), basEgim: 1.4 * Math.sin(t * 0.6 + f), elA: [-0.98, 2.95], elB: [0.98, 2.95] }, o), t); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);
const avucAc = (p, k = 0) => { p.elA = [-0.5, 1.15 + k]; p.elB = [0.5, 1.15 + k]; p.dirA = [-1.36, 1.92 + k * 0.5]; p.dirB = [1.36, 1.92 + k * 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(16); p.elAciB = derece(-16); return p; };
const nurYer = (ctx, x, y, w, a) => { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, w, '#fff0bc', a); ctx.restore(); };
const yaprakYuksel = (ctx, t, x, y, n, h, w, a) => { for (let i = 0; i < n; i++) { const v = (t * 0.2 + i / n) % 1, X = x + w * Math.sin(i * 2.4) * (0.4 + 0.6 * v) + 20 * Math.sin(t * 1.3 + i), Y = y - h * v, k = a * Math.sin(Math.PI * v); if (k < 0.02) continue; ctx.save(); ctx.globalAlpha *= k; tacYaprak(ctx, X, Y, 15 + (i % 3) * 3, t * 1.2 + i, Math.sin(t * 2 + i), i % 2 ? '#ffd9e0' : '#fff2c8'); ctx.restore(); parilti(ctx, X + 16, Y + 10, 10 + (i % 3) * 5, 0.7 * k, '#ffe9a8'); } };
const salonBul = (ctx, t, px, hx, hy, z, n) => bulanik(ctx, 'salonT' + n + px + '_' + hx + '_' + hy, g => salonM(g, 0, n), px, hx, hy, z);
const kus5 = (ctx, t, t0, y) => { for (let i = 0; i < 5; i++) kus(ctx, 120 + i * 180 + 34 * (t - t0), y - (i % 2) * 74 - 12 * (t - t0), 0.62, t, i * 1.2); };
// dalgadaki kayık: içinde kul
const kayikta = (ctx, t, o, K, x, R, ayar, s = 1.05) => { okyanus(ctx, t, Object.assign({}, o, { kat: [0, 4] })); const y = dalgaY(4, x, t, o) - 6, a = Math.atan2(dalgaY(4, x + 120, t, o) - dalgaY(4, x - 120, t, o), 240) * 0.8; isikli(ctx, g => { g.save(); g.translate(x, y); g.rotate(a); g.save(); g.beginPath(); g.rect(-700, -1200, 1400, 1210); g.clip(); const p = dur(0, 0, R, t, 0.5); p.y = -70 * s - 2.5 * R; ayar(p); nefes(p, t); insanCiz(g, K, p, t); g.restore(); g.scale(s, s); kayikC(g); g.restore(); }, o.v > 0.5 ? ALT_ : GEC); okyanus(ctx, t, Object.assign({}, o, { kat: [4, 10] })); };
// seccadede diz çökmüş, avuçları açık kişi
const duada = (g, K, x, z, R, t, f, gz = 'kapali', bak = [0, 0], gulum = 0.4, ek = 0) => { golge(g, x, z + 6, R * 1.66 * (K.cocuk || 1), 0.34); const p = cokmus(x, z, R, t, f, K.cocuk || 1); yuz(p, gz, bak, 0.5, 0, gulum); p.basEgim = ek + 1.5 * Math.sin(t * 0.9 + f); avucAc(p, 0.04 * Math.sin(t * 1.4 + f)); nefes(p, t, 1.4); return p; };
const sag = (ctx, x, y, r, n, t) => { if (n > 0.01) kalpBillur(ctx, x, y + 8 * Math.sin(t * 1.6), r, t, { n, isik: Math.max(0, 0.7 - n * 0.2) }); };

const CEKIMLER = [
  // 1. "Şeytan, Allah'a bir yemin etmişti."
  plan(0, 2.06, KM(540, 1010, 1.04, 960, { zoom: 0.09, dy: -20 }), (ctx, t) => { corak(ctx, t); golgeV(ctx, 540, 1500, 1.14, t, { kol: gc(t, 0.5, 1.6), goz: gc(t, 0.1, 0.6) }); }, { gece: 1, ton: 0, on: HAVA_N }),
  // 2. "Demişti ki: Büyüklüğüne ve kudretine yemin ederim ki,"  (küçücük karaltı, uçsuz bucaksız dağların ve göğün önünde)
  plan(2.06, 5.57, (u, t) => kamYol(t, [[1.6, 480, 1160, 1.28], [6.0, 540, 930, 1.0]]), (ctx, t) => { ulu(ctx, t); golgeV(ctx, 250, 1410, 0.4, t, { kol: 0.15, bak: 1 }); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 1.0 } }),
  // 3. "onların ruhları bedenlerinde olduğu sürece"
  plan(5.57, 8.35, KM(540, 960, 1.02, 960, { zoom: 0.07 }), (ctx, t) => {
    salonBul(ctx, t, 10, 540, 900, 1.14, 1); const k = gc(t, 5.9, 7.2); isikli(ctx, g => { const p = bust(540, 740, 146, t, 0.4); yuz(p, 'acik', [0.1 * Math.sin(t), 0.1], 0.5, 0, 0.35); el(p, [-1.0, 2.7], [0.16, 1.7], 0, -12); nefes(p, t, 1.8); insanCiz(g, UM, p, t); }, GEC);
    isikHale(ctx, 520, 1150, 250 + 20 * Math.sin(t * 2.6), 0.75 * k, '#fff0b8'); isikHale(ctx, 520, 1150, 90, 0.8 * k, '#fffdf0'); for (let i = 0; i < 12; i++) { const v = (t * 0.3 + i / 12) % 1; parilti(ctx, 520 + 180 * Math.sin(i * 2.4) * v, 1150 - 260 * v, 10 + (i % 3) * 5, k * Math.sin(Math.PI * v), '#ffe9a8'); } dumanS(ctx, [1240, 1500], [860, 1020], t, gc(t, 6.6, 7.8), 90); golgeV(ctx, 1010, 1420, 0.72, t, { a: 0.85 * gc(t, 6.4, 7.6), bak: -1 });
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.9 }, on: HAVA_N }),
  // 4. "insanları hak yoldan saptıracağım"  (dosdoğru yoldan ayrılan karanlık yol)
  plan(8.35, 11.27, (u, t) => kamYol(t, [[7.9, 540, 960, 1.0], [11.7, 610, 1010, 1.12]]), (ctx, t) => {
    dogruYol(ctx, t, { sap: 1 }); const k = gc(t, 9.4, 11.1); golgeV(ctx, 960, 1330, 0.62, t, { kol: 0.45, bak: -1 }); isikli(ctx, g => { arkaDur(g, ZY, 250, 1330, 58, t, 1, { faz: t * 6, har: 0.5 }); arkaDur(g, UM, kar(520, 610, k), 1470, 82, t, 0, { basEgim: kar(0, 9, k), egim: kar(0, 3, k) }); }, GUN); dumanS(ctx, [1010, 1180], [kar(980, 690, k), kar(1200, 1290, k)], t, k, 66); kararti(ctx, 0.12 * k, '40,24,70');
  }, { ton: 0, gec: { tip: 'sis', s: 0.9 } }),
  // 5. "ve onları günahlara düşüreceğim."
  plan(11.27, 12.95, KM(540, 960, 1.0, 960, { zoom: 0.08 }), (ctx, t) => { const k = gc(t, 11.3, 12.8); kalpZemin(ctx, t, 0.34 * (1 - k)); dumanS(ctx, [-160, 1400], [420, 900], t, 0.9, 110); dumanS(ctx, [1240, 500], [680, 820], t + 2, 0.9, 110); kalpBillur(ctx, 540, 900, 260, t, { n: 5.4 * k, isik: 0.75 - 0.55 * k }); dumanS(ctx, [1200, 1460], [700, 1080], t + 4, k, 80); }, { gece: 1, ton: 0, gec: { tip: 'iceri', s: 0.8, p: [540, 1000], g: 0.5 }, on: HAVA_N }),
  // 6. "Allah da şeytanın yeminine karşı yemin etti:"  (bulutlar yarılır, ışık iner; karaltı küçülür)
  plan(12.95, 16.1, (u, t) => kamYol(t, [[12.5, 540, 1090, 1.12], [16.6, 540, 930, 1.0]]), (ctx, t) => { corak(ctx, t); const k = gc(t, 13.2, 15.4); gokIsin(ctx, t, 1.25 * k); isikHale(ctx, 540, 1300, 520, 0.4 * k); golgeV(ctx, kar(540, 620, k), 1470, kar(0.95, 0.42, k), t, { kol: 0, goz: 1 - 0.8 * k, a: 1 - 0.55 * gc(t, 14.6, 15.9), bak: 0 }); }, { gece: 1, ton: 0, gec: { tip: 'isik', s: 1.0, p: [540, 400], o: 0.5 }, on: TOZ }),
  // 7. "Ben de büyüklüğüme ve kudretime"
  plan(16.1, 18.78, (u, t) => kamYol(t, [[15.6, 540, 1090, 1.1], [19.2, 540, 900, 1.0]]), (ctx, t) => { ulu(ctx, t); gokIsin(ctx, t, 1.0); isikHale(ctx, 540, 1000, 620, 0.3); }, { gece: 1, ton: 0, gec: { tip: 'isik', s: 1.1, p: [540, 260], o: 0.5 }, on: TOZ }),
  // 8. "ve her şeyden yüce olan, yüksek olan makamıma yemin ederim ki,"
  plan(18.78, 22.69, (u, t) => kamYol(t, [[18.2, 540, 1200, 1.16], [23.2, 540, 860, 1.0]]), (ctx, t) => gokler(ctx, t, { v: 0.7 * gc(t, 19.4, 22.8), n: 1.1 }), { gece: 1, ton: 0, gec: { tip: 'isik', s: 1.1, p: [540, 260], o: 0.5 }, on: TOZ }),
  // 9. "onlar benden tövbe ettiği sürece onları affedeceğim."
  plan(22.69, 26.31, (u, t) => kamYol(t, [[22.2, 540, 960, 1.0], [26.8, 540, 1060, 1.12]]), (ctx, t) => {
    salonM(ctx, t, 1); const k = gc(t, 23.6, 25.4); seccade(ctx, 540, 1350, 1520, 180, 226); isikli(ctx, g => insanCiz(g, UM, duada(g, UM, 540, 1452, 100, t, 0.4, 'kapali', [0, 0], 0.5, 3), t), SIC); gokIsin(ctx, t, 0.75 * k); isikHale(ctx, 540, 1130, 360, 0.45 * k); lekeUcus(ctx, 540, 1200, 90, aralik(t, 24.2, 26.6), t);
  }, { gece: 1, ton: 0, gec: { tip: 'isik', s: 1.0, p: [540, 700], o: 0.5 }, on: HAVA_N }),
  // 10. "Kardeşlerim, günahınız okyanuslar kadar çok da olsa, büyük de olsa,"
  plan(26.31, 30.92, (u, t) => kamYol(t, [[25.8, 540, 1080, 1.36], [31.4, 540, 960, 1.0]]), (ctx, t) => kayikta(ctx, t, { v: 0, y: 900, yuk: 1.15 }, UM, 540, 58, p => { yuz(p, 'genis', [0.5 * Math.sin(t * 0.9), -0.1], 0.85, 0, -0.35); p.basEgim = 3 * Math.sin(t * 0.8); el(p, [-0.5, 2.1], [0.5, 2.1], 18, -18); }), { gece: 1, ton: 0, gec: { tip: 'sis', s: 1.1 } }),
  // 11. "Allah'ın sizi affetmesi, Allah'ın rahmet okyanusundan bir damla eksiltmez."
  plan(30.92, 35.66, (u, t) => kamYol(t, [[30.4, 540, 960, 1.0], [33.6, 540, 940, 1.04], [36.2, 540, 1060, 1.2]]), (ctx, t) => {
    const v = gc(t, 31.0, 32.7), o = { v, y: 900, yuk: kar(1.15, 0.6, v) }; okyanus(ctx, t, o); gokIsin(ctx, t, 0.6 * v); kus5(ctx, t, 31, 560); const q = aralik(t, 33.9, 34.7), Y = 1230; if (q > 0 && q < 1) damlaR(ctx, 540, kar(640, Y, q * q), 34); const h = aralik(t, 34.7, 36.4); if (h > 0) for (let i = 0; i < 4; i++) { const e = h * 1.5 - i * 0.16; if (e <= 0 || e >= 1) continue; ctx.strokeStyle = `rgba(255,255,240,${0.85 * (1 - e)})`; ctx.lineWidth = 7 * (1 - e) + 2; ctx.beginPath(); ctx.ellipse(540, Y, 330 * e, 66 * e, 0, 0, 7); ctx.stroke(); } if (h > 0) isikHale(ctx, 540, Y, 300, 0.6 * (1 - h));
  }, { ton: 0, gec: { tip: 'isik', s: 1.0, p: [540, 860], o: 0.5 }, on: TOZ }),
  // 12. "Yeter ki tövbe edin ve tövbe üzere kalmaya çalışın."
  plan(35.66, 39.12, KM(540, 980, 1.02, 960, { zoom: 0.08, dy: 30 }), (ctx, t) => {
    dogruYol(ctx, t); const k = gc(t, 36.0, 36.8); isikHale(ctx, 540, 960, 420, 0.5 * k); isikli(ctx, g => { golge(g, 540, 1474, 150, 0.3); const p = dur(540, 1470, 98, t, 0.4); yuz(p, k > 0.6 && t < 38.2 ? 'mutlu' : 'acik', [0, -0.5 * k], 0.55, 0, 0.6); p.basEgim = 1.4 * Math.sin(t); avucAc(p, 1.5 * (1 - k)); nefes(p, t, 1.3); insanCiz(g, UM, p, t); }, GUN); yaprakYuksel(ctx, t, 540, 1300, 14, 760, 300, k);
  }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // 13. "Tövbenizi mi bozdunuz? Tekrar tövbe edin."  (kırılan kâse altınla onarılır)
  plan(39.12, 41.62, KM(540, 980, 1.0, 960, { zoom: 0.08, dy: 20 }), (ctx, t) => {
    const b = aralik(t, 39.45, 39.62), d = gc(t, 40.3, 40.95), al = gc(t, 40.8, 41.6); kalpZemin(ctx, t, 0.16 + 0.84 * d); masa(ctx, 1330); isikHale(ctx, 540, 1080, 460, 0.5 * al); golge(ctx, 540, 1334, 230, 0.4); kirikKase(ctx, 540 + (b > 0 && b < 1 ? 9 * Math.sin(t * 90) : 0), 1112, 1.24, t, b * (1 - d), al); if (al > 0) for (let i = 0; i < 12; i++) parilti(ctx, 540 + 330 * Math.sin(i * 2.1), 1080 - 210 * Math.cos(i * 1.7), 16 + (i % 3) * 8, al * Math.max(0, Math.sin(t * 4 + i)), '#fff0b0');
  }, { ton: 0, gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
  // 14. "Allah sizleri affetmek istiyor."
  plan(41.62, 43.78, KM(540, 980, 1.0, 960, { zoom: 0.06, dy: -10 }), (ctx, t) => {
    tepeM(ctx, t); isikli(ctx, g => { [[AMC, 166, 1430, 84, 0.2], [ZY, 392, 1446, 86, -0.1], [UM, 634, 1446, 90, 0.1], [KIZC, 860, 1440, 112, -0.2]].forEach(([K, x, z, R, d], i) => { golge(g, x, z + 4, R * 1.4 * (K.cocuk || 1), 0.28); const p = dur(x, z, R, t, i * 1.1, K.cocuk || 1); yuz(p, i % 2 ? 'mutlu' : 'acik', [d, -0.9], 0.75, 0, 0.8); p.basEgim = d * 18; avucAc(p, 0.05 * Math.sin(t * 2 + i)); nefes(p, t); insanCiz(g, K, p, t); }); }, GUN); rahmet(ctx, t, 34, 60, 1020, 40, 720, 0.8, 0.9);
  }, { gec: { tip: 'isik', s: 0.9, p: [540, 700], o: 0.45 }, on: HAVA_G }),
  // 15. "Eğer affetmek istemeseydi, size nefes alma imkânı vermezdi."
  plan(43.78, 47.76, (u, t) => kamYol(t, [[43.3, 540, 940, 1.0], [48.2, 540, 900, 1.13]]), (ctx, t) => {
    salonBul(ctx, t, 9, 440, 860, 1.2, 0); const n = gc(t, 45.7, 46.4) - gc(t, 46.6, 47.5), v = gc(t, 46.6, 47.7); isikli(ctx, g => { const p = bust(540, 800 - 16 * n, 176, t, 0.4); yuz(p, t > 45.4 ? 'kapali' : 'acik', [0, 0.1], 0.5 + 0.3 * n, 0, 0.45); p.basEgim = -5 * n; el(p, [-1.0, 2.5], [0.14, 1.7], 0, -12); p.omuzY = -0.06 * n; nefes(p, t, 1.4); insanCiz(g, UM, p, t); }, GUN);
    for (let i = 0; i < 20; i++) { const q = v * 1.4 - i * 0.03; if (q <= 0 || q >= 1) continue; parilti(ctx, 560 + (120 + 330 * q) * Math.cos(-0.5 + i * 0.09), 930 + 260 * q * Math.sin(-0.9 + i * 0.12) - 40 * q, 14 + (i % 4) * 6, Math.sin(Math.PI * q), '#fff4cc'); } isikHale(ctx, 540, 1260, 280, 0.35 * n + 0.1);
  }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // 16. "Günahları bir bir, sevapları on on, yüz yüz, bin bin, otuz bin otuz bin yazmazdı."
  plan(47.76, 53.5, (u, t) => kamYol(t, [[47.2, 540, 980, 0.98], [53.9, 560, 960, 1.07]]), (ctx, t) => {
    const s = [[49.94, 10, '10'], [50.6, 34, '100'], [51.18, 80, '1.000'], [51.8, 150, '30.000']]; let N = 0, m = null, a = 0; for (const [a0, n, e] of s) if (t >= a0 - 0.08) { N = kar(N, n, gc(t, a0 - 0.08, a0 + 0.4)); m = e; a = aralik(t, a0 - 0.08, a0 + 0.12); } const z = N / 150; kalpZemin(ctx, t, 0.45 + 0.55 * z); amelDefter(ctx, 540, 1000, 1.0, t, gc(t, 48.4, 48.7) + gc(t, 48.86, 49.16), N); sayiHap(ctx, 300, 560, '1', 1, gc(t, 48.4, 48.7), ['#8d7fa8', '#5f5480']); if (m) sayiHap(ctx, 760, 560, m, 1 + 0.13 * z + 0.12 * (1 - a), 0.4 + 0.6 * a); if (z > 0.1) for (let i = 0; i < 18; i++) { const v = (t * 0.4 + i / 18) % 1; parilti(ctx, 760 + 260 * Math.sin(i * 2.4), 1180 - 800 * v, 12 + (i % 4) * 6, z * Math.sin(Math.PI * v), '#fff2b8'); }
  }, { ton: 0, gec: { tip: 'sis', s: 0.9 } }),
  // 17. "Affetmek istemeseydi, sizi helak ederdi."
  plan(53.5, 56.31, (u, t) => kamYol(t, [[53, 540, 1000, 1.0], [56.8, 540, 1080, 1.2]]), (ctx, t) => { kayikta(ctx, t * 1.25, { v: 0, y: 860, yuk: 2.0 }, UM, 540, 60, p => { yuz(p, 'genis', [0.3, -0.4], 1, 0, -0.6); p.basEgim = 6 * Math.sin(t * 2); el(p, [-1.5, 2.2], [1.5, 2.2], -14, 14); }, 1.1); const s = [54.3, 55.5].reduce((q, a) => Math.max(q, t > a && t < a + 0.9 ? Math.sin(Math.PI * (t - a) / 0.9) ** 2 : 0), 0); if (s > 0.01) { ctx.fillStyle = `rgba(214,220,255,${0.13 * s})`; ctx.fillRect(-400, -300, 1900, 2600); } yagmurC(ctx, t, 0.7); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.8 } }),
  // 18. "Direkt cehenneme atardı, ama affetmek istiyor."  (uçurumun üstüne ışıktan köprü kurulur)
  plan(56.31, 59.12, (u, t) => kamYol(t, [[55.8, 480, 1080, 1.1], [59.6, 560, 990, 1.0]]), (ctx, t) => { const k = gc(t, 57.6, 58.7); ucurumK(ctx, t, k); rahmetKapi(ctx, t, 890, 1290, 0.56, k); isikli(ctx, g => arkaDur(g, UM, kar(190, 270, gc(t, 58.4, 59.6)), 1292, 74, t, 0, { basEgim: kar(5, 7, k) }), KOR); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
  // 19. "Bin kere tövbeni bozsan da “Tekrar gel” diyor."
  plan(59.12, 62.0, (u, t) => kamYol(t, [[58.6, 540, 990, 1.0], [62.4, 540, 1010, 1.14]]), (ctx, t) => { tepeM(ctx, t, 1); const k = gc(t, 60.5, 61.5); rahmetKapi(ctx, t, 540, 1330, 1.0, 0.22 + 0.78 * k); const y = aralik(t, 59.1, 62.4); isikli(ctx, g => arkaDur(g, UM, 540, kar(1480, 1430, y), kar(84, 74, y), t, 0, { faz: t * 7, har: 0.55, basEgim: kar(6, -2, k) }), ALT_); yaprakYuksel(ctx, t, 540, 1300, 14, 800, 330, k); }, { ton: 0, gec: { tip: 'isik', s: 0.9, p: [540, 900], o: 0.5 }, on: TOZ }),
  // 20. "Yine rivayette geçiyor:"
  plan(62.0, 63.31, KM(540, 990, 1.0, 960, { zoom: 0.1, dx: 24 }), (ctx, t) => { kalpZemin(ctx, t, 0.42); masa(ctx, 1290); golge(ctx, 540, 1372, 460, 0.4); hikayeKitap(ctx, 540, 1000, 0.95, t, gc(t, 61.7, 62.5), c => { c.save(); c.translate(219, 0); c.scale(0.33, 0.33); c.translate(-540, -960); parkYolu(c, t, 1); arkaDur(c, UM, 540, 1420, 96, t); c.restore(); }); for (let i = 0; i < 10; i++) parilti(ctx, 540 + 430 * Math.sin(i * 2.2), 960 - 330 * Math.cos(i * 1.3), 14 + (i % 3) * 6, Math.max(0, Math.sin(t * 3 + i)) * 0.8, '#fff0b8'); }, { ton: 0, gec: { tip: 'sis', s: 0.7 } }),
  // 21. "Bir kul günah işlediğinde,"
  plan(63.31, 65.6, KM(540, 980, 1.02, 960, { zoom: 0.07 }), (ctx, t) => {
    parkYolu(ctx, t, 1); const k = gc(t, 63.6, 65.2); golgeV(ctx, 830, 1420, 0.82, t, { kol: 0.3, bak: -1, a: 0.95 }); isikli(ctx, g => { golge(g, 420, 1474, 150, 0.36); const p = dur(420, 1470, 98, t, 0.4); yuz(p, 'acik', [kar(0.6, 0, k), 0.8], 0.7, 0, kar(0, -0.4, k)); p.basEgim = 4 + 5 * k; nefes(p, t); insanCiz(g, UM, p, t); }, GEC); dumanS(ctx, [820, 1080], [520, 1060], t, k, 66); kalpBillur(ctx, 420, 480, 96, t, { n: 3.4 * k, isik: 0.75 - 0.45 * k });
  }, { gece: 1, ton: 0, gec: { tip: 'iceri', s: 0.9, p: [760, 960], g: 0.6 }, on: HAVA_N }),
  // 22. "daha sonra Cenab-ı Hakk'a “Beni affet” dediğinde"
  plan(65.6, 68.17, KM(540, 960, 1.0, 960, { zoom: 0.08 }), (ctx, t) => {
    geceTepeM(ctx, t); gokIsin(ctx, t, 0.35 * gc(t, 66.6, 68)); isikli(ctx, g => { const p = bust(540, 830, 138, t, 0.4); yuz(p, t > 67.0 && t < 67.7 ? 'kapali' : 'acik', [0, -0.85], 0.95, 0, -0.1); p.agiz = soz(t, [[66.86, 67.62]], { acik: 0, gulum: -0.1 }); p.basEgim = 1.5 * Math.sin(t); p.yas = 1; avucAc(p, kar(1.2, 0.35, gc(t, 65.7, 66.6))); nefes(p, t, 1.6); insanCiz(g, UM, p, t); }, SIC); isikHale(ctx, 540, 700, 420, 0.25 * gc(t, 66.6, 68));
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
  // 23. "Cenab-ı Hak şöyle dermiş: “Kulum günah işledi."
  plan(68.17, 71.2, (u, t) => kamYol(t, [[67.7, 540, 1060, 1.12], [71.7, 540, 930, 1.0]]), (ctx, t) => { gokler(ctx, t, { v: 0.08, n: 1.0, bulut: 0 }); tepeK(ctx, 1400); isikli(ctx, g => arkaDur(g, UM, 540, 1408, 50, t, 0, { basEgim: -3 }), GEC); isikHale(ctx, 540, 1250, 260, 0.35); }, { gece: 1, ton: 0, gec: { tip: 'isik', s: 1.0, p: [540, 260], o: 0.5 }, on: TOZ }),
  // 24. "Onu hesaba çekecek bir Rabbi olduğunu"
  plan(71.2, 73.61, KM(540, 980, 1.0, 960, { zoom: 0.07 }), (ctx, t) => { kalpZemin(ctx, t, 0.3); gokIsin(ctx, t, 0.5); const a = 0.13 * Math.sin((t - 71.2) * 1.5) + 0.05; buyukTerazi(ctx, 540, 800, 270, a, g => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#2c1e3c' : '#3d2b50'; g.beginPath(); g.ellipse(-80 + i * 40, -26 - (i % 2) * 34, 44, 34, 0, 0, 7); g.fill(); g.strokeStyle = KONTUR; g.lineWidth = 5; g.stroke(); } }, g => { isikHale(g, 0, -60, 170, 0.8); for (let i = 0; i < 5; i++) yildizD(g, -84 + i * 42, -34 - (i % 2) * 40, 36, i % 2 ? '#ffdf8a' : '#f4c04a'); }); }, { ton: 0, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // 25. "bildiği halde günah işledi."
  plan(73.61, 75.27, KM(560, 980, 1.0, 960, { zoom: 0.08, dx: 50 }), (ctx, t) => { yolAyrimi(ctx, t); const k = aralik(t, 73.4, 75.7); isikli(ctx, g => arkaDur(g, UM, kar(560, 760, k), kar(1470, 1330, k), kar(90, 66, k), t, 0, { faz: t * 7, har: 0.6, basEgim: 7 }), KOR); golgeV(ctx, 950, 1250, 0.48, t, { kol: 0.35, bak: -1 }); }, { ton: 0, gec: { tip: 'sis', s: 0.7 } }),
  // 26. "Fakat af dilediğinde affedecek bir Rabbi olduğunu da biliyor."
  plan(75.27, 78.98, (u, t) => kamYol(t, [[74.8, 540, 990, 1.0], [79.4, 540, 900, 1.1]]), (ctx, t) => { const k = gc(t, 76.0, 78.0); kalpZemin(ctx, t, 0.12 + 0.85 * k); gokIsin(ctx, t, 0.7 * k); kalpBillur(ctx, 540, 900, 270, t, { n: 7 * (1 - gc(t, 75.9, 77.8)), isik: 0.2 + 0.75 * k }); lekeUcus(ctx, 540, 900, 270, aralik(t, 75.7, 78.9), t); }, { ton: 0, gec: { tip: 'isik', s: 0.9, p: [540, 900], o: 0.4 }, on: TOZ }),
  // 27. "Kul bunun üzerine tekrar günah işledi."
  plan(78.98, 80.76, KM(560, 980, 1.02, 960, { zoom: 0.06, dx: 40 }), (ctx, t) => { parkYolu(ctx, t, 1); const k = aralik(t, 78.7, 81); golgeV(ctx, 880, 1410, 0.78, t, { kol: 0.55, bak: -1 }); isikli(ctx, g => yuruyen(g, UM, kar(260, 500, k), 1470, 96, t, { v: 120, basEgim: 8, bak: [0.6, 0.5] }), GEC); dumanS(ctx, [860, 1300], [600, 1240], t, k, 70); sag(ctx, kar(290, 470, k), 510, 84, 4 * k, t); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
  // 28. "“Tekrar beni affet” dedi."
  plan(80.76, 82.02, KM(540, 1020, 1.14, 960, { zoom: 0.06 }), (ctx, t) => { salonM(ctx, t, 1); seccade(ctx, 540, 1350, 1520, 190, 236); isikli(ctx, g => { const p = duada(g, UM, 540, 1452, 108, t, 0.4, 'acik', [0, -0.8], -0.1, 0); p.kas = { yuk: 0.95, kiz: 0 }; p.agiz = soz(t, [[80.74, 81.78]], { acik: 0, gulum: -0.1 }); insanCiz(g, UM, p, t); }, SIC); gokIsin(ctx, t, 0.3); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // 29. "Yine Cenab-ı Hak aynı şeyi söylüyor."
  plan(82.02, 83.86, (u, t) => kamYol(t, [[81.6, 540, 1120, 1.12], [84.3, 540, 960, 1.0]]), (ctx, t) => gokler(ctx, t, { v: 0.36, n: 1.2 }), { gece: 1, ton: 0, gec: { tip: 'isik', s: 0.9, p: [540, 260], o: 0.5 }, on: TOZ }),
  // 30. "O kul tekrar gitti, günah işledi. Yine af diledi."
  plan(83.86, 86.32, KM(540, 1000, 1.03, 960, { zoom: 0.07 }), (ctx, t) => { parkYolu(ctx, t, 1); const k = gc(t, 84.2, 85.4), d = gc(t, 85.4, 86.0); isikli(ctx, g => { bankM(g, 540, 1404, 620); }, GEC); golgeV(ctx, 810, 1400, 0.8, t, { kol: 0.3 * k, bak: -1, a: Math.min(gc(t, 83.7, 84.4), 1 - 0.9 * d) }); isikli(ctx, g => { golge(g, 440, 1474, 150, 0.32); const p = otur(440, 1470, 92, t, 0.6); yuz(p, d > 0.5 ? 'kapali' : 'acik', [0.5 * (1 - k), 0.8], 0.8, 0, -0.35 + 0.3 * d); p.basEgim = 8 - 8 * d; if (d > 0.05) avucAc(p, 1.3 * (1 - d)); else el(p, [-0.5, 2.45], [0.5, 2.45], 22, -22); nefes(p, t); insanCiz(g, UM, p, t); }, GEC); dumanS(ctx, [820, 1050], [560, 1060], t, k * (1 - d), 66); sag(ctx, 440, 570, 86, 5 * k * (1 - 0.3 * d), t); gokIsin(ctx, t, 0.55 * d); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
  // 31. "Cenab-ı Hak yine affediyor ve diyor ki:"
  plan(86.32, 88.52, (u, t) => kamYol(t, [[85.8, 540, 1020, 1.16], [89, 540, 960, 1.02]]), (ctx, t) => { kayikta(ctx, t, { v: 1, y: 900, yuk: 0.7 }, UM, 540, 60, p => { yuz(p, 'mutlu', [0, -0.6], 0.8, 0, 0.9); p.basEgim = 3 * Math.sin(t); avucAc(p, 0.1); }, 1.08); gokIsin(ctx, t, 0.5); kus5(ctx, t, 86, 520); }, { ton: 0, gec: { tip: 'isik', s: 0.9, p: [540, 800], o: 0.5 }, on: TOZ }),
  // 32. "“Kulum günah işledi. Onu hesaba çeken"  (üç defa lekelenen kalp)
  plan(88.52, 91.2, (u, t) => kamYol(t, [[88, 540, 960, 1.0], [91.6, 540, 980, 1.08]]), (ctx, t) => { gokler(ctx, t, { v: 0.04, n: 0.8, bulut: 0 }); tepeK(ctx, 1430); isikli(ctx, g => arkaDur(g, UM, 540, 1438, 62, t, 0, { basEgim: 5 }), GEC); [[230, 740, 2], [540, 600, 4], [850, 740, 6]].forEach(([x, y, n], i) => { const k = gc(t, 88.4 + i * 0.4, 89 + i * 0.4); kalpBillur(ctx, x, y + 12 * Math.sin(t * 1.3 + i) + 60 * (1 - k), 100, t + i, { n, isik: 0.35, a: k }); }); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // 33. "bir Rabbi olduğunu bildiği halde günah işledi."
  plan(91.2, 93.47, KM(540, 960, 1.02, 960, { zoom: 0.07 }), (ctx, t) => { geceTepeM(ctx, t); isikli(ctx, g => { const p = bust(540, 800, 158, t, 0.4); yuz(p, Math.sin(t * 1.1) > 0.75 ? 'kapali' : 'acik', [0.1, 0.85], 0.95, 0, -0.45); p.basEgim = 6 + 1.5 * Math.sin(t); el(p, [-1.0, 2.6], [0.14, 1.7], 0, -12); nefes(p, t, 1.6); insanCiz(g, UM, p, t); }, GEC); sag(ctx, 520, 1230, 74, 5, t); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
  // 34. "Fakat onu affedecek bir Rabbi olduğunu da biliyor."  (gece ağarır)
  plan(93.47, 96.12, KM(540, 980, 1.0, 960, { zoom: 0.07 }), (ctx, t) => { const k = gc(t, 93.7, 95.7); geceTepeM(ctx, t); gorun(ctx, k, c => tepeM(c, t)); gokIsin(ctx, t, 0.6 * k); isikli(ctx, g => { golge(g, 540, 1474, 150, 0.3); const p = dur(540, 1470, 100, t, 0.4); yuz(p, 'acik', [0, kar(0.7, -0.9, k)], 0.8, 0, kar(-0.3, 0.7, k)); p.basEgim = kar(7, 0, k); avucAc(p, 1.6 * (1 - k)); nefes(p, t, 1.4); insanCiz(g, UM, p, t); }, { sol: true, a: 0.2, b: kar(0.3, 0.12, k), isik: hexKar('#c8d4ff', '#fff4d8', k), golge: hexKar('#1c2450', '#5a3a5c', k) }); }, { ton: 0, gec: { tip: 'sis', s: 0.8 }, on: TOZ }),
  // 35. "Git kulum, seni affettim."
  plan(96.12, 97.95, (u, t) => kamYol(t, [[95.7, 540, 1060, 1.12], [98.4, 540, 940, 1.0]]), (ctx, t) => { gokler(ctx, t, { v: 0.86, n: 1.4, bulut: 0 }); tepeK(ctx, 1430, ['#c9a46a', '#8a6248']); const k = gc(t, 96.2, 97.3); isikli(ctx, g => arkaDur(g, UM, 540, 1438, 76, t, 0, { basEgim: -2, elA: [kar(-0.98, -2.0, k), kar(2.95, 0.5, k)], elB: [kar(0.98, 2.0, k), kar(2.95, 0.5, k)] }), ALT_); yaprakYuksel(ctx, t, 540, 1340, 20, 1000, 420, k); kus5(ctx, t, 96, 640); }, { ton: 0, gec: { tip: 'isik', s: 1.0, p: [540, 500], o: 0.55 }, on: TOZ }),
  // 36. "Senin bütün günahlarını bağışlıyorum” diyor."
  plan(97.95, 99.98, KM(540, 940, 1.0, 960, { zoom: 0.09 }), (ctx, t) => { const k = gc(t, 98.1, 99.4); kalpZemin(ctx, t, 0.3 + 0.7 * k); gokIsin(ctx, t, 0.4 + 0.7 * k); kalpBillur(ctx, 540, 940, 280, t, { n: 10 * (1 - gc(t, 98.2, 99.3)), isik: 0.2 + 0.8 * k }); lekeUcus(ctx, 540, 940, 280, aralik(t, 98.0, 100.5), t); yaprakYagmuru(ctx, t, 14); }, { ton: 0, gec: { tip: 'isik', s: 0.9, p: [540, 900], o: 0.5 }, on: TOZ }),
  // 37. "Böyle cömert bir Rabbimiz var."
  plan(99.98, 101.56, KM(540, 980, 1.0, 960, { zoom: 0.07 }), (ctx, t) => { tepeM(ctx, t); gokKusagi(ctx, 540, 1190, 640, gc(t, 99.8, 101.0)); isikli(ctx, g => { golge(g, 540, 1454, 150, 0.3); const p = dur(540, 1450, 100, t, 0.4), k = gc(t, 100.0, 100.9); yuz(p, 'mutlu', [0, -0.3], 0.7, 0, 1); p.basEgim = 3 * Math.sin(t * 1.4); el(p, [kar(-1.05, -1.85, k), kar(2.8, 1.35, k)], [kar(1.05, 1.85, k), kar(2.8, 1.35, k)], -28 * k, 28 * k); nefes(p, t, 1.4); insanCiz(g, UM, p, t); }, GUN); isikHale(ctx, 540, 1070, 240, 0.4); kus5(ctx, t, 100, 420); yaprakYuksel(ctx, t, 540, 1360, 12, 800, 380, 0.9); }, { gec: { tip: 'yaprak', s: 0.9 }, on: HAVA_G }),
  // 38. "Niye kendimizi O'na sevdirmeye çalışmayalım ki?"  (iyilik: komşuya sıcak ekmek)
  plan(101.56, 104.02, KM(540, 980, 1.02, 960, { zoom: 0.06 }), (ctx, t) => { mahalleM(ctx, t); const k = gc(t, 101.9, 102.8); isikli(ctx, g => { golge(g, 330, 1474, 150, 0.3); golge(g, 770, 1474, 150, 0.3); const p = dur(330, 1470, 96, t, 0.4); yuz(p, 'mutlu', [0.8, 0], 0.6, 0, 0.9); p.don = 0.3; p.basEgim = 4; el(p, [kar(-0.2, 1.1, k), 1.85], [kar(0.8, 1.72, k), 1.9], 60, -60); nefes(p, t); insanCiz(g, UM, p, t); const q = dur(770, 1470, 94, t, 1.4); yuz(q, t > 102.6 ? 'mutlu' : 'acik', [-0.8, 0.2], 0.7, 0, 0.9); q.don = -0.3; q.basEgim = -4; el(q, [-1.35, 1.95], [-0.5, 2.05], 60, -60); nefes(q, t); insanCiz(g, AMC, q, t); const h = elYeri(p, [kar(0.5, 1.75, k), 1.72]); ekmekCiz(g, h[0], h[1], 58, 0.05); }, GUN); for (let i = 0; i < 6; i++) { const v = (t * 0.45 + i / 6) % 1; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * v) * k; kalpCiz(ctx, 550 + 90 * Math.sin(i * 2.2 + t), 1080 - 330 * v, 14 + 4 * (i % 3), ['#f27a92', '#ffb0a0', '#ffd08a'][i % 3]); ctx.restore(); } }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // 39. "Ama dikkat edelim, sakın âyette geçtiği üzere"
  plan(104.02, 107.0, (u, t) => kamYol(t, [[103.6, 540, 1040, 1.02], [107.4, 540, 1100, 1.16]]), (ctx, t) => { salonM(ctx, t, 0); ortuRenk(ctx, '#ffe2b0', 0.3); isikli(ctx, g => { golge(g, 128, 1424, 160, 0.34); golge(g, 954, 1424, 130, 0.34); const e = 1.2 * Math.sin(t * 1.1); yanKisi(g, UM, { x: 128, zemin: 1420, R: 86, yon: 1, diz: true, egim: 5 + e, basEgim: 9, elOn: [1.05, 2.3], elArka: [0.9, 2.35], bak: [0.4, 0.6] }, t); yanKisi(g, KIZC, { x: 954, zemin: 1420, R: 98, yon: -1, diz: true, egim: 5 - e, basEgim: 9, elOn: [1.05, 2.3], elArka: [0.9, 2.35], bak: [0.4, 0.6] }, t); }, GUN); mushafRahle(ctx, 540, 1432, 0.88, t); isikHale(ctx, 540, 1120, 360, 0.4); }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // 40. "şeytan bizleri Allah'ın rahmetiyle kandırmasın."  (altın maskeli karaltı; maske düşer)
  plan(107.0, 110.13, (u, t) => kamYol(t, [[106.5, 560, 980, 1.0], [110.6, 610, 960, 1.1]]), (ctx, t) => { parkYolu(ctx, t, 1); const d = gc(t, 109.2, 109.9), s = 0.98, X = 780, Z = 1450; isikHale(ctx, X, Z - 640, 380, 0.5 * (1 - d), '#ffdf8e'); golgeV(ctx, X, Z, s, t, { kol: 0.36, bak: -1, goz: d }); ctx.save(); ctx.globalAlpha = 1 - gc(t, 109.7, 110.0); altinMaske(ctx, X - 4 - 70 * d, Z - 664 * s + 360 * d * d, 1.0, -0.03 - 0.9 * d + 0.03 * Math.sin(t * 1.5), t); ctx.restore(); isikli(ctx, g => { golge(g, 290, 1474, 150, 0.34); const p = dur(290, 1470, 96, t, 0.4); yuz(p, d > 0.3 ? 'genis' : 'acik', [0.9, -0.3], kar(0.3, 0.95, d), 0.25 * (1 - d), kar(0.05, -0.4, d)); p.don = 0.3; p.basEgim = kar(5, -5, d); el(p, [-1.0, 2.8], [kar(1.0, 1.1, d), kar(2.8, 1.3, d)], 0, kar(0, 12, d)); nefes(p, t); insanCiz(g, UM, p, t); }, GEC); dumanS(ctx, [760, 1200], [450, 1130], t, 0.8 * (1 - d) * gc(t, 107.3, 108.4), 60); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.9 }, on: HAVA_N }),
  // 41. "Çünkü belki de cehenneme gidenlerin büyük bir kısmı,"
  plan(110.13, 112.6, (u, t) => kamYol(t, [[109.7, 540, 1060, 1.1], [113, 540, 980, 1.0]]), (ctx, t) => { karaVadi(ctx, t, 3); const v = t - 110; [[0, 1200, 40, 6], [1, 1300, 58, 5], [2, 1440, 82, 4]].forEach(([k, z, R, n]) => golgeKisi(ctx, g => { for (let i = 0; i < n; i++) arkaKisi(g, KALA[(i * 2 + k) % 5], { x: 540 + (i - (n - 1) / 2) * R * 3.5 + (k % 2) * 16, zemin: z - v * (6 + k * 5) + (i % 2) * 14, R, faz: t * 6 + i * 1.7 + k, har: 0.55, egim: 1.5 * Math.sin(t * 1.4 + i), basEgim: 7 }, t); }, '#1a0f1c', 0.86 - k * 0.05)); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.9 } }),
  // 42. "“Nasıl olsa Allah affeder” diyerek günahlara girmiş,"
  plan(112.6, 115.5, KM(540, 960, 1.0, 960, { zoom: 0.07 }), (ctx, t) => { parkYolu(ctx, t, 1); const k = gc(t, 112.7, 113.2), d = gc(t, 114.2, 115.4); golgeV(ctx, 830, 1420, 0.94, t, { a: 0.9 * gc(t, 113.6, 114.8), bak: -1, kol: 0.4 }); isikli(ctx, g => { const p = bust(510, 800, 142, t, 0.4); yuz(p, t < 113.9 ? 'mutlu' : 'acik', [0.3, 0], 0.8, 0, 0.6 - 0.4 * d); p.agiz = soz(t, [[112.6, 113.92]], { acik: 0, gulum: 0.6 - 0.4 * d }); p.basEgim = 6 * k - 3 * d; el(p, [kar(-1.0, -1.5, k), kar(2.6, 1.75, k)], [kar(1.0, 1.5, k), kar(2.6, 1.75, k)], -36 * k, 36 * k); nefes(p, t); insanCiz(g, GAF, p, t); }, GEC); dumanS(ctx, [980, 1560], [600, 1380], t, d, 110); dumanS(ctx, [-60, 1580], [420, 1400], t + 3, d, 110); kararti(ctx, 0.2 * d); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
  // 43. "fakat sonra tövbe etmemişlerdi."  (tozlanan seccade, biten kum)
  plan(115.5, 117.33, KM(540, 1010, 1.03, 960, { zoom: 0.07 }), (ctx, t) => { salonM(ctx, t, 1); kararti(ctx, 0.22, '26,18,50'); seccadeKatli(ctx, 330, 1000, 1.0, 1); sehpa(ctx, 780, 1330, 1.1); isikHale(ctx, 780, 1130, 260, 0.35, '#ffd9a0'); kumSaatiD(ctx, 780, 1152, 1.25, kar(0.82, 1, aralik(t, 115.4, 117.0)), t); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
  // 44. "Rabbim, bilerek bilmeyerek işlediğimiz bütün günahlarımızı affetsin"
  plan(117.33, 121.25, (u, t) => kamYol(t, [[116.8, 540, 1040, 1.1], [121.7, 540, 960, 1.0]]), (ctx, t) => { camiM(ctx, t, {}); const k = gc(t, 119.0, 120.6); gokIsin(ctx, t, 0.3 + 0.5 * k); isikli(ctx, g => { [[MRT, 104, 1352, 62, 2], [ZY, 548, 1340, 62, 1], [AMC, 978, 1352, 62, 4]].forEach(([K, x, z, R, f]) => insanCiz(g, K, duada(g, K, x, z, R, t, f, 'kapali', [0, 0], 0.45, 3), t)); [[UM, 322, 1452, 86, 0], [KIZC, 768, 1452, 110, 5]].forEach(([K, x, z, R, f]) => insanCiz(g, K, duada(g, K, x, z, R, t, f, 'kapali', [0, 0], 0.6, 2), t)); }, GUN); yaprakYuksel(ctx, t, 540, 1300, 24, 1000, 480, k); }, { gec: { tip: 'isik', s: 1.0, p: [540, 800], o: 0.45 }, on: TOZ }),
  // 45. "ve bizi istikamet üzere eylesin."
  plan(121.25, 123.5, (u, t) => kamYol(t, [[120.8, 540, 1020, 1.1], [124, 540, 960, 1.0]]), (ctx, t) => { dogruYol(ctx, t); const y = aralik(t, 120.8, 124.2); isikHale(ctx, 540, 930, 420, 0.5); isikli(ctx, g => { [[ZY, -262, 0, 1], [UM, -78, 1, 1], [AMC, 262, 2, 1], [KIZC, 96, 3, 1.26]].forEach(([K, dx, f, b]) => { const s = kar(1, 0.8, y); arkaDur(g, K, 540 + dx * s, kar(1476, 1380, y) - (f === 1 || f === 3 ? 0 : 14), 76 * s * b, t, f, { faz: t * 6.5 + f, har: 0.6 }); }); }, ALT_); kus5(ctx, t, 121, 560); }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // kapanış
  plan(123.5, 129.8, KM(540, 985, 1.0, 960, { zoom: 0.05, dy: -14 }), (ctx, t) => { tepeM(ctx, t, 1); const e = Math.sin(t * 1.3); isikHale(ctx, 540, 1240, 480, 0.45, '#fff0c0'); isikli(ctx, g => { golge(g, 540, 1690, 380, 0.26); [[ZY, 134, 1664, 84, 0.3, 1], [AMC, 590, 1660, 88, -0.2, 2], [UM, 362, 1690, 98, 0.1, 0], [KIZC, 818, 1692, 122, -0.3, 3]].forEach(([K, x, z, R, d, f]) => { const p = dur(x, z, R, t, f, K.cocuk || 1); yuz(p, Math.sin(t * 0.9 + f) > -0.2 ? 'mutlu' : 'acik', [d, -0.3], 0.65, 0, 0.95); p.don = d * 0.6; p.basEgim = d * 12 + e; if (f === 0) el(p, [-1.0, 2.8], [0.16, 1.7], 0, -12); else el(p, [-0.5, 1.95], [0.5, 1.95], 22, -22); nefes(p, t); insanCiz(g, K, p, t); }); }, ALT_); yaprakYuksel(ctx, t, 540, 1500, 12, 900, 460, 0.8); }, { gec: { tip: 'isik', s: 1.2, p: [540, 800], o: 0.4 }, on: (ctx, t) => { huzme(ctx, t, 0.4, 860, '#fff0c8'); yaprakYagmuru(ctx, t, 16); } }),
];


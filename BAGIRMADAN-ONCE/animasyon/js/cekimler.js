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
const BASLIK = { satir: [['Bağırmadan Önce', 104], ['Dua Et', 176, 1]], y: 150, son: 2.9 };
const KAP = { t0: 49.2, y: 290, satir: [['Evladı için dua eden', 88], ['yürekler burada', 118, 1]], ren: ['#ff9f7a', '#ee6048'], el: 'anneB' };

// Anlatıcı hiç görünmez. Peygamber Efendimiz (s.a.v.) hiçbir şekilde tasvir edilmez; yalnız şafakta yeşil kubbe ve yumuşak bir ışık görünür.
// Ağızlar anlatım sırasında kapalıdır; yalnız babanın kendi duası olan sözlerde oynar.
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
const AN = KARAKTER.anneB, BA = KARAKTER.babaB, OG = KARAKTER.ogulB, KZ = KARAKTER.kizB, MZ = KARAKTER.mazlumB, YL = KARAKTER.yolcuB, NN = KARAKTER.nineB;
// kolları öndekini saran kişi: gövde → ortadaki → kollar
const saran = (g, K, p, t, ic) => { kolsuz(g, K, p, t); ic(g); kollar(g, K, p, t); };

const CEKIMLER = [
  // 1. "Çocuğun söz dinlemiyorsa ona bağırmadan önce şu duayı oku."  (tam kızacakken durur, derin bir nefes alıp avuçlarını açar)
  plan(0, 3.24, (u, t) => kamYol(t, [[-0.3, 540, 960, 1.0], [1.0, 540, 960, 1.02], [2.4, 400, 905, 1.5], [3.8, 400, 895, 1.56]]), (ctx, t) => {
    salonM(ctx, t); const kz = gc(t, 0.7, 1.15) * (1 - gc(t, 1.75, 2.3)), d = gc(t, 2.05, 2.75), zip = Math.abs(Math.sin(t * 4.4)); isikli(ctx, g => {
      salonKanepe(g); golge(g, 830, 1196, 90 - 30 * zip, 0.3); const c = dur(830, 1194 - 120 * zip, 104, t, 1, OG.cocuk); yuz(c, zip > 0.5 ? 'mutlu' : 'genis', [-0.3, 0], 0.8, 0, 1, 0.3); c.basEgim = 5 * Math.sin(t * 4.4); el(c, [-1.5, 0.1 - 0.5 * zip], [1.5, 0.1 - 0.5 * zip], -24, 24); insanCiz(g, OG, c, t);
      futbolTopu(g, 700, 1470, 44, 0.4 + 0.1 * Math.sin(t)); ayicik(g, 930, 1500, 0.8, t); golge(g, 340, 1452, 160, 0.32); const p = dur(340, 1448, 96, t, 0.4); yuz(p, d > 0.55 ? 'kapali' : 'acik', [0.7 * (1 - d), 0], 0.5, 0.9 * (1 - d) * gc(t, 0.1, 0.7), kar(-0.5, 0.45, d)); p.basEgim = 4 * (1 - d) + 1.2 * Math.sin(t);
      const A0 = [-1.02, 2.72], B0 = [1.02, 2.72]; p.elA = ara(A0, [-0.5, 1.15], d); p.elB = ara(ara(B0, [1.18, 0.5], kz), [0.5, 1.15], d); p.elTipA = d > 0.4 ? 'acik' : 'yumruk'; p.elTipB = d > 0.4 ? 'acik' : kz > 0.35 ? 'isaret' : 'yumruk'; p.elAciA = derece(16 * d); p.elAciB = derece(kar(8 * kz, -16, d)); if (d > 0.5) { p.dirA = [-1.36, 1.92]; p.dirB = [1.36, 1.92]; } nefes(p, t, 1 + 2 * d); insanCiz(g, BA, p, t);
    }, GUN); isikHale(ctx, 340, 1000, 330, 0.5 * d, '#ffe6a8'); isikTane(ctx, t, 340, 1010, 12, 420, 170, d);
  }, { on: HAVA_G }),
  // 2. "Evlat en güzel emanettir."
  plan(3.24, 5.13, KM(540, 1040, 1.06, 960, { zoom: 0.05 }), (ctx, t) => {
    tepeM(ctx, t); const e = Math.sin(t * 1.3); isikHale(ctx, 540, 1290, 420, 0.5, '#fff0b8'); isikli(ctx, g => { golge(g, 540, 1610, 360, 0.26); const a = dur(306, 1600, 100, t, 0.3), b = dur(774, 1602, 98, t, 1.4), c = dur(540, 1622, 112, t, 0.8, OG.cocuk); for (const [p, q] of [[a, 1], [b, -1]]) { yuz(p, 'mutlu', [0.5 * q, 0.5], 0.6, 0, 0.85); p.basEgim = q * (7 + e); nefes(p, t); }
      a.elA = [-0.98, 2.9]; a.elB = hedef(a, 1, 432, 1286 + 6 * e); b.elB = [0.98, 2.9]; b.elA = hedef(b, 1, 648, 1286 - 6 * e); yuz(c, 'acik', [0, -0.5], 0.7, 0, 1); c.basEgim = 2 * e; nefes(c, t); c.elA = hedef(c, OG.cocuk, 440, 1282 + 6 * e); c.elB = hedef(c, OG.cocuk, 640, 1282 - 6 * e); insanCiz(g, BA, a, t); insanCiz(g, AN, b, t); insanCiz(g, OG, c, t); }, GUN);
    kalpUcus(ctx, t, 540, 1080, 7, gc(t, 3.6, 4.3), 260, 460); isikTane(ctx, t, 540, 1330, 14, 620, 330, 0.9);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 3. "Ama bazen en büyük imtihandır."  (küsmüş çocuk, düşünceli baba)
  plan(5.13, 6.9, KM(560, 1010, 1.04, 960, { zoom: 0.05 }), (ctx, t) => {
    salonM(ctx, t); isikli(ctx, g => { salonKanepe(g); golge(g, 800, 1404, 160, 0.3); const p = otur(800, 1402, 98, t, 0.5); yuz(p, 'yari', [-0.7, 0.3], 0.3, -0.55, -0.45); p.basEgim = -9 + 1.4 * Math.sin(t * 1.1); el(p, [-0.62, 0.02], [0.55, 2.3], 24, -30); nefes(p, t, 1.5); insanCiz(g, BA, p, t); futbolTopu(g, 560, 1520, 42, 0.8); ayicik(g, 690, 1560, 0.7, t);
      golge(g, 290, 1524, 110, 0.32); const c = dur(290, 1520, 122, t, 0.9, OG.cocuk); yuz(c, 'acik', [-0.8, 0.1], 0.2, 0.75, -0.7); c.don = -0.3; c.basEgim = -6 + 1.5 * Math.sin(t * 1.7); c.elA = [0.5, 1.55]; c.elB = [-0.5, 1.7]; c.elTipA = c.elTipB = 'yumruk'; nefes(c, t, 1.6); insanCiz(g, OG, c, t); }, GUN); kararti(ctx, 0.1, '40,40,90');
  }, { ton: ['#8f9ad0', 0.16], gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 4. "Efendimiz (a.s.m.) buyurdu:"  (yalnız şafakta yeşil kubbe)
  plan(6.9, 8.25, KM(560, 985, 1.05, 960, { zoom: 0.05 }), (ctx, t) => { safak(ctx, t); isikHale(ctx, 680, 640, 560, 0.4 * gc(t, 6.8, 7.8), '#fff2c0'); isikTane(ctx, t, 640, 1200, 18, 760, 360, 0.9); kusSuru(ctx, t, 6.9, 480); }, { ton: 0.06, gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 5. "Üç dua vardır ki kabul olunduğunda şüphe yoktur:"  (üç ayrı kişiden göğe yükselen üç ışık)
  plan(8.25, 11.76, (u, t) => kamYol(t, [[7.9, 540, 1110, 1.12], [9.6, 540, 1080, 1.1], [12.0, 540, 900, 1.0]]), (ctx, t) => {
    geceTepeM(ctx, t); const L = [[MZ, 230, 0.2], [YL, 540, 0.75], [BA, 850, 1.3]], ac = gc(t, 10.0, 11.4); gokIsin(ctx, t, 0.7 * ac); isikli(ctx, g => { for (const [K, x] of L) arkaDur(g, K, x, 1470, 70, t, x, { elA: [-1.62, -0.3], elB: [1.62, -0.3], elAcik: 10, basEgim: 0 }); }, GEC);
    for (const [, x, g0] of L) { const v = yumusak(aralik(t, 8.5 + g0, 11.0 + g0 * 0.5)), y = kar(1120, 430, v); nurYer(ctx, x, 1474, 190, 0.6 * v); isikHale(ctx, x, 1110, 170, 0.7 * gc(t, 8.4 + g0, 9.0 + g0), '#ffe2a0'); if (v > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const q = ctx.createLinearGradient(0, y, 0, 1120); q.addColorStop(0, 'rgba(255,236,180,0.85)'); q.addColorStop(1, 'rgba(255,214,130,0)'); ctx.strokeStyle = q; ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, 1120); ctx.lineTo(x, y); ctx.stroke(); hale(ctx, x, y, 110, '#fff0b8', 0.95); hale(ctx, x, y, 34, '#ffffff', 1); ctx.restore(); parilti(ctx, x, y, 40, 0.9, '#fff6d0'); } }
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 6. "Mazlumun duası,"
  plan(11.76, 12.92, KM(470, 1120, 1.2, 960, { zoom: 0.05 }), (ctx, t) => {
    mahalleM(ctx, t); ortuRenk(ctx, '#5c6a9c', 0.75); isikHale(ctx, 420, 1190, 380, 0.4, '#ffd99a'); isikli(ctx, g => { golge(g, 420, 1470, 190, 0.4); const p = bagdas(420, 1466, 102, t, 0.5); yuz(p, 'yari', [0, -0.8], 0.8, -0.6, -0.15); p.basEgim = 1.5 * Math.sin(t); avucAc(p, 0.03 * Math.sin(t * 2)); nefes(p, t, 1.4); insanCiz(g, MZ, p, t); gozYasi(g, MZ, p, 1, aralik(t, 11.9, 13.0), 1); }, GEC); isikTane(ctx, t, 420, 1130, 10, 500, 90, 0.9);
  }, { ton: ['#7c88c8', 0.14], gec: { tip: 'sis', s: 0.5 }, on: HAVA_N }),
  // 7. "yolcunun duası"
  plan(12.92, 13.9, KM(520, 1050, 1.1, 960, { zoom: 0.05 }), (ctx, t) => {
    tepeM(ctx, t, 1); isikli(ctx, g => { golge(g, 560, 1590, 200, 0.34); bavul(g, 800, 1590, 1.1); const p = dur(520, 1586, 100, t, 0.5); yuz(p, 'kapali', [0, 0], 0.55, 0, 0.45); p.basEgim = 1.5 * Math.sin(t); avucAc(p, 0.03 * Math.sin(t * 2)); nefes(p, t, 1.4); insanCiz(g, YL, p, t); }, AKS); isikTane(ctx, t, 520, 1120, 10, 560, 90, 0.9);
  }, { ton: 0, gec: { tip: 'sis', s: 0.5 }, on: TOZ }),
  // 8. "ve babanın evladı hakkındaki duası."  (uyuyan çocuğunun başında dua eden baba)
  plan(13.9, 16.85, (u, t) => kamYol(t, [[13.4, 510, 1080, 1.03], [17.3, 480, 1100, 1.1]]), (ctx, t) => {
    cocukBul(ctx, t, 5, 440, 940, 1.1); isikHale(ctx, 640, 960, 460, 0.4, '#ffcf8a'); const k = gc(t, 14.3, 15.4); isikli(ctx, g => { const p = dur(690, 1540, 112, t, 0.4); yuz(p, 'kapali', [-0.5, 0.5], 0.5, 0, 0.5); p.basEgim = -8 + 1.4 * Math.sin(t); avucAc(p, 0.03 * Math.sin(t * 1.6)); nefes(p, t, 1.3); insanCiz(g, BA, p, t); yatakS(g, 540, 1500, 860); uyuyanCocuk(g, OG, 540, 1500, 860, 132, t, '#7fa8d8', '#dfeaf8'); }, GEC);
    isikAkis(ctx, t, [690, 1000], [320, 1180], 130, 14, k); isikHale(ctx, 310, 1220, 250, 0.6 * k, '#ffe6a8');
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 9. "Anne babanın duası, evladın önüne serilen bir seccade gibidir."  (dua, çocuğun önünde yol olup serilir)
  plan(16.85, 21.1, (u, t) => kamYol(t, [[16.4, 540, 1000, 1.0], [21.6, 540, 1010, 1.07]]), (ctx, t) => {
    dogruYol(ctx, t); const u = yumusak(aralik(t, 17.2, 20.4)) * 0.996 + 0.004 * aralik(t, 20.4, 20.6), v = yumusak(aralik(t, 18.4, 21.6)); isikHale(ctx, 540, 1000, 420, 0.4 + 0.3 * u, '#fff2c0'); isikHale(ctx, 540, 1010, 190, 0.5 + 0.5 * u, '#fffbe4'); seccadeYol(ctx, t, u); isikli(ctx, g => { arkaDur(g, OG, 540, kar(1530, 1330, v), kar(108, 76, v), t, 0.4, { faz: t * 6, har: 0.8, elA: undefined, elB: undefined }); arkaDur(g, BA, 178, 1716, 100, t, 0.2, { elA: [-1.62, -0.3], elB: [1.62, -0.3], elAcik: 10 }); arkaDur(g, AN, 902, 1716, 98, t, 1.2, { elA: [-1.62, -0.3], elB: [1.62, -0.3], elAcik: 10 }); }, GUN);
    isikAkis(ctx, t, [250, 1230], [520, 1090], 60, 9, gc(t, 17.2, 18.2), 1); isikAkis(ctx, t + 0.4, [830, 1230], [560, 1090], 60, 9, gc(t, 17.2, 18.2), 1);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 10. "Bu yüzden öfkeyle beddua etmeyin."  (öfke dumanı yükselirken eliyle ağzını kapatır; duman dağılır)
  plan(21.1, 23.06, KM(540, 1000, 1.03, 960, { zoom: 0.05 }), (ctx, t) => {
    salonBul(ctx, t, 6, 560, 960, 1.1, 0); kararti(ctx, 0.14 * (1 - gc(t, 22.2, 22.8)), '50,20,50'); const d = gc(t, 22.05, 22.55); isikli(ctx, g => { const p = bust(330, 760, 128, t, 0.4); yuz(p, 'acik', [0.7, 0.3], kar(0.4, 0.8, d), kar(1, -0.5, d), kar(-0.9, -0.2, d)); p.basEgim = 6 - 3 * d; p.elA = [-0.98, 2.6]; p.elB = ara([1.5, 0.35], [0.2, -0.62], d); p.elTipB = d > 0.35 ? 'acik' : 'isaret'; p.elAciB = derece(kar(62, -38, d)); if (d > 0.35) p.dirB = [1.25, 0.9]; nefes(p, t, 1.4); insanCiz(g, BA, p, t); const c = dur(790, 1640, 150, t, 0.9, OG.cocuk); yuz(c, 'yari', [-0.5, 0.7], 0.7, -0.7, -0.75); c.basEgim = 7; el(c, [-0.3, 2.0], [0.3, 2.05], 30, -30); nefes(c, t); insanCiz(g, OG, c, t); }, GUN);
    const a = gc(t, 21.2, 21.7) * (1 - gc(t, 22.15, 22.85)); dumanS(ctx, [470, 800], [780, 900], t, a, 58); dumanS(ctx, [450, 760], [860, 800], t + 2, 0.8 * a, 46);
  }, { ton: ['#d08a90', 0.1], gec: { tip: 'sis', s: 0.6 } }),
  // 11. "Ağzınızdan çıkan her söz bir duadır."  (güzel söz, yaprak yaprak çocuğun başına konar)
  plan(23.06, 25.56, KM(540, 1010, 1.05, 960, { zoom: 0.05 }), (ctx, t) => {
    salonBul(ctx, t, 6, 600, 960, 1.1, 0); const k = gc(t, 23.3, 24.0), q = gc(t, 24.1, 25.0); isikHale(ctx, 760, 1080, 380, 0.5 * q, '#fff0b8'); isikli(ctx, g => { const p = bust(320, 770, 126, t, 0.4); yuz(p, 'mutlu', [0.6, 0.3], 0.6, 0, 0.8); p.basEgim = 8 + Math.sin(t * 1.2); p.don = 0.25; el(p, [-0.28, 1.55], [0.42, 1.35], 24, -24); nefes(p, t); insanCiz(g, AN, p, t); const c = dur(780, 1640, 150, t, 0.9, OG.cocuk); yuz(c, q > 0.6 ? 'mutlu' : 'acik', [-0.4, -0.7], 0.8, 0, kar(0.3, 1, q)); c.basEgim = -5 + 2 * Math.sin(t * 1.4); el(c, [-0.4, 1.35], [0.4, 1.35], 14, -14); nefes(c, t); insanCiz(g, OG, c, t); gorun(g, q, g => papatyaTaci(g, OG, c)); }, GUN);
    isikAkis(ctx, t, [392, 700], [770, 900], 120, 18, k, 1); kalpUcus(ctx, t, 780, 860, 5, q, 130, 260);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 12. "Çocuğunuza sevgiyle yaklaşın."
  plan(25.56, 27.08, KM(520, 1090, 1.1, 960, { zoom: 0.06 }), (ctx, t) => {
    salonM(ctx, t); const s = 3 * Math.sin(t * 1.5); isikHale(ctx, 520, 1120, 420, 0.45, '#ffe2b0'); isikli(ctx, g => { salonKanepe(g); golge(g, 520, 1520, 220, 0.32); const p = cokmus(500, 1490, 120, t, 0.3); yuz(p, 'mutlu', [0, 0], 0.6, 0, 0.9); p.basEgim = 11 + s * 0.3; p.egim = 1.2 * Math.sin(t * 1.5); p.elA = [0.12, 2.5]; p.elB = [0.86, 2.86]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(74); p.elAciB = derece(-74); nefes(p, t); saran(g, AN, p, t, g => { const c = dur(556, 1522, 98, t, 0.9, OG.cocuk); yuz(c, 'mutlu', [0, 0], 0.6, 0, 1); c.basEgim = -9 + s * 0.3; el(c, [-0.5, 1.2], [0.5, 1.2], 20, -20); insanCiz(g, OG, c, t); }); }, GUN); kalpUcus(ctx, t, 540, 860, 8, 1, 220, 380);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 13. "Onu dinleyin. Örnek olun."  (çocuk anlatır, baba dinler; baba elini kalbine koyar, çocuk da aynısını yapar)
  plan(27.08, 28.46, KM(540, 1160, 1.12, 960, { zoom: 0.05 }), (ctx, t) => {
    salonM(ctx, t); const k = gc(t, 27.75, 28.02), q = gc(t, 27.95, 28.25), w = Math.sin(t * 7) * (1 - q); isikli(ctx, g => { salonKanepe(g); for (const [x, r] of [[320, 180], [770, 130]]) golge(g, x, 1534, r, 0.32); const p = bagdas(320, 1530, 108, t, 0.4); yuz(p, k > 0.5 ? 'mutlu' : 'acik', [0.7, 0.2], 0.7, 0, 0.75); p.don = 0.25; p.basEgim = kar(12, 5, k); p.elA = [-0.62, 2.25]; p.elB = ara([0.95, -0.62], [0.12, 1.15], k); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(40); p.elAciB = derece(kar(10, -62, k)); nefes(p, t); insanCiz(g, BA, p, t); const c = bagdas(770, 1532, 132, t, 0.9, OG.cocuk); yuz(c, q > 0.5 ? 'mutlu' : 'genis', [-0.7, -0.4], 0.8, 0, 1); c.don = -0.2; c.basEgim = -5 + 3 * w; c.elA = ara([-1.25, 0.75 + 0.25 * w], [-0.12, 1.2], q); c.elB = ara([1.25, 0.75 - 0.25 * w], [0.65, 2.2], q); c.elTipA = c.elTipB = 'acik'; c.elAciA = derece(kar(-14, 62, q)); c.elAciB = derece(kar(14, -40, q)); nefes(c, t); insanCiz(g, OG, c, t); }, GUN); isikHale(ctx, 330, 1230, 130, 0.6 * k, '#ffe0a0'); isikHale(ctx, 760, 1300, 110, 0.6 * q, '#ffe0a0');
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 14. "Kur'an'daki şu duayı okuyun:"  (rahlede yazısız, ışıklı bir Kur'an)
  plan(28.46, 29.73, KM(540, 1090, 1.12, 960, { zoom: 0.07 }), (ctx, t) => { salonBul(ctx, t, 7, 520, 900, 1.1, 1); isikHale(ctx, 540, 1080, 620, 0.55, '#ffd692'); mushafRahle(ctx, 540, 1470, 1.12, t); isikTane(ctx, t, 540, 1090, 18, 640, 300, 1); }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 15. "Ve aslih lî fî zürriyyetî"  (anne ve baba yan yana dua eder)
  plan(29.73, 31.9, KM(540, 1120, 1.08, 960, { zoom: 0.05 }), (ctx, t) => {
    salonM(ctx, t, 1); isikli(ctx, g => { salonKanepe(g, 1); }, GEC); for (const [x, f] of [[320, 0], [760, 1]]) { seccade(ctx, x, 1390, 1572, 160, 204); } isikHale(ctx, 540, 1180, 560, 0.35, '#ffd08a'); isikli(ctx, g => { insanCiz(g, BA, duada(g, BA, 320, 1520, 108, t, 0.4, 'kapali', [0, 0], 0.5, 2), t); insanCiz(g, AN, duada(g, AN, 760, 1520, 106, t, 1.4, 'kapali', [0, 0], 0.5, -2), t); }, GEC); isikTane(ctx, t, 320, 1160, 9, 620, 90, 0.95); isikTane(ctx, t + 1, 760, 1160, 9, 620, 90, 0.95);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 16. "yani 'Benim için zürriyetimi salih kıl' duasıdır."  (küçük fidan, çiçek açan bir aile ağacına dönüşür)
  plan(31.9, 35.46, (u, t) => kamYol(t, [[31.4, 540, 1160, 1.16], [35.9, 540, 1020, 1.0]]), (ctx, t) => {
    tepeM(ctx, t); const k = kar(0.1, 1, yumusak(aralik(t, 32.1, 34.6))), e = Math.sin(t * 1.2), q = gc(t, 33.8, 34.9); isikHale(ctx, 540, 1000, 560, 0.5 * k, '#fff2c0'); golge(ctx, 540, 1470, 60 + 190 * k, 0.3); const im = onbellek('aileAgac', 1500, 1700, g => agac(g, 750, 1660, 1.86, BAHAR, 5)); ctx.save(); ctx.translate(540, 1474); ctx.rotate(derece(0.5 * e)); ctx.scale(k, k); ctx.drawImage(im, -750, -1660); ctx.restore();
    isikli(ctx, g => { golge(g, 540, 1600, 380, 0.22); const L = [[BA, 176, 1590, 96, 1, 0.3], [AN, 906, 1590, 94, -1, 1.2], [OG, 348, 1616, 104, 1, 0.8], [KZ, 736, 1616, 104, -1, 1.9]]; for (const [K, x, z, R, y, f] of L) { const p = dur(x, z, R, t, f, K.cocuk || 1); yuz(p, K.cocuk ? 'acik' : q > 0.5 ? 'mutlu' : 'acik', [0.5 * y, -0.7], 0.8, 0, 0.95); p.don = 0.16 * y; p.basEgim = y * (4 + e); if (K.cocuk) el(p, [-1.2, kar(1.6, 0.4, q)], [1.2, kar(1.6, 0.4, q)], -20, 20); else avucAc(p); nefes(p, t); insanCiz(g, K, p, t); } }, GUN); isikTane(ctx, t, 540, 1300, 16, 760, 380, k); if (q > 0.02) { ctx.save(); ctx.globalAlpha = q; yaprakYagmuru(ctx, t, 14); ctx.restore(); }
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 17. "Yatsıdan sonra bir tesbih boyunca da 'Yâ Hâdî' diye anın"
  plan(35.46, 39.22, KM(540, 1010, 1.04, 960, { zoom: 0.06, dy: 20 }), (ctx, t) => {
    geceCam(ctx, t); isikHale(ctx, 760, 480, 380, 0.25, '#dfe6ff'); isikHale(ctx, 500, 1080, 420, 0.4, '#ffd08a'); isikli(ctx, g => { const p = bust(500, 800, 142, t, 0.4); yuz(p, 'kapali', [0, 0.4], 0.5, 0, 0.55); p.basEgim = 5 + 1.6 * Math.sin(t * 0.8); p.elA = [-0.62, 2.5]; p.elB = [0.4, 1.04 + 0.025 * Math.sin(t * 5)]; p.elTipA = 'acik'; p.elTipB = 'yumruk'; p.elAciA = derece(38); p.dirB = [1.42, 1.9]; nefes(p, t, 1.4); const h = [p.elA, p.elB], [X, Y] = elYeri(p, p.elB); insanCiz(g, AN, p, t); tesbihT(g, X - 6, Y + 16, 1.06, t * 1.5, t); elCiz(g, AN, 142, [X, Y], 1, 'yumruk', t, derece(-10)); }, GEC); isikTane(ctx, t, 520, 1240, 20, 900, 330, gc(t, 37.2, 38.0));
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 18. "ve şöyle dua edin: 'Allah'ım, evlatlarımı hidayet üzere eyle.'"  (baba kendi sözünü söyler)
  plan(39.22, 42.8, (u, t) => kamYol(t, [[38.8, 540, 1020, 1.02], [43.2, 530, 1030, 1.08]]), (ctx, t) => {
    cocukBul(ctx, t, 6, 640, 980, 1.12); isikHale(ctx, 540, 960, 520, 0.35, '#ffcf8a'); isikli(ctx, g => { yatakS(g, 930, 1560, 740); uyuyanCocuk(g, KZ, 930, 1560, 740, 122, t, '#f0a0b0', '#fde6e8'); const p = bust(300, 750, 138, t, 0.4); yuz(p, t > 40.1 ? 'kapali' : 'yari', [0, -0.6], 0.6, 0, 0.45); p.agiz = soz(t, [[40.28, 42.74]], { acik: 0, gulum: 0.45 }); p.basEgim = 1.8 * Math.sin(t * 0.9); avucAc(p, 0.03 * Math.sin(t * 1.6)); nefes(p, t, 1.4); insanCiz(g, BA, p, t); }, GEC); isikTane(ctx, t, 320, 960, 16, 700, 200, gc(t, 40.2, 41.2)); { const k = gc(t, 40.6, 41.6); isikAkis(ctx, t, [360, 1010], [760, 1250], 120, 12, k); isikHale(ctx, 760, 1300, 210, 0.5 * k, '#ffe6a8'); }
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 19. "Rabbim evlatlarımızı hayırlı,"  (yaşlı komşunun poşetini taşıyan çocuklar)
  plan(42.8, 45.1, KM(540, 1100, 1.0, 960, { zoom: 0.04, dx: 20 }), (ctx, t) => {
    mahalleM(ctx, t); const x = kar(380, 520, aralik(t, 42.4, 45.6)), f = t * 5.2; isikli(ctx, g => { for (const [q, r] of [[0, 130], [310, 90], [-246, 90]]) golge(g, x + q, 1504, r, 0.3); yanKisi(g, KZ, { x: x - 240, zemin: 1500, R: 122, yon: 1, faz: f * 1.3, har: 0.62, elOn: [1.5, 0.2], mutlu: true, bak: [0.4, -0.5] }, t); yanKisi(g, NN, { x, zemin: 1500, R: 100, yon: 1, faz: f, har: 0.5, egim: 6, elArka: [-1.1, 2.3], mutlu: true, bak: [0.3, 0.2] }, t); const o = { x: x + 310, zemin: 1500, R: 124, yon: 1, faz: f * 1.3, har: 0.62, elOn: [0.5, 2.35], basEgim: -8, mutlu: true, bak: [-0.4, 0] }; yanKisi(g, OG, o, t); posetCiz(g, x + 348, 1452 + 3 * Math.sin(f * 2.6), 0.86, 1, derece(3 * Math.sin(f))); }, GUN);
    kalpUcus(ctx, t, x + 40, 760, 5, 0.9, 220, 300);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 20. "ahlaklı, İslam'a hâdim ve hâdime eylesin. Âmin."  (el ele, camiye doğru)
  plan(45.1, 48.72, (u, t) => kamYol(t, [[44.6, 540, 1080, 1.1], [49.2, 540, 1000, 1.02]]), (ctx, t) => {
    dogruYol(ctx, t); const v = aralik(t, 44.6, 49.4), R = kar(96, 80, v), z = kar(1590, 1470, v), F = R / 88, X = q => 540 + (q - 536) * F, f = t * 5.4; isikHale(ctx, 540, 960, 520, 0.6, '#fff0b8'); camiS(ctx, 540, 1012, 0.62, '#f2caa2'); kusSuru(ctx, t, 45, 520, 4); isikli(ctx, g => { golge(g, 540, z + 6, 330 * F, 0.26); arkaKisi(g, BA, { x: X(282), zemin: z, R, faz: f, har: 0.7, elA: undefined, elB: [1.2, 2.7] }, t); arkaKisi(g, AN, { x: X(802), zemin: z, R, faz: f + 1, har: 0.7, elA: [-1.2, 2.7] }, t); arkaKisi(g, OG, { x: X(460), zemin: z, R, faz: f * 1.2, har: 0.7, elA: [-1.45, 0.9], elB: [1.7, 1.9] }, t); arkaKisi(g, KZ, { x: X(632), zemin: z, R, faz: f * 1.2 + 1, har: 0.7, elA: [-1.7, 1.55], elB: [1.45, 0.1] }, t); }, GUN); isikTane(ctx, t, 540, 1300, 20, 860, 420, gc(t, 46.8, 47.8));
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // kapanış: gün batımında bir arada, birbirine sarılmış aile
  plan(48.72, 55.15, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -14 }), (ctx, t) => {
    tepeM(ctx, t, 1); const e = Math.sin(t * 1.3); isikHale(ctx, 540, 1240, 480, 0.45, '#ffe2a8'); isikli(ctx, g => { golge(g, 540, 1694, 380, 0.26); const a = dur(244, 1684, 98, t, 0.3), b = dur(764, 1684, 96, t, 1.4), c = dur(416, 1704, 112, t, 0.8, OG.cocuk), d = dur(594, 1704, 112, t, 1.8, KZ.cocuk);
      for (const [p, q] of [[a, 1], [b, -1]]) { yuz(p, Math.sin(t * 0.8 + q) > -0.4 ? 'mutlu' : 'acik', [0.4 * q, 0.2], 0.6, 0, 0.95); p.basEgim = q * (5 + e); nefes(p, t); } a.elA = [-0.98, 2.9]; a.elB = hedef(a, 1, 400, 1400); b.elB = [0.98, 2.9]; b.elA = hedef(b, 1, 606, 1420);
      yuz(c, 'acik', [0.1, -0.2], 0.8, 0, 1); c.basEgim = 3 * e; c.elA = [-0.6, 2.4]; c.elA = [-1.62 + 0.2 * Math.sin(t * 5), -0.45]; c.elTipA = 'acik'; c.elAciA = derece(14 * Math.sin(t * 5)); c.elB = [0.6, 2.4]; yuz(d, 'mutlu', [-0.2, 0], 0.8, 0, 1); d.basEgim = -5 - 2 * e; el(d, [-0.35, 1.5], [0.35, 1.5], 14, -14); for (const p of [c, d]) nefes(p, t); insanCiz(g, BA, a, t); insanCiz(g, AN, b, t); insanCiz(g, KZ, d, t); insanCiz(g, OG, c, t); }, AKS); kalpUcus(ctx, t, 540, 1100, 7, 0.8, 330, 330);
  }, { ton: 0, gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { havadaToz(ctx, t, 26, 0.7, '#ffe6b0'); yaprakYagmuru(ctx, t, 12); } }),
];


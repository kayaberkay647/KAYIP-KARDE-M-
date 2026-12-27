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
const elde = (x, y, s, o = {}) => (g, B) => torbaCiz(g, x * B, y * B, s * B / 100, o);
const BASLIK = { satir: [['Rızkımsa', 128], ['Beni Bulur', 156, 1]], y: 150, son: 2.3 };
const KAP = { t0: 54.7, y: 290, satir: [['Rızkı verene', 92], ['güvenenler burada', 106, 1]], ren: ['#ff8a92', '#e04a66'], el: 'isciR' };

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
const Kis = KARAKTER.isciR, Kpa = KARAKTER.patronR, Kpg = KARAKTER.patronN, Kdo = KARAKTER.dostR, Kco = KARAKTER.cocukR, Kes = KARAKTER.esR, Kki = KARAKTER.kizR, Ku1 = KARAKTER.umutR, Ku2 = KARAKTER.umutS;
const S_I = [[7.14, 7.56], [8.0, 10.46], [10.54, 14.0], [27.44, 27.72], [27.74, 29.52], [35.3, 35.46], [35.68, 39.88], [39.94, 42.1]], S_P = [[15.5, 18.22], [23.62, 25.12]], S_D = [[31.0, 31.46], [31.68, 34.36]], S_U = [[43.82, 46.2]];
const mahB = (ctx, t, z = 1.1, px = 6, hx = 560) => mahalleBul(ctx, t, px, hx, 1000, z);
// elde tutulan zarf: p'nin h elinde
const eldeZarf = (g, K, p, h, s, a, yon, t, k = 0) => { const [X, Y] = elYeri(p, h); zarfR(g, X, Y - 34 * s, s, a, k, t); elCiz(g, K, p.R * (p.c || 1), [X, Y], yon, 'yumruk', t, 0); return [X, Y - 40 * s]; };
// yandan görünüş: tepesi açık baş
const KpaY = Object.assign({}, Kpa, { sac: Object.assign({}, Kpa.sac, { tip: 'kel', yanSac: 1 }) });

const CEKIMLER = [
  // 1. "Bir gün bir arkadaşın biri, bir ay bir iş yerinde çalışmış."  (atölyede rende yapan işçi)
  plan(0, 2.34, (u, t) => kamYol(t, [[-0.3, 540, 990, 1.02], [2.8, 560, 1000, 1.1]]), (ctx, t) => {
    atolyeM(ctx, t); const q = Math.sin(t * 5.4), X = 540 + 96 * q; isikli(ctx, g => { takvimR(g, 890, 470, 1, 20 + 9 * aralik(t, 0.2, 2.3), 0); sandalyeR(g, 930, 1420, 1.0); golge(g, 540, 1600, 200, 0.3); const p = dur(540 + 26 * q, 1650, 118, t, 0.4); yuz(p, 'mutlu', [0, 0.6], 0.5, 0, 0.9); p.basEgim = 3 * q; p.egim = 2.4 * q; p.elA = hedef(p, 1, X - 50, 1196); p.elB = hedef(p, 1, X + 74, 1180); p.elTipA = p.elTipB = 'yumruk'; nefes(p, t); kolsuz(g, Kis, p, t); tezgahR(g, 1262); kut(g, 190, 1236, 700, 28, 5, '#f0cf9c', 5, KONTUR); rendeR(g, X, 1238, 1.0); kollar(g, Kis, p, t); }, GUN); talasR(ctx, t, X, 1200, 9);
  }, { on: HAVA_G }),
  // 2. "Tam bir gün kala, patron da şirret birisi,"  (takvimde tek kutu kalır; çatık kaşlı patron girer)
  plan(2.34, 4.8, (u, t) => kamYol(t, [[1.9, 890, 520, 1.95], [3.1, 890, 520, 2.02], [3.9, 560, 960, 1.04], [5.3, 540, 960, 1.1]]), (ctx, t) => {
    atolyeM(ctx, t); const w = yumusak(aralik(t, 3.1, 4.0)), e = Math.abs(Math.sin(t * 7)) * (1 - gc(t, 3.8, 4.1)); isikli(ctx, g => { takvimR(g, 890, 470, 1, 29, gc(t, 2.5, 3.0)); sandalyeR(g, 90, 1440, 0.9); golge(g, 300, 1560, 160, 0.32); golge(g, 790, 1570, 180, 0.32); const p = dur(290, 1556, 104, t, 0.4); yuz(p, 'acik', [0.7, -0.1], 0.6, -0.2, 0.5); p.basEgim = 5; p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; nefes(p, t); insanCiz(g, Kis, p, t); const q = dur(kar(1240, 780, w), 1564 - 10 * e, 108, t, 1.2); yuz(q, 'yari', [-0.8, 0.1], 0.7, 1, -0.7); q.basEgim = -5; q.elA = [-1.12, 1.62]; q.elB = [1.12, 1.62]; q.elTipA = q.elTipB = 'yumruk'; nefes(q, t); insanCiz(g, Kpa, q, t); }, GUN);
  }, { gec: { tip: 'sis', s: 0.55 }, on: HAVA_G }),
  // 3. "çıkarmış, maaşını da vermiyor."  (kapıyı gösterir, zarfı cebine çeker)
  plan(4.8, 6.6, (u, t) => kamYol(t, [[4.4, 540, 980, 1.04], [7.0, 560, 970, 1.12]]), (ctx, t) => {
    atolyeBul(ctx, t, 6, 560, 960, 1.08); const k = gc(t, 4.8, 5.1), c = gc(t, 5.8, 6.3); isikli(ctx, g => { const a = bust(268, 850, 122, t, 0.4), b = bust(772, 800, 132, t, 1.2); yuz(a, 'genis', [0.7, 0], 0.9, -0.6, -0.5); a.basEgim = -4; a.elA = [-0.95, 2.6]; a.elB = [0.6, 1.5]; a.elTipB = 'acik'; a.elAciB = derece(-20); nefes(a, t); insanCiz(g, Kis, a, t); yuz(b, 'yari', [-0.7, 0.1], 0.7, 1, -0.7); b.basEgim = -5 + 2 * Math.sin(t * 6) * (1 - c); b.elA = ara(ara([-0.95, 2.6], [-1.75, 0.1], k), [-1.1, 1.6], c); b.elTipA = c > 0.5 ? 'yumruk' : 'isaret'; b.elAciA = derece(-84 * (1 - c)); b.elB = ara([1.5, 1.0], [0.5, 1.35], c); nefes(b, t); kolsuz(g, Kpa, b, t); b.elA && kollar(g, Kpa, b, t); eldeZarf(g, Kpa, b, b.elB, 0.92, 0.12, 1, t); }, GUN);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 4. "Demiş ki: 'O para benim rızkımsa sen hiçbir şey yapamazsın, elbet beni bulur.'"  (sakin işçi; zarf ışıldar)
  plan(6.6, 10.5, (u, t) => kamYol(t, [[6.2, 540, 970, 1.04], [8.6, 480, 950, 1.14], [10.9, 500, 950, 1.18]]), (ctx, t) => {
    atolyeBul(ctx, t, 7, 480, 960, 1.14); const k = gc(t, 7.9, 8.5), w = gc(t, 9.8, 10.2); let Z = [0, 0], P; isikli(ctx, g => { const a = bust(340, 790, 136, t, 0.4), b = bust(850, 850, 122, t, 1.2); yuz(b, w > 0.5 ? 'genis' : 'yari', [-0.7, 0.4 * k], 0.7, kar(0.9, -0.2, k), -0.5); b.basEgim = -4; b.elB = [0.95, 2.6]; b.elA = [-0.85, 1.2]; nefes(b, t); insanCiz(g, Kpa, b, t); Z = eldeZarf(g, Kpa, b, b.elA, 0.96, -0.1 + 0.05 * Math.sin(t * 9) * w, -1, t); yuz(a, 'acik', [0.6, 0], 0.6, 0.1, 0.4); kon(a, t, S_I, 0.45); a.basEgim = 3 + 1.8 * Math.sin(t * 1.3); a.don = 0.2; a.elA = [-0.95, 2.6]; kalpEl(a, k); a.elB = [0.95, 2.6]; nefes(a, t); insanCiz(g, Kis, a, t); P = [a.x + 10, 960]; }, GUN); isikHale(ctx, Z[0], Z[1], 210, 0.55 * k, '#ffe6a0'); isikAkis(ctx, t, Z, P, 120, 9, w);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 5. "O para da benim rızkım değilse, çatır çatır ye, sana helal olsun, bir şey demiyorum."
  plan(10.5, 14.06, (u, t) => kamYol(t, [[10.1, 540, 1000, 1.0], [12.6, 540, 990, 1.05], [14.4, 480, 980, 1.12]]), (ctx, t) => {
    atolyeM(ctx, t); const k = gc(t, 10.8, 11.3) * (1 - gc(t, 12.7, 13.1)), h = gc(t, 12.9, 13.3); isikli(ctx, g => { takvimR(g, 890, 470, 1, 29, 1); sandalyeR(g, 100, 1440, 0.9); golge(g, 340, 1560, 170, 0.32); golge(g, 800, 1570, 180, 0.32); const b = dur(800, 1564, 108, t, 1.2); yuz(b, h > 0.4 ? 'acik' : 'yari', [-0.8, 0], 0.7, kar(0.8, -0.4, h), kar(-0.2, -0.6, h)); b.basEgim = -4 + 3 * h; b.elA = [-0.7, 1.3]; b.elB = ara([1.1, 1.65], [0.95, 2.6], h); nefes(b, t); insanCiz(g, Kpa, b, t); eldeZarf(g, Kpa, b, b.elA, 0.84, -0.1, -1, t); const a = dur(340, 1556, 104, t, 0.4); yuz(a, h > 0.5 ? 'mutlu' : 'acik', [0.7, 0], 0.6, 0.15, 0.6); kon(a, t, S_I, 0.6); a.basEgim = 4 + 2 * Math.sin(t * 1.5); acEl(a, k * 0.86, 0.1); if (h > 0.01) kalpEl(a, h); nefes(a, t); insanCiz(g, Kis, a, t); }, GUN); isikHale(ctx, 340, 1090, 260, 0.45 * h);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 6. "Adam gece yatıyor, kafayı yiyor:"  (yatakta gözü açık patron)
  plan(14.06, 15.5, (u, t) => kamYol(t, [[13.7, 540, 1080, 1.02], [15.9, 440, 1170, 1.16]]), (ctx, t) => {
    odaY(ctx, t, 0); isikli(ctx, g => { yatakS(g, 560, 1560, 960, '#9a6a5a'); yataktaR(g, Kpg, 560, 1560, 960, 104, t, '#6f86c4', '#cfd8f0', p => { yuz(p, 'genis', [0.5 * Math.sin(t * 4), -0.4], 0.9, -0.5, -0.5); p.basEgim = 6 + 5 * Math.sin(t * 3.4); }); }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 7. "'O para benim rızkımsa beni bulur' ne demek böyle bir cümle ya?"  (aklında kanatlanan zarf)
  plan(15.5, 18.24, (u, t) => kamYol(t, [[15.1, 540, 1010, 1.02], [18.6, 540, 970, 1.1]]), (ctx, t) => {
    odaY(ctx, t, 0); const k = gc(t, 15.6, 16.1), h = gc(t, 16.9, 17.3), x = -150 + 300 * yumusak(aralik(t, 15.9, 17.8)); isikli(ctx, g => { yatakS(g, 560, 1580, 960, '#9a6a5a'); battaniye(g, 700, 1046, 1240, 1450, 5, '#6f86c4', '#cfd8f0'); golge(g, 480, 1640, 190, 0.36); const p = otur(480, 1636, 114, t, 0.4); yuz(p, 'genis', [0.3, -0.7], 0.9, -0.5, -0.3); kon(p, t, S_P, -0.5); p.basEgim = 3 + 2.4 * Math.sin(t * 2.2); p.elA = [-0.62, 2.35]; p.elB = [0.62, 2.35]; if (h > 0.01) bas2(p, h, t); nefes(p, t, 1.8); insanCiz(g, Kpg, p, t);
      dusBalon(g, 620, 470, 330, 200, 520, 720, k, g => { g.save(); g.scale(0.62, 0.62); g.translate(330, -70); const w = dur(0, 300, 52, t, 0.3); yuz(w, 'mutlu', [-0.6, -0.4], 0.6, 0, 0.9); w.elA = [-1.5, -0.6]; w.elB = [0.95, 2.6]; w.elTipA = 'acik'; insanCiz(g, Kis, w, t); g.restore(); zarfR(g, x - 60, -20 - 40 * Math.sin(Math.PI * aralik(t, 15.9, 17.8)) + 8 * Math.sin(t * 5), 0.78, 0.08 * Math.sin(t * 3), 1, t); }); }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.5 }, on: HAVA_N }),
  // 8. "Adam korkuyor yani: 'Bu para bunun rızkıysa, çocuğumun ciğerinden çıkar, gene bunu bulur.'"  (uyuyan çocuğunun başında)
  plan(18.24, 21.92, (u, t) => kamYol(t, [[17.8, 520, 1090, 1.0], [20.0, 500, 1100, 1.05], [22.3, 490, 1110, 1.1]]), (ctx, t) => {
    cocukBul(ctx, t, 4, 400, 960, 1.04); const k = gc(t, 19.9, 20.6), d = gc(t, 18.6, 19.2); isikli(ctx, g => { yatakS(g, 470, 1600, 800, '#c99a72'); uyuyanCocuk(g, Kco, 470, 1600, 800, 132, t, '#7cc0b4', '#e6f4ee', 0.5); const p = cokmus(880, 1720, 112, t, 0.4, 1); golge(g, 880, 1724, 190, 0.34); yuz(p, k > 0.5 ? 'yari' : 'genis', [-0.9, 0.5], 0.8, -0.9, -0.7); p.basEgim = -9 + Math.sin(t * 1.3); p.egim = -4 * k; p.elA = ara([-0.8, 1.6], [-2.05, 1.3], k); p.elTipA = 'acik'; p.elAciA = derece(-60 * k); p.elB = [0.62, 1.5]; nefes(p, t, 1.8); insanCiz(g, Kpg, p, t); eldeZarf(g, Kpg, p, p.elB, 0.9, 0.12, 1, t); }, { sol: true, a: 0.2, b: 0.2, isik: '#e8ecff', golge: '#1c2450' }); isikHale(ctx, 950, 1260, 220, 0.6 * d * (0.75 + 0.25 * Math.sin(t * 5)), '#ffdf98');
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 9. "Allah Allah! Sabah gidiyor kovduğu elemana:"  (elinde zarf, telaşla yürüyen patron)
  plan(21.92, 23.6, (u, t) => kamYol(t, [[21.5, 480, 1080, 1.0], [24.0, 600, 1080, 1.06]]), (ctx, t) => {
    mahalleM(ctx, t); const v = aralik(t, 21.6, 24.0); isikli(ctx, g => { const x = kar(60, 900, v), P = { x, zemin: 1560, R: 104, yon: 1, faz: t * 8.2, har: 0.95, egim: 8, basEgim: 5, elOn: [1.35, 1.0 + 0.08 * Math.sin(t * 9)], bak: [0.6, 0], kasK: 0.5, agizG: -0.4 }; golge(g, x, 1564, 150, 0.32); yanKisi(g, KpaY, P, t); zarfR(g, x + 104 * 1.62, 1560 - 5.86 * 104 + 104 * 1.05 + 6 * Math.sin(t * 9), 0.9, 0.12, 0, t); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 10. "'Ya kurban olayım, şöyle al, böyle al.'"  (zarfı uzatır; işçi sakin)
  plan(23.6, 25.16, (u, t) => kamYol(t, [[23.2, 540, 980, 1.04], [25.6, 560, 970, 1.1]]), (ctx, t) => {
    mahB(ctx, t); const e = Math.sin(t * 7); isikli(ctx, g => { const a = bust(282, 820, 126, t, 0.4), b = bust(766, 830, 130, t, 1.2); yuz(a, 'acik', [0.7, 0], 0.6, 0.1, 0.35); a.basEgim = 3 + Math.sin(t); a.don = 0.2; a.elA = [-0.95, 2.6]; a.elB = [0.95, 2.6]; nefes(a, t); insanCiz(g, Kis, a, t); yuz(b, 'genis', [-0.7, -0.1], 0.8, -0.9, -0.2); kon(b, t, S_P, -0.2); b.basEgim = -6 + 2.4 * e; b.egim = -4; b.elA = [-1.95, 0.95 + 0.06 * e]; b.elB = [-0.5, 1.35 + 0.06 * e]; nefes(b, t); insanCiz(g, Kpa, b, t); const [X, Y] = elYeri(b, b.elA); zarfR(g, X + 34, Y - 30, 1.0, -0.08 + 0.03 * e, 0, t); elCiz(g, Kpa, b.R, [X, Y + 8], -1, 'yumruk', t, 0); }, GUN);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 11. "Hatta yanına çağırmış,"  (patron telefonda)
  plan(25.16, 26.42, KM(560, 960, 1.08, 960, { zoom: 0.04 }), (ctx, t) => {
    atolyeBul(ctx, t, 6, 600, 960, 1.12); const e = Math.sin(t * 6); isikli(ctx, g => { const b = bust(560, 800, 138, t, 1.2); yuz(b, 'acik', [-0.5, 0], 0.8, -0.8, 0.1); b.basEgim = 7; b.elB = [0.98, -0.5]; b.elA = ara([-1.5, 1.0], [-0.7, 0.9], 0.5 + 0.5 * e); b.elTipA = 'acik'; b.elAciA = derece(-10); nefes(b, t); insanCiz(g, Kpa, b, t); const [X, Y] = elYeri(b, b.elB); telefonG(g, X - 8, Y - 18, 1.1, -0.2); elCiz(g, Kpa, b.R, [X, Y], 1, 'yumruk', t, 0); }, GUN);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 12. "bu arkadaş gitmemiş. 'Yok, benim gözüm yok, getiriyorsan sen getir' demiş."  (çay masasında, telefonda)
  plan(26.42, 29.72, (u, t) => kamYol(t, [[26.0, 540, 1000, 1.0], [28.4, 420, 980, 1.12], [30.1, 420, 980, 1.14]]), (ctx, t) => {
    mahB(ctx, t, 1.08, 5); const k = Math.sin(t * 4.4) * (1 - gc(t, 27.8, 28.2)), h = gc(t, 27.7, 28.1); isikli(ctx, g => { const a = bust(336, 830, 128, t, 0.4), b = bust(800, 870, 120, t, 1.5); yuz(b, 'acik', [-0.7, 0], 0.6, 0.35, 0.3); b.basEgim = -4; b.elA = [-0.3, 2.3]; b.elB = [0.6, 2.3]; nefes(b, t); insanCiz(g, Kdo, b, t); yuz(a, 'acik', [0.3, 0], 0.6, 0, 0.5); kon(a, t, S_I, 0.5); a.basEgim = -4 + 6 * k; a.elA = [-0.98, -0.45]; a.elB = ara([0.6, 2.2], [1.5, 0.85], h); a.elTipB = 'acik'; a.elAciB = derece(18 * h); nefes(a, t); insanCiz(g, Kis, a, t); const [X, Y] = elYeri(a, a.elA); telefonG(g, X + 8, Y - 18, 1.05, 0.2); elCiz(g, Kis, a.R, [X, Y], -1, 'yumruk', t, 0); cayMasaR(g, 560, 1390, t); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 13. "Yanındaki de soruyor: 'Ya birader, hani insan böyle bir durumda başka şeylere müracaat… Sen direkt Allah diyorsun.'"
  plan(29.72, 34.42, (u, t) => kamYol(t, [[29.3, 560, 990, 1.0], [31.4, 640, 980, 1.08], [34.8, 660, 970, 1.15]]), (ctx, t) => {
    mahB(ctx, t, 1.1, 6, 660); const k = gc(t, 31.6, 32.0) * (1 - gc(t, 33.4, 33.7)), h = gc(t, 33.6, 33.95); isikli(ctx, g => { const a = bust(286, 850, 122, t, 0.4), b = bust(766, 830, 130, t, 1.5); yuz(a, 'acik', [0.7, 0], 0.6, 0.1, 0.5); a.basEgim = 5 + Math.sin(t); a.elA = [-0.5, 2.3]; a.elB = [0.5, 2.2]; nefes(a, t); insanCiz(g, Kis, a, t); yuz(b, 'acik', [-0.7, 0], 0.7, kar(0.3, -0.3, k), 0.1); kon(b, t, S_D, 0.15); b.basEgim = -5 + 2.4 * Math.sin(t * 1.7); b.don = -0.2; b.elA = ara(ara([-0.4, 2.3], [-1.35, 1.0 + 0.08 * Math.sin(t * 5)], k), [-0.75, -0.1], h); b.elTipA = h > 0.5 ? 'isaret' : 'acik'; b.elAciA = derece(kar(-24 * k, 0, h)); b.elB = ara([0.6, 2.3], [1.45, 1.1 - 0.08 * Math.sin(t * 5)], k); b.elTipB = 'acik'; b.elAciB = derece(24 * k); nefes(b, t); insanCiz(g, Kdo, b, t); cayMasaR(g, 540, 1400, t); }, GUN);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 14. "Ne demiş biliyor musun? 'Valla, ben ne zaman başım sıkışsa'"
  plan(34.42, 36.88, (u, t) => kamYol(t, [[34.0, 460, 980, 1.06], [37.3, 420, 950, 1.18]]), (ctx, t) => {
    mahB(ctx, t, 1.14, 7, 440); const k = gc(t, 35.6, 36.1); isikli(ctx, g => { const a = bust(410, 820, 138, t, 0.4), b = bust(960, 880, 122, t, 1.5); yuz(b, 'acik', [-0.8, 0], 0.7, -0.2, 0.2); b.basEgim = -5; b.elA = [-0.4, 2.3]; b.elB = [0.6, 2.3]; nefes(b, t); insanCiz(g, Kdo, b, t); yuz(a, 'acik', [0.6, 0], 0.6, 0.1, 0.5); kon(a, t, S_I, 0.6); a.basEgim = 4 + 2 * Math.sin(t * 1.5); a.don = 0.2; a.elA = [-0.6, 2.2]; a.elB = ara([0.6, 2.2], [1.3, 0.9], k); a.elTipB = 'acik'; a.elAciB = derece(16 * k); nefes(a, t); insanCiz(g, Kis, a, t); cayMasaR(g, 600, 1410, t, 1); }, GUN);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 15. "Allah'a müracaat ettim. Allah da beni hiç boş çevirmedi."  (gece, avuçlarına dolan ışık)
  plan(36.88, 39.92, (u, t) => kamYol(t, [[36.4, 540, 1160, 1.0], [38.2, 540, 1110, 1.06], [40.4, 540, 1060, 1.12]]), (ctx, t) => {
    geceTepeM(ctx, t, { ay: 0 }); const k = gc(t, 37.7, 38.6); isikSutun(ctx, 540, 1500, 1500, 0.75 * k, t); isikHale(ctx, 540, 1200, 420, 0.3 + 0.4 * k, '#ffe9b0'); isikli(ctx, g => { seccade(g, 540, 1500, 1690, 250, 330); const p = duada(g, Kis, 540, 1610, 118, t, 0.4, k > 0.5 ? 'mutlu' : 'kapali', [0, 0], kar(0.2, 0.8, k)); insanCiz(g, Kis, p, t); }, GEC); isikTane(ctx, t, 540, 1260, 18, 900, 170, 0.3 + 0.7 * k); isikHale(ctx, 540, 1230, 130, 0.9 * k, '#fff2c0');
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // 16. "'Şimdi ayıp olmaz mı başkasına gitsem?'"  (eli kalbinde, mahcup bir gülümseme)
  plan(39.92, 42.14, (u, t) => kamYol(t, [[39.5, 500, 970, 1.06], [42.5, 500, 950, 1.14]]), (ctx, t) => {
    mahB(ctx, t, 1.12, 6, 500); const k = gc(t, 40.0, 40.5), w = gc(t, 41.3, 41.9); isikli(ctx, g => { const a = bust(350, 820, 134, t, 0.4), b = bust(830, 850, 124, t, 1.5); yuz(b, w > 0.5 ? 'yari' : 'acik', [-0.8, kar(0, 0.7, w)], 0.7, -0.5 * w, 0.15); b.basEgim = kar(-4, 8, w); b.elA = [-0.4, 2.3]; b.elB = [0.6, 2.3]; nefes(b, t); insanCiz(g, Kdo, b, t); yuz(a, 'acik', [0.6, 0.1], 0.6, -0.2, 0.6); kon(a, t, S_I, 0.6); a.basEgim = 5 + 1.8 * Math.sin(t * 1.4); a.don = 0.2; a.elB = [0.6, 2.2]; kalpEl(a, k); nefes(a, t); insanCiz(g, Kis, a, t); cayMasaR(g, 590, 1410, t); }, GUN); isikHale(ctx, 350, 980, 240, 0.4 * k, '#ffe6a0');
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 17. "Şimdi bir şu itikada bak!"  (gün doğumuna yürüyen işçi)
  plan(42.14, 43.82, (u, t) => kamYol(t, [[41.7, 540, 1080, 1.02], [44.2, 540, 1040, 1.1]]), (ctx, t) => {
    dogruYol(ctx, t); const v = aralik(t, 41.8, 44.2), z = kar(1600, 1500, v), R = kar(104, 92, v); isikHale(ctx, 540, z - 560, 330, 0.55, '#ffedb4'); isikli(ctx, g => { arkaDur(g, Kis, 540 + 5 * Math.sin(t * 5), z - 6 * Math.abs(Math.sin(t * 5)), R, t, 0.3, { elA: [-1.0, 2.75 + 0.14 * Math.sin(t * 5)], elB: [1.0, 2.75 - 0.14 * Math.sin(t * 5)] }); }, AKS); isikTane(ctx, t, 540, 1420, 14, 800, 260, 0.9);
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // 18. "'Bir de işimiz Allah'a kaldı…'"  (yağmur altında umudu kesik iki kişi)
  plan(43.82, 46.92, (u, t) => kamYol(t, [[43.4, 540, 1070, 1.04], [47.4, 540, 1050, 1.14]]), (ctx, t) => {
    parkYolu(ctx, t, 0); ortuRenk(ctx, '#66739a', 0.9); yagmur(ctx, t, 110, 0.6); isikli(ctx, g => { golge(g, 540, 1560, 360, 0.34); bankM(g, 540, 1556, 680); const a = otur(390, 1580, 106, t, 0.4), b = otur(706, 1580, 104, t, 1.5), q = gc(t, 44.4, 44.9) * (1 - gc(t, 46.0, 46.5)); yuz(a, 'yari', [0.3, 0.6], 0.5, -0.8, -0.7); kon(a, t, S_U, -0.7); a.basEgim = 6 + 2 * Math.sin(t * 1.2); a.elA = ara([-0.6, 2.4], [-1.5, 1.35], q); a.elB = ara([0.6, 2.4], [1.4, 1.35], q); a.elTipA = a.elTipB = 'acik'; a.elAciA = derece(-30 * q); a.elAciB = derece(30 * q); yuz(b, 'yari', [-0.4, 0.8], 0.5, -0.8, -0.7); b.basEgim = -9 + Math.sin(t); b.elA = [-0.5, 2.4]; b.elB = [0.5, 2.4]; for (const p of [a, b]) nefes(p, t, 1.6); insanCiz(g, Ku2, b, t); insanCiz(g, Ku1, a, t); }, GUN); yagmur(ctx, t + 3, 40, 0.4, { tohum: 11 });
  }, { ton: ['#8f9ad0', 0.12], gec: { tip: 'sis', s: 0.6 } }),
  // 19. "Karanlıkta kara karıncayı gören Allah var."  (kara taşın üstünde karınca, üstüne düşen ay ışığı)
  plan(46.92, 49.2, (u, t) => kamYol(t, [[46.4, 480, 1080, 1.05], [48.0, 470, 1170, 1.75], [49.6, 560, 1180, 1.9]]), (ctx, t) => {
    const k = gc(t, 47.9, 48.7), x = kar(330, 600, aralik(t, 46.6, 49.7)); karaTas(ctx, t, 0.35 + 0.65 * k); isikHale(ctx, x, 1230, 320, 0.2 + 0.5 * k, '#cfdcff'); golge(ctx, x, 1290, 130, 0.5); isikli(ctx, g => karincaR(g, x, 1286, 1.0, t, -0.03), GEC); isikTane(ctx, t, x, 1260, 10, 420, 120, k, '#e8f0ff');
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 } }),
  // 20. "Senin rızkını mı unutacak aslanım ya?"  (zarf sahibinin kapısına gelir)
  plan(49.2, 50.98, (u, t) => kamYol(t, [[48.8, 540, 1060, 1.02], [51.4, 500, 1040, 1.12]]), (ctx, t) => {
    mahalleM(ctx, t); const k = gc(t, 49.4, 50.0), e = Math.sin(t * 1.4); let Z = [0, 0]; isikli(ctx, g => { golge(g, 300, 1520, 280, 0.3); golge(g, 800, 1524, 170, 0.3); const s = dur(120, 1506, 94, t, 1.1), c = dur(262, 1560, 104, t, 1.7, Kki.cocuk), a = dur(420, 1516, 102, t, 0.4), b = dur(826, 1522, 104, t, 1.2); yuz(s, 'mutlu', [0.6, 0], 0.6, 0, 0.9); s.basEgim = 6 + e; s.elA = [-0.95, 2.6]; s.elB = [0.6, 1.9]; nefes(s, t); insanCiz(g, Kes, s, t); yuz(b, 'acik', [-0.7, 0], 0.7, -0.4, 0.5); b.basEgim = -6; b.elB = [0.95, 2.6]; b.elA = [-1.55, 1.1]; nefes(b, t); insanCiz(g, Kpa, b, t); yuz(a, 'mutlu', [0.7, 0], 0.6, 0, 0.95); a.basEgim = 4 + e; a.elA = [-0.95, 2.6]; a.elB = ara([0.95, 2.6], [1.45, 1.1], k); a.elTipB = 'acik'; a.elAciB = derece(60 * k); nefes(a, t); insanCiz(g, Kis, a, t); const [X, Y] = elYeri(b, b.elA), [X2, Y2] = elYeri(a, a.elB); Z = [kar(X, (X + X2) / 2, k), Y - 34]; zarfR(g, Z[0], Z[1], 0.92, 0.04 * e, 0, t); elCiz(g, Kpa, 104, [X, Y], -1, 'yumruk', t, 0); elCiz(g, Kis, 102, [X2, Y2], 1, 'acik', t, derece(60 * k)); yuz(c, 'mutlu', [0.5, -0.9], 0.7, 0, 1); el(c, [-0.5, 1.5], [0.5, 1.5], 24, -24); c.basEgim = 5 + 3 * Math.sin(t * 4); insanCiz(g, Kki, c, t); }, GUN); isikHale(ctx, Z[0], Z[1], 280, 0.65 * k, '#ffe6a0'); isikTane(ctx, t, Z[0], Z[1] + 30, 12, 560, 160, k);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 21. "Sen nasıl bir Allah'a inanıyorsun ya? Nasıl bir Allah'a inanıyorsun ya?"  (yıldızların altında baba ile kızı)
  plan(50.98, 54.2, (u, t) => kamYol(t, [[50.5, 540, 1130, 1.1], [52.4, 540, 1040, 1.02], [54.8, 540, 900, 1.0]]), (ctx, t) => {
    geceTepeM(ctx, t); const e = Math.sin(t * 0.9), k = gc(t, 52.4, 53.4); isikHale(ctx, 540, 420, 620, 0.25 + 0.4 * k, '#e8ecff'); isikli(ctx, g => { arkaDur(g, Kis, 450, 1640, 104, t, 0.3, { basEgim: -3 + e, elB: [1.15, 2.45], elA: [-1.0, 2.8] }); arkaDur(g, Kki, 640, 1640, 104, t, 1.2, { basEgim: 4 + e, elA: [-1.35, 0.5] }); }, GEC); isikTane(ctx, t, 540, 1300, 18, 1100, 420, 0.4 + 0.5 * k, '#eef2ff');
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // kapanış: gün batımında işçi, eşi, kızı ve arkadaşı
  plan(54.2, 60.6, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -14 }), (ctx, t) => {
    tepeM(ctx, t, 1); const e = Math.sin(t * 1.3); isikHale(ctx, 540, 1240, 480, 0.45, '#ffe2a8'); isikli(ctx, g => { golge(g, 480, 1694, 420, 0.26); const D = dur(770, 1684, 98, t, 1.6), S = dur(200, 1690, 94, t, 1.1), A = dur(430, 1692, 102, t, 0.3), C = dur(608, 1700, 104, t, 0.8, Kki.cocuk); for (const [p, q] of [[D, -1], [S, 1], [A, 1], [C, -1]]) { yuz(p, Math.sin(t * 0.8 + p.x) > -0.5 ? 'mutlu' : 'acik', [0.3 * q, 0], 0.6, 0, 0.95); p.basEgim = q * (4 + e); nefes(p, t); } D.elB = [0.95, 2.7]; D.elA = [-0.95, 2.6]; S.elA = [-0.95, 2.6]; S.elB = hedef(S, 1, 318, 1410); A.elA = hedef(A, 1, 320, 1408); A.elB = hedef(A, 1, 536, 1420); C.elA = [-1.3, 0.2]; C.elB = [1.3, -0.4 + 0.2 * Math.sin(t * 6)]; C.elTipB = 'acik'; insanCiz(g, Kdo, D, t); insanCiz(g, Kes, S, t); insanCiz(g, Kis, A, t); insanCiz(g, Kki, C, t); }, AKS); kalpUcus(ctx, t, 440, 1060, 6, 0.8, 330, 260);
  }, { ton: 0, gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { havadaToz(ctx, t, 26, 0.7, '#ffe6b0'); yaprakYagmuru(ctx, t, 14); } }),
];


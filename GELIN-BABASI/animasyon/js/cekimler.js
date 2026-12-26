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
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const dua = (p, k = 0) => { p.elA = [-0.5, 1.0 + k]; p.elB = [0.5, 1.0 + k]; p.dirA = [-1.36, 1.86 + k * 0.5]; p.dirB = [1.36, 1.86 + k * 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(16); p.elAciB = derece(-16); return p; };   // avuçlar göğe açık
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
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

const BASLIK = { satir: [['Kızını Gelin', 118], ['Eden Baba', 160, 1]], y: 150, son: 3.0 };
const KAP = { t0: 55.8, y: 290, satir: [['Evladını canından çok', 88], ['sevenler burada', 124, 1]], ren: ['#ff8a92', '#e04a66'], el: 'babaG' };

// Anlatıcı görünmez; hikâyenin babası özgün bir çizgi film karakteridir. Ağızlar anlatım sırasında kapalıdır; yalnız baba, kızına söylediği kendi sözlerinde konuşur.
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
const BB = KARAKTER.babaG, AG = KARAKTER.anneG, GL = KARAKTER.gelinG, KG = KARAKTER.kizG, DM = KARAKTER.damatG, DE = KARAKTER.damatE, TY = KARAKTER.teyzeG, KY = KARAKTER.kaynanaG, KP_ = KARAKTER.kayinG, MN = KARAKTER.minikG;
const SOZ = [[26.46, 29.72], [30.62, 33.34], [33.76, 35.9], [47.48, 50.98], [52.92, 54.94]];
// gelin: başında küçük beyaz çiçek tacı
const gelin = (g, p, t) => { insanCiz(g, GL, p, t); papatyaTaci(g, GL, p); };
const mahB = (ctx, t, z = 1.1, px = 6) => mahalleBul(ctx, t, px, 560, 1000, z);

const CEKIMLER = [
  // 1. "En yanlış şey, kız çocuğunu evlendirirken diyorlar ki: 'Kendini ezdirme.'"  (gelinin kulağına fısıldanan söz)
  plan(0, 5.6, (u, t) => kamYol(t, [[-0.3, 540, 1000, 1.0], [2.6, 540, 1000, 1.04], [4.2, 560, 940, 1.24], [6.0, 560, 935, 1.28]]), (ctx, t) => {
    salonM(ctx, t); const k = gc(t, 1.6, 2.8), w = gc(t, 3.7, 4.2); isikli(ctx, g => { salonKanepe(g); golge(g, 640, 1500, 170, 0.32); golge(g, 330, 1500, 150, 0.32); const p = dur(650, 1494, 104, t, 0.4); yuz(p, 'acik', [-0.6 * k, -0.1 + 0.4 * w], 0.6 + 0.2 * w, -0.5 * w, kar(0.7, -0.35, w)); p.basEgim = -3 * k + Math.sin(t); el(p, [-0.24, 1.9], [0.24, 1.9], 30, -30); nefes(p, t); gelin(g, p, t); demetG(g, 650, 1100, 0.86, t);
      const q = dur(kar(300, 392, k), 1498, 100, t, 1.2); yuz(q, 'yari', [0.8, -0.1], 0.6, 0.35 * w, 0.1); q.don = 0.3; q.basEgim = 9 * k; q.egim = 3 * k; q.elA = [-0.98, 2.7]; q.elB = ara([0.98, 2.7], [0.78, -0.5], k); q.elTipB = k > 0.5 ? 'acik' : 'yumruk'; q.elAciB = derece(-14 * k); nefes(q, t); insanCiz(g, TY, q, t); }, GUN);
  }, { on: HAVA_G }),
  // 2. "Daha baştan orada ezilecek, bunu böyle kabul ediyor. Hayır, ezilmeyecek!"  (omzuna çöken kaya, ışıkla çatlayıp yaprak olur)
  plan(5.6, 10.24, (u, t) => kamYol(t, [[5.2, 540, 1080, 1.14], [8.7, 540, 1100, 1.2], [10.6, 540, 1000, 1.02]]), (ctx, t) => {
    const b = gc(t, 6.0, 8.4), c = gc(t, 8.85, 9.25), p2 = gc(t, 9.2, 9.6), yer = kar(kar(960, 1010, b), 1010, p2); kalpZemin(ctx, t, kar(kar(0.42, 0.14, b), 0.95, p2)); isikHale(ctx, 540, 1100, 560, 0.7 * p2, '#fff2c0'); nurYer(ctx, 540, 1480, 420, 0.4 + 0.5 * p2);
    isikli(ctx, g => { golge(g, 540, 1480, 210, 0.36); const e = kar(1 - 0.1 * b, 1, p2); g.save(); g.translate(540, 1474); g.scale(1, e); g.translate(-540, -1474); const p = dur(540, 1474, 84, t, 0.4); yuz(p, p2 > 0.6 ? 'mutlu' : b > 0.5 ? 'yari' : 'acik', [0, kar(-0.4, 0.3, b) * (1 - p2)], 0.7, kar(-0.8 * b, 0, p2), kar(kar(0, -0.8, b), 0.95, p2)); p.basEgim = (1 - p2) * (6 * b + 1.4 * Math.sin(t * 9) * b); p.elA = ara([-1.45, -1.35], [-0.95, 2.4], p2); p.elB = ara([1.45, -1.35], [0.95, 2.4], p2); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(kar(-10, 30, p2)); p.elAciB = derece(kar(10, -30, p2)); nefes(p, t); gelin(g, p, t); g.restore(); gorun(g, 1 - gc(t, 9.12, 9.4), g => kayaG(g, 540 + 2.5 * Math.sin(t * 22) * b * (1 - c), kar(kar(560, 806, yumusak(aralik(t, 5.4, 6.6))), 838, b), 0.94, c)); }, GUN);
    if (p2 > 0.01) { const v = aralik(t, 9.15, 11.4); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 90 + 620 * Math.pow(v, 0.7) * (0.4 + 0.6 * ((i * 37) % 10) / 10); ctx.save(); ctx.globalAlpha = 1 - 0.7 * v; tacYaprak(ctx, 540 + r * Math.cos(a), 700 + 0.8 * r * Math.sin(a) + 420 * v * v, 24, a + t * 1.6, Math.sin(t * 2 + i), ['#ffd0d8', '#fff2c8', '#ffb8c0'][i % 3]); ctx.restore(); } isikHale(ctx, 540, 700, 480, 0.8 * p2 * (1 - v)); }
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 } }),
  // 3. "Orası onun yuvası."
  plan(10.24, 11.38, KM(620, 1090, 1.12, 960, { zoom: 0.06 }), (ctx, t) => {
    mahalleM(ctx, t); isikHale(ctx, 540, 1150, 420, 0.4, '#fff0b8'); isikli(ctx, g => { golge(g, 500, 1478, 260, 0.3); const a = dur(610, 1474, 92, t, 0.3), b = dur(410, 1476, 88, t, 1.4); yuz(a, 'mutlu', [-0.5, 0], 0.6, 0, 0.9); yuz(b, 'mutlu', [0.5, 0], 0.6, 0, 0.95); a.basEgim = -5; b.basEgim = 6; a.elB = [0.95, 2.7]; a.elA = hedef(a, 1, 510, 1200); b.elB = hedef(b, 1, 510, 1200); b.elA = [-0.5, 1.9]; for (const p of [a, b]) nefes(p, t); insanCiz(g, DM, a, t); gelin(g, b, t); demetG(g, 366, 1140, 0.7, t); }, GUN); kalpUcus(ctx, t, 510, 760, 7, 1, 240, 340);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 4. "Bir baba olarak kızımı evlendirdiğimde"  (baba, kızının ellerini tutar)
  plan(11.38, 14.72, (u, t) => kamYol(t, [[10.9, 540, 980, 1.0], [15.2, 540, 960, 1.1]]), (ctx, t) => {
    salonBul(ctx, t, 6, 560, 960, 1.1, 0); isikli(ctx, g => { const a = bust(330, 760, 128, t, 0.4), b = bust(740, 830, 118, t, 1.3), k = gc(t, 13.2, 14.2); yuz(a, 'yari', [0.7, 0.3], 0.6, -0.55, 0.15); a.basEgim = 7 + Math.sin(t); a.don = 0.25; yuz(b, 'acik', [-0.7, -0.5], 0.7, -0.35 * k, kar(0.6, 0.25, k)); b.basEgim = -6 + Math.sin(t * 0.9); b.don = -0.2; const X = 540, Y = 1200 + 4 * Math.sin(t * 1.7); a.elA = [-0.95, 2.6]; a.elB = hedef(a, 1, X - 20, Y); b.elA = hedef(b, 1, X + 22, Y + 4); b.elB = [0.3, 1.9]; a.elTipB = b.elTipA = 'acik'; a.elAciB = derece(40); b.elAciA = derece(-40); nefes(a, t); nefes(b, t); gelin(g, b, t); insanCiz(g, BB, a, t); gozYasi(g, GL, b, -1, aralik(t, 13.5, 14.8), 0.9); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 5. "içime kor düştü. Hayatta böyle bir acı görmemiştim."
  plan(14.72, 18.3, (u, t) => kamYol(t, [[14.3, 540, 1080, 1.1], [16.2, 540, 1060, 1.16], [18.7, 540, 900, 1.26]]), (ctx, t) => {
    salonBul(ctx, t, 7, 560, 960, 1.14, 1); kararti(ctx, 0.2); const k = gc(t, 15.0, 15.8), d = yumusak(aralik(t, 14.6, 15.35)); isikli(ctx, g => { const p = bust(540, 740, 148, t, 0.4); yuz(p, t > 16.6 ? 'kapali' : 'yari', [0, 0.5], 0.7, -0.75, -0.6); p.basEgim = 6 + 1.6 * Math.sin(t * 1.1); p.elA = [-0.95, 2.6]; p.elB = ara([0.95, 2.6], [0.55, 1.95], k); p.elTipB = 'acik'; p.elAciB = derece(-50 * k); nefes(p, t, 1.8); insanCiz(g, BB, p, t); gozYasi(g, BB, p, 1, aralik(t, 16.5, 18.0), 1); gozYasi(g, BB, p, -1, aralik(t, 17.1, 18.6), 1); }, { sol: false, a: 0.2, b: 0.3, isik: '#ffb070', golge: '#1c1838' });
    if (d < 1) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 520, kar(360, 1080, d * d), 90, '#ff9a4a', 0.9); hale(ctx, 520, kar(360, 1080, d * d), 30, '#fff0c0', 1); ctx.restore(); } korG(ctx, 520, 1100, 0.94, k, t); kivilcim(ctx, t, 520, 1060, 12, 380, 150, k);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 6. "Ciğerimi söküp aldılar benden."  (kızının boş odasında; çocukluğunun hatırası belirip kaybolur)
  plan(18.3, 21.0, (u, t) => kamYol(t, [[17.9, 540, 1080, 1.02], [21.4, 560, 1080, 1.12]]), (ctx, t) => {
    cocukBul(ctx, t, 5, 440, 940, 1.1); const h = gc(t, 18.4, 19.0) * (1 - gc(t, 19.7, 20.5)); isikli(ctx, g => { yatakS(g, 640, 1500, 860, '#e8b8a8'); battaniye(g, 700, 1076, 1226, 1372, 5, '#f0a0b0', '#fde6e8'); golge(g, 640, 1560, 170, 0.36); const p = otur(640, 1556, 108, t, 0.4); yuz(p, 'yari', [-0.2, 0.9], 0.5, -0.8, -0.55); p.basEgim = -7 + 1.4 * Math.sin(t * 1.0); p.elA = p.elB = null; nefes(p, t, 1.6); insanCiz(g, BB, p, t); ayicik(g, 628, 1300, 1.0, t); p.elA = [-0.55, 2.35]; p.elB = [0.42, 2.45]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(60); p.elAciB = derece(-60); kollar(g, BB, p, t); gozYasi(g, BB, p, -1, aralik(t, 19.2, 20.8), 1); }, GEC);
    if (h > 0.01) { const x = kar(110, 260, aralik(t, 18.3, 20.6)), z = 1500 - 26 * Math.abs(Math.sin(t * 5)); isikHale(ctx, x, 1290, 260, 0.6 * h, '#ffe9b0'); katman(ctx, g => { const c = dur(x, z, 118, t, 0.6, MN.cocuk); yuz(c, 'mutlu', [0.5, -0.3], 0.8, 0, 1); c.basEgim = 6 * Math.sin(t * 5); el(c, [-1.4, 0.3], [1.4, 0.3], -20, 20); insanCiz(g, MN, c, t); }, () => {}, 0.62 * h); isikTane(ctx, t * 2, x, 1400, 9, 420, 130, h); }
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 7. "Ancak Allah'ın emridir."  (derin bir nefes, açılan avuçlar)
  plan(21.0, 22.68, KM(540, 1000, 1.08, 960, { zoom: 0.05 }), (ctx, t) => {
    salonBul(ctx, t, 7, 420, 900, 1.16, 0); const k = gc(t, 21.0, 21.7); isikHale(ctx, 540, 1000, 460, 0.45 * k); isikli(ctx, g => { const p = bust(540, 760, 142, t, 0.4); yuz(p, 'kapali', [0, 0], 0.6, 0, kar(0, 0.5, k)); p.basEgim = 1.5 * Math.sin(t); avucAc(p, 1.0 * (1 - k)); nefes(p, t, 2.2); insanCiz(g, BB, p, t); }, GUN); isikTane(ctx, t, 540, 1020, 14, 640, 190, k);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 8. "Yüzü gülüyor, mutlu ya… Bu bana yeter."  (düğünde kızının gülüşünü seyreden baba)
  plan(22.68, 25.26, (u, t) => kamYol(t, [[22.3, 530, 1050, 1.0], [23.6, 530, 1050, 1.03], [24.6, 760, 1040, 1.3], [25.8, 770, 1040, 1.32]]), (ctx, t) => {
    park(ctx, t); const e = Math.sin(t * 2.2), k = gc(t, 23.9, 24.6); isikli(ctx, g => { golge(g, 330, 1520, 260, 0.3); golge(g, 850, 1530, 160, 0.3); const a = dur(236, 1516, 98, t, 0.3), b = dur(436, 1518, 94, t, 1.4); yuz(a, 'mutlu', [0.5, 0], 0.6, 0, 0.95); yuz(b, 'mutlu', [-0.3, 0], 0.7, 0, 1); a.basEgim = 5 + 2 * e; b.basEgim = -5 + 2 * e; a.elA = [-0.95, 2.7]; a.elB = hedef(a, 1, 336, 1216 + 6 * e); b.elA = hedef(b, 1, 336, 1216 + 6 * e); b.elB = [0.5, 1.75]; for (const p of [a, b]) nefes(p, t); insanCiz(g, DM, a, t); gelin(g, b, t); demetG(g, 484, 1130, 0.76, t);
      const p = dur(850, 1524, 100, t, 0.8); yuz(p, k > 0.6 ? 'mutlu' : 'acik', [-0.9, 0], 0.6, kar(-0.45, 0, k), kar(0.3, 0.8, k)); p.don = -0.25; p.basEgim = -5 + Math.sin(t); p.elA = ara([-0.95, 2.6], [0.05, 1.2], k); p.elTipA = 'acik'; p.elAciA = derece(62 * k); p.elB = [0.95, 2.7]; nefes(p, t, 1.4); insanCiz(g, BB, p, t); gozYasi(g, BB, p, -1, aralik(t, 24.2, 25.6), 0.8); }, GUN); yaprakYagmuru(ctx, t, 26); kalpUcus(ctx, t, 336, 820, 6, 1, 220, 320);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 9. "Giderken de dedim: 'Evladım, ben yine senin babanım, ölmedim.'"
  plan(25.26, 30.32, (u, t) => kamYol(t, [[24.8, 540, 1000, 1.0], [27.2, 500, 970, 1.1], [30.8, 490, 960, 1.16]]), (ctx, t) => {
    mahB(ctx, t); isikli(ctx, g => { const a = bust(330, 760, 130, t, 0.4), b = bust(750, 840, 118, t, 1.3), k = gc(t, 26.8, 27.6), s = gc(t, 29.1, 29.5); yuz(a, 'acik', [0.7, 0.2], 0.6, -0.3, 0.4); a.agiz = soz(t, SOZ, { acik: 0, gulum: 0.45 }); a.basEgim = 6 + 1.6 * Math.sin(t * 1.3); a.don = 0.25; yuz(b, s > 0.5 ? 'mutlu' : 'acik', [-0.7, -0.4], 0.7, -0.4 * (1 - s), kar(0.1, 0.7, s)); b.basEgim = -6 + Math.sin(t * 0.9); b.don = -0.2; const X = 546, Y = 1216 + 4 * Math.sin(t * 1.7); a.elA = ara([-0.95, 2.6], [0.0, 1.25], k); a.elTipA = 'acik'; a.elAciA = derece(62 * k); a.elB = hedef(a, 1, X - 20, Y); b.elA = hedef(b, 1, X + 22, Y + 4); b.elB = [0.34, 1.95]; a.elTipB = b.elTipA = 'acik'; a.elAciB = derece(40); b.elAciA = derece(-40); nefes(a, t); nefes(b, t); gelin(g, b, t); insanCiz(g, BB, a, t); gozYasi(g, GL, b, -1, aralik(t, 27.6, 29.2), 0.9); }, AKS);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 10. "Bu da yine senin annen, o da ölmedi."  (annesine sarılan gelin)
  plan(30.32, 33.6, (u, t) => kamYol(t, [[29.9, 540, 1000, 1.0], [34.0, 580, 990, 1.09]]), (ctx, t) => {
    mahB(ctx, t); const k = gc(t, 30.8, 31.4), s = gc(t, 31.9, 32.5), e = Math.sin(t * 1.4); isikli(ctx, g => { const a = bust(236, 790, 118, t, 0.4), m = bust(850, 830, 116, t, 1.9), b = bust(kar(590, 650, s), 876, 112, t, 1.3); yuz(a, 'acik', [0.8, 0.1], 0.6, -0.15, 0.5); a.agiz = soz(t, SOZ, { acik: 0, gulum: 0.5 }); a.basEgim = 5 + e; a.don = 0.3; a.elA = [-0.95, 2.6]; a.elB = ara([0.95, 2.5], [1.55, 1.35], k); a.elTipB = 'acik'; a.elAciB = derece(74 * k); yuz(m, s > 0.4 ? 'mutlu' : 'acik', [-0.8, 0.1], 0.6, -0.3 * (1 - s), 0.7); m.basEgim = -8 * s + e; yuz(b, s > 0.4 ? 'mutlu' : 'acik', [0.7, -0.2], 0.7, -0.3 * (1 - s), 0.75); b.basEgim = kar(3, 11, s); b.elA = [-0.3, 1.9]; b.elB = [0.55, 1.9]; b.elTipA = b.elTipB = 'acik'; b.elAciA = derece(40); b.elAciB = derece(-40); for (const p of [a, m, b]) nefes(p, t); m.elB = [0.4, 2.1]; m.elA = hedef(m, 1, 668, 1150); m.elTipA = m.elTipB = 'acik'; m.elAciA = derece(66); m.elAciB = derece(-40); insanCiz(g, BB, a, t); kolsuz(g, AG, m, t); gelin(g, b, t); kollar(g, AG, m, t); }, AKS); kalpUcus(ctx, t, 740, 700, 6, s, 170, 300);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 11. "Sadece sen yuvanı kurdun."  (yeni evlerine yerleşen çift)
  plan(33.6, 36.06, KM(540, 1020, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    salonM(ctx, t); const k = gc(t, 34.0, 34.9), e = Math.sin(t * 1.3); isikli(ctx, g => { salonKanepe(g); kutuG(g, 160, 1500, 1.0, 1); golge(g, 380, 1524, 150, 0.3); golge(g, 660, 1524, 150, 0.3); const a = dur(660, 1518, 100, t, 0.3), b = dur(390, 1520, 96, t, 1.4); yuz(a, 'mutlu', [-0.5, 0], 0.6, 0, 0.9); yuz(b, 'mutlu', [0.5, 0], 0.7, 0, 1); a.basEgim = -5 + e; b.basEgim = 6 + e; for (const p of [a, b]) nefes(p, t); const X = 526, Y = 1150 - 40 * k; a.elA = hedef(a, 1, X + 92, Y + 40); a.elB = [0.95, 2.7]; b.elB = hedef(b, 1, X - 92, Y + 40); b.elA = [-0.95, 2.7]; insanCiz(g, DE, a, t); insanCiz(g, KG, b, t); evMaket(g, X, Y + 84, 0.62, 0); for (const [p, K, s, H] of [[a, DE, -1, a.elA], [b, KG, 1, b.elB]]) elCiz(g, K, p.R, elYeri(p, H), s, 'acik', t, derece(s * 30)); kutuG(g, 950, 1540, 0.86, 0); saksi(g, 950, 1410, 0.5, 0); }, GUN); isikHale(ctx, 526, 1100, 260, 0.6 * k, '#ffe6a0'); kalpUcus(ctx, t, 526, 980, 6, k, 150, 330);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 12. "Gittiğin yerde, gittiğin yerin biriciği ol."  (kayınvalidesi ve kayınpederi kapıda karşılar)
  plan(36.06, 40.62, (u, t) => kamYol(t, [[35.6, 540, 1090, 1.0], [38.4, 540, 1080, 1.06], [41.0, 580, 1060, 1.16]]), (ctx, t) => {
    mahalleM(ctx, t); const k = yumusak(aralik(t, 36.0, 37.6)), s = gc(t, 37.9, 38.7), e = Math.sin(t * 1.4), x = kar(1010, 640, k), yur = 1 - gc(t, 37.2, 37.6); isikli(ctx, g => { golge(g, 330, 1486, 300, 0.3); golge(g, x, 1490, 130, 0.3); const a = dur(196, 1480, 94, t, 0.4), m = dur(430, 1482, 92, t, 1.5); yuz(a, 'mutlu', [0.6, 0], 0.6, 0, 0.8); a.basEgim = 4 + e; a.elA = [-0.95, 2.7]; a.elB = [0.1, 1.3]; a.elTipB = 'acik'; a.elAciB = derece(-60); yuz(m, s > 0.4 ? 'mutlu' : 'acik', [0.8, 0], 0.7, 0, 0.95); m.basEgim = kar(3, 9, s); for (const p of [a, m]) nefes(p, t); insanCiz(g, KP_, a, t);
      const b = dur(x, 1486 - 8 * Math.abs(Math.sin(t * 6)) * yur, 92, t, 1.1); yuz(b, s > 0.4 ? 'mutlu' : 'acik', [-0.8, 0], 0.7, 0, 0.9); b.basEgim = kar(-2, -9, s); b.elA = ara([-0.3, 1.8], [-1.1, 1.6], s); b.elB = [0.5, 1.9]; b.elTipA = b.elTipB = 'acik'; b.elAciA = derece(-20); b.elAciB = derece(-30); nefes(b, t); m.elA = [-0.95, 2.5]; m.elB = ara([1.5, 1.0], [1.45, 1.5], s); m.elTipB = 'acik'; m.elAciB = derece(24); kolsuz(g, KY, m, t); insanCiz(g, KG, b, t); demetG(g, x + 40, 1130 + 4 * e, 0.72, t); kollar(g, KY, m, t); }, GUN); isikHale(ctx, x, 1080, 330, 0.6 * gc(t, 38.8, 39.8), '#fff0b0'); isikTane(ctx, t, x, 1280, 16, 700, 200, gc(t, 38.8, 39.8)); kalpUcus(ctx, t, 540, 780, 6, s, 230, 330);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 13. "Ama gittiğin yerin biriciği olmanın yolu da orayı biricik kabul etmektir."  (sevgiyle kurulan sofra)
  plan(40.62, 45.9, (u, t) => kamYol(t, [[40.2, 540, 1000, 1.0], [43.0, 560, 1000, 1.04], [46.4, 560, 990, 1.12]]), (ctx, t) => {
    mutfakM(ctx, t); const k = yumusak(aralik(t, 40.6, 42.4)), s = gc(t, 43.2, 44.0), e = Math.sin(t * 1.2); isikHale(ctx, 540, 1100, 620, 0.35 + 0.3 * s, '#ffe9b8'); isikli(ctx, g => { const a = bust(210, 850, 106, t, 0.4), m = bust(500, 866, 104, t, 1.7), b = bust(kar(1010, 830, k), 800, 108, t, 1.1); yuz(a, s > 0.5 ? 'mutlu' : 'acik', [0.8, 0], 0.6, 0, 0.8); yuz(m, s > 0.5 ? 'mutlu' : 'acik', [0.8, -0.2], 0.6, 0, 0.9); a.basEgim = 4 + e; m.basEgim = kar(3, 8, s) + e; el(a, [-0.5, 2.0], [0.5, 2.0], 30, -30); el(m, [-0.4, 2.0], [0.4, 2.0], 30, -30); yuz(b, s > 0.5 ? 'mutlu' : 'acik', [-0.7, 0.4 * (1 - s)], 0.7, 0, 1); b.basEgim = kar(-3, -9, s); for (const p of [a, m, b]) nefes(p, t); insanCiz(g, KP_, a, t); insanCiz(g, KY, m, t); b.elA = [-0.75, 1.95]; b.elB = [0.5, 2.0]; b.elTipA = b.elTipB = 'acik'; b.elAciA = derece(80); b.elAciB = derece(-80); insanCiz(g, KG, b, t); sofraM(g, 1290, t); tepsiG(g, b.x - 20, 1140 + 2 * e, 0.86, t); for (const [h, q] of [[b.elA, -1], [b.elB, 1]]) elCiz(g, KG, 108, elYeri(b, h), q, 'yumruk', t, 0); }, GUN); kalpUcus(ctx, t, 640, 780, 8, s, 330, 330); isikTane(ctx, t, 540, 1220, 18, 640, 420, s);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 14. "Başka bir yuvan yok senin."  (gece, ışığı yanan pencere)
  plan(45.9, 47.4, (u, t) => kamYol(t, [[45.4, 640, 1000, 1.0], [47.9, 740, 960, 1.3]]), (ctx, t) => {
    mahalleM(ctx, t); ortuRenk(ctx, '#4a568e', 0.9); const { x, y, w, h } = MC; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = gradD(ctx, y, y + h, [[0, '#ffdf9a'], [1, '#ffbf72']]); ctx.fillRect(x, y, w, h); isikli(ctx, g => { const a = bust(x + 196, y + 92, 58, t, 0.4), b = bust(x + 100, y + 104, 56, t, 1.6); yuz(a, 'mutlu', [0, 0], 0.6, 0, 0.9); yuz(b, 'mutlu', [0, 0], 0.6, 0, 0.95); a.basEgim = -8; b.basEgim = 8; el(a, [-0.5, 1.9], [0.5, 1.9], 20, -20); el(b, [-0.4, 1.9], [0.4, 1.9], 20, -20); insanCiz(g, DE, a, t); insanCiz(g, KG, b, t); }, GUN); ctx.restore(); ctx.strokeStyle = '#fff6e6'; ctx.lineWidth = 12; ctx.strokeRect(x, y, w, h); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke(); ciceklikM(ctx, t); isikHale(ctx, x + w / 2, y + h / 2, 460, 0.6, '#ffc878'); yildizlar(ctx, t, -100, 20, 560, 560, 40, 5, 0.9);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 15. "Dinin ve namusun tehlikeye girmedikçe"  (baba öğüdünü sürdürür)
  plan(47.4, 50.9, (u, t) => kamYol(t, [[47.0, 540, 980, 1.02], [51.4, 520, 950, 1.14]]), (ctx, t) => {
    mahB(ctx, t, 1.16); const k = gc(t, 47.6, 48.3), q = gc(t, 49.2, 49.8); isikli(ctx, g => { const a = bust(450, 750, 140, t, 0.4), b = arkaKisi(g, GL, { x: 900, zemin: 1790, R: 128, faz: 0, har: 0, egim: -1, basEgim: -5 + Math.sin(t * 0.8), elA: [-0.7, 2.4], elB: [0.9, 2.7] }, t); yuz(a, 'acik', [0.7, 0.1], 0.6, 0.25 * q, 0.3); a.agiz = soz(t, SOZ, { acik: 0, gulum: 0.4 }); a.basEgim = 4 + 1.8 * Math.sin(t * 1.3); a.don = 0.2; a.elA = ara([-0.95, 2.6], [0.0, 1.28], k); a.elTipA = 'acik'; a.elAciA = derece(62 * k); a.elB = ara([0.95, 2.6], [1.12, 0.75], q); a.elTipB = q > 0.3 ? 'acik' : 'yumruk'; a.elAciB = derece(12 + 6 * Math.sin(t * 4) * q); nefes(a, t); insanCiz(g, BB, a, t); }, AKS);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 16. "her şeye göğüs ger."  (fırtınada tek şemsiye altında, birbirine yaslanan çift)
  plan(50.9, 52.86, (u, t) => kamYol(t, [[50.5, 540, 1060, 1.02], [53.3, 540, 1050, 1.12]]), (ctx, t) => {
    parkYolu(ctx, t, 0); ortuRenk(ctx, '#6a7898', 0.85); const e = Math.sin(t * 2.1); yagmur(ctx, t, 130, 0.75); isikHale(ctx, 540, 1100, 420, 0.4, '#ffe2a8'); isikli(ctx, g => { golge(g, 540, 1500, 250, 0.34); const f = Math.abs(Math.sin(t * 4.5)) * 6, a = dur(640, 1494 - f, 100, t, 0.3), b = dur(450, 1496 - 6 + f, 96, t, 1.4); yuz(a, 'acik', [-0.3, 0], 0.5, 0.1, 0.6); yuz(b, 'mutlu', [0.3, 0], 0.6, 0, 0.8); a.basEgim = -6 + e; b.basEgim = 9 + e; a.egim = -2; b.egim = 3; a.elA = [-0.78, 0.92]; a.elB = [0.95, 2.6]; b.elB = hedef(b, 1, 560, 1190); b.elA = [-0.4, 1.7]; b.elTipA = 'acik'; b.elAciA = derece(40); insanCiz(g, DE, a, t); insanCiz(g, KG, b, t); const [X, Y] = elYeri(a, a.elA); semsiyeG(g, X, Y, 1.0, derece(-4 + 2.5 * e)); elCiz(g, DE, 100, [X, Y], -1, 'yumruk', t, 0); }, GUN); yagmur(ctx, t + 3, 46, 0.45, { tohum: 11 });
  }, { ton: ['#8f9ad0', 0.12], gec: { tip: 'sis', s: 0.6 } }),
  // 17. "Demedim: 'Beğenmezsen geri gel.'"  (gözü yaşlı ama gülümseyen baba, kızına sarılır)
  plan(52.86, 55.3, (u, t) => kamYol(t, [[52.4, 540, 990, 1.04], [55.8, 500, 960, 1.16]]), (ctx, t) => {
    mahB(ctx, t, 1.12); const h = gc(t, 52.9, 53.3) * (1 - gc(t, 54.0, 54.5)), k = gc(t, 54.0, 54.6); isikli(ctx, g => { const a = bust(370, 760, 134, t, 0.4), b = bust(kar(770, 690, k), 850, 118, t, 1.3); yuz(a, k > 0.5 ? 'kapali' : 'acik', [0.7, 0.2], 0.6, -0.45, 0.4); a.agiz = soz(t, SOZ, { acik: 0, gulum: 0.5 }); a.basEgim = 6 + 4 * Math.sin(t * 4.4) * h; a.don = 0.2; yuz(b, k > 0.4 ? 'mutlu' : 'acik', [-0.7, -0.4], 0.7, -0.3, kar(0.3, 0.7, k)); b.basEgim = kar(-5, -11, k); b.elA = [-0.45, 1.95]; b.elB = [0.4, 1.95]; b.elTipA = b.elTipB = 'acik'; b.elAciA = derece(40); b.elAciB = derece(-40); nefes(a, t); nefes(b, t); a.elA = ara([-0.95, 2.6], [0.0, 1.3], k); a.elTipA = a.elTipB = 'acik'; a.elAciA = derece(62 * k); a.elB = ara(ara([0.95, 2.6], [1.3, 0.85], h), [1.75, 1.75], k); a.elAciB = derece(kar(10 + 8 * Math.sin(t * 4.4) * h, 40, k)); kolsuz(g, BB, a, t); gelin(g, b, t); kollar(g, BB, a, t); gozYasi(g, BB, a, 1, aralik(t, 53.5, 55.0), 0.9); }, AKS); isikHale(ctx, 540, 1000, 420, 0.4 * k, '#ffe6b0');
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // kapanış: gün batımında baba, anne, gelin ve damat
  plan(55.3, 61.7, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -14 }), (ctx, t) => {
    tepeM(ctx, t, 1); const e = Math.sin(t * 1.3); isikHale(ctx, 540, 1240, 480, 0.45, '#ffe2a8'); isikli(ctx, g => { golge(g, 460, 1694, 400, 0.26); const L = [[DM, 736, 1684, 98, 1.6, -1], [AG, 164, 1688, 92, 1.1, 1], [BB, 350, 1692, 100, 0.3, 1], [GL, 546, 1696, 95, 0.8, -1]].map(([K, x, z, R, f, q]) => { const p = dur(x, z, R, t, f); yuz(p, Math.sin(t * 0.8 + f) > -0.5 ? 'mutlu' : 'acik', [0.3 * q, 0], 0.6, 0, 0.95); p.basEgim = q * (4 + e); nefes(p, t); return [K, p]; }); const [d, m, a, b] = L.map(q => q[1]); d.elB = [0.95, 2.7]; d.elA = hedef(d, 1, 646, 1400); m.elA = [-0.95, 2.6]; m.elB = hedef(m, 1, 256, 1410); a.elA = hedef(a, 1, 258, 1408); a.elB = hedef(a, 1, 446, 1404); b.elA = hedef(b, 1, 450, 1402); b.elB = [0.4, 1.85]; for (const [K, p] of L) K === GL ? gelin(g, p, t) : insanCiz(g, K, p, t); demetG(g, 590, 1300, 0.76, t); }, AKS); kalpUcus(ctx, t, 440, 1060, 7, 0.8, 330, 300);
  }, { ton: 0, gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { havadaToz(ctx, t, 26, 0.7, '#ffe6b0'); yaprakYagmuru(ctx, t, 14); } }),
];


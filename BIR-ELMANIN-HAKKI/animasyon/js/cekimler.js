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

// yatağın başında bekleyen yakın: önce umutla bakar, sonra başını öne eğer (v)
function ayakta(g, K, x, z, R, t, faz, v, yon = -1) { golge(g, x, z + 4, R * 1.7, 0.4); const p = dur(x, z, R, t, faz, K.cocuk || 1); yuz(p, v > 0.6 ? 'kapali' : 'acik', [yon * 0.7, 0.6], 0.7 + 0.25 * v, 0, 0.1 - 0.3 * v); p.don = yon * 0.35; p.basEgim = yon * (4 + 6 * v); el(p, [-0.34, 1.9], [0.34, 1.9], 46, -46); nefes(p, t); insanCiz(g, K, p, t); return p; }

const BASLIK = { satir: [['Bir Elmanın', 122], ['Hakkı', 180, 1]], y: 150, son: 2.4 };
const KAP = { t0: 59.5, y: 290, satir: [['Helalin peşinde', 104], ['olanlar burada', 120, 1]], ren: ['#ff8a92', '#e04a66'], el: 'gencE' };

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
const Kge = KARAKTER.gencE, Kpi = KARAKTER.pirE, Kkz = KARAKTER.kizE, Kim = KARAKTER.imamE, Kfa = KARAKTER.fisA, Kfb = KARAKTER.fisB;
const S_G = [[4.68, 5.94], [9.94, 13.06], [17.38, 17.88], [18.5, 18.82], [21.36, 22.66], [25.04, 26.02], [31.7, 33.84], [34.34, 34.6], [43.74, 46.62], [46.72, 48.42], [48.64, 51.1], [51.36, 52.5]], S_H = [[13.7, 16.34], [23.3, 23.66], [24.3, 25.0], [26.46, 28.86], [28.98, 30.4], [30.54, 31.3], [33.94, 34.2], [42.32, 43.1], [52.96, 54.9], [55.3, 57.1], [57.2, 58.9]];
// yandan yürüyüş
const yuruE = (g, K, x, z, R, t, h, o = {}) => { golge(g, x, z + 4, R * 1.5, 0.32); yanKisi(g, K, Object.assign({ x, zemin: z, R, yon: 1, faz: t * h, har: 0.8, bak: [0.5, 0], basEgim: 2 }, o), t); };
// ak saçlı, ayakta, asalı ihtiyar
const pirD = (g, x, z, R, t, f, fn) => { asaE(g, x + 1.32 * R, z, 4.6 * R); return kisiG(g, Kpi, x, z, R, t, f, p => { p.elB = [1.3, 2.0]; p.elTipB = 'yumruk'; fn && fn(p); }); };
// örtülü bir gölge (görülmeden anlatılan kız)
const golgeKiz = (ctx, t, x, z, R, a, renk = '#8a6a9a') => gorun(ctx, a, c => siluetE(c, g => { const p = dur(x, z, R, t, 0.6); p.elA = [-0.3, 1.9]; p.elB = [0.3, 1.9]; p.basEgim = 5 + Math.sin(t); insanCiz(g, Kkz, p, t); }, renk, 1));
const kizD = (g, x, z, R, t, f, fn) => kisiG(g, Kkz, x, z, R, t, f, p => { p.elA = [-0.3, 1.85]; p.elB = [0.3, 1.85]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(34); p.elAciB = derece(-34); fn && fn(p); });

const CEKIMLER = [
  // 1. "Şimdi bir gün adamın bir tanesi tam derenin kenarında yürürken bir elma buluyor."
  plan(0, 3.1, (u, t) => kamYol(t, [[-0.3, 480, 1130, 1.0], [2.0, 540, 1130, 1.05], [3.5, 660, 1180, 1.22]]), (ctx, t) => {
    dereE(ctx, t); const k = aralik(t, 0.6, 3.1), X = kar(1240, 760, yumusak(k)), Y = 1350 + 7 * Math.sin(t * 3), dur1 = gc(t, 2.0, 2.4), x = kar(150, 520, yumusak(aralik(t, -0.5, 2.4))); isikli(ctx, g => { g.save(); g.beginPath(); g.rect(-400, 1200, 1900, Y + 26 - 1200); g.clip(); elmaE(g, X, Y, 0.74, 0, 0.2 * Math.sin(t * 2.2)); g.restore(); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 5; g.beginPath(); g.ellipse(X, Y + 26, 62 + 5 * Math.sin(t * 5), 13, 0, 0, 7); g.stroke(); yuruE(g, Kge, x, 1672, 104, t, 5.4 * (1 - dur1) + 0.001, { har: 0.8 * (1 - dur1), bak: [0.6, 0.6 * dur1], basEgim: 3 + 8 * dur1, mutlu: dur1 < 0.5, elOn: dur1 > 0.05 ? ara([0.9, 1.9], [1.5, 1.2], dur1) : undefined }); }, GUN);
  }, { on: HAVA_G }),
  // 2. "Bir ısırık atıyor; atar atmaz:"
  plan(3.1, 4.42, KM(540, 960, 1.1, 960, { zoom: 0.05 }), (ctx, t) => {
    dereBul(ctx, t, 6, 560, 980, 1.12); const k = gc(t, 3.1, 3.45) * (1 - gc(t, 3.8, 4.1)), w = gc(t, 4.0, 4.3); isikli(ctx, g => { bustG(g, Kge, 540, 830, 146, t, 0.4, p => { yuz(p, w > 0.5 ? 'acik' : 'mutlu', [0, 0.3], 0.6, 0, w > 0.5 ? 0.1 : 0.7); p.basEgim = 4 * k; p.elB = ara([0.7, 0.9], [0.5, -0.42], k); if (k < 0.7 && !w) p.agiz = { acik: 0.5 + 0.4 * Math.sin(t * 22), gulum: 0.4 }; p.sonEl = p.elB; }); const p = bust(540, 830, 146, t, 0.4); const h = ara([0.7, 0.9], [0.5, -0.42], k), [X, Y] = elYeri(p, h); elmaE(g, X - 8, Y - 24, 0.96, t > 3.55 ? 1 : 0, -0.1 + Math.PI * (k > 0.5 ? 1 : 0) * 0); elCiz(g, Kge, 146, [X, Y + 10], 1, 'yumruk', t, 0); }, GUN);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 3. "'Ya bu elma kimin? Ben haram mı yedim?'"
  plan(4.42, 6.14, (u, t) => kamYol(t, [[4.0, 540, 960, 1.14], [6.5, 540, 940, 1.24]]), (ctx, t) => {
    dereBul(ctx, t, 6, 560, 980, 1.12); const h = gc(t, 5.2, 5.6); isikli(ctx, g => { const p = bustG(g, Kge, 540, 830, 146, t, 0.4, p => { yuz(p, 'genis', [0.4, 0.5], 0.9, -0.8, -0.4); kon(p, t, S_G, -0.5); p.basEgim = 4 + 2 * Math.sin(t * 2.4); p.elB = [0.72, 0.95]; p.elA = ara([-0.95, 2.6], [-0.92, -1.5], h); p.elTipA = 'acik'; p.elAciA = derece(34 * h); }); eldeElma(g, Kge, p, p.elB, 0.98, 1, t, 0.05 * Math.sin(t * 6)); }, GUN);
  }, { gec: { tip: 'sis', s: 0.4 }, on: HAVA_G }),
  // 4. "Dereyi takip ediyor."
  plan(6.14, 6.84, KM(600, 1130, 1.04, 960, { zoom: 0.03, dx: 40 }), (ctx, t) => {
    dereE(ctx, t); isikli(ctx, g => { const x = kar(240, 760, aralik(t, 5.6, 7.3)); yuruE(g, Kge, x, 1672, 104, t, 7.4, { har: 0.9, egim: 5, kasK: 0.4, agizG: -0.2, elOn: [1.1, 1.3] }); elmaE(g, x + 120, 1672 - 610 + 128, 0.62, 1, 0.1); }, GUN);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 5. "Bakıyor, orada pîr-i fânî, yaşlı bir adam."  (elma bahçesi ve elma toplayan ihtiyar)
  plan(6.84, 8.92, (u, t) => kamYol(t, [[6.4, 540, 1040, 1.0], [9.3, 620, 1060, 1.1]]), (ctx, t) => {
    bahceE(ctx, t); const k = gc(t, 7.4, 8.0) * (1 - gc(t, 8.2, 8.7)); isikli(ctx, g => { sepetE(g, 880, 1600, 1.1); golge(g, 640, 1574, 160, 0.3); const p = dur(640, 1570, 98, t, 0.5); yuz(p, 'mutlu', [0.2, -0.4], 0.6, 0, 0.7); p.basEgim = -4 + 2 * Math.sin(t); p.elA = [-0.6, 1.8]; p.elB = ara([1.2, 0.4], [1.35, -1.5], k); nefes(p, t); insanCiz(g, Kpi, p, t); const [X, Y] = elYeri(p, p.elB); elmaE(g, X, Y - 22, 0.62, 0, 0.1); elCiz(g, Kpi, 98, [X, Y + 4], 1, 'yumruk', t, 0); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 6. "Adama yanaşıyor: 'Akarsudan elma geldi, ben de ısırdım bilmeden. Elma da senindir, hakkını helal et.'"
  plan(8.92, 13.36, (u, t) => kamYol(t, [[8.5, 540, 1080, 1.0], [10.6, 480, 1040, 1.1], [13.8, 460, 1020, 1.2]]), (ctx, t) => {
    bahceE(ctx, t); const k = gc(t, 10.2, 10.6), h = gc(t, 11.9, 12.4); isikli(ctx, g => { sepetE(g, 960, 1620, 1.0); pirD(g, 760, 1580, 102, t, 1.4, p => { yuz(p, h > 0.5 ? 'yari' : 'acik', [-0.7, 0.2 * k], 0.6, 0.2, 0.1); p.basEgim = -4 + 1.4 * Math.sin(t); p.elA = [-0.6, 1.7]; }); const p = kisiG(g, Kge, 330, 1576, 102, t, 0.4, p => { yuz(p, 'acik', [0.7, -0.1], 0.7, -0.7, 0); kon(p, t, S_G, 0); p.basEgim = 5 + 2 * Math.sin(t * 1.7) + 4 * h; p.elB = ara([0.5, 1.7], [1.5, 0.85], k); if (h > 0) kalpEl(p, h); }); eldeElma(g, Kge, p, p.elB, 0.78, 1, t, 0.04 * Math.sin(t * 4)); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 7. "Demiş ki: 'Ben bunu kolay helal etmem. Bilmem kaç ay hizmetimde çalışacaksın.'"
  plan(13.36, 16.42, (u, t) => kamYol(t, [[13.0, 600, 980, 1.06], [16.8, 640, 950, 1.18]]), (ctx, t) => {
    bahceBul(ctx, t, 6, 600, 1040, 1.12); const k = gc(t, 13.6, 14.0) * (1 - gc(t, 14.6, 14.9)), h = gc(t, 14.8, 15.2); isikli(ctx, g => { bustG(g, Kge, 256, 880, 118, t, 0.4, p => { yuz(p, 'acik', [0.8, -0.3], 0.8, -0.6, -0.3); p.basEgim = -4; p.elB = [0.5, 1.9]; p.elA = [-0.5, 1.9]; }); bustG(g, Kpi, 730, 810, 138, t, 1.3, p => { yuz(p, 'acik', [-0.7, 0.1], 0.6, 0.55, 0); kon(p, t, S_H, 0); p.basEgim = -4 + 4 * Math.sin(t * 5) * k; p.don = -0.2; p.elA = ara(ara([-0.6, 2.2], [-1.75, -0.2 + 0.07 * Math.sin(t * 8)], k), [-1.8, 1.0], h); p.elTipA = h > 0.5 ? 'acik' : 'isaret'; p.elAciA = derece(-30 * h); }); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 8. "Allah Allah! Adam 'Yapma, etme' diyor ama sonunda 'Tamam' diyor."
  plan(16.42, 19.1, (u, t) => kamYol(t, [[16.0, 520, 970, 1.06], [18.2, 420, 950, 1.16], [19.5, 410, 950, 1.18]]), (ctx, t) => {
    bahceBul(ctx, t, 6, 500, 1040, 1.12); const k = gc(t, 16.7, 17.1) * (1 - gc(t, 18.0, 18.4)), h = gc(t, 18.3, 18.7); isikli(ctx, g => { bustG(g, Kpi, 850, 870, 120, t, 1.3, p => { yuz(p, 'yari', [-0.8, 0], 0.6, 0.4, 0); p.basEgim = -3 + 3 * Math.sin(t * 5) * k; p.elA = [-0.6, 2.1]; }); bustG(g, Kge, 380, 820, 138, t, 0.4, p => { yuz(p, h > 0.6 ? 'kapali' : 'acik', [0.7, 0], 0.7, -0.8, kar(-0.3, 0.3, h)); kon(p, t, S_G, kar(-0.3, 0.35, h)); p.basEgim = 4 + 3 * Math.sin(t * 3) * k + 6 * h; acEl(p, k, -0.3); if (h > 0.01) kalpEl(p, h); }); }, GUN);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 9. "Mühlet doluyor."  (baharda bahçeyi çapalayan genç)
  plan(19.1, 19.92, KM(540, 1060, 1.02, 960, { zoom: 0.03 }), (ctx, t) => {
    bahceE(ctx, t, 1); const q = Math.sin(t * 7), a = kar(-0.9, 0.15, 0.5 + 0.5 * q); isikli(ctx, g => { golge(g, 470, 1580, 170, 0.3); const p = dur(470, 1576, 104, t, 0.4); yuz(p, 'mutlu', [0.3, 0.6], 0.5, 0, 0.5); p.basEgim = 8 + 3 * q; p.egim = 5 + 4 * q; p.elA = [0.5, 1.4 - 0.5 * (1 - (0.5 + 0.5 * q))]; p.elB = [1.25, 1.75 - 0.9 * (1 - (0.5 + 0.5 * q))]; kolsuz(g, Kge, p, t); const [X, Y] = elYeri(p, p.elB); capaE(g, X, Y + 40, a, 1.0); kollar(g, Kge, p, t); }, GUN); yaprakYagmuru(ctx, t, 26);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 10. "Gidiyor adamın yanına: 'Artık hakkını helal etsen de ben gitsem.'"
  plan(19.92, 22.7, (u, t) => kamYol(t, [[19.5, 540, 1080, 1.0], [21.4, 500, 1050, 1.08], [23.1, 470, 1030, 1.16]]), (ctx, t) => {
    bahceE(ctx, t); const x = kar(120, 330, yumusak(aralik(t, 19.6, 21.0))), b = 9 * Math.abs(Math.sin(t * 6)) * (1 - gc(t, 20.7, 21.0)), k = gc(t, 21.2, 21.7); isikli(ctx, g => { pirD(g, 770, 1580, 102, t, 1.4, p => { yuz(p, 'acik', [-0.7, 0], 0.6, 0.2, 0.2); p.basEgim = -4; p.elA = [-0.6, 1.7]; }); sepetE(g, 540, 1660, 0.94); kisiG(g, Kge, x, 1576 - b, 102, t, 0.4, p => { yuz(p, 'acik', [0.7, 0], 0.7, -0.4, 0.4); kon(p, t, S_G, 0.4); p.basEgim = 5 + 2 * Math.sin(t * 1.7); acEl(p, k * 0.9, -0.2); }); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 11. "Adam 'Olmaz' diyor, 'sana bir şartım daha var.' 'E ne yapayım başka, söyle!'"
  plan(22.7, 26.44, (u, t) => kamYol(t, [[22.3, 620, 980, 1.06], [24.6, 640, 960, 1.14], [25.4, 480, 960, 1.1], [26.8, 460, 960, 1.12]]), (ctx, t) => {
    bahceBul(ctx, t, 6, 560, 1040, 1.12); const k = gc(t, 24.1, 24.5) * (1 - gc(t, 25.0, 25.3)), h = gc(t, 25.0, 25.35), n = gc(t, 22.9, 23.2) * (1 - gc(t, 23.8, 24.1)); isikli(ctx, g => { bustG(g, Kpi, 760, 830, 132, t, 1.3, p => { yuz(p, 'acik', [-0.7, 0], 0.6, 0.45, 0.1); kon(p, t, S_H, 0.1); p.basEgim = -3 + 7 * Math.sin(t * 6) * n; p.don = -0.2; p.elA = ara([-0.6, 2.1], [-1.7, -0.15], k); p.elTipA = k > 0.4 ? 'isaret' : 'yumruk'; }); bustG(g, Kge, 290, 850, 126, t, 0.4, p => { yuz(p, 'acik', [0.7, -0.1], 0.8, -0.6, -0.2); kon(p, t, S_G, -0.1); p.basEgim = 3 + 2 * Math.sin(t * 2); acEl(p, h, -0.3); }); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 12. "'Benim bir kızım var: kördür, sağırdır, topaldır.'"
  plan(26.44, 28.96, (u, t) => kamYol(t, [[26.0, 540, 960, 1.0], [29.4, 540, 930, 1.05]]), (ctx, t) => {
    bahceBul(ctx, t, 6, 540, 1040, 1.08); const k = gc(t, 26.6, 27.0); isikli(ctx, g => { bustG(g, Kge, 240, 1010, 112, t, 0.4, p => { yuz(p, 'genis', [0.6, -0.7], 0.8, -0.7, -0.4); p.basEgim = -4; p.elA = [-0.5, 1.9]; p.elB = [0.5, 1.9]; }); bustG(g, Kpi, 800, 980, 122, t, 1.3, p => { yuz(p, 'acik', [-0.6, -0.1], 0.6, 0, 0); kon(p, t, S_H, 0); p.basEgim = -5 + 1.6 * Math.sin(t * 1.6); p.elA = [-0.95, 0.9 + 0.06 * Math.sin(t * 4)]; p.elTipA = 'acik'; }); }, GUN); dusBalon(ctx, 510, 440, 380, 262, 690, 760, k, g => golgeKiz(g, t, 0, 236, 58, 1)); for (const [i, a, X, Y] of [[0, 27.5, 262, 470], [1, 27.88, 748, 400], [2, 28.42, 740, 540]]) simgeE(ctx, X, Y, 58, i, gc(t, a, a + 0.25), gc(t, a + 0.15, a + 0.45));
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 13. "'Onunla evlendiğin anda bu işi çözerim, sana hakkımı helal ederim.'"
  plan(28.96, 31.54, (u, t) => kamYol(t, [[28.6, 620, 980, 1.06], [31.9, 640, 960, 1.16]]), (ctx, t) => {
    bahceBul(ctx, t, 6, 600, 1040, 1.12); const k = gc(t, 29.2, 29.6), h = gc(t, 30.4, 30.8); isikli(ctx, g => { bustG(g, Kge, 260, 880, 118, t, 0.4, p => { yuz(p, 'genis', [0.8, -0.2], 0.8, -0.7, -0.4); p.basEgim = -3; }); const p = bustG(g, Kpi, 740, 815, 136, t, 1.3, p => { yuz(p, 'acik', [-0.7, 0], 0.6, 0.15, 0.4); kon(p, t, S_H, 0.4); p.basEgim = -4 + 1.8 * Math.sin(t * 1.8); p.elA = ara([-0.6, 2.1], [-1.5, 0.95], k); p.elTipA = 'acik'; p.elAciA = derece(-20 * k); }); const [X, Y] = elYeri(p, p.elA); gorun(g, h, g => elmaE(g, X - 4, Y - 60, 0.9, 1, 0.06 * Math.sin(t * 3))); }, GUN);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  // 14. "'Yapma, etme! Bak, bir elmanın ısırığı bu…' 'Olmaz.' 'Tamam' diyor."
  plan(31.54, 34.78, (u, t) => kamYol(t, [[31.1, 540, 1060, 1.02], [33.6, 520, 1030, 1.12], [35.2, 480, 1020, 1.16]]), (ctx, t) => {
    bahceE(ctx, t); const k = gc(t, 31.7, 32.1) * (1 - gc(t, 34.2, 34.5)), n = gc(t, 33.8, 34.0) * (1 - gc(t, 34.3, 34.5)), h = gc(t, 34.25, 34.55); isikli(ctx, g => { pirD(g, 780, 1580, 102, t, 1.4, p => { yuz(p, 'yari', [-0.7, 0], 0.6, 0.3, 0); kon(p, t, S_H, 0); p.basEgim = -4 + 8 * Math.sin(t * 9) * n; p.elA = [-0.6, 1.7]; }); const p = kisiG(g, Kge, 320, 1576, 102, t, 0.4, p => { yuz(p, h > 0.6 ? 'kapali' : 'genis', [0.7, 0], 0.8, -0.8, kar(-0.4, 0.1, h)); kon(p, t, S_G, kar(-0.4, 0.1, h)); p.basEgim = 4 + 3 * Math.sin(t * 4) * k + 7 * h; p.elB = ara([0.6, 1.7], [1.3, 0.35], k); p.elA = ara([-0.95, 2.6], [-1.7, 1.3], k); p.elTipA = 'acik'; p.elAciA = derece(-30 * k); if (h > 0) kalpEl(p, h); }); eldeElma(g, Kge, p, p.elB, 0.82, 1, t, 0.08 * Math.sin(t * 8) * k); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 15. "Adam, kadını görmeden nikâhlanıyor."  (perdenin ardındaki gölge)
  plan(34.78, 36.94, (u, t) => kamYol(t, [[34.4, 540, 1080, 1.0], [37.3, 560, 1070, 1.08]]), (ctx, t) => {
    nikahE(ctx, t); golgePerde(ctx, t); isikli(ctx, g => { oturG(g, Kim, 540, 1520, 100, t, 0.9, p => { yuz(p, 'kapali', [0, 0], 0.5, 0, 0.3); avucAc(p); }); oturG(g, Kge, 256, 1640, 108, t, 0.4, p => { yuz(p, 'yari', [0.3, 0.7], 0.5, -0.5, 0.1); p.basEgim = 6; avucAc(p); }); oturG(g, Kpi, 838, 1640, 108, t, 1.4, p => { yuz(p, 'kapali', [0, 0], 0.5, 0, 0.6); p.basEgim = -4; avucAc(p); }); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 16. "Daha sonra tam odaya girecek, eşi orada… Girmesiyle çıkması bir oluyor."
  plan(36.94, 40.52, (u, t) => kamYol(t, [[36.5, 540, 1080, 1.0], [38.6, 540, 1040, 1.12], [40.9, 540, 1060, 1.06]]), (ctx, t) => {
    const ac = gc(t, 37.9, 38.7), gir = yumusak(aralik(t, 38.4, 39.05)), cik = yumusak(aralik(t, 39.15, 39.85)), ic = gir * (1 - cik); kapiOnuE(ctx, t, ac, c => { isikli(c, g => kizD(g, 640, 1290, 60, t, 0.8, p => yuz(p, 'yari', [-0.3, 0.6], 0.5, 0, 0.4)), AKS); });
    const z = kar(1600, 1330, ic), R = kar(112, 80, ic), b = 8 * Math.abs(Math.sin(t * 9)) * (gir > 0 && cik < 1 ? 1 : 0); isikli(ctx, g => { if (cik < 0.02) arkaDur(g, ARKA(Kge), kar(500, 480, gir), z - b, R, t, 0.3, { elB: ara([0.98, 2.9], [1.5, 0.9], gc(t, 37.4, 37.9) * (1 - gir)) }); else kisiG(g, Kge, kar(480, 440, cik), z - b, R, t, 0.4, p => { yuz(p, 'genis', [0.2, 0.4], 0.95, -0.7, -0.6); p.basEgim = 5; p.elA = [-1.5, 0.5]; p.elB = [1.5, 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-10); p.elAciB = derece(10); p.agiz = { acik: 0.4, sekil: 'O' }; }); }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 17. "O yaşlı adam, kızın babası soruyor: 'Ne oldu, niye çıktın?'"
  plan(40.52, 43.34, (u, t) => kamYol(t, [[40.1, 560, 1000, 1.02], [43.7, 600, 970, 1.12]]), (ctx, t) => {
    evBulE(ctx, t, 6, 540, 1000, 1.08); const k = gc(t, 42.1, 42.5); isikli(ctx, g => { bustG(g, Kge, 280, 860, 122, t, 0.4, p => { yuz(p, 'genis', [0.6, 0], 0.9, -0.8, -0.5); p.basEgim = 3 + 2 * Math.sin(t * 5); p.elA = [-0.95, 2.6]; p.elB = [0.5, 1.5]; p.elTipB = 'acik'; p.elAciB = derece(-20); }); bustG(g, Kpi, 760, 830, 134, t, 1.3, p => { yuz(p, 'acik', [-0.7, 0], 0.7, 0.4, 0.3); kon(p, t, S_H, 0.35); p.basEgim = -5 + 1.6 * Math.sin(t * 1.6); acEl(p, k * 0.95, -0.25); }); }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 18. "'Vallahi içerideki, anlattığın kız değil. Bir elma için başıma neler açtın!'"
  plan(43.34, 46.72, (u, t) => kamYol(t, [[42.9, 500, 990, 1.04], [45.0, 460, 960, 1.14], [47.1, 460, 960, 1.16]]), (ctx, t) => {
    evBulE(ctx, t, 6, 520, 1000, 1.1); const k = gc(t, 43.6, 44.0) * (1 - gc(t, 45.0, 45.3)), h = gc(t, 45.2, 45.6); isikli(ctx, g => { bustG(g, Kpi, 850, 880, 120, t, 1.3, p => { yuz(p, 'acik', [-0.8, 0], 0.6, 0.2, 0.6); p.basEgim = -4; p.elA = [-0.6, 2.1]; }); const p = bustG(g, Kge, 390, 830, 136, t, 0.4, p => { yuz(p, 'genis', [0.7, 0], 0.9, -0.8, -0.5); kon(p, t, S_G, -0.4); p.basEgim = 3 + 3.4 * Math.sin(t * 3.2); p.elA = ara([-0.95, 2.6], [-1.75, 0.2], k); p.elTipA = 'isaret'; p.elAciA = derece(-80 * k); p.elB = ara([0.95, 2.6], [1.2, 0.6], h); if (h > 0.3) { p.elTipB = 'yumruk'; } }); if (h > 0.05) gorun(g, h, g => eldeElma(g, Kge, p, p.elB, 0.9, 1, t, 0.1 * Math.sin(t * 9))); }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.5 }, on: HAVA_N }),
  // 19. "Bir de yanlış kızla evlenirsek bırakmazsın."
  plan(46.72, 48.62, KM(480, 960, 1.14, 960, { zoom: 0.05 }), (ctx, t) => {
    evBulE(ctx, t, 6, 520, 1000, 1.1); const k = gc(t, 46.8, 47.2); isikli(ctx, g => { bustG(g, Kpi, 860, 880, 120, t, 1.3, p => { yuz(p, 'mutlu', [-0.8, 0], 0.6, 0, 0.85); p.basEgim = -5 + Math.sin(t * 3); p.elA = [-0.6, 2.1]; }); bustG(g, Kge, 410, 850, 134, t, 0.4, p => { yuz(p, 'genis', [0.5, -0.2], 0.9, -0.9, -0.6); kon(p, t, S_G, -0.5); p.basEgim = 2 + 4 * Math.sin(t * 3); bas2(p, k, t); }); }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.4 }, on: HAVA_N }),
  // 20. "'Sen dedin ki: Kız kördür, kız sağırdır, kız topaldır.'"
  plan(48.62, 51.2, (u, t) => kamYol(t, [[48.2, 520, 950, 1.04], [51.6, 500, 930, 1.12]]), (ctx, t) => {
    evBulE(ctx, t, 6, 520, 1000, 1.1); isikli(ctx, g => { bustG(g, Kpi, 850, 890, 120, t, 1.3, p => { yuz(p, 'acik', [-0.8, 0], 0.6, 0.1, 0.7); p.basEgim = -4 + 3 * Math.sin(t * 4); p.elA = [-0.6, 2.1]; }); const v = Math.abs(Math.sin((t - 49.4) * 4.6)); bustG(g, Kge, 400, 860, 134, t, 0.4, p => { yuz(p, 'genis', [0.6, 0], 0.9, -0.5, -0.2); kon(p, t, S_G, -0.2); p.basEgim = 4 + 3 * v; p.elB = [1.15, 0.75 - 0.2 * v]; p.elTipB = 'acik'; p.elAciB = derece(16); p.elA = [-0.6, 1.7]; }); [[0, 49.5, 190], [1, 49.98, 400], [2, 50.6, 610]].forEach(([i, a, X]) => simgeE(g, X, 400 + 6 * Math.sin(t * 2 + i), 74, i, gc(t, a, a + 0.25), gc(t, a + 0.12, a + 0.4))); }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.5 }, on: HAVA_N }),
  // 21. "'Vallahi içerideki ay parçası!'"
  plan(51.2, 52.76, (u, t) => kamYol(t, [[50.8, 540, 1040, 1.04], [53.2, 540, 990, 1.16]]), (ctx, t) => {
    odaU(ctx, t); const k = gc(t, 51.4, 52.0); isikHale(ctx, 530, 900, 520, 0.5 + 0.3 * k, '#dfe8ff'); isikli(ctx, g => kizD(g, 530, 1560, 112, t, 0.8, p => { yuz(p, 'yari', [-0.2, 0.7], 0.5, 0, 0.55); p.basEgim = 6 + 1.4 * Math.sin(t); }), { sol: false, a: 0.2, b: 0.14, isik: '#e8eeff', golge: '#2a2450' }); isikHale(ctx, 530, 810, 300, 0.4 * k, '#eef2ff'); isikTane(ctx, t, 530, 1300, 16, 900, 230, 0.4 + 0.6 * k, '#eaf0ff');
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 22. "Diyor ki: 'Ben dedim ki, kızım kördür: harama bakmamış.'"
  plan(52.76, 55.3, (u, t) => kamYol(t, [[52.4, 560, 960, 1.02], [55.7, 540, 930, 1.08]]), (ctx, t) => {
    evBulE(ctx, t, 6, 540, 1000, 1.06); const k = gc(t, 53.5, 53.95), h = gc(t, 54.4, 54.8); isikli(ctx, g => { bustG(g, Kge, 250, 990, 112, t, 0.4, p => { yuz(p, h > 0.4 ? 'genis' : 'acik', [0.7, -0.4], 0.8, -0.4, kar(-0.2, 0.3, h)); p.basEgim = 2; p.elA = [-0.95, 2.6]; }); bustG(g, Kpi, 800, 960, 126, t, 1.3, p => { yuz(p, 'acik', [-0.6, 0], 0.6, 0, 0.7); kon(p, t, S_H, 0.7); p.basEgim = -4 + 2 * Math.sin(t * 1.6); kalpEl(p, gc(t, 53.0, 53.4)); }); }, GEC); vinyet(ctx, 530, 440, 262, k, c => { c.save(); c.scale(0.9, 0.9); c.translate(-540, -1040); bahceE(c, t, 1); c.restore(); const p = bust(0, 110, 112, t, 0.6); yuz(p, 'kapali', [0, 0.8], 0.4, 0, 0.6); p.basEgim = 8 + Math.sin(t); p.elA = [-0.3, 1.8]; p.elB = [0.3, 1.8]; insanCiz(c, Kkz, p, t); }); simgeE(ctx, 760, 590, 60, 0, k, 0);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 23. "'Kızım sağırdır: harama sağırdır.'"  (fısıltı ona ulaşmadan yaprağa döner)
  plan(55.3, 57.2, (u, t) => kamYol(t, [[54.9, 540, 1080, 1.0], [57.6, 600, 1070, 1.08]]), (ctx, t) => {
    bahceE(ctx, t, 1); isikHale(ctx, 780, 1160, 380, 0.5, '#fff2c8'); isikli(ctx, g => { kisiG(g, Kfb, 120, 1590, 94, t, 0.5, p => { yuz(p, 'yari', [0.8, 0], 0.5, 0.2, 0.2); p.basEgim = 8; p.elB = [0.7, -0.6]; p.elTipB = 'acik'; }); kisiG(g, Kfa, 300, 1600, 94, t, 1.2, p => { yuz(p, 'yari', [0.8, 0], 0.5, 0.2, 0.2); p.basEgim = -8; p.elA = [-0.4, 1.8]; }); kizD(g, 800, 1596, 104, t, 0.8, p => { yuz(p, 'kapali', [0, 0], 0.4, 0, 0.75); p.basEgim = 3 + Math.sin(t); }); }, GUN);
    for (let i = 0; i < 9; i++) { const v = (t * 0.42 + i / 9) % 1, X = 390 + 330 * v, Y = 1000 + 60 * Math.sin(i * 2.3) + 24 * Math.sin(t * 2 + i), a = Math.sin(Math.PI * v); if (v < 0.5) { ctx.save(); ctx.globalAlpha = a * 0.8; ctx.strokeStyle = '#6a5a88'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X - 26, Y); ctx.quadraticCurveTo(X - 13, Y - 18, X, Y); ctx.quadraticCurveTo(X + 13, Y + 18, X + 26, Y); ctx.stroke(); ctx.restore(); } else { ctx.save(); ctx.globalAlpha = a; tacYaprak(ctx, X, Y + 200 * (v - 0.5), 20, t + i, Math.sin(t * 2 + i), i % 2 ? '#ffc2cc' : '#fff0d8'); ctx.restore(); } }
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 24. "'Kızım topaldır: harama yürümemiş.'"  (iki yoldan aydınlık olanı seçer)
  plan(57.2, 59.0, (u, t) => kamYol(t, [[56.8, 520, 1080, 1.0], [59.4, 440, 1050, 1.12]]), (ctx, t) => {
    yolAyrimi(ctx, t); const v = yumusak(aralik(t, 56.9, 59.6)), x = kar(520, 380, v), z = kar(1660, 1420, v), R = kar(108, 82, v); isikHale(ctx, x, z - 480, 300, 0.6, '#fff0c0'); isikli(ctx, g => { arkaDur(g, Kkz, x, z - 5 * Math.abs(Math.sin(t * 5)), R, t, 0.3, { elA: [-0.6, 2.2], elB: [0.6, 2.2] }); }, AKS); isikTane(ctx, t, x, z - 60, 12, 640, 190, 0.8);
  }, { ton: 0, gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // kapanış: gün batımında bahçede genç, eşi ve babası
  plan(59.0, 65.4, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -14 }), (ctx, t) => {
    bahceE(ctx, t); ortuRenk(ctx, '#ffb488', 0.62); const e = Math.sin(t * 1.3); isikHale(ctx, 540, 1000, 620, 0.4, '#ffe0a0'); isikli(ctx, g => { golge(g, 540, 1694, 380, 0.26); sepetE(g, 930, 1700, 0.92); kisiG(g, Kge, 258, 1690, 104, t, 0.4, p => { yuz(p, Math.sin(t * 0.8) > -0.5 ? 'mutlu' : 'acik', [0.3, 0], 0.6, 0, 0.95); p.basEgim = 4 + e; p.elB = [0.5, 1.4]; }); const p = dur(258, 1690, 104, t, 0.4), [X, Y] = elYeri(p, [0.5, 1.4]); elmaE(g, X, Y - 26, 0.86, 0, 0.05 * e); elCiz(g, Kge, 104, [X, Y + 6], 1, 'yumruk', t, 0); kizD(g, 478, 1690, 98, t, 0.9, p => { yuz(p, Math.sin(t * 0.8 + 1) > -0.4 ? 'mutlu' : 'acik', [-0.3, 0], 0.5, 0, 0.9); p.basEgim = -4 + e; }); pirD(g, 690, 1690, 100, t, 1.5, p => { yuz(p, Math.sin(t * 0.8 + 2) > -0.5 ? 'mutlu' : 'acik', [-0.3, 0], 0.5, 0, 0.9); p.basEgim = -4 + e; }); }, AKS); kalpUcus(ctx, t, 380, 1090, 6, 0.8, 300, 130);
  }, { ton: 0, gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { havadaToz(ctx, t, 26, 0.7, '#ffe6b0'); yaprakYagmuru(ctx, t, 14); } }),
];


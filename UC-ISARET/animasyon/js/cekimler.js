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
const guler = (p, t, f, a = 0.42) => { p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.7, kiz: 0 }; p.agiz = { acik: a, sekil: 'A', gulum: 1 }; p.basEgim = (p.basEgim || 0) + 1.8 * Math.sin(t * 4 + f); };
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
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const BASLIK = { satir: [['Allah Severse', 118], ['3 İşaret', 176, 1]], y: 196, son: 3.3 };
const KAP = { t0: 71.5, y: 300, satir: [['Yalnız değilsin,', 112], ['biz buradayız', 124, 1]], ren: ['#ff8aa0', '#ec4a76'], el: 'ardaM' };
const ISARET3 = [[1, 3.45, 5.3], [2, 31.65, 33.6], [3, 48.3, 50.3]];
function ekKat(ctx, t) {                        // üstte ince halka içinde işaret numarası, altında üç küçük ışık
  for (const [n, a, b] of ISARET3) if (t > a && t < b) { const g = yumusak(aralik(t, a, a + 0.4)), c = g * (1 - yumusak(aralik(t, b - 0.35, b))); ctx.save(); ctx.globalAlpha = c; ctx.translate(540, 240 - 16 * (1 - g)); ctx.beginPath(); ctx.arc(0, 0, 84, 0, 7); ctx.fillStyle = '#ff7d94'; ctx.fill(); ctx.lineCap = 'round'; ctx.strokeStyle = '#3d2347'; ctx.lineWidth = 18; ctx.stroke(); ctx.strokeStyle = 'rgba(255,250,240,0.5)'; ctx.lineWidth = 8; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 84, -Math.PI / 2, -Math.PI / 2 + 6.283 * yumusak(aralik(t, a + 0.05, a + 0.9))); ctx.strokeStyle = '#ffd05a'; ctx.stroke(); ctx.font = `900 112px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#3d2347'; ctx.lineWidth = 16; ctx.strokeText(String(n), 0, 40); ctx.fillStyle = '#fffaf0'; ctx.fillText(String(n), 0, 40); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc((k - 1) * 40, 128, 11, 0, 7); ctx.fillStyle = k < n ? '#ffd05a' : 'rgba(255,250,240,0.6)'; ctx.fill(); ctx.strokeStyle = '#3d2347'; ctx.lineWidth = 5; ctx.stroke(); } ctx.restore(); }
}

// Anlatıcı hiç görünmez. Bütün sözler anlatıma aittir; bu yüzden hiçbir karakterin ağzı konuşur gibi oynamaz.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const Q0 = KARAKTER, AR = Q0.ardaM, EF1 = Q0.efe, SE1 = Q0.selin, ME1 = Q0.mert, ZE1 = Q0.zeynep, Y1 = Q0.gecen1, Y2 = Q0.gecen2, Y3 = Q0.gecen3, Y4 = Q0.dostM;
const GUNI = { sol: true, a: 0.2, b: 0.1, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.24, b: 0.32, isik: '#c8d4ff', golge: '#1c2450' }, SIC = { sol: false, a: 0.28, b: 0.24, isik: '#ffcf8a', golge: '#2c2656' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.4, 860, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 26, 0.6, '#dfe6ff');
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const BKONUM = [[-300, -40], [-190, -270], [70, -330], [290, -190], [320, 60]];

const CEKIMLER = [
  // "Allah bir kulunu sevdiğinde 3 tane işaret verir."
  plan(0, 3.4, KM(540, 1040, 1.04, 960, { zoom: 0.07, dy: -40 }), (ctx, t) => {
    geceTepeM(ctx, t); const k = gc(t, 0.7, 1.7); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(26px)'; ctx.fillStyle = `rgba(255,236,190,${0.34 * k})`; ctx.beginPath(); ctx.moveTo(450, -200); ctx.lineTo(630, -200); ctx.lineTo(800, 1600); ctx.lineTo(280, 1600); ctx.closePath(); ctx.fill(); ctx.restore();
    for (const [x, y, t0] of [[250, 760, 1.72], [540, 575, 2.12], [830, 760, 2.5]]) { const u = gc(t, t0, t0 + 0.6); if (u > 0) { const Y = kar(y - 420, y, u); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, Y, 150, '#ffe2a0', 0.8 * u); ctx.restore(); parilti(ctx, x, Y + 6 * Math.sin(t * 2 + x), 58 + 6 * Math.sin(t * 4 + x), u, '#fff2c4'); } }
    isikli(ctx, g => { golge(g, 540, 1584, 170, 0.4); arkaKisi(g, AR, { x: 540, zemin: 1580, R: 104, har: 0, egim: 0.7 * Math.sin(t * 1.3), basEgim: -2 + 2 * Math.sin(t * 0.8), elA: [-1.3, 2.4], elB: [1.3, 2.4] }, t); }, GEC);
  }, { gece: 1, ton: 0, on: HAVA_N }),
  // "Birincisi, dünyayı gözünde küçültmeye başlar."
  plan(3.4, 6.82, (u, t) => kamYol(t, [[3.0, 540, 940, 1.0], [6.9, 540, 1000, 1.1]]), (ctx, t) => {
    geceTepeBul(ctx, t); const u = gc(t, 4.0, 6.2), X = 540, Y = kar(1190, 1296, u), R = kar(318, 66, u), eX = kar(300, 78, u), eY = kar(1262, 1388, u);
    isikli(ctx, g => { const p = dur(540, 2120, 196, t, 0.4); p.y = 1066; yuz(p, u > 0.85 ? 'mutlu' : 'acik', [0, kar(0.7, 0.9, u)], 0.6, 0, kar(0.1, 0.9, u)); p.basEgim = kar(-2, 4, u); p.basY = 0.05 * u; el(p, [-0.44, 2.0], [0.44, 2.0]); p.elA = hedef(p, 1, 540 - eX, eY); p.elB = hedef(p, 1, 540 + eX, eY); p.elAciA = derece(74); p.elAciB = derece(-74); nefes(p, t); insanCiz(g, AR, p, t); }, SIC);
    dunyaKure(ctx, X, Y + 5 * Math.sin(t * 2), R, t); isikli(ctx, g => { for (const s of [-1, 1]) elCiz(g, AR, 196, [540 + s * (eX + 2), eY + 6], s, 'acik', t, derece(-s * 74)); }, SIC);
    if (u > 0.9) for (let i = 0; i < 5; i++) parilti(ctx, 540 + Math.cos(i * 1.257 + t) * 122, 1290 + Math.sin(i * 1.257 + t) * 90, 16, 0.7 + 0.3 * Math.sin(t * 5 + i * 2));
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.9 }, on: HAVA_N }),
  // "Eskiden uğrunda üzüldüğün,"
  plan(6.82, 8.76, KM(540, 960, 1.04, 960, { zoom: 0.06 }), (ctx, t) => {
    salonBulanik(ctx, t, 12, 1.2, 1); ctx.fillStyle = 'rgba(30,24,66,0.3)'; ctx.fillRect(-400, -300, 1900, 2500); const p = bust(540, 830, 168, t, 0.4); yuz(p, 'acik', [0.2, 0.85], 0.95, 0, -0.7); p.basEgim = 8 + 1.2 * Math.sin(t * 1.2); p.egim = 2; el(p, [-0.5, 2.5], [0.62, 1.16], 60, -30); p.elTipB = 'yumruk';
    AR.yorgun = 0.6; isikli(ctx, g => { insanCiz(g, AR, p, t); }, GEC); AR.yorgun = 0; ctx.beginPath(); ctx.roundRect(-300, 1290, 1700, 900, 20); boya(ctx, '#7a5a72', KONTUR, 6); ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(-300, 1300, 1700, 16); isikli(ctx, g => elCiz(g, AR, 168, [452, 1286], -1, 'acik', t, derece(70)), GEC);
    BKONUM.forEach(([x, y], i) => kopuk(ctx, i, 540 + x * 1.1 + 12 * Math.sin(t * 0.9 + i * 2), 700 + y * 1.05 + 14 * Math.sin(t * 1.1 + i), 92, t, i)); masaLambasi(ctx, 930, 1300, 0.8);
  }, { gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => havadaToz(ctx, t, 20, 0.5) }),
  // "uğrunda koştuğun,"
  plan(8.76, 9.96, KM(560, 1100, 1.1, 960, { zoom: 0.04 }), (ctx, t) => {
    kosuYolu(ctx, t, 620 * (t - 8)); const Z = 1570, px = 836 + 26 * Math.sin(t * 3), py = Z - 66 - 60 * Math.abs(Math.sin(t * 6)); golge(ctx, px, Z + 4, 60, 0.25); for (let i = 1; i < 4; i++) gorun(ctx, 0.18 / i, c => dunyalik(c, 2, px - i * 46, py + 4, 1.25, t * 9 - i * 0.4)); dunyalik(ctx, 2, px, py, 1.25, t * 9);
    isikli(ctx, g => { golge(g, 400, Z + 4, 150, 0.3); yanKisi(g, AR, { x: 400, zemin: Z, R: 118, yon: 1, faz: t * 11, har: 1, kos: 1, egim: 12, basEgim: -4, elOn: [2.05, 0.9 + 0.12 * Math.sin(t * 11)], bak: [0.7, 0.3], agizG: -0.3 }, t); }, GUNI);
  }, { gec: { tip: 'iceri', s: 0.6, p: [540, 900], g: 0.7 } }),
  // "uykularını kaçıran ne varsa ondan uzaklaşmaya başlarsın."
  plan(9.96, 13.8, KM(540, 960, 1.02, 960, { zoom: 0.06 }), (ctx, t) => {
    salonBulanik(ctx, t, 9, 1.05, 1); const u = gc(t, 11.7, 13.3), rah = gc(t, 12.4, 13.2); kut(ctx, 120, 640, 840, 900, [120, 120, 20, 20], '#8a6a92', 6, KONTUR); kut(ctx, 156, 682, 768, 800, [96, 96, 12, 12], '#a585aa', 4, KONTUR); kut(ctx, 250, 850, 580, 330, 90, '#f4f0fa', 5, KONTUR);
    isikli(ctx, g => { const p = bust(540, 930, 150, t, 0.4); yuz(p, rah > 0.5 ? 'kapali' : 'acik', [0.7 * Math.sin(t * 1.6), -0.5], kar(0.85, 0.5, rah), 0, kar(-0.5, 0.75, rah)); p.basEgim = kar(3 * Math.sin(t * 2.2), 7, rah); el(p, [-0.9, 2.3], [0.9, 2.3]); nefes(p, t, 1.5); AR.yorgun = 0.6 * (1 - rah); insanCiz(g, AR, p, t); AR.yorgun = 0; battaniye(g, 110, 970, 1216, 2100, 0.02, '#6f8fd0', '#a9bfe8'); for (const s of [-1, 1]) elCiz(g, AR, 150, [540 + s * 150, 1216], s, 'acik', t, derece(180 - s * 10)); }, GEC);
    BKONUM.forEach(([x, y], i) => { const a = i * 1.257 + t * 0.55, x0 = 540 + Math.cos(a) * 370, y0 = 470 + Math.sin(a) * 120, q = gc(t, 11.7 + i * 0.13, 13.2 + i * 0.13), X = kar(x0, 540 + x * 2.6, q), Y = kar(y0, 330 + y * 1.6, q); kopuk(ctx, i, X, Y, kar(84, 52, q), t, i, aralik(t, 12.7 + i * 0.16, 12.95 + i * 0.16)); });
  }, { gece: 1, gec: { tip: 'sis', s: 0.9 }, on: (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#dfe6ff') }),
  // "Kalbinde yer tutan ne varsa, hepsi gün gelir artık eski yerini kaybeder. Çünkü kalbe Allah'ın sevgisi girince ne olur?"
  plan(13.8, 22.3, (u, t) => kamYol(t, [[13.3, 540, 960, 1.0], [16.0, 540, 940, 1.05], [19.0, 540, 940, 1.05], [21.6, 540, 900, 1.16], [23, 540, 900, 1.18]]), (ctx, t) => {
    geceTepeBul(ctx, t); const bos = gc(t, 16.0, 18.4), dol = aralik(t, 19.5, 21.3), n = 0.5 + 0.5 * Math.sin(t * 2.4), S = 300 * (1 + 0.012 * Math.sin(t * 4.8)), Hx = 540, Hy = 690;
    if (t > 18.7) { const k = gc(t, 18.8, 19.8); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(24px)'; ctx.fillStyle = `rgba(255,232,170,${0.55 * k})`; ctx.beginPath(); ctx.moveTo(470, -260); ctx.lineTo(610, -260); ctx.lineTo(760, 700); ctx.lineTo(320, 700); ctx.closePath(); ctx.fill(); ctx.restore(); hale(ctx, Hx, Hy, 640, '#ffd98a', 0.55 * dol); }
    ctx.save(); ctx.beginPath(); kalpYol(ctx, Hx, Hy, S); ctx.fillStyle = 'rgba(240,226,255,0.24)'; ctx.fill(); ctx.save(); ctx.clip(); if (dol > 0) { const Y = kar(Hy + S * 1.0, Hy - S * 0.95, yumusak(dol)); ctx.fillStyle = gradD(ctx, Hy - S, Hy + S, [[0, '#fff6d4'], [0.5, '#ffdc84'], [1, '#ffb45c']]); ctx.beginPath(); ctx.moveTo(0, 1400); for (let x = 0; x <= 1080; x += 40) ctx.lineTo(x, Y + 14 * Math.sin(x * 0.012 + t * 3)); ctx.lineTo(1080, 1400); ctx.closePath(); ctx.fill(); for (let i = 0; i < 16; i++) { const q = (t * 0.5 + i * 0.137) % 1; parilti(ctx, 300 + (i * 97) % 480, kar(Hy + S, Y, q), 10 + (i % 4) * 5, dol * Math.sin(Math.PI * q)); } } ctx.restore(); ctx.lineJoin = 'round'; for (const [w, c, a] of [[40, hexKar('#c8b8ff', '#ffd98a', dol), 0.35], [20, KONTUR, 0.85], [11, hexKar('#f4ecff', '#fff2c4', dol), 1]]) { ctx.strokeStyle = rgba(c, a); ctx.lineWidth = w; ctx.beginPath(); kalpYol(ctx, Hx, Hy, S); ctx.stroke(); } ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(Hx - S * 0.62, Hy - S * 0.42, 34, 62, 0.6, 0, 7); ctx.fill(); ctx.restore();
    [[0, -158, -78, 1.12], [1, 82, 42, 1.08], [2, 166, -96, 0.92], [3, 2, -72, 0.92], [4, 2, 168, 0.96], [5, -96, 66, 0.86]].forEach(([tur, x, y, s], i) => { const t0 = 15.9 + i * 0.38, q = gc(t, t0, t0 + 1.5), e = gc(t, 13.7 + i * 0.12, 14.2 + i * 0.12), yon = i % 2 ? 1 : -1; if (q < 1) gorun(ctx, e * (1 - aralik(q, 0.6, 1)), c => dunyalik(c, tur, Hx + x + yon * 420 * q * q, Hy + y + 6 * Math.sin(t * 2 + i) - 330 * q, s * e * (1 - 0.35 * q), yon * 0.6 * q)); });
    isikli(ctx, g => { golge(g, 540, 1784, 160, 0.4); arkaKisi(g, AR, { x: 540, zemin: 1780, R: 92, har: 0, egim: 0.6 * Math.sin(t * 1.2), basEgim: 2 * Math.sin(t * 0.7), elA: [kar(-1.2, -2.0, dol), kar(2.5, 0.9, dol)], elB: [kar(1.2, 2.0, dol), kar(2.5, 0.9, dol)], elAcik: dol > 0.5 }, t); }, dol > 0.4 ? SIC : GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 1.0 }, on: HAVA_N }),
  // "Her şey ama her şey fâni olur."  (kumdan dünyalıkları dalga alır)
  plan(22.3, 24.78, (u, t) => kamYol(t, [[21.8, 540, 1080, 1.14], [25, 540, 1100, 1.06]]), (ctx, t) => {
    const d = Math.sin(Math.PI * aralik(t, 22.9, 25.0)), sil = gc(t, 23.35, 24.2); sahilM(ctx, t, 1.0 * d); [[0, 476, 1470, 1.6], [1, 716, 1500, 1.42], [4, 924, 1455, 1.4]].forEach(([tur, x, y, s], i) => { const q = gc(t, 23.35 + i * 0.12, 24.1 + i * 0.12); golge(ctx, x, y + 6, 110 * (1 - 0.4 * q), 0.22 * (1 - q)); gorun(ctx, 1 - q * q, c => { c.save(); c.translate(x, y); c.scale(1 + 0.25 * q, 1 - 0.86 * q); dunyalik(c, tur, 0, -54 * s, s, 0, 1); c.restore(); }); if (q > 0.3) { ctx.fillStyle = `rgba(236,206,156,${0.8 * (q - 0.3)})`; ctx.beginPath(); ctx.ellipse(x, y, 130, 18, 0, 0, 7); ctx.fill(); } });
    if (d > 0.35) { ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.6 * d})`; const r = rastgele(12); for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(-60 + r() * 1200, 1440 + r() * 90 * d, 4 + r() * 9, 0, 7); ctx.fill(); } ctx.restore(); }
    isikli(ctx, g => { golge(g, 212, 1664, 150, 0.32); arkaKisi(g, AR, { x: 212, zemin: 1660, R: 104, har: 0, egim: 0.7 * Math.sin(t * 1.3), basEgim: 5, elA: [-1.2, 2.5], elB: [1.2, 2.5] }, t); }, SIC);
  }, { gec: { tip: 'isik', s: 1.0, p: [540, 860], o: 0.5 }, on: (ctx, t) => havadaToz(ctx, t, 26, 0.7, '#ffe6b8') }),
  // "Eğer onu bulursan her şeyi bulursun, yani Allah'ı."
  plan(24.78, 27.92, KM(520, 1000, 1.08, 960, { zoom: 0.08, dy: -10 }), (ctx, t) => {
    salonM(ctx, t, 0); ctx.drawImage(onbellek('saloKan', 1100, 620, g => { g.translate(-360, -860); salonKanepe(g, 0); }), 480, 860); ortuRenk(ctx, '#ffdca8', 0.5); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(20px)'; ctx.fillStyle = `rgba(255,232,170,${0.5 + 0.06 * Math.sin(t * 1.4)})`; ctx.beginPath(); ctx.moveTo(70, 340); ctx.lineTo(450, 340); ctx.lineTo(860, 1700); ctx.lineTo(200, 1700); ctx.closePath(); ctx.fill(); ctx.restore(); seccade(ctx, 470, 1440, 1600, 200, 250);
    isikli(ctx, g => { golge(g, 470, 1546, 200, 0.34); const p = cokmus(470, 1540, 120, t, 0.4); yuz(p, 'kapali', [0, 0], 0.5, 0, 0.75); p.basEgim = -4 + 1.5 * Math.sin(t * 0.9); el(p, [-0.6, 1.35], [0.6, 1.35], -8, 8); nefes(p, t, 1.5); insanCiz(g, AR, p, t); for (const s of [-1, 1]) elCiz(g, AR, 120, elYeri(p, s < 0 ? p.elA : p.elB), s, 'acik', t, derece(s * 8)); }, GUNI);
    for (let i = 0; i < 16; i++) { const q = (t * 0.32 + i * 0.0625) % 1; parilti(ctx, kar(260, 470, q) + 90 * Math.sin(i * 2.4), kar(380, 1200, q), 9 + (i % 4) * 6, 0.9 * Math.sin(Math.PI * q), '#fff0b8'); }
  }, { gec: { tip: 'isik', s: 1.0, p: [400, 700], o: 0.5 }, on: HAVA_G }),
  // "Ama onu bulamazsan, olsa olsa başına bela bulursun."
  plan(27.92, 31.54, KM(540, 1060, 1.08, 960, { zoom: 0.07 }), (ctx, t) => {
    tepeM(ctx, t, 0); ortuRenk(ctx, '#6f7aa8', 0.92); ctx.save(); ctx.filter = 'blur(28px)'; for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(206,214,240,0.26)'; ctx.beginPath(); ctx.ellipse(-100 + ((i * 290 + t * 46) % 1500), 1180 + (i % 3) * 150, 360, 60, 0, 0, 7); ctx.fill(); } ctx.restore(); golge(ctx, 800, 1604, 90, 0.36); yonLevha(ctx, 800, 1600, 1.15, t);
    const k = gc(t, 28.6, 29.4); isikli(ctx, g => { golge(g, 400, 1604, 170, 0.4); const p = dur(400, 1600, 112, t, 0.4); yuz(p, 'acik', [0.85 * Math.sin(t * 1.7), -0.3], 1, 0.1, -0.6); p.don = 0.5 * Math.sin(t * 1.7); p.basEgim = 4 * Math.sin(t * 1.7); el(p, [-0.95, 2.5], [0.75, -0.45], 10, 150); nefes(p, t); insanCiz(g, AR, p, t); }, GEC);
    gorun(ctx, k, c => { for (const [x, y, s, i] of [[330, 610, 0.62, 3], [470, 590, 0.66, 7], [400, 636, 0.56, 9]]) bulut(c, x + 6 * Math.sin(t + i), y - 60 * (1 - k), s, 1, i, '#7c84ae', '#474e7c'); c.save(); c.beginPath(); c.rect(230, 660, 350, 950); c.clip(); yagmur(c, t, 190, 0.75, { aci: 0, boy: 60 }); c.restore(); });
  }, { ton: ['#8a9ad8', 0.07], gec: { tip: 'sis', s: 1.0 } }),
  // "İkincisi, herkesin gerçek yüzünü gösterir"  (gülen maskeler iner)
  plan(31.54, 35.1, KM(540, 1000, 1.04, 960, { zoom: 0.07, dy: 10 }), (ctx, t) => {
    parkBul(ctx, t, 12, 540, 960, 1.2); [[Y1, 215, 930, 122, 33.1, 0], [Y2, 865, 930, 118, 33.45, 1], [Y4, 540, 790, 120, 33.8, 2]].forEach(([K, x, y, R, t0, i]) => { const m = gc(t, t0, t0 + 0.7), sal = 2.4 * Math.sin(t * 2.6 + i * 2) * (1 - m); isikli(ctx, g => { const p = bust(x, y, R, t, i * 1.4); yuz(p, m > 0.4 ? 'yari' : 'acik', [0.55 * (i === 1 ? -1 : i === 0 ? 1 : 0), 0.5], -0.3, 0.75 * m, -0.5 * m); p.basEgim = sal + (i === 0 ? 4 : i === 1 ? -4 : 0) * m; const hx = x + 14, hy = y + kar(1.62, 3.0, m) * R; el(p, [-1.0, 2.4], [0.4, 2]); p.elB = hedef(p, 1, hx, hy); p.elTipB = 'yumruk'; insanCiz(g, K, p, t); maskeM(g, x + kar(2, 16, m), y + kar(0.02, 1.36, m) * R, R / 98 * 1.0, derece(sal + 6 * m), ['#fff6e4', '#fff0f0', '#f2f6ff'][i]); elCiz(g, K, R, [hx, hy], 1, 'yumruk', t, 0); }, GUNI); });
    bulanikFigur(ctx, g => { golge(g, 540, 1990, 10, 0); arkaKisi(g, AR, { x: 540, zemin: 2430, R: 140, har: 0, egim: 0.5 * Math.sin(t), basEgim: 3 * Math.sin(t * 1.1) }, t); }, 2, 0.06);
  }, { gec: { tip: 'disari', s: 0.9, p: [540, 900], g: 0.7 }, on: HAVA_G }),
  // "ve onları hayatından yavaş yavaş çıkarır."
  plan(35.1, 38.2, KM(540, 1080, 1.1, 960, { zoom: -0.05 }), (ctx, t) => {
    parkYolu(ctx, t, 0); const u = aralik(t, 34.6, 38.6); isikli(ctx, g => { [[Y4, 0, 0], [Y2, 150, 0.06], [Y1, -150, 0.03]].forEach(([K, dx, d], i) => { const v = Math.max(0, u - d), k = kar(1, 0.34, Math.pow(v, 0.8)), Z = 1080 + 390 * k; gorun(g, 1 - aralik(v, 0.62, 0.95), c => { golge(c, 640 - 80 * (1 - k) + dx * k, Z + 4, 120 * k, 0.28); arkaKisi(c, K, { x: 640 - 80 * (1 - k) + dx * 1.1 * k, zemin: Z, R: 88 * k, faz: t * 5 + i, har: 0.8, egim: 0, basEgim: 0 }, t); }); }); golge(g, 270, 1706, 170, 0.34); arkaKisi(g, AR, { x: 270, zemin: 1700, R: 118, har: 0, egim: 0.7 * Math.sin(t * 1.2), basEgim: 4 + 1.5 * Math.sin(t * 0.9), elA: [-1.2, 2.6], elB: [1.2, 2.6] }, t); }, GUNI);
    ctx.save(); ctx.filter = 'blur(22px)'; ctx.fillStyle = `rgba(255,250,236,${0.6 * u})`; ctx.beginPath(); ctx.ellipse(540, 1110, 420, 90, 0, 0, 7); ctx.fill(); ctx.restore(); yaprakYagmuru(ctx, t, 20, { ren: ['#f3c56a', '#eaa650', '#f7b6c1', '#fbd0d3'] });
  }, { gec: { tip: 'sis', s: 1.0 }, on: HAVA_G }),
  // "Çünkü bu hayatta en hakiki dost, en hakiki yoldaş Allah'tır."  (karanlık yol, adım adım aydınlanır)
  plan(38.2, 43.72, (u, t) => kamYol(t, [[37.7, 540, 1090, 1.12], [41.0, 540, 1050, 1.06], [44.2, 540, 1010, 1.16]]), (ctx, t) => {
    parkYolu(ctx, t, 1, aralik(t, 38.7, 42.7) * 6.4); const son = gc(t, 42.2, 43.2); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1010, 460, '#ffe6b0', 0.75 * son); ctx.restore(); const Z = kar(1640, 1560, aralik(t, 38, 44)), R = kar(112, 98, aralik(t, 38, 44));
    isikli(ctx, g => { golge(g, 366, Z + 4, 160, 0.42); arkaKisi(g, AR, { x: 366 + 5 * Math.sin(t * 2.6), zemin: Z, R, faz: t * 4.6, har: 0.85, egim: 0.6 * Math.sin(t * 4.6), basEgim: -1 }, t); }, SIC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 1.1 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.8, '#ffe6b0') }),
  // "Herkes bir gün gider, ama o her daim baki kalır."  (bankta kalabalık seyrelir; gün geceye döner, gökyüzü kalır)
  plan(43.72, 48.1, (u, t) => kamYol(t, [[43.3, 540, 1240, 1.12], [45.3, 540, 1230, 1.1], [47.6, 540, 900, 0.98], [49, 540, 880, 0.98]]), (ctx, t) => {
    const n = 1 - gc(t, 44.9, 47.2); gokSehir(ctx, t, n); ctx.fillStyle = gradD(ctx, 1480, 2200, [[0, hexKar('#2f4a78', '#a9d483', n)], [0.5, hexKar('#22366a', '#7dba6c', n)], [1, hexKar('#1a2852', '#5a9a60', n)]]); ctx.beginPath(); ctx.moveTo(-400, 1600); ctx.quadraticCurveTo(540, 1440, 1480, 1600); ctx.lineTo(1480, 2400); ctx.lineTo(-400, 2400); ctx.fill(); golge(ctx, 540, 1660, 480, 0.3); bankM(ctx, 540, 1656, 900);
    isikli(ctx, g => { [[EF1, 250, 44.0], [ZE1, 640, 44.45], [ME1, 838, 44.85]].forEach(([K, x, t0], i) => { const q = gc(t, t0, t0 + 0.8); gorun(g, 1 - q, c => { const p = otur(x, 1706 - 30 * q, 88, t, i * 1.3); yuz(p, 'mutlu', [0, 0], 0.5, 0, 0.8); p.basEgim = 3 * Math.sin(t * 1.4 + i); el(p, [-0.6, 2.4], [0.6, 2.4], 40, -40); insanCiz(c, K, p, t); }); if (q > 0 && q < 1) for (let k = 0; k < 9; k++) parilti(g, x - 70 + k * 18, 1500 - 260 * q - (k * 47) % 180, 14, Math.sin(Math.PI * q), '#fff0c4'); });
      const p = otur(446, 1706, 90, t, 0.4), y = gc(t, 45.3, 46.4); yuz(p, 'acik', [kar(0.4, 0, y), kar(0.1, -0.9, y)], 0.6, 0, kar(0.1, 0.75, y)); p.basEgim = kar(4, -5, y); el(p, [-0.6, 2.4], [0.6, 2.4], 40, -40); nefes(p, t); insanCiz(g, AR, p, t); }, n > 0.5 ? GUNI : GEC);
  }, { gec: { tip: 'sis', s: 1.0 }, on: (ctx, t) => havadaToz(ctx, t, 28, 0.7) }),
  // "Üçüncüsü, seni yalnızlaştırır."  (akıp giden kalabalığın ortasında)
  plan(48.1, 50.72, KM(540, 1060, 1.08, 960, { zoom: 0.09 }), (ctx, t) => {
    mahalleBul(ctx, t, 8, 300, 1000, 1.02); const T = t - 48; const gec = (L, b) => bulanikFigur(ctx, g => L.forEach(([K, x0, v, R, Z, f]) => { const x = ((x0 + v * T + 2600) % 1700) - 300; yanKisi(g, K, { x, zemin: Z, R, yon: v > 0 ? 1 : -1, faz: t * 6 + f, har: 0.85, bak: [0.4, 0] }, t); }), b, 0.05);
    gec([[Y1, 100, 300, 96, 1520, 0], [SE1, 900, -270, 94, 1516, 1], [ME1, 1300, 330, 98, 1524, 2], [Y3, 500, -310, 94, 1518, 3]], 4); isikli(ctx, g => { golge(g, 540, 1604, 170, 0.36); const p = dur(540, 1600, 112, t, 0.4); yuz(p, 'acik', [0, 0.35 + 0.2 * Math.sin(t)], 0.7, 0, -0.1); p.basEgim = 3; el(p, [-0.95, 2.5], [0.95, 2.5], 10, -10); nefes(p, t); insanCiz(g, AR, p, t); }, GUNI); gec([[Y2, 1500, -560, 176, 2060, 0], [EF1, -100, 520, 180, 2080, 2]], 9);
  }, { gec: { tip: 'iceri', s: 0.9, p: [540, 900], g: 0.7 } }),
  // "Çevrende gördüğün ne kadar insan varsa,"
  plan(50.72, 53.3, KM(540, 960, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    bulanik(ctx, 'kafe3', kafe, 13, 540, 900, 1.05); ampuller(ctx, t, 1); const h = gc(t, 51.6, 52.4), M = 1370; const L = [[ZE1, 180, 830, 134, 0.5, 6], [ME1, 900, 810, 140, 2.2, -6]];
    isikli(ctx, g => { L.forEach(([K, x, y, R, f, b]) => { const p = bust(x, y, R, t, f); guler(p, t, f, 0.3); p.basEgim += b; el(p, [-0.6, 1.95], [0.6, 1.95], 40, -40); kolsuz(g, K, p, t); }); const p = bust(540, 840, 150, t, 1.1); yuz(p, 'acik', [0, kar(0, 0.8, h)], kar(0.4, 0.7, h), 0, kar(0.5, 0.05, h)); p.basEgim = 5 * h; el(p, [-0.56, 1.95], [0.56, 1.95], 50, -50); kolsuz(g, AR, p, t); }, SIC); ctx.fillStyle = '#7a5a6a'; ctx.fillRect(-300, M + 90, 1700, 900); masa(ctx, M); for (const [x, y, s] of [[250, M + 4, 1.0], [540, M + 26, 1.2], [836, M + 2, 1.0]]) cayBardagi(ctx, x, y - 30, s, 0, t);
  }, { gec: { tip: 'sis', s: 0.9 }, on: (ctx, t) => havadaToz(ctx, t, 26, 0.7, '#ffe0a8') }),
  // "onlardan yavaş yavaş uzaklaşmaya başlarsın."
  plan(53.3, 56.18, KM(560, 1100, 1.1, 960, { zoom: 0.04 }), (ctx, t) => {
    const v = 120, T = t - 53; kosuYolu(ctx, t, 900 + v * T); ortuRenk(ctx, '#ffc6b0', 0.5); const X = 330 - v * 1.25 * T, Z = 1560; gorun(ctx, 1 - aralik(t, 54.8, 56.2), c => bulanikFigur(c, g => { [[SE1, -120, 1.1], [EF1, 40, 2.4], [ZE1, 190, 0.3]].forEach(([K, dx, f]) => { const p = dur(X + dx, Z - 12, 84, t, f); guler(p, t, f, 0.25); el(p, [-0.9, 2.3], [0.9, 2.3]); insanCiz(g, K, p, t); }); }, 2 + 4 * aralik(t, 53, 56), 0.06));
    isikli(ctx, g => { yuruyen(g, AR, 640, Z + 8, 112, t, { v, har: 0.65, bak: [0.5, -0.1], basEgim: -2 }); }, GUNI); yaprakYagmuru(ctx, t, 16);
  }, { gec: { tip: 'yaprak', s: 1.1, ren: ['#f6c2cc', '#fbe4e4', '#ee9dad', '#f9d7dc', '#cfe0a0'] }, on: HAVA_G }),
  // "Ama bu yalnızlık asla bir ceza değildir, ilahi bir korumadır."  (fırtınada ışıktan bir kubbe)
  plan(56.18, 60.74, (u, t) => kamYol(t, [[55.7, 540, 1080, 1.04], [58.6, 540, 1090, 1.06], [61.2, 540, 1070, 1.1]]), (ctx, t) => {
    geceTepeM(ctx, t, { ay: 0 }); ortuRenk(ctx, '#5a5a90', 0.55); for (const [x, y, s, i] of [[120, 420, 1.5, 3], [560, 330, 1.7, 5], [980, 440, 1.5, 7], [330, 560, 1.1, 9], [820, 600, 1.1, 2]]) bulut(ctx, x + 24 * Math.sin(t * 0.4 + i), y, s, 0.95, i, '#6a719e', '#3a4070'); yagmur(ctx, t, 230, 0.62, { aci: 0.16 }); const k = gc(t, 56.9, 58.1), g1 = gc(t, 58.9, 59.8), X = 540, Y = 1420, R = kar(60, 420, k), KY = 1.72;
    if (k > 0.01) { ctx.save(); ctx.globalAlpha = k; ctx.beginPath(); ctx.ellipse(X, Y, R, R * KY, 0, Math.PI, 0); ctx.ellipse(X, Y, R, R * 0.2, 0, 0, Math.PI); ctx.closePath(); ctx.save(); ctx.clip(); geceTepeM(ctx, t, { ay: 0 }); ctx.fillStyle = `rgba(255,222,150,${0.3 + 0.12 * g1})`; ctx.fillRect(0, 500, 1080, 1200); hale(ctx, X, Y - 200, 520, '#fff0c0', 0.6); ctx.restore(); ctx.restore(); }
    isikli(ctx, g => { golge(g, 540, 1486, 190, 0.36); const p = bagdas(540, 1480, 100, t, 0.4); yuz(p, k > 0.7 ? 'kapali' : 'acik', [0, -0.5], 0.6, 0, kar(-0.3, 0.75, k)); p.basEgim = 2 * Math.sin(t * 0.8); el(p, [-0.75, 2.6], [0.75, 2.6], 40, -40); nefes(p, t, 1.5); insanCiz(g, AR, p, t); }, SIC);
    if (k > 0.01) { ctx.save(); ctx.globalAlpha = k; ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round'; for (const [w, c, a] of [[44, '#ffd07a', 0.28], [20, '#ffe2a4', 0.5], [7, '#fffbe8', 0.95]]) { ctx.strokeStyle = rgba(c, a); ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(X, Y, R, R * KY, 0, Math.PI, 0); ctx.stroke(); } ctx.strokeStyle = 'rgba(255,240,196,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(X, Y, R, R * 0.2, 0, 0, 7); ctx.stroke(); const r = rastgele(77); for (let i = 0; i < 18; i++) { const f = r(), a = Math.PI * (1.08 + 0.84 * r()), q = (t * 1.5 + f) % 1; ctx.strokeStyle = `rgba(230,242,255,${0.8 * (1 - q)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X + Math.cos(a) * R, Y + Math.sin(a) * R * KY, 5 + 24 * q, 0, 7); ctx.stroke(); } ctx.restore(); }
    if (g1 > 0) for (let i = 0; i < 12; i++) parilti(ctx, 540 + Math.cos(i * 2.4) * (120 + (i * 37) % 200), 1380 - ((t * 60 + i * 47) % 300), 9 + (i % 4) * 5, g1 * (0.5 + 0.5 * Math.sin(t * 3 + i)), '#fff0b8');
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 1.1 } }),
  // "Allah seni herkesten uzaklaştırır ki hakikati göresin diye."  (sis açılır, güneş doğar)
  plan(60.74, 65.9, (u, t) => kamYol(t, [[60.2, 540, 1080, 1.16], [63.4, 540, 1050, 1.1], [66.4, 540, 960, 1.0]]), (ctx, t) => {
    const ac = gc(t, 63.2, 65.2); gunDogumu(ctx, t, gc(t, 62.4, 65.6)); ctx.save(); ctx.filter = 'blur(34px)'; const r = rastgele(41); for (let i = 0; i < 16; i++) { const y = 420 + i * 78, yon = i % 2 ? 1 : -1; ctx.fillStyle = `rgba(${i % 3 ? '240,232,250' : '214,206,238'},${0.78 * (1 - ac)})`; ctx.beginPath(); ctx.ellipse(540 + yon * (120 + 1150 * ac) + 60 * Math.sin(t * 0.5 + i), y, 620, 96 + r() * 40, 0, 0, 7); ctx.fill(); } ctx.restore();
    ctx.beginPath(); ctx.moveTo(-300, 2300); ctx.lineTo(-300, 1700); ctx.quadraticCurveTo(100, 1610, 330, 1596); ctx.quadraticCurveTo(560, 1570, 760, 1600); ctx.quadraticCurveTo(1000, 1640, 1400, 1760); ctx.lineTo(1400, 2300); ctx.closePath(); ctx.fillStyle = gradD(ctx, 1580, 2100, [[0, hexKar('#8a80a8', '#8fae78', ac)], [1, hexKar('#5a5080', '#55804f', ac)]]); ctx.fill(); ctx.strokeStyle = KON; ctx.lineWidth = 5; ctx.stroke();
    isikli(ctx, g => { golge(g, 540, 1624, 170, 0.4); arkaKisi(g, AR, { x: 540, zemin: 1620, R: 106, har: 0, egim: 0.7 * Math.sin(t * 1.2), basEgim: -2, elA: [kar(-1.2, -2.35, ac), kar(2.5, 0.5, ac)], elB: [kar(1.2, 2.35, ac), kar(2.5, 0.5, ac)], elAcik: ac > 0.5 }, t); }, SIC);
  }, { gec: { tip: 'sis', s: 1.1 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.8, '#ffeebc') }),
  // "Çünkü kendini dışarıda gören,"  (boy aynası)
  plan(65.9, 67.9, KM(540, 1040, 1.06, 960, { zoom: 0.07 }), (ctx, t) => {
    salonM(ctx, t, 0); const X = 592, Y = 490, w = 376, h = 1000; kut(ctx, X - 34, Y - 34, w + 68, h + 68, [230, 230, 20, 20], '#d9a45c', 6, KONTUR); kut(ctx, X - 14, Y - 14, w + 28, h + 28, [212, 212, 10, 10], '#f3cf8c', 4, KONTUR); ctx.save(); ctx.beginPath(); ctx.roundRect(X, Y, w, h, [200, 200, 4, 4]); ctx.clip(); ctx.fillStyle = gradD(ctx, Y, Y + h, [[0, '#cfe6f0'], [1, '#e9dfe6']]); ctx.fillRect(X, Y, w, h); isikli(ctx, g => { const p = dur(X + w / 2, 1530, 118, t, 0.4); yuz(p, 'acik', [-0.4, 0], 0.7, 0, 0.35); p.basEgim = 3 * Math.sin(t * 1.4); el(p, [-0.95, 2.5], [0.95, 2.5]); nefes(p, t); insanCiz(g, AR, p, t); }, GUNI); ctx.fillStyle = 'rgba(255,255,255,0.4)'; for (const d of [0, 110]) { ctx.beginPath(); ctx.moveTo(X + 60 + d, Y); ctx.lineTo(X + 120 + d, Y); ctx.lineTo(X - 200 + d, Y + h); ctx.lineTo(X - 260 + d, Y + h); ctx.closePath(); ctx.fill(); } ctx.restore();
    isikli(ctx, g => { golge(g, 268, 1684, 190, 0.34); arkaKisi(g, AR, { x: 268, zemin: 1680, R: 124, har: 0, egim: 1, basEgim: 4 + 3 * Math.sin(t * 1.4), elA: [-1.1, 2.5], elB: [1.1, 2.5] }, t); }, GUNI);
  }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // "hakikati içeride göremez."  (gözünü kapatıp içine bakan yolcu)
  plan(67.9, 70.4, KM(540, 1000, 1.04, 960, { zoom: 0.08, dy: 30 }), (ctx, t) => {
    salonBulanik(ctx, t, 14, 1.2, 0); ctx.fillStyle = 'rgba(60,36,80,0.3)'; ctx.fillRect(-400, -300, 1900, 2500); const k = gc(t, 68.1, 69.2), s = 150 * k * (1 + 0.03 * Math.sin(t * 5)), Hx = 540, Hy = 1200; isikli(ctx, g => { const p = bust(540, 640, 180, t, 0.4); yuz(p, 'kapali', [0, 0], 0.5, 0, 0.35 + 0.4 * k); p.basEgim = 3; el(p, [-1.0, 2.5], [1.0, 2.5]); nefes(p, t, 1.6); insanCiz(g, AR, p, t); }, SIC);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, Hx, Hy, 420, '#ffe2a0', 0.8 * k); ctx.restore(); if (s > 2) { ctx.save(); ctx.beginPath(); kalpYol(ctx, Hx, Hy, s); ctx.save(); ctx.clip(); ctx.translate(Hx, Hy); ctx.scale(0.42, 0.42); ctx.translate(-540, -1080); gunDogumu(ctx, t, 0.9); ctx.restore(); ctx.lineJoin = 'round'; for (const [w, c, a] of [[30, '#ffcf8a', 0.45], [12, '#fffaf0', 0.95]]) { ctx.strokeStyle = rgba(c, a); ctx.lineWidth = w; ctx.beginPath(); kalpYol(ctx, Hx, Hy, s); ctx.stroke(); } ctx.restore(); for (let i = 0; i < 8; i++) parilti(ctx, Hx + Math.cos(i * 0.785 + t * 0.6) * (s + 90), Hy + Math.sin(i * 0.785 + t * 0.6) * (s + 60), 13, k * (0.6 + 0.4 * Math.sin(t * 4 + i * 2)), '#fff0b8'); }
  }, { gec: { tip: 'sis', s: 0.9 }, on: (ctx, t) => havadaToz(ctx, t, 28, 0.7, '#ffe6b0') }),
  // kapanış: sabah tepesinde gerçek dostlar yan yana
  plan(70.4, 76.4, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -20 }), (ctx, t) => {
    tepeM(ctx, t, 0); const e = Math.sin(t * 1.3), g1 = gc(t, 70.3, 71.8); isikli(ctx, g => { for (const [K, x, R, b, gel] of [[SE1, 176, 84, 6, -1], [ME1, 906, 88, -6, 1], [EF1, 358, 88, 4, -1], [ZE1, 724, 84, -4, 1]]) { const X = x + gel * 260 * (1 - g1); golge(g, X, 1690, 110, 0.3); arkaKisi(g, K, { x: X, zemin: 1686, R, faz: t * 5, har: 0.7 * (1 - g1), egim: 0.7 * e, basEgim: b + e, elA: [-1.2, 2.5], elB: [1.2, 2.5] }, t); } golge(g, 541, 1694, 120, 0.34); arkaKisi(g, AR, { x: 541, zemin: 1690, R: 92, har: 0, egim: 0.6 * e, basEgim: 3 * Math.sin(t * 0.7), elA: [-1.85, 1.5], elB: [1.85, 1.5] }, t); }, GUNI); yaprakYagmuru(ctx, t, 14);
  }, { gec: { tip: 'isik', s: 1.3, p: [540, 800], o: 0.45 }, on: HAVA_G }),
];


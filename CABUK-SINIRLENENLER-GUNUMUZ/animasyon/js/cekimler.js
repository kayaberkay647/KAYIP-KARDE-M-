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

const guler = (p, t, f, a = 0.42) => { p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.7, kiz: 0 }; p.agiz = { acik: a, sekil: 'A', gulum: 1 }; p.basEgim = (p.basEgim || 0) + 1.8 * Math.sin(t * 4 + f); };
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
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const BASLIK = { satir: [['Çabuk', 126], ['Sinirlenenler', 138, 1]], y: 190, son: 3.0 };
const KAP = { t0: 27.0, y: 300, satir: [['Kalbi temiz olanlar', 98], ['burada buluşuyor', 112, 1]], ren: ['#ff8a72', '#ec4a52'], el: 'kizanM' };

// Anlatıcı hiç görünmez. Bütün sözler anlatıma aittir; komşu yalnız "bağırır, çağırır" denirken bağırır, onun dışında kimse konuşmaz.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const Q0 = KARAKTER, US = Q0.kizanM, DO = Q0.dostM, CI = Q0.topcuM, KIZ1 = Q0.kizM, C = CI.cocuk, CKZ = KIZ1.cocuk;
const GUN = { sol: true, a: 0.2, b: 0.1, isik: '#fff4d8', golge: '#5a3a5c' }, AKS = { sol: false, a: 0.28, b: 0.16, isik: '#ffcf8a', golge: '#4a2e5a' }, GEC = { sol: false, a: 0.3, b: 0.32, isik: '#ffc98a', golge: '#241c44' }, YAG = { sol: false, a: 0.26, b: 0.24, isik: '#ffd9a0', golge: '#2a2c54' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.4, 860, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); };
const sars = (t, t0, a) => t > t0 ? a * Math.exp(-5 * (t - t0)) : 0;
// kırılan camdan savrulan parçalar
function camParca(ctx, t, t0) { const u = t - t0; if (u < 0 || u > 1.5) return; const r = rastgele(31); for (let i = 0; i < 26; i++) { const vx = (r() - 0.62) * 760, vy = -260 - r() * 420, x = MC.x + 150 + vx * u, y = Math.min(1560 + r() * 40, MC.y + 130 + vy * u + 1150 * u * u), s = 9 + r() * 17, a = u * (4 + r() * 9); ctx.save(); ctx.globalAlpha = 1 - gc(u, 1.0, 1.5); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-s, s * 0.6); ctx.lineTo(s * 0.2, -s); ctx.lineTo(s, s * 0.7); ctx.closePath(); ctx.fillStyle = 'rgba(214,240,252,0.95)'; ctx.fill(); ctx.strokeStyle = 'rgba(75,49,66,0.7)'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore(); } }

const CEKIMLER = [
  // "Çabuk sinirlenen insanların kıymetini bilin."  (kapısının önünde kaşları çatık komşu; eski dostu gülümseyerek omzuna dokunur)
  plan(0, 3.22, KM(545, 1080, 1.1, 960, { zoom: 0.08, dy: 14 }), (ctx, t) => {
    mahalleM(ctx, t); const k = gc(t, 0.9, 1.7), y = gc(t, 2.2, 2.9), Z = 1540;
    isikli(ctx, g => { golge(g, 330, Z + 4, 170, 0.32); golge(g, 610, Z + 6, 190, 0.32); golge(g, 880, Z + 8, 120, 0.3);
      const c = dur(884, Z + 4, 108, t, 1.2, CKZ); yuz(c, 'acik', [-0.7, -0.4], 0.7, 0, 0.6); c.don = -0.25; c.basEgim = -4; el(c, [-0.5, 1.9], [0.5, 1.9], 50, -50); nefes(c, t); insanCiz(g, KIZ1, c, t);
      const p = dur(606, Z, 104, t, 0.4); yuz(p, 'acik', [-0.5 * k, 0.15], -0.45 + 0.4 * y, 0.95 - 0.65 * y, -0.45 + 0.6 * y); p.don = -0.12 * k; p.basEgim = -2 * k; el(p, [-1.32, 2.6], [1.32, 2.6], 70, -70, 'yumruk'); nefes(p, t, 1.4);
      const d = dur(330, Z - 2, 102, t, 2.0); yuz(d, 'acik', [0.8, 0], 0.5, 0, 0.8); d.don = 0.3; d.basEgim = 4; insanCiz(g, kizar(US, 0.35 * (1 - y)), p, t); const h = hedef(d, 1, 606 - 106, Z - 5.86 * 104 + 40); el(d, [-1.0, 2.6], [kar(1.1, h[0], k), kar(2.6, h[1], k)], 0, 78 * k); nefes(d, t); insanCiz(g, DO, d, t); }, GUN); yaprakYagmuru(ctx, t, 10);
  }, { on: HAVA_G }),
  // "Onlar hemen kızar,"  (top cama gider; cam kırılır, komşu pencerede belirir)
  plan(3.22, 5.34, (u, t) => { const q = kamYol(t, [[2.7, 520, 1090, 1.02], [3.75, 540, 1090, 1.04], [4.75, 760, 1010, 1.62], [5.6, 780, 985, 1.8]]), s = sars(t, 4.24, 1); q.hx += 11 * s * Math.sin(t * 60); q.hy += 12 * s * Math.sin(t * 47); return q; }, (ctx, t) => {
    const K0 = 3.66, K1 = 4.24, Z = 1545, kir = t >= K1, g1 = gc(t, 4.5, 4.85); mahalleM(ctx, t, { pencere: g1 > 0 ? 0 : 1, kir: kir ? 1 : 0, cicek: 0 });
    if (g1 > 0) { const { x, y, w, h } = MC; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = gradD(ctx, y, y + h, [[0, '#7a5868'], [1, '#5c4256']]); ctx.fillRect(x, y, w, h); hale(ctx, x + w * 0.74, y + 50, 200, '#ffcf7a', 0.55); isikli(ctx, g => { const p = bust(x + w / 2, y + 112 + 210 * (1 - g1), 74, t, 0.4); yuz(p, 'genis', [-0.7, 0.4], -0.6, 1, -0.65); p.don = -0.2; p.basEgim = -3; p.basY = -0.05; el(p, [-1.45, 0.9], [1.45, 0.9], -20, 20, 'yumruk'); insanCiz(g, kizar(US, gc(t, 4.6, 5.1)), p, t); }, GUN); ctx.restore(); ctx.strokeStyle = KON; ctx.lineWidth = 5; ctx.strokeRect(x, y, w, h); buhar(ctx, x + w / 2 - 84, y + 60, -1, 100, t, gc(t, 4.8, 5.1)); buhar(ctx, x + w / 2 + 84, y + 60, 1, 100, t + 0.3, gc(t, 4.8, 5.1)); }
    ciceklikM(ctx, t);
    isikli(ctx, g => { golge(g, 352, Z + 4, 120, 0.3); golge(g, 108, Z + 24, 110, 0.3); const v = aralik(t, 3.3, K0), w = gc(t, K0, 3.95), o = gc(t, K1, 4.5);
      const c = dur(352, Z, 106, t, 1.2, C); yuz(c, o > 0.4 ? 'genis' : 'acik', [0.8, -0.5], 0.8, 0, kar(0.8, -0.3, o)); c.don = 0.4; c.egim = -7 * v * (1 - w) + 6 * w * (1 - o); c.bacak = { A: [-0.5, 5.86], B: [kar(kar(0.5, -0.4, v), 1.9, w) * (1 - o) + 0.5 * o, kar(kar(5.86, 5.4, v), 4.9, w) * (1 - o) + 5.86 * o] }; el(c, [kar(-1.5, -0.6, o), kar(1.4, 0.2, o)], [kar(1.5, 0.6, o), kar(1.6, 0.2, o)], kar(0, 36, o), kar(0, -36, o)); insanCiz(g, CI, c, t);
      const q = dur(108, Z + 22, 100, t, 2.2, CKZ); yuz(q, o > 0.4 ? 'genis' : 'mutlu', [0.7, -0.6], 0.8, 0, kar(0.9, -0.3, o)); q.don = 0.3; el(q, [kar(-1.4, -0.55, o), kar(0.7, 0.35, o)], [kar(1.4, 0.55, o), kar(0.7, 0.35, o)], kar(-20, 34, o), kar(20, -34, o)); insanCiz(g, KIZ1, q, t); }, GUN);
    if (t < K1 + 0.04) { const u = sinirla((t - K0) / (K1 - K0)), x = kar(452, MC.x + 150, u), y = kar(Z - 34, MC.y + 130, u) - 190 * 4 * u * (1 - u) * 0.6; golge(ctx, kar(452, 700, u), Z + 4, 40 * (1 - 0.5 * u), 0.25); futbolTopu(ctx, x, y, kar(40, 30, u), t < K0 ? 0 : u * 11); } camParca(ctx, t, K1);
    if (t > K1 && t < K1 + 0.35) { const u = (t - K1) / 0.35; ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${1 - u})`; ctx.lineCap = 'round'; ctx.lineWidth = 9 * (1 - u) + 1; for (let i = 0; i < 12; i++) { const a = i * 0.5236; ctx.beginPath(); ctx.moveTo(MC.x + 150 + Math.cos(a) * (60 + 90 * u), MC.y + 130 + Math.sin(a) * (60 + 90 * u)); ctx.lineTo(MC.x + 150 + Math.cos(a) * (100 + 170 * u), MC.y + 130 + Math.sin(a) * (100 + 170 * u)); ctx.stroke(); } ctx.restore(); }
  }, { gec: { tip: 'iceri', s: 0.8, p: [540, 900], g: 0.6 }, on: HAVA_G }),
  // "bağırır, çağırır,"
  plan(5.34, 6.98, (u, t) => ({ hx: 560 + 5 * Math.sin(t * 38) * gc(t, 5.4, 5.6), hy: 960 + 4 * Math.sin(t * 31), sx: 540, sy: 960, z: 1.0 + 0.09 * sinirla(u, 0, 1.4) }), (ctx, t) => {
    mahalleBul(ctx, t, 14, 560, 1000, 1.3); ctx.save(); ctx.globalCompositeOperation = 'multiply'; hale(ctx, 640, 760, 1100, '#ff9a72', 0.4); ctx.restore(); const b = Math.max(0, Math.sin((t - 5.36) * 8.4)) * gc(t, 5.34, 5.5) * (1 - gc(t, 6.75, 6.95)), a = 0.55 + 0.45 * b, w = Math.sin(t * 13);
    isikli(ctx, g => { const p = bust(668, 720, 178, t, 0.4); yuz(p, 'genis', [-0.8, 0.35], -0.7, 1, -0.55); p.agiz.acik = a; p.agiz.genis = 0.45 + 0.3 * b; p.agiz.boy = 1.75; p.don = -0.32; p.basEgim = -5 + 3 * w * b; p.basY = -0.06 * b; el(p, [-1.75, 0.75 + 0.18 * w], [1.55, 1.05 - 0.16 * w], -36, 16); p.elTipA = 'isaret'; p.elTipB = 'yumruk'; insanCiz(g, kizar(US, 1), p, t); buhar(g, 668 - 196, 690, -1, 230, t, 1); buhar(g, 668 + 196, 690, 1, 230, t + 0.4, 1); }, GUN); sesDalga(ctx, 590, 830, -1, t, 0.4 + 0.6 * b);
    bulanikFigur(ctx, g => arkaKisi(g, CI, { x: 170 - 10 * b, zemin: 2010, R: 200, faz: 0, har: 0, basEgim: 7 + 3 * b, egim: -2 }, t), 7, 0.16);
  }, { gec: { tip: 'iceri', s: 0.55, p: [780, 760], g: 0.9 } }),
  // "hatta sinirden böyle elleri falan titrer"  (elindeki çay bardağı tıngır tıngır)
  plan(6.98, 9.3, KM(540, 960, 1.12, 960, { zoom: 0.12, dy: 50 }), (ctx, t) => {
    mahalleBul(ctx, t, 18, 480, 960, 1.4); const a = gc(t, 7.2, 7.9) * (1 - 0.7 * gc(t, 9.2, 9.8)), n = a * Math.sin(t * 46), m = a * Math.sin(t * 39 + 1), X = 540 + 9 * n, Y = 1120 + 7 * m;
    isikli(ctx, g => { const p = bust(540, 470, 214, t, 0.4); yuz(p, 'acik', [0.1, 0.9], -0.55, 0.95, -0.7); p.agiz.acik = 0.05; p.basEgim = 2 + 0.8 * n; el(p, [-1.0, 2.4], [1.0, 2.4]); p.elA = hedef(p, 1, X - 118, Y + 74); p.elB = hedef(p, 1, X + 118, Y + 74); p.elAciA = derece(58); p.elAciB = derece(-58); nefes(p, t, 1.6); insanCiz(g, kizar(US, 0.85), p, t); cayBardagi(g, X, Y, 1.32, n, t); for (const s of [-1, 1]) elCiz(g, kizar(US, 0.85), 214, [X + s * 118, Y + 74], s, 'acik', t, derece(-s * 58)); }, GUN); damlalar(ctx, X, Y - 90, t, a, '#c65a2c');
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,250,236,${0.9 * a})`; ctx.lineWidth = 7; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = 226 + i * 34 + 6 * Math.sin(t * 30 + i), h = 46 - 8 * i; ctx.beginPath(); ctx.moveTo(540 + s * q, 1130 - h); ctx.quadraticCurveTo(540 + s * (q + 20), 1130, 540 + s * q, 1130 + h); ctx.stroke(); } ctx.restore();
  }, { gec: { tip: 'sis', s: 0.6 }, on: (ctx, t) => havadaToz(ctx, t, 20, 0.5) }),
  // "ama kalplerinde hiçbir kötülük yoktur."  (göğsündeki ışıktan gönül bahçesine)
  plan(9.3, 12.6, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    mahalleBul(ctx, t, 18, 480, 960, 1.4); ctx.fillStyle = 'rgba(60,30,60,0.26)'; ctx.fillRect(-400, -300, 1900, 2500); const k = gc(t, 9.3, 10.0), ac = aralik(t, 10.35, 11.75), v = Math.pow(1 + 0.10 * Math.max(0, Math.sin((t - 9.4) * 7.4)), 2), s = (74 * gc(t, 9.35, 9.9) * v) * (1 - ac) + 74 * ac + 2300 * Math.pow(ac, 2.6), Hx = 540, Hy = 1018 + 60 * yumusak(ac) - 100 * ac * ac;
    isikli(ctx, g => { const p = bust(540, 560, 176, t, 0.4); yuz(p, 'kapali', [0, 0.4], 0.5, 0, 0.35 + 0.3 * k); p.basEgim = 4; el(p, [-1.0, 2.5], [0.62, 1.72], 0, -62); nefes(p, t, 1.6); insanCiz(g, kizar(US, 0.5 * (1 - k)), p, t); }, GUN);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, Hx, Hy, 330 + 120 * v, '#ffe2a0', 0.8 * k * (1 - ac)); ctx.restore();
    if (s > 2) { ctx.save(); ctx.beginPath(); kalpYol(ctx, Hx, Hy, s); ctx.clip(); ctx.translate(0, -200 * (1 - yumusak(ac))); tepeM(ctx, t, 0); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1000, 700, '#fff6d4', 0.5); ctx.restore();
      isikli(ctx, g => { golge(g, 540, 1454, 130, 0.25); const p = dur(540, 1450, 84, t, 1.1); yuz(p, 'mutlu', [0, 0], 0.5, 0, 1); el(p, [-2.0, 0.6], [2.0, 0.6], -20, 20); nefes(p, t); insanCiz(g, US, p, t); for (const [K, x, q, f] of [[CI, 306, C, 2.0], [KIZ1, 772, CKZ, 0.6]]) { golge(g, x, 1470, 90, 0.25); const h = 34 * Math.abs(Math.sin(t * 4.4 + f)), c = dur(x, 1466 - h, 86, t, f, q); yuz(c, 'mutlu', [0, 0], 0.5, 0, 1); el(c, [-1.6, 0.4], [1.6, 0.4], -20, 20); insanCiz(g, K, c, t); } }, GUN);
      for (let i = 0; i < 9; i++) { const u = (t - 10.4) * 0.3 + i * 0.12; kelebek(ctx, -60 + 1200 * u + 30 * Math.sin(t * 2 + i), 760 - 170 * Math.sin(u * 2.4 + i * 0.5) + 70 * (i % 3), 1.5 + 0.25 * (i % 3), t + i, ['#ffd36a', '#ffffff', '#f79ab0', '#8fd0dc'][i % 4]); } ctx.restore();
      if (ac < 0.92) { ctx.save(); ctx.lineJoin = 'round'; for (const [w, c, a] of [[34, '#ffb48a', 0.45], [13, '#fff6e2', 0.95]]) { ctx.strokeStyle = rgba(c, a * (1 - ac * 0.7)); ctx.lineWidth = w * (0.4 + 0.6 * Math.min(1, s / 74)); ctx.beginPath(); kalpYol(ctx, Hx, Hy, s); ctx.stroke(); } ctx.restore(); } }
  }, { gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { if (t > 10.9) yaprakYagmuru(ctx, t, 18); havadaToz(ctx, t, 32, 0.8, '#fff2cc'); } }),
  // "Onların en kötü planı anlık sinirlenmeleridir."  (gizli plan açılır: minik bir öfke bulutu… ve dağılır)
  plan(12.6, 16.85, (u, t) => kamYol(t, [[12.0, 540, 930, 1.0], [14.2, 540, 1000, 1.08], [15.4, 540, 960, 1.04], [17.4, 540, 930, 1.0]]), (ctx, t) => {
    salonBulanik(ctx, t, 12, 1.2, 1); ctx.fillStyle = 'rgba(30,20,56,0.34)'; ctx.fillRect(-400, -300, 1900, 2500); const ac = gc(t, 12.9, 13.9), ciz = aralik(t, 13.7, 14.7), cik = gc(t, 14.6, 15.05), yum = gc(t, 15.45, 16.0), dag = gc(t, 15.95, 16.5), sus = 1 - gc(t, 15.3, 15.9), cak = Math.max(0, Math.sin((t - 14.95) * 19)) * (t > 14.95 && t < 15.35 ? 1 : 0);
    isikli(ctx, g => { const p = bust(540, 590, 158, t, 0.4); yuz(p, yum > 0.5 ? 'mutlu' : 'acik', [0.5 * Math.sin(t * 1.6) * (1 - cik), 0.85 - 0.6 * cik], kar(-0.35, 0.6, yum), 0.85 * sus, kar(0.15, 0.8, yum)); p.basEgim = 3 * Math.sin(t * 1.1) + 4 * yum; p.basY = 0.06; el(p, [-1.0, 2.6], [1.0, 2.6]); const kol = [[540 - 330 * kar(0.3, 1, ac), 1146], [540 + 330 * kar(0.3, 1, ac), 1146]]; p.elA = yum > 0.02 ? hedef(p, 1, kar(kol[0][0], 330, yum), kar(1146, 1010, yum)) : hedef(p, 1, ...kol[0]); p.elB = yum > 0.02 ? hedef(p, 1, kar(kol[1][0], 750, yum), kar(1146, 1010, yum)) : hedef(p, 1, ...kol[1]); p.elAciA = derece(kar(20, -14, yum)); p.elAciB = derece(kar(-20, 14, yum)); nefes(p, t); insanCiz(g, kizar(US, 0.4 * cik * (1 - yum)), p, t); }, GEC);
    ctx.beginPath(); ctx.moveTo(96, 1040); ctx.lineTo(984, 1040); ctx.lineTo(1300, 1900); ctx.lineTo(-220, 1900); ctx.closePath(); ctx.fillStyle = gradD(ctx, 1010, 1960, [[0, '#c98f66'], [0.25, '#b0764f'], [1, '#6e4640']]); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#5a3a40'; ctx.fillRect(-400, 1900, 1900, 400);
    isikli(ctx, g => { planKagit(g, 540, 1236, 660, 330, ac, ciz, yum); for (const s of [-1, 1]) if (yum < 0.5) elCiz(g, US, 158, [540 + s * (330 * kar(0.12, 1, ac) + 8), 1150], s, 'acik', t, derece(-s * 24)); }, { sol: false, a: 0.14, b: 0.16, isik: '#ffcf86', golge: '#241a3c' }); masaLambasi(ctx, 926, 1190, 0.95); cayBardagi(ctx, 146, 1216, 0.8, 0, t);
    const by = 1180 - 150 * cik; ofkeBulut(ctx, 540, by - 30 * dag, kar(0.2, 1.05, cik) * (1 + 0.05 * cak + 0.2 * dag), t, cik * (1 - dag), yum); if (cak > 0.2) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, by + 90, 420, '#ffe9a0', 0.55 * cak); ctx.restore(); ctx.save(); ctx.translate(540, by + 74); ctx.scale(1.25, 1.25); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(28, 0); ctx.lineTo(10, 40); ctx.lineTo(36, 40); ctx.lineTo(-18, 102); ctx.lineTo(-2, 56); ctx.lineTo(-28, 56); ctx.closePath(); boya(ctx, '#ffe27a', KONTUR, 5); ctx.restore(); }
    if (dag > 0) for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.4, d = Math.max(0, t - 15.95) * (150 + 20 * (i % 4)); kelebek(ctx, 540 + Math.cos(a) * d * 1.1 + 18 * Math.sin(t * 3 + i), by - 30 + Math.sin(a) * d * 0.5 - 110 * (t - 15.95) + 14 * Math.sin(t * 5 + i * 2), (1.2 + 0.25 * (i % 3)) * dag, t + i, ['#ffd36a', '#fff6e2', '#f79ab0', '#8fd0dc'][i % 4]); }
  }, { gec: { tip: 'sis', s: 1.0 }, on: (ctx, t) => havadaToz(ctx, t, 30, 0.7, '#ffdf9c') }),
  // "Çabuk sinirlenen insanlar genellikle"  (akşamüstü: çocuklara topunu kendi eliyle getirir)
  plan(16.85, 20.05, KM(500, 1130, 1.16, 960, { zoom: 0.08, dx: 14 }), (ctx, t) => {
    mahalleM(ctx, t); ortuRenk(ctx, '#ffc48e', 0.55); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 780, 760, 720, '#ffb870', 0.35); ctx.restore(); const g1 = aralik(t, 16.5, 18.35), x = kar(1150, 752, 1 - Math.pow(1 - g1, 1.6)), m = gc(t, 18.7, 19.3), d = gc(t, 18.3, 18.55), k = gc(t, 18.45, 19.05), Z = 1550; let e;
    isikli(ctx, g => { golge(g, 160, Z + 4, 130, 0.32); golge(g, 372, Z + 10, 130, 0.32); const q = cokmus(168, Z, 104, t, 0.6, CKZ); yuz(q, m > 0.7 ? 'mutlu' : 'acik', [kar(0.3, 0.8, k), kar(0.9, -0.4, k)], 0.8, 0, kar(-0.45, 0.9, m)); q.don = 0.3 * k; q.basEgim = kar(8, -4, k); el(q, [-0.5, 2.3], [0.5, 2.3], 40, -40); nefes(q, t); insanCiz(g, KIZ1, q, t);
      const c = cokmus(376, Z + 6, 108, t, 1.2, C); yuz(c, m > 0.6 ? 'mutlu' : 'acik', [kar(-0.2, 0.8, k), kar(0.9, -0.5, k)], 0.8, 0, kar(-0.55, 0.9, m)); c.don = 0.3 * k; c.basEgim = kar(9, -5, k); el(c, [kar(-0.5, 0.2, m), kar(2.3, 1.6, m)], [kar(0.5, 1.3, m), kar(2.3, 1.5, m)], 40, kar(-40, 24, m)); nefes(c, t); insanCiz(g, CI, c, t);
      if (d < 0.5) e = yuruyen(g, US, x, Z, 104, t, { yon: -1, v: 240, har: 0.7, elOn: [1.35, 1.6], elArka: [1.1, 1.9], basEgim: 4 }).elOn; else { golge(g, 752, Z + 4, 200, 0.32); e = yanKisi(g, US, { x: 752, zemin: Z, R: 104, yon: -1, faz: 0.5, har: 0, egim: 12 * k, basEgim: 9 * k, elOn: [1.35 + 0.55 * k, 1.6 + 1.0 * k], elArka: [1.1 + 0.6 * k, 1.9 + 0.7 * k], bak: [0.4, 0.5], mutlu: m > 0.6 }, t).elOn; } futbolTopu(g, e[0] - 34, e[1] - 26, 46, 0.4 + (1 - g1) * 2); elCiz(g, US, 104, [e[0] + 8, e[1] + 8], -1, 'acik', t, derece(-60)); }, AKS);
    if (m > 0.4) sevgiKalp(ctx, 330, 1010, t, 19.0, 5);
  }, { gec: { tip: 'iceri', s: 1.0, p: [540, 1000], g: 0.6 }, on: (ctx, t) => { huzme(ctx, t, 0.5, 900, '#ffcf8a'); havadaToz(ctx, t, 28, 0.7, '#ffd9a0'); } }),
  // "en vicdanlı,"  (yağmurda ıslanan yavru kediye şemsiyesini tutar, kendisi ıslanır)
  plan(20.05, 21.86, KM(500, 1130, 1.2, 960, { zoom: 0.08 }), (ctx, t) => {
    mahalleM(ctx, t); ortuRenk(ctx, '#7f8cc4', 0.85); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, MC.x + 150, MC.y + 140, 420, '#ffc070', 0.55); hale(ctx, 500, 1000, 260, '#ffd08a', 0.4); ctx.restore(); const Z = 1550, k = gc(t, 20.1, 20.8), n = Math.sin(t * 40) * 1.5 * (1 - k);
    for (const [x, y, r] of [[180, 1640, 90], [860, 1650, 120], [560, 1690, 70]]) { ctx.save(); ctx.fillStyle = 'rgba(190,210,250,0.4)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.2, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(235,244,255,0.55)'; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i * 0.5 + x) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.ellipse(x - 20 + i * 40, y, r * 0.5 * u, r * 0.1 * u, 0, 0, 7); ctx.stroke(); } ctx.restore(); }
    isikli(ctx, g => { golge(g, 300, Z + 6, 170, 0.34); golge(g, 780, Z + 6, 230, 0.34); kediKutu(g, 300 + n, Z + 4, 1.12, t, { mutlu: k > 0.75, bak: [0.6, -0.4], egim: 6 }); const O = { x: 800, zemin: Z, R: 106, yon: -1, diz: true, egim: 6, basEgim: 8, elOn: [kar(1.3, 2.25, k), kar(1.7, 1.0, k)], elArka: [1.2, 2.3], bak: [0.4, 0.5], mutlu: k > 0.7 }, s = yanKisi(g, US, O, t); semsiye(g, s.elOn[0] - 0.46 * 300 * 1.02, s.elOn[1] - 0.888 * 300 * 1.02, 1.02, -0.48); yanKisi(g, US, O, t); elCiz(g, US, 106, s.elOn, -1, 'yumruk', t, 0); }, YAG);
  }, { gece: 1, ton: ['#9a9ad8', 0.05], gec: { tip: 'sis', s: 0.75 }, on: (ctx, t) => yagmur(ctx, t, 150, 0.5) }),
  // "en içten dostturlar."
  plan(21.86, 24.42, KM(540, 960, 1.0, 960, { zoom: 0.08, dy: -10 }), (ctx, t) => {
    parkBul(ctx, t, 12, 540, 960, 1.2); const k = gc(t, 21.8, 22.6), m = 0.5 + 0.5 * Math.sin(t * 7), s = 2.2 * Math.sin(t * 2.1);
    isikli(ctx, g => { const a = bust(332 - 8 * (1 - k), 640, 146, t, 1.9); yuz(a, 'mutlu', [0.4, 0], 0.5, 0, 0.95); a.agiz.acik = 0.16 + 0.14 * m; a.basEgim = 7 + s; a.egim = 2 + 0.6 * s; el(a, [-0.95, 2.5], [0.55, 1.6], 0, -50); insanCiz(g, DO, a, t); const p = bust(738 + 8 * (1 - k), 640, 156, t, 0.4); yuz(p, 'mutlu', [-0.4, 0], 0.5, 0, 1); p.agiz.acik = 0.2 + 0.16 * (1 - m); p.basEgim = -7 + s; p.egim = -2 + 0.6 * s; el(p, [-1.2, 2.4], [0.72, 1.7], kar(0, -66, k), 60); { const q = hedef(p, 1, 462, 842); p.elA = [kar(-1.2, q[0], k), kar(2.4, q[1], k)]; } insanCiz(g, US, p, t); const h = elYeri(p, p.elA); elCiz(g, US, 156, h, -1, 'acik', t, derece(-66)); for (const [K, x, q, f] of [[CI, 340, C, 1.1], [KIZ1, 730, CKZ, 2.3]]) { const c = bust(x, 1130, 170, t, f, q); yuz(c, 'mutlu', [0, 0], 0.5, 0, 1); c.basEgim = 3 * Math.sin(t * 2.6 + f); el(c, [-1.3, 1.5 + 0.08 * m], [1.3, 1.5 + 0.08 * m], -24, 24); nefes(c, t, 1.5); insanCiz(g, K, c, t); } }, GUN);
  }, { gec: { tip: 'disari', s: 1.0, p: [540, 900], g: 0.6 }, on: (ctx, t) => { huzme(ctx, t, 0.6, 900, '#fff0c8'); havadaToz(ctx, t, 36, 0.9); } }),
  // "Vesselam."  (mahalle maçı: kaleci komşu, gol yiyip kahkahayla güler)
  plan(24.42, 26.6, KM(560, 1130, 1.1, 960, { zoom: 0.07, dy: -10 }), (ctx, t) => {
    oyunParki(ctx, t, { salincak: 0 }); const Z = 1540, u = gc(t, 24.55, 25.2), gol = gc(t, 25.15, 25.5), s = Math.sin(t * 5);
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 14; i++) { ctx.moveTo(500 + i * 36, 990); ctx.lineTo(500 + i * 36, 1440); } for (let i = 0; i <= 12; i++) { ctx.moveTo(500, 990 + i * 36); ctx.lineTo(1004, 990 + i * 36); } ctx.stroke(); for (const [w, c] of [[24, KON], [15, '#fffaf0']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(500, 1450); ctx.lineTo(500, 985); ctx.lineTo(1006, 985); ctx.lineTo(1006, 1450); ctx.stroke(); } ctx.restore();
    const tx = kar(300, 930, u), ty = kar(Z - 30, 1080, u) - 260 * u * (1 - u) + 300 * gol * gol; 
    isikli(ctx, g => { golge(g, 730, 1484, 170, 0.3); const p = dur(730 + 26 * u * (1 - gol), 1480, 92, t, 0.4); guler(p, t, 0.4, 0.4); p.egim = kar(0, 10, u) * (1 - gol) + 1.5 * s * gol; el(p, [kar(-1.7, -0.6, gol), kar(0.3, 1.9, gol)], [kar(1.7, 0.6, gol), kar(kar(0.3, -0.4, u), 1.9, gol)], kar(-20, 50, gol), kar(20, -50, gol)); if (gol > 0.02) futbolTopu(g, tx, ty, 36, u * 9 + gol * 2); insanCiz(g, US, p, t); if (gol <= 0.02) futbolTopu(g, tx, ty, 38, u * 9);
      const h1 = 70 * Math.abs(Math.sin(t * 6)) * gol, h2 = 70 * Math.abs(Math.sin(t * 6 + 1)) * gol; golge(g, 196, Z + 4, 110, 0.3); const c = dur(196, Z - h1, 112, t, 1.2, C), w = gc(t, 24.4, 24.7) * (1 - gc(t, 24.9, 25.2)); guler(c, t, 1.2, 0.45); c.don = 0.3; c.bacak = { A: [-0.5, 5.86], B: [kar(0.5, 1.8, w), kar(5.86, 5.0, w)] }; el(c, [kar(-1.4, -1.5, gol), kar(1.4, 0.0, gol)], [kar(1.4, 1.5, gol), kar(1.4, 0.0, gol)], -10, 10); insanCiz(g, CI, c, t); golge(g, 476, Z + 44, 110, 0.3); const q = dur(476, Z + 40 - h2, 112, t, 2.6, CKZ); guler(q, t, 2.6, 0.45); el(q, [-1.5, kar(1.2, 0.0, gol)], [1.5, kar(1.2, 0.0, gol)], -10, 10); insanCiz(g, KIZ1, q, t); }, GUN); yaprakYagmuru(ctx, t, 12);
  }, { gec: { tip: 'yaprak', s: 1.0, ren: ['#f6c2cc', '#fbe4e4', '#ee9dad', '#f9d7dc', '#cfe0a0'] }, on: HAVA_G }),
  // kapanış: gün batımında tepede, iki çocukla
  plan(26.6, 32.2, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -20 }), (ctx, t) => {
    tepeM(ctx, t, 1); const e = Math.sin(t * 1.3); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 480, 1240, 440, '#ffdc9c', 0.45); ctx.restore();
    isikli(ctx, g => { golge(g, 430, 1690, 160, 0.36); golge(g, 232, 1690, 90, 0.32); golge(g, 634, 1690, 90, 0.32); arkaKisi(g, CI, { x: 236, zemin: 1690, R: 96, har: 0, egim: 0.8 * e, basEgim: 7 + e, elA: [-1.1, 2.5], elB: [1.3, 1.9] }, t); arkaKisi(g, KIZ1, { x: 640, zemin: 1690, R: 96, har: 0, egim: 0.8 * e, basEgim: -7 + e, elA: [-1.3, 1.9], elB: [1.1, 2.5] }, t); arkaKisi(g, US, { x: 432, zemin: 1686, R: 90, har: 0, egim: 0.6 * e, basEgim: 3 * Math.sin(t * 0.7), elA: [-1.75, 1.9], elB: [1.8, 1.9] }, t); futbolTopu(g, 760, 1650, 40, 0.4); }, { sol: false, a: 0.26, b: 0.18, isik: '#ffdca0', golge: '#4a3a6a' });
  }, { gec: { tip: 'isik', s: 1.3, p: [540, 800], o: 0.45 }, on: (ctx, t) => { huzme(ctx, t, 0.35, 860, '#ffdca0'); havadaToz(ctx, t, 26, 0.7, '#ffe6b8'); } }),
];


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
const BASLIK = { satir: [['Annem', 120], ['Üzülmesin', 160, 1]], y: 150, son: 2.5 };
const KAP = { t0: 54.65, y: 300, satir: [['Annem hiç üzülmesin', 96], ['diyenler burada', 118, 1]], ren: ['#ff8a92', '#ee4a72'], el: 'evlatM' };

const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const deger = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; return kar(L[i][1], L[i + 1][1], yumusak(aralik(t, L[i][0], L[i + 1][0]))); };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);
const isikHale = (ctx, x, y, r, a, renk = '#fff0c4') => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, renk, a); ctx.restore(); };
const GUN = { sol: true, a: 0.2, b: 0.12, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.22, b: 0.32, isik: '#ffc98a', golge: '#262454' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.45, 820, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#ffdca8');
// Anlatıcı hiç görünmez. Ağızlar yalnız kişilerin kendi sözlerinde oynar; "dedim, dedi" sırasında kapalıdır.
const Q0 = KARAKTER, AN = Q0.anneM, EV = Q0.evlatM, KS = Q0.kasiyerM, AM = Q0.amcaM;
const S_EV = [[2.38, 2.8], [25.58, 27.1], [30.94, 32.8], [36.1, 36.98], [37.5, 39.54], [43.22, 45.44]], S_AN = [[3.22, 8.12]], S_KS = [[10.06, 12.5], [15.38, 17.1], [34.38, 35.6]];
const kon = (t, L) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t).acik : 0;
const MRK = { sol: false, a: 0.12, b: 0.08, isik: '#fff6e0', golge: '#4a4468' };
const uzgunYuz = (p, bak, g = -0.45) => { yuz(p, 'acik', bak, 0.9, -0.65, g); return p; };
// kasa sahnesi: kasiyer tezgâhın ardında (x=850); mus: müşteri çizimi, urun: tezgâh üstü, ust: en önde
function kasada(ctx, t, o) {
  marketM(ctx, t); isikli(ctx, g => { if (o.arka) o.arka(g); const k = dur(850, 1690, 104, t, 1.9); yuz(k, 'acik', [-0.6, 0.1], 0.5, 0, 0.2); k.don = -0.24; el(k, [-1.05, 1.42], [0.95, 1.5], 34, -30); if (o.kas) o.kas(k); nefes(k, t, 0.7); g.save(); g.beginPath(); g.rect(-400, -300, 1900, 1700); g.clip(); insanCiz(g, KS, k, t); g.restore(); if (o.yuzUst) o.yuzUst(g, k); kasaM(g, t, o.bip || 0, o.yuru || 0); if (!o.ekransiz) kasaEkran(g, o.bip || 0); if (o.urun) o.urun(g, k); if (!o.elsiz) { elCiz(g, KS, 104, elYeri(k, k.elA), -1, k.elTipA || 'acik', t, k.elAciA); elCiz(g, KS, 104, elYeri(k, k.elB), 1, k.elTipB || 'acik', t, k.elAciB); } if (o.mus) o.mus(g, k); }, MRK);
}
// ürünlerin bantta akışı: t0'dan itibaren dt arayla; sonunda poşete düşer. Dönen: okutma parıltısı
const AKIS = [0, 1, 2, 3, 4, 5];
const akisBip = (t, t0, dt, sure, n) => { let b = 0; for (let i = 0; i < n; i++) { const v = (t - t0 - i * dt) / sure; b = Math.max(b, 1 - Math.min(1, Math.abs(v - 0.5) / 0.16)); } return Math.max(0, b); };
function akis(g, t, t0, dt, sure, n, x0 = 430, x1 = 960, bas = 0) { for (let i = n - 1; i >= 0; i--) { const v = (t - t0 - i * dt) / sure; if (v >= 1.12) continue; const q = v < 0 ? Math.max(-0.16 * (i - Math.max(0, (t - t0) / dt)), -0.5) : v; if (v < -1.6) continue; const x = kar(x0, x1, q), y = 1240 - (v > 0.86 ? 150 * Math.sin((v - 0.86) / 0.26 * 2.2) : 0); if (x < 384) continue; urunCiz(g, AKIS[(i + bas) % 6], x, y, 0.98, 0.05 * Math.sin(i * 3)); } }
const evdeAnne = (g, t, R = 94, f = 1.7) => { golge(g, 860, 1394, 130, 0.28); return otur(860, 1400, R, t, f); };
// kasiyerin kızarması
const kizar = (g, p, a) => { if (a <= 0.01) return; const [x, y] = kafaMerkezi(p); g.save(); g.globalAlpha = a; for (const q of [-1, 1]) { const h = g.createRadialGradient(x + q * 0.56 * p.R, y + 0.3 * p.R, 0, x + q * 0.56 * p.R, y + 0.3 * p.R, 0.42 * p.R); h.addColorStop(0, 'rgba(238,70,70,0.75)'); h.addColorStop(1, 'rgba(238,70,70,0)'); g.fillStyle = h; g.fillRect(x + q * 0.56 * p.R - p.R * 0.42, y - 0.12 * p.R, p.R * 0.84, p.R * 0.84); } g.restore(); };

const CEKIMLER = [
  // "Eve geldim, bir baktım annemin morali bozuk. Ne oldu dedim."
  plan(0, 3.14, (u, t) => kamYol(t, [[-1, 540, 970, 1], [1.4, 570, 990, 1.05], [3.6, 640, 1030, 1.16]]), (ctx, t) => {
    salonM(ctx, t); const x = kar(120, 420, yumusak(aralik(t, -0.7, 1.4))), v = gc(t, 1.4, 1.8), k = gc(t, 2.3, 2.5);
    isikli(ctx, g => { salonKanepe(g); const a = evdeAnne(g, t); uzgunYuz(a, [-0.1 - 0.6 * k, 0.75 - 0.6 * k]); a.basEgim = 10 - 8 * k; a.don = -0.24 * k; el(a, [-0.4, 2.3], [0.42, 2.3], 48, -48); nefes(a, t, 1.5); insanCiz(g, AN, a, t); posetCiz(g, 660, 1440, 0.86, 1);
      golge(g, x, 1470, 130, 0.3); yanKisi(g, EV, { x, zemin: 1464, R: 100, yon: 1, faz: t * 6, har: 0.65 * (1 - gc(t, 1.2, 1.5)), egim: 3 + 6 * v, basEgim: 3 + 4 * v, elOn: [1.1 + 0.5 * k, 2.3 - 0.8 * k], elArka: [0.4, 2.4], bak: [0.45, 0.15], konus: kon(t, S_EV), uzgun: v > 0.4 && kon(t, S_EV) < 0.08 }, t); }, GUN);
  }, { on: HAVA_G }),
  // "Markete gittim evladım, yüz liralık alışveriş yaptım,"
  plan(3.14, 5.0, (u, t) => kamYol(t, [[2.8, 800, 1000, 1.32], [5.4, 810, 990, 1.44]]), (ctx, t) => {
    salonM(ctx, t); isikli(ctx, g => { salonKanepe(g); const a = evdeAnne(g, t, 98); uzgunYuz(a, [-0.75, 0.1], -0.2); a.agiz = soz(t, S_AN, { acik: 0, gulum: -0.4 }); a.don = -0.28; a.basEgim = -3 + 2 * Math.sin(t * 2.4); el(a, [kar(-0.4, -1.4, gc(t, 3.5, 3.9)), kar(2.3, 1.5, gc(t, 3.5, 3.9))], [0.42, 2.3], -20, -48); nefes(a, t); insanCiz(g, AN, a, t); }, GUN);
  }, { gec: { tip: 'iceri', s: 0.7, p: [800, 960], g: 0.7 }, on: HAVA_G }),
  // "kasadan geçtim, fişi de aldım."  (hatıra: market kasası)
  plan(5.0, 8.18, (u, t) => kamYol(t, [[4.6, 560, 1010, 1.02], [7.0, 580, 1020, 1.08], [8.6, 600, 1030, 1.12]]), (ctx, t) => {
    const f = gc(t, 7.1, 7.5), b = akisBip(t, 4.7, 0.5, 1.5, 4);
    kasada(ctx, t, { bip: b, yuru: t * 90, kas(k) { yuz(k, 'acik', [-0.5 - 0.1 * f, 0.45 - 0.35 * f], 0.5, 0, 0.5); el(k, [kar(-1.05, -2.0, f), kar(1.42, 1.2, f)], [0.6 + 0.3 * b, 1.46], 30, -40, 'acik'); }, urun(g, k) { posetCiz(g, 1010, 1240, 0.86, gc(t, 5.2, 7.0)); akis(g, t, 4.7, 0.5, 1.5, 4); const E = elYeri(k, k.elA); if (f > 0.05) fisCiz(g, E[0] - 16, E[1] - 6, 0.94, 96 * f, 0.1); }, mus(g) { golge(g, 236, 1668, 140, 0.32); yanKisi(g, AN, { x: 236, zemin: 1662, R: 102, yon: 1, har: 0, faz: 1.2, egim: 3, basEgim: 1, elOn: [kar(1.3, 2.3, f), kar(2.0, 1.2, f)], elArka: [0.95, 2.2], bak: [0.45, 0.1], mutlu: t > 7.5 }, t); } });
  }, { ton: ['#ffdca8', 0.12], gec: { tip: 'sis', s: 0.8 } }),
  // "Kasiyer kadın arkamdaki müşteriye yüz liralık alışveriş yapana sucuk hediye ediyoruz dedi."
  plan(8.18, 12.9, (u, t) => kamYol(t, [[7.8, 600, 1020, 1.06], [10.0, 620, 1010, 1.06], [12.0, 672, 1000, 1.0], [13.4, 680, 1000, 1.0]]), (ctx, t) => {
    const s = gc(t, 10.5, 11.0), d = gc(t, 11.5, 11.9), P = 850;
    kasada(ctx, t, { ekransiz: true, kas(k) { yuz(k, 'acik', [-0.65, 0], 0.7, 0, 0.8); k.agiz = soz(t, S_KS, { acik: 0, gulum: 0.8 }); k.basEgim = -3 + 1.6 * Math.sin(t * 2.6); el(k, [kar(-1.05, -1.75, s), kar(1.42, 0.75, s)], [0.95, 1.5], 20, -30, s > 0.4 ? 'yumruk' : 'acik'); k.elTipB = 'acik'; }, urun(g, k) { urunCiz(g, 0, 440, 1240, 0.98); urunCiz(g, 4, 520, 1240, 0.98); urunCiz(g, 5, 604, 1240, 0.92); const E = elYeri(k, k.elA); if (s > 0.05) { g.save(); g.globalAlpha *= s; sucukCiz(g, E[0], E[1] + 74, 0.86, 0.06 * Math.sin(t * 3)); g.restore(); } }, mus(g) { golge(g, 236, 1668, 140, 0.32); yanKisi(g, AM, { x: 236, zemin: 1662, R: 104, yon: 1, har: 0, faz: 0.6, egim: 2, basEgim: s * -2, elOn: [1.25, 2.0], elArka: [0.9, 2.2], bak: [0.45, -0.05], mutlu: t > 11.2 }, t); const X = kar(1030, 1100, yumusak(aralik(t, 8.4, 11.4))), yn = d > 0.5 ? -1 : 1; golge(g, X, 1700, 140, 0.32); const a = yanKisi(g, AN, { x: X, zemin: 1694, R: 104, yon: yn, faz: t * 4.6, har: 0.45 * (1 - gc(t, 11.2, 11.5)), egim: 4, basEgim: 2 - 4 * d, elOn: [0.9, 2.5], elArka: [0.7, 2.6], bak: [0.45, 0], agizG: 0.2 }, t); posetCiz(g, a.elOn[0] + 6 * yn, a.elOn[1] + 208, 0.84, 1); elCiz(g, AN, 104, a.elOn, yn, 'yumruk', t, 0.4); } });
  }, { ton: ['#ffdca8', 0.12], gec: { tip: 'sis', s: 0.7 } }),
  // "Ben geri dönüp sucuğu istedim ama vermedi."
  plan(12.9, 15.3, (u, t) => kamYol(t, [[12.5, 890, 1010, 1.08], [15.7, 924, 1000, 1.16]]), (ctx, t) => {
    const i = gc(t, 13.5, 13.9), h = gc(t, 14.5, 14.8), s = Math.sin(t * 7) * h;
    kasada(ctx, t, { ekransiz: true, kas(k) { yuz(k, 'acik', [0.7, 0], 0.3, 0.25 * h, 0.1 - 0.4 * h); k.don = 0.28; k.basEgim = 3.4 * s; el(k, [-0.9, 1.45], [kar(0.95, 1.25, h), kar(1.5, 0.95, h)], 34, 24 * h); }, urun(g) { sucukCiz(g, 650, 1172, 0.8, 0); }, mus(g) { golge(g, 1196, 1700, 140, 0.32); yanKisi(g, AN, { x: 1196, zemin: 1694, R: 102, yon: -1, har: 0, faz: 1.2, egim: 5, basEgim: 1, elOn: [kar(1.0, 1.95, i), kar(2.4, 1.35, i)], elArka: [0.9, 2.4], bak: [0.45, 0], uzgun: h > 0.5, agizG: 0.6 }, t); } });
  }, { ton: ['#ffdca8', 0.12], gec: { tip: 'sis', s: 0.6 } }),
  // "Fişinizi kestim, artık alamazsınız dedi kasiyer."
  plan(15.3, 17.96, (u, t) => kamYol(t, [[14.9, 850, 980, 1.5], [18.3, 850, 965, 1.62]]), (ctx, t) => {
    const s = Math.sin(t * 5.4) * gc(t, 16.2, 16.6);
    kasada(ctx, t, { kas(k) { yuz(k, 'yari', [0.55, 0], 0.15, 0.4, -0.2); k.agiz = soz(t, S_KS, { acik: 0, gulum: -0.35 }); k.don = 0.2; k.basEgim = 3 * s; el(k, [-0.95, 0.7], [1.35, 0.85], -20, 30); k.elTipA = 'yumruk'; }, urun(g, k) { const E = elYeri(k, k.elA); fisCiz(g, E[0] - 4, E[1] - 22, 0.96, 104, 0.12); } });
  }, { ton: ['#ffdca8', 0.12], gec: { tip: 'iceri', s: 0.6, p: [850, 900], g: 0.6 } }),
  // "Annem orada kasiyerle tartışmış"
  plan(17.96, 19.74, (u, t) => kamYol(t, [[17.6, 906, 1010, 1.12], [20, 930, 1005, 1.18]]), (ctx, t) => {
    const s = Math.sin(t * 5.2), q = Math.sin(t * 5.2 + 1.8);
    kasada(ctx, t, { ekransiz: true, kas(k) { yuz(k, 'acik', [0.7, 0], 0.2, 0.45, -0.3); k.don = 0.28; k.basEgim = 3 * q; el(k, [-1.0, 1.45], [1.5, 1.0 + 0.14 * q], 34, 30); }, urun(g) { sucukCiz(g, 650, 1172, 0.8, 0); }, mus(g) { golge(g, 1196, 1700, 140, 0.32); yanKisi(g, AN, { x: 1196, zemin: 1694, R: 102, yon: -1, har: 0, faz: 1.2, egim: 6 + s, basEgim: 3 * s, elOn: [1.8, 1.0 + 0.24 * s], elArka: [1.6, 1.5 + 0.2 * q], bak: [0.45, 0], uzgun: true }, t); } });
  }, { ton: ['#ffdca8', 0.12], gec: { tip: 'sis', s: 0.6 } }),
  // "ama vermemişler kadına sucuğu."  (boynu bükük eve döner)
  plan(19.74, 21.36, KM(560, 1070, 1.04, 960, { zoom: 0.05, dx: 20 }), (ctx, t) => {
    mahalleM(ctx, t); ortuRenk(ctx, '#ffd9b8', 0.4); const x = kar(300, 560, aralik(t, 19.4, 21.8));
    isikli(ctx, g => { golge(g, x, 1586, 130, 0.32); const a = yuruyen(g, AN, x, 1582, 104, t, { v: 84, har: 0.4, egim: 9, basEgim: 14, elOn: [0.9, 2.6], elArka: [0.6, 2.6], bak: [0.35, 0.7], uzgun: true }); posetCiz(g, a.elOn[0] + 6, a.elOn[1] + 200, 0.8, 1, 0.03 * Math.sin(t * 5)); elCiz(g, AN, 104, a.elOn, 1, 'yumruk', t, 0.4); }, GUN);
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_G }),
  // "Ben de marketten aldıklarını poşete doldurdum, fişi de aldım."
  plan(21.36, 24.56, (u, t) => kamYol(t, [[21, 540, 990, 1.04], [23.4, 560, 1010, 1.12], [25, 590, 1000, 1.16]]), (ctx, t) => {
    mutfakM(ctx, t); const f = gc(t, 23.7, 24.0), T = 1300;
    isikli(ctx, g => { const p = dur(400, 1600, 110, t, 0.4), n = Math.max(0, Math.min(4, Math.floor((t - 21.3) / 0.56))), v = sinirla((t - 21.3) / 0.56 - n), al = t < 23.6 ? Math.sin(Math.PI * v) : 0; yuz(p, 'acik', [kar(0.5, 0.2, f), kar(0.6, 0.05, f)], 0.35, 0.2, 0.15 + 0.4 * f); p.don = 0.16; p.basEgim = 4 - 4 * f; el(p, [-0.7, 2.2], [kar(1.5 + 0.9 * al, 1.0, f), kar(1.7 - 0.9 * al, 0.7, f)], 40, 20); p.elTipB = 'yumruk'; nefes(p, t); insanCiz(g, EV, p, t); sofraBos(g, T);
      for (let i = 0; i < 4; i++) { const q = (t - 21.3) / 0.56 - i, x0 = 250 + i * 104, X = 850; if (q >= 1) continue; const w = yumusak(sinirla(q)); urunCiz(g, [4, 5, 1, 2][i], kar(x0, X, w), kar(T + 6 + (i % 2) * 14, T - 130, w) - 170 * Math.sin(Math.PI * w), 0.94, 0.5 * w); } posetCiz(g, 850, T + 26, 1.12, gc(t, 21.8, 23.5)); const E = elYeri(p, p.elB); if (f > 0.05) fisCiz(g, E[0], E[1] - 100 * f + 10, 0.96, 110 * f, 0.06); elCiz(g, EV, 110, E, 1, 'yumruk', t, 0.3); }, GUN);
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_G }),
  // "O kasiyere gittim: Bunları geri iade etmek istiyorum dedim."
  plan(24.56, 27.44, (u, t) => kamYol(t, [[24.2, 560, 1010, 1.04], [27.8, 540, 1000, 1.14]]), (ctx, t) => {
    const v = yumusak(aralik(t, 24.3, 25.4)), k2 = gc(t, 25.4, 25.7);
    kasada(ctx, t, { kas(k) { yuz(k, 'acik', [-0.7, 0], 0.4 + 0.3 * k2, 0, 0.35); k.basEgim = -2; }, urun(g) { if (k2 > 0.5) posetCiz(g, 520, 1244, 0.95, 1); }, mus(g) { const x = kar(40, 236, v); golge(g, x, 1668, 140, 0.32); const e = yanKisi(g, EV, { x, zemin: 1662, R: 106, yon: 1, faz: t * 6, har: 0.6 * (1 - gc(t, 25.0, 25.3)), egim: 3 + 3 * k2, basEgim: 2 + 1.4 * Math.sin(t * 3), elOn: [kar(0.95, 1.9, k2), kar(2.3, 1.5, k2)], elArka: [0.6, 2.4], bak: [0.45, 0], konus: kon(t, S_EV), agizG: 0.6 }, t); if (k2 <= 0.5) { posetCiz(g, e.elOn[0] + 8, e.elOn[1] + 190, 0.9, 1); elCiz(g, EV, 106, e.elOn, 1, 'yumruk', t, 0.4); } } });
  }, { gec: { tip: 'sis', s: 0.7 } }),
  // "Kasiyer tek tek bunları okutup geri iade aldı."
  plan(27.44, 30.32, (u, t) => kamYol(t, [[27, 590, 1030, 1.04], [30.8, 610, 1035, 1.1]]), (ctx, t) => {
    const b = akisBip(t, 27.2, 0.46, 1.1, 6);
    kasada(ctx, t, { bip: b, yuru: t * 110, kas(k) { yuz(k, 'acik', [-0.35, 0.65], 0.4, 0.1, 0); k.basEgim = 5 + 1.5 * Math.sin(t * 6); el(k, [-1.15 + 0.3 * b, 1.42], [0.7 - 0.2 * b, 1.46], 34, -36); }, urun(g) { akis(g, t, 27.2, 0.46, 1.1, 6); kut(g, 960, 1176, 150, 66, 10, '#b98a5e', 5, KONTUR); kut(g, 976, 1196, 118, 12, 4, '#a07448', 3, KONTUR); kut(g, 976, 1216, 118, 12, 4, '#a07448', 3, KONTUR); }, mus(g) { golge(g, 236, 1668, 140, 0.32); yanKisi(g, EV, { x: 236, zemin: 1662, R: 106, yon: 1, har: 0, faz: 0.6, egim: 2, basEgim: 2, elOn: [1.0, 1.9], elArka: [0.95, 2.0], bak: [0.45, 0.2], agizG: 0.7 }, t); } });
  }, { gec: { tip: 'sis', s: 0.6 } }),
  // "Sonra dedim: Bunları tekrar kasadan geç, alıyorum."
  plan(30.32, 33.16, (u, t) => kamYol(t, [[30, 480, 1000, 1.2], [33.6, 500, 990, 1.3]]), (ctx, t) => {
    const k2 = gc(t, 31.0, 31.4), s = gc(t, 31.9, 32.3);
    kasada(ctx, t, { kas(k) { yuz(k, s > 0.4 ? 'genis' : 'acik', [-0.7, 0], 0.4 + 0.5 * s, 0, 0.1); k.basEgim = -3 * s; }, urun(g) { [0, 1, 3, 4].forEach((q, i) => urunCiz(g, q, 440 + i * 104, 1242, 0.94)); }, mus(g) { golge(g, 236, 1668, 140, 0.32); yanKisi(g, EV, { x: 236, zemin: 1662, R: 106, yon: 1, har: 0, faz: 0.6, egim: 4, basEgim: 2 + 1.6 * Math.sin(t * 3), elOn: [kar(1.0, 1.95, k2), kar(1.9, 1.1 + 0.12 * Math.sin(t * 5), k2)], elArka: [0.95, 2.1], bak: [0.45, 0], konus: kon(t, S_EV), mutlu: t > 32.85 }, t); } });
  }, { gec: { tip: 'sis', s: 0.6 } }),
  // "Suratıma baktı ve dalga mı geçiyorsunuz siz dedi."
  plan(33.16, 36.02, (u, t) => kamYol(t, [[32.8, 850, 970, 1.5], [36.4, 850, 960, 1.62]]), (ctx, t) => {
    const s = gc(t, 34.3, 34.6), k0 = gc(t, 33.3, 33.6);
    kasada(ctx, t, { kas(k) { yuz(k, 'genis', [-0.6, 0], 0.8 - 0.5 * s, 0.3 * s, 0); k.agiz = soz(t, S_KS, { acik: 0.12 * k0 * (1 - s), gulum: -0.2 }); k.don = -0.2; k.basEgim = -5 * k0 + 2 * Math.sin(t * 4) * s; el(k, [kar(-1.05, -1.7, s), kar(1.42, 0.95, s)], [kar(0.95, 1.7, s), kar(1.5, 0.95, s)], -30 * s, 30 * s); } });
  }, { gec: { tip: 'iceri', s: 0.6, p: [820, 900], g: 0.6 } }),
  // "Hayır geçmiyorum dedim. He, bir de sucuk varmış, onu da hediye alayım dedim."
  plan(36.02, 39.86, (u, t) => kamYol(t, [[35.6, 400, 990, 1.3], [38.0, 430, 980, 1.38], [40.2, 480, 990, 1.36]]), (ctx, t) => {
    const h = gc(t, 36.1, 36.4) * (1 - gc(t, 37.1, 37.4)), p2 = gc(t, 37.9, 38.3);
    kasada(ctx, t, { kas(k) { yuz(k, 'acik', [-0.7, 0.1], 0.4, 0.15, -0.1); k.basEgim = 2; }, urun(g) { [0, 1, 3, 4].forEach((q, i) => urunCiz(g, q, 440 + i * 104, 1242, 0.94)); }, mus(g) { golge(g, 236, 1668, 140, 0.32); yanKisi(g, EV, { x: 236, zemin: 1662, R: 106, yon: 1, har: 0, faz: 0.6, egim: 3 + 3 * p2, basEgim: 4 * h * Math.sin(t * 8) + 2 * Math.sin(t * 2.8), elOn: [1.0 + 0.8 * p2 + 0.4 * h, 1.9 - 1.2 * p2 - 0.6 * h], elArka: [0.95, 2.1], bak: [0.45, 0], konus: kon(t, S_EV), mutlu: t > 39.56 }, t); } });
    if (p2 > 0.02) { ctx.save(); ctx.globalAlpha = p2; ctx.translate(560, 800); ctx.scale(0.6 + 0.4 * p2, 0.6 + 0.4 * p2); for (const [x, y, r] of [[-150, 130, 13], [-120, 92, 21]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); boya(ctx, '#fffdf8', KONTUR, 5); } ctx.beginPath(); ctx.ellipse(0, 0, 146, 108, 0, 0, 7); boya(ctx, '#fffdf8', KONTUR, 5); sucukCiz(ctx, 0, 6, 1.05, 0.05 * Math.sin(t * 3)); ctx.restore(); }
  }, { gec: { tip: 'sis', s: 0.6 } }),
  // "Tek tek girdi ve sucuğu verdi."
  plan(39.86, 41.64, (u, t) => kamYol(t, [[39.5, 580, 1020, 1.1], [42, 560, 1010, 1.18]]), (ctx, t) => {
    const b = akisBip(t, 39.2, 0.34, 0.9, 4), v = gc(t, 40.75, 41.1), al = gc(t, 41.1, 41.4);
    kasada(ctx, t, { bip: b, yuru: t * 110, kas(k) { yuz(k, 'acik', [-0.5 - 0.15 * v, 0.55 - 0.45 * v], 0.3, 0.1, -0.05); el(k, [kar(-1.15, -2.35, v), kar(1.42, 0.95, v)], [0.8, 1.46], 20, -36); if (v > 0.4) k.elTipA = 'yumruk'; }, urun(g, k) { akis(g, t, 39.2, 0.34, 0.9, 4, 470, 960); posetCiz(g, 1010, 1240, 0.86, gc(t, 39.4, 40.8)); const E = elYeri(k, k.elA); if (v > 0.05) sucukCiz(g, E[0] - 6, E[1] + 70, 0.84, 0.05 * Math.sin(t * 5)); }, mus(g) { golge(g, 236, 1668, 140, 0.32); yanKisi(g, EV, { x: 236, zemin: 1662, R: 106, yon: 1, har: 0, faz: 0.6, egim: 3, basEgim: 1, elOn: [kar(1.0, 2.35, al), kar(1.9, 1.25, al)], elArka: [0.95, 2.1], bak: [0.45, 0], mutlu: al > 0.4 }, t); } }); for (let i = 0; i < 7; i++) parilti(ctx, 610 + 130 * Math.cos(i * 0.9 + t), 1130 + 100 * Math.sin(i * 0.9 + t), 9 + 4 * (i % 3), v * (0.5 + 0.5 * Math.sin(t * 6 + i * 2)), '#ffe08a');
  }, { gec: { tip: 'sis', s: 0.6 } }),
  // "Sonra kulağına eğildim: Demin gelen yaşlı kadının çocuğuyum ben."
  plan(41.64, 45.84, (u, t) => kamYol(t, [[41.2, 640, 980, 1.3], [43.2, 690, 955, 1.55], [46.2, 700, 950, 1.7]]), (ctx, t) => {
    const e = gc(t, 41.9, 42.9), s = gc(t, 44.9, 45.3);
    kasada(ctx, t, { elsiz: true, kas(k) { k.x = 850 - 14 * e; k.egim = -5 * e; yuz(k, s > 0.3 ? 'genis' : 'acik', [-0.75 + 0.5 * s, 0.1], 0.35 + 0.6 * s, 0, -0.1); k.agiz.acik = 0.2 * s; k.don = 0.1 * e; k.basEgim = -5 * e + 2 * s; el(k, [-1.05, 1.42], [0.95, 1.5], 34, -30); }, yuzUst(g, k) { kizar(g, k, 0.7 * s); }, mus(g) { const x = 330 + 120 * e; golge(g, 300, 1668, 140, 0.32); yanKisi(g, EV, { x, zemin: 1662, R: 104, yon: 1, har: 0.12 * e, faz: 0.6, egim: 3 + 14 * e, basEgim: -4 * e + 1.2 * Math.sin(t * 3), elOn: [kar(1.0, 1.55, e), kar(1.9, 0.2, e)], elArka: [0.95, 2.1], bak: [0.45, 0], konus: kon(t, S_EV) * 0.8 }, t); } });
  }, { gec: { tip: 'sis', s: 0.6 } }),
  // "Kasiyer nasıl mahcup oldu, suratını görmeniz lazımdı."
  plan(45.84, 48.78, (u, t) => kamYol(t, [[45.4, 850, 975, 1.54], [49.2, 850, 960, 1.7]]), (ctx, t) => {
    const s = gc(t, 46.2, 46.9), y = gc(t, 47.2, 47.7);
    kasada(ctx, t, { elsiz: true, kas(k) { yuz(k, y > 0.5 ? 'yari' : 'genis', [-0.4 * (1 - y), 0.1 + 0.6 * y], 0.9, -0.5 * s, -0.3); k.don = -0.1; k.basEgim = 3 + 7 * y + 1.2 * Math.sin(t * 1.6); el(k, [kar(-1.05, -0.62, s), kar(1.42, 0.16, s)], [kar(0.95, 0.62, s), kar(1.5, 0.16, s)], 24, -24); }, yuzUst(g, k) { kizar(g, k, 0.55 + 0.45 * s); for (const q of [-1, 1]) elCiz(g, KS, 104, elYeri(k, q < 0 ? k.elA : k.elB), q, 'acik', t, derece(-q * 24)); const [x, y2] = kafaMerkezi(k), u2 = (t * 0.6) % 1; g.save(); g.globalAlpha *= s * Math.sin(Math.PI * u2); damlaCiz(g, x + 84, y2 - 60 + 40 * u2, 13, { hale: 0 }); g.restore(); } });
  }, { gec: { tip: 'iceri', s: 0.6, p: [800, 900], g: 0.6 } }),
  // "Annem üzülmesin diye bu hayatta her şeyi yaparım."
  plan(48.78, 51.8, (u, t) => kamYol(t, [[48.4, 640, 1010, 1.12], [50.2, 660, 1020, 1.22], [52.2, 670, 1015, 1.28]]), (ctx, t) => {
    salonM(ctx, t); const v = gc(t, 49.3, 49.8), s = gc(t, 50.0, 50.3);
    isikli(ctx, g => { salonKanepe(g); const a = evdeAnne(g, t, 96); yuz(a, s > 0.4 ? 'mutlu' : 'genis', [-0.7, 0.3 - 0.2 * s], 0.9, 0, 0.5 + 0.5 * s); a.agiz.acik = 0.35 * v * (1 - gc(t, 50.8, 51.3)); a.agiz.sekil = 'A'; a.don = -0.28; a.basEgim = -5 * s; el(a, [kar(-0.4, -1.5, v), kar(2.3, 1.75, v)], [kar(0.42, 0.24, s), kar(2.3, 1.66, s)], 30, kar(-48, -62, s)); nefes(a, t); insanCiz(g, AN, a, t);
      golge(g, 440, 1466, 180, 0.32); const e = yanKisi(g, EV, { x: 440, zemin: 1462, R: 100, yon: 1, diz: true, egim: 5 + 2 * s, basEgim: -2, elOn: [kar(1.4, 2.35, v), kar(1.7, 0.95, v)], elArka: [1.5, 1.6], bak: [0.45, -0.05], mutlu: s > 0.3, gul: s > 0.6 }, t); sucukCiz(g, e.elOn[0] + 10, e.elOn[1] - 34, 0.86, 0.05 * Math.sin(t * 4)); elCiz(g, EV, 100, e.elOn, 1, 'acik', t, 0.2); }, GUN); if (s > 0.2) sevgiKalp(ctx, 720, 860, t, 50.1, 8);
  }, { gec: { tip: 'isik', s: 0.9, p: [540, 860], o: 0.4 }, on: HAVA_G }),
  // "Sen de yaparım diyorsan beğen."  (birlikte sucuklu yumurta)
  plan(51.8, 53.76, KM(540, 1010, 1.08, 960, { zoom: 0.08 }), (ctx, t) => {
    mutfakM(ctx, t); const s = Math.sin(t * 2.2); isikli(ctx, g => { const a = dur(760, 1590, 104, t, 1.7); yuz(a, 'mutlu', [-0.6, 0], 0.7, 0, 1); a.don = -0.24; a.basEgim = -6 + s; el(a, [-0.5, 2.5], [0.6, 2.9], 40, -60); nefes(a, t); insanCiz(g, AN, a, t); const p = dur(330, 1600, 108, t, 0.4); yuz(p, 'mutlu', [0.6, 0], 0.7, 0, 1); p.don = 0.24; p.basEgim = 6 - s; el(p, [-0.6, 2.7], [0.5, 2.5], 50, -40); nefes(p, t); insanCiz(g, EV, p, t); sofraBos(g, 1316); sahanda(g, 540, 1326, 1.06, t); urunCiz(g, 1, 226, 1346, 0.9); cayBardagi(g, 838, 1290, 0.66, 0, t); }, GUN); sevgiKalp(ctx, 545, 880, t, 52.0, 6);
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_G }),
  // kapanış: tepede anne ve evladı
  plan(53.76, 59.96, KM(540, 985, 1.0, 960, { zoom: 0.05, dy: -14 }), (ctx, t) => {
    tepeM(ctx, t); const e = Math.sin(t * 1.3); isikHale(ctx, 540, 1240, 460, 0.45, '#fff3c8');
    isikli(ctx, g => { golge(g, 540, 1690, 330, 0.26); const a = dur(660, 1684, 92, t, 1.7); yuz(a, Math.sin(t * 0.9) > -0.3 ? 'mutlu' : 'acik', [-0.4, 0], 0.6, 0, 0.95); a.basEgim = -7 + e; el(a, [-0.32, 1.95], [0.34, 1.85], 42, -46); nefes(a, t); insanCiz(g, AN, a, t); const p = dur(424, 1690, 98, t, 0.4); yuz(p, 'mutlu', [0.4, 0], 0.7, 0, 1); p.don = 0.14; p.basEgim = 5 + e; el(p, [-1.12, 2.85], [1.12, 2.7], 6, -6); nefes(p, t); insanCiz(g, EV, p, t); }, { sol: false, a: 0.2, b: 0.12, isik: '#fff0c8', golge: '#4a3a6a' });
  }, { gec: { tip: 'isik', s: 1.2, p: [540, 800], o: 0.4 }, on: (ctx, t) => { huzme(ctx, t, 0.4, 860, '#fff0c8'); yaprakYagmuru(ctx, t, 16); } }),
];


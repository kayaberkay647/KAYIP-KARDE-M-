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
const cokmus = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.3 * R * c; p.bacak = { diz: true }; return p; };
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const kolBoya = (g, n, w, r, lw) => { g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = w + lw * 2; g.beginPath(); g.moveTo(...n[0]); g.quadraticCurveTo(...n[1], ...n[2]); g.stroke(); g.strokeStyle = r; g.lineWidth = w; g.stroke(); };
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const BASLIK = { satir: [['Annene', 118], ['Hizmet', 168, 1]], y: 150, son: 2.6 };
const KAP = { t0: 25.4, y: 300, satir: [['Annesini seven', 104], ['bizimle kalsın', 118, 1]], ren: ['#ff8a92', '#ee4a72'], el: 'ogulM' };

// Anlatıcı hiç görünmez; bütün sözler anlatıma aittir, sahnedeki kimsenin ağzı oynamaz.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const Q0 = KARAKTER, AN = Q0.anneM, AG = Q0.anneGencM, EV = Q0.ogulM, EC = Q0.ogulCocukM, BB = Q0.babaM, TR = Q0.torunM;
const GUN = { sol: true, a: 0.2, b: 0.12, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.22, b: 0.32, isik: '#ffc98a', golge: '#262454' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.45, 820, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#ffdca8');
// kanepeden doğrulma: e 0 → 1
const kalkis = (x, z, R, t, faz, e) => { const p = otur(x, z, R, t, faz); p.y -= 0.56 * R * e; if (e > 0.25) p.bacak = { A: [-0.62, 5.55 - 0.5 * (1 - e)], B: [0.62, 5.55 - 0.5 * (1 - e)] }; return p; };
// uyuyan anne (kanepede, başı kırlente yaslanmış); k: battaniye ne kadar çekildi, o: öksürük
function uyuyanAnne(g, x, z, R, t, k, o = 0) {
  const p = otur(x, z - 4 * o * Math.abs(Math.sin(t * 22)), R, t, 0.7); yuz(p, 'kapali', [0, 0.3], 0.55, 0, 0.3 + 0.4 * k - 0.5 * o); p.basEgim = 13 - 3 * k; p.basY = 0.06; el(p, [-0.42, 2.2 - 1.0 * o], [0.5, 2.3], 50, -50); nefes(p, t, 1.4); insanCiz(g, AN, p, t);
  if (k > 0.02) battaniye(g, x - 1.24 * R, x + 1.24 * R, kar(p.y + 4.1 * R, p.y + 0.86 * R, k), z - 14, 8, '#e58f80', '#fbe3c4'); return p;
}

const CEKIMLER = [
  // "Annene hizmet etmek, Kur'an okumandan daha hayırlıdır."
  plan(0, 2.92, (u, t) => kamYol(t, [[-1, 560, 940, 1], [2.1, 570, 950, 1.03], [3.6, 640, 1010, 1.12]]), (ctx, t) => {
    salonM(ctx, t); const g1 = aralik(t, -0.5, 1.0), x = kar(120, 470, g1), v = gc(t, 1.05, 1.6), m = gc(t, 1.9, 2.4);
    isikli(ctx, g => { salonKanepe(g); golge(g, 840, 1392, 130, 0.28); const a = otur(846, 1400, 88, t, 0.7); yuz(a, m > 0.5 ? 'mutlu' : 'acik', [-0.8, 0.2], 0.7, 0, 0.6 + 0.4 * m); a.don = -0.3; a.basEgim = -4 - 3 * m; el(a, [-0.5, 2.4], [0.55, 2.45], 44, -44); const kx = kar(690, 716, v), ky = kar(1120, 1078, v); if (v > 0.3) { a.elA = hedef(a, 1, kx + 30, ky + 14); a.elAciA = derece(-24); } nefes(a, t); insanCiz(g, AN, a, t); sehpa(g, 90, 1400, 1.05); rahleCiz(g, 90, 1412, 0.72);
      const y = yuruyen(g, EV, x, 1452, 96, t, { v: 200, har: 0.75 * (1 - gc(t, 0.85, 1.05)), egim: 3 + 9 * v, basEgim: 2 + 3 * v, elOn: [1.5 + 0.55 * v, 1.62 - 0.02 * v], elArka: [1.34 + 0.4 * v, 1.8], bak: [0.5, 0], mutlu: m > 0.6 }); suBardagi(g, y.elOn[0] + 14, y.elOn[1] - 34, 0.78, 0.8); }, GUN);
    if (m > 0.2) sevgiKalp(ctx, 800, 800, t, 1.95, 5);
  }, { on: HAVA_G }),
  // "Annene hizmet etmek için ayağa kalkman,"
  plan(2.92, 5.16, KM(620, 1010, 1.02, 960, { zoom: 0.06, dx: 30 }), (ctx, t) => {
    salonM(ctx, t); const kalk = gc(t, 3.92, 4.3), kos = gc(t, 4.28, 4.74), ax = kar(1270, 1010, aralik(t, 2.7, 4.6)), al = gc(t, 4.62, 4.86), ex = kar(600, 664, kos);
    isikli(ctx, g => { salonKanepe(g); if (kos < 0.03) { golge(g, 600, 1420, 130, 0.3); const p = kalkis(600, kar(1404, 1424, kalk), 92, t, 0.3, kalk); yuz(p, 'acik', [0.85 * gc(t, 3.4, 3.7), -0.1], 0.6 + 0.4 * kalk, 0, 0.45); p.don = 0.3 * gc(t, 3.4, 3.7); p.basEgim = 3 * gc(t, 3.4, 3.7); el(p, [kar(-0.6, -1.2, kalk), kar(2.3, 2.5, kalk)], [kar(0.6, 1.5, kalk), kar(2.3, 1.9, kalk)], kar(40, 0, kalk), kar(-40, 20, kalk)); nefes(p, t); insanCiz(g, EV, p, t); }
      const a = yuruyen(g, AN, ax, 1452, 86, t, { yon: -1, v: 110, har: 0.6 * (1 - al), egim: 10 - 5 * al, basEgim: 4 - 10 * al, elOn: [1.35, 2.62], elArka: [0.9, 2.75], bak: [0.4, 0.2 - 0.5 * al], mutlu: al > 0.6 }); const s = 0.05 * Math.sin(t * 7) * (1 - al); pazarCantasi(g, a.elArka[0] + 8, a.elArka[1] - 6, 0.74, s, '#cfe0c4');
      if (kos >= 0.03) { const e = yuruyen(g, EV, ex, 1450, 94, t, { v: 260, har: 0.7 * (1 - al), egim: 4 + 3 * al, basEgim: 3 * al, elOn: [1.4 + 0.5 * al, 1.9 + 0.55 * al], elArka: [1.2 + 0.3 * al, 2.0 + 0.5 * al], bak: [0.5, 0] }); if (al >= 0.5) { pazarCantasi(g, e.elOn[0], e.elOn[1] - 8, 0.8, 0.04 * Math.sin(t * 5)); g.save(); elCiz(g, EV, 94, e.elOn, 1, 'yumruk', t, 0.4); g.restore(); } }
      if (al < 0.5) pazarCantasi(g, a.elOn[0], a.elOn[1] - 6, 0.8, s); }, GUN);
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_G }),
  // "sadaka vermenden daha hayırlıdır."  (altın terazide iki kefe)
  plan(5.16, 7.14, KM(540, 960, 1.0, 960, { zoom: 0.06 }), (ctx, t) => {
    bulanik(ctx, 'tepeBul', g => tepeM(g, 0), 12, 540, 1000, 1.05); bokeh(ctx, t, [[150, 300, 46, '#fff2c0', 0], [900, 420, 38, '#ffe6b0', 1], [320, 620, 26, '#fff6d8', 2], [980, 980, 34, '#ffd9e0', 3], [80, 1080, 30, '#fff2c0', 1]], 0.6); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 800, 800, '#fff4cc', 0.45); ctx.restore(); const k = yumusak(aralik(t, 6.0, 6.7)), a = kar(-0.26, 0.24, k) + 0.03 * Math.sin((t - 6.7) * 9) * Math.exp(-3 * Math.max(0, t - 6.7)) * (t > 6.7 ? 1 : 0), dus = gc(t, 5.2, 5.4);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540 + 292, 1010 + 292 * Math.sin(a), 330, '#ffe6a0', 0.8 * k); ctx.restore();
    isikli(ctx, g => buyukTerazi(g, 540, 790, 292, a, c => { const r = rastgele(4); for (let i = 0; i < 26; i++) { const row = i < 11 ? 0 : i < 19 ? 1 : i < 24 ? 2 : 3, n = [11, 8, 5, 2][row], q = i - [0, 11, 19, 24][row]; sikke(c, (q - (n - 1) / 2) * 24 + r() * 6, -8 - row * 19, 21, r() * 0.4 - 0.2, 0.42 + r() * 0.3); } }, c => { c.save(); c.translate(0, 4); const an = cokmus(56, -2, 42, t, 0.7); yuz(an, 'mutlu', [-0.5, 0.2], 0.6, 0, 0.9); an.basEgim = -5; el(an, [-1.1, 1.7], [0.5, 2.4], 20, -40); nefes(an, t); insanCiz(c, AN, an, t); const y = yanKisi(c, EV, { x: -84, zemin: 0, R: 42, yon: 1, diz: true, egim: 7, basEgim: -4, elOn: [1.7, 1.2], elArka: [1.5, 1.4], bak: [0.4, -0.3], mutlu: true }, t); suBardagi(c, y.elOn[0] + 6, y.elOn[1] - 18, 0.42, 0.8); c.restore(); }), { sol: false, a: 0.12, b: 0.08, isik: '#fff2c8' });
    ctx.save(); const hx = kar(-60, 232, dus) - 280 * gc(t, 6.1, 6.7), hy = 610; ctx.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const v = (t - 5.36 - i * 0.16) / 0.34; if (v > 0 && v < 1) sikke(ctx, 262 + 10 * Math.sin(i * 3), kar(650, 850, v * v), 21, i, Math.abs(Math.cos(v * 9 + i)) * 0.8 + 0.1); } kolBoya(ctx, [[hx - 420, hy - 190], [hx - 210, hy - 80], [hx - 24, hy - 8]], 92, EV.ust.renk, 7); elCiz(ctx, EV, 128, [hx, hy], 1, 'acik', t, derece(118)); ctx.restore(); if (k > 0.3) sevgiKalp(ctx, 850, 960, t, 6.35, 6);
  }, { gec: { tip: 'isik', s: 0.7, p: [540, 780], o: 0.35 }, on: (ctx, t) => havadaToz(ctx, t, 30, 0.8, '#fff6d4') }),
  // "Annenle sofraya oturup bir lokma annene yedirmen,"
  plan(7.14, 10.02, KM(540, 990, 1.02, 960, { zoom: 0.12, dy: -10 }), (ctx, t) => {
    mutfakM(ctx, t); const al = gc(t, 7.9, 8.4), ver = gc(t, 8.75, 9.3), cig = gc(t, 9.36, 9.52), T = 1300;
    isikli(ctx, g => { const a = dur(778, 1590, 106, t, 0.7); yuz(a, cig > 0.4 ? 'mutlu' : 'acik', [-0.75, 0.3 - 0.2 * ver], 0.75, 0, 0.6 + 0.35 * cig); a.don = -0.34; a.basEgim = -6 * ver; a.agiz.acik = 0.45 * ver * (1 - cig); a.basY = 0.012 * cig * Math.sin(t * 11); el(a, [-0.6, 2.9], [0.6, 2.9], 60, -60); nefes(a, t); insanCiz(g, AN, a, t);
      const p = dur(300, 1604, 112, t, 0.3); yuz(p, ver > 0.6 ? 'mutlu' : 'acik', [0.8, 0.5 - 0.5 * al], 0.6, 0, 0.75); p.don = 0.34; p.basEgim = 5; p.egim = 4 * ver; el(p, [-0.7, 2.8], [0.9, 2.6], 60, 0); const [ax, ay] = kafaMerkezi(a), H = [kar(kar(420, 470, al), ax - 1.36 * 106, ver), kar(kar(1236, 1110, al), ay + 0.86 * 106, ver)], K2 = [H[0] + kar(-10, 72, al), H[1] + kar(40, -22, al)]; p.elB = hedef(p, 1, H[0], H[1]); nefes(p, t); insanCiz(g, EV, p, t); sofraM(g, T, t); const kol = elYeri(p, p.elB); if (cig < 0.8) kasik(g, kol[0] + kar(20, 100, al), kol[1] + kar(46, -20, al), 0.86, kar(2.0, 3.0, al), al > 0.3); elCiz(g, EV, 112, kol, 1, 'yumruk', t, derece(24)); }, GUN);
    if (cig > 0.3) sevgiKalp(ctx, 560, 720, t, 9.42, 5);
  }, { gec: { tip: 'iceri', s: 0.9, p: [832, 1010], g: 0.8 }, on: HAVA_G }),
  // "birçok nafile ibadetten,"  (gece, seccadesinde; annesi kanepede üşümüş)
  plan(10.02, 11.74, KM(560, 1000, 1.0, 960, { zoom: 0.10, dy: 20 }), (ctx, t) => {
    salonM(ctx, t, 1); const d = gc(t, 11.1, 11.5), o = gc(t, 10.95, 11.1) * (1 - gc(t, 11.45, 11.6));
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 1120, 760, 620, '#ffc27a', 0.5); ctx.restore();
    isikli(ctx, g => { lambader(g, 1150, 1330, 560, 1); salonKanepe(g, 1); uyuyanAnne(g, 830, 1400, 86, t, 0, o); }, GEC); seccade(ctx, 330, 1420, 1540, 176, 214);
    isikli(ctx, g => { golge(g, 330, 1486, 190, 0.45); const p = cokmus(330, 1484, 98, t, 0.3); yuz(p, d > 0.3 ? 'acik' : 'kapali', [0.85 * d, 0.0], 0.5, 0, 0.35); p.don = 0.32 * d; p.basEgim = 6 - 5 * d; el(p, [-0.55, 1.55], [0.55, 1.55], 26, -26); nefes(p, t, 1.4); insanCiz(g, EV, p, t); for (const s of [-1, 1]) elCiz(g, EV, 98, elYeri(p, s < 0 ? p.elA : p.elB), s, 'acik', t, derece(-s * 26)); }, GEC);
  }, { gece: 1, ton: ['#8a7ad8', 0.08], gec: { tip: 'sis', s: 0.9 }, on: HAVA_N }),
  // "gece namazından daha hayırlıdır."  (annesinin üstünü örter)
  plan(11.74, 13.6, KM(640, 1040, 1.12, 960, { zoom: 0.10, dx: 14, dy: 0 }), (ctx, t) => {
    salonM(ctx, t, 1); const k = gc(t, 11.95, 12.7), op = gc(t, 12.85, 13.2); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 1120, 760, 620, '#ffc27a', 0.5); hale(ctx, 780, 1080, 420, '#ffd48a', 0.3 * k); ctx.restore();
    isikli(ctx, g => { lambader(g, 1150, 1330, 560, 1); salonKanepe(g, 1); const a = uyuyanAnne(g, 800, 1400, 92, t, k, 0); golge(g, 424, 1458, 190, 0.4); yanKisi(g, EV, { x: 424, zemin: 1452, R: 98, yon: 1, har: 0, faz: 0.6, egim: 12 + 3 * op, basEgim: 5, elOn: [kar(1.6, 2.2, k), kar(3.1, 1.52, k)], elArka: [kar(1.5, 2.0, k), kar(3.2, 1.7, k)], bak: [0.4, 0.4], mutlu: op > 0.5 }, t); }, GEC); if (op > 0.2) sevgiKalp(ctx, 700, 840, t, 12.8, 5);
  }, { gece: 1, ton: ['#8a7ad8', 0.08], gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // "Anneye, babaya iyilik yapmak"
  plan(13.6, 15.7, KM(540, 1110, 1.04, 960, { zoom: 0.03 }), (ctx, t) => {
    kosuYolu(ctx, t, 108 * (t - 12)); const Z = 1566, v = 108, e = 4 * Math.sin(t * 2.2);
    isikli(ctx, g => { const a = yuruyen(g, BB, 250, Z - 8, 98, t, { v, har: 0.5, f: 1.1, egim: 3, elOn: [1.15, 2.3], bak: [0.4, -0.1], basEgim: -2, mutlu: Math.sin(t * 2.1) > 0.3 }); baston(g, a.elOn[0] + 2, a.elOn[1] - 14, Z - 2, 0.9); yuruyen(g, AN, 806, Z - 10, 92, t, { v, har: 0.5, f: 2.2, egim: 2, elArka: [-0.9, 2.1], elOn: [0.9, 2.3], bak: [0.4, 0], mutlu: Math.sin(t * 1.9 + 1) > 0 }); const o = yuruyen(g, EV, 540, Z, 100, t, { v, har: 0.6, elOn: [1.62, 2.05], elArka: [-1.5, 2.1], bak: [0.4, 0], basEgim: -3, mutlu: true }); }, GUN);
    yaprakYagmuru(ctx, t, 18);
  }, { gec: { tip: 'yaprak', s: 1.1, ren: ['#f6c2cc', '#fbe4e4', '#ee9dad', '#f9d7dc', '#cfe0a0'] }, on: HAVA_G }),
  // "ve itaat etmek en büyük farzlardandır."  (el öpme)
  plan(15.7, 18.18, (u, t) => kamYol(t, [[15.2, 660, 1030, 1.02], [16.9, 640, 1040, 1.1], [18.8, 650, 1035, 1.08]]), (ctx, t) => {
    salonM(ctx, t); const k = gc(t, 15.95, 16.4), al = gc(t, 16.75, 17.05);
    isikli(ctx, g => { kanepe(g, 470, 1190, 700); golge(g, 980, 1396, 130, 0.28); golge(g, 730, 1396, 130, 0.28); const q = otur(1000, 1400, 92, t, 1.9); yuz(q, 'mutlu', [-0.6, 0.2], 0.5, 0, 0.85); q.don = -0.25; q.basEgim = -4; el(q, [-0.55, 2.4], [0.55, 2.4], 44, -44); nefes(q, t); insanCiz(g, BB, q, t);
      golge(g, 356, 1470, 210, 0.36); yanKisi(g, EV, { x: 356, zemin: 1464, R: 100, yon: 1, diz: true, egim: 12 * k - 3 * al, basEgim: kar(0, 8, k) + 10 * al, elOn: [1.9, 0.62 - 0.42 * al], elArka: [1.8, 0.8 - 0.42 * al], bak: [0.4, 0.3], mutlu: k > 0.7 }, t);
      const a = otur(752, 1400, 90, t, 0.7); yuz(a, k > 0.6 ? 'mutlu' : 'acik', [-0.7, 0.4], 0.75, 0, 0.6 + 0.35 * k); a.don = -0.3; a.basEgim = -7 * k; const hx = kar(660, 578, k), hy = kar(1160, kar(1086, 1040, al), k); el(a, [0, 0], [-0.7, 2.0], 0, -30); a.elA = hedef(a, 1, hx, hy); a.elAciA = derece(-78); a.elB = [0.5, 2.4]; a.elAciB = derece(-44); nefes(a, t); insanCiz(g, AN, a, t); }, GUN); if (k > 0.8) sevgiKalp(ctx, 640, 860, t, 16.7, 6);
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // "Bunun ispatı ise Allah'ın şu ayetidir:"
  plan(18.18, 21.04, KM(540, 1010, 1.02, 960, { zoom: 0.16, dy: 70 }), (ctx, t) => {
    salonBulanik(ctx, t, 9, 1.05); const n = gc(t, 19.0, 20.4); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1000, 560 + 120 * n, '#fff0b8', 0.55 + 0.35 * n); ctx.restore();
    isikli(ctx, g => { golge(g, 200, 1466, 170, 0.32); golge(g, 900, 1466, 170, 0.32); const e = 1.2 * Math.sin(t * 1.1); yanKisi(g, EV, { x: 190, zemin: 1462, R: 94, yon: 1, diz: true, egim: 5 + e, basEgim: 9, elOn: [1.05, 2.75], elArka: [0.9, 2.85], bak: [0.4, 0.8] }, t); yanKisi(g, AN, { x: 900, zemin: 1462, R: 88, yon: -1, diz: true, egim: 5 - e, basEgim: 9, elOn: [1.0, 2.7], elArka: [0.9, 2.8], bak: [0.4, 0.8], mutlu: n > 0.5 }, t); golge(g, 540, 1440, 210, 0.35); rahleCiz(g, 540, 1430, 1.5); }, GUN); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1130, 300, '#fff4c4', 0.5 * n); ctx.restore(); for (let i = 0; i < 9; i++) { const q = (t * 0.28 + i / 9) % 1; parilti(ctx, 540 + 170 * Math.sin(i * 2.4 + t * 0.4), 1130 - 420 * q, 9 + (i % 3) * 5, n * Math.sin(Math.PI * q), '#fff0b0'); }
  }, { gec: { tip: 'iceri', s: 1.0, p: [540, 1000], g: 0.6 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.8, '#fff0c4') }),
  // "Biz insana, anne babasına iyi davranmasını emrettik."  (önce anne çocuğunu yürütür; yıllar geçer, evlat annesini)
  plan(21.04, 24.62, KM(540, 1110, 1.05, 960, { zoom: 0.03 }), (ctx, t) => {
    const d = t > 22.86, v = 130; kosuYolu(ctx, t, 900 + v * (t - 21)); const Z = 1566;
    isikli(ctx, g => { if (!d) { yuruyen(g, AG, 440, Z - 6, 100, t, { v, har: 0.5, egim: 10, basEgim: 9, elOn: [1.55, 2.6], elArka: [0.4, 2.6], bak: [0.5, 0.7], mutlu: Math.sin(t * 2.4) > 0.2 }); golge(g, 664, Z + 2, 70, 0.3); yanKisi(g, EC, { x: 664, zemin: Z, R: 78, yon: 1, faz: t * 5.2, har: 0.9, elArka: [-1.0, 0.9], elOn: [1.2, 1.5 + 0.2 * Math.sin(t * 6)], bak: [0.4, -0.2], gul: true, mutlu: true }, t); }
      else { yuruyen(g, AN, 640, Z - 6, 94, t, { v: 100, har: 0.45, f: 2.2, egim: 5, elArka: [-0.95, 2.2], elOn: [0.8, 2.4], bak: [0.4, 0.1], mutlu: Math.sin(t * 2.0) > -0.2 }); yuruyen(g, EV, 404, Z, 102, t, { v: 100, har: 0.55, egim: 4, basEgim: 5, elOn: [1.5, 2.1], elArka: [0.5, 2.5], bak: [0.5, 0.4], mutlu: Math.sin(t * 2.4) > 0.1 }); } }, GUN);
    yaprakYagmuru(ctx, t, 18);
  }, { gec: { tip: 'iceri', s: 1.1, p: [540, 1040], g: 0.9 }, on: (ctx, t) => { huzme(ctx, t, 0.4, 820, '#fff0c8'); const v = aralik(t, 22.3, 23.42); if (v > 0 && v < 1) yaprakPerde(ctx, v); } }),
  // kapanış: şehre bakan çiçekli tepede üç kuşak
  plan(24.62, 30.5, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -20 }), (ctx, t) => {
    tepeM(ctx, t); const e = Math.sin(t * 1.3); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 520, 1240, 420, '#fff3c8', 0.4); ctx.restore();
    isikli(ctx, g => { golge(g, 330, 1690, 150, 0.32); golge(g, 560, 1690, 150, 0.32); golge(g, 742, 1694, 90, 0.3); arkaKisi(g, EV, { x: 300, zemin: 1686, R: 86, har: 0, egim: 0.8 * e, basEgim: 5 + e, elA: [-1.1, 2.7], elB: [1.35, 2.6] }, t); arkaKisi(g, AN, { x: 528, zemin: 1684, R: 80, har: 0, egim: 0.6 * e, basEgim: -5 + e, elA: [-1.35, 2.5], elB: [1.4, 2.7] }, t); arkaKisi(g, TR, { x: 732, zemin: 1690, R: 84, har: 0, egim: 0.8 * e, basEgim: -6 + e, elA: [-1.35, 1.7], elB: [1.1, 2.6] }, t); }, { sol: false, a: 0.2, b: 0.12, isik: '#fff0c8', golge: '#4a3a6a' });
  }, { gec: { tip: 'isik', s: 1.3, p: [540, 800], o: 0.4 }, on: (ctx, t) => { huzme(ctx, t, 0.4, 860, '#fff0c8'); yaprakYagmuru(ctx, t, 16); } }),
];


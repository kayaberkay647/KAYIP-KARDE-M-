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
const BASLIK = { satir: [['Bana', 128], ['Allah Yeter', 150, 1]], y: 150, son: 3.0 };
const KAP = { t0: 103.5, y: 290, satir: [['“Bana Allah yeter”', 96], ['diyenler burada', 118, 1]], ren: ['#ff9a72', '#e0553c'], el: 'halkA' };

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
const Kne = KARAKTER.nemrutY, Kda = KARAKTER.danisY, Kas = KARAKTER.askerY, Kaz = KARAKTER.askerZ, Kha = KARAKTER.halkA, Khb = KARAKTER.halkB, Khc = KARAKTER.halkC, Khd = KARAKTER.halkD;
const S_N = [[82.36, 84.42], [84.95, 87.5], [87.75, 92.12], [97.72, 98.14], [98.4, 99.12], [100.18, 102.84]], S_K = [[18.34, 20.2], [20.26, 21.5]];
const nemG = (g, x, z, R, t, f, fn) => kisiG(g, Kne, x, z, R, t, f, p => { yuz(p, 'yari', [0, 0], 0.4, 0.8, -0.4); tacli(p); fn && fn(p); });
const nemB = (g, x, y, R, t, f, fn) => bustG(g, Kne, x, y, R, t, f, p => { yuz(p, 'acik', [0, 0], 0.5, 0.6, -0.3); tacli(p); fn && fn(p); });
// sırtında odunla yürüyen (yandan)
const odunlu = (g, K, x, z, R, t, h, yon = 1, o = {}) => { golge(g, x, z + 4, R * 1.8, 0.32); demetY(g, x - yon * 1.25 * R, z - 5.15 * R, R / 92, -yon * 0.95 + 0.03 * Math.sin(t * h)); yanKisi(g, K, Object.assign({ x, zemin: z, R, yon, faz: t * h, har: 0.7, egim: 15, basEgim: -8, bak: [0.5, 0.2], elOn: [0.35, 0.15], elArka: [0.5, 0.35] }, o), t); };
// izleyen kalabalık (arkadan)
const seyirci = (g, t, L) => L.forEach(([K, x, z, R, o], i) => arkaDur(g, K.salvar ? ARKA(K) : K, x, z, R, t, i * 1.3, Object.assign(K.kadin ? { elA: [-0.5, 2.3], elB: [0.5, 2.3] } : {}, o || {})));
const siper = k => ({ elB: ara([0.98, 2.9], [0.8, -1.2], k), elAcik: 14 * k }); // sıcaktan yüzünü koruyan el

const CEKIMLER = [
  // 1. "İbrahim aleyhisselamı ateşe atma adına…"  (Nemrut'un salonunda karar)
  plan(0, 3.95, (u, t) => kamYol(t, [[-0.3, 540, 1010, 0.98], [4.4, 540, 960, 1.12]]), (ctx, t) => {
    tahtY(ctx, t); const k = gc(t, 1.7, 2.3); isikli(ctx, g => { nemG(g, 540, 1392, 88, t, 0.4, p => { p.basEgim = 1.5 * Math.sin(t); p.elA = [-0.6, 1.9]; p.elB = ara([0.95, 2.4], [1.75, -0.5], k); p.elTipB = k > 0.5 ? 'isaret' : 'yumruk'; }); kisiG(g, Kda, 236, 1650, 100, t, 1.2, p => { yuz(p, 'yari', [0.6, -0.4], 0.5, 0.2, -0.1); p.basEgim = 6 + 5 * k; p.elA = [-0.3, 1.9]; p.elB = [0.3, 1.9]; }); kisiG(g, Kaz, 856, 1664, 102, t, 2.2, p => { yuz(p, 'acik', [-0.6, -0.4], 0.5, 0.5, -0.3); p.basEgim = -4; }); }, GEC);
  }, { ton: 0, on: HAVA_N }),
  // 2. "…karar verildikten sonra haber gönderdi: odun toplanacak."  (tellal ferman okur)
  plan(3.95, 9.3, (u, t) => kamYol(t, [[3.5, 540, 1130, 1.0], [9.8, 540, 1090, 1.12]]), (ctx, t) => {
    ovaY(ctx, t, 0); const k = gc(t, 4.6, 5.2), h = gc(t, 7.7, 8.2); isikli(ctx, g => { kut(g, 380, 1390, 320, 70, 10, '#cda07a', 5, KONTUR); kut(g, 350, 1440, 380, 50, 10, '#b98a68', 5, KONTUR); const p = kisiG(g, Kas, 540, 1394, 82, t, 0.5, p => { yuz(p, 'acik', [0, 0.4], 0.6, 0.4, -0.1); p.elA = ara([-0.6, 2.0], [-0.72, 0.95], k); p.elB = ara(ara([0.6, 2.0], [0.72, 0.95], k), [1.95, 0.5], h); p.elTipB = h > 0.5 ? 'acik' : 'yumruk'; p.elAciB = derece(40 * h); }); gorun(g, k, g => { fermanY(g, 540 - 16 * h, 1394 - 4.8 * 82, 0.86, -0.06 * h); elCiz(g, Kas, 82, [540 - 0.72 * 82, 1394 - 4.95 * 82], -1, 'yumruk', t, 0); }); }, GUN);
    isikli(ctx, g => seyirci(g, t, [[Khd, 190, 1660, 92], [Khc, 392, 1700, 88], [Khb, 700, 1692, 92], [Kha, 900, 1664, 92]]), GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 3. "Ve bütün herkes odun topluyor."
  plan(9.3, 12.3, (u, t) => kamYol(t, [[8.9, 480, 1160, 1.02], [12.8, 600, 1160, 1.08]]), (ctx, t) => {
    ovaY(ctx, t, 0); isikli(ctx, g => { yiginY(g, 1010, 1400, 420, 300, 0.7 + 0.1 * (t - 9)); const v = 74 * (t - 9.3); odunlu(g, Khc, 120 + v, 1440, 74, t, 6.2, 1, { mutlu: 0 }); odunlu(g, Khb, 480 + v, 1470, 76, t + 0.7, 6.0); odunlu(g, Khd, -40 + v * 1.25, 1690, 102, t + 0.3, 6.2); odunlu(g, Kha, 420 + v * 1.25, 1730, 104, t + 1.1, 6.4); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 4. "Bir kuyu kazılmış, odun topluyor."
  plan(12.3, 15.05, (u, t) => kamYol(t, [[11.9, 540, 1240, 1.16], [15.5, 540, 1190, 1.02]]), (ctx, t) => {
    ovaY(ctx, t, 0); isikli(ctx, g => { kuyuY(g, 540, 1470, 1.0); yiginY(g, 540, 1530, 620, 420, gc(t, 13.2, 15.6) * 0.62); kuyuOn(g, 540, 1470, 1.0); for (const [K, x, z, R, s, f] of [[Khd, 110, 1560, 92, 1, 0], [Kha, 975, 1580, 94, -1, 0.9]]) { const c = (t * 0.62 + f) % 1, k = Math.sin(Math.PI * Math.min(1, c * 2.2)); kisiG(g, K, x, z, R, t, f, p => { yuz(p, 'yari', [0.7 * s, 0.3], 0.6, 0.2, 0); p.basEgim = 5 * s; p.egim = 5 * s * k; p.elA = s > 0 ? [-0.1, 1.5 - 0.9 * k] : [-1.6, 1.4 - 1.5 * k]; p.elB = s > 0 ? [1.6, 1.4 - 1.5 * k] : [0.1, 1.5 - 0.9 * k]; }); const u = aralik(c, 0.3, 0.86), X = kar(x + 1.4 * s * R, 540 + 90 * s, u), Y = kar(z - 4.9 * R, 1440, u) - 170 * Math.sin(Math.PI * u); if (u > 0 && u < 1) kutukY(g, X, Y, 170, 21, u * 5 * s, 1); } }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 5. "Bir de bir mancınık yapıldı."
  plan(15.05, 18.1, (u, t) => kamYol(t, [[14.6, 520, 1220, 1.1], [18.6, 540, 1160, 1.0]]), (ctx, t) => {
    ovaY(ctx, t, 0); const v = q => { let m = 0; for (const s of [15.3, 15.9, 16.5, 17.1, 17.7]) m = Math.max(m, Math.exp(-Math.pow((t - s - q) * 9, 2))); return m; }; isikli(ctx, g => { golge(g, 600, 1580, 520, 0.3); mancinikY(g, 600, 1560, 1.32, -1); for (const [K, x, z, R, s, q] of [[Khd, 400, 1780, 96, 1, 0], [Kaz, 950, 1730, 96, -1, 0.3]]) { const a = v(q); const p = kisiG(g, K, x, z, R, t, q * 4, p => { yuz(p, 'yari', [0.6 * s, -0.2], 0.6, 0.3, 0.1); p.basEgim = 4 * s; p.elA = s > 0 ? [-0.6, 1.9] : [-1.3, 0.2 + 0.7 * a]; p.elB = s > 0 ? [1.3, 0.2 + 0.7 * a] : [0.6, 1.9]; }); const [X, Y] = elYeri(p, s > 0 ? p.elB : p.elA); tokmakY(g, X, Y, s * (-0.35 + 1.25 * a), 0.8); elCiz(g, K, R, [X, Y], s, 'yumruk', t, 0); } }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 6. "'Ateşin uzağında duralım, İbrahim'i ateşe atalım.'"
  plan(18.1, 21.95, (u, t) => kamYol(t, [[17.7, 560, 970, 1.06], [22.4, 600, 950, 1.18]]), (ctx, t) => {
    ovaBulY(ctx, t, 0, 9, 560, 1080, 1.14); ctx.save(); ctx.globalAlpha = 0.9; ctx.filter = 'blur(5px)'; mancinikY(ctx, 940, 1330, 0.95, -1); ctx.filter = 'none'; ctx.restore(); const k = gc(t, 18.5, 18.9), h = gc(t, 20.1, 20.5); isikli(ctx, g => { bustG(g, Kas, 260, 880, 124, t, 0.6, p => { yuz(p, 'acik', [0.7, 0], 0.6, 0.2, -0.2); p.basEgim = 4 + 5 * Math.sin(t * 3.4) * gc(t, 20.4, 20.8); }); bustG(g, Kaz, 720, 830, 138, t, 1.4, p => { yuz(p, 'acik', [-0.5 + 1.1 * h, 0], 0.6, 0.7, -0.2); kon(p, t, S_K, -0.2); p.basEgim = -3 + 2 * Math.sin(t * 2); p.elA = ara([-0.6, 2.0], [-1.6, 0.9], k * (1 - h)); p.elB = ara([0.95, 2.6], [2.0, -0.1], h); p.elTipA = 'acik'; p.elTipB = h > 0.4 ? 'isaret' : 'yumruk'; p.elAciB = derece(50 * h); }); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 7. "Tabii odun toplamaya başladılar…"  (yığın dağ gibi büyür)
  plan(21.95, 25.15, (u, t) => kamYol(t, [[21.5, 540, 1220, 1.12], [25.6, 540, 1120, 0.98]]), (ctx, t) => {
    ovaY(ctx, t, 0); isikli(ctx, g => { kuyuY(g, 540, 1450, 1.0); yiginY(g, 540, 1510, 780, 740, kar(0.42, 1, yumusak(aralik(t, 21.9, 25.0)))); kuyuOn(g, 540, 1450, 1.0); const v = 60 * (t - 22); odunlu(g, Khb, -150 + v, 1600, 78, t, 6); odunlu(g, Khc, 1230 - v, 1610, 78, t + 0.6, 6.1, -1); odunlu(g, Khd, 20 + v, 1810, 98, t + 0.4, 6.1); odunlu(g, Kha, 1064 - v, 1820, 98, t + 1.2, 6.2, -1); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // 8. "…odunu dört bir tarafından yakmaya başladılar."
  plan(25.15, 28.72, (u, t) => kamYol(t, [[24.7, 540, 1200, 1.1], [29.2, 540, 1130, 1.0]]), (ctx, t) => {
    ovaY(ctx, t, 1); const k = gc(t, 25.5, 26.4), f = yumusak(aralik(t, 26.2, 28.9)); isikli(ctx, g => { kuyuY(g, 540, 1450, 1.0); yiginY(g, 540, 1510, 780, 740, 1); kuyuOn(g, 540, 1450, 1.0); }, GEC);
    for (const x of [250, 830]) atesY(ctx, x, 1470, 250, 200 + 330 * f, t + x, gc(t, 26.2, 27.0)); atesY(ctx, 540, 1500, 700 * (0.5 + 0.5 * f), 200 + 760 * f, t, gc(t, 26.8, 27.8)); isikHale(ctx, 540, 1250, 900, 0.4 * f, '#ff9a48');
    isikli(ctx, g => { for (const [K, x, z, R, s, a0] of [[Khd, 60, 1500, 74, 1, 0], [Khb, 1020, 1500, 74, -1, 0.2]]) { const p = kisiG(g, K, x, z, R, t, a0 * 9, p => { yuz(p, 'yari', [0.7 * s, 0], 0.6, 0.2, -0.1); p.basEgim = 5 * s; if (s > 0) p.elB = ara([1.2, 0.6], [1.95, 0.9], k); else p.elA = ara([-1.2, 0.6], [-1.95, 0.9], k); }); const [X, Y] = elYeri(p, s > 0 ? p.elB : p.elA); mesaleY(g, X, Y, 0.72, t, s * (0.2 + 0.75 * k)); elCiz(g, K, R, [X, Y], s, 'yumruk', t, 0); } for (const [K, x, s] of [[Kas, 176, 1], [Kaz, 904, -1]]) { const q = s > 0 ? [1.95, 0.5] : [-1.95, 0.5]; const o = arkaDur(g, ARKA(K), x, 1800, 100, t, x, s > 0 ? { elB: ara([1.2, 1.2], q, k) } : { elA: ara([-1.2, 1.2], q, k) }); const [X, Y] = s > 0 ? o.elB : o.elA; mesaleY(g, X, Y, 0.84, t, s * (0.15 + 0.6 * k)); } }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // 9. "Öyle bir odun yakmışlar ki…"
  plan(28.72, 30.5, (u, t) => kamYol(t, [[28.3, 540, 1100, 1.0], [31.0, 540, 1040, 0.95]]), (ctx, t) => {
    ovaY(ctx, t, 1); atesY(ctx, 540, 1500, 1040, 1240, t); isikHale(ctx, 540, 1000, 1000, 0.36, '#ffa850'); const k = gc(t, 29.0, 29.6), b = 26 * k; isikli(ctx, g => seyirci(g, t, [[Khd, 150 - b, 1720 + b, 98, siper(k)], [Khc, 372 - b * 0.4, 1770 + b, 94], [Kha, 660 + b * 0.4, 1780 + b, 98, siper(k)], [Khb, 912 + b, 1730 + b, 98]]), { sol: false, a: 0.1, b: 0.44, isik: '#ffb060', golge: '#2a1838' });
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: null }),
  // 10. "Mancınığın içine İbrahim aleyhisselamı koydular."
  plan(30.5, 34.7, (u, t) => kamYol(t, [[30.1, 540, 1200, 1.0], [35.2, 420, 1230, 1.22]]), (ctx, t) => {
    ovaY(ctx, t, 1); isikHale(ctx, 1180, 1050, 900, 0.5, '#ff9a48'); isikli(ctx, g => { golge(g, 760, 1600, 540, 0.34); }, GEC); mancinikDolu(ctx, 760, 1580, 1.3, -1, t, 1, 62); isikli(ctx, g => { kisiG(g, Kas, 20, 1640, 88, t, 0.4, p => { yuz(p, 'yari', [0.8, 0], 0.5, 0, -0.3); p.basEgim = 5; }); kisiG(g, Kaz, 800, 1740, 92, t, 1.7, p => { yuz(p, 'yari', [-0.8, 0], 0.5, 0.3, -0.3); p.basEgim = -5; p.elA = [-1.2, 1.4]; }); }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // 11. "Tabii haber geldi, ateşe atılma haberi."  (Nemrut emri verir)
  plan(34.7, 38.55, (u, t) => kamYol(t, [[34.3, 540, 1070, 1.06], [39.0, 540, 1000, 1.18]]), (ctx, t) => {
    tahtY(ctx, t, 0.22); const k = gc(t, 36.2, 36.7), h = gc(t, 37.3, 37.7), y = gc(t, 34.8, 35.8); isikli(ctx, g => { nemG(g, 540, 1392, 88, t, 0.4, p => { yuz(p, 'acik', [-0.4, 0.4], 0.4, 0.9, -0.5); p.basEgim = -2 + 1.4 * Math.sin(t); p.elA = [-0.6, 1.9]; p.elB = ara(ara([0.95, 2.4], [1.5, -1.3], k), [1.9, 1.3], h); p.elTipB = 'acik'; p.elAciB = derece(12 + 30 * h); }); const b = 9 * Math.abs(Math.sin(t * 8)) * (1 - y); kisiG(g, Kas, kar(60, 290, y), 1690 - b, 102, t, 1.1, p => { yuz(p, 'yari', [0.5, -0.5], 0.5, -0.2, -0.2); p.basEgim = 4 + 9 * y; if (y > 0.3) kalpEl(p, gc(t, 35.5, 36.0)); }); kisiG(g, Kda, 850, 1680, 100, t, 2.3, p => { yuz(p, 'yari', [-0.5, -0.3], 0.5, 0.2, -0.2); p.elA = [-0.3, 1.9]; p.elB = [0.3, 1.9]; p.basEgim = -5; }); }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 12. "İbrahim aleyhisselamın mancınığı hareket ettirdiler."
  plan(38.55, 42.4, (u, t) => kamYol(t, [[38.1, 500, 1190, 1.1], [40.6, 520, 1170, 1.06], [42.7, 640, 900, 0.94]]), (ctx, t) => {
    ovaY(ctx, t, 1); atesY(ctx, 1330, 1240, 520, 640, t); const ck = 0.06 * Math.sin(t * 9) * gc(t, 39.6, 40.8) * (1 - gc(t, 40.8, 40.9)), a = -1 + ck + 2 * Math.pow(aralik(t, 40.85, 41.45), 2), u = aralik(t, 41.36, 42.9), cek = gc(t, 39.4, 40.4) * (1 - gc(t, 40.9, 41.1)); const [bx, by] = mancinikDolu(ctx, 600, 1580, 1.2, Math.min(1, a), t, u <= 0 ? 1 : 0, 54);
    if (u > 0) { const X = kar(836, 1210, u), Y = kar(560, 330, yumusak(u)); isikHale(ctx, X, Y, 330, 0.8, '#fff0c0'); nurluY(ctx, X, Y + 250, 54 - 12 * u, t, { hava: 1, egim: 12, elA: [-1.7, 1.9], elB: [1.7, 1.9], elAcik: 30 }); }
    isikli(ctx, g => { const kol = kar(-2.24, 0.42, (Math.min(1, a) + 1) / 2), wx = 600 - Math.sin(kol) * 204, wy = 1580 + 1.2 * (-440 + Math.cos(kol) * 170) + 150; for (const [K, x, z, s] of [[Kas, 560, 1800, 1], [Kaz, 930, 1790, -1]]) { const p = kisiG(g, K, x, z, 94, t, x, p => { yuz(p, 'yari', [s > 0 ? 0.4 : -0.5, -0.6], 0.5, 0.6, -0.4); p.egim = -5 * s * cek; p.basEgim = 3 * s; p.elA = ara([-0.95, 2.4], [s > 0 ? 0.35 : -1.35, 0.5], cek); p.elB = ara([0.95, 2.4], [s > 0 ? 1.35 : -0.35, 0.9], cek); }); gorun(g, cek, g => { const [X, Y] = elYeri(p, s > 0 ? p.elA : p.elB), [X2, Y2] = elYeri(p, s > 0 ? p.elB : p.elA); g.lineCap = 'round'; for (const [w, c] of [[14, KONTUR], [7, '#e2c48c']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(wx, wy); g.lineTo(X, Y); g.lineTo(X2, Y2); g.quadraticCurveTo(X2 + 20 * s, Y2 + 90, X2 + 6 * s, Y2 + 170); g.stroke(); } elCiz(g, K, 94, [X, Y], -s, 'yumruk', t, 0); elCiz(g, K, 94, [X2, Y2], s, 'yumruk', t, 0); }); } }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 13. "İbrahim aleyhisselam ateşe atılınca…"  (alevlerin üstünde)
  plan(42.4, 45.46, (u, t) => kamYol(t, [[42.0, 460, 960, 1.0], [45.9, 560, 960, 1.08]]), (ctx, t) => {
    gokGenisY(ctx, t); const u = aralik(t, 42.0, 46.4), X = kar(170, 600, u), Y = 760 - 250 * Math.sin(Math.PI * (0.12 + 0.5 * u)); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 26; i++) { const v = u - i * 0.013; if (v < -0.05) break; hale(ctx, kar(170, 600, v), 1010 - 250 * Math.sin(Math.PI * (0.12 + 0.5 * v)) - 40, 74 - 2.2 * i, '#ffe6a8', 0.22 * (1 - i / 26)); } ctx.restore(); nurluY(ctx, X, Y + 470, kar(56, 66, u), t, { hava: 1, egim: 6 - 5 * u, elA: [-2.0, 1.5], elB: [2.0, 1.5], elAcik: 40 }); atesY(ctx, 540, 2140, 1500, 760, t);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: null }),
  // 14. "…Cibrîl-i Emîn geldi."  (yalnız ışık)
  plan(45.46, 47.7, (u, t) => kamYol(t, [[45.0, 540, 960, 1.0], [48.2, 560, 940, 1.06]]), (ctx, t) => {
    gokGenisY(ctx, t); const k = gc(t, 45.6, 46.9); nurluY(ctx, 350, 1310 + 8 * Math.sin(t), 72, t, { hava: 1 }); esikNur(ctx, kar(980, 800, k), kar(1040, 1270, k), 660, k, t, 0); isikTane(ctx, t, 800, 1260, 18, 700, 240, k, '#eaf2ff'); atesY(ctx, 540, 2160, 1500, 620, t);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: null }),
  // 15. "'Bir isteğin var mı, Allah'ın halîli, Allah'ın dostu?'"
  plan(47.7, 51.85, (u, t) => kamYol(t, [[47.2, 560, 940, 1.06], [52.3, 540, 930, 1.18]]), (ctx, t) => {
    gokGenisY(ctx, t); const s = (t > 48.2 && t < 49.6) || (t > 49.65 && t < 51.8) ? 0.12 * Math.abs(Math.sin(t * 5.2)) : 0; nurluY(ctx, 350, 1310 + 8 * Math.sin(t), 72, t, { hava: 1, basEgim: 3 }); esikNur(ctx, 800, 1270 + 6 * Math.sin(t * 0.9), 660 * (1 + s * 0.4), 0.9 + s, t, 0); isikAkis(ctx, t, [740, 920], [400, 800], 90, 12, gc(t, 48.2, 48.8)); isikTane(ctx, t, 800, 1260, 18, 700, 240, 1, '#eaf2ff'); atesY(ctx, 540, 2160, 1500, 600, t);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.5 }, on: null }),
  // 16. "İbrahim aleyhisselam diyor ki: 'Ya Cibrîl, bana Allah yeter.'"
  plan(51.85, 56.7, (u, t) => kamYol(t, [[51.4, 540, 950, 1.04], [57.2, 520, 900, 1.2]]), (ctx, t) => {
    gokGenisY(ctx, t); const k = gc(t, 53.6, 54.6); isikHale(ctx, 500, 820, 760, 0.3 + 0.35 * k, '#ffe9b8'); esikNur(ctx, 900, 1330, 600, 0.75 - 0.3 * k, t, 0); nurluY(ctx, 480, 1370 + 8 * Math.sin(t), 94, t, { hava: 1, elA: ara([-1.62, 2.35], [-1.3, 0.35], k), elB: ara([1.62, 2.35], [1.3, 0.35], k), elAcik: 16 * k, basEgim: -2 * k }); isikTane(ctx, t, 480, 1200, 20, 900, 300, 0.4 + 0.6 * k); atesY(ctx, 540, 2170, 1500, 560, t);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: null }),
  // 17. "'Hasbünallah ve ni'mel vekîl.'"
  plan(56.7, 60.0, (u, t) => kamYol(t, [[56.2, 540, 900, 1.06], [60.5, 540, 880, 1.16]]), (ctx, t) => {
    gokGenisY(ctx, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { const v = ((t - 56.7) * 0.3 + i / 5) % 1; ctx.strokeStyle = `rgba(255,234,180,${0.42 * Math.sin(Math.PI * v)})`; ctx.lineWidth = 16 * (1 - v) + 3; ctx.beginPath(); ctx.arc(540, 700, 130 + 660 * v, 0, 7); ctx.stroke(); } ctx.restore(); isikHale(ctx, 540, 720, 860, 0.6, '#ffe9b8'); nurluY(ctx, 540, 1400 + 8 * Math.sin(t), 104, t, { hava: 1, elA: [-1.3, 0.35], elB: [1.3, 0.35], elAcik: 16, basEgim: -2 }); isikTane(ctx, t, 540, 1240, 26, 1000, 380, 1); atesY(ctx, 540, 2200, 1500, 480, t);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: null }),
  // 18. "Ve tam ateşin içine düşeceği zaman…"
  plan(60.0, 63.12, (u, t) => kamYol(t, [[59.6, 540, 900, 1.06], [63.6, 540, 1010, 1.0]]), (ctx, t) => {
    gokGenisY(ctx, t); const u = yumusak(aralik(t, 60.0, 63.6)), z = kar(1000, 1440, u); atesY(ctx, 540, 2160, 1500, kar(760, 1080, u), t); for (let i = 0; i < 6; i++) { ctx.save(); ctx.globalAlpha = 0.24 * Math.sin(Math.PI * aralik(t, 60.0, 63.4)); ctx.strokeStyle = '#ffeec2'; ctx.lineWidth = 6; ctx.lineCap = 'round'; const X = 390 + i * 60, q = (t * 1.1 + i * 0.37) % 1; ctx.beginPath(); ctx.moveTo(X, z - 760 - 200 * q); ctx.lineTo(X, z - 660 - 200 * q); ctx.stroke(); ctx.restore(); } nurluY(ctx, 540, z, 72, t, { hava: 1, elA: [-1.7, 1.0], elB: [1.7, 1.0], elAcik: 20 }); isikHale(ctx, 540, z - 330, 460, 0.5, '#fff0c8');
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: null }),
  // 19. "…bir âyet-i celîle Urfa'yı sallıyor."
  plan(63.12, 66.82, (u, t) => kamYol(t, [[62.7, 540, 1020, 1.14], [67.3, 540, 1000, 1.06]]), (ctx, t) => {
    const q = gc(t, 63.4, 64.0) * (1 - gc(t, 66.2, 66.8)), dx = 5 * q * Math.sin(t * 26), dy = 3.5 * q * Math.sin(t * 31 + 1), k = gc(t, 63.5, 65.2); ctx.save(); ctx.translate(dx, dy); ovaY(ctx, t, 1); ctx.restore(); isikHale(ctx, 540, 120, 900, 0.75 * k, '#fff0c8'); isikSutun(ctx, 540, 1100, 1300 * k, 0.72 * k, t); isikli(ctx, g => { for (const [K, x, z, f] of [[Khb, 130, 1660, 0.3], [Khc, 350, 1720, 1.4], [Kha, 720, 1730, 2.2], [Khd, 950, 1666, 3.1]]) kisiG(g, K, x + dx, z, 94, t, f, p => { yuz(p, 'genis', [0.1, -0.9], 0.9, -0.7, -0.4); p.basEgim = (x < 540 ? 1 : -1) * (5 + 2 * Math.sin(t * 4 + f)); p.egim = 3 * q * Math.sin(t * 7 + f); p.elA = ara([-0.95, 2.6], [-1.6, 1.1], q); p.elB = ara([0.95, 2.6], [1.6, 1.1], q); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-40 * q); p.elAciB = derece(40 * q); }); }, GEC);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // 20. "Bir âyet-i celîle Urfa'nın zeminine iniyor:"
  plan(66.82, 71.38, (u, t) => kamYol(t, [[66.4, 540, 1000, 1.0], [71.8, 540, 1080, 1.1]]), (ctx, t) => {
    ovaY(ctx, t, 1); const k = gc(t, 67.2, 70.4); atesY(ctx, 540, 1500, 900, 900, t); isikHale(ctx, 540, 60, 1000, 0.8, '#fff0c8'); isikSutun(ctx, 540, kar(500, 1480, k), 1500, 0.95, t); nurYer(ctx, 540, 1500, 900 * k, 0.9 * k); halkaY(ctx, 540, 1500, t, 69.6, 5, 1); isikTane(ctx, t, 540, 1480, 26, 1200, 300, 1); isikli(ctx, g => seyirci(g, t, [[Khb, 110, 1730, 94, siper(gc(t, 69.4, 70.0))], [Khd, 970, 1730, 94, siper(gc(t, 69.7, 70.3))]]), { sol: false, a: 0.1, b: 0.36, isik: '#ffe6b0', golge: '#241a40' });
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: null }),
  // 21. "'Biz ateşe dedik ki: İbrahim'e serin ve selâmet ol.'"  (alevler güle döner)
  plan(71.38, 76.68, (u, t) => kamYol(t, [[70.9, 540, 1160, 1.12], [77.2, 540, 1130, 1.0]]), (ctx, t) => {
    ovaY(ctx, t, 1); const k = yumusak(aralik(t, 73.4, 76.4)), C = ['#c8361e', '#f4682a', '#ffa636', '#ffe08a', '#fffbe0'], D = ['#d86a84', '#f29aa6', '#ffc8c4', '#ffe6d8', '#ffffff']; gulBahceY(ctx, t, k); isikSutun(ctx, 540, 1500, 1500, 0.7 * (1 - 0.5 * k), t); isikHale(ctx, 540, 1300, 900, 0.4 + 0.2 * k, '#ffe9c0'); atesY(ctx, 540, 1560, 980, kar(980, 300, k), t, 1 - gc(t, 74.9, 76.5), C.map((c, i) => hexKar(c, D[i], gc(t, 73.2, 75.0)))); nurluOtur(ctx, 540, 1610, 84, t, { elA: [-0.9, 2.3], elB: [0.9, 2.3] }); gulOnyuz(ctx, t, k); alevdenGul(ctx, t, 540, 1700, 640, 1200, gc(t, 73.4, 74.6)); isikTane(ctx, t, 540, 1600, 24, 1100, 420, 1);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 }, on: null }),
  // 22. "İbrahim aleyhisselam ateşin içinde oturmuş…"
  plan(76.68, 80.7, (u, t) => kamYol(t, [[76.2, 540, 1170, 1.0], [81.2, 540, 1200, 1.16]]), (ctx, t) => {
    ovaY(ctx, t, 1); for (const [x, h] of [[-60, 460], [200, 330], [880, 330], [1140, 460]]) atesY(ctx, x, 1330, 330, h, t + x); gulBahceY(ctx, t, 1); isikHale(ctx, 540, 1300, 760, 0.6, '#ffe9c0'); nurluOtur(ctx, 540, 1640, 94, t, { elA: [-0.9, 2.3], elB: [0.9, 2.3] }); gulOnyuz(ctx, t, 1); alevdenGul(ctx, t, 540, 1800, 640, 1300, 0.8); isikTane(ctx, t, 540, 1640, 20, 1100, 420, 0.9);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // 23. "…ve Nemrut yanına geldi."
  plan(80.7, 82.3, (u, t) => kamYol(t, [[80.3, 560, 1160, 1.02], [82.8, 540, 1130, 1.1]]), (ctx, t) => {
    ovaY(ctx, t, 1); for (const [x, h] of [[-60, 420], [1140, 420]]) atesY(ctx, x, 1330, 330, h, t + x); gulBahceY(ctx, t, 1); const u = yumusak(aralik(t, 80.3, 81.7)); isikli(ctx, g => { nemG(g, kar(200, 330, u), 1470 - 7 * Math.abs(Math.sin(t * 7)) * (1 - gc(t, 81.4, 81.7)), 90, t, 0.4, p => { yuz(p, 'genis', [0.5, 0.4], 0.9, -0.4, -0.5); p.basEgim = 6; p.elB = ara([0.95, 2.4], [1.3, 0.4], gc(t, 81.2, 81.7)); p.elTipB = 'acik'; p.elAciB = derece(-10); }); }, GEC); nurluOtur(ctx, 720, 1690, 98, t, { elA: [-0.9, 2.3], elB: [0.9, 2.3] }); gulOnyuz(ctx, t, 1); isikTane(ctx, t, 720, 1640, 16, 1000, 300, 0.9);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 24. "'Rabbin ne kadar büyükmüş ya İbrahim! Rabbin çok büyükmüş ya İbrahim!'"
  plan(82.3, 87.7, (u, t) => kamYol(t, [[81.9, 540, 970, 1.04], [88.1, 540, 940, 1.2]]), (ctx, t) => {
    ovaBulY(ctx, t, 1, 8, 540, 1060, 1.12); isikHale(ctx, 1100, 1500, 1000, 0.5, '#ffe2a8'); const k = gc(t, 82.9, 83.5) * (1 - gc(t, 84.5, 85.0)), h = gc(t, 85.6, 86.2); isikli(ctx, g => { nemB(g, 540, 850, 142, t, 0.4, p => { yuz(p, 'genis', [0.5, 0.2], 0.9, -0.5, -0.4); kon(p, t, S_N, -0.4); p.basEgim = 3 + 3 * Math.sin(t * 2.2); acEl(p, Math.max(k, h) * 0.95, -0.2 - 0.5 * h); }); }, { sol: false, a: 0.3, b: 0.2, isik: '#ffe0a8', golge: '#241a40' }); alevdenGul(ctx, t, 540, 1900, 700, 1700, 0.7);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 25. "'Seni ateşlerin içinde yakmıyor ya İbrahim!'"
  plan(87.7, 92.2, (u, t) => kamYol(t, [[87.3, 540, 1110, 1.04], [92.7, 560, 1070, 1.16]]), (ctx, t) => {
    ovaY(ctx, t, 1); for (const [x, h] of [[-40, 520], [230, 360], [900, 360], [1130, 520]]) atesY(ctx, x, 1330, 340, h, t + x); gulBahceY(ctx, t, 1); const k = gc(t, 88.7, 89.2); isikli(ctx, g => nemG(g, 700, 1490, 98, t, 0.4, p => { yuz(p, 'genis', [-0.6, 0.3], 0.9, -0.5, -0.5); kon(p, t, S_N, -0.5); p.basEgim = -4 + 3 * Math.sin(t * 2.4); p.elA = ara([-0.95, 2.4], [-1.8, 0.7], k); p.elB = ara([0.95, 2.4], [1.9, 0.1], k); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-34 * k); p.elAciB = derece(34 * k); }), GEC); nurluOtur(ctx, 300, 1760, 116, t, { elA: [-0.9, 2.3], elB: [0.9, 2.3], basEgim: 4 }); gulOnyuz(ctx, t, 1); alevdenGul(ctx, t, 540, 1900, 640, 1300, 0.6);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 26. "'Rabbim beni yakmıyor. Gel, sen de Rabbime iman et.'"
  plan(92.2, 96.95, (u, t) => kamYol(t, [[91.8, 520, 1110, 1.02], [97.4, 540, 1080, 1.14]]), (ctx, t) => {
    ovaY(ctx, t, 1); for (const [x, h] of [[-60, 380], [1140, 380]]) atesY(ctx, x, 1330, 330, h, t + x); gulBahceY(ctx, t, 1); const k = gc(t, 93.9, 94.7); isikli(ctx, g => nemG(g, 790, 1500, 92, t, 0.4, p => { yuz(p, 'acik', [-0.6, 0.2], 0.6, 0.3, -0.4); p.basEgim = -4 + Math.sin(t); p.elA = [-0.6, 1.9]; p.elB = [0.95, 2.4]; }), GEC); nurluY(ctx, 340, 1700, 104, t, { elB: ara([1.2, 2.75], [2.0, 0.75], k), elAcik: 10 * k, basEgim: 3 }); gorun(ctx, k, c => { const X = 340 + 2.05 * 104, Y = 1700 - 5.3 * 104; c.strokeStyle = '#4d8a56'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, Y + 60); c.quadraticCurveTo(X + 8, Y + 10, X, Y - 40); c.stroke(); gulBasY(c, X, Y - 62, 34, 0); }); isikAkis(ctx, t, [570, 1130], [760, 960], 110, 12, k, 1); gulOnyuz(ctx, t, 1); isikTane(ctx, t, 340, 1640, 18, 1000, 260, 0.9);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // 27. "'Olmaz' dedi, 'ey İbrahim.'"
  plan(96.95, 99.55, (u, t) => kamYol(t, [[96.5, 540, 970, 1.06], [100.0, 560, 950, 1.16]]), (ctx, t) => {
    ovaBulY(ctx, t, 1, 8, 540, 1060, 1.12); const k = gc(t, 97.5, 97.8), n = gc(t, 97.6, 97.8) * (1 - gc(t, 98.3, 98.5)); isikli(ctx, g => { nemB(g, 540, 850, 142, t, 0.4, p => { yuz(p, 'yari', [-0.7 + 1.3 * k, 0.2], 0.4, 0.9, -0.7); kon(p, t, S_N, -0.7); p.basEgim = 5 * k + 5 * Math.sin(t * 10) * n; p.don = 0.25 * k; p.elA = ara([-0.95, 2.6], [-1.75, 0.55], k); p.elTipA = 'acik'; p.elAciA = derece(-8); }); }, GEC); gorun(ctx, 0.25 * gc(t, 98.4, 99.4), c => kararti(c, 1, '16,10,40'));
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.5 }, on: HAVA_N }),
  // 28. "'Ben rablığımdan geri duramam, ey İbrahim.'"  (kibriyle baş başa, küçülen bir hükümdar)
  plan(99.55, 103.0, (u, t) => kamYol(t, [[99.1, 540, 1010, 1.34], [103.4, 540, 1050, 1.0]]), (ctx, t) => {
    tahtY(ctx, t, 0.3); const k = gc(t, 100.2, 100.6), h = gc(t, 101.4, 101.9); isikli(ctx, g => { g.save(); g.globalAlpha = 0.3; g.fillStyle = '#120a28'; g.beginPath(); g.ellipse(540, 1560, 330, 60, 0, 0, 7); g.fill(); g.restore(); nemG(g, 540, 1392, 88, t, 0.4, p => { yuz(p, 'yari', [0, 0.2], 0.3, 1, -0.6); kon(p, t, S_N, -0.6); p.basEgim = -3 + 3 * Math.sin(t * 2); p.elA = ara([-0.95, 2.4], [0.05, 1.25], k); p.elTipA = 'acik'; p.elAciA = derece(62 * k); p.elB = ara([0.95, 2.4], [1.8, -0.4], h); p.elTipB = 'isaret'; }); }, GEC); vinyetY(ctx, 0.5);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.6 }, on: HAVA_N }),
  // kapanış: şafakta gül bahçesi, göl ve halk
  plan(103.0, 109.4, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -14 }), (ctx, t) => {
    ovaY(ctx, t, 2); gulBahceY(ctx, t, 1); golY(ctx, t); isikHale(ctx, 540, 900, 760, 0.4, '#fff0c8'); isikli(ctx, g => { golge(g, 430, 1698, 380, 0.24); for (const [K, x, z, R, f, s] of [[Khd, 150, 1690, 90, 2.4, 1], [Khc, 512, 1690, 90, 1.2, -1], [Kha, 326, 1706, 96, 0.4, 1], [Khb, 700, 1700, 92, 3.1, -1]]) kisiG(g, K, x, z, R, t, f, p => { yuz(p, Math.sin(t * 0.8 + f) > -0.5 ? 'mutlu' : 'acik', [0.3 * s, 0], 0.6, 0, 0.9); p.basEgim = 4 * s + Math.sin(t * 1.3 + f); if (K === Kha) kalpEl(p, 1); if (K === Khc) { p.elA = [-0.3, 1.85]; p.elB = [0.3, 1.85]; } }); gulBasY(g, 512, 1690 - 4.2 * 90, 26, 0); }, AKS); gulOnyuz(ctx, t, 1);
  }, { ton: 0, gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { havadaToz(ctx, t, 26, 0.7, '#ffe6b0'); alevdenGul(ctx, t, 540, 2000, 640, 1200, 0.5); } }),
];


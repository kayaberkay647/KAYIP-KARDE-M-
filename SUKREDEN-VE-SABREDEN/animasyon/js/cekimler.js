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

const huzur = (p, g = 0.9) => { p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.5, kiz: 0 }; p.agiz = { acik: 0, gulum: g * 0.72, genis: 0.25 }; };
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
const BASLIK = { satir: [['Cennetlik', 118], ['Çift', 176, 1]], y: 150, son: 2.0 };
const KAP = { t0: 16.6, y: 300, satir: [['Yuvanda huzur', 112], ['eksik olmasın', 118, 1]], ren: ['#ff8a92', '#ee4a72'], el: 'babaM' };

const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const deger = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; return kar(L[i][1], L[i + 1][1], yumusak(aralik(t, L[i][0], L[i + 1][0]))); };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);
const isikHale = (ctx, x, y, r, a, renk = '#fff0c4') => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, renk, a); ctx.restore(); };
const GUN = { sol: true, a: 0.2, b: 0.12, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.22, b: 0.32, isik: '#ffc98a', golge: '#262454' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.45, 820, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#ffdca8');
// Anlatıcı hiç görünmez. Ağızlar yalnız adamın ve hanımının kendi sözlerinde oynar.
const Q0 = KARAKTER, HN = Q0.anneM, HG = Q0.anneGencM, AD = Q0.babaM, AG = Q0.babaGencM;
const S_AD = [[2.2, 5.44], [9.18, 9.62], [10.06, 13.06]], S_HN = [[6.9, 8.06], [8.3, 9.06]], S_SON = [[13.5, 15.26]];
// kanepede yan yana: adam solda, hanımı sağda
function ikisi(g, t, a, h) {
  golge(g, 700, 1394, 130, 0.28); golge(g, 962, 1394, 130, 0.28); const p = otur(700, 1400, 92, t, 0.4), q = otur(966, 1400, 88, t, 1.7); el(p, [-0.5, 2.4], [0.5, 2.4], 44, -44); el(q, [-0.45, 2.35], [0.5, 2.4], 44, -44); a(p); h(q); nefes(p, t); nefes(q, t); insanCiz(g, HN, q, t); insanCiz(g, AD, p, t); return [p, q];
}
const CEKIMLER = [
  // "Adam 40. yılında demiş ki hanımına:"  (sakladığı gülü uzatır)
  plan(0, 2.15, (u, t) => kamYol(t, [[-1, 540, 960, 1], [1.2, 560, 970, 1.03], [2.7, 640, 1010, 1.12]]), (ctx, t) => {
    salonM(ctx, t); const x = kar(190, 520, aralik(t, -0.9, 0.95)), v = gc(t, 0.95, 1.45);
    isikli(ctx, g => { salonKanepe(g); golge(g, 900, 1394, 130, 0.28); const h = otur(900, 1400, 90, t, 1.7); yuz(h, v > 0.6 ? 'mutlu' : 'acik', [-0.8, 0.1], 0.6 + 0.3 * v, 0, 0.5 + 0.45 * v); h.don = -0.3; h.basEgim = -3 - 3 * v; el(h, [-0.5, 2.4], [0.5, 2.4], 44, -44); nefes(h, t); insanCiz(g, HN, h, t);
      const a = yuruyen(g, AD, x, 1450, 96, t, { v: 170, har: 0.7 * (1 - gc(t, 0.75, 1.0)), egim: 3 + 5 * v, basEgim: 2, elOn: [kar(1.1, 1.72, v), kar(2.3, 1.35, v)], elArka: [-1.0, 2.2], bak: [0.5, 0], mutlu: v > 0.4 }); gulDal(g, a.elOn[0] + 6, a.elOn[1] - 8, 0.86, 0.12 + 0.3 * (1 - v)); elCiz(g, AD, 96, a.elOn, 1, 'yumruk', t, 0.2);
      sehpa(g, 200, 1500, 1.35); pasta40(g, 200, 1492, 0.92, t); }, GUN);
    isikHale(ctx, 200, 1300, 260, 0.4, '#ffd88a'); if (v > 0.5) sevgiKalp(ctx, 760, 830, t, 1.3, 4);
  }, { on: HAVA_G }),
  // "Hanımefendi, Allah'ın izniyle ikimiz de cennete gideceğiz."
  plan(2.15, 5.6, (u, t) => kamYol(t, [[1.8, 830, 1060, 1.2], [4.4, 830, 1050, 1.26], [6.0, 830, 1030, 1.3]]), (ctx, t) => {
    salonM(ctx, t); const c = gc(t, 4.5, 5.1), k = gc(t, 2.2, 2.6);
    isikli(ctx, g => { salonKanepe(g); const L = ikisi(g, t, p => { yuz(p, 'acik', [0.75, 0.05 - 0.5 * c], 0.6, 0, 0.6); p.agiz = soz(t, S_AD, { acik: 0, gulum: 0.8 }); p.don = 0.3; p.basEgim = 3 + 1.4 * Math.sin(t * 2.6); el(p, [-0.5, 2.4], [kar(0.24, 1.5, c), kar(1.74, 0.9, c)], 44, kar(-62, 34, c)); }, q => { yuz(q, 'acik', [-0.7, 0.05], 0.6, 0, 0.7); q.don = -0.28; q.basEgim = -4; el(q, [-0.3, 1.9], [0.3, 2.1], 50, -46); }); const q = L[1], E = elYeri(q, [0.05, 1.96]); gulDal(g, E[0], E[1] - 16, 0.7, 0.1); elCiz(g, HN, 88, elYeri(q, [-0.2, 2.02]), -1, 'acik', t, derece(48)); }, GUN);
    isikHale(ctx, 830, 640, 620, 0.55 * c); gorun(ctx, c, k2 => yaprakYagmuru(k2, t, 14));
  }, { gec: { tip: 'iceri', s: 0.8, p: [700, 960], g: 0.7 }, on: HAVA_G }),
  // "Kadın da şaşırmış: Nereden, müjde mi aldın? Ne bu cesaret?"
  plan(5.6, 9.14, (u, t) => kamYol(t, [[5.2, 850, 980, 1.4], [6.8, 866, 950, 1.54], [9.6, 872, 945, 1.6]]), (ctx, t) => {
    salonM(ctx, t); const s = gc(t, 5.95, 6.3), e2 = gc(t, 8.2, 8.45), g2 = gc(t, 7.0, 7.3);
    isikli(ctx, g => { salonKanepe(g); const L = ikisi(g, t, p => { yuz(p, t > 7.4 ? 'mutlu' : 'acik', [0.8, 0], 0.7, 0, 0.95); p.don = 0.3; p.basEgim = 4 + 1.2 * Math.sin(t * 1.8); el(p, [-0.5, 2.4], [0.24, 1.74], 44, -62); }, q => { yuz(q, 'genis', [-0.75, 0], 1.0 * s, 0, 0.1); q.agiz = soz(t, S_HN, { acik: 0.22 * s * (1 - gc(t, 6.6, 6.85)), sekil: 'O', gulum: 0.2 }); q.don = -0.3; q.basEgim = -3 * s + 2 * Math.sin(t * 2.8) * gc(t, 6.9, 7.1); el(q, [-0.3, 1.95], [kar(kar(0.5, 1.5, g2), 1.62, e2), kar(kar(2.4, 1.2, g2), 0.86, e2)], 50, kar(-44, 34, g2)); }); const q = L[1], E = elYeri(q, [-0.24, 2.0]); gulDal(g, E[0], E[1] - 16, 0.62, -0.25); elCiz(g, HN, 88, elYeri(q, [-0.26, 2.0]), -1, 'yumruk', t, derece(30)); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // "Valla demiş, kırk senedir ben sana şükrediyorum,"  (gençlik günleri: sofrada ellerini açar)
  plan(9.14, 10.24, KM(790, 1030, 1.32, 960, { zoom: 0.05 }), (ctx, t) => {
    salonM(ctx, t); isikli(ctx, g => { salonKanepe(g); const L = ikisi(g, t, p => { yuz(p, 'acik', [0.7, 0.05], 0.55, 0, 0.8); p.agiz = soz(t, S_AD, { acik: 0, gulum: 0.9 }); p.don = 0.28; p.basEgim = 4; el(p, [-0.5, 2.4], [0.24, 1.74], 44, -62); }, q => { yuz(q, 'acik', [-0.7, 0], 0.7, 0, 0.5); q.don = -0.28; q.basEgim = -3; el(q, [-0.3, 1.95], [0.5, 2.4], 50, -44); }); const E = elYeri(L[1], [-0.24, 2.0]); gulDal(g, E[0], E[1] - 16, 0.62, -0.25); elCiz(g, HN, 88, elYeri(L[1], [-0.26, 2.0]), -1, 'yumruk', t, derece(30)); }, GUN);
  }, { gec: { tip: 'sis', s: 0.5 }, on: HAVA_G }),
  plan(10.24, 12.02, KM(540, 1000, 1.06, 960, { zoom: 0.10, dy: -10 }), (ctx, t) => {
    mutfakM(ctx, t); const k = gc(t, 10.7, 11.2);
    isikli(ctx, g => { const h = dur(790, 1590, 104, t, 1.7); yuz(h, k > 0.6 ? 'mutlu' : 'acik', [-0.8, 0.3], 0.7, 0, 0.85); h.don = -0.32; h.basEgim = -4; el(h, [-0.55, 2.5], [0.6, 2.9], 40, -60); nefes(h, t); insanCiz(g, HG, h, t);
      const p = dur(300, 1604, 112, t, 0.4); yuz(p, 'acik', [0.75 - 0.5 * k, 0.1 - 0.75 * k], 0.6 + 0.3 * k, 0, 0.8); p.don = 0.3 - 0.16 * k; p.basEgim = 3 - 5 * k; el(p, [-0.62, kar(2.7, 1.5, k)], [0.62, kar(2.7, 1.5, k)], kar(50, 14, k), kar(-50, -14, k)); nefes(p, t); insanCiz(g, AG, p, t); sofraM(g, 1330, t); }, GUN); isikHale(ctx, 300, 960, 420, 0.4 * k); if (k > 0.5) sevgiKalp(ctx, 560, 800, t, 11.0, 5);
  }, { ton: ['#ffcf9a', 0.14], gec: { tip: 'isik', s: 0.8, p: [540, 860], o: 0.4 }, on: HAVA_G }),
  // "sen bana sabrediyorsun."  (dağınık odada tebessümle çorap toplar)
  plan(12.02, 13.4, KM(560, 1040, 1.04, 960, { zoom: 0.08, dy: 14 }), (ctx, t) => {
    salonM(ctx, t); const k = gc(t, 12.2, 12.7), s = Math.sin(t * 2.4);
    isikli(ctx, g => { salonKanepe(g); corapCiz(g, 1060, 1150, 0.95, 0.5, '#7fb5b0'); corapCiz(g, 600, 1160, 0.9, -0.3, '#e58a72'); golge(g, 860, 1394, 130, 0.28); const p = otur(850, 1400, 92, t, 0.4); yuz(p, 'acik', [-0.7, 0.2], 0.9, 0, 0.7); p.don = -0.2; p.basEgim = 7 + 1.6 * s; el(p, [kar(-0.7, -1.95, k), kar(2.4, 1.5, k)], [kar(0.7, 1.95, k), kar(2.4, 1.5, k)], -58 * k, 58 * k); nefes(p, t); insanCiz(g, AG, p, t); gazeteCiz(g, 640, 1440, 1.15, -0.1); corapCiz(g, 1020, 1450, 0.95, 1.2, '#7fb5b0'); gazeteCiz(g, 100, 1420, 1.0, 0.2);
      const h = yuruyen(g, HG, 330, 1462, 94, t, { v: 0, har: 0, egim: 10 - 7 * k, basEgim: 6 - 10 * k, elOn: [kar(1.5, 1.34, k), kar(3.4, 1.7, k)], elArka: [1.0, 2.0], bak: [0.5, 0.3 - 0.3 * k], mutlu: k > 0.5 }); corapCiz(g, h.elOn[0] + 4, h.elOn[1] + 40, 0.85, 0.16 * s, '#f0c35e'); elCiz(g, HG, 94, h.elOn, 1, 'yumruk', t, 0.3); }, GUN);
  }, { ton: ['#ffcf9a', 0.14], gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // "Şükreden de, sabreden de cennettedir."
  plan(13.4, 15.72, (u, t) => kamYol(t, [[13, 540, 1080, 1.06], [15.0, 540, 1060, 1.12], [16.2, 540, 1040, 1.12]]), (ctx, t) => {
    const v = 104; kosuYolu(ctx, t, v * (t - 12)); const Z = 1566;
    isikli(ctx, g => { yuruyen(g, HN, 650, Z - 8, 94, t, { v, har: 0.5, f: 2.2, egim: 3, elArka: [-1.0, 2.15], elOn: [0.9, 2.3], bak: [0.4, -0.1], mutlu: Math.sin(t * 2) > -0.3 }); yuruyen(g, AD, 420, Z, 100, t, { v, har: 0.55, egim: 3, basEgim: -2, elOn: [1.36, 2.12], elArka: [-0.8, 2.2], bak: [0.5, 0], mutlu: true }); }, GUN); isikHale(ctx, 980, 700, 700, 0.5 * gc(t, 14.4, 15.4)); yaprakYagmuru(ctx, t, 20);
  }, { gec: { tip: 'yaprak', s: 1.1, ren: ['#f6c2cc', '#fbe4e4', '#ee9dad', '#f9d7dc', '#cfe0a0'] }, on: HAVA_G }),
  // kapanış: günbatımında tepedeki bankta
  plan(15.72, 21.9, KM(540, 985, 1.0, 960, { zoom: 0.05, dy: -16 }), (ctx, t) => {
    tepeM(ctx, t, 1); const e = Math.sin(t * 1.2); isikHale(ctx, 540, 1240, 460, 0.45, '#ffe2b0');
    isikli(ctx, g => { golge(g, 420, 1690, 160, 0.32); golge(g, 656, 1690, 150, 0.32); arkaKisi(g, HN, { x: 654, zemin: 1684, R: 84, har: 0, egim: -1 + 0.6 * e, basEgim: -9 + e, elA: [-1.3, 2.5], elB: [1.2, 2.7] }, t); arkaKisi(g, AD, { x: 424, zemin: 1688, R: 90, har: 0, egim: 1 + 0.6 * e, basEgim: 5 + e, elA: [-1.2, 2.6], elB: [1.3, 2.36] }, t); }, { sol: false, a: 0.24, b: 0.14, isik: '#ffe2b0', golge: '#4a3a6a' });
  }, { gec: { tip: 'isik', s: 1.2, p: [540, 800], o: 0.4 }, on: (ctx, t) => { huzme(ctx, t, 0.35, 860, '#ffe2b0'); yaprakYagmuru(ctx, t, 16); } }),
];


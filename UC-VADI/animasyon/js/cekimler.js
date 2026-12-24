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
// yakın plan: başın ortası (x, y)
const bust = (x, y, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = y + R + 0.3 * R * c; return p; };
const cokmus = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.3 * R * c; p.bacak = { diz: true }; return p; };
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const elde = (x, y, s, o = {}) => (g, B) => torbaCiz(g, x * B, y * B, s * B / 100, o);
const BASLIK = { satir: [['Üç Vadi', 190, 1]], y: 250, son: 2.6 };
const KAP = { t0: 95.0, y: 290, satir: [['Birbirimize iyiliği', 104], ['hatırlatalım', 128, 1]], ren: ['#ffb45c', '#ee7a3c'], gece: 1, el: 'ardaM' };
const VADILER = [[1, 4.95, 6.5, '#8a4a78'], [2, 18.95, 21.1, '#3d6a7c'], [3, 55.0, 57.4, '#c06a3c']];
const KAYNAK = [['Meryem Suresi, 59', 9.25, 18.7], ['Mâûn Suresi, 4-5', 42.5, 47.1], ['Tirmizî', 49.0, 54.8], ['Müddessir Suresi, 42-43', 63.35, 70.2], ['Müddessir Suresi, 28-30', 74.8, 82.05]];
function ekKat(ctx, t) {                        // üstte vadi numarası ve âyet / hadis kaynağı
  for (const [n, a, b, renk] of VADILER) if (t > a && t < b) { const g = yumusak(aralik(t, a, a + 0.4)), c = g * (1 - yumusak(aralik(t, b - 0.35, b))); ctx.save(); ctx.globalAlpha = c; ctx.translate(540, 240 - 16 * (1 - g)); ctx.beginPath(); ctx.arc(0, 0, 84, 0, 7); ctx.fillStyle = renk; ctx.fill(); ctx.lineCap = 'round'; ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = 18; ctx.stroke(); ctx.strokeStyle = 'rgba(255,250,240,0.45)'; ctx.lineWidth = 8; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 84, -Math.PI / 2, -Math.PI / 2 + 6.283 * yumusak(aralik(t, a + 0.05, a + 0.9))); ctx.strokeStyle = '#ffd05a'; ctx.stroke(); ctx.font = `900 112px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = 16; ctx.strokeText(String(n), 0, 40); ctx.fillStyle = '#fffaf0'; ctx.fillText(String(n), 0, 40); ctx.restore(); }
  for (const [ad, a, b] of KAYNAK) if (t > a && t < b) { const g = yumusak(aralik(t, a, a + 0.5)), c = g * (1 - yumusak(aralik(t, b - 0.4, b))); ctx.save(); ctx.globalAlpha = 0.94 * c; ctx.translate(540, 172 - 12 * (1 - g)); ctx.font = `700 44px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(ad).width / 2 + 44; ctx.beginPath(); ctx.roundRect(-w, -38, 2 * w, 76, 38); ctx.fillStyle = 'rgba(38,24,52,0.72)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#e8c27a'; ctx.stroke(); ctx.fillStyle = '#fff0cf'; ctx.fillText(ad, 0, 2); ctx.restore(); }
}

// Anlatıcı hiç görünmez. Bütün sözler anlatıma aittir; bu yüzden hiçbir karakterin ağzı konuşur gibi oynamaz.
// İnsan sahneleri günümüzde geçer; vadiler zamansızdır. Melekler yalnız ışıktır, azap gösterilmez.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const Q0 = KARAKTER, AR = Q0.ardaM, ME1 = Q0.mert, SE1 = Q0.selin, ZE1 = Q0.zeynep, AM = Q0.amcaM, BB = Q0.babaM, KI = Q0.kizanM, DO1 = Q0.dostM, EV = Q0.ogulM, CO = Q0.cocukM, KZM = Q0.kizM;
const GUNI = { sol: true, a: 0.2, b: 0.1, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.24, b: 0.32, isik: '#c8d4ff', golge: '#1c2450' }, SIC = { sol: false, a: 0.28, b: 0.24, isik: '#ffcf8a', golge: '#2c2656' }, KOR = { sol: false, a: 0.2, b: 0.4, isik: '#ffa878', golge: '#1c1430' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.4, 860, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 22, 0.5, '#ffdca8');
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const arkadan = (g, K, x, z, R, t, f = 0, o = {}) => { golge(g, x, z + 4, R * 1.7 * (K.cocuk || 1), 0.32); return arkaKisi(g, K, Object.assign({ x, zemin: z, R, faz: 0, har: 0, egim: 0.5 * Math.sin(t * 0.9 + f), basEgim: 1.6 * Math.sin(t * 0.7 + f), elA: [-0.98, 2.95], elB: [0.98, 2.95] }, o), t); };
const kararti = (ctx, a, renk = '20,14,34') => { if (a <= 0) return; ctx.fillStyle = `rgba(${renk},${a})`; ctx.fillRect(-400, -300, 1900, 2600); };
// rahle başında karşılıklı oturan iki kişi
const rahleBasi = (ctx, t, A, B, L, a1 = 128, a2 = 930, Ra = 82, Rb = 80) => { isikli(ctx, g => { golge(g, a1, 1424, 160, 0.34); golge(g, a2, 1424, 130, 0.34); const e = 1.2 * Math.sin(t * 1.1); yanKisi(g, A, { x: a1, zemin: 1420, R: Ra, yon: 1, diz: true, egim: 5 + e, basEgim: 9, elOn: [1.05, 2.3], elArka: [0.9, 2.35], bak: [0.4, 0.6] }, t); yanKisi(g, B, { x: a2, zemin: 1420, R: Rb, yon: -1, diz: true, egim: 5 - e, basEgim: 9, elOn: [1.05, 2.3], elArka: [0.9, 2.35], bak: [0.4, 0.6] }, t); }, L); mushafRahle(ctx, 540, 1432, 0.84, t); for (let i = 0; i < 14; i++) { const q = (t * 0.26 + i * 0.0714) % 1; parilti(ctx, 540 + 230 * Math.sin(i * 2.4) * (0.4 + q), kar(1040, 520, q), 8 + (i % 4) * 5, 0.85 * Math.sin(Math.PI * q), '#fff0b8'); } };
// seccadede diz çökmüş, huzurlu kişi
const namazda = (ctx, K, x, z, R, t, L) => { seccade(ctx, x, z - 100, z + 60, R * 1.66, R * 2.08); isikli(ctx, g => { golge(g, x, z + 6, R * 1.66, 0.34); const p = cokmus(x, z, R, t, 0.4, K.cocuk || 1); yuz(p, 'kapali', [0, 0], 0.5, 0, 0.7); p.basEgim = 4 + 1.5 * Math.sin(t * 0.9); el(p, [-0.6, 2.9], [0.6, 2.9], 8, -8); nefes(p, t, 1.5); insanCiz(g, K, p, t); }, L); };
const kayaTas = (ctx, x, y, w, h) => { golge(ctx, x, y + h * 0.7, w * 1.2, 0.5); ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x - w * 0.6, y - h * 0.34); ctx.lineTo(x + w * 0.5, y - h * 0.4); ctx.lineTo(x + w, y - h * 0.05); ctx.lineTo(x + w * 0.8, y + h * 0.7); ctx.lineTo(x - w * 0.7, y + h * 0.8); ctx.closePath(); ctx.fillStyle = gradD(ctx, y - h * 0.4, y + h * 0.8, [[0, '#33424c'], [0.4, '#1d2830'], [1, '#0d141a']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(130,160,170,0.35)'; ctx.stroke(); };
const nehirdeNamaz = (ctx, t) => { karaVadi(ctx, t, 2, { isik: 0.7 }); for (const [x, y, R] of [[330, 1270, 34], [752, 1330, 42]]) { kayaTas(ctx, x, y, R * 2.1, R * 0.8); golgeKisi(ctx, g => arkaKisi(g, DO1, { x, zemin: y - 2, R, faz: 0, har: 0, egim: 0, basEgim: 4, bagli: true }, t), '#0b1118', 0.9); } kayaTas(ctx, 540, 1610, 230, 90); golgeKisi(ctx, g => arkaKisi(g, EV, { x: 540, zemin: 1600, R: 100, faz: 0, har: 0, egim: 0.5 * Math.sin(t * 0.8), basEgim: 5 + Math.sin(t * 0.6), bagli: true }, t), '#0b1118', 0.84); };
const kuruAgac = (ctx, x, y, s) => ctx.drawImage(onbellek('kuruAgac', 1200, 1200, g => { const r = rastgele(31); g.translate(600, 1170); g.strokeStyle = '#2a1712'; g.lineCap = 'round'; const dal = (L, w, d) => { g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); g.stroke(); if (d <= 0) return; g.save(); g.translate(0, -L); for (const q of [-0.62, -0.06, 0.56]) { g.save(); g.rotate(q + (r() - 0.5) * 0.3); dal((d === 4 ? 210 : L * 0.7) * (0.9 + r() * 0.16), w * 0.6, d - 1); g.restore(); } g.restore(); }; dal(430, 54, 4); }), x - 600 * s, y - 1170 * s, 1200 * s, 1200 * s);

const CEKIMLER = [
  // "Cehennemde üç vadi var."
  plan(0, 2.0, KM(540, 1010, 1.03, 960, { zoom: 0.08, dy: 20 }), (ctx, t) => {
    ucYarik(ctx, t, gc(t, 0.5, 1.0), gc(t, 0.8, 1.3), gc(t, 1.1, 1.6)); aydinYamac(ctx, 1640); isikli(ctx, g => arkadan(g, AR, 540, 1790, 88, t), SIC);
  }, { gece: 1, ton: 0, on: HAVA_N }),
  // "Birisi, namazlarını zâyi edenlerin"  (gün geçer; seccade bekler)
  plan(2.0, 4.9, (u, t) => kamYol(t, [[1.6, 560, 960, 1.0], [5.3, 600, 980, 1.1]]), (ctx, t) => {
    const n = gc(t, 2.5, 4.7); salonM(ctx, t, 0); gorun(ctx, n, c => salonM(c, t, 1)); duvarSaati(ctx, 800, 470, 84, 4.2 + 1.9 * n, 6.283 * 3.6 * n);
    isikli(ctx, g => { salonKanepe(g, 0); golge(g, 800, 1398, 140, 0.3); }, n > 0.5 ? GEC : GUNI); isikli(ctx, g => { const p = otur(800, 1402, 94, t, 0.6); yuz(p, 'acik', [-0.15, 0.95], 0.75, 0, 0.35); p.basEgim = 8; el(p, [-0.42, 1.72], [0.42, 1.72], 30, -30); nefes(p, t); insanCiz(g, AR, p, t); telefonEl(g, 800, p.y + 1.62 * 94, 0.78, 0.04); }, n > 0.5 ? GEC : GUNI);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 800, 1110, 190, '#a8d4ff', 0.2 + 0.4 * n + 0.05 * Math.sin(t * 9)); ctx.restore(); seccadeKatli(ctx, 290, 1170, 0.86); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 290, 1270, 240, '#ffe6ac', 0.34 + 0.1 * Math.sin(t * 2)); ctx.restore();
  }, { gec: { tip: 'sis', s: 0.8 } }),
  // "kalacağı Gayya Vadisi."
  plan(4.9, 6.5, KM(540, 1010, 1.02, 960, { zoom: 0.13, dy: 40 }), (ctx, t) => karaVadi(ctx, t, 1), { gece: 1, ton: 0, gec: { tip: 'iceri', s: 0.8, p: [540, 1000], g: 0.6 } }),
  // "Meryem Suresi 59. âyette şöyle geçiyor:"
  plan(6.5, 9.15, KM(540, 1060, 1.1, 960, { zoom: 0.05 }), (ctx, t) => { salonM(ctx, t, 0); ortuRenk(ctx, '#ffe2b0', 0.35); rahleBasi(ctx, t, ZE1, KZM, GUNI, 128, 966, 84, 86); }, { gec: { tip: 'isik', s: 1.0, p: [540, 900], o: 0.5 }, on: HAVA_G }),
  // "Sonra öyle bir nesil geldi ki, onlar namazları terk ettiler."  (saflar bir bir boşalır)
  plan(9.15, 13.4, (u, t) => kamYol(t, [[8.8, 540, 1040, 1.12], [13.8, 540, 960, 1.0]]), (ctx, t) => {
    camiM(ctx, t, 0); const L = [[AM, 158, 2], [BB, 349, 4], [KI, 540, 0], [DO1, 731, 3], [EV, 922, 1]]; for (const [z, R, k] of [[1408, 58, 1], [1600, 84, 0]]) L.forEach(([K, x, s], i) => { const q = gc(t, 11.15 + 0.26 * ((s + 2 * k) % 5) + 0.2 * k, 11.95 + 0.26 * ((s + 2 * k) % 5) + 0.2 * k), X = k ? 540 + (x - 540) * 0.72 + 6 : x; gorun(ctx, 1 - q, c => isikli(c, g => arkadan(g, k ? L[(i + 2) % 5][0] : K, X, z, R, t, i * 1.3 + k, { bagli: true, elA: undefined, elB: undefined }), GUNI)); if (q > 0 && q < 1) for (let j = 0; j < 7; j++) parilti(ctx, X + 60 * Math.sin(j * 2.1 + i), z - R * (1 + j * 0.8) - 90 * q, 8 + (j % 3) * 5, Math.sin(Math.PI * q) * 0.8); }); kararti(ctx, 0.36 * gc(t, 11.4, 13.4), '30,24,60');
  }, { gec: { tip: 'sis', s: 0.9 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.7) }),
  // "Hevâ ve heveslerine uydular."
  plan(13.4, 15.35, KM(540, 1080, 1.06, 960, { zoom: 0.05 }), (ctx, t) => {
    kosuYolu(ctx, t, 560 * (t - 12)); const Z = 1580; [[1, 0], [3, 1], [4, 2]].forEach(([tur, i]) => kopuk(ctx, tur, 410 + i * 250 + 26 * Math.sin(t * 2.2 + i * 2), 520 + (i % 2) * 110 + 22 * Math.sin(t * 2.8 + i), 104, t, i));
    isikli(ctx, g => { [[SE1, 150, 92, 0.7], [ME1, 440, 98, 2.1], [AR, 740, 98, 0]].forEach(([K, x, R, f]) => { golge(g, x, Z + 4, 130, 0.3); yanKisi(g, K, { x, zemin: Z, R, yon: 1, faz: t * 10 + f, har: 1, kos: 1, egim: 11, basEgim: -9, elOn: [1.75, -0.25 + 0.14 * Math.sin(t * 9 + f)], bak: [0.7, -0.6], agizG: 0.6 }, t); }); }, GUNI);
  }, { gec: { tip: 'sis', s: 0.7 } }),
  // "Onlar cehennemdeki Gayya Vadisi'ni boylayacaklar."
  plan(15.35, 18.8, (u, t) => kamYol(t, [[15, 540, 1060, 1.12], [19.2, 540, 980, 1.0]]), (ctx, t) => {
    karaVadi(ctx, t, 1); aydinYamac(ctx, 1600); kararti(ctx, 0.0); [[1, 300, 560], [3, 560, 440], [4, 800, 600]].forEach(([tur, x, y], i) => { const q = aralik(t, 16.0 + i * 0.35, 16.3 + i * 0.35); if (q < 1) kopuk(ctx, tur, x + 12 * Math.sin(t * 1.3 + i), y + 12 * Math.sin(t * 1.7 + i), 88, t, i, q); });
    isikli(ctx, g => { arkadan(g, SE1, 270, 1690, 96, t, 1, { basEgim: kar(-3, 7, gc(t, 16.4, 17.4)) }); arkadan(g, ME1, 810, 1690, 98, t, 2, { basEgim: kar(-3, 6, gc(t, 16.7, 17.7)) }); arkadan(g, AR, 540, 1710, 100, t, 0, { basEgim: kar(-4, 6, gc(t, 16.6, 17.6)) }); }, KOR);
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.9 } }),
  // "İkincisi, namazını geciktirenlerin,"  (saat döner, akşam olur)
  plan(18.8, 21.17, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    const n = gc(t, 19.3, 21.0), b = gc(t, 19.5, 19.8) * (1 - gc(t, 20.35, 20.65)); salonBulanik(ctx, t, 10, 1.05, 0); gorun(ctx, n, c => salonBulanik(c, t, 10, 1.05, 1)); duvarSaati(ctx, 206, 520, 104, 3.4 + 2.2 * n, 6.283 * 4 * n);
    isikli(ctx, g => { const p = bust(540, 850, 150, t, 0.4); yuz(p, 'acik', [kar(0, 0.85, b), 0.75], 0.65, 0, kar(0.1, -0.35, b)); p.basEgim = kar(3, 7, b); el(p, [-0.72, 2.75], [0.72, 2.75]); nefes(p, t); insanCiz(g, ME1, p, t); }, n > 0.5 ? GEC : GUNI);
    seccadeKatli(ctx, 888, 1010, 0.96); masa(ctx, 1390); dizustu(ctx, 500, 1404, 1.25); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 500, 1120, 300, '#a8d4ff', 0.12 + 0.24 * n); hale(ctx, 888, 1130, 250, '#ffe6ac', 0.3 + 0.12 * Math.sin(t * 2.2)); ctx.restore();
  }, { gec: { tip: 'sis', s: 0.9 } }),
  // "namaz borçları olanların gidecekleri ve kalacakları"  (kılınmamış vakitlerin yaprakları birikir)
  plan(21.17, 23.7, KM(540, 960, 1.04, 960, { zoom: 0.05 }), (ctx, t) => {
    salonBulanik(ctx, t, 12, 1.2, 1); const u = gc(t, 21.6, 23.2); isikli(ctx, g => { const p = bust(540, 800, 156, t, 0.4); yuz(p, u > 0.4 ? 'genis' : 'acik', [0.3 * Math.sin(t * 2), 0.9], kar(0.7, 1, u), 0, kar(-0.1, -0.6, u)); p.basEgim = 4 + 1.4 * Math.sin(t * 1.5); el(p, [-0.95, 2.45], [0.95, 2.45]); nefes(p, t, 1.4); insanCiz(g, ME1, p, t); }, SIC); masa(ctx, 1390);
    const r = rastgele(17); for (let i = 0; i < 34; i++) { const kat = Math.floor(i / 9), X = 130 + ((i * 4) % 9) * 103 + (r() - 0.5) * 60, Y = 1440 - kat * 52 + (r() - 0.5) * 30, a = (r() - 0.5) * 1.0, q = aralik(t, 20.7 + i * 0.066, 21.55 + i * 0.066), e = q * q * (1.6 - 0.6 * q), yn = X < 540 ? 60 - 40 * r() : 1020 + 40 * r(); if (q > 0) vakitYaprak(ctx, kar(yn, X, Math.pow(e, 2.2)) + (1 - e) * 26 * Math.sin(i * 1.7 + t * 4), kar(-260, Y, e), 0.86, a + (1 - e) * 1.6 * Math.sin(i + t * 3), r() < 0.3 ? 1 : 0); }
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_N }),
  // "Veyl Vadisi'dir."
  plan(23.7, 26.05, KM(540, 1000, 1.02, 960, { zoom: 0.12, dy: 60 }), (ctx, t) => karaVadi(ctx, t, 2), { gece: 1, ton: 0, gec: { tip: 'iceri', s: 0.9, p: [540, 1050], g: 0.6 } }),
  // "Orada, Veyl Deresi üzerinde,"
  plan(26.05, 28.6, (u, t) => kamYol(t, [[25.6, 540, 1560, 1.7], [29, 560, 1330, 1.4]]), (ctx, t) => karaVadi(ctx, t, 2, { isik: 0.8 }), { gece: 1, ton: 0, gec: { tip: 'sis', s: 1.0 } }),
  // "ışıksız, nursuz ateşin üzerinde namaz kılacaklar."
  plan(28.6, 32.35, (u, t) => kamYol(t, [[28.2, 540, 1240, 1.32], [32.8, 540, 1130, 1.1]]), (ctx, t) => nehirdeNamaz(ctx, t), { gece: 1, ton: 0, gec: { tip: 'sis', s: 1.0 } }),
  // "Yani namazdan kaçış yok."
  plan(32.35, 33.95, KM(540, 960, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    bulanik(ctx, 'parkB1', g => parkYolu(g, 0, 0), 11, 540, 980, 1.15); bokeh(ctx, t, [[160, 420, 44, '#fff2c0', 0], [880, 340, 40, '#fff6d8', 2], [960, 820, 28, '#ffd9e0', 3]], 0.5); const u = gc(t, 32.6, 33.4); isikli(ctx, g => { const p = bust(540, 860, 170, t, 0.4); yuz(p, 'acik', [kar(-0.5, 0.1, u), kar(0.3, -0.55, u)], 0.8, 0, kar(-0.2, 0.15, u)); p.basEgim = kar(5, -3, u); el(p, [-0.9, 2.5], [0.9, 2.5]); nefes(p, t); insanCiz(g, AR, p, t); }, GUNI);
  }, { gec: { tip: 'isik', s: 1.0, p: [540, 700], o: 0.5 }, on: HAVA_G }),
  // "Ya burada rahat halının üstünde kılacaksın, veya orada azapların içinde kılacaksın."
  plan(33.95, 39.15, (u, t) => kamYol(t, [[33.5, 540, 1090, 1.12], [36.0, 540, 1060, 1.06], [36.9, 540, 960, 1.0], [39.6, 540, 960, 1.03]]), (ctx, t) => {
    const k = gc(t, 36.05, 37.0), X = kar(1230, 540, k), eg = 90; ctx.save(); ctx.translate(-270 * k, 0); salonM(ctx, t, 0); ortuRenk(ctx, '#ffdca8', 0.35); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(20px)'; ctx.fillStyle = `rgba(255,232,170,${0.42 + 0.05 * Math.sin(t * 1.4)})`; ctx.beginPath(); ctx.moveTo(160, 340); ctx.lineTo(520, 340); ctx.lineTo(900, 1700); ctx.lineTo(260, 1700); ctx.closePath(); ctx.fill(); ctx.restore(); namazda(ctx, AR, 540, 1560, 118, t, GUNI); for (let i = 0; i < 12; i++) { const q = (t * 0.3 + i * 0.083) % 1; parilti(ctx, 540 + 200 * Math.sin(i * 2.4), kar(1300, 560, q), 9 + (i % 4) * 5, 0.8 * Math.sin(Math.PI * q), '#fff0b8'); } ctx.restore();
    if (k > 0) { const yol = () => { ctx.beginPath(); ctx.moveTo(X + eg, -300); ctx.lineTo(1500, -300); ctx.lineTo(1500, 2300); ctx.lineTo(X - eg, 2300); ctx.closePath(); }; ctx.save(); yol(); ctx.clip(); ctx.translate(270, 0); nehirdeNamaz(ctx, t); ctx.restore(); ctx.save(); ctx.lineCap = 'round'; for (const [w, c] of [[30, 'rgba(255,214,130,0.25)'], [14, KONTUR], [7, '#ffd98a']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(X + eg, -300); ctx.lineTo(X - eg, 2300); ctx.stroke(); } ctx.restore(); }
  }, { gec: { tip: 'sis', s: 0.9 } }),
  // "Kısacası tercih senin."
  plan(39.15, 40.5, KM(540, 1090, 1.02, 960, { zoom: 0.05, dy: -20 }), (ctx, t) => { yolAyrimi(ctx, t); isikli(ctx, g => arkadan(g, AR, 540, 1760, 104, t, 0, { basEgim: kar(5, -6, gc(t, 39.4, 40.2)) }), SIC); }, { gec: { tip: 'disari', s: 0.9, p: [540, 1000], g: 0.6 }, on: HAVA_N }),
  // "Mâûn Suresi'nde şöyle geçer:"
  plan(40.5, 42.45, KM(540, 1060, 1.1, 960, { zoom: 0.05 }), (ctx, t) => { salonM(ctx, t, 1); rahleBasi(ctx, t, AM, CO, SIC, 128, 966, 84, 88); }, { gece: 1, gec: { tip: 'isik', s: 1.0, p: [540, 900], o: 0.45 }, on: HAVA_N }),
  // "Yazıklar olsun, veyl olsun onlara ki onlar namazlarını ciddiye almazlar."  (gözü telefonda, aklı dünyada)
  plan(42.45, 47.15, (u, t) => kamYol(t, [[42, 540, 1060, 1.02], [47.6, 540, 1010, 1.1]]), (ctx, t) => {
    salonM(ctx, t, 1); const b = Math.max(gc(t, 43.2, 43.6) * (1 - gc(t, 44.3, 44.6)), gc(t, 45.3, 45.7)), d = gc(t, 44.2, 45.2); seccade(ctx, 470, 1520, 1680, 190, 250); sehpa(ctx, 890, 1372, 1.05);
    isikli(ctx, g => { golge(g, 470, 1626, 170, 0.34); const p = dur(470, 1620, 106, t, 0.4); yuz(p, 'acik', [kar(0, 0.95, b), kar(0.8, 0.45, b)], 0.55, 0, kar(0, 0.4, b)); p.basEgim = kar(3, 6, b); el(p, [-0.24, 1.72], [0.3, 1.86], 40, -48); nefes(p, t); insanCiz(g, ME1, p, t); }, SIC);
    const tel = 0.5 + 0.5 * Math.sin(t * 7), X = 890, Y = 1356 + 3 * Math.sin(t * 60) * (tel > 0.6 ? 1 : 0); ctx.save(); ctx.translate(X, Y); ctx.scale(1, 0.5); ctx.rotate(-0.3); kut(ctx, -44, -84, 88, 168, 16, '#3f4668', 5, KONTUR); kut(ctx, -36, -72, 72, 144, 10, hexKar('#7ec8f0', '#d8f2ff', tel), 2, KONTUR); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, X, Y - 20, 170, '#a8dcff', 0.35 + 0.35 * tel); ctx.restore(); ctx.strokeStyle = `rgba(190,230,255,${0.7 * tel})`; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const q of [-1, 1]) for (const r of [70, 96]) { ctx.beginPath(); ctx.arc(X, Y - 26, r, -Math.PI / 2 + q * 0.5, -Math.PI / 2 + q * 1.05, q < 0); ctx.stroke(); }
    [[1, 220, 560], [2, 470, 440], [3, 740, 560]].forEach(([tur, x, y], i) => { const e = gc(t, 44.2 + i * 0.3, 44.8 + i * 0.3); if (e > 0) gorun(ctx, e, c => kopuk(c, tur, x + 14 * Math.sin(t * 1.2 + i * 2), y + 16 * Math.sin(t * 1.5 + i) + 60 * (1 - e), 92 * e, t, i)); });
  }, { gece: 1, gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
  // "Bir hadisinde Efendimiz diyor ki:"
  plan(47.15, 48.88, KM(560, 1000, 1.03, 960, { zoom: 0.05, dy: -20 }), (ctx, t) => { safak(ctx, t); isikli(ctx, g => { arkadan(g, ZE1, 250, 1700, 94, t, 1, { bagli: true }); arkadan(g, AM, 820, 1700, 96, t, 2, { bagli: true }); arkadan(g, AR, 535, 1720, 100, t, 0, { bagli: true }); }, GUNI); }, { gec: { tip: 'isik', s: 1.0, p: [640, 700], o: 0.5 }, on: (ctx, t) => havadaToz(ctx, t, 26, 0.7, '#ffe6b0') }),
  // "Veyl Deresi, cehennemde öyle derin bir deredir ki, oraya düşen 40 yılda ancak dibine ulaşır."
  plan(48.88, 54.9, KM(540, 960, 1.0, 960, { zoom: 0.02 }), (ctx, t) => {
    const u = aralik(t, 48.5, 54.05), S = 6000 * u, k = Math.pow(u, 0.8), F = 7060 - S, dus = gc(t, 53.75, 54.2), y = kar(860, 1050, dus), son = 1 - 0.75 * gc(t, 54.2, 54.8), I = kar(1, 0.5, k) * son; derinKuyu(ctx, t, S, k);
    ctx.save(); ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; for (let i = 1; i <= 4; i++) { const Y = 1000 + 1450 * i - S, sol = i % 2, a = aralik(Y, -160, 160) * (1 - aralik(Y, 1230, 1360)); if (a <= 0) continue; ctx.globalAlpha = a; ctx.textAlign = 'center'; const x = sol ? 330 : 750; ctx.font = `800 ${i === 4 ? 128 : 100}px ${YAZI_TIPI}`; ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(8,12,18,0.85)'; ctx.strokeText(i * 10 + ' yıl', x, Y); ctx.fillStyle = i === 4 ? '#ffd98a' : '#d6e6ea'; ctx.fillText(i * 10 + ' yıl', x, Y); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(214,230,234,0.65)'; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(sol ? 80 : 1000, Y - 54 + j * 36); ctx.lineTo(sol ? 80 + (j % 2 ? 34 : 60) : 1000 - (j % 2 ? 34 : 60), Y - 54 + j * 36); ctx.stroke(); } } ctx.restore();
    if (F < 2200) { ctx.fillStyle = gradD(ctx, F, F + 700, [[0, '#1c2a34'], [0.3, '#0e161e'], [1, '#05080c']]); ctx.beginPath(); ctx.moveTo(-320, F + 40); for (let i = 0; i <= 12; i++) ctx.lineTo(-320 + i * 144, F + 14 * Math.sin(i * 2.3)); ctx.lineTo(1500, 2400); ctx.lineTo(-320, 2400); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(150,186,196,0.35)'; ctx.lineWidth = 5; ctx.stroke(); const h = gc(t, 54.12, 54.8); if (h > 0) { ctx.strokeStyle = `rgba(255,226,160,${0.8 * (1 - h)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(540, 1078, 60 + 260 * h, 14 + 50 * h, 0, 0, 7); ctx.stroke(); } }
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = gradD(ctx, y - 560 * (1 - dus), y, [[0, 'rgba(255,226,160,0)'], [1, `rgba(255,232,180,${0.55 * I})`]]); ctx.beginPath(); ctx.moveTo(536, y - 560 * (1 - dus) - 1); ctx.lineTo(544, y - 560 * (1 - dus) - 1); ctx.lineTo(562, y); ctx.lineTo(518, y); ctx.closePath(); ctx.fill(); hale(ctx, 540, y, 330 * (0.6 + 0.4 * I), '#ffe2a0', 0.75 * I); ctx.restore(); ctx.save(); ctx.translate(540, y); ctx.rotate(t * 2.2 * (1 - 0.9 * dus)); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 30 * (0.85 + 0.25 * Math.sin(i * 2.3)); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); boya(ctx, hexKar('#6a6470', '#ffeec0', I), KONTUR, 5); ctx.restore();
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.9 } }),
  // "Üçüncüsü: Namazlarını terk edenlerin gidecekleri"
  plan(54.9, 58.5, KM(560, 1040, 1.04, 960, { zoom: 0.06, dx: 20, dy: 20 }), (ctx, t) => {
    salonM(ctx, t, 0); isikli(ctx, g => { salonKanepe(g, 0); const x = -160 + 330 * (t - 54.7), p = yuruyen(g, AR, x, 1440, 98, t, { yon: 1, v: 330, har: 0.8, egim: 2, basEgim: 8, elOn: [1.35, 1.35], elArka: [1.2, 1.5], bak: [0.6, 0.7] }); golge(g, x, 1444, 130, 0.25); telefonEl(g, p.elOn[0] + 8, p.elOn[1] - 40, 0.66, 0.2); }, GUNI);
    seccadeKatli(ctx, 640, 1170, 1.36, 1); const r = rastgele(5); for (let i = 0; i < 26; i++) { const f = r() * 7, q = (t * (0.05 + r() * 0.06) + r()) % 1; ctx.fillStyle = `rgba(255,250,236,${0.6 * Math.sin(Math.PI * q)})`; ctx.beginPath(); ctx.arc(420 + r() * 440 + 26 * Math.sin(t * 0.6 + f), 1300 - 300 * q, 3 + r() * 4, 0, 7); ctx.fill(); }
  }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // "ve kalacakları Sakar Vadisi."
  plan(58.5, 60.4, KM(540, 1010, 1.02, 960, { zoom: 0.12, dy: 40 }), (ctx, t) => karaVadi(ctx, t, 3), { ton: 0, gec: { tip: 'iceri', s: 0.8, p: [540, 1000], g: 0.6 } }),
  // "Müddessir Suresi 42. âyette şöyle geçer:"
  plan(60.4, 63.25, KM(540, 1060, 1.1, 960, { zoom: 0.05 }), (ctx, t) => { salonM(ctx, t, 0); ortuRenk(ctx, '#ffcf98', 0.45); rahleBasi(ctx, t, DO1, AR, GUNI, 128, 946, 84, 84); }, { gec: { tip: 'isik', s: 1.0, p: [540, 900], o: 0.45 }, on: HAVA_G }),
  // "Sizi bu Sakar cehennemine sokan neydi?"
  plan(63.25, 65.98, (u, t) => kamYol(t, [[62.8, 540, 960, 1.0], [66.4, 540, 1080, 1.16]]), (ctx, t) => {
    karaVadi(ctx, t, 3); const k = gc(t, 63.3, 64.4); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(26px)'; ctx.fillStyle = `rgba(255,236,196,${0.34 * k})`; ctx.beginPath(); ctx.moveTo(440, -260); ctx.lineTo(640, -260); ctx.lineTo(900, 1520); ctx.lineTo(180, 1520); ctx.closePath(); ctx.fill(); ctx.restore(); [[DO1, 236, 62], [ME1, 388, 68], [KI, 540, 72], [EV, 692, 68], [SE1, 844, 62]].forEach(([K, x, R], i) => golgeKisi(ctx, g => arkadan(g, K, x, 1500 + (R - 62) * 4, R, t, i, { basEgim: (x < 540 ? 1 : -1) * 6 + Math.sin(t + i) }), '#22120e', 0.82));
  }, { ton: 0, gec: { tip: 'sis', s: 0.9 } }),
  // "Onlar da cevaben şöyle derler: Biz namaz kılanlardan değildik."  (önlerindeki seccade küle dönüp dağılır)
  plan(65.98, 70.25, (u, t) => kamYol(t, [[65.6, 540, 1120, 1.12], [70.7, 540, 1150, 1.22]]), (ctx, t) => {
    karaVadi(ctx, t, 3); const q = gc(t, 68.3, 69.9), g1 = gc(t, 66.4, 67.6); [[ME1, 250, 86], [KI, 540, 94], [SE1, 830, 86]].forEach(([K, x, R], i) => { golgeKisi(ctx, g => arkadan(g, K, x, 1330, R, t, i, { basEgim: (i - 1 || 0.6) * -7 }), '#22120e', 0.8); gorun(ctx, 0.75 * g1 * (1 - q), c => { seccade(c, x, 1356, 1462, 104, 130); c.fillStyle = 'rgba(120,96,84,0.55)'; c.beginPath(); c.moveTo(x - 104, 1356); c.lineTo(x + 104, 1356); c.lineTo(x + 130, 1462); c.lineTo(x - 130, 1462); c.fill(); }); const r = rastgele(7 + i); for (let j = 0; j < 46; j++) { const X = x + (r() - 0.5) * 230, Y = 1360 + r() * 100, f = r() * 7, h = 0.5 + r(), e = aralik(q, r() * 0.4, 0.6 + r() * 0.4); if (e <= 0 || e >= 1) continue; ctx.fillStyle = `rgba(214,196,184,${0.8 * Math.sin(Math.PI * e)})`; ctx.beginPath(); ctx.ellipse(X + 150 * e * h, Y - 260 * e * h + 16 * Math.sin(t * 3 + f), 6, 3.4, t * 2 + f, 0, 7); ctx.fill(); } });
  }, { ton: 0, gec: { tip: 'sis', s: 0.9 } }),
  // "Hatta yine aynı surenin 28. âyetinde de Sakar'ı şöyle tarif ediyor:"
  plan(70.25, 74.7, (u, t) => kamYol(t, [[69.8, 540, 1010, 1.04], [75.2, 540, 960, 1.14]]), (ctx, t) => {
    salonM(ctx, t, 1); const b = gc(t, 72.6, 73.4); isikli(ctx, g => { golge(g, 540, 1410, 200, 0.34); const p = cokmus(540, 1410, 126, t, 0.4); yuz(p, 'acik', [0.25 * Math.sin(t * 0.9), 0.9], kar(0.6, 0.95, b), 0, kar(0.1, -0.3, b)); p.basEgim = 5 + 1.5 * Math.sin(t * 0.8); el(p, [-1.05, 2.6], [1.05, 2.6]); nefes(p, t, 1.3); insanCiz(g, AR, p, t); }, SIC); mushafRahle(ctx, 540, 1580, 0.8, t); sehpa(ctx, 930, 1424, 1.0); masaLambasi(ctx, 930, 1420, 0.95);
  }, { gece: 1, gec: { tip: 'isik', s: 1.0, p: [540, 900], o: 0.45 }, on: HAVA_N }),
  // "Sakar cehennemi geride bir şey bırakmaz, derileri kavurur,"  (yemyeşil ağaç kuruyup küle döner)
  plan(74.7, 78.78, (u, t) => kamYol(t, [[74.3, 540, 1100, 1.12], [79.2, 540, 1040, 1.02]]), (ctx, t) => {
    karaVadi(ctx, t, 3); const q = gc(t, 75.4, 77.5); golge(ctx, 540, 1424, 230, 0.4); gorun(ctx, gc(t, 75.4, 76.5), c => kuruAgac(c, 540, 1430, 0.86)); gorun(ctx, 1 - q, c => agac(c, 540, 1430, 1.42, q < 0.01 ? YESIL : YESIL.map((r, i) => hexKar(r, ['#5a3a24', '#7a5234', '#96683f', '#a87a4c', '#b98a5a', '#c89a68'][i % 6], Math.min(1, q * 1.8))), 5));
    const r = rastgele(41); for (let i = 0; i < 120; i++) { const a0 = 75.3 + r() * 2.0, X = 540 + (r() - 0.5) * 520, Y = 560 + r() * 380, f = r() * 7, h = 0.6 + r() * 0.8, b = 7 + r() * 8, e = aralik(t, a0, a0 + 1.7); if (e <= 0 || e >= 1) continue; ctx.save(); ctx.translate(X + 560 * e * e * h, Y - 130 * e * h + 40 * Math.sin(t * 2 + f)); ctx.rotate(t * 3 + f); ctx.fillStyle = rgba(hexKar('#9a7a40', '#d8c8bc', e), 0.95 * (1 - e * e)); ctx.beginPath(); ctx.ellipse(0, 0, b * (1 - 0.5 * e), b * 0.5 * (1 - 0.5 * e), 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1000, 760, '#ff9a50', 0.34 * gc(t, 77.2, 78.3)); ctx.restore();
  }, { ton: 0, gec: { tip: 'sis', s: 0.9 } }),
  // "üzerinde 19 zebânî meleği görevlidir."  (on dokuz vakur ışık)
  plan(78.78, 82.25, KM(540, 960, 1.0, 960, { zoom: 0.06, dy: 10 }), (ctx, t) => {
    karaVadi(ctx, t, 3); kararti(ctx, 0.42, '24,14,22'); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 19; i++) { const m = Math.abs(i - 9) / 9, x = 540 + (i - 9) * 52, y = 1080 - 330 * Math.pow(m, 1.2) + (i % 2 ? 120 : -70), s = 0.72 + 0.42 * m, a = gc(t, 79.05 + Math.abs(i - 9) * 0.13, 79.6 + Math.abs(i - 9) * 0.13), n = 0.9 + 0.1 * Math.sin(t * 1.6 + i); ctx.save(); ctx.translate(x, y - 90 * s); ctx.scale(0.27, 1.25); hale(ctx, 0, 0, 170 * s, '#ffd9a0', 0.95 * a * n); ctx.restore(); ctx.save(); ctx.translate(x, y - 84 * s); ctx.scale(0.12, 1); hale(ctx, 0, 0, 130 * s, '#fffaf0', a); ctx.restore(); hale(ctx, x, y, 44 * s, '#ffd9a0', 0.5 * a); } ctx.restore();
  }, { gece: 1, ton: 0, gec: { tip: 'sis', s: 0.9 } }),
  // "Kardeşim, Peygamberimiz (a.s.),"
  plan(82.25, 84.45, KM(540, 960, 1.02, 960, { zoom: 0.04 }), (ctx, t) => {
    camiBul(ctx, t, 11, 540, 900, 1.12); const k = gc(t, 82.5, 83.3); isikli(ctx, g => { const p = bust(350, 900, 138, t, 0.4); yuz(p, k > 0.6 ? 'mutlu' : 'acik', [kar(0.1, 0.7, k), kar(0.6, -0.1, k)], 0.6, 0, kar(-0.1, 0.8, k)); p.basEgim = kar(5, 3, k); el(p, [-0.8, 2.5], [0.8, 2.5]); nefes(p, t); insanCiz(g, AR, p, t); const a = bust(740, 852, 142, t, 1.2); yuz(a, 'mutlu', [-0.7, 0.2], 0.5, 0, 0.85); a.basEgim = -4; el(a, [-0.8, 2.4], [0.85, 2.5]); a.elA = hedef(a, 1, kar(600, 486, k), kar(1180, 1086, k)); a.elAciA = derece(-70); nefes(a, t); insanCiz(g, AM, a, t); }, GUNI);
  }, { gec: { tip: 'isik', s: 1.1, p: [540, 800], o: 0.5 }, on: HAVA_G }),
  // "Bizimle kâfirler arasındaki fark namazdır, diyor."
  plan(84.45, 87.05, (u, t) => kamYol(t, [[84, 540, 1080, 1.14], [87.5, 540, 1010, 1.04]]), (ctx, t) => { camiM(ctx, t); isikli(ctx, g => { [[DO1, 158], [EV, 349], [KI, 540], [BB, 731], [CO, 922]].forEach(([K, x], i) => arkadan(g, K, 540 + (x - 540) * 0.72, 1408, 58, t, i, { bagli: true })); [[AM, 158], [AR, 349], [ME1, 540], [DO1, 731], [EV, 922]].forEach(([K, x], i) => arkadan(g, K, x, 1600, 84, t, i * 1.4, { bagli: true })); }, GUNI); }, { gec: { tip: 'sis', s: 0.9 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.7) }),
  // "Elbette namaz kılmayan kâfir olmaz."
  plan(87.05, 89.68, KM(540, 1040, 1.06, 960, { zoom: 0.05 }), (ctx, t) => {
    parkYolu(ctx, t, 0, 0); const k = gc(t, 87.3, 88.0), m = gc(t, 88.1, 88.7); isikli(ctx, g => { golge(g, 318, 1604, 150, 0.3); golge(g, 762, 1604, 150, 0.3); const s = 5 * Math.sin(t * 7) * k * (1 - gc(t, 88.8, 89.4)); yanKisi(g, ME1, { x: 762, zemin: 1600, R: 108, yon: -1, egim: 3, basEgim: kar(12, 2, m), elOn: [kar(0.7, 1.75, k), kar(2.4, 1.5, k) + s / 108], elArka: [0.4, 2.5], bak: [0.5, kar(0.8, 0, m)], agizG: kar(-0.3, 0.9, m), mutlu: m > 0.6 }, t); yanKisi(g, AR, { x: 318, zemin: 1600, R: 108, yon: 1, egim: 4, basEgim: 2, elOn: [kar(1.0, 1.95, k), kar(2.2, 1.5, k) + s / 108], elArka: [0.4, 2.5], bak: [0.6, 0], agizG: 0.9, mutlu: 1 }, t); }, GUNI); yaprakYagmuru(ctx, t, 12);
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // "Fakat kâfirler namaz kılmaz."  (boş seccadeye usulca ışık düşer)
  plan(89.68, 92.48, KM(520, 1090, 1.12, 960, { zoom: 0.08, dy: 30 }), (ctx, t) => {
    salonM(ctx, t, 0); ortuRenk(ctx, '#ffdca8', 0.4); const u = gc(t, 89.9, 91.8); kararti(ctx, 0.22 * (1 - u), '60,40,80'); seccade(ctx, 520, 1330, 1640, 210, 290); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(22px)'; ctx.fillStyle = `rgba(255,234,176,${0.18 + 0.44 * u})`; ctx.beginPath(); ctx.moveTo(90, 340); ctx.lineTo(450, 340); ctx.lineTo(kar(480, 840, u), 1700); ctx.lineTo(kar(20, 220, u), 1700); ctx.closePath(); ctx.fill(); ctx.restore(); for (let i = 0; i < 18; i++) { const q = (t * 0.26 + i * 0.0556) % 1; parilti(ctx, 520 + 230 * Math.sin(i * 2.4), kar(1560, 760, q), 9 + (i % 4) * 5, u * 0.9 * Math.sin(Math.PI * q), '#fff0b8'); }
  }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // "Bunu bir düşünelim."
  plan(92.48, 93.9, KM(540, 950, 1.04, 960, { zoom: 0.05 }), (ctx, t) => {
    salonBulanik(ctx, t, 12, 1.2, 0); const u = gc(t, 92.9, 93.6); isikli(ctx, g => { const p = bust(540, 870, 172, t, 0.4); yuz(p, u > 0.75 ? 'mutlu' : 'acik', [kar(-0.4, 0, u), kar(-0.6, 0.1, u)], 0.75, 0, kar(0.1, 0.85, u)); p.basEgim = kar(-5, 2, u); el(p, [-0.8, 2.5], [0.42, 1.12], 0, -20); p.elTipB = 'yumruk'; nefes(p, t); insanCiz(g, AR, p, t); }, GUNI);
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // kapanış: ışıklı yolda camiye birlikte yürüyenler
  plan(93.9, 99.9, KM(540, 1000, 1.0, 960, { zoom: 0.06, dy: 10 }), (ctx, t) => {
    parkYolu(ctx, t, 1, 7 * aralik(t, 93.9, 96.2)); const g1 = aralik(t, 93.6, 96.4), h = 1 - gc(t, 95.9, 96.5); isikli(ctx, g => { [[ZE1, 126, 1580, 80, 0.4], [AM, 954, 1580, 82, 2.2], [KZM, 262, 1680, 92, 1.7], [CO, 822, 1680, 94, 3.1], [AR, 440, 1690, 96, 0], [ME1, 642, 1690, 96, 1.2]].forEach(([K, x, z, R, f], i) => { const Z = z + 130 * (1 - g1); arkadan(g, K, x, Z, R * (1 + 0.1 * (1 - g1)), t, i, { faz: t * 5.4 + f, har: 0.7 * h, elA: i === 5 ? [-1.75, 1.3] : [-0.98, 2.95], elB: i === 4 ? [1.75, 1.3] : [0.98, 2.95] }); }); }, SIC);
  }, { gece: 1, ton: 0, gec: { tip: 'isik', s: 1.3, p: [540, 900], o: 0.4 }, on: HAVA_N }),
];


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
const cokmus = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.3 * R * c; p.bacak = { diz: true }; return p; };
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const dua = (p, k = 0) => { p.elA = [-0.5, 1.0 + k]; p.elB = [0.5, 1.0 + k]; p.dirA = [-1.36, 1.86 + k * 0.5]; p.dirB = [1.36, 1.86 + k * 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(16); p.elAciB = derece(-16); return p; };   // avuçlar göğe açık
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const BASLIK = { satir: [['Çocuk', 150], ['ve', 74], ['Balon', 176, 1]], y: 190, son: 2.72 };
const KAP = { t0: 36.3, y: 300, satir: [['İçindeki çocuğu', 102], ['kaybetme', 138, 1]], ren: ['#ff8a72', '#ec3f3a'], el: 'amcaM' };

// Yalnız çocuk ve amca, kendi sözlerinde konuşur; anlatıcı görünmez, anlatım sırasında ağızlar kapalıdır.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const Q0 = KARAKTER, CO = Q0.cocukM, AM = Q0.amcaM, C = CO.cocuk;
const GUN = { sol: true, a: 0.2, b: 0.1, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.2, b: 0.3, isik: '#ffc98a', golge: '#262454' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.4, 860, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); };
const COCUK_S = [[12.38, 14.6], [18.26, 21.68], [21.68, 24.96]], AMCA_S = [[15.24, 16.56], [16.76, 18.16]];
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0.5 }, sesAgiz(t, 1.05)) : Object.assign({}, kapali);
// salıncakta sallanan çocuk (bize doğru gidip gelir)
function sallanan(ctx, x, y, t) { const k = Math.sin(t * 2.3), s = 1 + 0.15 * k, R = 72 * s, ty = y - 520, yy = y - 118 - 26 * (1 - Math.cos(k * 0.9)) + 18 * k; golge(ctx, x, y + 6, 60 * s, 0.24);
  const ip = (q) => { ctx.lineCap = 'round'; for (const [w, c] of [[9, KON], [5, '#f1dfb8']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + q * 74, ty); ctx.lineTo(x + q * 82 * s, yy); ctx.stroke(); } }; ip(-1); ip(1); kut(ctx, x - 92 * s, yy - 6, 184 * s, 18 * s, 6, '#e5694f', 4.4);
  const p = otur(x, 0, R, t, 0.3, C); p.y = yy - 3.42 * R * C; p.bacak = { oturma: true, ayakAcik: 0.12 * k }; p.goz = { tip: k > 0.1 ? 'mutlu' : 'acik', bak: [0, 0.1] }; p.kas = { yuk: 0.7, kiz: 0 }; p.agiz = { acik: 0.32 + 0.2 * k, sekil: 'A', gulum: 1 }; p.basEgim = 5 * k; el(p, [-82 * s / (R * C), 0.9], [82 * s / (R * C), 0.9], 0, 0, 'yumruk'); insanCiz(ctx, CO, p, t); }
// geceden süzülen dua: ellerden pencereye yükselen ışık taneleri
function duaIsigi(ctx, t, x0, y0, x1, y1, t0) { for (let i = 0; i < 26; i++) { const u = (t - t0 - i * 0.055) / 1.5; if (u <= 0 || u >= 1) continue; const e = yumusak(u), x = kar(x0, x1, e) + 46 * Math.sin(i * 1.9 + u * 5) * (1 - e), y = kar(y0, y1, e); parilti(ctx, x, y, 8 + (i % 4) * 5, Math.sin(Math.PI * u), i % 3 ? '#fff0b8' : '#ffd9a0'); } }
function yildizBalon(ctx, t) {
  const b = yumusak(aralik(t, 22.25, 22.75)), in_ = yumusak(aralik(t, 22.5, 23.4)), X = kar(540, 214, in_), Y = kar(720, 470, in_), R = kar(236, 118, in_), N = 15, c = yumusak(aralik(t, 21.5, 22.25));
  const no = i => { const a = -Math.PI / 2 + i / N * Math.PI * 2, y = Math.sin(a); return [540 + Math.cos(a) * 232 * (y > 0 ? 1 - 0.16 * y * y : 1), 720 + y * (y > 0 ? 264 : 254)]; };
  if (b < 1) { ctx.save(); ctx.globalAlpha = 1 - b; ctx.strokeStyle = 'rgba(255,236,186,0.8)'; ctx.lineWidth = 3.4; ctx.setLineDash([10, 9]); ctx.beginPath(); const son = c * N; for (let i = 0; i <= son; i++) { const p = no(i); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke(); if (c > 0.9) { ctx.beginPath(); ctx.moveTo(540, 986); ctx.bezierCurveTo(566, 1080, 514, 1150, 540, 1240); ctx.stroke(); } ctx.setLineDash([]); for (let i = 0; i < N; i++) parilti(ctx, ...no(i), 20 + 7 * Math.sin(t * 5 + i * 2), yumusak(aralik(c * N, i - 1.4, i + 0.2)), '#fff0c4'); ctx.restore(); }
  if (b > 0) { ctx.save(); ctx.globalAlpha = b; balonCiz(ctx, X, Y, R, t, 0.05 * Math.sin(t * 1.6), [X + 10, Y + R * 2.6], { hale: 0.45, ip: '#e8d2c4' }); ctx.restore(); }
}
const diz = (x, z, R, t, faz) => cokmus(x, z, R, t, faz);

const CEKIMLER = [
  // "Bir çocuktan şöyle bir ders almak nasip oldu."
  plan(0, 2.8, (u, t) => kamYol(t, [[-0.4, 560, 700, 1.0], [2.9, 600, 1010, 1.08]]), (ctx, t) => { oyunParki(ctx, t, { salincak: 0 }); sallanan(ctx, 940, 1340, t); salincakIskelet(ctx, 940, 1340, 1); for (let i = 0; i < 4; i++) kus(ctx, 90 + i * 74 + 40 * t, 520 - i * 26 + (i % 2) * 40, 0.55, t, i * 1.3); yaprakYagmuru(ctx, t, 14); }, { on: HAVA_G }),
  // "Parkta oynarken,"
  plan(2.8, 4.3, KM(900, 1090, 1.72, 960, { zoom: 0.06 }), (ctx, t) => { oyunParki(ctx, t, { salincak: 0 }); isikli(ctx, g => sallanan(g, 940, 1340, t), GUN); salincakIskelet(ctx, 940, 1340, 1); yaprakYagmuru(ctx, t, 12); }, { gec: { tip: 'iceri', s: 0.8, p: [820, 1180], g: 0.7 }, on: HAVA_G }),
  // "birisi ona yaklaşıp," → elinde kırmızı balonla gelen amca
  plan(4.3, 6.2, KM(540, 1100, 1.05, 960, { zoom: 0.05 }), function (ctx, t) {
    oyunParki(ctx, t); const Z = 1520, x = kar(1180, 800, aralik(t, 3.9, 6.1)), v = gc(t, 5.0, 5.4);
    isikli(ctx, g => { golge(g, 270, Z + 4, 120, 0.3); const c = dur(270, Z, 112, t, 0.3, C); yuz(c, 'acik', [0.85 * v, -0.2 * v], 0.4 + 0.5 * v, 0, 0.6 + 0.3 * v); c.don = 0.5 * v; c.basEgim = -3 * v; el(c, [-0.9, 2.3], [0.9, 2.3], 20, -20); nefes(c, t); insanCiz(g, CO, c, t); const a = yuruyen(g, AM, x, Z, 100, t, { yon: -1, v: 150, har: 0.7, elOn: [1.15, 1.3], bak: [0.4, 0.3], mutlu: Math.sin(t * 2) > 0.2 }); this.el = a.elOn; }, GUN);
    balonCiz(ctx, this.el[0] - 96 + 10 * Math.sin(t * 1.4), this.el[1] - 470, 98, t, -0.16 + 0.04 * Math.sin(t * 1.4), this.el); isikli(ctx, g => elCiz(g, AM, 100, this.el, 1, 'yumruk', t, 0), GUN); yaprakYagmuru(ctx, t, 12);
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_G }),
  // "durup dururken bir amca balon"
  plan(6.2, 7.5, KM(530, 1080, 1.16, 960, { zoom: 0.06 }), function (ctx, t) {
    oyunParki(ctx, t); const Z = 1520, v = gc(t, 6.1, 6.8);
    isikli(ctx, g => { golge(g, 330, Z + 4, 120, 0.3); golge(g, 780, Z + 4, 150, 0.3); const c = dur(330, Z, 112, t, 0.3, C); yuz(c, 'genis', [0.8, -0.35], 0.9, 0, 0.8); c.don = 0.6; c.basEgim = -5; el(c, [-1.0, 2.2], [kar(0.9, 1.5, v), kar(2.3, 1.5, v)], 20, kar(-20, 30, v)); nefes(c, t); insanCiz(g, CO, c, t); const a = yanKisi(g, AM, { x: 780, zemin: Z, R: 100, yon: -1, har: 0, faz: 0.6, egim: 4 + 13 * v, basEgim: 7 * v, elOn: [kar(1.15, 2.05, v), kar(1.3, 1.36, v)], elArka: [0.5, 2.3], bak: [0.4, 0.5], mutlu: v > 0.6 }, t); this.el = a.elOn; }, GUN);
    balonCiz(ctx, this.el[0] + kar(-90, -10, v) + 10 * Math.sin(t * 1.4), this.el[1] - kar(470, 560, v), 104, t, -0.08 + 0.04 * Math.sin(t * 1.4), this.el); isikli(ctx, g => elCiz(g, AM, 100, this.el, 1, 'yumruk', t, 0), GUN); yaprakYagmuru(ctx, t, 12);
  }, { gec: { tip: 'sis', s: 0.6 }, on: HAVA_G }),
  // "veriyor." → ip büyük elden küçük ele geçer
  plan(7.5, 8.55, KM(540, 960, 1.0, 960, { zoom: 0.06 }), function (ctx, t) {
    parkBul(ctx, t, 18, 540, 960, 1.3); const gel = gc(t, 7.2, 7.95), tut = t > 7.98, cek = gc(t, 8.1, 8.75), R = 500, ax = 604 + 26 * (1 - gel) + 190 * cek, ay = 720 - 190 * cek, kx = 540 - 230 * (1 - gel), ky = 1020 + 170 * (1 - gel) - 50 * cek;
    this.ip = [[565 + 14 * Math.sin(t * 1.6), -60], [562, 720], tut ? [kx + 6, ky - 66] : [562, 668]]; this.kuy = tut ? [kx + 14, ky + 70] : [566, 796];
    isikli(ctx, g => { const lw = LW * 2.2, ko = (n, w, r) => { g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = w + lw * 2; g.beginPath(); g.moveTo(...n[0]); g.quadraticCurveTo(...n[1], ...n[2]); g.stroke(); g.strokeStyle = r; g.lineWidth = w; g.stroke(); };
      ko([[1300, ay - 330], [1060, ay - 210], [ax + 130, ay - 68]], 250, AM.ust.renk); ko([[ax + 178, ay - 92], [ax + 150, ay - 78], [ax + 120, ay - 62]], 262, AM.ust.bant); ko([[ax + 136, ay - 70], [ax + 64, ay - 32], [ax, ay]], 132, AM.deri); elCiz(g, AM, R, [ax - 40, ay + 14], 1, cek > 0.15 ? 'acik' : 'yumruk', t, derece(cek > 0.15 ? -112 : -118));
      ko([[-140, ky + 420], [90, ky + 330], [kx - 150, ky + 130]], 214, CO.ust.renk); ko([[kx - 176, ky + 148], [kx - 158, ky + 136], [kx - 132, ky + 116]], 224, CO.ust.bant); ko([[kx - 134, ky + 116], [kx - 90, ky + 80], [kx - 20, ky + 26]], 104, CO.deri); elCiz(g, CO, R * 0.82, [kx, ky], -1, tut ? 'yumruk' : 'acik', t, derece(tut ? 38 : 48)); }, GUN);
  }, { gec: { tip: 'sis', s: 0.45 }, ust(ctx, t) { const p = this.ip; ctx.lineCap = 'round'; for (const [r, w] of [['rgba(75,49,66,0.9)', 10], ['#fbeede', 5]]) { ctx.strokeStyle = r; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...p[0]); ctx.bezierCurveTo(p[1][0] + 10 * Math.sin(t * 1.6), 250, p[1][0] - 6, 420, p[2][0], p[2][1]); ctx.stroke(); const q = this.kuy; ctx.beginPath(); ctx.moveTo(...q); ctx.bezierCurveTo(q[0] + 14, q[1] + 40, q[0] - 24 + 10 * Math.sin(t * 3), q[1] + 80, q[0] + 6 + 14 * Math.sin(t * 2.4), q[1] + 130); ctx.stroke(); } }, on: HAVA_G }),
  // "Çocuk da öyle seviniyor ki balonu alınca,"
  plan(8.55, 10.85, KM(560, 1070, 1.14, 960, { zoom: 0.07 }), function (ctx, t) {
    oyunParki(ctx, t); const Z = 1530, h = Math.abs(Math.sin((t - 8.5) * 5.2)), y = 92 * h, d = Math.sin((t - 8.5) * 5.2);
    isikli(ctx, g => { golge(g, 520, Z + 4, 130 * (1 - 0.35 * h), 0.32); const c = dur(520, Z - y, 142, t, 0.3, C); guler(c, t, 0.3, 0.5); c.bacak = { A: [-0.6 - 0.2 * h, 5.55 - 0.5 * h], B: [0.6 + 0.2 * h, 5.55 - 0.5 * h] }; c.egim = 4 * d; el(c, [-1.7, 0.1 - 0.3 * h], [1.5, 0.0 - 0.2 * h], -20, 10); c.elTipB = 'yumruk'; insanCiz(g, CO, c, t); this.el = elYeri(c, c.elB, C); }, GUN); balonCiz(ctx, 700 + 34 * d, this.el[1] - 360 - 30 * h, 124, t, 0.06 * d, this.el, { hale: 0.25 }); isikli(ctx, g => elCiz(g, CO, 142 * C, this.el, 1, 'yumruk', t, 0), GUN); sevgiKalp(ctx, 330, 900, t, 9.2, 5); yaprakYagmuru(ctx, t, 16);
  }, { gec: { tip: 'disari', s: 0.7, p: [540, 860], g: 0.7 }, on: HAVA_G }),
  // "gözleri ışıl ışıl:"
  plan(10.85, 12.35, KM(540, 960, 1.0, 960, { zoom: 0.07 }), (ctx, t) => {
    parkBul(ctx, t, 18, 540, 960, 1.3); const c = dur(540, 0, 330, t, 0.3, C); c.y = 1290; yuz(c, 'genis', [0.1, -0.15], 0.95, 0, 0.95); c.basEgim = 2.5 * Math.sin(t * 1.4); el(c, [-0.9, 2.2], [0.9, 2.2]); isikli(ctx, g => insanCiz(g, CO, c, t), GUN);
    const k = gc(t, 10.8, 11.3), kr = (t % 3.3) < 0.12; for (const q of [-1, 1]) { const [x, y] = yuzNokta(CO, c, q * 0.38 + 0.02, 0.06); if (!kr) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, 47, 0, 7); ctx.clip(); ctx.fillStyle = gradD(ctx, y - 47, y + 47, [[0, '#2c1a18'], [1, '#8a5a34']]); ctx.fillRect(x - 60, y - 60, 120, 120); balonCiz(ctx, x + 2, y - 4, 20 * k, t, 0, [x + 4, y + 44], { ipKal: 2.4, ip: '#ffe9d0' }); ctx.restore(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 20, y - 24, 10, 0, 7); ctx.arc(x + 23, y + 20, 5, 0, 7); ctx.fill(); } parilti(ctx, x + 34, y - 44, 30 + 10 * Math.sin(t * 6 + q), k * (0.7 + 0.3 * Math.sin(t * 5 + q * 2)), '#fff8dc'); }
  }, { gec: { tip: 'iceri', s: 0.8, p: [500, 760], g: 0.9 }, on: HAVA_G }),
  // Çocuk: "Amca, sen Allah dostu musun?"
  plan(12.35, 15.0, KM(530, 1090, 1.2, 960, { zoom: 0.07 }), function (ctx, t) {
    parkBul(ctx, t, 8, 540, 980, 1.0); const Z = 1560;
    isikli(ctx, g => { golge(g, 350, Z + 4, 130, 0.3); golge(g, 790, Z + 4, 230, 0.3); const c = dur(350, Z, 124, t, 0.3, C); yuz(c, 'acik', [0.8, -0.15], 0.7, 0, 0.6); c.don = 0.6; c.basEgim = -4 + 2 * Math.sin(t * 2.6); c.agiz = soz(t, COCUK_S, { acik: 0, gulum: 0.8 }); el(c, [-2.05, 0.95], [1.1, 1.75 + 0.1 * Math.sin(t * 3)], 0, 24); c.elTipA = 'yumruk'; nefes(c, t); insanCiz(g, CO, c, t); this.el = elYeri(c, c.elA, C); const a = yanKisi(g, AM, { x: 820, zemin: Z, R: 104, yon: -1, diz: true, egim: 5, basEgim: 5, elOn: [1.3, 2.3], elArka: [1.1, 2.5], bak: [0.4, 0.2], mutlu: Math.sin(t * 1.7) > 0.5 }, t); }, GUN);
    balonCiz(ctx, 208 + 8 * Math.sin(t * 1.3), 640 + 8 * Math.sin(t * 1.7), 88, t, -0.02 + 0.04 * Math.sin(t * 1.3), this.el); isikli(ctx, g => elCiz(g, CO, 124 * C, this.el, -1, 'yumruk', t, 0), GUN);
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // Amca: "İnşallah yavrum" diyor, "ama nereden geldi aklına?"
  plan(15.0, 18.2, KM(560, 960, 1.04, 960, { zoom: 0.07 }), (ctx, t) => {
    parkBul(ctx, t, 12, 640, 960, 1.12); const s = gc(t, 16.7, 17.0);
    isikli(ctx, g => { const a = dur(630, 2050, 186, t, 1.2); yuz(a, t < 16.7 ? 'mutlu' : 'acik', [-0.6, 0.35], 0.6 + 0.35 * s, 0, 0.8); a.don = -0.45; a.basEgim = kar(-3, 6, s) + 1.5 * Math.sin(t * 2.1); a.agiz = soz(t, AMCA_S, { acik: 0, gulum: 0.85 }); el(a, [kar(0.1, -0.9, s), kar(1.3, 1.6, s)], [0.9, 2.6], kar(50, -16, s), -30); nefes(a, t); insanCiz(g, AM, a, t); }, GUN);
    bulanikFigur(ctx, g => arkaKisi(g, CO, { x: 190, zemin: 2010, R: 210, har: 0, basEgim: 6, egim: 0 }, t), 5, 0.12);
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // Çocuk: "Ben bir balon istediğimi"
  plan(18.2, 19.55, KM(520, 960, 1.04, 960, { zoom: 0.08 }), function (ctx, t) {
    parkBul(ctx, t, 12, 440, 960, 1.12); isikli(ctx, g => { const c = dur(500, 1900, 236, t, 0.3, C); yuz(c, 'acik', [0.55, -0.15], 0.75, 0, 0.7); c.don = 0.4; c.basEgim = 3 * Math.sin(t * 2.4); c.agiz = soz(t, COCUK_S, { acik: 0, gulum: 0.8 }); el(c, [-1.25, 1.0], [0.3, 1.3], 0, -46); c.elTipA = 'yumruk'; nefes(c, t); insanCiz(g, CO, c, t); this.el = elYeri(c, c.elA, C); }, GUN); balonCiz(ctx, 200 + 12 * Math.sin(t * 1.3), 560, 138, t, -0.03, this.el); isikli(ctx, g => elCiz(g, CO, 236 * C, this.el, -1, 'yumruk', t, 0), GUN);
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_G }),
  // "yalnız Allah'a söyledim de," → gece, odasında dua
  plan(19.55, 21.65, (u, t) => kamYol(t, [[19.2, 540, 1000, 1.06], [20.7, 540, 990, 1.12], [21.95, 640, 500, 2.3]]), (ctx, t) => {
    cocukOdasi(ctx, t); const p = diz(540, 1480, 132, t, 0.6); p.y = 1480 - 4.3 * 132 * C; yuz(p, t < 20.75 ? 'acik' : 'kapali', [0.1, -0.9], 0.65, 0, 0.6); p.basEgim = 3 * Math.sin(t * 0.8) - 2; el(p, [-0.62, 1.3], [0.62, 1.3], -10, 10); nefes(p, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1180, 420, '#a8c0ff', 0.3); hale(ctx, 540, 1270, 160, '#ffe6a8', 0.5); ctx.restore(); isikli(ctx, g => { golge(g, 540, 1484, 170, 0.4); insanCiz(g, CO, p, t); for (const s of [-1, 1]) elCiz(g, CO, 132 * C, elYeri(p, s < 0 ? p.elA : p.elB, C), s, 'acik', t, derece(s * 10)); }, GEC);
  }, { gece: 1, ton: ['#8a7ad8', 0.06], gec: { tip: 'sis', s: 0.9, o: 0.5 }, ust(ctx, t) { duaIsigi(ctx, t, 540, 1230, 640, 430, 19.9); }, on(ctx, t) { havadaToz(ctx, t, 18, 0.5, '#ffe2b0'); } }),
  // "seninle gönderdiğine göre," → yıldızlardan balon, geceden sabaha
  plan(21.65, 23.45, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => gokSehir(ctx, t, gc(t, 22.3, 23.3)), { ton: 0, gec: { tip: 'sis', s: 0.75, o: 0.4 }, ust(ctx, t) { yildizBalon(ctx, t); }, on(ctx, t) { havadaToz(ctx, t, 24, 0.6); } }),
  // "sen Allah dostu olmalısın."
  plan(23.45, 25.05, KM(530, 1090, 1.2, 960, { zoom: 0.07 }), function (ctx, t) {
    parkBul(ctx, t, 8, 540, 980, 1.0); const Z = 1560, v = gc(t, 23.9, 24.5); AM.islak = 0.3 + 0.6 * v;
    isikli(ctx, g => { golge(g, 350, Z + 4, 130, 0.3); golge(g, 800, Z + 4, 210, 0.3); const a = diz(800, Z, 116, t, 1.2); yuz(a, 'acik', [-0.75, 0.1], 0.75, 0, 0.75); a.don = -0.6; a.basEgim = -5 - 3 * v; el(a, [-0.8, 2.6], [kar(0.8, 0.1, v), kar(2.6, 1.35, v)], 30, -58); nefes(a, t); insanCiz(g, AM, a, t); const c = dur(350, Z, 124, t, 0.3, C); yuz(c, 'acik', [0.8, 0.0], 0.65, 0, 0.9); c.don = 0.6; c.basEgim = 3 + 2 * Math.sin(t * 2.2); c.agiz = soz(t, COCUK_S, { acik: 0, gulum: 0.9 }); el(c, [-2.05, 0.95], [kar(1.0, 1.75, gc(t, 23.4, 23.9)), kar(2.4, 1.3, gc(t, 23.4, 23.9))], 0, 40); c.elTipA = 'yumruk'; nefes(c, t); insanCiz(g, CO, c, t); this.el = elYeri(c, c.elA, C); }, GUN); AM.islak = 0;
    balonCiz(ctx, 208 + 8 * Math.sin(t * 1.3), 640 + 8 * Math.sin(t * 1.7), 88, t, -0.02 + 0.04 * Math.sin(t * 1.3), this.el, { hale: 0.3 }); isikli(ctx, g => elCiz(g, CO, 124 * C, this.el, -1, 'yumruk', t, 0), GUN); if (v > 0.5) sevgiKalp(ctx, 575, 1000, t, 24.2, 4);
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // "O kadar emin ki, Allah'tan istediğinin…"
  plan(25.05, 27.2, KM(540, 960, 1.04, 960, { zoom: 0.07 }), (ctx, t) => {
    parkBul(ctx, t, 14, 540, 960, 1.2); const c = dur(540, 1900, 236, t, 0.4, C), B = 236 * C; yuz(c, t > 25.7 ? 'kapali' : 'acik', [0, 0.5], 0.55, 0, 0.95); c.basEgim = -6 + 3 * Math.sin(t * 1.2); c.egim = 1.6 * Math.sin(t * 1.2); el(c, [-0.78, 1.95], [0.78, 1.7], 38, -38); c.onKol = g => balonCiz(g, 0, 1.75 * B, 1.12 * B, t, 0.04 * Math.sin(t * 1.2)); isikli(ctx, g => insanCiz(g, CO, c, t), GUN);
  }, { gec: { tip: 'iceri', s: 0.9, p: [330, 900], g: 0.8 }, on(ctx, t) { huzme(ctx, t, 0.7, 860, '#fff0c8'); havadaToz(ctx, t, 40, 0.9); } }),
  // "kendisine verileceğinden…" → ulu ağacın altında, ışığın içinde küçücük
  plan(27.2, 29.1, (u, t) => kamYol(t, [[26.8, 540, 1180, 1.42], [29.4, 540, 960, 1.02]]), function (ctx, t) {
    tepeM(ctx, t); ctx.drawImage(onbellek('uluAgac', 1300, 1300, g => agac(g, 650, 1240, 2.35, YESIL, 5)), -110, 130); golge(ctx, 540, 1372, 330, 0.24); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(20px)'; for (let i = 0; i < 5; i++) { const x = 300 + i * 120, s = 0.12 + 0.05 * Math.sin(t * 1.2 + i * 2); ctx.fillStyle = `rgba(255,240,186,${s})`; ctx.beginPath(); ctx.moveTo(x + 150, 500); ctx.lineTo(x + 210, 500); ctx.lineTo(x + 40, 1440); ctx.lineTo(x - 90, 1440); ctx.closePath(); ctx.fill(); } ctx.restore();
    isikli(ctx, g => { golge(g, 640, 1432, 70, 0.3); const c = dur(640, 1430, 66, t, 0.3, C); yuz(c, 'mutlu', [0, 0], 0.6, 0, 0.9); c.basEgim = -5; el(c, [-1.0, 2.3], [1.35, 1.0], 20, 0); c.elTipB = 'yumruk'; insanCiz(g, CO, c, t); this.el = elYeri(c, c.elB, C); }, GUN); balonCiz(ctx, 716 + 8 * Math.sin(t * 1.3), 1010, 62, t, 0.05, this.el, { hale: 0.4 }); yaprakYagmuru(ctx, t, 16);
  }, { gec: { tip: 'isik', s: 0.8, p: [540, 700], o: 0.5 }, on: HAVA_G }),
  // "O kadar emin ki, geldi diye tereddüt zaten etmiyor da," → balonuyla koşan çocuk
  plan(29.1, 32.65, KM(540, 1100, 1.12, 960, { zoom: 0.04 }), function (ctx, t) {
    const v = 420; kosuYolu(ctx, t, v * (t - 28)); const Z = 1570, x = 560 + 40 * Math.sin(t * 1.1);
    isikli(ctx, g => { golge(g, x, Z + 4, 110, 0.28); const c = yanKisi(g, CO, { x, zemin: Z, R: 132, yon: 1, faz: t * 9.4, har: 0.9, kos: 0.75, egim: 5, elArka: [-0.9, 0.5 + 0.12 * Math.sin(t * 9.4)], gul: true, mutlu: true }, t); this.el = c.elArka; }, GUN);
    balonCiz(ctx, this.el[0] - 170 + 14 * Math.sin(t * 4.7), this.el[1] - 330 + 16 * Math.sin(t * 9.4), 112, t, -0.34 + 0.06 * Math.sin(t * 4.7), this.el); yaprakYagmuru(ctx, t, 18, { ruzgar: 60 });
  }, { gec: { tip: 'yaprak', s: 1.0, ren: ['#f6c2cc', '#fbe4e4', '#ee9dad', '#f9d7dc', '#cfe0a0'] }, on: HAVA_G }),
  // "Herhalde" diyor, "getiren de yabancı değil." → el ele
  plan(32.65, 35.25, KM(540, 1090, 1.08, 960, { zoom: 0.05 }), function (ctx, t) {
    kosuYolu(ctx, t, 1900 + 110 * (t - 32)); const Z = 1570, v = 110;
    isikli(ctx, g => { const a = yuruyen(g, AM, 390, Z, 102, t, { v, har: 0.55, elOn: [1.86, 2.36], bak: [0.5, 0.6], basEgim: 9, egim: 3, mutlu: Math.sin(t * 1.8) > -0.1 }); golge(g, 712, Z + 4, 90, 0.28); const c = yanKisi(g, CO, { x: 712, zemin: Z, R: 122, yon: 1, faz: t * 3.4, har: 0.7, elArka: [-1.62, 0.86], elOn: [1.25, 1.0], bak: [-0.6, -0.8], basEgim: -12, mutlu: Math.sin(t * 2.3) > 0.3 }, t); this.el = c.elOn; }, GUN);
    balonCiz(ctx, this.el[0] + 40 + 10 * Math.sin(t * 1.5), this.el[1] - 540, 100, t, 0.08 + 0.04 * Math.sin(t * 1.5), this.el); yaprakYagmuru(ctx, t, 14);
  }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // kapanış: gün batımında tepede, el ele; gökyüzü balonlarla dolar
  plan(35.25, 41.2, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -20 }), function (ctx, t) {
    tepeM(ctx, t, 1); const e = Math.sin(t * 1.3); balonlar(ctx, t - 35, 12, 7, 1500, gc(t, 35.2, 36.6) * 0.95); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 480, 1240, 440, '#ffdc9c', 0.45); ctx.restore();
    isikli(ctx, g => { golge(g, 330, 1690, 150, 0.36); golge(g, 548, 1690, 90, 0.32); arkaKisi(g, AM, { x: 330, zemin: 1686, R: 90, har: 0, egim: 0.7 * e, basEgim: 8 + e, elA: [-1.1, 2.7], elB: [1.35, 2.66] }, t); const c = arkaKisi(g, CO, { x: 556, zemin: 1690, R: 96, har: 0, egim: 0.8 * e, basEgim: -8 + e, elA: [-1.5, 1.55], elB: [1.4, 1.1] }, t); this.el = c.elB; }, { sol: false, a: 0.26, b: 0.18, isik: '#ffdca0', golge: '#4a3a6a' }); balonCiz(ctx, this.el[0] + 24 + 8 * Math.sin(t * 1.3), this.el[1] - 250, 78, t, 0.06, this.el, { hale: 0.3 });
  }, { gec: { tip: 'isik', s: 1.3, p: [540, 800], o: 0.45 }, on: (ctx, t) => { huzme(ctx, t, 0.35, 860, '#ffdca0'); havadaToz(ctx, t, 26, 0.7, '#ffe6b8'); } }),
];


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

const BASLIK = { satir: [['Kedilerin', 128], ['Zikri', 176, 1]], y: 150, son: 2.7 };
const KAP = { t0: 90.15, y: 290, satir: [['Merhamet taşıyan', 104], ['kalpler burada', 118, 1]], ren: ['#ff8a92', '#ee4a72'], el: 'elifK' };

// Anlatıcı görünmez. Peygamber Efendimiz (s.a.v.) hiçbir şekilde tasvir edilmez: yalnız yumuşak bir nur görünür.
// Sahabeler yalnız arkadan ya da yüzsüz görünür. Bütün anlatım dışarıdandır; kimsenin ağzı konuşur gibi oynamaz.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const isikHale = (ctx, x, y, r, a, renk = '#fff0c4') => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, renk, a); ctx.restore(); };
const GUN = { sol: true, a: 0.2, b: 0.12, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.2, b: 0.28, isik: '#ffe0b0', golge: '#262454' }, GCM = { sol: true, a: 0.16, b: 0.14, isik: '#ffe6ac', golge: '#3a2a40' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.42, 820, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 22, 0.55, '#ffe6b4'), TOZ = (ctx, t) => havadaToz(ctx, t, 32, 0.7, '#ffe6ac');
const EF = KARAKTER.elifK, CN = KARAKTER.canK, MN = KARAKTER.minikK, BLM = KARAKTER.bilimK, KB = KARAKTER.kedicik, SA = KARAKTER.sahabeA, SB = KARAKTER.sahabeB, CT = KARAKTER.cocukT;
const boyaK = (K, renk, isik, bas) => Object.assign({}, K, { ust: Object.assign({}, K.ust, { renk, isik }), alt: renk, sac: Object.assign({}, K.sac, bas ? { renk: bas[0], golge: bas[1], koyu: bas[1] } : {}) });
const SC = boyaK(SA, '#a4694a', '#bb8160', ['#f7f0df', '#d0c096']), SD = boyaK(SB, '#8a7a5a', '#a59674', ['#e6d8bc', '#bda985']);
const arkaDur = (g, K, x, z, R, t, f = 0, o = {}) => { golge(g, x, z + 4, R * 1.8 * (K.cocuk || 1), 0.34); return arkaKisi(g, K, Object.assign({ x, zemin: z, R, faz: 0, har: 0, egim: 0.4 * Math.sin(t * 0.8 + f), basEgim: 1.4 * Math.sin(t * 0.6 + f) }, o), t); };
// yükselen ışık taneleri (zikir)
const zikirIsik = (ctx, t, x, y, n, h, w, a, renk = '#ffe6a4') => { for (let i = 0; i < n; i++) { const v = (t * 0.17 + i / n) % 1, X = x + w * Math.sin(i * 2.4) * (0.35 + 0.65 * v) + 18 * Math.sin(t * 1.3 + i), Y = y - h * v; parilti(ctx, X, Y, 9 + (i % 4) * 5, a * Math.sin(Math.PI * v), renk); } };
const kalpUcus = (ctx, t, x, y, n, a, w = 70, h = 230) => { for (let i = 0; i < n; i++) { const v = (t * 0.42 + i / n) % 1; ctx.save(); ctx.globalAlpha = a * Math.sin(Math.PI * v); kalpCiz(ctx, x + w * Math.sin(i * 2.2 + t * 0.8) * v, y - h * v, 11 + 4 * (i % 3), ['#f27a92', '#ffb0a0', '#ffd08a'][i % 3]); ctx.restore(); } };
const nurYer = (ctx, x, y, w, a) => { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, w, '#fff0bc', a); ctx.restore(); };
// kanepede kucağında kediyle oturan kişi
const kucak = (g, K, x, R, t, f, ayar, kedi) => { golge(g, x, 1404, R * 1.5, 0.28); const p = otur(x, 1402, R, t, f, K.cocuk || 1); ayar(p); nefes(p, t); const h = [p.elA, p.elB]; p.elA = p.elB = null; insanCiz(g, K, p, t); kedi(g, p); p.elA = h[0]; p.elB = h[1]; kollar(g, K, p, t); return p; };

const CEKIMLER = [
  // 1. "Kedilerin zikrinin ne olduğunu biliyor musun?"
  plan(0, 2.13, (u, t) => kamYol(t, [[-0.6, 560, 960, 1.0], [2.9, 600, 1010, 1.1]]), (ctx, t) => {
    salonM(ctx, t); const k = gc(t, 0.9, 1.4); isikli(ctx, g => { salonKanepe(g); golge(g, 640, 1404, 140, 0.28); const p = otur(640, 1402, 92, t, 0.7); yuz(p, 'acik', [0.8, 0.25], 0.7 + 0.3 * k, 0, 0.55); p.don = 0.3; p.basEgim = 5 + 4 * k; el(p, [-0.5, 2.4], [kar(0.5, 0.26, k), kar(2.4, 1.12, k)], 44, kar(-44, -8, k)); nefes(p, t); insanCiz(g, EF, p, t); kediOtur(g, 950, 1216, 0.92, t, { renk: 'sari', yon: 1, bak: [-0.55, -0.12], egim: -5 * k, mir: 1 }); }, GUN);
  }, { on: HAVA_G }),
  // 2. "Hem de insan lisanına çok yakın bir dille."  (kedi konuşur gibi mırlar; ses dalgası kalbe döner)
  plan(2.13, 5.17, (u, t) => kamYol(t, [[1.7, 540, 1000, 1.0], [5.6, 540, 990, 1.09]]), (ctx, t) => {
    salonBulanik(ctx, t, 11, 1.25); const a = gc(t, 2.5, 3.1), m = 0.16 + 0.16 * Math.sin(t * 5.2) + 0.1 * Math.sin(t * 8.3); isikli(ctx, g => { kut(g, -200, 1500, 1500, 700, 40, '#6fa39c', 6, KONTUR); kut(g, -200, 1476, 1500, 74, 36, '#8dbab1', 6, KONTUR); kediOtur(g, 470, 1500, 2.05, t, { renk: 'sari', bak: [0.25, -0.1], egim: 3 * Math.sin(t * 1.4), agiz: Math.max(0, m), mir: 1 });
      dusBalon(g, 790, 640, 236, 158, 640, 980, a, c => { c.lineCap = c.lineJoin = 'round'; const k = gc(t, 3.3, 4.4); c.strokeStyle = '#e0607c'; c.lineWidth = 13; c.beginPath(); for (let i = 0; i <= 90; i++) { const x = -160 + i * 2.6, z = kar(34 * Math.sin(i * 0.9 + t * 9), 30 * Math.sin(i * 0.19 + t * 4), k) * Math.sin(Math.PI * i / 90); i ? c.lineTo(x, z) : c.moveTo(x, z); } c.stroke(); kalpCiz(c, 134, 0, 34 * (0.7 + 0.3 * k) * (1 + 0.06 * Math.sin(t * 5)), '#f27a92'); }); }, GUN);
  }, { gec: { tip: 'iceri', s: 0.8, p: [880, 1080], g: 0.7 }, on: HAVA_G }),
  // 3. "Kediler, eğer iman kulağıyla şöyle bir kulak kabartırsan,"
  plan(5.17, 8.45, (u, t) => kamYol(t, [[4.7, 540, 1010, 1.0], [8.9, 570, 1000, 1.12]]), (ctx, t) => {
    salonBulanik(ctx, t, 12, 1.15); const k = gc(t, 6.7, 7.5), i = gc(t, 5.6, 6.4); isikli(ctx, g => { const p = bust(370, 850, 150, t, 0.6); yuz(p, k > 0.7 ? 'kapali' : 'acik', [0.7, 0.35], 0.7, 0, 0.5 + 0.3 * k); p.don = 0.2; p.basEgim = 4 + 15 * k; p.basX = 0.1 * k; p.basY = 0.05 * k; el(p, [-0.5, 1.9], [kar(0.5, 1.18, k), kar(1.9, 0.22, k)], 40, kar(-40, -4, k)); nefes(p, t); insanCiz(g, EF, p, t); kut(g, -200, 1560, 1500, 700, 40, '#6fa39c', 6, KONTUR); kut(g, -200, 1530, 1500, 74, 36, '#8dbab1', 6, KONTUR); kediOtur(g, 806, 1552, 1.62, t, { renk: 'sari', yon: 1, bak: [-0.6, -0.1], goz: k > 0.6 ? 'mutlu' : 'acik', egim: -7 * k, mir: 1 }); }, GUN);
    isikHale(ctx, 370, 1110, 210, 0.75 * i * (0.85 + 0.15 * Math.sin(t * 3)), '#ffe6a0'); isikHale(ctx, 545, 885, 170, 0.6 * k, '#ffe6a0'); mirilti(ctx, 806, 1220, t, k, 1.15);
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // 4. "kedilerin zikrini sen de işitebilirsin."  (kucağında mırlayan kedi)
  plan(8.45, 10.75, (u, t) => kamYol(t, [[8.0, 700, 1100, 1.3], [11.2, 710, 1090, 1.42]]), (ctx, t) => {
    salonM(ctx, t); isikli(ctx, g => { salonKanepe(g); kucak(g, EF, 760, 96, t, 0.7, p => { yuz(p, 'mutlu', [0, 0.4], 0.6, 0, 0.9); p.basEgim = -7 + 1.5 * Math.sin(t * 1.4); el(p, [-1.02, 2.8], [1.02, 2.34 + 0.05 * Math.sin(t * 3)], 6, -14); }, (c, p) => kediYat(c, 778, 1206, 0.82, t, { renk: 'sari', mir: 1, goz: 'mutlu' })); }, GUN); mirilti(ctx, 764, 1130, t, 0.9, 0.82); zikirIsik(ctx, t, 720, 1080, 12, 460, 190, 0.9);
  }, { gec: { tip: 'iceri', s: 0.8, p: [780, 1200], g: 0.7 }, on: HAVA_G }),
  // 5. "Kediler insan diline, lisanına çok yakın bir şekilde"  (mahallenin kedileri duvarda)
  plan(10.75, 13.8, (u, t) => kamYol(t, [[10.3, 470, 1040, 1.06], [14.3, 610, 1040, 1.12]]), (ctx, t) => {
    mahalleM(ctx, t); isikli(ctx, g => { tasDuvar(g, 1370); const L = [['gri', 150, 0.98, 1], ['uclu', 412, 1.12, -1], ['siyah', 692, 1.02, 1], ['sari', 950, 1.08, -1]]; L.forEach(([r, x, s, y], i) => { const v = Math.sin(t * 2.6 + i * 0.6); kediOtur(g, x, 1380, s, t, { renk: r, yon: y, faz: i * 1.4, egim: 5 * v, goz: i % 2 ? 'mutlu' : 'acik', bak: [0.3 * v, -0.2], agiz: Math.max(0, 0.42 * Math.sin(t * 5 + i * 1.6)), mir: 1 }); }); }, GUN);
    for (let i = 0; i < 4; i++) mirilti(ctx, [150, 412, 692, 950][i], 1170, t + i * 0.4, 0.65, 0.62); for (let i = 0; i < 10; i++) { const v = (t * 0.3 + i / 10) % 1; ctx.save(); ctx.globalAlpha = 0.85 * Math.sin(Math.PI * v); kalpCiz(ctx, 90 + i * 105 + 24 * Math.sin(t + i), 1080 - 330 * v, 12 + (i % 3) * 4, i % 2 ? '#ffd08a' : '#f58ea2'); ctx.restore(); }
  }, { gec: { tip: 'yaprak', s: 1.0 }, on: HAVA_G }),
  // 6. "Yâ Rahîm, Yâ Rahîm diye o mırmırları, hırhırları arasında bu zikri çekerler."  (gece, pervazda)
  plan(13.8, 19.05, (u, t) => kamYol(t, [[13.3, 540, 1000, 1.0], [16.4, 540, 1040, 1.12], [19.6, 540, 940, 1.06]]), (ctx, t) => {
    geceCam(ctx, t); isikHale(ctx, 540, 1080, 520, 0.4 + 0.12 * Math.sin(t * 2.4), '#ffd99a'); isikli(ctx, g => { minderU(g, 540, 1262, 330); kediYat(g, 470, 1212, 1.75, t, { renk: 'sari', goz: 'uyku', mir: 1, golgesiz: true }); }, GEC); mirilti(ctx, 440, 1062, t, 1, 1.5); zikirIsik(ctx, t, 520, 960, 24, 760, 330, 1); isikHale(ctx, 770, 440, 300, 0.2 + 0.25 * gc(t, 16.6, 18.4), '#fff4d0');
  }, { gece: 1, ton: ['#8a7ad8', 0.06], gec: { tip: 'sis', s: 1.1 }, on: HAVA_N }),
  // 7. "O yüzden kedinin bulunduğu yere Allah'ın merhameti, Allah'ın bereketi tecelli eder."
  plan(19.05, 23.92, (u, t) => kamYol(t, [[18.5, 540, 1100, 1.14], [24.4, 540, 960, 1.0]]), (ctx, t) => {
    salonM(ctx, t); const k = gc(t, 20.7, 22.2); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(18px)'; for (let i = 0; i < 6; i++) { const X = 540 + (i - 2.5) * 74, B = 540 + (i - 2.5) * 178, a = (0.16 + 0.05 * Math.sin(t * 0.9 + i * 1.7)) * k, q = ctx.createLinearGradient(0, -200, 0, 1580); q.addColorStop(0, `rgba(255,240,196,${1.7 * a})`); q.addColorStop(1, `rgba(255,236,180,${0.4 * a})`); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(X - 26, -250); ctx.lineTo(X + 26, -250); ctx.lineTo(B + 76, 1580); ctx.lineTo(B - 76, 1580); ctx.closePath(); ctx.fill(); } ctx.restore();
    isikli(ctx, g => { salonKanepe(g); golge(g, 236, 1462, 190, 0.3); const p = bagdas(236, 1466, 94, t, 0.7); yuz(p, 'mutlu', [0.6, 0.4], 0.6, 0, 0.9); p.don = 0.24; p.basEgim = 6 + Math.sin(t); el(p, [-0.6, 2.5], [0.7, 2.4], 30, -30); nefes(p, t); insanCiz(g, EF, p, t); golge(g, 856, 1462, 150, 0.3); const m = bagdas(856, 1466, 128, t, 1.9, MN.cocuk); yuz(m, 'acik', [-0.7, 0.2 - 0.6 * k], 0.8, 0, 1); m.don = -0.22; m.basEgim = -6 + 2 * Math.sin(t * 1.6); el(m, [kar(-0.5, -0.4, k), kar(2.3, 1.5, k)], [kar(0.5, 0.4, k), kar(2.3, 1.5, k)], 20, -20); nefes(m, t); insanCiz(g, MN, m, t); kediYat(g, 520, 1474, 0.98, t, { renk: 'sari', goz: 'mutlu', mir: 1 }); }, GUN);
    nurYer(ctx, 560, 1500, 420, 0.4 * k); isikHale(ctx, 560, 1330, 340, 0.3 * k, '#ffe9ae'); rahmet(ctx, t, 22, 400, 700, 120, 1330, 0.75 * k, 0.8);
  }, { gec: { tip: 'isik', s: 1.2, p: [540, 1000], o: 0.5 }, on: HAVA_G }),
  // 8. "Evinizde kedinin bulunması hem manevi hastalıklara"  (kederli gencin üstündeki bulut dağılır)
  plan(23.92, 27.03, (u, t) => kamYol(t, [[23.4, 640, 1020, 1.08], [27.5, 660, 1040, 1.18]]), (ctx, t) => {
    salonM(ctx, t, 1); isikHale(ctx, 1120, 760, 620, 0.5, '#ffc27a'); const g0 = gc(t, 24.2, 25.4), k = gc(t, 25.3, 26.3), kx = kar(210, 470, g0); isikli(ctx, g => { lambader(g, 1150, 1330, 560, 1); salonKanepe(g, 1); golge(g, 760, 1404, 150, 0.32); const p = otur(760, 1402, 100, t, 0.4); yuz(p, k > 0.45 ? 'acik' : 'yari', [-0.7 * g0, 0.6 - 0.2 * k], kar(0.2, 0.7, k), 0, kar(-0.55, 0.6, k)); p.kas = { yuk: 0.8, kiz: kar(-0.5, 0, k) }; p.don = -0.22 * g0; p.basEgim = kar(8, -5, k); p.basY = 0.1 * (1 - k); el(p, [kar(-0.4, -1.32, k), kar(2.35, 2.36, k)], [0.45, 2.35], kar(46, 14, k), -46); nefes(p, t, 1.4); insanCiz(g, CN, p, t); if (g0 < 0.98) kediYuru(g, kx - 40, 1470, 0.95, t, { renk: 'gri', yon: 1, har: 1 - gc(t, 25.0, 25.4), bak: [0.5, -0.4] }); else kediYuru(g, kx - 40, 1470, 0.95, t, { renk: 'gri', yon: 1, har: 0, bak: [0.5, -0.4], goz: k > 0.5 ? 'mutlu' : 'acik', egim: 6 * k }); elCiz(g, CN, 100, elYeri(p, p.elA), -1, 'acik', t, derece(20)); }, GEC);
    gorun(ctx, 1 - k, c => { bulut(c, 760 + 8 * Math.sin(t), 616 - 50 * k, 0.86, 0.95, 4, '#8b84ae', '#5c5682'); }); for (let i = 0; i < 7; i++) { const v = (t * 0.9 + i / 7) % 1; ctx.save(); ctx.globalAlpha = 0.7 * (1 - k) * Math.sin(Math.PI * v); ctx.strokeStyle = '#a9b6e6'; ctx.lineWidth = 6; ctx.lineCap = 'round'; const X = 566 + i * 64, Y = 690 + 110 * v; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - 4, Y + 22); ctx.stroke(); ctx.restore(); } kalpUcus(ctx, t, 600, 1080, 6, k, 90, 330);
  }, { gece: 1, ton: ['#8a7ad8', 0.08], gec: { tip: 'sis', s: 1.0 }, on: HAVA_N }),
  // 9. "hem de maddi hastalıklara şifa mahiyetindedir, biliyor muydunuz?"
  plan(27.03, 30.48, (u, t) => kamYol(t, [[26.5, 700, 1060, 1.12], [31.0, 680, 1060, 1.24]]), (ctx, t) => {
    salonM(ctx, t); const k = gc(t, 28.2, 29.5); isikli(ctx, g => { salonKanepe(g); golge(g, 720, 1404, 170, 0.3); const p = otur(720, 1402, 100, t, 0.7); const E2 = Object.assign({}, EF, { yanak: hexKar('#e8604e', EF.yanak, k) }); yuz(p, k > 0.5 ? 'mutlu' : 'yari', [0, 0.5], 0.4, 0, kar(-0.2, 0.9, k)); p.basEgim = kar(9, -4, k); el(p, [-0.5, 2.0], [0.5, 2.0], 50, -50); nefes(p, t, 1.3); const h = [p.elA, p.elB]; p.elA = p.elB = null; insanCiz(g, E2, p, t); const [bx, by] = kafaMerkezi(p); if (k < 0.99) { g.save(); g.globalAlpha *= 1 - k; g.translate(bx + 2, by - 56); g.rotate(derece(p.basEgim)); kut(g, -66, -17, 132, 34, 13, '#eaf4fa', 4, KONTUR); g.restore(); } battaniye(g, 560, 880, 1112, 1398, 6, '#e79a84', '#f7d9b8'); kediYat(g, 676, 1168, 0.9, t, { renk: 'sari', mir: 1, goz: 'uyku', golgesiz: true }); p.elA = h[0]; p.elB = [0.86, 2.16 + 0.04 * Math.sin(t * 3)]; g.save(); g.translate(p.x, p.y); kolCiz(g, E2, 100, 1, p.elB, 'acik', t, derece(-6)); g.restore(); sehpa(g, 250, 1440, 1.0); cayBardagi(g, 236, 1290, 0.9, 0, t); }, GUN);
    isikHale(ctx, 700, 1120, 340, 0.55 * k, '#ffe2a0'); mirilti(ctx, 660, 1096, t, 0.9, 0.86); zikirIsik(ctx, t, 700, 1080, 12, 420, 220, k);
  }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // 10. "Kediler bulundukları yerlere pozitif enerji yayarlar."  (renk, kedinin adımlarından yayılır)
  plan(30.48, 33.28, (u, t) => kamYol(t, [[30.0, 540, 1050, 1.1], [33.8, 540, 1000, 1.0]]), (ctx, t) => {
    salonM(ctx, t); const x = kar(120, 560, yumusak(aralik(t, 29.9, 32.2))), k = gc(t, 31.2, 32.9), dur_ = gc(t, 31.9, 32.3); ctx.save(); salonKanepe(ctx); const r = 1700 * k + 130; for (const [op, c, a] of [['saturation', '#808080', 0.92], ['multiply', '#8f8fae', 0.5]]) { ctx.globalCompositeOperation = op; const q = ctx.createRadialGradient(x, 1420, Math.max(1, r * 0.72), x, 1420, r + 140); q.addColorStop(0, rgba(c, 0)); q.addColorStop(1, rgba(c, a)); ctx.fillStyle = q; ctx.fillRect(-500, -400, 2100, 2700); } ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = `rgba(255,232,170,${0.55 * Math.sin(Math.PI * Math.min(1, k))})`; ctx.lineWidth = 40; ctx.filter = 'blur(12px)'; ctx.beginPath(); ctx.arc(x, 1420, r * 0.9, 0, 7); ctx.stroke(); ctx.restore();
    isikli(ctx, g => { kediYuru(g, x, 1486, 1.3, t, { renk: 'uclu', yon: 1, har: 1 - dur_, goz: dur_ > 0.6 ? 'mutlu' : 'acik' }); }, GUN); for (let i = 0; i < 6; i++) { const X = x - 130 - i * 92, a = aralik(X, -80, 60) * (1 - i / 7); if (X > -90) { ctx.save(); ctx.globalAlpha = 0.75 * a; ctx.fillStyle = ['#f6a8b6', '#ffd08a', '#a9dcc0'][i % 3]; patiIz(ctx, X, 1484 + (i % 2) * 22, 1.0); ctx.restore(); } } kalpUcus(ctx, t, x + 60, 1200, 7, k, 260, 520); for (let i = 0; i < 12; i++) { const v = (t * 0.24 + i / 12) % 1; ctx.save(); ctx.globalAlpha = k * Math.sin(Math.PI * v); tacYaprak(ctx, 80 + i * 86, 1360 - 640 * v, 16, i + t, Math.sin(t * 2 + i), i % 2 ? '#f7a6b8' : '#ffd9a0'); ctx.restore(); }
  }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // 11. "Kedi gerçekten insanın hem stresini alıyor,"
  plan(33.28, 35.38, (u, t) => kamYol(t, [[32.8, 540, 1010, 1.03], [35.9, 540, 1000, 1.12]]), (ctx, t) => {
    salonBulanik(ctx, t, 12, 1.12, 1); isikHale(ctx, 960, 560, 460, 0.4, '#ffc27a'); const k = gc(t, 34.0, 35.0); isikli(ctx, g => { const p = bust(450, 850, 136, t, 0.4); yuz(p, k > 0.6 ? 'mutlu' : 'acik', [0.5 * k, 0.6 - 0.4 * k], kar(0.3, 0.7, k), 0, kar(-0.6, 0.95, k)); p.kas = { yuk: 0.6, kiz: kar(-0.6, 0, k) }; p.don = 0.2 * k; p.basEgim = kar(-6, 7, k); el(p, [kar(-0.95, -0.6, k), kar(-0.1, 2.3, k)], [kar(0.95, 1.5, k), kar(-0.1, 2.0, k)], kar(24, 40, k), kar(-24, 6, k)); nefes(p, t, 1.4); insanCiz(g, CN, p, t); masaD(g, 1330); for (const [q, w] of [[0, 300], [1, 270], [2, 290]]) kut(g, 96 + q * 8, 1296 - q * 26, w, 28, 4, ['#fffaf0', '#dfe9f2', '#fff3dc'][q], 4, KONTUR); kut(g, 360, 1300, 260, 34, 6, '#7d87a6', 5, KONTUR); kediOtur(g, 800, 1352, 1.24, t, { renk: 'gri', yon: 1, bak: [-0.6, -0.15], goz: k > 0.6 ? 'mutlu' : 'acik', egim: -8 * k, mir: 1 }); if (k > 0.05) { const E = elYeri(p, p.elB); elCiz(g, CN, 136, E, 1, 'acik', t, derece(-8)); } }, GEC);
    stresKarala(ctx, 450, 560, 150, k, t); kalpUcus(ctx, t, 560, 720, 7, k, 160, 330); mirilti(ctx, 800, 1090, t, 0.8 * k, 0.95);
  }, { gece: 1, ton: ['#8a7ad8', 0.05], gec: { tip: 'sis', s: 0.8 }, on: HAVA_N }),
  // 12. "hem de berekete vesile."  (bereketli sofra)
  plan(35.38, 36.73, KM(540, 1060, 1.1, 960, { zoom: -0.05 }), (ctx, t) => {
    mutfakM(ctx, t); isikli(ctx, g => { const p = dur(300, 1590, 104, t, 0.4); yuz(p, 'mutlu', [0.5, 0.2], 0.6, 0, 0.95); p.basEgim = 5; el(p, [-0.6, 1.9], [0.9, 1.9], 30, 0); nefes(p, t); insanCiz(g, CN, p, t); const e = dur(800, 1590, 98, t, 1.7); yuz(e, 'mutlu', [-0.5, 0.2], 0.6, 0, 0.95); e.basEgim = -5; el(e, [-0.9, 1.9], [0.6, 1.9], 0, -30); nefes(e, t); insanCiz(g, EF, e, t); kediOtur(g, 548, 1262, 0.82, t, { renk: 'sari', goz: 'mutlu', bak: [0, 0.2] }); sofraM(g, 1300, t); }, GUN); isikHale(ctx, 540, 1240, 460, 0.45 * gc(t, 35.4, 36.2), '#ffe6a8'); rahmet(ctx, t, 20, 120, 960, 300, 1260, 0.9, 0.9);
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_G }),
  // 13. "Çünkü Cenab-ı Hak, kedinin rızkını senin rızkının içine koyarak gönderiyor."
  plan(36.73, 40.54, (u, t) => kamYol(t, [[36.2, 540, 820, 1.0], [38.6, 540, 1020, 1.05], [41.0, 540, 1080, 1.2]]), (ctx, t) => {
    tepeM(ctx, t); const u = yumusak(aralik(t, 36.3, 38.3)), y = kar(260, 1340, u) + 8 * Math.sin(t * 1.6), k = gc(t, 38.5, 39.3); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(16px)'; const q = ctx.createLinearGradient(0, -200, 0, 1500); q.addColorStop(0, 'rgba(255,244,206,0.85)'); q.addColorStop(1, 'rgba(255,240,190,0.1)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(430, -250); ctx.lineTo(650, -250); ctx.lineTo(900, 1500); ctx.lineTo(180, 1500); ctx.closePath(); ctx.fill(); ctx.restore(); isikHale(ctx, 540, y - 220, 520, 0.6, '#fff0bc');
    isikli(ctx, g => { golge(g, 580, 1352, 260 * u, 0.3 * u); rizikSepet(g, 580, y, 1.14, k, t); const a = gc(t, 38.0, 38.9); gorun(g, a, c => { kediYuru(c, kar(-40, 226, a), 1478, 1.0, t, { renk: 'sari', yon: 1, har: 1 - a, bak: [0.6, -0.5], goz: k > 0.8 ? 'mutlu' : 'acik' }); }); }, { sol: true, a: 0.16, b: 0.08, isik: '#fff4d8', golge: '#5a3a5c' }); isikHale(ctx, 580, y - 250, 190, 0.85 * k * (1 - 0.4 * gc(t, 39.4, 40.2)), '#fff2c0'); zikirIsik(ctx, t, 580, y - 200, 16, 520, 280, 0.85);
  }, { gec: { tip: 'isik', s: 1.1, p: [540, 700], o: 0.5 }, on: HAVA_G }),
  // 14. "Yani asla kedi besleyen birisi şöyle düşünmemeli:"
  plan(40.54, 43.43, (u, t) => kamYol(t, [[40.1, 540, 1010, 1.0], [43.9, 560, 1000, 1.08]]), (ctx, t) => {
    mutfakM(ctx, t); const k = gc(t, 42.2, 42.8), s = gc(t, 40.9, 41.7); isikli(ctx, g => { const p = dur(500, 1650, 118, t, 0.4); yuz(p, 'acik', [kar(0.6, 0.5, k), kar(0.6, -0.7, k)], 0.6, -0.1 * k, kar(0.6, -0.1, k)); p.don = 0.14; p.basEgim = kar(6, -4, k); el(p, [-0.75, 2.2], [kar(0.75, 0.2, k), kar(2.1, 1.2, k)], 40, kar(-20, -10, k)); nefes(p, t); insanCiz(g, CN, p, t); masaD(g, 1390); mamaTorba(g, 260, 1398, 1.05, 0); kediOtur(g, 800, 1402, 1.1, t, { renk: 'sari', bak: [-0.5, -0.4], egim: -4, yon: 1, goz: s > 0.5 ? 'acik' : 'mutlu' }); mamaKabi(g, 540, 1410, 1.0, 0.25); dusBalon(g, 850, 560, 170, 122, 640, 800, k, c => { c.fillStyle = '#7d6f8c'; for (const q of [-1, 0, 1]) { c.beginPath(); c.arc(q * 52, 6 * Math.sin(t * 5 + q), 15, 0, 7); c.fill(); } }); }, GUN);
  }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // 15. "Onun mamasına, onun malzemesine harcayacağım para beni zarara uğratır."
  plan(43.43, 47.18, (u, t) => kamYol(t, [[43.0, 540, 1000, 1.02], [47.6, 540, 1000, 1.1]]), (ctx, t) => {
    mutfakM(ctx, t); ortuRenk(ctx, '#8d92b8', 0.5); const d = 1 - gc(t, 44.6, 46.6); isikli(ctx, g => { const p = dur(330, 1650, 118, t, 0.4); yuz(p, 'genis', [0.6, 0.4], 0.9, -0.5, -0.5); p.kas = { yuk: 0.9, kiz: -0.5 }; p.don = 0.2; p.basEgim = 5 + 1.6 * Math.sin(t * 2.4); el(p, [-0.52, 1.0], [1.02, 2.2], 10, -6); nefes(p, t, 1.3); insanCiz(g, CN, p, t); masaD(g, 1390, '#a98a86'); keseK(g, 512, 1402, 1.15, d); gorun(g, gc(t, 43.6, 44.0), c => mamaTorba(c, 930, 1398, 1.1, 0.02 * Math.sin(t * 3))); gorun(g, gc(t, 44.2, 44.6), c => { olta(c, 780, 1330, 1.0, t); yunYumak(c, 748, 1408, 1.1, 0.4); }); for (let i = 0; i < 9; i++) { const v = (t - 44.3 - i * 0.27) / 0.95; if (v <= 0 || v >= 1) continue; const X = kar(512, i % 2 ? 930 : 780, v), Y = kar(1240, i % 2 ? 1200 : 1310, v) - 330 * Math.sin(Math.PI * v); sikke(g, X, Y, 30, t * 6 + i, Math.abs(Math.cos(t * 7 + i)) * 0.8 + 0.2, 0.2); } }, GEC);
    ctx.save(); ctx.globalAlpha = 0.9; for (let i = 0; i < 3; i++) { const v = (t * 0.8 + i / 3) % 1; ctx.fillStyle = `rgba(150,196,230,${0.9 * Math.sin(Math.PI * v)})`; ctx.save(); ctx.translate(462 + i * 14, 720 + 70 * v); damlaYol(ctx, 13); ctx.fill(); ctx.restore(); } ctx.restore();
  }, { ton: ['#7a80b8', 0.08], gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => havadaToz(ctx, t, 14, 0.4) }),
  // 16. "Hayır. Cenab-ı Hak onun rızkını senin rızkına koyduğu bereketle göndermiş oluyor."
  plan(47.18, 51.58, (u, t) => kamYol(t, [[46.7, 540, 1000, 1.1], [49.0, 540, 1010, 1.03], [52.0, 540, 1030, 1.12]]), (ctx, t) => {
    mutfakM(ctx, t); const r = gc(t, 47.2, 48.1), k = gc(t, 48.5, 50.4), m = gc(t, 49.6, 50.8); ortuRenk(ctx, '#8d92b8', 0.5 * (1 - r)); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(18px)'; const q = ctx.createLinearGradient(0, -200, 0, 1420); q.addColorStop(0, `rgba(255,242,200,${0.75 * r})`); q.addColorStop(1, `rgba(255,236,180,${0.12 * r})`); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(480, -250); ctx.lineTo(680, -250); ctx.lineTo(860, 1420); ctx.lineTo(320, 1420); ctx.closePath(); ctx.fill(); ctx.restore();
    isikli(ctx, g => { const p = dur(262, 1650, 118, t, 0.4); yuz(p, r > 0.7 ? (m > 0.5 ? 'mutlu' : 'acik') : 'genis', [0.7, kar(-0.6, 0.4, m)], 0.8, 0, kar(-0.2, 1, r)); p.don = 0.22; p.basEgim = kar(-3, 7, m); el(p, [-0.6, 2.0], [kar(0.4, 0.3, r), kar(1.6, 1.7, r)], 40, -40); nefes(p, t); insanCiz(g, CN, p, t); masaD(g, 1390); keseK(g, 520, 1402, 1.2, kar(0.02, 1, k)); kediYuru(g, 772, 1404, 1.02, t, { renk: 'sari', yon: 1, har: 0, egil: m, goz: m > 0.5 ? 'mutlu' : 'acik', bak: [0.3, -0.5 * (1 - m)] }); mamaKabi(g, 934, 1416, 1.0, gc(t, 48.8, 49.6)); }, GUN);
    isikHale(ctx, 520, 1280, 280, 0.6 * k, '#ffe49a'); for (let i = 0; i < 15; i++) { const v = (t - 48.2 - i * 0.16) / 1.15; if (v <= 0 || v >= 1) continue; const X = 520 + 180 * Math.sin(i * 2.3) * (1 - v), Y = kar(160, 1200, v * v * 0.6 + v * 0.4); ctx.save(); ctx.globalAlpha = Math.min(1, v * 5, (1 - v) * 8); sikke(ctx, X, Y, 27, t * 3 + i, Math.abs(Math.cos(t * 4 + i)) * 0.8 + 0.2, 0.6); ctx.restore(); }
    zikirIsik(ctx, t, 600, 1300, 16, 700, 300, r);
  }, { gec: { tip: 'isik', s: 0.9, p: [540, 600], o: 0.55 }, on: HAVA_G }),
  // 17. "Peygamber Efendimiz (a.s.m.) da kedileri çok severdi."  (Medine hurmalığı; kediler nura doğru)
  plan(51.58, 54.62, (u, t) => kamYol(t, [[51.0, 540, 900, 1.0], [55.2, 540, 1040, 1.13]]), (ctx, t) => {
    yol(ctx, t); yolHurma(ctx, 0, t); nurYer(ctx, 540, 1440, 560, 0.9); nur(ctx, 540, 1130, 330, 0.95, t); isikli(ctx, g => { [['gri', 0, 214, 1356, 0.66, 1], ['siyah', 1080, 866, 1356, 0.66, -1], ['sari', -40, 322, 1424, 0.86, 1], ['uclu', 1120, 768, 1424, 0.86, -1]].forEach(([r, x0, x1, z, s, y], i) => { const v = yumusak(aralik(t, 50.8, 53.2 + i * 0.25)); kediYuru(g, kar(x0, x1, v), z, s, t, { renk: r, yon: y, har: 1 - gc(t, 52.8 + i * 0.25, 53.3 + i * 0.25), faz: i, bak: [0.4 * y, -0.4], goz: t > 53.5 ? 'mutlu' : 'acik' }); }); kediOtur(g, 540, 1402, 0.84, t, { renk: 'muez', bak: [0, -0.6], goz: 'mutlu' }); }, GCM); zikirIsik(ctx, t, 540, 1300, 16, 760, 320, 0.8);
  }, { ton: 0.12, gec: { tip: 'altin', s: 1.4, p: [560, 1000] }, on: TOZ }),
  // 18. "Hatta onun en yakın sahabelerinden birisine 'kedicik babası' lakabını takan da O'ydu."
  plan(54.62, 59.28, (u, t) => kamYol(t, [[54.1, 540, 1020, 1.0], [56.8, 560, 1010, 1.06], [59.8, 600, 990, 1.24]]), (ctx, t) => {
    medine(ctx, t, 1); isikHale(ctx, 625, 1320, 420, 0.75, '#ffe9b4'); isikHale(ctx, 625, 1330, 170, 0.8, '#fff6dc'); isikli(ctx, g => { const x = 500 + 6 * Math.sin(t * 2.2), z = 1740; arkaDur(g, KB, x, z, 128, t, 0, { faz: t * 3, har: 0.22 * (1 - gc(t, 56.2, 57)) }); const e = Math.sin(t * 2); g.save(); g.translate(x + 134, z - 5.72 * 128); g.rotate(0.06 * e); kediOtur(g, 0, 4, 0.62, t, { renk: 'sari', yon: 1, bas: 1.24, bak: [0.1, 0], goz: Math.sin(t * 1.1) > 0.4 ? 'mutlu' : 'acik', egim: 6 * e }); g.restore(); kediYuru(g, 250, 1770, 0.7, t, { renk: 'gri', yon: 1, bas: 1.1, har: 1 - gc(t, 56.2, 57), bak: [0.6, -0.7] }); kediYuru(g, 810, 1790, 0.66, t, { renk: 'uclu', yon: -1, bas: 1.15, har: 0.0, bak: [-0.6, -0.7], goz: 'mutlu' }); }, GCM); kalpUcus(ctx, t, 640, 900, 6, gc(t, 57.0, 57.8), 90, 260);
  }, { ton: 0.1, gec: { tip: 'sis', s: 1.0 }, on: TOZ }),
  // 19. "Çünkü o sürekli cübbesinin içinde yavru kediler beslerdi."  (yüzsüz yakın plan)
  plan(59.28, 62.42, (u, t) => kamYol(t, [[58.8, 540, 920, 1.0], [62.9, 540, 960, 1.1]]), (ctx, t) => {
    yol(ctx, 0); ctx.fillStyle = 'rgba(250,226,180,0.35)'; ctx.fillRect(-500, -500, 2200, 3000); isikli(ctx, g => { cubbeGogus(g, KB, t); const h = 26 * gc(t, 59.4, 60.6), e = Math.sin(t * 2.2); kediOtur(g, 400, 1240 - h, 1.16, t, { renk: 'gri', bas: 1.2, faz: 1, bak: [0.3, -0.2], egim: -7 + 3 * e }); kediOtur(g, 694, 1230 - h * gc(t, 60.0, 61.0) * 1.4, 1.12, t, { renk: 'uclu', bas: 1.2, faz: 2, bak: [-0.3, -0.1], egim: 6 - 3 * e, goz: t > 61.2 ? 'mutlu' : 'acik' }); kediOtur(g, 545, 1330 - 40 * gc(t, 60.5, 61.4), 1.16, t, { renk: 'sari', bas: 1.24, faz: 0, bak: [0, -0.3], egim: 3 * e, agiz: 0.75 * Math.max(0, Math.sin((t - 60.9) * 3.4)) * gc(t, 60.8, 61.2) }); cubbeOn(g, KB, t); for (const q of [-1, 1]) { g.save(); g.translate(540, 0); g.scale(q, 1); g.beginPath(); g.moveTo(640, 980); g.bezierCurveTo(480, 1130, 320, 1200, 196, 1216); g.lineTo(206, 1350); g.bezierCurveTo(380, 1350, 560, 1310, 760, 1230); g.closePath(); boya(g, KB.ust.renk, KONTUR, 7); g.strokeStyle = KB.ust.cizgi; g.lineWidth = 12; g.beginPath(); g.moveTo(210, 1226); g.lineTo(220, 1340); g.stroke(); g.restore(); elCiz(g, KB, 330, [540 + q * 128, 1276], q, 'acik', t, derece(q * -62)); } }, GCM); kalpUcus(ctx, t, 540, 760, 8, gc(t, 60.8, 61.6), 260, 420);
  }, { ton: 0.1, gec: { tip: 'iceri', s: 0.9, p: [600, 1040], g: 0.7 }, on: TOZ }),
  // 20. "Peygamberimiz'in evine girip çıkan Müezzâ isminde bir kedi vardı."
  plan(62.42, 67.43, (u, t) => kamYol(t, [[61.9, 540, 1010, 1.0], [64.9, 540, 1080, 1.12], [67.9, 540, 1190, 1.36]]), (ctx, t) => {
    evDis(ctx, t, { ac: 0.95, pen: 0.9, alt: 0.5 }); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,214,150,0.22)'; ctx.fillRect(-500, -600, 2200, 3000); ctx.restore(); isikHale(ctx, 540, 1130, 420, 0.75, '#ffe2a0'); isikHale(ctx, 540, 1180, 210, 0.75, '#fff6dc'); nurYer(ctx, 540, 1440, 460, 0.7); const a = yumusak(aralik(t, 62.0, 64.4)), b = gc(t, 65.0, 65.6); isikli(ctx, g => { if (t < 64.9) kediYuru(g, kar(560, 420, a), kar(1390, 1478, a), kar(0.62, 1.02, a), t, { renk: 'muez', yon: -1, har: 1 - gc(t, 64.1, 64.6), bak: [-0.4, 0] }); if (t > 64.4) gorun(g, gc(t, 64.4, 64.9), c => kediOtur(c, 440, 1484, 1.06, t, { renk: 'muez', yon: 1, bak: [0.1, -0.1], goz: b > 0.5 && t < 66.6 ? 'mutlu' : 'acik', egim: 7 * b, mir: 1 })); }, GCM); kalpUcus(ctx, t, 440, 1130, 6, b, 100, 260);
  }, { ton: 0.12, gec: { tip: 'sis', s: 1.0 }, on: TOZ }),
  // 21. "Peygamberimiz onun su içtiği yerden abdest aldığı zaman,"
  plan(67.43, 70.13, (u, t) => kamYol(t, [[66.9, 540, 1010, 1.04], [70.6, 560, 1080, 1.2]]), (ctx, t) => {
    medineOda(ctx, t); isikHale(ctx, 880, 1000, 640, 0.6, '#ffedbc'); const e = 0.94 + 0.06 * Math.sin(t * 6); isikli(ctx, g => { suKabi(g, 700, 1450, 1.24, t); kediYuru(g, 350, 1470, 1.32, t, { renk: 'muez', yon: 1, har: 0, egil: e * 0.62, goz: 'uyku' }); g.fillStyle = '#ee8f92'; g.strokeStyle = KONTUR; g.lineWidth = 3; const d = Math.max(0, Math.sin(t * 9)); g.beginPath(); g.ellipse(529 + 8 * d, 1344 + 6 * d, 9, 10 + 8 * d, -0.5, 0, 7); g.fill(); g.stroke(); }, GCM); nur(ctx, 930, 1040, 230, 0.75, t); for (let i = 0; i < 8; i++) { const v = (t * 0.5 + i / 8) % 1; parilti(ctx, 700 + 150 * Math.sin(i * 2.3), 1310 - 150 * v, 9 + (i % 3) * 5, Math.sin(Math.PI * v), '#e8fbff'); }
  }, { ton: 0.1, gec: { tip: 'damla', s: 1.0, p: [540, 1100] }, on: TOZ }),
  // 22. "sahabeler temiz olup olmadığını sorduğunda"  (arkadan; nura dönük)
  plan(70.13, 72.29, (u, t) => kamYol(t, [[69.7, 540, 980, 1.0], [72.8, 540, 1000, 1.09]]), (ctx, t) => {
    medineOda(ctx, t); nur(ctx, 540, 1000, 360, 1, t); nurYer(ctx, 540, 1420, 520, 0.8); isikli(ctx, g => { suKabi(g, 540, 1440, 0.72, t, 0.4); [[SA, 96, 1660, 108, 0], [SC, 984, 1660, 108, 2], [SB, 306, 1720, 114, 1], [SD, 774, 1720, 114, 3]].forEach(([K, x, z, R, f], i) => arkaDur(g, K, x, z, R, t, f, { basEgim: (x < 540 ? 6 : -6) + 3 * Math.sin(t * 1.6 + f) })); }, GCM);
  }, { ton: 0.1, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // 23. "Peygamberimiz, kedinin temiz olduğunu bize haber verdi."  (pırıl pırıl Müezzâ)
  plan(72.29, 75.64, (u, t) => kamYol(t, [[71.8, 540, 1020, 1.02], [76.1, 540, 1040, 1.12]]), (ctx, t) => {
    medineOda(ctx, t); const k = gc(t, 73.1, 74.0); nur(ctx, 540, 960, 460, 0.95, t); nurYer(ctx, 540, 1470, 460, 0.8); isikli(ctx, g => { suKabi(g, 890, 1440, 0.8, t, 0.3); kediOtur(g, 500, 1484, 1.6, t, { renk: 'muez', yon: 1, bak: [0, -0.2], goz: k > 0.5 ? 'mutlu' : 'acik', egim: 5 * Math.sin(t * 1.6), mir: 1 }); }, GCM); for (let i = 0; i < 12; i++) { const a = i * 0.5236 + t * 0.25, r = 330 + 26 * Math.sin(i * 2.6 + t); parilti(ctx, 510 + Math.cos(a) * r * 0.94, 1190 + Math.sin(a) * r, 22 + 14 * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7)), k * (0.6 + 0.4 * Math.sin(t * 4 + i)), '#ffffff'); }
  }, { ton: 0.08, gec: { tip: 'isik', s: 1.0, p: [540, 1000], o: 0.5 }, on: TOZ }),
  // 24. "1400 yıl önceden verilen bu habere bugün bakıyoruz."  (kedi, asırları yürüyerek geçer)
  plan(75.64, 78.33, KM(540, 1000, 1.03, 960, { zoom: 0.04 }), (ctx, t) => {
    const u = yumusak(aralik(t, 75.7, 78.0)), S = kar(1500, -500, u); yol(ctx, t); yolHurma(ctx, 0, t); katman(ctx, c => { mahalleM(c, t); kut(c, -400, 1500, 2000, 700, 0, '#d9c4b0', 0.01, '#d9c4b0'); }, c => { c.globalCompositeOperation = 'destination-in'; const q = c.createLinearGradient(S - 330, 0, S + 330, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, '#000'); c.fillStyle = q; c.fillRect(0, 0, 1080, 1920); });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(22px)'; const q = ctx.createLinearGradient(S - 260, 0, S + 260, 0); q.addColorStop(0, 'rgba(255,232,170,0)'); q.addColorStop(0.5, 'rgba(255,240,196,0.95)'); q.addColorStop(1, 'rgba(255,232,170,0)'); ctx.fillStyle = q; ctx.fillRect(S - 300, -300, 600, 2500); ctx.restore(); for (let i = 0; i < 26; i++) { const v = (t * 0.4 + i * 0.137) % 1; parilti(ctx, S + 190 * Math.sin(i * 2.7), 200 + ((i * 173) % 1500) - 80 * v, 10 + (i % 4) * 6, Math.sin(Math.PI * v), '#fff0b8'); }
    isikli(ctx, g => { kediYuru(g, 480, 1446, 1.42, t, { renk: 'muez', yon: 1, har: 1, hiz: 8 }); }, GUN);
  }, { ton: 0.06, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // 25. "Gerçekten de kedilerin ağzında"  (laboratuvar)
  plan(78.33, 80.36, (u, t) => kamYol(t, [[77.9, 540, 1000, 1.02], [80.8, 560, 1010, 1.1]]), (ctx, t) => {
    muayeneM(ctx, t); isikli(ctx, g => { const p = dur(330, 1650, 116, t, 1.7), k = gc(t, 78.9, 79.5); yuz(p, 'acik', [0.7, kar(0.2, 0.45, k)], 0.8, 0, 0.7); p.don = 0.24; p.basEgim = 5 + 4 * k; el(p, [-0.5, 2.0], [kar(0.7, 1.5, k), kar(2.0, 1.95, k)], 40, 0); nefes(p, t); insanCiz(g, BLM, p, t); masaD(g, 1390, '#e7edf2'); mikroskopK(g, 590, 1400, 1.12); kediOtur(g, 860, 1404, 1.22, t, { renk: 'sari', yon: 1, bak: [-0.3, -0.1], agiz: 0.9 * gc(t, 79.0, 79.4), egim: 4 * Math.sin(t * 2) }); }, GUN); isikHale(ctx, 866, 1206, 120, 0.3 * gc(t, 79.2, 79.7), '#c8fff0');
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // 26. "antibakteriyel bir enzim olduğunu öğreniyoruz."  (merceğin içi: koruyucu damlalar)
  plan(80.36, 82.98, KM(540, 960, 1.0, 960, { zoom: 0.07 }), (ctx, t) => {
    ctx.fillStyle = gradD(ctx, -300, 2200, [[0, '#2e4568'], [1, '#223252']]); ctx.fillRect(-500, -500, 2200, 3000); const R = 500, X = 540, Y = 820; ctx.save(); ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.clip(); const q = ctx.createRadialGradient(X, Y - 60, 40, X, Y, R); q.addColorStop(0, '#fdfbee'); q.addColorStop(0.7, '#d9efe8'); q.addColorStop(1, '#9fcfca'); ctx.fillStyle = q; ctx.fillRect(0, 200, 1080, 1300); ctx.fillStyle = 'rgba(255,255,255,0.4)'; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.arc(120 + (i * 197) % 860, 400 + (i * 131 + t * 12) % 860, 10 + (i % 5) * 9, 0, 7); ctx.fill(); }
    const M = [[300, 640, 74, '#c98ad0'], [760, 600, 66, '#f0a05e'], [560, 830, 80, '#e87a8a'], [300, 1010, 64, '#8fbf5c'], [790, 960, 72, '#7f9fe0']]; M.forEach(([x, y, r, c], i) => mikropK(ctx, x, y, r, c, t, aralik(t, 81.2 + i * 0.22, 81.9 + i * 0.22))); M.forEach(([x, y], i) => { const v = yumusak(aralik(t, 80.3 + i * 0.22, 81.4 + i * 0.22)), a = i * 1.26 + 0.6; enzimD(ctx, kar(X + Math.cos(a) * 620, x + 20, v), kar(Y + Math.sin(a) * 620, y - 10, v), 1.25, 1, t); }); ctx.restore(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 46; ctx.beginPath(); ctx.arc(X, Y, R + 8, 0, 7); ctx.stroke(); ctx.strokeStyle = '#8fa2c4'; ctx.lineWidth = 32; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(X, Y, R + 14, 3.6, 4.6); ctx.stroke(); for (let i = 0; i < 9; i++) parilti(ctx, X + 380 * Math.sin(i * 2.2), Y + 330 * Math.cos(i * 1.7), 18 + 8 * Math.sin(t * 4 + i), gc(t, 82.0, 82.6), '#ffffff');
  }, { gec: { tip: 'iceri', s: 0.9, p: [590, 1180], g: 1.0 }, on: HAVA_N }),
  // 27. "İşte peygamber dünyasındaki hayvan sevgisinin"
  plan(82.98, 85.98, (u, t) => kamYol(t, [[82.5, 540, 920, 1.0], [86.5, 540, 1020, 1.1]]), (ctx, t) => {
    yol(ctx, t); yolHurma(ctx, 0, t); nurYer(ctx, 540, 1440, 620, 0.85); nur(ctx, 540, 1080, 330, 0.95, t); isikli(ctx, g => { arkaDur(g, SA, 120, 1452, 84, t, 0, { basEgim: 6 }); arkaDur(g, CT, 262, 1470, 112, t, 1, { basEgim: 5 }); arkaDur(g, SD, 960, 1452, 84, t, 2, { basEgim: -6 }); kediOtur(g, 468, 1400, 0.74, t, { renk: 'muez', bak: [0, -0.3], goz: 'mutlu', mir: 1 }); kediYat(g, 636, 1408, 0.7, t, { renk: 'sari', goz: 'mutlu' }); kediYuru(g, kar(1080, 700, gc(t, 82.8, 84.4)), 1800, 0.96, t, { renk: 'gri', yon: -1, har: 1 - gc(t, 84.1, 84.6), bak: [-0.4, -0.3] }); }, GCM); for (let i = 0; i < 5; i++) kus(ctx, 140 + i * 190 + 34 * Math.sin(t * 0.8 + i), 520 - (i % 2) * 90 - 14 * (t - 83), 0.7, t, i * 1.3); kalpUcus(ctx, t, 540, 1380, 7, 0.8, 200, 420);
  }, { ton: 0.12, gec: { tip: 'sis', s: 1.0 }, on: TOZ }),
  // 28. "bir de hak peygamber oluşuna baktığı mucizevi yönü."  (şafakta yeşil kubbe)
  plan(85.98, 89.62, (u, t) => kamYol(t, [[85.5, 540, 1000, 1.06], [90.2, 555, 985, 1.1]]), (ctx, t) => {
    safak(ctx, t); const k = gc(t, 86.4, 88.2); isikHale(ctx, 680, 640, 560, 0.35 * k, '#fff2c0'); isikli(ctx, g => { kediOtur(g, 270, 1396, 1.0, t, { renk: 'muez', yon: -1, bak: [0.6, -0.8], egim: 5, goz: t > 88.0 ? 'mutlu' : 'acik' }); kediOtur(g, 480, 1406, 0.8, t, { renk: 'sari', bas: 1.15, bak: [0.4, -0.8], egim: 4, faz: 1 }); }, GCM); zikirIsik(ctx, t, 640, 1100, 22, 760, 360, k); for (let i = 0; i < 5; i++) kus(ctx, 180 + i * 150 + 26 * (t - 86), 470 - (i % 2) * 70 - 10 * (t - 86), 0.6, t, i * 1.1);
  }, { ton: 0.08, gec: { tip: 'isik', s: 1.2, p: [540, 800], o: 0.5 }, on: TOZ }),
  // kapanış: çiçekli tepede Elif, minik ve kediler
  plan(89.62, 95.8, KM(540, 985, 1.0, 960, { zoom: 0.05, dy: -14 }), (ctx, t) => {
    tepeM(ctx, t); const e = Math.sin(t * 1.3); isikHale(ctx, 540, 1240, 460, 0.45, '#fff3c8'); isikli(ctx, g => { golge(g, 540, 1690, 330, 0.26); const p = dur(400, 1688, 100, t, 1.7); yuz(p, Math.sin(t * 0.9) > -0.3 ? 'mutlu' : 'acik', [0.4, 0.2], 0.6, 0, 0.95); p.basEgim = 5 + e; el(p, [-0.5, 1.9], [0.62, 1.9], 26, -26); nefes(p, t); const h = [p.elA, p.elB]; p.elA = p.elB = null; insanCiz(g, EF, p, t); kediYat(g, 392, p.y + 238, 0.7, t, { renk: 'sari', goz: 'mutlu', mir: 1, golgesiz: true }); p.elA = [-0.86, 2.28]; p.elB = [0.98, 2.24]; p.elAciA = derece(-40); p.elAciB = derece(40); kollar(g, EF, p, t); const m = dur(690, 1690, 136, t, 0.4, MN.cocuk); yuz(m, 'mutlu', [-0.5, 0], 0.7, 0, 1); m.don = -0.14; m.basEgim = -6 + e; el(m, [-0.5, 1.7], [0.5, 1.7], 20, -20); nefes(m, t); insanCiz(g, MN, m, t); kediOtur(g, 860, 1700, 0.86, t, { renk: 'uclu', bas: 1.1, bak: [-0.4, -0.4], egim: -5 * e, goz: 'acik' }); kediOtur(g, 180, 1704, 0.8, t, { renk: 'gri', yon: -1, bas: 1.1, bak: [0.4, -0.3], egim: 5 * e }); }, { sol: false, a: 0.2, b: 0.12, isik: '#fff0c8', golge: '#4a3a6a' });
  }, { gec: { tip: 'isik', s: 1.2, p: [540, 800], o: 0.4 }, on: (ctx, t) => { huzme(ctx, t, 0.4, 860, '#fff0c8'); yaprakYagmuru(ctx, t, 16); } }),
];


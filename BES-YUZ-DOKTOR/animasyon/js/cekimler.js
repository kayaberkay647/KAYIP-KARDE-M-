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
function kalp(ctx, x, y, s, a, t = 0) { if (a <= 0.01) return; ctx.save(); ctx.translate(x, y); const z = s * (1 + 0.05 * Math.sin(t * 5)); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, z * 5.2, '#ffd08a', 0.62 * a); hale(ctx, 0, 0, z * 2.4, '#ffe6bc', 0.6 * a); ctx.restore(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.moveTo(0, z * 0.95); ctx.bezierCurveTo(-z * 1.5, -z * 0.1, -z * 0.9, -z * 1.15, 0, -z * 0.42); ctx.bezierCurveTo(z * 0.9, -z * 1.15, z * 1.5, -z * 0.1, 0, z * 0.95); const g = ctx.createLinearGradient(0, -z, 0, z); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#ffb9a8'); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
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
const BASLIK = { satir: [['Beş Yüz', 124], ['Doktor', 164, 1]], y: 150, son: 2.6 };
const KAP = { t0: 57.85, y: 300, satir: [['Hem gülüp hem', 104], ['düşünenler burada', 104, 1]], ren: ['#ff8a92', '#ee4a72'], el: 'ogulD' };

const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const deger = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; return kar(L[i][1], L[i + 1][1], yumusak(aralik(t, L[i][0], L[i + 1][0]))); };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);
const isikHale = (ctx, x, y, r, a, renk = '#fff0c4') => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, renk, a); ctx.restore(); };
const GUN = { sol: true, a: 0.2, b: 0.12, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.22, b: 0.32, isik: '#ffc98a', golge: '#262454' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.45, 820, '#fff0c8'); havadaToz(ctx, t, 24, 0.6); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#ffdca8');
const AN = KARAKTER.anaD, OG = KARAKTER.ogulD, DR = KARAKTER.doktorM, HK = KARAKTER.hekimK, EC = KARAKTER.eczaciM, KT = KARAKTER.komsuT, KE = KARAKTER.komsuE;
const S_OG = [[9.14, 9.7], [10.12, 12.8], [23.12, 23.66], [24.02, 25.72], [31.28, 34.64], [34.98, 36.08], [36.28, 37.72], [37.96, 40.36], [44.42, 46.74], [47.72, 48.34], [54.56, 56.38]], S_AN = [[20.48, 22.04]], S_KO = [[41.72, 43.06], [46.82, 47.28]];
// yataktaki ana: oturur gibi, elleri battaniyenin üstünde. ayar(p) yüz ve kolları verir
function anaY(g, t, ayar, o = {}) { const x = o.x === undefined ? 400 : o.x, y = o.y || 900, R = 112; yatakArka(g, x, y); const p = dur(x, 0, R, t, 1.7); p.y = y + 1.3 * R; ayar(p); const kol = [p.elA, p.elB]; nefes(p, t, o.ne || 1); p.elA = p.elB = null; insanCiz(g, AN, p, t); yatakOn(g, x, y, '#f3c48e', '#fff4e0', (o.cek || 0) + 2 * Math.sin(t * 2.1)); p.elA = kol[0]; p.elB = kol[1]; if (p.elA) kollar(g, AN, p, t); if (o.tut) for (const q of [-1, 1]) elCiz(g, AN, R, [x + q * 150, y + 236 - o.cek + 14], q, 'yumruk', t, q * 0.12); return p; }
// yatağın yanında, koltukta oturan evlat
function evlatO(g, t, ayar, x = 880) { koltukH(g, x, 1660); golge(g, x, 1664, 150, 0.26); const p = otur(x, 1660, 104, t, 0.4); p.don = -0.24; ayar(p); nefes(p, t); insanCiz(g, OG, p, t); return p; }
const TOZ_G = (ctx, t) => { huzme(ctx, t, 0.35, 700, '#fff4d0'); havadaToz(ctx, t, 20, 0.5); };
const yanYana = (ctx, t, ana, og, ek) => { hastaneOda(ctx, t); isikli(ctx, g => { const q = evlatO(g, t, og), p = anaY(g, t, ana); if (ek) ek(g, p, q); }, GUN); };

const CEKIMLER = [
  // "Safrasını alacaklar, anamın çok telaşlı."
  plan(0, 3.2, (u, t) => kamYol(t, [[-0.5, 540, 975, 1.0], [3.7, 535, 960, 1.09]]), (ctx, t) => {
    const a = gc(t, 0.5, 1.0); hastaneOda(ctx, t); isikli(ctx, g => { serumAski(g, 890, 1500, 940, t); anaY(g, t, p => { yuz(p, 'genis', [0.3 * Math.sin(t * 1.6), -0.3 + 0.3 * a], 0.9, -0.6, -0.3); p.basEgim = 3 * Math.sin(t * 1.9); el(p, [-0.34 + 0.03 * Math.sin(t * 7), 1.5], [0.34, 1.42 + 0.04 * Math.sin(t * 7)], 40, -44); }, { x: 540 }); dusBalon(g, 880, 700, 128, 118, 640, 830, a, c => safraCiz(c, 0, 0, 0.92, t)); }, GUN);
  }, { on: TOZ_G }),
  // "Öyle bakıyor ki yani çok korkmuş."  (battaniyeyi çenesine çeker)
  plan(3.2, 6.25, (u, t) => kamYol(t, [[2.8, 540, 960, 1.5], [6.7, 540, 940, 1.74]]), (ctx, t) => {
    const c = gc(t, 3.7, 4.6), z = Math.sin(t * 22) * c; hastaneOda(ctx, t); isikli(ctx, g => { anaY(g, t, p => { yuz(p, 'genis', [0.7 * Math.sin(t * 2.2), 0.1], 1, -0.7, -0.45); p.basX = 0.012 * z; p.basY = 0.1 * c; p.elA = p.elB = null; }, { x: 540, cek: 30 + 96 * c + 1.5 * z, tut: true }); }, GUN);
  }, { gec: { tip: 'iceri', s: 0.8, p: [540, 900], g: 0.6 }, on: TOZ_G }),
  // "Doktorlara bakıyor, aman doktor der gibi falan."
  plan(6.25, 8.8, (u, t) => kamYol(t, [[5.9, 548, 985, 1.0], [9.2, 575, 975, 1.05]]), (ctx, t) => {
    hastaneOda(ctx, t); const h = gc(t, 7.0, 7.4); isikli(ctx, g => { for (const [K, x, z, R, f] of [[DR, 944, 1690, 108, 0.7], [HK, 748, 1620, 100, 2.2]]) { golge(g, x, z + 4, 130, 0.28); const p = dur(x, z, R, t, f); yuz(p, 'acik', [-0.7, 0.2], 0.5, 0, 0.7); p.don = -0.24; p.basEgim = -5 + 1.5 * Math.sin(t * 2 + f); if (K === DR) { el(p, [-0.5, 1.9], [0.4, 1.9], 20, -40); } else el(p, [-0.32, 1.95], [0.34, 1.85], 42, -46); nefes(p, t); insanCiz(g, K, p, t); if (K === DR) { g.save(); g.translate(x - 20, z - 5.86 * R + 1.72 * R); g.rotate(-0.08); kut(g, -78, -104, 156, 200, 10, '#c98f62', 5, KONTUR); kut(g, -64, -84, 128, 168, 4, '#fffaf0', 3.6, KONTUR); g.fillStyle = 'rgba(110,110,150,0.4)'; for (let i = 0; i < 5; i++) g.fillRect(-46, -58 + i * 26, i % 2 ? 70 : 92, 7); g.restore(); elCiz(g, K, R, [x - 78, z - 5.86 * R + 2.3 * R], 1, 'yumruk', t, 0.3); } }
      anaY(g, t, p => { yuz(p, 'genis', [0.75, -0.3], 1, -0.7, -0.35); p.don = 0.26; p.basEgim = 6 + 2 * Math.sin(t * 5) * h; el(p, [kar(-0.4, -0.06, h), kar(1.6, 0.96, h)], [kar(0.4, 0.3, h), kar(1.6, 0.96, h)], kar(30, 4, h), kar(-30, -4, h)); }, { x: 340 }); }, GUN);
  }, { gec: { tip: 'sis', s: 0.8 }, on: TOZ_G }),
  // "Ana dedim, kaç doktor görmüşsündür ömründe?"
  plan(8.8, 13.15, (u, t) => kamYol(t, [[8.4, 620, 990, 1.0], [11, 680, 985, 1.12], [13.6, 690, 985, 1.16]]), (ctx, t) => {
    const s = gc(t, 10.0, 10.4); yanYana(ctx, t, p => { yuz(p, 'acik', [0.75, 0.05], 0.7, -0.3, 0); p.don = 0.26; p.basEgim = 5; el(p, [-0.4, 1.6], [0.7, 1.75], 30, -20); }, p => { yuz(p, 'acik', [-0.75, 0.05], 0.7, 0, 0.6); p.agiz = soz(t, S_OG, { acik: 0, gulum: 0.7 }); p.basEgim = -5 + 2 * Math.sin(t * 2.4); el(p, [-0.5, 2.4], [kar(0.6, 1.7, s), kar(2.3, 1.3 + 0.1 * Math.sin(t * 5), s)], 44, kar(-44, 20, s)); });
  }, { gec: { tip: 'sis', s: 0.8 }, on: TOZ_G }),
  // "Müzmin hasta da benim anam."  (evde, ilaç dolu masa başında)
  plan(13.15, 15.25, KM(540, 1010, 1.06, 960, { zoom: 0.1 }), (ctx, t) => {
    mutfakM(ctx, t); isikli(ctx, g => { const p = dur(540, 1600, 112, t, 1.7), v = gc(t, 13.8, 14.3); yuz(p, 'acik', [kar(-0.5, 0.4, v), 0.7], 0.5, -0.2, 0.2); p.basEgim = kar(-5, 5, v); el(p, [-0.9, 2.1], [kar(0.6, 1.15, v), kar(1.9, 1.1, v)], 20, 20); p.elTipB = 'yumruk'; nefes(p, t); insanCiz(g, AN, p, t); const E = elYeri(p, p.elB); ilacCiz(g, 4, E[0] + 4, E[1] - 6, 0.86, 0.2 * v); elCiz(g, AN, 112, E, 1, 'yumruk', t, 0.2); sofraBos(g, 1316); [[1, 170, 1350], [0, 286, 1362], [4, 372, 1344], [2, 474, 1400], [3, 590, 1366], [1, 690, 1346], [0, 800, 1358], [4, 896, 1352], [2, 236, 1420], [3, 800, 1428]].forEach(([k, x, y], i) => ilacCiz(g, k, x, y, 1.0 * yumusak(aralik(t, 12.7 + i * 0.07, 13.1 + i * 0.07)) + 0.001, 0)); }, GUN);
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_G }),
  // "Doktorlar çok sever anamı. Sağlam müşteri, sadık müşteri."
  plan(15.25, 18.2, (u, t) => kamYol(t, [[14.9, 570, 1000, 1.02], [18.6, 560, 995, 1.08]]), (ctx, t) => {
    muayeneM(ctx, t); const s = gc(t, 15.7, 16.0), k = gc(t, 16.7, 17.0); isikli(ctx, g => { golge(g, 806, 1640, 140, 0.3); const d = dur(806, 1636, 112, t, 0.7); yuz(d, 'mutlu', [-0.6, 0.1], 0.9, 0, 1); d.agiz.acik = 0.16 * s; d.don = -0.24; d.basEgim = -6 + 2 * Math.sin(t * 3); el(d, [kar(-0.6, -1.7, s), kar(2.2, 1.2, s)], [kar(0.6, 1.8, s), kar(2.2, 1.15, s)], kar(30, -46, s), kar(-30, 46, s)); nefes(d, t); insanCiz(g, DR, d, t); golge(g, 300, 1660, 130, 0.3); const a = dur(300, 1654, 104, t, 1.7); yuz(a, 'acik', [0.7, -0.1], 0.6, -0.1, 0.5); a.don = 0.24; a.basEgim = 4; el(a, [-0.7, 2.4], [kar(0.5, 1.0, k), kar(2.2, 1.0, k)], 30, 0); a.elTipB = 'yumruk'; nefes(a, t); insanCiz(g, AN, a, t); const E = elYeri(a, a.elB); if (k > 0.05) { sadakatKart(g, E[0] + 60, E[1] - 74, 0.98 * k, 0.06 * Math.sin(t * 2.4), 10 * aralik(t, 16.8, 18.0)); elCiz(g, AN, 104, E, 1, 'yumruk', t, 0.3); } }, GUN); sevgiKalp(ctx, 816, 780, t, 15.8, 9);
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // "O yüzden memnunlar. Eczacılar da çok sever."
  plan(18.2, 20.38, (u, t) => kamYol(t, [[17.9, 560, 990, 1.06], [20.8, 580, 985, 1.14]]), (ctx, t) => {
    eczaneM(ctx, t); const v = gc(t, 19.3, 19.7); isikli(ctx, g => { const e = dur(750, 1640, 112, t, 0.9); yuz(e, 'mutlu', [-0.5, 0], 0.9, 0, 1); e.don = -0.22; e.basEgim = -5 + 2 * Math.sin(t * 3); el(e, [kar(-0.6, -1.45, v), kar(1.9, 1.25, v)], [0.6, 1.9], 30, -40); e.elTipA = 'yumruk'; nefes(e, t); insanCiz(g, EC, e, t); kut(g, -340, 1210, 1760, 58, 14, '#fff6e8', 5, KONTUR); kut(g, -300, 1268, 1680, 520, 0, '#7cc0a4', 5, KONTUR); g.fillStyle = '#fff6e8'; g.fillRect(-300, 1330, 1680, 22); const E = elYeri(e, e.elA); g.save(); g.translate(E[0], E[1] + 6); g.rotate(0.05 * Math.sin(t * 4)); kut(g, -62, 0, 124, 140, 8, '#fffaf0', 5, KONTUR); g.fillStyle = '#5fb58c'; g.beginPath(); kalpYol(g, 0, 74, 26); g.fill(); g.restore(); elCiz(g, EC, 112, E, -1, 'yumruk', t, 0); [[0, 960], [1, 1040], [4, 890]].forEach(([k, x]) => ilacCiz(g, k, x, 1214, 0.95)); golge(g, 250, 1690, 130, 0.3); yanKisi(g, AN, { x: 250, zemin: 1684, R: 104, yon: 1, har: 0, faz: 1.2, egim: 3, basEgim: 1, elOn: [kar(1.0, 2.1, v), kar(2.3, 1.2, v)], elArka: [0.6, 2.4], bak: [0.45, 0], mutlu: t > 19.4 }, t); }, GUN); sevgiKalp(ctx, 760, 780, t, 18.9, 8);
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_G }),
  // "Beş yüz doktor görmüşümdür dedi."
  plan(20.38, 22.75, KM(540, 960, 1.0, 960, { zoom: 0.06 }), (ctx, t) => {
    const a = gc(t, 20.4, 20.9), n = Math.round(500 * yumusak(aralik(t, 20.5, 21.7))); hastaneOda(ctx, t); isikli(ctx, g => { anaY(g, t, p => { yuz(p, 'acik', [0, -0.5], 0.8, 0, 0.3); p.agiz = soz(t, S_AN, { acik: 0, gulum: 0.4 }); p.basEgim = 3 * Math.sin(t * 2.2); el(p, [-1.5, 1.2 + 0.08 * Math.sin(t * 5)], [0.5, 1.6], -30, -40); }, { x: 540, y: 1000 }); dusBalon(g, 540, 560, 440, 230, 660, 870, a, c => { c.beginPath(); c.ellipse(0, 0, 470, 246, 0, 0, 7); c.clip(); doktorSurusu(c, 0, 26, 690, t); }); }, GUN); if (a > 0.3) sayacRozet(ctx, 540, 330, 0.9 * a * (1 + 0.05 * Math.sin(t * 9) * (n < 500 ? 1 : 0)), n);
  }, { gec: { tip: 'sis', s: 0.7 }, on: TOZ_G }),
  // "Ana dedim, yüz yaşında bir doktor hatırlıyor musun?"
  plan(22.75, 25.95, (u, t) => kamYol(t, [[22.4, 760, 1010, 1.24], [26.3, 790, 1000, 1.4]]), (ctx, t) => {
    const s = gc(t, 23.9, 24.2); yanYana(ctx, t, p => { yuz(p, 'acik', [0.75, 0.05], 0.5, 0, 0.1); p.don = 0.26; p.basEgim = 5; el(p, [-0.4, 1.6], [0.7, 1.75], 30, -20); }, p => { yuz(p, 'acik', [-0.75, 0], 0.9, 0.2, 0.4); p.agiz = soz(t, S_OG, { acik: 0, gulum: 0.5 }); p.basEgim = -8 + 2 * Math.sin(t * 2.2); el(p, [-0.5, 2.4], [kar(0.6, 1.4, s), kar(2.3, 0.72, s)], 44, kar(-44, 0, s)); if (s > 0.5) p.elTipB = 'isaret'; });
  }, { gec: { tip: 'iceri', s: 0.7, p: [780, 940], g: 0.5 }, on: TOZ_G }),
  // "Düşündü, yok."
  plan(25.95, 27.0, (u, t) => kamYol(t, [[25.6, 470, 930, 1.3], [27.4, 480, 920, 1.38]]), (ctx, t) => {
    const n = gc(t, 26.5, 26.7), s = Math.sin(t * 9) * n; hastaneOda(ctx, t); isikli(ctx, g => { anaY(g, t, p => { yuz(p, 'acik', [kar(0.4, 0, n), kar(-0.8, 0, n)], 0.9, -0.1, kar(-0.1, -0.3, n)); p.basEgim = kar(6, 0, n) + 5 * s; el(p, [-0.4, 1.6], [kar(0.32, 0.6, n), kar(0.42, 1.6, n)], 30, -30); if (n < 0.5) p.elTipB = 'isaret'; }, { x: 400 }); dusBalon(g, 730, 640, 140, 120, 520, 800, gc(t, 25.7, 26.0), c => { if (n < 0.5) { c.fillStyle = 'rgba(110,100,140,0.7)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-50 + i * 50, 6 - 14 * Math.max(0, Math.sin(t * 7 - i)), 13, 0, 7); c.fill(); } } else { c.strokeStyle = '#ee6f86'; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(-36, -36); c.lineTo(36, 36); c.moveTo(36, -36); c.lineTo(-36, 36); c.stroke(); } }); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, on: TOZ_G }),
  // "Ne demek bu? Demek ki ellerinden bir şey gelmiyor."
  plan(27.0, 30.75, (u, t) => kamYol(t, [[26.7, 540, 1000, 1.06], [31.1, 540, 990, 1.18]]), (ctx, t) => {
    muayeneM(ctx, t); const s = gc(t, 28.7, 29.2); isikli(ctx, g => { const d = dur(600, 1640, 116, t, 0.7); yuz(d, s > 0.5 ? 'yari' : 'acik', [kar(-0.6, 0, s), kar(0.4, 0.1, s)], 0.9, -0.4, kar(0.1, -0.25, s)); d.basEgim = kar(-4, 7, s); d.don = -0.2 * (1 - s); el(d, [kar(-0.5, -1.85, s), kar(2.2, 1.35, s)], [kar(0.5, 1.85, s), kar(2.2, 1.35, s)], kar(40, -58, s), kar(-40, 58, s)); nefes(d, t); insanCiz(g, DR, d, t); masaD(g, 1330); kumSaatiD(g, 210, 1178, 1.0, sinirla((t - 26.6) / 4.4), t); kitapYigin(g, 940, 1334); }, GUN);
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // "Boş ver ya sen de."
  plan(30.75, 32.76, (u, t) => kamYol(t, [[30.4, 640, 995, 1.04], [33.1, 680, 985, 1.14]]), (ctx, t) => {
    const s = gc(t, 31.3, 31.6); yanYana(ctx, t, p => { yuz(p, 'acik', [0.75, 0.05], 0.7, -0.4, -0.1); p.don = 0.26; p.basEgim = 5; el(p, [-0.4, 1.6], [0.7, 1.75], 30, -20); }, p => { yuz(p, 'mutlu', [-0.6, 0], 0.7, 0, 0.8); p.agiz = soz(t, S_OG, { acik: 0, gulum: 0.8 }); p.basEgim = -5 + 3 * Math.sin(t * 2.8); el(p, [-0.5, 2.4], [kar(0.6, 1.75, s), kar(2.3, 0.95 + 0.22 * Math.sin(t * 6), s)], 44, kar(-44, 30, s)); });
  }, { gec: { tip: 'sis', s: 0.8 }, on: TOZ_G }),
  // "Adam işini yapıyor, tıp okumuş. Geçim kapısı o."
  plan(32.76, 36.2, (u, t) => kamYol(t, [[32.4, 560, 1010, 1.1], [36.6, 580, 995, 1.22]]), (ctx, t) => {
    muayeneM(ctx, t); const y = Math.sin(t * 7); isikli(ctx, g => { const d = dur(540, 1640, 116, t, 0.7); yuz(d, 'acik', [0.1 * y, 0.85], 0.3, 0, 0.5); d.basEgim = 5 + Math.sin(t * 1.6); el(d, [-0.95, 2.34], [0.5 + 0.1 * y, 2.2 + 0.03 * y], 20, -40); d.elTipB = 'yumruk'; nefes(d, t); insanCiz(g, DR, d, t); masaD(g, 1330); g.save(); g.translate(560, 1356); g.transform(1, 0, -0.12, 0.62, 0, 0); kut(g, -140, -70, 280, 150, 6, '#fffdf6', 4.4, KONTUR); g.fillStyle = 'rgba(100,110,160,0.5)'; const n = (t - 32.4) * 1.8; for (let i = 0; i < 5; i++) g.fillRect(-116, -46 + i * 24, 220 * sinirla(n - i), 7); g.restore(); const E = elYeri(d, d.elB); g.save(); g.translate(E[0], E[1]); g.rotate(0.5); kut(g, -6, -70, 12, 100, 5, '#4a7fa0', 3.6, KONTUR); g.restore(); elCiz(g, DR, 116, E, 1, 'yumruk', t, 0.2); kitapYigin(g, 900, 1334); ilacCiz(g, 1, 250, 1338, 1.05); ilacCiz(g, 0, 172, 1342, 1.0); }, GUN);
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // "Allah de yahu, aman."
  plan(36.2, 37.86, (u, t) => kamYol(t, [[35.8, 720, 980, 1.16], [38.2, 720, 965, 1.26]]), (ctx, t) => {
    const s = gc(t, 36.2, 36.6), k = gc(t, 36.9, 37.3); yanYana(ctx, t, p => { yuz(p, k > 0.5 ? 'kapali' : 'acik', [0.6, -0.2], 0.6, -0.2, 0.3 + 0.4 * k); p.don = 0.22; p.basEgim = 4; el(p, [-0.4, 1.6], [kar(0.7, 0.24, k), kar(1.75, 1.66, k)], 30, kar(-20, -62, k)); }, p => { yuz(p, 'acik', [-0.3, -0.6 * s], 0.8, 0, 0.6); p.agiz = soz(t, S_OG, { acik: 0, gulum: 0.8 }); p.basEgim = -3; el(p, [kar(-0.6, -1.7, s), kar(2.3, 0.7, s)], [kar(0.5, 1.7, s), kar(2.4, 0.7, s)], kar(44, -16, s), kar(-44, 16, s)); }); isikHale(ctx, 640, 520, 620, 0.4 * s, '#fff3c8');
  }, { gec: { tip: 'isik', s: 0.8, p: [540, 700], o: 0.35 }, on: TOZ_G }),
  // "Ne yapsın doktor senin vaktin geldiyse?"
  plan(37.86, 41.3, (u, t) => kamYol(t, [[37.5, 640, 985, 1.08], [41.7, 620, 975, 1.2]]), (ctx, t) => {
    const s = gc(t, 38.2, 38.7), k = gc(t, 40.3, 40.8); hastaneOda(ctx, t); duvarSaati(ctx, 930, 420, 92, 5, 20 + t * 2); isikli(ctx, g => { const q = evlatO(g, t, p => { yuz(p, 'acik', [-0.75, 0.1], 0.7, -0.3, 0.3); p.agiz = soz(t, S_OG, { acik: 0, gulum: 0.6 }); p.egim = -7 * s; p.basEgim = -4 + 1.6 * Math.sin(t * 2.2); const h = hedef(p, 1, 590, 1190); el(p, [kar(-0.6, h[0], s), kar(2.3, h[1], s)], [0.5, 2.4], kar(44, 20, s), -44); }, 850); const p = anaY(g, t, p => { yuz(p, k > 0.5 ? 'mutlu' : 'acik', [0.75, 0.1], 0.6, -0.3, 0.1 + 0.6 * k); p.don = 0.26; p.basEgim = 5 - 3 * Math.sin(t * 2) * k; el(p, [-0.4, 1.6], [1.5, 1.42], 30, 10); }, { x: 420 }); elCiz(g, OG, 104, [590, 1186], -1, 'acik', t, 0.9); }, GUN);
  }, { gec: { tip: 'sis', s: 0.8 }, on: TOZ_G }),
  // "Çok iyi bir hastane var dediler."
  plan(41.3, 43.72, (u, t) => kamYol(t, [[40.9, 540, 1000, 1.06], [44.1, 540, 990, 1.14]]), (ctx, t) => {
    salonM(ctx, t); const s = gc(t, 41.6, 42.0), a = gc(t, 41.9, 42.4); isikli(ctx, g => { golge(g, 340, 1640, 130, 0.3); const p = dur(340, 1636, 108, t, 0.6); yuz(p, 'acik', [0.5, 0.1], 0.9, 0, 0.8); p.agiz = soz(t, S_KO, { acik: 0, gulum: 0.8 }); p.don = 0.2; p.basEgim = 5 + 2 * Math.sin(t * 3); el(p, [-0.6, 2.2], [kar(0.6, 1.7, s), kar(2.2, 1.0 + 0.1 * Math.sin(t * 5), s)], 40, kar(-40, 40, s)); nefes(p, t); insanCiz(g, KT, p, t); golge(g, 760, 1660, 140, 0.3); const e = dur(760, 1656, 112, t, 2.1); yuz(e, 'mutlu', [-0.4, 0], 0.7, 0, 0.8); e.don = -0.18; e.basEgim = 4 * Math.sin(t * 5); el(e, [-0.32, 1.95], [0.34, 1.85], 42, -46); nefes(e, t); insanCiz(g, KE, e, t); }, GUN); dusBalon(ctx, 560, 560, 230, 190, 420, 830, a, c => { c.save(); c.scale(0.34, 0.34); c.translate(-540, -960); kut(c, 60, 560, 960, 820, 12, '#f6f3e8', 9, KONTUR); kut(c, 40, 514, 1000, 62, 10, '#a9d3cf', 9, KONTUR); kut(c, 330, 380, 420, 146, 14, '#ffffff', 9, KONTUR); c.fillStyle = '#ee7f8e'; c.beginPath(); kalpYol(c, 540, 456, 50); c.fill(); for (let y = 0; y < 3; y++) for (let x = 0; x < 6; x++) kut(c, 110 + x * 150, 640 + y * 180, 110, 120, 6, '#8fc4dc', 7, KONTUR); kut(c, 420, 1160, 240, 220, 8, '#cfe9f0', 8, KONTUR); c.restore(); for (let i = 0; i < 4; i++) parilti(c, [-170, 176, -120, 130][i], [-80, -60, 90, 96][i], 20 + 7 * Math.sin(t * 5 + i), 1, '#ffd777'); });
  }, { gec: { tip: 'sis', s: 0.9 }, on: HAVA_G }),
  // "Dedim ki o hastanenin morgu var mı?"
  plan(43.72, 46.78, (u, t) => kamYol(t, [[43.4, 540, 1000, 1.26], [47.1, 540, 975, 1.46]]), (ctx, t) => {
    salonBulanik(ctx, t); const s = gc(t, 44.5, 45.0), k = gc(t, 45.8, 46.1); isikli(ctx, g => { const p = dur(540, 1660, 122, t, 0.4); yuz(p, 'acik', [0.5, 0], 0.6 + 0.4 * k, 0.3 * (1 - k), 0.1); p.agiz = soz(t, S_OG, { acik: 0, gulum: 0.2 }); p.don = 0.18; p.basEgim = 4 + 3 * Math.sin(t * 2) + 4 * k; el(p, [-0.6, 2.2], [kar(0.5, 1.5, s), kar(2.2, 0.8, s)], 40, kar(-40, 4, s)); if (s > 0.5) p.elTipB = 'isaret'; nefes(p, t); insanCiz(g, OG, p, t); }, GUN);
  }, { gec: { tip: 'sis', s: 0.8 }, on: HAVA_G }),
  // "Var dediler. E nesi iyi?"  (komşular donup birbirine bakar)
  plan(46.78, 50.75, (u, t) => kamYol(t, [[46.4, 540, 1000, 1.02], [49.4, 545, 990, 1.05], [51.1, 545, 990, 1.06]]), (ctx, t) => {
    salonM(ctx, t); const n = gc(t, 46.8, 47.0) * (1 - gc(t, 47.4, 47.6)), d = gc(t, 48.3, 48.6), b = gc(t, 49.2, 49.6), r = gc(t, 49.8, 50.1), q = gc(t, 47.6, 47.8); isikli(ctx, g => { for (const [K, x, z, R, f, yn] of [[KT, 200, 1620, 100, 0.6, 1], [KE, 480, 1630, 104, 2.1, 1]]) { golge(g, x, z + 4, 130, 0.3); const p = dur(x, z, R, t, f), yan = K === KT ? 0.8 : -0.8; yuz(p, r > 0.5 ? 'mutlu' : d > 0.5 ? 'genis' : 'acik', [kar(0.7, yan, b), 0], 0.7 + 0.2 * d, -0.3 * d * (1 - r), kar(kar(0.6, -0.1, d), 1, r)); p.agiz = K === KT ? soz(t, S_KO, p.agiz) : p.agiz; if (r > 0.3) { p.agiz.acik = 0.32 * r * (0.7 + 0.3 * Math.sin(t * 14)); p.agiz.sekil = 'A'; } p.don = 0.2 * (1 - b) + 0.2 * Math.sign(yan) * b; p.basEgim = 6 * Math.sin(t * 9) * n + 4 * Math.sign(yan) * b + 2 * Math.sin(t * 14) * r; el(p, [-0.32, 1.95], [0.34, 1.85], 42, -46); nefes(p, t); insanCiz(g, K, p, t); }
      golge(g, 836, 1666, 130, 0.3); const o = dur(836, 1660, 108, t, 0.4); yuz(o, 'acik', [-0.7, 0], 0.8, 0.1, 0.5); o.agiz = soz(t, S_OG, { acik: 0, gulum: 0.3 + 0.6 * r }); if (r > 0.4) o.goz.tip = 'mutlu'; o.don = -0.24; o.basEgim = -5 - 3 * q; el(o, [kar(-0.6, -1.7, q), kar(2.2, 1.25, q)], [kar(0.6, 1.7, q), kar(2.2, 1.25, q)], kar(40, -52, q), kar(-40, 52, q)); nefes(o, t); insanCiz(g, OG, o, t); }, GUN);
  }, { gec: { tip: 'sis', s: 0.7 }, on: HAVA_G }),
  // "Yani orada da ölünebiliyor."
  plan(50.75, 53.7, KM(540, 985, 1.0, 960, { zoom: 0.08, dy: -20 }), (ctx, t) => {
    hastaneDisM(ctx, t); isikli(ctx, g => { golge(g, 380, 1676, 130, 0.3); golge(g, 660, 1690, 140, 0.3); arkaKisi(g, AN, { x: 400, zemin: 1670, R: 100, har: 0, faz: 1, egim: 1, elA: [-1.05, 2.9], elB: [1.4, 2.0] }, t); arkaKisi(g, OG, { x: 660, zemin: 1684, R: 106, har: 0, faz: 0, egim: -1, elA: [-1.35, 1.8], elB: [1.05, 2.9] }, t); }, GUN);
  }, { gec: { tip: 'sis', s: 0.9 }, on: (ctx, t) => { huzme(ctx, t, 0.35, 800, '#fff0c8'); yaprakYagmuru(ctx, t, 16, { ren: ['#f0b04e', '#e58a4a', '#f7cf7c', '#d9704a'] }); } }),
  // "İyiymiş. Hadi canım sen de."  (ana da güler, telaşı geçmiştir)
  plan(53.7, 56.95, (u, t) => kamYol(t, [[53.3, 640, 995, 1.04], [57.4, 640, 975, 1.18]]), (ctx, t) => {
    const s = gc(t, 55.2, 55.6), k = gc(t, 54.2, 54.7), z = Math.sin(t * 11) * k; yanYana(ctx, t, p => { yuz(p, 'mutlu', [0.6, 0], 0.8, 0, 1); p.agiz.acik = 0.3 * k * (0.7 + 0.3 * Math.sin(t * 11)); p.agiz.sekil = 'A'; p.don = 0.24; p.basEgim = 5 + 1.6 * z; p.y += 1.6 * z; el(p, [-0.4, 1.6], [kar(0.7, 0.2, k), kar(1.75, 1.5, k)], 30, -60); }, p => { yuz(p, 'mutlu', [-0.6, 0], 0.8, 0, 1); p.agiz = soz(t, S_OG, { acik: 0, gulum: 1 }); p.basEgim = -5 + 3 * Math.sin(t * 2.6); el(p, [-0.24, 1.9], [kar(0.6, 1.75, s), kar(2.3, 1.0 + 0.24 * Math.sin(t * 6), s)], 60, kar(-44, 30, s)); }); sevgiKalp(ctx, 600, 800, t, 54.4, 9);
  }, { gec: { tip: 'sis', s: 0.8 }, on: TOZ_G }),
  // kapanış: tepede ana ve evladı
  plan(56.95, 63.15, KM(540, 985, 1.0, 960, { zoom: 0.05, dy: -14 }), (ctx, t) => {
    tepeM(ctx, t); const e = Math.sin(t * 1.3); isikHale(ctx, 540, 1240, 460, 0.45, '#fff3c8');
    isikli(ctx, g => { golge(g, 540, 1690, 330, 0.26); const a = dur(430, 1684, 94, t, 1.7); yuz(a, Math.sin(t * 0.9) > -0.3 ? 'mutlu' : 'acik', [0.4, 0], 0.6, 0, 0.95); a.basEgim = 6 + e; el(a, [-0.32, 1.95], [0.34, 1.85], 42, -46); nefes(a, t); insanCiz(g, AN, a, t); const p = dur(664, 1690, 100, t, 0.4); yuz(p, 'mutlu', [-0.4, 0], 0.7, 0, 1); p.don = -0.14; p.basEgim = -5 + e; el(p, [-1.12, 2.8], [1.12, 2.85], 6, -6); nefes(p, t); insanCiz(g, OG, p, t); }, { sol: false, a: 0.2, b: 0.12, isik: '#fff0c8', golge: '#4a3a6a' });
  }, { gec: { tip: 'isik', s: 1.2, p: [540, 800], o: 0.4 }, on: (ctx, t) => { huzme(ctx, t, 0.4, 860, '#fff0c8'); yaprakYagmuru(ctx, t, 16); } }),
];


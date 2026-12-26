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
// ---------------------------------------------------------------- TARİHÎ TON: eskitilmiş suluboya dünya
function tonDegeri() { return 0.35; }
function sonKat(ctx, t) {                 // bütün karenin üstünde: kâğıt dokusu, vinyet, açılış suluboyası, kapanış yazısı
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.26; ctx.drawImage(DOKU.grein, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.76); v.addColorStop(0, 'rgba(46,26,14,0)'); v.addColorStop(1, 'rgba(46,26,14,0.46)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (t < 1.4) kagitta(ctx, kar(0.62, 1.02, yumusak(aralik(t, 0, 1.4))));
  kapanisYazi(ctx, t);
  if (t < BASLIK.son) baslik(ctx, t);
}
// açılış başlığı: BASLIK = { satir: [[metin, boy], ...], y, son, acik }
function baslik(ctx, t) {
  const B = BASLIK, a = 1 - yumusak(aralik(t, B.son - 0.62, B.son - 0.02)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(540, B.y - 14 * yumusak(aralik(t, 0, B.son))); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; let y = 0;
  for (const [m, boy] of B.satir) { ctx.font = `800 ${boy}px ${YAZI_TIPI}`; ctx.strokeStyle = B.acik ? 'rgba(38,24,34,0.72)' : 'rgba(250,234,196,0.88)'; ctx.lineWidth = boy * 0.11; ctx.strokeText(m, 0, y); ctx.fillStyle = B.acik ? '#fbeec8' : '#55301c'; ctx.fillText(m, 0, y); y += boy * (B.ara || 0.94); }
  const c = B.acik ? '#e9c878' : '#7a4a2a'; y -= B.satir[B.satir.length - 1][1] * 0.24; ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 50, y); ctx.lineTo(s * 250, y); ctx.stroke(); ctx.beginPath(); ctx.arc(s * 266, y, 7, 0, 7); ctx.fillStyle = c; ctx.fill(); } yildiz8(ctx, 0, y, 24, '#c9963c', B.acik ? '#fbeec8' : '#7a4a2a'); ctx.restore();
}
// ---------------------------------------------------------------- KAPANIŞ: içten bir davet + TAKİP ET levhası
// KAP = { t0, y, satir: [[metin, boy], ...], ren: [üst, orta, alt], gece, el: [sarık yeni rengi, iç renk, el], alt }
function kartusYol(c, w, h) { const k = h * 0.5; c.beginPath(); c.moveTo(-w + k, -h); c.lineTo(w - k, -h); c.quadraticCurveTo(w - k * 0.5, -h * 0.98, w - k * 0.36, -h * 0.56); c.quadraticCurveTo(w + k * 0.1, -h * 0.5, w + k * 0.62, 0); c.quadraticCurveTo(w + k * 0.1, h * 0.5, w - k * 0.36, h * 0.56); c.quadraticCurveTo(w - k * 0.5, h * 0.98, w - k, h); c.lineTo(-w + k, h); c.quadraticCurveTo(-w + k * 0.5, h * 0.98, -w + k * 0.36, h * 0.56); c.quadraticCurveTo(-w - k * 0.1, h * 0.5, -w - k * 0.62, 0); c.quadraticCurveTo(-w - k * 0.1, -h * 0.5, -w + k * 0.36, -h * 0.56); c.quadraticCurveTo(-w + k * 0.5, -h * 0.98, -w + k, -h); c.closePath(); }
let YZ = null, YZC = null;
function kapSatir(ctx, m, y, a, b, boy, t) {      // yazı soldan sağa, mürekkep gibi yumuşakça belirir
  const u = yumusak(aralik(t, a, b)); if (u <= 0) return; if (!YZ) [YZ, YZC] = tuval(1080, 240); const c = YZC, G = KAP.gece; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 1080, 240); c.font = `800 ${boy}px ${YAZI_TIPI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.save(); c.shadowColor = G ? 'rgba(14,16,40,0.9)' : 'rgba(255,240,206,0.95)'; c.shadowBlur = 26; c.strokeStyle = G ? 'rgba(26,26,56,0.86)' : 'rgba(255,248,226,0.96)'; c.lineWidth = boy * (G ? 0.16 : 0.2); c.strokeText(m, 540, 120); c.restore(); if (G) { const q = c.createLinearGradient(0, 120 - boy * 0.5, 0, 120 + boy * 0.5); q.addColorStop(0, '#fffbea'); q.addColorStop(1, '#f7dc9a'); c.fillStyle = q; } else c.fillStyle = '#4f2d1a'; c.fillText(m, 540, 120);
  if (u < 1) { c.globalCompositeOperation = 'destination-in'; const x = kar(-60, 1300, u), g = c.createLinearGradient(x - 220, 0, x, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 240); } ctx.drawImage(YZ, 0, y - 120 + 10 * (1 - u));
}
const kapBas = (t, a) => { const u = (t - a) / 0.42; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 1.5; };      // parmağın levhaya bir dokunuşu
function kapanisYazi(ctx, t) {
  const K = KAP, t0 = K.t0; if (t < t0) return; ctx.save(); ctx.lineJoin = 'round'; const n = K.satir.length, tL = t0 + 0.3 * n + 0.35;
  hale(ctx, 540, K.y + 160, 660, K.gece ? '#1c1c44' : '#fff4d2', (K.gece ? 0.42 : 0.5) * yumusak(aralik(t, t0, t0 + 1.4)));
  let y = K.y; K.satir.forEach(([m, boy], i) => { kapSatir(ctx, m, y, t0 + 0.3 * i, t0 + 0.3 * i + 0.62, boy, t); y += (boy + (K.satir[i + 1] ? K.satir[i + 1][1] : boy)) * 0.51; });
  const k = yumusak(aralik(t, tL, tL + 0.6)), Y = y + 66, D = [tL + 1.15, tL + 1.75], bas = Math.max(kapBas(t, D[0]), kapBas(t, D[1])); if (k <= 0) { ctx.restore(); return; }
  // levhadan yayılan altın halkalar (dokunuşla)
  for (const d of [...D, tL + 3.1]) { const u = (t - d - 0.18) / 0.9; if (u <= 0 || u >= 1) continue; ctx.save(); ctx.translate(540, Y); ctx.strokeStyle = `rgba(255,226,150,${0.75 * (1 - u) ** 1.4})`; ctx.lineWidth = 12 * (1 - u) + 2; kartusYol(ctx, 352 + 120 * u, 96 + 84 * u); ctx.stroke(); ctx.restore(); }
  ctx.save(); const nf = 1 + 0.014 * Math.sin((t - t0) * 2.8) * k - 0.055 * bas; ctx.translate(540, Y + 6 * bas); ctx.scale((0.88 + 0.12 * k) * nf, (0.88 + 0.12 * k) * nf); ctx.globalAlpha = k; const w = 366, h = 100, R = K.ren;
  ctx.save(); ctx.shadowColor = 'rgba(40,20,8,0.55)'; ctx.shadowBlur = 34 - 16 * bas; ctx.shadowOffsetY = 14 - 9 * bas; kartusYol(ctx, w, h); ctx.fillStyle = R[1]; ctx.fill(); ctx.restore(); kartusYol(ctx, w, h); const g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, R[0]); g.addColorStop(0.55, R[1]); g.addColorStop(1, R[2]); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip(); ctx.globalAlpha = k * 0.24; for (const x of [-300, -180, -60, 60, 180, 300]) for (const q of [-66, 66]) hatayi(ctx, x, q, 1.0, '#e2b84e', '#f3dc9a'); ctx.globalAlpha = k; const s = ((t - tL - 0.75) % 2.3) / 1.0; if (t > tL + 0.75 && s < 1) { const X = kar(-580, 580, s), q = ctx.createLinearGradient(X - 110, 0, X + 110, 0); q.addColorStop(0, 'rgba(255,244,206,0)'); q.addColorStop(0.5, 'rgba(255,244,206,0.4)'); q.addColorStop(1, 'rgba(255,244,206,0)'); ctx.fillStyle = q; ctx.fillRect(-620, -130, 1240, 260); } if (bas > 0) { ctx.fillStyle = `rgba(255,240,190,${0.22 * bas})`; ctx.fillRect(-620, -130, 1240, 260); } ctx.restore();
  const a = ctx.createLinearGradient(-w, -h, w, h); a.addColorStop(0, '#f8e2a0'); a.addColorStop(0.5, '#d8a23c'); a.addColorStop(1, '#f3d284'); ctx.strokeStyle = '#6b4214'; ctx.lineWidth = 17; kartusYol(ctx, w, h); ctx.stroke(); ctx.strokeStyle = a; ctx.lineWidth = 11; ctx.stroke(); ctx.lineWidth = 3; kartusYol(ctx, w - 20, h - 19); ctx.stroke(); for (const q of [-1, 1]) yildiz8(ctx, q * (w + 6), 0, 20, '#f3d284', '#6b4214');
  ctx.font = `800 134px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeStyle = 'rgba(24,14,10,0.78)'; ctx.lineWidth = 16; ctx.strokeText('TAKİP ET', 0, 8); const q = ctx.createLinearGradient(0, -50, 0, 60); q.addColorStop(0, '#fff6d8'); q.addColorStop(1, '#f5cd6a'); ctx.fillStyle = q; ctx.fillText('TAKİP ET', 0, 8); ctx.restore();
  // levhaya dokunan el (kaftan yeniyle, sağ alttan gelir)
  const e = yumusak(aralik(t, tL + 0.5, tL + 1.12)); if (e > 0 && K.el) { const B = 128, a0 = -0.5, bx = kar(1300, 800, e) , by = kar(Y + 520, Y + 176, e) - 40 * bas + 5 * Math.sin(t * 2.2), KE = KARAKTER[K.el], y1 = 0.44 * B; katman(ctx, c => { c.translate(bx, by); c.rotate(a0 - 0.04 * bas); c.lineJoin = 'round'; elCiz(c, KE, B * 1.34, [0, 0], 1, 'isaret', t, 0); c.strokeStyle = KONTUR; c.lineWidth = 6.5; const g = c.createLinearGradient(-0.6 * B, 0, 0.6 * B, 0), R0 = KE.ust.renk; g.addColorStop(0, hexKar(R0, '#ffffff', 0.18)); g.addColorStop(0.45, R0); g.addColorStop(1, hexKar(R0, '#3a2030', 0.28)); c.fillStyle = g; c.beginPath(); c.moveTo(-0.44 * B, y1); c.bezierCurveTo(-0.54 * B, 1.6 * B, -0.5 * B, 3.4 * B, 0.1 * B, 7.5 * B); c.lineTo(2.2 * B, 7.0 * B); c.bezierCurveTo(1.0 * B, 3.6 * B, 0.58 * B, 1.8 * B, 0.46 * B, y1 - 0.02 * B); c.closePath(); c.fill(); c.stroke(); c.save(); c.clip(); c.strokeStyle = 'rgba(60,34,30,0.28)'; c.lineWidth = 5; for (const [q, w] of [[1.3, 0.3], [2.1, 0.1], [2.9, 0.4]]) { c.beginPath(); c.moveTo(-0.6 * B, q * B); c.quadraticCurveTo((w - 0.2) * B, (q + 0.35) * B, w * B, (q + 0.12) * B); c.stroke(); } c.restore(); c.fillStyle = KE.ust.sirma || '#e2b84e'; c.beginPath(); c.moveTo(-0.49 * B, y1 - 0.06 * B); c.quadraticCurveTo(0, y1 + 0.10 * B, 0.51 * B, y1 - 0.08 * B); c.lineTo(0.54 * B, y1 + 0.24 * B); c.quadraticCurveTo(0, y1 + 0.42 * B, -0.53 * B, y1 + 0.26 * B); c.closePath(); c.fill(); c.stroke(); }, () => { }); }
  for (const d of D) { const u = (t - d - 0.16) / 0.8; if (u <= 0 || u >= 1) continue; const r = rastgele(Math.round(d * 100)); for (let i = 0; i < 14; i++) { const an = r() * 6.28, m = (120 + 260 * r()) * Math.pow(u, 0.6); parilti(ctx, 700 + Math.cos(an) * m, Y + 40 + Math.sin(an) * m * 0.7, 10 + 14 * r(), (1 - u) * 0.9, '#ffe6a0'); } }
  ctx.restore();
}

// ---------------------------------------------------------------- TARİHÎ TON: eskitilmiş sepya dünya; zümrüt torba ve altınlar renklidir
let KAGIT = null, this_el = null;
function dokulariHazirla() {
  const r = rastgele(91), c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'), im = g.createImageData(540, 960);
  for (let i = 0; i < im.data.length; i += 4) { const v = 116 + r() * 24; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0);
  const l = document.createElement('canvas'); l.width = 540; l.height = 960; const lg = l.getContext('2d'), r2 = rastgele(17);
  for (let i = 0; i < 360; i++) { const x = r2() * 540, y = r2() * 960, s = 6 + r2() * 50; lg.fillStyle = r2() < 0.5 ? `rgba(255,255,255,${0.04 + r2() * 0.07})` : `rgba(0,0,0,${0.04 + r2() * 0.07})`; lg.beginPath(); lg.ellipse(x, y, s, s * (0.6 + r2() * 0.6), r2() * 3, 0, 7); lg.fill(); }
  g.filter = 'blur(5px)'; g.drawImage(l, 0, 0); g.filter = 'none'; DOKU.grein = c;
  KAGIT = document.createElement('canvas'); KAGIT.width = 1080; KAGIT.height = 1920; const k = KAGIT.getContext('2d'); k.fillStyle = '#e9d7b0'; k.fillRect(0, 0, 1080, 1920); k.globalCompositeOperation = 'overlay'; k.globalAlpha = 0.8; k.drawImage(c, 0, 0, 1080, 1920); k.globalAlpha = 1; k.globalCompositeOperation = 'multiply';
  const v = k.createRadialGradient(540, 900, 500, 540, 960, 1200); v.addColorStop(0, 'rgba(190,140,80,0)'); v.addColorStop(1, 'rgba(150,100,54,0.6)'); k.fillStyle = v; k.fillRect(0, 0, 1080, 1920);
}
function tonla(ctx, s) { if (s <= 0.01) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(178,138,88,${s})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(120,84,50,${s * 0.35})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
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
const kolBoya = (g, n, w, r, lw) => { g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = w + lw * 2; g.beginPath(); g.moveTo(...n[0]); g.quadraticCurveTo(...n[1], ...n[2]); g.stroke(); g.strokeStyle = r; g.lineWidth = w; g.stroke(); };
const BASLIK = { satir: [['Gece', 170], ['Secdesi', 186]], y: 236, ara: 1.06, son: 2.7, acik: 1 };
const KAP = { t0: 60.9, y: 236, satir: [['Gecesi duayla güzelleşen', 90], ['gönüller burada', 112]], ren: ['#4a6aa8', '#2c4680', '#182a55'], gece: true, el: 'kizS' };

// Anlatıcı hiç görünmez. Hasan-ı Basrî Hazretleri yalnız arkadan gösterilir. Kızın ağzı yalnız kendi sözlerinde oynar.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const deger = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; return kar(L[i][1], L[i + 1][1], yumusak(aralik(t, L[i][0], L[i + 1][0]))); };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);
const BUL = { sol: false, a: 0.16, b: 0.20, isik: '#ffe9bd', golge: '#2f3c52' }, GUN = { sol: false, a: 0.20, b: 0.16, isik: '#fff0c4', golge: '#4a4060' }, GCE = { sol: true, a: 0.22, b: 0.30, isik: '#cfdcff', golge: '#1a1c44' }, KND = { sol: true, a: 0.26, b: 0.15, isik: '#ffc878', golge: '#241a3c' }, NUR = { sol: true, a: 0.30, b: 0.05, isik: '#fffbe6', golge: '#8a7a9c' };
const TOZ = (ctx, t) => havadaToz(ctx, t, 24, 0.55, '#fff0cc'), YLD = (ctx, t) => havadaToz(ctx, t, 18, 0.45, '#dfe6ff'), YPR = (n, a) => (ctx, t) => { guzYel(ctx, t, n, a); havadaToz(ctx, t, 16, 0.45, '#fff0cc'); }, BHR = (ctx, t) => { guzYel(ctx, t * 0.5, 12, 0.85, ['#fbe6e2', '#f4b6bc', '#fff4ee']); havadaToz(ctx, t, 26, 0.7, '#fff4cc'); };
const nurDus = (ctx, x, z, w, a) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(44px)'; ctx.fillStyle = gradD(ctx, -260, z, [[0, `rgba(255,240,200,${0.6 * a})`], [0.45, `rgba(255,236,190,${0.55 * a})`], [0.8, `rgba(255,232,176,${0.45 * a})`], [1, 'rgba(255,232,176,0)']]); ctx.beginPath(); ctx.moveTo(x - w * 0.4, -260); ctx.lineTo(x + w * 0.4, -260); ctx.lineTo(x + w, z + 40); ctx.lineTo(x - w, z + 40); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; ctx.save(); ctx.translate(x, z + 20); ctx.scale(1, 0.2); hale(ctx, 0, 0, w * 1.7, '#ffe9b0', 0.8 * a); ctx.restore(); ctx.restore(); };
const isiltilar = (ctx, x, y0, w, h, t, a, n = 24, th = 4) => { const r = rastgele(th); for (let i = 0; i < n; i++) { const v = (t * (0.12 + r() * 0.14) + r()) % 1; parilti(ctx, x + (r() - 0.5) * w, y0 - h * v, 4 + 8 * r(), a * Math.sin(v * Math.PI) * 0.9, '#fff0c4'); } };
const niyaz = p => el(p, [-0.30, 1.86], [0.34, 1.7], 42, -46);
const avuc = (p, e, s = 0) => { dua(p, kar(1.7, 0, e) - 1.55 * s); if (s > 0.02) { p.elA = [kar(-0.5, -0.40, s), p.elA[1]]; p.elB = [kar(0.5, 0.40, s), p.elB[1]]; } return p; };
const oturK = (g, K, x, z, R, t, faz, o = {}) => { golge(g, x, z + 4, R * 2.4, 0.4); const p = cokmus(x, z, R, t, faz); yuz(p, o.goz || 'acik', o.bak || [0, 0.4], o.yuk === undefined ? 0.5 : o.yuk, 0, o.gulum === undefined ? 0.1 : o.gulum); p.basEgim = (o.basEgim || 0) + 1.2 * Math.sin(t * 0.9 + faz); p.don = o.don || 0; p.egim = o.egim || 0; el(p, o.elA || [-0.62, 2.35], o.elB || [0.62, 2.35], 40, -40); nefes(p, t); insanCiz(g, K, p, t); return p; };
const HB = KARAKTER.hbasri, KS = KARAKTER.kizS, KC = KARAKTER.kizC;
const SON = { sol: true, a: 0.24, b: 0.24, isik: '#ffd9a0', golge: '#5a3440' };
const isikHalesi = (ctx, x, y, r, a) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, '#ffe9bc', a); ctx.restore(); };
const namazCol = (ctx, t) => { colKat(ctx, 'namazYeri', namazSabit, 0); hurma(ctx, 92, 1262, 500, '#8a5c3c', ['#5f7440', '#7b8d4c', '#4b5d36'], 0.03 + 0.008 * Math.sin(t * 0.9), 3); colOt(ctx, 40, 1420, 1.2, t, 0); colOt(ctx, 1010, 1470, 1.3, t, 0); };
const S_KZ = [[18.10, 18.66], [18.92, 19.92], [26.0, 27.04], [30.42, 30.84], [33.12, 37.84]];
const AY = { sol: true, a: 0.24, b: 0.28, isik: '#d6e0ff', golge: '#171a40' };
const odaBul = (ctx, t, px = 11, hx = 500, hy = 900, z = 1.2, a = 0.3) => bulanikSahne(ctx, 'odaB' + px + hx + z, g => kizOda(g, 0, a), px, hx, hy, z, t, '#ffd79a', 10);
const kizDiz = (g, x, z, R, t, f, ayar) => { golge(g, x, z + 4, R * 2.2, 0.4); const p = cokmus(x, z, R, t, 1.3, KS.cocuk); ayar(p); nefes(p, t); insanCiz(g, KS, p, t); return p; };
const kizYakin = (g, t, x, y, R, ayar) => { const p = bust(x, y, R, t, 1.4, KS.cocuk); ayar(p); nefes(p, t); insanCiz(g, KS, p, t); return p; };
const serili = (g, x, z, w = 330) => seccade(g, x, z - 96, z + 44, w, w * 1.16);
const omuzdan = (g, x, z, R, t, o) => { const p = Object.assign({ x, zemin: z, R, faz: 0, har: 0, egim: 1 + 0.4 * Math.sin(t * 0.8), basEgim: 2 + 1.2 * Math.sin(t * 0.9) }, o); arkaKisi(g, HB, p, t); taylasan(g, HB, p, t); return p; };

const CEKIMLER = [
  // "Bakıyor ki kız uyumuyor,"  (kapı aralığından)
  plan(0, 2.9, (u, t) => kamYol(t, [[-0.4, 540, 970, 1.0], [3.4, 545, 1010, 1.1]]), (ctx, t) => {
    kizOda(ctx, t, 0.35); isikli(ctx, g => { serili(g, 640, 1530, 250); secdeYan(g, KS, 610, 1530, 60, t); }, AY); nurDus(ctx, 660, 1560, 150, 0.35); kapiAralik(ctx, t); isikli(ctx, g => { const x = kar(196, 262, yumusak(aralik(t, -0.5, 1.6))); omuzdan(g, x, 2330, 168, t, { egim: 4, basEgim: 7, elA: [-1.2, 2.5], elB: [1.5, 2.1] }); fenerCiz(g, x + 1.5 * 168, 2330 - 5.86 * 168 + 2.1 * 168, 1.1, t, 1); elCiz(g, HB, 168, [x + 1.5 * 168, 2330 - 5.86 * 168 + 2.1 * 168], 1, 'yumruk', t, 0); }, AY);
  }, { gece: 1, ton: 0.12, on: YLD }),
  // "secdeye varmış, dua ediyor"
  plan(2.9, 5.35, (u, t) => kamYol(t, [[2.5, 540, 1130, 1.12], [5.8, 590, 1220, 1.34]]), (ctx, t) => {
    kizOda(ctx, t, 0.3); nurDus(ctx, 600, 1600, 210, 0.45); isikli(ctx, g => { serili(g, 560, 1590, 400); secdeYan(g, KS, 520, 1590, 100, t, { titre: 0.5 }); }, AY); kandilMasa(ctx, 60, 1560, 1.0, t);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.9 }, on: YLD }),
  // "ve sesli; duyuyor duasını."
  plan(5.35, 7.55, (u, t) => kamYol(t, [[5.0, 520, 1060, 1.08], [8.0, 500, 1090, 1.2]]), (ctx, t) => {
    kizOda(ctx, t, 0.35); isikli(ctx, g => { serili(g, 700, 1500, 220); secdeYan(g, KS, 680, 1500, 52, t); }, AY); ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const v = (t * 0.5 + i / 4) % 1; ctx.strokeStyle = `rgba(255,230,168,${0.95 * Math.sin(Math.PI * v)})`; ctx.lineWidth = 10 - 4 * v; ctx.beginPath(); ctx.arc(830, 1430, 90 + 420 * v, Math.PI + 0.3, Math.PI + 1.25); ctx.stroke(); } ctx.restore();
    isikli(ctx, g => { const k = gc(t, 5.7, 6.4); omuzdan(g, 300, 2180, 160, t, { egim: 3 + 3 * k, basEgim: 4 + 8 * k, elA: [-1.2, 2.6], elB: [kar(1.2, 1.24, k), kar(2.6, -0.62, k)], elAcik: true }); }, AY);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // "Ya Rabbi, bana olan sevgin hürmetine beni affet."
  plan(7.55, 12.5, (u, t) => kamYol(t, [[7.1, 720, 1430, 1.72], [10.0, 700, 1400, 1.6], [12.9, 600, 1290, 1.3]]), (ctx, t) => {
    const a = gc(t, 9.4, 11.4); kizOda(ctx, t, 0.3 + 0.2 * a); nurDus(ctx, 660, 1600, 230, 0.45 + 0.45 * a); isikli(ctx, g => { serili(g, 560, 1590, 400); secdeYan(g, KS, 520, 1590, 100, t, { titre: 1, yas: t > 8.4 }); }, AY); isiltilar(ctx, 700, 1520, 460, 760, t, 0.4 + 0.5 * a, 26, 6);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.9 }, on: YLD }),
  // "Hasan-ı Basrî Hazretleri derhal 'Dur kızım, dur' diyor,"
  plan(12.5, 15.8, (u, t) => kamYol(t, [[12.1, 500, 1090, 1.04], [16.2, 560, 1120, 1.18]]), (ctx, t) => {
    const v = yumusak(aralik(t, 12.2, 14.2)), d = gc(t, 14.6, 15.0); kizOda(ctx, t, 0.4); nurDus(ctx, 710, 1560, 170, 0.35); isikli(ctx, g => { serili(g, 700, 1540, 290); secdeYan(g, KS, 670, 1540, 74, t); const x = kar(90, 236, v), z = kar(2060, 1800, v), R = kar(150, 124, v); golge(g, x, z, R * 1.8, 0.4); omuzdan(g, x, z, R, t, { faz: t * 7, har: 0.8 * (1 - gc(t, 13.8, 14.2)), egim: 4, basEgim: 5, elA: [-1.2, 2.7], elB: [kar(1.2, 2.2, d), kar(2.6, 0.95 + 0.06 * Math.sin(t * 9), d)], elAcik: d > 0.5 ? 40 : 0 }); }, AY);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.9 }, on: YLD }),
  // "kaldırıyor. 'Dur, yanlış söylüyorsun.'"
  plan(15.8, 18.0, (u, t) => kamYol(t, [[15.4, 560, 1080, 1.12], [18.4, 580, 1080, 1.22]]), (ctx, t) => {
    kizOda(ctx, t, 0.45); isikli(ctx, g => { serili(g, 700, 1620, 300); kizDiz(g, 700, 1610, 112, t, 1.3, p => { yuz(p, 'genis', [-0.6, -0.4], 0.9, 0, -0.1); p.don = -0.24; p.basEgim = -5; el(p, [-0.62, 2.35], [0.62, 2.35], 40, -40); }); const s = Math.sin(t * 5); omuzdan(g, 190, 2230, 158, t, { egim: 3, basEgim: 4 + s, elA: [-1.2, 2.6], elB: [1.86, 1.05 + 0.1 * s], elAcik: 24 }); }, AY);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.7 }, on: YLD }),
  // "'Hayır' demiş, 'bilerek söylüyorum.'"
  plan(18.0, 20.0, KM(540, 960, 1.0, 960, { zoom: 0.07 }), (ctx, t) => {
    odaBul(ctx, t); isikli(ctx, g => { const p = kizYakin(g, t, 540, 960, 196, p => { yuz(p, 'acik', [-0.45, -0.3], 0.7, 0, 0.25); p.agiz = soz(t, S_KZ, { acik: 0, gulum: 0.3 }); p.don = -0.16; p.basEgim = 3 * Math.sin(t * 5) * gc(t, 18.0, 18.2) * (1 - gc(t, 18.7, 18.9)) - 2; el(p, [-1.12, 2.92], [kar(1.12, 0.24, gc(t, 18.8, 19.2)), kar(2.92, 1.74, gc(t, 18.8, 19.2))], 6, -62); }); gozYasi(g, KS, p, 1, aralik(t, 18.2, 20.2)); }, AY);
  }, { gece: 1, ton: 0.12, gec: { tip: 'iceri', s: 0.7, p: [600, 940], g: 0.5 }, on: YLD }),
  // "Kızım, ısrar etme. Allah'ın seni sevdiğini"
  plan(20.0, 23.1, (u, t) => kamYol(t, [[19.6, 540, 1080, 1.0], [23.5, 540, 1090, 1.1]]), (ctx, t) => {
    kizOda(ctx, t, 0.45); const s = Math.sin(t * 3.4); isikli(ctx, g => { serili(g, 740, 1600, 280); kizDiz(g, 740, 1590, 98, t, 1.3, p => { yuz(p, 'acik', [-0.7, -0.4], 0.7, 0, 0.1); p.don = -0.26; p.basEgim = -5; el(p, [-0.62, 2.35], [0.62, 2.35], 40, -40); }); golge(g, 310, 1760, 220, 0.4); omuzdan(g, 310, 1750, 122, t, { egim: 2, basEgim: 4 + 2 * s, elA: [-1.7, 1.5 + 0.12 * s], elB: [1.8, 1.35 - 0.12 * s], elAcik: 40 }); }, AY); kandilMasa(ctx, 1000, 1540, 0.9, t);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // "iddia ediyorsun. Büyük dava bu."
  plan(23.1, 25.95, (u, t) => kamYol(t, [[22.7, 600, 1010, 1.2], [26.3, 630, 1000, 1.34]]), (ctx, t) => {
    kizOda(ctx, t, 0.45); const s = Math.sin(t * 4); isikli(ctx, g => { kizDiz(g, 720, 1590, 118, t, 1.3, p => { yuz(p, t % 3 > 2.7 ? 'kapali' : 'acik', [-0.65, -0.45], 0.8, 0, 0.12); p.don = -0.24; p.basEgim = -4 + Math.sin(t); el(p, [-0.62, 2.35], [0.62, 2.35], 40, -40); }); omuzdan(g, 236, 2300, 176, t, { egim: 2, basEgim: 3 + 1.5 * s, elA: [-1.2, 2.6], elB: [1.55, 0.25 + 0.08 * s], elAcik: 10 }); }, AY);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // "'Biliyorum da ondan' demiş."
  plan(25.95, 27.36, KM(540, 955, 1.04, 960, { zoom: 0.05 }), (ctx, t) => {
    odaBul(ctx, t); isikli(ctx, g => kizYakin(g, t, 540, 960, 200, p => { yuz(p, 'acik', [-0.4, -0.25], 0.8, 0, 0.7); p.agiz = soz(t, S_KZ, { acik: 0, gulum: 0.75 }); p.don = -0.12; p.basEgim = 4 + 2 * Math.sin(t * 3); el(p, [-0.24, 1.74], [1.12, 2.92], 62, -6); }), AY); isiltilar(ctx, 540, 1500, 760, 900, t, 0.5, 14, 9);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 0.6 }, on: YLD }),
  // "Allah seni seviyor ve sen bunu biliyorsun, öyle mi? 'Biliyorum' demiş."
  plan(27.36, 31.35, (u, t) => kamYol(t, [[27, 540, 1080, 1.06], [29.6, 570, 1080, 1.14], [31.7, 620, 1070, 1.26]]), (ctx, t) => {
    kizOda(ctx, t, 0.5); const s = Math.sin(t * 3.2), n = Math.sin(t * 9) * gc(t, 30.35, 30.5) * (1 - gc(t, 31.0, 31.2)); isikli(ctx, g => { serili(g, 720, 1610, 290); kizDiz(g, 720, 1600, 110, t, 1.3, p => { yuz(p, 'acik', [-0.65, -0.35], 0.8, 0, 0.5); p.agiz = soz(t, S_KZ, { acik: 0, gulum: 0.55 }); p.don = -0.24; p.basEgim = -3; p.basY = 0.05 * n; el(p, [-0.62, 2.35], [0.62, 2.35], 40, -40); }); omuzdan(g, 220, kar(2160, 2290, gc(t, 28.4, 29.6)), 156, t, { egim: 3, basEgim: 6 + 1.5 * s, elA: [-1.2, 2.6], elB: [1.7, 1.2 + 0.08 * s], elAcik: 36 }); }, AY);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // "'Nasıl biliyorsun?' demiş."  (karşısına oturur, öğrenmek ister)
  plan(31.35, 33.05, (u, t) => kamYol(t, [[31, 520, 1160, 1.12], [33.5, 540, 1170, 1.2]]), (ctx, t) => {
    kizOda(ctx, t, 0.5); isikli(ctx, g => { serili(g, 720, 1590, 280); kizDiz(g, 730, 1580, 98, t, 1.3, p => { yuz(p, 'acik', [-0.65, -0.05], 0.7, 0, 0.5); p.don = -0.24; p.basEgim = -3; el(p, [-0.62, 2.35], [0.62, 2.35], 40, -40); }); arkaOtur(g, HB, 330, 1740, 122, t, { egim: 3, basEgim: 7, elA: [-1.4, 2.2], elB: [1.75, 1.5 + 0.06 * Math.sin(t * 5)], elAcik: 36 }); }, AY); kandilMasa(ctx, 540, 1560, 0.72, t);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // "Üç sebeple Allahu Teâlâ'nın beni sevdiğinden eminim."
  plan(33.05, 38.1, (u, t) => kamYol(t, [[32.6, 540, 900, 1.0], [38.5, 540, 880, 1.1]]), (ctx, t) => {
    odaBul(ctx, t, 12, 520, 880, 1.15, 0.4); const e = gc(t, 34.2, 35.0), k = gc(t, 36.2, 36.8); [[270, 560, 33.3], [540, 450, 33.8], [810, 560, 34.3]].forEach(([x, y, t0]) => sebepIsik(ctx, x, y + 6 * Math.sin(t * 1.4 + x), 26, gc(t, t0, t0 + 0.6), t)); isikli(ctx, g => { const p = kizYakin(g, t, 540, 1000, 184, p => { yuz(p, 'acik', [kar(-0.35, 0, e), kar(-0.2, -0.75, e * (1 - k))], 0.9, 0, 0.6); p.agiz = soz(t, S_KZ, { acik: 0, gulum: 0.7 }); p.basEgim = 2 + 2 * Math.sin(t * 1.8); el(p, [kar(-1.12, -0.24, k), kar(2.92, 1.74, k)], [kar(1.12, 0.5, k), kar(2.92, 1.9, k)], kar(6, 62, k), kar(-6, -50, k)); }); }, AY);
  }, { gece: 1, ton: 0.1, gec: { tip: 'isik', s: 0.9, p: [540, 760], o: 0.35 }, on: YLD }),
  // "Ailemin bütün fertleri imana kavuşamadan öldü."  (birinci sebep; hatıra)
  plan(38.1, 42.2, (u, t) => kamYol(t, [[37.7, 540, 1040, 1.02], [42.6, 560, 1080, 1.14]]), (ctx, t) => {
    namazCol(ctx, t); const v = t - 37.7, a = 1 - gc(t, 39.8, 41.9); isikli(ctx, g => { [[KARAKTER.kisi1, 400, 0, 0.0], [KARAKTER.kisiKadin, 560, 12, 1.3], [KARAKTER.yolcuCocuk, 690, 22, 2.2]].forEach(([K, x, dz, f], i) => { const q = 1 - 0.05 * v, z = 1430 + dz - 16 * v, R = 74 * q; gorun(g, sinirla(a + 0.12 * i * a), c => arkaKisi(c, K, { x: 540 + (x - 540) * q, zemin: z, R, faz: t * 4.6 + f, har: 0.6, egim: 0, basEgim: 0, elA: [-1.05, 2.9], elB: [1.05, 2.9] }, t)); }); }, SON);
    ortuRenk(ctx, '#f0dcc0', 0.18 + 0.2 * (1 - a)); isikli(ctx, g => { golge(g, 800, 1736, 130, 0.4); arkaKisi(g, KC, { x: 800, zemin: 1730, R: 122, faz: 0, har: 0, egim: -1, basEgim: -4, elA: [kar(-1.05, -1.5, gc(t, 39.2, 40.2)), kar(2.9, 1.0, gc(t, 39.2, 40.2))], elB: [1.05, 2.9], elAcik: 20 }, t); }, SON);
  }, { ton: 0.34, gec: { tip: 'sis', s: 1.1 }, on: TOZ }),
  // "Ben de ölebilirdim."  (tek başına, elinde sönmeyen mum)
  plan(42.2, 43.8, KM(540, 1010, 1.04, 960, { zoom: 0.08 }), (ctx, t) => {
    odaBul(ctx, t, 16, 700, 1000, 1.3, 0.1); ortuRenk(ctx, '#1a1836', 0.42); const f = 0.35 + 0.65 * Math.abs(Math.cos((t - 42.2) * 2.4)); isikli(ctx, g => { const p = dur(540, 1720, 176, t, 1.3, KC.cocuk); yuz(p, 'acik', [0, 0.75], 0.9, 0, -0.25); p.basEgim = 3; el(p, [-0.3, 2.0], [0.3, 2.0], 50, -50); nefes(p, t); insanCiz(g, KC, p, t); const A = elYeri(p, p.elA), B = elYeri(p, p.elB), X = (A[0] + B[0]) / 2, Y = (A[1] + B[1]) / 2; mumD(g, X, Y + 26, 1.0, t, f); elCiz(g, KC, 176 * KC.cocuk, [X - 24, Y + 4], -1, 'yumruk', t, 0.3); elCiz(g, KC, 176 * KC.cocuk, [X + 24, Y + 4], 1, 'yumruk', t, -0.3); }, KND);
  }, { gece: 1, ton: 0.2, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // "Yalnız bana iman nasip oldu. Allah bunu sevdiğine verir."
  plan(43.8, 47.9, (u, t) => kamYol(t, [[43.4, 540, 1080, 1.1], [48.3, 540, 1010, 1.0]]), (ctx, t) => {
    const a = gc(t, 44.0, 45.6); safak(ctx, t); nurDus(ctx, 540, 1640, 240, 0.9 * a); isikli(ctx, g => { golge(g, 540, 1634, 230, 0.36); const p = cokmus(540, 1630, 138, t, 1.3, KC.cocuk); yuz(p, t > 46.6 ? 'mutlu' : 'acik', [0, -0.75], 0.9, 0, 0.8); p.basEgim = 2 * Math.sin(t * 1.2); avuc(p, gc(t, 43.9, 44.7)); nefes(p, t); insanCiz(g, KC, p, t); }, NUR); isiltilar(ctx, 540, 1640, 760, 1200, t, a, 36, 8);
  }, { ton: 0.1, gec: { tip: 'isik', s: 1.1, p: [540, 760], o: 0.4 }, on: BHR }),
  // "Beni size emanet ettiler,"  (ikinci sebep)
  plan(47.9, 49.64, (u, t) => kamYol(t, [[47.5, 540, 1040, 1.04], [50, 540, 1050, 1.12]]), (ctx, t) => {
    bulanikSahne(ctx, 'avS', g => avluSabit(g), 6, 540, 1020, 1.05, t, '#ffe9bd', 10); isikli(ctx, g => { golge(g, 620, 1640, 180, 0.4); const p = dur(600, 1636, 112, t, 0.8); yuz(p, 'acik', [-0.5, 0.2], 0.6, 0, 0.5); p.don = -0.2; p.basEgim = -4; el(p, [kar(-1.12, -1.75, gc(t, 48.0, 48.6)), kar(2.92, 1.9, gc(t, 48.0, 48.6))], [1.12, 2.92], kar(6, -40, gc(t, 48.0, 48.6)), -6); nefes(p, t); insanCiz(g, KARAKTER.kisi3, p, t); const q = dur(770, 1660, 112, t, 1.3, KC.cocuk); golge(g, 770, 1664, 120, 0.4); yuz(q, 'acik', [-0.7, -0.5], 0.9, 0, 0.5); q.don = -0.24; q.basEgim = -6; el(q, [-0.3, 1.9], [0.34, 1.75], 42, -46); nefes(q, t); insanCiz(g, KC, q, t); const k = gc(t, 48.4, 49.0); omuzdan(g, 200, 2240, 158, t, { egim: 3, basEgim: 6, elA: [-1.2, 2.6], elB: [kar(1.2, 1.9, k), kar(2.6, 1.7, k)], elAcik: 40 }); }, GUN);
  }, { ton: 0.26, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // "elinizde yetişiyorum."
  plan(49.64, 50.96, KM(540, 1060, 1.06, 960, { zoom: 0.06 }), (ctx, t) => {
    evOdaS(ctx, t, 0); isikli(ctx, g => { golge(g, 700, 1560, 200, 0.4); const p = cokmus(700, 1590, 118, t, 1.3, KC.cocuk); yuz(p, 'acik', [-0.1, 0.85], 0.6, 0, 0.8); p.basEgim = 3 + 2 * Math.sin(t * 2); el(p, [-0.5, 1.9], [0.5, 1.9], 30, -30); nefes(p, t); insanCiz(g, KC, p, t); rahleCiz(g, 700, 1604, 1.0); kitapAcik(g, 700, 1440, 1.0, t); arkaOtur(g, HB, 300, 1780, 128, t, { egim: 4, basEgim: 7, elA: [-1.3, 2.3], elB: [1.8, 1.7], elAcik: 40 }); }, GUN);
  }, { ton: 0.26, gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // "Allah sevdiğini sevdiğiyle tanıştırır."
  plan(50.96, 53.55, (u, t) => kamYol(t, [[50.5, 560, 900, 1.16], [53.9, 560, 760, 1.02]]), (ctx, t) => {
    colKat(ctx, 'colGenis', colGenis, 1); samanyolu(ctx, t, 1); const a = yumusak(aralik(t, 50.9, 52.8)), X1 = kar(180, 540, a), X2 = kar(940, 580, a), Y = 520 - 120 * Math.sin(Math.PI * a * 0.5); sebepIsik(ctx, X1, Y, 26, 1, t); sebepIsik(ctx, X2, Y, 26, 1, t); isikHalesi(ctx, 560, Y, 420, 0.6 * gc(t, 52.4, 53.2)); isikli(ctx, g => { golge(g, 640, SIRT(640) + 16, 90, 0.4); omuzdan(g, 480, SIRT(480) + 14, 58, t, { egim: 0, basEgim: 4, elA: [-0.98, 2.95], elB: [0.98, 2.95] }); arkaKisi(g, KS, { x: 660, zemin: SIRT(660) + 14, R: 56, faz: 0, har: 0, egim: 0, basEgim: -4, elA: [-0.98, 2.95], elB: [0.98, 2.95] }, t); }, AY);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 0.9 }, on: YLD }),
  // "Gecenin şu saatinde"  (üçüncü sebep; bütün şehir karanlık, tek pencere ışıklı)
  plan(53.55, 55.3, (u, t) => kamYol(t, [[53.1, 540, 900, 1.0], [55.8, 545, 990, 1.14]]), (ctx, t) => { uykuSehri(ctx, t); for (const [x, y, s, a, i] of [[640, 560, 0.9, 0.4, 3], [60, 760, 0.8, 0.32, 5]]) bulut(ctx, x + 9 * (t - 53), y, s, a, i, '#8d8fc0', '#4a4d80'); }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 1.0 }, on: YLD }),
  // "herkes uykudayken,"
  plan(55.3, 56.95, KM(490, 1410, 1.2, 1060, { zoom: 0.05 }), (ctx, t) => {
    evOdaS(ctx, t, 1); isikli(ctx, g => { yatan(g, Object.assign({}, KARAKTER.kisi1, { omuz: 0.72 }), 210, 1330, 62, t, '#4f6f7a', '#e8d6a8'); yatan(g, KARAKTER.yolcuCocuk, 330, 1590, 64, t, '#8f5a3a', '#e2bd62'); }, AY); ctx.save(); for (let i = 0; i < 6; i++) { const v = (t * 0.32 + i * 0.37) % 1, X = (i % 2 ? 320 : 440) + 26 * Math.sin(v * 7 + i), Y = (i % 2 ? 1230 : 1490) - 190 * v; ctx.globalAlpha = 0.5 * Math.sin(Math.PI * v); hale(ctx, X, Y, 16 + 12 * v, '#dfe6ff', 0.8); } ctx.restore();
  }, { gece: 1, ton: 0.14, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // "beni huzurunda duada tutuyor; ancak sevdiğine yapar."
  plan(56.95, 60.0, (u, t) => kamYol(t, [[56.5, 600, 1080, 1.22], [60.4, 540, 1050, 1.06]]), (ctx, t) => {
    const a = gc(t, 57.2, 58.6); kizOda(ctx, t, 0.5 + 0.3 * a); nurDus(ctx, 690, 1640, 230, 0.5 + 0.6 * a); isikli(ctx, g => { serili(g, 690, 1610, 300); kizDiz(g, 690, 1600, 114, t, 1.3, p => { yuz(p, 'kapali', [0, 0], 0.9, 0, 0.6); p.basEgim = 1.5 * Math.sin(t * 1.1); avuc(p, 1); }); omuzdan(g, 200, 2150, 146, t, { egim: 3, basEgim: 9, elA: [-1.2, 2.6], elB: [0.5, 1.7] }); }, AY); isiltilar(ctx, 690, 1600, 620, 1200, t, 0.5 + 0.5 * a, 32, 10);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 1.0 }, on: YLD }),
  // kapanış: yıldızlı gecede kız, eli kalbinde
  plan(60.0, 66.2, (u, t) => kamYol(t, [[59.6, 560, 900, 1.0], [66.4, 560, 880, 1.04]]), (ctx, t) => {
    colKat(ctx, 'colGenis', colGenis, 1); samanyolu(ctx, t, 1); isikHalesi(ctx, 560, 1240, 480, 0.4); isikli(ctx, g => { const z = 1640; golge(g, 560, z + 6, 170, 0.4); const p = dur(560, z, 118, t, 1.3, KS.cocuk); yuz(p, Math.sin(t * 0.9) > -0.3 ? 'mutlu' : 'acik', [0, 0], 0.7, 0, 0.9); p.basEgim = 3 + 1.6 * Math.sin(t * 1.3); el(p, [-0.24, 1.74], [0.98, 2.8], 62, -6); nefes(p, t); insanCiz(g, KS, p, t); }, AY); isiltilar(ctx, 560, 1640, 900, 900, t, 0.6, 24, 3);
  }, { gece: 1, ton: 0.06, gec: { tip: 'isik', s: 1.1, p: [540, 760], o: 0.35 }, on: YLD }),
];


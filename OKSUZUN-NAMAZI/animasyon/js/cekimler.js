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
  for (const [m, boy] of B.satir) { ctx.font = `800 ${boy}px ${YAZI_TIPI}`; ctx.strokeStyle = B.acik ? 'rgba(38,24,34,0.72)' : 'rgba(250,234,196,0.88)'; ctx.lineWidth = boy * 0.11; ctx.strokeText(m, 0, y); ctx.fillStyle = B.acik ? '#fbeec8' : '#55301c'; ctx.fillText(m, 0, y); y += boy * 0.94; }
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
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const BASLIK = { satir: [['Bir Öksüzün', 128], ['Namazı', 176]], y: 330, son: 2.9, acik: 1 };
const KAP = { t0: 81.2, y: 236, satir: [['O’nu özleyen kalpler', 106], ['burada buluşuyor', 112]], ren: ['#4f9a78', '#2f7257', '#1b4d3b'], gece: false, el: 'kisi1' };

// Anlatıcı görünmez. Peygamber Efendimiz (s.a.v.) hiçbir şekilde tasvir edilmez: yalnız perdenin ardındaki nur görünür.
// Melekler gümüşî ışıktır; Hulefâ-yi Râşidîn yalnız arkadan görünür. Ağız yalnız "Odayı boşaltın" sözünde oynar.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);
const Q0 = KARAKTER, S1 = Q0.sahabi1, S2 = Q0.sahabi2, S3 = Q0.sahabi3, S4 = Q0.sahabi4, GE = Q0.genc, N1 = Q0.kisi1, N2 = Q0.kisi2, N3 = Q0.kisi3, N4 = Q0.kisi4, KDN = Q0.kisiKadin;
const boyaK = (K, renk, isik, bas) => Object.assign({}, K, { ust: Object.assign({}, K.ust, { renk, isik }), alt: renk, sac: Object.assign({}, K.sac, bas ? { renk: bas[0], golge: bas[1], koyu: bas[1] } : {}) });
const EBK = boyaK(S4, '#e2d6ba', '#f2e9d2', ['#fbf6e8', '#d8caa6']), OMR = boyaK(S3, '#6b5a48', '#84715c', ['#efe5cb', '#c6b58e']), OSM = boyaK(S1, '#8c5f4c', '#a67763', ['#f6eeda', '#d2c09a']), ALI = boyaK(S1, '#4d6a58', '#668470', ['#f9f3e2', '#d8c9a4']);
const K1 = boyaK(KDN, '#a8646a', '#c07f82', ['#f3e8d2', '#cdbb94']), K2 = boyaK(KDN, '#5f7a72', '#7b968c', ['#e6d8bc', '#bda985']), K3 = boyaK(KDN, '#8a7a5a', '#a59674', ['#f6eedc', '#d2c3a0']), K4 = boyaK(KDN, '#7a5a78', '#957492', ['#ecdfca', '#c2b08c']);
const ogl = (renk, isik, takke, golge, sac, deri) => Object.assign({}, Q0.ogul, { entari: true, salvar: false, kas: sac, sac: { tip: 'takke', renk: sac, takke, golge, boy: 1.24 }, ust: { tip: 'kaftan', renk, isik, ic: '#f3e8cd', cizgi: '#d9c79c', kusak: '#8b6a42', kusakKoyu: '#6c5030', sirma: '#c9a860' }, alt: renk }, deri || {});
const O1 = ogl('#8d7a52', '#a69368', '#f3e9d2', '#cbb98f', '#3a2417'), O2 = ogl('#5f7484', '#768c9c', '#e2cfa4', '#b59f70', '#24160d', { deri: '#c98f66', deriKoyu: '#ad7650', burun: '#bd8059', yanak: '#d9785f' }), O3 = ogl('#a4694a', '#bb8160', '#f7f0df', '#d0c096', '#5a3a22'), O4 = ogl('#6f8060', '#87987a', '#ead9b4', '#bda878', '#2c1c12', { deri: '#dba47a', deriKoyu: '#bf8a62', burun: '#cf966c', yanak: '#dd8068' });
const kzc = (renk, isik, ort, koyu, deri) => Object.assign({}, Q0.kizKucuk, { orgu: false, sac: { tip: 'basortu', renk: ort, koyu }, ust: Object.assign({}, Q0.kizKucuk.ust, { renk, isik }), alt: renk }, deri || {});
const G1 = kzc('#c27a70', '#d6948a', '#f8eedc', '#d6c4a2'), G2 = kzc('#6d8f8a', '#88a8a2', '#f1e2c8', '#cdb890', { deri: '#d59f74', deriKoyu: '#b98158', burun: '#c98f66', yanak: '#d8785e' }), G3 = kzc('#b8934e', '#cfae6c', '#fbf4e4', '#dccba8'), G4 = kzc('#8a6a8c', '#a485a6', '#f3e6d0', '#cfba96', { deri: '#e4b48a', deriKoyu: '#c9946a', burun: '#d8a27a' });
const YET = kzc('#bba67e', '#d0bd98', '#f6ecd4', '#cdb98e', { deri: '#7c4e35', deriKoyu: '#613a26', burun: '#6f4530', yanak: '#a9574a', kas: '#1c110b', iris: '#2f1a0e' });
const GCE = { sol: true, a: 0.16, b: 0.20, isik: '#ffd890', golge: '#2a2450' }, NURO = { sol: true, a: 0.14, b: 0.14, isik: '#ffe6ac', golge: '#3a2a40' };
const TOZ = (ctx, t) => havadaToz(ctx, t, 32, 0.7, '#ffe6ac');
// arkadan saf tutan kişi
const saf = (g, K, x, z, R, t, f = 0, o = {}) => { golge(g, x, z + 4, R * 1.8 * (K.cocuk || 1), 0.36); return arkaKisi(g, K, Object.assign({ x, zemin: z, R, faz: 0, har: 0, egim: 0.4 * Math.sin(t * 0.8 + f), basEgim: 1.4 * Math.sin(t * 0.6 + f), bagli: true }, o), t); };
const yanYuru = (g, K, x, z, R, yon, t, v) => yuruyen(g, K, x, z, R, t, { yon, v, har: 0.6, egim: 1, basEgim: 5, elOn: [1.0, 1.85], elArka: [0.9, 1.95], bak: [0.5, 0.4] });
const giren = (g, K, x, z, R, yon, t, ta, v, f) => { const k = aralik(t, ta - 0.02, ta + 0.26); if (k < 1) gorun(g, 1 - k, c => yanYuru(c, K, x - yon * v * Math.max(0, ta - t), z, R, yon, t, v)); if (k > 0) gorun(g, k, c => saf(c, K, x, z, R, t, f)); };
const cikan = (g, K, x, z, R, yon, t, t0, v, f) => { const k = aralik(t, t0 - 0.24, t0 + 0.02); if (k < 1) gorun(g, 1 - k, c => saf(c, K, x, z, R, t, f)); if (k > 0) gorun(g, k, c => yanYuru(c, K, x + yon * v * Math.max(0, t - t0), z, R, yon, t, v)); };
// yüzü bize dönük, el bağlamış cemaat (yakın plan)
const onSaf = (g, K, x, y, R, t, f, o = {}) => { const p = bust(x, y, R, t, f, K.cocuk || 1); yuz(p, o.goz || 'kapali', o.bak || [0, 0.4], o.yuk === undefined ? 0.75 : o.yuk, 0, o.gulum || 0); p.basEgim = (o.egim || 0) + 1.2 * Math.sin(t * 0.7 + f); el(p, o.elA || [-0.28, 1.5], o.elB || [0.3, 1.62], 40, -48); nefes(p, t); insanCiz(g, K, p, t); return p; };
const odaBul = (ctx, t, px = 11, hx = 420, z = 1.35) => { bulanikSahne(ctx, 'mo_' + px + hx, g => medineOda(g, 0), px, hx, 900, z, t, '#ffe6a8', 12); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1700, 1100, '#ffd98a', 0.35 + 0.03 * Math.sin(t * 1.4)); ctx.restore(); };

const CEKIMLER = [
  // "İki buçuk gün cenaze namazı kılındı Hz. Muhammed'e (s.a.v.)."  (gün döner, gece olur; kapıdaki sıra bitmez)
  plan(0, 3.95, (u, t) => kamYol(t, [[-0.4, 540, 940, 1.0], [4.4, 570, 1080, 1.16]]), (ctx, t) => {
    const n = 0.5 + 0.5 * Math.cos(5 * Math.PI * yumusak(aralik(t, 0.2, 3.7))); medine(ctx, t, n); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 625, 1330, 330, '#ffe3a4', 0.55 - 0.25 * n); hale(ctx, 625, 1340, 140, '#fff3cc', 0.6 - 0.2 * n); ctx.restore();
    const L = [EBK, K1, S3, S2, K2, GE, S4, K3, N1, S1, K4, N4, N2, K1]; isikli(ctx, g => { for (let i = 0; i < 13; i++) { const q = Math.pow((i + 1 - (t * 0.5) % 1) / 12, 1.25), y = kar(1424, 1900, q), R = kar(17, 58, q), x = kar(612, 470, q) + 250 * Math.sin(q * 5.6) * Math.pow(q, 0.8), a = aralik(q, 0.0, 0.05); gorun(g, a, c => { golge(c, x, y + 3, R * 1.8, 0.3); arkaKisi(c, L[(i + Math.floor(t * 0.5)) % 14], { x, zemin: y, R, faz: t * 4 + i * 1.7, har: 0.4, egim: 0, basEgim: 1.5 * Math.sin(t + i) }, t); }); } }, { sol: n > 0.5, a: 0.10 + 0.1 * n, b: 0.14 + 0.24 * (1 - n), isik: n > 0.5 ? '#ffe8b0' : '#ffd890', golge: '#1e1c48' });
  }, { ton: 0.1, on: TOZ }),
  // "Çarşamba gecesi gömüldü Resûlullah, namaz biterken."
  plan(3.95, 7.98, KM(540, 1040, 1.16, 960, { zoom: -0.10, dy: -50 }), (ctx, t) => {
    evDis(ctx, t, { ac: 0.95, pen: 0.95, alt: 0.6 }); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(16px)'; const k = gc(t, 4.6, 7.2); for (let i = 0; i < 7; i++) { const a = 0.11 + 0.03 * Math.sin(t * 0.9 + i), x = 540 + (i - 3) * 40, X = 540 + (i - 3) * 210, g = ctx.createLinearGradient(0, -700, 0, 640); g.addColorStop(0, 'rgba(255,238,190,0)'); g.addColorStop(1, `rgba(255,238,190,${a * 1.7 * k})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 20, 640); ctx.lineTo(x + 20, 640); ctx.lineTo(X + 70, -700); ctx.lineTo(X - 70, -700); ctx.closePath(); ctx.fill(); } ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1100, 380, '#ffe2a0', 0.5); ctx.restore();
    isikli(ctx, g => { [[S3, 96, 1560, 84, 0], [S4, 278, 1590, 90, 1], [S1, 806, 1590, 90, 2], [GE, 984, 1560, 84, 3]].forEach(([K, x, z, R, f]) => saf(g, K, x, z, R, t, f, { basEgim: (x < 540 ? 4 : -4) + 1.2 * Math.sin(t * 0.7 + f) })); }, GCE);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 1.0 }, on: TOZ }),
  // "İlk Hz. Cebrail kıldı Hz. Muhammed'in cenaze namazını."
  plan(7.98, 12.34, (u, t) => kamYol(t, [[7.4, 540, 900, 1.0], [10.2, 540, 960, 1.04], [12.9, 540, 980, 1.16]]), (ctx, t) => {
    const u = gc(t, 8.0, 9.7); naasOda(ctx, t, { n: 0.8 + 0.3 * gc(t, 9.4, 10.8), vakit: 0 }); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(20px)'; ctx.fillStyle = gradD(ctx, -200, 1500, [[0, `rgba(220,232,255,${0.42 * u})`], [1, 'rgba(220,232,255,0)']]); ctx.beginPath(); ctx.moveTo(480, -200); ctx.lineTo(600, -200); ctx.lineTo(700, 1540); ctx.lineTo(380, 1540); ctx.closePath(); ctx.fill(); ctx.restore(); esikNur(ctx, 540, kar(560, 1548, u), kar(300, 640, u), 0.96 * gc(t, 7.8, 8.6), t);
  }, { gece: 1, ton: 0.1, gec: { tip: 'iceri', s: 1.1, p: [540, 1080], g: 0.8 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.8, '#eef3ff') }),
  // "Çünkü Peygamber Efendimiz vefat ettiğinde,"
  plan(12.34, 16.14, KM(540, 960, 1.02, 960, { zoom: 0.06, dy: 14 }), (ctx, t) => {
    mescidBulanik(ctx, t, 7, 540, 1.3, 0); ctx.fillStyle = 'rgba(30,26,60,0.28)'; ctx.fillRect(-400, -300, 1900, 2500); asmaKandil(ctx, 540, 470, 1.1, 1, t);
    isikli(ctx, g => { for (const [K, x, y, R, f, d] of [[GE, 330, 640, 98, 2.6, 0.5], [S3, 752, 630, 100, 1.1, -0.5]]) { const p = bust(x, y, R, t, f); yuz(p, 'acik', [d, 0.7], 0.95, 0, -0.25); p.don = d * 0.5; p.basEgim = 5 * d + 2 * Math.sin(t * 0.7 + f); el(p, [-0.35, 1.9], [0.35, 1.9], 46, -46); nefes(p, t); insanCiz(g, K, p, t); }
      const a = onSaf(g, S1, 206, 910, 130, t, 0.4, { goz: 'acik', bak: [0.5, 0.7], yuk: 1, gulum: -0.25, egim: 7 }), b = onSaf(g, S4, 872, 916, 132, t, 1.9, { goz: 'acik', bak: [-0.5, 0.7], yuk: 1, gulum: -0.25, egim: -7 }), c = onSaf(g, S2, 540, 852, 142, t, 3.1, { goz: t > 14.6 ? 'kapali' : 'acik', bak: [0, 0.7], yuk: 1.05, gulum: -0.2, egim: 0 }); gozYasi(g, S2, c, 1, (t - 13.4) / 1.6, 1); gozYasi(g, S1, a, 1, (t - 14.0) / 1.6, 1); gozYasi(g, S4, b, -1, (t - 14.4) / 1.6, 1); }, { sol: true, a: 0.18, b: 0.22, golge: '#2a2450' });
  }, { gece: 1, ton: 0.16, gec: { tip: 'sis', s: 1.1 }, on: TOZ }),
  // "'Odayı boşaltın' dediler."
  plan(16.14, 18.95, KM(540, 960, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    naasBulanik(ctx, t, 9, 540, 900, 1.12, 1); const k = gc(t, 16.1, 16.8) * (1 - gc(t, 18.1, 18.8)); isikli(ctx, g => {
      const a = bust(196, 860, 124, t, 1.4); yuz(a, 'acik', [0.9, 0.1], 0.8, 0, -0.1); a.don = 0.45; a.basEgim = 3 + 5 * gc(t, 17.9, 18.4); el(a, [-0.35, 1.8], [0.35, 1.8], 46, -46); nefes(a, t); insanCiz(g, N3, a, t); const b = bust(884, 866, 124, t, 2.2); yuz(b, 'acik', [-0.9, 0.1], 0.8, 0, -0.1); b.don = -0.45; b.basEgim = -3 - 5 * gc(t, 18.0, 18.5); el(b, [-0.35, 1.8], [0.35, 1.8], 46, -46); nefes(b, t); insanCiz(g, N1, b, t);
      const p = bust(540, 800, 150, t, 0.4); yuz(p, 'acik', [0.2, 0.1], 0.9, 0, 0); p.agiz = soz(t, [[16.18, 17.24], [17.32, 17.88]], p.agiz); p.basEgim = 3 * Math.sin(t * 1.1); el(p, [kar(-0.4, -1.05, k), kar(1.8, 1.05, k)], [kar(0.4, 1.05, k), kar(1.8, 1.05, k)], kar(46, -34, k), kar(-46, 34, k)); nefes(p, t); insanCiz(g, N2, p, t); }, GCE);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // "Odayı boşalttılar."
  plan(18.95, 21.56, (u, t) => kamYol(t, [[18.4, 540, 1040, 1.14], [22.0, 540, 960, 1.0]]), (ctx, t) => {
    naasOda(ctx, t, { n: 0.85 + 0.15 * gc(t, 20.6, 21.6) }); isikli(ctx, g => { [[S3, 414, -1, 19.5, 0], [GE, 666, 1, 19.65, 1], [N1, 226, -1, 19.05, 2], [S4, 854, 1, 19.15, 3]].forEach(([K, x, yon, t0, f]) => cikan(g, K, x, 1580, 90, yon, t, t0, 290, f)); }, GCE);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // "Dört büyük melek girdi Hz. Muhammed'in cenazesinin bulunduğu odaya."
  plan(21.56, 26.78, (u, t) => kamYol(t, [[21.0, 540, 120, 1.0], [24.4, 540, 860, 1.0], [27.2, 540, 1080, 1.22]]), (ctx, t) => {
    const ac = gc(t, 24.6, 25.4); evDis(ctx, t, { ac: 0.95 * ac, alt: 0.7 * (1 - ac), pen: 0.95 }); if (ac > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1100, 360, '#ffe2a0', 0.5 * ac); ctx.restore(); }
    for (let i = 0; i < 4; i++) { const u = gc(t, 21.3 + i * 0.28, 24.3 + i * 0.2), w = gc(t, 25.0 + i * 0.26, 26.1 + i * 0.26), x = kar(kar(540 + (i - 1.5) * 330, 540 + (i - 1.5) * 200, u), 540, w), y = kar(kar(-420 - i * 130, 560 + 60 * Math.abs(i - 1.5), u), 1340, w) + 9 * Math.sin(t * 1.3 + i * 1.7), h = kar(kar(260, 400, u), 330, w); esikNur(ctx, x, y, h, 0.95 * (1 - aralik(w, 0.72, 1)), t + i, 0); }
  }, { gece: 1, ton: 0.08, gec: { tip: 'sis', s: 1.1 }, on: (ctx, t) => havadaToz(ctx, t, 36, 0.8, '#eef3ff') }),
  // "Melekler, Resûlullah'ın cenaze namazını kıldılar."
  plan(26.78, 30.92, (u, t) => kamYol(t, [[26.2, 540, 1040, 1.16], [31.4, 540, 940, 1.0]]), (ctx, t) => {
    naasOda(ctx, t, { n: 1.02 + 0.10 * Math.sin(t * 1.2) }); [[172, 1560], [412, 1590], [668, 1590], [908, 1560]].forEach(([x, z], i) => esikNur(ctx, x + (x - 540) * 0.06, z - 20, 720, 0.74 * gc(t, 26.3 + i * 0.12, 27.2 + i * 0.12), t + i * 1.4, 0));
  }, { gece: 1, ton: 0.08, gec: { tip: 'isik', s: 1.2, p: [540, 1000] }, on: (ctx, t) => havadaToz(ctx, t, 44, 0.9, '#f2f4ff') }),
  // "Onlar çıktıktan sonra Hz. Ebu Bekir girdi."
  plan(30.92, 34.98, (u, t) => kamYol(t, [[30.4, 540, 980, 1.08], [32.4, 540, 800, 1.0], [35.4, 540, 1090, 1.26]]), (ctx, t) => {
    evDis(ctx, t, { ac: 0.95, pen: 0.95, alt: 0.4 }); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1100, 360, '#ffe2a0', 0.5); ctx.restore(); for (let i = 0; i < 4; i++) { const u = gc(t, 30.7 + i * 0.22, 32.7 + i * 0.22); if (u < 1) esikNur(ctx, 540 + (i - 1.5) * 230 * u, kar(1330, -320, u), kar(330, 420, u), 0.95 * aralik(u, 0, 0.12) * (1 - aralik(u, 0.8, 1)), t + i, 0); }
    const q = yumusak(aralik(t, 32.2, 34.8)), z = kar(1820, 1398, q), R = kar(118, 66, q); isikli(ctx, g => gorun(g, aralik(t, 31.9, 32.5) * (1 - aralik(t, 34.45, 34.95)), c => saf(c, EBK, 540, z, R, t, 0, { bagli: false, faz: t * 5, har: 0.6, elA: [-1.1, 2.6], elB: [1.1, 2.6] })), GCE);
  }, { gece: 1, ton: 0.1, gec: { tip: 'disari', s: 1.1, p: [540, 1060], g: 0.6 }, on: TOZ }),
  // "Hz. Ömer, Hz. Osman, Hz. Ali, büyüklerimiz."
  plan(34.98, 39.52, (u, t) => kamYol(t, [[34.5, 470, 1060, 1.12], [37.8, 540, 1030, 1.06], [40.0, 540, 990, 1.0]]), (ctx, t) => {
    naasOda(ctx, t, { n: 0.95, vakit: 0.1 }); isikli(ctx, g => { saf(g, EBK, 238, 1580, 90, t, 0); for (const [K, x, t0, f] of [[OMR, 440, 34.7, 1], [OSM, 642, 35.95, 2], [ALI, 844, 37.2, 3]]) { const q = gc(t, t0, t0 + 1.2); if (q <= 0) continue; saf(g, K, kar(x + (x - 540) * 0.5, x, q), kar(2700, 1580, q), kar(170, 90, q), t, f, q < 1 ? { bagli: q > 0.9, faz: t * 6, har: 0.7 * (1 - q), elA: [-1.1, 2.6], elB: [1.1, 2.6] } : {}); } for (const [K, x, yon, f] of [[S2, 44, 1, 4], [N4, 1040, -1, 5]]) giren(g, K, x, 1620, 94, yon, t, 38.9, 300, f); }, NURO);
  }, { gece: 1, ton: 0.1, gec: { tip: 'iceri', s: 1.0, p: [540, 1080], g: 0.8 }, on: TOZ }),
  // "Erkekler bitti, kadınlar kıldılar"  (safak sökerken saflar değişir)
  plan(39.52, 42.52, KM(540, 1000, 1.05, 960, { zoom: 0.03 }), (ctx, t) => {
    naasOda(ctx, t, { n: 0.9, vakit: 0.5 }); isikli(ctx, g => { [[GE, 180], [N3, 420], [S1, 660], [S4, 900]].forEach(([K, x], i) => cikan(g, K, x, 1580, 90, 1, t, 39.75 + (3 - i) * 0.12, 430, i)); [[K1, 180], [K2, 420], [K3, 660], [K4, 900]].forEach(([K, x], i) => giren(g, K, x, 1584, 86, 1, t, 42.1 - (3 - i) * 0.16, 430, i)); }, NURO);
  }, { ton: 0.14, gec: { tip: 'sis', s: 1.0 }, on: TOZ }),
  // "Peygamber'in cenaze namazını."
  plan(42.52, 45.0, KM(540, 960, 1.02, 960, { zoom: 0.06 }), (ctx, t) => {
    odaBul(ctx, t); isikli(ctx, g => { onSaf(g, K3, 212, 800, 128, t, 1.2, { egim: 4 }); const b = onSaf(g, K2, 872, 804, 128, t, 2.4, { egim: -4 }), p = onSaf(g, K1, 540, 850, 152, t, 0.4, { egim: 2, gulum: 0.1 }); gozYasi(g, K1, p, 1, (t - 42.9) / 1.6, 1); gozYasi(g, K2, b, -1, (t - 43.6) / 1.6, 1); }, NURO);
  }, { ton: 0.16, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // "Kadınlar bitti, çocuklar kıldılar."
  plan(45.0, 49.0, (u, t) => kamYol(t, [[44.5, 540, 1000, 1.03], [47.0, 540, 1010, 1.04], [49.5, 540, 1130, 1.22]]), (ctx, t) => {
    naasOda(ctx, t, { n: 0.85, vakit: 1 }); isikli(ctx, g => { [[K1, 180], [K2, 420], [K3, 660], [K4, 900]].forEach(([K, x], i) => cikan(g, K, x, 1584, 86, 1, t, 45.15 + (3 - i) * 0.14, 400, i)); [[O1, 246], [O2, 446], [O3, 640], [O4, 836]].forEach(([K, x], i) => giren(g, K, x, 1580, 96, 1, t, 47.9 - (3 - i) * 0.16, 330, i)); }, Object.assign({}, NURO, { b: 0.1 }));
  }, { ton: 0.14, gec: { tip: 'isik', s: 1.1, p: [540, 900] }, on: TOZ }),
  // "Oğlan çocukları bitti,"
  plan(49.0, 50.84, KM(540, 980, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    odaBul(ctx, t, 11, 420, 1.35); const k = gc(t, 49.5, 50.1); isikli(ctx, g => { golge(g, 190, 1624, 200, 0.3); golge(g, 890, 1624, 200, 0.3); golge(g, 540, 1700, 240, 0.3); onSaf(g, O4, 190, 945, 144, t, 1.6, { goz: k > 0.5 ? 'acik' : 'kapali', bak: [0.4, -0.2], egim: 4, gulum: 0.2 }); onSaf(g, O2, 890, 945, 144, t, 2.6, { goz: k > 0.5 ? 'acik' : 'kapali', bak: [-0.4, -0.2], egim: -4, gulum: 0.2 }); const p = onSaf(g, O1, 540, 900, 170, t, 0.4, { goz: k > 0.5 ? 'acik' : 'kapali', bak: [0, -0.4], yuk: 0.9, gulum: 0.15, egim: 2, elA: [kar(-0.28, -0.75, k), kar(1.5, 2.1, k)], elB: [kar(0.3, 0.75, k), kar(1.62, 2.1, k)] }); gozYasi(g, O1, p, 1, (t - 49.4) / 1.5, 1); }, NURO);
  }, { ton: 0.16, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // "kız çocukları kılmaya başladı."
  plan(50.84, 53.08, KM(540, 1100, 1.16, 960, { zoom: 0.06 }), (ctx, t) => {
    naasOda(ctx, t, { n: 0.92, vakit: 0.8 }); const k = gc(t, 50.7, 51.4) * (1 - gc(t, 51.9, 52.4)); isikli(ctx, g => { [[G1, 236], [G2, 440], [G3, 644], [G4, 846]].forEach(([K, x], i) => saf(g, K, x, 1580, 96, t, i, k > 0.03 ? { bagli: false, elA: [kar(-0.5, -1.5, k), kar(1.8, -0.35, k)], elB: [kar(0.5, 1.5, k), kar(1.8, -0.35, k)], elAcik: k > 0.4 ? 6 : 0 } : {})); }, NURO);
  }, { ton: 0.14, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // "Kız çocukları bitti."  (akşam: el ele evlerine dönerler)
  plan(53.08, 55.12, KM(560, 1060, 1.12, 960, { zoom: 0.05, dx: -20 }), (ctx, t) => {
    medine(ctx, t, 0.42); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 625, 1330, 330, '#ffe3a4', 0.5); ctx.restore(); isikli(ctx, g => { [[G4, 0], [G3, 150], [G2, 296], [G1, 440]].forEach(([K, d], i) => yuruyen(g, K, 420 + d - 74 * (t - 53), 1600 + (i % 2) * 10, 92, t + i * 0.3, { yon: -1, v: 74, har: 0.55, basEgim: 3, elOn: [1.0, 2.0], elArka: [-0.7, 2.1], bak: [0.5, 0.2] })); }, { sol: true, a: 0.2, b: 0.22, isik: '#ffcf98', golge: '#2a2450' });
  }, { ton: 0.12, gec: { tip: 'disari', s: 1.0, p: [540, 1060], g: 0.6 }, on: TOZ }),
  // "Hz. Muhammed tam defnedilecek,"
  plan(55.12, 58.82, KM(540, 980, 1.0, 960, { zoom: 0.09, dy: 30 }), (ctx, t) => {
    naasOda(ctx, t, { n: 0.9 + 0.08 * Math.sin(t * 1.3) }); isikli(ctx, g => { for (const [K, x, yon, R, z, f] of [[S3, 84, 1, 88, 1560, 0], [N1, 966, -1, 88, 1560, 1], [S4, 262, 1, 94, 1620, 2], [S2, 812, -1, 94, 1620, 3]]) { golge(g, x, z + 4, R * 1.8, 0.36); yanKisi(g, K, { x, zemin: z, R, yon, faz: 0.5, har: 0, egim: 2 + 0.4 * Math.sin(t + f), basEgim: 11 + 1.5 * Math.sin(t * 0.8 + f), elOn: [1.05, 1.75], elArka: [0.95, 1.9], bak: [0.3, 0.9], agizG: -0.1 }, t); } }, GCE);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 1.0 }, on: TOZ }),
  // "siyahî, küçük bir kız geldi."
  plan(58.82, 62.32, (u, t) => kamYol(t, [[58.2, 300, 1130, 1.36], [62.8, 470, 1090, 1.26]]), (ctx, t) => {
    evDis(ctx, t, { ac: 0.95, pen: 0.95, alt: 0.4 }); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1100, 380, '#ffe2a0', 0.55); ctx.translate(500, 1400); ctx.scale(1, 0.24); hale(ctx, 0, 0, 420, '#ffe2a0', 0.5); ctx.restore(); isikli(ctx, g => yuruyen(g, YET, 60 + 104 * (t - 58.5), 1462, 92, t, { yon: 1, v: 104, har: 0.5, egim: 1, basEgim: 2, elOn: [1.05, 1.7], elArka: [0.95, 1.85], bak: [0.6, -0.1] }), { sol: false, a: 0.22, b: 0.22, isik: '#ffdf9c', golge: '#1e1c48' });
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 1.0 }, on: TOZ }),
  // "Küçük bir kız, yetim."
  plan(62.32, 65.06, KM(540, 940, 1.02, 960, { zoom: 0.08 }), (ctx, t) => {
    naasBulanik(ctx, t, 13, 540, 860, 1.3, 1); ctx.fillStyle = 'rgba(34,24,50,0.22)'; ctx.fillRect(-400, -300, 1900, 2500); const k = gc(t, 62.7, 63.5); isikli(ctx, g => { const K = Object.assign({}, YET, { islak: 0.9 }), p = bust(540, 800, 216, t, 0.4, YET.cocuk); yuz(p, 'genis', [0.1, kar(0.5, -0.5, k)], 1, 0, 0.12); p.basEgim = 4 - 3 * k + 1.2 * Math.sin(t * 0.9); el(p, [-0.24, 1.5], [0.24, 1.6], 44, -48); nefes(p, t); insanCiz(g, K, p, t); gozYasi(g, K, p, 1, (t - 63.4) / 1.6, 1); }, NURO);
  }, { gece: 1, ton: 0.14, gec: { tip: 'iceri', s: 1.0, p: [540, 900], g: 0.7 }, on: TOZ }),
  // "Bir öksüzün namazıyla gitmiştir Hz. Muhammed bu dünyadan."
  plan(65.06, 70.96, (u, t) => kamYol(t, [[64.5, 540, 1180, 1.42], [67.6, 540, 1080, 1.18], [71.4, 540, 900, 1.0]]), (ctx, t) => {
    const s = gc(t, 67.8, 70.4), k = gc(t, 65.0, 65.7) * (1 - gc(t, 66.2, 66.8)); naasOda(ctx, t, { n: 0.9 + 0.36 * s }); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(18px)'; for (let i = 0; i < 6; i++) { const X = 540 + (i - 2.5) * 96, a = 0.2 * s * (0.8 + 0.2 * Math.sin(t * 1.1 + i)); ctx.fillStyle = gradD(ctx, -260, 1400, [[0, `rgba(255,244,206,${a})`], [0.6, `rgba(255,240,196,${a})`], [1, 'rgba(255,240,196,0)']]); ctx.beginPath(); ctx.moveTo(X - 50, 1400); ctx.lineTo(X + 50, 1400); ctx.lineTo(540 + (X - 540) * 0.6 + 34, -260); ctx.lineTo(540 + (X - 540) * 0.6 - 34, -260); ctx.closePath(); ctx.fill(); } ctx.restore();
    isikli(ctx, g => { for (const [K, x, yon, R, z, f] of [[S3, 60, 1, 88, 1560, 0], [N1, 1020, -1, 88, 1560, 1]]) { golge(g, x, z + 4, R * 1.8, 0.36); yanKisi(g, K, { x, zemin: z, R, yon, faz: 0.5, har: 0, egim: 2, basEgim: 11 + 1.2 * Math.sin(t * 0.8 + f), elOn: [1.05, 1.75], elArka: [0.95, 1.9], bak: [0.3, 0.9], agizG: -0.1 }, t); } saf(g, YET, 540, 1580, 104, t, 0, k > 0.03 ? { bagli: false, elA: [kar(-0.5, -1.5, k), kar(1.8, -0.35, k)], elB: [kar(0.5, 1.5, k), kar(1.8, -0.35, k)], elAcik: k > 0.4 ? 6 : 0 } : {}); }, GCE);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = rastgele(29); for (let i = 0; i < 40; i++) { const v = (t * (0.07 + 0.07 * r()) + r()) % 1, X = 540 + (r() - 0.5) * 720, Y = 1480 - v * 1500; hale(ctx, X + 14 * Math.sin(t + i), Y, 7 + 9 * r(), '#fff2c8', 0.85 * s * Math.sin(v * Math.PI)); } ctx.restore();
  }, { gece: 1, ton: 0.08, gec: { tip: 'sis', s: 1.0 }, on: TOZ }),
  // "Babasız gelmiş,"  (gece şehrinde bir eve inen nur)
  plan(70.96, 73.0, (u, t) => kamYol(t, [[70.4, 540, 700, 1.0], [73.4, 560, 980, 1.14]]), (ctx, t) => {
    medine(ctx, t, 0.02); const u = gc(t, 70.7, 72.5), X = kar(420, 625, u), Y = kar(60, 1290, u); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 625, 1320, 480, '#ffe3a4', 0.75 * gc(t, 72.0, 72.9)); hale(ctx, 625, 1330, 200, '#fff3cc', 0.8 * gc(t, 72.0, 72.9)); for (let k = 9; k > 0; k--) { const v = Math.max(0, u - k * 0.022); hale(ctx, kar(420, 625, v), kar(60, 1290, v), 90 - 7 * k, '#fff0c0', 0.32); } ctx.restore(); parilti(ctx, X, Y, 74, 1 - 0.6 * gc(t, 72.4, 72.9), '#fff6d8'); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, X, Y, 190, '#fff2c8', 0.75); ctx.restore();
  }, { gece: 1, ton: 0.08, gec: { tip: 'isik', s: 1.3, p: [540, 760] }, on: TOZ }),
  // "öksüz doğmuş, büyümüş;"  (çölde bulutun gölgesinde ağır ağır ilerleyen nur)
  plan(73.0, 76.0, (u, t) => kamYol(t, [[72.4, 480, 1060, 1.06], [76.6, 900, 1060, 1.06]]), (ctx, t) => {
    yol(ctx, t); yolHurma(ctx, 0, t); const u = aralik(t, 72.4, 76.6), y = 1500 + 6 * Math.sin(t * 1.3), k = kar(0.62, 0.9, u), x = kar(330, 1130, u); ctx.save(); ctx.translate(x, y + 6); ctx.scale(1, 0.16); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, 420 * k, '#fff0bc', 0.9); ctx.restore(); nur(ctx, x, y - 260 * k, 260 * k, 0.95, t); bulut(ctx, x + 6, y - 800 * k, 0.85 * k, 0.95, 4, '#fffaf0', '#e4c9ae');
  }, { ton: 0.14, gec: { tip: 'sis', s: 1.1 }, on: TOZ }),
  // "bir öksüzün namazıdır son namaz."
  plan(76.0, 80.2, KM(540, 960, 1.0, 960, { zoom: 0.09, dy: -10 }), (ctx, t) => {
    naasBulanik(ctx, t, 13, 540, 860, 1.3, 1); const k = gc(t, 76.2, 77.2), s = gc(t, 78.3, 79.3); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 760, 760, '#ffe6ac', 0.3 + 0.35 * s); ctx.restore(); isikli(ctx, g => { const K = Object.assign({}, YET, { islak: 0.7 }), p = bust(540, 780, 206, t, 0.4, YET.cocuk); yuz(p, t > 77.6 ? 'kapali' : 'genis', [0, -0.7], 0.8, 0, kar(0.1, 0.7, s)); p.basEgim = 2 * Math.sin(t * 0.8); p.basY = -0.03 * k; el(p, [kar(-0.3, -0.62, k), kar(1.7, 1.18, k)], [kar(0.3, 0.62, k), kar(1.7, 1.18, k)], -10, 10); nefes(p, t); insanCiz(g, K, p, t); for (const q of [-1, 1]) elCiz(g, K, 206 * YET.cocuk, elYeri(p, q < 0 ? p.elA : p.elB, YET.cocuk), q, 'acik', t, derece(q * 10)); gozYasi(g, K, p, 1, (t - 77.2) / 1.7, 1); }, NURO);
    for (let i = 0; i < 14; i++) { const v = (t * 0.22 + i * 0.0714) % 1; parilti(ctx, 540 + 330 * Math.sin(i * 2.4), 1240 - 900 * v, 9 + (i % 4) * 5, 0.8 * s * Math.sin(v * Math.PI), '#fff0b8'); }
  }, { gece: 1, ton: 0.12, gec: { tip: 'isik', s: 1.2, p: [540, 860] }, on: TOZ }),
  // kapanış: şafakta yeşil kubbe, ziyarete gelen ümmet
  plan(80.2, 86.2, KM(560, 1000, 1.03, 960, { zoom: 0.05, dy: -20 }), (ctx, t) => {
    safak(ctx, t); const yy = -4 * (t - 80); isikli(ctx, g => { [[N1, 130, 60, 1370], [K2, 270, 58, 1380], [N4, 410, 60, 1366], [K3, 700, 58, 1370], [S3, 830, 60, 1378], [K4, 960, 58, 1368]].forEach(([K, x, R, z], i) => saf(g, K, x, z + yy, R, t, i, { bagli: false, faz: t * 4 + i, har: 0.3, elA: [-1.1, 2.6], elB: [1.1, 2.6] })); [[GE, 368, 84, 1600], [K1, 700, 80, 1596], [YET, 536, 88, 1604]].forEach(([K, x, R, z], i) => saf(g, K, x, z + yy, R, t, i, { bagli: false, faz: t * 4 + i * 2, har: 0.35, elA: K === YET ? [-1.5, 1.5] : K === K1 ? [-1.4, 2.5] : [-1.1, 2.6], elB: K === YET ? [1.5, 1.5] : K === GE ? [1.4, 2.5] : [1.1, 2.6] })); }, { sol: false, a: 0.18, b: 0.1, isik: '#fff0c4' });
    for (const [x, y, s, f] of [[200, 760, 0.6, 0], [300, 700, 0.5, 2], [130, 690, 0.46, 4]]) guvercin(ctx, x + 50 * (t - 80), y - 12 * (t - 80), s, t, f, 1);
  }, { ton: 0.18, gec: { tip: 'isik', s: 1.4, p: [540, 760] }, on: (ctx, t) => { huzme(ctx, t, 0.6, 680); havadaToz(ctx, t, 34, 0.8); } }),
];


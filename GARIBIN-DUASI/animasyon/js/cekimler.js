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
const dua = (p, k = 0) => { p.elA = [-0.5, 1.0 + k]; p.elB = [0.5, 1.0 + k]; p.dirA = [-1.36, 1.86 + k * 0.5]; p.dirB = [1.36, 1.86 + k * 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(16); p.elAciB = derece(-16); return p; };   // avuçlar göğe açık
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const BASLIK = { satir: [['Garibin', 132], ['Duası', 186]], y: 236, ara: 1.12, son: 3.2, acik: 1 };
const KAP = { t0: 111.4, y: 236, satir: [['Bir dua da senden olsun,', 92], ['bu yolda bize eşlik et', 96]], ren: ['#b9803a', '#8f5a22', '#5e3812'], gece: false, el: 'yolcu' };

// Anlatıcı hiç görünmez. Ağızlar yalnız kişilerin kendi sözlerinde oynar; "demiş, deyince" sırasında kapalıdır. Cenaze yalnız beyaz örtüyle gösterilir.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const deger = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; return kar(L[i][1], L[i + 1][1], yumusak(aralik(t, L[i][0], L[i + 1][0]))); };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);
const Q0 = KARAKTER, KZ1 = Q0.kiz, YO = Q0.yolcu, YC = Q0.yolcuCocuk, RH = Q0.rahmetli, N1 = Q0.kisi1, N3 = Q0.kisi3, NK = Q0.kisiKadin, OG = Q0.ogul, MV = Q0.yolCocuk;
const BUL = { sol: false, a: 0.16, b: 0.20, isik: '#ffe9bd', golge: '#2f3c52' }, GUN = { sol: false, a: 0.20, b: 0.16, isik: '#fff0c4', golge: '#4a4060' }, GCE = { sol: true, a: 0.22, b: 0.30, isik: '#cfdcff', golge: '#1a1c44' }, KND = { sol: true, a: 0.26, b: 0.15, isik: '#ffc878', golge: '#241a3c' }, NUR = { sol: true, a: 0.30, b: 0.05, isik: '#fffbe6', golge: '#8a7a9c' };
const TOZ = (ctx, t) => havadaToz(ctx, t, 24, 0.55, '#fff0cc'), YLD = (ctx, t) => havadaToz(ctx, t, 18, 0.45, '#dfe6ff'), YPR = (n, a) => (ctx, t) => { guzYel(ctx, t, n, a); havadaToz(ctx, t, 16, 0.45, '#fff0cc'); }, BHR = (ctx, t) => { guzYel(ctx, t * 0.5, 12, 0.85, ['#fbe6e2', '#f4b6bc', '#fff4ee']); havadaToz(ctx, t, 26, 0.7, '#fff4cc'); };
const mezBul = (ctx, t, v = 0, px = 10, hx = 700, hy = 980, z = 1.25) => bulanikSahne(ctx, 'mb' + v + px + hx + z, g => mezarSabit(g, v), px, hx, hy, z, t, v ? '#fff0c4' : '#efe6d0', 12);
const kirBul = (ctx, t, px = 10, hx = 1000, hy = 980, z = 1.2) => bulanikSahne(ctx, 'kr' + px + hx + z, g => kirSabit(g), px, hx, hy, z, t, '#efe6d0', 12);
const cenBul = (ctx, t, px = 11, hx = 540, hy = 1000, z = 1.15) => { bulanikSahne(ctx, 'cb' + px + hx + z, g => { cennetSabit(g); kevserYol(g); g.fillStyle = gradD(g, 1090, 2200, [[0, '#ffffff'], [0.4, '#e2f7ef'], [1, '#93d3d2']]); g.fill(); }, px, hx, hy, z, t, '#fffbe0', 20); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 860, 760 + 18 * Math.sin(t * 1.3), '#fffbe0', 0.6); ctx.restore(); };
const nurDus = (ctx, x, z, w, a) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(44px)'; ctx.fillStyle = gradD(ctx, -260, z, [[0, `rgba(255,240,200,${0.6 * a})`], [0.45, `rgba(255,236,190,${0.55 * a})`], [0.8, `rgba(255,232,176,${0.45 * a})`], [1, 'rgba(255,232,176,0)']]); ctx.beginPath(); ctx.moveTo(x - w * 0.4, -260); ctx.lineTo(x + w * 0.4, -260); ctx.lineTo(x + w, z + 40); ctx.lineTo(x - w, z + 40); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; ctx.save(); ctx.translate(x, z + 20); ctx.scale(1, 0.2); hale(ctx, 0, 0, w * 1.7, '#ffe9b0', 0.8 * a); ctx.restore(); ctx.restore(); };
const isiltilar = (ctx, x, y0, w, h, t, a, n = 24, th = 4) => { const r = rastgele(th); for (let i = 0; i < n; i++) { const v = (t * (0.12 + r() * 0.14) + r()) % 1; parilti(ctx, x + (r() - 0.5) * w, y0 - h * v, 4 + 8 * r(), a * Math.sin(v * Math.PI) * 0.9, '#fff0c4'); } };
const niyaz = p => el(p, [-0.30, 1.86], [0.34, 1.7], 42, -46);
// el açıp dua, sonra yüze sürme: e (0..1) kalkış, s (0..1) yüze gidiş
const avuc = (p, e, s = 0) => { dua(p, kar(1.7, 0, e) - 1.55 * s); if (s > 0.02) { p.elA = [kar(-0.5, -0.40, s), p.elA[1]]; p.elB = [kar(0.5, 0.40, s), p.elB[1]]; } return p; };
// kabir başında iki kişi (önden), kabir önde
const kabirBasi = (ctx, t, o) => { const { isik = BUL, z = 1540, xa = 385, xk = 712, c = 0 } = o; isikli(ctx, g => { const p = dur(xa, z, 100, t, 0.4); golge(g, xa, z + 4, 190, 0.4); o.adam(p); nefes(p, t); insanCiz(g, YO, p, t); if (o.adamUst) o.adamUst(g, p); const q = dur(xk, z, 92, t, 1.3, KZ1.cocuk); golge(g, xk, z + 4, 120, 0.36); o.kizc(q); nefes(q, t); insanCiz(g, KZ1, q, t); if (o.kizUst) o.kizUst(g, q); }, isik); kabir(ctx, 548, 1690, 0.98, t, c); };

const oturK = (g, K, x, z, R, t, faz, o = {}) => { golge(g, x, z + 4, R * 2.4, 0.4); const p = cokmus(x, z, R, t, faz); yuz(p, o.goz || 'acik', o.bak || [0, 0.4], o.yuk === undefined ? 0.5 : o.yuk, 0, o.gulum === undefined ? 0.1 : o.gulum); p.basEgim = (o.basEgim || 0) + 1.2 * Math.sin(t * 0.9 + faz); p.don = o.don || 0; p.egim = o.egim || 0; el(p, o.elA || [-0.62, 2.35], o.elB || [0.62, 2.35], 40, -40); nefes(p, t); insanCiz(g, K, p, t); return p; };
const terle = (g, p, t, a) => { if (a <= 0) return; const q = kafaMerkezi(p), r = p.R; g.save(); for (const [dx, dy, f] of [[0.78, -0.62, 0], [-0.80, -0.56, 0.5]]) { const u = (t * 0.7 + f) % 1; g.globalAlpha = a * Math.sin(u * Math.PI); damlaCiz(g, q[0] + dx * r, q[1] + (dy + 0.5 * u) * r, r * 0.10, { hale: 0 }); } g.restore(); };

const CEKIMLER = [
  // "Köyün birinde bir adam ölmüş. Ölen adamın bir tane kızı var, başka kimse yok."
  plan(0, 4.74, (u, t) => kamYol(t, [[-0.3, 540, 960, 1.0], [2.6, 560, 990, 1.06], [5.1, 850, 1180, 1.62]]), (ctx, t) => {
    koy(ctx, t, 0); isikli(ctx, g => { const p = cokmus(916, 1392, 50, t, 1.2, KZ1.cocuk); golge(g, 916, 1396, 70, 0.4); yuz(p, t % 4 > 3.4 ? 'kapali' : 'acik', [-0.2, 0.8], 1, 0, -0.5); p.basEgim = 5; el(p, [-0.5, 2.5], [0.5, 2.5], 40, -40); nefes(p, t); insanCiz(g, KZ1, p, t); }, BUL);
  }, { ton: 0.12, on: YPR(12, 0.9) }),
  // "Köylüler her nedense adamı sevmiyorlar, cenaze yıkanmamış, ortada kalmış."
  plan(4.74, 9.48, (u, t) => kamYol(t, [[4.4, 540, 1010, 1.0], [7.0, 540, 1010, 1.03], [9.9, 560, 1120, 1.36]]), (ctx, t) => {
    avlu3(ctx, t); isikli(ctx, g => { kefenli(g, 430, 1330, 0.92, { t }); const p = dur(800, 1452, 74, t, 1.4, KZ1.cocuk); golge(g, 800, 1456, 100, 0.36); yuz(p, 'acik', [-0.7, 0.6], 1, 0, -0.5); p.basEgim = -5; p.don = -0.2; niyaz(p); nefes(p, t); insanCiz(g, KZ1, p, t); gozYasi(g, KZ1, p, -1, aralik(t, 8.0, 9.4)); }, BUL);
    isikli(ctx, g => { [[N1, 170, 1640, 106, -1, 0], [N3, 520, 1660, 108, 1, 1.2], [NK, 880, 1640, 100, 1, 2.4]].forEach(([K, x, z, R, yon, f], i) => { const t0 = 6.55 + 0.18 * i, d = Math.max(0, t - t0); if (d <= 0) { const p = dur(x, z, R, t, f); golge(g, x, z + 4, R * 1.9, 0.4); yuz(p, 'acik', [yon * -0.8, 0.1], 0.25, 0.3, -0.45); p.don = yon * 0.3 * Math.sin(t * 2.3 + f); p.basEgim = 3 * Math.sin(t * 2.3 + f); el(p, [-0.34, 1.75], [0.34, 1.75], 40, -40); nefes(p, t); insanCiz(g, K, p, t); } else yuruyen(g, K, x + yon * 330 * d, z, R, t, { yon, v: 330, har: 0.75, basEgim: -4 }); }); }, BUL);
  }, { ton: 0.14, gec: { tip: 'sis', s: 0.9 }, on: YPR(10, 0.8) }),
  // "Kız, kısa olarak söylüyorum teferruata girmemek için, kız köyün dışına, taşraya çıkmış,"
  plan(9.48, 14.82, (u, t) => kamYol(t, [[9.1, 330, 1020, 1.0], [15.2, 760, 1030, 1.1]]), (ctx, t) => {
    kir(ctx, t); isikli(ctx, g => yuruyen(g, KZ1, 260 + 84 * (t - 9.3), 1590, 92, t, { v: 84, har: 0.7, egim: 6, basEgim: 3, uzgun: 1, bak: [0.6, 0], elOn: [0.95, 1.7 + 0.1 * Math.sin(t * 3)], elArka: [0.8, 1.8] }), BUL);
  }, { ton: 0.14, gec: { tip: 'sis', s: 0.9 }, on: YPR(18, 0.9) }),
  // "atıyla gelen bir adamın atının geminden tutmuş,"
  plan(14.82, 17.68, (u, t) => kamYol(t, [[14.4, 1430, 1030, 1.0], [16.4, 1400, 1040, 1.06], [18.1, 1370, 1050, 1.18]]), (ctx, t) => {
    kir(ctx, t); const e = yumusak(aralik(t, 14.2, 16.05)), x = kar(2030, 1580, e), har = 1 - gc(t, 15.6, 16.1), xk = kar(1010, 1160, yumusak(aralik(t, 14.4, 15.9))), k = gc(t, 15.7, 16.2); isikli(ctx, g => { atli(g, YO, x, 1600, 1.22, 86, x / 44, t, { yon: -1, har, bak: [0.5, 0.6 * k], basEgim: 8 * k }); golge(g, xk, 1604, 110, 0.36); yanKisi(g, KZ1, { x: xk, zemin: 1600, R: 92, yon: 1, faz: xk / 70, har: 0.8 * (1 - k), egim: 6, basEgim: -12 * k, bak: [0.5, -0.5 * k], uzgun: 1, elOn: [kar(0.95, 1.86, k), kar(1.7, 0.34, k)], elArka: [kar(0.8, 1.6, k), kar(1.8, 0.75, k)] }, t); }, BUL);
  }, { ton: 0.14, gec: { tip: 'sis', s: 0.8 }, on: YPR(12, 0.9) }),
  // "adama demiş ki: Babamın cesedi ortada kaldı. Ben su dökeyim, sen de yıka."
  plan(17.68, 22.06, KM(540, 905, 1.0, 960, { zoom: 0.09, dx: -20 }), (ctx, t) => {
    kirBul(ctx, t, 10, 1040, 960, 1.2); ctx.save(); bulanikFigur(ctx, g => binek(g, 1440, 2060, 2.7, 0.5, Object.assign({}, AT, { yon: -1, har: 0, bas: 0.03 * Math.sin(t * 1.6) })), 4, 0.06); ctx.restore();
    isikli(ctx, g => { const p = bust(400, 890, 180, t, 1.4, KZ1.cocuk); yuz(p, 'acik', [0.7, -0.65], 1, 0, -0.4); p.don = 0.25; p.basEgim = -3; p.agiz = soz(t, [[18.66, 20.2], [20.16, 21.76]], p.agiz); niyaz(p); nefes(p, t); insanCiz(g, KZ1, p, t); gozYasi(g, KZ1, p, -1, aralik(t, 19.0, 20.6)); gozYasi(g, KZ1, p, 1, aralik(t, 20.4, 22.0)); }, BUL);
  }, { ton: 0.12, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // "Bunun üzerine adam: Ben ceset yıkamayı falan bilmem demiş,"
  plan(22.06, 25.74, KM(545, 900, 1.0, 960, { zoom: 0.07 }), (ctx, t) => {
    kirBul(ctx, t, 9, 1500, 900, 1.15); isikli(ctx, g => atli(g, YO, 610, 1930, 2.1, 140, 0.5, t, { yon: -1, har: 0, bas: 0.03 * Math.sin(t * 1.5), on: p => { const a = gc(t, 23.4, 23.9), d = gc(t, 24.9, 25.2); yuz(p, 'acik', [-0.65, 0.6], 0.9, 0, -0.35); p.don = -0.25; p.basEgim = -4 + 3 * Math.sin((t - 23.5) * 5) * a * (1 - gc(t, 25.4, 25.7)); p.agiz = soz(t, [[23.56, 25.54]], p.agiz); el(p, [kar(-0.9, -1.9, a), kar(2.2, 1.45, a)], [kar(0.9, 1.9, a), kar(2.2, 1.45, a)], kar(20, -60, a), kar(-20, 60, a)); nefes(p, t); } }), BUL);
  }, { ton: 0.12, gec: { tip: 'sis', s: 0.6 }, on: TOZ }),
  // "ama kız indirmiş."
  plan(25.74, 27.04, (u, t) => kamYol(t, [[25.4, 1420, 1040, 1.1], [27.4, 1340, 1040, 1.16]]), (ctx, t) => {
    kir(ctx, t); const x = 1190 - 74 * (t - 25.7); isikli(ctx, g => { atIs(g, 1740, 1560, 1.16, 0.4, { yon: -1, har: 0 }); yuruyen(g, YO, x + 262, 1604, 92, t, { yon: -1, v: 74, har: 0.6, egim: 4, basEgim: 6, bak: [0.4, 0.5], elOn: [1.62, 1.86], elArka: [-0.4, 2.3] }); yuruyen(g, KZ1, x, 1606, 92, t, { yon: -1, v: 74, har: 0.8, egim: 9, basEgim: -4, elOn: [1.0, 1.4], elArka: [-1.62, -0.05] }); }, BUL);
  }, { ton: 0.12, gec: { tip: 'sis', s: 0.6 }, on: YPR(10, 0.9) }),
  // "Su dökülmüş, ceset yıkanmış,"
  plan(27.04, 29.42, KM(540, 1020, 1.0, 960, { zoom: 0.07 }), (ctx, t) => {
    bulanikSahne(ctx, 'avB', g => avluSabit(g), 6, 540, 1020, 1.05, t, '#efe6d0', 8); yikama(ctx, t, gc(t, 27.1, 27.6)); kova(ctx, 96, 1640, 1.0); kova(ctx, 226, 1672, 0.86);
  }, { ton: 0.12, gec: { tip: 'sis', s: 0.8 }, on: TOZ }),
  // "mezara konmuş. Kısa söylüyorum,"
  plan(29.42, 31.34, (u, t) => kamYol(t, [[29.0, 540, 1050, 1.14], [31.7, 540, 1030, 1.04]]), (ctx, t) => {
    mezar(ctx, t, 0); isikli(ctx, g => { kabir(g, 560, 1480, 0.94, t, 0); const e = 0.5 + 0.5 * Math.sin((t - 29.4) * 5), k = 1 - gc(t, 30.5, 30.9); golge(g, 210, 1514, 170, 0.4); const q = yanKisi(g, YO, { x: 210, zemin: 1510, R: 92, yon: 1, faz: 0.4, har: 0, egim: 8 + (8 + 6 * e) * k, basEgim: 14, elOn: [1.75, 1.75 + 0.16 * e * k], elArka: [1.2, 1.2] }, t); kurek(g, q.elOn[0] + 30, q.elOn[1] + 150 + 14 * e * k, 0.72, -0.24); const p = dur(918, 1512, 86, t, 1.4, KZ1.cocuk); golge(g, 918, 1516, 116, 0.36); yuz(p, 'kapali', [0, 0.4], 1, 0, -0.5); p.basEgim = -7; p.don = -0.25; niyaz(p); nefes(p, t); insanCiz(g, KZ1, p, t); }, BUL);
  }, { ton: 0.14, gec: { tip: 'sis', s: 0.7 }, on: YPR(12, 0.9) }),
  // "kız demiş ki: Amca, babama bir de dua etsene."
  plan(31.34, 34.86, (u, t) => kamYol(t, [[31.0, 540, 930, 1.0], [35.2, 590, 980, 1.16]]), (ctx, t) => {
    mezBul(ctx, t, 0, 9, 560, 1000, 1.15); isikli(ctx, g => { const s = 0.05 * Math.sin(t * 6) * gc(t, 32.2, 32.6), p = bust(330, 640, 138, t, 0.3); yuz(p, 'acik', [0.7, 0.7], 0.7, 0, -0.15); p.don = 0.35 * gc(t, 31.5, 32.2); p.basEgim = 6 * gc(t, 31.5, 32.2); el(p, [-1.12, 2.92], [1.2 + s, 2.6], 6, -6); nefes(p, t); insanCiz(g, YO, p, t); const [ex, ey] = elYeri(p, p.elB), q = bust(742, 1030, 134, t, 1.4, KZ1.cocuk); yuz(q, 'acik', [-0.65, -0.75], 1, 0, -0.2); q.don = -0.25; q.basEgim = -4; q.agiz = soz(t, [[32.34, 34.62]], q.agiz); el(q, [-0.98, 2.7], [0.98, 2.7], 6, -6); q.elA = hedef(q, KZ1.cocuk, ex + 34, ey - 40); q.elAciA = derece(-40); nefes(q, t); insanCiz(g, KZ1, q, t); }, BUL);
  }, { ton: 0.12, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // "Adam demiş: Yavrum, ben duayı bilmem, ben dua etmeyi bilmem."
  plan(34.86, 39.0, KM(540, 900, 1.0, 960, { zoom: 0.08 }), (ctx, t) => {
    mezBul(ctx, t, 0, 11, 860, 960, 1.3); isikli(ctx, g => { const a = gc(t, 35.9, 36.5), s = gc(t, 37.6, 38.3), p = bust(540, 800, 172, t, 0.3); yuz(p, t > 38.5 && t < 38.7 ? 'kapali' : 'acik', [kar(0.5, -0.3, s), kar(0.5, 0.85, s)], 1, 0, -0.35); p.don = kar(0.2, -0.1, s); p.basEgim = 3 + 4 * Math.sin((t - 36.3) * 3.6) * gc(t, 36.4, 36.7) * (1 - gc(t, 38.4, 38.9)); p.agiz = soz(t, [[35.68, 38.92]], p.agiz); el(p, [-1.12, 2.92], [kar(1.12, kar(1.9, 0.24, s), a), kar(2.92, kar(1.5, 1.74, s), a)], 6, kar(-6, kar(60, -62, s), a)); nefes(p, t); insanCiz(g, YO, p, t); }, BUL);
  }, { ton: 0.12, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // "Ben … alfabeyi uyu uyu, yat uyu, kalk yat gene uyu diye okumuştum deyince"  (çocukluk hatırası)
  plan(39.0, 45.42, KM(540, 1040, 1.0, 960, { zoom: 0.08 }), (ctx, t) => {
    mektep(ctx, t); const e = deger(t, [[39.7, 0], [41.2, 1], [42.12, 1], [42.38, 0.2], [42.8, 1], [43.3, 1], [43.56, 0.16], [44.05, 1], [46, 1]]), n = 5 * Math.sin(t * 1.5) * e;
    isikli(ctx, g => { [[OG, 86, 0.6, 1], [MV, 1002, 0.62, -1]].forEach(([K, x, , yon], i) => { const y = gc(t, 42.4, 42.9), p = bust(x, 1010, 104, t, i * 2, K.cocuk); yuz(p, y > 0.5 ? 'mutlu' : 'acik', [yon * 0.8 * y, 0.6 * (1 - y)], 0.7, 0, 0.2 + 0.6 * y); p.don = yon * 0.35 * y; p.basEgim = 4 * (1 - y); el(p, [-0.6, 1.9], [0.6, 1.9], 30, -30); nefes(p, t); g.save(); g.beginPath(); g.rect(-400, 0, 1900, 1340); g.clip(); insanCiz(g, K, p, t); g.restore(); siraRahle(g, x, 1240, 330, 130); }); }, GUN);
    isikli(ctx, g => { const p = bust(540, kar(985, 1112, e) + n, 156, t, 0.6, YC.cocuk); yuz(p, e > 0.62 ? 'kapali' : 'acik', [0, 0.85], 0.8, 0, kar(0.05, 0.4, e)); p.basEgim = kar(3, 17, e); p.basX = 0.10 * e; el(p, [-1.0, 1.7], [1.0, 1.7], 40, -40); g.save(); g.beginPath(); g.rect(-400, 0, 1900, 1420); g.clip(); insanCiz(g, YC, p, t); g.restore(); siraRahle(g, 540, 1296, 660, 210); g.save(); g.translate(540, 1282); g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 5; for (const q of [-1, 1]) { g.fillStyle = '#fbf3dc'; g.beginPath(); g.moveTo(0, -4); g.lineTo(q * 150, -14); g.lineTo(q * 172, 34); g.lineTo(0, 46); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(80,56,34,0.6)'; g.lineWidth = 4; for (const k of [6, 18]) { g.beginPath(); g.moveTo(q * 26, k + 2); g.lineTo(q * 130, k - 6); g.stroke(); } g.strokeStyle = KONTUR; g.lineWidth = 5; } g.restore(); for (const q of [-1, 1]) elCiz(g, YC, 150, [540 + q * 206, 1286 + n * 0.3], q, 'acik', t, derece(q * -62)); }, GUN);
    if (e > 0.5) { ctx.save(); ctx.font = `800 64px ${YAZI_TIPI}`; ctx.textAlign = 'center'; for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1, s = 0.6 + 0.8 * u; ctx.save(); ctx.globalAlpha = (e - 0.5) * 2 * Math.sin(u * Math.PI); ctx.translate(700 + 90 * u + 14 * Math.sin(u * 7), 930 - 250 * u); ctx.rotate(0.14 * Math.sin(t * 2 + i)); ctx.scale(s, s); ctx.lineWidth = 11; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,248,226,0.95)'; ctx.strokeText('z', 0, 0); ctx.fillStyle = '#6b4a34'; ctx.fillText('z', 0, 0); ctx.restore(); } ctx.restore(); }
  }, { ton: 0.12, gec: { tip: 'sis', s: 1.1 }, on: TOZ }),
  // "kız yalvarmış: Amca, gariplerin duasını Allah kabul eder. Sen de dışarıdan geldin, bir dua et deyince"
  plan(45.42, 52.12, (u, t) => kamYol(t, [[45.0, 560, 930, 1.0], [47.2, 590, 920, 1.08], [52.5, 600, 905, 1.2]]), (ctx, t) => {
    mezBul(ctx, t, 0, 11, 640, 980, 1.3); bulanikFigur(ctx, g => { const p = bust(40, -210, 224, t, 0.3); p.don = 0.3; el(p, [-1.12, 2.92], [1.12, 2.92], 6, -6); insanCiz(g, YO, p, t); }, 6, 0.08);
    isikli(ctx, g => { const s = gc(t, 49.5, 50.1), p = bust(650, 900, 184, t, 1.4, KZ1.cocuk); yuz(p, t > 48.4 && t < 48.95 ? 'kapali' : 'acik', [-0.65, -0.75], 1, 0, -0.35); p.don = -0.25; p.basEgim = -4 + 2 * Math.sin(t * 1.9); p.agiz = soz(t, [[46.58, 49.45], [49.55, 51.75]], p.agiz); niyaz(p); p.elA[1] -= 0.05 * Math.sin(t * 3); p.elB[1] -= 0.05 * Math.sin(t * 3); if (s > 0.02) { p.elA = [kar(-0.30, -1.5, s), kar(1.86, 1.2, s)]; p.elAciA = derece(kar(42, -40, s)); } nefes(p, t); insanCiz(g, KZ1, p, t); gozYasi(g, KZ1, p, -1, aralik(t, 45.8, 47.3)); gozYasi(g, KZ1, p, 1, aralik(t, 47.4, 48.9)); }, BUL);
  }, { ton: 0.12, gec: { tip: 'sis', s: 1.0 }, on: TOZ }),
  // "adam elini açmış, dudakları bir şeyler mırıldanmış, elini yüzüne çalmış."
  plan(52.12, 56.98, (u, t) => kamYol(t, [[51.7, 540, 1060, 1.0], [54.4, 500, 960, 1.22], [57.3, 510, 970, 1.26]]), (ctx, t) => {
    mezar(ctx, t, 0); const e = gc(t, 52.45, 53.3), s = gc(t, 55.45, 55.95) * (1 - gc(t, 56.35, 56.8)), m = gc(t, 53.5, 53.7) * (1 - gc(t, 55.2, 55.4)); kabirBasi(ctx, t, { adam: p => { yuz(p, t > 54.0 ? 'kapali' : 'acik', [0, -0.6 * gc(t, 53.0, 53.5)], 1, 0, -0.1); p.agiz = { acik: m * (0.10 + 0.13 * Math.abs(Math.sin(t * 8.3)) * (0.6 + 0.4 * Math.sin(t * 2.7))), gulum: 0 }; avuc(p, e, s); }, kizc: q => { yuz(q, t > 53.6 ? 'kapali' : 'acik', [-0.5, -0.4], 1, 0, -0.1); avuc(q, gc(t, 52.8, 53.6), gc(t, 55.65, 56.1) * (1 - gc(t, 56.5, 56.9))); } });
  }, { ton: 0.12, gec: { tip: 'sis', s: 0.9 }, on: YPR(9, 0.8) }),
  // "Adam gitmiş köy odasına, kız gitmiş eve."
  plan(56.98, 59.74, (u, t) => kamYol(t, [[56.5, 500, 1090, 1.04], [60.1, 520, 1090, 1.14]]), (ctx, t) => {
    koy(ctx, t, 1); camYak(ctx, CAM_ODA, gc(t, 57.6, 58.2), t); camYak(ctx, CAM_KIZ, gc(t, 59.0, 59.5), t); const u = aralik(t, 56.4, 59.5); isikli(ctx, g => { const xa = kar(440, 236, u), za = kar(1560, 1352, u), Ra = kar(86, 62, u), xk = kar(640, 816, u), zk = kar(1570, 1372, u), Rk = kar(80, 58, u); golge(g, xa, za + 3, Ra * 1.8, 0.4); arkaKisi(g, YO, { x: xa, zemin: za, R: Ra, faz: t * 5, har: 0.7, basEgim: 4 }, t); golge(g, xk, zk + 3, Rk * 1.3, 0.4); arkaKisi(g, KZ1, { x: xk, zemin: zk, R: Rk, faz: t * 5.4 + 1, har: 0.7, basEgim: 7 }, t); }, GCE);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 1.1 }, on: YLD }),
  // "Babasının ölümüyle dalgın olan kız, biraz sonra rüya görmeye başlamış."
  plan(59.74, 65.42, (u, t) => kamYol(t, [[59.3, 620, 1000, 1.0], [62.4, 600, 1090, 1.14], [65.8, 560, 1130, 1.5]]), (ctx, t) => {
    const k = gc(t, 62.9, 65.0); kizOda(ctx, t, 0.25 + 0.35 * k); isikli(ctx, g => { asiliHirka(g, 760, 676, 1.06, t); const s = gc(t, 62.0, 62.8), p = cokmus(520, 1500, 104, t, 1.4, KZ1.cocuk); golge(g, 520, 1506, 180, 0.45); yuz(p, s > 0.5 ? 'kapali' : 'acik', [0.7 * (1 - s), -0.6 * (1 - s)], 1, 0, kar(-0.45, 0.35, k)); p.basEgim = kar(-3, 13, s) + 1.2 * Math.sin(t * 1.3); p.basX = 0.06 * s; niyaz(p); nefes(p, t, 1.4); insanCiz(g, KZ1, p, t); gozYasi(g, KZ1, p, -1, aralik(t, 60.3, 62.0)); }, GCE);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 520, 1080, 460 + 20 * Math.sin(t * 1.6), '#fff3cc', 0.6 * k); ctx.restore(); isiltilar(ctx, 520, 1460, 620, 900, t, k, 28, 6);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.9 }, on: YLD }),
  // "Bir de bakmış ki babasını Havz-ı Kevser'in başında, cennette koşarken görmüş."
  plan(65.42, 70.42, (u, t) => kamYol(t, [[65.0, 540, 980, 1.0], [70.8, 560, 1030, 1.12]]), (ctx, t) => {
    cennet(ctx, t); ctx.drawImage(onbellek('cenOn', 1780, 1000, g => { g.translate(340, -1300); g.fillStyle = gradD(g, 1400, 2100, [[0, '#b9dc86'], [0.4, '#8cc068'], [1, '#5a9a50']]); g.beginPath(); g.moveTo(-340, 1480); g.quadraticCurveTo(540, 1380, 1440, 1470); g.lineTo(1440, 2300); g.lineTo(-340, 2300); g.fill(); const r = rastgele(19); for (let i = 0; i < 230; i++) { const x = -320 + r() * 1720, y = 1450 + 640 * r(), b = 5 + (y - 1400) / 80; g.strokeStyle = '#5f9c4c'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - b * 2.4); g.stroke(); g.fillStyle = ['#ffffff', '#ffc9cf', '#ffe48e', '#c9b8f0', '#ff9fae'][i % 5]; for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(x + Math.cos(q * 1.257) * b * 0.8, y - b * 2.4 + Math.sin(q * 1.257) * b * 0.8, b * 0.62, 0, 7); g.fill(); } g.fillStyle = '#f2b93c'; g.beginPath(); g.arc(x, y - b * 2.4, b * 0.42, 0, 7); g.fill(); } }), -340, 1300);
    const x = 110 + 142 * (t - 65.2); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, 1180, 420, '#fffbe0', 0.8); ctx.restore(); isikli(ctx, g => { golge(g, x, 1476, 130, 0.22); yanKisi(g, RH, { x, zemin: 1470, R: 92, yon: 1, faz: t * 5.4, har: 1, kos: 0.72, basEgim: -8, mutlu: 1, elOn: [1.7, 0.1 + 0.28 * Math.sin(t * 5.4)], elArka: [-1.5, 0.3 - 0.28 * Math.sin(t * 5.4)] }, t); }, NUR); for (const [i, X, Y] of [[0, 170, 560], [1, 390, 520], [2, 10, 450], [3, 280, 400]]) guvercin(ctx, X + 124 * (t - 65.4), Y + 18 * Math.sin(t * 1.4 + i * 2), 0.7, t, i * 1.3, 1, 0); isiltilar(ctx, x, 1470, 460, 760, t, 1, 26, 21);
  }, { ton: 0.02, gec: { tip: 'isik', s: 1.4, p: [540, 860], o: 0.8 }, on: BHR }),
  // "Baba, baba! Seni cennete girdiren ne? Hangi amelinle cennete girdin deyince,"
  plan(70.42, 76.88, KM(540, 905, 1.0, 960, { zoom: 0.10 }), (ctx, t) => {
    cenBul(ctx, t, 11, 470, 1000, 1.15); isikli(ctx, g => { const a = gc(t, 72.0, 72.8), p = bust(540, 900, 186, t, 1.4, KZ1.cocuk); yuz(p, 'acik', [0.35, -0.4], 1, 0, 0.55); p.don = 0.12 * Math.sin(t * 0.9); p.basEgim = 2.5 * Math.sin(t * 1.4); p.agiz = soz(t, [[70.40, 72.24], [72.18, 73.9], [74.3, 76.52]], p.agiz); el(p, [kar(-0.98, -1.75, a), kar(2.7, 1.25, a)], [0.26, 1.6], kar(6, -52, a), -58); nefes(p, t); insanCiz(g, KZ1, p, t); gozYasi(g, KZ1, p, 1, aralik(t, 74.4, 76.2)); }, NUR); isiltilar(ctx, 540, 1500, 900, 1100, t, 1, 30, 8);
  }, { ton: 0.02, gec: { tip: 'sis', s: 0.8 }, on: BHR }),
  // "baba demiş ki: O garibin duasını Allah kabul etti de onun için buradayım."
  plan(76.88, 82.34, KM(540, 890, 1.0, 960, { zoom: 0.10 }), (ctx, t) => {
    cenBul(ctx, t, 11, 640, 1000, 1.15); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 760, 520 + 16 * Math.sin(t * 1.5), '#ffffff', 0.7); ctx.restore(); isikli(ctx, g => { const a = gc(t, 77.6, 78.4), b = gc(t, 80.9, 81.5), p = bust(540, 790, 170, t, 0.3); yuz(p, t > 80.1 && t < 80.7 ? 'kapali' : 'acik', [-0.2, kar(0.35, -0.2, gc(t, 79.6, 80.1) * (1 - b))], 0.9, 0, 0.75); p.basEgim = 2 * Math.sin(t * 1.2); p.agiz = soz(t, [[77.68, 82.2]], p.agiz); el(p, [-1.12, 2.92], [kar(1.12, 0.24, a), kar(2.92, 1.74, a)], 6, kar(-6, -62, a)); if (b > 0.02) { p.elA = [kar(-1.12, -1.9, b), kar(2.92, 1.5, b)]; p.elAciA = derece(kar(6, -60, b)); } nefes(p, t); insanCiz(g, RH, p, t); }, NUR); isiltilar(ctx, 540, 1500, 900, 1100, t, 1, 30, 14);
  }, { ton: 0.02, gec: { tip: 'sis', s: 0.8 }, on: BHR }),
  // "Bunun üzerine kız, köy odasındaki adama gitmiş,"
  plan(82.34, 85.44, (u, t) => kamYol(t, [[82.0, 760, 1120, 1.12], [85.8, 360, 1100, 1.2]]), (ctx, t) => {
    koy(ctx, t, 1); camYak(ctx, CAM_ODA, 1, t); camYak(ctx, CAM_KIZ, 1, t); const x = 900 - 196 * (t - 82.2); isikli(ctx, g => { golge(g, x, 1486, 100, 0.36); yanKisi(g, KZ1, { x, zemin: 1480, R: 84, yon: -1, faz: t * 6.2, har: 1, kos: 0.8, basEgim: -3, bak: [0.6, 0], elOn: [1.3, 0.9 + 0.5 * Math.sin(t * 6.2)], elArka: [-0.9, 1.4 - 0.4 * Math.sin(t * 6.2)] }, t); }, GCE);
  }, { gece: 1, ton: 0.12, gec: { tip: 'isik', s: 1.0, p: [540, 860], o: 0.8 }, on: YLD }),
  // "kan ter içerisinde: Amca, amca! Babama sen nasıl dua ettin de babamı bu gece Kevser ırmağının başında, cennette gördüm deyince"
  plan(85.44, 93.44, (u, t) => kamYol(t, [[85.0, 590, 1080, 1.04], [86.7, 590, 1080, 1.05], [93.8, 590, 1030, 1.17]]), (ctx, t) => {
    evOda(ctx, t, 1); isikli(ctx, g => { const k = gc(t, 85.8, 86.4), h = gc(t, 90.4, 92.4); oturK(g, YO, 350, 1560, 108, t, 0.4, { goz: t < 85.7 ? 'kapali' : 'acik', bak: [0.8 * k, 0.4 * (1 - k) - 0.2 * k], yuk: 0.9, gulum: kar(-0.3, 0.1, h), basEgim: 6 * (1 - k) + 2 * k, don: 0.35 * k });
      const gir = aralik(t, 85.0, 86.4); if (gir < 1) yuruyen(g, KZ1, kar(1420, 800, gir), 1580, 98, t, { yon: -1, v: 443, har: 1, kos: 0.5, elOn: [1.2, 1.1], elArka: [-0.8, 1.6] }); else { const a = gc(t, 86.9, 87.4), c = gc(t, 89.6, 90.4), p = dur(800, 1580, 98, t, 1.4, KZ1.cocuk); golge(g, 800, 1584, 140, 0.4); yuz(p, 'acik', [-0.75, 0.05], 1, 0, 0.45); p.don = -0.3; p.basEgim = 2 * Math.sin(t * 2.4); p.agiz = soz(t, [[87.0, 89.66], [89.62, 93.12]], p.agiz); el(p, [kar(-0.98, -1.8, a), kar(2.7, 1.3, a)], [kar(0.98, kar(1.8, 0.24, c), a), kar(2.7, kar(1.3, 1.6, c), a)], kar(6, -54, a), kar(-6, kar(54, -60, c), a)); nefes(p, t, 1.8); insanCiz(g, KZ1, p, t); terle(g, p, t, 1 - gc(t, 91, 92)); gozYasi(g, KZ1, p, 1, aralik(t, 91.0, 92.8)); } }, KND);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // "Yavrum, ben dua etmeyi bilmem, demedim mi sana? Ama senin ısrarın üzerine elim açınca şöyle demiştim:"
  plan(93.44, 100.2, KM(540, 890, 1.0, 960, { zoom: 0.12 }), (ctx, t) => {
    evBulanik(ctx, t, 11, 560, 900, 1.25, 1); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 220, 760, 560 + 14 * Math.sin(t * 6), '#ffb45c', 0.4); ctx.restore(); isikli(ctx, g => { const a = gc(t, 94.2, 94.8) * (1 - gc(t, 96.4, 97.0)), e = gc(t, 98.1, 99.0), p = bust(540, 790, 172, t, 0.3); yuz(p, t > 99.5 ? 'kapali' : 'acik', [kar(0.55, 0, e), kar(0.3, -0.5, e)], 1, 0, -0.05); p.don = 0.2 * (1 - e); p.basEgim = 2 + 3 * Math.sin((t - 94.4) * 3.2) * a; p.agiz = soz(t, [[93.40, 96.66], [96.74, 100.16]], p.agiz); if (e > 0.02) avuc(p, e); else el(p, [-1.12, 2.92], [kar(1.12, 1.9, a), kar(2.92, 1.5, a)], 6, kar(-6, 60, a)); nefes(p, t); insanCiz(g, YO, p, t); gozYasi(g, YO, p, -1, aralik(t, 96.6, 98.2)); gozYasi(g, YO, p, 1, aralik(t, 98.4, 100.0)); }, KND);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // "Ya Rabbi! Köylülerin yıkamadığı bu cesedi ben yıkadım,"
  plan(100.2, 103.98, (u, t) => kamYol(t, [[99.8, 540, 1030, 1.06], [104.3, 575, 1090, 1.13]]), (ctx, t) => {
    bulanikSahne(ctx, 'avB', g => avluSabit(g), 6, 540, 1020, 1.05, t, '#efe6d0', 8); yikama(ctx, t, 1); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 560, 1100, 520, '#ffe6ac', 0.35 * gc(t, 100.6, 103)); ctx.restore(); isiltilar(ctx, 560, 1400, 760, 800, t, 0.7 * gc(t, 101, 103), 20, 5);
  }, { ton: 0.1, gec: { tip: 'sis', s: 1.1 }, on: TOZ }),
  // "mezara koydum. Ben bana yakışanı yaptım, Sen de Sana yakışanı yap ya Rabbi demiştim."
  plan(103.98, 111.1, (u, t) => kamYol(t, [[103.6, 540, 1160, 1.12], [105.2, 520, 960, 1.18], [107.0, 520, 960, 1.20], [110.2, 540, 1010, 1.0], [111.6, 540, 1000, 1.0]]), (ctx, t) => {
    const k = gc(t, 107.0, 109.6); mezar(ctx, t, 0); gorun(ctx, k, c => mezar(c, t, 2)); nurDus(ctx, 548, 1640, 260, 1.2 * gc(t, 107.0, 108.6)); const S = Object.assign({}, BUL, { b: 0.2 * (1 - k) + 0.06, a: 0.16 + 0.1 * k, isik: '#fff0c4' }); kabirBasi(ctx, t, { isik: S, c: gc(t, 107.6, 110.6), adam: p => { yuz(p, t > 105.9 && t < 106.7 ? 'kapali' : 'acik', [0, -0.75], 1, 0, kar(-0.1, 0.4, k)); p.agiz = soz(t, [[103.94, 104.9], [104.9, 109.6]], p.agiz); avuc(p, 1); }, adamUst: (g, p) => { gozYasi(g, YO, p, 1, aralik(t, 105.6, 107.2)); gozYasi(g, YO, p, -1, aralik(t, 107.4, 109.0)); }, kizc: q => { yuz(q, k > 0.45 ? 'acik' : 'kapali', [-0.2, 0.7], 1, 0, kar(-0.1, 0.6, k)); avuc(q, 1); } }); isiltilar(ctx, 548, 1660, 640, 1300, t, k, 34, 12);
  }, { ton: 0.1, gec: { tip: 'sis', s: 0.8 }, on(ctx, t) { const k = gc(t, 107.0, 109.6); gorun(ctx, 1 - k, c => guzYel(c, t, 9, 0.8)); gorun(ctx, k, c => BHR(c, t)); } }),
  // kapanış: çiçek açmış kabrin başında yan yana
  plan(111.1, 118, (u, t) => kamYol(t, [[110.6, 540, 1000, 1.0], [118, 540, 960, 1.0]]), (ctx, t) => {
    mezar(ctx, t, 2); nurDus(ctx, 548, 1640, 260, 0.7); kabirBasi(ctx, t, { isik: GUN, c: 1, xa: 400, xk: 700, adam: p => { yuz(p, 'mutlu', [0, 0], 0.8, 0, 0.6); p.basEgim = 3 + 1.5 * Math.sin(t * 1.1); p.don = 0.15; el(p, [-1.12, 2.92], [0.24, 1.74], 6, -62); }, kizc: q => { yuz(q, 'mutlu', [0, 0], 0.9, 0, 0.9); q.basEgim = -6 + 1.8 * Math.sin(t * 1.3); el(q, [-0.24, 1.6], [0.98, 2.7], 58, -6); } }); isiltilar(ctx, 548, 1660, 760, 900, t, 0.8, 24, 3); for (const [i, X, Y] of [[0, 120, 900], [1, 940, 860]]) guvercin(ctx, X + 26 * (t - 111) * (i ? -1 : 1), Y + 12 * Math.sin(t * 1.4 + i * 2), 0.6, t, i * 1.3, i ? -1 : 1, 0);
  }, { ton: 0.06, gec: { tip: 'sis', s: 0.8 }, on: BHR }),
];


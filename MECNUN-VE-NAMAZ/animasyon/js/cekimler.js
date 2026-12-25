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
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const BASLIK = { satir: [['Mecnun', 190], ['ve Namaz Kılan Adam', 98]], y: 300, son: 3.1, acik: 1 };
const KAP = { t0: 27.0, y: 236, satir: [['Gönlünü uyandıran', 104], ['nice söz seni bekliyor', 96]], ren: ['#4a6aa8', '#2c4680', '#182a55'], gece: true, el: 'mecnun' };

// Anlatıcı hiç görünmez. Leylâ yalnız serap ışığıdır. Adam ve Mecnun yalnız kendi sözlerinde konuşur; "diyor" denirken ağızlar kapalıdır.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.05)) : Object.assign({}, kapali);
const Q0 = KARAKTER, MC = Q0.mecnun, NM = Q0.namazci;
const SN = [[11.55, 11.86], [12.12, 13.82]], SM = [[15.2, 17.76], [18.48, 20.98], [21.0, 21.3], [21.8, 22.76], [22.86, 24.6]];
const AKS = { sol: true, a: 0.24, b: 0.26, isik: '#ffd08a', golge: '#5a2c3c' }, GCE = { sol: true, a: 0.24, b: 0.34, isik: '#cfdcff', golge: '#141a44' };
const isikN = n => ({ sol: true, a: 0.24, b: kar(0.26, 0.34, n), isik: hexKar('#ffd08a', '#cfdcff', n), golge: hexKar('#5a2c3c', '#141a44', n) });
const KUM = (ctx, t) => havadaToz(ctx, t, 30, 0.7, '#ffe2a8'), YLD = (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#dfe6ff');
const colBul = (ctx, t, n, px, hx, hy, z) => { if (n < 0.995) bulanikSahne(ctx, 'colA' + px + hx + z, g => namazSabit(g, COL_AKSAM, 0), px, hx, hy, z, t, '#ffe6ae', 14); gorun(ctx, n, c => { bulanikSahne(c, 'colG' + px + hx + z, g => namazSabit(g, COL_GECE, 1), px, hx, hy, z, t, '#cfdcff', 8); yildizlar(c, t, -100, -100, 1300, 760, 90, 12, 0.9); }); };
const nurDus = (ctx, x, z, w, a, t) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(44px)'; ctx.fillStyle = gradD(ctx, -260, z, [[0, `rgba(255,240,200,${0.30 * a})`], [0.45, `rgba(255,236,190,${0.42 * a})`], [0.8, `rgba(255,232,176,${0.34 * a})`], [1, 'rgba(255,232,176,0)']]); ctx.beginPath(); ctx.moveTo(x - w * 0.34, -260); ctx.lineTo(x + w * 0.34, -260); ctx.lineTo(x + w, z + 40); ctx.lineTo(x - w, z + 40); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; ctx.save(); ctx.translate(x, z + 20); ctx.scale(1, 0.2); hale(ctx, 0, 0, w * 1.7, '#ffe9b0', 0.8 * a); ctx.restore(); ctx.restore(); };

const uzakKus = (ctx, x, y, w, t) => { const k = 0.35 + 0.5 * Math.sin(t * 5); ctx.save(); ctx.strokeStyle = 'rgba(74,44,52,0.7)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - w, y - w * k); ctx.quadraticCurveTo(x - w * 0.4, y - w * 0.5 * k - 4, x, y); ctx.quadraticCurveTo(x + w * 0.4, y - w * 0.5 * k - 4, x + w, y - w * k); ctx.stroke(); ctx.restore(); };

const CEKIMLER = [
  // "Bir gün Mecnun, çölde Leylâ'sının peşine düşmüş, gidiyor."
  plan(0, 5.28, (u, t) => kamYol(t, [[-0.3, 480, 900, 1.0], [5.6, 640, 980, 1.18]]), (ctx, t) => {
    colKat(ctx, 'colGenis', colGenis, 0); const xl = 868 + 26 * t, x = 150 + 74 * t;
    for (let i = 0; i < 3; i++) uzakKus(ctx, 560 + i * 74 + 22 * t, 640 + (i % 2) * 36 - 6 * t, 20, t + i * 0.4); leylaIsik(ctx, xl, SIRT(xl) + 8, 0.62, t, gc(t, 0.9, 2.2) * (0.86 + 0.14 * Math.sin(t * 1.9)), 1);
    isikli(ctx, g => { const e = Math.atan((SIRT(x + 30) - SIRT(x - 30)) / 60) * 57.3; g.save(); g.fillStyle = 'rgba(92,44,30,0.30)'; for (let i = 0; i < 16; i++) { const X = Math.floor(x / 34) * 34 - 20 - i * 34; if (X < -300) break; g.beginPath(); g.ellipse(X, SIRT(X) + 10 + (i % 2) * 9, 10, 4, e / 57, 0, 7); g.fill(); } g.restore(); yuruyen(g, MC, x, SIRT(x) + 10, 60, t, { v: 74, har: 0.75, egim: 7, basEgim: -9, bak: [0.6, -0.5], elOn: [1.55 + 0.06 * Math.sin(t * 2), 1.0 + 0.08 * Math.sin(t * 1.6)] }); }, AKS);
    kumRuzgar(ctx, t, 0.5); colOt(ctx, 90, 1560, 1.5, t); colOt(ctx, 690, 1660, 1.7, t);
  }, { ton: 0.08, on: KUM }),
  // "Böyle aşkının derdine düşmüş…"
  plan(5.28, 7.42, KM(560, 900, 1.0, 960, { zoom: 0.08, dx: 18 }), (ctx, t) => {
    colBul(ctx, t, 0, 14, 420, 900, 1.3); leylaIsik(ctx, 886 + 8 * Math.sin(t), 1130, 0.92, t, 0.92, 1);
    isikli(ctx, g => { const p = bust(430, 800, 178, t, 0.8); yuz(p, 'acik', [0.75, -0.42], 0.95, 0, 0.5); p.don = 0.34; p.basEgim = -7 + 1.5 * Math.sin(t * 0.9); p.egim = 2; const k = gc(t, 5.5, 6.3); el(p, [-1.12, 2.92], [kar(1.12, 0.26, k), kar(2.6, 1.72, k)], 0, kar(-10, -62, k)); nefes(p, t, 1.4); insanCiz(g, MC, p, t); gozIsik(g, p, 0.95, t); }, AKS);
  }, { ton: 0.08, gec: { tip: 'sis', s: 0.8 }, on: KUM }),
  // "giderken de namaz kılan bir adamın önünden geçiyor."
  plan(7.42, 10.14, (u, t) => kamYol(t, [[7.0, 520, 1010, 1.12], [10.4, 570, 1050, 1.24]]), (ctx, t) => {
    namazYeri(ctx, t, 0); isikli(ctx, g => { namazOn(g, NM, 540, 1336, 78, t); }, AKS);
    const x = 540 + 255 * (t - 9.02); isikli(ctx, g => { yuruyen(g, MC, x, 1584, 82, t, { v: 255 / 1.35, har: 0.8, egim: 5, basEgim: -8, bak: [0.6, -0.55], elOn: [1.5, 1.0 + 0.08 * Math.sin(t * 1.6)] }); }, AKS); leylaIsik(ctx, x + 430, 1400, 0.74, t, 0.85 * gc(t, 7.6, 8.4), 1);
  }, { ton: 0.08, gec: { tip: 'iceri', s: 0.9, p: [560, 960], g: 1 }, on: KUM }),
  // "Adam hemen namazı bozuyor."
  plan(10.14, 11.50, KM(540, 900, 1.02, 960, { zoom: 0.05 }), (ctx, t) => {
    colBul(ctx, t, 0, 12, 620, 930, 1.35); const k = gc(t, 10.55, 11.05), h = gc(t, 10.8, 11.35);
    isikli(ctx, g => { const p = bust(500, 800, 158, t, 0.6); yuz(p, k > 0.4 ? 'genis' : 'acik', [0.85 * k, kar(0.8, -0.05, k)], kar(0.4, 0.95, k), 0.25 * h, -0.1 * h); p.don = 0.42 * k; p.basEgim = 3 * k; el(p, [kar(-0.30, -1.14, h), kar(1.86, 2.9, h)], [kar(0.34, 1.16, h), kar(1.7, 2.88, h)], kar(42, 6, h), kar(-46, -6, h)); nefes(p, t); insanCiz(g, NM, p, t); }, AKS);
    gorun(ctx, 1, c => bulanikFigur(c, g => yuruyen(g, MC, 930 + 150 * (t - 10.14), 1980, 178, t, { v: 150, har: 0.7, egim: 5, basEgim: -8 }), 7, 0.24));
  }, { gec: { tip: 'sis', s: 0.6 }, ton: 0.08, on: KUM }),
  // "'Ne yapıyorsun?' diyor. 'Ya, namaz kılan adamın önünden geçilir mi?' diyor."
  plan(11.50, 14.52, (u, t) => kamYol(t, [[11.3, 500, 910, 1.0], [14.8, 560, 920, 1.06]]), (ctx, t) => {
    colBul(ctx, t, 0, 12, 540, 940, 1.2); const d = gc(t, 11.7, 12.4), w = Math.sin(t * 4.2) * (t < 13.8 ? 1 : 0);
    isikli(ctx, g => {
      const q = bust(824, 850, 128, t, 2.1); yuz(q, 'acik', [kar(0.6, -0.8, d), 0.05], 0.8 * d + 0.2, 0, 0); q.don = kar(0.5, -0.4, d); q.basEgim = kar(4, -2, d); el(q, [-1.12, 2.92], [1.12, 2.92], 6, -6); nefes(q, t); insanCiz(g, MC, q, t);
      const p = bust(318, 800, 150, t, 0.6); yuz(p, 'acik', [0.8, 0.05], 0.35, 0.62, -0.25); p.agiz = soz(t, SN, p.agiz); p.don = 0.42; p.basEgim = 2 + 1.6 * w * 0.5; p.egim = 2.5; const e = gc(t, 11.5, 12.0) * (1 - gc(t, 13.9, 14.5)); el(p, [-1.14, 2.9], [kar(1.16, 1.95, e), kar(2.88, 1.62 + 0.07 * w, e)], 6, kar(-6, 64, e)); nefes(p, t); insanCiz(g, NM, p, t); }, AKS);
  }, { gec: { tip: 'sis', s: 0.6 }, ton: 0.08, on: KUM }),
  // "'Leylâ'nın aşkı benim gözümü kör etti, seni görmedim.'"
  plan(14.52, 18.18, KM(545, 900, 1.0, 960, { zoom: 0.09, dy: -12 }), (ctx, t) => {
    const n = gc(t, 15.6, 18.0); colBul(ctx, t, n, 14, 420, 900, 1.3); leylaIsik(ctx, 872, 1130, 0.92, t, 0.92 * gc(t, 15.1, 15.9) * (1 - 0.75 * gc(t, 17.2, 18.0)), 1);
    isikli(ctx, g => { const p = bust(440, 800, 176, t, 0.8), y = gc(t, 15.2, 15.8) * (1 - gc(t, 16.95, 17.3)), k = gc(t, 14.9, 15.7); yuz(p, 'acik', [kar(-0.5, 0.75, y), kar(0.1, -0.4, y)], 0.95, 0, 0.15); p.agiz = soz(t, SM, { acik: 0, gulum: 0.22 }); p.don = kar(-0.25, 0.3, y); p.basEgim = kar(2, -6, y) + 1.2 * Math.sin(t * 1.1); const s = gc(t, 17.0, 17.5); el(p, [-1.12, 2.92], [kar(1.12, 0.24, k), kar(2.92, 1.74, k)], 6, kar(-10, -62, k)); nefes(p, t, 1.3); insanCiz(g, MC, p, t); gozIsik(g, p, 0.9 * y, t); }, isikN(n));
  }, { ton: 0.1, gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => t < 16.8 ? KUM(ctx, t) : YLD(ctx, t) }),
  // "'Eğer Mevlâ'nın aşkı da seni kör etseydi…'"
  plan(18.18, 21.36, (u, t) => kamYol(t, [[17.8, 560, 1010, 1.22], [21.5, 560, 760, 1.0]]), (ctx, t) => {
    colKat(ctx, 'colGenis', colGenis, 1); samanyolu(ctx, t, 1); const a = gc(t, 18.9, 20.3); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 560, 60, 760, '#cfd8ff', 0.30 * a); hale(ctx, 560, 20, 420, '#fff3d4', 0.55 * a); ctx.restore(); nurDus(ctx, 560, 1240, 210, 0.55 * a, t);
    isikli(ctx, g => { const xm = 660, xn = 470, k = gc(t, 18.5, 19.3), u = gc(t, 19.0, 19.9); arkaKisi(g, NM, { x: xn, zemin: SIRT(xn) + 14, R: 58, faz: 0, har: 0, egim: 0, basEgim: kar(6, -1, u), elA: [-0.98, 2.95], elB: [0.98, 2.95] }, t); golge(g, xm, SIRT(xm) + 16, 100, 0.4); arkaKisi(g, MC, { x: xm, zemin: SIRT(xm) + 14, R: 56, faz: 0, har: 0, egim: 0, basEgim: kar(-5, 0, u), elA: [-0.98, 2.95], elB: [kar(0.98, 2.05, k), kar(2.95, -1.5, k)], elAcik: true }, t); }, GCE);
    colOt(ctx, 180, 1520, 1.4, t, 1);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 1.0 }, on: YLD }),
  // "'sen de beni görmezdin, namazına devam ederdin' diyor."
  plan(21.36, 24.86, (u, t) => kamYol(t, [[21.0, 540, 1040, 1.12], [25.2, 540, 985, 1.36]]), (ctx, t) => {
    namazYeri(ctx, t, 1); const a = gc(t, 21.5, 22.8); nurDus(ctx, 540, 1360, 200, 0.95 * a, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1080, 420, '#ffe9b4', 0.5 * a); ctx.restore();
    isikli(ctx, g => namazOn(g, NM, 540, 1336, 78, t, { gulum: 0.45, yuk: 0.8 }), { sol: true, a: 0.3, b: 0.16, isik: '#ffeec2', golge: '#2a2450' });
    const x = 540 + 190 * (t - 22.3), s = 0.62 * (1 - gc(t, 22.6, 23.9)); gorun(ctx, s, c => { c.save(); katman(c, g => yuruyen(g, MC, x, 1584, 82, t, { v: 190 / 1.35, har: 0.8, egim: 5, basEgim: -4 }), o => { o.globalCompositeOperation = 'source-atop'; o.fillStyle = 'rgba(150,170,230,0.42)'; o.fillRect(0, 0, 1080, 1920); }); c.restore(); });
    const r = rastgele(4); for (let i = 0; i < 22; i++) { const v = (t * (0.1 + r() * 0.1) + r()) % 1; parilti(ctx, 540 + (r() - 0.5) * 420, 1380 - 760 * v, 4 + 7 * r(), a * Math.sin(v * Math.PI) * 0.9, '#fff2cc'); }
  }, { gece: 1, ton: 0.1, gec: { tip: 'isik', s: 1.0, p: [540, 700], o: 1 }, on: YLD }),
  // sessizlik: adam başını eğer, söz kalbine iner
  plan(24.86, 26.62, KM(540, 900, 1.0, 960, { zoom: 0.09, dy: -10 }), (ctx, t) => {
    colBul(ctx, t, 1, 12, 540, 940, 1.2); gorun(ctx, 0.95, c => bulanikFigur(c, g => yuruyen(g, MC, 830 + 34 * (t - 24.86), 1220, 58, t, { v: 34, har: 0.6, egim: 4, basEgim: -5 }), 4, 0.1));
    isikli(ctx, g => { const k = gc(t, 25.0, 25.8), p = bust(430, 790, 172, t, 0.6); yuz(p, k > 0.75 ? 'kapali' : 'acik', [0.1 * (1 - k), 0.7 * k], 0.95, 0, kar(0, 0.3, k)); p.don = 0.1; p.basEgim = 7 * k; el(p, [-1.12, 2.92], [kar(1.12, 0.24, k), kar(2.92, 1.76, k)], 6, kar(-10, -62, k)); nefes(p, t, 1.3); insanCiz(g, NM, p, t); gozYasi(g, NM, p, 1, aralik(t, 25.5, 26.6)); }, GCE);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // kapanış: yıldızların altında yeniden kıyam
  plan(26.62, 33.2, (u, t) => kamYol(t, [[26.2, 540, 1010, 1.06], [33.2, 540, 930, 1.0]]), (ctx, t) => {
    colKat(ctx, 'kapanisCol', namazSabit, 1); samanyolu(ctx, t, 1); nurDus(ctx, 540, 1420, 190, 0.5, t); const xm = 800 + 16 * (t - 26.6); isikli(ctx, g => yuruyen(g, MC, xm, 1194, 26, t, { v: 16, har: 0.5, egim: 4, basEgim: -5 }), GCE);
    seccade(ctx, 540, 1330, 1540, 150, 214); testi(ctx, 246, 1366, 0.8); colOt(ctx, 60, 1520, 1.4, t, 1); colOt(ctx, 1000, 1560, 1.5, t, 1); isikli(ctx, g => namazArka(g, NM, 540, 1476, 92, t, { basEgim: 2 + Math.sin(t * 0.6) }), { sol: true, a: 0.26, b: 0.2, isik: '#ffeec2', golge: '#1a1f4c' });
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 1.0 }, on: YLD }),
];


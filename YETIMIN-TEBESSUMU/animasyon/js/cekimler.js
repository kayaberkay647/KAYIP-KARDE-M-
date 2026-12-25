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
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const BASLIK = { satir: [['Bir Yetimin', 116], ['Tebessümü', 158]], y: 236, ara: 1.2, son: 3.1, acik: 1 };
const KAP = { t0: 69.7, y: 236, satir: [['Merhameti büyütelim,', 102], ['sen de aramıza katıl', 102]], ren: ['#5f9a62', '#3d7547', '#234f30'], gece: false, el: 'aga' };

// Anlatıcı hiç görünmez; "ben küçükken" bölümünde yalnız mavi giysili adsız bir çocuk vardır. Ağız yalnız zenginin "Bu elimi nasıl silsem?" sözünde oynar.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);
const Q0 = KARAKTER, AG = Q0.aga, YT = Q0.yetim, MV = Q0.yolCocuk, MB = Q0.yolOlgun, YS = Q0.yolYasli, OG = Q0.ogul, BB = Q0.baba, N1 = Q0.kisi1, N3 = Q0.kisi3, NK = Q0.kisiKadin;
const BUL = { sol: false, a: 0.16, b: 0.20, isik: '#ffe9bd', golge: '#2f3c52' }, GUN = { sol: false, a: 0.20, b: 0.16, isik: '#fff0c4', golge: '#4a4060' }, GCE = { sol: true, a: 0.22, b: 0.30, isik: '#cfdcff', golge: '#1a1c44' };
const TOZ = (ctx, t) => havadaToz(ctx, t, 26, 0.6, '#fff0cc'), YLD = (ctx, t) => havadaToz(ctx, t, 18, 0.45, '#dfe6ff');
const kasBul = (ctx, t, gun = 0, px = 11, hx = 700, hy = 960, z = 1.25) => { bulanikSahne(ctx, 'kb' + gun + px + hx + z, g => kasabaSabit(g, gun), px, hx, hy, z, t, gun ? '#fff0c4' : '#efe6d0', 12); };
const derBul = (ctx, t, gun = 0, px = 10, hx = 540, hy = 1020, z = 1.3) => { bulanikSahne(ctx, 'db' + gun + px + hx + z, g => derinSabit(g, gun), px, hx, hy, z, t, gun ? '#fff0c4' : '#efe6d0', 12); };
const nurDus = (ctx, x, z, w, a) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(44px)'; ctx.fillStyle = gradD(ctx, -260, z, [[0, `rgba(255,240,200,${0.5 * a})`], [0.45, `rgba(255,236,190,${0.5 * a})`], [0.8, `rgba(255,232,176,${0.4 * a})`], [1, 'rgba(255,232,176,0)']]); ctx.beginPath(); ctx.moveTo(x - w * 0.4, -260); ctx.lineTo(x + w * 0.4, -260); ctx.lineTo(x + w, z + 40); ctx.lineTo(x - w, z + 40); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; ctx.save(); ctx.translate(x, z + 20); ctx.scale(1, 0.2); hale(ctx, 0, 0, w * 1.7, '#ffe9b0', 0.8 * a); ctx.restore(); ctx.restore(); };
const isiltilar = (ctx, x, y0, w, h, t, a, n = 24, th = 4) => { const r = rastgele(th); for (let i = 0; i < n; i++) { const v = (t * (0.12 + r() * 0.14) + r()) % 1; parilti(ctx, x + (r() - 0.5) * w, y0 - h * v, 4 + 8 * r(), a * Math.sin(v * Math.PI) * 0.9, '#fff0c4'); } };
// çocuğun başını okşayan yetişkin: yet solda, çocuk sağda
const oksa = (g, K, C, t, o) => { const { x = 380, cx = 668, z = 1560, R = 104, Rc = 94, sal = 18 } = o, ks = cx + sal * Math.sin(t * 3.1), kz = z - (5.86 + 0.3) * Rc * C.cocuk - 1.0 * Rc - (o.tak || 0.98) * Rc, p = dur(x, z, R, t, 0.3); golge(g, x, z + 4, R * 2, 0.4); p.egim = 3; p.don = 0.3; p.basEgim = 7; yuz(p, o.goz || 'mutlu', [0.7, 0.6], 0.8, 0, 0.7); el(p, [-1.1, 2.9], [1, 2], 6, 108); nefes(p, t); p.elB = hedef(p, 1, ks - 10, kz + 4); if (o.on) o.on(p); return { p, ks, kz }; };
const cocukDur = (g, C, t, o) => { const { cx = 668, z = 1560, Rc = 94 } = o, p = dur(cx, z, Rc, t, 1.4, C.cocuk); golge(g, cx, z + 4, Rc * 1.3, 0.36); yuz(p, o.goz || 'kapali', o.bak || [-0.5, -0.7], 0.85, 0, o.gulum === undefined ? 0.5 : o.gulum); p.basEgim = (o.eg || 0) + 2.4 * Math.sin(t * 3.1 - 0.4); el(p, [-1.0, 2.7], [1.0, 2.7], 6, -6); nefes(p, t); insanCiz(g, C, p, t); return p; };
const AX = t => 250 + 70 * t, CX = t => 1130 + 58 * (t - 5.6);

const CEKIMLER = [
  // "Bir çamurlu yolda, oldukça kibirli, mütekebbir, kötü bir adam ve zengin bir adam yürüyor."
  plan(0, 5.62, (u, t) => kamYol(t, [[-0.3, 500, 960, 1.0], [5.9, 720, 1010, 1.16]]), (ctx, t) => {
    kasaba(ctx, t); isikli(ctx, g => { [[N1, 850, 1318, 66, 0], [NK, 1000, 1310, 62, 1]].forEach(([K, x, z, R, f]) => { const k = gc(t, 1.6 + f * 0.7, 2.4 + f * 0.7), p = dur(x, z, R, t, f * 2); golge(g, x, z + 4, R * 1.8, 0.34); yuz(p, k > 0.6 ? 'kapali' : 'acik', [-0.7 * (1 - k), 0.6 * k], 0.5, 0, 0); p.basEgim = 9 * k * (f ? -1 : 1); el(p, [-0.34, 1.95], [0.34, 1.95], 40, -40); nefes(p, t); insanCiz(g, K, p, t); }); }, BUL);
    isikli(ctx, g => agaYan(g, AX(t), 1452, 92, t, { v: 70, har: 0.6, egim: -4, basEgim: -13, bak: [0.4, -0.5], elOn: [0.86, 2.35], elArka: [-0.62, 2.35] }), BUL);
  }, { ton: 0.1, on: TOZ }),
  // "Önünde de bir küçük çocuk yürüyor. Yol çamurlu."
  plan(5.62, 8.52, (u, t) => kamYol(t, [[5.3, 900, 1040, 1.10], [7.2, 1150, 1170, 1.34], [8.9, 1240, 1330, 1.62]]), (ctx, t) => {
    kasaba(ctx, t); isikli(ctx, g => { agaYan(g, AX(t) - 30, 1452, 92, t, { v: 70, har: 0.6, egim: -4, basEgim: -13, bak: [0.4, -0.5], elOn: [0.86, 2.35], elArka: [-0.62, 2.35] }); yuruyen(g, YT, CX(t), 1478, 82, t, { v: 58, har: 0.62, egim: 5, basEgim: 6, bak: [0.4, 0.5], elOn: [0.72, 1.9], elArka: [0.62, 2.0] }); }, BUL);
    ctx.save(); for (let i = 1; i < 13; i++) { const X = CX(t) - 30 - i * 36 - ((t * 58) % 36); ctx.fillStyle = 'rgba(44,28,17,0.5)'; ctx.beginPath(); ctx.ellipse(X, 1482 + (i % 2) * 14, 15, 5.5, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(226,196,150,0.4)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(X, 1484 + (i % 2) * 14, 16, 6, 0, 0.2, 2.9); ctx.stroke(); } ctx.restore(); const f = (t * 58 / (82 * 1.05) / Math.PI) % 1; sicrama(ctx, CX(t) + 18, 1486, f * 0.9, 9, 0.3);
  }, { gec: { tip: 'sis', s: 0.6 }, ton: 0.1, on: TOZ }),
  // "Çocuk da meğerse yetim. Yetim çocuk."
  plan(8.52, 11.98, KM(540, 905, 1.0, 960, { zoom: 0.09 }), (ctx, t) => {
    kasBul(ctx, t, 0, 9, 1700, 1000, 1.2); const x = 1010 - 118 * (t - 8.5); bulanikFigur(ctx, g => { yuruyen(g, BB, x, 1300, 74, t, { yon: -1, v: 118, har: 0.55, elArka: [1.0, 2.3], basEgim: 7, mutlu: 1 }); yuruyen(g, OG, x - 118, 1304, 66, t, { yon: -1, v: 118, har: 0.6, f: 1, elOn: [-1.0, 0.7], basEgim: -8, mutlu: 1 }); }, 3.4, 0.08);
    isikli(ctx, g => { const k = gc(t, 8.7, 9.6), s = gc(t, 10.2, 11.0), p = bust(620, 900, 186, t, 1.4, YT.cocuk); yuz(p, 'acik', [kar(0, kar(0.8, -0.8, sinirla((t - 8.6) / 2.6)), k) * (1 - s), kar(0.1, 0.75, s)], 0.95, 0, kar(-0.05, -0.35, s)); p.don = -0.2 * k * (1 - s); p.basEgim = 5 * s; el(p, [-0.98, 2.7], [0.98, 2.7], 6, -6); nefes(p, t); insanCiz(g, YT, p, t); }, BUL);
  }, { ton: 0.1, gec: { tip: 'sis', s: 0.8 }, on: TOZ }),
  // "Ben küçükken yetimlik çektiğim için yetimliği bilirim."
  plan(11.98, 15.32, (u, t) => kamYol(t, [[11.6, 560, 960, 1.0], [15.6, 640, 1000, 1.22]]), (ctx, t) => {
    const k = gc(t, 12.7, 13.8); babaOda(ctx, t, 0.5 * gc(t, 13.4, 15.0)); isikli(ctx, g => { asiliHirka(g, 760, 676, 1.06, t); for (const q of [-1, 1]) { g.save(); g.translate(760 + q * 36, 1352); g.fillStyle = '#6b4228'; g.strokeStyle = KONTUR; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 27, 40, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2f1c14'; g.beginPath(); g.ellipse(0, -13, 17, 19, 0, 0, 7); g.fill(); g.restore(); }
      const X = 556, Z = 1462, R = 92, B = R * MV.cocuk; golge(g, X, Z + 4, R * 1.4, 0.45); arkaKisi(g, MV, { x: X, zemin: Z, R, faz: 0, har: 0, egim: 1.5 * k, basEgim: kar(2, 9, k) + Math.sin(t * 0.8), elA: [-1.0, 2.8], elB: [kar(1.0, 2.0, k), kar(2.8, -0.35 + 0.05 * Math.sin(t * 2), k)] }, t); }, GCE);
  }, { gece: 1, ton: 0.12, gec: { tip: 'murekkep', s: 1.0 }, on: YLD }),
  // "Yetimin hâli şudur: Her başını okşayanda babasını arar. Yetim böyledir."
  plan(15.32, 20.62, (u, t) => kamYol(t, [[15.0, 560, 1010, 1.0], [18.0, 560, 1040, 1.14], [20.9, 590, 1050, 1.24]]), (ctx, t) => {
    kasBul(ctx, t, 1, 7, 1180, 1040, 1.1); const k = gc(t, 17.7, 18.7);
    if (k < 0.99) isikli(ctx, g => gorun(g, 1 - k, c => { const { p } = oksa(c, YS, MV, t, {}); insanCiz(c, YS, p, t); }), GUN); isikKisi(ctx, g => { const { p } = oksa(g, MB, MV, t, {}); insanCiz(g, MB, p, t); }, k, 420, 1080, 560);
    isikli(ctx, g => { cocukDur(g, MV, t, { goz: k > 0.35 ? 'acik' : 'kapali', bak: [-0.75, -0.75], gulum: kar(0.35, 0.6, k), eg: -8 * k }); const { p } = oksa(g, YS, MV, t, {}), [ex, ey] = elYeri(p, p.elB); gorun(g, 1 - k, c => elCiz(c, YS, 104, [ex, ey], 1, 'acik', t, derece(108 + 3))); }, GUN); isikKisi(ctx, g => { const { p } = oksa(g, MB, MV, t, {}), [ex, ey] = elYeri(p, p.elB); elCiz(g, MB, 104, [ex, ey], 1, 'acik', t, derece(111)); }, k, 640, 900, 120); isiltilar(ctx, 420, 1540, 460, 900, t, k);
  }, { ton: 0.08, gec: { tip: 'isik', s: 1.0, p: [700, 900], o: 1 }, on: TOZ }),
  // "Tâ ki kendisi baba oluncaya kadar."
  plan(20.62, 22.92, KM(560, 1040, 1.1, 960, { zoom: 0.10, dx: 16 }), (ctx, t) => {
    kasBul(ctx, t, 1, 8, 1500, 1040, 1.15); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 620, 1000, 620, '#ffe4a4', 0.45); ctx.restore();
    isikli(ctx, g => { const { p } = oksa(g, MB, OG, t, { sal: 14, tak: 1.1 }); insanCiz(g, MB, p, t); const c = cocukDur(g, OG, t, { goz: 'mutlu', gulum: 0.9, eg: -9 }); const [ex, ey] = elYeri(p, p.elB); elCiz(g, MB, 104, [ex, ey], 1, 'acik', t, derece(111)); }, GUN); isiltilar(ctx, 600, 1540, 560, 900, t, 0.8, 18, 7);
  }, { ton: 0.08, gec: { tip: 'sis', s: 0.8 }, on: TOZ }),
  // "Ben bunu ciğerlerine kadar yaşamış bir insanım."
  plan(22.92, 25.52, KM(540, 905, 1.0, 960, { zoom: 0.08 }), (ctx, t) => {
    bulanikSahne(ctx, 'odaB', g => babaOda(g, 0), 11, 560, 860, 1.25, t, '#cfdcff', 8); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 240, 560, 420, '#cfdcff', 0.4); ctx.restore();
    isikli(ctx, g => { const k = gc(t, 23.2, 24.0), p = bust(540, 900, 190, t, 0.6, MV.cocuk); yuz(p, 'acik', [-0.4 * (1 - k), kar(-0.3, 0.65, k)], 0.98, 0, -0.3); p.basEgim = 5 * k; el(p, [-0.98, 2.7], [kar(0.98, 0.26, k), kar(2.7, 1.5, k)], 6, kar(-6, -58, k)); nefes(p, t, 1.6); insanCiz(g, MV, p, t); gozYasi(g, MV, p, -1, aralik(t, 23.7, 25.2)); }, GCE);
  }, { gece: 1, ton: 0.12, gec: { tip: 'murekkep', s: 0.9 }, on: YLD }),
  // "Yolda yürüyorlar, çamurlu bir yolda. Bir yetim önde gidiyor,"
  plan(25.52, 29.08, (u, t) => kamYol(t, [[25.1, 540, 930, 1.0], [29.4, 560, 1060, 1.24]]), (ctx, t) => {
    derinYol(ctx, t); const v = t - 25.5; isikli(ctx, g => { const zc = 1430 - 11 * v, Rc = 78 - 1.8 * v; golge(g, 690, zc + 4, Rc * 1.3, 0.4); arkaKisi(g, YT, { x: 690 - 4 * v, zemin: zc, R: Rc, faz: t * 4.2, har: 0.7, egim: 0, basEgim: 3 }, t);
      const za = 1690 - 16 * v, Ra = 116 - 2.2 * v; golge(g, 330, za + 4, Ra * 2, 0.42); arkaKisi(g, AG, { x: 330 + 5 * v, zemin: za, R: Ra, faz: t * 3.1, har: 0.6, egim: 0, basEgim: -3, elA: [-1.5, 2.3], elB: [1.4, 2.4] }, t); }, BUL);
  }, { ton: 0.1, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // "arkadan oldukça kibirli, zengin bir herif yürüyor."
  plan(29.08, 33.18, (u, t) => kamYol(t, [[28.7, 500, 1000, 1.0], [30.4, 540, 960, 1.05], [33.5, 620, 900, 1.22]]), (ctx, t) => {
    derBul(ctx, t, 0, 9); const b = Math.abs(Math.sin(t * 3.1)) * 9; isikli(ctx, g => { const p = bust(650, 660 - b, 140, t, 0.3); yuz(p, 'yari', [-0.5, 0.75], 0.75, 0.15, -0.35); p.don = -0.2 + 0.25 * Math.sin(t * 0.9); p.basEgim = -5 + 1.5 * Math.sin(t * 3.1); p.basY = -0.05; const k = gc(t, 30.6, 31.3); el(p, [-1.16, 2.7], [kar(1.2, 0.46, k), kar(2.7, 1.1 + 0.03 * Math.sin(t * 3), k)], 6, kar(-6, -44, k)); agaCiz(g, p, t); }, BUL);
    isikli(ctx, g => { const bc = Math.abs(Math.sin(t * 4.2)) * 8, p = bust(300, 1150 - bc, 104, t, 1.4, YT.cocuk); yuz(p, 'acik', [0.1, 0.7], 0.8, 0, -0.1); p.basEgim = 4 + 1.6 * Math.sin(t * 4.2); el(p, [-0.98, 2.7 - 0.2 * Math.sin(t * 4.2)], [0.98, 2.7 + 0.2 * Math.sin(t * 4.2)], 6, -6); insanCiz(g, YT, p, t); }, BUL);
  }, { gec: { tip: 'sis', s: 0.6 }, ton: 0.1, on: TOZ }),
  // "Nasıl oluyorsa adamın ayağı kayıveriyor çamurda."
  plan(33.18, 36.12, (u, t) => kamYol(t, [[32.9, 880, 1040, 0.98], [34.6, 960, 1070, 1.04], [36.4, 1010, 1100, 1.14]]), (ctx, t) => {
    kasaba(ctx, t); const s = gc(t, 34.62, 34.92), d = gc(t, 34.98, 35.42), xa = 720 + 70 * Math.min(t, 34.7) - 70 * 33.2 + 60 * s; isikli(ctx, g => { yuruyen(g, YT, 1170 + 66 * (t - 33.2), 1480, 82, t, { v: 66, har: 0.6, egim: 5, basEgim: 6, bak: [0.4, 0.4], elOn: [0.72, 1.9], elArka: [0.62, 2.0] });
      if (d < 0.5) agaYan(g, xa, 1456, 92, Math.min(t, 34.7), { v: 70, har: 0.6 + 0.5 * s, egim: kar(-4, 26, s) * (1 + d), basEgim: kar(-13, 10, s), bak: [0.5, 0.6 * s], elOn: s > 0.02 ? [kar(0.86, 1.9, s), kar(2.35, -0.2, s) + 0.2 * Math.sin(t * 24) * s] : [0.86, 2.35], elArka: s > 0.02 ? [kar(-0.62, -1.7, s), kar(2.35, 0.1, s)] : [-0.62, 2.35] });
      else agaYan(g, xa + 10, 1456, 92, t, { dur: 1, diz: true, egim: kar(30, 50, sinirla(d * 2 - 1)), basEgim: 16, bak: [0.4, 0.7], elOn: [1.86, 1.7], elArka: [-0.9, 1.4] }); }, BUL);
    sicrama(ctx, xa + 60, 1462, (t - 34.7) / 0.6, 12, 0.6); sicrama(ctx, xa + 210, 1470, (t - 35.25) / 0.75, 24, 1);
  }, { ton: 0.1, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // "Elbisesi çamur olmasın diye elini altına veriyor."
  plan(36.12, 39.22, KM(540, 1010, 1.0, 960, { zoom: 0.08, dy: 14 }), (ctx, t) => {
    ctx.drawImage(onbellek('camurYakin', 1780, 2600, g => { g.translate(340, 300); camurZemin(g, -340, 1440, -300, 2300, 15); g.fillStyle = gradD(g, -300, 900, [[0, 'rgba(230,208,166,0.55)'], [1, 'rgba(230,208,166,0)']]); g.fillRect(-340, -300, 1780, 1300); }), -340, -300); birikinti(ctx, 190, 1010, 220, t); birikinti(ctx, 930, 1560, 200, t); const k = gc(t, 36.2, 36.9), X = 560, Y = 1130 + 8 * Math.sin(t * 1.6);
    isikli(ctx, g => { g.save(); g.lineJoin = 'round'; g.translate(0, 0); // kaldırılmış etek
      const e = 26 * Math.sin(t * 1.4) * 0.3; g.fillStyle = AG.ust.renk; g.strokeStyle = KONTUR; g.lineWidth = 7; g.beginPath(); g.moveTo(-60, -260); g.lineTo(560, -260); g.quadraticCurveTo(560, 160, 470, 420 + e - 40 * k); g.quadraticCurveTo(330, 520 + e - 60 * k, 180, 430 + e - 50 * k); g.quadraticCurveTo(40, 500 + e - 40 * k, -60, 400 + e); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = AG.ust.sirma; g.lineWidth = 16; g.beginPath(); g.moveTo(462, 396 + e - 40 * k); g.quadraticCurveTo(330, 494 + e - 60 * k, 180, 404 + e - 50 * k); g.quadraticCurveTo(40, 474 + e - 40 * k, -60, 376 + e); g.stroke(); g.strokeStyle = 'rgba(24,10,34,0.35)'; g.lineWidth = 9; for (const q of [60, 210, 340]) { g.beginPath(); g.moveTo(q, -240); g.quadraticCurveTo(q + 26, 120, q - 6, 380 + e - 50 * k); g.stroke(); }
      // çamura gömülen el
      g.fillStyle = 'rgba(40,24,14,0.5)'; g.beginPath(); g.ellipse(X, Y + 196, 350, 100, 0, 0, 7); g.fill(); const kol = [[X + 6, Y - 90], [X + 90, Y - 520], [X + 250, Y - 1060]]; tup(g, [[X + 36, Y - 250], kol[1], kol[2]], 330, AG.ust.renk); g.fillStyle = '#e9d9ba'; g.strokeStyle = KONTUR; g.lineWidth = 7; g.save(); g.translate(X + 22, Y - 160); g.rotate(0.14); g.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * 6.283, q = 1 + 0.07 * Math.sin(a * 9); i ? g.lineTo(Math.cos(a) * 206 * q, Math.sin(a) * 84 * q) : g.moveTo(206, 0); } g.closePath(); g.fill(); g.stroke(); g.restore(); elCiz(g, AG, 600, [X, Y + 40], 1, 'acik', t, derece(186)); g.restore(); }, BUL);
    // parmakların arasından taşan çamur
    ctx.save(); const r = rastgele(8); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, q = 1 + 0.12 * Math.sin(i * 2.3), x = X + Math.cos(a) * 250 * q, y = Y + 262 + Math.sin(a) * 70 * q, s = 34 + 26 * r(); ctx.globalAlpha = 0.95 * k; ctx.fillStyle = ['#6b482e', '#5a3c26', '#7b573a'][i % 3]; ctx.beginPath(); ctx.ellipse(x, y, s * 1.35, s * 0.74, 0.2 * Math.sin(i), 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(244,216,170,0.34)'; ctx.beginPath(); ctx.ellipse(x - s * 0.3, y - s * 0.26, s * 0.6, s * 0.16, 0, 0, 7); ctx.fill(); } for (let i = 0; i < 9; i++) { ctx.globalAlpha = k; camurLeke(ctx, X - 150 + i * 38, Y + 96 + 46 * Math.sin(i * 1.9), 24 + 14 * r(), t, 1, 0, i + 3); } ctx.restore(); sicrama(ctx, X, Y + 120, (t - 36.15) / 0.9, 30, 1.7);
  }, { gec: { tip: 'sis', s: 0.6 }, ton: 0.1, on: TOZ }),
  // "Eli çamurlu oluyor. Sağa sola bakıyor: 'Bu elimi nasıl silsem?'"
  plan(39.22, 43.80, (u, t) => kamYol(t, [[38.9, 560, 900, 1.06], [41.2, 540, 900, 1.0], [44.1, 540, 890, 1.1]]), (ctx, t) => {
    kasBul(ctx, t, 0, 10, 1240, 960, 1.25); isikli(ctx, g => { const y = t < 41.3 ? 1 : 0, b = Math.sin((t - 41.4) * 3.4), s = gc(t, 41.3, 41.7) * (1 - gc(t, 42.5, 42.8)), p = bust(480, 780, 160, t, 0.3); yuz(p, 'acik', [kar(0.8, b, s), kar(0.35, 0.05, s)], 0.3 + 0.5 * s, 0.55 * (1 - s) + 0.1, -0.5); if (t > 42.5) { p.goz.bak = [0.8, 0.35]; } p.agiz = soz(t, [[42.70, 43.62]], p.agiz); p.don = kar(0.3, 0.55 * b, s); p.basEgim = kar(4, 3 * b, s); const w = 0.05 * Math.sin(t * 9) * (t < 41 ? 1 : 0.3); el(p, [-1.16, 2.75], [1.95 + w, 0.42], 6, 16); nefes(p, t); agaCiz(g, p, t); const [ex, ey] = elYeri(p, p.elB); camurLeke(g, ex, ey + 4, 44, t, 1, 1, 2); camurLeke(g, ex - 22, ey - 52, 15, t, 1, 0, 5); camurLeke(g, ex + 20, ey - 58, 13, t, 1, 0, 6); }, BUL);
  }, { ton: 0.1, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // "Kötü adam ya, niyet de kötü."
  plan(43.80, 46.02, KM(520, 900, 1.06, 960, { zoom: 0.10, dx: 26, dy: 20 }), (ctx, t) => {
    kasBul(ctx, t, 0, 10, 1240, 960, 1.25); isikli(ctx, g => { const k = gc(t, 44.0, 44.8), p = bust(410, 760, 168, t, 0.3); yuz(p, 'yari', [0.85, 0.7], 0.2, 0.5, kar(-0.2, 0.55, k)); p.don = 0.5; p.basEgim = 6; el(p, [-1.16, 2.75], [kar(1.95, 1.9, k), kar(0.42, 0.5, k)], 6, kar(14, 22, k)); nefes(p, t); agaCiz(g, p, t); const [ex, ey] = elYeri(p, p.elB); camurLeke(g, ex, ey + 4, 46, t, 1, 1, 2); }, BUL);
    isikli(ctx, g => bulanikFigur(g, c => arkaKisi(c, YT, { x: 900, zemin: 1960, R: 128, faz: t * 4.2, har: 0.5, basEgim: 3 }, t), 5, 0.1), BUL);
  }, { gec: { tip: 'sis', s: 0.6 }, ton: 0.1, on: TOZ }),
  // "Niyet kötü. Çocuğun başına siliyor. Önündeki çocuğun başına, sırf elini silmek için."
  plan(46.02, 50.98, (u, t) => kamYol(t, [[45.7, 540, 940, 1.0], [48.0, 540, 960, 1.06], [51.3, 560, 1000, 1.24]]), (ctx, t) => {
    derBul(ctx, t, 0, 9); const k = gc(t, 46.55, 47.25), sl = t > 47.2 ? Math.sin((t - 47.2) * 5.4) : 0, cy = 1070, Rc = 124, hx = 690 + 40 * sl, hy = cy - 1.06 * Rc + 8 * Math.abs(sl), kir = gc(t, 47.3, 49.6); let P;
    isikli(ctx, g => { const p = bust(350, 700, 138, t, 0.3); yuz(p, t > 48.2 ? 'yari' : 'acik', [0.55, 0.85], 0.4, 0.4, 0.3 * k); p.don = 0.35; p.basEgim = 8; p.egim = 2; el(p, [-1.16, 2.75], [1.95, 0.42], 6, 20); const h = hedef(p, 1, hx, hy); p.elB = [kar(1.95, h[0], k), kar(0.42, h[1], k)]; p.elAciB = derece(kar(20, 118, k)); nefes(p, t, 0.6); P = p; agaCiz(g, p, t); }, BUL);
    isikli(ctx, g => { const c = bust(715, cy, Rc, t, 1.4, YT.cocuk); yuz(c, 'acik', [-0.1 + 0.3 * sl, kar(0.3, -0.75, gc(t, 47.2, 47.7))], 0.95, 0, 0.05); c.basEgim = 2.6 * sl * k; el(c, [-0.98, 2.7], [0.98, 2.7], 6, -6); nefes(c, t); insanCiz(g, YT, c, t); camurSac(g, 715, cy, Rc, kir); const [ex, ey] = elYeri(P, P.elB); if (k > 0.5) elCiz(g, AG, P.R, [ex, ey], 1, 'acik', t, P.elAciB + derece(P.egim)); camurLeke(g, ex, ey - 4, 38 * (1 - 0.45 * kir), t, 1, k < 0.5, 2); }, BUL);
  }, { gec: { tip: 'sis', s: 0.6 }, ton: 0.1, on: TOZ }),
  // "Fakat çocuk okşandığını zannediyor."
  plan(50.98, 53.78, KM(540, 900, 1.02, 960, { zoom: 0.10, dy: -14 }), (ctx, t) => {
    const k = gc(t, 51.6, 53.0); derBul(ctx, t, 0, 12, 540, 1000, 1.5); gorun(ctx, 0.8 * k, c => derBul(c, t, 1, 12, 540, 1000, 1.5)); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 820, 640, '#ffdf9c', 0.55 * k); ctx.restore();
    isikli(ctx, g => { const s = Math.sin(t * 3.0), p = bust(540, 900, 204, t, 1.4, YT.cocuk); yuz(p, 'acik', [0.1, kar(-0.3, -0.8, gc(t, 51.1, 51.7))], 1, 0, kar(0.0, 0.85, k)); p.basEgim = 3 * s; el(p, [-0.98, 2.7], [0.98, 2.7], 6, -6); nefes(p, t); insanCiz(g, YT, p, t); camurSac(g, 540, 900, 204, 1); const hx = 560 + 42 * s, hy = 900 - 1.14 * 204; tup(g, [[hx + 46, hy - 164], [hx + 120, hy - 330], [hx + 330, hy - 700]], 158, AG.ust.renk); g.save(); g.translate(hx + 22, hy - 92); g.rotate(0.3); g.fillStyle = '#e9d9ba'; g.strokeStyle = KONTUR; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, q = 1 + 0.07 * Math.sin(a * 9); i ? g.lineTo(Math.cos(a) * 104 * q, Math.sin(a) * 40 * q) : g.moveTo(104, 0); } g.closePath(); g.fill(); g.stroke(); g.restore(); elCiz(g, AG, 215, [hx, hy], 1, 'acik', t, derece(196)); camurLeke(g, hx + 4, hy - 6, 24, t, 0.8, 0, 2); }, BUL); isiltilar(ctx, 540, 1300, 800, 900, t, k, 22, 11);
  }, { ton: 0.08, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // "Öyle hoşuna gidiyor, mutlu oluyor ya…"  (çocuğun gönlünden geçen)
  plan(53.78, 56.26, (u, t) => kamYol(t, [[53.4, 570, 1050, 1.14], [56.6, 590, 1040, 1.26]]), (ctx, t) => {
    kasBul(ctx, t, 1, 8, 1180, 1040, 1.1); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 560, 960, 700, '#ffe2a0', 0.5); ctx.restore(); isikKisi(ctx, g => { const { p } = oksa(g, MB, YT, t, { tak: 1.12 }); insanCiz(g, MB, p, t); }, 0.95, 420, 1080, 560);
    isikli(ctx, g => { const p = cocukDur(g, YT, t, { goz: 'mutlu', gulum: 1, eg: -9 }); p.kizar = 1; camurSac(g, ...kafaMerkezi(p), 94, 0.7); gozYasi(g, YT, p, 1, aralik(t, 54.6, 56.0)); }, GUN); isikKisi(ctx, g => { const { p } = oksa(g, MB, YT, t, { tak: 1.12 }), [ex, ey] = elYeri(p, p.elB); elCiz(g, MB, 104, [ex, ey], 1, 'acik', t, derece(111)); }, 0.95, 640, 900, 120); isiltilar(ctx, 540, 1540, 700, 1000, t, 1, 28, 5);
  }, { ton: 0.06, gec: { tip: 'isik', s: 1.0, p: [560, 760], o: 1 }, on: TOZ }),
  // "Allah, o kötü niyetine rağmen diyor, adamın bütün günahlarını sildi."
  plan(56.26, 60.10, (u, t) => kamYol(t, [[55.9, 540, 1010, 1.12], [60.4, 540, 960, 1.0]]), (ctx, t) => {
    const k = gc(t, 57.0, 59.2); derinYol(ctx, t, 0); gorun(ctx, k, c => derinYol(c, t, 1)); nurDus(ctx, 540, 1470, 270, 1.35 * k);
    isikli(ctx, g => { const p = dur(540, 1480, 112, t, 0.3); golge(g, 540, 1484, 220, 0.42); const y = gc(t, 57.2, 57.9), s = gc(t, 58.8, 59.5); yuz(p, s > 0.6 ? 'kapali' : 'acik', [0, kar(0.5, -0.9, y)], kar(0.4, 1, y), 0.3 * (1 - y), kar(-0.3, 0.3, s)); p.basEgim = 0; const a = gc(t, 57.6, 58.6); el(p, [kar(-1.14, -1.95, a), kar(2.85, 1.5, a)], [kar(1.14, 1.95, a), kar(2.85, 1.5, a)], kar(6, -58, a), kar(-6, 58, a)); nefes(p, t); agaCiz(g, p, t); }, { sol: false, a: 0.2, b: 0.2 * (1 - k) + 0.06, isik: '#fff0c4', golge: '#2f3c52' }); lekeUcus(ctx, 540, 830, 112, t, 57.2); isiltilar(ctx, 540, 1500, 560, 1200, t, k, 30, 9);
  }, { ton: 0.08, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // "Bir yetimi sevindirdi çünkü."
  plan(60.10, 62.22, KM(545, 900, 1.02, 960, { zoom: 0.08 }), (ctx, t) => {
    derBul(ctx, t, 1, 11); isikli(ctx, g => { const p = bust(440, 790, 166, t, 0.3), k = gc(t, 60.3, 61.2); yuz(p, 'acik', [0.7, 0.5], 1, 0, kar(-0.1, 0.35, k)); p.don = 0.35; p.basEgim = 6; el(p, [-1.16, 2.75], [1.95, 0.62], 6, 16); nefes(p, t, 1.3); agaCiz(g, p, t); const [ex, ey] = elYeri(p, p.elB); camurLeke(g, ex, ey, 44 * (1 - 0.7 * k), t, 1 - k, 0, 2); g.save(); g.globalCompositeOperation = 'screen'; hale(g, ex, ey - 10, 190, '#ffe2a0', 0.85 * k); g.restore(); isiltilar(g, ex, ey + 40, 210, 330, t, k, 16, 13); gozYasi(g, AG, p, -1, aralik(t, 61.0, 62.2)); }, GUN);
  }, { gec: { tip: 'sis', s: 0.6 }, ton: 0.08, on: TOZ }),
  // "Niyeti de kötü olsa, bir yetim sevinmiş oldu."
  plan(62.22, 65.08, (u, t) => kamYol(t, [[61.9, 820, 1040, 1.06], [65.4, 1180, 1050, 1.16]]), (ctx, t) => {
    kasaba(ctx, t, 1); const x = 640 + 190 * (t - 62.2), h = 40 * Math.abs(Math.sin(t * 5.2)); isikli(ctx, g => { golge(g, x, 1484, 100, 0.34); yanKisi(g, YT, { x, zemin: 1480 - h * 0.6, R: 92, yon: 1, faz: t * 5.2, har: 1, kos: 0.62, basEgim: -9, mutlu: 1, gul: 1, elOn: [1.5, 0.1 + 0.3 * Math.sin(t * 5.2)], elArka: [-1.4, 0.2 - 0.3 * Math.sin(t * 5.2)] }, t); }, GUN);
    sicrama(ctx, x - 20, 1482, ((t * 5.2 / Math.PI) % 1) * 1.0, 10, 0.36); for (const [i, X, Y] of [[0, 1180, 700], [1, 1330, 620], [2, 1040, 600]]) guvercin(ctx, X + 46 * (t - 62.2), Y + 14 * Math.sin(t * 1.4 + i * 2) - 10 * (t - 62.2), 0.72, t, i * 1.3, 1, 0); isiltilar(ctx, x, 1460, 320, 560, t, 1, 18, 21);
  }, { ton: 0.06, gec: { tip: 'sis', s: 0.8 }, on: TOZ }),
  // "Çünkü hadis-i şerif: Bir yetimin ağlamasından arş titrer."
  plan(65.08, 69.5, (u, t) => kamYol(t, [[64.7, 540, 1130, 1.42], [66.6, 540, 1100, 1.36], [69.4, 540, 860, 1.0]]), (ctx, t) => {
    const k = gc(t, 67.5, 68.2), tit = k * (1 - 0.4 * gc(t, 68.5, 69.0)); ctx.save(); ctx.translate(5 * tit * Math.sin(t * 38), 4 * tit * Math.sin(t * 33 + 1)); ctx.fillStyle = gradD(ctx, -300, 1500, [[0, '#0b1436'], [0.45, '#22315f'], [0.8, '#4d5488'], [1, '#7b7299']]); ctx.fillRect(-400, -400, 1900, 2600); samanyolu(ctx, t, 1);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, -60, 900, '#fff0c8', 0.55 * k); for (let i = 0; i < 6; i++) { const u = (t - 67.35 - i * 0.24) / 1.7; if (u <= 0 || u >= 1) continue; ctx.strokeStyle = `rgba(255,238,196,${0.55 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)) * (1 - u * 0.4)})`; ctx.filter = 'blur(16px)'; ctx.lineWidth = 58 * (1 - 0.4 * u); ctx.beginPath(); ctx.ellipse(540, -40, 200 + 1150 * u, 120 + 900 * u, 0, 0, Math.PI); ctx.stroke(); } ctx.restore(); ctx.restore();
    ctx.fillStyle = '#1b2146'; ctx.beginPath(); ctx.moveTo(-400, 1400); ctx.quadraticCurveTo(540, 1290, 1480, 1400); ctx.lineTo(1480, 2300); ctx.lineTo(-400, 2300); ctx.fill(); ctx.fillStyle = gradD(ctx, 1340, 1900, [[0, '#4a5078'], [1, '#1f2446']]); ctx.beginPath(); ctx.moveTo(-400, 1450); ctx.quadraticCurveTo(540, 1340, 1480, 1450); ctx.lineTo(1480, 2300); ctx.lineTo(-400, 2300); ctx.fill();
    isikli(ctx, g => { const p = cokmus(540, 1440, 104, t, 1.4, YT.cocuk); golge(g, 540, 1446, 170, 0.5); const y = gc(t, 67.6, 68.3); yuz(p, y > 0.5 ? 'acik' : 'kapali', [0, -0.9 * y], 1, 0, -0.55); p.basEgim = 6 * (1 - y); el(p, [-0.5, 2.5], [0.5, 2.5], 40, -40); nefes(p, t, 1.4); insanCiz(g, YT, p, t); gozYasi(g, YT, p, -1, aralik(t, 65.6, 66.9)); gozYasi(g, YT, p, 1, aralik(t, 66.2, 67.5)); }, GCE);
  }, { gece: 1, ton: 0.1, gec: { tip: 'murekkep', s: 1.0 }, on: YLD }),
  // kapanış: temizlenmiş el, bu kez gerçekten okşuyor
  plan(69.5, 76, (u, t) => kamYol(t, [[68.6, 540, 1000, 1.06], [76, 540, 940, 1.0]]), (ctx, t) => {
    derinYol(ctx, t, 1); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1150, 560, '#ffe2a0', 0.35); ctx.restore(); const o = { x: 400, cx: 650, z: 1500, R: 92, Rc: 86, tak: 1.12, sal: 15 }; isikli(ctx, g => { const { p } = oksa(g, AG, YT, t, o); agaCiz(g, p, t); cocukDur(g, YT, t, { cx: 650, z: 1500, Rc: 86, goz: 'mutlu', gulum: 1, eg: -8 }); const [ex, ey] = elYeri(p, p.elB); elCiz(g, AG, 92, [ex, ey], 1, 'acik', t, derece(111)); }, GUN); isiltilar(ctx, 560, 1500, 620, 700, t, 0.8, 18, 17);
  }, { ton: 0.06, gec: { tip: 'isik', s: 1.1, p: [540, 800], o: 1 }, on: TOZ }),
];


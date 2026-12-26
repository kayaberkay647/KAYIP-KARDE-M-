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
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const dua = (p, k = 0) => { p.elA = [-0.5, 1.0 + k]; p.elB = [0.5, 1.0 + k]; p.dirA = [-1.36, 1.86 + k * 0.5]; p.dirB = [1.36, 1.86 + k * 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(16); p.elAciB = derece(-16); return p; };   // avuçlar göğe açık
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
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

const BASLIK = { satir: [['Zenginlik', 158], ['Duası', 186]], y: 236, ara: 1.06, son: 2.6, acik: 1 };
const KAP = { t0: 58.8, y: 236, satir: [['Paylaştıkça çoğalan', 104], ['gönüller burada', 112]], ren: ['#4f8f86', '#2f6f6a', '#17443f'], gece: false, el: 'zengin' };

// Anlatıcı hiç görünmez. Melek yalnız yumuşak bir ışıktır. Gencin ağzı yalnız kendi sözlerinde oynar.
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
const SON2 = { sol: true, a: 0.24, b: 0.22, isik: '#ffdca8', golge: '#5a3440' };
const GC = KARAKTER.genc, ZG = KARAKTER.zengin, YT = KARAKTER.yetim, KY = KARAKTER.kizY;
const S_GC = [[3.36, 4.82], [4.94, 5.92], [5.98, 6.98], [7.10, 8.12], [8.24, 10.0], [29.72, 32.54], [32.96, 34.22]];
const S_ML = [[12.3, 13.36], [13.88, 14.96], [15.04, 16.58], [16.70, 20.96], [21.66, 25.58], [27.36, 28.7], [44.32, 47.1]];
const sesi = t => S_ML.some(([a, b]) => t > a && t < b) ? 1 : 0;
const AY = { sol: true, a: 0.24, b: 0.28, isik: '#d6e0ff', golge: '#171a40' }, GCY = { sol: false, a: 0.24, b: 0.28, isik: '#ffc890', golge: '#1c1430' }, SICAK = { sol: true, a: 0.26, b: 0.18, isik: '#fff0c8', golge: '#4a2c30' };
const altinYag = (ctx, t, a, x0, x1, y1, n = 26) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; const r = rastgele(12); for (let i = 0; i < n; i++) { const v = (t * (0.45 + r() * 0.2) + r()) % 1, X = kar(x0, x1, r()), Y = -160 + (y1 + 160) * v * (0.4 + 0.6 * v); sikke(ctx, X, Y, 17 + r() * 8, i + t * 2, Math.cos(t * 5 + i * 1.7), Math.max(0, Math.sin(t * 6 + i))); } ctx.restore(); };
const kisiZ = (g, K, x, z, R, t, f, ayar, c) => { golge(g, x, z + 4, R * 1.5, 0.36); const p = dur(x, z, R, t, f, c === undefined ? (K.cocuk || 1) : c); ayar(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const isikYay = (ctx, x, y, r, a) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, '#ffe7b0', a); ctx.restore(); };
const geceOrt = (ctx, a) => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha *= a; ctx.fillStyle = '#6a72b0'; ctx.fillRect(-500, -500, 2200, 3000); ctx.restore(); };
// sofrada oturan fakirler (masanın arkasında)
const sofraHalki = (g, t, z, R) => { [[KARAKTER.yolYasli, 70, 0.4], [KARAKTER.kisiKadin, 288, 1.5], [KARAKTER.kisi1, 800, 2.2], [KARAKTER.kisi3, 1010, 0.9]].forEach(([K, x, f], i) => { const p = dur(x, z, R, t, f); const y = 0.5 + 0.5 * Math.sin(t * 1.5 + i * 1.8); yuz(p, y > 0.7 ? 'mutlu' : 'acik', [(540 - x) / 900, 0.3 * y], 0.4, 0, 0.75); p.don = (540 - x) / 3000; p.basEgim = 3 * Math.sin(t * 1.2 + i); el(p, [-0.62, 2.0], [kar(0.62, 0.34, y), kar(2.0, 1.1, y)], 40, kar(-40, -70, y)); nefes(p, t); insanCiz(g, K, p, t); }); };

const CEKIMLER = [
  // "Genç bir kardeşimiz varmış. Bir gün Allah'a yalvarmış, demiş ki"
  plan(0, 3.3, (u, t) => kamYol(t, [[-0.4, 540, 960, 1.0], [3.8, 520, 1060, 1.12]]), (ctx, t) => {
    fakirOda(ctx, t); const k = gc(t, 1.7, 2.6); isikli(ctx, g => { golge(g, 520, 1604, 260, 0.45); const p = cokmus(520, 1600, 118, t, 0.4); yuz(p, 'acik', [kar(0.25, 0, k), kar(0.75, -0.75, k)], kar(0.7, 0.9, k), 0, kar(-0.25, 0.05, k)); p.basEgim = kar(5, -2, k); if (k < 0.02) el(p, [-0.5, 2.4], [0.5, 2.4], 44, -44); else avuc(p, k); nefes(p, t); insanCiz(g, GC, p, t); }, GCY); kaseBos(ctx, 780, 1640, 1.05);
  }, { gece: 1, ton: 0.12, on: TOZ }),
  // "Allah'ım, dedem fukaraydı, babam fukaraydı, abim fukaraydı"
  plan(3.3, 7.02, (u, t) => kamYol(t, [[2.9, 540, 1000, 1.04], [7.4, 540, 970, 1.0]]), (ctx, t) => {
    fakirOda(ctx, t); [['dede', 216, 700, 3.9], ['babaF', 540, 560, 4.94], ['abiF', 864, 700, 5.95]].forEach(([k, x, y, t0], i) => hatira(ctx, x, y + 5 * Math.sin(t * 1.2 + i), 168, gc(t, t0, t0 + 0.6), g => { const K = KARAKTER[k], p = bust(x, y - 14, 74, t, 0.6 + i); yuz(p, 'acik', [0, 0.5], 0.8, 0, -0.1); p.basEgim = 3 * Math.sin(t * 0.9 + i); el(p, [-0.5, 2.2], [0.5, 2.2], 44, -44); insanCiz(g, K, p, t); }));
    isikli(ctx, g => { golge(g, 540, 1704, 260, 0.45); const p = cokmus(540, 1700, 122, t, 0.4), i = t < 4.9 ? -0.5 : t < 5.95 ? 0 : 0.5; yuz(p, 'acik', [i, -0.75], 0.9, 0, 0); p.agiz = soz(t, S_GC, p.agiz); p.basEgim = 6 * i; avuc(p, 1); nefes(p, t); insanCiz(g, GC, p, t); }, GCY);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.8 }, on: TOZ }),
  // "bana zenginlik ver. En azından ben fukara ölmeyeyim demiş."
  plan(7.02, 10.2, KM(540, 960, 1.0, 960, { zoom: 0.07 }), (ctx, t) => {
    fakirBul(ctx, t); isikli(ctx, g => { const p = bust(540, 950, 196, t, 0.4); yuz(p, 'acik', [0, -0.7], 0.95, 0, 0.1); p.agiz = soz(t, S_GC, { acik: 0, gulum: 0.1 }); p.basEgim = 2 * Math.sin(t * 1.4); avuc(p, 1); nefes(p, t); insanCiz(g, GC, p, t); gozYasi(g, GC, p, 1, aralik(t, 8.3, 10.2)); }, GCY);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.7 }, on: YLD }),
  // "Rabbü'l-Âlemîn meleği göndermiş. 'Git söyle o gence' demiş, 'ne istiyorsa verin.'"
  plan(10.2, 15.0, (u, t) => kamYol(t, [[9.8, 540, 760, 1.0], [12.4, 540, 830, 1.04], [15.4, 560, 1010, 1.16]]), (ctx, t) => {
    koy(ctx, t, 1); const v = yumusak(aralik(t, 10.2, 14.8)); isikYay(ctx, 540, -120, 900, 0.5 * gc(t, 10.2, 11) * (1 - 0.6 * v)); melekIsik(ctx, kar(500, 640, v) + 60 * Math.sin(v * 5), kar(60, 960, v), kar(0.7, 0.92, v), t, gc(t, 10.3, 11.2), sesi(t));
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 1.0 }, on: YLD }),
  // "Ama şu an 18 yaşında,"
  plan(15.0, 16.66, KM(540, 1010, 1.05, 960, { zoom: 0.05 }), (ctx, t) => {
    fakirOda(ctx, t, 0.35); isikli(ctx, g => { kisiZ(g, GC, 540, 1690, 126, t, 0.4, p => { yuz(p, 'acik', [0.2, -0.1], 0.6, 0, 0.35); p.basEgim = 2 * Math.sin(t * 1.4); el(p, [-0.32, 1.95], [0.34, 1.85], 42, -46); }); }, GCY); yasMadalyon(ctx, 850, 760, 1.15, 18, gc(t, 15.4, 15.9), t);
  }, { gece: 1, ton: 0.12, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // "şimdi verirsek 38 yaşına geldiğinde bütün zenginliğini geri alırız elinden."
  plan(16.66, 21.06, (u, t) => kamYol(t, [[16.2, 540, 960, 1.0], [21.5, 540, 1010, 1.1]]), (ctx, t) => {
    const k = gc(t, 19.5, 20.7); ctx.drawImage(onbellek('hazBos', 1720, 2350, g => { g.translate(320, 200); hazineSabit(g); }), -320, -200); gorun(ctx, 1 - k, c => hazine(c, t)); if (k > 0) ortuSol(ctx, 0.36 * k);
    isikli(ctx, g => { kisiZ(g, ZG, 540, 1500, 108, t, 0.4, p => { yuz(p, 'acik', [0, kar(-0.05, 0.6, k)], kar(0.4, 0.95, k), 0, kar(0.85, -0.45, k)); p.basEgim = kar(2 * Math.sin(t * 1.4), 6, k); el(p, [kar(-1.85, -1.12, k), kar(1.7, 2.92, k)], [kar(1.85, 1.12, k), kar(1.7, 2.92, k)], kar(-46, 6, k), kar(46, -6, k)); }); }, SICAK);
    gorun(ctx, 1 - k, c => altinYigini(c, 800, 1560, 130, 84, 90, 21, t, 16)); if (k > 0 && k < 1) { const r = rastgele(6), s = Math.sin(Math.PI * k); for (let i = 0; i < 60; i++) { const x = -100 + r() * 1280, y = 1500 - r() * 620 - 260 * k * r(); hale(ctx, x + 20 * Math.sin(t * 2 + i), y, 10 + 12 * r(), '#ffe39a', s); } }
    yasMadalyon(ctx, 850, 700, 1.05, Math.round(kar(18, 38, yumusak(aralik(t, 17.0, 18.7)))), gc(t, 16.6, 17.0), t);
  }, { ton: 0.16, gec: { tip: 'isik', s: 1.0, p: [540, 800], o: 0.35 }, on: TOZ }),
  // "Ama 38 yaşına kadar beklerse, zenginliği verelim, ömür boyu kalsın demiş."
  plan(21.06, 25.9, (u, t) => kamYol(t, [[20.6, 500, 1180, 1.24], [23.4, 540, 1040, 1.06], [26.4, 540, 980, 1.0]]), (ctx, t) => {
    const u = yumusak(aralik(t, 21.3, 24.4)), k = gc(t, 22.6, 23.4); yamac(ctx, t, c => { sabirAgaci(c, 650, 1520, u, t); isikli(c, g => { gorun(g, 1 - k, h => kisiZ(h, GC, 330, 1650, 92, t, 0.4, p => { yuz(p, 'acik', [0.6, 0.3], 0.4, 0, 0.6); p.don = 0.16; p.basEgim = 4; el(p, [-1.12, 2.92], [1.75, 1.7], 6, 24); })); gorun(g, k, h => kisiZ(h, ZG, 330, 1650, 92, t, 0.4, p => { yuz(p, t > 24.6 ? 'mutlu' : 'acik', [0.5, -0.5 * (1 - gc(t, 24.4, 24.8))], 0.6, 0, 0.9); p.don = 0.12; p.basEgim = -3; el(p, [-1.12, 2.92], [0.24, 1.74], 6, -62); })); }, GUN); }); if (u < 0.35) { const r = rastgele(3); for (let i = 0; i < 9; i++) { const v = (t * 1.1 + r()) % 1; damlaCiz(ctx, 330 + 1.75 * 92 + 30 + 80 * v, 1270 + 190 * v * v, 8, { hale: 0 }); } }
    yasMadalyon(ctx, 170, 760, 0.95, Math.round(kar(18, 38, yumusak(aralik(t, 21.5, 23.4)))), gc(t, 21.4, 21.9), t);
  }, { ton: 0.08, gec: { tip: 'isik', s: 1.0, p: [540, 760], o: 0.4 }, on: BHR }),
  // "Melek gence gidiyor ve pazarlık yapmaya çalışıyor."
  plan(25.9, 28.8, (u, t) => kamYol(t, [[25.5, 540, 1000, 1.0], [29.2, 560, 1010, 1.1]]), (ctx, t) => {
    const a = gc(t, 25.9, 27.0), q = 0.5 + 0.5 * Math.sin((t - 27.2) * 2.6); fakirOda(ctx, t, a); isikli(ctx, g => { kisiZ(g, GC, 300, 1690, 122, t, 0.4, p => { yuz(p, t < 27 ? 'genis' : 'acik', [0.7, -0.35], 0.9, 0, kar(0, 0.45, gc(t, 27, 27.5))); p.don = 0.26; p.basEgim = -4; el(p, [-1.12, 2.92], [kar(1.6, 0.24, gc(t, 26.8, 27.4)), kar(0.4, 1.74, gc(t, 26.8, 27.4))], 6, kar(20, -62, gc(t, 26.8, 27.4))); }); }, SICAK); melekIsik(ctx, kar(420, 780, a), kar(560, 960, a), 0.86, t, a, sesi(t));
    const b = gc(t, 27.2, 27.7); if (b > 0) { ctx.save(); ctx.globalAlpha *= b; kese(ctx, 640, 1330 + 18 * (q - 0.5), 1.0 + 0.14 * (1 - q)); for (let i = 0; i < 5; i++) sikke(ctx, 612 + i * 14, 1236 + 18 * (q - 0.5) - (i % 2) * 8, 15, i, 0.5, 0.5); ctx.restore(); ctx.save(); ctx.globalAlpha *= b; ctx.translate(920, 1400 - 18 * (q - 0.5)); ctx.scale(0.27 * (0.95 + 0.1 * q), 0.27 * (0.95 + 0.1 * q)); sabirAgaci(ctx, 0, 0, 1, t); ctx.restore(); }
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 0.9 }, on: YLD }),
  // "Genç diyor ki '38 yaşıma kadar yaşayacağımın garantisi var mı?' diyor."
  plan(28.8, 32.8, (u, t) => kamYol(t, [[28.4, 540, 970, 1.0], [33.2, 520, 970, 1.1]]), (ctx, t) => {
    fakirBul(ctx, t); melekIsik(ctx, 930, 620, 0.8, t, 1, 0); isikli(ctx, g => { const p = bust(470, 980, 184, t, 0.4), k = gc(t, 29.7, 30.2), h = gc(t, 31.0, 31.5); yuz(p, 'acik', [0.7, -0.45], 0.9, 0, 0.05); p.agiz = soz(t, S_GC, { acik: 0, gulum: 0.1 }); p.don = 0.2; p.basEgim = 3 * Math.sin(t * 2.2) - 2; el(p, [kar(-1.12, -1.75, h), kar(2.92, 1.55, h)], [kar(1.12, kar(1.62, 1.75, h), k), kar(2.92, kar(0.7, 1.5, h), k)], kar(6, -50, h), kar(-6, kar(8, 50, h), k)); if (k > 0.4 && h < 0.4) p.elTipB = 'isaret'; nefes(p, t); insanCiz(g, GC, p, t); }, SICAK); yasMadalyon(ctx, 190, 560, 0.92, 38, gc(t, 29.8, 30.3) * (1 - gc(t, 32.3, 32.8)), t);
  }, { gece: 1, ton: 0.1, gec: { tip: 'sis', s: 0.8 }, on: YLD }),
  // "'Zenginliği şimdi verin' diyor."
  plan(32.8, 34.5, KM(540, 960, 1.05, 960, { zoom: 0.05 }), (ctx, t) => {
    fakirBul(ctx, t, 13, 500, 900, 1.3); isikYay(ctx, 900, 420, 800, 0.5); isikli(ctx, g => { const p = bust(540, 960, 200, t, 0.4), k = gc(t, 32.9, 33.3); yuz(p, 'acik', [0.4, -0.55], 0.8, 0, 0.75); p.agiz = soz(t, S_GC, { acik: 0, gulum: 0.75 }); p.basEgim = 2 * Math.sin(t * 2.6); el(p, [kar(-1.12, -0.1, k), kar(2.92, 1.8, k)], [kar(1.12, 1.7, k), kar(2.92, 1.2, k)], kar(6, 46, k), kar(-6, 40, k)); nefes(p, t); insanCiz(g, GC, p, t); }, SICAK);
  }, { gece: 1, ton: 0.1, gec: { tip: 'iceri', s: 0.7, p: [600, 940], g: 0.5 }, on: YLD }),
  // "Zenginliği veriyorlar,"
  plan(34.5, 35.95, KM(540, 980, 1.02, 960, { zoom: 0.06 }), (ctx, t) => {
    hazine(ctx, t); isikYay(ctx, 540, 500, 900, 0.35); isikli(ctx, g => { kisiZ(g, ZG, 540, 1500, 112, t, 0.4, p => { yuz(p, 'mutlu', [0, -0.3], 0.8, 0, 1); p.basEgim = 3 * Math.sin(t * 3); el(p, [-1.7, 0.9], [1.7, 0.9], -30, 30); }); }, SICAK); altinYigini(ctx, 810, 1560, 130, 84, 90, 21, t, 16); altinYigini(ctx, 250, 1580, 110, 64, 60, 9, t, 16); altinYag(ctx, t, 1, 40, 1040, 1560);
  }, { ton: 0.14, gec: { tip: 'altin', s: 1.1, p: [930, 420], o: 0.6 }, on: TOZ }),
  // "ama 38 yaşına geldiğinde de geri alacaklar."
  plan(35.95, 38.45, (u, t) => kamYol(t, [[35.5, 540, 960, 1.0], [38.9, 540, 980, 1.1]]), (ctx, t) => {
    bulanikSahne(ctx, 'hazB', g => hazineSabit(g), 12, 540, 900, 1.15, t, '#ffd48a', 14); ctx.save(); ctx.lineJoin = 'round'; ctx.fillStyle = '#6d4128'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.beginPath(); ctx.rect(-340, 1380, 1760, 900); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8a5636'; ctx.fillRect(-340, 1380, 1760, 46); ctx.restore(); altinYigini(ctx, 230, 1420, 170, 110, 120, 31, t, 18); altinYigini(ctx, 870, 1420, 170, 96, 110, 14, t, 18); isikYay(ctx, 540, 1060, 460, 0.5); kumSaati(ctx, 540, 1430, 2.1, 0.25 + 0.5 * yumusak(aralik(t, 35.6, 38.6)), t); yasMadalyon(ctx, 540, 520, 1.2, 38, gc(t, 36.0, 36.5), t);
  }, { ton: 0.16, gec: { tip: 'sis', s: 0.7 }, on: TOZ }),
  // "Aradan seneler geçiyor."
  plan(38.45, 39.95, (u, t) => { const x = 420 + 330 * (t - 38); return { hx: x + 60, hy: 1050, sx: 540, sy: 960, z: 1.12 }; }, (ctx, t) => {
    const x = 420 + 330 * (t - 38); mevsimYol(ctx, t); isikli(ctx, g => yuruyen(g, ZG, x, 1396, 84, t, { v: 150, har: 0.9, egim: 2, basEgim: -2, bak: [0.4, 0], elOn: [0.7, 2.3], elArka: [-0.7, 2.3] }), GUN); mevsimHava(ctx, t, x + 60);
  }, { ton: 0.14, gec: { tip: 'yaprak', s: 0.9 }, on: TOZ }),
  // "Yaş oluyor 38, 39, 40."
  plan(39.95, 42.55, (u, t) => kamYol(t, [[39.5, 540, 1010, 1.06], [43, 540, 1050, 1.16]]), (ctx, t) => {
    kosk(ctx, t, 0); isikli(ctx, g => { kisiZ(g, KARAKTER.yolYasli, 846, 1500, 84, t, 1.2, p => { yuz(p, 'mutlu', [-0.4, 0], 0.5, 0, 0.8); p.don = -0.2; p.basEgim = 5; el(p, [-0.75, 1.75], [0.32, 1.9], 40, -40); }); kisiZ(g, YT, 676, 1540, 92, t, 2.1, p => { yuz(p, 'acik', [-0.5, -0.5], 0.9, 0, 0.9); p.don = -0.2; p.basEgim = -5; el(p, [-0.85, 1.6], [0.62, 1.8], 36, -36); }); kisiZ(g, ZG, 380, 1530, 100, t, 0.4, p => { yuz(p, 'acik', [0.5, 0.35], 0.5, 0, 0.9); p.don = 0.18; p.basEgim = 5; el(p, [-1.12, 2.92], [1.6, 1.7 + 0.03 * Math.sin(t * 2)], 6, 20); }); ekmekCiz(g, 380 + 1.6 * 100 + 26, 1530 - 586 + 178, 56, -0.05); }, GUN);
    const n = t < 41.25 ? 38 : t < 42.02 ? 39 : 40, t0 = n === 38 ? 40.35 : n === 39 ? 41.25 : 42.02; yasMadalyon(ctx, 540, 440, 1.2 + 0.12 * Math.sin(Math.PI * sinirla((t - t0) / 0.45)), n, gc(t, 40.2, 40.6), t);
  }, { ton: 0.1, gec: { tip: 'sis', s: 0.8 }, on: BHR }),
  // "Rabbü'l-Âlemîn'in meleği diyor ki 'Ya Rabbim, yaşı geçti, zenginliği almadık.'"
  plan(42.55, 47.18, (u, t) => kamYol(t, [[42.1, 540, 1010, 1.06], [47.6, 540, 900, 1.0]]), (ctx, t) => {
    kosk(ctx, t, 0); geceOrt(ctx, 0.92); ctx.save(); ctx.beginPath(); ctx.rect(-320, -200, 1720, 560); ctx.clip(); yildizlar(ctx, t, -300, -180, 1700, 520, 120, 19, 0.9); ctx.restore(); isikYay(ctx, 540, 1180, 330, 0.75); isikYay(ctx, 330, 900, 190, 0.4); isikYay(ctx, 750, 900, 190, 0.4);
    isikli(ctx, g => { kisiZ(g, ZG, 470, 1420, 60, t, 0.4, p => { yuz(p, 'acik', [0.5, 0.2], 0.4, 0, 0.9); p.don = 0.18; el(p, [-1.12, 2.92], [1.6, 1.8], 6, 20); }); kisiZ(g, KARAKTER.kisi3, 640, 1424, 58, t, 1.6, p => { yuz(p, 'mutlu', [-0.4, 0], 0.5, 0, 0.8); p.don = -0.2; p.basEgim = 4; el(p, [-0.9, 1.75], [0.3, 1.9], 40, -40); }); kisiZ(g, KARAKTER.kisiKadin, 752, 1424, 56, t, 2.4, p => { yuz(p, 'mutlu', [-0.4, 0], 0.5, 0, 0.7); p.don = -0.2; el(p, [-0.4, 1.95], [0.4, 1.9], 40, -40); }); ekmekCiz(g, 470 + 1.6 * 60 + 18, 1420 - 352 + 114, 32, 0); }, AY); melekIsik(ctx, 540 + 30 * Math.sin(t * 0.9), 470 + 14 * Math.sin(t * 1.3), 0.95, t, gc(t, 42.5, 43.3), sesi(t));
  }, { gece: 1, ton: 0.06, gec: { tip: 'sis', s: 1.0 }, on: YLD }),
  // "Allah diyor ki 'Dokunmayın.'"  (yalnız gök: ufukta ağaran sabah, ışık olduğu yerde durur)
  plan(47.18, 48.84, (u, t) => kamYol(t, [[46.8, 540, 700, 1.06], [49.2, 540, 660, 1.0]]), (ctx, t) => {
    colKat(ctx, 'colGenis', colGenis, 1); samanyolu(ctx, t, 1); isikYay(ctx, 540, 1200, 900, 0.45 + 0.4 * gc(t, 47.6, 48.8)); melekIsik(ctx, 540, 760, 0.62, t, 1 - 0.3 * gc(t, 48.0, 48.8), 0);
  }, { gece: 1, ton: 0.08, gec: { tip: 'sis', s: 0.9 }, on: YLD }),
  // "O fakir doyuruyor; geri almayın, kalsın."
  plan(48.84, 51.35, (u, t) => kamYol(t, [[48.4, 540, 1020, 1.04], [51.8, 540, 1100, 1.16]]), (ctx, t) => {
    kosk(ctx, t, 0); isikli(ctx, g => { sofraHalki(g, t, 1640, 86); const s = Math.sin(t * 2.6); kisiZ(g, ZG, 540, 1600, 96, t, 0.4, p => { yuz(p, 'mutlu', [0, 0.2], 0.5, 0, 1); p.basEgim = 3 * Math.sin(t * 1.5); el(p, [-1.62, 1.5], [0.95 + 0.14 * s, 1.35 - 0.1 * s], -20, 10); p.elTipB = 'yumruk'; }); kaseZ(g, 540 - 1.62 * 96 - 26, 1600 - 5.86 * 96 + 1.5 * 96 - 2, 0.92, t, '#c79a48'); uzunSofra(g, 1480, t); const X = 540 + (0.95 + 0.14 * s) * 96, Y = 1600 - 5.86 * 96 + (1.35 - 0.1 * s) * 96; g.save(); g.lineCap = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 19; g.beginPath(); g.moveTo(X + 6, Y - 44); g.lineTo(X - 30, Y + 190); g.stroke(); g.strokeStyle = '#a8703f'; g.lineWidth = 11; g.stroke(); g.restore(); kazanZ(g, 548, 1470, 0.86, t); elCiz(g, ZG, 96, [X, Y], 1, 'yumruk', t, 0.2); kisiZ(g, YT, 250, 1850, 92, t, 2.1, p => { yuz(p, 'mutlu', [0.2, -0.3], 0.8, 0, 1); p.basEgim = 4 * Math.sin(t * 2); el(p, [-0.5, 1.9], [0.5, 1.9], 40, -40); }); kisiZ(g, KY, 850, 1850, 88, t, 1.2, p => { yuz(p, 'mutlu', [-0.2, -0.3], 0.8, 0, 1); p.basEgim = -4 * Math.sin(t * 1.8); el(p, [-0.5, 1.9], [0.5, 1.9], 40, -40); }); }, GUN);
  }, { ton: 0.08, gec: { tip: 'isik', s: 1.0, p: [540, 860], o: 0.4 }, on: BHR }),
  // "Fakir doyurmak işte bu kadar önemlidir."
  plan(51.35, 53.65, KM(540, 1010, 1.04, 960, { zoom: 0.06 }), (ctx, t) => {
    bulanikSahne(ctx, 'koskB', g => { koskGok(g, 0); koskSabit(g, 0); }, 12, 540, 1010, 1.15, t, '#fff0c0', 14); const k = gc(t, 51.6, 52.3), z = 0.02 * Math.sin(t * 2); isikli(ctx, g => { kisiZ(g, YT, 730, 1760, 190, t, 2.1, p => { yuz(p, t > 52.5 ? 'mutlu' : 'acik', [-0.5, kar(-0.3, 0.2, k)], 0.95, 0, 1); p.don = -0.18; p.basEgim = -4 + 3 * Math.sin(t * 1.6); el(p, [-0.78, 1.72], [0.1, 1.86], 30, -34); }); kisiZ(g, ZG, 250, 1900, 172, t, 0.4, p => { yuz(p, 'mutlu', [0.5, 0.3], 0.5, 0, 0.9); p.don = 0.2; p.egim = 4; p.basEgim = 6; el(p, [0.2, 1.95], [1.72, 1.42 + z], 0, 30); }); kaseZ(g, 588, 1280, 1.5, t, '#4f7f78'); }, GUN); isikYay(ctx, 588, 1240, 260, 0.4 * k); isiltilar(ctx, 588, 1260, 400, 500, t, 0.7 * k, 18, 5);
  }, { ton: 0.08, gec: { tip: 'sis', s: 0.8 }, on: BHR }),
  // "Allah'ım, sen bizleri sevdiğin kullarından eyle."
  plan(53.65, 56.16, (u, t) => kamYol(t, [[53.2, 540, 1060, 1.1], [56.6, 540, 990, 1.0]]), (ctx, t) => {
    ufukYol(ctx, t); isikYay(ctx, 540, 560, 900, 0.3); isikli(ctx, g => { [[KARAKTER.yolYasli, 150, 1500, 84, 1.2], [KARAKTER.kisiKadin, 930, 1500, 82, 2.2], [YT, 316, 1610, 96, 2.1], [KY, 772, 1610, 92, 0.8], [ZG, 540, 1580, 104, 0.4]].forEach(([K, x, z, R, f]) => kisiZ(g, K, x, z, R, t, f, p => { yuz(p, K === ZG || K === KY ? 'kapali' : 'acik', [0, -0.75], 0.85, 0, 0.6); p.basEgim = 2 * Math.sin(t * 1.1 + f); avuc(p, 1); })); }, SON2); isiltilar(ctx, 540, 1600, 1000, 1000, t, 0.7, 26, 8);
  }, { ton: 0.14, gec: { tip: 'sis', s: 0.9 }, on: TOZ }),
  // "Yoruma amin yaz ve beğen."
  plan(56.16, 57.95, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    yamac(ctx, t, c => isikli(c, g => { kisiZ(g, YT, 420, 1720, 122, t, 2.1, p => { yuz(p, 'mutlu', [0.2, -0.3], 0.9, 0, 1); p.basEgim = 4 * Math.sin(t * 2.4); el(p, [-0.24, 1.7], [0.24, 1.8], 60, -60); }); kisiZ(g, KY, 670, 1720, 118, t, 0.8, p => { yuz(p, 'acik', [-0.2, -0.6], 0.9, 0, 1); p.basEgim = -3 * Math.sin(t * 2); el(p, [-0.5, 1.9], [1.25, 0.5 + 0.08 * Math.sin(t * 8)], 40, 14); }); }, GUN)); aminBalon(ctx, 540, 700, gc(t, 56.3, 56.8), t);
  }, { ton: 0.06, gec: { tip: 'sis', s: 0.7 }, on: BHR }),
  // kapanış: çiçekli yamaçta, meyveli ağacın yanında
  plan(57.95, 64.1, (u, t) => kamYol(t, [[57.5, 540, 960, 1.0], [64.4, 540, 950, 1.04]]), (ctx, t) => {
    yamac(ctx, t, c => isikli(c, g => { kisiZ(g, ZG, 440, 1650, 106, t, 0.4, p => { yuz(p, Math.sin(t * 0.9) > -0.2 ? 'mutlu' : 'acik', [0, 0], 0.6, 0, 0.9); p.basEgim = 3 + 1.6 * Math.sin(t * 1.2); el(p, [-0.24, 1.74], [1.12, 2.92], 62, -6); }); kisiZ(g, YT, 660, 1680, 112, t, 2.1, p => { yuz(p, Math.sin(t * 0.8 + 2) > -0.2 ? 'mutlu' : 'acik', [0, 0], 0.8, 0, 1); p.basEgim = -4 + 2 * Math.sin(t * 1.4); el(p, [-0.5, 1.9], [0.5, 1.9], 40, -40); }); }, GUN)); isiltilar(ctx, 540, 1640, 900, 900, t, 0.6, 22, 3);
  }, { ton: 0.05, gec: { tip: 'isik', s: 1.0, p: [540, 760], o: 0.35 }, on: BHR }),
];


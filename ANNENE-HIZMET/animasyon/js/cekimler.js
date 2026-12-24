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
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const kolBoya = (g, n, w, r, lw) => { g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = w + lw * 2; g.beginPath(); g.moveTo(...n[0]); g.quadraticCurveTo(...n[1], ...n[2]); g.stroke(); g.strokeStyle = r; g.lineWidth = w; g.stroke(); };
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

const BASLIK = { satir: [['Annene Hizmet', 142]], y: 160, son: 2.6, acik: 1 };
const KAP = { t0: 25.4, y: 330, satir: [['Annesini seven', 112], ['bizimle kalsın', 122]], ren: ['#a35a80', '#7d3a5e', '#562340'], el: 'evlat' };

// Anlatıcı hiç görünmez; bütün sözler anlatıma aittir, sahnedeki kimsenin ağzı oynamaz.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const Q0 = KARAKTER, AN = Q0.ana, AG = Q0.anaGenc, EV = Q0.evlat, EC = Q0.evlatCocuk, AT = Q0.ata, TR = Q0.torun;
const GUN = { sol: true, a: 0.26, b: 0.16, isik: '#fff2cc', golge: '#4a3040' }, GEC = { sol: false, a: 0.22, b: 0.34, isik: '#ffc27a', golge: '#1f2148' };
// oturduğu yerden doğrulma: d 1.35 → 0
const dogrul = (x, z, R, t, faz, e) => { const d = 1.35 * (1 - e), p = dur(x, z, R, t, faz); p.y += d * R; p.bacak = { A: [-0.55 - 0.25 * (1 - e), 5.55 - d], B: [0.55 + 0.25 * (1 - e), 5.55 - d] }; return p; };

const CEKIMLER = [
  // "Annene hizmet etmek, Kur'an okumandan daha hayırlıdır."
  plan(0, 2.92, (u, t) => kamYol(t, [[-1, 540, 900, 1], [2.1, 540, 908, 1.02], [3.6, 540, 1010, 1.07]]), (ctx, t) => {
    evOda(ctx, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 128, 1360, 190, '#fff0bc', 0.6); ctx.restore(); const g1 = aralik(t, -0.4, 1.0), x = kar(170, 432, g1), k = gc(t, 0.95, 1.4), v = gc(t, 1.4, 1.9), m = gc(t, 2.0, 2.4);
    isikli(ctx, g => { golge(g, 716, 1206, 190, 0.35); const a = cokmus(716, 1200, 88, t, 0.7); yuz(a, m > 0.5 ? 'mutlu' : 'acik', [-0.8, 0.35], 0.7, 0, 0.55 + 0.4 * m); a.don = -0.3; a.basEgim = -5 - 3 * m; const kx = kar(x + 150, 610, v), ky = kar(1070, 1000, v); el(a, [-0.6, 2.3], [0.6, 2.3], 40, -40); if (v > 0.02) { const h = hedef(a, 1, kar(660, 604, v), kar(1110, 1022, v)); a.elA = h; a.elAciA = derece(40); } nefes(a, t); insanCiz(g, AN, a, t);
      rahleCiz(g, 128, 1440, 0.92); if (k < 0.5) yuruyen(g, EV, x, 1390, 92, t, { v: 190, har: 0.7, elOn: [1.45, 1.6], elArka: [1.3, 1.75], bak: [0.5, 0] }); else { golge(g, 432, 1396, 220, 0.4); yanKisi(g, EV, { x: 432, zemin: 1390, R: 92, yon: 1, diz: true, egim: 4 + 4 * v, basEgim: -8, elOn: [1.5 + 0.35 * v, 1.1 - 0.1 * v], elArka: [1.35 + 0.35 * v, 1.3 - 0.1 * v], bak: [0.5, -0.4] }, t); } suKase(g, k < 0.5 ? x + 1.5 * 92 + 30 : kar(604, 646, v), k < 0.5 ? 1390 - 5.86 * 92 + 1.5 * 92 : kar(1084, 1000, v) - 30, 0.62, t); }, GUN);
    if (m > 0.2) sevgiKalp(ctx, 670, 860, t, 2.0, 5);
  }, { on: (ctx, t) => { huzme(ctx, t, 0.6, 900); havadaToz(ctx, t, 30, 0.8); } }),
  // "Annene hizmet etmek için ayağa kalkman,"
  plan(2.92, 5.16, KM(560, 1010, 1.02, 960, { zoom: 0.06, dx: 20 }), (ctx, t) => {
    evOda(ctx, t); const kalk = gc(t, 4.02, 4.36), kos = gc(t, 4.36, 4.82), ax = kar(1130, 880, aralik(t, 2.7, 4.6)), al = gc(t, 4.66, 4.86), ex = kar(330, 560, kos);
    isikli(ctx, g => { minderCiz(g, 330, 1452, 1.0); golge(g, ex, 1446, 170, 0.35); if (al < 0.5) testi(g, ax - 124, 1412 - 5.86 * 84 + 3.4 * 84 + 90, 0.92); yuruyen(g, AN, ax, 1412, 84, t, { yon: -1, v: 110, har: 0.55 * (1 - al), egim: 11 - 5 * al, basEgim: 4 - 10 * al, elOn: [1.35, 2.5], elArka: [1.15, 2.6], bak: [0.4, 0.2 - 0.5 * al] });
      if (kos < 0.03) { const p = kalk < 0.03 ? cokmus(330, 1430, 94, t, 0.3) : dogrul(330, 1440, 94, t, 0.3, kalk); yuz(p, 'acik', [0.85 * gc(t, 3.5, 3.8), -0.2], 0.6 + 0.4 * kalk, 0, 0.45); p.don = 0.3 * gc(t, 3.5, 3.8); p.basEgim = 3 * gc(t, 3.5, 3.8); el(p, [kar(-0.7, -1.4, kalk), kar(2.3, 2.2, kalk)], [kar(0.7, 1.5, kalk), kar(2.3, 1.7, kalk)], kar(40, 0, kalk), kar(-40, 20, kalk)); nefes(p, t); insanCiz(g, EV, p, t); } else yanKisi(g, EV, { x: ex, zemin: 1440, R: 94, yon: 1, faz: t * 9, har: 0.9 * (1 - al), kos: 0.3 * (1 - al), egim: 4, elOn: [1.4 + 0.5 * al, 1.9 + 0.5 * al], elArka: [1.2 + 0.4 * al, 2.0 + 0.6 * al], bak: [0.5, 0] }, t); if (al >= 0.5) testi(g, 762, 1412 - 5.86 * 84 + 3.4 * 84 + 90 - 12 * al, 0.92); }, GUN);
  }, { gec: { tip: 'sis', s: 0.7 }, on: (ctx, t) => { huzme(ctx, t, 0.6, 900); havadaToz(ctx, t, 26, 0.7); } }),
  // "sadaka vermenden daha hayırlıdır."  (altın terazide iki kefe)
  plan(5.16, 7.14, KM(540, 960, 1.0, 960, { zoom: 0.06 }), (ctx, t) => {
    bulanikSahne(ctx, 'yam_ter', g => { yamacSabit(g); yamacOn(g); }, 13, 540, 1000, 1.05, t, '#fffbe0', 16); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 800, 800, '#fff4cc', 0.5); ctx.restore(); const k = yumusak(aralik(t, 6.0, 6.7)), a = kar(-0.26, 0.24, k) + 0.03 * Math.sin((t - 6.7) * 9) * Math.exp(-3 * Math.max(0, t - 6.7)) * (t > 6.7 ? 1 : 0), dus = gc(t, 5.2, 5.4);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540 + 292, 1010 + 292 * Math.sin(a), 330, '#ffe6a0', 0.9 * k); ctx.restore();
    isikli(ctx, g => buyukTerazi(g, 540, 790, 292, a, c => { const r = rastgele(4); for (let i = 0; i < 26; i++) { const row = i < 11 ? 0 : i < 19 ? 1 : i < 24 ? 2 : 3, n = [11, 8, 5, 2][row], q = i - [0, 11, 19, 24][row]; sikke(c, (q - (n - 1) / 2) * 24 + r() * 6, -8 - row * 19, 21, r() * 0.4 - 0.2, 0.42 + r() * 0.3); } }, c => { c.save(); c.translate(0, 4); minderCiz(c, 34, 4, 0.42); const an = cokmus(40, -6, 41, t, 0.7); yuz(an, 'mutlu', [-0.5, 0.2], 0.6, 0, 0.9); an.basEgim = -5; el(an, [-1.15, 1.6], [0.6, 2.3], 20, -40); nefes(an, t); insanCiz(c, AN, an, t); yanKisi(c, EV, { x: -88, zemin: 2, R: 41, yon: 1, diz: true, egim: 7, basEgim: -4, elOn: [1.7, 1.2], elArka: [1.5, 1.4], bak: [0.4, -0.3] }, t); suKase(c, -8, -128, 0.32, t); c.restore(); }), { sol: false, a: 0.16, b: 0.10, isik: '#fff2c8' });
    // sadaka veren el: üstten altın bırakır
    ctx.save(); const hx = kar(-60, 232, dus) - 260 * gc(t, 6.1, 6.7), hy = 610; ctx.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const v = (t - 5.36 - i * 0.16) / 0.34; if (v > 0 && v < 1) sikke(ctx, 262 + 10 * Math.sin(i * 3), kar(650, 850, v * v), 21, i, Math.abs(Math.cos(v * 9 + i)) * 0.8 + 0.1); } kolBoya(ctx, [[hx - 420, hy - 190], [hx - 210, hy - 80], [hx - 24, hy - 8]], 92, EV.ust.renk, 7); elCiz(ctx, EV, 128, [hx, hy], 1, 'acik', t, derece(118)); ctx.restore(); if (k > 0.3) sevgiKalp(ctx, 850, 960, t, 6.35, 6);
  }, { gec: { tip: 'isik', s: 0.7, p: [540, 780], o: 0.35 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.9, '#fff6d4') }),
  // "Annenle sofraya oturup bir lokma annene yedirmen,"
  plan(7.14, 10.02, KM(540, 1010, 1.06, 960, { zoom: 0.12, dy: -20 }), (ctx, t) => {
    evOda(ctx, t); const al = gc(t, 8.0, 8.5), ver = gc(t, 8.8, 9.35), cig = gc(t, 9.4, 9.55), y = 0.5 + 0.5 * Math.sin(t * 8);
    isikli(ctx, g => { golge(g, 330, 1406, 200, 0.35); golge(g, 756, 1406, 200, 0.35); const a = cokmus(748, 1400, 100, t, 0.7); yuz(a, cig > 0.4 ? 'mutlu' : 'acik', [-0.75, 0.3 - 0.2 * ver], 0.75, 0, 0.6 + 0.35 * cig); a.don = -0.34; a.basEgim = -7 * ver; a.agiz.acik = 0.45 * ver * (1 - cig); a.basY = 0.012 * cig * Math.sin(t * 11); el(a, [-0.5, 2.3], [0.5, 2.3], 50, -50); nefes(a, t); insanCiz(g, AN, a, t);
      const p = cokmus(324, 1400, 106, t, 0.3); yuz(p, 'acik', [0.8, 0.5 - 0.6 * al], 0.6, 0, 0.7); p.don = 0.34; p.basEgim = 6; p.egim = 5 * ver; el(p, [-0.6, 2.2], [0.9, 2.2], 40, 0); const [ax, ay] = kafaMerkezi(a), H = [kar(kar(500, 520, al), ax - 0.55 * 100, ver), kar(kar(1200, 1090, al), ay + 0.92 * 100, ver)]; p.elB = hedef(p, 1, H[0], H[1]); p.elAciB = derece(kar(10, 52, ver)); nefes(p, t); insanCiz(g, EV, p, t); if (al > 0.05 && cig < 0.6) ekmekCiz(g, H[0] + 32, H[1] - 22, 23, 0.3); elCiz(g, EV, 106, H, 1, 'acik', t, derece(kar(10, 52, ver))); }, GUN);
    siniSofra(ctx, 540, 1372, t); if (cig > 0.3) sevgiKalp(ctx, 560, 760, t, 9.45, 5);
  }, { gec: { tip: 'iceri', s: 0.9, p: [832, 1010], g: 0.8 }, on: (ctx, t) => { huzme(ctx, t, 0.6, 900); havadaToz(ctx, t, 30, 0.8); } }),
  // "birçok nafile ibadetten,"  (gece, seccadesinde)
  plan(10.02, 11.74, KM(540, 1000, 1.0, 960, { zoom: 0.10, dy: 20 }), (ctx, t) => {
    evOda(ctx, t, 1); seccade(ctx, 420, 1376, 1500, 150, 190); const d = gc(t, 11.15, 11.55), o = gc(t, 11.0, 11.15) * (1 - gc(t, 11.45, 11.6));
    isikli(ctx, g => { anneYatak(g, t, 0, 860, 1424, 0.86, o); golge(g, 420, 1452, 190, 0.45); const p = cokmus(420, 1446, 96, t, 0.3); yuz(p, d > 0.3 ? 'acik' : 'kapali', [0.85 * d, 0.1], 0.5, 0, 0.35); p.don = 0.32 * d; p.basEgim = 6 - 5 * d; el(p, [-0.55, 1.55], [0.55, 1.55], 26, -26); nefes(p, t, 1.4); insanCiz(g, EV, p, t); for (const s of [-1, 1]) elCiz(g, EV, 96, elYeri(p, s < 0 ? p.elA : p.elB), s, 'acik', t, derece(-s * 26)); }, GEC);
  }, { gece: 1, ton: 0.14, gec: { tip: 'perde', s: 0.95, renk: '#2c3566', o: 0.55 }, on: (ctx, t) => havadaToz(ctx, t, 22, 0.6, '#ffd9a0') }),
  // "gece namazından daha hayırlıdır."  (annesinin üstünü örter)
  plan(11.74, 13.6, KM(560, 1000, 1.08, 960, { zoom: 0.10, dx: 14, dy: 10 }), (ctx, t) => {
    evOda(ctx, t, 1); const k = gc(t, 12.0, 12.75), op = gc(t, 12.85, 13.2); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 700, 1000, 420, '#ffd48a', 0.4 * k); ctx.restore();
    isikli(ctx, g => { anneYatak(g, t, k, 730, 1436, 1.08, 0); golge(g, 330, 1440, 220, 0.4); yanKisi(g, EV, { x: 330, zemin: 1438, R: 100, yon: 1, diz: true, egim: 9 + 5 * op, basEgim: 6, elOn: [kar(1.5, 1.95, k), kar(2.4, 0.92, k)], elArka: [kar(1.3, 1.75, k), kar(2.5, 1.25, k)], bak: [0.4, 0.3], mutlu: op > 0.5 }, t); }, GEC); if (op > 0.2) sevgiKalp(ctx, 640, 900, t, 12.8, 5);
  }, { gece: 1, ton: 0.14, gec: { tip: 'sis', s: 0.7 }, on: (ctx, t) => havadaToz(ctx, t, 22, 0.6, '#ffd9a0') }),
  // "Anneye, babaya iyilik yapmak"
  plan(13.6, 15.7, (u, t) => { const x = 60 + 120 * (t - 13.6); return { hx: x + 40, hy: 1010, sx: 540, sy: 960, z: 1.02 }; }, (ctx, t) => {
    mevsimYol(ctx, t); const x = 60 + 120 * (t - 13.6), e = 5 * Math.sin(t * 2.2);
    isikli(ctx, g => { const a = yuruyen(g, AT, x - 206, 1392, 92, t, { v: 120, har: 0.5, f: 1.1, egim: 3, elOn: [1.05, 2.0], bak: [0.4, -0.1] }); asa(g, a.elOn[0] + 2, 1402, 1402 - a.elOn[1] + 40, 0.8); yuruyen(g, AN, x + 232, 1396, 86, t, { v: 120, har: 0.5, f: 2.4, egim: 5, basEgim: -2, elOn: [0.6, 2.3], elArka: [-1.15, 1.9], bak: [0.4, 0] }); yuruyen(g, EV, x + 28, 1402, 96, t, { v: 120, har: 0.55, f: 0, elOn: [1.42, 1.72], elArka: [-1.25, 1.75], basEgim: -2, mutlu: Math.sin(t * 1.7) > 0.2 }); }, GUN);
    mevsimHava(ctx, t, x);
  }, { gec: { tip: 'yaprak', s: 1.1, ren: ['#f6cfca', '#fbe8e0', '#efb0ae', '#f3dcae', '#c9d08a'] }, on: (ctx, t) => { huzme(ctx, t, 0.6, 900); havadaToz(ctx, t, 26, 0.7); } }),
  // "ve itaat etmek en büyük farzlardandır."  (el öpme)
  plan(15.7, 18.18, (u, t) => kamYol(t, [[15.2, 600, 1000, 1.0], [16.9, 580, 1005, 1.08], [18.8, 590, 1000, 1.06]]), (ctx, t) => {
    evOda(ctx, t); const k = gc(t, 15.95, 16.4), al = gc(t, 16.75, 17.05);
    isikli(ctx, g => { golge(g, 930, 1206, 190, 0.35); golge(g, 700, 1206, 190, 0.35); const q = cokmus(944, 1200, 90, t, 1.9); yuz(q, 'mutlu', [-0.6, 0.2], 0.5, 0, 0.85); q.don = -0.25; q.basEgim = -4; el(q, [-0.6, 2.2], [0.6, 2.2], 40, -40); nefes(q, t); insanCiz(g, AT, q, t);
      golge(g, 292, 1440, 230, 0.4); yanKisi(g, EV, { x: 280, zemin: 1430, R: 98, yon: 1, diz: true, egim: 13 * k - 3 * al, basEgim: kar(0, 10, k) + 12 * al, elOn: [1.9, 0.62 - 0.5 * al], elArka: [1.8, 0.8 - 0.5 * al], bak: [0.4, 0.4], mutlu: k > 0.6 }, t);
      const a = cokmus(704, 1200, 88, t, 0.7); yuz(a, k > 0.6 ? 'mutlu' : 'acik', [-0.7, 0.4], 0.75, 0, 0.6 + 0.35 * k); a.don = -0.3; a.basEgim = -7 * k; const hx = kar(610, 548, k), hy = kar(1120, kar(1050, 1000, al), k); el(a, [-0.6, 2.2], [0.6, 2.2], 40, -40); a.elA = hedef(a, 1, hx, hy); a.elAciA = derece(76); nefes(a, t); insanCiz(g, AN, a, t); }, GUN); if (al > 0.3) sevgiKalp(ctx, 540, 850, t, 16.9, 7);
  }, { gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { huzme(ctx, t, 0.6, 900); havadaToz(ctx, t, 30, 0.8); } }),
  // "Bunun ispatı ise Allah'ın şu ayetidir:"
  plan(18.18, 21.04, KM(540, 990, 1.0, 960, { zoom: 0.13, dy: 50 }), (ctx, t) => {
    ctx.drawImage(onbellek('rahleOda', 1720, 2350, g => { g.translate(320, 200); rahleOda(g); }), -320, -200); const n = gc(t, 19.0, 20.4); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,236,184,${0.17 + 0.10 * n})`; ctx.filter = 'blur(18px)'; ctx.beginPath(); ctx.moveTo(446, 420); ctx.lineTo(634, 420); ctx.lineTo(860, 1500); ctx.lineTo(220, 1500); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; hale(ctx, 540, 1240, 420 + 160 * n, '#ffe9ac', 0.35 + 0.45 * n); ctx.restore();
    isikli(ctx, g => { golge(g, 128, 1424, 160, 0.4); golge(g, 930, 1424, 130, 0.4); const e = 1.2 * Math.sin(t * 1.1); yanKisi(g, EV, { x: 128, zemin: 1420, R: 82, yon: 1, diz: true, egim: 5 + e, basEgim: 9, elOn: [1.05, 2.3], elArka: [0.9, 2.35], bak: [0.4, 0.6] }, t); yanKisi(g, TR, { x: 930, zemin: 1420, R: 80, yon: -1, diz: true, egim: 5 - e, basEgim: 9, elOn: [1.05, 2.3], elArka: [0.9, 2.35], bak: [0.4, 0.6] }, t); }, { sol: false, a: 0.12, b: 0.12, isik: '#fff0c0' }); mushafRahle(ctx, 540, 1432, 0.84, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.17 + 0.03 * Math.sin(t + i), L = 760 * n, q = ctx.createRadialGradient(540, 1210, 30, 540, 1210, L + 40); q.addColorStop(0, `rgba(255,240,190,${0.26 * n})`); q.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(540, 1210); ctx.arc(540, 1210, L + 30, a - 0.045, a + 0.045); ctx.closePath(); ctx.fill(); } ctx.restore();
  }, { gec: { tip: 'iceri', s: 1.0, p: [540, 900], g: 0.6 }, on: (ctx, t) => havadaToz(ctx, t, 44, 0.9, '#fff0c4') }),
  // "Biz insana, anne babasına iyi davranmasını emrettik."  (önce anne çocuğunu yürütür; yıllar geçer, evlat annesini)
  plan(21.04, 24.62, (u, t) => ({ hx: 110 + 290 * (t - 21.0) + 40, hy: 1010, sx: 540, sy: 960, z: 1.03 }), (ctx, t) => {
    mevsimYol(ctx, t); const x = 110 + 290 * (t - 21.0), d = t > 22.86;
    isikli(ctx, g => { if (!d) { const a = Math.sin(t * 6) * 3; yuruyen(g, AG, x - 40, 1392, 94, t, { v: 170, har: 0.5, egim: 10, basEgim: 8, elOn: [1.62, 2.52], elArka: [1.3, 2.7], bak: [0.5, 0.6] }); golge(g, x + 152, 1404, 70, 0.4); yanKisi(g, EC, { x: x + 156, zemin: 1400, R: 88, yon: 1, faz: t * 7, har: 0.8, egim: a, basEgim: -6, elArka: [-0.8, -0.2 + 0.1 * Math.sin(t * 6)], elOn: [0.9, 0.2], bak: [0.4, -0.3] }, t); }
      else { yuruyen(g, EV, x - 78, 1396, 96, t, { v: 120, har: 0.5, egim: 5, basEgim: 5, elOn: [1.55, 1.9], elArka: [1.28, 1.5], bak: [0.5, 0.4], mutlu: Math.sin(t * 2.4) > 0.1 }); const p = yuruyen(g, AN, x + 92, 1398, 84, t, { v: 100, har: 0.42, f: 1.6, egim: 11, basEgim: -6, elOn: [1.3, 2.0], elArka: [-0.5, 2.2], bak: [0.4, 0.1] }); asa(g, p.elOn[0] + 2, 1408, 1408 - p.elOn[1] + 40, 0.8); elCiz(g, EV, 96, [x + 70, 1396 - 5.86 * 84 + 1.9 * 84], 1, 'acik', t, derece(80)); } }, GUN); mevsimHava(ctx, t, x);
  }, { gec: { tip: 'iceri', s: 1.1, p: [540, 1040], g: 0.9 }, on: (ctx, t) => { huzme(ctx, t, 0.5, 900); const v = aralik(t, 22.42, 23.3); if (v > 0 && v < 1) { const X = kar(1700, -640, v); ctx.save(); ctx.filter = 'blur(5px)'; const q = ctx.createLinearGradient(X - 300, 0, X + 300, 0); q.addColorStop(0, '#2c1c12'); q.addColorStop(0.35, '#6b4a32'); q.addColorStop(0.7, '#4a3222'); q.addColorStop(1, '#24160e'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(X - 300, -60); ctx.quadraticCurveTo(X - 250, 900, X - 330, 2000); ctx.lineTo(X + 340, 2000); ctx.quadraticCurveTo(X + 250, 900, X + 310, -60); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(24,14,8,0.5)'; ctx.lineWidth = 12; for (let i = -4; i < 5; i++) { ctx.beginPath(); ctx.moveTo(X + i * 66, -60); ctx.bezierCurveTo(X + i * 58 + 20, 500, X + i * 60 - 24, 1200, X + i * 70, 2000); ctx.stroke(); } ctx.restore(); } } }),
  // kapanış: çiçekli yamaçta üç kuşak
  plan(24.62, 30.5, KM(540, 985, 1.0, 960, { zoom: 0.04, dy: -20 }), (ctx, t) => {
    yamac(ctx, t, c => isikli(c, g => { const e = Math.sin(t * 1.3); golge(g, 540, 1668, 300, 0.35); arkaKisi(g, TR, { x: 728, zemin: 1672, R: 74, har: 0, egim: 0.8 * e, basEgim: -5 + e, elA: [-1.45, 1.7], elB: [1.1, 2.6] }, t); arkaKisi(g, EV, { x: 420, zemin: 1664, R: 82, har: 0, egim: 0.5 * e, basEgim: 7 + 0.6 * e, elA: [-1.1, 2.7], elB: [1.1, 2.6] }, t); arkaKisi(g, AN, { x: 584, zemin: 1668, R: 76, har: 0, egim: -1 + 0.5 * e, basEgim: -9 + 0.6 * e, elA: [-1.1, 2.6], elB: [1.12, 2.5] }, t); }, GUN));
  }, { ton: 0.12, gec: { tip: 'isik', s: 1.3, p: [540, 800], o: 0.4 }, on: (ctx, t) => { huzme(ctx, t, 0.5, 900); tacYaprakDus(ctx, t, 26, { boy: 13 }); } }),
];
// annenin yer yatağı: yastığa yaslanmış uyur; k: yorgan ne kadar çekildi (0 dizlerde, 1 omuzda); o: öksürme
function anneYatak(g, t, k, x, z, s, o) {
  g.save(); g.translate(x, z); g.scale(s, s); golge(g, 0, 10, 300, 0.4); g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 6; g.fillStyle = '#efe0c0'; g.beginPath(); g.roundRect(-250, -70, 500, 84, 30); g.fill(); g.stroke(); for (const [X, Y, w, a, c] of [[0, -330, 300, 0.03, '#a8563f'], [0, -290, 260, -0.04, '#fbf4e4']]) { g.save(); g.translate(X, Y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.roundRect(-w / 2, -80, w, 240, 46); g.fill(); g.stroke(); g.restore(); }
  const p = cokmus(0, -14 - 5 * o * Math.abs(Math.sin(t * 22)), 84, t, 0.7); yuz(p, 'kapali', [0, 0.3], 0.55, 0, 0.3 + 0.4 * k - 0.4 * o); p.basEgim = 9 - 3 * k; p.basY = 0.05; el(p, [-0.4, 1.9 - 0.75 * o], [0.4, 1.9], 50, -50); nefes(p, t, 1.6); insanCiz(g, AN, p, t); yorgan(g, -120, 120, kar(-160, -330, k) - 4 * Math.sin(t * 1.6), 0, 10 * Math.sin(k * Math.PI)); g.restore();
}


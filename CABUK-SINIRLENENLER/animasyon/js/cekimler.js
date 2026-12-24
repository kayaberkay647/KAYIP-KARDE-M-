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
// yakın plan: başın ortası (x, y)
const bust = (x, y, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = y + R + 0.3 * R * c; return p; };
const cokmus = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.3 * R * c; p.bacak = { diz: true }; return p; };
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const adim = (p, t, hiz, faz = 0) => { const s = Math.sin(t * 6.283 * hiz + faz); p.bacak = { A: [-0.45, 5.55 - 0.26 * Math.max(0, s)], B: [0.45, 5.55 - 0.26 * Math.max(0, -s)] }; p.egim = (p.egim || 0) + 1.6 * s; p.y -= 0.06 * p.R * Math.abs(s); };
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const giydir = (K, ust, o = {}) => Object.assign({}, K, { ust: Object.assign({}, K.ust, ust), alt: ust.renk || K.alt }, o);
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const ISIK = { sol: true, a: 0.24, b: 0.2 }, ISAG = { sol: false, a: 0.26, b: 0.2 };

const BASLIK = { satir: [['Çabuk', 118], ['Sinirlenenler', 146]], y: 170, son: 3.0 };
const KAP = { t0: 27.0, y: 352, satir: [['Kalbi temiz olanlar', 100], ['burada buluşuyor', 112]], ren: ['#b8524a', '#8e2f30', '#641c22'], el: 'usta' };

// Anlatıcı hiç görünmez. Bütün sözler anlatıma aittir; usta yalnız "bağırır, çağırır" denirken bağırır, onun dışında kimse konuşmaz.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const Q0 = KARAKTER, US = Q0.usta, CI = Q0.cirak, K1 = Q0.kalfa1, N1 = Q0.kisi1, N2 = Q0.kisi2, N3 = Q0.kisi3, N4 = Q0.kisi4, KN1 = Q0.kisiKadin, KZ1 = Q0.kizKucuk;
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ciz(ctx); ctx.restore(); };
const AKS = { sol: false, a: 0.30, b: 0.16, isik: '#ffc27a', golge: '#3a2a4a' };
const YET = giydir(KZ1, { renk: '#8a7a66', isik: '#a19078', kusak: '#6b5844', kusakKoyu: '#544434', cizgi: '#b7a283' }, { yanak: '#d98a80' });
// kulede taşınan kaplar: [x kayması, yükseklik sırası, tür, renk, kopma anı, yatay hız]
const KULE = [[0, 0, 1, 0, 4.36, -90], [4, 1, 1, 2, 4.30, 130], [-3, 2, 3, 1, 4.22, -190], [5, 3, 0, 3, 4.14, 220], [0, 4, 2, 0, 4.06, -260]];

const CEKIMLER = [
  // "Çabuk sinirlenen insanların kıymetini bilin."  (çarşıda kaşları çatık usta; eski dostu gülümseyerek omzuna dokunur)
  plan(0, 3.22, KM(1360, 1000, 1.0, 960, { zoom: 0.10, dy: 16 }), (ctx, t) => {
    carsi(ctx, t); isikli(ctx, g => { yuruyen(g, N4, 900 + 26 * t, 1336, 50, t, { v: 26, har: 0.6 }); yuruyen(g, KN1, 1900 - 30 * t, 1334, 48, t, { yon: -1, v: 30, har: 0.6, f: 1.2 }); }, { sol: true, a: 0.1, b: 0.12 });
    const k = gc(t, 0.9, 1.7), y = gc(t, 2.2, 2.9);
    isikli(ctx, g => { golge(g, 1160, 1416, 170, 0.45); golge(g, 1410, 1420, 210, 0.45); golge(g, 1628, 1428, 130, 0.45);
      const c = dur(1628, 1424, 86, t, 1.2, 0.84); yuz(c, 'acik', [-0.7, -0.4], 0.7, 0, 0.55); c.don = -0.25; c.basEgim = -4; el(c, [-0.5, 1.7], [0.5, 1.7], 50, -50); nefes(c, t); insanCiz(g, CI, c, t);
      const p = dur(1396, 1416, 100, t, 0.4); yuz(p, 'acik', [-0.5 * k, 0.15], -0.45 + 0.3 * y, 0.95 - 0.5 * y, -0.45 + 0.4 * y); p.don = -0.12 * k; p.basEgim = -2 * k; el(p, [-1.32, 2.5], [1.32, 2.5], 70, -70, 'yumruk'); nefes(p, t, 1.4);
      const d = dur(1150, 1412, 96, t, 2.0); yuz(d, 'acik', [0.8, 0], 0.5, 0, 0.75); d.don = 0.3; d.basEgim = 4; insanCiz(g, kizar(US, 0.35 * (1 - y)), p, t); const h = hedef(d, 1, 1396 - 100, 1416 - 5.86 * 100 + 40); el(d, [-1.0, 2.5], [kar(1.1, h[0], k), kar(2.6, h[1], k)], 0, 78 * k); nefes(d, t); insanCiz(g, N2, d, t); }, ISIK);
  }, { on: (ctx, t) => { huzme(ctx, t, 0.6, 940); havadaToz(ctx, t, 30, 0.7); } }),
  // "Onlar hemen kızar,"  (çırağın elindeki bakır kule devrilir)
  plan(3.22, 5.34, (u, t) => { const s = Math.exp(-5 * Math.max(0, t - 4.62)) * (t > 4.62 ? 1 : 0); return { hx: 540 + 10 * s * Math.sin(t * 60), hy: 960 + 12 * s * Math.sin(t * 47), sx: 540, sy: 960, z: 1.0 + 0.05 * sinirla(u, 0, 1.4) }; }, (ctx, t) => {
    atolye(ctx, t); const g1 = gc(t, 4.25, 4.75), w = Math.sin(t * 9) * (1 - gc(t, 4.1, 4.3)), yk = 1404, R = 92;
    isikli(ctx, g => { golge(g, 330, 1408, 160, 0.4); golge(g, 780, 1412, 200, 0.45);
      const c = dur(330, 1404, R, t, 1.2, 0.84); c.egim = 4 * w - 5 * gc(t, 4.05, 4.3); yuz(c, 'genis', [0.5, -0.5 + 0.9 * g1], 0.9, 0, -0.2 - 0.3 * g1); c.don = 0.2; el(c, [-0.62, 1.35 - 0.6 * g1], [0.62, 1.35 - 0.6 * g1], 40 - 60 * g1, -40 + 60 * g1); insanCiz(g, CI, c, t);
      const p = dur(780, 1408, 104, t, 0.4); yuz(p, g1 > 0.3 ? 'genis' : 'acik', [-0.75, 0.2 + 0.2 * g1], 0.4 - 1.0 * gc(t, 4.5, 4.9), gc(t, 4.5, 4.9), 0.3 - 0.95 * g1); p.don = -0.28; p.basY = -0.05 * g1; p.egim = -3 * g1; el(p, [kar(-1.05, -1.5, g1), kar(2.6, 1.55, g1)], [kar(1.05, 1.5, g1), kar(2.6, 1.55, g1)], -20 * g1, 20 * g1, g1 > 0.6 ? 'yumruk' : 'acik'); nefes(p, t); insanCiz(g, kizar(US, gc(t, 4.55, 5.2)), p, t); const hy = 1408 - 5.86 * 104 - 1.35 * 104; buhar(g, 780 - 108, hy, -1, 150, t, gc(t, 4.75, 5.1)); buhar(g, 780 + 108, hy, 1, 150, t + 0.3, gc(t, 4.75, 5.1)); }, ISAG);
    const X0 = 330 + 4 * w, Y0 = yk - 5.86 * R * 0.84 + 1.3 * R * 0.84; for (const [dx, n, tip, c, t0, vx] of KULE) { const yy = Y0 - [0, 66, 132, 236, 330][n], [x, y, a] = dusen(t, t0, X0 + dx * 3 + w * n * 7, yy, vx, 1424 + (n % 3) * 18), k = t < t0; sekerKap(ctx, x, y, k ? 0.03 * w * n : a, 0.92, tip, BKR[c]); }
    for (const [x, t0] of [[290, 4.9], [420, 4.96], [200, 5.0]]) { const u = (t - t0) / 0.6; if (u > 0 && u < 1) for (let i = 0; i < 6; i++) { const a = Math.PI * (1.1 + 0.16 * i); ctx.strokeStyle = `rgba(255,226,160,${1 - u})`; ctx.lineWidth = 6 * (1 - u) + 1; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (30 + 60 * u), 1420 + Math.sin(a) * (30 + 60 * u)); ctx.lineTo(x + Math.cos(a) * (56 + 110 * u), 1420 + Math.sin(a) * (56 + 110 * u)); ctx.stroke(); } }
  }, { gec: { tip: 'perde', s: 0.95, renk: '#8e3b34', o: 0.55 }, on: (ctx, t) => havadaToz(ctx, t, 24, 0.6, '#ffd9a0') }),
  // "bağırır, çağırır,"
  plan(5.34, 6.98, (u, t) => ({ hx: 560 + 5 * Math.sin(t * 38) * gc(t, 5.4, 5.6), hy: 960 + 4 * Math.sin(t * 31), sx: 540, sy: 960, z: 1.0 + 0.09 * sinirla(u, 0, 1.4) }), (ctx, t) => {
    atolyeBulanik(ctx, t, 14, 640, 930, 1.5); ctx.save(); ctx.globalCompositeOperation = 'multiply'; hale(ctx, 640, 760, 1100, '#e8855a', 0.35); ctx.restore(); const b = Math.max(0, Math.sin((t - 5.36) * 8.4)) * gc(t, 5.34, 5.5) * (1 - gc(t, 6.75, 6.95)), a = 0.55 + 0.45 * b, w = Math.sin(t * 13);
    isikli(ctx, g => { const p = bust(668, 720, 178, t, 0.4); yuz(p, 'genis', [-0.8, 0.35], -0.7, 1, -0.55); p.agiz.acik = a; p.agiz.genis = 0.45 + 0.3 * b; p.agiz.boy = 1.75; p.don = -0.32; p.basEgim = -5 + 3 * w * b; p.basY = -0.06 * b; el(p, [-1.75, 0.75 + 0.18 * w], [1.55, 1.05 - 0.16 * w], -36, 16); p.elTipA = 'isaret'; p.elTipB = 'yumruk'; insanCiz(g, kizar(US, 1), p, t); buhar(g, 668 - 196, 690, -1, 230, t, 1); buhar(g, 668 + 196, 690, 1, 230, t + 0.4, 1); }, ISAG); sesDalga(ctx, 590, 830, -1, t, 0.4 + 0.6 * b);
    bulanikFigur(ctx, g => arkaKisi(g, CI, { x: 170 - 10 * b, zemin: 2010, R: 178, faz: 0, har: 0, basEgim: 7 + 3 * b, egim: -2 }, t), 9, 0.22);
  }, { gec: { tip: 'iceri', s: 0.55, p: [780, 760], g: 0.9 } }),
  // "hatta sinirden böyle elleri falan titrer"  (elindeki kahve tıngır tıngır)
  plan(6.98, 9.3, KM(540, 960, 1.18, 960, { zoom: 0.12, dy: 50 }), (ctx, t) => {
    atolyeBulanik(ctx, t, 18, 480, 960, 1.8); const a = gc(t, 7.2, 7.9) * (1 - 0.7 * gc(t, 9.2, 9.8)), n = a * Math.sin(t * 46), m = a * Math.sin(t * 39 + 1), X = 540 + 9 * n, Y = 1120 + 7 * m;
    isikli(ctx, g => { const p = bust(540, 470, 214, t, 0.4); yuz(p, 'acik', [0.1, 0.9], -0.55, 0.95, -0.7); p.agiz.acik = 0.05; p.basEgim = 2 + 0.8 * n; el(p, [-1.0, 2.4], [1.0, 2.4]); p.elA = hedef(p, 1, X - 118, Y + 74); p.elB = hedef(p, 1, X + 118, Y + 74); p.elAciA = derece(58); p.elAciB = derece(-58); nefes(p, t, 1.6); insanCiz(g, kizar(US, 0.85), p, t); fincan(g, X, Y, 1.32, n, t); for (const s of [-1, 1]) elCiz(g, kizar(US, 0.85), 214, [X + s * 118, Y + 74], s, 'acik', t, derece(-s * 58)); }, ISAG); damlalar(ctx, X, Y - 60, t, a, '#6b3a1e');
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,244,214,${0.85 * a})`; ctx.lineWidth = 7; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = 226 + i * 34 + 6 * Math.sin(t * 30 + i), h = 46 - 8 * i; ctx.beginPath(); ctx.moveTo(540 + s * q, 1130 - h); ctx.quadraticCurveTo(540 + s * (q + 20), 1130, 540 + s * q, 1130 + h); ctx.stroke(); } ctx.restore();
  }, { gec: { tip: 'sis', s: 0.6 }, on: (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#ffd9a0') }),
  // "ama kalplerinde hiçbir kötülük yoktur."  (göğsündeki ışıktan gönül bahçesine)
  plan(9.3, 12.6, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => {
    atolyeBulanik(ctx, t, 18, 480, 960, 1.8); ctx.fillStyle = 'rgba(40,22,16,0.28)'; ctx.fillRect(-400, -300, 1900, 2500); const k = gc(t, 9.3, 10.0), ac = aralik(t, 10.35, 11.75), v = Math.pow(1 + 0.10 * Math.max(0, Math.sin((t - 9.4) * 7.4)), 2), s = (74 * gc(t, 9.35, 9.9) * v) * (1 - ac) + 74 * ac + 2300 * Math.pow(ac, 2.6), Hx = 540, Hy = 1018 + 60 * yumusak(ac) - 100 * ac * ac;
    isikli(ctx, g => { const p = bust(540, 560, 176, t, 0.4); yuz(p, 'kapali', [0, 0.4], 0.5, 0, 0.35 + 0.3 * k); p.basEgim = 4; el(p, [-1.0, 2.5], [0.52, 1.62], 0, -62); nefes(p, t, 1.6); insanCiz(g, kizar(US, 0.5 * (1 - k)), p, t); }, ISIK);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, Hx, Hy, 330 + 120 * v, '#ffe2a0', 0.8 * k * (1 - ac)); ctx.restore();
    if (s > 2) { ctx.save(); ctx.beginPath(); kalpYol(ctx, Hx, Hy, s); ctx.clip(); ctx.translate(0, -230 * (1 - yumusak(ac))); havz(ctx, t); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 900, 700, '#fff6d4', 0.55); ctx.restore(); isikli(ctx, g => { golge(g, 540, 1062, 130, 0.25); const p = dur(540, 1062, 52, t, 1.1); yuz(p, 'mutlu', [0, 0], 0.4, 0, 0.9); el(p, [-2.0, 0.55], [2.0, 0.55], -20, 20); nefes(p, t); insanCiz(g, US, p, t); golge(g, 720, 1070, 90, 0.25); const c = dur(720, 1068, 48, t, 2.0, 0.84); yuz(c, 'mutlu', [0, 0], 0.4, 0, 0.9); el(c, [-1.1, 2.0], [1.1, 1.0], 0, 20); nefes(c, t); insanCiz(g, CI, c, t); }, { sol: true, a: 0.2, b: 0.05, isik: '#fff6d8' });
      for (const [x, y, q, f, d] of [[434, 772, 0.5, 0, 1], [646, 770, 0.46, 2, -1]]) guvercin(ctx, x, y + 4 * Math.sin(t * 2 + f), q, t, f, d, 1); for (let i = 0; i < 6; i++) { const u = (t - 10.4) * 0.34 + i * 0.13; guvercin(ctx, -140 + 1300 * u, 640 - 160 * Math.sin(u * 2.4 + i * 0.5) + 60 * (i % 3), 0.5 + 0.08 * (i % 3), t, i, 1); } ctx.restore();
      if (ac < 0.92) { ctx.save(); ctx.lineJoin = 'round'; for (const [w, c, a] of [[34, '#ffcf7a', 0.45], [13, '#fff2cf', 0.95]]) { ctx.strokeStyle = rgba(c, a * (1 - ac * 0.7)); ctx.lineWidth = w * (0.4 + 0.6 * Math.min(1, s / 74)); ctx.beginPath(); kalpYol(ctx, Hx, Hy, s); ctx.stroke(); } ctx.restore(); } }
  }, { ton: 0.2, gec: { tip: 'sis', s: 0.8 }, on: (ctx, t) => { if (t > 10.9) tacYaprakDus(ctx, t, 20, { boy: 13 }); havadaToz(ctx, t, 36, 0.8, '#fff2cc'); } }),
  // "Onların en kötü planı anlık sinirlenmeleridir."  (gizli plan açılır: minik bir öfke bulutu… ve dağılır)
  plan(12.6, 16.85, (u, t) => kamYol(t, [[12.0, 540, 930, 1.0], [14.2, 540, 1000, 1.08], [15.4, 540, 960, 1.04], [17.4, 540, 930, 1.0]]), (ctx, t) => {
    atolyeBulanik(ctx, t, 12, 620, 900, 1.45); ctx.fillStyle = 'rgba(26,18,44,0.42)'; ctx.fillRect(-400, -300, 1900, 2500); const ac = gc(t, 12.9, 13.9), ciz = aralik(t, 13.7, 14.7), cik = gc(t, 14.6, 15.05), yum = gc(t, 15.45, 16.0), dag = gc(t, 15.95, 16.5), sus = 1 - gc(t, 15.3, 15.9), cak = Math.max(0, Math.sin((t - 14.95) * 19)) * (t > 14.95 && t < 15.35 ? 1 : 0);
    isikli(ctx, g => { const p = bust(540, 590, 158, t, 0.4); yuz(p, yum > 0.5 ? 'mutlu' : 'acik', [0.5 * Math.sin(t * 1.6) * (1 - cik), 0.85 - 0.6 * cik], kar(-0.35, 0.6, yum), 0.85 * sus, kar(0.15, 0.8, yum)); p.basEgim = 3 * Math.sin(t * 1.1) + 4 * yum; p.basY = 0.06; el(p, [-1.0, 2.6], [1.0, 2.6]); const kol = [[540 - 330 * kar(0.3, 1, ac), 1146], [540 + 330 * kar(0.3, 1, ac), 1146]]; p.elA = yum > 0.02 ? hedef(p, 1, kar(kol[0][0], 330, yum), kar(1146, 1010, yum)) : hedef(p, 1, ...kol[0]); p.elB = yum > 0.02 ? hedef(p, 1, kar(kol[1][0], 750, yum), kar(1146, 1010, yum)) : hedef(p, 1, ...kol[1]); p.elAciA = derece(kar(20, -14, yum)); p.elAciB = derece(kar(-20, 14, yum)); nefes(p, t); insanCiz(g, kizar(US, 0.4 * cik * (1 - yum)), p, t); }, { sol: false, a: 0.34, b: 0.36, isik: '#ffb45c', golge: '#241a3c' });
    ctx.fillStyle = gradD(ctx, 1010, 1960, [[0, '#8a5a38'], [0.25, '#74472b'], [1, '#432617']]); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(96, 1040); ctx.lineTo(984, 1040); ctx.lineTo(1300, 1900); ctx.lineTo(-220, 1900); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a3520'; ctx.fillRect(-400, 1900, 1900, 400);
    isikli(ctx, g => { parsomen(g, 540, 1236, 660, 330, ac, ciz, t, yum); for (const s of [-1, 1]) if (yum < 0.5) elCiz(g, US, 158, [540 + s * (330 * kar(0.12, 1, ac) + 8), 1150], s, 'acik', t, derece(-s * 24)); }, { sol: false, a: 0.2, b: 0.22, isik: '#ffcf86', golge: '#241a3c' }); kandilMasa(ctx, 892, 1236, 1.0, t); kandilMasa(ctx, 188, 1236, 0.9, t + 2);
    const by = 1180 - 150 * cik; ofkeBulut(ctx, 540, by - 30 * dag, kar(0.2, 1.05, cik) * (1 + 0.05 * cak + 0.2 * dag), t, cik * (1 - dag), yum); if (cak > 0.2) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, by + 90, 420, '#ffe9a0', 0.55 * cak); ctx.restore(); ctx.save(); ctx.translate(540, by + 74); ctx.scale(1.25, 1.25); ctx.fillStyle = '#ffe27a'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(28, 0); ctx.lineTo(10, 40); ctx.lineTo(36, 40); ctx.lineTo(-18, 102); ctx.lineTo(-2, 56); ctx.lineTo(-28, 56); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if (dag > 0) for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.4, d = (t - 15.95) * (150 + 20 * (i % 4)); kelebek(ctx, 540 + Math.cos(a) * d * 1.1 + 18 * Math.sin(t * 3 + i), by - 30 + Math.sin(a) * d * 0.5 - 110 * (t - 15.95) + 14 * Math.sin(t * 5 + i * 2), (1.2 + 0.25 * (i % 3)) * dag, t + i, ['#f2c14e', '#fff6e2', '#e88a6a', '#8fc7c2'][i % 4]); }
  }, { ton: 0.26, gec: { tip: 'murekkep', s: 1.2 }, on: (ctx, t) => havadaToz(ctx, t, 34, 0.8, '#ffdf9c') }),
  // "Çabuk sinirlenen insanlar genellikle"  (akşam: usta, darılan çırağının gönlünü almaya gelir)
  plan(16.85, 20.05, KM(540, 980, 1.0, 960, { zoom: 0.10, dx: -20 }), (ctx, t) => {
    atolye(ctx, t); aksam(ctx, 420, 1050, 1200, 0.75); const g1 = aralik(t, 16.6, 18.35), x = kar(1180, 668, 1 - Math.pow(1 - g1, 1.6)), m = gc(t, 18.7, 19.3), d = gc(t, 18.3, 18.55), k = gc(t, 18.45, 19.05);
    isikli(ctx, g => { golge(g, 330, 1412, 240, 0.4); minderCiz(g, 330, 1412, 1.1); const c = cokmus(330, 1394, 96, t, 1.2, 0.84); yuz(c, m > 0.6 ? 'mutlu' : 'acik', [kar(-0.2, 0.8, k), kar(0.9, -0.5, k)], 0.8, 0, kar(-0.55, 0.8, m)); c.don = 0.3 * k; c.basEgim = kar(9, -5, k); el(c, [-0.5, 2.3], [kar(0.5, 1.2, m), kar(2.3, 1.5, m)], 40, kar(-40, 24, m)); nefes(c, t); insanCiz(g, CI, c, t); sekerKap(g, 120, 1420, 1.3, 0.8, 1, BKR[0]); sekerKap(g, 200, 1436, -1.4, 0.7, 0, BKR[2]);
      if (d < 0.5) { yuruyen(g, US, x, 1410, 98, t, { yon: -1, v: 240, har: 0.7, elOn: [1.25, 1.55], elArka: [-0.4, 2.4], basEgim: 4 }); ekmekCiz(g, x - 1.25 * 98 - 26, 1410 - 5.86 * 98 + 1.55 * 98 - 16, 46, 0.1); } else { golge(g, 668, 1414, 200); const p = yanKisi(g, US, { x: 668, zemin: 1410, R: 98, yon: -1, diz: false, faz: 0.5, har: 0, egim: 9 * k, basEgim: 9 * k, elOn: [1.25 + 0.55 * k, 1.55 + 0.25 * k], elArka: [-0.3, 2.4], bak: [0.4, 0.5] }, t); ekmekCiz(g, 668 - (1.25 + 0.55 * k) * 98 - 30 - 12 * k, 1410 - 5.86 * 98 + (1.55 + 0.32 * k) * 98 + 8 * k, 46, 0.1); } }, AKS);
    if (m > 0.4) for (let i = 0; i < 5; i++) { const v = (t - 19.0 - i * 0.12) / 1.2; if (v > 0 && v < 1) { ctx.save(); ctx.globalAlpha = Math.sin(v * Math.PI); ctx.fillStyle = '#e88a74'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); kalpYol(ctx, 236 + 46 * i + 12 * Math.sin(t * 3 + i), 800 - 170 * v, 13 + 4 * (i % 3)); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  }, { gec: { tip: 'iceri', s: 1.0, p: [540, 1000], g: 0.6 }, on: (ctx, t) => { huzme(ctx, t, 0.5, 900, '#ffcf8a'); havadaToz(ctx, t, 28, 0.7, '#ffd9a0'); } }),
  // "en vicdanlı,"  (karlı akşamda yetim kıza yeleğini ve ekmeğini verir)
  plan(20.05, 21.86, KM(520, 1010, 1.08, 960, { zoom: 0.09 }), (ctx, t) => {
    kapiDis(ctx, t, 0.9); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(120,132,178,0.55)'; ctx.fillRect(-400, -300, 1900, 2500); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 560, 980, 560, '#ffb45c', 0.62); ctx.restore(); karOrtu(ctx); const k = gc(t, 20.2, 20.9), m = gc(t, 20.8, 21.3);
    isikli(ctx, g => { golge(g, 360, 1404, 130, 0.35); const c = dur(360, 1400, 92, t, 1.2, 0.64), n = (1 - k) * Math.sin(t * 40) * 1.6; c.x += n; yuz(c, m > 0.5 ? 'mutlu' : 'genis', [0.8, -0.2], 0.8, 0, kar(-0.1, 0.9, m)); c.don = 0.3; el(c, [-0.4, 1.5], [kar(0.4, 1.0, k), 1.5], 50, kar(-50, 20, k)); insanCiz(g, KZ1, c, t); if (k > 0.05) { g.save(); g.globalAlpha = k; const R = 92, y = c.y + 6; g.fillStyle = '#8e3b34'; g.strokeStyle = KONTUR; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(360 - 0.62 * R + n, y - 6); g.quadraticCurveTo(360 + n, y + 26, 360 + 0.62 * R + n, y - 6); g.quadraticCurveTo(360 + 0.98 * R, y + 1.1 * R, 360 + 0.86 * R, y + 2.3 * R); g.lineTo(360 + 0.34 * R, y + 2.34 * R); g.quadraticCurveTo(360 + 0.30 * R, y + 1.1 * R, 360 + n, y + 0.36 * R); g.quadraticCurveTo(360 - 0.30 * R, y + 1.1 * R, 360 - 0.34 * R, y + 2.34 * R); g.lineTo(360 - 0.86 * R, y + 2.3 * R); g.quadraticCurveTo(360 - 0.98 * R, y + 1.1 * R, 360 - 0.62 * R + n, y - 6); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#dcb45c'; g.lineWidth = 4; g.beginPath(); g.moveTo(360 + 0.28 * R, y + 2.2 * R); g.quadraticCurveTo(360 + 0.24 * R, y + 1.1 * R, 360, y + 0.44 * R); g.quadraticCurveTo(360 - 0.24 * R, y + 1.1 * R, 360 - 0.28 * R, y + 2.2 * R); g.stroke(); g.restore(); }
      golge(g, 660, 1408, 220, 0.4); yanKisi(g, giydir(US, { yelek: '#f3e8d0', yelekIsik: '#fffaf0', sirma: '#e2d2ae' }), { x: 660, zemin: 1404, R: 94, yon: -1, diz: true, egim: 7, basEgim: 7, elOn: [kar(1.3, 1.95, k), kar(1.9, 1.35, k)], elArka: [kar(1.0, 1.75, k), kar(2.0, 1.75, k)], bak: [0.4, 0.4] }, t); }, { sol: false, a: 0.3, b: 0.2, isik: '#ffc27a', golge: '#2a2c54' });
  }, { ton: 0.16, gec: { tip: 'sis', s: 0.75 }, on: (ctx, t) => karYagisi(ctx, t, 110) }),
  // "en içten dostturlar."
  plan(21.86, 24.42, KM(540, 960, 1.0, 960, { zoom: 0.08, dy: -10 }), (ctx, t) => {
    carsiBulanik(ctx, t, 12, 1500, 930, 1.35); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,206,150,0.7)'; ctx.fillRect(-400, -300, 1900, 2500); ctx.restore(); const k = gc(t, 21.8, 22.6), m = 0.5 + 0.5 * Math.sin(t * 7), s = 2.2 * Math.sin(t * 2.1);
    isikli(ctx, g => { const a = bust(332 - 8 * (1 - k), 640, 140, t, 1.9); yuz(a, 'mutlu', [0.4, 0], 0.5, 0, 0.95); a.agiz.acik = 0.16 + 0.14 * m; a.basEgim = 7 + s; a.egim = 2 + 0.6 * s; el(a, [-0.95, 2.5], [0.55, 1.6], 0, -50); insanCiz(g, N2, a, t); const p = bust(738 + 8 * (1 - k), 640, 156, t, 0.4); yuz(p, 'mutlu', [-0.4, 0], 0.5, 0, 1); p.agiz.acik = 0.2 + 0.16 * (1 - m); p.basEgim = -7 + s; p.egim = -2 + 0.6 * s; el(p, [-1.2, 2.4], [0.72, 1.7], kar(0, -66, k), 60); { const q = hedef(p, 1, 462, 842); p.elA = [kar(-1.2, q[0], k), kar(2.4, q[1], k)]; } insanCiz(g, US, p, t); const h = elYeri(p, p.elA); elCiz(g, US, 156, h, -1, 'acik', t, derece(-66)); const c = bust(560, 1070, 130, t, 1.1, 0.84); yuz(c, 'mutlu', [0, 0], 0.5, 0, 1); c.basEgim = 3 * Math.sin(t * 2.6); el(c, [-1.5, 1.15 + 0.08 * m], [1.5, 1.15 + 0.08 * m], -24, 24); nefes(c, t, 1.5); insanCiz(g, CI, c, t); }, AKS);
  }, { gec: { tip: 'daire', s: 1.2, p: [500, 1150], r0: 110 }, on: (ctx, t) => { huzme(ctx, t, 0.8, 900, '#ffd08a'); havadaToz(ctx, t, 36, 0.9, '#ffe2a8'); } }),
  // "Vesselam."  (akşam çarşısında kurulan dost sofrası)
  plan(24.42, 26.6, KM(1360, 1000, 1.10, 960, { zoom: -0.08, dy: -30 }), (ctx, t) => {
    carsi(ctx, t); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(232,170,140,0.66)'; ctx.fillRect(600, -300, 1700, 2500); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 1360, 1180, 700, '#ffb860', 0.5); ctx.restore(); for (const [x, y, s] of [[1050, 500, 0.8], [1360, 430, 0.95], [1670, 500, 0.8]]) fenerCiz(ctx, x, y, s, t, 1);
    isikli(ctx, g => { golge(g, 1360, 1420, 420, 0.4); for (const [K, x, z, R, f, b, e] of [[N1, 1236, 1330, 66, 0.6, 0.4, 'acik'], [N3, 1486, 1330, 66, 2.6, -0.4, 'mutlu']]) { const p = cokmus(x, z, R, t, f); yuz(p, e, [b, 0.3], 0.4, 0, 0.8); el(p, [-0.6, 2.2], [0.6, 2.2], 40, -40); nefes(p, t); insanCiz(g, K, p, t); }
      const a = cokmus(1084, 1420, 82, t, 1.9); yuz(a, 'mutlu', [0.6, 0.2], 0.4, 0, 0.9); a.don = 0.25; el(a, [-0.7, 2.2], [1.2, 1.7], 40, 20); nefes(a, t); insanCiz(g, N2, a, t); const p = cokmus(1634, 1424, 88, t, 0.4); yuz(p, 'mutlu', [-0.6, 0.2], 0.45, 0, 0.95); p.don = -0.25; p.agiz.acik = 0.1 + 0.08 * Math.sin(t * 8); el(p, [-1.3, 1.6], [0.7, 2.2], -20, -40); nefes(p, t); insanCiz(g, US, p, t); const c = cokmus(1360, 1352, 72, t, 1.1, 0.84); yuz(c, 'mutlu', [0, 0.2], 0.4, 0, 0.9); el(c, [-0.8, 1.6], [0.8, 1.6], 30, -30); nefes(c, t); insanCiz(g, CI, c, t); }, AKS);
    cayTepsi(ctx, 1360, 1418, t); ctx.save(); ctx.translate(820, 0); carsiTente(ctx, t, 0); ctx.restore();
  }, { ton: 0.2, gec: { tip: 'disari', s: 1.0, p: [540, 900], g: 0.6 }, on: (ctx, t) => havadaToz(ctx, t, 30, 0.8, '#ffdc9c') }),
  // kapanış: gün batımında çarşının damı; usta ile çırak yan yana
  plan(26.6, 32.2, KM(540, 990, 1.0, 960, { zoom: 0.04, dy: -22 }), (ctx, t) => {
    damlar(ctx, t, c => isikli(c, g => { const e = Math.sin(t * 1.4); golge(g, 490, 1640, 260, 0.4); arkaKisi(g, CI, { x: 598, zemin: 1636, R: 70, har: 0, egim: 0.8 * e, basEgim: -5 + e, elA: [-1.1, 2.5], elB: [1.1, 2.6] }, t); arkaKisi(g, US, { x: 420, zemin: 1642, R: 78, har: 0, egim: 0.5 * e, basEgim: 5 + 0.8 * e, elA: [-1.1, 2.6], elB: [1.86, 1.30] }, t); }, { sol: false, a: 0.42, b: 0.16, isik: '#ffdc96', golge: '#4a3050' }));
  }, { ton: 0.10, gec: { tip: 'isik', s: 1.5, p: [780, 860], o: 0.5 }, on: (ctx, t) => { huzme(ctx, t, 0.4, 860, '#ffd08a'); havadaToz(ctx, t, 26, 0.6, '#ffe9b0'); } }),
];


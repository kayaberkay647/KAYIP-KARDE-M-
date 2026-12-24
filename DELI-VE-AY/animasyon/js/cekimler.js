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
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const yuruyen = (g, K, x, zemin, R, t, o = {}) => { const v = o.v || 100, yon = o.yon || 1; golge(g, x, zemin + 6, R * 1.5); return yanKisi(g, K, Object.assign({ x, zemin, R, yon, faz: t * v / (R * 1.05) + (o.f || 0), har: 0.8, bak: [0.4, 0.1] }, o), t); };
const BASLIK = { satir: [['Deli ve Ay', 176]], y: 300, son: 2.9, acik: 1 };
const KAP = { t0: 30.0, y: 236, satir: [['Daha nice hikmet', 104], ['seni bekliyor', 116]], ren: ['#3f7f86', '#235a68', '#143c4c'], gece: true, el: 'esnaf' };

// Anlatıcı hiç görünmez. Deli yalnız kendi sorularında, esnaf yalnız kendi cevaplarında konuşur; "demiş" denirken ağızlar kapalıdır.
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u) });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0] = L[i], [b, x1, y1, z1] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: kar(z0, z1, e) }; };
const Q0 = KARAKTER, ES = Q0.esnaf, DL = Q0.deli, N1 = Q0.kisi1, N3 = Q0.kisi3, N4 = Q0.kisi4, EK = Q0.eskici;
const MEH = { sol: true, a: 0.30, b: 0.34, isik: '#c9d6ff', golge: '#1c1f4c' }, LAM = { sol: false, a: 0.26, b: 0.24, isik: '#ffc27a', golge: '#1f2450' };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0.35 }, sesAgiz(t, 1.05)) : Object.assign({}, kapali);
const DS = [[7.82, 8.14], [11.22, 12.2], [14.64, 15.9], [18.72, 18.98], [19.16, 21.18], [22.1, 23.12], [26.97, 28.72]], EE = [[9.96, 10.3], [12.88, 13.86], [16.76, 17.96], [23.24, 24.22], [24.27, 25.86]];
const deliCiz = (g, p, t) => { p.agiz = soz(t, DS, p.agiz); insanCiz(g, DL, p, t); const [X, Y] = kafaMerkezi(p), a = derece((p.basEgim || 0) + (p.egim || 0)), dx = (1.0 - 0.1 * (p.don || 0)) * p.R, dy = -0.3 * p.R; papatya(g, X + dx * Math.cos(a) - dy * Math.sin(a), Y + dx * Math.sin(a) + dy * Math.cos(a), 0.25 * p.R, 0.3 + a); };
const esnafCiz = (g, p, t) => { p.agiz = soz(t, EE, p.agiz); insanCiz(g, ES, p, t); };
const AYM = [540, 560, 150];

const CEKIMLER = [
  // "Adam, esnaf, dükkânın önünde otururken saat 10 gibi, akşam, deli gelmiş, yanına oturmuş."  (gökten dükkânın önüne iniş)
  plan(0, 6.02, (u, t) => kamYol(t, [[-0.3, 430, 190, 1.06], [2.7, 560, 960, 1.0], [3.4, 560, 962, 1.0], [6.3, 650, 1080, 1.26]]), (ctx, t) => {
    geceCarsi(ctx, t); const ot = gc(t, 5.02, 5.3), yer = 430, x = kar(-260, yer, sinirla((t - 3.2) / 1.84)), k = gc(t, 4.0, 4.6), y1 = gc(t, 1.4, 2.4) * (1 - gc(t, 3.2, 3.7));
    isikli(ctx, g => { yuruyen(g, N4, 120 - 34 * t, 1352, 46, t, { yon: -1, v: 34, har: 0.6 });
      const p = cokmus(846, 1306, 86, t, 0.4); yuz(p, 'acik', [-0.75 * k, 0.5 - 0.5 * k], 0.35, 0, 0.45); p.don = -0.3 * k; p.basEgim = 3 * (1 - k); const f = [846 - 30, 1306 - 3.05 * 86 - 120 * y1]; el(p, [-0.8, 2.2], [0.75, 2.4], 0, -46); p.elA = hedef(p, 1, f[0] - 40, f[1] + 18); p.elAciA = derece(50); nefes(p, t); esnafCiz(g, p, t); fincan(g, f[0], f[1], 0.42, 0, t); elCiz(g, ES, 86, [f[0] - 40, f[1] + 18], -1, 'acik', t, derece(50));
      if (t < 5.02) yuruyen(g, DL, x, 1430, 88, t, { v: 250, har: 0.75, bak: [0.4, -0.3], basEgim: -3, elOn: null }); else { const q = cokmus(yer, 1306 - 46 * Math.sin(ot * Math.PI), 86, t, 1.7); yuz(q, 'acik', [0.7 - 0.7 * gc(t, 5.4, 5.8), -0.1 - 0.8 * gc(t, 5.4, 5.8)], 0.6, 0, 0.75); q.don = 0.25 * (1 - gc(t, 5.4, 5.8)); el(q, [-0.7, 2.3], [0.7, 2.3], 40, -40); nefes(q, t); deliCiz(g, q, t); } }, MEH);
    if (t < 4.2) { ctx.save(); for (let i = 0; i < 7; i++) { const v = (t * 0.45 + i / 7) % 1; ctx.fillStyle = `rgba(230,232,255,${0.26 * Math.sin(v * Math.PI)})`; ctx.beginPath(); ctx.arc(816 + 12 * Math.sin(v * 7 + i), 1010 - 110 * v, 5 + 12 * v, 0, 7); ctx.fill(); } ctx.restore(); }
  }, { gece: 1, ton: 0.10 }),
  // "Ay'a takılmış gözü. 'Bu ne?' demiş."
  plan(6.02, 9.12, KM(560, 900, 1.0, 960, { zoom: 0.10, dx: -26, dy: -14 }), (ctx, t) => {
    geceBulanik(ctx, t, 13, 420, 760, 1.35); dolunay(ctx, 250, 430, 150, t); tulBulut(ctx, -120 + 12 * t, 470, 0.8, 0.6, 1); const k = gc(t, 7.3, 7.8), y = gc(t, 6.2, 6.9);
    isikli(ctx, g => { const p = bust(640, 770, 186, t, 1.7); yuz(p, 'genis', [-0.8 * y, -0.75 * y], 0.95, 0, 0.35 + 0.3 * k); p.agiz.acik = 0.04; p.don = -0.32 * y; p.basEgim = -9 * y; p.basY = -0.03 * y; el(p, [kar(-1.0, -1.72, k), kar(2.5, 0.02, k)], [0.8, 2.2], kar(0, -26, k), -50); p.elTipA = k > 0.3 ? 'isaret' : 'acik'; nefes(p, t); deliCiz(g, p, t);
      for (const s of [-1, 1]) { const [X, Y] = kafaMerkezi(p); } }, Object.assign({}, MEH, { a: 0.42 }));
  }, { gece: 1, ton: 0.10, gec: { tip: 'iceri', s: 0.8, p: [420, 900], g: 0.7 } }),
  // "Esnaf demiş ki: 'Ay.'"
  plan(9.12, 11.02, KM(600, 940, 1.0, 960, { zoom: 0.07 }), (ctx, t) => {
    geceBulanik(ctx, t, 13, 860, 900, 1.35, 'e'); const k = gc(t, 9.75, 10.0) * (1 - gc(t, 10.5, 10.9)), o = gc(t, 10.3, 10.8);
    isikli(ctx, g => { const p = bust(690, 760, 172, t, 0.4); yuz(p, 'acik', [-0.65 - 0.1 * k, -0.85 * k + 0.3 * o], 0.45 - 0.2 * k, 0.1, 0.4); p.don = -0.3; p.basEgim = -5 * k + 2 * o; el(p, [-1.0, 2.5], [kar(0.9, 1.6, k), kar(2.2, 1.2, k)], 0, kar(-40, 26, k)); const f = [560, 1230 - 20 * o]; p.elA = hedef(p, 1, f[0] - 62, f[1] + 40); p.elAciA = derece(52); nefes(p, t); esnafCiz(g, p, t); fincan(g, f[0], f[1], 0.78, 0, t); elCiz(g, ES, 172, [f[0] - 62, f[1] + 40], -1, 'acik', t, derece(52)); }, LAM);
    bulanikFigur(ctx, g => arkaKisi(g, DL, { x: 170, zemin: 1990, R: 176, faz: 0, har: 0, basEgim: -5 + 6 * o, egim: 1 }, t), 9, 0.3);
  }, { gece: 1, ton: 0.10, gec: { tip: 'sis', s: 0.6 } }),
  // "Ne işe yarar o?"  (arkadan: iki kişi, koca bir mehtap)
  plan(11.02, 12.62, KM(540, 930, 1.05, 960, { zoom: 0.06, dy: -12 }), (ctx, t) => {
    mehtap(ctx, t, [540, 690, 190], c => isikli(c, g => { const k = gc(t, 11.3, 11.7); golge(g, 430, 1640, 160, 0.4); golge(g, 676, 1640, 170, 0.4); arkaKisi(g, DL, { x: 420, zemin: 1650, R: 82, har: 0, basEgim: 9 * k + 1.2 * Math.sin(t * 9) * k, egim: 1.5, elA: [-1.1, 2.7], elB: [kar(1.1, 1.75, k), kar(2.7, 0.55, k)], elAcik: 10 }, t); arkaKisi(g, ES, { x: 680, zemin: 1650, R: 86, har: 0, basEgim: -3, elA: [-1.1, 2.7], elB: [1.1, 2.7] }, t); }, MEH));
  }, { gece: 1, ton: 0.08, gec: { tip: 'disari', s: 0.9, p: [540, 760], g: 0.7 } }),
  // "E, dünyanın uydusu."  (portakal dünya, ceviz ay)
  plan(12.62, 14.4, KM(540, 960, 1.0, 960, { zoom: 0.08, dy: 14 }), (ctx, t) => {
    geceBulanik(ctx, t, 15, 860, 900, 1.45, 'u'); const a = (t - 12.5) * 3.1, X = 500, Y = 1150, cx = X + 196 * Math.cos(a), cy = Y - 12 + 58 * Math.sin(a), arka = Math.sin(a) < 0;
    const yor = c => { c.save(); c.setLineDash([16, 13]); c.lineDashOffset = -t * 40; c.strokeStyle = 'rgba(255,226,150,0.85)'; c.lineWidth = 5; c.beginPath(); c.ellipse(X, Y - 12, 196, 58, 0, 0, 7); c.stroke(); c.restore(); };
    isikli(ctx, g => { const p = bust(500, 610, 172, t, 0.4); yuz(p, 'acik', [0.35 * Math.cos(a), 0.75], 0.6, 0, 0.55); p.basEgim = 3 + 2 * Math.sin(a); el(p, [-1.0, 2.4], [1.0, 2.4]); p.elA = hedef(p, 1, X - 58, Y + 96); p.elAciA = derece(66); p.elB = hedef(p, 1, 780, 1060 + 14 * Math.sin(a)); p.elAciB = derece(-34); p.elTipB = 'isaret'; nefes(p, t); esnafCiz(g, p, t); if (arka) ceviz(g, cx, cy, 34); portakal(g, X, Y, 96, a * 0.5); elCiz(g, ES, 172, [X - 58, Y + 96], -1, 'acik', t, derece(66)); if (!arka) ceviz(g, cx, cy, 40); yor(g); if (!arka) ceviz(g, cx, cy, 40); }, LAM);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, X, Y, 300, '#ffd27a', 0.3); hale(ctx, cx, cy, 110, '#fff0c0', 0.5); ctx.restore();
    bulanikFigur(ctx, g => { const p = bust(948, 1080, 168, t, 1.7); yuz(p, 'genis', [-0.8, 0.1], 0.95, 0, 0.5); p.don = -0.4; p.basEgim = -8 + 2 * Math.sin(a); el(p, [-1, 2.5], [1, 2.5]); deliCiz(g, p, t); }, 5, 0.12);
  }, { gece: 1, ton: 0.10, gec: { tip: 'daire', s: 1.1, p: [500, 1100], r0: 96 } }),
  // "Ne zamandan beri orada?"
  plan(14.4, 16.42, KM(560, 910, 1.0, 960, { zoom: 0.08 }), (ctx, t) => {
    geceBulanik(ctx, t, 13, 420, 760, 1.35); dolunay(ctx, 200, 380, 120, t); const k = gc(t, 14.5, 14.9), m = gc(t, 15.9, 16.3);
    isikli(ctx, g => { const p = bust(520, 760, 182, t, 1.7); yuz(p, 'acik', [kar(0.8, -0.6, m), kar(0.05, -0.8, m)], 0.8, 0, 0.4); p.don = 0.3 - 0.5 * m; p.basEgim = 7 * k - 12 * m; el(p, [-0.5, 2.2], [0.55, 1.05], 46, -30); p.elTipB = 'yumruk'; const [X, Y] = kafaMerkezi(p); p.elB = hedef(p, 1, X + 92, Y + 0.98 * 182); nefes(p, t); deliCiz(g, p, t); elCiz(g, DL, 182, elYeri(p, p.elB), 1, 'yumruk', t, derece(-30)); }, Object.assign({}, MEH, { a: 0.36 }));
    bulanikFigur(ctx, g => { const p = bust(1010, 640, 176, t, 0.4); yuz(p, 'acik', [-0.7, 0.3], 0.4, 0, 0.4); p.don = -0.4; el(p, [-1, 2.5], [1, 2.5]); insanCiz(g, ES, p, t); }, 6, 0.16);
  }, { gece: 1, ton: 0.10, gec: { tip: 'sis', s: 0.65 } }),
  // "Binlerce yıldır orada."  (ay yerinde durur, altından çağlar akar)
  plan(16.42, 18.56, KM(540, 960, 1.0, 960, { zoom: 0.03 }), (ctx, t) => {
    geceGok(ctx, t, -300, 1300); dolunay(ctx, 540, 500, 150, t); const kay = 2680 * yumusak(aralik(t, 16.0, 18.95)); tulBulut(ctx, -200 - kay * 0.12, 560, 1.1, 0.6, 1); tulBulut(ctx, 700 - kay * 0.12, 300, 1.0, 0.45, 2);
    ctx.save(); ctx.translate(-kay, 0); ctx.drawImage(onbellek('caglar', 3800, 1450, g => { g.translate(0, -700); caglarSabit(g); }), -100, 700); isikli(ctx, g => { for (const [K, x, yon, f] of [[EK, 430, 1, 0], [N3, 560, 1, 2], [N1, 1560, -1, 1], [N4, 1930, 1, 3], [N3, 2500, 1, 0], [N1, 3080, -1, 2], [N4, 3210, -1, 1]]) yuruyen(g, K, x + yon * (t - 16.4) * 40, 1400, 46, t, { yon, v: 60, har: 0.7, f, bak: [0.4, -0.7], basEgim: -8 }); }, MEH); ctx.restore();
  }, { gece: 1, ton: 0.08, gec: { tip: 'murekkep', s: 1.1 } }),
  // "Peki," demiş, "bunun altında bir iskele, üstünde bir ip? Hani ne, nasıl duruyor?"
  plan(18.56, 23.18, (u, t) => kamYol(t, [[18.2, 540, 1000, 1.02], [19.6, 540, 930, 1.0], [21.4, 540, 900, 1.0], [23.6, 540, 1010, 1.12]]), (ctx, t) => {
    geceGok(ctx, t, -300, 1700); const [X, Y, R] = AYM, k1 = aralik(t, 19.25, 20.45), k2 = aralik(t, 20.45, 21.0), a = 1 - gc(t, 21.55, 22.15), b = gc(t, 21.8, 22.3), g1 = gc(t, 19.2, 19.7) * (1 - gc(t, 20.4, 20.7)), g2 = gc(t, 20.45, 20.8) * (1 - gc(t, 21.4, 21.9)); ayIpi(ctx, X, Y, R, k2, a, t); dolunay(ctx, X, Y + (a < 1 ? 0 : 3 * Math.sin(t * 40) * (k1 > 0.9 && t < 20.6 ? 1 : 0)), R, t); iskeleCiz(ctx, X, Y, R, k1, a);
    if (a > 0 && a < 1) { const r = rastgele(8); for (let i = 0; i < 40; i++) { const an = r() * 6.28, d = 60 + r() * 330; parilti(ctx, X + Math.cos(an) * d * 0.7, Y + 130 + Math.sin(an) * d - 60 * (1 - a), 8 + 12 * r(), Math.sin(a * Math.PI) * 0.8, '#ffe6b0'); } }
    ctx.drawImage(onbellek('sehirGece', 1740, 1100, g => { g.translate(330, -600); sehirGece(g); }), -330, 680); ctx.fillStyle = '#2a2c56'; ctx.fillRect(-330, 1690, 1740, 700);
    isikli(ctx, g => { const p = bust(540, 1130, 142, t, 1.7); yuz(p, b > 0.5 ? 'genis' : 'acik', [0.5 * Math.sin(t * 1.3) * (1 - b) , -0.9 + 0.5 * b], 0.85, 0, 0.45 - 0.2 * b); p.basEgim = -3 + 4 * Math.sin(t * 1.7); p.basY = -0.04; el(p, [kar(kar(-1.1, -1.5, g1), kar(-1.1, -1.72, b), b), kar(kar(2.2, 1.75, g1), 0.95, b)], [kar(kar(1.1, 1.5, g1), 1.35, g2) + 0.37 * b, kar(kar(kar(2.2, 1.75, g1), -0.45, g2), 0.95, b)], kar(-10, -26, b), kar(10, 26, b)); p.elTipB = g2 > 0.4 ? 'isaret' : 'acik'; nefes(p, t); deliCiz(g, p, t); }, MEH);
  }, { gece: 1, ton: 0.10, gec: { tip: 'sis', s: 0.8 } }),
  // "Sabit durur orada. Gökyüzünde altı üstü yoktur onun."
  plan(23.18, 26.12, KM(640, 900, 1.10, 960, { zoom: 0.04, dy: -20 }), (ctx, t) => {
    geceGok(ctx, t); yildizIz(ctx, AYYER[0], AYYER[1], t, gc(t, 23.9, 24.9)); dolunay(ctx, ...AYYER, t); geceCarsiOn(ctx, t); const k = gc(t, 23.3, 23.6) * (1 - gc(t, 24.2, 24.5)), m = gc(t, 24.4, 24.8), s = Math.sin((t - 24.5) * 4.4);
    isikli(ctx, g => { const q = cokmus(440, 1306, 90, t, 1.7); yuz(q, 'genis', [-0.4 + 0.3 * Math.sin(t * 2.2) * m, -0.85], 0.95, 0, 0.5); q.basEgim = -6 + 5 * Math.sin(t * 2.2) * m; el(q, [-0.7, 2.3], [0.7, 2.3], 40, -40); nefes(q, t); deliCiz(g, q, t); const p = cokmus(836, 1306, 92, t, 0.4); yuz(p, 'acik', [-0.7, -0.2], 0.55, 0, 0.45); p.don = -0.25; p.basEgim = -3; el(p, [kar(kar(-0.8, -1.6, k), -1.45, m), kar(kar(2.2, 0.5, k), 1.0 + 0.35 * s, m)], [kar(0.8, 1.45, m), kar(2.2, 1.0 - 0.35 * s, m)], kar(30, -12, Math.max(k, m)), kar(-30, 12, m)); p.elTipA = k > 0.4 ? 'isaret' : 'acik'; nefes(p, t); esnafCiz(g, p, t); }, MEH);
  }, { gece: 1, ton: 0.10, gec: { tip: 'isik', s: 1.0, p: [340, 500] } }),
  // "Delinin ifadesi: Onu orada tutana kafa tutulmaz!"
  plan(26.12, 29.46, (u, t) => kamYol(t, [[25.6, 560, 960, 1.08], [27.6, 520, 850, 1.14], [30.0, 500, 800, 1.2]]), (ctx, t) => {
    geceGok(ctx, t); const h = gc(t, 26.9, 28.3); yildizIz(ctx, AYYER[0], AYYER[1], t, 0.55 + 0.45 * h); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(AYYER[0], AYYER[1]); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + t * 0.05, w = 0.05 + 0.03 * (i % 3), L = 900; const q = ctx.createRadialGradient(0, 0, 90, 0, 0, L); q.addColorStop(0, `rgba(255,240,196,${0.30 * h})`); q.addColorStop(1, 'rgba(255,240,196,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, L, a - w, a + w); ctx.closePath(); ctx.fill(); } ctx.restore(); dolunay(ctx, AYYER[0], AYYER[1], AYYER[2] * (1 + 0.08 * h), t); geceCarsiOn(ctx, t);
    const k = gc(t, 26.3, 26.95), d = gc(t, 27.9, 28.3), e = gc(t, 28.6, 29.1);
    isikli(ctx, g => { const q = dur(500, 1306, 84, t, 1.7); yuz(q, 'acik', [-0.6 + 0.9 * d - 0.6 * e, -0.7 + 0.7 * d], 0.55, 0, 0.55); q.basEgim = -5 + 6 * d; q.don = -0.2 + 0.35 * d; el(q, [kar(-1.05, -2.0, k), kar(2.6, -1.3, k)], [kar(1.05, 0.62, k), kar(2.6, 1.55, k)], kar(0, -24, k), kar(0, -64, k)); q.elTipA = k > 0.3 ? 'isaret' : 'acik'; q.elTipB = 'acik'; nefes(q, t); deliCiz(g, q, t); const p = cokmus(860, 1306, 92, t, 0.4); yuz(p, d > 0.5 && e < 0.6 ? 'genis' : e >= 0.6 ? 'kapali' : 'acik', [-0.7, -0.55], 0.4 + 0.6 * d, 0, 0.35 - 0.15 * d + 0.3 * e); p.don = -0.25; p.basEgim = -5 * (1 - e) + 9 * e; el(p, [kar(-0.8, -0.35, e), kar(2.2, 1.55, e)], [0.8, 2.2], kar(30, 60, e), -30); nefes(p, t); insanCiz(g, ES, p, t); }, MEH);
  }, { gece: 1, ton: 0.08, gec: { tip: 'iceri', s: 0.8, p: [430, 900], g: 0.6 } }),
  // kapanış: iki dost, koca ay, uyuyan şehir
  plan(29.46, 35.2, KM(540, 975, 1.0, 960, { zoom: 0.04, dy: -14 }), (ctx, t) => {
    mehtap(ctx, t, [540, 1010, 236], c => isikli(c, g => { const e = Math.sin(t * 1.2); golge(g, 430, 1650, 170, 0.4); golge(g, 664, 1650, 180, 0.4); arkaKisi(g, DL, { x: 428, zemin: 1650, R: 80, har: 0, egim: 0.6 * e, basEgim: 6 + e, elA: [-1.1, 2.7], elB: [1.1, 2.7] }, t); arkaKisi(g, ES, { x: 660, zemin: 1652, R: 84, har: 0, egim: 0.4 * e, basEgim: -4 + 0.8 * e, elA: [-1.95, 1.24], elB: [1.1, 2.7] }, t); }, MEH));
  }, { gece: 1, ton: 0.08, gec: { tip: 'isik', s: 1.5, p: [330, 420], o: 0.45 }, on: (ctx, t) => havadaToz(ctx, t, 26, 0.55, '#f6ecc8') }),
];


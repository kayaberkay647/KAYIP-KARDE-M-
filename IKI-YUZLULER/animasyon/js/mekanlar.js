// İKİ YÜZLÜLER — mekânlar: köy avlusu (taş duvar, eski römork, ağaç), köy evi önü, kara tahta.
// Renkler düz ve sakin (göz yormasın).
// Dünya ölçüsü: 1080 genişlik.

// gökyüzü: gece laciverti → şafak pembesi/turuncusu; yıldızlar şafakla söner
function gokyuzu(ctx, ufuk, safak, t, tohum = 3) {
  const g = ctx.createLinearGradient(0, -400, 0, ufuk);
  g.addColorStop(0, renkKar('#1b2350', '#7f95cf', safak));
  g.addColorStop(0.6, renkKar('#2c3670', '#e9b7b4', safak));
  g.addColorStop(1, renkKar('#46508a', '#f8d6a2', safak));
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, ufuk + 700);
  const r = rastgele(tohum);
  for (let k = 0; k < 70; k++) {
    const x = r() * (W + 600) - 300, y = r() * (ufuk - 150) - 300, s = 1.5 + r() * 3;
    const a = (1 - safak) * (0.45 + 0.35 * Math.sin(t * 0.8 + k));
    if (a > 0.02) { ctx.fillStyle = `rgba(255,250,225,${a})`; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); }
  }
  if (safak > 0.01) {          // ufukta ılık ışık
    const gs = ctx.createRadialGradient(W * 0.55, ufuk, 30, W * 0.55, ufuk, 700);
    gs.addColorStop(0, `rgba(255,226,170,${0.75 * safak})`); gs.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = gs; ctx.fillRect(-700, ufuk - 800, W + 1400, 800);
  }
}

// hilal (ince ay)
function hilal(ctx, x, y, r, alfa = 1, renk = '#fff1b8') {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  const pa = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.6); pa.addColorStop(0, rgba('#fff1b8', 0.25)); pa.addColorStop(1, rgba('#fff1b8', 0));
  ctx.fillStyle = pa; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, Math.PI * 2, true);
  ctx.fillStyle = renk; ctx.fill('evenodd');
  ctx.restore();
}

// ince, yavaş kayan bulut şeritleri
function bulutSeritleri(ctx, t, liste, renk) {
  ctx.fillStyle = renk;
  for (const [x, y, w] of liste) {
    const xx = x + t * 5; ctx.beginPath(); ctx.roundRect(xx - w / 2, y, w, 26, 13); ctx.fill(); ctx.beginPath(); ctx.roundRect(xx - w / 2 + 40, y - 22, w * 0.5, 26, 13); ctx.fill();
  }
}

// cami silueti (kubbe + yarım kubbeler + minare, alemli); pencereleri sıcak ışıkla yanar
function camiSiluet(ctx, x, taban, s, renk, pencere, mx = 300) {
  ctx.save(); ctx.translate(x, taban); ctx.scale(s, s);
  ctx.fillStyle = renk;
  ctx.fillRect(-260, -170, 520, 170);                                  // gövde
  ctx.beginPath(); ctx.arc(0, -170, 150, Math.PI, 0); ctx.fill();      // ana kubbe
  ctx.fillRect(-150, -200, 300, 32);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 190, -170, 70, Math.PI, 0); ctx.fill(); }
  ctx.fillRect(-4, -360, 8, 50);                                       // kubbe alemi
  ctx.beginPath(); ctx.arc(0, -372, 14, 0, Math.PI * 2); ctx.arc(5, -376, 12, 0, Math.PI * 2, true); ctx.fill('evenodd');
  // minare (sağda): gövde, şerefe, külah, alem
  ctx.fillRect(mx, -560, 40, 560);
  ctx.fillRect(mx - 12, -430, 64, 16);
  ctx.beginPath(); ctx.moveTo(mx - 4, -560); ctx.lineTo(mx + 20, -680); ctx.lineTo(mx + 44, -560); ctx.closePath(); ctx.fill();
  ctx.fillRect(mx + 18, -712, 4, 34);
  ctx.beginPath(); ctx.arc(mx + 20, -722, 10, 0, Math.PI * 2); ctx.arc(mx + 24, -725, 8.5, 0, Math.PI * 2, true); ctx.fill('evenodd');
  ctx.fillStyle = pencere;                                             // kemerli pencereler
  for (const px of [-180, -90, 0, 90, 180]) { ctx.beginPath(); ctx.roundRect(px - 18, -120, 36, 70, [18, 18, 4, 4]); ctx.fill(); }
  for (const px of [-60, 0, 60]) { ctx.beginPath(); ctx.roundRect(px - 10, -232, 20, 30, [10, 10, 2, 2]); ctx.fill(); }
  ctx.restore();
}

// yaprak kümesi (ağaç tacı): kontur + tek renk + ışık lekeleri
function yaprakKumesi(ctx, x, y, s, renk, isik, tohum = 1) {
  const r = rastgele(tohum), d = [];
  for (let k = 0; k < 9; k++) d.push([x + (r() - 0.5) * 1.6 * s, y + (r() - 0.5) * 1.0 * s, s * (0.42 + r() * 0.25)]);
  daireKumesi(ctx, d, renk, 7);
  ctx.fillStyle = isik; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(d[k][0] - d[k][2] * 0.3, d[k][1] - d[k][2] * 0.35, d[k][2] * 0.35, d[k][2] * 0.18, -0.5, 0, Math.PI * 2); ctx.fill(); }
}

// ---------------------------------------------------------------- köy avlusu
const KOY = { zemin: 1650 };
function gokVeTepe(ctx) {
  const g = ctx.createLinearGradient(0, -700, 0, 900); g.addColorStop(0, '#8cc8ec'); g.addColorStop(1, '#d8eef6');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1700);
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (const [x, y, s] of [[160, 120, 1], [820, 60, 1.3]]) daireKumesi(ctx, [[x, y, 40 * s], [x + 45 * s, y - 15 * s, 50 * s], [x + 95 * s, y, 38 * s]], '#ffffff', 0);
  ctx.beginPath(); ctx.moveTo(-700, 760); ctx.quadraticCurveTo(100, 560, 520, 720); ctx.quadraticCurveTo(900, 600, W + 700, 740); ctx.lineTo(W + 700, 1000); ctx.lineTo(-700, 1000); ctx.closePath(); boya(ctx, '#9cc48a', KONTUR, 6);
}
function agac(ctx, x, y, s) {
  tup(ctx, [[x, y], [x, y - 260 * s]], 46 * s, '#7a5a3c');
  daireKumesi(ctx, [[x, y - 330 * s, 110 * s], [x - 100 * s, y - 270 * s, 80 * s], [x + 100 * s, y - 280 * s, 84 * s], [x, y - 430 * s, 80 * s]], '#6aa85a', 6);
}
function koyAvlu(ctx, t) {
  gokVeTepe(ctx);
  agac(ctx, 900, 1000, 1.1);
  // eski paslı römork (arkada)
  ctx.beginPath(); ctx.roundRect(-120, 640, 640, 380, 10); boya(ctx, '#c8703e', KONTUR, 7);
  ctx.strokeStyle = rgba('#8a4a2a', 0.7); ctx.lineWidth = 6; for (let x = -60; x < 520; x += 90) { ctx.beginPath(); ctx.moveTo(x, 660); ctx.lineTo(x, 1000); ctx.stroke(); }
  ctx.fillStyle = rgba('#7a3a20', 0.35); for (const [x, y, r] of [[80, 720, 30], [300, 860, 40], [420, 700, 22]]) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, 0.3, 0, Math.PI * 2); ctx.fill(); }
  // taş duvar
  ctx.beginPath(); ctx.rect(-700, 1000, W + 1400, 240); boya(ctx, '#bdb3a2', KONTUR, 7);
  ctx.strokeStyle = rgba('#8a7e6c', 0.8); ctx.lineWidth = 5;
  for (let r = 0; r < 3; r++) for (let x = -700 + (r % 2) * 60; x < W + 700; x += 120) { ctx.beginPath(); ctx.roundRect(x + 6, 1006 + r * 78, 108, 70, 16); ctx.stroke(); }
  // toprak zemin
  ctx.fillStyle = '#d6b98c'; ctx.fillRect(-700, 1240, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1240); ctx.lineTo(W + 700, 1240); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = rgba('#b89a6c', 0.7); for (const [x, y] of [[120, 1400], [700, 1500], [380, 1760], [960, 1820], [60, 1900]]) { ctx.beginPath(); ctx.ellipse(x, y, 60, 14, 0, 0, Math.PI * 2); ctx.fill(); }
}
// köy evi önü (dedikodu sahnesi)
function koyEvi(ctx, t) {
  gokVeTepe(ctx);
  ctx.beginPath(); ctx.rect(-200, 520, 1480, 760); boya(ctx, '#f2ece0', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(-260, 540); ctx.lineTo(540, 300); ctx.lineTo(1340, 540); ctx.closePath(); boya(ctx, '#b85a40', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(440, 820, 200, 460, [90, 90, 0, 0]); boya(ctx, '#8a5a3c', KONTUR, 7); daire(ctx, 610, 1060, 10, '#e2c04a', 4);
  for (const x of [120, 820]) { ctx.beginPath(); ctx.rect(x, 700, 180, 200); boya(ctx, '#bfe0f0', KONTUR, 7); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 90, 700); ctx.lineTo(x + 90, 900); ctx.stroke(); ctx.beginPath(); ctx.rect(x - 14, 900, 208, 22); boya(ctx, '#8a5a3c', KONTUR, 5); daireKumesi(ctx, [[x + 40, 880, 24], [x + 90, 870, 28], [x + 140, 880, 24]], '#d85a6a', 4); }
  ctx.fillStyle = '#d6b98c'; ctx.fillRect(-700, 1280, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1280); ctx.lineTo(W + 700, 1280); boya(ctx, null, KONTUR, 6);
}
// kara tahta (tebeşir yazıları arayüzde)
function karaTahta(ctx, x, y, w, h) {
  ctx.beginPath(); ctx.roundRect(x - 22, y - 22, w + 44, h + 44, 14); boya(ctx, '#8a5a3c', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, '#2f5a48', KONTUR, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x + 30, y + 30, w * 0.5, h * 0.3);
  tup(ctx, [[x + w * 0.2, y + h + 22], [x + w * 0.2, KOY.zemin - 380]], 22, '#7a5a3c'); tup(ctx, [[x + w * 0.8, y + h + 22], [x + w * 0.8, KOY.zemin - 380]], 22, '#7a5a3c');
}

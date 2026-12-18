// YAZMA AMİRİM — mekân: şehir içi yol kenarı (binalar, ağaçlar, kaldırım, asfalt), logosuz mavi sedan.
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

// @@ÖZEL
// ---------------------------------------------------------------- şehir içi yol kenarı: binalar, ağaçlar, kaldırım, asfalt
const YOL = { zemin: 1600, kaldirim: 1560 };
function yolKenari(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1100); g.addColorStop(0, '#a4cce8'); g.addColorStop(1, '#e6f0f2');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x0, y] of [[60, 160], [720, 90]]) { const x = x0 + t * 5; for (const [dx, dy, r] of [[0, 0, 55], [55, -18, 65], [120, 0, 50]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill(); } }
  for (const [x, w, h, r] of [[-560, 320, 700, '#d8c4a8'], [-200, 280, 820, '#b8c8d8'], [120, 340, 620, '#e8d4b8'], [500, 300, 760, '#c8b8c8'], [840, 360, 680, '#d4c8a8']]) {
    const ust = 1150 - h;
    ctx.beginPath(); ctx.rect(x, ust, w, 1160 - ust); boya(ctx, r, KONTUR, 6);
    for (let yy = ust + 50; yy < 1080; yy += 110) for (let xx = x + 35; xx < x + w - 60; xx += 90) { ctx.beginPath(); ctx.rect(xx, yy, 54, 68); boya(ctx, '#e8f2f8', rgba(KONTUR, 0.7), 4); }
  }
  // ağaçlar
  for (const x of [-300, 360, 1000]) { tup(ctx, [[x, 1180], [x, 1000]], 26, '#7a5a3c'); daireKumesi(ctx, [[x, 900, 110], [x - 80, 960, 80], [x + 80, 960, 80]], '#6a9a5a', 6); }
  // kaldırım + asfalt
  ctx.fillStyle = '#cfc8bc'; ctx.fillRect(-700, 1160, W + 1400, 120);
  ctx.beginPath(); ctx.moveTo(-700, 1160); ctx.lineTo(W + 700, 1160); boya(ctx, null, KONTUR, 5);
  ctx.fillStyle = '#b8b0a4'; ctx.fillRect(-700, 1270, W + 1400, 24);
  ctx.fillStyle = '#5a5e66'; ctx.fillRect(-700, 1294, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1294); ctx.lineTo(W + 700, 1294); boya(ctx, null, KONTUR, 5);
  ctx.fillStyle = '#f4f0e6'; for (let x = -680; x < W + 700; x += 240) ctx.fillRect(x, 1900, 130, 22);
}
// yandan görünen sedan (mavi, logosuz); x,y = alt orta
function sedan(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-300, -50); ctx.lineTo(-300, -150); ctx.quadraticCurveTo(-295, -180, -255, -184); ctx.lineTo(-170, -190);
  ctx.lineTo(-110, -290); ctx.lineTo(110, -290); ctx.lineTo(180, -190); ctx.lineTo(265, -180); ctx.quadraticCurveTo(305, -172, 305, -130); ctx.lineTo(305, -50); ctx.closePath();
  boya(ctx, '#4a7ab0', KONTUR, 7);
  for (const [a, b, c, d] of [[-160, -100, -10, -10], [10, 10, 100, 165]]) { ctx.beginPath(); ctx.moveTo(a, -190); ctx.lineTo(b, -276); ctx.lineTo(c, -276); ctx.lineTo(d, -190); ctx.closePath(); boya(ctx, '#cfe6f4', KONTUR, 5); }
  ctx.strokeStyle = rgba(KONTUR, 0.6); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -190); ctx.lineTo(0, -60); ctx.stroke();
  ctx.fillStyle = '#3e6a9e'; ctx.fillRect(-296, -120, 598, 14);
  ctx.beginPath(); ctx.roundRect(270, -150, 34, 24, 8); boya(ctx, '#fff3c4', KONTUR, 4);
  ctx.beginPath(); ctx.roundRect(-302, -150, 20, 24, 6); boya(ctx, '#e5383b', KONTUR, 4);
  for (const k of [-180, 180]) { daire(ctx, k, -48, 56, '#36363c', 7); daire(ctx, k, -48, 24, '#c9ccd2', 5); }
  ctx.restore();
}

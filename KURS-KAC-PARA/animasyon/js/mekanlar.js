// KURS KAÇ PARA — izometrik stand-up sahnesi ve cadde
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
function duvarSol(ctx, x0, y0, Y, Z, fn) { const [x, y] = izo(x0, y0, 0, Y, Z); ctx.save(); ctx.transform(IZ.c, -IZ.s, 0, 1, x, y); fn(ctx); ctx.restore(); }
function duvarSag(ctx, x0, y0, X, Z, fn) { const [x, y] = izo(x0, y0, X, 0, Z); ctx.save(); ctx.transform(IZ.c, IZ.s, 0, 1, x, y); fn(ctx); ctx.restore(); }
// ---------------------------------------------------------------- stand-up sahnesi (özgün: lacivert perde, tuğla duvar, spot)
function izoSahne(ctx, t) {
  ctx.fillStyle = '#14121e'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, 540, 360, 1300, 1300, 1200, '#8a5a3a', '#7e5234', '#a8503a', '#2a3a6a', 130);
  for (let Z = 0; Z < 1200; Z += 70) for (let Y = (Z / 70) % 2 ? 0 : 60; Y < 1300; Y += 120) duvarSol(ctx, 540, 360, 1300 - Y, 1200 - Z, c => { c.strokeStyle = 'rgba(60,20,10,0.5)'; c.lineWidth = 5; c.strokeRect(0, 0, 120, 70); });
  for (let X = 0; X < 1300; X += 110) duvarSag(ctx, 540, 360, X, 1200, c => { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, 0, 40, 1200); });
  const [x, y] = izo(540, 360, 650, 650, 0); const g = ctx.createRadialGradient(x, y, 20, x, y, 520); g.addColorStop(0, 'rgba(255,240,180,0.55)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 520, 300, 0, 0, Math.PI * 2); ctx.fill();
}
// ---------------------------------------------------------------- cadde: binalar, asfalt, kaldırım, minibüs ve araba
const CDX = 540, CDY = 300;
function izoCadde(ctx, t, araclar = true) {
  ctx.fillStyle = '#9ad0f4'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, CDX, CDY, 1800, 1800, 0, '#b8b0a4', '#aaa296', '#000', '#000', 150);
  const P = (X, Y) => izo(CDX, CDY, X, Y, 0), poli = (pts, r, lw = 6) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, r, KONTUR, lw); };
  poli([P(0, 280), P(1800, 280), P(1800, 760), P(0, 760)], '#5a5a66');
  for (let k = 0; k < 9; k++) { const a = P(40 + k * 200, 520), b = P(140 + k * 200, 520); ctx.strokeStyle = '#f4f0e0'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  const renk = [['#e8d0a8', '#d8c098', '#f0dcb8'], ['#a8c8e0', '#98b8d0', '#b8d4e8'], ['#e0a8a0', '#d09890', '#ecb8b0'], ['#c8d8a8', '#b8c898', '#d4e4b4']];
  for (let k = 0; k < 4; k++) { const [u, l, r] = renk[k]; izoKutu(ctx, CDX, CDY, 40 + k * 440, 20, 0, 380, 200, 700 + (k % 2) * 160, u, l, r);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const q = (a, b) => izo(CDX, CDY, 80 + k * 440 + i * 170 + a, 220, 160 + j * 200 + b); ctx.beginPath(); [q(0, 0), q(120, 0), q(120, 130), q(0, 130)].forEach((p, n) => n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#8ac8f0', KONTUR, 5); } }
  if (araclar) { minibus(ctx); araba(ctx); }
}
function minibus(ctx) {
  izoKutu(ctx, CDX, CDY, 140, 330, 40, 560, 230, 300, '#f4f4f0', '#f0d040', '#e0c030');
  for (let k = 0; k < 4; k++) { const q = (a, b) => izo(CDX, CDY, 170 + k * 125 + a, 560, 200 + b); ctx.beginPath(); [q(0, 0), q(100, 0), q(100, 110), q(0, 110)].forEach((p, n) => n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#8ac8f0', KONTUR, 5); }
  for (const X of [230, 600]) { const [x, y] = izo(CDX, CDY, X, 560, 40); ctx.beginPath(); ctx.ellipse(x, y, 50, 56, 0, 0, Math.PI * 2); boya(ctx, '#2a2a30', KONTUR, 6); daire(ctx, x, y, 20, '#a8a8b0', 4); }
}
function araba(ctx) {
  izoKutu(ctx, CDX, CDY, 840, 380, 40, 360, 190, 120, '#d84a3a', '#b83a2e', '#c84234');
  izoKutu(ctx, CDX, CDY, 920, 390, 160, 190, 170, 100, '#a8d8f0', '#c84234', '#b83a2e');
  for (const X of [900, 1130]) { const [x, y] = izo(CDX, CDY, X, 570, 40); ctx.beginPath(); ctx.ellipse(x, y, 42, 48, 0, 0, Math.PI * 2); boya(ctx, '#2a2a30', KONTUR, 6); daire(ctx, x, y, 16, '#a8a8b0', 4); }
}

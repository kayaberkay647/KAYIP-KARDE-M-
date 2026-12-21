// ALKOLLÜ ADAM — orman yolu, yol kontrolü, park (gündüz ve gece)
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
// ---------------------------------------------------------------- orman yolu (önden): gökyüzü, tepeler, çam ağaçları, toprak yol
function cam(ctx, x, y, s, r1 = '#2e6a3a', r2 = '#3a7c46') {
  ctx.beginPath(); ctx.rect(x - 12 * s, y - 60 * s, 24 * s, 80 * s); boya(ctx, '#6a4a32', KONTUR, 5);
  for (let k = 0; k < 4; k++) { const yy = y - 60 * s - k * 70 * s, w = (120 - k * 22) * s; ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x, yy - 130 * s); ctx.lineTo(x + w, yy); ctx.closePath(); boya(ctx, k % 2 ? r2 : r1, KONTUR, 5); }
}
function ormanYolu(ctx, t, kay = 0) {
  ctx.fillStyle = '#8ac8f0'; ctx.fillRect(-900, -900, W + 1800, 3200);
  ctx.fillStyle = '#a8d8f8'; ctx.fillRect(-900, 500, W + 1800, 300);
  ctx.beginPath(); ctx.moveTo(-600, 900); ctx.lineTo(100, 700); ctx.lineTo(500, 820); ctx.lineTo(900, 680); ctx.lineTo(1700, 860); ctx.lineTo(1700, 1300); ctx.lineTo(-600, 1300); ctx.closePath(); boya(ctx, '#6a9a7a', KONTUR, 6);
  ctx.fillStyle = '#5a8a4a'; ctx.fillRect(-900, 980, W + 1800, 2200);
  ctx.beginPath(); ctx.moveTo(500, 980); ctx.lineTo(580, 980); ctx.lineTo(1100, 2400); ctx.lineTo(-20, 2400); ctx.closePath(); boya(ctx, '#c8885a', KONTUR, 6);
  ctx.strokeStyle = '#a86a40'; ctx.lineWidth = 10; for (let k = 0; k < 6; k++) { const u = ((k / 6 + t * 0.25 * kay) % 1), y = 1000 + u * u * 1400; ctx.beginPath(); ctx.moveTo(540 - 40 - u * 300, y); ctx.lineTo(540 - 40 - u * 260, y + 20); ctx.stroke(); }
  for (const [x, y, s] of [[160, 1000, 0.7], [320, 990, 0.55], [780, 995, 0.6], [930, 1005, 0.75], [60, 1040, 1.0], [1040, 1060, 1.1], [-60, 1200, 1.5], [1160, 1220, 1.6], [240, 1060, 0.9], [860, 1080, 0.95]]) cam(ctx, x, y, s);
}
// ---------------------------------------------------------------- yol kontrolü: asfalt, şeritler, dubalar, arka planda ağaçlar
function yolKontrol(ctx, t) {
  ctx.fillStyle = '#f0b878'; ctx.fillRect(-900, -900, W + 1800, 3200);
  ctx.fillStyle = '#f8d098'; ctx.fillRect(-900, 500, W + 1800, 400);
  for (const [x, y, s] of [[60, 1100, 1.0], [260, 1080, 0.8], [880, 1090, 0.9], [1040, 1110, 1.1], [520, 1070, 0.7]]) cam(ctx, x, y, s, '#3a6a3a', '#4a7a46');
  ctx.fillStyle = '#7aa05a'; ctx.fillRect(-900, 1100, W + 1800, 120);
  ctx.beginPath(); ctx.rect(-900, 1200, W + 1800, 1200); boya(ctx, '#5a5a66', KONTUR, 6);
  ctx.fillStyle = '#f0f0e8'; for (let k = -2; k < 8; k++) ctx.fillRect(k * 260 - 40, 1700, 160, 24);
  for (const x of [120, 980]) duba(ctx, x, 1620, 1);
}
function duba(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-14, -150); ctx.lineTo(14, -150); ctx.lineTo(50, 0); ctx.closePath(); boya(ctx, '#f07a2a', KONTUR, 6); ctx.fillStyle = '#fff'; ctx.fillRect(-32, -90, 64, 26); ctx.beginPath(); ctx.rect(-66, 0, 132, 18); boya(ctx, '#f07a2a', KONTUR, 6); ctx.restore(); }
// yandan araba: önce arka (iç), sonra kişi, sonra gövde
function arabaIc(ctx, x, y) { ctx.beginPath(); ctx.moveTo(x - 230, y - 250); ctx.lineTo(x - 130, y - 480); ctx.lineTo(x + 230, y - 480); ctx.lineTo(x + 330, y - 250); ctx.closePath(); boya(ctx, '#4a5a6a', KONTUR, 7); }
function arabaGovde(ctx, x, y, renk = '#e8c04a') {
  ctx.beginPath(); ctx.moveTo(x - 230, y - 250); ctx.lineTo(x - 130, y - 480); ctx.lineTo(x + 230, y - 480); ctx.lineTo(x + 330, y - 250);
  ctx.lineTo(x + 300, y - 250); ctx.lineTo(x + 215, y - 450); ctx.lineTo(x + 60, y - 450); ctx.lineTo(x + 60, y - 250); ctx.lineTo(x + 30, y - 250); ctx.lineTo(x + 30, y - 450); ctx.lineTo(x - 115, y - 450); ctx.lineTo(x - 195, y - 250); ctx.closePath(); boya(ctx, renk, KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x - 430, y - 260, 900, 210, 40); boya(ctx, renk, KONTUR, 8);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 45, y - 250); ctx.lineTo(x + 45, y - 60); ctx.stroke();
  ctx.fillStyle = '#fff4c0'; ctx.fillRect(x + 410, y - 220, 50, 40); ctx.fillStyle = '#e04a3a'; ctx.fillRect(x - 425, y - 220, 30, 40);
  for (const dx of [-260, 300]) { daire(ctx, x + dx, y - 40, 78, '#2a2a30', 7); daire(ctx, x + dx, y - 40, 32, '#b8b8c0', 5); }
}
// ---------------------------------------------------------------- park: çimen, ağaçlar, bank, sokak lambası (gündüz / gece)
function park(ctx, t, gece = false) {
  ctx.fillStyle = gece ? '#1e2448' : '#9ad0f0'; ctx.fillRect(-900, -900, W + 1800, 3200);
  if (gece) { for (let k = 0; k < 18; k++) { const x = (k * 197) % 1080, y = 220 + (k * 131) % 620; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + k); daire(ctx, x, y, 6, '#fff8c0', 0); } ctx.globalAlpha = 1; daire(ctx, 860, 360, 70, '#f8f0c8', 6); }
  for (const [x, y, s] of [[80, 1180, 1.1], [300, 1150, 0.8], [800, 1160, 0.9], [1020, 1190, 1.2]]) { const g = gece ? ['#1e3a2a', '#24442e'] : ['#3a7a3a', '#4a8a46']; cam(ctx, x, y, s, g[0], g[1]); }
  ctx.fillStyle = gece ? '#2a4a34' : '#7ab85a'; ctx.fillRect(-900, 1180, W + 1800, 2000);
  ctx.fillStyle = gece ? '#3a3a4a' : '#d8c8a0'; ctx.fillRect(-900, 1600, W + 1800, 200);
  // lamba
  ctx.beginPath(); ctx.rect(890, 640, 26, 980); boya(ctx, '#3a3a44', KONTUR, 5); ctx.beginPath(); ctx.roundRect(850, 600, 106, 70, 16); boya(ctx, '#3a3a44', KONTUR, 5);
  if (gece) { const g = ctx.createRadialGradient(903, 690, 10, 903, 900, 520); g.addColorStop(0, 'rgba(255,220,140,0.55)'); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(300, 600, 1200, 1100); daire(ctx, 903, 676, 26, '#ffe08a', 4); }
}
function bankArka(ctx, x, y) { for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.rect(x - 330, y - 260 + k * 60, 660, 40); boya(ctx, '#a86a3a', KONTUR, 6); } }
function bankOn(ctx, x, y) { ctx.beginPath(); ctx.rect(x - 350, y - 10, 700, 44); boya(ctx, '#b8783e', KONTUR, 6); for (const dx of [-300, 280]) { ctx.beginPath(); ctx.rect(x + dx, y + 34, 20, 140); boya(ctx, '#3a3a44', KONTUR, 5); } }

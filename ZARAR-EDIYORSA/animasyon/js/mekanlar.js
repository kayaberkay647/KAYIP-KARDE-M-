// ZARAR EDİYORSA — Karadeniz köyü ve cami (izometrik)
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
// ---------------------------------------------------------------- Karadeniz köyü: dik yeşil yamaçlar, çay sıraları, ahşap evler, cami
function izoKaradeniz(ctx, t) {
  ctx.fillStyle = '#c8dce8'; ctx.fillRect(-900, -900, W + 1800, 3200);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; const x = ((t * 20 + k * 470) % 1600) - 300; ctx.fillRect(x, 180 + k * 70, 220, 40); ctx.fillRect(x + 40, 140 + k * 70, 120, 40); }
  const tepe = (pts, r) => { ctx.beginPath(); ctx.moveTo(-600, 2200); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(1700, 2200); ctx.closePath(); boya(ctx, r, KONTUR, 6); };
  tepe([[-600, 600], [-100, 300], [300, 520], [700, 260], [1100, 480], [1700, 360]], '#4a8a5a');
  tepe([[-600, 900], [0, 640], [420, 820], [860, 600], [1700, 820]], '#5aa064');
  tepe([[-600, 1150], [300, 980], [800, 1100], [1700, 960]], '#6ab46a');
  ctx.strokeStyle = '#3a7a44'; ctx.lineWidth = 10; for (let k = 0; k < 8; k++) { const y = 1080 + k * 60; ctx.beginPath(); ctx.moveTo(-200, y + 40); ctx.quadraticCurveTo(540, y - 40, 1300, y + 30); ctx.stroke(); }   // çay sıraları
  // cami + minare + evler (izometrik)
  izoKutu(ctx, 520, 760, 120, 120, 0, 340, 260, 220, '#f2ece0', '#e0d8c8', '#d8d0c0');
  izoCati(ctx, 520, 760, 110, 110, 220, 360, 280, 120, '#8a9aa8', '#6a7a88');
  minare(ctx, 520, 760, 490, 140, 0.95);
  izoEvcik(ctx, 520, 760, -420, 300, 0.9, '#a8784a', '#5a4a4a'); izoEvcik(ctx, 520, 760, 600, -380, 0.85, '#b8885a', '#6a4a4a');
}
// ---------------------------------------------------------------- cami (iç)
const CX = 540, CY = 470;
function izoCami(ctx, t) {
  ctx.fillStyle = '#1a2030'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, CX, CY, 1300, 1300, 1100, '#a84a3a', '#9c4434', '#efe6d2', '#e6dcc4', 130);
  ctx.strokeStyle = '#e0c060'; ctx.lineWidth = 6;
  for (let X = 230; X < 1300; X += 230) { const a = izo(CX, CY, X, 0), b = izo(CX, CY, X, 1300); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  duvarSol(ctx, CX, CY, 860, 560, c => {
    c.beginPath(); c.moveTo(0, 560); c.lineTo(0, 160); c.quadraticCurveTo(0, -40, 180, -80); c.quadraticCurveTo(360, -40, 360, 160); c.lineTo(360, 560); c.closePath(); boya(c, '#2e6a8a', KONTUR, 8);
    c.beginPath(); c.moveTo(50, 560); c.lineTo(50, 190); c.quadraticCurveTo(50, 20, 180, -10); c.quadraticCurveTo(310, 20, 310, 190); c.lineTo(310, 560); c.closePath(); boya(c, '#e0c060', KONTUR, 6);
    c.beginPath(); c.moveTo(90, 560); c.lineTo(90, 210); c.quadraticCurveTo(90, 70, 180, 40); c.quadraticCurveTo(270, 70, 270, 210); c.lineTo(270, 560); c.closePath(); boya(c, '#3a7a9a', KONTUR, 6);
  });
  for (const X of [200, 560, 920]) duvarSag(ctx, CX, CY, X, 760, c => { c.beginPath(); c.moveTo(0, 360); c.lineTo(0, 110); c.quadraticCurveTo(0, 0, 110, -20); c.quadraticCurveTo(220, 0, 220, 110); c.lineTo(220, 360); c.closePath(); boya(c, '#8ac8f0', KONTUR, 7); c.strokeStyle = KONTUR; c.lineWidth = 5; c.beginPath(); c.moveTo(110, -20); c.lineTo(110, 360); c.moveTo(0, 180); c.lineTo(220, 180); c.stroke(); });
  // bağış kutusu (sağ duvar dibinde)
  izoKutu(ctx, CX, CY, 1050, 40, 0, 140, 110, 160, '#8a5a3a', '#6e4628', '#7a4e30');
  { const [x, y] = izo(CX, CY, 1120, 40, 160); ctx.fillStyle = KONTUR; ctx.fillRect(x - 30, y - 6, 60, 12); }
}

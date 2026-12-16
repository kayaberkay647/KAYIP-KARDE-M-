// HAM MADDE — mekânlar: köy avlusu (taş duvar, asma, ahşap kapı, toprak zemin), çizgi film "üretim bandı".
// Renkler düz ve sakin (göz yormasın); yazı/logo yok.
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
const AVLU = { zemin: 1820, duvarUst: 260, duvarAlt: 1520 };
function koyAvlusu(ctx, t) {
  const g = ctx.createLinearGradient(0, -700, 0, AVLU.duvarUst); g.addColorStop(0, '#8cc4ea'); g.addColorStop(1, '#dcefff');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, AVLU.duvarUst + 700);
  bulutSeritleri(ctx, t, [[160, -20, 220], [760, 60, 180]], 'rgba(255,255,255,0.85)');
  // taş duvar
  ctx.fillStyle = '#c9b38a'; ctx.fillRect(-700, AVLU.duvarUst, W + 1400, AVLU.duvarAlt - AVLU.duvarUst);
  const r = rastgele(11);
  for (let y = AVLU.duvarUst + 6, sira = 0; y < AVLU.duvarAlt; y += 74, sira++) {
    for (let x = -700 + (sira % 2) * 60; x < W + 700;) {
      const w = 90 + r() * 80;
      ctx.beginPath(); ctx.roundRect(x + 5, y + 5, w - 10, 64, 18);
      boya(ctx, hexKar('#e2cfa6', '#d4bc90', r()), rgba(KONTUR, 0.45), 4);
      x += w;
    }
  }
  ctx.beginPath(); ctx.rect(-700, AVLU.duvarUst - 30, W + 1400, 40); boya(ctx, '#b89c70', KONTUR, 6);
  // ahşap kapı (sağda)
  ctx.beginPath(); ctx.roundRect(1060, 640, 300, 880, [30, 30, 0, 0]); boya(ctx, '#8a5a3c', KONTUR, 7);
  ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.lineWidth = 5; for (const x of [1135, 1210, 1285]) { ctx.beginPath(); ctx.moveTo(x, 660); ctx.lineTo(x, 1520); ctx.stroke(); }
  daire(ctx, 1090, 1100, 14, '#d8b04a', 4);
  // asma (sol): kıvrık gövde + yaprak kümeleri
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(140, 1520); ctx.bezierCurveTo(100, 1200, 260, 1000, 200, 700); ctx.bezierCurveTo(160, 520, 320, 420, 420, 380); ctx.stroke();
  const yap = [[200, 1260], [140, 1080], [260, 940], [180, 800], [240, 640], [340, 480], [430, 400], [110, 640], [300, 1120]];
  for (const [x, y] of yap) yaprakKumesi(ctx, x, y + Math.sin(t * 0.9 + x) * 3, 105, '#6a9a4a', '#86b45e', Math.round(x + y));
  // toprak zemin
  ctx.fillStyle = '#c4a476'; ctx.fillRect(-700, AVLU.duvarAlt, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, AVLU.duvarAlt); ctx.lineTo(W + 700, AVLU.duvarAlt); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = rgba('#8a6a46', 0.25); const r2 = rastgele(5);
  for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.ellipse(r2() * 2400 - 700, AVLU.duvarAlt + 40 + r2() * 700, 10 + r2() * 14, 5 + r2() * 6, 0, 0, Math.PI * 2); ctx.fill(); }
}

// ---------------------------------------------------------------- "üretim bandı" (çizgi film fabrika şeması)
const BANT = { y: 1300, x0: 60, x1: 820 };
function uretimBandi(ctx, t, hiz) {
  ctx.fillStyle = '#f6ecd2'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.strokeStyle = rgba('#d9c49a', 0.6); ctx.lineWidth = 3;
  for (let x = -660; x < W + 700; x += 80) { ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, 2500); ctx.stroke(); }
  for (let y = -660; y < 2500; y += 80) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  // bant
  ctx.beginPath(); ctx.roundRect(BANT.x0, BANT.y, BANT.x1 - BANT.x0, 70, 35); boya(ctx, '#5a5f6a', KONTUR, 7);
  for (let x = BANT.x0 + 35; x <= BANT.x1 - 35; x += 95) { daire(ctx, x, BANT.y + 35, 24, '#9aa0aa', 5); ctx.save(); ctx.translate(x, BANT.y + 35); ctx.rotate(t * hiz * 3); ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); boya(ctx, null, KONTUR, 5); ctx.restore(); }
  for (const x of [BANT.x0 + 60, BANT.x1 - 60]) tup(ctx, [[x, BANT.y + 70], [x, 1640]], 22, '#7a808a');
  ctx.fillStyle = '#e2d2ac'; ctx.fillRect(-700, 1640, W + 1400, 1000);
  ctx.beginPath(); ctx.moveTo(-700, 1640); ctx.lineTo(W + 700, 1640); boya(ctx, null, KONTUR, 6);
}
// bandın sonundaki sevimli makine (kalpli)
function makine(ctx, x, y, t, calis) {
  ctx.beginPath(); ctx.roundRect(x - 150, y - 360, 300, 400, 34); boya(ctx, '#f2a65a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x - 110, y - 120, 220, 150, 20); boya(ctx, '#3a3a44', KONTUR, 6);
  kalp(ctx, x, y - 250, 70 + 6 * Math.sin(t * 6) * calis, 1, 0, '#e2504f');
  tup(ctx, [[x + 60, y - 360], [x + 60, y - 440]], 34, '#9aa0aa');
  for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${0.7 * calis * Math.sin(u * Math.PI)})`; ctx.beginPath(); ctx.arc(x + 60 + u * 30, y - 470 - u * 140, 22 + u * 26, 0, Math.PI * 2); ctx.fill(); }
}

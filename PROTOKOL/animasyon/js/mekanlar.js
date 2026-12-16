// PROTOKOL — mekânlar: cami içi (oymalı ahşap pano, vitray pencere, kandil, halı, vaaz kürsüsü) ve gündüz cami avlusu
// (revaklar, kubbeler, ağaçlar, taş zemin, musalla taşı ve yeşil örtülü tabut). Renkler düz ve sakin (göz yormasın).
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

// ---------------------------------------------------------------- cami içi (vaaz)
function camiIc(ctx, t) {
  ctx.fillStyle = '#efe4d2'; ctx.fillRect(-700, -700, W + 1400, 1300);
  ctx.fillStyle = rgba('#ffffff', 0.18); for (let x = -660; x < W + 700; x += 150) ctx.fillRect(x, -700, 70, 1300);
  // vitray pencere (sağ üst) + içeri süzülen ışık
  const px = 860, py = 240;
  ctx.beginPath(); ctx.moveTo(px - 110, py + 250); ctx.lineTo(px - 110, py); ctx.arc(px, py, 110, Math.PI, 0); ctx.lineTo(px + 110, py + 250); ctx.closePath(); boya(ctx, '#f6edda', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.moveTo(px - 90, py + 232); ctx.lineTo(px - 90, py); ctx.arc(px, py, 90, Math.PI, 0); ctx.lineTo(px + 90, py + 232); ctx.closePath(); ctx.clip();
  const renk = ['#7fb3d8', '#e9c46a', '#8fc49a', '#d98a7a'];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { ctx.fillStyle = renk[(i + j * 2) % 4]; ctx.fillRect(px - 90 + i * 30, py - 92 + j * 46, 30, 46); }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(px - 90 + i * 30, py - 100); ctx.lineTo(px - 90 + i * 30, py + 240); ctx.stroke(); }
  for (let j = 0; j < 7; j++) { ctx.beginPath(); ctx.moveTo(px - 100, py - 92 + j * 46); ctx.lineTo(px + 100, py - 92 + j * 46); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,240,200,0.16)'; ctx.beginPath(); ctx.moveTo(px - 100, py + 250); ctx.lineTo(px + 100, py + 250); ctx.lineTo(px - 80, 1500); ctx.lineTo(px - 420, 1500); ctx.closePath(); ctx.fill();
  // kandil (sol üst): zincir + pirinç çanak + ışık
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(190, -700); ctx.lineTo(190, 250); ctx.stroke();
  const kl = ctx.createRadialGradient(190, 300, 10, 190, 300, 200); kl.addColorStop(0, 'rgba(255,225,150,0.5)'); kl.addColorStop(1, 'rgba(255,225,150,0)');
  ctx.fillStyle = kl; ctx.fillRect(-10, 100, 400, 400);
  ctx.beginPath(); ctx.moveTo(120, 260); ctx.quadraticCurveTo(190, 360, 260, 260); ctx.closePath(); boya(ctx, '#c9a24a', KONTUR, 6);
  for (const x of [140, 190, 240]) { ctx.beginPath(); ctx.ellipse(x, 252, 12, 18, 0, 0, Math.PI * 2); boya(ctx, '#fff1b8', KONTUR, 4); }
  // oymalı ahşap pano: üstte tırtıllı kenar, sekiz köşeli yıldız kabartmaları
  const ust = 560, alt = 1520;
  ctx.fillStyle = '#6e3b2c'; ctx.beginPath(); ctx.moveTo(-700, alt);
  for (let x = -700; x <= W + 700; x += 60) { ctx.lineTo(x, ust + 18); ctx.quadraticCurveTo(x + 30, ust - 22, x + 60, ust + 18); }
  ctx.lineTo(W + 700, alt); ctx.closePath(); boya(ctx, '#6e3b2c', KONTUR, 7);
  ctx.fillStyle = '#5c3024'; ctx.fillRect(-700, ust + 40, W + 1400, 26);
  for (let r = 0; r < 7; r++) for (let x = -660 + (r % 2) * 70; x < W + 700; x += 140) {
    const y = ust + 140 + r * 130;
    ctx.save(); ctx.translate(x, y);
    for (const a of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.rect(-34, -34, 68, 68); ctx.fillStyle = '#7f4836'; ctx.fill(); ctx.strokeStyle = '#4a2418'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fillStyle = '#8f5640'; ctx.fill(); ctx.strokeStyle = '#4a2418'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }
  // halı
  ctx.fillStyle = '#9a3a36'; ctx.fillRect(-700, alt, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, alt); ctx.lineTo(W + 700, alt); boya(ctx, null, KONTUR, 7);
  ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 6;
  for (let k = 0; k < 4; k++) { const y = alt + 50 + k * k * 30 + k * 60; ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
}
// vaaz kürsüsü (oymalı ahşap koltuk): arkalık hocanın arkasında, oturak bacaklardan önce
const KURSU = { x: 540, oturak: 1450 };
function kursuArka(ctx) {
  const x = KURSU.x, o = KURSU.oturak;
  ctx.beginPath(); ctx.moveTo(x - 260, o); ctx.lineTo(x - 260, o - 640); ctx.quadraticCurveTo(x, o - 820, x + 260, o - 640); ctx.lineTo(x + 260, o); ctx.closePath(); boya(ctx, '#8a5236', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(x - 200, o - 40); ctx.lineTo(x - 200, o - 600); ctx.quadraticCurveTo(x, o - 740, x + 200, o - 600); ctx.lineTo(x + 200, o - 40); ctx.closePath(); boya(ctx, '#7a4630', '#5c3024', 5);
  sekizKose(ctx, x, o - 640, 22, '#c9a24a');
}
function kursuKol(ctx) {
  const x = KURSU.x, o = KURSU.oturak;
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + sg * 300 - 40, o - 260, 80, 330, 18); boya(ctx, '#8a5236', KONTUR, 7); ctx.beginPath(); ctx.roundRect(x + sg * 300 - 52, o - 280, 104, 40, 16); boya(ctx, '#9c6040', KONTUR, 6); }
}
function kursuOturak(ctx) {
  const x = KURSU.x, o = KURSU.oturak;
  ctx.beginPath(); ctx.roundRect(x - 300, o - 10, 600, 60, 14); boya(ctx, '#9c6040', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x - 290, o + 50, 580, 220, 10); boya(ctx, '#7a4630', KONTUR, 7);
  for (const dx of [-150, 0, 150]) sekizKose(ctx, x + dx, o + 160, 30, '#a86a48');
}

// ---------------------------------------------------------------- cami avlusu (gündüz, cenaze namazı)
const AVLU = { revak: 1000, zemin: 1000 };
function cenazeAvlu(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 600); g.addColorStop(0, '#9cc6ea'); g.addColorStop(1, '#dcecf6');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1400);
  bulutSeritleri(ctx, t, [[200, 120, 260], [760, 60, 220], [980, 230, 200]], 'rgba(255,255,255,0.8)');
  // kubbeler ve minare (açık taş rengi)
  camiSiluet(ctx, 540, 600, 1.1, '#d9d0c2', '#b9ada0', 330);
  // ağaçlar (iki yanda)
  for (const [x, y, s, tt] of [[-60, 520, 230, 4], [1130, 500, 250, 8]]) {
    ctx.beginPath(); ctx.rect(x - 22, y, 44, AVLU.revak - y); boya(ctx, '#7a5a48', KONTUR, 6);
    yaprakKumesi(ctx, x, y - s * 0.1, s, '#5f9a5a', '#78b46e', tt);
  }
  // revak: sütunlar arasında kemerler
  const ust = 560, alt = AVLU.revak;
  ctx.beginPath(); ctx.rect(-700, ust, W + 1400, alt - ust); boya(ctx, '#ece3d3', KONTUR, 7);
  for (let x = -600; x < W + 700; x += 200) {
    ctx.beginPath(); ctx.moveTo(x - 70, alt); ctx.lineTo(x - 70, ust + 170); ctx.quadraticCurveTo(x - 70, ust + 80, x, ust + 70); ctx.quadraticCurveTo(x + 70, ust + 80, x + 70, ust + 170); ctx.lineTo(x + 70, alt); ctx.closePath();
    boya(ctx, '#8a7d70', KONTUR, 6);
    ctx.strokeStyle = '#c0644e'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x - 82, ust + 170); ctx.quadraticCurveTo(x - 82, ust + 70, x, ust + 58); ctx.quadraticCurveTo(x + 82, ust + 70, x + 82, ust + 170); ctx.stroke();
  }
  ctx.beginPath(); ctx.roundRect(-700, ust - 26, W + 1400, 34, 8); boya(ctx, '#d6ccbc', KONTUR, 6);
  // taş zemin (perspektif çizgileri)
  ctx.fillStyle = '#d8ccb8'; ctx.fillRect(-700, alt, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, alt); ctx.lineTo(W + 700, alt); boya(ctx, null, KONTUR, 6);
  ctx.strokeStyle = rgba('#7a6a58', 0.25); ctx.lineWidth = 4;
  for (let k = 1; k < 12; k++) { const y = alt + 14 * k + 5 * k * k; ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 90, alt); ctx.lineTo(540 + k * 260, 2400); ctx.stroke(); }
}
// musalla taşı + yeşil örtülü tabut (önde): (x0..x1) yatay, ust = tabutun üst kenarı
const TABUT = { x0: 150, x1: 930, ust: 1520 };
function musallaTabut(ctx, isik = 0) {
  const { x0, x1, ust } = TABUT;
  // musalla taşı
  ctx.beginPath(); ctx.roundRect(x0 - 60, ust + 190, x1 - x0 + 120, 60, 10); boya(ctx, '#bdb4a6', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x0 - 30, ust + 240, x1 - x0 + 60, 260, 10); boya(ctx, '#a89e90', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x0 - 50, ust + 196, x1 - x0 + 100, 10);
  // tabut: gövde + kubbemsi kapak, yeşil örtü, altın şerit
  if (isik > 0.01) {
    const h = ctx.createRadialGradient((x0 + x1) / 2, ust + 60, 50, (x0 + x1) / 2, ust + 60, 520);
    h.addColorStop(0, `rgba(255,236,170,${0.5 * isik})`); h.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = h; ctx.fillRect(x0 - 300, ust - 500, x1 - x0 + 600, 900);
  }
  ctx.beginPath(); ctx.moveTo(x0, ust + 195); ctx.lineTo(x0, ust + 50); ctx.quadraticCurveTo(x0 + 10, ust, x0 + 70, ust - 6);
  ctx.lineTo(x1 - 70, ust - 6); ctx.quadraticCurveTo(x1 - 10, ust, x1, ust + 50); ctx.lineTo(x1, ust + 195); ctx.closePath();
  boya(ctx, '#2f7a52', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(x0 + 40, ust + 8, x1 - x0 - 80, 26, 13); ctx.fill();
  ctx.fillStyle = '#d8b25a'; ctx.fillRect(x0 + 6, ust + 140, x1 - x0 - 12, 18);
  ctx.beginPath(); ctx.moveTo(x0, ust + 140); ctx.lineTo(x1, ust + 140); ctx.moveTo(x0, ust + 158); ctx.lineTo(x1, ust + 158); boya(ctx, null, KONTUR, 4);
  for (let x = x0 + 60; x < x1 - 30; x += 90) sekizKose(ctx, x, ust + 85, 16, '#d8b25a');
  // örtünün sarkan kenarı (püsküller)
  ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let x = x0 + 12; x <= x1 - 12; x += 26) { ctx.beginPath(); ctx.moveTo(x, ust + 195); ctx.lineTo(x, ust + 214); ctx.stroke(); }
}

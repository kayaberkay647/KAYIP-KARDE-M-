// AYLIK KAZANÇ — mekânlar: talk-show stüdyosu (pastel paneller, iki koltuk, sehpa), sokak (dükkân camı, kaldırım, tabure).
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
// ---------------------------------------------------------------- talk-show stüdyosu: pastel paneller, sunucu koltuğu (sol), konuk koltuğu (sağ)
const STD = { zemin: 1600, oturak: 1330 };
function studyo(ctx, t) {
  ctx.fillStyle = '#efe0e8'; ctx.fillRect(-700, -700, W + 1400, STD.zemin + 700);
  const renk = ['#f2d4dc', '#e8dcc8', '#d8e4dc'];
  for (let i = 0, x = -660; x < W + 700; x += 300, i++) { ctx.beginPath(); ctx.roundRect(x, 260, 240, 900, 30); boya(ctx, renk[i % 3], rgba(KONTUR, 0.5), 5); }
  // arkada yeşil bitki duvarı şeridi (sağ)
  for (let k = 0; k < 18; k++) { const x = 760 + (k % 6) * 60, y = 380 + Math.floor(k / 6) * 120; ctx.beginPath(); ctx.ellipse(x, y + 6 * Math.sin(t * 0.8 + k), 34, 60, 0.4 * Math.sin(k), 0, Math.PI * 2); boya(ctx, k % 2 ? '#6aa86a' : '#5a9a5e', rgba(KONTUR, 0.6), 4); }
  for (const x of [180, 540, 900]) { const g = ctx.createRadialGradient(x, 300, 10, x, 300, 260); g.addColorStop(0, 'rgba(255,255,240,0.5)'); g.addColorStop(1, 'rgba(255,255,240,0)'); ctx.fillStyle = g; ctx.fillRect(x - 260, 40, 520, 520); }
  ctx.fillStyle = '#6a4a5e'; ctx.fillRect(-700, STD.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, STD.zemin); ctx.lineTo(W + 700, STD.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(560, STD.zemin + 110, 620, 80, 0, 0, Math.PI * 2); boya(ctx, '#8a6a7e', KONTUR, 5);
  const o = STD.oturak;
  for (const [x, w, a, b, c] of [[110, 260, '#e8e2d8', '#f2ece4', '#d8d0c4'], [640, 300, '#4a5a7a', '#5a6a8a', '#3a4a6a']]) {
    ctx.beginPath(); ctx.roundRect(x, o - 300, w, 330, 40); boya(ctx, a, KONTUR, 7);
    ctx.beginPath(); ctx.roundRect(x - 10, o - 20, w + 20, 130, 26); boya(ctx, b, KONTUR, 7);
    ctx.beginPath(); ctx.rect(x + 10, o + 110, w - 20, STD.zemin - o - 110); boya(ctx, c, KONTUR, 7);
  }
}
function studyoOn(ctx) {          // ortada alçak sehpa: su bardakları
  ctx.beginPath(); ctx.roundRect(410, STD.zemin - 140, 200, 30, 10); boya(ctx, '#f2ece0', KONTUR, 6);
  tup(ctx, [[510, STD.zemin - 110], [510, STD.zemin]], 14, '#c9a23a');
  for (const x of [450, 570]) { ctx.beginPath(); ctx.rect(x - 16, STD.zemin - 200, 32, 60); boya(ctx, rgba('#bfe0f4', 0.8), KONTUR, 4); }
}
// ---------------------------------------------------------------- sokak: duvar, kaldırım, tabure; geçen biri para bırakır
const SOK = { zemin: 1560, oturak: 1420 };
function sokak(ctx, t) {
  ctx.fillStyle = '#cfe0ea'; ctx.fillRect(-700, -700, W + 1400, 3200);
  // karşıda dükkân camı (logosuz) + tente
  ctx.beginPath(); ctx.rect(-700, 300, W + 1400, 980); boya(ctx, '#e8d2b0', KONTUR, 7);
  for (let x = -660; x < W + 700; x += 70) { ctx.fillStyle = 'rgba(160,120,80,0.12)'; ctx.fillRect(x, 300, 34, 980); }
  ctx.beginPath(); ctx.rect(560, 520, 420, 520); boya(ctx, '#bcd8e6', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(600, 1000); ctx.lineTo(700, 560); ctx.lineTo(740, 560); ctx.lineTo(640, 1000); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 66, 440); ctx.lineTo(606 + i * 66, 440); ctx.lineTo(606 + i * 66 + 10, 520); ctx.lineTo(540 + i * 66 - 10, 520); ctx.closePath(); boya(ctx, i % 2 ? '#f4f0e8' : '#c0644e', KONTUR, 5); }
  // kaldırım + yol
  ctx.beginPath(); ctx.rect(-700, 1280, W + 1400, SOK.zemin - 1280); boya(ctx, '#b8b2a8', KONTUR, 6);
  ctx.strokeStyle = rgba(KONTUR, 0.25); ctx.lineWidth = 4; for (let x = -640; x < W + 700; x += 160) { ctx.beginPath(); ctx.moveTo(x, 1280); ctx.lineTo(x - 40, SOK.zemin); ctx.stroke(); }
  ctx.fillStyle = '#6a6a72'; ctx.fillRect(-700, SOK.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, SOK.zemin); ctx.lineTo(W + 700, SOK.zemin); boya(ctx, null, KONTUR, 6);
}
function tabure(ctx, x, oturak) {
  ctx.beginPath(); ctx.roundRect(x - 165, oturak - 10, 330, 34, 10); boya(ctx, '#8a5a3a', KONTUR, 6);
  for (const dx of [-130, 130]) tup(ctx, [[x + dx, oturak + 24], [x + dx * 1.15, SOK.zemin - 4]], 16, '#6a4228');
}

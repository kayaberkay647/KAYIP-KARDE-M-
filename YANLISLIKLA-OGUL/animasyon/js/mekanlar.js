// YANLIŞLIKLA OĞUL — mekânlar: babanın salonu (berjer koltuk), kızın pembe odası, oğlun dağınık odası.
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
// ---------------------------------------------------------------- babanın salonu: koltuk, sehpa, abajur
const SLN = { zemin: 1600, oturak: 1330 };
function babaSalon(ctx, t) {
  ctx.fillStyle = '#e8dcc4'; ctx.fillRect(-700, -700, W + 1400, SLN.zemin + 700);
  ctx.fillStyle = rgba('#dccfb4', 0.9); for (let x = -660; x < W + 700; x += 120) ctx.fillRect(x, -700, 50, SLN.zemin + 700);
  // tablo + duvar saati
  ctx.beginPath(); ctx.rect(160, 520, 260, 190); boya(ctx, '#c9a23a', KONTUR, 7); ctx.beginPath(); ctx.rect(180, 540, 220, 150); boya(ctx, '#9cc8a8', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(180, 690); ctx.lineTo(260, 600); ctx.lineTo(320, 650); ctx.lineTo(400, 580); ctx.lineTo(400, 690); ctx.closePath(); boya(ctx, '#6a9a6a', null, 0);
  daire(ctx, 820, 560, 70, '#f8f4ea', 7); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(820, 560); ctx.lineTo(820 + Math.cos(t * 0.3 - 1.6) * 46, 560 + Math.sin(t * 0.3 - 1.6) * 46); ctx.moveTo(820, 560); ctx.lineTo(850, 580); ctx.stroke();
  // zemin + halı
  ctx.fillStyle = '#8a6a4e'; ctx.fillRect(-700, SLN.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, SLN.zemin); ctx.lineTo(W + 700, SLN.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(540, SLN.zemin + 120, 560, 90, 0, 0, Math.PI * 2); boya(ctx, '#b05a4a', KONTUR, 6);
  // abajur (sağ)
  tup(ctx, [[930, SLN.zemin], [930, 1060]], 12, '#c9a23a');
  ctx.beginPath(); ctx.moveTo(850, 1060); ctx.lineTo(1010, 1060); ctx.lineTo(970, 940); ctx.lineTo(890, 940); ctx.closePath(); boya(ctx, '#f4dca0', KONTUR, 6);
  // berjer koltuk arkalığı
  ctx.beginPath(); ctx.roundRect(330, SLN.oturak - 420, 420, 460, [120, 120, 20, 20]); boya(ctx, '#4e6a8a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(310, SLN.oturak - 20, 460, 150, 30); boya(ctx, '#5a7898', KONTUR, 7);
  ctx.beginPath(); ctx.rect(330, SLN.oturak + 130, 420, SLN.zemin - SLN.oturak - 130); boya(ctx, '#3e5a78', KONTUR, 7);
}
function babaKoltukKol(ctx) { for (const x of [270, 720]) { ctx.beginPath(); ctx.roundRect(x, SLN.oturak - 160, 90, SLN.zemin - SLN.oturak + 160, 34); boya(ctx, '#46627e', KONTUR, 7); } }

// ---------------------------------------------------------------- kızın odası: pembe duvar, raf, kalpli poster
function kizOdasi(ctx, t) {
  ctx.fillStyle = '#f4d4dc'; ctx.fillRect(-700, -700, W + 1400, 2300);
  ctx.fillStyle = rgba('#ffffff', 0.35); for (let y = -600; y < 1560; y += 90) for (let x = -660 + ((y / 90) % 2 ? 45 : 0); x < W + 700; x += 90) { ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.roundRect(120, 460, 240, 300, 10); boya(ctx, '#fff6f0', KONTUR, 6); kalp(ctx, 240, 610, 70, 1, 0, '#e86a8a');
  ctx.beginPath(); ctx.rect(700, 600, 300, 22); boya(ctx, '#c08a6a', KONTUR, 5);
  for (const [x, h, r] of [[720, 90, '#8ab4e0'], [760, 110, '#e8c86a'], [800, 80, '#a8d4a8']]) { ctx.beginPath(); ctx.rect(x, 600 - h, 34, h); boya(ctx, r, KONTUR, 4); }
  ctx.beginPath(); ctx.roundRect(880, 520, 80, 80, 10); boya(ctx, '#f8f4ea', KONTUR, 5); daireKumesi(ctx, [[920, 500, 34], [895, 515, 24], [945, 515, 24]], '#6aa86a', 5);
  ctx.fillStyle = '#c8a8b8'; ctx.fillRect(-700, 1560, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, 1560); ctx.lineTo(W + 700, 1560); boya(ctx, null, KONTUR, 6);
}
// ---------------------------------------------------------------- oğlun odası: koyu mavi duvar, gitar posteri, dağınık sandalye
function ogulOdasi(ctx, t) {
  ctx.fillStyle = '#4a5a74'; ctx.fillRect(-700, -700, W + 1400, 2300);
  ctx.beginPath(); ctx.rect(110, 440, 260, 340); boya(ctx, '#e8c86a', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(240, 660, 60, 70, 0, 0, Math.PI * 2); boya(ctx, '#b05a3a', KONTUR, 5); tup(ctx, [[240, 600], [240, 470]], 14, '#6a4a3a');
  ctx.beginPath(); ctx.rect(760, 480, 220, 260); boya(ctx, '#2e3a50', KONTUR, 6); daire(ctx, 870, 560, 40, '#f4ead0', 0);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(870, 480); ctx.lineTo(870, 740); ctx.moveTo(760, 610); ctx.lineTo(980, 610); ctx.stroke();
  ctx.fillStyle = '#6a5a4e'; ctx.fillRect(-700, 1560, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, 1560); ctx.lineTo(W + 700, 1560); boya(ctx, null, KONTUR, 6);
  // yerde çorap + yastık (dağınıklık)
  ctx.beginPath(); ctx.ellipse(120, 1600, 70, 22, 0.2, 0, Math.PI * 2); boya(ctx, '#e8e4dc', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(860, 1540, 180, 80, 30); boya(ctx, '#c0605a', KONTUR, 6);
}

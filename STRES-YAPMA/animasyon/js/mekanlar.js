// STRES YAPMA — mekân: aydınlık oturma odası (tül perde, kanepe, kilim).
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
// ---------------------------------------------------------------- aydınlık oturma odası: tül perde, kanepe, kilim
const ODA = { zemin: 1600, oturak: 1330 };
function odaArka(ctx, t) {
  ctx.fillStyle = '#efe6d6'; ctx.fillRect(-700, -700, W + 1400, 3200);
  // pencere + tül perde
  ctx.beginPath(); ctx.rect(160, 220, 760, 760); boya(ctx, '#dff0fa', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.fillRect(166, 226, 748, 748);
  ctx.strokeStyle = 'rgba(200,200,205,0.55)'; ctx.lineWidth = 4;
  for (let x = 196; x < 920; x += 46) { ctx.beginPath(); ctx.moveTo(x, 232); ctx.quadraticCurveTo(x + 10, 600, x - 4, 968); ctx.stroke(); }
  ctx.fillStyle = '#ffffff'; for (let x = 172; x < 914; x += 32) { ctx.beginPath(); ctx.arc(x + 16, 972, 14, 0, Math.PI); ctx.fill(); }
  ctx.beginPath(); ctx.rect(140, 200, 800, 26); boya(ctx, '#b89870', KONTUR, 5);
  // duvarda küçük kanaviçe tablo
  ctx.beginPath(); ctx.rect(-260, 420, 300, 240); boya(ctx, '#9a6a3a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-240, 440, 260, 200); boya(ctx, '#f8f2e4', KONTUR, 4);
  for (const [x, y, r] of [[-150, 520, '#d9534f'], [-100, 500, '#e88aa0'], [-60, 540, '#f6d04a']]) daire(ctx, x, y, 22, r, 4);
  tup(ctx, [[-110, 620], [-110, 540]], 8, '#5a9a4a');
  // zemin + kilim
  ctx.fillStyle = '#b08a64'; ctx.fillRect(-700, ODA.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, ODA.zemin); ctx.lineTo(W + 700, ODA.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.rect(60, ODA.zemin + 40, 960, 260); boya(ctx, '#b4504a', KONTUR, 6);
  ctx.strokeStyle = '#f2d98a'; ctx.lineWidth = 8; ctx.strokeRect(90, ODA.zemin + 66, 900, 208);
  for (let x = 160; x < 1000; x += 140) { ctx.beginPath(); ctx.moveTo(x, ODA.zemin + 170); ctx.lineTo(x + 40, ODA.zemin + 120); ctx.lineTo(x + 80, ODA.zemin + 170); ctx.lineTo(x + 40, ODA.zemin + 220); ctx.closePath(); boya(ctx, '#3e6fb0', KONTUR, 4); }
  // kanepe arkalığı
  ctx.beginPath(); ctx.roundRect(140, 1000, 800, 360, 50); boya(ctx, '#c9b493', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(180, 1060, 170, 150, 30); boya(ctx, '#7aa07a', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(730, 1060, 170, 150, 30); boya(ctx, '#6a8ab4', KONTUR, 6);
}
function odaOturak(ctx, t) {
  ctx.beginPath(); ctx.roundRect(120, 1300, 840, 190, 40); boya(ctx, '#d8c4a4', KONTUR, 7);
}
function odaOn(ctx, t) {
  for (const x of [80, 920]) { ctx.beginPath(); ctx.roundRect(x, 1150, 110, 350, 40); boya(ctx, '#bba584', KONTUR, 7); }
  for (const x of [170, 910]) tup(ctx, [[x, 1490], [x, 1590]], 16, '#5a3a28');
}

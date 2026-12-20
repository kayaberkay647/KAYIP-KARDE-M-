// ACI BİBER — mekân: Adana'da kebapçı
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
// ---------------------------------------------------------------- Adana'da kebapçı: çini duvar, ocakbaşı (köz, duman), sarkan lambalar; önde masa
const LKN = { zemin: 1660, oturak: 1430, masa: 1300, x0: 120, x1: 720 };
function lokanta(ctx, t) {
  ctx.fillStyle = '#f2e2c4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  // çini bandı
  for (let y = 980; y < 1290; y += 64) for (let x = -700; x < W + 700; x += 64) {
    ctx.beginPath(); ctx.rect(x, y, 62, 62); boya(ctx, '#f6f2ea', rgba(KONTUR, 0.22), 2);
    ctx.beginPath(); ctx.moveTo(x + 31, y + 8); ctx.lineTo(x + 54, y + 31); ctx.lineTo(x + 31, y + 54); ctx.lineTo(x + 8, y + 31); ctx.closePath(); boya(ctx, '#3e7ab0', null, 0);
    daire(ctx, x + 31, y + 31, 7, '#e0443a', 0);
  }
  ctx.beginPath(); ctx.rect(-700, 1288, W + 1400, LKN.zemin - 1288); boya(ctx, '#8a5a3c', KONTUR, 6);
  // ocakbaşı (arka sağ): bakır davlumbaz, közde şişler, yükselen duman
  ctx.beginPath(); ctx.moveTo(620, 380); ctx.lineTo(1100, 380); ctx.lineTo(1160, 620); ctx.lineTo(560, 620); ctx.closePath(); boya(ctx, '#c8783e', KONTUR, 7);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 8; for (const x of [700, 860, 1020]) { ctx.beginPath(); ctx.moveTo(x, 400); ctx.lineTo(x - 20, 600); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(580, 900, 600, 90); boya(ctx, '#5a5a60', KONTUR, 7);
  for (let k = 0; k < 9; k++) { const a = 0.6 + 0.4 * Math.sin(t * 3 + k * 1.7); daire(ctx, 610 + k * 62, 930, 18, `rgba(240,${90 + 60 * a},40,1)`, 3); }
  for (let k = 0; k < 4; k++) { tup(ctx, [[600, 905 - k * 6], [1150, 905 - k * 6]], 7, '#b8bcc4'); for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.ellipse(680 + j * 96 + k * 12, 900 - k * 6, 34, 12, 0, 0, Math.PI * 2); boya(ctx, '#8a4a2a', KONTUR, 3); } }
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) { const u = (t * 0.25 + k / 4) % 1; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.6; const x = 700 + k * 120; ctx.beginPath(); ctx.moveTo(x, 880 - u * 240); ctx.bezierCurveTo(x + 30, 840 - u * 240, x - 30, 800 - u * 240, x, 760 - u * 240); ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.rect(560, 990, 640, 300); boya(ctx, '#a86a42', KONTUR, 7);
  // tabela (sol üst): biber resmi
  ctx.beginPath(); ctx.roundRect(40, 420, 400, 200, 20); boya(ctx, '#2f7a52', KONTUR, 7);
  yaziKonturlu(ctx, 'KEBAP', 240, 485, 70, '#f6e6a8', 5);
  for (let k = 0; k < 3; k++) aciBiber(ctx, 150 + k * 90, 565, 0.55, Math.PI / 2 + 0.2);
  // sarkan lambalar
  for (const x of [200, 480]) { ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, 720); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 60, 780); ctx.quadraticCurveTo(x, 690, x + 60, 780); ctx.closePath(); boya(ctx, '#e0a040', KONTUR, 6); }
  // zemin
  ctx.fillStyle = '#b89a78'; ctx.fillRect(-700, LKN.zemin, W + 1400, 1200);
  for (let x = -700; x < W + 700; x += 120) { ctx.strokeStyle = 'rgba(80,50,30,0.18)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, LKN.zemin); ctx.lineTo(x - 80, LKN.zemin + 500); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, LKN.zemin); ctx.lineTo(W + 700, LKN.zemin); boya(ctx, null, KONTUR, 6);
}
function lSandalye(ctx, x) {
  for (const s of [-1, 1]) tup(ctx, [[x + s * 110, LKN.oturak + 20], [x + s * 110, LKN.oturak - 400]], 20, '#6a3e26');
  for (const y of [LKN.oturak - 390, LKN.oturak - 300]) { ctx.beginPath(); ctx.roundRect(x - 124, y, 248, 34, 12); boya(ctx, '#7a4a2c', KONTUR, 6); }
}
// masa: o = {corba, biber (sayı), yesil (0..1 yığın), su (bardak), tabakBiber}
function lMasa(ctx, t, o = {}) {
  const y = LKN.masa, x0 = LKN.x0, x1 = LKN.x1;
  for (const x of [x0 + 50, x1 - 50]) tup(ctx, [[x, y + 20], [x, LKN.zemin + 6]], 22, '#6a3e26');
  ctx.beginPath(); ctx.moveTo(x0 - 20, y); ctx.lineTo(x1 + 20, y); ctx.lineTo(x1 + 26, y + 120); ctx.lineTo(x0 - 26, y + 120); ctx.closePath(); boya(ctx, '#f4f0e6', KONTUR, 6);
  ctx.strokeStyle = 'rgba(62,122,176,0.5)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x0 - 22, y + 96); ctx.lineTo(x1 + 22, y + 96); ctx.stroke();
  if (o.yesil) yesillik(ctx, 230, y + 6, o.yesil);
  if (o.corba !== false) corbaKase(ctx, 420, y + 6, 1, t);
  if (o.biber !== undefined) biberTabak(ctx, 600, y + 8, o.biber, o.biberZ, t);
  if (o.su) suBardak(ctx, 700, y + 4, 1);
}

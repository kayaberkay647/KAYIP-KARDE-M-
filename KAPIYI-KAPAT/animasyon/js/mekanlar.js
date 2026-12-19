// KAPIYI KAPAT — mekânlar: koridor (oğlun ÖZEL ALAN kapısı), yemek odası (üç sandalye, ortadaki boş), oğlun ekran ışıklı odası.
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
// ---------------------------------------------------------------- koridor: oğlun kapısı (ÖZEL ALAN), yolluk
const KOR = { zemin: 1640, kapiX: 640, kapiW: 300, kapiH: 650 };
function koridorArka(ctx, t) {
  ctx.fillStyle = '#ead9b6'; ctx.fillRect(-900, -700, W + 1800, 3200);
  ctx.fillStyle = 'rgba(170,130,80,0.18)';
  for (let y = -660; y < KOR.zemin - 300; y += 90) for (let x = -880 + ((y / 90) % 2) * 60; x < W + 900; x += 120) { ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.rect(-900, KOR.zemin - 300, W + 1800, 300); boya(ctx, '#b88a64', KONTUR, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let x = -860; x < W + 900; x += 130) ctx.fillRect(x, KOR.zemin - 280, 8, 260);
  ctx.beginPath(); ctx.rect(-900, KOR.zemin - 316, W + 1800, 22); boya(ctx, '#d0a47a', KONTUR, 5);
  // çerçeveli resim (soyut tepeler) + aplik
  ctx.beginPath(); ctx.rect(70, 600, 240, 180); boya(ctx, '#7a5236', KONTUR, 6);
  ctx.beginPath(); ctx.rect(88, 618, 204, 144); boya(ctx, '#f4e4c4', KONTUR, 3);
  ctx.fillStyle = '#e0904a'; ctx.beginPath(); ctx.arc(240, 660, 22, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(88, 762); ctx.quadraticCurveTo(160, 680, 230, 740); ctx.quadraticCurveTo(260, 700, 292, 730); ctx.lineTo(292, 762); ctx.closePath(); ctx.fillStyle = '#6a9a7a'; ctx.fill();
  ctx.beginPath(); ctx.rect(940, 640, 40, 70); boya(ctx, '#8a6a4a', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(910, 640); ctx.lineTo(1010, 640); ctx.lineTo(990, 570); ctx.lineTo(930, 570); ctx.closePath(); boya(ctx, '#f6dc9a', KONTUR, 5);
  lambaIsigi(ctx, 960, 620, 380, 0.8);
  // zemin + yolluk
  ctx.fillStyle = '#9a6e4e'; ctx.fillRect(-900, KOR.zemin, W + 1800, 1200);
  ctx.beginPath(); ctx.moveTo(-900, KOR.zemin); ctx.lineTo(W + 900, KOR.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.rect(-900, KOR.zemin + 40, W + 1800, 110); boya(ctx, '#3e7a8a', KONTUR, 5);
  for (let x = -880; x < W + 900; x += 80) { ctx.fillStyle = (x / 80) % 2 ? '#e0b860' : '#c86a5a'; ctx.fillRect(x, KOR.zemin + 70, 40, 50); }
}
// oğlun kapısı: kapiAci 0 = kapalı, 1 = açık (menteşe solda). icCiz: kapı aralığında görünen (içerideki) çizim
function ogulKapisi(ctx, t, kapiAci, icCiz) {
  const { kapiX: x, kapiW: w, kapiH: h, zemin: z } = KOR, x0 = x - w / 2, y0 = z - h;
  ctx.beginPath(); ctx.rect(x0 - 26, y0 - 26, w + 52, h + 26); boya(ctx, '#f1e6d2', KONTUR, 6);
  if (kapiAci > 0.01) {
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    const g = ctx.createLinearGradient(0, y0, 0, z); g.addColorStop(0, '#26304e'); g.addColorStop(1, '#3a4670'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(x0 + w * 0.7, y0 + h * 0.55, 10, x0 + w * 0.7, y0 + h * 0.55, 260); gl.addColorStop(0, 'rgba(110,170,255,0.35)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(x0, y0, w, h); ctx.restore();
    if (icCiz) icCiz(ctx);
    ctx.restore();
  }
  // kapı kanadı (açıldıkça daralır, dış kenarı biraz uzar)
  const a = kapiAci * 1.25, gw = w * Math.cos(a), uz = 40 * Math.sin(a);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + gw, y0 - uz * 0.5); ctx.lineTo(x0 + gw, z + uz * 0.2); ctx.lineTo(x0, z); ctx.closePath();
  boya(ctx, renkKar('#c88a5a', '#a87048', kapiAci), KONTUR, 6);
  if (kapiAci < 0.6) {
    const k = gw / w;
    ctx.save(); ctx.translate(x0, 0); ctx.scale(k, 1);
    for (const [py, ph] of [[y0 + 50, 250], [y0 + 340, 260]]) { ctx.beginPath(); ctx.rect(40, py, w - 80, ph); boya(ctx, null, rgba(KONTUR, 0.5), 4); }
    daire(ctx, w - 40, y0 + h * 0.55, 14, '#e8c060', 5);
    kapiTabela(ctx, w / 2, y0 + 170, t);
    ctx.restore();
  }
}
function kapiTabela(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(-3 + Math.sin(t * 0.9) * 0.8));
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(0, -98); ctx.lineTo(60, -60); ctx.stroke();
  daire(ctx, 0, -98, 6, '#8a8a90', 3);
  ctx.beginPath(); ctx.roundRect(-110, -62, 220, 124, 14); boya(ctx, '#fff6e0', KONTUR, 5);
  yaziKonturlu(ctx, 'ÖZEL ALAN', 0, -24, 34, '#c0444a', 0);
  yaziKonturlu(ctx, '?', -24, 30, 46, '#5a6a8a', 0);
  ctx.strokeStyle = '#c0444a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-24, 22, 26, 0, Math.PI * 2); ctx.moveTo(-42, 4); ctx.lineTo(-6, 40); ctx.stroke();
  daire(ctx, 34, 22, 14, '#3a8a8a', 3);
  ctx.restore();
}
function lambaIsigi(ctx, x, y, r, a = 1, renk = '255,200,120') {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, `rgba(${renk},${0.3 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}

// ---------------------------------------------------------------- yemek odası: üç sandalye (ortadaki boş), uzun masa
const YEM = { zemin: 1680, oturak: 1450, masa: 1352, babaX: 250, anneX: 830, bosX: 540 };
function yemekOdasi(ctx, t) {
  ctx.fillStyle = '#a9bfa0'; ctx.fillRect(-900, -700, W + 1800, 3200);
  ctx.fillStyle = 'rgba(60,90,60,0.1)'; for (let x = -880; x < W + 900; x += 100) ctx.fillRect(x, -700, 44, YEM.zemin + 700);
  ctx.beginPath(); ctx.rect(-900, 1150, W + 1800, YEM.zemin - 1150); boya(ctx, '#7a5a44', KONTUR, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.1)'; for (let x = -860; x < W + 900; x += 120) ctx.fillRect(x, 1170, 6, YEM.zemin - 1190);
  ctx.beginPath(); ctx.rect(-900, 1136, W + 1800, 22); boya(ctx, '#9a7458', KONTUR, 5);
  // aile fotoğrafı + duvar saati + raf + saksı
  aileFoto(ctx, 540, 560, 1.15, 0);
  daire(ctx, 880, 470, 58, '#ffffff', 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(880, 470); ctx.lineTo(880, 428); ctx.moveTo(880, 470); ctx.lineTo(912, 488); ctx.stroke();
  ctx.beginPath(); ctx.rect(60, 700, 260, 22); boya(ctx, '#7a5236', KONTUR, 5);
  for (const [x, h, c] of [[90, 90, '#c86a5a'], [130, 120, '#e0b860'], [170, 80, '#5a7a9a']]) { ctx.beginPath(); ctx.rect(x, 700 - h, 34, h); boya(ctx, c, KONTUR, 4); }
  ctx.beginPath(); ctx.moveTo(240, 700); ctx.lineTo(300, 700); ctx.lineTo(292, 640); ctx.lineTo(248, 640); ctx.closePath(); boya(ctx, '#c0644e', KONTUR, 4);
  for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.ellipse(270 + Math.sin(a) * 30, 610, 12, 30, a, 0, Math.PI * 2); boya(ctx, '#6a9a5a', KONTUR, 3); }
  // sarkan kubbe lamba
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(540, -700); ctx.lineTo(540, 230); ctx.stroke();
  ctx.beginPath(); ctx.arc(540, 300, 90, Math.PI, 0); ctx.closePath(); boya(ctx, '#e0904a', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(540, 300, 90, 14, 0, 0, Math.PI); boya(ctx, '#fff1c0', KONTUR, 4);
  lambaIsigi(ctx, 540, 420, 640 * (1 + 0.015 * Math.sin(t * 0.9)));
  // zemin
  ctx.fillStyle = '#6e4a38'; ctx.fillRect(-900, YEM.zemin, W + 1800, 1200);
  ctx.beginPath(); ctx.moveTo(-900, YEM.zemin); ctx.lineTo(W + 900, YEM.zemin); boya(ctx, null, KONTUR, 6);
  for (const x of [YEM.babaX, YEM.bosX, YEM.anneX]) sandalyeArka(ctx, x);
}
function sandalyeArka(ctx, x) {
  for (const s of [-1, 1]) tup(ctx, [[x + s * 115, YEM.oturak + 200], [x + s * 115, 1060]], 22, '#8a5232');
  ctx.beginPath(); ctx.roundRect(x - 135, 1050, 270, 56, 22); boya(ctx, '#9a6040', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x - 120, 1140, 240, 26, 10); boya(ctx, '#9a6040', KONTUR, 5);
}
// masa (önde): örtü, üç tabak (ortadaki boş), tencere, ekmek, su bardakları; dalga: bardaktaki su halkası (dın dın)
function yemekMasasi(ctx, t, ayar = {}) {
  const y = YEM.masa;
  ctx.beginPath(); ctx.roundRect(-60, y - 14, W + 120, 34, 10); boya(ctx, '#8a5232', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-50, y + 6); ctx.lineTo(W + 50, y + 6); ctx.lineTo(W + 50, YEM.zemin + 300); ctx.lineTo(-50, YEM.zemin + 300); ctx.closePath(); boya(ctx, '#f6f1e6', KONTUR, 5);
  ctx.fillStyle = '#5a8ab0'; ctx.fillRect(-50, y + 30, W + 100, 14); ctx.fillRect(-50, y + 54, W + 100, 6);
  for (const [x, dolu] of [[YEM.babaX + 60, 1], [YEM.bosX, 0], [YEM.anneX - 60, 1]]) tabak(ctx, x, y - 2, dolu);
  tencere(ctx, 420, y - 4, t); ekmekSepet(ctx, 680, y - 4);
  const d = ayar.dalga || 0;
  for (const x of [YEM.babaX + 160, YEM.anneX - 160]) suBardagi(ctx, x, y - 4, d);
}
function tabak(ctx, x, y, dolu) {
  ctx.beginPath(); ctx.ellipse(x, y, 82, 18, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(x, y - 2, 56, 11, 0, 0, Math.PI * 2); boya(ctx, null, rgba(KONTUR, 0.3), 3);
  if (dolu) { ctx.beginPath(); ctx.ellipse(x - 8, y - 8, 36, 10, 0, Math.PI, 0); boya(ctx, '#f4e8c8', KONTUR, 3); daire(ctx, x + 26, y - 8, 11, '#8a4a2a', 3); daire(ctx, x + 6, y - 10, 10, '#8a4a2a', 3); }
}
function tencere(ctx, x, y, t) {
  ctx.beginPath(); ctx.roundRect(x - 70, y - 90, 140, 90, 14); boya(ctx, '#c0644e', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(x, y - 92, 76, 14, 0, 0, Math.PI * 2); boya(ctx, '#a84e3a', KONTUR, 5);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 84, y - 64, 16, 9, 0, 0, Math.PI * 2); boya(ctx, '#a84e3a', KONTUR, 4); }
  daire(ctx, x, y - 104, 10, '#5a3a2a', 4);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const u = ((t * 0.3 + k / 3) % 1); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8; ctx.beginPath(); ctx.moveTo(x - 30 + k * 30, y - 120 - u * 90); ctx.quadraticCurveTo(x - 18 + k * 30, y - 140 - u * 90, x - 28 + k * 30, y - 165 - u * 90); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function ekmekSepet(ctx, x, y) {
  for (const [dx, dy] of [[-30, -40], [20, -46], [0, -30]]) { ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 44, 22, dx * 0.01, 0, Math.PI * 2); boya(ctx, '#e0b070', KONTUR, 4); }
  ctx.beginPath(); ctx.moveTo(x - 80, y - 36); ctx.lineTo(x + 80, y - 36); ctx.lineTo(x + 64, y); ctx.lineTo(x - 64, y); ctx.closePath(); boya(ctx, '#b0804a', KONTUR, 5);
}
function suBardagi(ctx, x, y, dalga) {
  ctx.beginPath(); ctx.moveTo(x - 24, y - 90); ctx.lineTo(x + 24, y - 90); ctx.lineTo(x + 20, y); ctx.lineTo(x - 20, y); ctx.closePath(); boya(ctx, 'rgba(220,240,255,0.7)', KONTUR, 4);
  ctx.fillStyle = 'rgba(140,190,230,0.6)'; ctx.fillRect(x - 21, y - 56, 42, 54);
  if (dalga > 0.01) { ctx.strokeStyle = `rgba(255,255,255,${0.9 * dalga})`; ctx.lineWidth = 3; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse(x, y - 56, 6 + k * 8 + dalga * 4, 2 + k * 2, 0, 0, Math.PI * 2); ctx.stroke(); } }
}

// ---------------------------------------------------------------- oğlun odası: ekran ışığı, posterler, yatak; arkada kapı
const ODA = { zemin: 1720, masa: 1400, oturak: 1500, kapiX: 860, kapiZ: 1420, kapiW: 210, kapiH: 470 };
function ogulOdasi(ctx, t, kapiAci = 0, icCiz) {
  ctx.fillStyle = '#2e3c62'; ctx.fillRect(-900, -700, W + 1800, 3200);
  ctx.fillStyle = 'rgba(255,255,255,0.04)'; for (let x = -880; x < W + 900; x += 100) ctx.fillRect(x, -700, 46, ODA.zemin + 700);
  // posterler: gitar, basketbol
  ctx.save(); ctx.translate(200, 520); ctx.rotate(-0.05);
  ctx.beginPath(); ctx.rect(-110, -150, 220, 300); boya(ctx, '#e0b860', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(0, 50, 54, 64, 0, 0, Math.PI * 2); boya(ctx, '#c0644e', KONTUR, 5); ctx.beginPath(); ctx.ellipse(0, -10, 40, 44, 0, 0, Math.PI * 2); boya(ctx, '#c0644e', KONTUR, 5);
  tup(ctx, [[0, -40], [0, -130]], 16, '#5a3a2a'); daire(ctx, 0, 40, 14, '#3a2a22', 0);
  ctx.restore();
  ctx.save(); ctx.translate(520, 470); ctx.rotate(0.04);
  ctx.beginPath(); ctx.rect(-100, -120, 200, 240); boya(ctx, '#5a9a8a', KONTUR, 6);
  daire(ctx, 0, 10, 60, '#e88a3a', 5); ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, 10); ctx.lineTo(60, 10); ctx.moveTo(0, -50); ctx.lineTo(0, 70); ctx.stroke();
  ctx.beginPath(); ctx.arc(-70, 10, 50, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(70, 10, 50, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
  ctx.restore();
  // ışık zinciri (yavaş göz kırpar)
  ctx.strokeStyle = '#1e263e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-100, 250); ctx.quadraticCurveTo(300, 330, 700, 250); ctx.quadraticCurveTo(900, 220, 1180, 280); ctx.stroke();
  for (let i = 0; i < 16; i++) { const u = i / 15, x = kar(-60, 1150, u), y = 262 + Math.sin(u * Math.PI * 2) * 30 + 30; daire(ctx, x, y, 9, ['#f6d04a', '#f08a7a', '#8ad0f0'][i % 3], 2); lambaIsigi(ctx, x, y, 40, 0.5 + 0.4 * Math.sin(t * 1.2 + i), '255,220,150'); }
  // arka kapı (sağda)
  const { kapiX: kx, kapiZ: kz, kapiW: kw, kapiH: kh } = ODA, x0 = kx - kw / 2, y0 = kz - kh;
  ctx.beginPath(); ctx.rect(x0 - 18, y0 - 18, kw + 36, kh + 18); boya(ctx, '#d8ccb6', KONTUR, 5);
  if (kapiAci > 0.01) {
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, kw, kh); ctx.clip();
    ctx.fillStyle = '#ead9b6'; ctx.fillRect(x0, y0, kw, kh); lambaIsigi(ctx, kx, y0 + kh * 0.4, 260, 1);
    ctx.fillStyle = '#9a6e4e'; ctx.fillRect(x0, kz - 30, kw, 30);
    if (icCiz) icCiz(ctx);
    ctx.restore();
  }
  const a = kapiAci * 1.2, gw = kw * Math.cos(a);
  ctx.beginPath(); ctx.moveTo(x0 + kw, y0); ctx.lineTo(x0 + kw - gw, y0 - 14 * Math.sin(a)); ctx.lineTo(x0 + kw - gw, kz + 6 * Math.sin(a)); ctx.lineTo(x0 + kw, kz); ctx.closePath(); boya(ctx, '#8a6248', KONTUR, 5);
  if (kapiAci < 0.5) daire(ctx, x0 + kw - gw + 24, y0 + kh * 0.55, 9, '#e8c060', 4);
  // yatak (solda, arkada)
  ctx.beginPath(); ctx.roundRect(-140, 1180, 460, 240, 20); boya(ctx, '#4a6aa0', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-40, 1150, 150, 70, 26); boya(ctx, '#f0ece4', KONTUR, 5);
  ctx.beginPath(); ctx.rect(-160, 1100, 40, 330); boya(ctx, '#6a4a34', KONTUR, 5);
  // zemin
  ctx.fillStyle = '#3e3a52'; ctx.fillRect(-900, 1420, W + 1800, 1200);
  ctx.beginPath(); ctx.moveTo(-900, 1420); ctx.lineTo(W + 900, 1420); boya(ctx, null, KONTUR, 5);
  // sandalye arkalığı (oyuncu koltuğu)
  ctx.beginPath(); ctx.roundRect(440, 1000, 280, 520, 60); boya(ctx, '#2a2a34', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(470, 1030, 220, 120, 40); boya(ctx, '#c0444a', KONTUR, 4);
}
// masa (önde): ekranın arkası (solda), klavye, tepsi; ekran ışığı oğlun yüzüne
function ogulMasasi(ctx, t, tepsi = true) {
  const y = ODA.masa;
  ctx.beginPath(); ctx.rect(-200, y, W + 400, 700); boya(ctx, '#5a4a6a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-200, y - 10, W + 400, 26); boya(ctx, '#7a6a8a', KONTUR, 6);
  // ekran (arkası bize dönük), ayak
  tup(ctx, [[300, y - 6], [300, y - 120]], 34, '#2a2a30');
  ctx.beginPath(); ctx.ellipse(300, y - 6, 80, 12, 0, 0, Math.PI * 2); boya(ctx, '#2a2a30', KONTUR, 5);
  ctx.save(); ctx.translate(300, y - 300); ctx.rotate(0.12);
  ctx.beginPath(); ctx.roundRect(-230, -150, 460, 300, 18); boya(ctx, '#24242c', KONTUR, 7);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 6; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(-160, k * 50); ctx.lineTo(160, k * 50); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(560, y - 320, 20, 560, y - 320, 420); g.addColorStop(0, `rgba(90,150,255,${0.2 + 0.03 * Math.sin(t * 2.3)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(140, y - 740, 840, 840); ctx.restore();
  // klavye
  ctx.beginPath(); ctx.roundRect(470, y - 26, 260, 34, 8); boya(ctx, '#2e2e38', KONTUR, 5);
  for (let i = 0; i < 10; i++) { ctx.fillStyle = `hsla(${(i * 36 + t * 40) % 360},70%,65%,0.55)`; ctx.fillRect(484 + i * 24, y - 18, 16, 8); }
  if (tepsi) { ctx.beginPath(); ctx.roundRect(780, y - 30, 250, 40, 12); boya(ctx, '#b8bcc4', KONTUR, 5); tabak(ctx, 870, y - 30, 1); suBardagi(ctx, 990, y - 26, 0); }
}

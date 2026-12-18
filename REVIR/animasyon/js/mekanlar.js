// REVİR — mekânlar: koğuş, revir bekleme salonu (soba, kanepe), muayene odası.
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
// ---------------------------------------------------------------- koğuş: ranzalar, dolap
const KGS = { zemin: 1600 };
function kogus(ctx, t) {
  ctx.fillStyle = '#d8dcc8'; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.fillStyle = '#b8c0a0'; ctx.fillRect(-700, 1050, W + 1400, KGS.zemin - 1050);
  ctx.beginPath(); ctx.rect(-700, 1040, W + 1400, 16); boya(ctx, '#a0a888', KONTUR, 5);
  ctx.beginPath(); ctx.rect(760, 520, 300, 1080); boya(ctx, '#4a6a8a', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(910, 520); ctx.lineTo(910, 1600); ctx.stroke();
  for (const x of [880, 940]) daire(ctx, x, 1000, 10, '#c8ccd4', 4);
  ctx.fillStyle = '#c0b498'; ctx.fillRect(-700, KGS.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, KGS.zemin); ctx.lineTo(W + 700, KGS.zemin); boya(ctx, null, KONTUR, 6);
  // ranza (sol): üst yatak
  for (const x of [-40, 660]) tup(ctx, [[x, 560], [x, 1600]], 18, '#7a7e88');
  ctx.beginPath(); ctx.roundRect(-60, 700, 740, 70, 14); boya(ctx, '#9aa0aa', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-40, 640, 700, 70, 26); boya(ctx, '#e4e0d4', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(-40, 1240, 700, 60, 22); boya(ctx, '#e4e0d4', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(-60, 1290, 740, 60, 14); boya(ctx, '#9aa0aa', KONTUR, 6);
}
// ---------------------------------------------------------------- revir bekleme salonu: soba, ekose kanepe, sehpa, pano
const BKL = { zemin: 1600, oturak: 1300 };
function bekleme(ctx, t, kapi = false) {
  ctx.fillStyle = '#ece4d2'; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.fillStyle = '#c8bca4'; ctx.fillRect(-700, 1080, W + 1400, BKL.zemin - 1080);
  ctx.beginPath(); ctx.rect(-700, 1068, W + 1400, 16); boya(ctx, '#b0a488', KONTUR, 5);
  ctx.beginPath(); ctx.rect(560, 380, 300, 220); boya(ctx, '#c49a6a', KONTUR, 6);         // pano
  for (const [x, y, r] of [[600, 420, '#f4f2ee'], [700, 440, '#f0d070'], [760, 410, '#bfe0f0'], [620, 510, '#f4c0c0']]) { ctx.beginPath(); ctx.rect(x, y, 70, 80); boya(ctx, r, KONTUR, 3); }
  ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-700, BKL.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, BKL.zemin); ctx.lineTo(W + 700, BKL.zemin); boya(ctx, null, KONTUR, 6);
  if (kapi) {   // revir kapısı + tabela
    ctx.beginPath(); ctx.rect(920, 640, 300, 960); boya(ctx, '#b08458', KONTUR, 7); daire(ctx, 950, 1150, 14, '#e0b84a', 4);
    ctx.beginPath(); ctx.roundRect(880, 520, 340, 90, 14); boya(ctx, '#e2504f', KONTUR, 6); yaziKonturlu(ctx, 'REVİR', 1050, 567, 54, '#ffffff', 0);
  }
}
function soba(ctx, x, t) {
  tup(ctx, [[x, 900], [x, -400]], 40, '#3a3a40');
  ctx.beginPath(); ctx.roundRect(x - 110, 900, 220, 640, 40); boya(ctx, '#3a3a40', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x - 60, 1220, 120, 110, 16); boya(ctx, '#e0884a', KONTUR, 6);
  const g = ctx.createRadialGradient(x, 1280, 10, x, 1280, 240); g.addColorStop(0, 'rgba(255,170,90,0.22)'); g.addColorStop(1, 'rgba(255,170,90,0)'); ctx.fillStyle = g; ctx.fillRect(x - 240, 1040, 480, 480);
  for (const dx of [-80, 80]) tup(ctx, [[x + dx, 1540], [x + dx, 1600]], 14, '#2a2a30');
}
function kanepeArka(ctx, x0, x1) {
  ctx.beginPath(); ctx.roundRect(x0, 1000, x1 - x0, 330, 40); boya(ctx, '#3e7a5a', KONTUR, 7);
  ctx.strokeStyle = 'rgba(220,80,70,0.55)'; ctx.lineWidth = 8; for (let x = x0 + 40; x < x1; x += 80) { ctx.beginPath(); ctx.moveTo(x, 1004); ctx.lineTo(x, 1326); ctx.stroke(); }
  for (let y = 1040; y < 1330; y += 80) { ctx.beginPath(); ctx.moveTo(x0 + 4, y); ctx.lineTo(x1 - 4, y); ctx.stroke(); }
}
function kanepeOn(ctx, x0, x1) {
  ctx.beginPath(); ctx.roundRect(x0 - 10, 1290, x1 - x0 + 20, 170, 34); boya(ctx, '#46866a', KONTUR, 7);
  for (const x of [x0 - 40, x1 - 50]) { ctx.beginPath(); ctx.roundRect(x, 1160, 90, 320, 34); boya(ctx, '#3a6e52', KONTUR, 7); }
  for (const x of [x0 + 30, x1 - 30]) tup(ctx, [[x, 1460], [x, 1590]], 16, '#5a3a28');
}
function sehpa(ctx, x, w) {
  ctx.beginPath(); ctx.rect(x - w / 2, 1430, w, 30); boya(ctx, '#c48a55', KONTUR, 6);
  for (const dx of [-w / 2 + 20, w / 2 - 20]) tup(ctx, [[x + dx, 1460], [x + dx, 1590]], 12, '#9a6a3e');
  ctx.beginPath(); ctx.moveTo(x - 20, 1370); ctx.quadraticCurveTo(x - 8, 1400, x - 18, 1430); ctx.lineTo(x + 18, 1430); ctx.quadraticCurveTo(x + 8, 1400, x + 20, 1370); ctx.closePath(); boya(ctx, '#c0502a', KONTUR, 4);
}
// ---------------------------------------------------------------- muayene odası: masa, sedir, dolap, paravan
const MYN = { zemin: 1600, oturak: 1380, masaUst: 1300 };
function muayene(ctx, t) {
  ctx.fillStyle = '#d6ede4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#c3e2d6'; ctx.fillRect(-700, 1080, W + 1400, MYN.zemin - 1080);
  ctx.beginPath(); ctx.rect(-700, 1068, W + 1400, 18); boya(ctx, '#a9d3c4', KONTUR, 5);
  ctx.fillStyle = '#e6e2d8'; ctx.fillRect(-700, MYN.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, MYN.zemin); ctx.lineTo(W + 700, MYN.zemin); boya(ctx, null, rgba(KONTUR, 0.6), 5);
  // dolap (sol arka) + göz tablosu
  ctx.beginPath(); ctx.rect(-240, 500, 300, 1100); boya(ctx, '#e8f2ee', KONTUR, 7);
  for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.rect(-210, 540 + r * 180, 240, 150); boya(ctx, '#bfe3f0', KONTUR, 5); }
  ctx.beginPath(); ctx.rect(380, 360, 200, 280); boya(ctx, '#ffffff', KONTUR, 6);
  [[56, 410], [44, 470], [34, 520], [26, 565], [20, 600]].forEach(([s, y], i) => yaziKonturlu(ctx, ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D'][i], 480, y, s, KONTUR, 0));
  // muayene sediri (sağ)
  ctx.beginPath(); ctx.roundRect(700, 1220, 500, 70, 20); boya(ctx, '#5aa07a', KONTUR, 6);
  for (const x of [730, 1170]) tup(ctx, [[x, 1290], [x, 1600]], 14, '#a8acb4');
}
function masa(ctx, x0, x1) {
  ctx.beginPath(); ctx.rect(x0, MYN.masaUst, x1 - x0, 40); boya(ctx, '#c48a55', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 20, MYN.masaUst + 40, x1 - x0 - 40, MYN.zemin - MYN.masaUst - 40); boya(ctx, '#b07a48', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 60, MYN.masaUst - 20, 160, 20); boya(ctx, '#f4f2ee', KONTUR, 4);
}
// paravan (katlanır perde): önündekini belden aşağı gizler
function paravan(ctx, x, w, ust = 1180) {
  const n = 3, pw = w / n;
  for (let k = 0; k < n; k++) {
    const x0 = x - w / 2 + k * pw;
    ctx.beginPath(); ctx.rect(x0, ust, pw, MYN.zemin - 40 - ust); boya(ctx, k % 2 ? '#e8f2ee' : '#f4faf7', KONTUR, 6);
    ctx.fillStyle = 'rgba(90,160,122,0.25)'; ctx.fillRect(x0 + 10, ust + 20, pw - 20, 30);
  }
  for (const dx of [-w / 2 + 20, w / 2 - 20]) tup(ctx, [[x + dx, MYN.zemin - 40], [x + dx, MYN.zemin]], 10, '#a8acb4');
}

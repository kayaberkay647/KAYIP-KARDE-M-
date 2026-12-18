// AKÜ SUYU — mekânlar: stüdyo (logosuz), ev, sanayi sitesi.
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
// ---------------------------------------------------------------- stüdyo (logosuz): koyu tuğla duvar, neon gülen yüz, masa
const STD = { ust: 1340, oturak: 1430 };
function studyo(ctx, t) {
  ctx.fillStyle = '#24222a'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 4;
  for (let y = -600, r = 0; y < 1400; y += 70, r++) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); for (let x = -700 + (r % 2) * 70; x < W + 700; x += 140) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 70); ctx.stroke(); } }
  // neon halka + gülen yüz (sabit, yanıp sönmez)
  const g = ctx.createRadialGradient(760, 520, 60, 760, 520, 300); g.addColorStop(0, 'rgba(230,90,200,0.16)'); g.addColorStop(1, 'rgba(230,90,200,0)');
  ctx.fillStyle = g; ctx.fillRect(400, 160, 720, 720);
  ctx.lineCap = 'round';
  for (const [renk, gen] of [['rgba(240,110,210,0.35)', 26], ['#f27ad8', 10]]) { ctx.strokeStyle = renk; ctx.lineWidth = gen; ctx.beginPath(); ctx.arc(760, 520, 190, 0, Math.PI * 2); ctx.stroke(); }
  for (const [renk, gen] of [['rgba(110,220,240,0.35)', 24], ['#7ae2f2', 9]]) {
    ctx.strokeStyle = renk; ctx.lineWidth = gen; ctx.beginPath(); ctx.arc(760, 520, 100, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    for (const dx of [-55, 55]) { ctx.beginPath(); ctx.moveTo(760 + dx, 460); ctx.lineTo(760 + dx, 490); ctx.stroke(); }
  }
}
function studyoMasa(ctx) {
  ctx.beginPath(); ctx.rect(-300, STD.ust, 1680, 34); boya(ctx, '#3e5a8a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-280, STD.ust + 34, 1640, 700); boya(ctx, '#2a3a5a', KONTUR, 7);
  // kupa + mikrofonlar
  ctx.beginPath(); ctx.roundRect(500, STD.ust - 100, 80, 100, 12); boya(ctx, '#f4f2ee', KONTUR, 6);
  ctx.beginPath(); ctx.arc(588, STD.ust - 50, 26, -1.2, 1.2); ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.stroke();
  for (const [x, yon] of [[110, 1], [1000, -1]]) {
    tup(ctx, [[x, STD.ust], [x, STD.ust - 70], [x + yon * 60, STD.ust - 140]], 10, '#3a3a40');
    ctx.save(); ctx.translate(x + yon * 66, STD.ust - 156); ctx.rotate(yon * 0.7); ctx.beginPath(); ctx.roundRect(-30, -56, 60, 112, 30); boya(ctx, '#2a2a30', KONTUR, 6); ctx.restore();
  }
}
// ---------------------------------------------------------------- ev: duvar kâğıdı, pencere, kanepe
const EV = { zemin: 1600, oturak: 1290 };
function evSalon(ctx, t) {
  ctx.fillStyle = '#e8d8b8'; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.fillStyle = 'rgba(180,150,110,0.25)'; for (let x = -660; x < W + 700; x += 90) ctx.fillRect(x, -700, 30, EV.zemin + 700);
  ctx.beginPath(); ctx.rect(640, 380, 340, 400); boya(ctx, '#bfe0f0', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(810, 380); ctx.lineTo(810, 780); ctx.moveTo(640, 580); ctx.lineTo(980, 580); ctx.stroke();
  ctx.fillStyle = '#c86a5a'; ctx.fillRect(610, 360, 60, 440); ctx.fillRect(950, 360, 60, 440);
  ctx.fillStyle = '#9a7a54'; ctx.fillRect(-700, EV.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, EV.zemin); ctx.lineTo(W + 700, EV.zemin); boya(ctx, null, KONTUR, 6);
  // kanepe (sol)
  ctx.beginPath(); ctx.roundRect(-120, 1000, 700, 330, 50); boya(ctx, '#7a8a5a', KONTUR, 7);
}
function kanepeOn(ctx) {
  ctx.beginPath(); ctx.roundRect(-140, 1290, 740, 200, 40); boya(ctx, '#8a9a6a', KONTUR, 7);
  for (const x of [-160, 540]) { ctx.beginPath(); ctx.roundRect(x, 1140, 100, 360, 40); boya(ctx, '#6e7e4e', KONTUR, 7); }
  for (const x of [-60, 480]) tup(ctx, [[x, 1490], [x, 1590]], 16, '#5a3a28');
}
// ---------------------------------------------------------------- sanayi sitesi: yan yana dükkânlar, tabelalar, lastik yığını
const SNY = { zemin: 1560 };
const DUKKANLAR = [['LASTİKÇİ', '#e0a030'], ['OTO ELEKTRİK', '#3e6fb0'], ['KAPORTA', '#c0644e'], ['YEDEK PARÇA', '#5a9a4a']];
function sanayi(ctx, t, kay = 0) {
  const g = ctx.createLinearGradient(0, -400, 0, 800); g.addColorStop(0, '#a6cce6'); g.addColorStop(1, '#e2ecf0');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.save(); ctx.translate(-kay, 0);
  for (let i = -2; i < 8; i++) {
    const x = i * 560 - 200, [ad, renk] = DUKKANLAR[((i % 4) + 4) % 4];
    ctx.beginPath(); ctx.rect(x, 520, 560, SNY.zemin - 520); boya(ctx, '#e6e0d2', KONTUR, 7);
    ctx.beginPath(); ctx.roundRect(x + 50, 580, 460, 120, 14); boya(ctx, renk, KONTUR, 6); yaziKonturlu(ctx, ad, x + 280, 642, 56, '#ffffff', 0);
    ctx.beginPath(); ctx.rect(x + 70, 760, 420, SNY.zemin - 760); boya(ctx, '#6a6e78', KONTUR, 6);   // açık kepenk: içi gölgeli
    ctx.strokeStyle = rgba('#8a8e98', 0.8); ctx.lineWidth = 6; for (let y = 740; y > 720; y -= 10) { ctx.beginPath(); ctx.moveTo(x + 70, y); ctx.lineTo(x + 490, y); ctx.stroke(); }
  }
  ctx.restore();
  ctx.fillStyle = '#8a8a8e'; ctx.fillRect(-700, SNY.zemin, W + 1400, 1200);
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = 0; k < 6; k++) ctx.fillRect(((k * 380 - kay * 1.3) % 2200 + 2200) % 2200 - 700, SNY.zemin + 160, 180, 16);
  ctx.beginPath(); ctx.moveTo(-700, SNY.zemin); ctx.lineTo(W + 700, SNY.zemin); boya(ctx, null, KONTUR, 6);
}
// lastik (yandan halka)
function lastik(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); boya(ctx, '#2e2e34', KONTUR, 6);
  ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); boya(ctx, '#9aa0aa', KONTUR, 5);
  daire(ctx, x, y, r * 0.18, '#6a6e78', 4);
}
function lastikYigini(ctx, x, zemin, n = 4) { for (let k = 0; k < n; k++) { ctx.beginPath(); ctx.ellipse(x, zemin - 30 - k * 62, 120, 34, 0, 0, Math.PI * 2); boya(ctx, '#2e2e34', KONTUR, 6); ctx.beginPath(); ctx.ellipse(x, zemin - 36 - k * 62, 60, 14, 0, 0, Math.PI * 2); boya(ctx, '#55555c', null, 0); } }
// tabure
function tabure(ctx, x, oturak) {
  for (const dx of [-60, 60]) tup(ctx, [[x + dx, oturak + 20], [x + dx * 1.2, SNY.zemin]], 12, '#c0644e');
  ctx.beginPath(); ctx.ellipse(x, oturak + 10, 95, 26, 0, 0, Math.PI * 2); boya(ctx, '#e0574f', KONTUR, 6);
}

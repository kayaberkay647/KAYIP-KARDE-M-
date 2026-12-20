// TREN NE DEMEK? — mekânlar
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
// ---------------------------------------------------------------- gün batımı gökyüzü (turuncu ufuk, mavi tepe, yavaş bulutlar)
function batimGok(ctx, t, ufuk = 1080, gunesX = 760) {
  const g = ctx.createLinearGradient(0, -400, 0, ufuk);
  g.addColorStop(0, '#2e5a8a'); g.addColorStop(0.5, '#6a8ab0'); g.addColorStop(0.8, '#f0a860'); g.addColorStop(1, '#ffd27a');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, W + 1800, ufuk + 900);
  const gl = ctx.createRadialGradient(gunesX, ufuk - 40, 10, gunesX, ufuk - 40, 420);
  gl.addColorStop(0, 'rgba(255,240,190,0.85)'); gl.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = gl; ctx.fillRect(gunesX - 420, ufuk - 460, 840, 460);
  ctx.beginPath(); ctx.arc(gunesX, ufuk - 40, 70, 0, Math.PI * 2); ctx.fillStyle = '#fff3c4'; ctx.fill();
  ctx.fillStyle = 'rgba(255,214,170,0.55)';
  for (let k = 0; k < 4; k++) { const x = ((k * 520 + t * 8) % 2200) - 600, y = 220 + k * 130; ctx.beginPath(); ctx.ellipse(x, y, 220, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 120, y - 18, 130, 22, 0, 0, Math.PI * 2); ctx.fill(); }
}
// uzak bina siluetleri (kayma: kay * oran, tekrarlı)
function binaSiluet(ctx, kay, taban, renk, pencere, tohum, olcek = 1) {
  const rn = rastgele(tohum), L = [];
  for (let i = 0; i < 12; i++) L.push([i * 190 * olcek, (120 + rn() * 260) * olcek, (150 + rn() * 50) * olcek]);
  const per = 12 * 190 * olcek;
  for (let tekrar = -1; tekrar < 2; tekrar++) for (const [x0, h, w] of L) {
    const x = ((x0 - kay) % per + per) % per - 700 + tekrar * per; if (x < -900 || x > W + 900) continue;
    ctx.beginPath(); ctx.rect(x, taban - h, w, h); boya(ctx, renk, KONTUR, 5);
    if (pencere) { ctx.fillStyle = pencere; for (let yy = taban - h + 26; yy < taban - 40; yy += 56) for (let xx = x + 22; xx < x + w - 30; xx += 46) ctx.fillRect(xx, yy, 22, 28); }
  }
}
// ---------------------------------------------------------------- akşam yolu: kayan binalar, direkler, asfalt (kay = alınan yol)
const YOL = { kaldirim: 1460, asfalt: 1540 };
function yolBatim(ctx, t, kay = 0) {
  batimGok(ctx, t, 1180, 820);
  binaSiluet(ctx, kay * 0.08, 1200, '#8a6a7a', null, 5, 0.9);
  binaSiluet(ctx, kay * 0.25, 1300, '#b08870', '#f4cf8a', 9, 1.1);
  // ağaç sırası
  for (let k = -2; k < 10; k++) { const x = ((k * 330 - kay * 0.5) % 3300 + 3300) % 3300 - 900; ctx.beginPath(); ctx.rect(x - 10, 1320, 20, 140); boya(ctx, '#6a4a3a', KONTUR, 4); daireKumesi(ctx, [[x, 1290, 70], [x - 50, 1320, 50], [x + 50, 1320, 50]], '#5a7a4a', 5); }
  ctx.beginPath(); ctx.rect(-900, YOL.kaldirim, W + 1800, YOL.asfalt - YOL.kaldirim); boya(ctx, '#b8aca0', KONTUR, 6);
  ctx.fillStyle = '#a09488'; for (let x = -900 - (kay % 120); x < W + 900; x += 120) ctx.fillRect(x, YOL.kaldirim + 4, 5, YOL.asfalt - YOL.kaldirim - 8);
  ctx.fillStyle = '#4a4a54'; ctx.fillRect(-900, YOL.asfalt, W + 1800, 1200);
  ctx.fillStyle = 'rgba(255,200,130,0.12)'; ctx.fillRect(-900, YOL.asfalt, W + 1800, 60);
  ctx.fillStyle = '#f0e6d0'; for (let x = -900 - (kay % 260); x < W + 900; x += 260) ctx.fillRect(x, 1850, 140, 16);
  // sokak lambaları
  for (let k = -1; k < 6; k++) { const x = ((k * 620 - kay) % 3100 + 3100) % 3100 - 800; tup(ctx, [[x, YOL.kaldirim + 10], [x, 1000], [x + 70, 960]], 14, '#5a5e68'); ctx.beginPath(); ctx.ellipse(x + 90, 966, 34, 14, 0, 0, Math.PI * 2); boya(ctx, '#fff0c0', KONTUR, 5); }
}
// ---------------------------------------------------------------- tren yolu kenarı sokak (müşteri burada); trenX: geçen tren
const TRN = { ray: 1250, zemin: 1720 };
function trenYolu(ctx, t, trenX = null) {
  batimGok(ctx, t, 1150, 300);
  binaSiluet(ctx, 0, 1160, '#8a6a7a', null, 3, 0.9);
  // apartmanlar
  [[-120, 560, '#d8b48a'], [300, 480, '#c89a7a'], [700, 600, '#e0c49a'], [1080, 520, '#c8a080']].forEach(([x, h, r], i) => {
    ctx.beginPath(); ctx.rect(x, 1180 - h, 360, h); boya(ctx, r, KONTUR, 6);
    ctx.beginPath(); ctx.rect(x - 10, 1180 - h - 24, 380, 30); boya(ctx, '#9a6a5a', KONTUR, 5);
    for (let yy = 1180 - h + 50; yy < 1100; yy += 110) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.rect(x + 40 + k * 110, yy, 64, 70); boya(ctx, (i + k + yy) % 3 === 0 ? '#ffe2a0' : '#7a8aa0', KONTUR, 4); }
  });
  // set ve tel çit
  ctx.beginPath(); ctx.rect(-900, 1180, W + 1800, 110); boya(ctx, '#9a8a6a', KONTUR, 6);
  ctx.fillStyle = '#6a5e50'; for (let x = -880; x < W + 900; x += 90) ctx.fillRect(x, TRN.ray - 6, 46, 30);
  for (const dy of [0, 24]) { ctx.fillStyle = '#5a5e68'; ctx.fillRect(-900, TRN.ray - 4 + dy, W + 1800, 9); }
  if (trenX !== null) tren(ctx, trenX, TRN.ray, 1, t);
  ctx.strokeStyle = '#5a5e68'; ctx.lineWidth = 5;
  for (let x = -900; x < W + 900; x += 160) { ctx.beginPath(); ctx.moveTo(x, 1290); ctx.lineTo(x, 1110); ctx.stroke(); }
  ctx.lineWidth = 3; for (const y of [1130, 1180, 1230]) { ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(W + 900, y); ctx.stroke(); }
  // kaldırım
  ctx.beginPath(); ctx.rect(-900, 1290, W + 1800, 60); boya(ctx, '#7a7a7a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-900, 1350, W + 1800, 900); boya(ctx, '#c8bcae', KONTUR, 6);
  ctx.strokeStyle = 'rgba(120,100,90,0.35)'; ctx.lineWidth = 4;
  for (let y = 1430; y < 2100; y += 110) { ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(W + 900, y); ctx.stroke(); }
  // sokak lambası + isimsiz tabela direği
  tup(ctx, [[960, 1720], [960, 980], [1030, 940]], 16, '#5a5e68'); ctx.beginPath(); ctx.ellipse(1050, 946, 36, 15, 0, 0, Math.PI * 2); boya(ctx, '#fff0c0', KONTUR, 5);
}
// ---------------------------------------------------------------- kavşak: yön levhaları (kurye durur, etrafına bakar)
function kavsak(ctx, t) {
  yolBatim(ctx, t, 400);
  tup(ctx, [[760, YOL.kaldirim + 20], [760, 900]], 16, '#5a5e68');
  [['LALE SK.', 940, 1, '#2f6aa8'], ['GÜL SK.', 1030, -1, '#2f6aa8'], ['PAPATYA SK.', 1120, 1, '#2f6aa8'], ['MENEKŞE SK.', 1210, -1, '#2f6aa8']].forEach(([s, y, yon, r], i) => {
    ctx.save(); ctx.translate(760, y); ctx.rotate(derece(i % 2 ? 3 : -3));
    ctx.beginPath(); if (yon > 0) { ctx.moveTo(0, -34); ctx.lineTo(250, -34); ctx.lineTo(290, 0); ctx.lineTo(250, 34); ctx.lineTo(0, 34); } else { ctx.moveTo(0, -34); ctx.lineTo(-250, -34); ctx.lineTo(-290, 0); ctx.lineTo(-250, 34); ctx.lineTo(0, 34); }
    ctx.closePath(); boya(ctx, r, KONTUR, 6); yaziKonturlu(ctx, s, yon * 135, 12, 36, '#ffffff', 0); ctx.restore();
  });
}

// ŞEMSİYE — mekânlar: yağmurlu gece sokağı, güneşli sokak, parktaki havuz, akşam gökyüzü, gökkuşağı.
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
// ---------------------------------------------------------------- yağmurlu gece sokağı: dar sokak, cumbalı evler, sokak lambası
const SOK = { zemin: 1560 };
function yagmurSokak(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, '#2a3250'); g.addColorStop(1, '#4a5274');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2600);
  // sol ev (cumbalı)
  ctx.beginPath(); ctx.rect(-700, 300, 760, SOK.zemin - 300); boya(ctx, '#c8b89a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-260, 560, 380, 300); boya(ctx, '#b4a080', KONTUR, 7);
  for (const x of [-200, -40]) { ctx.beginPath(); ctx.rect(x, 600, 110, 200); boya(ctx, '#f2d48a', KONTUR, 5); }
  ctx.beginPath(); ctx.rect(-180, 1230, 160, 330); boya(ctx, '#6a4a30', KONTUR, 6);
  // sağ ev
  ctx.beginPath(); ctx.rect(760, 380, 800, SOK.zemin - 380); boya(ctx, '#8a8aa0', KONTUR, 7);
  for (const [x, y] of [[860, 520], [1040, 520], [860, 900]]) { ctx.beginPath(); ctx.rect(x, y, 120, 180); boya(ctx, y < 700 ? '#f2d48a' : '#3a4060', KONTUR, 5); }
  // uzakta sokak
  ctx.beginPath(); ctx.moveTo(60, 900); ctx.lineTo(760, 900); ctx.lineTo(760, SOK.zemin); ctx.lineTo(60, SOK.zemin); ctx.closePath(); boya(ctx, '#3a4062', null, 0);
  ctx.beginPath(); ctx.rect(300, 980, 220, 400); boya(ctx, '#5a5a74', KONTUR, 5);
  // sokak lambası + sıcak ışık
  tup(ctx, [[640, SOK.zemin], [640, 760]], 14, '#2a2a34'); tup(ctx, [[640, 770], [560, 740]], 10, '#2a2a34');
  daire(ctx, 548, 760, 26, '#f8e2a0', 5);
  const l = ctx.createRadialGradient(548, 780, 20, 548, 900, 520); l.addColorStop(0, 'rgba(255,220,140,0.35)'); l.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = l; ctx.fillRect(0, 300, 1100, 1300);
  // ıslak kaldırım + yansımalar
  ctx.fillStyle = '#3e4258'; ctx.fillRect(-700, SOK.zemin, W + 1400, 1200);
  ctx.fillStyle = 'rgba(255,214,130,0.25)'; ctx.beginPath(); ctx.ellipse(548, SOK.zemin + 120, 60, 260, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(120,140,200,0.25)'; for (const [x, y, w] of [[120, 1680, 220], [820, 1740, 260], [-300, 1820, 200]]) { ctx.beginPath(); ctx.ellipse(x, y, w, 26, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-700, SOK.zemin); ctx.lineTo(W + 700, SOK.zemin); boya(ctx, null, KONTUR, 6);
}
// yumuşak yağmur (ince, yarı saydam, yavaş eğik çizgiler)
function yagmur(ctx, t, yogun = 1) {
  const r = rastgele(17); ctx.strokeStyle = `rgba(200,214,240,${0.38 * yogun})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 120; i++) {
    const x0 = -700 + r() * 2500, h = 2600, y = ((r() * h + t * 700) % h) - 700, x = x0 - (y + 700) * 0.12;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 44); ctx.stroke();
  }
}
// ---------------------------------------------------------------- güneşli gün: sokak (aradan zaman geçmiş)
function gunSokak(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, '#8cc4ea'); g.addColorStop(1, '#e2f0f6');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2600);
  daire(ctx, 860, 160, 80, '#fbe08a', 0);
  ctx.beginPath(); ctx.rect(-700, 300, 760, SOK.zemin - 300); boya(ctx, '#e8d8b8', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-260, 560, 380, 300); boya(ctx, '#d6c29e', KONTUR, 7);
  for (const x of [-200, -40]) { ctx.beginPath(); ctx.rect(x, 600, 110, 200); boya(ctx, '#bfe0f0', KONTUR, 5); }
  ctx.beginPath(); ctx.rect(760, 380, 800, SOK.zemin - 380); boya(ctx, '#c4c4d8', KONTUR, 7);
  for (const [x, y] of [[860, 520], [1040, 520], [860, 900]]) { ctx.beginPath(); ctx.rect(x, y, 120, 180); boya(ctx, '#bfe0f0', KONTUR, 5); }
  ctx.beginPath(); ctx.moveTo(60, 900); ctx.lineTo(760, 900); ctx.lineTo(760, SOK.zemin); ctx.lineTo(60, SOK.zemin); ctx.closePath(); boya(ctx, '#b8c8d8', null, 0);
  ctx.fillStyle = '#6a9a5a'; for (const [x, y, r] of [[200, 900, 120], [360, 860, 110], [520, 920, 100]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#b8b0a0'; ctx.fillRect(-700, SOK.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, SOK.zemin); ctx.lineTo(W + 700, SOK.zemin); boya(ctx, null, KONTUR, 6);
}
// ---------------------------------------------------------------- parktaki havuz
const PRK = { yol: 1390, suUst: 1420, suAlt: 1720 };
function parkArka(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, '#8cc4ea'); g.addColorStop(1, '#e8f4ee');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2600);
  ctx.fillStyle = '#7aaa6a'; for (const [x, y, r] of [[-200, 820, 200], [140, 760, 220], [820, 780, 230], [1180, 840, 200]]) { tup(ctx, [[x, 1100], [x, 900]], 30, '#7a5a3a'); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); boya(ctx, '#7aaa6a', KONTUR, 6); }
  ctx.fillStyle = '#9ccc7a'; ctx.fillRect(-700, 1100, W + 1400, 300);
  ctx.beginPath(); ctx.moveTo(-700, 1100); ctx.lineTo(W + 700, 1100); boya(ctx, null, KONTUR, 5);
  ctx.fillStyle = '#d8ccb0'; ctx.fillRect(-700, 1290, W + 1400, 110);
  ctx.beginPath(); ctx.rect(-700, 1290, W + 1400, 110); boya(ctx, null, KONTUR, 5);
}
// havuz (kişilerden sonra çizilir: içine düşeni örter)
function havuz(ctx, t, dalga = 0, dx = 540) {
  ctx.beginPath(); ctx.rect(-700, PRK.suUst - 20, W + 1400, 24); boya(ctx, '#c8c0b0', KONTUR, 6);
  const g = ctx.createLinearGradient(0, PRK.suUst, 0, PRK.suAlt); g.addColorStop(0, '#6ab4dc'); g.addColorStop(1, '#3e86b4');
  ctx.fillStyle = g; ctx.fillRect(-700, PRK.suUst + 4, W + 1400, PRK.suAlt - PRK.suUst);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 5;
  for (let k = 0; k < 5; k++) { const y = PRK.suUst + 50 + k * 55, o = Math.sin(t * 1.2 + k) * 30; ctx.beginPath(); ctx.moveTo(-200 + o + k * 90, y); ctx.lineTo(80 + o + k * 90, y); ctx.moveTo(500 - o + k * 40, y + 20); ctx.lineTo(760 - o + k * 40, y + 20); ctx.stroke(); }
  if (dalga > 0.01) for (let k = 0; k < 3; k++) { const r = (dalga * 1.4 - k * 0.25); if (r <= 0 || r > 1) continue; ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - r)})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(dx, PRK.suUst + 40, 80 + 300 * r, 20 + 60 * r, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(-700, PRK.suAlt, W + 1400, 60); boya(ctx, '#c8c0b0', KONTUR, 6);
  ctx.fillStyle = '#9ccc7a'; ctx.fillRect(-700, PRK.suAlt + 60, W + 1400, 1200);
}
// ---------------------------------------------------------------- ders: akşam gökyüzü / yağmur sonrası gökkuşağı
function aksamGok(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1800); g.addColorStop(0, '#5a6a9a'); g.addColorStop(0.6, '#e0a888'); g.addColorStop(1, '#f2d0a0');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3000);
  ctx.fillStyle = '#6a6a84'; for (const [x, w, h] of [[-200, 260, 520], [80, 200, 380], [300, 240, 600], [560, 200, 440], [780, 260, 560], [1060, 220, 400]]) ctx.fillRect(x, 1560 - h, w, h);
  ctx.fillStyle = '#4a4a60'; ctx.fillRect(-700, 1560, W + 1400, 1200);
}
function gokkusagi(ctx, t, alfa) {
  const g = ctx.createLinearGradient(0, -400, 0, 1600); g.addColorStop(0, '#8cc4ea'); g.addColorStop(1, '#f4f0e0');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3000);
  ctx.save(); ctx.globalAlpha = alfa; ctx.lineWidth = 34;
  ['#e8606a', '#f0a050', '#f6d04a', '#7ac07a', '#6aa0e0', '#9a7ac8'].forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(540, 1500, 760 - i * 34, Math.PI, 0); ctx.stroke(); });
  ctx.restore();
  ctx.fillStyle = 'rgba(255,240,190,0.16)'; for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.2; ctx.beginPath(); ctx.moveTo(540, -300); ctx.lineTo(540 + Math.sin(a - 0.04) * 2400, -300 + Math.cos(a - 0.04) * 2400); ctx.lineTo(540 + Math.sin(a + 0.04) * 2400, -300 + Math.cos(a + 0.04) * 2400); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#9ccc7a'; ctx.fillRect(-700, 1500, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, 1500); ctx.lineTo(W + 700, 1500); boya(ctx, null, KONTUR, 6);
}

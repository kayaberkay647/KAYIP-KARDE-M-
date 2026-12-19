// ÜZÜM AĞACI — mekânlar: bağ ve çardak, toprak kesiti, loş meyhane.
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
// ---------------------------------------------------------------- ortak: taş ev, selvi, zeytin ağacı, zemin
function tasEv(ctx, x, zemin, w, h, renk, isik = 0, kemer = true) {
  ctx.beginPath(); ctx.rect(x - w / 2, zemin - h, w, h); boya(ctx, renk, KONTUR, 5);
  ctx.fillStyle = rgba(KONTUR, 0.15); ctx.fillRect(x - w / 2, zemin - h, w, 12);
  ctx.strokeStyle = rgba(KONTUR, 0.12); ctx.lineWidth = 3;
  for (let y = zemin - h + 40; y < zemin; y += 44) { ctx.beginPath(); ctx.moveTo(x - w / 2 + 6, y); ctx.lineTo(x + w / 2 - 6, y); ctx.stroke(); }
  const pr = isik > 0.01 ? rgba('#ffcf7a', 0.3 + 0.65 * isik) : '#4a3e3a';
  for (const px of w > 200 ? [-w * 0.25, w * 0.25] : [0]) { ctx.beginPath(); kemer ? ctx.roundRect(x + px - 18, zemin - h + 50, 36, 52, [18, 18, 2, 2]) : ctx.rect(x + px - 18, zemin - h + 50, 36, 46); boya(ctx, pr, KONTUR, 4); }
}
function selvi(ctx, x, zemin, s, renk = '#3e6a4a') {
  ctx.beginPath(); ctx.moveTo(x, zemin - 330 * s); ctx.quadraticCurveTo(x + 62 * s, zemin - 160 * s, x + 34 * s, zemin); ctx.lineTo(x - 34 * s, zemin); ctx.quadraticCurveTo(x - 62 * s, zemin - 160 * s, x, zemin - 330 * s); ctx.closePath(); boya(ctx, renk, KONTUR, 5);
}
function zeytin(ctx, x, zemin, s, renk = '#7a9a6a', isik = '#94b484', tohum = 3) {
  ctx.beginPath(); ctx.moveTo(x - 18 * s, zemin); ctx.quadraticCurveTo(x - 30 * s, zemin - 90 * s, x - 6 * s, zemin - 160 * s); ctx.lineTo(x + 14 * s, zemin - 160 * s); ctx.quadraticCurveTo(x + 4 * s, zemin - 80 * s, x + 22 * s, zemin); ctx.closePath(); boya(ctx, '#6a5040', KONTUR, 5);
  yaprakKumesi(ctx, x, zemin - 200 * s, 110 * s, renk, isik, tohum);
}
function zeminCiz(ctx, y, renk, cizgi = true) {
  ctx.fillStyle = renk; ctx.fillRect(-700, y, W + 1400, 1600);
  if (cizgi) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); boya(ctx, null, KONTUR, 5); }
}
// ---------------------------------------------------------------- bağ: tepede karaya oturmuş gemi, yamaçta asma çardağı
const BAG = { zemin: 1520, asmaX: 640 };
function bag(ctx, t, safak = 0.8, gece = 0) {
  gokyuzu(ctx, 1150, safak * (1 - gece), t, 27);
  if (gece > 0.01) hilal(ctx, 860, 300, 50, gece);
  bulutSeritleri(ctx, t, [[200, 300, 240], [820, 220, 260]], `rgba(255,240,230,${0.5 * (1 - gece)})`);
  const uz = renkKar('#9a8aa0', '#3a3c64', gece), ya = renkKar('#8aa070', '#2e4a44', gece), on = renkKar('#a8b87a', '#344c3e', gece);
  ctx.fillStyle = uz; ctx.beginPath(); ctx.moveTo(-700, 1100); ctx.lineTo(-100, 860); ctx.lineTo(240, 700); ctx.lineTo(420, 760); ctx.lineTo(700, 980); ctx.lineTo(W + 700, 1060); ctx.lineTo(W + 700, 1400); ctx.lineTo(-700, 1400); ctx.closePath(); ctx.fill();
  // dağın tepesinde gemi (sade tekne)
  ctx.save(); ctx.translate(250, 700); ctx.rotate(-0.06);
  ctx.beginPath(); ctx.moveTo(-150, -50); ctx.lineTo(150, -50); ctx.quadraticCurveTo(130, 10, 90, 20); ctx.lineTo(-90, 20); ctx.quadraticCurveTo(-130, 10, -150, -50); ctx.closePath(); boya(ctx, renkKar('#8a6040', '#4a3a40', gece), KONTUR, 5);
  ctx.beginPath(); ctx.rect(-70, -110, 140, 60); boya(ctx, renkKar('#a87a50', '#5a4a4e', gece), KONTUR, 4); ctx.beginPath(); ctx.moveTo(-84, -110); ctx.lineTo(0, -150); ctx.lineTo(84, -110); ctx.closePath(); boya(ctx, renkKar('#7a5236', '#3e3240', gece), KONTUR, 4);
  ctx.restore();
  ctx.fillStyle = ya; ctx.beginPath(); ctx.moveTo(-700, 1220); ctx.quadraticCurveTo(200, 1100, 600, 1180); ctx.quadraticCurveTo(900, 1230, W + 700, 1160); ctx.lineTo(W + 700, 1600); ctx.lineTo(-700, 1600); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 7; k++) { const x = -60 + k * 180; ctx.strokeStyle = rgba(KONTUR, 0.3); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 1230 - (k % 2) * 20); ctx.lineTo(x, 1190 - (k % 2) * 20); ctx.stroke(); }
  ctx.fillStyle = on; ctx.fillRect(-700, BAG.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, BAG.zemin); ctx.lineTo(W + 700, BAG.zemin); boya(ctx, null, KONTUR, 5);
  ctx.fillStyle = renkKar('#8a6a4a', '#3a3030', gece); ctx.beginPath(); ctx.ellipse(BAG.asmaX, BAG.zemin + 20, 180, 30, 0, 0, Math.PI * 2); ctx.fill();
  if (gece > 0.01) { ctx.fillStyle = `rgba(20,20,50,${0.2 * gece})`; ctx.fillRect(-700, -700, W + 1400, 3400); }
}
// ---------------------------------------------------------------- toprak kesiti: üstte asmanın dibi, altta kökler (kökten akan koyu iz)
function kokKesit(ctx, t, akis = 0) {
  const g = ctx.createLinearGradient(0, -400, 0, 900); g.addColorStop(0, '#2a2c58'); g.addColorStop(1, '#4a4470'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1600);
  hilal(ctx, 860, 260, 46, 1);
  ctx.fillStyle = '#5a4434'; ctx.fillRect(-700, 860, W + 1400, 1600);
  ctx.beginPath(); ctx.moveTo(-700, 860); ctx.lineTo(W + 700, 860); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#4a3a2e'; for (const [x, y, r] of [[120, 1100, 30], [900, 1240, 40], [300, 1500, 26], [760, 1640, 34], [500, 1800, 22]]) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, 0.3, 0, Math.PI * 2); ctx.fill(); }
  const kokler = kokYollari();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, p] of kokler) { ctx.strokeStyle = KONTUR; ctx.lineWidth = w + 8; ctx.beginPath(); ctx.moveTo(...p[0]); for (const q of p.slice(1)) ctx.lineTo(...q); ctx.stroke(); ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = w; ctx.stroke(); }
  if (akis > 0.01) for (const [w, p] of kokler) {
    const n = p.length - 1, son = akis * n;
    ctx.strokeStyle = 'rgba(122,40,58,0.85)'; ctx.lineWidth = w * 0.55; ctx.beginPath(); ctx.moveTo(...p[0]);
    for (let i = 1; i <= Math.min(n, Math.ceil(son)); i++) { const u = Math.min(1, son - (i - 1)); ctx.lineTo(kar(p[i - 1][0], p[i][0], u), kar(p[i - 1][1], p[i][1], u)); }
    ctx.stroke();
  }
}
function kokYollari() {
  return [[34, [[540, 860], [540, 1000], [520, 1150], [540, 1320]]], [20, [[540, 960], [440, 1060], [330, 1100], [230, 1220]]], [20, [[540, 1000], [650, 1080], [760, 1120], [860, 1260]]], [14, [[520, 1150], [420, 1260], [380, 1400]]], [14, [[540, 1320], [620, 1440], [700, 1520]]], [12, [[330, 1100], [260, 1080], [160, 1120]]]];
}
// ---------------------------------------------------------------- loş meyhane: ahşap duvar, kandil, masa, testi
const MYH = { zemin: 1580, masa: 1300 };
function meyhane(ctx, t) {
  ctx.fillStyle = '#5a4250'; ctx.fillRect(-700, -700, W + 1400, MYH.zemin + 700);
  ctx.strokeStyle = rgba('#2a1a22', 0.35); ctx.lineWidth = 4; for (let x = -680; x < W + 700; x += 100) { ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, MYH.zemin); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(120, 700, 300, 24); boya(ctx, '#6a4a3a', KONTUR, 5); kandil(ctx, 260, 700, 0.9, t);
  for (const [x, s] of [[700, 1], [800, 0.8]]) { ctx.save(); ctx.translate(x, 700); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(-60, -70, -24, -110); ctx.lineTo(-16, -150); ctx.lineTo(16, -150); ctx.lineTo(24, -110); ctx.quadraticCurveTo(60, -70, 40, 0); ctx.closePath(); boya(ctx, '#a8603a', KONTUR, 5); ctx.restore(); }
  ctx.beginPath(); ctx.rect(620, 700, 280, 24); boya(ctx, '#6a4a3a', KONTUR, 5);
  ctx.fillStyle = '#3e2e34'; ctx.fillRect(-700, MYH.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, MYH.zemin); ctx.lineTo(W + 700, MYH.zemin); boya(ctx, null, KONTUR, 5);
  const g = ctx.createRadialGradient(260, 640, 40, 260, 640, 900); g.addColorStop(0, 'rgba(255,200,130,0.22)'); g.addColorStop(1, 'rgba(255,200,130,0)'); ctx.fillStyle = g; ctx.fillRect(-700, -200, 2200, 2200);
}
function meyhaneMasa(ctx) {
  ctx.beginPath(); ctx.rect(160, MYH.masa, 760, 40); boya(ctx, '#7a5236', KONTUR, 6);
  for (const dx of [200, 840]) { ctx.beginPath(); ctx.rect(dx, MYH.masa + 40, 36, MYH.zemin - MYH.masa - 40); boya(ctx, '#6a4630', KONTUR, 5); }
  ctx.save(); ctx.translate(780, MYH.masa); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.quadraticCurveTo(-74, -90, -30, -140); ctx.lineTo(-22, -190); ctx.lineTo(22, -190); ctx.lineTo(30, -140); ctx.quadraticCurveTo(74, -90, 50, 0); ctx.closePath(); boya(ctx, '#8a4a5a', KONTUR, 5); ctx.restore();
}

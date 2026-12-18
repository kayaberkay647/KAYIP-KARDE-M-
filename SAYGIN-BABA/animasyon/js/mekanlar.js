// SAYGIN BABA — mekânlar: talk-show stüdyosu (pastel paneller, koltuklar), alışveriş merkezi koridoru (dükkân vitrinleri).
// Renkler düz ve sakin (göz yormasın); marka/logo yok.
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
// ---------------------------------------------------------------- talk-show stüdyosu: pastel paneller, koltuklar, sehpa
const STD = { zemin: 1600, oturak: 1330 };
function studyo(ctx, t) {
  ctx.fillStyle = '#e6dcef'; ctx.fillRect(-700, -700, W + 1400, STD.zemin + 700);
  const renk = ['#c8d8ee', '#f2d4dc', '#d4ecdc'];
  for (let i = 0, x = -660; x < W + 700; x += 300, i++) { ctx.beginPath(); ctx.roundRect(x, 260, 240, 900, 30); boya(ctx, renk[i % 3], rgba(KONTUR, 0.5), 5); }
  // tavandan ışık lekeleri (sabit)
  for (const x of [180, 540, 900]) { const g = ctx.createRadialGradient(x, 300, 10, x, 300, 260); g.addColorStop(0, 'rgba(255,255,240,0.5)'); g.addColorStop(1, 'rgba(255,255,240,0)'); ctx.fillStyle = g; ctx.fillRect(x - 260, 40, 520, 520); }
  ctx.fillStyle = '#5a4a6a'; ctx.fillRect(-700, STD.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, STD.zemin); ctx.lineTo(W + 700, STD.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(560, STD.zemin + 110, 620, 80, 0, 0, Math.PI * 2); boya(ctx, '#7a6a8a', KONTUR, 5);
  // sunucu koltuğu (sol) + misafir kanepesi (sağ)
  const o = STD.oturak;
  ctx.beginPath(); ctx.roundRect(110, o - 300, 230, 330, 40); boya(ctx, '#b8485a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(470, o - 300, 560, 330, 40); boya(ctx, '#3e5a8a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(100, o - 20, 250, 130, 26); boya(ctx, '#c85a6a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(460, o - 20, 580, 130, 26); boya(ctx, '#4a6a9e', KONTUR, 7);
  ctx.beginPath(); ctx.rect(120, o + 110, 210, STD.zemin - o - 110); boya(ctx, '#983a4a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(480, o + 110, 540, STD.zemin - o - 110); boya(ctx, '#2e4a72', KONTUR, 7);
}
function studyoOn(ctx) {          // önde alçak sehpa (bardaklar)
  ctx.beginPath(); ctx.roundRect(330, STD.zemin - 140, 200, 30, 10); boya(ctx, '#f2ece0', KONTUR, 6);
  tup(ctx, [[430, STD.zemin - 110], [430, STD.zemin]], 14, '#c9a23a');
  for (const x of [370, 480]) { ctx.beginPath(); ctx.rect(x - 16, STD.zemin - 200, 32, 60); boya(ctx, rgba('#bfe0f4', 0.8), KONTUR, 4); }
}
// ---------------------------------------------------------------- alışveriş merkezi koridoru: dükkân vitrinleri, parlak zemin
const AVM = { zemin: 1600, kapiZ: 1470 };
function dukkan(ctx, x, w, renk, ikon) {
  ctx.beginPath(); ctx.rect(x, 560, w, AVM.kapiZ - 560); boya(ctx, '#f4f0e8', KONTUR, 6);
  // tente
  ctx.beginPath(); ctx.moveTo(x - 10, 560); ctx.lineTo(x + w + 10, 560); ctx.lineTo(x + w + 10, 650); ctx.lineTo(x - 10, 650); ctx.closePath(); boya(ctx, renk, KONTUR, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; for (let k = x; k < x + w; k += 60) ctx.fillRect(k, 562, 28, 86);
  // vitrin camı + ikon
  ctx.beginPath(); ctx.rect(x + 20, 700, w - 40, 400); boya(ctx, '#d6eaf4', KONTUR, 5);
  ctx.save(); ctx.translate(x + w / 2, 790); ctx.scale(0.62, 0.62);
  if (ikon === 'gomlek') { ctx.beginPath(); ctx.moveTo(-70, -80); ctx.lineTo(-20, -100); ctx.lineTo(20, -100); ctx.lineTo(70, -80); ctx.lineTo(95, -30); ctx.lineTo(60, -20); ctx.lineTo(60, 90); ctx.lineTo(-60, 90); ctx.lineTo(-60, -20); ctx.lineTo(-95, -30); ctx.closePath(); boya(ctx, renk, KONTUR, 5); }
  else if (ikon === 'saat') { ctx.beginPath(); ctx.rect(-26, -110, 52, 220); boya(ctx, '#8a6a4a', KONTUR, 5); daire(ctx, 0, 0, 70, '#f8f4ea', 6); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -44); ctx.moveTo(0, 0); ctx.lineTo(30, 10); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, 10, 60, 0, Math.PI * 2); ctx.strokeStyle = '#e0b030'; ctx.lineWidth = 20; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-26, -70); ctx.lineTo(0, -100); ctx.lineTo(26, -70); ctx.closePath(); boya(ctx, '#a8e0f4', KONTUR, 5); }
  ctx.restore();
  ctx.beginPath(); ctx.rect(x + w / 2 - 90, 1130, 180, AVM.kapiZ - 1130); boya(ctx, '#e8f2f6', KONTUR, 5);
}
function avmKoridor(ctx, t) {
  ctx.fillStyle = '#efe8dc'; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.fillStyle = '#e2d8c8'; ctx.fillRect(-700, 380, W + 1400, 60);
  for (const x of [-120, 540, 1200]) { daire(ctx, x, 200, 40, '#fff8e0', 5); }
  dukkan(ctx, -560, 400, '#5a7a9a', 'saat'); dukkan(ctx, -60, 360, '#c0604a', 'gomlek'); dukkan(ctx, 400, 340, '#e0b030', 'yuzuk'); dukkan(ctx, 840, 400, '#6a8a5a', 'gomlek');
  const g = ctx.createLinearGradient(0, AVM.kapiZ, 0, 2400); g.addColorStop(0, '#d8d0c4'); g.addColorStop(1, '#c4bcb0');
  ctx.fillStyle = g; ctx.fillRect(-700, AVM.kapiZ, W + 1400, 1200);
  ctx.strokeStyle = rgba('#ffffff', 0.5); ctx.lineWidth = 4; for (let x = -700; x < W + 700; x += 160) { ctx.beginPath(); ctx.moveTo(x, AVM.kapiZ); ctx.lineTo(x * 1.3 - 160, 2400); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, AVM.kapiZ); ctx.lineTo(W + 700, AVM.kapiZ); boya(ctx, null, KONTUR, 6);
}

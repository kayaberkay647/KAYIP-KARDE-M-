// 3 DOMATES 5 BİBER — mekânlar: sabah mutfağı (fayans, güneşli pencere, raf) ve kareli örtülü kahvaltı masası.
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
// ---------------------------------------------------------------- sabah mutfağı: fayans, güneşli pencere, raf; önde kahvaltı masası
const MUT = { masa: 1360, oturak: 1450 };
function mutfak(ctx, t) {
  ctx.fillStyle = '#f4ead2'; ctx.fillRect(-700, -700, W + 1400, 3200);
  // fayans bandı
  for (let y = 900; y < MUT.masa; y += 70) for (let x = -700 + ((y / 70) % 2) * 35; x < W + 700; x += 70) { ctx.beginPath(); ctx.rect(x, y, 68, 68); boya(ctx, '#e8f0ec', rgba(KONTUR, 0.25), 2); }
  // pencere: sabah güneşi, saksı
  ctx.beginPath(); ctx.rect(560, 300, 420, 420); boya(ctx, '#bfe2f2', KONTUR, 8);
  const g = ctx.createRadialGradient(880, 380, 10, 880, 380, 220); g.addColorStop(0, 'rgba(255,236,160,0.95)'); g.addColorStop(1, 'rgba(255,236,160,0)');
  ctx.fillStyle = g; ctx.fillRect(560, 300, 420, 420);
  daire(ctx, 880, 380, 46, '#ffe08a', 0);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(770, 300); ctx.lineTo(770, 720); ctx.moveTo(560, 510); ctx.lineTo(980, 510); ctx.stroke();
  ctx.beginPath(); ctx.rect(540, 712, 460, 26); boya(ctx, '#e8e0cc', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(620, 712); ctx.lineTo(630, 650); ctx.lineTo(700, 650); ctx.lineTo(710, 712); ctx.closePath(); boya(ctx, '#c0644e', KONTUR, 5);
  for (const [a, b] of [[-0.5, 1], [0, 1.3], [0.5, 1]]) { ctx.beginPath(); ctx.ellipse(665 + a * 34, 650 - 34 * b + 3 * Math.sin(t * 1.2 + a), 13, 34 * b, a, 0, Math.PI * 2); boya(ctx, '#6aa86a', KONTUR, 4); }
  // raf: kavanozlar
  ctx.beginPath(); ctx.rect(40, 560, 380, 22); boya(ctx, '#a8784e', KONTUR, 6);
  for (const [x, h, r] of [[90, 90, '#e0a040'], [170, 120, '#c0644e'], [250, 80, '#6a9a5a'], [330, 105, '#d8c8a8']]) { ctx.beginPath(); ctx.roundRect(x - 30, 560 - h, 60, h, 10); boya(ctx, r, KONTUR, 5); ctx.beginPath(); ctx.rect(x - 32, 560 - h - 14, 64, 16); boya(ctx, '#7a5a3a', KONTUR, 4); }
}
// masa: örtülü (öne doğru); üstünde tepsi ve kahvaltılıklar
function masa(ctx, t, ayar = {}) {
  const y = MUT.masa;
  ctx.beginPath(); ctx.rect(-700, y, W + 1400, 1000); boya(ctx, '#f6f2ea', KONTUR, 7);
  ctx.fillStyle = 'rgba(192,100,78,0.18)';
  for (let x = -680; x < W + 700; x += 90) ctx.fillRect(x, y, 45, 1000);
  for (let yy = y + 45; yy < y + 1000; yy += 90) ctx.fillRect(-700, yy, W + 1400, 45);
  ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); boya(ctx, null, KONTUR, 7);
  cayBardagi(ctx, 215, y + 60, 1.25, t);
  peynirTabagi(ctx, 340, y + 70);
  ekmekSepeti(ctx, 880, y + 64);
  tepsi(ctx, 560, y + 74, t, ayar);
}

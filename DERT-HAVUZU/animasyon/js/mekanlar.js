// DERT HAVUZU — mekânlar: gece çay masası (pencere, sarkan lamba), anlatıcının berjer köşesi, yerküre ve gece apartmanı.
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
// ---------------------------------------------------------------- çay masası (anı): gece penceresi, sarkan lamba, iki sandalye
const DRT = { zemin: 1680, oturak: 1450, masa: 1352, adamX: 290, nesX: 790 };
function geceGok(ctx, x, y, w, h, t) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1c2444'); g.addColorStop(1, '#3a4672');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const r = rastgele(5);
  for (let i = 0; i < 16; i++) { const a = 0.35 + 0.3 * Math.sin(t * 0.8 + i * 1.7); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(x + r() * w, y + r() * h * 0.5, 3, 3); }
  daire(ctx, x + w * 0.8, y + h * 0.2, Math.min(w, h) * 0.07, '#f4ecc8', 0);
  const n = Math.max(4, Math.round(w / 90));
  for (let i = 0; i < n; i++) {
    const bw = w / n + 8, bx = x + i * (w / n) - 4, bh = h * (0.28 + 0.22 * r()), by = y + h - bh;
    ctx.fillStyle = i % 2 ? '#2a3152' : '#262c4a'; ctx.fillRect(bx, by, bw, bh);
    for (let k = 0; k < 6; k++) {
      const wx = bx + 10 + (k % 2) * (bw / 2 - 4), wy = by + 16 + Math.floor(k / 2) * 38;
      if (wy > y + h - 18) continue;
      ctx.fillStyle = r() < 0.6 ? '#f2d98a' : '#1a1f34'; ctx.fillRect(wx, wy, 18, 22);
    }
  }
  ctx.restore();
}
function lambaIsigi(ctx, x, y, r, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, `rgba(255,200,120,${0.3 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
function masaOdasi(ctx, t) {
  ctx.fillStyle = '#c98e6e'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = 'rgba(120,60,40,0.12)'; for (let x = -680; x < W + 700; x += 110) ctx.fillRect(x, -700, 46, DRT.zemin + 700);
  // lambri
  ctx.beginPath(); ctx.rect(-700, 1180, W + 1400, DRT.zemin - 1180); boya(ctx, '#8e5a44', KONTUR, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.1)'; for (let x = -660; x < W + 700; x += 120) ctx.fillRect(x, 1200, 6, DRT.zemin - 1220);
  ctx.beginPath(); ctx.rect(-700, 1166, W + 1400, 22); boya(ctx, '#a86e52', KONTUR, 5);
  // pencere: geniş, dikdörtgen, ortası kayıtlı; yanlarda perde
  const px = 250, py = 360, pw = 580, ph = 640;
  ctx.beginPath(); ctx.rect(px - 22, py - 22, pw + 44, ph + 44); boya(ctx, '#f1e6d2', KONTUR, 7);
  geceGok(ctx, px, py, pw, ph, t);
  ctx.beginPath(); ctx.rect(px, py, pw, ph); boya(ctx, null, KONTUR, 6);
  ctx.strokeStyle = '#f1e6d2'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.moveTo(px, py + ph * 0.42); ctx.lineTo(px + pw, py + ph * 0.42); ctx.stroke();
  ctx.beginPath(); ctx.rect(px - 40, py + ph + 18, pw + 80, 26); boya(ctx, '#f1e6d2', KONTUR, 6);
  for (const [a, b] of [[px - 120, px + 30], [px + pw - 30, px + pw + 120]]) {
    ctx.beginPath(); ctx.moveTo(a, py - 60); ctx.lineTo(b, py - 60); ctx.quadraticCurveTo(b - 14, py + 300, b + 8, py + ph + 150); ctx.lineTo(a - 8, py + ph + 150); ctx.quadraticCurveTo(a + 14, py + 300, a, py - 60); ctx.closePath();
    boya(ctx, '#5e7a6a', KONTUR, 6);
    ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 6; for (let k = 1; k < 3; k++) { const xx = kar(a, b, k / 3); ctx.beginPath(); ctx.moveTo(xx, py - 50); ctx.quadraticCurveTo(xx - 6, py + 300, xx + 4, py + ph + 140); ctx.stroke(); }
  }
  ctx.beginPath(); ctx.rect(px - 150, py - 76, pw + 300, 18); boya(ctx, '#7a5236', KONTUR, 5);
  // zemin
  ctx.fillStyle = '#6e4a38'; ctx.fillRect(-700, DRT.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, DRT.zemin); ctx.lineTo(W + 700, DRT.zemin); boya(ctx, null, KONTUR, 6);
  // sandalye arkalıkları
  for (const x of [DRT.adamX, DRT.nesX]) {
    for (const s of [-1, 1]) tup(ctx, [[x + s * 120, DRT.oturak + 230], [x + s * 120, 1120]], 22, '#8a5232');
    ctx.beginPath(); ctx.roundRect(x - 140, 1110, 280, 60, 22); boya(ctx, '#9a6040', KONTUR, 6);
    ctx.beginPath(); ctx.roundRect(x - 150, DRT.oturak - 10, 300, 44, 14); boya(ctx, '#9a6040', KONTUR, 6);
  }
}
// sarkan lamba: ışık havuzu (yavaşça nefes alır)
function sarkanLamba(ctx, t, x = 540, y = 420) {
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, y - 60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 30, y - 70); ctx.lineTo(x + 30, y - 70); ctx.lineTo(x + 120, y); ctx.lineTo(x - 120, y); ctx.closePath(); boya(ctx, '#f0c45a', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(x, y, 120, 16, 0, 0, Math.PI); boya(ctx, '#fff1c0', KONTUR, 5);
  lambaIsigi(ctx, x, y + 120, 620 * (1 + 0.015 * Math.sin(t * 0.9)), 1);
}
// masa (önde): örtü, iki ince belli çay bardağı, kurabiye tabağı
function cayMasasi(ctx, t) {
  const y = DRT.masa, x0 = 380, x1 = 700;
  for (const x of [x0 + 40, x1 - 40]) tup(ctx, [[x, y + 20], [x, DRT.zemin + 10]], 18, '#6a3e26');
  ctx.beginPath(); ctx.roundRect(x0 - 20, y - 12, x1 - x0 + 40, 30, 10); boya(ctx, '#8a5232', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(x0 - 10, y + 6); ctx.lineTo(x1 + 10, y + 6); ctx.lineTo(x1 + 4, y + 150);
  for (let k = 0; k <= 8; k++) { const xx = kar(x1 + 4, x0 - 4, k / 8); ctx.quadraticCurveTo(xx + 20, y + 172, xx, y + 150); }
  ctx.closePath(); boya(ctx, '#f6efe2', KONTUR, 5);
  ctx.fillStyle = '#c86a5a'; for (let k = 0; k < 7; k++) daire(ctx, kar(x0 + 20, x1 - 20, k / 6), y + 120, 6, '#c86a5a', 0);
  cayB(ctx, 470, y, t, 0); cayB(ctx, 612, y, t, 1.3);
  ctx.beginPath(); ctx.ellipse(540, y - 4, 50, 11, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 4);
  for (const [dx, dy] of [[-18, -12], [14, -12], [-2, -22]]) { ctx.beginPath(); ctx.ellipse(540 + dx, y + dy, 17, 9, 0, 0, Math.PI * 2); boya(ctx, '#d8a058', KONTUR, 3.5); }
}
function cayB(ctx, x, y, t, faz) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, -4, 34, 8, 0, 0, Math.PI * 2); boya(ctx, '#e8e0cc', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(-16, -8); ctx.quadraticCurveTo(-5, -38, -18, -72); ctx.lineTo(18, -72); ctx.quadraticCurveTo(5, -38, 16, -8); ctx.closePath();
  boya(ctx, 'rgba(176,74,34,0.9)', KONTUR, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-10, -64, 4, 44);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) { const u = ((t * 0.35 + k * 0.5 + faz) % 1); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8; ctx.beginPath(); ctx.moveTo(-6 + k * 12, -84 - u * 70); ctx.quadraticCurveTo(6 + k * 12, -100 - u * 70, -4 + k * 12, -120 - u * 70); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.restore();
}

// ---------------------------------------------------------------- anlatıcının köşesi (şimdi): kitaplık, berjer, pencerede şehir
const KSE = { zemin: 1700, oturak: 1470 };
function anlaticiKose(ctx, t) {
  ctx.fillStyle = '#b9a6c4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = 'rgba(70,50,90,0.1)'; for (let x = -680; x < W + 700; x += 96) ctx.fillRect(x, -700, 40, KSE.zemin + 700);
  // kitaplık (sol)
  ctx.beginPath(); ctx.rect(-80, 380, 330, 1000); boya(ctx, '#7a5236', KONTUR, 7);
  const r = rastgele(9), renk = ['#c0644e', '#4a7a9a', '#d0a040', '#6a9a6a', '#8a6aa0', '#e0e0d0'];
  for (let s = 0; s < 4; s++) {
    const y = 380 + 40 + s * 240; ctx.beginPath(); ctx.rect(-60, y + 190, 290, 14); boya(ctx, '#5e3e28', KONTUR, 4);
    let x = -50; while (x < 210) { const w = 22 + r() * 18, h = 120 + r() * 60; ctx.beginPath(); ctx.rect(x, y + 190 - h, w, h); boya(ctx, renk[Math.floor(r() * 6)], KONTUR, 4); x += w + 3; }
  }
  // pencere (sağ): gece şehri
  const px = 700, py = 380, pw = 330, ph = 560;
  ctx.beginPath(); ctx.rect(px - 18, py - 18, pw + 36, ph + 36); boya(ctx, '#f1e6d2', KONTUR, 7);
  geceGok(ctx, px, py, pw, ph, t);
  ctx.beginPath(); ctx.rect(px, py, pw, ph); boya(ctx, null, KONTUR, 6);
  ctx.strokeStyle = '#f1e6d2'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px + pw + 30, py - 50); ctx.lineTo(px + pw + 150, py - 50); ctx.lineTo(px + pw + 160, py + ph + 120); ctx.lineTo(px + pw + 20, py + ph + 120); ctx.closePath(); boya(ctx, '#c86a5a', KONTUR, 6);
  // ayaklı lamba (sağda, berjerin yanında)
  tup(ctx, [[880, KSE.zemin], [880, 1080]], 12, '#4a3a30');
  ctx.beginPath(); ctx.moveTo(800, 1080); ctx.lineTo(960, 1080); ctx.lineTo(925, 960); ctx.lineTo(835, 960); ctx.closePath(); boya(ctx, '#f6dc9a', KONTUR, 6);
  lambaIsigi(ctx, 880, 1060, 520);
  // zemin + halı
  ctx.fillStyle = '#6e4a38'; ctx.fillRect(-700, KSE.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, KSE.zemin); ctx.lineTo(W + 700, KSE.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(540, KSE.zemin + 90, 520, 60, 0, 0, Math.PI * 2); boya(ctx, '#3e6a7a', KONTUR, 5);
  // berjer arkalığı
  ctx.beginPath(); ctx.moveTo(320, KSE.oturak); ctx.lineTo(320, 1060); ctx.quadraticCurveTo(320, 960, 420, 950); ctx.lineTo(660, 950); ctx.quadraticCurveTo(760, 960, 760, 1060); ctx.lineTo(760, KSE.oturak); ctx.closePath();
  boya(ctx, '#c8865a', KONTUR, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(540, 980); ctx.lineTo(540, KSE.oturak - 20); ctx.stroke();
}
function berjerOn(ctx) {
  ctx.beginPath(); ctx.roundRect(310, KSE.oturak - 20, 460, 120, 30); boya(ctx, '#d8966a', KONTUR, 7);
  for (const x of [262, 718]) { ctx.beginPath(); ctx.roundRect(x, KSE.oturak - 190, 100, 300, 40); boya(ctx, '#b87650', KONTUR, 7); }
  for (const x of [330, 750]) tup(ctx, [[x, KSE.oturak + 100], [x, KSE.zemin + 10]], 14, '#4a3226');
}

// ---------------------------------------------------------------- dünya: gece gökyüzü, dev yerküre, üstünde insanlar
const KURE = { x: 540, y: 2300, r: 1100 };
function kureSahne(ctx, t) {
  const g = ctx.createLinearGradient(0, -900, 0, 2000); g.addColorStop(0, '#141a38'); g.addColorStop(0.6, '#2a3462'); g.addColorStop(1, '#46508a');
  ctx.fillStyle = g; ctx.fillRect(-1400, -1400, W + 2800, 4400);
  const r = rastgele(3);
  for (let i = 0; i < 90; i++) { const x = -600 + r() * (W + 1200), y = -900 + r() * 2000, a = 0.3 + 0.35 * Math.sin(t * 0.7 + i); ctx.fillStyle = `rgba(255,248,220,${a})`; ctx.beginPath(); ctx.arc(x, y, 2 + r() * 2.5, 0, Math.PI * 2); ctx.fill(); }
  daire(ctx, 900, -500, 60, '#f4ecc8', 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const h = ctx.createRadialGradient(KURE.x, KURE.y, KURE.r * 0.9, KURE.x, KURE.y, KURE.r * 1.25); h.addColorStop(0, 'rgba(120,180,255,0.25)'); h.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = h; ctx.beginPath(); ctx.arc(KURE.x, KURE.y, KURE.r * 1.25, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  dunyaTopu(ctx, KURE.x, KURE.y, KURE.r, t * 0.6);
}
// dünya topu: mavi okyanus, yumuşak yeşil kara lekeleri (gerçek harita değil), yavaş döner
function dunyaTopu(ctx, x, y, r, t) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#4a9ac4'; ctx.fill(); ctx.clip();
  const kay = (t * 18) % (r * 4);
  ctx.fillStyle = '#6aa056';
  for (const [dx, dy, a, b] of [[-0.4, -0.3, 0.45, 0.3], [0.5, -0.1, 0.35, 0.5], [-0.1, 0.45, 0.4, 0.22], [1.3, 0.3, 0.4, 0.3], [-1.3, 0.1, 0.35, 0.4]]) {
    for (const off of [0, -r * 4]) { ctx.beginPath(); ctx.ellipse(x + dx * r + kay + off - r, y + dy * r, a * r, b * r, 0.3, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(x - r * 0.4, y - r * 0.6, r * 0.35, r * 0.12, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); boya(ctx, null, KONTUR, 7);
}

// ---------------------------------------------------------------- gece apartmanı: pencerelerde insanlar, kimi pencerede küçük dert bulutu
function apartman(ctx, t) {
  const g = ctx.createLinearGradient(0, -600, 0, 1200); g.addColorStop(0, '#1a2042'); g.addColorStop(1, '#3a4270');
  ctx.fillStyle = g; ctx.fillRect(-700, -900, W + 1400, 4000);
  const r0 = rastgele(13);
  for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(255,248,220,${0.3 + 0.3 * Math.sin(t + i)})`; ctx.fillRect(-300 + r0() * 1700, -500 + r0() * 600, 3, 3); }
  daire(ctx, 860, -320, 54, '#f4ecc8', 0);
  // iki yan bina (uzakta) + ana bina
  for (const [x, w, h, c] of [[-260, 300, 2400, '#3a3460'], [1040, 300, 2400, '#3a3460']]) { ctx.beginPath(); ctx.rect(x, 0, w, h); boya(ctx, c, KONTUR, 6); }
  ctx.beginPath(); ctx.rect(60, -160, 960, 2600); boya(ctx, '#6a5a8a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(40, -190, 1000, 40); boya(ctx, '#544672', KONTUR, 6);
  const r = rastgele(27), ic = ['#f2c66a', '#f6d88e', '#e8b25a', '#8ab4d8', '#f0c070'];
  let n = 0;
  for (let s = 0; s < 9; s++) for (let c = 0; c < 4; c++) {
    const x = 110 + c * 232, y = -60 + s * 270, w = 160, h = 190, yan = r() < 0.82, renk = ic[Math.floor(r() * ic.length)], tip = r(), bul = r() < 0.45; n++;
    ctx.beginPath(); ctx.rect(x - 10, y - 10, w + 20, h + 20); boya(ctx, '#544672', KONTUR, 4);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = yan ? renk : '#2a2a48'; ctx.fillRect(x, y, w, h);
    if (yan && tip < 0.75) {                     // pencerede siluet: baş + omuz
      const sx = x + w * (0.3 + 0.4 * ((n * 0.37) % 1)), sy = y + h, hy = sy - 92 + 3 * Math.sin(t * 0.8 + n);
      ctx.fillStyle = 'rgba(60,40,70,0.75)';
      ctx.beginPath(); ctx.ellipse(sx, sy, 46, 52, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(sx, hy, 24, 0, Math.PI * 2); ctx.fill();
      if (tip < 0.25) { ctx.beginPath(); ctx.arc(sx + 50, hy + 4, 22, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(sx + 50, sy, 40, 46, 0, Math.PI, 0); ctx.fill(); }
    }
    if (yan) { ctx.fillStyle = 'rgba(200,90,80,0.55)'; ctx.fillRect(x, y, 26, h); ctx.fillRect(x + w - 26, y, 26, h); }
    ctx.restore();
    ctx.strokeStyle = '#544672'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
    ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, null, KONTUR, 4);
    if (yan && bul) dertBulutu(ctx, x + w / 2 + 6 * Math.sin(t * 0.6 + n), y - 24 + 6 * Math.sin(t * 0.9 + n * 2), 0.42, t + n, 0.92);
  }
}

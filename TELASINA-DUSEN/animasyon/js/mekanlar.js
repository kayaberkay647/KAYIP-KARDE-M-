// TELAŞINA DÜŞEN — mekânlar: çay masası (anı), anlatıcının köşesi, masa üstü defter, köy bahçesi, akşam tepesi.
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

// ---------------------------------------------------------------- köy evi bahçesi (ikindi): badanalı ev, ahşap sedir, sardunyalar, dut ağacı
const KYB = { zemin: 1640, oturak: 1400 };
function koyBahce(ctx, t, aksam = 0) {
  const g = ctx.createLinearGradient(0, -700, 0, 1000);
  g.addColorStop(0, renkKar('#8cc8ec', '#7a7ac0', aksam)); g.addColorStop(1, renkKar('#f4e6c8', '#f4b08a', aksam));
  ctx.fillStyle = g; ctx.fillRect(-900, -700, W + 1800, 1800);
  ctx.save(); ctx.globalAlpha = 0.8; bulutSeritleri(ctx, t, [[-200, 160, 300], [700, 90, 240]], '#ffffff'); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-900, 820); ctx.quadraticCurveTo(0, 600, 500, 760); ctx.quadraticCurveTo(900, 640, W + 900, 780); ctx.lineTo(W + 900, 1100); ctx.lineTo(-900, 1100); ctx.closePath(); boya(ctx, '#a8c890', KONTUR, 6);
  // ev (badanalı duvar, kiremit çatı, mavi çerçeveli pencere, ahşap kapı)
  ctx.beginPath(); ctx.rect(-260, 560, 1100, 1080); boya(ctx, '#f4eee0', KONTUR, 7);
  ctx.fillStyle = 'rgba(180,160,130,0.12)'; for (const [x, y, r] of [[-120, 900, 60], [300, 700, 40], [700, 1100, 70]]) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r, 0.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-330, 580); ctx.lineTo(290, 330); ctx.lineTo(910, 580); ctx.closePath(); boya(ctx, '#b85a40', KONTUR, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 5; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-330 + k * 50, 580 - k * 20); ctx.lineTo(910 - k * 50, 580 - k * 20); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(-60, 760, 240, 260); boya(ctx, '#bfe0f0', '#3e6fb0', 12);
  ctx.strokeStyle = '#3e6fb0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(60, 760); ctx.lineTo(60, 1020); ctx.moveTo(-60, 890); ctx.lineTo(180, 890); ctx.stroke();
  ctx.beginPath(); ctx.rect(-60, 760, 240, 260); boya(ctx, null, KONTUR, 5);
  ctx.beginPath(); ctx.rect(-80, 1020, 280, 24); boya(ctx, '#8a5a3c', KONTUR, 5);
  daireKumesi(ctx, [[-20, 1000, 26], [40, 990, 30], [100, 1000, 26], [150, 994, 24]], '#d8505a', 4);
  ctx.beginPath(); ctx.roundRect(560, 860, 220, 780, [100, 100, 0, 0]); boya(ctx, '#8a5a3c', KONTUR, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 6; for (const x of [620, 670, 720]) { ctx.beginPath(); ctx.moveTo(x, 900); ctx.lineTo(x, 1630); ctx.stroke(); }
  daire(ctx, 750, 1250, 11, '#e2c04a', 4);
  // dut ağacı (sağ, yaprakları hafifçe salınır)
  tup(ctx, [[1080, KYB.zemin], [1060, 820]], 60, '#7a5a3c');
  const s = Math.sin(t * 0.9) * 6;
  daireKumesi(ctx, [[1060 + s, 640, 170], [930 + s, 720, 120], [1190 + s, 730, 130], [1060 + s, 480, 120]], '#6aa85a', 6);
  // toprak zemin + taş yol
  ctx.fillStyle = '#d8bf94'; ctx.fillRect(-900, KYB.zemin, W + 1800, 1400);
  ctx.beginPath(); ctx.moveTo(-900, KYB.zemin); ctx.lineTo(W + 900, KYB.zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = rgba('#b89a6c', 0.6); for (const [x, y] of [[100, 1720], [500, 1800], [860, 1700], [300, 1950]]) { ctx.beginPath(); ctx.ellipse(x, y, 70, 18, 0, 0, Math.PI * 2); ctx.fill(); }
  // sedir: arkalık (kişiden önce)
  ctx.beginPath(); ctx.rect(80, 1180, 520, 40); boya(ctx, '#a8784a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(80, 1250, 520, 34); boya(ctx, '#a8784a', KONTUR, 6);
  // sardunya saksısı (sol)
  ctx.beginPath(); ctx.moveTo(-120, KYB.zemin); ctx.lineTo(-140, 1520); ctx.lineTo(-20, 1520); ctx.lineTo(-40, KYB.zemin); ctx.closePath(); boya(ctx, '#c8703e', KONTUR, 6);
  daireKumesi(ctx, [[-110, 1490, 30], [-60, 1470, 34], [-80, 1430, 26]], '#5fa05a', 4);
  daireKumesi(ctx, [[-100, 1440, 16], [-50, 1430, 18], [-74, 1400, 14]], '#e5383b', 3);
  if (aksam > 0) { ctx.fillStyle = `rgba(255,170,90,${0.12 * aksam})`; ctx.fillRect(-900, -700, W + 1800, 3200); }
}
function sedirOn(ctx) {
  ctx.beginPath(); ctx.roundRect(60, KYB.oturak - 10, 560, 60, 10); boya(ctx, '#b88a5a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(70, KYB.oturak + 10, 540, 30); boya(ctx, '#d86a5a', null, 0);                  // minder
  ctx.fillStyle = '#f0d070'; for (let x = 90; x < 600; x += 40) ctx.fillRect(x, KYB.oturak + 18, 16, 14);
  for (const x of [90, 590]) tup(ctx, [[x, KYB.oturak + 50], [x, KYB.zemin + 10]], 22, '#8a5a3c');
}

// ---------------------------------------------------------------- ofis (gündüz): cam cephe, şehir, duvar saati, saksı; masa önde

// ---------------------------------------------------------------- masa üstü (yukarıdan): spiralli not defteri, çay bardağı, kalemlik, lamba ışığı
const DFT = { x: 540, y: 900, w: 700, h: 880, aci: -0.035 };
function masaUstu(ctx, t) {
  ctx.fillStyle = '#9a6a48'; ctx.fillRect(-700, -900, W + 1400, 4000);
  ctx.strokeStyle = 'rgba(70,40,20,0.16)'; ctx.lineWidth = 6;
  for (let y = -800; y < 2900; y += 140) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.bezierCurveTo(0, y + 30, 600, y - 30, W + 700, y + 10); ctx.stroke(); }
  lambaIsigi(ctx, 260, 360, 1200, 1.3);
  // çay (üstten): tabak, bardak ağzı, kaşık
  daire(ctx, 930, 300, 96, '#f4efe4', 6); daire(ctx, 930, 300, 60, '#c86a3a', 5); daire(ctx, 930, 300, 44, '#b04a22', 0);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(912, 282, 14, 8, -0.6, 0, Math.PI * 2); ctx.fill();
  tup(ctx, [[990, 360], [1060, 420]], 12, '#c8ccd4');
  // kalemlik (sol üst)
  daire(ctx, 110, 260, 78, '#4a7a9a', 6); daire(ctx, 110, 260, 56, '#355a74', 0);
  for (const [dx, dy, c] of [[-20, -14, '#e0a040'], [14, 10, '#c0644e'], [6, -24, '#6a9a6a']]) daire(ctx, 110 + dx, 260 + dy, 12, c, 4);
  // defter: gölge, sayfa, çizgiler, spiral
  ctx.save(); ctx.translate(DFT.x, DFT.y); ctx.rotate(DFT.aci);
  const w = DFT.w, h = DFT.h;
  ctx.fillStyle = 'rgba(40,20,10,0.22)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 18, -h / 2 + 24, w, h, 22); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); boya(ctx, '#fbf6ea', KONTUR, 7);
  ctx.strokeStyle = '#b8cce4'; ctx.lineWidth = 4;
  for (let y = -h / 2 + 170; y < h / 2 - 40; y += 118) { ctx.beginPath(); ctx.moveTo(-w / 2 + 40, y); ctx.lineTo(w / 2 - 40, y); ctx.stroke(); }
  ctx.strokeStyle = '#e8a0a0'; ctx.beginPath(); ctx.moveTo(-w / 2 + 96, -h / 2 + 90); ctx.lineTo(-w / 2 + 96, h / 2 - 20); ctx.stroke();
  for (let x = -w / 2 + 60; x < w / 2 - 30; x += 62) { daire(ctx, x, -h / 2 + 40, 13, '#6e4a38', 0); ctx.strokeStyle = '#8a8e98'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, -h / 2 + 28, 20, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  ctx.restore();
}

// ---------------------------------------------------------------- akşam tepesi: gün batımı, yumuşak tepeler, tek ağaç, çiçekler
const TPE = { zemin: 1640 };
function tepeAksam(ctx, t) {
  const g = ctx.createLinearGradient(0, -900, 0, 1500); g.addColorStop(0, '#6a78bc'); g.addColorStop(0.5, '#e89a86'); g.addColorStop(0.85, '#f6cc96'); g.addColorStop(1, '#f8e0a8');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, W + 1800, 2600);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const s = ctx.createRadialGradient(540, 1120, 40, 540, 1120, 620); s.addColorStop(0, 'rgba(255,230,160,0.55)'); s.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = s; ctx.fillRect(-200, 400, 1500, 1400); ctx.restore();
  daire(ctx, 540, 1150, 120, '#fff0c4', 0);
  ctx.save(); ctx.globalAlpha = 0.55; bulutSeritleri(ctx, t, [[-260, 300, 320], [640, 180, 260], [120, 520, 220]], '#ffe8dc'); ctx.restore();
  // uzak tepeler
  ctx.beginPath(); ctx.moveTo(-900, 1240); ctx.quadraticCurveTo(-200, 1080, 300, 1220); ctx.quadraticCurveTo(800, 1100, W + 900, 1230); ctx.lineTo(W + 900, 1700); ctx.lineTo(-900, 1700); ctx.closePath(); boya(ctx, '#b48aa0', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-900, 1380); ctx.quadraticCurveTo(100, 1250, 600, 1360); ctx.quadraticCurveTo(1000, 1300, W + 900, 1380); ctx.lineTo(W + 900, 1800); ctx.lineTo(-900, 1800); ctx.closePath(); boya(ctx, '#8ab07a', KONTUR, 6);
  // ön çayır
  ctx.beginPath(); ctx.moveTo(-900, 1540); ctx.quadraticCurveTo(540, 1470, W + 900, 1540); ctx.lineTo(W + 900, 3000); ctx.lineTo(-900, 3000); ctx.closePath(); boya(ctx, '#9cc47e', KONTUR, 6);
  // ağaç (solda, uzakta)
  tup(ctx, [[-120, 1430], [-110, 1180]], 34, '#7a5a3c');
  const sl = Math.sin(t * 0.9) * 5;
  daireKumesi(ctx, [[-110 + sl, 1100, 110], [-200 + sl, 1160, 80], [-20 + sl, 1160, 84], [-110 + sl, 1010, 80]], '#6aa85a', 6);
  // çiçekler
  const r = rastgele(31);
  for (let i = 0; i < 26; i++) { const x = -500 + r() * 2100, y = 1580 + r() * 500; daire(ctx, x, y, 9, ['#f6f0f4', '#f2c84a', '#e88a9a'][i % 3], 3); }
  // sıcak akşam tülü
  ctx.fillStyle = 'rgba(255,170,110,0.08)'; ctx.fillRect(-900, -900, W + 1800, 4000);
}

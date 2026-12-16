// ZALIMIN KIZI — mekânlar: akşamüstü yol (önden, ufka doğru perspektif), makyaj masası ve ışıklı ayna.
// Renkler düz ve doygunluğu düşük; hareket yalnızca yol çizgileri ve direklerde, o da sakin (göz yormasın).
const UFUK = 760;                                   // ufuk çizgisi (dünya y)
const yolY = z => UFUK + 900 / z;                  // derinlik z'deki zemin yüksekliği
const yolX = (X, z) => 540 + X * 600 / z;          // derinlik z'deki yatay konum

// ------------------------------------------------ akşamüstü yol: gök, uzak evler, sokak lambaları, yol çizgileri
// mesafe: kat edilen yol (birim) — çizgiler ve direkler buna göre yaklaşır
function aksamYolu(ctx, t, mesafe, isik = 0) {
  const g = ctx.createLinearGradient(0, -400, 0, UFUK + 20);
  g.addColorStop(0, '#2f3b66'); g.addColorStop(0.55, '#6c6f9e'); g.addColorStop(0.85, '#c995a8'); g.addColorStop(1, '#f2b68e');
  ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, UFUK + 620);
  // ince bulut şeritleri (çok yavaş kayar)
  ctx.fillStyle = 'rgba(255,214,200,0.35)';
  for (const [x, y, w] of [[120, 420, 380], [700, 330, 460], [420, 560, 300]]) { ctx.beginPath(); ctx.ellipse(x + t * 3, y, w / 2, 16, 0, 0, Math.PI * 2); ctx.fill(); }
  // uzak tepe + evler (ufukta)
  ctx.fillStyle = '#4a4a6e'; ctx.beginPath(); ctx.moveTo(-600, UFUK); ctx.quadraticCurveTo(100, UFUK - 120, 420, UFUK - 30); ctx.quadraticCurveTo(800, UFUK - 140, 1700, UFUK - 20); ctx.lineTo(1700, UFUK + 5); ctx.lineTo(-600, UFUK + 5); ctx.closePath(); ctx.fill();
  const r_ = rastgele(4);
  for (const [x0, x1, yon] of [[-500, 330, -1], [750, 1600, 1]]) {
    for (let x = x0; x < x1;) {
      const w = 70 + r_() * 90, h = 70 + r_() * 120, uzak = Math.abs(x - 540) / 900;
      const y = UFUK + 10 + uzak * 40;
      ctx.beginPath(); ctx.rect(x, y - h, w, h); boya(ctx, r_() < 0.5 ? '#8b7f96' : '#a08c96', KONTUR, 4);
      ctx.beginPath(); ctx.moveTo(x - 8, y - h); ctx.lineTo(x + w / 2, y - h - 34); ctx.lineTo(x + w + 8, y - h); ctx.closePath(); boya(ctx, '#6f5f73', KONTUR, 4);
      for (let yy = y - h + 18; yy < y - 26; yy += 38) for (let xx = x + 12; xx < x + w - 20; xx += 30) {
        ctx.fillStyle = r_() < 0.45 ? '#ffd58a' : '#5f5670'; ctx.fillRect(xx, yy, 14, 18);
      }
      x += w + 10;
    }
  }
  // ağaçlar (çıplak, kış akşamı)
  ctx.strokeStyle = '#3d3a52'; ctx.lineCap = 'round';
  for (const [x, h] of [[-80, 260], [1030, 300], [1180, 220]]) {
    ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x, UFUK + 60); ctx.lineTo(x, UFUK + 60 - h); ctx.stroke();
    ctx.lineWidth = 6;
    for (const [a, L, y] of [[-0.7, 90, 0.5], [0.6, 100, 0.6], [-0.5, 70, 0.8], [0.8, 60, 0.85]]) { const yy = UFUK + 60 - h * y; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + Math.sin(a) * L, yy - Math.cos(a) * L); ctx.stroke(); }
  }
  // zemin: yol + kenarlar
  ctx.fillStyle = '#4f5a4c'; ctx.fillRect(-600, UFUK, W + 1200, 2000);                     // çimen
  ctx.fillStyle = '#6f7079'; ctx.beginPath(); ctx.moveTo(yolX(-1.9, 40), yolY(40)); ctx.lineTo(yolX(1.9, 40), yolY(40)); ctx.lineTo(yolX(1.9, 0.4), yolY(0.4)); ctx.lineTo(yolX(-1.9, 0.4), yolY(0.4)); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7d7e86'; ctx.beginPath(); ctx.moveTo(yolX(-0.4, 40), yolY(40)); ctx.lineTo(yolX(0.4, 40), yolY(40)); ctx.lineTo(yolX(0.6, 0.4), yolY(0.4)); ctx.lineTo(yolX(-0.6, 0.4), yolY(0.4)); ctx.closePath(); ctx.fill();   // tekerlek izi aydınlığı
  ctx.strokeStyle = '#e9e3d6'; ctx.lineWidth = 6;
  for (const X of [-1.75, 1.75]) { ctx.beginPath(); ctx.moveTo(yolX(X, 40), yolY(40)); ctx.lineTo(yolX(X, 0.4), yolY(0.4)); ctx.stroke(); }
  // orta kesik çizgi: derinlikte 4 birim arayla, kat edilen yolla yaklaşır
  const faz = mesafe % 4;
  ctx.fillStyle = '#f2ead8';
  for (let k = 0; k < 12; k++) {
    const z0 = 0.5 + k * 4 - faz, z1 = z0 + 1.6; if (z1 < 0.5) continue;
    const a = Math.max(z0, 0.5);
    ctx.beginPath(); ctx.moveTo(yolX(-0.05, a), yolY(a)); ctx.lineTo(yolX(0.05, a), yolY(a)); ctx.lineTo(yolX(0.05, z1), yolY(z1)); ctx.lineTo(yolX(-0.05, z1), yolY(z1)); ctx.closePath(); ctx.fill();
  }
  // sokak lambaları (sağda): derinlikte 10 birim arayla
  const lf = mesafe % 10;
  for (let k = 4; k >= 0; k--) {
    const z = 1.2 + k * 10 - lf; if (z < 0.9) continue;
    const xb = yolX(2.3, z), yb = yolY(z), ust = UFUK - 1300 / z, s = 1 / z;
    ctx.strokeStyle = KONTUR; ctx.lineWidth = Math.max(3, 34 * s); ctx.beginPath(); ctx.moveTo(xb, yb); ctx.lineTo(xb, ust); ctx.lineTo(xb - 260 * s, ust - 40 * s); ctx.stroke();
    ctx.strokeStyle = '#8a8f9a'; ctx.lineWidth = Math.max(1.5, 20 * s); ctx.stroke();
    const lx = xb - 260 * s, ly = ust - 30 * s;
    const gl = ctx.createRadialGradient(lx, ly, 0, lx, ly, 260 * s);
    gl.addColorStop(0, 'rgba(255,214,140,0.55)'); gl.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = gl; ctx.fillRect(lx - 260 * s, ly - 260 * s, 520 * s, 520 * s);
    ctx.beginPath(); ctx.ellipse(lx, ly, 60 * s, 20 * s, 0, 0, Math.PI * 2); boya(ctx, '#ffe2a8', KONTUR, Math.max(2, 8 * s));
  }
  if (isik > 0) { ctx.fillStyle = `rgba(255,190,150,${0.12 * isik})`; ctx.fillRect(-600, -600, W + 1200, H + 1200); }
}

// ------------------------------------------------ makyaj masası: pembe duvar, ampullü yuvarlak ayna (kadının arkasında)
function aynaOdasi(ctx, t) {
  ctx.fillStyle = '#f3d9df'; ctx.fillRect(-500, -500, W + 1000, H + 1000);
  ctx.fillStyle = '#eccbd3'; for (let x = -480; x < W + 500; x += 120) ctx.fillRect(x, -500, 50, H + 1000);
  // ayna
  const cx = 540, cy = 860, r = 360;
  ctx.beginPath(); ctx.arc(cx, cy, r + 40, 0, Math.PI * 2); boya(ctx, '#f6e3c8', KONTUR, 8);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); boya(ctx, '#dbe9f0', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.moveTo(cx - 300, cy - 400); ctx.lineTo(cx - 200, cy - 400); ctx.lineTo(cx - 480, cy + 400); ctx.lineTo(cx - 580, cy + 400); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - 140, cy - 400); ctx.lineTo(cx - 100, cy - 400); ctx.lineTo(cx - 380, cy + 400); ctx.lineTo(cx - 420, cy + 400); ctx.closePath(); ctx.fill();
  ctx.restore();
  for (let i = 0; i < 14; i++) {            // ampuller (sabit, titremez)
    const a = -Math.PI / 2 + i / 14 * Math.PI * 2, x = cx + Math.cos(a) * (r + 40), y = cy + Math.sin(a) * (r + 40);
    const gl = ctx.createRadialGradient(x, y, 0, x, y, 60); gl.addColorStop(0, 'rgba(255,240,200,0.6)'); gl.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = gl; ctx.fillRect(x - 60, y - 60, 120, 120);
    daire(ctx, x, y, 22, '#fff6dc', 5);
  }
}
// makyaj masası (kadının önünde): üst yüzü y
function makyajMasasi(ctx, y) {
  ctx.beginPath(); ctx.rect(-500, y + 40, W + 1000, H); boya(ctx, '#f7efe9', KONTUR, 7);
  ctx.strokeStyle = '#e6d8cf'; ctx.lineWidth = 6; for (const x of [140, 540, 940]) { ctx.beginPath(); ctx.roundRect(x - 150, y + 90, 300, 140, 12); ctx.stroke(); ctx.beginPath(); ctx.roundRect(x - 30, y + 150, 60, 14, 7); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(-500, y, W + 1000, 44); boya(ctx, '#fbf6f2', KONTUR, 7);
  // masa üstü: parfüm, ruj, fırça kutusu
  ctx.beginPath(); ctx.roundRect(110, y - 110, 100, 112, 18); boya(ctx, 'rgba(240,180,200,0.85)', KONTUR, 6);
  ctx.beginPath(); ctx.rect(140, y - 140, 40, 32); boya(ctx, '#d8b26a', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(880, y - 100, 80, 102, 10); boya(ctx, '#ffffff', KONTUR, 6);
  for (const [dx, renk] of [[-18, '#e5578b'], [4, '#8f74c9'], [22, '#f6b04a']]) { ctx.beginPath(); ctx.moveTo(920 + dx, y - 100); ctx.lineTo(925 + dx * 1.3, y - 170); boya(ctx, null, KONTUR, 9); ctx.beginPath(); ctx.arc(925 + dx * 1.3, y - 172, 9, 0, Math.PI * 2); boya(ctx, renk, KONTUR, 4); }
  ctx.beginPath(); ctx.roundRect(780, y - 60, 34, 62, 6); boya(ctx, '#2c2c32', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(784, y - 60); ctx.lineTo(784, y - 92); ctx.quadraticCurveTo(797, y - 104, 810, y - 86); ctx.lineTo(810, y - 60); ctx.closePath(); boya(ctx, '#e0566e', KONTUR, 5);
}

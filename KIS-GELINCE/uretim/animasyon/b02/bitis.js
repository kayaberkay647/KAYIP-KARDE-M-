// KIŞ GELİNCE 2. Bölüm — bitiş kartı: Baran'ın resim defteri; üç sürgülü kapı (üstteki açık), kapıda kırmızı atkılı kız
const C = require('../cekirdek');
const { mum, tara } = require('../bitis');
const { W, H, tohum, kis, lerp, cikis } = C;

function daire(cx, cy, r, n = 16) { const p = []; for (let i = 0; i <= n; i++) p.push([cx + Math.cos(i / n * 6.283) * r, cy + Math.sin(i / n * 6.283) * r]); return p; }

function ciz(ctx, S) {
  const u = S.u;
  ctx.fillStyle = '#f3ecdd'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(C.kagitDoku(), 0, 0);
  ctx.fillStyle = C.radyalGrad(ctx, W / 2, H * 0.45, H * 0.3, H * 0.8, [[0, 'rgba(120,90,60,0)'], [1, 'rgba(120,90,60,0.22)']]); ctx.fillRect(0, 0, W, H);
  const a = (t0, sure) => kis((u - t0) / sure);
  // Kara Dağ (solda, arkada)
  const dag = [[60, 900], [260, 470], [330, 380], [400, 470], [640, 900]];
  tara(ctx, dag, a(0.4, 0.6), '#3d4458', 10, 3, 0.7);
  mum(ctx, dag, a(0.3, 0.5), '#2a2f40', 9, 1);
  const kar = [[268, 490], [330, 380], [392, 490], [360, 468], [330, 495], [300, 468], [268, 490]];
  tara(ctx, kar, a(0.75, 0.25), '#ffffff', 8, 4, 0.95);
  mum(ctx, kar, a(0.7, 0.3), '#9fb0c8', 5, 2);
  // sarı ışık: yamaçta, köye inmiş
  const li = a(0.95, 0.3);
  if (li > 0) { for (let k = 0; k < 30 * li; k++) { const an = k * 0.9, rr = 5 + (k % 6) * 4; mum(ctx, [[470 + Math.cos(an) * rr, 760 + Math.sin(an) * rr], [470 + Math.cos(an + 2.4) * rr, 760 + Math.sin(an + 2.4) * rr]], 1, '#f2c230', 9, 50 + k); }
    C.isik(ctx, 470, 760, 100 * li, '#ffd34a', 0.35, 'source-over'); }
  // yer
  mum(ctx, [[80, 1150], [400, 1140], [700, 1155], [1000, 1145]], a(0.1, 0.5), '#8a7a5a', 5, 60);
  // kapı (sağda): kasa + kanat
  const kx = 600, ky = 640, kw = 300, kh = 510;
  mum(ctx, [[kx, ky + kh], [kx, ky], [kx + kw, ky], [kx + kw, ky + kh]], a(1.1, 0.45), '#5a3a26', 9, 70);
  tara(ctx, [[kx + 12, ky + kh], [kx + 12, ky + 12], [kx + kw - 12, ky + 12], [kx + kw - 12, ky + kh]], a(1.35, 0.4), '#8a5a3a', 11, 71, 0.6);
  // üç sürgü — en üstteki açık
  [0.24, 0.5, 0.76].forEach((f, i) => {
    const y = ky + kh * f, acik = i === 0;
    const x0 = kx + kw - 120, x1 = acik ? kx + kw - 40 : kx + kw + 30;
    mum(ctx, [[x0, y], [x1, y]], a(1.7 + i * 0.12, 0.15), '#4a4a50', 10, 80 + i);
    if (!acik) mum(ctx, [[kx + kw + 18, y - 16], [kx + kw + 18, y + 16]], a(1.75 + i * 0.12, 0.1), '#4a4a50', 8, 90 + i);
  });
  // üst sürgünün yuvası boş: kırmızı halka ile işaretli
  const hl = a(2.15, 0.35);
  if (hl > 0) mum(ctx, daire(kx + kw - 10, ky + kh * 0.24, 46, 20), hl, '#c0392b', 5, 95);
  // kapının önünde kırmızı atkılı, uzun saçlı küçük kız (arkadan)
  const cX = 770, cY = 1152;
  ctx.save(); ctx.translate(cX, cY); ctx.scale(1.65, 1.65); ctx.translate(-cX, -cY);
  mum(ctx, [[cX, cY - 92], [cX - 26, cY - 20], [cX + 26, cY - 20], [cX, cY - 92]], a(2.3, 0.25), '#c9bfdc', 9, 100);
  tara(ctx, [[cX - 18, cY - 150], [cX + 18, cY - 150], [cX + 24, cY - 70], [cX - 24, cY - 70]], a(2.45, 0.25), '#211b1e', 5, 101, 0.9);
  mum(ctx, daire(cX, cY - 128, 17), a(2.4, 0.15), '#211b1e', 6, 102);
  mum(ctx, [[cX - 22, cY - 96], [cX + 22, cY - 96], [cX + 36, cY - 54 + Math.sin(u * 5) * 3]], a(2.55, 0.25), '#c0392b', 8, 103);
  mum(ctx, [[cX - 10, cY - 20], [cX - 12, cY]], a(2.6, 0.1), '#e9c3ab', 5, 104); mum(ctx, [[cX + 10, cY - 20], [cX + 12, cY]], a(2.65, 0.1), '#e9c3ab', 5, 105);
  ctx.restore();
  // karda küçük ayak izleri
  const iz = a(2.7, 0.4);
  for (let i = 0; i < 6 * iz; i++) { const x = cX - 90 - i * 70, y = cY + 20 + (i % 2) * 12; ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#5a8fd0'; ctx.beginPath(); ctx.ellipse(x, y, 10, 6, 0, 0, 7); ctx.fill(); ctx.restore(); }
  // mavi kar taneleri
  const kg = a(2.6, 0.4);
  if (kg > 0) { const r = tohum(72); for (let i = 0; i < 24; i++) { const x = 90 + r() * 900, y0 = 240 + r() * 820, sp = 20 + r() * 25; const y = y0 + (u - 2.6) * sp; const rr = 7 + r() * 6;
    ctx.save(); ctx.globalAlpha = kg * 0.85; ctx.strokeStyle = '#5a8fd0'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const an = k * Math.PI / 3 + i; ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * rr, y - Math.sin(an) * rr); ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); ctx.stroke(); }
    ctx.restore(); } }
  // yazılar
  const t1 = a(2.55, 0.9);
  if (t1 > 0) {
    const metin = 'Üç sürgüden biri açılmıştı...';
    const n = Math.floor(metin.length * t1);
    ctx.save(); ctx.font = '66px ElYazisi'; ctx.fillStyle = '#3a3040'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const gen = ctx.measureText(metin).width;
    ctx.fillText(metin.slice(0, n), W / 2 - gen / 2, 1330);
    ctx.restore();
  }
  const t2 = a(3.25, 0.45);
  if (t2 > 0) {
    ctx.save(); ctx.globalAlpha = t2; ctx.font = 'bold 84px Sans2'; ctx.fillStyle = '#c0392b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const sc = lerp(1.12, 1, cikis(t2)); ctx.translate(W / 2, 1480); ctx.scale(sc, sc);
    ctx.letterSpacing = '6px'; ctx.fillText('3. BÖLÜM YAKINDA', 0, 0);
    ctx.restore();
  }
  const t3 = a(3.65, 0.5);
  if (t3 > 0) {
    ctx.save(); ctx.globalAlpha = t3 * 0.85; ctx.font = '54px Serif2'; ctx.fillStyle = '#5a5560'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '18px'; ctx.fillText('KIŞ GELİNCE', W / 2 + 9, 1600);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = t3 * 0.5; ctx.strokeStyle = '#5a5560'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 220, 1650); ctx.lineTo(W / 2 + 220, 1650); ctx.stroke(); ctx.restore();
  }
  const g = 1 - kis(u / 0.35); if (g > 0) { ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(0, 0, W, H); }
  const c2 = kis((u - (S.d - 0.45)) / 0.45); if (c2 > 0) { ctx.fillStyle = `rgba(0,0,0,${c2})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { ciz };

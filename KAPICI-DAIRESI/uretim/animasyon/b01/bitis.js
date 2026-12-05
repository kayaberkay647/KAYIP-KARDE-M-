// KAPICI DAİRESİ 1. Bölüm — bitiş kartı: Arda'nın mum boya resmi.
// Apartmanın kesiti: karanlık pencereler, kapılarda çöp torbaları (9 numara kırmızı halkalı),
// bodrumda yanan kazan; gri önlüklü bıyıklı adam ve elinde kürek tutan gözlüklü kız.
const C = require('../cekirdek');
const { mum, tara } = require('../mumboya');
const { W, H, tohum, kis, lerp, cikis } = C;

function daire(cx, cy, r, n = 18, ry = r) { const p = []; for (let i = 0; i <= n; i++) p.push([cx + Math.cos(i / n * 6.283) * r, cy + Math.sin(i / n * 6.283) * ry]); return p; }
function torbaCiz(ctx, x, y, f, seed) { // küçük siyah çöp torbası (taban ortası)
  const p = [[x - 20, y], [x - 24, y - 26], [x - 10, y - 42], [x - 4, y - 50], [x - 12, y - 60], [x, y - 52], [x + 12, y - 60], [x + 4, y - 50], [x + 10, y - 42], [x + 24, y - 26], [x + 20, y], [x - 20, y]];
  tara(ctx, p, f, '#1d1e22', 5, seed, 0.9); mum(ctx, p, f, '#111114', 4, seed + 1);
}

function ciz(ctx, S) {
  const u = S.u;
  ctx.fillStyle = '#f3ecdd'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(C.kagitDoku(), 0, 0);
  ctx.fillStyle = C.radyalGrad(ctx, W / 2, H * 0.42, H * 0.3, H * 0.8, [[0, 'rgba(120,90,60,0)'], [1, 'rgba(120,90,60,0.22)']]); ctx.fillRect(0, 0, W, H);
  const a = (t0, sure) => kis((u - t0) / sure);

  // --- bina: dış hat, çatı, baca ---
  const X0 = 250, X1 = 830, Y0 = 330, ZEM = 1100, BOD = 1330;
  const kat = [330, 484, 638, 792, 946, 1100];
  mum(ctx, [[X0, ZEM], [X0, Y0], [X1, Y0], [X1, ZEM]], a(0.1, 0.6), '#7a5a3a', 8, 1);
  mum(ctx, [[X0 - 30, Y0 + 4], [540, 200], [X1 + 30, Y0 + 4]], a(0.35, 0.4), '#a8553a', 9, 2);
  tara(ctx, [[X0 - 20, Y0], [540, 210], [X1 + 20, Y0]], a(0.5, 0.35), '#c46e4f', 9, 3, 0.55);
  mum(ctx, [[700, 252], [700, 170], [745, 170], [745, 275]], a(0.6, 0.25), '#5a4a40', 7, 4);
  // bacadan çıkan koyu duman
  mum(ctx, [[722, 165], [700, 130], [735, 100], [705, 65], [740, 30], [715, -5]], a(0.85, 0.6), '#4a4550', 10, 5);
  // katlar
  for (let i = 1; i < 5; i++) mum(ctx, [[X0, kat[i]], [X1, kat[i]]], a(0.3 + i * 0.06, 0.3), '#7a5a3a', 5, 10 + i);
  // zemin ve bodrum
  mum(ctx, [[60, ZEM], [X0, ZEM], [X1, ZEM], [1020, ZEM]], a(0.2, 0.5), '#6a5a3a', 7, 20);
  tara(ctx, [[X0, ZEM + 6], [X1, ZEM + 6], [X1, BOD], [X0, BOD]], a(0.55, 0.5), '#3a2e2a', 10, 21, 0.75);
  mum(ctx, [[X0, ZEM], [X0, BOD], [X1, BOD], [X1, ZEM]], a(0.5, 0.4), '#2a201c', 7, 22);

  // --- pencereler: hepsi karanlık ---
  for (let i = 0; i < 5; i++) for (const px of [300, 660]) {
    const y = kat[i] + 30, w = 120, h = 82;
    const pw = [[px, y], [px + w, y], [px + w, y + h], [px, y + h]];
    tara(ctx, pw, a(0.7 + i * 0.05, 0.25), '#1c2748', 7, 30 + i * 2 + px, 0.85);
    mum(ctx, [...pw, [px, y]], a(0.65 + i * 0.05, 0.2), '#2a2230', 4, 40 + i * 2 + px);
    mum(ctx, [[px + w / 2, y], [px + w / 2, y + h]], a(0.8 + i * 0.05, 0.1), '#2a2230', 3, 50 + i + px);
  }
  // merdiven (ortada zikzak)
  const mer = []; for (let i = 0; i <= 10; i++) mer.push([i % 2 ? 470 : 610, lerp(Y0 + 40, ZEM - 12, i / 10)]);
  mum(ctx, mer, a(0.9, 0.7), '#8a7a6a', 5, 60);

  // --- kapılarda torbalar; 9 numara (4. kat) kırmızı halkalı ---
  for (let i = 0; i < 5; i++) torbaCiz(ctx, 445 + (i % 2) * 190, kat[i + 1] - 8, a(1.45 + i * 0.08, 0.2), 70 + i * 3);
  const h9 = a(2.0, 0.35);
  if (h9 > 0) {
    mum(ctx, daire(635, kat[2] - 34, 52, 22, 44), h9, '#c0392b', 6, 90);
    ctx.save(); ctx.globalAlpha = kis(h9 * 2); ctx.font = 'bold 40px ElYazisi'; ctx.fillStyle = '#c0392b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('9', 700, kat[2] - 74); ctx.restore();
  }

  // --- bodrum: kazan ve ateş ---
  const kz = [[280, BOD - 10], [280, ZEM + 50], [400, ZEM + 50], [400, BOD - 10]];
  tara(ctx, kz, a(1.0, 0.3), '#2b2b30', 8, 100, 0.85); mum(ctx, [...kz, kz[0]], a(0.95, 0.25), '#111114', 6, 101);
  const ates = a(1.2, 0.4), tit = Math.sin(u * 9) * 4;
  if (ates > 0) {
    tara(ctx, [[300, BOD - 50], [300, ZEM + 110], [380, ZEM + 110], [380, BOD - 50]], ates, '#ff8a2a', 7, 102, 0.95);
    mum(ctx, [[305, BOD - 55], [320, ZEM + 120 + tit], [335, ZEM + 150], [345, ZEM + 105 - tit], [360, ZEM + 145], [375, ZEM + 118 + tit]], ates, '#e0331f', 7, 103);
    C.isik(ctx, 340, ZEM + 150, 150 * ates, '#ff9a3a', 0.3, 'source-over');
  }
  // gri önlüklü, bıyıklı adam (sol)
  const ad = a(1.55, 0.5);
  if (ad > 0) {
    const ax = 470, ay = ZEM + 70;
    tara(ctx, daire(ax, ay, 19), ad, '#e2b896', 5, 109, 0.9);
    mum(ctx, daire(ax, ay, 20), ad, '#5a4030', 5, 110);
    mum(ctx, [[ax - 14, ay + 9], [ax, ay + 4], [ax + 14, ay + 9]], ad, '#e8e4dc', 7, 111); // bıyık
    mum(ctx, [[ax, ay + 20], [ax, ay + 110]], ad, '#5a4f45', 7, 112);
    tara(ctx, [[ax - 18, ay + 45], [ax + 18, ay + 45], [ax + 24, ay + 115], [ax - 24, ay + 115]], ad, '#8e9194', 6, 113, 0.9); // önlük
    mum(ctx, [[ax, ay + 110], [ax - 16, ay + 170]], ad, '#3d3a38', 7, 114); mum(ctx, [[ax, ay + 110], [ax + 16, ay + 170]], ad, '#3d3a38', 7, 115);
    mum(ctx, [[ax, ay + 45], [ax + 34, ay + 70]], ad, '#d8d2c4', 6, 116);
    ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffb04a'; for (const dx of [-7, 7]) { ctx.beginPath(); ctx.arc(ax + dx, ay - 4, 3.5, 0, 7); ctx.fill(); } ctx.restore(); // ateş gözler
  }
  // elinde kürek tutan gözlüklü kız (sağ)
  const kz2 = a(1.85, 0.5);
  if (kz2 > 0) {
    const gx = 640, gy = ZEM + 74;
    tara(ctx, daire(gx, gy, 19), kz2, '#f3d2bb', 5, 119, 0.9); // yüz
    tara(ctx, [[gx - 24, gy - 24], [gx + 24, gy - 24], [gx + 24, gy - 8], [gx - 24, gy - 8]], kz2, '#211c26', 5, 120, 0.95); // kâkül
    mum(ctx, [[gx - 21, gy - 8], [gx - 24, gy + 18]], kz2, '#211c26', 6, 132); mum(ctx, [[gx + 21, gy - 8], [gx + 24, gy + 18]], kz2, '#211c26', 6, 133);
    mum(ctx, daire(gx, gy, 20), kz2, '#4a3328', 5, 121);
    mum(ctx, daire(gx - 8, gy + 2, 7, 10), kz2, '#4a3328', 3, 122); mum(ctx, daire(gx + 8, gy + 2, 7, 10), kz2, '#4a3328', 3, 123); // gözlük
    tara(ctx, [[gx, gy + 22], [gx - 30, gy + 112], [gx + 30, gy + 112]], kz2, '#d9a033', 6, 124, 0.85); // hırka
    mum(ctx, [[gx, gy + 22], [gx - 30, gy + 112], [gx + 30, gy + 112], [gx, gy + 22]], kz2, '#a87a1a', 5, 125);
    mum(ctx, [[gx - 10, gy + 112], [gx - 14, gy + 166]], kz2, '#c9bfe0', 7, 126); mum(ctx, [[gx + 10, gy + 112], [gx + 14, gy + 166]], kz2, '#c9bfe0', 7, 127);
    // kürek
    mum(ctx, [[gx + 40, gy + 160], [gx + 70, gy - 20]], a(2.1, 0.3), '#8a5a32', 7, 128);
    const kb = a(2.3, 0.2);
    tara(ctx, [[gx + 54, gy - 20], [gx + 92, gy - 14], [gx + 88, gy - 78], [gx + 62, gy - 84]], kb, '#7b7e86', 5, 129, 0.9);
    mum(ctx, [[gx + 54, gy - 20], [gx + 92, gy - 14], [gx + 88, gy - 78], [gx + 62, gy - 84], [gx + 54, gy - 20]], kb, '#4a4c54', 4, 130);
    mum(ctx, [[gx, gy + 50], [gx + 52, gy + 64]], kz2, '#f3d2bb', 6, 131);
  }

  // --- yazılar ---
  const t1 = a(2.5, 0.9);
  if (t1 > 0) {
    const metin = 'Kazan bu gece doydu mu?';
    const n = Math.floor(metin.length * t1);
    ctx.save(); ctx.font = '68px ElYazisi'; ctx.fillStyle = '#3a3040'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const gen = ctx.measureText(metin).width;
    ctx.fillText(metin.slice(0, n), W / 2 - gen / 2, 1450);
    ctx.restore();
  }
  const t2 = a(3.3, 0.45);
  if (t2 > 0) {
    ctx.save(); ctx.globalAlpha = t2; ctx.font = 'bold 84px Sans2'; ctx.fillStyle = '#c0392b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const sc = lerp(1.12, 1, cikis(t2)); ctx.translate(W / 2, 1590); ctx.scale(sc, sc);
    ctx.letterSpacing = '6px'; ctx.fillText('2. BÖLÜM YAKINDA', 0, 0);
    ctx.restore();
  }
  const t3 = a(3.7, 0.5);
  if (t3 > 0) {
    ctx.save(); ctx.globalAlpha = t3 * 0.85; ctx.font = '54px Serif2'; ctx.fillStyle = '#5a5560'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '16px'; ctx.fillText('KAPICI DAİRESİ', W / 2 + 8, 1710);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = t3 * 0.5; ctx.strokeStyle = '#5a5560'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 240, 1760); ctx.lineTo(W / 2 + 240, 1760); ctx.stroke(); ctx.restore();
  }
  const g = 1 - kis(u / 0.35); if (g > 0) { ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(0, 0, W, H); }
  const c2 = kis((u - (S.d - 0.45)) / 0.45); if (c2 > 0) { ctx.fillStyle = `rgba(0,0,0,${c2})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { ciz };

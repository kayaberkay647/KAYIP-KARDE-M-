// KAPICI DAİRESİ 2. Sezon 1. Bölüm — bitiş kartı: Arda'nın mum boya resmi.
// Altı katlı apartman (en üst pencere turuncu), yanında asansör kulesi; tepede topuzlu, kırmızı rujlu kadın elinde anahtar;
// aşağıda gözlüklü abla ile çocuk. "Altıya basma abla" · 2. BÖLÜM YAKINDA · KAPICI DAİRESİ · 2. SEZON
const C = require('../cekirdek');
const { mum, tara } = require('../mumboya');
const D = require('../b02/ortak2');
const F = require('../b04/ortak4');
const { W, H, kis, lerp, cikis } = C;

function cizimTopuzlu(ctx, x, y, sc, f, seed) { // baş merkezi
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  tara(ctx, D.daire(2, -28, 13), f, '#8a3a22', 5, seed, 0.95); mum(ctx, D.daire(2, -28, 14), f, '#5a2a18', 4, seed + 1); // topuz
  tara(ctx, D.daire(0, 0, 18), f, '#f3d6c0', 5, seed + 2, 0.9); mum(ctx, D.daire(0, 0, 19), f, '#8a3a22', 5, seed + 3);
  mum(ctx, [[-18, -6], [0, -16], [18, -6]], f, '#8a3a22', 7, seed + 4);
  mum(ctx, [[-6, -2], [-6, 2]], f, '#2a2a30', 4, seed + 5); mum(ctx, [[6, -2], [6, 2]], f, '#2a2a30', 4, seed + 6);
  mum(ctx, [[-7, 9], [0, 12], [7, 9]], f, '#d0202a', 5, seed + 7); // kırmızı ruj
  tara(ctx, [[0, 22], [-30, 112], [30, 112]], f, '#c08a50', 6, seed + 8, 0.85);
  mum(ctx, [[0, 22], [-30, 112], [30, 112], [0, 22]], f, '#7a5230', 5, seed + 9);
  for (let i = 0; i < 5; i++) mum(ctx, D.daire(-10 + i * 5, 26 + Math.sin(i / 4 * Math.PI) * 6, 2.5, 6), f, '#ffffff', 3, seed + 10 + i); // inciler
  mum(ctx, [[-10, 112], [-12, 160]], f, '#3a3036', 6, seed + 16); mum(ctx, [[10, 112], [12, 160]], f, '#3a3036', 6, seed + 17);
  mum(ctx, [[-12, 40], [-40, 80]], f, '#c08a50', 7, seed + 18); mum(ctx, [[12, 40], [44, 6]], f, '#c08a50', 7, seed + 19);
  // elinde anahtar
  const af = kis((f - 0.5) / 0.5);
  mum(ctx, D.daire(54, -2, 9), af, '#d9a020', 4, seed + 20); mum(ctx, [[58, 6], [72, 40], [80, 36], [76, 46]], af, '#d9a020', 4, seed + 21);
  ctx.restore();
}

function ciz(ctx, S) {
  const u = S.u;
  ctx.fillStyle = '#f3ecdd'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(C.kagitDoku(), 0, 0);
  ctx.fillStyle = C.radyalGrad(ctx, W / 2, H * 0.42, H * 0.3, H * 0.8, [[0, 'rgba(120,90,60,0)'], [1, 'rgba(120,90,60,0.22)']]); ctx.fillRect(0, 0, W, H);
  const a = (t0, sure) => kis((u - t0) / sure);

  // --- gece gökyüzü, ay ---
  tara(ctx, [[60, 120], [1020, 120], [1020, 820], [60, 820]], a(0.05, 0.4), '#2e3a6a', 12, 2, 0.35);
  mum(ctx, D.daire(860, 220, 50), a(0.2, 0.3), '#f0e0a0', 7, 3);
  for (let i = 0; i < 6; i++) mum(ctx, D.daire(120 + i * 140, 170 + (i % 2) * 60, 5), a(0.25, 0.3), '#f0e0a0', 4, 5 + i);
  // --- altı katlı apartman ---
  const AX = 260, AW = 420, ZEM = 1200, KAT = 112, AY = ZEM - KAT * 6;
  tara(ctx, [[AX, ZEM], [AX, AY], [AX + AW, AY], [AX + AW, ZEM]], a(0.3, 0.5), '#d9b48a', 10, 20, 0.6);
  mum(ctx, [[AX, ZEM], [AX, AY], [AX + AW, AY], [AX + AW, ZEM], [AX, ZEM]], a(0.3, 0.4), '#6a4a30', 7, 21);
  for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) {
    const wx = AX + 40 + k * 130, wy = AY + 22 + r * KAT, ust = r === 0;
    const ff = a(0.55 + (r * 3 + k) * 0.015, 0.2);
    tara(ctx, [[wx, wy], [wx + 80, wy], [wx + 80, wy + 66], [wx, wy + 66]], ff, ust ? '#ff8a2a' : '#4a5a8a', 5, 30 + r * 3 + k, 0.85);
    mum(ctx, [[wx, wy], [wx + 80, wy], [wx + 80, wy + 66], [wx, wy + 66], [wx, wy]], ff, '#3a2a20', 4, 60 + r * 3 + k);
  }
  // --- asansör kulesi (sağda, binadan yüksek) ---
  const KX = AX + AW + 10;
  tara(ctx, [[KX, ZEM], [KX, AY - 90], [KX + 90, AY - 90], [KX + 90, ZEM]], a(0.7, 0.4), '#9ac0d8', 8, 80, 0.6);
  mum(ctx, [[KX, ZEM], [KX, AY - 90], [KX + 90, AY - 90], [KX + 90, ZEM], [KX, ZEM]], a(0.7, 0.4), '#3a5a70', 6, 81);
  tara(ctx, [[KX + 12, AY - 70], [KX + 78, AY - 70], [KX + 78, AY], [KX + 12, AY]], a(0.9, 0.3), '#e0e4e8', 5, 82, 0.9);
  mum(ctx, [[KX + 45, AY - 50], [KX + 45, AY - 20]], a(0.95, 0.2), '#d0202a', 5, 83); mum(ctx, D.daire(KX + 45, AY - 38, 16), a(0.95, 0.2), '#d0202a', 4, 84);
  mum(ctx, [[40, ZEM], [1040, ZEM]], a(0.4, 0.3), '#6a8a4a', 8, 70);
  // --- tepede: topuzlu kadın, elinde anahtar ---
  cizimTopuzlu(ctx, AX + AW / 2, AY - 170, 0.95, a(1.1, 0.6), 100);
  // --- aşağıda: gözlüklü abla ve çocuk ---
  const sc = 1.25;
  D.cizimKiz(ctx, 760, ZEM - 168 * sc, sc, a(1.4, 0.5), 60, { kurek: false });
  F.cizimCocuk(ctx, 900, ZEM - 112 * sc, sc, a(1.6, 0.5), 90);

  // --- yazılar ---
  const t1 = a(2.2, 0.8);
  if (t1 > 0) {
    const metin = 'Altıya basma abla';
    const n = Math.floor(metin.length * t1);
    ctx.save(); ctx.font = '70px ElYazisi'; ctx.fillStyle = '#3a3040'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const gen = ctx.measureText(metin).width;
    ctx.fillText(metin.slice(0, n), W / 2 - gen / 2, 1400);
    ctx.restore();
  }
  const t2 = a(3.0, 0.45);
  if (t2 > 0) {
    ctx.save(); ctx.globalAlpha = t2; ctx.font = 'bold 80px Sans2'; ctx.fillStyle = '#c0392b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const s2 = lerp(1.12, 1, cikis(t2)); ctx.translate(W / 2, 1560); ctx.scale(s2, s2);
    ctx.letterSpacing = '6px'; ctx.fillText('2. BÖLÜM YAKINDA', 0, 0);
    ctx.restore();
  }
  const t3 = a(3.5, 0.5);
  if (t3 > 0) {
    ctx.save(); ctx.globalAlpha = t3 * 0.85; ctx.font = '50px Serif2'; ctx.fillStyle = '#5a5560'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '12px'; ctx.fillText('KAPICI DAİRESİ · 2. SEZON', W / 2 + 6, 1690);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = t3 * 0.5; ctx.strokeStyle = '#5a5560'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 260, 1740); ctx.lineTo(W / 2 + 260, 1740); ctx.stroke(); ctx.restore();
  }
  const g = 1 - kis(u / 0.35); if (g > 0) { ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(0, 0, W, H); }
  const c2 = kis((u - (S.d - 0.5)) / 0.45); if (c2 > 0) { ctx.fillStyle = `rgba(0,0,0,${c2})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { ciz };

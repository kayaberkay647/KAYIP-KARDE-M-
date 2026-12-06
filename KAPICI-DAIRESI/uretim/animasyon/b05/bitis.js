// KAPICI DAİRESİ 5. Bölüm (sezon finali) — bitiş kartı: Arda'nın mum boya resmi.
// Bacasından duman çıkmayan apartman; önünde el ele gözlüklü abla, pembe sabahlıklı teyze ve küçük çocuk;
// gökyüzünde el sallayan bıyıklı amca ile genç bir kadın; bir köşede duvara dayalı kürek.
const C = require('../cekirdek');
const { mum, tara } = require('../mumboya');
const D = require('../b02/ortak2');
const T = require('../b03/ortak3');
const F = require('../b04/ortak4');
const { W, H, kis, lerp, cikis } = C;

function cizimGencKadin(ctx, x, y, sc, f, seed) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  tara(ctx, D.daire(0, 0, 18), f, '#f3d6c0', 5, seed, 0.9); mum(ctx, D.daire(0, 0, 19), f, '#6a4a30', 5, seed + 1);
  mum(ctx, [[-18, -8], [-24, 40]], f, '#6a4a30', 8, seed + 2); mum(ctx, [[18, -8], [24, 40]], f, '#6a4a30', 8, seed + 3);
  mum(ctx, [[-7, 6], [7, 6]], f, '#a04040', 3, seed + 4);
  tara(ctx, [[0, 22], [-32, 120], [32, 120]], f, '#8fa8c8', 6, seed + 5, 0.85);
  mum(ctx, [[0, 22], [-32, 120], [32, 120], [0, 22]], f, '#5a7090', 5, seed + 6);
  mum(ctx, [[-10, 120], [-12, 166]], f, '#6a5040', 6, seed + 7); mum(ctx, [[10, 120], [12, 166]], f, '#6a5040', 6, seed + 8);
  mum(ctx, [[10, 40], [44, -10]], f, '#e9dfc8', 7, seed + 9); mum(ctx, [[-10, 40], [-34, 84]], f, '#e9dfc8', 7, seed + 10);
  ctx.restore();
}

function ciz(ctx, S) {
  const u = S.u;
  ctx.fillStyle = '#f3ecdd'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(C.kagitDoku(), 0, 0);
  ctx.fillStyle = C.radyalGrad(ctx, W / 2, H * 0.42, H * 0.3, H * 0.8, [[0, 'rgba(120,90,60,0)'], [1, 'rgba(120,90,60,0.22)']]); ctx.fillRect(0, 0, W, H);
  const a = (t0, sure) => kis((u - t0) / sure);

  // --- gökyüzü, güneş ---
  tara(ctx, [[60, 140], [1020, 140], [1020, 760], [60, 760]], a(0.05, 0.4), '#bcd8f0', 12, 2, 0.3);
  mum(ctx, D.daire(900, 250, 60), a(0.2, 0.3), '#f0b020', 7, 3);
  for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283; mum(ctx, [[900 + Math.cos(an) * 78, 250 + Math.sin(an) * 78], [900 + Math.cos(an) * 110, 250 + Math.sin(an) * 110]], a(0.3, 0.3), '#f0b020', 5, 4 + i); }
  // --- apartman: bacasından duman YOK ---
  const AX = 300, AY = 520, AW = 480, ZEM = 1180;
  tara(ctx, [[AX, ZEM], [AX, AY], [AX + AW, AY], [AX + AW, ZEM]], a(0.3, 0.5), '#d9b48a', 10, 20, 0.6);
  mum(ctx, [[AX, ZEM], [AX, AY], [AX + AW, AY], [AX + AW, ZEM]], a(0.3, 0.4), '#6a4a30', 7, 21);
  tara(ctx, [[AX + AW - 120, AY], [AX + AW - 120, AY - 90], [AX + AW - 70, AY - 90], [AX + AW - 70, AY]], a(0.5, 0.3), '#8a5a3a', 6, 22, 0.9);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const wx = AX + 50 + k * 150, wy = AY + 40 + r * 140; tara(ctx, [[wx, wy], [wx + 80, wy], [wx + 80, wy + 80], [wx, wy + 80]], a(0.55 + (r * 3 + k) * 0.02, 0.2), '#fff0a0', 5, 30 + r * 3 + k, 0.8); mum(ctx, [[wx, wy], [wx + 80, wy], [wx + 80, wy + 80], [wx, wy + 80], [wx, wy]], a(0.55 + (r * 3 + k) * 0.02, 0.2), '#6a4a30', 4, 50 + r * 3 + k); }
  mum(ctx, [[60, ZEM], [1020, ZEM]], a(0.4, 0.3), '#6a8a4a', 8, 70);
  // kürek: duvara dayalı (sol köşe)
  const kf = a(0.8, 0.4);
  mum(ctx, [[AX - 40, ZEM], [AX - 10, ZEM - 260]], kf, '#8a5a32', 7, 80);
  tara(ctx, [[AX - 58, ZEM], [AX - 22, ZEM + 4], [AX - 18, ZEM - 60], [AX - 50, ZEM - 64]], kf, '#7b7e86', 5, 81, 0.9);

  // --- el ele: Defne, Emine, Arda ---
  const sc = 1.3;
  T.cizimEmine(ctx, 330, ZEM - 168 * sc, sc, a(1.0, 0.45), 40, { kolX: 46, kolY: 70 });
  D.cizimKiz(ctx, 520, ZEM - 168 * sc, sc, a(1.2, 0.5), 60, { kurek: false });
  F.cizimCocuk(ctx, 700, ZEM - 112 * sc, sc, a(1.4, 0.5), 90);
  const ef = a(1.7, 0.3);
  mum(ctx, [[380, ZEM - 120], [470, ZEM - 120]], ef, '#c0392b', 5, 95); mum(ctx, [[570, ZEM - 120], [660, ZEM - 100]], ef, '#c0392b', 5, 96);
  // --- gökyüzünde: Rıza ve Selin el sallar ---
  const gf = a(1.8, 0.6), sal = Math.sin(u * 5) * 8;
  D.cizimAmca(ctx, 260, 250 + sal * 0.3, 1.0, gf, 100, { kol: -120 });
  cizimGencKadin(ctx, 400, 260 - sal * 0.3, 1.0, gf, 120);
  if (gf > 0.5) for (let i = 0; i < 5; i++) mum(ctx, D.daire(200 + i * 60, 470 + (i % 2) * 12, 22, 12, 14), kis((gf - 0.5) * 2), '#ffffff', 5, 130 + i);

  // --- yazılar ---
  const t1 = a(2.4, 0.8);
  if (t1 > 0) {
    const metin = 'Teşekkürler Rıza Amca';
    const n = Math.floor(metin.length * t1);
    ctx.save(); ctx.font = '66px ElYazisi'; ctx.fillStyle = '#3a3040'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const gen = ctx.measureText(metin).width;
    ctx.fillText(metin.slice(0, n), W / 2 - gen / 2, 1400);
    ctx.restore();
  }
  const t2 = a(3.2, 0.45);
  if (t2 > 0) {
    ctx.save(); ctx.globalAlpha = t2; ctx.font = 'bold 84px Sans2'; ctx.fillStyle = '#c0392b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const s2 = lerp(1.12, 1, cikis(t2)); ctx.translate(W / 2, 1560); ctx.scale(s2, s2);
    ctx.letterSpacing = '6px'; ctx.fillText('SEZON FİNALİ', 0, 0);
    ctx.restore();
  }
  const t3 = a(3.6, 0.5);
  if (t3 > 0) {
    ctx.save(); ctx.globalAlpha = t3 * 0.85; ctx.font = '54px Serif2'; ctx.fillStyle = '#5a5560'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '16px'; ctx.fillText('KAPICI DAİRESİ', W / 2 + 8, 1690);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = t3 * 0.5; ctx.strokeStyle = '#5a5560'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 240, 1740); ctx.lineTo(W / 2 + 240, 1740); ctx.stroke(); ctx.restore();
  }
  const g = 1 - kis(u / 0.35); if (g > 0) { ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(0, 0, W, H); }
  const c2 = kis((u - (S.d - 0.5)) / 0.45); if (c2 > 0) { ctx.fillStyle = `rgba(0,0,0,${c2})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { ciz };

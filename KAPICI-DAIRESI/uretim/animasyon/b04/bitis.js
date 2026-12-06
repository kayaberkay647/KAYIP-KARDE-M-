// KAPICI DAİRESİ 4. Bölüm — bitiş kartı: Arda'nın mum boya resmi.
// Holde "1" numaralı kapı: önünde ekmek yok, altından alevler sızıyor; terleyen kalın gözlüklü amca,
// yanında önlüklü, elinde kürekle gözlüklü abla. Kapıdaki "1" kırmızı mum boyayla daire içine alınır.
const C = require('../cekirdek');
const { mum, tara } = require('../mumboya');
const D = require('../b02/ortak2');
const T = require('../b03/ortak3');
const { W, H, kis, lerp, cikis } = C;

function ciz(ctx, S) {
  const u = S.u;
  ctx.fillStyle = '#f3ecdd'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(C.kagitDoku(), 0, 0);
  ctx.fillStyle = C.radyalGrad(ctx, W / 2, H * 0.42, H * 0.3, H * 0.8, [[0, 'rgba(120,90,60,0)'], [1, 'rgba(120,90,60,0.22)']]); ctx.fillRect(0, 0, W, H);
  const a = (t0, sure) => kis((u - t0) / sure);

  // --- hol: duvar ve damalı zemin ---
  const ZEM = 1150;
  tara(ctx, [[80, 380], [1000, 380], [1000, ZEM], [80, ZEM]], a(0.1, 0.45), '#9fc2b4', 12, 2, 0.28);
  mum(ctx, [[80, ZEM], [1000, ZEM]], a(0.2, 0.3), '#4a5a52', 7, 1);
  for (let i = 0; i < 6; i++) mum(ctx, [[80 + i * 160, ZEM], [40 + i * 190, ZEM + 120]], a(0.3 + i * 0.03, 0.2), '#8a8478', 4, 5 + i);
  // --- 1 numaralı kapı ---
  const KX = 150, KY = 470, KW = 330, KH = 680;
  D.cizimKapi(ctx, KX, KY, KW, KH, '1', a(0.4, 0.6), 30);
  // kapının altından sızan alevler
  const af = a(0.9, 0.5), tt = Math.sin(u * 9) * 6;
  if (af > 0) {
    tara(ctx, [[KX - 10, ZEM + 6], [KX + KW + 10, ZEM + 6], [KX + KW, ZEM - 14], [KX, ZEM - 14]], af, '#ff8a2a', 6, 40, 0.95);
    for (let i = 0; i < 5; i++) { const x = KX + 30 + i * 68; mum(ctx, [[x - 18, ZEM], [x - 6, ZEM - 50 - (i % 2) * 20 + tt], [x + 4, ZEM - 24], [x + 14, ZEM - 60 + (i % 2) * 14 - tt], [x + 24, ZEM]], af, i % 2 ? '#e0331f' : '#f0a020', 6, 41 + i); }
    C.isik(ctx, KX + KW / 2, ZEM, 260 * af, '#ff9a3a', 0.28, 'source-over');
  }
  // kapı önünde boş paspas (ekmek yok)
  mum(ctx, [[KX + 40, ZEM + 40], [KX + KW - 40, ZEM + 40], [KX + KW - 20, ZEM + 80], [KX + 20, ZEM + 80], [KX + 40, ZEM + 40]], a(0.7, 0.3), '#6a4a3a', 5, 50);

  // --- terleyen Necdet ve kürekli Defne ---
  const sc = 1.45;
  T.cizimNecdetA(ctx, 640, ZEM - 186 * sc, sc, a(1.2, 0.5), 100, { anahtar: false, elX: -40, elY: 110 });
  const tf = a(1.7, 0.3);
  for (const [dx, dy, i] of [[-48, -10, 0], [46, -24, 1], [52, 18, 2]]) {
    const yy = (ZEM - 186 * sc) + dy * sc + ((u * 40 + i * 13) % 26);
    if (tf > 0) mum(ctx, [[640 + dx * sc, yy], [640 + dx * sc - 6, yy + 14], [640 + dx * sc + 6, yy + 14], [640 + dx * sc, yy]], tf, '#3f8fd6', 4, 110 + i);
  }
  D.cizimKiz(ctx, 860, ZEM - 166 * sc, sc, a(1.45, 0.5), 60, { onluk: true });

  // --- kırmızı halka: kapıdaki "1" ---
  const hl = a(2.05, 0.45);
  if (hl > 0) mum(ctx, D.daire(KX + KW / 2, KY + KH * 0.2, 92, 24, 110), hl, '#c0392b', 8, 120);

  // --- yazılar ---
  const t1 = a(2.4, 0.8);
  if (t1 > 0) {
    const metin = 'Sıra onda mı?';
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
    ctx.letterSpacing = '6px'; ctx.fillText('5. BÖLÜM YAKINDA', 0, 0);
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

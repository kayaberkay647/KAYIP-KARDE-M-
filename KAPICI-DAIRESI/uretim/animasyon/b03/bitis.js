// KAPICI DAİRESİ 3. Bölüm — bitiş kartı: Arda'nın mum boya resmi.
// Bodrumda alçak bir kapı ("KÖMÜRLÜK"); içeride elinde kürekle gözlüklü abla ve pembe sabahlıklı, bigudili teyze;
// aralarında gözleri turuncu, eli küreğe uzanmış bıyıklı amca; kapının dışında elinde büyük anahtarla kalın gözlüklü amca.
// Kürek kırmızı mum boyayla daire içine alınır.
const C = require('../cekirdek');
const { mum, tara } = require('../mumboya');
const D = require('../b02/ortak2');
const T = require('./ortak3');
const { W, H, kis, lerp, cikis } = C;

function ciz(ctx, S) {
  const u = S.u;
  ctx.fillStyle = '#f3ecdd'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(C.kagitDoku(), 0, 0);
  ctx.fillStyle = C.radyalGrad(ctx, W / 2, H * 0.42, H * 0.3, H * 0.8, [[0, 'rgba(120,90,60,0)'], [1, 'rgba(120,90,60,0.22)']]); ctx.fillRect(0, 0, W, H);
  const a = (t0, sure) => kis((u - t0) / sure);

  // --- kömürlük odası (kesit) ---
  const X0 = 80, X1 = 760, Y0 = 420, ZEM = 1150;
  tara(ctx, [[X0, Y0], [X1, Y0], [X1, ZEM], [X0, ZEM]], a(0.1, 0.45), '#7a6a5e', 12, 2, 0.3);
  mum(ctx, [[X0, Y0], [X1, Y0], [X1, ZEM], [X0, ZEM], [X0, Y0]], a(0.1, 0.4), '#4a3a30', 7, 1);
  // kömür tepeleri
  const kt = [[X0, ZEM], [X0 + 60, ZEM - 70], [X0 + 170, ZEM - 40], [X0 + 290, ZEM - 90], [X0 + 420, ZEM - 50], [X0 + 560, ZEM - 80], [X1, ZEM - 30], [X1, ZEM]];
  tara(ctx, kt, a(0.45, 0.35), '#1d1e22', 9, 3, 0.85); mum(ctx, kt, a(0.45, 0.3), '#111114', 5, 4);
  // küçük numaralı terlikler
  [[180, ZEM - 52, '9', '#ef9fbd'], [330, ZEM - 78, '6', '#7fa6d6'], [610, ZEM - 70, '2', '#b07a4a']].forEach(([x, y, no, r], i) => {
    const f = a(0.7 + i * 0.08, 0.2);
    tara(ctx, [[x - 22, y], [x + 22, y], [x + 18, y - 14], [x - 18, y - 12]], f, r, 5, 10 + i, 0.95);
    if (f > 0.6) { ctx.save(); ctx.globalAlpha = kis((f - 0.6) / 0.4); ctx.font = 'bold 22px ElYazisi'; ctx.fillStyle = '#f4efe2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(no, x, y - 26); ctx.restore(); }
  });
  // arka duvarda kazanın ağzı (ateş)
  const hf = a(0.55, 0.35), tt = Math.sin(u * 9) * 5;
  if (hf > 0) {
    tara(ctx, [[120, 520], [280, 520], [280, 650], [120, 650]], hf, '#2b2b30', 8, 20, 0.85);
    tara(ctx, [[138, 640], [138, 560], [262, 560], [262, 640]], hf, '#ff8a2a', 7, 21, 0.95);
    mum(ctx, [[140, 640], [160, 580 + tt], [185, 610], [205, 565 - tt], [228, 605], [250, 575 + tt], [260, 640]], hf, '#e0331f', 6, 22);
    C.isik(ctx, 200, 600, 180 * hf, '#ff9a3a', 0.3, 'source-over');
  }

  // --- kapı (sağ duvarda) + "KÖMÜRLÜK" ---
  const kf = a(0.75, 0.4);
  const kp = [[X1 - 30, ZEM], [X1 - 30, 820], [X1 + 50, 820], [X1 + 50, ZEM]];
  tara(ctx, kp, kf, '#5a5c64', 8, 30, 0.8); mum(ctx, kp, kf, '#2a2a30', 7, 31);
  mum(ctx, D.daire(X1 + 30, 1000, 7, 10, 12), kf, '#111114', 5, 32);
  const yf = a(0.95, 0.3);
  if (yf > 0) { ctx.save(); ctx.globalAlpha = yf; ctx.font = 'bold 40px ElYazisi'; ctx.fillStyle = '#2a2a33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('KÖMÜRLÜK', X1 + 10, 780); ctx.restore(); }

  // --- içeride: Emine, Defne (kürekli), aralarında ateş gözlü Rıza ---
  const sc = 1.45;
  T.cizimEmine(ctx, 210, ZEM - 162 * sc, sc, a(1.0, 0.45), 40, { kolX: 46, kolY: 70 });
  D.cizimKiz(ctx, 400, ZEM - 166 * sc, sc, a(1.2, 0.5), 60, { onluk: false });
  D.cizimAmca(ctx, 640, ZEM - 170 * sc, sc, a(1.45, 0.5), 80, { kol: -92 });

  // --- dışarıda: Necdet, elinde büyük anahtar ---
  T.cizimNecdetA(ctx, 905, ZEM - 186 * 1.35, 1.35, a(1.65, 0.5), 100, { ax: 52, ay: 98, as: 1.7 });

  // --- kırmızı halka: kürek ---
  const hl = a(2.05, 0.45);
  if (hl > 0) mum(ctx, D.daire(400 + 73 * sc, ZEM - 166 * sc - 48 * sc, 72, 24, 100), hl, '#c0392b', 7, 120);

  // --- yazılar ---
  const t1 = a(2.4, 0.8);
  if (t1 > 0) {
    const metin = 'Küreği verecek mi?';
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
    ctx.letterSpacing = '6px'; ctx.fillText('4. BÖLÜM YAKINDA', 0, 0);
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

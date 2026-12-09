// 16 YAŞINDAYDIM 4. Bölüm — bitiş kartı: Berfin'in mum boya resmi.
// Gece; karlı tepeler arasında donmuş dere, buzda kara bir delik; kıyıda iki fener, biri sönük; aşağıda saçları açık (tokasız) Berfin.
// "Abla, ben geliyorum" · 5. BÖLÜM YAKINDA · 16 YAŞINDAYDIM · yorum sorusu
const C = require('../cekirdek');
const { mum, tara } = require('../mumboya');
const { W, H, kis, lerp, cikis } = C;

const daire = (x, y, r, ry = r, n = 22) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * ry]);
const kutu = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];

// çocuk çizimi kız: (x, y) baş merkezi
function cizimKiz(ctx, x, y, sc, f, seed, o = {}) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  if (o.duvak) { tara(ctx, [[0, -40], [-34, -4], [-30, 40], [30, 40], [34, -4]], f, '#d0202a', 5, seed, 0.9); mum(ctx, [[0, -40], [-34, -4], [-30, 40]], f, '#9a1020', 5, seed + 1); mum(ctx, [[0, -40], [34, -4], [30, 40]], f, '#9a1020', 5, seed + 2); }
  if (o.uzunSac) { tara(ctx, [[-24, -14], [0, -26], [24, -14], [30, 90], [-30, 90]], f, '#1a1418', 6, seed + 18, 0.9); }
  tara(ctx, daire(0, 0, 20), f, '#f3d6c0', 5, seed + 3, 0.9); mum(ctx, daire(0, 0, 21), f, '#8a5a3a', 5, seed + 4);
  if (o.orgu) { mum(ctx, [[-20, -10], [0, -22], [20, -10]], f, '#2a2228', 8, seed + 5); mum(ctx, [[-20, -4], [-26, 30], [-24, 56]], f, '#2a2228', 7, seed + 6); mum(ctx, [[20, -4], [26, 30], [24, 56]], f, '#2a2228', 7, seed + 7); }
  mum(ctx, [[-7, -3], [-7, 2]], f, '#2a2a30', 4, seed + 8); mum(ctx, [[7, -3], [7, 2]], f, '#2a2a30', 4, seed + 9);
  mum(ctx, o.uzgun ? [[-6, 12], [0, 9], [6, 12]] : [[-6, 9], [0, 12], [6, 9]], f, '#c0303a', 4, seed + 10);
  if (o.gozyasi) mum(ctx, [[-8, 5], [-9, 14]], kis((f - 0.6) / 0.4), '#3a7ad0', 4, seed + 11);
  const er = o.elbise || '#e07a2a';
  tara(ctx, [[0, 22], [-32, 118], [32, 118]], f, er, 6, seed + 12, 0.85); mum(ctx, [[0, 22], [-32, 118], [32, 118], [0, 22]], f, C.koyu(er, 0.35), 5, seed + 13);
  mum(ctx, [[-11, 118], [-13, 168]], f, '#3a3036', 6, seed + 14); mum(ctx, [[11, 118], [13, 168]], f, '#3a3036', 6, seed + 15);
  if (o.elSol) mum(ctx, [[-12, 42], ...o.elSol], f, '#e0b090', 6, seed + 16);
  if (o.elSag) mum(ctx, [[12, 42], ...o.elSag], f, '#e0b090', 6, seed + 17);
  ctx.restore();
}

function ciz(ctx, S) {
  const u = S.u;
  ctx.fillStyle = '#f3ecdd'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(C.kagitDoku(), 0, 0);
  ctx.fillStyle = C.radyalGrad(ctx, W / 2, H * 0.42, H * 0.3, H * 0.8, [[0, 'rgba(120,90,60,0)'], [1, 'rgba(120,90,60,0.22)']]); ctx.fillRect(0, 0, W, H);
  const a = (t0, sure) => kis((u - t0) / sure);

  // --- gece gökyüzü, ay, kargalar ---
  tara(ctx, [[60, 110], [1020, 110], [1020, 820], [60, 820]], a(0.05, 0.4), '#1e2a5a', 12, 2, 0.6);
  tara(ctx, daire(880, 210, 50), a(0.2, 0.3), '#f6e8b0', 5, 4, 0.95); mum(ctx, daire(880, 210, 52), a(0.2, 0.3), '#e0c870', 7, 3);
  tara(ctx, daire(906, 192, 46), a(0.32, 0.25), '#1e2a5a', 5, 5, 1);
  for (let i = 0; i < 4; i++) { const kx = 180 + i * 150, ky = 230 + (i % 2) * 70; mum(ctx, [[kx - 26, ky - 10], [kx, ky + 6], [kx + 26, ky - 10]], a(0.3 + i * 0.05, 0.2), '#1a1a22', 6, 7 + i); }
  // --- karlı tepeler ---
  const tepe = [[60, 820], [260, 640], [540, 700], [820, 600], [1020, 760]];
  tara(ctx, [...tepe, [1020, 820], [60, 820]], a(0.3, 0.5), '#e8eef6', 10, 12, 0.7);
  mum(ctx, tepe, a(0.3, 0.4), '#8a9ab8', 8, 13);
  // --- donmuş dere (kıvrılan buz) ---
  const dere = [[60, 1000], [240, 930], [460, 1010], [700, 950], [700, 1040], [460, 1100], [240, 1020], [60, 1090], [60, 1000]];
  tara(ctx, dere, a(0.6, 0.5), '#a8d0ec', 9, 20, 0.75);
  mum(ctx, dere, a(0.6, 0.4), '#4a7ab0', 7, 21);
  for (let i = 0; i < 4; i++) mum(ctx, [[130 + i * 140, 990 + (i % 2) * 30], [190 + i * 150, 1020 + (i % 2) * 30]], a(0.9 + i * 0.04, 0.15), '#ffffff', 4, 30 + i);
  // buzda kara delik
  const df = a(1.2, 0.35);
  tara(ctx, daire(380, 1035, 60, 22), df, '#141820', 5, 40, 1); mum(ctx, daire(380, 1035, 62, 24), df, '#2a3a5a', 6, 41);
  // kıyıda iki fener: biri yanıyor, biri sönük
  const fener = (x, y, yan, sd) => { const ff = a(1.5 + sd * 0.0, 0.3); mum(ctx, kutu(x - 18, y - 50, 36, 50), ff, '#3a3036', 5, sd); tara(ctx, [[x - 14, y - 46], [x + 14, y - 46], [x + 14, y - 4], [x - 14, y - 4]], ff, yan ? '#ffc040' : '#4a4a52', 4, sd + 1, 0.95); mum(ctx, [[x - 10, y - 50], [x, y - 70], [x + 10, y - 50]], ff, '#3a3036', 4, sd + 2); };
  fener(200, 1180, true, 50); fener(560, 1180, false, 60);
  // --- aşağıda: Berfin (saçı açık, tokasız) ---
  const ZEM = 1230, bs = 1.1, BX = 860, BY = ZEM - 168 * bs;
  cizimKiz(ctx, BX, BY, bs, a(1.8, 0.5), 90, { uzunSac: true, elbise: '#e07a2a', uzgun: true, gozyasi: true, elSol: [[-30, 80], [-46, 104]], elSag: [[30, 80], [40, 108]] });
  mum(ctx, [[60, ZEM], [1020, ZEM]], a(1.4, 0.3), '#b8c8dc', 8, 70);

  // --- yazılar ---
  const t1 = a(2.4, 0.9);
  if (t1 > 0) {
    const metin = 'Abla, ben geliyorum';
    const n = Math.floor(metin.length * t1);
    ctx.save(); ctx.font = '84px ElYazisi'; ctx.fillStyle = '#3a3040'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const gen = ctx.measureText(metin).width;
    ctx.fillText(metin.slice(0, n), W / 2 - gen / 2, 1360);
    ctx.restore();
  }
  const t2 = a(3.2, 0.45);
  if (t2 > 0) {
    ctx.save(); ctx.globalAlpha = t2; ctx.font = 'bold 80px Sans2'; ctx.fillStyle = '#c0392b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const s2 = lerp(1.12, 1, cikis(t2)); ctx.translate(W / 2, 1500); ctx.scale(s2, s2);
    ctx.letterSpacing = '6px'; ctx.fillText('5. BÖLÜM YAKINDA', 0, 0);
    ctx.restore();
  }
  const t3 = a(3.6, 0.5);
  if (t3 > 0) {
    ctx.save(); ctx.globalAlpha = t3 * 0.85; ctx.font = '50px Serif2'; ctx.fillStyle = '#5a5560'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '12px'; ctx.fillText('16 YAŞINDAYDIM', W / 2 + 6, 1615);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = t3 * 0.5; ctx.strokeStyle = '#5a5560'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 260, 1662); ctx.lineTo(W / 2 + 260, 1662); ctx.stroke(); ctx.restore();
  }
  const t4 = a(3.9, 0.5);
  if (t4 > 0) {
    ctx.save(); ctx.globalAlpha = t4; ctx.font = '52px ElYazisi'; ctx.fillStyle = '#7a1a24'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Sence Gülizar dereden dönecek mi?', W / 2, 1745);
    ctx.font = '40px ElYazisi'; ctx.fillStyle = '#5a5560'; ctx.fillText('Yorumlara yaz.', W / 2, 1805);
    ctx.restore();
  }
  const g = 1 - kis(u / 0.35); if (g > 0) { ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(0, 0, W, H); }
  const c2 = kis((u - (S.d - 0.4)) / 0.38); if (c2 > 0) { ctx.fillStyle = `rgba(0,0,0,${c2})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { ciz };

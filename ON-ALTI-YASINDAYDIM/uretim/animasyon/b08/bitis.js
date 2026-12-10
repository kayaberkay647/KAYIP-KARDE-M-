// 16 YAŞINDAYDIM 8. Bölüm (FİNAL) — bitiş kartı: bahar, köy okulu, el ele dört gelin ve Berfin; kitaplar, kırık kilit.
// "Hiçbir çocuk gelin olmasın." · SON · 16 YAŞINDAYDIM · yorum sorusu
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
  if (o.basortu) { tara(ctx, [[0, -40], [-34, -4], [-30, 40], [30, 40], [34, -4]], f, o.basortu, 5, seed + 19, 0.9); mum(ctx, [[0, -40], [-34, -4], [-30, 40]], f, C.koyu(o.basortu, 0.3), 5, seed + 20); mum(ctx, [[0, -40], [34, -4], [30, 40]], f, C.koyu(o.basortu, 0.3), 5, seed + 21); }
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

  // --- bahar gökyüzü, güneş, kuşlar ---
  tara(ctx, [[60, 110], [1020, 110], [1020, 760], [60, 760]], a(0.05, 0.4), '#8cc4ee', 12, 2, 0.55);
  tara(ctx, daire(170, 230, 60), a(0.2, 0.3), '#ffd84a', 5, 4, 0.95); mum(ctx, daire(170, 230, 62), a(0.2, 0.3), '#f0a020', 7, 3);
  for (let i = 0; i < 8; i++) { const g = i / 8 * Math.PI * 2; mum(ctx, [[170 + Math.cos(g) * 80, 230 + Math.sin(g) * 80], [170 + Math.cos(g) * 110, 230 + Math.sin(g) * 110]], a(0.35 + i * 0.02, 0.15), '#f0a020', 6, 60 + i); }
  for (let i = 0; i < 3; i++) { const kx = 420 + i * 120, ky = 220 + (i % 2) * 50; mum(ctx, [[kx - 22, ky - 8], [kx, ky + 6], [kx + 22, ky - 8]], a(0.4 + i * 0.05, 0.2), '#3a3a44', 5, 7 + i); }
  // --- tepeler ---
  const tepe = [[60, 760], [300, 600], [560, 680], [820, 580], [1020, 700]];
  tara(ctx, [...tepe, [1020, 780], [60, 780]], a(0.3, 0.5), '#9cc47a', 10, 12, 0.7);
  mum(ctx, tepe, a(0.3, 0.4), '#5a8a3a', 8, 13);
  // --- köy okulu ---
  const of = a(0.55, 0.5);
  tara(ctx, kutu(560, 620, 400, 260), of, '#f4ecd8', 8, 20, 0.85); mum(ctx, kutu(560, 620, 400, 260), of, '#8a6a4a', 6, 21);
  tara(ctx, [[530, 630], [760, 500], [990, 630], [530, 630]], of, '#c84a3a', 7, 22, 0.9); mum(ctx, [[530, 630], [760, 500], [990, 630], [530, 630]], of, '#8a2a20', 6, 23);
  tara(ctx, kutu(730, 770, 60, 110), of, '#8a5a3a', 5, 24, 0.95);
  for (const x of [600, 860]) { tara(ctx, kutu(x, 680, 60, 60), of, '#a8d0f0', 4, 25 + x, 0.9); mum(ctx, kutu(x, 680, 60, 60), of, '#4a6a8a', 4, 26 + x); }
  mum(ctx, [[990, 880], [990, 520]], a(0.8, 0.2), '#7a7a80', 6, 30);
  tara(ctx, [[992, 522], [1010, 522], [1010, 572], [992, 572]], a(0.9, 0.2), '#e0202a', 4, 31, 1);
  // --- çimen ve çiçekler ---
  tara(ctx, [[60, 770], [1020, 770], [1020, 1250], [60, 1250]], a(0.7, 0.5), '#b8dc8a', 12, 40, 0.55);
  for (let i = 0; i < 14; i++) { const cx = 90 + (i * 71) % 900, cy = 1120 + (i * 37) % 100; tara(ctx, daire(cx, cy, 9), a(1.1 + i * 0.03, 0.15), ['#f05a8a', '#ffd84a', '#ffffff'][i % 3], 3, 50 + i, 1); }
  // --- figürler: dört gelin (Hatice, Şirin, Gülizar, Zelal) ve Berfin el ele ---
  const ZEM = 1230, Y = (sc) => ZEM - 168 * sc;
  cizimKiz(ctx, 110, Y(0.9), 0.9, a(1.4, 0.5), 90, { basortu: '#f2eee6', elbise: '#5a4a6a', elSag: [[30, 80], [40, 104]] });
  cizimKiz(ctx, 260, Y(0.95), 0.95, a(1.5, 0.5), 95, { uzunSac: true, elbise: '#6a5a4a', elSol: [[-30, 80], [-40, 104]], elSag: [[30, 80], [40, 104]] });
  cizimKiz(ctx, 410, Y(0.95), 0.95, a(1.6, 0.5), 100, { uzunSac: true, elbise: '#c89a7a', elSol: [[-30, 80], [-40, 104]], elSag: [[30, 80], [40, 104]] });
  cizimKiz(ctx, 560, Y(1.0), 1.0, a(1.7, 0.5), 110, { uzunSac: true, elbise: '#7a2a3a', elSol: [[-30, 80], [-40, 104]], elSag: [[30, 80], [40, 104]] });
  cizimKiz(ctx, 700, Y(0.85), 0.85, a(1.85, 0.5), 120, { orgu: true, elbise: '#e07a2a', elSol: [[-40, 60], [-66, 70]], elSag: [[40, 30], [60, -10]] });
  mum(ctx, [[60, ZEM], [1020, ZEM]], a(1.3, 0.3), '#6a9a4a', 8, 70);
  // köşede açık kitaplar ve kırık kilit
  const tf = a(2.2, 0.4);
  for (const [x, y, r] of [[880, 1190, '#c0392b'], [960, 1205, '#3a7ad0']]) { tara(ctx, [[x - 50, y], [x, y - 14], [x + 50, y], [x + 50, y + 22], [x, y + 8], [x - 50, y + 22]], tf, r, 4, x, 0.9); mum(ctx, [[x, y - 14], [x, y + 8]], tf, '#3a3036', 3, x + 1); }
  mum(ctx, daire(820, 1215, 16, 14), tf, '#7a6a5a', 5, 96); mum(ctx, [[808, 1205], [800, 1180], [818, 1172]], tf, '#7a6a5a', 5, 97);

  // --- yazılar ---
  const t1 = a(2.4, 0.9);
  if (t1 > 0) {
    const metin = 'Hiçbir çocuk gelin olmasın.';
    const n = Math.floor(metin.length * t1);
    ctx.save(); ctx.font = '66px ElYazisi'; ctx.fillStyle = '#3a3040'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const gen = ctx.measureText(metin).width;
    ctx.fillText(metin.slice(0, n), W / 2 - gen / 2, 1360);
    ctx.restore();
  }
  const t2 = a(3.2, 0.45);
  if (t2 > 0) {
    ctx.save(); ctx.globalAlpha = t2; ctx.font = 'bold 80px Sans2'; ctx.fillStyle = '#c0392b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const s2 = lerp(1.12, 1, cikis(t2)); ctx.translate(W / 2, 1500); ctx.scale(s2, s2);
    ctx.font = 'bold 110px Sans2'; ctx.letterSpacing = '24px'; ctx.fillText('SON', 0, 0);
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
    ctx.fillText('Sence en güçlü karakter kimdi?', W / 2, 1745);
    ctx.font = '40px ElYazisi'; ctx.fillStyle = '#5a5560'; ctx.fillText('Yorumlara yaz.', W / 2, 1805);
    ctx.restore();
  }
  const g = 1 - kis(u / 0.35); if (g > 0) { ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(0, 0, W, H); }
  const c2 = kis((u - (S.d - 0.4)) / 0.38); if (c2 > 0) { ctx.fillStyle = `rgba(0,0,0,${c2})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { ciz };

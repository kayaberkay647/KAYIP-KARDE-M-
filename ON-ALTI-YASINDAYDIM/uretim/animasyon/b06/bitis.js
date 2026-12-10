// 16 YAŞINDAYDIM 6. Bölüm — bitiş kartı: gece konak, pencerede Berfin, hava deliğinde iki göz.
// "Abla, üşüyorum" · 7. BÖLÜM YAKINDA · 16 YAŞINDAYDIM · yorum sorusu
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

  // --- gece gökyüzü, ay, yıldızlar ---
  tara(ctx, [[60, 110], [1020, 110], [1020, 800], [60, 800]], a(0.05, 0.4), '#1e2a5a', 12, 2, 0.75);
  tara(ctx, daire(860, 240, 56), a(0.2, 0.3), '#f4f0c8', 5, 4, 0.95); mum(ctx, daire(860, 240, 58), a(0.2, 0.3), '#c8c090', 6, 3);
  for (let i = 0; i < 12; i++) { const x = 100 + (i * 83) % 860, y = 150 + (i * 47) % 260; mum(ctx, [[x - 8, y], [x + 8, y]], a(0.3 + i * 0.02, 0.1), '#f4f0c8', 4, 60 + i); mum(ctx, [[x, y - 8], [x, y + 8]], a(0.3 + i * 0.02, 0.1), '#f4f0c8', 4, 80 + i); }
  // --- karlı tepe ---
  const tepe = [[60, 800], [320, 690], [620, 760], [1020, 680]];
  tara(ctx, [...tepe, [1020, 1250], [60, 1250]], a(0.3, 0.5), '#dfe6f2', 10, 12, 0.7);
  mum(ctx, tepe, a(0.3, 0.4), '#8a9ab8', 7, 13);
  // --- konak ---
  const of = a(0.55, 0.5);
  tara(ctx, kutu(240, 560, 600, 520), of, '#5a4638', 8, 20, 0.9); mum(ctx, kutu(240, 560, 600, 520), of, '#2a1e18', 6, 21);
  tara(ctx, [[200, 570], [540, 400], [880, 570], [200, 570]], of, '#3a2a24', 7, 22, 0.9); mum(ctx, [[200, 570], [540, 400], [880, 570], [200, 570]], of, '#1a1210', 6, 23);
  for (const [x, y] of [[300, 640], [480, 640], [660, 640], [300, 820], [660, 820]]) { tara(ctx, kutu(x, y, 110, 120), of, '#141828', 4, 25 + x + y, 0.95); mum(ctx, kutu(x, y, 110, 120), of, '#0a0a10', 4, 26 + x + y); }
  tara(ctx, kutu(480, 900, 120, 180), of, '#2a1a12', 5, 30, 0.95); mum(ctx, kutu(480, 900, 120, 180), of, '#0a0606', 5, 31);
  tara(ctx, daire(580, 990, 8), of, '#c9a14a', 3, 32, 1);
  // --- hava deliği ve iki göz ---
  const df = a(1.2, 0.4);
  tara(ctx, kutu(690, 1010, 110, 50), df, '#0a0a10', 4, 40, 1);
  const gk = a(2.0, 0.3) * (0.75 + 0.25 * Math.sin(u * 3));
  tara(ctx, daire(722, 1035, 10, 7), gk, '#ffe84a', 3, 41, 1); tara(ctx, daire(768, 1035, 10, 7), gk, '#ffe84a', 3, 42, 1);
  // --- kapıya giden ıslak küçük ayak izleri ---
  for (let i = 0; i < 6; i++) { const x = 120 + i * 62, y = 1220 - i * 22; tara(ctx, daire(x, y, 10, 15), a(1.4 + i * 0.08, 0.15), '#4a6a98', 3, 50 + i, 0.9); }
  // --- köşede pencerede küçük kız: Berfin ---
  cizimKiz(ctx, 355, 870, 0.55, a(1.7, 0.4), 110, { orgu: true, uzgun: true, gozyasi: true, elbise: '#e07a2a' });
  mum(ctx, [[60, 1250], [1020, 1250]], a(1.3, 0.3), '#8a9ab8', 8, 70);

  // --- yazılar ---
  const t1 = a(2.4, 0.9);
  if (t1 > 0) {
    const metin = 'Abla, üşüyorum';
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
    ctx.letterSpacing = '6px'; ctx.fillText('7. BÖLÜM YAKINDA', 0, 0);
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
    ctx.fillText('Sence hava deliğindeki kadın kim?', W / 2, 1745);
    ctx.font = '40px ElYazisi'; ctx.fillStyle = '#5a5560'; ctx.fillText('Yorumlara yaz.', W / 2, 1805);
    ctx.restore();
  }
  const g = 1 - kis(u / 0.35); if (g > 0) { ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(0, 0, W, H); }
  const c2 = kis((u - (S.d - 0.4)) / 0.38); if (c2 > 0) { ctx.fillStyle = `rgba(0,0,0,${c2})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { ciz };

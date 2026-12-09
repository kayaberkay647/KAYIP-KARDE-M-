// 16 YAŞINDAYDIM 1. Bölüm — bitiş kartı: Berfin'in mum boya resmi.
// Tepede taş konak (bir penceresi kapkara, içinde al duvaklı küçük bir siluet); aşağıda el ele iki kardeş,
// küçüğün elinde okul çantası. "Abla geri gel" · 2. BÖLÜM YAKINDA · 16 YAŞINDAYDIM · yorum sorusu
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
  tara(ctx, daire(880, 210, 46), a(0.2, 0.3), '#f6e8b0', 5, 4, 0.95); mum(ctx, daire(880, 210, 48), a(0.2, 0.3), '#e0c870', 7, 3);
  for (let i = 0; i < 4; i++) { const kx = 180 + i * 150, ky = 230 + (i % 2) * 70; mum(ctx, [[kx - 26, ky - 10], [kx, ky + 6], [kx + 26, ky - 10]], a(0.3 + i * 0.05, 0.2), '#1a1a22', 6, 7 + i); }
  // --- tepe ---
  const tepe = [[40, 1180], [200, 900], [540, 790], [880, 900], [1040, 1180]];
  tara(ctx, [...tepe, [40, 1180]], a(0.3, 0.5), '#5a8a3a', 10, 12, 0.55);
  mum(ctx, tepe, a(0.3, 0.4), '#3a6a2a', 8, 13);
  // --- taş konak ---
  const KX = 330, KW = 420, KY = 520, KH = 290;
  tara(ctx, [[KX, KY + KH], [KX, KY], [KX + KW, KY], [KX + KW, KY + KH]], a(0.55, 0.45), '#9a948a', 9, 20, 0.6);
  mum(ctx, kutu(KX, KY, KW, KH), a(0.55, 0.4), '#4a4440', 7, 21);
  tara(ctx, [[KX - 30, KY], [KX + KW / 2, KY - 130], [KX + KW + 30, KY]], a(0.75, 0.3), '#6a3a2a', 8, 22, 0.75);
  mum(ctx, [[KX - 30, KY], [KX + KW / 2, KY - 130], [KX + KW + 30, KY], [KX - 30, KY]], a(0.75, 0.3), '#3a2018', 6, 23);
  const pen = [[KX + 40, KY + 40, '#ffb43a'], [KX + 170, KY + 40, '#ffb43a'], [KX + 300, KY + 40, '#141014'], [KX + 40, KY + 160, '#ffb43a'], [KX + 300, KY + 160, '#ffb43a']];
  pen.forEach(([px, py, r], i) => { const ff = a(0.95 + i * 0.05, 0.2); tara(ctx, [[px, py], [px + 80, py], [px + 80, py + 80], [px, py + 80]], ff, r, 5, 30 + i, r === '#141014' ? 1 : 0.85); mum(ctx, kutu(px, py, 80, 80), ff, '#3a2a20', 4, 40 + i); });
  // kapkara pencerede al duvaklı küçük siluet
  const sf = a(1.35, 0.35);
  tara(ctx, [[KX + 340, KY + 54], [KX + 322, KY + 108], [KX + 358, KY + 108]], sf, '#d0202a', 3, 50, 0.95);
  mum(ctx, daire(KX + 340, KY + 66, 9), sf, '#d0202a', 4, 51);
  // kapı
  tara(ctx, [[KX + 175, KY + KH], [KX + 175, KY + 180], [KX + 245, KY + 180], [KX + 245, KY + KH]], a(1.0, 0.2), '#5a3a22', 5, 52, 0.85);
  // yol (tepeden aşağı)
  mum(ctx, [[KX + 210, KY + KH], [640, 920], [800, 1040], [900, 1180]], a(1.1, 0.4), '#b08a5a', 10, 53);

  // --- aşağıda: el ele iki kardeş ---
  const sc = 1.3, ZEM = 1230;
  // abla (al duvaklı, gelinlik)
  cizimKiz(ctx, 420, ZEM - 168 * sc, sc, a(1.5, 0.5), 60, { duvak: true, elbise: '#d0202a', uzgun: true, gozyasi: true, elSol: [[-40, 80]], elSag: [[60, 72], [96, 84]] });
  // Berfin (örgülü, okul çantası)
  const bs = 1.0;
  cizimKiz(ctx, 640, ZEM - 168 * bs, bs, a(1.75, 0.5), 90, { orgu: true, elbise: '#e07a2a', uzgun: true, elSol: [[-50, 58], [-92, 62]], elSag: [[38, 70]] });
  const cf = a(2.1, 0.3);
  tara(ctx, [[660, ZEM - 110], [720, ZEM - 110], [720, ZEM - 50], [660, ZEM - 50]], cf, '#c0302a', 5, 95, 0.9);
  mum(ctx, kutu(660, ZEM - 110, 60, 60), cf, '#7a1a14', 4, 96); mum(ctx, [[672, ZEM - 110], [680, ZEM - 128], [700, ZEM - 128], [708, ZEM - 110]], cf, '#7a1a14', 4, 97);
  // kalp
  const kf = a(2.3, 0.3);
  mum(ctx, [[530, ZEM - 250], [510, ZEM - 272], [490, ZEM - 256], [530, ZEM - 214], [570, ZEM - 256], [550, ZEM - 272], [530, ZEM - 250]], kf, '#d0202a', 6, 98);
  mum(ctx, [[60, ZEM], [1020, ZEM]], a(1.4, 0.3), '#6a8a4a', 8, 70);

  // --- yazılar ---
  const t1 = a(2.4, 0.9);
  if (t1 > 0) {
    const metin = 'Abla geri gel';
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
    ctx.letterSpacing = '6px'; ctx.fillText('2. BÖLÜM YAKINDA', 0, 0);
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
    ctx.fillText("Sence Gülizar'a ne oldu?", W / 2, 1745);
    ctx.font = '40px ElYazisi'; ctx.fillStyle = '#5a5560'; ctx.fillText('Yorumlara yaz.', W / 2, 1805);
    ctx.restore();
  }
  const g = 1 - kis(u / 0.35); if (g > 0) { ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(0, 0, W, H); }
  const c2 = kis((u - (S.d - 0.4)) / 0.38); if (c2 > 0) { ctx.fillStyle = `rgba(0,0,0,${c2})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { ciz };

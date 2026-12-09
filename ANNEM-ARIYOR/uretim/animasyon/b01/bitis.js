// ANNEM ARIYOR 1. Bölüm — bitiş kartı: Ege'nin mum boya resmi.
// Gece, ay, iki katlı ev; alt kattaki ışıklı pencerede üç çöp adam (Baba, Defne, Ege).
// Dışarıda, pencerenin yanında soluk beyaz elbiseli bir kadın — telefonu kulağında.
// Köşede kırmızıyla "3.17". "Annem bizi arıyor" · 2. BÖLÜM YAKINDA · ANNEM ARIYOR · yorum sorusu
const C = require('../cekirdek');
const { mum, tara } = require('../mumboya');
const { W, H, kis, lerp, cikis } = C;

const daire = (x, y, r, ry = r, n = 22) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * ry]);
const kutu = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];

// pencere içindeki çöp adam: (x, y) baş merkezi, boy = baştan ayağa
function copAdam(ctx, x, y, r, boy, f, seed, o = {}) {
  if (f <= 0) return;
  const renk = '#2a2228';
  if (o.sac) tara(ctx, daire(x, y - r * 0.25, r * 1.08, r * 0.95), f, o.sac, 3, seed, 0.9);
  tara(ctx, daire(x, y, r), f, '#f3d6c0', 3, seed + 1, 0.9);
  mum(ctx, daire(x, y, r + 1), f, renk, 4, seed + 2);
  if (o.gozluk) { mum(ctx, daire(x - r * 0.38, y - 1, r * 0.3), f, renk, 3, seed + 3); mum(ctx, daire(x + r * 0.38, y - 1, r * 0.3), f, renk, 3, seed + 4); }
  else { mum(ctx, [[x - r * 0.35, y - 2], [x - r * 0.35, y + 2]], f, renk, 3, seed + 3); mum(ctx, [[x + r * 0.35, y - 2], [x + r * 0.35, y + 2]], f, renk, 3, seed + 4); }
  mum(ctx, [[x - r * 0.3, y + r * 0.5], [x, y + r * 0.38], [x + r * 0.3, y + r * 0.5]], f, '#c0303a', 3, seed + 5); // üzgün ağız
  const g0 = y + r, g1 = y + boy * 0.62, ay = y + boy;
  mum(ctx, [[x, g0], [x, g1]], f, renk, 5, seed + 6);
  mum(ctx, [[x, g1], [x - boy * 0.12, ay]], f, renk, 5, seed + 7); mum(ctx, [[x, g1], [x + boy * 0.12, ay]], f, renk, 5, seed + 8);
  mum(ctx, [[x - boy * 0.2, g0 + boy * 0.22], [x, g0 + boy * 0.1], [x + boy * 0.2, g0 + boy * 0.22]], f, renk, 5, seed + 9);
}

// dışarıdaki kadın: (x, y) baş merkezi
function kadin(ctx, x, y, sc, f, seed, isik) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  // uzun siyah saç (arkada)
  tara(ctx, [[-24, -14], [-30, 30], [-26, 70], [26, 70], [30, 30], [24, -14], [0, -26]], f, '#141018', 6, seed, 0.95);
  // soluk beyaz elbise
  tara(ctx, [[0, 20], [-38, 150], [38, 150]], f, '#e6e9f2', 7, seed + 1, 0.9);
  mum(ctx, [[0, 20], [-38, 150], [38, 150], [0, 20]], f, '#8a90a8', 5, seed + 2);
  // bacaklar
  mum(ctx, [[-12, 150], [-13, 196]], f, '#8a90a8', 6, seed + 3); mum(ctx, [[12, 150], [13, 196]], f, '#8a90a8', 6, seed + 4);
  // yüz: bembeyaz, kocaman siyah gözler, ağız yok
  ctx.save(); ctx.globalAlpha = kis((f - 0.3) / 0.4); ctx.fillStyle = '#eceef4'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  tara(ctx, daire(0, 0, 21), f, '#f2f2f6', 5, seed + 5, 0.95); mum(ctx, daire(0, 0, 22), f, '#8a90a8', 4, seed + 6);
  tara(ctx, daire(-8, -1, 5, 6), f, '#0a0a10', 3, seed + 7, 1); tara(ctx, daire(8, -1, 5, 6), f, '#0a0a10', 3, seed + 8, 1);
  // ön saç
  mum(ctx, [[-21, -12], [-10, -22], [6, -23], [21, -13]], f, '#141018', 6, seed + 9);
  // sol kol aşağıda, sağ kol kulağa telefon tutuyor
  mum(ctx, [[-12, 42], [-26, 82], [-30, 104]], f, '#d8dce8', 6, seed + 10);
  mum(ctx, [[12, 42], [34, 40], [30, 8]], f, '#d8dce8', 6, seed + 11);
  // telefon (yeşil ışıklı ekran)
  tara(ctx, [[24, -14], [40, -14], [40, 16], [24, 16]], f, '#1a1a22', 3, seed + 12, 1);
  tara(ctx, [[27, -10], [37, -10], [37, 11], [27, 11]], f, '#7ce0a0', 2, seed + 13, 1);
  // ışık çizgileri
  if (isik > 0) for (let i = 0; i < 4; i++) {
    const a0 = -0.9 + i * 0.45, r0 = 30, r1 = 46 + 4 * Math.sin(isik * 9 + i);
    mum(ctx, [[32 + Math.cos(a0) * r0, Math.sin(a0) * r0], [32 + Math.cos(a0) * r1, Math.sin(a0) * r1]], isik, '#5ad08a', 4, seed + 20 + i);
  }
  ctx.restore();
}

function ciz(ctx, S) {
  const u = S.u;
  ctx.fillStyle = '#f3ecdd'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(C.kagitDoku(), 0, 0);
  ctx.fillStyle = C.radyalGrad(ctx, W / 2, H * 0.42, H * 0.3, H * 0.8, [[0, 'rgba(120,90,60,0)'], [1, 'rgba(120,90,60,0.22)']]); ctx.fillRect(0, 0, W, H);
  const a = (t0, sure) => kis((u - t0) / sure);

  // --- gece gökyüzü, ay, yıldızlar ---
  tara(ctx, [[60, 110], [1020, 110], [1020, 1080], [60, 1080]], a(0.05, 0.4), '#1e2a5a', 12, 2, 0.6);
  tara(ctx, daire(860, 230, 50), a(0.2, 0.3), '#f6e8b0', 5, 4, 0.95); mum(ctx, daire(860, 230, 52), a(0.2, 0.3), '#e0c870', 7, 3);
  [[150, 360], [300, 200], [560, 170], [700, 330], [960, 420], [420, 330]].forEach(([sx, sy], i) => {
    const ff = a(0.3 + i * 0.04, 0.2);
    mum(ctx, [[sx - 12, sy], [sx + 12, sy]], ff, '#f6e8b0', 4, 8 + i * 2); mum(ctx, [[sx, sy - 12], [sx, sy + 12]], ff, '#f6e8b0', 4, 9 + i * 2);
  });
  // köşede kırmızı "3.17"
  const sa = a(0.45, 0.3);
  if (sa > 0) {
    ctx.save(); ctx.globalAlpha = sa; ctx.font = 'bold 70px Sans2'; ctx.fillStyle = '#e8443a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.translate(190, 220); ctx.rotate(-0.08); ctx.fillText('3.17', 0, 0); ctx.restore();
  }

  // --- çimen ---
  tara(ctx, [[60, 1080], [1020, 1080], [1020, 1230], [60, 1230]], a(0.3, 0.4), '#3e6a2e', 10, 12, 0.6);
  mum(ctx, [[60, 1080], [1020, 1080]], a(0.3, 0.3), '#2a4a1e', 7, 13);

  // --- iki katlı ev ---
  const KX = 330, KW = 470, KY = 560, KH = 520;
  tara(ctx, [[KX, KY + KH], [KX, KY], [KX + KW, KY], [KX + KW, KY + KH]], a(0.5, 0.45), '#d8b48a', 9, 20, 0.6);
  mum(ctx, kutu(KX, KY, KW, KH), a(0.5, 0.4), '#6a4a30', 7, 21);
  mum(ctx, [[KX, KY + 250], [KX + KW, KY + 250]], a(0.6, 0.3), '#6a4a30', 5, 24);
  tara(ctx, [[KX - 36, KY], [KX + KW / 2, KY - 170], [KX + KW + 36, KY]], a(0.7, 0.3), '#8a3a2a', 8, 22, 0.75);
  mum(ctx, [[KX - 36, KY], [KX + KW / 2, KY - 170], [KX + KW + 36, KY], [KX - 36, KY]], a(0.7, 0.3), '#4a1a12', 6, 23);
  // baca
  tara(ctx, [[KX + 340, KY - 70], [KX + 340, KY - 150], [KX + 390, KY - 150], [KX + 390, KY - 40]], a(0.75, 0.2), '#7a3a2a', 5, 25, 0.85);
  // üst kat pencereleri (biri ışıklı, biri karanlık)
  const ust = [[KX + 60, KY + 70, '#ffc84a'], [KX + 300, KY + 70, '#141420']];
  ust.forEach(([px, py, r], i) => { const ff = a(0.9 + i * 0.06, 0.2); tara(ctx, [[px, py], [px + 110, py], [px + 110, py + 110], [px, py + 110]], ff, r, 5, 30 + i, 0.9); mum(ctx, kutu(px, py, 110, 110), ff, '#3a2a20', 4, 40 + i); mum(ctx, [[px + 55, py], [px + 55, py + 110]], ff, '#3a2a20', 3, 44 + i); });
  // alt kat: büyük ışıklı pencere (aile) + kapı
  const PX = KX + 40, PY = KY + 300, PW = 250, PH = 180;
  const pf = a(1.05, 0.25);
  tara(ctx, [[PX, PY], [PX + PW, PY], [PX + PW, PY + PH], [PX, PY + PH]], pf, '#ffc84a', 6, 46, 0.9);
  mum(ctx, kutu(PX, PY, PW, PH), pf, '#3a2a20', 5, 47);
  tara(ctx, [[KX + 340, KY + KH], [KX + 340, KY + 330], [KX + 430, KY + 330], [KX + 430, KY + KH]], a(1.1, 0.2), '#5a3a22', 5, 52, 0.85);
  mum(ctx, daire(KX + 415, KY + 430, 5), a(1.1, 0.2), '#e0c870', 4, 53);
  // pencerede üç çöp adam: Baba (gözlüklü), Defne, Ege
  copAdam(ctx, PX + 60, PY + 40, 19, 128, a(1.3, 0.35), 60, { gozluk: true, sac: '#9a9aa0' });
  copAdam(ctx, PX + 135, PY + 56, 17, 112, a(1.45, 0.35), 70, { sac: '#3a2418' });
  copAdam(ctx, PX + 200, PY + 86, 14, 82, a(1.6, 0.35), 80, { sac: '#5a3a22' });

  // --- dışarıda, pencerenin yanında: telefonlu kadın ---
  const kf = a(1.9, 0.6);
  kadin(ctx, 190, 1210 - 196 * 1.4, 1.4, kf, 100, a(2.4, 0.3) * (0.6 + 0.4 * Math.sin(u * 7)));

  // --- yazılar ---
  const t1 = a(2.5, 0.9);
  if (t1 > 0) {
    const metin = 'Annem bizi arıyor';
    const n = Math.floor(metin.length * t1);
    ctx.save(); ctx.font = '84px ElYazisi'; ctx.fillStyle = '#3a3040'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const gen = ctx.measureText(metin).width;
    ctx.fillText(metin.slice(0, n), W / 2 - gen / 2, 1355);
    ctx.restore();
  }
  const t2 = a(3.3, 0.45);
  if (t2 > 0) {
    ctx.save(); ctx.globalAlpha = t2; ctx.font = 'bold 80px Sans2'; ctx.fillStyle = '#c0392b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const s2 = lerp(1.12, 1, cikis(t2)); ctx.translate(W / 2, 1495); ctx.scale(s2, s2);
    ctx.letterSpacing = '6px'; ctx.fillText('2. BÖLÜM YAKINDA', 0, 0);
    ctx.restore();
  }
  const t3 = a(3.7, 0.5);
  if (t3 > 0) {
    ctx.save(); ctx.globalAlpha = t3 * 0.85; ctx.font = '50px Serif2'; ctx.fillStyle = '#5a5560'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '12px'; ctx.fillText('ANNEM ARIYOR', W / 2 + 6, 1612);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = t3 * 0.5; ctx.strokeStyle = '#5a5560'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 240, 1660); ctx.lineTo(W / 2 + 240, 1660); ctx.stroke(); ctx.restore();
  }
  const t4 = a(4.0, 0.5);
  if (t4 > 0) {
    ctx.save(); ctx.globalAlpha = t4; ctx.font = '52px ElYazisi'; ctx.fillStyle = '#7a1a24'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Sence telefonu kim açtı?', W / 2, 1745);
    ctx.font = '40px ElYazisi'; ctx.fillStyle = '#5a5560'; ctx.fillText('Yorumlara yaz.', W / 2, 1805);
    ctx.restore();
  }
  const g = 1 - kis(u / 0.35); if (g > 0) { ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(0, 0, W, H); }
  const c2 = kis((u - (S.d - 0.4)) / 0.38); if (c2 > 0) { ctx.fillStyle = `rgba(0,0,0,${c2})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { ciz };

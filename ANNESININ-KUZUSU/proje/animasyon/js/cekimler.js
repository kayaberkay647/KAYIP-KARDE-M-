/* ANNESİNİN KUZUSU — çekim listesi */
'use strict';
const K = (x, y, z) => ({ x, y, z });
const kamA = (...k) => t => anim(t, k);
const ER = s => ({ tip: 'erit', sure: s });
function baslik(ctx, t) {
  const a = ss(seg(t, 0.4, 1.1)) * (1 - ss(seg(t, 2.6, 3.3))); if (a <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255,250,240,0.95)'; ctx.shadowBlur = 24; ctx.fillStyle = '#5a3a2e'; ctx.font = '700 120px "Caveat", cursive';
  ctx.fillText('Annesinin Kuzusu', W / 2, 250 - 10 * (1 - a)); ctx.shadowBlur = 0;
  kuzu(ctx, W / 2 + 300, 330, 0.55, t);
  ctx.restore();
}
const CEKIMLER = [
  // 1 · yatak odası
  { t0: 0, t1: 3.6, ciz: (c, t) => sahne1(c, t, 'a'), ekran: baslik, kam: kamA([0, K(560, 1060, 1.06)], [3.6, K(540, 1040, 1.13)]) },
  { t0: 3.6, t1: 6.3, ciz: (c, t) => sahne1(c, t, 'b'), kam: kamA([3.6, K(770, 900, 1.85)], [6.3, K(770, 900, 1.95)]) },
  { t0: 6.3, t1: 11.6, ciz: (c, t) => sahne1(c, t, 'c'), kam: kamA([6.3, K(480, 760, 1.6)], [11.6, K(480, 750, 1.7)]) },
  // 2 · kahvaltı
  { t0: 11.6, t1: 16.2, ciz: (c, t) => sahne2(c, t, 'a'), giris: ER(0.5), kam: kamA([11.6, K(540, 1020, 1.1)], [16.2, K(540, 1000, 1.16)]) },
  { t0: 16.2, t1: 19.6, ciz: (c, t) => sahne2(c, t, 'b'), kam: kamA([16.2, K(470, 760, 1.6)], [19.6, K(470, 750, 1.7)]) },
  { t0: 19.6, t1: 24.0, ciz: (c, t) => sahne2(c, t, 'c'), kam: kamA([19.6, K(540, 1000, 1.2)], [24.0, K(520, 990, 1.28)]) },
  { t0: 24.0, t1: 26.6, ciz: (c, t) => sahne2(c, t, 'd'), kam: kamA([24.0, K(770, 920, 1.85)], [26.6, K(770, 920, 1.95)]) },
  // 3 · mont
  { t0: 26.6, t1: 29.2, ciz: (c, t) => sahne3(c, t, 'a'), giris: ER(0.45), kam: kamA([26.6, K(560, 1080, 1.05)], [29.2, K(540, 1070, 1.1)]) },
  { t0: 29.2, t1: 32.8, ciz: (c, t) => sahne3(c, t, 'b'), kam: kamA([29.2, K(720, 820, 1.6)], [32.8, K(720, 840, 1.7)]) },
  // 4 · su
  { t0: 32.8, t1: 35.0, ciz: (c, t) => sahne4(c, t, 'a'), giris: ER(0.45), kam: kamA([32.8, K(560, 1080, 1.05)], [35.0, K(560, 1070, 1.1)]) },
  { t0: 35.0, t1: 38.4, ciz: (c, t) => sahne4(c, t, 'b'), kam: kamA([35.0, K(840, 860, 1.6)], [38.4, K(840, 860, 1.68)]) },
  { t0: 38.4, t1: 41.8, ciz: (c, t) => sahne4(c, t, 'c'), kam: kamA([38.4, K(340, 920, 1.45)], [39.6, K(340, 880, 1.45)], [41.8, K(340, 870, 1.52)]) },
  // 5 · akşam yemeği
  { t0: 41.8, t1: 47.5, ciz: (c, t) => sahne5(c, t, 'a'), giris: ER(0.5), kam: kamA([41.8, K(540, 980, 1.12)], [47.5, K(520, 950, 1.32)]) },
  { t0: 47.5, t1: 48.8, ciz: (c, t) => sahne5(c, t, 'b'), kam: kamA([47.5, K(780, 890, 1.9)], [48.8, K(780, 890, 1.97)]) },
  // 6 · lavabo
  { t0: 48.8, t1: 51.1, ciz: (c, t) => sahne6(c, t, 'a'), giris: ER(0.45), kam: kamA([48.8, K(520, 1020, 1.12)], [51.1, K(520, 1010, 1.17)]) },
  { t0: 51.1, t1: 53.3, ciz: (c, t) => sahne6(c, t, 'b'), kam: kamA([51.1, K(770, 880, 1.8)], [53.3, K(770, 880, 1.88)]) },
  { t0: 53.3, t1: 57.6, ciz: (c, t) => sahne6(c, t, 'c'), kam: kamA([53.3, K(300, 820, 1.65)], [57.6, K(300, 820, 1.78)]) },
  // 7 · gece
  { t0: 57.6, t1: 62.55, ciz: (c, t) => sahne7(c, t, 'a'), giris: ER(0.6), kam: kamA([57.6, K(680, 1000, 1.15)], [62.55, K(680, 980, 1.24)]) },
  { t0: 62.55, t1: 63.5, ciz: (c, t) => sahne7(c, t, 'b'), kam: kamA([62.55, K(430, 1110, 3.1)], [63.5, K(430, 1110, 3.25)]) },
  { t0: 63.5, t1: 64.9, ciz: (c, t) => sahne7(c, t, 'c'), kam: kamA([63.5, K(700, 760, 1.85)], [64.9, K(700, 760, 1.9)]) },
  { t0: 64.9, t1: 69.8, ciz: (c, t) => sahne7(c, t, 'd'), ekran: (c, t) => anneTelefonda(c, t, ss(seg(t, 65.0, 65.5)) * (1 - ss(seg(t, 69.3, 69.8)))), kam: kamA([64.9, K(690, 820, 1.5)], [69.8, K(690, 820, 1.58)]) },
  { t0: 69.8, t1: 72.0, ciz: (c, t) => sahne7(c, t, 'e'), kam: kamA([69.8, K(900, 720, 1.75)], [72.0, K(900, 720, 1.82)]) },
  // 8 · kapanış
  { t0: 72.0, t1: SURE, ciz: (c, t) => sahne8(c, t), giris: ER(1.0), el: 0.15, kam: kamA([72, K(540, 960, 1.0)], [81, K(540, 960, 1.03)]) },
];

/* ANNESİNİN KUZUSU — kadro */
'use strict';
const KEREM_TEN = { ten: '#ecc29e', tenG: '#cf9a76', yanak: '#e48f79', yanakA: 0.1, iris: '#3e2618', kas: '#1d1410', kasK: 1.15, agizW: 0.31,
  sac: { stil: 'erkek', daginik: 1, renk: '#211713', renkG: '#0f0a08', parlak: '#54433b' }, sakal: '#211713', sakalA: 0.34 };
const ASLI_TEN = { ten: '#f6d3bd', tenG: '#e0a98f', yanak: '#f08f8f', yanakA: 0.26, iris: '#4a2c1c', kas: '#2a1a14', kirpik: 1, dudak: '#d9767c', kasK: 0.62, agizW: 0.28,
  gogusW: 14, belW: 11.5, kalcaW: 13.8 };
const SAC_ASLI = { renk: '#231713', renkG: '#120b08', parlak: '#5e463d', toka: 'papatya' };
const COR = '#f3f1ec', CORG = '#d9d5cc';
const KADRO = {
  K_GOMLEK: tasarim('erkek', { ...KEREM_TEN, kiyafet: { ust: '#f6f4ef', ustG: '#d9d3c8', yaka: 'v', dugme: '#d8d1c4', manset: '#f1eee8', alt: '#24252c', altG: '#15161b', ayakkabi: COR, ayakkabiG: CORG } }),
  K_TISORT: tasarim('erkek', { ...KEREM_TEN, kiyafet: { ust: '#f7f5f1', ustG: '#d8d3cb', kisaKol: 1, yaka: 'yuvarlak', alt: '#b7bac1', altG: '#979aa2', ayakkabi: COR, ayakkabiG: CORG } }),
  K_TISORT2: tasarim('erkek', { ...KEREM_TEN, kiyafet: { ust: '#f7f5f1', ustG: '#d8d3cb', kisaKol: 1, yaka: 'yuvarlak', alt: '#2f2e35', altG: '#1d1c22', ayakkabi: COR, ayakkabiG: CORG } }),
  K_MAVI: tasarim('erkek', { ...KEREM_TEN, kiyafet: { ust: '#94b2dc', ustG: '#7090bd', yaka: 'v', dugme: '#e9eef6', manset: '#a3bfe4', alt: '#2f2e35', altG: '#1d1c22', ayakkabi: COR } }),
  K_BEJ: tasarim('erkek', { ...KEREM_TEN, kiyafet: { ust: '#ece2cf', ustG: '#cdbfa6', kisaKol: 1, yaka: 'yuvarlak', alt: '#29282e', altG: '#18171c', ayakkabi: COR, ayakkabiG: CORG } }),
  A_BLUZ: tasarim('kadin', { ...ASLI_TEN, sac: { stil: 'uzun', ...SAC_ASLI }, kiyafet: { ust: '#fbf8f2', ustG: '#ddd5c9', kisaKol: 1, yaka: 'yuvarlak', alt: '#c3d1aa', altG: '#9fb083', altDesen: 'cizgi', altDesenRenk: '#7f9566', ayakkabi: COR, ayakkabiG: CORG } }),
  A_YESIL: tasarim('kadin', { ...ASLI_TEN, sac: { stil: 'uzun', ...SAC_ASLI }, kiyafet: { ust: '#a8ba92', ustG: '#879c70', yaka: 'yuvarlak', manset: '#b4c59f', alt: '#a8ba92', altG: '#879c70', ayakkabi: '#f1ece2', ayakkabiG: '#d6cfc1' } }),
  A_GRI: tasarim('kadin', { ...ASLI_TEN, sac: { stil: 'atkuyrugu', ...SAC_ASLI, toka: 'papatya' }, kiyafet: { ust: '#c3c3c9', ustG: '#a0a0a8', yaka: 'yuvarlak', manset: '#cfcfd4', alt: '#b9b9c0', altG: '#9898a0', ayakkabi: '#f1ece2' } }),
  A_CICEK: tasarim('kadin', { ...ASLI_TEN, sac: { stil: 'uzun', ...SAC_ASLI }, kiyafet: { ust: '#f8eee8', ustG: '#dfcfc6', ustDesen: 'cicek', ustDesenRenk: '#d9707e', yaka: 'yuvarlak', alt: '#4f5470', altG: '#373b52', ayakkabi: '#f1ece2' } }),
  A_PEMBE: tasarim('kadin', { ...ASLI_TEN, sac: { stil: 'topuz', ...SAC_ASLI }, kiyafet: { ust: '#ec9ead', ustG: '#cf7d8e', kisaKol: 1, yaka: 'yuvarlak', alt: '#3b3b46', altG: '#272731', ayakkabi: '#f1ece2' } }),
  A_GECE: tasarim('kadin', { ...ASLI_TEN, sac: { stil: 'uzun', ...SAC_ASLI }, kiyafet: { ust: '#ec9ead', ustG: '#cf7d8e', kisaKol: 1, yaka: 'yuvarlak', alt: '#f8e8ea', altG: '#e0c8cc', altDesen: 'cicek', altDesenRenk: '#d9707e', ayakkabi: '#f1ece2' } }),
  ANNE: tasarim('kadin', { ten: '#efc6a8', tenG: '#d29c7f', yanak: '#e8907f', yanakA: 0.24, iris: '#4f3424', kas: '#8a7f79', kirpik: 1, dudak: '#c97a76', kasK: 0.6, yas: 0.75, gozluk: 1, agizW: 0.3,
    sac: { stil: 'alcakTopuz', renk: '#a39a95', renkG: '#756d69', parlak: '#dcd5d0' },
    kiyafet: { ust: '#b9726c', ustG: '#975650', etek: '#7d5f58', etekG: '#624842', ayakkabi: '#6b4d40', yaka: 'yuvarlak', manset: '#c98580', uzunUst: 6 } }),
};
// annenin önlüğü (gövdenin önüne)
function onluk(c, J, renk = '#f4e7d6') {
  const w = J.omz * 0.72, p = new Path2D();
  p.moveTo(-w * 0.62, J.oY + 9); p.lineTo(w * 0.62, J.oY + 9); p.lineTo(w * 0.7, J.bY + 2); p.lineTo(w * 1.05, J.kY + 16); p.quadraticCurveTo(0, J.kY + 19, -w * 1.05, J.kY + 16); p.lineTo(-w * 0.7, J.bY + 2); p.closePath();
  boya(c, p, renk, { r: '#dcc9b0', dx: 1.5, dy: 0 }, KONTUR, J.L);
  c.save(); c.clip(p); desenCiz(c, p, 'kalp', 14, 'rgba(220,120,130,0.5)', -30, J.oY, 60, 80); c.restore();
  c.strokeStyle = '#dcc9b0'; c.lineWidth = J.L * 1.6; c.beginPath(); c.moveTo(-w * 0.62, J.oY + 9); c.lineTo(-w * 0.3, J.oY - 1); c.moveTo(w * 0.62, J.oY + 9); c.lineTo(w * 0.3, J.oY - 1); c.stroke();
}

/* İLK EVİM — koreografi (2): okul, kapı önü, otogar, lohusa evi, final, kapanış */
'use strict';

function sirtCantasi(renk) { // sırt çantası (arkadan görünüşte gövdenin üstüne, önden askılar)
  return (c, J) => {
    if (J.arka) { const p = new Path2D(); p.roundRect(-J.omz * 0.72, J.oY + 4, J.omz * 1.44, (J.kY - J.oY) * 0.78, 6); boya(c, p, renk, { r: koyu(renk, 0.2), dx: 2, dy: 0 }, KONTUR, J.L); const q = new Path2D(); q.roundRect(-J.omz * 0.5, J.oY + (J.kY - J.oY) * 0.45, J.omz, (J.kY - J.oY) * 0.28, 4); boya(c, q, acik(renk, 0.2), null, KONTUR, J.L * 0.8); ayiCiz(c, J.omz * 0.62, J.oY + (J.kY - J.oY) * 0.62, 0.32); }
    else { c.strokeStyle = koyu(renk, 0.1); c.lineWidth = 2.2; for (const tr of [-1, 1]) { c.beginPath(); c.moveTo(tr * J.omz * 0.55, J.oY + 1); c.lineTo(tr * J.omz * 0.62, J.oY + (J.kY - J.oY) * 0.6); c.stroke(); } }
  };
}
// arkadan → önden dönüş (iki çizimin kısa çapraz geçişi)
function donus(ctx, T, ad, oArka, oOn, t, t0, sure = 0.22) {
  const k = seg(t, t0, t0 + sure);
  if (k <= 0) return ciz(ctx, T, ad, { ...oArka, arka: 1 }, t);
  if (k >= 1) return ciz(ctx, T, ad, oOn, t);
  ctx.save(); ctx.globalAlpha = 1 - k; ciz(ctx, T, ad, { ...oArka, arka: 1 }, t); ctx.restore();
  ctx.save(); ctx.globalAlpha = k; const J = ciz(ctx, T, ad, oOn, t); ctx.restore(); return J;
}

/* ======================= 5 · İLKOKUL (63.0–73.5) ======================= */
function sahne5a(ctx, t) {
  mekanOkul(ctx, t);
  const E = KADRO.E_COCUK;
  // yürür (63.0–64.9), döner + el sallar (64.9–66.8), koşarak girer (66.9–68.3)
  const y1 = sio(seg(t, 63.0, 64.9)), y2 = ss(seg(t, 66.9, 68.3));
  const x = lerp(lerp(640, 545, y1), 520, y2), y = lerp(lerp(1760, 1330, y1), 1060, y2), s = lerp(lerp(6.4, 4.6, y1), 3.3, y2);
  const yuru = (t < 64.9 || t > 66.9) && t < 68.3 ? 1 : 0;
  const ortak = { x, y, s, yuru, adim: t * 8.5, sirtCanta: sirtCantasi('#f29bb2') };
  const onden = t > 64.9 && t < 66.95;
  const zip = onden ? Math.abs(Math.sin((t - 65.0) * 7)) * 1.5 * (t < 66.6 ? 1 : 0) : 0;
  if (t < 66.9) donus(ctx, E, 'ELIF', ortak, { ...ortak, y: y - zip * s, yuru: 0, ifade: ifadeZaman(t, [[0, 'mutlu'], [65.3, 'gulumse'], [66.7, 'mutlu']]), yaw: 0.1, bakX: 0.4, eller: { sag: { x: 4, y: -16 + salla(t, 11, 2), tip: 'salla' }, sol: { x: -2, y: 18 } } }, t, 64.9);
  else { ctx.save(); ctx.globalAlpha = 1 - seg(t, 68.0, 68.3); ciz(ctx, E, 'ELIF', { ...ortak, arka: 1 }, t); ctx.restore(); }
  // Zeynep (önde, arkadan)
  const Z = KADRO.Z_OKUL, sallaA = ss(seg(t, 65.2, 65.6)) * (1 - ss(seg(t, 67.8, 68.3)));
  ciz(ctx, Z, 'ZEYNEP', { x: 870, y: 2040, s: 8.2, arka: 1, egim: -0.04, golge: 0,
    eller: { sag: sallaA > 0.02 ? { x: lerp(-2, 7, sallaA) + salla(t, 6, 2.5) * sallaA, y: lerp(38, -24, sallaA), tip: 'salla' } : { x: -2, y: 38 }, sol: { x: 2, y: 38 } } }, t);
  // sabah güneşi
  isikTopu(ctx, 900, 120, 900, '#fff3c8', 0.3);
  tozlar(ctx, t, 0, 300, W, 1200, 30, '#fff7d6', 0.45, 3);
}
function sahne5b(ctx, t) {
  bulanik(ctx, 9, g => { mekanOkul(g, t); isikTopu(g, 900, 120, 900, '#fff3c8', 0.3); });
  for (let i = 0; i < 9; i++) isikTopu(ctx, 80 + hash(i) * 920, 300 + hash(i + 4) * 900, 40 + hash(i + 9) * 50, '#fff6d8', 0.25);
  const Z = KADRO.Z_OKUL;
  const zIf = ifadeZaman(t, [[0, 'sefkat'], [68.9, 'dua', 0.5], [71.4, 'sefkat', 0.5]]);
  ciz(ctx, Z, 'ZEYNEP', { x: 560, y: 2320, s: 11, golge: 0, ifade: zIf, gozyasi: ss(seg(t, 68.6, 70)) * 0.7, yaw: -0.18, bakX: -0.35, bakY: -0.15, egim: 0.05,
    eller: { sol: { x: 13, y: 13, tip: 'acik', onde: 1 }, sag: { x: -2, y: 38 } } }, t);
  tozlar(ctx, t, 0, 200, W, 1500, 24, '#fff7d6', 0.55, 8);
}

/* ======================= 6 · KAPI ÖNÜ (73.5–86.0) ======================= */
function sahne6(ctx, t) {
  const kapiAci = 1 - eio(seg(t, 79.55, 80.2));
  mekanKoridor(ctx, t, { kapiAci: 1.5 });
  if (t < 79.55) kapiPanel(ctx, 640, 400, 330, 1100, '#a9734f', '#8a5a3c', 1);
  const E = KADRO.E_GENC;
  // yürür → kapıda döner (77.2) → çıkar (78.9–79.7)
  const y1 = sio(seg(t, 73.5, 76.6)), y2 = sio(seg(t, 78.9, 79.75));
  const ex = lerp(lerp(560, 790, y1), 880, y2), ey = lerp(lerp(1760, 1580, y1), 1520, y2), es = lerp(lerp(6.8, 6.0, y1), 5.4, y2);
  const onden = t > 77.2 && t < 78.95;
  const ortak = { x: ex, y: ey, s: es, yuru: (t < 76.6 || t > 78.9) ? 1 : 0, adim: t * 7.5, sirtCanta: sirtCantasi('#3b4a6b') };
  if (t < 79.9) {
    ctx.save();
    if (t > 79.0) { ctx.beginPath(); ctx.rect(640, 0, 330, 1500 + 400 * (1 - y2)); ctx.rect(0, 0, 640, H); ctx.clip(); }
    if (onden || t < 78.95) donus(ctx, E, 'ELIF', ortak, { ...ortak, yuru: 0, ifade: ifadeZaman(t, [[0, 'bikkin'], [78.6, 'notr']]), yaw: -0.55, bakX: -0.7, bakY: t > 78.0 && t < 78.7 ? -1 : -0.2, egim: -0.06,
      eller: { sol: { x: 3, y: 34 }, sag: { x: -6, y: 20, tip: 'tut', onde: 1 } } }, t, 77.2, 0.2);
    else ciz(ctx, E, 'ELIF', { ...ortak, arka: 1 }, t);
    ctx.restore();
  }
  if (t >= 79.55) kapiPanel(ctx, 640, 400, 330, 1100, '#a9734f', '#8a5a3c', kapiAci);
  // Zeynep
  const Z = KADRO.Z_KAPI;
  const sesle = ss(seg(t, 74.2, 74.6)) * (1 - ss(seg(t, 77.0, 77.6)));
  const zIf = ifadeZaman(t, [[0, 'endise'], [77.7, 'sasir'], [78.6, 'gulumse'], [80.3, 'sasir', 0.2], [80.9, 'sefkat']]);
  ciz(ctx, Z, 'ZEYNEP', { x: 300, y: 1720, s: 6.9, ifade: zIf, gozyasi: ss(seg(t, 81.5, 83.5)) * 0.4, yaw: lerp(0.3, 0.42, seg(t, 76, 78)), bakX: 0.7, egim: t > 80.9 ? 0.07 : 0,
    eller: { sag: sesle > 0.02 ? { x: lerp(0, 9, sesle), y: lerp(36, 2, sesle), tip: 'salla', onde: 1 } : { x: -2, y: 37 }, sol: t > 81.2 ? { x: lerp(2, 13, ss(seg(t, 81.2, 81.9))), y: lerp(37, 14, ss(seg(t, 81.2, 81.9))), tip: 'acik', onde: 1 } : { x: 2, y: 37 } } }, t);
  isikTopu(ctx, 800, 900, 700, '#fff1c8', 0.22 * (0.4 + 0.6 * kapiAci));
  if (t > 80.2) geceIsigi(ctx, '#d9c3a8', 0.18 * ss(seg(t, 80.2, 81.5)), []);
}

/* ======================= 7 · OTOGAR (86.0–104.0) ======================= */
function sahne7a(ctx, t) {
  mekanOtogar(ctx, t);
  otobusCiz(ctx, 600, 1330, 0.72, t);
  valizCiz(ctx, 590, 1735, 2.4);
  const M = KADRO.M_OTOGAR, E = KADRO.E_UNI;
  const sal = Math.sin(t * 1.2) * 0.02;
  const Mo = { x: 330, y: 1690, s: 6.6, ifade: ifadeZaman(t, [[0, 'sefkat'], [87.4, 'notr'], [89.9, 'sefkat']]), egim: 0.1 + sal, yaw: 0.15, bakY: 0.5, gozyasi: 0.35,
    eller: { sol: { x: 17, y: 39, tip: 'acik', onde: 1 }, sag: { x: -7, y: 36, tip: 'acik', onde: 1 } }, ondeAtla: 1 };
  const JM = ciz(ctx, M, 'MURAT', Mo, t);
  ciz(ctx, E, 'ELIF', { x: 372, y: 1712, s: 6.3, arka: 1, egim: -0.2 + sal, eller: { sol: { x: -9, y: 14, arka: 1 }, sag: { x: 9, y: 14, arka: 1 } }, sirtCanta: sirtCantasi('#6b5a7a') }, t);
  JM.ondeCiz();
  const Z = KADRO.Z_OTOGAR;
  ciz(ctx, Z, 'ZEYNEP', { x: 820, y: 1720, s: 6.6, ifade: IFADE.aglamakli, gozyasi: 0.9, yaw: -0.3, bakX: -0.6, kafaY: Math.sin(t * 9) * 0.25,
    eller: { sol: { x: 11, y: -2, tip: 'yumruk', onde: 1 }, sag: { x: -2, y: 37 } } }, t);
  geceIsigi(ctx, '#f0a070', 0.1, [[250, 260, 300, '#ffd28a', 0.3], [830, 260, 300, '#ffd28a', 0.3], [540, 1100, 900, '#ffb070', 0.12]]);
}
function sahne7Arka(g, t) { mekanOtogar(g, t); otobusCiz(g, 600, 1330, 0.72, t); geceIsigi(g, '#f0a070', 0.1, [[540, 1100, 900, '#ffb070', 0.15]]); }
function sahne7b(ctx, t) {
  bulanik(ctx, 10, g => sahne7Arka(g, t));
  const E = KADRO.E_UNI;
  ciz(ctx, E, 'ELIF', { x: 470, y: 2280, s: 10.8, golge: 0, ifade: ifadeZaman(t, [[0, 'aglamakli'], [91.3, 'mutluAgla']]), gozyasi: 0.85, yaw: 0.32, bakX: 0.6, egim: 0.06,
    eller: { sol: { x: 2, y: 38 }, sag: { x: -2, y: 38 } } }, t);
  isikTopu(ctx, 900, 400, 600, '#ffcf90', 0.2);
}
function sahne7c(ctx, t) {
  bulanik(ctx, 10, g => sahne7Arka(g, t));
  const Z = KADRO.Z_OTOGAR;
  const sil = ss(seg(t, 95.4, 95.9)) * (1 - ss(seg(t, 97.8, 98.4)));
  ciz(ctx, Z, 'ZEYNEP', { x: 600, y: 2310, s: 10.8, golge: 0, ifade: ifadeZaman(t, [[0, 'aglamakli'], [94.9, 'mutluAgla']]), gozyasi: 1, yaw: -0.28, bakX: -0.55, kafaY: Math.sin(t * 8) * 0.3 * (t < 95.5 ? 1 : 0.4),
    eller: { sag: sil > 0.02 ? { x: lerp(-2, -12, sil), y: lerp(37, -16, sil), tip: 'yumruk', onde: 1 } : { x: -2, y: 37 }, sol: { x: 2, y: 37 } } }, t);
  isikTopu(ctx, 200, 400, 600, '#ffcf90', 0.2);
}
function sahne7d(ctx, t) {
  mekanOtogar(ctx, t);
  const git = Math.pow(seg(t, 99.6, 103.6), 2);
  otobusCiz(ctx, 430 + git * 1250, 1330, 0.8, t, { tekerHiz: git * 6, pencere: 0, pencereCiz: (c, px, py) => {
    c.fillStyle = '#4a5577'; c.fillRect(px - 100, py - 240, 200, 240);
    ciz(c, KADRO.E_UNI, 'ELIF', { x: px - 10, y: py + 205, s: 1.8, golge: 0, ifade: IFADE.mutluAgla, gozyasi: 0.6, eller: { sag: { x: 8, y: -16 + salla(t, 8, 2), tip: 'salla' } } }, t);
  } });
  const M = KADRO.M_OTOGAR, Z = KADRO.Z_OTOGAR;
  const sar = ss(seg(t, 101.4, 102.2)), sallaM = 1 - ss(seg(t, 100.4, 101.2));
  const JM = ciz(ctx, M, 'MURAT', { x: 190, y: 1770, s: 6.8, ifade: IFADE.sefkat, gozyasi: 0.3, yaw: 0.4, bakX: 0.8, egim: sar * 0.06,
    eller: { sag: sar > 0.02 ? { x: lerp(-2, 14, sar), y: lerp(40, 30, sar), tip: 'acik', onde: 1, dis: -1 } : { x: 6 + salla(t, 6, 3) * sallaM, y: lerp(40, -24, sallaM), tip: 'salla' }, sol: { x: 2, y: 40 } }, ondeAtla: 1 }, t);
  ciz(ctx, Z, 'ZEYNEP', { x: 410, y: 1770, s: 6.8, ifade: ifadeZaman(t, [[0, 'aglamakli'], [100.0, 'dua', 0.6], [102.6, 'aglamakli', 0.5]]), gozyasi: 1, yaw: 0.45, bakX: 0.8, egim: -sar * 0.05,
    eller: { sol: { x: 11, y: -2, tip: 'yumruk', onde: 1 }, sag: { x: 6 + salla(t, 6, 2) * (1 - seg(t, 101, 102)), y: lerp(-22, 34, ss(seg(t, 100.6, 101.6))), tip: 'salla' } } }, t);
  JM.ondeCiz();
  geceIsigi(ctx, '#e08a68', 0.16 * seg(t, 99, 104), [[250, 260, 300, '#ffd28a', 0.32], [830, 260, 300, '#ffd28a', 0.32]]);
}

/* ======================= 8 · LOHUSA EVİ (104.0–113.5) ======================= */
function sahne8(ctx, t) {
  mekanLohusa(ctx, t);
  const Z = KADRO.Z_NINE, E = KADRO.E_ANNE;
  const uzat = ss(seg(t, 105.2, 105.8)) * (1 - ss(seg(t, 108.0, 108.6)));
  const gul = t > 108.9 ? Math.abs(Math.sin((t - 108.9) * 7)) * (1 - seg(t, 111.5, 112.5)) : 0;
  ciz(ctx, Z, 'ZEYNEP', { x: 410, y: 1730, s: 6.9, ifade: ifadeZaman(t, [[0, 'gulumse'], [105.3, 'sefkat'], [108.0, 'gulumse'], [109.2, 'mutlu']]), yaw: 0.3, bakX: 0.6, egim: gul * 0.04, kafaY: -gul * 0.6,
    eller: { sol: { x: 13 + uzat * 3, y: 30 - uzat * 5, tip: 'tut', onde: 1 }, sag: { x: -13 + uzat * 3, y: 30 - uzat * 5, tip: 'tut', onde: 1 } },
    onCiz: (c, J) => kapKulesi(c, 1 + uzat * 3, J.oY + 42 - uzat * 5, 0.6) }, t);
  const gul2 = t > 108.4 ? Math.abs(Math.sin((t - 108.4) * 8)) * (1 - seg(t, 111.8, 112.6)) : 0;
  ciz(ctx, E, 'ELIF', { x: 790, y: 1730, s: 6.8, ifade: ifadeZaman(t, [[0, 'sasir'], [105.6, 'hayran'], [108.2, 'kikir'], [111.0, 'mutlu'], [112.3, 'gulumse']]), yaw: -0.3, bakX: -0.6, egim: -0.05 - gul2 * 0.05, kafaY: -gul2 * 0.8,
    eller: { sol: { x: 14, y: 26, tip: 'tut', onde: 1 }, sag: { x: -12, y: 20, tip: 'acik', onde: 1 } },
    onCiz: (c, J) => kundakCiz(c, 1, J.oY + 21, 1.0, { aci: 1.15, renk: '#bcd7ef', renkG: '#97b7d6', bere: '#e3effa', desen: 'nokta' }) }, t);
  isikTopu(ctx, 185, 600, 600, '#fff6dc', 0.2);
  isikTopu(ctx, 700, 500, 900, '#fff0e0', 0.12);
}

/* ======================= 9 · ÇEMBER KAPANIYOR (113.5–133.0) ======================= */
const PALET9 = { duvar1: '#4f6b66', duvar2: '#5f7a72', desen: 'rgba(255,245,215,0.13)', zemin: '#6a5650', zeminG: '#4c3c37', perde: '#a7b9a6', perdeG: '#839782' };
function sahne9Oda(ctx, t) {
  mekanBebekOdasi(ctx, t, { ayna: 1, palet: PALET9, koridorIsik: 0.35, mobilX: 640, bulut: 1, hali: '#c8b39a', haliK: '#a8927a' });
  besikCiz(ctx, 650, 1450, 1.25, false, { renk: '#f7f4ef', renkG: '#dcd6cc', yatak: '#dfe9f3', firfir: '#ffffff' });
  kundakCiz(ctx, 600, 1372, 2.7, { aci: -1.5, renk: '#bcd7ef', renkG: '#97b7d6', bere: '#e3effa', desen: 'nokta' });
  ayiCiz(ctx, 800, 1352, 2.1, { aci: 0.35 });
}
function sahne9(ctx, t, cekim) {
  sahne9Oda(ctx, t);
  const E = KADRO.E_ANNE, Z = KADRO.Z_NINE_GECE;
  const don = ss(seg(t, 121.6, 122.3)), sar = cekim === 'e' ? 1 : 0;
  const zYakin = t >= 125.2;
  // Zeynep: kapıda (önce) → Elif'in yanında diz çökmüş (sonra)
  let JZ = null;
  if (!zYakin) ciz(ctx, Z, 'ZEYNEP', { x: 160, y: 1580, s: 6.6, ifade: ifadeZaman(t, [[0, 'uykulu'], [117.6, 'sefkat']]), yaw: 0.4, bakX: 0.7, bakY: 0.3, eller: { sol: { x: 2, y: 37 }, sag: { x: -4, y: -2, tip: 'acik' } } }, t);
  const eIf = ifadeZaman(t, [[0, 'sefkat'], [120.6, 'notr'], [121.2, 'hayran', 0.5], [121.9, 'aglamakli'], [124.8, 'aglamakli'], [129.6, 'mutluAgla', 0.8]]);
  const eO = { x: 545, y: 1585, s: 6.6, diz: 1, egil: 0.4, ifade: eIf, gozyasi: ss(seg(t, 121.3, 122.6)) * 0.95, yaw: lerp(0.15, -0.45, don) + sar * 0.3, bakX: lerp(0.3, -0.8, don) * (1 - sar), bakY: lerp(0.9, 0.1, don) * (1 - sar) + sar * 0.8,
    nod: lerp(0.25, 0, don) * (1 - sar) + sar * 0.2, egim: lerp(0.06, -0.06, don) - sar * 0.16,
    eller: { sol: { x: 10, y: 40, tip: 'acik' }, sag: { x: 4, y: 40, tip: 'acik', onde: 1 } } };
  if (zYakin) {
    const zO = { x: 335, y: 1590, s: 6.6, diz: 1, egil: 0.3, ifade: ifadeZaman(t, [[0, 'sefkat'], [129.4, 'mutluAgla', 0.8]]), gozyasi: 0.85, yaw: 0.42 - sar * 0.2, bakX: 0.7 * (1 - sar), bakY: sar * 0.8, nod: sar * 0.2, egim: 0.05 + sar * 0.14,
      eller: sar ? { sag: { x: 31, y: -4, tip: 'acik' }, sol: { x: 6, y: 40 } } : { sag: { x: lerp(-2, 13, ss(seg(t, 126.6, 127.4))), y: lerp(38, 22, ss(seg(t, 126.6, 127.4))), tip: 'acik', onde: 1 }, sol: { x: 6, y: 40 } }, ondeAtla: 1 };
    JZ = ciz(ctx, Z, 'ZEYNEP', zO, t);
  }
  ciz(ctx, E, 'ELIF', eO, t);
  if (JZ) JZ.ondeCiz();
  besikCiz(ctx, 650, 1450, 1.25, true, { renk: '#f7f4ef', renkG: '#dcd6cc', firfir: '#ffffff' });
  const sicak = ss(seg(t, 129.3, 132.5));
  geceIsigi(ctx, '#3f5a72', 0.36 * (1 - sicak * 0.45), [[350, 600, 320, '#ffd28a', 0.35], [140, 800, 420, '#ffc070', 0.16], [520, 1000, 700, '#ffcf90', 0.25 * sicak]]);
  ayHuzmesi(ctx, 650, 330, 560, 600, 280, 1650, 0.13);
}

/* ======================= 10 · KAPANIŞ (133.0–146.0) ======================= */
function sahne10(ctx, t) {
  mekanKapanis(ctx, t, { kalpA: ss(seg(t, 133.0, 134.4)), evA: ss(seg(t, 133.4, 134.8)) });
  // kalbin içinde: anne küçük kızına sarılıyor
  const Z = KADRO.Z_KAPI, E = KADRO.E_COCUK;
  const a = ss(seg(t, 133.6, 135.0));
  ctx.save(); ctx.globalAlpha = a;
  const nef = Math.sin(t * 1.5);
  const JZ = ciz(ctx, Z, 'ZEYNEP', { x: 465, y: 1300, s: 5.0, diz: 1, golge: 0, ifade: IFADE.mutlu, kirp: 0, egim: 0.17 + nef * 0.01, yaw: 0.3,
    eller: { sag: { x: 31, y: 21, tip: 'acik', onde: 1 }, sol: { x: 3, y: 38 } }, ondeAtla: 1 }, t);
  ciz(ctx, E, 'ELIF', { x: 640, y: 1312, s: 5.0, golge: 0, ifade: IFADE.mutlu, kirp: 0, egim: -0.2 - nef * 0.01, yaw: -0.3, eller: { sol: { x: -11, y: -5, tip: 'acik', onde: 1 }, sag: { x: -2, y: 22 } } }, t);
  JZ.ondeCiz();
  ctx.restore();
  mekanKapanisOn(ctx, t);
}
function mekanKapanisOn(ctx, t) { // ev (karakterlerin önünde)
  const ea = ss(seg(t, 133.4, 134.8));
  ctx.save(); ctx.globalAlpha = ea;
  const ex = 540, ey = 1460;
  const d = new Path2D(); d.rect(ex - 170, ey - 170, 340, 170); boya(ctx, d, '#fbeee0', { r: '#ead3bd', dx: -10, dy: 0 }, '#9a6a55', 3);
  const c = new Path2D(); c.moveTo(ex - 200, ey - 160); c.lineTo(ex, ey - 300); c.lineTo(ex + 200, ey - 160); c.closePath(); boya(ctx, c, '#cf7f78', { r: '#b8665f', dx: 0, dy: -10 }, '#9a6a55', 3);
  const k = new Path2D(); k.roundRect(ex - 34, ey - 110, 68, 110, [34, 34, 0, 0]); boya(ctx, k, '#c4645f', null, '#9a6a55', 3);
  ctx.fillStyle = '#f6d0cc'; ctx.fill(kalpYolu(ex, ey - 64, 12));
  for (const wx of [ex - 120, ex + 70]) { ctx.fillStyle = '#ffe2a6'; ctx.fillRect(wx, ey - 130, 50, 50); ctx.strokeStyle = '#9a6a55'; ctx.lineWidth = 3; ctx.strokeRect(wx, ey - 130, 50, 50); }
  isikTopu(ctx, ex - 95, ey - 105, 90, '#ffd890', 0.35); isikTopu(ctx, ex + 95, ey - 105, 90, '#ffd890', 0.35);
  ctx.restore();
}
function sahne10Yazi(ctx, t) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const a1 = ss(seg(t, 134.6, 135.6)), a2 = ss(seg(t, 136.8, 137.8)), a3 = ss(seg(t, 139.3, 140.3));
  ctx.globalAlpha = a1; ctx.fillStyle = '#5b3a33'; ctx.font = '600 60px "Lora", serif'; ctx.fillText('Bir insanın hayattaki', W / 2, 250 - (1 - a1) * 16); ctx.fillText('ilk evi...', W / 2, 330 - (1 - a1) * 16);
  ctx.globalAlpha = a2; ctx.fillStyle = '#c4566a'; ctx.font = 'italic 600 78px "Lora", serif'; ctx.fillText('annesinin kalbidir.', W / 2, 430 - (1 - a2) * 16);
  ctx.globalAlpha = a2; ctx.fillStyle = '#e88fa4'; ctx.fill(kalpYolu(W / 2, 510, 14));
  ctx.globalAlpha = a3; ctx.fillStyle = '#5b3a33'; ctx.font = '600 58px "Lora", serif'; ctx.fillText('Anneler Gününüz kutlu olsun.', W / 2, 1645 - (1 - a3) * 14);
  ctx.globalAlpha = a3 * 0.85; ctx.strokeStyle = '#c99a8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 220, 1702); ctx.lineTo(W / 2 - 30, 1702); ctx.moveTo(W / 2 + 30, 1702); ctx.lineTo(W / 2 + 220, 1702); ctx.stroke(); ctx.fillStyle = '#e88fa4'; ctx.fill(kalpYolu(W / 2, 1704, 10));
  ctx.restore();
}

// HZ. ZEKERİYYA — mekânlar: Kudüs, atölye, Beytülmakdis, gece tepeler, avlu, bahçe, mihrap, gece odası, sokak, zeytinlik, Halep.
// Renkler düz ve sakin (göz yormasın).
// Dünya ölçüsü: 1080 genişlik.

// gökyüzü: gece laciverti → şafak pembesi/turuncusu; yıldızlar şafakla söner
function gokyuzu(ctx, ufuk, safak, t, tohum = 3) {
  const g = ctx.createLinearGradient(0, -400, 0, ufuk);
  g.addColorStop(0, renkKar('#1b2350', '#7f95cf', safak));
  g.addColorStop(0.6, renkKar('#2c3670', '#e9b7b4', safak));
  g.addColorStop(1, renkKar('#46508a', '#f8d6a2', safak));
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, ufuk + 700);
  const r = rastgele(tohum);
  for (let k = 0; k < 70; k++) {
    const x = r() * (W + 600) - 300, y = r() * (ufuk - 150) - 300, s = 1.5 + r() * 3;
    const a = (1 - safak) * (0.45 + 0.35 * Math.sin(t * 0.8 + k));
    if (a > 0.02) { ctx.fillStyle = `rgba(255,250,225,${a})`; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); }
  }
  if (safak > 0.01) {          // ufukta ılık ışık
    const gs = ctx.createRadialGradient(W * 0.55, ufuk, 30, W * 0.55, ufuk, 700);
    gs.addColorStop(0, `rgba(255,226,170,${0.75 * safak})`); gs.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = gs; ctx.fillRect(-700, ufuk - 800, W + 1400, 800);
  }
}

// hilal (ince ay)
function hilal(ctx, x, y, r, alfa = 1, renk = '#fff1b8') {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  const pa = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.6); pa.addColorStop(0, rgba('#fff1b8', 0.25)); pa.addColorStop(1, rgba('#fff1b8', 0));
  ctx.fillStyle = pa; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, Math.PI * 2, true);
  ctx.fillStyle = renk; ctx.fill('evenodd');
  ctx.restore();
}

// ince, yavaş kayan bulut şeritleri
function bulutSeritleri(ctx, t, liste, renk) {
  ctx.fillStyle = renk;
  for (const [x, y, w] of liste) {
    const xx = x + t * 5; ctx.beginPath(); ctx.roundRect(xx - w / 2, y, w, 26, 13); ctx.fill(); ctx.beginPath(); ctx.roundRect(xx - w / 2 + 40, y - 22, w * 0.5, 26, 13); ctx.fill();
  }
}

// cami silueti (kubbe + yarım kubbeler + minare, alemli); pencereleri sıcak ışıkla yanar
function camiSiluet(ctx, x, taban, s, renk, pencere, mx = 300) {
  ctx.save(); ctx.translate(x, taban); ctx.scale(s, s);
  ctx.fillStyle = renk;
  ctx.fillRect(-260, -170, 520, 170);                                  // gövde
  ctx.beginPath(); ctx.arc(0, -170, 150, Math.PI, 0); ctx.fill();      // ana kubbe
  ctx.fillRect(-150, -200, 300, 32);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 190, -170, 70, Math.PI, 0); ctx.fill(); }
  ctx.fillRect(-4, -360, 8, 50);                                       // kubbe alemi
  ctx.beginPath(); ctx.arc(0, -372, 14, 0, Math.PI * 2); ctx.arc(5, -376, 12, 0, Math.PI * 2, true); ctx.fill('evenodd');
  // minare (sağda): gövde, şerefe, külah, alem
  ctx.fillRect(mx, -560, 40, 560);
  ctx.fillRect(mx - 12, -430, 64, 16);
  ctx.beginPath(); ctx.moveTo(mx - 4, -560); ctx.lineTo(mx + 20, -680); ctx.lineTo(mx + 44, -560); ctx.closePath(); ctx.fill();
  ctx.fillRect(mx + 18, -712, 4, 34);
  ctx.beginPath(); ctx.arc(mx + 20, -722, 10, 0, Math.PI * 2); ctx.arc(mx + 24, -725, 8.5, 0, Math.PI * 2, true); ctx.fill('evenodd');
  ctx.fillStyle = pencere;                                             // kemerli pencereler
  for (const px of [-180, -90, 0, 90, 180]) { ctx.beginPath(); ctx.roundRect(px - 18, -120, 36, 70, [18, 18, 4, 4]); ctx.fill(); }
  for (const px of [-60, 0, 60]) { ctx.beginPath(); ctx.roundRect(px - 10, -232, 20, 30, [10, 10, 2, 2]); ctx.fill(); }
  ctx.restore();
}

// yaprak kümesi (ağaç tacı): kontur + tek renk + ışık lekeleri
function yaprakKumesi(ctx, x, y, s, renk, isik, tohum = 1) {
  const r = rastgele(tohum), d = [];
  for (let k = 0; k < 9; k++) d.push([x + (r() - 0.5) * 1.6 * s, y + (r() - 0.5) * 1.0 * s, s * (0.42 + r() * 0.25)]);
  daireKumesi(ctx, d, renk, 7);
  ctx.fillStyle = isik; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(d[k][0] - d[k][2] * 0.3, d[k][1] - d[k][2] * 0.35, d[k][2] * 0.35, d[k][2] * 0.18, -0.5, 0, Math.PI * 2); ctx.fill(); }
}

// @@ÖZEL
// ---------------------------------------------------------------- ortak: taş ev, selvi, zeytin ağacı, zemin
function tasEv(ctx, x, zemin, w, h, renk, isik = 0, kemer = true) {
  ctx.beginPath(); ctx.rect(x - w / 2, zemin - h, w, h); boya(ctx, renk, KONTUR, 5);
  ctx.fillStyle = rgba(KONTUR, 0.15); ctx.fillRect(x - w / 2, zemin - h, w, 12);
  ctx.strokeStyle = rgba(KONTUR, 0.12); ctx.lineWidth = 3;
  for (let y = zemin - h + 40; y < zemin; y += 44) { ctx.beginPath(); ctx.moveTo(x - w / 2 + 6, y); ctx.lineTo(x + w / 2 - 6, y); ctx.stroke(); }
  const pr = isik > 0.01 ? rgba('#ffcf7a', 0.3 + 0.65 * isik) : '#4a3e3a';
  for (const px of w > 200 ? [-w * 0.25, w * 0.25] : [0]) { ctx.beginPath(); kemer ? ctx.roundRect(x + px - 18, zemin - h + 50, 36, 52, [18, 18, 2, 2]) : ctx.rect(x + px - 18, zemin - h + 50, 36, 46); boya(ctx, pr, KONTUR, 4); }
}
function selvi(ctx, x, zemin, s, renk = '#3e6a4a') {
  ctx.beginPath(); ctx.moveTo(x, zemin - 330 * s); ctx.quadraticCurveTo(x + 62 * s, zemin - 160 * s, x + 34 * s, zemin); ctx.lineTo(x - 34 * s, zemin); ctx.quadraticCurveTo(x - 62 * s, zemin - 160 * s, x, zemin - 330 * s); ctx.closePath(); boya(ctx, renk, KONTUR, 5);
}
function zeytin(ctx, x, zemin, s, renk = '#7a9a6a', isik = '#94b484', tohum = 3) {
  ctx.beginPath(); ctx.moveTo(x - 18 * s, zemin); ctx.quadraticCurveTo(x - 30 * s, zemin - 90 * s, x - 6 * s, zemin - 160 * s); ctx.lineTo(x + 14 * s, zemin - 160 * s); ctx.quadraticCurveTo(x + 4 * s, zemin - 80 * s, x + 22 * s, zemin); ctx.closePath(); boya(ctx, '#6a5040', KONTUR, 5);
  yaprakKumesi(ctx, x, zemin - 200 * s, 110 * s, renk, isik, tohum);
}
function zeminCiz(ctx, y, renk, cizgi = true) {
  ctx.fillStyle = renk; ctx.fillRect(-700, y, W + 1400, 1600);
  if (cizgi) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); boya(ctx, null, KONTUR, 5); }
}
// ---------------------------------------------------------------- Kudüs (şafak): taş evler, sur, tepede büyük mabet; gökten inen nur
const KDS = { zemin: 1480 };
function kudus(ctx, t, nur = 0) {
  gokyuzu(ctx, 1150, 0.8, t, 5);
  bulutSeritleri(ctx, t, [[200, 260, 240], [760, 380, 300], [480, 160, 200]], 'rgba(255,240,230,0.5)');
  ctx.fillStyle = '#c4a48c'; ctx.beginPath(); ctx.moveTo(-700, 1060); ctx.quadraticCurveTo(100, 940, 400, 1010); ctx.quadraticCurveTo(760, 920, 1100, 1000); ctx.lineTo(W + 700, 980); ctx.lineTo(W + 700, 1300); ctx.lineTo(-700, 1300); ctx.closePath(); ctx.fill();
  // tepedeki mabet (sade, sütunlu)
  ctx.beginPath(); ctx.rect(330, 990, 420, 90); boya(ctx, '#e2cfac', KONTUR, 5);
  ctx.beginPath(); ctx.rect(380, 780, 320, 210); boya(ctx, '#efe0c0', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(360, 780); ctx.lineTo(540, 700); ctx.lineTo(720, 780); ctx.closePath(); boya(ctx, '#d8c49c', KONTUR, 6);
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.rect(400 + k * 54, 810, 22, 180); boya(ctx, '#f8eed6', KONTUR, 3); }
  ctx.beginPath(); ctx.roundRect(512, 900, 56, 90, [28, 28, 0, 0]); boya(ctx, '#8a6a4a', KONTUR, 4);
  // sur
  ctx.beginPath(); ctx.rect(-700, 1150, W + 1400, 110); boya(ctx, '#d8bc94', KONTUR, 5);
  ctx.fillStyle = '#d8bc94'; for (let x = -680; x < W + 700; x += 70) { ctx.beginPath(); ctx.rect(x, 1126, 40, 26); boya(ctx, '#d8bc94', KONTUR, 4); }
  // evler
  const ev = [[-60, 1290, 260, 220, '#e6d2b0'], [180, 1320, 220, 200, '#dcc4a0'], [880, 1300, 260, 230, '#e6d2b0'], [1110, 1320, 220, 210, '#dcc4a0']];
  for (const [x, z, w, h, r] of ev) tasEv(ctx, x, z, w, h, r, 0.2);
  selvi(ctx, 330, 1310, 0.8); selvi(ctx, 760, 1310, 0.9); zeytin(ctx, 640, 1330, 0.9);
  zeminCiz(ctx, 1300, '#d8bc90');
  tasEv(ctx, 90, KDS.zemin, 320, 300, '#eadabc', 0.15); tasEv(ctx, 990, KDS.zemin, 320, 320, '#e2ceac', 0.15);
  zeytin(ctx, 330, KDS.zemin + 20, 1.2, '#7a9a6a', '#94b484', 5); selvi(ctx, 780, KDS.zemin + 20, 1.2);
  ctx.fillStyle = '#ccb084'; ctx.fillRect(-700, KDS.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, KDS.zemin); ctx.lineTo(W + 700, KDS.zemin); boya(ctx, null, KONTUR, 5);
  huzme(ctx, 540, -420, 540, 860, 60, 170, nur);
}
// ---------------------------------------------------------------- marangoz atölyesi: pencereden güneş huzmesi, alet panosu, tezgâh
const ATL = { zemin: 1540, tezgah: 1190 };
function atolye(ctx, t) {
  ctx.fillStyle = '#b68a5e'; ctx.fillRect(-700, -700, W + 1400, ATL.zemin + 700);
  ctx.strokeStyle = rgba(KONTUR, 0.16); ctx.lineWidth = 4; for (let x = -680; x < W + 700; x += 90) { ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, ATL.zemin); ctx.stroke(); }
  // pencere
  ctx.save(); ctx.beginPath(); ctx.rect(100, 380, 300, 340); ctx.clip();
  const g = ctx.createLinearGradient(0, 380, 0, 720); g.addColorStop(0, '#9cc4e0'); g.addColorStop(1, '#f2dcb4'); ctx.fillStyle = g; ctx.fillRect(100, 380, 300, 340);
  ctx.fillStyle = '#d8c09c'; for (const [x, w, h] of [[150, 90, 120], [260, 120, 160], [360, 80, 100]]) ctx.fillRect(x - w / 2, 720 - h, w, h);
  selvi(ctx, 210, 730, 0.5);
  ctx.restore();
  ctx.beginPath(); ctx.rect(100, 380, 300, 340); boya(ctx, null, '#6a4a30', 18); ctx.beginPath(); ctx.rect(100, 380, 300, 340); boya(ctx, null, KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(250, 380); ctx.lineTo(250, 720); ctx.moveTo(100, 550); ctx.lineTo(400, 550); boya(ctx, null, '#6a4a30', 12);
  // alet panosu
  ctx.beginPath(); ctx.rect(560, 420, 420, 330); boya(ctx, '#c89c6a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(600, 470); ctx.lineTo(760, 470); ctx.lineTo(760, 540); ctx.lineTo(620, 530); ctx.closePath(); boya(ctx, '#b8c0c8', KONTUR, 4);       // testere
  ctx.beginPath(); ctx.rect(760, 476, 60, 50); boya(ctx, '#8a5a34', KONTUR, 4);
  ctx.beginPath(); ctx.rect(860, 460, 18, 160); boya(ctx, '#8a5a34', KONTUR, 4); ctx.beginPath(); ctx.rect(830, 450, 78, 34); boya(ctx, '#7a7a84', KONTUR, 4);     // çekiç
  ctx.beginPath(); ctx.rect(620, 600, 14, 110); boya(ctx, '#8a5a34', KONTUR, 4); ctx.beginPath(); ctx.rect(622, 560, 10, 42); boya(ctx, '#b8c0c8', KONTUR, 3);       // keski
  ctx.beginPath(); ctx.moveTo(700, 600); ctx.lineTo(800, 600); ctx.lineTo(800, 620); ctx.lineTo(720, 620); ctx.lineTo(720, 710); ctx.lineTo(700, 710); ctx.closePath(); boya(ctx, '#d8b04a', KONTUR, 4);   // gönye
  ctx.beginPath(); ctx.arc(900, 670, 40, 0, Math.PI * 2); boya(ctx, null, '#8a5a34', 10);
  // zemin
  ctx.fillStyle = '#8e6844'; ctx.fillRect(-700, ATL.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, ATL.zemin); ctx.lineTo(W + 700, ATL.zemin); boya(ctx, null, KONTUR, 5);
  for (const [x, y, a] of [[200, 1600, 0.3], [460, 1640, 1.2], [700, 1590, 2.1], [860, 1660, 0.8], [320, 1700, 2.6]]) talas(ctx, x, y, 1.2, a);
  // bitmiş işler: tabure ve sandık
  ctx.beginPath(); ctx.rect(60, 1400, 180, 30); boya(ctx, '#a8703e', KONTUR, 5); for (const dx of [80, 210]) { ctx.beginPath(); ctx.rect(dx - 10, 1430, 20, 110); boya(ctx, '#96643a', KONTUR, 4); }
  ctx.beginPath(); ctx.rect(850, 1380, 240, 160); boya(ctx, '#a8703e', KONTUR, 6); ctx.beginPath(); ctx.roundRect(850, 1340, 240, 50, [24, 24, 0, 0]); boya(ctx, '#96643a', KONTUR, 5); daire(ctx, 970, 1420, 10, '#c9a046', 3);
  // tezgâh
  ctx.beginPath(); ctx.rect(300, ATL.tezgah, 520, 46); boya(ctx, '#9a6a3e', KONTUR, 6);
  for (const dx of [330, 760]) { ctx.beginPath(); ctx.rect(dx, ATL.tezgah + 46, 34, ATL.zemin - ATL.tezgah - 46); boya(ctx, '#8a5a34', KONTUR, 5); }
  ctx.beginPath(); ctx.rect(340, ATL.tezgah + 230, 440, 24); boya(ctx, '#8a5a34', KONTUR, 4);
  ctx.beginPath(); ctx.rect(360, ATL.tezgah - 30, 420, 30); boya(ctx, '#e0b47a', KONTUR, 5);          // kalas
}
function gunHuzmesi(ctx, t) {
  ctx.fillStyle = 'rgba(255,240,200,0.16)'; ctx.beginPath(); ctx.moveTo(110, 390); ctx.lineTo(400, 390); ctx.lineTo(980, 1540); ctx.lineTo(420, 1540); ctx.closePath(); ctx.fill();
  const r = rastgele(9);
  for (let k = 0; k < 16; k++) { const u = (t * 0.05 + r()) % 1, v = r(); const x = kar(260, 700, u) + v * 260, y = kar(420, 1500, u); ctx.fillStyle = `rgba(255,246,220,${0.5 * Math.sin(u * Math.PI)})`; ctx.beginPath(); ctx.arc(x, y, 3 + v * 3, 0, Math.PI * 2); ctx.fill(); }
}
// ---------------------------------------------------------------- Beytülmakdis içi: sütunlar, büyük kemer, asma kandiller, taş sedirler
const MBT = { zemin: 1540 };
function mabet(ctx, t) {
  ctx.fillStyle = '#d6c4a0'; ctx.fillRect(-700, -700, W + 1400, MBT.zemin + 700);
  ctx.strokeStyle = rgba(KONTUR, 0.12); ctx.lineWidth = 3;
  for (let y = 0; y < MBT.zemin; y += 70) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); for (let x = -700 + ((y / 70) % 2) * 70; x < W + 700; x += 140) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 70); ctx.stroke(); } }
  // büyük kemer (içi ılık ışık)
  ctx.beginPath(); ctx.moveTo(330, 1300); ctx.lineTo(330, 700); ctx.arc(540, 700, 210, Math.PI, 0); ctx.lineTo(750, 1300); ctx.closePath();
  const g = ctx.createLinearGradient(0, 500, 0, 1300); g.addColorStop(0, '#f6e6c0'); g.addColorStop(1, '#e8d2a4'); boya(ctx, g, KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(300, 1300); ctx.lineTo(300, 700); ctx.arc(540, 700, 240, Math.PI, 0); ctx.lineTo(780, 1300); boya(ctx, null, '#b89a6a', 22);
  ctx.beginPath(); ctx.moveTo(300, 1300); ctx.lineTo(300, 700); ctx.arc(540, 700, 240, Math.PI, 0); ctx.lineTo(780, 1300); boya(ctx, null, KONTUR, 5);
  // sütunlar
  for (const x of [80, 1000]) {
    ctx.beginPath(); ctx.rect(x - 50, 300, 100, MBT.zemin - 300); boya(ctx, '#e8dcc0', KONTUR, 6);
    ctx.strokeStyle = rgba(KONTUR, 0.15); ctx.lineWidth = 4; for (const dx of [-24, 0, 24]) { ctx.beginPath(); ctx.moveTo(x + dx, 330); ctx.lineTo(x + dx, MBT.zemin - 40); ctx.stroke(); }
    ctx.beginPath(); ctx.rect(x - 74, 260, 148, 50); boya(ctx, '#d8c49c', KONTUR, 5);
    ctx.beginPath(); ctx.rect(x - 70, MBT.zemin - 40, 140, 40); boya(ctx, '#d8c49c', KONTUR, 5);
  }
  asmaKandil(ctx, 230, 430, 1.0, t); asmaKandil(ctx, 850, 430, 1.0, t + 1);
  ctx.fillStyle = '#bfa47a'; ctx.fillRect(-700, MBT.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, MBT.zemin); ctx.lineTo(W + 700, MBT.zemin); boya(ctx, null, KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(300, MBT.zemin + 20); ctx.lineTo(780, MBT.zemin + 20); ctx.lineTo(900, 1900); ctx.lineTo(180, 1900); ctx.closePath(); boya(ctx, '#9a4a3a', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(330, MBT.zemin + 50); ctx.lineTo(750, MBT.zemin + 50); ctx.lineTo(850, 1870); ctx.lineTo(230, 1870); ctx.closePath(); boya(ctx, null, '#d8a84a', 6);
}
function tasSedir(ctx, x, w, ust) {
  ctx.beginPath(); ctx.rect(x - w / 2, ust, w, 40); boya(ctx, '#cbb48a', KONTUR, 5);
  ctx.beginPath(); ctx.rect(x - w / 2 + 20, ust + 40, w - 40, MBT.zemin - ust - 40); boya(ctx, '#bca478', KONTUR, 5);
}
// ---------------------------------------------------------------- gece tepeler: yıldızlar, hilal, kasaba; gökten bir eve inen nur
function geceTepe(ctx, t, nur = 0) {
  gokyuzu(ctx, 1200, 0.05, t, 9);
  hilal(ctx, 830, 300, 56, 1);
  ctx.fillStyle = '#3a3c6a'; ctx.beginPath(); ctx.moveTo(-700, 1060); ctx.quadraticCurveTo(100, 900, 500, 1020); ctx.quadraticCurveTo(900, 930, W + 700, 1040); ctx.lineTo(W + 700, 1500); ctx.lineTo(-700, 1500); ctx.closePath(); ctx.fill();
  for (const [x, z, w, h] of [[300, 1180, 130, 110], [430, 1170, 150, 130], [560, 1160, 170, 150], [700, 1176, 140, 120], [820, 1186, 120, 100]]) tasEv(ctx, x, z, w, h, '#5a5480', 0.7, false);
  ctx.fillStyle = '#2e305a'; ctx.beginPath(); ctx.moveTo(-700, 1220); ctx.quadraticCurveTo(300, 1150, 640, 1230); ctx.quadraticCurveTo(900, 1290, W + 700, 1200); ctx.lineTo(W + 700, 2000); ctx.lineTo(-700, 2000); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-700, 1220); ctx.quadraticCurveTo(300, 1150, 640, 1230); ctx.quadraticCurveTo(900, 1290, W + 700, 1200); boya(ctx, null, KONTUR, 5);
  selvi(ctx, 160, 1240, 0.9, '#24384a'); selvi(ctx, 960, 1250, 1.0, '#24384a');
  huzme(ctx, 560, -420, 560, 1060, 40, 130, nur);
}
// ---------------------------------------------------------------- avlu: taş duvar, kemerli kapı, asma, zeytin, kuyu
const AVL = { zemin: 1560 };
function avlu(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 600); g.addColorStop(0, '#8cb8dc'); g.addColorStop(1, '#f4dcbc'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1300);
  ctx.fillStyle = '#e2cca6'; ctx.fillRect(-700, 520, W + 1400, AVL.zemin - 520);
  ctx.strokeStyle = rgba(KONTUR, 0.12); ctx.lineWidth = 3; for (let y = 560; y < AVL.zemin; y += 60) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, 520); ctx.lineTo(W + 700, 520); boya(ctx, null, KONTUR, 5);
  // kemerli kapı
  ctx.beginPath(); ctx.moveTo(420, AVL.zemin); ctx.lineTo(420, 900); ctx.arc(540, 900, 120, Math.PI, 0); ctx.lineTo(660, AVL.zemin); ctx.closePath(); boya(ctx, '#7a5236', KONTUR, 6);
  ctx.strokeStyle = rgba(KONTUR, 0.3); ctx.lineWidth = 4; for (const x of [480, 540, 600]) { ctx.beginPath(); ctx.moveTo(x, 800); ctx.lineTo(x, AVL.zemin); ctx.stroke(); }
  daire(ctx, 630, 1200, 9, '#c9a046', 3);
  // asma (üstte yapraklar, salkımlar)
  ctx.strokeStyle = '#6a5040'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-700, 540); ctx.quadraticCurveTo(540, 600, W + 700, 540); ctx.stroke();
  for (let k = 0; k < 12; k++) { const x = -100 + k * 110, y = 560 + Math.sin(k * 1.7) * 18; yaprakKumesi(ctx, x, y, 46, '#6a9a4a', '#82b262', k + 2); if (k % 3 === 1) daireKumesi(ctx, [[x + 10, y + 50, 12], [x + 26, y + 50, 12], [x + 18, y + 70, 12], [x + 18, y + 90, 10]], '#7a4a8a', 3); }
  zeytin(ctx, 930, AVL.zemin, 1.6, '#7a9a6a', '#94b484', 4);
  // kuyu
  ctx.beginPath(); ctx.rect(70, 1360, 200, 200); boya(ctx, '#bca478', KONTUR, 6); ctx.beginPath(); ctx.ellipse(170, 1360, 100, 26, 0, 0, Math.PI * 2); boya(ctx, '#4a3e3a', KONTUR, 5);
  ctx.fillStyle = '#d4bc94'; ctx.fillRect(-700, AVL.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, AVL.zemin); ctx.lineTo(W + 700, AVL.zemin); boya(ctx, null, KONTUR, 5);
  for (const [x, s] of [[320, 1], [740, 0.85]]) { ctx.save(); ctx.translate(x, AVL.zemin); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(-60, -60, -26, -96); ctx.lineTo(26, -96); ctx.quadraticCurveTo(60, -60, 40, 0); ctx.closePath(); boya(ctx, '#c0703e', KONTUR, 5); ctx.restore(); }
}
// ---------------------------------------------------------------- bahçe: yol, çiçekler, ağaçlar
const BHC = { zemin: 1560 };
function bahce(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1100); g.addColorStop(0, '#8cc0e4'); g.addColorStop(1, '#f2e4c4'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1900);
  bulutSeritleri(ctx, t, [[160, 300, 220], [780, 220, 260]], 'rgba(255,255,255,0.75)');
  ctx.fillStyle = '#a8c08a'; ctx.beginPath(); ctx.moveTo(-700, 1150); ctx.quadraticCurveTo(300, 1040, 700, 1120); ctx.quadraticCurveTo(1000, 1170, W + 700, 1100); ctx.lineTo(W + 700, 1700); ctx.lineTo(-700, 1700); ctx.closePath(); ctx.fill();
  zeytin(ctx, 120, 1220, 1.1, '#7a9a6a', '#94b484', 2); selvi(ctx, 860, 1230, 1.1); zeytin(ctx, 1000, 1240, 0.9, '#7a9a6a', '#94b484', 8);
  ctx.fillStyle = '#8ab06a'; ctx.fillRect(-700, 1250, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1250); ctx.lineTo(W + 700, 1250); boya(ctx, null, KONTUR, 5);
  ctx.fillStyle = '#e2cfa4'; ctx.beginPath(); ctx.moveTo(-700, BHC.zemin - 40); ctx.lineTo(W + 700, BHC.zemin - 40); ctx.lineTo(W + 700, BHC.zemin + 90); ctx.lineTo(-700, BHC.zemin + 90); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 9; k++) cicek(ctx, -40 + k * 140, 1330 + (k % 2) * 40, 0.9, 1, ['#f28aa0', '#f6d04a', '#ffffff', '#b48ae0'][k % 4]);
  for (let k = 0; k < 8; k++) cicek(ctx, 20 + k * 150, 1760, 1.1, 1, ['#f6d04a', '#f28aa0', '#b48ae0', '#ffffff'][k % 4]);
}
// ---------------------------------------------------------------- mihrap odası: kemerli niş, kandil, pencere, rahle; meyve sepeti
const MHR = { zemin: 1560 };
function mihrapOda(ctx, t) {
  ctx.fillStyle = '#dcc49c'; ctx.fillRect(-700, -700, W + 1400, MHR.zemin + 700);
  ctx.strokeStyle = rgba(KONTUR, 0.1); ctx.lineWidth = 3; for (let y = 0; y < MHR.zemin; y += 66) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  // niş
  ctx.beginPath(); ctx.moveTo(380, 1300); ctx.lineTo(380, 760); ctx.arc(540, 760, 160, Math.PI, 0); ctx.lineTo(700, 1300); ctx.closePath(); boya(ctx, '#c8ac80', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(410, 1300); ctx.lineTo(410, 770); ctx.arc(540, 770, 130, Math.PI, 0); ctx.lineTo(670, 1300); boya(ctx, null, rgba(KONTUR, 0.25), 4);
  asmaKandil(ctx, 540, 760, 0.8, t);
  // pencere (gündüz)
  ctx.save(); ctx.beginPath(); ctx.roundRect(820, 520, 180, 260, [90, 90, 0, 0]); ctx.clip();
  const g = ctx.createLinearGradient(0, 520, 0, 780); g.addColorStop(0, '#8cc0e4'); g.addColorStop(1, '#f2e0c0'); ctx.fillStyle = g; ctx.fillRect(820, 520, 180, 260); selvi(ctx, 900, 800, 0.5);
  ctx.restore(); ctx.beginPath(); ctx.roundRect(820, 520, 180, 260, [90, 90, 0, 0]); boya(ctx, null, KONTUR, 7);
  ctx.fillStyle = '#b8946a'; ctx.fillRect(-700, MHR.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, MHR.zemin); ctx.lineTo(W + 700, MHR.zemin); boya(ctx, null, KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(140, MHR.zemin + 30); ctx.lineTo(940, MHR.zemin + 30); ctx.lineTo(1040, 1900); ctx.lineTo(40, 1900); ctx.closePath(); boya(ctx, '#6a7a9a', KONTUR, 5);
}
// rahle (X ayaklı kitap sehpası) + açık tomar
function rahle(ctx, x, zemin, s) {
  ctx.save(); ctx.translate(x, zemin); ctx.scale(s, s);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(90, -200); ctx.moveTo(90, 0); ctx.lineTo(-90, -200); ctx.stroke();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 16; ctx.stroke();
  ctx.restore();
  tomarAcik(ctx, x, zemin - 230 * s, 1.05 * s, -0.12);
}
// ---------------------------------------------------------------- gece odası: pencere (gece → şafak), raf kandili, boş beşik, seccade
const GOD = { zemin: 1560 };
function geceOda(ctx, t, safak = 0) {
  ctx.fillStyle = renkKar('#4a4466', '#b8a088', safak); ctx.fillRect(-700, -700, W + 1400, GOD.zemin + 700);
  ctx.save(); ctx.beginPath(); ctx.roundRect(640, 380, 300, 380, [150, 150, 0, 0]); ctx.clip();
  gokyuzu(ctx, 760, safak, t, 21); hilal(ctx, 860, 480, 34, 1 - safak);
  ctx.restore(); ctx.beginPath(); ctx.roundRect(640, 380, 300, 380, [150, 150, 0, 0]); boya(ctx, null, KONTUR, 8);
  ctx.beginPath(); ctx.moveTo(790, 380); ctx.lineTo(790, 760); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.rect(620, 760, 340, 26); boya(ctx, renkKar('#6a5a6a', '#a8846a', safak), KONTUR, 5);
  ctx.beginPath(); ctx.rect(100, 860, 260, 24); boya(ctx, renkKar('#5a4a50', '#9a7454', safak), KONTUR, 5);   // raf
  kandil(ctx, 230, 860, 0.9, t);
  ctx.fillStyle = renkKar('#3a3450', '#9a8068', safak); ctx.fillRect(-700, GOD.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, GOD.zemin); ctx.lineTo(W + 700, GOD.zemin); boya(ctx, null, KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(240, GOD.zemin + 40); ctx.lineTo(620, GOD.zemin + 40); ctx.lineTo(680, 1820); ctx.lineTo(180, 1820); ctx.closePath(); boya(ctx, '#7a3a4a', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(330, GOD.zemin + 70); ctx.quadraticCurveTo(430, GOD.zemin + 40, 530, GOD.zemin + 70); ctx.lineTo(530, GOD.zemin + 120); ctx.lineTo(330, GOD.zemin + 120); ctx.closePath(); boya(ctx, null, '#d8a84a', 5);
  // karanlık örtüsü (gece)
  ctx.fillStyle = `rgba(20,20,50,${0.25 * (1 - safak)})`; ctx.fillRect(-700, -700, W + 1400, 3400);
}
// ---------------------------------------------------------------- ev dışı (akşamüstü): sade taş ev, kapı, pencere
const EVD = { zemin: 1500 };
function evDis(ctx, t) {
  gokyuzu(ctx, 1200, 0.85, t, 13);
  ctx.fillStyle = '#c4a48c'; ctx.beginPath(); ctx.moveTo(-700, 1150); ctx.quadraticCurveTo(300, 1060, 700, 1120); ctx.quadraticCurveTo(1000, 1160, W + 700, 1100); ctx.lineTo(W + 700, 1600); ctx.lineTo(-700, 1600); ctx.closePath(); ctx.fill();
  tasEv(ctx, 540, EVD.zemin, 640, 520, '#e6d2b0', 0.5);
  ctx.beginPath(); ctx.roundRect(480, EVD.zemin - 260, 120, 260, [60, 60, 0, 0]); boya(ctx, '#7a5236', KONTUR, 6);
  selvi(ctx, 120, EVD.zemin, 1.2); zeytin(ctx, 960, EVD.zemin, 1.2);
  zeminCiz(ctx, EVD.zemin, '#d4bc94');
}
// ---------------------------------------------------------------- sokak: iki yanda taş evler, kemer; ortada taş yol
const SKK = { zemin: 1580 };
function sokak(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 800); g.addColorStop(0, '#9cc0dc'); g.addColorStop(1, '#f4e0c0'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1600);
  tasEv(ctx, 540, 1180, 360, 380, '#e2ceac', 0.1);
  ctx.beginPath(); ctx.moveTo(400, 1180); ctx.lineTo(400, 960); ctx.arc(540, 960, 140, Math.PI, 0); ctx.lineTo(680, 1180); ctx.closePath(); boya(ctx, '#c8ac80', KONTUR, 5);
  for (const [x, z, w, h, r] of [[-120, SKK.zemin - 80, 420, 760, '#dcc4a0'], [1200, SKK.zemin - 80, 420, 780, '#e6d2b0'], [160, SKK.zemin - 160, 200, 560, '#e6d2b0'], [920, SKK.zemin - 160, 200, 540, '#dcc4a0']]) tasEv(ctx, x, z, w, h, r, 0.1);
  ctx.fillStyle = '#d4bc94'; ctx.fillRect(-700, 1180, W + 1400, 1600);
  ctx.beginPath(); ctx.moveTo(-700, 1180); ctx.lineTo(W + 700, 1180); boya(ctx, null, KONTUR, 4);
  ctx.strokeStyle = rgba(KONTUR, 0.15); ctx.lineWidth = 3; for (let y = 1230; y < 1900; y += 60) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
}
// ---------------------------------------------------------------- gece zeytinliği: yaşlı, kovuklu büyük ağaç
const ZYT = { zemin: 1600 };
function zeytinlik(ctx, t, kovukIsik = 0) {
  gokyuzu(ctx, 1250, 0.0, t, 31); hilal(ctx, 220, 320, 50, 1);
  ctx.fillStyle = '#2e3058'; ctx.beginPath(); ctx.moveTo(-700, 1250); ctx.quadraticCurveTo(300, 1150, 700, 1230); ctx.quadraticCurveTo(1100, 1300, W + 900, 1220); ctx.lineTo(W + 900, 2000); ctx.lineTo(-700, 2000); ctx.closePath(); ctx.fill();
  for (const [x, s, k] of [[-160, 1.2, 2], [1240, 1.3, 5], [1500, 1.0, 7]]) zeytin(ctx, x, 1300, s, '#3e5a4e', '#4e6a5e', k);
  // büyük ağaç
  ctx.beginPath(); ctx.moveTo(380, ZYT.zemin); ctx.bezierCurveTo(330, 1300, 420, 1100, 400, 860); ctx.lineTo(700, 860); ctx.bezierCurveTo(680, 1100, 760, 1300, 720, ZYT.zemin); ctx.closePath(); boya(ctx, '#5a4a48', KONTUR, 7);
  ctx.strokeStyle = rgba(KONTUR, 0.3); ctx.lineWidth = 6; for (const [a, b] of [[440, 1500], [640, 1480], [520, 1000]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a + 20, b - 120, a - 10, b - 220); ctx.stroke(); }
  // kovuk
  ctx.beginPath(); ctx.ellipse(550, 1300, 90, 170, 0, 0, Math.PI * 2); boya(ctx, '#1e1a26', KONTUR, 6);
  if (kovukIsik > 0.01) { ctx.save(); ctx.beginPath(); ctx.ellipse(550, 1300, 90, 170, 0, 0, Math.PI * 2); ctx.clip(); nurSutun(ctx, 550, 1480, 340, t, kovukIsik); ctx.restore(); }
  for (const [x, y, s, k] of [[300, 840, 190, 3], [560, 760, 220, 6], [800, 840, 190, 9], [440, 700, 150, 4], [680, 690, 150, 8]]) yaprakKumesi(ctx, x, y, s, '#3e5a4e', '#4e6e5e', k);
  ctx.fillStyle = '#2a2c4a'; ctx.fillRect(-700, ZYT.zemin, W + 2000, 1400);
  ctx.beginPath(); ctx.moveTo(-700, ZYT.zemin); ctx.lineTo(W + 1300, ZYT.zemin); boya(ctx, null, KONTUR, 5);
}
// ---------------------------------------------------------------- Halep (akşamüstü): tepede kale, cami, evler
function halep(ctx, t) {
  gokyuzu(ctx, 1200, 0.65, t, 41);
  bulutSeritleri(ctx, t, [[260, 300, 260], [820, 420, 220]], 'rgba(255,236,226,0.5)');
  // kale tepesi
  ctx.beginPath(); ctx.moveTo(60, 1240); ctx.lineTo(260, 900); ctx.lineTo(760, 900); ctx.lineTo(960, 1240); ctx.closePath(); boya(ctx, '#b89a7a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(280, 720, 460, 190); boya(ctx, '#c8aa86', KONTUR, 6);
  for (let x = 290; x < 740; x += 50) { ctx.beginPath(); ctx.rect(x, 696, 30, 26); boya(ctx, '#c8aa86', KONTUR, 4); }
  for (const x of [300, 720]) { ctx.beginPath(); ctx.rect(x - 40, 660, 80, 250); boya(ctx, '#bc9e7a', KONTUR, 5); }
  ctx.beginPath(); ctx.roundRect(490, 790, 60, 120, [30, 30, 0, 0]); boya(ctx, '#6a4a3a', KONTUR, 4);
  camiSiluet(ctx, 880, 1300, 0.55, '#8a6a70', 'rgba(255,214,150,0.8)', 300);
  for (const [x, z, w, h, r] of [[100, 1420, 260, 220, '#d8bc98'], [360, 1440, 220, 200, '#e2c8a4'], [640, 1430, 260, 230, '#d8bc98'], [940, 1440, 240, 210, '#e2c8a4']]) tasEv(ctx, x, z, w, h, r, 0.6);
  zeminCiz(ctx, 1440, '#c8aa86');
}

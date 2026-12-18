// LALE BAHÇESİ — mekânlar: gece sokağı, babanın avlusu, lale bahçeli ev, cami avlusu, toprak kesiti.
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
// ---------------------------------------------------------------- gece sokağı: üç ev, kapılar, pencereler
const SKK = { zemin: 1560 };
function gokGece(ctx) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, '#1e2448'); g.addColorStop(1, '#3a4270');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2600);
  const r = rastgele(3); ctx.fillStyle = 'rgba(255,250,220,0.8)';
  for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(-600 + r() * 2300, -500 + r() * 900, 2 + r() * 3, 0, Math.PI * 2); ctx.fill(); }
  daire(ctx, 860, 120, 60, '#f4eec8', 0); daire(ctx, 884, 104, 56, '#2a3058', 0);
}
// kapı: acik 0..1 (kanat içe açılır, içeriden sıcak ışık)
function kapi(ctx, x, zemin, acik = 0, renk = '#7a5230', isik = true) {
  const w = 200, h = 330, y = zemin - h;
  ctx.beginPath(); ctx.rect(x - w / 2 - 16, y - 16, w + 32, h + 16); boya(ctx, '#d8ccb4', KONTUR, 6);
  ctx.beginPath(); ctx.rect(x - w / 2, y, w, h); boya(ctx, acik > 0.01 && isik ? '#f6d68a' : '#2a2430', KONTUR, 6);
  const kw = w * (1 - 0.8 * acik);
  ctx.beginPath(); ctx.rect(x - w / 2, y, kw, h); boya(ctx, renk, KONTUR, 6);
  ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 5;
  for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + kw * k / 4, y + 10); ctx.lineTo(x - w / 2 + kw * k / 4, y + h - 10); ctx.stroke(); }
  daire(ctx, x - w / 2 + kw - 22, y + h * 0.55, 10, '#c9a23a', 4);
}
function pencere(ctx, x, y, yanik = 1) {
  ctx.beginPath(); ctx.rect(x - 70, y - 80, 140, 160); boya(ctx, hexKar('#2a3050', '#f6d68a', yanik), KONTUR, 6);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y - 80); ctx.lineTo(x, y + 80); ctx.moveTo(x - 70, y); ctx.lineTo(x + 70, y); ctx.stroke();
}
// evler: [x, duvar rengi]; kapilar[i] = açıklık, isiklar[i] = pencere ışığı
function geceSokak(ctx, t, kapilar = [0, 0, 0], isiklar = [1, 1, 1]) {
  gokGece(ctx);
  const ev = [[-120, '#a88a6a'], [540, '#8a7a9a'], [1200, '#7a8a7a']];
  ev.forEach(([x, renk], i) => {
    ctx.beginPath(); ctx.rect(x - 300, 640, 600, SKK.zemin - 640); boya(ctx, renk, KONTUR, 7);
    ctx.beginPath(); ctx.moveTo(x - 340, 650); ctx.lineTo(x, 470); ctx.lineTo(x + 340, 650); ctx.closePath(); boya(ctx, '#7a3e34', KONTUR, 7);
    pencere(ctx, x - 160, 860, isiklar[i]); pencere(ctx, x + 160, 860, isiklar[i]);
    kapi(ctx, x, SKK.zemin, kapilar[i], '#6a4428');
  });
  ctx.fillStyle = '#4a4a5a'; ctx.fillRect(-700, SKK.zemin, W + 1400, 1200);
  ctx.strokeStyle = rgba('#3a3a48', 0.9); ctx.lineWidth = 4;
  for (let x = -660; x < W + 700; x += 120) { ctx.beginPath(); ctx.moveTo(x, SKK.zemin + 10); ctx.lineTo(x - 60, SKK.zemin + 400); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, SKK.zemin); ctx.lineTo(W + 700, SKK.zemin); boya(ctx, null, KONTUR, 6);
}
function geceOrtu(ctx, a = 0.28) { ctx.fillStyle = `rgba(16,20,50,${a})`; ctx.fillRect(-700, -700, W + 1400, 3200); }
// ---------------------------------------------------------------- babanın avlusu (akşamüstü): taş duvar, asma, kapı
const AVL = { zemin: 1560 };
function avlu(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1000); g.addColorStop(0, '#f2b07a'); g.addColorStop(1, '#f8dca8');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2400);
  daire(ctx, 820, 300, 110, '#fbe8a8', 0);
  ctx.beginPath(); ctx.rect(-700, 760, W + 1400, AVL.zemin - 760); boya(ctx, '#e6cfa8', KONTUR, 7);
  ctx.strokeStyle = rgba('#c8ab80', 0.9); ctx.lineWidth = 4;
  for (let y = 820; y < AVL.zemin; y += 70) for (let x = -660 + ((y / 70) % 2) * 60; x < W + 700; x += 120) ctx.strokeRect(x, y, 120, 70);
  // asma (üstte yapraklar + üzüm)
  ctx.fillStyle = '#6a9a5a'; for (let x = -640; x < W + 700; x += 90) { ctx.beginPath(); ctx.arc(x, 760 + 14 * Math.sin(x), 50, 0, Math.PI * 2); ctx.fill(); }
  for (let x = -600; x < W + 700; x += 270) for (const [dx, dy] of [[0, 0], [14, 14], [-14, 14], [0, 28]]) daire(ctx, x + dx, 800 + dy, 10, '#7a4a8a', 3);
  kapi(ctx, 900, AVL.zemin, 0, '#7a5230');
  ctx.fillStyle = '#cdb58e'; ctx.fillRect(-700, AVL.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, AVL.zemin); ctx.lineTo(W + 700, AVL.zemin); boya(ctx, null, KONTUR, 6);
}
// ---------------------------------------------------------------- lale bahçeli ev (gece): çit, laleler, fener
const LBH = { zemin: 1560 };
function lale(ctx, x, y, s, renk) {
  tup(ctx, [[x, y], [x, y - 90 * s]], 8 * s, '#5a9a4a');
  ctx.beginPath(); ctx.ellipse(x - 18 * s, y - 40 * s, 10 * s, 26 * s, -0.6, 0, Math.PI * 2); boya(ctx, '#6aaa5a', KONTUR, 3);
  ctx.beginPath(); ctx.moveTo(x - 24 * s, y - 90 * s); ctx.lineTo(x - 24 * s, y - 130 * s); ctx.lineTo(x - 10 * s, y - 112 * s); ctx.lineTo(x, y - 134 * s); ctx.lineTo(x + 10 * s, y - 112 * s); ctx.lineTo(x + 24 * s, y - 130 * s); ctx.lineTo(x + 24 * s, y - 90 * s);
  ctx.quadraticCurveTo(x, y - 74 * s, x - 24 * s, y - 90 * s); ctx.closePath(); boya(ctx, renk, KONTUR, 4);
}
const LALE_RENK = ['#d9534f', '#f6d04a', '#e88aa0', '#f4f2ee', '#c0644e', '#9a6ab4'];
function laleSirasi(ctx, x0, x1, y, s, tohum = 1) {
  const r = rastgele(tohum); for (let x = x0; x < x1; x += 70 * s) lale(ctx, x + r() * 20, y + r() * 10, s * (0.85 + r() * 0.3), LALE_RENK[Math.floor(r() * LALE_RENK.length)]);
}
function laleEvi(ctx, t, gece = 1, kapiAcik = 0) {
  gece ? gokGece(ctx) : (() => { const g = ctx.createLinearGradient(0, -400, 0, 1000); g.addColorStop(0, '#f2b07a'); g.addColorStop(1, '#f8dca8'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2400); })();
  ctx.beginPath(); ctx.rect(380, 620, 700, LBH.zemin - 620); boya(ctx, '#e8dcc4', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(340, 630); ctx.lineTo(730, 430); ctx.lineTo(1120, 630); ctx.closePath(); boya(ctx, '#8a4a3a', KONTUR, 7);
  pencere(ctx, 900, 860, gece ? 0.9 : 0.2);
  kapi(ctx, 600, LBH.zemin, kapiAcik, '#4e7a52');
  // çit + laleler (sol)
  ctx.fillStyle = '#7a5a3e'; ctx.fillRect(-700, LBH.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.rect(-700, LBH.zemin - 10, 1080, 30); boya(ctx, '#6a4a30', KONTUR, 5);
  laleSirasi(ctx, -600, 340, LBH.zemin + 20, 1.0, 5);
  for (let x = -640; x < 380; x += 70) { ctx.beginPath(); ctx.moveTo(x, LBH.zemin + 40); ctx.lineTo(x, LBH.zemin - 140); ctx.lineTo(x + 16, LBH.zemin - 160); ctx.lineTo(x + 32, LBH.zemin - 140); ctx.lineTo(x + 32, LBH.zemin + 40); ctx.closePath(); boya(ctx, '#f4f0e6', KONTUR, 4); }
  ctx.beginPath(); ctx.rect(-700, LBH.zemin - 110, 1080, 18); boya(ctx, '#f4f0e6', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(-700, LBH.zemin + 40); ctx.lineTo(W + 700, LBH.zemin + 40); boya(ctx, null, KONTUR, 6);
}
// gece lale bahçesi (içeriden): toprak, çukur, laleler
function laleBahcesi(ctx, t, cukur = 0, lale1 = 0) {
  gokGece(ctx);
  ctx.beginPath(); ctx.rect(-700, 900, W + 1400, 300); boya(ctx, '#3a4a3a', KONTUR, 6);
  for (let x = -640; x < W + 700; x += 70) { ctx.beginPath(); ctx.rect(x, 1000, 32, 200); boya(ctx, '#d8d4c8', KONTUR, 4); }
  ctx.fillStyle = '#6a4a32'; ctx.fillRect(-700, 1200, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1200); ctx.lineTo(W + 700, 1200); boya(ctx, null, KONTUR, 6);
  laleSirasi(ctx, -600, 260, 1260, 1.1, 7); laleSirasi(ctx, 860, 1700, 1260, 1.1, 9);
  laleSirasi(ctx, -600, 1700, 1640, 1.25, 11);
  if (cukur > 0.01) { ctx.beginPath(); ctx.ellipse(560, 1330, 150 * cukur, 40 * cukur, 0, 0, Math.PI * 2); boya(ctx, '#3a2818', KONTUR, 5); }
  if (lale1 > 0.01) lale(ctx, 560, 1330, 1.3 * lale1, '#d9534f');
}
// ---------------------------------------------------------------- toprak kesiti: üstte laleler, altta gömülü çuval
function topraKesit(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 800); g.addColorStop(0, '#f2b07a'); g.addColorStop(1, '#f8dca8');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1500);
  ctx.fillStyle = '#7a5434'; ctx.fillRect(-700, 800, W + 1400, 2400);
  ctx.fillStyle = '#6a4628'; for (let k = 0; k < 4; k++) ctx.fillRect(-700, 1000 + k * 260, W + 1400, 120);
  ctx.beginPath(); ctx.moveTo(-700, 800); ctx.lineTo(W + 700, 800); boya(ctx, null, KONTUR, 7);
  const r = rastgele(4); for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.ellipse(-600 + r() * 2300, 950 + r() * 1000, 18 + r() * 14, 12, 0, 0, Math.PI * 2); boya(ctx, '#9a8a7a', KONTUR, 3); }
  laleSirasi(ctx, -600, 1700, 800, 1.3, 13);
  // kök
  ctx.strokeStyle = '#c8a878'; ctx.lineWidth = 5; for (const dx of [-30, 0, 30]) { ctx.beginPath(); ctx.moveTo(540, 810); ctx.quadraticCurveTo(540 + dx, 960, 540 + dx * 2, 1040); ctx.stroke(); }
}
// ---------------------------------------------------------------- cami avlusu: revak kemerleri, kubbe, minare, şadırvan
const AVLU = { zemin: 1560 };
function camiAvlusu(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 900); g.addColorStop(0, '#9cc8e6'); g.addColorStop(1, '#e4eef0');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2400);
  // bulutlar (çok yavaş)
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x0, y, s] of [[100, 120, 1], [760, 40, 0.8]]) { const x = x0 + t * 6; for (const [dx, dy, r] of [[0, 0, 60], [60, -20, 70], [130, 0, 55]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill(); } }
  // minare (sağ)
  ctx.beginPath(); ctx.rect(860, 60, 70, 760); boya(ctx, '#e6ddc8', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(840, 300, 110, 30, 8); boya(ctx, '#d4c9b0', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(860, 60); ctx.lineTo(895, -120); ctx.lineTo(930, 60); ctx.closePath(); boya(ctx, '#7a8a9a', KONTUR, 6);
  // kubbe + kasnak
  ctx.beginPath(); ctx.ellipse(470, 600, 300, 260, 0, Math.PI, 0); ctx.closePath(); boya(ctx, '#8a9aaa', KONTUR, 7);
  ctx.strokeStyle = rgba('#6e7e8e', 0.8); ctx.lineWidth = 5; for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(470 + Math.sin(a) * 290, 600); ctx.quadraticCurveTo(470 + Math.sin(a) * 180, 420, 470, 340); ctx.stroke(); }
  tup(ctx, [[470, 340], [470, 290]], 6, '#c9a23a'); daire(ctx, 470, 280, 12, '#c9a23a', 4);
  // revak duvarı + kemerler
  ctx.beginPath(); ctx.rect(-700, 600, W + 1400, AVLU.zemin - 600); boya(ctx, '#efe6d2', KONTUR, 6);
  for (let x = -560; x < W + 600; x += 260) {
    ctx.beginPath(); ctx.moveTo(x, 1300); ctx.lineTo(x, 900); ctx.arc(x + 95, 900, 95, Math.PI, 0); ctx.lineTo(x + 190, 1300); ctx.closePath(); boya(ctx, '#bfae8c', KONTUR, 6);
    ctx.beginPath(); ctx.moveTo(x + 20, 1300); ctx.lineTo(x + 20, 910); ctx.arc(x + 95, 910, 75, Math.PI, 0); ctx.lineTo(x + 170, 1300); ctx.closePath(); boya(ctx, '#8a7a62', null, 0);
  }
  ctx.fillStyle = '#d8cbb0'; ctx.fillRect(-700, 640, W + 1400, 26);
  // taş zemin
  ctx.fillStyle = '#cfc6b4'; ctx.fillRect(-700, 1300, W + 1400, 1500);
  ctx.strokeStyle = rgba('#b0a690', 0.9); ctx.lineWidth = 4;
  for (let y = 1360; y < 2400; y += 90) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, 1300); ctx.lineTo(W + 700, 1300); boya(ctx, null, KONTUR, 6);
  // şadırvan (arka sol)
  ctx.beginPath(); ctx.rect(-60, 1080, 220, 230); boya(ctx, '#e2d8c2', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-100, 1080); ctx.quadraticCurveTo(50, 900, 200, 1080); ctx.closePath(); boya(ctx, '#7a8a9a', KONTUR, 6);
  for (const x of [-20, 50, 120]) tup(ctx, [[x, 1180], [x, 1210]], 6, '#c9a23a');
  // çınar gölgesi (sağ üst köşeden sarkan yapraklar)
  ctx.fillStyle = '#6a9a5a'; for (const [x, y, r] of [[1000, 520, 120], [1080, 640, 110], [930, 680, 90]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
}

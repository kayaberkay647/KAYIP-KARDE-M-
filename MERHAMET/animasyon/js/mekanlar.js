// MERHAMET — mekânlar: çocuk odası, ibrik ve leğen, ılık oda, cami avlusu, Medine odası ve beşik, mescid, gece penceresi, şafak, mahşer, havz.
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
// ---------------------------------------------------------------- ortak: hurma, kerpiç ev
function hurma(ctx, x, y, s, renk = '#3a5a46', govde = '#6a5040') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-30, -200, 6, -400); ctx.lineTo(22, -400); ctx.quadraticCurveTo(-8, -200, 14, 0); ctx.closePath(); boya(ctx, govde, KONTUR, 5);
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI / 2 + (k - 3) * 0.48, L = 190 - Math.abs(k - 3) * 14;
    ctx.save(); ctx.translate(14, -400); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.5, -34, L, 30); ctx.quadraticCurveTo(L * 0.5, 8, 0, 0); ctx.closePath(); boya(ctx, renk, KONTUR, 4);
    ctx.restore();
  }
  ctx.restore();
}
function kerpicEv(ctx, x, zemin, w, h, renk, pencere, isik) {
  ctx.beginPath(); ctx.rect(x - w / 2, zemin - h, w, h); boya(ctx, renk, KONTUR, 5);
  ctx.fillStyle = rgba(KONTUR, 0.18); ctx.fillRect(x - w / 2, zemin - h, w, 14);
  for (const [px, py] of pencere) { ctx.beginPath(); ctx.rect(x + px - 18, zemin - h + py, 36, 46); boya(ctx, isik > 0.01 ? rgba('#ffcf7a', 0.25 + 0.65 * isik) : '#5a4a3a', KONTUR, 4); }
}
// ---------------------------------------------------------------- çocuk odası (akşam → sabah): boş, düzgün yatak, tahta at, küçük ayakkabılar, pencerede saksı
const ODA = { zemin: 1480 };
function cocukOdasi(ctx, t, sabah = 0, cicek = 0) {
  ctx.fillStyle = renkKar('#8a8aa8', '#e8dcc8', sabah); ctx.fillRect(-700, -700, W + 1400, ODA.zemin + 700);
  ctx.fillStyle = renkKar('#7a7a98', '#dccfb8', sabah); for (let x = -660; x < W + 700; x += 90) ctx.fillRect(x, -700, 30, ODA.zemin + 700);
  // pencere
  const px = 560, py = 380, pw = 380, ph = 440;
  const g = ctx.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, renkKar('#3a4478', '#9cc8e8', sabah)); g.addColorStop(1, renkKar('#d89a8a', '#f4ecd8', sabah));
  ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.fillStyle = g; ctx.fill();
  if (sabah > 0.01) { const gs = ctx.createRadialGradient(px + 280, py + 300, 10, px + 280, py + 300, 200); gs.addColorStop(0, `rgba(255,244,200,${0.8 * sabah})`); gs.addColorStop(1, 'rgba(255,244,200,0)'); ctx.fillStyle = gs; ctx.fillRect(px, py, pw, ph); }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.strokeRect(px, py, pw, ph);
  ctx.strokeStyle = renkKar('#6a5a4a', '#a8865e', sabah); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.moveTo(px, py + ph / 2); ctx.lineTo(px + pw, py + ph / 2); ctx.stroke();
  ctx.beginPath(); ctx.rect(px - 30, py + ph, pw + 60, 30); boya(ctx, renkKar('#6a5a4a', '#b8946a', sabah), KONTUR, 5);
  if (sabah > 0.01) { ctx.fillStyle = `rgba(255,244,210,${0.25 * sabah})`; ctx.beginPath(); ctx.moveTo(px, py + ph); ctx.lineTo(px + pw, py + ph); ctx.lineTo(px + pw - 160, ODA.zemin + 300); ctx.lineTo(px - 260, ODA.zemin + 300); ctx.closePath(); ctx.fill(); }
  saksi(ctx, px + pw - 90, py + ph, 0.9, cicek, t);
  // zemin
  ctx.fillStyle = renkKar('#6a5a5a', '#c8a47a', sabah); ctx.fillRect(-700, ODA.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, ODA.zemin); ctx.lineTo(W + 700, ODA.zemin); boya(ctx, null, KONTUR, 6);
  // küçük yatak (boş, düzgün)
  ctx.beginPath(); ctx.rect(30, 1180, 420, 300); boya(ctx, renkKar('#6a5040', '#a8784e', sabah), KONTUR, 6);
  ctx.beginPath(); ctx.rect(10, 1060, 40, 420); boya(ctx, renkKar('#6a5040', '#a8784e', sabah), KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(50, 1150, 380, 110, 30); boya(ctx, renkKar('#9aa0c0', '#a8c8e0', sabah), KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(70, 1120, 130, 60, 26); boya(ctx, renkKar('#d8d4e0', '#fbf6ea', sabah), KONTUR, 5);
  ctx.strokeStyle = rgba(KONTUR, 0.25); ctx.lineWidth = 4; for (const x of [240, 320]) { ctx.beginPath(); ctx.moveTo(x, 1155); ctx.lineTo(x, 1255); ctx.stroke(); }
  oyuncakAt(ctx, 780, ODA.zemin + 40, 0.9, sabah);
  kucukAyakkabi(ctx, 560, ODA.zemin + 70, 0.9, renkKar('#8a4a4a', '#c0504a', sabah));
}
function saksi(ctx, x, y, s, cicek, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tup(ctx, [[0, -60], [0, -150 - 30 * cicek]], 8, '#5a8a4a', false);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 22, -110, 24, 10, sg * 0.5, 0, Math.PI * 2); boya(ctx, '#6aa056', KONTUR, 3); }
  const cy = -160 - 30 * cicek;
  if (cicek < 0.05) { ctx.beginPath(); ctx.ellipse(0, cy, 12, 18, 0, 0, Math.PI * 2); boya(ctx, '#7ab04a', KONTUR, 3); }
  else { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + t * 0.05; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 22 * cicek, cy + Math.sin(a) * 22 * cicek, 18 * cicek, 12 * cicek, a, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 3); } daire(ctx, 0, cy, 12 * Math.max(0.6, cicek), '#f2c14e', 3); }
  ctx.beginPath(); ctx.moveTo(-50, -70); ctx.lineTo(50, -70); ctx.lineTo(38, 0); ctx.lineTo(-38, 0); ctx.closePath(); boya(ctx, '#c0704a', KONTUR, 5);
  ctx.restore();
}
function oyuncakAt(ctx, x, y, s, sabah) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(0, 50, 120, 0); boya(ctx, null, '#8a5a34', 12);
  for (const dx of [-60, 50]) { ctx.beginPath(); ctx.moveTo(dx - 10, 10); ctx.lineTo(dx - 14, -70); ctx.lineTo(dx + 14, -70); ctx.lineTo(dx + 10, 10); boya(ctx, renkKar('#a07a4a', '#d8a868', sabah), KONTUR, 4); }
  ctx.beginPath(); ctx.roundRect(-90, -130, 180, 70, 30); boya(ctx, renkKar('#a07a4a', '#d8a868', sabah), KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(60, -110); ctx.lineTo(100, -200); ctx.quadraticCurveTo(140, -210, 150, -170); ctx.lineTo(110, -100); ctx.closePath(); boya(ctx, renkKar('#a07a4a', '#d8a868', sabah), KONTUR, 5);
  daire(ctx, 122, -175, 6, KONTUR, 0);
  ctx.beginPath(); ctx.moveTo(96, -196); ctx.quadraticCurveTo(70, -170, 60, -120); boya(ctx, null, renkKar('#6a3a2a', '#8a4a2a', sabah), 12);
  ctx.restore();
}
function kucukAyakkabi(ctx, x, y, s, renk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const dx of [-36, 36]) { ctx.beginPath(); ctx.moveTo(dx - 26, 0); ctx.lineTo(dx - 26, -36); ctx.quadraticCurveTo(dx, -52, dx + 20, -36); ctx.quadraticCurveTo(dx + 36, -18, dx + 34, 0); ctx.closePath(); boya(ctx, renk, KONTUR, 4); }
  ctx.restore();
}
// ---------------------------------------------------------------- ibrik ve leğen, katlı beyaz bez (babanın elinde ibrik)
const IBR = { zemin: 1300, lx: 400 };
function ibrikZemin(ctx, t, akis) {
  ctx.fillStyle = '#d8c8b0'; ctx.fillRect(-700, -700, W + 1400, 3400);
  const g = ctx.createRadialGradient(540, 900, 40, 540, 900, 700); g.addColorStop(0, 'rgba(255,246,224,0.6)'); g.addColorStop(1, 'rgba(255,246,224,0)'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3400);
  ctx.fillStyle = '#b8a084'; ctx.fillRect(-700, IBR.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, IBR.zemin); ctx.lineTo(W + 700, IBR.zemin); boya(ctx, null, KONTUR, 6);
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.roundRect(-40, 1240 - k * 46, 230, 50, 16); boya(ctx, '#fbf8f0', KONTUR, 5); }
  const x = IBR.lx;
  ctx.beginPath(); ctx.ellipse(x, 1180, 190, 50, 0, 0, Math.PI * 2); boya(ctx, '#c8ccd2', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(x, 1180, 160, 36, 0, 0, Math.PI * 2); boya(ctx, '#a8d4e6', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(x - 190, 1180); ctx.quadraticCurveTo(x - 160, 1300, x, 1300); ctx.quadraticCurveTo(x + 160, 1300, x + 190, 1180); boya(ctx, '#c8ccd2', KONTUR, 6);
  if (akis > 0.01) for (let k = 0; k < 2; k++) { const u = (t * 0.7 + k / 2) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u) * akis})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x - 20, 1180, 20 + u * 100, 6 + u * 24, 0, 0, Math.PI * 2); ctx.stroke(); }
}
// ibrik: (ix, iy) merkez; ağzı solda, kulpu sağda; akis 0..1 eğim. Kulpun ve ağzın dünya konumunu döndürür.
function ibrikCiz(ctx, ix, iy, akis, t) {
  const a = 0.6 * akis, ca = Math.cos(a), sa = Math.sin(a);
  const don = (x, y) => [ix - (x * ca - y * sa), iy + (x * sa + y * ca)];
  ctx.save(); ctx.translate(ix, iy); ctx.scale(-1, 1); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-60, -120); ctx.lineTo(60, -120); ctx.quadraticCurveTo(70, -60, 110, -20); ctx.quadraticCurveTo(130, 80, 60, 120); ctx.lineTo(-60, 120); ctx.quadraticCurveTo(-130, 80, -110, -20); ctx.quadraticCurveTo(-70, -60, -60, -120); ctx.closePath(); boya(ctx, '#c08a4a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(90, 20); ctx.quadraticCurveTo(170, 0, 210, -60); ctx.lineTo(220, -48); ctx.quadraticCurveTo(190, 30, 100, 60); ctx.closePath(); boya(ctx, '#c08a4a', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-100, -40); ctx.quadraticCurveTo(-190, 0, -100, 80); boya(ctx, null, '#a0703a', 14);
  ctx.beginPath(); ctx.ellipse(0, -124, 66, 16, 0, 0, Math.PI * 2); boya(ctx, '#d8a060', KONTUR, 5);
  ctx.restore();
  return { kulp: don(-150, 20), uc: don(215, -54) };
}
function suAkisi(ctx, uc, akis, t) {
  if (akis <= 0.01) return;
  const [ux, uy] = uc;
  ctx.strokeStyle = `rgba(150,205,235,${0.9 * akis})`; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ux, uy); ctx.quadraticCurveTo(ux - 20, uy + 120, IBR.lx - 20 + Math.sin(t * 3) * 3, 1170); ctx.stroke();
  ctx.strokeStyle = `rgba(255,255,255,${0.6 * akis})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ux + 3, uy + 10); ctx.quadraticCurveTo(ux - 16, uy + 120, IBR.lx - 24, 1165); ctx.stroke();
}
// ---------------------------------------------------------------- ılık oda (babanın kucağı): soldan pencere ışığı
function ilikOda(ctx, t) {
  ctx.fillStyle = '#d8c4a8'; ctx.fillRect(-700, -700, W + 1400, 3400);
  ctx.fillStyle = '#ccb69a'; for (let x = -660; x < W + 700; x += 120) ctx.fillRect(x, -700, 40, 2200);
  const g = ctx.createLinearGradient(-300, 0, 900, 0); g.addColorStop(0, 'rgba(255,246,220,0.55)'); g.addColorStop(1, 'rgba(255,246,220,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-300, 300); ctx.lineTo(200, 300); ctx.lineTo(900, 1600); ctx.lineTo(-300, 1600); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b89a78'; ctx.fillRect(-700, 1500, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1500); ctx.lineTo(W + 700, 1500); boya(ctx, null, KONTUR, 6);
}
// ---------------------------------------------------------------- Medine'de kerpiç oda: beşikte bebek; solda yumuşak nur (Efendimiz tasvir edilmez)
function medineOda(ctx, t) {
  ctx.fillStyle = '#c8a87e'; ctx.fillRect(-700, -700, W + 1400, 3400);
  ctx.fillStyle = 'rgba(255,240,210,0.12)'; for (const [x, y, w, h] of [[160, 300, 200, 120], [820, 560, 240, 130], [300, 1000, 220, 110]]) { ctx.beginPath(); ctx.ellipse(x, y, w, h, 0.2, 0, Math.PI * 2); ctx.fill(); }
  // pencere: akşam göğü, hurma
  ctx.save(); ctx.beginPath(); ctx.roundRect(700, 420, 260, 320, [130, 130, 0, 0]); ctx.clip();
  const gg = ctx.createLinearGradient(0, 420, 0, 740); gg.addColorStop(0, '#6a6aa0'); gg.addColorStop(1, '#f2b88a'); ctx.fillStyle = gg; ctx.fillRect(700, 420, 260, 320);
  hurma(ctx, 860, 800, 0.55, '#4a5a4a', '#5a4a40');
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(700, 420, 260, 320, [130, 130, 0, 0]); boya(ctx, null, KONTUR, 7);
  ctx.fillStyle = '#b08a60'; ctx.fillRect(-700, 1420, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1420); ctx.lineTo(W + 700, 1420); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(120, 1450); ctx.lineTo(1000, 1450); ctx.lineTo(1120, 1800); ctx.lineTo(0, 1800); ctx.closePath(); boya(ctx, '#c8a868', KONTUR, 5);
  ctx.strokeStyle = rgba(KONTUR, 0.2); ctx.lineWidth = 4; for (let y = 1490; y < 1800; y += 40) { ctx.beginPath(); ctx.moveTo(100 - (y - 1450) * 0.3, y); ctx.lineTo(1020 + (y - 1450) * 0.3, y); ctx.stroke(); }
  // nur (solda)
  for (let k = 0; k < 6; k++) { const a = -0.5 + k * 0.2; ctx.fillStyle = 'rgba(255,248,226,0.18)'; ctx.beginPath(); ctx.moveTo(40, 900); ctx.lineTo(40 + Math.cos(a - 0.05) * 900, 900 + Math.sin(a - 0.05) * 900); ctx.lineTo(40 + Math.cos(a + 0.05) * 900, 900 + Math.sin(a + 0.05) * 900); ctx.closePath(); ctx.fill(); }
  const n = ctx.createRadialGradient(40, 900, 30, 40, 900, 620); n.addColorStop(0, 'rgba(255,252,240,1)'); n.addColorStop(0.35, 'rgba(255,246,220,0.8)'); n.addColorStop(1, 'rgba(255,244,214,0)');
  ctx.fillStyle = n; ctx.beginPath(); ctx.arc(40, 900, 620, 0, Math.PI * 2); ctx.fill();
}
function besik(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.7) * 0.015); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-260, 0); ctx.quadraticCurveTo(0, 60, 260, 0); boya(ctx, null, '#7a5236', 16);
  for (const dx of [-170, 170]) { ctx.beginPath(); ctx.rect(dx - 14, -190, 28, 200); boya(ctx, '#8a5a34', KONTUR, 5); }
  ctx.beginPath(); ctx.rect(-220, -200, 440, 150); boya(ctx, '#a06a40', KONTUR, 6);
  ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 5; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 55, -195); ctx.lineTo(k * 55, -55); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(-240, -220, 480, 26); boya(ctx, '#8a5a34', KONTUR, 5);
  ctx.restore();
}
// ---------------------------------------------------------------- cami avlusu: musalla taşı, yeşil örtülü küçük tabut; cemaat arkadan
function musalla(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 900); g.addColorStop(0, '#9cc4e0'); g.addColorStop(1, '#eef2ee'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1700);
  // cami (genel)
  ctx.beginPath(); ctx.rect(60, 560, 960, 560); boya(ctx, '#e8e0d0', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(300, 560); ctx.quadraticCurveTo(300, 320, 540, 300); ctx.quadraticCurveTo(780, 320, 780, 560); ctx.closePath(); boya(ctx, '#9aa8b8', KONTUR, 6);
  tup(ctx, [[540, 300], [540, 240]], 8, '#c9a046'); hilal(ctx, 544, 222, 16, 1, '#e0b850');
  for (const x of [130, 950]) { ctx.beginPath(); ctx.rect(x - 24, 220, 48, 340); boya(ctx, '#e8e0d0', KONTUR, 5); ctx.beginPath(); ctx.moveTo(x - 26, 220); ctx.lineTo(x, 130); ctx.lineTo(x + 26, 220); ctx.closePath(); boya(ctx, '#9aa8b8', KONTUR, 5); }
  for (const x of [200, 340, 740, 880]) { ctx.beginPath(); ctx.roundRect(x - 40, 700, 80, 150, [40, 40, 0, 0]); boya(ctx, '#7a8aa0', KONTUR, 5); }
  ctx.beginPath(); ctx.roundRect(460, 760, 160, 360, [80, 80, 0, 0]); boya(ctx, '#6a5040', KONTUR, 6);
  ctx.fillStyle = '#d8ccb4'; ctx.fillRect(-700, 1120, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1120); ctx.lineTo(W + 700, 1120); boya(ctx, null, KONTUR, 5);
  // musalla taşı + küçük tabut
  ctx.beginPath(); ctx.rect(370, 1150, 340, 70); boya(ctx, '#b8b4ac', KONTUR, 5);
  for (const x of [400, 680]) { ctx.beginPath(); ctx.rect(x - 20, 1220, 40, 60); boya(ctx, '#a8a49c', KONTUR, 5); }
  ctx.beginPath(); ctx.moveTo(430, 1150); ctx.lineTo(430, 1100); ctx.quadraticCurveTo(540, 1070, 650, 1100); ctx.lineTo(650, 1150); ctx.closePath(); boya(ctx, '#3e7a5a', KONTUR, 5);
  ctx.strokeStyle = '#e0b850'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(440, 1138); ctx.lineTo(640, 1138); ctx.stroke();
  // cemaat (arkadan, sade siluetler)
  const renk = ['#5a6a7a', '#7a6a5a', '#4a5a4a', '#6a5a6a', '#5a5a6a', '#7a7068'];
  for (let k = 0; k < 6; k++) arkadanKisi(ctx, 60 + k * 192, 1700, 1.0, renk[k], k % 2 === 0, t + k);
}
function arkadanKisi(ctx, x, y, s, renk, takke, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 0.6) * 2); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-95, 0); ctx.lineTo(-90, -230); ctx.quadraticCurveTo(-85, -290, 0, -296); ctx.quadraticCurveTo(85, -290, 90, -230); ctx.lineTo(95, 0); ctx.closePath(); boya(ctx, renk, KONTUR, 6);
  ctx.beginPath(); ctx.rect(-22, -330, 44, 40); boya(ctx, '#c8946e', KONTUR, 5);
  ctx.beginPath(); ctx.arc(0, -380, 62, 0, Math.PI * 2); boya(ctx, '#3a2c24', KONTUR, 6);
  if (takke) { ctx.beginPath(); ctx.arc(0, -392, 58, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); boya(ctx, '#f4f0e6', KONTUR, 5); }
  ctx.restore();
}
// ---------------------------------------------------------------- akşam Medine (insan yok)
function medineAksam(ctx, t) {
  gokyuzu(ctx, 1250, 0.55, t, 9);
  ctx.fillStyle = '#7a6a80';
  for (const [x, w, h] of [[-120, 260, 300], [140, 220, 360], [380, 260, 300], [700, 260, 340], [960, 240, 300], [1180, 260, 360]]) ctx.fillRect(x - w / 2, 1220 - h, w, h + 200);
  kerpicEv(ctx, 120, 1400, 340, 330, '#b89a80', [[-80, 70], [70, 70]], 0.4);
  kerpicEv(ctx, 540, 1400, 380, 400, '#c8a888', [[-90, 90], [90, 90]], 0.4);
  kerpicEv(ctx, 960, 1400, 340, 360, '#b89a80', [[-70, 80], [70, 80]], 0.4);
  hurma(ctx, 320, 1400, 1.05, '#4a6a4a', '#6a5040'); hurma(ctx, 760, 1400, 0.9, '#4a6a4a', '#6a5040');
  ctx.fillStyle = '#c8a888'; ctx.fillRect(-700, 1400, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1400); ctx.lineTo(W + 700, 1400); boya(ctx, null, KONTUR, 5);
}
// ---------------------------------------------------------------- hurma gövdesi direkli, hurma yaprağı örtülü sade mescid (boş)
function mescid(ctx, t, sabah = 0) {
  gokyuzu(ctx, 1200, kar(0.5, 0.95, sabah), t, 15);
  ctx.fillStyle = renkKar('#a89070', '#e2c8a0', sabah); ctx.fillRect(-700, 520, W + 1400, 900);          // arka kerpiç duvar
  ctx.strokeStyle = rgba(KONTUR, 0.15); ctx.lineWidth = 4; for (let y = 580; y < 1400; y += 70) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, 520); ctx.lineTo(W + 700, 520); boya(ctx, null, KONTUR, 5);
  // gölge (çatı altı)
  ctx.fillStyle = 'rgba(60,40,30,0.18)'; ctx.fillRect(-700, 520, W + 1400, 900);
  // ışık hüzmeleri (yapraklar arasından)
  for (let k = 0; k < 4; k++) { const x = 120 + k * 260; ctx.fillStyle = `rgba(255,240,200,${0.12 + 0.12 * sabah})`; ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x + 40, 470); ctx.lineTo(x + 160, 1400); ctx.lineTo(x + 60, 1400); ctx.closePath(); ctx.fill(); }
  // zemin (kum)
  ctx.fillStyle = renkKar('#c8aa80', '#ead2a8', sabah); ctx.fillRect(-700, 1400, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1400); ctx.lineTo(W + 700, 1400); boya(ctx, null, KONTUR, 5);
  for (let k = 0; k < 4; k++) { const x = 120 + k * 260; ctx.fillStyle = `rgba(255,240,200,${0.25 + 0.2 * sabah})`; ctx.beginPath(); ctx.ellipse(x + 110, 1470, 90, 22, 0, 0, Math.PI * 2); ctx.fill(); }
  // hurma gövdesi direkler
  for (const x of [-40, 300, 780, 1120]) { ctx.beginPath(); ctx.rect(x - 34, 470, 68, 980); boya(ctx, renkKar('#7a5a40', '#9a7450', sabah), KONTUR, 6); ctx.strokeStyle = rgba(KONTUR, 0.3); ctx.lineWidth = 4; for (let y = 520; y < 1440; y += 60) { ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.lineTo(x + 34, y + 14); ctx.stroke(); } }
  // çatı: hurma yaprakları
  ctx.beginPath(); ctx.rect(-700, 380, W + 1400, 100); boya(ctx, renkKar('#6a6a3a', '#8a8a4a', sabah), KONTUR, 6);
  for (let x = -680; x < W + 700; x += 70) { ctx.beginPath(); ctx.moveTo(x, 470); ctx.quadraticCurveTo(x + 30, 520, x + 60, 470); ctx.closePath(); boya(ctx, renkKar('#5a6a3a', '#7a8a4a', sabah), KONTUR, 3); }
  ctx.fillStyle = renkKar('#4a4a2a', '#6a6a3a', sabah); ctx.fillRect(-700, -700, W + 1400, 1080);
  ctx.fillStyle = rgba('#ffffff', 0.06); for (let x = -660; x < W + 700; x += 140) ctx.fillRect(x, -700, 50, 1080);
  ctx.beginPath(); ctx.moveTo(-700, 380); ctx.lineTo(W + 700, 380); boya(ctx, null, KONTUR, 6);
}
// ---------------------------------------------------------------- gece penceresi: mum, camdan süzülen iki damla
function pencereGece(ctx, t) {
  ctx.fillStyle = '#5a5470'; ctx.fillRect(-700, -700, W + 1400, 3400);
  const px = 190, py = 380, pw = 700, ph = 820;
  const g = ctx.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#1e2654'); g.addColorStop(1, '#3e4880'); ctx.fillStyle = g; ctx.fillRect(px, py, pw, ph);
  const r = rastgele(8); for (let k = 0; k < 20; k++) { ctx.fillStyle = `rgba(255,250,225,${0.4 + 0.3 * Math.sin(t * 0.8 + k)})`; ctx.beginPath(); ctx.arc(px + r() * pw, py + r() * ph * 0.7, 2 + r() * 3, 0, Math.PI * 2); ctx.fill(); }
  hilal(ctx, px + 520, py + 180, 50, 1);
  ctx.fillStyle = 'rgba(200,220,240,0.12)'; ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#6a5040'; ctx.lineWidth = 18; ctx.strokeRect(px, py, pw, ph);
  ctx.beginPath(); ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.stroke();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.strokeRect(px - 9, py - 9, pw + 18, ph + 18);
  ctx.beginPath(); ctx.rect(px - 60, py + ph + 9, pw + 120, 44); boya(ctx, '#7a5a44', KONTUR, 6);
  mum(ctx, 300, py + ph + 9, 1.0, t);
}
function mum(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, -190, 6, 0, -190, 200); g.addColorStop(0, 'rgba(255,214,140,0.5)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -190, 200, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 70, 16, 0, 0, Math.PI * 2); boya(ctx, '#c9a046', KONTUR, 4);
  ctx.beginPath(); ctx.rect(-26, -150, 52, 150); boya(ctx, '#f6efe2', KONTUR, 5);
  ctx.save(); ctx.translate(0, -154); ctx.rotate(Math.sin(t * 1.2) * 0.06);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(16, -12, 12, -40, 0, -60); ctx.bezierCurveTo(-12, -40, -16, -12, 0, 0); ctx.closePath(); boya(ctx, '#ffc24e', KONTUR, 3);
  ctx.restore(); ctx.restore();
}
// ---------------------------------------------------------------- şafak göğü (müjde)
function safakGok(ctx, t) {
  gokyuzu(ctx, 1400, 0.9, t, 17);
  for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.28; ctx.fillStyle = 'rgba(255,240,200,0.16)'; ctx.beginPath(); ctx.moveTo(540, 1400); ctx.lineTo(540 + Math.cos(a - 0.05) * 1800, 1400 + Math.sin(a - 0.05) * 1800); ctx.lineTo(540 + Math.cos(a + 0.05) * 1800, 1400 + Math.sin(a + 0.05) * 1800); ctx.closePath(); ctx.fill(); }
  daire(ctx, 540, 1400, 110, '#fff1c0', 0);
  ctx.fillStyle = '#7a7a96'; ctx.beginPath(); ctx.moveTo(-700, 2600); for (let x = -700; x <= W + 700; x += 40) ctx.lineTo(x, 1420 - 40 * Math.sin(x / 260)); ctx.lineTo(W + 700, 2600); ctx.closePath(); ctx.fill();
}
// ---------------------------------------------------------------- mahşer meydanı: geniş, soluk ova, uzakta küçük kalabalık siluetleri
function mahser(ctx, t, yumusaklik = 0) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, renkKar('#e6dcc4', '#eef0f2', yumusaklik)); g.addColorStop(1, renkKar('#f6eed8', '#fbf8ee', yumusaklik));
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1900);
  const gs = ctx.createRadialGradient(540, 300, 20, 540, 300, 400); gs.addColorStop(0, 'rgba(255,250,235,0.9)'); gs.addColorStop(1, 'rgba(255,250,235,0)'); ctx.fillStyle = gs; ctx.beginPath(); ctx.arc(540, 300, 400, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = renkKar('#e2d0a8', '#e8e2cc', yumusaklik); ctx.fillRect(-700, 1100, W + 1400, 1600);
  ctx.beginPath(); ctx.moveTo(-700, 1100); ctx.lineTo(W + 700, 1100); boya(ctx, null, rgba(KONTUR, 0.35), 4);
  // kalabalık (uzak sıralar)
  const r = rastgele(19);
  for (let sira = 0; sira < 4; sira++) {
    const y = 1110 + sira * 38, s = 0.35 + sira * 0.12;
    for (let k = 0; k < 26 - sira * 4; k++) {
      const x = -260 + k * (1600 / (26 - sira * 4)) + r() * 30, renk = ['#8a8070', '#9a8a7a', '#7a7a80', '#a09080'][(k + sira) % 4];
      const q = s * 2; ctx.fillStyle = renk;
      ctx.beginPath(); ctx.moveTo(x - 20 * q, y); ctx.lineTo(x - 18 * q, y - 44 * q); ctx.quadraticCurveTo(x - 16 * q, y - 56 * q, x, y - 57 * q); ctx.quadraticCurveTo(x + 16 * q, y - 56 * q, x + 18 * q, y - 44 * q); ctx.lineTo(x + 20 * q, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b8987a'; ctx.beginPath(); ctx.arc(x, y - 70 * q, 11 * q, 0, Math.PI * 2); ctx.fill();
    }
  }
  // sıcak hava dalgalanması (yavaş)
  if (yumusaklik < 0.5) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; for (let k = 0; k < 5; k++) { const y = 1000 - k * 60, f = t * 0.8 + k; ctx.beginPath(); for (let x = -100; x <= 1180; x += 30) ctx.lineTo(x, y + Math.sin(x / 70 + f) * 6); ctx.stroke(); } }
}
// ---------------------------------------------------------------- havz: ışıklı, berrak havuz (yalnız su ve ışık)
const HVZ = { zemin: 1500 };
function havz(ctx, t, havuz = 1) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, '#cfe4f0'); g.addColorStop(1, '#fbf6ea'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1900);
  ctx.fillStyle = '#d8e8c8'; ctx.fillRect(-700, 1080, W + 1400, 1600);
  ctx.beginPath(); ctx.moveTo(-700, 1080); ctx.lineTo(W + 700, 1080); boya(ctx, null, rgba(KONTUR, 0.3), 4);
  for (let k = 0; k < 18; k++) { const x = -200 + (k * 97) % 1500, y = 1120 + (k * 53) % 380; daire(ctx, x, y, 8, k % 3 ? '#ffffff' : '#f6e08a', 0); }
  if (havuz > 0.01) {
    const cx = 180, cy = 1260;
    const lg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 520); lg.addColorStop(0, 'rgba(255,255,245,0.85)'); lg.addColorStop(1, 'rgba(255,255,245,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(cx, cy, 520, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy, 380, 110, 0, 0, Math.PI * 2); boya(ctx, '#e8e2d2', KONTUR, 6);
    const wg = ctx.createLinearGradient(0, cy - 90, 0, cy + 90); wg.addColorStop(0, '#bfe6f6'); wg.addColorStop(1, '#7cc4e4');
    ctx.beginPath(); ctx.ellipse(cx, cy, 340, 88, 0, 0, Math.PI * 2); ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.stroke();
    for (let k = 0; k < 3; k++) { const u = (t * 0.25 + k / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, cy, 60 + u * 260, 15 + u * 66, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
}

// İDEAL İLİŞKİ — mekânlar: sohbet programı stüdyosu (mavi perde, abajur, masa, koltuk), sade ev (peynir-ekmek
// sofrası), lüks villa (havuz; gündüz/gece), gece yatak odası. Renkler düz ve sakin (göz yormasın); logo/yazı yok.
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

// ---------------------------------------------------------------- stüdyo
const STUDYO = { zemin: 1560, koltuk: { x: 640, oturak: 1330 }, masa: { x: 170 } };
function studyo(ctx, t) {
  ctx.fillStyle = '#23336a'; ctx.fillRect(-700, -700, W + 1400, 2400);
  for (let x = -680; x < W + 700; x += 90) {              // perde kıvrımları
    const g = ctx.createLinearGradient(x, 0, x + 90, 0); g.addColorStop(0, '#2a3c7a'); g.addColorStop(0.5, '#3a52a0'); g.addColorStop(1, '#22326a');
    ctx.fillStyle = g; ctx.fillRect(x, -700, 90, 2400);
  }
  const sp = ctx.createRadialGradient(560, 700, 50, 560, 700, 700); sp.addColorStop(0, 'rgba(160,190,255,0.25)'); sp.addColorStop(1, 'rgba(160,190,255,0)');
  ctx.fillStyle = sp; ctx.fillRect(-300, 0, 1700, 1500);
  // abajur (püsküllü), sol arkada
  tup(ctx, [[-40, 1500], [-40, 760]], 16, '#3a2a22');
  ctx.beginPath(); ctx.moveTo(-170, 760); ctx.lineTo(90, 760); ctx.lineTo(40, 520); ctx.lineTo(-120, 520); ctx.closePath(); boya(ctx, '#e6a23a', KONTUR, 7);
  ctx.strokeStyle = '#c9822a'; ctx.lineWidth = 5; for (let x = -160; x <= 80; x += 18) { ctx.beginPath(); ctx.moveTo(x, 762); ctx.lineTo(x, 800); ctx.stroke(); }
  const ls = ctx.createRadialGradient(-40, 640, 20, -40, 640, 330); ls.addColorStop(0, 'rgba(255,214,140,0.4)'); ls.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = ls; ctx.fillRect(-400, 300, 700, 700);
  // raf + saksı bitkiler (sağ arkada)
  ctx.beginPath(); ctx.rect(900, 560, 280, 26); boya(ctx, '#8a5a3c', KONTUR, 6);
  ctx.beginPath(); ctx.rect(900, 820, 280, 26); boya(ctx, '#8a5a3c', KONTUR, 6);
  for (const [x, y] of [[960, 560], [1090, 820]]) { ctx.beginPath(); ctx.moveTo(x - 34, y - 70); ctx.lineTo(x + 34, y - 70); ctx.lineTo(x + 26, y); ctx.lineTo(x - 26, y); ctx.closePath(); boya(ctx, '#d8d2c6', KONTUR, 6); daireKumesi(ctx, [[x - 22, y - 100, 28], [x + 18, y - 104, 28], [x, y - 128, 30]], '#5f9a5a', 6); }
  // zemin: koyu parke + halı
  ctx.fillStyle = '#5a4438'; ctx.fillRect(-700, STUDYO.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, STUDYO.zemin); ctx.lineTo(W + 700, STUDYO.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(620, STUDYO.zemin + 140, 560, 110, 0, 0, Math.PI * 2); boya(ctx, '#d8d0c2', KONTUR, 6);
}
function koltukArka(ctx, x0, x1) {
  const o = STUDYO.koltuk.oturak;
  ctx.beginPath(); ctx.roundRect(x0, o - 330, x1 - x0, 360, 50); boya(ctx, '#d6d4d0', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x0 - 10, o - 20, x1 - x0 + 20, 150, 36); boya(ctx, '#e2e0dc', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 10, o + 130, x1 - x0 - 20, STUDYO.zemin - o - 130); boya(ctx, '#c4c2be', KONTUR, 7);
}
function koltukKol(ctx, x0, x1) { const o = STUDYO.koltuk.oturak; for (const x of [x0 - 60, x1 - 30]) { ctx.beginPath(); ctx.roundRect(x, o - 160, 90, STUDYO.zemin - o + 160, 34); boya(ctx, '#cfcdc9', KONTUR, 7); } }
// sunucu masası (önde): ahşap, üstünde kupa ve kâğıtlar
function sunucuMasasi(ctx, x0, x1, ust) {
  ctx.beginPath(); ctx.rect(x0, ust, x1 - x0, STUDYO.zemin + 60 - ust); boya(ctx, '#b0743c', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let y = ust + 60; y < STUDYO.zemin; y += 70) ctx.fillRect(x0, y, x1 - x0, 6);
  ctx.beginPath(); ctx.roundRect(x0 - 20, ust - 24, x1 - x0 + 40, 34, 8); boya(ctx, '#c9874a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x1 - 210, ust - 34, 140, 12); boya(ctx, '#f6f4ee', KONTUR, 4);
  ctx.beginPath(); ctx.roundRect(x0 + 60, ust - 104, 74, 82, 10); boya(ctx, '#f6f4ee', KONTUR, 6);
  ctx.beginPath(); ctx.arc(x0 + 140, ust - 64, 22, -1.2, 1.2); boya(ctx, null, KONTUR, 6);
}

// ---------------------------------------------------------------- sade ev (sıcak akşam): duvar, pencere, sofra
function sadeEv(ctx, t, gece = 0.6) {
  ctx.fillStyle = '#f2dfc2'; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.fillStyle = rgba('#e2c9a6', 0.55); for (let x = -660; x < W + 700; x += 70) ctx.fillRect(x, -700, 26, 2400);
  ctx.beginPath(); ctx.roundRect(620, 300, 330, 400, 10); boya(ctx, renkKar('#cfe6f2', '#2c3670', gece), KONTUR, 7);
  if (gece > 0.3) hilal(ctx, 860, 400, 34, gece);
  ctx.beginPath(); ctx.moveTo(785, 300); ctx.lineTo(785, 700); ctx.moveTo(620, 500); ctx.lineTo(950, 500); boya(ctx, null, KONTUR, 6);
  for (const [x0, sg] of [[590, 1], [980, -1]]) { ctx.beginPath(); ctx.moveTo(x0, 260); ctx.lineTo(x0 + sg * 80, 260); ctx.quadraticCurveTo(x0 + sg * 50, 500, x0 + sg * 100, 760); ctx.lineTo(x0, 760); ctx.closePath(); boya(ctx, '#e0a24a', KONTUR, 6); }
  // tavandan sarkan sıcak lamba
  tup(ctx, [[400, -700], [400, 420]], 8, '#3a2a22');
  ctx.beginPath(); ctx.moveTo(300, 520); ctx.quadraticCurveTo(400, 380, 500, 520); ctx.closePath(); boya(ctx, '#e6a23a', KONTUR, 7);
  const ls = ctx.createRadialGradient(400, 560, 20, 400, 560, 520); ls.addColorStop(0, 'rgba(255,214,140,0.45)'); ls.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = ls; ctx.fillRect(-200, 100, 1200, 1100);
  ctx.fillStyle = '#c99a6a'; ctx.fillRect(-700, 1400, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, 1400); ctx.lineTo(W + 700, 1400); boya(ctx, null, KONTUR, 6);
}
// sofra (önde): örtülü masa, ekmek, peynir, çay bardakları
function peynirEkmekSofrasi(ctx, x, y) {
  ctx.beginPath(); ctx.roundRect(x - 380, y, 760, 60, 14); boya(ctx, '#f6f0e4', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(x - 380, y + 50); ctx.lineTo(x - 360, y + 260); ctx.lineTo(x + 360, y + 260); ctx.lineTo(x + 380, y + 50); ctx.closePath(); boya(ctx, '#e8dcc6', KONTUR, 7);
  ctx.fillStyle = rgba('#d9534f', 0.35); for (let k = -4; k <= 4; k++) ctx.fillRect(x + k * 84 - 12, y + 60, 24, 200);
  ctx.beginPath(); ctx.ellipse(x - 150, y - 30, 120, 52, 0, 0, Math.PI * 2); boya(ctx, '#d9a25a', KONTUR, 7);      // ekmek
  ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.lineWidth = 5; for (const dx of [-60, 0, 60]) { ctx.beginPath(); ctx.moveTo(x - 150 + dx - 20, y - 60); ctx.lineTo(x - 150 + dx + 20, y - 10); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(x + 70, y + 2, 90, 26, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 6);          // tabak + peynir
  ctx.beginPath(); ctx.moveTo(x + 20, y - 4); ctx.lineTo(x + 120, y - 4); ctx.lineTo(x + 110, y - 50); ctx.lineTo(x + 30, y - 50); ctx.closePath(); boya(ctx, '#fbf6e6', KONTUR, 6);
  for (const bx of [x + 220, x + 300]) {                                                                           // çay bardağı
    ctx.beginPath(); ctx.moveTo(bx - 24, y - 90); ctx.quadraticCurveTo(bx - 12, y - 45, bx - 22, y); ctx.lineTo(bx + 22, y); ctx.quadraticCurveTo(bx + 12, y - 45, bx + 24, y - 90); ctx.closePath(); boya(ctx, '#b5442e', KONTUR, 5);
    ctx.beginPath(); ctx.ellipse(bx, y + 4, 34, 10, 0, 0, Math.PI * 2); boya(ctx, '#e8e2d6', KONTUR, 5);
  }
}

// ---------------------------------------------------------------- lüks villa: havuz, palmiye, beyaz modern bina (gece = koyu)
function villa(ctx, t, gece = 0) {
  const g = ctx.createLinearGradient(0, -300, 0, 900); g.addColorStop(0, renkKar('#6fb6ea', '#18204a', gece)); g.addColorStop(1, renkKar('#d8eef8', '#3a4a7a', gece));
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1700);
  if (gece > 0.3) { hilal(ctx, 860, 180, 46, gece); const r = rastgele(4); for (let k = 0; k < 30; k++) { ctx.fillStyle = `rgba(255,250,225,${0.6 * gece})`; ctx.beginPath(); ctx.arc(r() * 1400 - 160, r() * 600 - 200, 2 + r() * 2, 0, Math.PI * 2); ctx.fill(); } }
  else bulutSeritleri(ctx, t, [[220, 120, 260], [820, 60, 220]], 'rgba(255,255,255,0.85)');
  // bina
  ctx.beginPath(); ctx.rect(-200, 380, 1500, 700); boya(ctx, renkKar('#f8f6f0', '#8a90a8', gece), KONTUR, 7);
  ctx.beginPath(); ctx.rect(-260, 340, 1620, 50); boya(ctx, renkKar('#e2ded4', '#6a7090', gece), KONTUR, 7);
  for (const x of [-80, 220, 520, 820, 1120]) { ctx.beginPath(); ctx.rect(x - 110, 460, 220, 560); boya(ctx, renkKar('#9cd2ec', gece ? '#f2d27a' : '#9cd2ec', gece), KONTUR, 7);
    ctx.beginPath(); ctx.moveTo(x, 460); ctx.lineTo(x, 1020); boya(ctx, null, KONTUR, 5); }
  // palmiyeler
  for (const [x, s] of [[-40, 1], [1040, 0.9]]) {
    ctx.save(); ctx.translate(x, 1180); ctx.scale(s, s);
    tup(ctx, [[0, 0], [20, -400], [60, -760]], 34, '#9a7450');
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55; ctx.beginPath(); ctx.moveTo(60, -760); ctx.quadraticCurveTo(60 + Math.cos(a) * 200, -760 + Math.sin(a) * 120 - 40, 60 + Math.cos(a) * 320, -760 + Math.sin(a) * 60 + 90); ctx.quadraticCurveTo(60 + Math.cos(a) * 180, -760 + Math.sin(a) * 120 + 10, 60, -760); boya(ctx, renkKar('#5f9a5a', '#2e4a3e', gece), KONTUR, 6); }
    ctx.restore();
  }
  // teras zemini + havuz
  ctx.fillStyle = renkKar('#efe6d6', '#5a5e70', gece); ctx.fillRect(-700, 1080, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1080); ctx.lineTo(W + 700, 1080); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-300, 1180, 1680, 200, 30); boya(ctx, renkKar('#5ec4e6', '#2a4a7a', gece), KONTUR, 7);
  ctx.strokeStyle = rgba('#ffffff', 0.5 - 0.3 * gece); ctx.lineWidth = 6;
  for (let k = 0; k < 6; k++) { const x = -200 + k * 280 + Math.sin(t * 0.8 + k) * 20; ctx.beginPath(); ctx.moveTo(x, 1250 + (k % 2) * 50); ctx.quadraticCurveTo(x + 40, 1235 + (k % 2) * 50, x + 80, 1250 + (k % 2) * 50); ctx.stroke(); }
  if (gece > 0.01) { ctx.fillStyle = `rgba(20,24,60,${0.25 * gece})`; ctx.fillRect(-700, -700, W + 1400, 3200); }
}
// şezlong / masa
function villaMasasi(ctx, x, y) {
  ctx.beginPath(); ctx.ellipse(x, y, 260, 50, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 7);
  tup(ctx, [[x, y + 40], [x, y + 280]], 22, '#c9c4ba');
  ctx.beginPath(); ctx.ellipse(x, y + 280, 110, 22, 0, 0, Math.PI * 2); boya(ctx, '#c9c4ba', KONTUR, 6);
}
function berjer(ctx, x, oturak) {     // gece: büyük berjer koltuk (arka)
  ctx.beginPath(); ctx.roundRect(x - 260, oturak - 460, 520, 520, [160, 160, 30, 30]); boya(ctx, '#7a3a46', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x - 300, oturak - 30, 600, 170, 40); boya(ctx, '#8a4a56', KONTUR, 7);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + sg * 250 - 50, oturak - 200, 100, 360, 40); boya(ctx, '#6c3240', KONTUR, 7); }
}

// ---------------------------------------------------------------- gece yatak odası (telefonla canlı yayın)
function geceOda(ctx, t) {
  ctx.fillStyle = '#3c3a6a'; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.fillStyle = rgba('#4a4880', 0.6); for (let x = -660; x < W + 700; x += 80) ctx.fillRect(x, -700, 30, 2400);
  ctx.beginPath(); ctx.roundRect(80, 260, 300, 380, 10); boya(ctx, '#1c2250', KONTUR, 7);
  hilal(ctx, 260, 380, 40, 1);
  ctx.beginPath(); ctx.moveTo(230, 260); ctx.lineTo(230, 640); ctx.moveTo(80, 450); ctx.lineTo(380, 450); boya(ctx, null, KONTUR, 6);
  // duvar saati 23:00
  daire(ctx, 820, 360, 110, '#f6f2ea');
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(820, 360); ctx.lineTo(820, 280); ctx.stroke(); ctx.beginPath(); ctx.moveTo(820, 360); ctx.lineTo(780, 320); ctx.stroke();
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(820 + Math.cos(a) * 86, 360 + Math.sin(a) * 86); ctx.lineTo(820 + Math.cos(a) * 98, 360 + Math.sin(a) * 98); ctx.stroke(); }
  // komodin lambası
  const ls = ctx.createRadialGradient(900, 1000, 20, 900, 1000, 520); ls.addColorStop(0, 'rgba(255,214,140,0.4)'); ls.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = ls; ctx.fillRect(300, 400, 1200, 1300);
  ctx.beginPath(); ctx.rect(800, 1150, 260, 300); boya(ctx, '#8a5a3c', KONTUR, 7);
  tup(ctx, [[930, 1150], [930, 1000]], 12, '#3a2a22');
  ctx.beginPath(); ctx.moveTo(860, 1000); ctx.lineTo(1000, 1000); ctx.lineTo(970, 900); ctx.lineTo(890, 900); ctx.closePath(); boya(ctx, '#f2d27a', KONTUR, 7);
  ctx.fillStyle = '#5a4a6a'; ctx.fillRect(-700, 1450, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, 1450); ctx.lineTo(W + 700, 1450); boya(ctx, null, KONTUR, 6);
}

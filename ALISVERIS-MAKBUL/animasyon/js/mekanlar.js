// ALIŞVERİŞ YAPANI MAKBUL — mekânlar: sohbet stüdyosu, çarşı, dükkân, park, evin salonu, mahalle, sahil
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
// ---------------------------------------------------------------- sohbet stüdyosu: sıcak duvar, soyut tablo, raf, bitki; masa + ayaklı mikrofon (önde)
const STD = { zemin: 1660, oturak: 1420, masa: 1400 };
function studyo(ctx, t) {
  ctx.fillStyle = '#3e4a5a'; ctx.fillRect(-900, -700, W + 1800, 3200);
  ctx.fillStyle = 'rgba(255,255,255,0.04)'; for (let x = -880; x < W + 900; x += 120) ctx.fillRect(x, -700, 60, 3200);
  // soyut tablo (kendi çizimimiz: renk lekeleri)
  ctx.beginPath(); ctx.rect(560, 420, 460, 360); boya(ctx, '#f4ecdc', KONTUR, 8);
  for (const [x, y, r, c] of [[640, 500, 60, '#e8a23a'], [760, 640, 90, '#d8505e'], [900, 520, 70, '#4a8aa8'], [960, 700, 40, '#6aa85a'], [620, 700, 36, '#8a6ab0']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.rect(560, 420, 460, 360); boya(ctx, null, KONTUR, 8);
  // raf + kitaplar + saksı
  ctx.beginPath(); ctx.rect(-120, 640, 420, 22); boya(ctx, '#a8784a', KONTUR, 5);
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.rect(-100 + k * 42, 540 - (k % 3) * 12, 34, 100 + (k % 3) * 12); boya(ctx, ['#c0504a', '#f2c14e', '#3e6fb0', '#5fa05a', '#e8e0d0', '#8a6ab0'][k], KONTUR, 4); }
  ctx.beginPath(); ctx.moveTo(180, 640); ctx.lineTo(170, 570); ctx.lineTo(260, 570); ctx.lineTo(250, 640); ctx.closePath(); boya(ctx, '#e8e0d0', KONTUR, 4);
  for (const [a, b] of [[-0.6, 1], [0, 1.3], [0.6, 1]]) { ctx.beginPath(); ctx.ellipse(215 + a * 50, 570 - 50 * b, 14, 50 * b, a, 0, Math.PI * 2); boya(ctx, '#5fa05a', KONTUR, 4); }
  // sıcak ışık (lamba)
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(540, 700, 40, 540, 700, 800); lg.addColorStop(0, 'rgba(255,200,130,0.22)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = lg; ctx.fillRect(-400, 0, 1900, 1700); ctx.restore();
  ctx.fillStyle = '#2e3440'; ctx.fillRect(-900, STD.zemin, W + 1800, 1200);
  // deri koltuk sırtı
  ctx.beginPath(); ctx.roundRect(320, 960, 440, 520, 70); boya(ctx, '#7a3e2a', KONTUR, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 6; for (const x of [430, 540, 650]) { ctx.beginPath(); ctx.moveTo(x, 1000); ctx.lineTo(x, 1420); ctx.stroke(); }
}
function studyoMasa(ctx, t) {
  // ayaklı mikrofon (masadan yükselen kol, siyah süngerli kapsül)
  tup(ctx, [[840, STD.masa], [840, 1220], [690, 1100]], 18, '#2a2a30', false);
  ctx.save(); ctx.translate(670, 1070); ctx.rotate(-0.35);
  ctx.beginPath(); ctx.roundRect(-46, -110, 92, 160, 40); boya(ctx, '#2e2e34', KONTUR, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-40, -90 + k * 22); ctx.lineTo(40, -90 + k * 22); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.rect(-900, STD.masa, W + 1800, 40); boya(ctx, '#8a5a3c', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-900, STD.masa + 40, W + 1800, 600); boya(ctx, '#6a4430', KONTUR, 7);
  // çay bardağı + defter
  ctx.beginPath(); ctx.ellipse(250, STD.masa - 4, 44, 12, 0, 0, Math.PI * 2); boya(ctx, '#f4f2ee', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(226, STD.masa - 12); ctx.bezierCurveTo(220, STD.masa - 40, 238, STD.masa - 50, 234, STD.masa - 70); ctx.lineTo(266, STD.masa - 70); ctx.bezierCurveTo(262, STD.masa - 50, 280, STD.masa - 40, 274, STD.masa - 12); ctx.closePath(); boya(ctx, '#c0502a', KONTUR, 4);
  ctx.beginPath(); ctx.rect(330, STD.masa - 16, 180, 16); boya(ctx, '#f2c14e', KONTUR, 4);
}

// ---------------------------------------------------------------- çarşı (gündüz): vitrinli dükkânlar, tenteler, kaldırım, ağaçlar
const CRS = { zemin: 1640 };
function vitrin(ctx, x, w, renk, tente, ad, t, isik = 0) {
  ctx.beginPath(); ctx.rect(x, 560, w, 1080); boya(ctx, renk, KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x + 30, 590, w - 60, 90, 14); boya(ctx, '#fff6e6', KONTUR, 5); yaziKonturlu(ctx, ad, x + w / 2, 636, 46, '#3a2a22', 0);
  ctx.beginPath(); ctx.moveTo(x - 20, 700); ctx.lineTo(x + w + 20, 700); ctx.lineTo(x + w, 800); ctx.lineTo(x, 800); ctx.closePath(); boya(ctx, tente, KONTUR, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 6; k += 2) { const a = x + k * w / 6, b = a + w / 6; ctx.beginPath(); ctx.moveTo(a, 700); ctx.lineTo(b, 700); ctx.lineTo(b, 800); ctx.lineTo(a, 800); ctx.closePath(); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(x - 20, 700); ctx.lineTo(x + w + 20, 700); ctx.lineTo(x + w, 800); ctx.lineTo(x, 800); ctx.closePath(); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.rect(x + 30, 840, w - 60, 520); boya(ctx, renkKar('#cfe6f2', '#fff0c0', isik), KONTUR, 6);
  if (isik > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,220,140,${0.25 * isik})`; ctx.fillRect(x + 30, 840, w - 60, 520); ctx.restore(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + 70, 900); ctx.lineTo(x + 160, 990); ctx.stroke();
}
function carsi(ctx, t, isik = 0) {
  const g = ctx.createLinearGradient(0, -700, 0, 700); g.addColorStop(0, '#8ccaf0'); g.addColorStop(1, '#e0f2fa'); ctx.fillStyle = g; ctx.fillRect(-900, -700, W + 1800, 1400);
  ctx.save(); ctx.globalAlpha = 0.85; bulutSeritleri(ctx, t, [[-100, 200, 300], [700, 120, 240]], '#ffffff'); ctx.restore();
  vitrin(ctx, -620, 520, '#f0d8c8', '#d8505e', 'BUTİK', t, isik);
  vitrin(ctx, -40, 520, '#d8e4c8', '#4a8aa8', 'ÇANTA', t, isik);
  vitrin(ctx, 540, 520, '#e8d8f0', '#e8a23a', 'AYAKKABI', t, isik);
  vitrin(ctx, 1120, 520, '#f4e4c0', '#6aa85a', 'KOZMETİK', t, isik);
  // vitrin içi: askıdaki elbise, çanta, ayakkabı (sade şekiller)
  ctx.beginPath(); ctx.moveTo(-400, 960); ctx.lineTo(-320, 960); ctx.lineTo(-280, 1200); ctx.lineTo(-440, 1200); ctx.closePath(); boya(ctx, '#e86470', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(120, 1060, 200, 150, 20); boya(ctx, '#c88a4a', KONTUR, 5); ctx.beginPath(); ctx.arc(220, 1060, 60, Math.PI, 0); ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.stroke();
  for (const x of [700, 860]) { ctx.beginPath(); ctx.moveTo(x, 1200); ctx.lineTo(x, 1140); ctx.quadraticCurveTo(x + 40, 1150, x + 110, 1190); ctx.lineTo(x + 110, 1200); ctx.closePath(); boya(ctx, '#3e6fb0', KONTUR, 5); }
  // kaldırım + yol
  ctx.fillStyle = '#d8d0c4'; ctx.fillRect(-900, CRS.zemin - 20, W + 1800, 1400);
  ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.lineWidth = 4; for (let x = -880; x < W + 900; x += 160) { ctx.beginPath(); ctx.moveTo(x, CRS.zemin - 20); ctx.lineTo(x - 80, 2600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-900, CRS.zemin - 20); ctx.lineTo(W + 900, CRS.zemin - 20); boya(ctx, null, KONTUR, 6);
}

// ---------------------------------------------------------------- dükkân içi: raflar, tezgâh (önde), yazar kasa
const DKN = { zemin: 1660, tezgah: 1300 };
function dukkan(ctx, t) {
  ctx.fillStyle = '#f4e8d8'; ctx.fillRect(-900, -700, W + 1800, 3200);
  for (let r = 0; r < 3; r++) {
    ctx.beginPath(); ctx.rect(-300, 560 + r * 200, 1680, 20); boya(ctx, '#a8784a', KONTUR, 5);
    for (let k = 0; k < 14; k++) { const x = -280 + k * 120, h = 90 + (k * 37 + r * 13) % 60; ctx.beginPath(); ctx.roundRect(x, 560 + r * 200 - h, 90, h, 10); boya(ctx, ['#e86470', '#4a8aa8', '#f2c14e', '#6aa85a', '#8a6ab0', '#e8a23a'][(k + r) % 6], KONTUR, 4); }
  }
  ctx.fillStyle = '#c8b8a0'; ctx.fillRect(-900, DKN.zemin, W + 1800, 1200);
  ctx.beginPath(); ctx.moveTo(-900, DKN.zemin); ctx.lineTo(W + 900, DKN.zemin); boya(ctx, null, KONTUR, 6);
}
function tezgah(ctx, t) {
  ctx.beginPath(); ctx.rect(380, DKN.tezgah, 900, 40); boya(ctx, '#d8c8a8', KONTUR, 7);
  ctx.beginPath(); ctx.rect(400, DKN.tezgah + 40, 860, 500); boya(ctx, '#b88a5a', KONTUR, 7);
  // yazar kasa
  ctx.beginPath(); ctx.moveTo(760, DKN.tezgah); ctx.lineTo(780, DKN.tezgah - 150); ctx.lineTo(1000, DKN.tezgah - 150); ctx.lineTo(1020, DKN.tezgah); ctx.closePath(); boya(ctx, '#5a6478', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(820, DKN.tezgah - 240, 140, 80, 10); boya(ctx, '#2a2a30', KONTUR, 5);
  ctx.fillStyle = '#7ef0a8'; ctx.font = `800 40px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('999,90', 890, DKN.tezgah - 198);
  tup(ctx, [[890, DKN.tezgah - 160], [890, DKN.tezgah - 150]], 20, '#3a3e48');
  for (let k = 0; k < 9; k++) daire(ctx, 810 + (k % 3) * 40 + Math.floor(k / 3) * 8, DKN.tezgah - 120 + Math.floor(k / 3) * 30, 10, '#e8e4da', 3);
}

// ---------------------------------------------------------------- park yolu (keyifli gezinti)
const PRK = { zemin: 1640 };
function park(ctx, t) {
  const g = ctx.createLinearGradient(0, -700, 0, 900); g.addColorStop(0, '#8ccaf0'); g.addColorStop(1, '#e8f6f0'); ctx.fillStyle = g; ctx.fillRect(-900, -700, W + 1800, 1700);
  daire(ctx, 880, 300, 80, '#ffe7a0', 0);
  ctx.beginPath(); ctx.moveTo(-900, 960); ctx.quadraticCurveTo(200, 800, 600, 940); ctx.quadraticCurveTo(900, 860, W + 900, 960); ctx.lineTo(W + 900, 2600); ctx.lineTo(-900, 2600); ctx.closePath(); boya(ctx, '#8ec47a', KONTUR, 6);
  for (const [x, s] of [[-120, 1.0], [320, 0.8], [1180, 1.1]]) {
    tup(ctx, [[x, 1240], [x, 1240 - 260 * s]], 40 * s, '#7a5a3c');
    const sw = Math.sin(t * 0.9 + x) * 5;
    daireKumesi(ctx, [[x + sw, 1240 - 330 * s, 120 * s], [x - 100 * s + sw, 1240 - 270 * s, 84 * s], [x + 100 * s + sw, 1240 - 280 * s, 88 * s]], '#5a9a4e', 6);
  }
  // çiçek tarhı
  for (let k = 0; k < 12; k++) daire(ctx, -300 + k * 130, 1300 + (k % 2) * 20, 14, ['#e5383b', '#f2c14e', '#f27a9b'][k % 3], 3);
  ctx.fillStyle = '#e8d6b0'; ctx.beginPath(); ctx.moveTo(-900, 1420); ctx.lineTo(W + 900, 1420); ctx.lineTo(W + 900, 2600); ctx.lineTo(-900, 2600); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-900, 1420); ctx.lineTo(W + 900, 1420); boya(ctx, null, KONTUR, 6);
}

// ---------------------------------------------------------------- evin salonu (gün batımı): pencere, kanepe, sağda giriş kapısı
const EVS = { zemin: 1620, oturak: 1330, kapiX: 940 };
function evSalonu(ctx, t) {
  ctx.fillStyle = '#efdcc0'; ctx.fillRect(-900, -700, W + 1800, 3200);
  ctx.fillStyle = 'rgba(200,150,110,0.16)'; for (let x = -880; x < W + 900; x += 110) ctx.fillRect(x, -700, 46, EVS.zemin + 700);
  ctx.beginPath(); ctx.rect(-900, EVS.zemin - 90, W + 1800, 90); boya(ctx, '#d8b48c', KONTUR, 5);
  ctx.beginPath(); ctx.rect(20, 470, 380, 420); boya(ctx, null, KONTUR, 7);
  const g = ctx.createLinearGradient(0, 470, 0, 890); g.addColorStop(0, '#7a8ac8'); g.addColorStop(1, '#f6b88a'); ctx.fillStyle = g; ctx.fillRect(24, 474, 372, 412);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(210, 470); ctx.lineTo(210, 890); ctx.moveTo(20, 680); ctx.lineTo(400, 680); ctx.stroke();
  for (const x of [-30, 360]) { ctx.beginPath(); ctx.roundRect(x, 440, 90, 500, 20); boya(ctx, '#7aa0b8', KONTUR, 6); }
  ctx.beginPath(); ctx.rect(-50, 428, 520, 22); boya(ctx, '#8a5a3a', KONTUR, 5);
  ctx.beginPath(); ctx.rect(500, 560, 200, 150); boya(ctx, '#8a5a3a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(516, 576, 168, 118); boya(ctx, '#f6e8c8', KONTUR, 3);
  ctx.fillStyle = '#e8a23a'; ctx.beginPath(); ctx.arc(600, 640, 28, 0, Math.PI * 2); ctx.fill();
  const kx = EVS.kapiX, kw = 230, kh = 600, kz = EVS.zemin;
  ctx.beginPath(); ctx.rect(kx - kw / 2 - 22, kz - kh - 22, kw + 44, kh + 22); boya(ctx, '#f6ece0', KONTUR, 6);
  ctx.beginPath(); ctx.rect(kx - kw / 2, kz - kh, kw, kh); boya(ctx, '#a8704a', KONTUR, 6);
  daire(ctx, kx + kw / 2 - 30, kz - kh * 0.48, 12, '#e8c060', 4);
  ctx.fillStyle = '#9a6e4e'; ctx.fillRect(-900, EVS.zemin, W + 1800, 1200);
  ctx.beginPath(); ctx.moveTo(-900, EVS.zemin); ctx.lineTo(W + 900, EVS.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(380, EVS.zemin + 110, 560, 80, 0, 0, Math.PI * 2); boya(ctx, '#4a8aa8', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(380, EVS.zemin + 110, 460, 54, 0, 0, Math.PI * 2); boya(ctx, null, '#e0b860', 6);
  ctx.beginPath(); ctx.roundRect(-20, 1000, 820, 340, 56); boya(ctx, '#c8785a', KONTUR, 7);
  for (const x of [120, 380, 640]) { ctx.beginPath(); ctx.roundRect(x - 110, 1040, 220, 250, 40); boya(ctx, '#d88a6a', rgba(KONTUR, 0.5), 4); }
}
function kanepeOnu(ctx) {
  ctx.beginPath(); ctx.roundRect(-40, EVS.oturak - 10, 860, 190, 40); boya(ctx, '#d88a6a', KONTUR, 7);
  for (const x of [-90, 760]) { ctx.beginPath(); ctx.roundRect(x, 1150, 110, 370, 44); boya(ctx, '#b86a4a', KONTUR, 7); }
  for (const x of [10, 770]) tup(ctx, [[x, 1520], [x, EVS.zemin + 10]], 16, '#5a3a28');
}

// ---------------------------------------------------------------- mahalle (uzaktan): kocanın evi, önünde yol, çeşme, sokak lambası; arkada çarşı
const MHL = { zemin: 1560 };
function mahalle(ctx, t, yol = 0, su = 0, lamba = 0) {
  const g = ctx.createLinearGradient(0, -700, 0, 1100); g.addColorStop(0, '#f0a878'); g.addColorStop(1, '#fbe0b8'); ctx.fillStyle = g; ctx.fillRect(-900, -700, W + 1800, 1800);
  daire(ctx, 200, 420, 90, '#fff0c0', 0);
  // arka plan: çarşı binaları (sağ)
  for (const [x, w, h, c] of [[640, 200, 520, '#e8c8b0'], [860, 180, 640, '#d8b8c8'], [1060, 220, 460, '#c8d8b8']]) { ctx.beginPath(); ctx.rect(x, MHL.zemin - 200 - h, w, h + 200); boya(ctx, c, KONTUR, 6); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.rect(x + 30 + (k % 2) * (w / 2 - 20), MHL.zemin - 140 - h + 40 + Math.floor(k / 2) * 120, 50, 70); boya(ctx, '#fff0c0', KONTUR, 4); } }
  // kocanın evi (sol)
  ctx.beginPath(); ctx.rect(-160, 1000, 520, 560); boya(ctx, '#f6eee0', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(-210, 1010); ctx.lineTo(100, 800); ctx.lineTo(410, 1010); ctx.closePath(); boya(ctx, '#b85a40', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-80, 1120, 150, 150); boya(ctx, renkKar('#bfe0f0', '#ffe7a0', lamba), KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(170, 1240, 130, 320, [60, 60, 0, 0]); boya(ctx, '#8a5a3c', KONTUR, 6);
  // çeşme (su): musluktan su akar
  ctx.beginPath(); ctx.rect(440, 1330, 110, 230); boya(ctx, '#c8c0b4', KONTUR, 6);
  tup(ctx, [[495, 1360], [545, 1360], [545, 1390]], 18, '#9aa0a8');
  if (su > 0.01) { ctx.save(); ctx.globalAlpha = su; ctx.strokeStyle = '#8fd3f4'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(545, 1400); ctx.lineTo(545, 1540); ctx.stroke(); for (let k = 0; k < 3; k++) { const u = (t * 1.5 + k / 3) % 1; damla(ctx, 545 + (k - 1) * 14, 1420 + u * 110, 0.5, '#8fd3f4', su * (1 - u)); } ctx.restore(); }
  // sokak lambası (elektrik)
  tup(ctx, [[600, MHL.zemin], [600, 1080], [660, 1050]], 14, '#4a4e58', false);
  ctx.beginPath(); ctx.moveTo(630, 1050); ctx.lineTo(700, 1050); ctx.lineTo(690, 1080); ctx.lineTo(640, 1080); ctx.closePath(); boya(ctx, renkKar('#8a8e96', '#ffe7a0', lamba), KONTUR, 5);
  if (lamba > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(665, 1080, 10, 665, 1080, 260); lg.addColorStop(0, `rgba(255,220,140,${0.5 * lamba})`); lg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = lg; ctx.fillRect(360, 800, 620, 620); ctx.restore(); }
  // yol: önce toprak, sonra asfalt + şerit (soldan sağa döşenir)
  ctx.fillStyle = '#c8a878'; ctx.fillRect(-900, MHL.zemin, W + 1800, 1400);
  ctx.beginPath(); ctx.moveTo(-900, MHL.zemin); ctx.lineTo(W + 900, MHL.zemin); boya(ctx, null, KONTUR, 6);
  if (yol > 0.01) {
    const x1 = kar(-900, W + 900, yol);
    ctx.fillStyle = '#4a4e58'; ctx.fillRect(-900, MHL.zemin + 60, x1 + 900, 260);
    ctx.fillStyle = '#ffffff'; for (let x = -880; x < x1 - 60; x += 160) ctx.fillRect(x, MHL.zemin + 180, 90, 18);
    ctx.beginPath(); ctx.rect(-900, MHL.zemin + 60, x1 + 900, 260); boya(ctx, null, KONTUR, 5);
  }
}

// ---------------------------------------------------------------- sahil (gün batımı): deniz, dalgalar, bank
const SHL = { zemin: 1620, oturak: 1400 };
function sahil(ctx, t) {
  const g = ctx.createLinearGradient(0, -700, 0, 1000); g.addColorStop(0, '#7a7ac8'); g.addColorStop(0.6, '#f4a07a'); g.addColorStop(1, '#fbd8a0'); ctx.fillStyle = g; ctx.fillRect(-900, -700, W + 1800, 1800);
  daire(ctx, 540, 880, 130, '#ffe2a0', 0);
  ctx.save(); ctx.globalAlpha = 0.7; bulutSeritleri(ctx, t, [[0, 300, 300], [760, 220, 260]], '#fff0e0'); ctx.restore();
  const dg = ctx.createLinearGradient(0, 900, 0, 1300); dg.addColorStop(0, '#4a7ab8'); dg.addColorStop(1, '#3a5a98'); ctx.fillStyle = dg; ctx.fillRect(-900, 900, W + 1800, 420);
  ctx.fillStyle = 'rgba(255,226,160,0.5)'; for (let k = 0; k < 6; k++) ctx.fillRect(470 - k * 6 + Math.sin(t * 1.2 + k) * 10, 920 + k * 40, 140 + k * 12, 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let r = 0; r < 4; r++) for (let k = -2; k < 9; k++) { const x = k * 160 + ((t * 30 + r * 50) % 160), y = 980 + r * 80; ctx.beginPath(); ctx.arc(x, y, 30, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-900, 900); ctx.lineTo(W + 900, 900); boya(ctx, null, KONTUR, 5);
  // korkuluk + kordon
  ctx.fillStyle = '#e8d4b0'; ctx.fillRect(-900, 1320, W + 1800, 1400);
  ctx.beginPath(); ctx.moveTo(-900, 1320); ctx.lineTo(W + 900, 1320); boya(ctx, null, KONTUR, 6);
  tup(ctx, [[-900, 1150], [W + 900, 1150]], 16, '#f4f2ee', false);
  for (let x = -840; x < W + 900; x += 180) tup(ctx, [[x, 1150], [x, 1320]], 14, '#f4f2ee', false);
  // bank arkalığı
  ctx.beginPath(); ctx.rect(120, 1160, 840, 40); boya(ctx, '#a8784a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(120, 1230, 840, 34); boya(ctx, '#a8784a', KONTUR, 6);
}
function bankOn(ctx) {
  ctx.beginPath(); ctx.roundRect(100, SHL.oturak - 10, 880, 54, 10); boya(ctx, '#b88a5a', KONTUR, 7);
  for (const x of [150, 930]) tup(ctx, [[x, SHL.oturak + 44], [x, SHL.zemin + 10]], 24, '#4a4e58');
}

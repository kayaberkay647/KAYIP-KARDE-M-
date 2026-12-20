// MÜLK ALLAH'IN — mahalle, AVM, mağaza, otopark, stand-up sahnesi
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

// ---------------------------------------------------------------- stand-up sahnesi: perde, spot, tabure
function standupSahne(ctx, t, renk = ['#5a1620', '#7a2430', '#3e0e16'], zemin = 1560) {
  ctx.fillStyle = renk[2]; ctx.fillRect(-700, -700, W + 1400, 2600);
  for (let x = -680; x < W + 700; x += 80) {
    const g = ctx.createLinearGradient(x, 0, x + 80, 0); g.addColorStop(0, renk[0]); g.addColorStop(0.45, renk[1]); g.addColorStop(1, renk[2]);
    ctx.fillStyle = g; ctx.fillRect(x, -700, 80, zemin + 700);
  }
  const sp = ctx.createRadialGradient(540, 950, 80, 540, 1000, 760); sp.addColorStop(0, 'rgba(255,235,200,0.30)'); sp.addColorStop(1, 'rgba(255,235,200,0)');
  ctx.fillStyle = sp; ctx.fillRect(-700, -700, W + 1400, 2600);
  // arkada tabure
  ctx.beginPath(); ctx.roundRect(840, zemin - 330, 190, 34, 10); boya(ctx, '#b88a5a', KONTUR, 6);
  for (const x of [860, 1010]) tup(ctx, [[x, zemin - 300], [x + (x < 900 ? -14 : 14), zemin]], 16, '#9a7048');
  ctx.beginPath(); ctx.moveTo(870, zemin - 140); ctx.lineTo(1000, zemin - 140); boya(ctx, null, '#9a7048', 10);
  ctx.fillStyle = '#2a2224'; ctx.fillRect(-700, zemin, W + 1400, 1200);
  ctx.strokeStyle = '#231c1e'; ctx.lineWidth = 5; for (let k = 1; k < 8; k++) { const y = zemin + 22 * k + 5 * k * k; ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, zemin); ctx.lineTo(W + 700, zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = 'rgba(255,235,200,0.10)'; ctx.beginPath(); ctx.ellipse(540, zemin + 200, 420, 80, 0, 0, Math.PI * 2); ctx.fill();
}
// elde tutulan mikrofon (kablolu)
const mikrofonEl = (c, el, R) => {
  c.save(); c.translate(el[0], el[1]); c.rotate(-0.08);
  c.strokeStyle = '#1a1a1e'; c.lineWidth = 0.07 * R; c.beginPath(); c.moveTo(0, 0.45 * R); c.quadraticCurveTo(0.1 * R, 3 * R, -0.3 * R, 6 * R); c.stroke();
  tup(c, [[0, 0.45 * R], [0, -0.75 * R]], 0.2 * R, '#2b2b30');
  c.beginPath(); c.ellipse(0, -0.98 * R, 0.27 * R, 0.3 * R, 0, 0, Math.PI * 2); boya(c, '#b9bdc4', KONTUR, LW * 0.8);
  c.save(); c.clip(); c.strokeStyle = 'rgba(70,70,80,0.45)'; c.lineWidth = 0.03 * R;
  for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 0.08 * R, -1.3 * R); c.lineTo(k * 0.08 * R, -0.66 * R); c.stroke(); c.beginPath(); c.moveTo(-0.3 * R, -0.98 * R + k * 0.08 * R); c.lineTo(0.3 * R, -0.98 * R + k * 0.08 * R); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-0.1 * R, -1.08 * R, 0.07 * R, 0.1 * R, -0.4, 0, Math.PI * 2); c.fill();
  c.restore();
  c.beginPath(); c.roundRect(-0.15 * R, -0.75 * R, 0.3 * R, 0.1 * R, 0.03 * R); boya(c, '#1f1f24', KONTUR, LW * 0.5);
  c.restore();
};
// ---------------------------------------------------------------- mahalle sokağı: sıcak renkli sıra evler, tente, çiçekli balkonlar, ışık zinciri, parke taşı
const MAH = { zemin: 1700 };
function mahalleSokak(ctx, t, kay = 0) {
  const g = ctx.createLinearGradient(0, -700, 0, 900); g.addColorStop(0, '#f2c48a'); g.addColorStop(1, '#f8dcb0');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, W + 1800, 2000);
  ctx.save(); ctx.translate(-kay, 0);
  const evler = [[-700, '#d98a6a', 820], [-300, '#e8b86a', 700], [80, '#c97a7a', 860], [470, '#e6a476', 740], [860, '#b8a070', 820], [1250, '#d98a6a', 700], [1640, '#e8b86a', 860]];
  for (const [x, renk, h] of evler) {
    const y0 = MAH.zemin - 380 - h;
    ctx.beginPath(); ctx.rect(x, y0, 390, h + 380); boya(ctx, renk, KONTUR, 6);
    ctx.beginPath(); ctx.moveTo(x - 20, y0); ctx.lineTo(x + 195, y0 - 90); ctx.lineTo(x + 410, y0); ctx.closePath(); boya(ctx, '#a8503a', KONTUR, 6);
    for (let yy = y0 + 60; yy < MAH.zemin - 520; yy += 210) for (const xx of [x + 55, x + 225]) {
      ctx.beginPath(); ctx.roundRect(xx, yy, 110, 140, [55, 55, 6, 6]); boya(ctx, '#fbe8b8', KONTUR, 5);
      ctx.beginPath(); ctx.moveTo(xx + 55, yy + 10); ctx.lineTo(xx + 55, yy + 140); ctx.moveTo(xx, yy + 70); ctx.lineTo(xx + 110, yy + 70); boya(ctx, null, KONTUR, 4);
      ctx.beginPath(); ctx.rect(xx - 10, yy + 140, 130, 22); boya(ctx, '#8a5a3a', KONTUR, 4);
      for (let k = 0; k < 4; k++) daire(ctx, xx + 8 + k * 32, yy + 136, 13, ['#e0506a', '#f0a030', '#e0506a', '#f4d040'][k], 3);
    }
  }
  // dükkân tentesi
  ctx.beginPath(); ctx.rect(80, MAH.zemin - 380, 390, 380); boya(ctx, '#f4e2c0', KONTUR, 6);
  for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(60 + k * 54, MAH.zemin - 470); ctx.lineTo(60 + (k + 1) * 54, MAH.zemin - 470); ctx.lineTo(60 + (k + 1) * 54, MAH.zemin - 400); ctx.quadraticCurveTo(60 + k * 54 + 27, MAH.zemin - 380, 60 + k * 54, MAH.zemin - 400); ctx.closePath(); boya(ctx, k % 2 ? '#fff2dc' : '#d8504a', KONTUR, 4); }
  ctx.restore();
  // ışık zinciri
  ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-700, 380); ctx.quadraticCurveTo(540, 560, 1780, 380); ctx.stroke();
  for (let k = 0; k < 26; k++) { const u = k / 25, x = kar(-700, 1780, u), y = 380 + 4 * u * (1 - u) * 90 * 2 - 0; daire(ctx, x, y + 12, 11, `rgba(255,230,150,${0.75 + 0.25 * Math.sin(t * 2 + k)})`, 3); }
  // kaldırım + parke
  ctx.fillStyle = '#c8a888'; ctx.fillRect(-900, MAH.zemin, W + 1800, 1200);
  ctx.strokeStyle = 'rgba(90,60,40,0.35)'; ctx.lineWidth = 4;
  for (let r = 0; r < 10; r++) for (let k = -12; k < 26; k++) { ctx.beginPath(); ctx.roundRect(k * 90 + (r % 2) * 45, MAH.zemin + 12 + r * 46, 82, 38, 10); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-900, MAH.zemin); ctx.lineTo(W + 900, MAH.zemin); boya(ctx, null, KONTUR, 6);
}
// yaprakları kıpırdamayan dal (ön planda, sol üst)
function durgunDal(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-300, -40); ctx.quadraticCurveTo(-60, 0, 180, 80); boya(ctx, null, '#6a4a2a', 22);
  for (let k = 0; k < 9; k++) {
    const u = k / 8, px = kar(-260, 160, u), py = kar(-34, 72, u) + (k % 2 ? 26 : -26);
    ctx.save(); ctx.translate(px, py); ctx.rotate((k % 2 ? 0.7 : -0.5));
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(34, -30, 80, 0); ctx.quadraticCurveTo(34, 30, 0, 0); boya(ctx, k % 3 ? '#7aa84a' : '#8ab85a', KONTUR, 4);
    ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(70, 0); boya(ctx, null, '#5a8a3a', 2.5);
    ctx.restore();
  }
  ctx.restore();
}
// ---------------------------------------------------------------- kenar mahalle AVM'si: mağaza vitrinleri, indirim afişleri, manken elbiseler, yürüyen merdiven
const AVM = { zemin: 1700 };
function avmIc(ctx, t, kay = 0) {
  ctx.fillStyle = '#efd8b4'; ctx.fillRect(-900, -900, W + 1800, 3000);
  ctx.fillStyle = '#e4c89e'; ctx.fillRect(-900, -900, W + 1800, 420);
  for (let k = -4; k < 12; k++) { ctx.beginPath(); ctx.roundRect(k * 260 - 60, -500, 180, 34, 17); boya(ctx, '#fff6dc', KONTUR, 4); }      // tavan ışıkları
  ctx.save(); ctx.translate(-kay, 0);
  const dukkan = [['GİYİM', '#c85a4a'], ['%70 İNDİRİM', '#d88a2a'], ['AYAKKABI', '#4a7a8a'], ['OUTLET', '#8a4a6a'], ['TAKI', '#5a8a5a'], ['GİYİM', '#c85a4a']];
  dukkan.forEach(([ad, renk], i) => {
    const x = -760 + i * 560, y0 = AVM.zemin - 1060;
    ctx.beginPath(); ctx.rect(x, y0, 520, 1060); boya(ctx, '#f8ecd4', KONTUR, 6);
    ctx.beginPath(); ctx.roundRect(x + 20, y0 + 20, 480, 120, 16); boya(ctx, renk, KONTUR, 6);
    yaziKonturlu(ctx, ad, x + 260, y0 + 82, ad.length > 8 ? 54 : 66, '#fff6e4', 0);
    ctx.beginPath(); ctx.rect(x + 30, y0 + 170, 460, 860); boya(ctx, '#d8eae6', KONTUR, 6);
    // vitrin mankenleri: renkli elbiseler
    for (let m = 0; m < 2; m++) {
      const mx = x + 140 + m * 230, my = y0 + 380, er = ['#e0607a', '#f0a040', '#5a9ac0', '#d85a8a'][(i + m) % 4];
      daire(ctx, mx, my - 120, 34, '#f4dcc0', 4);
      ctx.beginPath(); ctx.moveTo(mx - 50, my - 80); ctx.lineTo(mx + 50, my - 80); ctx.lineTo(mx + 100, my + 260); ctx.lineTo(mx - 100, my + 260); ctx.closePath(); boya(ctx, er, KONTUR, 5);
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let d = 0; d < 7; d++) { ctx.beginPath(); ctx.arc(mx - 50 + (d * 37) % 100, my - 20 + (d * 53) % 260, 9, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(mx, my + 260); ctx.lineTo(mx, my + 400); boya(ctx, null, KONTUR, 8);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(x + 60, y0 + 190); ctx.lineTo(x + 140, y0 + 190); ctx.lineTo(x + 60, y0 + 420); ctx.closePath(); ctx.fill();
  });
  ctx.restore();
  // ışık zinciri
  ctx.strokeStyle = '#6a4a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-700, 300); ctx.quadraticCurveTo(540, 440, 1780, 300); ctx.stroke();
  for (let k = 0; k < 26; k++) { const u = k / 25; daire(ctx, kar(-700, 1780, u), 312 + 4 * u * (1 - u) * 140, 10, `rgba(255,224,140,${0.7 + 0.3 * Math.sin(t * 2.4 + k)})`, 3); }
  // zemin: parlak karolar
  ctx.fillStyle = '#d8c4a4'; ctx.fillRect(-900, AVM.zemin, W + 1800, 1200);
  ctx.strokeStyle = 'rgba(120,90,60,0.3)'; ctx.lineWidth = 4;
  for (let k = -10; k < 22; k++) { ctx.beginPath(); ctx.moveTo(k * 120 - kay * 0.9, AVM.zemin); ctx.lineTo(k * 200 - 540 - kay * 1.2, AVM.zemin + 700); ctx.stroke(); }
  for (let r = 1; r < 8; r++) { ctx.beginPath(); ctx.moveTo(-900, AVM.zemin + r * r * 14); ctx.lineTo(W + 900, AVM.zemin + r * r * 14); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-900, AVM.zemin); ctx.lineTo(W + 900, AVM.zemin); boya(ctx, null, KONTUR, 6);
}
// mağaza içi: askılı elbise rafları, KASA tabelası
function magazaIc(ctx, t) {
  ctx.fillStyle = '#f2dcc0'; ctx.fillRect(-900, -900, W + 1800, 3000);
  for (let k = -6; k < 14; k++) { ctx.fillStyle = k % 2 ? 'rgba(200,140,110,0.18)' : 'rgba(255,255,255,0.12)'; ctx.fillRect(k * 120, -900, 60, 2600); }
  ctx.beginPath(); ctx.roundRect(260, 180, 560, 150, 20); boya(ctx, '#3a6a6a', KONTUR, 7);
  yaziKonturlu(ctx, 'KASA', 540, 258, 92, '#ffe8b0', 0);
  for (const [x0, y0] of [[-560, 620], [700, 620], [-180, 820], [1120, 820]]) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 520, y0); boya(ctx, null, '#8a8a90', 12);
    for (let k = 0; k < 9; k++) {
      const x = x0 + 30 + k * 56, er = ['#e0607a', '#5a9ac0', '#f0b040', '#7ab060', '#c070a0'][k % 5];
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x - 34, y0 + 40); ctx.lineTo(x - 30, y0 + 300); ctx.lineTo(x + 30, y0 + 300); ctx.lineTo(x + 34, y0 + 40); ctx.closePath(); boya(ctx, er, KONTUR, 4);
    }
  }
  ctx.beginPath(); ctx.roundRect(-300, 420, 300, 110, 16); boya(ctx, '#d8504a', KONTUR, 6); yaziKonturlu(ctx, '%50', -150, 478, 64, '#fff4e0', 0);
  ctx.beginPath(); ctx.roundRect(1080, 420, 300, 110, 16); boya(ctx, '#d88a2a', KONTUR, 6); yaziKonturlu(ctx, 'İNDİRİM', 1230, 478, 52, '#fff4e0', 0);
  ctx.fillStyle = '#c8aa88'; ctx.fillRect(-900, 1700, W + 1800, 1200);
  ctx.beginPath(); ctx.moveTo(-900, 1700); ctx.lineTo(W + 900, 1700); boya(ctx, null, KONTUR, 6);
}
// ---------------------------------------------------------------- otopark: beton kolonlar, sarı çizgiler, floresan
const OTP = { zemin: 1720 };
function otopark(ctx, t, kay = 0) {
  ctx.fillStyle = '#8a8478'; ctx.fillRect(-900, -900, W + 1800, 3000);
  ctx.fillStyle = '#6e695f'; ctx.fillRect(-900, -900, W + 1800, 560);
  for (let k = -4; k < 12; k++) { ctx.beginPath(); ctx.roundRect(k * 300 - 100 - kay * 0.3, -420, 220, 26, 13); boya(ctx, '#f8f4dc', KONTUR, 4); }
  ctx.save(); ctx.translate(-kay * 0.6, 0);
  for (let k = -3; k < 8; k++) {
    const x = k * 520;
    ctx.beginPath(); ctx.rect(x, -340, 150, OTP.zemin + 340); boya(ctx, '#a8a090', KONTUR, 6);
    ctx.fillStyle = '#e8c040'; ctx.fillRect(x, OTP.zemin - 260, 150, 50); ctx.fillStyle = '#2a2a2a'; for (let s = 0; s < 5; s++) { ctx.beginPath(); ctx.moveTo(x + s * 34, OTP.zemin - 210); ctx.lineTo(x + s * 34 + 22, OTP.zemin - 260); ctx.lineTo(x + s * 34 + 38, OTP.zemin - 260); ctx.lineTo(x + s * 34 + 16, OTP.zemin - 210); ctx.fill(); }
    ctx.beginPath(); ctx.rect(x, OTP.zemin - 260, 150, 50); boya(ctx, null, KONTUR, 4);
    daire(ctx, x + 75, 160, 50, '#3a6a9a', 5); yaziKonturlu(ctx, 'B2', x + 75, 162, 48, '#ffffff', 0);
  }
  ctx.restore();
  ctx.fillStyle = '#5e5a52'; ctx.fillRect(-900, OTP.zemin, W + 1800, 1200);
  ctx.strokeStyle = '#e8c040'; ctx.lineWidth = 12; for (let k = -6; k < 12; k++) { ctx.beginPath(); ctx.moveTo(k * 360 - kay, OTP.zemin + 40); ctx.lineTo(k * 360 - 180 - kay * 1.3, OTP.zemin + 600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-900, OTP.zemin); ctx.lineTo(W + 900, OTP.zemin); boya(ctx, null, KONTUR, 6);
}

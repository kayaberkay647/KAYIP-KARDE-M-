// KAFADAN KIRIK DOST — podcast odası, çay bahçesi, ofis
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
// ---------------------------------------------------------------- podcast odası: desenli duvar kâğıdı, çerçeveli resimler, abajur, kitaplık
const POD = { masa: 1480, oturak: 1560 };
function duvarKagidi(ctx, renk1, renk2, desen) {
  ctx.fillStyle = renk1; ctx.fillRect(-900, -900, W + 1800, 3200);
  for (let x = -900; x < W + 900; x += 120) { ctx.fillStyle = renk2; ctx.fillRect(x, -900, 40, 3200); }
  ctx.fillStyle = desen;
  for (let y = -800; y < 2000; y += 120) for (let x = -880 + ((y / 120) % 2) * 60; x < W + 900; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x + 12, y); ctx.lineTo(x, y + 16); ctx.lineTo(x - 12, y); ctx.closePath(); ctx.fill();
  }
}
function cerceve(ctx, x, y, w, h, renk, ic) {
  ctx.beginPath(); ctx.rect(x - w / 2 - 18, y - h / 2 - 18, w + 36, h + 36); boya(ctx, '#c8963a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); boya(ctx, renk, KONTUR, 5);
  if (ic) ic(ctx, x, y, w, h);
}
const manzaraIc = (c, x, y, w, h) => { c.fillStyle = '#9ac8d8'; c.fillRect(x - w / 2, y - h / 2, w, h * 0.55); c.fillStyle = '#7aa85a'; c.beginPath(); c.moveTo(x - w / 2, y + h / 2); c.lineTo(x - w / 2, y); c.quadraticCurveTo(x, y - h * 0.3, x + w / 2, y + h * 0.05); c.lineTo(x + w / 2, y + h / 2); c.fill(); daire(c, x + w * 0.25, y - h * 0.25, h * 0.1, '#ffe8a0'); };
const ciceklerIc = (c, x, y, w, h) => { c.beginPath(); c.ellipse(x, y + h * 0.3, w * 0.25, h * 0.12, 0, 0, 7); boya(c, '#5a8ac0', KONTUR, 4); for (let k = 0; k < 5; k++) daire(c, x - w * 0.25 + k * w * 0.12, y - h * 0.05 - (k % 2) * h * 0.12, w * 0.08, ['#e8506a', '#f0a030', '#e8506a', '#f4d040', '#e07ab0'][k], 4); };
function podcastOdasi(ctx, t) {
  duvarKagidi(ctx, '#d8c88a', '#d0be7e', 'rgba(150,120,60,0.28)');
  cerceve(ctx, 220, 430, 250, 190, '#9ac8d8', manzaraIc);
  cerceve(ctx, 860, 360, 190, 250, '#f4e8d0', ciceklerIc);
  cerceve(ctx, 640, 640, 150, 120, '#e8c8a0', manzaraIc);
  // kitaplık (sağ)
  ctx.beginPath(); ctx.rect(940, 700, 380, 900); boya(ctx, '#8a5a3a', KONTUR, 6);
  const rn = rastgele(4);
  for (let r = 0; r < 4; r++) {
    const y = 720 + r * 220; ctx.beginPath(); ctx.rect(940, y + 200, 380, 20); boya(ctx, '#6e4628', KONTUR, 4);
    let x = 960; while (x < 1290) { const w = 26 + rn() * 22, h = 120 + rn() * 60; ctx.beginPath(); ctx.rect(x, y + 200 - h, w, h); boya(ctx, ['#c85a4a', '#4a7a8a', '#d8a83a', '#6a8a4a', '#8a4a6a'][Math.floor(rn() * 5)], KONTUR, 3); x += w + 4; }
  }
  // abajur (sol)
  const g = ctx.createRadialGradient(130, 860, 20, 130, 860, 420); g.addColorStop(0, 'rgba(255,220,150,0.55)'); g.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = g; ctx.fillRect(-300, 440, 860, 860);
  ctx.beginPath(); ctx.moveTo(30, 940); ctx.lineTo(230, 940); ctx.lineTo(190, 760); ctx.lineTo(70, 760); ctx.closePath(); boya(ctx, '#f4d89a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(130, 940); ctx.lineTo(130, 1500); boya(ctx, null, '#5a3a2a', 12);
  ctx.fillStyle = '#7a4a30'; ctx.fillRect(-900, 1600, W + 1800, 1200);
}
// masa önü + stüdyo mikrofonu (kolda)
function podcastMasa(ctx, t) {
  ctx.beginPath(); ctx.rect(-200, POD.masa, 1480, 600); boya(ctx, '#7a4a2c', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-200, POD.masa, 1480, 36); boya(ctx, '#94603c', KONTUR, 6);
  for (let k = 0; k < 6; k++) { ctx.strokeStyle = 'rgba(60,30,15,0.3)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-200, POD.masa + 80 + k * 70); ctx.quadraticCurveTo(540, POD.masa + 60 + k * 74, 1280, POD.masa + 90 + k * 70); ctx.stroke(); }
  // çay bardağı
  ctx.beginPath(); ctx.moveTo(800, POD.masa - 120); ctx.quadraticCurveTo(780, POD.masa - 60, 806, POD.masa - 4); ctx.lineTo(854, POD.masa - 4); ctx.quadraticCurveTo(880, POD.masa - 60, 860, POD.masa - 120); ctx.closePath(); boya(ctx, 'rgba(190,80,30,0.85)', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(830, POD.masa, 60, 12, 0, 0, Math.PI * 2); boya(ctx, '#f4f0e8', KONTUR, 4);
}
function studyoMikrofon(ctx, x, y) {         // (x, y): mikrofon başı
  ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 40, y + 60); ctx.lineTo(x + 260, y - 120); ctx.lineTo(x + 420, y + 200); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x - 50, y - 90, 100, 190, 46); boya(ctx, '#3a3a40', KONTUR, 6);
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(160,160,170,0.5)'; ctx.lineWidth = 4; for (let k = -5; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x - 60, y + k * 18); ctx.lineTo(x + 60, y + k * 18); ctx.stroke(); } ctx.restore();
  ctx.beginPath(); ctx.roundRect(x - 58, y + 40, 116, 26, 8); boya(ctx, '#c8963a', KONTUR, 4);
}
// ---------------------------------------------------------------- akşam çay bahçesi: ışık zinciri, sıcak duvar, sarmaşık
const BAH = { zemin: 1700, masa: 1440 };
function cayBahcesi(ctx, t, kay = 0) {
  const g = ctx.createLinearGradient(0, -700, 0, 1600); g.addColorStop(0, '#3a3a5a'); g.addColorStop(0.5, '#8a5a5a'); g.addColorStop(1, '#d8925a');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, W + 1800, 3000);
  ctx.save(); ctx.translate(-kay, 0);
  ctx.beginPath(); ctx.rect(-900, 500, W + 2400, 1300); boya(ctx, '#c88a5a', KONTUR, 6);
  ctx.strokeStyle = 'rgba(90,50,30,0.3)'; ctx.lineWidth = 4;
  for (let r = 0; r < 14; r++) for (let k = -10; k < 30; k++) { ctx.beginPath(); ctx.rect(k * 120 + (r % 2) * 60 - 900, 520 + r * 70, 120, 70); ctx.stroke(); }
  for (const x of [-300, 300, 900, 1500]) {
    ctx.beginPath(); ctx.roundRect(x, 640, 260, 340, [130, 130, 8, 8]); boya(ctx, '#f8d890', KONTUR, 6);
    ctx.beginPath(); ctx.moveTo(x + 130, 650); ctx.lineTo(x + 130, 980); ctx.moveTo(x, 820); ctx.lineTo(x + 260, 820); boya(ctx, null, KONTUR, 5);
  }
  for (let k = -4; k < 22; k++) yaprakKumesi(ctx, k * 120 - 600, 520 + (k % 3) * 24, 0.5, '#5a8a4a', '#6e9e5a', k + 3);
  ctx.restore();
  ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = 4;
  for (const [y0, sag] of [[260, 120], [420, 90]]) {
    ctx.beginPath(); ctx.moveTo(-700, y0); ctx.quadraticCurveTo(540, y0 + sag * 2, 1780, y0); ctx.stroke();
    for (let k = 0; k < 24; k++) { const u = k / 23; daire(ctx, kar(-700, 1780, u), y0 + 4 * u * (1 - u) * sag + 14, 13, `rgba(255,226,140,${0.75 + 0.25 * Math.sin(t * 2.2 + k * 1.3)})`, 3); }
  }
  ctx.fillStyle = '#6a4a3a'; ctx.fillRect(-900, BAH.zemin, W + 1800, 1200);
}
// masa önü (kişilerin belinden aşağısını örter): örtü + çay bardakları
function bahceMasa(ctx, x0 = -200, x1 = 1280) {
  ctx.beginPath(); ctx.rect(x0, BAH.masa, x1 - x0, 700); boya(ctx, '#f0e2c4', KONTUR, 7);
  ctx.fillStyle = 'rgba(200,80,70,0.45)'; for (let x = x0; x < x1; x += 80) { ctx.fillRect(x, BAH.masa, 40, 700); } for (let y = BAH.masa; y < BAH.masa + 700; y += 80) ctx.fillRect(x0, y, x1 - x0, 40);
  ctx.beginPath(); ctx.rect(x0, BAH.masa, x1 - x0, 700); boya(ctx, null, KONTUR, 7);
  for (const x of [280, 540, 800]) {
    ctx.beginPath(); ctx.moveTo(x - 26, BAH.masa - 96); ctx.quadraticCurveTo(x - 40, BAH.masa - 48, x - 20, BAH.masa - 4); ctx.lineTo(x + 20, BAH.masa - 4); ctx.quadraticCurveTo(x + 40, BAH.masa - 48, x + 26, BAH.masa - 96); ctx.closePath(); boya(ctx, 'rgba(190,80,30,0.85)', KONTUR, 4);
    ctx.beginPath(); ctx.ellipse(x, BAH.masa, 46, 10, 0, 0, Math.PI * 2); boya(ctx, '#f4f0e8', KONTUR, 4);
  }
}
// ofis (planlı adam): düzenli raflar, dosyalar, takvim
function ofis(ctx, t) {
  duvarKagidi(ctx, '#c8d4c0', '#bfccb6', 'rgba(80,100,80,0.2)');
  for (const [x, y] of [[120, 520], [860, 520]]) {
    ctx.beginPath(); ctx.rect(x - 160, y, 320, 420); boya(ctx, '#a88a6a', KONTUR, 6);
    for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.rect(x - 160, y + 130 + r * 140, 320, 14); boya(ctx, '#8a6e50', KONTUR, 4); for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.rect(x - 140 + k * 50, y + 20 + r * 140, 40, 110); boya(ctx, ['#4a6a8a', '#4a6a8a', '#8a4a4a', '#4a6a8a', '#6a8a5a', '#4a6a8a'][k], KONTUR, 3); } }
  }
  ctx.beginPath(); ctx.rect(440, 300, 200, 220); boya(ctx, '#fff8e8', KONTUR, 6); ctx.fillStyle = '#c85a4a'; ctx.fillRect(443, 303, 194, 50);
  ctx.strokeStyle = 'rgba(60,60,60,0.4)'; ctx.lineWidth = 3; for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { ctx.strokeRect(456 + k * 34, 368 + r * 36, 30, 30); }
  ctx.fillStyle = '#7a8a7a'; ctx.fillRect(-900, 1700, W + 1800, 1200);
}

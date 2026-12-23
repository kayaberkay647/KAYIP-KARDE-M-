// ANNEM ŞAFİ (RETRO) — önden mekânlar: stand-up sahnesi, kafe, köy evi, köy, eski okul, iki dönem, sokak, tekke, salon, avlu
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
// ---------------------------------------------------------------- önden mekânlar (retro): stand-up sahnesi, kafe, köy evi, köy, eski okul, iki dönem, sokak, tekke, salon, avlu
function duvarKagidi(ctx, renk1, renk2, desen, ser = 120) {
  ctx.fillStyle = renk1; ctx.fillRect(-900, -900, W + 1800, 3200);
  for (let x = -900; x < W + 900; x += ser) { ctx.fillStyle = renk2; ctx.fillRect(x, -900, ser / 3, 3200); }
  ctx.fillStyle = desen;
  for (let y = -800; y < 2000; y += ser) for (let x = -880 + ((y / ser) % 2) * ser / 2; x < W + 900; x += ser) { ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + 10, y); ctx.lineTo(x, y + 14); ctx.lineTo(x - 10, y); ctx.closePath(); ctx.fill(); }
}
function cerceve(ctx, x, y, w, h, renk, ic) {
  ctx.beginPath(); ctx.rect(x - w / 2 - 18, y - h / 2 - 18, w + 36, h + 36); boya(ctx, '#c8963a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); boya(ctx, renk, KONTUR, 5);
  if (ic) ic(ctx, x, y, w, h);
}
const manzaraIc = (c, x, y, w, h) => { c.fillStyle = '#9ac8d8'; c.fillRect(x - w / 2, y - h / 2, w, h * 0.55); c.fillStyle = '#7aa85a'; c.beginPath(); c.moveTo(x - w / 2, y + h / 2); c.lineTo(x - w / 2, y); c.quadraticCurveTo(x, y - h * 0.3, x + w / 2, y + h * 0.05); c.lineTo(x + w / 2, y + h / 2); c.fill(); daire(c, x + w * 0.25, y - h * 0.25, h * 0.1, '#ffe8a0'); };
const kediIc = (c, x, y, w, h) => { kedi(c, x + w * 0.12, y + h * 0.38, w / 320, 0, '#e89a4a', 1, true); };
const ciceklerIc = (c, x, y, w, h) => { c.beginPath(); c.ellipse(x, y + h * 0.3, w * 0.25, h * 0.12, 0, 0, 7); boya(c, '#5a8ac0', KONTUR, 4); for (let k = 0; k < 5; k++) daire(c, x - w * 0.25 + k * w * 0.12, y - h * 0.05 - (k % 2) * h * 0.12, w * 0.08, ['#e8506a', '#f0a030', '#e8506a', '#f4d040', '#e07ab0'][k], 4); };
function pencere(ctx, x, y, w, h, ic, perde = '#f4ece0') {
  ctx.beginPath(); ctx.rect(x - w / 2 - 16, y - h / 2 - 16, w + 32, h + 32); boya(ctx, '#f4efe4', KONTUR, 6);
  ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip(); (ic || ((c) => { c.fillStyle = '#a8d4e8'; c.fillRect(x - w / 2, y - h / 2, w, h); }))(ctx, x, y, w, h); ctx.restore();
  ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x, y + h / 2); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineWidth = 8; ctx.strokeStyle = '#f4efe4'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = KONTUR; ctx.stroke();
  if (perde) for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sg * (w / 2 + 24), y - h / 2 - 30); ctx.lineTo(x + sg * (w / 2 - 50), y - h / 2 - 30); ctx.quadraticCurveTo(x + sg * (w / 2 - 20), y, x + sg * (w / 2 - 60), y + h / 2 + 20); ctx.lineTo(x + sg * (w / 2 + 24), y + h / 2 + 20); ctx.closePath(); boya(ctx, perde, KONTUR, 5); }
}
const sehirIc = (c, x, y, w, h) => { c.fillStyle = '#f4c8a0'; c.fillRect(x - w / 2, y - h / 2, w, h); for (let k = 0; k < 5; k++) { c.beginPath(); c.rect(x - w / 2 + k * w / 5 + 8, y - h * 0.1 - (k % 2) * 60, w / 5 - 14, h); boya(c, ['#c8a0b0', '#b0a8c8', '#d8b090', '#a8b8c8', '#c89a8a'][k], KONTUR, 3); for (let j = 0; j < 4; j++) { c.fillStyle = '#f4e4a0'; c.fillRect(x - w / 2 + k * w / 5 + 20, y - h * 0.02 - (k % 2) * 60 + j * 50, 14, 20); } } };
const bahceIc = (c, x, y, w, h) => { c.fillStyle = '#a8d4e8'; c.fillRect(x - w / 2, y - h / 2, w, h); c.fillStyle = '#7aa85a'; c.fillRect(x - w / 2, y + h * 0.15, w, h); daire(c, x - w * 0.2, y, h * 0.3, '#5a9a4a', 4); };
// ---------------------------------------------------------------- stand-up sahnesi
const SZ = 1760;
function sahneArka(ctx, t) {
  ctx.fillStyle = '#8e4232'; ctx.fillRect(-900, -900, W + 1800, 3200);
  for (let y = -900, r = 0; y < SZ; y += 70, r++) for (let x = -900 + (r % 2) * 70; x < W + 900; x += 140) { ctx.beginPath(); ctx.rect(x + 4, y + 4, 132, 62); boya(ctx, (x * 7 + y * 3) % 5 ? '#a44e3a' : '#96463a', 'rgba(60,24,14,0.55)', 4); }
  const g = ctx.createRadialGradient(540, 980, 40, 540, 980, 760); g.addColorStop(0, 'rgba(255,214,150,0.6)'); g.addColorStop(0.6, 'rgba(255,214,150,0.15)'); g.addColorStop(1, 'rgba(30,10,6,0.45)'); ctx.fillStyle = g; ctx.fillRect(-900, -900, W + 1800, 3200);
  // perde kenarları
  for (const sg of [-1, 1]) { const x0 = sg < 0 ? -900 : W + 900, x1 = sg < 0 ? -60 : W + 60; ctx.beginPath(); ctx.moveTo(x0, -900); ctx.lineTo(x1, -900); ctx.quadraticCurveTo(x1 - sg * 80, 600, x1 + sg * 20, SZ); ctx.lineTo(x0, SZ); ctx.closePath(); boya(ctx, '#7a1e26', KONTUR, 7); for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x1 + sg * k * 60, -900); ctx.quadraticCurveTo(x1 - sg * 60 + sg * k * 60, 600, x1 + sg * (20 + k * 60), SZ); ctx.strokeStyle = 'rgba(40,6,10,0.5)'; ctx.lineWidth = 8; ctx.stroke(); } }
  // tabure ve su şişesi
  ctx.beginPath(); ctx.ellipse(860, 1450, 110, 26, 0, 0, Math.PI * 2); boya(ctx, '#6a3a22', KONTUR, 6); for (const dx of [-80, 80]) { ctx.beginPath(); ctx.moveTo(860 + dx * 0.8, 1460); ctx.lineTo(860 + dx, SZ); ctx.strokeStyle = KONTUR; ctx.lineWidth = 18; ctx.stroke(); ctx.strokeStyle = '#6a3a22'; ctx.lineWidth = 9; ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(840, 1290, 44, 150, 12); boya(ctx, 'rgba(170,220,240,0.9)', KONTUR, 5);
  // sahne tahtası
  ctx.fillStyle = '#6e3e22'; ctx.fillRect(-900, SZ, W + 1800, 1400); ctx.strokeStyle = 'rgba(40,18,8,0.5)'; ctx.lineWidth = 5; for (let y = SZ + 50; y < SZ + 900; y += 70) { ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(W + 900, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-900, SZ); ctx.lineTo(W + 900, SZ); ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.stroke();
}
function seyirci(ctx, t, y0, gul = 1) {
  for (let k = 0; k < 6; k++) { const x = -60 + k * 240, s = Math.abs(Math.sin(t * 9 + k * 1.7)) * 16 * gul, h = 100 + (k % 3) * 16;
    ctx.beginPath(); ctx.ellipse(x, y0 + 170 - s * 0.3, 160, 130, 0, Math.PI, 0); ctx.lineTo(x + 160, y0 + 520); ctx.lineTo(x - 160, y0 + 520); ctx.closePath(); boya(ctx, '#3a2418', '#24140c', 6);
    daire(ctx, x, y0 - s, h, '#4a2e20', 6); }
}
// ---------------------------------------------------------------- kafe
const KF = { zemin: 1740, masa: 1440 };
function kafeArka(ctx, t) {
  duvarKagidi(ctx, '#e8dcbc', '#dccfae', 'rgba(60,120,110,0.35)');
  pencere(ctx, 300, 640, 360, 460, sehirIc, null);
  cerceve(ctx, 820, 520, 180, 220, '#f4e8d0', ciceklerIc);
  for (const x of [120, 560, 980]) { ctx.beginPath(); ctx.moveTo(x, -900); ctx.lineTo(x, 300); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 70, 380); ctx.quadraticCurveTo(x, 260, x + 70, 380); ctx.closePath(); boya(ctx, '#2f7a6a', KONTUR, 6); const g = ctx.createRadialGradient(x, 400, 5, x, 400, 200); g.addColorStop(0, 'rgba(255,220,140,0.6)'); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 200, 380, 400, 300); daire(ctx, x, 390, 18, '#ffe090', 4); }
  ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-900, 1100, W + 1800, 1400); ctx.strokeStyle = 'rgba(40,20,10,0.4)'; ctx.lineWidth = 5; for (let x = -900; x < W + 900; x += 90) { ctx.beginPath(); ctx.moveTo(x, 1100); ctx.lineTo(x, 2500); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(-900, 1080, W + 1800, 30); boya(ctx, '#6e4428', KONTUR, 6);
}
function kafeMasa(ctx, y = KF.masa) { ctx.beginPath(); ctx.roundRect(-200, y, W + 400, 70, 14); boya(ctx, '#b07848', KONTUR, 7); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-180, y + 10, W + 360, 12); ctx.fillStyle = '#7a4a2a'; ctx.fillRect(-200, y + 70, W + 400, 900); }
// ---------------------------------------------------------------- köy evi: badanalı duvar, dantelli perde, sedir, soba
const KE = { oturak: 1500, sofra: 1560 };
function koyEviArka(ctx, t) {
  ctx.fillStyle = '#efe4c8'; ctx.fillRect(-900, -900, W + 1800, 3200);
  ctx.fillStyle = 'rgba(160,130,90,0.12)'; for (let k = 0; k < 40; k++) { const r = rastgele(k); ctx.beginPath(); ctx.ellipse(r() * 1800 - 300, r() * 1600 - 200, 60 + r() * 80, 30 + r() * 40, r() * 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.rect(-900, 1020, W + 1800, 40); boya(ctx, '#8a5a3a', KONTUR, 6);
  pencere(ctx, 540, 560, 360, 380, bahceIc, '#fbf6ea');
  for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(540 - 220 + k * 55, 360, 26, 0, Math.PI); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.stroke(); }
  cerceve(ctx, 140, 520, 170, 130, '#9ac8d8', manzaraIc);
  // duvar saati
  daire(ctx, 930, 430, 80, '#f4ecd8', 7); ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(930, 430); ctx.lineTo(930, 380); ctx.moveTo(930, 430); ctx.lineTo(965, 445); ctx.stroke();
  // sedir: kilim desenli minderler
  ctx.beginPath(); ctx.rect(-900, 1060, W + 1800, 380); boya(ctx, '#a8343e', KONTUR, 7);
  for (let x = -900; x < W + 900; x += 160) { ctx.beginPath(); ctx.moveTo(x + 80, 1110); ctx.lineTo(x + 130, 1200); ctx.lineTo(x + 80, 1290); ctx.lineTo(x + 30, 1200); ctx.closePath(); boya(ctx, '#e8b84a', KONTUR, 4); daire(ctx, x + 80, 1200, 16, '#2f6a6a', 3); }
  ctx.beginPath(); ctx.rect(-900, 1440, W + 1800, 90); boya(ctx, '#c8504a', KONTUR, 7);
  ctx.fillStyle = '#9a6a42'; ctx.fillRect(-900, 1530, W + 1800, 1400);
}
function sofra(ctx, x, y, w = 760) { ctx.beginPath(); ctx.ellipse(x, y, w / 2, 70, 0, 0, Math.PI * 2); boya(ctx, '#c8945a', KONTUR, 7); ctx.beginPath(); ctx.rect(x - w / 2 + 30, y, w - 60, 90); boya(ctx, '#a87a44', KONTUR, 6); ctx.beginPath(); ctx.ellipse(x, y, w / 2 - 30, 52, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 5; ctx.stroke(); }
// ---------------------------------------------------------------- dantelli masa + duvar kâğıdı (terazi çekimi)
function teraziArka(ctx, t) {
  duvarKagidi(ctx, '#b8c8a0', '#adbe94', 'rgba(90,110,60,0.35)');
  cerceve(ctx, 220, 420, 200, 240, '#f4e8d0', ciceklerIc); cerceve(ctx, 860, 460, 220, 170, '#9ac8d8', manzaraIc);
  ctx.beginPath(); ctx.rect(-900, 1500, W + 1800, 1400); boya(ctx, '#7a4a2a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-200, 1440); ctx.lineTo(W + 200, 1440); ctx.lineTo(W + 200, 1600); for (let x = W + 200; x > -200; x -= 60) ctx.quadraticCurveTo(x - 30, 1650, x - 60, 1600); ctx.closePath(); boya(ctx, '#f8f2e4', KONTUR, 6);
  for (let x = -170; x < W + 200; x += 60) daire(ctx, x, 1615, 7, '#d8a0a0', 0);
}
// ---------------------------------------------------------------- 1940'lar: sütunlu eski üniversite binası + eski fotoğraf
function eskiOkul(ctx, t) {
  ctx.fillStyle = '#c8d8e0'; ctx.fillRect(-900, -900, W + 1800, 3200);
  ctx.beginPath(); ctx.moveTo(-100, 640); ctx.lineTo(540, 360); ctx.lineTo(1180, 640); ctx.closePath(); boya(ctx, '#e8e0cc', KONTUR, 8);
  ctx.beginPath(); ctx.rect(-100, 640, 1280, 70); boya(ctx, '#d8d0bc', KONTUR, 8);
  ctx.beginPath(); ctx.rect(-100, 710, 1280, 700); boya(ctx, '#efe8d6', KONTUR, 8);
  for (let k = 0; k < 6; k++) { const x = 30 + k * 205; ctx.beginPath(); ctx.rect(x, 730, 90, 660); boya(ctx, '#f8f4e8', KONTUR, 6); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 6; for (const d of [22, 45, 68]) { ctx.beginPath(); ctx.moveTo(x + d, 740); ctx.lineTo(x + d, 1380); ctx.stroke(); } }
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.rect(-100 - k * 30, 1410 + k * 50, 1280 + k * 60, 50); boya(ctx, '#d8d0bc', KONTUR, 6); }
  ctx.fillStyle = '#b8b0a0'; ctx.fillRect(-900, 1610, W + 1800, 2000);
}
function sepya(ctx, a = 0.35) { ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(170,120,60,${a * 2})`; ctx.fillRect(-900, -900, W + 1800, 3200); ctx.restore(); ctx.save(); ctx.fillStyle = `rgba(150,110,60,${a * 0.35})`; ctx.fillRect(-900, -900, W + 1800, 3200); ctx.restore(); }
// eski fotoğraf kenarı (tırtıklı krem çerçeve) — ekran koordinatında
function eskiFotoKenar(ctx) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(80, 300); for (let x = 80; x < W - 80; x += 40) ctx.quadraticCurveTo(x + 20, 284, x + 40, 300); for (let y = 300; y < H - 300; y += 40) ctx.quadraticCurveTo(W - 64, y + 20, W - 80, y + 40); for (let x = W - 80; x > 80; x -= 40) ctx.quadraticCurveTo(x - 20, H - 284, x - 40, H - 300); for (let y = H - 300; y > 300; y -= 40) ctx.quadraticCurveTo(64, y - 20, 80, y - 40); ctx.closePath(); ctx.fillStyle = '#efe2c4'; ctx.fill('evenodd'); ctx.strokeStyle = 'rgba(90,60,30,0.6)'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
// ---------------------------------------------------------------- köy (dış): gökyüzü, tepeler, önden evler, toprak yol
const KD_Z = 1780;
function evOn(ctx, x, y, w, h, duvar, cati) { ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); boya(ctx, duvar, KONTUR, 7); ctx.beginPath(); ctx.moveTo(x - w / 2 - 40, y - h); ctx.lineTo(x, y - h - w * 0.42); ctx.lineTo(x + w / 2 + 40, y - h); ctx.closePath(); boya(ctx, cati, KONTUR, 7); ctx.beginPath(); ctx.rect(x - w * 0.12, y - h * 0.55, w * 0.24, h * 0.55); boya(ctx, '#7a4a2a', KONTUR, 6); for (const sg of [-1, 1]) { ctx.beginPath(); ctx.rect(x + sg * w * 0.3 - w * 0.09, y - h * 0.75, w * 0.18, h * 0.24); boya(ctx, '#a8d4e8', KONTUR, 5); } }
function koyDis(ctx, t) {
  ctx.fillStyle = '#a8d8ec'; ctx.fillRect(-900, -900, W + 1800, 3200);
  for (let k = 0; k < 3; k++) { const x = ((t * 18 + k * 520) % 1700) - 400, y = 260 + k * 90; ctx.beginPath(); ctx.ellipse(x, y, 120, 44, 0, 0, Math.PI * 2); ctx.ellipse(x + 80, y - 26, 80, 44, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-900, 1000); ctx.quadraticCurveTo(-100, 640, 500, 900); ctx.quadraticCurveTo(900, 680, 1900, 920); ctx.lineTo(1900, 2600); ctx.lineTo(-900, 2600); ctx.closePath(); boya(ctx, '#8ab86a', KONTUR, 6);
  evOn(ctx, 130, 1300, 300, 260, '#efe2c4', '#b8503a'); evOn(ctx, 960, 1250, 260, 230, '#e8d4b0', '#a8483a');
  for (const [x, y, s] of [[480, 1180, 0.9], [1150, 1320, 1.1], [-150, 1280, 1.0]]) { ctx.beginPath(); ctx.rect(x - 16, y - 200 * s, 32, 200 * s); boya(ctx, '#7a5a3a', KONTUR, 5); daire(ctx, x, y - 260 * s, 110 * s, '#5a9a4a', 6); }
  ctx.fillStyle = '#a8c87a'; ctx.fillRect(-900, 1300, W + 1800, 2000);
  ctx.beginPath(); ctx.rect(-900, 1520, W + 1800, 420); boya(ctx, '#d8b888', KONTUR, 6);
  for (let k = 0; k < 14; k++) { const r = rastgele(k + 3); ctx.beginPath(); ctx.ellipse(r() * 2000 - 400, 1560 + r() * 360, 22, 10, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(120,90,50,0.35)'; ctx.fill(); }
}
function dolmus(ctx, x, y, renk = '#f0c850') {
  ctx.beginPath(); ctx.roundRect(x - 420, y - 470, 840, 420, 50); boya(ctx, renk, KONTUR, 8);
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.roundRect(x - 380 + k * 180, y - 430, 150, 150, 14); boya(ctx, '#a8d8f0', KONTUR, 6); }
  ctx.fillStyle = '#3a3a40'; ctx.fillRect(x - 420, y - 230, 840, 20);
  for (const dx of [-260, 260]) { daire(ctx, x + dx, y - 40, 78, '#3a3a40', 7); daire(ctx, x + dx, y - 40, 30, '#c8c8d0', 5); }
}
// ---------------------------------------------------------------- iki dönem (bölünmüş ekran)
function ikiDonem(ctx, t) {
  ctx.fillStyle = '#c8a070'; ctx.fillRect(-900, -900, 1440, 3200); ctx.fillStyle = '#b88e60'; for (let x = -900; x < 540; x += 100) ctx.fillRect(x, -900, 34, 3200);
  cerceve(ctx, 220, 560, 160, 200, '#d8c8a0', (c, x, y, w, h) => { daire(c, x, y - 20, 40, '#c8a888', 3); c.beginPath(); c.ellipse(x, y + 80, 60, 50, 0, Math.PI, 0); c.fillStyle = '#5a4a3a'; c.fill(); });
  ctx.fillStyle = '#d4eaf0'; ctx.fillRect(540, -900, 1500, 3200);
  cerceve(ctx, 860, 540, 180, 180, '#f8f4ec', (c, x, y, w, h) => { for (let k = 0; k < 3; k++) { c.beginPath(); c.rect(x - 60 + k * 44, y - 50 + k * 20, 34, 100 - k * 20); boya(c, ['#e8506a', '#f4c430', '#3aa0c8'][k], KONTUR, 3); } });
  ctx.fillStyle = '#8a6440'; ctx.fillRect(-900, 1600, 1440, 1400); ctx.fillStyle = '#d8d8d4'; ctx.fillRect(540, 1600, 1500, 1400);
  ctx.fillStyle = KONTUR; ctx.fillRect(532, -900, 16, 3200);
}
// ---------------------------------------------------------------- şehir sokağı (önden): vitrinler, kaldırım
function sokak(ctx, t, kay = 0) {
  ctx.fillStyle = '#a8d8ec'; ctx.fillRect(-900, -900, W + 1800, 3200);
  const o = -(t * kay * 120) % 400;
  for (let k = -3; k < 6; k++) { const x = o + k * 400; const r = ['#e8c8a0', '#c8d8e8', '#e8b0a8', '#d0e0c0'][(k + 12) % 4];
    ctx.beginPath(); ctx.rect(x, 300, 400, 1100); boya(ctx, r, KONTUR, 7);
    for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.rect(x + 60, 380 + j * 220, 110, 150); boya(ctx, '#a8d8f0', KONTUR, 5); ctx.beginPath(); ctx.rect(x + 230, 380 + j * 220, 110, 150); boya(ctx, '#a8d8f0', KONTUR, 5); }
    ctx.beginPath(); ctx.rect(x + 40, 1100, 320, 300); boya(ctx, '#5a6a7a', KONTUR, 6); ctx.beginPath(); ctx.rect(x + 20, 1040, 360, 60); boya(ctx, ['#d84a3a', '#3a7ab0', '#e8a03a', '#5aa06a'][(k + 12) % 4], KONTUR, 6);
    for (let s = 0; s < 6; s++) { ctx.fillStyle = s % 2 ? '#f8f4ec' : 'rgba(0,0,0,0)'; ctx.fillRect(x + 20 + s * 60, 1040, 60, 60); } }
  ctx.beginPath(); ctx.rect(-900, 1400, W + 1800, 420); boya(ctx, '#c8c0b4', KONTUR, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 5; for (let x = o - 900; x < W + 900; x += 160) { ctx.beginPath(); ctx.moveTo(x, 1400); ctx.lineTo(x - 60, 1820); ctx.stroke(); }
  ctx.fillStyle = '#5a5a66'; ctx.fillRect(-900, 1820, W + 1800, 1400);
}
// ---------------------------------------------------------------- tekke (önden): taş duvar, ahşap kapı, küçük kubbe, servi
function tekkeOn(ctx, t) {
  ctx.fillStyle = '#a8d8ec'; ctx.fillRect(-900, -900, W + 1800, 3200);
  ctx.beginPath(); ctx.ellipse(540, 560, 260, 230, 0, Math.PI, 0); boya(ctx, '#9aa8b0', KONTUR, 8); ctx.beginPath(); ctx.moveTo(540, 330); ctx.lineTo(540, 250); ctx.strokeStyle = KONTUR; ctx.lineWidth = 10; ctx.stroke(); daire(ctx, 540, 245, 18, '#d8a83a', 5);
  ctx.beginPath(); ctx.rect(120, 560, 840, 1160); boya(ctx, '#e0d0b0', KONTUR, 8);
  for (let y = 600; y < 1700; y += 80) for (let x = 120 + ((y / 80) % 2) * 60; x < 960; x += 120) { ctx.strokeStyle = 'rgba(120,90,60,0.35)'; ctx.lineWidth = 4; ctx.strokeRect(x, y, Math.min(120, 960 - x), 80); }
  ctx.beginPath(); ctx.moveTo(380, 1720); ctx.lineTo(380, 1180); ctx.quadraticCurveTo(540, 1040, 700, 1180); ctx.lineTo(700, 1720); ctx.closePath(); boya(ctx, '#7a4a2a', KONTUR, 8);
  ctx.strokeStyle = 'rgba(40,20,10,0.5)'; ctx.lineWidth = 6; for (let x = 420; x < 700; x += 55) { ctx.beginPath(); ctx.moveTo(x, 1150); ctx.lineTo(x, 1720); ctx.stroke(); }
  daire(ctx, 660, 1450, 14, '#d8a83a', 4);
  for (const x of [230, 850]) { ctx.beginPath(); ctx.roundRect(x - 60, 760, 120, 180, [60, 60, 0, 0]); boya(ctx, '#3a5a6a', KONTUR, 6); ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, 760); ctx.lineTo(x, 940); ctx.moveTo(x - 60, 850); ctx.lineTo(x + 60, 850); ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(330, 880, 420, 100, 16); boya(ctx, '#2e5a3a', KONTUR, 6);
  for (const x of [-30, 1110]) { ctx.beginPath(); ctx.ellipse(x, 1100, 70, 520, 0, 0, Math.PI * 2); boya(ctx, '#3a6a3a', KONTUR, 6); }
  ctx.fillStyle = '#c8c0b0'; ctx.fillRect(-900, 1720, W + 1800, 1400); ctx.beginPath(); ctx.moveTo(-900, 1720); ctx.lineTo(W + 900, 1720); ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.stroke();
}
// ---------------------------------------------------------------- salon: pembe duvar kâğıdı, kedi tabloları, abajur, bordo kanepe
const SL = { oturak: 1500 };
function salonArka(ctx, t) {
  duvarKagidi(ctx, '#ecd0c4', '#e4c6b8', 'rgba(160,80,80,0.3)');
  pencere(ctx, 540, 560, 320, 360, sehirIc);
  cerceve(ctx, 150, 470, 170, 140, '#f4e8d0', kediIc); cerceve(ctx, 930, 520, 150, 190, '#cfe0e8', kediIc);
  const g = ctx.createRadialGradient(990, 900, 20, 990, 900, 400); g.addColorStop(0, 'rgba(255,220,150,0.55)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(590, 500, 800, 800);
  ctx.beginPath(); ctx.moveTo(900, 960); ctx.lineTo(1080, 960); ctx.lineTo(1040, 800); ctx.lineTo(940, 800); ctx.closePath(); boya(ctx, '#f4d89a', KONTUR, 6);
  ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-900, 1560, W + 1800, 1400);
}
function kanepeArka(ctx, x, y, w) { ctx.beginPath(); ctx.roundRect(x - w / 2, y - 430, w, 470, 50); boya(ctx, '#a8434a', KONTUR, 7); ctx.strokeStyle = 'rgba(60,10,14,0.35)'; ctx.lineWidth = 6; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + k * w / 3, y - 400); ctx.lineTo(x - w / 2 + k * w / 3, y); ctx.stroke(); } for (const k of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + k * (w / 2 - 40) - 70, y - 220, 140, 300, 40); boya(ctx, '#923840', KONTUR, 7); } }
function kanepeOn(ctx, x, y, w) { ctx.beginPath(); ctx.roundRect(x - w / 2 + 60, y - 10, w - 120, 110, 28); boya(ctx, '#b84e54', KONTUR, 7); for (const sx of [x - w / 2 + 90, x + w / 2 - 110]) { ctx.beginPath(); ctx.rect(sx, y + 100, 20, 70); boya(ctx, '#3a2418', KONTUR, 5); } }
// ---------------------------------------------------------------- avlu (dış): bahçe duvarı, kapalı kapı, saksılar, arnavut kaldırımı
function avluArka(ctx, t) {
  ctx.fillStyle = '#a8d8ec'; ctx.fillRect(-900, -900, W + 1800, 3200);
  ctx.beginPath(); ctx.rect(-900, 300, W + 1800, 1200); boya(ctx, '#ead8b4', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-900, 280, W + 1800, 50); boya(ctx, '#b8503a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(640, 700, 300, 800); boya(ctx, '#2f6a6a', KONTUR, 8); ctx.beginPath(); ctx.rect(670, 740, 240, 320); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeRect(670, 1100, 240, 360); daire(ctx, 900, 1120, 14, '#d8a83a', 4);
  pencere(ctx, 220, 760, 240, 260, (c, x, y, w, h) => { c.fillStyle = '#f4d8a0'; c.fillRect(x - w / 2, y - h / 2, w, h); }, '#fbf6ea');
  for (const x of [80, 400, 1010]) { ctx.beginPath(); ctx.moveTo(x - 60, 1380); ctx.lineTo(x + 60, 1380); ctx.lineTo(x + 45, 1500); ctx.lineTo(x - 45, 1500); ctx.closePath(); boya(ctx, '#c86a4a', KONTUR, 6); daire(ctx, x, 1340, 60, '#5a9a4a', 5); for (let k = 0; k < 3; k++) daire(ctx, x - 30 + k * 30, 1310 + (k % 2) * 20, 12, '#e84a6a', 3); }
  ctx.fillStyle = '#b8b0a4'; ctx.fillRect(-900, 1500, W + 1800, 1400);
  for (let y = 1520; y < 2300; y += 60) for (let x = -900 + ((y / 60) % 2) * 45; x < W + 900; x += 90) { ctx.beginPath(); ctx.ellipse(x, y, 40, 24, 0, 0, Math.PI * 2); ctx.fillStyle = (x + y) % 3 ? '#c8c0b4' : '#beb6a8'; ctx.fill(); ctx.strokeStyle = 'rgba(60,40,30,0.35)'; ctx.lineWidth = 4; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-900, 1500); ctx.lineTo(W + 900, 1500); ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.stroke();
}

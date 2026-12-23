// ANNEM ŞAFİ — stand-up sahnesi, kafe, köy evi, köy, eski üniversite, sokak, tekke, avlu, salon (izometrik)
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
// ---------------------------------------------------------------- stand-up sahnesi: tuğla duvar, sıcak spot ışığı; önde seyirci silüetleri
function izoSahne(ctx, t) {
  ctx.fillStyle = '#14121e'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, 540, 360, 1300, 1300, 1200, '#6a4a3a', '#5e4234', '#b0583e', '#a85238', 130);
  for (let Z = 0; Z < 1200; Z += 70) for (let Y = (Z / 70) % 2 ? 0 : 60; Y < 1300; Y += 120) duvarSol(ctx, 540, 360, 1300 - Y, 1200 - Z, c => { c.strokeStyle = 'rgba(60,20,10,0.5)'; c.lineWidth = 5; c.strokeRect(0, 0, 120, 70); });
  for (let Z = 0; Z < 1200; Z += 70) for (let X = (Z / 70) % 2 ? 0 : 60; X < 1300; X += 120) duvarSag(ctx, 540, 360, X, 1200 - Z, c => { c.strokeStyle = 'rgba(60,20,10,0.5)'; c.lineWidth = 5; c.strokeRect(0, 0, 120, 70); });
  // duvar lambası
  { const [x, y] = izo(540, 360, 900, 0, 760); ctx.beginPath(); ctx.moveTo(x, y - 120); ctx.lineTo(x, y); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.stroke(); const g = ctx.createRadialGradient(x, y + 30, 5, x, y + 30, 200); g.addColorStop(0, 'rgba(255,200,100,0.6)'); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.fillRect(x - 200, y - 170, 400, 400); daire(ctx, x, y + 30, 26, '#ffd070', 5); }
  const [x, y] = izo(540, 360, 650, 650, 0); const g = ctx.createRadialGradient(x, y, 20, x, y, 520); g.addColorStop(0, 'rgba(255,240,180,0.5)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 520, 300, 0, 0, Math.PI * 2); ctx.fill();
}
// ön sırada gülen seyirci (silüet): gul 0..1 sallanma şiddeti
function seyirci(ctx, t, y0, gul = 1) {
  for (let k = 0; k < 7; k++) { const x = -40 + k * 190, s = Math.sin(t * 9 + k * 1.7) * 14 * gul, h = 80 + (k % 3) * 18;
    ctx.beginPath(); ctx.ellipse(x, y0 + 120 + s * 0.4, 130, 110, 0, Math.PI, 0); ctx.lineTo(x + 130, y0 + 400); ctx.lineTo(x - 130, y0 + 400); ctx.closePath(); boya(ctx, '#1e1a2a', '#0e0c16', 6);
    daire(ctx, x, y0 - h * 0.2 + s, h * 0.9, '#2a2436', 6); }
}
// ---------------------------------------------------------------- kafe (izometrik): pencere, sarkan lambalar
function izoKafe(ctx, t) {
  ctx.fillStyle = '#2a2440'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, 540, 470, 1800, 1800, 1000, '#c8a07a', '#bc946e', '#e8d0b0', '#f0dcc0', 120);
  izoDuvarSag(ctx, 540, 470, 180, 260, 700, 480, '#a8d8f0');
  for (const X of [300, 650, 1000]) { const [x, y] = izo(540, 470, X, 300, 820); ctx.beginPath(); ctx.moveTo(x, y - 300); ctx.lineTo(x, y); ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 50, y + 40); ctx.lineTo(x, y); ctx.lineTo(x + 50, y + 40); ctx.closePath(); boya(ctx, '#2e5a4a', KONTUR, 5); daire(ctx, x, y + 46, 14, '#ffd070', 3); }
  izoDuvarSol(ctx, 540, 470, 300, 560, 280, 200, '#d87a4a');
}
function masa(ctx, x, y, w = 560) { ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 50, 12); boya(ctx, '#8a5a3a', KONTUR, 7); ctx.beginPath(); ctx.rect(x - 22, y + 50, 44, 320); boya(ctx, '#3a3a44', KONTUR, 6); }
// ---------------------------------------------------------------- köy evi (iç): yer sofrası, minderler, soba, pencere
function izoKoyEv(ctx, t, x0 = 540, y0 = 470) {
  ctx.fillStyle = '#2a2030'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, x0, y0, 1800, 1800, 1000, '#b88a5a', '#ac7e4e', '#efe2c4', '#f4e8cc', 120);
  izoDuvarSag(ctx, x0, y0, 420, 380, 300, 300, '#a8d0e8');
  izoDuvarSol(ctx, x0, y0, 360, 520, 300, 120, '#c84a3a');
  const P = (a, b) => izo(x0, y0, a, b); ctx.beginPath(); [P(240, 340), P(1080, 340), P(1080, 1100), P(240, 1100)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#a83a3a', KONTUR, 6);
  ctx.beginPath(); [P(320, 420), P(1000, 420), P(1000, 1020), P(320, 1020)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#d8a040', KONTUR, 5);
  izoKutu(ctx, x0, y0, 1000, 70, 0, 140, 140, 260, '#5a5a64', '#44444c', '#4c4c56');
}
// önden yer sofrası (yuvarlak, alçak)
function sofra(ctx, x, y, w = 620) { ctx.beginPath(); ctx.ellipse(x, y, w / 2, 70, 0, 0, Math.PI * 2); boya(ctx, '#c8945a', KONTUR, 7); ctx.beginPath(); ctx.rect(x - w / 2 + 30, y, w - 60, 70); boya(ctx, '#a87a44', KONTUR, 6); ctx.beginPath(); ctx.ellipse(x, y, w / 2 - 30, 52, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 5; ctx.stroke(); }
// ---------------------------------------------------------------- köy (dış): tepeler, evler, toprak yol
function koyDis(ctx, t) {
  ctx.fillStyle = '#9ad0f0'; ctx.fillRect(-900, -900, W + 1800, 3200);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; const x = ((t * 20 + k * 470) % 1600) - 300; ctx.fillRect(x, 200 + k * 80, 220, 40); ctx.fillRect(x + 40, 160 + k * 80, 120, 40); }
  ctx.beginPath(); ctx.moveTo(-600, 900); ctx.lineTo(0, 640); ctx.lineTo(500, 800); ctx.lineTo(950, 600); ctx.lineTo(1700, 820); ctx.lineTo(1700, 2200); ctx.lineTo(-600, 2200); ctx.closePath(); boya(ctx, '#8ab86a', KONTUR, 6);
  izoEvcik(ctx, 540, 820, -360, 120, 0.8, '#efe2c4', '#b8503a'); izoEvcik(ctx, 540, 820, 380, -320, 0.75, '#e8d4b0', '#a8483a');
  ctx.fillStyle = '#a8c87a'; ctx.fillRect(-900, 1180, W + 1800, 2000);
  ctx.beginPath(); ctx.rect(-900, 1480, W + 1800, 260); boya(ctx, '#d8b888', KONTUR, 6);
  for (const [x, y, s] of [[60, 1200, 1.0], [1030, 1210, 1.1]]) { ctx.beginPath(); ctx.rect(x - 16, y - 200 * s, 32, 200 * s); boya(ctx, '#7a5a3a', KONTUR, 5); daire(ctx, x, y - 260 * s, 110 * s, '#5a9a4a', 6); }
}
// yandan dolmuş
function dolmus(ctx, x, y, renk = '#f0d050') {
  ctx.beginPath(); ctx.roundRect(x - 420, y - 470, 840, 420, 50); boya(ctx, renk, KONTUR, 8);
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.roundRect(x - 380 + k * 180, y - 430, 150, 150, 14); boya(ctx, '#a8d8f0', KONTUR, 6); }
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(x - 420, y - 230, 840, 20);
  for (const dx of [-260, 260]) { daire(ctx, x + dx, y - 40, 78, '#2a2a30', 7); daire(ctx, x + dx, y - 40, 30, '#b8b8c0', 5); }
}
// ---------------------------------------------------------------- 1940'lar: sütunlu eski üniversite binası (önden)
function eskiOkul(ctx, t) {
  ctx.fillStyle = '#c8d8e0'; ctx.fillRect(-900, -900, W + 1800, 3200);
  ctx.beginPath(); ctx.moveTo(-100, 640); ctx.lineTo(540, 360); ctx.lineTo(1180, 640); ctx.closePath(); boya(ctx, '#e8e0cc', KONTUR, 8);
  ctx.beginPath(); ctx.rect(-100, 640, 1280, 70); boya(ctx, '#d8d0bc', KONTUR, 8);
  ctx.beginPath(); ctx.rect(-100, 710, 1280, 700); boya(ctx, '#efe8d6', KONTUR, 8);
  for (let k = 0; k < 6; k++) { const x = 30 + k * 205; ctx.beginPath(); ctx.rect(x, 730, 90, 660); boya(ctx, '#f8f4e8', KONTUR, 6); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 6; for (const d of [22, 45, 68]) { ctx.beginPath(); ctx.moveTo(x + d, 740); ctx.lineTo(x + d, 1380); ctx.stroke(); } }
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.rect(-100 - k * 30, 1410 + k * 50, 1280 + k * 60, 50); boya(ctx, '#d8d0bc', KONTUR, 6); }
  ctx.fillStyle = '#b8b0a0'; ctx.fillRect(-900, 1610, W + 1800, 2000);
}
// sepya (eski fotoğraf) tonu
function sepya(ctx, a = 0.35) { ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(170,120,60,${a * 2})`; ctx.fillRect(-900, -900, W + 1800, 3200); ctx.restore(); ctx.save(); ctx.fillStyle = `rgba(150,110,60,${a * 0.35})`; ctx.fillRect(-900, -900, W + 1800, 3200); ctx.restore(); }
// ---------------------------------------------------------------- şehir sokağı (önden): vitrinler, kaldırım
function sokak(ctx, t, kay = 0) {
  ctx.fillStyle = '#9ad0f0'; ctx.fillRect(-900, -900, W + 1800, 3200);
  const o = -(t * kay * 120) % 400;
  for (let k = -2; k < 6; k++) { const x = o + k * 400; const r = ['#e8c8a0', '#c8d8e8', '#e8b0a8', '#d0e0c0'][(k + 8) % 4];
    ctx.beginPath(); ctx.rect(x, 300, 400, 1100); boya(ctx, r, KONTUR, 7);
    for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.rect(x + 60, 380 + j * 220, 110, 150); boya(ctx, '#a8d8f0', KONTUR, 5); ctx.beginPath(); ctx.rect(x + 230, 380 + j * 220, 110, 150); boya(ctx, '#a8d8f0', KONTUR, 5); }
    ctx.beginPath(); ctx.rect(x + 40, 1100, 320, 300); boya(ctx, '#5a6a7a', KONTUR, 6); ctx.beginPath(); ctx.rect(x + 20, 1040, 360, 60); boya(ctx, ['#d84a3a', '#3a7ab0', '#e8a03a', '#5aa06a'][(k + 8) % 4], KONTUR, 6); }
  ctx.beginPath(); ctx.rect(-900, 1400, W + 1800, 400); boya(ctx, '#c8c0b4', KONTUR, 6);
  ctx.fillStyle = '#5a5a66'; ctx.fillRect(-900, 1800, W + 1800, 1400);
}
// ---------------------------------------------------------------- küçük tekke binası (izometrik) — kapısına "KAPALI" levhası asılır
function tekkeBina(ctx, t, kapali) {
  ctx.fillStyle = '#9ad0f0'; ctx.fillRect(-900, -900, W + 1800, 3200);
  ctx.fillStyle = '#a8c87a'; ctx.fillRect(-900, 1100, W + 1800, 2000);
  izoKutu(ctx, 540, 760, 0, 0, 0, 620, 520, 520, '#efe2c4', '#e0d0b0', '#d8c8a8');
  izoCati(ctx, 540, 760, -20, -20, 520, 660, 560, 220, '#b8503a', '#98402e');
  // kapı ve pencere (sol yüz, Y=520)
  const yuz = (X, Z, w, h, r) => { const P = (a, b) => izo(540, 760, X + a, 520, Z + b); ctx.beginPath(); [P(0, 0), P(w, 0), P(w, h), P(0, h)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, r, KONTUR, 6); };
  yuz(110, 0, 170, 300, kapali ? '#6a4a32' : '#3a2a22'); yuz(380, 170, 150, 150, '#a8d8f0');
  yuz(90, 360, 460, 100, '#2e6a4a');
}
// ---------------------------------------------------------------- avlu (izometrik): taş zemin, duvar, kapı, saksılar
function izoAvlu(ctx, t) {
  ctx.fillStyle = '#9ad0f0'; ctx.fillRect(-900, -900, W + 1800, 3200); ctx.fillStyle = '#a8c87a'; ctx.fillRect(-900, 1200, W + 1800, 2400);
  izoOda(ctx, 540, 520, 1800, 1800, 420, '#c8c0b0', '#bcb4a4', '#e8d8b8', '#efe0c0', 120);
  izoDuvarSag(ctx, 540, 520, 400, 0, 240, 360, '#6a4a32');
  for (const X of [140, 760]) { izoKutu(ctx, 540, 520, X, 40, 0, 90, 90, 90, '#c86a4a', '#a8543a', '#b85e42'); const [x, y] = izo(540, 520, X + 45, 85, 90); daire(ctx, x, y - 40, 50, '#5a9a4a', 5); daire(ctx, x - 20, y - 70, 10, '#e84a6a', 0); }
}
// ---------------------------------------------------------------- salon: kanepe (önden)
function izoSalon(ctx, t) {
  ctx.fillStyle = '#2a2440'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, 540, 520, 1800, 1800, 1000, '#d8c0a0', '#ccb494', '#e0e4ec', '#eceff4', 120);
  izoDuvarSag(ctx, 540, 520, 360, 380, 380, 360, '#a8d8f0');
  izoDuvarSol(ctx, 540, 520, 300, 520, 260, 200, '#e8a0a8');
  const P = (a, b) => izo(540, 520, a, b); ctx.beginPath(); [P(250, 350), P(950, 350), P(950, 1000), P(250, 1000)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#6a8ab0', KONTUR, 6);
}
function kanepeArka(ctx, x, y, w) { ctx.beginPath(); ctx.roundRect(x - w / 2, y - 430, w, 470, 50); boya(ctx, '#e8b84a', KONTUR, 7); for (const k of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + k * (w / 2 - 40) - 70, y - 220, 140, 300, 40); boya(ctx, '#d0a03a', KONTUR, 7); } }
function kanepeOn(ctx, x, y, w) { ctx.beginPath(); ctx.roundRect(x - w / 2 + 60, y - 10, w - 120, 110, 28); boya(ctx, '#f0c45a', KONTUR, 7); for (const sx of [x - w / 2 + 90, x + w / 2 - 110]) { ctx.beginPath(); ctx.rect(sx, y + 100, 20, 70); boya(ctx, '#2a2a30', KONTUR, 5); } }

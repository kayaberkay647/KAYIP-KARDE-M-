// İMAMIN SENESİ — izometrik stüdyo, cami, köy, köy kahvesi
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
// ---------------------------------------------------------------- duvar yüzeyine çizim (yerel u: duvar boyunca köşeye doğru, v: aşağı)
function duvarSol(ctx, x0, y0, Y, Z, fn) { const [x, y] = izo(x0, y0, 0, Y, Z); ctx.save(); ctx.transform(IZ.c, -IZ.s, 0, 1, x, y); fn(ctx); ctx.restore(); }
function duvarSag(ctx, x0, y0, X, Z, fn) { const [x, y] = izo(x0, y0, X, 0, Z); ctx.save(); ctx.transform(IZ.c, IZ.s, 0, 1, x, y); fn(ctx); ctx.restore(); }
// ---------------------------------------------------------------- podcast stüdyosu (özgün: mavi-mor akustik paneller)
function izoStudyo(ctx, t) {
  ctx.fillStyle = '#1a1628'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, 540, 420, 1200, 1200, 1100, '#5a4a6a', '#504060', '#3a3a6a', '#2e2e5a', 120);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    duvarSag(ctx, 540, 420, 120 + i * 260, 900 - j * 260, c => { c.beginPath(); c.rect(0, 0, 220, 220); boya(c, (i + j) % 2 ? '#5a4a9a' : '#e0a040', KONTUR, 6); });
    duvarSol(ctx, 540, 420, 1100 - i * 260, 900 - j * 260, c => { c.beginPath(); c.rect(0, 0, 220, 220); boya(c, (i + j) % 2 ? '#e0a040' : '#5a4a9a', KONTUR, 6); });
  }
  duvarSag(ctx, 540, 420, 700, 1040, c => { c.beginPath(); c.roundRect(0, 0, 300, 90, 20); boya(c, '#d84a4a', KONTUR, 6); c.font = `700 54px ${PF}`; c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ON AIR', 150, 48); });
}
function studyoMasa(ctx) {
  izoKutu(ctx, 540, 420, 520, 820, 0, 620, 300, 300, '#3a3448', '#2a2436', '#322c40');
  const [x, y] = izo(540, 420, 760, 880, 300);    // mikrofon
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 30, y - 200); ctx.lineTo(x - 140, y - 260); ctx.stroke(); ctx.strokeStyle = '#5a5a66'; ctx.lineWidth = 7; ctx.stroke();
  ctx.save(); ctx.translate(x - 150, y - 270); ctx.rotate(-0.6); ctx.beginPath(); ctx.roundRect(-34, -70, 68, 140, 34); boya(ctx, '#2a2a30', KONTUR, 7); ctx.strokeStyle = '#5a5a66'; ctx.lineWidth = 4; for (let k = -50; k <= 50; k += 16) { ctx.beginPath(); ctx.moveTo(-26, k); ctx.lineTo(26, k); ctx.stroke(); } ctx.restore();
}
// ---------------------------------------------------------------- cami (iç): yeşil halı, saf çizgileri, mihrap, avize
const CX = 540, CY = 470;
function izoCami(ctx, t) {
  ctx.fillStyle = '#1a2030'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, CX, CY, 1300, 1300, 1100, '#3a7a5a', '#367254', '#efe6d2', '#e6dcc4', 130);
  ctx.strokeStyle = '#c8b060'; ctx.lineWidth = 6;
  for (let X = 230; X < 1300; X += 230) { const a = izo(CX, CY, X, 0), b = izo(CX, CY, X, 1300); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  // mihrap (sol duvar)
  duvarSol(ctx, CX, CY, 860, 560, c => {
    c.beginPath(); c.moveTo(0, 560); c.lineTo(0, 160); c.quadraticCurveTo(0, -40, 180, -80); c.quadraticCurveTo(360, -40, 360, 160); c.lineTo(360, 560); c.closePath(); boya(c, '#2e6a8a', KONTUR, 8);
    c.beginPath(); c.moveTo(50, 560); c.lineTo(50, 190); c.quadraticCurveTo(50, 20, 180, -10); c.quadraticCurveTo(310, 20, 310, 190); c.lineTo(310, 560); c.closePath(); boya(c, '#e0c060', KONTUR, 6);
    c.beginPath(); c.moveTo(90, 560); c.lineTo(90, 210); c.quadraticCurveTo(90, 70, 180, 40); c.quadraticCurveTo(270, 70, 270, 210); c.lineTo(270, 560); c.closePath(); boya(c, '#3a7a9a', KONTUR, 6);
  });
  // kemerli pencereler (sağ duvar)
  for (const X of [200, 560, 920]) duvarSag(ctx, CX, CY, X, 760, c => { c.beginPath(); c.moveTo(0, 360); c.lineTo(0, 110); c.quadraticCurveTo(0, 0, 110, -20); c.quadraticCurveTo(220, 0, 220, 110); c.lineTo(220, 360); c.closePath(); boya(c, '#8ac8f0', KONTUR, 7); c.strokeStyle = KONTUR; c.lineWidth = 5; c.beginPath(); c.moveTo(110, -20); c.lineTo(110, 360); c.moveTo(0, 180); c.lineTo(220, 180); c.stroke(); });
  // avize
  const [ax, ay] = izo(CX, CY, 650, 650, 760); ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ax, ay - 400); ctx.lineTo(ax, ay); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(ax, ay, 220, 70, 0, 0, Math.PI * 2); ctx.strokeStyle = KONTUR; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = '#e0c060'; ctx.lineWidth = 7; ctx.stroke();
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; daire(ctx, ax + Math.cos(a) * 220, ay + Math.sin(a) * 70 - 14, 14, '#fff0a0', 4); }
}
// ---------------------------------------------------------------- köy: toprak yol, evler, minare
function izoCati(ctx, x0, y0, X, Y, Z, w, d, h, renk, renk2) {
  const P = (a, b, c) => izo(x0, y0, X + a, Y + b, Z + c), yol = pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
  yol([P(0, d, 0), P(w, d, 0), P(w, d / 2, h), P(0, d / 2, h)]); boya(ctx, renk, KONTUR, 6);
  yol([P(w, 0, 0), P(w, d, 0), P(w, d / 2, h)]); boya(ctx, renk2, KONTUR, 6);
}
function izoEvcik(ctx, x0, y0, X, Y, s = 1, duvar = '#f0e4c8', cati = '#c8503a') {
  izoKutu(ctx, x0, y0, X, Y, 0, 260 * s, 220 * s, 200 * s, duvar, '#e0d0b0', '#d8c8a8');
  izoCati(ctx, x0, y0, X - 10, Y - 10, 200 * s, 280 * s, 240 * s, 110 * s, cati, '#a8402e');
  const P = (a, b) => izo(x0, y0, X + a * s, Y + 220 * s, b * s); ctx.beginPath(); [P(100, 0), P(160, 0), P(160, 110), P(100, 110)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#8a5a3a', KONTUR, 5);
}
function minare(ctx, x0, y0, X, Y, s = 1) {
  izoKutu(ctx, x0, y0, X, Y, 0, 70 * s, 70 * s, 620 * s, '#f4f0e8', '#e4dccc', '#d8d0c0');
  izoKutu(ctx, x0, y0, X - 15 * s, Y - 15 * s, 460 * s, 100 * s, 100 * s, 22 * s, '#e8e0d0', '#d0c8b8', '#c8c0b0');
  const [x, y] = izo(x0, y0, X + 35 * s, Y + 35 * s, 620 * s); ctx.beginPath(); ctx.moveTo(x - 48 * s, y + 8); ctx.lineTo(x, y - 170 * s); ctx.lineTo(x + 48 * s, y + 8); ctx.closePath(); boya(ctx, '#4a8a6a', KONTUR, 6);
}
function izoKoy(ctx, t, yesil = '#8ac06a') {
  ctx.fillStyle = '#9ad0f4'; ctx.fillRect(-900, -900, W + 1800, 3200);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = '#ffffff'; const x = ((t * 26 + k * 430) % 1500) - 300; ctx.fillRect(x, 160 + k * 80, 180, 36); ctx.fillRect(x + 36, 124 + k * 80, 100, 36); }
  izoOda(ctx, 540, 380, 1500, 1500, 0, yesil, yesil, '#000', '#000', 150);
  { const P = (X, Y) => izo(540, 380, X, Y, 0); ctx.beginPath(); [P(560, 0), P(820, 0), P(820, 1500), P(560, 1500)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#d8b884', null, 0); }
  minare(ctx, 540, 380, 200, 220, 1.1);
  izoEvcik(ctx, 540, 380, 120, 500, 1.1); izoEvcik(ctx, 540, 380, 940, 160, 1.0, '#f4ecd8', '#b84a3a'); izoEvcik(ctx, 540, 380, 980, 560, 1.1, '#e8dcc0', '#c86040');
  for (const [X, Y] of [[380, 860], [1100, 980]]) { const [x, y] = izo(540, 380, X, Y, 0); ctx.beginPath(); ctx.rect(x - 12, y - 120, 24, 120); boya(ctx, '#8a5a3a', KONTUR, 5); for (const [dx, dy, r] of [[0, -200, 90], [-60, -150, 64], [60, -150, 64]]) daire(ctx, x + dx, y + dy, r, '#5a9a4a', 6); }
}
// ---------------------------------------------------------------- köy kahvesi: ahşap duvar, masalar, semaver, çay
const KX = 540, KY = 480;
function izoKahve(ctx, t) {
  ctx.fillStyle = '#20182a'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, KX, KY, 1200, 1200, 1000, '#b8946a', '#ac8a60', '#c89a6a', '#d8aa78', 120);
  ctx.strokeStyle = 'rgba(80,40,20,0.35)'; ctx.lineWidth = 5;
  for (let Z = 120; Z < 1000; Z += 120) { let a = izo(KX, KY, 0, 0, Z), b = izo(KX, KY, 1200, 0, Z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); a = izo(KX, KY, 0, 1200, Z); b = izo(KX, KY, 0, 0, Z); ctx.lineTo(a[0], a[1]); ctx.moveTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.stroke(); }
  duvarSag(ctx, KX, KY, 160, 720, c => { c.beginPath(); c.rect(0, 0, 300, 220); boya(c, '#8ac8f0', KONTUR, 7); c.strokeStyle = KONTUR; c.lineWidth = 5; c.beginPath(); c.moveTo(150, 0); c.lineTo(150, 220); c.stroke(); });
  duvarSag(ctx, KX, KY, 640, 720, c => { c.beginPath(); c.rect(0, 0, 300, 220); boya(c, '#8ac8f0', KONTUR, 7); c.strokeStyle = KONTUR; c.lineWidth = 5; c.beginPath(); c.moveTo(150, 0); c.lineTo(150, 220); c.stroke(); });
  duvarSol(ctx, KX, KY, 820, 700, c => { c.beginPath(); c.rect(0, 0, 220, 160); boya(c, '#5a8a6a', KONTUR, 6); c.beginPath(); c.rect(260, 0, 160, 200); boya(c, '#a8784a', KONTUR, 6); });
  // semaver
  izoKutu(ctx, KX, KY, 1000, 120, 0, 140, 140, 260, '#a85a3a', '#8a4a30', '#9a5234');
  { const [x, y] = izo(KX, KY, 1070, 190, 260); ctx.beginPath(); ctx.roundRect(x - 40, y - 140, 80, 140, 30); boya(ctx, '#d8b060', KONTUR, 6); daire(ctx, x, y - 150, 18, '#d8b060', 5); }
}
function kahveMasa(ctx, X, Y, cay = 2) {
  izoKutu(ctx, KX, KY, X, Y, 0, 240, 240, 200, '#e8d8b8', '#c8b090', '#d8c4a0');
  for (let k = 0; k < cay; k++) { const [x, y] = izo(KX, KY, X + 70 + k * 100, Y + 120, 200); ctx.beginPath(); ctx.moveTo(x - 14, y - 46); ctx.lineTo(x + 14, y - 46); ctx.lineTo(x + 10, y); ctx.lineTo(x - 10, y); ctx.closePath(); boya(ctx, '#c8502a', KONTUR, 4); ctx.beginPath(); ctx.ellipse(x, y + 2, 24, 8, 0, 0, Math.PI * 2); boya(ctx, '#f4f0e8', KONTUR, 3); }
}

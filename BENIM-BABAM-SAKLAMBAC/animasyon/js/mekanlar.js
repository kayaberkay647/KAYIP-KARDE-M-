// BENİM BABAM (SAKLAMBAÇ) — berber dükkânı ve eski ev anıları (izometrik)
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
// ---------------------------------------------------------------- berber dükkânı (izometrik): dama karo, ayna, raflar, bekleme koltuğu
const BX = 540, BY = 470;
function izoBerber(ctx, t) {
  ctx.fillStyle = '#2a2440'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, BX, BY, 1800, 1800, 1000, '#ece8e0', '#c4c8d2', '#c8dce0', '#d6e6e8', 120);
  izoDuvarSag(ctx, BX, BY, 120, 380, 520, 440, '#b8e0f0');                         // ayna
  izoDuvarSag(ctx, BX, BY, 170, 430, 420, 340, '#d8f0f8');
  for (let k = 0; k < 3; k++) izoDuvarSol(ctx, BX, BY, 240 + k * 10, 600 + k * 110, 520, 22, '#a87a5a');   // raflar
  for (let k = 0; k < 6; k++) { const [x, y] = izo(BX, BY, 0, 300 + k * 80, 622); ctx.beginPath(); ctx.roundRect(x - 14, y - 60, 28, 60, 6); boya(ctx, ['#4a8ac8', '#c84a5a', '#5aa86a', '#e8c04a', '#8a5ac8', '#4ac8c0'][k], KONTUR, 4); }
  // berber direği
  { const [x, y] = izo(BX, BY, 760, 0, 360); ctx.save(); ctx.beginPath(); ctx.roundRect(x - 26, y - 260, 52, 260, 20); boya(ctx, '#ffffff', KONTUR, 6); ctx.clip(); ctx.strokeStyle = '#d84a3a'; ctx.lineWidth = 16; for (let k = -4; k < 8; k++) { const o = (t * 80) % 60; ctx.beginPath(); ctx.moveTo(x - 40, y - 260 + k * 60 + o); ctx.lineTo(x + 40, y - 220 + k * 60 + o); ctx.stroke(); } ctx.restore(); }
}
// berber koltuğu (önden) ve bekleme koltuğu
function berberKoltuk(ctx, x, y) {
  ctx.beginPath(); ctx.roundRect(x - 150, y - 360, 300, 380, 40); boya(ctx, '#8a2a2a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x - 20, y + 60, 40, 160); boya(ctx, '#9a9aa4', KONTUR, 6); ctx.beginPath(); ctx.ellipse(x, y + 230, 120, 26, 0, 0, Math.PI * 2); boya(ctx, '#9a9aa4', KONTUR, 6);
}
function berberKoltukOn(ctx, x, y) { ctx.beginPath(); ctx.roundRect(x - 170, y - 10, 340, 80, 24); boya(ctx, '#a83a3a', KONTUR, 7); for (const k of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + k * 170 - 24, y - 110, 48, 120, 14); boya(ctx, '#7a2424', KONTUR, 6); } }
function beklemeArka(ctx, x, y, w = 520) { ctx.beginPath(); ctx.roundRect(x - w / 2, y - 300, w, 320, 30); boya(ctx, '#c85a3a', KONTUR, 7); }
function beklemeOn(ctx, x, y, w = 520) { ctx.beginPath(); ctx.roundRect(x - w / 2 - 20, y - 10, w + 40, 90, 24); boya(ctx, '#d86a48', KONTUR, 7); for (const dx of [-w / 2 + 10, w / 2 - 30]) { ctx.beginPath(); ctx.rect(x + dx, y + 80, 20, 90); boya(ctx, '#2a2a30', KONTUR, 5); } }
// ---------------------------------------------------------------- eski ev (anı): sıcak renkler, kilim, minder, soba
const EX = 540, EY = 470;
function izoEskiEv(ctx, t, karanlik = 0) {
  ctx.fillStyle = '#2a2030'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, EX, EY, 1800, 1800, 1000, '#b8865a', '#ac7a50', '#e8d4a8', '#f0dcb4', 120);
  izoDuvarSag(ctx, EX, EY, 420, 380, 300, 300, '#a8d0e8');                          // pencere
  izoDuvarSol(ctx, EX, EY, 300, 560, 240, 170, '#8a6a4a');                          // eski fotoğraf çerçevesi
  izoDuvarSol(ctx, EX, EY, 330, 590, 180, 110, '#d8c8a0');
  const P = (a, b) => izo(EX, EY, a, b); ctx.beginPath(); [P(260, 360), P(1000, 360), P(1000, 1040), P(260, 1040)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#a83a3a', KONTUR, 6);
  ctx.beginPath(); [P(340, 440), P(920, 440), P(920, 960), P(340, 960)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#d8a040', KONTUR, 5);
  izoKutu(ctx, EX, EY, 980, 80, 0, 140, 140, 260, '#5a5a64', '#44444c', '#4c4c56');     // soba
  if (karanlik) { ctx.fillStyle = `rgba(10,8,24,${karanlik})`; ctx.fillRect(-900, -900, W + 1800, 3200); }
}
// anı süsü: köşelerde sepya çerçeve
function aniCerceve(ctx) { ctx.save(); ctx.fillStyle = 'rgba(160,110,50,0.14)'; ctx.fillRect(-900, -900, W + 1800, 3200); ctx.restore(); }
// kilitli oda kapısı (önden)
function kapiOn(ctx, x, y, kilit = 1) {
  ctx.beginPath(); ctx.rect(x - 200, y - 640, 400, 640); boya(ctx, '#8a5a3a', KONTUR, 8);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 6; ctx.strokeRect(x - 160, y - 600, 320, 260); ctx.strokeRect(x - 160, y - 300, 320, 260);
  daire(ctx, x + 140, y - 320, 22, '#e8c04a', 5);
  if (kilit) { ctx.beginPath(); ctx.roundRect(x + 110, y - 280, 60, 50, 8); boya(ctx, '#c8a03a', KONTUR, 5); ctx.beginPath(); ctx.arc(x + 140, y - 284, 20, Math.PI, 0); ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.stroke(); }
}

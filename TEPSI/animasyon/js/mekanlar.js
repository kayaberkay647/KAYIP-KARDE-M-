// TEPSİ — mekânlar: stand-up sahnesi (bej perde), ev salonu, kayınvalidenin mutfağı (üst dolap, ocak, cezve).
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
// ---------------------------------------------------------------- ev salonu (tartışma)
const EV = { zemin: 1600 };
function salon(ctx, t) {
  ctx.fillStyle = '#e8d8c0'; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.fillStyle = rgba('#d8c4a6', 0.9); for (let x = -660; x < W + 700; x += 90) ctx.fillRect(x, -700, 40, EV.zemin + 700);
  ctx.beginPath(); ctx.rect(330, 420, 420, 300); boya(ctx, '#8a5a3c', KONTUR, 7); ctx.beginPath(); ctx.rect(352, 442, 376, 256); boya(ctx, '#a8cbe0', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(352, 640); ctx.lineTo(470, 540); ctx.lineTo(560, 620); ctx.lineTo(640, 560); ctx.lineTo(728, 640); ctx.lineTo(728, 698); ctx.lineTo(352, 698); ctx.closePath(); boya(ctx, '#7aa86a', null, 0);
  ctx.fillStyle = '#9a6a48'; ctx.fillRect(-700, EV.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, EV.zemin); ctx.lineTo(W + 700, EV.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(540, EV.zemin + 140, 520, 80, 0, 0, Math.PI * 2); boya(ctx, '#c0644e', KONTUR, 6);
}
// ---------------------------------------------------------------- kayınvalidenin mutfağı
const MUT = { zemin: 1600, dolap: { x0: 560, x1: 1060, y0: 640, y1: 860 }, tepsi: [820, 640] };
function mutfak(ctx, t) {
  ctx.fillStyle = '#f0e6d2'; ctx.fillRect(-700, -700, W + 1400, 2400);
  // fayans şeridi
  ctx.fillStyle = '#cfe4e8'; ctx.fillRect(-700, 880, W + 1400, 260);
  ctx.strokeStyle = rgba('#9cbcc4', 0.8); ctx.lineWidth = 4; for (let x = -680; x < W + 700; x += 65) { ctx.beginPath(); ctx.moveTo(x, 880); ctx.lineTo(x, 1140); ctx.stroke(); } for (let y = 945; y < 1140; y += 65) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  // üst dolap
  const d = MUT.dolap; ctx.beginPath(); ctx.rect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0); boya(ctx, '#d9b48a', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo((d.x0 + d.x1) / 2, d.y0); ctx.lineTo((d.x0 + d.x1) / 2, d.y1); boya(ctx, null, KONTUR, 5);
  for (const x of [(d.x0 + d.x1) / 2 - 30, (d.x0 + d.x1) / 2 + 22]) { ctx.beginPath(); ctx.roundRect(x, d.y1 - 70, 8, 44, 4); boya(ctx, '#8a8e98', KONTUR, 3); }
  // pencere (sol üst)
  ctx.beginPath(); ctx.rect(60, 360, 340, 400); boya(ctx, '#bfe0f0', KONTUR, 7); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(230, 360); ctx.lineTo(230, 760); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, 360); ctx.quadraticCurveTo(120, 560, 60, 760); ctx.lineTo(40, 760); ctx.closePath(); boya(ctx, '#e8a0a0', KONTUR, 5);
  // tezgâh + ocak (sol)
  ctx.beginPath(); ctx.rect(-200, 1140, 700, 40); boya(ctx, '#8a8e98', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-180, 1180, 660, EV.zemin - 1180); boya(ctx, '#d9b48a', KONTUR, 7);
  for (const x of [20, 250]) { ctx.beginPath(); ctx.rect(x, 1230, 190, 330); boya(ctx, '#e4c49c', KONTUR, 5); }
  ctx.beginPath(); ctx.ellipse(130, 1140, 70, 14, 0, 0, Math.PI * 2); boya(ctx, '#3a3a40', KONTUR, 4);
  // zemin
  ctx.fillStyle = '#c9b08a'; ctx.fillRect(-700, MUT.zemin, W + 1400, 1200);
  ctx.strokeStyle = rgba(KONTUR, 0.15); ctx.lineWidth = 4; for (let x = -660; x < W + 700; x += 130) { ctx.beginPath(); ctx.moveTo(x, MUT.zemin); ctx.lineTo(x - 50, 2600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, MUT.zemin); ctx.lineTo(W + 700, MUT.zemin); boya(ctx, null, KONTUR, 6);
}
// cezve (ocakta, buharlı)
function cezve(ctx, x, y, t) {
  ctx.beginPath(); ctx.moveTo(x - 40, y - 80); ctx.lineTo(x + 40, y - 80); ctx.lineTo(x + 50, y); ctx.lineTo(x - 50, y); ctx.closePath(); boya(ctx, '#c98a3a', KONTUR, 5);
  tup(ctx, [[x - 45, y - 60], [x - 150, y - 90]], 16, '#3a2a20');
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) { const u = (t * 0.4 + k / 2) % 1; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8; ctx.beginPath(); ctx.moveTo(x - 10 + k * 20, y - 90 - u * 120); ctx.quadraticCurveTo(x + 15 + k * 20, y - 120 - u * 120, x - 10 + k * 20, y - 150 - u * 120); ctx.stroke(); }
  ctx.globalAlpha = 1;
}

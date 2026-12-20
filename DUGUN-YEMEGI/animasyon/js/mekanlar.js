// DÜĞÜN YEMEĞİ — mekânlar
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
// ---------------------------------------------------------------- hocanın odası: açık ahşap kitaplık, akşam ışıklı pencere, saksı; masa önde
const MASA = { ust: 1500, oturak: 1560 };
function hocaOdasi(ctx, t) {
  ctx.fillStyle = '#e4d4bc'; ctx.fillRect(-700, -700, W + 1400, 3200);
  // kitaplık (sol ve sağ)
  for (const [x0, w] of [[-260, 560], [700, 560]]) {
    ctx.beginPath(); ctx.rect(x0, 150, w, 1400); boya(ctx, '#a8784e', KONTUR, 7);
    for (let r = 0; r < 6; r++) {
      const y = 170 + r * 220; ctx.beginPath(); ctx.rect(x0 + 16, y, w - 32, 196); boya(ctx, '#7a5434', KONTUR, 4);
      const rn = rastgele(3 + r + x0); let x = x0 + 24;
      while (x < x0 + w - 60) { const bw = 30 + rn() * 26, h = 120 + rn() * 60; ctx.beginPath(); ctx.rect(x, y + 196 - h, bw, h); boya(ctx, ['#9a4a3a', '#3a6a8a', '#6a8a4a', '#c8a04a', '#7a5a8a', '#e8dcc8', '#2e5a5a'][Math.floor(rn() * 7)], KONTUR, 3.5); x += bw + 3; }
    }
  }
  // pencere (ortada, akşam)
  const px = 340, py = 260, pw = 400, ph = 420;
  const g = ctx.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#6a8ab8'); g.addColorStop(1, '#f2c48a');
  ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = '#7a6a80'; for (const [x, h] of [[360, 80], [430, 130], [520, 90], [600, 150], [680, 100]]) ctx.fillRect(x, py + ph - h, 60, h);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.strokeRect(px, py, pw, ph);
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.stroke();
  ctx.beginPath(); ctx.rect(px - 24, py + ph, pw + 48, 26); boya(ctx, '#a8784e', KONTUR, 5);
  // koltuk sırtı
  ctx.beginPath(); ctx.roundRect(330, 800, 420, 640, 80); boya(ctx, '#3a4a5a', KONTUR, 7);
}
function masaOn(ctx) {
  ctx.beginPath(); ctx.rect(-200, MASA.ust, 1480, 40); boya(ctx, '#b08458', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-180, MASA.ust + 40, 1440, 600); boya(ctx, '#946a44', KONTUR, 7);
  // açık kitap (sol) + çay bardağı (sağ)
  ctx.save(); ctx.translate(200, MASA.ust - 12);
  ctx.beginPath(); ctx.moveTo(-150, 0); ctx.quadraticCurveTo(-75, -30, 0, -6); ctx.quadraticCurveTo(75, -30, 150, 0); ctx.lineTo(150, 12); ctx.lineTo(-150, 12); ctx.closePath(); boya(ctx, '#f4ecdc', KONTUR, 5);
  ctx.restore();
  ctx.save(); ctx.translate(870, MASA.ust);
  ctx.beginPath(); ctx.ellipse(0, -4, 60, 14, 0, 0, Math.PI * 2); boya(ctx, '#e8e4dc', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(-30, -10); ctx.quadraticCurveTo(-40, -70, -26, -120); ctx.lineTo(26, -120); ctx.quadraticCurveTo(40, -70, 30, -10); ctx.closePath(); boya(ctx, '#b8502a', KONTUR, 5);
  ctx.restore();
}
// ---------------------------------------------------------------- köy düğünü avlusu: ip lambaları, uzun sofra
const AVL = { zemin: 1640 };
function dugunAvlu(ctx, t) {
  gokyuzu(ctx, 1150, 0.7, t, 4);
  ctx.fillStyle = '#9ab87a'; ctx.beginPath(); ctx.moveTo(-700, 1180); ctx.quadraticCurveTo(300, 1060, W + 700, 1180); ctx.lineTo(W + 700, 1300); ctx.lineTo(-700, 1300); ctx.fill();
  kerpicEv(ctx, 220, 1300, 420, 380, '#e8d4b0', [[-100, 90], [100, 90]], 0.6);
  kerpicEv(ctx, 860, 1300, 380, 330, '#dcc49e', [[-80, 80], [80, 80]], 0.6);
  ctx.fillStyle = '#c8b48a'; ctx.fillRect(-700, 1300, W + 1400, 1400); ctx.beginPath(); ctx.moveTo(-700, 1300); ctx.lineTo(W + 700, 1300); boya(ctx, null, KONTUR, 5);
  ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-100, 600); ctx.quadraticCurveTo(540, 760, 1180, 600); ctx.stroke();
  for (let k = 0; k < 11; k++) { const u = k / 10, x = kar(-100, 1180, u), y = 600 + 160 * 4 * u * (1 - u) * 0.98 + 18; daire(ctx, x, y, 14, ['#ffd24a', '#f27a9b', '#8fd3f4', '#9ad87a'][k % 4], 4); }
}
// uzun sofra (önde): beyaz örtü
function sofra(ctx, x, y, w) {
  ctx.beginPath(); ctx.rect(x - w / 2, y, w, 40); boya(ctx, '#f6f2ea', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(x - w / 2, y + 40); ctx.lineTo(x + w / 2, y + 40); ctx.lineTo(x + w / 2 - 10, y + 200); ctx.lineTo(x - w / 2 + 10, y + 200); ctx.closePath(); boya(ctx, '#ece4d6', KONTUR, 6);
  ctx.strokeStyle = 'rgba(160,140,120,0.4)'; ctx.lineWidth = 4; for (let k = x - w / 2 + 80; k < x + w / 2; k += 120) { ctx.beginPath(); ctx.moveTo(k, y + 44); ctx.lineTo(k - 6, y + 196); ctx.stroke(); }
}
// ---------------------------------------------------------------- Medine akşamı (insansız): kerpiç evler, hurma ağaçları, yerde sofra
function kerpicEv(ctx, x, zemin, w, h, renk, pencere, isik) {
  ctx.beginPath(); ctx.rect(x - w / 2, zemin - h, w, h); boya(ctx, renk, KONTUR, 5);
  ctx.fillStyle = rgba(KONTUR, 0.18); ctx.fillRect(x - w / 2, zemin - h, w, 14);
  for (const [px, py] of pencere) { ctx.beginPath(); ctx.rect(x + px - 18, zemin - h + py, 36, 46); boya(ctx, isik > 0.01 ? rgba('#ffcf7a', 0.25 + 0.65 * isik) : '#5a4a3a', KONTUR, 4); }
}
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
function medineAksam(ctx, t) {
  gokyuzu(ctx, 1250, 0.55, t, 9);
  ctx.fillStyle = '#7a6a80';
  for (const [x, w, h] of [[-120, 260, 300], [140, 220, 360], [380, 260, 300], [700, 260, 340], [960, 240, 300], [1180, 260, 360]]) ctx.fillRect(x - w / 2, 1220 - h, w, h + 200);
  kerpicEv(ctx, 120, 1400, 340, 330, '#b89a80', [[-80, 70], [70, 70]], 0.5);
  kerpicEv(ctx, 540, 1400, 380, 400, '#c8a888', [[-90, 90], [90, 90]], 0.5);
  kerpicEv(ctx, 960, 1400, 340, 360, '#b89a80', [[-70, 80], [70, 80]], 0.5);
  hurma(ctx, 320, 1400, 1.05, '#4a6a4a', '#6a5040'); hurma(ctx, 760, 1400, 0.9, '#4a6a4a', '#6a5040');
  ctx.fillStyle = '#c8a888'; ctx.fillRect(-700, 1400, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1400); ctx.lineTo(W + 700, 1400); boya(ctx, null, KONTUR, 5);
}
// ---------------------------------------------------------------- düğün salonu: avize, altın-pembe duvar, yuvarlak masalar
const SLN = { zemin: 1700 };
function dugunSalonu(ctx, t, dans = 0) {
  ctx.fillStyle = '#e8c8c4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#dcb4b0'; for (let x = -660; x < W + 700; x += 160) ctx.fillRect(x, -700, 60, SLN.zemin + 700);
  ctx.fillStyle = '#d8b060'; ctx.fillRect(-700, 1060, W + 1400, 26);
  for (const ax of [200, 880]) {
    tup(ctx, [[ax, -100], [ax, 240]], 8, '#c8a050');
    ctx.beginPath(); ctx.moveTo(ax - 140, 260); ctx.quadraticCurveTo(ax, 380, ax + 140, 260); ctx.lineTo(ax + 100, 240); ctx.lineTo(ax - 100, 240); ctx.closePath(); boya(ctx, '#e8c060', KONTUR, 6);
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(ax + k * 56, 300 + 24 * (1 - Math.abs(k) / 2), 12, 26, 0, 0, Math.PI * 2); boya(ctx, '#fff6d8', KONTUR, 3); }
    const gl = ctx.createRadialGradient(ax, 300, 10, ax, 300, 260); gl.addColorStop(0, 'rgba(255,240,200,0.5)'); gl.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = gl; ctx.fillRect(ax - 260, 40, 520, 520);
  }
  ctx.fillStyle = '#b08a70'; ctx.fillRect(-700, SLN.zemin - 300, W + 1400, 1400);
  ctx.fillStyle = '#c49c80'; for (let x = -700; x < W + 700; x += 140) { ctx.beginPath(); ctx.moveTo(x, SLN.zemin - 300); ctx.lineTo(x + 70, SLN.zemin - 300); ctx.lineTo(x + 140, 2400); ctx.lineTo(x + 70, 2400); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-700, SLN.zemin - 300); ctx.lineTo(W + 700, SLN.zemin - 300); boya(ctx, null, KONTUR, 5);
  // arka masalar
  for (const x of [-60, 300, 780, 1140]) { ctx.beginPath(); ctx.ellipse(x, SLN.zemin - 330, 150, 34, 0, 0, Math.PI * 2); boya(ctx, '#f8f4ec', KONTUR, 5); ctx.beginPath(); ctx.rect(x - 140, SLN.zemin - 330, 280, 90); boya(ctx, '#f0e8dc', KONTUR, 5); daire(ctx, x, SLN.zemin - 380, 26, '#f27a9b', 4); }
}
// ---------------------------------------------------------------- yokuş yol (masraf taşıyan çift)
const YKS = { zemin: 1600 };
function yokus(ctx, t) {
  gokyuzu(ctx, 1100, 0.8, t, 6);
  ctx.fillStyle = '#a8c08a'; ctx.beginPath(); ctx.moveTo(-700, 1200); ctx.quadraticCurveTo(200, 1000, 700, 900); ctx.lineTo(W + 700, 760); ctx.lineTo(W + 700, 2400); ctx.lineTo(-700, 2400); ctx.fill(); boya(ctx, null, KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-700, 1900); ctx.lineTo(W + 700, 1300); ctx.lineTo(W + 700, 1480); ctx.lineTo(-700, 2100); ctx.closePath(); boya(ctx, '#c8b090', KONTUR, 6);
}
// ---------------------------------------------------------------- küçük ev, akşam: duvar, pencere, masa (borç faturaları)
const EVM = { zemin: 1680, masa: 1380 };
function kucukEv(ctx, t) {
  ctx.fillStyle = '#c8d0d8'; ctx.fillRect(-700, -700, W + 1400, EVM.zemin + 700);
  ctx.fillStyle = '#bcc4cc'; for (let x = -660; x < W + 700; x += 110) ctx.fillRect(x, -700, 40, EVM.zemin + 700);
  const px = 380, py = 380, pw = 330, ph = 380;
  ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.fillStyle = '#3a4a78'; ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.strokeRect(px, py, pw, ph);
  daire(ctx, px + 240, py + 90, 34, '#f4ecc8', 4);
  ctx.strokeStyle = '#8a7a6a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.stroke();
  ctx.fillStyle = '#9a7a5a'; ctx.fillRect(-700, EVM.zemin, W + 1400, 1400); ctx.beginPath(); ctx.moveTo(-700, EVM.zemin); ctx.lineTo(W + 700, EVM.zemin); boya(ctx, null, KONTUR, 6);
  tup(ctx, [[540, -100], [540, 180]], 6, '#5a5a60'); ctx.beginPath(); ctx.moveTo(470, 240); ctx.lineTo(610, 240); ctx.lineTo(570, 180); ctx.lineTo(510, 180); ctx.closePath(); boya(ctx, '#e8c060', KONTUR, 5);
  const gl = ctx.createRadialGradient(540, 260, 10, 540, 260, 600); gl.addColorStop(0, 'rgba(255,230,170,0.35)'); gl.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = gl; ctx.fillRect(-60, -340, 1200, 1200);
}
function evMasa(ctx) {
  ctx.beginPath(); ctx.rect(120, EVM.masa, 840, 36); boya(ctx, '#a8784e', KONTUR, 6);
  for (const x of [170, 910]) { ctx.beginPath(); ctx.rect(x - 14, EVM.masa + 36, 28, 300); boya(ctx, '#8a603c', KONTUR, 5); }
}

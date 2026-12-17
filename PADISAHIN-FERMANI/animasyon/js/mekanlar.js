// PADİŞAHIN FERMANI — mekânlar: eski konak odası (perdeli pencereler, sedir, halı), cumbalı evli mahalle meydanı.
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
// ---------------------------------------------------------------- eski konak odası: ahşap kirişler, perdeli pencereler, sedir, halı
const KNK = { zemin: 1600, oturak: 1340 };
function konakOdasi(ctx, t, perde = '#8a2e34', perdeIsik = '#a63e44') {
  ctx.fillStyle = '#f2ece0'; ctx.fillRect(-700, -700, W + 1400, KNK.zemin + 700);
  ctx.fillStyle = '#7a5236'; ctx.fillRect(-700, 180, W + 1400, 34); ctx.fillRect(-700, KNK.zemin - 360, W + 1400, 24);
  for (const x of [-560, 1240]) { ctx.fillRect(x, 180, 30, KNK.zemin - 180); }
  // iki pencere: ışıklı tül + kenarda perde
  for (const x of [80, 700]) {
    ctx.beginPath(); ctx.rect(x, 380, 300, 520); boya(ctx, '#7a5236', KONTUR, 7);
    const g = ctx.createLinearGradient(0, 400, 0, 880); g.addColorStop(0, '#fff4d8'); g.addColorStop(1, '#f2d8a8');
    ctx.fillStyle = g; ctx.fillRect(x + 20, 400, 260, 480);
    ctx.strokeStyle = rgba('#d8b880', 0.8); ctx.lineWidth = 4; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x + 20 + k * 44, 400); ctx.lineTo(x + 20 + k * 44, 880); ctx.stroke(); }
    ctx.strokeStyle = '#7a5236'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x + 150, 400); ctx.lineTo(x + 150, 880); ctx.moveTo(x + 20, 640); ctx.lineTo(x + 280, 640); ctx.stroke();
    for (const [px, sg] of [[x - 30, 1], [x + 330, -1]]) {
      ctx.beginPath(); ctx.moveTo(px - 40, 340); ctx.lineTo(px + 40, 340); ctx.quadraticCurveTo(px + 20 * sg + 10, 700, px + 30, 960); ctx.lineTo(px - 30, 960); ctx.quadraticCurveTo(px - 10, 700, px - 40, 340); ctx.closePath();
      boya(ctx, perde, KONTUR, 6);
      ctx.strokeStyle = perdeIsik; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(px, 360); ctx.lineTo(px, 940); ctx.stroke();
    }
    ctx.beginPath(); ctx.roundRect(x - 80, 320, 460, 40, 10); boya(ctx, perde, KONTUR, 6);
  }
  // zemin + halı
  ctx.fillStyle = '#7a5a40'; ctx.fillRect(-700, KNK.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, KNK.zemin); ctx.lineTo(W + 700, KNK.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.rect(-100, KNK.zemin + 40, 1280, 260); boya(ctx, '#9a3a3a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-60, KNK.zemin + 70, 1200, 200); boya(ctx, null, '#d8a84a', 6);
  for (let x = 40; x < 1100; x += 140) { ctx.beginPath(); ctx.moveTo(x, KNK.zemin + 170); ctx.lineTo(x + 40, KNK.zemin + 120); ctx.lineTo(x + 80, KNK.zemin + 170); ctx.lineTo(x + 40, KNK.zemin + 220); ctx.closePath(); boya(ctx, '#d8a84a', null, 0); }
  // sedir (pencerelerin altında boydan boya)
  const x0 = -200, x1 = W + 200, o = KNK.oturak;
  ctx.beginPath(); ctx.roundRect(x0, o - 230, x1 - x0, 260, 24); boya(ctx, '#2e3a5a', KONTUR, 7);
  for (let x = x0 + 40; x < x1 - 120; x += 180) { ctx.beginPath(); ctx.roundRect(x, o - 200, 150, 130, 30); boya(ctx, '#c9a23a', KONTUR, 6); daire(ctx, x + 75, o - 135, 13, '#2e3a5a', 4); }
  ctx.beginPath(); ctx.roundRect(x0 - 10, o - 20, x1 - x0 + 20, 110, 22); boya(ctx, '#3a4a6e', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 10, o + 90, x1 - x0 - 20, KNK.zemin - o - 90); boya(ctx, '#26304a', KONTUR, 7);
  ctx.strokeStyle = '#c9a23a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, o + 120); ctx.lineTo(x1, o + 120); ctx.stroke();
}
// ---------------------------------------------------------------- eski mahalle meydanı: cumbalı evler, arnavut kaldırımı, çeşme
const MYD = { zemin: 1580 };
function meydan(ctx, t, aksam = 0) {
  const g = ctx.createLinearGradient(0, -400, 0, 1000);
  g.addColorStop(0, aksam ? '#6a6aa0' : '#9cc8e6'); g.addColorStop(1, aksam ? '#f0a878' : '#e8f0f0');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2400);
  const evler = [[-420, 300, '#e8c8a0'], [-120, 360, '#d8a0a0'], [240, 320, '#f0e0b8'], [560, 300, '#b8c8d8'], [860, 380, '#e8c8a0']];
  for (const [x, w, r] of evler) {
    const ust = 560 + ((x / 10) % 3) * 30;
    ctx.beginPath(); ctx.rect(x, ust, w, MYD.zemin - ust); boya(ctx, r, KONTUR, 6);
    ctx.beginPath(); ctx.moveTo(x - 30, ust); ctx.lineTo(x + w / 2, ust - 120); ctx.lineTo(x + w + 30, ust); ctx.closePath(); boya(ctx, '#a8503a', KONTUR, 6);
    ctx.beginPath(); ctx.rect(x + 30, ust + 80, w - 60, 200); boya(ctx, rgba('#ffffff', 0.25), KONTUR, 6);    // cumba
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.rect(x + 50 + k * (w - 100) / 3, ust + 110, (w - 100) / 3 - 20, 140); boya(ctx, aksam ? '#f6d88a' : '#8ab4d0', KONTUR, 4); }
    ctx.beginPath(); ctx.roundRect(x + w / 2 - 50, MYD.zemin - 230, 100, 230, [50, 50, 0, 0]); boya(ctx, '#6a4a32', KONTUR, 6);
  }
  ctx.fillStyle = '#a89a88'; ctx.fillRect(-700, MYD.zemin, W + 1400, 1200);
  ctx.fillStyle = rgba('#8a7c6c', 0.8); for (let y = MYD.zemin + 30; y < 2600; y += 60) for (let x = -680 + ((y / 60) % 2 ? 40 : 0); x < W + 700; x += 80) { ctx.beginPath(); ctx.ellipse(x, y, 30, 18, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-700, MYD.zemin); ctx.lineTo(W + 700, MYD.zemin); boya(ctx, null, KONTUR, 6);
  if (aksam) { ctx.fillStyle = 'rgba(60,40,90,0.18)'; ctx.fillRect(-700, -700, W + 1400, 3400); }
}

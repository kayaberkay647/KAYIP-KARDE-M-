// RÜYADA DOĞUM — mekânlar: kamyon kabini (gündüz, taş ocağı yolu), gece yatak odası (çift kişilik yatak, yorgan, lamba).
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
// ---------------------------------------------------------------- kamyon kabini (gündüz, taş ocağı yolu)
const KBN = { oturak: 1330 };
function kabin(ctx, t) {
  const g = ctx.createLinearGradient(0, 200, 0, 900); g.addColorStop(0, '#8cc0e4'); g.addColorStop(1, '#dbe8ee');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1800);
  ctx.beginPath(); ctx.moveTo(-700, 760); ctx.quadraticCurveTo(0, 640, 500, 720); ctx.quadraticCurveTo(900, 660, W + 700, 740); ctx.lineTo(W + 700, 1100); ctx.lineTo(-700, 1100); ctx.closePath(); boya(ctx, '#c9b08a', rgba(KONTUR, 0.5), 4);
  ctx.fillStyle = '#d8c4a0'; ctx.fillRect(-700, 860, W + 1400, 240);
  // önde giden damperli kamyon (yavaşça sallanır) + iş makinesi
  const ky = 760 + Math.sin(t * 2.2) * 3;
  ctx.beginPath(); ctx.rect(260, ky, 200, 130); boya(ctx, '#d8d0b4', KONTUR, 5); daire(ctx, 290, ky + 140, 22, '#2a2a30', 4); daire(ctx, 430, ky + 140, 22, '#2a2a30', 4);
  ctx.beginPath(); ctx.roundRect(620, 780, 170, 90, 10); boya(ctx, '#e2a23a', KONTUR, 5); ctx.beginPath(); ctx.moveTo(780, 800); ctx.lineTo(880, 740); ctx.lineTo(920, 820); boya(ctx, null, '#c98a2a', 14);
  // iç: tavan, güneşlik, direkler, kapı
  ctx.fillStyle = '#5a5e66';
  ctx.beginPath(); ctx.moveTo(-700, -700); ctx.lineTo(W + 700, -700); ctx.lineTo(W + 700, 340); ctx.quadraticCurveTo(540, 260, -100, 340); ctx.lineTo(-700, 420); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-60, 330, 640, 90, 30); boya(ctx, '#7a7e86', KONTUR, 5);
  ctx.fillStyle = '#4a4e56';
  ctx.beginPath(); ctx.moveTo(-700, 1040); ctx.lineTo(W + 700, 1040); ctx.lineTo(W + 700, 2600); ctx.lineTo(-700, 2600); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1000, 320); ctx.lineTo(1080, 320); ctx.lineTo(1160, 1040); ctx.lineTo(1080, 1040); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-100, 340); ctx.lineTo(-20, 340); ctx.lineTo(120, 1040); ctx.lineTo(40, 1040); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.roundRect(640, 520, 300, 900, 80); boya(ctx, '#3a3e46', '#1e2026', 6);
  ctx.beginPath(); ctx.roundRect(700, 400, 200, 150, 40); boya(ctx, '#3a3e46', '#1e2026', 6);
}
function kabinOn(ctx, t) {
  ctx.beginPath(); ctx.moveTo(-700, 1020); ctx.lineTo(300, 1020); ctx.quadraticCurveTo(380, 1040, 380, 1140); ctx.lineTo(380, 2600); ctx.lineTo(-700, 2600); ctx.closePath(); boya(ctx, '#2e3036', '#16181c', 6);
  for (const [x, y, r] of [[120, 1110, 46], [230, 1110, 40]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); boya(ctx, '#101418', '#6a8ab0', 4); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(2.4 + 0.1 * Math.sin(t)) * (r - 12), y + Math.sin(2.4 + 0.1 * Math.sin(t)) * (r - 12)); ctx.stroke(); }
  ctx.save(); ctx.translate(380, 1060); ctx.rotate(-0.25);
  ctx.beginPath(); ctx.ellipse(0, 0, 60, 190, 0, 0, Math.PI * 2); ctx.strokeStyle = '#16181c'; ctx.lineWidth = 40; ctx.stroke(); ctx.strokeStyle = '#3a3c44'; ctx.lineWidth = 28; ctx.stroke();
  ctx.restore();
}
// ---------------------------------------------------------------- gece yatak odası: çift kişilik yatak (önden)
const YTK = { x0: 140, x1: 940, ust: 1240, zemin: 1600 };
function yatakOdasi(ctx, t, lamba = 0) {
  ctx.fillStyle = '#3a4468'; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.fillStyle = rgba('#46507a', 0.9); for (let x = -660; x < W + 700; x += 100) ctx.fillRect(x, -700, 46, YTK.zemin + 700);
  // pencere + ay
  ctx.beginPath(); ctx.rect(720, 300, 280, 340); boya(ctx, '#1e2848', KONTUR, 7); daire(ctx, 900, 400, 44, '#f3ead0', 0);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(860, 300); ctx.lineTo(860, 640); ctx.stroke();
  // komodin + lamba (sol)
  ctx.beginPath(); ctx.rect(-80, 1180, 200, 420); boya(ctx, '#7a5a3c', KONTUR, 6);
  tup(ctx, [[20, 1180], [20, 1060]], 12, '#c9a23a'); ctx.beginPath(); ctx.moveTo(-40, 1060); ctx.lineTo(80, 1060); ctx.lineTo(50, 970); ctx.lineTo(-10, 970); ctx.closePath(); boya(ctx, lamba > 0.5 ? '#fff2b0' : '#c8b890', KONTUR, 6);
  if (lamba > 0) { const lg = ctx.createRadialGradient(20, 1020, 20, 20, 1020, 700); lg.addColorStop(0, `rgba(255,230,160,${0.45 * lamba})`); lg.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = lg; ctx.fillRect(-700, 300, 1600, 1600); }
  // başlık tahtası + yastıklar
  ctx.beginPath(); ctx.roundRect(YTK.x0, 860, YTK.x1 - YTK.x0, 420, [60, 60, 0, 0]); boya(ctx, '#8a5a3c', KONTUR, 7);
  for (const x of [YTK.x0 + 60, (YTK.x0 + YTK.x1) / 2 + 20]) { ctx.beginPath(); ctx.roundRect(x, 1010, 320, 140, 50); boya(ctx, '#f2efe8', KONTUR, 6); }
  ctx.fillStyle = '#2a2a3a'; ctx.fillRect(-700, YTK.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, YTK.zemin); ctx.lineTo(W + 700, YTK.zemin); boya(ctx, null, KONTUR, 6);
}
// yorgan (insanların önünde)
function yorgan(ctx, t, kirli = 0) {
  ctx.beginPath(); ctx.moveTo(YTK.x0 - 20, YTK.ust); ctx.quadraticCurveTo(540, YTK.ust - 40, YTK.x1 + 20, YTK.ust); ctx.lineTo(YTK.x1 + 30, YTK.zemin); ctx.lineTo(YTK.x0 - 30, YTK.zemin); ctx.closePath(); boya(ctx, '#d9a05a', KONTUR, 7);
  ctx.strokeStyle = rgba('#b8803e', 0.8); ctx.lineWidth = 5; for (let x = YTK.x0 + 60; x < YTK.x1; x += 120) { ctx.beginPath(); ctx.moveTo(x, YTK.ust); ctx.lineTo(x - 20, YTK.zemin); ctx.stroke(); }
  if (kirli > 0.01) {                       // yorgandan yükselen yeşil koku çizgileri (yumuşak)
    ctx.save(); ctx.globalAlpha = kirli; ctx.strokeStyle = '#7ab04a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const x = 790 + k * 50, u = (t * 0.5 + k / 4) % 1; ctx.globalAlpha = kirli * Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(x, YTK.ust + 40 - u * 60); ctx.bezierCurveTo(x - 22, YTK.ust - u * 60, x + 22, YTK.ust - 40 - u * 60, x, YTK.ust - 80 - u * 60); ctx.stroke(); }
    ctx.restore();
  }
}

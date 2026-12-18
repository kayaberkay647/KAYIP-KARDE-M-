// HOROZLA TAVUĞUN NİKÂHI — mekânlar: cami avlusu (revak, kubbe, minare, şadırvan).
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
// ---------------------------------------------------------------- cami avlusu: revak kemerleri, kubbe, minare, şadırvan, çınar
const AVLU = { zemin: 1560 };
function camiAvlusu(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 900); g.addColorStop(0, '#9cc8e6'); g.addColorStop(1, '#e4eef0');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2400);
  // bulutlar (çok yavaş)
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x0, y, s] of [[100, 120, 1], [760, 40, 0.8]]) { const x = x0 + t * 6; for (const [dx, dy, r] of [[0, 0, 60], [60, -20, 70], [130, 0, 55]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill(); } }
  // minare (sağ)
  ctx.beginPath(); ctx.rect(860, 60, 70, 760); boya(ctx, '#e6ddc8', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(840, 300, 110, 30, 8); boya(ctx, '#d4c9b0', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(860, 60); ctx.lineTo(895, -120); ctx.lineTo(930, 60); ctx.closePath(); boya(ctx, '#7a8a9a', KONTUR, 6);
  // kubbe + kasnak
  ctx.beginPath(); ctx.ellipse(470, 600, 300, 260, 0, Math.PI, 0); ctx.closePath(); boya(ctx, '#8a9aaa', KONTUR, 7);
  ctx.strokeStyle = rgba('#6e7e8e', 0.8); ctx.lineWidth = 5; for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(470 + Math.sin(a) * 290, 600); ctx.quadraticCurveTo(470 + Math.sin(a) * 180, 420, 470, 340); ctx.stroke(); }
  tup(ctx, [[470, 340], [470, 290]], 6, '#c9a23a'); daire(ctx, 470, 280, 12, '#c9a23a', 4);
  // revak duvarı + kemerler
  ctx.beginPath(); ctx.rect(-700, 600, W + 1400, AVLU.zemin - 600); boya(ctx, '#efe6d2', KONTUR, 6);
  for (let x = -560; x < W + 600; x += 260) {
    ctx.beginPath(); ctx.moveTo(x, 1300); ctx.lineTo(x, 900); ctx.arc(x + 95, 900, 95, Math.PI, 0); ctx.lineTo(x + 190, 1300); ctx.closePath(); boya(ctx, '#bfae8c', KONTUR, 6);
    ctx.beginPath(); ctx.moveTo(x + 20, 1300); ctx.lineTo(x + 20, 910); ctx.arc(x + 95, 910, 75, Math.PI, 0); ctx.lineTo(x + 170, 1300); ctx.closePath(); boya(ctx, '#8a7a62', null, 0);
  }
  ctx.fillStyle = '#d8cbb0'; ctx.fillRect(-700, 640, W + 1400, 26);
  // taş zemin
  ctx.fillStyle = '#cfc6b4'; ctx.fillRect(-700, 1300, W + 1400, 1500);
  ctx.strokeStyle = rgba('#b0a690', 0.9); ctx.lineWidth = 4;
  for (let y = 1360; y < 2400; y += 90) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, 1300); ctx.lineTo(W + 700, 1300); boya(ctx, null, KONTUR, 6);
  // şadırvan (arka sol)
  ctx.beginPath(); ctx.rect(-60, 1080, 220, 230); boya(ctx, '#e2d8c2', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-100, 1080); ctx.quadraticCurveTo(50, 900, 200, 1080); ctx.closePath(); boya(ctx, '#7a8a9a', KONTUR, 6);
  for (const x of [-20, 50, 120]) tup(ctx, [[x, 1180], [x, 1210]], 6, '#c9a23a');
  // çınar gölgesi (sağ üst köşeden sarkan yapraklar)
  ctx.fillStyle = '#6a9a5a'; for (const [x, y, r] of [[1000, 520, 120], [1080, 640, 110], [930, 680, 90]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
}

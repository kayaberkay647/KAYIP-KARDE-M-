// ULTRASON — mekânlar: gece araba içi (yandan), ultrason odası (cihaz, sedye), dağınık salon.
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
// ---------------------------------------------------------------- gece araba içi (yandan): cam, yol lambaları, gösterge ışığı
const ARB = { oturak: 1330 };
function arabaIci(ctx, t) {
  // dış: gece yolu (camdan)
  const g = ctx.createLinearGradient(0, 200, 0, 1050); g.addColorStop(0, '#141a34'); g.addColorStop(1, '#2a2e4a');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1800);
  ctx.fillStyle = '#1e2030'; ctx.fillRect(-700, 880, W + 1400, 200);
  for (let k = 0; k < 5; k++) {                    // yavaşça geçen sokak lambaları
    const x = ((k * 420 - t * 160) % 2100 + 2100) % 2100 - 700;
    tup(ctx, [[x, 900], [x, 520]], 10, '#3a3e50', false); tup(ctx, [[x, 520], [x + 70, 500]], 8, '#3a3e50', false);
    const lg = ctx.createRadialGradient(x + 70, 510, 4, x + 70, 510, 90); lg.addColorStop(0, 'rgba(255,214,140,0.9)'); lg.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x + 70, 510, 90, 0, Math.PI * 2); ctx.fill();
  }
  // iç: tavan, kapı, direkler (koyu)
  ctx.fillStyle = '#1a1a20';
  ctx.beginPath(); ctx.moveTo(-700, -700); ctx.lineTo(W + 700, -700); ctx.lineTo(W + 700, 330); ctx.quadraticCurveTo(540, 240, -100, 330); ctx.lineTo(-700, 420); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-700, 1040); ctx.lineTo(W + 700, 1040); ctx.lineTo(W + 700, 2600); ctx.lineTo(-700, 2600); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1000, 300); ctx.lineTo(1080, 300); ctx.lineTo(1160, 1040); ctx.lineTo(1080, 1040); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-100, 330); ctx.lineTo(-20, 330); ctx.lineTo(120, 1040); ctx.lineTo(40, 1040); ctx.closePath(); ctx.fill();
  // kapı paneli, koltuk
  ctx.fillStyle = '#24242c'; ctx.fillRect(-700, 1040, W + 1400, 60);
  ctx.beginPath(); ctx.roundRect(640, 520, 300, 900, 80); boya(ctx, '#2e2e36', '#0e0e12', 6);
  ctx.beginPath(); ctx.roundRect(700, 400, 200, 150, 40); boya(ctx, '#2e2e36', '#0e0e12', 6);
}
function arabaOn(ctx, t) {
  // gösterge paneli + direksiyon (sürücünün önünde, sol)
  ctx.beginPath(); ctx.moveTo(-700, 1020); ctx.lineTo(300, 1020); ctx.quadraticCurveTo(380, 1040, 380, 1140); ctx.lineTo(380, 2600); ctx.lineTo(-700, 2600); ctx.closePath(); boya(ctx, '#202028', '#0e0e12', 6);
  for (const [x, y, r] of [[120, 1110, 46], [230, 1110, 40]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); boya(ctx, '#0e1410', '#3a6a4a', 4); ctx.strokeStyle = '#7ef0a8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r - 12, Math.PI * 0.8, Math.PI * (1.3 + 0.1 * Math.sin(t * 0.7))); ctx.stroke(); }
  ctx.fillStyle = 'rgba(126,240,168,0.12)'; ctx.beginPath(); ctx.ellipse(180, 1110, 200, 80, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(380, 1060); ctx.rotate(-0.25);
  ctx.beginPath(); ctx.ellipse(0, 0, 60, 190, 0, 0, Math.PI * 2); ctx.strokeStyle = '#0e0e12'; ctx.lineWidth = 40; ctx.stroke(); ctx.strokeStyle = '#34343c'; ctx.lineWidth = 28; ctx.stroke();
  ctx.restore();
}
// ---------------------------------------------------------------- ultrason odası
const KLN = { zemin: 1600 };
function ultrasonOdasi(ctx, t) {
  ctx.fillStyle = '#d6e6ec'; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.fillStyle = '#c4dae2'; ctx.fillRect(-700, 1080, W + 1400, 520);
  ctx.beginPath(); ctx.rect(-700, 1068, W + 1400, 18); boya(ctx, '#a9c8d3', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(60, 200, 360, 96, 16); boya(ctx, '#ffffff', KONTUR, 6); yaziKonturlu(ctx, 'ULTRASON', 240, 250, 52, '#3e6fb0', 0);
  // muayene sedyesi (sağ)
  ctx.beginPath(); ctx.roundRect(720, 1180, 520, 90, 30); boya(ctx, '#f4f0ea', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(1060, 1110, 180, 90, 30); boya(ctx, '#ffffff', KONTUR, 5);
  for (const x of [780, 1180]) tup(ctx, [[x, 1270], [x, KLN.zemin]], 18, '#a6adb6');
  ctx.fillStyle = '#e6e2d8'; ctx.fillRect(-700, KLN.zemin, W + 1400, 1400);
  ctx.strokeStyle = rgba(KONTUR, 0.18); ctx.lineWidth = 4; for (let x = -660; x < W + 700; x += 140) { ctx.beginPath(); ctx.moveTo(x, KLN.zemin); ctx.lineTo(x - 60, 2600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, KLN.zemin); ctx.lineTo(W + 700, KLN.zemin); boya(ctx, null, rgba(KONTUR, 0.6), 5);
}
// ultrason cihazı: ayak + ekran (yelpaze görüntü, içinde bebek silueti) + "ERKEK" etiketi
function ultrasonCihazi(ctx, x, y, t, etiket = 0) {
  ctx.beginPath(); ctx.roundRect(x - 120, y + 300, 240, 300, 20); boya(ctx, '#eef2f4', KONTUR, 6);
  tup(ctx, [[x, y + 220], [x, y + 300]], 30, '#a6adb6');
  ctx.beginPath(); ctx.roundRect(x - 230, y - 160, 460, 380, 22); boya(ctx, '#5a6270', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x - 205, y - 136, 410, 316, 10); boya(ctx, '#0e1218', KONTUR, 4);
  ctx.save(); ctx.beginPath(); ctx.rect(x - 203, y - 134, 406, 312); ctx.clip();
  ctx.beginPath(); ctx.moveTo(x, y - 120); ctx.arc(x, y - 120, 290, Math.PI * 0.3, Math.PI * 0.7); ctx.closePath(); ctx.fillStyle = '#3a3e44'; ctx.fill();
  // bebek silueti (yan profil)
  ctx.fillStyle = '#c8ccd0'; ctx.beginPath(); ctx.arc(x - 40, y + 40, 50, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 40, y + 70, 70, 45, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 90, y + 110, 30, 18, 0.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let k = 0; k < 30; k++) { const a = Math.PI * (0.32 + (k * 0.37 % 0.36)), r = 60 + (k * 47 % 220); ctx.fillRect(x + Math.cos(a) * r, y - 120 + Math.sin(a) * r, 6, 3); }
  ctx.restore();
  if (etiket > 0.01) { ctx.save(); ctx.globalAlpha = etiket; ctx.beginPath(); ctx.roundRect(x - 110, y - 120, 220, 64, 12); boya(ctx, '#3e6fb0', '#ffffff', 4); yaziKonturlu(ctx, 'ERKEK ♂', x, y - 86, 40, '#ffffff', 0); ctx.restore(); }
  // prob ve klavye
  ctx.beginPath(); ctx.roundRect(x - 200, y + 240, 400, 50, 10); boya(ctx, '#dfe4e8', KONTUR, 5);
}
// ---------------------------------------------------------------- dağınık salon (oğlanın verdiği zarar)
const SLN = { zemin: 1600 };
function daginikSalon(ctx, t) {
  ctx.fillStyle = '#efe2c8'; ctx.fillRect(-700, -700, W + 1400, 2400);
  // duvara karalamalar (pastel boya)
  ctx.lineCap = 'round'; ctx.lineWidth = 12;
  for (const [renk, yol] of [['#e2504f', [[120, 520], [220, 440], [300, 560], [400, 450]]], ['#3e6fb0', [[600, 380], [700, 520], [760, 400], [860, 560], [950, 430]]], ['#5fa05a', [[150, 800], [260, 760], [330, 860]]]]) {
    ctx.strokeStyle = renk; ctx.beginPath(); ctx.moveTo(...yol[0]); for (const p of yol.slice(1)) ctx.lineTo(...p); ctx.stroke();
  }
  ctx.save(); ctx.translate(140, -260); ctx.strokeStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(820, 820, 70, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(800, 800); ctx.lineTo(800, 805); ctx.moveTo(840, 800); ctx.lineTo(840, 805); ctx.stroke(); ctx.beginPath(); ctx.arc(820, 830, 34, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore();
  // eğri tablo
  ctx.save(); ctx.translate(430, 700); ctx.rotate(0.22); ctx.beginPath(); ctx.rect(-110, -80, 220, 160); boya(ctx, '#8a5a3c', KONTUR, 6); ctx.beginPath(); ctx.rect(-90, -60, 180, 120); boya(ctx, '#a8cbe0', KONTUR, 4); ctx.restore();
  // kanepe
  ctx.beginPath(); ctx.roundRect(520, 1130, 520, 300, 40); boya(ctx, '#5b7fa6', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(500, 1330, 560, 150, 30); boya(ctx, '#6f93b8', KONTUR, 7);
  ctx.beginPath(); ctx.rect(520, 1480, 520, 120); boya(ctx, '#4a6a8f', KONTUR, 7);
  ctx.fillStyle = '#b07a48'; ctx.fillRect(-700, SLN.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, SLN.zemin); ctx.lineTo(W + 700, SLN.zemin); boya(ctx, null, KONTUR, 6);
}
function kanepeKol(ctx) { for (const x of [460, 1020]) { ctx.beginPath(); ctx.roundRect(x, 1260, 90, 340, 32); boya(ctx, '#4f7096', KONTUR, 7); } }

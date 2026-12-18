// UYUYAN ÖĞRENCİ — mekânlar: çalışma odası, sınıf, öğrencinin evi, buzdağı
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
// ---------------------------------------------------------------- anlatıcının çalışma odası: kitaplık, koltuk, lamba
const CAL = { zemin: 1600, oturak: 1360 };
function calismaOdasi(ctx, t) {
  ctx.fillStyle = '#e9dcc6'; ctx.fillRect(-700, -700, W + 1400, 3200);
  // kitaplık
  ctx.beginPath(); ctx.rect(-260, 260, 620, 1340); boya(ctx, '#8a5a3a', KONTUR, 7);
  const r = rastgele(5), renk = ['#c0444e', '#3e6fb0', '#5a9a4a', '#d9a441', '#7a5a9a', '#e8e0cc'];
  for (let s = 0; s < 5; s++) {
    const y = 300 + s * 250; ctx.beginPath(); ctx.rect(-230, y, 560, 220); boya(ctx, '#5a3a28', KONTUR, 5);
    for (let x = -220; x < 310;) { const w = 26 + r() * 26, h = 140 + r() * 70; ctx.beginPath(); ctx.rect(x, y + 220 - h, w, h); boya(ctx, renk[Math.floor(r() * 6)], KONTUR, 4); x += w + 4; }
  }
  // pencere + bitki
  ctx.beginPath(); ctx.rect(640, 380, 360, 440); boya(ctx, '#cfe6f2', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(820, 380); ctx.lineTo(820, 820); ctx.stroke();
  daireKumesi(ctx, [[1060, 1300, 90], [1000, 1360, 70], [1110, 1370, 70]], '#6aa056', 5);
  ctx.beginPath(); ctx.moveTo(980, CAL.zemin); ctx.lineTo(960, 1400); ctx.lineTo(1150, 1400); ctx.lineTo(1130, CAL.zemin); ctx.closePath(); boya(ctx, '#c86a4a', KONTUR, 5);
  const g = ctx.createRadialGradient(820, 900, 40, 820, 900, 700); g.addColorStop(0, 'rgba(255,230,170,0.25)'); g.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#9a6a44'; ctx.fillRect(-700, CAL.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, CAL.zemin); ctx.lineTo(W + 700, CAL.zemin); boya(ctx, null, KONTUR, 6);
}
function koltukArka(ctx, x) {
  ctx.beginPath(); ctx.roundRect(x - 330, 900, 660, 560, 80); boya(ctx, '#8a3a3a', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.roundRect(x - 290, 940, 580, 90, 40); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x - 300, CAL.oturak - 20, 600, 80, 26); boya(ctx, '#9a4646', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x - 310, CAL.oturak + 50, 620, 160); boya(ctx, '#7a3030', KONTUR, 7);
}
function koltukOn(ctx, x) { for (const sg of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + sg * 330 - 60, 1180, 120, 400, 46); boya(ctx, '#7a3030', KONTUR, 7); } }
// ---------------------------------------------------------------- sınıf: pencereler, pano, saat, kapı; öğrenciler kameraya bakar
const SNF = { arka: 1170, on: 1400 };
function sinif(ctx, t) {
  ctx.fillStyle = '#e6eedc'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#cfdcc4'; ctx.fillRect(-700, 980, W + 1400, 400);
  ctx.beginPath(); ctx.moveTo(-700, 980); ctx.lineTo(W + 700, 980); boya(ctx, null, KONTUR, 4);
  // pencereler (solda)
  for (const x of [-360, -20]) { ctx.beginPath(); ctx.rect(x, 330, 280, 520); boya(ctx, '#cfe6f2', KONTUR, 7); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 140, 330); ctx.lineTo(x + 140, 850); ctx.moveTo(x, 590); ctx.lineTo(x + 280, 590); ctx.stroke(); }
  // pano + kâğıtlar
  ctx.beginPath(); ctx.rect(360, 400, 380, 300); boya(ctx, '#c8945a', KONTUR, 7);
  for (const [x, y, r, a] of [[400, 430, '#ffffff', -0.05], [520, 450, '#fff3a6', 0.06], [630, 425, '#bfe0f0', -0.04], [430, 570, '#f6c6d0', 0.04], [580, 580, '#ffffff', -0.06]]) { ctx.save(); ctx.translate(x + 45, y + 50); ctx.rotate(a); ctx.beginPath(); ctx.rect(-45, -50, 90, 100); boya(ctx, r, KONTUR, 4); ctx.restore(); }
  // saat
  daire(ctx, 860, 420, 62, '#ffffff', 7); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(860, 420); ctx.lineTo(860, 380); ctx.moveTo(860, 420); ctx.lineTo(890, 430); ctx.stroke();
  // kapı (sağda)
  ctx.beginPath(); ctx.rect(980, 640, 300, 820); boya(ctx, '#a8784e', KONTUR, 7);
  ctx.beginPath(); ctx.rect(1020, 690, 120, 200); boya(ctx, '#cfe6f2', KONTUR, 5); daire(ctx, 1000, 1080, 16, '#f2c14e', 4);
  // zemin
  ctx.fillStyle = '#c9b48e'; ctx.fillRect(-700, 1290, W + 1400, 1400);
  ctx.strokeStyle = 'rgba(120,100,70,0.3)'; ctx.lineWidth = 3; for (let y = 1330; y < 2400; y += 70) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, 1290); ctx.lineTo(W + 700, 1290); boya(ctx, null, KONTUR, 5);
}
// sıra (önden): üst tabla y, genişlik w, yükseklik h
function sira(ctx, x, y, w, h) {
  ctx.beginPath(); ctx.rect(x - w / 2, y + 20, w, h); boya(ctx, '#c08a54', KONTUR, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x - w / 2 + 10, y + 30, w - 20, h * 0.4);
  ctx.beginPath(); ctx.roundRect(x - w / 2 - 14, y, w + 28, 30, 8); boya(ctx, '#d8a26a', KONTUR, 6);
}
// ---------------------------------------------------------------- öğrencinin evi (anı): loş koridor, kapı
const EVK = { zemin: 1560 };
function evKoridor(ctx, t, kapi = 0) {
  ctx.fillStyle = '#cdbfae'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#bfb09e'; for (let x = -660; x < W + 700; x += 150) ctx.fillRect(x, -700, 70, EVK.zemin + 700);
  // askılık (boş)
  tup(ctx, [[60, 760], [360, 760]], 14, '#6a4a30');
  for (const x of [110, 210, 310]) { ctx.beginPath(); ctx.arc(x, 790, 18, Math.PI, 0, true); ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.stroke(); }
  // çerçeve (aile fotoğrafı, soyut)
  ctx.beginPath(); ctx.rect(440, 520, 220, 180); boya(ctx, '#f2e6cc', KONTUR, 6);
  for (const [x, r] of [[490, 26], [550, 22], [610, 18]]) { daire(ctx, x, 600, r, '#d8b090', 4); ctx.beginPath(); ctx.ellipse(x, 600 + r + 30, r * 1.3, 30, 0, Math.PI, 0); boya(ctx, '#9ab0c8', KONTUR, 4); }
  // dış kapı (sağda): açık → dışarıda soğuk akşam ışığı
  ctx.beginPath(); ctx.rect(820, 740, 320, 820); boya(ctx, '#7a8aa8', KONTUR, 7);
  ctx.save(); ctx.translate(820, 740); ctx.scale(1 - 0.8 * kapi, 1); ctx.beginPath(); ctx.rect(0, 0, 320, 820); boya(ctx, '#6a4a3a', KONTUR, 7); daire(ctx, 280, 430, 16, '#f2c14e', 4); ctx.restore();
  ctx.fillStyle = '#8a7a66'; ctx.fillRect(-700, EVK.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, EVK.zemin); ctx.lineTo(W + 700, EVK.zemin); boya(ctx, null, KONTUR, 6);
}
function loskaplama(ctx, a = 0.16) { ctx.fillStyle = `rgba(40,40,70,${a})`; ctx.fillRect(-700, -700, W + 1400, 3200); }
// evde akşam: masa lambası, pencerede gece
function evAksam(ctx, t) {
  ctx.fillStyle = '#d8c6b0'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.beginPath(); ctx.rect(560, 360, 380, 440); boya(ctx, '#2a3258', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(750, 360); ctx.lineTo(750, 800); ctx.stroke();
  daire(ctx, 860, 450, 30, '#f4eec8', 0); for (const [x, y] of [[620, 420], [700, 520], [640, 640], [880, 700]]) daire(ctx, x, y, 5, '#f4eec8', 0);
  ctx.fillStyle = '#c86a5a'; ctx.fillRect(530, 340, 50, 480); ctx.fillRect(920, 340, 50, 480);
  // lamba
  tup(ctx, [[160, 1560], [160, 820]], 12, '#5a4a40');
  ctx.beginPath(); ctx.moveTo(90, 830); ctx.lineTo(230, 830); ctx.lineTo(200, 720); ctx.lineTo(120, 720); ctx.closePath(); boya(ctx, '#f6e2a8', KONTUR, 6);
  const g = ctx.createRadialGradient(160, 820, 30, 160, 820, 760); g.addColorStop(0, 'rgba(255,220,150,0.35)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#9a7a5a'; ctx.fillRect(-700, 1560, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, 1560); ctx.lineTo(W + 700, 1560); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#5a7a9a'; ctx.beginPath(); ctx.ellipse(560, 1640, 440, 70, 0, 0, Math.PI * 2); ctx.fill();
}
// ---------------------------------------------------------------- buzdağı: su üstünde küçük uç (davranış), altında büyük gövde (gerekçe)
function buzdagi(ctx, t, alt = 1) {
  const g = ctx.createLinearGradient(0, -400, 0, 900); g.addColorStop(0, '#9cc8e6'); g.addColorStop(1, '#dcebf4');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1600);
  const su = 900, d = ctx.createLinearGradient(0, su, 0, 2200); d.addColorStop(0, '#3e86b4'); d.addColorStop(1, '#1e3e6a');
  ctx.fillStyle = d; ctx.fillRect(-700, su, W + 1400, 2000);
  // su altı gövde
  ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * alt;
  ctx.beginPath(); ctx.moveTo(300, su); ctx.lineTo(120, 1150); ctx.lineTo(60, 1450); ctx.lineTo(220, 1760); ctx.lineTo(560, 1860); ctx.lineTo(900, 1700); ctx.lineTo(1000, 1380); ctx.lineTo(900, 1100); ctx.lineTo(780, su); ctx.closePath(); boya(ctx, '#a8d4ea', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(300, su + 40); ctx.lineTo(180, 1200); ctx.lineTo(320, 1150); ctx.closePath(); ctx.fill();
  ctx.restore();
  // su üstü uç
  ctx.beginPath(); ctx.moveTo(330, su); ctx.lineTo(460, 700); ctx.lineTo(540, 760); ctx.lineTo(620, 640); ctx.lineTo(760, su); ctx.closePath(); boya(ctx, '#f4fafd', KONTUR, 7);
  ctx.fillStyle = '#d6eaf4'; ctx.beginPath(); ctx.moveTo(620, 640); ctx.lineTo(760, su); ctx.lineTo(640, su); ctx.closePath(); ctx.fill();
  // dalga çizgisi
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.beginPath();
  for (let x = -700; x <= W + 700; x += 20) { const y = su + 6 * Math.sin(x * 0.03 + t * 1.6); if (x === -700) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.stroke();
}

// EBE OLUR MUYUM — mekânlar: anlatıcının odası (selfie), gencin yatak odası, sınav salonu, doğumhane.
// Renkler düz ve doygunluğu düşük; arka planlar sade (göz yormasın). Dünya ölçüsü: 1080 genişlik.

// ---------------------------------------------------------------- anlatıcının odası (selfie): açık duvar, tavan köşesi, raf
function odaSelfie(ctx, t) {
  ctx.fillStyle = '#ebe5dc'; ctx.fillRect(-600, -600, W + 1200, 3200);
  ctx.fillStyle = '#e1d9ce'; ctx.fillRect(1010, -600, 800, 3200);              // sağdaki duvar (köşenin ötesi, gölgede)
  ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1010, 60); ctx.lineTo(1010, 2600); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-600, -600); ctx.lineTo(1800, -600); ctx.lineTo(1800, -20); ctx.lineTo(1010, 60); ctx.lineTo(-600, 300); ctx.closePath();
  ctx.fillStyle = '#d8d0c4'; ctx.fill();                                         // tavan (sol üstte çapraz kenar)
  ctx.beginPath(); ctx.moveTo(-600, 300); ctx.lineTo(1010, 60); ctx.lineTo(1800, -20); ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 5; ctx.stroke();
  const g = ctx.createRadialGradient(820, 300, 40, 820, 380, 900);              // pencereden gelen yumuşak ışık
  g.addColorStop(0, 'rgba(255,246,226,0.55)'); g.addColorStop(1, 'rgba(255,246,226,0)');
  ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, 2400);
  // sol duvarda çerçeveli resim (soyut tepeler)
  ctx.beginPath(); ctx.rect(40, 470, 210, 260); boya(ctx, '#b48a62', KONTUR, 6);
  ctx.beginPath(); ctx.rect(60, 490, 170, 220); boya(ctx, '#f3ead8', KONTUR, 4);
  ctx.fillStyle = '#9cc7c0'; ctx.beginPath(); ctx.moveTo(60, 710); ctx.quadraticCurveTo(110, 600, 160, 650); ctx.quadraticCurveTo(200, 600, 230, 640); ctx.lineTo(230, 710); ctx.closePath(); ctx.fill();
  daire(ctx, 185, 555, 22, '#f2b84b', 3);
  // sağda raf: saksı + kitaplar
  ctx.beginPath(); ctx.roundRect(800, 640, 200, 22, 6); boya(ctx, '#a97a52', KONTUR, 6);
  for (const [x, h, c] of [[812, 96, '#5f86b8'], [842, 112, '#d9785e'], [874, 86, '#e8c15a']]) { ctx.beginPath(); ctx.rect(x, 640 - h, 28, h); boya(ctx, c, KONTUR, 5); }
  ctx.beginPath(); ctx.moveTo(925, 640); ctx.lineTo(918, 580); ctx.lineTo(986, 580); ctx.lineTo(979, 640); ctx.closePath(); boya(ctx, '#d28a5a', KONTUR, 5);
  for (const [a, L] of [[-2.1, 70], [-1.7, 86], [-1.35, 80], [-1.0, 64], [-2.5, 52]]) {
    const x0 = 952, y0 = 582, x1 = x0 + Math.cos(a + Math.sin(t * 0.8) * 0.03) * L, y1 = y0 + Math.sin(a) * L;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 10, (y0 + y1) / 2, x1, y1); ctx.strokeStyle = KONTUR; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#6fa95a'; ctx.lineWidth = 12; ctx.stroke();
  }
}

// ---------------------------------------------------------------- gencin yatak odası: mavi duvar, pencere, poster, yatak
const YATAK = { oturak: 1300, x0: 230, x1: 1180 };
function yatakOdasi(ctx, t) {
  ctx.fillStyle = '#cfe0ea'; ctx.fillRect(-600, -600, W + 1200, 3200);
  ctx.fillStyle = '#c3d6e2'; for (let x = -560; x < W + 600; x += 120) ctx.fillRect(x, -600, 40, 3200);
  // pencere (solda): gökyüzü + bulut, iki yanda perde
  ctx.beginPath(); ctx.rect(30, 300, 300, 380); boya(ctx, '#bfe3f5', KONTUR, 7);
  daireKumesi(ctx, [[130 + Math.sin(t * 0.3) * 6, 430, 34], [175 + Math.sin(t * 0.3) * 6, 415, 42], [220 + Math.sin(t * 0.3) * 6, 432, 30]], '#ffffff', 4);
  ctx.beginPath(); ctx.moveTo(180, 300); ctx.lineTo(180, 680); ctx.moveTo(30, 490); ctx.lineTo(330, 490); boya(ctx, null, KONTUR, 7);
  for (const [x0, x1] of [[0, 70], [290, 360]]) { ctx.beginPath(); ctx.moveTo(x0, 270); ctx.lineTo(x1, 270); ctx.quadraticCurveTo(x1 - 10, 520, x1 + 8, 740); ctx.lineTo(x0 - 8, 740); ctx.closePath(); boya(ctx, '#f2c76e', KONTUR, 6); }
  ctx.beginPath(); ctx.roundRect(-20, 256, 400, 20, 8); boya(ctx, '#a97a52', KONTUR, 5);
  // poster (sağ üst): yıldız ve kalp
  ctx.save(); ctx.translate(860, 470); ctx.rotate(derece(3));
  ctx.beginPath(); ctx.rect(-110, -140, 220, 280); boya(ctx, '#fbf3e4', KONTUR, 6);
  kalp(ctx, 0, -10, 80, 1, 0, '#f29bb5'); yildiz(ctx, -55, 85, 22, '#f2b84b', 4); yildiz(ctx, 55, 80, 16, '#8fd3f4', 4);
  ctx.restore();
  // yatak: başlık + şilte + yorgan
  ctx.beginPath(); ctx.roundRect(YATAK.x0, 900, YATAK.x1 - YATAK.x0, 430, [40, 40, 0, 0]); boya(ctx, '#8a6248', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(YATAK.x0 + 30, 940, YATAK.x1 - YATAK.x0 - 60, 120, 30); boya(ctx, '#a07558', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(780, 1080, 300, 120, 50); boya(ctx, '#fbf7ef', KONTUR, 6);       // yastık
  ctx.fillStyle = '#d9cfbf'; ctx.fillRect(-600, 1560, W + 1200, 1400);                         // zemin
  ctx.beginPath(); ctx.moveTo(-600, 1560); ctx.lineTo(W + 600, 1560); boya(ctx, null, KONTUR, 6);
}
function yatakOn(ctx) {
  ctx.beginPath(); ctx.roundRect(YATAK.x0 - 20, YATAK.oturak - 10, YATAK.x1 - YATAK.x0 + 40, 140, 30); boya(ctx, '#fbf7ef', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(YATAK.x0 + 380, YATAK.oturak - 30, YATAK.x1 - YATAK.x0 - 340, 200, 40); boya(ctx, '#7fa7d6', KONTUR, 7);   // yorgan
  ctx.strokeStyle = '#6b93c4'; ctx.lineWidth = 8; for (let x = YATAK.x0 + 450; x < YATAK.x1; x += 90) { ctx.beginPath(); ctx.moveTo(x, YATAK.oturak - 20); ctx.lineTo(x - 10, YATAK.oturak + 160); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(YATAK.x0 - 20, YATAK.oturak + 130, YATAK.x1 - YATAK.x0 + 40, 160); boya(ctx, '#8a6248', KONTUR, 7);
}

// ---------------------------------------------------------------- sınav salonu: yeşil tahta (KPSS), saat, sıra
const SINIF = { masaUst: 1150, masaOn: 1260, masaAlt: 1600 };
function sinif(ctx, t) {
  ctx.fillStyle = '#dbe6cf'; ctx.fillRect(-600, -600, W + 1200, 3200);
  ctx.fillStyle = '#cfdcc2'; ctx.fillRect(-600, 1000, W + 1200, 800);
  ctx.beginPath(); ctx.moveTo(-600, 1000); ctx.lineTo(W + 600, 1000); ctx.strokeStyle = rgba(KONTUR, 0.3); ctx.lineWidth = 5; ctx.stroke();
  // tahta
  ctx.beginPath(); ctx.roundRect(70, 200, 940, 560, 18); boya(ctx, '#b8875a', KONTUR, 8);
  ctx.beginPath(); ctx.rect(100, 230, 880, 500); boya(ctx, '#355f4c', KONTUR, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.ellipse(380, 360, 260, 90, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.92;
  ctx.font = `800 150px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f4f1e6'; ctx.fillText('KPSS', 540, 380);
  ctx.font = `700 54px ${YAZI_TIPI}`; ctx.fillStyle = '#e9e4d2'; ctx.fillText('SINAV GÜNÜ', 540, 500);
  ctx.strokeStyle = '#e9e4d2'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(330, 545); ctx.lineTo(750, 545); ctx.stroke();
  ctx.font = `700 44px ${YAZI_TIPI}`; ctx.fillStyle = '#d8e3d6'; ctx.fillText('2 + 2 = ?', 250, 640); ctx.fillText('x² … ?', 820, 640);
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(120, 752, 840, 24, 6); boya(ctx, '#a97a52', KONTUR, 5);           // tebeşirlik
  ctx.beginPath(); ctx.roundRect(240, 738, 60, 16, 6); boya(ctx, '#fbf7ef', KONTUR, 3);
  // duvar saati (sağ üst)
  ctx.save(); ctx.translate(960, 110);
  daire(ctx, 0, 0, 62, '#fbf7ef', 6); ctx.strokeStyle = KONTUR; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 46, Math.sin(a) * 46); ctx.lineTo(Math.cos(a) * 54, Math.sin(a) * 54); ctx.stroke(); }
  const dk = -1.4 + t * 0.2; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-2.4) * 26, Math.sin(-2.4) * 26); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(dk) * 40, Math.sin(dk) * 40); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#b9b2a6'; ctx.fillRect(-600, 1500, W + 1200, 1400);                         // zemin
}
// sıra: üst yüzey (hafif perspektif) + ön panel; oturanın bacaklarını örter
function sira(ctx) {
  const { masaUst: u, masaOn: o, masaAlt: a } = SINIF;
  ctx.beginPath(); ctx.rect(250, o, 580, a - o); boya(ctx, '#9c7250', KONTUR, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.fillRect(254, o + 4, 572, 40);
  ctx.beginPath(); ctx.moveTo(250, u); ctx.lineTo(830, u); ctx.lineTo(880, o); ctx.lineTo(200, o); ctx.closePath(); boya(ctx, '#d3a676', KONTUR, 7);
  ctx.beginPath(); ctx.rect(200, o, 680, 26); boya(ctx, '#b88a5e', KONTUR, 6);
}
// cevap kâğıdı sıranın üstünde: dört köşesi (perspektifli)
const KAGIT = [[380, 1162], [640, 1162], [655, 1248], [362, 1248]];
function cevapKagidi(ctx, t, isaretler = 0) {
  ctx.beginPath(); duzYol(ctx, KAGIT); boya(ctx, '#fbf9f2', KONTUR, 5);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
    const u = (c + 0.6) / 5.6, v = (r + 0.7) / 4.6;
    const x = kar(kar(KAGIT[0][0], KAGIT[1][0], u), kar(KAGIT[3][0], KAGIT[2][0], u), v), y = kar(KAGIT[0][1], KAGIT[3][1], v);
    ctx.beginPath(); ctx.ellipse(x, y, 11, 6, 0, 0, Math.PI * 2);
    const dolu = (r * 5 + c) < isaretler && (r * 7 + c * 3) % 5 === 1;
    if (dolu) boya(ctx, '#3a3a40', KONTUR, 2); else { ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.lineWidth = 2; ctx.stroke(); }
  }
}

// ---------------------------------------------------------------- doğumhane: nane yeşili duvar, panjurlu pencere, monitör
const DOGUM = { zemin: 1600 };
function dogumhane(ctx, t) {
  ctx.fillStyle = '#d6ede4'; ctx.fillRect(-600, -600, W + 1200, 3200);
  ctx.fillStyle = '#c3e2d6'; ctx.fillRect(-600, 1080, W + 1200, 600);
  ctx.beginPath(); ctx.rect(-600, 1068, W + 1200, 18); boya(ctx, '#a9d3c4', KONTUR, 5);
  // panjurlu pencere (sol)
  ctx.beginPath(); ctx.rect(-40, 300, 330, 420); boya(ctx, '#f6fbff', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.rect(-40, 300, 330, 420); ctx.clip();
  ctx.fillStyle = '#bfe3f5'; ctx.fillRect(-40, 300, 330, 420);
  for (let y = 318; y < 720; y += 34) { ctx.beginPath(); ctx.rect(-40, y, 330, 16); boya(ctx, '#f4f1ea', rgba(KONTUR, 0.55), 2); }
  ctx.restore();
  ctx.beginPath(); ctx.rect(-40, 300, 330, 420); boya(ctx, null, KONTUR, 7);
  // tabela
  ctx.beginPath(); ctx.roundRect(400, 170, 380, 96, 16); boya(ctx, '#ffffff', KONTUR, 6);
  ctx.font = `800 50px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#3f8f8a'; ctx.fillText('DOĞUMHANE', 590, 222);
  // monitör (sağ): ayak + ekran + yavaşça akan kalp ritmi
  ctx.beginPath(); ctx.rect(955, 640, 22, 420); boya(ctx, '#a6adb6', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(840, 400, 250, 210, 18); boya(ctx, '#5a6270', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(862, 420, 206, 150, 10); boya(ctx, '#1f3a36', KONTUR, 4);
  ctx.save(); ctx.beginPath(); ctx.rect(864, 422, 202, 146); ctx.clip();
  ctx.strokeStyle = '#7ef0a8'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath();
  for (let x = 0; x <= 206; x += 3) {
    const f = ((x / 206) * 2 - t * 0.9) % 1, ff = f < 0 ? f + 1 : f;
    const y = ff > 0.42 && ff < 0.47 ? -46 * Math.sin((ff - 0.42) / 0.05 * Math.PI) : ff > 0.5 && ff < 0.54 ? 18 * Math.sin((ff - 0.5) / 0.04 * Math.PI) : 0;
    x ? ctx.lineTo(864 + x, 505 + y) : ctx.moveTo(864, 505 + y);
  }
  ctx.stroke(); ctx.restore();
  daire(ctx, 1060, 590, 7, '#7ef0a8', 2);
  // dolap (orta arka)
  ctx.beginPath(); ctx.rect(430, 760, 300, 320); boya(ctx, '#eef3f1', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(580, 760); ctx.lineTo(580, 1080); boya(ctx, null, KONTUR, 5);
  for (const x of [560, 600]) { ctx.beginPath(); ctx.roundRect(x - 4, 890, 8, 50, 4); boya(ctx, '#a6adb6', KONTUR, 3); }
  ctx.fillStyle = '#e6e2d8'; ctx.fillRect(-600, DOGUM.zemin - 60, W + 1200, 1400);                 // zemin karoları
  ctx.strokeStyle = rgba(KONTUR, 0.18); ctx.lineWidth = 4;
  for (let x = -560; x < W + 600; x += 140) { ctx.beginPath(); ctx.moveTo(x, DOGUM.zemin - 60); ctx.lineTo(x - 60, 2400); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-600, DOGUM.zemin - 60); ctx.lineTo(W + 600, DOGUM.zemin - 60); ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.stroke();
}

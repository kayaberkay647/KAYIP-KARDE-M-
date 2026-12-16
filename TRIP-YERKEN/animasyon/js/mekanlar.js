// TRİP YERKEN — mekânlar: mavi perdeli stand-up sahnesi (arkada siyah deri kanepe), çamaşır odası, salon (akşam),
// duvar saati. Renkler düz ve doygunluğu düşük; arka planlar sade (göz yormasın).
const MR = {
  gece: '#24305a', geceAlt: '#3b4a7c', bina: '#1b2447', bina2: '#2a3664', pencereIsik: '#f6d78a', kopru: '#9fb0d6',
  studyoZemin: '#3a3f52', studyoZeminCizgi: '#333847', cerceve: '#1d2233',
  kapi: '#fbf8f2', kapiCerceve: '#c9a27a', koridor: '#cdb995',
  parke: '#c98f5a', parkeCizgi: '#b27a49', supurgelik: '#a8703f',
  masa: '#c48a55', masaKoyu: '#a46f3f', masaCizgi: '#b17a47',
};
// kanepe/koltuk renk takımları
const KANEPE_R = {
  erkek: { ana: '#5b7fa6', isik: '#6f93b8', koyu: '#4a6a8f' },   // erkeğin salonu: mavi kanepe
  kadin: { ana: '#4fa39a', isik: '#62b6ad', koyu: '#3f8a82' },   // kadının salonu: çağla yeşili kanepe
  studyo: { ana: '#ecebe6', isik: '#f8f7f3', koyu: '#d3d1ca' },  // stüdyo: beyaz koltuk
};

// ------------------------------------------------ talk-show stüdyosu: arkada camlı duvar ve gece şehir manzarası
function studyo(ctx, t) {
  const g = ctx.createLinearGradient(0, -300, 0, 1180);
  g.addColorStop(0, MR.gece); g.addColorStop(1, MR.geceAlt);
  ctx.fillStyle = g; ctx.fillRect(-500, -500, W + 1000, 1700);
  // yıldızlar (sabit)
  const r_ = rastgele(5); ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let k = 0; k < 26; k++) { ctx.beginPath(); ctx.arc(-300 + r_() * 1700, -250 + r_() * 600, 2 + r_() * 2, 0, Math.PI * 2); ctx.fill(); }
  // ay
  daire(ctx, 860, 120, 48, '#f3ead0', 0); ctx.fillStyle = rgba(MR.gece, 0.35); ctx.beginPath(); ctx.arc(878, 108, 40, 0, Math.PI * 2); ctx.fill();
  // uzak binalar
  const r2 = rastgele(9);
  for (const [renk, y0, n, tohum] of [[MR.bina2, 620, 16, 3], [MR.bina, 760, 12, 7]]) {
    let x = -500; const rr = rastgele(tohum);
    while (x < W + 500) {
      const w = 90 + rr() * 110, h = 140 + rr() * 380, y = y0 + 200 - h;
      ctx.fillStyle = renk; ctx.fillRect(x, y, w, 1200 - y);
      ctx.fillStyle = rgba(MR.pencereIsik, renk === MR.bina ? 0.85 : 0.5);
      for (let yy = y + 24; yy < 1150; yy += 46) for (let xx = x + 16; xx < x + w - 20; xx += 30) if (rr() < 0.32) ctx.fillRect(xx, yy, 12, 18);
      x += w + 6;
    }
  }
  // köprü (uzakta, kemer + ışıklar)
  ctx.strokeStyle = rgba(MR.kopru, 0.75); ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-500, 880); ctx.lineTo(W + 500, 880); ctx.stroke();
  for (const cx of [170, 900]) { ctx.beginPath(); ctx.moveTo(cx, 880); ctx.lineTo(cx, 640); ctx.stroke(); }
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-500, 860); ctx.quadraticCurveTo(-170, 650, 170, 640); ctx.quadraticCurveTo(535, 860, 900, 640); ctx.quadraticCurveTo(1240, 650, 1580, 860); ctx.stroke();
  ctx.fillStyle = rgba(MR.pencereIsik, 0.9); for (let x = -480; x < W + 500; x += 60) { ctx.beginPath(); ctx.arc(x, 876, 4, 0, Math.PI * 2); ctx.fill(); }
  // su yansıması
  ctx.fillStyle = rgba('#0f1530', 0.55); ctx.fillRect(-500, 900, W + 1000, 280);
  ctx.strokeStyle = rgba(MR.pencereIsik, 0.25); ctx.lineWidth = 4;
  for (let k = 0; k < 9; k++) { const y = 930 + k * 26, x = -200 + ((k * 263) % 1300); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120, y); ctx.stroke(); }
  // cam doğramaları
  ctx.fillStyle = MR.cerceve;
  for (let x = -460; x < W + 500; x += 300) ctx.fillRect(x, -500, 22, 1700);
  ctx.fillRect(-500, 1090, W + 1000, 22);
  // zemin (halı)
  ctx.fillStyle = MR.studyoZemin; ctx.fillRect(-500, 1180, W + 1000, 1400);
  ctx.strokeStyle = MR.studyoZeminCizgi; ctx.lineWidth = 4; ctx.beginPath();
  for (let k = 1; k < 12; k++) { const y = 1180 + 26 * k + 6 * k * k; ctx.moveTo(-500, y); ctx.lineTo(W + 500, y); }
  ctx.stroke();
  ctx.beginPath(); ctx.rect(-500, 1162, W + 1000, 22); boya(ctx, '#262a38', KONTUR, 6);
  // sol: uzun gövdeli saksı bitkisi
  ctx.beginPath(); ctx.moveTo(-10, 1180); ctx.lineTo(110, 1180); ctx.lineTo(96, 1300); ctx.lineTo(4, 1300); ctx.closePath(); boya(ctx, '#d8d4cc', KONTUR, 6);
  for (const [a, L] of [[-0.5, 210], [-0.15, 280], [0.2, 240], [0.55, 190]]) {
    ctx.save(); ctx.translate(50, 1180); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, -L * 0.55, 30, L * 0.5, 0, 0, Math.PI * 2); boya(ctx, '#4f8a58', KONTUR, 5);
    ctx.strokeStyle = '#3f7248'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -L * 0.95); ctx.stroke();
    ctx.restore();
  }
}
// stüdyo sehpası (yuvarlak, beyaz): üstünde iki fincan
function studyoSehpa(ctx, x, y) {
  ctx.beginPath(); ctx.rect(x - 14, y, 28, 170); boya(ctx, '#e3e1da', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(x, y + 172, 70, 16, 0, 0, Math.PI * 2); boya(ctx, '#e3e1da', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(x, y + 12, 130, 22, 0, 0, Math.PI); ctx.lineTo(x - 130, y); boya(ctx, '#d3d1ca', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(x, y, 130, 26, 0, 0, Math.PI * 2); boya(ctx, '#f8f7f3', KONTUR, 6);
  for (const dx of [-50, 45]) {
    ctx.beginPath(); ctx.moveTo(x + dx - 24, y - 50); ctx.lineTo(x + dx + 24, y - 50); ctx.lineTo(x + dx + 19, y - 4); ctx.lineTo(x + dx - 19, y - 4); ctx.closePath(); boya(ctx, '#ffffff', KONTUR, 5);
    ctx.beginPath(); ctx.arc(x + dx + 28, y - 30, 11, -1.3, 1.3); boya(ctx, null, KONTUR, 5);
  }
}

function kapi(ctx, x, y, w, h, acik) {
  ctx.beginPath(); ctx.rect(x - 18, y - 18, w + 36, h + 18); boya(ctx, MR.kapiCerceve, KONTUR, 6);
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, MR.koridor, KONTUR, 5);
  ctx.fillStyle = 'rgba(58,42,34,0.12)'; ctx.fillRect(x, y, w, h * 0.12);
  const a = sinirla(acik), pw = w * (1 - 0.78 * a);                    // menteşe solda: açılınca daralır
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + pw, y + 14 * a); ctx.lineTo(x + pw, y + h - 6 * a); ctx.lineTo(x, y + h); ctx.closePath();
  boya(ctx, MR.kapi, KONTUR, 6);
  if (a < 0.6) {
    ctx.beginPath(); ctx.rect(x + pw * 0.14, y + h * 0.08, pw * 0.72, h * 0.36); boya(ctx, null, '#e3dccf', 5);
    ctx.beginPath(); ctx.rect(x + pw * 0.14, y + h * 0.52, pw * 0.72, h * 0.38); boya(ctx, null, '#e3dccf', 5);
    ctx.beginPath(); ctx.roundRect(x + pw - 46, y + h * 0.48, 20, 60, 8); boya(ctx, '#c9ccd2', KONTUR, 4);
  }
}

// ------------------------------------------------ salon (zemin hizası 1180). stil: 'erkek' (akşam, kapı solda) | 'kadin'
function salon(ctx, t, stil = 'erkek', kapiAcik = 0) {
  const erkek = stil === 'erkek';
  const duvar = erkek ? '#d6d9cf' : '#ead9e6', desen = erkek ? '#cbcfc3' : '#e0cadb';
  ctx.fillStyle = duvar; ctx.fillRect(-400, -400, W + 800, 1580 + 400);
  ctx.fillStyle = desen;
  for (let x = -380; x < W + 400; x += 90) ctx.fillRect(x, -400, 34, 1580);           // ince dikey çizgili duvar kâğıdı
  if (erkek) {
    kapi(ctx, 30, 470, 250, 710, kapiAcik);
    // akşam penceresi (sağda): lacivert gök, ay
    ctx.beginPath(); ctx.rect(720, 270, 270, 340); boya(ctx, '#3b4a7c', KONTUR, 6);
    daire(ctx, 900, 350, 30, '#f3ead0', 0);
    ctx.fillStyle = '#26305a'; ctx.fillRect(722, 520, 266, 88);
    ctx.fillStyle = rgba(MR.pencereIsik, 0.8); for (const [x, y] of [[740, 540], [790, 560], [850, 535], [930, 555]]) ctx.fillRect(x, y, 14, 18);
    ctx.strokeStyle = '#fbf7ef'; ctx.lineWidth = 16; ctx.strokeRect(720, 270, 270, 340); ctx.beginPath(); ctx.moveTo(855, 270); ctx.lineTo(855, 610); ctx.stroke();
    ctx.beginPath(); ctx.rect(712, 262, 286, 356); boya(ctx, null, KONTUR, 5);
    for (const [x0, yon] of [[690, 1], [1020, -1]]) { ctx.beginPath(); ctx.moveTo(x0, 230); ctx.lineTo(x0 + yon * 60, 230); ctx.quadraticCurveTo(x0 + yon * 44, 450, x0 + yon * 74, 690); ctx.lineTo(x0, 690); ctx.closePath(); boya(ctx, '#8a9a7a', KONTUR, 6); }
    ctx.beginPath(); ctx.roundRect(660, 216, 390, 22, 10); boya(ctx, '#6b4a34', KONTUR, 5);
    // duvarda çerçeveli poster (gitar silueti yerine sade dağ resmi)
    ctx.beginPath(); ctx.rect(410, 330, 190, 140); boya(ctx, '#f4efe3', KONTUR, 6);
    ctx.beginPath(); ctx.moveTo(425, 455); ctx.lineTo(480, 380); ctx.lineTo(515, 420); ctx.lineTo(545, 390); ctx.lineTo(585, 455); ctx.closePath(); boya(ctx, '#7fa0b8', KONTUR, 4);
    daire(ctx, 560, 365, 14, '#f2b34a', 4);
  } else {
    // gündüz penceresi (solda) + saksı
    ctx.beginPath(); ctx.rect(90, 260, 300, 360); boya(ctx, '#bfe2f2', KONTUR, 6);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(190, 370, 34, 0, Math.PI * 2); ctx.arc(232, 360, 42, 0, Math.PI * 2); ctx.arc(274, 376, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fbf7ef'; ctx.lineWidth = 16; ctx.strokeRect(90, 260, 300, 360); ctx.beginPath(); ctx.moveTo(240, 260); ctx.lineTo(240, 620); ctx.stroke();
    ctx.beginPath(); ctx.rect(82, 252, 316, 376); boya(ctx, null, KONTUR, 5);
    for (const [x0, yon] of [[55, 1], [425, -1]]) { ctx.beginPath(); ctx.moveTo(x0, 220); ctx.lineTo(x0 + yon * 62, 220); ctx.quadraticCurveTo(x0 + yon * 46, 460, x0 + yon * 76, 700); ctx.lineTo(x0, 700); ctx.closePath(); boya(ctx, '#f2c6cf', KONTUR, 6); }
    ctx.beginPath(); ctx.roundRect(30, 206, 420, 22, 10); boya(ctx, '#b88a6a', KONTUR, 5);
    // duvarda iki çerçeve: kalp ve çiçek
    ctx.beginPath(); ctx.rect(560, 320, 170, 170); boya(ctx, '#fffaf2', KONTUR, 6); kalp(ctx, 645, 420, 70, 1, 0, '#f2a0b0');
    ctx.beginPath(); ctx.rect(780, 360, 150, 120); boya(ctx, '#fffaf2', KONTUR, 6);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; daire(ctx, 855 + Math.cos(a) * 22, 420 + Math.sin(a) * 22, 15, '#f6c36a', 4); }
    daire(ctx, 855, 420, 12, '#e5843f', 4);
    // sağda ayaklı lamba
    ctx.beginPath(); ctx.rect(1040, 640, 10, 540); boya(ctx, '#b9a48c', KONTUR, 4);
    ctx.beginPath(); ctx.moveTo(990, 640); ctx.lineTo(1100, 640); ctx.lineTo(1080, 540); ctx.lineTo(1010, 540); ctx.closePath(); boya(ctx, '#fff1cf', KONTUR, 5);
  }
  // zemin
  ctx.fillStyle = erkek ? MR.parke : '#d9b98e'; ctx.fillRect(-400, 1180, W + 800, 1300);
  ctx.strokeStyle = erkek ? MR.parkeCizgi : '#c8a77a'; ctx.lineWidth = 4; ctx.beginPath();
  for (let k = 1; k < 12; k++) { const y = 1180 + 26 * k + 6 * k * k; ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); }
  ctx.stroke();
  ctx.beginPath(); ctx.rect(-400, 1158, W + 800, 26); boya(ctx, erkek ? MR.supurgelik : '#c79c78', KONTUR, 6);
  ctx.fillStyle = erkek ? '#9a8f7f' : '#c7a3c9'; ctx.beginPath(); ctx.ellipse(540, 1400, 470, 78, 0, 0, Math.PI * 2); ctx.fill();   // halı
}

// kanepe/koltuk (önden): oturanlar için oturak hizası KANEPE_OTURAK
const KANEPE_OTURAK = 1235;
function kanepeArka(ctx, x0, x1, r = KANEPE_R.erkek, ust = 900) {
  const w = x1 - x0;
  ctx.beginPath(); ctx.roundRect(x0, ust, w, KANEPE_OTURAK + 60 - ust, 50); boya(ctx, r.ana, KONTUR, 7);
  if (w > 500) { ctx.strokeStyle = r.koyu; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + w / 2, ust + 30); ctx.lineTo(x0 + w / 2, KANEPE_OTURAK); ctx.stroke(); }
  ctx.fillStyle = r.isik; ctx.beginPath(); ctx.roundRect(x0 + 24, ust + 18, w - 48, 28, 14); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x0 - 20, KANEPE_OTURAK - 12, w + 40, 150, 28); boya(ctx, r.isik, KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x0 - 16, KANEPE_OTURAK + 34, w + 32, 100, 22); boya(ctx, r.ana, KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x0 - 6, KANEPE_OTURAK + 128, w + 12, 60, 14); boya(ctx, r.koyu, KONTUR, 6);
  for (const x of [x0 - 80, x1 - 30]) { ctx.beginPath(); ctx.roundRect(x, 1080, 110, KANEPE_OTURAK + 190 - 1080, 40); boya(ctx, r.koyu, KONTUR, 7); }
}
// alçak sehpa (önden): üst yüzü y
function sehpa(ctx, x, y, w, renk = '#b98a5e') {
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.rect(x + s * (w / 2 - 40) - 12, y + 20, 24, 110); boya(ctx, '#8a6444', KONTUR, 5); }
  ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 34, 10); boya(ctx, renk, KONTUR, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x - w / 2 + 14, y + 6, w - 28, 6);
}
// televizyon ışığı: kanepedekilerin üstüne düşen hafif mavi ışık (titremez, çok yavaş nefes alır)
function tvIsigi(ctx, t, x, y, gen, guc = 1) {
  const a = (0.13 + 0.025 * Math.sin(t * 1.3)) * guc;
  const g = ctx.createRadialGradient(x, y, 60, x, y, gen);
  g.addColorStop(0, `rgba(140,190,255,${a})`); g.addColorStop(1, 'rgba(140,190,255,0)');
  ctx.fillStyle = g; ctx.fillRect(x - gen, y - gen, gen * 2, gen * 2);
}

// ------------------------------------------------ masa yakın planı (hafif üstten): ahşap masa, köşede bardak altlığı
function masaYakin(ctx, t) {
  ctx.fillStyle = '#e9dcc6'; ctx.fillRect(-400, -400, W + 800, 1000);                // arkada duvar
  ctx.fillStyle = '#dccbb0'; for (let x = -380; x < W + 400; x += 90) ctx.fillRect(x, -400, 34, 1000);
  ctx.beginPath(); ctx.moveTo(-400, 600); ctx.lineTo(W + 400, 600); ctx.lineTo(W + 400, H + 400); ctx.lineTo(-400, H + 400); ctx.closePath();
  boya(ctx, MR.masa, KONTUR, 8);
  ctx.strokeStyle = MR.masaCizgi; ctx.lineWidth = 5;
  for (let k = 0; k < 9; k++) { const y = 680 + k * 130 + k * k * 6; ctx.beginPath(); ctx.moveTo(-400, y); ctx.bezierCurveTo(200, y + 18, 700, y - 18, W + 400, y + 6); ctx.stroke(); }
  ctx.strokeStyle = MR.masaKoyu; ctx.lineWidth = 4;
  for (const [x, y] of [[230, 900], [760, 1250]]) { ctx.beginPath(); ctx.ellipse(x, y, 60, 18, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y, 30, 8, 0, 0, Math.PI * 2); ctx.stroke(); }
}
// bardak altlığı (hasır, elips): (x, y) merkez
function altlik(ctx, x, y, s = 1) {
  ctx.beginPath(); ctx.ellipse(x, y + 8 * s, 120 * s, 44 * s, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(58,42,34,0.2)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y, 120 * s, 44 * s, 0, 0, Math.PI * 2); boya(ctx, '#e8c98a', KONTUR, 6);
  ctx.strokeStyle = '#cfa964'; ctx.lineWidth = 4;
  for (const k of [0.75, 0.5, 0.25]) { ctx.beginPath(); ctx.ellipse(x, y, 120 * s * k, 44 * s * k, 0, 0, Math.PI * 2); ctx.stroke(); }
}

// ------------------------------------------------ stand-up sahnesi: koyu mavi pileli perde, arkada siyah deri kanepe, sahne zemini 1560
function perdeSahne(ctx, t) {
  ctx.fillStyle = '#23268f'; ctx.fillRect(-500, -500, W + 1000, 2100);
  for (let x = -480, k = 0; x < W + 500; x += 70, k++) {          // pileler: açık/koyu şeritler
    const g = ctx.createLinearGradient(x, 0, x + 70, 0);
    g.addColorStop(0, '#2b30b0'); g.addColorStop(0.45, '#4148d0'); g.addColorStop(1, '#1d2080');
    ctx.fillStyle = g; ctx.fillRect(x, -500, 70, 2100);
  }
  const sp = ctx.createRadialGradient(540, 900, 60, 540, 950, 720);   // yumuşak spot
  sp.addColorStop(0, 'rgba(170,180,255,0.35)'); sp.addColorStop(1, 'rgba(170,180,255,0)');
  ctx.fillStyle = sp; ctx.fillRect(-500, -500, W + 1000, 2100);
  // siyah deri kanepe (arkada, alçak)
  const ky = 1250;
  ctx.beginPath(); ctx.roundRect(60, ky, 960, 230, 40); boya(ctx, '#2e2f35', KONTUR, 7);
  for (const x of [220, 540, 860]) { ctx.beginPath(); ctx.roundRect(x - 150, ky + 26, 300, 150, 26); boya(ctx, '#3a3b42', KONTUR, 5); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(x - 60, ky + 60, 70, 14, -0.1, 0, Math.PI * 2); ctx.fill(); }
  for (const x of [20, 960]) { ctx.beginPath(); ctx.roundRect(x, ky - 40, 100, 300, 34); boya(ctx, '#26272c', KONTUR, 7); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(x + 40, ky + 10, 22, 50, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.rect(60, ky + 200, 960, 60); boya(ctx, '#232429', KONTUR, 6);
  // sahne zemini
  ctx.fillStyle = '#2a2b3a'; ctx.fillRect(-500, 1500, W + 1000, 900);
  ctx.strokeStyle = '#24252f'; ctx.lineWidth = 5;
  for (let k = 1; k < 8; k++) { const y = 1500 + 22 * k + 5 * k * k; ctx.beginPath(); ctx.moveTo(-500, y); ctx.lineTo(W + 500, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-500, 1500); ctx.lineTo(W + 500, 1500); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = 'rgba(200,205,255,0.10)'; ctx.beginPath(); ctx.ellipse(540, 1720, 420, 80, 0, 0, Math.PI * 2); ctx.fill();
}

// ------------------------------------------------ çamaşır odası: fayans duvar, raf (deterjan), zemin 1560
function camasirOdasi(ctx, t) {
  ctx.fillStyle = '#e4eef0'; ctx.fillRect(-500, -500, W + 1000, 2100);
  ctx.strokeStyle = '#cddbde'; ctx.lineWidth = 4; ctx.beginPath();
  for (let y = -460; y < 1560; y += 90) { ctx.moveTo(-500, y); ctx.lineTo(W + 500, y); }
  for (let x = -480; x < W + 500; x += 90) { ctx.moveTo(x, -500); ctx.lineTo(x, 1560); }
  ctx.stroke();
  // raf + deterjan, yumuşatıcı, havlu
  ctx.beginPath(); ctx.rect(120, 560, 520, 22); boya(ctx, '#c9a27a', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(160, 420, 110, 142, 16); boya(ctx, '#f6b04a', KONTUR, 6); ctx.beginPath(); ctx.rect(185, 392, 50, 32); boya(ctx, '#e5574a', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(300, 450, 90, 112, 14); boya(ctx, '#8fd3f4', KONTUR, 6); ctx.beginPath(); ctx.rect(325, 425, 40, 28); boya(ctx, '#ffffff', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(430, 480, 180, 82, 18); boya(ctx, '#f2a0b0', KONTUR, 6); ctx.beginPath(); ctx.roundRect(440, 500, 160, 20, 8); boya(ctx, '#f7c4cf', null, 0);
  // küçük pencere
  ctx.beginPath(); ctx.rect(760, 300, 220, 260); boya(ctx, '#bfe2f2', KONTUR, 6);
  ctx.strokeStyle = '#fbf7ef'; ctx.lineWidth = 14; ctx.strokeRect(760, 300, 220, 260); ctx.beginPath(); ctx.moveTo(870, 300); ctx.lineTo(870, 560); ctx.stroke();
  ctx.beginPath(); ctx.rect(753, 293, 234, 274); boya(ctx, null, KONTUR, 5);
  // zemin
  ctx.fillStyle = '#c9cdd2'; ctx.fillRect(-500, 1560, W + 1000, 900);
  ctx.strokeStyle = '#b7bcc2'; ctx.lineWidth = 4; ctx.beginPath();
  for (let k = 1; k < 9; k++) { const y = 1560 + 24 * k + 6 * k * k; ctx.moveTo(-500, y); ctx.lineTo(W + 500, y); }
  for (let x = -700; x < W + 700; x += 160) { ctx.moveTo(x * 0.6 + 216, 1560); ctx.lineTo(x, 2400); }
  ctx.stroke();
  ctx.beginPath(); ctx.rect(-500, 1540, W + 1000, 24); boya(ctx, '#d9dfe2', KONTUR, 6);
}

// duvar saati: dakika ve saniye ibreleri (saniye 0..60)
function duvarSaati(ctx, x, y, r, dakika, saniye, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.fillStyle = 'rgba(58,42,34,0.2)'; ctx.beginPath(); ctx.arc(6, 8, r + 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r + 12, 0, Math.PI * 2); boya(ctx, '#c9673f', KONTUR, 6);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); boya(ctx, '#fffaf0', KONTUR, 5);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.8, -Math.cos(a) * r * 0.8); ctx.lineTo(Math.sin(a) * r * (i % 3 ? 0.88 : 0.92), -Math.cos(a) * r * (i % 3 ? 0.88 : 0.92)); boya(ctx, null, KONTUR, i % 3 ? 3 : 6); }
  const ibre = (a, L, k, renk) => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * L, -Math.cos(a) * L); ctx.lineCap = 'round'; ctx.strokeStyle = renk; ctx.lineWidth = k; ctx.stroke(); };
  ibre(derece(300) + dakika / 60 * Math.PI / 6, r * 0.5, 10, KONTUR);
  ibre(dakika / 60 * Math.PI * 2, r * 0.72, 7, KONTUR);
  ibre(saniye / 60 * Math.PI * 2, r * 0.8, 3.5, '#e5383b');
  daire(ctx, 0, 0, r * 0.07, '#e5383b', 3);
  ctx.restore();
}

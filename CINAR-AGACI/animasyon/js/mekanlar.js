// ÇINAR AĞACI — mekânlar: sahne (mavi perde + lila puf), piknik alanı (çınar, masa, kamp sandalyesi), kahvehane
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
  // lila kapitone puflar (arkada, alçak)
  for (const [x0, x1] of [[-260, 300], [790, 1340]]) {
    const ky = 1330, h = 190;
    ctx.beginPath(); ctx.roundRect(x0, ky, x1 - x0, h, 34); boya(ctx, '#b9a9d6', KONTUR, 7);
    ctx.save(); ctx.beginPath(); ctx.roundRect(x0, ky, x1 - x0, h, 34); ctx.clip();
    ctx.strokeStyle = 'rgba(90,70,130,0.35)'; ctx.lineWidth = 4;
    for (let x = x0 - 200; x < x1 + 200; x += 90) { ctx.beginPath(); ctx.moveTo(x, ky); ctx.lineTo(x + 190, ky + h); ctx.moveTo(x + 190, ky); ctx.lineTo(x, ky + h); ctx.stroke(); }
    for (let x = x0 + 50; x < x1; x += 90) for (const y of [ky + 48, ky + 143]) { ctx.fillStyle = '#7e6aa6'; ctx.beginPath(); ctx.arc(x + (y > ky + 100 ? 45 : 0), y, 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x0, ky, x1 - x0, 26);
    ctx.restore();
  }
  // sahne zemini
  ctx.fillStyle = '#2a2b3a'; ctx.fillRect(-500, 1500, W + 1000, 900);
  ctx.strokeStyle = '#24252f'; ctx.lineWidth = 5;
  for (let k = 1; k < 8; k++) { const y = 1500 + 22 * k + 5 * k * k; ctx.beginPath(); ctx.moveTo(-500, y); ctx.lineTo(W + 500, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-500, 1500); ctx.lineTo(W + 500, 1500); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = 'rgba(200,205,255,0.10)'; ctx.beginPath(); ctx.ellipse(540, 1720, 420, 80, 0, 0, Math.PI * 2); ctx.fill();
}

// ------------------------------------------------ piknik alanı
// Dünya ölçüsü: zemin y=1700, 1 metre = 265 px (yetişkin R=58 ≈ 1.75 m). Çınar gövdesi x=300; ilk dallar 3 m'de (y=905).
const PIK = { zemin: 1700, M: 265, TX: 300, masaX0: 560, masaX1: 1010, masaUst: 1500, oturak: 1580 };
const metreY = m => PIK.zemin - m * PIK.M;

function piknikArka(ctx, t) {
  const g = ctx.createLinearGradient(0, -2600, 0, 1300);
  g.addColorStop(0, '#8fcdee'); g.addColorStop(0.7, '#c4e7f6'); g.addColorStop(1, '#eaf7fb');
  ctx.fillStyle = g; ctx.fillRect(-1600, -2700, W + 3200, 4100);
  // bulutlar: çok yavaş kayar
  for (const [x, y, s] of [[-300, -1700, 1.3], [700, -1250, 1], [1300, -2050, 1.2], [180, -400, 0.8], [1150, 250, 0.7], [-700, 500, 0.9]]) {
    const xx = x + t * 6;
    daireKumesi(ctx, [[xx - 70 * s, 0 + y, 50 * s], [xx, y - 30 * s, 70 * s], [xx + 80 * s, y, 55 * s], [xx + 10 * s, y + 20 * s, 60 * s]], '#ffffff', 6);
  }
  // uzak tepeler + ağaççıklar
  ctx.beginPath(); ctx.moveTo(-1600, 1330); ctx.quadraticCurveTo(-700, 1080, 200, 1250); ctx.quadraticCurveTo(900, 1120, 1500, 1230); ctx.quadraticCurveTo(2000, 1180, 2600, 1300); ctx.lineTo(2600, 1500); ctx.lineTo(-1600, 1500); ctx.closePath();
  boya(ctx, '#a9d08a', KONTUR, 6);
  for (const [x, y, s] of [[-900, 1190, 1], [-760, 1170, 0.8], [1250, 1185, 0.9], [1400, 1190, 1.1], [620, 1205, 0.7]]) {
    ctx.beginPath(); ctx.rect(x - 6 * s, y, 12 * s, 40 * s); boya(ctx, '#8a6a4a', KONTUR, 4);
    daireKumesi(ctx, [[x, y - 25 * s, 38 * s], [x - 22 * s, y, 26 * s], [x + 22 * s, y, 26 * s]], '#7fb562', 5);
  }
  // çim
  ctx.fillStyle = '#8cc265'; ctx.fillRect(-1600, 1320, W + 3200, 1400);
  ctx.beginPath(); ctx.moveTo(-1600, 1320); ctx.quadraticCurveTo(0, 1290, 1200, 1325); ctx.lineTo(2600, 1320); boya(ctx, null, KONTUR, 6);
  ctx.strokeStyle = 'rgba(70,120,50,0.25)'; ctx.lineWidth = 5;
  for (let k = 1; k < 9; k++) { const y = 1320 + 30 * k + 7 * k * k; ctx.beginPath(); ctx.moveTo(-1600, y); ctx.lineTo(2600, y); ctx.stroke(); }
  const r = rastgele(11);
  ctx.strokeStyle = '#6aa648'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const x = -1200 + r() * 3300, y = 1380 + r() * 1100, h = 14 + r() * 16;
    ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x - 12, y - h); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - h * 1.2); ctx.moveTo(x + 8, y); ctx.lineTo(x + 14, y - h); ctx.stroke();
  }
}

// çınar gövdesi: kök genişlemesi, alacalı kabuk; dallar 3 m'den sonra başlar
function cinarGovde(ctx, t) {
  const X = PIK.TX, Z = PIK.zemin;
  const sol = [[X - 200, Z + 10], [X - 150, Z - 60], [X - 122, Z - 260], [X - 112, metreY(3)], [X - 100, metreY(6)], [X - 88, metreY(9)], [X - 80, metreY(12.5)]];
  const sag = [[X + 80, metreY(12.5)], [X + 88, metreY(9)], [X + 100, metreY(6)], [X + 112, metreY(3)], [X + 122, Z - 260], [X + 150, Z - 60], [X + 205, Z + 10]];
  // dallar (gövdenin arkasından/yanından taca uzanır)
  const dal = (n, k) => { tup(ctx, n, k, '#bdb193'); };
  dal([[X + 60, metreY(3.05)], [X + 300, metreY(4.4)], [X + 520, metreY(6.6)], [X + 720, metreY(9.5)]], 46);
  dal([[X - 60, metreY(3.3)], [X - 290, metreY(4.8)], [X - 470, metreY(7)]], 40);
  dal([[X + 40, metreY(5.5)], [X + 260, metreY(7.3)], [X + 470, metreY(10.0)], [X + 560, metreY(10.6)]], 34);
  dal([[X - 30, metreY(7)], [X - 220, metreY(9.2)], [X - 300, metreY(11)]], 30);
  ctx.beginPath(); egriYol(ctx, [...sol, ...sag], true, 0.5); boya(ctx, '#c7bb9c', KONTUR, 7);
  ctx.save(); ctx.beginPath(); egriYol(ctx, [...sol, ...sag], true, 0.5); ctx.clip();
  // alacalı kabuk lekeleri (çınarın tanıdık soyulan kabuğu)
  const r = rastgele(23);
  for (let i = 0; i < 70; i++) {
    const y = Z - r() * (Z - metreY(12.5)), x = X + (r() - 0.5) * 240, w = 30 + r() * 46, h = 24 + r() * 40;
    ctx.fillStyle = ['#e3dbc4', '#9fa07c', '#b3a785', '#d8cfb2'][i % 4];
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, r() * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(60,40,20,0.16)'; ctx.fillRect(X + 40, metreY(13), 200, Z - metreY(13) + 40);
  ctx.restore();
}

// taç: kat kat yaprak kümeleri (arkada koyu, önde açık); (x, y) civarı kalın elips
function cinarTac(ctx, t) {
  const X = PIK.TX, r = rastgele(41);
  const katlar = [['#4f8a3c', 1.0, 0], ['#5f9e4a', 0.93, 1], ['#73b259', 0.8, 2]];
  for (const [renk, olc, k] of katlar) {
    const d = [];
    for (let i = 0; i < 46; i++) {
      const a = r() * Math.PI * 2, u = Math.sqrt(r());
      const cx = X + 160 + Math.cos(a) * 900 * u * olc, cy = metreY(9.2) + Math.sin(a) * 1020 * u * olc;
      d.push([cx + Math.sin(t * 0.8 + i) * 3, cy, (120 + r() * 120) * (1 - k * 0.12)]);
    }
    daireKumesi(ctx, d, renk, 7);
  }
  // açık yaprak benekleri
  ctx.fillStyle = 'rgba(190,230,140,0.35)';
  for (let i = 0; i < 40; i++) { const x = X + 160 + (r() - 0.5) * 1500, y = metreY(9.2) + (r() - 0.5) * 1600; ctx.beginPath(); ctx.ellipse(x, y, 40, 22, r() * 3, 0, Math.PI * 2); ctx.fill(); }
}

// kamp sandalyesi (önden): sırtlık arkada, çapraz ayaklar, kolçaklar
function kampSandalyesi(ctx, x, oturak = PIK.oturak, renk = '#3f7cc4') {
  ctx.save(); ctx.translate(x, oturak);
  for (const s of [-1, 1]) tup(ctx, [[s * 120, -30], [-s * 110, 120]], 16, '#8a8f99');
  ctx.beginPath(); ctx.roundRect(-118, -300, 236, 290, 22); boya(ctx, renk, KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-100, -285, 40, 260);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(s * 128 - 22, -120, 44, 22, 8); boya(ctx, '#2f5f9c', KONTUR, 5); tup(ctx, [[s * 128, -100], [s * 128, 10]], 12, '#8a8f99'); }
  ctx.restore();
}

// piknik masası (önden): kareli (pötikare) örtü + üstte yiyecekler. d: {kirik: 0..1, ziplama: 0..1, yemekYok}
function pottikare(ctx, x0, y0, w, h, hucre) {
  ctx.fillStyle = '#fbf6ec'; ctx.fillRect(x0, y0, w, h);
  ctx.fillStyle = 'rgba(222,80,84,0.55)';
  for (let x = x0; x < x0 + w; x += hucre * 2) ctx.fillRect(x, y0, hucre, h);
  for (let y = y0; y < y0 + h; y += hucre * 2) ctx.fillRect(x0, y, w, hucre);
}
function piknikMasasi(ctx, t, d = {}) {
  const x0 = PIK.masaX0, x1 = PIK.masaX1, y = PIK.masaUst, Z = PIK.zemin, kir = d.kirik || 0, zip = d.ziplama || 0;
  const orta = (x0 + x1) / 2;
  const parca = (a, b, bacaklar) => {
    for (const lx of bacaklar) { ctx.beginPath(); ctx.moveTo(lx - 16, y + 80); ctx.lineTo(lx + 16, y + 80); ctx.lineTo(lx + 22, Z); ctx.lineTo(lx - 22, Z); ctx.closePath(); boya(ctx, '#a9784e', KONTUR, 6); }
    const ust = () => { ctx.beginPath(); ctx.moveTo(a + 10, y - 30); ctx.lineTo(b - 10, y - 30); ctx.lineTo(b, y + 6); ctx.lineTo(a, y + 6); ctx.closePath(); };
    ust(); ctx.save(); ctx.clip(); pottikare(ctx, a - 10, y - 32, b - a + 20, 40, 22); ctx.restore(); ust(); boya(ctx, null, KONTUR, 6);
    const on = () => { ctx.beginPath(); ctx.moveTo(a, y + 6); ctx.lineTo(b, y + 6); ctx.lineTo(b + 6, y + 100); ctx.lineTo(a - 6, y + 100); ctx.closePath(); };
    on(); ctx.save(); ctx.clip(); pottikare(ctx, a - 10, y + 6, b - a + 20, 96, 24); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(a - 10, y + 6, b - a + 20, 14); ctx.restore(); on(); boya(ctx, null, KONTUR, 6);
  };
  if (kir < 0.001) parca(x0, x1, [x0 + 50, x1 - 50]);
  else for (const s of [-1, 1]) {             // kırılınca ortadan V şeklinde çöker
    const px = s < 0 ? x0 + 50 : x1 - 50;
    ctx.save(); ctx.translate(px, Z); ctx.rotate(-s * kir * 0.38); ctx.translate(-px, -Z);
    if (s < 0) parca(x0, orta, [x0 + 50]); else parca(orta, x1, [x1 - 50]);
    ctx.restore();
  }
  if (d.yemekYok) return;
  // yiyecekler (zıplayınca hafifçe havalanır; kırılınca yere iner)
  const h = k => -Math.sin(Math.PI * sinirla(zip)) * (30 + k * 12);
  const kar_ = (x, k) => x + (kir > 0 ? (x - orta) * kir * 0.5 : 0);
  ctx.save(); ctx.translate(0, kir * 150);
  { const x = kar_(650, 0), yy = y - 14 + h(0); ctx.beginPath(); ctx.ellipse(x, yy + 6, 70, 16, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 5);
    for (const dx of [-28, 18]) { ctx.beginPath(); ctx.moveTo(x + dx - 26, yy); ctx.arc(x + dx, yy, 26, Math.PI, Math.PI * 2); ctx.closePath(); boya(ctx, '#e6505a', KONTUR, 5); ctx.strokeStyle = '#5fa84a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + dx - 24, yy - 2); ctx.lineTo(x + dx + 24, yy - 2); ctx.stroke(); ctx.fillStyle = KONTUR; for (const sx of [-10, 0, 10]) { ctx.beginPath(); ctx.arc(x + dx + sx, yy - 12 + Math.abs(sx) * 0.4, 2.5, 0, Math.PI * 2); ctx.fill(); } } }
  for (const [bx, k] of [[790, 1], [870, 2]]) cayBardagi(ctx, kar_(bx, k), y - 12 + h(k), 46);
  { const x = kar_(955, 3), yy = y - 14 + h(3); ctx.beginPath(); ctx.ellipse(x, yy - 34, 34, 34, 0, 0, Math.PI * 2); boya(ctx, '#e9eef2', KONTUR, 5); ctx.beginPath(); ctx.ellipse(x, yy - 70, 14, 8, 0, 0, Math.PI * 2); boya(ctx, '#c9d2da', KONTUR, 4); tup(ctx, [[x - 30, yy - 36], [x - 52, yy - 58]], 9, '#e9eef2'); }
  ctx.restore();
}

// kahvehane: sıcak duvar, lambri, pencere, saksı; önde yuvarlak masa (üst y=1460)
const KAFE = { masaUst: 1500, oturak: 1560 };
function kafe(ctx, t) {
  ctx.fillStyle = '#f2d9b8'; ctx.fillRect(-600, -600, W + 1200, 2200);
  ctx.strokeStyle = 'rgba(190,140,90,0.18)'; ctx.lineWidth = 26;
  for (let x = -560; x < W + 600; x += 120) { ctx.beginPath(); ctx.moveTo(x, -600); ctx.lineTo(x, 1100); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(-600, 1100, W + 1200, 600); boya(ctx, '#b07a4c', KONTUR, 6);
  ctx.strokeStyle = 'rgba(80,50,30,0.25)'; ctx.lineWidth = 5;
  for (let x = -560; x < W + 600; x += 150) { ctx.beginPath(); ctx.roundRect(x + 14, 1140, 120, 200, 10); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(-600, 1086, W + 1200, 26); boya(ctx, '#c99464', KONTUR, 6);
  // pencere (dışarıda yeşillik)
  ctx.beginPath(); ctx.rect(620, 330, 380, 470); boya(ctx, '#bfe6f7', KONTUR, 7);
  daireKumesi(ctx, [[700, 760, 90], [820, 720, 110], [960, 770, 90]], '#8cc265', 5);
  ctx.strokeStyle = '#fbf7ef'; ctx.lineWidth = 18; ctx.strokeRect(620, 330, 380, 470); ctx.beginPath(); ctx.moveTo(810, 330); ctx.lineTo(810, 800); ctx.stroke();
  ctx.beginPath(); ctx.rect(611, 321, 398, 488); boya(ctx, null, KONTUR, 5);
  // çerçeveli manzara resmi ve saksı
  ctx.beginPath(); ctx.rect(110, 380, 260, 190); boya(ctx, '#fbf3e2', KONTUR, 7);
  ctx.beginPath(); ctx.rect(130, 400, 220, 150); boya(ctx, '#bfe2f2', null, 0);
  ctx.beginPath(); ctx.moveTo(130, 550); ctx.lineTo(200, 460); ctx.lineTo(250, 510); ctx.lineTo(290, 470); ctx.lineTo(350, 550); ctx.closePath(); boya(ctx, '#6f9ec4', KONTUR, 4);
  daire(ctx, 315, 430, 16, '#f6c34a', 4);
  ctx.beginPath(); ctx.roundRect(-40, 900, 120, 120, 14); boya(ctx, '#d0704a', KONTUR, 6);
  daireKumesi(ctx, [[20, 840, 60], [-20, 790, 46], [60, 780, 50]], '#6aa648', 5);
  // zemin
  ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-600, 1690, W + 1200, 800);
}
function kafeMasa(ctx, t) {
  const y = KAFE.masaUst;
  ctx.beginPath(); ctx.rect(520, y + 30, 40, 240); boya(ctx, '#4a3a30', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(540, y + 270, 140, 24, 0, 0, Math.PI * 2); boya(ctx, '#4a3a30', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(540, y + 22, 440, 34, 0, 0, Math.PI * 2); boya(ctx, '#d6cdbb', KONTUR, 7);
  ctx.beginPath(); ctx.ellipse(540, y + 8, 440, 34, 0, 0, Math.PI * 2); boya(ctx, '#f1ebdf', KONTUR, 7);
}

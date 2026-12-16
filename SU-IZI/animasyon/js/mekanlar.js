// SU İZİ — mekânlar: stand-up sahnesi, salon (kapı, kanepe), mutfak (gri set üstü ocak), sokak, ocak yakın planı
// Renkler düz ve doygunluğu düşük; arka planlar sade (göz yormasın).
const MR = {
  fon: '#5d5aa8', fonAcik: '#8783cc', fonMavi: '#5fb4d9', yaldiz: '#c9a35a', yaldizKoyu: '#9c7a3c', tahta: '#3c3550', tahtaCizgi: '#302a42',
  duvar: '#efe2c8', desen: '#e5d3b2', parke: '#c98f5a', parkeCizgi: '#b27a49', supurgelik: '#a8703f',
  kapi: '#fbf8f2', kapiCerceve: '#c9a27a', koridor: '#cdb995',
  gok: '#cfe8f5', gokAlt: '#e8f4ec', apt: '#f2cfae', apt2: '#cfd8e6', kaldirim: '#d9d3cb', yol: '#8d8f96',
  kanepe: '#d0705a', kanepeIsik: '#df8670', kanepeKoyu: '#b25a46',
  fayans: '#eef1ee', fayansCizgi: '#d7dcd8', dolap: '#f6f1e6', dolapKoyu: '#e2d9c8', tezgah: '#d9d4cc', tezgahKoyu: '#bfb8ae',
  ocak: '#7d8188', ocakKoyu: '#5e6268', ocakIsik: '#9ea2a8', mutfakZemin: '#d8c3a0', mutfakZeminCizgi: '#c6ae88',
};

// ------------------------------------------------ stand-up sahnesi: mor-mavi fon, yaldızlı büyük çerçeve
function sahne(ctx, t) {
  ctx.fillStyle = MR.fon; ctx.fillRect(-400, -400, W + 800, H + 800);
  const g = ctx.createRadialGradient(500, 820, 80, 540, 900, 760);
  g.addColorStop(0, rgba(MR.fonAcik, 0.85)); g.addColorStop(1, rgba(MR.fonAcik, 0));
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  const g2 = ctx.createLinearGradient(700, 0, 1300, 0);                    // sağdan gelen yumuşak mavi ışık
  g2.addColorStop(0, rgba(MR.fonMavi, 0)); g2.addColorStop(1, rgba(MR.fonMavi, 0.55));
  ctx.fillStyle = g2; ctx.fillRect(-400, -400, W + 800, H + 800);
  // yaldızlı çerçeve (iki kat çizgi + köşe süsleri)
  for (const [m, kal, renk] of [[0, 26, MR.yaldizKoyu], [0, 14, MR.yaldiz], [46, 8, MR.yaldiz]]) {
    ctx.beginPath(); ctx.roundRect(60 + m, 170 + m, 960 - 2 * m, 1330 - 2 * m, 24); ctx.strokeStyle = renk; ctx.lineWidth = kal; ctx.stroke();
  }
  for (const [x, y] of [[60, 170], [1020, 170], [60, 1500], [1020, 1500]]) { daire(ctx, x, y, 26, MR.yaldiz, 5); daire(ctx, x, y, 11, MR.yaldizKoyu, 0); }
  // sahne zemini
  ctx.fillStyle = MR.tahta; ctx.fillRect(-400, 1560, W + 800, 900);
  ctx.strokeStyle = MR.tahtaCizgi; ctx.lineWidth = 5;
  for (let k = 1; k < 8; k++) { const y = 1560 + 22 * k + 5 * k * k; ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-400, 1560); ctx.lineTo(W + 400, 1560); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = 'rgba(255,240,220,0.12)'; ctx.beginPath(); ctx.ellipse(540, 1650, 430, 85, 0, 0, Math.PI * 2); ctx.fill();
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

// ------------------------------------------------ salon (zemin hizası 1180): kapı solda, pencere, takvim, kanepe
function salon(ctx, t, kapiAcik = 0, takvimGun = 0) {
  ctx.fillStyle = MR.duvar; ctx.fillRect(-400, -400, W + 800, 1580 + 400);
  ctx.fillStyle = MR.desen;
  for (let y = -360, s = 0; y < 1180; y += 110, s++) for (let x = -360 + (s % 2) * 70; x < W + 400; x += 140) {
    ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x + 12, y); ctx.lineTo(x, y + 16); ctx.lineTo(x - 12, y); ctx.closePath(); ctx.fill();
  }
  kapi(ctx, 50, 470, 250, 710, kapiAcik);
  // pencere + perde (sağda)
  ctx.beginPath(); ctx.rect(700, 260, 280, 360); boya(ctx, '#9fd0ee', KONTUR, 6);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(790, 370, 36, 0, Math.PI * 2); ctx.arc(835, 358, 44, 0, Math.PI * 2); ctx.arc(880, 376, 32, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fbf7ef'; ctx.lineWidth = 16; ctx.strokeRect(700, 260, 280, 360); ctx.beginPath(); ctx.moveTo(840, 260); ctx.lineTo(840, 620); ctx.moveTo(700, 440); ctx.lineTo(980, 440); ctx.stroke();
  ctx.beginPath(); ctx.rect(692, 252, 296, 376); boya(ctx, null, KONTUR, 5);
  for (const [x0, yon] of [[665, 1], [1015, -1]]) { ctx.beginPath(); ctx.moveTo(x0, 220); ctx.lineTo(x0 + yon * 66, 220); ctx.quadraticCurveTo(x0 + yon * 48, 460, x0 + yon * 80, 700); ctx.lineTo(x0, 700); ctx.closePath(); boya(ctx, '#c9787a', KONTUR, 6); }
  ctx.beginPath(); ctx.roundRect(640, 206, 400, 22, 10); boya(ctx, '#8a5a3c', KONTUR, 5);
  takvim(ctx, 470, 330, 150, takvimGun);
  // zemin
  ctx.fillStyle = MR.parke; ctx.fillRect(-400, 1180, W + 800, 1300);
  ctx.strokeStyle = MR.parkeCizgi; ctx.lineWidth = 4; ctx.beginPath();
  for (let k = 1; k < 12; k++) { const y = 1180 + 26 * k + 6 * k * k; ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); }
  ctx.stroke();
  ctx.beginPath(); ctx.rect(-400, 1158, W + 800, 26); boya(ctx, MR.supurgelik, KONTUR, 6);
  ctx.fillStyle = '#7fa9c9'; ctx.beginPath(); ctx.ellipse(640, 1330, 420, 70, 0, 0, Math.PI * 2); ctx.fill();   // halı
  ctx.strokeStyle = '#6a93b3'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(640, 1330, 370, 52, 0, 0, Math.PI * 2); ctx.stroke();
}
// kanepe (önden): oturanlar için oturak hizası KANEPE_OTURAK
const KANEPE_OTURAK = 1235;
function kanepeArka(ctx, x0, x1) {
  const w = x1 - x0;
  ctx.beginPath(); ctx.roundRect(x0, 900, w, KANEPE_OTURAK + 60 - 900, 50); boya(ctx, MR.kanepe, KONTUR, 7);
  ctx.strokeStyle = MR.kanepeKoyu; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + w / 2, 930); ctx.lineTo(x0 + w / 2, KANEPE_OTURAK); ctx.stroke();
  ctx.fillStyle = MR.kanepeIsik; ctx.beginPath(); ctx.roundRect(x0 + 24, 918, w - 48, 28, 14); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x0 - 20, KANEPE_OTURAK - 12, w + 40, 150, 28); boya(ctx, MR.kanepeIsik, KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x0 - 16, KANEPE_OTURAK + 34, w + 32, 100, 22); boya(ctx, MR.kanepe, KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x0 - 6, KANEPE_OTURAK + 128, w + 12, 60, 14); boya(ctx, MR.kanepeKoyu, KONTUR, 6);
  for (const x of [x0 - 80, x1 - 30]) { ctx.beginPath(); ctx.roundRect(x, 1080, 110, KANEPE_OTURAK + 190 - 1080, 40); boya(ctx, MR.kanepeKoyu, KONTUR, 7); }
}

// ------------------------------------------------ mutfak: üst dolaplar, fayans, tezgâh (üstünde gri set üstü ocak), pencere
// tezgâh üst yüzü 1305–1375, ön yüz 1375–1640, zemin 1640'tan aşağı (kişilerin ayakları ~1740)
const TEZGAH = { ust: 1305, on: 1375, zemin: 1640 };
function mutfak(ctx, t) {
  ctx.fillStyle = MR.fayans; ctx.fillRect(-400, -400, W + 800, 2000);
  ctx.strokeStyle = MR.fayansCizgi; ctx.lineWidth = 4; ctx.beginPath();
  for (let y = 720; y < TEZGAH.ust; y += 70) { ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); }
  for (let x = -400, k = 0; x < W + 400; x += 90, k++) for (let y = 720, r = 0; y < TEZGAH.ust; y += 70, r++) { const xx = x + (r % 2) * 45; ctx.moveTo(xx, y); ctx.lineTo(xx, y + 70); }
  ctx.stroke();
  // üst dolaplar (sol) + pencere (sağ)
  ctx.beginPath(); ctx.rect(-400, 120, 1000, 520); boya(ctx, MR.dolap, KONTUR, 6);
  for (let x = -400; x < 600; x += 200) { ctx.beginPath(); ctx.rect(x + 14, 140, 172, 480); boya(ctx, null, MR.dolapKoyu, 5); ctx.beginPath(); ctx.roundRect(x + 160, 560, 12, 46, 6); boya(ctx, '#c9ccd2', KONTUR, 3); }
  ctx.beginPath(); ctx.rect(700, 300, 300, 330); boya(ctx, '#a9d6ef', KONTUR, 6);
  ctx.strokeStyle = '#fbf7ef'; ctx.lineWidth = 14; ctx.strokeRect(700, 300, 300, 330); ctx.beginPath(); ctx.moveTo(850, 300); ctx.lineTo(850, 630); ctx.stroke();
  ctx.beginPath(); ctx.rect(693, 293, 314, 344); boya(ctx, null, KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(680, 280); ctx.lineTo(1020, 280); ctx.lineTo(1000, 400); ctx.quadraticCurveTo(850, 440, 700, 400); ctx.closePath(); boya(ctx, '#e8a35a', KONTUR, 5);   // kısa perde
  // saksı
  ctx.beginPath(); ctx.moveTo(905, 640); ctx.lineTo(975, 640); ctx.lineTo(965, 700); ctx.lineTo(915, 700); ctx.closePath(); boya(ctx, '#c9673f', KONTUR, 5);
  for (const [a, b] of [[-0.6, 60], [0, 75], [0.6, 60]]) { ctx.beginPath(); ctx.ellipse(940 + Math.sin(a) * 30, 620 - b * 0.5, 16, b * 0.5, a, 0, Math.PI * 2); boya(ctx, '#6aa85a', KONTUR, 4); }
  ctx.beginPath(); ctx.rect(690, 636, 320, 14); boya(ctx, '#fbf7ef', KONTUR, 4);
  // zemin
  ctx.fillStyle = MR.mutfakZemin; ctx.fillRect(-400, TEZGAH.zemin, W + 800, 1000);
  ctx.strokeStyle = MR.mutfakZeminCizgi; ctx.lineWidth = 4; ctx.beginPath();
  for (let k = 1; k < 10; k++) { const y = TEZGAH.zemin + 24 * k + 7 * k * k; ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); }
  for (let x = -600; x < W + 600; x += 160) { ctx.moveTo(x * 0.55 + 243, TEZGAH.zemin); ctx.lineTo(x, TEZGAH.zemin + 1000); }
  ctx.stroke();
  // tezgâh ön yüz (alt dolaplar) + üst yüz
  ctx.beginPath(); ctx.rect(-400, TEZGAH.on, W + 800, TEZGAH.zemin - TEZGAH.on); boya(ctx, MR.dolap, KONTUR, 6);
  for (let x = -400; x < W + 400; x += 200) { ctx.beginPath(); ctx.rect(x + 14, TEZGAH.on + 40, 172, TEZGAH.zemin - TEZGAH.on - 60); boya(ctx, null, MR.dolapKoyu, 5); ctx.beginPath(); ctx.roundRect(x + 70, TEZGAH.on + 60, 60, 12, 6); boya(ctx, '#c9ccd2', KONTUR, 3); }
  ctx.beginPath(); ctx.rect(-400, TEZGAH.ust, W + 800, TEZGAH.on - TEZGAH.ust); boya(ctx, MR.tezgah, KONTUR, 6);
  ctx.fillStyle = MR.tezgahKoyu; ctx.fillRect(-400, TEZGAH.on - 10, W + 800, 10);
  // gri set üstü ocak (tezgâhın üst yüzünde, hafif perspektif)
  ocakPerspektif(ctx, 640, TEZGAH.ust + 2, 300, TEZGAH.on - TEZGAH.ust - 6);
  // tezgâh üstünde: çaydanlık (sol)
  ctx.save(); ctx.translate(170, TEZGAH.ust + 18);
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(-70, -110, 0, -120); ctx.quadraticCurveTo(70, -110, 60, 0); ctx.closePath(); boya(ctx, '#d9574a', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-40, -95); ctx.quadraticCurveTo(-40, -170, 0, -170); ctx.quadraticCurveTo(40, -170, 40, -95); ctx.lineWidth = 8; ctx.strokeStyle = KONTUR; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(55, -50); ctx.lineTo(110, -90); ctx.lineTo(100, -40); ctx.closePath(); boya(ctx, '#d9574a', KONTUR, 5);
  ctx.restore();
}
// tezgâhtaki ocak: üstten basık görünen gri cam, 4 halka
function ocakPerspektif(ctx, x, y, w, h) {
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 14, y); ctx.lineTo(x + w / 2 - 14, y); ctx.lineTo(x + w / 2, y + h); ctx.lineTo(x - w / 2, y + h); ctx.closePath();
  boya(ctx, MR.ocak, KONTUR, 5);
  ctx.strokeStyle = MR.ocakIsik; ctx.lineWidth = 3;
  for (const [dx, dy, r] of [[-0.25, 0.35, 0.12], [0.22, 0.35, 0.1], [-0.25, 0.75, 0.14], [0.24, 0.75, 0.12]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy * h, r * w, r * w * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

// ------------------------------------------------ ocak yakın planı (üstten): gri cam yüzey, 4 halka, yansıma; su izi 0..1
function ocakYakin(ctx, t, suIzi = 0, parilti = 1) {
  ctx.fillStyle = MR.tezgah; ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.fillStyle = MR.tezgahKoyu; for (const [x, y, r] of [[120, 300, 5], [300, 1650, 6], [950, 420, 4], [860, 1700, 5], [80, 1250, 4], [1000, 1180, 6]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  const x0 = 120, y0 = 360, w = 840, h = 1120;
  ctx.fillStyle = 'rgba(58,42,34,0.18)'; ctx.beginPath(); ctx.roundRect(x0 + 10, y0 + 16, w, h, 40); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 40); boya(ctx, MR.ocak, KONTUR, 8);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 40); ctx.clip();
  // halkalar
  for (const [cx, cy, r] of [[330, 640, 150], [760, 620, 120], [340, 1150, 175], [760, 1170, 135]]) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.strokeStyle = MR.ocakIsik; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2); ctx.strokeStyle = MR.ocakKoyu; ctx.lineWidth = 5; ctx.stroke();
  }
  // dokunmatik tuşlar
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(390 + k * 100, 1415, 16, 0, Math.PI * 2); ctx.strokeStyle = MR.ocakIsik; ctx.lineWidth = 4; ctx.stroke(); }
  // yansıma şeritleri (tertemiz cam)
  ctx.globalAlpha = 0.16 + 0.1 * parilti; ctx.fillStyle = '#ffffff';
  const kay = (t * 30) % 600;
  for (const [a, k] of [[-200, 90], [60, 40], [260, 120]]) {
    ctx.beginPath(); ctx.moveTo(x0 + a + kay - 300, y0); ctx.lineTo(x0 + a + kay - 300 + k, y0); ctx.lineTo(x0 + a + kay - 300 + k - 400, y0 + h); ctx.lineTo(x0 + a + kay - 300 - 400, y0 + h); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // su izleri (beyazımsı halkalar, damla izleri) — suIzi > 0 ise
  if (suIzi > 0.01) {
    const r_ = rastgele(11);
    ctx.strokeStyle = `rgba(245,248,250,${0.75 * suIzi})`; ctx.lineWidth = 6;
    for (let k = 0; k < 16; k++) {
      const cx = x0 + 60 + r_() * (w - 120), cy = y0 + 60 + r_() * (h - 120), rr = 18 + r_() * 50;
      ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * (0.6 + r_() * 0.4), r_() * 3, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.lineWidth = 14; ctx.strokeStyle = `rgba(245,248,250,${0.35 * suIzi})`;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x0 + 80 + k * 190, y0 + 120); ctx.bezierCurveTo(x0 + 220 + k * 190, y0 + 420, x0 + 40 + k * 190, y0 + 700, x0 + 200 + k * 190, y0 + 1000); ctx.stroke(); }
  }
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 40); boya(ctx, null, KONTUR, 8);
}

// ------------------------------------------------ sokak + apartman (zemin: kaldırım 1300, yol 1380)
function sokak(ctx, t) {
  const g = ctx.createLinearGradient(0, -200, 0, 1300);
  g.addColorStop(0, MR.gok); g.addColorStop(1, MR.gokAlt);
  ctx.fillStyle = g; ctx.fillRect(-500, -500, W + 1000, 1900);
  for (const [x, y, s] of [[760, 200, 0.9], [1020, 380, 0.6]]) {
    ctx.save(); ctx.translate(x + t * 5 * s, y); ctx.scale(s, s);
    daireKumesi(ctx, [[-70, 10, 50], [0, -15, 65], [70, 10, 48], [20, 25, 45], [-30, 28, 42]], '#ffffff', 6);
    ctx.restore();
  }
  // arkadaki bina (sağ)
  ctx.beginPath(); ctx.rect(640, 520, 700, 800); boya(ctx, MR.apt2, KONTUR, 6);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { ctx.beginPath(); ctx.rect(690 + c * 160, 580 + r * 170, 90, 110); boya(ctx, '#a9cbe6', KONTUR, 5); }
  // apartman (sol)
  ctx.beginPath(); ctx.rect(-200, 160, 800, 1160); boya(ctx, MR.apt, KONTUR, 6);
  ctx.fillStyle = '#e8bf98'; for (let y = 400; y < 1100; y += 240) ctx.fillRect(-200, y, 800, 16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    if (r === 3 && c === 1) continue;
    const x = -120 + c * 230, y = 220 + r * 240;
    ctx.beginPath(); ctx.rect(x, y, 130, 150); boya(ctx, '#a9cbe6', KONTUR, 5);
    ctx.strokeStyle = '#fbf7ef'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + 65, y); ctx.lineTo(x + 65, y + 150); ctx.stroke();
    ctx.beginPath(); ctx.rect(x, y, 130, 150); boya(ctx, null, KONTUR, 5);
    ctx.beginPath(); ctx.rect(x - 10, y + 150, 150, 16); boya(ctx, '#fbf7ef', KONTUR, 4);
  }
  // giriş kapısı + saçak + basamak
  ctx.beginPath(); ctx.rect(180, 1000, 200, 300); boya(ctx, '#8a5a3c', KONTUR, 6);
  ctx.beginPath(); ctx.rect(200, 1020, 75, 260); boya(ctx, '#a9cbe6', KONTUR, 5); ctx.beginPath(); ctx.rect(285, 1020, 75, 260); boya(ctx, '#a9cbe6', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(150, 990); ctx.lineTo(410, 990); ctx.lineTo(380, 950); ctx.lineTo(180, 950); ctx.closePath(); boya(ctx, '#c9503e', KONTUR, 5);
  ctx.beginPath(); ctx.rect(160, 1300, 240, 22); boya(ctx, '#e3ddd5', KONTUR, 5);
  // kaldırım + yol
  ctx.beginPath(); ctx.rect(-500, 1310, W + 1000, 80); boya(ctx, MR.kaldirim, KONTUR, 6);
  ctx.fillStyle = MR.yol; ctx.fillRect(-500, 1390, W + 1000, 1200);
  ctx.beginPath(); ctx.moveTo(-500, 1390); ctx.lineTo(W + 500, 1390); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#e9e5dd'; for (let x = -500; x < W + 500; x += 200) ctx.fillRect(x, 1760, 110, 16);
}


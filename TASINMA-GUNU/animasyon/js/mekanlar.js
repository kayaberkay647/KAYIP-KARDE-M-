// TAŞINMA GÜNÜ — mekânlar: stand-up sahnesi, taşınma günü salonu (koliler, kapı), sokak + apartman, hayal arka planı
// Renkler düz ve doygunluğu düşük; arka planlar sade (göz yormasın).
const MR = {
  perde: '#34477c', perdeIsik: '#3f5490', perdeKoyu: '#2a3a68', tahta: '#4d3d34', tahtaCizgi: '#3f3029',
  duvar: '#f1dfbf', desen: '#e6cfa6', parke: '#c98f5a', parkeCizgi: '#b27a49', supurgelik: '#a8703f',
  kapi: '#fbf8f2', kapiCerceve: '#c9a27a', koridor: '#cdb995',
  gok: '#cfe8f5', gokAlt: '#e8f4ec', apt: '#f2cfae', apt2: '#cfd8e6', kaldirim: '#d9d3cb', yol: '#8d8f96',
};

// ------------------------------------------------ stand-up sahnesi
function sahne(ctx, t) {
  ctx.fillStyle = MR.perde; ctx.fillRect(-400, -400, W + 800, H + 800);
  for (let x = -400; x < W + 400; x += 120) {           // perde kıvrımları
    ctx.fillStyle = MR.perdeIsik; ctx.fillRect(x + 20, -400, 50, 2000);
    ctx.fillStyle = MR.perdeKoyu; ctx.fillRect(x + 100, -400, 8, 2000);
  }
  const g = ctx.createRadialGradient(540, 860, 60, 540, 900, 700);
  g.addColorStop(0, 'rgba(255,236,200,0.22)'); g.addColorStop(1, 'rgba(255,236,200,0)');
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  // sahne zemini
  ctx.fillStyle = MR.tahta; ctx.fillRect(-400, 1560, W + 800, 900);
  ctx.strokeStyle = MR.tahtaCizgi; ctx.lineWidth = 5;
  for (let k = 1; k < 8; k++) { const y = 1560 + 22 * k + 5 * k * k; ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-400, 1560); ctx.lineTo(W + 400, 1560); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = 'rgba(255,236,200,0.16)'; ctx.beginPath(); ctx.ellipse(540, 1650, 430, 85, 0, 0, Math.PI * 2); ctx.fill();
  // tabure + su şişesi (solda)
  ctx.save(); ctx.translate(150, 1560);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 20, -250); ctx.lineTo(sg * 70, 0); boya(ctx, null, KONTUR, 16); ctx.beginPath(); ctx.moveTo(sg * 20, -250); ctx.lineTo(sg * 70, 0); boya(ctx, null, '#8c8f99', 7); }
  ctx.beginPath(); ctx.ellipse(0, -255, 95, 26, 0, 0, Math.PI * 2); boya(ctx, '#2f2f36', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-18, -380, 36, 120, 10); boya(ctx, 'rgba(190,225,245,0.85)', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(-12, -400, 24, 24, 5); boya(ctx, '#4f80c4', KONTUR, 5);
  ctx.fillStyle = '#e8f2f8'; ctx.fillRect(-18, -340, 36, 30);
  ctx.restore();
}

// ------------------------------------------------ taşınma günü salonu (dünya 1080x1920; zemin hizası 1180)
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
function koli(ctx, x, y, w, h, etiket, aci = 0) {          // (x, y) = alt orta
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  ctx.beginPath(); ctx.rect(-w / 2, -h, w, h); boya(ctx, '#d9a86a', KONTUR, 6);
  ctx.fillStyle = '#c48f50'; ctx.fillRect(-w / 2 + 3, -h + 3, w - 6, h * 0.14);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-w * 0.09, -h + 3, w * 0.18, h * 0.42);        // bant
  if (etiket) {
    ctx.font = `800 ${Math.min(h * 0.24, w * 0.17)}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#5a3b22'; ctx.fillText(etiket, 0, -h * 0.4);
  }
  ctx.restore();
}
function salonTasinma(ctx, t, kapiAcik = 0) {
  ctx.fillStyle = MR.duvar; ctx.fillRect(-400, -400, W + 800, 1580 + 400);
  ctx.fillStyle = MR.desen;
  for (let y = -360, s = 0; y < 1180; y += 110, s++) for (let x = -360 + (s % 2) * 70; x < W + 400; x += 140) {
    ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x + 12, y); ctx.lineTo(x, y + 16); ctx.lineTo(x - 12, y); ctx.closePath(); ctx.fill();
  }
  kapi(ctx, 50, 470, 250, 710, kapiAcik);
  // pencere + perde (sağda)
  ctx.beginPath(); ctx.rect(660, 280, 300, 400); boya(ctx, '#9fd0ee', KONTUR, 6);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(760, 400, 38, 0, Math.PI * 2); ctx.arc(808, 388, 48, 0, Math.PI * 2); ctx.arc(856, 408, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fbf7ef'; ctx.lineWidth = 16; ctx.strokeRect(660, 280, 300, 400); ctx.beginPath(); ctx.moveTo(810, 280); ctx.lineTo(810, 680); ctx.moveTo(660, 480); ctx.lineTo(960, 480); ctx.stroke();
  ctx.beginPath(); ctx.rect(652, 272, 316, 416); boya(ctx, null, KONTUR, 5);
  for (const [x0, yon] of [[625, 1], [995, -1]]) { ctx.beginPath(); ctx.moveTo(x0, 240); ctx.lineTo(x0 + yon * 70, 240); ctx.quadraticCurveTo(x0 + yon * 50, 500, x0 + yon * 85, 760); ctx.lineTo(x0, 760); ctx.closePath(); boya(ctx, '#2f8f8a', KONTUR, 6); }
  ctx.beginPath(); ctx.roundRect(600, 226, 420, 22, 10); boya(ctx, '#8a5a3c', KONTUR, 5);
  // indirilmiş çerçevelerin duvarda bıraktığı açık izler
  for (const [x, y, w, h] of [[380, 430, 160, 130], [420, 620, 100, 120]]) {
    ctx.fillStyle = '#f8ecd6'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(x + w / 2, y - 12, 5, 0, Math.PI * 2); ctx.fill();
  }
  // zemin
  ctx.fillStyle = MR.parke; ctx.fillRect(-400, 1180, W + 800, 1300);
  ctx.strokeStyle = MR.parkeCizgi; ctx.lineWidth = 4; ctx.beginPath();
  for (let k = 1; k < 12; k++) { const y = 1180 + 26 * k + 6 * k * k; ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); }
  ctx.stroke();
  ctx.beginPath(); ctx.rect(-400, 1158, W + 800, 26); boya(ctx, MR.supurgelik, KONTUR, 6);
  // koli yığını (sağ arka) + rulo halı
  koli(ctx, 880, 1300, 180, 125, 'TABAK'); koli(ctx, 1040, 1300, 150, 140, 'KİTAP'); koli(ctx, 950, 1175, 150, 115, 'OYUNCAK');
  ctx.save(); ctx.translate(560, 1262);
  ctx.beginPath(); ctx.roundRect(-150, -32, 300, 64, 32); boya(ctx, '#c9503e', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(150, 0, 18, 32, 0, 0, Math.PI * 2); boya(ctx, '#a83d2f', KONTUR, 5);
  ctx.strokeStyle = '#a83d2f'; ctx.lineWidth = 5; for (const x of [-80, 0, 80]) { ctx.beginPath(); ctx.moveTo(x, -30); ctx.lineTo(x, 30); ctx.stroke(); }
  ctx.restore();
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

// ------------------------------------------------ hayal arka planı (yumuşak lila, düz)
function hayalArka(ctx, t) {
  ctx.fillStyle = '#ebe3f6'; ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.fillStyle = '#e2d7f2';
  for (const [x, y, r] of [[200, 400, 160], [880, 300, 210], [620, 760, 130], [150, 1000, 110]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#d9cbee'; ctx.fillRect(-400, 1560, W + 800, 900);
  ctx.beginPath(); ctx.moveTo(-400, 1560); ctx.lineTo(W + 400, 1560); boya(ctx, null, KONTUR, 6);
}
// ekran kenarında bulut çerçeve (hayal sahnesi)
function hayalCercevesi(ctx, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  const d = [];
  for (let x = 0; x <= W; x += 90) { d.push([x, 0, 70 + 14 * Math.sin(x)]); d.push([x, H, 70 + 14 * Math.cos(x)]); }
  for (let y = 0; y <= H; y += 90) { d.push([0, y, 62 + 12 * Math.sin(y)]); d.push([W, y, 62 + 12 * Math.cos(y)]); }
  daireKumesi(ctx, d, '#ffffff', 6);
  ctx.restore();
}

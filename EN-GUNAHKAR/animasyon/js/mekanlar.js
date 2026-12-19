// EN GÜNAHKÂR — mekânlar: Tur dağı, çöl yolu, vaha köyü, kumsal.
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
// ---------------------------------------------------------------- ortak: taş ev, selvi, zeytin ağacı, zemin
function tasEv(ctx, x, zemin, w, h, renk, isik = 0, kemer = true) {
  ctx.beginPath(); ctx.rect(x - w / 2, zemin - h, w, h); boya(ctx, renk, KONTUR, 5);
  ctx.fillStyle = rgba(KONTUR, 0.15); ctx.fillRect(x - w / 2, zemin - h, w, 12);
  ctx.strokeStyle = rgba(KONTUR, 0.12); ctx.lineWidth = 3;
  for (let y = zemin - h + 40; y < zemin; y += 44) { ctx.beginPath(); ctx.moveTo(x - w / 2 + 6, y); ctx.lineTo(x + w / 2 - 6, y); ctx.stroke(); }
  const pr = isik > 0.01 ? rgba('#ffcf7a', 0.3 + 0.65 * isik) : '#4a3e3a';
  for (const px of w > 200 ? [-w * 0.25, w * 0.25] : [0]) { ctx.beginPath(); kemer ? ctx.roundRect(x + px - 18, zemin - h + 50, 36, 52, [18, 18, 2, 2]) : ctx.rect(x + px - 18, zemin - h + 50, 36, 46); boya(ctx, pr, KONTUR, 4); }
}
function selvi(ctx, x, zemin, s, renk = '#3e6a4a') {
  ctx.beginPath(); ctx.moveTo(x, zemin - 330 * s); ctx.quadraticCurveTo(x + 62 * s, zemin - 160 * s, x + 34 * s, zemin); ctx.lineTo(x - 34 * s, zemin); ctx.quadraticCurveTo(x - 62 * s, zemin - 160 * s, x, zemin - 330 * s); ctx.closePath(); boya(ctx, renk, KONTUR, 5);
}
function zeytin(ctx, x, zemin, s, renk = '#7a9a6a', isik = '#94b484', tohum = 3) {
  ctx.beginPath(); ctx.moveTo(x - 18 * s, zemin); ctx.quadraticCurveTo(x - 30 * s, zemin - 90 * s, x - 6 * s, zemin - 160 * s); ctx.lineTo(x + 14 * s, zemin - 160 * s); ctx.quadraticCurveTo(x + 4 * s, zemin - 80 * s, x + 22 * s, zemin); ctx.closePath(); boya(ctx, '#6a5040', KONTUR, 5);
  yaprakKumesi(ctx, x, zemin - 200 * s, 110 * s, renk, isik, tohum);
}
function zeminCiz(ctx, y, renk, cizgi = true) {
  ctx.fillStyle = renk; ctx.fillRect(-700, y, W + 1400, 1600);
  if (cizgi) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); boya(ctx, null, KONTUR, 5); }
}
function hurma(ctx, x, y, s, renk = '#4a7a4a', govde = '#7a5a40') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-30, -200, 6, -400); ctx.lineTo(22, -400); ctx.quadraticCurveTo(-8, -200, 14, 0); ctx.closePath(); boya(ctx, govde, KONTUR, 5);
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI / 2 + (k - 3) * 0.48, L = 190 - Math.abs(k - 3) * 14;
    ctx.save(); ctx.translate(14, -400); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.5, -34, L, 30); ctx.quadraticCurveTo(L * 0.5, 8, 0, 0); ctx.closePath(); boya(ctx, renk, KONTUR, 4);
    ctx.restore();
  }
  ctx.restore();
}
function kerpicEv(ctx, x, zemin, w, h, renk, isik = 0) {
  ctx.beginPath(); ctx.rect(x - w / 2, zemin - h, w, h); boya(ctx, renk, KONTUR, 5);
  ctx.fillStyle = rgba(KONTUR, 0.16); ctx.fillRect(x - w / 2, zemin - h, w, 12);
  for (let k = -1; k <= 1; k += 2) { ctx.beginPath(); ctx.rect(x + k * w * 0.25 - 16, zemin - h + 50, 32, 40); boya(ctx, isik > 0.01 ? rgba('#ffcf7a', 0.3 + 0.6 * isik) : '#5a4438', KONTUR, 4); }
  ctx.beginPath(); ctx.roundRect(x - 26, zemin - 110, 52, 110, [26, 26, 0, 0]); boya(ctx, '#6a4a34', KONTUR, 4);
}
// ---------------------------------------------------------------- Tur dağı: kayalık dağ, zirvede nur; gökten inen ışık
const TUR = { zirve: [540, 720] };
function turDagi(ctx, t, safak = 0.7, isik = 0) {
  gokyuzu(ctx, 1250, safak, t, 3);
  bulutSeritleri(ctx, t, [[180, 300, 260], [860, 220, 220], [560, 420, 200]], `rgba(255,236,220,${0.3 + 0.3 * safak})`);
  ctx.fillStyle = renkKar('#4a3e5a', '#c89a7a', safak); ctx.beginPath(); ctx.moveTo(-700, 1150); ctx.lineTo(-100, 960); ctx.lineTo(150, 1060); ctx.lineTo(900, 940); ctx.lineTo(W + 700, 1120); ctx.lineTo(W + 700, 1500); ctx.lineTo(-700, 1500); ctx.closePath(); ctx.fill();
  // dağ
  ctx.beginPath(); ctx.moveTo(-300, 1700); ctx.lineTo(120, 1050); ctx.lineTo(300, 940); ctx.lineTo(420, 780); ctx.lineTo(500, 730); ctx.lineTo(600, 730); ctx.lineTo(700, 820); ctx.lineTo(820, 900); ctx.lineTo(980, 1080); ctx.lineTo(1400, 1700); ctx.closePath();
  boya(ctx, renkKar('#5a4a5a', '#b8866a', safak), KONTUR, 7);
  ctx.save(); ctx.clip();
  ctx.fillStyle = rgba('#3a2a22', 0.18); ctx.beginPath(); ctx.moveTo(600, 730); ctx.lineTo(700, 820); ctx.lineTo(820, 900); ctx.lineTo(980, 1080); ctx.lineTo(1400, 1700); ctx.lineTo(560, 1700); ctx.lineTo(640, 1200); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba(KONTUR, 0.25); ctx.lineWidth = 5; for (const [a, b, c, d] of [[300, 1000, 380, 1160], [420, 860, 470, 980], [720, 900, 680, 1060], [200, 1200, 300, 1380], [860, 1100, 820, 1300]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(550, 736, 70, 14, 0, 0, Math.PI * 2); boya(ctx, renkKar('#6a5a6a', '#c8967a', safak), KONTUR, 4);
  ctx.fillStyle = renkKar('#5a4a5a', '#c89a76', safak); ctx.fillRect(-700, 1690, W + 1400, 1200);
  huzme(ctx, 560, -420, 550, 700, 80, 150, isik);
}
// ---------------------------------------------------------------- çöl: kum tepeleri, uzakta vaha köyü; ışıklı yol
function colYol(ctx, t, yol = 0) {
  gokyuzu(ctx, 1080, 0.9, t, 7);
  ctx.fillStyle = '#e8c890'; ctx.beginPath(); ctx.moveTo(-700, 1080); ctx.quadraticCurveTo(200, 1020, 600, 1080); ctx.quadraticCurveTo(900, 1120, W + 700, 1060); ctx.lineTo(W + 700, 1400); ctx.lineTo(-700, 1400); ctx.closePath(); ctx.fill();
  // uzaktaki vaha
  for (const [x, w, h] of [[820, 90, 60], [900, 110, 76], [980, 80, 54]]) { ctx.fillStyle = '#c89a6a'; ctx.fillRect(x - w / 2, 1100 - h, w, h); ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.strokeRect(x - w / 2, 1100 - h, w, h); }
  hurma(ctx, 760, 1110, 0.35); hurma(ctx, 1040, 1110, 0.4); hurma(ctx, 940, 1104, 0.3);
  ctx.fillStyle = '#dcb47a'; ctx.beginPath(); ctx.moveTo(-700, 1250); ctx.quadraticCurveTo(100, 1130, 500, 1220); ctx.quadraticCurveTo(900, 1300, W + 700, 1200); ctx.lineTo(W + 700, 2000); ctx.lineTo(-700, 2000); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-700, 1250); ctx.quadraticCurveTo(100, 1130, 500, 1220); ctx.quadraticCurveTo(900, 1300, W + 700, 1200); boya(ctx, null, KONTUR, 5);
  ctx.fillStyle = '#d0a46a'; ctx.beginPath(); ctx.moveTo(-700, 1640); ctx.quadraticCurveTo(300, 1520, 700, 1620); ctx.quadraticCurveTo(1000, 1700, W + 700, 1600); ctx.lineTo(W + 700, 2200); ctx.lineTo(-700, 2200); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-700, 1640); ctx.quadraticCurveTo(300, 1520, 700, 1620); ctx.quadraticCurveTo(1000, 1700, W + 700, 1600); boya(ctx, null, KONTUR, 5);
  ctx.strokeStyle = rgba('#b8884a', 0.4); ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-100 + k * 200, 1300 + (k % 2) * 60); ctx.quadraticCurveTo(k * 200, 1280 + (k % 2) * 60, 100 + k * 200, 1300 + (k % 2) * 60); ctx.stroke(); }
  if (yol > 0.01) { const n = 30; for (let k = 0; k < n * yol; k++) { const [x, y] = colYolNokta(k / n); const g = ctx.createRadialGradient(x, y, 1, x, y, 18); g.addColorStop(0, 'rgba(255,250,224,0.95)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); } }
}
function colYolNokta(u) { const x = kar(140, 900, u) + Math.sin(u * 5) * 70 * (1 - u), y = kar(1720, 1110, Math.pow(u, 0.8)); return [x, y]; }
// ---------------------------------------------------------------- vaha köyü: kerpiç evler, hurmalar, kuyu
const VH = { zemin: 1560 };
function vaha(ctx, t, safak = 0.9) {
  gokyuzu(ctx, 1150, safak, t, 11);
  ctx.fillStyle = '#e2c290'; ctx.beginPath(); ctx.moveTo(-700, 1150); ctx.quadraticCurveTo(300, 1080, 700, 1140); ctx.lineTo(W + 700, 1120); ctx.lineTo(W + 700, 1500); ctx.lineTo(-700, 1500); ctx.closePath(); ctx.fill();
  kerpicEv(ctx, 120, 1250, 300, 280, '#d4a878'); kerpicEv(ctx, 960, 1250, 320, 300, '#caa070');
  hurma(ctx, 320, 1260, 1.0); hurma(ctx, 760, 1260, 0.85); hurma(ctx, 1080, 1270, 0.9);
  ctx.fillStyle = '#dcb880'; ctx.fillRect(-700, 1250, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1250); ctx.lineTo(W + 700, 1250); boya(ctx, null, KONTUR, 5);
  // kuyu
  ctx.beginPath(); ctx.rect(560, 1340, 200, 150); boya(ctx, '#b8a07a', KONTUR, 6); ctx.beginPath(); ctx.ellipse(660, 1340, 100, 24, 0, 0, Math.PI * 2); boya(ctx, '#4a3e3a', KONTUR, 5);
  for (const dx of [580, 740]) { ctx.beginPath(); ctx.rect(dx - 8, 1200, 16, 140); boya(ctx, '#7a5a40', KONTUR, 4); }
  ctx.beginPath(); ctx.rect(568, 1192, 184, 16); boya(ctx, '#7a5a40', KONTUR, 4);
}
// ---------------------------------------------------------------- kumsal: solda kum tepeleri, sağda deniz (geniş; kamera kayar)
const SHL = { zemin: 1600 };
function kumsal(ctx, t, aksam = 0.6) {
  gokyuzu(ctx, 1150, aksam, t, 19);
  bulutSeritleri(ctx, t, [[300, 280, 260], [1100, 360, 300], [1600, 240, 240]], 'rgba(255,232,220,0.55)');
  // deniz
  const g = ctx.createLinearGradient(0, 1150, 0, 1700); g.addColorStop(0, '#5a8ab8'); g.addColorStop(1, '#3a6a9a'); ctx.fillStyle = g; ctx.fillRect(-700, 1150, 3200, 900);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let k = 0; k < 18; k++) { const x = 700 + (k * 173) % 1500 + Math.sin(t * 0.6 + k) * 20, y = 1190 + (k * 53) % 380; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.quadraticCurveTo(x, y - 10, x + 30, y); ctx.stroke(); }
  const gs = ctx.createRadialGradient(1500, 1150, 20, 1500, 1150, 600); gs.addColorStop(0, 'rgba(255,220,170,0.55)'); gs.addColorStop(1, 'rgba(255,220,170,0)'); ctx.fillStyle = gs; ctx.fillRect(900, 550, 1300, 1100);
  // kum (solda tepe, sağa doğru kıyı)
  ctx.fillStyle = '#e2c08a'; ctx.beginPath(); ctx.moveTo(-700, 1000); ctx.quadraticCurveTo(0, 900, 400, 1050); ctx.quadraticCurveTo(700, 1180, 900, 1300); ctx.quadraticCurveTo(1200, 1460, 1500, 1520); ctx.quadraticCurveTo(2000, 1600, 2600, 1620); ctx.lineTo(2600, 2400); ctx.lineTo(-700, 2400); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-700, 1000); ctx.quadraticCurveTo(0, 900, 400, 1050); ctx.quadraticCurveTo(700, 1180, 900, 1300); ctx.quadraticCurveTo(1200, 1460, 1500, 1520); ctx.quadraticCurveTo(2000, 1600, 2600, 1620); boya(ctx, null, KONTUR, 5);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(900, 1290); ctx.quadraticCurveTo(1200, 1440 + Math.sin(t) * 8, 1500, 1505); ctx.quadraticCurveTo(2000, 1585, 2600, 1605); ctx.stroke();
  ctx.strokeStyle = rgba('#b8884a', 0.35); ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-200 + k * 180, 1250 + (k % 3) * 90); ctx.quadraticCurveTo(-120 + k * 180, 1230 + (k % 3) * 90, -40 + k * 180, 1250 + (k % 3) * 90); ctx.stroke(); }
  // oturulan kaya
  ctx.beginPath(); ctx.moveTo(250, SHL.zemin); ctx.quadraticCurveTo(240, SHL.zemin - 190, 420, SHL.zemin - 200); ctx.quadraticCurveTo(700, SHL.zemin - 210, 720, SHL.zemin); ctx.closePath(); boya(ctx, '#a8907a', KONTUR, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.ellipse(400, SHL.zemin - 170, 90, 18, -0.05, 0, Math.PI * 2); ctx.fill();
}

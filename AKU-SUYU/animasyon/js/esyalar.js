// AKÜ SUYU — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
// Hepsi sakin: titreme/parlama yok, hareketler yavaş.

// yuvarlak köşeli kart: üstte büyük yazı, altta küçük
function kart(ctx, x, y, w, h, renk, buyuk, kucuk, olcek, aci = 0, yaziRenk = '#ffffff') {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek); ctx.rotate(derece(aci));
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 26); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26); boya(ctx, renk, KONTUR, 7);
  if (kucuk) {
    yaziKonturlu(ctx, buyuk, 0, -h * 0.12, h * 0.42, yaziRenk, 6);
    ctx.font = `800 ${h * 0.2}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = KONTUR; ctx.fillText(kucuk, 0, h * 0.28);
  } else yaziKonturlu(ctx, buyuk, 0, 2, h * 0.5, yaziRenk, 6);
  ctx.restore();
}

// sekiz köşeli yıldız süsü (iki kare üst üste)
function sekizKose(ctx, x, y, s, renk) {
  ctx.save(); ctx.translate(x, y);
  for (const a of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.rect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4); boya(ctx, renk, KONTUR, 3); ctx.restore(); }
  daire(ctx, 0, 0, s * 0.35, '#fbf3df', 3);
  ctx.restore();
}

function damla(ctx, x, y, s, renk = '#8fd3f4', alfa = 1) {        // ter damlası
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.2, s * 0.75, s * 0.35, 0, s * 0.75); ctx.bezierCurveTo(-s * 0.75, s * 0.35, -s * 0.5, -s * 0.2, 0, -s); ctx.closePath();
  boya(ctx, renk, KONTUR, Math.max(2.5, s * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.22, s * 0.1, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// unvan rozeti: madalya gibi yuvarlak uçlu kurdele + kart (VEKİL? BAŞKAN? …)
function rozet(ctx, x, y, metin, renk, olcek, aci = 0, boyut = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek * boyut, olcek * boyut);
  ctx.font = `800 54px ${YAZI_TIPI}`; const w = Math.max(200, ctx.measureText(metin).width + 70), h = 92;
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 7, -h / 2 + 9, w, h, 46); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 46); boya(ctx, renk, KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 36); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4; ctx.stroke();
  yaziKonturlu(ctx, metin, 0, 3, 54, '#ffffff', 6);
  ctx.restore();
}

// fırtına bulutu (kızgın kadının başının üstünde; yağmur çizgileri yavaşça iner)
function firtinaBulutu(ctx, x, y, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#7a8aa0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) { const u = (t * 0.8 + k * 0.23) % 1, xx = -80 + k * 40; ctx.globalAlpha = alfa * Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(xx - u * 10, 40 + u * 90); ctx.lineTo(xx - u * 10 - 6, 62 + u * 90); ctx.stroke(); }
  ctx.globalAlpha = alfa;
  daireKumesi(ctx, [[-70, 10, 48], [-20, -18, 60], [40, -6, 54], [86, 16, 40], [10, 26, 46]], '#5a6272', 7);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.ellipse(-30, -38, 26, 12, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// cep telefonu (kulağa tutulan eşya kancası)
const cepTel = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(-0.2);
  ctx.beginPath(); ctx.roundRect(-0.2 * R, -0.62 * R, 0.4 * R, 0.78 * R, 0.08 * R); boya(ctx, '#2a2a30', KONTUR, LW * 0.7);
  ctx.fillStyle = '#5a6a8a'; ctx.fillRect(-0.14 * R, -0.54 * R, 0.28 * R, 0.56 * R);
  ctx.restore();
};
// @@ÖZEL
// akü: gövde, iki kutup, altı dolum kapağı (açıkken delikler + hafif buhar)
function aku(ctx, x, ust, s, kapakAcik = 1, t = 0) {
  ctx.save(); ctx.translate(x, ust); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-150, 0, 300, 190, 14); boya(ctx, '#3a3e48', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-150, 0, 300, 40); boya(ctx, '#4a4e58', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-110, 80, 220, 70, 10); boya(ctx, '#e0a030', KONTUR, 5);
  yaziKonturlu(ctx, '12V', 0, 117, 44, '#3a3e48', 0);
  for (const [dx, renk, m] of [[-120, '#e2504f', '+'], [120, '#3a3a40', '−']]) { ctx.beginPath(); ctx.rect(dx - 16, -24, 32, 26); boya(ctx, renk, KONTUR, 4); yaziKonturlu(ctx, m, dx, -46, 30, '#ffffff', 5); }
  for (let k = 0; k < 6; k++) {
    const cx = -75 + k * 30;
    if (kapakAcik > 0.5) { daire(ctx, cx, 20, 9, '#1a1c22', 3); }
    else { ctx.beginPath(); ctx.roundRect(cx - 11, 10, 22, 16, 4); boya(ctx, '#e0a030', KONTUR, 3); }
  }
  if (kapakAcik > 0.5) {
    ctx.strokeStyle = 'rgba(200,240,160,0.5)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1, cx = -60 + k * 60; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(cx, 6 - u * 50); ctx.quadraticCurveTo(cx + 12, -14 - u * 50, cx, -34 - u * 50); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
// ince belli çay bardağı (elde)
const cayEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.35 * R);
  ctx.beginPath(); ctx.moveTo(-0.2 * R, -0.3 * R); ctx.quadraticCurveTo(-0.08 * R, 0, -0.18 * R, 0.3 * R); ctx.lineTo(0.18 * R, 0.3 * R); ctx.quadraticCurveTo(0.08 * R, 0, 0.2 * R, -0.3 * R); ctx.closePath(); boya(ctx, '#c0502a', KONTUR, LW * 0.5);
  ctx.beginPath(); ctx.ellipse(0, 0.36 * R, 0.26 * R, 0.07 * R, 0, 0, Math.PI * 2); boya(ctx, '#f4f2ee', KONTUR, LW * 0.4);
  ctx.restore();
};
// sigara paketi (babanın elinde; "ALMA!" vurgusu için)
const paketEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.3 * R); ctx.rotate(-0.15);
  ctx.beginPath(); ctx.roundRect(-0.25 * R, -0.38 * R, 0.5 * R, 0.7 * R, 0.05 * R); boya(ctx, '#f4f2ee', KONTUR, LW * 0.5);
  ctx.fillStyle = '#c0502a'; ctx.fillRect(-0.22 * R, -0.35 * R, 0.44 * R, 0.24 * R);
  ctx.restore();
};
// motosiklet (yandan, sağa bakar); sele üstü (x, y) — sürücü buraya oturur
function motosiklet(ctx, x, y, s, t = 0, hiz = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const dx of [-210, 230]) {
    ctx.save(); ctx.translate(dx, 150); ctx.rotate(t * hiz * 6);
    ctx.beginPath(); ctx.arc(0, 0, 105, 0, Math.PI * 2); boya(ctx, '#2a2a30', KONTUR, 7); ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); boya(ctx, '#b8bcc4', KONTUR, 5);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.stroke(); }
    ctx.restore();
  }
  tup(ctx, [[-210, 150], [-60, 70], [120, 70], [230, 150]], 18, '#5a5e68');
  ctx.beginPath(); ctx.moveTo(-90, 40); ctx.quadraticCurveTo(40, -20, 170, 30); ctx.lineTo(150, 110); ctx.lineTo(-60, 110); ctx.closePath(); boya(ctx, '#c0302a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-160, -6, 200, 46, 20); boya(ctx, '#2a2a30', KONTUR, 6);       // sele
  tup(ctx, [[200, 40], [230, -110]], 14, '#8a8e98'); tup(ctx, [[200, -120], [270, -110]], 12, '#2a2a30');
  ctx.beginPath(); ctx.ellipse(262, -40, 26, 34, 0, 0, Math.PI * 2); boya(ctx, '#fff2b0', KONTUR, 5);
  ctx.restore();
}
// sansür bandı: pikselli blok + yazı
function sansur(ctx, x, y, w, h, alfa = 1, aci = 0) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(derece(aci));
  const n = 6, m = 3, rn = rastgele(11);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { ctx.fillStyle = ['#e07a9a', '#d0608a', '#f0a0b8', '#c85a80'][Math.floor(rn() * 4)]; ctx.fillRect(-w / 2 + i * w / n, -h / 2 + j * h / m, w / n + 1, h / m + 1); }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.strokeRect(-w / 2, -h / 2, w, h);
  yaziKonturlu(ctx, 'SANSÜR', 0, 4, h * 0.42, '#ffffff', 8);
  ctx.restore();
}
// pantolonun arkası (yakın plan): delikler büyüdükçe beyaz don görünür; ortada sansür bandı
function pantolonArka(ctx, x, y, s, delik, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-300, -260); ctx.lineTo(300, -260); ctx.lineTo(330, 300); ctx.lineTo(40, 300); ctx.lineTo(0, 60); ctx.lineTo(-40, 300); ctx.lineTo(-330, 300); ctx.closePath(); boya(ctx, '#4a6a9a', KONTUR, 8);
  ctx.beginPath(); ctx.rect(-300, -260, 600, 60); boya(ctx, '#3e5a86', KONTUR, 7);
  for (const dx of [-170, 170]) { ctx.beginPath(); ctx.moveTo(dx - 80, -130); ctx.lineTo(dx + 80, -130); ctx.lineTo(dx + 70, 0); ctx.lineTo(dx, 30); ctx.lineTo(dx - 70, 0); ctx.closePath(); boya(ctx, '#557aac', KONTUR, 5); }
  ctx.strokeStyle = '#e0a030'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(0, 60); ctx.stroke(); ctx.setLineDash([]);
  const delikler = [[-150, -40, 70], [140, -60, 80], [-40, 120, 60], [210, 150, 50], [-220, 160, 46], [60, -150, 40]];
  delikler.forEach(([dx, dy, r], i) => { const rr = r * sinirla(delik * 1.6 - i * 0.12); if (rr < 2) return; ctx.beginPath(); ctx.ellipse(dx, dy, rr, rr * 0.8, i, 0, Math.PI * 2); boya(ctx, '#f4f2ee', KONTUR, 5); });
  sansur(ctx, 0, 60, 380, 120, sinirla(delik * 2 - 0.4), -4);
  ctx.restore();
}
// dikiz aynası: içinde arkadaki manzara + sansür bandı
function dikizAynasi(ctx, x, y, s, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  tup(ctx, [[0, 230], [0, 360]], 20, '#5a5e68');
  ctx.beginPath(); ctx.ellipse(0, 0, 300, 230, 0, 0, Math.PI * 2); boya(ctx, '#2a2a30', KONTUR, 8);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 270, 200, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#a6cce6'; ctx.fillRect(-300, -220, 600, 440); ctx.fillStyle = '#e6e0d2'; ctx.fillRect(-300, -40, 600, 300);
  ctx.fillStyle = '#4a6a9a'; ctx.beginPath(); ctx.roundRect(-200, 40, 400, 200, 40); ctx.fill();
  sansur(ctx, 0, 70, 360, 140, 1, -3);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-120, -110, 90, 30, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore(); ctx.restore();
}
// yasak fotoğraf makinesi
function fotoMakinesi(ctx, x, y, s, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, alfa); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-130, -80, 260, 170, 24); boya(ctx, '#3a3e48', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-60, -110, 90, 40, 10); boya(ctx, '#3a3e48', KONTUR, 6);
  daire(ctx, 0, 6, 58, '#9ab8d8', 7); daire(ctx, 0, 6, 28, '#2a2a30', 4);
  ctx.strokeStyle = '#d9534f'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 170, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-120, -120); ctx.lineTo(120, 120); ctx.stroke();
  ctx.restore();
}

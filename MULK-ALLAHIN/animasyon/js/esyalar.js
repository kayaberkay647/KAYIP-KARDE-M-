// MÜLK ALLAH'IN — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- dev cip (yan görünüş, markasız): koyu yeşil, krom çizgi, kocaman tekerlekler
function cip(ctx, x, y, s) {        // (x, y): gövdenin sol alt köşesi zemin hizasında
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(30,20,10,0.3)'; ctx.beginPath(); ctx.ellipse(560, 10, 600, 40, 0, 0, Math.PI * 2); ctx.fill();
  // gövde
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, -470); ctx.quadraticCurveTo(0, -500, 30, -505); ctx.lineTo(170, -520);
  ctx.lineTo(300, -820); ctx.quadraticCurveTo(312, -846, 350, -848); ctx.lineTo(880, -848); ctx.quadraticCurveTo(920, -846, 940, -810);
  ctx.lineTo(1080, -540); ctx.lineTo(1100, -480); ctx.lineTo(1110, -150); ctx.quadraticCurveTo(1110, -110, 1070, -110); ctx.lineTo(40, -110); ctx.quadraticCurveTo(0, -110, 0, -150); ctx.closePath();
  boya(ctx, '#2e4a3e', KONTUR, 9);
  ctx.fillStyle = '#3c5c4e'; ctx.fillRect(20, -500, 1070, 60);
  // camlar
  for (const [a, b] of [[[220, -520], [470, -520]], [[500, -520], [760, -520]], [[790, -520], [1010, -540]]]) {
    ctx.beginPath(); ctx.moveTo(a[0] + 8, a[1] - 12);
    if (a[0] < 300) { ctx.lineTo(318, -800); ctx.lineTo(470, -800); } else if (a[0] < 600) { ctx.lineTo(500, -800); ctx.lineTo(760, -800); } else { ctx.lineTo(790, -800); ctx.lineTo(900, -800); }
    ctx.lineTo(b[0], b[1] - 12); ctx.closePath(); boya(ctx, '#a8c8d0', KONTUR, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.moveTo(a[0] + 60, a[1] - 40); ctx.lineTo(a[0] + 110, a[1] - 40); ctx.lineTo(a[0] + 170, -780); ctx.lineTo(a[0] + 120, -780); ctx.closePath(); ctx.fill();
  }
  // kapı çizgileri, kollar, krom
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; for (const dx of [485, 775]) { ctx.beginPath(); ctx.moveTo(dx, -515); ctx.lineTo(dx, -160); ctx.stroke(); }
  for (const dx of [400, 690]) { ctx.beginPath(); ctx.roundRect(dx, -440, 60, 18, 9); boya(ctx, '#c8ccd0', KONTUR, 4); }
  ctx.beginPath(); ctx.roundRect(30, -260, 1060, 26, 13); boya(ctx, '#c8ccd0', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(330, -870, 560, 20, 10); boya(ctx, '#2a2a2a', KONTUR, 5);          // tavan rayı
  ctx.beginPath(); ctx.roundRect(1060, -470, 50, 90, 12); boya(ctx, '#ffe8a0', KONTUR, 5);          // far
  ctx.beginPath(); ctx.roundRect(0, -470, 30, 110, 10); boya(ctx, '#d84a3a', KONTUR, 5);            // stop
  // tekerlekler
  for (const wx of [230, 880]) {
    ctx.beginPath(); ctx.arc(wx, -110, 190, Math.PI, 0); boya(ctx, '#1e2a24', KONTUR, 7);
    daire(ctx, wx, -60, 165, '#262628', 8); daire(ctx, wx, -60, 95, '#b8bcc0', 6);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(wx + Math.cos(a) * 30, -60 + Math.sin(a) * 30); ctx.lineTo(wx + Math.cos(a) * 88, -60 + Math.sin(a) * 88); boya(ctx, null, '#7a7e84', 14); }
    daire(ctx, wx, -60, 28, '#5a5e64', 5);
  }
  ctx.restore();
}
// ---------------------------------------------------------------- eldeki eşyalar
const eldeAnahtar = (c, el, R) => {
  c.save(); c.translate(el[0], el[1] + 0.25 * R); c.rotate(0.25 * Math.sin(Date.now ? 0 : 0));
  c.beginPath(); c.moveTo(0, -0.1 * R); c.lineTo(0, 0.35 * R); boya(c, null, '#b8a060', 0.04 * R);
  c.beginPath(); c.roundRect(-0.16 * R, 0.35 * R, 0.32 * R, 0.5 * R, 0.1 * R); boya(c, '#2a2a2e', KONTUR, LW * 0.7);
  daire(c, 0, 0.5 * R, 0.06 * R, '#d84a3a', LW * 0.4); daire(c, 0, 0.7 * R, 0.05 * R, '#5a8ad0', LW * 0.4);
  c.restore();
};
const eldeTorba = renk => (c, el, R) => {
  c.save(); c.translate(el[0], el[1]);
  c.beginPath(); c.arc(0, 0.15 * R, 0.22 * R, Math.PI, 0); boya(c, null, KONTUR, 0.06 * R);
  c.beginPath(); c.moveTo(-0.5 * R, 0.2 * R); c.lineTo(0.5 * R, 0.2 * R); c.lineTo(0.42 * R, 1.3 * R); c.lineTo(-0.42 * R, 1.3 * R); c.closePath(); boya(c, renk, KONTUR, LW * 0.8);
  kalp(c, 0, 0.75 * R, 0.32 * R, 1, 0, '#fff4e4');
  c.restore();
};
const eldeVergi = (c, el, R) => {
  c.save(); c.translate(el[0], el[1] - 0.6 * R); c.rotate(-0.08);
  c.beginPath(); c.roundRect(-0.6 * R, -0.75 * R, 1.2 * R, 1.5 * R, 0.06 * R); boya(c, '#fff8e6', KONTUR, LW * 0.8);
  c.fillStyle = '#c85a4a'; c.fillRect(-0.5 * R, -0.62 * R, 1.0 * R, 0.2 * R);
  c.fillStyle = 'rgba(80,60,50,0.5)'; for (let k = 0; k < 5; k++) c.fillRect(-0.48 * R, -0.25 * R + k * 0.18 * R, (k % 2 ? 0.7 : 0.95) * R, 0.06 * R);
  c.font = `800 ${0.24 * R}px ${YAZI_TIPI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('VERGİ', 0, -0.51 * R);
  c.restore();
};
// düşünce balonundaki simgeler: araba ve kol saati (markasız)
function ikonAraba(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-90, 10); ctx.lineTo(-90, -20); ctx.lineTo(-50, -25); ctx.lineTo(-25, -60); ctx.lineTo(50, -60); ctx.lineTo(80, -25); ctx.lineTo(95, -15); ctx.lineTo(95, 10); ctx.closePath(); boya(ctx, '#2e4a3e', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-15, -52); ctx.lineTo(10, -52); ctx.lineTo(10, -28); ctx.lineTo(-35, -28); ctx.closePath(); boya(ctx, '#a8c8d0', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(22, -52); ctx.lineTo(45, -52); ctx.lineTo(66, -28); ctx.lineTo(22, -28); ctx.closePath(); boya(ctx, '#a8c8d0', KONTUR, 4);
  for (const wx of [-52, 58]) { daire(ctx, wx, 12, 24, '#262628', 5); daire(ctx, wx, 12, 10, '#b8bcc0', 3); }
  ctx.restore();
}
function ikonSaat(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-26, -90, 52, 180, 14); boya(ctx, '#8a5a3a', KONTUR, 5);
  daire(ctx, 0, 0, 52, '#e8c060', 6); daire(ctx, 0, 0, 40, '#fff8e8', 4);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -28); ctx.moveTo(0, 0); ctx.lineTo(20, 8); boya(ctx, null, KONTUR, 5);
  ctx.restore();
}

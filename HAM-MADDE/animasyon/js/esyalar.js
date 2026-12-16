// HAM MADDE — eşyalar: kart, rozet, ter damlası, fırtına bulutu, koli, baret, çay bardağı, tabure.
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
// koli (üstünde etiket)
function koli(ctx, x, y, w, h, renk, etiket) {
  ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); boya(ctx, renk, KONTUR, 6);
  ctx.fillStyle = rgba('#ffffff', 0.25); ctx.fillRect(x - 16, y - h, 32, h);
  if (etiket) yaziKonturlu(ctx, etiket, x, y - h / 2 + 4, Math.min(40, w / etiket.length * 1.7), '#ffffff', 6);
}
// sarı baret (kafanın üstüne)
function baret(ctx, x, y, R, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci));
  ctx.beginPath(); ctx.ellipse(0, 0, 1.18 * R, 0.2 * R, 0, 0, Math.PI * 2); boya(ctx, '#f2c230', KONTUR, LW);
  ctx.beginPath(); ctx.moveTo(-0.95 * R, 0); ctx.bezierCurveTo(-0.95 * R, -0.95 * R, 0.95 * R, -0.95 * R, 0.95 * R, 0); ctx.closePath(); boya(ctx, '#f6cf3e', KONTUR, LW);
  ctx.beginPath(); ctx.roundRect(-0.14 * R, -0.72 * R, 0.28 * R, 0.7 * R, 0.1 * R); boya(ctx, '#e2b020', KONTUR, LW * 0.6);
  ctx.restore();
}
// ince belli çay bardağı (elde tutulan eşya kancası)
const cayBardagi = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.25 * R); const s = R * 0.006;
  ctx.beginPath(); ctx.moveTo(-26 * s * 10 / 10, -70 * s); ctx.quadraticCurveTo(-12 * s, -35 * s, -22 * s, 0); ctx.lineTo(22 * s, 0); ctx.quadraticCurveTo(12 * s, -35 * s, 26 * s, -70 * s); ctx.closePath();
  boya(ctx, '#b5442e', KONTUR, LW * 0.7);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-18 * s, -66 * s, 6 * s, 50 * s);
  ctx.restore();
};
// ahşap tabure
function tabure(ctx, x, ust, gen, zemin) {
  for (const sg of [-1, 1]) tup(ctx, [[x + sg * gen * 0.35, ust], [x + sg * gen * 0.42, zemin]], 18, '#8a5a3c');
  ctx.beginPath(); ctx.roundRect(x - gen / 2, ust - 10, gen, 40, 12); boya(ctx, '#a06a44', KONTUR, 6);
}

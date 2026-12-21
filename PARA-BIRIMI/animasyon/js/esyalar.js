// PARA BİRİMİ — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- eşyalar: hediye kutusu, kazak, çanta, kâse
function hediye(ctx, x, y, s, renk = '#c84a6a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-90, -70, 180, 140); boya(ctx, renk, KONTUR, 7);
  ctx.fillStyle = '#ffd84a'; ctx.fillRect(-14, -70, 28, 140); ctx.fillRect(-90, -12, 180, 24);
  ctx.beginPath(); ctx.rect(-100, -96, 200, 34); boya(ctx, renk, KONTUR, 7); ctx.fillStyle = '#ffd84a'; ctx.fillRect(-14, -96, 28, 34);
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 34, -112, 34, 20, k * 0.4, 0, Math.PI * 2); boya(ctx, '#ffd84a', KONTUR, 6); }
  ctx.restore();
}
function kazak(ctx, x, y, s, renk = '#4a7ac8') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
  ctx.moveTo(-60, -90); ctx.lineTo(60, -90); ctx.lineTo(130, -40); ctx.lineTo(120, 40); ctx.lineTo(80, 30); ctx.lineTo(80, 100); ctx.lineTo(-80, 100); ctx.lineTo(-80, 30); ctx.lineTo(-120, 40); ctx.lineTo(-130, -40); ctx.closePath(); boya(ctx, renk, KONTUR, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 6; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-70, 10 + k * 28); ctx.lineTo(70, 10 + k * 28); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, -88, 34, 14, 0, 0, Math.PI * 2); boya(ctx, '#3a6ab0', KONTUR, 5); ctx.restore();
}
function canta(ctx, x, y, s, renk = '#8a4a2a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, -40, 54, Math.PI, 0); ctx.strokeStyle = KONTUR; ctx.lineWidth = 20; ctx.stroke(); ctx.strokeStyle = renk; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-100, -44, 200, 130, 18); boya(ctx, renk, KONTUR, 7);
  ctx.beginPath(); ctx.rect(-100, -44, 200, 46); boya(ctx, '#6e3a20', KONTUR, 6); daire(ctx, 0, 2, 12, '#ffd84a', 4); ctx.restore();
}
function kase(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-150, -40); ctx.quadraticCurveTo(-140, 90, 0, 90); ctx.quadraticCurveTo(140, 90, 150, -40); ctx.closePath(); boya(ctx, '#6a9ac8', KONTUR, 7); ctx.beginPath(); ctx.ellipse(0, -40, 150, 30, 0, 0, Math.PI * 2); boya(ctx, '#f4ecd8', KONTUR, 6); ctx.restore(); }
// elde tutulan eşyalar
const kazakEl = (c, el, R) => kazak(c, el[0], el[1] + 0.2 * R, R / 110);
const cantaEl = (c, el, R) => canta(c, el[0], el[1] + 0.5 * R, R / 120);
const hediyeEl = (c, el, R) => hediye(c, el[0], el[1] + 0.1 * R, R / 120);
const paraEl = (c, el, R) => banknot(c, el[0], el[1] - 0.2 * R, R / 260, '#e8a0c0', '200', '₺', -0.2);
const dolarEl = (c, el, R) => banknot(c, el[0], el[1] - 0.2 * R, R / 260, '#9ac89a', '100', '$', -0.2);

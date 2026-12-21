// ALKOLLÜ ADAM — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- eşyalar: ehliyet kartı, ekmek, kedi, yağmur bulutu, kalp
const ehliyetEl = (c, el, R) => { c.save(); c.translate(el[0], el[1] - 0.1 * R); c.rotate(-0.15); c.beginPath(); c.roundRect(-0.55 * R, -0.36 * R, 1.1 * R, 0.72 * R, 0.08 * R); boya(c, '#f0a8c0', KONTUR, LW * 0.8); c.fillStyle = '#c8e0f0'; c.fillRect(-0.45 * R, -0.24 * R, 0.34 * R, 0.44 * R); c.fillStyle = 'rgba(0,0,0,0.35)'; for (let k = 0; k < 3; k++) c.fillRect(-0.02 * R, (-0.2 + k * 0.16) * R, 0.46 * R, 0.07 * R); c.restore(); };
function ekmek(ctx, x, y, s, yarim = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
  if (yarim) { ctx.moveTo(0, -50); ctx.quadraticCurveTo(-130, -60, -140, 0); ctx.quadraticCurveTo(-130, 50, 0, 50); ctx.closePath(); boya(ctx, '#d89a4a', KONTUR, 6); ctx.beginPath(); ctx.ellipse(0, 0, 18, 50, 0, 0, Math.PI * 2); boya(ctx, '#f8e8c0', KONTUR, 5); }
  else { ctx.ellipse(0, 0, 220, 56, 0, 0, Math.PI * 2); boya(ctx, '#d89a4a', KONTUR, 6); ctx.strokeStyle = '#a86a2a'; ctx.lineWidth = 7; for (const dx of [-100, 0, 100]) { ctx.beginPath(); ctx.moveTo(dx - 20, -30); ctx.lineTo(dx + 20, 10); ctx.stroke(); } }
  ctx.restore();
}
const ekmekEl = (c, el, R) => ekmek(c, el[0], el[1], R / 160, true);
const ekmekElAyna = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.scale(-1, 1); ekmek(c, 0, 0, R / 160, true); c.restore(); };
function kedi(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(50, -20); ctx.bezierCurveTo(110, -20, 120, -70, 100 + 10 * Math.sin(t * 2.5), -110); ctx.strokeStyle = KONTUR; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#e89a4a'; ctx.lineWidth = 12; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(10, -40, 70, 48, 0, 0, Math.PI * 2); boya(ctx, '#e89a4a', KONTUR, 6);
  ctx.beginPath(); ctx.arc(-50, -90, 42, 0, Math.PI * 2); boya(ctx, '#f0a85a', KONTUR, 6);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-50 + sg * 14, -124); ctx.lineTo(-50 + sg * 36, -148); ctx.lineTo(-50 + sg * 40, -104); ctx.closePath(); boya(ctx, '#f0a85a', KONTUR, 5); }
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-50 + sg * 16 - 8, -94); ctx.quadraticCurveTo(-50 + sg * 16, -102, -50 + sg * 16 + 8, -94); ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.stroke(); }
  ctx.restore();
}
function mama(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.ellipse(0, 0, 70, 24, 0, 0, Math.PI * 2); boya(ctx, '#4a8ac8', KONTUR, 6); for (let k = 0; k < 5; k++) daire(ctx, -36 + k * 18, -10, 10, '#a86a3a', 3); ctx.restore(); }
function yagmurBulutu(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let k = 0; k < 7; k++) { const u = ((t * 1.6 + k / 7) % 1); ctx.strokeStyle = '#7ab0e0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-110 + k * 36, 30 + u * 200); ctx.lineTo(-118 + k * 36, 60 + u * 200); ctx.stroke(); }
  for (const [dx, dy, r] of [[-80, 0, 60], [0, -30, 80], [90, 0, 60], [0, 20, 70]]) daire(ctx, dx, dy, r, '#7a8494', 6);
  ctx.restore();
}

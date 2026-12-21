// BENİM BABAM (SAKLAMBAÇ) — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- eşyalar: ustura, köpük, gazete, süpürge, anahtar, çay, tencere
let SAHNE_T = 0;
const usturaEl = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.rotate(-0.6); c.beginPath(); c.roundRect(-0.12 * R, -0.1 * R, 0.24 * R, 0.8 * R, 0.06 * R); boya(c, '#3a3a44', KONTUR, LW * 0.7); c.beginPath(); c.rect(-0.1 * R, -0.62 * R, 0.2 * R, 0.52 * R); boya(c, '#d8dce4', KONTUR, LW * 0.7); c.restore(); };
function kopuk(ctx, p, k) { for (const [fx, fy, r] of [[-0.45, 0.55, 0.28], [0, 0.75, 0.32], [0.45, 0.55, 0.28], [-0.25, 0.9, 0.24], [0.25, 0.9, 0.24]]) { const [x, y] = ekrana(k, kafaDunya(p, fx, fy)); daire(ctx, x, y, r * p.R * k.z, '#ffffff', 4); } }
function onluk(ctx, x, y, w, h) { ctx.beginPath(); ctx.moveTo(x - w * 0.22, y); ctx.lineTo(x + w * 0.22, y); ctx.lineTo(x + w / 2, y + h); ctx.lineTo(x - w / 2, y + h); ctx.closePath(); boya(ctx, '#2a2a34', KONTUR, 7); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 10; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - w * 0.18 + k * w * 0.09, y + 20); ctx.lineTo(x - w / 2 + k * w * 0.25, y + h - 10); ctx.stroke(); } }
function gazete(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-200, -150, 400, 300); boya(ctx, '#f0ece0', KONTUR, 7); ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, 150); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(-180, -128, 160, 34); ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let k = 0; k < 6; k++) { ctx.fillRect(-180, -76 + k * 34, 160, 14); ctx.fillRect(20, -128 + k * 40, 160, 14); }
  ctx.fillStyle = '#9ab0c8'; ctx.fillRect(20, 120 - 60, 160, 60); ctx.restore();
}
const gazeteEl = (c, el, R) => gazete(c, el[0], el[1] - 0.2 * R, R / 130);
const supurgeEl = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.rotate(0.25 + 0.15 * Math.sin(SAHNE_T * 9)); c.beginPath(); c.rect(-0.07 * R, -1.2 * R, 0.14 * R, 2.8 * R); boya(c, '#a87a4a', KONTUR, LW * 0.6); c.beginPath(); c.moveTo(-0.35 * R, 1.6 * R); c.lineTo(0.35 * R, 1.6 * R); c.lineTo(0.55 * R, 2.4 * R); c.lineTo(-0.55 * R, 2.4 * R); c.closePath(); boya(c, '#e8c04a', KONTUR, LW * 0.7); c.restore(); };
const anahtarEl = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.rotate(-0.4); daire(c, 0, -0.2 * R, 0.2 * R, '#e8c04a', LW * 0.6); c.beginPath(); c.rect(-0.05 * R, -0.05 * R, 0.1 * R, 0.6 * R); boya(c, '#e8c04a', KONTUR, LW * 0.6); c.restore(); };
function cayBardak(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-26, -70); ctx.quadraticCurveTo(-14, -35, -22, 0); ctx.lineTo(22, 0); ctx.quadraticCurveTo(14, -35, 26, -70); ctx.closePath(); boya(ctx, '#c8502a', KONTUR, 5); ctx.beginPath(); ctx.ellipse(0, 6, 46, 12, 0, 0, Math.PI * 2); boya(ctx, '#f0f0f0', KONTUR, 4); ctx.restore(); }
function tencere(ctx, x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.rect(-110, -90, 220, 110); boya(ctx, '#a8a8b4', KONTUR, 6); ctx.beginPath(); ctx.rect(-124, -104, 248, 22); boya(ctx, '#8a8a96', KONTUR, 5); for (let k = 0; k < 3; k++) { const u = (t * 0.8 + k / 3) % 1; ctx.globalAlpha = 0.6 * (1 - u); daire(ctx, -50 + k * 50, -130 - u * 120, 22 + u * 20, '#ffffff', 0); } ctx.restore(); }

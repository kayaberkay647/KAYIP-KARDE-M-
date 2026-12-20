// KURS KAÇ PARA — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
const mikEl = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.rotate(0.35); tup(c, [[0, 0.15 * R], [0, -0.75 * R]], 0.18 * R, '#2a2a30'); daire(c, 0, -0.95 * R, 0.26 * R, '#5a5a66', LW * 0.8); c.restore(); };
const telefonEl = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.rotate(-0.08); c.beginPath(); c.roundRect(-0.28 * R, -1.1 * R, 0.56 * R, 1.02 * R, 0.1 * R); boya(c, '#2a2a34', KONTUR, LW * 0.8); c.fillStyle = '#6ad0ff'; c.fillRect(-0.2 * R, -1.0 * R, 0.4 * R, 0.8 * R); c.restore(); };
const eldiven = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.beginPath(); c.ellipse(0, -0.05 * R, 0.46 * R, 0.4 * R, 0, 0, Math.PI * 2); boya(c, '#e83a3a', KONTUR, LW * 0.9); c.beginPath(); c.ellipse(-0.12 * R, -0.12 * R, 0.14 * R, 0.08 * R, -0.5, 0, Math.PI * 2); c.fillStyle = '#ff8a8a'; c.fill(); c.beginPath(); c.rect(-0.3 * R, 0.25 * R, 0.6 * R, 0.25 * R); boya(c, '#f4f4f4', KONTUR, LW * 0.6); c.restore(); };
// yerde yatan kişi (yandan, baş solda) + başında dönen yıldızlar
function yatanKisi(ctx, x, y, s, renk, deri, sac, t, yildiz = 1, yon = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * yon, s);
  ctx.beginPath(); ctx.roundRect(10, -38, 170, 36, 16); boya(ctx, '#3a3a48', KONTUR, 6);            // bacaklar
  ctx.beginPath(); ctx.ellipse(196, -14, 16, 26, 0, 0, Math.PI * 2); boya(ctx, '#2a2220', KONTUR, 5);  // ayak
  ctx.beginPath(); ctx.roundRect(-110, -66, 140, 64, 26); boya(ctx, renk, KONTUR, 6);                // gövde
  daire(ctx, -142, -40, 40, deri, 6); ctx.beginPath(); ctx.arc(-142, -40, 40, Math.PI * 0.6, Math.PI * 1.5); ctx.closePath(); boya(ctx, sac, KONTUR, 5);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; for (const dx of [-152, -132]) { ctx.beginPath(); ctx.moveTo(dx - 7, -52); ctx.lineTo(dx + 7, -40); ctx.moveTo(dx + 7, -52); ctx.lineTo(dx - 7, -40); ctx.stroke(); }
  ctx.restore();
  if (yildiz > 0.01) for (let k = 0; k < 3; k++) { const a = t * 5 + k * 2.1; ctx.save(); ctx.globalAlpha = yildiz; isilti(ctx, x - 142 * s * yon + Math.cos(a) * 60 * s, y - 100 * s + Math.sin(a) * 18 * s, 26 * s, 1); ctx.restore(); }
}
function toz(ctx, x, y, t) { for (let k = 0; k < 4; k++) { const u = (t * 2 + k * 0.25) % 1; ctx.save(); ctx.globalAlpha = 0.7 * (1 - u); daire(ctx, x + k * 30 + u * 80, y - u * 30, 24 + u * 30, '#e8e0d0', 4); ctx.restore(); } }
const basYildiz = (ctx, x, y, t, s = 1) => { for (let k = 0; k < 3; k++) { const a = t * 5 + k * 2.1; isilti(ctx, x + Math.cos(a) * 60 * s, y + Math.sin(a) * 18 * s, 24 * s, 1); } };

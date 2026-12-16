// SARILMAK — eşyalar: kart, rozet, yol tabelası, fırtına bulutu, canavar gölgesi, evrak çantası, ter damlası.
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

function damla(ctx, x, y, s, renk = '#8fd3f4', alfa = 1) {        // ter damlası
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.2, s * 0.75, s * 0.35, 0, s * 0.75); ctx.bezierCurveTo(-s * 0.75, s * 0.35, -s * 0.5, -s * 0.2, 0, -s); ctx.closePath();
  boya(ctx, renk, KONTUR, Math.max(2.5, s * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.22, s * 0.1, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// yeşil yol tabelası (direkli): şehir adı
function yolTabelasi(ctx, x, y, metin, olcek, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  ctx.beginPath(); ctx.rect(-12, 40, 24, 260); boya(ctx, '#9aa1ab', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-170, -70, 340, 130, 16); boya(ctx, '#2f7a52', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-156, -56, 312, 102, 10); ctx.strokeStyle = '#f2efe8'; ctx.lineWidth = 5; ctx.stroke();
  yaziKonturlu(ctx, metin, 0, -4, 64, '#ffffff', 5);
  ctx.restore();
}

// küçük, koyu fırtına bulutu (yavaşça süzülen birkaç yağmur çizgisi)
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

// canavar gölgesi: kadının arkasındaki duvara düşen boynuzlu, pençeli koyu gölge (komik, korkutmayan)
function canavarGolge(ctx, x, y, s, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa * 0.55; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#4a3a5a';
  ctx.beginPath(); ctx.ellipse(0, 120, 210, 300, 0, 0, Math.PI * 2); ctx.fill();               // gövde
  ctx.beginPath(); ctx.arc(0, -200, 140, 0, Math.PI * 2); ctx.fill();                           // kafa
  for (const sg of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sg * 70, -300); ctx.quadraticCurveTo(sg * 150, -420, sg * 110, -470); ctx.quadraticCurveTo(sg * 120, -380, sg * 30, -320); ctx.fill();   // boynuz
    ctx.beginPath(); ctx.moveTo(sg * 190, 0); ctx.quadraticCurveTo(sg * 330, -60, sg * 330, -170); // kol + pençe
    ctx.lineTo(sg * 300, -150); ctx.lineTo(sg * 290, -210); ctx.lineTo(sg * 265, -160); ctx.lineTo(sg * 230, -200); ctx.lineTo(sg * 240, -120); ctx.quadraticCurveTo(sg * 230, -40, sg * 160, 60); ctx.fill();
  }
  ctx.globalAlpha = alfa * 0.8; ctx.fillStyle = '#f2d27a';                                      // parlayan gözler (sakin)
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 50, -210, 26, 14, sg * 0.3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// evrak çantası (elde): kolCiz'in esya kancası
function canta(ctx, el, R) {
  const [x, y] = el;
  ctx.beginPath(); ctx.roundRect(x - 0.18 * R, y - 0.05 * R, 0.36 * R, 0.24 * R, 0.08 * R); boya(ctx, null, KONTUR, LW * 0.8);
  ctx.beginPath(); ctx.roundRect(x - 0.6 * R, y + 0.15 * R, 1.2 * R, 0.85 * R, 0.08 * R); boya(ctx, '#7a4a2e', KONTUR, LW);
  ctx.fillStyle = '#d8b25a'; ctx.fillRect(x - 0.07 * R, y + 0.4 * R, 0.14 * R, 0.12 * R);
}

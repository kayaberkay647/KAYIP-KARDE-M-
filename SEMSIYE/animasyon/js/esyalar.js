// ŞEMSİYE — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// açık şemsiye elde: sap elden yukarı, kubbe başın üstünde
const semsiyeEl = (renk = '#c0444e', boy = 2.3) => (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]);
  tup(ctx, [[0, 0.25 * R], [0, -boy * R]], 0.07 * R, '#3a2e28');
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.arc(0.12 * R, 0.25 * R, 0.12 * R, Math.PI, 0, true); ctx.stroke();
  const y = -boy * R, w = 1.7 * R;
  ctx.beginPath(); ctx.moveTo(-w, y + 0.15 * R); ctx.quadraticCurveTo(-w, y - 1.05 * R, 0, y - 1.1 * R); ctx.quadraticCurveTo(w, y - 1.05 * R, w, y + 0.15 * R);
  for (let k = 5; k >= 0; k--) { const x1 = -w + (k / 6) * 2 * w + (2 * w / 6); ctx.quadraticCurveTo(x1 - w / 6, y - 0.12 * R, -w + (k / 6) * 2 * w, y + 0.15 * R); }
  ctx.closePath(); boya(ctx, renk, KONTUR, LW * 0.7);
  ctx.strokeStyle = rgba(KONTUR, 0.4); ctx.lineWidth = 0.04 * R;
  for (const dx of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.moveTo(0, y - 1.1 * R); ctx.quadraticCurveTo(dx * w * 0.9, y - 0.6 * R, dx * w * 1.1, y + 0.1 * R); ctx.stroke(); }
  tup(ctx, [[0, y - 1.1 * R], [0, y - 1.35 * R]], 0.07 * R, '#3a2e28');
  ctx.restore();
};
// ıslaklık: başın ve omuzların çevresinden yavaş damlalar
function islak(ctx, k, p, t, alfa = 1) {
  if (alfa <= 0.01) return;
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.7 + i / 6) % 1, bx = [-0.9, 0.9, -1.2, 1.2, -0.5, 0.5][i], by = [-0.2, -0.2, 1.0, 1.0, 0.6, 0.6][i];
    const [x, y] = ekrana(k, [p.x + bx * p.R, p.y + by * p.R + u * 1.2 * p.R]);
    ctx.globalAlpha = alfa * Math.sin(u * Math.PI); damla(ctx, x, y, 16 * k.z, '#8fd3f4', 1); ctx.globalAlpha = 1;
  }
}
// sayaç rozeti (başa kakma sayısı)
function sayac(ctx, x, y, n, olcek) { if (olcek <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek); daire(ctx, 0, 0, 46, '#d9534f', 6); yaziKonturlu(ctx, String(n), 0, 4, 54, '#ffffff', 0); ctx.restore(); }
// su sıçraması (yumuşak, flaşsız)
function sicrama(ctx, x, y, u) {
  if (u <= 0 || u >= 1) return;
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 8), r = 40 + 220 * u; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.9 + 260 * u * u; ctx.globalAlpha = 1 - u; daire(ctx, px, py, 16 * (1 - u * 0.5), '#bfe4f6', 4); }
  ctx.globalAlpha = 1;
}

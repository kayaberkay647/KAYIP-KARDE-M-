// 3 DOMATES 5 BİBER — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ince belli çay bardağı (tabağıyla) + yavaş buhar
function cayBardagi(ctx, x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, -4, 40, 10, 0, 0, Math.PI * 2); boya(ctx, '#e8e0cc', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(-18, -8); ctx.quadraticCurveTo(-6, -42, -20, -80); ctx.lineTo(20, -80); ctx.quadraticCurveTo(6, -42, 18, -8); ctx.closePath();
  boya(ctx, 'rgba(176,74,34,0.9)', KONTUR, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-12, -72, 5, 50);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) { const u = (t * 0.35 + k * 0.5) % 1; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8; ctx.beginPath(); ctx.moveTo(-6 + k * 12, -92 - u * 60); ctx.bezierCurveTo(6 + k * 12, -110 - u * 60, -14 + k * 12, -126 - u * 60, -2 + k * 12, -146 - u * 60); ctx.stroke(); }
  ctx.restore();
}
function peynirTabagi(ctx, x, y) {
  ctx.beginPath(); ctx.ellipse(x, y, 74, 22, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 5);
  for (const [dx, dy] of [[-30, -14], [4, -18], [28, -10]]) { ctx.beginPath(); ctx.rect(x + dx - 18, y + dy - 14, 36, 28); boya(ctx, '#fbf7ec', KONTUR, 4); }
  for (const dx of [40, 56]) daire(ctx, x + dx, y + 6, 9, '#2a2a30', 3);
}
function ekmekSepeti(ctx, x, y) {
  for (const [dx, dy, r] of [[-40, -46, 0.2], [10, -56, -0.1], [52, -42, 0.3]]) { ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 46, 30, r, 0, Math.PI * 2); boya(ctx, '#e8b870', KONTUR, 5); ctx.strokeStyle = rgba(KONTUR, 0.4); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + dx - 20, y + dy - 6); ctx.lineTo(x + dx + 18, y + dy - 14); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x - 100, y - 30); ctx.lineTo(x + 100, y - 30); ctx.lineTo(x + 80, y + 20); ctx.lineTo(x - 80, y + 20); ctx.closePath(); boya(ctx, '#b07a44', KONTUR, 5);
  ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 3; for (let k = -80; k <= 80; k += 20) { ctx.beginPath(); ctx.moveTo(x + k, y - 28); ctx.lineTo(x + k * 0.85, y + 18); ctx.stroke(); }
}
function domates(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 29, 0, 0, Math.PI * 2); boya(ctx, '#e0443a', KONTUR, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-12, -10, 8, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 1.256; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 8, -26 + Math.sin(a) * 4, 11, 4, a, 0, Math.PI * 2); boya(ctx, '#4a9a3e', KONTUR, 2.5); }
  ctx.restore();
}
function biber(ctx, x, y, s = 1, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -60); ctx.bezierCurveTo(16, -52, 16, 20, 6, 52); ctx.quadraticCurveTo(0, 62, -4, 52); ctx.bezierCurveTo(-14, 20, -14, -52, 0, -60); ctx.closePath();
  boya(ctx, '#5aa83e', KONTUR, 4.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-4, -40); ctx.lineTo(-5, 20); ctx.stroke();
  tup(ctx, [[0, -60], [6, -76]], 7, '#3e7a2a');
  ctx.restore();
}
// tepsi: ayar.domates / ayar.biber = kaç tane görünür (varsayılan 3 / 5); ayar.belir = [zamanlar] (yerleştirme)
function tepsi(ctx, x, y, t, ayar = {}) {
  ctx.beginPath(); ctx.roundRect(x - 230, y - 50, 460, 100, 26); boya(ctx, '#b8bcc4', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x - 210, y - 36, 420, 72, 20); boya(ctx, '#a4a8b2', rgba(KONTUR, 0.5), 3);
  const nd = ayar.domates === undefined ? 3 : ayar.domates, nb = ayar.biber === undefined ? 5 : ayar.biber, z = ayar.zaman;
  for (let k = 0; k < nd; k++) { const a = z ? belir(t, z[k]) : 1; if (a > 0.01) domates(ctx, x - 160 + k * 62, y - 4 + (k % 2) * 6, a); }
  for (let k = 0; k < nb; k++) { const a = z ? belir(t, z[3 + k]) : 1; if (a > 0.01) biber(ctx, x + 40 + k * 34, y + 2, 0.62 * a, 0.5); }
}
// tepsi üstündeki sayı balonu
function sayiBalon(ctx, x, y, n, renk, olcek) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  daire(ctx, 0, 0, 34, renk, 6); yaziKonturlu(ctx, String(n), 0, 3, 44, '#ffffff', 5);
  ctx.restore();
}
// elde domates / biber (eşya kancaları)
const eldeDomates = (ctx, el, R) => domates(ctx, el[0], el[1] - 0.42 * R, R / 70);
const eldeBiber = (ctx, el, R) => biber(ctx, el[0], el[1] - 0.6 * R, R / 85, 0.15);
// telefon ekranı: paylaşım (tepsi fotoğrafı) + yavaşça gelen yorum
function telefonPaylasim(ctx, t, t0) {
  ctx.fillStyle = '#f4ead2'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(540, 780 + 50 * (1 - belir(t, 5.1, 0.6)));
  ctx.beginPath(); ctx.roundRect(-330, -660, 660, 1320, 70); boya(ctx, '#2a2a30', KONTUR, 8);
  ctx.beginPath(); ctx.roundRect(-300, -620, 600, 1240, 46); boya(ctx, '#ffffff', null, 0);
  ctx.beginPath(); ctx.roundRect(-60, -640, 120, 16, 8); ctx.fillStyle = '#4a4a52'; ctx.fill();
  daire(ctx, -240, -540, 34, '#e0a040', 4);
  ctx.fillStyle = '#3a3a44'; ctx.fillRect(-190, -556, 170, 16); ctx.fillStyle = '#b8b8c0'; ctx.fillRect(-190, -530, 110, 12);
  ctx.save(); ctx.beginPath(); ctx.rect(-300, -480, 600, 470); ctx.clip();
  ctx.fillStyle = '#f6f2ea'; ctx.fillRect(-300, -480, 600, 470);
  ctx.fillStyle = 'rgba(192,100,78,0.16)'; for (let x = -300; x < 300; x += 60) ctx.fillRect(x, -480, 30, 470);
  ctx.translate(-560 * 1.05 + 0, -244 - 74 * 1.05); ctx.scale(1.05, 1.05); tepsi(ctx, 560, 74, t, {});
  ctx.restore();
  // beğeni + yorum ikonları
  kalp(ctx, -240, 40, 26 * (1 + 0.25 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 5.9) / 0.5))))), 1, 0, '#e5383b');
  ctx.beginPath(); ctx.ellipse(-170, 40, 24, 20, 0, 0, Math.PI * 2); boya(ctx, null, KONTUR, 5);
  ctx.fillStyle = '#3a3a44'; ctx.fillRect(-270, 90, 220, 14);
  // yorum (aşağıdan kayar)
  const u = belir(t, t0, 0.5);
  if (u > 0.01) {
    ctx.save(); ctx.globalAlpha = Math.min(1, u); ctx.translate(0, 60 * (1 - Math.min(1, u)));
    daire(ctx, -240, 220, 30, '#9aa0aa', 4);
    ctx.beginPath(); ctx.roundRect(-190, 160, 460, 210, 28); boya(ctx, '#eef0f4', KONTUR, 5);
    ctx.font = `700 34px ${YAZI_TIPI}`; ctx.fillStyle = KONTUR; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ['Olan var olmayan var,', 'sen niye bunu', 'paylaşıyorsun?'].forEach((s, i) => ctx.fillText(s, -165, 210 + i * 52));
    ctx.restore();
  }
  ctx.restore();
}

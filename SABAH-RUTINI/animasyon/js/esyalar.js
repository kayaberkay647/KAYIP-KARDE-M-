// SABAH RUTİNİ — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- izometrik eşyalar
function izoYatak(ctx, x0, y0) {
  izoKutu(ctx, x0, y0, 120, 380, 0, 560, 360, 120, '#a86a4a', '#8a5236', '#9a5e40');
  izoKutu(ctx, x0, y0, 120, 380, 120, 560, 360, 40, '#f4f0e8', '#dcd6cc', '#e6e0d6');
  izoKutu(ctx, x0, y0, 120, 380, 0, 40, 360, 300, '#a86a4a', '#8a5236', '#9a5e40');
  izoKutu(ctx, x0, y0, 170, 420, 160, 140, 280, 50, '#ffffff', '#e8e4dc', '#f0ece4');
}
function yorgan(ctx, x0, y0) { izoKutu(ctx, x0, y0, 250, 390, 160, 430, 360, 70, '#5a8ac8', '#4a72a8', '#527eb8'); }
function izoLavabo(ctx, x0, y0) {
  izoKutu(ctx, x0, y0, 420, 40, 0, 300, 220, 400, '#f4f4f8', '#d8dce4', '#e6e8ee');
  const [x, y] = izo(x0, y0, 570, 150, 400); ctx.beginPath(); ctx.ellipse(x, y, 110, 50, 0, 0, Math.PI * 2); boya(ctx, '#bcd8e8', KONTUR, 6);
  izoDuvarSag(ctx, x0, y0, 440, 560, 260, 300, '#c8e8f4');
}
function izoMasa(ctx, x0, y0) {
  izoKutu(ctx, x0, y0, 300, 420, 0, 420, 360, 230, '#c88a5a', '#a86e44', '#b87a4e');
  const yemek = [[380, 500, '#fff4d8', '#f4c030'], [520, 520, '#fff4d8', '#d8603a'], [440, 650, '#fff4d8', '#7aa84a']];
  for (const [X, Y, r1, r2] of yemek) { const [x, y] = izo(x0, y0, X, Y, 230); ctx.beginPath(); ctx.ellipse(x, y, 64, 34, 0, 0, Math.PI * 2); boya(ctx, r1, KONTUR, 5); daire(ctx, x, y - 4, 20, r2, 4); }
  const [cx, cy] = izo(x0, y0, 620, 680, 230); ctx.beginPath(); ctx.moveTo(cx - 18, cy - 70); ctx.lineTo(cx + 18, cy - 70); ctx.lineTo(cx + 12, cy); ctx.lineTo(cx - 12, cy); ctx.closePath(); boya(ctx, '#c8502a', KONTUR, 4);
}
function izoGardrop(ctx, x0, y0) {
  izoKutu(ctx, x0, y0, 40, 200, 0, 220, 520, 760, '#b88a5a', '#9a6e44', '#a87a4e');
  for (const Y of [330, 560]) { const [x, y] = izo(x0, y0, 260, Y, 380); daire(ctx, x, y, 12, '#e8c060', 4); }
}
const muzikNotalari = (ctx, x, y, t, alfa) => { if (alfa <= 0.01) return; for (let k = 0; k < 4; k++) { const u = (t * 0.6 + k / 4) % 1; ctx.save(); ctx.globalAlpha = alfa * Math.sin(u * Math.PI); pikselYazi(ctx, k % 2 ? '♪' : '♫', x + (k - 1.5) * 110 + Math.sin(u * 6 + k) * 30, y - u * 260, 90, ['#ffd84a', '#8ad8ff', '#ff8ab0', '#9aff8a'][k]); ctx.restore(); } };

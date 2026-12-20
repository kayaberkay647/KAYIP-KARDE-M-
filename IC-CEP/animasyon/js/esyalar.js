// İÇ CEP — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- eşyalar: telefon, kimlik kartı, evrak, direksiyon
const telefonEl = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.rotate(-0.08); c.beginPath(); c.roundRect(-0.3 * R, -1.15 * R, 0.6 * R, 1.08 * R, 0.1 * R); boya(c, '#2a2a34', KONTUR, LW * 0.8); c.fillStyle = '#6ad0ff'; c.fillRect(-0.22 * R, -1.06 * R, 0.44 * R, 0.86 * R); c.fillStyle = '#ffffff'; c.fillRect(-0.14 * R, -0.9 * R, 0.28 * R, 0.1 * R); c.fillRect(-0.14 * R, -0.72 * R, 0.2 * R, 0.1 * R); c.restore(); };
function kimlikCiz(c, x, y, s, a = 0) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.beginPath(); c.roundRect(-60, -38, 120, 76, 10); boya(c, '#d8ecf8', KONTUR, 5); c.fillStyle = '#e0574f'; c.fillRect(-56, -34, 112, 16); daire(c, -30, 10, 16, '#c8a080', 3); c.fillStyle = '#5a6a80'; c.fillRect(-6, 0, 52, 8); c.fillRect(-6, 16, 40, 8); c.restore(); }
const kimlikEl = (c, el, R) => kimlikCiz(c, el[0], el[1] - 0.45 * R, R / 110, -0.15);
function evrakCiz(c, x, y, s, a = 0, muhur = true) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.beginPath(); c.rect(-70, -95, 140, 190); boya(c, '#fbf8ee', KONTUR, 5); c.fillStyle = '#9aa0b0'; for (let k = 0; k < 6; k++) c.fillRect(-50, -70 + k * 22, k % 2 ? 80 : 100, 8); if (muhur) daire(c, 30, 60, 22, '#e0574f', 4); c.restore(); }
const evrakEl = (c, el, R) => evrakCiz(c, el[0], el[1] - 0.6 * R, R / 100, 0.1);
const direksiyon = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.beginPath(); c.arc(0, 0, 0.85 * R, 0, Math.PI * 2); c.strokeStyle = KONTUR; c.lineWidth = 0.3 * R; c.stroke(); c.strokeStyle = '#3a3a44'; c.lineWidth = 0.18 * R; c.stroke(); c.restore(); };
function paraYagmuru(ctx, t, t0) {
  for (let k = 0; k < 14; k++) { const u = ((t - t0) * 0.7 + k * 0.137) % 1; const x = 90 + ((k * 197) % 900), y = -100 + u * 2100;
    ctx.save(); ctx.translate(x, y); ctx.scale(Math.cos(t * 4 + k), 1); daire(ctx, 0, 0, 46, '#f6c840', 6); ctx.restore(); }
}
// ---------------------------------------------------------------- yakın çekim: yeleğin iç cebi (yırtık)
function icCepYakin(ctx, t, t0) {
  ctx.fillStyle = '#8a2e36'; ctx.fillRect(-900, -900, W + 1800, 3200);
  ctx.strokeStyle = '#6a222a'; ctx.lineWidth = 8; for (let y = -200; y < 2200; y += 120) { ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(1300, y); ctx.stroke(); }
  // açılmış yelek: iç astar
  ctx.beginPath(); ctx.moveTo(140, -50); ctx.lineTo(900, -50); ctx.lineTo(980, 2000); ctx.lineTo(60, 2000); ctx.closePath(); boya(ctx, '#2e2c3a', KONTUR, 10);
  // evrak (cebin arkasında kalır): yukarıdan cebe girer, dipteki delikten düşer
  const gir = gecis(t, t0, t0 + 0.6), dus = aralik(t, t0 + 0.75, t0 + 1.7);
  evrakCiz(ctx, 520, kar(300, 900, gir) + dus * dus * 1500, 1.6, 0.05 + dus * 0.7, true);
  // cep (ön kumaş)
  ctx.beginPath(); ctx.rect(260, 640, 520, 560); boya(ctx, '#3a3848', KONTUR, 8);
  ctx.setLineDash([22, 16]); ctx.strokeStyle = '#8a86a0'; ctx.lineWidth = 5; ctx.strokeRect(280, 660, 480, 520); ctx.setLineDash([]);
  ctx.fillStyle = '#5a566a'; ctx.fillRect(264, 644, 512, 40);
  // yırtık delik (cebin dibi)
  ctx.beginPath(); ctx.moveTo(380, 1150); for (let k = 0; k <= 10; k++) ctx.lineTo(380 + k * 28, 1150 + (k % 2 ? 40 : 10)); ctx.lineTo(660, 1206); ctx.lineTo(380, 1206); ctx.closePath(); boya(ctx, '#0e0c14', KONTUR, 6);
  for (const [x, y, d] of [[380, 1180, -1], [660, 1180, 1]]) { ctx.strokeStyle = '#8a86a0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d * 30, y + 46); ctx.moveTo(x + d * 10, y - 10); ctx.lineTo(x + d * 44, y + 20); ctx.stroke(); }
}

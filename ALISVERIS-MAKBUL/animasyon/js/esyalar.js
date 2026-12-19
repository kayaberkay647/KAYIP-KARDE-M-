// ALIŞVERİŞ YAPANI MAKBUL — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- alışveriş poşetleri (elde, sallanır): renkli kâğıt poşetler + saplar
function poset(ctx, x, y, w, h, renk, aci, desen) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-w * 0.22, 0); ctx.quadraticCurveTo(0, -h * 0.25, w * 0.22, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w / 2, h * 0.08); ctx.lineTo(w / 2, h * 0.08); ctx.lineTo(w / 2 * 0.94, h); ctx.lineTo(-w / 2 * 0.94, h); ctx.closePath(); boya(ctx, renk, KONTUR, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-w / 2 + 6, h * 0.12, 8, h * 0.8);
  if (desen === 'kalp') kalp(ctx, 0, h * 0.55, w * 0.3, 1, 0, '#ffffff');
  else if (desen === 'yildiz') isilti(ctx, 0, h * 0.55, w * 0.22, 1);
  else { ctx.beginPath(); ctx.arc(0, h * 0.55, w * 0.16, 0, Math.PI * 2); boya(ctx, '#ffffff', null, 0); }
  ctx.restore();
}
const posetlerEl = (yon, t, faz = 0) => (ctx, el, R) => {
  const s = Math.sin(t * 5 + faz) * 0.12;
  poset(ctx, el[0] - 0.25 * R * yon, el[1] + 0.05 * R, 0.85 * R, 1.05 * R, '#f27a9b', s + 0.08 * yon, 'kalp');
  poset(ctx, el[0] + 0.2 * R * yon, el[1] + 0.08 * R, 0.75 * R, 0.95 * R, '#4a8aa8', -s * 0.8, 'yildiz');
  poset(ctx, el[0], el[1], 0.7 * R, 0.85 * R, '#f2c14e', s * 0.6, null);
};
// para çuvalı (sağ elde, yatırılabilir): üstünde "TL"
function cuval(ctx, x, y, s, aci) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-26, -10); ctx.bezierCurveTo(-110, 40, -100, 200, 0, 200); ctx.bezierCurveTo(100, 200, 110, 40, 26, -10); ctx.closePath(); boya(ctx, '#d8b87a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-34, -20); ctx.lineTo(-20, -44); ctx.lineTo(0, -30); ctx.lineTo(20, -46); ctx.lineTo(34, -20); ctx.closePath(); boya(ctx, '#c8a868', KONTUR, 5);
  tup(ctx, [[-30, -8], [30, -8]], 14, '#a8784a');
  yaziKonturlu(ctx, 'TL', 0, 110, 64, '#3e8a4a', 0);
  ctx.restore();
}
// banknot (yeşil kâğıt para)
function banknot(ctx, x, y, s, aci, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.roundRect(-50, -26, 100, 52, 6); boya(ctx, '#8ac88a', KONTUR, 4);
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 16, 0, 0, Math.PI * 2); boya(ctx, '#c8e8c0', KONTUR, 3);
  ctx.fillStyle = '#4a8a4a'; ctx.fillRect(-42, -18, 14, 8); ctx.fillRect(28, 10, 14, 8);
  ctx.restore();
}
// küçük çanta ("iki çaput"): sol elde
const cantaEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.7; ctx.beginPath(); ctx.arc(0, 0.12 * R, 0.14 * R, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-0.3 * R, 0.12 * R, 0.6 * R, 0.4 * R, 0.08 * R); boya(ctx, '#8a6ab0', KONTUR, LW * 0.7);
  daire(ctx, 0, 0.24 * R, 0.05 * R, '#f2c14e', 0);
  ctx.restore();
};
// kredi kartı (genel, logosuz): çip + yıldızlı numara
function krediKarti(ctx, x, y, s, aci, alfa = 1) {
  if (s <= 0.01 || alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.roundRect(-160, -100, 320, 200, 22);
  const g = ctx.createLinearGradient(-160, -100, 160, 100); g.addColorStop(0, '#6a4ab0'); g.addColorStop(1, '#d8505e'); ctx.fillStyle = g; ctx.fill(); boya(ctx, null, KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-120, -40, 70, 52, 8); boya(ctx, '#f2c14e', KONTUR, 4);
  ctx.strokeStyle = 'rgba(58,42,34,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-120, -14); ctx.lineTo(-50, -14); ctx.moveTo(-85, -40); ctx.lineTo(-85, 12); ctx.stroke();
  yaziKonturlu(ctx, '**** 2024', 20, 50, 34, '#ffffff', 0);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(90, -60, 90, 30, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
const kartEl = (ctx, el, R) => krediKarti(ctx, el[0] + 0.05 * R, el[1] - 0.42 * R, 0.0026 * R, -0.25);
// kahve bardağı (karton)
const kahveEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.2 * R);
  ctx.beginPath(); ctx.moveTo(-0.2 * R, -0.35 * R); ctx.lineTo(0.2 * R, -0.35 * R); ctx.lineTo(0.15 * R, 0.25 * R); ctx.lineTo(-0.15 * R, 0.25 * R); ctx.closePath(); boya(ctx, '#f4ecdc', KONTUR, LW * 0.6);
  ctx.beginPath(); ctx.rect(-0.22 * R, -0.42 * R, 0.44 * R, 0.09 * R); boya(ctx, '#6a4430', KONTUR, LW * 0.5);
  ctx.fillStyle = '#c88a4a'; ctx.fillRect(-0.18 * R, -0.12 * R, 0.36 * R, 0.14 * R);
  ctx.restore();
};
// kargo kutusu
function kutu(ctx, x, y, w, h, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.beginPath(); ctx.rect(-w / 2, -h, w, h); boya(ctx, '#c8945a', KONTUR, 5);
  ctx.fillStyle = '#e8c890'; ctx.fillRect(-w * 0.1, -h, w * 0.2, h);
  ctx.beginPath(); ctx.rect(-w / 2, -h, w, h); boya(ctx, null, KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(w * 0.15, -h * 0.4, w * 0.28, h * 0.22, 4); boya(ctx, '#ffffff', KONTUR, 3);
  ctx.restore();
}
// taç (aslanım)
function tac(ctx, x, y, s, alfa = 1) {
  if (alfa <= 0.01 || s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.moveTo(-60, 30); ctx.lineTo(-66, -30); ctx.lineTo(-30, 0); ctx.lineTo(0, -44); ctx.lineTo(30, 0); ctx.lineTo(66, -30); ctx.lineTo(60, 30); ctx.closePath(); boya(ctx, '#f2c14e', KONTUR, 6);
  for (const [x2, c] of [[-30, '#e5383b'], [0, '#4a8aa8'], [30, '#e5383b']]) daire(ctx, x2, 14, 8, c, 3);
  ctx.restore();
}
// simgeler: yol, su damlası (rozet içinde)
function simgeKart(ctx, x, y, s, ciz, ad, renk) {
  if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-90, -90, 180, 200, 28); boya(ctx, '#ffffff', KONTUR, 6);
  ciz(ctx);
  yaziKonturlu(ctx, ad, 0, 78, 34, renk, 0);
  ctx.restore();
}
const yolSimge = c => { c.beginPath(); c.moveTo(-30, -70); c.lineTo(30, -70); c.lineTo(60, 40); c.lineTo(-60, 40); c.closePath(); boya(c, '#4a4e58', KONTUR, 5); c.fillStyle = '#ffffff'; for (let k = 0; k < 3; k++) c.fillRect(-4 - k, -58 + k * 34, 8 + 2 * k, 20); };
const suSimge = c => { c.beginPath(); c.moveTo(0, -70); c.bezierCurveTo(30, -30, 50, 0, 50, 10); c.arc(0, 10, 50, 0, Math.PI); c.bezierCurveTo(-50, 0, -30, -30, 0, -70); c.closePath(); boya(c, '#8fd3f4', KONTUR, 5); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-18, 4, 8, 16, 0.3, 0, Math.PI * 2); c.fill(); };
const isikSimge = c => ampul(c, 0, -10, 52, 1);

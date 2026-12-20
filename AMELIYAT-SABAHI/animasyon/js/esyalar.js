// AMELİYAT SABAHI — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
function sedye(ctx, x, y, w, ciz, carsaf = '#7aaed0') {
  for (const dx of [40, w - 40]) { tup(ctx, [[x + dx, y + 40], [x + dx, y + 230]], 12, '#a8acb4'); daire(ctx, x + dx, y + 248, 20, '#4a4e58', 5); }
  ctx.beginPath(); ctx.rect(x, y + 30, w, 24); boya(ctx, '#c8ccd4', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x - 10, y - 20, w + 20, 60, 24); boya(ctx, '#f4f6f8', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x + 10, y - 70, 170, 70, 30); boya(ctx, '#ffffff', KONTUR, 5);
  if (ciz) ciz(ctx);
  ctx.beginPath(); ctx.moveTo(x + 200, y - 40); ctx.bezierCurveTo(x + 300, y - 150, x + w - 200, y - 130, x + w - 40, y - 70); ctx.quadraticCurveTo(x + w + 10, y - 40, x + w, y + 50); ctx.lineTo(x + 180, y + 50); ctx.closePath(); boya(ctx, carsaf, KONTUR, 7);
  ctx.strokeStyle = rgba('#5a8eb0', 0.8); ctx.lineWidth = 5; for (let k = 1; k < 4; k++) { const xx = x + 200 + k * (w - 260) / 4; ctx.beginPath(); ctx.moveTo(xx, y - 80); ctx.lineTo(xx - 20, y + 20); ctx.stroke(); }
}
// dev "biberon" (lavman torbası/şişesi): şeffaf gövde, köpüklü su, uzun hortum
function devBiberon(ctx, x, y, s, t = 0, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-90, -200, 180, 330, 50); boya(ctx, 'rgba(220,240,250,0.85)', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.roundRect(-84, -194, 168, 318, 46); ctx.clip();
  ctx.fillStyle = 'rgba(160,210,240,0.85)'; ctx.fillRect(-90, -90 + Math.sin(t * 3) * 6, 180, 240);
  for (let k = 0; k < 7; k++) daire(ctx, -60 + (k * 23) % 120, -80 + Math.sin(t * 3 + k) * 6 - (k % 3) * 14, 12 + (k % 3) * 4, 'rgba(255,255,255,0.85)', 2.5);
  ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; for (const yy of [-120, -50, 20, 90]) { ctx.beginPath(); ctx.moveTo(40, yy); ctx.lineTo(84, yy); ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(-50, -250, 100, 56, 12); boya(ctx, '#e8823a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-26, -250); ctx.quadraticCurveTo(0, -330, 26, -250); boya(ctx, '#f0c8a0', KONTUR, 6);
  ctx.strokeStyle = '#8a9aa0'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 130); ctx.quadraticCurveTo(10, 240, 120, 250); ctx.stroke();
  ctx.restore();
}
const eldeBiberon = (ctx, el, R) => devBiberon(ctx, el[0], el[1] - 1.1 * R, 0.0065 * R, 0);
// köpük kabarcıkları (sabunlu su)
function kopukler(ctx, x, y, t, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  for (let k = 0; k < 10; k++) { const u = (t * 0.35 + k / 10) % 1; daire(ctx, x + Math.sin(k * 2.1 + t) * 260, y - u * 500, 18 + (k % 4) * 8, `rgba(220,240,255,${0.8 * Math.sin(u * Math.PI)})`, 3); }
  ctx.restore();
}
// saat kartı (dijital)
function saatKart(ctx, x, y, s, yazi, alfa, aci = 0) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-200, -90, 400, 180, 30); boya(ctx, '#2a2e36', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-176, -66, 352, 132, 18); boya(ctx, '#1a1e24', null, 0);
  yaziKonturlu(ctx, yazi, 0, 26, 92, '#ff6a5a', 0);
  ctx.restore();
}
function tabela(ctx, x, y, w, metin, renk = '#ffffff', yazi = '#3f8f8a', boy = 50) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 48, w, 96, 16); boya(ctx, renk, KONTUR, 6);
  yaziKonturlu(ctx, metin, x, y + 2, boy, yazi, 0);
}
// el feneri ışığı (bakıcının elinde)
const eldeFener = (ctx, el, R) => { ctx.save(); ctx.translate(el[0], el[1] - 0.1 * R); ctx.rotate(-0.3); ctx.beginPath(); ctx.roundRect(-0.12 * R, -0.5 * R, 0.24 * R, 0.6 * R, 0.05 * R); boya(ctx, '#3a3e48', KONTUR, LW * 0.6); ctx.restore(); };

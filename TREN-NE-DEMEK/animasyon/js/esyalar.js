// TREN NE DEMEK? — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- kurye skuteri (yandan, sağa bakar); (x, y) = sele üstü; arkada teslimat kutusu
function skuter(ctx, x, y, s, t = 0, hiz = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const titre = hiz > 0 ? Math.sin(t * 40) * 1.2 * hiz : 0; ctx.translate(0, titre);
  for (const dx of [-200, 250]) {
    ctx.save(); ctx.translate(dx, 190); ctx.rotate(t * hiz * 9);
    ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); boya(ctx, '#2a2a30', KONTUR, 7); ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); boya(ctx, '#c4c8d0', KONTUR, 5);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(36, 0); ctx.stroke(); }
    ctx.restore();
  }
  // gövde: arka kaporta + basamak + ön kalkan
  ctx.beginPath(); ctx.moveTo(-290, 40); ctx.quadraticCurveTo(-300, 140, -200, 150); ctx.lineTo(160, 150); ctx.quadraticCurveTo(200, 60, 230, -60); ctx.lineTo(290, -70); ctx.quadraticCurveTo(300, 120, 250, 140);
  ctx.lineTo(160, 150); ctx.closePath(); boya(ctx, '#3a4a5a', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(-300, 40); ctx.quadraticCurveTo(-200, -10, -60, 30); ctx.lineTo(-60, 130); ctx.lineTo(-240, 130); ctx.quadraticCurveTo(-310, 110, -300, 40); boya(ctx, '#4a5e70', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-250, -12, 230, 44, 20); boya(ctx, '#2a2a30', KONTUR, 6);            // sele
  ctx.beginPath(); ctx.moveTo(220, -40); ctx.lineTo(300, -60); ctx.lineTo(280, 110); ctx.lineTo(240, 120); ctx.closePath(); boya(ctx, '#4a5e70', KONTUR, 6);   // kalkan
  tup(ctx, [[262, -60], [250, -190]], 16, '#8a8e98'); tup(ctx, [[215, -200], [300, -190]], 14, '#2a2a30');          // gidon
  ctx.beginPath(); ctx.moveTo(250, -190); ctx.lineTo(270, -250); ctx.lineTo(330, -250); ctx.lineTo(320, -190); ctx.closePath(); boya(ctx, 'rgba(200,230,250,0.6)', KONTUR, 5);   // camlık
  ctx.beginPath(); ctx.ellipse(300, -150, 22, 30, 0, 0, Math.PI * 2); boya(ctx, '#fff2b0', KONTUR, 5);
  // teslimat kutusu
  ctx.save(); ctx.translate(-310, -150);
  ctx.beginPath(); ctx.roundRect(-110, -110, 200, 200, 18); boya(ctx, '#e8823a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-110, -110, 200, 46, 18); boya(ctx, '#d0702e', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-50, -20, 80, 64); boya(ctx, '#f4e2c8', KONTUR, 5); ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-50, -2); ctx.lineTo(30, -2); ctx.moveTo(-10, -20); ctx.lineTo(-10, 44); ctx.stroke();
  ctx.restore();
  tup(ctx, [[-310, -40], [-250, 20]], 14, '#5a5e68');
  ctx.restore();
}
// kask: kafanın üstüne (kafa merkezi + R); açık yüzlü, turuncu, vizörsüz; kulakta kablosuz kulaklık mikrofonu
function kask(ctx, p, renk = '#e8823a') {
  const [x, y] = kafaMerkezi(p), R = p.R;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece((p.egim || 0) + (p.basEgim || 0)));
  ctx.beginPath(); ctx.moveTo(-1.16 * R, 0.05 * R); ctx.bezierCurveTo(-1.24 * R, -1.42 * R, 1.24 * R, -1.42 * R, 1.16 * R, 0.05 * R);
  ctx.lineTo(1.0 * R, 0.08 * R); ctx.bezierCurveTo(1.04 * R, -1.08 * R, -1.04 * R, -1.08 * R, -1.0 * R, 0.08 * R); ctx.closePath(); boya(ctx, renk, KONTUR, LW);
  ctx.beginPath(); ctx.moveTo(-1.02 * R, -0.3 * R); ctx.bezierCurveTo(-1.0 * R, -1.18 * R, 1.0 * R, -1.18 * R, 1.02 * R, -0.3 * R); ctx.quadraticCurveTo(0, -0.62 * R, -1.02 * R, -0.3 * R); boya(ctx, renk, KONTUR, LW);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-0.45 * R, -0.85 * R, 0.28 * R, 0.1 * R, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f0c040'; ctx.lineWidth = 0.08 * R; ctx.beginPath(); ctx.moveTo(-0.95 * R, -0.62 * R); ctx.quadraticCurveTo(0, -0.95 * R, 0.95 * R, -0.62 * R); ctx.stroke();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.04 * R; ctx.beginPath(); ctx.moveTo(1.08 * R, 0.1 * R); ctx.quadraticCurveTo(0.9 * R, 0.75 * R, 0.25 * R, 0.78 * R); ctx.stroke();    // mikrofon kolu
  daire(ctx, 0.25 * R, 0.78 * R, 0.07 * R, '#2a2a30', LW * 0.4);
  ctx.restore();
}
// yolcu treni (yandan, sola gider); x = lokomotif burnu, y = ray
function tren(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let v = 0; v < 4; v++) {
    const x0 = v * 520;
    ctx.beginPath(); if (v === 0) { ctx.moveTo(x0 + 500, -300); ctx.lineTo(x0 + 70, -300); ctx.quadraticCurveTo(x0, -290, x0, -200); ctx.lineTo(x0, -40); ctx.lineTo(x0 + 500, -40); } else ctx.rect(x0 + 10, -300, 490, 260);
    ctx.closePath(); boya(ctx, '#e8e4dc', KONTUR, 7);
    ctx.fillStyle = '#c0302a'; ctx.fillRect(x0 + 10, -110, 490, 30);
    for (let k = 0; k < (v === 0 ? 3 : 4); k++) { ctx.beginPath(); ctx.roundRect(x0 + (v === 0 ? 150 : 50) + k * 115, -250, 80, 90, 10); boya(ctx, '#5a7a9a', KONTUR, 5); }
    if (v === 0) { ctx.beginPath(); ctx.moveTo(x0 + 20, -260); ctx.lineTo(x0 + 110, -260); ctx.lineTo(x0 + 110, -170); ctx.lineTo(x0 + 6, -170); ctx.closePath(); boya(ctx, '#5a7a9a', KONTUR, 5); daire(ctx, x0 + 30, -70, 16, '#fff2b0', 4); }
    for (const dx of [80, 420]) { daire(ctx, x0 + dx, -20, 30, '#3a3a40', 5); }
  }
  ctx.restore();
}
// mahalle tabelası (direk üstünde, mavi levha)
function mahTabela(ctx, x, y, s, yazi, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  tup(ctx, [[0, 0], [0, 420]], 16, '#5a5e68');
  ctx.beginPath(); ctx.roundRect(-210, -120, 420, 130, 14); boya(ctx, '#2f6aa8', KONTUR, 7);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-196, -106, 392, 102, 10); ctx.stroke();
  yaziKonturlu(ctx, yazi, 0, -40, 44, '#ffffff', 0);
  ctx.restore();
}
// telefon ekranı kartı: 'yok' (internet yok) | 'konum' (konum iğnesi)
function telKart(ctx, x, y, s, tip, alfa = 1, t = 0) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(0.05); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-150, -250, 300, 500, 40); boya(ctx, '#2a2a30', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-128, -216, 256, 432, 20); boya(ctx, tip === 'yok' ? '#f4ece4' : '#e4f0e4', null, 0);
  if (tip === 'yok') {
    ctx.strokeStyle = '#8a8a90'; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 10, 40 + k * 40, derece(-135), derece(-45)); ctx.stroke(); }
    daire(ctx, 0, 6, 14, '#8a8a90', 0);
    ctx.strokeStyle = '#e0443a'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(-100, -150); ctx.lineTo(100, 40); ctx.stroke();
    yaziKonturlu(ctx, 'BAĞLANTI YOK', 0, 130, 32, '#5a4a40', 0);
  } else {
    ctx.strokeStyle = '#c8d8c8'; ctx.lineWidth = 10; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-128, k * 80); ctx.lineTo(128, k * 80 + 30); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k * 60, -216); ctx.lineTo(k * 60 - 20, 216); ctx.stroke(); }
    const z = Math.sin(t * 3) * 8;
    ctx.beginPath(); ctx.moveTo(0, 40 + z); ctx.bezierCurveTo(-70, -30 + z, -60, -120 + z, 0, -120 + z); ctx.bezierCurveTo(60, -120 + z, 70, -30 + z, 0, 40 + z); boya(ctx, '#e0443a', KONTUR, 6);
    daire(ctx, 0, -70 + z, 20, '#ffffff', 4);
    yaziKonturlu(ctx, 'KONUM?', 0, 140, 40, '#3a5a3a', 0);
  }
  ctx.restore();
}
// bakkal düşüncesi: küçük dükkân (tente) + "BAKKAL"
function bakkalIkon(c) {
  c.beginPath(); c.rect(-110, -40, 220, 120); boya(c, '#f0dcc0', KONTUR, 5);
  c.beginPath(); c.moveTo(-130, -40); c.lineTo(130, -40); c.lineTo(110, -90); c.lineTo(-110, -90); c.closePath(); boya(c, '#d9534f', KONTUR, 5);
  c.fillStyle = '#ffffff'; for (let k = -2; k <= 2; k += 2) { c.beginPath(); c.moveTo(k * 22 - 22, -40); c.lineTo(k * 22 + 22, -40); c.lineTo(k * 20 + 18, -90); c.lineTo(k * 20 - 18, -90); c.fill(); }
  c.beginPath(); c.rect(-30, 0, 60, 80); boya(c, '#8a5a3a', KONTUR, 4);
  yaziKonturlu(c, 'BAKKAL', 0, -112, 34, '#2e2420', 0);
}
// soru işaretleri (kafanın üstünde yavaşça sallanır)
function soruIsaretleri(ctx, x, y, t, alfa) {
  if (alfa <= 0.01) return;
  [[-70, 0, 60], [0, -40, 80], [70, 0, 60]].forEach(([dx, dy, s], i) => sfxYazi(ctx, '?', x + dx, y + dy + Math.sin(t * 2.4 + i) * 8, s, (i - 1) * 12, alfa, '#ffd24a'));
}

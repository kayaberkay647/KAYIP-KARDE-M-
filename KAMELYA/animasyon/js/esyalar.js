// KAMELYA — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// proje kâğıdı: süslü kamelya (adım adım: ışıklar, havuz, hoparlör, mangal) ya da sade (4 direk + çatı)
function projeKagit(ctx, x, y, s, t, tip, z = [], alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(40,30,20,0.2)'; ctx.fillRect(-312, -392, 640, 800);
  ctx.beginPath(); ctx.rect(-320, -400, 640, 800); boya(ctx, '#eaf2fb', KONTUR, 6);
  ctx.strokeStyle = 'rgba(80,130,200,0.25)'; ctx.lineWidth = 2; for (let k = -380; k < 400; k += 40) { ctx.beginPath(); ctx.moveTo(-320, k); ctx.lineTo(320, k); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k * 0.8, -400); ctx.lineTo(k * 0.8, 400); ctx.stroke(); }
  ctx.strokeStyle = '#2a4a8a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const a = i => z.length ? belir(t, z[i], 0.4) : 1;
  if (tip === 'sade') {
    const u = z.length ? sinirla((t - z[0]) / 1.2) : 1;
    ctx.save(); ctx.beginPath(); ctx.rect(-320, -400, 640 * u, 800); ctx.clip();
    for (const x of [-180, -60, 60, 180]) { ctx.beginPath(); ctx.moveTo(x, 200); ctx.lineTo(x, -40); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-230, -40); ctx.lineTo(0, -180); ctx.lineTo(230, -40); ctx.closePath(); ctx.stroke();
    ctx.restore();
  } else {
    if (a(0) > 0.01) { ctx.globalAlpha = alfa * Math.min(1, a(0)); for (const x of [-140, 140]) { ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, -60); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-200, -60); ctx.quadraticCurveTo(0, -220, 200, -60); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -180); ctx.lineTo(0, -230); ctx.stroke(); daire(ctx, 0, -240, 12, null, 0); }
    if (a(1) > 0.01) { ctx.globalAlpha = alfa * Math.min(1, a(1)); for (let k = 0; k < 7; k++) { const xx = -180 + k * 60, yy = -70 + Math.abs(k - 3) * -12; ctx.strokeStyle = '#2a4a8a'; ctx.beginPath(); ctx.arc(xx, yy + 20, 10, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = `rgba(246,208,74,${0.6 + 0.4 * Math.sin(t * 4 + k)})`; ctx.fill(); } }
    if (a(2) > 0.01) { ctx.globalAlpha = alfa * Math.min(1, a(2)); ctx.beginPath(); ctx.ellipse(0, 250, 200, 60, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(120,190,230,0.5)'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 250); ctx.quadraticCurveTo(-10, 180 - 10 * Math.sin(t * 5), 0, 160); ctx.stroke(); }
    if (a(3) > 0.01) { ctx.globalAlpha = alfa * Math.min(1, a(3)); for (const sg of [-1, 1]) { ctx.beginPath(); ctx.rect(sg * 260 - 30, -20, 60, 110); ctx.stroke(); ctx.beginPath(); ctx.arc(sg * 260, 20, 18, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(sg * 260, 66, 12, 0, Math.PI * 2); ctx.stroke(); } }
    if (a(4) > 0.01) { ctx.globalAlpha = alfa * Math.min(1, a(4)); for (const sg of [-1, 1]) { ctx.beginPath(); ctx.rect(sg * 250 - 50, 160, 100, 40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sg * 250 - 40, 200); ctx.lineTo(sg * 250 - 40, 250); ctx.moveTo(sg * 250 + 40, 200); ctx.lineTo(sg * 250 + 40, 250); ctx.stroke(); ctx.strokeStyle = 'rgba(160,160,160,0.6)'; ctx.beginPath(); ctx.moveTo(sg * 250, 150); ctx.quadraticCurveTo(sg * 250 + 16, 120, sg * 250, 90 - 10 * Math.sin(t * 3)); ctx.stroke(); ctx.strokeStyle = '#2a4a8a'; } }
  }
  ctx.globalAlpha = alfa;
  ctx.font = `800 30px ${YAZI_TIPI}`; ctx.textAlign = 'left'; ctx.fillStyle = '#2a4a8a'; ctx.fillText('KAMELYA', -290, -350);
  ctx.restore();
}
const eldeProje = tip => (ctx, el, R) => projeKagit(ctx, el[0] - 0.9 * R, el[1] - 0.6 * R, R / 400, 99, tip);
// anahtar
function anahtar(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  daire(ctx, -30, 0, 22, '#e2c04a', 5); daire(ctx, -30, 0, 9, '#fbf6ea', 3);
  ctx.beginPath(); ctx.rect(-10, -6, 60, 12); boya(ctx, '#e2c04a', KONTUR, 4);
  ctx.beginPath(); ctx.rect(36, 6, 10, 14); boya(ctx, '#e2c04a', KONTUR, 3); ctx.beginPath(); ctx.rect(20, 6, 8, 10); boya(ctx, '#e2c04a', KONTUR, 3);
  ctx.restore();
}
const eldeAnahtar = (ctx, el, R) => anahtar(ctx, el[0] + 0.1 * R, el[1] - 0.2 * R, R / 70, -0.6);
// kürek
const eldeKurek = (ctx, el, R) => { tup(ctx, [[el[0], el[1] - 1.4 * R], [el[0], el[1] + 1.6 * R]], 0.12 * R, '#a8784a'); ctx.beginPath(); ctx.moveTo(el[0] - 0.3 * R, el[1] + 1.55 * R); ctx.lineTo(el[0] + 0.3 * R, el[1] + 1.55 * R); ctx.lineTo(el[0] + 0.24 * R, el[1] + 2.2 * R); ctx.quadraticCurveTo(el[0], el[1] + 2.4 * R, el[0] - 0.24 * R, el[1] + 2.2 * R); ctx.closePath(); boya(ctx, '#9aa0aa', KONTUR, LW * 0.8); };
// ikonlar (konuşma sırasında): çay, çorba, su damlası
function ikonKart(ctx, x, y, s, alfa, ciz) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * Math.min(1, alfa), s * Math.min(1, alfa));
  daire(ctx, 0, 0, 90, '#ffffff', 7); ciz(ctx); ctx.restore();
}
const ikonCay = c => { c.beginPath(); c.moveTo(-22, -40); c.lineTo(22, -40); c.quadraticCurveTo(8, 0, 20, 40); c.lineTo(-20, 40); c.quadraticCurveTo(-8, 0, -22, -40); c.closePath(); boya(c, '#b04a22', KONTUR, 4); c.beginPath(); c.ellipse(0, 46, 40, 9, 0, 0, Math.PI * 2); boya(c, '#e8e0cc', KONTUR, 4); };
const ikonCorba = c => { c.beginPath(); c.ellipse(0, -10, 56, 14, 0, 0, Math.PI * 2); boya(c, '#e8a040', KONTUR, 4); c.beginPath(); c.moveTo(-56, -10); c.quadraticCurveTo(-52, 40, -20, 40); c.lineTo(20, 40); c.quadraticCurveTo(52, 40, 56, -10); boya(c, '#fbfaf4', KONTUR, 4); };
const ikonSu = c => damla(c, 0, 0, 56, '#6ab8e8', 1);
// ölçü kartı: hendek kesiti 1 m derin, 0,5 m en
function olcuKart(ctx, x, y, s, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, alfa); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-260, -170, 520, 340, 24); boya(ctx, '#2a2a30', '#c9a23a', 10);
  ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-220, -80, 440, 220);
  ctx.fillStyle = '#3a2a1e'; ctx.fillRect(-50, -80, 100, 200);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-50, -110); ctx.lineTo(50, -110); ctx.moveTo(90, -80); ctx.lineTo(90, 120); ctx.stroke();
  yaziKonturlu(ctx, '0,5 m', 0, -136, 30, '#ffffff', 0); yaziKonturlu(ctx, '1 m', 150, 20, 34, '#ffffff', 0);
  ctx.restore();
}
// Ferhat kartı: dağdan akan su yolu
function ferhatKart(ctx, x, y, s, t, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, alfa); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-300, -190, 600, 380, 30); boya(ctx, '#fbf4e0', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.roundRect(-300, -190, 600, 380, 30); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-300, 120); ctx.lineTo(-160, -110); ctx.lineTo(-40, 40); ctx.lineTo(80, -140); ctx.lineTo(300, 120); ctx.lineTo(300, 200); ctx.lineTo(-300, 200); ctx.closePath(); boya(ctx, '#9a8a6a', KONTUR, 5);
  ctx.strokeStyle = '#6ab8e8'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.setLineDash([30, 18]); ctx.lineDashOffset = -t * 60;
  ctx.beginPath(); ctx.moveTo(80, -120); ctx.quadraticCurveTo(40, 40, -60, 80); ctx.quadraticCurveTo(-160, 120, -280, 150); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  yaziKonturlu(ctx, 'FERHAT', 0, -146, 42, '#c0644e', 5);
  ctx.restore();
}
// iki parmak su: topraktan sızan ince akıntı
function ikiParmakSu(ctx, x, y, s, t, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#6ab8e8'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.setLineDash([20, 12]); ctx.lineDashOffset = -t * 40;
  ctx.beginPath(); ctx.moveTo(-160, 0); ctx.quadraticCurveTo(-60, -20, 0, 6); ctx.quadraticCurveTo(80, 30, 160, 0); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}

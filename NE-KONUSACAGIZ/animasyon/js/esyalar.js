// NE KONUŞACAĞIZ? — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- konu ikonları (balon içinde; s ≈ 1 → ~200 px genişlik)
function kamyonIkon(ctx, s) {
  ctx.save(); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-100, -60, 120, 80, 8); boya(ctx, '#f2c14e', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(20, 20); ctx.lineTo(20, -40); ctx.lineTo(70, -40); ctx.lineTo(96, -6); ctx.lineTo(96, 20); ctx.closePath(); boya(ctx, '#c0504a', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(34, -30); ctx.lineTo(64, -30); ctx.lineTo(82, -6); ctx.lineTo(34, -6); ctx.closePath(); boya(ctx, '#bfe0f0', KONTUR, 4);
  for (const x of [-66, 0, 66]) { daire(ctx, x, 26, 17, '#2a2a30', 4); daire(ctx, x, 26, 6, '#c8c8d0', 0); }
  ctx.restore();
}
function tirIkon(ctx, s) {
  ctx.save(); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-116, -66, 160, 74, 6); boya(ctx, '#e8e4da', KONTUR, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.1)'; for (let k = 0; k < 5; k++) ctx.fillRect(-104 + k * 30, -58, 5, 58);
  ctx.beginPath(); ctx.roundRect(52, -76, 64, 88, 10); boya(ctx, '#3e6fb0', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(70, -64, 38, 34, 5); boya(ctx, '#bfe0f0', KONTUR, 4);
  for (const x of [-90, -56, 26, 90]) { daire(ctx, x, 22, 16, '#2a2a30', 4); daire(ctx, x, 22, 6, '#c8c8d0', 0); }
  ctx.restore();
}
function taksiIkon(ctx, s) {
  ctx.save(); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-100, 14); ctx.lineTo(-96, -16); ctx.lineTo(-60, -22); ctx.lineTo(-36, -56); ctx.lineTo(40, -56); ctx.lineTo(64, -22); ctx.lineTo(98, -16); ctx.lineTo(100, 14); ctx.closePath(); boya(ctx, '#f6c42a', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-28, -46); ctx.lineTo(-4, -46); ctx.lineTo(-4, -24); ctx.lineTo(-46, -24); ctx.closePath(); boya(ctx, '#bfe0f0', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(8, -46); ctx.lineTo(34, -46); ctx.lineTo(50, -24); ctx.lineTo(8, -24); ctx.closePath(); boya(ctx, '#bfe0f0', KONTUR, 4);
  ctx.beginPath(); ctx.roundRect(-30, -84, 60, 26, 6); boya(ctx, '#2a2a30', KONTUR, 4); yaziKonturlu(ctx, 'TAKSİ', 0, -71, 16, '#f6c42a', 0);
  ctx.fillStyle = '#2a2a30'; for (let k = 0; k < 6; k++) ctx.fillRect(-60 + k * 20, -10, 10, 10);
  for (const x of [-56, 56]) { daire(ctx, x, 16, 18, '#2a2a30', 4); daire(ctx, x, 16, 7, '#c8c8d0', 0); }
  ctx.restore();
}
function kopekIkon(ctx, s, t = 0) {
  ctx.save(); ctx.scale(s, s);
  ctx.save(); ctx.translate(60, -10); ctx.rotate(Math.sin(t * 9) * 0.35);           // kuyruk sallanır
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -20, 34, -50); ctx.strokeStyle = KONTUR; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#c8945a'; ctx.lineWidth = 9; ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(10, 0, 64, 34, 0, 0, Math.PI * 2); boya(ctx, '#c8945a', KONTUR, 5);
  for (const x of [-30, -6, 34, 56]) { ctx.beginPath(); ctx.roundRect(x - 8, 20, 16, 34, 6); boya(ctx, '#c8945a', KONTUR, 4); }
  ctx.beginPath(); ctx.arc(-58, -26, 36, 0, Math.PI * 2); boya(ctx, '#d8a46a', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(-36, -46, 14, 28, 0.5, 0, Math.PI * 2); boya(ctx, '#8a5a3a', KONTUR, 4);
  ctx.beginPath(); ctx.ellipse(-86, -24, 22, 15, 0, 0, Math.PI * 2); boya(ctx, '#e8c090', KONTUR, 4);
  daire(ctx, -100, -28, 7, '#2a2a30', 0); daire(ctx, -62, -34, 6, '#2a2a30', 0);
  ctx.beginPath(); ctx.ellipse(-84, -8, 7, 10, 0, 0, Math.PI); boya(ctx, '#e5737a', KONTUR, 3);
  ctx.restore();
}
function kediIkon(ctx, s, t = 0) {
  ctx.save(); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(40, 30); ctx.bezierCurveTo(90, 30, 96, -10, 80 + 8 * Math.sin(t * 2.5), -40); ctx.strokeStyle = KONTUR; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#8a8a96'; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(10, 6, 52, 40, 0, 0, Math.PI * 2); boya(ctx, '#9a9aa6', KONTUR, 5);
  ctx.beginPath(); ctx.arc(-36, -36, 34, 0, Math.PI * 2); boya(ctx, '#a8a8b4', KONTUR, 5);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-36 + sg * 12, -64); ctx.lineTo(-36 + sg * 30, -84); ctx.lineTo(-36 + sg * 32, -50); ctx.closePath(); boya(ctx, '#a8a8b4', KONTUR, 4); }
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-36 + sg * 13, -40, 5, 8, 0, 0, Math.PI * 2); ctx.fillStyle = '#2a2a30'; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-41, -28); ctx.lineTo(-31, -28); ctx.lineTo(-36, -22); ctx.closePath(); boya(ctx, '#e5737a', null, 0);
  ctx.strokeStyle = rgba(KONTUR, 0.7); ctx.lineWidth = 2.5; for (const sg of [-1, 1]) for (const dy of [-4, 4]) { ctx.beginPath(); ctx.moveTo(-36 + sg * 10, -24); ctx.lineTo(-36 + sg * 40, -24 + dy * 2); ctx.stroke(); }
  ctx.restore();
}
// balon + içinde ikon; (x, y) merkez, kuyruk (kx, ky)
function konuBalonu(ctx, x, y, kx, ky, olcek, ikon, t, alfa = 1) {
  if (olcek <= 0.01 || alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  konusmaBalonu(ctx, x, y, 250, 190, kx, ky, olcek, c => ikon(c, 0.92, t));
  ctx.restore();
}
// eski laf tomarı: kadın elinde açılır; üstte "10 YIL ÖNCE" damgası, satır satır eski laflar (çizgi)
function tomar(ctx, x, y, acik, s = 1, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(s, s);
  const h = 40 + 520 * acik;
  ctx.beginPath(); ctx.rect(-110, 0, 220, h); boya(ctx, '#fbf2dc', KONTUR, 5);
  ctx.save(); ctx.beginPath(); ctx.rect(-110, 0, 220, h); ctx.clip();
  ctx.fillStyle = 'rgba(160,120,60,0.12)'; ctx.fillRect(-110, 0, 220, h);
  ctx.save(); ctx.translate(0, 70); ctx.rotate(derece(-6));
  ctx.beginPath(); ctx.roundRect(-92, -30, 184, 60, 10); boya(ctx, null, '#c0444a', 5); yaziKonturlu(ctx, '10 YIL ÖNCE', 0, 2, 30, '#c0444a', 0);
  ctx.restore();
  ctx.strokeStyle = 'rgba(80,60,50,0.55)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let k = 0; k < 14; k++) { const yy = 130 + k * 34; const w = 150 - (k * 37 % 60); ctx.beginPath(); ctx.moveTo(-86, yy); ctx.lineTo(-86 + w, yy); ctx.stroke(); }
  ctx.restore();
  tup(ctx, [[-128, 0], [128, 0]], 30, '#d8b884');                 // üst rulo
  tup(ctx, [[-128, h], [128, h]], 34, '#e4c894');                 // alt rulo (açıldıkça iner)
  ctx.restore();
}
// "..." konuşma boşluğu: üç nokta sırayla belirir
function ucNokta(ctx, t, t0) { for (let k = 0; k < 3; k++) daire(ctx, -50 + k * 50, 0, 14, rgba('#3a2a22', belir(t, t0 + k * 0.25, 0.3)), 0); }

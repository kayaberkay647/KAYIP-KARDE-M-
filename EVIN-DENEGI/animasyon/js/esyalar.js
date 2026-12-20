// EVİN DENEĞİ — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// yoğurt kâsesi (beyaz, mavi şeritli); s ölçek
function yogurtKase(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, -62, 70, 18, 0, 0, Math.PI * 2); boya(ctx, '#fbfaf4', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-70, -62); ctx.quadraticCurveTo(-66, 0, -34, 0); ctx.lineTo(34, 0); ctx.quadraticCurveTo(66, 0, 70, -62); boya(ctx, '#ffffff', KONTUR, 5);
  ctx.strokeStyle = '#4a7ab0'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-66, -40); ctx.quadraticCurveTo(0, -30, 66, -40); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -62, 60, 13, 0, 0, Math.PI * 2); boya(ctx, '#f6f2e4', null, 0);
  ctx.restore();
}
// tek kaju
function kaju(ctx, x, y, s = 1, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 20, Math.PI * 0.95, Math.PI * 2.05); ctx.arc(2, 2, 8, Math.PI * 2.05, Math.PI * 0.95, true); ctx.closePath();
  boya(ctx, '#f0d8a8', KONTUR, 3.5);
  ctx.restore();
}
// kaju kâsesi: n tane kaju (0..1 dolu)
function kajuKase(ctx, x, y, s = 1, dolu = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const r = rastgele(4); const n = Math.round(14 * dolu);
  for (let i = 0; i < n; i++) kaju(ctx, -50 + r() * 100, -48 - r() * 30, 1, r() * 6);
  ctx.beginPath(); ctx.moveTo(-80, -48); ctx.quadraticCurveTo(-76, 0, -36, 0); ctx.lineTo(36, 0); ctx.quadraticCurveTo(76, 0, 80, -48); ctx.closePath(); boya(ctx, '#c8704a', KONTUR, 5);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-60, -30); ctx.quadraticCurveTo(0, -18, 60, -30); ctx.stroke();
  ctx.restore();
}
// küçük kurt (kıvrılarak hareket eder)
function kurt(ctx, x, y, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  const p = []; for (let k = 0; k <= 6; k++) p.push([k * 14 - 42, Math.sin(t * 5 + k * 0.9) * 7]);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 26; ctx.beginPath(); p.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke();
  ctx.strokeStyle = '#eef0c8'; ctx.lineWidth = 18; ctx.beginPath(); p.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke();
  daire(ctx, p[6][0] + 4, p[6][1] - 3, 3, KONTUR, 0);
  ctx.restore();
}
// telefon ekranı: genel "video" uygulaması; kaju yakın plan, içinden kurt çıkar
function telefonKaju(ctx, t, t0) {
  ctx.fillStyle = '#f3e7cf'; ctx.fillRect(-700, -700, W + 1400, H + 1400);
  ctx.save(); ctx.translate(540, 960);
  ctx.beginPath(); ctx.roundRect(-330, -640, 660, 1280, 70); boya(ctx, '#2a2a30', KONTUR, 8);
  ctx.beginPath(); ctx.roundRect(-300, -600, 600, 1200, 46); boya(ctx, '#fbfaf6', null, 0);
  ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.roundRect(-70, -590, 140, 26, 13); ctx.fill();
  // üst bar: "Videolar"
  ctx.font = `800 40px ${YAZI_TIPI}`; ctx.textAlign = 'left'; ctx.fillStyle = '#2a2a30'; ctx.fillText('Videolar', -260, -510);
  // video alanı
  ctx.beginPath(); ctx.roundRect(-270, -460, 540, 640, 24); boya(ctx, '#f4e2c4', KONTUR, 5);
  const sal = Math.sin(t * 1.5) * 0.03;
  kaju(ctx, 0, -150, 9, sal);
  // kurt kajunun içinden çıkar (t0'dan sonra)
  const u = sinirla((t - t0) / 1.2);
  ctx.save(); ctx.beginPath(); ctx.rect(-270, -460, 540, 640); ctx.clip();
  kurt(ctx, -40 + 120 * yumusak(u), -140 - 40 * yumusak(u), 2.2, t, belir(t, t0, 0.3));
  ctx.restore();
  // oynatma çubuğu, kalp, yorum sayısı
  ctx.beginPath(); ctx.roundRect(-250, 150, 500, 10, 5); ctx.fillStyle = '#d8d0c0'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(-250, 150, 500 * sinirla((t - t0 + 2) / 6), 10, 5); ctx.fillStyle = '#e0443a'; ctx.fill();
  kalp(ctx, 220, 250, 44, 1, 0, '#e0443a');
  ctx.font = `700 34px ${YAZI_TIPI}`; ctx.fillStyle = '#5a5a60'; ctx.fillText('Kajunun içinden neler çıktı?', -260, 260);
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.roundRect(-260, 320 + k * 80, 420 - k * 60, 26, 13); ctx.fillStyle = '#e6e0d4'; ctx.fill(); }
  ctx.restore();
}
// mandalina
function mandalina(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 26, 0, 0, Math.PI * 2); boya(ctx, '#f29030', KONTUR, 4.5);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-10, -9, 7, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(8, -28, 12, 5, -0.4, 0, Math.PI * 2); boya(ctx, '#4a9a3e', KONTUR, 3);
  ctx.restore();
}
function mandalinaKase(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [dx, dy] of [[-40, -50], [0, -58], [40, -50], [-20, -82], [22, -80]]) mandalina(ctx, dx, dy, 0.95);
  ctx.beginPath(); ctx.moveTo(-84, -44); ctx.quadraticCurveTo(-80, 0, -38, 0); ctx.lineTo(38, 0); ctx.quadraticCurveTo(80, 0, 84, -44); ctx.closePath(); boya(ctx, '#e8e4dc', KONTUR, 5);
  ctx.restore();
}
// soyulmuş muz: kabuklar sarkık, bir yanı kararmış; isirik 0..1 (üst kısım eksilir)
function muz(ctx, x, y, s = 1, isirik = 0, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  // kabuklar
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 6, 10); ctx.quadraticCurveTo(sg * 40, 0, sg * 46, 50); ctx.quadraticCurveTo(sg * 30, 30, sg * 4, 40); ctx.closePath(); boya(ctx, '#f2d03a', KONTUR, 4); }
  ctx.beginPath(); ctx.roundRect(-16, 10, 32, 90, 12); boya(ctx, '#f2d03a', KONTUR, 4);
  // meyve
  const ust = -90 + 50 * isirik;
  ctx.beginPath(); ctx.moveTo(-15, 14); ctx.lineTo(-15, ust + 14);
  if (isirik > 0.05) { ctx.lineTo(-8, ust + 4); ctx.lineTo(-2, ust + 12); ctx.lineTo(4, ust + 2); ctx.lineTo(10, ust + 10); ctx.lineTo(15, ust + 4); }
  else ctx.quadraticCurveTo(0, ust - 10, 15, ust + 14);
  ctx.lineTo(15, 14); ctx.closePath(); boya(ctx, '#fbf2cc', KONTUR, 4);
  if (isirik < 0.3) { ctx.fillStyle = 'rgba(110,70,30,0.75)'; ctx.beginPath(); ctx.ellipse(6, -54, 9, 16, 0.2, 0, Math.PI * 2); ctx.fill(); }   // kararmış yer
  ctx.restore();
}
// organik domates: eğri büğrü, yarıkları var
function organikDomates(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-36, -4);
  ctx.bezierCurveTo(-44, -30, -18, -38, -6, -26); ctx.bezierCurveTo(4, -40, 30, -36, 34, -16); ctx.bezierCurveTo(48, -4, 40, 24, 24, 26);
  ctx.bezierCurveTo(14, 38, -10, 36, -18, 26); ctx.bezierCurveTo(-36, 28, -48, 12, -36, -4); ctx.closePath();
  boya(ctx, '#d8382e', KONTUR, 5);
  ctx.strokeStyle = 'rgba(120,20,20,0.45)'; ctx.lineWidth = 4;
  for (const [a, b, c, d] of [[-6, -24, -12, 24], [16, -30, 22, 22]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 6, 0, c, d); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-20, -14, 7, 4, -0.5, 0, Math.PI * 2); ctx.fill();
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 1.256; ctx.beginPath(); ctx.ellipse(4 + Math.cos(a) * 8, -30 + Math.sin(a) * 4, 11, 4, a, 0, Math.PI * 2); boya(ctx, '#4a9a3e', KONTUR, 2.5); }
  ctx.restore();
}
// büyüteç (içinde ölçekli domates)
function buyutec(ctx, x, y, s, alfa, ic) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  tup(ctx, [[70, 70], [150, 150]], 30, '#6a4a3a');
  daire(ctx, 0, 0, 100, '#eaf6fb', 12);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 94, 0, Math.PI * 2); ctx.clip(); if (ic) ic(ctx); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 76, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
  ctx.restore();
}
// koku dalgaları (kâseden buruna doğru)
function kokuDalga(ctx, x, y, t, alfa = 1, renk = '#9ab86a') {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.strokeStyle = renk; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; ctx.globalAlpha = alfa * Math.sin(u * Math.PI) * 0.9; ctx.beginPath(); ctx.moveTo(x + (k - 1) * 26, y - u * 120); ctx.bezierCurveTo(x + (k - 1) * 26 + 16, y - 30 - u * 120, x + (k - 1) * 26 - 16, y - 60 - u * 120, x + (k - 1) * 26, y - 90 - u * 120); ctx.stroke(); }
  ctx.restore();
}
// katlanmış gazete (iki elle tutulur; onKol kancası)
function gazete(ctx, R) {
  ctx.save(); ctx.translate(0, 1.85 * R);
  ctx.beginPath(); ctx.rect(-1.25 * R, -0.75 * R, 2.5 * R, 1.45 * R); boya(ctx, '#f4f0e4', KONTUR, LW);
  ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(0, -0.75 * R); ctx.lineTo(0, 0.7 * R); ctx.stroke();
  ctx.fillStyle = rgba(KONTUR, 0.7); ctx.fillRect(-1.1 * R, -0.62 * R, 0.95 * R, 0.16 * R); ctx.fillRect(0.12 * R, -0.62 * R, 0.95 * R, 0.16 * R);
  ctx.fillStyle = rgba(KONTUR, 0.3);
  for (let k = 0; k < 5; k++) { ctx.fillRect(-1.1 * R, -0.35 * R + k * 0.2 * R, 0.95 * R, 0.07 * R); ctx.fillRect(0.12 * R, -0.35 * R + k * 0.2 * R, (k === 2 ? 0.5 : 0.95) * R, 0.07 * R); }
  ctx.restore();
}
// el kancaları
const eldeYogurt = (ctx, el, R) => yogurtKase(ctx, el[0], el[1] + 0.05 * R, R / 95);
const eldeKajuKase = (ctx, el, R) => kajuKase(ctx, el[0], el[1] + 0.05 * R, R / 100);
const eldeKaju = (ctx, el, R) => kaju(ctx, el[0], el[1] - 0.3 * R, R / 50, 0.4);
const eldeMandalina = (ctx, el, R) => mandalinaKase(ctx, el[0], el[1] + 0.05 * R, R / 95);
const eldeMuz = isirik => (ctx, el, R) => muz(ctx, el[0], el[1] - 0.1 * R, R / 85, isirik);
const eldeOrganik = (ctx, el, R) => organikDomates(ctx, el[0], el[1] - 0.45 * R, R / 70);
// "MİDE = ÇÖP?" kartı: mide ve çöp kovası simgeleri arasında eşittir + soru
function mideCop(ctx, x, y, s, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, alfa); ctx.translate(x, y); ctx.scale(s * Math.min(1, alfa + 0.3), s * Math.min(1, alfa + 0.3));
  ctx.beginPath(); ctx.roundRect(-330, -130, 660, 260, 40); boya(ctx, '#ffffff', KONTUR, 7);
  // mide
  ctx.beginPath(); ctx.moveTo(-250, -70); ctx.bezierCurveTo(-200, -80, -170, -40, -150, -10); ctx.bezierCurveTo(-110, 50, -170, 100, -230, 80); ctx.bezierCurveTo(-290, 60, -280, 10, -240, 0); ctx.bezierCurveTo(-220, -10, -240, -40, -250, -70); ctx.closePath();
  boya(ctx, '#f08c8c', KONTUR, 6);
  yaziKonturlu(ctx, '=', -60, 6, 110, '#2e2420', 0);
  yaziKonturlu(ctx, '?', 240, 6, 120, '#e0443a', 6);
  copKovasi(ctx, 80, 95, 0);
  ctx.restore();
}

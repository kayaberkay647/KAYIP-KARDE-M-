// OFLU HOCANIN VAAZI — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- eşyalar
// genel şişe (etiketsiz, marka yok): orijinde dip
function siseCiz(ctx, renk = '#d8eef2') {
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-30, -110); ctx.quadraticCurveTo(-30, -140, -12, -158); ctx.lineTo(-12, -200); ctx.lineTo(12, -200); ctx.lineTo(12, -158); ctx.quadraticCurveTo(30, -140, 30, -110); ctx.lineTo(30, 0); ctx.closePath(); boya(ctx, renk, KONTUR, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-20, -120, 8, 100);
  ctx.beginPath(); ctx.rect(-14, -214, 28, 16); boya(ctx, '#c84a4a', KONTUR, 4);
}
function sise(ctx, x, y, s, renk, aci = 0, alfa = 1) { if (alfa <= 0.01) return; ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); siseCiz(ctx, renk); ctx.restore(); }
// küçük ince bardak
function inceBardak(ctx, x, y, s, alfa = 1) {
  if (alfa <= 0.01) return; ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-22, -100); ctx.lineTo(22, -100); ctx.lineTo(18, 0); ctx.closePath(); boya(ctx, '#f2f6f8', KONTUR, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-12, -88, 5, 70); ctx.restore();
}
// kâğıt para, bozuk para
function kagitPara(ctx, x, y, s, aci, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-60, -30, 120, 60, 6); boya(ctx, '#9fd08a', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(-50, -21, 100, 42, 4); boya(ctx, null, '#5a9a4a', 3);
  daire(ctx, 0, 0, 14, '#c8e6b4', 3);
  ctx.restore();
}
// para akışı: (x0,y0) → (x1,y1) yay çizerek
function paraAkisi(ctx, x0, y0, x1, y1, t, t0, n = 7, alfa = 1) {
  if (t < t0) return;
  for (let k = 0; k < n; k++) {
    const u = ((t - t0) * 0.55 + k / n) % 1, x = kar(x0, x1, u), y = kar(y0, y1, u) - 220 * Math.sin(u * Math.PI);
    kagitPara(ctx, x, y, 0.8, 0.5 * Math.sin(t * 2 + k), alfa * Math.min(1, (t - t0) / 0.4) * Math.sin(u * Math.PI));
  }
}
// para kasası (tezgâhta)
function kasa(ctx, x, y, s, acik = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-90, -90, 180, 90, 10); boya(ctx, '#c8a050', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(-70, -150, 140, 60, 8); boya(ctx, '#d8b868', KONTUR, 5);
  ctx.fillStyle = '#3a4a3a'; ctx.fillRect(-56, -140, 112, 36); yaziKonturlu(ctx, '₺₺₺', 0, -122, 28, '#8af08a', 0);
  if (acik > 0) { ctx.beginPath(); ctx.rect(-80, -10, 160, 40 * acik); boya(ctx, '#b89040', KONTUR, 4); for (let k = 0; k < 3; k++) kagitPara(ctx, -40 + k * 40, 0 + 16 * acik, 0.45, 0.1 * k); }
  ctx.restore();
}
// araba (yandan, parlak kırmızı), x: orta, y: tekerlek altı
function araba(ctx, x, y, s, t, hareket = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-230, -40); ctx.lineTo(-230, -110); ctx.quadraticCurveTo(-220, -130, -170, -134); ctx.lineTo(-110, -136); ctx.lineTo(-50, -200); ctx.lineTo(100, -200); ctx.lineTo(160, -136); ctx.lineTo(220, -128); ctx.quadraticCurveTo(240, -110, 236, -40); ctx.closePath(); boya(ctx, '#d8393f', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-90, -138); ctx.lineTo(-42, -186); ctx.lineTo(20, -186); ctx.lineTo(20, -138); ctx.closePath(); boya(ctx, '#bfe0ea', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(36, -138); ctx.lineTo(36, -186); ctx.lineTo(92, -186); ctx.lineTo(136, -138); ctx.closePath(); boya(ctx, '#bfe0ea', KONTUR, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-200, -116, 380, 10);
  daire(ctx, 222, -96, 12, '#f8e8a0', 4); daire(ctx, -222, -96, 10, '#f08a6a', 4);
  for (const wx of [-140, 140]) { daire(ctx, wx, -36, 44, '#2a2a30', 6); daire(ctx, wx, -36, 20, '#c8ccd4', 4); ctx.save(); ctx.translate(wx, -36); ctx.rotate(-hareket * 8); ctx.strokeStyle = '#8a8e98'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
// arsa: kazıklarla çevrili toprak + tabela
function arsa(ctx, x, y, s, alfa = 1, yazi = 'ARSA') {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 300, 70, 0, 0, Math.PI * 2); boya(ctx, '#b8946a', KONTUR, 5);
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; tup(ctx, [[Math.cos(a) * 290, Math.sin(a) * 66], [Math.cos(a) * 290, Math.sin(a) * 66 - 50]], 10, '#8a5a34'); }
  tup(ctx, [[0, 0], [0, -240]], 16, '#7a4e2e');
  ctx.beginPath(); ctx.roundRect(-140, -330, 280, 120, 14); boya(ctx, '#f4efe4', KONTUR, 6);
  yaziKonturlu(ctx, yazi, 0, -268, 60, '#2e5a46', 0);
  ctx.restore();
}
// büyük ev (villa): iki kat, balkon
function villa(ctx, x, y, s, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-260, -420, 520, 420); boya(ctx, '#f6f0e2', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(-300, -420); ctx.lineTo(0, -600); ctx.lineTo(300, -420); ctx.closePath(); boya(ctx, '#c84a4a', KONTUR, 7);
  for (const [wx, wy] of [[-170, -330], [90, -330], [-170, -150]]) { ctx.beginPath(); ctx.rect(wx, wy, 80, 100); boya(ctx, '#bfe0ea', KONTUR, 5); ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(wx + 40, wy); ctx.lineTo(wx + 40, wy + 100); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(60, -170, 110, 170); boya(ctx, '#7a5236', KONTUR, 5);
  ctx.beginPath(); ctx.rect(-280, -226, 560, 20); boya(ctx, '#d8c8a4', KONTUR, 5);
  for (let k = 0; k < 12; k++) tup(ctx, [[-270 + k * 49, -206], [-270 + k * 49, -176]], 6, '#d8c8a4');
  ctx.restore();
}
// otobüs (yandan), pencerelerde el sallayan siluetler
function otobus(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-360, -260, 720, 220, 30); boya(ctx, '#f0e6c8', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-360, -120, 720, 30); boya(ctx, '#3e8a9a', KONTUR, 4);
  for (let k = 0; k < 6; k++) {
    const wx = -330 + k * 110; ctx.beginPath(); ctx.roundRect(wx, -230, 90, 90, 10); boya(ctx, '#bfe0ea', KONTUR, 5);
    ctx.save(); ctx.beginPath(); ctx.rect(wx, -230, 90, 90); ctx.clip(); ctx.fillStyle = 'rgba(60,50,60,0.65)';
    ctx.beginPath(); ctx.arc(wx + 45, -170, 20, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(wx + 45, -138, 32, 22, 0, Math.PI, 0); ctx.fill();
    if (k % 2 === 0) { const a = 0.5 * Math.sin(t * 6 + k); ctx.save(); ctx.translate(wx + 70, -175); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, -16, 8, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  for (const wx of [-230, 230]) { daire(ctx, wx, -40, 48, '#2a2a30', 6); daire(ctx, wx, -40, 20, '#c8ccd4', 4); }
  ctx.restore();
}
// hesap tahtası: satırlar [metin, renk, alfa]
function hesapTahtasi(ctx, x, y, s, satirlar, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, alfa); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-300, -220, 600, 440, 20); boya(ctx, '#8a5a34', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-270, -190, 540, 380, 10); boya(ctx, '#2e4a3e', KONTUR, 4);
  satirlar.forEach(([m, r, a], i) => { if (a > 0.01) { ctx.globalAlpha = Math.min(1, alfa) * Math.min(1, a); yaziKonturlu(ctx, m, 0, -120 + i * 96, 66, r, 0); } });
  ctx.restore();
}
// sadaka kutusu
function sadakaKutusu(ctx, x, y, s, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-110, -200, 220, 200, 14); boya(ctx, '#3e8a9a', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-60, -186, 120, 14, 6); boya(ctx, '#2a2a30', KONTUR, 3);
  ctx.beginPath(); ctx.roundRect(-80, -150, 160, 110, 10); boya(ctx, '#f4efe4', KONTUR, 4);
  yaziKonturlu(ctx, 'CAMİ', 0, -95, 44, '#2e5a46', 0);
  ctx.restore();
}
// açılış kurdelesi ve süs bayrakları
function susBayrak(ctx, x0, x1, y, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y + 80, x1, y); ctx.stroke();
  const n = 9; for (let k = 1; k < n; k++) { const u = k / n, x = kar(x0, x1, u), yy = y + 160 * u * (1 - u) * 2 * 0.5 + 2 * Math.sin(t * 2 + k); ctx.beginPath(); ctx.moveTo(x - 22, yy); ctx.lineTo(x + 22, yy); ctx.lineTo(x, yy + 44); ctx.closePath(); boya(ctx, ['#e8393f', '#f2c84a', '#3e8a9a'][k % 3], KONTUR, 3); }
  ctx.restore();
}

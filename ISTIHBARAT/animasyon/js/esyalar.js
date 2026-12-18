// İSTİHBARAT — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// takograf (şoför) kartı: elde
const kartEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.25 * R); ctx.rotate(-0.25);
  ctx.beginPath(); ctx.roundRect(-0.3 * R, -0.22 * R, 0.6 * R, 0.42 * R, 0.05 * R); boya(ctx, '#6fa8dc', KONTUR, LW * 0.6);
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(-0.22 * R, -0.08 * R, 0.14 * R, 0.12 * R);
  ctx.restore();
};
// kimlik kartı (amblemsiz): fotoğraf kutusu + satırlar + "ALBAY"
function kimlikKarti(ctx, x, y, s, olcek, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(s * olcek, s * olcek);
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-232, -142, 480, 300, 26); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-240, -150, 480, 300, 26); boya(ctx, '#eef2e6', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.roundRect(-240, -150, 480, 300, 26); ctx.clip(); ctx.fillStyle = '#4a6a4a'; ctx.fillRect(-240, -150, 480, 70); ctx.restore(); ctx.beginPath(); ctx.moveTo(-240, -80); ctx.lineTo(240, -80); boya(ctx, null, KONTUR, 6); ctx.beginPath(); ctx.roundRect(-240, -150, 480, 300, 26); boya(ctx, null, KONTUR, 7);
  yaziKonturlu(ctx, 'KİMLİK', 0, -114, 44, '#ffffff', 0);
  ctx.beginPath(); ctx.roundRect(-210, -60, 140, 180, 12); boya(ctx, '#cfd8e0', KONTUR, 5);
  ctx.fillStyle = '#9a958f'; ctx.beginPath(); ctx.arc(-140, 0, 36, Math.PI, 0); ctx.fill();
  daire(ctx, -140, 10, 32, '#dcab88', 4); ctx.fillStyle = '#8e8984'; ctx.fillRect(-160, 22, 40, 8);
  ctx.beginPath(); ctx.roundRect(-196, 60, 112, 60, 20); boya(ctx, '#6a5a48', KONTUR, 4);
  ctx.fillStyle = rgba(KONTUR, 0.35); for (const [yy, ww] of [[-40, 230], [-10, 190], [20, 210]]) { ctx.beginPath(); ctx.roundRect(-40, yy, ww, 14, 7); ctx.fill(); }
  yaziKonturlu(ctx, 'ALBAY', 70, 86, 64, '#3e5a3e', 0);
  ctx.restore();
}
const kimlikEl = (ctx, el, R) => kimlikKarti(ctx, el[0], el[1] - 0.45 * R, R / 420, 1, -6);
// su şişesi (etiketsiz, mavi kapaklı)
const suSiseEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(-0.15);
  ctx.beginPath(); ctx.roundRect(-0.2 * R, -1.1 * R, 0.4 * R, 1.25 * R, 0.1 * R); boya(ctx, 'rgba(190,225,245,0.9)', KONTUR, LW * 0.6);
  ctx.fillStyle = 'rgba(120,180,220,0.5)'; ctx.fillRect(-0.17 * R, -0.55 * R, 0.34 * R, 0.66 * R);
  ctx.beginPath(); ctx.roundRect(-0.1 * R, -1.3 * R, 0.2 * R, 0.22 * R, 0.04 * R); boya(ctx, '#3e7ab0', KONTUR, LW * 0.5);
  ctx.restore();
};
// uyarı üçgeni (!)
function uyariUcgen(ctx, x, y, s, olcek) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * olcek, s * olcek);
  ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(86, 66); ctx.lineTo(-86, 66); ctx.closePath(); ctx.lineJoin = 'round'; boya(ctx, '#f2c14e', KONTUR, 8);
  yaziKonturlu(ctx, '!', 0, 18, 96, KONTUR, 0);
  ctx.restore();
}
// dilekçe kâğıdı simgesi
function dilekceKagit(ctx, x, y, s, olcek, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(s * olcek, s * olcek);
  ctx.beginPath(); ctx.moveTo(-90, -120); ctx.lineTo(60, -120); ctx.lineTo(90, -90); ctx.lineTo(90, 120); ctx.lineTo(-90, 120); ctx.closePath(); boya(ctx, '#ffffff', KONTUR, 7);
  ctx.fillStyle = rgba(KONTUR, 0.35); for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.roundRect(-64, -76 + k * 30, k === 5 ? 70 : 128, 10, 5); ctx.fill(); }
  ctx.strokeStyle = '#3e6fb0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(20, 104); ctx.bezierCurveTo(40, 80, 50, 120, 70, 96); ctx.stroke();
  ctx.restore();
}
// "sus" işareti için ağız önünde işaret parmağı (kol programıyla birlikte kullanılır)
// saat kartı (gece 01:30)
function saatKarti(ctx, x, y, metin, olcek) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.beginPath(); ctx.roundRect(-150, -60, 300, 120, 24); boya(ctx, '#1e2448', KONTUR, 7);
  ctx.fillStyle = '#7ef0a8'; ctx.font = `800 70px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(metin, 18, 6);
  hilal(ctx, -112, 0, 26, 1);
  ctx.restore();
}
// kalp atışı (panik): yumuşak büyüyüp küçülen kalp
function panikKalp(ctx, x, y, t, olcek) {
  if (olcek <= 0.01) return;
  const at = 1 + 0.08 * Math.max(0, Math.sin(t * 7));
  kalp(ctx, x, y, 64 * olcek * at, 1, 0, '#e5383b');
}

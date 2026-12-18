// BİN ALTIN — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// altın torbası (kese); acik: ağzı açık, parilti 0..1 yumuşak ışıma
function torba(ctx, x, y, s, acik = false, parilti = 0) {
  if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (parilti > 0.01) { const g = ctx.createRadialGradient(0, -60, 10, 0, -60, 260); g.addColorStop(0, `rgba(255,214,110,${0.4 * parilti})`); g.addColorStop(1, 'rgba(255,214,110,0)'); ctx.fillStyle = g; ctx.fillRect(-260, -320, 520, 520); }
  ctx.beginPath(); ctx.moveTo(-80, 0); ctx.quadraticCurveTo(-120, -90, -50, -140); ctx.lineTo(50, -140); ctx.quadraticCurveTo(120, -90, 80, 0); ctx.quadraticCurveTo(0, 20, -80, 0); ctx.closePath(); boya(ctx, '#8a5a3a', KONTUR, 6);
  if (acik) { ctx.beginPath(); ctx.ellipse(0, -150, 62, 22, 0, 0, Math.PI * 2); boya(ctx, '#6a4028', KONTUR, 5); for (const [dx, dy] of [[-30, -156], [0, -164], [28, -154], [-10, -148], [16, -146]]) daire(ctx, dx, dy, 16, '#f2c14e', 4); }
  else { ctx.beginPath(); ctx.moveTo(-50, -140); ctx.lineTo(-34, -176); ctx.lineTo(34, -176); ctx.lineTo(50, -140); ctx.closePath(); boya(ctx, '#7a4e32', KONTUR, 5); tup(ctx, [[-46, -144], [46, -144]], 9, '#c9a23a'); }
  ctx.restore();
}
const torbaEl = (acik = false, parilti = 0) => (ctx, el, R) => torba(ctx, el[0], el[1] + 0.85 * R, R / 120, acik, parilti);
// altın yığını
function altinYigini(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const r = rastgele(21); for (let i = 0; i < 26; i++) { const row = Math.floor(Math.sqrt(i * 2)); daire(ctx, -110 + r() * 220 * (1 - row * 0.15), -row * 26 - r() * 10, 22, i % 3 ? '#f2c14e' : '#e0a830', 4); }
  ctx.restore();
}
// katır (sırtında çeyiz sandığı)
function katir(ctx, x, y, s, t, faz = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const a = Math.sin(t * 4 + faz) * 0.25;
  for (const [dx, sg] of [[-70, 1], [-40, -1], [70, -1], [100, 1]]) tup(ctx, [[dx, -130], [dx + sg * a * 40, 0]], 22, '#7a6a5e');
  ctx.beginPath(); ctx.ellipse(10, -170, 130, 70, 0, 0, Math.PI * 2); boya(ctx, '#8a7a6e', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(110, -200); ctx.lineTo(170, -290); ctx.lineTo(220, -260); ctx.lineTo(160, -170); ctx.closePath(); boya(ctx, '#8a7a6e', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(205, -265, 46, 30, 0.5, 0, Math.PI * 2); boya(ctx, '#8a7a6e', KONTUR, 6);
  for (const dx of [-8, 14]) { ctx.beginPath(); ctx.ellipse(175 + dx, -320, 10, 34, 0.2, 0, Math.PI * 2); boya(ctx, '#7a6a5e', KONTUR, 4); }
  daire(ctx, 210, -275, 5, KONTUR, 0);
  tup(ctx, [[-120, -180], [-150, -100]], 10, '#5a4a40');
  ctx.restore();
  sandik(ctx, x + 10 * s, y - 225 * s, 0.55 * s, '#8a5a34');
}
// ev simgesi (düşünce bulutunda)
function evIkon(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-60, -50, 120, 90); boya(ctx, '#f2e6cc', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-76, -46); ctx.lineTo(0, -110); ctx.lineTo(76, -46); ctx.closePath(); boya(ctx, '#c0644e', KONTUR, 5);
  ctx.beginPath(); ctx.rect(-16, 0, 32, 40); boya(ctx, '#8a5a3a', KONTUR, 4);
  ctx.restore();
}
// yüzük simgesi
function yuzukIkon(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(0, 20, 50, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 20, 50, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-22, -36); ctx.lineTo(0, -64); ctx.lineTo(22, -36); ctx.lineTo(0, -20); ctx.closePath(); boya(ctx, '#bfe8f6', KONTUR, 5);
  ctx.restore();
}

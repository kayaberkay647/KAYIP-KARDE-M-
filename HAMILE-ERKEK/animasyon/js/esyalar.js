// HAMİLE ERKEK — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// gebelik testi çubuğu: pencerede çizgiler (cizgi 0..2), alt ucu (x, y)
function testCubugu(ctx, x, y, s, cizgi = 2, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-22, -230, 44, 230, 20); boya(ctx, '#ffffff', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(-22, -230, 44, 70, [20, 20, 6, 6]); boya(ctx, '#8fc8e8', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(-12, -140, 24, 60, 6); boya(ctx, '#f4f4f4', KONTUR, 4);
  ctx.fillStyle = '#d9534f'; for (let k = 0; k < cizgi; k++) ctx.fillRect(-10, -128 + k * 24, 20, 8);
  ctx.restore();
}
// testin durduğu küçük bardak
function testBardak(ctx, x, zemin, s) {
  ctx.save(); ctx.translate(x, zemin); ctx.scale(s, s);
  testCubugu(ctx, 0, -40, 1, 0, 0.08);
  ctx.beginPath(); ctx.moveTo(-50, -110); ctx.lineTo(50, -110); ctx.lineTo(40, 0); ctx.lineTo(-40, 0); ctx.closePath(); boya(ctx, 'rgba(200,230,240,0.85)', KONTUR, 5);
  ctx.restore();
}
// ölçü oku: "1,5 METRE"
function olcuOku(ctx, x0, x1, y, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = KONTUR; ctx.fillStyle = KONTUR; ctx.lineWidth = 7; ctx.setLineDash([22, 16]);
  ctx.beginPath(); ctx.moveTo(x0 + 30, y); ctx.lineTo(x1 - 30, y); ctx.stroke(); ctx.setLineDash([]);
  for (const [x, sg] of [[x0, 1], [x1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sg * 44, y - 24); ctx.lineTo(x + sg * 44, y + 24); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x, y - 40); ctx.lineTo(x, y + 40); ctx.stroke(); }
  yaziKonturlu(ctx, '1,5 METRE', (x0 + x1) / 2, y - 40, 62, '#ffd23f', 9);
  ctx.restore();
}
// nişangâh (hedef): yavaşça daralan halkalar
function nisangah(ctx, x, y, r, alfa, kilit = 0) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  const renk = kilit > 0.5 ? '#5fb84a' : '#e5383b';
  for (const [rr, lw] of [[r, 9], [r * 0.55, 7]]) { ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = lw + 6; ctx.stroke(); ctx.strokeStyle = renk; ctx.lineWidth = lw; ctx.stroke(); }
  for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(k * Math.PI / 2); ctx.beginPath(); ctx.moveTo(r * 0.7, 0); ctx.lineTo(r * 1.25, 0); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = renk; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
// etiketsiz şişe: kahverengi cam, renkli etiket (yazı/logo yok); (x, y) dip ortası
function sise(ctx, x, y, s, etiket, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-34, -120); ctx.quadraticCurveTo(-34, -150, -14, -170); ctx.lineTo(-14, -215); ctx.lineTo(14, -215); ctx.lineTo(14, -170); ctx.quadraticCurveTo(34, -150, 34, -120); ctx.lineTo(34, 0); ctx.closePath(); boya(ctx, '#7a4a22', KONTUR, 5);
  ctx.beginPath(); ctx.rect(-34, -100, 68, 64); boya(ctx, etiket, KONTUR, 4);
  daire(ctx, 0, -68, 14, 'rgba(255,255,255,0.55)', 0);
  ctx.beginPath(); ctx.rect(-16, -228, 32, 16); boya(ctx, '#d0b040', KONTUR, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-26, -130, 8, 100);
  ctx.restore();
}
const KIRMIZI = '#d9393f', SARI = '#f2c63a';
const siseEl = renk => (ctx, el, R) => sise(ctx, el[0], el[1] + 0.25 * R, R / 120, renk, 0.15);
// file poşet: içinde iki şişe
const posetEl = renk => (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]); ctx.scale(R / 100, R / 100);
  sise(ctx, -18, 130, 0.55, renk, -0.12); sise(ctx, 20, 130, 0.55, renk, 0.12);
  ctx.beginPath(); ctx.moveTo(-60, 40); ctx.lineTo(60, 40); ctx.lineTo(70, 190); ctx.lineTo(-70, 190); ctx.closePath(); boya(ctx, 'rgba(250,250,250,0.85)', KONTUR, 5);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, 40); ctx.quadraticCurveTo(0, -30, 40, 40); ctx.stroke();
  ctx.restore();
};
// meyveler
function erik(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 44, 48, 0, 0, Math.PI * 2); boya(ctx, '#7a3e8a', KONTUR, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-14, -16, 10, 16, -0.4, 0, Math.PI * 2); ctx.fill();
  tup(ctx, [[0, -46], [6, -66]], 6, '#6a4a30'); ctx.beginPath(); ctx.ellipse(24, -62, 20, 9, -0.4, 0, Math.PI * 2); boya(ctx, '#6aa056', KONTUR, 4);
  ctx.restore();
}
function karpuz(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-80, -10); ctx.arc(0, -10, 80, 0, Math.PI); ctx.closePath(); boya(ctx, '#4e8a3e', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-68, -10); ctx.arc(0, -10, 68, 0, Math.PI); ctx.closePath(); boya(ctx, '#e8505a', null, 0);
  ctx.fillStyle = KONTUR; for (const [dx, dy] of [[-30, 12], [0, 26], [30, 12], [-12, 40], [14, 42]]) { ctx.beginPath(); ctx.ellipse(dx, dy, 5, 8, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function kiraz(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#6a4a30'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-6, -50, 6, -70); ctx.moveTo(22, 4); ctx.quadraticCurveTo(14, -40, 6, -70); ctx.stroke();
  daire(ctx, -24, 10, 24, '#c8283a', 5); daire(ctx, 24, 14, 24, '#c8283a', 5);
  ctx.restore();
}
// göbek (hamile karın): tişörtün/hırkanın üstüne, kollardan önce çizilir (p.onKol)
const gobek = (renk, isik, s = 1) => (ctx, R) => {
  ctx.beginPath(); ctx.ellipse(0.03 * R, 2.42 * R, 1.32 * R * s, 1.08 * R * s, 0, 0, Math.PI * 2); boya(ctx, renk, KONTUR, LW);
  ctx.fillStyle = isik; ctx.beginPath(); ctx.ellipse(-0.45 * R * s, 2.05 * R, 0.42 * R * s, 0.26 * R * s, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.beginPath(); ctx.ellipse(0.55 * R * s, 2.65 * R, 0.6 * R * s, 0.7 * R * s, 0.3, 0, Math.PI * 2); ctx.fill();
};
// yavaş düşen konfeti (sakin)
function konfeti(ctx, t, t0, alfa = 1) {
  if (t < t0) return;
  const r = rastgele(7), renk = ['#ffd23f', '#e5383b', '#5fb84a', '#8fd3f4', '#f27a9b'];
  ctx.save(); ctx.globalAlpha = alfa;
  for (let i = 0; i < 26; i++) {
    const x = r() * W, h = r(), y = ((t - t0) * (120 + 80 * h) + r() * 400) - 120;
    ctx.save(); ctx.translate(x + Math.sin(t * 2 + i) * 30, y); ctx.rotate(t * (1 + h) + i);
    ctx.fillStyle = renk[i % 5]; ctx.fillRect(-12, -6, 24, 12); ctx.restore();
  }
  ctx.restore();
}
// bakış çizgisi: gözden göbeğe çarpan noktalı çizgi
function bakisCizgisi(ctx, a, b, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.setLineDash([4, 22]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = KONTUR; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 9; ctx.stroke(); ctx.restore();
}

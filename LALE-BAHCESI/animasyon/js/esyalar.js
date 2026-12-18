// LALE BAHÇESİ — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// çuval (ağzı bağlı)
function cuval(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-70, 90); ctx.quadraticCurveTo(-100, 0, -50, -70); ctx.lineTo(50, -70); ctx.quadraticCurveTo(100, 0, 70, 90); ctx.quadraticCurveTo(0, 110, -70, 90); ctx.closePath();
  boya(ctx, '#c8a46a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-50, -70); ctx.lineTo(-30, -100); ctx.lineTo(30, -100); ctx.lineTo(50, -70); ctx.closePath(); boya(ctx, '#b8945a', KONTUR, 5);
  tup(ctx, [[-44, -74], [44, -74]], 10, '#8a5a3a');
  ctx.strokeStyle = rgba('#8a6a3a', 0.6); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-20, -40); ctx.lineTo(-10, 60); ctx.moveTo(30, -30); ctx.lineTo(24, 50); ctx.stroke();
  ctx.restore();
}
// sırtta çuval (kişinin arkasında, omuz üstünde)
function sirtCuvali(ctx, p, yon = 1) { cuval(ctx, p.x - yon * 1.05 * p.R, p.y + 0.35 * p.R, p.R / 82, -0.45 * yon); }
// el feneri (kandil) elde
const fenerEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] + 0.1 * R);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.arc(0, 0, 0.16 * R, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-0.2 * R, 0.05 * R, 0.4 * R, 0.5 * R, 0.06 * R); boya(ctx, '#f6d68a', KONTUR, LW * 0.6);
  const g = ctx.createRadialGradient(0, 0.3 * R, 5, 0, 0.3 * R, 1.6 * R); g.addColorStop(0, 'rgba(255,220,140,0.35)'); g.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = g; ctx.fillRect(-1.6 * R, -1.3 * R, 3.2 * R, 3.2 * R);
  ctx.restore();
};
// kürek elde (sap çapraz, ağız aşağıda)
const kurekEl = (aci) => (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(aci);
  tup(ctx, [[0, -0.9 * R], [0, 1.9 * R]], 0.1 * R, '#9a6a3a');
  ctx.beginPath(); ctx.moveTo(-0.28 * R, 1.9 * R); ctx.lineTo(0.28 * R, 1.9 * R); ctx.lineTo(0.22 * R, 2.5 * R); ctx.quadraticCurveTo(0, 2.65 * R, -0.22 * R, 2.5 * R); ctx.closePath(); boya(ctx, '#9aa0aa', KONTUR, LW * 0.6);
  ctx.restore();
};
// dost simgeleri (düşünce bulutu içi): küçük yüzler
function dostYuzleri(ctx, n, s = 1, renkler = ['#e6b08a', '#efc2a0', '#d9a07a', '#c8946e', '#f0c8a4']) {
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 62 * s, y = (i % 2) * 20 * s;
    daire(ctx, x, y, 26 * s, renkler[i % renkler.length], 4); daire(ctx, x - 8 * s, y - 4 * s, 3.5 * s, KONTUR, 0); daire(ctx, x + 8 * s, y - 4 * s, 3.5 * s, KONTUR, 0);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y + 6 * s, 9 * s, 0.3, Math.PI - 0.3); ctx.stroke();
  }
}
// gömülü çuval + kalp (sır)
function gomuluCuval(ctx, x, y, s, t) {
  cuval(ctx, x, y, s, 0);
  kalp(ctx, x, y + 10 * s, 34 * s, 1, 0, '#e8607a');
}
// şadırvan musluğu suyu (ince, yavaş)
function suAkisi(ctx, x, y, t) {
  ctx.strokeStyle = 'rgba(140,200,240,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const u = (t * 1.4 + k / 3) % 1; ctx.beginPath(); ctx.moveTo(x, y + u * 60); ctx.lineTo(x, y + u * 60 + 16); ctx.stroke(); }
}

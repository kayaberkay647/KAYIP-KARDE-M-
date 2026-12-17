// İKİ YÜZLÜLER — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// iki yüzlü maske: sol yarı gülen (sarı), sağ yarı asık (mor)
function ikiYuzMaske(ctx, x, y, s, alfa = 1, aci = 0) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(s, s);
  const yol = () => { ctx.beginPath(); ctx.moveTo(0, -80); ctx.bezierCurveTo(70, -80, 72, 10, 50, 50); ctx.quadraticCurveTo(25, 90, 0, 90); ctx.quadraticCurveTo(-25, 90, -50, 50); ctx.bezierCurveTo(-72, 10, -70, -80, 0, -80); ctx.closePath(); };
  ctx.save(); yol(); ctx.clip(); ctx.fillStyle = '#f2c84a'; ctx.fillRect(-90, -90, 90, 190); ctx.fillStyle = '#8a6ab8'; ctx.fillRect(0, -90, 90, 190); ctx.restore();
  yol(); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(0, 90); ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = KONTUR;
  ctx.beginPath(); ctx.ellipse(-26, -18, 12, 8, 0, Math.PI, 0); ctx.fill();          // gülen göz
  ctx.beginPath(); ctx.ellipse(26, -18, 12, 8, 0, 0, Math.PI); ctx.fill();           // asık göz
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-18, 22, 20, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); // gülümseme (sol)
  ctx.beginPath(); ctx.arc(20, 52, 20, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke();  // asık ağız (sağ)
  ctx.restore();
}
// engelleme ekranı (genel, markasız): 3 akraba satırı; zamanı gelince "ENGELLENDİ"
function engelEkrani(ctx, x, y, w, h, olcek, zamanlar, t) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.beginPath(); ctx.roundRect(-w / 2 - 24, -h / 2 - 50, w + 48, h + 100, 50); boya(ctx, '#26262e', KONTUR, 8);
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); boya(ctx, '#f6f4f0', null, 0);
  ctx.fillStyle = '#3e6fb0'; ctx.fillRect(-w / 2, -h / 2, w, 110);
  yaziKonturlu(ctx, 'ARKADAŞLAR', 0, -h / 2 + 56, 48, '#ffffff', 0);
  const renk = [['#5fa05a', '#3a2418'], ['#b0703a', '#4a4440'], ['#c9556a', '#8a5aa6']];
  for (let k = 0; k < 3; k++) {
    const ry = -h / 2 + 200 + k * 175, e = belir(t, zamanlar[k], 0.3);
    ctx.fillStyle = '#e4e0d8'; ctx.fillRect(-w / 2 + 20, ry + 78, w - 40, 4);
    daire(ctx, -w / 2 + 80, ry, 52, renk[k][0], 5); daire(ctx, -w / 2 + 80, ry - 16, 26, '#e6b08a', 4);
    ctx.fillStyle = '#c8c2b8'; ctx.beginPath(); ctx.roundRect(-w / 2 + 150, ry - 30, 170, 24, 12); ctx.fill(); ctx.beginPath(); ctx.roundRect(-w / 2 + 150, ry + 8, 110, 20, 10); ctx.fill();
    const bx = w / 2 - 120;
    ctx.beginPath(); ctx.roundRect(bx - 95, ry - 34, 190, 68, 34); boya(ctx, e > 0.5 ? '#d84a4a' : '#e8e4dc', KONTUR, 4);
    yaziKonturlu(ctx, e > 0.5 ? 'ENGELLENDİ' : 'ENGELLE', bx, ry + 2, e > 0.5 ? 28 : 32, e > 0.5 ? '#ffffff' : '#6a645c', 0);
    if (e > 0.01) { ctx.save(); ctx.globalAlpha = e; yasakIsareti(ctx, -w / 2 + 80, ry, 60, 1, 0.9); ctx.restore(); }
  }
  ctx.restore();
}

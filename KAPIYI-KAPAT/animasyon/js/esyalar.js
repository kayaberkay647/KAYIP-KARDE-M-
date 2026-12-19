// KAPIYI KAPAT — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// aile fotoğrafı: çerçevede üç gülen yüz (anne, baba, oğul küçükken)
function aileFoto(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-110, -80, 220, 160); boya(ctx, '#c8a060', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-94, -64, 188, 128); boya(ctx, '#bfe0f0', KONTUR, 3);
  ctx.fillStyle = '#9ccc7a'; ctx.fillRect(-94, 30, 188, 34);
  for (const [fx, fy, r, ten, sac] of [[-50, -4, 24, '#e0aa86', '#3a2e28'], [50, -4, 24, '#f0c4a0', '#9a7ab0'], [0, 14, 18, '#ecb994', '#6a4a34']]) {
    ctx.beginPath(); ctx.ellipse(fx, fy + r + 20, r * 1.1, r, 0, Math.PI, 0); ctx.fillStyle = sac === '#9a7ab0' ? '#c8707a' : fx < 0 ? '#5a7a4a' : '#3a8a8a'; ctx.fill();
    daire(ctx, fx, fy, r, ten, 3);
    ctx.beginPath(); ctx.arc(fx, fy - 4, r + 2, Math.PI * 1.05, Math.PI * 1.95); ctx.lineWidth = 8; ctx.strokeStyle = sac; ctx.stroke();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(fx, fy + 4, r * 0.35, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    daire(ctx, fx - r * 0.3, fy - 3, 2.5, KONTUR, 0); daire(ctx, fx + r * 0.3, fy - 3, 2.5, KONTUR, 0);
  }
  ctx.restore();
}
const fotoEl = (ctx, el, R) => aileFoto(ctx, el[0] + 0.05 * R, el[1] - 0.35 * R, R / 150, 0.05);
// kulaklık: başın üstünde bant + iki kulaklık; kay 0..1 → sağ kulaklık kulaktan kayar
function kulaklik(ctx, p, t, kay = 0) {
  const [x, y] = kafaMerkezi(p), R = p.R;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece((p.egim || 0) + (p.basEgim || 0)));
  ctx.lineCap = 'round';
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.2 * R + 2 * LW; ctx.beginPath(); ctx.arc(0, -0.05 * R, 1.06 * R, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.strokeStyle = '#2a2a34'; ctx.lineWidth = 0.2 * R; ctx.stroke();
  for (const s of [-1, 1]) {
    const k = s > 0 ? kay : 0, cx = s * (1.02 + 0.3 * k) * R, cy = (0.05 - 0.5 * k) * R;
    ctx.beginPath(); ctx.ellipse(cx, cy, 0.22 * R, 0.36 * R, s * 0.08, 0, Math.PI * 2); boya(ctx, '#2a2a34', KONTUR, LW);
    ctx.beginPath(); ctx.ellipse(cx + s * 0.06 * R, cy, 0.1 * R, 0.2 * R, 0, 0, Math.PI * 2); ctx.fillStyle = `rgba(90,200,220,${0.6 + 0.3 * Math.sin(t * 2)})`; ctx.fill();
  }
  ctx.restore();
}
// sırt çantası (gövdenin arkasında: kenarları omuzların yanından görünür) — insanCiz'den önce
function sirtCantasi(ctx, p) {
  const R = p.R;
  ctx.beginPath(); ctx.roundRect(p.x - 1.25 * R, p.y + 0.1 * R, 2.5 * R, 2.6 * R, 0.4 * R); boya(ctx, '#e0a040', KONTUR, LW);
}
const cantaAski = (ctx, el, R) => { tup(ctx, [[el[0], el[1]], [el[0] - 0.15 * R, el[1] - 1.2 * R]], 0.18 * R, '#c08830'); };
// futbol topu (kol altında)
function futbolTopu(ctx, x, y, r) {
  daire(ctx, x, y, r, '#ffffff', LW);
  ctx.fillStyle = KONTUR;
  const bes = (cx, cy, rr) => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); };
  bes(x, y, r * 0.3); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; bes(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, r * 0.16); }
}
const topEl = (ctx, el, R) => futbolTopu(ctx, el[0] + 0.15 * R, el[1] - 0.35 * R, 0.5 * R);
const kasikEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(-0.5);
  tup(ctx, [[0, 0], [0, -0.75 * R]], 0.07 * R, '#c9ccd2');
  ctx.beginPath(); ctx.ellipse(0, -0.9 * R, 0.13 * R, 0.17 * R, 0, 0, Math.PI * 2); boya(ctx, '#d8dce2', KONTUR, LW * 0.5);
  ctx.restore();
};
// soru işaretleri: kişinin çevresinde yavaşça beliren / süzülen
function soruYagmuru(ctx, x, y, t, t0, alfa = 1, n = 6, yay = 260) {
  if (t < t0) return;
  for (let k = 0; k < n; k++) {
    const a = belir(t, t0 + k * 0.16) * alfa, ang = -Math.PI / 2 + (k - (n - 1) / 2) * 0.42, r = yay + (k % 2) * 60;
    const px = x + Math.cos(ang) * r, py = y + Math.sin(ang) * r * 0.75 + 8 * Math.sin(t * 1.5 + k);
    sfxYazi(ctx, '?', px, py, 84 - (k % 3) * 10, (k - 2.5) * 8, Math.min(1, a), ['#f6d04a', '#8ad0f0', '#f08a7a'][k % 3]);
  }
}
// kırık kalp (küçük): kalp + zikzak çatlak
function kirikKalp(ctx, x, y, s, olcek) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  kalp(ctx, 0, 0, s, 1, 0, '#e5383b');
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-2, -s * 0.5); ctx.lineTo(8, -s * 0.25); ctx.lineTo(-6, 0); ctx.lineTo(4, s * 0.3); ctx.stroke();
  ctx.restore();
}

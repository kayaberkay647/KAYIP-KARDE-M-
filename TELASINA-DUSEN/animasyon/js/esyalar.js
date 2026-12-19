// TELAŞINA DÜŞEN — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// dert kâğıdı: katlanmış küçük not, üstünde dalgalı karalama satırları
function notKagit(ctx, x, y, s, aci = 0, alfa = 1, vurgu = 0) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  if (vurgu > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 120); g.addColorStop(0, `rgba(255,220,120,${0.55 * vurgu})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(-120, -120, 240, 240); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-50, -36); ctx.lineTo(30, -36); ctx.lineTo(50, -16); ctx.lineTo(50, 36); ctx.lineTo(-50, 36); ctx.closePath();
  boya(ctx, vurgu > 0.5 ? '#fff4cc' : '#f8f4ea', KONTUR, 4.5);
  ctx.beginPath(); ctx.moveTo(30, -36); ctx.lineTo(30, -16); ctx.lineTo(50, -16); ctx.closePath(); boya(ctx, '#ddd6c6', KONTUR, 3.5);
  ctx.strokeStyle = '#5a6a8a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const yy = -16 + k * 17, L = k === 2 ? 46 : 70; ctx.beginPath(); ctx.moveTo(-36, yy); for (let i = 1; i <= 6; i++) ctx.lineTo(-36 + i * L / 6, yy + (i % 2 ? -4 : 4)); ctx.stroke(); }
  ctx.restore();
}
// dert bulutu: yumuşak gri bulut, içinde düğümlü karalama (yavaşça salınır)
function dertBulutu(ctx, x, y, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y + 5 * Math.sin(t * 1.3)); ctx.scale(s, s);
  daireKumesi(ctx, [[-70, 10, 48], [-20, -18, 60], [40, -8, 54], [78, 18, 40], [0, 26, 52]], '#a6aebe', 6);
  ctx.strokeStyle = '#5a6274'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 6 + t * 0.6, rr = 14 + 10 * Math.sin(i * 0.7); const px = -30 + i * 1.6 + Math.cos(a) * rr, py = 6 + Math.sin(a) * rr * 0.7; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
  ctx.restore();
}
// telefon (elde, ekranı bize dönük) — kanca
const telBize = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.3 * R); ctx.rotate(0.12);
  ctx.beginPath(); ctx.roundRect(-0.3 * R, -0.55 * R, 0.6 * R, 1.0 * R, 0.1 * R); boya(ctx, '#2a2a30', KONTUR, LW * 0.7);
  ctx.fillStyle = '#cfe2f6'; ctx.fillRect(-0.24 * R, -0.47 * R, 0.48 * R, 0.84 * R);
  ctx.fillStyle = '#7a8ab0'; for (let k = 0; k < 4; k++) ctx.fillRect(-0.18 * R, -0.36 * R + k * 0.16 * R, (k === 3 ? 0.2 : 0.36) * R, 0.05 * R);
  ctx.restore();
};
// ses dalgaları: (x0,y0)'dan (x1,y1)'e doğru akan yaylar
function sesDalgasi(ctx, x0, y0, x1, y1, t, alfa = 1, renk = '#ffffff') {
  if (alfa <= 0.01) return;
  const a = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0);
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const u = ((t * 0.6 + k / 4) % 1), r = 40 + u * (d - 40);
    ctx.globalAlpha = alfa * Math.sin(u * Math.PI); ctx.strokeStyle = KONTUR; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, r, -0.35, 0.35); ctx.stroke();
    ctx.strokeStyle = renk; ctx.lineWidth = 6; ctx.stroke();
  }
  ctx.restore();
}
// kâğıt uçak
// küçük insan (yerkürenin üstünde): normal doğrultusunda durur; kol 0..1 kaldırır; kağıt elinde
function miniInsan(ctx, x, y, aci, s, d, t, kol = 0, kagit = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  const sal = Math.sin(t * 1.4 + d.faz) * 2;
  // bacaklar
  for (const k of [-1, 1]) tup(ctx, [[k * 12, -40], [k * 13, -4]], 16, d.alt || '#3a3e4c');
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 15, -2, 13, 7, 0, 0, Math.PI * 2); boya(ctx, '#2a2226', KONTUR, 3); }
  // gövde
  if (d.kadin) { ctx.beginPath(); ctx.moveTo(-26, -48); ctx.lineTo(26, -48); ctx.lineTo(32, -10); ctx.lineTo(-32, -10); ctx.closePath(); boya(ctx, d.ust, KONTUR, 4); ctx.beginPath(); ctx.roundRect(-24, -100, 48, 58, 18); boya(ctx, d.ust, KONTUR, 4); }
  else { ctx.beginPath(); ctx.roundRect(-25, -100, 50, 66, 18); boya(ctx, d.ust, KONTUR, 4); }
  // kollar: sol aşağıda, sağ kalkar (kağıt atma)
  const omz = [22, -90], el = [kar(30, 44, kol), kar(-50, -150, kol)];
  tup(ctx, [[-22, -90], [-30, -52]], 13, d.ust); daire(ctx, -30, -50, 8, d.ten, 3);
  tup(ctx, [omz, el], 13, d.ust); daire(ctx, el[0], el[1], 8, d.ten, 3);
  if (kagit) notKagit(ctx, el[0] + 4, el[1] - 18, 0.32, 0.2);
  // baş
  ctx.save(); ctx.translate(0, -126); ctx.rotate(derece(sal));
  if (d.basortu) { ctx.beginPath(); ctx.ellipse(0, 4, 30, 34, 0, 0, Math.PI * 2); boya(ctx, d.sac, KONTUR, 4); }
  if (d.kadin && !d.basortu) { ctx.beginPath(); ctx.ellipse(0, 8, 27, 32, 0, 0, Math.PI * 2); boya(ctx, d.sac, KONTUR, 4); }
  ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); boya(ctx, d.ten, KONTUR, 4);
  if (!d.basortu) { ctx.beginPath(); ctx.arc(0, -4, 23, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(18, -10); ctx.quadraticCurveTo(0, -18, -18, -10); ctx.closePath(); boya(ctx, d.sac, KONTUR, 3); }
  daire(ctx, -8, 2, 3, KONTUR, 0); daire(ctx, 8, 2, 3, KONTUR, 0);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 9, 6, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  ctx.restore();
  ctx.restore();
}
// defter yazısı: satırlar soldan sağa açılır; döndürür: kalemin ucu [x, y] (yerel → dünya)
const DFT_SATIR = ['Telaşınıza', 'düşen', 'var mı?'];
function defterYazi(ctx, u, alti = 0) {
  ctx.save(); ctx.translate(DFT.x, DFT.y); ctx.rotate(DFT.aci);
  ctx.font = `700 118px ${YAZI_TIPI}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const x0 = -DFT.w / 2 + 130, ys = [-DFT.h / 2 + 274, -DFT.h / 2 + 392, -DFT.h / 2 + 510];
  const gen = DFT_SATIR.map(s => ctx.measureText(s).width), top = gen.reduce((a, b) => a + b, 0);
  let kalan = u * top, uc = [x0, ys[0]];
  DFT_SATIR.forEach((s, i) => {
    const g = Math.max(0, Math.min(gen[i], kalan)); kalan -= gen[i];
    if (g <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - 10, ys[i] - 130, g + 10, 170); ctx.clip();
    ctx.fillStyle = '#2e4a8a'; ctx.fillText(s, x0, ys[i]); ctx.restore();
    uc = [x0 + g, ys[i] - 30];
  });
  if (alti > 0.01) {                                   // son satırın altı: dalgalı çizgi
    ctx.strokeStyle = '#c0644e'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath();
    const L = gen[2] * alti; for (let i = 0; i <= 20; i++) { const x = x0 + L * i / 20, y = ys[2] + 34 + 6 * Math.sin(i * 1.3); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); if (alti < 1) uc = [x0 + L, ys[2] + 34];
  }
  ctx.restore();
  const c = Math.cos(DFT.aci), s = Math.sin(DFT.aci);
  return [DFT.x + uc[0] * c - uc[1] * s, DFT.y + uc[0] * s + uc[1] * c];
}
// yazan el (yukarıdan): sağ alttan gelen kol, kalemi tutan yumruk; uç = kalemin ucu
function yazanEl(ctx, uc, K, t, kalk = 0) {
  const R = 250, [ux, uy] = [uc[0], uc[1] - kalk * 40], ex = ux + 92, ey = uy + 112;
  tup(ctx, [[ex + 420, ey + 1000], [ex + 40, ey + 90]], 0.56 * R, K.ust.renk);
  ctx.lineCap = 'butt'; ctx.strokeStyle = K.ust.isik; ctx.lineWidth = 0.56 * R;
  ctx.beginPath(); ctx.moveTo(ex + 62, ey + 140); ctx.lineTo(ex + 48, ey + 108); ctx.stroke();
  // kalem: uçtan sağ-aşağı, elin içinden geçer
  ctx.save(); ctx.translate(ux, uy); ctx.rotate(derece(50));
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, -11); ctx.lineTo(26, 11); ctx.closePath(); boya(ctx, '#f0d8a8', KONTUR, 4);
  daire(ctx, 3, 0, 5, '#2e4a8a', 0);
  ctx.beginPath(); ctx.roundRect(26, -12, 230, 24, 6); boya(ctx, '#3a5a9a', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(240, -13, 26, 26, 6); boya(ctx, '#c8ccd4', KONTUR, 4);
  ctx.restore();
  elCiz(ctx, K, R, [ex, ey], 1, 'yumruk', t, derece(-40));
}
// sayılı kalp: baş üstünde süzülür
function sayiKalp(ctx, x, y, s, n, alfa, t) {
  if (alfa <= 0.01) return;
  const yy = y - 6 * Math.sin(t * 1.4 + n);
  kalp(ctx, x, yy, s * (0.85 + 0.15 * Math.min(1, alfa)), Math.min(1, alfa), 0, '#e8607a');
  ctx.save(); ctx.globalAlpha = Math.min(1, alfa); yaziKonturlu(ctx, String(n), x, yy - s * 0.18, s * 0.5, '#ffffff', 4); ctx.restore();
}

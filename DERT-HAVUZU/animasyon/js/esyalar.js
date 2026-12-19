// DERT HAVUZU — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// dert havuzu (yandan/üstten eğik): taş kenarlı büyük yuvarlak havuz; dolu 0..1 kâğıt
function dertHavuzu(ctx, x, y, rx, ry, t, dolu) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 20, x, y, rx * 1.4); g.addColorStop(0, 'rgba(140,190,255,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - rx * 1.4, y - rx * 1.4, rx * 2.8, rx * 2.8); ctx.restore();
  ctx.beginPath(); ctx.ellipse(x, y + ry * 0.9, rx, ry, 0, 0, Math.PI); ctx.lineTo(x - rx, y); boya(ctx, '#8a9ab0', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x - rx, y, rx * 2, ry * 0.9); ctx.fillStyle = '#8a9ab0'; ctx.fill();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - rx, y); ctx.lineTo(x - rx, y + ry * 0.9); ctx.moveTo(x + rx, y); ctx.lineTo(x + rx, y + ry * 0.9); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 5; for (let k = 1; k < 8; k++) { const xx = x - rx + k * rx / 4; ctx.beginPath(); ctx.moveTo(xx, y + 10); ctx.lineTo(xx, y + ry * 0.9 + Math.sqrt(Math.max(0, 1 - Math.pow((xx - x) / rx, 2))) * ry - 6); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); boya(ctx, '#b8c4d4', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y + 4, rx * 0.9, ry * 0.8, 0, 0, Math.PI * 2); ctx.fillStyle = '#4a7aaa'; ctx.fill(); ctx.clip();
  const r = rastgele(41), n = Math.round(60 * dolu);
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2 + t * 0.15, d = Math.sqrt(r()) * 0.85; notKagit(ctx, x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d * 0.8, 0.42, r() * 2 - 1); }
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(x, y + 4, rx * 0.9, ry * 0.8, 0, 0, Math.PI * 2); boya(ctx, null, KONTUR, 5);
}
// havuz üstten: ekranı dolduran yuvarlak su, kâğıtlar yavaşça döner (girdap)
function havuzUstten(ctx, t, secilen = -1, secilenAlfa = 1) {
  ctx.fillStyle = '#20284a'; ctx.fillRect(-700, -900, W + 1400, 4000);
  daire(ctx, 540, 960, 760, '#b8c4d4', 9);
  const g = ctx.createRadialGradient(540, 960, 40, 540, 960, 700); g.addColorStop(0, '#2a4a7a'); g.addColorStop(1, '#4a7aaa');
  ctx.beginPath(); ctx.arc(540, 960, 690, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(540, 960, 690, 0, Math.PI * 2); ctx.clip();
  const r = rastgele(17);
  for (let i = 0; i < 120; i++) {
    const d = 60 + Math.sqrt(r()) * 620, a = r() * Math.PI * 2 + t * (0.5 * 120 / d) * 0.25, s = 0.55 + r() * 0.35, ac = r() * 6;
    if (i === secilen) continue;
    notKagit(ctx, 540 + Math.cos(a) * d, 960 + Math.sin(a) * d, s * (0.7 + d / 1400), ac + t * 0.1);
  }
  ctx.restore();
}
// seçilen kâğıdın havuzdaki yeri (havuzUstten ile aynı dizi)
function havuzKagitYeri(i, t) { const r = rastgele(17); let v; for (let k = 0; k <= i; k++) { const d = 60 + Math.sqrt(r()) * 620, a = r() * Math.PI * 2 + t * (0.5 * 120 / d) * 0.25, s = 0.55 + r() * 0.35, ac = r() * 6; v = [540 + Math.cos(a) * d, 960 + Math.sin(a) * d, s * (0.7 + d / 1400), ac + t * 0.1]; } return v; }
// yukarıdan inen el (kol yeni + çizgi film eli); tip: 'acik' | 'yumruk'
function devEl(ctx, x, y, R, tip, t, K) {
  tup(ctx, [[x, -900], [x, y - 0.5 * R]], 0.56 * R, K.ust.renk);
  ctx.lineCap = 'butt'; ctx.strokeStyle = K.ust.isik; ctx.lineWidth = 0.56 * R; ctx.beginPath(); ctx.moveTo(x, y - 0.62 * R); ctx.lineTo(x, y - 0.48 * R); ctx.stroke();
  elCiz(ctx, K, R, [x, y], -1, tip, t, Math.PI);
}
// telefon (elde, ekranı bize dönük) — kanca
const telBize = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.3 * R); ctx.rotate(0.12);
  ctx.beginPath(); ctx.roundRect(-0.3 * R, -0.55 * R, 0.6 * R, 1.0 * R, 0.1 * R); boya(ctx, '#2a2a30', KONTUR, LW * 0.7);
  ctx.fillStyle = '#cfe2f6'; ctx.fillRect(-0.24 * R, -0.47 * R, 0.48 * R, 0.84 * R);
  ctx.fillStyle = '#7a8ab0'; for (let k = 0; k < 4; k++) ctx.fillRect(-0.18 * R, -0.36 * R + k * 0.16 * R, (k === 3 ? 0.2 : 0.36) * R, 0.05 * R);
  ctx.restore();
};
// alıntı kartı: telefondan yükselen söz kartı (dünya simgesi + satırlar + soru işareti)
function alintiKart(ctx, x, y, s, alfa, t) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, alfa); ctx.translate(x, y + 6 * Math.sin(t * 1.4)); ctx.scale(s * Math.min(1, alfa), s * Math.min(1, alfa));
  ctx.beginPath(); ctx.roundRect(-230, -130, 460, 260, 30); boya(ctx, '#fffaf0', KONTUR, 7);
  dunyaTopu(ctx, -140, -20, 62, t);
  ctx.strokeStyle = '#7a8ab0'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-50, -70 + k * 40); ctx.lineTo(k === 3 ? 90 : 170, -70 + k * 40); ctx.stroke(); }
  yaziKonturlu(ctx, '?', 170, 92, 70, '#e0a040', 6);
  yaziKonturlu(ctx, '“', -190, -80, 70, '#c0644e', 0);
  ctx.restore();
}

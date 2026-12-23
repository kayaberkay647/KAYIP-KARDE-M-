// ÇOCUK VE BALON — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- kırmızı balon (hikâyenin tek canlı rengi)
function balonCiz(ctx, x, y, r, t, aci = 0, el = null, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  const dip = [0, r * 1.2]; ctx.restore();
  const dx = x - Math.sin(aci) * dip[1], dy = y + Math.cos(aci) * dip[1];
  if (el) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = o.ip || '#5a3b28'; ctx.lineWidth = o.ipKal || Math.max(2.4, r * 0.022); const s = Math.sin(t * 1.3) * r * 0.16; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.bezierCurveTo(dx + s, dy + (el[1] - dy) * 0.35, el[0] - s * 1.2, dy + (el[1] - dy) * 0.7, el[0], el[1]); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  if (o.hale) hale(ctx, 0, 0, r * 2.4, '#ffd9a0', o.hale);
  ctx.fillStyle = '#a81f1c'; ctx.beginPath(); ctx.moveTo(-r * 0.09, r * 1.21); ctx.lineTo(0, r * 1.05); ctx.lineTo(r * 0.09, r * 1.21); ctx.closePath(); ctx.fill();
  const yol = () => { ctx.beginPath(); ctx.moveTo(0, r * 1.12); ctx.bezierCurveTo(-r * 0.62, r * 0.86, -r * 1.0, r * 0.34, -r * 0.98, -r * 0.14); ctx.bezierCurveTo(-r * 0.94, -r * 0.74, -r * 0.5, -r * 1.08, 0, -r * 1.08); ctx.bezierCurveTo(r * 0.5, -r * 1.08, r * 0.94, -r * 0.74, r * 0.98, -r * 0.14); ctx.bezierCurveTo(r * 1.0, r * 0.34, r * 0.62, r * 0.86, 0, r * 1.12); ctx.closePath(); };
  yol(); const g = ctx.createRadialGradient(-r * 0.34, -r * 0.42, r * 0.08, 0, 0, r * 1.25); g.addColorStop(0, '#ff8a72'); g.addColorStop(0.3, '#ee4636'); g.addColorStop(0.72, '#d32a26'); g.addColorStop(1, '#9e1a1c'); ctx.fillStyle = g; ctx.fill();
  if (o.kontur !== 0) { ctx.strokeStyle = 'rgba(92,20,18,0.75)'; ctx.lineWidth = Math.max(1.5, r * 0.022); ctx.stroke(); }
  ctx.save(); yol(); ctx.clip(); ctx.strokeStyle = 'rgba(255,196,150,0.42)'; ctx.lineWidth = r * 0.09; ctx.beginPath(); ctx.arc(-r * 0.05, 0, r * 0.88, 0.25, 1.35); ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(255,248,236,0.85)'; ctx.beginPath(); ctx.ellipse(-r * 0.46, -r * 0.52, r * 0.13, r * 0.25, 0.62, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(-r * 0.62, -r * 0.14, r * 0.05, r * 0.08, 0.3, 0, 7); ctx.fill(); ctx.restore();
}
// çember (tahta kasnak) + değnek
function cember(ctx, x, y, r, a, sik = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(sik, 1); ctx.rotate(a); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.strokeStyle = KONTUR; ctx.lineWidth = r * 0.2; ctx.stroke(); ctx.strokeStyle = '#b98347'; ctx.lineWidth = r * 0.12; ctx.stroke(); ctx.strokeStyle = '#8a5c2e'; ctx.lineWidth = r * 0.12; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(0, 0, r, k * 1.047, k * 1.047 + 0.12); ctx.stroke(); } ctx.restore(); }
function golge(ctx, x, y, rx, a = 0.32) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(60,40,24,${a})`); g.addColorStop(0.6, `rgba(60,40,24,${a * 0.7})`); g.addColorStop(1, 'rgba(60,40,24,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); }

// ---------------------------------------------------------------- yandan görünüş (geniş planlarda yürüyen / koşan figür; +x yönüne bakar)
function yanKisi(ctx, K, p, t) {
  const c = K.cocuk || 1, R = p.R, B = R * c, f = p.faz || 0, kos = p.kos || 0, har = p.har === undefined ? 1 : p.har, yon = p.yon || 1;
  const Lu = 1.36 * B, Ll = 1.36 * B, amp = (0.42 + 0.42 * kos) * har, fl = (0.12 + (0.5 + 0.75 * kos) * har);
  const bacak = ph => { const a = amp * Math.sin(ph) + 0.04, k = 0.06 + fl * Math.max(0, Math.cos(ph)); const dz = [Lu * Math.sin(a), Lu * Math.cos(a)], ay = [dz[0] + Ll * Math.sin(a - k), dz[1] + Ll * Math.cos(a - k)]; return { dz, ay, aci: a - k }; };
  const b1 = bacak(f), b2 = bacak(f + Math.PI), en = Math.max(b1.ay[1], b2.ay[1]), hava = kos * 0.22 * B * Math.abs(Math.cos(f)) * har;
  const kalcaY = 3.1 * B, ny = p.zemin - 0.3 * B - en - kalcaY - hava;        // boyun dibinin y'si
  const eg = derece((p.egim || 0) + 3 + 9 * kos);
  ctx.save(); ctx.translate(p.x, ny); ctx.scale(yon, 1);
  const lwE = LW;
  // gövde eğimi kalça etrafında
  const ust = () => { ctx.translate(0, kalcaY); ctx.rotate(eg); ctx.translate(0, -kalcaY); };
  const omuz = [0.02 * B, 0.42 * B];
  const kolc = (hed, koyu, sal) => { let h = hed; if (!h) { const a = -sal * (0.5 + 0.5 * kos) * har + 0.12; const d1 = [omuz[0] + 1.1 * B * Math.sin(a), omuz[1] + 1.1 * B * Math.cos(a)], a2 = a + 0.35 + 0.9 * kos; h = [(d1[0] + 1.05 * B * Math.sin(a2)) / B, (d1[1] + 1.05 * B * Math.cos(a2)) / B]; }
    const { dirsek, el } = dirsekHesap(omuz, [h[0] * B, h[1] * B], 1.18 * B, 1.12 * B, -1); tup(ctx, [omuz, dirsek, el], 0.52 * B, koyu ? hexKar(K.ust.renk, '#5a4430', 0.28) : K.ust.renk); ctx.beginPath(); ctx.arc(el[0], el[1], 0.27 * B, 0, 7); boya(ctx, koyu ? K.deriKoyu : K.deri, KONTUR, lwE * 0.85); return el; };
  let elArka, elOn;
  ctx.save(); ust(); elArka = kolc(p.elArka, true, Math.sin(f + Math.PI)); ctx.restore();
  // bacaklar
  const ayk = (b, koyu) => { ctx.save(); ctx.translate(b.ay[0], kalcaY + b.ay[1]); ctx.rotate(-b.aci * 0.8); ctx.beginPath(); ctx.moveTo(-0.24 * B, -0.18 * B); ctx.lineTo(0.16 * B, -0.18 * B); ctx.quadraticCurveTo(0.5 * B, -0.02 * B, 0.64 * B, -0.06 * B); ctx.quadraticCurveTo(0.6 * B, 0.28 * B, 0.2 * B, 0.28 * B); ctx.lineTo(-0.26 * B, 0.28 * B); ctx.closePath(); boya(ctx, koyu ? hexKar(K.ayakkabi, '#2a1a10', 0.35) : K.ayakkabi, KONTUR, lwE * 0.85); ctx.restore(); };
  if (K.entari) {
    ayk(b2, true); ayk(b1, false);
    const on = Math.max(b1.ay[0], b2.ay[0]) + 0.5 * B, ar = Math.min(b1.ay[0], b2.ay[0]) - 0.42 * B, dip = kalcaY + en - 0.12 * B;
    ctx.beginPath(); ctx.moveTo(0.78 * B, 2.6 * B); ctx.quadraticCurveTo(0.9 * B, 4.2 * B, Math.max(0.86 * B, on), dip); ctx.quadraticCurveTo(0, dip + 0.2 * B, Math.min(-0.86 * B, ar), dip - 0.02 * B); ctx.quadraticCurveTo(-0.98 * B, 4.2 * B, -0.82 * B, 2.6 * B); ctx.closePath(); boya(ctx, K.ust.renk, KONTUR, lwE);
    ctx.save(); ctx.clip(); ctx.fillStyle = K.ust.ic; ctx.beginPath(); ctx.moveTo(0.5 * B, 2.5 * B); ctx.quadraticCurveTo(0.62 * B, 4.2 * B, Math.max(0.5 * B, on - 0.42 * B), dip + B); ctx.lineTo(3 * B, dip + B); ctx.lineTo(3 * B, 2.5 * B); ctx.closePath(); ctx.fill(); ctx.strokeStyle = K.ust.sirma; ctx.lineWidth = 0.08 * B; ctx.stroke();
    ctx.strokeStyle = 'rgba(20,20,10,0.24)'; ctx.lineWidth = 0.06 * B; for (const q of [-0.5, -0.1, 0.25]) { ctx.beginPath(); ctx.moveTo(q * B, 2.8 * B); ctx.quadraticCurveTo((q - 0.1) * B, 4.3 * B, (q + (ar + on) / B * 0.2 - 0.15) * B, dip); ctx.stroke(); } ctx.restore();
  } else {
    for (const [b, koyu] of [[b2, true], [b1, false]]) { const k = [0, kalcaY], d = [b.dz[0], kalcaY + b.dz[1]], a = [b.ay[0], kalcaY + b.ay[1]], y = [kar(d[0], a[0], 0.72), kar(d[1], a[1], 0.72)], ren = koyu ? K.altKoyu : K.alt; tup(ctx, [d, a], 0.3 * B, K.corap); ayk(b, koyu); tup(ctx, [d, y], 0.66 * B, ren); tup(ctx, [k, d], 1.02 * B, ren); ctx.strokeStyle = ren; ctx.lineCap = 'round'; ctx.lineWidth = 0.6 * B; ctx.beginPath(); ctx.moveTo(d[0], d[1]); ctx.lineTo(y[0], y[1]); ctx.stroke(); }
  }
  // gövde
  ctx.save(); ust();
  const gv = () => { ctx.beginPath(); ctx.moveTo(-0.3 * B, -0.08 * B); ctx.bezierCurveTo(-0.92 * B, 0.1 * B, -0.92 * B, 1.5 * B, -0.8 * B, 3.3 * B); ctx.quadraticCurveTo(0, 3.52 * B, 0.78 * B, 3.3 * B); ctx.bezierCurveTo(0.98 * B, 2.0 * B, 0.86 * B, 0.4 * B, 0.34 * B, -0.08 * B); ctx.closePath(); };
  gv(); boya(ctx, K.ust.renk, KONTUR, lwE); ctx.save(); gv(); ctx.clip();
  if (K.entari) { ctx.fillStyle = K.ust.ic; ctx.beginPath(); ctx.moveTo(0.3 * B, -0.2 * B); ctx.quadraticCurveTo(0.62 * B, 1.4 * B, 0.5 * B, 3.6 * B); ctx.lineTo(2 * B, 3.6 * B); ctx.lineTo(2 * B, -0.2 * B); ctx.closePath(); ctx.fill(); ctx.strokeStyle = K.ust.sirma; ctx.lineWidth = 0.08 * B; ctx.stroke(); ctx.fillStyle = K.ust.kusak; ctx.fillRect(0.54 * B, 2.0 * B, B, 0.6 * B); }
  else { ctx.fillStyle = K.ust.yelek; ctx.beginPath(); ctx.moveTo(-1.2 * B, -0.2 * B); ctx.lineTo(0.12 * B, -0.2 * B); ctx.quadraticCurveTo(0.5 * B, 1.2 * B, 0.3 * B, 2.36 * B); ctx.lineTo(-1.2 * B, 2.36 * B); ctx.closePath(); ctx.fill(); ctx.strokeStyle = K.ust.sirma; ctx.lineWidth = 0.08 * B; ctx.stroke(); ctx.fillStyle = K.ust.kusak; ctx.fillRect(-1.2 * B, 2.32 * B, 2.4 * B, 0.72 * B); ctx.strokeStyle = K.ust.kusakKoyu; ctx.lineWidth = 0.05 * B; for (const y of [2.5, 2.7, 2.88]) { ctx.beginPath(); ctx.moveTo(-B, y * B); ctx.lineTo(B, (y + 0.06) * B); ctx.stroke(); } ctx.fillStyle = K.alt; ctx.fillRect(-1.2 * B, 3.04 * B, 2.4 * B, B); }
  ctx.fillStyle = 'rgba(30,20,10,0.14)'; ctx.fillRect(-1.2 * B, -0.2 * B, 0.55 * B, 4 * B); ctx.restore(); gv(); boya(ctx, null, KONTUR, lwE);
  // boyun + baş (yandan)
  ctx.save(); ctx.translate(0.06 * B, 0); ctx.rotate(derece(p.basEgim || 0) - eg * 0.7);
  tup(ctx, [[0, 0.02 * R], [0.02 * R, -0.3 * R]], 0.42 * R, K.deri); ctx.translate(0.1 * R, -1.12 * R);
  ctx.beginPath(); ctx.moveTo(-0.95 * R, 0.05 * R); ctx.bezierCurveTo(-0.98 * R, -0.7 * R, -0.5 * R, -1.0 * R, 0.05 * R, -1.0 * R); ctx.bezierCurveTo(0.62 * R, -1.0 * R, 0.86 * R, -0.6 * R, 0.88 * R, -0.14 * R); ctx.quadraticCurveTo(1.16 * R, 0.06 * R, 1.08 * R, 0.22 * R); ctx.quadraticCurveTo(1.0 * R, 0.32 * R, 0.88 * R, 0.3 * R); ctx.bezierCurveTo(0.86 * R, 0.8 * R, 0.5 * R, 1.02 * R, 0.05 * R, 1.0 * R); ctx.bezierCurveTo(-0.55 * R, 1.0 * R, -0.92 * R, 0.6 * R, -0.95 * R, 0.05 * R); ctx.closePath(); boya(ctx, K.deri, KONTUR, lwE);
  ctx.fillStyle = rgba(K.yanak, 0.5); ctx.beginPath(); ctx.ellipse(0.42 * R, 0.38 * R, 0.22 * R, 0.15 * R, 0, 0, 7); ctx.fill();
  // göz, kaş, ağız
  const kirp = (t % 3.3) < 0.12; ctx.strokeStyle = KONTUR; ctx.lineCap = 'round'; ctx.lineWidth = 0.075 * R;
  if (kirp || p.mutlu) { ctx.beginPath(); ctx.arc(0.54 * R, 0.04 * R, 0.13 * R, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  else { ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(0.54 * R, -0.02 * R, 0.13 * R, 0.19 * R, 0, 0, 7); ctx.fill(); const [bx, by] = p.bak || [0.4, 0]; ctx.fillStyle = '#3a2214'; ctx.beginPath(); ctx.ellipse((0.54 + bx * 0.06) * R, (-0.01 + by * 0.06) * R, 0.09 * R, 0.14 * R, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc((0.52 + bx * 0.06) * R, (-0.07 + by * 0.06) * R, 0.035 * R, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0.54 * R, -0.02 * R, 0.14 * R, 0.2 * R, 0, Math.PI * 1.1, Math.PI * 1.95); ctx.stroke(); }
  if (K.kasKontur) { ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.15 * R; ctx.beginPath(); ctx.moveTo(0.36 * R, -0.3 * R); ctx.quadraticCurveTo(0.56 * R, -0.42 * R, 0.74 * R, -0.28 * R); ctx.stroke(); }
  ctx.strokeStyle = K.kas; ctx.lineWidth = 0.09 * R; ctx.beginPath(); ctx.moveTo(0.36 * R, -0.3 * R); ctx.quadraticCurveTo(0.56 * R, -0.42 * R, 0.74 * R, -0.28 * R); ctx.stroke();
  if (K.sakal) { const sk = K.sakal; ctx.beginPath(); ctx.moveTo(-0.08 * R, 0.0); ctx.quadraticCurveTo(0.0, 0.5 * R, 0.42 * R, 0.46 * R); ctx.quadraticCurveTo(0.86 * R, 0.28 * R, 0.98 * R, 0.52 * R); ctx.bezierCurveTo(1.02 * R, 1.1 * R, 0.86 * R, 1.6 * R, 0.5 * R, 1.86 * R); ctx.bezierCurveTo(-0.1 * R, 1.6 * R, -0.42 * R, 0.9 * R, -0.34 * R, 0.0); ctx.closePath(); boya(ctx, sk.renk, KONTUR, lwE * 0.9); ctx.strokeStyle = sk.golge; ctx.lineWidth = 0.05 * R; for (const q of [0.05, 0.3, 0.55]) { ctx.beginPath(); ctx.moveTo(q * R, 0.74 * R); ctx.quadraticCurveTo((q + 0.16) * R, 1.1 * R, (q + 0.12) * R, 1.42 * R); ctx.stroke(); } }
  else { ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.07 * R; if (p.gul) { ctx.beginPath(); ctx.moveTo(0.5 * R, 0.44 * R); ctx.quadraticCurveTo(0.66 * R, 0.5 * R, 0.84 * R, 0.4 * R); ctx.quadraticCurveTo(0.78 * R, 0.74 * R, 0.6 * R, 0.7 * R); ctx.quadraticCurveTo(0.5 * R, 0.62 * R, 0.5 * R, 0.44 * R); ctx.closePath(); boya(ctx, '#8a343a', KONTUR, 0.05 * R); } else { ctx.beginPath(); ctx.moveTo(0.5 * R, 0.5 * R); ctx.quadraticCurveTo(0.68 * R, 0.62 * R, 0.84 * R, 0.46 * R); ctx.stroke(); } }
  ctx.beginPath(); ctx.ellipse(-0.14 * R, 0.12 * R, 0.19 * R, 0.24 * R, 0, 0, 7); boya(ctx, K.deri, KONTUR, lwE * 0.85); ctx.strokeStyle = K.deriKoyu; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.arc(-0.12 * R, 0.12 * R, 0.09 * R, 1.8, 4.9); ctx.stroke();
  const s = K.sac;
  if (s.tip === 'fes') {
    ctx.beginPath(); ctx.moveTo(-0.2 * R, -0.1 * R); ctx.quadraticCurveTo(-0.32 * R, 0.1 * R, -0.34 * R, 0.34 * R); ctx.quadraticCurveTo(-0.62 * R, 0.72 * R, -0.86 * R, 0.5 * R); ctx.bezierCurveTo(-1.16 * R, 0.0, -1.02 * R, -0.8 * R, -0.2 * R, -0.94 * R); ctx.lineTo(0.72 * R, -0.66 * R); ctx.quadraticCurveTo(0.5 * R, -0.42 * R, 0.1 * R, -0.42 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, lwE * 0.9);
    ctx.beginPath(); ctx.moveTo(-0.9 * R, -0.42 * R); ctx.quadraticCurveTo(-0.1 * R, -0.66 * R, 0.76 * R, -0.62 * R); ctx.lineTo(0.42 * R, -1.52 * R); ctx.quadraticCurveTo(-0.2 * R, -1.6 * R, -0.82 * R, -1.34 * R); ctx.closePath(); boya(ctx, s.fes, KONTUR, lwE); ctx.fillStyle = s.fesIsik; ctx.beginPath(); ctx.ellipse(0.3 * R, -1.02 * R, 0.1 * R, 0.3 * R, -0.3, 0, 7); ctx.fill();
    const sw = Math.sin(f * 2 + 0.6) * 0.16 * har - 0.15 * kos; ctx.strokeStyle = s.pus; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.moveTo(-0.2 * R, -1.52 * R); ctx.quadraticCurveTo(-0.9 * R, -1.6 * R, (-1.06 + sw) * R, -0.96 * R); ctx.stroke(); ctx.lineWidth = 0.17 * R; ctx.beginPath(); ctx.moveTo((-1.06 + sw) * R, -0.94 * R); ctx.lineTo((-1.1 + sw * 1.5) * R, -0.68 * R); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-0.24 * R, -0.12 * R); ctx.quadraticCurveTo(-0.36 * R, 0.3 * R, -0.6 * R, 0.6 * R); ctx.quadraticCurveTo(-0.98 * R, 0.4 * R, -0.96 * R, -0.3 * R); ctx.lineTo(-0.2 * R, -0.4 * R); ctx.closePath(); boya(ctx, s.sac, KONTUR, lwE * 0.8);
    ctx.beginPath(); ctx.moveTo(-1.08 * R, -0.24 * R); ctx.bezierCurveTo(-1.4 * R, -1.1 * R, -0.7 * R, -1.62 * R, -0.05 * R, -1.6 * R); ctx.bezierCurveTo(0.7 * R, -1.6 * R, 1.18 * R, -1.1 * R, 0.96 * R, -0.42 * R); ctx.quadraticCurveTo(0, -0.62 * R, -1.08 * R, -0.24 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, lwE); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.07 * R; for (const [a, b, d, e, m, n] of [[-1.1, -0.5, 0.9, -0.8, 0, -0.95], [-1.1, -0.82, 0.8, -1.12, 0, -1.25], [-0.8, -1.2, 0.5, -1.42, -0.1, -1.5]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(m * R, n * R, d * R, e * R); ctx.stroke(); }
  }
  ctx.restore();
  elOn = kolc(p.elOn, false, Math.sin(f)); ctx.restore();
  // ellerin dünya koordinatı
  const dn = ([x, y]) => { const X = x, Y = y - kalcaY, cx = X * Math.cos(eg) - Y * Math.sin(eg), cy = X * Math.sin(eg) + Y * Math.cos(eg) + kalcaY; return [p.x + yon * cx, ny + cy]; };
  ctx.restore(); return { elOn: dn(elOn), elArka: dn(elArka), boyunY: ny };
}
// ---------------------------------------------------------------- arkadan görünüş (el ele yürüyüş)
function arkaKisi(ctx, K, p, t) {
  const c = K.cocuk || 1, R = p.R, B = R * c, s1 = Math.sin(p.faz || 0), har = p.har === undefined ? 1 : p.har, y0 = p.zemin - 5.86 * B - Math.abs(s1) * 0.06 * B * har;
  ctx.save(); ctx.translate(p.x, y0); ctx.rotate(derece((p.egim || 0) + 1.6 * s1 * har));
  const ba = { A: [-0.5, 5.55 - 0.24 * Math.max(0, s1) * har], B: [0.5, 5.55 - 0.24 * Math.max(0, -s1) * har] };
  const kol = (yon, h) => { const om = [yon * 0.96 * (K.omuz || 1) * B, 0.34 * B], { dirsek, el } = dirsekHesap(om, [h[0] * B, h[1] * B], 1.25 * B, 1.15 * B, yon); tup(ctx, [om, dirsek, el], 0.52 * B, K.ust.renk); ctx.beginPath(); ctx.arc(el[0], el[1], 0.27 * B, 0, 7); boya(ctx, K.deri, KONTUR, LW * 0.85); return el; };
  const g = [[-0.45, -0.04], [-1.0, 0.08], [-1.2, 0.5], [-1.12, 2.2], [-1.08, 3.45], [1.08, 3.45], [1.12, 2.2], [1.2, 0.5], [1.0, 0.08], [0.45, -0.04]].map(([x, y]) => [x * (K.omuz || 1) * B, y * B]);
  if (K.entari) { for (const sg of [-1, 1]) yemeni(ctx, K, B, ba[sg < 0 ? 'A' : 'B'][0] * B, ba[sg < 0 ? 'A' : 'B'][1] * B, sg); const d = s1 * 0.07 * har; ctx.beginPath(); ctx.moveTo(-1.12 * B, 2.9 * B); ctx.lineTo(1.12 * B, 2.9 * B); ctx.quadraticCurveTo(1.32 * B, 4.3 * B, (1.44 + d) * B, 5.38 * B); ctx.quadraticCurveTo(0, 5.62 * B, (-1.44 + d) * B, 5.38 * B); ctx.quadraticCurveTo(-1.32 * B, 4.3 * B, -1.12 * B, 2.9 * B); ctx.closePath(); boya(ctx, K.ust.renk, KONTUR, LW); ctx.strokeStyle = 'rgba(20,20,10,0.24)'; ctx.lineWidth = 0.06 * B; for (const q of [-0.7, -0.25, 0.25, 0.7]) { ctx.beginPath(); ctx.moveTo(q * 0.8 * B, 3.1 * B); ctx.quadraticCurveTo(q * B, 4.3 * B, (q * 1.25 + d) * B, 5.42 * B); ctx.stroke(); } }
  else salvarCiz(ctx, K, B, ba);
  ctx.beginPath(); egriYol(ctx, g, true, 0.55); boya(ctx, K.entari ? K.ust.renk : K.ust.yelek, KONTUR, LW); ctx.save(); ctx.beginPath(); egriYol(ctx, g, true, 0.55); ctx.clip();
  if (K.entari) { ctx.strokeStyle = 'rgba(20,20,10,0.22)'; ctx.lineWidth = 0.06 * B; for (const q of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo(q * B, 0.9 * B); ctx.quadraticCurveTo(q * 0.8 * B, 2.2 * B, q * B, 3.6 * B); ctx.stroke(); } }
  else { ctx.fillStyle = K.alt; ctx.fillRect(-2 * B, 3.0 * B, 4 * B, B); ctx.fillStyle = K.ust.kusak; ctx.fillRect(-2 * B, 2.3 * B, 4 * B, 0.76 * B); ctx.strokeStyle = K.ust.kusakKoyu; ctx.lineWidth = 0.05 * B; for (const y of [2.5, 2.7, 2.9]) { ctx.beginPath(); ctx.moveTo(-1.4 * B, y * B); ctx.lineTo(1.4 * B, (y + 0.05) * B); ctx.stroke(); } ctx.strokeStyle = K.ust.sirma; ctx.lineWidth = 0.07 * B; ctx.beginPath(); ctx.arc(0, 1.15 * B, 0.42 * B, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 1.15 * B, 0.2 * B, 0, 7); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,214,140,0.20)'; ctx.fillRect((p.isikYon || 1) > 0 ? 0.6 * B : -1.6 * B, -0.2 * B, B, 4 * B); ctx.restore();
  const elA = kol(-1, p.elA || [-1.1, 2.7]), elB = kol(1, p.elB || [1.1, 2.7]);
  // baş (arkadan)
  ctx.save(); ctx.translate(0, -1.0 * R - 0.3 * B); ctx.rotate(derece(p.basEgim || 0)); tup(ctx, [[0, 0.8 * R], [0, 1.2 * R]], 0.5 * R, K.deri);
  for (const sg of [-1, 1]) daire(ctx, sg * 0.97 * R, 0.1 * R, 0.22 * R, K.deri, LW * 0.9); const s = K.sac;
  ctx.beginPath(); ctx.ellipse(0, 0, 0.98 * R, 1.02 * R, 0, 0, 7); boya(ctx, s.tip === 'fes' ? s.renk : K.deri, KONTUR, LW);
  if (s.tip === 'fes') { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.96 * R, 1.0 * R, 0, 0, 7); ctx.clip(); ctx.fillStyle = K.deri; ctx.beginPath(); ctx.ellipse(0, 1.12 * R, 0.62 * R, 0.34 * R, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.moveTo(-0.92 * R, -0.36 * R); ctx.quadraticCurveTo(0, -0.12 * R, 0.92 * R, -0.36 * R); ctx.lineTo(0.64 * R, -1.42 * R); ctx.quadraticCurveTo(0, -1.58 * R, -0.64 * R, -1.42 * R); ctx.closePath(); boya(ctx, s.fes, KONTUR, LW); const sw = Math.sin(t * 2.2) * 0.07; ctx.strokeStyle = s.pus; ctx.lineCap = 'round'; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.moveTo(0, -1.5 * R); ctx.quadraticCurveTo((0.1 + sw) * R, -1.1 * R, sw * R, -0.8 * R); ctx.stroke(); ctx.lineWidth = 0.17 * R; ctx.beginPath(); ctx.moveTo(sw * R, -0.78 * R); ctx.lineTo(sw * 1.4 * R, -0.5 * R); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-0.97 * R, -0.1 * R); ctx.quadraticCurveTo(-0.9 * R, 0.86 * R, 0, 0.94 * R); ctx.quadraticCurveTo(0.9 * R, 0.86 * R, 0.97 * R, -0.1 * R); ctx.closePath(); boya(ctx, s.sac, KONTUR, LW * 0.8); ctx.beginPath(); ctx.moveTo(-1.08 * R, -0.16 * R); ctx.bezierCurveTo(-1.24 * R, -1.2 * R, -0.62 * R, -1.62 * R, 0, -1.6 * R); ctx.bezierCurveTo(0.62 * R, -1.62 * R, 1.24 * R, -1.2 * R, 1.08 * R, -0.16 * R); ctx.quadraticCurveTo(0, 0.1 * R, -1.08 * R, -0.16 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.07 * R; for (const [a, b, d, e, m, n] of [[-1.02, -0.4, 1.02, -0.66, 0, -0.2], [-1.06, -0.74, 0.96, -0.98, 0, -0.56], [-0.9, -1.1, 0.7, -1.34, 0, -0.96]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(m * R, n * R, d * R, e * R); ctx.stroke(); } }
  ctx.restore(); const a = derece((p.egim || 0) + 1.6 * s1 * har), dn = ([x, y]) => [p.x + x * Math.cos(a) - y * Math.sin(a), y0 + x * Math.sin(a) + y * Math.cos(a)];
  ctx.restore(); return { elA: dn(elA), elB: dn(elB) };
}

// ---------------------------------------------------------------- gözlerin çok yakın planı: irislerde kırmızı balon ve ışık
function gozPlani(ctx, t, t0, K) {
  const s = K.sac, nef = 1 + 0.012 * Math.sin(t * 1.6);
  ctx.save(); ctx.translate(540, 930); ctx.scale(nef * 1.15, nef * 1.15); ctx.translate(-540, -930);
  ctx.fillStyle = gradD(ctx, 200, 1800, [[0, '#eebc93'], [0.5, '#f4caa4'], [1, '#e9b189']]); ctx.fillRect(-200, -200, 1480, 2400);
  hale(ctx, 250, 760, 620, '#ffe6c0', 0.5); hale(ctx, 200, 1230, 300, K.yanak, 0.62); hale(ctx, 880, 1230, 300, K.yanak, 0.62);
  // saç + fes kenarı
  ctx.beginPath(); ctx.moveTo(-220, 520); ctx.quadraticCurveTo(-60, 330, 90, 392); ctx.quadraticCurveTo(210, 470, 330, 372); ctx.quadraticCurveTo(480, 452, 620, 368); ctx.quadraticCurveTo(770, 470, 900, 380); ctx.quadraticCurveTo(1120, 340, 1300, 540); ctx.lineTo(1300, -300); ctx.lineTo(-220, -300); ctx.closePath(); boya(ctx, s.renk, KONTUR, 9);
  ctx.strokeStyle = s.isik; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (const x of [30, 160, 300, 440, 600, 740, 880, 1010]) { ctx.beginPath(); ctx.moveTo(x, 270); ctx.quadraticCurveTo(x + 18, 320, x + 6, 366); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-220, 300); ctx.quadraticCurveTo(540, 170, 1300, 300); ctx.lineTo(1300, -400); ctx.lineTo(-220, -400); ctx.closePath(); boya(ctx, s.fes, KONTUR, 9); ctx.fillStyle = rgba(s.fesIsik, 0.55); ctx.beginPath(); ctx.ellipse(240, 90, 180, 90, -0.12, 0, 7); ctx.fill();
  const kirp = Math.max(0, 1 - Math.abs(t - (t0 + 0.95)) / 0.1), sev = yumusak(aralik(t, t0 - 0.2, t0 + 0.6));
  for (const sg of [-1, 1]) {
    const cx = 540 + sg * 238, cy = 905, rx = 176, ry = 178 * (1 - 0.05 * sev);
    // kaş
    ctx.strokeStyle = K.kas; ctx.lineWidth = 40; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - sg * 120, 610 - 14 * sev); ctx.quadraticCurveTo(cx + sg * 20, 556 - 22 * sev, cx + sg * 160, 632 - 10 * sev); ctx.stroke();
    ctx.fillStyle = 'rgba(200,130,96,0.28)'; ctx.beginPath(); ctx.ellipse(cx, cy - 20, rx * 1.18, ry * 1.18, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.clip();
    ctx.fillStyle = gradD(ctx, cy - ry, cy, [[0, 'rgba(150,110,90,0.45)'], [1, 'rgba(150,110,90,0)']]); ctx.fillRect(cx - rx, cy - ry, rx * 2, ry);
    const ix = cx + 10, iy = cy - 14, ir = 152; const g = ctx.createRadialGradient(ix, iy + 40, 10, ix, iy, ir); g.addColorStop(0, '#c8843e'); g.addColorStop(0.5, '#8a5024'); g.addColorStop(0.86, '#54300f'); g.addColorStop(1, '#2c1808'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(240,190,110,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 40; k++) { const a = k * 0.157; ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * 72, iy + Math.sin(a) * 72); ctx.lineTo(ix + Math.cos(a) * 136, iy + Math.sin(a) * 136); ctx.stroke(); }
    ctx.fillStyle = '#1a0e08'; ctx.beginPath(); ctx.arc(ix, iy, 72, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(ix, iy, ir - 6, 0, 7); ctx.clip(); ctx.globalAlpha = 0.96; balonCiz(ctx, ix + 6 + 10 * Math.sin(t * 1.4), iy + 4 - 12 * Math.sin(t * 1.1), 46, t, 0.06 * Math.sin(t * 1.4), [ix - 16, iy + 150], { ip: '#f0d8a8', ipKal: 4, kontur: 0 }); ctx.restore();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(ix - 56, iy - 62, 32, 38, 0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(ix + 62, iy + 56, 15, 0, 7); ctx.fill(); ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(ix + 30, iy + 88, 8, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    if (kirp > 0) { ctx.fillStyle = '#efc09a'; ctx.fillRect(cx - rx - 5, cy - ry - 5, rx * 2 + 10, (ry * 1.5 + 5) * kirp); }
    ctx.restore();
    const ky = cy - ry + ry * 1.5 * kirp; ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 19; ctx.beginPath(); if (kirp > 0.5) { ctx.moveTo(cx - rx, cy + 20); ctx.quadraticCurveTo(cx, cy + 90, cx + rx, cy + 20); } else ctx.ellipse(cx, cy, rx + 2, ry + 2, 0, Math.PI * 1.07, Math.PI * 1.93); ctx.stroke();
    ctx.lineWidth = 11; if (kirp < 0.5) for (const a of [-0.5, -0.24]) { const A = sg > 0 ? a : Math.PI - a; ctx.beginPath(); ctx.moveTo(cx + Math.cos(A) * rx, cy + Math.sin(A) * ry); ctx.lineTo(cx + Math.cos(A) * rx * 1.2, cy + Math.sin(A) * ry * 1.2 - 12); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(122,72,48,0.7)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(cx, cy + 6, rx * 0.92, ry * 0.98, 0, 0.6, Math.PI - 0.6); ctx.stroke(); ctx.strokeStyle = 'rgba(190,120,86,0.6)'; ctx.beginPath(); ctx.ellipse(cx, cy + 18, rx * 1.0, ry * 1.06, 0, 0.9, Math.PI - 0.9); ctx.stroke();
  }
  ctx.fillStyle = '#e8ae88'; ctx.beginPath(); ctx.ellipse(540, 1150, 60, 46, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(140,82,56,0.75)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(540, 1146, 54, 0.35, Math.PI - 0.35); ctx.stroke();
  ctx.strokeStyle = '#5a2c22'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(390, 1310 - 12 * sev); ctx.quadraticCurveTo(540, 1310 + 84 * sev, 690, 1310 - 12 * sev); ctx.stroke();
  ctx.restore();
  // ışıl ışıl: küçük yıldız parıltıları
  const r = rastgele(4); for (let i = 0; i < 9; i++) { const q = i * 0.23 + r() * 0.2, u = ((t - t0 + 3 - q) * 0.75) % 1, x = 120 + r() * 840, y = 560 + r() * 560, a = Math.sin(u * Math.PI) * sev; parilti(ctx, x, y, 16 + 20 * r(), a * 0.9); }
}
function parilti(ctx, x, y, s, a, renk = '#fff4cf') { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; hale(ctx, x, y, s * 2.4, renk, 0.5); ctx.fillStyle = renk; ctx.translate(x, y); ctx.beginPath(); for (let k = 0; k < 8; k++) { const A = k * Math.PI / 4, q = k % 2 ? s * 0.16 : s; ctx.lineTo(Math.cos(A) * q, Math.sin(A) * q); } ctx.closePath(); ctx.fill(); ctx.restore(); }

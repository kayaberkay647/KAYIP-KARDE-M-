// KAPIDAKİ ZİYARETÇİ — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- figürler: gölge, yandan ve arkadan görünüş, güvercin, gözyaşı
function golge(ctx, x, y, rx, a = 0.32) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(60,40,24,${a})`); g.addColorStop(0.6, `rgba(60,40,24,${a * 0.7})`); g.addColorStop(1, 'rgba(60,40,24,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); }
function yanKisi(ctx, K, p, t) {
  const c = K.cocuk || 1, R = p.R, B = R * c, f = p.faz || 0, kos = p.kos || 0, har = p.har === undefined ? 1 : p.har, yon = p.yon || 1;
  const Lu = 1.36 * B, Ll = 1.36 * B, amp = (0.42 + 0.42 * kos) * har, fl = (0.12 + (0.5 + 0.75 * kos) * har);
  const bacak = ph => { const a = amp * Math.sin(ph) + 0.04, k = 0.06 + fl * Math.max(0, Math.cos(ph)); const dz = [Lu * Math.sin(a), Lu * Math.cos(a)], ay = [dz[0] + Ll * Math.sin(a - k), dz[1] + Ll * Math.cos(a - k)]; return { dz, ay, aci: a - k }; };
  const b1 = bacak(f), b2 = bacak(f + Math.PI), en = Math.max(b1.ay[1], b2.ay[1]), hava = kos * 0.22 * B * Math.abs(Math.cos(f)) * har;
  const kalcaY = 3.1 * B, ny = p.diz ? p.zemin - 0.74 * B - kalcaY : p.zemin - 0.3 * B - en - kalcaY - hava;        // boyun dibinin y'si (diz: diz çökmüş)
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
  if (p.diz) {
    const Y = kalcaY; ctx.beginPath(); ctx.ellipse(-1.14 * B, Y + 0.5 * B, 0.42 * B, 0.2 * B, -0.2, 0, 7); boya(ctx, K.ayakkabi, KONTUR, lwE * 0.85);
    ctx.beginPath(); ctx.moveTo(-0.82 * B, Y - 0.8 * B); ctx.bezierCurveTo(-1.3 * B, Y - 0.1 * B, -1.2 * B, Y + 0.7 * B, -0.9 * B, Y + 0.72 * B); ctx.lineTo(1.7 * B, Y + 0.72 * B); ctx.bezierCurveTo(2.26 * B, Y + 0.66 * B, 2.1 * B, Y - 0.16 * B, 1.5 * B, Y - 0.24 * B); ctx.quadraticCurveTo(1.0 * B, Y - 0.34 * B, 0.76 * B, Y - 0.8 * B); ctx.closePath(); boya(ctx, K.ust.renk, KONTUR, lwE);
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(20,20,10,0.24)'; ctx.lineWidth = 0.06 * B; for (const q of [-0.3, 0.2, 0.7]) { ctx.beginPath(); ctx.moveTo((q - 0.2) * B, Y - 0.4 * B); ctx.quadraticCurveTo((q + 0.5) * B, Y + 0.1 * B, (q + 0.8) * B, Y + 0.7 * B); ctx.stroke(); } ctx.fillStyle = 'rgba(30,20,10,0.13)'; ctx.fillRect(-2 * B, Y + 0.42 * B, 5 * B, B); ctx.restore();
  } else if (K.entari) {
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
  if (K.sakal && K.sakal.tip === 'tam') { const sk = K.sakal; ctx.beginPath(); ctx.moveTo(-0.08 * R, 0.02 * R); ctx.quadraticCurveTo(0.02 * R, 0.5 * R, 0.4 * R, 0.44 * R); ctx.quadraticCurveTo(0.7 * R, 0.3 * R, 0.92 * R, 0.42 * R); ctx.quadraticCurveTo(1.02 * R, 0.86 * R, 0.72 * R, 1.14 * R); ctx.quadraticCurveTo(0.2 * R, 1.3 * R, -0.2 * R, 0.78 * R); ctx.quadraticCurveTo(-0.34 * R, 0.4 * R, -0.3 * R, 0.0); ctx.closePath(); boya(ctx, sk.renk, KONTUR, lwE * 0.9); ctx.strokeStyle = sk.gri; ctx.lineWidth = 0.045 * R; for (const q of [0.15, 0.42]) { ctx.beginPath(); ctx.moveTo(q * R, 0.72 * R); ctx.lineTo((q + 0.1) * R, 0.98 * R); ctx.stroke(); } ctx.strokeStyle = '#7a3a34'; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.moveTo(0.62 * R, 0.6 * R); ctx.quadraticCurveTo(0.76 * R, 0.66 * R, 0.9 * R, 0.56 * R); ctx.stroke(); }
  else if (K.sakal) { const sk = K.sakal; ctx.beginPath(); ctx.moveTo(-0.08 * R, 0.0); ctx.quadraticCurveTo(0.0, 0.5 * R, 0.42 * R, 0.46 * R); ctx.quadraticCurveTo(0.86 * R, 0.28 * R, 0.98 * R, 0.52 * R); ctx.bezierCurveTo(1.02 * R, 1.1 * R, 0.86 * R, 1.6 * R, 0.5 * R, 1.86 * R); ctx.bezierCurveTo(-0.1 * R, 1.6 * R, -0.42 * R, 0.9 * R, -0.34 * R, 0.0); ctx.closePath(); boya(ctx, sk.renk, KONTUR, lwE * 0.9); ctx.strokeStyle = sk.golge; ctx.lineWidth = 0.05 * R; for (const q of [0.05, 0.3, 0.55]) { ctx.beginPath(); ctx.moveTo(q * R, 0.74 * R); ctx.quadraticCurveTo((q + 0.16) * R, 1.1 * R, (q + 0.12) * R, 1.42 * R); ctx.stroke(); } }
  else { ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.07 * R; if (p.gul) { ctx.beginPath(); ctx.moveTo(0.5 * R, 0.44 * R); ctx.quadraticCurveTo(0.66 * R, 0.5 * R, 0.84 * R, 0.4 * R); ctx.quadraticCurveTo(0.78 * R, 0.74 * R, 0.6 * R, 0.7 * R); ctx.quadraticCurveTo(0.5 * R, 0.62 * R, 0.5 * R, 0.44 * R); ctx.closePath(); boya(ctx, '#8a343a', KONTUR, 0.05 * R); } else { ctx.beginPath(); if (p.uzgun) { ctx.moveTo(0.54 * R, 0.6 * R); ctx.quadraticCurveTo(0.68 * R, 0.46 * R, 0.84 * R, 0.54 * R); } else { ctx.moveTo(0.5 * R, 0.5 * R); ctx.quadraticCurveTo(0.68 * R, 0.62 * R, 0.84 * R, 0.46 * R); } ctx.stroke(); } }
  ctx.beginPath(); ctx.ellipse(-0.14 * R, 0.12 * R, 0.19 * R, 0.24 * R, 0, 0, 7); boya(ctx, K.deri, KONTUR, lwE * 0.85); ctx.strokeStyle = K.deriKoyu; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.arc(-0.12 * R, 0.12 * R, 0.09 * R, 1.8, 4.9); ctx.stroke();
  yanBaslik(ctx, K, R, f, har);
  ctx.restore();
  elOn = kolc(p.elOn, false, Math.sin(f)); ctx.restore();
  // ellerin dünya koordinatı
  const dn = ([x, y]) => { const X = x, Y = y - kalcaY, cx = X * Math.cos(eg) - Y * Math.sin(eg), cy = X * Math.sin(eg) + Y * Math.cos(eg) + kalcaY; return [p.x + yon * cx, ny + cy]; };
  ctx.restore(); return { elOn: dn(elOn), elArka: dn(elArka), boyunY: ny };
}
// arkadan başlıklar
function arkaBaslik(ctx, K, R, t) {
  const s = K.sac; ctx.beginPath(); ctx.ellipse(0, 0, 0.98 * R, 1.02 * R, 0, 0, 7); boya(ctx, s.tip === 'sarik' || s.tip === 'kel' || s.tip === 'basortu' ? K.deri : s.renk, KONTUR, LW);
  if (s.tip === 'takke' || s.tip === 'kisa' || s.tip === 'atkuyrugu') { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.96 * R, 1.0 * R, 0, 0, 7); ctx.clip(); ctx.fillStyle = K.deri; ctx.beginPath(); ctx.ellipse(0, 1.14 * R, 0.6 * R, 0.32 * R, 0, 0, 7); ctx.fill(); ctx.restore(); }
  if (s.tip === 'takke') { ctx.beginPath(); ctx.moveTo(-1.03 * R, -0.12 * R); ctx.bezierCurveTo(-1.12 * R, -1.0 * R, -0.6 * R, -1.32 * R, 0, -1.32 * R); ctx.bezierCurveTo(0.6 * R, -1.32 * R, 1.12 * R, -1.0 * R, 1.03 * R, -0.12 * R); ctx.quadraticCurveTo(0, 0.12 * R, -1.03 * R, -0.12 * R); ctx.closePath(); boya(ctx, s.takke, KONTUR, LW); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.moveTo(-1.0 * R, -0.34 * R); ctx.quadraticCurveTo(0, -0.1 * R, 1.0 * R, -0.34 * R); ctx.stroke(); }
  else if (s.tip === 'kisa') { ctx.strokeStyle = s.isik; ctx.lineWidth = 0.08 * R; ctx.beginPath(); ctx.arc(0, -0.05 * R, 0.76 * R, -2.4, -1.7); ctx.stroke(); }
  else if (s.tip === 'atkuyrugu') { const q = 0.06 * Math.sin(t * 2.2); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.08 * R; ctx.beginPath(); ctx.arc(0, -0.05 * R, 0.76 * R, -2.4, -1.7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-0.2 * R, -0.2 * R); ctx.bezierCurveTo(-0.56 * R, 0.5 * R, (-0.34 + q) * R, 1.3 * R, q * R, 1.7 * R); ctx.bezierCurveTo((0.34 + q) * R, 1.3 * R, 0.56 * R, 0.5 * R, 0.2 * R, -0.2 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.9); daire(ctx, 0, -0.18 * R, 0.17 * R, K.ust.kusak, LW * 0.7); }
  else if (s.tip === 'basortu') { ctx.beginPath(); ctx.moveTo(-1.12 * R, 0.0); ctx.bezierCurveTo(-1.2 * R, -1.0 * R, -0.6 * R, -1.34 * R, 0, -1.34 * R); ctx.bezierCurveTo(0.6 * R, -1.34 * R, 1.2 * R, -1.0 * R, 1.12 * R, 0.0); ctx.quadraticCurveTo(1.26 * R, 1.0 * R, 1.42 * R, 1.8 * R); ctx.quadraticCurveTo(0, 2.6 * R, -1.42 * R, 1.8 * R); ctx.quadraticCurveTo(-1.26 * R, 1.0 * R, -1.12 * R, 0.0); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.06 * R; for (const q of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(q * 0.7 * R, 0.5 * R); ctx.quadraticCurveTo(q * 0.9 * R, 1.3 * R, q * 1.1 * R, 2.0 * R); ctx.stroke(); } }
  else if (s.tip === 'sarik') { ctx.beginPath(); ctx.moveTo(-0.97 * R, -0.1 * R); ctx.quadraticCurveTo(-0.9 * R, 0.86 * R, 0, 0.94 * R); ctx.quadraticCurveTo(0.9 * R, 0.86 * R, 0.97 * R, -0.1 * R); ctx.closePath(); boya(ctx, s.sac, KONTUR, LW * 0.8); ctx.beginPath(); ctx.moveTo(-1.08 * R, -0.16 * R); ctx.bezierCurveTo(-1.24 * R, -1.2 * R, -0.62 * R, -1.62 * R, 0, -1.6 * R); ctx.bezierCurveTo(0.62 * R, -1.62 * R, 1.24 * R, -1.2 * R, 1.08 * R, -0.16 * R); ctx.quadraticCurveTo(0, 0.1 * R, -1.08 * R, -0.16 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.07 * R; for (const [a, b, d, e, m, n] of [[-1.02, -0.4, 1.02, -0.66, 0, -0.2], [-1.06, -0.74, 0.96, -0.98, 0, -0.56], [-0.9, -1.1, 0.7, -1.34, 0, -0.96]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(m * R, n * R, d * R, e * R); ctx.stroke(); } }
}
function arkaKisi(ctx, K, p, t) {
  const c = K.cocuk || 1, R = p.R, B = R * c, s1 = Math.sin(p.faz || 0), har = p.har === undefined ? 1 : p.har, y0 = p.zemin - 5.86 * B - Math.abs(s1) * 0.06 * B * har;
  ctx.save(); ctx.translate(p.x, y0); ctx.rotate(derece((p.egim || 0) + 1.6 * s1 * har));
  const ba = { A: [-0.5, 5.55 - 0.24 * Math.max(0, s1) * har], B: [0.5, 5.55 - 0.24 * Math.max(0, -s1) * har] };
  const kol = (yon, h) => { const om = [yon * 0.96 * (K.omuz || 1) * B, 0.34 * B], { dirsek, el } = dirsekHesap(om, [h[0] * B, h[1] * B], 1.25 * B, 1.15 * B, yon); tup(ctx, [om, dirsek, el], 0.52 * B, K.ust.renk); if (p.elAcik) elCiz(ctx, K, B, el, yon, 'acik', t, yon * derece(p.elAcik)); else { ctx.beginPath(); ctx.arc(el[0], el[1], 0.27 * B, 0, 7); boya(ctx, K.deri, KONTUR, LW * 0.85); } return el; };
  const g = [[-0.45, -0.04], [-1.0, 0.08], [-1.2, 0.5], [-1.12, 2.2], [-1.08, 3.45], [1.08, 3.45], [1.12, 2.2], [1.2, 0.5], [1.0, 0.08], [0.45, -0.04]].map(([x, y]) => [x * (K.omuz || 1) * B, y * B]);
  if (p.bagli) { kol(-1, [-0.3, 1.8]); kol(1, [0.3, 1.8]); }
  if (K.entari) { for (const sg of [-1, 1]) yemeni(ctx, K, B, ba[sg < 0 ? 'A' : 'B'][0] * B, ba[sg < 0 ? 'A' : 'B'][1] * B, sg); const d = s1 * 0.07 * har; ctx.beginPath(); ctx.moveTo(-1.12 * B, 2.9 * B); ctx.lineTo(1.12 * B, 2.9 * B); ctx.quadraticCurveTo(1.32 * B, 4.3 * B, (1.44 + d) * B, 5.38 * B); ctx.quadraticCurveTo(0, 5.62 * B, (-1.44 + d) * B, 5.38 * B); ctx.quadraticCurveTo(-1.32 * B, 4.3 * B, -1.12 * B, 2.9 * B); ctx.closePath(); boya(ctx, K.ust.renk, KONTUR, LW); ctx.strokeStyle = 'rgba(20,20,10,0.24)'; ctx.lineWidth = 0.06 * B; for (const q of [-0.7, -0.25, 0.25, 0.7]) { ctx.beginPath(); ctx.moveTo(q * 0.8 * B, 3.1 * B); ctx.quadraticCurveTo(q * B, 4.3 * B, (q * 1.25 + d) * B, 5.42 * B); ctx.stroke(); } }
  else salvarCiz(ctx, K, B, ba);
  ctx.beginPath(); egriYol(ctx, g, true, 0.55); boya(ctx, K.entari ? K.ust.renk : K.ust.yelek, KONTUR, LW); ctx.save(); ctx.beginPath(); egriYol(ctx, g, true, 0.55); ctx.clip();
  if (K.entari) { ctx.strokeStyle = 'rgba(20,20,10,0.22)'; ctx.lineWidth = 0.06 * B; for (const q of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo(q * B, 0.9 * B); ctx.quadraticCurveTo(q * 0.8 * B, 2.2 * B, q * B, 3.6 * B); ctx.stroke(); } }
  else { ctx.fillStyle = K.alt; ctx.fillRect(-2 * B, 3.0 * B, 4 * B, B); ctx.fillStyle = K.ust.kusak; ctx.fillRect(-2 * B, 2.3 * B, 4 * B, 0.76 * B); ctx.strokeStyle = K.ust.kusakKoyu; ctx.lineWidth = 0.05 * B; for (const y of [2.5, 2.7, 2.9]) { ctx.beginPath(); ctx.moveTo(-1.4 * B, y * B); ctx.lineTo(1.4 * B, (y + 0.05) * B); ctx.stroke(); } ctx.strokeStyle = K.ust.sirma; ctx.lineWidth = 0.07 * B; ctx.beginPath(); ctx.arc(0, 1.15 * B, 0.42 * B, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 1.15 * B, 0.2 * B, 0, 7); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,214,140,0.20)'; ctx.fillRect((p.isikYon || 1) > 0 ? 0.6 * B : -1.6 * B, -0.2 * B, B, 4 * B); ctx.restore();
  const elA = p.bagli ? [0, 0] : kol(-1, p.elA || [-1.1, 2.7]), elB = p.bagli ? [0, 0] : kol(1, p.elB || [1.1, 2.7]);
  // baş (arkadan)
  ctx.save(); ctx.translate(0, -1.0 * R - 0.3 * B); ctx.rotate(derece(p.basEgim || 0)); tup(ctx, [[0, 0.8 * R], [0, 1.2 * R]], 0.5 * R, K.deri);
  if (K.sac.tip !== 'basortu') for (const sg of [-1, 1]) daire(ctx, sg * 0.97 * R, 0.1 * R, 0.22 * R, K.deri, LW * 0.9); arkaBaslik(ctx, K, R, t);
  ctx.restore(); const a = derece((p.egim || 0) + 1.6 * s1 * har), dn = ([x, y]) => [p.x + x * Math.cos(a) - y * Math.sin(a), y0 + x * Math.sin(a) + y * Math.cos(a)];
  ctx.restore(); return { elA: dn(elA), elB: dn(elB) };
}
function parilti(ctx, x, y, s, a, renk = '#fff4cf') { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; hale(ctx, x, y, s * 2.4, renk, 0.5); ctx.fillStyle = renk; ctx.translate(x, y); ctx.beginPath(); for (let k = 0; k < 8; k++) { const A = k * Math.PI / 4, q = k % 2 ? s * 0.16 : s; ctx.lineTo(Math.cos(A) * q, Math.sin(A) * q); } ctx.closePath(); ctx.fill(); ctx.restore(); }
function damlaYol(ctx, s) { ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.bezierCurveTo(s * 0.24, -s * 0.9, s * 0.9, -s * 0.42, s * 0.9, s * 0.18); ctx.bezierCurveTo(s * 0.9, s * 0.74, s * 0.48, s, 0, s); ctx.bezierCurveTo(-s * 0.48, s, -s * 0.9, s * 0.74, -s * 0.9, s * 0.18); ctx.bezierCurveTo(-s * 0.9, -s * 0.42, -s * 0.24, -s * 0.9, 0, -s * 1.5); ctx.closePath(); }
function damlaCiz(ctx, x, y, s, o = {}) {
  if (s < 0.5) return; ctx.save(); ctx.translate(x, y); if (o.hale) hale(ctx, 0, 0, s * 5, o.hr || '#bff6f2', o.hale); ctx.rotate(o.aci || 0); ctx.scale(1, o.boy || 1); damlaYol(ctx, s); const g = ctx.createRadialGradient(-s * 0.25, s * 0.3, s * 0.05, 0, s * 0.1, s * 1.4); const [a, b, c] = o.renk || ['#d9fffb', '#4fcfd2', '#1c8f9c']; g.addColorStop(0, a); g.addColorStop(0.45, b); g.addColorStop(1, c); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = o.cizgi || 'rgba(16,84,98,0.75)'; ctx.lineWidth = Math.max(1.2, s * 0.08); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.ellipse(-s * 0.4, -s * 0.06, s * 0.13, s * 0.3, 0.42, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(s * 0.34, s * 0.5, s * 0.1, 0, 7); ctx.fill(); ctx.restore();
}
function halkalar(ctx, x, y, r, u, yas = 0.3, renk = '#bff3ef') { for (let k = 0; k < 3; k++) { const v = u * 1.5 - k * 0.22; if (v <= 0 || v >= 1) continue; ctx.strokeStyle = rgba(renk, 0.85 * (1 - v)); ctx.lineWidth = 2 + 5 * (1 - v); ctx.beginPath(); ctx.ellipse(x, y, r * v, r * v * yas, 0, 0, 7); ctx.stroke(); } }
function guvercin(ctx, x, y, s, t, faz = 0, yon = 1, konmus = 0) {     // beyaz güvercin
  const k = konmus ? 0.1 : Math.sin(t * 9 + faz); ctx.save(); ctx.translate(x, y); ctx.scale(s * yon, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(96,78,62,0.7)'; ctx.lineWidth = 3;
  const kanat = (c, d) => { ctx.save(); ctx.translate(-2, -10); ctx.rotate(d); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(18, 4); ctx.bezierCurveTo(10, -36 * k - 14, -24, -74 * k - 16, -56, -82 * k - 8); ctx.quadraticCurveTo(-50, -56 * k - 2, -62, -50 * k); ctx.quadraticCurveTo(-48, -34 * k + 4, -54, -22 * k + 8); ctx.quadraticCurveTo(-34, -6 * k + 12, -20, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  if (!konmus) kanat('#e4dccd', 0.25); ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.moveTo(-46, 8); ctx.lineTo(-86, 2); ctx.lineTo(-78, 14); ctx.lineTo(-88, 22); ctx.quadraticCurveTo(-46, 30, -8, 24); ctx.bezierCurveTo(24, 20, 36, 2, 42, -10); ctx.bezierCurveTo(50, -14, 54, -24, 44, -32); ctx.bezierCurveTo(32, -40, 20, -32, 16, -20); ctx.quadraticCurveTo(-10, -20, -46, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d98a5a'; ctx.beginPath(); ctx.moveTo(49, -26); ctx.lineTo(62, -20); ctx.lineTo(48, -18); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#3a2214'; ctx.beginPath(); ctx.arc(38, -25, 3.4, 0, 7); ctx.fill();
  if (konmus) { ctx.fillStyle = '#efe8da'; ctx.beginPath(); ctx.moveTo(16, -8); ctx.bezierCurveTo(-6, -18, -46, -4, -70, 10); ctx.quadraticCurveTo(-30, 24, 2, 14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#d98a5a'; ctx.lineWidth = 3.5; for (const q of [-8, 4]) { ctx.beginPath(); ctx.moveTo(q, 24); ctx.lineTo(q + 2, 38); ctx.stroke(); } } else kanat('#ffffff', 0); ctx.restore();
}
// koku kurdelesi: havada süzülen altın iz (kokusundan tanımanın çizgisi)
function yuzNokta(K, p, lx, ly) { const c = K.cocuk || 1, a = derece(p.egim || 0), b = derece(p.basEgim || 0), X0 = lx * p.R + (p.don || 0) * 0.08 * p.R, Y0 = ly * p.R, x = X0 * Math.cos(b) - Y0 * Math.sin(b) + (p.basX || 0) * p.R, y = X0 * Math.sin(b) + Y0 * Math.cos(b) - (p.R + 0.3 * p.R * c) + (p.basY || 0) * p.R; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; }
// yanaktan süzülen gözyaşı: u 0..1 (göz pınarı → çene), arkasında parlak iz
function gozYasi(ctx, K, p, yan, u, b = 1) { if (u <= 0 || u >= 1.35) return; const v = Math.min(1, u), q = yumusak(v), iz = yuzNokta(K, p, yan * 0.42, 0.28), son = yuzNokta(K, p, yan * (0.42 + 0.06 * q), 0.28 + 0.52 * q), a = 1 - yumusak(aralik(u, 1.05, 1.35)); ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(190,244,242,0.6)'; ctx.lineWidth = 0.05 * p.R; ctx.beginPath(); ctx.moveTo(...iz); ctx.lineTo(...son); ctx.stroke(); damlaCiz(ctx, son[0], son[1], 0.072 * p.R * b * Math.min(1, u * 5), { hale: 0.45, cizgi: 'rgba(16,84,98,0.5)' }); ctx.restore(); }
function tacYaprakDus(ctx, t, n, o = {}) { const r = rastgele(o.tohum || 21); for (let i = 0; i < n; i++) { const h = 60 + r() * 90, f = r() * 6.28, x0 = r() * 1400 - 160, y0 = r() * 2100, y = (y0 + t * h) % 2100 - 90, x = x0 + 60 * Math.sin(t * 0.8 + f) + (o.ruzgar || 26) * Math.sin(t * 0.3 + f), b = (o.boy || 11) * (0.6 + r() * 0.8); ctx.save(); ctx.translate(x, y); ctx.rotate(f + t * (0.6 + r())); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 1.4 + f))); ctx.globalAlpha = 0.9; ctx.fillStyle = ['#fff4ee', '#ffdcd6', '#f8c3bf'][i % 3]; ctx.beginPath(); ctx.moveTo(0, b); ctx.bezierCurveTo(-b * 1.1, b * 0.2, -b * 0.7, -b, 0, -b * 0.7); ctx.bezierCurveTo(b * 0.7, -b, b * 1.1, b * 0.2, 0, b); ctx.fill(); ctx.restore(); } }

// ---------------------------------------------------------------- HİKÂYENİN EŞYASI: zümrüt kadife torba (tek canlı renk) ve altınlar
function sikke(ctx, x, y, r, aci = 0, yas = 1, isik = 0) {        // yazısız altın: ortasında sekiz köşeli yıldız; yas: eğim (1 = düz karşıdan)
  if (r < 0.6) return; const Y = Math.max(0.08, Math.abs(yas)); ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.lineJoin = 'round'; const kal = r * 0.16 * Math.sqrt(1 - Math.min(1, Y * Y * 0.98));
  ctx.fillStyle = '#a56f1e'; ctx.beginPath(); ctx.ellipse(0, kal, r, r * Y, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#5f3a10'; ctx.lineWidth = Math.max(1, r * 0.07); ctx.stroke();
  const g = ctx.createLinearGradient(-r, -r * Y, r, r * Y); g.addColorStop(0, '#fff0b0'); g.addColorStop(0.35, '#f5c84e'); g.addColorStop(0.75, '#d99a2c'); g.addColorStop(1, '#b87a20'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * Y, 0, 0, 7); ctx.fill(); ctx.stroke();
  if (r > 7) { ctx.scale(1, Y); ctx.strokeStyle = 'rgba(134,84,20,0.75)'; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(150,96,24,0.62)'; ctx.beginPath(); for (let q = 0; q < 16; q++) { const k = r * (q % 2 ? 0.368 : 0.481), a = q * Math.PI / 8; ctx.lineTo(Math.cos(a) * k, Math.sin(a) * k); } ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fbdc7c'; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(255,252,228,${0.5 + 0.5 * isik})`; ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.5, r * 0.26, r * 0.1, -0.7, 0, 7); ctx.fill(); }
  ctx.restore();
}
function yildiz8(ctx, x, y, r, dis, ic) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = dis; for (const q of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(q); ctx.fillRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4); ctx.restore(); } if (ic) { ctx.fillStyle = ic; for (const q of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(q); ctx.fillRect(-r * 0.5, -r * 0.5, r, r); ctx.restore(); } ctx.fillStyle = dis; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, 7); ctx.fill(); } ctx.restore(); }
function sutun(ctx, x, y, r, n, t = 0) { for (let i = 0; i < n; i++) sikke(ctx, x + Math.sin(i * 2.4 + x) * r * 0.06, y - i * r * 0.22, r, 0, 0.34, i === n - 1 ? 0.6 + 0.4 * Math.sin(t * 3 + x) : 0); }

function tespih(ctx, x, y, s, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.strokeStyle = '#6b4126'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 58, 24, 0, 0, 7); ctx.stroke(); for (let i = 0; i < 26; i++) { const q = i / 26 * 6.2832; ctx.fillStyle = '#b5713a'; ctx.strokeStyle = '#5a2f14'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(Math.cos(q) * 58, Math.sin(q) * 24, 5.6, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,240,210,0.7)'; ctx.beginPath(); ctx.arc(Math.cos(q) * 58 - 1.6, Math.sin(q) * 24 - 2, 1.6, 0, 7); ctx.fill(); } ctx.fillStyle = '#8a4a24'; ctx.beginPath(); ctx.ellipse(66, 6, 9, 5, 0.4, 0, 7); ctx.fill(); ctx.strokeStyle = '#a4483f'; ctx.lineWidth = 3; for (const q of [-4, 0, 4]) { ctx.beginPath(); ctx.moveTo(74, 9); ctx.lineTo(98, 18 + q); ctx.stroke(); } ctx.restore(); }
// koku kurdelesi: havada süzülen altın iz (kokusundan tanımanın çizgisi)
function kokuIzi(ctx, P, t, u0, u1, a = 1, w = 1) {
  if (a <= 0.01 || u1 <= u0) return; const n = 70, nk = u => { const q = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), f = q - i, p = k => P[Math.max(0, Math.min(P.length - 1, k))], c = d => { const [a0, b0, c0, d0] = [p(i - 1)[d], p(i)[d], p(i + 1)[d], p(i + 2)[d]]; return 0.5 * (2 * b0 + (c0 - a0) * f + (2 * a0 - 5 * b0 + 4 * c0 - d0) * f * f + (3 * b0 - a0 - 3 * c0 + d0) * f * f * f); }; return [c(0) + 10 * w * Math.sin(u * 11 - t * 2), c(1) + 14 * w * Math.sin(u * 9 - t * 2.4)]; };
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; for (const [of, k, c, q] of [[0, 34, '#ffe39a', 0.16], [0, 13, '#ffd870', 0.55], [16, 7, '#fff3c8', 0.8], [-14, 5, '#f3bd55', 0.7]]) for (let i = 0; i < n; i++) { const v = i / n, u = u0 + (u1 - u0) * v, u2 = u0 + (u1 - u0) * (i + 1) / n, z = Math.sin(v * Math.PI), p = nk(u), r = nk(u2); ctx.strokeStyle = rgba(c, q * z); ctx.lineWidth = k * w * (0.3 + 0.7 * z); const d = of * w * Math.sin(u * 14 + t); ctx.beginPath(); ctx.moveTo(p[0], p[1] + d); ctx.lineTo(r[0], r[1] + d); ctx.stroke(); }
  const g = rastgele(44); for (let i = 0; i < 18; i++) { const u = u0 + (u1 - u0) * ((g() + t * 0.16) % 1), p = nk(u); parilti(ctx, p[0] + (g() - 0.5) * 60 * w, p[1] + (g() - 0.5) * 60 * w, (7 + 9 * g()) * w, 0.9 * Math.abs(Math.sin(t * 2.4 + i * 1.7)), '#fff0b8'); } ctx.restore();
}
function nar(ctx, x, y, r, c = '#b5423a') { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = 'rgba(70,20,16,0.8)'; ctx.lineWidth = 3.5; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.9); ctx.lineTo(-r * 0.36, -r * 1.35); ctx.lineTo(-r * 0.1, -r * 1.12); ctx.lineTo(0, -r * 1.4); ctx.lineTo(r * 0.1, -r * 1.12); ctx.lineTo(r * 0.36, -r * 1.35); ctx.lineTo(r * 0.3, -r * 0.9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,220,190,0.5)'; ctx.beginPath(); ctx.ellipse(-r * 0.36, -r * 0.34, r * 0.24, r * 0.15, -0.7, 0, 7); ctx.fill(); ctx.restore(); }
function testi(ctx, x, y, s, ren = '#c07a4c') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(66,36,20,0.85)'; ctx.lineWidth = 5; ctx.lineWidth = 9; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q * 16, -168); ctx.bezierCurveTo(q * 66, -168, q * 62, -118, q * 44, -104); ctx.stroke(); } ctx.lineWidth = 5; const g = ctx.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, hexKar(ren, '#ffe0b0', 0.4)); g.addColorStop(0.6, ren); g.addColorStop(1, hexKar(ren, '#4a2416', 0.4)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-18, -184); ctx.lineTo(18, -184); ctx.lineTo(16, -140); ctx.bezierCurveTo(74, -112, 60, -14, 22, 0); ctx.lineTo(-22, 0); ctx.bezierCurveTo(-60, -14, -74, -112, -16, -140); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.save(); ctx.clip(); for (const [y, h, c] of [[-108, 12, LAC], [-92, 6, ALT], [-54, 10, LAL]]) { ctx.fillStyle = c; ctx.fillRect(-90, y, 180, h); } ctx.restore(); ctx.beginPath(); ctx.ellipse(0, -184, 22, 7, 0, 0, 7); ctx.fillStyle = ren; ctx.fill(); ctx.stroke(); ctx.restore(); }
// yandan başlıklar: sarık, takke, başörtüsü, kısa saç, at kuyruğu, kel; nurlu ise yüz örtüsü de iner
function yanBaslikTemel(ctx, K, R, f, har) {
  const s = K.sac, sac = (renk) => { ctx.beginPath(); ctx.moveTo(-0.2 * R, -0.1 * R); ctx.quadraticCurveTo(-0.32 * R, 0.1 * R, -0.34 * R, 0.34 * R); ctx.quadraticCurveTo(-0.62 * R, 0.72 * R, -0.86 * R, 0.5 * R); ctx.bezierCurveTo(-1.2 * R, 0.0, -1.08 * R, -1.14 * R, 0.0, -1.14 * R); ctx.bezierCurveTo(0.56 * R, -1.14 * R, 0.92 * R, -0.82 * R, 0.84 * R, -0.42 * R); ctx.quadraticCurveTo(0.5 * R, -0.5 * R, 0.1 * R, -0.4 * R); ctx.closePath(); boya(ctx, renk, KONTUR, LW * 0.9); };
  if (s.tip === 'takke') { sac(s.renk); const yol = () => { ctx.beginPath(); ctx.moveTo(-1.04 * R, -0.22 * R); ctx.bezierCurveTo(-1.14 * R, -1.1 * R, -0.54 * R, -1.34 * R, -0.02 * R, -1.32 * R); ctx.bezierCurveTo(0.56 * R, -1.32 * R, 0.98 * R, -1.0 * R, 0.88 * R, -0.46 * R); ctx.quadraticCurveTo(0, -0.6 * R, -1.04 * R, -0.22 * R); ctx.closePath(); }; yol(); boya(ctx, s.takke, KONTUR, LW); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.moveTo(-1.02 * R, -0.42 * R); ctx.quadraticCurveTo(0, -0.8 * R, 0.86 * R, -0.66 * R); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(0.3 * R, -1.04 * R, 0.2 * R, 0.09 * R, 0.4, 0, 7); ctx.fill(); }
  else if (s.tip === 'kisa') { sac(s.renk); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.arc(0, -0.2 * R, 0.78 * R, -1.4, -0.7); ctx.stroke(); }
  else if (s.tip === 'atkuyrugu') { const q = 0.12 * Math.sin(f * 2) * har; ctx.beginPath(); ctx.moveTo(-0.78 * R, -0.62 * R); ctx.bezierCurveTo((-1.6 - q) * R, -0.7 * R, (-1.7 - q) * R, 0.3 * R, (-1.36 - q) * R, 0.86 * R); ctx.bezierCurveTo((-1.3 - q) * R, 0.2 * R, -1.1 * R, -0.1 * R, -0.86 * R, -0.24 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.9); sac(s.renk); }
  else if (s.tip === 'basortu') { ctx.beginPath(); ctx.moveTo(0.72 * R, -0.82 * R); ctx.bezierCurveTo(0.3 * R, -1.4 * R, -1.0 * R, -1.34 * R, -1.18 * R, -0.2 * R); ctx.bezierCurveTo(-1.24 * R, 0.6 * R, -1.3 * R, 1.2 * R, -1.42 * R, 1.86 * R); ctx.quadraticCurveTo(-0.2 * R, 2.2 * R, 0.86 * R, 1.74 * R); ctx.quadraticCurveTo(0.7 * R, 1.3 * R, 0.62 * R, 0.98 * R); ctx.bezierCurveTo(0.16 * R, 0.86 * R, 0.02 * R, 0.2 * R, 0.12 * R, -0.2 * R); ctx.quadraticCurveTo(0.24 * R, -0.66 * R, 0.72 * R, -0.82 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.06 * R; for (const [a, b, c, d, e, g] of [[-0.9, 0.3, -0.5, 1.1, 0.3, 1.3], [-1.0, 0.8, -0.6, 1.5, 0.3, 1.62], [-0.8, -0.7, -0.5, -0.2, -0.3, 0.6]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(c * R, d * R, e * R, g * R); ctx.stroke(); } }
  else if (s.tip === 'fes') { sac(s.renk); const yol = () => { ctx.beginPath(); ctx.moveTo(-0.98 * R, -0.5 * R); ctx.quadraticCurveTo(-0.1 * R, -0.42 * R, 0.8 * R, -0.72 * R); ctx.lineTo(0.42 * R, -1.6 * R); ctx.quadraticCurveTo(-0.2 * R, -1.62 * R, -0.8 * R, -1.4 * R); ctx.closePath(); }; yol(); boya(ctx, s.fes, KONTUR, LW); ctx.save(); yol(); ctx.clip(); ctx.fillStyle = s.fesKoyu; ctx.fillRect(-1.2 * R, -1.8 * R, 0.5 * R, 2 * R); ctx.restore(); ctx.beginPath(); ctx.ellipse(-0.19 * R, -1.51 * R, 0.62 * R, 0.1 * R, -0.16, 0, 7); boya(ctx, s.fesIsik, KONTUR, LW * 0.8); const q = 0.08 * Math.sin(f * 2) * har; ctx.strokeStyle = s.pus; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.moveTo(-0.19 * R, -1.54 * R); ctx.quadraticCurveTo(-0.9 * R, -1.6 * R, (-1.0 + q) * R, -0.86 * R); ctx.stroke(); ctx.lineWidth = 0.16 * R; ctx.beginPath(); ctx.moveTo((-1.0 + q) * R, -0.86 * R); ctx.lineTo((-1.02 + q * 1.4) * R, -0.56 * R); ctx.stroke(); }
  else if (s.tip === 'kel') { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(0.1 * R, -0.72 * R, 0.26 * R, 0.12 * R, 0, 0, 7); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(-0.24 * R, -0.12 * R); ctx.quadraticCurveTo(-0.36 * R, 0.3 * R, -0.6 * R, 0.6 * R); ctx.quadraticCurveTo(-0.98 * R, 0.4 * R, -0.96 * R, -0.3 * R); ctx.lineTo(-0.2 * R, -0.4 * R); ctx.closePath(); boya(ctx, s.sac, KONTUR, LW * 0.8);
    ctx.beginPath(); ctx.moveTo(-1.08 * R, -0.24 * R); ctx.bezierCurveTo(-1.4 * R, -1.1 * R, -0.7 * R, -1.62 * R, -0.05 * R, -1.6 * R); ctx.bezierCurveTo(0.7 * R, -1.6 * R, 1.18 * R, -1.1 * R, 0.96 * R, -0.42 * R); ctx.quadraticCurveTo(0, -0.62 * R, -1.08 * R, -0.24 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.07 * R; for (const [a, b, d, e, m, n] of [[-1.1, -0.5, 0.9, -0.8, 0, -0.95], [-1.1, -0.82, 0.8, -1.12, 0, -1.25], [-0.8, -1.2, 0.5, -1.42, -0.1, -1.5]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(m * R, n * R, d * R, e * R); ctx.stroke(); } }
}

function yanBaslik(ctx, K, R, f, har) { yanBaslikTemel(ctx, K, R, f, har); if (K.nurlu) ortuYan(ctx, R); }
// yüz örtüsü: yüzün hiçbir çizgisi görünmez, yalnız beyaz örtü ve yumuşak nur
function ortuBoya(ctx, R, yol, kat) { yol(); ctx.fillStyle = gradD(ctx, -0.9 * R, 1.9 * R, [[0, '#fffef6'], [0.55, '#fbf4e0'], [1, '#e6d9ba']]); ctx.fill(); ctx.strokeStyle = 'rgba(96,72,48,0.55)'; ctx.lineWidth = LW * 0.8; ctx.stroke(); ctx.save(); yol(); ctx.clip(); ctx.strokeStyle = 'rgba(160,132,92,0.35)'; ctx.lineWidth = 0.05 * R; ctx.lineCap = 'round'; for (const [a, b, c, d, e, g] of kat) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(c * R, d * R, e * R, g * R); ctx.stroke(); } ctx.restore(); }
function ortuOn(ctx, R, t) {
  const d = 0.05 * Math.sin(t * 1.2), yol = () => { ctx.beginPath(); ctx.moveTo(-0.87 * R, -0.24 * R); ctx.bezierCurveTo(-0.66 * R, -1.0 * R, 0.66 * R, -1.0 * R, 0.87 * R, -0.24 * R); ctx.bezierCurveTo(0.99 * R, 0.5 * R, 0.9 * R, 1.1 * R, (0.98 + d) * R, 1.72 * R); ctx.quadraticCurveTo((0.5 + d) * R, 2.02 * R, d * R, 1.86 * R); ctx.quadraticCurveTo((-0.5 + d) * R, 2.04 * R, (-0.98 + d) * R, 1.7 * R); ctx.bezierCurveTo(-0.9 * R, 1.1 * R, -0.99 * R, 0.5 * R, -0.87 * R, -0.24 * R); ctx.closePath(); };
  ortuBoya(ctx, R, yol, [[-0.5, 0.9, -0.62, 1.4, -0.56 + d, 1.9], [0.5, 0.9, 0.62, 1.4, 0.56 + d, 1.9], [-0.12, 1.1, -0.16, 1.5, -0.1 + d, 1.88], [0.2, 1.2, 0.24, 1.5, 0.22 + d, 1.88]]);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0.12 * R, 1.55 * R, '#fff3cc', 0.75 + 0.08 * Math.sin(t * 1.4)); hale(ctx, 0, 0.12 * R, 0.8 * R, '#ffffff', 0.8); ctx.restore(); nurIsaret(ctx, 0, 0.2 * R, R);
}
function ortuYan(ctx, R) {
  const yol = () => { ctx.beginPath(); ctx.moveTo(0.70 * R, -0.84 * R); ctx.bezierCurveTo(1.0 * R, -0.5 * R, 1.24 * R, 0.1 * R, 1.16 * R, 0.6 * R); ctx.bezierCurveTo(1.12 * R, 1.0 * R, 1.16 * R, 1.4 * R, 1.06 * R, 1.8 * R); ctx.quadraticCurveTo(0.7 * R, 2.0 * R, 0.34 * R, 1.76 * R); ctx.bezierCurveTo(0.42 * R, 1.2 * R, 0.04 * R, 0.7 * R, 0.06 * R, 0.1 * R); ctx.quadraticCurveTo(0.1 * R, -0.56 * R, 0.70 * R, -0.84 * R); ctx.closePath(); };
  ortuBoya(ctx, R, yol, [[0.4, 0.8, 0.62, 1.2, 0.56, 1.8], [0.8, 0.9, 0.9, 1.3, 0.84, 1.86]]);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0.56 * R, 0.1 * R, 1.35 * R, '#fff3cc', 0.72); hale(ctx, 0.6 * R, 0.1 * R, 0.66 * R, '#ffffff', 0.8); ctx.restore(); nurIsaret(ctx, 0.62 * R, 0.2 * R, 0.86 * R);
}
// başın ardındaki ince altın hâle (minyatürlerdeki nur alevi gibi, yumuşak)
function nurHale(ctx, x, y, R, t, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; hale(ctx, x, y, R * 2.9, '#ffe6a4', 0.6); ctx.translate(x, y); for (let i = 0; i < 22; i++) { const q = -Math.PI / 2 + (i - 10.5) / 22 * Math.PI * 2, u = 0.5 - 0.5 * Math.sin(q), L = R * (1.62 + 0.62 * u * u + 0.07 * Math.sin(t * 1.3 + i * 1.9)), gr = ctx.createRadialGradient(0, 0, R, 0, 0, L); gr.addColorStop(0, 'rgba(255,236,176,0.55)'); gr.addColorStop(0.6, 'rgba(255,226,150,0.30)'); gr.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = gr; ctx.save(); ctx.rotate(q); ctx.beginPath(); ctx.moveTo(0.8 * R, -0.24 * R); ctx.quadraticCurveTo(1.3 * R, -0.26 * R, L, 0.03 * R * Math.sin(t + i)); ctx.quadraticCurveTo(1.3 * R, 0.26 * R, 0.8 * R, 0.24 * R); ctx.fill(); ctx.restore(); } ctx.restore();
}
// örtünün nuru, ışık-gölge katından sonra en üste iner
let NUR_YERI = [];
const nurIsaret = (ctx, x, y, R) => { const m = ctx.getTransform(); NUR_YERI.push([m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f, R * Math.hypot(m.a, m.b)]); };
function isikliNur(ctx, ciz, o) { NUR_YERI = []; isikli(ctx, ciz, o); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; for (const [x, y, R] of NUR_YERI) { hale(ctx, x, y, R * 1.9, '#ffe9b4', 0.55); hale(ctx, x, y, R * 1.0, '#fffdf2', 0.7); } ctx.restore(); }
const FT = KARAKTER.fatma;
// Hz. Fâtıma: önden (diz: oturur), yandan, arkadan
function fatOn(g, x, z, R, t, o = {}) {
  const p = o.diz ? cokmus(x, z, R, t, 0.4) : dur(x, z, R, t, 0.4); golge(g, x, z + 4, R * (o.diz ? 2.6 : 1.9), 0.4); p.egim = o.egim || 0; p.basEgim = o.basEgim || 0; p.basY = o.basY || 0; p.don = o.don || 0; p.goz = { tip: 'kapali' }; p.agiz = { acik: 0, gulum: 0 }; el(p, o.elA || [-0.34, 1.95], o.elB || [0.34, 1.95], o.aA === undefined ? 46 : o.aA, o.aB === undefined ? -46 : o.aB, o.tipEl || 'acik'); nefes(p, t, 0.8);
  p.onKol = (c, B) => { c.save(); c.translate((p.basX || 0) * R, -(R + 0.3 * B) + (p.basY || 0) * R); c.rotate(derece(p.basEgim || 0)); ortuOn(c, R, t); c.restore(); };
  nurHale(g, p.x + 1.3 * R * Math.sin(derece(p.egim)), p.y - 1.3 * R + (p.basY || 0) * R, R, t); insanCiz(g, FT, p, t); return p;
}
function fatYan(g, x, z, R, yon, t, o = {}) {
  golge(g, x, z + 4, R * 1.9, 0.4); nurHale(g, x + yon * 0.36 * R, z - 7.25 * R, R, t); const p = Object.assign({ x, zemin: z, R, yon, faz: 0.5, har: 0, egim: 1, basEgim: 2, elOn: [1.05, 1.75], elArka: [0.95, 1.9] }, o); return yanKisi(g, FT, p, t);
}
function fatYuru(g, x, z, R, yon, t, v, o = {}) { nurHale(g, x + yon * 0.36 * R, z - 7.25 * R, R, t); return yuruyen(g, FT, x, z, R, t, Object.assign({ yon, v, har: 0.55, egim: 1, basEgim: 2, elOn: [1.0, 1.8], elArka: [0.9, 1.95] }, o)); }
function fatArka(g, x, z, R, t, o = {}) { golge(g, x, z + 4, R * 1.9, 0.4); nurHale(g, x, z - 7.2 * R, R, t, 0.8); return arkaKisi(g, FT, Object.assign({ x, zemin: z, R, faz: 0, har: 0, basEgim: 0.8 * Math.sin(t * 0.8), bagli: true }, o), t); }

// eşikte bekleyen melek: hiçbir suret yok, yalnız gümüşî bir ışık sütunu
function esikNur(ctx, x, y, h, a, t, yer = 1) {
  if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; const s = 1 + 0.03 * Math.sin(t * 1.5);
  ctx.save(); ctx.translate(x, y - h * 0.5); ctx.scale(0.42 * s, 1); hale(ctx, 0, 0, h * 1.0, '#c9dcff', 0.62 * a); hale(ctx, 0, 0, h * 0.74, '#e6efff', 0.72 * a); ctx.scale(0.7, 1.05); hale(ctx, 0, 0, h * 0.56, '#ffffff', 0.85 * a); hale(ctx, 0, 0, h * 0.4, '#fffaf0', 0.6 * a); ctx.restore();
  if (yer) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); hale(ctx, 0, 0, h * 0.62, '#dbe7ff', 0.75 * a); ctx.restore(); }
  ctx.save(); ctx.translate(x, y - h * 0.52); for (let i = 0; i < 9; i++) { const q = i / 9 * Math.PI * 2 + t * 0.05, g = 0.13 + 0.05 * Math.sin(i * 2.3), L = h * (0.78 + 0.16 * Math.sin(i * 1.7 + t * 0.6)), gr = ctx.createRadialGradient(0, 0, h * 0.06, 0, 0, L); gr.addColorStop(0, `rgba(226,236,255,${0.085 * a})`); gr.addColorStop(1, 'rgba(226,236,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(q - g) * L, Math.sin(q - g) * L); ctx.lineTo(Math.cos(q + g) * L, Math.sin(q + g) * L); ctx.closePath(); ctx.fill(); } ctx.restore();
  const r = rastgele(41); for (let i = 0; i < 26; i++) { const v = (t * (0.10 + 0.08 * r()) + r()) % 1, X = x + (r() - 0.5) * h * 0.5 * (1 - 0.4 * v) + 8 * Math.sin(t + i), Y = y - v * h * 1.15, b = Math.sin(v * Math.PI) * a; hale(ctx, X, Y, 9 + 9 * r(), '#ffffff', 0.85 * b); } ctx.restore();
}
// selâmın sesi: havada süzülen altın kıvrımlar (P noktaları boyunca u0..u1)
function selam(ctx, t, P, u, a = 1) { for (const [d, w, k] of [[0, 1.0, 0], [34, 0.7, 1.3], [-30, 0.6, 2.4]]) { const Q = P.map(([x, y], i) => [x + 10 * Math.sin(i + k + t * 0.8), y + d * Math.sin(i * 1.3 + k + t * 0.6)]); kokuIzi(ctx, Q, t, Math.max(0, u - 0.55), Math.min(1, u), a, w); } }
// yavaşça altın ışığa karışıp giden kişi (v: 0 yanında, 1 gitmiş)
function veda(ctx, ciz, v, x, y, h, t) { if (v < 1) { ctx.save(); ctx.globalAlpha = Math.pow(1 - v, 1.3); ciz(ctx); ctx.restore(); } if (v > 0 && v < 1) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const s = Math.sin(v * Math.PI); ctx.save(); ctx.translate(x, y - h * 0.5); ctx.scale(0.5, 1); hale(ctx, 0, 0, h * 0.8, '#ffeec2', 0.7 * s); ctx.restore(); const r = rastgele(13); for (let i = 0; i < 46; i++) { const q = r(), X = x + (r() - 0.5) * h * 0.42 + 26 * Math.sin(t * 1.4 + i), Y = y - q * h - v * v * (120 + 260 * r()); hale(ctx, X, Y, 8 + 10 * r(), '#fff2c8', s * 0.9); } ctx.restore(); } }
// yatakta yatan kişi: başı solda yastıkta, üstünde yorgan
function yatan(g, K, x, y, R, t, renk, desen) {
  const c = '#40291b'; g.save(); g.translate(x, y); g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = LW; g.fillStyle = '#7a4f30'; g.beginPath(); g.roundRect(-2.0 * R, 0.62 * R, 9.3 * R, 0.6 * R, 0.14 * R); g.fill(); g.stroke(); for (const X of [-1.8, 6.7]) { g.beginPath(); g.rect(X * R, 1.2 * R, 0.4 * R, 0.8 * R); g.fill(); g.stroke(); } g.fillStyle = '#efe3c6'; g.beginPath(); g.roundRect(-1.9 * R, 0.0, 9.0 * R, 0.72 * R, 0.24 * R); g.fill(); g.stroke(); g.fillStyle = '#faf2de'; g.beginPath(); g.roundRect(-1.9 * R, -0.62 * R, 2.5 * R, 0.96 * R, 0.4 * R); g.fill(); g.stroke();
  const p = dur(0, 0, R, t, 0.4); p.x = 0.95 * R; p.y = -0.34 * R; p.egim = -87; p.basEgim = 8; p.elA = [0.1, 2.0]; p.elB = [0.3, 2.0]; p.goz = { tip: 'kapali' }; p.agiz = { acik: 0, gulum: 0.35 }; p.kas = { yuk: 0.2, kiz: 0 }; insanCiz(g, K, p, t);
  const n = 0.05 * Math.sin(t * 1.3), yol = () => { g.beginPath(); g.moveTo(1.1 * R, 0.5 * R); g.bezierCurveTo(0.9 * R, -0.6 * R, 1.3 * R, (-1.5 - n) * R, 2.3 * R, (-1.5 - n) * R); g.bezierCurveTo(4.0 * R, (-1.4 - n) * R, 5.2 * R, -1.2 * R, 6.6 * R, -1.44 * R); g.quadraticCurveTo(7.4 * R, -1.2 * R, 7.2 * R, 1.0 * R); g.quadraticCurveTo(4.0 * R, 1.34 * R, 1.2 * R, 1.08 * R); g.closePath(); }; yol(); g.fillStyle = renk; g.fill(); g.save(); yol(); g.clip(); g.fillStyle = desen; for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { g.beginPath(); g.arc((1.9 + i + (k % 2) * 0.5) * R, (-0.9 + k * 0.68) * R, 0.15 * R, 0, 7); g.fill(); } g.fillStyle = '#f6ead0'; g.beginPath(); g.moveTo(0.6 * R, 1.2 * R); g.bezierCurveTo(0.7 * R, -0.6 * R, 1.0 * R, -1.7 * R, 2.3 * R, -1.8 * R); g.lineTo(2.3 * R, -1.3 * R); g.bezierCurveTo(1.6 * R, -1.2 * R, 1.5 * R, -0.2 * R, 1.7 * R, 1.2 * R); g.closePath(); g.fill(); g.restore(); yol(); g.stroke(); g.restore();
}
function asmaKandil(ctx, x, y, s, a, t, ip = 420 * s) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -160 * s); ctx.lineTo(-22 * s, -20 * s); ctx.moveTo(0, -160 * s); ctx.lineTo(22 * s, -20 * s); ctx.moveTo(0, -ip); ctx.lineTo(0, -160 * s); ctx.stroke(); if (a > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, -26 * s, 210 * s, '#ffc468', 0.8 * a * (1 + 0.05 * Math.sin(t * 9))); ctx.restore(); ctx.fillStyle = `rgba(255,232,160,${a})`; ctx.beginPath(); ctx.moveTo(0, -66 * s); ctx.quadraticCurveTo(15 * s, -34 * s, 0, -20 * s); ctx.quadraticCurveTo(-15 * s, -34 * s, 0, -66 * s); ctx.fill(); } ctx.fillStyle = '#b98a4c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-32 * s, -22 * s); ctx.lineTo(32 * s, -22 * s); ctx.quadraticCurveTo(26 * s, 16 * s, 0, 18 * s); ctx.quadraticCurveTo(-26 * s, 16 * s, -32 * s, -22 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }


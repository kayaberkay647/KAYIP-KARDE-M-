// İNSAN OL — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
    ctx.beginPath(); ctx.moveTo(-0.82 * B, Y - 0.8 * B); ctx.bezierCurveTo(-1.3 * B, Y - 0.1 * B, -1.2 * B, Y + 0.7 * B, -0.9 * B, Y + 0.72 * B); ctx.lineTo(1.7 * B, Y + 0.72 * B); ctx.bezierCurveTo(2.26 * B, Y + 0.66 * B, 2.1 * B, Y - 0.16 * B, 1.5 * B, Y - 0.24 * B); ctx.quadraticCurveTo(1.0 * B, Y - 0.34 * B, 0.76 * B, Y - 0.8 * B); ctx.closePath(); boya(ctx, K.salvar ? K.alt : K.ust.renk, KONTUR, lwE);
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
// koku kurdelesi: havada süzülen altın iz (kokusundan tanımanın çizgisi)
function yuzNokta(K, p, lx, ly) { const c = K.cocuk || 1, a = derece(p.egim || 0), b = derece(p.basEgim || 0), X0 = lx * p.R + (p.don || 0) * 0.08 * p.R, Y0 = ly * p.R, x = X0 * Math.cos(b) - Y0 * Math.sin(b) + (p.basX || 0) * p.R, y = X0 * Math.sin(b) + Y0 * Math.cos(b) - (p.R + 0.3 * p.R * c) + (p.basY || 0) * p.R; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; }
// yanaktan süzülen gözyaşı: u 0..1 (göz pınarı → çene), arkasında parlak iz
function gozYasi(ctx, K, p, yan, u, b = 1) { if (u <= 0 || u >= 1.35) return; const v = Math.min(1, u), q = yumusak(v), iz = yuzNokta(K, p, yan * 0.42, 0.28), son = yuzNokta(K, p, yan * (0.42 + 0.06 * q), 0.28 + 0.52 * q), a = 1 - yumusak(aralik(u, 1.05, 1.35)); ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(190,244,242,0.6)'; ctx.lineWidth = 0.05 * p.R; ctx.beginPath(); ctx.moveTo(...iz); ctx.lineTo(...son); ctx.stroke(); damlaCiz(ctx, son[0], son[1], 0.072 * p.R * b * Math.min(1, u * 5), { hale: 0.45, cizgi: 'rgba(16,84,98,0.5)' }); ctx.restore(); }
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

// seccade: mihraplı, yazısız
function seccade(g, x, y0, y1, w0, w1) { g.save(); g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 5; g.fillStyle = '#7d3434'; g.beginPath(); g.moveTo(x - w0, y0); g.lineTo(x + w0, y0); g.lineTo(x + w1, y1); g.lineTo(x - w1, y1); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); const P = (u, v) => [x + kar(w0, w1, v) * u, kar(y0, y1, v)]; g.fillStyle = '#e2c58c'; g.beginPath(); for (const [i, [u, v]] of [[0, [-0.82, 0.94]], [1, [-0.82, 0.08]], [1, [0.82, 0.08]], [1, [0.82, 0.94]]]) i ? g.lineTo(...P(u, v)) : g.moveTo(...P(u, v)); g.fill(); g.fillStyle = '#2f5f6a'; g.beginPath(); g.moveTo(...P(-0.7, 0.88)); g.lineTo(...P(-0.7, 0.42)); g.quadraticCurveTo(...P(-0.5, 0.2), ...P(0, 0.12)); g.quadraticCurveTo(...P(0.5, 0.2), ...P(0.7, 0.42)); g.lineTo(...P(0.7, 0.88)); g.closePath(); g.fill(); g.restore(); g.strokeStyle = '#e2c58c'; g.lineWidth = 4; for (let i = 0; i < 22; i++) { const u = -0.96 + i * 1.92 / 21; g.beginPath(); g.moveTo(...P(u, 1)); g.lineTo(x + w1 * u, y1 + 16); g.stroke(); } g.restore(); }
// dağınık, rüzgârda savrulan saç (önden, yandan, arkadan)
function daginSac(ctx, K, R) {
  const s = K.sac, Q = (a, b, c, d) => ctx.quadraticCurveTo(a * R, b * R, c * R, d * R); ctx.beginPath(); ctx.moveTo(-1.0 * R, 0.12 * R); Q(-1.14, -0.3, -1.06, -0.62); Q(-1.2, -0.7, -1.24, -0.84); Q(-1.02, -0.88, -0.86, -1.02); Q(-0.88, -1.2, -0.8, -1.32); Q(-0.6, -1.22, -0.42, -1.22); Q(-0.3, -1.42, -0.06, -1.48); Q(-0.08, -1.34, 0.1, -1.27); Q(0.3, -1.42, 0.6, -1.4); Q(0.52, -1.26, 0.68, -1.12); Q(0.92, -1.12, 1.1, -0.98); Q(1.0, -0.84, 1.04, -0.62); Q(1.14, -0.3, 1.0, 0.12);
  ctx.lineTo(0.9 * R, 0.02 * R); Q(0.94, -0.3, 0.8, -0.5); Q(0.72, -0.42, 0.56, -0.38); Q(0.56, -0.5, 0.44, -0.62); Q(0.28, -0.44, 0.04, -0.38); Q(0.08, -0.52, -0.02, -0.62); Q(-0.22, -0.44, -0.5, -0.38); Q(-0.46, -0.5, -0.54, -0.6); Q(-0.88, -0.4, -0.9, 0.02); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.isik; ctx.lineCap = 'round'; ctx.lineWidth = 0.075 * R; ctx.beginPath(); ctx.arc(-0.06 * R, -0.24 * R, 0.82 * R, derece(-152), derece(-116)); ctx.stroke(); ctx.beginPath(); ctx.arc(0.1 * R, -0.3 * R, 0.76 * R, derece(-72), derece(-44)); ctx.stroke();
}
function yanBaslik(ctx, K, R, f, har, p = {}) {
  const s = K.sac, sac = (renk) => { ctx.beginPath(); ctx.moveTo(-0.2 * R, -0.1 * R); ctx.quadraticCurveTo(-0.32 * R, 0.1 * R, -0.34 * R, 0.34 * R); ctx.quadraticCurveTo(-0.62 * R, 0.72 * R, -0.86 * R, 0.5 * R); ctx.bezierCurveTo(-1.2 * R, 0.0, -1.08 * R, -1.14 * R, 0.0, -1.14 * R); ctx.bezierCurveTo(0.56 * R, -1.14 * R, 0.92 * R, -0.82 * R, 0.84 * R, -0.42 * R); ctx.quadraticCurveTo(0.5 * R, -0.5 * R, 0.1 * R, -0.4 * R); ctx.closePath(); boya(ctx, renk, KONTUR, LW * 0.9); };
  if (s.tip === 'takke') { sac(s.renk); const yol = () => { ctx.beginPath(); ctx.moveTo(-1.04 * R, -0.22 * R); ctx.bezierCurveTo(-1.14 * R, -1.1 * R, -0.54 * R, -1.34 * R, -0.02 * R, -1.32 * R); ctx.bezierCurveTo(0.56 * R, -1.32 * R, 0.98 * R, -1.0 * R, 0.88 * R, -0.46 * R); ctx.quadraticCurveTo(0, -0.6 * R, -1.04 * R, -0.22 * R); ctx.closePath(); }; yol(); boya(ctx, s.takke, KONTUR, LW); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.moveTo(-1.02 * R, -0.42 * R); ctx.quadraticCurveTo(0, -0.8 * R, 0.86 * R, -0.66 * R); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(0.3 * R, -1.04 * R, 0.2 * R, 0.09 * R, 0.4, 0, 7); ctx.fill(); }
  else if (s.tip === 'ikili') { const q = 0.24 * Math.sin(f * 2) * har, sr = (p.kos || 0) * 0; ctx.save(); ctx.translate(-0.72 * R, -0.1 * R); ctx.rotate(0.5 + 0.5 * har + q); ikiliKuyruk(ctx, s, R, 1); ctx.restore(); sac(s.renk); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.07 * R; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -0.2 * R, 0.78 * R, -1.5, -0.8); ctx.stroke(); }
  else if (s.tip === 'dagin') { const h = 0.05 * Math.sin(f * 2) * har; ctx.beginPath(); ctx.moveTo(-0.2 * R, -0.1 * R); ctx.quadraticCurveTo(-0.32 * R, 0.1 * R, -0.34 * R, 0.36 * R); ctx.quadraticCurveTo(-0.6 * R, 0.74 * R, -0.84 * R, 0.54 * R); ctx.quadraticCurveTo(-0.94 * R, 0.4 * R, -1.16 * R, 0.36 * R); ctx.quadraticCurveTo(-1.04 * R, 0.14 * R, -1.1 * R, -0.04 * R); ctx.quadraticCurveTo(-1.2 * R, -0.16 * R, -1.36 * R, (-0.2 + h) * R); ctx.quadraticCurveTo(-1.16 * R, -0.4 * R, -1.12 * R, -0.6 * R); ctx.quadraticCurveTo(-1.24 * R, -0.76 * R, -1.3 * R, (-0.86 + h) * R); ctx.quadraticCurveTo(-1.0 * R, -0.9 * R, -0.84 * R, -1.04 * R); ctx.quadraticCurveTo(-0.86 * R, -1.24 * R, -0.8 * R, (-1.36 + h) * R); ctx.quadraticCurveTo(-0.52 * R, -1.24 * R, -0.3 * R, -1.24 * R); ctx.quadraticCurveTo(-0.2 * R, -1.4 * R, -0.06 * R, (-1.46 + h) * R); ctx.quadraticCurveTo(0.1 * R, -1.26 * R, 0.34 * R, -1.18 * R); ctx.quadraticCurveTo(0.8 * R, -1.02 * R, 1.0 * R, -0.62 * R); ctx.quadraticCurveTo(0.92 * R, -0.62 * R, 0.86 * R, -0.36 * R); ctx.quadraticCurveTo(0.74 * R, -0.52 * R, 0.6 * R, -0.54 * R); ctx.quadraticCurveTo(0.56 * R, -0.4 * R, 0.42 * R, -0.3 * R); ctx.quadraticCurveTo(0.36 * R, -0.46 * R, 0.1 * R, -0.42 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.9); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.07 * R; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -0.2 * R, 0.8 * R, -1.3, -0.72); ctx.stroke(); }
  else if (s.tip === 'topuz') { sac(s.renk); ctx.beginPath(); ctx.arc(-0.86 * R, -0.9 * R, 0.42 * R, 0, 7); boya(ctx, s.renk, KONTUR, LW * 0.9); ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.arc(-0.86 * R, -0.9 * R, 0.22 * R, 0.4, 3.8); ctx.stroke(); }
  else if (s.tip === 'kisa') { sac(s.renk); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.arc(0, -0.2 * R, 0.78 * R, -1.4, -0.7); ctx.stroke(); }
  else if (s.tip === 'atkuyrugu' || s.tip === 'uzun') { const q = 0.12 * Math.sin(f * 2) * har; ctx.beginPath(); ctx.moveTo(-0.78 * R, -0.62 * R); ctx.bezierCurveTo((-1.6 - q) * R, -0.7 * R, (-1.7 - q) * R, 0.3 * R, (-1.36 - q) * R, 0.86 * R); ctx.bezierCurveTo((-1.3 - q) * R, 0.2 * R, -1.1 * R, -0.1 * R, -0.86 * R, -0.24 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.9); sac(s.renk); }
  else if (s.tip === 'basortu') { ctx.beginPath(); ctx.moveTo(0.72 * R, -0.82 * R); ctx.bezierCurveTo(0.3 * R, -1.4 * R, -1.0 * R, -1.34 * R, -1.18 * R, -0.2 * R); ctx.bezierCurveTo(-1.24 * R, 0.6 * R, -1.3 * R, 1.2 * R, -1.42 * R, 1.86 * R); ctx.quadraticCurveTo(-0.2 * R, 2.2 * R, 0.86 * R, 1.74 * R); ctx.quadraticCurveTo(0.7 * R, 1.3 * R, 0.62 * R, 0.98 * R); ctx.bezierCurveTo(0.16 * R, 0.86 * R, 0.02 * R, 0.2 * R, 0.12 * R, -0.2 * R); ctx.quadraticCurveTo(0.24 * R, -0.66 * R, 0.72 * R, -0.82 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.06 * R; for (const [a, b, c, d, e, g] of [[-0.9, 0.3, -0.5, 1.1, 0.3, 1.3], [-1.0, 0.8, -0.6, 1.5, 0.3, 1.62], [-0.8, -0.7, -0.5, -0.2, -0.3, 0.6]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(c * R, d * R, e * R, g * R); ctx.stroke(); } }
  else if (s.tip === 'fes') { sac(s.renk); const yol = () => { ctx.beginPath(); ctx.moveTo(-0.98 * R, -0.5 * R); ctx.quadraticCurveTo(-0.1 * R, -0.42 * R, 0.8 * R, -0.72 * R); ctx.lineTo(0.42 * R, -1.6 * R); ctx.quadraticCurveTo(-0.2 * R, -1.62 * R, -0.8 * R, -1.4 * R); ctx.closePath(); }; yol(); boya(ctx, s.fes, KONTUR, LW); ctx.save(); yol(); ctx.clip(); ctx.fillStyle = s.fesKoyu; ctx.fillRect(-1.2 * R, -1.8 * R, 0.5 * R, 2 * R); ctx.restore(); ctx.beginPath(); ctx.ellipse(-0.19 * R, -1.51 * R, 0.62 * R, 0.1 * R, -0.16, 0, 7); boya(ctx, s.fesIsik, KONTUR, LW * 0.8); const q = 0.08 * Math.sin(f * 2) * har; ctx.strokeStyle = s.pus; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.moveTo(-0.19 * R, -1.54 * R); ctx.quadraticCurveTo(-0.9 * R, -1.6 * R, (-1.0 + q) * R, -0.86 * R); ctx.stroke(); ctx.lineWidth = 0.16 * R; ctx.beginPath(); ctx.moveTo((-1.0 + q) * R, -0.86 * R); ctx.lineTo((-1.02 + q * 1.4) * R, -0.56 * R); ctx.stroke(); }
  else if (s.tip === 'kel') { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(0.1 * R, -0.72 * R, 0.26 * R, 0.12 * R, 0, 0, 7); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(-0.24 * R, -0.12 * R); ctx.quadraticCurveTo(-0.36 * R, 0.3 * R, -0.6 * R, 0.6 * R); ctx.quadraticCurveTo(-0.98 * R, 0.4 * R, -0.96 * R, -0.3 * R); ctx.lineTo(-0.2 * R, -0.4 * R); ctx.closePath(); boya(ctx, s.sac, KONTUR, LW * 0.8);
    ctx.beginPath(); ctx.moveTo(-1.08 * R, -0.24 * R); ctx.bezierCurveTo(-1.4 * R, -1.1 * R, -0.7 * R, -1.62 * R, -0.05 * R, -1.6 * R); ctx.bezierCurveTo(0.7 * R, -1.6 * R, 1.18 * R, -1.1 * R, 0.96 * R, -0.42 * R); ctx.quadraticCurveTo(0, -0.62 * R, -1.08 * R, -0.24 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.07 * R; for (const [a, b, d, e, m, n] of [[-1.1, -0.5, 0.9, -0.8, 0, -0.95], [-1.1, -0.82, 0.8, -1.12, 0, -1.25], [-0.8, -1.2, 0.5, -1.42, -0.1, -1.5]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(m * R, n * R, d * R, e * R); ctx.stroke(); } }
}
function arkaBaslik(ctx, K, R, t) {
  const s = K.sac; ctx.beginPath(); ctx.ellipse(0, 0, 0.98 * R, 1.02 * R, 0, 0, 7); boya(ctx, s.tip === 'sarik' || s.tip === 'kel' || s.tip === 'basortu' ? K.deri : s.renk, KONTUR, LW);
  if (s.tip === 'ikili') { ctx.strokeStyle = s.isik; ctx.lineWidth = 0.07 * R; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -0.05 * R, 0.76 * R, -2.4, -1.75); ctx.stroke(); ctx.strokeStyle = 'rgba(60,30,30,0.4)'; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(0, -1.0 * R); ctx.quadraticCurveTo(0.04 * R, 0, 0, 0.98 * R); ctx.stroke(); for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * 0.9 * R, 0.12 * R); ctx.rotate(-q * (0.5 + 0.08 * Math.sin(t * 5 + q))); ikiliKuyruk(ctx, s, R, q); ctx.restore(); } }
  if (s.tip === 'dagin') { ctx.beginPath(); const N = 15; for (let i = 0; i <= N; i++) { const a = Math.PI * (0.84 + 1.32 * i / N), a2 = Math.PI * (0.84 + 1.32 * (i + 0.5) / N), q = 1.22 + 0.07 * Math.sin(i * 2.7); if (!i) ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R); else ctx.quadraticCurveTo(Math.cos(a - 0.1) * 1.06 * R, Math.sin(a - 0.1) * 1.06 * R, Math.cos(a) * 1.04 * R, Math.sin(a) * 1.04 * R); if (i < N) ctx.lineTo(Math.cos(a2) * q * R, Math.sin(a2) * q * R); } ctx.quadraticCurveTo(0, 1.24 * R, -0.88 * R, 0.5 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.08 * R; ctx.lineCap = 'round'; for (const [r0, a, b] of [[0.82, -2.5, -1.9], [0.62, -1.2, -0.7], [0.5, -2.4, -2.0]]) { ctx.beginPath(); ctx.arc(0, -0.05 * R, r0 * R, a, b); ctx.stroke(); } }
  if (s.tip === 'uzun') { const h = 0.03 * Math.sin(t * 1.9); ctx.beginPath(); ctx.moveTo(-0.96 * R, -0.3 * R); ctx.bezierCurveTo(-1.2 * R, 0.5 * R, -1.24 * R, 1.2 * R, (-1.1 + h) * R, 1.7 * R); ctx.quadraticCurveTo(0, 2.0 * R, (1.1 + h) * R, 1.7 * R); ctx.bezierCurveTo(1.24 * R, 1.2 * R, 1.2 * R, 0.5 * R, 0.96 * R, -0.3 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.fillStyle = s.renk; ctx.beginPath(); ctx.ellipse(0, -0.05 * R, 0.94 * R, 0.94 * R, 0, 0, 7); ctx.fill(); ctx.strokeStyle = s.isik; ctx.lineCap = 'round'; ctx.lineWidth = 0.07 * R; for (const q of [-0.6, 0.1, 0.62]) { ctx.beginPath(); ctx.moveTo(q * 0.8 * R, -0.5 * R); ctx.quadraticCurveTo(q * 1.2 * R, 0.4 * R, q * 1.24 * R, 1.3 * R); ctx.stroke(); } }
  if (s.tip === 'topuz') { ctx.beginPath(); ctx.arc(0, -0.98 * R, 0.44 * R, 0, 7); boya(ctx, s.renk, KONTUR, LW * 0.9); ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.arc(0, -0.98 * R, 0.24 * R, 0.4, 3.8); ctx.stroke(); }
  if (s.tip === 'takke' || s.tip === 'kisa' || s.tip === 'atkuyrugu') { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.96 * R, 1.0 * R, 0, 0, 7); ctx.clip(); ctx.fillStyle = K.deri; ctx.beginPath(); ctx.ellipse(0, 1.14 * R, 0.6 * R, 0.32 * R, 0, 0, 7); ctx.fill(); ctx.restore(); }
  if (s.tip === 'takke') { ctx.beginPath(); ctx.moveTo(-1.03 * R, -0.12 * R); ctx.bezierCurveTo(-1.12 * R, -1.0 * R, -0.6 * R, -1.32 * R, 0, -1.32 * R); ctx.bezierCurveTo(0.6 * R, -1.32 * R, 1.12 * R, -1.0 * R, 1.03 * R, -0.12 * R); ctx.quadraticCurveTo(0, 0.12 * R, -1.03 * R, -0.12 * R); ctx.closePath(); boya(ctx, s.takke, KONTUR, LW); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.moveTo(-1.0 * R, -0.34 * R); ctx.quadraticCurveTo(0, -0.1 * R, 1.0 * R, -0.34 * R); ctx.stroke(); }
  else if (s.tip === 'kisa') { ctx.strokeStyle = s.isik; ctx.lineWidth = 0.08 * R; ctx.beginPath(); ctx.arc(0, -0.05 * R, 0.76 * R, -2.4, -1.7); ctx.stroke(); }
  else if (s.tip === 'atkuyrugu') { const q = 0.06 * Math.sin(t * 2.2); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.08 * R; ctx.beginPath(); ctx.arc(0, -0.05 * R, 0.76 * R, -2.4, -1.7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-0.2 * R, -0.2 * R); ctx.bezierCurveTo(-0.56 * R, 0.5 * R, (-0.34 + q) * R, 1.3 * R, q * R, 1.7 * R); ctx.bezierCurveTo((0.34 + q) * R, 1.3 * R, 0.56 * R, 0.5 * R, 0.2 * R, -0.2 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.9); daire(ctx, 0, -0.18 * R, 0.17 * R, K.ust.kusak || s.kurdele || '#e4607a', LW * 0.7); }
  else if (s.tip === 'basortu') { ctx.beginPath(); ctx.moveTo(-1.12 * R, 0.0); ctx.bezierCurveTo(-1.2 * R, -1.0 * R, -0.6 * R, -1.34 * R, 0, -1.34 * R); ctx.bezierCurveTo(0.6 * R, -1.34 * R, 1.2 * R, -1.0 * R, 1.12 * R, 0.0); ctx.quadraticCurveTo(1.26 * R, 1.0 * R, 1.42 * R, 1.8 * R); ctx.quadraticCurveTo(0, 2.6 * R, -1.42 * R, 1.8 * R); ctx.quadraticCurveTo(-1.26 * R, 1.0 * R, -1.12 * R, 0.0); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.06 * R; for (const q of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(q * 0.7 * R, 0.5 * R); ctx.quadraticCurveTo(q * 0.9 * R, 1.3 * R, q * 1.1 * R, 2.0 * R); ctx.stroke(); } }
  else if (s.tip === 'sarik') { ctx.beginPath(); ctx.moveTo(-0.97 * R, -0.1 * R); ctx.quadraticCurveTo(-0.9 * R, 0.86 * R, 0, 0.94 * R); ctx.quadraticCurveTo(0.9 * R, 0.86 * R, 0.97 * R, -0.1 * R); ctx.closePath(); boya(ctx, s.sac, KONTUR, LW * 0.8); ctx.beginPath(); ctx.moveTo(-1.08 * R, -0.16 * R); ctx.bezierCurveTo(-1.24 * R, -1.2 * R, -0.62 * R, -1.62 * R, 0, -1.6 * R); ctx.bezierCurveTo(0.62 * R, -1.62 * R, 1.24 * R, -1.2 * R, 1.08 * R, -0.16 * R); ctx.quadraticCurveTo(0, 0.1 * R, -1.08 * R, -0.16 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.07 * R; for (const [a, b, d, e, m, n] of [[-1.02, -0.4, 1.02, -0.66, 0, -0.2], [-1.06, -0.74, 0.96, -0.98, 0, -0.56], [-0.9, -1.1, 0.7, -1.34, 0, -0.96]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(m * R, n * R, d * R, e * R); ctx.stroke(); } }
}

// ---------------------------------------------------------------- Leylâ: çölde bir serap (arkası dönük, yüzü hiç görünmez; etekleri ışığa karışır)
function leylaIsik(ctx, x, z, s, t, a, yon = 1) {
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, z - 190 * s, 360 * s, '#ffcf88', 0.55); hale(ctx, x, z - 210 * s, 210 * s, '#fff0c4', 0.4); ctx.restore();
  ctx.drawImage(onbellek('leylaHale', 400, 560, g => { g.filter = 'blur(16px)'; g.fillStyle = '#fff4d2'; g.beginPath(); g.ellipse(200, 130, 52, 62, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(140, 180); g.lineTo(262, 180); g.lineTo(310, 480); g.lineTo(90, 480); g.closePath(); g.fill(); }), x - 200 * s, z - 500 * s, 400 * s, 560 * s);
  const D = q => 7 * Math.sin(t * 1.9 + q), w1 = Math.sin(t * 1.7) * 14, w2 = Math.sin(t * 1.3 + 1) * 18, GR = (y0, y1, A, B) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, A); g.addColorStop(0.5, B); g.addColorStop(1, 'rgba(255,214,150,0)'); return g; }; ctx.translate(x, z); ctx.scale(s * yon, s); ctx.lineCap = 'round';
  // rüzgârda uçan uzun tül
  for (const [d, w, c] of [[30, w2, 'rgba(226,132,120,0.62)'], [0, w1, 'rgba(240,160,128,0.86)']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-14, -352 + d); ctx.bezierCurveTo(-96, -350 + d + w * 0.5, -150, -280 + d - w, -262, -300 + d + w); ctx.bezierCurveTo(-190, -240 + d + w, -120, -196 + d, -30, -210 + d); ctx.closePath(); ctx.fill(); }
  // elbise
  ctx.fillStyle = GR(-300, 14, '#b9505a', 'rgba(206,104,92,0.94)'); ctx.beginPath(); ctx.moveTo(-34, -300); ctx.quadraticCurveTo(0, -316, 36, -300); ctx.bezierCurveTo(66, -270, 62, -226, 50, -196); ctx.bezierCurveTo(74, -130, 98 + D(1), -60, 124 + D(2), 14); ctx.lineTo(-124 + D(3), 14); ctx.bezierCurveTo(-96, -64, -72, -130, -50, -196); ctx.bezierCurveTo(-64, -230, -64, -272, -34, -300); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(128,44,60,0.42)'; ctx.lineWidth = 5; for (const [a0, b0, c0] of [[-26, -40, -72], [0, 4, 6 + D(4)], [26, 42, 76]]) { ctx.beginPath(); ctx.moveTo(a0, -190); ctx.quadraticCurveTo(b0, -120, c0, -44); ctx.stroke(); } ctx.fillStyle = '#e6b45e'; ctx.beginPath(); ctx.moveTo(-50, -204); ctx.quadraticCurveTo(0, -190, 50, -204); ctx.lineTo(51, -188); ctx.quadraticCurveTo(0, -174, -51, -188); ctx.closePath(); ctx.fill();
  // kollar: biri göğsünde, biri hafifçe açık
  ctx.strokeStyle = 'rgba(158,62,72,0.95)'; ctx.lineWidth = 27; ctx.lineJoin = 'round'; for (const L of [[[-46, -276], [-70, -222], [-52 , -176]], [[48, -276], [84, -230], [112, -196 + D(5) * 0.6]]]) { ctx.beginPath(); ctx.moveTo(...L[0]); ctx.quadraticCurveTo(...L[1], ...L[2]); ctx.stroke(); } ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(117, -193 + D(5) * 0.6, 12, 0, 7); ctx.fill();
  // beline inen örgü saç ve kısa tül (arkadan)
  ctx.fillStyle = '#4a2a24'; ctx.beginPath(); ctx.moveTo(-24, -330); ctx.bezierCurveTo(-34, -270, -24, -220, -8 + D(6) * 0.5, -150); ctx.quadraticCurveTo(0 + D(6) * 0.5, -138, 8 + D(6) * 0.5, -150); ctx.bezierCurveTo(24, -220, 34, -270, 24, -330); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(214,150,108,0.5)'; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { const y = -290 + k * 23, w = 19 - k * 2.3; ctx.beginPath(); ctx.moveTo(-w, y); ctx.quadraticCurveTo(0, y + 15, w, y - 3); ctx.stroke(); }
  ctx.fillStyle = '#f0b596'; ctx.beginPath(); ctx.moveTo(0, -408); ctx.bezierCurveTo(42, -408, 50, -372, 44, -340); ctx.bezierCurveTo(42, -318, 46, -300, 54, -282); ctx.quadraticCurveTo(0, -262, -54, -282); ctx.bezierCurveTo(-46, -300, -42, -318, -44, -340); ctx.bezierCurveTo(-50, -372, -42, -408, 0, -408); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(176,82,78,0.55)'; for (const q of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(q * 20, -350); ctx.quadraticCurveTo(q * 26, -316, q * 34, -286); ctx.stroke(); } ctx.strokeStyle = '#e6b45e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-43, -350); ctx.quadraticCurveTo(0, -334, 43, -350); ctx.stroke(); ctx.strokeStyle = 'rgba(255,246,214,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-42, -374); ctx.bezierCurveTo(-34, -412, 32, -416, 43, -372); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.globalAlpha *= a; const r = rastgele(9); for (let i = 0; i < 26; i++) { const v = (t * (0.12 + r() * 0.14) + r()) % 1, X = x + (r() - 0.5) * 240 * s - yon * 90 * s * v, Y = z - 10 * s - 400 * s * v; parilti(ctx, X, Y, (3 + r() * 7) * Math.min(1.4, s + 0.3), Math.sin(v * Math.PI) * 0.8, '#fff0c4'); } ctx.restore();
}
// göz bebeğinde parlayan ışık (âşık bakışı)
const gozIsik = (g, p, a, t) => { const [X, Y] = kafaMerkezi(p), dx = (p.don || 0) * 0.08 * p.R; for (const q of [-1, 1]) parilti(g, X + dx + q * 0.38 * p.R - 0.02 * p.R, Y - 0.12 * p.R, 0.07 * p.R, a * (0.75 + 0.25 * Math.sin(t * 3)), '#fff6d8'); };
// yandan seccadede kıyam / secde yerine: arkadan namaz (el bağlı)
const namazArka = (g, K, x, z, R, t, o = {}) => { golge(g, x, z + 4, R * 1.9, 0.42); return arkaKisi(g, K, Object.assign({ x, zemin: z, R, faz: 0, har: 0, egim: 0.3 * Math.sin(t * 0.7), basEgim: 1.0 * Math.sin(t * 0.6), bagli: true }, o), t); };
// önden namaz: el bağlı, gözler secde yerinde
function namazOn(g, K, x, z, R, t, o = {}) { golge(g, x, z + 4, R * 2.0, 0.42); const p = dur(x, z, R, t, 0.6); yuz(p, o.goz || 'kapali', o.bak || [0, 0.8], o.yuk === undefined ? 0.55 : o.yuk, 0, o.gulum || 0); p.basEgim = 1.0 * Math.sin(t * 0.6); p.basY = 0.05; el(p, [-0.30, 1.86], [0.34, 1.7], 42, -46); nefes(p, t, 0.7); if (o.on) o.on(p); insanCiz(g, K, p, t); return p; }


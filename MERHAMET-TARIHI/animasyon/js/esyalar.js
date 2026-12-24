// MERHAMET — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- figürler: gölge, yandan ve arkadan görünüş; ardından eşyalar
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
  if (K.sakal && K.sakal.tip === 'tam') { const sk = K.sakal; ctx.beginPath(); ctx.moveTo(-0.08 * R, 0.02 * R); ctx.quadraticCurveTo(0.02 * R, 0.5 * R, 0.4 * R, 0.44 * R); ctx.quadraticCurveTo(0.7 * R, 0.3 * R, 0.92 * R, 0.42 * R); ctx.quadraticCurveTo(1.02 * R, 0.86 * R, 0.72 * R, 1.14 * R); ctx.quadraticCurveTo(0.2 * R, 1.3 * R, -0.2 * R, 0.78 * R); ctx.quadraticCurveTo(-0.34 * R, 0.4 * R, -0.3 * R, 0.0); ctx.closePath(); boya(ctx, sk.renk, KONTUR, lwE * 0.9); ctx.strokeStyle = sk.gri; ctx.lineWidth = 0.045 * R; for (const q of [0.15, 0.42]) { ctx.beginPath(); ctx.moveTo(q * R, 0.72 * R); ctx.lineTo((q + 0.1) * R, 0.98 * R); ctx.stroke(); } ctx.strokeStyle = '#7a3a34'; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.moveTo(0.62 * R, 0.6 * R); ctx.quadraticCurveTo(0.76 * R, 0.66 * R, 0.9 * R, 0.56 * R); ctx.stroke(); }
  else if (K.sakal) { const sk = K.sakal; ctx.beginPath(); ctx.moveTo(-0.08 * R, 0.0); ctx.quadraticCurveTo(0.0, 0.5 * R, 0.42 * R, 0.46 * R); ctx.quadraticCurveTo(0.86 * R, 0.28 * R, 0.98 * R, 0.52 * R); ctx.bezierCurveTo(1.02 * R, 1.1 * R, 0.86 * R, 1.6 * R, 0.5 * R, 1.86 * R); ctx.bezierCurveTo(-0.1 * R, 1.6 * R, -0.42 * R, 0.9 * R, -0.34 * R, 0.0); ctx.closePath(); boya(ctx, sk.renk, KONTUR, lwE * 0.9); ctx.strokeStyle = sk.golge; ctx.lineWidth = 0.05 * R; for (const q of [0.05, 0.3, 0.55]) { ctx.beginPath(); ctx.moveTo(q * R, 0.74 * R); ctx.quadraticCurveTo((q + 0.16) * R, 1.1 * R, (q + 0.12) * R, 1.42 * R); ctx.stroke(); } }
  else { ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.07 * R; if (p.gul) { ctx.beginPath(); ctx.moveTo(0.5 * R, 0.44 * R); ctx.quadraticCurveTo(0.66 * R, 0.5 * R, 0.84 * R, 0.4 * R); ctx.quadraticCurveTo(0.78 * R, 0.74 * R, 0.6 * R, 0.7 * R); ctx.quadraticCurveTo(0.5 * R, 0.62 * R, 0.5 * R, 0.44 * R); ctx.closePath(); boya(ctx, '#8a343a', KONTUR, 0.05 * R); } else { ctx.beginPath(); ctx.moveTo(0.5 * R, 0.5 * R); ctx.quadraticCurveTo(0.68 * R, 0.62 * R, 0.84 * R, 0.46 * R); ctx.stroke(); } }
  ctx.beginPath(); ctx.ellipse(-0.14 * R, 0.12 * R, 0.19 * R, 0.24 * R, 0, 0, 7); boya(ctx, K.deri, KONTUR, lwE * 0.85); ctx.strokeStyle = K.deriKoyu; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.arc(-0.12 * R, 0.12 * R, 0.09 * R, 1.8, 4.9); ctx.stroke();
  yanBaslik(ctx, K, R, f, har);
  ctx.restore();
  elOn = kolc(p.elOn, false, Math.sin(f)); ctx.restore();
  // ellerin dünya koordinatı
  const dn = ([x, y]) => { const X = x, Y = y - kalcaY, cx = X * Math.cos(eg) - Y * Math.sin(eg), cy = X * Math.sin(eg) + Y * Math.cos(eg) + kalcaY; return [p.x + yon * cx, ny + cy]; };
  ctx.restore(); return { elOn: dn(elOn), elArka: dn(elArka), boyunY: ny };
}
// yandan başlıklar: sarık, takke, başörtüsü, kısa saç, at kuyruğu, kel
function yanBaslik(ctx, K, R, f, har) {
  const s = K.sac, sac = (renk) => { ctx.beginPath(); ctx.moveTo(-0.2 * R, -0.1 * R); ctx.quadraticCurveTo(-0.32 * R, 0.1 * R, -0.34 * R, 0.34 * R); ctx.quadraticCurveTo(-0.62 * R, 0.72 * R, -0.86 * R, 0.5 * R); ctx.bezierCurveTo(-1.2 * R, 0.0, -1.08 * R, -1.14 * R, 0.0, -1.14 * R); ctx.bezierCurveTo(0.56 * R, -1.14 * R, 0.92 * R, -0.82 * R, 0.84 * R, -0.42 * R); ctx.quadraticCurveTo(0.5 * R, -0.5 * R, 0.1 * R, -0.4 * R); ctx.closePath(); boya(ctx, renk, KONTUR, LW * 0.9); };
  if (s.tip === 'takke') { sac(s.renk); const yol = () => { ctx.beginPath(); ctx.moveTo(-1.04 * R, -0.22 * R); ctx.bezierCurveTo(-1.14 * R, -1.1 * R, -0.54 * R, -1.34 * R, -0.02 * R, -1.32 * R); ctx.bezierCurveTo(0.56 * R, -1.32 * R, 0.98 * R, -1.0 * R, 0.88 * R, -0.46 * R); ctx.quadraticCurveTo(0, -0.6 * R, -1.04 * R, -0.22 * R); ctx.closePath(); }; yol(); boya(ctx, s.takke, KONTUR, LW); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.moveTo(-1.02 * R, -0.42 * R); ctx.quadraticCurveTo(0, -0.8 * R, 0.86 * R, -0.66 * R); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(0.3 * R, -1.04 * R, 0.2 * R, 0.09 * R, 0.4, 0, 7); ctx.fill(); }
  else if (s.tip === 'kisa') { sac(s.renk); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.arc(0, -0.2 * R, 0.78 * R, -1.4, -0.7); ctx.stroke(); }
  else if (s.tip === 'atkuyrugu') { const q = 0.12 * Math.sin(f * 2) * har; ctx.beginPath(); ctx.moveTo(-0.78 * R, -0.62 * R); ctx.bezierCurveTo((-1.6 - q) * R, -0.7 * R, (-1.7 - q) * R, 0.3 * R, (-1.36 - q) * R, 0.86 * R); ctx.bezierCurveTo((-1.3 - q) * R, 0.2 * R, -1.1 * R, -0.1 * R, -0.86 * R, -0.24 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.9); sac(s.renk); }
  else if (s.tip === 'basortu') { ctx.beginPath(); ctx.moveTo(0.72 * R, -0.82 * R); ctx.bezierCurveTo(0.3 * R, -1.4 * R, -1.0 * R, -1.34 * R, -1.18 * R, -0.2 * R); ctx.bezierCurveTo(-1.24 * R, 0.6 * R, -1.3 * R, 1.2 * R, -1.42 * R, 1.86 * R); ctx.quadraticCurveTo(-0.2 * R, 2.2 * R, 0.86 * R, 1.74 * R); ctx.quadraticCurveTo(0.7 * R, 1.3 * R, 0.62 * R, 0.98 * R); ctx.bezierCurveTo(0.16 * R, 0.86 * R, 0.02 * R, 0.2 * R, 0.12 * R, -0.2 * R); ctx.quadraticCurveTo(0.24 * R, -0.66 * R, 0.72 * R, -0.82 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.06 * R; for (const [a, b, c, d, e, g] of [[-0.9, 0.3, -0.5, 1.1, 0.3, 1.3], [-1.0, 0.8, -0.6, 1.5, 0.3, 1.62], [-0.8, -0.7, -0.5, -0.2, -0.3, 0.6]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(c * R, d * R, e * R, g * R); ctx.stroke(); } }
  else if (s.tip === 'kel') { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(0.1 * R, -0.72 * R, 0.26 * R, 0.12 * R, 0, 0, 7); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(-0.24 * R, -0.12 * R); ctx.quadraticCurveTo(-0.36 * R, 0.3 * R, -0.6 * R, 0.6 * R); ctx.quadraticCurveTo(-0.98 * R, 0.4 * R, -0.96 * R, -0.3 * R); ctx.lineTo(-0.2 * R, -0.4 * R); ctx.closePath(); boya(ctx, s.sac, KONTUR, LW * 0.8);
    ctx.beginPath(); ctx.moveTo(-1.08 * R, -0.24 * R); ctx.bezierCurveTo(-1.4 * R, -1.1 * R, -0.7 * R, -1.62 * R, -0.05 * R, -1.6 * R); ctx.bezierCurveTo(0.7 * R, -1.6 * R, 1.18 * R, -1.1 * R, 0.96 * R, -0.42 * R); ctx.quadraticCurveTo(0, -0.62 * R, -1.08 * R, -0.24 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.golge; ctx.lineWidth = 0.07 * R; for (const [a, b, d, e, m, n] of [[-1.1, -0.5, 0.9, -0.8, 0, -0.95], [-1.1, -0.82, 0.8, -1.12, 0, -1.25], [-0.8, -1.2, 0.5, -1.42, -0.1, -1.5]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(m * R, n * R, d * R, e * R); ctx.stroke(); } }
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
// ---------------------------------------------------------------- arkadan görünüş (el ele yürüyüş)
function arkaKisi(ctx, K, p, t) {
  const c = K.cocuk || 1, R = p.R, B = R * c, s1 = Math.sin(p.faz || 0), har = p.har === undefined ? 1 : p.har, y0 = p.zemin - 5.86 * B - Math.abs(s1) * 0.06 * B * har;
  ctx.save(); ctx.translate(p.x, y0); ctx.rotate(derece((p.egim || 0) + 1.6 * s1 * har));
  const ba = { A: [-0.5, 5.55 - 0.24 * Math.max(0, s1) * har], B: [0.5, 5.55 - 0.24 * Math.max(0, -s1) * har] };
  const kol = (yon, h) => { const om = [yon * 0.96 * (K.omuz || 1) * B, 0.34 * B], { dirsek, el } = dirsekHesap(om, [h[0] * B, h[1] * B], 1.25 * B, 1.15 * B, yon); tup(ctx, [om, dirsek, el], 0.52 * B, K.ust.renk); ctx.beginPath(); ctx.arc(el[0], el[1], 0.27 * B, 0, 7); boya(ctx, K.deri, KONTUR, LW * 0.85); return el; };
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

// ---------------------------------------------------------------- su, gözyaşı ve hikâyenin eşyaları (turkuaz: tek canlı renk)
function damlaYol(ctx, s) { ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.bezierCurveTo(s * 0.24, -s * 0.9, s * 0.9, -s * 0.42, s * 0.9, s * 0.18); ctx.bezierCurveTo(s * 0.9, s * 0.74, s * 0.48, s, 0, s); ctx.bezierCurveTo(-s * 0.48, s, -s * 0.9, s * 0.74, -s * 0.9, s * 0.18); ctx.bezierCurveTo(-s * 0.9, -s * 0.42, -s * 0.24, -s * 0.9, 0, -s * 1.5); ctx.closePath(); }
function damlaCiz(ctx, x, y, s, o = {}) {
  if (s < 0.5) return; ctx.save(); ctx.translate(x, y); if (o.hale) hale(ctx, 0, 0, s * 5, o.hr || '#bff6f2', o.hale); ctx.rotate(o.aci || 0); ctx.scale(1, o.boy || 1); damlaYol(ctx, s); const g = ctx.createRadialGradient(-s * 0.25, s * 0.3, s * 0.05, 0, s * 0.1, s * 1.4); const [a, b, c] = o.renk || ['#d9fffb', '#4fcfd2', '#1c8f9c']; g.addColorStop(0, a); g.addColorStop(0.45, b); g.addColorStop(1, c); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = o.cizgi || 'rgba(16,84,98,0.75)'; ctx.lineWidth = Math.max(1.2, s * 0.08); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.ellipse(-s * 0.4, -s * 0.06, s * 0.13, s * 0.3, 0.42, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(s * 0.34, s * 0.5, s * 0.1, 0, 7); ctx.fill(); ctx.restore();
}
function halkalar(ctx, x, y, r, u, yas = 0.3, renk = '#bff3ef') { for (let k = 0; k < 3; k++) { const v = u * 1.5 - k * 0.22; if (v <= 0 || v >= 1) continue; ctx.strokeStyle = rgba(renk, 0.85 * (1 - v)); ctx.lineWidth = 2 + 5 * (1 - v); ctx.beginPath(); ctx.ellipse(x, y, r * v, r * v * yas, 0, 0, 7); ctx.stroke(); } }
function suAkisi(ctx, x0, y0, x1, y1, w, t, a = 1) {    // ibrikten süzülen su
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; const dx = x1 - x0, n = 22, sol = [], sag = []; for (let i = 0; i <= n; i++) { const u = i / n, X = x0 + dx * Math.min(1, u * 1.7 - 0.7 * u * u), Y = y0 + (y1 - y0) * (0.18 * u + 0.82 * u * u), q = w * (1 - 0.35 * u) + Math.sin(u * 16 - t * 15) * w * 0.12; sol.push([X - q / 2, Y]); sag.push([X + q / 2, Y]); }
  const yol = () => { ctx.beginPath(); ctx.moveTo(...sol[0]); for (const p of sol) ctx.lineTo(...p); for (const p of sag.reverse()) ctx.lineTo(...p); sag.reverse(); ctx.closePath(); }; yol(); const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#b9f2ee'); g.addColorStop(0.5, '#5ed2d4'); g.addColorStop(1, '#3db7bf'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(16,96,110,0.6)'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = w * 0.14; ctx.beginPath(); for (let i = 1; i < n; i++) { const p = sol[i], X = p[0] + w * (0.3 + 0.08 * Math.sin(i - t * 12)); i > 1 ? ctx.lineTo(X, p[1]) : ctx.moveTo(X, p[1]); } ctx.stroke();
  const r = rastgele(6); for (let i = 0; i < 12; i++) { const u = (t * (1.5 + r() * 0.8) + r()) % 1, s = r() < 0.5 ? -1 : 1, vx = 30 + r() * 80; ctx.globalAlpha = a * (1 - u); damlaCiz(ctx, x1 + s * vx * u, y1 - Math.sin(u * Math.PI) * (30 + r() * 50), 4 + r() * 5); } ctx.restore();
}
function ibrikCiz(ctx, x, y, s, aci) {       // bakır ibrik: ağzı solda; (x, y) gövde ortası; döndürülünce ağzın yerini verir
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const k = '#5a2f1a', lw = 6;
  const kol = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(34, -112); ctx.bezierCurveTo(120, -130, 128, 10, 72, 34); ctx.stroke(); }; kol(24, k); kol(13, '#c07a46'); const em = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-64, 20); ctx.bezierCurveTo(-128, 20, -112, -76, -156, -104); ctx.stroke(); }; em(34, k); em(23, '#c98350');
  const g = ctx.createLinearGradient(-86, 0, 86, 0); g.addColorStop(0, '#e6a870'); g.addColorStop(0.35, '#cd8650'); g.addColorStop(1, '#8a4a28'); const yol = () => { ctx.beginPath(); ctx.moveTo(-30, -124); ctx.quadraticCurveTo(-22, -86, -42, -62); ctx.bezierCurveTo(-104, -28, -100, 66, -44, 92); ctx.lineTo(-52, 112); ctx.lineTo(52, 112); ctx.lineTo(44, 92); ctx.bezierCurveTo(100, 66, 104, -28, 42, -62); ctx.quadraticCurveTo(22, -86, 30, -124); ctx.closePath(); }; yol(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = k; ctx.lineWidth = lw; ctx.stroke();
  ctx.save(); yol(); ctx.clip(); ctx.strokeStyle = 'rgba(90,44,22,0.6)'; ctx.lineWidth = 4; for (const q of [-50, 60, 74]) { ctx.beginPath(); ctx.moveTo(-110, q); ctx.quadraticCurveTo(0, q + 18, 110, q); ctx.stroke(); } for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * 28, 20 + 8 * Math.cos(i), 12, Math.PI, 0); ctx.stroke(); } ctx.fillStyle = 'rgba(255,236,200,0.5)'; ctx.beginPath(); ctx.ellipse(-44, 2, 11, 38, 0.2, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#d08e58'; ctx.strokeStyle = k; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(0, -126, 36, 11, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-28, -130); ctx.quadraticCurveTo(0, -172, 28, -130); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -160, 9, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  const c = Math.cos(aci), q = Math.sin(aci), X = -160 * s, Y = -110 * s; return [x + X * c - Y * q, y + X * q + Y * c];
}
function guvercin(ctx, x, y, s, t, faz = 0, yon = 1, konmus = 0) {     // beyaz güvercin
  const k = konmus ? 0.1 : Math.sin(t * 9 + faz); ctx.save(); ctx.translate(x, y); ctx.scale(s * yon, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(96,78,62,0.7)'; ctx.lineWidth = 3;
  const kanat = (c, d) => { ctx.save(); ctx.translate(-2, -10); ctx.rotate(d); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(18, 4); ctx.bezierCurveTo(10, -36 * k - 14, -24, -74 * k - 16, -56, -82 * k - 8); ctx.quadraticCurveTo(-50, -56 * k - 2, -62, -50 * k); ctx.quadraticCurveTo(-48, -34 * k + 4, -54, -22 * k + 8); ctx.quadraticCurveTo(-34, -6 * k + 12, -20, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  if (!konmus) kanat('#e4dccd', 0.25); ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.moveTo(-46, 8); ctx.lineTo(-86, 2); ctx.lineTo(-78, 14); ctx.lineTo(-88, 22); ctx.quadraticCurveTo(-46, 30, -8, 24); ctx.bezierCurveTo(24, 20, 36, 2, 42, -10); ctx.bezierCurveTo(50, -14, 54, -24, 44, -32); ctx.bezierCurveTo(32, -40, 20, -32, 16, -20); ctx.quadraticCurveTo(-10, -20, -46, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d98a5a'; ctx.beginPath(); ctx.moveTo(49, -26); ctx.lineTo(62, -20); ctx.lineTo(48, -18); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#3a2214'; ctx.beginPath(); ctx.arc(38, -25, 3.4, 0, 7); ctx.fill();
  if (konmus) { ctx.fillStyle = '#efe8da'; ctx.beginPath(); ctx.moveTo(16, -8); ctx.bezierCurveTo(-6, -18, -46, -4, -70, 10); ctx.quadraticCurveTo(-30, 24, 2, 14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#d98a5a'; ctx.lineWidth = 3.5; for (const q of [-8, 4]) { ctx.beginPath(); ctx.moveTo(q, 24); ctx.lineTo(q + 2, 38); ctx.stroke(); } } else kanat('#ffffff', 0); ctx.restore();
}
// koku kurdelesi: havada süzülen altın iz (kokusundan tanımanın çizgisi)
function kokuIzi(ctx, P, t, u0, u1, a = 1, w = 1) {
  if (a <= 0.01 || u1 <= u0) return; const n = 70, nk = u => { const q = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), f = q - i, p = k => P[Math.max(0, Math.min(P.length - 1, k))], c = d => { const [a0, b0, c0, d0] = [p(i - 1)[d], p(i)[d], p(i + 1)[d], p(i + 2)[d]]; return 0.5 * (2 * b0 + (c0 - a0) * f + (2 * a0 - 5 * b0 + 4 * c0 - d0) * f * f + (3 * b0 - a0 - 3 * c0 + d0) * f * f * f); }; return [c(0) + 10 * w * Math.sin(u * 11 - t * 2), c(1) + 14 * w * Math.sin(u * 9 - t * 2.4)]; };
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; for (const [of, k, c, q] of [[0, 34, '#ffe39a', 0.16], [0, 13, '#ffd870', 0.55], [16, 7, '#fff3c8', 0.8], [-14, 5, '#f3bd55', 0.7]]) for (let i = 0; i < n; i++) { const v = i / n, u = u0 + (u1 - u0) * v, u2 = u0 + (u1 - u0) * (i + 1) / n, z = Math.sin(v * Math.PI), p = nk(u), r = nk(u2); ctx.strokeStyle = rgba(c, q * z); ctx.lineWidth = k * w * (0.3 + 0.7 * z); const d = of * w * Math.sin(u * 14 + t); ctx.beginPath(); ctx.moveTo(p[0], p[1] + d); ctx.lineTo(r[0], r[1] + d); ctx.stroke(); }
  const g = rastgele(44); for (let i = 0; i < 18; i++) { const u = u0 + (u1 - u0) * ((g() + t * 0.16) % 1), p = nk(u); parilti(ctx, p[0] + (g() - 0.5) * 60 * w, p[1] + (g() - 0.5) * 60 * w, (7 + 9 * g()) * w, 0.9 * Math.abs(Math.sin(t * 2.4 + i * 1.7)), '#fff0b8'); } ctx.restore();
}
// beyaz örtüye sarılı uyuyan çocuk; (x, y) yüz ortası, s yüz yarıçapı
function kundakCiz(ctx, x, y, s, aci, o = {}) {
  const L = o.boy || 3.6, ten = o.ten || '#f3c8a2', bez = o.bez || '#fbf5e6', gol = o.gol || '#d8c8a6'; ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const lw = Math.max(LW, s * 0.05);
  ctx.beginPath(); ctx.moveTo(-1.26 * s, -0.1 * s); ctx.bezierCurveTo(-1.3 * s, -1.3 * s, 0.5 * s, -1.56 * s, 1.1 * s, -0.96 * s); ctx.bezierCurveTo(2.0 * s, -1.18 * s, L * s, -0.86 * s, L * s, 0.06 * s); ctx.bezierCurveTo(L * s, 0.9 * s, 2.0 * s, 1.3 * s, 1.1 * s, 1.12 * s); ctx.bezierCurveTo(0.4 * s, 1.56 * s, -1.24 * s, 1.24 * s, -1.26 * s, -0.1 * s); ctx.closePath(); boya(ctx, bez, KONTUR, lw);
  ctx.strokeStyle = gol; ctx.lineWidth = 0.08 * s; for (const [a, b, c, d, e, f] of [[1.0, -0.8, 1.9, 0.0, 1.3, 1.06], [1.7, -0.92, 2.5, 0.0, 2.0, 1.02], [2.4, -0.8, 3.0, 0.0, 2.7, 0.8]]) if (e < L - 0.3) { ctx.beginPath(); ctx.moveTo(a * s, b * s); ctx.quadraticCurveTo(c * s, d * s, e * s, f * s); ctx.stroke(); } ctx.fillStyle = rgba(gol, 0.4); ctx.beginPath(); ctx.ellipse(1.8 * s, 0.7 * s, 1.5 * s, 0.3 * s, 0.03, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-0.08 * s, 0, 0.98 * s, 1.0 * s, 0, 0, 7); boya(ctx, gol, KONTUR, lw * 0.7); ctx.rotate(-aci * (o.duz === undefined ? 0.7 : o.duz)); ctx.beginPath(); ctx.ellipse(-0.06 * s, 0.03 * s, 0.86 * s, 0.88 * s, 0, 0, 7); boya(ctx, ten, KONTUR, lw * 0.7);
  if (o.takke) { ctx.save(); ctx.beginPath(); ctx.ellipse(-0.06 * s, 0.03 * s, 0.86 * s, 0.88 * s, 0, 0, 7); ctx.clip(); ctx.fillStyle = o.takke; ctx.beginPath(); ctx.ellipse(-0.06 * s, -0.86 * s, 1.0 * s, 0.52 * s, 0, 0, 7); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.restore(); }
  else if (o.sac) { ctx.fillStyle = o.sac; ctx.beginPath(); ctx.moveTo(-0.6 * s, -0.55 * s); ctx.quadraticCurveTo(-0.06 * s, -1.0 * s, 0.5 * s, -0.55 * s); ctx.quadraticCurveTo(0.2 * s, -0.5 * s, 0.02 * s, -0.62 * s); ctx.quadraticCurveTo(-0.2 * s, -0.42 * s, -0.6 * s, -0.55 * s); ctx.fill(); }
  ctx.fillStyle = 'rgba(238,140,116,0.5)'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse((-0.06 + q * 0.48) * s, 0.34 * s, 0.16 * s, 0.1 * s, 0, 0, 7); ctx.fill(); } ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 0.075 * s; for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc((-0.06 + q * 0.34) * s, 0.0, 0.17 * s, 0.35, Math.PI - 0.35); ctx.stroke(); } ctx.fillStyle = '#e4ac86'; ctx.beginPath(); ctx.ellipse(-0.06 * s, 0.25 * s, 0.09 * s, 0.07 * s, 0, 0, 7); ctx.fill(); ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.arc(-0.06 * s, 0.4 * s, 0.15 * s, 0.5, Math.PI - 0.5); ctx.stroke(); ctx.restore();
}
// oğlun küçük turkuaz takkesi (hatıra)
function kucukTakke(ctx, x, y, s, aci = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.lineJoin = 'round'; const yol = () => { ctx.beginPath(); ctx.moveTo(-s, 0.3 * s); ctx.bezierCurveTo(-1.06 * s, -0.66 * s, -0.56 * s, -0.96 * s, 0, -0.96 * s); ctx.bezierCurveTo(0.56 * s, -0.96 * s, 1.06 * s, -0.66 * s, s, 0.3 * s); ctx.quadraticCurveTo(0, 0.62 * s, -s, 0.3 * s); ctx.closePath(); }; yol(); boya(ctx, '#2fa9ac', KONTUR, Math.max(LW, s * 0.05)); ctx.save(); yol(); ctx.clip(); ctx.fillStyle = 'rgba(20,100,112,0.4)'; ctx.beginPath(); ctx.ellipse(0.72 * s, -0.2 * s, 0.4 * s, 0.9 * s, -0.1, 0, 7); ctx.fill(); ctx.strokeStyle = '#efcb74'; ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(-s, 0.04 * s); ctx.quadraticCurveTo(0, 0.36 * s, s, 0.04 * s); ctx.stroke(); for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * 0.28 * s, (0.08 - 0.028 * i * i) * s, 0.1 * s, Math.PI, 0); ctx.stroke(); } ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-0.42 * s, -0.56 * s, 0.24 * s, 0.1 * s, -0.5, 0, 7); ctx.fill(); ctx.restore(); ctx.restore(); }
function besik(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = 'rgba(66,40,22,0.85)'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; for (const q of [-1, 1]) { ctx.fillStyle = '#8a5f3c'; ctx.beginPath(); ctx.moveTo(q * 206, -96); ctx.lineTo(q * 236, -96); ctx.lineTo(q * 252, 60); ctx.lineTo(q * 218, 60); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.fillStyle = '#a67448'; ctx.beginPath(); ctx.moveTo(-236, -46); ctx.lineTo(236, -46); ctx.lineTo(214, 40); ctx.lineTo(-214, 40); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(66,40,22,0.35)'; for (const q of [-18, 10]) { ctx.beginPath(); ctx.moveTo(-226, q); ctx.lineTo(226, q); ctx.stroke(); } ctx.restore(); }
function tasSu(ctx, x, y, s, t) {            // iki elle tutulan gümüş tas (önden)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(66,78,92,0.85)'; ctx.lineWidth = 4; const g = ctx.createLinearGradient(-50, 0, 50, 0); g.addColorStop(0, '#fbfdff'); g.addColorStop(0.5, '#c9d8e0'); g.addColorStop(1, '#8aa0b0'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-52, -14); ctx.bezierCurveTo(-48, 34, -22, 44, 0, 44); ctx.bezierCurveTo(22, 44, 48, 34, 52, -14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#52cbce'; ctx.beginPath(); ctx.ellipse(0, -14, 52, 14, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(-6 + 4 * Math.sin(t * 2.2), -14, 28, 6, 0, 0.4, 2.6); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-30, 12, 5, 14, 0.4, 0, 7); ctx.fill(); ctx.restore();
}
// yüzdeki bir noktanın dünyadaki yeri (gözyaşı, koku)
function yuzNokta(K, p, lx, ly) { const c = K.cocuk || 1, a = derece(p.egim || 0), b = derece(p.basEgim || 0), X0 = lx * p.R + (p.don || 0) * 0.08 * p.R, Y0 = ly * p.R, x = X0 * Math.cos(b) - Y0 * Math.sin(b) + (p.basX || 0) * p.R, y = X0 * Math.sin(b) + Y0 * Math.cos(b) - (p.R + 0.3 * p.R * c) + (p.basY || 0) * p.R; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; }
// yanaktan süzülen gözyaşı: u 0..1 (göz pınarı → çene), arkasında parlak iz
function gozYasi(ctx, K, p, yan, u, b = 1) { if (u <= 0 || u >= 1.35) return; const v = Math.min(1, u), q = yumusak(v), iz = yuzNokta(K, p, yan * 0.42, 0.28), son = yuzNokta(K, p, yan * (0.42 + 0.06 * q), 0.28 + 0.52 * q), a = 1 - yumusak(aralik(u, 1.05, 1.35)); ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(190,244,242,0.6)'; ctx.lineWidth = 0.05 * p.R; ctx.beginPath(); ctx.moveTo(...iz); ctx.lineTo(...son); ctx.stroke(); damlaCiz(ctx, son[0], son[1], 0.072 * p.R * b * Math.min(1, u * 5), { hale: 0.45, cizgi: 'rgba(16,84,98,0.5)' }); ctx.restore(); }

function tahtaAt(ctx, x, y, s, sal = 0) {      // oğlun tekerlekli tahta atı
  ctx.save(); ctx.translate(x, y); ctx.rotate(sal); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.fillStyle = '#a5673c'; ctx.beginPath(); ctx.roundRect(-92, -26, 184, 16, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c98f56'; ctx.beginPath(); ctx.moveTo(-70, -28); ctx.lineTo(-62, -78); ctx.quadraticCurveTo(-82, -96, -72, -118); ctx.quadraticCurveTo(-30, -132, 22, -120); ctx.lineTo(40, -176); ctx.quadraticCurveTo(44, -196, 62, -200); ctx.lineTo(70, -214); ctx.lineTo(78, -196); ctx.quadraticCurveTo(108, -182, 118, -156); ctx.quadraticCurveTo(114, -138, 98, -142); ctx.quadraticCurveTo(84, -148, 78, -140); ctx.quadraticCurveTo(76, -96, 58, -78); ctx.lineTo(70, -28); ctx.lineTo(44, -28); ctx.lineTo(30, -72); ctx.lineTo(-30, -72); ctx.lineTo(-44, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6e3f22'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(56, -200); ctx.quadraticCurveTo(26, -170, 18, -126); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-72, -112); ctx.quadraticCurveTo(-102, -96, -94, -56); ctx.stroke(); ctx.fillStyle = '#2b9aa0'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-34, -126); ctx.quadraticCurveTo(-8, -134, 14, -124); ctx.lineTo(10, -88); ctx.quadraticCurveTo(-10, -82, -32, -88); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a2214'; ctx.beginPath(); ctx.arc(82, -172, 5, 0, 7); ctx.fill();
  for (const q of [-62, 62]) { ctx.fillStyle = '#8a4f2c'; ctx.beginPath(); ctx.arc(q, -10, 22, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e0b070'; ctx.beginPath(); ctx.arc(q, -10, 7, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore();
}
function musalla(ctx, x, y, s) {               // musalla taşı ve yeşil örtülü küçük tabut (yazısız)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.fillStyle = '#cfc0a0'; for (const q of [-72, 72]) { ctx.beginPath(); ctx.rect(q - 18, -62, 36, 62); ctx.fill(); ctx.stroke(); } ctx.fillStyle = '#e6dabd'; ctx.beginPath(); ctx.roundRect(-122, -82, 244, 24, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3f6b52'; ctx.beginPath(); ctx.moveTo(-84, -78); ctx.quadraticCurveTo(-92, -120, -70, -128); ctx.quadraticCurveTo(0, -146, 70, -128); ctx.quadraticCurveTo(92, -120, 84, -78); ctx.quadraticCurveTo(42, -70, 0, -76); ctx.quadraticCurveTo(-42, -70, -84, -78); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-80, -90); ctx.quadraticCurveTo(-42, -82, 0, -88); ctx.quadraticCurveTo(42, -82, 80, -90); ctx.stroke(); ctx.lineWidth = 3; for (const q of [-46, 0, 46]) { ctx.beginPath(); ctx.arc(q, -110, 8, 0, 7); ctx.stroke(); } ctx.restore();
}
function cicekDali(ctx, x, y, s, aci = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.strokeStyle = '#6f7a3a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 20); ctx.quadraticCurveTo(6, -20, 0, -56); ctx.stroke(); for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(0, -66); ctx.rotate(k * 1.257); ctx.beginPath(); ctx.ellipse(0, -15, 10, 15, 0, 0, 7); boya(ctx, '#fff0ec', '#a0685c', 2.4); ctx.restore(); } ctx.fillStyle = '#eab54e'; ctx.beginPath(); ctx.arc(0, -66, 7, 0, 7); ctx.fill(); ctx.restore(); }
// konuşma balonu (parşömen): yalnız erkek sesiyle aktarılan kadın sözü için
function sozBalonu(ctx, x, y, w, h, sat, ux, uy, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(0.9 + 0.1 * a, 0.9 + 0.1 * a); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 46); ctx.moveTo(ux * 0.4 - 26, h / 2 - 3); ctx.quadraticCurveTo(ux * 0.7, h / 2 + 20, ux, uy); ctx.quadraticCurveTo(ux * 0.8 + 20, h / 2 + 20, ux * 0.4 + 30, h / 2 - 3); ctx.lineJoin = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 9; ctx.stroke(); ctx.fillStyle = '#fbf1d8'; ctx.fill(); ctx.font = `800 50px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#4a2c1a'; sat.forEach((m, i) => ctx.fillText(m, 0, (i - (sat.length - 1) / 2) * 54 + 2)); ctx.restore(); }
// bahar çiçeği yaprakları
function tacYaprakDus(ctx, t, n, o = {}) { const r = rastgele(o.tohum || 21); for (let i = 0; i < n; i++) { const h = 60 + r() * 90, f = r() * 6.28, x0 = r() * 1400 - 160, y0 = r() * 2100, y = (y0 + t * h) % 2100 - 90, x = x0 + 60 * Math.sin(t * 0.8 + f) + (o.ruzgar || 26) * Math.sin(t * 0.3 + f), b = (o.boy || 11) * (0.6 + r() * 0.8); ctx.save(); ctx.translate(x, y); ctx.rotate(f + t * (0.6 + r())); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 1.4 + f))); ctx.globalAlpha = 0.9; ctx.fillStyle = ['#fff4ee', '#ffdcd6', '#f8c3bf'][i % 3]; ctx.beginPath(); ctx.moveTo(0, b); ctx.bezierCurveTo(-b * 1.1, b * 0.2, -b * 0.7, -b, 0, -b * 0.7); ctx.bezierCurveTo(b * 0.7, -b, b * 1.1, b * 0.2, 0, b); ctx.fill(); ctx.restore(); } }

// kucaklayan kişi: önce gövde ve kollar, sonra kucaktaki, en üstte kavrayan eller (o.kolB: sağ kol öne gelir)
function kucakla(g, K, p, t, ic, o = {}) {
  const B = p.R * (K.cocuk || 1), q = o.kolB ? Object.assign({}, p, { elB: null }) : p; insanCiz(g, K, q, t); g.save(); g.translate(p.x, p.y); g.rotate(derece(p.egim || 0)); ic(g, B);
  if (o.kolB) kolCiz(g, K, B, 1, p.elB, p.elTipB || 'acik', t, p.elAciB); for (const [x, y, yon, aci] of o.el || []) elCiz(g, K, B, [x * B, y * B], yon, 'acik', t, derece(aci)); g.restore();
}
// dünyadaki bir noktanın kişinin gövde birimindeki yeri (elin gideceği hedef)
const hedef = (p, c, X, Y) => { const a = -derece(p.egim || 0), x = X - p.x, y = Y - p.y, k = p.R * c; return [(x * Math.cos(a) - y * Math.sin(a)) / k, (x * Math.sin(a) + y * Math.cos(a)) / k]; };

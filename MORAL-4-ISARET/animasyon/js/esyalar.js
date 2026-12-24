// MORAL 4 İŞARET — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
function golge(ctx, x, y, rx, a = 0.32) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(22,20,44,${a})`); g.addColorStop(0.6, `rgba(22,20,44,${a * 0.7})`); g.addColorStop(1, 'rgba(22,20,44,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); }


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
    const { dirsek, el } = dirsekHesap(omuz, [h[0] * B, h[1] * B], 1.18 * B, 1.12 * B, -1); tup(ctx, [omuz, dirsek, el], 0.52 * B, koyu ? hexKar(K.ust.renk, '#5a4430', 0.28) : K.ust.renk); ctx.beginPath(); ctx.arc(el[0], el[1], 0.27 * B, 0, 7); boya(ctx, koyu ? K.deriKoyu : K.deri, KONTUR, lwE * 0.85); if (K.modern) { ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(Math.atan2(el[1] - dirsek[1], el[0] - dirsek[0]) - 0.2); ctx.strokeStyle = rgba(KONTUR, 0.75); ctx.lineCap = 'round'; ctx.lineWidth = lwE * 0.6; for (const q of [-0.1, 0.03]) { ctx.beginPath(); ctx.moveTo(0.1 * B, q * B); ctx.lineTo(0.23 * B, q * B); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(0.0, 0.13 * B, 0.17 * B, 0.085 * B, 0.2, 0, 7); boya(ctx, koyu ? K.deriKoyu : K.deri, KONTUR, lwE * 0.75); ctx.restore(); } return el; };
  let elArka, elOn;
  ctx.save(); ust(); elArka = kolc(p.elArka, true, Math.sin(f + Math.PI)); ctx.restore();
  // bacaklar
  const ayk = (b, koyu) => { ctx.save(); ctx.translate(b.ay[0], kalcaY + b.ay[1]); ctx.rotate(-b.aci * 0.8); if (K.modern) { const r = koyu ? hexKar(K.ayakkabi, '#3a3550', 0.3) : K.ayakkabi; ctx.beginPath(); ctx.moveTo(-0.3 * B, -0.24 * B); ctx.lineTo(0.2 * B, -0.24 * B); ctx.quadraticCurveTo(0.34 * B, -0.04 * B, 0.58 * B, 0.0); ctx.quadraticCurveTo(0.82 * B, 0.06 * B, 0.78 * B, 0.28 * B); ctx.lineTo(-0.34 * B, 0.28 * B); ctx.quadraticCurveTo(-0.42 * B, 0.0, -0.3 * B, -0.24 * B); ctx.closePath(); boya(ctx, r, KONTUR, lwE * 0.85); ctx.fillStyle = hexKar(r, '#8c88a8', 0.45); ctx.fillRect(-0.33 * B, 0.16 * B, 1.1 * B, 0.1 * B); ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = lwE * 0.55; for (const q of [0.26, 0.38]) { ctx.beginPath(); ctx.moveTo(q * B, -0.12 * B + (q - 0.26) * 0.5 * B); ctx.lineTo((q - 0.12) * B, 0.02 * B); ctx.stroke(); } ctx.restore(); return; } ctx.beginPath(); ctx.moveTo(-0.24 * B, -0.18 * B); ctx.lineTo(0.16 * B, -0.18 * B); ctx.quadraticCurveTo(0.5 * B, -0.02 * B, 0.64 * B, -0.06 * B); ctx.quadraticCurveTo(0.6 * B, 0.28 * B, 0.2 * B, 0.28 * B); ctx.lineTo(-0.26 * B, 0.28 * B); ctx.closePath(); boya(ctx, koyu ? hexKar(K.ayakkabi, '#2a1a10', 0.35) : K.ayakkabi, KONTUR, lwE * 0.85); ctx.restore(); };
  if (K.entari) {
    ayk(b2, true); ayk(b1, false);
    const on = Math.max(b1.ay[0], b2.ay[0]) + 0.5 * B, ar = Math.min(b1.ay[0], b2.ay[0]) - 0.42 * B, dip = kalcaY + en - 0.12 * B;
    ctx.beginPath(); ctx.moveTo(0.78 * B, 2.6 * B); ctx.quadraticCurveTo(0.9 * B, 4.2 * B, Math.max(0.86 * B, on), dip); ctx.quadraticCurveTo(0, dip + 0.2 * B, Math.min(-0.86 * B, ar), dip - 0.02 * B); ctx.quadraticCurveTo(-0.98 * B, 4.2 * B, -0.82 * B, 2.6 * B); ctx.closePath(); boya(ctx, K.ust.renk, KONTUR, lwE);
    ctx.save(); ctx.clip(); ctx.fillStyle = K.ust.ic; ctx.beginPath(); ctx.moveTo(0.5 * B, 2.5 * B); ctx.quadraticCurveTo(0.62 * B, 4.2 * B, Math.max(0.5 * B, on - 0.42 * B), dip + B); ctx.lineTo(3 * B, dip + B); ctx.lineTo(3 * B, 2.5 * B); ctx.closePath(); ctx.fill(); ctx.strokeStyle = K.ust.sirma; ctx.lineWidth = 0.08 * B; ctx.stroke();
    ctx.strokeStyle = 'rgba(20,20,10,0.24)'; ctx.lineWidth = 0.06 * B; for (const q of [-0.5, -0.1, 0.25]) { ctx.beginPath(); ctx.moveTo(q * B, 2.8 * B); ctx.quadraticCurveTo((q - 0.1) * B, 4.3 * B, (q + (ar + on) / B * 0.2 - 0.15) * B, dip); ctx.stroke(); } ctx.restore();
  } else {
    for (const [b, koyu] of [[b2, true], [b1, false]]) { const k = [0, kalcaY], d = [b.dz[0], kalcaY + b.dz[1]], a = [b.ay[0], kalcaY + b.ay[1]], y = [kar(d[0], a[0], 0.72), kar(d[1], a[1], 0.72)], ren = koyu ? K.altKoyu : K.alt; const m = K.modern ? [kar(d[0], a[0], 0.9), kar(d[1], a[1], 0.9)] : y; if (!K.modern) tup(ctx, [d, a], 0.3 * B, K.corap); ayk(b, koyu); tup(ctx, [d, m], (K.modern ? 0.58 : 0.66) * B, ren); tup(ctx, [k, d], (K.modern ? 0.84 : 1.02) * B, ren); ctx.strokeStyle = ren; ctx.lineCap = 'round'; ctx.lineWidth = (K.modern ? 0.52 : 0.6) * B; ctx.beginPath(); ctx.moveTo(d[0], d[1]); ctx.lineTo(kar(d[0], m[0], 0.8), kar(d[1], m[1], 0.8)); ctx.stroke(); }
  }
  // gövde
  ctx.save(); ust();
  const gv = () => { ctx.beginPath(); ctx.moveTo(-0.3 * B, -0.08 * B); ctx.bezierCurveTo(-0.92 * B, 0.1 * B, -0.92 * B, 1.5 * B, -0.8 * B, 3.3 * B); ctx.quadraticCurveTo(0, 3.52 * B, 0.78 * B, 3.3 * B); ctx.bezierCurveTo(0.98 * B, 2.0 * B, 0.86 * B, 0.4 * B, 0.34 * B, -0.08 * B); ctx.closePath(); };
  gv(); boya(ctx, K.ust.renk, KONTUR, lwE); ctx.save(); gv(); ctx.clip();
  if (K.entari) { ctx.fillStyle = K.ust.ic; ctx.beginPath(); ctx.moveTo(0.3 * B, -0.2 * B); ctx.quadraticCurveTo(0.62 * B, 1.4 * B, 0.5 * B, 3.6 * B); ctx.lineTo(2 * B, 3.6 * B); ctx.lineTo(2 * B, -0.2 * B); ctx.closePath(); ctx.fill(); ctx.strokeStyle = K.ust.sirma; ctx.lineWidth = 0.08 * B; ctx.stroke(); ctx.fillStyle = K.ust.kusak; ctx.fillRect(0.54 * B, 2.0 * B, B, 0.6 * B); }
  else if (K.modern) { ctx.fillStyle = rgba(K.ust.isik, 0.75); ctx.beginPath(); ctx.ellipse(0.5 * B, 0.7 * B, 0.3 * B, 0.66 * B, -0.1, 0, 7); ctx.fill(); ctx.fillStyle = K.ust.bant; ctx.fillRect(-1.2 * B, 3.02 * B, 2.4 * B, 0.6 * B); ctx.strokeStyle = rgba(KONTUR, 0.8); ctx.lineWidth = lwE * 0.7; ctx.beginPath(); ctx.moveTo(-B, 3.0 * B); ctx.quadraticCurveTo(0, 3.12 * B, B, 3.0 * B); ctx.stroke(); if (K.ust.tip === 'kapson') { ctx.beginPath(); ctx.moveTo(0.86 * B, 2.2 * B); ctx.quadraticCurveTo(0.34 * B, 2.24 * B, 0.2 * B, 3.02 * B); ctx.stroke(); } }
  else { ctx.fillStyle = K.ust.yelek; ctx.beginPath(); ctx.moveTo(-1.2 * B, -0.2 * B); ctx.lineTo(0.12 * B, -0.2 * B); ctx.quadraticCurveTo(0.5 * B, 1.2 * B, 0.3 * B, 2.36 * B); ctx.lineTo(-1.2 * B, 2.36 * B); ctx.closePath(); ctx.fill(); ctx.strokeStyle = K.ust.sirma; ctx.lineWidth = 0.08 * B; ctx.stroke(); ctx.fillStyle = K.ust.kusak; ctx.fillRect(-1.2 * B, 2.32 * B, 2.4 * B, 0.72 * B); ctx.strokeStyle = K.ust.kusakKoyu; ctx.lineWidth = 0.05 * B; for (const y of [2.5, 2.7, 2.88]) { ctx.beginPath(); ctx.moveTo(-B, y * B); ctx.lineTo(B, (y + 0.06) * B); ctx.stroke(); } ctx.fillStyle = K.alt; ctx.fillRect(-1.2 * B, 3.04 * B, 2.4 * B, B); }
  ctx.fillStyle = 'rgba(30,20,10,0.14)'; ctx.fillRect(-1.2 * B, -0.2 * B, 0.55 * B, 4 * B); ctx.restore(); gv(); boya(ctx, null, KONTUR, lwE);
  if (K.ust.tip === 'kapson') { ctx.beginPath(); ctx.moveTo(0.42 * B, 0.12 * B); ctx.quadraticCurveTo(0.1 * B, 0.5 * B, -0.5 * B, 0.46 * B); ctx.bezierCurveTo(-1.26 * B, 0.42 * B, -1.2 * B, -0.5 * B, -0.56 * B, -0.56 * B); ctx.quadraticCurveTo(0.1 * B, -0.5 * B, 0.42 * B, 0.12 * B); ctx.closePath(); boya(ctx, K.ust.bant, KONTUR, lwE); ctx.strokeStyle = 'rgba(30,20,40,0.22)'; ctx.lineWidth = 0.06 * B; ctx.beginPath(); ctx.moveTo(-0.9 * B, 0.12 * B); ctx.quadraticCurveTo(-0.4 * B, 0.3 * B, 0.2 * B, 0.1 * B); ctx.stroke(); }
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
  ctx.strokeStyle = K.kas; ctx.lineWidth = 0.09 * R; ctx.beginPath(); const kc = p.kasK || 0; ctx.moveTo(0.36 * R, (-0.3 - 0.06 * kc) * R); ctx.quadraticCurveTo(0.56 * R, (-0.42 + 0.06 * kc) * R, 0.74 * R, (-0.28 + 0.1 * kc) * R); ctx.stroke();
  if (K.sakal && K.sakal.tip === 'tam') { const sk = K.sakal; ctx.beginPath(); ctx.moveTo(-0.08 * R, 0.02 * R); ctx.quadraticCurveTo(0.02 * R, 0.5 * R, 0.4 * R, 0.44 * R); ctx.quadraticCurveTo(0.7 * R, 0.3 * R, 0.92 * R, 0.42 * R); ctx.quadraticCurveTo(1.02 * R, 0.86 * R, 0.72 * R, 1.14 * R); ctx.quadraticCurveTo(0.2 * R, 1.3 * R, -0.2 * R, 0.78 * R); ctx.quadraticCurveTo(-0.34 * R, 0.4 * R, -0.3 * R, 0.0); ctx.closePath(); boya(ctx, sk.renk, KONTUR, lwE * 0.9); ctx.strokeStyle = sk.gri; ctx.lineWidth = 0.045 * R; for (const q of [0.15, 0.42]) { ctx.beginPath(); ctx.moveTo(q * R, 0.72 * R); ctx.lineTo((q + 0.1) * R, 0.98 * R); ctx.stroke(); } ctx.strokeStyle = '#7a3a34'; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.moveTo(0.62 * R, 0.6 * R); ctx.quadraticCurveTo(0.76 * R, 0.66 * R, 0.9 * R, 0.56 * R); ctx.stroke(); }
  else if (K.sakal) { const sk = K.sakal; ctx.beginPath(); ctx.moveTo(-0.08 * R, 0.0); ctx.quadraticCurveTo(0.0, 0.5 * R, 0.42 * R, 0.46 * R); ctx.quadraticCurveTo(0.86 * R, 0.28 * R, 0.98 * R, 0.52 * R); ctx.bezierCurveTo(1.02 * R, 1.1 * R, 0.86 * R, 1.6 * R, 0.5 * R, 1.86 * R); ctx.bezierCurveTo(-0.1 * R, 1.6 * R, -0.42 * R, 0.9 * R, -0.34 * R, 0.0); ctx.closePath(); boya(ctx, sk.renk, KONTUR, lwE * 0.9); ctx.strokeStyle = sk.golge; ctx.lineWidth = 0.05 * R; for (const q of [0.05, 0.3, 0.55]) { ctx.beginPath(); ctx.moveTo(q * R, 0.74 * R); ctx.quadraticCurveTo((q + 0.16) * R, 1.1 * R, (q + 0.12) * R, 1.42 * R); ctx.stroke(); } }
  else { ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.07 * R; if (p.gul) { ctx.beginPath(); ctx.moveTo(0.5 * R, 0.44 * R); ctx.quadraticCurveTo(0.66 * R, 0.5 * R, 0.84 * R, 0.4 * R); ctx.quadraticCurveTo(0.78 * R, 0.74 * R, 0.6 * R, 0.7 * R); ctx.quadraticCurveTo(0.5 * R, 0.62 * R, 0.5 * R, 0.44 * R); ctx.closePath(); boya(ctx, '#8a343a', KONTUR, 0.05 * R); } else { ctx.beginPath(); const ag = p.agizG === undefined ? 1 : p.agizG; ctx.moveTo(0.52 * R, (0.52 - 0.02 * ag) * R); ctx.quadraticCurveTo(0.68 * R, (0.52 + 0.1 * ag) * R, 0.84 * R, (0.52 - 0.06 * ag) * R); ctx.stroke(); } }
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
  else if (s.tip === 'dagin') { const h = 0.05 * Math.sin(f * 2) * har; ctx.beginPath(); ctx.moveTo(-0.2 * R, -0.1 * R); ctx.quadraticCurveTo(-0.32 * R, 0.1 * R, -0.34 * R, 0.36 * R); ctx.quadraticCurveTo(-0.6 * R, 0.74 * R, -0.84 * R, 0.54 * R); ctx.quadraticCurveTo(-0.94 * R, 0.4 * R, -1.16 * R, 0.36 * R); ctx.quadraticCurveTo(-1.04 * R, 0.14 * R, -1.1 * R, -0.04 * R); ctx.quadraticCurveTo(-1.2 * R, -0.16 * R, -1.36 * R, (-0.2 + h) * R); ctx.quadraticCurveTo(-1.16 * R, -0.4 * R, -1.12 * R, -0.6 * R); ctx.quadraticCurveTo(-1.24 * R, -0.76 * R, -1.3 * R, (-0.86 + h) * R); ctx.quadraticCurveTo(-1.0 * R, -0.9 * R, -0.84 * R, -1.04 * R); ctx.quadraticCurveTo(-0.86 * R, -1.24 * R, -0.8 * R, (-1.36 + h) * R); ctx.quadraticCurveTo(-0.52 * R, -1.24 * R, -0.3 * R, -1.24 * R); ctx.quadraticCurveTo(-0.2 * R, -1.4 * R, -0.06 * R, (-1.46 + h) * R); ctx.quadraticCurveTo(0.1 * R, -1.26 * R, 0.34 * R, -1.18 * R); ctx.quadraticCurveTo(0.8 * R, -1.02 * R, 1.0 * R, -0.62 * R); ctx.quadraticCurveTo(0.92 * R, -0.62 * R, 0.86 * R, -0.36 * R); ctx.quadraticCurveTo(0.74 * R, -0.52 * R, 0.6 * R, -0.54 * R); ctx.quadraticCurveTo(0.56 * R, -0.4 * R, 0.42 * R, -0.3 * R); ctx.quadraticCurveTo(0.36 * R, -0.46 * R, 0.1 * R, -0.42 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.9); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.07 * R; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -0.2 * R, 0.8 * R, -1.3, -0.72); ctx.stroke(); }
  else if (s.tip === 'topuz') { sac(s.renk); ctx.beginPath(); ctx.arc(-0.86 * R, -0.9 * R, 0.42 * R, 0, 7); boya(ctx, s.renk, KONTUR, LW * 0.9); ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.arc(-0.86 * R, -0.9 * R, 0.22 * R, 0.4, 3.8); ctx.stroke(); }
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
  if (s.tip === 'dagin') { ctx.beginPath(); const N = 15; for (let i = 0; i <= N; i++) { const a = Math.PI * (0.84 + 1.32 * i / N), a2 = Math.PI * (0.84 + 1.32 * (i + 0.5) / N), q = 1.22 + 0.07 * Math.sin(i * 2.7); if (!i) ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R); else ctx.quadraticCurveTo(Math.cos(a - 0.1) * 1.06 * R, Math.sin(a - 0.1) * 1.06 * R, Math.cos(a) * 1.04 * R, Math.sin(a) * 1.04 * R); if (i < N) ctx.lineTo(Math.cos(a2) * q * R, Math.sin(a2) * q * R); } ctx.quadraticCurveTo(0, 1.24 * R, -0.88 * R, 0.5 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.08 * R; ctx.lineCap = 'round'; for (const [r0, a, b] of [[0.82, -2.5, -1.9], [0.62, -1.2, -0.7], [0.5, -2.4, -2.0]]) { ctx.beginPath(); ctx.arc(0, -0.05 * R, r0 * R, a, b); ctx.stroke(); } }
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
  const kol = (yon, h) => { if (K.modern) { kolCiz(ctx, K, B, yon, h, p.elTip || 'yumruk', t); return [h[0] * B, h[1] * B]; } const om = [yon * 0.96 * (K.omuz || 1) * B, 0.34 * B], { dirsek, el } = dirsekHesap(om, [h[0] * B, h[1] * B], 1.25 * B, 1.15 * B, yon); tup(ctx, [om, dirsek, el], 0.52 * B, K.ust.renk); ctx.beginPath(); ctx.arc(el[0], el[1], 0.27 * B, 0, 7); boya(ctx, K.deri, KONTUR, LW * 0.85); return el; };
  const g = [[-0.45, -0.04], [-1.0, 0.08], [-1.2, 0.5], [-1.12, 2.2], [-1.08, 3.45], [1.08, 3.45], [1.12, 2.2], [1.2, 0.5], [1.0, 0.08], [0.45, -0.04]].map(([x, y]) => [x * (K.omuz || 1) * B, y * B]);
  if (p.bagli) { kol(-1, [-0.3, 1.8]); kol(1, [0.3, 1.8]); }
  if (K.entari) { for (const sg of [-1, 1]) yemeni(ctx, K, B, ba[sg < 0 ? 'A' : 'B'][0] * B, ba[sg < 0 ? 'A' : 'B'][1] * B, sg); const d = s1 * 0.07 * har; ctx.beginPath(); ctx.moveTo(-1.12 * B, 2.9 * B); ctx.lineTo(1.12 * B, 2.9 * B); ctx.quadraticCurveTo(1.32 * B, 4.3 * B, (1.44 + d) * B, 5.38 * B); ctx.quadraticCurveTo(0, 5.62 * B, (-1.44 + d) * B, 5.38 * B); ctx.quadraticCurveTo(-1.32 * B, 4.3 * B, -1.12 * B, 2.9 * B); ctx.closePath(); boya(ctx, K.ust.renk, KONTUR, LW); ctx.strokeStyle = 'rgba(20,20,10,0.24)'; ctx.lineWidth = 0.06 * B; for (const q of [-0.7, -0.25, 0.25, 0.7]) { ctx.beginPath(); ctx.moveTo(q * 0.8 * B, 3.1 * B); ctx.quadraticCurveTo(q * B, 4.3 * B, (q * 1.25 + d) * B, 5.42 * B); ctx.stroke(); } }
  else if (K.modern) bacakCiz(ctx, K, B, ba); else salvarCiz(ctx, K, B, ba);
  ctx.beginPath(); egriYol(ctx, g, true, 0.55); boya(ctx, K.entari || K.modern ? K.ust.renk : K.ust.yelek, KONTUR, LW); ctx.save(); ctx.beginPath(); egriYol(ctx, g, true, 0.55); ctx.clip();
  if (K.entari) { ctx.strokeStyle = 'rgba(20,20,10,0.22)'; ctx.lineWidth = 0.06 * B; for (const q of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo(q * B, 0.9 * B); ctx.quadraticCurveTo(q * 0.8 * B, 2.2 * B, q * B, 3.6 * B); ctx.stroke(); } }
  else if (K.modern) { ctx.fillStyle = K.ust.bant; ctx.fillRect(-2 * B, 3.14 * B, 4 * B, B); ctx.strokeStyle = rgba(KONTUR, 0.8); ctx.lineWidth = LW * 0.7; ctx.beginPath(); ctx.moveTo(-2 * B, 3.12 * B); ctx.lineTo(2 * B, 3.12 * B); ctx.stroke(); ctx.strokeStyle = 'rgba(30,20,40,0.16)'; ctx.lineWidth = 0.05 * B; for (const q of [-0.6, 0.6]) { ctx.beginPath(); ctx.moveTo(q * B, 1.2 * B); ctx.quadraticCurveTo(q * 0.86 * B, 2.2 * B, q * B, 3.1 * B); ctx.stroke(); } if (K.ust.tip === 'kapson') { ctx.beginPath(); ctx.moveTo(-0.8 * B, -0.1 * B); ctx.bezierCurveTo(-0.9 * B, 0.9 * B, -0.4 * B, 1.36 * B, 0, 1.4 * B); ctx.bezierCurveTo(0.4 * B, 1.36 * B, 0.9 * B, 0.9 * B, 0.8 * B, -0.1 * B); ctx.closePath(); boya(ctx, K.ust.bant, KONTUR, LW * 0.9); ctx.strokeStyle = 'rgba(30,20,40,0.24)'; ctx.lineWidth = 0.06 * B; ctx.beginPath(); ctx.moveTo(0, 0.5 * B); ctx.lineTo(0, 1.3 * B); ctx.stroke(); } }
  else { ctx.fillStyle = K.alt; ctx.fillRect(-2 * B, 3.0 * B, 4 * B, B); ctx.fillStyle = K.ust.kusak; ctx.fillRect(-2 * B, 2.3 * B, 4 * B, 0.76 * B); ctx.strokeStyle = K.ust.kusakKoyu; ctx.lineWidth = 0.05 * B; for (const y of [2.5, 2.7, 2.9]) { ctx.beginPath(); ctx.moveTo(-1.4 * B, y * B); ctx.lineTo(1.4 * B, (y + 0.05) * B); ctx.stroke(); } ctx.strokeStyle = K.ust.sirma; ctx.lineWidth = 0.07 * B; ctx.beginPath(); ctx.arc(0, 1.15 * B, 0.42 * B, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 1.15 * B, 0.2 * B, 0, 7); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,214,140,0.20)'; ctx.fillRect((p.isikYon || 1) > 0 ? 0.6 * B : -1.6 * B, -0.2 * B, B, 4 * B); ctx.restore();
  const elA = p.bagli ? [0, 0] : kol(-1, p.elA || [-1.1, 2.7]), elB = p.bagli ? [0, 0] : kol(1, p.elB || [1.1, 2.7]);
  // baş (arkadan)
  ctx.save(); ctx.translate(0, -1.0 * R - 0.3 * B); ctx.rotate(derece(p.basEgim || 0)); tup(ctx, [[0, 0.8 * R], [0, 1.2 * R]], 0.5 * R, K.deri);
  if (K.sac.tip !== 'basortu') for (const sg of [-1, 1]) daire(ctx, sg * 0.97 * R, 0.1 * R, 0.22 * R, K.deri, LW * 0.9); arkaBaslik(ctx, K, R, t);
  ctx.restore(); const a = derece((p.egim || 0) + 1.6 * s1 * har), dn = ([x, y]) => [p.x + x * Math.cos(a) - y * Math.sin(a), y0 + x * Math.sin(a) + y * Math.cos(a)];
  ctx.restore(); return { elA: dn(elA), elB: dn(elB) };
}


// ---------------------------------------------------------------- göğüsteki ışık: hikâyenin tek kalıcı sıcak rengi (g: 0 sönük … 1 gür)
function kor(ctx, x, y, s, g, t, o = {}) {
  if (g <= 0.01) return; const n = 1 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 11.9 + 1), r = s * (1.7 + 4.4 * g) * n;
  ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, '#ff9a3a', Math.min(0.62, 0.2 + 0.5 * g)); hale(ctx, x, y, r * 0.42, '#ffd68c', Math.min(0.85, 0.3 + 0.7 * g)); ctx.restore();
  const k = s * (0.36 + 0.64 * g), h = n; ctx.save(); ctx.translate(x, y); ctx.rotate((o.yat || 0) + 0.05 * Math.sin(t * 5.1));
  const alev = q => { ctx.beginPath(); ctx.moveTo(0, -1.25 * k * h * q); ctx.bezierCurveTo(0.16 * k * q, -0.72 * k * q, 0.66 * k * q, -0.34 * k * q, 0.6 * k * q, 0.18 * k * q); ctx.bezierCurveTo(0.56 * k * q, 0.62 * k * q, 0.28 * k * q, 0.74 * k * q, 0, 0.74 * k * q); ctx.bezierCurveTo(-0.28 * k * q, 0.74 * k * q, -0.56 * k * q, 0.62 * k * q, -0.6 * k * q, 0.18 * k * q); ctx.bezierCurveTo(-0.62 * k * q, -0.2 * k * q, -0.2 * k * q, -0.5 * k * q, 0, -1.25 * k * h * q); ctx.closePath(); };
  alev(1); ctx.fillStyle = '#f58a2e'; ctx.fill(); ctx.translate(0, 0.14 * k); alev(0.68); ctx.fillStyle = '#ffc65a'; ctx.fill(); ctx.translate(0, 0.12 * k); alev(0.38); ctx.fillStyle = '#fff4d0'; ctx.fill(); ctx.restore();
}
const korKol = (g, t, y = 1.42, yat = 0) => (c, B) => kor(c, 0, y * B, 0.34 * B, g, t, { yat });      // gövdede, kolların altında
function damlaYol(ctx, s) { ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.bezierCurveTo(s * 0.24, -s * 0.9, s * 0.9, -s * 0.42, s * 0.9, s * 0.18); ctx.bezierCurveTo(s * 0.9, s * 0.74, s * 0.48, s, 0, s); ctx.bezierCurveTo(-s * 0.48, s, -s * 0.9, s * 0.74, -s * 0.9, s * 0.18); ctx.bezierCurveTo(-s * 0.9, -s * 0.42, -s * 0.24, -s * 0.9, 0, -s * 1.5); ctx.closePath(); }
function damlaCiz(ctx, x, y, s, o = {}) { ctx.save(); ctx.translate(x, y); if (o.hale) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, s * 4, '#bcd8ff', o.hale * 0.6); ctx.restore(); } ctx.scale(1, o.boy || 1); damlaYol(ctx, s); const g = ctx.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#d9ecff'); g.addColorStop(1, '#7fb2ea'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(48,74,130,0.85)'; ctx.lineWidth = Math.max(1.4, s * 0.12); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-s * 0.32, s * 0.16, s * 0.14, s * 0.3, 0.35, 0, 7); ctx.fill(); ctx.restore(); }
function yuzNokta(K, p, lx, ly) { const c = K.cocuk || 1, a = derece(p.egim || 0), b = derece(p.basEgim || 0), X0 = lx * p.R + (p.don || 0) * 0.08 * p.R, Y0 = ly * p.R, x = X0 * Math.cos(b) - Y0 * Math.sin(b) + (p.basX || 0) * p.R, y = X0 * Math.sin(b) + Y0 * Math.cos(b) - (1.0 * p.R + 0.3 * p.R * c) + (p.basY || 0) * p.R; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; }
function gozYasi(ctx, K, p, yan, u, b = 1) { if (u <= 0 || u >= 1.35) return; const v = Math.min(1, u), q = yumusak(v), iz = yuzNokta(K, p, yan * 0.42, 0.28), son = yuzNokta(K, p, yan * (0.42 + 0.06 * q), 0.28 + 0.52 * q), a = 1 - yumusak((u - 1) / 0.35); ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(214,234,255,0.7)'; ctx.lineWidth = 0.05 * p.R; ctx.beginPath(); ctx.moveTo(...iz); ctx.lineTo(...son); ctx.stroke(); damlaCiz(ctx, son[0], son[1], 0.085 * p.R * b * Math.min(1, v * 6), { hale: 0.4 }); ctx.restore(); }
// ince belli çay bardağı; (x, y) tabağın ortası
function cayBardak(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; const L = 3.4 / Math.max(0.6, s) ; ctx.beginPath(); ctx.ellipse(0, 0, 56, 14, 0, 0, 7); boya(ctx, '#f3eee9', KONTUR, L); ctx.beginPath(); ctx.ellipse(0, -2, 36, 8, 0, 0, 7); boya(ctx, '#d8586a', null, 0);
  const yol = () => { ctx.beginPath(); ctx.moveTo(-29, -112); ctx.bezierCurveTo(-27, -84, -17, -72, -18, -56); ctx.bezierCurveTo(-20, -36, -30, -30, -25, -8); ctx.quadraticCurveTo(0, 2, 25, -8); ctx.bezierCurveTo(30, -30, 20, -36, 18, -56); ctx.bezierCurveTo(17, -72, 27, -84, 29, -112); ctx.closePath(); }; yol(); ctx.fillStyle = 'rgba(235,242,255,0.45)'; ctx.fill(); ctx.save(); yol(); ctx.clip(); const g = ctx.createLinearGradient(-26, 0, 26, 0); g.addColorStop(0, '#a83a1c'); g.addColorStop(0.45, '#d8632c'); g.addColorStop(1, '#8f2c16'); ctx.fillStyle = g; ctx.fillRect(-40, -96, 80, 110); ctx.fillStyle = 'rgba(255,190,120,0.7)'; ctx.beginPath(); ctx.ellipse(0, -96, 27, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.roundRect(-17, -88, 5, 22, 3); ctx.fill(); ctx.beginPath(); ctx.roundRect(-20, -34, 5, 20, 3); ctx.fill(); ctx.restore(); yol(); ctx.strokeStyle = KONTUR; ctx.lineWidth = L; ctx.stroke();
  if (!o.soguk) for (let k = 0; k < 2; k++) { const f = t * 0.8 + k * 1.9; ctx.strokeStyle = 'rgba(255,255,255,0.24)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-8 + k * 16, -124); ctx.bezierCurveTo(-8 + k * 16 + 12 * Math.sin(f), -150, -8 + k * 16 - 12 * Math.sin(f + 1), -172, -8 + k * 16 + 9 * Math.sin(f + 2), -200); ctx.stroke(); } ctx.restore();
}
function fincan(ctx, x, y, s, t, renk = '#8f9fd0') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = KONTUR; ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(46, 0, 22, -1.4, 1.4); ctx.stroke(); ctx.strokeStyle = renk; ctx.lineWidth = 7; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-44, -44); ctx.lineTo(44, -44); ctx.quadraticCurveTo(46, 44, 26, 48); ctx.lineTo(-26, 48); ctx.quadraticCurveTo(-46, 44, -44, -44); ctx.closePath(); boya(ctx, renk, KONTUR, 4); ctx.beginPath(); ctx.ellipse(0, -44, 44, 9, 0, 0, 7); boya(ctx, '#5b3a34', KONTUR, 3.4); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.roundRect(-34, -26, 8, 46, 4); ctx.fill(); for (let k = 0; k < 2; k++) { const f = t * 0.8 + k * 2; ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14 + k * 28, -58); ctx.bezierCurveTo(-14 + k * 28 + 13 * Math.sin(f), -86, -14 + k * 28 - 13 * Math.sin(f + 1), -108, -14 + k * 28 + 9 * Math.sin(f + 2), -138); ctx.stroke(); } ctx.restore(); }
// düşünce yumağı: baştan çıkan ip, iç içe halkalarla dolandıkça büyür (u: 0..1 çizilen pay)
function yumak(ctx, bx, by, cx, cy, rx, ry, u, t, a = 1) {
  if (u <= 0) return; const N = 900, P = [], n0 = 90, ic = w => { const th = 0.9 + w * 40, k = 0.42 + 0.58 * Math.pow(w, 0.6), n = 1 + 0.025 * Math.sin(t * 1.3 + w * 22); return [cx + rx * k * n * (0.64 * Math.cos(th) + 0.36 * Math.cos(2.62 * th + 1.1)), cy + ry * k * n * (0.64 * Math.sin(th) + 0.36 * Math.sin(2.62 * th + 0.4))]; }, q0 = ic(0);
  for (let i = 0; i <= N; i++) { if (i < n0) { const q = i / n0, e = yumusak(q); P.push([kar(bx, q0[0], e) + 34 * Math.sin(q * 6.28) * (1 - q * 0.4) + 5 * Math.sin(t * 1.4 + q * 5), kar(by, q0[1], q)]); } else P.push(ic((i - n0) / (N - n0))); }
  const n = Math.max(3, Math.floor(N * u)), yol = () => { ctx.beginPath(); ctx.moveTo(...P[0]); for (let i = 1; i < n; i++) ctx.lineTo(P[i][0], P[i][1]); }; ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = ctx.lineJoin = 'round'; for (const [w, r] of [[17, 'rgba(18,20,48,0.4)'], [8.5, '#aab4e4'], [4, '#eef1ff']]) { ctx.strokeStyle = r; ctx.lineWidth = w; yol(); ctx.stroke(); } const s = P[n - 1]; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, s[0], s[1], 46, '#ffffff', 0.6); ctx.restore(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s[0], s[1], 8, 0, 7); ctx.fill(); ctx.restore();
}
function parilti(ctx, x, y, s, a, renk = '#fff4cf') { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; hale(ctx, x, y, s * 2.4, renk, 0.5); ctx.fillStyle = renk; ctx.translate(x, y); ctx.beginPath(); for (let k = 0; k < 8; k++) { const A = k * Math.PI / 4, q = k % 2 ? s * 0.16 : s; ctx.lineTo(Math.cos(A) * q, Math.sin(A) * q); } ctx.closePath(); ctx.fill(); ctx.restore(); }

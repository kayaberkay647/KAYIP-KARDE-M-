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
// yandan başlıklar: sarık, takke, başörtüsü, kısa saç, at kuyruğu, kel
function yanBaslik(ctx, K, R, f, har) {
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
// dünyadaki bir noktanın kişinin gövde birimindeki yeri (elin gideceği hedef)
const hedef = (p, c, X, Y) => { const a = -derece(p.egim || 0), x = X - p.x, y = Y - p.y, k = p.R * c; return [(x * Math.cos(a) - y * Math.sin(a)) / k, (x * Math.sin(a) + y * Math.cos(a)) / k]; };
function ibrikCiz(ctx, x, y, s, aci) {       // bakır ibrik: ağzı solda; (x, y) gövde ortası; döndürülünce ağzın yerini verir
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const k = '#5a2f1a', lw = 6;
  const kol = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(34, -112); ctx.bezierCurveTo(120, -130, 128, 10, 72, 34); ctx.stroke(); }; kol(24, k); kol(13, '#c07a46'); const em = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-64, 20); ctx.bezierCurveTo(-128, 20, -112, -76, -156, -104); ctx.stroke(); }; em(34, k); em(23, '#c98350');
  const g = ctx.createLinearGradient(-86, 0, 86, 0); g.addColorStop(0, '#e6a870'); g.addColorStop(0.35, '#cd8650'); g.addColorStop(1, '#8a4a28'); const yol = () => { ctx.beginPath(); ctx.moveTo(-30, -124); ctx.quadraticCurveTo(-22, -86, -42, -62); ctx.bezierCurveTo(-104, -28, -100, 66, -44, 92); ctx.lineTo(-52, 112); ctx.lineTo(52, 112); ctx.lineTo(44, 92); ctx.bezierCurveTo(100, 66, 104, -28, 42, -62); ctx.quadraticCurveTo(22, -86, 30, -124); ctx.closePath(); }; yol(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = k; ctx.lineWidth = lw; ctx.stroke();
  ctx.save(); yol(); ctx.clip(); ctx.strokeStyle = 'rgba(90,44,22,0.6)'; ctx.lineWidth = 4; for (const q of [-50, 60, 74]) { ctx.beginPath(); ctx.moveTo(-110, q); ctx.quadraticCurveTo(0, q + 18, 110, q); ctx.stroke(); } for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * 28, 20 + 8 * Math.cos(i), 12, Math.PI, 0); ctx.stroke(); } ctx.fillStyle = 'rgba(255,236,200,0.5)'; ctx.beginPath(); ctx.ellipse(-44, 2, 11, 38, 0.2, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#d08e58'; ctx.strokeStyle = k; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(0, -126, 36, 11, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-28, -130); ctx.quadraticCurveTo(0, -172, 28, -130); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -160, 9, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  const c = Math.cos(aci), q = Math.sin(aci), X = -160 * s, Y = -110 * s; return [x + X * c - Y * q, y + X * q + Y * c];
}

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

// ---------------------------------------------------------------- katır / at: yandan yürüyüş (+x'e bakar); yük: sandık, halı, bohça
function binek(ctx, x, zemin, s, faz, o = {}) {
  const at = o.at, G = o.renk || (at ? '#efe6d6' : '#8a6a4c'), Gk = o.koyu || (at ? '#cdbfa6' : '#6b4f36'), y = o.yel || (at ? '#cbb893' : '#3f2c1e'), k = KONTUR, har = o.har === undefined ? 1 : o.har, zip = 5 * Math.abs(Math.sin(faz)) * har; ctx.save(); ctx.translate(x, zemin); ctx.scale(s * (o.yon || 1), s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = LW / s * 0.9;
  const bacak = (X, f, koyu, on) => { const a = 0.36 * Math.sin(f) * har, kv = 0.6 * Math.max(0, Math.cos(f)) * har, d = [X + 78 * Math.sin(a), -150 + 74 * Math.cos(a) - zip], b2 = a + (on ? -kv : -kv * 0.9), e = [d[0] + 74 * Math.sin(b2), d[1] + 74 * Math.cos(b2)]; for (const [w, c] of [[34, k], [27, koyu ? Gk : G]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X, -168 - zip); ctx.quadraticCurveTo(d[0], d[1], e[0], e[1] - 4); ctx.stroke(); } ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(-b2 * 0.7); ctx.fillStyle = '#33231a'; ctx.beginPath(); ctx.moveTo(-15, -8); ctx.lineTo(15, -8); ctx.lineTo(24, 14); ctx.lineTo(-17, 14); ctx.closePath(); ctx.fill(); ctx.restore(); };
  bacak(-92, faz + Math.PI, 1, 0); bacak(92, faz + 0.6 + Math.PI * 0.5 + Math.PI, 1, 1);
  // kuyruk
  const kq = 8 * Math.sin(faz * 0.9); for (const [w, c] of [[at ? 26 : 16, k], [at ? 18 : 10, y]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-138, -230 - zip); ctx.quadraticCurveTo(-178, -200, -172 + kq, -122); ctx.stroke(); }
  ctx.translate(0, -zip); const lw = LW / s * 0.9;
  // boyun ve baş
  const bs = 3 * Math.sin(faz) * har; ctx.save(); ctx.translate(112, -246); ctx.rotate((o.bas || 0) + bs * 0.012); const boy = () => { ctx.beginPath(); ctx.moveTo(-44, 26); ctx.quadraticCurveTo(-4, -60, 34, -112); ctx.lineTo(86, -86); ctx.quadraticCurveTo(52, -20, 34, 66); ctx.closePath(); }; ctx.fillStyle = G; ctx.strokeStyle = k; ctx.lineWidth = lw * 2; boy(); ctx.stroke(); ctx.fill();
  ctx.fillStyle = y; ctx.beginPath(); ctx.moveTo(-44, 20); ctx.quadraticCurveTo(-18, -66, 26, -122); ctx.lineTo(48, -108); ctx.quadraticCurveTo(12, -50, -14, 22); ctx.closePath(); ctx.fill(); ctx.lineWidth = lw; ctx.stroke();
  for (const [q, c] of [[6, Gk], [-4, G]]) { ctx.fillStyle = c; ctx.beginPath(); const L = at ? 34 : 58; ctx.moveTo(34 + q, -112); ctx.quadraticCurveTo(18 + q, -112 - L * 0.7, 36 + q, -112 - L); ctx.quadraticCurveTo(58 + q, -112 - L * 0.5, 54 + q, -108); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = G; ctx.beginPath(); ctx.moveTo(28, -112); ctx.quadraticCurveTo(58, -138, 88, -116); ctx.lineTo(142, -62); ctx.quadraticCurveTo(156, -40, 136, -28); ctx.quadraticCurveTo(116, -20, 100, -38); ctx.lineTo(62, -58); ctx.quadraticCurveTo(24, -74, 28, -112); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = at ? '#d8c6aa' : '#d6c2a2'; ctx.beginPath(); ctx.ellipse(132, -44, 19, 17, 0.6, 0, 7); ctx.fill(); ctx.fillStyle = '#33231a'; ctx.beginPath(); ctx.ellipse(138, -46, 4, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#24160e'; ctx.beginPath(); ctx.ellipse(78, -94, 7, 9, 0.3, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(80, -98, 2.6, 0, 7); ctx.fill(); ctx.strokeStyle = '#a4483f'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(112, -90); ctx.lineTo(92, -36); ctx.moveTo(48, -128); ctx.lineTo(104, -62); ctx.moveTo(98, -56); ctx.quadraticCurveTo(40, 0, -10, 6); ctx.stroke(); ctx.fillStyle = '#e4b84e'; ctx.beginPath(); ctx.arc(104, -62, 6, 0, 7); ctx.fill(); ctx.restore();
  // gövde
  ctx.fillStyle = G; ctx.strokeStyle = k; ctx.lineWidth = lw; const gv = () => { ctx.beginPath(); ctx.moveTo(-138, -238); ctx.bezierCurveTo(-90, -272, 60, -254, 104, -266); ctx.bezierCurveTo(150, -250, 146, -176, 112, -152); ctx.bezierCurveTo(50, -128, -40, -130, -94, -146); ctx.bezierCurveTo(-152, -156, -156, -214, -138, -238); ctx.closePath(); }; gv(); ctx.fill(); ctx.save(); gv(); ctx.clip(); ctx.fillStyle = rgba(Gk, 0.55); ctx.beginPath(); ctx.ellipse(-10, -126, 160, 34, 0, 0, 7); ctx.fill(); ctx.restore(); gv(); ctx.stroke();
  bacak(-108, faz, 0, 0); bacak(100, faz + 0.6 + Math.PI * 0.5, 0, 1);
  // örtü ve yük
  ctx.fillStyle = o.ortu || '#a4483f'; ctx.strokeStyle = k; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-84, -262); ctx.quadraticCurveTo(0, -276, 78, -262); ctx.lineTo(86, -176); ctx.quadraticCurveTo(0, -162, -92, -178); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#e4b84e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-88, -192); ctx.quadraticCurveTo(0, -176, 82, -190); ctx.stroke(); ctx.strokeStyle = '#e4b84e'; ctx.lineWidth = 3.5; for (let i = 0; i < 12; i++) { const X = -88 + i * 15.5; ctx.beginPath(); ctx.moveTo(X, -176 + 6 * Math.sin(i / 11 * Math.PI)); ctx.lineTo(X + 2 * Math.sin(faz + i), -160 + 6 * Math.sin(i / 11 * Math.PI)); ctx.stroke(); }
  if (o.yuk) o.yuk(ctx, lw); ctx.restore();
}
function kandilMasa(ctx, x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, -120, 330 + 14 * Math.sin(t * 9), '#ffb04e', 0.55); ctx.restore(); golge(ctx, 0, 10, 90, 0.4); ctx.lineJoin = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; const g = ctx.createLinearGradient(-50, 0, 50, 0); g.addColorStop(0, '#8a5a2a'); g.addColorStop(0.4, '#e2b65a'); g.addColorStop(1, '#7a4a20'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 4, 56, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-26, -2); ctx.lineTo(-15, -30); ctx.lineTo(15, -30); ctx.lineTo(26, -2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f7ead0'; ctx.beginPath(); ctx.roundRect(-14, -104, 28, 76, 6); ctx.fill(); ctx.stroke(); const f = 1 + 0.12 * Math.sin(t * 11), e = 3 * Math.sin(t * 7); for (const [r, c] of [[1, '#ff9a3c'], [0.62, '#ffe08a'], [0.32, '#fffbe6']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-13 * r, -112); ctx.quadraticCurveTo(-15 * r + e, -132 * f, e * 1.4, -108 - 56 * r * f); ctx.quadraticCurveTo(15 * r + e, -132 * f, 13 * r, -112); ctx.quadraticCurveTo(0, -104, -13 * r, -112); ctx.fill(); } ctx.restore(); }

// ---------------------------------------------------------------- atlı yolcu, kefen, perde, su
const AT = { at: 1, renk: '#9a6f4a', koyu: '#74502f', yel: '#3a2618', ortu: '#8a3b34' };
const atIs = (ctx, x, z, s, f, o = {}) => { golge(ctx, x, z + 6, 200 * s, 0.4); binek(ctx, x, z, s, f, Object.assign({}, AT, o)); };
function atli(ctx, K, x, z, s, R, f, t, o = {}) {      // binici eyerde; bacakları örtünün arkasında
  atIs(ctx, x, z, s, f, o); const zip = 5 * Math.abs(Math.sin(f)) * (o.har === undefined ? 1 : o.har) * s, yon = o.yon || 1; ctx.save(); ctx.beginPath(); ctx.rect(x - 500 * s, z - 1400 * s, 1000 * s, 1400 * s - 214 * s); ctx.clip();
  if (o.on) { const p = bust(x, z - 262 * s - 4.55 * R - zip, R, t, 0.7); o.on(p); insanCiz(ctx, K, p, t); } else yanKisi(ctx, K, { x: x - 6 * s * yon, zemin: z - 262 * s + 2.55 * R - zip, R, yon, faz: 0, har: 0, elOn: o.elOn || [1.35, 1.7], elArka: o.elArka || [1.25, 1.75], bak: o.bak || [0.4, 0.2], basEgim: o.basEgim || 0 }, t); ctx.restore();
}
// tahta kerevet üstünde beyaz örtülü cenaze: yalnız örtü görünür
function kefenli(g, x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; golge(g, 0, 120, 330, 0.36); g.strokeStyle = 'rgba(52,34,22,0.85)'; g.lineWidth = 6; g.fillStyle = '#7a5538'; for (const q of [-236, 214]) { g.beginPath(); g.rect(q, 20, 24, 100); g.fill(); g.stroke(); } g.beginPath(); g.roundRect(-290, 0, 580, 30, 6); g.fill(); g.stroke();
  const n = 1.2 * Math.sin((o.t || 0) * 0.8); g.fillStyle = gradD(g, -110, 80, [[0, '#fffdf4'], [0.55, '#f3ead4'], [1, '#d8c9aa']]); g.beginPath(); g.moveTo(-268, 4); g.bezierCurveTo(-262, -66, -210, -92, -168, -74); g.bezierCurveTo(-140, -62, -120, -88, -60, -92); g.bezierCurveTo(20, -98, 120, -78, 188, -66); g.bezierCurveTo(214, -96, 254, -86, 262, 4); g.lineTo(272 + n, 62); g.quadraticCurveTo(210, 48, 150, 66); g.quadraticCurveTo(70, 50, 0, 68); g.quadraticCurveTo(-80, 50, -150, 68); g.quadraticCurveTo(-210, 50, -276 + n, 64); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(150,126,86,0.55)'; g.lineWidth = 5; g.lineCap = 'round'; for (const [a, b, c, d, e, f] of [[-170, -66, -176, -10, -160, 50], [-60, -84, -70, -20, -50, 52], [60, -84, 50, -20, 66, 52], [180, -58, 176, 0, 190, 48], [-230, -40, -236, 0, -228, 50]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); } g.restore();
}
function kova(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = 'rgba(52,34,22,0.85)'; g.lineWidth = 6; g.beginPath(); g.arc(0, -78, 54, Math.PI, 0); g.stroke(); g.fillStyle = gradD(g, -80, 20, [[0, '#a37a50'], [1, '#76512f']]); g.beginPath(); g.moveTo(-56, -78); g.lineTo(56, -78); g.lineTo(44, 20); g.lineTo(-44, 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#8fc4cc'; g.beginPath(); g.ellipse(0, -78, 56, 13, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 8; g.strokeStyle = '#5c4632'; for (const q of [-54, -8]) { g.beginPath(); g.moveTo(-54 + (q + 78) * 0.1, q); g.lineTo(54 - (q + 78) * 0.1, q); g.stroke(); } g.restore(); }
// yıkama perdesi: ardında yalnız gölgeler
function yikama(ctx, t, su, o = {}) {
  const X0 = -40, X1 = 1120, Y0 = 560, Y1 = 1500; ctx.save(); ctx.lineCap = 'round'; for (const x of [X0 - 14, X1 + 14]) { ctx.strokeStyle = '#4e3524'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(x, Y0 - 60); ctx.lineTo(x, 1530); ctx.stroke(); ctx.strokeStyle = '#8a6242'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x, Y0 - 60); ctx.lineTo(x, 1530); ctx.stroke(); } ctx.strokeStyle = '#c9ad7c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(X0 - 14, Y0 - 20); ctx.quadraticCurveTo(540, Y0 + 26, X1 + 14, Y0 - 20); ctx.stroke();
  const alt = x => Y1 + 14 * Math.sin(x * 0.012 + t * 1.1) + 6 * Math.sin(x * 0.03 - t), yol = () => { ctx.beginPath(); ctx.moveTo(X0 + 10, Y0 - 16); ctx.quadraticCurveTo(540, Y0 + 32, X1 - 10, Y0 - 16); ctx.lineTo(X1 - 4, alt(X1)); for (let x = X1 - 40; x >= X0; x -= 40) ctx.lineTo(x, alt(x)); ctx.closePath(); }; yol(); ctx.fillStyle = gradD(ctx, Y0, Y1, [[0, '#f6ebcf'], [0.5, '#fff6dd'], [1, '#e8d6b0']]); ctx.fill(); ctx.save(); yol(); ctx.clip(); hale(ctx, 560, 980, 620, '#fffdf0', 0.95);
  let bx = 640, by = 1060; ctx.save(); ctx.globalAlpha = 0.62; ctx.filter = 'blur(5px)'; katman(ctx, g => { kefenli(g, 560, 1330, 1.12, { t }); const eg = 0.5 + 0.5 * Math.sin(t * 2.2); yanKisi(g, KARAKTER.yolcu, { x: 250, zemin: 1470, R: 92, yon: 1, faz: 0.3, har: 0, egim: 22 + 4 * eg, basEgim: 14, elOn: [1.9, 1.7 + 0.12 * Math.sin(t * 4)], elArka: [1.7, 1.95] }, t); yanKisi(g, KARAKTER.kiz, { x: 962, zemin: 1470, R: 90, yon: -1, faz: 0.3, har: 0, egim: 8, basEgim: 8, elOn: [1.95, 0.72], elArka: [1.7, 1.0] }, t); [bx, by] = ibrikCiz(g, 742, 1070, 0.66, -0.5 - 0.1 * eg); }, o => { o.globalCompositeOperation = 'source-atop'; o.fillStyle = '#7a5b46'; o.fillRect(0, 0, 1080, 1920); }); ctx.restore();
  if (su > 0.01) { ctx.save(); ctx.globalAlpha = su; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { ctx.strokeStyle = ['rgba(120,180,196,0.75)', 'rgba(214,240,240,0.95)', 'rgba(150,204,214,0.8)', 'rgba(255,255,255,0.9)'][i]; ctx.lineWidth = [15, 9, 6, 3][i]; ctx.beginPath(); ctx.moveTo(bx + i * 2 - 2, by + 6); ctx.quadraticCurveTo(bx - 26 + 5 * Math.sin(t * 7 + i), by + 60, bx - 30 + 6 * Math.sin(t * 9 + i), 1238); ctx.stroke(); } const r = rastgele(6); for (let i = 0; i < 18; i++) { const u = (t * 1.3 + r()) % 1, a = -0.4 - 2.3 * r(), v = 60 + 90 * r(); ctx.fillStyle = `rgba(190,228,232,${0.9 * (1 - u)})`; ctx.beginPath(); ctx.arc(bx - 30 + Math.cos(a) * v * u, 1238 + Math.sin(a) * v * u + 120 * u * u, 6 * (1 - 0.5 * u), 0, 7); ctx.fill(); } ctx.restore(); }
  ctx.strokeStyle = 'rgba(176,146,98,0.4)'; ctx.lineWidth = 9; for (let i = 1; i < 12; i++) { const x = X0 + i * 97; ctx.beginPath(); ctx.moveTo(x, Y0 - 20); ctx.quadraticCurveTo(x + 14 * Math.sin(t * 0.9 + i), 1000, x + 10 * Math.sin(t * 1.1 + i * 0.7), Y1 + 30); ctx.stroke(); } ctx.restore(); yol(); ctx.strokeStyle = 'rgba(96,70,42,0.7)'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
}
// rüzgârda savrulan yapraklar
function guzYel(ctx, t, n, a = 0.9, R = ['#c98f3e', '#dcae58', '#b0702f']) { const r = rastgele(41); for (let i = 0; i < n; i++) { const h = 150 + 160 * r(), x = ((r() * 1500 + t * h) % 1500) - 200, y = 300 + r() * 1300 + 50 * Math.sin(t * 1.3 + i), b = 7 + 9 * r(), q = r() * 6; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(q + t * (1 + r())); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + q))); ctx.fillStyle = R[i % 3]; ctx.beginPath(); ctx.moveTo(-b, 0); ctx.quadraticCurveTo(0, -b * 0.8, b, 0); ctx.quadraticCurveTo(0, b * 0.8, -b, 0); ctx.fill(); ctx.restore(); } }
function kurek(g, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = 'rgba(52,34,22,0.85)'; g.lineWidth = 5; g.fillStyle = '#9a7046'; g.beginPath(); g.roundRect(-9, -430, 18, 440, 8); g.fill(); g.stroke(); g.fillStyle = '#8b8f94'; g.beginPath(); g.moveTo(-44, 0); g.lineTo(44, 0); g.lineTo(40, 70); g.quadraticCurveTo(0, 118, -40, 70); g.closePath(); g.fill(); g.stroke(); g.restore(); }

// yandan yürüyen kişi (üzgünken kaşın iç ucu kalkar)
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
  if (K.kasKontur) { ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.15 * R; ctx.beginPath(); if (p.uzgun) { ctx.moveTo(0.34 * R, -0.25 * R); ctx.quadraticCurveTo(0.52 * R, -0.40 * R, 0.76 * R, -0.47 * R); } else { ctx.moveTo(0.36 * R, -0.3 * R); ctx.quadraticCurveTo(0.56 * R, -0.42 * R, 0.74 * R, -0.28 * R); } ctx.stroke(); }
  ctx.strokeStyle = K.kas; ctx.lineWidth = 0.09 * R; ctx.beginPath(); if (p.uzgun) { ctx.moveTo(0.34 * R, -0.25 * R); ctx.quadraticCurveTo(0.52 * R, -0.40 * R, 0.76 * R, -0.47 * R); } else { ctx.moveTo(0.36 * R, -0.3 * R); ctx.quadraticCurveTo(0.56 * R, -0.42 * R, 0.74 * R, -0.28 * R); } ctx.stroke();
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


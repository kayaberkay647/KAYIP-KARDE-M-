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

function arkaKisi(ctx, K, p, t) {
  const c = K.cocuk || 1, R = p.R, B = R * c, s1 = Math.sin(p.faz || 0), har = p.har === undefined ? 1 : p.har, y0 = p.zemin - 5.86 * B - Math.abs(s1) * 0.06 * B * har;
  ctx.save(); ctx.translate(p.x, y0); ctx.rotate(derece((p.egim || 0) + 1.6 * s1 * har));
  const ba = { A: [-0.5, 5.55 - 0.24 * Math.max(0, s1) * har], B: [0.5, 5.55 - 0.24 * Math.max(0, -s1) * har] };
  const kol = (yon, h) => { if (K.modern) { kolCiz(ctx, K, B, yon, h, (yon < 0 ? p.elTipA : p.elTipB) || p.elTip || (p.elAcik ? 'acik' : 'yumruk'), t, yon * derece(p.elAcik || 0)); return [h[0] * B, h[1] * B]; } const om = [yon * 0.96 * (K.omuz || 1) * B, 0.34 * B], { dirsek, el } = dirsekHesap(om, [h[0] * B, h[1] * B], 1.25 * B, 1.15 * B, yon); tup(ctx, [om, dirsek, el], 0.52 * B, K.ust.renk); if (p.elAcik) elCiz(ctx, K, B, el, yon, 'acik', t, yon * derece(p.elAcik)); else { ctx.beginPath(); ctx.arc(el[0], el[1], 0.27 * B, 0, 7); boya(ctx, K.deri, KONTUR, LW * 0.85); } return el; };
  const g = [[-0.45, -0.04], [-1.0, 0.08], [-1.2, 0.5], [-1.12, 2.2], [-1.08, 3.45], [1.08, 3.45], [1.12, 2.2], [1.2, 0.5], [1.0, 0.08], [0.45, -0.04]].map(([x, y]) => [x * (K.omuz || 1) * B, y * B]);
  if (p.bagli) { kol(-1, [-0.3, 1.8]); kol(1, [0.3, 1.8]); }
  if (K.entari) { for (const sg of [-1, 1]) yemeni(ctx, K, B, ba[sg < 0 ? 'A' : 'B'][0] * B, ba[sg < 0 ? 'A' : 'B'][1] * B, sg); const d = s1 * 0.07 * har; ctx.beginPath(); ctx.moveTo(-1.12 * B, 2.9 * B); ctx.lineTo(1.12 * B, 2.9 * B); ctx.quadraticCurveTo(1.32 * B, 4.3 * B, (1.44 + d) * B, 5.38 * B); ctx.quadraticCurveTo(0, 5.62 * B, (-1.44 + d) * B, 5.38 * B); ctx.quadraticCurveTo(-1.32 * B, 4.3 * B, -1.12 * B, 2.9 * B); ctx.closePath(); boya(ctx, K.ust.renk, KONTUR, LW); ctx.strokeStyle = 'rgba(20,20,10,0.24)'; ctx.lineWidth = 0.06 * B; for (const q of [-0.7, -0.25, 0.25, 0.7]) { ctx.beginPath(); ctx.moveTo(q * 0.8 * B, 3.1 * B); ctx.quadraticCurveTo(q * B, 4.3 * B, (q * 1.25 + d) * B, 5.42 * B); ctx.stroke(); } }
  else if (K.modern) bacakCiz(ctx, K, B, ba); else salvarCiz(ctx, K, B, ba);
  ctx.beginPath(); egriYol(ctx, g, true, 0.55); boya(ctx, K.entari || K.modern ? K.ust.renk : K.ust.yelek, KONTUR, LW); ctx.save(); ctx.beginPath(); egriYol(ctx, g, true, 0.55); ctx.clip();
  if (K.entari) { ctx.strokeStyle = 'rgba(20,20,10,0.22)'; ctx.lineWidth = 0.06 * B; for (const q of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo(q * B, 0.9 * B); ctx.quadraticCurveTo(q * 0.8 * B, 2.2 * B, q * B, 3.6 * B); ctx.stroke(); } }
  else if (K.modern && K.etek) { ctx.strokeStyle = 'rgba(30,20,40,0.16)'; ctx.lineWidth = 0.05 * B; for (const q of [-0.6, 0.6]) { ctx.beginPath(); ctx.moveTo(q * B, 1.2 * B); ctx.quadraticCurveTo(q * 0.86 * B, 2.2 * B, q * B, 3.4 * B); ctx.stroke(); } }
  else if (K.modern) { ctx.fillStyle = K.ust.bant; ctx.fillRect(-2 * B, 3.14 * B, 4 * B, B); ctx.strokeStyle = rgba(KONTUR, 0.8); ctx.lineWidth = LW * 0.7; ctx.beginPath(); ctx.moveTo(-2 * B, 3.12 * B); ctx.lineTo(2 * B, 3.12 * B); ctx.stroke(); ctx.strokeStyle = 'rgba(30,20,40,0.16)'; ctx.lineWidth = 0.05 * B; for (const q of [-0.6, 0.6]) { ctx.beginPath(); ctx.moveTo(q * B, 1.2 * B); ctx.quadraticCurveTo(q * 0.86 * B, 2.2 * B, q * B, 3.1 * B); ctx.stroke(); } if (K.ust.tip === 'kapson') { ctx.beginPath(); ctx.moveTo(-0.8 * B, -0.1 * B); ctx.bezierCurveTo(-0.9 * B, 0.9 * B, -0.4 * B, 1.36 * B, 0, 1.4 * B); ctx.bezierCurveTo(0.4 * B, 1.36 * B, 0.9 * B, 0.9 * B, 0.8 * B, -0.1 * B); ctx.closePath(); boya(ctx, K.ust.bant, KONTUR, LW * 0.9); ctx.strokeStyle = 'rgba(30,20,40,0.24)'; ctx.lineWidth = 0.06 * B; ctx.beginPath(); ctx.moveTo(0, 0.5 * B); ctx.lineTo(0, 1.3 * B); ctx.stroke(); } }
  else { ctx.fillStyle = K.alt; ctx.fillRect(-2 * B, 3.0 * B, 4 * B, B); ctx.fillStyle = K.ust.kusak; ctx.fillRect(-2 * B, 2.3 * B, 4 * B, 0.76 * B); ctx.strokeStyle = K.ust.kusakKoyu; ctx.lineWidth = 0.05 * B; for (const y of [2.5, 2.7, 2.9]) { ctx.beginPath(); ctx.moveTo(-1.4 * B, y * B); ctx.lineTo(1.4 * B, (y + 0.05) * B); ctx.stroke(); } ctx.strokeStyle = K.ust.sirma; ctx.lineWidth = 0.07 * B; ctx.beginPath(); ctx.arc(0, 1.15 * B, 0.42 * B, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 1.15 * B, 0.2 * B, 0, 7); ctx.stroke(); }
  if (K.tulum) { ctx.fillStyle = K.tulum; ctx.fillRect(-2 * B, 2.2 * B, 4 * B, 3 * B); ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.7; ctx.beginPath(); ctx.moveTo(-2 * B, 2.2 * B); ctx.lineTo(2 * B, 2.2 * B); ctx.stroke(); for (const q of [-1, 1]) { ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.22 * B + LW; ctx.beginPath(); ctx.moveTo(q * 0.8 * B, -0.1 * B); ctx.lineTo(-q * 0.5 * B, 2.3 * B); ctx.stroke(); ctx.strokeStyle = K.tulum; ctx.lineWidth = 0.22 * B - LW * 0.4; ctx.stroke(); } }
  ctx.fillStyle = 'rgba(255,214,140,0.20)'; ctx.fillRect((p.isikYon || 1) > 0 ? 0.6 * B : -1.6 * B, -0.2 * B, B, 4 * B); ctx.restore();
  const elA = p.bagli ? [0, 0] : kol(-1, p.elA || [-1.1, 2.7]), elB = p.bagli ? [0, 0] : kol(1, p.elB || [1.1, 2.7]);
  // baş (arkadan)
  ctx.save(); ctx.translate(0, -1.0 * R - 0.3 * B); ctx.rotate(derece(p.basEgim || 0)); tup(ctx, [[0, 0.8 * R], [0, 1.2 * R]], 0.5 * R, K.deri);
  if (K.sac.tip !== 'basortu') for (const sg of [-1, 1]) daire(ctx, sg * 0.97 * R, 0.1 * R, 0.22 * R, K.deri, LW * 0.9); arkaBaslik(ctx, K, R, t);
  ctx.restore(); const a = derece((p.egim || 0) + 1.6 * s1 * har), dn = ([x, y]) => [p.x + x * Math.cos(a) - y * Math.sin(a), y0 + x * Math.sin(a) + y * Math.cos(a)];
  ctx.restore(); return { elA: dn(elA), elB: dn(elB) };
}

// ---------------------------------------------------------------- figürler: gölge, yandan ve arkadan görünüş; ardından eşyalar
function golge(ctx, x, y, rx, a = 0.32) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(60,30,46,${a})`); g.addColorStop(0.6, `rgba(60,30,46,${a * 0.7})`); g.addColorStop(1, 'rgba(60,30,46,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); }


function damlaYol(ctx, s) { ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.bezierCurveTo(s * 0.24, -s * 0.9, s * 0.9, -s * 0.42, s * 0.9, s * 0.18); ctx.bezierCurveTo(s * 0.9, s * 0.74, s * 0.48, s, 0, s); ctx.bezierCurveTo(-s * 0.48, s, -s * 0.9, s * 0.74, -s * 0.9, s * 0.18); ctx.bezierCurveTo(-s * 0.9, -s * 0.42, -s * 0.24, -s * 0.9, 0, -s * 1.5); ctx.closePath(); }
function damlaCiz(ctx, x, y, s, o = {}) { ctx.save(); ctx.translate(x, y); if (o.hale) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, s * 4, '#bcd8ff', o.hale * 0.6); ctx.restore(); } ctx.scale(1, o.boy || 1); damlaYol(ctx, s); const g = ctx.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#d9ecff'); g.addColorStop(1, '#7fb2ea'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(48,74,130,0.85)'; ctx.lineWidth = Math.max(1.4, s * 0.12); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-s * 0.32, s * 0.16, s * 0.14, s * 0.3, 0.35, 0, 7); ctx.fill(); ctx.restore(); }
function yuzNokta(K, p, lx, ly) { const c = K.cocuk || 1, a = derece(p.egim || 0), b = derece(p.basEgim || 0), X0 = lx * p.R + (p.don || 0) * 0.08 * p.R, Y0 = ly * p.R, x = X0 * Math.cos(b) - Y0 * Math.sin(b) + (p.basX || 0) * p.R, y = X0 * Math.sin(b) + Y0 * Math.cos(b) - (1.0 * p.R + 0.3 * p.R * c) + (p.basY || 0) * p.R; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; }
function gozYasi(ctx, K, p, yan, u, b = 1) { if (u <= 0 || u >= 1.35) return; const v = Math.min(1, u), q = yumusak(v), iz = yuzNokta(K, p, yan * 0.42, 0.28), son = yuzNokta(K, p, yan * (0.42 + 0.06 * q), 0.28 + 0.52 * q), a = 1 - yumusak((u - 1) / 0.35); ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(214,234,255,0.7)'; ctx.lineWidth = 0.05 * p.R; ctx.beginPath(); ctx.moveTo(...iz); ctx.lineTo(...son); ctx.stroke(); damlaCiz(ctx, son[0], son[1], 0.085 * p.R * b * Math.min(1, v * 6), { hale: 0.4 }); ctx.restore(); }
function parilti(ctx, x, y, s, a, renk = '#fff4cf') { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; hale(ctx, x, y, s * 2.4, renk, 0.5); ctx.fillStyle = renk; ctx.translate(x, y); ctx.beginPath(); for (let k = 0; k < 8; k++) { const A = k * Math.PI / 4, q = k % 2 ? s * 0.16 : s; ctx.lineTo(Math.cos(A) * q, Math.sin(A) * q); } ctx.closePath(); ctx.fill(); ctx.restore(); }

// ikili saçın kuyruğu: kurdele + kabarık tutam (0,0 = bağ yeri, aşağı doğru)
function ikiliKuyruk(ctx, s, R, q) { ctx.beginPath(); ctx.moveTo(-0.12 * R, 0); ctx.bezierCurveTo(-0.52 * R, 0.24 * R, -0.46 * R, 0.86 * R, -0.04 * R, 1.16 * R); ctx.bezierCurveTo(0.46 * R, 0.86 * R, 0.5 * R, 0.24 * R, 0.12 * R, 0); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.9); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.06 * R; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-0.14 * R, 0.3 * R); ctx.quadraticCurveTo(-0.24 * R, 0.6 * R, -0.08 * R, 0.88 * R); ctx.stroke(); for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0.02 * R); ctx.bezierCurveTo(k * 0.16 * R, -0.24 * R, k * 0.42 * R, -0.18 * R, k * 0.36 * R, 0.06 * R); ctx.bezierCurveTo(k * 0.32 * R, 0.24 * R, k * 0.12 * R, 0.16 * R, 0, 0.02 * R); ctx.closePath(); boya(ctx, s.kurdele, KONTUR, LW * 0.75); } ctx.beginPath(); ctx.arc(0, 0.02 * R, 0.09 * R, 0, 7); boya(ctx, s.kurdele, KONTUR, LW * 0.7); }

// ---------------------------------------------------------------- gül: hikâyenin ana motifi (kat kat yapraklı, önbellekli)
const GULREN = [['#f7bcc6', '#ee8fa2', '#d9627c', '#b8445f'], ['#fbd3d2', '#f5aeb4', '#e58595', '#c9627a'], ['#fff0e6', '#fbd9cc', '#f0b3a8', '#d98a86'], ['#f29aa8', '#df6680', '#c1455f', '#982f4a']];
function gulSprite(k) {
  return onbellek('gul' + k, 200, 200, g => { const [a, b, c, e] = GULREN[k % 4], r = rastgele(k * 17 + 3); g.translate(100, 100); g.rotate(r() * 6); g.lineJoin = 'round'; const yap = (n, d, s, renk, ofs) => { for (let i = 0; i < n; i++) { const A = ofs + i * 6.283 / n; g.save(); g.rotate(A); g.translate(d, 0); g.beginPath(); g.moveTo(-s * 0.7, 0); g.bezierCurveTo(-s * 0.7, -s * 1.05, s * 0.75, -s * 1.1, s * 0.86, -s * 0.12); g.bezierCurveTo(s * 0.95, s * 0.95, -s * 0.6, s * 1.05, -s * 0.7, 0); g.closePath(); const q = g.createLinearGradient(-s, 0, s, 0); q.addColorStop(0, hexKar(renk, e, 0.35)); q.addColorStop(0.6, renk); q.addColorStop(1, hexKar(renk, '#ffffff', 0.35)); g.fillStyle = q; g.fill(); g.strokeStyle = rgba(e, 0.8); g.lineWidth = 2.4; g.stroke(); g.restore(); } };
    yap(5, 46, 42, a, 0); yap(5, 30, 34, b, 0.7); yap(4, 16, 25, c, 0.3); g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fillStyle = c; g.fill(); g.strokeStyle = e; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 40; i++) { const A = i * 0.32, R = 2 + i * 0.36; g.lineTo(Math.cos(A) * R, Math.sin(A) * R); } g.stroke(); });
}
function gulCiz(ctx, x, y, r, k = 0, a = 0) { if (r < 0.4) return; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(gulSprite(k), -r * 1.08, -r * 1.08, r * 2.16, r * 2.16); ctx.restore(); }
function gulYaprak(ctx, x, y, r, a, k = 0) { if (r < 0.4) return; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(onbellek('gulyap' + (k % 3), 120, 70, g => { const c = ['#6f9a68', '#86ae74', '#5a8560'][k % 3]; g.beginPath(); g.moveTo(6, 35); g.bezierCurveTo(30, 0, 82, 2, 114, 35); g.bezierCurveTo(82, 68, 30, 70, 6, 35); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(48,74,58,0.75)'; g.lineWidth = 3; g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(8, 35); g.lineTo(104, 35); for (const q of [36, 58, 80]) { g.moveTo(q, 35); g.lineTo(q + 14, 20); g.moveTo(q, 35); g.lineTo(q + 14, 50); } g.strokeStyle = 'rgba(230,246,210,0.6)'; g.stroke(); }), -4, -r * 0.35, r * 1.2, r * 0.7); ctx.restore(); }
function tacYaprak(ctx, x, y, b, a, d, renk) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, 0.35 + 0.65 * Math.abs(d)); ctx.fillStyle = renk; ctx.beginPath(); ctx.moveTo(0, b); ctx.bezierCurveTo(-b * 1.1, b * 0.2, -b * 0.7, -b, 0, -b * 0.72); ctx.bezierCurveTo(b * 0.7, -b, b * 1.1, b * 0.2, 0, b); ctx.fill(); ctx.strokeStyle = 'rgba(180,80,100,0.35)'; ctx.lineWidth = Math.max(0.8, b * 0.07); ctx.stroke(); ctx.restore(); }
function yaprakYagmuru(ctx, t, n, o = {}) { const r = rastgele(o.tohum || 21), ren = o.ren || ['#f7b6c1', '#fbd0d3', '#f090a2', '#fff0ec']; for (let i = 0; i < n; i++) { const h = 60 + r() * 90, f = r() * 6.28, x0 = r() * 1400 - 160, y0 = r() * 2100, y = (y0 + t * h) % 2100 - 90, x = x0 + 60 * Math.sin(t * 0.8 + f) + (o.ruzgar || 26) * Math.sin(t * 0.3 + f), b = (o.boy || 11) * (0.6 + r() * 0.8); ctx.save(); ctx.globalAlpha *= 0.92; tacYaprak(ctx, x, y, b, f + t * (0.6 + r()), Math.sin(t * 1.4 + f), ren[i % ren.length]); ctx.restore(); } }

// dünyadaki bir noktanın kişinin gövde birimindeki yeri (elin gideceği hedef)
const hedef = (p, c, X, Y) => { const a = -derece(p.egim || 0), x = X - p.x, y = Y - p.y, k = p.R * c; return [(x * Math.cos(a) - y * Math.sin(a)) / k, (x * Math.sin(a) + y * Math.cos(a)) / k]; };
// ---------------------------------------------------------------- HİKÂYENİN EŞYASI: zümrüt kadife torba (tek canlı renk) ve altınlar
function sikke(ctx, x, y, r, aci = 0, yas = 1, isik = 0) {        // yazısız altın: ortasında sekiz köşeli yıldız; yas: eğim (1 = düz karşıdan)
  if (r < 0.6) return; const Y = Math.max(0.08, Math.abs(yas)); ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.lineJoin = 'round'; const kal = r * 0.16 * Math.sqrt(1 - Math.min(1, Y * Y * 0.98));
  ctx.fillStyle = '#a56f1e'; ctx.beginPath(); ctx.ellipse(0, kal, r, r * Y, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#5f3a10'; ctx.lineWidth = Math.max(1, r * 0.07); ctx.stroke();
  const g = ctx.createLinearGradient(-r, -r * Y, r, r * Y); g.addColorStop(0, '#fff0b0'); g.addColorStop(0.35, '#f5c84e'); g.addColorStop(0.75, '#d99a2c'); g.addColorStop(1, '#b87a20'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * Y, 0, 0, 7); ctx.fill(); ctx.stroke();
  if (r > 7) { ctx.scale(1, Y); ctx.strokeStyle = 'rgba(134,84,20,0.75)'; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(150,96,24,0.62)'; ctx.beginPath(); for (let q = 0; q < 16; q++) { const k = r * (q % 2 ? 0.368 : 0.481), a = q * Math.PI / 8; ctx.lineTo(Math.cos(a) * k, Math.sin(a) * k); } ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fbdc7c'; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(255,252,228,${0.5 + 0.5 * isik})`; ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.5, r * 0.26, r * 0.1, -0.7, 0, 7); ctx.fill(); }
  ctx.restore();
}
function sutun(ctx, x, y, r, n, t = 0) { for (let i = 0; i < n; i++) sikke(ctx, x + Math.sin(i * 2.4 + x) * r * 0.06, y - i * r * 0.22, r, 0, 0.34, i === n - 1 ? 0.6 + 0.4 * Math.sin(t * 3 + x) : 0); }

// minik el: (x, y) avuç ortası, r yarıçap; tut: 1 → parmaklar kavrar
function minikEl(g, x, y, r, aci = 0, tut = 0, ten = '#f7c8ae') { g.save(); g.translate(x, y); g.rotate(aci); g.lineJoin = 'round'; const L = Math.max(2.6, r * 0.13); for (let i = 0; i < 4; i++) { const q = -0.66 + i * 0.44, u = (0.98 - 0.26 * tut) * r; g.beginPath(); g.ellipse(q * r, -u * (1 - 0.12 * Math.abs(q)), 0.25 * r, (0.52 - 0.18 * tut) * r, q * 0.3, 0, 7); boya(g, ten, KONTUR, L); } g.beginPath(); g.ellipse(0, 0, 0.92 * r, 0.8 * r, 0, 0, 7); boya(g, ten, KONTUR, L); g.fillStyle = ten; g.beginPath(); g.ellipse(0, -0.42 * r, 0.74 * r, 0.4 * r, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0.78 * r, 0.1 * r, 0.24 * r, 0.46 * r, 0.7, 0, 7); boya(g, ten, KONTUR, L); g.strokeStyle = 'rgba(200,120,96,0.6)'; g.lineWidth = L * 0.8; for (const q of [-0.4, 0, 0.4]) { g.beginPath(); g.moveTo(q * r, -0.74 * r); g.lineTo(q * r * 0.9, -0.42 * r); g.stroke(); } g.restore(); }
// yenidoğan: (x, y) başın ortası, R baş yarıçapı, gövde +y yönünde; o: { agla 0..1, el: [[x,y,açı,tut]…] (R biriminde), koku }
function yavruCiz(g, x, y, R, aci, t, o = {}) {
  const ten = '#f7c8ae', koyu = '#e5a68a', a = o.agla || 0, L = Math.max(3.2, R * 0.045), hop = a * 0.02 * Math.sin(t * 17) * R; g.save(); g.translate(x, y + hop); g.rotate(aci + a * 0.02 * Math.sin(t * 9)); g.lineJoin = 'round'; g.lineCap = 'round'; const n = 0.02 * Math.sin(t * 2.4);
  // kundak
  const govde = () => { g.beginPath(); g.moveTo(-0.92 * R, 0.3 * R); g.bezierCurveTo(-(1.36 + n) * R, 1.0 * R, -1.2 * R, 2.3 * R, -0.62 * R, 2.86 * R); g.quadraticCurveTo(0, 3.16 * R, 0.62 * R, 2.86 * R); g.bezierCurveTo(1.2 * R, 2.3 * R, (1.36 + n) * R, 1.0 * R, 0.92 * R, 0.3 * R); g.closePath(); }; if (!o.govdesiz) { govde(); boya(g, '#fffaf4', KONTUR, L); g.save(); govde(); g.clip(); g.lineWidth = 0.13 * R; for (const [w, c] of [[1.52, '#f6b3c0'], [1.74, '#a6d2e6'], [2.3, '#f6b3c0'], [2.52, '#a6d2e6']]) { g.strokeStyle = c; g.beginPath(); g.moveTo(-1.5 * R, w * R); g.quadraticCurveTo(0, (w + 0.34) * R, 1.5 * R, w * R); g.stroke(); } g.fillStyle = 'rgba(90,70,120,0.10)'; g.beginPath(); g.ellipse(1.0 * R, 1.8 * R, 0.6 * R, 1.6 * R, -0.1, 0, 7); g.fill(); g.restore(); g.strokeStyle = 'rgba(120,100,140,0.4)'; g.lineWidth = 0.05 * R; g.beginPath(); g.moveTo(-0.7 * R, 0.94 * R); g.quadraticCurveTo(0.1 * R, 1.7 * R, 0.86 * R, 1.3 * R); g.stroke(); }
  g.beginPath(); g.ellipse(0, 0.02 * R, 1.17 * R, 1.13 * R, 0, 0, 7); boya(g, '#fffaf4', KONTUR, L); g.beginPath(); g.ellipse(0, 0.08 * R, R, 0.96 * R, 0, 0, 7); boya(g, ten, KONTUR, L * 0.85);
  // saç tutamı, yanaklar
  g.fillStyle = '#5a3d34'; g.beginPath(); g.moveTo(-0.36 * R, -0.82 * R); g.quadraticCurveTo(-0.1 * R, -0.5 * R, 0.12 * R, -0.62 * R); g.quadraticCurveTo(0.02 * R, -0.42 * R, 0.3 * R, -0.5 * R); g.quadraticCurveTo(0.46 * R, -0.62 * R, 0.4 * R, -0.8 * R); g.quadraticCurveTo(0, -1.02 * R, -0.36 * R, -0.82 * R); g.closePath(); g.fill(); g.fillStyle = `rgba(240,120,110,${0.42 + 0.25 * a})`; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 0.56 * R, 0.4 * R, 0.2 * R, 0.14 * R, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#4b2f32'; g.lineWidth = 0.065 * R; for (const q of [-1, 1]) { g.beginPath(); if (a > 0.4) { g.moveTo(q * 0.56 * R, 0.0); g.quadraticCurveTo(q * 0.36 * R, 0.2 * R, q * 0.18 * R, 0.12 * R); g.moveTo(q * 0.56 * R, 0.22 * R); g.lineTo(q * 0.36 * R, 0.15 * R); } else { g.arc(q * 0.38 * R, 0.04 * R, 0.17 * R, 0.4, Math.PI - 0.4); } g.stroke(); g.lineWidth = 0.05 * R; g.strokeStyle = '#8a5f50'; g.beginPath(); g.moveTo(q * 0.24 * R, (-0.2 - 0.06 * a) * R); g.quadraticCurveTo(q * 0.4 * R, (-0.3 + 0.1 * a) * R, q * 0.56 * R, (-0.2 + 0.07 * a) * R); g.stroke(); g.strokeStyle = '#4b2f32'; g.lineWidth = 0.065 * R; }
  g.fillStyle = koyu; g.beginPath(); g.ellipse(0, 0.27 * R, 0.09 * R, 0.065 * R, 0, 0, 7); g.fill(); if (a > 0.12) { const m = a * (0.75 + 0.25 * Math.sin(t * 13)); g.beginPath(); g.ellipse(0, 0.58 * R, 0.26 * R, (0.06 + 0.2 * m) * R, 0, 0, 7); boya(g, '#8a343a', KONTUR, 0.05 * R); g.fillStyle = '#ee8a8a'; g.beginPath(); g.ellipse(0, (0.6 + 0.12 * m) * R, 0.15 * R, 0.07 * m * R, 0, 0, 7); g.fill(); } else { g.lineWidth = 0.055 * R; g.beginPath(); g.arc(0, 0.46 * R, 0.13 * R, 0.5, Math.PI - 0.5); g.stroke(); }
  if (a > 0.5) for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (t * 0.9 + i * 0.5 + (q > 0 ? 0.23 : 0)) % 1; g.save(); g.globalAlpha *= Math.sin(Math.PI * u) * (a - 0.3); damlaCiz(g, q * (0.46 + 0.14 * u) * R, (0.26 + 0.5 * u) * R, 0.1 * R, { hale: 0 }); g.restore(); }
  for (const [ex, ey, ea, tut, yan] of o.el || []) { const s = yan || (ex < 0 ? -1 : 1), sx = s * 0.72 * R, sy = 1.02 * R; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + ex * R) / 2 + s * 0.24 * R, (sy + ey * R) / 2 + 0.16 * R, ex * R, ey * R); g.strokeStyle = KONTUR; g.lineWidth = 0.5 * R + L * 2; g.stroke(); g.strokeStyle = '#fffaf4'; g.lineWidth = 0.5 * R; g.stroke(); minikEl(g, ex * R, ey * R, 0.3 * R, ea || 0, tut || 0, ten); }
  g.restore();
}
// havada süzülen koku: P0 → P1 kavisli ipeksi çizgiler ve taç yapraklar
function kokuYolu(ctx, P0, P1, t, a, kav = -160, n = 5) { if (a <= 0.01) return; ctx.save(); ctx.lineCap = 'round'; const N = q => [kar(P0[0], P1[0], q), kar(P0[1], P1[1], q) + kav * Math.sin(Math.PI * q)]; for (let i = 0; i < n; i++) { const G = ctx.createLinearGradient(P0[0], P0[1], P1[0], P1[1]), r = ['255,214,140', '250,176,194', '255,240,204'][i % 3]; for (const [q, w] of [[0, 0], [0.22, 0.6], [0.55, 0.7], [0.85, 0.5], [1, 0]]) G.addColorStop(q, `rgba(${r},${w * a})`); ctx.strokeStyle = G; ctx.lineWidth = 9 - i % 3 * 2.5; ctx.beginPath(); for (let k = 0; k <= 30; k++) { const q = k / 30, [x, y] = N(q), s = Math.sin(Math.PI * q) * (20 + 9 * i) * Math.sin(q * 6 + t * 1.5 + i * 1.3); k ? ctx.lineTo(x, y + s) : ctx.moveTo(x, y + s); } ctx.stroke(); } ctx.restore(); for (let i = 0; i < 9; i++) { const q = (t * 0.22 + i / 9) % 1, [x, y] = N(q); ctx.save(); ctx.globalAlpha *= a * Math.sin(Math.PI * q); if (i % 3 === 1) parilti(ctx, x, y + 26 * Math.sin(i * 2 + t), 13, 0.95, '#ffe6a8'); else tacYaprak(ctx, x, y + 30 * Math.sin(i + t), 19, i + t, Math.sin(t * 2 + i), '#f7a6b8'); ctx.restore(); } }
// kamera vizörü (ekran üstünde): köşeler, kırmızı kayıt ışığı
function vizor(ctx, t, a) { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; const X0 = 90, X1 = 990, Y0 = 330, Y1 = 1410, u = 110; for (const [x, y, p, q] of [[X0, Y0, 1, 1], [X1, Y0, -1, 1], [X0, Y1, 1, -1], [X1, Y1, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x + p * u, y); ctx.lineTo(x, y); ctx.lineTo(x, y + q * u); ctx.stroke(); } ctx.fillStyle = `rgba(238,70,70,${0.55 + 0.45 * Math.sin(t * 4)})`; ctx.beginPath(); ctx.arc(160, 400, 20, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; ctx.strokeRect(846, 384, 70, 34); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(853, 391, 42, 20); ctx.fillRect(918, 394, 7, 14); ctx.restore(); }

const kalpYol = (c, x, y, s) => { c.moveTo(x, y + 0.92 * s); c.bezierCurveTo(x - 1.5 * s, y - 0.10 * s, x - 0.92 * s, y - 1.18 * s, x, y - 0.42 * s); c.bezierCurveTo(x + 0.92 * s, y - 1.18 * s, x + 1.5 * s, y - 0.10 * s, x, y + 0.92 * s); c.closePath(); };

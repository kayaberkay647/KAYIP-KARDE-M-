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
  { const iy = (p.isikYon || 1) > 0 ? 1 : -1, ig = ctx.createLinearGradient(-0.1 * iy * B, 0, 1.2 * iy * B, 0); ig.addColorStop(0, 'rgba(255,214,140,0)'); ig.addColorStop(1, 'rgba(255,214,140,0.24)'); ctx.fillStyle = ig; ctx.fillRect(-1.6 * B, -0.2 * B, 3.2 * B, 4 * B); } ctx.restore();
  const elA = p.bagli ? [0, 0] : kol(-1, p.elA || [-1.1, 2.7]), elB = p.bagli ? [0, 0] : kol(1, p.elB || [1.1, 2.7]);
  // baş (arkadan)
  ctx.save(); ctx.translate(0, -1.0 * R - 0.3 * B); ctx.rotate(derece(p.basEgim || 0)); tup(ctx, [[0, 0.8 * R], [0, 1.2 * R]], 0.5 * R, K.deri);
  if (K.sac.tip !== 'basortu') for (const sg of [-1, 1]) daire(ctx, sg * 0.97 * R, 0.1 * R, 0.22 * R, K.deri, LW * 0.9); arkaBaslik(ctx, K, R, t);
  ctx.restore(); const a = derece((p.egim || 0) + 1.6 * s1 * har), dn = ([x, y]) => [p.x + x * Math.cos(a) - y * Math.sin(a), y0 + x * Math.sin(a) + y * Math.cos(a)];
  ctx.restore(); return { elA: dn(elA), elB: dn(elB) };
}

function kalpCiz(ctx, x, y, s, renk) { ctx.beginPath(); ctx.moveTo(x, y + s * 0.95); ctx.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.9, y - s * 1.15, x, y - s * 0.42); ctx.bezierCurveTo(x + s * 0.9, y - s * 1.15, x + s * 1.5, y - s * 0.1, x, y + s * 0.95); ctx.fillStyle = renk; ctx.fill(); }
// ---------------------------------------------------------------- figürler: gölge, yandan ve arkadan görünüş; ardından eşyalar
function golge(ctx, x, y, rx, a = 0.32) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(60,30,46,${a})`); g.addColorStop(0.6, `rgba(60,30,46,${a * 0.7})`); g.addColorStop(1, 'rgba(60,30,46,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); }


function damlaYol(ctx, s) { ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.bezierCurveTo(s * 0.24, -s * 0.9, s * 0.9, -s * 0.42, s * 0.9, s * 0.18); ctx.bezierCurveTo(s * 0.9, s * 0.74, s * 0.48, s, 0, s); ctx.bezierCurveTo(-s * 0.48, s, -s * 0.9, s * 0.74, -s * 0.9, s * 0.18); ctx.bezierCurveTo(-s * 0.9, -s * 0.42, -s * 0.24, -s * 0.9, 0, -s * 1.5); ctx.closePath(); }
function damlaCiz(ctx, x, y, s, o = {}) { ctx.save(); ctx.translate(x, y); if (o.hale) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, s * 4, '#bcd8ff', o.hale * 0.6); ctx.restore(); } ctx.scale(1, o.boy || 1); damlaYol(ctx, s); const g = ctx.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#d9ecff'); g.addColorStop(1, '#7fb2ea'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(48,74,130,0.85)'; ctx.lineWidth = Math.max(1.4, s * 0.12); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-s * 0.32, s * 0.16, s * 0.14, s * 0.3, 0.35, 0, 7); ctx.fill(); ctx.restore(); }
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
// çocuk şemsiyesi (yandan): tepe (0,0), sap aşağı; aci ile eğilir. Sapın ucunu döndürür
function semsiye(ctx, x, y, s, aci, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.lineJoin = ctx.lineCap = 'round'; const L = 4 / Math.max(0.7, s); ctx.strokeStyle = KONTUR; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 330); ctx.quadraticCurveTo(0, 366, 26, 366); ctx.quadraticCurveTo(50, 366, 50, 342); ctx.stroke(); ctx.strokeStyle = '#fbeee0'; ctx.lineWidth = 13 - L * 2; ctx.stroke();
  const RX = 236, RY = 176, n = 5, X = i => -RX + i * 2 * RX / n; ctx.beginPath(); ctx.moveTo(-RX, 170); ctx.bezierCurveTo(-RX, 40, -120, 6, 0, 0); ctx.bezierCurveTo(120, 6, RX, 40, RX, 170); for (let i = n; i > 0; i--) ctx.quadraticCurveTo((X(i) + X(i - 1)) / 2, 128, X(i - 1), 170); ctx.closePath(); boya(ctx, '#ee8398', KONTUR, L); ctx.save(); ctx.clip();
  for (const i of [1, 3]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(X(i) * 0.9, 40, X(i), 172); ctx.lineTo(X(i + 1), 172); ctx.quadraticCurveTo(X(i + 1) * 0.9, 40, 0, 0); ctx.fillStyle = '#f8b4bf'; ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (const [a, b] of [[-170, 108], [-96, 60], [-88, 128], [0, 44], [0, 104], [90, 62], [92, 130], [172, 110], [-40, 92], [44, 90]]) { ctx.beginPath(); ctx.arc(a, b, 9, 0, 7); ctx.fill(); } ctx.fillStyle = 'rgba(120,30,60,0.14)'; ctx.fillRect(70, 0, 200, 200); ctx.restore(); ctx.strokeStyle = 'rgba(75,49,66,0.55)'; ctx.lineWidth = 3; for (const i of [1, 2, 3, 4]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(X(i) * 0.9, 40, X(i), 170); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, -6, 9, 0, 7); boya(ctx, '#fbeee0', KONTUR, L); ctx.restore();
  return [x - Math.sin(aci) * 300 * s, y + Math.cos(aci) * 300 * s];
}
// rahmet: gökten süzülen altın ışık damlaları (x0..x1 arası, y1'e kadar)
function rahmet(ctx, t, n, x0, x1, y0, y1, a = 1, s = 1, tohum = 40) { if (a <= 0.01) return; const r = rastgele(tohum), D = onbellek('rahmetDamla', 160, 420, g => { hale(g, 80, 320, 78, '#ffb83c', 0.62); const q = g.createLinearGradient(0, 10, 0, 320); q.addColorStop(0, 'rgba(255,200,90,0)'); q.addColorStop(1, 'rgba(255,220,136,0.62)'); g.fillStyle = q; g.beginPath(); g.moveTo(80, 10); g.quadraticCurveTo(82, 220, 94, 318); g.lineTo(66, 318); g.quadraticCurveTo(78, 220, 80, 10); g.fill(); g.beginPath(); g.arc(80, 320, 15, 0, 7); g.fillStyle = '#fff3c8'; g.fill(); g.beginPath(); g.arc(80, 321, 8, 0, 7); g.fillStyle = '#ffffff'; g.fill(); }); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const hz = 0.15 + r() * 0.15, u = (r() + t * hz) % 1, d = 0.34 + r() * 0.5, x = kar(x0, x1, r()) + 26 * Math.sin(t * 0.9 + i) * s, y = kar(y0, y1, u); ctx.globalAlpha = a * Math.min(1, u * 5, (1 - u) * 6) * (0.7 + 0.3 * r()); ctx.drawImage(D, x - 80 * d * s, y - 320 * d * s, 160 * d * s, 420 * d * s); } ctx.restore(); }

// ---------------------------------------------------------------- göğüsteki ışık: hikâyenin tek kalıcı sıcak rengi (g: 0 sönük … 1 gür)
function kor(ctx, x, y, s, g, t, o = {}) {
  if (g <= 0.01) return; const n = 1 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 11.9 + 1), r = s * (1.7 + 4.4 * g) * n;
  ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, '#ff9a3a', Math.min(0.62, 0.2 + 0.5 * g)); hale(ctx, x, y, r * 0.42, '#ffd68c', Math.min(0.85, 0.3 + 0.7 * g)); ctx.restore();
  const k = s * (0.36 + 0.64 * g), h = n; ctx.save(); ctx.translate(x, y); ctx.rotate((o.yat || 0) + 0.05 * Math.sin(t * 5.1));
  const alev = q => { ctx.beginPath(); ctx.moveTo(0, -1.25 * k * h * q); ctx.bezierCurveTo(0.16 * k * q, -0.72 * k * q, 0.66 * k * q, -0.34 * k * q, 0.6 * k * q, 0.18 * k * q); ctx.bezierCurveTo(0.56 * k * q, 0.62 * k * q, 0.28 * k * q, 0.74 * k * q, 0, 0.74 * k * q); ctx.bezierCurveTo(-0.28 * k * q, 0.74 * k * q, -0.56 * k * q, 0.62 * k * q, -0.6 * k * q, 0.18 * k * q); ctx.bezierCurveTo(-0.62 * k * q, -0.2 * k * q, -0.2 * k * q, -0.5 * k * q, 0, -1.25 * k * h * q); ctx.closePath(); };
  alev(1); ctx.fillStyle = '#f58a2e'; ctx.fill(); ctx.translate(0, 0.14 * k); alev(0.68); ctx.fillStyle = '#ffc65a'; ctx.fill(); ctx.translate(0, 0.12 * k); alev(0.38); ctx.fillStyle = '#fff4d0'; ctx.fill(); ctx.restore();
}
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
function yildiz8(ctx, x, y, r, dis, ic) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = dis; for (const q of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(q); ctx.fillRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4); ctx.restore(); } if (ic) { ctx.fillStyle = ic; for (const q of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(q); ctx.fillRect(-r * 0.5, -r * 0.5, r, r); ctx.restore(); } ctx.fillStyle = dis; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, 7); ctx.fill(); } ctx.restore(); }
// (x, y) karnın ortası; s = 1 iken 200 birim geniş; o.acik 0..1 ağzı açılır, o.dolu altınları görünür, o.isik altın ışık
function torbaCiz(ctx, x, y, s, o = {}) {
  const a = o.acik || 0, t = o.t || 0; ctx.save(); ctx.translate(x, y); if (o.isik) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, -40 * s, 260 * s, '#ffd774', 0.75 * o.isik); ctx.restore(); } ctx.rotate(o.aci || 0); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const K = '#0f3d2c', bw = kar(34, 84, a), by = kar(-92, -104, a);
  // arka ağız dudağı ve altınlar
  if (a > 0.02) { ctx.fillStyle = '#0d4a35'; ctx.strokeStyle = K; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, by, bw, 26 * a + 4, 0, 0, 7); ctx.fill(); ctx.stroke(); if (o.dolu) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, by - 60, bw * 0.96, 60 + 24 * a, 0, 0, 7); ctx.clip(); const r = rastgele(33); for (let k = 0; k < 4; k++) for (let i = 0; i < 7 - k; i++) { const X = (i - (6 - k) / 2) * 25 * a + (r() - 0.5) * 8, Y = by + 12 - k * 13 * a - Math.cos((i - (6 - k) / 2) * 0.4) * 5; sikke(ctx, X, Y, 19, r() * 0.6 - 0.3, 0.42 + r() * 0.3, Math.max(0, Math.sin(t * 3 + i * 1.7 + k))); } ctx.restore(); } }
  // gövde
  const yol = () => { ctx.beginPath(); ctx.moveTo(-bw, by); ctx.bezierCurveTo(-bw - 6, by + 30, -kar(56, 88, a), -70, -kar(74, 92, a), -44); ctx.bezierCurveTo(-116, 8, -106, 84, -50, 98); ctx.quadraticCurveTo(0, 108, 50, 98); ctx.bezierCurveTo(106, 84, 116, 8, kar(74, 92, a), -44); ctx.bezierCurveTo(kar(56, 88, a), -70, bw + 6, by + 30, bw, by); ctx.quadraticCurveTo(0, by + 26 * a + 8, -bw, by); ctx.closePath(); };
  const g = ctx.createRadialGradient(-34, -6, 8, 0, 14, 128); g.addColorStop(0, '#3fbf87'); g.addColorStop(0.45, '#1c8a5c'); g.addColorStop(1, '#0c5238'); yol(); ctx.fillStyle = g; ctx.fill(); ctx.save(); yol(); ctx.clip();
  ctx.strokeStyle = 'rgba(5,44,30,0.42)'; ctx.lineWidth = 7; for (const q of [-62, -30, 6, 38, 66]) { ctx.beginPath(); ctx.moveTo(q * 0.42 * (1 + a), by); ctx.bezierCurveTo(q * 0.6, -58, q * 1.1, -34, q * 1.24, 10); ctx.stroke(); } ctx.strokeStyle = 'rgba(150,240,196,0.32)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-84, -14); ctx.quadraticCurveTo(-98, 34, -70, 72); ctx.stroke();
  // altın işleme: alt kuşak + yıldız
  ctx.strokeStyle = '#e4b84e'; ctx.lineWidth = 4.5; for (const q of [66, 84]) { ctx.beginPath(); ctx.moveTo(-120, q - 16); ctx.quadraticCurveTo(0, q + 10, 120, q - 16); ctx.stroke(); } ctx.fillStyle = '#f3d27a'; for (let i = -5; i <= 5; i++) { const X = i * 19, Y = 71 - Math.abs(i) * Math.abs(i) * 0.6; ctx.beginPath(); ctx.moveTo(X - 6, Y); ctx.lineTo(X, Y - 7); ctx.lineTo(X + 6, Y); ctx.lineTo(X, Y + 7); ctx.fill(); } ctx.restore();
  yildiz8(ctx, 0, 12, 37, '#e4b84e', '#0f6343'); ctx.strokeStyle = 'rgba(96,58,14,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 12, 11, 0, 7); ctx.stroke(); yol(); ctx.strokeStyle = K; ctx.lineWidth = 5.5; ctx.stroke();
  // ağız şeridi
  ctx.strokeStyle = '#e4b84e'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-bw, by); ctx.quadraticCurveTo(0, by + 26 * a + 8, bw, by); ctx.stroke(); if (a < 0.6) { ctx.globalAlpha *= 1 - a / 0.6; ctx.fillStyle = '#1c8a5c'; ctx.strokeStyle = K; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-34, -92); ctx.quadraticCurveTo(-58, -132, -44, -142); ctx.quadraticCurveTo(-20, -126, -6, -140); ctx.quadraticCurveTo(14, -126, 40, -144); ctx.quadraticCurveTo(58, -130, 34, -92); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.globalAlpha /= 1 - a / 0.6; }
  // sırma ip ve püsküller
  const sal = 5 * Math.sin(t * 2.1), ip = kar(1, 0.35, a); ctx.strokeStyle = '#7a4f16'; ctx.lineWidth = 11; ctx.beginPath(); if (a < 0.5) { ctx.moveTo(-37, -84); ctx.quadraticCurveTo(0, -70, 37, -84); } ctx.stroke(); ctx.strokeStyle = '#edc45a'; ctx.lineWidth = 6.5; ctx.stroke();
  for (const [q, bx, L] of [[-1, 44, 52], [1, 56, 66]]) { const x0 = q * kar(30, 86, a), y0 = kar(-80, -92, a), x1 = q * (bx + 34) + sal, y1 = y0 + L; for (const [w, c] of [[8, '#7a4f16'], [4.5, '#edc45a']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(q * (bx + 40), y0 + 6, x1, y1); ctx.stroke(); } ctx.fillStyle = '#e4b84e'; ctx.strokeStyle = '#7a4f16'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x1, y1 + 4, 8, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x1 - 6, y1 + 10); ctx.lineTo(x1 - 12 + sal * 0.4, y1 + 40); ctx.lineTo(x1 + 12 + sal * 0.4, y1 + 40); ctx.lineTo(x1 + 6, y1 + 10); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function sutun(ctx, x, y, r, n, t = 0) { for (let i = 0; i < n; i++) sikke(ctx, x + Math.sin(i * 2.4 + x) * r * 0.06, y - i * r * 0.22, r, 0, 0.34, i === n - 1 ? 0.6 + 0.4 * Math.sin(t * 3 + x) : 0); }

// açık kitap (yazısız): rahlenin üstünde
function kitapAcik(g, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(q * 50, -34, q * 118, -16); g.lineTo(q * 128, 22); g.quadraticCurveTo(q * 56, 2, 0, 28); g.closePath(); boya(g, '#fdf4de', KONTUR, 5); g.strokeStyle = 'rgba(130,100,70,0.45)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(q * 20, -6 + i * 10); g.quadraticCurveTo(q * 60, -22 + i * 10, q * 106, -8 + i * 9); g.stroke(); } } g.restore(); }

// başlıklar: fes (kesik koni + püskül) ve derviş külahı (uzun keçe); kafaya göre ek katmanda çizilir
function fes(ctx, k, p, t) { const R = k.z * p.R, a = Math.atan2(...((q, r) => [r[1] - q[1], r[0] - q[0]])(ekrana(k, kafaDunya(p, -1, -0.7)), ekrana(k, kafaDunya(p, 1, -0.7))));
  const [x, y] = ekrana(k, kafaDunya(p, 0, -0.62)); ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-0.98 * R, 0); ctx.lineTo(-0.74 * R, -1.05 * R); ctx.lineTo(0.74 * R, -1.05 * R); ctx.lineTo(0.98 * R, 0); ctx.quadraticCurveTo(0, 0.16 * R, -0.98 * R, 0); ctx.closePath(); boya(ctx, '#c8302a', KONTUR, 0.07 * R);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.moveTo(0.4 * R, -1.05 * R); ctx.lineTo(0.74 * R, -1.05 * R); ctx.lineTo(0.98 * R, 0); ctx.lineTo(0.6 * R, 0.08 * R); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -1.05 * R, 0.74 * R, 0.14 * R, 0, 0, Math.PI * 2); boya(ctx, '#a82420', KONTUR, 0.06 * R);
  const sw = 0.25 * Math.sin(t * 4); ctx.save(); ctx.translate(0.05 * R, -1.08 * R); ctx.rotate(0.5 + sw); ctx.strokeStyle = '#1e1a22'; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 0.55 * R); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-0.1 * R, 0.5 * R); ctx.lineTo(0.1 * R, 0.5 * R); ctx.lineTo(0.15 * R, 0.95 * R); ctx.lineTo(-0.15 * R, 0.95 * R); ctx.closePath(); boya(ctx, '#1e1a22', KONTUR, 0.04 * R); ctx.restore(); ctx.restore(); }
// ================================================================ ERTELENEN NAMAZ: insanlar ve ışıktan şekiller
// kanepeye uzanmış kişi: ayaklar (x,y), baş solda; a: yatış açısı (derece), ayar(p) pozu değiştirir
function uzanan(g, K, x, y, R, t, a, ayar, son) { g.save(); g.translate(x, y); g.rotate(derece(a)); const p = dur(0, 0, R, t, 0.4); p.elA = [-0.9, 2.2]; p.elB = [0.5, 1.9]; if (ayar) ayar(p); nefes(p, t, 1.2); insanCiz(g, K, p, t); if (son) son(g, p); g.restore(); return p; }
// ışıktan genç: insan çiziminin çevresinde tatlı bir ışık
const nurlu = (ctx, x, y, r, a, t) => { isikHale(ctx, x, y, r, a * (0.62 + 0.05 * Math.sin(t * 2)), '#ffe2a0'); isikHale(ctx, x, y - r * 0.12, r * 0.5, a * 0.55, '#fff8e0'); };
// rüzgârda savrulan yapraklar
function guzYel(ctx, t, n, a = 0.9, R = ['#c98f3e', '#dcae58', '#b0702f']) { const r = rastgele(41); for (let i = 0; i < n; i++) { const h = 150 + 160 * r(), x = ((r() * 1500 + t * h) % 1500) - 200, y = 300 + r() * 1300 + 50 * Math.sin(t * 1.3 + i), b = 7 + 9 * r(), q = r() * 6; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(q + t * (1 + r())); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + q))); ctx.fillStyle = R[i % 3]; ctx.beginPath(); ctx.moveTo(-b, 0); ctx.quadraticCurveTo(0, -b * 0.8, b, 0); ctx.quadraticCurveTo(0, b * 0.8, -b, 0); ctx.fill(); ctx.restore(); } }
function testi(ctx, x, y, s, ren = '#c07a4c') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(66,36,20,0.85)'; ctx.lineWidth = 5; ctx.lineWidth = 9; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q * 16, -168); ctx.bezierCurveTo(q * 66, -168, q * 62, -118, q * 44, -104); ctx.stroke(); } ctx.lineWidth = 5; const g = ctx.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, hexKar(ren, '#ffe0b0', 0.4)); g.addColorStop(0.6, ren); g.addColorStop(1, hexKar(ren, '#4a2416', 0.4)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-18, -184); ctx.lineTo(18, -184); ctx.lineTo(16, -140); ctx.bezierCurveTo(74, -112, 60, -14, 22, 0); ctx.lineTo(-22, 0); ctx.bezierCurveTo(-60, -14, -74, -112, -16, -140); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.save(); ctx.clip(); for (const [y, h, c] of [[-108, 12, LAC], [-92, 6, ALT], [-54, 10, LAL]]) { ctx.fillStyle = c; ctx.fillRect(-90, y, 180, h); } ctx.restore(); ctx.beginPath(); ctx.ellipse(0, -184, 22, 7, 0, 0, 7); ctx.fillStyle = ren; ctx.fill(); ctx.stroke(); ctx.restore(); }
function defter(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = 'rgba(66,38,20,0.85)'; ctx.lineWidth = 4; ctx.fillStyle = '#7d3b32'; ctx.beginPath(); ctx.moveTo(-108, 4); ctx.lineTo(108, 4); ctx.lineTo(94, -26); ctx.lineTo(-94, -26); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f3e6c4'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(q * 50, -18, q * 98, -4); ctx.lineTo(q * 86, -30); ctx.quadraticCurveTo(q * 46, -42, 0, -28); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(q * 14, -10 - i * 6); ctx.quadraticCurveTo(q * 48, -21 - i * 6, q * 82, -10 - i * 6); ctx.stroke(); } ctx.lineWidth = 4; } ctx.restore(); }

// ÜÇ HARFLİLER — mekânlar
// Renkler düz ve sakin (göz yormasın).
// Dünya ölçüsü: 1080 genişlik.

// gökyüzü: gece laciverti → şafak pembesi/turuncusu; yıldızlar şafakla söner
function gokyuzu(ctx, ufuk, safak, t, tohum = 3) {
  const g = ctx.createLinearGradient(0, -400, 0, ufuk);
  g.addColorStop(0, renkKar('#1b2350', '#7f95cf', safak));
  g.addColorStop(0.6, renkKar('#2c3670', '#e9b7b4', safak));
  g.addColorStop(1, renkKar('#46508a', '#f8d6a2', safak));
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, ufuk + 700);
  const r = rastgele(tohum);
  for (let k = 0; k < 70; k++) {
    const x = r() * (W + 600) - 300, y = r() * (ufuk - 150) - 300, s = 1.5 + r() * 3;
    const a = (1 - safak) * (0.45 + 0.35 * Math.sin(t * 0.8 + k));
    if (a > 0.02) { ctx.fillStyle = `rgba(255,250,225,${a})`; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); }
  }
  if (safak > 0.01) {          // ufukta ılık ışık
    const gs = ctx.createRadialGradient(W * 0.55, ufuk, 30, W * 0.55, ufuk, 700);
    gs.addColorStop(0, `rgba(255,226,170,${0.75 * safak})`); gs.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = gs; ctx.fillRect(-700, ufuk - 800, W + 1400, 800);
  }
}

// hilal (ince ay)
function hilal(ctx, x, y, r, alfa = 1, renk = '#fff1b8') {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  const pa = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.6); pa.addColorStop(0, rgba('#fff1b8', 0.25)); pa.addColorStop(1, rgba('#fff1b8', 0));
  ctx.fillStyle = pa; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, Math.PI * 2, true);
  ctx.fillStyle = renk; ctx.fill('evenodd');
  ctx.restore();
}

// ince, yavaş kayan bulut şeritleri
function bulutSeritleri(ctx, t, liste, renk) {
  ctx.fillStyle = renk;
  for (const [x, y, w] of liste) {
    const xx = x + t * 5; ctx.beginPath(); ctx.roundRect(xx - w / 2, y, w, 26, 13); ctx.fill(); ctx.beginPath(); ctx.roundRect(xx - w / 2 + 40, y - 22, w * 0.5, 26, 13); ctx.fill();
  }
}

// cami silueti (kubbe + yarım kubbeler + minare, alemli); pencereleri sıcak ışıkla yanar
function camiSiluet(ctx, x, taban, s, renk, pencere, mx = 300) {
  ctx.save(); ctx.translate(x, taban); ctx.scale(s, s);
  ctx.fillStyle = renk;
  ctx.fillRect(-260, -170, 520, 170);                                  // gövde
  ctx.beginPath(); ctx.arc(0, -170, 150, Math.PI, 0); ctx.fill();      // ana kubbe
  ctx.fillRect(-150, -200, 300, 32);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 190, -170, 70, Math.PI, 0); ctx.fill(); }
  ctx.fillRect(-4, -360, 8, 50);                                       // kubbe alemi
  ctx.beginPath(); ctx.arc(0, -372, 14, 0, Math.PI * 2); ctx.arc(5, -376, 12, 0, Math.PI * 2, true); ctx.fill('evenodd');
  // minare (sağda): gövde, şerefe, külah, alem
  ctx.fillRect(mx, -560, 40, 560);
  ctx.fillRect(mx - 12, -430, 64, 16);
  ctx.beginPath(); ctx.moveTo(mx - 4, -560); ctx.lineTo(mx + 20, -680); ctx.lineTo(mx + 44, -560); ctx.closePath(); ctx.fill();
  ctx.fillRect(mx + 18, -712, 4, 34);
  ctx.beginPath(); ctx.arc(mx + 20, -722, 10, 0, Math.PI * 2); ctx.arc(mx + 24, -725, 8.5, 0, Math.PI * 2, true); ctx.fill('evenodd');
  ctx.fillStyle = pencere;                                             // kemerli pencereler
  for (const px of [-180, -90, 0, 90, 180]) { ctx.beginPath(); ctx.roundRect(px - 18, -120, 36, 70, [18, 18, 4, 4]); ctx.fill(); }
  for (const px of [-60, 0, 60]) { ctx.beginPath(); ctx.roundRect(px - 10, -232, 20, 30, [10, 10, 2, 2]); ctx.fill(); }
  ctx.restore();
}

// yaprak kümesi (ağaç tacı): kontur + tek renk + ışık lekeleri
function yaprakKumesi(ctx, x, y, s, renk, isik, tohum = 1) {
  const r = rastgele(tohum), d = [];
  for (let k = 0; k < 9; k++) d.push([x + (r() - 0.5) * 1.6 * s, y + (r() - 0.5) * 1.0 * s, s * (0.42 + r() * 0.25)]);
  daireKumesi(ctx, d, renk, 7);
  ctx.fillStyle = isik; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(d[k][0] - d[k][2] * 0.3, d[k][1] - d[k][2] * 0.35, d[k][2] * 0.35, d[k][2] * 0.18, -0.5, 0, Math.PI * 2); ctx.fill(); }
}

// @@ÖZEL
// ---------------------------------------------------------------- mutfak (gece): fayans, üst dolaplar, tezgâh; tezgâh altında bulaşık makinesi
const MTF = { zemin: 1700, tezgah: 1330, bmX: 640, bmW: 330 };
function mutfak(ctx, t) {
  ctx.fillStyle = '#e8e0cc'; ctx.fillRect(-700, -700, W + 1400, MTF.zemin + 700);
  ctx.strokeStyle = 'rgba(150,140,120,0.35)'; ctx.lineWidth = 3;
  for (let y = 900; y < MTF.tezgah; y += 70) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  for (let x = -700; x < W + 700; x += 70) { ctx.beginPath(); ctx.moveTo(x, 900); ctx.lineTo(x, MTF.tezgah); ctx.stroke(); }
  // pencere (gece)
  ctx.beginPath(); ctx.rect(400, 420, 330, 360); boya(ctx, '#2e3a68', KONTUR, 7);
  daire(ctx, 660, 500, 30, '#f4ecc8', 4);
  ctx.strokeStyle = '#c8b898'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(565, 420); ctx.lineTo(565, 780); ctx.stroke();
  // üst dolaplar
  for (const x of [-260, 30, 840, 1130]) { ctx.beginPath(); ctx.rect(x, 380, 270, 420); boya(ctx, '#e8c898', KONTUR, 7); daire(ctx, x + 235, 760, 10, '#8a6a4a', 3); }
  // tezgâh altı dolaplar
  for (const x of [-260, 0, 900, 1160]) { ctx.beginPath(); ctx.rect(x, MTF.tezgah + 40, 250, MTF.zemin - MTF.tezgah - 40); boya(ctx, '#d8b482', KONTUR, 7); tup(ctx, [[x + 90, MTF.tezgah + 90], [x + 160, MTF.tezgah + 90]], 8, '#8a6a4a'); }
  ctx.beginPath(); ctx.rect(250, MTF.tezgah + 40, 640, MTF.zemin - MTF.tezgah - 40); boya(ctx, '#d8b482', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-700, MTF.tezgah, W + 1400, 44); boya(ctx, '#b8bcc4', KONTUR, 7);
  // tezgâh üstü: kavanozlar
  [[120, '#c8604a'], [190, '#e0b040'], [930, '#6a9a5a']].forEach(([x, r]) => { ctx.beginPath(); ctx.roundRect(x - 26, MTF.tezgah - 90, 52, 90, 10); boya(ctx, 'rgba(220,235,245,0.8)', KONTUR, 4); ctx.fillStyle = r; ctx.fillRect(x - 20, MTF.tezgah - 50, 40, 46); });
  ctx.fillStyle = '#c8a880'; ctx.fillRect(-700, MTF.zemin, W + 1400, 1200);
  ctx.strokeStyle = 'rgba(120,90,60,0.3)'; ctx.lineWidth = 4; for (let x = -700; x < W + 700; x += 160) { ctx.beginPath(); ctx.moveTo(x, MTF.zemin); ctx.lineTo(x - 120, 2400); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, MTF.zemin); ctx.lineTo(W + 700, MTF.zemin); boya(ctx, null, KONTUR, 6);
}
// bulaşık makinesi: aci (derece) 0 = kapalı, 45 = yarı açık; kapak alttan menteşeli, öne doğru açılır
function bulasikMakinesi(ctx, aci, t = 0) {
  const x0 = MTF.bmX - MTF.bmW / 2, x1 = MTF.bmX + MTF.bmW / 2, yt = MTF.tezgah + 50, yb = MTF.zemin - 20, h = yb - yt;
  // iç (karanlık, raflar)
  ctx.beginPath(); ctx.rect(x0, yt, MTF.bmW, h); boya(ctx, '#3a3e48', KONTUR, 6);
  ctx.strokeStyle = '#8a8e98'; ctx.lineWidth = 5; for (const y of [yt + 90, yt + 200]) { ctx.beginPath(); ctx.moveTo(x0 + 16, y); ctx.lineTo(x1 - 16, y); ctx.stroke(); for (let x = x0 + 40; x < x1 - 20; x += 36) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 40); ctx.stroke(); } }
  daireKumesi(ctx, [[x0 + 80, yt + 56, 34], [x0 + 150, yt + 56, 34], [x0 + 220, yt + 56, 34]], '#f4f2ee', 4);
  // kapak
  const a = derece(aci), dx = -0.18 * h * Math.sin(a), dy = h * Math.cos(a) - 0.5 * h * Math.sin(a);
  ctx.beginPath(); ctx.moveTo(x0, yb); ctx.lineTo(x1, yb); ctx.lineTo(x1 + dx, yb - dy); ctx.lineTo(x0 + dx, yb - dy); ctx.closePath();
  boya(ctx, aci > 2 ? '#c4c8d0' : '#d8dce2', KONTUR, 6);
  if (aci < 2) { ctx.beginPath(); ctx.rect(x0 + 20, yt + 14, MTF.bmW - 40, 40); boya(ctx, '#9aa0aa', KONTUR, 4); daire(ctx, x1 - 50, yt + 34, 9, '#5ad07a', 3); }
  else { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(x0 + 30, yb - 10); ctx.lineTo(x1 - 30, yb - 10); ctx.lineTo(x1 - 30 + dx, yb - dy + 20); ctx.lineTo(x0 + 30 + dx, yb - dy + 20); ctx.fill(); }
}
// 45° işareti (yay + yazı) kapak üstünde
function aciIsareti(ctx, alfa) {
  if (alfa <= 0.01) return;
  const x1 = MTF.bmX + MTF.bmW / 2 + 30, yb = MTF.zemin - 20;
  ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x1, yb, 170, -Math.PI / 2, -Math.PI / 2 + 0.9 * Math.PI / 4 * 2); ctx.stroke();
  sfxYazi(ctx, '45°', x1 + 150, yb - 190, 90, 6, alfa, '#ffd24a');
  ctx.restore();
}
// ---------------------------------------------------------------- oğlanın odası: yatak, masa, poster
const ODA = { zemin: 1640, oturak: 1470 };
function ogulOdasi(ctx, t) {
  ctx.fillStyle = '#b8d0d8'; ctx.fillRect(-700, -700, W + 1400, ODA.zemin + 700);
  ctx.fillStyle = '#acc4cc'; for (let x = -660; x < W + 700; x += 120) ctx.fillRect(x, -700, 50, ODA.zemin + 700);
  ctx.beginPath(); ctx.rect(80, 460, 260, 340); boya(ctx, '#f4ece0', KONTUR, 6); ctx.beginPath(); ctx.arc(210, 600, 70, 0, Math.PI * 2); boya(ctx, '#e8823a', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(150, 720); ctx.lineTo(270, 720); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.rect(640, 520, 300, 300); boya(ctx, '#2e3a68', KONTUR, 7); ctx.strokeStyle = '#d8d0c0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(790, 520); ctx.lineTo(790, 820); ctx.stroke();
  ctx.fillStyle = '#8a6a5a'; ctx.fillRect(-700, ODA.zemin, W + 1400, 1200); ctx.beginPath(); ctx.moveTo(-700, ODA.zemin); ctx.lineTo(W + 700, ODA.zemin); boya(ctx, null, KONTUR, 6);
  // yatak (sağda)
  ctx.beginPath(); ctx.roundRect(700, 1360, 520, 140, 20); boya(ctx, '#e8e4dc', KONTUR, 6); ctx.beginPath(); ctx.rect(700, 1440, 520, 200); boya(ctx, '#4a6a9a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(680, 1200, 40, 440); boya(ctx, '#8a603c', KONTUR, 5);
}
function ogulMasa(ctx) {
  ctx.beginPath(); ctx.rect(-120, 1380, 520, 34); boya(ctx, '#c89a62', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-100, 1414, 30, 226); boya(ctx, '#a8784e', KONTUR, 5); ctx.beginPath(); ctx.rect(350, 1414, 30, 226); boya(ctx, '#a8784e', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(40, 1380); ctx.lineTo(70, 1230); ctx.lineTo(260, 1230); ctx.lineTo(240, 1380); ctx.closePath(); boya(ctx, '#9aa0aa', KONTUR, 5);
}
// ---------------------------------------------------------------- salon: sıcak duvar, kanepe, duvar saati
const EV = { zemin: 1640, oturak: 1440 };
function salon(ctx, t) {
  ctx.fillStyle = '#f2dcc0'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#e8ceac'; for (let x = -660; x < W + 700; x += 140) ctx.fillRect(x, -700, 60, EV.zemin + 700);
  ctx.beginPath(); ctx.rect(-80, 420, 360, 420); boya(ctx, '#2e3a68', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(100, 420); ctx.lineTo(100, 840); ctx.stroke();
  ctx.fillStyle = '#c0606a'; ctx.fillRect(-110, 400, 50, 470); ctx.fillRect(260, 400, 50, 470);
  tup(ctx, [[960, EV.zemin], [960, 800]], 12, '#5a4a40');
  ctx.beginPath(); ctx.moveTo(890, 810); ctx.lineTo(1030, 810); ctx.lineTo(1000, 700); ctx.lineTo(920, 700); ctx.closePath(); boya(ctx, '#f6e2a8', KONTUR, 6);
  ctx.fillStyle = '#b8865a'; ctx.fillRect(-700, EV.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, EV.zemin); ctx.lineTo(W + 700, EV.zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#c0444e'; ctx.beginPath(); ctx.ellipse(540, EV.zemin + 90, 460, 70, 0, 0, Math.PI * 2); ctx.fill();
}
const KNP = { x0: 180, x1: 900 };
function kanepeArka(ctx) {
  const { x0, x1 } = KNP;
  ctx.beginPath(); ctx.roundRect(x0, 1120, x1 - x0, 360, 50); boya(ctx, '#5a7a9a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x0 + 20, EV.oturak - 20, x1 - x0 - 40, 70, 24); boya(ctx, '#6a8aaa', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 10, EV.oturak + 40, x1 - x0 - 20, 150); boya(ctx, '#4e6e8e', KONTUR, 7);
}
function kanepeOn(ctx) { const { x0, x1 } = KNP; for (const x of [x0 - 30, x1 - 70]) { ctx.beginPath(); ctx.roundRect(x, 1310, 100, 300, 36); boya(ctx, '#4e6e8e', KONTUR, 7); } }
function duvarSaati(ctx, x, y, r, saat, dakika) {
  daire(ctx, x, y, r, '#ffffff', 7); daire(ctx, x, y, r - 14, null, 3);
  ctx.strokeStyle = KONTUR; ctx.lineCap = 'round';
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * (r - 26), y - Math.cos(a) * (r - 26)); ctx.lineTo(x + Math.sin(a) * (r - 16), y - Math.cos(a) * (r - 16)); ctx.stroke(); }
  const as = (saat % 12 + dakika / 60) * Math.PI / 6, ad = dakika * Math.PI / 30;
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(as) * r * 0.5, y - Math.cos(as) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ad) * r * 0.72, y - Math.cos(ad) * r * 0.72); ctx.stroke();
  daire(ctx, x, y, 8, KONTUR, 0);
}

// HAMİLE ERKEK — mekânlar: stand-up sahnesi, banyo, salon + kanepe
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

// ---------------------------------------------------------------- stand-up sahnesi: perde, spot, tabure
function standupSahne(ctx, t, renk = ['#5a1620', '#7a2430', '#3e0e16'], zemin = 1560) {
  ctx.fillStyle = renk[2]; ctx.fillRect(-700, -700, W + 1400, 2600);
  for (let x = -680; x < W + 700; x += 80) {
    const g = ctx.createLinearGradient(x, 0, x + 80, 0); g.addColorStop(0, renk[0]); g.addColorStop(0.45, renk[1]); g.addColorStop(1, renk[2]);
    ctx.fillStyle = g; ctx.fillRect(x, -700, 80, zemin + 700);
  }
  const sp = ctx.createRadialGradient(540, 950, 80, 540, 1000, 760); sp.addColorStop(0, 'rgba(255,235,200,0.30)'); sp.addColorStop(1, 'rgba(255,235,200,0)');
  ctx.fillStyle = sp; ctx.fillRect(-700, -700, W + 1400, 2600);
  // arkada tabure
  ctx.beginPath(); ctx.roundRect(840, zemin - 330, 190, 34, 10); boya(ctx, '#b88a5a', KONTUR, 6);
  for (const x of [860, 1010]) tup(ctx, [[x, zemin - 300], [x + (x < 900 ? -14 : 14), zemin]], 16, '#9a7048');
  ctx.beginPath(); ctx.moveTo(870, zemin - 140); ctx.lineTo(1000, zemin - 140); boya(ctx, null, '#9a7048', 10);
  ctx.fillStyle = '#2a2224'; ctx.fillRect(-700, zemin, W + 1400, 1200);
  ctx.strokeStyle = '#231c1e'; ctx.lineWidth = 5; for (let k = 1; k < 8; k++) { const y = zemin + 22 * k + 5 * k * k; ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, zemin); ctx.lineTo(W + 700, zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = 'rgba(255,235,200,0.10)'; ctx.beginPath(); ctx.ellipse(540, zemin + 200, 420, 80, 0, 0, Math.PI * 2); ctx.fill();
}
// elde tutulan mikrofon (kablolu)
const mikrofonEl = (c, el, R) => {
  c.save(); c.translate(el[0], el[1]); c.rotate(-0.08);
  c.strokeStyle = '#1a1a1e'; c.lineWidth = 0.07 * R; c.beginPath(); c.moveTo(0, 0.45 * R); c.quadraticCurveTo(0.1 * R, 3 * R, -0.3 * R, 6 * R); c.stroke();
  tup(c, [[0, 0.45 * R], [0, -0.75 * R]], 0.2 * R, '#2b2b30');
  c.beginPath(); c.ellipse(0, -0.98 * R, 0.27 * R, 0.3 * R, 0, 0, Math.PI * 2); boya(c, '#b9bdc4', KONTUR, LW * 0.8);
  c.save(); c.clip(); c.strokeStyle = 'rgba(70,70,80,0.45)'; c.lineWidth = 0.03 * R;
  for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 0.08 * R, -1.3 * R); c.lineTo(k * 0.08 * R, -0.66 * R); c.stroke(); c.beginPath(); c.moveTo(-0.3 * R, -0.98 * R + k * 0.08 * R); c.lineTo(0.3 * R, -0.98 * R + k * 0.08 * R); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-0.1 * R, -1.08 * R, 0.07 * R, 0.1 * R, -0.4, 0, Math.PI * 2); c.fill();
  c.restore();
  c.beginPath(); c.roundRect(-0.15 * R, -0.75 * R, 0.3 * R, 0.1 * R, 0.03 * R); boya(c, '#1f1f24', KONTUR, LW * 0.5);
  c.restore();
};
// ---------------------------------------------------------------- banyo: açık mavi fayans, havlu, ayna
const BNY = { zemin: 1560 };
function banyo(ctx, t) {
  ctx.fillStyle = '#d6ebf0'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.strokeStyle = 'rgba(120,160,175,0.35)'; ctx.lineWidth = 4;
  for (let y = 300; y < BNY.zemin; y += 110) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  for (let x = -660; x < W + 700; x += 110) { ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, BNY.zemin); ctx.stroke(); }
  ctx.fillStyle = '#eef6f8'; ctx.fillRect(-700, -700, W + 1400, 1000);
  ctx.beginPath(); ctx.moveTo(-700, 300); ctx.lineTo(W + 700, 300); boya(ctx, null, KONTUR, 5);
  // ayna + havlu askısı + bitki
  ctx.beginPath(); ctx.roundRect(380, 420, 320, 380, 30); boya(ctx, '#bfe2ee', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(430, 760); ctx.lineTo(520, 460); ctx.lineTo(560, 460); ctx.lineTo(470, 760); ctx.closePath(); ctx.fill();
  tup(ctx, [[-180, 700], [120, 700]], 12, '#b9bdc4');
  ctx.beginPath(); ctx.moveTo(-150, 700); ctx.lineTo(-150, 1000); ctx.quadraticCurveTo(-40, 1030, 70, 1000); ctx.lineTo(70, 700); ctx.closePath(); boya(ctx, '#e88aa0', KONTUR, 6);
  ctx.fillStyle = '#f2a8ba'; ctx.fillRect(-150, 900, 220, 30);
  ctx.beginPath(); ctx.moveTo(1060, BNY.zemin); ctx.lineTo(1040, BNY.zemin - 140); ctx.lineTo(1160, BNY.zemin - 140); ctx.lineTo(1140, BNY.zemin); ctx.closePath(); boya(ctx, '#c86a4a', KONTUR, 5);
  daireKumesi(ctx, [[1100, BNY.zemin - 220, 70], [1050, BNY.zemin - 180, 50], [1150, BNY.zemin - 180, 50]], '#6aa056', 5);
  // zemin
  ctx.fillStyle = '#c9dde2'; ctx.fillRect(-700, BNY.zemin, W + 1400, 1200);
  ctx.strokeStyle = 'rgba(110,140,150,0.35)'; ctx.lineWidth = 3; for (let x = -660; x < W + 700; x += 120) { ctx.beginPath(); ctx.moveTo(x, BNY.zemin); ctx.lineTo(x - 90, BNY.zemin + 700); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, BNY.zemin); ctx.lineTo(W + 700, BNY.zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#9ccbd6'; ctx.beginPath(); ctx.ellipse(250, BNY.zemin + 40, 190, 40, 0, 0, Math.PI * 2); ctx.fill();
}
// ---------------------------------------------------------------- salon: sıcak duvar, pencere, lamba, kapı, kanepe
const EV = { zemin: 1560, oturak: 1380 };
function salon(ctx, t, kapiAcik = 0) {
  ctx.fillStyle = '#f2dcc0'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#e8ceac'; for (let x = -660; x < W + 700; x += 140) ctx.fillRect(x, -700, 60, EV.zemin + 700);
  // pencere
  ctx.beginPath(); ctx.rect(-80, 420, 360, 420); boya(ctx, '#bfe0f0', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(100, 420); ctx.lineTo(100, 840); ctx.moveTo(-80, 630); ctx.lineTo(280, 630); ctx.stroke();
  ctx.fillStyle = '#7a9a6a'; ctx.fillRect(-110, 400, 50, 470); ctx.fillRect(260, 400, 50, 470);
  // tablo
  ctx.beginPath(); ctx.rect(430, 470, 260, 190); boya(ctx, '#f6efe2', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(450, 640); ctx.lineTo(530, 540); ctx.lineTo(590, 600); ctx.lineTo(630, 560); ctx.lineTo(670, 640); ctx.closePath(); boya(ctx, '#8ab08a', null, 0);
  daire(ctx, 640, 520, 22, '#f2c14e', 0);
  // kapı (sağda)
  ctx.beginPath(); ctx.rect(880, 760, 300, 800); boya(ctx, '#3a2c26', KONTUR, 7);
  ctx.save(); ctx.translate(880, 760); ctx.scale(1 - 0.75 * kapiAcik, 1);
  ctx.beginPath(); ctx.rect(0, 0, 300, 800); boya(ctx, '#b07a4a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(40, 50, 220, 300); boya(ctx, null, '#8a5a34', 5); ctx.beginPath(); ctx.rect(40, 420, 220, 320); boya(ctx, null, '#8a5a34', 5);
  daire(ctx, 255, 420, 16, '#f2c14e', 4);
  ctx.restore();
  // lambader
  tup(ctx, [[760, EV.zemin], [760, 760]], 12, '#5a4a40');
  ctx.beginPath(); ctx.moveTo(690, 770); ctx.lineTo(830, 770); ctx.lineTo(800, 660); ctx.lineTo(720, 660); ctx.closePath(); boya(ctx, '#f6e2a8', KONTUR, 6);
  // zemin + halı
  ctx.fillStyle = '#b8865a'; ctx.fillRect(-700, EV.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, EV.zemin); ctx.lineTo(W + 700, EV.zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#c0444e'; ctx.beginPath(); ctx.ellipse(380, EV.zemin + 90, 420, 70, 0, 0, Math.PI * 2); ctx.fill();
}
// kanepe: arka + oturak (kişiden önce), kolçaklar (kişiden sonra)
const KNP = { x0: 0, x1: 760 };
function kanepeArka(ctx) {
  const { x0, x1 } = KNP;
  ctx.beginPath(); ctx.roundRect(x0, 1060, x1 - x0, 360, 50); boya(ctx, '#5a7a9a', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(x0 + 30, 1090, x1 - x0 - 60, 60, 30); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x0 + 20, EV.oturak - 20, x1 - x0 - 40, 70, 24); boya(ctx, '#6a8aaa', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 10, EV.oturak + 40, x1 - x0 - 20, 120); boya(ctx, '#4e6e8e', KONTUR, 7);
  for (const x of [x0 + 40, x1 - 60]) { ctx.beginPath(); ctx.rect(x, EV.oturak + 160, 20, 30); boya(ctx, '#3a2c26', KONTUR, 4); }
}
function kanepeOn(ctx) {
  const { x0, x1 } = KNP;
  for (const x of [x0 - 30, x1 - 70]) { ctx.beginPath(); ctx.roundRect(x, 1250, 100, 300, 36); boya(ctx, '#4e6e8e', KONTUR, 7); }
}

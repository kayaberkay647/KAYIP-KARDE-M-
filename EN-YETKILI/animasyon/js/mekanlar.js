// EN YETKİLİ KİŞİ — mekânlar: gece çağrı merkezi (masa, boş salon), müşteri kartı ekranı, amcanın salonu.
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
// ---------------------------------------------------------------- çağrı merkezi: operatörün masası (gece)
const OFS = { zemin: 1600, masaUst: 1240, oturak: 1300 };
function geceCami(ctx, x, y, w, h) {
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, '#2c3558', KONTUR, 7);
  const r = rastgele(7);
  for (let i = 0; i < 6; i++) {
    const bx = x + 10 + i * (w - 20) / 6, bh = h * (0.35 + 0.5 * r()), bw = (w - 20) / 6 - 8;
    ctx.fillStyle = '#3e4a74'; ctx.fillRect(bx, y + h - bh, bw, bh);
    for (let k = 0; k < 8; k++) { if (r() < 0.45) { ctx.fillStyle = '#f2d98a'; ctx.fillRect(bx + 6 + (k % 2) * (bw / 2 - 4), y + h - bh + 12 + Math.floor(k / 2) * 30, 10, 12); } }
  }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
}
function afis(ctx, x, y, s) {             // "MÜŞTERİ HER ZAMAN HAKLIDIR" afişi
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-130, -150, 260, 300); boya(ctx, '#fff6dc', KONTUR, 6);
  daire(ctx, 0, -60, 52, '#f6d04a', 5);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -66, 30, 0.3, Math.PI - 0.3); ctx.stroke();
  daire(ctx, -18, -78, 6, KONTUR, 0); daire(ctx, 18, -78, 6, KONTUR, 0);
  yaziKonturlu(ctx, 'MÜŞTERİ', 0, 30, 34, '#c0644e', 0); yaziKonturlu(ctx, 'HER ZAMAN', 0, 70, 30, KONTUR, 0); yaziKonturlu(ctx, 'HAKLIDIR', 0, 110, 34, '#c0644e', 0);
  ctx.restore();
}
function ofisArka(ctx, t) {
  ctx.fillStyle = '#cdd6e2'; ctx.fillRect(-700, -700, W + 1400, 3200);
  geceCami(ctx, -120, 300, 520, 420);
  afis(ctx, 860, 520, 0.9);
  // bölme panosu (arkada)
  ctx.beginPath(); ctx.rect(-700, 1020, W + 1400, 240); boya(ctx, '#8a9ab4', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let x = -660; x < W + 700; x += 60) ctx.fillRect(x, 1030, 4, 220);
  ctx.beginPath(); ctx.rect(-700, 1004, W + 1400, 20); boya(ctx, '#6a7890', KONTUR, 5);
  ctx.fillStyle = '#5e6a80'; ctx.fillRect(-700, OFS.zemin, W + 1400, 1200);
}
function ofisMasa(ctx, t) {
  const y = OFS.masaUst;
  // monitör (solda, ona dönük)
  ctx.beginPath(); ctx.rect(170, 1150, 30, 90); boya(ctx, '#3a3e48', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(60, 900); ctx.lineTo(300, 930); ctx.lineTo(300, 1160); ctx.lineTo(60, 1180); ctx.closePath(); boya(ctx, '#2a2e38', KONTUR, 7);
  ctx.fillStyle = 'rgba(150,200,255,0.18)'; ctx.beginPath(); ctx.moveTo(300, 935); ctx.lineTo(520, 900); ctx.lineTo(520, 1200); ctx.lineTo(300, 1155); ctx.closePath(); ctx.fill();
  // masa
  ctx.beginPath(); ctx.rect(-700, y, W + 1400, 44); boya(ctx, '#d8c8a8', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-700, y + 44, W + 1400, 400); boya(ctx, '#bfae8e', KONTUR, 7);
  // klavye + kupa + yapışkan not
  ctx.beginPath(); ctx.roundRect(390, y - 18, 300, 22, 6); boya(ctx, '#3a3e48', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(860, y - 90, 80, 92, 10); boya(ctx, '#f4f2ee', KONTUR, 6);
  ctx.beginPath(); ctx.arc(944, y - 46, 22, -1.2, 1.2); ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.stroke();
  kalp(ctx, 900, y - 46, 14, 1, 0, '#d9534f');
  ctx.beginPath(); ctx.rect(250, 1030, 60, 60); boya(ctx, '#f6e27a', KONTUR, 4);
}
// ---------------------------------------------------------------- monitör içi: müşteri kartı
function ekranKarti(ctx, t, t0) {
  ctx.fillStyle = '#2a2e38'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.beginPath(); ctx.roundRect(60, 260, 960, 1260, 24); boya(ctx, '#f2f4f8', KONTUR, 8);
  ctx.beginPath(); ctx.roundRect(60, 260, 960, 110, [24, 24, 0, 0]); boya(ctx, '#3e6fb0', KONTUR, 8);
  yaziKonturlu(ctx, 'MÜŞTERİ KARTI', 540, 318, 48, '#ffffff', 0);
  daire(ctx, 170, 460, 56, '#cdd6e2', 6); daire(ctx, 170, 445, 22, '#8a9ab4', 0);
  ctx.beginPath(); ctx.ellipse(170, 492, 36, 18, 0, Math.PI, 0); ctx.fillStyle = '#8a9ab4'; ctx.fill();
  yaziKonturlu(ctx, 'İ. Bey', 340, 450, 46, KONTUR, 0);
  const alan = [['Telefon', '05•• ••• •• ••'], ['Adres', '•••• Mah. ••• Sk.'], ['Fatura adresi', '•••• No: •']];
  alan.forEach(([a, b], i) => {
    const y = 580 + i * 110, al = belir(t, t0 + 0.3 + i * 0.6);
    ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * al;
    ctx.beginPath(); ctx.roundRect(110, y, 860, 86, 14); boya(ctx, i === 0 ? '#fbeeb0' : '#ffffff', KONTUR, 4);
    yaziKonturlu(ctx, a, 250, y + 44, 30, '#6a7890', 0); yaziKonturlu(ctx, b, 660, y + 44, 34, KONTUR, 0);
    ctx.restore();
  });
  // harita + iğne
  ctx.save(); ctx.beginPath(); ctx.roundRect(110, 930, 860, 520, 14); ctx.clip();
  ctx.fillStyle = '#dfe8d8'; ctx.fillRect(110, 930, 860, 520);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16;
  for (let x = 170; x < 970; x += 130) { ctx.beginPath(); ctx.moveTo(x, 930); ctx.lineTo(x + 40, 1450); ctx.stroke(); }
  for (let y = 990; y < 1450; y += 110) { ctx.beginPath(); ctx.moveTo(110, y); ctx.lineTo(970, y - 20); ctx.stroke(); }
  ctx.fillStyle = '#b8d8a8'; ctx.fillRect(600, 1010, 110, 70);
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(110, 930, 860, 520, 14); boya(ctx, null, KONTUR, 5);
  const u = belir(t, t0 + 1.6, 0.5), py = 1230 - 40 * (1 - u);
  if (u > 0.01) {
    ctx.save(); ctx.globalAlpha = u;
    ctx.fillStyle = 'rgba(217,83,79,0.2)'; ctx.beginPath(); ctx.ellipse(500, 1236, 50, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(500, py); ctx.bezierCurveTo(460, py - 40, 450, py - 70, 450, py - 90); ctx.arc(500, py - 90, 50, Math.PI, 0); ctx.bezierCurveTo(550, py - 70, 540, py - 40, 500, py);
    boya(ctx, '#d9534f', KONTUR, 6); daire(ctx, 500, py - 92, 18, '#ffffff', 0);
    ctx.restore();
  }
}
// ---------------------------------------------------------------- amcanın salonu
const SLN = { zemin: 1600, oturak: 1330, sehpa: 1250 };
function salonArka(ctx, t) {
  ctx.fillStyle = '#e6d6b4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = 'rgba(170,140,100,0.18)';
  for (let x = -660; x < W + 700; x += 80) for (let y = -660; y < SLN.zemin; y += 80) { ctx.beginPath(); ctx.arc(x + ((y / 80) % 2) * 40, y, 7, 0, Math.PI * 2); ctx.fill(); }
  // tablo: vazoda çiçek
  ctx.beginPath(); ctx.rect(660, 330, 300, 240); boya(ctx, '#9a6a3a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(680, 350, 260, 200); boya(ctx, '#f4ecd8', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(785, 540); ctx.lineTo(775, 470); ctx.lineTo(845, 470); ctx.lineTo(835, 540); ctx.closePath(); boya(ctx, '#3e6fb0', KONTUR, 4);
  for (const [x, y, r] of [[790, 430, '#d9534f'], [830, 420, '#f6d04a'], [810, 395, '#e88aa0']]) daire(ctx, x, y, 18, r, 4);
  // ayaklı lamba (sağ)
  tup(ctx, [[960, 1600], [960, 700]], 14, '#5a4a3a');
  ctx.beginPath(); ctx.moveTo(880, 700); ctx.lineTo(1040, 700); ctx.lineTo(1000, 580); ctx.lineTo(920, 580); ctx.closePath(); boya(ctx, '#f2dca0', KONTUR, 6);
  // halı + zemin
  ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-700, SLN.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, SLN.zemin); ctx.lineTo(W + 700, SLN.zemin); boya(ctx, null, KONTUR, 6);
  // berjer: arkalık
  ctx.beginPath(); ctx.moveTo(280, 1300); ctx.lineTo(260, 860); ctx.quadraticCurveTo(540, 700, 820, 860); ctx.lineTo(800, 1300); ctx.closePath(); boya(ctx, '#5a8a6a', KONTUR, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 6; for (const x of [400, 540, 680]) { ctx.beginPath(); ctx.moveTo(x, 820); ctx.lineTo(x, 1280); ctx.stroke(); }
}
function salonOn(ctx, t) {
  // berjer: oturak ve kollar
  ctx.beginPath(); ctx.roundRect(250, 1300, 580, 140, 30); boya(ctx, '#6a9a7a', KONTUR, 7);
  for (const x of [200, 760]) { ctx.beginPath(); ctx.roundRect(x, 1160, 120, 290, 40); boya(ctx, '#4e7e5e', KONTUR, 7); }
  for (const x of [270, 810]) tup(ctx, [[x, 1450], [x, 1590]], 16, '#5a3a28');
}
function sehpa(ctx, t, x = 60) {          // yan sehpa: çevirmeli telefon + çay bardağı
  ctx.beginPath(); ctx.rect(x - 130, SLN.sehpa, 260, 30); boya(ctx, '#9a6a3a', KONTUR, 6);
  for (const dx of [-100, 100]) tup(ctx, [[x + dx, SLN.sehpa + 30], [x + dx, SLN.zemin]], 14, '#7a5230');
  ctx.beginPath(); ctx.moveTo(x - 90, SLN.sehpa); ctx.lineTo(x - 70, SLN.sehpa - 70); ctx.lineTo(x + 30, SLN.sehpa - 70); ctx.lineTo(x + 50, SLN.sehpa); ctx.closePath(); boya(ctx, '#c0644e', KONTUR, 6);
  daire(ctx, x - 20, SLN.sehpa - 36, 24, '#f4ecd8', 4); daire(ctx, x - 20, SLN.sehpa - 36, 8, '#c0644e', 0);
  // çay bardağı (ince belli)
  ctx.beginPath(); ctx.ellipse(x + 90, SLN.sehpa - 4, 34, 8, 0, 0, Math.PI * 2); boya(ctx, '#d9534f', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(x + 72, SLN.sehpa - 8); ctx.quadraticCurveTo(x + 84, SLN.sehpa - 40, x + 70, SLN.sehpa - 76); ctx.lineTo(x + 110, SLN.sehpa - 76); ctx.quadraticCurveTo(x + 96, SLN.sehpa - 40, x + 108, SLN.sehpa - 8); ctx.closePath();
  boya(ctx, 'rgba(196,90,40,0.85)', KONTUR, 4);
  return [x - 20, SLN.sehpa - 50];
}
// ---------------------------------------------------------------- boş çağrı merkezi (geniş plan)
const BOS = { zemin: 1700 };
function bosSira(ctx, y, s, isikli = -1) {   // bir sıra: bölme + karanlık monitörler; isikli = yanan masanın sırası
  const n = Math.round(6 / s) + 2, w = 300 * s, x0 = 540 - (n / 2) * w;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w;
    ctx.beginPath(); ctx.rect(x + 6 * s, y - 150 * s, w - 12 * s, 150 * s); boya(ctx, '#6a7890', KONTUR, 5 * s + 2);
    ctx.beginPath(); ctx.rect(x + w / 2 - 70 * s, y - 120 * s, 140 * s, 90 * s); boya(ctx, i === isikli ? '#bfe0ff' : '#23262e', KONTUR, 4 * s + 2);
  }
  return [x0, w];
}
function bosMasa(ctx, y, s) {
  ctx.beginPath(); ctx.rect(-700, y, W + 1400, 26 * s); boya(ctx, '#b8a888', KONTUR, 5 * s + 2);
  ctx.beginPath(); ctx.rect(-700, y + 26 * s, W + 1400, 110 * s); boya(ctx, '#8e8070', KONTUR, 5 * s + 2);
}
function bosArka(ctx, t) {
  ctx.fillStyle = '#3a4258'; ctx.fillRect(-700, -700, W + 1400, 3200);
  for (let i = 0; i < 4; i++) geceCami(ctx, -360 + i * 460, 120, 380, 300);
  ctx.fillStyle = '#2e3446'; ctx.fillRect(-700, 640, W + 1400, 2400);
  afis(ctx, 900, 520, 0.55);
}
// karanlıkta tek masa lambası ışığı
function lambaIsik(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, 20, x, y, r); g.addColorStop(0, 'rgba(255,226,150,0.32)'); g.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

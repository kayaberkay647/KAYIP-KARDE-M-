// ELEKTRİK KESİNTİSİ — mekânlar: karanlık salon (mum, sönük TV, pencerede sönük mahalle), pencere önü (direk ve elektrik kabı), arıza hattı masası (gece vardiyası).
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
// ---------------------------------------------------------------- adamın salonu (ışık: 1 = elektrik var, 0 = kesik)
const SAL = { zemin: 1600, oturak: 1330, sehpa: 1470, mumX: 790 };
// pencereden gece: gökyüzü, ay, damlar; evlerin pencereleri elektrikle birlikte söner
function geceManzara(ctx, x, y, w, h, isik, direk = false) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1e2846'); g.addColorStop(1, '#34406a');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const r = rastgele(11);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x + r() * w, y + r() * h * 0.45, 3, 3); }
  daire(ctx, x + w * 0.78, y + h * 0.18, Math.min(w, h) * 0.07, '#f4ecc8', 0);
  // damlar
  const n = Math.max(3, Math.round(w / 110));
  for (let i = 0; i < n; i++) {
    const bw = w / n + 10, bx = x + i * (w / n) - 5, bh = h * (0.32 + 0.22 * r()), by = y + h - bh;
    ctx.fillStyle = i % 2 ? '#2a3150' : '#252b48'; ctx.fillRect(bx, by, bw, bh);
    ctx.beginPath(); ctx.moveTo(bx - 6, by); ctx.lineTo(bx + bw / 2, by - 34); ctx.lineTo(bx + bw + 6, by); ctx.closePath(); ctx.fillStyle = '#20253e'; ctx.fill();
    for (let k = 0; k < 4; k++) {
      const wx = bx + 14 + (k % 2) * (bw / 2 - 6), wy = by + 22 + Math.floor(k / 2) * 46;
      if (wy > y + h - 20) continue;
      ctx.fillStyle = r() < 0.7 ? renkKar('#1a1f34', '#f2d98a', isik) : '#1a1f34'; ctx.fillRect(wx, wy, 22, 26);
    }
  }
  if (direk) {                       // uzakta elektrik direği ve teller
    tup(ctx, [[x + w * 0.2, y + h], [x + w * 0.2, y + h * 0.3]], 7, '#141828');
    ctx.strokeStyle = '#141828'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.36); ctx.quadraticCurveTo(x + w * 0.1, y + h * 0.4, x + w * 0.2, y + h * 0.33); ctx.quadraticCurveTo(x + w * 0.6, y + h * 0.42, x + w, y + h * 0.35); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, null, KONTUR, 7);
}
// televizyon ekranı: maç (yeşil saha, iki renk küçük oyuncular, top) — kapanınca kararır
function tvEkran(ctx, x, y, w, h, t, acik) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = '#16181e'; ctx.fillRect(x, y, w, h);
  if (acik > 0.01) {
    ctx.globalAlpha = acik;
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#4f9a4a' : '#5aa654'; ctx.fillRect(x + i * w / 8, y, w / 8 + 1, h); }
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
    ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 10); ctx.lineTo(x + w / 2, y + h - 10); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.18, 0, Math.PI * 2); ctx.stroke();
    const top = [x + w * (0.5 + 0.3 * Math.sin(t * 0.9)), y + h * (0.5 + 0.25 * Math.sin(t * 1.3 + 1))];
    for (let k = 0; k < 10; k++) {
      const ev = k < 5, px = x + w * (0.2 + 0.6 * ((k * 0.37 + 0.05 * Math.sin(t * 0.8 + k)) % 1)), py = y + h * (0.2 + 0.6 * ((k * 0.53 + 0.04 * Math.cos(t * 0.7 + k)) % 1));
      daire(ctx, px, py, 7, ev ? '#f4f2ee' : '#3e4a7a', 2);
    }
    daire(ctx, top[0], top[1], 5, '#ffffff', 2);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
function salonArka(ctx, t, isik) {
  ctx.fillStyle = '#d9cfb4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = 'rgba(150,130,96,0.16)';
  for (let x = -680; x < W + 700; x += 90) ctx.fillRect(x, -700, 30, SAL.zemin + 700);
  // pencere (solda, perde kenarlı)
  geceManzara(ctx, 10, 420, 300, 400, isik);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(160, 420); ctx.lineTo(160, 820); ctx.moveTo(10, 620); ctx.lineTo(310, 620); ctx.stroke();
  for (const [a, b] of [[-40, 40], [280, 360]]) { ctx.beginPath(); ctx.moveTo(a, 390); ctx.lineTo(b, 390); ctx.quadraticCurveTo(b - 12, 640, b + 4, 880); ctx.lineTo(a - 4, 880); ctx.quadraticCurveTo(a + 12, 640, a, 390); ctx.closePath(); boya(ctx, '#a8674e', KONTUR, 6); }
  ctx.beginPath(); ctx.rect(-60, 378, 440, 16); boya(ctx, '#7a5236', KONTUR, 5);
  // çerçeveli tablo (manzara)
  ctx.beginPath(); ctx.rect(470, 460, 220, 160); boya(ctx, '#8a5a36', KONTUR, 6);
  ctx.beginPath(); ctx.rect(486, 476, 188, 128); boya(ctx, '#bfd8e0', KONTUR, 3);
  ctx.beginPath(); ctx.moveTo(486, 604); ctx.lineTo(546, 530); ctx.lineTo(590, 580); ctx.lineTo(628, 540); ctx.lineTo(674, 604); ctx.closePath(); ctx.fillStyle = '#6a9a6a'; ctx.fill();
  // TV ünitesi + televizyon (sağda)
  ctx.beginPath(); ctx.rect(860, 1300, 420, 300); boya(ctx, '#8a5a3a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(880, 1330, 180, 110); boya(ctx, '#7a4e32', KONTUR, 4);
  ctx.beginPath(); ctx.rect(990, 1270, 60, 30); boya(ctx, '#2a2a30', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(840, 1000, 380, 270, 12); boya(ctx, '#2a2a30', KONTUR, 7);
  tvEkran(ctx, 858, 1016, 344, 238, t, isik);
  // ayaklı lamba (kanepenin solunda): elektrikle yanar
  tup(ctx, [[150, 1600], [150, 960]], 12, '#4a3a30');
  ctx.beginPath(); ctx.moveTo(80, 960); ctx.lineTo(220, 960); ctx.lineTo(190, 850); ctx.lineTo(110, 850); ctx.closePath(); boya(ctx, renkKar('#b8a888', '#f6dc9a', isik), KONTUR, 6);
  // zemin + halı
  ctx.fillStyle = '#8a6a4e'; ctx.fillRect(-700, SAL.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, SAL.zemin); ctx.lineTo(W + 700, SAL.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(540, 1700, 560, 70, 0, 0, Math.PI * 2); boya(ctx, '#a0504a', KONTUR, 5);
  // kanepe arkalığı
  ctx.beginPath(); ctx.roundRect(210, 900, 600, 450, 50); boya(ctx, '#7a8a5a', KONTUR, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(510, 930); ctx.lineTo(510, 1320); ctx.stroke();
  for (const x of [280, 740]) { ctx.beginPath(); ctx.roundRect(x - 70, 1010, 140, 130, 30); boya(ctx, '#c8a85a', KONTUR, 5); }
}
// kanepe oturağı + kolçaklar; önde sehpa: çay bardağı, (elektrik kesikse) yanan mum
function salonOn(ctx, t, isik, mumYanik = 1 - isik) {
  ctx.beginPath(); ctx.roundRect(200, 1320, 620, 130, 30); boya(ctx, '#8a9a6a', KONTUR, 7);
  for (const x of [150, 760]) { ctx.beginPath(); ctx.roundRect(x, 1150, 110, 300, 40); boya(ctx, '#6a7a4a', KONTUR, 7); }
  for (const x of [230, 790]) tup(ctx, [[x, 1450], [x, 1590]], 14, '#4a3226');
  // sehpa
  ctx.beginPath(); ctx.roundRect(560, SAL.sehpa, 420, 34, 8); boya(ctx, '#9a6a42', KONTUR, 6);
  for (const x of [600, 940]) tup(ctx, [[x, SAL.sehpa + 34], [x, 1690]], 14, '#7a4e30');
  cayBardagi(ctx, 650, SAL.sehpa, 1);
  mum(ctx, SAL.mumX, SAL.sehpa, t, mumYanik);
}
// karanlık örtüsü + sıcak mum ışığı (titremez, çok yavaş nefes alır)
function karanlik(ctx, t, isik, mumNokta, tel, guc = 0.52) {
  const k = 1 - isik; if (k <= 0.01) return;
  ctx.fillStyle = `rgba(14,20,46,${guc * k})`; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (mumNokta) {
    const [x, y] = mumNokta, r = 560 * (1 + 0.02 * Math.sin(t * 1.1));
    const g = ctx.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, `rgba(255,170,90,${0.34 * k})`); g.addColorStop(0.5, `rgba(200,110,50,${0.1 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  if (tel) {
    const [x, y] = tel, r = 190;
    const g = ctx.createRadialGradient(x, y, 6, x, y, r); g.addColorStop(0, `rgba(120,160,230,${0.22 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  ctx.restore();
}
// ---------------------------------------------------------------- pencere önü: sokakta direk ve elektrik kabı (trafo kutusu)
const PEN = { zemin: 1660 };
function pencereSahne(ctx, t) {
  ctx.fillStyle = '#d9cfb4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = 'rgba(150,130,96,0.16)';
  for (let x = -680; x < W + 700; x += 90) ctx.fillRect(x, -700, 30, PEN.zemin + 700);
  const x = 520, y = 360, w = 560, h = 820;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1e2846'); g.addColorStop(1, '#3a4670');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  daire(ctx, x + 430, y + 110, 40, '#f4ecc8', 0);
  // karşı evler (pencereleri karanlık)
  for (let i = 0; i < 4; i++) {
    const bx = x - 30 + i * 160, bh = 300 + (i % 2) * 90, by = y + h - 160 - bh;
    ctx.fillStyle = i % 2 ? '#2a3150' : '#252b48'; ctx.fillRect(bx, by, 150, bh);
    for (let k = 0; k < 6; k++) { ctx.fillStyle = '#1a1f34'; ctx.fillRect(bx + 20 + (k % 2) * 66, by + 30 + Math.floor(k / 2) * 80, 40, 48); }
  }
  // kaldırım + sokak
  ctx.fillStyle = '#2e3448'; ctx.fillRect(x, y + h - 160, w, 160);
  ctx.fillStyle = '#3a4258'; ctx.fillRect(x, y + h - 170, w, 18);
  // elektrik direği + teller + kutu
  const dx = x + 250;
  tup(ctx, [[dx, y + h - 150], [dx, y + 60]], 18, '#5a4a40');
  ctx.beginPath(); ctx.rect(dx - 90, y + 110, 180, 16); boya(ctx, '#4a3a30', KONTUR, 4);
  ctx.strokeStyle = '#141828'; ctx.lineWidth = 4;
  for (const yy of [y + 112, y + 124]) { ctx.beginPath(); ctx.moveTo(x, yy + 30); ctx.quadraticCurveTo(dx - 40, yy + 50, dx - 80, yy); ctx.moveTo(dx + 80, yy); ctx.quadraticCurveTo(dx + 160, yy + 40, x + w, yy + 20); ctx.stroke(); }
  elektrikKabi(ctx, dx + 2, y + h - 330, 1);
  ctx.restore();
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, null, KONTUR, 9);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.rect(x - 30, y + h, w + 60, 26); boya(ctx, '#e8e0cc', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(x - 50, y - 40); ctx.lineTo(x + 40, y - 40); ctx.quadraticCurveTo(x + 20, y + h / 2, x + 50, y + h + 60); ctx.lineTo(x - 60, y + h + 60); ctx.closePath(); boya(ctx, '#a8674e', KONTUR, 6);
  ctx.fillStyle = '#8a6a4e'; ctx.fillRect(-700, PEN.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, PEN.zemin); ctx.lineTo(W + 700, PEN.zemin); boya(ctx, null, KONTUR, 6);
  // ay ışığı (yerde soluk dikdörtgen)
  ctx.fillStyle = 'rgba(190,210,255,0.12)'; ctx.beginPath(); ctx.moveTo(x, PEN.zemin); ctx.lineTo(x + w, PEN.zemin); ctx.lineTo(x + w - 160, PEN.zemin + 200); ctx.lineTo(x - 260, PEN.zemin + 200); ctx.closePath(); ctx.fill();
}
// ---------------------------------------------------------------- arıza hattı: görevlinin masası (gece vardiyası)
const OFS = { zemin: 1600, masaUst: 1240, oturak: 1300 };
function geceSehir(ctx, x, y, w, h) {
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, '#2c3558', KONTUR, 7);
  const r = rastgele(7);
  for (let i = 0; i < 6; i++) {
    const bx = x + 10 + i * (w - 20) / 6, bh = h * (0.35 + 0.5 * r()), bw = (w - 20) / 6 - 8;
    ctx.fillStyle = '#3e4a74'; ctx.fillRect(bx, y + h - bh, bw, bh);
    for (let k = 0; k < 8; k++) { if (r() < 0.45) { ctx.fillStyle = '#f2d98a'; ctx.fillRect(bx + 6 + (k % 2) * (bw / 2 - 4), y + h - bh + 12 + Math.floor(k / 2) * 30, 10, 12); } }
  }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
}
function arizaTabela(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-170, -70, 340, 140, 18); boya(ctx, '#f6d04a', KONTUR, 7);
  simsek(ctx, -112, 0, 0.9, '#3a2a22');
  yaziKonturlu(ctx, 'ARIZA HATTI', 34, -16, 40, KONTUR, 0); yaziKonturlu(ctx, '7/24', 34, 30, 36, '#c0644e', 0);
  ctx.restore();
}
function duvarSaati(ctx, x, y, r) {
  daire(ctx, x, y, r, '#ffffff', 7);
  ctx.strokeStyle = KONTUR; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78); ctx.lineTo(x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9); ctx.stroke(); }
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(-0.6) * r * 0.5, y - Math.cos(-0.6) * r * 0.5); ctx.stroke();       // ~21.40
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(4.2) * r * 0.75, y - Math.cos(4.2) * r * 0.75); ctx.stroke();
  daire(ctx, x, y, 7, KONTUR, 0);
}
function ofisArka(ctx, t) {
  ctx.fillStyle = '#cdd6e2'; ctx.fillRect(-700, -700, W + 1400, 3200);
  geceSehir(ctx, -120, 300, 520, 420);
  arizaTabela(ctx, 740, 640, 0.8);
  duvarSaati(ctx, 330, 860, 50);
  ctx.beginPath(); ctx.rect(-700, 1020, W + 1400, 240); boya(ctx, '#8a9ab4', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let x = -660; x < W + 700; x += 60) ctx.fillRect(x, 1030, 4, 220);
  ctx.beginPath(); ctx.rect(-700, 1004, W + 1400, 20); boya(ctx, '#6a7890', KONTUR, 5);
  ctx.fillStyle = '#5e6a80'; ctx.fillRect(-700, OFS.zemin, W + 1400, 1200);
}
function ofisMasa(ctx, t, ekranIsik = 0) {
  const y = OFS.masaUst;
  // monitör (solda, ona dönük)
  ctx.beginPath(); ctx.rect(170, 1150, 30, 90); boya(ctx, '#3a3e48', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(60, 900); ctx.lineTo(300, 930); ctx.lineTo(300, 1160); ctx.lineTo(60, 1180); ctx.closePath(); boya(ctx, '#2a2e38', KONTUR, 7);
  ctx.fillStyle = `rgba(150,200,255,${0.18 + 0.1 * ekranIsik})`; ctx.beginPath(); ctx.moveTo(300, 935); ctx.lineTo(520, 900); ctx.lineTo(520, 1200); ctx.lineTo(300, 1155); ctx.closePath(); ctx.fill();
  // masa
  ctx.beginPath(); ctx.rect(-700, y, W + 1400, 44); boya(ctx, '#d8c8a8', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-700, y + 44, W + 1400, 400); boya(ctx, '#bfae8e', KONTUR, 7);
  // klavye + kupa + saksı + yapışkan not
  ctx.beginPath(); ctx.roundRect(390, y - 18, 300, 22, 6); boya(ctx, '#3a3e48', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(860, y - 90, 80, 92, 10); boya(ctx, '#f4f2ee', KONTUR, 6);
  ctx.beginPath(); ctx.arc(944, y - 46, 22, -1.2, 1.2); ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.stroke();
  simsek(ctx, 900, y - 46, 0.32, '#f6b830');
  ctx.beginPath(); ctx.moveTo(990, y); ctx.lineTo(1000, y - 60); ctx.lineTo(1070, y - 60); ctx.lineTo(1080, y); ctx.closePath(); boya(ctx, '#c0644e', KONTUR, 5);
  for (const [a, b] of [[-0.5, 1], [0, 1.2], [0.5, 1]]) { ctx.beginPath(); ctx.ellipse(1035 + a * 40, y - 60 - 40 * b, 16, 40 * b, a, 0, Math.PI * 2); boya(ctx, '#5fa05a', KONTUR, 4); }
  ctx.beginPath(); ctx.rect(250, 1030, 60, 60); boya(ctx, '#f6e27a', KONTUR, 4);
}

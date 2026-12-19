// ANNEN ARIYORSA — mekânlar: köy evi bahçesi, ofis (gündüz / gece), toplantı odası, koridor, gece odası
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
// ---------------------------------------------------------------- köy evi bahçesi (ikindi): badanalı ev, ahşap sedir, sardunyalar, dut ağacı
const KYB = { zemin: 1640, oturak: 1400 };
function koyBahce(ctx, t, aksam = 0) {
  const g = ctx.createLinearGradient(0, -700, 0, 1000);
  g.addColorStop(0, renkKar('#8cc8ec', '#7a7ac0', aksam)); g.addColorStop(1, renkKar('#f4e6c8', '#f4b08a', aksam));
  ctx.fillStyle = g; ctx.fillRect(-900, -700, W + 1800, 1800);
  ctx.save(); ctx.globalAlpha = 0.8; bulutSeritleri(ctx, t, [[-200, 160, 300], [700, 90, 240]], '#ffffff'); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-900, 820); ctx.quadraticCurveTo(0, 600, 500, 760); ctx.quadraticCurveTo(900, 640, W + 900, 780); ctx.lineTo(W + 900, 1100); ctx.lineTo(-900, 1100); ctx.closePath(); boya(ctx, '#a8c890', KONTUR, 6);
  // ev (badanalı duvar, kiremit çatı, mavi çerçeveli pencere, ahşap kapı)
  ctx.beginPath(); ctx.rect(-260, 560, 1100, 1080); boya(ctx, '#f4eee0', KONTUR, 7);
  ctx.fillStyle = 'rgba(180,160,130,0.12)'; for (const [x, y, r] of [[-120, 900, 60], [300, 700, 40], [700, 1100, 70]]) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r, 0.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-330, 580); ctx.lineTo(290, 330); ctx.lineTo(910, 580); ctx.closePath(); boya(ctx, '#b85a40', KONTUR, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 5; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-330 + k * 50, 580 - k * 20); ctx.lineTo(910 - k * 50, 580 - k * 20); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(-60, 760, 240, 260); boya(ctx, '#bfe0f0', '#3e6fb0', 12);
  ctx.strokeStyle = '#3e6fb0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(60, 760); ctx.lineTo(60, 1020); ctx.moveTo(-60, 890); ctx.lineTo(180, 890); ctx.stroke();
  ctx.beginPath(); ctx.rect(-60, 760, 240, 260); boya(ctx, null, KONTUR, 5);
  ctx.beginPath(); ctx.rect(-80, 1020, 280, 24); boya(ctx, '#8a5a3c', KONTUR, 5);
  daireKumesi(ctx, [[-20, 1000, 26], [40, 990, 30], [100, 1000, 26], [150, 994, 24]], '#d8505a', 4);
  ctx.beginPath(); ctx.roundRect(560, 860, 220, 780, [100, 100, 0, 0]); boya(ctx, '#8a5a3c', KONTUR, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 6; for (const x of [620, 670, 720]) { ctx.beginPath(); ctx.moveTo(x, 900); ctx.lineTo(x, 1630); ctx.stroke(); }
  daire(ctx, 750, 1250, 11, '#e2c04a', 4);
  // dut ağacı (sağ, yaprakları hafifçe salınır)
  tup(ctx, [[1080, KYB.zemin], [1060, 820]], 60, '#7a5a3c');
  const s = Math.sin(t * 0.9) * 6;
  daireKumesi(ctx, [[1060 + s, 640, 170], [930 + s, 720, 120], [1190 + s, 730, 130], [1060 + s, 480, 120]], '#6aa85a', 6);
  // toprak zemin + taş yol
  ctx.fillStyle = '#d8bf94'; ctx.fillRect(-900, KYB.zemin, W + 1800, 1400);
  ctx.beginPath(); ctx.moveTo(-900, KYB.zemin); ctx.lineTo(W + 900, KYB.zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = rgba('#b89a6c', 0.6); for (const [x, y] of [[100, 1720], [500, 1800], [860, 1700], [300, 1950]]) { ctx.beginPath(); ctx.ellipse(x, y, 70, 18, 0, 0, Math.PI * 2); ctx.fill(); }
  // sedir: arkalık (kişiden önce)
  ctx.beginPath(); ctx.rect(80, 1180, 520, 40); boya(ctx, '#a8784a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(80, 1250, 520, 34); boya(ctx, '#a8784a', KONTUR, 6);
  // sardunya saksısı (sol)
  ctx.beginPath(); ctx.moveTo(-120, KYB.zemin); ctx.lineTo(-140, 1520); ctx.lineTo(-20, 1520); ctx.lineTo(-40, KYB.zemin); ctx.closePath(); boya(ctx, '#c8703e', KONTUR, 6);
  daireKumesi(ctx, [[-110, 1490, 30], [-60, 1470, 34], [-80, 1430, 26]], '#5fa05a', 4);
  daireKumesi(ctx, [[-100, 1440, 16], [-50, 1430, 18], [-74, 1400, 14]], '#e5383b', 3);
  if (aksam > 0) { ctx.fillStyle = `rgba(255,170,90,${0.12 * aksam})`; ctx.fillRect(-900, -700, W + 1800, 3200); }
}
function sedirOn(ctx) {
  ctx.beginPath(); ctx.roundRect(60, KYB.oturak - 10, 560, 60, 10); boya(ctx, '#b88a5a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(70, KYB.oturak + 10, 540, 30); boya(ctx, '#d86a5a', null, 0);                  // minder
  ctx.fillStyle = '#f0d070'; for (let x = 90; x < 600; x += 40) ctx.fillRect(x, KYB.oturak + 18, 16, 14);
  for (const x of [90, 590]) tup(ctx, [[x, KYB.oturak + 50], [x, KYB.zemin + 10]], 22, '#8a5a3c');
}

// ---------------------------------------------------------------- ofis (gündüz): cam cephe, şehir, duvar saati, saksı; masa önde
const OFS = { zemin: 1660, oturak: 1420, masa: 1380 };
function sehirGunduz(ctx, x, y, w, h, aksam = 0) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, renkKar('#9ad0f0', '#1e2444', aksam)); g.addColorStop(1, renkKar('#e0f2fa', '#3a3e6a', aksam)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const r = rastgele(11);
  for (let i = 0; i < 9; i++) {
    const bx = x + i * w / 9, bh = h * (0.3 + 0.55 * r()), bw = w / 9 - 10;
    ctx.fillStyle = renkKar(['#b8c8d8', '#a8b8cc', '#c8d0dc'][i % 3], '#2e3658', aksam); ctx.fillRect(bx + 4, y + h - bh, bw, bh);
    for (let k = 0; k < 10; k++) { const lit = r() < 0.5; ctx.fillStyle = aksam > 0.5 ? (lit ? '#f2d98a' : 'rgba(0,0,0,0)') : 'rgba(255,255,255,0.55)'; ctx.fillRect(bx + 12 + (k % 2) * (bw / 2 - 6), y + h - bh + 14 + Math.floor(k / 2) * 34, 12, 16); }
  }
  ctx.restore();
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, null, KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * w / 3, y); ctx.lineTo(x + k * w / 3, y + h); ctx.stroke(); }
}
function duvarSaati(ctx, x, y, r, t) {
  daire(ctx, x, y, r, '#ffffff', 7);
  ctx.strokeStyle = KONTUR; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78); ctx.lineTo(x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9); ctx.stroke(); }
  const sn = Math.floor(t) * Math.PI / 30;
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(-0.6) * r * 0.5, y - Math.cos(-0.6) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(2.2) * r * 0.72, y - Math.cos(2.2) * r * 0.72); ctx.stroke();
  ctx.strokeStyle = '#e5383b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(sn) * r * 0.8, y - Math.cos(sn) * r * 0.8); ctx.stroke();
  daire(ctx, x, y, 7, KONTUR, 0);
}
function ofisArka(ctx, t, aksam = 0) {
  ctx.fillStyle = renkKar('#dfe4ea', '#5a6078', aksam); ctx.fillRect(-900, -700, W + 1800, 3200);
  sehirGunduz(ctx, -260, 380, 760, 560, aksam);
  duvarSaati(ctx, 720, 560, 70, t);
  // dosya rafı
  ctx.beginPath(); ctx.rect(860, 760, 300, 360); boya(ctx, '#c8b48e', KONTUR, 6);
  for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.rect(860, 860 + r * 110, 300, 14); boya(ctx, '#a88e6a', KONTUR, 4); for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.rect(880 + k * 52, 790 + r * 110, 40, 70); boya(ctx, ['#3e6fb0', '#c0504a', '#f2c14e', '#5fa05a', '#8a6ab0'][(k + r) % 5], KONTUR, 3); } }
  // saksı bitkisi
  ctx.beginPath(); ctx.moveTo(620, 1160); ctx.lineTo(600, 1060); ctx.lineTo(720, 1060); ctx.lineTo(700, 1160); ctx.closePath(); boya(ctx, '#f4f2ee', KONTUR, 5);
  for (const [a, b] of [[-0.6, 1], [-0.2, 1.3], [0.2, 1.2], [0.6, 1]]) { ctx.beginPath(); ctx.ellipse(660 + a * 60, 1060 - 70 * b, 18, 70 * b, a, 0, Math.PI * 2); boya(ctx, '#5fa05a', KONTUR, 4); }
  ctx.fillStyle = renkKar('#a8b4c4', '#3e445a', aksam); ctx.fillRect(-900, 1160, W + 1800, 520);
  ctx.beginPath(); ctx.moveTo(-900, 1160); ctx.lineTo(W + 900, 1160); boya(ctx, null, KONTUR, 5);
  ctx.fillStyle = renkKar('#6a7488', '#2e3244', aksam); ctx.fillRect(-900, OFS.zemin, W + 1800, 1200);
  // ofis koltuğu sırtı
  ctx.beginPath(); ctx.roundRect(400, 980, 280, 420, 50); boya(ctx, '#2e3440', KONTUR, 7);
}
// masa (kişiden sonra): monitör arkası, evrak yığını, kupa, telefon yeri
function ofisMasa(ctx, t, aksam = 0) {
  const y = OFS.masa;
  ctx.beginPath(); ctx.rect(-900, y, W + 1800, 40); boya(ctx, '#d8c8a8', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-900, y + 40, W + 1800, 600); boya(ctx, '#bfae8e', KONTUR, 7);
  // monitör (sol, ona dönük; arkası bize)
  ctx.beginPath(); ctx.rect(140, y - 70, 30, 70); boya(ctx, '#3a3e48', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(10, y - 330); ctx.lineTo(300, y - 300); ctx.lineTo(300, y - 70); ctx.lineTo(10, y - 50); ctx.closePath(); boya(ctx, '#3a3e48', KONTUR, 7);
  ctx.fillStyle = `rgba(150,200,255,${0.16 + 0.12 * aksam})`; ctx.beginPath(); ctx.moveTo(300, y - 300); ctx.lineTo(470, y - 340); ctx.lineTo(470, y); ctx.lineTo(300, y - 70); ctx.closePath(); ctx.fill();
  // evrak yığını (sağ)
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.rect(800 + (k % 2) * 8, y - 18 - k * 18, 200, 18); boya(ctx, k % 2 ? '#f4f2ee' : '#e8e4da', KONTUR, 4); }
  ctx.beginPath(); ctx.roundRect(370, y - 16, 280, 20, 6); boya(ctx, '#3a3e48', KONTUR, 5);          // klavye
  ctx.beginPath(); ctx.roundRect(-110, y - 86, 76, 88, 10); boya(ctx, '#c0504a', KONTUR, 6);          // kupa
  ctx.beginPath(); ctx.arc(-30, y - 44, 20, -1.2, 1.2); ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.stroke();
}
// masadaki telefon (önden, yatık): çalarken titrer ve ekranı yanar
function masaTelefon(ctx, x, y, t, calar, s = 1, ekran = 1) {
  const tit = calar ? Math.sin(t * 60) * 3 : 0;
  ctx.save(); ctx.translate(x + tit, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.lineTo(48, -30); ctx.lineTo(-48, -30); ctx.closePath(); boya(ctx, '#2a2a30', KONTUR, 5);
  ctx.fillStyle = calar ? '#7ef0a8' : (ekran ? '#3a4a6a' : '#1e2228'); ctx.beginPath(); ctx.moveTo(-50, -5); ctx.lineTo(50, -5); ctx.lineTo(41, -26); ctx.lineTo(-41, -26); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (calar) titresim(ctx, x, y - 20, t, 1);
}
function titresim(ctx, x, y, t, alfa = 1) {
  ctx.save(); ctx.strokeStyle = rgba('#3a2a22', 0.75 * alfa); ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    const r = 70 + k * 26 + 6 * Math.sin(t * 12);
    ctx.beginPath(); ctx.arc(x, y, r, -0.45, 0.45); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI - 0.45, Math.PI + 0.45); ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- toplantı odası: arka duvarda grafik ekranı, uzun masa (önde), sağda kapı
const TOP = { zemin: 1660, oturak: 1420, masa: 1360, kapiX: 1080 };
function toplantiOdasi(ctx, t, kapi = 0) {
  ctx.fillStyle = '#e6e0d4'; ctx.fillRect(-900, -700, W + 1800, 3200);
  ctx.fillStyle = 'rgba(160,140,110,0.14)'; for (let x = -880; x < W + 900; x += 140) ctx.fillRect(x, -700, 70, TOP.zemin + 700);
  // sunum ekranı: sade çubuk grafik + yukarı ok
  ctx.beginPath(); ctx.roundRect(120, 360, 600, 380, 12); boya(ctx, '#2e3440', KONTUR, 7);
  ctx.beginPath(); ctx.rect(140, 380, 560, 340); boya(ctx, '#f4f6f8', KONTUR, 3);
  [[0.35, '#3e6fb0'], [0.55, '#5fa05a'], [0.48, '#f2c14e'], [0.8, '#c0504a']].forEach(([h, r], k) => { ctx.beginPath(); ctx.rect(200 + k * 120, 690 - 260 * h, 80, 260 * h); boya(ctx, r, KONTUR, 4); });
  ctx.beginPath(); ctx.moveTo(180, 690); ctx.lineTo(680, 690); boya(ctx, null, KONTUR, 4);
  // kapı (sağ): kapi 0 kapalı … 1 açık
  const kx = TOP.kapiX, kw = 240, kh = 640, kz = TOP.zemin;
  ctx.beginPath(); ctx.rect(kx - kw / 2 - 22, kz - kh - 22, kw + 44, kh + 22); boya(ctx, '#f6f2ea', KONTUR, 6);
  if (kapi > 0.01) { ctx.fillStyle = '#c8d0dc'; ctx.fillRect(kx - kw / 2, kz - kh, kw, kh); }
  const gw = kw * Math.cos(kapi * 1.2);
  ctx.beginPath(); ctx.rect(kx + kw / 2 - gw, kz - kh, gw, kh); boya(ctx, '#9a7a5a', KONTUR, 6);
  if (kapi < 0.5) daire(ctx, kx + kw / 2 - gw + 30, kz - kh * 0.48, 12, '#e8c060', 4);
  // saksı (sol köşe)
  ctx.beginPath(); ctx.moveTo(-140, TOP.zemin); ctx.lineTo(-170, 1460); ctx.lineTo(-30, 1460); ctx.lineTo(-60, TOP.zemin); ctx.closePath(); boya(ctx, '#f4f2ee', KONTUR, 5);
  daireKumesi(ctx, [[-130, 1400, 60], [-60, 1380, 56], [-100, 1300, 54]], '#5fa05a', 5);
  ctx.fillStyle = '#8a7a6a'; ctx.fillRect(-900, TOP.zemin, W + 1800, 1200);
  ctx.beginPath(); ctx.moveTo(-900, TOP.zemin); ctx.lineTo(W + 900, TOP.zemin); boya(ctx, null, KONTUR, 6);
  // koltuk sırtları
  for (const x of [200, 540, 880]) { ctx.beginPath(); ctx.roundRect(x - 130, 1000, 260, 400, 46); boya(ctx, '#2e3440', KONTUR, 7); }
}
function toplantiMasasi(ctx, t) {
  const y = TOP.masa;
  ctx.beginPath(); ctx.roundRect(-300, y, 1380, 50, 16); boya(ctx, '#7a5a3c', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-280, y + 50, 1340, 600); boya(ctx, '#6a4a30', KONTUR, 7);
  for (const x of [130, 300]) { ctx.beginPath(); ctx.rect(x - 70, y - 8, 140, 10); boya(ctx, '#f4f2ee', KONTUR, 3); }
  for (const x of [800, 960]) { ctx.beginPath(); ctx.rect(x - 70, y - 8, 140, 10); boya(ctx, '#f4f2ee', KONTUR, 3); }
  for (const x of [80, 1000]) { ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x - 20, y - 70); ctx.lineTo(x + 20, y - 70); ctx.lineTo(x + 24, y); ctx.closePath(); boya(ctx, 'rgba(200,230,250,0.7)', KONTUR, 4); }
}

// ---------------------------------------------------------------- koridor (ofis): cam bölme, bitki, yumuşak ışık
function koridor(ctx, t) {
  ctx.fillStyle = '#e8e4dc'; ctx.fillRect(-900, -700, W + 1800, 3200);
  sehirGunduz(ctx, 420, 360, 760, 640, 0);
  ctx.beginPath(); ctx.rect(-300, 420, 420, 700); boya(ctx, 'rgba(200,225,240,0.5)', KONTUR, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-200, 500); ctx.lineTo(-60, 640); ctx.stroke();
  ctx.fillStyle = '#9a8e80'; ctx.fillRect(-900, OFS.zemin, W + 1800, 1200);
  ctx.beginPath(); ctx.moveTo(-900, OFS.zemin); ctx.lineTo(W + 900, OFS.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(1180, OFS.zemin); ctx.lineTo(1150, 1500); ctx.lineTo(1290, 1500); ctx.lineTo(1260, OFS.zemin); ctx.closePath(); boya(ctx, '#c8703e', KONTUR, 5);
  for (const [a, b] of [[-0.7, 1], [-0.25, 1.4], [0.2, 1.3], [0.65, 1]]) { ctx.beginPath(); ctx.ellipse(1220 + a * 70, 1500 - 90 * b, 22, 90 * b, a, 0, Math.PI * 2); boya(ctx, '#5fa05a', KONTUR, 4); }
}

// ---------------------------------------------------------------- gece odası: büyük pencere (şehir ışıkları, ay), perde, loş lamba
const GCE = { zemin: 1660 };
function geceOda(ctx, t) {
  ctx.fillStyle = '#3a3e5e'; ctx.fillRect(-900, -700, W + 1800, 3200);
  ctx.beginPath(); ctx.rect(60, 300, 960, 980); boya(ctx, '#1a2040', KONTUR, 8);
  ctx.save(); ctx.beginPath(); ctx.rect(64, 304, 952, 972); ctx.clip();
  const g = ctx.createLinearGradient(0, 300, 0, 1280); g.addColorStop(0, '#141a38'); g.addColorStop(1, '#2e3460'); ctx.fillStyle = g; ctx.fillRect(60, 300, 960, 980);
  for (let k = 0; k < 30; k++) daire(ctx, 80 + (k * 137) % 920, 320 + (k * 71) % 420, 2 + (k % 3), `rgba(255,248,220,${0.4 + 0.3 * Math.sin(t * 0.8 + k)})`, 0);
  hilal(ctx, 820, 460, 60);
  const r = rastgele(5);
  for (let i = 0; i < 10; i++) {
    const bx = 60 + i * 96, bh = 200 + 360 * r();
    ctx.fillStyle = '#232a4c'; ctx.fillRect(bx, 1280 - bh, 88, bh);
    for (let k = 0; k < 12; k++) if (r() < 0.4) { ctx.fillStyle = '#f2d98a'; ctx.fillRect(bx + 10 + (k % 3) * 26, 1280 - bh + 16 + Math.floor(k / 3) * 40, 12, 16); }
  }
  ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(540, 300); ctx.lineTo(540, 1280); ctx.stroke();
  for (const x of [-20, 960]) { ctx.beginPath(); ctx.roundRect(x, 260, 140, 1100, 24); boya(ctx, '#6a5a7a', KONTUR, 6); }
  ctx.beginPath(); ctx.rect(0, 240, 1080, 26); boya(ctx, '#8a7a6a', KONTUR, 5);
  ctx.fillStyle = '#2a2c44'; ctx.fillRect(-900, GCE.zemin, W + 1800, 1200);
  ctx.beginPath(); ctx.moveTo(-900, GCE.zemin); ctx.lineTo(W + 900, GCE.zemin); boya(ctx, null, KONTUR, 6);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(540, 700, 40, 540, 700, 700); lg.addColorStop(0, 'rgba(120,150,255,0.12)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = lg; ctx.fillRect(-200, 0, 1500, 1700); ctx.restore();
}

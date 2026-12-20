// KAMELYA — mekânlar: kışla avlusu, amfi, komutanın odası, bölük tuvaleti, şantiye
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
// ---------------------------------------------------------------- kışla avlusu: koğuş binası, bayrak direği (bayraksız), tepeler; toprak zemin
const AVL = { zemin: 1640 };
function avlu(ctx, t) {
  const g = ctx.createLinearGradient(0, -700, 0, 1100); g.addColorStop(0, '#9ccbe4'); g.addColorStop(1, '#e8f0e4'); ctx.fillStyle = g; ctx.fillRect(-900, -700, W + 1800, 1800);
  ctx.save(); ctx.globalAlpha = 0.8; bulutSeritleri(ctx, t, [[-200, 200, 260], [600, 120, 220]], '#ffffff'); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-900, 900); ctx.quadraticCurveTo(0, 700, 500, 860); ctx.quadraticCurveTo(900, 720, W + 900, 880); ctx.lineTo(W + 900, 1200); ctx.lineTo(-900, 1200); ctx.closePath(); boya(ctx, '#8ab070', KONTUR, 6);
  // koğuş binası
  ctx.beginPath(); ctx.rect(-300, 820, 1700, 420); boya(ctx, '#e8dcc0', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(-340, 830); ctx.lineTo(1440, 830); ctx.lineTo(1380, 740); ctx.lineTo(-280, 740); ctx.closePath(); boya(ctx, '#4a6a7a', KONTUR, 7);
  for (let x = -240; x < 1400; x += 170) { ctx.beginPath(); ctx.rect(x, 900, 100, 120); boya(ctx, '#bfe0f0', KONTUR, 5); ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 50, 900); ctx.lineTo(x + 50, 1020); ctx.stroke(); }
  ctx.fillStyle = '#d8c8a0'; ctx.fillRect(-900, 1240, W + 1800, 1400);
  ctx.beginPath(); ctx.moveTo(-900, 1240); ctx.lineTo(W + 900, 1240); boya(ctx, null, KONTUR, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 10; ctx.setLineDash([60, 40]); ctx.beginPath(); ctx.moveTo(-900, 1700); ctx.lineTo(W + 900, 1700); ctx.stroke(); ctx.setLineDash([]);
}
// ---------------------------------------------------------------- amfi: yeşil tahta, sıralar
const AMF = { zemin: 1680, sira: 1430 };
function amfi(ctx, t) {
  ctx.fillStyle = '#efe6d0'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.beginPath(); ctx.rect(-700, 1250, W + 1400, AMF.zemin - 1250); boya(ctx, '#b8c4a8', KONTUR, 6);
  // tahta
  ctx.beginPath(); ctx.rect(80, 380, 620, 420); boya(ctx, '#2e4a3a', '#8a5a3a', 16);
  ctx.beginPath(); ctx.rect(80, 380, 620, 420); boya(ctx, null, KONTUR, 5);
  // pencere
  ctx.beginPath(); ctx.rect(800, 420, 220, 280); boya(ctx, '#bfe0f0', KONTUR, 7); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(910, 420); ctx.lineTo(910, 700); ctx.stroke();
  ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-700, AMF.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, AMF.zemin); ctx.lineTo(W + 700, AMF.zemin); boya(ctx, null, KONTUR, 6);
}
function tahtaYazi(ctx, satirlar, t) {
  yaziKonturlu(ctx, 'MESLEĞİ OLANLAR', 390, 440, 44, '#f4f0dc', 0);
  satirlar.forEach(([m, t0], i) => { const a = belir(t, t0, 0.35); if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); yaziKonturlu(ctx, m, 390, 520 + i * 72, 50, i === 3 ? '#f6d04a' : '#f4f0dc', 0); ctx.restore(); });
}
function siraOn(ctx, x0, x1) {
  ctx.beginPath(); ctx.roundRect(x0, AMF.sira - 10, x1 - x0, 40, 10); boya(ctx, '#a8784a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(x0 + 10, AMF.sira + 30, x1 - x0 - 20, 140); boya(ctx, '#8a5a3a', KONTUR, 6);
}
// ---------------------------------------------------------------- komutanın odası: harita, pencere, masa (önde)
const OFS = { zemin: 1680, oturak: 1440, masa: 1330 };
function ofis(ctx, t) {
  ctx.fillStyle = '#e8e0c8'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.beginPath(); ctx.rect(-700, 1240, W + 1400, OFS.zemin - 1240); boya(ctx, '#7aa0a0', KONTUR, 6);
  // harita
  ctx.beginPath(); ctx.rect(60, 380, 440, 320); boya(ctx, '#f4ecd0', '#6a4a3a', 12);
  ctx.beginPath(); ctx.moveTo(100, 600); ctx.quadraticCurveTo(200, 460, 300, 560); ctx.quadraticCurveTo(380, 620, 460, 470); ctx.lineTo(460, 680); ctx.lineTo(100, 680); ctx.closePath(); boya(ctx, '#a8c890', null, 0);
  for (const [x, y] of [[170, 520], [290, 600], [400, 500]]) daire(ctx, x, y, 10, '#e0443a', 3);
  ctx.beginPath(); ctx.rect(60, 380, 440, 320); boya(ctx, null, KONTUR, 5);
  // pencere: tepeler
  ctx.beginPath(); ctx.rect(640, 380, 340, 320); boya(ctx, '#bfe0f0', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.rect(640, 380, 340, 320); ctx.clip(); ctx.beginPath(); ctx.moveTo(640, 700); ctx.lineTo(720, 560); ctx.lineTo(800, 640); ctx.lineTo(900, 520); ctx.lineTo(990, 700); ctx.closePath(); boya(ctx, '#6a9a7a', KONTUR, 5); ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(810, 380); ctx.lineTo(810, 700); ctx.stroke();
  // saksı
  ctx.beginPath(); ctx.moveTo(960, OFS.zemin); ctx.lineTo(940, 1560); ctx.lineTo(1060, 1560); ctx.lineTo(1040, OFS.zemin); ctx.closePath(); boya(ctx, '#c0703e', KONTUR, 6);
  for (const a of [-0.6, -0.2, 0.2, 0.6]) { ctx.beginPath(); ctx.ellipse(1000 + a * 60, 1480, 14, 70, a, 0, Math.PI * 2); boya(ctx, '#5a9a5a', KONTUR, 4); }
  ctx.fillStyle = '#9a6a48'; ctx.fillRect(-700, OFS.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, OFS.zemin); ctx.lineTo(W + 700, OFS.zemin); boya(ctx, null, KONTUR, 6);
}
function ofisMasa(ctx, x0 = 380, x1 = 900) {
  ctx.beginPath(); ctx.rect(x0, OFS.masa, x1 - x0, OFS.zemin - OFS.masa); boya(ctx, '#8a5a36', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 - 20, OFS.masa - 24, x1 - x0 + 40, 30); boya(ctx, '#a06c44', KONTUR, 6);
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.rect(x0 + 30, OFS.masa + 30 + k * 100, 160, 80); boya(ctx, null, rgba(KONTUR, 0.6), 4); daire(ctx, x0 + 110, OFS.masa + 70 + k * 100, 8, '#e2c04a', 3); }
  // masa üstü: çay, dosya
  ctx.beginPath(); ctx.rect(x1 - 200, OFS.masa - 44, 140, 22); boya(ctx, '#e8dcc0', KONTUR, 4);
}
function sandalyeArkaO(ctx, x) {
  for (const s of [-1, 1]) tup(ctx, [[x + s * 110, OFS.oturak + 20], [x + s * 110, OFS.oturak - 420]], 20, '#3a2a22');
  ctx.beginPath(); ctx.roundRect(x - 130, OFS.oturak - 430, 260, 200, 30); boya(ctx, '#4a3a32', KONTUR, 6);
}
// ---------------------------------------------------------------- bölük tuvaleti (içi): pırıl pırıl fayans
const WC = { zemin: 1680 };
function tuvalet(ctx, t) {
  ctx.fillStyle = '#f6f8f6'; ctx.fillRect(-700, -700, W + 1400, 3200);
  for (let y = 300; y < WC.zemin; y += 90) for (let x = -700; x < W + 700; x += 90) { ctx.beginPath(); ctx.rect(x, y, 88, 88); boya(ctx, '#eaf2f4', rgba(KONTUR, 0.16), 2); }
  for (const x of [120, 420]) { ctx.beginPath(); ctx.rect(x, 640, 240, 1040); boya(ctx, '#7ab0c0', KONTUR, 7); daire(ctx, x + 200, 1180, 12, '#e8e0cc', 4); }
  ctx.beginPath(); ctx.rect(720, 560, 240, 300); boya(ctx, '#d8eef4', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(740, 980, 200, 90, 30); boya(ctx, '#ffffff', KONTUR, 6); tup(ctx, [[840, 980], [840, 930]], 14, '#b8bcc4');
  ctx.fillStyle = '#dfe8ea'; ctx.fillRect(-700, WC.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, WC.zemin); ctx.lineTo(W + 700, WC.zemin); boya(ctx, null, KONTUR, 6);
}
// ---------------------------------------------------------------- şantiye: kamelya iskeleti, hendek, tepeler
const SNT = { zemin: 1600 };
function santiye(ctx, t, hendek = 0) {
  const g = ctx.createLinearGradient(0, -700, 0, 1100); g.addColorStop(0, '#a8d4ec'); g.addColorStop(1, '#f0f0e0'); ctx.fillStyle = g; ctx.fillRect(-900, -700, W + 1800, 1800);
  ctx.beginPath(); ctx.moveTo(-900, 1000); ctx.quadraticCurveTo(100, 760, 600, 940); ctx.quadraticCurveTo(900, 820, W + 900, 960); ctx.lineTo(W + 900, 1300); ctx.lineTo(-900, 1300); ctx.closePath(); boya(ctx, '#8ab070', KONTUR, 6);
  // kamelya iskeleti (sol arka): 4 direk + çatı
  for (const x of [40, 160, 380, 500]) tup(ctx, [[x, SNT.zemin - (x > 300 ? 60 : 0)], [x, 1040 - (x > 300 ? 60 : 0)]], 22, '#a8784a');
  ctx.beginPath(); ctx.moveTo(-20, 1050); ctx.lineTo(270, 880); ctx.lineTo(560, 990); ctx.lineTo(560, 1010); ctx.lineTo(-20, 1070); ctx.closePath(); boya(ctx, '#c0603e', KONTUR, 6);
  ctx.fillStyle = '#c8a878'; ctx.fillRect(-900, 1260, W + 1800, 1400);
  ctx.beginPath(); ctx.moveTo(-900, 1260); ctx.lineTo(W + 900, 1260); boya(ctx, null, KONTUR, 6);
  // hendek (öne doğru, hendek 0..1 uzunluk)
  if (hendek > 0) { ctx.beginPath(); ctx.moveTo(560, 1660); ctx.lineTo(560 + 420 * hendek, 1660); ctx.lineTo(560 + 420 * hendek, 1700); ctx.lineTo(560, 1700); ctx.closePath(); boya(ctx, '#6a4a2a', KONTUR, 5); }
  ctx.fillStyle = '#b8956a'; for (const [x, y] of [[100, 1700], [800, 1760], [400, 1900]]) { ctx.beginPath(); ctx.ellipse(x, y, 60, 14, 0, 0, Math.PI * 2); ctx.fill(); }
}
// tuvalet binası (dışarıdan): kapı aralık
function wcDis(ctx, t, kapi = 0) {
  santiye(ctx, t, 0);
  ctx.beginPath(); ctx.rect(300, 760, 620, 840); boya(ctx, '#f4f4f0', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(260, 770); ctx.lineTo(960, 770); ctx.lineTo(940, 700); ctx.lineTo(280, 700); ctx.closePath(); boya(ctx, '#4a6a7a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(470, 800, 280, 70, 12); boya(ctx, '#2e4a5a', KONTUR, 5); yaziKonturlu(ctx, 'BÖLÜK WC', 610, 836, 42, '#ffffff', 0);
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(480, 960, 260, 640);
  const w = 260 * (1 - 0.8 * kapi); ctx.beginPath(); ctx.rect(480, 960, w, 640); boya(ctx, '#7ab0c0', KONTUR, 6);
}

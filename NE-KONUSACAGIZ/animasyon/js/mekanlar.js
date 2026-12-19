// NE KONUŞACAĞIZ? — mekânlar: kamyon kabini, evin salonu, mola yeri (çay ocağı), ev kesiti (yatak odası + televizyonlu oda)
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
// ---------------------------------------------------------------- kamyon kabini (önden): arka perde, iki yan cam (akan manzara), tavan, nazar boncuğu
const KBN = { x: 540, oturak: 1440, dx: 540, dy: 1330 };
function camManzara(ctx, x0, y0, w, h, t, hiz) {
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 30); ctx.clip();
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#8ccaf0'); g.addColorStop(1, '#d8eef8');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
  // uzak tepeler (yavaş), yakın ağaçlar ve direkler (hızlı)
  ctx.fillStyle = '#9cc49a';
  ctx.beginPath(); ctx.moveTo(x0, y0 + h); for (let k = 0; k <= 12; k++) { const xx = x0 + k * w / 12; ctx.lineTo(xx, y0 + h * 0.62 - 40 * Math.sin(k * 1.3 + t * hiz * 0.05)); } ctx.lineTo(x0 + w, y0 + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8b88a'; ctx.fillRect(x0, y0 + h * 0.8, w, h * 0.2);
  for (let k = 0; k < 6; k++) {
    const xx = x0 + ((k * 260 - t * hiz) % (w + 520) + (w + 520)) % (w + 520) - 260;
    ctx.fillStyle = '#5a8a4a'; ctx.beginPath(); ctx.ellipse(xx, y0 + h * 0.62, 60, 80, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6a4a30'; ctx.fillRect(xx - 8, y0 + h * 0.66, 16, 70);
  }
  for (let k = 0; k < 3; k++) {
    const xx = x0 + ((k * 420 - t * hiz * 1.6) % (w + 600) + (w + 600)) % (w + 600) - 300;
    tup(ctx, [[xx, y0 + h], [xx, y0 + h * 0.25]], 12, '#8a8a90', false);
  }
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 30); boya(ctx, null, '#1e2228', 16);
}
function kabin(ctx, t) {
  ctx.fillStyle = '#4a525e'; ctx.fillRect(-700, -700, W + 1400, 3200);
  // yan camlar (sol + sağ): manzara karşı yönlere akar
  camManzara(ctx, -160, 440, 420, 600, t, 260);
  camManzara(ctx, 820, 440, 420, 600, t + 3, -260);
  // tavan + ışık şeridi
  ctx.beginPath(); ctx.moveTo(-700, -700); ctx.lineTo(W + 700, -700); ctx.lineTo(W + 700, 380); ctx.quadraticCurveTo(540, 300, -700, 380); ctx.closePath(); boya(ctx, '#5e6672', '#1e2228', 6);
  ctx.beginPath(); ctx.roundRect(380, 330, 320, 34, 14); boya(ctx, '#f4ecc8', '#1e2228', 5);
  // yatak bölmesi perdesi (koltuğun arkası): pileli, hafif dalgalanır
  ctx.beginPath(); ctx.rect(280, 420, 520, 1100); boya(ctx, '#8a3a3a', '#1e2228', 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 10;
  for (let x = 310; x < 790; x += 60) { ctx.beginPath(); ctx.moveTo(x + 6 * Math.sin(t * 0.8 + x), 430); ctx.lineTo(x + 6 * Math.sin(t * 0.8 + x + 1), 1510); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(270, 404, 540, 30); boya(ctx, '#c8a050', '#1e2228', 5);
  // koltuk
  ctx.beginPath(); ctx.roundRect(KBN.x - 190, 860, 380, 700, 70); boya(ctx, '#2e3440', '#1e2228', 7);
  ctx.beginPath(); ctx.roundRect(KBN.x - 130, 820, 260, 150, 44); boya(ctx, '#3a424e', '#1e2228', 6);
  ctx.beginPath(); ctx.roundRect(KBN.x - 190, KBN.oturak - 30, 380, 120, 30); boya(ctx, '#3a424e', '#1e2228', 7);
  // dikiz aynasından sarkan nazar boncuğu (yavaş sallanır)
  const a = Math.sin(t * 1.6) * 0.18;
  ctx.save(); ctx.translate(330, 360); ctx.rotate(a);
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 150); ctx.stroke();
  daire(ctx, 0, 180, 36, '#2a5aa8', 5); daire(ctx, 0, 180, 24, '#ffffff', 0); daire(ctx, 0, 180, 15, '#8fd3f4', 0); daire(ctx, 0, 180, 8, '#1e2228', 0);
  ctx.restore();
}
function kabinOn(ctx, t, aci = 0) {
  // direksiyon + gösterge paneli (sürücünün önünde)
  ctx.save(); ctx.translate(KBN.dx, KBN.dy); ctx.rotate(aci);
  ctx.beginPath(); ctx.ellipse(0, 0, 200, 80, 0, 0, Math.PI * 2); ctx.strokeStyle = '#1e2228'; ctx.lineWidth = 42; ctx.stroke(); ctx.strokeStyle = '#3a3a42'; ctx.lineWidth = 28; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, -4, 196, 76, 0, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  ctx.strokeStyle = '#1e2228'; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 80); ctx.stroke(); ctx.strokeStyle = '#3a3a42'; ctx.lineWidth = 12; ctx.stroke();
  daire(ctx, 0, 8, 38, '#4a4a52', 6);
  ctx.restore();
  tup(ctx, [[KBN.dx, KBN.dy + 20], [KBN.dx + 20, 1620]], 44, '#2a2a30');
  ctx.beginPath(); ctx.moveTo(-700, 2600); ctx.lineTo(-700, 1640); ctx.quadraticCurveTo(540, 1560, W + 700, 1640); ctx.lineTo(W + 700, 2600); ctx.closePath(); boya(ctx, '#2a2e36', '#1e2228', 7);
  for (const [x, r] of [[300, 52], [780, 52]]) { ctx.beginPath(); ctx.arc(x, 1700, r, 0, Math.PI * 2); boya(ctx, '#101614', '#3a6a4a', 5); ctx.strokeStyle = '#7ef0a8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, 1700, r - 14, Math.PI * 0.8, Math.PI * (1.35 + 0.08 * Math.sin(t * 0.7 + x))); ctx.stroke(); }
}

// ---------------------------------------------------------------- evin salonu (akşam): pencere, abajur, kanepe, sağda giriş kapısı
const EVS = { zemin: 1620, oturak: 1330, kapiX: 940 };
function evSalonu(ctx, t, kapi = 0) {
  ctx.fillStyle = '#efdcc0'; ctx.fillRect(-900, -700, W + 1800, 3200);
  ctx.fillStyle = 'rgba(200,150,110,0.16)'; for (let x = -880; x < W + 900; x += 110) ctx.fillRect(x, -700, 46, EVS.zemin + 700);
  ctx.beginPath(); ctx.rect(-900, EVS.zemin - 90, W + 1800, 90); boya(ctx, '#d8b48c', KONTUR, 5);
  // pencere (akşam gökyüzü) + perdeler
  ctx.beginPath(); ctx.rect(20, 470, 380, 420); boya(ctx, null, KONTUR, 7);
  const g = ctx.createLinearGradient(0, 470, 0, 890); g.addColorStop(0, '#5a6aa8'); g.addColorStop(1, '#f2a878'); ctx.fillStyle = g; ctx.fillRect(24, 474, 372, 412);
  ctx.fillStyle = '#3e4a78'; ctx.beginPath(); ctx.moveTo(24, 886); ctx.lineTo(24, 780); ctx.lineTo(120, 760); ctx.lineTo(160, 800); ctx.lineTo(260, 740); ctx.lineTo(396, 790); ctx.lineTo(396, 886); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(210, 470); ctx.lineTo(210, 890); ctx.moveTo(20, 680); ctx.lineTo(400, 680); ctx.stroke();
  for (const x of [-30, 360]) { ctx.beginPath(); ctx.roundRect(x, 440, 90, 500, 20); boya(ctx, '#d8806a', KONTUR, 6); }
  ctx.beginPath(); ctx.rect(-50, 428, 520, 22); boya(ctx, '#8a5a3a', KONTUR, 5);
  // çerçeveli resim
  ctx.beginPath(); ctx.rect(500, 560, 200, 150); boya(ctx, '#8a5a3a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(516, 576, 168, 118); boya(ctx, '#f6e8c8', KONTUR, 3);
  ctx.fillStyle = '#7aa080'; ctx.beginPath(); ctx.moveTo(516, 694); ctx.quadraticCurveTo(580, 620, 640, 670); ctx.lineTo(684, 694); ctx.closePath(); ctx.fill();
  // giriş kapısı (sağ): kapi 0 kapalı … 1 açık
  const kx = EVS.kapiX, kw = 230, kh = 600, kz = EVS.zemin;
  ctx.beginPath(); ctx.rect(kx - kw / 2 - 22, kz - kh - 22, kw + 44, kh + 22); boya(ctx, '#f6ece0', KONTUR, 6);
  if (kapi > 0.01) { ctx.fillStyle = '#3a4058'; ctx.fillRect(kx - kw / 2, kz - kh, kw, kh); }
  const gw = kw * Math.cos(kapi * 1.2);
  ctx.beginPath(); ctx.rect(kx - kw / 2, kz - kh, gw, kh); boya(ctx, '#a8704a', KONTUR, 6);
  if (kapi < 0.5) { daire(ctx, kx - kw / 2 + gw - 30, kz - kh * 0.48, 12, '#e8c060', 4); ctx.beginPath(); ctx.rect(kx - kw / 2 + 30, kz - kh + 40, gw - 60, 220); boya(ctx, null, rgba(KONTUR, 0.4), 4); }
  // abajur (sol köşe) + sıcak ışık
  tup(ctx, [[-120, EVS.zemin], [-120, 900]], 12, '#6a5a4a');
  ctx.beginPath(); ctx.moveTo(-200, 900); ctx.lineTo(-40, 900); ctx.lineTo(-80, 790); ctx.lineTo(-160, 790); ctx.closePath(); boya(ctx, '#f6dc9a', KONTUR, 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(-120, 860, 10, -120, 860, 420); lg.addColorStop(0, 'rgba(255,200,120,0.22)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = lg; ctx.fillRect(-560, 420, 900, 900); ctx.restore();
  // zemin + halı
  ctx.fillStyle = '#9a6e4e'; ctx.fillRect(-900, EVS.zemin, W + 1800, 1200);
  ctx.beginPath(); ctx.moveTo(-900, EVS.zemin); ctx.lineTo(W + 900, EVS.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(380, EVS.zemin + 110, 560, 80, 0, 0, Math.PI * 2); boya(ctx, '#c86a5a', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(380, EVS.zemin + 110, 460, 54, 0, 0, Math.PI * 2); boya(ctx, null, '#e0b860', 6);
  // kanepe arkalığı
  ctx.beginPath(); ctx.roundRect(-20, 1000, 820, 340, 56); boya(ctx, '#5a7aa0', KONTUR, 7);
  for (const x of [120, 380, 640]) { ctx.beginPath(); ctx.roundRect(x - 110, 1040, 220, 250, 40); boya(ctx, '#6a8ab0', rgba(KONTUR, 0.5), 4); }
}
function kanepeOnu(ctx) {
  ctx.beginPath(); ctx.roundRect(-40, EVS.oturak - 10, 860, 190, 40); boya(ctx, '#6a8ab0', KONTUR, 7);
  for (const x of [-90, 760]) { ctx.beginPath(); ctx.roundRect(x, 1150, 110, 370, 44); boya(ctx, '#4e6e94', KONTUR, 7); }
  for (const x of [10, 770]) tup(ctx, [[x, 1520], [x, EVS.zemin + 10]], 16, '#5a3a28');
}

// ---------------------------------------------------------------- mola yeri (akşamüstü): park etmiş iki tır, çay ocağı tabelası, sehpa
const MOL = { zemin: 1640, oturak: 1420, masaY: 1400 };
function tirSiluet(ctx, x, y, s, renk, yon = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * yon, s);
  ctx.beginPath(); ctx.roundRect(-40, -420, 760, 360, 14); boya(ctx, '#e8e4da', KONTUR, 7);          // dorse
  ctx.fillStyle = 'rgba(0,0,0,0.06)'; for (let k = 0; k < 9; k++) ctx.fillRect(-20 + k * 82, -400, 8, 320);
  ctx.beginPath(); ctx.roundRect(-330, -470, 280, 410, 30); boya(ctx, renk, KONTUR, 7);              // çekici kabin
  ctx.beginPath(); ctx.roundRect(-300, -440, 170, 150, 16); boya(ctx, '#bfe0f0', KONTUR, 5);
  ctx.beginPath(); ctx.rect(-330, -170, 280, 40); boya(ctx, '#3a3a42', KONTUR, 5);
  daire(ctx, -320, -230, 22, '#ffe7a0', 5);
  for (const wx of [-240, 260, 400, 600]) { daire(ctx, wx, -50, 62, '#2a2a30', 7); daire(ctx, wx, -50, 26, '#a8a8b0', 5); }
  ctx.restore();
}
function molaYeri(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, '#7a8ac8'); g.addColorStop(0.6, '#f4b08a'); g.addColorStop(1, '#f8d8a0');
  ctx.fillStyle = g; ctx.fillRect(-900, -700, W + 1800, 2000);
  daire(ctx, 860, 640, 90, '#ffe2a0', 0);
  ctx.save(); ctx.globalAlpha = 0.6; bulutSeritleri(ctx, t, [[100, 300, 280], [700, 220, 220]], '#fff4e8'); ctx.restore();
  ctx.fillStyle = '#b8a07a'; ctx.fillRect(-900, 1080, W + 1800, 600);
  tirSiluet(ctx, -260, 1150, 0.9, '#c0504a');
  tirSiluet(ctx, 1300, 1120, 0.8, '#3e6fb0', -1);
  // çay ocağı tentesi + tabela
  ctx.beginPath(); ctx.rect(240, 720, 600, 430); boya(ctx, '#f0e2c4', KONTUR, 7);
  ctx.beginPath(); ctx.rect(300, 880, 200, 160); boya(ctx, '#ffe7a8', KONTUR, 5);
  ctx.beginPath(); ctx.rect(580, 860, 180, 290); boya(ctx, '#8a5a3a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(200, 720); for (let k = 0; k <= 8; k++) ctx.lineTo(200 + k * 85, 720 + (k % 2 ? 60 : 0)); ctx.lineTo(880, 660); ctx.lineTo(200, 660); ctx.closePath();
  boya(ctx, '#d84a3a', KONTUR, 6);
  ctx.fillStyle = '#ffffff'; for (let k = 0; k < 8; k += 2) { ctx.beginPath(); ctx.moveTo(200 + k * 85, 660); ctx.lineTo(285 + k * 85, 660); ctx.lineTo(285 + k * 85, 780); ctx.lineTo(200 + k * 85, 720); ctx.closePath(); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(200, 720); for (let k = 0; k <= 8; k++) ctx.lineTo(200 + k * 85, 720 + (k % 2 ? 60 : 0)); boya(ctx, null, KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(330, 560, 420, 96, 16); boya(ctx, '#3a6a4a', KONTUR, 6); yaziKonturlu(ctx, 'ÇAY OCAĞI', 540, 610, 52, '#ffe7a0', 0);
  // zemin
  ctx.fillStyle = '#a08a68'; ctx.fillRect(-900, MOL.zemin, W + 1800, 1200);
  ctx.beginPath(); ctx.moveTo(-900, MOL.zemin); ctx.lineTo(W + 900, MOL.zemin); boya(ctx, null, KONTUR, 6);
  // tabureler
  for (const x of [300, 780]) { ctx.beginPath(); ctx.roundRect(x - 90, MOL.oturak, 180, 40, 14); boya(ctx, '#3e7a9a', KONTUR, 6); for (const sg of [-1, 1]) tup(ctx, [[x + sg * 60, MOL.oturak + 40], [x + sg * 74, MOL.zemin + 20]], 12, '#2e5a7a'); }
}
// alçak sehpa + iki ince belli çay bardağı (buhar tüter)
function caySehpasi(ctx, t) {
  ctx.beginPath(); ctx.roundRect(400, MOL.masaY, 280, 34, 10); boya(ctx, '#c48a55', KONTUR, 6);
  for (const x of [430, 650]) tup(ctx, [[x, MOL.masaY + 34], [x, MOL.zemin + 30]], 14, '#8a5a3a');
  for (const x of [470, 610]) { cayBardagi(ctx, x, MOL.masaY, 1); buhar(ctx, x, MOL.masaY - 90, t, x); }
}
function cayBardagi(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, -6, 44, 12, 0, 0, Math.PI * 2); boya(ctx, '#f4f2ee', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(-24, -14); ctx.bezierCurveTo(-30, -40, -12, -50, -16, -70); ctx.lineTo(16, -70); ctx.bezierCurveTo(12, -50, 30, -40, 24, -14); ctx.closePath(); boya(ctx, '#c0502a', KONTUR, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-12, -62, 6, 40);
  ctx.restore();
}
function buhar(ctx, x, y, t, faz = 0) {
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) { const u = ((t * 0.5 + k * 0.5 + faz * 0.01) % 1); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8; ctx.beginPath(); ctx.moveTo(x + (k - 0.5) * 18, y); ctx.bezierCurveTo(x + 20, y - 30 - u * 40, x - 20, y - 60 - u * 40, x + (k - 0.5) * 18, y - 90 - u * 50); ctx.stroke(); }
  ctx.restore();
}

// ---------------------------------------------------------------- ev kesiti (gece): solda yatak odası, ortada duvar, sağda televizyonlu oturma odası
const KST = { zemin: 1600, sol: -620, duvar: 540, sag: 1700, tavan: 700 };
function evKesiti(ctx, t) {
  ctx.fillStyle = '#1e2444'; ctx.fillRect(-1400, -900, W + 2800, 3600);
  for (let k = 0; k < 40; k++) { const r = (k * 97) % 100 / 100; daire(ctx, -1300 + k * 97 % 3600, -800 + (k * 53 % 1400), 3 + r * 3, 'rgba(255,248,220,0.7)', 0); }
  hilal(ctx, 1500, 300, 70);
  // çatı
  ctx.beginPath(); ctx.moveTo(KST.sol - 80, KST.tavan); ctx.lineTo(KST.duvar, 260); ctx.lineTo(KST.sag + 80, KST.tavan); ctx.closePath(); boya(ctx, '#a8503a', KONTUR, 8);
  ctx.beginPath(); ctx.moveTo(KST.sol - 10, KST.tavan - 10); ctx.lineTo(KST.duvar, 330); ctx.lineTo(KST.sag + 10, KST.tavan - 10); ctx.closePath(); boya(ctx, '#e8d0b0', KONTUR, 5);
  // sol oda: yatak odası (lila duvar, gece lambası)
  ctx.fillStyle = '#b8a0c8'; ctx.fillRect(KST.sol, KST.tavan, KST.duvar - KST.sol, KST.zemin - KST.tavan);
  ctx.beginPath(); ctx.rect(-420, 860, 260, 300); boya(ctx, '#2a3466', KONTUR, 6); hilal(ctx, -300, 960, 34);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-290, 860); ctx.lineTo(-290, 1160); ctx.stroke();
  // yatak
  ctx.beginPath(); ctx.roundRect(-80, 1080, 60, 520, 20); boya(ctx, '#8a5a3a', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-30, 1330, 520, 140, 30); boya(ctx, '#f4eee6', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-10, 1280, 160, 70, 30); boya(ctx, '#ffffff', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(120, 1310, 380, 170, 40); boya(ctx, '#d0708a', KONTUR, 6);
  for (const x of [-20, 470]) tup(ctx, [[x, 1470], [x, KST.zemin]], 14, '#6a4a30');
  // komodin + lamba
  ctx.beginPath(); ctx.rect(-300, 1380, 160, 220); boya(ctx, '#a87048', KONTUR, 6);
  tup(ctx, [[-220, 1380], [-220, 1290]], 8, '#6a5a4a'); ctx.beginPath(); ctx.moveTo(-270, 1300); ctx.lineTo(-170, 1300); ctx.lineTo(-195, 1230); ctx.lineTo(-245, 1230); ctx.closePath(); boya(ctx, '#f6dc9a', KONTUR, 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(-220, 1280, 10, -220, 1280, 360); lg.addColorStop(0, 'rgba(255,200,120,0.25)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = lg; ctx.fillRect(-620, 900, 800, 760); ctx.restore();
  // sağ oda: oturma odası (yeşil duvar), televizyon, berjer
  ctx.fillStyle = '#9ab89a'; ctx.fillRect(KST.duvar, KST.tavan, KST.sag - KST.duvar, KST.zemin - KST.tavan);
  ctx.beginPath(); ctx.rect(1420, 1260, 240, 340); boya(ctx, '#6a4a30', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(1360, 960, 360, 240, 12); boya(ctx, '#2a2a30', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.rect(1378, 978, 324, 204); ctx.clip(); ctx.fillStyle = '#6aa0d8'; ctx.fillRect(1378, 978, 324, 204);
  // ekranda futbol sahası (genel, yazısız)
  ctx.fillStyle = '#4a9a4a'; ctx.fillRect(1378, 1080, 324, 102); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1540, 1080); ctx.lineTo(1540, 1182); ctx.stroke();
  daire(ctx, 1450 + 60 * Math.sin(t * 0.9), 1130, 8, '#ffffff', 2);
  ctx.restore();
  tup(ctx, [[1540, 1200], [1540, 1260]], 16, '#2a2a30');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const tg = ctx.createRadialGradient(1540, 1080, 30, 1540, 1080, 560); tg.addColorStop(0, 'rgba(140,190,255,0.25)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = tg; ctx.fillRect(KST.duvar, KST.tavan, KST.sag - KST.duvar, KST.zemin - KST.tavan); ctx.restore();
  ctx.beginPath(); ctx.roundRect(700, 1000, 380, 340, 50); boya(ctx, '#a86a4a', KONTUR, 7);
  // ara duvar + kapılar (ikisi de kapalı)
  ctx.beginPath(); ctx.rect(KST.duvar - 24, KST.tavan, 48, KST.zemin - KST.tavan); boya(ctx, '#e8d8c0', KONTUR, 6);
  // zemin
  ctx.fillStyle = '#7a5a40'; ctx.fillRect(KST.sol - 80, KST.zemin, KST.sag - KST.sol + 160, 80);
  ctx.beginPath(); ctx.rect(KST.sol - 80, KST.zemin, KST.sag - KST.sol + 160, 80); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.rect(KST.sol, KST.tavan, KST.sag - KST.sol, KST.zemin - KST.tavan); boya(ctx, null, KONTUR, 8);
  ctx.fillStyle = '#4a3a2a'; ctx.fillRect(-1400, KST.zemin + 80, W + 2800, 2400);
  // gece loşluğu
  ctx.fillStyle = 'rgba(20,24,60,0.2)'; ctx.fillRect(KST.sol, KST.tavan, KST.sag - KST.sol, KST.zemin - KST.tavan);
}
function berjerOn(ctx) {
  ctx.beginPath(); ctx.roundRect(690, 1320, 400, 150, 36); boya(ctx, '#b87a5a', KONTUR, 7);
  for (const x of [660, 1020]) { ctx.beginPath(); ctx.roundRect(x, 1180, 90, 320, 36); boya(ctx, '#985a3a', KONTUR, 7); }
  for (const x of [720, 1060]) tup(ctx, [[x, 1490], [x, KST.zemin]], 14, '#5a3a28');
}

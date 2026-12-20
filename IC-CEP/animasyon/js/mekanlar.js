// İÇ CEP — izometrik kafe, banka şubesi (dış/iç), yol ve tır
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
// ---------------------------------------------------------------- kafe (anlatıcının oturduğu yer): gece, sıcak ışıklar
function izoKafe(ctx, t) {
  ctx.fillStyle = '#1e1a2e'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, 540, 420, 1200, 1200, 1100, '#c8b8a0', '#bcac94', '#7a5e4a', '#e8dcc8', 120);
  izoDuvarSag(ctx, 540, 420, 160, 260, 860, 640, '#262c46');                       // büyük cam: gece
  for (const [X, Z] of [[300, 700], [600, 600], [880, 760]]) {
    const [x, y] = izo(540, 420, X, 0, Z); const g = ctx.createRadialGradient(x, y, 4, x, y, 110);
    g.addColorStop(0, 'rgba(255,200,96,0.55)'); g.addColorStop(1, 'rgba(255,200,96,0)'); ctx.fillStyle = g; ctx.fillRect(x - 110, y - 110, 220, 220); daire(ctx, x, y, 20, '#ffc860', 4);
  }
  izoDuvarSol(ctx, 540, 420, 320, 460, 280, 220, '#a8784a');                        // tablo
  izoDuvarSol(ctx, 540, 420, 350, 490, 220, 160, '#5a8a6a');
  izoKutu(ctx, 540, 420, 140, 700, 0, 220, 220, 240, '#e0d0b8', '#c0b098', '#d0c0a8');  // arka masa
  izoKutu(ctx, 540, 420, 780, 140, 0, 200, 200, 240, '#e0d0b8', '#c0b098', '#d0c0a8');
}
function kafeSandalye(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-230, -540, 460, 540, 60); boya(ctx, '#7ad0d0', KONTUR, 7);
  for (const sx of [-200, 200]) { ctx.beginPath(); ctx.rect(sx - 11, 30, 22, 230); boya(ctx, '#2a2a30', KONTUR, 5); }
  ctx.beginPath(); ctx.roundRect(-180, -24, 360, 64, 22); boya(ctx, '#5ab8b8', KONTUR, 7);
  ctx.restore();
}
// ---------------------------------------------------------------- banka şubesi (dış): markasız tabela "BANKA / SANAYİ ŞUBESİ"
function yuzYazi(ctx, x0, y0, X, Y, Z, metin, boyut, renk, eksen = 'X') {   // izometrik yüzeye yazı (X ekseni boyunca sol yüz)
  const [x, y] = izo(x0, y0, X, Y, Z); ctx.save();
  if (eksen === 'X') ctx.transform(IZ.c, IZ.s, 0, 1, x, y); else ctx.transform(IZ.c, -IZ.s, 0, 1, x, y);
  ctx.font = `700 ${boyut}px ${PF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = renk; ctx.fillText(metin, 0, 0); ctx.restore();
}
function izoBankaDis(ctx, t) {
  ctx.fillStyle = '#8fc8f0'; ctx.fillRect(-900, -900, W + 1800, 3200);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = '#ffffff'; const x = ((t * 30 + k * 420) % 1500) - 300; ctx.fillRect(x, 140 + k * 90, 180, 36); ctx.fillRect(x + 36, 104 + k * 90, 100, 36); }
  izoOda(ctx, 540, 640, 1300, 1300, 0, '#b8b0a4', '#aaa296', '#000', '#000', 130);
  izoKutu(ctx, 540, 640, 80, 80, 0, 900, 420, 820, '#9a9488', '#e8e2d4', '#d4cebe');      // bina
  // pencereler (sol yüz, X boyunca)
  const pen = (X, Z, w, h, r) => { const P = (a, b) => izo(540, 640, X + a, 500, Z + b); ctx.beginPath(); [P(0, 0), P(w, 0), P(w, h), P(0, h)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, r, KONTUR, 6); };
  for (let k = 0; k < 3; k++) pen(140 + k * 260, 520, 180, 200, '#a8d8f0');
  pen(140, 40, 200, 300, '#a8d8f0'); pen(640, 40, 200, 300, '#a8d8f0');
  pen(390, 0, 190, 330, '#5a6a7a');                                                       // kapı
  pen(130, 380, 720, 110, '#2e6ab0');                                                     // tabela
  yuzYazi(ctx, 540, 640, 490, 500, 435, 'BANKA', 76, '#ffffff');
  yuzYazi(ctx, 540, 640, 490, 500, 470 - 92, '', 1, '#fff');
  // tabela altı: şube adı
  pen(300, 345, 380, 34, '#f4e6a0'); yuzYazi(ctx, 540, 640, 490, 500, 362, 'SANAYİ ŞUBESİ', 26, '#2a2440');
}
// ---------------------------------------------------------------- banka (iç): banko, bilgisayar, sıra numaratörü, duvar saati
const BX = 540, BY = 560;
const KAT = (X, Y) => izo(BX, BY, X, Y, 0);
function izoBanka(ctx, t, saatHiz = 0) {
  ctx.fillStyle = '#20223a'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, BX, BY, 1100, 1100, 900, '#d8d4cc', '#cac6be', '#b8cce0', '#d4e2ee', 110);
  izoDuvarSol(ctx, BX, BY, 120, 520, 300, 150, '#1e2232');                                 // numaratör
  yuzYazi(ctx, BX, BY, 0, 270, 595, 'A-042', 64, '#ff5a4a', 'Y');
  izoDuvarSag(ctx, BX, BY, 560, 420, 320, 260, '#f0c860');                                // afiş: para kesesi
  { const [x, y] = izo(BX, BY, 720, 0, 550); daire(ctx, x, y, 64, '#f6dc80', 6); yuzYazi(ctx, BX, BY, 720, 0, 550, 'TL', 54, '#a8741a', 'X'); }
  // duvar saati
  { const [x, y] = izo(BX, BY, 300, 0, 700); ctx.beginPath(); ctx.ellipse(x, y, 66, 76, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 7);
    const a1 = t * (0.4 + saatHiz * 6), a2 = t * (0.05 + saatHiz * 0.6); ctx.strokeStyle = KONTUR; ctx.lineCap = 'round';
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50 * Math.sin(a1), y - 56 * Math.cos(a1)); ctx.stroke();
    ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 32 * Math.sin(a2), y - 36 * Math.cos(a2)); ctx.stroke(); }
  // saksı bitki
  izoKutu(ctx, BX, BY, 980, 120, 0, 90, 90, 110, '#c86a3a', '#a85a30', '#b86234');
  { const [x, y] = izo(BX, BY, 1025, 165, 110); for (const [dx, dy, r] of [[0, -70, 56], [-46, -30, 40], [46, -30, 40]]) daire(ctx, x + dx, y + dy, r, '#5aa04a', 6); }
}
function bankoOn(ctx) {
  izoKutu(ctx, BX, BY, 200, 380, 0, 650, 120, 330, '#e8e4dc', '#3e5c8e', '#2e4a7a');
  izoKutu(ctx, BX, BY, 200, 380, 330, 650, 120, 18, '#f4f0e8', '#d8d4cc', '#e0dcd4');
  izoKutu(ctx, BX, BY, 640, 390, 348, 110, 22, 130, '#3a3a44', '#2a2a32', '#4a4a54');      // monitör (arkası)
}
// ---------------------------------------------------------------- yol + tır (markasız)
function izoYol(ctx, t, titre = 0) {
  ctx.fillStyle = '#9ad0f4'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, 540, 520, 1400, 1400, 0, '#8ac06a', '#80b862', '#000', '#000', 140);
  { const P = (X, Y) => izo(540, 520, X, Y, 0); ctx.beginPath(); [P(0, 160), P(1400, 160), P(1400, 520), P(0, 520)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#5a5a66', KONTUR, 6);
    for (let k = 0; k < 7; k++) { const a = P(60 + k * 200, 335), b = P(160 + k * 200, 335); ctx.strokeStyle = '#f4f0e0'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
  const dy = titre * Math.sin(t * 60) * 3;
  ctx.save(); ctx.translate(0, dy);
  izoKutu(ctx, 540, 520, 250, 200, 40, 620, 260, 330, '#f4f4f8', '#d8dce4', '#e6e8ee');      // dorse
  izoKutu(ctx, 540, 520, 870, 200, 40, 220, 260, 280, '#d84a3a', '#b83a2e', '#c84234');      // kabin
  { const P = (a, b) => izo(540, 520, 1090, 200 + a, 40 + b); ctx.beginPath(); [P(30, 150), P(230, 150), P(230, 250), P(30, 250)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#a8d8f0', KONTUR, 6); }
  for (const X of [330, 560, 760, 990]) { const [x, y] = izo(540, 520, X, 460, 40); ctx.beginPath(); ctx.ellipse(x, y, 52, 58, 0, 0, Math.PI * 2); boya(ctx, '#2a2a30', KONTUR, 6); daire(ctx, x, y, 20, '#a8a8b0', 4); }
  ctx.restore();
}

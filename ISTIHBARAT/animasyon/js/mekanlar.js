// İSTİHBARAT — mekânlar: stand-up sahnesi, mahalle, gece yolu, otobüs (dış/iç), şoför yeri, ön cam.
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
// ---------------------------------------------------------------- mahalle: bakkal önü (gündüz)
const MAH = { zemin: 1560 };
function mahalle(ctx, t) {
  const g = ctx.createLinearGradient(0, -500, 0, 500); g.addColorStop(0, '#9cc6e4'); g.addColorStop(1, '#dcecf2');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1300);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x0, y] of [[-120, 120], [640, 40]]) { const x = x0 + t * 4; for (const [dx, dy, r] of [[0, 0, 50], [52, -16, 60], [112, 0, 46]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill(); } }
  // bina cephesi
  ctx.beginPath(); ctx.rect(-700, 260, W + 1400, MAH.zemin - 260); boya(ctx, '#efe0c4', KONTUR, 7);
  for (const x of [-260, 120, 500, 880]) { ctx.beginPath(); ctx.roundRect(x, 330, 200, 230, 10); boya(ctx, '#cfe4ee', KONTUR, 6); ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 100, 330); ctx.lineTo(x + 100, 560); ctx.stroke(); ctx.fillStyle = '#b8805a'; ctx.fillRect(x - 14, 556, 228, 18); }
  // bakkal: tente + vitrin + kapı (sol), yazısız
  ctx.beginPath(); ctx.rect(-500, 760, 980, MAH.zemin - 760); boya(ctx, '#c8b496', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-440, 860, 560, 520); boya(ctx, '#d6eaf0', KONTUR, 6);
  for (const y of [1000, 1140, 1280]) { ctx.fillStyle = '#a07a54'; ctx.fillRect(-440, y, 560, 14); }
  const urun = ['#e5383b', '#f2c14e', '#5fb84a', '#3e7ab0', '#f6a623', '#d9393f'];
  for (let k = 0; k < 18; k++) { const sx = -420 + (k % 6) * 90, sy = [1000, 1140, 1280][Math.floor(k / 6)]; ctx.beginPath(); ctx.roundRect(sx, sy - 70, 60, 70, 8); boya(ctx, urun[(k * 5) % 6], rgba(KONTUR, 0.7), 4); }
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(-380, 1380); ctx.lineTo(-200, 860); ctx.lineTo(-140, 860); ctx.lineTo(-320, 1380); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.rect(170, 880, 250, MAH.zemin - 880); boya(ctx, '#8a5a3a', KONTUR, 6); daire(ctx, 390, 1240, 12, '#f2c14e', 4);
  for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-520 + k * 112, 720); ctx.lineTo(-408 + k * 112, 720); ctx.lineTo(-408 + k * 112, 840); ctx.quadraticCurveTo(-464 + k * 112, 880, -520 + k * 112, 840); ctx.closePath(); boya(ctx, k % 2 ? '#f4ece0' : '#c0505a', KONTUR, 5); }
  // sağda saksı
  ctx.beginPath(); ctx.moveTo(880, MAH.zemin); ctx.lineTo(860, MAH.zemin - 150); ctx.lineTo(1000, MAH.zemin - 150); ctx.lineTo(980, MAH.zemin); ctx.closePath(); boya(ctx, '#c86a4a', KONTUR, 5);
  daireKumesi(ctx, [[930, MAH.zemin - 240, 80], [870, MAH.zemin - 200, 56], [990, MAH.zemin - 200, 56]], '#6aa056', 5);
  // kaldırım + yol
  ctx.fillStyle = '#d6cec2'; ctx.fillRect(-700, MAH.zemin, W + 1400, 220);
  ctx.strokeStyle = rgba(KONTUR, 0.2); ctx.lineWidth = 4; for (let x = -660; x < W + 700; x += 160) { ctx.beginPath(); ctx.moveTo(x, MAH.zemin); ctx.lineTo(x - 40, MAH.zemin + 220); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, MAH.zemin); ctx.lineTo(W + 700, MAH.zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#b8b0a4'; ctx.fillRect(-700, MAH.zemin + 220, W + 1400, 26);
  ctx.fillStyle = '#6a6e76'; ctx.fillRect(-700, MAH.zemin + 246, W + 1400, 1200);
}

// ---------------------------------------------------------------- gece dışarısı: gökyüzü, tepeler, yol (eğimli olabilir), direkler
// akis: yol boyunca kat edilen mesafe (px); otobüs sabit kalır, dünya kayar
const YOLG = { y: 1300, kalin: 230 };
function geceDis(ctx, t, aci = 0, akis = 0) {
  gokyuzu(ctx, 1150, 0, t, 7);
  hilal(ctx, 860, 300, 70, 1);
  // uzak tepeler (yavaş kayar)
  for (const [renk, y0, gen, hiz, tohum] of [['#2a3460', 980, 260, 0.08, 1], ['#222a4e', 1080, 200, 0.2, 2]]) {
    ctx.fillStyle = renk; ctx.beginPath(); ctx.moveTo(-700, 2000);
    for (let x = -700; x <= W + 700; x += 40) { const u = (x + akis * hiz) / gen; ctx.lineTo(x, y0 - 90 * (0.5 + 0.5 * gurultu1(u, tohum))); }
    ctx.lineTo(W + 700, 2000); ctx.closePath(); ctx.fill();
  }
  ctx.save(); ctx.translate(540, YOLG.y); ctx.rotate(derece(aci));
  ctx.fillStyle = '#1a2036'; ctx.fillRect(-1600, -10, 3200, 1600);
  // yol kenarı direkleri (bariyer)
  for (let k = -8; k <= 8; k++) {
    const x = ((k * 260 - akis) % 3640 + 3640) % 3640 - 1820;
    tup(ctx, [[x, -10], [x, -80]], 12, '#8a92a6', false);
  }
  ctx.fillStyle = '#9aa2b4'; ctx.fillRect(-1600, -86, 3200, 14);
  // asfalt
  ctx.fillStyle = '#3a3e4c'; ctx.fillRect(-1600, 0, 3200, YOLG.kalin);
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(-1600, 0, 3200, 30);
  ctx.fillStyle = '#e8dcb4';
  for (let k = -12; k <= 12; k++) { const x = ((k * 220 - akis) % 5280 + 5280) % 5280 - 2640; ctx.fillRect(x, YOLG.kalin * 0.55, 120, 12); }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-1600, 0); ctx.lineTo(1600, 0); ctx.stroke();
  ctx.restore();
}
// yol üstündeki bir noktanın dünya konumu (d: yol boyunca, merkezden)
const yolNokta = (aci, d, yuk = 0) => [540 + d * Math.cos(derece(aci)) + yuk * Math.sin(derece(aci)), YOLG.y + d * Math.sin(derece(aci)) - yuk * Math.cos(derece(aci))];

// yol tabelası (direkli): yeşil otoyol / mavi şehir girişi; yazı yer adı
function yolTabela(ctx, x, y, metin, renk, s = 1, ok = false) {
  if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tup(ctx, [[0, 0], [0, -330]], 18, '#9aa2b4');
  ctx.font = `800 64px ${YAZI_TIPI}`; const w = ctx.measureText(metin).width * 1.12 + (ok ? 190 : 100);
  ctx.beginPath(); ctx.roundRect(-w / 2, -470, w, 150, 18); boya(ctx, renk, KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-w / 2 + 12, -458, w - 24, 126, 12); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
  yaziKonturlu(ctx, metin, ok ? -50 : 0, -392, 64, '#ffffff', 0);
  if (ok) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(w / 2 - 90, -420); ctx.lineTo(w / 2 - 40, -395); ctx.lineTo(w / 2 - 90, -370); ctx.closePath(); ctx.fill(); ctx.fillRect(w / 2 - 130, -402, 44, 14); }
  ctx.restore();
}

// ---------------------------------------------------------------- şehirlerarası otobüs (yandan, sağa bakar, logosuz)
// (x, y) = tekerlerin yere değdiği orta nokta; aci: yol eğimi; fren: arka stop lambası parlaklığı
function otobus(ctx, x, y, s, aci, t, fren = 0, tekerDon = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(s, s);
  // far ışığı (yumuşak koni)
  const fg = ctx.createLinearGradient(500, 0, 1000, 0); fg.addColorStop(0, 'rgba(255,236,170,0.35)'); fg.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(500, -100); ctx.lineTo(1000, -170); ctx.lineTo(1000, 20); ctx.lineTo(500, -60); ctx.closePath(); ctx.fill();
  // gövde
  ctx.beginPath(); ctx.moveTo(-500, -40); ctx.lineTo(-500, -380); ctx.quadraticCurveTo(-498, -410, -460, -412); ctx.lineTo(440, -412);
  ctx.quadraticCurveTo(500, -410, 508, -330); ctx.lineTo(516, -70); ctx.quadraticCurveTo(516, -40, 490, -40); ctx.closePath();
  boya(ctx, '#eef0f2', KONTUR, 8);
  ctx.fillStyle = '#d4d8de'; ctx.fillRect(-496, -130, 1006, 86);
  // şerit (logosuz)
  ctx.fillStyle = '#2f8f9a'; ctx.beginPath(); ctx.moveTo(-498, -190); ctx.lineTo(300, -190); ctx.quadraticCurveTo(380, -190, 420, -150); ctx.lineTo(-498, -150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2a623'; ctx.fillRect(-498, -146, 900, 10);
  // yan camlar (gece, loş sarı) + içeride uyuyan yolcu siluetleri
  for (let k = 0; k < 7; k++) {
    const x0 = -470 + k * 118;
    ctx.beginPath(); ctx.roundRect(x0, -370, 104, 150, 12); boya(ctx, '#f2d49a', KONTUR, 5);
    ctx.fillStyle = 'rgba(70,60,70,0.55)'; ctx.beginPath(); ctx.arc(x0 + 52 + (k % 2 ? 10 : -6), -262, 26, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x0 + 18, -240, 70, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(x0 + 14, -230); ctx.lineTo(x0 + 50, -362); ctx.lineTo(x0 + 70, -362); ctx.lineTo(x0 + 34, -230); ctx.closePath(); ctx.fill();
  }
  // ön cam + kapı
  ctx.beginPath(); ctx.moveTo(380, -370); ctx.lineTo(452, -370); ctx.quadraticCurveTo(494, -366, 500, -300); ctx.lineTo(506, -210); ctx.lineTo(380, -210); ctx.closePath(); boya(ctx, '#bcd6e6', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(390, -200, 90, 150, 8); boya(ctx, '#c8dce8', KONTUR, 5);
  ctx.strokeStyle = rgba(KONTUR, 0.6); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(435, -200); ctx.lineTo(435, -50); ctx.stroke();
  // farlar / stop
  ctx.beginPath(); ctx.roundRect(494, -110, 24, 40, 8); boya(ctx, '#fff3c4', KONTUR, 4);
  ctx.beginPath(); ctx.roundRect(-506, -120, 22, 60, 8); boya(ctx, renkKar('#9a2a2e', '#ff4a4a', fren), KONTUR, 4);
  if (fren > 0.01) { const sg = ctx.createRadialGradient(-500, -90, 4, -500, -90, 130); sg.addColorStop(0, `rgba(255,70,70,${0.55 * fren})`); sg.addColorStop(1, 'rgba(255,70,70,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(-500, -90, 130, 0, Math.PI * 2); ctx.fill(); }
  // tekerlekler
  for (const k of [-330, 320]) {
    ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.arc(k, -56, 74, Math.PI, 0); ctx.fill();
    daire(ctx, k, -56, 58, '#2e2e34', 7); daire(ctx, k, -56, 26, '#c9ccd2', 5);
    ctx.save(); ctx.translate(k, -56); ctx.rotate(tekerDon); ctx.strokeStyle = '#8a8e96'; ctx.lineWidth = 5;
    for (let j = 0; j < 3; j++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, 22); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- otobüs içi: öne bakan kameradan arkaya doğru koridor (gece, loş)
const OTB = { vx: 540, vy: 900, sol: -320, sag: 1400, tavan: 160, taban: 1780, f: 0.22 };
const otbP = (X, Y, f) => [OTB.vx + (X - OTB.vx) * f, OTB.vy + (Y - OTB.vy) * f];
function otobusIc(ctx, t, isik = 1) {
  const { sol, sag, tavan, taban, f } = OTB;
  const q = (pts) => { ctx.beginPath(); pts.forEach(([X, Y, ff], i) => { const [x, y] = otbP(X, Y, ff); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); };
  ctx.fillStyle = '#cbbfa8'; ctx.fillRect(-700, -700, W + 1400, 3200);
  // arka duvar
  q([[sol, tavan, f], [sag, tavan, f], [sag, taban, f], [sol, taban, f]]); boya(ctx, '#bfb29a', KONTUR, 4);
  q([[sol + 500, 420, f], [sag - 500, 420, f], [sag - 500, 900, f], [sol + 500, 900, f]]); boya(ctx, '#2a3458', KONTUR, 3);
  // tavan + ışık şeridi
  q([[sol, tavan, 1], [sag, tavan, 1], [sag, tavan, f], [sol, tavan, f]]); boya(ctx, '#e9dfcc', null, 0);
  ctx.strokeStyle = 'rgba(140,190,255,0.55)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(...otbP(540, tavan + 8, 1)); ctx.lineTo(...otbP(540, tavan + 8, f)); ctx.stroke();
  // yan duvarlar
  for (const X of [sol, sag]) { q([[X, tavan, 1], [X, tavan, f], [X, taban, f], [X, taban, 1]]); boya(ctx, '#d8cbb2', null, 0); }
  // bagaj rafları
  for (const X of [sol, sag]) { q([[X, 400, 1], [X, 400, f], [X, 450, f], [X, 450, 1]]); boya(ctx, '#a8987e', null, 0); }
  // pencereler (gece): derinlik boyunca
  const camF = [0.92, 0.7, 0.55, 0.45, 0.375, 0.32, 0.275, 0.24];
  for (const X of [sol, sag]) for (let k = 0; k + 1 < camF.length; k++) {
    const f1 = camF[k] - 0.012, f2 = camF[k + 1] + 0.012;
    q([[X, 520, f1], [X, 520, f2], [X, 1010, f2], [X, 1010, f1]]); boya(ctx, '#232c4c', KONTUR, 3);
    const [lx, ly] = otbP(X, 640, (f1 + f2) / 2), u = (t * 0.25 + k * 0.37) % 1;
    ctx.fillStyle = `rgba(255,214,140,${0.25 * Math.sin(u * Math.PI)})`; ctx.beginPath(); ctx.arc(lx, ly + 20 * (f1 + f2), 22 * (f1 + f2), 0, Math.PI * 2); ctx.fill();
  }
  // zemin + koridor halısı
  q([[sol, taban, 1], [sag, taban, 1], [sag, taban, f], [sol, taban, f]]); boya(ctx, '#55505a', KONTUR, 5);
  q([[430, taban, 1], [650, taban, 1], [650, taban, f], [430, taban, f]]); boya(ctx, '#8a4048', null, 0);
  // arka sıralar: koltuk sırtları + uyuyan yolcu siluetleri (uzaktan yakına)
  const sira = [0.3, 0.36, 0.43, 0.52, 0.63];
  const sacR = ['#3a302a', '#5a4434', '#2a2420', '#7a7470', '#4a3424'];
  sira.forEach((ff, k) => {
    for (const [X, kisiVar] of [[-60, k % 2 === 0], [230, k !== 1], [900, k !== 3], [1180, true]]) {
      if (X === 1180) continue;
      const [x, y] = otbP(X, 980, ff), w = 250 * ff, h = 520 * ff;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h, 30 * ff); boya(ctx, '#3e6a8a', KONTUR, 4);
      if (kisiVar) {
        const r = 62 * ff;
        ctx.beginPath(); ctx.roundRect(x - 95 * ff, y + 110 * ff, 190 * ff, 220 * ff, 60 * ff); boya(ctx, ['#7a6a5a', '#5a6e8a', '#8a5a5a', '#6a7a5a'][(k + X) & 3], KONTUR, 3);
        daire(ctx, x + (k % 2 ? 6 : -6) * ff, y + 40 * ff, r, '#d8a888', 3);
        ctx.fillStyle = sacR[(k * 3 + X) % 5]; ctx.beginPath(); ctx.arc(x + (k % 2 ? 6 : -6) * ff, y + 40 * ff, r, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
        ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(x + sg * 22 * ff, y + 46 * ff, 9 * ff, 0.2, Math.PI - 0.2); ctx.stroke(); }
      }
      ctx.beginPath(); ctx.roundRect(x - w / 2 + 10 * ff, y - 40 * ff, w - 20 * ff, 70 * ff, 12 * ff); boya(ctx, '#f2f0ea', KONTUR, 3);
    }
  });
  // gece loşluğu
  ctx.fillStyle = `rgba(30,36,70,${0.18 * isik})`; ctx.fillRect(-700, -700, W + 1400, 3200);
}
// ön sıra koltuk (büyük): arka (kişiden önce) + kolçak (kişiden sonra)
const KLT = { oturak: 1400 };
function koltukArka(ctx, x, no) {
  ctx.beginPath(); ctx.roundRect(x - 140, 960, 280, 560, 50); boya(ctx, '#3e6a8a', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.roundRect(x - 110, 990, 220, 480, 40); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x - 120, 930, 240, 110, 18); boya(ctx, '#f4f2ec', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x - 150, KLT.oturak - 30, 300, 110, 30); boya(ctx, '#4a7a9a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x - 130, KLT.oturak + 80, 260, 200); boya(ctx, '#2e5a7a', KONTUR, 6);
  if (no) { ctx.beginPath(); ctx.roundRect(x - 40, 650, 80, 64, 14); boya(ctx, '#2a2a30', KONTUR, 5); yaziKonturlu(ctx, String(no), x, 684, 46, '#f2c14e', 0); }
}
function koltukOn(ctx, x) {
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + sg * 150 - 22, KLT.oturak - 90, 44, 150, 16); boya(ctx, '#2e5a7a', KONTUR, 6); }
}
// şoför köşesi: direksiyon (kişiden sonra), gösterge paneli, takograf, vites kolu
const SFR = { x: 780, oturak: 1420 };
function soforKoltuk(ctx) {
  const x = SFR.x;
  ctx.beginPath(); ctx.roundRect(x - 170, 880, 340, 680, 60); boya(ctx, '#2e3440', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x - 120, 860, 240, 140, 40); boya(ctx, '#3a424e', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x - 170, SFR.oturak - 30, 340, 110, 30); boya(ctx, '#3a424e', KONTUR, 7);
}
function soforOn(ctx, t, direksiyonAci = 0) {
  // gösterge paneli (alt, sağ)
  ctx.beginPath(); ctx.moveTo(400, 2600); ctx.lineTo(400, 1660); ctx.quadraticCurveTo(400, 1600, 470, 1600); ctx.lineTo(W + 700, 1600); ctx.lineTo(W + 700, 2600); ctx.closePath(); boya(ctx, '#24262e', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(410, 1612, W + 300, 26);
  // direksiyon (önden, yassı)
  ctx.save(); ctx.translate(SFR.x, 1330); ctx.rotate(direksiyonAci);
  ctx.beginPath(); ctx.ellipse(0, 0, 190, 78, 0, 0, Math.PI * 2); ctx.strokeStyle = KONTUR; ctx.lineWidth = 40; ctx.stroke(); ctx.strokeStyle = '#3a3a42'; ctx.lineWidth = 26; ctx.stroke();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 78); ctx.stroke(); ctx.strokeStyle = '#3a3a42'; ctx.lineWidth = 12; ctx.stroke();
  daire(ctx, 0, 10, 34, '#4a4a52', 6);
  ctx.restore();
  tup(ctx, [[SFR.x, 1350], [SFR.x + 20, 1600]], 40, '#2a2a30');
}
function takograf(ctx, x, y, t, kartDurum = 1) {      // kartDurum: 0 = boş yuva, 1 = kart takılı
  ctx.beginPath(); ctx.roundRect(x - 120, y - 60, 240, 120, 14); boya(ctx, '#3a3e48', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x - 100, y - 44, 120, 44, 6); boya(ctx, '#0e1a14', KONTUR, 4);
  ctx.fillStyle = '#7ef0a8'; ctx.font = `800 28px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(kartDurum > 0.5 ? '01:28' : '--:--', x - 40, y - 21);
  for (const k of [0, 1]) daire(ctx, x + 50 + k * 40, y - 22, 12, '#8a8e98', 4);
  ctx.beginPath(); ctx.roundRect(x - 100, y + 16, 200, 16, 6); boya(ctx, '#14161c', KONTUR, 3);
  if (kartDurum > 0.01) { ctx.save(); ctx.beginPath(); ctx.rect(x - 140, y - 200, 280, 224); ctx.clip(); ctx.beginPath(); ctx.roundRect(x - 60, y + 24 - 90 * kartDurum, 120, 90, 8); boya(ctx, '#6fa8dc', KONTUR, 4); ctx.restore(); }
}
function vitesKolu(ctx, x, y) {
  tup(ctx, [[x + 30, y + 220], [x, y]], 18, '#3a3a42');
  daire(ctx, x, y, 30, '#2a2a30', 6);
  ctx.beginPath(); ctx.ellipse(x + 30, y + 230, 70, 22, 0, 0, Math.PI * 2); boya(ctx, '#2a2a30', KONTUR, 5);
}
// ön kapı + tutunma direği (sol ön)
function onKapi(ctx) {
  ctx.beginPath(); ctx.rect(-300, 300, 560, 1480); boya(ctx, '#3a3e48', KONTUR, 7);
  for (const x of [-260, 10]) { ctx.beginPath(); ctx.roundRect(x, 360, 260, 1340, 20); boya(ctx, '#2a3458', KONTUR, 6); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(x + 30, 1500); ctx.lineTo(x + 150, 420); ctx.lineTo(x + 190, 420); ctx.lineTo(x + 70, 1500); ctx.closePath(); ctx.fill(); }
  tup(ctx, [[300, 200], [300, 1780]], 22, '#c9b46a');
}
// ön camdan görünüm: gece yolu, önde TIR'ın arka kapağı (yazısız), camın çerçevesi ve saçaklı perde
function onCamGorunum(ctx, t, yakin) {
  gokyuzu(ctx, 900, 0, t, 11);
  ctx.fillStyle = '#1e2438'; ctx.fillRect(-700, 880, W + 1400, 1200);
  ctx.fillStyle = '#34384a'; ctx.beginPath(); ctx.moveTo(-300, 2000); ctx.lineTo(1380, 2000); ctx.lineTo(600, 880); ctx.lineTo(480, 880); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dcb4';
  for (let k = 0; k < 6; k++) { const u = ((k / 6) + t * 0.35) % 1, y = 900 + u * u * 1100, w = 6 + u * 26, h = 30 + u * 140; ctx.fillRect(540 - w / 2, y, w, h * 0.6); }
  // TIR arka kapağı
  const s = kar(0.62, 1.12, yakin), bx = 540, by = kar(1180, 1420, yakin), w = 760 * s, h = 820 * s;
  ctx.beginPath(); ctx.rect(bx - w / 2, by - h, w, h); boya(ctx, '#c8ccd2', KONTUR, 8);
  ctx.strokeStyle = rgba(KONTUR, 0.7); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx, by - h); ctx.lineTo(bx, by); ctx.stroke();
  for (const sg of [-1, 1]) for (const dx of [0.18, 0.38]) tup(ctx, [[bx + sg * dx * w, by - h + 30 * s], [bx + sg * dx * w, by - 20 * s]], 14 * s, '#9aa0a8');
  for (let k = 0; k < 10; k++) { ctx.fillStyle = k % 2 ? '#ffffff' : '#e5383b'; ctx.fillRect(bx - w / 2 + k * w / 10, by + 4, w / 10, 26 * s); }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.strokeRect(bx - w / 2, by + 4, w, 26 * s);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.roundRect(bx + sg * (w / 2 - 70 * s) - 40 * s, by + 40 * s, 80 * s, 46 * s, 10 * s); boya(ctx, '#ff5a4a', KONTUR, 5); const lg = ctx.createRadialGradient(bx + sg * (w / 2 - 70 * s), by + 62 * s, 4, bx + sg * (w / 2 - 70 * s), by + 62 * s, 120 * s); lg.addColorStop(0, 'rgba(255,90,74,0.45)'); lg.addColorStop(1, 'rgba(255,90,74,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(bx + sg * (w / 2 - 70 * s), by + 62 * s, 120 * s, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.rect(bx - w * 0.36, by + 110 * s, w * 0.72, 22 * s); boya(ctx, '#5a5e66', KONTUR, 5);
  // otobüs farlarının vurduğu sıcak ışık
  const fg = ctx.createRadialGradient(540, by - h * 0.3, 40, 540, by - h * 0.3, w * 0.8); fg.addColorStop(0, 'rgba(255,236,170,0.28)'); fg.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = fg; ctx.fillRect(-700, -700, W + 1400, 3200);
  // cam çerçevesi, saçaklı perde, gösterge paneli
  ctx.fillStyle = '#1a1c24';
  ctx.beginPath(); ctx.rect(-700, -700, W + 1400, 820); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-700, 0); ctx.lineTo(40, 0); ctx.lineTo(80, 1700); ctx.lineTo(-700, 1700); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W + 700, 0); ctx.lineTo(1040, 0); ctx.lineTo(1000, 1700); ctx.lineTo(W + 700, 1700); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.rect(-700, 100, W + 1400, 90); boya(ctx, '#8a2e3a', KONTUR, 6);
  for (let x = -40; x < W + 60; x += 46) { ctx.beginPath(); ctx.moveTo(x, 190); ctx.lineTo(x + 23, 240); ctx.lineTo(x + 46, 190); ctx.closePath(); boya(ctx, '#a63e4a', KONTUR, 4); daire(ctx, x + 23, 250, 9, '#f2c14e', 3); }
  ctx.beginPath(); ctx.moveTo(-700, 1640); ctx.quadraticCurveTo(540, 1580, W + 700, 1640); ctx.lineTo(W + 700, 2600); ctx.lineTo(-700, 2600); ctx.closePath(); boya(ctx, '#24262e', KONTUR, 7);
  tup(ctx, [[220, 1600], [640, 1540]], 12, '#14161c');
}

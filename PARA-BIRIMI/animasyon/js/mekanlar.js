// PARA BİRİMİ — salon, mutfak, mağaza kasası, ev kapısı (izometrik)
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
// ---------------------------------------------------------------- salon: halı, pencere, saksı, büyük kanepe (önden)
const OX = 540, OY = 520;
function izoSalon(ctx, t) {
  ctx.fillStyle = '#2a2440'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, OX, OY, 1800, 1800, 1000, '#c89a6a', '#bc8e5e', '#e8d8b0', '#f0e2c0', 120);
  izoDuvarSag(ctx, OX, OY, 360, 380, 380, 360, '#a8d8f0');                    // pencere
  izoDuvarSol(ctx, OX, OY, 300, 520, 260, 200, '#7a9a6a');                    // tablo
  // halı
  const P = (a, b) => izo(OX, OY, a, b); ctx.beginPath(); [P(250, 350), P(950, 350), P(950, 1000), P(250, 1000)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#b84a3a', KONTUR, 6);
  ctx.beginPath(); [P(330, 430), P(870, 430), P(870, 920), P(330, 920)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#e8c060', KONTUR, 5);
  // saksı
  izoKutu(ctx, OX, OY, 1020, 120, 0, 110, 110, 120, '#c86a4a', '#a8543a', '#b85e42');
  { const [x, y] = izo(OX, OY, 1075, 175, 120); for (const [dx, dy, r] of [[0, -90, 70], [-50, -40, 50], [50, -40, 50]]) daire(ctx, x + dx, y + dy, r, '#5a9a4a', 6); }
}
function kanepeArka(ctx, x, y, w) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 430, w, 470, 50); boya(ctx, '#3a7a8a', KONTUR, 7);
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + k * (w / 2 - 40) - 70, y - 220, 140, 300, 40); boya(ctx, '#2e6a7a', KONTUR, 7); }
}
function kanepeOn(ctx, x, y, w) {
  ctx.beginPath(); ctx.roundRect(x - w / 2 + 60, y - 10, w - 120, 110, 28); boya(ctx, '#4a8a9a', KONTUR, 7);
  for (const sx of [x - w / 2 + 90, x + w / 2 - 110]) { ctx.beginPath(); ctx.rect(sx, y + 100, 20, 70); boya(ctx, '#2a2a30', KONTUR, 5); }
}
// ---------------------------------------------------------------- mutfak: tezgâh, dolaplar, masa üstünde yoğurma kabı
function izoMutfak(ctx, t) {
  ctx.fillStyle = '#2a2440'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, OX, OY, 1800, 1800, 1000, '#d8d0c0', '#ccc4b4', '#c8e0d0', '#d6ead8', 120);
  izoKutu(ctx, OX, OY, 60, 0, 0, 900, 200, 300, '#f0ece4', '#c8b498', '#b8a488');               // tezgâh (sağ duvar)
  for (let k = 0; k < 4; k++) izoDuvarSag(ctx, OX, OY, 90 + k * 220, 520, 190, 220, '#e8dcc4');   // üst dolaplar
  izoDuvarSag(ctx, OX, OY, 400, 340, 200, 140, '#8a9aa8');                                       // ocak üstü davlumbaz
}
// ---------------------------------------------------------------- mağaza kasası: raflar, katlı kazaklar, "KASA" tabelası
function izoMagaza(ctx, t) {
  ctx.fillStyle = '#2a2440'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, OX, OY, 1800, 1800, 1000, '#e8e4dc', '#dcd8d0', '#f0d8e0', '#f6e4ea', 120);
  for (let r = 0; r < 3; r++) { izoDuvarSol(ctx, OX, OY, 200, 260 + r * 200, 700, 24, '#a87a5a');
    for (let k = 0; k < 5; k++) izoDuvarSol(ctx, OX, OY, 230 + k * 130, 284 + r * 200, 100, 60, ['#4a7ac8', '#c84a5a', '#5aa86a', '#e8c04a', '#8a5ac8'][(k + r) % 5]); }
  izoDuvarSag(ctx, OX, OY, 300, 640, 420, 120, '#e8504a');
  yuzYazi(ctx, OX, OY, 510, 0, 700, 'KASA', 80, '#ffffff', 'X');
}
function yuzYazi(ctx, x0, y0, X, Y, Z, metin, boyut, renk, eksen = 'X') {
  const [x, y] = izo(x0, y0, X, Y, Z); ctx.save();
  if (eksen === 'X') ctx.transform(IZ.c, IZ.s, 0, 1, x, y); else ctx.transform(IZ.c, -IZ.s, 0, 1, x, y);
  ctx.font = `700 ${boyut}px ${PF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = renk; ctx.fillText(metin, 0, 0); ctx.restore();
}
// önden tezgâh (kişinin önüne çizilir)
function tezgah(ctx, x, y, w, renk = '#c8a070') {
  ctx.beginPath(); ctx.rect(x - w / 2, y, w, 420); boya(ctx, renk, KONTUR, 8);
  ctx.beginPath(); ctx.rect(x - w / 2 - 20, y - 30, w + 40, 44); boya(ctx, '#e8d8b8', KONTUR, 8);
}
// ---------------------------------------------------------------- ev kapısı (iç), dışarıda gündüz
function izoKapi(ctx, t) {
  ctx.fillStyle = '#2a2440'; ctx.fillRect(-900, -900, W + 1800, 3200);
  izoOda(ctx, OX, OY, 1800, 1800, 1000, '#b88a5a', '#ac7e4e', '#e0d4b8', '#ecdcc0', 120);
  izoDuvarSag(ctx, OX, OY, 380, 0, 380, 640, '#8a5a3a');
  izoDuvarSag(ctx, OX, OY, 410, 30, 320, 580, '#a8d8f0');
  izoDuvarSol(ctx, OX, OY, 260, 360, 220, 300, '#c8b090');                    // portmanto
}

// EVİN DENEĞİ — mekânlar: mutfak, kışın salon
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
// ---------------------------------------------------------------- mutfak (gündüz): üst dolaplar, pencere, saat, buzdolabı, tezgâh; ortada kareli örtülü masa
const DNK = { zemin: 1640, oturak: 1420, masa: 1290, x0: 150, x1: 690 };
function dnkMutfak(ctx, t) {
  ctx.fillStyle = '#f3e7cf'; ctx.fillRect(-700, -700, W + 1400, 3200);
  // tezgâh arkası fayans
  for (let y = 940; y < 1190; y += 62) for (let x = -700 + ((y / 62) % 2) * 31; x < 560; x += 62) { ctx.beginPath(); ctx.rect(x, y, 60, 60); boya(ctx, '#e6efec', rgba(KONTUR, 0.22), 2); }
  // üst dolaplar
  for (const x of [-180, 30]) { ctx.beginPath(); ctx.roundRect(x, 430, 200, 290, 10); boya(ctx, '#6e9aa8', KONTUR, 7); daire(ctx, x + (x < 0 ? 176 : 24), 690, 9, '#e8e0cc', 4); }
  // pencere
  const px = 300, py = 400, pw = 330, ph = 360;
  ctx.beginPath(); ctx.rect(px - 18, py - 18, pw + 36, ph + 36); boya(ctx, '#f8f4ea', KONTUR, 7);
  const g = ctx.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#9ed4f0'); g.addColorStop(1, '#dff1f8'); ctx.fillStyle = g; ctx.fillRect(px, py, pw, ph);
  ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip(); ctx.globalAlpha = 0.9; bulutSeritleri(ctx, t, [[px - 60, py + 90, 140], [px + 160, py + 50, 110]], '#ffffff'); ctx.restore();
  ctx.strokeStyle = '#f8f4ea'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.stroke();
  ctx.beginPath(); ctx.rect(px, py, pw, ph); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.rect(px - 50, py - 64, pw + 100, 40); boya(ctx, '#c8583e', KONTUR, 6);                    // kısa perde (pelmeli)
  // duvar saati (akrep-yelkovan yavaşça döner)
  daire(ctx, 800, 420, 62, '#ffffff', 7); daire(ctx, 800, 420, 8, KONTUR, 0);
  ctx.strokeStyle = KONTUR; ctx.lineCap = 'round'; ctx.lineWidth = 7;
  for (const [u, l] of [[t * 0.05, 30], [t * 0.6, 46]]) { ctx.beginPath(); ctx.moveTo(800, 420); ctx.lineTo(800 + Math.sin(u) * l, 420 - Math.cos(u) * l); ctx.stroke(); }
  // tezgâh (sol)
  ctx.beginPath(); ctx.rect(-700, 1190, 1240, 28); boya(ctx, '#d8d2c4', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-700, 1218, 1220, DNK.zemin - 1218); boya(ctx, '#6e9aa8', KONTUR, 7);
  for (const x of [-120, 120, 360]) { ctx.beginPath(); ctx.rect(x - 110, 1250, 220, 360); boya(ctx, null, rgba(KONTUR, 0.6), 4); }
  // kavanozlar
  for (const [x, h, r] of [[-40, 90, '#e0a040'], [40, 120, '#c0644e'], [120, 80, '#6a9a5a']]) { ctx.beginPath(); ctx.roundRect(x - 30, 1190 - h, 60, h, 10); boya(ctx, r, KONTUR, 5); ctx.beginPath(); ctx.rect(x - 32, 1190 - h - 14, 64, 16); boya(ctx, '#7a5a3a', KONTUR, 4); }
  // buzdolabı (sağ)
  ctx.beginPath(); ctx.roundRect(840, 620, 300, DNK.zemin - 620, 18); boya(ctx, '#f6f6f2', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(840, 1000); ctx.lineTo(1140, 1000); ctx.stroke();
  for (const [y0, y1] of [[700, 900], [1060, 1300]]) tup(ctx, [[870, y0], [870, y1]], 12, '#b8bcc4');
  ctx.beginPath(); ctx.rect(940, 1080, 90, 110); boya(ctx, '#fff4c8', KONTUR, 4);                              // not kâğıdı
  ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(955, 1110 + k * 24); ctx.lineTo(1015, 1110 + k * 24); ctx.stroke(); }
  // zemin: ahşap parke
  ctx.fillStyle = '#c99a68'; ctx.fillRect(-700, DNK.zemin, W + 1400, 1200);
  ctx.strokeStyle = 'rgba(90,60,30,0.2)'; ctx.lineWidth = 4; for (let y = DNK.zemin + 50; y < DNK.zemin + 600; y += 60) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, DNK.zemin); ctx.lineTo(W + 700, DNK.zemin); boya(ctx, null, KONTUR, 6);
}
// sandalye arkalığı (kişiden önce)
function sandalyeArka(ctx, x, oturak = DNK.oturak) {
  for (const s of [-1, 1]) tup(ctx, [[x + s * 110, oturak + 20], [x + s * 110, oturak - 420]], 20, '#8a5232');
  for (const y of [oturak - 400, oturak - 300]) { ctx.beginPath(); ctx.roundRect(x - 124, y, 248, 36, 12); boya(ctx, '#9a6040', KONTUR, 6); }
  ctx.beginPath(); ctx.roundRect(x - 140, oturak - 10, 280, 40, 12); boya(ctx, '#9a6040', KONTUR, 6);
}
// masa (önde): kareli örtü; ayar: {kase, kaju, muz, domates}
function dnkMasa(ctx, t, ayar = {}) {
  const y = DNK.masa, x0 = DNK.x0, x1 = DNK.x1;
  for (const x of [x0 + 50, x1 - 50]) tup(ctx, [[x, y + 20], [x, DNK.zemin + 6]], 22, '#7a4a2c');
  ctx.beginPath(); ctx.moveTo(x0 - 20, y); ctx.lineTo(x1 + 20, y); ctx.lineTo(x1 + 30, y + 150); ctx.lineTo(x0 - 30, y + 150); ctx.closePath();
  ctx.save(); ctx.clip();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x0 - 40, y, x1 - x0 + 80, 160);
  ctx.fillStyle = 'rgba(214,66,60,0.85)';
  for (let i = 0; i < 20; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) ctx.fillRect(x0 - 40 + i * 36, y + j * 38, 36, 38);
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(x0 - 20, y); ctx.lineTo(x1 + 20, y); ctx.lineTo(x1 + 30, y + 150); ctx.lineTo(x0 - 30, y + 150); ctx.closePath(); boya(ctx, null, KONTUR, 6);
  if (ayar.kaju) kajuKase(ctx, ayar.kajuX || 420, y + 4, 1, ayar.kaju);
  if (ayar.kase) yogurtKase(ctx, ayar.kaseX || 520, y + 4, 0.9);
}

// ---------------------------------------------------------------- salon (kış): karlı pencere, tablo, mor koltuk, halı, ayaklı lamba
const SLN = { zemin: 1660, oturak: 1440 };
function salonKis(ctx, t) {
  ctx.fillStyle = '#eadcc6'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = 'rgba(150,110,80,0.08)'; for (let x = -680; x < W + 700; x += 100) ctx.fillRect(x, -700, 44, SLN.zemin + 700);
  ctx.beginPath(); ctx.rect(-700, 1280, W + 1400, SLN.zemin - 1280); boya(ctx, '#c9a98a', KONTUR, 6);
  // pencere: kar yağıyor
  const px = 230, py = 360, pw = 420, ph = 460;
  ctx.beginPath(); ctx.rect(px - 20, py - 20, pw + 40, ph + 40); boya(ctx, '#f8f4ea', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
  const g = ctx.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#7c8eb0'); g.addColorStop(1, '#c4cede'); ctx.fillStyle = g; ctx.fillRect(px, py, pw, ph);
  ctx.fillStyle = '#a8b4c8'; for (let k = 0; k < 5; k++) ctx.fillRect(px + k * 90, py + ph - 140 - (k % 3) * 40, 70, 200);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(px + pw / 2, py + ph + 30, pw * 0.7, 70, 0, 0, Math.PI * 2); ctx.fill();
  const r = rastgele(11);
  for (let i = 0; i < 40; i++) { const x0 = r() * pw, v = 40 + r() * 40, y = (r() * ph + t * v) % ph; daire(ctx, px + x0 + Math.sin(t + i) * 10, py + y, 4 + r() * 4, '#ffffff', 0); }
  ctx.restore();
  ctx.strokeStyle = '#f8f4ea'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.stroke();
  ctx.beginPath(); ctx.rect(px, py, pw, ph); boya(ctx, null, KONTUR, 6);
  for (const [a, b] of [[px - 110, px + 10], [px + pw - 10, px + pw + 110]]) { ctx.beginPath(); ctx.moveTo(a, py - 60); ctx.lineTo(b, py - 60); ctx.lineTo(b + 6, py + ph + 80); ctx.lineTo(a - 6, py + ph + 80); ctx.closePath(); boya(ctx, '#7a4a7a', KONTUR, 6); }
  ctx.beginPath(); ctx.rect(px - 140, py - 74, pw + 280, 18); boya(ctx, '#6a4a3a', KONTUR, 5);
  // tablo (sağ üst): manzara
  ctx.beginPath(); ctx.rect(810, 420, 200, 150); boya(ctx, '#bfe0f0', '#8a5a3a', 12);
  ctx.beginPath(); ctx.moveTo(810, 570); ctx.lineTo(870, 500); ctx.lineTo(920, 540); ctx.lineTo(970, 480); ctx.lineTo(1010, 570); ctx.closePath(); boya(ctx, '#6aa86a', null, 0);
  daire(ctx, 960, 460, 16, '#f6d04a', 0); ctx.beginPath(); ctx.rect(810, 420, 200, 150); boya(ctx, null, KONTUR, 5);
  // ayaklı lamba (solda)
  tup(ctx, [[-40, SLN.zemin], [-40, 1000]], 12, '#4a3a30');
  ctx.beginPath(); ctx.moveTo(-120, 1000); ctx.lineTo(40, 1000); ctx.lineTo(5, 880); ctx.lineTo(-85, 880); ctx.closePath(); boya(ctx, '#f6dc9a', KONTUR, 6);
  // zemin + halı
  ctx.fillStyle = '#8a6448'; ctx.fillRect(-700, SLN.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, SLN.zemin); ctx.lineTo(W + 700, SLN.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(470, SLN.zemin + 80, 520, 58, 0, 0, Math.PI * 2); boya(ctx, '#7a4a6a', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(470, SLN.zemin + 80, 440, 42, 0, 0, Math.PI * 2); boya(ctx, null, 'rgba(255,255,255,0.3)', 4);
}
// koltuk: arkalık (kişiden önce) / oturma + kollar (kişiden sonra)
function koltukArka(ctx, x) {
  ctx.beginPath(); ctx.moveTo(x - 230, SLN.oturak); ctx.lineTo(x - 230, 1080); ctx.quadraticCurveTo(x - 230, 990, x - 140, 985); ctx.lineTo(x + 140, 985); ctx.quadraticCurveTo(x + 230, 990, x + 230, 1080); ctx.lineTo(x + 230, SLN.oturak); ctx.closePath();
  boya(ctx, '#7a5aa0', KONTUR, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 1010); ctx.lineTo(x, SLN.oturak - 20); ctx.stroke();
}
function koltukOn(ctx, x) {
  ctx.beginPath(); ctx.roundRect(x - 240, SLN.oturak - 20, 480, 130, 30); boya(ctx, '#8a6ab0', KONTUR, 7);
  for (const dx of [-290, 190]) { ctx.beginPath(); ctx.roundRect(x + dx, SLN.oturak - 200, 100, 320, 40); boya(ctx, '#6a4a90', KONTUR, 7); }
  for (const dx of [-220, 220]) tup(ctx, [[x + dx, SLN.oturak + 110], [x + dx, SLN.zemin + 8]], 14, '#3a2a26');
}
// çöp kovası (pedallı, metal)
function copKovasi(ctx, x, zemin, kapak = 0) {
  ctx.beginPath(); ctx.moveTo(x - 70, zemin - 230); ctx.lineTo(x + 70, zemin - 230); ctx.lineTo(x + 58, zemin); ctx.lineTo(x - 58, zemin); ctx.closePath(); boya(ctx, '#b8bcc4', KONTUR, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 5; for (const dx of [-30, 0, 30]) { ctx.beginPath(); ctx.moveTo(x + dx, zemin - 220); ctx.lineTo(x + dx * 0.85, zemin - 10); ctx.stroke(); }
  ctx.save(); ctx.translate(x - 74, zemin - 232); ctx.rotate(-1.1 * kapak);
  ctx.beginPath(); ctx.roundRect(0, -16, 148, 24, 10); boya(ctx, '#9aa0aa', KONTUR, 6); ctx.restore();
  ctx.beginPath(); ctx.rect(x - 30, zemin - 14, 60, 14); boya(ctx, '#6a6e78', KONTUR, 4);
}

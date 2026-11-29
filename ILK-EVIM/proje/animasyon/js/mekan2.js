/* İLK EVİM — mekânlar (2): mutfak, okul, koridor, otogar, lohusa evi, kapanış kartı */
'use strict';

/* ---------------- 4: mutfak, akşam (mama sandalyesi) ---------------- */
function mekanMutfak(ctx, t) {
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 1500, [[0, '#e8b994'], [1, '#f0c9a6']]); ctx.fillRect(0, 0, W, 1500);
  duvarDesen(ctx, 0, 0, W, 1500, 'rgba(255,255,255,0.12)', 'cicek', 110);
  pencereCiz(ctx, 640, 230, 320, 420, g => { g.fillStyle = degrade(g, 0, 230, 0, 650, [[0, '#1b2350'], [1, '#4a3f6e']]); g.fillRect(640, 230, 320, 420); yildizlar(g, t, 640, 230, 320, 250, 26, 3); sehirSiluet(g, 630, 650, 340, 200, '#2a2548', '#ffcc7a', 6); }, { cerceve: '#f7ede0' });
  perdeCiz(ctx, 600, 205, 110, 560, '#f3d9b8', '#d8b88f', 1, t); perdeCiz(ctx, 890, 205, 110, 560, '#f3d9b8', '#d8b88f', -1, t);
  cerceveCiz(ctx, 150, 300, 180, 230, (g, x, y, w, h) => { g.fillStyle = '#fbefe2'; g.fillRect(x, y, w, h); g.strokeStyle = '#7aa16a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + w / 2, y + h); g.lineTo(x + w / 2, y + h * 0.45); g.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.fillStyle = '#ef8c96'; g.beginPath(); g.arc(x + w / 2 + Math.cos(a) * 22, y + h * 0.38 + Math.sin(a) * 22, 16, 0, TAU); g.fill(); } g.fillStyle = '#f6c76b'; g.beginPath(); g.arc(x + w / 2, y + h * 0.38, 14, 0, TAU); g.fill(); });
  // dolap + lamba
  const d = new Path2D(); d.roundRect(20, 880, 300, 300, 12); boya(ctx, d, '#9a6b52', { r: '#7d533e', dx: -10, dy: 0 }, CIZ, lwM);
  lambaCiz(ctx, 110, 882, 1.4, '#fbe3b8'); bitkiCiz(ctx, 250, 880, 0.75, '#e7a07b', t);
  ayiCiz(ctx, 190, 850, 1.3);
  ctx.fillStyle = '#c99a7a'; ctx.fillRect(0, 1460, W, 40);
  tahtaZemin(ctx, 1500, '#8c5f4a', '#6c4636');
}
function masaCiz(ctx) { // ekoseli örtülü masa (sağda)
  const m = new Path2D(); m.moveTo(560, 1130); m.lineTo(1100, 1110); m.lineTo(1100, 1500); m.lineTo(600, 1520); m.closePath();
  boya(ctx, m, '#f7e6c9', null, CIZ, lwM);
  ctx.save(); ctx.clip(m); ctx.fillStyle = 'rgba(232,170,120,0.35)'; for (let x = 540; x < 1100; x += 60) ctx.fillRect(x, 1100, 30, 420); for (let y = 1110; y < 1520; y += 60) ctx.fillRect(540, y, 560, 30); ctx.restore();
  ctx.fillStyle = 'rgba(40,20,10,0.2)'; ctx.fillRect(600, 1500, 500, 20);
}
function mamaSandalyesi(ctx, on) {
  if (!on) { // arka + oturak
    const a = new Path2D(); a.roundRect(150, 860, 300, 420, 60); boya(ctx, a, '#f6f1ea', { r: '#d9d0c4', dx: -10, dy: 0 }, CIZ, lwM);
    ctx.strokeStyle = '#a77b55'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(180, 1300); ctx.lineTo(130, 1600); ctx.moveTo(420, 1300); ctx.lineTo(470, 1600); ctx.moveTo(165, 1450); ctx.lineTo(435, 1450); ctx.stroke();
  } else { // tepsi
    const p = new Path2D(); p.roundRect(110, 1120, 420, 70, 24); boya(ctx, p, '#fbf7f2', { r: '#ddd3c6', dx: 0, dy: -10 }, CIZ, lwM);
    const c = new Path2D(); c.roundRect(170, 1185, 260, 120, 20); boya(ctx, c, '#f2ebe2', null, CIZ, lwM);
  }
}
function kaseCiz(ctx, x, y, s, t, buhar = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const k = new Path2D(); k.moveTo(-40, -10); k.quadraticCurveTo(-38, 30, 0, 32); k.quadraticCurveTo(38, 30, 40, -10); k.closePath(); boya(ctx, k, '#f4f0e9', { r: '#d3cabd', dx: 6, dy: 0 }, CIZ, 2);
  ctx.fillStyle = '#e8a64f'; ctx.beginPath(); ctx.ellipse(0, -10, 38, 9, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = CIZ; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#7fb0c9'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, 8); ctx.quadraticCurveTo(0, 16, 30, 8); ctx.stroke();
  if (buhar > 0) { ctx.strokeStyle = `rgba(255,255,255,${0.45 * buhar})`; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = -1; i <= 1; i++) { ctx.beginPath(); const ph = t * 1.5 + i; ctx.moveTo(i * 14, -18); ctx.bezierCurveTo(i * 14 + Math.sin(ph) * 8, -36, i * 14 - Math.sin(ph) * 8, -52, i * 14 + Math.sin(ph + 1) * 6, -70); ctx.stroke(); } }
  ctx.restore();
}
function kasikCiz(ctx, x, y, ang, s, dolu) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.strokeStyle = '#9da4ab'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16); ctx.stroke();
  ctx.fillStyle = '#c9cfd4'; ctx.beginPath(); ctx.ellipse(0, 19, 3.2, 4.4, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#7b838a'; ctx.lineWidth = 0.8; ctx.stroke();
  if (dolu) { ctx.fillStyle = '#e8a64f'; ctx.beginPath(); ctx.ellipse(0, 19.5, 2.4, 3.2, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

/* ---------------- 5: ilkokul kapısı, sabah ---------------- */
function mekanOkul(ctx, t) {
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 900, [[0, '#8fc6ee'], [1, '#dff0f7']]); ctx.fillRect(0, 0, W, 1000);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (const [x, y, s] of [[200 + t * 4, 160, 1], [760 + t * 3, 110, 1.3]]) { ctx.beginPath(); ctx.arc(x, y, 40 * s, 0, TAU); ctx.arc(x + 50 * s, y - 15 * s, 52 * s, 0, TAU); ctx.arc(x + 105 * s, y, 38 * s, 0, TAU); ctx.fill(); }
  // okul binası
  const b = new Path2D(); b.rect(120, 330, 840, 640); boya(ctx, b, '#f3dcc0', { r: '#dcc0a0', dx: -14, dy: 0 }, CIZ, lwM);
  ctx.fillStyle = '#c96f5a'; ctx.beginPath(); ctx.moveTo(90, 340); ctx.lineTo(540, 230); ctx.lineTo(990, 340); ctx.closePath(); ctx.fill(); ctx.strokeStyle = CIZ; ctx.lineWidth = lwM; ctx.stroke();
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { const x = 160 + c * 135, y = 520 + r * 190; ctx.fillStyle = '#bfe1f2'; ctx.fillRect(x, y, 90, 120); ctx.strokeRect(x, y, 90, 120); ctx.beginPath(); ctx.moveTo(x + 45, y); ctx.lineTo(x + 45, y + 120); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x + 6, y + 6, 20, 50); }
  // tabela
  const tb = new Path2D(); tb.roundRect(330, 380, 420, 100, 14); boya(ctx, tb, '#2f6fae', { r: '#235a90', dx: 0, dy: -6 }, CIZ, lwM);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 64px "Nunito", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('İLKOKUL', 540, 433);
  // ağaçlar
  const agac = (x, y, s, sallan) => { ctx.fillStyle = '#7a5640'; ctx.fillRect(x - 16 * s, y - 220 * s, 32 * s, 230 * s); ctx.strokeStyle = CIZ; ctx.strokeRect(x - 16 * s, y - 220 * s, 32 * s, 230 * s); for (const [dx, dy, r, c] of [[0, -330, 120, '#5f9a52'], [-90, -250, 95, '#6aa95c'], [90, -240, 100, '#5a9250'], [0, -230, 90, '#74b565']]) { const p = new Path2D(); p.arc(x + (dx + Math.sin(t * 0.8 + dx) * 3 * sallan) * s, y + dy * s, r * s, 0, TAU); boya(ctx, p, c, null, CIZ, 2); } };
  // bahçe zemini (içerisi)
  ctx.fillStyle = '#e9dcc4'; ctx.fillRect(0, 970, W, 950);
  ctx.fillStyle = '#d8c7a8'; ctx.beginPath(); ctx.moveTo(380, 970); ctx.lineTo(700, 970); ctx.lineTo(900, 1920); ctx.lineTo(180, 1920); ctx.fill();
  // uzak çocuklar
  for (const [x, c] of [[300, '#e57e7e'], [360, '#6fa3d8'], [780, '#f2c35b'], [840, '#86c48b']]) { const by = 960 + Math.sin(t * 3 + x) * 3; ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x - 12, by - 52, 24, 40, 8); ctx.fill(); ctx.fillStyle = '#f2d0b5'; ctx.beginPath(); ctx.arc(x, by - 62, 12, 0, TAU); ctx.fill(); ctx.fillStyle = '#4a3226'; ctx.beginPath(); ctx.arc(x, by - 66, 12, Math.PI, 0); ctx.fill(); }
  agac(80, 1180, 1.25, 1); agac(1010, 1200, 1.35, 1);
  // duvar + kapı
  ctx.fillStyle = '#e9e4dc'; ctx.fillRect(0, 900, 300, 380); ctx.fillRect(780, 900, 300, 380); ctx.strokeStyle = CIZ; ctx.lineWidth = lwM; ctx.strokeRect(0, 900, 300, 380); ctx.strokeRect(780, 900, 300, 380);
  ctx.fillStyle = '#d8d1c6'; ctx.fillRect(0, 890, 300, 24); ctx.fillRect(780, 890, 300, 24);
  for (const [x, aci] of [[300, -1], [780, 1]]) { ctx.save(); ctx.translate(x, 0); ctx.scale(aci * 0.45, 1); ctx.strokeStyle = '#2f5d8a'; ctx.lineWidth = 10 / 0.45; ctx.strokeRect(0, 760, -240, 520); ctx.lineWidth = 6 / 0.45; for (let xx = -30; xx > -240; xx -= 30) { ctx.beginPath(); ctx.moveTo(xx, 760); ctx.lineTo(xx, 1280); ctx.stroke(); } ctx.restore(); }
  ctx.fillStyle = '#2f5d8a'; ctx.fillRect(290, 740, 24, 560); ctx.fillRect(766, 740, 24, 560);
  // çiçek tarhı (ön)
  for (let i = 0; i < 14; i++) { const x = i * 80 + 20, y = 1300 + (i % 2) * 10; ctx.fillStyle = '#5e9a54'; ctx.beginPath(); ctx.arc(x, y, 34, 0, TAU); ctx.fill(); ctx.fillStyle = ['#f28da0', '#ffd36a', '#f6f6f6'][i % 3]; for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(x - 14 + j * 14, y - 16 + (j % 2) * 10, 7, 0, TAU); ctx.fill(); } }
}

/* ---------------- 6: ev koridoru, kapı önü ---------------- */
function mekanKoridor(ctx, t, o = {}) {
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 1500, [[0, '#e6d2b8'], [1, '#efdfc8']]); ctx.fillRect(0, 0, W, 1500);
  duvarDesen(ctx, 0, 0, W, 1500, 'rgba(160,120,90,0.10)', 'cizgi', 70);
  ctx.fillStyle = '#c9ad8c'; ctx.fillRect(0, 1060, W, 440); ctx.fillStyle = '#b8997a'; ctx.fillRect(0, 1050, W, 16);
  // ayna
  const ay = new Path2D(); ay.roundRect(70, 330, 230, 420, 110); boya(ctx, ay, '#a77b55', null, CIZ, lwM);
  const ac = new Path2D(); ac.roundRect(92, 352, 186, 376, 92); ctx.fillStyle = degrade(ctx, 92, 352, 278, 728, [[0, '#dfe9ee'], [1, '#b7c6cf']]); ctx.fill(ac); ctx.strokeStyle = CIZ; ctx.stroke(ac);
  ctx.save(); ctx.clip(ac); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.moveTo(120, 728); ctx.lineTo(220, 352); ctx.lineTo(250, 352); ctx.lineTo(150, 728); ctx.fill(); ctx.restore();
  // askılık
  ctx.fillStyle = '#9a7052'; ctx.fillRect(360, 420, 200, 22); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(390 + i * 70, 460, 9, 0, TAU); ctx.fill(); }
  const mont = new Path2D(); mont.moveTo(450, 460); mont.lineTo(500, 470); mont.lineTo(520, 700); mont.lineTo(430, 700); mont.closePath(); boya(ctx, mont, '#7f9bb5', null, CIZ, 2);
  // ayakkabılık
  const ab = new Path2D(); ab.roundRect(40, 1220, 320, 230, 10); boya(ctx, ab, '#8e664c', { r: '#6f4c37', dx: -8, dy: 0 }, CIZ, lwM);
  for (const [x, c] of [[80, '#f2f2f2'], [180, '#d9b08c'], [270, '#7a5a46']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, 1206, 38, 14, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = CIZ; ctx.lineWidth = 2; ctx.stroke(); }
  bitkiCiz(ctx, 320, 1215, 0.6, '#d9a17e', t);
  // kapı (sağda), dışarıda güneşli bahçe
  kapiCiz(ctx, 640, 400, 330, 1100, '#a9734f', '#8a5a3c', o.kapiAci ?? 1, g => {
    g.fillStyle = degrade(g, 0, 400, 0, 1500, [[0, '#bfe3f5'], [0.55, '#e9f4e8'], [1, '#d6e7c5']]); g.fillRect(640, 400, 330, 1100);
    g.fillStyle = '#7fbf6a'; g.beginPath(); g.arc(700, 900, 120, 0, TAU); g.arc(900, 860, 140, 0, TAU); g.fill();
    g.fillStyle = '#f2ede4'; g.fillRect(640, 1000, 330, 30); for (let x = 650; x < 970; x += 40) g.fillRect(x, 930, 14, 100);
    g.fillStyle = '#d9cbb1'; g.fillRect(640, 1030, 330, 470);
    isikTopu(g, 800, 900, 400, '#fff1c8', 0.4);
  });
  // zemin + halı
  tahtaZemin(ctx, 1500, '#9b6d52', '#7a5240');
  const h = new Path2D(); h.roundRect(200, 1600, 700, 220, 20); boya(ctx, h, '#b45d4f', null, CIZ, lwM); ctx.save(); ctx.clip(h); ctx.strokeStyle = '#e7c58d'; ctx.lineWidth = 6; ctx.strokeRect(225, 1625, 650, 170); duvarDesen(ctx, 240, 1640, 620, 140, '#e7c58d', 'baklava', 50); ctx.restore();
}

/* ---------------- 7: otogar, akşamüstü ---------------- */
function mekanOtogar(ctx, t, o = {}) {
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 1100, [[0, '#3f4a85'], [0.45, '#b56f8a'], [0.8, '#f2a46e'], [1, '#f8cf8e']]); ctx.fillRect(0, 0, W, 1200);
  sehirSiluet(ctx, -20, 1020, 1120, 220, '#6a4f72', '#ffd48a', 21);
  // kanopi
  ctx.fillStyle = '#3b3446'; ctx.fillRect(0, 0, W, 170); ctx.fillStyle = '#4b4258'; ctx.fillRect(0, 170, W, 26);
  for (const x of [60, 1000]) { ctx.fillStyle = '#504860'; ctx.fillRect(x - 24, 190, 48, 1300); ctx.strokeStyle = '#2a2433'; ctx.lineWidth = lwM; ctx.strokeRect(x - 24, 190, 48, 1300); }
  // lambalar
  for (const x of [250, 830]) { ctx.fillStyle = '#2a2433'; ctx.fillRect(x - 4, 196, 8, 60); const p = new Path2D(); p.moveTo(x - 30, 256); p.lineTo(x + 30, 256); p.lineTo(x + 18, 236); p.lineTo(x - 18, 236); p.closePath(); boya(ctx, p, '#2a2433', null, null, 0); ctx.fillStyle = '#ffe2a8'; ctx.beginPath(); ctx.ellipse(x, 258, 22, 7, 0, 0, TAU); ctx.fill(); }
  // PERON 12 tabelası
  const tb = new Path2D(); tb.roundRect(140, 260, 250, 150, 12); boya(ctx, tb, '#24324f', null, '#151b2c', 3);
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '800 34px "Nunito"'; ctx.fillText('PERON', 265, 305); ctx.font = '800 66px "Nunito"'; ctx.fillText('12', 265, 362);
  // kalkış panosu
  const kp = new Path2D(); kp.roundRect(140, 440, 250, 230, 10); boya(ctx, kp, '#161b28', null, '#0c0f17', 3);
  ctx.font = '700 22px "Nunito"'; ctx.textAlign = 'left'; const sehirler = ['ANKARA', 'İZMİR', 'ESKİŞEHİR', 'ANTALYA', 'KONYA'];
  sehirler.forEach((s, i) => { ctx.fillStyle = '#ffcf6a'; ctx.fillText(['18:30', '18:45', '19:00', '19:15', '19:30'][i], 155, 478 + i * 40); ctx.fillStyle = '#f2efe8'; ctx.fillText(s, 235, 478 + i * 40); });
  // zemin (perspektif karo)
  ctx.fillStyle = '#9b8a8c'; ctx.fillRect(0, 1240, W, 680);
  ctx.strokeStyle = 'rgba(60,40,50,0.35)'; ctx.lineWidth = 2; for (let i = -10; i <= 20; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 40, 1240); ctx.lineTo(540 + i * 160, 1920); ctx.stroke(); } for (let y = 1260, k = 20; y < 1920; y += k, k *= 1.25) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = '#ffd34d'; ctx.fillRect(0, 1238, W, 10);
  // uzak insanlar
  for (const [x, c] of [[470, '#5b4f66'], [520, '#6a5a72'], [700, '#584c63']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x - 14, 1150, 28, 90, 10); ctx.fill(); ctx.beginPath(); ctx.arc(x, 1138, 14, 0, TAU); ctx.fill(); }
}
function otobusCiz(ctx, x, y, s, t, o = {}) { // x: otobüsün sol ucu
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = new Path2D(); g.roundRect(0, -560, 1400, 520, 50); boya(ctx, g, '#f3efe8', { r: '#d6cfc4', dx: 0, dy: -30 }, CIZ, 3);
  ctx.fillStyle = '#c94f5c'; ctx.fillRect(0, -200, 1400, 40); ctx.fillStyle = '#e07b4f'; ctx.fillRect(0, -160, 1400, 16);
  ctx.fillStyle = '#2b3550'; ctx.beginPath(); ctx.roundRect(20, -500, 120, 250, 30); ctx.fill();
  for (let i = 0; i < 6; i++) { const wx = 180 + i * 200; ctx.fillStyle = '#34405e'; ctx.beginPath(); ctx.roundRect(wx, -500, 180, 220, 16); ctx.fill(); ctx.fillStyle = 'rgba(255,220,170,0.18)'; ctx.fillRect(wx + 10, -490, 60, 200); if (o.pencereCiz && i === o.pencere) { ctx.save(); ctx.beginPath(); ctx.roundRect(wx, -500, 180, 220, 16); ctx.clip(); o.pencereCiz(ctx, wx + 90, -280); ctx.restore(); } }
  ctx.strokeStyle = CIZ; ctx.lineWidth = 3; ctx.strokeRect(1200, -470, 2, 380);
  for (const wx of [250, 1100]) { const w = new Path2D(); w.arc(wx, -40, 80, 0, TAU); boya(ctx, w, '#2a2a30', null, CIZ, 3); ctx.save(); ctx.translate(wx, -40); ctx.rotate(t * (o.tekerHiz || 0)); ctx.fillStyle = '#9aa0a8'; ctx.beginPath(); ctx.arc(0, 0, 36, 0, TAU); ctx.fill(); ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 6; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 1.256) * 34, Math.sin(i * 1.256) * 34); ctx.stroke(); } ctx.restore(); }
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(1385, -120, 14, 24, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function valizCiz(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, -60); ctx.lineTo(-10, -95); ctx.lineTo(10, -95); ctx.lineTo(10, -60); ctx.stroke();
  const v = new Path2D(); v.roundRect(-28, -62, 56, 80, 8); boya(ctx, v, '#2d2f38', { r: '#1e2028', dx: 5, dy: 0 }, CIZ, 1.6);
  ctx.strokeStyle = '#46495a'; ctx.lineWidth = 2; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 14, -56); ctx.lineTo(i * 14, 12); ctx.stroke(); }
  ctx.fillStyle = '#1a1a1e'; ctx.beginPath(); ctx.arc(-18, 22, 5, 0, TAU); ctx.arc(18, 22, 5, 0, TAU); ctx.fill();
  ayiCiz(ctx, 18, -66, 0.75, { aci: 0.3 });
  ctx.restore();
}

/* ---------------- 8: lohusa evi, açık buzdolabı ---------------- */
function mekanLohusa(ctx, t) {
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 1500, [[0, '#f2ddd2'], [1, '#f6e7dc']]); ctx.fillRect(0, 0, W, 1500);
  duvarDesen(ctx, 0, 0, W, 1500, 'rgba(220,150,150,0.10)', 'nokta', 70);
  // buzdolabı (açık)
  const fx = 20, fy = 300, fw = 330, fh = 1200;
  const g = new Path2D(); g.roundRect(fx, fy, fw, fh, 20); boya(ctx, g, '#e9edf0', null, CIZ, lwM);
  ctx.fillStyle = degrade(ctx, fx, fy, fx + fw, fy, [[0, '#fffdf6'], [1, '#f1f4ef']]); ctx.fillRect(fx + 20, fy + 20, fw - 40, fh - 40);
  isikTopu(ctx, fx + fw / 2, fy + 300, 380, '#fff6dc', 0.35);
  const renk = ['#e7704f', '#7dbb6a', '#f2c14e', '#d9534f', '#8b5a3c', '#f29d74', '#9fcf8a', '#e8a64f'];
  for (let r = 0; r < 6; r++) {
    const ry = fy + 200 + r * 175; ctx.fillStyle = 'rgba(200,220,230,0.8)'; ctx.fillRect(fx + 20, ry, fw - 40, 8);
    for (let c = 0; c < 4; c++) { const cx = fx + 40 + c * 70, h = 60 + ((r + c) % 3) * 22, k = renk[(r * 3 + c) % renk.length];
      if ((r + c) % 2) { const p = new Path2D(); p.roundRect(cx, ry - h, 56, h, 8); boya(ctx, p, rgba(k, 0.85), null, CIZ, 1.5); ctx.fillStyle = '#f7f1e6'; ctx.fillRect(cx - 2, ry - h - 8, 60, 10); ctx.strokeRect(cx - 2, ry - h - 8, 60, 10); }
      else { const p = new Path2D(); p.roundRect(cx, ry - 54, 60, 54, 6); boya(ctx, p, 'rgba(240,245,248,0.7)', null, CIZ, 1.5); ctx.fillStyle = rgba(k, 0.9); ctx.fillRect(cx + 4, ry - 34, 52, 30); ctx.fillStyle = '#9ec7da'; ctx.fillRect(cx - 2, ry - 60, 64, 8); } }
  }
  // kapı kanadı
  const kk = new Path2D(); kk.moveTo(fx + fw, fy + 10); kk.lineTo(fx + fw + 120, fy - 40); kk.lineTo(fx + fw + 120, fy + fh + 30); kk.lineTo(fx + fw, fy + fh - 10); kk.closePath(); boya(ctx, kk, '#dfe4e8', { r: '#c7cdd2', dx: 10, dy: 0 }, CIZ, lwM);
  // duvar kalbi + bitki + kapı
  cerceveCiz(ctx, 760, 330, 170, 170, (gg, x, y, w, h) => { gg.fillStyle = '#fbefe6'; gg.fillRect(x, y, w, h); gg.fillStyle = '#e88fa4'; gg.fill(kalpYolu(x + w / 2, y + h / 2, 34)); }, '#c9a37e');
  const kp = new Path2D(); kp.rect(560, 420, 170, 1080); boya(ctx, kp, '#e3d3c6', null, CIZ, lwM); ctx.fillStyle = '#d2bfb0'; ctx.fillRect(560, 420, 170, 1080); ctx.fillStyle = '#efe2d8'; ctx.fillRect(578, 440, 134, 1060);
  bitkiCiz(ctx, 990, 1470, 1.0, '#e6b39a', t);
  tahtaZemin(ctx, 1500, '#c8a07e', '#a8805f');
}
function kapKulesi(ctx, x, y, s) { // üst üste yemek kapları + tencere
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const kat = (yy, w, h, renk, kapak) => { const p = new Path2D(); p.roundRect(-w / 2, yy - h, w, h, 5); boya(ctx, p, 'rgba(240,244,246,0.92)', null, KONTUR, 1); ctx.fillStyle = renk; ctx.fillRect(-w / 2 + 3, yy - h * 0.7, w - 6, h * 0.62); ctx.fillStyle = kapak; ctx.fillRect(-w / 2 - 1.5, yy - h - 3, w + 3, 4); ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.8; ctx.strokeRect(-w / 2 - 1.5, yy - h - 3, w + 3, 4); };
  kat(0, 40, 13, '#d9534f', '#e9a8a6'); kat(-16, 38, 12, '#7dbb6a', '#a9d79c'); kat(-31, 36, 12, '#e8a64f', '#f4cf98');
  const tn = new Path2D(); tn.moveTo(-17, -46); tn.lineTo(17, -46); tn.lineTo(15, -62); tn.lineTo(-15, -62); tn.closePath(); boya(ctx, tn, '#f1d9c7', { r: '#d8b9a2', dx: 3, dy: 0 }, KONTUR, 1);
  ctx.fillStyle = '#e7c2a8'; ctx.beginPath(); ctx.ellipse(0, -63, 17, 4, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b48a6c'; ctx.beginPath(); ctx.arc(0, -68, 3, 0, TAU); ctx.fill();
  ctx.restore();
}

/* ---------------- 10: kapanış kartı ---------------- */
function mekanKapanis(ctx, t, o = {}) {
  ctx.fillStyle = '#f7ecdf'; ctx.fillRect(0, 0, W, H);
  vinyet(ctx, 0.12, '#c99a7a', 0.35);
  // büyük kalp
  const kalp = kalpYolu(540, 1020, 390);
  const g = ctx.createRadialGradient(480, 860, 60, 540, 1000, 560); g.addColorStop(0, '#f6d0cc'); g.addColorStop(1, '#e9a7a8');
  ctx.save(); ctx.globalAlpha = o.kalpA ?? 1; ctx.fillStyle = g; ctx.fill(kalp); ctx.strokeStyle = 'rgba(190,110,115,0.6)'; ctx.lineWidth = 4; ctx.stroke(kalp);
  ctx.save(); ctx.clip(kalp); ctx.globalAlpha = 0.18; for (let i = 0; i < 9; i++) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(150 + i * 90, 600); ctx.lineTo(60 + i * 90, 1400); ctx.stroke(); } ctx.restore();
  ctx.restore();
  ctx.save(); ctx.globalAlpha = o.evA ?? 1;
  bitkiCiz(ctx, 190, 1520, 1.2, '#d9a07c', t, '#7aa36a'); ayiCiz(ctx, 880, 1440, 2.4, { kurdele: '#e98a9d' });
  // kitaplar
  const kitap = [['#c98c86', 'Sevgi'], ['#8fae8f', 'Sabır'], ['#a7b9cf', 'Dua']];
  kitap.forEach(([r, s], i) => { const y = 1500 + i * 0; const p = new Path2D(); p.roundRect(800 + i * 6, 1520 - i * 44, 190 - i * 12, 40, 6); boya(ctx, p, r, { r: koyu(r, 0.15), dx: 0, dy: -6 }, '#7a5345', 2.5); ctx.fillStyle = '#fff8ee'; ctx.font = '600 22px "Lora", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 895 + i * 0, 1541 - i * 44); });
  ctx.restore();
  // uçuşan kalpler
  for (let i = 0; i < 14; i++) { const r1 = hash(i * 3.1), r2 = hash(i * 5.7); const k2 = ((t * (0.05 + r2 * 0.05) + r1) % 1); const x = 120 + r1 * 840 + Math.sin(t + i) * 20, y = 1600 - k2 * 1300; ctx.fillStyle = rgba(i % 2 ? '#e88fa4' : '#f3b5b9', 0.6 * Math.sin(Math.PI * k2) * (o.kalplerA ?? 1)); ctx.fill(kalpYolu(x, y, 10 + r2 * 10)); }
}

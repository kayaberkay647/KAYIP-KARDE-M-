/* MERDİVENDEKİ YAĞ — 2B ara çekimler (insert) ve bitiş kartı
   Her fonksiyon (ctx, t, lt): t = video saniyesi, lt = çekimin başından geçen süre. */
'use strict';

/* ---------- konağın dışı (gece) ---------- */
function konakDis(ctx, t, lt, sure) {
  const z = 1 + 0.07 * sio(clamp(lt / sure));
  ctx.save(); ctx.translate(W / 2, H * 0.55); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.55);
  // gökyüzü
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060a1a'); g.addColorStop(0.55, '#14204a'); g.addColorStop(1, '#2b3560');
  ctx.fillStyle = g; ctx.fillRect(-100, -100, W + 200, H + 200);
  const r = rng(77);
  for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * H * 0.5, a = 0.3 + 0.5 * r() * (0.7 + 0.3 * Math.sin(t * 2 + i)); ctx.fillStyle = rgba('#ffffff', a); ctx.fillRect(x, y, 2, 2); }
  // ay
  isikTopu(ctx, 820, 300, 320, '#b9c8ff', 0.35, 'source-over');
  ctx.fillStyle = '#f4f1e2'; ctx.beginPath(); ctx.arc(820, 300, 70, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(200,200,190,0.5)'; ctx.beginPath(); ctx.arc(800, 285, 14, 0, TAU); ctx.arc(845, 320, 10, 0, TAU); ctx.fill();
  // bulut
  ctx.fillStyle = 'rgba(40,52,92,0.85)'; for (const [x, y, s] of [[220, 420, 1], [700, 520, 0.8], [980, 420, 0.7]]) { const dx = (t * 6) % 60; ctx.beginPath(); ctx.ellipse(x + dx, y, 160 * s, 34 * s, 0, 0, TAU); ctx.ellipse(x + 70 * s + dx, y - 22 * s, 90 * s, 30 * s, 0, 0, TAU); ctx.fill(); }
  // tepeler
  ctx.fillStyle = '#0d1430'; ctx.beginPath(); ctx.moveTo(-100, 1250); ctx.quadraticCurveTo(250, 1050, 600, 1180); ctx.quadraticCurveTo(900, 1080, 1200, 1200); ctx.lineTo(1200, 2100); ctx.lineTo(-100, 2100); ctx.fill();
  // ağaç (sol)
  ctx.strokeStyle = '#090c1a'; ctx.lineCap = 'round';
  const dal = (x, y, a, l, w, d) => { if (d > 7 || l < 12) return; const x2 = x + Math.sin(a) * l, y2 = y - Math.cos(a) * l; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); const s = 0.03 * Math.sin(t * 0.8 + d); dal(x2, y2, a - 0.42 + s, l * 0.76, w * 0.68, d + 1); dal(x2, y2, a + 0.36 + s, l * 0.7, w * 0.66, d + 1); };
  dal(120, 1500, 0.08, 210, 30, 0);
  // konak
  const KX = 240, KY = 860, KW = 620;
  // zemin kat (taş)
  ctx.fillStyle = '#4b4e5c'; ctx.fillRect(KX, KY + 380, KW, 300); ctx.strokeStyle = '#141626'; ctx.lineWidth = 4; ctx.strokeRect(KX, KY + 380, KW, 300);
  ctx.strokeStyle = 'rgba(20,22,38,0.6)'; ctx.lineWidth = 2; for (let y = KY + 410; y < KY + 680; y += 32) for (let x = KX + ((y / 32) % 2) * 30; x < KX + KW; x += 60) ctx.strokeRect(x, y, 60, 32);
  // üst kat (ahşap) + cumba
  ctx.fillStyle = '#5a3326'; ctx.fillRect(KX - 20, KY + 120, KW + 40, 270); ctx.strokeStyle = '#140b08'; ctx.lineWidth = 4; ctx.strokeRect(KX - 20, KY + 120, KW + 40, 270);
  ctx.strokeStyle = 'rgba(20,10,6,0.5)'; ctx.lineWidth = 2; for (let x = KX - 10; x < KX + KW + 20; x += 18) { ctx.beginPath(); ctx.moveTo(x, KY + 122); ctx.lineTo(x, KY + 388); ctx.stroke(); }
  ctx.fillStyle = '#6a3c2c'; ctx.beginPath(); ctx.moveTo(KX + 200, KY + 400); ctx.lineTo(KX + 420, KY + 400); ctx.lineTo(KX + 450, KY + 110); ctx.lineTo(KX + 170, KY + 110); ctx.closePath(); ctx.fill(); ctx.stroke();
  // çatı
  ctx.fillStyle = '#3e1f1c'; ctx.beginPath(); ctx.moveTo(KX - 70, KY + 130); ctx.lineTo(KX + KW / 2, KY - 40); ctx.lineTo(KX + KW + 70, KY + 130); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#120808'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; for (let i = 1; i < 8; i++) { const k = i / 8; ctx.beginPath(); ctx.moveTo(lerp(KX - 70, KX + KW / 2, k), lerp(KY + 130, KY - 40, k)); ctx.lineTo(lerp(KX + KW + 70, KX + KW / 2, k), lerp(KY + 130, KY - 40, k)); ctx.stroke(); }
  ctx.fillStyle = '#2c2a33'; ctx.fillRect(KX + 470, KY - 10, 46, 90); ctx.strokeStyle = '#0c0c12'; ctx.strokeRect(KX + 470, KY - 10, 46, 90);
  // pencereler
  const pen = (x, y, w, h, isik) => {
    ctx.fillStyle = isik ? '#ffcf73' : '#151a2e'; ctx.fillRect(x, y, w, h);
    if (isik) { isikTopu(ctx, x + w / 2, y + h / 2, w * 2.2, '#ffb84a', 0.45); ctx.fillStyle = 'rgba(70,40,20,0.85)'; ctx.beginPath(); ctx.ellipse(x + w * 0.55, y + h * 0.55, w * 0.16, h * 0.32, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x + w * 0.55, y + h * 0.18, w * 0.11, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#e9e1d0'; ctx.lineWidth = 6; ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h * 0.45); ctx.lineTo(x + w, y + h * 0.45); ctx.stroke();
  };
  pen(KX + 30, KY + 190, 90, 140, false); pen(KX + 225, KY + 170, 75, 150, false); pen(KX + 320, KY + 170, 75, 150, true); pen(KX + 500, KY + 190, 90, 140, false);
  pen(KX + 60, KY + 450, 90, 140, false); pen(KX + 470, KY + 450, 90, 140, false);
  // kapı
  ctx.fillStyle = '#3a2013'; ctx.beginPath(); ctx.moveTo(KX + 260, KY + 680); ctx.lineTo(KX + 260, KY + 500); ctx.quadraticCurveTo(KX + 310, KY + 450, KX + 360, KY + 500); ctx.lineTo(KX + 360, KY + 680); ctx.fill(); ctx.strokeStyle = '#120808'; ctx.lineWidth = 4; ctx.stroke();
  // sokak lambası
  ctx.fillStyle = '#0a0c16'; ctx.fillRect(950, 1200, 12, 420); isikTopu(ctx, 956, 1195, 160, '#ffcf80', 0.35, 'source-over'); ctx.fillStyle = '#ffe2a8'; ctx.beginPath(); ctx.arc(956, 1195, 16, 0, TAU); ctx.fill();
  // ön plan: bahçe duvarı + çit
  ctx.fillStyle = '#0a0d1c'; ctx.fillRect(-100, 1560, W + 200, 600);
  for (let x = -40; x < W + 40; x += 46) { ctx.beginPath(); ctx.moveTo(x, 1560); ctx.lineTo(x + 10, 1470); ctx.lineTo(x + 20, 1560); ctx.fill(); }
  ctx.restore();
  vinyet(ctx, 0.55, '#02030a', W, H, 0.38);
}

/* ---------- elin yağlı basamağa basması (yakın plan) ---------- */
function elBasamak(ctx, t, lt, sure) {
  const z = 1 + 0.05 * sio(clamp(lt / sure));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  // arka: üst basamağın rıhtı ve basamağı (karanlık)
  ctx.fillStyle = '#2d1a10'; ctx.fillRect(0, 0, W, H);
  const bas = (y0, y1, ust, on) => {
    ctx.fillStyle = on; ctx.fillRect(-20, y0, W + 40, y1 - y0);
    ctx.fillStyle = ust; ctx.beginPath(); ctx.moveTo(-60, y1); ctx.lineTo(W + 60, y1); ctx.lineTo(W + 260, y1 + (y1 - y0) * 1.6); ctx.lineTo(-260, y1 + (y1 - y0) * 1.6); ctx.fill();
  };
  bas(220, 420, '#5c351f', '#3b2213');
  // ön basamak (yakın): üst yüzey + burun
  const yT = 760;
  const gr = ctx.createLinearGradient(0, yT, 0, H); gr.addColorStop(0, '#7a4a2c'); gr.addColorStop(1, '#9a6038');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-100, yT); ctx.lineTo(W + 100, yT); ctx.lineTo(W + 400, 1650); ctx.lineTo(-400, 1650); ctx.fill();
  ctx.strokeStyle = 'rgba(60,32,16,0.55)'; ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) { const x = -200 + i * 110; ctx.beginPath(); ctx.moveTo(x * 0.85 + 80, yT); ctx.bezierCurveTo(x, 1000, x * 1.1, 1300, x * 1.25 - 120, 1650); ctx.stroke(); }
  ctx.fillStyle = '#5a3420'; ctx.fillRect(-20, 1650, W + 40, 300); ctx.fillStyle = '#b07446'; ctx.fillRect(-20, 1640, W + 40, 22);
  ctx.strokeStyle = MK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-20, 1650); ctx.lineTo(W + 20, 1650); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-20, yT); ctx.lineTo(W + 20, yT); ctx.stroke();
  // yağ birikintisi
  const yag = new Path2D(); yag.moveTo(260, 1080); yag.bezierCurveTo(380, 960, 700, 980, 800, 1090); yag.bezierCurveTo(880, 1190, 760, 1330, 560, 1320); yag.bezierCurveTo(360, 1320, 170, 1200, 260, 1080);
  ctx.save(); ctx.fillStyle = 'rgba(214,168,66,0.42)'; ctx.fill(yag); ctx.strokeStyle = 'rgba(255,236,180,0.7)'; ctx.lineWidth = 4; ctx.stroke(yag);
  ctx.clip(yag); isikTopu(ctx, 520, 1060, 260, '#fff6d8', 0.45, 'source-over');
  ctx.fillStyle = 'rgba(255,255,240,0.85)'; ctx.beginPath(); ctx.ellipse(470, 1060, 120, 16, -0.1, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(640, 1180, 50, 8, 0.2, 0, TAU); ctx.fill();
  ctx.restore();
  // el: önce basar (0–1 sn), sonra kalkıp parmaklar kameraya döner
  const T = TASARIM.ZEYNEP;
  const k1 = eo(clamp(lt / 0.8)), k2 = sio(clamp((lt - 1.25) / 0.9));
  const ex = lerp(-200, 470, k1) + lerp(0, 60, k2), ey = lerp(1500, 1170, k1) - lerp(0, 560, k2);
  const ac = lerp(-0.35, 0.05, k1) + lerp(0, -0.15, k2);
  ctx.save(); ctx.translate(ex, ey); ctx.rotate(ac);
  // kol (kol yeni, ten)
  ctx.lineCap = 'round';
  ctx.strokeStyle = MK; ctx.lineWidth = 196; ctx.beginPath(); ctx.moveTo(-160, 140); ctx.lineTo(-900, 760); ctx.stroke();
  ctx.strokeStyle = T.ust; ctx.lineWidth = 184; ctx.stroke();
  ctx.strokeStyle = T.ustG; ctx.lineWidth = 60; ctx.beginPath(); ctx.moveTo(-180, 200); ctx.lineTo(-880, 800); ctx.stroke();
  const avuc = new Path2D(); avuc.ellipse(0, 40, 150, 120, 0.2, 0, TAU);
  boya(ctx, avuc, T.ten, { r: T.tenG, dx: 18, dy: 10 }, MK, 6);
  const parmaklar = [[-95, -70, -0.35, 150], [-30, -100, -0.1, 175], [40, -95, 0.12, 168], [100, -60, 0.35, 135]];
  for (const [px, py, a, l] of parmaklar) {
    ctx.save(); ctx.translate(px, py); ctx.rotate(a - lerp(0, 0.25, k2));
    const f = new Path2D(); f.roundRect(-28, -l + lerp(40, 0, k2), 56, l, 28);
    boya(ctx, f, T.ten, { r: T.tenG, dx: 8, dy: 0 }, MK, 6);
    if (k2 > 0.1 || k1 > 0.9) { // parlayan yağ
      ctx.fillStyle = rgba('#fff3c4', 0.8 * Math.max(k2, 0.4)); ctx.beginPath(); ctx.ellipse(-6, -l + 70, 10, 26, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = rgba('#d9a83e', 0.5 * Math.max(k2, 0.4)); ctx.beginPath(); ctx.ellipse(0, -l + 60, 24, 40, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  const bp = new Path2D(); bp.ellipse(150, 40, 42, 90, -0.6, 0, TAU); boya(ctx, bp, T.ten, { r: T.tenG, dx: 8, dy: 0 }, MK, 6);
  // damla
  if (k2 > 0.3) { const dy = ((lt - 1.6) * 260) % 380; ctx.fillStyle = 'rgba(224,180,80,0.9)'; ctx.beginPath(); ctx.ellipse(-20, -40 + dy, 9, 14, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.restore();
  // gece rengi
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(130,135,175,0.5)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  vinyet(ctx, 0.6, '#05040a', W, H, 0.35);
}

/* ---------- portre + örtülü ayna (yakın) ---------- */
function portreYakin(ctx, t, lt, sure) {
  const z = 1 + 0.06 * sio(clamp(lt / sure));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  ctx.fillStyle = '#c8ab84'; ctx.fillRect(0, 0, W, H);
  const r = rng(3); ctx.fillStyle = 'rgba(160,128,90,0.45)';
  for (let y = 30; y < H; y += 92) for (let x = ((y / 92) % 2) * 50; x < W; x += 100) { ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.quadraticCurveTo(x + 12, y, x, y + 9); ctx.quadraticCurveTo(x - 12, y, x, y - 18); ctx.fill(); }
  // portre
  ctx.save(); ctx.translate(120, 420); ctx.scale(5.4, 5.4); portreCiz(ctx, 100, 125, 1.2); ctx.restore();
  // örtülü ayna (sağda, yarısı kadrajda)
  ctx.save(); ctx.translate(760, 900); ctx.scale(4.2, 4.2); ortuluAynaCiz(ctx, 100, 200, 1.2); ctx.restore();
  // mum ışığı
  isikTopu(ctx, 420, 1500, 700, '#ffb35c', 0.25);
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(120,120,160,0.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  vinyet(ctx, 0.65, '#05040a', W, H, 0.32);
}

/* ---------- Nehir'in anısı: pembe terlik + yağ dökülen şişe (renksiz, yalnız terlik pembe) ---------- */
function aniTerlik(ctx, t, lt, sure) {
  const z = 1.04 + 0.05 * sio(clamp(lt / sure)), sars = 3 * Math.sin(t * 37) * Math.sin(t * 13);
  ctx.save(); ctx.translate(W / 2 + sars, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  ctx.fillStyle = '#1a1c24'; ctx.fillRect(0, 0, W, H);
  // çapraz merdiven (gri tonlar)
  for (let i = 0; i < 9; i++) {
    const x = -200 + i * 190, y = 1700 - i * 190;
    ctx.fillStyle = '#3a3c46'; ctx.fillRect(x, y, 230, 190);
    ctx.fillStyle = '#5a5c66'; ctx.fillRect(x, y, 230, 26);
    ctx.strokeStyle = '#121318'; ctx.lineWidth = 4; ctx.strokeRect(x, y, 230, 190);
  }
  // yağ birikintisi
  const px = 560, py = 1170;
  ctx.fillStyle = 'rgba(200,200,190,0.45)'; ctx.beginPath(); ctx.ellipse(px, py + 6, 120 + lt * 20, 18, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(px - 30, py + 2, 40, 5, 0, 0, TAU); ctx.fill();
  // ayaklar: koyu çorap + pembe terlik (basamakta)
  const ay = (x, y) => {
    ctx.fillStyle = '#4a4954'; ctx.fillRect(x - 32, y - 230, 64, 230); ctx.strokeStyle = '#08080c'; ctx.lineWidth = 5; ctx.strokeRect(x - 32, y - 230, 64, 230);
    const p = new Path2D(); p.moveTo(x - 70, y + 6); p.quadraticCurveTo(x - 80, y - 46, x - 20, y - 52); p.lineTo(x + 50, y - 50); p.quadraticCurveTo(x + 120, y - 30, x + 130, y + 6); p.closePath();
    ctx.fillStyle = '#ee8fb3'; ctx.fill(p); ctx.strokeStyle = '#3b1626'; ctx.lineWidth = 6; ctx.stroke(p);
    ctx.fillStyle = '#f7b5cd'; ctx.beginPath(); ctx.ellipse(x + 30, y - 36, 50, 12, 0, 0, TAU); ctx.fill();
  };
  ay(720, 1000); ay(870, 1000);
  // şişeyi eğen el
  const k = sio(clamp(lt / 0.6));
  ctx.save(); ctx.translate(520, 640); ctx.rotate(lerp(0.2, 1.9, k));
  ctx.fillStyle = 'rgba(190,190,180,0.85)'; ctx.strokeStyle = '#0c0c10'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(-55, -150, 110, 260, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6e6e74'; ctx.fillRect(-26, -210, 52, 62); ctx.strokeRect(-26, -210, 52, 62);
  ctx.fillStyle = '#9a9aa0'; ctx.beginPath(); ctx.ellipse(0, 60, 74, 48, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  // damlalar
  if (k > 0.8) for (let i = 0; i < 4; i++) { const ph = ((lt * 1.6 + i / 4) % 1); const dx = 540 + (i % 2) * 8, dy = lerp(700, py - 10, ph); ctx.fillStyle = 'rgba(230,230,215,0.85)'; ctx.beginPath(); ctx.ellipse(dx, dy, 9, 16, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  // anı efekti: yıpranmış film, gren, karartma, titreyen ışık
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(175,182,205,${0.55 + 0.08 * Math.sin(t * 23)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  gren(ctx, t, 0.35);
  vinyet(ctx, 0.85, '#000000', W, H, 0.28);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 2; const r = rng(Math.floor(t * 12)); for (let i = 0; i < 3; i++) { const x = r() * W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 6, H); ctx.stroke(); } ctx.restore();
}

/* ---------- ayakkabılıkta iki çift pembe terlik (aşağı tilt) ---------- */
function terlikRaf(ctx, t, lt, sure) {
  const k = sio(clamp(lt / Math.min(2.2, sure * 0.6)));
  const oy = lerp(-520, 0, k), z = 1 + 0.08 * sio(clamp(lt / sure));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2 + oy);
  // duvar + örtülü aynanın alt ucu
  ctx.fillStyle = '#e4cda7'; ctx.fillRect(-100, -900, W + 200, 1700);
  ctx.save(); ctx.translate(250, -760); ctx.scale(5.8, 5.8); ortuluAynaCiz(ctx, 100, 200, 1); ctx.restore();
  // ayakkabılık
  ctx.fillStyle = '#9a663f'; ctx.fillRect(40, 640, W - 80, 1300); ctx.strokeStyle = MK; ctx.lineWidth = 7; ctx.strokeRect(40, 640, W - 80, 1300);
  ctx.fillStyle = '#b07a4e'; ctx.fillRect(20, 610, W - 40, 50); ctx.strokeRect(20, 610, W - 40, 50);
  ctx.fillStyle = '#3c2616'; ctx.fillRect(90, 720, W - 180, 520); ctx.strokeRect(90, 720, W - 180, 520);
  ctx.fillStyle = '#7a4c2e'; ctx.fillRect(90, 1240, W - 180, 30);
  // terlikler (üstten açıyla)
  const terlik = (x, y, s, renk, ponpon, ters) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(ters ? -s : s, s);
    // taban (arkası dar, burnu geniş — perspektif)
    const p = new Path2D(); p.moveTo(-40, -120); p.quadraticCurveTo(0, -140, 40, -120); p.bezierCurveTo(70, -40, 78, 40, 62, 80); p.quadraticCurveTo(0, 112, -62, 80); p.bezierCurveTo(-78, 40, -70, -40, -40, -120); p.closePath();
    ctx.fillStyle = karis(renk, '#ffffff', 0.35); ctx.fill(p); ctx.strokeStyle = '#3b1626'; ctx.lineWidth = 6; ctx.stroke(p);
    ctx.fillStyle = karis(renk, '#ffffff', 0.55); ctx.beginPath(); ctx.ellipse(0, -70, 30, 44, 0, 0, TAU); ctx.fill();
    // burun kapağı (yüzü öne doğru kabarık)
    const u = new Path2D(); u.moveTo(-66, 0); u.bezierCurveTo(-60, -40, 60, -40, 66, 0); u.bezierCurveTo(74, 50, 50, 100, 0, 104); u.bezierCurveTo(-50, 100, -74, 50, -66, 0); u.closePath();
    ctx.fillStyle = renk; ctx.fill(u); ctx.stroke(u);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, -6); ctx.quadraticCurveTo(0, -24, 40, -6); ctx.stroke();
    ctx.strokeStyle = karis(renk, '#000000', 0.25); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-50, 30); ctx.quadraticCurveTo(0, 46, 50, 30); ctx.stroke();
    if (ponpon) { ctx.fillStyle = '#fbd0df'; ctx.strokeStyle = '#3b1626'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 12, 34, 0, TAU); ctx.fill(); ctx.stroke(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 14, 12 + Math.sin(a) * 14); ctx.lineTo(Math.cos(a) * 28, 12 + Math.sin(a) * 28); ctx.stroke(); } }
    ctx.restore();
  };
  terlik(225, 1020, 1.08, '#e996b2', false, false); terlik(385, 1020, 1.08, '#e996b2', false, true);
  terlik(690, 1035, 0.96, '#f2a6c0', true, false); terlik(840, 1035, 0.96, '#f2a6c0', true, true);
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,230,180,0.3)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  vinyet(ctx, 0.5, '#0a0605', W, H, 0.36);
}

/* ---------- bitiş kartı: Nehir'in boya kalemi çizimi ---------- */
const _cizgiler = (() => {
  const r = rng(2024);
  const tit = (pts, a = 3) => pts.map(([x, y]) => [x + (r() - 0.5) * a, y + (r() - 0.5) * a]);
  const cizgi = (pts, n = 6) => { const o = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) o.push([lerp(pts[i][0], pts[i + 1][0], k / n), lerp(pts[i][1], pts[i + 1][1], k / n)]); o.push(pts[pts.length - 1]); return tit(o); };
  const daire = (cx, cy, rx, ry, n = 26) => { const o = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return tit(o, 2); };
  const C = [];
  const ekle = (renk, w, pts) => C.push({ renk, w, pts });
  // ev (içinde merdiven)
  ekle('#c0392b', 6, cizgi([[150, 1190], [150, 760], [540, 470], [930, 760], [930, 1190], [150, 1190]]));
  const bas = []; let x = 200, y = 1190; bas.push([x, y]); for (let i = 0; i < 7; i++) { y -= 58; bas.push([x, y]); x += 62; bas.push([x, y]); } bas.push([x + 120, y]);
  ekle('#8e5b3a', 6, cizgi(bas, 3));
  // ay
  ekle('#e3b23c', 6, daire(925, 360, 50, 50));
  // insan figürü: kafa, gövde (üçgen elbise), kollar, ayaklar
  const insan = (cx, ty, s, govde, sac, ayak, yas) => {
    ekle('#e0a07e', 5, daire(cx, ty + 22 * s, 22 * s, 22 * s, 20));
    if (sac === 'topuz') ekle('#8f8f8f', 5, daire(cx, ty - 4 * s, 12 * s, 9 * s, 12));
    if (sac === 'kisa') ekle('#222222', 6, cizgi([[cx - 24 * s, ty + 26 * s], [cx - 20 * s, ty + 4 * s], [cx, ty - 2 * s], [cx + 20 * s, ty + 4 * s], [cx + 24 * s, ty + 26 * s]], 3));
    if (sac === 'uzun') ekle('#4b2e22', 6, cizgi([[cx - 22 * s, ty + 60 * s], [cx - 24 * s, ty + 10 * s], [cx, ty - 2 * s], [cx + 24 * s, ty + 10 * s], [cx + 22 * s, ty + 60 * s]], 3));
    if (sac === 'orgu') { ekle('#8a5532', 5, cizgi([[cx - 22 * s, ty + 24 * s], [cx - 30 * s, ty + 60 * s]], 3)); ekle('#8a5532', 5, cizgi([[cx + 22 * s, ty + 24 * s], [cx + 30 * s, ty + 60 * s]], 3)); }
    ekle(govde, 6, cizgi([[cx, ty + 46 * s], [cx - 34 * s, ty + 120 * s], [cx + 34 * s, ty + 120 * s], [cx, ty + 46 * s]], 4));
    ekle(govde, 5, cizgi([[cx - 14 * s, ty + 64 * s], [cx - 40 * s, ty + 92 * s]], 3)); ekle(govde, 5, cizgi([[cx + 14 * s, ty + 64 * s], [cx + 40 * s, ty + 92 * s]], 3));
    ekle(ayak, 8, cizgi([[cx - 20 * s, ty + 126 * s], [cx - 8 * s, ty + 126 * s]], 2)); ekle(ayak, 8, cizgi([[cx + 8 * s, ty + 126 * s], [cx + 20 * s, ty + 126 * s]], 2));
    if (yas) { ekle('#3d78c8', 4, cizgi([[cx - 8 * s, ty + 26 * s], [cx - 10 * s, ty + 44 * s]], 2)); ekle('#3d78c8', 4, cizgi([[cx + 8 * s, ty + 26 * s], [cx + 10 * s, ty + 44 * s]], 2)); }
  };
  insan(250, 1046, 1.0, '#2f8f5b', 'uzun', '#8d9aa8', true);      // anne
  insan(335, 1100, 0.65, '#e8c13b', 'orgu', '#bbbbbb', false);    // Nehir
  insan(700, 640, 1.0, '#6a2632', 'topuz', '#ff6fa6', false);     // kaynana
  insan(800, 640, 1.0, '#7b4a8c', 'kisa', '#ff6fa6', false);      // görümce
  // şişe + damlalar (merdivende)
  ekle('#c9a227', 5, cizgi([[440, 1000], [440, 950], [452, 935], [464, 950], [464, 1000], [440, 1000]], 3));
  ekle('#c9a227', 5, daire(470, 1030, 6, 9, 10)); ekle('#c9a227', 5, daire(410, 1060, 5, 8, 10));
  // kocaman soru işareti
  ekle('#d62828', 10, cizgi([[705, 520], [718, 470], [760, 452], [802, 470], [806, 515], [770, 550], [756, 590], [756, 608]], 5));
  ekle('#d62828', 10, daire(756, 636, 7, 7, 10));
  // çimen
  ekle('#5aa55a', 5, cizgi([[80, 1196], [1000, 1200]], 34));
  return C;
})();
function sonKart(ctx, t, lt, sure) {
  ctx.fillStyle = '#f6f1e3'; ctx.fillRect(0, 0, W, H);
  const r = rng(8); ctx.fillStyle = 'rgba(160,140,100,0.06)'; for (let i = 0; i < 400; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  // çizgiler sırayla
  const toplam = _cizgiler.reduce((s, c) => s + c.pts.length, 0), hiz = toplam / 5.2;
  let kalan = lt * hiz;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const c of _cizgiler) {
    if (kalan <= 0) break;
    const n = Math.min(c.pts.length, Math.floor(kalan)); kalan -= c.pts.length;
    if (n < 2) continue;
    for (const [dx, dy, a] of [[0, 0, 0.9], [1.4, 0.8, 0.45], [-1, 1.2, 0.35]]) {
      ctx.strokeStyle = rgba(c.renk, a); ctx.lineWidth = c.w * (a > 0.5 ? 1 : 0.6);
      ctx.beginPath(); ctx.moveTo(c.pts[0][0] + dx, c.pts[0][1] + dy); for (let i = 1; i < n; i++) ctx.lineTo(c.pts[i][0] + dx, c.pts[i][1] + dy); ctx.stroke();
    }
  }
  // yazılar
  const yaz = (metin, x, y, font, renk, bas, aralik = 0) => {
    const a = clamp((lt - bas) / 0.6); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.font = font; ctx.fillStyle = renk; ctx.textAlign = 'center';
    if (aralik) { ctx.letterSpacing = aralik + 'px'; }
    ctx.fillText(metin, x, y + (1 - eo(a)) * 10); ctx.restore();
  };
  yaz('Merdivende biri vardı...', W / 2, 1400, '400 64px "Patrick Hand"', '#2b2b2b', 5.0);
  yaz('2. BÖLÜM YAKINDA', W / 2, 1515, '400 52px "Patrick Hand"', '#c0392b', 6.2, 3);
  yaz('MERDİVENDEKİ YAĞ', W / 2, 1600, '700 36px "Lora"', '#5a5450', 7.0, 9);
}

// YEŞİL PERİ — mekânlar: gece masası, yatakhane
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
// ---------------------------------------------------------------- çay masası (anı): gece penceresi, sarkan lamba, iki sandalye
const DRT = { zemin: 1680, oturak: 1450, masa: 1352, adamX: 290, nesX: 790 };
function geceGok(ctx, x, y, w, h, t) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1c2444'); g.addColorStop(1, '#3a4672');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const r = rastgele(5);
  for (let i = 0; i < 16; i++) { const a = 0.35 + 0.3 * Math.sin(t * 0.8 + i * 1.7); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(x + r() * w, y + r() * h * 0.5, 3, 3); }
  daire(ctx, x + w * 0.8, y + h * 0.2, Math.min(w, h) * 0.07, '#f4ecc8', 0);
  const n = Math.max(4, Math.round(w / 90));
  for (let i = 0; i < n; i++) {
    const bw = w / n + 8, bx = x + i * (w / n) - 4, bh = h * (0.28 + 0.22 * r()), by = y + h - bh;
    ctx.fillStyle = i % 2 ? '#2a3152' : '#262c4a'; ctx.fillRect(bx, by, bw, bh);
    for (let k = 0; k < 6; k++) {
      const wx = bx + 10 + (k % 2) * (bw / 2 - 4), wy = by + 16 + Math.floor(k / 2) * 38;
      if (wy > y + h - 18) continue;
      ctx.fillStyle = r() < 0.6 ? '#f2d98a' : '#1a1f34'; ctx.fillRect(wx, wy, 18, 22);
    }
  }
  ctx.restore();
}
function lambaIsigi(ctx, x, y, r, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, `rgba(255,200,120,${0.3 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
function masaOdasi(ctx, t) {
  ctx.fillStyle = '#c98e6e'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = 'rgba(120,60,40,0.12)'; for (let x = -680; x < W + 700; x += 110) ctx.fillRect(x, -700, 46, DRT.zemin + 700);
  // lambri
  ctx.beginPath(); ctx.rect(-700, 1180, W + 1400, DRT.zemin - 1180); boya(ctx, '#8e5a44', KONTUR, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.1)'; for (let x = -660; x < W + 700; x += 120) ctx.fillRect(x, 1200, 6, DRT.zemin - 1220);
  ctx.beginPath(); ctx.rect(-700, 1166, W + 1400, 22); boya(ctx, '#a86e52', KONTUR, 5);
  // pencere: geniş, dikdörtgen, ortası kayıtlı; yanlarda perde
  const px = 250, py = 360, pw = 580, ph = 640;
  ctx.beginPath(); ctx.rect(px - 22, py - 22, pw + 44, ph + 44); boya(ctx, '#f1e6d2', KONTUR, 7);
  geceGok(ctx, px, py, pw, ph, t);
  ctx.beginPath(); ctx.rect(px, py, pw, ph); boya(ctx, null, KONTUR, 6);
  ctx.strokeStyle = '#f1e6d2'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.moveTo(px, py + ph * 0.42); ctx.lineTo(px + pw, py + ph * 0.42); ctx.stroke();
  ctx.beginPath(); ctx.rect(px - 40, py + ph + 18, pw + 80, 26); boya(ctx, '#f1e6d2', KONTUR, 6);
  for (const [a, b] of [[px - 120, px + 30], [px + pw - 30, px + pw + 120]]) {
    ctx.beginPath(); ctx.moveTo(a, py - 60); ctx.lineTo(b, py - 60); ctx.quadraticCurveTo(b - 14, py + 300, b + 8, py + ph + 150); ctx.lineTo(a - 8, py + ph + 150); ctx.quadraticCurveTo(a + 14, py + 300, a, py - 60); ctx.closePath();
    boya(ctx, '#5e7a6a', KONTUR, 6);
    ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 6; for (let k = 1; k < 3; k++) { const xx = kar(a, b, k / 3); ctx.beginPath(); ctx.moveTo(xx, py - 50); ctx.quadraticCurveTo(xx - 6, py + 300, xx + 4, py + ph + 140); ctx.stroke(); }
  }
  ctx.beginPath(); ctx.rect(px - 150, py - 76, pw + 300, 18); boya(ctx, '#7a5236', KONTUR, 5);
  // zemin
  ctx.fillStyle = '#6e4a38'; ctx.fillRect(-700, DRT.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, DRT.zemin); ctx.lineTo(W + 700, DRT.zemin); boya(ctx, null, KONTUR, 6);
  // sandalye arkalıkları
  for (const x of [DRT.adamX, DRT.nesX]) {
    for (const s of [-1, 1]) tup(ctx, [[x + s * 120, DRT.oturak + 230], [x + s * 120, 1120]], 22, '#8a5232');
    ctx.beginPath(); ctx.roundRect(x - 140, 1110, 280, 60, 22); boya(ctx, '#9a6040', KONTUR, 6);
    ctx.beginPath(); ctx.roundRect(x - 150, DRT.oturak - 10, 300, 44, 14); boya(ctx, '#9a6040', KONTUR, 6);
  }
}
// sarkan lamba: ışık havuzu (yavaşça nefes alır)
function sarkanLamba(ctx, t, x = 540, y = 420) {
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, y - 60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 30, y - 70); ctx.lineTo(x + 30, y - 70); ctx.lineTo(x + 120, y); ctx.lineTo(x - 120, y); ctx.closePath(); boya(ctx, '#f0c45a', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(x, y, 120, 16, 0, 0, Math.PI); boya(ctx, '#fff1c0', KONTUR, 5);
  lambaIsigi(ctx, x, y + 120, 620 * (1 + 0.015 * Math.sin(t * 0.9)), 1);
}

// ---------------------------------------------------------------- yatakhane (gece): koyu petrol duvar, solda çift katlı ranza, sağda kapı, komodinde çalar saat
const YTK = { zemin: 1680, alt: 1420, ust: 960, kapiX: 700, kapiW: 280 };
function yatakhane(ctx, t, kapi = 0, sabah = 0) {
  ctx.fillStyle = renkKar('#24404a', '#6a8a90', sabah); ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let x = -680; x < W + 700; x += 90) ctx.fillRect(x, -700, 40, YTK.zemin + 700);
  // pencere (üst orta): ay ışığı ya da sabah
  ctx.beginPath(); ctx.rect(430, 280, 220, 240); boya(ctx, renkKar('#1c2444', '#cfe6f2', sabah), KONTUR, 7);
  if (sabah < 0.5) daire(ctx, 600, 330, 22, '#f4ecc8', 0);
  ctx.strokeStyle = '#d8d0c0'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(540, 280); ctx.lineTo(540, 520); ctx.stroke();
  // afiş (genel konser)
  ctx.beginPath(); ctx.rect(160, 300, 200, 270); boya(ctx, '#e8dcc4', KONTUR, 6);
  daire(ctx, 260, 400, 54, '#e0a040', 5); ctx.fillStyle = KONTUR; ctx.fillRect(190, 480, 140, 16); ctx.fillRect(210, 510, 100, 12);
  // kapı: kasa + kanat (kapi 0 kapalı → 1 açık: kanat daralır, arkası aydınlık)
  const { kapiX: kx, kapiW: kw } = YTK;
  ctx.beginPath(); ctx.rect(kx - 20, 640, kw + 40, YTK.zemin - 640); boya(ctx, '#5a3a26', KONTUR, 7);
  const ac = sinirla(kapi);
  const g = ctx.createLinearGradient(0, 660, 0, YTK.zemin); g.addColorStop(0, '#f6e6b0'); g.addColorStop(1, '#e0c080');
  ctx.fillStyle = g; ctx.fillRect(kx, 660, kw, YTK.zemin - 660);
  const w = kw * (1 - 0.82 * ac);
  ctx.beginPath(); ctx.rect(kx + kw - w, 660, w, YTK.zemin - 660); boya(ctx, '#b07a4e', KONTUR, 6);
  if (w > 60) { ctx.beginPath(); ctx.rect(kx + kw - w + 30, 720, w - 60, 360); boya(ctx, null, rgba(KONTUR, 0.5), 4); daire(ctx, kx + kw - w + 34, 1200, 13, '#e2c04a', 4); }
  // zemin + halı
  ctx.fillStyle = renkKar('#3a2a22', '#8a6448', sabah); ctx.fillRect(-700, YTK.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, YTK.zemin); ctx.lineTo(W + 700, YTK.zemin); boya(ctx, null, KONTUR, 6);
  if (ac > 0.02) { ctx.save(); ctx.globalAlpha = 0.35 * ac; ctx.fillStyle = '#f6e6b0'; ctx.beginPath(); ctx.moveTo(kx, YTK.zemin); ctx.lineTo(kx + kw, YTK.zemin); ctx.lineTo(kx + kw - 200, YTK.zemin + 300); ctx.lineTo(kx - 300, YTK.zemin + 300); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // ranza: dikmeler + üst yatak (alt yatak ranzaOn ile önde)
  for (const x of [-60, 560]) tup(ctx, [[x, 700], [x, YTK.zemin]], 26, '#8a8e98');
  ctx.beginPath(); ctx.roundRect(-80, YTK.ust, 660, 60, 14); boya(ctx, '#9aa0aa', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-60, YTK.ust - 50, 620, 56, 22); boya(ctx, '#d8d4c8', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(-40, YTK.alt - 40, 580, 50, 20); boya(ctx, '#d8d4c8', KONTUR, 5);
  if (sabah < 1) { ctx.fillStyle = `rgba(10,20,40,${0.28 * (1 - sabah)})`; ctx.fillRect(-700, -700, W + 1400, 3200); }
}
function ranzaOn(ctx) {
  ctx.beginPath(); ctx.roundRect(-80, YTK.alt + 10, 660, 64, 14); boya(ctx, '#9aa0aa', KONTUR, 6);
  for (const x of [-60, 560]) tup(ctx, [[x, YTK.alt - 20], [x, YTK.zemin]], 26, '#8a8e98');
}
// komodin + çalar saat (hiz: akrep/yelkovan hızı)
function komodin(ctx, x, t, hiz = 0.05) {
  ctx.beginPath(); ctx.rect(x - 120, YTK.zemin - 300, 240, 300); boya(ctx, '#7a5236', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x - 100, YTK.zemin - 270, 200, 110); boya(ctx, null, rgba(KONTUR, 0.6), 4); daire(ctx, x, YTK.zemin - 215, 10, '#e2c04a', 3);
  const cx = x, cy = YTK.zemin - 400;
  for (const s of [-1, 1]) daire(ctx, cx + s * 56, cy - 84, 24, '#6a9aa8', 5);
  daire(ctx, cx, cy, 96, '#6a9aa8', 7); daire(ctx, cx, cy, 78, '#fbf6ea', 5);
  ctx.strokeStyle = KONTUR; ctx.lineCap = 'round';
  for (const [u, l, k] of [[t * hiz, 40, 8], [t * hiz * 12, 62, 6]]) { ctx.lineWidth = k; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(u) * l, cy - Math.cos(u) * l); ctx.stroke(); }
  daire(ctx, cx, cy, 8, KONTUR, 0);
}
// gece masası (önde): örtü; o = {sise, kadeh: [dolu1, dolu2], para}
function periMasa(ctx, t, o = {}) {
  const y = DRT.masa, x0 = 360, x1 = 720;
  for (const x of [x0 + 40, x1 - 40]) tup(ctx, [[x, y + 20], [x, DRT.zemin + 10]], 18, '#6a3e26');
  ctx.beginPath(); ctx.roundRect(x0 - 20, y - 12, x1 - x0 + 40, 30, 10); boya(ctx, '#8a5232', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(x0 - 10, y + 6); ctx.lineTo(x1 + 10, y + 6); ctx.lineTo(x1 + 4, y + 150);
  for (let k = 0; k <= 8; k++) { const xx = kar(x1 + 4, x0 - 4, k / 8); ctx.quadraticCurveTo(xx + 20, y + 172, xx, y + 150); }
  ctx.closePath(); boya(ctx, '#e8dcc0', KONTUR, 5);
  ctx.fillStyle = 'rgba(120,80,60,0.18)'; for (let k = 0; k < 6; k++) ctx.fillRect(x0 + k * 64, y + 10, 30, 140);
  if (o.para) for (let k = 0; k < 4; k++) kagitPara(ctx, 640 + k * 4, y - 6 - k * 8, 0.8, 0.05 * k, o.para);
  if (o.sise !== false) periSise(ctx, 540, y, 0.62, t, o.sise === undefined ? 1 : o.sise);
  const kd = o.kadeh || [0, 0];
  if (kd[0] !== null) kadeh(ctx, 440, y, 0.9, kd[0]);
  if (kd[1] !== null) kadeh(ctx, 660 - (o.para ? 80 : 0), y, 0.9, kd[1]);
}

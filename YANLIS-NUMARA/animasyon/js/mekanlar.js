// YANLIŞ NUMARA — mekânlar: televizyon izlenen akşam salonu (ekranda canlı yayın), yayın stüdyosu (ekran içi),
// aranan kadının evi. Renkler düz ve sakin (göz yormasın); kanal adı / logo yok, ekran ışığı titremez.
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

// ---------------------------------------------------------------- akşam salonu
const SALON = { zemin: 1530, tv: { x: 40, y: 480, w: 680, h: 383 }, koltuk: { x0: 640, x1: 1120, oturak: 1300 } };
function salonDuvar(ctx, t) {
  ctx.fillStyle = '#6f7466'; ctx.fillRect(-700, -700, W + 1400, SALON.zemin + 700);
  ctx.fillStyle = rgba('#80857a', 0.8);                     // duvar kâğıdı deseni
  for (let y = -660; y < SALON.zemin; y += 70) for (let x = -680 + ((y / 70) % 2 ? 35 : 0); x < W + 700; x += 70) { ctx.beginPath(); ctx.ellipse(x, y, 9, 14, 0, 0, Math.PI * 2); ctx.fill(); }
  const tv = SALON.tv;                                      // ekranın duvara düşen sabit pembe ışığı
  const g = ctx.createRadialGradient(tv.x + tv.w / 2, tv.y + tv.h / 2, 60, tv.x + tv.w / 2, tv.y + tv.h / 2, 720); g.addColorStop(0, 'rgba(120,150,255,0.24)'); g.addColorStop(1, 'rgba(120,150,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-700, -300, 2000, 2000);
  // raf (sağ üst)
  ctx.beginPath(); ctx.rect(800, 330, 300, 24); boya(ctx, '#7a5a3c', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(840, 250, 70, 80, 8); boya(ctx, '#d8d2c6', KONTUR, 5); daireKumesi(ctx, [[875, 230, 34], [850, 245, 26], [900, 245, 26]], '#5f9a5a', 5);
  ctx.beginPath(); ctx.rect(960, 236, 90, 94); boya(ctx, '#c9a23a', KONTUR, 5); ctx.beginPath(); ctx.rect(975, 251, 60, 64); boya(ctx, '#bfe0f0', KONTUR, 4);
  // zemin
  ctx.fillStyle = '#5a4438'; ctx.fillRect(-700, SALON.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, SALON.zemin); ctx.lineTo(W + 700, SALON.zemin); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(620, SALON.zemin + 130, 560, 90, 0, 0, Math.PI * 2); boya(ctx, '#8a4a4a', KONTUR, 6);
}
// televizyon + sehpası; ekran içi: ciz(ctx) 1080×608 sanal düzlemde çizer
function televizyon(ctx, ciz) {
  const tv = SALON.tv;
  ctx.beginPath(); ctx.roundRect(tv.x - 60, tv.y + tv.h + 70, tv.w + 120, 210, 14); boya(ctx, '#8a5a3c', KONTUR, 7);
  ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.lineWidth = 5; ctx.strokeRect(tv.x - 30, tv.y + tv.h + 100, tv.w / 2, 150); ctx.strokeRect(tv.x + tv.w / 2 + 30, tv.y + tv.h + 100, tv.w / 2, 150);
  tup(ctx, [[tv.x + tv.w / 2, tv.y + tv.h], [tv.x + tv.w / 2, tv.y + tv.h + 70]], 40, '#2a2a30');
  ctx.beginPath(); ctx.roundRect(tv.x - 16, tv.y - 16, tv.w + 32, tv.h + 32, 14); boya(ctx, '#1c1c22', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.rect(tv.x, tv.y, tv.w, tv.h); ctx.clip(); ctx.translate(tv.x, tv.y); ctx.scale(tv.w / 1080, tv.h / 608);
  ciz(ctx); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.moveTo(tv.x, tv.y); ctx.lineTo(tv.x + tv.w * 0.45, tv.y); ctx.lineTo(tv.x + tv.w * 0.2, tv.y + tv.h); ctx.lineTo(tv.x, tv.y + tv.h); ctx.fill();
}
function salonKoltuk(ctx) {
  const k = SALON.koltuk, o = k.oturak;
  ctx.beginPath(); ctx.roundRect(k.x0, o - 300, k.x1 - k.x0, 330, 40); boya(ctx, '#6a5a4a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(k.x0 - 10, o - 20, k.x1 - k.x0 + 20, 140, 30); boya(ctx, '#7a6a58', KONTUR, 7);
  ctx.beginPath(); ctx.rect(k.x0 + 10, o + 120, k.x1 - k.x0 - 20, SALON.zemin - o - 120); boya(ctx, '#5a4a3c', KONTUR, 7);
}
function salonKoltukKol(ctx) { const k = SALON.koltuk, o = k.oturak; for (const x of [k.x0 - 50, k.x1 - 40]) { ctx.beginPath(); ctx.roundRect(x, o - 140, 90, SALON.zemin - o + 140, 32); boya(ctx, '#62523f', KONTUR, 7); } }

// ---------------------------------------------------------------- yayın stüdyosu (ekran içi, 1080×608)
function studyoFon(ctx) {
  const g = ctx.createLinearGradient(0, 0, 1080, 608); g.addColorStop(0, '#3e6aa8'); g.addColorStop(1, '#5a4a9a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 608);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(180 + k * 160, 120 + (k % 2) * 60, 50 + (k % 3) * 18, 0, Math.PI * 2); ctx.fill(); }
}
function studyoMasa(ctx, x0, x1) { ctx.beginPath(); ctx.roundRect(x0, 470, x1 - x0, 160, 16); boya(ctx, '#f4f0f6', KONTUR, 6); ctx.fillStyle = rgba('#3e6aa8', 0.6); ctx.fillRect(x0, 520, x1 - x0, 22); }
// telefon bağlantısı kutusu (ekran içi): içinde aranan kadın evinde
function baglantiKutusu(ctx, x, y, w, h, ciz, kesik) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 8, y + 10, w, h);
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, '#3a3a50', '#ffffff', 8);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ciz(ctx); ctx.restore();
  if (kesik > 0) {
    ctx.fillStyle = `rgba(40,40,56,${0.9 * kesik})`; ctx.fillRect(x, y, w, h);
    ctx.save(); ctx.globalAlpha = kesik; yaziKonturlu(ctx, 'BAĞLANTI', x + w / 2, y + h / 2 - 34, 54, '#ffffff', 9); yaziKonturlu(ctx, 'KESİLDİ', x + w / 2, y + h / 2 + 34, 54, '#ffffff', 9); ctx.restore();
  }
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, null, '#ffffff', 8);
}

// ---------------------------------------------------------------- aranan kadının evi
function arananEv(ctx, t, x0 = -700, w = W + 1400, zemin = 1560) {
  ctx.fillStyle = '#f0d9c4'; ctx.fillRect(x0, -700, w, zemin + 700);
  ctx.fillStyle = rgba('#e2b8a0', 0.8);
  for (let y = -660; y < zemin; y += 110) for (let x = x0 + 40 + ((y / 110) % 2 ? 55 : 0); x < x0 + w; x += 110) { daireKumesi(ctx, [[x - 9, y, 9], [x + 9, y, 9], [x, y - 9, 9], [x, y + 9, 9]], '#e8c2aa', 0); daire(ctx, x, y, 5, '#d99a7a', 0); }
  ctx.fillStyle = '#9a7a5a'; ctx.fillRect(x0, zemin, w, 1200);
  ctx.beginPath(); ctx.moveTo(x0, zemin); ctx.lineTo(x0 + w, zemin); boya(ctx, null, KONTUR, 6);
}
// duvardaki çerçeveli fotoğraf (rahmetli anne; köşede siyah kurdele)
function vefatFotografi(ctx, x, y, s, alfa = 1) {
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-110, -140, 220, 280); boya(ctx, '#8a5a3c', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-88, -118, 176, 236); boya(ctx, '#e8e0d0', KONTUR, 5);
  daire(ctx, 0, -20, 46, '#e6c0a0', 5);
  ctx.beginPath(); ctx.moveTo(-52, -20); ctx.bezierCurveTo(-60, -90, 60, -90, 52, -20); ctx.quadraticCurveTo(56, 40, 40, 70); ctx.lineTo(-40, 70); ctx.quadraticCurveTo(-56, 40, -52, -20); ctx.closePath(); boya(ctx, '#d8d4cc', KONTUR, 5);
  daire(ctx, 0, -14, 40, '#e6c0a0', 4);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 15, -18, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 2, 12, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-60, 118); ctx.quadraticCurveTo(0, 60, 60, 118); boya(ctx, '#b08a9a', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(60, -140); ctx.lineTo(110, -140); ctx.lineTo(110, -90); ctx.closePath(); ctx.fillStyle = '#2a2a2e'; ctx.fill();
  ctx.restore();
}

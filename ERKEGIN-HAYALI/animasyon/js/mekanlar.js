// ERKEĞİN HAYALİ — mekânlar: sahne (mavi perde + gri deri kanepe), akşamüstü sahil (deniz, korkuluk, bank, fener).
// Renkler düz ve doygunluğu düşük; arka planlar sade (göz yormasın). Dünya ölçüsü: 1080 genişlik.

// ---------------------------------------------------------------- sahne
function perdeSahne(ctx, t) {
  ctx.fillStyle = '#23268f'; ctx.fillRect(-500, -500, W + 1000, 2100);
  for (let x = -480, k = 0; x < W + 500; x += 70, k++) {          // pileler: açık/koyu şeritler
    const g = ctx.createLinearGradient(x, 0, x + 70, 0);
    g.addColorStop(0, '#2b30b0'); g.addColorStop(0.45, '#4148d0'); g.addColorStop(1, '#1d2080');
    ctx.fillStyle = g; ctx.fillRect(x, -500, 70, 2100);
  }
  const sp = ctx.createRadialGradient(540, 900, 60, 540, 950, 720);   // yumuşak spot
  sp.addColorStop(0, 'rgba(170,180,255,0.35)'); sp.addColorStop(1, 'rgba(170,180,255,0)');
  ctx.fillStyle = sp; ctx.fillRect(-500, -500, W + 1000, 2100);
  // gri deri kanepe (arkada, alçak, uzun): arkalık + kolçaklar + metal ayaklar
  const ky = 1270, x0 = -420, x1 = 1500;
  ctx.beginPath(); ctx.roundRect(x0, ky, x1 - x0, 150, 40); boya(ctx, '#6c7182', KONTUR, 7);
  ctx.strokeStyle = 'rgba(40,42,56,0.35)'; ctx.lineWidth = 5;
  for (let x = x0 + 230; x < x1; x += 230) { ctx.beginPath(); ctx.moveTo(x, ky + 20); ctx.lineTo(x, ky + 140); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.roundRect(x0 + 20, ky + 14, x1 - x0 - 40, 22, 11); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x0 - 20, ky + 120, x1 - x0 + 40, 95, 26); boya(ctx, '#5c6172', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x0, ky + 132, x1 - x0, 16);
  for (const x of [-140, 260, 820, 1220]) { ctx.beginPath(); ctx.moveTo(x, ky + 215); ctx.lineTo(x - 10, 1500); boya(ctx, null, KONTUR, 14); ctx.beginPath(); ctx.moveTo(x, ky + 215); ctx.lineTo(x - 10, 1500); boya(ctx, null, '#c9ced6', 6); }
  // sahne zemini
  ctx.fillStyle = '#2a2b3a'; ctx.fillRect(-500, 1500, W + 1000, 900);
  ctx.strokeStyle = '#24252f'; ctx.lineWidth = 5;
  for (let k = 1; k < 8; k++) { const y = 1500 + 22 * k + 5 * k * k; ctx.beginPath(); ctx.moveTo(-500, y); ctx.lineTo(W + 500, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-500, 1500); ctx.lineTo(W + 500, 1500); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = 'rgba(200,205,255,0.10)'; ctx.beginPath(); ctx.ellipse(540, 1720, 420, 80, 0, 0, Math.PI * 2); ctx.fill();
}

// ---------------------------------------------------------------- sahil: gün batımı, deniz, karşı kıyı, korkuluk, fener, bank
const SAHIL = { ufuk: 860, korkuluk: 1080, zemin: 1160, oturak: 1335, bankX0: 200, bankX1: 900 };
function sahil(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, SAHIL.ufuk);
  g.addColorStop(0, '#8fa6d8'); g.addColorStop(0.55, '#e7b3b8'); g.addColorStop(1, '#f6cf9e');
  ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, SAHIL.ufuk + 600);
  // güneş (ufka yarı gömülü) + ince bulutlar (çok yavaş kayar)
  const gs = ctx.createRadialGradient(760, SAHIL.ufuk, 40, 760, SAHIL.ufuk, 260);
  gs.addColorStop(0, 'rgba(255,236,190,0.9)'); gs.addColorStop(1, 'rgba(255,236,190,0)');
  ctx.fillStyle = gs; ctx.fillRect(400, SAHIL.ufuk - 300, 720, 300);
  ctx.beginPath(); ctx.arc(760, SAHIL.ufuk, 95, Math.PI, 0); ctx.fillStyle = '#fbe0a6'; ctx.fill();
  ctx.fillStyle = 'rgba(255,245,235,0.65)';
  for (const [x, y, w] of [[180, 260, 260], [620, 180, 200], [930, 330, 240], [-60, 480, 220]]) {
    const xx = x + t * 4; ctx.beginPath(); ctx.roundRect(xx - w / 2, y, w, 26, 13); ctx.fill(); ctx.beginPath(); ctx.roundRect(xx - w / 2 + 50, y - 22, w * 0.5, 26, 13); ctx.fill();
  }
  // karşı kıyı: alçak tepeler + küçük binalar (soluk)
  ctx.fillStyle = '#b897b4';
  ctx.beginPath(); ctx.moveTo(-600, SAHIL.ufuk); ctx.quadraticCurveTo(-200, SAHIL.ufuk - 90, 200, SAHIL.ufuk - 40); ctx.quadraticCurveTo(420, SAHIL.ufuk - 70, 560, SAHIL.ufuk - 20); ctx.lineTo(560, SAHIL.ufuk); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a786a6';
  for (const [x, w, h] of [[-80, 50, 60], [-20, 40, 90], [30, 60, 50], [110, 45, 75], [170, 55, 45], [250, 40, 60], [300, 50, 38]]) ctx.fillRect(x, SAHIL.ufuk - 40 - h + 20, w, h);
  // deniz
  const d = ctx.createLinearGradient(0, SAHIL.ufuk, 0, SAHIL.korkuluk);
  d.addColorStop(0, '#9fb6d6'); d.addColorStop(1, '#6f93c0');
  ctx.fillStyle = d; ctx.fillRect(-600, SAHIL.ufuk, W + 1200, SAHIL.korkuluk - SAHIL.ufuk + 40);
  ctx.fillStyle = 'rgba(255,236,190,0.45)';                       // güneşin denizdeki yansıması
  for (let k = 0; k < 6; k++) { const y = SAHIL.ufuk + 18 + k * 34, w = 150 - k * 14; ctx.beginPath(); ctx.roundRect(760 - w / 2 + Math.sin(t * 0.8 + k) * 10, y, w, 9, 4); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let k = 0; k < 9; k++) {                                   // yavaşça kayan dalga çizgileri
    const y = SAHIL.ufuk + 40 + (k * 23) % 180, x = ((k * 211 + t * 12) % 1500) - 300;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 8, x + 60, y); ctx.stroke();
  }
  // fener (solda)
  ctx.beginPath(); ctx.rect(48, 420, 24, SAHIL.zemin - 420); boya(ctx, '#3f4656', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(60, 430); ctx.quadraticCurveTo(60, 380, 120, 380); boya(ctx, null, KONTUR, 14); ctx.beginPath(); ctx.moveTo(60, 430); ctx.quadraticCurveTo(60, 380, 120, 380); boya(ctx, null, '#3f4656', 7);
  const fl = ctx.createRadialGradient(130, 410, 6, 130, 410, 90); fl.addColorStop(0, 'rgba(255,236,170,0.7)'); fl.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = fl; ctx.fillRect(40, 320, 180, 180);
  ctx.beginPath(); ctx.moveTo(105, 380); ctx.lineTo(155, 380); ctx.lineTo(145, 420); ctx.lineTo(115, 420); ctx.closePath(); boya(ctx, '#fbe7a8', KONTUR, 5);
  // korkuluk
  ctx.beginPath(); ctx.roundRect(-600, SAHIL.korkuluk - 14, W + 1200, 18, 9); boya(ctx, '#e9e4dc', KONTUR, 6);
  for (let x = -560; x < W + 600; x += 90) { ctx.beginPath(); ctx.rect(x, SAHIL.korkuluk, 12, SAHIL.zemin - SAHIL.korkuluk); boya(ctx, '#e9e4dc', KONTUR, 4); }
  ctx.beginPath(); ctx.roundRect(-600, SAHIL.korkuluk + 40, W + 1200, 12, 6); boya(ctx, '#e9e4dc', KONTUR, 4);
  // kaldırım
  ctx.fillStyle = '#d9c8aa'; ctx.fillRect(-600, SAHIL.zemin, W + 1200, 1400);
  ctx.beginPath(); ctx.moveTo(-600, SAHIL.zemin); ctx.lineTo(W + 600, SAHIL.zemin); boya(ctx, null, KONTUR, 6);
  ctx.strokeStyle = 'rgba(120,96,70,0.22)'; ctx.lineWidth = 4;
  for (let y = SAHIL.zemin + 60; y < 2400; y += 90) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(W + 600, y); ctx.stroke(); }
}
// bank arkalığı (oturanlardan önce) ve oturak + ayaklar (oturanların bacaklarından önce)
function bankArka(ctx) {
  const { bankX0: x0, bankX1: x1, oturak: o } = SAHIL;
  for (const x of [x0 + 40, x1 - 40]) { ctx.beginPath(); ctx.rect(x - 12, o - 250, 24, 260); boya(ctx, '#4a4e58', KONTUR, 6); }
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.roundRect(x0 - 10, o - 240 + k * 62, x1 - x0 + 20, 46, 10); boya(ctx, k % 2 ? '#b07a4e' : '#bf8857', KONTUR, 6); }
}
function bankOturak(ctx) {
  const { bankX0: x0, bankX1: x1, oturak: o } = SAHIL;
  for (const x of [x0 + 40, x1 - 40]) { ctx.beginPath(); ctx.moveTo(x - 30, o + 10); ctx.lineTo(x - 50, o + 190); ctx.moveTo(x + 30, o + 10); ctx.lineTo(x + 50, o + 190); boya(ctx, null, KONTUR, 18); ctx.stroke(); ctx.strokeStyle = '#4a4e58'; ctx.lineWidth = 8; ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(x0 - 20, o - 4, x1 - x0 + 40, 36, 10); boya(ctx, '#c48d5b', KONTUR, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(x0 - 10, o, x1 - x0 + 20, 8);
}

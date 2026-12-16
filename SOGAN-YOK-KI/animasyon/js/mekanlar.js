// SOĞAN YOK Kİ — mekân: akşam, sıcak ışıklı mütevazı oturma odası (kanepe, duvar saati, perde, sini/sehpa)
// Renkler düz ve doygunluğu düşük; arka plan sade (göz yormasın).
const MR = {
  duvar: '#e3cfb4', duvarAlt: '#d7c0a2', desen: '#d9c3a5', supurgelik: '#9c6b45',
  kanepe: '#8c5b4b', kanepeIsik: '#a06b59', kanepeKoyu: '#734739', minder: '#c9a77e',
  hali: '#a8473c', haliKenar: '#7f3029', haliDesen: '#d9a15b',
  sini: '#ece7de', siniKenar: '#cfc7ba', perde: '#f1e2c8', perdeKoyu: '#e0ccab',
};

// dünya: 1080 genişlik; kanepe oturağı y=1250, halı 1360'tan sonra, sehpa önde (merkez 540, 1700)
const OTURAK = 1250;

function oda(ctx, t) {
  ctx.fillStyle = MR.duvar; ctx.fillRect(-500, -500, W + 1000, 1900);
  ctx.fillStyle = MR.desen;                                       // ince dikey duvar kâğıdı çizgileri
  for (let x = -480; x < W + 500; x += 70) ctx.fillRect(x, -500, 10, 1900);
  // pencere + tül perde (sağ), arkasından sıcak lamba ışığı
  const g = ctx.createRadialGradient(900, 520, 40, 900, 560, 520);
  g.addColorStop(0, 'rgba(255,214,150,0.55)'); g.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = g; ctx.fillRect(300, -100, 1200, 1300);
  ctx.beginPath(); ctx.roundRect(700, 230, 420, 22, 10); boya(ctx, '#8a5a3c', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(720, 250); for (let x = 720; x <= 1100; x += 38) ctx.quadraticCurveTo(x + 19, 262, x + 38, 250);
  ctx.lineTo(1100, 980); for (let x = 1100; x >= 720; x -= 38) ctx.quadraticCurveTo(x - 19, 994, x - 38, 980); ctx.closePath();
  boya(ctx, MR.perde, KONTUR, 5);
  ctx.strokeStyle = MR.perdeKoyu; ctx.lineWidth = 8; for (let x = 760; x < 1100; x += 76) { ctx.beginPath(); ctx.moveTo(x, 262); ctx.lineTo(x + 6, 975); ctx.stroke(); }
  // perdenin arkasındaki lamba: yumuşak ışık lekesi (kontursuz)
  const lg = ctx.createRadialGradient(905, 560, 0, 905, 560, 70); lg.addColorStop(0, 'rgba(255,246,220,0.95)'); lg.addColorStop(1, 'rgba(255,246,220,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(905, 560, 70, 0, Math.PI * 2); ctx.fill();
  // duvar saati (sol üst)
  ctx.save(); ctx.translate(250, 300);
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; ctx.lineTo(Math.cos(a) * 92, Math.sin(a) * 92); } ctx.closePath(); boya(ctx, '#6b4a33', KONTUR, 6);
  daire(ctx, 0, 0, 70, '#fbf6ea', 5);
  ctx.strokeStyle = KONTUR; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 56, Math.sin(a) * 56); ctx.lineTo(Math.cos(a) * 63, Math.sin(a) * 63); ctx.stroke(); }
  const dk = t * 0.25, sa = -0.9 + t * 0.02;
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(sa) * 34, Math.sin(sa) * 34); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(dk - 1.2) * 52, Math.sin(dk - 1.2) * 52); ctx.stroke();
  daire(ctx, 0, 0, 7, KONTUR, 0);
  ctx.restore();
  // çerçeveli küçük resim (orta)
  ctx.beginPath(); ctx.rect(470, 330, 150, 115); boya(ctx, '#b9895c', KONTUR, 6);
  ctx.beginPath(); ctx.rect(486, 346, 118, 83); boya(ctx, '#9fc3a6', KONTUR, 4);
  ctx.fillStyle = '#7fa886'; ctx.beginPath(); ctx.moveTo(486, 429); ctx.lineTo(530, 380); ctx.lineTo(560, 410); ctx.lineTo(585, 390); ctx.lineTo(604, 429); ctx.closePath(); ctx.fill();
  // süpürgelik + halı
  ctx.beginPath(); ctx.rect(-500, 1310, W + 1000, 26); boya(ctx, MR.supurgelik, KONTUR, 6);
  ctx.fillStyle = MR.hali; ctx.fillRect(-500, 1336, W + 1000, 1200);
  ctx.strokeStyle = MR.haliKenar; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-500, 1380); ctx.lineTo(W + 500, 1380); ctx.stroke();
  ctx.fillStyle = MR.haliDesen;
  for (let x = -480; x < W + 500; x += 90) { ctx.beginPath(); ctx.moveTo(x, 1380 - 9); ctx.lineTo(x + 9, 1380); ctx.lineTo(x, 1380 + 9); ctx.lineTo(x - 9, 1380); ctx.closePath(); ctx.fill(); }
  for (let y = 1480, s = 0; y < 2300; y += 150, s++) for (let x = -440 + (s % 2) * 110; x < W + 500; x += 220) {
    ctx.beginPath(); ctx.moveTo(x, y - 26); ctx.lineTo(x + 26, y); ctx.lineTo(x, y + 26); ctx.lineTo(x - 26, y); ctx.closePath(); ctx.fill();
  }
}

// kanepe: arkalık (insanlardan önce) ve ön kısım (oturanların bacaklarından önce değil, sonra çizilmez — bacaklar önde kalır)
function kanepeArka(ctx, x0, x1) {
  const w = x1 - x0;
  // arkalık
  ctx.beginPath(); ctx.roundRect(x0, 880, w, OTURAK + 60 - 880, 60); boya(ctx, MR.kanepe, KONTUR, 7);
  ctx.strokeStyle = MR.kanepeKoyu; ctx.lineWidth = 6;
  for (let x = x0 + w / 3; x < x1 - 50; x += w / 3) { ctx.beginPath(); ctx.moveTo(x, 910); ctx.lineTo(x, OTURAK); ctx.stroke(); }
  ctx.fillStyle = MR.kanepeIsik; ctx.beginPath(); ctx.roundRect(x0 + 24, 900, w - 48, 30, 15); ctx.fill();
  // oturak minderi: üst yüz (açık) + ön yüz; dizler ön kenarda, baldırlar ön yüzün önünden iner
  ctx.beginPath(); ctx.roundRect(x0 - 20, OTURAK - 12, w + 40, 150, 28); boya(ctx, MR.kanepeIsik, KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x0 - 16, OTURAK + 34, w + 32, 100, 22); boya(ctx, MR.kanepe, KONTUR, 6);
  ctx.strokeStyle = MR.kanepeKoyu; ctx.lineWidth = 5;
  for (let x = x0 + w / 3; x < x1 - 50; x += w / 3) { ctx.beginPath(); ctx.moveTo(x, OTURAK + 40); ctx.lineTo(x, OTURAK + 128); ctx.stroke(); }
  // taban
  ctx.beginPath(); ctx.roundRect(x0 - 6, OTURAK + 128, w + 12, 70, 14); boya(ctx, MR.kanepeKoyu, KONTUR, 6);
  // kolçaklar
  for (const x of [x0 - 80, x1 - 30]) { ctx.beginPath(); ctx.roundRect(x, 1070, 110, OTURAK + 200 - 1070, 40); boya(ctx, MR.kanepeKoyu, KONTUR, 7); }
}

// arkada ayakta duran / kanepenin arkasından bakan çocuklar için: kanepe arkalığının üst kenarı 880

// sini sehpa (ön planda): üstünde çay bardakları, çerez kâsesi, boş tabak
function sehpa(ctx, x, y, rx, ry, t, bos = true) {
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + ry * 1.9, rx * 0.8, ry * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - rx * 0.18, y); ctx.lineTo(x - rx * 0.28, y + ry * 1.9); ctx.lineTo(x + rx * 0.28, y + ry * 1.9); ctx.lineTo(x + rx * 0.18, y); ctx.closePath(); boya(ctx, '#7a4f35', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(x, y + 18, rx, ry, 0, 0, Math.PI * 2); boya(ctx, MR.siniKenar, KONTUR, 7);
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); boya(ctx, MR.sini, KONTUR, 7);
  ctx.strokeStyle = '#ddd5c7'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.82, ry * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
  // çay bardakları
  for (const [dx, dy] of [[-0.62, -0.1], [0.55, -0.2], [0.68, 0.25]]) cayBardagi(ctx, x + dx * rx, y + dy * ry, ry * 0.42);
  // çerez kâsesi
  ctx.beginPath(); ctx.ellipse(x - 0.25 * rx, y - 0.15 * ry, ry * 0.55, ry * 0.2, 0, 0, Math.PI); ctx.lineTo(x - 0.25 * rx - ry * 0.55, y - 0.15 * ry); boya(ctx, '#c98f5a', KONTUR, 5);
  ctx.fillStyle = '#9b6a3f'; for (const [a, b] of [[-0.3, -0.25], [-0.18, -0.3], [-0.24, -0.2], [-0.12, -0.22]]) { ctx.beginPath(); ctx.ellipse(x + a * rx, y + b * ry, ry * 0.09, ry * 0.06, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(x - 0.25 * rx, y - 0.15 * ry, ry * 0.55, ry * 0.12, 0, 0, Math.PI * 2); boya(ctx, null, KONTUR, 5);
  // boş tabak (soğan tabağı)
  ctx.beginPath(); ctx.ellipse(x + 0.12 * rx, y + 0.3 * ry, ry * 0.62, ry * 0.26, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(x + 0.12 * rx, y + 0.3 * ry, ry * 0.4, ry * 0.15, 0, 0, Math.PI * 2); boya(ctx, null, '#e2ddd3', 4);
}
const TABAK_MERKEZ = (x, y, rx, ry) => [x + 0.12 * rx, y + 0.3 * ry];

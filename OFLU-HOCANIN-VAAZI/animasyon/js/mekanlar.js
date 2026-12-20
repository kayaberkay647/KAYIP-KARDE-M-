// OFLU HOCANIN VAAZI — mekânlar: Karadeniz köy camisi, meyhane, yamaç, köy sokağı.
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
// ---------------------------------------------------------------- Karadeniz köy camisi (iç): çini kuşak, kemerli pencereler (yeşil yamaçlar), mihrap, minber, kürsü
const CMI = { zemin: 1660, kursuX: 270, kursuOturak: 1290 };
function karadenizManzara(ctx, x, y, w, h, t) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#c8d8e4'); g.addColorStop(1, '#eef2f0'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (const [dx, dy] of [[0.2, 0.12], [0.7, 0.2]]) { const cx = x + w * dx + 10 * Math.sin(t * 0.2), cy = y + h * dy; for (const [a, b, r] of [[0, 0, 26], [28, -10, 30], [56, 0, 24]]) { ctx.beginPath(); ctx.arc(cx + a, cy + b, r, 0, Math.PI * 2); ctx.fill(); } }
  ctx.fillStyle = '#5e8e56'; ctx.beginPath(); ctx.moveTo(x, y + h * 0.5); ctx.quadraticCurveTo(x + w * 0.4, y + h * 0.25, x + w, y + h * 0.45); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7aac62'; ctx.beginPath(); ctx.moveTo(x, y + h * 0.7); ctx.quadraticCurveTo(x + w * 0.6, y + h * 0.5, x + w, y + h * 0.66); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,110,50,0.6)'; ctx.lineWidth = 5; for (let k = 0; k < 4; k++) { const yy = y + h * (0.74 + k * 0.07); ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + w * 0.5, yy - 16, x + w, yy - 4); ctx.stroke(); }  // çay sıraları
  ctx.restore();
}
function camiIci(ctx, t) {
  ctx.fillStyle = '#f2ead8'; ctx.fillRect(-700, -700, W + 1400, CMI.zemin + 700);
  // çini kuşak
  ctx.beginPath(); ctx.rect(-700, 1060, W + 1400, 70); boya(ctx, '#3e8a9a', KONTUR, 5);
  for (let x = -680; x < W + 700; x += 70) { ctx.save(); ctx.translate(x + 35, 1095); ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.rect(-14, -14, 28, 28); boya(ctx, '#f2ead8', KONTUR, 3); ctx.restore(); }
  // kemerli pencereler
  for (const x of [-260, 120, 860, 1240]) {
    const w = 200, y = 420, h = 520;
    ctx.beginPath(); ctx.moveTo(x - 16, y + h + 16); ctx.lineTo(x - 16, y + 84); ctx.arc(x + w / 2, y + 84, w / 2 + 16, Math.PI, 0); ctx.lineTo(x + w + 16, y + h + 16); ctx.closePath(); boya(ctx, '#d8c8a4', KONTUR, 6);
    ctx.save(); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 84); ctx.arc(x + w / 2, y + 84, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip();
    karadenizManzara(ctx, x, y - 20, w, h + 20, t); ctx.restore();
    ctx.strokeStyle = '#d8c8a4'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + 300); ctx.lineTo(x + w, y + 300); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 84); ctx.arc(x + w / 2, y + 84, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); boya(ctx, null, KONTUR, 5);
  }
  // mihrap (orta)
  ctx.beginPath(); ctx.moveTo(400, CMI.zemin); ctx.lineTo(400, 640); ctx.quadraticCurveTo(540, 380, 680, 640); ctx.lineTo(680, CMI.zemin); ctx.closePath(); boya(ctx, '#d8b87a', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(440, CMI.zemin); ctx.lineTo(440, 680); ctx.quadraticCurveTo(540, 470, 640, 680); ctx.lineTo(640, CMI.zemin); ctx.closePath(); boya(ctx, '#3e6e8a', KONTUR, 5);
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(460, 760 + k * 120); ctx.lineTo(620, 760 + k * 120); boya(ctx, null, 'rgba(255,255,255,0.25)', 5); }
  sekizKose(ctx, 540, 640, 26, '#e0b84a');
  // minber (sağ arka): basamaklar + külah
  ctx.beginPath(); ctx.moveTo(760, CMI.zemin); ctx.lineTo(980, 960); ctx.lineTo(1060, 960); ctx.lineTo(1060, CMI.zemin); ctx.closePath(); boya(ctx, '#a8784a', KONTUR, 6);
  ctx.strokeStyle = rgba('#6a4626', 0.6); ctx.lineWidth = 5; for (let k = 1; k < 7; k++) { const x = kar(760, 980, k / 7), y = kar(CMI.zemin, 960, k / 7); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30, y); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(980, 760, 80, 200); boya(ctx, '#b88a5a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(970, 760); ctx.lineTo(1020, 600); ctx.lineTo(1070, 760); ctx.closePath(); boya(ctx, '#3e8a9a', KONTUR, 6);
  // avize (yavaşça nefes alan ışık)
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(540, -700); ctx.lineTo(540, 230); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(540, 250, 220, 30, 0, 0, Math.PI * 2); boya(ctx, null, '#b8903a', 8);
  for (let k = 0; k < 7; k++) { const x = 340 + k * 66.7; daire(ctx, x, 250, 14, '#fff2c0', 4); }
  const gl = ctx.createRadialGradient(540, 260, 20, 540, 260, 700 * (1 + 0.02 * Math.sin(t))); gl.addColorStop(0, 'rgba(255,230,160,0.28)'); gl.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = gl; ctx.fillRect(-300, -400, 1700, 1500);
  // halı
  ctx.fillStyle = '#a8343a'; ctx.fillRect(-700, CMI.zemin, W + 1400, 1400);
  ctx.strokeStyle = '#c85a4a'; ctx.lineWidth = 10; for (let y = CMI.zemin + 140; y < 3000; y += 220) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(240,200,120,0.35)'; for (let x = -640; x < W + 700; x += 180) for (let y = CMI.zemin + 60; y < 3000; y += 220) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(30, 0); ctx.lineTo(0, 24); ctx.lineTo(-30, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-700, CMI.zemin); ctx.lineTo(W + 700, CMI.zemin); boya(ctx, null, KONTUR, 6);
}
// kürsü: arkalık (kişiden önce) ve ön (kişiden sonra)
function kursuArka(ctx, x = CMI.kursuX) {
  ctx.beginPath(); ctx.roundRect(x - 150, CMI.kursuOturak - 430, 300, 440, [60, 60, 0, 0]); boya(ctx, '#8a5a34', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x - 120, CMI.kursuOturak - 400, 240, 380, [46, 46, 0, 0]); boya(ctx, '#a87048', KONTUR, 4);
}
function kursuOn(ctx, x = CMI.kursuX) {
  ctx.beginPath(); ctx.rect(x - 175, CMI.kursuOturak - 6, 350, 40); boya(ctx, '#7a4a2a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(x - 160, CMI.kursuOturak + 34, 320, CMI.zemin - CMI.kursuOturak - 34); boya(ctx, '#8a5a34', KONTUR, 7);
  for (const dx of [-100, 0, 100]) { ctx.beginPath(); ctx.roundRect(x + dx - 34, CMI.kursuOturak + 80, 68, 230, 14); boya(ctx, '#a87048', KONTUR, 4); }
  // rahle + açık kitap (kürsünün önünde)
  ctx.beginPath(); ctx.moveTo(x - 120, CMI.kursuOturak - 60); ctx.lineTo(x + 120, CMI.kursuOturak - 60); ctx.lineTo(x + 90, CMI.kursuOturak - 6); ctx.lineTo(x - 90, CMI.kursuOturak - 6); ctx.closePath(); boya(ctx, '#6a4226', KONTUR, 5);
}

// ---------------------------------------------------------------- Karadeniz yamacı (gündüz): çay bahçeleri, sis, uzak evler
const YMC = { zemin: 1600 };
function yamac(ctx, t) {
  const g = ctx.createLinearGradient(0, -800, 0, 1200); g.addColorStop(0, '#b8cad8'); g.addColorStop(1, '#eef0ea'); ctx.fillStyle = g; ctx.fillRect(-1400, -900, W + 2800, 2400);
  ctx.save(); ctx.globalAlpha = 0.85; bulutSeritleri(ctx, t, [[-400, 120, 340], [500, 40, 300], [1300, 160, 320]], '#ffffff'); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-1400, 900); ctx.quadraticCurveTo(-600, 380, 100, 760); ctx.quadraticCurveTo(700, 420, 1300, 720); ctx.quadraticCurveTo(1900, 460, W + 1400, 820); ctx.lineTo(W + 1400, 1800); ctx.lineTo(-1400, 1800); ctx.closePath(); boya(ctx, '#4e7e4a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-1400, 1150); ctx.quadraticCurveTo(0, 860, 1300, 1080); ctx.quadraticCurveTo(1900, 980, W + 1400, 1120); ctx.lineTo(W + 1400, 1900); ctx.lineTo(-1400, 1900); ctx.closePath(); boya(ctx, '#78a860', KONTUR, 6);
  ctx.strokeStyle = 'rgba(50,100,40,0.55)'; ctx.lineWidth = 9; for (let k = 0; k < 6; k++) { const y = 1130 + k * 70; ctx.beginPath(); ctx.moveTo(-1400, y + 40); ctx.quadraticCurveTo(0, y - 60, W + 1400, y + 20); ctx.stroke(); }
  // uzak evler (kırmızı çatılı)
  for (const [x, y, s] of [[-700, 760, 0.6], [-250, 640, 0.5], [1500, 650, 0.55], [1850, 760, 0.5]]) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.rect(-60, -80, 120, 80); boya(ctx, '#f4efe4', KONTUR, 7); ctx.beginPath(); ctx.moveTo(-80, -80); ctx.lineTo(0, -140); ctx.lineTo(80, -80); ctx.closePath(); boya(ctx, '#c84a4a', KONTUR, 7); ctx.restore(); }
  // yol
  ctx.fillStyle = '#9a9a9e'; ctx.beginPath(); ctx.moveTo(-1400, YMC.zemin - 30); ctx.lineTo(W + 1400, YMC.zemin - 30); ctx.lineTo(W + 1400, YMC.zemin + 160); ctx.lineTo(-1400, YMC.zemin + 160); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f4f0e0'; ctx.lineWidth = 8; ctx.setLineDash([60, 50]); ctx.beginPath(); ctx.moveTo(-1400, YMC.zemin + 65); ctx.lineTo(W + 1400, YMC.zemin + 65); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#6a9a52'; ctx.fillRect(-1400, YMC.zemin + 160, W + 2800, 1400);
  ctx.beginPath(); ctx.moveTo(-1400, YMC.zemin + 160); ctx.lineTo(W + 1400, YMC.zemin + 160); boya(ctx, null, KONTUR, 5);
}

// ---------------------------------------------------------------- köy sokağı: dükkân (meyhane) cephesi
const SKK = { zemin: 1620 };
function koySokagi(ctx, t, tabela = '') {
  const g = ctx.createLinearGradient(0, -700, 0, 900); g.addColorStop(0, '#b8cad8'); g.addColorStop(1, '#eef0ea'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1800);
  ctx.beginPath(); ctx.moveTo(-700, 700); ctx.quadraticCurveTo(300, 380, 1100, 620); ctx.quadraticCurveTo(1500, 520, W + 700, 700); ctx.lineTo(W + 700, 1200); ctx.lineTo(-700, 1200); ctx.closePath(); boya(ctx, '#5e8e56', KONTUR, 6);
  // dükkân binası
  ctx.beginPath(); ctx.rect(60, 560, 960, SKK.zemin - 560); boya(ctx, '#efe2c8', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(20, 580); ctx.lineTo(540, 380); ctx.lineTo(1060, 580); ctx.closePath(); boya(ctx, '#c84a4a', KONTUR, 7);
  // tabela
  ctx.beginPath(); ctx.roundRect(200, 620, 680, 130, 20); boya(ctx, '#2e5a46', KONTUR, 6);
  if (tabela) yaziKonturlu(ctx, tabela, 540, 688, 78, '#f6d04a', 6);
  // tente (çizgili)
  for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(110 + k * 107, 790); ctx.lineTo(217 + k * 107, 790); ctx.lineTo(207 + k * 107, 880); ctx.quadraticCurveTo(163 + k * 107, 910, 120 + k * 107, 880); ctx.closePath(); boya(ctx, k % 2 ? '#f4efe4' : '#c84a4a', KONTUR, 4); }
  // vitrin + kapı
  ctx.beginPath(); ctx.rect(120, 930, 320, 380); boya(ctx, '#bfe0ea', KONTUR, 6);
  ctx.beginPath(); ctx.rect(640, 930, 320, 380); boya(ctx, '#bfe0ea', KONTUR, 6);
  ctx.beginPath(); ctx.rect(470, 930, 140, SKK.zemin - 930); boya(ctx, '#7a5236', KONTUR, 6);
  for (const [x, c] of [[180, '#5a8a5a'], [250, '#c86a3a'], [320, '#5a8a5a'], [700, '#c86a3a'], [770, '#5a8a5a'], [840, '#c86a3a']]) { ctx.beginPath(); ctx.roundRect(x, 1130, 40, 120, [14, 14, 4, 4]); boya(ctx, c, KONTUR, 4); }
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(140, 950, 40, 340); ctx.fillRect(660, 950, 40, 340);
  // kaldırım
  ctx.fillStyle = '#b8b0a4'; ctx.fillRect(-700, SKK.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, SKK.zemin); ctx.lineTo(W + 700, SKK.zemin); boya(ctx, null, KONTUR, 6);
}

// ---------------------------------------------------------------- köy yolu: gurbete giden otobüs
function koyYolu(ctx, t) {
  yamac(ctx, t);
}

// ---------------------------------------------------------------- meyhane içi: raflarda şişeler, tezgâh (önde), sarı ışık
const MYI = { zemin: 1640, tezgah: 1300 };
function meyhaneIc(ctx, t) {
  ctx.fillStyle = '#6a4a3e'; ctx.fillRect(-700, -700, W + 1400, MYI.zemin + 700);
  ctx.strokeStyle = rgba('#2a1a14', 0.3); ctx.lineWidth = 5; for (let x = -680; x < W + 700; x += 110) { ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, MYI.zemin); ctx.stroke(); }
  for (const y of [560, 820]) {
    ctx.beginPath(); ctx.rect(40, y, 1000, 26); boya(ctx, '#8a5a3a', KONTUR, 5);
    for (let k = 0; k < 9; k++) { const x = 90 + k * 108, c = ['#7aa86a', '#c8a050', '#b8d8e0', '#a8603a'][k % 4]; ctx.save(); ctx.translate(x, y); ctx.scale(0.55, 0.55); siseCiz(ctx, c); ctx.restore(); }
  }
  ctx.fillStyle = '#4a3228'; ctx.fillRect(-700, MYI.zemin, W + 1400, 1400);
  const g = ctx.createRadialGradient(540, 500, 40, 540, 500, 900); g.addColorStop(0, 'rgba(255,210,140,0.25)'); g.addColorStop(1, 'rgba(255,210,140,0)'); ctx.fillStyle = g; ctx.fillRect(-700, -300, 2400, 2200);
}
function tezgah(ctx) {
  ctx.beginPath(); ctx.rect(-100, MYI.tezgah, 1280, 40); boya(ctx, '#9a6a44', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-80, MYI.tezgah + 40, 1240, MYI.zemin - MYI.tezgah); boya(ctx, '#7a4e32', KONTUR, 6);
  for (let x = -40; x < 1180; x += 160) { ctx.beginPath(); ctx.roundRect(x, MYI.tezgah + 80, 120, 220, 12); boya(ctx, '#8a5a3a', KONTUR, 4); }
}

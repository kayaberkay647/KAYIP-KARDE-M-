// ŞAH DAMARI — mekânlar: gece öğrenci evi, özel hastane (dış, acil, muayene, serum odası), park.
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
const EV = { zemin: 1600, oturak: 1290 };

function evSalon(ctx, t) {
  ctx.fillStyle = '#e8d8b8'; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.fillStyle = 'rgba(180,150,110,0.25)'; for (let x = -660; x < W + 700; x += 90) ctx.fillRect(x, -700, 30, EV.zemin + 700);
  ctx.beginPath(); ctx.rect(640, 380, 340, 400); boya(ctx, '#bfe0f0', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(810, 380); ctx.lineTo(810, 780); ctx.moveTo(640, 580); ctx.lineTo(980, 580); ctx.stroke();
  ctx.fillStyle = '#c86a5a'; ctx.fillRect(610, 360, 60, 440); ctx.fillRect(950, 360, 60, 440);
  ctx.fillStyle = '#9a7a54'; ctx.fillRect(-700, EV.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, EV.zemin); ctx.lineTo(W + 700, EV.zemin); boya(ctx, null, KONTUR, 6);
  // kanepe (sol)
  ctx.beginPath(); ctx.roundRect(-120, 1000, 700, 330, 50); boya(ctx, '#7a8a5a', KONTUR, 7);
}

function kanepeOn(ctx) {
  ctx.beginPath(); ctx.roundRect(-140, 1290, 740, 200, 40); boya(ctx, '#8a9a6a', KONTUR, 7);
  for (const x of [-160, 540]) { ctx.beginPath(); ctx.roundRect(x, 1140, 100, 360, 40); boya(ctx, '#6e7e4e', KONTUR, 7); }
  for (const x of [-60, 480]) tup(ctx, [[x, 1490], [x, 1590]], 16, '#5a3a28');
}

function tabela(ctx, x, y, w, metin, renk = '#ffffff', yazi = '#3f8f8a', boy = 50) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 48, w, 96, 16); boya(ctx, renk, KONTUR, 6);
  yaziKonturlu(ctx, metin, x, y + 2, boy, yazi, 0);
}

const MYN = { zemin: 1600, oturak: 1380, masaUst: 1300 };

function muayene(ctx, t) {
  ctx.fillStyle = '#d6ede4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#c3e2d6'; ctx.fillRect(-700, 1080, W + 1400, MYN.zemin - 1080);
  ctx.beginPath(); ctx.rect(-700, 1068, W + 1400, 18); boya(ctx, '#a9d3c4', KONTUR, 5);
  ctx.fillStyle = '#e6e2d8'; ctx.fillRect(-700, MYN.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, MYN.zemin); ctx.lineTo(W + 700, MYN.zemin); boya(ctx, null, rgba(KONTUR, 0.6), 5);
  // dolap (sol arka) + göz tablosu
  ctx.beginPath(); ctx.rect(-240, 500, 300, 1100); boya(ctx, '#e8f2ee', KONTUR, 7);
  for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.rect(-210, 540 + r * 180, 240, 150); boya(ctx, '#bfe3f0', KONTUR, 5); }
  ctx.beginPath(); ctx.rect(380, 360, 200, 280); boya(ctx, '#ffffff', KONTUR, 6);
  [[56, 410], [44, 470], [34, 520], [26, 565], [20, 600]].forEach(([s, y], i) => yaziKonturlu(ctx, ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D'][i], 480, y, s, KONTUR, 0));
  // muayene sediri (sağ)
  ctx.beginPath(); ctx.roundRect(700, 1220, 500, 70, 20); boya(ctx, '#5aa07a', KONTUR, 6);
  for (const x of [730, 1170]) tup(ctx, [[x, 1290], [x, 1600]], 14, '#a8acb4');
}

function masa(ctx, x0, x1) {
  ctx.beginPath(); ctx.rect(x0, MYN.masaUst, x1 - x0, 40); boya(ctx, '#c48a55', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 20, MYN.masaUst + 40, x1 - x0 - 40, MYN.zemin - MYN.masaUst - 40); boya(ctx, '#b07a48', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 60, MYN.masaUst - 20, 160, 20); boya(ctx, '#f4f2ee', KONTUR, 4);
}
// gece: oda karartma + televizyonun soğuk ışığı (sabit, titremez)
function geceTv(ctx, t) {
  ctx.fillStyle = 'rgba(20,24,60,0.45)'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.beginPath(); ctx.rect(760, 1080, 320, 520); boya(ctx, '#5a3a28', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(720, 820, 400, 260, 12); boya(ctx, '#2a2a30', KONTUR, 7);
  ctx.fillStyle = '#7ab0e0'; ctx.fillRect(740, 840, 360, 220);
  const g = ctx.createRadialGradient(900, 950, 40, 900, 950, 700); g.addColorStop(0, 'rgba(140,190,255,0.22)'); g.addColorStop(1, 'rgba(140,190,255,0)');
  ctx.fillStyle = g; ctx.fillRect(200, 300, 1400, 1400);
}
// ---------------------------------------------------------------- özel hastane dış cephe
const HST = { zemin: 1600 };
function hastaneDis(ctx, t) {
  const g = ctx.createLinearGradient(0, -700, 0, 900); g.addColorStop(0, '#2a3460'); g.addColorStop(1, '#6a6a9a');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.beginPath(); ctx.rect(-160, 260, 1400, 1340); boya(ctx, '#e8e2d4', KONTUR, 7);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const x = -110 + c * 230, y = 330 + r * 230; if (r === 2 && c > 1 && c < 4) continue; ctx.beginPath(); ctx.rect(x, y, 150, 150); boya(ctx, (r + c) % 3 ? '#f4e2a0' : '#9ab8d8', KONTUR, 6); }
  ctx.beginPath(); ctx.roundRect(250, 120, 580, 120, 16); boya(ctx, '#3e6fb0', KONTUR, 7);
  yaziKonturlu(ctx, 'ÖZEL HASTANE', 540, 182, 62, '#ffffff', 0);
  ctx.fillStyle = '#e2504f'; ctx.fillRect(500, 1000, 80, 24); ctx.fillRect(528, 972, 24, 80);
  ctx.beginPath(); ctx.rect(330, 1100, 420, 500); boya(ctx, '#bcdcec', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(540, 1100); ctx.lineTo(540, 1600); ctx.stroke();
  ctx.fillStyle = '#8a8a8e'; ctx.fillRect(-700, HST.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, HST.zemin); ctx.lineTo(W + 700, HST.zemin); boya(ctx, null, KONTUR, 6);
}
// hastane iç (acil bekleme): nane duvar, bekleme sandalyeleri, danışma
function hastaneIc(ctx, t, zemin = HST.zemin) {
  ctx.fillStyle = '#d6ede4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#c3e2d6'; ctx.fillRect(-700, 1080, W + 1400, zemin - 1080);
  ctx.beginPath(); ctx.rect(-700, 1068, W + 1400, 18); boya(ctx, '#a9d3c4', KONTUR, 5);
  ctx.fillStyle = '#ece8e0'; ctx.fillRect(-700, zemin, W + 1400, 1400);
  ctx.strokeStyle = rgba(KONTUR, 0.16); ctx.lineWidth = 4;
  for (let x = -660; x < W + 700; x += 140) { ctx.beginPath(); ctx.moveTo(x, zemin); ctx.lineTo(x - 60, 2600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, zemin); ctx.lineTo(W + 700, zemin); boya(ctx, null, rgba(KONTUR, 0.6), 5);
}
function acilBekleme(ctx, t) {
  hastaneIc(ctx, t);
  tabela(ctx, 540, 300, 420, 'ACİL SERVİS', '#e2504f', '#ffffff', 56);
  ctx.beginPath(); ctx.rect(860, 560, 300, 1040); boya(ctx, '#f2ece0', KONTUR, 7); ctx.beginPath(); ctx.rect(900, 620, 220, 980); boya(ctx, '#b9d6e6', KONTUR, 5);
  tabela(ctx, 1010, 500, 260, 'MUAYENE', '#ffffff', '#3f8f8a', 44);
}
function sandalyeSirasi(ctx, xs, oturak) {
  for (const x of xs) { ctx.beginPath(); ctx.roundRect(x - 75, oturak - 230, 150, 240, 20); boya(ctx, '#3e6fb0', KONTUR, 6); }
}
function sandalyeOn(ctx, xs, oturak) {
  for (const x of xs) { ctx.beginPath(); ctx.roundRect(x - 85, oturak, 170, 40, 14); boya(ctx, '#4a7cbc', KONTUR, 6); tup(ctx, [[x, oturak + 40], [x, HST.zemin]], 12, '#6a6e78'); }
}
// ---------------------------------------------------------------- park: çimen, ağaçlar, bank
const PRK = { zemin: 1600, oturak: 1330 };
function park(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 900); g.addColorStop(0, '#a6d0ee'); g.addColorStop(1, '#e6f2f4');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2400);
  for (const [x, y, r, c] of [[80, 700, 260, '#7ab06a'], [980, 640, 300, '#6aa05a'], [520, 820, 200, '#8abc78']]) { tup(ctx, [[x, y + r * 0.6], [x, 1200]], 40, '#8a6a4a'); daireKumesi(ctx, [[x, y, r], [x - r * 0.6, y + r * 0.3, r * 0.6], [x + r * 0.6, y + r * 0.3, r * 0.6]], c, 7); }
  ctx.fillStyle = '#9ccc7a'; ctx.fillRect(-700, 1150, W + 1400, 1600);
  ctx.beginPath(); ctx.moveTo(-700, 1150); ctx.lineTo(W + 700, 1150); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#d8c8a0'; ctx.beginPath(); ctx.moveTo(-700, 1700); ctx.quadraticCurveTo(540, 1560, W + 700, 1720); ctx.lineTo(W + 700, 2600); ctx.lineTo(-700, 2600); ctx.fill();
  // bank sırtı
  ctx.beginPath(); ctx.roundRect(140, 1060, 800, 50, 10); boya(ctx, '#b07a48', KONTUR, 6); ctx.beginPath(); ctx.roundRect(140, 1140, 800, 50, 10); boya(ctx, '#b07a48', KONTUR, 6);
}
function bankOn(ctx) {
  ctx.beginPath(); ctx.roundRect(110, PRK.oturak - 6, 860, 46, 10); boya(ctx, '#c48a55', KONTUR, 6);
  for (const x of [180, 900]) tup(ctx, [[x, PRK.oturak + 40], [x, PRK.zemin]], 16, '#4a4e58');
}
// röntgen panosu (doktor odası duvarı)
function filmPanosu(ctx, x, y, s = 1, isik = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-170, -200, 340, 400); boya(ctx, '#e8eef2', KONTUR, 7);
  ctx.fillStyle = `rgba(30,40,60,${0.9})`; ctx.fillRect(-140, -170, 280, 340);
  ctx.strokeStyle = `rgba(220,235,250,${0.75 * isik})`; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.ellipse(0, -60, 80, 95, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-30, 30); ctx.lineTo(-30, 150); ctx.moveTo(30, 30); ctx.lineTo(30, 150); ctx.stroke();
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-34, 50 + k * 28); ctx.lineTo(34, 50 + k * 28); ctx.stroke(); }
  ctx.restore();
}
// serum askısı + torba (dolu oran: 0..1); kolda hortum
function serumAskisi(ctx, x, zemin, dolu, kolUcu) {
  tup(ctx, [[x, zemin], [x, 640]], 12, '#a8acb4'); tup(ctx, [[x - 60, 650], [x + 60, 650]], 10, '#a8acb4');
  ctx.beginPath(); ctx.roundRect(x - 60, 680, 120, 180, 24); boya(ctx, 'rgba(240,248,255,0.9)', KONTUR, 6);
  ctx.fillStyle = '#f2e6a0'; ctx.fillRect(x - 54, 860 - 174 * dolu, 108, 174 * dolu - 6);
  yaziKonturlu(ctx, 'SERUM', x, 740, 30, '#3e6fb0', 0);
  if (kolUcu) { ctx.strokeStyle = '#c8d8e8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 860); ctx.quadraticCurveTo(x - 40, 1100, kolUcu[0], kolUcu[1]); ctx.stroke(); }
}
// hasta yatağı (sırtı kalkık): başlık + şilte + çarşaf önü
function yatakArka(ctx, x0, x1) {
  ctx.beginPath(); ctx.roundRect(x0, 900, 60, 560, 20); boya(ctx, '#c8ccd4', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x0 + 40, 1000, 300, 340, 40); boya(ctx, '#f4f6f8', KONTUR, 6);
}
function yatakOn(ctx, x0, x1) {
  ctx.beginPath(); ctx.moveTo(x0 + 40, 1300); ctx.quadraticCurveTo((x0 + x1) / 2, 1240, x1, 1290); ctx.lineTo(x1, 1420); ctx.lineTo(x0 + 40, 1420); ctx.closePath(); boya(ctx, '#9ac4e0', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 30, 1420, x1 - x0, 40); boya(ctx, '#c8ccd4', KONTUR, 6);
  for (const x of [x0 + 60, x1 - 20]) { tup(ctx, [[x, 1460], [x, 1570]], 12, '#a8acb4'); daire(ctx, x, 1580, 20, '#4a4e58', 5); }
}

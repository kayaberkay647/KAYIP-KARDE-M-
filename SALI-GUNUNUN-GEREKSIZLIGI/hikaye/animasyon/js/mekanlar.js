// SALI GÜNÜNÜN GEREKSİZLİĞİ (hikâye tarzı) — mekânlar: balkon (dünya 1080x1920), balkon duvarı ön planı,
// duvar takvimi yakın çekimi, takvim blokları sahnesi
const MR = {
  tavan: '#c96a40', tavanAlt: '#a9532f', duvar: '#f2e5c8', tugla: '#e2d0aa', cerceve: '#41444e', cerceveIc: '#5b606c',
  gok1: '#86c5ec', gok2: '#d3ebf8', bulut: '#ffffff', binaT: '#e07a46', binaTK: '#c4643a', binaK: '#f4ead6', binaKK: '#ddd0b6', pencereB: '#5f84aa',
  zemin: '#e6c592', zeminCizgi: '#cfa871', supurgelik: '#c39463', hali: '#e5673f', haliIc: '#c94f33', saksi: '#cf6a3f', yaprak: '#5ca24b', yaprakK: '#47883b',
  korkulukUst: '#c96a40', korkulukGovde: '#efe1c0', korkulukKoyu: '#ddcca5',
};
const ZEMIN_Y = 1262;

function tuglaDesen(ctx, x0, y0, x1, y1, yuk = 70, gen = 180, renk = MR.tugla, kal = 4) {
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  ctx.strokeStyle = renk; ctx.lineWidth = kal; ctx.beginPath();
  for (let y = y0, s = 0; y < y1; y += yuk, s++) {
    ctx.moveTo(x0, y); ctx.lineTo(x1, y);
    for (let x = x0 - (s % 2) * gen / 2; x < x1; x += gen) { ctx.moveTo(x, y); ctx.lineTo(x, y + yuk); }
  }
  ctx.stroke(); ctx.restore();
}

function binaCiz(ctx, x, y, w, h, renk, golge, kat, sutun, balkon) {
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, renk, MR.cerceve, 5);
  ctx.fillStyle = golge; ctx.fillRect(x + w * 0.82, y + 3, w * 0.18 - 3, h);
  const pw = w / sutun, ph = 74;
  for (let k = 0; k < kat; k++) for (let s = 0; s < sutun; s++) {
    const px = x + s * pw + pw * 0.22, py = y + 30 + k * ph;
    if (py + 40 > y + h) continue;
    ctx.fillStyle = MR.pencereB; ctx.fillRect(px, py, pw * 0.56, 38);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(px + 4, py + 4, pw * 0.16, 30);
    if (balkon) { ctx.fillStyle = '#ffffff'; ctx.fillRect(px - 6, py + 38, pw * 0.56 + 12, 9); }
  }
}

function bulutCiz(ctx, x, y, s) {
  ctx.beginPath();
  ctx.arc(x - s * 0.6, y, s * 0.42, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(x - s * 0.15, y - s * 0.3, s * 0.5, Math.PI, Math.PI * 1.9);
  ctx.arc(x + s * 0.45, y - s * 0.12, s * 0.4, Math.PI * 1.25, Math.PI * 0.5);
  ctx.closePath(); ctx.fillStyle = MR.bulut; ctx.fill();
}

// ------------------------------------------------ balkon (geniş plan dünyası)
function balkonCiz(ctx, t, haliGoster = true) {
  // duvar + tuğla
  ctx.fillStyle = MR.duvar; ctx.fillRect(-200, 0, W + 400, ZEMIN_Y);
  tuglaDesen(ctx, -200, 230, W + 200, ZEMIN_Y);
  // tavan (sıvalı turuncu saçak)
  ctx.fillStyle = MR.tavan; ctx.fillRect(-200, -400, W + 400, 610);
  ctx.fillStyle = MR.tavanAlt; ctx.fillRect(-200, 196, W + 400, 34);
  ctx.strokeStyle = MR.cerceve; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-200, 230); ctx.lineTo(W + 200, 230); ctx.stroke();
  // pencere (balkon camı)
  const px0 = 150, px1 = 930, py0 = 330, py1 = 1100;
  ctx.save(); ctx.beginPath(); ctx.rect(px0, py0, px1 - px0, py1 - py0); ctx.clip();
  const g = ctx.createLinearGradient(0, py0, 0, py1); g.addColorStop(0, MR.gok1); g.addColorStop(1, MR.gok2);
  ctx.fillStyle = g; ctx.fillRect(px0, py0, px1 - px0, py1 - py0);
  const kay = t * 6;
  bulutCiz(ctx, 300 + kay, 430, 120); bulutCiz(ctx, 760 + kay * 0.7, 380, 90); bulutCiz(ctx, 560 + kay * 0.5, 520, 70);
  binaCiz(ctx, 120, 640, 300, 500, MR.binaT, MR.binaTK, 7, 3, true);
  binaCiz(ctx, 430, 720, 260, 420, MR.binaK, MR.binaKK, 6, 3, false);
  binaCiz(ctx, 700, 600, 260, 540, MR.binaT, MR.binaTK, 7, 3, true);
  ctx.fillStyle = '#7fae5b'; ctx.fillRect(px0, 1040, px1 - px0, 80);      // uzaktaki ağaçlar
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(px0 + 40 + i * 92, 1045, 48, 0, Math.PI * 2); ctx.fillStyle = i % 2 ? '#7fae5b' : '#6c9c4c'; ctx.fill(); }
  // cam yansıması
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (const [x, w] of [[220, 90], [340, 34], [560, 110], [700, 40]]) { ctx.beginPath(); ctx.moveTo(x, py1); ctx.lineTo(x + w, py1); ctx.lineTo(x + w + 420, py0); ctx.lineTo(x + 420, py0); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // çerçeveler
  ctx.lineJoin = 'round';
  ctx.strokeStyle = MR.cerceve; ctx.lineWidth = 34; ctx.strokeRect(px0, py0, px1 - px0, py1 - py0);
  ctx.strokeStyle = MR.cerceveIc; ctx.lineWidth = 12; ctx.strokeRect(px0 + 4, py0 + 4, px1 - px0 - 8, py1 - py0 - 8);
  for (const x of [410, 670]) { ctx.fillStyle = MR.cerceve; ctx.fillRect(x - 11, py0, 22, py1 - py0); }
  ctx.fillStyle = MR.cerceve; ctx.fillRect(px0, 548, px1 - px0, 18);
  ctx.strokeStyle = '#2a2c33'; ctx.lineWidth = 5; ctx.strokeRect(px0 - 17, py0 - 17, px1 - px0 + 34, py1 - py0 + 34);
  // kulplar
  for (const x of [392, 688]) { ctx.beginPath(); ctx.roundRect(x - 6, 760, 12, 70, 6); boya(ctx, '#c9cdd4', '#2a2c33', 4); }
  // denizlik
  ctx.beginPath(); ctx.rect(122, 1108, 836, 34); boya(ctx, '#f8efdc', MR.cerceve, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(125, 1142, 830, 14);
  // duvar lambası
  ctx.beginPath(); ctx.roundRect(990, 400, 60, 26, 8); boya(ctx, '#6a5a52', MR.cerceve, 5);
  ctx.beginPath(); ctx.moveTo(975, 426); ctx.lineTo(1065, 426); ctx.lineTo(1050, 500); ctx.lineTo(990, 500); ctx.closePath(); boya(ctx, '#ffd36b', MR.cerceve, 6);
  // süpürgelik + zemin
  ctx.fillStyle = MR.zemin; ctx.fillRect(-200, ZEMIN_Y, W + 400, 1200);
  ctx.save(); ctx.beginPath(); ctx.rect(-200, ZEMIN_Y, W + 400, 1200); ctx.clip();
  ctx.strokeStyle = MR.zeminCizgi; ctx.lineWidth = 4; ctx.beginPath();
  for (let k = 1; k < 12; k++) { const y = ZEMIN_Y + 28 * k + 7 * k * k; ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); }
  for (let k = -12; k <= 12; k++) { ctx.moveTo(540 + k * 120, ZEMIN_Y); ctx.lineTo(540 + k * 120 * 3.2, ZEMIN_Y + 1000); }
  ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.rect(-200, ZEMIN_Y - 24, W + 400, 26); boya(ctx, MR.supurgelik, MR.cerceve, 6);
  // saksı + bitki
  bitkiCiz(ctx, 92, ZEMIN_Y + 70, 1, t);
  if (haliGoster) {
    ctx.beginPath(); ctx.ellipse(540, 1585, 340, 74, 0, 0, Math.PI * 2); boya(ctx, MR.hali, MR.cerceve, 6);
    ctx.beginPath(); ctx.ellipse(540, 1585, 290, 56, 0, 0, Math.PI * 2); boya(ctx, null, MR.haliIc, 8);
  }
}

function bitkiCiz(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sal = Math.sin(t * 1.3) * 0.04;
  const yap = [[-70, -190, -0.7], [-30, -250, -0.25], [20, -265, 0.15], [60, -210, 0.6], [0, -160, 0], [-85, -120, -1.1], [85, -135, 1.0]];
  for (const [i, [yx, yy, a]] of yap.entries()) {
    ctx.save(); ctx.translate(0, -60); ctx.rotate(a + sal);
    ctx.beginPath(); ctx.ellipse(0, -Math.hypot(yx, yy + 60) * 0.55, 34, Math.hypot(yx, yy + 60) * 0.55, 0, 0, Math.PI * 2);
    boya(ctx, i % 2 ? MR.yaprak : MR.yaprakK, MR.cerceve, 6);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -Math.hypot(yx, yy + 60) * 0.95); ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(-70, -80); ctx.lineTo(70, -80); ctx.lineTo(52, 40); ctx.lineTo(-52, 40); ctx.closePath(); boya(ctx, MR.saksi, MR.cerceve, 6);
  ctx.beginPath(); ctx.roundRect(-80, -100, 160, 32, 8); boya(ctx, '#e07a4c', MR.cerceve, 6);
  ctx.restore();
}

// ------------------------------------------------ ön plan: balkon duvarı (ekran uzayında)
function korkulukCiz(ctx, yUst, o = 1) {
  const kal = 6 * o;
  ctx.beginPath(); ctx.rect(-20, yUst + 44 * o, W + 40, H - yUst); boya(ctx, MR.korkulukGovde, STIL.kontur, kal);
  ctx.fillStyle = MR.korkulukKoyu; ctx.fillRect(-20, yUst + 44 * o + kal / 2, W + 40, 26 * o);
  // noktalı süs şeridi (referanstaki tezgâh kenarı gibi)
  ctx.fillStyle = STIL.kirmizi;
  for (let x = 30 * o % (60 * o); x < W; x += 60 * o) { ctx.beginPath(); ctx.arc(x, yUst + 100 * o, 7 * o, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = MR.korkulukKoyu; ctx.lineWidth = 5 * o;
  ctx.beginPath(); ctx.moveTo(0, yUst + 140 * o); ctx.lineTo(W, yUst + 140 * o); ctx.stroke();
  // üst kapak
  ctx.beginPath(); ctx.roundRect(-30, yUst, W + 60, 48 * o, 10 * o); boya(ctx, MR.korkulukUst, STIL.kontur, kal);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-20, yUst + kal, W + 40, 10 * o);
}

// ------------------------------------------------ duvar takvimi (yakın çekim, dünya 1080x1920)
function takvimYuzu(ctx, x, y, s, ifade, t) {
  // ifade: 'bezgin' | 'mutlu' | 'saskin' | 'notr' | 'bayik'
  const gy = y, ga = 0.42 * s;
  for (const sg of [-1, 1]) {
    const gx = x + sg * ga;
    ctx.save(); ctx.translate(gx, gy);
    if (ifade === 'mutlu') {
      ctx.beginPath(); ctx.arc(0, 0.08 * s, 0.17 * s, Math.PI * 1.1, Math.PI * 1.9); boya(ctx, null, STIL.kontur, 0.07 * s);
    } else if (ifade === 'bayik') {
      ctx.beginPath(); ctx.moveTo(-0.12 * s, -0.12 * s); ctx.lineTo(0.12 * s, 0.12 * s); ctx.moveTo(0.12 * s, -0.12 * s); ctx.lineTo(-0.12 * s, 0.12 * s); boya(ctx, null, STIL.kontur, 0.07 * s);
    } else {
      const r = 0.2 * s * (ifade === 'saskin' ? 1.15 : 1);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); boya(ctx, '#fff', STIL.kontur, 0.05 * s);
      ctx.fillStyle = STIL.kontur; ctx.beginPath(); ctx.arc(ifade === 'bezgin' ? sg * 0.02 * s : 0, ifade === 'bezgin' ? 0.06 * s : 0, 0.07 * s, 0, Math.PI * 2); ctx.fill();
      if (ifade === 'bezgin') {
        const kap = 0.02 * s + Math.sin(t * 2) * 0.01 * s;
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = '#f6efe2'; ctx.fillRect(-r, -r, 2 * r, r + kap); ctx.restore();
        ctx.beginPath(); ctx.moveTo(-r, kap); ctx.lineTo(r, kap); boya(ctx, null, STIL.kontur, 0.05 * s);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); boya(ctx, null, STIL.kontur, 0.05 * s);
      }
    }
    ctx.restore();
  }
  ctx.fillStyle = rgba('#f2968a', 0.55);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sg * 0.66 * s, y + 0.3 * s, 0.11 * s, 0.07 * s, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath();
  if (ifade === 'mutlu') { ctx.moveTo(x - 0.22 * s, y + 0.36 * s); ctx.quadraticCurveTo(x, y + 0.62 * s, x + 0.22 * s, y + 0.36 * s); ctx.closePath(); boya(ctx, '#7a2a30', STIL.kontur, 0.05 * s); }
  else if (ifade === 'saskin') { ctx.ellipse(x, y + 0.45 * s, 0.09 * s, 0.12 * s, 0, 0, Math.PI * 2); boya(ctx, '#7a2a30', STIL.kontur, 0.05 * s); }
  else if (ifade === 'bezgin') { ctx.moveTo(x - 0.2 * s, y + 0.46 * s); ctx.quadraticCurveTo(x - 0.07 * s, y + 0.41 * s, x, y + 0.46 * s); ctx.quadraticCurveTo(x + 0.08 * s, y + 0.51 * s, x + 0.2 * s, y + 0.44 * s); boya(ctx, null, STIL.kontur, 0.06 * s); }
  else { ctx.moveTo(x - 0.16 * s, y + 0.44 * s); ctx.lineTo(x + 0.16 * s, y + 0.44 * s); boya(ctx, null, STIL.kontur, 0.06 * s); }
}

function duvarTakvimi(ctx, t) {
  ctx.fillStyle = MR.duvar; ctx.fillRect(-300, -300, W + 600, H + 600);
  tuglaDesen(ctx, -300, -300, W + 300, H + 300, 90, 230, MR.tugla, 5);
  const cx = 540, ust = 520, w = 640, h = 780;
  // ip + çivi
  ctx.beginPath(); ctx.moveTo(cx - 180, ust + 40); ctx.lineTo(cx, ust - 150); ctx.lineTo(cx + 180, ust + 40); boya(ctx, null, STIL.kontur, 7);
  ctx.beginPath(); ctx.arc(cx, ust - 150, 16, 0, Math.PI * 2); boya(ctx, '#9aa0a8', STIL.kontur, 6);
  ctx.save(); ctx.translate(cx, ust); ctx.rotate(derece(Math.sin(t * 1.7) * 1.2));
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 16, 20, w, h, 24); ctx.fill();
  // arka sayfalar
  for (let k = 2; k >= 1; k--) { ctx.beginPath(); ctx.roundRect(-w / 2 + k * 6, k * 8, w, h, 24); boya(ctx, '#e8dcc8', STIL.kontur, 7); }
  ctx.beginPath(); ctx.roundRect(-w / 2, 0, w, h, 24); boya(ctx, '#f6efe2', STIL.kontur, 7);
  // kırmızı başlık
  ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, 0, w, h, 24); ctx.clip();
  ctx.fillStyle = STIL.kirmizi; ctx.fillRect(-w / 2, 0, w, 230);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-w / 2, 0, w, 60);
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-w / 2, 230); ctx.lineTo(w / 2, 230); boya(ctx, null, STIL.kontur, 7);
  yaziKonturlu(ctx, 'SALI', 0, 135, 150, '#ffffff', 9);
  // spiral
  for (let i = 0; i < 7; i++) {
    const x = -w / 2 + 70 + i * (w - 140) / 6;
    ctx.beginPath(); ctx.ellipse(x, -4, 12, 32, 0, Math.PI * 0.9, Math.PI * 2.1); boya(ctx, null, STIL.kontur, 14);
    ctx.beginPath(); ctx.ellipse(x, -4, 12, 32, 0, Math.PI * 0.9, Math.PI * 2.1); boya(ctx, null, '#b9bec6', 7);
  }
  // sayfa çizgileri + yüz
  ctx.strokeStyle = '#e4d8c2'; ctx.lineWidth = 4;
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 40, 300 + k * 100); ctx.lineTo(w / 2 - 40, 300 + k * 100); ctx.stroke(); }
  takvimYuzu(ctx, 0, 450, 330, 'bezgin', t);
  // kıvrık köşe
  ctx.beginPath(); ctx.moveTo(w / 2 - 110, h); ctx.lineTo(w / 2, h - 110); ctx.lineTo(w / 2 - 95, h - 95); ctx.closePath(); boya(ctx, '#ddd0b8', STIL.kontur, 6);
  ctx.restore();
}

// ------------------------------------------------ takvim blokları sahnesi (PZT – SALI – ÇAR)
const BLOK_ZEMIN = 1430;
const BLOKLAR = [
  { ad: 'PZT', x: 215, w: 270, h: 390, yuz: 'notr' },
  { ad: 'SALI', x: 540, w: 270, h: 500, yuz: 'bezgin' },
  { ad: 'ÇAR', x: 865, w: 270, h: 390, yuz: 'mutlu' },
];
function blokArkaplan(ctx, t) {
  ctx.fillStyle = '#bcd8ef'; ctx.fillRect(-300, -300, W + 600, BLOK_ZEMIN + 300);
  ctx.fillStyle = '#a9cbe8'; for (let x = -300; x < W + 300; x += 120) ctx.fillRect(x, -300, 60, BLOK_ZEMIN + 300);
  ctx.fillStyle = MR.duvar; ctx.fillRect(-300, BLOK_ZEMIN - 230, W + 600, 230);
  ctx.beginPath(); ctx.rect(-300, BLOK_ZEMIN - 240, W + 600, 20); boya(ctx, '#f8efdc', STIL.kontur, 6);
  ctx.fillStyle = MR.zemin; ctx.fillRect(-300, BLOK_ZEMIN, W + 600, 900);
  ctx.save(); ctx.beginPath(); ctx.rect(-300, BLOK_ZEMIN, W + 600, 900); ctx.clip();
  ctx.strokeStyle = MR.zeminCizgi; ctx.lineWidth = 4; ctx.beginPath();
  for (let k = 1; k < 10; k++) { const y = BLOK_ZEMIN + 30 * k + 8 * k * k; ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); }
  for (let k = -12; k <= 12; k++) { ctx.moveTo(540 + k * 120, BLOK_ZEMIN); ctx.lineTo(540 + k * 120 * 3.4, BLOK_ZEMIN + 900); }
  ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-300, BLOK_ZEMIN); ctx.lineTo(W + 300, BLOK_ZEMIN); boya(ctx, null, STIL.kontur, 6);
  // duvar saati (zaman geçiyor)
  const sx = 540, sy = 330, sr = 105;
  ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); boya(ctx, '#fffaf0', STIL.kontur, 10);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * sr * 0.78, sy + Math.sin(a) * sr * 0.78); ctx.lineTo(sx + Math.cos(a) * sr * 0.88, sy + Math.sin(a) * sr * 0.88); boya(ctx, null, STIL.kontur, 6); }
  const ak = t * 3.2, ab = t * 0.27;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(ak - Math.PI / 2) * sr * 0.7, sy + Math.sin(ak - Math.PI / 2) * sr * 0.7); boya(ctx, null, STIL.kontur, 7);
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(ab) * sr * 0.45, sy + Math.sin(ab) * sr * 0.45); boya(ctx, null, STIL.kontur, 9);
  ctx.beginPath(); ctx.arc(sx, sy, 9, 0, Math.PI * 2); boya(ctx, STIL.kirmizi, STIL.kontur, 4);
}

// devrilme: 0 dik … 1 yere yatmış (arkaya düşer, ön yüz kısalır)
function blokCiz(ctx, b, t, devrilme = 0, ezilme = 0, ifade) {
  const sy = Math.max(0.06, Math.cos(devrilme * Math.PI / 2)) * (1 - ezilme * 0.12);
  const sx = 1 + ezilme * 0.08;
  ctx.save(); ctx.translate(b.x, BLOK_ZEMIN); ctx.scale(sx, sy);
  const w = b.w, h = b.h;
  ctx.fillStyle = 'rgba(58,42,34,0.18)'; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.62, 24 / sy, 0, 0, Math.PI * 2); ctx.fill();
  // yan yüz (kalınlık)
  ctx.beginPath(); ctx.moveTo(w / 2, -h); ctx.lineTo(w / 2 + 34, -h + 26); ctx.lineTo(w / 2 + 34, 0); ctx.lineTo(w / 2, 0); ctx.closePath(); boya(ctx, '#d9ccb4', STIL.kontur, 7);
  for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(w / 2 + 4, -h + 26 + k * (h - 26) / 6); ctx.lineTo(w / 2 + 30, -h + 26 + k * (h - 26) / 6); boya(ctx, null, '#bfb197', 3); }
  ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, 16); boya(ctx, '#f6efe2', STIL.kontur, 7);
  ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, 16); ctx.clip();
  ctx.fillStyle = STIL.kirmizi; ctx.fillRect(-w / 2, -h, w, 96);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-w / 2, -h, w, 26);
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-w / 2, -h + 96); ctx.lineTo(w / 2, -h + 96); boya(ctx, null, STIL.kontur, 7);
  yaziKonturlu(ctx, b.ad, 0, -h + 52, 64, '#fff', 5);
  takvimYuzu(ctx, 0, -h + 96 + (h - 96) * 0.4, 150, ifade || b.yuz, t);
  ctx.restore();
}

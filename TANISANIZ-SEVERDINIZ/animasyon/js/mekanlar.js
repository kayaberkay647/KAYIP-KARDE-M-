// TANISANIZ SEVERDİNİZ — mekânlar: sakin mavi TV stüdyosu + sunucu masası, seyirci tribünü, kuyu sahnesi (park)
// Renkler doygunluğu düşük, düz; arka planlar sade tutuldu (göz yormasın).
const MR = {
  stdArka: '#8fb9e3', stdHalka1: '#a4c8ec', stdHalka2: '#b8d5f2', stdPanel: '#7aa5d6', stdPanelIsik: '#cfe3f7',
  masaUst: '#eef2f7', masaOn: '#33507f', masaSerit: '#5a7bb2', masaAltin: '#e8c46a',
  tribun: '#5d7fb0', tribunKoyu: '#4d6d9c', koltuk: '#3f5f93', koltukIsik: '#5677ad',
  gok: '#cfe8f5', gokAlt: '#e8f4ec', tepe: '#bcdca0', cimen: '#a7cf86', cimenKoyu: '#93bd73', toprak: '#a8774f', toprakKoyu: '#7c5235',
};

// ------------------------------------------------ TV stüdyosu (dünya 1080x1920)
function studyo(ctx, t) {
  ctx.fillStyle = MR.stdArka; ctx.fillRect(-400, -400, W + 800, H + 800);
  // arkada büyük halka motifi (düz renk halkalar)
  for (const [r, renk] of [[820, MR.stdHalka1], [600, MR.stdHalka2], [420, MR.stdHalka1]]) {
    ctx.beginPath(); ctx.arc(540, 820, r, 0, Math.PI * 2); ctx.fillStyle = renk; ctx.fill();
  }
  ctx.strokeStyle = rgba('#ffffff', 0.35); ctx.lineWidth = 6;
  for (const r of [700, 510]) { ctx.beginPath(); ctx.arc(540, 820, r, 0, Math.PI * 2); ctx.stroke(); }
  // yukarıdan inen geniş, soluk ışık hüzmeleri (sabit)
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (const [x, w] of [[180, 140], [760, 160]]) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x + w, -400); ctx.lineTo(x + w * 2.2, 1500); ctx.lineTo(x - w * 0.6, 1500); ctx.closePath(); ctx.fill(); }
  // yan paneller
  for (const x0 of [-260, 1000]) {
    ctx.beginPath(); ctx.roundRect(x0, 120, 340, 1500, 30); boya(ctx, MR.stdPanel, KONTUR, 6);
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.roundRect(x0 + 40, 200 + k * 210, 260, 26, 13); boya(ctx, MR.stdPanelIsik, null, 0); }
  }
  // yumuşak ışık noktaları (çok yavaş nefes alır)
  const r = rastgele(33);
  for (let i = 0; i < 14; i++) {
    const x = 120 + r() * 840, y = 120 + r() * 700, s = 10 + r() * 16, a = 0.18 + 0.06 * Math.sin(t * 0.8 + i);
    ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
  }
}

// ön planda kavisli sunucu masası (ekran uzayında)
function studyoMasasi(ctx, yUst, o = 1) {
  const kav = 40 * o;
  ctx.beginPath(); ctx.moveTo(-30, yUst + 30 * o); ctx.quadraticCurveTo(W / 2, yUst + 30 * o + kav, W + 30, yUst + 30 * o);
  ctx.lineTo(W + 30, H + 30); ctx.lineTo(-30, H + 30); ctx.closePath(); boya(ctx, MR.masaOn, KONTUR, 6 * o);
  ctx.save(); ctx.clip();
  ctx.strokeStyle = MR.masaSerit; ctx.lineWidth = 22 * o;
  ctx.beginPath(); ctx.moveTo(-30, yUst + 110 * o); ctx.quadraticCurveTo(W / 2, yUst + 110 * o + kav, W + 30, yUst + 110 * o); ctx.stroke();
  ctx.strokeStyle = MR.masaAltin; ctx.lineWidth = 6 * o;
  ctx.beginPath(); ctx.moveTo(-30, yUst + 140 * o); ctx.quadraticCurveTo(W / 2, yUst + 140 * o + kav, W + 30, yUst + 140 * o); ctx.stroke();
  ctx.restore();
  // üst tabla
  ctx.beginPath(); ctx.moveTo(-30, yUst); ctx.quadraticCurveTo(W / 2, yUst + kav, W + 30, yUst);
  ctx.lineTo(W + 30, yUst + 34 * o); ctx.quadraticCurveTo(W / 2, yUst + 34 * o + kav, -30, yUst + 34 * o); ctx.closePath();
  boya(ctx, MR.masaUst, KONTUR, 6 * o);
  // kâğıt destesi
  ctx.save(); ctx.translate(845, yUst + 6 * o); ctx.rotate(-0.05);
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.roundRect(-75 * o, (-14 - k * 7) * o, 150 * o, 18 * o, 4 * o); boya(ctx, k === 2 ? '#ffffff' : '#f1ece2', KONTUR, 4 * o); }
  ctx.restore();
}

// küçük, sabit "CANLI" etiketi (sol üst)
function canliEtiketi(ctx, alfa = 1) {
  ctx.save(); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.roundRect(60, 92, 190, 62, 31); boya(ctx, 'rgba(43,49,80,0.85)', KONTUR, 4);
  daire(ctx, 100, 123, 13, '#e4545a', 3);
  ctx.font = `800 36px ${YAZI_TIPI}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
  ctx.fillText('CANLI', 128, 126);
  ctx.restore();
}

// ------------------------------------------------ seyirci tribünü
function tribun(ctx, t) {
  ctx.fillStyle = MR.tribun; ctx.fillRect(-300, -300, W + 600, H + 600);
  // arka duvarda yumuşak ışık lekeleri + basamak çizgileri
  for (const [x, y, r] of [[200, 160, 170], [620, 110, 210], [980, 220, 150]]) {
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = MR.tribunKoyu;
  for (const y of [600, 980, 1400]) ctx.fillRect(-300, y, W + 600, 30);
}
// bir sıra koltuk sırtı (oturanların arkasında)
function koltukSirasi(ctx, y, R, xs) {
  for (const x of xs) {
    ctx.beginPath(); ctx.roundRect(x - 1.45 * R, y + 0.35 * R, 2.9 * R, 3.4 * R, 0.5 * R); boya(ctx, MR.koltuk, KONTUR, 6);
    ctx.fillStyle = MR.koltukIsik; ctx.beginPath(); ctx.roundRect(x - 1.25 * R, y + 0.5 * R, 2.5 * R, 0.3 * R, 0.15 * R); ctx.fill();
  }
}
// ön planda sahne kenarı (ekran uzayı)
function sahneKenari(ctx, yUst) {
  ctx.beginPath(); ctx.rect(-20, yUst, W + 40, H - yUst + 20); boya(ctx, MR.masaOn, KONTUR, 6);
  ctx.fillStyle = MR.masaSerit; ctx.fillRect(-20, yUst + 40, W + 40, 18);
  ctx.fillStyle = MR.masaAltin; ctx.fillRect(-20, yUst + 70, W + 40, 6);
  ctx.beginPath(); ctx.rect(-20, yUst - 18, W + 40, 26); boya(ctx, MR.masaUst, KONTUR, 6);
  for (let x = 70; x < W; x += 135) { ctx.fillStyle = 'rgba(255,240,200,0.5)'; ctx.beginPath(); ctx.arc(x, yUst + 140, 12, 0, Math.PI * 2); ctx.fill(); }
}

// ------------------------------------------------ kuyu sahnesi (park)
function park(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 1300);
  g.addColorStop(0, MR.gok); g.addColorStop(1, MR.gokAlt);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, 1700);
  // bulutlar (çok yavaş kayar)
  for (const [x, y, s] of [[230, 330, 1], [800, 230, 0.8], [620, 520, 0.6]]) {
    const xx = x + t * 6 * s;
    ctx.save(); ctx.translate(xx, y); ctx.scale(s, s);
    daireKumesi(ctx, [[-70, 10, 50], [0, -15, 65], [70, 10, 48], [20, 25, 45], [-30, 28, 42]], '#ffffff', 6);
    ctx.restore();
  }
  // uzak tepeler
  ctx.beginPath(); ctx.moveTo(-300, 1150); ctx.quadraticCurveTo(200, 930, 620, 1120); ctx.quadraticCurveTo(900, 990, 1380, 1120); ctx.lineTo(1380, 1500); ctx.lineTo(-300, 1500); ctx.closePath();
  boya(ctx, MR.tepe, KONTUR, 6);
  // ağaç (sağ arkada)
  ctx.beginPath(); ctx.rect(938, 900, 34, 260); boya(ctx, '#9a6a45', KONTUR, 6);
  daireKumesi(ctx, [[955, 860, 95], [890, 920, 70], [1020, 920, 70], [955, 960, 60]], '#8fc077', 6);
  // çimen zemin
  ctx.beginPath(); ctx.moveTo(-300, 1230); ctx.quadraticCurveTo(540, 1190, 1380, 1230); ctx.lineTo(1380, 2300); ctx.lineTo(-300, 2300); ctx.closePath();
  boya(ctx, MR.cimen, KONTUR, 6);
  ctx.strokeStyle = MR.cimenKoyu; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const r = rastgele(8);
  for (let i = 0; i < 26; i++) { const x = r() * 1080, y = 1290 + r() * 560; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y - 18); ctx.moveTo(x + 8, y); ctx.lineTo(x + 12, y - 16); ctx.stroke(); }
}
// kazılmış kuyu + toprak yığını + saplanmış kürek
function kuyu(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  // çukur
  ctx.beginPath(); ctx.ellipse(0, 0, 0.95 * s, 0.32 * s, 0, 0, Math.PI * 2); boya(ctx, MR.toprak, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(0, 0.04 * s, 0.78 * s, 0.24 * s, 0, 0, Math.PI * 2); boya(ctx, '#3c2a20', null, 0);
  ctx.fillStyle = '#2a1d16'; ctx.beginPath(); ctx.ellipse(0, 0.08 * s, 0.6 * s, 0.16 * s, 0, 0, Math.PI * 2); ctx.fill();
  // kürek (toprak yığınına saplı)
  ctx.save(); ctx.translate(-1.5 * s, -0.42 * s); ctx.rotate(derece(-14));
  ctx.beginPath(); ctx.roundRect(-0.06 * s, -1.75 * s, 0.12 * s, 1.55 * s, 0.05 * s); boya(ctx, '#b98552', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-0.26 * s, -1.95 * s, 0.52 * s, 0.16 * s, 0.08 * s); boya(ctx, '#b98552', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-0.3 * s, -0.25 * s); ctx.lineTo(0.3 * s, -0.25 * s); ctx.lineTo(0.26 * s, 0.25 * s); ctx.quadraticCurveTo(0, 0.5 * s, -0.26 * s, 0.25 * s); ctx.closePath();
  boya(ctx, '#aab3bd', KONTUR, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-0.18 * s, -0.18 * s, 0.07 * s, 0.32 * s);
  ctx.restore();
  // toprak yığını (solda)
  ctx.beginPath(); ctx.moveTo(-1.95 * s, 0.05 * s); ctx.quadraticCurveTo(-1.55 * s, -0.75 * s, -1.05 * s, -0.05 * s); ctx.closePath(); boya(ctx, MR.toprak, KONTUR, 6);
  ctx.fillStyle = MR.toprakKoyu; for (const [px, py] of [[-1.6, -0.25], [-1.35, -0.4], [-1.25, -0.15]]) { ctx.beginPath(); ctx.arc(px * s, py * s, 0.05 * s, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

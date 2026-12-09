// YAYLADA AYAK İZİ — mekân ve nesne çizimleri
const C = require('./cekirdek');
const { P, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik } = C;

// ---------- gökyüzü ----------
const GOK = {
  gunduz: [[0, '#9fb0bf'], [0.55, '#c9cdc8'], [1, '#e3d6bf']],
  aksam:  [[0, '#4b5677'], [0.5, '#8a7f95'], [1, '#d9a982']],
  gece:   [[0, '#0d1424'], [0.6, '#1b2740'], [1, '#2c3a58']],
  sabah:  [[0, '#c9d6e2'], [1, '#f1ede6']],
};
function gok(ctx, x, y, w, h, tur = 'gunduz', t = 0) {
  ctx.fillStyle = dogrusalGrad(ctx, 0, y, 0, y + h, GOK[tur]); ctx.fillRect(x, y, w, h);
  if (tur === 'gece') {
    const r = tohum(3);
    for (let i = 0; i < 160; i++) {
      const sx = x + r() * w, sy = y + r() * h * 0.7, a = 0.35 + 0.5 * r() * (0.7 + 0.3 * Math.sin(t * 2 + i));
      ctx.fillStyle = `rgba(235,240,255,${a})`; ctx.beginPath(); ctx.arc(sx, sy, 1 + r() * 2.2, 0, 7); ctx.fill();
    }
  }
  if (tur === 'gunduz') { // bulut bantları
    const r = tohum(11);
    for (let i = 0; i < 7; i++) {
      const bx = x + r() * w, by = y + h * (0.12 + r() * 0.35), bw = 260 + r() * 420;
      ctx.fillStyle = rgba('#eef0ec', 0.35 + r() * 0.2);
      ctx.fill(egri([[bx - bw / 2, by], [bx - bw / 4, by - 30 - r() * 30], [bx + bw / 8, by - 45], [bx + bw / 2, by - 10], [bx + bw / 2 - 20, by + 14], [bx - bw / 2 + 30, by + 14]]));
    }
  }
}

// ---------- Kara Dağ ----------
function dag(ctx, cx, tabanY, gen, yuk, o = {}) {
  const gece = o.gece, renk = gece ? '#141a28' : '#3e4656', ikinci = gece ? '#1d2537' : '#6f7d8e';
  // arka sırt
  sekil(ctx, egri([[cx - gen * 1.1, tabanY], [cx - gen * 0.75, tabanY - yuk * 0.45], [cx - gen * 0.45, tabanY - yuk * 0.38], [cx - gen * 0.1, tabanY - yuk * 0.55], [cx + gen * 0.5, tabanY - yuk * 0.5],
    [cx + gen * 0.9, tabanY - yuk * 0.35], [cx + gen * 1.2, tabanY]], true, 0.3), ikinci, { kontur: false });
  // ana zirve (sivri)
  const z = [cx + gen * 0.05, tabanY - yuk];
  const govde = cokgen([[cx - gen * 0.62, tabanY], [cx - gen * 0.3, tabanY - yuk * 0.48], [cx - gen * 0.12, tabanY - yuk * 0.72], z, [cx + gen * 0.2, tabanY - yuk * 0.74], [cx + gen * 0.36, tabanY - yuk * 0.52], [cx + gen * 0.68, tabanY]]);
  ctx.save(); ctx.fillStyle = dogrusalGrad(ctx, 0, tabanY - yuk, 0, tabanY, [[0, karis(renk, '#000', 0.05)], [1, karis(renk, ikinci, 0.4)]]); ctx.fill(govde);
  ctx.clip(govde);
  ctx.fillStyle = rgba('#000000', gece ? 0.25 : 0.18); ctx.fill(cokgen([z, [cx + gen * 0.2, tabanY - yuk * 0.74], [cx + gen * 0.36, tabanY - yuk * 0.52], [cx + gen * 0.68, tabanY], [cx + gen * 0.1, tabanY]]));
  // kar başlığı
  const kar = cokgen([[cx - gen * 0.17, tabanY - yuk * 0.66], [cx - gen * 0.08, tabanY - yuk * 0.7], [cx - gen * 0.03, tabanY - yuk * 0.63], [cx + gen * 0.04, tabanY - yuk * 0.69],
    [cx + gen * 0.11, tabanY - yuk * 0.62], [cx + gen * 0.2, tabanY - yuk * 0.7], [cx + gen * 0.24, tabanY - yuk * 0.66], z]);
  ctx.fillStyle = gece ? '#7d8aa6' : '#eef2f6'; ctx.fill(kar);
  ctx.fillStyle = gece ? rgba('#3a4660', 0.6) : rgba('#a9b7c9', 0.7); ctx.fill(cokgen([z, [cx + gen * 0.2, tabanY - yuk * 0.7], [cx + gen * 0.24, tabanY - yuk * 0.66], [cx + gen * 0.08, tabanY - yuk * 0.75]]));
  // kaya çizgileri
  ctx.strokeStyle = rgba('#000', 0.15); ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(cx - gen * 0.3 + i * gen * 0.12, tabanY - yuk * (0.3 + (i % 3) * 0.08)); ctx.lineTo(cx - gen * 0.25 + i * gen * 0.13, tabanY - yuk * 0.12); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = rgba(KONTUR, gece ? 0.5 : 0.65); ctx.lineJoin = 'round'; ctx.stroke(govde); ctx.restore();
}

// fener ışığı (dağdaki)
function fenerIsigi(ctx, x, y, guc = 1, t = 0) {
  if (guc <= 0) return;
  const tit = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3);
  isik(ctx, x, y, 140 * guc, '#ffcf7a', 0.35 * guc * tit, 'screen');
  isik(ctx, x, y, 40 * guc, '#fff1c2', 0.9 * guc * tit, 'screen');
  ctx.fillStyle = rgba('#fff8e0', guc); ctx.beginPath(); ctx.arc(x, y, 6 * guc, 0, 7); ctx.fill();
}

// ---------- tepeler, kavak ----------
function tepe(ctx, y, renk, genlik = 60, tohumNo = 1, x0 = -400, x1 = 1480) {
  const r = tohum(tohumNo); const pts = [[x0, 4000]];
  for (let x = x0; x <= x1; x += 160) pts.push([x, y - r() * genlik]);
  pts.push([x1, 4000]);
  sekil(ctx, egri(pts, true, 0.35), renk, { kontur: false });
}
function kavak(ctx, x, y, h, renk = '#d9a43a', t = 0, gece = false) {
  const s = Math.sin(t * 1.3 + x * 0.01) * 4;
  uzuv(ctx, [[x, y], [x, y - h * 0.35]], h * 0.04, gece ? '#2a2420' : '#5a4232', 3);
  const yol = egri([[x, y - h * 0.18], [x + h * 0.11, y - h * 0.45], [x + h * 0.08 + s, y - h * 0.8], [x + s * 1.3, y - h], [x - h * 0.08 + s, y - h * 0.8], [x - h * 0.11, y - h * 0.45]]);
  sekil(ctx, yol, gece ? '#1e2638' : renk, { lw: 4, golge: (c) => { c.fillStyle = rgba('#000', 0.15); c.fillRect(x, y - h, h * 0.2, h); c.fillStyle = rgba('#fff3c0', gece ? 0 : 0.3); c.fillRect(x - h * 0.12, y - h, h * 0.06, h); } });
}
function agac(ctx, x, y, r, renk = '#c9772f', gece = false) {
  uzuv(ctx, [[x, y], [x, y - r * 1.2]], r * 0.18, gece ? '#241f1c' : '#5a4232', 3);
  sekil(ctx, egri([[x - r, y - r * 1.2], [x - r * 0.7, y - r * 2], [x, y - r * 2.3], [x + r * 0.8, y - r * 1.95], [x + r, y - r * 1.2], [x, y - r * 0.85]]), gece ? '#1c2232' : renk, { lw: 4,
    golge: (c) => { c.fillStyle = rgba('#000', 0.14); c.fillRect(x, y - r * 2.4, r, r * 2); } });
}

// ---------- taş ev ----------
function tasEv(ctx, x, y, w, h, o = {}) {
  const gece = o.gece, t = o.t || 0;
  const duvar = gece ? '#3a3a48' : '#b8a68c';
  const yol = yuvarlakDik(x, y - h, w, h, 6);
  sekil(ctx, yol, duvar, { lw: 4, golge: (c) => {
    const r = tohum(Math.round(x * 7 + y));
    for (let sy = y - h + 8; sy < y; sy += 34) for (let sx = x - 20 + (Math.round(sy) % 2) * 22; sx < x + w; sx += 48 + r() * 18) {
      c.fillStyle = karis(duvar, r() < 0.5 ? '#8f7f68' : '#d3c4aa', 0.25 + r() * 0.3);
      c.strokeStyle = rgba(gece ? '#15151d' : '#6b5d4a', 0.55); c.lineWidth = 2;
      const p = yuvarlakDik(sx, sy, 40 + r() * 14, 26, 9); c.fill(p); c.stroke(p);
    }
    c.fillStyle = rgba('#000', 0.18); c.fillRect(x + w * 0.75, y - h, w * 0.25, h);
  } });
  // çatı (toprak dam + saçak)
  sekil(ctx, cokgen([[x - 18, y - h + 4], [x + w + 18, y - h + 4], [x + w + 8, y - h - 26], [x - 8, y - h - 26]]), gece ? '#2a2630' : '#6e5a48', { lw: 4 });
  for (let i = 0; i < w / 30; i++) sekil(ctx, elips(x + 6 + i * 30, y - h + 6, 7, 7), gece ? '#3b3330' : '#8a6a4e', { lw: 2.5 });
  // baca + duman
  if (o.baca !== false) {
    const bx = x + w * 0.72;
    sekil(ctx, yuvarlakDik(bx, y - h - 80, 34, 60, 4), gece ? '#2c2c36' : '#8c7a66', { lw: 4 });
    if (o.duman !== false) for (let i = 0; i < 6; i++) {
      const f = ((t * 0.25 + i / 6) % 1), dx = Math.sin(f * 5 + i) * 18 + f * 50, r0 = 16 + f * 46;
      ctx.fillStyle = rgba(gece ? '#5a5f70' : '#e7e4de', (1 - f) * 0.55); ctx.beginPath(); ctx.arc(bx + 17 + dx, y - h - 90 - f * 260, r0, 0, 7); ctx.fill();
    }
  }
  // kapı
  if (o.kapi !== false) kapiCiz(ctx, x + w * (o.kapiX || 0.22), y, 110, 200, { gece, acik: o.kapiAcik || 0, sars: o.sars || 0 });
  // pencere
  if (o.pencere !== false) {
    const px = x + w * 0.58, py = y - h * 0.68;
    sekil(ctx, yuvarlakDik(px, py, 92, 92, 4), o.isikli ? '#f5c46a' : (gece ? '#1b2232' : '#7f93a6'), { lw: 4, golge: (c) => {
      if (!o.isikli && !gece) { c.fillStyle = rgba('#fff', 0.35); c.fill(cokgen([[px, py + 30], [px + 30, py], [px + 50, py], [px, py + 50]])); }
    } });
    cizgi(ctx, [[px + 46, py], [px + 46, py + 92]], 6, gece ? '#2a2326' : '#6b4a32'); cizgi(ctx, [[px, py + 46], [px + 92, py + 46]], 6, gece ? '#2a2326' : '#6b4a32');
    sekil(ctx, yuvarlakDik(px - 8, py - 8, 108, 108, 6), 'rgba(0,0,0,0)', { lw: 6, kontur: gece ? '#2a2326' : '#6b4a32' });
    if (o.isikli) isik(ctx, px + 46, py + 46, 130, '#ffc46a', 0.35);
  }
}

function kapiCiz(ctx, x, y, w, h, o = {}) {
  const ac = o.acik || 0, gece = o.gece;
  const sars = o.sars ? Math.sin(o.sars * 60) * 3 * Math.exp(-o.sars * 6) : 0;
  sekil(ctx, yuvarlakDik(x - 8, y - h - 10, w + 16, h + 10, 4), gece ? '#241c1e' : '#4a3426', { lw: 4 });
  // iç karanlık
  ctx.fillStyle = o.icRenk || '#140e10'; ctx.fillRect(x, y - h, w, h);
  const kw = w * (1 - ac);
  if (kw > 2) {
    const yol = yuvarlakDik(x + sars, y - h, kw, h, 3);
    sekil(ctx, yol, gece ? '#3a2a24' : '#7a5236', { lw: 4, golge: (c) => {
      c.strokeStyle = rgba('#2a1a12', 0.5); c.lineWidth = 3;
      for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + sars + kw * i / 4, y - h); c.lineTo(x + sars + kw * i / 4, y); c.stroke(); }
      c.fillStyle = rgba('#000', 0.15); c.fillRect(x + sars, y - h, kw, 14);
    } });
    sekil(ctx, elips(x + sars + kw * 0.8, y - h * 0.48, 9, 9), '#8a8a8a', { lw: 3 });
    sekil(ctx, elips(x + sars + kw * 0.8, y - h * 0.48 + 14, 12, 12), 'rgba(0,0,0,0)', { lw: 3.5, kontur: '#5a5a5a' });
  }
}

function odun(ctx, x, y, n = 5, sira = 3, r = 22) {
  for (let s = 0; s < sira; s++) for (let i = 0; i < n - s; i++) {
    const cx = x + i * r * 2 + s * r, cy = y - r - s * r * 1.75;
    sekil(ctx, elips(cx, cy, r, r), '#b98b5a', { lw: 3.5, golge: (c) => {
      c.strokeStyle = rgba('#7a5232', 0.7); c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r * 0.55, 0, 7); c.stroke(); c.beginPath(); c.arc(cx, cy, r * 0.2, 0, 7); c.stroke();
    } });
  }
}

// ---------- tabela ----------
function tabela(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  uzuv(ctx, [[0, 0], [0, -330]], 16, '#6d6e70', 4);
  sekil(ctx, yuvarlakDik(-170, -420, 340, 120, 10), '#e7c64d', { lw: 5, golge: (c) => {
    const r = tohum(4); c.fillStyle = rgba('#8a4a2a', 0.45); for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(-170 + r() * 340, -420 + r() * 120, 3 + r() * 9, 0, 7); c.fill(); }
  } });
  sekil(ctx, yuvarlakDik(-160, -410, 320, 100, 6), 'rgba(0,0,0,0)', { lw: 4, kontur: '#2b2b2b' });
  ctx.fillStyle = '#2b2b2b'; ctx.font = 'bold 52px Sans2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('KARAKAYA', 0, -378); ctx.font = 'bold 36px Sans2'; ctx.fillText('4 KM', 0, -330);
  ctx.restore();
}

// ---------- dolmuş (dıştan, yandan) ----------
function dolmus(ctx, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.ayna ? -1 : 1), s);
  const zip = Math.sin((o.t || 0) * 20) * (o.hareket ? 2 : 0);
  ctx.translate(0, zip);
  const gov = egri([[-330, -40], [-336, -250], [-300, -330], [200, -335], [290, -300], [335, -160], [340, -40]], true, 0.2);
  sekil(ctx, gov, '#ece6d6', { lw: 5, golge: (c) => {
    c.fillStyle = '#3f6fa3'; c.fillRect(-340, -150, 700, 26); c.fillStyle = '#c8b98f'; c.fillRect(-340, -80, 700, 40);
    c.fillStyle = rgba('#000', 0.1); c.fillRect(-340, -335, 700, 40);
  } });
  // camlar
  for (let i = 0; i < 4; i++) sekil(ctx, yuvarlakDik(-300 + i * 120, -300, 104, 110, 10), '#5f7488', { lw: 4, golge: (c) => { c.fillStyle = rgba('#fff', 0.3); c.fill(cokgen([[-300 + i * 120, -230], [-240 + i * 120, -300], [-210 + i * 120, -300], [-300 + i * 120, -200]])); } });
  sekil(ctx, egri([[190, -300], [280, -292], [320, -180], [190, -180]], true, 0.2), '#5f7488', { lw: 4 });
  if (o.sofor) { ctx.save(); ctx.beginPath(); ctx.rect(190, -300, 130, 120); ctx.clip(); ctx.fillStyle = '#3a2f2c'; ctx.beginPath(); ctx.arc(240, -230, 34, 0, 7); ctx.fill(); ctx.fillRect(200, -200, 80, 40); ctx.restore(); }
  for (const wx of [-210, 220]) {
    sekil(ctx, elips(wx, -38, 62, 62), '#2a2628', { lw: 5 });
    sekil(ctx, elips(wx, -38, 28, 28), '#b9b9b9', { lw: 3, golge: (c) => { c.strokeStyle = '#7a7a7a'; c.lineWidth = 3; const a = (o.tekerAci || 0); for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(wx, -38); c.lineTo(wx + Math.cos(a + k * 1.57) * 26, -38 + Math.sin(a + k * 1.57) * 26); c.stroke(); } } });
  }
  sekil(ctx, elips(330, -130, 12, 16), '#ffe9a8', { lw: 3 });
  ctx.restore();
}

// ---------- iç mekân parçaları ----------
function duvar(ctx, x, y, w, h, renk, o = {}) {
  ctx.fillStyle = renk; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = dogrusalGrad(ctx, 0, y, 0, y + h, [[0, rgba('#000', 0.12)], [0.4, rgba('#000', 0)], [1, rgba('#000', 0.08)]]); ctx.fillRect(x, y, w, h);
  if (o.desen) { const r = tohum(17); ctx.fillStyle = rgba(koyu(renk, 0.25), 0.25);
    for (let i = 0; i < (w * h) / 9000; i++) { const px = x + r() * w, py = y + r() * h; ctx.beginPath(); ctx.ellipse(px, py, 5, 9, 0.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(px + 7, py + 4, 5, 9, -0.6, 0, 7); ctx.fill(); } }
  if (o.lekeli) { const r = tohum(23); for (let i = 0; i < 6; i++) { ctx.fillStyle = rgba('#6b5a44', 0.06 + r() * 0.05); ctx.beginPath(); ctx.ellipse(x + r() * w, y + r() * h, 40 + r() * 90, 30 + r() * 60, r(), 0, 7); ctx.fill(); } }
}
function zemin(ctx, x, y, w, h, renk = '#8a6544') {
  ctx.fillStyle = renk; ctx.fillRect(x, y, w, h);
  const r = tohum(31); ctx.lineWidth = 3;
  for (let py = y; py < y + h; py += 52) { ctx.strokeStyle = rgba('#3a2618', 0.35); ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + w, py); ctx.stroke();
    for (let px = x + r() * 200; px < x + w; px += 240 + r() * 200) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + 52); ctx.stroke(); } }
  ctx.fillStyle = dogrusalGrad(ctx, 0, y, 0, y + h, [[0, rgba('#000', 0.25)], [1, rgba('#000', 0)]]); ctx.fillRect(x, y, w, h);
}
function kilim(ctx, x, y, w, h) {
  sekil(ctx, yuvarlakDik(x, y, w, h, 6), '#9b2f2f', { lw: 4, golge: (c) => {
    c.strokeStyle = '#e2b25a'; c.lineWidth = 8; c.strokeRect(x + 16, y + 12, w - 32, h - 24);
    c.fillStyle = '#2f3f6b'; for (let i = 0; i < 5; i++) { const cx = x + w * (0.15 + i * 0.175), cy = y + h / 2; c.fill(cokgen([[cx, cy - h * 0.28], [cx + 30, cy], [cx, cy + h * 0.28], [cx - 30, cy]])); }
    c.fillStyle = '#e8d9b0'; for (let i = 0; i < 5; i++) { const cx = x + w * (0.15 + i * 0.175), cy = y + h / 2; c.fill(cokgen([[cx, cy - 12], [cx + 10, cy], [cx, cy + 12], [cx - 10, cy]])); }
  } });
}
function soba(ctx, x, y, s = 1, t = 0, yanik = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  uzuv(ctx, [[0, -300], [0, -900]], 44, '#3a3a3e', 4);
  sekil(ctx, yuvarlakDik(-90, -300, 180, 290, 30), '#2e2e33', { lw: 5, golge: (c) => { c.fillStyle = rgba('#fff', 0.1); c.fillRect(-70, -300, 30, 290); } });
  sekil(ctx, yuvarlakDik(-100, -320, 200, 36, 10), '#45454b', { lw: 5 });
  const kap = yuvarlakDik(-50, -200, 100, 80, 10);
  if (yanik) { const tit = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 5.3);
    sekil(ctx, kap, '#ff9a3c', { lw: 4, golge: (c) => { c.fillStyle = rgba('#ffe08a', tit); c.fillRect(-50, -150, 100, 30); } });
    isik(ctx, 0, -160, 260, '#ff9a3c', 0.28 * tit);
  } else sekil(ctx, kap, '#1e1e22', { lw: 4 });
  for (const lx of [-70, 70]) uzuv(ctx, [[lx, -12], [lx * 1.1, 0]], 14, '#2e2e33', 3);
  ctx.restore();
}
function pencere(ctx, x, y, w, h, manzara, o = {}) {
  ctx.save();
  const ic = yuvarlakDik(x, y, w, h, 4);
  ctx.save(); ctx.clip(ic); manzara(ctx, x, y, w, h); ctx.restore();
  if (o.bugu) { ctx.save(); ctx.clip(ic); ctx.fillStyle = radyalGrad(ctx, x + w / 2, y + h / 2, Math.min(w, h) * 0.3, Math.max(w, h) * 0.75, [[0, rgba('#ffffff', 0)], [1, rgba('#dfe9f5', o.bugu)]]); ctx.fillRect(x, y, w, h); ctx.restore(); }
  const cer = o.cerceve || '#6b4a32';
  ctx.lineJoin = 'round';
  sekil(ctx, ic, 'rgba(0,0,0,0)', { lw: 18, kontur: cer }); sekil(ctx, ic, 'rgba(0,0,0,0)', { lw: 4 });
  if (o.kayit !== false) { cizgi(ctx, [[x + w / 2, y], [x + w / 2, y + h]], 12, cer); cizgi(ctx, [[x, y + h * 0.45], [x + w, y + h * 0.45]], 12, cer); }
  sekil(ctx, yuvarlakDik(x - 26, y + h, w + 52, 26, 4), koyu(cer, 0.05), { lw: 4 });
  ctx.restore();
}
function perde(ctx, x, y, w, h, renk, acik = 0.5, taraf = 1, t = 0) {
  const gen = w * (1 - acik * 0.7);
  const x0 = taraf > 0 ? x : x + w - gen;
  const sal = Math.sin(t * 1.5) * 4;
  sekil(ctx, egri([[x0, y], [x0 + gen, y], [x0 + gen + sal, y + h * 0.5], [x0 + gen + sal * 1.5, y + h], [x0, y + h]], true, 0.2), renk, { lw: 4, golge: (c) => {
    c.strokeStyle = rgba(koyu(renk, 0.3), 0.5); c.lineWidth = 4; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x0 + gen * i / 6, y); c.lineTo(x0 + gen * i / 6 + sal, y + h); c.stroke(); }
  } });
}
function cerceveliFoto(ctx, x, y, w, h, icerik, o = {}) {
  ctx.save();
  if (o.egim) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(o.egim); ctx.translate(-x - w / 2, -y - h / 2); }
  ctx.fillStyle = rgba('#000', 0.2); ctx.fillRect(x + 8, y + 10, w, h);
  sekil(ctx, yuvarlakDik(x, y, w, h, 3), o.cerceve || '#5a3e2a', { lw: 4 });
  const pad = o.pad || 14;
  ctx.save(); ctx.beginPath(); ctx.rect(x + pad, y + pad, w - pad * 2, h - pad * 2); ctx.clip(); icerik(ctx, x + pad, y + pad, w - pad * 2, h - pad * 2); ctx.restore();
  ctx.strokeStyle = rgba(KONTUR, 0.8); ctx.lineWidth = 3; ctx.strokeRect(x + pad, y + pad, w - pad * 2, h - pad * 2);
  ctx.restore();
}
function duvarSaati(ctx, x, y, r, t) {
  sekil(ctx, elips(x, y, r, r), '#f3ead6', { lw: 6, kontur: '#4a3426' });
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; cizgi(ctx, [[x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78], [x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9]], 4, KONTUR); }
  const sn = Math.floor(t) % 60;
  cizgi(ctx, [[x, y], [x + Math.cos(-1.2) * r * 0.5, y + Math.sin(-1.2) * r * 0.5]], 6, KONTUR);
  cizgi(ctx, [[x, y], [x + Math.cos(0.3) * r * 0.72, y + Math.sin(0.3) * r * 0.72]], 4, KONTUR);
  cizgi(ctx, [[x, y], [x + Math.cos(sn / 60 * Math.PI * 2 - Math.PI / 2) * r * 0.8, y + Math.sin(sn / 60 * Math.PI * 2 - Math.PI / 2) * r * 0.8]], 2, '#b03030');
}
function bayrak(ctx, x, y, w, h, t = 0) {
  const p = P(); p.moveTo(x, y);
  for (let i = 0; i <= 10; i++) p.lineTo(x + w * i / 10, y + Math.sin(t * 2 + i * 0.6) * 4 * (i / 10));
  for (let i = 10; i >= 0; i--) p.lineTo(x + w * i / 10, y + h + Math.sin(t * 2 + i * 0.6) * 4 * (i / 10));
  p.closePath(); sekil(ctx, p, '#d32f2f', { lw: 3.5 });
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + w * 0.4, y + h / 2, h * 0.25, 0, 7); ctx.fill();
  ctx.fillStyle = '#d32f2f'; ctx.beginPath(); ctx.arc(x + w * 0.44, y + h / 2, h * 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; yildiz(ctx, x + w * 0.6, y + h / 2, h * 0.11);
}
function yildiz(ctx, x, y, r) { const p = P(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + 0.3, rr = i % 2 ? r * 0.42 : r; i ? p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : p.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } p.closePath(); ctx.fill(p); }

// sıra (önden): masa üstü + ön panel
function sira(ctx, x, y, w, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  sekil(ctx, cokgen([[-w / 2 - 10, -16], [w / 2 + 10, -16], [w / 2, 10], [-w / 2, 10]]), '#a9794f', { lw: 4 });
  sekil(ctx, yuvarlakDik(-w / 2, 10, w, 150, 4), '#8c6040', { lw: 4, golge: (c) => { c.fillStyle = rgba('#000', 0.12); c.fillRect(-w / 2, 10, w, 20); c.strokeStyle = rgba('#3a2618', 0.3); c.lineWidth = 3; c.beginPath(); c.moveTo(-w / 2, 85); c.lineTo(w / 2, 85); c.stroke(); } });
  ctx.restore();
}

// kar taneleri (deterministik)
function kar(ctx, x, y, w, h, t, yogun = 120, hiz = 70, seed = 5, boy = 1) {
  const r = tohum(seed);
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < yogun; i++) {
    const bx = r() * w, by = r() * h, rr = (1.5 + r() * 3.5) * boy, sp = hiz * (0.6 + r() * 0.8);
    const yy = (by + t * sp) % h, xx = (bx + Math.sin(t * 0.8 + i) * 18 + 2000 * w) % w;
    ctx.globalAlpha = 0.5 + r() * 0.5; ctx.beginPath(); ctx.arc(x + xx, y + yy, rr, 0, 7); ctx.fill();
  }
  ctx.restore();
}

module.exports = { gok, dag, fenerIsigi, tepe, kavak, agac, tasEv, kapiCiz, odun, tabela, dolmus, duvar, zemin, kilim, soba, pencere, perde, cerceveliFoto, duvarSaati, bayrak, yildiz, sira, kar };

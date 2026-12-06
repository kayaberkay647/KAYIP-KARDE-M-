// TEK ERKEK — çekimler 1: açılış → market (L01–L14)
const M = require('./motor');
const { C, Kr, W, H, RENK, UP } = M;
const { P, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, yumusak, ioCubic, cikis } = C;
const ZEM = 1460;

Kr.K.BILIM2 = { ...Kr.K.MUTANT_E, ust: { tur: 'ceket', renk: '#e6ebe8', ic: '#8fb0c8' }, alt: { tur: 'pantolon', renk: '#3a4050' }, sac: { stil: 'kel', renk: '#7a8474', parlak: '#a0aa98' }, gozluk: { renk: '#222', tur: 'kalin' } };

function kam(ctx, S, a, b = a, ease = ioCubic, p = S.p) {
  const f = ease(kis(p)); const x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f), z = lerp(a.z || 1, b.z || 1, f);
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-x, -y);
}
function kirp(t, faz = 0) { const per = 3.4, l = (t + faz) % per; return l < 0.14 ? Math.abs(l - 0.07) / 0.07 : 1; }
function sis(ctx, a, renk = '#0a1020') { ctx.save(); ctx.fillStyle = rgba(renk, a); ctx.fillRect(-W, -H, W * 3, H * 3); ctx.restore(); }
function glitch(ctx, g, kare) {
  if (g <= 0) return;
  const r = tohum(kare * 7 + 3);
  const img = ctx.canvas;
  for (let i = 0; i < 7; i++) {
    const y = r() * H, h = 20 + r() * 90, dx = (r() - 0.5) * 120 * g;
    ctx.drawImage(img, 0, y, W, h, dx, y, W, h);
  }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba(RENK.mutant, 0.12 * g); ctx.fillRect(0, 0, W, H); ctx.restore();
}

// ---------- 1. açılış: dünyadaki tek erkek ----------
function acilis(ctx, S) {
  M.arka(ctx, '#17243f', '#0a1020'); M.yildizlar(ctx, S.t, 0.4);
  M.sehir(ctx, ZEM, '#101a2d', 0.9, 3, 0.06); M.zemin(ctx, ZEM);
  ctx.save(); kam(ctx, S, { x: 540, y: 960, z: 1.05 }, { x: 540, y: 960, z: 1 });
  isik(ctx, 540, 1050, 560, '#3a6bff', 0.2);
  M.figur(ctx, 'BURAK', 540, ZEM, 0.82, { t: S.t, goz: kirp(S.t, 1) });
  const g = cikis(S.u / 0.55);
  M.nisangah(ctx, 540, 1045, lerp(760, 460, g), lerp(1150, 930, g), RENK.sari, { L: 70 });
  ctx.restore();
  M.hud(ctx, 'İstanbul · 21. gün · 06.47', S.t);
  const f = kis(S.u / 1.4), v = Math.max(1, Math.round(3.95e9 * Math.pow(1 - f, 4)));
  M.sayac(ctx, 540, 196, 'Dünyadaki erkekler', v, { renk: v === 1 ? RENK.sari : '#fff', cerceve: v === 1 ? RENK.sari : undefined });
}

// ---------- 2. kalabalık: sekiz milyar mutant ----------
function kalabalik(ctx, S) {
  M.arka(ctx, '#121c33', '#070b16'); M.sehir(ctx, 980, '#0e1628', 1.1, 8, 0.03);
  M.zemin(ctx, 980, '#0c1322');
  const SIRA = [[980, 0.27, [110, 245, 390, 540, 690, 835, 970]], [1110, 0.37, [125, 330, 540, 750, 955]], [1270, 0.5, [150, 400, 680, 930]], [ZEM, 0.66, [215, 540, 865]]];
  ctx.save(); kam(ctx, S, { x: 540, y: 990, z: 1 }, { x: 540, y: 940, z: 1 });
  SIRA.forEach(([z, s, xs], i) => {
    xs.forEach((x, j) => {
      const ad = M.MUTANTLAR[(i * 3 + j) % M.MUTANTLAR.length];
      M.figur(ctx, ad, x, z, s, { t: S.t + j, egim: Math.sin(S.t * 0.9 + i + j * 1.7) * 0.05, gozGuc: 0.9, kolL: j % 2 ? 'yan' : 'onde', kolR: 'yan', nefes: false });
    });
    if (i < SIRA.length - 1) sis(ctx, 0.32);
  });
  ctx.restore();
  M.hud(ctx, 'Dünya · 21. gün', S.t);
  M.sayac(ctx, 540, 196, 'Dünyadaki mutantlar', 8019874221 + Math.floor(S.u * 37), { renk: RENK.yesil });
  if (S.u > 1.35) M.etiket(ctx, 540, 1480, 'Seni arıyor', RENK.kirmizi, { s: 1 + 0.2 * (1 - cikis((S.u - 1.35) / 0.15)) });
}

// ---------- 3. metro: hapşırık ----------
function metro(ctx, S) {
  const t = S.t;
  ctx.fillStyle = '#233249'; ctx.fillRect(0, 0, W, H);
  // pencere bandı (tünel akıyor)
  ctx.fillStyle = '#060a12'; ctx.fillRect(0, 560, W, 330);
  for (let i = 0; i < 6; i++) { const x = ((i * 260 - t * 1400) % 1560 + 1560) % 1560 - 240; ctx.fillStyle = 'rgba(255,220,150,0.5)'; ctx.fillRect(x, 700, 140, 10); }
  ctx.fillStyle = '#2d405e'; for (let x = 0; x < W; x += 270) ctx.fillRect(x, 560, 22, 330);
  ctx.fillStyle = '#1b2638'; ctx.fillRect(0, 540, W, 24); ctx.fillRect(0, 886, W, 24);
  // tavan ışıkları
  for (let x = 90; x < W; x += 300) { ctx.fillStyle = '#e9f1ff'; ctx.fill(yuvarlakDik(x, 300, 200, 22, 10)); isik(ctx, x + 100, 320, 220, '#cfe0ff', 0.12); }
  ctx.fillStyle = '#3b4250'; ctx.fillRect(0, ZEM, W, H);
  ctx.fillStyle = '#4a5262'; ctx.fillRect(0, ZEM, W, 8);
  // tutunma barı ve direkler
  ctx.fillStyle = '#c9cfd8'; ctx.fillRect(0, 420, W, 14);
  for (const x of [300, 780]) { sekil(ctx, yuvarlakDik(x - 9, 420, 18, ZEM - 420, 9), '#d9b24a', { lw: 3 }); }
  const hap = S.kel('L03', 6) + 0.05; // "hapşırıkla"
  const a = S.u - hap;
  const kis1 = [['KADIN', 170, 0.6], ['SOFOR', 430, 0.64], ['ELIF', 680, 0.62], ['MUHTAR', 905, 0.6]];
  kis1.forEach(([ad, x, s], i) => {
    const o = { t: t + i, goz: kirp(t, i * 0.8) };
    if (ad === 'SOFOR') {
      if (a > -0.45 && a < 0) { o.egim = -0.12 * (1 + a / 0.45); o.goz = 0.1; o.ifade = { kasKalk: 0.6 }; }
      else if (a >= 0 && a < 0.5) { o.egim = 0.22 * (1 - a / 0.5); o.kolR = 'cene'; o.goz = 0; }
      else if (a >= 0.5) { o.kolR = 'cene'; o.egim = 0.04; }
    } else if (a > 0.3) { o.ifade = { korku: 0.7 }; o.don = ad === 'KADIN' ? -0.6 : 0.6; o.bakis = [ad === 'KADIN' ? 1 : -1, 0]; }
    M.figur(ctx, ad, x, ZEM, s, o);
  });
  // yeşil bulut
  if (a > 0) {
    const [hx, hy] = M.basMerkez('SOFOR', 430, ZEM, 0.64);
    const r = tohum(4);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 40; i++) {
      const an = (r() - 0.5) * 2.4, hiz = 120 + r() * 520, f = cikis(a / (1.4 + r()));
      const x = hx + Math.cos(an) * hiz * f * (r() < 0.5 ? -1 : 1), y = hy + 60 + Math.sin(an) * hiz * 0.4 * f;
      ctx.fillStyle = rgba(RENK.mutant, 0.35 * (1 - f * 0.5)); ctx.beginPath(); ctx.arc(x, y, 10 + r() * 30 * (0.4 + f), 0, 7); ctx.fill();
    }
    ctx.restore();
    for (let i = 0; i < 4; i++) { const f = cikis(a / 1.5); M.virusIkon(ctx, 430 + (i - 1.5) * 200 * f, 700 + Math.sin(i * 2 + t) * 60, 22 + i * 4, RENK.mutant, t + i); }
  }
  M.hud(ctx, 'İstanbul · 3 hafta önce', S.t);
}

// ---------- 4. haber kanalları ----------
function tvIcerik(ctx, x, y, w, h, i, t) {
  const tip = i % 5;
  if (tip === 0) M.virusIkon(ctx, x + w / 2, y + h * 0.42, h * 0.22, RENK.mutant, t + i);
  else if (tip === 1) M.kure(ctx, x + w / 2, y + h * 0.42, h * 0.3, { p: 0.4 + 0.1 * Math.sin(t), don: t * 0.02 });
  else if (tip === 2) { ctx.fillStyle = '#fff'; ctx.fillRect(x + w / 2 - 50, y + h * 0.42 - 50, 100, 100); ctx.fillStyle = RENK.kirmizi; ctx.fillRect(x + w / 2 - 14, y + h * 0.42 - 38, 28, 76); ctx.fillRect(x + w / 2 - 38, y + h * 0.42 - 14, 76, 28); }
  else if (tip === 3) { ctx.strokeStyle = RENK.kirmizi; ctx.lineWidth = 6; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const px = x + 20 + k * (w - 40) / 10, py = y + h * 0.7 - Math.pow(k / 10, 2.4) * h * 0.55; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.font = '900 40px IDBlack'; ctx.fillStyle = '#fff'; ctx.fillText('%300', x + 20, y + 50); }
  else { ctx.save(); ctx.beginPath(); ctx.rect(x, y + h * 0.25, w, h * 0.3); ctx.clip(); for (let k = -4; k < 12; k++) { ctx.fillStyle = k % 2 ? '#111' : RENK.sari; ctx.beginPath(); ctx.moveTo(x + k * 50, y + h * 0.25); ctx.lineTo(x + k * 50 + 50, y + h * 0.25); ctx.lineTo(x + k * 50, y + h * 0.55); ctx.lineTo(x + k * 50 - 50, y + h * 0.55); ctx.fill(); } ctx.restore(); ctx.font = '900 30px IBlack'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('KARANTİNA', x + w / 2, y + h * 0.42 + 10); ctx.textAlign = 'left'; }
  ctx.fillStyle = RENK.kirmizi; ctx.fillRect(x, y + h - 74, w, 34);
  ctx.font = '900 22px IBlack'; ctx.fillStyle = '#fff'; ctx.fillText('SON DAKİKA', x + 10, y + h - 50);
  ctx.fillStyle = '#f2f2f2'; ctx.fillRect(x, y + h - 40, w, 40);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y + h - 40, w, 40); ctx.clip();
  ctx.font = '800 24px IXBold'; ctx.fillStyle = '#111'; const tx = x + w - ((t * 90 + i * 40) % (w + 300)); ctx.fillText('YEŞİL GRİP · TÜM DÜNYADA ALARM', tx, y + h - 12); ctx.restore();
}
function haber(ctx, S) {
  M.arka(ctx, '#121a2c', '#080c16');
  ctx.save(); kam(ctx, S, { x: 540, y: 905, z: 2.6 }, { x: 540, y: 905, z: 1 }, (p) => cikis(kis((p - 0.12) / 0.6)));
  const cw = 300, chh = 240, gx = 30, gy = 30, x0 = 540 - (cw * 3 + gx * 2) / 2, y0 = 905 - (chh * 4 + gy * 3) / 2;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const i = r * 3 + c;
    M.ekranCerceve(ctx, x0 + c * (cw + gx), y0 + r * (chh + gy), cw, chh, { zemin: ['#0b2140', '#1a1030', '#102a20'][i % 3], ic: (cx, x, y, w, h) => tvIcerik(cx, x, y, w, h, i, S.t) });
  }
  ctx.restore();
  M.hud(ctx, 'Tüm kanallar · canlı', S.t);
}

// ---------- 5. ateş ----------
function ates(ctx, S) {
  M.arka(ctx, '#3a0f14', '#12060a'); isik(ctx, 540, 900, 700, '#ff3b30', 0.2);
  const f = cikis(S.u / 1.2), v = 36.5 + f * 4.7;
  ctx.save(); ctx.translate(540, 920);
  sekil(ctx, yuvarlakDik(-60, -520, 120, 820, 60), 'rgba(235,240,250,0.9)', { lw: 7 });
  sekil(ctx, elips(0, 330, 120, 120), 'rgba(235,240,250,0.9)', { lw: 7 });
  ctx.fillStyle = RENK.kirmizi; ctx.beginPath(); ctx.arc(0, 330, 92, 0, 7); ctx.fill();
  const hgt = lerp(160, 760, (v - 35) / 7); ctx.fill(yuvarlakDik(-28, 300 - hgt, 56, hgt, 28));
  isik(ctx, 0, 330, 200, '#ff6a4a', 0.4);
  ctx.strokeStyle = '#333'; ctx.lineWidth = 5; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(60, -440 + i * 80); ctx.lineTo(i % 2 ? 90 : 110, -440 + i * 80); ctx.stroke(); }
  ctx.restore();
  M.hud(ctx, '1. gün · belirti 1', S.t);
  M.sayac(ctx, 540, 196, 'Vücut ısısı', v.toFixed(1).replace('.', ',') + '°', { renk: v > 39 ? RENK.kirmizi : '#fff' });
}

// ---------- 6. uykusuzluk ----------
function uyku(ctx, S) {
  M.arka(ctx, '#101a33', '#060a14'); M.yildizlar(ctx, S.t, 0.6); M.ay(ctx, 820, 470, 80);
  const saat = 72 * cikis(S.u / 1.3);
  ctx.save(); ctx.translate(540, 940);
  sekil(ctx, yuvarlakDik(-380, -170, 760, 340, 40), '#14161c', { lw: 7 });
  ctx.font = '900 210px IDBlack'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = RENK.kirmizi; ctx.shadowColor = RENK.kirmizi; ctx.shadowBlur = 30;
  ctx.fillText(Math.sin(S.t * 6) > 0 ? '03:47' : '03 47', 0, 10);
  ctx.restore();
  M.hud(ctx, '3. gün · belirti 2', S.t);
  M.sayac(ctx, 540, 196, 'Uyanık geçen saat', Math.round(saat), {});
  M.etiket(ctx, 540, 1290, 'Uykusuzluk', '#2a3554', { boy: 44 });
}

// ---------- 7. gözler ----------
function gozler(ctx, S) {
  const yak = S.kel('L05', 5) - 0.1; // "gözler."
  const a = S.u - yak, on = a > 0;
  M.arka(ctx, '#0c1222', '#05070e');
  isik(ctx, 540, 600, 520, '#ffe9b0', 0.12);
  cizgi(ctx, [[540, 0], [540, 420]], 4, '#333'); sekil(ctx, elips(540, 440, 30, 36), on ? '#5a5a50' : '#fff3c4', { lw: 4 });
  M.zemin(ctx, ZEM, '#0a0f1c');
  ctx.save(); kam(ctx, S, { x: 540, y: 980, z: 1 }, { x: 540, y: 960, z: 1.08 });
  M.figur(ctx, 'MUTANT_K', 540, ZEM, 0.86, { t: S.t, goz: on ? 1 : 0.05, gozGuc: on ? lerp(2.2, 1.1, kis(a / 0.6)) : 0, ifade: on ? { kizgin: 0.4 } : { uyku: true } });
  ctx.restore();
  if (on && a < 0.5) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = rgba(RENK.mutant, 1 - a / 0.5); ctx.lineWidth = 14; const [hx, hy] = M.basMerkez('MUTANT_K', 540, ZEM, 0.86); ctx.beginPath(); ctx.arc(hx, hy, 80 + a * 1200, 0, 7); ctx.stroke(); ctx.restore(); }
  glitch(ctx, on ? kis(1 - a / 0.35) : 0, S.kare);
  M.hud(ctx, '7. gün · belirti 3', S.t, { renk: RENK.yesil });
}

// ---------- 8. mutantlar: bir daha uyumadı ----------
function sokakGece(ctx, S, lamba = true) {
  M.arka(ctx, '#121d36', '#070b16'); M.yildizlar(ctx, S.t, 0.5); M.ay(ctx, 830, 420, 70);
  M.sehir(ctx, 1180, '#0f182b', 1.1, 9, 0.05, '#7dff9a');
  M.zemin(ctx, 1180, '#0d1424');
  ctx.fillStyle = '#151d30'; ctx.fillRect(-W, 1180, W * 3, 40);
  if (lamba) { sekil(ctx, yuvarlakDik(80, 520, 16, 700, 6), '#20283a', { lw: 4 }); sekil(ctx, yuvarlakDik(60, 500, 110, 26, 10), '#20283a', { lw: 4 }); isik(ctx, 140, 560, 380, '#ffd88a', 0.22); }
}
function mutant(ctx, S) {
  sokakGece(ctx, S);
  ctx.save(); kam(ctx, S, { x: 520, y: 960, z: 1 }, { x: 560, y: 960, z: 1 }, (p) => p);
  const D = [['MUTANT_Y', 195, 1260, 0.5], ['MUTANT_G', 885, 1290, 0.52], ['MUTANT_E', 360, ZEM, 0.66], ['MUTANT_K', 720, ZEM - 10, 0.66], ['MUTANT_E', 545, 1380, 0.58]];
  D.sort((a, b) => a[2] - b[2]).forEach(([ad, x, z, s], i) => M.figur(ctx, ad, x, z, s, { t: S.t + i, egim: Math.sin(S.t * 0.8 + i * 2) * 0.06, gozGuc: 1, nefes: false }));
  ctx.restore();
  M.hud(ctx, 'İstanbul · 8. gün · 02.14', S.t, { renk: RENK.yesil });
  const ikinci = S.u > S.kel('L05b', 6) - 0.1; // "Bir daha insan olmadı"
  M.sayac(ctx, 540, 196, ikinci ? 'İnsanlık' : 'Uykusuz geçen saat', ikinci ? '%0' : Math.round(168 + S.u * 9), { renk: ikinci ? RENK.kirmizi : RENK.yesil });
}

// ---------- 9. dünya değişti ----------
function dunya(ctx, S) {
  M.arka(ctx, '#0f1830', '#05080f'); M.yildizlar(ctx, S.t, 0.7);
  const p = ioCubic(kis(S.u / (S.d * 0.95)));
  M.kure(ctx, 540, 990, 390, { p, don: -0.08 + S.u * 0.025 });
  M.hud(ctx, 'Dünya · ' + (1 + Math.floor(p * 6.99)) + '. gün', S.t, { renk: RENK.yesil });
  M.sayac(ctx, 540, 196, 'Enfekte', Math.round(8019876188 * Math.pow(p, 1.6)), { renk: RENK.yesil });
}

// ---------- 10. biri hariç ----------
function nokta(ctx, S) {
  M.arka(ctx, '#0f1830', '#05080f'); M.yildizlar(ctx, S.t, 0.7);
  ctx.save(); kam(ctx, S, { x: 540, y: 990, z: 1 }, { x: 540, y: 900, z: 1.35 }, cikis);
  const [ix, iy] = M.kure(ctx, 540, 990, 390, { p: 1, don: -0.08 + (S.u + 2.4) * 0.025 });
  for (let i = 0; i < 3; i++) { const f = ((S.u * 0.9 + i / 3) % 1); ctx.strokeStyle = rgba(RENK.sari, 1 - f); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ix, iy, 10 + f * 90, 0, 7); ctx.stroke(); }
  isik(ctx, ix, iy, 60, '#ffffff', 0.8);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix, iy, 11, 0, 7); ctx.fill();
  ctx.restore();
  M.hud(ctx, 'Dünya · 7. gün', S.t, { renk: RENK.yesil });
  M.sayac(ctx, 540, 196, 'Sağlam kalan', 1, { renk: RENK.sari, cerceve: RENK.sari });
}

// ---------- 11. tespit: o bir kişi sensin ----------
function oda(ctx, S, gece = false) {
  ctx.fillStyle = gece ? '#141c2e' : '#1d2a42'; ctx.fillRect(0, 0, W, H);
  // pencere
  ctx.save(); ctx.translate(830, 560);
  sekil(ctx, yuvarlakDik(-170, -230, 340, 420, 8), gece ? '#0a1020' : '#7f9cc0', { lw: 7 });
  ctx.save(); ctx.beginPath(); ctx.rect(-160, -220, 320, 400); ctx.clip();
  ctx.fillStyle = dogrusalGrad(ctx, 0, -220, 0, 180, gece ? [[0, '#0c1428'], [1, '#1a2848']] : [[0, '#4f6d96'], [1, '#e3a77a']]); ctx.fillRect(-160, -220, 320, 400);
  ctx.translate(-830, -560); M.sehir(ctx, 740, gece ? '#0a1020' : '#2c3a55', 0.4, 12, 0.02); ctx.restore();
  ctx.fillStyle = '#2b3448'; ctx.fillRect(-6, -226, 12, 412); ctx.fillRect(-166, -24, 332, 12);
  ctx.restore();
  ctx.fillStyle = gece ? '#0e1422' : '#151e30'; ctx.fillRect(0, ZEM, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, ZEM, W, 6);
}
function tespit(ctx, S) {
  oda(ctx, S);
  ctx.save(); kam(ctx, S, { x: 540, y: 960, z: 1.06 }, { x: 540, y: 960, z: 1 });
  M.figur(ctx, 'BURAK', 400, ZEM, 0.82, { t: S.t, goz: kirp(S.t), ifade: { kasKalk: 0.4 } });
  ctx.restore();
  const g = cikis(S.u / 0.4);
  M.nisangah(ctx, 400, 1045, lerp(620, 470, g), lerp(1100, 930, g), RENK.yesil, { L: 70 });
  const sy = 580 + ((S.u * 900) % 930);
  ctx.save(); ctx.fillStyle = rgba(RENK.yesil, 0.5); ctx.fillRect(165, sy, 470, 5); ctx.fillStyle = rgba(RENK.yesil, 0.08); ctx.fillRect(165, sy - 60, 470, 60); ctx.restore();
  if (S.u > 0.75) M.etiket(ctx, 400, 520, 'Tespit edildi', RENK.kirmizi, { s: 1 + 0.25 * (1 - cikis((S.u - 0.75) / 0.15)) });
  M.hud(ctx, 'İstanbul · 21. gün · 06.48', S.t);
}

// ---------- 12. kimlik kartı ----------
function kimlik(ctx, S) {
  M.arka(ctx, '#16223a', '#090e1a');
  const g = cikis(S.u / 0.35);
  ctx.save(); ctx.translate(540, 960); ctx.scale(lerp(0.85, 1, g), lerp(0.85, 1, g)); ctx.globalAlpha = kis(S.u / 0.15); ctx.translate(-540, -960);
  const x = 80, y = 560, w = 920, h = 780;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(yuvarlakDik(x + 12, y + 18, w, h, 30));
  sekil(ctx, yuvarlakDik(x, y, w, h, 30), '#eef1f6', { lw: 6 });
  ctx.save(); ctx.clip(yuvarlakDik(x, y, w, h, 30)); ctx.fillStyle = RENK.kirmizi; ctx.fillRect(x, y, w, 96); ctx.restore();
  ctx.font = '900 40px IBlack'; ctx.fillStyle = '#fff'; ctx.letterSpacing = '4px'; ctx.textBaseline = 'middle'; ctx.fillText('KAYIT #0000001', x + 36, y + 50);
  ctx.letterSpacing = '0px';
  // fotoğraf kutusu (tam boy)
  sekil(ctx, yuvarlakDik(x + 36, y + 130, 330, 600, 16), '#b9c4d6', { lw: 5 });
  ctx.save(); ctx.beginPath(); ctx.rect(x + 36, y + 130, 330, 600); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 6; i++) ctx.fillRect(x + 36, y + 180 + i * 90, 330, 3);
  M.figur(ctx, 'BURAK', x + 201, y + 700, 0.52, { t: S.t, goz: kirp(S.t, 2) });
  ctx.restore();
  const alan = [['AD', 'BURAK', S.kel('L08', 4)], ['YAŞ', '26', S.kel('L08', 5)], ['MESLEK', 'MOTOKURYE', S.kel('L08', 8)], ['DURUM', 'BAĞIŞIK', S.kel('L08', 8) + 0.7]];
  alan.forEach(([e, v, ta], i) => {
    const a = kis((S.u - ta + 0.05) / 0.15); if (a <= 0) return;
    const yy = y + 170 + i * 150;
    ctx.globalAlpha = a;
    ctx.font = '700 28px IBold'; ctx.fillStyle = '#7a8499'; ctx.letterSpacing = '4px'; ctx.fillText(e, x + 410, yy);
    ctx.font = '900 58px IDBlack'; ctx.letterSpacing = '0px'; ctx.fillStyle = i === 3 ? '#1f9a46' : '#141822'; ctx.fillText(v, x + 410, yy + 56);
    // tik kutusu
    sekil(ctx, yuvarlakDik(x + w - 96, yy + 4, 56, 56, 10), i === 3 ? '#2fc45e' : '#2a3448', { lw: 3 });
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x + w - 84, yy + 32); ctx.lineTo(x + w - 72, yy + 46); ctx.lineTo(x + w - 52, yy + 18); ctx.stroke();
    ctx.globalAlpha = 1;
  });
  ctx.restore();
  M.hud(ctx, 'Sağlam kalan son erkek', S.t, { renk: RENK.sari });
}

// ---------- 13. laboratuvar: onlar biliyor ----------
function labArka(ctx, S, alarm = 0) {
  ctx.fillStyle = '#0e2426'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(120,255,200,0.04)'; for (let x = 0; x < W; x += 120) ctx.fillRect(x, 0, 4, ZEM);
  for (let x = 80; x < W; x += 320) { ctx.fillStyle = '#d8fff0'; ctx.fill(yuvarlakDik(x, 170, 240, 18, 8)); isik(ctx, x + 120, 190, 260, '#9fffd8', 0.1); }
  ctx.fillStyle = '#0a1a1c'; ctx.fillRect(0, ZEM, W, H); ctx.fillStyle = 'rgba(150,255,220,0.08)'; ctx.fillRect(0, ZEM, W, 6);
  if (alarm > 0) { const f = (Math.sin(S.t * 7) + 1) / 2; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ff2a2a', 0.18 * alarm * f); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
function dna(ctx, x, y, h, t) {
  for (let i = 0; i < 16; i++) {
    const yy = y + i * h / 16, a = t * 2.4 + i * 0.5, x1 = x + Math.sin(a) * 60, x2 = x - Math.sin(a) * 60;
    ctx.strokeStyle = 'rgba(160,255,220,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x1, yy); ctx.lineTo(x2, yy); ctx.stroke();
    ctx.fillStyle = Math.cos(a) > 0 ? RENK.yesil : '#5ac8ff'; ctx.beginPath(); ctx.arc(x1, yy, 9, 0, 7); ctx.fill();
    ctx.fillStyle = Math.cos(a) > 0 ? '#5ac8ff' : RENK.yesil; ctx.beginPath(); ctx.arc(x2, yy, 9, 0, 7); ctx.fill();
  }
}
function lab(ctx, S) {
  const ama = S.kel('L09', 5) - 0.1; // "Ama"
  const b = kis((S.u - ama) / 0.4);
  labArka(ctx, S, b);
  M.ekranCerceve(ctx, 130, 290, 820, 560, { zemin: '#06201c', ic: (cx, x, y, w, h) => {
    dna(cx, x + 130, y + 40, h - 80, S.t);
    cx.font = '700 28px IBold'; cx.fillStyle = '#9fffd8'; cx.letterSpacing = '3px';
    cx.fillText('NUMUNE B-001', x + 290, y + 70);
    cx.fillText('ANTİKOR', x + 290, y + 170); cx.fillText('BULAŞMA', x + 290, y + 310);
    cx.font = '900 64px IDBlack'; cx.letterSpacing = '0px';
    cx.fillStyle = RENK.yesil; cx.fillText('%' + Math.round(100 * cikis(S.u / 1.5)), x + 290, y + 245);
    cx.fillStyle = RENK.kirmizi; cx.fillText('YOK', x + 290, y + 385);
    if (b > 0) { cx.globalAlpha = b; M.etiket(cx, x + w / 2 + 120, y + h - 70, 'Hedef: Burak', RENK.kirmizi, { boy: 38 }); cx.globalAlpha = 1; }
  } });
  const don = lerp(0.7, 0, cikis(b));
  M.figur(ctx, 'BILIM', 250, ZEM, 0.7, { t: S.t, don: -don, bakis: [lerp(1, 0, b), lerp(-0.6, 0, b)], gozGuc: lerp(0.6, 1.3, b), kolR: 'onde' });
  M.figur(ctx, 'BILIM2', 830, ZEM, 0.72, { t: S.t + 1, don: don, bakis: [lerp(-1, 0, b), lerp(-0.6, 0, b)], gozGuc: lerp(0.6, 1.3, b), kolL: 'bel' });
  M.hud(ctx, 'Merkez laboratuvar · 21. gün', S.t, { renk: RENK.yesil });
}

// ---------- 14. kan: aşı ----------
function kan(ctx, S) {
  M.arka(ctx, '#1d0c12', '#070306'); isik(ctx, 540, 920, 640, '#ff3b30', 0.2 + 0.08 * Math.sin(S.t * 5));
  const r = tohum(9);
  for (let i = 0; i < 26; i++) { const y = ((r() * H - S.t * (30 + r() * 60)) % H + H) % H; ctx.fillStyle = rgba('#ffb0a0', 0.25); ctx.beginPath(); ctx.arc(r() * W, y, 2 + r() * 4, 0, 7); ctx.fill(); }
  ctx.save(); ctx.translate(540, 930); ctx.rotate(-0.12 + 0.03 * Math.sin(S.t)); const s = lerp(1.15, 1, cikis(S.u / 0.6)); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(-95, -470, 190, 60, 18), '#c8302a', { lw: 6 });
  sekil(ctx, yuvarlakDik(-80, -420, 160, 760, 80), 'rgba(230,240,250,0.35)', { lw: 6 });
  ctx.save(); ctx.clip(yuvarlakDik(-80, -420, 160, 760, 80));
  ctx.fillStyle = dogrusalGrad(ctx, -80, 0, 80, 0, [[0, '#7a0e14'], [0.5, '#d8202a'], [1, '#7a0e14']]); ctx.fillRect(-80, -200 + Math.sin(S.t * 2) * 6, 160, 600);
  ctx.restore();
  sekil(ctx, yuvarlakDik(-90, -60, 180, 150, 10), '#f4f1e8', { lw: 4 });
  ctx.font = '900 46px IDBlack'; ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.fillText('AŞI', 0, 10);
  ctx.font = '700 24px IBold'; ctx.fillStyle = '#555'; ctx.fillText('B-001 · 0 RH−', 0, 56);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(yuvarlakDik(-58, -380, 22, 560, 11));
  ctx.restore();
  M.hud(ctx, 'Numune B-001', S.t);
}

// ---------- 15. damla: dünyayı geri getirebilir ----------
function damla(ctx, S) {
  M.arka(ctx, '#0f1830', '#05080f'); M.yildizlar(ctx, S.t, 0.7);
  const vur = 0.75, a = S.u - vur;
  const sifa = a > 0 ? ioCubic(kis(a / (S.d - vur - 0.3))) : 0;
  M.kure(ctx, 540, 1060, 380, { sifa, don: S.u * 0.02, hale: a > 0 ? karis('#3a7bff', '#ffffff', 0.3) : '#3a7bff' });
  if (a < 0) { const y = lerp(260, 660, giris2(S.u / vur)); ctx.save(); ctx.translate(540, y); const p = P(); p.moveTo(0, -60); p.bezierCurveTo(30, -10, 44, 20, 44, 40); p.arc(0, 40, 44, 0, Math.PI); p.bezierCurveTo(-44, 20, -30, -10, 0, -60); sekil(ctx, p, '#d8202a', { lw: 5 }); ctx.restore(); }
  else for (let i = 0; i < 2; i++) { const f = kis((a - i * 0.25) / 1.2); if (f <= 0 || f >= 1) continue; ctx.strokeStyle = rgba('#ffffff', 1 - f); ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(540, 690, 40 + f * 500, (40 + f * 500) * 0.3, 0, 0, 7); ctx.stroke(); }
  M.hud(ctx, 'Tek bir damla', S.t);
  M.sayac(ctx, 540, 196, 'İyileşen', Math.round(8019876188 * Math.pow(sifa, 1.4)), { renk: '#ffffff' });
}
function giris2(t) { t = kis(t); return t * t; }

// ---------- 16. kafes: laboratuvara kilitlenmek ----------
function kafes(ctx, S) {
  labArka(ctx, S, 1);
  // dönen alarm ışıkları
  for (const lx of [150, 930]) { ctx.save(); ctx.translate(lx, 230); ctx.globalCompositeOperation = 'screen'; ctx.rotate(S.t * 4 + lx); ctx.fillStyle = 'rgba(255,40,40,0.22)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 900, -0.15, 0.15); ctx.fill(); ctx.restore(); sekil(ctx, elips(lx, 230, 34, 26), '#ff3b30', { lw: 4 }); }
  // hücre
  const x0 = 290, x1 = 790, y0 = 520;
  ctx.fillStyle = 'rgba(160,255,230,0.06)'; ctx.fillRect(x0, y0, x1 - x0, ZEM - y0);
  M.figur(ctx, 'BURAK', 540, ZEM - 10, 0.72, { t: S.t, ifade: { korku: 0.9 }, kolL: 'onde', kolR: 'uzan' });
  const dus = cikis(S.u / 0.3), by = lerp(-900, 0, dus);
  ctx.save(); ctx.beginPath(); ctx.rect(x0 - 20, y0 - 30, x1 - x0 + 40, ZEM - y0 + 30); ctx.clip();
  for (let x = x0; x <= x1; x += 62.5) sekil(ctx, yuvarlakDik(x - 8, y0 + by, 16, ZEM - y0, 8), '#9aa4b2', { lw: 3 });
  ctx.restore();
  sekil(ctx, yuvarlakDik(x0 - 30, y0 - 40, x1 - x0 + 60, 44, 8), '#3a4352', { lw: 5 });
  M.etiket(ctx, 540, y0 - 18, 'Denek #001', RENK.kirmizi, { boy: 30 });
  M.figur(ctx, 'BILIM', 140, ZEM, 0.6, { t: S.t, don: 0.5, bakis: [1, 0], gozGuc: 1.1 });
  M.figur(ctx, 'BILIM2', 945, ZEM, 0.6, { t: S.t + 2, don: -0.5, bakis: [-1, 0], gozGuc: 1.1, kolR: 'bel' });
  M.hud(ctx, 'Laboratuvar · kilitli', S.t);
}

// ---------- 17. kural 1 ----------
function kural1(ctx, S) {
  M.kuralKart(ctx, S, 1, 'Gece', (c, x, y) => { M.ay(c, x, y, 80); c.strokeStyle = RENK.kirmizi; c.lineWidth = 16; c.beginPath(); c.arc(x, y, 130, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x - 92, y - 92); c.lineTo(x + 92, y + 92); c.stroke(); });
}

// ---------- 18–19. gündüz / gece sokak ----------
function sokak(ctx, S, gece) {
  if (gece) { sokakGece(ctx, S); }
  else {
    M.arka(ctx, '#56718f', '#aab8c4'); M.gunes(ctx, 820, 420, 70);
    M.sehir(ctx, 1180, '#3b4b60', 1.1, 9, 0.0);
    M.zemin(ctx, 1180, '#4a505a'); ctx.fillStyle = '#5a616c'; ctx.fillRect(-W, 1180, W * 3, 40);
  }
}
function gunduz(ctx, S) {
  sokak(ctx, S, false);
  const D = [['MUTANT_E', 170, ZEM, 0.6], ['MUTANT_K', 420, 1330, 0.52], ['MUTANT_Y', 680, ZEM, 0.58], ['MUTANT_G', 910, 1320, 0.5]];
  D.sort((a, b) => a[2] - b[2]).forEach(([ad, x, z, s], i) => {
    M.figur(ctx, ad, x, z, s, { t: S.t * 0.4 + i, ifade: { uyku: true }, egim: 0.22 + Math.sin(S.t * 0.7 + i) * 0.03, nefes: true });
    const [hx, hy] = M.basMerkez(ad, x, z, s);
    for (let k = 0; k < 2; k++) { const f = (S.u * 0.5 + k * 0.5 + i * 0.3) % 1; ctx.globalAlpha = Math.sin(f * Math.PI); ctx.font = `900 ${30 + k * 12}px IBlack`; ctx.fillStyle = '#fff'; ctx.fillText('Z', hx + 60 + f * 40, hy - 80 - f * 90); ctx.globalAlpha = 1; }
  });
  M.hud(ctx, 'İstanbul · 12.00 · gündüz', S.t, { renk: RENK.sari });
  M.etiket(ctx, 540, 300, 'Uykudalar', '#2a3554', { boy: 44 });
}
function gece(ctx, S) {
  sokak(ctx, S, true);
  const D = [['MUTANT_E', 150, ZEM, 0.6, 1], ['MUTANT_K', 400, 1320, 0.5, -1], ['MUTANT_G', 640, 1400, 0.56, 1], ['MUTANT_Y', 880, ZEM, 0.6, -1], ['MUTANT_E', 760, 1260, 0.44, 1], ['MUTANT_K', 260, 1250, 0.44, -1]];
  D.sort((a, b) => a[2] - b[2]).forEach(([ad, x, z, s, yon], i) => M.figur(ctx, ad, x + yon * S.u * 18, z, s, { t: S.t + i, yuru: S.t * 6 + i, gozGuc: 1.1, kolL: 'onde', kolR: 'onde' }));
  M.hud(ctx, 'İstanbul · 00.30 · gece', S.t, { renk: RENK.yesil });
  M.etiket(ctx, 540, 300, 'Uyanıklar', RENK.kirmizi, { boy: 44 });
}

// ---------- 20. motor: markete ----------
function motor(ctx, S) {
  const kes = S.d * 0.42;
  if (S.u < kes) {
    sokak(ctx, S, false);
    ctx.save(); kam(ctx, S, { x: 540, y: 960, z: 1 }, { x: 540, y: 960, z: 1.04 }, ioCubic, S.u / kes);
    M.motosiklet(ctx, 690, ZEM - 56, 0.95);
    M.figur(ctx, 'BURAK', 330, ZEM, 0.78, { t: S.t, kolR: 'bel', bakis: [0.6, 0], don: 0.3 });
    ctx.restore();
    M.hud(ctx, 'İstanbul · 21. gün · 12.04', S.t, { renk: RENK.sari });
    return;
  }
  const u = S.u - kes, f = ioCubic(kis(u / (S.d - kes - 0.2)));
  ctx.fillStyle = '#0f1726'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#1d2940'; ctx.lineWidth = 26; for (let x = 60; x < W; x += 230) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 80, H); ctx.stroke(); } for (let y = 200; y < H; y += 260) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y - 60); ctx.stroke(); }
  const r = tohum(17); for (let i = 0; i < 40; i++) { ctx.fillStyle = rgba(RENK.mutant, 0.35); ctx.beginPath(); ctx.arc(r() * W, r() * H, 6, 0, 7); ctx.fill(); }
  const yol = [[220, 1450], [260, 1190], [500, 1140], [560, 880], [790, 830], [830, 560]];
  const L = yol.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - yol[i][0], p[1] - yol[i][1]), 0);
  ctx.save(); ctx.setLineDash([24, 18]); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 10; ctx.beginPath(); yol.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore();
  let kalan = L * f, px = yol[0][0], py = yol[0][1];
  ctx.strokeStyle = RENK.sari; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(px, py);
  for (let i = 1; i < yol.length && kalan > 0; i++) { const d = Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1]), q = Math.min(1, kalan / d); px = lerp(yol[i - 1][0], yol[i][0], q); py = lerp(yol[i - 1][1], yol[i][1], q); ctx.lineTo(px, py); kalan -= d; }
  ctx.stroke();
  ctx.save(); ctx.translate(830, 520); ctx.fillStyle = RENK.kirmizi; const pin = P(); pin.arc(0, -50, 42, Math.PI * 0.85, Math.PI * 0.15); pin.lineTo(0, 20); pin.closePath(); sekil(ctx, pin, RENK.kirmizi, { lw: 5 }); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -50, 16, 0, 7); ctx.fill(); ctx.restore();
  M.etiket(ctx, 830, 420, 'Market', '#1d2940', { boy: 34 });
  isik(ctx, px, py, 90, RENK.sari, 0.5); sekil(ctx, elips(px, py, 30, 30), RENK.kirmizi, { lw: 6 }); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 10, 0, 7); ctx.fill();
  M.hud(ctx, 'İstanbul · 21. gün · 12.09', S.t, { renk: RENK.sari });
  M.sayac(ctx, 540, 196, 'Mesafe', (1.8 * (1 - f)).toFixed(1).replace('.', ',') + ' km', {});
}

// ---------- 21. market: kasada biri uyuyor ----------
let _raf = null;
function raflar(ctx) {
  if (!_raf) {
    _raf = C.createCanvas(W, 900); const x = _raf.getContext('2d'); const r = tohum(31);
    const R = ['#e85a4a', '#f2c14e', '#4aa0e8', '#5ac878', '#e88ab0', '#f29a4a', '#9a7ae8', '#ffffff'];
    for (let s = 0; s < 4; s++) {
      const y = 120 + s * 190;
      x.fillStyle = '#3a4656'; x.fillRect(40, y + 150, W - 80, 18);
      for (let px = 50; px < W - 60;) { const w = 34 + r() * 40, h = 60 + r() * 80; x.fillStyle = R[Math.floor(r() * R.length)]; x.fillRect(px, y + 150 - h, w, h); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(px + 4, y + 150 - h + 10, w - 8, 10); px += w + 6; }
    }
  }
  ctx.drawImage(_raf, 0, 380);
}
function marketArka(ctx, S) {
  ctx.fillStyle = '#1f2a38'; ctx.fillRect(0, 0, W, H);
  for (let x = 60; x < W; x += 340) { const yan = Math.sin(S.t * 31 + x) > -0.92; ctx.fillStyle = yan ? '#eaf6ff' : '#6a7a88'; ctx.fill(yuvarlakDik(x, 240, 280, 20, 10)); if (yan) isik(ctx, x + 140, 260, 300, '#cfe8ff', 0.12); }
  raflar(ctx);
  ctx.fillStyle = '#2a3442'; ctx.fillRect(0, ZEM, W, H); ctx.fillStyle = '#34404f'; for (let x = 0; x < W; x += 120) ctx.fillRect(x, ZEM, 4, H);
}
function tezgah(ctx) {
  sekil(ctx, yuvarlakDik(-40, 1180, 380, ZEM - 1180 + 4, 8), '#3b4a5c', { lw: 5 });
  ctx.fillStyle = '#2f8a4a'; ctx.fillRect(-40, 1210, 380, 20);
  sekil(ctx, yuvarlakDik(140, 1060, 150, 120, 10), '#22262e', { lw: 4 }); ctx.fillStyle = '#7dff9a'; ctx.fillRect(160, 1080, 110, 40);
}
function market(ctx, S) {
  const acik2 = S.kel('L14', 3) - 0.1; // "Gözleri açık"
  marketArka(ctx, S);
  ctx.save(); kam(ctx, S, { x: 540, y: 960, z: 1 }, { x: 560, y: 1080, z: 1.35 }, ioCubic, kis((S.u - acik2) / 0.7));
  tezgah(ctx);
  M.figur(ctx, 'KASIYER', 560, ZEM, 0.72, { t: S.t * 0.4, egim: 0.2, bakis: [0, 0.7], gozGuc: 0.4, goz: 1, nefes: true });
  ctx.restore();
  M.hud(ctx, 'Market · 12.11', S.t, { renk: RENK.sari });
}

module.exports = { kam, kirp, sis, glitch, oda, labArka, sokak, sokakGece, marketArka, tezgah, raflar, acilis, kalabalik, metro, haber, ates, uyku, gozler, mutant, dunya, nokta, tespit, kimlik, lab, kan, damla, kafes, kural1, gunduz, gece, motor, market };

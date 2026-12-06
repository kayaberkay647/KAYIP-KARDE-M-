// TEK ERKEK — çekimler 2: kural 2 → soru kartı (L15–L29)
const M = require('./motor');
const A = require('./sahne1');
const { C, Kr, W, H, RENK, UP } = M;
const { P, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, yumusak, ioCubic, cikis } = C;
const { kam, kirp, sis, glitch } = A;
const ZEM = 1460;

// ---------- 22. kural 2 ----------
function kural2(ctx, S) {
  M.kuralKart(ctx, S, 2, 'Nabız', (c, x, y) => { const p = 1 + 0.1 * Math.max(0, Math.sin(S.t * 8)); M.kalpIkon(c, x, y, 110 * p); });
}

// ---------- 23. kalp: duyabiliyorlar ----------
function kalp(ctx, S) {
  M.arka(ctx, '#1a0d16', '#07040a');
  const bpm = 92, ph = (S.t * bpm / 60) % 1, at = Math.exp(-ph * 9);
  for (let i = 0; i < 4; i++) { const f = ((S.t * bpm / 60) + i / 4) % 1; ctx.strokeStyle = rgba(RENK.kirmizi, 0.5 * (1 - f)); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(540, 800, 180 + f * 520, 0, 7); ctx.stroke(); }
  isik(ctx, 540, 800, 420, '#ff3b30', 0.2 + at * 0.25);
  M.kalpIkon(ctx, 540, 800, 190 * (1 + at * 0.12));
  M.ekg(ctx, 60, 1180, 960, 160, S.t, bpm);
  // ufukta dinleyen mutant siluetleri
  const D = [[150, 0.34], [330, 0.3], [750, 0.3], [930, 0.34]];
  D.forEach(([x, s], i) => {
    const ad = M.MUTANTLAR[i];
    M.siluet(ctx, ad, x, 1520, s, '#05070c');
    M.gozIsik(ctx, ad, x, 1520, s, 0.9 + 0.3 * at);
  });
  ctx.fillStyle = '#05070c'; ctx.fillRect(0, 1520, W, H);
  M.hud(ctx, 'Kalp atışı · duyuluyor', S.t);
}

// ---------- 24. kasiyer uyanıyor ----------
function uyanis(ctx, S) {
  A.marketArka(ctx, S);
  const kalk = cikis(kis((S.u - 0.15) / 0.3));
  ctx.save(); kam(ctx, S, { x: 540, y: 960, z: 1 }, { x: 540, y: 960, z: 1.02 }, ioCubic);
  if (S.u > 0.15 && S.u < 0.6) ctx.translate(Math.sin(S.t * 70) * 5, Math.cos(S.t * 60) * 4);
  A.tezgah(ctx);
  M.figur(ctx, 'KASIYER', 470, ZEM, 0.72, { t: S.t, egim: lerp(0.2, -0.04, kalk), bakis: [lerp(0, 1, kalk), lerp(0.7, 0, kalk)], don: lerp(0, 0.35, kalk), gozGuc: lerp(0.4, 1.4, kalk), ifade: { kizgin: kalk * 0.5 } });
  M.figur(ctx, 'BURAK', 870, ZEM - 20, 0.66, { t: S.t, ifade: { korku: kalk }, kolL: 'onde', kolR: 'onde', don: -0.4, bakis: [-1, 0], sonEl: (c, L, R) => { M.sise(c, L[0], L[1] + 20, 0.8); M.sise(c, R[0], R[1] + 20, 0.8); } });
  ctx.restore();
  if (kalk > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ff2a2a', 0.08 * kalk * (1 + Math.sin(S.t * 8))); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  M.hud(ctx, 'Market · 12.12', S.t);
}

// ---------- 25. nabız 130 ----------
function nabiz(ctx, S) {
  M.arka(ctx, '#1d0a0e', '#070306');
  M.ekranCerceve(ctx, 90, 520, 900, 820, { zemin: '#0a0f0d', ic: (c, x, y, w, h) => {
    const v = Math.round(lerp(96, 130, cikis(S.u / 0.7)));
    c.font = '700 36px IBold'; c.fillStyle = '#ff8a80'; c.letterSpacing = '6px'; c.fillText('NABIZ · BPM', x + 40, y + 70);
    c.font = '900 300px IDBlack'; c.letterSpacing = '0px'; c.fillStyle = RENK.kirmizi; c.shadowColor = RENK.kirmizi; c.shadowBlur = 30; c.fillText(String(v), x + 40, y + 360); c.shadowBlur = 0;
    M.ekg(c, x, y + 600, w, 220, S.t, 130);
  } });
  const yan = Math.sin(S.t * 14) > 0; if (yan) M.etiket(ctx, 540, 430, 'Tehlike', RENK.kirmizi, { boy: 44 });
  M.hud(ctx, 'Nabzın', S.t);
}

// ---------- 26. donma: nefesini tutuyorsun ----------
function donma(ctx, S) {
  const ikinci = S.kel('L18', 2) - 0.1, b = ioCubic(kis((S.u - ikinci) / 1.6));
  A.marketArka(ctx, S);
  ctx.save(); kam(ctx, S, { x: 540, y: 960, z: 1 }, { x: 540, y: 960, z: 1.05 });
  A.tezgah(ctx);
  M.figur(ctx, 'KASIYER', 300, ZEM, 0.62, { t: S.t * 0.5, egim: lerp(-0.04, 0.22, b), bakis: [lerp(1, 0, b), lerp(0, 0.7, b)], don: lerp(0.35, 0, b), gozGuc: lerp(1.3, 0.35, b), goz: lerp(1, 0.75, b) });
  sis(ctx, 0.25, '#1f2a38');
  M.figur(ctx, 'BURAK', 760, ZEM, 0.8, { t: S.t, nefes: false, ifade: { korku: 1 }, goz: 1, kolR: 'cene', kolL: 'onde', don: -0.3, bakis: [-0.8, 0], sonEl: (c, L) => M.sise(c, L[0], L[1] + 20, 0.8) });
  ctx.restore();
  M.hud(ctx, 'Market · 12.12', S.t);
  M.sayac(ctx, 540, 196, 'Nabız', Math.round(lerp(130, 88, b)), { renk: b > 0.6 ? '#fff' : RENK.kirmizi });
}

// ---------- 27. çıkış: su, pil, kapı ----------
function cikis2(ctx, S) {
  const kapi = S.kel('L18b', 6) - 0.15; // "Kapıdan"
  if (S.u < kapi) {
    M.arka(ctx, '#16223a', '#090e1a');
    const it = [['2 × su', S.kel('L18b', 0), (c, x, y) => { M.sise(c, x - 50, y + 90, 1.4); M.sise(c, x + 50, y + 90, 1.4); }], ['1 × pil', S.kel('L18b', 3), (c, x, y) => { M.pil(c, x - 40, y + 40, 1.1); M.pil(c, x + 50, y + 50, 1.1); }]];
    it.forEach(([ad, ta, ciz], i) => {
      const a = cikis(kis((S.u - ta + 0.05) / 0.25)); if (a <= 0) return;
      const x = 300 + i * 480, y = 860;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(0.8 + 0.2 * a, 0.8 + 0.2 * a); ctx.translate(-x, -y);
      sekil(ctx, yuvarlakDik(x - 200, y - 260, 400, 520, 30), '#1d2b45', { lw: 5 });
      ciz(ctx, x, y - 60);
      ctx.font = '900 54px IDBlack'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(UP(ad), x, y + 200);
      sekil(ctx, elips(x + 170, y - 230, 44, 44), '#2fc45e', { lw: 5 });
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + 150, y - 230); ctx.lineTo(x + 166, y - 212); ctx.lineTo(x + 192, y - 248); ctx.stroke();
      ctx.restore();
    });
    M.hud(ctx, 'Alınanlar', S.t, { renk: RENK.yesil });
    return;
  }
  const u = S.u - kapi, f = kis(u / (S.d - kapi));
  M.arka(ctx, '#56718f', '#aab8c4'); M.gunes(ctx, 880, 330, 60);
  ctx.fillStyle = '#3b4b60'; ctx.fillRect(0, 380, W, 900);
  // dükkân cephesi
  ctx.fillStyle = '#2f8a4a'; ctx.fillRect(60, 420, 960, 110);
  ctx.font = '900 80px IDBlack'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('MARKET', 540, 505); ctx.textAlign = 'left';
  ctx.fillStyle = '#1a2330'; ctx.fillRect(100, 560, 880, 690);
  ctx.save(); ctx.beginPath(); ctx.rect(100, 560, 880, 690); ctx.clip();
  ctx.globalAlpha = 0.5; A.raflar(ctx); ctx.globalAlpha = 1;
  // camın ardında kasiyer (tam boy, uzakta) — başını çeviriyor
  const don = cikis(kis((u - 0.6) / 0.8));
  M.figur(ctx, 'KASIYER', 260, 1240, 0.5, { t: S.t, egim: lerp(0.2, 0, don), bakis: [lerp(0, 0.8, don), lerp(0.6, 0, don)], gozGuc: lerp(0.3, 1.3, don) });
  ctx.fillStyle = 'rgba(200,230,255,0.12)'; ctx.fillRect(100, 560, 880, 690);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(500, 560); ctx.lineTo(640, 560); ctx.lineTo(380, 1250); ctx.lineTo(240, 1250); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#2a3442'; ctx.lineWidth = 14; ctx.strokeRect(100, 560, 880, 690); ctx.beginPath(); ctx.moveTo(540, 560); ctx.lineTo(540, 1250); ctx.stroke();
  ctx.fillStyle = '#5a616c'; ctx.fillRect(-W, 1250, W * 3, H);
  ctx.fillStyle = '#4a505a'; ctx.fillRect(-W, 1300, W * 3, H);
  const s = lerp(0.62, 0.78, f), z = lerp(1330, 1520, f);
  M.figur(ctx, 'BURAK', 640, z, s, { t: S.t, yuru: S.t * 7, ifade: { korku: 0.4 }, kolL: 'onde', kolR: 'yan', sonEl: (c, L, R) => { M.sise(c, L[0], L[1] + 20, 0.8); } });
  M.hud(ctx, 'İstanbul · 12.14', S.t, { renk: RENK.sari });
}

// ---------- 28. kural 3 ----------
function kural3(ctx, S) {
  M.kuralKart(ctx, S, 3, 'Güvenme', (c, x, y) => {
    const p = P(); p.moveTo(x - 130, y - 90); p.lineTo(x + 130, y - 90); p.quadraticCurveTo(x + 160, y - 90, x + 160, y - 60); p.lineTo(x + 160, y + 40); p.quadraticCurveTo(x + 160, y + 70, x + 130, y + 70); p.lineTo(x - 40, y + 70); p.lineTo(x - 90, y + 120); p.lineTo(x - 90, y + 70); p.lineTo(x - 130, y + 70); p.quadraticCurveTo(x - 160, y + 70, x - 160, y + 40); p.lineTo(x - 160, y - 60); p.quadraticCurveTo(x - 160, y - 90, x - 130, y - 90); p.closePath();
    sekil(c, p, '#f4f1e8', { lw: 6 });
    c.strokeStyle = RENK.kirmizi; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 50, y - 50); c.lineTo(x + 50, y + 30); c.moveTo(x + 50, y - 50); c.lineTo(x - 50, y + 30); c.stroke();
  });
}

// ---------- konuşma balonu ----------
function balon(ctx, x, y, w, h, kuyruk, renk, kenar, ic) {
  const p = P(); const r = 30;
  p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(kuyruk[0] + 30, y + h); p.lineTo(kuyruk[0], kuyruk[1]); p.lineTo(kuyruk[0] - 10, y + h);
  p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); p.closePath();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.save(); ctx.translate(8, 10); ctx.fill(p); ctx.restore();
  sekil(ctx, p, renk, { lw: 5, kontur: kenar });
  if (ic) ic(ctx);
}

// ---------- 29. ses dalgası: insan gibi konuşuyorlar ----------
function sesdalga(ctx, S) {
  const hem = S.kel('L20', 4) - 0.1, b = kis((S.u - hem) / 0.3);
  A.sokakGece(ctx, S);
  M.figur(ctx, 'MUTANT_G', 360, ZEM, 0.8, { t: S.t, gozGuc: 1, agiz: 0.25 + 0.35 * Math.abs(Math.sin(S.t * 9)), egim: Math.sin(S.t) * 0.03 });
  balon(ctx, 560, 560, 440, 230, [600, 870], b > 0.5 ? '#f4f1e8' : '#16301e', b > 0.5 ? '#3a2a22' : RENK.mutant, (c) => {
    M.dalga(c, 600, 675, 360, 140, S.t, b > 0.5 ? '#2a3448' : RENK.mutant, 1, 26);
  });
  if (b > 0) M.etiket(ctx, 780, 470, 'İnsan sesi · %99', b > 0.5 ? RENK.kirmizi : RENK.yesil, { boy: 32, s: 1 + 0.2 * (1 - cikis(b)) });
  M.hud(ctx, 'İstanbul · 8. gün · 23.50', S.t, { renk: RENK.yesil });
}

// ---------- 30. annenin sesi ----------
function koridor(ctx, gece = true) {
  ctx.fillStyle = gece ? '#1a2032' : '#2a3044'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.03)'; for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 3, ZEM);
  ctx.fillStyle = '#12172a'; ctx.fillRect(0, ZEM, W, H); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, ZEM, W, 6);
  ctx.fillStyle = '#242b40'; ctx.fillRect(0, ZEM - 40, W, 40);
}
function annesesi(ctx, S) {
  const k2 = S.kel('L20b', 2) - 0.1, ikinci = S.u > k2;
  koridor(ctx);
  // kapı altından yeşil ışık
  isik(ctx, 660, ZEM, 300, RENK.mutant, 0.25 + 0.1 * Math.sin(S.t * 5));
  M.kapi(ctx, 660, ZEM, 380, 880, { renk: '#4a3a2e' });
  ctx.fillStyle = rgba(RENK.mutant, 0.6); ctx.fillRect(470, ZEM - 8, 380, 8);
  M.figur(ctx, 'BURAK', 220, ZEM, 0.74, { t: S.t, ifade: { korku: 0.8 }, don: 0.5, bakis: [1, 0], kolL: 'yan', kolR: 'onde' });
  const yaz = ikinci ? ['Abi... benim.', 'Aç kapıyı!'] : ['Burak? Oğlum...', 'Aç kapıyı.'];
  const a = ikinci ? cikis(kis((S.u - k2) / 0.2)) : cikis(kis(S.u / 0.2));
  ctx.save(); ctx.globalAlpha = a;
  balon(ctx, 470, 300, 560, 220, [660, 600], '#f4f1e8', '#3a2a22', (c) => {
    c.font = '800 44px IXBold'; c.fillStyle = '#1a1a1a'; c.textAlign = 'center';
    c.fillText(yaz[0], 750, 390); c.fillText(yaz[1], 750, 450); c.textAlign = 'left';
  });
  M.etiket(ctx, 560, 270, ikinci ? 'Kardeş?' : 'Anne?', RENK.yesil, { boy: 30, yazi: '#08140a' });
  ctx.restore();
  glitch(ctx, kis(1 - Math.abs(S.u - k2) / 0.18) + kis(1 - S.u / 0.2), S.kare);
  M.hud(ctx, 'Ev · 8. gün · 03.20', S.t, { renk: RENK.yesil });
}

// ---------- 31. çatı: telsiz ----------
function cati(ctx, S) {
  M.arka(ctx, '#1b1d3e', '#3a2a4a'); M.yildizlar(ctx, S.t, 0.5); M.ay(ctx, 860, 380, 60);
  M.sehir(ctx, 1260, '#14182e', 1.3, 21, 0.03);
  ctx.fillStyle = '#0d1020'; ctx.fillRect(0, 1260, W, H);
  ctx.fillStyle = '#262a40'; ctx.fillRect(0, ZEM - 60, W, H); ctx.fillStyle = '#30354f'; ctx.fillRect(0, ZEM - 60, W, 14);
  cizgi(ctx, [[880, ZEM - 60], [880, 700]], 8, '#3a3f58'); cizgi(ctx, [[840, 760], [920, 760]], 6, '#3a3f58'); cizgi(ctx, [[850, 820], [910, 820]], 6, '#3a3f58');
  const r = M.figur(ctx, 'BURAK', 470, ZEM - 50, 0.8, { t: S.t, kolR: 'telefon', bakis: [0.4, 0], don: 0.2, sonEl: (c, L, R) => M.telsizCihaz(c, R[0], R[1] - 40, 0.32, S.t, 0) });
  const ses = S.kel('L21', 2) - 0.1;
  if (S.u > ses) {
    balon(ctx, 620, 560, 380, 170, [640, 760], '#0f2a1f', RENK.mutant, (c) => M.dalga(c, 650, 645, 320, 90, S.t, '#7dff9a', 0.8, 22));
  }
  M.hud(ctx, 'Çatı · 9. gün · 21.40', S.t);
}

// ---------- 32. telsiz yakın ----------
function telsiz(ctx, S) {
  M.arka(ctx, '#0f1a2a', '#05080f'); isik(ctx, 540, 980, 600, '#7dff9a', 0.1);
  M.telsizCihaz(ctx, 540, 1000, 1.35, S.t, S.agiz('TELSIZ'));
  M.hud(ctx, 'Kanal 7 · canlı', S.t, { renk: RENK.yesil });
}

// ---------- 33–36. harita ----------
function istanbul(ctx, S) {
  ctx.fillStyle = '#061630'; ctx.fillRect(-W, -H, W * 3, H * 3);
  const r = tohum(6);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(120,180,255,0.08)'; ctx.fillRect(r() * W, r() * H, 40 + r() * 80, 3); }
  // Avrupa yakası (sol), Asya yakası (sağ); arada boğaz
  ctx.fillStyle = '#2b3b58';
  ctx.fill(egri([[-200, 200], [520, 150], [560, 420], [520, 700], [470, 900], [420, 1080], [300, 1200], [-200, 1300]], true, 0.5));
  ctx.fill(egri([[640, 150], [1300, 120], [1300, 1700], [820, 1650], [700, 1400], [640, 1180], [600, 960], [650, 700], [700, 420]], true, 0.5));
  ctx.fill(egri([[-200, 1500], [200, 1480], [300, 1700], [-200, 1800]], true, 0.5));
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 6;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(0, 300 + i * 100); ctx.lineTo(480 - i * 10, 260 + i * 110); ctx.stroke(); ctx.beginPath(); ctx.moveTo(700, 300 + i * 120); ctx.lineTo(1080, 260 + i * 120); ctx.stroke(); }
  // köprü
  ctx.strokeStyle = '#6a7aa0'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(500, 620); ctx.lineTo(680, 600); ctx.stroke();
  ctx.font = '700 30px IBold'; ctx.fillStyle = 'rgba(160,190,230,0.6)'; ctx.letterSpacing = '6px'; ctx.textAlign = 'center';
  ctx.save(); ctx.translate(585, 880); ctx.rotate(-1.4); ctx.fillText('BOĞAZ', 0, 0); ctx.restore(); ctx.textAlign = 'left';
}
function pin(ctx, x, y, renk, t) {
  for (let i = 0; i < 2; i++) { const f = (t * 0.8 + i / 2) % 1; ctx.strokeStyle = rgba(renk, 1 - f); ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y, 20 + f * 80, (20 + f * 80) * 0.45, 0, 0, 7); ctx.stroke(); }
  const p = P(); p.arc(x, y - 70, 46, Math.PI * 0.82, Math.PI * 0.18); p.lineTo(x, y); p.closePath(); sekil(ctx, p, renk, { lw: 5 });
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - 70, 17, 0, 7); ctx.fill();
}
const EV = [300, 520], LIMAN = [700, 1240];
function liman(ctx, S) {
  ctx.save(); kam(ctx, S, { x: 540, y: 900, z: 1 }, { x: 620, y: 1040, z: 1.12 });
  istanbul(ctx, S);
  pin(ctx, LIMAN[0], LIMAN[1], RENK.kirmizi, S.t);
  ctx.restore();
  M.etiket(ctx, 540, 1460, 'Haydarpaşa Limanı', RENK.kirmizi, { boy: 40 });
  M.hud(ctx, 'Telsiz · kanal 7', S.t, { renk: RENK.yesil });
}
function gemi(ctx, S) {
  ctx.fillStyle = dogrusalGrad(ctx, 0, 0, 0, 1150, [[0, '#1b2246'], [0.6, '#7a4a6a'], [1, '#f09a6a']]); ctx.fillRect(0, 0, W, 1150);
  M.gunes(ctx, 780, 1150, 90);
  ctx.fillStyle = '#16204a'; ctx.fillRect(0, 1150, W, H);
  for (let i = 0; i < 18; i++) { const y = 1170 + i * 40, x = ((i * 137 + S.t * 40) % 1200) - 100; ctx.fillStyle = rgba('#f0a070', 0.25 - i * 0.012); ctx.fillRect(x, y, 140 + i * 6, 4); }
  // gemi
  ctx.save(); ctx.translate(Math.sin(S.t * 0.7) * 4, Math.sin(S.t * 1.1) * 4);
  ctx.fillStyle = '#121626';
  ctx.beginPath(); ctx.moveTo(80, 1020); ctx.lineTo(1000, 1020); ctx.lineTo(950, 1160); ctx.lineTo(140, 1160); ctx.closePath(); ctx.fill();
  const KR = ['#c8302a', '#2f7bff', '#e8b830', '#2f8a4a', '#6a4a8a'];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = koyu(KR[(i + j * 2) % 5], 0.35); ctx.fillRect(260 + i * 74, 900 + j * 60, 70, 56); }
  ctx.fillStyle = '#121626'; ctx.fillRect(140, 820, 110, 200); ctx.fillRect(170, 760, 50, 60);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#ffd88a'; ctx.fillRect(160 + i * 30, 850, 18, 14); }
  isik(ctx, 195, 760, 60, '#ff5a4a', Math.sin(S.t * 4) > 0 ? 0.7 : 0.1);
  ctx.restore();
  // vinçler
  ctx.strokeStyle = '#0d1020'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(990, 1150); ctx.lineTo(990, 620); ctx.lineTo(700, 620); ctx.stroke();
  M.hud(ctx, 'Haydarpaşa · son gemi', S.t, { renk: RENK.sari });
  M.sayac(ctx, 540, 196, 'Kalkış', 'CUMARTESİ 06.00', { boy: 64, renk: RENK.sari });
}
function takvim(ctx, S) {
  M.arka(ctx, '#16223a', '#090e1a');
  const f = cikis(kis(S.u / 0.35));
  ctx.save(); ctx.translate(540, 960); ctx.scale(1, f); ctx.translate(-540, -960);
  M.takvimYaprak(ctx, 540, 960, 1.7, 'Perşembe', '2', 'gün kaldı');
  ctx.restore();
  M.hud(ctx, 'Ev · 9. gün · 22.05', S.t);
}
function rota(ctx, S) {
  istanbul(ctx, S);
  const yol = [EV, [420, 600], [500, 620], [680, 600], [740, 760], [700, 1000], LIMAN];
  const f = ioCubic(kis((S.u - 0.2) / 1.6));
  const L = yol.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - yol[i][0], p[1] - yol[i][1]), 0);
  let kalan = L * f;
  ctx.save(); ctx.setLineDash([22, 16]); ctx.lineDashOffset = -S.t * 40; ctx.strokeStyle = RENK.sari; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...yol[0]);
  let px = yol[0][0], py = yol[0][1];
  for (let i = 1; i < yol.length && kalan > 0; i++) { const d = Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1]), q = Math.min(1, kalan / d); px = lerp(yol[i - 1][0], yol[i][0], q); py = lerp(yol[i - 1][1], yol[i][1], q); ctx.lineTo(px, py); kalan -= d; }
  ctx.stroke(); ctx.restore();
  const r = tohum(23); for (let i = 0; i < 26; i++) { const x = r() * W, y = 300 + r() * 1150; ctx.fillStyle = rgba(RENK.mutant, 0.5 + 0.3 * Math.sin(S.t * 3 + i)); ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); }
  pin(ctx, LIMAN[0], LIMAN[1], RENK.kirmizi, S.t);
  isik(ctx, EV[0], EV[1], 80, RENK.sari, 0.5); sekil(ctx, elips(EV[0], EV[1], 22, 22), RENK.sari, { lw: 5 });
  M.etiket(ctx, EV[0], EV[1] - 60, 'Sen', RENK.sari, { boy: 30, yazi: '#111' });
  M.hud(ctx, 'Rota · 9. gün', S.t, { renk: RENK.sari });
  M.sayac(ctx, 540, 196, 'Limana mesafe', '14 km', { renk: RENK.sari });
  // ikonlar
  const IK = [['Yürüyerek', 4], ['Gündüz', 5], ['Tek başına', 6]];
  IK.forEach(([ad, w], i) => {
    const a = cikis(kis((S.u - S.kel('L23b', w) + 0.05) / 0.2)); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; const x = 200 + i * 340, y = 1440;
    sekil(ctx, yuvarlakDik(x - 150, y - 70, 300, 140, 20), 'rgba(6,10,20,0.9)', { lw: 3, kontur: 'rgba(255,255,255,0.2)' });
    ctx.font = '900 34px IBlack'; ctx.fillStyle = i === 1 ? RENK.sari : '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(UP(ad), x, y + 4);
    ctx.restore();
  });
}

// ---------- 37. kapı çalıyor ----------
function kapi(ctx, S) {
  const vur = 0.85, a = S.u - vur;
  koridor(ctx);
  isik(ctx, 640, ZEM, 260, '#ffe2a0', 0.2);
  ctx.save();
  if (a > 0 && a < 0.7) { const k = Math.max(0, Math.sin(a * 30)) * (1 - a / 0.7); ctx.translate(k * 6, 0); }
  M.kapi(ctx, 640, ZEM, 380, 880, {});
  ctx.restore();
  ctx.fillStyle = 'rgba(255,226,160,0.5)'; ctx.fillRect(450, ZEM - 8, 380, 8);
  const don = a > 0 ? cikis(kis(a / 0.3)) : 0;
  M.figur(ctx, 'BURAK', 210, ZEM, 0.74, { t: S.t, don: lerp(-0.2, 0.6, don), bakis: [lerp(-0.4, 1, don), 0], ifade: { korku: don }, kolL: 'yan', kolR: 'yan' });
  if (a > 0) for (let i = 0; i < 3; i++) { const f = kis((a - i * 0.18) / 0.4); if (f <= 0 || f >= 1) continue; ctx.strokeStyle = rgba('#ffffff', 1 - f); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(640, 900, 120 + f * 200, -0.6, 0.6); ctx.stroke(); ctx.beginPath(); ctx.arc(640, 900, 120 + f * 200, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke(); }
  M.hud(ctx, 'Ev · 9. gün · gece', S.t);
}
function saat3(ctx, S) {
  koridor(ctx);
  ctx.fillStyle = 'rgba(160,190,255,0.08)'; ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(360, 300); ctx.lineTo(760, 1460); ctx.lineTo(0, 1460); ctx.fill();
  const s = lerp(1.08, 1, cikis(S.u / 0.6));
  ctx.save(); ctx.translate(540, 860); ctx.scale(s, s); M.duvarSaati(ctx, 0, 0, 290, 3, Math.min(0.4, S.u * 0.3)); ctx.restore();
  M.etiket(ctx, 540, 1300, '03.00', RENK.kirmizi, { boy: 64 });
  M.hud(ctx, 'Ev · 9. gün', S.t);
}
function delik(ctx, S) {
  koridor(ctx);
  ctx.save(); kam(ctx, S, { x: 540, y: 960, z: 1 }, { x: 590, y: 930, z: 1.12 });
  M.kapi(ctx, 650, ZEM, 380, 900, { delikIsik: true });
  M.figur(ctx, 'BURAK', 450, ZEM, 0.8, { t: S.t, nefes: false, don: 0.8, bakis: [1, -0.1], egim: -0.08, ifade: { korku: 0.6 }, kolR: [70, -60], kolL: 'yan' });
  ctx.restore();
  M.hud(ctx, 'Ev · 9. gün · 03.01', S.t);
}

// ---------- 40–42. kapı deliğinden: kız ----------
function balikGozu(ctx, S, s, ic) {
  ctx.fillStyle = '#020306'; ctx.fillRect(0, 0, W, H);
  const cx = 540, cy = 920, R = 470;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
  // koridor (perspektif)
  ctx.fillStyle = '#3a3122'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2b2418'; ctx.beginPath(); ctx.moveTo(cx - 600, cy + 520); ctx.lineTo(cx - 200, cy + 260); ctx.lineTo(cx + 200, cy + 260); ctx.lineTo(cx + 600, cy + 520); ctx.fill();
  ctx.fillStyle = '#2e2719'; ctx.beginPath(); ctx.moveTo(cx - 600, cy - 600); ctx.lineTo(cx - 200, cy - 330); ctx.lineTo(cx - 200, cy + 260); ctx.lineTo(cx - 600, cy + 520); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 600, cy - 600); ctx.lineTo(cx + 200, cy - 330); ctx.lineTo(cx + 200, cy + 260); ctx.lineTo(cx + 600, cy + 520); ctx.fill();
  ctx.fillStyle = '#4a3f2a'; ctx.fillRect(cx - 200, cy - 330, 400, 590);
  const yan = Math.sin(S.t * 23) > -0.85;
  isik(ctx, cx, cy - 380, 380, '#ffe2a0', yan ? 0.3 : 0.12);
  ic(ctx, cx, cy);
  ctx.restore();
  // mercek: kenar kararması + yansıma + çerçeve
  ctx.fillStyle = radyalGrad(ctx, cx, cy, R * 0.55, R, [[0, 'rgba(0,0,0,0)'], [0.8, 'rgba(0,0,0,0.45)'], [1, 'rgba(0,0,0,0.95)']]);
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.ellipse(cx - 170, cy - 220, 160, 70, -0.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#151515'; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(cx, cy, R + 12, 0, 7); ctx.stroke();
}
function ela(ctx, S, s, o = {}) {
  const z = 920 + 300;
  return M.figur(ctx, 'ELA', 540, z, s, { t: S.t, bakis: [0, -0.4], ifade: { korku: 0.35, kasKalk: 0.6 }, kolL: 'onde', kolR: 'onde', goz: kirp(S.t, 0.5), ...o });
}
function kiz(ctx, S) {
  const nor = S.kel('L26', 3) - 0.1;
  balikGozu(ctx, S, 0.8, () => ela(ctx, S, lerp(0.74, 0.8, S.p)));
  if (S.u > nor) {
    const [hx, hy] = M.basMerkez('ELA', 540, 1220, lerp(0.74, 0.8, S.p));
    M.nisangah(ctx, hx, hy + 20, 230, 180, RENK.yesil, { lw: 6, L: 40 });
    M.etiket(ctx, 540, 1470, 'Gözler: normal', '#1f9a46', { boy: 40, s: 1 + 0.2 * (1 - cikis((S.u - nor) / 0.15)) });
  }
  M.hud(ctx, 'Kapı deliği · 03.01', S.t);
}
function kizkonusur(ctx, S) {
  balikGozu(ctx, S, 0.86, () => ela(ctx, S, 0.86, { agiz: S.agiz('KIZ'), ifade: { korku: 0.5, kasKalk: 1 } }));
  M.hud(ctx, 'Kapı deliği · 03.01', S.t);
}
function bilek(ctx, S) {
  const b = S.kel('L28', 2) - 0.1, y = S.kel('L28', 3) - 0.1;
  let el = null;
  balikGozu(ctx, S, 0.86, () => {
    const r = ela(ctx, S, 0.86, { kolL: [-14, -70], kolR: 'yan' });
    el = [540 + r.kL.El[0] * r.s, 1220 + r.kL.El[1] * r.s - 30 * r.s];
    if (S.u > b) { isik(ctx, el[0], el[1], 50, RENK.mutant, 0.8); ctx.fillStyle = rgba('#7dff6a', 0.85); ctx.beginPath(); ctx.ellipse(el[0], el[1], 14, 9, 0.3, 0, 7); ctx.fill(); }
  });
  if (S.u > b && el) {
    const f = cikis(kis((S.u - b) / 0.35));
    ctx.strokeStyle = RENK.kirmizi; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(el[0], el[1], 70, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke();
  }
  if (S.u > y) M.etiket(ctx, 540, 1470, 'Yeşil leke', RENK.kirmizi, { boy: 44, s: 1 + 0.2 * (1 - cikis((S.u - y) / 0.15)) });
  M.hud(ctx, 'Kapı deliği · 03.02', S.t, { renk: RENK.yesil });
}

// ---------- 43. sürü ----------
function suru(ctx, S) {
  M.arka(ctx, '#0f1830', '#05080f'); M.yildizlar(ctx, S.t, 0.5); M.ay(ctx, 860, 330, 60);
  const VX = 540, VY = 720;
  ctx.fillStyle = '#1a2236'; ctx.beginPath(); ctx.moveTo(VX - 30, VY); ctx.lineTo(VX + 30, VY); ctx.lineTo(W + 300, H); ctx.lineTo(-300, H); ctx.fill();
  // binalar
  ctx.fillStyle = '#0c1222'; ctx.beginPath(); ctx.moveTo(0, 200); ctx.lineTo(VX - 60, VY - 120); ctx.lineTo(VX - 60, VY + 10); ctx.lineTo(0, H); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 200); ctx.lineTo(VX + 60, VY - 120); ctx.lineTo(VX + 60, VY + 10); ctx.lineTo(W, H); ctx.fill();
  for (let i = 0; i < 8; i++) { const f = i / 8; const x = lerp(40, VX - 70, f), y0 = lerp(320, VY - 100, f), y1 = lerp(1500, VY, f); ctx.fillStyle = rgba('#ffd88a', i % 3 ? 0.06 : 0.25); ctx.fillRect(x, (y0 + y1) / 2 - 20 * (1 - f), 30 * (1 - f) + 4, 40 * (1 - f) + 4); ctx.fillRect(W - x - 30 * (1 - f), (y0 + y1) / 2 - 20 * (1 - f), 30 * (1 - f) + 4, 40 * (1 - f) + 4); }
  // sürü: uzaktan yaklaşan tam boy siluetler
  const r = tohum(44), N = 46, ilerle = S.u * 0.045;
  const L = [];
  for (let i = 0; i < N; i++) { const d = 0.05 + r() * 0.5 + ilerle, yan = (r() - 0.5); L.push([d, yan, M.MUTANTLAR[i % 6], r() * 6]); }
  L.sort((a, b) => a[0] - b[0]);
  for (const [d, yan, ad, f] of L) {
    const y = VY + d * d * 1400, s = Math.round((0.02 + d * d * 0.9) * 400) / 400;
    const x = VX + yan * (y - VY) * 1.3 + Math.sin(S.t * 3 + f) * 3;
    if (y > 1560) continue;
    M.siluet(ctx, ad, x, y, s, '#03050a');
    const [hx, hy] = M.basMerkez(ad, x, y, s);
    ctx.fillStyle = RENK.mutant; for (const tr of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + tr * 38 * s, hy + 14 * s, Math.max(1.5, 7 * s), 0, 7); ctx.fill(); }
    isik(ctx, hx, hy, Math.max(10, 60 * s), RENK.mutant, 0.35);
  }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ff2a2a', 0.06 * (1 + Math.sin(S.t * 6))); ctx.fillRect(0, 0, W, H); ctx.restore();
  M.hud(ctx, 'Sokak · 03.02', S.t);
  M.sayac(ctx, 540, 196, 'Sürü mesafesi', Math.round(lerp(400, 260, S.p)) + ' m', { renk: RENK.kirmizi });
}

// ---------- 44. soru kartı ----------
function soru(ctx, S) {
  ctx.fillStyle = dogrusalGrad(ctx, 0, 0, 0, H, [[0, '#121c33'], [1, '#05080f']]); ctx.fillRect(0, 0, W, H);
  M.yildizlar(ctx, S.t, 0.3);
  const a = (t0) => cikis(kis((S.u - t0) / 0.35));
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = a(0); ctx.font = '900 36px IBlack'; ctx.letterSpacing = '6px'; ctx.fillStyle = RENK.sari; ctx.fillText('BÖLÜM 1 · SEN SEÇ', 540, 300);
  ctx.font = '900 86px IDBlack'; ctx.letterSpacing = '0px'; ctx.fillStyle = '#fff';
  ctx.fillText('SEN OLSAN', 540, 410); ctx.fillText('NE YAPARDIN?', 540, 505);
  ctx.globalAlpha = 1;
  const kap = (c, x, y, renk) => { sekil(c, yuvarlakDik(x - 55, y - 80, 110, 160, 8), koyu(renk, 0.45), { lw: 4, kontur: '#fff' }); sekil(c, cokgen([[x - 55, y - 80], [x + 15, y - 60], [x + 15, y + 100], [x - 55, y + 80]]), '#fff', { lw: 3 }); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 45, y + 10, 14, 0, 7); c.arc(x + 45, y - 22, 11, 0, 7); c.fill(); c.fillRect(x + 36, y - 6, 18, 60); };
  const gem = (c, x, y) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 90, y + 20); c.lineTo(x + 90, y + 20); c.lineTo(x + 65, y + 70); c.lineTo(x - 65, y + 70); c.fill(); c.fillRect(x - 50, y - 30, 70, 48); c.fillRect(x - 30, y - 70, 20, 40); for (let i = 0; i < 3; i++) { c.fillStyle = rgba('#ffffff', 0.6); c.fillRect(x - 100 + i * 70, y + 90, 50, 6); } };
  const nab = 1 + 0.025 * Math.sin(S.t * 5);
  ctx.save(); ctx.globalAlpha = a(0.35); ctx.translate(290, 1060); ctx.scale(nab, nab);
  M.secimKart(ctx, 0, 0, 420, 640, 'A', 'Kızı\niçeri al', '#2f6fe0', (c, x, y) => kap(c, x, y, '#2f6fe0'));
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a(0.6); ctx.translate(790, 1060); ctx.scale(2 - nab, 2 - nab);
  M.secimKart(ctx, 0, 0, 420, 640, 'B', 'Tek başına\nlimana git', '#d8302a', gem);
  ctx.restore();
  const r = S.rep('L29');
  if (S.u > r.b + 0.3) {
    ctx.globalAlpha = a(r.b + 0.3);
    ctx.font = '900 46px IBlack'; ctx.fillStyle = '#fff'; ctx.fillText('CEVABINI YORUMLARA YAZ', 540, 1580);
    ctx.font = '900 64px IDBlack'; ctx.fillStyle = RENK.sari; ctx.fillText('A MI, B Mİ?', 540, 1670);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}

module.exports = { kural2, kalp, uyanis, nabiz, donma, cikis: cikis2, kural3, sesdalga, annesesi, cati, telsiz, liman, gemi, takvim, rota, kapi, saat3, delik, kiz, kizkonusur, bilek, suru, soru };

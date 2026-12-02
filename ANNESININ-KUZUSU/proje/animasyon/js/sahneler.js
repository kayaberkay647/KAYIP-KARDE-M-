/* ANNESİNİN KUZUSU — koreografi: karakter durumları, ifadeler, jestler */
'use strict';

/* ---------- ortak ---------- */
function agizDurum(kim, t) {
  for (const r of (window.DIYALOG || [])) {
    if (r.kim !== kim || r.ic) continue;
    const i = Math.floor((t - r.t) * FPS);
    if (i >= 0 && i < r.acik.length) { const f = (t - r.t) * FPS - i; return { acik: lerp(r.acik[i], r.acik[Math.min(i + 1, r.acik.length - 1)], f) / 99, sekil: r.agiz[i] }; }
  }
  return { acik: 0, sekil: 'X' };
}
const konusuyor = (kim, t) => agizDurum(kim, t).acik > 0.05;
const _kirp = {};
function kirpma(ad, t) {
  if (!_kirp[ad]) { const r = rng(ad.length * 131 + ad.charCodeAt(0) * 17), out = []; let x = 0.4 + r() * 1.2; while (x < SURE + 5) { out.push(x); if (r() < 0.15) out.push(x + 0.3); x += 2.0 + r() * 3.0; } _kirp[ad] = out; }
  let v = 0;
  for (const b of _kirp[ad]) { const d = t - b; if (d < -0.01 || d > 0.22) continue; v = Math.max(v, d < 0.06 ? d / 0.06 : d < 0.1 ? 1 : 1 - (d - 0.1) / 0.12); }
  return clamp(v);
}
function kisi(ad, o, t) { return Object.assign({ t, kirp: kirpma(ad, t), agiz: agizDurum(ad, t), ifade: IFADE.notr }, o); }
function ciz(ctx, T, ad, o, t) { return kisiCiz(ctx, T, kisi(ad, o, t)); }
function kalcadan(T, x, y, s, oturY) { return { x, y: y + (oturY || T.dizY + 3) * s, s, otur: 1, oturY }; }
const salla = (t, hiz = 9, g = 6) => Math.sin(t * hiz) * g;
const darbeK = (t, t0, sure) => { const k = (t - t0) / sure; return k < 0 || k > 1 ? 0 : Math.sin(Math.PI * k); };
// konuşurken küçük vurgu hareketi (baş + el)
const vurgu = (kim, t, g = 1) => konusuyor(kim, t) ? Math.sin(t * 7.3) * 0.03 * g + gur(t * 2.5, kim.length) * 0.03 * g : 0;
let _bul = null;
function bulanik(ctx, px, cizF) {
  if (!_bul) _bul = tuval(W, H);
  const g = _bul.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(ctx.getTransform()); cizF(g);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${px}px)`; ctx.drawImage(_bul, 0, 0); ctx.filter = 'none'; ctx.restore();
}
function sicakIsik(ctx, isiklar, carp, carpA) {
  if (carp) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = carpA; ctx.fillStyle = carp; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
  for (const [x, y, r, renk, a] of isiklar) isikTopu(ctx, x, y, r, renk, a);
}

/* ---------- ek ifadeler ---------- */
Object.assign(IFADE, {
  sikayet:  { kasY: 0.3, kasUzgun: 0.65, kasCat: 0.1, gozAc: 0.95, gozGul: 0, sik: 0, gulus: -0.35, agizAc: 0.05 },
  surat:    { kasY: -0.1, kasUzgun: 0.25, kasCat: 0.6, gozAc: 0.72, gozGul: 0, sik: 0, gulus: -0.5, agizAc: 0 },
  tatli:    { kasY: 0.15, kasUzgun: 0, kasCat: 0, gozAc: 0.82, gozGul: 0.45, sik: 0, gulus: 0.72, agizAc: 0 },
  hevesli:  { kasY: 0.8, kasUzgun: 0, kasCat: 0, gozAc: 1.22, gozGul: 0.2, sik: 0, gulus: 1.0, agizAc: 0.45 },
  kuzucuk:  { kasY: 0.3, kasUzgun: 1, kasCat: 0, gozAc: 0.9, gozGul: 0, sik: 0, gulus: -0.65, agizAc: 0 },
  hayal:    { kasY: 0.4, kasUzgun: 0.35, kasCat: 0, gozAc: 0.62, gozGul: 0.3, sik: 0, gulus: 0.35, agizAc: 0 },
  sakin:    { kasY: 0.05, kasUzgun: 0, kasCat: 0, gozAc: 0.86, gozGul: 0.15, sik: 0, gulus: 0.3, agizAc: 0 },
  kasKalk:  { kasY: 0.75, kasUzgun: 0, kasCat: 0, gozAc: 0.8, gozGul: 0, sik: 0, gulus: 0.05, agizAc: 0 },
  saskin:   { kasY: 0.75, kasUzgun: 0.45, kasCat: 0, gozAc: 1.12, gozGul: 0, sik: 0, gulus: -0.1, agizAc: 0.2 },
});
const nefesH = (t, hiz = 1) => Math.sin(t * TAU / 3.6 * hiz);

/* ===================== 1 · YATAK ODASI, SABAH (0–11.6) ===================== */
function katlananHavlu(c, J, t) { const p = new Path2D(); p.roundRect(-14, J.oY + 26, 28, 9, 3); boya(c, p, '#9fb8d8', { r: '#7f98b8', dx: 0, dy: -2 }, KONTUR, J.L); }
function sahne1(ctx, t, cek) {
  window.ISIK = { x: 1, sicak: '#fff0cf', a1: 0.2, golge: '#5a4060', a2: 0.18, ton: '#ffd9a8', tonA: 0.05 };
  mekanYatak(ctx, t, { camasir: 1 });
  // Aslı yatağın kenarında, çamaşır katlıyor
  const A = KADRO.A_BLUZ, bak = t > 3.5 && t < 6.4;
  const katla = t < 3.5 || t > 6.6 ? Math.sin(t * 3.4) : 0;
  ciz(ctx, A, 'ASLI', { ...kalcadan(A, 770, 1290, 6.5, 44), ifade: ifadeZaman(t, [[0, 'sakin'], [3.6, 'tatli'], [6.5, 'sakin'], [8.4, 'tatli']]),
    yaw: bak ? -0.35 : -0.1, bakX: bak ? -0.75 : -0.2, bakY: bak ? -0.25 : 0.7, nod: bak ? 0 : 0.18, egim: bak ? -0.06 + vurgu('ASLI', t) : 0.04,
    eller: { sol: { x: 9 + katla * 2, y: 30 - Math.abs(katla) * 3, tip: 'tut', onde: 1 }, sag: { x: -9 - katla * 2, y: 30 - Math.abs(katla) * 3, tip: 'tut', onde: 1 } },
    onCiz: (c, J) => katlananHavlu(c, J, t) }, t);
  // Kerem içeri girer, askıdaki gömleği gösterir
  const K = KADRO.K_GOMLEK, gir = sio(seg(t, 0.1, 1.15));
  const kx = lerp(90, 330, gir), yuru = t < 1.15 ? 1 : 0;
  const goster = ss(seg(t, 0.9, 1.4)) * (1 - ss(seg(t, 6.2, 6.8)));
  const jest = t > 1.3 && t < 3.7 ? salla(t, 5, 3) : 0;
  ciz(ctx, K, 'KEREM', { x: kx, y: 1765, s: 6.7, yuru, adim: t * 8, ifade: ifadeZaman(t, [[0, 'sikayet'], [4.0, 'saskin'], [6.3, 'surat'], [10.2, 'kuzucuk']]),
    yaw: t < 6.4 ? 0.35 : 0.05, bakX: t < 6.4 ? 0.8 : -0.3, bakY: t > 6.4 ? 0.4 : 0, egim: vurgu('KEREM', t) + (t > 6.4 ? -0.06 : 0), nod: t > 6.4 ? 0.12 : 0,
    eller: { sol: { x: lerp(2, -3, goster), y: lerp(44, -8, goster), tip: 'tut' }, sag: t > 1.3 && t < 3.8 ? { x: 10 + jest, y: 20 - jest, tip: 'acik', onde: 1 } : { x: 3, y: 44 } },
    elNesne: (c, el, ang, tar) => { if (tar < 0) gomlekAski(c, el[0] + 1, el[1] + 5, 0.32, '#f3efe6'); } }, t);
  // ön plan: puf + bitki (bulanık)
  const onB = cek === 'a' ? 3 : 9;
  bulanik(ctx, onB, g => { puf(g, 120, 1800, 1.3); bitkiCiz(g, 990, 1920, 2.2, '#c98762', t); });
  sicakIsik(ctx, [[1000, 450, 700, '#fff3d6', 0.22]], null, 0);
  // hayal balonu: annesi gömlekleri ütüleyip asıyor
  hayalBalonu(ctx, 590, 430, 420, 320, ss(seg(t, 6.9, 7.5)) * (1 - ss(seg(t, 10.3, 10.8))), 420, 600, g => hayalUtu(g, t, 590, 430), t);
}
function hayalUtu(g, t, cx, cy) {
  g.fillStyle = '#f4e4cc'; g.fillRect(cx - 260, cy - 200, 520, 400);
  g.fillStyle = '#c9a27a'; g.fillRect(cx + 40, cy - 128, 170, 6);
  for (let i = 0; i < 3; i++) gomlekAski(g, cx + 70 + i * 52, cy - 114, 0.55, ['#f6f4ef', '#9fbbe0', '#f6f4ef'][i], 1, t + i);
  const sur = Math.sin(t * 3) * 18;
  kisiCiz(g, KADRO.ANNE, kisi('ANNE', { x: cx - 70, y: cy + 250, s: 2.05, ifade: IFADE.mutlu, kirp: 0, golge: 0, isik: null, egim: 0.06,
    eller: { sag: { x: -2 + sur * 0.3, y: 24, tip: 'tut', onde: 1 }, sol: { x: 6, y: 26, tip: 'acik', onde: 1 } }, onCiz: (c, J) => onluk(c, J) }, t));
  utuMasasi(g, cx - 60, cy + 92, 0.5, t); utu(g, cx - 80 + sur, cy + 76, 0.58, t);
}

/* ===================== 2 · MUTFAK, KAHVALTI (11.6–26.6) ===================== */
function sahne2(ctx, t, cek) {
  window.ISIK = { x: 1, sicak: '#fff2d2', a1: 0.2, golge: '#4f4a5a', a2: 0.16, ton: '#ffe2b8', tonA: 0.05 };
  const oturdu = cek === 'c' || cek === 'd';
  mekanMutfakK(ctx, t, { caydanlikBos: 1 });
  const A = KADRO.A_YESIL, K = KADRO.K_TISORT;
  // Kerem
  if (!oturdu) {
    const kasi = ss(seg(t, 16.5, 16.9)) * (1 - ss(seg(t, 19.4, 19.8)));
    ciz(ctx, K, 'KEREM', { x: 300, y: 1765, s: 6.6, ifade: ifadeZaman(t, [[0, 'sikayet'], [13.6, 'saskin'], [16.2, 'surat'], [17.4, 'hayal'], [19.0, 'surat']]),
      yaw: t < 16.3 ? 0.35 : -0.05, bakX: t < 16.3 ? 0.8 : 0, bakY: t > 17.3 && t < 19.0 ? -0.8 : 0, egim: vurgu('KEREM', t) + kasi * -0.08,
      eller: { sol: kasi > 0.02 ? { x: 3, y: 44 } : { x: 7, y: 10, tip: 'tut', onde: 1 }, sag: kasi > 0.02 ? { x: lerp(2, -9, kasi), y: lerp(44, -34, kasi) + Math.sin(t * 14) * 1.5 * kasi, tip: 'acik' } : { x: 12 + salla(t, 5, 2), y: 18, tip: 'acik', onde: 1 } },
      elNesne: (c, el, ang, tar) => { if (tar < 0 && kasi < 0.02) cayBardagi(c, el[0] + 1, el[1] + 5, 0.16, 0); } }, t);
  } else {
    const kol = t > 19.9 && t < 23.8 ? salla(t, 4, 3) : 0;
    ciz(ctx, K, 'KEREM', { ...kalcadan(K, 300, 1290, 6.5, 44), bacakYok: 1, golge: 0, ifade: ifadeZaman(t, [[0, 'sikayet'], [24.1, 'saskin'], [25.0, 'surat']]),
      yaw: 0.3, bakX: t < 21 ? -0.2 : 0.75, bakY: t < 21 ? 0.5 : 0, egim: vurgu('KEREM', t, 1.4),
      eller: { sol: { x: 14 + kol, y: 16, tip: 'acik', onde: 1 }, sag: { x: 8 - kol, y: 24, tip: 'acik', onde: 1 } } }, t);
  }
  // Aslı oturmuş kahvaltı ediyor
  const yudum = oturdu ? ss(seg(t, 25.5, 25.9)) * (1 - ss(seg(t, 26.6, 27))) : 0;
  const cene = oturdu && t > 23.4 && yudum < 0.05;
  const isaret = !oturdu && t > 14.6 && t < 15.8;
  ciz(ctx, A, 'ASLI', { ...kalcadan(A, 770, 1290, 6.3, 44), bacakYok: 1, golge: 0,
    ifade: ifadeZaman(t, [[0, 'sakin'], [13.5, 'tatli'], [16.3, 'sakin'], [20.0, 'kasKalk'], [23.8, 'tatli']]),
    yaw: -0.3, bakX: -0.7, bakY: t > 16.3 && t < 19.8 ? 0.6 : -0.15, egim: vurgu('ASLI', t) + (cene ? -0.1 : 0),
    eller: { sol: cene ? { x: 12, y: -7, tip: 'yumruk', onde: 1 } : yudum > 0.02 ? { x: lerp(10, 11, yudum), y: lerp(28, -12, yudum), tip: 'tut', onde: 1 } : { x: 10, y: 28, tip: 'tut', onde: 1 },
      sag: isaret ? { x: -24, y: 6, tip: 'isaret', onde: 1 } : { x: -10, y: 30, tip: 'tut', onde: 1 } },
    elNesne: (c, el, ang, tar) => { if (tar < 0 && !cene) cayBardagi(c, el[0], el[1] + 5, 0.16, 0.9); } }, t);
  masaK(ctx, 60, 1060, 1180); kahvaltiSofrasi(ctx, 1150, t);
  cayBardagi(ctx, 900, 1195, 1.3, 0.85); cayBardagi(ctx, 430, 1205, 1.3, 0);
  bulanik(ctx, cek === 'a' ? 4 : 10, g => sandalyeArka(g, cek === 'a' ? 230 : 180, 1860, 1.15));
  sicakIsik(ctx, [[760, 560, 620, '#fff3d6', 0.18], [540, 640, 420, '#ffe8c0', 0.12]], null, 0);
  hayalBalonu(ctx, 580, 440, 420, 320, ss(seg(t, 16.6, 17.2)) * (1 - ss(seg(t, 19.2, 19.7))), 400, 610, g => hayalCay(g, t, 580, 440), t);
}
function hayalCay(g, t, cx, cy) {
  g.fillStyle = '#f2e3cb'; g.fillRect(cx - 260, cy - 200, 520, 400);
  const p = new Path2D(); p.roundRect(cx - 10, cy + 70, 230, 34, 12); boya(g, p, '#c99b6a', null, KONTUR, 1.5);
  for (let i = 0; i < 4; i++) cayBardagi(g, cx + 25 + i * 52, cy + 76, 0.85, i === 3 ? clamp((t - 17.4) / 1.2) : 0.9);
  kisiCiz(g, KADRO.ANNE, kisi('ANNE', { x: cx - 80, y: cy + 250, s: 2.05, ifade: IFADE.mutlu, kirp: 0, golge: 0, isik: null, egim: 0.1,
    eller: { sag: { x: 12, y: 2, tip: 'tut', onde: 1 }, sol: { x: 8, y: 24, tip: 'acik', onde: 1 } }, onCiz: (c, J) => onluk(c, J),
    elNesne: (c, el, ang, tar) => { if (tar > 0) { c.save(); c.translate(el[0] + 6, el[1] - 2); c.rotate(0.5); caydanlik(c, 0, 0, 0.13, t); c.restore(); } } }, t));
  g.strokeStyle = 'rgba(180,70,30,0.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 20, cy - 2); g.quadraticCurveTo(cx + 150, cy + 4, cx + 181, cy + 40); g.stroke();
}

/* ===================== 3 · SALON, MONT (26.6–32.8) ===================== */
function sahne3(ctx, t, cek) {
  window.ISIK = { x: 1, sicak: '#fff4d8', a1: 0.22, golge: '#4f4a5a', a2: 0.16 };
  mekanSalon(ctx, t, {});
  kanepe(ctx, 140, 860, 1300, false);
  // fırlatılan mont
  const uc = seg(t, 27.05, 27.5), aldi = t > 31.3;
  if (t < 27.05) { /* elinde */ }
  else if (!aldi) { const x = lerp(820, 690, eo(uc)), y = lerp(1000, 1255, uc * uc) - Math.sin(Math.PI * uc) * 90; mont(ctx, x, y, 1.15, lerp(-0.6, 0.25, uc), 0.3 * (1 - uc)); }
  kanepe(ctx, 140, 860, 1300, true);
  const A = KADRO.A_YESIL, K = KADRO.K_TISORT2;
  const gst = t > 27.7 && t < 28.9;
  ciz(ctx, A, 'ASLI', { x: 250, y: 1772, s: 6.45, ifade: ifadeZaman(t, [[0, 'kasKalk'], [27.5, 'tatli'], [29.5, 'sakin'], [30.6, 'kasKalk']]), yaw: 0.35, bakX: 0.8, egim: vurgu('ASLI', t),
    eller: { sol: { x: -9, y: 22, tip: 'yumruk' }, sag: gst ? { x: 2, y: -14, tip: 'isaret', dis: -1 } : { x: 9, y: 24, tip: 'yumruk' } } }, t);
  const yur = sio(seg(t, 26.4, 27.1)), at = darbeK(t, 26.9, 0.5);
  const egil = ss(seg(t, 31.0, 31.4)) * (1 - ss(seg(t, 31.7, 32.1)));
  ciz(ctx, K, 'KEREM', { x: lerp(980, 730, yur), y: 1790, s: 6.7, yuru: t < 27.1 ? 1 : 0, adim: t * 8, ifade: ifadeZaman(t, [[0, 'notr'], [27.7, 'saskin'], [29.3, 'bikkin'], [30.4, 'surat']]),
    yaw: -0.35, bakX: t > 29.3 && t < 30.4 ? 0 : -0.7, bakY: t > 29.3 && t < 30.4 ? -1 : 0, egim: vurgu('KEREM', t) + (t > 29.3 && t < 30.4 ? 0.08 : 0), egil: egil, nod: egil * 0.3,
    eller: { sag: t < 27.05 ? { x: -6 + at * 10, y: 12 - at * 20, tip: 'tut' } : { x: lerp(3, -6, egil), y: lerp(44, 56, egil), tip: aldi ? 'tut' : 'acik' }, sol: { x: -3, y: 44 } },
    elNesne: (c, el, ang, tar) => { if (tar > 0 && t < 27.05) mont(c, el[0] - 2, el[1] + 12, 0.17, -0.4); if (tar > 0 && aldi) mont(c, el[0], el[1] + 14, 0.16, 0.1, 0); } }, t);
  sehpa(ctx, 540, 1650, 520, t);
}

/* ===================== 4 · SALON, SU (32.8–41.8) ===================== */
function sahne4(ctx, t, cek) {
  window.ISIK = { x: 1, sicak: '#fff4d8', a1: 0.24, golge: '#4f4a5a', a2: 0.16 };
  mekanSalon(ctx, t, { lekeler: 0.5 * (1 - seg(t, 33, 41)), askida: c => mont(c, 428, 735, 0.72, 0.05) });
  kanepe(ctx, 140, 860, 1300, false);
  const K = KADRO.K_TISORT2, A = KADRO.A_GRI;
  const kalk = ss(seg(t, 38.7, 39.5));
  ciz(ctx, K, 'KEREM', { x: lerp(250, 280, kalk), y: lerp(1280 + 44 * 6.5, 1780, kalk), s: 6.5, otur: 1 - kalk, oturY: 44, ifade: ifadeZaman(t, [[0, 'sakin'], [33.2, 'tatli'], [35.4, 'saskin'], [38.2, 'surat']]),
    yaw: t < 38.4 ? 0.35 : 0.1, bakX: t < 38.4 ? 0.8 : -0.2, govdeEgim: -0.12 * (1 - kalk), egim: vurgu('KEREM', t) - 0.06 * (1 - kalk),
    eller: kalk < 0.3 ? { sol: { x: -27, y: 11, tip: 'acik', arka: 1 }, sag: { x: -4, y: 32, tip: 'tut', onde: 1 } } : { sol: { x: -2, y: 44 }, sag: { x: -4, y: 30, tip: 'tut', onde: 1 } },
    elNesne: (c, el, ang, tar) => { if (tar > 0) { if (kalk < 0.3) { const p = new Path2D(); p.roundRect(el[0] - 2, el[1] - 2, 5, 13, 2); boya(c, p, '#2b2d33', null, KONTUR, 0.4); } else { c.save(); c.translate(el[0], el[1] + 6); c.fillStyle = 'rgba(225,240,248,0.75)'; c.beginPath(); c.roundRect(-3, -6, 6, 11, 1.5); c.fill(); c.strokeStyle = 'rgba(80,90,100,0.7)'; c.lineWidth = 0.4; c.stroke(); c.restore(); } } } }, t);
  kanepe(ctx, 140, 860, 1300, true);
  // Aslı camları siliyor; cevap verirken omzunun üstünden döner
  const sil = Math.sin(t * 5.2), onden = t > 34.95 && t < 38.35;
  const oA = { x: 870, y: 1772, s: 6.4, eller: { sag: { x: 4 + sil * 5, y: -30 + Math.cos(t * 5.2) * 4, tip: 'acik' }, sol: { x: -4, y: 30, tip: 'tut' } },
    elNesne: (c, el, ang, tar) => { if (tar < 0) { c.save(); c.translate(el[0], el[1] + 4); const p = new Path2D(); p.roundRect(-2.6, -2, 5.2, 11, 1.6); boya(c, p, '#7fc4e8', null, KONTUR, 0.4); c.fillStyle = '#ffffff'; c.fillRect(-2.6, -4.5, 5.2, 2.5); c.restore(); } } };
  if (!onden) { ctx.save(); ctx.globalAlpha = 1; ciz(ctx, A, 'ASLI', { ...oA, arka: 1 }, t); ctx.restore(); }
  else ciz(ctx, A, 'ASLI', { ...oA, ifade: ifadeZaman(t, [[0, 'tatli'], [37.6, 'sakin']]), yaw: -0.5, bakX: -0.8, egim: vurgu('ASLI', t) - 0.04,
    eller: { sag: { x: 6, y: -24, tip: 'acik' }, sol: { x: -6, y: 26, tip: 'tut', onde: 1 } } }, t);
  sehpa(ctx, 540, 1650, 520, t);
}

/* ===================== 5 · AKŞAM YEMEĞİ (41.8–48.8) ===================== */
function catal(c, x, y, ang, s, sogan) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.strokeStyle = '#a9b0b6'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 16); c.stroke();
  for (const dx of [-1.6, 0, 1.6]) { c.beginPath(); c.moveTo(dx, 16); c.lineTo(dx, 21); c.stroke(); }
  if (sogan) { c.strokeStyle = '#efe0b8'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 21, 3.4, 2, 0.3, 0, TAU); c.stroke(); }
  c.restore();
}
function sahne5(ctx, t, cek) {
  window.ISIK = { x: -1, sicak: '#ffcf8a', a1: 0.24, golge: '#3a2c45', a2: 0.24, ton: '#ffb870', tonA: 0.06 };
  mekanMutfakK(ctx, t, { aksam: 1, caydanlikYok: 1 });
  const K = KADRO.K_MAVI, A = KADRO.A_CICEK;
  const kaldir = Math.sin(clamp((t - 42.2) / 2.4) * Math.PI);
  const sogan = t < 45.6;
  ciz(ctx, K, 'KEREM', { ...kalcadan(K, 300, 1290, 6.5, 44), bacakYok: 1, golge: 0, ifade: ifadeZaman(t, [[0, 'sikayet'], [44.6, 'surat'], [45.4, 'sikayet']]),
    yaw: 0.25, bakX: t < 44.6 ? 0.1 : 0.8, bakY: t < 44.6 ? 0.2 : 0, egim: vurgu('KEREM', t, 1.3),
    eller: { sol: { x: 14 - kaldir * 2, y: 16 - kaldir * 16, tip: 'tut', onde: 1 }, sag: t > 45.4 ? { x: 10 + salla(t, 4, 3), y: 22, tip: 'acik', onde: 1 } : { x: 6, y: 30, tip: 'acik', onde: 1 } },
    elNesne: (c, el, ang, tar) => { if (tar < 0) catal(c, el[0], el[1] + 2, Math.PI + 0.35, 1.25, sogan); } }, t);
  const kasK = t > 47.4 ? 1 : 0;
  ciz(ctx, A, 'ASLI', { ...kalcadan(A, 780, 1290, 6.3, 44), bacakYok: 1, golge: 0, ifade: kasK ? IFADE.kasKalk : IFADE.sakin, kirp: Math.max(kirpma('ASLI', t), darbeK(t, 46.2, 0.5)),
    yaw: -0.3, bakX: -0.75, egim: -0.1, eller: { sol: { x: 12, y: -7, tip: 'yumruk', onde: 1 }, sag: { x: -10, y: 30, tip: 'acik', onde: 1 } } }, t);
  masaK(ctx, 60, 1060, 1180, { ortu: '#efe0e6', ortuDesen: '#c0647a' }); aksamSofrasi(ctx, 1150, t);
  bulanik(ctx, 10, g => sandalyeArka(g, 860, 1880, 1.15));
  sicakIsik(ctx, [[540, 640, 700, '#ffc27a', 0.22], [540, 1150, 520, '#ffd8a0', 0.14]], null, 0);
}

/* ===================== 6 · LAVABO (48.8–57.6) ===================== */
function lekeliTisort(c, J, t, kaldir) {
  const p = new Path2D(), y0 = J.oY + 14 - kaldir * 8;
  c.save(); c.translate(0, y0); c.scale(1.3, 1.3); c.translate(0, -y0);
  p.moveTo(-13, y0); p.lineTo(13, y0); p.lineTo(20, y0 + 6); p.lineTo(16, y0 + 10); p.lineTo(12, y0 + 8); p.lineTo(12, y0 + 30); p.lineTo(-12, y0 + 30); p.lineTo(-12, y0 + 8); p.lineTo(-16, y0 + 10); p.lineTo(-20, y0 + 6); p.closePath();
  boya(c, p, '#fbf9f5', { r: '#dcd7ce', dx: 2, dy: 0 }, KONTUR, J.L);
  c.save(); c.clip(p); c.fillStyle = 'rgba(140,90,40,0.75)'; for (const [x, y, r] of [[0, 14, 4.2], [4, 18, 2.6], [-3, 20, 2], [6, 11, 1.6], [-5, 13, 1.4]]) { c.beginPath(); c.arc(x, y0 + y, r, 0, TAU); c.fill(); } c.restore();
  c.restore();
}
function sahne6(ctx, t, cek) {
  window.ISIK = { x: -1, sicak: '#ffcf8a', a1: 0.22, golge: '#3a2c45', a2: 0.22, ton: '#ffb870', tonA: 0.05 };
  mekanLavabo(ctx, t);
  const A = KADRO.A_PEMBE, K = KADRO.K_BEJ;
  const ov = Math.sin(t * 7) * 3, bakti = t > 52.9 && t < 54.6;
  ciz(ctx, A, 'ASLI', { x: 770, y: 1765, s: 6.5, ifade: ifadeZaman(t, [[0, 'sakin'], [51.1, 'tatli'], [53.2, 'kasKalk'], [55.5, 'tatli']]),
    yaw: bakti ? -0.45 : -0.18, bakX: bakti ? -0.8 : -0.1, bakY: bakti ? 0 : 0.85, nod: bakti ? 0 : 0.2, egim: vurgu('ASLI', t),
    eller: { sol: { x: 7 + ov, y: 27, tip: 'tut', onde: 1 }, sag: { x: -6 - ov, y: 28, tip: 'acik', onde: 1 } } }, t);
  tezgahOn(ctx, t, 1, 1);
  const kasi = ss(seg(t, 53.5, 53.9));
  const uzat = t > 49.3 && t < 51.3 ? ss(seg(t, 49.3, 49.7)) : 0;
  ciz(ctx, K, 'KEREM', { x: 250, y: 1790, s: 6.7, ifade: ifadeZaman(t, [[0, 'notr'], [49.4, 'sikayet'], [51.2, 'saskin'], [53.4, 'saskin'], [55.0, 'kuzucuk']]),
    yaw: 0.3, bakX: 0.75, egim: vurgu('KEREM', t) + kasi * -0.06,
    eller: { sol: { x: 2 + uzat * 6, y: 15 - uzat * 6, tip: 'tut', onde: 1 }, sag: kasi > 0.02 ? { x: lerp(-8, -9, kasi), y: lerp(20, -34, kasi) + Math.sin(t * 14) * 1.5 * kasi, tip: 'acik' } : { x: -2 - uzat * 2, y: 15 - uzat * 6, tip: 'tut', onde: 1 } },
    onCiz: (c, J) => lekeliTisort(c, J, t, uzat + (kasi > 0.02 ? -0.6 : 0)) }, t);
  sicakIsik(ctx, [[220, 260, 420, '#ffc27a', 0.2], [900, 260, 420, '#ffc27a', 0.2]], null, 0);
}

/* ===================== 7 · GECE, YATAK ODASI (57.6–72.0) ===================== */
function sahne7(ctx, t, cek) {
  window.ISIK = { x: -1, sicak: '#ffc98a', a1: 0.26, golge: '#2c2a48', a2: 0.26, ton: '#ffb870', tonA: 0.05 };
  const titre = t > 62.5 && t < 63.7 ? 1 : 0, aldi = t > 63.7;
  mekanYatak(ctx, t, { gece: 1, telefon: aldi ? null : c => telefonCiz(c, 430, 1150, 0.9, { ekranAcik: t > 62.5, arama: 1, t, titresim: titre }) });
  const K = KADRO.K_BEJ, A = KADRO.A_GECE;
  const sev = ss(seg(t, 63.4, 63.75));
  const zipla = t > 64.9 ? Math.abs(Math.sin((t - 64.9) * 6)) * 1.2 * (1 - seg(t, 69, 70)) : 0;
  ciz(ctx, K, 'KEREM', { ...kalcadan(K, 700, 1232 - zipla * 6, 6.6, 44), ifade: ifadeZaman(t, [[0, 'kuzucuk'], [63.4, 'hevesli', 0.15], [64.8, 'mutlu']]),
    yaw: t < 63.4 ? -0.15 : 0.15, bakX: t < 63.4 ? (t > 58.4 && t < 60.2 ? 0.6 : -0.1) : -0.5, bakY: t < 63.4 ? 0.6 : 0, nod: 0.3 * (1 - sev), egil: 0.5 * (1 - sev),
    egim: vurgu('KEREM', t) + (t < 63.4 ? -0.05 : 0.05),
    eller: sev < 0.05 ? { sol: { x: 13, y: 34, tip: 'tut', onde: 1 }, sag: { x: -13, y: 34, tip: 'tut', onde: 1 } } : { sol: { x: lerp(-4, 1, sev), y: lerp(40, -25, sev), tip: 'tut', onde: 1 }, sag: { x: 6 + salla(t, 6, 3) * (t > 65 ? 1 : 0), y: 20, tip: 'acik', onde: 1 } },
    elNesne: (c, el, ang, tar) => { if (tar < 0 && aldi) telefonCiz(c, el[0] + 3, el[1] + 1, 0.13, { ekranAcik: 1, aci: -0.3 }); } }, t);
  const gozDevir = t > 69.8 && t < 70.8, gul = t > 70.8 ? Math.abs(Math.sin((t - 70.8) * 7)) : 0;
  ciz(ctx, A, 'ASLI', { x: 935, y: 1600, s: 6.6, ifade: ifadeZaman(t, [[0, 'sakin'], [58.4, 'endise'], [61.0, 'sefkat'], [63.5, 'saskin'], [69.8, 'bikkin'], [70.8, 'mutlu']]),
    yaw: -0.4, bakX: gozDevir ? 0 : -0.8, bakY: gozDevir ? -1 : 0.25, egil: 0.35, egim: -0.1 + vurgu('ASLI', t) + (t > 70.8 ? Math.sin((t - 70.8) * 5) * 0.06 : 0), kafaY: -gul * 0.6,
    eller: { sag: t < 63.5 ? { x: -20, y: 26, tip: 'acik', onde: 1 } : { x: -10, y: 24, tip: 'yumruk' }, sol: { x: 9, y: 22, tip: 'yumruk' } } }, t);
  sicakIsik(ctx, [[400, 1040, 520, '#ffbf70', 0.3]], '#4a4f88', 0.2);
}
// telefondaki anne (iç çerçeve)
function anneTelefonda(ctx, t, k) {
  if (k <= 0) return;
  const cx = 300, cy = 420, r = 230 * eo(clamp(k));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 30; ctx.fillStyle = '#fff6ea'; ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
  ctx.fillStyle = degrade(ctx, 0, cy - r, 0, cy + r, [[0, '#f3e1c8'], [1, '#e8d0b0']]); ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  for (let i = 0; i < 3; i++) gomlekAski(ctx, cx + 70 + i * 40, cy - 150, 0.5, ['#f6f4ef', '#9fbbe0', '#f6f4ef'][i], 0.8, t + i);
  const tv = new Path2D(); tv.ellipse(cx + 110, cy + 110, 70, 22, 0, 0, TAU); boya(ctx, tv, '#3d3f46', null, KONTUR, 2); ctx.fillStyle = '#e8572f'; ctx.beginPath(); ctx.ellipse(cx + 110, cy + 104, 56, 14, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffd44a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx + 80 + i * 20, cy + 104, 6, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(cx + 95 + i * 30, cy + 90); ctx.bezierCurveTo(cx + 95 + i * 30 + Math.sin(t * 2 + i) * 6, cy + 70, cx + 95 + i * 30 - Math.sin(t * 2 + i) * 6, cy + 50, cx + 97 + i * 30, cy + 30); ctx.stroke(); }
  kisiCiz(ctx, KADRO.ANNE, kisi('ANNE', { x: cx - 40, y: cy + 470, s: 3.4, golge: 0, isik: null, ifade: IFADE.mutlu, yaw: 0.25, egim: 0.06 + Math.sin(t * 4) * 0.03,
    eller: { sol: { x: 11, y: -18, tip: 'tut', onde: 1 }, sag: { x: 8 + salla(t, 5, 3), y: 18, tip: 'acik', onde: 1 } }, onCiz: (c, J) => onluk(c, J),
    elNesne: (c, el, ang, tar) => { if (tar < 0) telefonCiz(c, el[0] + 2, el[1], 0.13, { aci: 0.3 }); } }, t));
  ctx.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = '#e88fa4'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#e88fa4'; ctx.fill(kalpYolu(cx + r * 0.72, cy - r * 0.72, 26 * clamp(k)));
  ctx.restore();
}

/* ===================== 8 · KAPANIŞ (72.0–81.0) ===================== */
function sahne8(ctx, t) { kapanisKarti(ctx, t, ss(seg(t, 73.2, 74.4)), seg(t, 75.4, 78.0)); }

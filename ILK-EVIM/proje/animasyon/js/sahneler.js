/* İLK EVİM — koreografi: sahneler, karakter durumları, kamera, çekim listesi */
'use strict';

/* ---------- dudak senkronu + göz kırpma ---------- */
function agizDurum(kim, t) {
  for (const r of (window.DIYALOG || [])) {
    if (r.kim !== kim || r.ic) continue;
    const i = Math.floor((t - r.t) * FPS);
    if (i >= 0 && i < r.acik.length) { const f = (t - r.t) * FPS - i; return { acik: lerp(r.acik[i], r.acik[Math.min(i + 1, r.acik.length - 1)], f) / 99, sekil: r.agiz[i] }; }
  }
  return { acik: 0, sekil: 'X' };
}
const _kirp = {};
function kirpma(ad, t) {
  if (!_kirp[ad]) { const r = rng(ad.length * 131 + ad.charCodeAt(0) * 17), out = []; let x = 0.5 + r() * 1.5; while (x < ESKI_SURE + 5) { out.push(x); if (r() < 0.15) out.push(x + 0.3); x += 2.3 + r() * 3.2; } _kirp[ad] = out; }
  let v = 0;
  for (const b of _kirp[ad]) { const d = t - b; if (d < -0.01 || d > 0.22) continue; v = Math.max(v, d < 0.06 ? d / 0.06 : d < 0.1 ? 1 : 1 - (d - 0.1) / 0.12); }
  return clamp(v);
}
// karakter durumu: ortak alanları doldurur
function kisi(ad, o, t) { return Object.assign({ t, kirp: kirpma(ad, t), agiz: agizDurum(ad, t), ifade: IFADE.notr }, o); }
function ciz(ctx, T, ad, o, t) { return kisiCiz(ctx, T, kisi(ad, o, t)); }
// otururken kalça noktasından yerleştirme
function kalcadan(T, x, y, s, oturY) { return { x, y: y + (oturY || T.dizY + 3) * s, s, otur: 1, oturY }; }
// iki poz arasında zaman bazlı karışım
const kar = (t, a, b, ta, tb, e = sio) => { const k = e(seg(t, ta, tb)); if (typeof a === 'number') return lerp(a, b, k); const o = {}; for (const q in a) o[q] = lerp(a[q], b[q] ?? a[q], k); return o; };
const salla = (t, hiz = 9, g = 6) => Math.sin(t * hiz) * g;
const titrek = (t, g = 1) => (Math.sin(t * 23) * 0.6 + Math.sin(t * 37) * 0.4) * g;
// gece ışığı katmanı
function geceIsigi(ctx, carpRenk, carpA, isiklar) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = carpA; ctx.fillStyle = carpRenk; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore();
  for (const [x, y, r, renk, a] of isiklar) isikTopu(ctx, x, y, r, renk, a);
}
function ayHuzmesi(ctx, x0, w0, x1, w1, y0, y1, a = 0.12) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(170,190,255,${a})`); g.addColorStop(1, 'rgba(170,190,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + w0, y0); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill(); ctx.restore();
}
// arka planı bulanık çizer (yakın çekimler için)
let _bul = null;
function bulanik(ctx, px, ciz) {
  if (!_bul) _bul = tuval(W, H);
  const g = _bul.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(ctx.getTransform()); ciz(g);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${px}px)`; ctx.drawImage(_bul, 0, 0); ctx.filter = 'none'; ctx.restore();
}
function zzz(ctx, x, y, t, a = 1) {
  ctx.save(); ctx.font = '800 34px "Nunito"'; ctx.textAlign = 'center';
  for (let i = 0; i < 3; i++) { const k = (t * 0.45 + i / 3) % 1; ctx.fillStyle = `rgba(230,235,255,${a * Math.sin(Math.PI * k) * 0.9})`; ctx.font = `800 ${24 + k * 26}px "Nunito"`; ctx.fillText('z', x + k * 60 + Math.sin(k * 6) * 8, y - k * 120); }
  ctx.restore();
}

/* ======================= 0 · AÇILIŞ ======================= */
function sahne0(ctx, t) { mekanDisEv(ctx, t); }
function sahne0Yazi(ctx, t) {
  const a = ss(seg(t, 0.9, 2.1)) * (1 - ss(seg(t, 3.5, 4.4)));
  if (a <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255,200,130,0.8)'; ctx.shadowBlur = 30; ctx.fillStyle = '#fff3dd';
  ctx.font = 'italic 600 128px "Lora", serif'; ctx.fillText('İlk Evim', W / 2, 760 - 20 * ss(seg(t, 0.9, 2.4)));
  ctx.shadowBlur = 12; ctx.font = '600 38px "Lora", serif'; ctx.fillStyle = 'rgba(255,240,220,0.85)'; ctx.fillText('bir annenin hikâyesi', W / 2, 880 - 14 * ss(seg(t, 1.2, 2.6)));
  ctx.restore();
}

/* ======================= 1 · GEBELİK GECESİ (5.2–22.6) ======================= */
function sahne1(ctx, t) {
  mekanYatakOdasi(ctx, t, { saat: '03:12' });
  const s = 7;
  // --- Murat (yatıyor → doğrulur → çıkar) ---
  const kalk = ss(seg(t, 18.05, 18.75));
  const cik = ss(seg(t, 20.9, 22.2));
  const sars = t > 15.6 && t < 18.1 ? Math.sin(t * 18) * 0.025 : 0;
  const mRot = lerp(-1.28, 0.04, eo(kalk)) + sars + (t > 18.7 ? Math.sin((t - 18.7) * 6) * 0.03 * (1 - seg(t, 18.7, 20)) : 0);
  const mX = lerp(1235, 870, eo(kalk)) + cik * 420, mY = lerp(1235, 1262, kalk);
  const mIf = t < 18.05 ? IFADE.uyuyor : ifadeZaman(t, [[18.05, 'sasir'], [19.4, 'endise'], [20.4, 'sasir']]);
  ctx.save(); ctx.translate(mX, mY); ctx.rotate(mRot);
  const MO = 45, ms = 6.6;
  ciz(ctx, KADRO.M_GENC, 'MURAT', { x: 0, y: MO * ms, s: ms, otur: 1, oturY: MO, bacakYok: 1, golge: 0, ifade: mIf, yaw: kalk > 0.5 ? lerp(-0.35, 0.3, seg(t, 20.5, 21.0)) : 0,
    kirp: t < 18.05 ? 0 : kirpma('MURAT', t), nefes: t < 18 ? Math.sin(t * TAU / 4.5) * 1.5 : undefined, bakX: kalk > 0.5 ? (t < 20.5 ? -0.6 : 0.6) : 0,
    eller: kalk > 0.3 ? { sol: { x: -8 + salla(t, 7, 3) * (t > 19 && t < 20.5 ? 1 : 0), y: 6, tip: 'salla', onde: 1 }, sag: { x: 8, y: 6 + salla(t, 7.5, 3) * (t > 19 && t < 20.5 ? 1 : 0), tip: 'salla', onde: 1 } } : { sol: { x: 0, y: 30, gizle: 1 }, sag: { x: 0, y: 30, gizle: 1 } },
    egim: kalk < 0.5 ? 0.15 : 0 }, t);
  ctx.restore();
  yatakBattaniye(ctx, t, t < 18 ? Math.sin(t * TAU / 4.5) : 0, kalk);
  if (t < 18.1) zzz(ctx, 760, 1010, t, 1 - seg(t, 15.5, 16.2));
  // --- Zeynep (yatağın kenarında) ---
  const zIf = ifadeZaman(t, [[0, 'aci'], [9.9, 'endise'], [10.45, 'sasir', 0.15], [10.9, 'sefkat'], [13.9, 'endise'], [14.3, 'sanci', 0.15], [15.3, 'endise'], [16.6, 'sasir'], [18.3, 'endise']]);
  const okşa = t > 11.0 && t < 13.9 ? Math.sin((t - 11) * 3.2) * 3 : 0;
  const uzan = ss(seg(t, 15.3, 15.8)) * (1 - ss(seg(t, 18.4, 19.0)));
  const yawZ = lerp(t > 10.9 && t < 13.9 ? -0.05 : 0.08, 0.38, uzan);
  ciz(ctx, KADRO.Z_GEBE, 'ZEYNEP', { ...kalcadan(KADRO.Z_GEBE, 330, 1245, s, 44), ifade: zIf, karin: 1,
    tekme: darbe(t, 10.4, 0.45) + darbe(t, 12.4, 0.35) * 0.6, yaw: yawZ, bakX: uzan * 0.7, bakY: t > 10.9 && t < 13.9 ? 0.85 : 0, nod: t > 10.9 && t < 13.9 ? 0.25 : 0,
    egim: (t > 14.3 && t < 15.3 ? 0.06 : 0) + titrek(t, t > 14.3 && t < 15.4 ? 0.01 : 0) + uzan * 0.08,
    gozyasi: t > 14.2 ? 0.25 : 0.12,
    eller: { sol: { x: 12 + okşa, y: 33 + (t > 14.3 && t < 15.3 ? 2 : 0), tip: t > 14.3 && t < 15.3 ? 'yumruk' : 'acik', onde: 1 },
      sag: uzan > 0.01 ? { x: lerp(-2, 34, uzan) + (t > 15.9 ? salla(t, 16, 1.5) : 0), y: lerp(28, 6, uzan), tip: 'acik', onde: uzan > 0.4 ? 1 : 0, arka: uzan < 0.4 ? 1 : 0 } : { x: -2, y: 28, arka: 1 } } }, t);
  // gece ışığı: lamba (sol) + ay (pencere)
  geceIsigi(ctx, '#5b5fa0', 0.42, [[62, 1150, 520, '#ffb560', 0.42], [62, 1130, 150, '#ffd28a', 0.35]]);
  ayHuzmesi(ctx, 650, 340, 380, 520, 230, 1700, 0.1);
}

/* ======================= 2 · DOĞUM (22.6–38.0) ======================= */
function sahne2a(ctx, t) {
  mekanHastane(ctx, t, { nabizHiz: 2.4, nabiz: 128 + Math.sin(t * 2) * 6 });
  hastaneYatagi(ctx, true);
  const s = 6.4, T = KADRO.Z_HASTANE;
  const nefes = Math.sin((t - 22.6) * 4.2);
  const zIf = ifadeZaman(t, [[0, 'sanci'], [24.6, 'aci'], [25.6, 'sanci'], [26.5, 'aci'], [27.3, 'sanci']]);
  ciz(ctx, T, 'ZEYNEP', { ...kalcadan(T, 660, 1235, s, 45), bacakYok: 1, golge: 0, ifade: zIf, gozyasi: 0.45, egim: -0.06 + nefes * 0.02, nefes: nefes * 1.6, yaw: -0.15,
    kafaY: titrek(t, 0.25), eller: { sol: { x: -10, y: 27, tip: 'tut', onde: 1 }, sag: { x: 6, y: 34, tip: 'yumruk' } } }, t);
  hastaneYatagi(ctx, false);
  const H_ = KADRO.HEMSIRE;
  const hIf = ifadeZaman(t, [[0, 'endise'], [23.5, 'gulumse']]);
  ciz(ctx, H_, 'HEMSIRE', { x: 300, y: 1730, s: 6.6, yaw: 0.3, egim: 0.06, govdeEgim: 0.05, ifade: hIf, bakX: 0.6, bakY: 0.15,
    eller: { sag: { x: 17, y: 28, tip: 'tut', onde: 1 }, sol: { x: 3, y: 38 } } }, t);
  isikTopu(ctx, 210, 470, 600, '#fff2d0', 0.18);
}
function sahne2b(ctx, t) {
  mekanHastane(ctx, t, { nabizHiz: 1.3, nabiz: 92 });
  hastaneYatagi(ctx, true);
  const s = 6.4, T = KADRO.Z_HASTANE;
  const aglama = 1 - seg(t, 31.4, 32.6);
  const bebek = { gozAc: 0, agiz: aglama * (0.5 + 0.5 * Math.abs(Math.sin(t * 5))) };
  const zIf = ifadeZaman(t, [[0, 'mutluAgla'], [33.0, 'mutluAgla']]);
  const yak = t > 32.6 ? ss(seg(t, 33.2, 35)) : 0;
  ciz(ctx, T, 'ZEYNEP', { ...kalcadan(T, 660, 1235, s, 45), bacakYok: 1, golge: 0, ifade: zIf, gozyasi: 1, karin: 0.35, egim: 0.1 + yak * 0.08, bakY: 0.75, bakX: -0.2, nod: 0.2 + yak * 0.1, yaw: -0.1,
    eller: { sol: { x: 15, y: 27, tip: 'tut', onde: 1 }, sag: { x: -13, y: 20, tip: 'acik', onde: 1 } },
    onCiz: (c, J) => kundakCiz(c, -3, J.oY + 19, 1.08, { aci: -0.85, ...bebek }) }, t);
  hastaneYatagi(ctx, false);
  ciz(ctx, KADRO.HEMSIRE, 'HEMSIRE', { x: 290, y: 1730, s: 6.6, yaw: 0.25, egim: 0.08, ifade: ifadeZaman(t, [[0, 'mutlu'], [31.9, 'sefkat']]), bakX: 0.5, bakY: 0.2,
    eller: { sol: { x: 11, y: 28, tip: 'acik', onde: 1 }, sag: { x: -11, y: 28, tip: 'acik', onde: 1 } } }, t);
  isikTopu(ctx, 640, 900, 700, '#ffe8c0', 0.22 + yak * 0.12);
}

/* ======================= 3 · SAAT 02:00 (38.0–49.0) ======================= */
function omuzBattaniye(ctx, J, a, renk = '#a9c4e6') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  const p = new Path2D(), w = J.omz + 4, y0 = J.oY - 2 - (1 - a) * 12;
  p.moveTo(-w * 0.6, y0); p.quadraticCurveTo(0, y0 - 4, w * 0.6, y0); p.bezierCurveTo(w * 1.2, y0 + 3, w * 1.25, y0 + 20, w * 1.12, y0 + 32);
  p.lineTo(w * 0.7, y0 + 27); p.quadraticCurveTo(0, y0 + 20, -w * 0.7, y0 + 27); p.lineTo(-w * 1.12, y0 + 32); p.bezierCurveTo(-w * 1.25, y0 + 20, -w * 1.2, y0 + 3, -w * 0.6, y0); p.closePath();
  boya(ctx, p, renk, { r: koyu(renk, 0.2), dx: 2, dy: 0 }, KONTUR, J.L);
  ctx.save(); ctx.clip(p); desenCiz(ctx, p, 'yildiz' === 'x' ? null : 'nokta', 14, 'rgba(255,255,255,0.5)', -40, y0, 80, 50); ctx.restore();
  ctx.restore();
}
function sahne3(ctx, t) {
  mekanBebekOdasi(ctx, t, { koridorIsik: 0.35, mobilX: 380 });
  // Murat: kapıda → Zeynep'in arkasına gelir, yanına çömelir (Zeynep'ten önce çizilir: arkada)
  const yur = seg(t, 45.6, 46.7), mx = lerp(950, 655, sio(yur)), cok = ss(seg(t, 46.6, 47.2)) * 0.6;
  const mIf = ifadeZaman(t, [[0, 'uykulu'], [43.6, 'sefkat'], [47.3, 'gulumse']]);
  const tasiyor = t < 46.95;
  const JM = ciz(ctx, KADRO.M_GENC, 'MURAT', { x: mx, y: lerp(1580, 1550, yur), s: lerp(6.6, 6.2, yur), diz: cok, yuru: yur > 0 && yur < 1 ? 1 : 0, adim: (t - 45.6) * 7.5, yaw: -0.35, ifade: mIf, bakX: -0.6, bakY: 0.35 + cok * 0.3,
    eller: t < 45.6 ? { sol: { x: 3, y: 41 }, sag: t < 39.9 ? { x: -9, y: -11 + Math.sin(t * 9) * 0.8, tip: 'yumruk', onde: 1 } : { x: lerp(-9, -3, ss(seg(t, 39.9, 40.4))), y: lerp(-11, 41, ss(seg(t, 39.9, 40.4))), tip: 'acik' } } : tasiyor ? { sol: { x: 12, y: 22, tip: 'tut', onde: 1 }, sag: { x: -12, y: 22, tip: 'tut', onde: 1 } } : { sol: { x: lerp(12, 3, cok / 0.6), y: lerp(22, 27, cok / 0.6), tip: 'acik', onde: 1, dis: -1 }, sag: { x: -4, y: 36 } },
    onCiz: tasiyor && t > 45.2 ? (c, J) => { const p = new Path2D(); p.roundRect(-14, J.oY + 16, 28, 14, 4); boya(c, p, '#a9c4e6', { r: '#86a3c8', dx: 1.5, dy: 0 }, KONTUR, J.L); } : null, ondeAtla: 1 }, t);
  // Zeynep beşiğin arkasında diz çökmüş
  besikCiz(ctx, 380, 1400, 1.0, false);
  kundakCiz(ctx, 380, 1335, 2.3, { aci: -1.5, gozAc: 0, agiz: 0 });
  const T = KADRO.Z_GECE, s = 6.6;
  const ort = ss(seg(t, 46.9, 47.6));
  const zIf = ifadeZaman(t, [[0, 'sefkat'], [47.4, 'gulumse']]);
  ciz(ctx, T, 'ZEYNEP', { x: 480, y: 1585, s, diz: 1, ifade: zIf, bakY: 0.9, bakX: -0.35, nod: 0.25, yaw: -0.2, egim: -0.08 + ort * 0.12, egil: 0.4,
    eller: { sol: { x: -4, y: 40, tip: 'acik' }, sag: { x: -8, y: 38, tip: 'acik', onde: 1 } },
    sonCiz: (c, J) => omuzBattaniye(c, J, ort) }, t);
  JM.ondeCiz();
  besikCiz(ctx, 380, 1400, 1.0, true);
  ayiCiz(ctx, 790, 1660, 2.6, { aci: 0.15 });
  geceIsigi(ctx, '#4a4f96', 0.38, [[720, 600, 300, '#ffd28a', 0.35], [950, 800, 420, '#ffc070', 0.16]]);
  ayHuzmesi(ctx, 90, 330, 160, 600, 280, 1650, 0.13);
}

/* ======================= 4 · İLK KELİME (49.0–63.0) ======================= */
function sahne4(ctx, t) {
  mekanMutfak(ctx, t);
  ctx.save(); ctx.translate(0, -100); mamaSandalyesi(ctx, false); ctx.restore();
  // Elif (1,5 yaş) mama sandalyesinde
  const E = KADRO.E_BEBEK, es = 6.8;
  const uzan = ss(seg(t, 54.2, 54.8)) * (1 - ss(seg(t, 60.5, 61.5)));
  const zipla = uzan * Math.abs(Math.sin(t * 6)) * 2;
  const eIf = ifadeZaman(t, [[0, 'notr'], [50.2, 'hayran'], [52.6, 'gulumse'], [54.2, 'kikir'], [57.2, 'mutlu'], [58.2, 'gulumse'], [61.2, 'kikir']]);
  const acAgiz = darbe(t, 51.4, 1.2) * 0.4;
  ciz(ctx, E, 'ELIF', { ...kalcadan(E, 300, 1065 - zipla, es, 14), bacakYok: 1, golge: 0, ifade: { ...eIf, agizAc: Math.max(eIf.agizAc, acAgiz) }, yaw: 0.25, bakX: 0.7, bakY: -0.3,
    eller: uzan > 0.05 ? { sol: { x: lerp(-2, -6, uzan), y: lerp(14, -6, uzan) + salla(t, 9, 2), tip: 'salla' }, sag: { x: lerp(2, 12, uzan), y: lerp(14, -10, uzan) + salla(t + 1, 9, 2), tip: 'salla', onde: 1 } } : { sol: { x: 4, y: 14 }, sag: { x: -4, y: 14 } } }, t);
  ctx.save(); ctx.translate(0, -100); mamaSandalyesi(ctx, true); ctx.restore();
  ayiCiz(ctx, 190, 1050, 1.6, { aci: -0.2 });
  // Zeynep masada
  const Z = KADRO.Z_MUTFAK, zs = 6.8;
  const besle = ss(seg(t, 50.2, 51.0)) * (1 - ss(seg(t, 53.4, 54.2))) + ss(seg(t, 54.2, 54.9)) * 0.85 * (1 - ss(seg(t, 57.1, 57.6)));
  const ufle = darbe(t, 49.4, 0.9);
  const dusur = t > 57.2;
  const zIf = ifadeZaman(t, [[0, 'endise'], [54.3, 'sasir'], [55.6, 'hayran'], [57.3, 'mutluAgla']]);
  const elAgiz = ss(seg(t, 57.4, 57.9)) * (1 - ss(seg(t, 59.4, 60.2)));
  const goz = seg(t, 55.5, 57.5) * 0.4 + ss(seg(t, 57.3, 58.2)) * 0.6;
  let kasikEl = null;
  ciz(ctx, Z, 'ZEYNEP', { ...kalcadan(Z, 600, 1330, zs, 44), bacakYok: 1, golge: 0, ifade: { ...zIf, agizAc: Math.max(zIf.agizAc, ufle * 0.3) }, gozyasi: goz,
    govdeEgim: -0.25 * besle - 0.03, yaw: -0.3, bakX: -0.7, bakY: 0.15, egim: -0.05 - besle * 0.05 + elAgiz * 0.08,
    eller: { sol: elAgiz > 0.05 ? { x: lerp(6, 11, elAgiz), y: lerp(20, -3, elAgiz), tip: 'yumruk', onde: 1 } : { x: lerp(8, -14, besle) + (t > 50.6 && t < 53.6 ? Math.sin(t * 2.5) * 2.5 : 0), y: lerp(4 - ufle * 2, -27, besle), tip: 'tut', onde: 1 },
      sag: { x: -6, y: 32, tip: 'tut' } },
    elNesne: (c, el, ang, tar) => { if (tar < 0 && !dusur && elAgiz < 0.05) { kasikCiz(c, el[0], el[1], ang - Math.PI / 2 + 0.3, 1.0, t < 57); } } }, t);
  masaCiz(ctx);
  kaseCiz(ctx, 780, 1150, 1.25, t, 1);
  if (dusur) { const k = eo(seg(t, 57.2, 57.5)); kasikCiz(ctx, lerp(360, 430, k), lerp(925, 1035, k), lerp(0.5, 1.7, k), 6.8, false); }
  geceIsigi(ctx, '#e09a72', 0.12, [[110, 820, 520, '#ffbf70', 0.32], [780, 1000, 300, '#fff0d0', 0.1]]);
}

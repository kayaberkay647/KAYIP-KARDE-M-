/* MERDİVENDEKİ YAĞ — çekim katmanı
   Karakterlerin dünya durumu (sahneler.js) + mekân + kamera → kare. */
'use strict';

// ---- dudak senkronu (1_diyalog_uret.py çıktısı; iç seste dudak oynamaz) ----
function agizDurum(kim, t) {
  const D = window.DIYALOG || [];
  for (const r of D) {
    if (r.kim !== kim || !r.acik) continue;
    const i = Math.floor((t - r.t) * FPS);
    if (i >= 0 && i < r.acik.length) {
      const f = (t - r.t) * FPS - i;
      const a = lerp(r.acik[i], r.acik[Math.min(i + 1, r.acik.length - 1)], f) / 99;
      return { acik: a, sekil: r.agiz[i] };
    }
  }
  return { acik: 0, sekil: 'X' };
}

// ---- göz kırpma ----
const KIRPMA = {};
function kirpmaZamanlari(ad) {
  if (KIRPMA[ad]) return KIRPMA[ad];
  const r = rng(ad.length * 101 + ad.charCodeAt(0) * 7 + ad.charCodeAt(1)), out = [];
  let t = 0.6 + r() * 1.5;
  while (t < 400) { out.push(t); if (r() < 0.12) out.push(t + 0.32); t += 2.4 + r() * 2.8; }
  return (KIRPMA[ad] = out);
}
function kirpma(ad, t, ekstra = []) {
  let v = 0;
  for (const b of kirpmaZamanlari(ad).concat(ekstra)) {
    const d = t - b; if (d < -0.01 || d > 0.25) continue;
    v = Math.max(v, d < 0.07 ? d / 0.07 : d < 0.11 ? 1 : 1 - (d - 0.11) / 0.12);
  }
  return clamp(v);
}

// ---- dünya yönü → rig açıları ----
function rigAcilari(K, yon, basYon) {
  const gy = norm(Math.PI - (yon - K.yaw));
  const ky = norm(Math.PI - (yon + (basYon || 0) - K.yaw));
  return [gy, ky];
}
function yonuHedefe(x, z, hx, hz) { return Math.atan2(hx - x, hz - z); }
// Kameraya bakan yön (karakterin konumundan kameraya)
function kameraya(K, x, z, sap = 0) { return Math.atan2(K.x - x, K.z - z) + sap; }

function rigDurum(K, D, t, z2) {
  const T = TASARIM[D.ad];
  const p = K.yerles(D.x, D.y || 0, D.z);
  const [gy, ky] = rigAcilari(K, D.yon, D.bas);
  const sd = D.ad.length + D.ad.charCodeAt(0) % 7;
  const nef = (D.nefesGenlik ?? 1) * Math.sin(t * TAU / (D.nefesHiz || 3.6) + sd);
  const ifade = typeof D.ifade === 'string' ? IFADE[D.ifade] : (D.ifade || IFADE.notr);
  const mikro = D.mikro ?? 1;
  return {
    T, d: {
      x: p.x, y: p.y, s: p.s / 100, zoom: z2 || 1, t,
      govdeYaw: gy, yaw: ky,
      egim: (D.egim || 0) + 0.025 * mikro * gur2(t * 0.35, sd),
      nod: (D.nod || 0) + 0.05 * mikro * gur2(t * 0.3, sd + 5),
      otur: D.otur || 0, oturY: D.oturY, yuru: D.yuru || 0, faz: D.faz || 0, adimX: D.adimX || 0,
      nefes: nef, eller: D.eller, ifade,
      bakX: (D.bakX || 0) + 0.04 * mikro * gur(t * 0.8, sd + 2), bakY: D.bakY || 0,
      kirp: Math.max(kirpma(D.ad, t, D.kirpEk || []), D.kirpZorla || 0),
      agiz: D.agizKapali ? { acik: 0, sekil: 'X' } : agizDurum(D.ad, t),
      isik: D.isik || { dx: 0.9, dy: 0.45 },
      sacSal: (D.sacSal || 0) + 0.25 * gur(t * 0.7, sd + 8) * (D.yuru ? 1.5 : 0.5),
      golgeAlfa: D.golgeAlfa ?? 0.2, kafaX: D.kafaX || 0, kafaY: D.kafaY || 0, govdeEgim: D.govdeEgim || 0,
      yorgan: D.yorgan, yorganG: D.yorganG, gozyasi: D.gozyasi || 0, yasAkis: D.yasAkis, kizar: D.kizar || 0, oneEgil: D.oneEgil || 0, etekSal: D.etekSal || 0,
    }, derinlik: p.d
  };
}

// Yüzün temel ekran koordinatı (kamera hedeflemek için)
function yuzKonum(K, D) {
  const T = TASARIM[D.ad];
  const p = K.yerles(D.x, D.y || 0, D.z);
  const ot = D.otur || 0, oy = D.oturY ?? T.oturmaY;
  const dy = -(T.boy - 1.2 * T.R) + ot * (T.kalcaY - oy) + ot * 1.5 + (D.oneEgil || 0);
  return { x: p.x, y: p.y + dy * p.s / 100, s: p.s / 100 };
}

const _silT = {};
function karakterCizEk(ctx, T, d, D) {
  const alfa = D.alfa ?? 1;
  if (alfa <= 0) return;
  ctx.save();
  if (D.kirpYol) D.kirpYol(ctx);
  if (alfa >= 1) { if (D.yatan) yatanCiz(ctx, T, d); else karakterCiz(ctx, T, d); ctx.restore(); return; }
  const cw = ctx.canvas.width, ch = ctx.canvas.height, an = cw + 'x' + ch;
  if (!_silT[an]) _silT[an] = tuval(cw, ch);
  const g = _silT[an].getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch);
  g.setTransform(ctx.getTransform());
  if (D.yatan) yatanCiz(g, T, d); else karakterCiz(g, T, d);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alfa; ctx.drawImage(_silT[an], 0, 0); ctx.restore();
}

/* ---- katmanlı çizim (alan derinliği isteğe bağlı) ---- */
let _arka = null;
function arkaTuval(w, h) { if (!_arka || _arka.width !== w || _arka.height !== h) _arka = tuval(w, h); return _arka; }
function katmanli(ctx, o, cizArka, ogeler, cizOn) {
  const k2 = o.k2 || { x: W / 2, y: H / 2, z: 1 };
  const bl = o.blur || 0;
  ogeler.sort((a, b) => b.d - a.d);
  if (bl > 0.3) {
    const cw = ctx.canvas.width, ch = ctx.canvas.height;
    const A = arkaTuval(cw, ch), g = A.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch);
    g.setTransform(ctx.getTransform()); g.save(); kamera2B(g, k2);
    cizArka(g);
    const esik = (o.odakD ?? 0) + 0.3;
    for (const it of ogeler) if (it.d > esik && it.d > 0.05) it.f(g);
    g.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${bl}px)`; ctx.drawImage(A, 0, 0); ctx.filter = 'none'; ctx.restore();
    ctx.save(); kamera2B(ctx, k2);
    for (const it of ogeler) if (!(it.d > esik) && it.d > 0.05) it.f(ctx);
  } else {
    ctx.save(); kamera2B(ctx, k2);
    cizArka(ctx);
    for (const it of ogeler) if (it.d > 0.05) it.f(ctx);
  }
  if (cizOn) cizOn(ctx);
  ctx.restore();
}
function karakterOgeleri(K, t, o, mekan, ogeler) {
  const k2 = o.k2 || { z: 1 };
  for (const D of (o.karakterler || [])) {
    if (!D || D.mekan !== mekan || (D.alfa ?? 1) <= 0) continue;
    const R = rigDurum(K, D, t, k2.z);
    ogeler.push({ d: R.derinlik + (D.derinlikEk || 0), f: g => karakterCizEk(g, R.T, R.d, D) });
  }
}
// Gece/gündüz ışık katmanı (ekran uzayında)
function isikKatmani(ctx, o) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (o.gece) {
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = o.geceRenk || 'rgba(92,98,150,0.78)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    if (o.isiklar) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); kamera2B(ctx, o.k2 || { x: W / 2, y: H / 2, z: 1 }); o.isiklar(ctx); ctx.restore(); }
  } else if (o.sabah) {
    ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,230,180,0.35)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}

/* ---- mekân çekimleri ---- */
// Holde katman sırası: kabuk → merdiven → (merdivendeki / sahanlıktaki kişiler) → korkuluk → (öndeki kişiler, avize)
function korkulukArkasi(D) {
  const y = D.y || 0;
  if (y > HOL.kat - 0.15) return D.z > SAH.za - 0.02;
  if (y > 0.05) return D.z > MRD.za - 0.06;
  return D.z > MRD.za + 0.02;
}
function holCek(ctx, K, t, o) {
  const k2 = o.k2 || { x: W / 2, y: H / 2, z: 1 };
  const lw = lwOlc(k2.z);
  const arka = [], on = [];
  for (const D of (o.karakterler || [])) {
    if (!D || D.mekan !== 'hol' || (D.alfa ?? 1) <= 0) continue;
    const R = rigDurum(K, D, t, k2.z);
    (korkulukArkasi(D) ? arka : on).push({ d: R.derinlik + (D.derinlikEk || 0), f: g => karakterCizEk(g, R.T, R.d, D) });
  }
  on.push({ d: K.derinlik(0.1, 4.6, 2.4), f: g => avize(g, K, t, lw, !o.gunduz) });
  if (o.kova) arka.push({ d: K.derinlik(o.kova[0], 0.5, o.kova[1]) + 0.05, f: g => kovaCiz(g, K, lw, o.kova[0], o.kova[1]) });
  arka.sort((a, b) => b.d - a.d); on.sort((a, b) => b.d - a.d);
  const ogeler = [{ d: 1e6, f: g => merdivenCiz(g, K, t, lw, o) }, ...arka.map((a, i) => ({ d: 1e5 - i, f: a.f })), { d: 1e4, f: g => korkulukCiz(g, K, lw) }, ...on.map((a, i) => ({ d: 1e3 - i, f: a.f }))];
  if (o.blur) { // alan derinliği için gerçek derinlikleri geri ver
    ogeler[0].d = K.derinlik(0, 1.2, MRD.zb); ogeler[arka.length + 1].d = K.derinlik(0, 1.4, MRD.za);
    arka.forEach((a, i) => ogeler[i + 1].d = a.d); on.forEach((a, i) => ogeler[arka.length + 2 + i].d = a.d);
  }
  katmanli(ctx, o, g => holKabuk(g, K, t, lw, o), ogeler, g => { if (o.ekCiz) o.ekCiz(g, lw); });
  isikKatmani(ctx, { gece: !o.gunduz, sabah: o.gunduz, geceRenk: o.geceRenk, k2, isiklar: g => { avizeIsik(g, K, o.avize ?? 1); aplikIsik(g, K, HOL.x1 - 0.18, 4.15, 4.75, 0.45); aplikIsik(g, K, HOL.x0 + 0.18, 1.9, 2.75, 0.8); if ((o.ustKapiAci || 0) > 0.01) { const m = K.yerles(2.08, 4.0, 5.3); isikTopu(g, m.x, m.y, m.s * 1.6, '#ffc880', 0.35 * Math.min(1, o.ustKapiAci * 4)); } } });
}
function yatakCek(ctx, K, t, o) {
  const k2 = o.k2 || { x: W / 2, y: H / 2, z: 1 };
  const lw = lwOlc(k2.z);
  const ogeler = [];
  ogeler.push({ d: K.derinlik(-1.2, 0.4, 3.3), f: g => yatakCiz(g, K, t, lw, o) });
  karakterOgeleri(K, t, o, 'yatak', ogeler);
  const yanik = o.lambaYanik ?? 1;
  katmanli(ctx, o, g => yatakOdasi(g, K, t, lw, o), ogeler, g => { if (o.ekCiz) o.ekCiz(g, lw); });
  isikKatmani(ctx, { gece: true, k2, geceRenk: `rgba(${Math.round(lerp(70, 105, yanik))},${Math.round(lerp(80, 108, yanik))},${Math.round(lerp(140, 150, yanik))},${lerp(0.84, 0.72, yanik)})`, isiklar: g => {
    const m = K.yerles(-1.9, 1.42, YAT.z1 - 0.16);
    if (m.d > 0.2 && yanik > 0) { isikTopu(g, m.x, m.y, m.s * 2.6, '#ffb860', 0.32 * yanik); isikTopu(g, m.x, m.y, m.s * 0.5, '#fff0c8', 0.4 * yanik); }
    const a = K.yerles(1.05, 1.6, YAT.z1 - 0.2); if (a.d > 0.2) isikTopu(g, a.x, a.y, a.s * 1.8, '#9fb4ff', 0.16);
  } });
}
function yemekCek(ctx, K, t, o) {
  const k2 = o.k2 || { x: W / 2, y: H / 2, z: 1 };
  const lw = lwOlc(k2.z);
  const ogeler = [];
  ogeler.push({ d: K.derinlik(0, 0.6, (MASA.za + MASA.zb) / 2), f: g => masaCiz(g, K, t, lw, o) });
  for (const s of (o.sandalyeler || [])) ogeler.push({ d: K.derinlik(s[0], 0.75, s[1] + s[2] * 0.22), f: g => sandalyeCiz(g, K, lw, s[0], s[1], s[2], s[3]) });
  karakterOgeleri(K, t, o, 'yemek', ogeler);
  katmanli(ctx, o, g => yemekOdasi(g, K, t, lw, o), ogeler, g => {
    // pencereden giren sabah ışığı
    const a = K.yerles(1.2, 1.7, YEM.z1); if (a.d > 0.2) isikTopu(g, a.x, a.y, a.s * 2.6, '#fff1cf', 0.22);
    if (o.ekCiz) o.ekCiz(g, lw);
  });
  isikKatmani(ctx, { sabah: true });
}

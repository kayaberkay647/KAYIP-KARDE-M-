/* MİLYONLUK SORU — 1. Bölüm: DİREKSİYON BENDE
   Karakter zaman çizelgeleri (ifade, el pozu, bakış, ter, gözyaşı) + 40 çekimlik CEKIMLER listesi.
   Tüm zamanlar saniye; ses kurgusu (2_ses_mix.py) aynı anahtar anları kullanır. */
'use strict';

/* ================= yardımcılar ================= */
function agizDurum(kim, t) {
  const D = window.DIYALOG || [];
  for (const r of D) {
    if (r.kim !== kim) continue;
    const i = Math.floor((t - r.t) * FPS);
    if (i >= 0 && i < r.acik.length) {
      const f = (t - r.t) * FPS - i;
      return { acik: lerp(r.acik[i], r.acik[Math.min(i + 1, r.acik.length - 1)], f) / 99, sekil: r.agiz[i] };
    }
  }
  return { acik: 0, sekil: 'X' };
}
function konusma(kim, t) { // son 0.3 sn içinde konuşuyor mu (yumuşak)
  let v = 0; for (let k = 0; k < 4; k++) v = Math.max(v, agizDurum(kim, t - k * 0.08).acik); return clamp(v * 2.5);
}
const KIRPMA = {};
function kirpma(ad, t, ekstra = []) {
  if (!KIRPMA[ad]) { const r = rng(ad.length * 101 + ad.charCodeAt(0) * 7), out = []; let x = 0.5 + r() * 1.2; while (x < SURE + 5) { out.push(x); if (r() < 0.15) out.push(x + 0.3); x += 2.3 + r() * 2.8; } KIRPMA[ad] = out; }
  let v = 0;
  for (const b of KIRPMA[ad].concat(ekstra)) { const d = t - b; if (d < -0.01 || d > 0.25) continue; v = Math.max(v, d < 0.07 ? d / 0.07 : d < 0.11 ? 1 : 1 - (d - 0.11) / 0.12); }
  return clamp(v);
}
function ifadeZaman(t, keys, gecis = 0.45) {
  if (t <= keys[0][0]) return IFADE[keys[0][1]];
  let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  const cur = keys[i], prev = i > 0 ? keys[i - 1] : cur;
  return ifadeKaris(prev[1], cur[1], ss(clamp((t - cur[0]) / (cur[2] || gecis))));
}
// Sayısal anahtar dizisinden değer (adım geçişli)
function deger(t, keys, gecis = 0.4) {
  if (t <= keys[0][0]) return keys[0][1];
  let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  const cur = keys[i], prev = i > 0 ? keys[i - 1] : cur;
  return lerp(prev[1], cur[1], ss(clamp((t - cur[0]) / (cur[2] || gecis))));
}
// Gerilim ışığı: 0 sıcak altın, 1 karanlık mavi + tek spot
function G(t) { if (t < 5.6) return 1; if (t < 6.2) return 1 - seg(t, 5.6, 6.2); if (t < 66.8) return 0; return ss(seg(t, 66.8, 67.6)); }
function isikYon(g) { return { dx: lerp(0.9, 0.35, g), dy: lerp(0.45, 0.95, g) }; }
function kafaYuk(T, otur) { const kafa = T.boy - 1.2 * T.R - T.omuzY; return otur ? T.oturmaY + T.omuzY - T.kalcaY - 1.5 + kafa : T.boy - 1.2 * T.R; }
function omuzYuk(T, otur) { return kafaYuk(T, otur) - (T.boy - 1.2 * T.R - T.omuzY); }
function drift(t, tohum, a) { return [gur2(t * 0.35, tohum) * a, gur2(t * 0.3, tohum + 7) * a]; }

/* ---------- el pozları: anahtar kareler arasında yumuşak geçiş ---------- */
function dirsekBul(T, tar, x, y) { const sx = tar * (T.omuz - 3.4), r = ik(sx, 4.8, x, y, T.kolUst, T.kolAlt, tar); return r.dirsek; }
function pozCoz(p, t) { return typeof p === 'function' ? p(t) : p; }
function pozKaris(T, tar, a, b, k) {
  const o = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), tip: k < 0.5 ? a.tip : b.tip, on: k < 0.3 ? a.on : b.on };
  if (a.dirsekXY || b.dirsekXY) {
    const da = a.dirsekXY || dirsekBul(T, tar, a.x, a.y), db = b.dirsekXY || dirsekBul(T, tar, b.x, b.y);
    o.dirsekXY = [lerp(da[0], db[0], k), lerp(da[1], db[1], k)];
  }
  return o;
}
function elZaman(T, tar, t, keys, gecis = 0.35) {
  let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  const cur = keys[i], prev = i > 0 ? keys[i - 1] : cur;
  const k = sio(clamp((t - cur[0]) / (cur[2] || gecis)));
  if (k >= 1 || prev === cur) return pozCoz(cur[1], t);
  return pozKaris(T, tar, pozCoz(prev[1], t), pozCoz(cur[1], t), k);
}
// hazır pozlar (x, y: omuz ortasına göre cm)
const P = {
  sarkik: (tar, T) => ({ x: tar * (T.omuz + 0.5), y: 61, tip: 'acik' }),
  masa: tar => ({ x: tar * 13, y: 19, tip: 'acik', on: true, dirsekXY: [tar * 24, 27] }),
  masaYumruk: tar => ({ x: tar * 12, y: 19, tip: 'yumruk', on: true, dirsekXY: [tar * 24, 27] }),
  acikKol: tar => ({ x: tar * 45, y: 20, tip: 'acik' }),
  avuc: tar => ({ x: tar * 27, y: 6, tip: 'acik', on: true }),
  kalp: { x: 7, y: 15, tip: 'acik', on: true, dirsekXY: [23, 27] },
  cene: { x: -3, y: 2, tip: 'yumruk', on: true, dirsekXY: [-17, 26] },
  biyik: { x: -7, y: 1, tip: 'isaret', on: true, dirsekXY: [-21, 25] },
  gozlukTut: { x: 9, y: -24, tip: 'tut', on: true, dirsekXY: [24, 14] },
  kafaEl: tar => ({ x: tar * 12, y: -16, tip: 'acik', on: true, dirsekXY: [tar * 17, 22] }),
  agizKapa: { x: 0, y: -8, tip: 'acik', on: true, dirsekXY: [-12, 20] },
  kenet: tar => ({ x: tar * 3, y: -3, tip: 'yumruk', on: true, dirsekXY: [tar * 14, 22] }),
};

/* ================= TARIK ================= */
const TARIK_IFADE = [[0, 'sicak'], [16.9, 'gulme', 0.3], [19.2, 'sicak'], [29.9, 'gulme', 0.25], [31.1, 'sicak'], [34, 'duygulu', 0.8], [39.5, 'sicak'], [42.6, 'gizemli'],
  [47.9, 'mutlu'], [53.5, 'coskulu', 0.2], [55, 'mutlu'], [66.8, 'ciddi', 0.8], [73.5, 'gizemli'], [78.5, 'rahat'], [82.5, 'gizemli'], [87.9, 'sicak'], [90, 'gizemli'],
  [100.3, 'sicak', 0.6], [105.4, 'gizemli'], [120.2, 'ciddi'], [123.6, 'gizemli'], [128.6, 'ciddi', 0.6], [136, 'gizemli', 1.2]];
function durumTarik(t) {
  const T = TASARIM.TARIK, g = G(t);
  const ayakta = t < 20;
  const alkis = t2 => ({ x: -(3 + 5 * Math.abs(Math.sin(t2 * 9))), y: 20, tip: 'acik', on: true });
  const alkisR = t2 => ({ x: 3 + 5 * Math.abs(Math.sin(t2 * 9)), y: 20, tip: 'acik', on: true });
  const sol = elZaman(T, -1, t, [
    [0, P.sarkik(-1, T)], [8.3, P.acikKol(-1), 0.6], [11.4, P.sarkik(-1, T), 0.5], [15.9, alkis, 0.3], [18.6, P.sarkik(-1, T), 0.4],
    [20, P.masa(-1)], [87.9, P.avuc(-1), 0.4], [89.8, P.masa(-1), 0.5],
  ]);
  const sag = elZaman(T, 1, t, [
    [0, P.sarkik(1, T)], [8.3, P.acikKol(1), 0.6], [11.4, P.sarkik(1, T), 0.5], [14.3, { x: 47, y: 2, tip: 'isaret' }, 0.35], [15.9, alkisR, 0.3], [18.6, P.sarkik(1, T), 0.4],
    [20, P.masa(1)], [31.3, P.avuc(1), 0.4], [33.4, P.masa(1), 0.5],
    [53.55, { x: 34, y: 2, tip: 'acik', on: true }, 0.2], [55, P.masa(1)],
    [68.6, P.gozlukTut, 0.45], [69.8, P.masa(1), 0.5],
    [100.4, P.kalp, 0.45], [102.9, P.avuc(1), 0.5], [104.9, P.masa(1), 0.5],
    [122.6, { x: 14, y: 14, tip: 'isaret', on: true, dirsekXY: [24, 27] }, 0.4], [123.2, { x: 14, y: 20, tip: 'isaret', on: true, dirsekXY: [24, 28] }, 0.12], [124.2, P.masa(1), 0.5],
    [130.0, P.gozlukTut, 0.55], [130.9, { x: 9, y: -20, tip: 'gozluk', on: true, dirsekXY: [24, 16] }, 0.15], [131.2, { x: 12, y: 16, tip: 'gozluk', on: true, dirsekXY: [24, 27] }, 0.7],
  ]);
  const konus = konusma('TARIK', t);
  return {
    t, ifade: ifadeZaman(t, TARIK_IFADE), kirp: kirpma('TARIK', t), agiz: agizDurum('TARIK', t),
    otur: ayakta ? 0 : 1, nefes: 0.5 + 0.5 * Math.sin(t * 1.5), isik: isikYon(g),
    eller: { sol, sag }, gozluk: t < 130.9 ? 1 : 0,
    nod: gur(t * 2.6, 3) * 0.35 * konus + (t > 53.5 && t < 54.2 ? 0.4 * Math.sin(seg(t, 53.5, 54.2) * Math.PI) : 0),
    egim: gur(t * 0.9, 5) * 0.03 + konus * gur(t * 1.7, 9) * 0.03 + (t > 100.3 && t < 105 ? 0.05 : 0),
    bakY: t > 42.6 && t < 45 ? 0.35 : 0,
  };
}

/* ================= HASAN ================= */
const HASAN_IFADE = [[0, 'coskulu'], [17.3, 'sasirmis', 0.12], [17.85, 'gulme', 0.25], [19.3, 'mutlu'], [23.6, 'zoraki', 0.4], [27.8, 'gulme', 0.3], [31.0, 'rahat'],
  [33.7, 'duygulu', 0.8], [39.2, 'mutlu', 0.5], [42.6, 'merakli'], [47.9, 'gulme', 0.3], [51.5, 'coskulu'], [66.8, 'mutlu'], [68.5, 'gergin', 1.2],
  [75.6, 'sasirmis', 0.3], [77.0, 'zoraki'], [82.3, 'gergin'], [87.9, 'umutlu', 0.4], [90, 'coskulu', 0.3], [94.2, 'endiseli', 0.3], [96.5, 'panik', 0.6],
  [100, 'endiseli'], [102.5, 'duygulu', 0.8], [105.4, 'dalgin', 0.8], [114.8, 'umutlu', 0.5], [117.8, 'coskulu', 0.3], [120, 'umutlu'], [123.5, 'gergin', 0.25],
  [124.5, 'panik', 0.6], [127.4, 'endiseli'], [135.8, 'panik'], [138.2, 'endiseli']];
// Hasan'ın girişi (geniş planda ekran x'i, y=1610 zemin): yürü → sendele → toparlan → el salla
const HASAN_GIRIS = [[15.4, 1160], [17.3, 905], [17.85, 885], [18.6, 770]];
function hasanYurume(t) {
  if (t < 15.4 || t > 18.6) return 0;
  return (t < 17.3 ? clamp((t - 15.4) / 0.2) * clamp((17.3 - t) / 0.12) : 0) + (t > 17.85 ? clamp((t - 17.85) / 0.15) * clamp((18.6 - t) / 0.25) : 0);
}
function durumHasan(t) {
  const T = TASARIM.HASAN, g = G(t);
  const ayakta = t < 21.2;
  const titre = (a) => t2 => ({ x: a.x + Math.sin(t2 * 23) * 1.2, y: a.y + Math.cos(t2 * 19) * 1, tip: a.tip, on: a.on });
  const salla = t2 => ({ x: 30 + Math.sin(t2 * 11) * 6, y: -34, tip: 'acik' });
  const biyikOksa = t2 => ({ ...P.biyik, x: P.biyik.x + Math.sin(t2 * 4.5) * 2.2, y: P.biyik.y + Math.sin(t2 * 9) * 0.4 });
  const yumrukSalla = t2 => ({ x: 24, y: -34 + Math.sin(t2 * 12) * 3, tip: 'yumruk' });
  const sol = elZaman(T, -1, t, [
    [0, P.sarkik(-1, T)], [17.3, { x: -40, y: 6, tip: 'acik' }, 0.12], [17.9, P.sarkik(-1, T), 0.4],
    [21.0, P.masa(-1), 0.5],
    [24.6, titre({ x: -22, y: 9, tip: 'acik', on: true }), 0.4], [29.8, P.masa(-1), 0.5],
    [43.0, P.cene, 0.5], [47.2, P.masa(-1), 0.4], [48.6, P.avuc(-1), 0.4], [52.0, P.masa(-1), 0.4],
    [78.1, P.avuc(-1), 0.4], [81.8, P.masa(-1), 0.4],
    [82.6, biyikOksa, 0.5], [87.4, P.masa(-1), 0.5],
    [90.3, { x: -30, y: -28, tip: 'isaret' }, 0.35], [93.8, P.masa(-1), 0.5],
    [97.8, P.kafaEl(-1), 0.35], [99.7, P.masa(-1), 0.4],
    [115.2, { x: -24, y: -22, tip: 'say1', on: true, dirsekXY: [-26, 18] }, 0.4], [116.6, { x: -24, y: -22, tip: 'say2', on: true, dirsekXY: [-26, 18] }, 0.1],
    [117.7, { x: -24, y: -22, tip: 'say3', on: true, dirsekXY: [-26, 18] }, 0.1], [118.4, P.masa(-1), 0.4],
    [124.2, titre(P.agizKapa), 0.4], [126.0, P.masa(-1), 0.6],
  ]);
  const sag = elZaman(T, 1, t, [
    [0, P.sarkik(1, T)], [17.3, { x: 36, y: -6, tip: 'acik' }, 0.12], [17.9, P.sarkik(1, T), 0.4], [18.6, salla, 0.3], [19.9, P.sarkik(1, T), 0.3],
    [21.0, P.masa(1), 0.5],
    [24.6, titre({ x: 22, y: 9, tip: 'acik', on: true }), 0.4], [29.8, P.masa(1), 0.5],
    [34.6, P.kalp, 0.6], [38.8, P.masa(1), 0.5],
    [48.6, P.avuc(1), 0.4], [52.5, { x: 26, y: -6, tip: 'isaret' }, 0.25], [53.5, P.masa(1), 0.5],
    [56.7, { x: 26, y: -6, tip: 'isaret' }, 0.2], [57.6, P.masa(1), 0.4],
    [60.2, { x: 26, y: -6, tip: 'isaret' }, 0.2], [61.0, P.masa(1), 0.4],
    [63.0, P.masaYumruk(1), 0.3], [64.45, { x: 18, y: -6, tip: 'yumruk', on: true, dirsekXY: [26, 18] }, 0.2], [64.7, P.masaYumruk(1), 0.08], [65.2, yumrukSalla, 0.3], [66.6, P.masa(1), 0.4],
    [78.1, P.avuc(1), 0.4], [81.8, P.masa(1), 0.4],
    [97.8, P.kafaEl(1), 0.35], [99.7, P.masa(1), 0.4],
    [118.4, { x: 26, y: -6, tip: 'isaret' }, 0.25], [119.9, P.masa(1), 0.4],
    [137.0, P.kalp, 0.35],
  ]);
  const konus = konusma('HASAN', t);
  // yürüme / sendeleme
  const yu = hasanYurume(t);
  const sendele = t > 17.3 && t < 18.1 ? Math.sin(seg(t, 17.3, 18.1) * Math.PI) : 0;
  const otur = ayakta ? (t > 20.3 ? ss(seg(t, 20.3, 21.2)) : 0) : 1;
  const panik = t > 124 ? 1 : t > 94.2 && t < 100 ? 0.6 : 0;
  return {
    t, ifade: ifadeZaman(t, HASAN_IFADE), kirp: kirpma('HASAN', t, t > 75.6 && t < 76.2 ? [75.7] : []), agiz: agizDurum('HASAN', t),
    otur, yuru: yu, faz: (t - 15.4) * TAU * 0.95, adimX: 10,
    nefes: 0.5 + 0.5 * Math.sin(t * (1.6 + panik * 2.2)), isik: isikYon(g),
    eller: { sol, sag },
    cokme: sendele * 1.8 + (t > 124 && t < 127.4 ? 0.6 : 0), govdeEgim: -sendele * 0.7, kafaY: sendele * 2,
    nod: gur(t * 2.8, 11) * 0.38 * konus + (t > 64.6 && t < 65.2 ? 0.5 * Math.sin(seg(t, 64.6, 65.2) * Math.PI) : 0),
    egim: gur(t * 0.8, 13) * 0.035 + konus * gur(t * 1.9, 17) * 0.04 - sendele * 0.12 + (t > 105.4 && t < 108.6 ? -0.07 : 0),
    ter: t < 82.3 ? 0 : t < 115 ? ss(seg(t, 83.6, 85)) : t < 123.5 ? 0.45 : 1, terAk: t > 135 ? 1 : 0,
    yas: t > 33.7 && t < 43 ? 0.8 * ss(seg(t, 35, 36.5)) * (1 - seg(t, 40.5, 43)) : t > 124.5 ? 0.35 : 0,
    kizar: t > 17.8 && t < 20.5 ? Math.sin(seg(t, 17.8, 20.5) * Math.PI) : 0,
    bakX: t > 105.4 && t < 108.6 ? -0.55 : t > 115 && t < 118.3 ? -0.5 : 0,
    bakY: (t > 42.6 && t < 48) || (t > 75.4 && t < 77.8) || (t > 94.2 && t < 97.6) ? 0.45 : t > 105.4 && t < 108.6 ? -0.55 : t > 115 && t < 118.3 ? -0.35 : 0,
  };
}

/* ================= ZEYNEP ================= */
const ZEYNEP_IFADE = [[0, 'gulme'], [31.2, 'mutlu'], [39, 'coskulu', 0.3], [42.5, 'mutlu'], [99, 'endiseli'], [105, 'coskulu'], [115, 'endiseli'], [127.2, 'panik', 0.25], [129, 'endiseli']];
function durumZeynep(t) {
  const T = TASARIM.ZEYNEP, g = G(t);
  const alkis = tar => t2 => ({ x: tar * (3 + 5 * Math.abs(Math.sin(t2 * 10))), y: 24, tip: 'acik', on: true });
  const sol = elZaman(T, -1, t, [[0, alkis(-1)], [31.3, P.masa(-1)], [99.9, P.kenet(-1), 0.3], [101.6, P.masa(-1)], [108.6, { x: -23, y: 30, tip: 'tut', on: true }], [114.8, P.masa(-1)], [127.45, P.agizKapa, 0.2], [129, P.kenet(-1)]]);
  const sag = elZaman(T, 1, t, [[0, alkis(1)], [31.3, P.masa(1)], [99.9, P.kenet(1), 0.3], [101.6, P.masa(1)], [108.6, { x: 23, y: 30, tip: 'tut', on: true }],
    [110.6, { x: 6, y: 20, tip: 'isaret', on: true }, 0.3], [112.3, { x: 23, y: 30, tip: 'tut', on: true }, 0.4], [114.8, P.masa(1)], [127.4, P.kenet(1), 0.3]]);
  const konus = konusma('ZEYNEP', t);
  return {
    t, ifade: ifadeZaman(t, ZEYNEP_IFADE), kirp: kirpma('ZEYNEP', t), agiz: agizDurum('ZEYNEP', t),
    otur: 1, nefes: 0.5 + 0.5 * Math.sin(t * 1.8), isik: isikYon(g), eller: { sol, sag },
    nod: gur(t * 3, 21) * 0.3 * konus, egim: gur(t * 0.9, 23) * 0.04 + (t > 99.9 && t < 101.6 ? 0.1 : 0),
    yas: t > 39 && t < 43 ? 0.6 : t > 127 ? 0.75 : 0, sacSal: konus * 0.4,
    bakY: t > 99.9 && t < 101.6 ? -0.25 : 0,
  };
}
function kisi(ad, t, o) { const b = ad === 'TARIK' ? durumTarik(t) : ad === 'HASAN' ? durumHasan(t) : durumZeynep(t); return Object.assign(b, o); }

/* ================= çizim yapı taşları ================= */
// gerilim renk tonu (sahne üstüne, arayüzden önce)
function tonla(ctx, g, yogun = 1) {
  if (g <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(120,140,205,${0.42 * g * yogun})`; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  vinyet(ctx, 0.5 * g * yogun, '#01030a', W, H, 0.3);
}
function sicakTon(ctx, a) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(255,200,120,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// Geniş stüdyo: koltuklar, oturan karakterler, konsollar. o: {kam, bos: true (karakter yok), tarikAyakta, hasanAyakta}
function genisPlan(ctx, t, o = {}) {
  const g = o.g ?? G(t), kam = o.kam || { x: 540, y: 960, z: 1 };
  ctx.save(); kamera2B(ctx, kam);
  const z = kam.z, s = GENIS.olc;
  genisArka(ctx, t, g);
  const TA = GENIS.tarik, HA = GENIS.hasan;
  koltukArka(ctx, TA.x - 10, TA.y - 45 * s, 1.22, 1, g);
  koltukArka(ctx, HA.x + 10, HA.y - 45 * s, 1.22, -1, g);
  if (o.spotHasan > 0) spotIsik(ctx, HA.x, 120, HA.y - 20, 230, o.spotHasan);
  if (!o.bos && !o.tarikOnde) karakterCiz(ctx, TASARIM.TARIK, kisi('TARIK', t, { x: TA.x, y: TA.y, s, zoom: z, yaw: 0.6, govdeYaw: 0.35 }));
  if (!o.bos && !o.hasanOnde) karakterCiz(ctx, TASARIM.HASAN, kisi('HASAN', t, { x: HA.x, y: HA.y, s, zoom: z, yaw: o.hasanYaw ?? -0.6, govdeYaw: -0.35 }));
  konsol(ctx, TA.x, GENIS.konsolY, 0.85, -1, g, t);
  konsol(ctx, HA.x, GENIS.konsolY, 0.85, 1, g, t);
  if (o.spotHasan > 0 && g > 0.5) isikTopu(ctx, HA.x, HA.y - 300, 260, '#dfe8ff', 0.12 * o.spotHasan, 'lighter');
  if (o.onde) o.onde(ctx, z);
  ctx.restore();
}

// Yakın plan: bokeh arka plan, koltuk sırtı, karakter, konsol kenarı
function yakinPlan(ctx, t, ad, o) {
  const g = o.g ?? G(t), T = TASARIM[ad], s = o.s, hx = o.x, hy = o.y;
  const yon = ad === 'TARIK' ? 1 : -1; // bakış yönü (ekranda)
  const dr = drift(t, ad.length * 3 + (o.tohum || 0), o.sars ?? 5);
  ctx.save(); ctx.translate(dr[0], dr[1]);
  if (o.sarsinti) { const a = o.sarsinti; ctx.translate(Math.sin(t * 70) * 14 * a, Math.cos(t * 61) * 10 * a); }
  yakinArka(ctx, t, g, -yon, o.kay || 0);
  const taban = hy + kafaYuk(T, 1) * s;
  if (!o.koltukYok) koltukArka(ctx, hx - yon * 6 * s, taban - T.oturmaY * s, s * 0.37, yon, g);
  if (g > 0.3) spotIsik(ctx, hx, hy - 900, taban - 60 * s, 34 * s, g * 0.6);
  const d = kisi(ad, t, Object.assign({ x: hx, y: taban, s, yaw: yon * (o.yaw ?? 0.32), govdeYaw: yon * 0.22, golgeAlfa: 0 }, o.ek || {}));
  karakterCiz(ctx, T, d);
  if (!o.kenarYok) konsolKenar(ctx, taban - 74 * s, g, yon, s / 13);
  ctx.restore();
}

// Seyirci + Zeynep ön sırada
function seyirciPlan(ctx, t, o) {
  const g = o.g ?? G(t);
  ctx.save(); if (o.kam) kamera2B(ctx, o.kam);
  seyirciArka(ctx, t, g);
  seyirciSiralari(ctx, t, o.m || {}, g, (si, x) => si === 2 && Math.abs(x - 540) < 130);
  const T = TASARIM.ZEYNEP;
  if (o.ayakta) {
    const s = 6.5, y = 2050;
    karakterCiz(ctx, T, kisi('ZEYNEP', t, { x: 540, y, s, zoom: o.kam ? o.kam.z : 1, otur: 0, yaw: -0.1, govdeYaw: 0, golgeAlfa: 0, pankart: { x: 0, y: 32 + Math.sin(t * 7) * 1.5, w: 56, h: 31, a: -0.04 + Math.sin(t * 5) * 0.03 }, eller: null }));
    korkuluk(ctx, y - (T.kalcaY - 6) * s, g, t);
  } else {
    const s = o.s || 8, y = (o.y || 1000) + kafaYuk(T, 1) * s;
    karakterCiz(ctx, T, kisi('ZEYNEP', t, Object.assign({ x: o.x || 540, y, s, zoom: o.kam ? o.kam.z : 1, yaw: -0.15, govdeYaw: -0.08, golgeAlfa: 0 }, o.ek || {})));
    korkuluk(ctx, y - (T.oturmaY + 4) * s, g, t);
  }
  ctx.restore();
}

// Hatıra: evin salonu (sepya, yumuşak kenar)
let _hatiraTuval = null;
function hatiraPlan(ctx, t) {
  if (!_hatiraTuval) _hatiraTuval = tuval(W, H);
  const c = _hatiraTuval.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  c.save();
  const k = seg(t, 108.6, 114.8);
  kamera2B(c, { x: lerp(520, 560, k), y: lerp(1000, 960, k), z: lerp(1.0, 1.12, k) });
  hatiraSalon(c, t); kanepeArka(c);
  const H_ = TASARIM.HASAN, Z = TASARIM.ZEYNEP, s = 6;
  karakterCiz(c, H_, kisi('HASAN', t, { x: 330, y: 1300 + H_.oturmaY * s, s, yaw: 0.45, govdeYaw: 0.2, govdeEgim: 0.25, ifade: ifadeKaris('mutlu', 'merakli', 0.4 + 0.3 * Math.sin(t)), agiz: { acik: 0, sekil: 'X' }, ter: 0, yas: 0, bakX: 0.4, bakY: 0.3, eller: { sol: P.masa(-1), sag: P.masa(1) }, isik: { dx: 0.9, dy: 0.4 } }));
  karakterCiz(c, Z, kisi('ZEYNEP', t, { x: 690, y: 1300 + Z.oturmaY * s, s, yaw: -0.35, govdeYaw: -0.15, ifade: IFADE.coskulu, yas: 0, isik: { dx: 0.9, dy: 0.4 } }));
  kanepeOn(c);
  dizustu(c, 690, 1290, 1.25, t);
  c.restore();
  ctx.save(); ctx.filter = 'sepia(0.65) saturate(0.9) brightness(1.06) contrast(0.95)'; ctx.drawImage(_hatiraTuval, 0, 0); ctx.restore();
  // rüya kenarı: beyaz yumuşak vinyet + ışık
  const gr = ctx.createRadialGradient(W / 2, H * 0.48, W * 0.42, W / 2, H / 2, Math.hypot(W, H) * 0.56);
  gr.addColorStop(0, 'rgba(255,246,225,0)'); gr.addColorStop(1, 'rgba(255,246,225,0.85)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  isikTopu(ctx, 820, 380, 600, '#fff2cf', 0.25, 'lighter');
}

// Ödül rozeti (montaj): üstte beliren "✔ 2.000 TL"
function odulRozeti(ctx, t, metin, k) {
  if (k <= 0) return;
  const s = eo(clamp(k * 3)) * (1 + 0.15 * Math.sin(clamp(k * 3) * Math.PI)), a = clamp(k * 4) * (1 - seg(k, 0.85, 1));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 150); ctx.scale(s, s);
  ctx.font = `900 54px ${FONT}`; const w = ctx.measureText(metin).width + 130;
  ctx.beginPath(); ctx.roundRect(-w / 2, -46, w, 92, 46); ctx.fillStyle = '#127a38'; ctx.fill();
  ctx.strokeStyle = altinDegrade(ctx, -w / 2, 0, w / 2, 0); ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-w / 2 + 34, 0); ctx.lineTo(-w / 2 + 50, 16); ctx.lineTo(-w / 2 + 78, -16); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(metin, -w / 2 + 100, 3);
  ctx.restore();
}

/* ---------- soru paneli durumu (zamana göre) ---------- */
function panelDurum(t) {
  const P_ = (q, o) => Object.assign({ q: SORULAR[q], kilit: -1, dogru: -1, silinen: [], etiket: `SORU ${q + 1} · ${SORULAR[q].odul}${SORULAR[q].baraj ? ' · BARAJ' : ''}` }, o);
  if (t >= 44.8 && t < 55) return P_(0, { giris: seg(t, 45, 45.6), siklar: seg(t, 46.4, 47.6), kilit: t > 52.9 ? 2 : -1, kilitK: seg(t, 52.9, 53.1), dogru: t > 53.6 ? 2 : -1, dogruK: seg(t, 53.6, 53.75) });
  if (t >= 55 && t < 58.4) return P_(1, { giris: seg(t, 55, 55.3), siklar: seg(t, 55.15, 55.8), kilit: t > 57.25 ? 0 : -1, dogru: t > 57.45 ? 0 : -1, dogruK: seg(t, 57.45, 57.6) });
  if (t >= 58.4 && t < 61.8) return P_(2, { giris: 1, siklar: seg(t, 58.5, 59.1), kilit: t > 60.8 ? 1 : -1, dogru: t > 60.95 ? 1 : -1, dogruK: seg(t, 60.95, 61.1) });
  if (t >= 61.8 && t < 65.7) return P_(3, { giris: 1 - seg(t, 65.2, 65.65), siklar: seg(t, 61.9, 62.5), kilit: t > 64.25 ? 2 : -1, dogru: t > 64.5 ? 2 : -1, dogruK: seg(t, 64.5, 64.65) });
  if (t >= 75.2) return P_(4, { giris: seg(t, 75.4, 75.95), siklar: seg(t, 76.3, 77.2), silinen: t > 94.3 ? [0, 3] : [], silK: seg(t, 94.3, 94.9),
    kilit: t > 123.3 ? 2 : -1, kilitK: seg(t, 123.3, 123.5), belirsiz: seg(t, 141.3, 142.4) });
  return null;
}

/* ================= ÇEKİMLER ================= */
let ALT_Y = 1640;            // altyazı taban çizgisi (çekim belirler)
const PANEL_Y = { s: 11, y: 520 }, YAKIN = { s: 15, y: 700 }, EKU = { s: 24, y: 860 };
function panelliYakin(ctx, t, ad, o = {}) {
  yakinPlan(ctx, t, ad, Object.assign({ s: PANEL_Y.s, x: ad === 'TARIK' ? 470 : 600, y: PANEL_Y.y }, o));
  tonla(ctx, G(t));
  const Pd = panelDurum(t);
  if (Pd) { soruPaneli(ctx, t, Pd); if (Pd.giris > 0.3) ALT_Y = 1118; }
}

const CEKIMLER = [
  /* S01 — soğuk açılış */
  { t0: 0, t1: 5.6, ciz(ctx, t) {
    const k = sio(seg(t, 0, 5.6));
    const kam = { x: lerp(700, 818, k), y: lerp(1120, 1250, k), z: lerp(1.0, 1.5, k) };
    ctx.save(); kamera2B(ctx, kam);
    genisArka(ctx, t, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillRect(-2000, -2000, 5000, 5000);
    const spot = seg(t, 0.4, 0.5) * (0.92 + 0.08 * Math.sin(t * 37) * (t < 1.2 ? 1 : 0.2));
    const HA = GENIS.hasan;
    spotIsik(ctx, HA.x, -200, HA.y - 20, 240, spot);
    ctx.globalAlpha = 0.25 + 0.75 * spot;
    koltukArka(ctx, HA.x + 10, HA.y - 45 * GENIS.olc, 1.22, -1, 0.3);
    konsol(ctx, HA.x, GENIS.konsolY, 0.85, 1, 0.6, t);
    ctx.globalAlpha = 1;
    isikTopu(ctx, HA.x, HA.y - 260, 300, '#e8f0ff', 0.12 * spot, 'lighter');
    ctx.restore();
    // toz zerrecikleri spotta
    ctx.save(); const r = rng(5);
    for (let i = 0; i < 40; i++) { const x = 540 + (r() - 0.5) * 520 + Math.sin(t * 0.5 + i) * 20, y = ((r() * 1900 + t * 30 * (0.5 + r())) % 1900); ctx.fillStyle = `rgba(230,240,255,${0.25 * spot * r()})`; ctx.beginPath(); ctx.arc(x, y, 1.5 + r() * 2.5, 0, TAU); ctx.fill(); }
    ctx.restore();
    ALT_Y = 1640;
  } },
  { t0: 5.6, t1: 8, ciz(ctx, t) {
    const k = seg(t, 5.6, 8);
    genisPlan(ctx, t, { bos: true, kam: { x: 540, y: lerp(900, 960, sio(k)), z: lerp(1.18, 1.0, eo(k)) } });
    ctx.fillStyle = `rgba(0,0,0,${0.9 * (1 - seg(t, 5.6, 5.85))})`; ctx.fillRect(0, 0, W, H);
    const gr = ctx.createRadialGradient(540, 860, 80, 540, 860, 700); gr.addColorStop(0, 'rgba(3,6,20,0.55)'); gr.addColorStop(1, 'rgba(3,6,20,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    logo(ctx, 540, 840, 1.05, seg(t, 5.65, 6.9), t, seg(t, 6.9, 7.7));
    ctx.fillStyle = `rgba(255,248,230,${0.85 * (1 - seg(t, 5.6, 5.95))})`; ctx.fillRect(0, 0, W, H);
  } },
  /* S02 — açılış ve Hasan'ın girişi */
  { t0: 8, t1: 11.9, giris: { tip: 'erit', sure: 0.35 }, ciz(ctx, t) {
    const k = sio(seg(t, 8, 11.9));
    genisPlan(ctx, t, { bos: true, kam: { x: 490, y: 1170, z: lerp(1.3, 1.42, k) }, onde: (c, z) => karakterCiz(c, TASARIM.TARIK, kisi('TARIK', t, { x: 430, y: 1610, s: 3.5, zoom: z, yaw: 0, govdeYaw: 0 })) });
  } },
  { t0: 11.9, t1: 15.4, ciz(ctx, t) {
    const k = sio(seg(t, 11.9, 15.4)), yaw = lerp(0.05, 0.55, ss(seg(t, 14.0, 14.6)));
    genisPlan(ctx, t, { bos: true, kam: { x: lerp(470, 490, k), y: 1150, z: lerp(2.0, 2.15, k) }, onde: (c, z) => karakterCiz(c, TASARIM.TARIK, kisi('TARIK', t, { x: 430, y: 1610, s: 3.5, zoom: z, yaw, govdeYaw: yaw * 0.5 })) });
  } },
  { t0: 15.4, t1: 20, ciz(ctx, t) {
    const hx = anim(t, HASAN_GIRIS, k => k), k = sio(seg(t, 15.4, 20));
    const dalga = t > 18.6 ? ss(seg(t, 18.4, 18.8)) : 0;
    genisPlan(ctx, t, { bos: true, kam: { x: lerp(660, 600, k), y: 1200, z: 1.3 }, onde: (c, z) => {
      karakterCiz(c, TASARIM.TARIK, kisi('TARIK', t, { x: 430, y: 1610, s: 3.5, zoom: z, yaw: 0.55, govdeYaw: 0.3 }));
      karakterCiz(c, TASARIM.HASAN, kisi('HASAN', t, { x: hx, y: 1612, s: 3.5, zoom: z, otur: 0, yaw: lerp(-0.75, -0.1, dalga), govdeYaw: lerp(-0.6, -0.05, dalga) }));
    } });
    isimBandi(ctx, t, seg(t, 16.5, 17.0) * (1 - seg(t, 19.5, 19.9)), 'HASAN YILDIZ', 'Dolmuş şoförü · Ankara', 1700);
  } },
  /* S03 — tanışma */
  { t0: 20, t1: 23.6, ciz(ctx, t) {
    genisPlan(ctx, t, { kam: { x: 540, y: 1185, z: lerp(1.3, 1.36, seg(t, 20, 23.6)) }, hasanYaw: t < 21.2 ? lerp(-0.2, -0.6, seg(t, 20.2, 21.2)) : -0.6 });
  } },
  { t0: 23.6, t1: 29.9, ciz(ctx, t) { yakinPlan(ctx, t, 'HASAN', { s: YAKIN.s, x: 600, y: YAKIN.y }); } },
  { t0: 29.9, t1: 31.2, ciz(ctx, t) { seyirciPlan(ctx, t, { m: { gulme: 1, alkis: 0.3 }, kam: { x: 540, y: 980, z: lerp(1.0, 1.04, seg(t, 29.9, 31.2)) } }); } },
  { t0: 31.2, t1: 33.7, ciz(ctx, t) { yakinPlan(ctx, t, 'TARIK', { s: YAKIN.s, x: 470, y: YAKIN.y }); } },
  { t0: 33.7, t1: 39, ciz(ctx, t) { const k = sio(seg(t, 33.7, 39)); yakinPlan(ctx, t, 'HASAN', { s: lerp(15, 17, k), x: 600, y: lerp(700, 740, k), yaw: 0.22 }); } },
  { t0: 39, t1: 42.4, ciz(ctx, t) { seyirciPlan(ctx, t, { ayakta: true, m: { alkis: seg(t, 40.6, 41.1) }, kam: { x: 540, y: 1000, z: lerp(1.0, 1.06, seg(t, 39, 42.4)) } }); } },
  /* S04 — ilk soru */
  { t0: 42.4, t1: 47.8, ciz(ctx, t) { panelliYakin(ctx, t, 'TARIK', { kay: seg(t, 42.4, 47.8) }); } },
  { t0: 47.8, t1: 55, ciz(ctx, t) {
    panelliYakin(ctx, t, 'HASAN', { x: 430 });
    merdiven(ctx, t, { giris: seg(t, 53.9, 54.3), seviye: seg(t, 54.3, 54.4), aktif: t > 54.35 ? 1 : 0, x: 660, y: 140 });
  } },
  /* S05 — hızlı montaj */
  { t0: 55, t1: 58.4, giris: { tip: 'kayma', sure: 0.25 }, ciz(ctx, t) { panelliYakin(ctx, t, 'HASAN', { tohum: 1 }); odulRozeti(ctx, t, '2.000 TL', seg(t, 57.5, 58.4)); } },
  { t0: 58.4, t1: 61.8, giris: { tip: 'kayma', sure: 0.25 }, ciz(ctx, t) { panelliYakin(ctx, t, 'HASAN', { tohum: 2, x: 560 }); odulRozeti(ctx, t, '3.000 TL', seg(t, 61.0, 61.8)); } },
  { t0: 61.8, t1: 66.8, giris: { tip: 'kayma', sure: 0.25 }, ciz(ctx, t) {
    const sars = t > 64.7 && t < 65.05 ? 1 - seg(t, 64.7, 65.05) : 0;
    if (t < 65.4) panelliYakin(ctx, t, 'HASAN', { tohum: 3, sarsinti: sars });
    else { const k = eo(seg(t, 65.2, 65.9)); yakinPlan(ctx, t, 'HASAN', { s: lerp(11, 13.5, k), x: 600, y: lerp(520, 660, k) }); }
    odulRozeti(ctx, t, '5.000 TL', seg(t, 64.6, 65.6));
  } },
  /* S06 — baraj sorusu: ışıklar kararır */
  { t0: 66.8, t1: 68, ciz(ctx, t) { genisPlan(ctx, t, { kam: { x: 540, y: 1080, z: lerp(1.05, 1.15, seg(t, 66.8, 68)) }, spotHasan: seg(t, 67.2, 67.6) }); tonla(ctx, G(t), 0.7); } },
  { t0: 68, t1: 75.4, ciz(ctx, t) { const k = sio(seg(t, 68, 75.4)); yakinPlan(ctx, t, 'TARIK', { s: lerp(14, 16, k), x: 470, y: YAKIN.y }); tonla(ctx, G(t)); } },
  { t0: 75.4, t1: 77.6, ciz(ctx, t) { panelliYakin(ctx, t, 'HASAN'); } },
  { t0: 77.6, t1: 82.3, ciz(ctx, t) { yakinPlan(ctx, t, 'HASAN', { s: YAKIN.s, x: 600, y: YAKIN.y }); tonla(ctx, G(t)); } },
  /* S07 — jokerler */
  { t0: 82.3, t1: 87.8, ciz(ctx, t) { const k = sio(seg(t, 82.3, 87.8)); yakinPlan(ctx, t, 'HASAN', { s: lerp(20, 23, k), x: 600, y: 800, sars: 7 }); tonla(ctx, G(t)); } },
  { t0: 87.8, t1: 89.9, ciz(ctx, t) {
    yakinPlan(ctx, t, 'TARIK', { s: YAKIN.s, x: 470, y: YAKIN.y + 60 }); tonla(ctx, G(t));
    jokerler(ctx, t, { giris: seg(t, 88.2, 88.8), parla: seg(t, 88.5, 89) });
  } },
  { t0: 89.9, t1: 94.2, ciz(ctx, t) {
    yakinPlan(ctx, t, 'HASAN', { s: YAKIN.s, x: 640, y: YAKIN.y + 60 }); tonla(ctx, G(t));
    jokerler(ctx, t, { giris: 1, parla: 1 - seg(t, 91.5, 92.5), yari: seg(t, 93.5, 93.9), secili: t > 90.9 });
    if (t > 90.9 && t < 91.6) isikTopu(ctx, 134, 194, 200, '#ffe08a', 0.6 * (1 - seg(t, 90.9, 91.6)), 'lighter');
  } },
  /* S08 — yarı yarıya */
  { t0: 94.2, t1: 99.9, ciz(ctx, t) { panelliYakin(ctx, t, 'HASAN', { x: 600 }); } },
  { t0: 99.9, t1: 101.6, ciz(ctx, t) { seyirciPlan(ctx, t, { s: 9, y: 900, kam: { x: 540, y: 1000, z: lerp(1.0, 1.05, seg(t, 99.9, 101.6)) } }); tonla(ctx, G(t), 0.85); } },
  { t0: 101.6, t1: 105.4, ciz(ctx, t) { const k = sio(seg(t, 101.6, 105.4)); yakinPlan(ctx, t, 'TARIK', { s: lerp(15, 16.5, k), x: 470, y: YAKIN.y }); tonla(ctx, G(t), 0.8); } },
  /* S09 — hatıra */
  { t0: 105.4, t1: 108.6, ciz(ctx, t) {
    const k = sio(seg(t, 105.4, 108.6)); yakinPlan(ctx, t, 'HASAN', { s: lerp(16, 19, k), x: 600, y: lerp(700, 780, k) }); tonla(ctx, G(t), 0.8);
    const b = seg(t, 107.9, 108.6); if (b > 0) { ctx.fillStyle = `rgba(255,246,225,${b * 0.9})`; ctx.fillRect(0, 0, W, H); }
  } },
  { t0: 108.6, t1: 114.8, giris: { tip: 'beyaz', sure: 0.7 }, ciz(ctx, t) { hatiraPlan(ctx, t); ALT_Y = 1640; } },
  /* S10 — karar */
  { t0: 114.8, t1: 120, giris: { tip: 'beyaz', sure: 0.5 }, ciz(ctx, t) { yakinPlan(ctx, t, 'HASAN', { s: YAKIN.s, x: 640, y: YAKIN.y + 40, yaw: 0.2 }); tonla(ctx, G(t), 0.85); } },
  { t0: 120, t1: 124.0, ciz(ctx, t) { panelliYakin(ctx, t, 'TARIK'); } },
  { t0: 124.0, t1: 127.4, ciz(ctx, t) { const k = sio(seg(t, 124.0, 127.4)); yakinPlan(ctx, t, 'HASAN', { s: lerp(15, 18.5, k), x: 600, y: lerp(700, 760, k) }); tonla(ctx, G(t)); } },
  /* S11 — en uzun saniyeler */
  { t0: 127.4, t1: 128.6, ciz(ctx, t) { seyirciPlan(ctx, t, { m: { ooo: 1 }, s: 9, y: 900, kam: { x: 540, y: 1000, z: lerp(1.0, 1.06, seg(t, 127.4, 128.6)) } }); tonla(ctx, G(t), 0.85); } },
  { t0: 128.6, t1: 134.6, ciz(ctx, t) { const k = sio(seg(t, 128.6, 134.6)); yakinPlan(ctx, t, 'TARIK', { s: lerp(14, 18, k), x: 480, y: lerp(700, 760, k), sars: 3 }); tonla(ctx, G(t)); } },
  { t0: 134.6, t1: 135.8, ciz(ctx, t) { yakinPlan(ctx, t, 'ZEYNEP', { s: 26, x: 560, y: 960, yaw: 0.12, kenarYok: true, koltukYok: true, tohum: 4 }); tonla(ctx, G(t)); } },
  { t0: 135.8, t1: 137, ciz(ctx, t) { yakinPlan(ctx, t, 'HASAN', { s: 27, x: 700, y: 1000, yaw: 0.25, kenarYok: true, tohum: 5 }); tonla(ctx, G(t)); } },
  { t0: 137, t1: 138.2, ciz(ctx, t) { yakinPlan(ctx, t, 'HASAN', { s: 12.5, x: 590, y: 640, tohum: 6 }); tonla(ctx, G(t)); } },
  { t0: 138.2, t1: 139.6, ciz(ctx, t) {
    yakinArka(ctx, t, 1, 1, 0); tonla(ctx, 1, 0.6);
    const z = lerp(1.08, 1.22, sio(seg(t, 138.2, 139.6)));
    ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540, -960 + 150);
    merdiven(ctx, t, { giris: 1, seviye: 4, aktif: 4, yanip: 4, x: 345, y: 400 }); ctx.restore();
  } },
  { t0: 139.6, t1: 141.3, ciz(ctx, t) { const k = sio(seg(t, 139.6, 141.3)); yakinPlan(ctx, t, 'TARIK', { s: lerp(24, 27, k), x: 470, y: 880, kenarYok: true, sars: 2 }); tonla(ctx, G(t)); } },
  { t0: 141.3, t1: 142.6, ciz(ctx, t) {
    yakinArka(ctx, t, 1, 1, 0); tonla(ctx, 1, 0.6);
    const z = lerp(1.0, 1.12, ei(seg(t, 141.3, 142.5)));
    ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540, -960);
    soruPaneli(ctx, t, Object.assign(panelDurum(t), { y0: 640 })); ctx.restore();
    const f = seg(t, 142.2, 142.55); if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); }
    ALT_Y = 1640;
  } },
  /* S12 — bitiş kartı */
  { t0: 142.6, t1: 150, giris: { tip: 'beyaz', sure: 0.9 }, ciz(ctx, t) { bitisKarti(ctx, t, seg(t, 142.8, 146.2)); } },
];

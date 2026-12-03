/* KAYNANAMIN MUSKASI — katmanlı 2D karakter rigi (seri boyunca ortak)
   Katmanlar: arka saç → kollar(arka) → etek/bacaklar → gövde → boyun → kafa → yüz → ön saç / başörtüsü / duvak → kollar(ön)
   Yerel birim: santimetre. Orijin: iki ayağın ortası, zemin. y negatif = yukarı.
   Karakterin görünümü TASARIM'da sabittir; 30 bölüm boyunca değişmez. Kıyafet bölüme göre KIYAFET ile seçilir. */
'use strict';
const KONTUR = '#2a201d';

// ---- kıyafet takımları ----
const KIYAFET = {
  bindalli: { ust: '#a3162b', ustG: '#7a0f20', ustP: '#c42a3c', etek: '#a3162b', etekG: '#7a0f20', ic: null, desen: 'sirma', ayakkabi: '#e8c25a', ayakkabiG: '#b8902e' },
  gecelik:  { ust: '#f1e6dc', ustG: '#d8c6b8', ustP: '#fbf4ee', etek: '#f1e6dc', etekG: '#d8c6b8', ic: null, desen: 'dantel', ayakkabi: '#e9d9cf', ayakkabiG: '#c9b6aa' },
  nermin:   { ust: '#6b4a3a', ustG: '#4f3428', ustP: '#856050', etek: '#2c2f45', etekG: '#1d1f30', ic: '#d9cdb8', desen: 'hirka', ayakkabi: '#2a2422', ayakkabiG: '#1a1514' },
  selin:    { ust: '#d9a43a', ustG: '#b68427', ustP: '#e9bf62', alt: '#3c5a86', altG: '#2a4266', ic: null, desen: 'kazak', ayakkabi: '#f0eee8', ayakkabiG: '#d2cfc7' },
  gelinlik: { ust: '#fbf8f3', ustG: '#e0d6cb', ustP: '#ffffff', etek: '#fbf8f3', etekG: '#e0d6cb', ic: null, desen: 'gelinlik', ayakkabi: '#f4efe6', ayakkabiG: '#d6cfc4' },
  damatlik: { ust: '#222a3d', ustG: '#161c2b', ustP: '#2e374e', alt: '#222a3d', altG: '#161c2b', ic: '#f6f6f2', desen: 'takim', ayakkabi: '#151515', ayakkabiG: '#050505' },
  hatice:   { ust: '#7f9a83', ustG: '#647d68', ustP: '#98b29b', etek: '#5e4b3c', etekG: '#46372b', ic: '#efe4d2', desen: 'hirka', ayakkabi: '#3a2c24', ayakkabiG: '#261c16' },
  misafir1: { ust: '#5b7f6a', ustG: '#46634f', ustP: '#7a9c88', etek: '#3b3542', etekG: '#2a2530', ic: null, desen: null, ayakkabi: '#2b2422', ayakkabiG: '#1a1514' },
  misafir2: { ust: '#7d5b8c', ustG: '#5f426c', ustP: '#9a7aa8', etek: '#40363c', etekG: '#2c2428', ic: null, desen: null, ayakkabi: '#2b2422', ayakkabiG: '#1a1514' },
  misafir3: { ust: '#b56a4f', ustG: '#8f503a', ustP: '#cf8a70', etek: '#3a3f52', etekG: '#282c3a', ic: null, desen: null, ayakkabi: '#2b2422', ayakkabiG: '#1a1514' },
  misafir4: { ust: '#3f6f8f', ustG: '#2f5670', ustP: '#5a8cac', etek: '#4a3a32', etekG: '#33271f', ic: null, desen: null, ayakkabi: '#2b2422', ayakkabiG: '#1a1514' },
};

const TASARIM = {
  // Gelin. 24 yaşında. Belinə kadar koyu kahve saç, ortadan ayrık. Ela gözler.
  ZEYNEP: {
    ad: 'ZEYNEP', boy: 164, R: 11.9, cene: 0.25, kafaUzun: 1.0,
    ten: '#f3d2b8', tenG: '#ddb093', tenA: '#fbe4d2', yanak: '#ee9690',
    sac: '#3d2518', sacG: '#26150c', sacP: '#6a4430', sacTip: 'uzun', sacAyrim: 0.0, sacOn: 2.7, sacArka: 4.7, sacKesikOn: 1.32, sacKesikArka: 1.45,
    iris: '#7a5a2e', irisK: '#3f2a12', kas: '#3a2416', kasKalin: 0.62,
    ayakY: 6.5, dizY: 44.5, kalcaY: 82, belY: 94, omuzY: 131,
    omuz: 16.8, bel: 12.0, kalca: 14.0, gogus: 15.2,
    kolUst: 26, kolAlt: 23.5, el: 8.0, kolK: 6.0, bilekK: 4.7, uylukK: 15, baldirK: 10.4,
    oturmaY: 44, boyunK: 0.34, gozW: 0.245, gozH: 0.275, kirpik: 1, gozY: 0.17, dudak: '#c9746c',
  },
  // Kaynana. 56 yaşında. Desenli bordo başörtüsü, kahve hırka, lacivert etek. Koyu gözler, ince dudaklar.
  NERMIN: {
    ad: 'NERMIN', boy: 160, R: 12.4, cene: 0.55, kafaUzun: 1.04,
    ten: '#e8c3a2', tenG: '#c99c7b', tenA: '#f3d7bd', yanak: '#d98a7f',
    sac: '#2b1d16', sacG: '#1a110c', sacP: '#4a3326', sacTip: 'basortu', basortu: '#6e2236', basortuG: '#4c1525', basortuDesen: '#e7cfa8',
    iris: '#3a2416', irisK: '#1d110a', kas: '#2a1c14', kasKalin: 0.78,
    ayakY: 6.5, dizY: 43.5, kalcaY: 80, belY: 92, omuzY: 128,
    omuz: 17.6, bel: 15.2, kalca: 16.0, gogus: 17.2,
    kolUst: 25.5, kolAlt: 23, el: 8.2, kolK: 6.6, bilekK: 5.0, uylukK: 16, baldirK: 11,
    oturmaY: 44, boyunK: 0.36, gozW: 0.23, gozH: 0.22, kirpik: 0.6, gozY: 0.17, yasli: 1, dudak: '#9a4a4a',
  },
  // Kuzen ve en yakın arkadaş. 25 yaşında. Omuz boyu dalgalı kestane saç, yandan ayrık. Hardal kazak.
  SELIN: {
    ad: 'SELIN', boy: 166, R: 11.8, cene: 0.3, kafaUzun: 0.98,
    ten: '#efc9a6', tenG: '#d4a580', tenA: '#f8dcc4', yanak: '#ec8f86',
    sac: '#7a4526', sacG: '#552d17', sacP: '#a0663e', sacTip: 'kisa', sacAyrim: -0.45, sacOn: 1.75, sacArka: 1.9,
    iris: '#4e6b3a', irisK: '#2a3d1d', kas: '#5a3218', kasKalin: 0.66,
    ayakY: 6.5, dizY: 45, kalcaY: 83, belY: 95, omuzY: 132,
    omuz: 16.8, bel: 12.2, kalca: 14.0, gogus: 15.0,
    kolUst: 26, kolAlt: 23.5, el: 8.0, kolK: 6.0, bilekK: 4.7, uylukK: 15, baldirK: 10.4,
    oturmaY: 44, boyunK: 0.34, gozW: 0.24, gozH: 0.27, kirpik: 1, gozY: 0.17, dudak: '#c96d66',
  },
  // Damat. 27 yaşında. Kısa koyu kahve saç, yandan ayrık; kahve gözler. Lacivert damatlık, gümüş kravat.
  EMRE: {
    ad: 'EMRE', boy: 180, R: 12.3, cene: 0.85, kafaUzun: 1.05,
    ten: '#ecc49c', tenG: '#cf9f78', tenA: '#f6d8b8', yanak: null,
    sac: '#2e1d14', sacG: '#1c110b', sacP: '#5a3c2a', sacTip: 'erkek', sacAyrim: -0.5,
    iris: '#5a3a22', irisK: '#2e1c0e', kas: '#2a1a10', kasKalin: 0.88,
    ayakY: 7, dizY: 48, kalcaY: 91, belY: 104, omuzY: 145,
    omuz: 20.5, bel: 15.2, kalca: 12.6, gogus: 18.5,
    kolUst: 29, kolAlt: 26, el: 9.2, kolK: 7.4, bilekK: 5.6, uylukK: 15.5, baldirK: 11.5,
    oturmaY: 46, boyunK: 0.42, gozW: 0.225, gozH: 0.245, kirpik: 0, gozY: 0.16, dudak: '#b98a7a',
  },
  // Zeynep'in annesi. 50 yaşında. Kır düşmüş koyu kahve saç, ensede topuz; sıcak bakışlı. Adaçayı yeşili hırka.
  HATICE: {
    ad: 'HATICE', boy: 158, R: 12.1, cene: 0.45, kafaUzun: 1.02,
    ten: '#f0cdb0', tenG: '#d6a98a', tenA: '#f8dfca', yanak: '#e4948a',
    sac: '#4a3226', sacG: '#2e1e16', sacP: '#a89a90', sacTip: 'topuz', sacAyrim: 0.15, sacOn: 0.95, sacArka: 1.0,
    iris: '#6a4a2a', irisK: '#3a2410', kas: '#3a2618', kasKalin: 0.66,
    ayakY: 6.5, dizY: 43, kalcaY: 79, belY: 91, omuzY: 126,
    omuz: 17.2, bel: 14.6, kalca: 15.4, gogus: 16.6,
    kolUst: 25, kolAlt: 22.5, el: 8.0, kolK: 6.4, bilekK: 4.9, uylukK: 15.5, baldirK: 10.8,
    oturmaY: 44, boyunK: 0.35, gozW: 0.235, gozH: 0.245, kirpik: 0.7, gozY: 0.17, yasli: 1, dudak: '#bf7a70',
  },
};
// Kına gecesi misafirleri (arka plan): aynı iskelet, farklı renk ve saç
function misafirTasarim(no) {
  const tip = ['basortu', 'uzun', 'basortu', 'kisa'][no % 4];
  const ten = ['#e9c4a3', '#f1cfb2', '#dcb08d', '#efc8a8'][no % 4];
  const bas = ['#2f5e6e', '#000', '#8a6a2a', '#000'][no % 4];
  return {
    ...TASARIM.SELIN, ad: 'MISAFIR' + no, R: 11.9 + (no % 3) * 0.3,
    ten, tenG: karis(ten, '#8a5a40', 0.25), tenA: karis(ten, '#ffffff', 0.3),
    sac: ['#2a1a12', '#4a2c1a', '#1e1410', '#6a4028'][no % 4], sacG: '#1a0f0a', sacP: '#6a4a36',
    sacTip: tip, sacAyrim: no % 2 ? 0.3 : -0.3, sacOn: tip === 'uzun' ? 2.2 : 1.6, sacArka: tip === 'uzun' ? 3.4 : 1.7,
    basortu: bas, basortuG: karis(bas, '#000000', 0.35), basortuDesen: '#f1e2c4',
    yasli: no % 2 === 0 ? 1 : 0, iris: '#3a2416', irisK: '#1d110a',
  };
}

const IFADE = {
  notr:       { kasY: 0,    kasCat: 0,    kasUzgun: 0,    gozAc: 1,    gozbebek: 1,    gulus: 0.12 },
  rahat:      { kasY: 0.1,  kasCat: 0,    kasUzgun: 0,    gozAc: 0.94, gozbebek: 1,    gulus: 0.5 },
  gulumseme:  { kasY: 0.15, kasCat: 0,    kasUzgun: 0,    gozAc: 0.86, gozbebek: 1,    gulus: 0.8 },
  mutlu:      { kasY: 0.3,  kasCat: 0,    kasUzgun: 0.1,  gozAc: 0.72, gozbebek: 1,    gulus: 1.0 },
  uykulu:     { kasY: 0,    kasCat: 0,    kasUzgun: 0.25, gozAc: 0.5,  gozbebek: 1,    gulus: 0.05 },
  merakli:    { kasY: 0.35, kasCat: 0,    kasUzgun: 0.1,  gozAc: 1.06, gozbebek: 1.05, gulus: 0.12 },
  supheli:    { kasY: -0.1, kasCat: 0.65, kasUzgun: 0,    gozAc: 0.88, gozbebek: 1,    gulus: -0.08 },
  sasirmis:   { kasY: 0.85, kasCat: 0,    kasUzgun: 0.15, gozAc: 1.17, gozbebek: 1.05, gulus: 0 },
  ciddi:      { kasY: -0.05,kasCat: 0.5,  kasUzgun: 0,    gozAc: 0.96, gozbebek: 1.05, gulus: -0.15 },
  endiseli:   { kasY: 0.25, kasCat: 0.1,  kasUzgun: 0.65, gozAc: 1.04, gozbebek: 1.12, gulus: -0.25 },
  korkmus:    { kasY: 0.55, kasCat: 0.05, kasUzgun: 0.85, gozAc: 1.2,  gozbebek: 1.3,  gulus: -0.35 },
  dehset:     { kasY: 0.95, kasCat: 0,    kasUzgun: 1,    gozAc: 1.32, gozbebek: 1.45, gulus: -0.45 },
  aglamakli:  { kasY: 0.35, kasCat: 0,    kasUzgun: 1.0,  gozAc: 0.9,  gozbebek: 1.1,  gulus: -0.42 },
  hicklama:   { kasY: 0.2,  kasCat: 0,    kasUzgun: 0.9,  gozAc: 0.62, gozbebek: 1.1,  gulus: -0.5 },
  sinsi:      { kasY: -0.2, kasCat: 0.35, kasUzgun: 0,    gozAc: 0.8,  gozbebek: 0.88, gulus: 0.62 },
  tatli:      { kasY: 0.2,  kasCat: 0,    kasUzgun: 0,    gozAc: 0.84, gozbebek: 1,    gulus: 0.7 },
  soguk:      { kasY: -0.08,kasCat: 0.25, kasUzgun: 0,    gozAc: 0.98, gozbebek: 0.78, gulus: 0.05 },
  hayran:     { kasY: 0.3,  kasCat: 0,    kasUzgun: 0.05, gozAc: 0.78, gozbebek: 1.15, gulus: 0.45 },
  bos:        { kasY: 0.02, kasCat: 0,    kasUzgun: 0,    gozAc: 1.0,  gozbebek: 0.92, gulus: 0.0 },
};
function ifadeKaris(a, b, k) { const A = IFADE[a] || a, B = IFADE[b] || b, o = {}; for (const q in A) o[q] = lerp(A[q], B[q], k); return o; }

// İki kemikli ters kinematik (2B). dis: dirseğin dışa bakacağı yön
function ik(sx, sy, tx, ty, a, b, dis) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
  d = clamp(d, Math.abs(a - b) + 0.5, a + b - 0.3);
  const th = Math.atan2(dy, dx), al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const c1 = [sx + a * Math.cos(th + al), sy + a * Math.sin(th + al)], c2 = [sx + a * Math.cos(th - al), sy + a * Math.sin(th - al)];
  const e = (c1[0] - sx) * dis > (c2[0] - sx) * dis ? c1 : c2;
  const ux = Math.cos(th), uy = Math.sin(th);
  return { dirsek: e, el: [sx + ux * d, sy + uy * d] };
}

/* =========================================================================
   KAFA
   ========================================================================= */
function kafaYolu(T, yaw) {
  const R = T.R, U = T.kafaUzun, c = T.cene, sy = Math.sin(yaw);
  const kay = (x, y) => [x + sy * 0.15 * R * clamp((y / R - 0.15) / 0.85), y];
  const p = new Path2D();
  const jx = lerp(0.62, 0.74, c) * R, jy = lerp(0.84, 0.8, c) * R * U;
  const seq = [
    ['M', 0, -1.04 * R * U],
    ['C', 0.62 * R, -1.05 * R * U, 1.0 * R, -0.72 * R * U, 1.0 * R, -0.1 * R * U],
    ['C', 1.0 * R, lerp(0.38, 0.5, c) * R * U, lerp(0.86, 0.9, c) * R, jy - 0.08 * R, jx, jy],
    ['C', lerp(0.48, 0.55, c) * R, 0.98 * R * U, 0.22 * R, 1.03 * R * U, 0, 1.03 * R * U],
    ['C', -0.22 * R, 1.03 * R * U, -lerp(0.48, 0.55, c) * R, 0.98 * R * U, -jx, jy],
    ['C', -lerp(0.86, 0.9, c) * R, jy - 0.08 * R, -1.0 * R, lerp(0.38, 0.5, c) * R * U, -1.0 * R, -0.1 * R * U],
    ['C', -1.0 * R, -0.72 * R * U, -0.62 * R, -1.05 * R * U, 0, -1.04 * R * U],
  ];
  for (const s of seq) {
    if (s[0] === 'M') { const q = kay(s[1], s[2]); p.moveTo(q[0], q[1]); }
    else { const a = kay(s[1], s[2]), b = kay(s[3], s[4]), d = kay(s[5], s[6]); p.bezierCurveTo(a[0], a[1], b[0], b[1], d[0], d[1]); }
  }
  p.closePath(); return p;
}

// Erkek saç çizgisi (kısa saç, kulaklar açık)
function sacCizgisiErkek(th) {
  const a = Math.abs(th), P = -0.5;
  let y;
  if (a <= 1.02) {
    if (th < P) y = lerp(-0.86, -0.36, Math.pow((P - th) / (1.02 + P), 0.8));
    else y = lerp(-0.86, -0.34, Math.pow((th - P) / (1.02 - P), 0.75)) + 0.075 * Math.abs(Math.sin((th - P) * 7.2)) * (1 - (th - P) / 1.6);
  }
  else if (a < 1.38) y = lerp(-0.34, 0.3, ss((a - 1.02) / 0.36));
  else if (a < 1.62) y = lerp(0.3, 0.18, (a - 1.38) / 0.24);
  else if (a < 2.0) y = lerp(0.18, 0.86, ss((a - 1.62) / 0.38));
  else y = 0.86 + 0.04 * ss((a - 2.0) / (Math.PI - 2.0));
  return y;
}
// Kadın saç çizgisi (θ: kafa etrafındaki açı, 0 = ön). P: ayrım. Değer R biriminde.
function sacCizgisi(T, th) {
  if (T.sacTip === 'erkek') return sacCizgisiErkek(th);
  const a = Math.abs(th), P = T.sacAyrim || 0;
  let y;
  if (a <= 1.0) {
    const kenar = th < P ? -0.28 : -0.36;
    const u = th < P ? (P - th) / (1.0 + P) : (th - P) / (1.0 - P);
    y = lerp(-0.97, kenar, Math.pow(clamp(u), 0.6)) + 0.025 * Math.abs(Math.sin(th * 9));
  } else if (a < 1.2) { const e = th < P ? -0.28 : -0.36; y = lerp(e, 2.0, ss((a - 1.0) / 0.2)); }
  else y = 2.0;
  return y;
}

function kafaCiz(ctx, T, d, L) {
  const R = T.R, yaw = d.yaw;
  const cy = Math.cos(yaw);
  const g = d.isik;
  const kafa = kafaYolu(T, yaw);
  const basortulu = T.sacTip === 'basortu';
  if (T.sacTip === 'erkek') for (const tar of [-1, 1]) { // kulaklar
    const a = tar * Math.PI / 2 + yaw, v = Math.cos(a);
    if (v < -0.5) continue;
    const kx = R * 0.97 * Math.sin(a), ky = 0.16 * R + (d.nod || 0) * 0.1 * R, sg = Math.sign(kx) || tar;
    const k = new Path2D(); k.ellipse(kx + sg * 0.1 * R, ky, 0.19 * R * (0.6 + 0.4 * Math.abs(Math.sin(a))), 0.29 * R, sg * 0.15, 0, TAU);
    boya(ctx, k, T.ten, { r: T.tenG, dx: g.dx * 0.06 * R, dy: g.dy * 0.06 * R }, KONTUR, L);
    ctx.beginPath(); ctx.arc(kx + sg * 0.1 * R, ky, 0.1 * R, sg > 0 ? -0.8 : Math.PI - 0.9, sg > 0 ? 0.9 : Math.PI + 0.8);
    ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = L * 0.6; ctx.stroke();
  }
  boya(ctx, kafa, T.ten, { r: T.tenG, dx: g.dx * 0.15 * R, dy: g.dy * 0.1 * R }, null, 0);
  if (cy > -0.05 && !basortulu) { // saçın alına düşen gölgesi
    ctx.save(); ctx.clip(kafa); ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const th = -Math.PI / 2 + Math.PI * i / 40 - yaw; const x = R * Math.sin(th + yaw), y = (Math.min(sacCizgisi(T, norm(th)), 0.6) + 0.13) * R; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.lineTo(R * 1.2, -R * 1.4); ctx.lineTo(-R * 1.2, -R * 1.4); ctx.closePath();
    ctx.fillStyle = rgba(T.tenG, 0.75); ctx.fill(); ctx.restore();
  }
  if (cy > -0.25) yuzCiz(ctx, T, d, L, kafa);
  ctx.lineWidth = L; ctx.strokeStyle = KONTUR; ctx.lineJoin = 'round'; ctx.stroke(kafa);
  if (basortulu) basortuCiz(ctx, T, d, L);
  else sacCiz(ctx, T, d, L);
  if (d.duvak > 0) {
    duvakCiz(ctx, T, d, L);
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = 0.34; ctx.beginPath(); ctx.rect(-3 * R, (0.42 + i * 0.13) * R, 6 * R, 6 * R); ctx.clip(); sacCiz(ctx, T, d, L); ctx.restore(); }
  }
}

function sacOlcu(T, d) {
  const k = d.kesik ? 1 : 0;
  return { on: k ? T.sacKesikOn : T.sacOn, arka: k ? T.sacKesikArka : T.sacArka, pürüz: k ? 0.16 : 0.05 };
}

// Ön saç: dış siluet ile yüzü çevreleyen saç çizgisi arasındaki bölge. Uçlar: düz (normal) ya da pürüzlü (kesik).
function sacCiz(ctx, T, d, L) {
  if (T.sacTip === 'erkek') return sacCizErkek(ctx, T, d, L);
  const R = T.R, yaw = d.yaw, sy = Math.sin(yaw);
  const O = sacOlcu(T, d);
  const yan = T.sacTip === 'kisa' ? 1.17 : T.sacTip === 'topuz' ? 1.08 : 1.1, ust = T.sacTip === 'kisa' ? 1.22 : T.sacTip === 'topuz' ? 1.14 : 1.18;
  const alt = O.on, ux = (T.sacTip === 'kisa' ? 1.36 : T.sacTip === 'topuz' ? 1.12 : 1.26) + (d.kesik ? 0.06 : 0);
  const sal = (d.sacSal || 0) * 0.1 * R;
  const kay = -sy * 0.1 * R;
  const p = new Path2D();
  const thR = Math.PI / 2 - yaw, thL = -Math.PI / 2 - yaw;
  const sx = yan * R, uxR = ux * R;
  const r = rng(T.ad.length * 31 + (d.kesik ? 7 : 0));
  const uc = (x0, x1, n) => { for (let i = 1; i <= n; i++) { const k = i / n; p.lineTo(lerp(x0, x1, k), alt * R + (i % 2 ? O.pürüz : -O.pürüz * 0.4) * R * (0.5 + r()) + (d.kesik ? (k - 0.5) * 0.18 * R : 0)); } };
  p.moveTo(-uxR + kay + sal, alt * R);
  p.bezierCurveTo(-sx * 1.06 + kay, (alt * 0.55) * R, -sx * 1.04 + kay, 0.1 * R, -sx + kay, -0.45 * R);
  p.bezierCurveTo(-sx * 0.98 + kay, -1.0 * R, -0.6 * R + kay, -ust * R, 0.05 * R + kay * 0.5, -ust * R);
  p.bezierCurveTo(0.65 * R + kay, -ust * R, sx * 0.98 + kay, -1.0 * R, sx + kay, -0.45 * R);
  p.bezierCurveTo(sx * 1.04 + kay, 0.1 * R, sx * 1.06 + kay, (alt * 0.55) * R, uxR + kay + sal, alt * R);
  const xr = R * Math.sin(thR + yaw);
  uc(uxR + kay + sal, xr + sal, d.kesik ? 6 : 4);
  const N = 64;
  for (let i = 0; i <= N; i++) {
    const th = thR - Math.PI * i / N;
    const y = Math.min(sacCizgisi(T, norm(th)), alt) * R;
    p.lineTo(R * 1.0 * Math.sin(th + yaw) + (y > 0.5 * R ? sal * clamp((y / R - 0.5) / 1.5) : 0), y);
  }
  const xl = -uxR + kay + sal;
  uc(R * Math.sin(thL + yaw) + sal, xl, d.kesik ? 6 : 4);
  p.closePath();
  const g = d.isik;
  boya(ctx, p, T.sac, { r: T.sacG, dx: g.dx * 0.2 * R, dy: g.dy * 0.12 * R }, KONTUR, L);
  ctx.save(); ctx.clip(p);
  const P = T.sacAyrim || 0;
  const px = R * Math.sin(P + yaw);
  ctx.lineCap = 'round';
  if (Math.cos(P + yaw) > 0) {
    ctx.strokeStyle = rgba(T.sacG, 0.75); ctx.lineWidth = L * 0.55;
    for (let i = -4; i <= 4; i++) {
      if (i === 0) continue;
      const th = P + i * 0.24; if (Math.cos(th + yaw) < 0.05) continue;
      const ex = R * Math.sin(th + yaw) * 1.06, ey = Math.min(sacCizgisi(T, norm(th)), alt) * R - 0.06 * R;
      const bx = px + (ex - px) * 0.18;
      ctx.beginPath(); ctx.moveTo(bx, -1.0 * R); ctx.quadraticCurveTo(lerp(bx, ex, 0.6), -1.02 * R + (ey + R) * 0.25, ex * 1.02, Math.min(ey + (Math.abs(i) > 2 ? alt * 0.4 * R : 0), alt * R - 0.1 * R)); ctx.stroke();
    }
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.7;
    ctx.beginPath(); ctx.moveTo(px, sacCizgisi(T, P) * R + 0.02 * R); ctx.lineTo(px + 0.02 * R, -1.08 * R); ctx.stroke();
  } else {
    ctx.strokeStyle = rgba(T.sacG, 0.7); ctx.lineWidth = L * 0.55;
    for (let i = 0; i < 7; i++) { const x = (-0.9 + i * 0.3) * R; ctx.beginPath(); ctx.moveTo(x * 0.4, -1.05 * R); ctx.quadraticCurveTo(x * 1.0, 0.2 * R, x * 1.08 + sal, alt * R); ctx.stroke(); }
  }
  ctx.strokeStyle = rgba(T.sacP, 0.85); ctx.lineWidth = L * 1.2;
  ctx.beginPath(); ctx.ellipse(kay * 0.6 + sy * 0.15 * R, -0.42 * R, R * 0.8, R * 0.52, 0, Math.PI * 1.18, Math.PI * 1.42); ctx.stroke();
  ctx.lineWidth = L * 0.8;
  ctx.beginPath(); ctx.ellipse(kay * 0.6 + sy * 0.15 * R, -0.42 * R, R * 0.8, R * 0.52, 0, Math.PI * 1.5, Math.PI * 1.62); ctx.stroke();
  ctx.restore();
}

// Erkek kısa saç: dış siluet + saç çizgisi, ayrımdan çıkan teller
function sacCizErkek(ctx, T, d, L) {
  const R = T.R, yaw = d.yaw, sy = Math.sin(yaw), kay = -sy * 0.1 * R, g = d.isik;
  const ust = 1.24, sx = 1.09 * R;
  const thR = Math.PI / 2 - yaw, thL = -Math.PI / 2 - yaw;
  const yR = sacCizgisiErkek(norm(thR)) * R, yL = sacCizgisiErkek(norm(thL)) * R;
  const p = new Path2D();
  p.moveTo(-sx + kay, yL);
  p.bezierCurveTo(-sx * 1.04 + kay, -0.7 * R, -0.66 * R + kay, -ust * R - 0.02 * R, -0.12 * R + kay * 0.5, -ust * R - 0.04 * R);
  p.bezierCurveTo(0.5 * R + kay * 0.5, -ust * R + 0.02 * R, sx * 1.04 + kay, -0.72 * R, sx + kay, yR);
  for (let i = 0; i <= 64; i++) { const th = thR - Math.PI * i / 64; p.lineTo(R * Math.sin(th + yaw), sacCizgisiErkek(norm(th)) * R); }
  p.closePath();
  boya(ctx, p, T.sac, { r: T.sacG, dx: g.dx * 0.2 * R, dy: g.dy * 0.12 * R }, KONTUR, L);
  ctx.save(); ctx.clip(p); ctx.lineCap = 'round';
  const P = -0.5, px = R * Math.sin(P + yaw);
  if (Math.cos(P + yaw) > 0) {
    ctx.strokeStyle = rgba(T.sacG, 0.75); ctx.lineWidth = L * 0.55;
    for (let i = -3; i <= 4; i++) {
      if (i === 0) continue;
      const th = P + i * 0.24; if (Math.cos(th + yaw) < 0.05) continue;
      const ex = R * Math.sin(th + yaw), ey = sacCizgisiErkek(norm(th)) * R - 0.06 * R, bx = px + (ex - px) * 0.18;
      ctx.beginPath(); ctx.moveTo(bx, -1.0 * R); ctx.quadraticCurveTo(lerp(bx, ex, 0.6), -1.02 * R + (ey + R) * 0.25, ex, Math.min(ey, 0.3 * R)); ctx.stroke();
    }
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.7;
    ctx.beginPath(); ctx.moveTo(px, sacCizgisiErkek(P) * R + 0.02 * R); ctx.lineTo(px + 0.02 * R, -1.04 * R); ctx.stroke();
  } else {
    ctx.strokeStyle = rgba(T.sacG, 0.7); ctx.lineWidth = L * 0.55;
    for (let i = 0; i < 7; i++) { const x = (-0.9 + i * 0.3) * R; ctx.beginPath(); ctx.moveTo(x * 0.4, -1.05 * R); ctx.quadraticCurveTo(x, 0.2 * R, x * 1.08, 0.8 * R); ctx.stroke(); }
  }
  ctx.strokeStyle = rgba(T.sacP, 0.85); ctx.lineWidth = L * 1.2;
  ctx.beginPath(); ctx.ellipse(kay * 0.6 + sy * 0.15 * R, -0.42 * R, R * 0.78, R * 0.5, 0, Math.PI * 1.18, Math.PI * 1.42); ctx.stroke();
  ctx.restore();
}

// Arka saç (boynun ve gövdenin arkasında). Uzun saçta bele kadar iner. Topuzda ensede düğüm.
function arkaSacCiz(ctx, T, d, L) {
  if (T.sacTip === 'basortu' || T.sacTip === 'erkek') return;
  if (T.sacTip === 'topuz') {
    const R = T.R, g = d.isik, kay = -Math.sin(d.yaw) * 0.25 * R;
    const b = new Path2D(); b.ellipse(kay + 0.08 * R, -1.18 * R, 0.5 * R, 0.42 * R, 0.15, 0, TAU);
    boya(ctx, b, karis(T.sacG, T.sac, 0.5), { r: T.sacG, dx: g.dx * 0.15 * R, dy: 0 }, KONTUR, L);
    ctx.save(); ctx.clip(b); ctx.strokeStyle = rgba(T.sacP, 0.7); ctx.lineWidth = L * 0.6;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(kay + 0.08 * R, -1.18 * R, (0.12 + i * 0.1) * R, -2.4 + i * 0.5, -0.4 + i * 0.4); ctx.stroke(); }
    ctx.restore();
  }
  const R = T.R, g = d.isik, sal = (d.sacSal || 0) * 0.1 * R, kay = -Math.sin(d.yaw) * 0.1 * R;
  const O = sacOlcu(T, d), A = O.arka;
  const gen = T.sacTip === 'kisa' ? 1.3 : 1.24 + Math.min(0.25, (A - 2) * 0.08);
  const p = new Path2D();
  p.moveTo(-R * 1.0 + kay, -0.2 * R);
  p.lineTo(R * 1.0 + kay, -0.2 * R);
  p.bezierCurveTo(R * 1.12 + kay, 0.8 * R, R * gen + sal, A * 0.6 * R, R * gen * 0.98 + sal, A * R);
  const r = rng(T.ad.length * 13 + (d.kesik ? 5 : 0)), n = d.kesik ? 9 : 6;
  for (let i = 1; i < n; i++) { const k = i / n; p.lineTo(lerp(R * gen * 0.98, -R * gen * 0.98, k) + sal, A * R + (i % 2 ? 1 : -0.4) * O.pürüz * R * (0.6 + r()) - (d.kesik ? 0 : Math.sin(k * PI) * -0.12 * R)); }
  p.lineTo(-R * gen * 0.98 + sal, A * R);
  p.bezierCurveTo(-R * gen + sal, A * 0.6 * R, -R * 1.12 + kay, 0.8 * R, -R * 1.0 + kay, -0.2 * R);
  p.closePath();
  boya(ctx, p, karis(T.sacG, T.sac, 0.3), { r: T.sacG, dx: g.dx * 0.25 * R, dy: 0 }, KONTUR, L);
  if (A > 2.5) { // uzun saçta tel çizgileri
    ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(T.sacG, 0.6); ctx.lineWidth = L * 0.5;
    for (let i = -3; i <= 3; i++) { const x = i * 0.32 * R; ctx.beginPath(); ctx.moveTo(x * 0.8, 0.6 * R); ctx.quadraticCurveTo(x * 1.1 + sal, A * 0.6 * R, x * 1.15 + sal, A * R); ctx.stroke(); }
    ctx.restore();
  }
}

// Başörtüsü: yüzü çerçeveler, çenenin altından göğse iner. Desenli.
function basortuCiz(ctx, T, d, L) {
  const R = T.R, yaw = d.yaw, sy = Math.sin(yaw), cy = Math.cos(yaw), U = T.kafaUzun;
  const g = d.isik, kay = sy * 0.12 * R, sal = (d.sacSal || 0) * 0.06 * R;
  const dis = new Path2D();
  dis.moveTo(0 + kay * 0.3, -1.3 * R);
  dis.bezierCurveTo(0.78 * R, -1.3 * R, 1.2 * R, -0.9 * R, 1.2 * R, -0.15 * R);
  dis.bezierCurveTo(1.22 * R, 0.55 * R, 1.18 * R, 1.05 * R, 1.42 * R + sal, 1.75 * R);
  dis.bezierCurveTo(1.58 * R + sal, 2.2 * R, 1.45 * R + sal, 2.55 * R, 0.95 * R + sal, 2.75 * R);
  dis.quadraticCurveTo(0.15 * R + sal, 3.15 * R, -0.95 * R + sal, 2.75 * R);
  dis.bezierCurveTo(-1.45 * R + sal, 2.55 * R, -1.58 * R + sal, 2.2 * R, -1.42 * R + sal, 1.75 * R);
  dis.bezierCurveTo(-1.18 * R, 1.05 * R, -1.22 * R, 0.55 * R, -1.2 * R, -0.15 * R);
  dis.bezierCurveTo(-1.2 * R, -0.9 * R, -0.78 * R, -1.3 * R, 0 + kay * 0.3, -1.3 * R);
  dis.closePath();
  const p = new Path2D(); p.addPath(dis);
  const yuzAcik = cy > 0.05;
  const delik = new Path2D();
  if (yuzAcik) { // yüz açıklığı
    const ox = sy * 0.2 * R, w = 0.95 * R * (0.55 + 0.45 * cy);
    delik.moveTo(ox, -0.74 * R);
    delik.bezierCurveTo(ox + w * 0.75, -0.76 * R, ox + w * 1.02, -0.3 * R, ox + w * 1.0, 0.25 * R);
    delik.bezierCurveTo(ox + w * 0.98, 0.72 * R * U, ox + w * 0.58, 1.06 * R * U, ox, 1.1 * R * U);
    delik.bezierCurveTo(ox - w * 0.58, 1.06 * R * U, ox - w * 0.98, 0.72 * R * U, ox - w * 1.0, 0.25 * R);
    delik.bezierCurveTo(ox - w * 1.02, -0.3 * R, ox - w * 0.75, -0.76 * R, ox, -0.74 * R);
    delik.closePath();
    p.addPath(delik);
  }
  if (yuzAcik) { // örtünün altından görünen saç
    ctx.save(); ctx.clip(delik); const ox = sy * 0.2 * R;
    const sp = new Path2D(); sp.moveTo(ox - 0.95 * R, -0.2 * R); sp.quadraticCurveTo(ox - 0.6 * R, -0.62 * R, ox - 0.05 * R, -0.5 * R); sp.quadraticCurveTo(ox + 0.6 * R, -0.66 * R, ox + 0.95 * R, -0.24 * R); sp.lineTo(ox + R, -0.9 * R); sp.lineTo(ox - R, -0.9 * R); sp.closePath();
    boya(ctx, sp, T.sac, { r: T.sacG, dx: g.dx * 0.1 * R, dy: 0 }, KONTUR, L * 0.8);
    ctx.strokeStyle = rgba('#8a7a70', 0.8); ctx.lineWidth = L * 0.5; ctx.beginPath(); ctx.moveTo(ox - 0.5 * R, -0.58 * R); ctx.quadraticCurveTo(ox - 0.3 * R, -0.7 * R, ox - 0.1 * R, -0.62 * R); ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.fillStyle = T.basortu; ctx.fill(p, 'evenodd');
  ctx.clip(p, 'evenodd');
  // gölge (ışığın tersi)
  ctx.save(); ctx.translate(-g.dx * 0.25 * R, -g.dy * 0.1 * R); ctx.fillStyle = T.basortuG; ctx.globalAlpha = 0.9;
  const ters = new Path2D(); ters.rect(-4 * R, -4 * R, 8 * R, 8 * R); ters.addPath(dis); ctx.fill(ters, 'evenodd'); ctx.restore();
  // desen: küçük çiçekler
  ctx.fillStyle = rgba(T.basortuDesen, 0.55);
  for (let iy = -6; iy < 14; iy++) for (let ix = -8; ix < 8; ix++) {
    const x = (ix + (iy % 2) * 0.5) * 0.36 * R, y = iy * 0.3 * R;
    ctx.beginPath(); ctx.arc(x, y, 0.045 * R, 0, TAU); ctx.fill();
    if ((ix + iy) % 3 === 0) { for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k * PI / 2) * 0.06 * R, y + Math.sin(k * PI / 2) * 0.06 * R, 0.03 * R, 0, TAU); ctx.fill(); } }
  }
  // kıvrımlar
  ctx.strokeStyle = rgba(T.basortuG, 0.9); ctx.lineWidth = L * 0.6; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 0.55 * R, 1.15 * R); ctx.quadraticCurveTo(s * 0.8 * R, 1.9 * R, s * 0.62 * R, 2.7 * R); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 1.0 * R, 0.9 * R); ctx.quadraticCurveTo(s * 1.25 * R, 1.6 * R, s * 1.2 * R, 2.3 * R); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-0.15 * R, 1.25 * R); ctx.quadraticCurveTo(0.05 * R, 2.0 * R, -0.05 * R, 2.95 * R); ctx.stroke();
  ctx.restore();
  ctx.lineWidth = L; ctx.strokeStyle = KONTUR; ctx.lineJoin = 'round';
  ctx.stroke(dis); if (yuzAcik) ctx.stroke(delik);
  // çenenin altında iğne
  if (yuzAcik) { const ox = sy * 0.2 * R; const ig = new Path2D(); ig.arc(ox - 0.28 * R, 1.18 * R, 0.07 * R, 0, TAU); boya(ctx, ig, '#e2b955', null, KONTUR, L * 0.6); }
}

// Kırmızı duvak: tül, saçın üstünden omuzlara iner; kenarında sırma ve pullar.
function duvakCiz(ctx, T, d, L) {
  const R = T.R, a = clamp(d.duvak), kay = -Math.sin(d.yaw) * 0.1 * R, sal = (d.sacSal || 0) * 0.08 * R;
  const p = new Path2D();
  p.moveTo(-1.32 * R + kay, -0.2 * R);
  p.bezierCurveTo(-1.3 * R + kay, -1.25 * R, -0.6 * R, -1.42 * R, 0, -1.42 * R);
  p.bezierCurveTo(0.6 * R, -1.42 * R, 1.3 * R + kay, -1.25 * R, 1.32 * R + kay, -0.2 * R);
  p.bezierCurveTo(1.45 * R + sal, 1.2 * R, 1.75 * R + sal, 2.4 * R, 1.9 * R + sal, 3.4 * R);
  p.lineTo(1.18 * R + sal, 3.25 * R);
  p.bezierCurveTo(1.12 * R, 2.1 * R, 1.02 * R, 0.6 * R, 0.98 * R + kay, -0.55 * R);
  p.bezierCurveTo(0.8 * R, -1.02 * R, -0.8 * R, -1.02 * R, -0.98 * R + kay, -0.55 * R);
  p.bezierCurveTo(-1.02 * R, 0.6 * R, -1.12 * R, 2.1 * R, -1.18 * R + sal, 3.25 * R);
  p.lineTo(-1.9 * R + sal, 3.4 * R);
  p.bezierCurveTo(-1.75 * R + sal, 2.4 * R, -1.45 * R + sal, 1.2 * R, -1.32 * R + kay, -0.2 * R);
  p.closePath();
  const beyaz = d.duvakTip === 'beyaz';
  ctx.save(); ctx.globalAlpha = (beyaz ? 0.5 : 0.72) * a;
  boya(ctx, p, beyaz ? '#ffffff' : '#c8142c', { r: beyaz ? '#d8dde6' : '#8a0d1e', dx: d.isik.dx * 0.25 * R, dy: 0 }, null, 0);
  ctx.globalAlpha = a;
  ctx.lineWidth = L * 0.8; ctx.strokeStyle = beyaz ? rgba('#9aa0ac', 0.7) : rgba('#5a0812', 0.9); ctx.stroke(p);
  if (beyaz) { // tülde ince desen
    ctx.save(); ctx.clip(p); ctx.fillStyle = rgba('#ffffff', 0.55);
    for (let i = -6; i < 7; i++) for (let j = -2; j < 9; j++) { ctx.beginPath(); ctx.arc(i * 0.32 * R + (j % 2) * 0.16 * R, j * 0.42 * R, 0.035 * R, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // ön kenar (kırmızı duvakta sırma, beyazda dantel)
  ctx.strokeStyle = beyaz ? '#efe8dc' : '#e8c25a'; ctx.lineWidth = L * (beyaz ? 2.2 : 1.6);
  ctx.beginPath(); ctx.moveTo(-1.18 * R + sal, 3.25 * R);
  ctx.bezierCurveTo(-1.12 * R, 2.1 * R, -1.02 * R, 0.6 * R, -0.98 * R + kay, -0.55 * R);
  ctx.bezierCurveTo(-0.8 * R, -1.02 * R, 0.8 * R, -1.02 * R, 0.98 * R + kay, -0.55 * R);
  ctx.bezierCurveTo(1.02 * R, 0.6 * R, 1.12 * R, 2.1 * R, 1.18 * R + sal, 3.25 * R); ctx.stroke();
  // pullar
  const t = d.t || 0;
  for (let i = 0; i <= 14; i++) {
    const k = i / 14, ang = PI * (1 - k);
    const x = Math.cos(ang) * 1.02 * R + kay * 0.5, y = -Math.sin(ang) * 0.95 * R - 0.35 * R;
    const pir = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
    ctx.fillStyle = beyaz ? karis('#dfe3ea', '#ffffff', pir) : karis('#c99a35', '#fff3c4', pir * 0.7);
    ctx.beginPath(); ctx.arc(x, y, (beyaz ? 0.05 : 0.07) * R, 0, TAU); ctx.fill();
  }
  if (beyaz) { // gümüş taç
    ctx.strokeStyle = '#c9ced8'; ctx.lineWidth = L * 1.4; ctx.beginPath(); ctx.ellipse(0, -0.98 * R, 0.62 * R, 0.16 * R, 0, PI, TAU); ctx.stroke();
    for (let i = 0; i < 5; i++) { const x = (-0.44 + i * 0.22) * R, h = (i === 2 ? 0.3 : 0.18) * R; ctx.beginPath(); ctx.moveTo(x - 0.06 * R, -1.08 * R); ctx.lineTo(x, -1.08 * R - h); ctx.lineTo(x + 0.06 * R, -1.08 * R); ctx.stroke();
      ctx.fillStyle = karis('#e8ecf4', '#ffffff', 0.5 + 0.5 * Math.sin(t * 4 + i)); ctx.beginPath(); ctx.arc(x, -1.08 * R - h, 0.04 * R, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}

function gozCiz(ctx, T, d, L, ex, ey, sx, taraf) {
  const R = T.R, w = T.gozW * R, ac = d.ifade.gozAc;
  let h = T.gozH * R * ac;
  const kir = clamp(Math.max(d.kirp, ac < 0.6 ? (0.6 - ac) * 0.6 : 0));
  const ic = -taraf;
  const iX = ex + ic * w * sx, dX = ex - ic * w * sx;
  const iY = ey + 0.12 * h, dY = ey - 0.02 * h - T.kirpik * 0.08 * h;
  const ustY = ey - h * 1.02, altY = ey + h * 0.82 - (ac < 0.9 ? (0.9 - ac) * 0.5 * h : 0);
  const kapakY = lerp(ustY, altY - 0.1 * h, kir);
  const ustYol = (yy) => { ctx.moveTo(iX, iY); ctx.bezierCurveTo(lerp(iX, ex, 0.2), yy, lerp(dX, ex, 0.25), yy - 0.05 * h, dX, dY); };
  const goz = new Path2D();
  goz.moveTo(iX, iY); goz.bezierCurveTo(lerp(iX, ex, 0.2), kapakY, lerp(dX, ex, 0.25), kapakY - 0.05 * h, dX, dY);
  goz.bezierCurveTo(lerp(dX, ex, 0.3), altY, lerp(iX, ex, 0.35), altY, iX, iY); goz.closePath();
  if (kir < 0.93) {
    ctx.save(); ctx.clip(goz);
    ctx.fillStyle = d.gozyasi > 0.3 ? '#fbeeee' : '#fbf7f2'; ctx.fillRect(ex - w * 2, ey - h * 2, w * 4, h * 4);
    const ir = w * 0.66, lx = (d.bakX || 0) * w * 0.42 * sx, ly = (d.bakY || 0) * h * 0.32;
    const ix = ex + lx, iy = ey + ly + 0.06 * h;
    const gr = ctx.createLinearGradient(0, iy - ir, 0, iy + ir);
    gr.addColorStop(0, T.irisK); gr.addColorStop(0.55, T.iris); gr.addColorStop(1, karis(T.iris, '#ffffff', 0.18));
    ctx.beginPath(); ctx.ellipse(ix, iy, ir * sx, ir, 0, 0, TAU); ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = L * 0.45; ctx.strokeStyle = rgba(T.irisK, 0.9); ctx.stroke();
    const pr = ir * 0.42 * d.ifade.gozbebek;
    ctx.beginPath(); ctx.ellipse(ix, iy, pr * sx, pr, 0, 0, TAU); ctx.fillStyle = '#16100e'; ctx.fill();
    if (!d.bosGoz) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(ix - ir * 0.34 * sx, iy - ir * 0.38, ir * 0.27 * sx, ir * 0.27, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(ix + ir * 0.33 * sx, iy + ir * 0.33, ir * 0.11 * sx, ir * 0.11, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (d.gozyasi > 0) { // dolan göz: alt kapakta parlak su çizgisi
      ctx.fillStyle = rgba('#cfe8ff', 0.55 * d.gozyasi);
      ctx.beginPath(); ctx.ellipse(ex, altY - 0.05 * h, w * 0.9, h * 0.22 * d.gozyasi, 0, 0, TAU); ctx.fill();
    }
    ctx.beginPath(); ustYol(kapakY + 0.28 * h); ctx.lineTo(dX, ey - h * 3); ctx.lineTo(iX, ey - h * 3); ctx.closePath();
    ctx.fillStyle = 'rgba(70,55,60,0.22)'; ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(lerp(iX, dX, 0.3), lerp(iY, altY, 0.7)); ctx.quadraticCurveTo(lerp(iX, dX, 0.65), altY + 0.05 * h, dX, dY);
    ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = L * 0.55; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(iX, iY); ctx.bezierCurveTo(lerp(iX, ex, 0.2), kapakY, lerp(dX, ex, 0.25), kapakY - 0.05 * h, dX, dY);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * (1.25 + T.kirpik * 0.35); ctx.stroke();
    if (T.kirpik) {
      ctx.beginPath(); ctx.moveTo(dX, dY); ctx.quadraticCurveTo(dX - ic * 0.15 * w * sx, dY - 0.2 * h, dX - ic * 0.32 * w * sx, dY - 0.34 * h);
      ctx.lineWidth = L * 0.9 * T.kirpik; ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(lerp(iX, ex, 0.25), ustY - 0.28 * h - kir * 0.1 * h); ctx.quadraticCurveTo(ex, ustY - 0.42 * h, lerp(dX, ex, 0.15), ustY - 0.22 * h);
    ctx.strokeStyle = rgba(KONTUR, 0.32); ctx.lineWidth = L * 0.5; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(iX, iY); ctx.quadraticCurveTo(ex, altY - 0.25 * h + (d.ifade.gulus > 0.5 ? -0.3 * h : 0), dX, dY);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 1.15; ctx.stroke();
    if (T.kirpik) { ctx.beginPath(); ctx.moveTo(dX, dY); ctx.lineTo(dX - ic * 0.2 * w * sx, dY + 0.15 * h); ctx.lineWidth = L * 0.8; ctx.stroke(); }
  }
  if (T.yasli) { // göz altı ve kaz ayağı
    ctx.strokeStyle = rgba(KONTUR, 0.38); ctx.lineWidth = L * 0.5;
    ctx.beginPath(); ctx.moveTo(lerp(iX, dX, 0.2), altY + 0.35 * h); ctx.quadraticCurveTo(ex, altY + 0.62 * h, lerp(iX, dX, 0.85), altY + 0.3 * h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dX - ic * 0.12 * w * sx, dY + 0.1 * h); ctx.lineTo(dX - ic * 0.38 * w * sx, dY + 0.3 * h); ctx.stroke();
  }
}

function kasCiz(ctx, T, d, L, ex, ey, sx, taraf) {
  const R = T.R, f = d.ifade, w = T.gozW * R;
  const ic = -taraf;
  const baz = ey - T.gozH * R * 1.0 - 0.2 * R - f.kasY * 0.13 * R - (f.gozAc - 1) * 0.12 * R;
  const icX = ex + ic * w * 1.0 * sx - ic * f.kasCat * 0.06 * R * sx, disX = ex - ic * w * 1.15 * sx;
  const icY = baz + f.kasCat * 0.13 * R - f.kasUzgun * 0.16 * R + 0.02 * R;
  const disY = baz + 0.05 * R + f.kasUzgun * 0.05 * R - f.kasCat * 0.03 * R;
  const tepeY = baz - 0.07 * R - f.kasY * 0.03 * R + f.kasUzgun * 0.02 * R;
  const k = T.kasKalin * 0.11 * R;
  const p = new Path2D();
  p.moveTo(icX, icY - k * 0.55);
  p.quadraticCurveTo(lerp(icX, disX, 0.45), tepeY - k * 0.5, disX, disY);
  p.quadraticCurveTo(lerp(icX, disX, 0.5), tepeY + k * 0.65, icX, icY + k * 0.55);
  p.closePath();
  ctx.fillStyle = T.kas; ctx.fill(p);
  ctx.lineWidth = L * 0.35; ctx.strokeStyle = T.kas; ctx.stroke(p);
}

function agizCiz(ctx, T, d, L, mx, my, sx) {
  const R = T.R, f = d.ifade;
  const a = d.agiz || { acik: 0, sekil: 'X' };
  const ac = clamp(a.acik);
  const sek = a.sekil;
  const SH = { A: [1.0, 0.5], E: [1.12, 0.3], I: [0.92, 0.24], O: [0.66, 0.44], U: [0.48, 0.32], C: [0.82, 0.26], S: [0.9, 0.14], F: [0.86, 0.13], M: [0.85, 0.02], X: [0.85, 0.1] };
  const sh = SH[sek] || SH.X;
  const gw = 0.32 * R * sx;
  const w = gw * lerp(1, sh[0], clamp(ac * 1.6)) * (1 + 0.14 * Math.max(0, f.gulus));
  const h = sh[1] * R * ac * 0.95;
  const kose = -f.gulus * 0.09 * R;
  const dud = T.dudak || '#c9837c';
  if (h < 0.035 * R) {
    ctx.beginPath(); ctx.moveTo(mx - w * 0.5, my + kose);
    ctx.quadraticCurveTo(mx, my + f.gulus * 0.07 * R + 0.01 * R, mx + w * 0.5, my + kose);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.95; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx - w * 0.18, my + 0.13 * R); ctx.quadraticCurveTo(mx, my + 0.17 * R, mx + w * 0.18, my + 0.13 * R); ctx.strokeStyle = rgba(dud, 0.6); ctx.lineWidth = L * 0.6; ctx.stroke();
    if (T.yasli) { // gülüş çizgileri
      ctx.strokeStyle = rgba(KONTUR, 0.32); ctx.lineWidth = L * 0.55;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mx + s * w * 0.75, my - 0.32 * R); ctx.quadraticCurveTo(mx + s * w * 0.95, my - 0.05 * R, mx + s * w * 0.72, my + 0.12 * R); ctx.stroke(); }
    }
    return;
  }
  const ust = my - h * 0.18, alt = my + h * 0.82;
  const yuvarlak = (sek === 'O' || sek === 'U') ? 0.55 : 0.15;
  const p = new Path2D();
  p.moveTo(mx - w * 0.5, my + kose * 0.6);
  p.bezierCurveTo(mx - w * 0.38, ust - h * yuvarlak * 0.3, mx + w * 0.38, ust - h * yuvarlak * 0.3, mx + w * 0.5, my + kose * 0.6);
  p.bezierCurveTo(mx + w * (0.48 - yuvarlak * 0.1), alt + h * 0.1, mx - w * (0.48 - yuvarlak * 0.1), alt + h * 0.1, mx - w * 0.5, my + kose * 0.6);
  p.closePath();
  ctx.fillStyle = '#4b1b22'; ctx.fill(p);
  ctx.save(); ctx.clip(p);
  ctx.beginPath(); ctx.ellipse(mx, alt + h * 0.12, w * 0.32, h * 0.42, 0, 0, TAU); ctx.fillStyle = '#c56d6b'; ctx.fill();
  if (sek !== 'O' && sek !== 'U') { ctx.fillStyle = '#fbf7f0'; ctx.fillRect(mx - w * 0.42, ust - h, w * 0.84, h * (sek === 'S' || sek === 'F' ? 1.55 : 1.24)); }
  ctx.restore();
  ctx.lineWidth = L * 0.9; ctx.strokeStyle = KONTUR; ctx.lineJoin = 'round'; ctx.stroke(p);
  ctx.beginPath(); ctx.moveTo(mx - w * 0.2, alt + h * 0.22 + 0.06 * R); ctx.quadraticCurveTo(mx, alt + h * 0.3 + 0.08 * R, mx + w * 0.2, alt + h * 0.22 + 0.06 * R); ctx.strokeStyle = rgba(dud, 0.55); ctx.lineWidth = L * 0.55; ctx.stroke();
}

function yuzCiz(ctx, T, d, L, kafa) {
  const R = T.R, yaw = d.yaw, nod = d.nod || 0;
  const g = d.isik;
  ctx.save(); ctx.clip(kafa);
  const ny = nod * 0.22 * R;
  if (T.yanak) for (const tar of [-1, 1]) {
    const a = tar * 0.78 + yaw, v = Math.cos(a); if (v < 0.1) continue;
    ctx.save(); ctx.globalAlpha = (0.22 + (d.yanakKizar || 0) * 0.25) * v; ctx.fillStyle = T.yanak;
    ctx.beginPath(); ctx.ellipse(R * 0.93 * Math.sin(a), 0.5 * R + ny, 0.17 * R * v, 0.1 * R, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  const gozler = [];
  for (const tar of [-1, 1]) {
    const a = tar * 0.5 + yaw, v = Math.cos(a); if (v < 0.12) continue;
    const sx = Math.pow(v, 0.8);
    const ex = R * 0.98 * Math.sin(a), ey = T.gozY * R + ny;
    gozCiz(ctx, T, d, L, ex, ey, sx, tar);
    kasCiz(ctx, T, d, L, ex, ey, sx, tar);
    gozler.push([ex, ey, sx]);
  }
  // burun
  {
    const v = Math.cos(yaw);
    if (v > 0.05) {
      const nx = R * 1.06 * Math.sin(yaw), nyy = 0.47 * R + ny;
      const yon = Math.abs(yaw) < 0.08 ? -g.dx || 1 : -Math.sign(yaw);
      ctx.beginPath();
      ctx.moveTo(nx + yon * -0.02 * R, nyy - 0.2 * R);
      ctx.quadraticCurveTo(nx - yon * 0.1 * R, nyy + 0.04 * R, nx - yon * 0.01 * R, nyy + 0.07 * R);
      ctx.strokeStyle = rgba(KONTUR, T.yasli ? 0.7 : 0.55); ctx.lineWidth = L * 0.75; ctx.lineCap = 'round'; ctx.stroke();
      ctx.fillStyle = rgba(T.tenG, 0.7); ctx.beginPath(); ctx.ellipse(nx + 0.02 * R * Math.sign(g.dx || 1), nyy + 0.1 * R, 0.1 * R * v, 0.035 * R, 0, 0, TAU); ctx.fill();
    }
  }
  {
    const v = Math.cos(yaw);
    if (v > 0.1) agizCiz(ctx, T, d, L, R * 0.93 * Math.sin(yaw), 0.71 * R * T.kafaUzun + ny, Math.pow(v, 0.7));
  }
  // gözyaşı izleri
  if (d.gozyasi > 0.35) {
    const k = clamp((d.gozyasi - 0.35) / 0.65), t = d.t || 0;
    for (const [ex, ey, sx] of gozler) {
      const x0 = ex + (ex > 0 ? -0.02 : 0.02) * R, y0 = ey + T.gozH * R * 0.8;
      const boyY = 0.75 * R * k;
      ctx.strokeStyle = rgba('#9fd0f5', 0.8); ctx.lineWidth = L * 1.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + (ex > 0 ? 0.04 : -0.04) * R, y0 + boyY * 0.5, x0 + (ex > 0 ? 0.02 : -0.02) * R, y0 + boyY); ctx.stroke();
      ctx.strokeStyle = rgba('#ffffff', 0.7); ctx.lineWidth = L * 0.5; ctx.stroke();
      const dy = (((t * 0.6 + ex / R) % 1) + 1) % 1 * boyY;
      ctx.fillStyle = rgba('#bfe2ff', 0.9); ctx.beginPath(); ctx.ellipse(x0 + 0.02 * R, y0 + dy, 0.045 * R, 0.065 * R, 0, 0, TAU); ctx.fill();
    }
  }
  if (T.yasli) { // alın çizgisi (başörtüsü altında hafif)
    ctx.strokeStyle = rgba(KONTUR, 0.16); ctx.lineWidth = L * 0.45;
    ctx.beginPath(); ctx.moveTo(-0.32 * R + Math.sin(yaw) * R * 0.5, -0.38 * R + ny * 0.3); ctx.quadraticCurveTo(Math.sin(yaw) * R * 0.5, -0.44 * R, 0.32 * R + Math.sin(yaw) * R * 0.5, -0.38 * R); ctx.stroke();
  }
  ctx.restore();
}

/* =========================================================================
   GÖVDE + KOLLAR + BACAKLAR / ETEK
   d: { x, y, s, zoom, govdeYaw, yaw, egim, nod, otur, yuru, faz, adimX, nefes, eller{sol,sag}, ifade, bakX, bakY, kirp, agiz,
        isik{dx,dy}, sacSal, golgeAlfa, kesik, duvak, gozyasi, kiyafet }
   eller.sol/sag: { x, y (omuzdan aşağı cm), tip:'acik'|'yumruk'|'avuc', on:bool }
   ========================================================================= */
function elCiz(ctx, T, L, el, ang, tar, tip, K, ip) {
  const es = T.el;
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(ang - Math.PI / 2);
  const p = new Path2D();
  if (tip === 'yumruk') p.roundRect(-0.46 * es, -0.05 * es, 0.92 * es, 0.85 * es, 0.34 * es);
  else {
    p.moveTo(-0.4 * es, -0.05 * es);
    p.lineTo(-0.45 * es, 0.52 * es);
    p.quadraticCurveTo(-0.44 * es, 1.02 * es, -0.04 * es, 1.04 * es);
    p.quadraticCurveTo(0.4 * es, 1.02 * es, 0.43 * es, 0.56 * es);
    p.lineTo(0.4 * es, -0.05 * es); p.closePath();
  }
  boya(ctx, p, T.ten, { r: T.tenG, dx: 0.12 * es * tar, dy: 0 }, KONTUR, L);
  if (tip === 'kinali') { ctx.save(); ctx.clip(p); ctx.fillStyle = rgba('#b5461f', 0.85); ctx.beginPath(); ctx.ellipse(0, 0.55 * es, 0.3 * es, 0.32 * es, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = L * 0.55; ctx.lineCap = 'round';
  if (tip !== 'yumruk') for (const fx of [-0.15, 0.12]) { ctx.beginPath(); ctx.moveTo(fx * es, 0.68 * es); ctx.lineTo(fx * es + 0.01 * es, 0.95 * es); ctx.stroke(); }
  const th = new Path2D(); th.ellipse(-tar * 0.44 * es, 0.34 * es, 0.15 * es, 0.32 * es, -tar * 0.35, 0, TAU);
  boya(ctx, th, T.ten, { r: T.tenG, dx: 0.05 * es, dy: 0 }, KONTUR, L * 0.85);
  if (K && K.desen === 'sirma') { ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = L * 1.4; ctx.beginPath(); ctx.moveTo(-0.5 * es, -0.12 * es); ctx.lineTo(0.5 * es, -0.12 * es); ctx.stroke(); }
  if (ip) { ctx.strokeStyle = '#c0141f'; ctx.lineWidth = L * 1.5; ctx.beginPath(); ctx.moveTo(-0.46 * es, -0.02 * es); ctx.quadraticCurveTo(0, 0.06 * es, 0.46 * es, -0.02 * es); ctx.stroke();
    ctx.lineWidth = L * 0.9; ctx.beginPath(); ctx.moveTo(0.3 * es, 0.02 * es); ctx.lineTo(0.42 * es, 0.32 * es); ctx.moveTo(0.3 * es, 0.02 * es); ctx.lineTo(0.18 * es, 0.3 * es); ctx.stroke(); }
  ctx.restore();
}

function karakterCiz(ctx, T, d) {
  const K = KIYAFET[d.kiyafet || T.kiyafet || 'selin'];
  const S = d.s * (d.zoom || 1);
  const L = cizgiPx(S) / S;
  const g = d.isik || { dx: 1, dy: 0.4 };
  const by = d.govdeYaw || 0, sb = Math.sin(by), arka = Math.cos(by) < 0;
  const yaw = d.yaw ?? by;
  const etekli = !!K.etek;
  ctx.save();
  ctx.translate(d.x, d.y); ctx.scale(d.s, d.s);
  const ot = clamp(d.otur || 0), yu = clamp(d.yuru || 0), faz = d.faz || 0;
  if (d.golgeAlfa !== 0) {
    ctx.fillStyle = `rgba(20,14,12,${d.golgeAlfa ?? 0.22})`;
    ctx.beginPath(); ctx.ellipse(0, ot > 0.5 ? 4 : 0, T.omuz * 1.35, 4.8, 0, 0, TAU); ctx.fill();
  }
  const nef = d.nefes || 0;
  const bob = -yu * 1.6 * Math.abs(Math.cos(faz));
  const kalcaY = lerp(-T.kalcaY, -T.oturmaY, ot) + bob;
  const govdeBoy = T.kalcaY - T.omuzY;
  const omuzY = kalcaY + govdeBoy - nef * 0.9 + ot * 1.5;
  const belY = kalcaY + (T.kalcaY - T.belY);
  const egim = d.egim || 0;
  const kx = sb * 3.5 + (d.govdeEgim || 0) * 8;
  const kafaCY = omuzY - (T.boy - 1.2 * T.R - T.omuzY) + nef * 0.3;
  const hx = kx * 1.25 + Math.sin(egim) * 4 + (d.kafaX || 0), hy = kafaCY + (d.kafaY || 0);
  const omz = T.omuz;

  // ---- kollar ----
  const kollar = {};
  for (const tar of [-1, 1]) {
    const ad = tar < 0 ? 'sol' : 'sag';
    let e = (d.eller && d.eller[arka ? (ad === 'sol' ? 'sag' : 'sol') : ad]) || { x: tar * (omz + 0.5), y: 61 };
    if (arka && d.eller && d.eller[ad === 'sol' ? 'sag' : 'sol']) e = { ...e, x: -e.x };
    const sx = tar * (omz - 3.2) + kx * 0.5, sy = omuzY + 4.5;
    const ph = faz + (tar > 0 ? 0 : Math.PI);
    const tx = kx + e.x + yu * 1.2 * Math.sin(ph) * tar, ty = omuzY + e.y - yu * 2.6 * Math.sin(ph);
    const r = ik(sx, sy, tx, ty, T.kolUst, T.kolAlt * (e.kisalt ?? 1), e.dis ?? tar);
    kollar[ad] = { tar, s: [sx, sy], dirsek: r.dirsek, el: r.el, ang: Math.atan2(r.el[1] - r.dirsek[1], r.el[0] - r.dirsek[0]), tip: e.tip, onde: Math.abs(tx - kx) < omz - 3, oneGel: !!e.on };
  }
  const ustKol = (k) => uzuv(ctx, [k.s, k.dirsek], T.kolK * 1.18, K.ust, KONTUR, L, K.ustG);
  const altKol = (k) => {
    const { dirsek, el, ang, tar } = k;
    const m = [lerp(dirsek[0], el[0], 0.86), lerp(dirsek[1], el[1], 0.86)];
    uzuv(ctx, [dirsek, m], T.kolK * 1.08, K.ust, KONTUR, L, K.ustG);
    uzuv(ctx, [[lerp(dirsek[0], el[0], 0.78), lerp(dirsek[1], el[1], 0.78)], m], T.kolK * 1.12, K.ustP, KONTUR, L);
    if (K.desen === 'sirma') { ctx.save(); ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = L * 1.3; ctx.beginPath(); ctx.moveTo(m[0] - 3, m[1]); ctx.lineTo(m[0] + 3, m[1]); ctx.stroke(); ctx.restore(); }
    elCiz(ctx, T, L, el, ang, tar, k.tip, K, d.bilekIp === (tar < 0 ? 'sol' : 'sag'));
  };

  // ---- bacaklar / etek ----
  const bacak = (tar) => {
    const ph = faz + (tar > 0 ? Math.PI : 0);
    const kald = yu * Math.max(0, Math.sin(ph));
    const adim = (d.adimX || 0) * Math.cos(ph) * yu;
    const hip = [tar * T.kalca * 0.52 + kx * 0.3, kalcaY + 2];
    const diz = [lerp(tar * T.kalca * 0.55 + adim * 0.5, tar * (T.kalca * 0.6 + 1.2), ot), lerp(-T.dizY - kald * 4 + bob * 0.5, kalcaY + 3, ot)];
    const bilek = [lerp(tar * T.kalca * 0.5 + adim, tar * (T.kalca * 0.56 + 0.8), ot), lerp(-T.ayakY - kald * 7, 2, ot)];
    return { hip, diz, bilek, tar, kald };
  };
  const bs = [bacak(-1), bacak(1)];
  const ayakCiz = (b) => {
    const fx = b.bilek[0] + b.tar * 1.2, fy = b.bilek[1] + 0.5, fs = ot > 0.5 ? 1.1 : 1;
    const f = new Path2D();
    if (arka) { f.moveTo(fx - 4.6 * fs, fy); f.quadraticCurveTo(fx - 5 * fs, fy + 5 * fs, fx, fy + 5.3 * fs); f.quadraticCurveTo(fx + 5 * fs, fy + 5 * fs, fx + 4.6 * fs, fy); }
    else { f.moveTo(fx - 5 * fs, fy); f.quadraticCurveTo(fx - 6.2 * fs, fy + 6.5 * fs, fx, fy + 6.9 * fs); f.quadraticCurveTo(fx + 6.2 * fs, fy + 6.5 * fs, fx + 5 * fs, fy); }
    f.closePath();
    boya(ctx, f, K.ayakkabi, { r: K.ayakkabiG, dx: g.dx * 1.2, dy: -1.5 }, KONTUR, L);
  };
  const ofs = (a, c, w) => { const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l * w, dx / l * w]; };
  const ayakta = (b) => {
    const { hip, diz, bilek } = b;
    const wU = T.uylukK * 0.5, wD = T.baldirK * 0.5;
    const o1 = ofs(hip, diz, wU), o2 = ofs(diz, bilek, wD);
    const p = new Path2D();
    p.moveTo(hip[0] + o1[0], hip[1] + o1[1]); p.lineTo(diz[0] + o1[0] * 0.85, diz[1] + o1[1]);
    p.lineTo(bilek[0] + o2[0] * 1.06, bilek[1] + o2[1]); p.lineTo(bilek[0] - o2[0] * 1.06, bilek[1] - o2[1]);
    p.lineTo(diz[0] - o1[0] * 0.85, diz[1] - o1[1]); p.lineTo(hip[0] - o1[0], hip[1] - o1[1]); p.closePath();
    boya(ctx, p, K.alt, { r: K.altG, dx: g.dx * 2.2, dy: 0 }, KONTUR, L);
    ayakCiz(b);
  };
  const baldirOtur = (b) => {
    const { diz, bilek } = b, wD = T.baldirK * 0.52;
    const p = new Path2D();
    p.moveTo(diz[0] - wD * 1.05, diz[1] + 2); p.lineTo(bilek[0] - wD, bilek[1]); p.lineTo(bilek[0] + wD, bilek[1]); p.lineTo(diz[0] + wD * 1.05, diz[1] + 2); p.closePath();
    boya(ctx, p, K.alt, { r: K.altG, dx: g.dx * 2.2, dy: 0 }, KONTUR, L);
    ayakCiz(b);
  };
  const dizOtur = (b) => {
    const { diz } = b, w = T.uylukK * 0.62;
    const p = new Path2D();
    p.moveTo(diz[0] - w, diz[1] + 6);
    p.bezierCurveTo(diz[0] - w * 1.08, diz[1] - 3, diz[0] - w * 0.6, diz[1] - 7.5, diz[0], diz[1] - 7.5);
    p.bezierCurveTo(diz[0] + w * 0.6, diz[1] - 7.5, diz[0] + w * 1.08, diz[1] - 3, diz[0] + w, diz[1] + 6);
    p.quadraticCurveTo(diz[0], diz[1] + 8.5, diz[0] - w, diz[1] + 6); p.closePath();
    boya(ctx, p, K.alt, { r: K.altG, dx: g.dx * 2.6, dy: 1.2 }, KONTUR, L);
  };
  const kucak = () => {
    const p = new Path2D(), w = T.kalca + 1.5;
    p.moveTo(-w, kalcaY - 4); p.lineTo(w, kalcaY - 4); p.lineTo(w * 0.95, kalcaY + 6); p.quadraticCurveTo(0, kalcaY + 13, -w * 0.95, kalcaY + 6); p.closePath();
    boya(ctx, p, K.alt, { r: K.altG, dx: g.dx * 3, dy: 0 }, KONTUR, L);
  };
  // Etek: ayakta A kesim; otururken kucak + dizden yere
  const etekCiz = () => {
    const sal = yu * 2.2 * Math.sin(faz * 2) + (d.etekSal || 0);
    const p = new Path2D();
    if (ot < 0.5) {
      const ust = belY, altY = -T.ayakY + 3.5, wU = T.bel + 1.2, wA = T.kalca * 1.62;
      p.moveTo(-wU + kx * 0.4, ust);
      p.bezierCurveTo(-T.kalca - 2, ust + 10, -wA * 0.92 + sal * 0.5, altY - 25, -wA + sal, altY);
      for (let i = 1; i <= 6; i++) { const k = i / 6; p.quadraticCurveTo(lerp(-wA, wA, k - 1 / 12) + sal, altY + 2.2, lerp(-wA, wA, k) + sal, altY + (i % 2 ? 0.4 : 0)); }
      p.bezierCurveTo(wA * 0.92 + sal * 0.5, altY - 25, T.kalca + 2, ust + 10, wU + kx * 0.4, ust);
      p.closePath();
      boya(ctx, p, K.etek, { r: K.etekG, dx: g.dx * 3.2, dy: 0 }, KONTUR, L);
      ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(K.etekG, 0.85); ctx.lineWidth = L * 0.6;
      for (const s of [-0.55, -0.1, 0.4]) { ctx.beginPath(); ctx.moveTo(s * T.kalca + kx * 0.3, ust + 12); ctx.quadraticCurveTo(s * wA * 1.05 + sal * 0.6, altY - 30, s * wA * 1.15 + sal, altY + 2); ctx.stroke(); }
      if (K.desen === 'sirma') { ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = L * 1.8; ctx.beginPath(); ctx.moveTo(-wA * 1.1 + sal, altY - 5); ctx.lineTo(wA * 1.1 + sal, altY - 5); ctx.stroke();
        ctx.lineWidth = L * 0.9; for (let i = -5; i <= 5; i++) { const x = i * wA / 5 + sal; ctx.beginPath(); ctx.arc(x, altY - 10, 2.2, PI, TAU); ctx.stroke(); } }
      if (K.desen === 'dantel') { ctx.strokeStyle = rgba('#ffffff', 0.9); ctx.lineWidth = L * 0.8; for (let i = -6; i <= 6; i++) { const x = i * wA / 6 + sal; ctx.beginPath(); ctx.arc(x, altY - 1, 2.4, PI, TAU); ctx.stroke(); } }
      ctx.restore();
    } else {
      const ust = belY, dizY2 = kalcaY + 5, wK = T.kalca * 1.32, wA = T.kalca * 1.45;
      p.moveTo(-T.bel - 1, ust);
      p.bezierCurveTo(-T.kalca - 3, ust + 6, -wK - 1, dizY2 - 6, -wK, dizY2);
      p.lineTo(-wA, -1); p.lineTo(wA, -1); p.lineTo(wK, dizY2);
      p.bezierCurveTo(wK + 1, dizY2 - 6, T.kalca + 3, ust + 6, T.bel + 1, ust);
      p.closePath();
      boya(ctx, p, K.etek, { r: K.etekG, dx: g.dx * 3.2, dy: 0 }, KONTUR, L);
      ctx.save(); ctx.clip(p);
      ctx.fillStyle = rgba(K.etekG, 0.55); ctx.fillRect(-wA - 2, dizY2 - 1, wA * 2 + 4, 4);
      ctx.strokeStyle = rgba(K.etekG, 0.9); ctx.lineWidth = L * 0.6;
      for (const s of [-0.6, 0, 0.55]) { ctx.beginPath(); ctx.moveTo(s * wK, dizY2 + 3); ctx.lineTo(s * wA * 1.05, -1); ctx.stroke(); }
      if (K.desen === 'sirma') { ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = L * 1.8; ctx.beginPath(); ctx.moveTo(-wA, -6); ctx.lineTo(wA, -6); ctx.stroke(); }
      ctx.restore();
    }
  };
  const etekAyak = () => { for (const b of bs) { if (ot >= 0.5) { b.bilek = [b.tar * 6.5, 0]; } ayakCiz(b); } };

  // ---- gövde ----
  const gW = T.gogus, bW = T.bel;
  const etekY = etekli ? belY + 3 : kalcaY - 3 + ot * 1.5;
  const nk = T.R * T.boyunK * 1.08;
  const uzak = 1 - Math.abs(sb) * 0.18;
  const sagO = sb > 0 ? omz * uzak : omz, solO = sb < 0 ? omz * uzak : omz;
  const govde = new Path2D();
  govde.moveTo(-nk + kx, omuzY - 1.2);
  govde.bezierCurveTo(-nk * 0.6 + kx, omuzY - 1, -solO * 0.7, omuzY - 0.5, -solO, omuzY + 3.2);
  govde.bezierCurveTo(-solO - 1.5, omuzY + 9, -gW - 0.5, omuzY + 14, -gW, omuzY + 18);
  govde.bezierCurveTo(-gW + 1, belY - 6, -bW - 0.5, belY - 2, -bW - 0.3, belY);
  govde.bezierCurveTo(-bW - 1, etekY - 3, -T.kalca * (etekli ? 0.9 : 1) - 1.5, etekY - 1, -T.kalca * (etekli ? 0.9 : 1) - 1.8 - ot, etekY);
  govde.quadraticCurveTo(0, etekY + 2.2, T.kalca * (etekli ? 0.9 : 1) + 1.8 + ot, etekY);
  govde.bezierCurveTo(T.kalca * (etekli ? 0.9 : 1) + 1.5, etekY - 1, bW + 1, etekY - 3, bW + 0.3, belY);
  govde.bezierCurveTo(bW + 0.5, belY - 2, gW - 1, belY - 6, gW, omuzY + 18);
  govde.bezierCurveTo(gW + 0.5, omuzY + 14, sagO + 1.5, omuzY + 9, sagO, omuzY + 3.2);
  govde.bezierCurveTo(sagO * 0.7, omuzY - 0.5, nk * 0.6 + kx, omuzY - 1, nk + kx, omuzY - 1.2);
  govde.closePath();
  const govdeCiz = () => {
    boya(ctx, govde, K.ust, { r: K.ustG, dx: g.dx * 3.4, dy: g.dy * 1.5 }, KONTUR, L);
    ctx.save(); ctx.clip(govde);
    if (!arka) {
      if (K.ic && K.desen !== 'takim') { // hırkanın içindeki bluz
        const p = new Path2D(); p.moveTo(-nk * 1.2 + kx, omuzY - 1); p.lineTo(nk * 1.2 + kx, omuzY - 1); p.lineTo(3.2 + kx, etekY + 2); p.lineTo(-3.2 + kx, etekY + 2); p.closePath();
        boya(ctx, p, K.ic, { r: karis(K.ic, '#000000', 0.15), dx: g.dx, dy: 0 }, KONTUR, L * 0.8);
        ctx.fillStyle = '#8a6a4a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(kx + 0.2, omuzY + 8 + i * 8, 0.75, 0, TAU); ctx.fill(); }
      }
      const yd = 5.8;
      ctx.beginPath(); ctx.moveTo(-nk + kx, omuzY - 1.2); ctx.quadraticCurveTo(kx, omuzY + yd, nk + kx, omuzY - 1.2);
      ctx.lineTo(nk + kx + 0.6, omuzY - 2.5); ctx.lineTo(-nk + kx - 0.6, omuzY - 2.5); ctx.closePath();
      ctx.fillStyle = T.ten; ctx.fill(); ctx.fillStyle = rgba(T.tenG, 0.65); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-nk + kx, omuzY - 1.2); ctx.quadraticCurveTo(kx, omuzY + yd, nk + kx, omuzY - 1.2);
      ctx.strokeStyle = KONTUR; ctx.lineWidth = L; ctx.stroke();
      if (K.desen === 'sirma') { // göğüste sırma işleme
        ctx.strokeStyle = '#e8c25a'; ctx.lineCap = 'round';
        ctx.lineWidth = L * 1.5; ctx.beginPath(); ctx.moveTo(-nk * 1.3 + kx, omuzY); ctx.quadraticCurveTo(kx, omuzY + yd + 3, nk * 1.3 + kx, omuzY); ctx.stroke();
        ctx.lineWidth = L * 1.0;
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
          const cx = kx + s * (3 + i * 2.6), cy = omuzY + 7 + i * 3.2;
          ctx.beginPath(); ctx.arc(cx, cy, 2.2, s > 0 ? PI * 0.9 : -PI * 0.1, s > 0 ? PI * 2.2 : PI * 1.2); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx + s * 1.2, cy + 1.6, 0.6, 0, TAU); ctx.fillStyle = '#f4d97f'; ctx.fill();
        }
        ctx.lineWidth = L * 1.3; ctx.beginPath(); ctx.moveTo(kx, omuzY + yd + 1); ctx.lineTo(kx, belY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-bW, belY); ctx.lineTo(bW, belY); ctx.lineWidth = L * 2; ctx.stroke();
      }
      if (K.desen === 'dantel') { ctx.strokeStyle = rgba('#ffffff', 0.95); ctx.lineWidth = L * 0.8; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(kx + i * 2.4, omuzY + yd * 0.55 + Math.abs(i) * -0.6, 1.3, 0, PI); ctx.stroke(); } }
      if (K.desen === 'takim') { // gömlek, kravat, revers, yaka çiçeği
        const vY = omuzY + 22;
        const gm = new Path2D(); gm.moveTo(-nk * 1.3 + kx, omuzY - 1.5); gm.lineTo(nk * 1.3 + kx, omuzY - 1.5); gm.lineTo(kx, vY); gm.closePath();
        boya(ctx, gm, K.ic, { r: '#d9d9d2', dx: g.dx * 0.8, dy: 0 }, KONTUR, L * 0.8);
        for (const s of [-1, 1]) { const y = new Path2D(); y.moveTo(kx + s * 0.4, omuzY + 0.5); y.lineTo(kx + s * nk * 1.25, omuzY - 1.4); y.lineTo(kx + s * 2.2, omuzY + 3.6); y.closePath(); boya(ctx, y, '#ffffff', null, KONTUR, L * 0.6); }
        const kr = new Path2D(); kr.moveTo(kx - 1.5, omuzY + 2.6); kr.lineTo(kx + 1.5, omuzY + 2.6); kr.lineTo(kx + 2.3, vY - 3); kr.lineTo(kx, vY + 0.5); kr.lineTo(kx - 2.3, vY - 3); kr.closePath();
        boya(ctx, kr, '#9aa0b0', { r: '#7a8090', dx: 0.6, dy: 0 }, KONTUR, L * 0.7);
        const dg = new Path2D(); dg.moveTo(kx - 1.7, omuzY + 0.8); dg.lineTo(kx + 1.7, omuzY + 0.8); dg.lineTo(kx + 1.1, omuzY + 3.2); dg.lineTo(kx - 1.1, omuzY + 3.2); dg.closePath(); boya(ctx, dg, '#a8aebd', null, KONTUR, L * 0.6);
        ctx.strokeStyle = rgba('#0b0f1a', 0.9); ctx.lineWidth = L * 0.8;
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(kx + s * nk * 1.4, omuzY - 1); ctx.lineTo(kx + s * 6.5, omuzY + 9); ctx.lineTo(kx + s * 4.5, omuzY + 11); ctx.lineTo(kx, vY + 1); ctx.stroke(); }
        ctx.fillStyle = '#0b0f1a'; ctx.beginPath(); ctx.arc(kx, vY + 6, 0.8, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fdfdfb'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; ctx.beginPath(); ctx.arc(kx + 8.5 + Math.cos(a) * 0.9, omuzY + 8 + Math.sin(a) * 0.9, 0.75, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#e8d27a'; ctx.beginPath(); ctx.arc(kx + 8.5, omuzY + 8, 0.45, 0, TAU); ctx.fill();
      }
      if (K.desen === 'gelinlik') { // dantel göğüs, inci kemer
        ctx.strokeStyle = rgba('#d9cfc2', 0.95); ctx.lineWidth = L * 0.6;
        for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.arc(kx + i * 2.6, omuzY + yd * 0.6 + Math.abs(i) * -0.5, 1.4, 0, PI); ctx.stroke(); }
        ctx.fillStyle = rgba('#e4dace', 0.9);
        for (let yy = omuzY + 8; yy < belY - 2; yy += 3.2) for (let xx = -gW; xx <= gW; xx += 3.2) { ctx.beginPath(); ctx.arc(kx + xx + (Math.round(yy) % 2) * 1.6, yy, 0.45, 0, TAU); ctx.fill(); }
        for (let i = -7; i <= 7; i++) { const x = kx + i * bW / 7; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, belY, 0.9, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba('#b8b0a6', 0.9); ctx.lineWidth = L * 0.4; ctx.stroke(); }
      }
      if (K.desen === 'kazak') { ctx.strokeStyle = rgba(K.ustG, 0.8); ctx.lineWidth = L * 0.5; for (let y = omuzY + 10; y < etekY - 2; y += 3.2) { ctx.beginPath(); ctx.moveTo(-gW, y); ctx.lineTo(gW, y); ctx.stroke(); } }
    } else {
      ctx.beginPath(); ctx.moveTo(-nk + kx, omuzY - 1.2); ctx.quadraticCurveTo(kx, omuzY + 0.8, nk + kx, omuzY - 1.2);
      ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.9; ctx.stroke();
    }
    ctx.strokeStyle = rgba(K.ustG, 0.9); ctx.lineWidth = L * 0.55;
    ctx.beginPath(); ctx.moveTo(-bW + 2, belY + 1); ctx.quadraticCurveTo(-bW + 5, belY + 3, -bW + 7, belY + 2.5); ctx.stroke();
    ctx.restore();
  };
  const boyunCiz = () => {
    const bw = T.R * T.boyunK;
    const p = new Path2D(), ust = hy + T.R * 0.6;
    p.moveTo(hx - bw, ust); p.lineTo(kx - bw * 1.05, omuzY + 1); p.lineTo(kx + bw * 1.05, omuzY + 1); p.lineTo(hx + bw, ust); p.closePath();
    boya(ctx, p, T.ten, { r: T.tenG, dx: g.dx * 1.6, dy: 0 }, null, 0);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx - bw, ust); ctx.lineTo(kx - bw * 1.05, omuzY + 1); ctx.moveTo(hx + bw, ust); ctx.lineTo(kx + bw * 1.05, omuzY + 1); ctx.stroke();
    ctx.save(); ctx.clip(p); ctx.fillStyle = T.tenG;
    ctx.beginPath(); ctx.ellipse(hx, hy + T.R * 1.02, T.R * 0.66, T.R * 0.36, 0, 0, TAU); ctx.fill(); ctx.restore();
  };
  const kafaD = { ...d, yaw, isik: g };
  const kafaDon = (f) => { ctx.save(); ctx.translate(hx, hy + T.R); ctx.rotate(egim); ctx.translate(0, -T.R); f(); ctx.restore(); };

  // ==== ÇİZİM SIRASI ====
  if (!arka) {
    if (Math.cos(yaw) > -0.05) kafaDon(() => arkaSacCiz(ctx, T, kafaD, L));
    const arkada = k => !k.onde && !k.oneGel;
    for (const k of [kollar.sol, kollar.sag]) { ustKol(k); if (arkada(k)) altKol(k); }
    if (etekli) { etekAyak(); etekCiz(); }
    else if (ot < 0.5) { kucak(); bs.slice().sort((a, b) => a.kald - b.kald).forEach(ayakta); }
    else bs.forEach(baldirOtur);
    boyunCiz(); govdeCiz();
    if (d.kusak) { // kırmızı kuşak
      const ky = belY - 1.5, kw = T.bel + 1.2;
      const b = new Path2D(); b.moveTo(-kw + kx * 0.6, ky - 1.8); b.quadraticCurveTo(kx, ky - 0.6, kw + kx * 0.6, ky - 1.8); b.lineTo(kw + kx * 0.6, ky + 1.8); b.quadraticCurveTo(kx, ky + 3, -kw + kx * 0.6, ky + 1.8); b.closePath();
      boya(ctx, b, '#c0141f', { r: '#8a0d16', dx: g.dx, dy: 0 }, KONTUR, L * 0.8);
      const fx = kx + 4.5, fy = ky + 0.6;
      for (const s of [-1, 1]) { const f = new Path2D(); f.moveTo(fx, fy); f.quadraticCurveTo(fx + s * 4.5, fy - 4, fx + s * 5, fy); f.quadraticCurveTo(fx + s * 4.5, fy + 4, fx, fy); boya(ctx, f, '#d01a26', { r: '#8a0d16', dx: 0.6, dy: 0 }, KONTUR, L * 0.7); }
      for (const s of [-1, 1]) { const u = new Path2D(); u.moveTo(fx - 0.6, fy + 0.5); u.quadraticCurveTo(fx + s * 2.5, fy + 9, fx + s * 3.5 + (d.etekSal || 0), fy + 18); u.lineTo(fx + s * 1.6, fy + 17); u.quadraticCurveTo(fx + s * 1.2, fy + 9, fx + 0.6, fy + 0.5); boya(ctx, u, '#c0141f', { r: '#8a0d16', dx: 0.5, dy: 0 }, KONTUR, L * 0.6); }
      const dg = new Path2D(); dg.arc(fx, fy, 1.3, 0, TAU); boya(ctx, dg, '#a8101a', null, KONTUR, L * 0.6);
    }
    if (!etekli && ot >= 0.5) bs.forEach(dizOtur);
    kafaDon(() => kafaCiz(ctx, T, kafaD, L));
    for (const k of [kollar.sol, kollar.sag]) if (!arkada(k)) altKol(k);
  } else {
    if (etekli) { etekAyak(); etekCiz(); }
    else if (ot < 0.5) { kucak(); bs.slice().sort((a, b) => a.kald - b.kald).forEach(ayakta); } else bs.forEach(baldirOtur);
    for (const k of [kollar.sol, kollar.sag]) if (!k.onde) { ustKol(k); altKol(k); }
    boyunCiz(); govdeCiz();
    for (const k of [kollar.sol, kollar.sag]) if (k.onde) ustKol(k);
    kafaDon(() => { kafaCiz(ctx, T, kafaD, L); arkaSacCiz(ctx, T, kafaD, L); });
  }
  ctx.restore();
  const W2 = (p) => [d.x + p[0] * d.s, d.y + p[1] * d.s];
  return { kafa: W2([hx, hy]), R: T.R * d.s, el: { sol: W2(kollar.sol.el), sag: W2(kollar.sag.el) } };
}

// Siluet / saydamlık için geçici tuval üzerinden çizim
const _silT = {};
function karakterCizEk(ctx, T, d, o = {}) {
  const sil = o.siluet || 0, alfa = o.alfa ?? 1;
  if (alfa <= 0) return null;
  if (sil <= 0.01 && alfa >= 1 && !o.renk && !o.kenar) return karakterCiz(ctx, T, d);
  const cw = ctx.canvas.width, ch = ctx.canvas.height, an = cw + 'x' + ch;
  if (!_silT[an]) _silT[an] = tuval(cw, ch);
  const _sil = _silT[an];
  const g = _sil.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch);
  g.setTransform(ctx.getTransform());
  const r = karakterCiz(g, T, d);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (o.kenar) { // ay ışığı kenarı: siluetin renkli kopyası hafif kaydırılarak arkaya
    if (!_silT[an + 'k']) _silT[an + 'k'] = tuval(cw, ch);
    const kk = _silT[an + 'k'], h = kk.getContext('2d');
    h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, cw, ch); h.globalCompositeOperation = 'source-over'; h.drawImage(_sil, 0, 0);
    h.globalCompositeOperation = 'source-atop'; h.fillStyle = o.kenar; h.fillRect(0, 0, cw, ch); h.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= alfa; ctx.filter = 'blur(2px)'; ctx.drawImage(kk, o.kenarDx ?? -5, o.kenarDy ?? -3); ctx.filter = 'none'; ctx.restore();
  }
  g.globalCompositeOperation = 'source-atop';
  if (sil > 0) { g.fillStyle = `rgba(6,7,12,${sil})`; g.fillRect(0, 0, cw, ch); }
  if (o.renk) { g.fillStyle = o.renk; g.fillRect(0, 0, cw, ch); }
  g.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= alfa; ctx.drawImage(_sil, 0, 0); ctx.restore();
  return r;
}

/* MİLYONLUK SORU — katmanlı 2D karakter rigi (Tarık, Hasan, Zeynep)
   Katmanlar: at kuyruğu → bacaklar → gövde (ceket/gömlek/kravat) → boyun → kulak → kafa → yüz
   (göz, kaş, burun, ağız, bıyık, kırışıklık, gözlük, ter) → saç → kollar/eller (parmaklı)
   Yerel birim: santimetre. Orijin: iki ayağın ortası, zemin. y negatif = yukarı. */
'use strict';
const KONTUR = '#2a201d';

const TASARIM = {
  TARIK: {
    ad: 'TARIK', boy: 181, R: 14.2, cene: 0.82, kafaUzun: 1.07,
    ten: '#eec6a4', tenG: '#cf9f7b', yanak: null,
    sac: '#c3c6cc', sacG: '#8e939b', sacP: '#f1f2f4',
    sacP0: { P: -0.55, alin: -0.8, sakak: -0.56, favori: 0.24, kulak: 0.02, ense: 0.3, ust: 1.19, yan: 1.07 },
    iris: '#5a3a22', irisK: '#2e1a0c', kas: '#8d9097', kasKalin: 1.0,
    ceket: '#1e2c55', ceketG: '#131c3a', ceketP: '#33467c', gomlek: '#f4f6fa', gomlekG: '#cdd4e0',
    kravat: '#8d1d34', kravatG: '#5e1121', alt: '#1a2446', altG: '#0f1730', ayakkabi: '#1b1b1d', ayakkabiG: '#050506', cep: '#e8b64a',
    giysi: 'takim', gozluk: true, biyik: false, yas: 0.75,
    ayakY: 7, dizY: 48, kalcaY: 90, belY: 104, omuzY: 143,
    omuz: 21.5, bel: 16, kalca: 13.2, gogus: 19.2, gobek: 0,
    kolUst: 29, kolAlt: 26, el: 9.4, kolK: 8.4, bilekK: 5.8, uylukK: 16, baldirK: 12,
    oturmaY: 46, boyunK: 0.44, gozW: 0.215, gozH: 0.215, kirpik: 0, gozY: 0.17,
  },
  HASAN: {
    ad: 'HASAN', boy: 176, R: 15.0, cene: 0.6, kafaUzun: 0.97,
    ten: '#d9a174', tenG: '#b57b51', yanak: '#d9806a',
    sac: '#403f43', sacG: '#262529', sacP: '#9a9ba0',
    sacP0: { P: -0.3, alin: -0.74, sakak: -0.47, favori: 0.2, kulak: 0.06, ense: 0.28, ust: 1.13, yan: 1.05, kirli: 1 },
    iris: '#3e2414', irisK: '#1d0f06', kas: '#211b18', kasKalin: 1.25, biyikRenk: '#211b18',
    ceket: '#7c5535', ceketG: '#5a3a20', ceketP: '#9c6e48', gomlek: '#e3edf8', gomlekG: '#b8c8de', ekose: '#4c74b4',
    alt: '#3b3f47', altG: '#282b31', ayakkabi: '#4a2f1d', ayakkabiG: '#2a190d',
    giysi: 'ceket', gozluk: false, biyik: true, yas: 0.6,
    ayakY: 7, dizY: 46, kalcaY: 86, belY: 99, omuzY: 137,
    omuz: 21.8, bel: 19.8, kalca: 15.5, gogus: 20.2, gobek: 1,
    kolUst: 28, kolAlt: 25, el: 9.9, kolK: 8.6, bilekK: 6.3, uylukK: 17.5, baldirK: 12.8,
    oturmaY: 45, boyunK: 0.5, gozW: 0.2, gozH: 0.205, kirpik: 0, gozY: 0.15,
  },
  ZEYNEP: {
    ad: 'ZEYNEP', boy: 168, R: 13.2, cene: 0.15, kafaUzun: 1.0,
    ten: '#f6d7c2', tenG: '#e1b398', yanak: '#f09a96', dudak: '#d07878',
    sac: '#4b2d1b', sacG: '#2f1a0d', sacP: '#86593b',
    sacP0: { P: 0.0, alin: -0.9, sakak: -0.62, favori: -0.02, kulak: -0.14, ense: 0.62, ust: 1.13, yan: 1.06, kuyruk: 1 },
    iris: '#8a6531', irisK: '#4b3110', kas: '#4b2d1b', kasKalin: 0.62,
    ceket: '#4f8f63', ceketG: '#3a6e4a', ceketP: '#72b086', gomlek: '#fbfbf8', gomlekG: '#d8dbe1',
    alt: '#3d5b86', altG: '#2b4266', ayakkabi: '#f2f2f2', ayakkabiG: '#c5c7cb',
    giysi: 'hirka', gozluk: false, biyik: false, yas: 0,
    ayakY: 6.5, dizY: 44.5, kalcaY: 82.5, belY: 94, omuzY: 131,
    omuz: 17.2, bel: 12.4, kalca: 14.2, gogus: 15.6, gobek: 0,
    kolUst: 26, kolAlt: 23.5, el: 8.2, kolK: 6.8, bilekK: 4.8, uylukK: 15.5, baldirK: 10.6,
    oturmaY: 44, boyunK: 0.35, gozW: 0.245, gozH: 0.27, kirpik: 1, gozY: 0.17,
  },
};

const IFADE = {
  notr:     { kasY: 0,    kasCat: 0,    kasUzgun: 0,    gozAc: 1,    gozbebek: 1,    gulus: 0.15 },
  rahat:    { kasY: 0.1,  kasCat: 0,    kasUzgun: 0,    gozAc: 0.95, gozbebek: 1,    gulus: 0.5 },
  mutlu:    { kasY: 0.25, kasCat: 0,    kasUzgun: 0,    gozAc: 0.88, gozbebek: 1.05, gulus: 0.9 },
  gulme:    { kasY: 0.35, kasCat: 0,    kasUzgun: 0.1,  gozAc: 0.5,  gozbebek: 1,    gulus: 1.0 },
  sicak:    { kasY: 0.15, kasCat: 0,    kasUzgun: 0.05, gozAc: 0.93, gozbebek: 1.05, gulus: 0.62 },
  merakli:  { kasY: 0.4,  kasCat: 0,    kasUzgun: 0.08, gozAc: 1.06, gozbebek: 1.05, gulus: 0.2 },
  gizemli:  { kasY: -0.08,kasCat: 0.22, kasUzgun: 0,    gozAc: 0.9,  gozbebek: 1,    gulus: 0.32 },
  ciddi:    { kasY: -0.06,kasCat: 0.55, kasUzgun: 0,    gozAc: 0.95, gozbebek: 1.05, gulus: -0.12 },
  sasirmis: { kasY: 0.85, kasCat: 0,    kasUzgun: 0.12, gozAc: 1.17, gozbebek: 1.0,  gulus: 0 },
  gergin:   { kasY: 0.3,  kasCat: 0.05, kasUzgun: 0.5,  gozAc: 1.06, gozbebek: 1.0,  gulus: -0.1 },
  zoraki:   { kasY: 0.3,  kasCat: 0,    kasUzgun: 0.55, gozAc: 1.02, gozbebek: 1.0,  gulus: 0.45 },
  duygulu:  { kasY: 0.2,  kasCat: 0,    kasUzgun: 0.7,  gozAc: 0.9,  gozbebek: 1.12, gulus: 0.3 },
  endiseli: { kasY: 0.25, kasCat: 0.1,  kasUzgun: 0.7,  gozAc: 1.05, gozbebek: 1.08, gulus: -0.25 },
  panik:    { kasY: 0.75, kasCat: 0,    kasUzgun: 0.95, gozAc: 1.25, gozbebek: 0.82, gulus: -0.4 },
  umutlu:   { kasY: 0.5,  kasCat: 0,    kasUzgun: 0.1,  gozAc: 1.12, gozbebek: 1.12, gulus: 0.45 },
  dalgin:   { kasY: 0.2,  kasCat: 0,    kasUzgun: 0.15, gozAc: 0.82, gozbebek: 1.05, gulus: 0.05 },
  coskulu:  { kasY: 0.45, kasCat: 0,    kasUzgun: 0,    gozAc: 1.1,  gozbebek: 1.08, gulus: 0.85 },
};
function ifadeKaris(a, b, k) { const A = IFADE[a] || a, B = IFADE[b] || b, o = {}; for (const q in A) o[q] = lerp(A[q], B[q], k); return o; }

// İki kemikli ters kinematik (2B). dis: dirseğin dışa bakacağı yön (+1 sağ / -1 sol)
function ik(sx, sy, tx, ty, a, b, dis, mod) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
  d = clamp(d, Math.abs(a - b) + 0.5, a + b - 0.3);
  const th = Math.atan2(dy, dx), al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const c1 = [sx + a * Math.cos(th + al), sy + a * Math.sin(th + al)], c2 = [sx + a * Math.cos(th - al), sy + a * Math.sin(th - al)];
  // dirsek seçimi: aşağıda ve kolun kendi tarafında olan çözüm (mod: 'alt' | 'dis' ile zorlanabilir)
  const puan = c => mod === 'alt' ? c[1] : mod === 'dis' ? (c[0] - sx) * dis : c[1] + (c[0] - sx) * dis * 0.6;
  const e = puan(c1) >= puan(c2) ? c1 : c2;
  return { dirsek: e, el: [sx + Math.cos(th) * d, sy + Math.sin(th) * d] };
}
function norm(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }

/* =========================================================================
   KAFA
   ========================================================================= */
function kafaYolu(T, yaw) {
  const R = T.R, U = T.kafaUzun, c = T.cene, sy = Math.sin(yaw);
  const kay = (x, y) => [x + sy * 0.15 * R * clamp((y / R - 0.15) / 0.85), y];
  const p = new Path2D();
  const jx = lerp(0.62, 0.76, c) * R, jy = lerp(0.84, 0.8, c) * R * U;
  const seq = [
    ['M', 0, -1.04 * R * U],
    ['C', 0.62 * R, -1.05 * R * U, 1.0 * R, -0.72 * R * U, 1.0 * R, -0.1 * R * U],
    ['C', 1.0 * R, lerp(0.38, 0.52, c) * R * U, lerp(0.86, 0.92, c) * R, jy - 0.08 * R, jx, jy],
    ['C', lerp(0.48, 0.58, c) * R, 0.98 * R * U, 0.24 * R, 1.03 * R * U, 0, 1.03 * R * U],
    ['C', -0.24 * R, 1.03 * R * U, -lerp(0.48, 0.58, c) * R, 0.98 * R * U, -jx, jy],
    ['C', -lerp(0.86, 0.92, c) * R, jy - 0.08 * R, -1.0 * R, lerp(0.38, 0.52, c) * R * U, -1.0 * R, -0.1 * R * U],
    ['C', -1.0 * R, -0.72 * R * U, -0.62 * R, -1.05 * R * U, 0, -1.04 * R * U],
  ];
  for (const s of seq) {
    if (s[0] === 'M') { const q = kay(s[1], s[2]); p.moveTo(q[0], q[1]); }
    else { const a = kay(s[1], s[2]), b = kay(s[3], s[4]), d = kay(s[5], s[6]); p.bezierCurveTo(a[0], a[1], b[0], b[1], d[0], d[1]); }
  }
  p.closePath(); return p;
}

// Saç çizgisi yüksekliği (θ: kafa etrafındaki açı, 0 = ön; + ekranda sağ). Değer R biriminde.
function sacCizgisi(T, th) {
  const p = T.sacP0, a = Math.abs(th);
  if (a <= 1.0) {
    let y = lerp(p.alin, p.sakak, Math.pow(a, 1.7));
    if (!p.kuyruk) y += 0.035 * Math.max(0, Math.sin((th - p.P) * 6.5)) * (1 - a);   // hafif tarama kıvrımı
    return y;
  }
  if (a < 1.38) return lerp(p.sakak, p.favori, ss((a - 1.0) / 0.38));
  if (a < 1.62) return lerp(p.favori, p.kulak, (a - 1.38) / 0.24);
  if (a < 2.0) return lerp(p.kulak, p.ense, ss((a - 1.62) / 0.38));
  return p.ense;
}

function kafaCiz(ctx, T, d, L) {
  const R = T.R, yaw = d.yaw;
  const g = d.isik;
  const nod = d.nod || 0;
  const kafa = kafaYolu(T, yaw);
  // kulaklar
  for (const tar of [-1, 1]) {
    const a = tar * Math.PI / 2 + yaw, v = Math.cos(a);
    if (v < -0.5) continue;
    const kx = R * 0.97 * Math.sin(a), ky = 0.18 * R + nod * 0.1 * R, sg = Math.sign(kx) || tar;
    const k = new Path2D(); k.ellipse(kx + sg * 0.1 * R, ky, 0.19 * R * (0.6 + 0.4 * Math.abs(Math.sin(a))), 0.29 * R, sg * 0.15, 0, TAU);
    boya(ctx, k, T.ten, { r: T.tenG, dx: g.dx * 0.06 * R, dy: g.dy * 0.06 * R }, KONTUR, L);
    ctx.beginPath(); ctx.arc(kx + sg * 0.1 * R, ky, 0.1 * R, sg > 0 ? -0.8 : Math.PI - 0.9, sg > 0 ? 0.9 : Math.PI + 0.8);
    ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = L * 0.6; ctx.stroke();
  }
  boya(ctx, kafa, T.ten, { r: T.tenG, dx: g.dx * 0.15 * R, dy: g.dy * 0.1 * R }, null, 0);
  // saçın alına düşen gölgesi
  if (Math.cos(yaw) > -0.05) {
    ctx.save(); ctx.clip(kafa); ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const th = -Math.PI / 2 + Math.PI * i / 40 - yaw; const x = R * Math.sin(th + yaw), y = (Math.min(sacCizgisi(T, norm(th)), 0.6) + 0.11) * R; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.lineTo(R * 1.2, -R * 1.4); ctx.lineTo(-R * 1.2, -R * 1.4); ctx.closePath();
    ctx.fillStyle = rgba(T.tenG, 0.75); ctx.fill(); ctx.restore();
  }
  if (Math.cos(yaw) > -0.25) yuzCiz(ctx, T, d, L, kafa);
  ctx.lineWidth = L; ctx.strokeStyle = KONTUR; ctx.lineJoin = 'round'; ctx.stroke(kafa);
  sacCiz(ctx, T, d, L);
  if (T.gozluk && (d.gozluk ?? 1) > 0.5) gozlukCiz(ctx, T, d, L);
  if (d.ter > 0) terCiz(ctx, T, d, L);
}

// Saç: dış siluet (üst kemer + yanlar) ile görünen saç çizgisi arasındaki bölge
function sacCiz(ctx, T, d, L) {
  const R = T.R, yaw = d.yaw, sy = Math.sin(yaw), p0 = T.sacP0;
  const kay = -sy * 0.08 * R;
  const p = new Path2D();
  const thR = Math.PI / 2 - yaw, thL = -Math.PI / 2 - yaw;
  const yR = sacCizgisi(T, norm(thR)) * R, yL = sacCizgisi(T, norm(thL)) * R;
  const sx = p0.yan * R, U = p0.ust * R;
  p.moveTo(-sx + kay, yL);
  p.bezierCurveTo(-sx * 1.03 + kay, -0.72 * R, -0.64 * R + kay, -U - 0.01 * R, -0.08 * R + kay * 0.5, -U - 0.03 * R);
  p.bezierCurveTo(0.52 * R + kay * 0.5, -U + 0.01 * R, sx * 1.03 + kay, -0.72 * R, sx + kay, yR);
  const N = 64;
  for (let i = 0; i <= N; i++) {
    const th = thR - Math.PI * i / N;
    p.lineTo(R * 1.0 * Math.sin(th + yaw), sacCizgisi(T, norm(th)) * R);
  }
  p.closePath();
  const g = d.isik;
  boya(ctx, p, T.sac, { r: T.sacG, dx: g.dx * 0.18 * R, dy: g.dy * 0.12 * R }, KONTUR, L);
  ctx.save(); ctx.clip(p);
  const P = p0.P, px = R * Math.sin(P + yaw);
  ctx.lineCap = 'round';
  if (Math.cos(P + yaw) > 0) {
    ctx.strokeStyle = rgba(T.sacG, 0.7); ctx.lineWidth = L * 0.55;
    for (let i = -4; i <= 5; i++) {
      if (i === 0) continue;
      const th = P + i * (p0.kuyruk ? 0.2 : 0.22); if (Math.cos(th + yaw) < 0.05) continue;
      const ex = R * Math.sin(th + yaw), ey = sacCizgisi(T, norm(th)) * R - 0.05 * R;
      const bx = px + (ex - px) * 0.12;
      ctx.beginPath(); ctx.moveTo(bx, -1.02 * R); ctx.quadraticCurveTo(lerp(bx, ex, 0.65), -1.0 * R + (ey + R) * 0.2, ex, Math.min(ey, 0.3 * R)); ctx.stroke();
    }
    if (!p0.kirli) { ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.65; ctx.beginPath(); ctx.moveTo(px, sacCizgisi(T, P) * R + 0.02 * R); ctx.lineTo(px + 0.02 * R, -1.04 * R); ctx.stroke(); }
  }
  // kır saç telleri (Hasan) / parlaklık
  if (p0.kirli) {
    const r = rng(31);
    ctx.strokeStyle = rgba(T.sacP, 0.8); ctx.lineWidth = L * 0.5;
    for (let i = 0; i < 26; i++) {
      const th = (r() - 0.5) * 3.4, rr = 0.55 + r() * 0.5;
      const x = R * rr * Math.sin(th + yaw * 0.6), y = -R * (0.2 + r() * 0.85);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 0.12 * R, y + 0.1 * R); ctx.stroke();
    }
    // şakaklarda beyazlık
    for (const tar of [-1, 1]) { const a = tar * 1.25 + yaw; if (Math.cos(a) < 0) continue; ctx.fillStyle = rgba(T.sacP, 0.55); ctx.beginPath(); ctx.ellipse(R * 1.0 * Math.sin(a), -0.05 * R, 0.14 * R, 0.3 * R, 0, 0, TAU); ctx.fill(); }
  }
  ctx.strokeStyle = rgba(T.sacP, 0.85); ctx.lineWidth = L * 1.2;
  ctx.beginPath(); ctx.ellipse(kay * 0.6 + sy * 0.15 * R, -0.45 * R, R * 0.78, R * 0.5, 0, Math.PI * 1.18, Math.PI * 1.42); ctx.stroke();
  ctx.lineWidth = L * 0.8;
  ctx.beginPath(); ctx.ellipse(kay * 0.6 + sy * 0.15 * R, -0.45 * R, R * 0.78, R * 0.5, 0, Math.PI * 1.5, Math.PI * 1.62); ctx.stroke();
  ctx.restore();
  // Zeynep: toka
  if (p0.kuyruk) {
    const a = Math.PI - yaw * 0.6; // arkadaki toka açısı (ön bakışta görünmez)
    const tx = R * 1.02 * Math.sin(-yaw) * 1.05, vis = Math.abs(Math.sin(yaw));
    if (vis > 0.25) { ctx.fillStyle = '#c8334a'; ctx.beginPath(); ctx.ellipse(-Math.sign(yaw) * R * 1.0 + kay, -0.55 * R, 0.1 * R, 0.17 * R, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.6; ctx.stroke(); }
    void a; void tx;
  }
}

// Zeynep'in at kuyruğu: kafanın arkasında, baş dönüşünün tersine görünür, sallanır
function atKuyrugu(ctx, T, d, L) {
  const R = T.R, yaw = d.yaw, sal = (d.sacSal || 0);
  const yon = -Math.sign(yaw || 0.001), gor = 0.35 + 0.65 * Math.abs(Math.sin(yaw));
  const bx = yon * R * 0.55 * gor, by = -0.55 * R;
  const ux = bx + yon * R * (0.55 + 0.35 * gor) + sal * 0.12 * R, uy = by + R * 2.0;
  const p = new Path2D();
  p.moveTo(bx - 0.2 * R, by);
  p.bezierCurveTo(bx + yon * 0.9 * R, by - 0.1 * R, ux + yon * 0.35 * R, uy - 1.0 * R, ux, uy);
  p.bezierCurveTo(ux - yon * 0.25 * R, uy - 0.7 * R, bx - yon * 0.1 * R + yon * 0.2 * R, by + 0.6 * R, bx - 0.2 * R, by + 0.3 * R);
  p.closePath();
  boya(ctx, p, T.sac, { r: T.sacG, dx: yon * 0.12 * R, dy: 0 }, KONTUR, L);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(T.sacG, 0.7); ctx.lineWidth = L * 0.55;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(bx, by + 0.1 * R); ctx.quadraticCurveTo(bx + yon * (0.5 + i * 0.12) * R, by + R * (0.6 + i * 0.1), ux - yon * 0.1 * R * i, uy - 0.1 * R); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#c8334a'; ctx.beginPath(); ctx.ellipse(bx, by + 0.12 * R, 0.13 * R, 0.2 * R, yon * 0.4, 0, TAU); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.6; ctx.stroke();
}

function gozCiz(ctx, T, d, L, ex, ey, sx, taraf) {
  const R = T.R, w = T.gozW * R, ac = d.ifade.gozAc;
  const h = T.gozH * R * ac;
  const kir = clamp(d.kirp);
  const ic = -taraf;
  const iX = ex + ic * w * sx, dX = ex - ic * w * sx;
  const iY = ey + 0.12 * h, dY = ey - 0.02 * h - T.kirpik * 0.08 * h;
  const ustY = ey - h * 1.02, altY = ey + h * 0.82;
  const kapakY = lerp(ustY, altY - 0.1 * h, kir);
  const goz = new Path2D();
  goz.moveTo(iX, iY); goz.bezierCurveTo(lerp(iX, ex, 0.2), kapakY, lerp(dX, ex, 0.25), kapakY - 0.05 * h, dX, dY);
  goz.bezierCurveTo(lerp(dX, ex, 0.3), altY, lerp(iX, ex, 0.35), altY, iX, iY); goz.closePath();
  if (kir < 0.93) {
    ctx.save(); ctx.clip(goz);
    ctx.fillStyle = '#fbf7f2'; ctx.fillRect(ex - w * 2, ey - h * 2, w * 4, h * 4);
    const ir = Math.max(w, T.gozH * R * 0.9) * 0.66, lx = (d.bakX || 0) * w * 0.42 * sx, ly = (d.bakY || 0) * h * 0.32;
    const ix = ex + lx, iy = ey + ly + 0.06 * h;
    const gr = ctx.createLinearGradient(0, iy - ir, 0, iy + ir);
    gr.addColorStop(0, T.irisK); gr.addColorStop(0.55, T.iris); gr.addColorStop(1, karis(T.iris, '#ffffff', 0.2));
    ctx.beginPath(); ctx.ellipse(ix, iy, ir * sx, ir, 0, 0, TAU); ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = L * 0.45; ctx.strokeStyle = rgba(T.irisK, 0.9); ctx.stroke();
    const pr = ir * 0.42 * d.ifade.gozbebek;
    ctx.beginPath(); ctx.ellipse(ix, iy, pr * sx, pr, 0, 0, TAU); ctx.fillStyle = '#16100e'; ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(ix - ir * 0.34 * sx, iy - ir * 0.38, ir * 0.27 * sx, ir * 0.27, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(ix + ir * 0.33 * sx, iy + ir * 0.33, ir * 0.11 * sx, ir * 0.11, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    // gözyaşı parlaması
    const yas = d.yas || 0;
    if (yas > 0) {
      ctx.fillStyle = `rgba(190,225,255,${0.55 * yas})`;
      ctx.beginPath(); ctx.ellipse(ex, altY - 0.1 * h, w * 1.1 * sx, 0.24 * h * (0.6 + yas * 0.6), 0, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${0.8 * yas})`;
      ctx.beginPath(); ctx.ellipse(ix + ir * 0.1 * sx, iy + ir * 0.55, ir * 0.42 * sx, ir * 0.09, 0, 0, TAU); ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(iX, iY); ctx.bezierCurveTo(lerp(iX, ex, 0.2), kapakY + 0.28 * h, lerp(dX, ex, 0.25), kapakY + 0.23 * h, dX, dY); ctx.lineTo(dX, ey - h * 3); ctx.lineTo(iX, ey - h * 3); ctx.closePath();
    ctx.fillStyle = 'rgba(70,55,60,0.2)'; ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(lerp(iX, dX, 0.3), lerp(iY, altY, 0.7)); ctx.quadraticCurveTo(lerp(iX, dX, 0.65), altY + 0.05 * h, dX, dY);
    ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = L * 0.55; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(iX, iY); ctx.bezierCurveTo(lerp(iX, ex, 0.2), kapakY, lerp(dX, ex, 0.25), kapakY - 0.05 * h, dX, dY);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * (1.25 + T.kirpik * 0.4); ctx.stroke();
    if (T.kirpik) {
      ctx.beginPath(); ctx.moveTo(dX, dY); ctx.quadraticCurveTo(dX - ic * 0.15 * w * sx, dY - 0.2 * h, dX - ic * 0.34 * w * sx, dY - 0.36 * h);
      ctx.lineWidth = L * 0.9; ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(lerp(iX, ex, 0.25), ustY - 0.28 * h - kir * 0.1 * h); ctx.quadraticCurveTo(ex, ustY - 0.42 * h, lerp(dX, ex, 0.15), ustY - 0.22 * h);
    ctx.strokeStyle = rgba(KONTUR, 0.32); ctx.lineWidth = L * 0.5; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(iX, iY); ctx.quadraticCurveTo(ex, altY - 0.25 * h, dX, dY);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 1.15; ctx.stroke();
    if (T.kirpik) { ctx.beginPath(); ctx.moveTo(dX, dY); ctx.lineTo(dX - ic * 0.2 * w * sx, dY + 0.15 * h); ctx.lineWidth = L * 0.8; ctx.stroke(); }
  }
  // yaş: göz altı ve kaz ayağı çizgileri
  if (T.yas > 0) {
    ctx.strokeStyle = rgba(KONTUR, 0.18 * T.yas); ctx.lineWidth = L * 0.45;
    ctx.beginPath(); ctx.moveTo(lerp(iX, dX, 0.15), altY + 0.35 * h); ctx.quadraticCurveTo(ex, altY + 0.55 * h, lerp(iX, dX, 0.85), altY + 0.3 * h); ctx.stroke();
    const gk = clamp(d.ifade.gulus);
    if (gk > 0.3) {
      ctx.strokeStyle = rgba(KONTUR, 0.28 * T.yas * gk);
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(dX - ic * 0.15 * w * sx, dY + i * 0.32 * h); ctx.lineTo(dX - ic * 0.55 * w * sx, dY + i * 0.5 * h); ctx.stroke(); }
    }
  }
}

function kasCiz(ctx, T, d, L, ex, ey, sx, taraf) {
  const R = T.R, f = d.ifade, w = T.gozW * R;
  const ic = -taraf;
  const baz = ey - T.gozH * R * 1.0 - 0.2 * R - f.kasY * 0.13 * R - (f.gozAc - 1) * 0.1 * R + (d.kasEk || 0) * R;
  const icX = ex + ic * w * 1.0 * sx - ic * f.kasCat * 0.06 * R * sx, disX = ex - ic * w * 1.2 * sx;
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
  const ac = clamp(a.acik + (d.agizEk || 0));
  const sek = a.sekil;
  const SH = { A: [1.0, 0.5], E: [1.12, 0.3], I: [0.92, 0.24], O: [0.66, 0.44], U: [0.48, 0.32], C: [0.82, 0.26], S: [0.9, 0.14], F: [0.86, 0.13], M: [0.85, 0.02], X: [0.9, 0.18] };
  const sh = SH[sek] || SH.X;
  const gw = (T.ad === 'ZEYNEP' ? 0.32 : 0.38) * R * sx;
  const w = gw * lerp(1, sh[0], clamp(ac * 1.6)) * (1 + 0.16 * Math.max(0, f.gulus));
  const h = sh[1] * R * ac * 0.95;
  const kose = -f.gulus * 0.09 * R;
  if (h < 0.035 * R) {
    ctx.beginPath(); ctx.moveTo(mx - w * 0.5, my + kose);
    ctx.quadraticCurveTo(mx, my + f.gulus * 0.07 * R + 0.01 * R, mx + w * 0.5, my + kose);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.95; ctx.lineCap = 'round'; ctx.stroke();
    if (T.dudak) { ctx.beginPath(); ctx.moveTo(mx - w * 0.18, my + 0.13 * R); ctx.quadraticCurveTo(mx, my + 0.17 * R, mx + w * 0.18, my + 0.13 * R); ctx.strokeStyle = rgba(T.dudak, 0.6); ctx.lineWidth = L * 0.6; ctx.stroke(); }
    else if (!T.biyik) { ctx.beginPath(); ctx.moveTo(mx - w * 0.16, my + 0.16 * R); ctx.lineTo(mx + w * 0.16, my + 0.16 * R); ctx.strokeStyle = rgba(KONTUR, 0.25); ctx.lineWidth = L * 0.6; ctx.stroke(); }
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
  if (T.dudak) { ctx.beginPath(); ctx.moveTo(mx - w * 0.2, alt + h * 0.22 + 0.06 * R); ctx.quadraticCurveTo(mx, alt + h * 0.3 + 0.08 * R, mx + w * 0.2, alt + h * 0.22 + 0.06 * R); ctx.strokeStyle = rgba(T.dudak, 0.55); ctx.lineWidth = L * 0.55; ctx.stroke(); }
}

function biyikCiz(ctx, T, d, L, mx, my, sx) {
  const R = T.R, f = d.ifade, a = d.agiz || { acik: 0 };
  const ac = clamp(a.acik + (d.agizEk || 0));
  const w = 0.42 * R * sx, kalk = ac * 0.05 * R, kose = Math.max(0, f.gulus) * 0.05 * R;
  const y0 = my - 0.08 * R - kalk;
  const p = new Path2D();
  p.moveTo(mx - w * 1.02, y0 + 0.08 * R - kose);
  p.bezierCurveTo(mx - w * 0.85, y0 - 0.12 * R, mx - w * 0.35, y0 - 0.2 * R, mx, y0 - 0.15 * R);
  p.bezierCurveTo(mx + w * 0.35, y0 - 0.2 * R, mx + w * 0.85, y0 - 0.12 * R, mx + w * 1.02, y0 + 0.08 * R - kose);
  p.bezierCurveTo(mx + w * 0.8, y0 + 0.06 * R, mx + w * 0.4, y0 + 0.04 * R, mx, y0 + 0.02 * R);
  p.bezierCurveTo(mx - w * 0.4, y0 + 0.04 * R, mx - w * 0.8, y0 + 0.06 * R, mx - w * 1.02, y0 + 0.08 * R - kose);
  p.closePath();
  boya(ctx, p, T.biyikRenk, { r: '#0e0b0a', dx: 0, dy: -0.03 * R }, KONTUR, L * 0.7);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(120,110,105,0.45)'; ctx.lineWidth = L * 0.4;
  for (let i = -6; i <= 6; i++) { const x = mx + i * w * 0.15; ctx.beginPath(); ctx.moveTo(x, y0 - 0.16 * R); ctx.lineTo(x + Math.sign(i) * 0.04 * R, y0 + 0.06 * R); ctx.stroke(); }
  ctx.restore();
}

function yuzCiz(ctx, T, d, L, kafa) {
  const R = T.R, yaw = d.yaw, nod = d.nod || 0;
  const g = d.isik;
  ctx.save(); ctx.clip(kafa);
  const ny = nod * 0.22 * R;
  if (T.yanak) for (const tar of [-1, 1]) {
    const a = tar * 0.78 + yaw, v = Math.cos(a); if (v < 0.1) continue;
    ctx.save(); ctx.globalAlpha = (T.ad === 'HASAN' ? 0.16 : 0.22) * v + (d.kizar || 0) * 0.25 * v; ctx.fillStyle = T.yanak;
    ctx.beginPath(); ctx.ellipse(R * 0.93 * Math.sin(a), 0.5 * R + ny, 0.18 * R * v, 0.11 * R, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  // alın kırışıklığı
  if (T.yas > 0 && Math.cos(yaw) > 0.3) {
    const k = T.yas * (0.25 + 0.5 * clamp(d.ifade.kasY + d.ifade.kasUzgun * 0.5));
    ctx.strokeStyle = rgba(KONTUR, 0.2 * k); ctx.lineWidth = L * 0.5;
    for (let i = 0; i < 2; i++) { const y = -0.5 * R + i * 0.11 * R + ny * 0.5, x0 = R * Math.sin(yaw) * 0.9; ctx.beginPath(); ctx.moveTo(x0 - 0.32 * R, y + 0.02 * R); ctx.quadraticCurveTo(x0, y - 0.03 * R, x0 + 0.32 * R, y + 0.02 * R); ctx.stroke(); }
  }
  for (const tar of [-1, 1]) {
    const a = tar * 0.5 + yaw, v = Math.cos(a); if (v < 0.12) continue;
    const sx = Math.pow(v, 0.8);
    const ex = R * 0.98 * Math.sin(a), ey = T.gozY * R + ny;
    gozCiz(ctx, T, d, L, ex, ey, sx, tar);
    kasCiz(ctx, T, d, L, ex, ey, sx, tar);
  }
  // burun
  const v = Math.cos(yaw);
  if (v > 0.05) {
    const nx = R * 1.06 * Math.sin(yaw), nyy = 0.47 * R + ny;
    const yon = Math.abs(yaw) < 0.08 ? -g.dx || 1 : -Math.sign(yaw);
    const bb = T.ad === 'HASAN' ? 1.2 : 1;
    ctx.beginPath();
    ctx.moveTo(nx + yon * -0.02 * R, nyy - 0.2 * R);
    ctx.quadraticCurveTo(nx - yon * 0.11 * R * bb, nyy + 0.04 * R, nx - yon * 0.01 * R, nyy + 0.08 * R);
    ctx.strokeStyle = rgba(KONTUR, T.ad === 'ZEYNEP' ? 0.55 : 0.75); ctx.lineWidth = L * 0.75; ctx.lineCap = 'round'; ctx.stroke();
    ctx.fillStyle = rgba(T.tenG, 0.7); ctx.beginPath(); ctx.ellipse(nx + 0.02 * R * Math.sign(g.dx || 1), nyy + 0.1 * R, 0.11 * R * v * bb, 0.04 * R, 0, 0, TAU); ctx.fill();
  }
  // yanak-ağız çizgileri (yaş)
  if (T.yas > 0 && v > 0.3) {
    const gk = 0.35 + 0.65 * clamp(d.ifade.gulus);
    ctx.strokeStyle = rgba(KONTUR, 0.22 * T.yas * gk); ctx.lineWidth = L * 0.5;
    for (const tar of [-1, 1]) {
      const a = tar * 0.36 + yaw; if (Math.cos(a) < 0.2) continue;
      const x = R * Math.sin(a);
      ctx.beginPath(); ctx.moveTo(x - tar * 0.02 * R, 0.56 * R + ny); ctx.quadraticCurveTo(x + tar * 0.08 * R, 0.7 * R + ny, x + tar * 0.04 * R, 0.84 * R + ny); ctx.stroke();
    }
  }
  if (v > 0.1) {
    const mx = R * 0.93 * Math.sin(yaw), my = 0.71 * R * T.kafaUzun + ny, sx = Math.pow(v, 0.7);
    agizCiz(ctx, T, d, L, mx, my, sx);
    if (T.biyik) biyikCiz(ctx, T, d, L, mx, my, sx);
  }
  ctx.restore();
}

function gozlukCiz(ctx, T, d, L) {
  const R = T.R, yaw = d.yaw, ny = (d.nod || 0) * 0.22 * R - (d.gozlukKay || 0) * R;
  const cerceve = '#c9a24a', ey = T.gozY * R + ny + 0.02 * R;
  const merkez = [];
  for (const tar of [-1, 1]) {
    const a = tar * 0.5 + yaw, v = Math.cos(a); if (v < 0.05) { merkez.push(null); continue; }
    const sx = Math.pow(v, 0.8), ex = R * 1.02 * Math.sin(a);
    const w = 0.36 * R * sx, h = 0.27 * R;
    const p = new Path2D(); p.roundRect(ex - w, ey - h, w * 2, h * 2, 0.12 * R);
    ctx.fillStyle = 'rgba(190,215,255,0.12)'; ctx.fill(p);
    ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = L * 1.2;
    ctx.beginPath(); ctx.moveTo(ex - w * 0.5, ey + h); ctx.lineTo(ex + w * 0.3, ey - h); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 1.3; ctx.stroke(p);
    ctx.strokeStyle = cerceve; ctx.lineWidth = L * 0.75; ctx.stroke(p);
    merkez.push({ ex, w, a, tar });
  }
  if (merkez[0] && merkez[1]) {
    ctx.beginPath(); ctx.moveTo(merkez[0].ex + merkez[0].w, ey - 0.08 * R); ctx.quadraticCurveTo((merkez[0].ex + merkez[1].ex) / 2, ey - 0.16 * R, merkez[1].ex - merkez[1].w, ey - 0.08 * R);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 1.2; ctx.stroke(); ctx.strokeStyle = cerceve; ctx.lineWidth = L * 0.65; ctx.stroke();
  }
  for (const m of merkez) {
    if (!m) continue;
    const kx = R * 0.97 * Math.sin(m.tar * Math.PI / 2 + yaw), x0 = m.ex + m.tar * m.w;
    if (Math.abs(kx - x0) < 0.05 * R || Math.sign(kx - x0) !== m.tar) continue;
    ctx.beginPath(); ctx.moveTo(x0, ey - 0.12 * R); ctx.lineTo(kx, ey - 0.06 * R);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 1.1; ctx.stroke(); ctx.strokeStyle = cerceve; ctx.lineWidth = L * 0.6; ctx.stroke();
  }
}

function terCiz(ctx, T, d, L) {
  const R = T.R, k = clamp(d.ter), t = d.t || 0;
  const yon = d.yaw > 0 ? -1 : 1;
  const a = yon * 0.72 + d.yaw;
  if (Math.cos(a) < 0.1) return;
  const kay = ((t * 0.18) % 1) * 0.35 * R * (d.terAk ? 1 : 0.4);
  const x = R * 0.98 * Math.sin(a), y = -0.32 * R + kay;
  const s = 0.11 * R * (0.6 + 0.4 * k);
  ctx.save(); ctx.globalAlpha = k;
  const p = new Path2D(); p.moveTo(x, y - s * 1.6); p.bezierCurveTo(x + s * 0.9, y - s * 0.2, x + s, y + s, x, y + s); p.bezierCurveTo(x - s, y + s, x - s * 0.9, y - s * 0.2, x, y - s * 1.6); p.closePath();
  ctx.fillStyle = '#bfe4ff'; ctx.fill(p); ctx.strokeStyle = '#4f8fc0'; ctx.lineWidth = L * 0.6; ctx.stroke(p);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x - s * 0.3, y + s * 0.1, s * 0.22, s * 0.35, 0.3, 0, TAU); ctx.fill();
  ctx.restore();
}

/* =========================================================================
   ELLER (parmaklı)
   tip: acik | yumruk | isaret | say1 | say2 | say3 | tut | gozluk
   ========================================================================= */
function elCiz(ctx, T, L, el, ang, tar, tip) {
  const es = T.el;
  const r = ang - Math.PI / 2;
  // başparmak her zaman gövde ortasına (ve biraz yukarı) bakar
  const ist = [-tar, -0.35], lx = [Math.cos(r), Math.sin(r)];
  const bs = Math.sign(ist[0] * lx[0] + ist[1] * lx[1]) || -tar;
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(r);
  const parmak = (x, uz, gen) => {
    const p = new Path2D(); p.roundRect(x - gen / 2, 0.5 * es, gen, uz, gen / 2);
    boya(ctx, p, T.ten, { r: T.tenG, dx: 0.04 * es * bs, dy: 0 }, KONTUR, L * 0.85);
  };
  const acik = { acik: [1, 1, 1, 1], isaret: [1, 0, 0, 0], say1: [1, 0, 0, 0], say2: [1, 1, 0, 0], say3: [1, 1, 1, 0], yumruk: [0, 0, 0, 0], tut: [0, 0, 0, 0], gozluk: [0, 0, 0, 0] }[tip || 'acik'] || [1, 1, 1, 1];
  const xs = [0.3, 0.1, -0.1, -0.29].map(v => v * es * bs);         // işaret parmağı başparmağa yakın
  const uz = [0.5, 0.56, 0.52, 0.42].map(v => v * es), gen = 0.2 * es;
  // açık parmaklar avuçtan önce (avuç üstlerini kapatır)
  for (let i = 3; i >= 0; i--) if (acik[i]) parmak(xs[i], uz[i] + 0.12 * es, gen);
  const avuc = new Path2D(); avuc.roundRect(-0.43 * es, -0.05 * es, 0.86 * es, 0.72 * es, 0.26 * es);
  boya(ctx, avuc, T.ten, { r: T.tenG, dx: 0.1 * es * bs, dy: 0 }, KONTUR, L);
  // kapalı parmaklar: avucun ucunda boğum çizgileri
  ctx.strokeStyle = rgba(KONTUR, 0.6); ctx.lineWidth = L * 0.6; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) if (!acik[i]) { ctx.beginPath(); ctx.arc(xs[i], 0.62 * es, gen * 0.48, 0.15, Math.PI - 0.15); ctx.stroke(); }
  // başparmak
  const bp = new Path2D();
  const bacik = tip === 'acik' || tip === 'say3';
  if (bacik) bp.ellipse(bs * 0.48 * es, 0.32 * es, 0.15 * es, 0.33 * es, bs * 0.5, 0, TAU);
  else bp.ellipse(bs * 0.2 * es, 0.42 * es, 0.13 * es, 0.3 * es, bs * 1.25, 0, TAU);
  boya(ctx, bp, T.ten, { r: T.tenG, dx: 0.04 * es * bs, dy: 0 }, KONTUR, L * 0.85);
  if (tip === 'gozluk') { // elde gözlük
    ctx.save(); ctx.translate(0, 0.85 * es); ctx.rotate(-0.2);
    for (const s of [-1, 1]) { const p = new Path2D(); p.roundRect(s * 0.55 * es - 0.42 * es, -0.2 * es, 0.84 * es, 0.62 * es, 0.12 * es); ctx.fillStyle = 'rgba(190,215,255,0.18)'; ctx.fill(p); ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 1.2; ctx.stroke(p); ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = L * 0.7; ctx.stroke(p); }
    ctx.restore();
  }
  ctx.restore();
}

/* =========================================================================
   GÖVDE + KOLLAR + BACAKLAR
   ========================================================================= */
function karakterCiz(ctx, T, d) {
  const S = d.s * (d.zoom || 1);
  const L = cizgiPx(S) / S;
  const g = d.isik || { dx: 1, dy: 0.4 };
  const by = d.govdeYaw || 0, sb = Math.sin(by);
  const yaw = d.yaw ?? by;
  ctx.save();
  ctx.translate(d.x, d.y); ctx.scale(d.s, d.s);
  const ot = clamp(d.otur || 0), yu = clamp(d.yuru || 0), faz = d.faz || 0;
  if (d.golgeAlfa !== 0) {
    ctx.fillStyle = `rgba(10,8,16,${d.golgeAlfa ?? 0.22})`;
    ctx.beginPath(); ctx.ellipse(0, ot > 0.5 ? 7 : 0, T.omuz * 1.35, 4.8, 0, 0, TAU); ctx.fill();
  }
  const nef = d.nefes || 0;
  const bob = -yu * 1.8 * Math.abs(Math.cos(faz));
  const kalcaY = lerp(-T.kalcaY, -T.oturmaY, ot) + bob;
  const govdeBoy = T.kalcaY - T.omuzY;
  const omuzY = kalcaY + govdeBoy - nef * 0.9 + ot * 1.5 + (d.cokme || 0) * 4;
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
    const e = (d.eller && d.eller[ad]) || { x: tar * (omz + 0.5), y: 61 };
    const sx = tar * (omz - 3.4) + kx * 0.5, sy = omuzY + 4.8;
    let tx, ty;
    if (d.pankart) { tx = kx + d.pankart.x + tar * d.pankart.w * 0.42; ty = omuzY + d.pankart.y - d.pankart.h * 0.42; }
    else { const ph = faz + (tar > 0 ? 0 : Math.PI); tx = kx + e.x + yu * 1.2 * Math.sin(ph) * tar; ty = omuzY + e.y - yu * 2.6 * Math.sin(ph); }
    // dirsekXY verilmişse (yüze dokunma gibi derinlikli pozlar) dirsek doğrudan oraya konur
    const r = e.dirsekXY && !d.pankart ? { dirsek: [kx + e.dirsekXY[0], omuzY + e.dirsekXY[1]], el: [tx, ty] }
      : ik(sx, sy, tx, ty, T.kolUst, T.kolAlt, tar, d.pankart ? 'dis' : e.dirsek);
    kollar[ad] = { tar, s: [sx, sy], dirsek: r.dirsek, el: r.el, ang: Math.atan2(r.el[1] - r.dirsek[1], r.el[0] - r.dirsek[0]), tip: d.pankart ? 'tut' : e.tip, onde: !!e.on || !!d.pankart };
  }
  const ustKol = (k) => uzuv(ctx, [k.s, k.dirsek], T.kolK * 1.2, T.ceket, KONTUR, L, T.ceketG);
  const altKol = (k) => {
    const { dirsek, el, ang, tar } = k;
    const m = [lerp(dirsek[0], el[0], 0.84), lerp(dirsek[1], el[1], 0.84)];
    const m2 = [lerp(dirsek[0], el[0], 0.95), lerp(dirsek[1], el[1], 0.95)];
    uzuv(ctx, [m, m2], T.bilekK * 1.25, T.gomlek, KONTUR, L);
    uzuv(ctx, [dirsek, m], T.kolK * 1.1, T.ceket, KONTUR, L, T.ceketG);
    elCiz(ctx, T, L, el, ang, tar, k.tip);
  };

  // ---- bacaklar ----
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
    f.moveTo(fx - 5.2 * fs, fy); f.quadraticCurveTo(fx - 6.6 * fs, fy + 6.8 * fs, fx, fy + 7.2 * fs); f.quadraticCurveTo(fx + 6.6 * fs, fy + 6.8 * fs, fx + 5.2 * fs, fy);
    f.closePath();
    boya(ctx, f, T.ayakkabi, { r: T.ayakkabiG, dx: g.dx * 1.2, dy: -1.5 }, KONTUR, L);
  };
  const ofs = (a, c, w) => { const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l * w, dx / l * w]; };
  const ayakta = (b) => {
    const { hip, diz, bilek } = b;
    const o1 = ofs(hip, diz, T.uylukK * 0.5), o2 = ofs(diz, bilek, T.baldirK * 0.5);
    const p = new Path2D();
    p.moveTo(hip[0] + o1[0], hip[1] + o1[1]); p.lineTo(diz[0] + o1[0] * 0.85, diz[1] + o1[1]);
    p.lineTo(bilek[0] + o2[0] * 1.08, bilek[1] + o2[1]); p.lineTo(bilek[0] - o2[0] * 1.08, bilek[1] - o2[1]);
    p.lineTo(diz[0] - o1[0] * 0.85, diz[1] - o1[1]); p.lineTo(hip[0] - o1[0], hip[1] - o1[1]); p.closePath();
    boya(ctx, p, T.alt, { r: T.altG, dx: g.dx * 2.2, dy: 0 }, KONTUR, L);
    ayakCiz(b);
  };
  const baldirOtur = (b) => {
    const { diz, bilek } = b, wD = T.baldirK * 0.54;
    const p = new Path2D();
    p.moveTo(diz[0] - wD * 1.05, diz[1] + 2); p.lineTo(bilek[0] - wD, bilek[1]); p.lineTo(bilek[0] + wD, bilek[1]); p.lineTo(diz[0] + wD * 1.05, diz[1] + 2); p.closePath();
    boya(ctx, p, T.alt, { r: T.altG, dx: g.dx * 2.2, dy: 0 }, KONTUR, L);
    ayakCiz(b);
  };
  const dizOtur = (b) => {
    const { diz } = b, w = T.uylukK * 0.62;
    const p = new Path2D();
    p.moveTo(diz[0] - w, diz[1] + 6);
    p.bezierCurveTo(diz[0] - w * 1.08, diz[1] - 3, diz[0] - w * 0.6, diz[1] - 7.5, diz[0], diz[1] - 7.5);
    p.bezierCurveTo(diz[0] + w * 0.6, diz[1] - 7.5, diz[0] + w * 1.08, diz[1] - 3, diz[0] + w, diz[1] + 6);
    p.quadraticCurveTo(diz[0], diz[1] + 8.5, diz[0] - w, diz[1] + 6); p.closePath();
    boya(ctx, p, T.alt, { r: T.altG, dx: g.dx * 2.6, dy: 1.2 }, KONTUR, L);
  };
  const kucak = () => {
    const p = new Path2D(), w = T.kalca + 1.5;
    p.moveTo(-w, kalcaY - 4); p.lineTo(w, kalcaY - 4); p.lineTo(w * 0.95, kalcaY + 6); p.quadraticCurveTo(0, kalcaY + 13, -w * 0.95, kalcaY + 6); p.closePath();
    boya(ctx, p, T.alt, { r: T.altG, dx: g.dx * 3, dy: 0 }, KONTUR, L);
  };

  // ---- gövde yolu ----
  const gW = T.gogus, bW = T.bel + (T.gobek ? 1.5 : 0);
  const etekY = kalcaY - 1 + ot * 1.5 + (T.giysi === 'takim' || T.giysi === 'ceket' ? 4 : 1);
  const nk = T.R * T.boyunK * 1.08;
  const uzak = 1 - Math.abs(sb) * 0.18;
  const sagO = sb > 0 ? omz * uzak : omz, solO = sb < 0 ? omz * uzak : omz;
  const gb = T.gobek ? 3.2 : 0;
  const govde = new Path2D();
  govde.moveTo(-nk + kx, omuzY - 1.2);
  govde.bezierCurveTo(-nk * 0.6 + kx, omuzY - 1, -solO * 0.7, omuzY - 0.5, -solO, omuzY + 3.2);
  govde.bezierCurveTo(-solO - 1.6, omuzY + 9, -gW - 0.6, omuzY + 14, -gW, omuzY + 18);
  govde.bezierCurveTo(-gW + 1 - gb, belY - 6, -bW - 0.5 - gb, belY - 2, -bW - 0.3 - gb * 0.6, belY);
  govde.bezierCurveTo(-bW - 1 - gb * 0.5, etekY - 6, -T.kalca - 1.5, etekY - 2, -T.kalca - 2 - ot, etekY);
  govde.quadraticCurveTo(0, etekY + 2.2, T.kalca + 2 + ot, etekY);
  govde.bezierCurveTo(T.kalca + 1.5, etekY - 2, bW + 1 + gb * 0.5, etekY - 6, bW + 0.3 + gb * 0.6, belY);
  govde.bezierCurveTo(bW + 0.5 + gb, belY - 2, gW - 1 + gb, belY - 6, gW, omuzY + 18);
  govde.bezierCurveTo(gW + 0.6, omuzY + 14, sagO + 1.6, omuzY + 9, sagO, omuzY + 3.2);
  govde.bezierCurveTo(sagO * 0.7, omuzY - 0.5, nk * 0.6 + kx, omuzY - 1, nk + kx, omuzY - 1.2);
  govde.closePath();

  const yaka = (genis) => { // gömlek yakası
    for (const s of [-1, 1]) {
      const p = new Path2D();
      p.moveTo(s * nk * 1.02 + kx, omuzY - 2.2); p.lineTo(s * 0.4 + kx, omuzY + 3.6 * genis); p.lineTo(s * nk * 1.55 + kx, omuzY + 3.4 * genis);
      p.quadraticCurveTo(s * nk * 1.5 + kx, omuzY - 0.5, s * nk * 1.02 + kx, omuzY - 2.2); p.closePath();
      boya(ctx, p, T.gomlek, { r: T.gomlekG, dx: s * 0.5, dy: 0.4 }, KONTUR, L * 0.85);
    }
  };
  const govdeCiz = () => {
    boya(ctx, govde, T.ceket, { r: T.ceketG, dx: g.dx * 3.4, dy: g.dy * 1.5 }, KONTUR, L);
    ctx.save(); ctx.clip(govde);
    const ac = new Path2D();   // ceketin önündeki açıklık (gömlek)
    if (T.giysi === 'takim') {
      ac.moveTo(-nk * 1.05 + kx, omuzY - 1.5); ac.lineTo(kx, omuzY + 27); ac.lineTo(nk * 1.05 + kx, omuzY - 1.5); ac.closePath();
    } else if (T.giysi === 'ceket') {
      ac.moveTo(-nk * 1.15 + kx, omuzY - 1.5); ac.bezierCurveTo(-nk * 0.9 + kx, omuzY + 10, -5.5 + kx, omuzY + 20, -7.5 + kx - gb * 0.4, etekY + 3);
      ac.lineTo(7.5 + kx + gb * 0.4, etekY + 3); ac.bezierCurveTo(5.5 + kx, omuzY + 20, nk * 0.9 + kx, omuzY + 10, nk * 1.15 + kx, omuzY - 1.5); ac.closePath();
    } else {
      ac.moveTo(-nk * 1.1 + kx, omuzY - 1.5); ac.bezierCurveTo(-nk * 0.7 + kx, omuzY + 8, -3.2 + kx, omuzY + 16, -4.5 + kx, etekY + 3);
      ac.lineTo(4.5 + kx, etekY + 3); ac.bezierCurveTo(3.2 + kx, omuzY + 16, nk * 0.7 + kx, omuzY + 8, nk * 1.1 + kx, omuzY - 1.5); ac.closePath();
    }
    boya(ctx, ac, T.gomlek, { r: T.gomlekG, dx: g.dx * 1.2, dy: 0 }, null, 0);
    ctx.save(); ctx.clip(ac);
    if (T.giysi === 'ceket') { // ekose
      ctx.strokeStyle = rgba(T.ekose, 0.55);
      for (let x = -30; x <= 30; x += 3.2) { ctx.lineWidth = (Math.round(x / 3.2) % 2 ? 0.55 : 1.2); ctx.beginPath(); ctx.moveTo(kx + x, omuzY - 5); ctx.lineTo(kx + x, etekY + 5); ctx.stroke(); }
      for (let y = -4; y <= 70; y += 3.2) { ctx.lineWidth = (Math.round(y / 3.2) % 2 ? 0.55 : 1.2); ctx.beginPath(); ctx.moveTo(kx - 30, omuzY + y); ctx.lineTo(kx + 30, omuzY + y); ctx.stroke(); }
      ctx.fillStyle = '#f4f7fb'; for (let y = omuzY + 6; y < etekY; y += 6.5) { ctx.beginPath(); ctx.arc(kx, y, 0.55, 0, TAU); ctx.fill(); }
    }
    if (T.giysi === 'takim') { // kravat
      const k = new Path2D();
      k.moveTo(kx - 1.6, omuzY + 0.2); k.lineTo(kx + 1.6, omuzY + 0.2); k.lineTo(kx + 1.1, omuzY + 3.2); k.lineTo(kx - 1.1, omuzY + 3.2); k.closePath();
      boya(ctx, k, T.kravat, null, KONTUR, L * 0.8);
      const b = new Path2D();
      b.moveTo(kx - 1.1, omuzY + 3.2); b.lineTo(kx + 1.1, omuzY + 3.2); b.lineTo(kx + 2.4, omuzY + 26); b.lineTo(kx, omuzY + 29); b.lineTo(kx - 2.4, omuzY + 26); b.closePath();
      boya(ctx, b, T.kravat, { r: T.kravatG, dx: 0.8, dy: 0 }, KONTUR, L * 0.8);
      ctx.save(); ctx.clip(b); ctx.strokeStyle = rgba('#d9a7b0', 0.35); ctx.lineWidth = 0.5;
      for (let y = 0; y < 34; y += 2.4) { ctx.beginPath(); ctx.moveTo(kx - 4, omuzY + y); ctx.lineTo(kx + 4, omuzY + y + 3); ctx.stroke(); }
      ctx.restore();
    }
    if (T.giysi === 'hirka') { ctx.fillStyle = '#e2c26a'; ctx.beginPath(); ctx.arc(kx, omuzY + 8.5, 0.9, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba('#c8a24a', 0.9); ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(kx - 3, omuzY + 0.5); ctx.quadraticCurveTo(kx, omuzY + 8, kx + 3, omuzY + 0.5); ctx.stroke(); }
    ctx.restore();
    ctx.lineWidth = L; ctx.strokeStyle = KONTUR; ctx.stroke(ac);
    // yaka kenarı / ceket yakası (revers)
    ctx.strokeStyle = rgba(T.ceketP, 0.9); ctx.lineWidth = L * 1.4;
    if (T.giysi === 'takim') {
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * nk * 1.6 + kx, omuzY - 0.5); ctx.lineTo(s * 4.8 + kx, omuzY + 9); ctx.lineTo(s * 0.9 + kx, omuzY + 24); ctx.stroke(); }
      ctx.fillStyle = '#0c1226'; for (const y of [29.5, 37]) { ctx.beginPath(); ctx.arc(kx, omuzY + y, 0.9, 0, TAU); ctx.fill(); }
      const c = new Path2D(); c.moveTo(kx + gW * 0.42, omuzY + 12); c.lineTo(kx + gW * 0.42 + 4.5, omuzY + 12); c.lineTo(kx + gW * 0.42 + 2.6, omuzY + 9.2); c.closePath(); boya(ctx, c, T.cep, null, KONTUR, L * 0.6);
      ctx.strokeStyle = rgba(T.ceketG, 0.9); ctx.lineWidth = L * 0.7; ctx.beginPath(); ctx.moveTo(kx + gW * 0.4, omuzY + 12.2); ctx.lineTo(kx + gW * 0.4 + 5.5, omuzY + 12.2); ctx.stroke();
    } else if (T.giysi === 'ceket') {
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * nk * 1.7 + kx, omuzY - 0.5); ctx.lineTo(s * 6.5 + kx, omuzY + 10); ctx.lineTo(s * 5.8 + kx, omuzY + 18); ctx.stroke(); }
      ctx.strokeStyle = rgba(T.ceketG, 0.9); ctx.lineWidth = L * 0.7;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(kx + s * (bW * 0.55), belY + 5); ctx.lineTo(kx + s * (bW * 0.55 + 5 * s * s), belY + 5); ctx.stroke(); }
    }
    // kırışıklık çizgileri
    ctx.strokeStyle = rgba(T.ceketG, 0.9); ctx.lineWidth = L * 0.55;
    ctx.beginPath(); ctx.moveTo(-bW + 2, belY + 1); ctx.quadraticCurveTo(-bW + 5, belY + 3, -bW + 7, belY + 2.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bW - 2.5, belY - 3); ctx.quadraticCurveTo(bW - 5, belY - 1, bW - 7.5, belY - 1.5); ctx.stroke();
    ctx.restore();
    yaka(T.giysi === 'hirka' ? 1.1 : 1);
    if (T.giysi === 'takim') { const k = new Path2D(); k.moveTo(kx - 1.6, omuzY + 0.2); k.lineTo(kx + 1.6, omuzY + 0.2); k.lineTo(kx + 1.1, omuzY + 3.2); k.lineTo(kx - 1.1, omuzY + 3.2); k.closePath(); boya(ctx, k, T.kravat, null, KONTUR, L * 0.8); }
  };
  const boyunCiz = () => {
    const bw = T.R * T.boyunK;
    const p = new Path2D(), ust = hy + T.R * 0.6;
    p.moveTo(hx - bw, ust); p.lineTo(kx - bw * 1.05, omuzY + 1); p.lineTo(kx + bw * 1.05, omuzY + 1); p.lineTo(hx + bw, ust); p.closePath();
    boya(ctx, p, T.ten, { r: T.tenG, dx: g.dx * 1.6, dy: 0 }, KONTUR, L);
    ctx.save(); ctx.clip(p); ctx.fillStyle = T.tenG;
    ctx.beginPath(); ctx.ellipse(hx, hy + T.R * 1.02, T.R * 0.66, T.R * 0.36, 0, 0, TAU); ctx.fill(); ctx.restore();
  };
  const kafaDon = (f) => { ctx.save(); ctx.translate(hx, hy + T.R); ctx.rotate(egim); ctx.translate(0, -T.R); f(); ctx.restore(); };
  const dd = { ...d, yaw, isik: g };

  // ==== ÇİZİM SIRASI ====
  if (T.sacP0.kuyruk) kafaDon(() => atKuyrugu(ctx, T, dd, L));
  for (const k of [kollar.sol, kollar.sag]) { if (!k.onde) { ustKol(k); altKol(k); } }
  if (ot < 0.5) { kucak(); bs.slice().sort((a, b) => a.kald - b.kald).forEach(ayakta); }
  else bs.forEach(baldirOtur);
  boyunCiz(); govdeCiz();
  if (ot >= 0.5) bs.forEach(dizOtur);
  for (const k of [kollar.sol, kollar.sag]) if (k.onde) ustKol(k);
  kafaDon(() => kafaCiz(ctx, T, dd, L));
  if (d.pankart) pankartCiz(ctx, T, d, kx, omuzY, L);
  for (const k of [kollar.sol, kollar.sag]) if (k.onde) altKol(k);
  if (d.onCiz) d.onCiz(ctx, { kx, omuzY, L, kollar });
  ctx.restore();
  return { kafa: [d.x + hx * d.s, d.y + hy * d.s], R: T.R * d.s };
}

// Zeynep'in pankartı: "BABA SEN YAPARSIN!"
function pankartCiz(ctx, T, d, kx, omuzY, L) {
  const P = d.pankart, x = kx + P.x, y = omuzY + P.y;
  ctx.save(); ctx.translate(x, y); ctx.rotate(P.a || 0);
  const p = new Path2D(); p.roundRect(-P.w / 2, -P.h / 2, P.w, P.h, 1.2);
  boya(ctx, p, '#f4e7c8', { r: '#dccb9f', dx: 1.4, dy: 1 }, KONTUR, L * 1.1);
  ctx.fillStyle = '#c8233b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `400 ${P.h * 0.3}px "Permanent Marker", sans-serif`;
  ctx.fillText('BABA', -P.w * 0.18, -P.h * 0.2);
  ctx.fillStyle = '#1f3d8a'; ctx.fillText('SEN', P.w * 0.24, -P.h * 0.2);
  ctx.fillStyle = '#c8233b'; ctx.font = `400 ${P.h * 0.34}px "Permanent Marker", sans-serif`; ctx.fillText('YAPARSIN!', 0, P.h * 0.2);
  ctx.strokeStyle = '#e0a020'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-P.w * 0.38, P.h * 0.4); ctx.quadraticCurveTo(0, P.h * 0.46, P.w * 0.38, P.h * 0.38); ctx.stroke();
  // kalpler
  for (const s of [-1, 1]) { ctx.fillStyle = '#e0405a'; const hx0 = s * P.w * 0.43, hy0 = -P.h * 0.32, r0 = P.h * 0.06; ctx.beginPath(); ctx.moveTo(hx0, hy0 + r0 * 1.2); ctx.bezierCurveTo(hx0 - r0 * 1.6, hy0, hx0 - r0 * 0.8, hy0 - r0 * 1.3, hx0, hy0 - r0 * 0.4); ctx.bezierCurveTo(hx0 + r0 * 0.8, hy0 - r0 * 1.3, hx0 + r0 * 1.6, hy0, hx0, hy0 + r0 * 1.2); ctx.fill(); }
  ctx.restore();
}

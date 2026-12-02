/* ANNESİNİN KUZUSU — 2D karakter iskeleti (İLK EVİM motorunun geliştirilmiş hâli: sahne ışığı, parmaklı eller, yeni saçlar)
   Yerel birim ~cm. Orijin: ayakların ortası, zemin. Çizimde y aşağı pozitif (yükseklik h → y = -h).
   Katman sırası (ön görünüş): arka kol → arka saç → bacaklar → gövde (+karın) → kollar → başörtüsü örtüsü / boyun
   → kafa (yüz, kaş, göz, burun, ağız, sakal, gözyaşı) → ön saç / başörtüsü kenarı → öndeki kollar → tutulan nesneler */
'use strict';
const KONTUR = '#4a302b';

const BEDEN = {
  kadin: { boy: 158, R: 15.5, omuzY: 120, kalcaY: 76, dizY: 40, belY: 92, omuzW: 15.5, gogusW: 14.2, belW: 12, kalcaW: 14, kolUst: 22, kolAlt: 20, kolK: 5.0, uylukK: 14, baldirK: 9.8, el: 6.6, boyun: 0.3, gozY: 0.2, gozX: 0.41, gozW: 0.21, gozH: 0.27, cocuk: 0 },
  erkek: { boy: 174, R: 15.8, omuzY: 134, kalcaY: 84, dizY: 45, belY: 100, omuzW: 19, gogusW: 17.5, belW: 14.5, kalcaW: 13.5, kolUst: 25, kolAlt: 23, kolK: 6.3, uylukK: 15.5, baldirK: 11.2, el: 7.9, boyun: 0.38, gozY: 0.17, gozX: 0.4, gozW: 0.19, gozH: 0.23, cocuk: 0 },
  genc:  { boy: 154, R: 15, omuzY: 117, kalcaY: 75, dizY: 40, belY: 90, omuzW: 14.5, gogusW: 13, belW: 11, kalcaW: 13, kolUst: 21.5, kolAlt: 19.5, kolK: 4.7, uylukK: 13, baldirK: 9.3, el: 6.4, boyun: 0.29, gozY: 0.21, gozX: 0.41, gozW: 0.22, gozH: 0.28, cocuk: 0.15 },
  cocuk: { boy: 116, R: 15.5, omuzY: 79, kalcaY: 50, dizY: 27, belY: 61, omuzW: 12, gogusW: 11.2, belW: 10.6, kalcaW: 10.8, kolUst: 15.5, kolAlt: 14.5, kolK: 4.4, uylukK: 11, baldirK: 8.4, el: 5.5, boyun: 0.28, gozY: 0.27, gozX: 0.43, gozW: 0.25, gozH: 0.3, cocuk: 0.75 },
  bebek: { boy: 76, R: 14, omuzY: 45, kalcaY: 28, dizY: 14, belY: 35, omuzW: 10, gogusW: 10.4, belW: 10.6, kalcaW: 9.8, kolUst: 10.5, kolAlt: 10, kolK: 4.4, uylukK: 9.6, baldirK: 7.6, el: 4.6, boyun: 0.26, gozY: 0.3, gozX: 0.44, gozW: 0.26, gozH: 0.3, cocuk: 1 },
};
function tasarim(beden, o) { return Object.assign({}, BEDEN[beden], { beden }, o); }

const IFADE = {
  notr:      { kasY: 0, kasUzgun: 0, kasCat: 0, gozAc: 1, gozGul: 0, sik: 0, gulus: 0.12, agizAc: 0 },
  gulumse:   { kasY: 0.08, kasUzgun: 0, kasCat: 0, gozAc: 0.95, gozGul: 0.25, sik: 0, gulus: 0.6, agizAc: 0 },
  mutlu:     { kasY: 0.2, kasUzgun: 0, kasCat: 0, gozAc: 1, gozGul: 1, sik: 0, gulus: 0.95, agizAc: 0.25 },
  sefkat:    { kasY: 0.1, kasUzgun: 0.35, kasCat: 0, gozAc: 0.82, gozGul: 0.2, sik: 0, gulus: 0.45, agizAc: 0 },
  aci:       { kasY: 0.1, kasUzgun: 0.8, kasCat: 0.35, gozAc: 0.7, gozGul: 0, sik: 0.7, gulus: -0.5, agizAc: 0.12 },
  sanci:     { kasY: 0.2, kasUzgun: 0.9, kasCat: 0.4, gozAc: 0.6, gozGul: 0, sik: 1, gulus: -0.6, agizAc: 0.35 },
  endise:    { kasY: 0.3, kasUzgun: 0.75, kasCat: 0, gozAc: 1.05, gozGul: 0, sik: 0, gulus: -0.3, agizAc: 0 },
  sasir:     { kasY: 0.9, kasUzgun: 0.2, kasCat: 0, gozAc: 1.2, gozGul: 0, sik: 0, gulus: 0, agizAc: 0.35 },
  uykulu:    { kasY: -0.05, kasUzgun: 0.15, kasCat: 0, gozAc: 0.45, gozGul: 0, sik: 0, gulus: 0.05, agizAc: 0 },
  uyuyor:    { kasY: 0, kasUzgun: 0, kasCat: 0, gozAc: 0, gozGul: 0, sik: 0, gulus: 0.1, agizAc: 0.12 },
  aglamakli: { kasY: 0.2, kasUzgun: 1, kasCat: 0, gozAc: 0.9, gozGul: 0, sik: 0, gulus: -0.45, agizAc: 0.05 },
  mutluAgla: { kasY: 0.35, kasUzgun: 0.85, kasCat: 0, gozAc: 0.85, gozGul: 0.55, sik: 0, gulus: 0.75, agizAc: 0.15 },
  bikkin:    { kasY: 0.25, kasUzgun: 0, kasCat: 0.1, gozAc: 0.72, gozGul: 0, sik: 0, gulus: -0.15, agizAc: 0 },
  dua:       { kasY: 0.1, kasUzgun: 0.45, kasCat: 0, gozAc: 0, gozGul: 0, sik: 0, gulus: 0.2, agizAc: 0 },
  hayran:    { kasY: 0.45, kasUzgun: 0.3, kasCat: 0, gozAc: 1.1, gozGul: 0.1, sik: 0, gulus: 0.55, agizAc: 0.1 },
  kikir:     { kasY: 0.35, kasUzgun: 0, kasCat: 0, gozAc: 1, gozGul: 1, sik: 0, gulus: 1, agizAc: 0.55 },
};
function ifade(a, b, k) { const A = typeof a === 'string' ? IFADE[a] : a, B = typeof b === 'string' ? IFADE[b] : b; if (b === undefined) return A; const o = {}; for (const q in A) o[q] = lerp(A[q], B[q] ?? A[q], k); return o; }
// zaman çizelgesinden ifade: [[t, 'ad'], [t2, 'ad2'], ...] (geçiş 0.35 sn)
function ifadeZaman(t, liste, gecis = 0.35) {
  let i = 0; while (i < liste.length - 1 && t >= liste[i + 1][0]) i++;
  if (i === 0 && t < liste[0][0]) return ifade(liste[0][1]);
  const simdi = liste[i], onceki = liste[i - 1];
  if (onceki && t - simdi[0] < (simdi[2] || gecis)) return ifade(onceki[1], simdi[1], ss((t - simdi[0]) / (simdi[2] || gecis)));
  return ifade(simdi[1]);
}

function ik(sx, sy, tx, ty, a, b, dis) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
  d = clamp(d, Math.abs(a - b) + 0.5, a + b - 0.2);
  const th = Math.atan2(dy, dx), al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const c1 = [sx + a * Math.cos(th + al), sy + a * Math.sin(th + al)], c2 = [sx + a * Math.cos(th - al), sy + a * Math.sin(th - al)];
  let e;
  if (typeof dis === 'object') { const sc = c => c[1] + 0.35 * (c[0] - sx) * dis.tar; e = sc(c1) >= sc(c2) ? c1 : c2; }
  else e = (c1[0] - sx) * dis > (c2[0] - sx) * dis ? c1 : c2;
  return { dirsek: e, el: [sx + Math.cos(th) * d, sy + Math.sin(th) * d] };
}
function kapsul(a, b, w0, w1) { // konik kapsül (omuzda kalın, bileğe doğru ince)
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 0.001, nx = -dy / l, ny = dx / l, an = Math.atan2(dy, dx);
  const p = new Path2D();
  p.moveTo(a[0] + nx * w0 / 2, a[1] + ny * w0 / 2); p.lineTo(b[0] + nx * w1 / 2, b[1] + ny * w1 / 2);
  p.arc(b[0], b[1], w1 / 2, an + Math.PI / 2, an - Math.PI / 2, true);
  p.lineTo(a[0] - nx * w0 / 2, a[1] - ny * w0 / 2);
  p.arc(a[0], a[1], w0 / 2, an - Math.PI / 2, an + Math.PI / 2, true);
  p.closePath(); return p;
}
function uzuv(ctx, pts, kalin, renk, kontur, lw, golgeRenk) {
  const yol = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  yol(); ctx.strokeStyle = kontur; ctx.lineWidth = kalin + lw * 2; ctx.stroke();
  yol(); ctx.strokeStyle = renk; ctx.lineWidth = kalin; ctx.stroke();
  if (golgeRenk) { ctx.save(); ctx.translate(kalin * 0.2, kalin * 0.05); yol(); ctx.strokeStyle = golgeRenk; ctx.lineWidth = kalin * 0.38; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.restore(); }
}

/* =========================== KAFA =========================== */
function kafaYolu(T, yaw) {
  const R = T.R, c = T.cocuk || 0, sy = Math.sin(yaw);
  const k = (x, y) => [x + sy * 0.12 * R * clamp((y / R + 0.2) / 1.2), y];
  const p = new Path2D();
  const jx = lerp(0.7, 0.8, c) * R, jy = lerp(0.8, 0.72, c) * R;
  const S = [
    [0, -1.04 * R],
    [0.6 * R, -1.04 * R, 1.0 * R, -0.66 * R, 1.0 * R, -0.05 * R],
    [1.0 * R, lerp(0.42, 0.5, c) * R, lerp(0.9, 0.98, c) * R, jy - 0.05 * R, jx, jy],
    [lerp(0.5, 0.62, c) * R, lerp(0.98, 1.0, c) * R, 0.26 * R, 1.04 * R, 0, 1.04 * R],
  ];
  let q = k(S[0][0], S[0][1]); p.moveTo(q[0], q[1]);
  for (let i = 1; i < S.length; i++) { const s = S[i], a = k(s[0], s[1]), b = k(s[2], s[3]), d = k(s[4], s[5]); p.bezierCurveTo(a[0], a[1], b[0], b[1], d[0], d[1]); }
  for (let i = S.length - 1; i >= 1; i--) { const s = S[i], pr = S[i - 1], a = k(-s[2], s[3]), b = k(-s[0], s[1]), d = k(-(pr.length > 2 ? pr[4] : pr[0]), pr.length > 2 ? pr[5] : pr[1]); p.bezierCurveTo(a[0], a[1], b[0], b[1], d[0], d[1]); }
  p.closePath(); return p;
}

// Başörtüsünde yüz açıklığı (alın kapalı, çene altı sarılı)
function basortuAcikligi(T, yaw) {
  const R = T.R, sy = Math.sin(yaw) * 0.12 * R, p = new Path2D();
  p.moveTo(sy, -0.74 * R);
  p.bezierCurveTo(0.55 * R + sy, -0.76 * R, 0.86 * R + sy, -0.45 * R, 0.87 * R + sy, 0.08 * R);
  p.bezierCurveTo(0.88 * R + sy, 0.5 * R, 0.62 * R + sy, 0.9 * R, sy * 0.6, 1.02 * R);
  p.bezierCurveTo(-0.62 * R + sy, 0.9 * R, -0.88 * R + sy, 0.5 * R, -0.87 * R + sy, 0.08 * R);
  p.bezierCurveTo(-0.86 * R + sy, -0.45 * R, -0.55 * R + sy, -0.76 * R, sy, -0.74 * R);
  p.closePath(); return p;
}
// başörtüsü dış silüeti + omuzlara dökülen örtü. omuzDy: kafa merkezinden omuz çizgisine (aşağı +)
function basortuDis(T, yaw, omuzDy, arka) {
  const R = T.R, sy = Math.sin(yaw) * 0.08 * R, ow = T.omuzW + 2.5, alt = omuzDy + (arka ? 26 : 19);
  const p = new Path2D();
  p.moveTo(sy, -1.2 * R);
  p.bezierCurveTo(0.72 * R + sy, -1.22 * R, 1.2 * R + sy, -0.8 * R, 1.2 * R + sy, -0.05 * R);
  p.bezierCurveTo(1.22 * R + sy, 0.55 * R, 1.08 * R, 0.95 * R, ow * 0.82, omuzDy - 2);
  p.bezierCurveTo(ow * 1.02, omuzDy + 2, ow * 1.04, omuzDy + 9, ow * 0.95, alt - 4);
  p.bezierCurveTo(ow * 0.62, alt + 1, ow * 0.3, alt + 3.5, 0, alt + (arka ? 2 : 5));
  p.bezierCurveTo(-ow * 0.3, alt + 3.5, -ow * 0.62, alt + 1, -ow * 0.95, alt - 4);
  p.bezierCurveTo(-ow * 1.04, omuzDy + 9, -ow * 1.02, omuzDy + 2, -ow * 0.82, omuzDy - 2);
  p.bezierCurveTo(-1.08 * R, 0.95 * R, -1.22 * R + sy, 0.55 * R, -1.2 * R + sy, -0.05 * R);
  p.bezierCurveTo(-1.2 * R + sy, -0.8 * R, -0.72 * R + sy, -1.22 * R, sy, -1.2 * R);
  p.closePath(); return p;
}
function desenCiz(ctx, p, desen, R, renk, x0, y0, w, h) {
  if (!desen) return;
  ctx.save(); ctx.clip(p); ctx.fillStyle = renk;
  const ad = desen === 'cicek' ? 0.42 * R : desen === 'kalp' ? 0.5 * R : 0.34 * R;
  let sat = 0;
  for (let y = y0; y < y0 + h; y += ad, sat++) for (let x = x0 + (sat % 2) * ad / 2; x < x0 + w; x += ad) {
    if (desen === 'nokta') { ctx.beginPath(); ctx.arc(x, y, 0.045 * R, 0, TAU); ctx.fill(); }
    else if (desen === 'cicek') { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 0.05 * R, y + Math.sin(a) * 0.05 * R, 0.035 * R, 0, TAU); ctx.fill(); } }
    else if (desen === 'cizgi') { if (sat === 0) { ctx.fillStyle = renk; for (let xx = x0; xx < x0 + w; xx += 0.22 * R) ctx.fillRect(xx, y0, 0.07 * R, h); } }
    else if (desen === 'kalp') { const s = 0.05 * R; ctx.beginPath(); ctx.moveTo(x, y + s); ctx.bezierCurveTo(x - 2 * s, y - s * 0.4, x - s * 0.8, y - 1.8 * s, x, y - 0.6 * s); ctx.bezierCurveTo(x + s * 0.8, y - 1.8 * s, x + 2 * s, y - s * 0.4, x, y + s); ctx.fill(); }
  }
  ctx.restore();
}

function gozCiz(ctx, T, d, L, ex, ey, sx, taraf) {
  const R = T.R, f = d.ifade, w = T.gozW * R;
  const ac = clamp(f.gozAc * (1 - clamp(d.kirp || 0)), 0, 1.4), gg = clamp(f.gozGul), sik = clamp(f.sik);
  const h = T.gozH * R;
  const ic = -taraf, iX = ex + ic * w * sx, dX = ex - ic * w * sx;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (sik > 0.5) { // sıkılmış göz: > <
    ctx.beginPath(); ctx.moveTo(dX, ey - h * 0.55); ctx.quadraticCurveTo(ex + ic * w * 0.2 * sx, ey - 0.05 * h, iX + ic * 0.1 * w, ey); ctx.quadraticCurveTo(ex + ic * w * 0.2 * sx, ey + 0.1 * h, dX, ey + h * 0.45);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 1.25; ctx.stroke(); return;
  }
  if (gg > 0.65 && ac > 0.2) { // mutlu kapalı göz: ∩
    ctx.beginPath(); ctx.moveTo(iX, ey + 0.15 * h); ctx.quadraticCurveTo(ex, ey - h * 0.95, dX, ey + 0.15 * h);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 1.3; ctx.stroke();
    if (T.kirpik) { ctx.beginPath(); ctx.moveTo(dX, ey + 0.1 * h); ctx.lineTo(dX - ic * 0.25 * w * sx, ey - 0.15 * h); ctx.lineWidth = L * 0.9; ctx.stroke(); }
    return;
  }
  if (ac < 0.1) { // kapalı göz (uyku/dua/kırpma)
    ctx.beginPath(); ctx.moveTo(iX, ey + 0.05 * h); ctx.quadraticCurveTo(ex, ey + h * 0.6, dX, ey + 0.02 * h);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 1.2; ctx.stroke();
    if (T.kirpik) { ctx.beginPath(); ctx.moveTo(dX, ey); ctx.lineTo(dX - ic * 0.22 * w * sx, ey + 0.22 * h); ctx.lineWidth = L * 0.85; ctx.stroke(); }
    if (d.gozyasi > 0) { ctx.strokeStyle = rgba('#bfe3ff', 0.8 * d.gozyasi); ctx.lineWidth = L * 0.8; ctx.beginPath(); ctx.moveTo(lerp(iX, dX, 0.3), ey + 0.42 * h); ctx.quadraticCurveTo(ex, ey + 0.65 * h, lerp(iX, dX, 0.85), ey + 0.4 * h); ctx.stroke(); }
    return;
  }
  const ustY = ey - h * ac, altY = ey + h * lerp(0.78, 0.25, gg) * Math.min(1, ac + 0.3);
  const goz = new Path2D();
  goz.moveTo(iX, ey + 0.08 * h);
  goz.bezierCurveTo(lerp(iX, ex, 0.1), ustY, lerp(dX, ex, 0.2), ustY - 0.06 * h, dX, ey - 0.05 * h);
  goz.bezierCurveTo(lerp(dX, ex, 0.25), altY, lerp(iX, ex, 0.3), altY, iX, ey + 0.08 * h);
  goz.closePath();
  ctx.save(); ctx.clip(goz);
  ctx.fillStyle = '#fffaf4'; ctx.fillRect(ex - w * 2, ey - h * 2, w * 4, h * 4);
  const ir = w * 0.74, lx = (d.bakX || 0) * w * 0.38 * sx, ly = (d.bakY || 0) * h * 0.36;
  const ix = ex + lx, iy = ey + ly + 0.04 * h;
  const gr = ctx.createRadialGradient(ix, iy + ir * 0.3, ir * 0.1, ix, iy, ir);
  gr.addColorStop(0, karis(T.iris, '#ffffff', 0.25)); gr.addColorStop(0.7, T.iris); gr.addColorStop(1, koyu(T.iris, 0.45));
  ctx.beginPath(); ctx.ellipse(ix, iy, ir * sx, ir * 1.04, 0, 0, TAU); ctx.fillStyle = gr; ctx.fill();
  const pr = ir * 0.45;
  ctx.beginPath(); ctx.ellipse(ix, iy, pr * sx, pr, 0, 0, TAU); ctx.fillStyle = '#1d1210'; ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(ix - ir * 0.32 * sx, iy - ir * 0.36, ir * 0.3 * sx, ir * 0.3, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(ix + ir * 0.34 * sx, iy + ir * 0.3, ir * 0.13 * sx, ir * 0.13, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  if (d.gozyasi > 0) { // yaşlı göz: alt su çizgisi + ekstra parıltı
    ctx.fillStyle = rgba('#d8f0ff', 0.55 * d.gozyasi); ctx.beginPath(); ctx.ellipse(ex, altY - 0.05 * h, w * 1.1, h * 0.28, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba('#ffffff', 0.9 * d.gozyasi); ctx.beginPath(); ctx.ellipse(ix + ir * 0.05, iy + ir * 0.55, ir * 0.45 * sx, ir * 0.12, 0, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = 'rgba(80,50,60,0.2)'; ctx.fillRect(ex - w * 2, ustY - h, w * 4, h * 1.25);
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(iX, ey + 0.08 * h); ctx.bezierCurveTo(lerp(iX, ex, 0.1), ustY, lerp(dX, ex, 0.2), ustY - 0.06 * h, dX, ey - 0.05 * h);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = L * (1.35 + (T.kirpik ? 0.45 : 0)); ctx.stroke();
  if (T.kirpik) { ctx.beginPath(); ctx.moveTo(dX, ey - 0.05 * h); ctx.quadraticCurveTo(dX - ic * 0.18 * w * sx, ey - 0.3 * h, dX - ic * 0.36 * w * sx, ey - 0.42 * h); ctx.lineWidth = L * 0.95; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(lerp(iX, dX, 0.25), lerp(ey, altY, 0.8)); ctx.quadraticCurveTo(lerp(iX, dX, 0.6), altY + 0.04 * h, dX, ey - 0.02 * h);
  ctx.strokeStyle = rgba(KONTUR, 0.45); ctx.lineWidth = L * 0.6; ctx.stroke();
  if (gg > 0.15) { ctx.beginPath(); ctx.moveTo(lerp(iX, dX, 0.15), altY + 0.12 * h); ctx.quadraticCurveTo(ex, altY + 0.28 * h * gg, lerp(iX, dX, 0.9), altY + 0.05 * h); ctx.strokeStyle = rgba(KONTUR, 0.25 * gg); ctx.stroke(); }
}

function kasCiz(ctx, T, d, L, ex, ey, sx, taraf) {
  const R = T.R, f = d.ifade, w = T.gozW * R, ic = -taraf;
  const baz = ey - T.gozH * R - 0.2 * R - f.kasY * 0.12 * R;
  const icX = ex + ic * w * 0.95 * sx, disX = ex - ic * w * 1.2 * sx;
  const icY = baz + f.kasCat * 0.12 * R - f.kasUzgun * 0.17 * R + 0.02 * R;
  const disY = baz + 0.05 * R + f.kasUzgun * 0.06 * R - f.kasCat * 0.02 * R;
  const tepeY = baz - 0.07 * R - f.kasY * 0.02 * R + f.kasUzgun * 0.03 * R;
  const k = (T.kasK || 0.75) * 0.1 * R;
  const p = new Path2D();
  p.moveTo(icX, icY - k * 0.5); p.quadraticCurveTo(lerp(icX, disX, 0.45), tepeY - k * 0.45, disX, disY);
  p.quadraticCurveTo(lerp(icX, disX, 0.5), tepeY + k * 0.6, icX, icY + k * 0.5); p.closePath();
  ctx.fillStyle = T.kas; ctx.fill(p); ctx.lineWidth = L * 0.3; ctx.strokeStyle = T.kas; ctx.stroke(p);
}

function agizCiz(ctx, T, d, L, mx, my, sx) {
  const R = T.R, f = d.ifade, a = d.agiz || { acik: 0, sekil: 'X' };
  const ac = clamp(a.acik + f.agizAc * (1 - clamp(a.acik * 3)));
  const sek = a.acik > 0.02 ? a.sekil : (f.agizAc > 0.3 && f.gulus < 0.5 ? 'O' : 'A');
  const SH = { A: [1.0, 0.5], E: [1.1, 0.32], I: [0.92, 0.26], O: [0.62, 0.46], U: [0.48, 0.34], C: [0.84, 0.28], S: [0.9, 0.16], F: [0.86, 0.14], M: [0.85, 0.02], X: [0.85, 0.12] };
  const sh = SH[sek] || SH.X;
  const gw = (T.agizW || 0.3) * R * sx;
  const w = gw * lerp(1, sh[0], clamp(ac * 1.6)) * (1 + 0.18 * Math.max(0, f.gulus));
  const h = sh[1] * R * ac * 0.95;
  const kose = -f.gulus * 0.085 * R;
  if (h < 0.03 * R) {
    ctx.beginPath(); ctx.moveTo(mx - w * 0.5, my + kose); ctx.quadraticCurveTo(mx, my + f.gulus * 0.075 * R + 0.01 * R, mx + w * 0.5, my + kose);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 1.0; ctx.lineCap = 'round'; ctx.stroke();
    if (f.gulus > 0.4) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mx + s * w * 0.5, my + kose - 0.01 * R); ctx.quadraticCurveTo(mx + s * w * 0.58, my + kose + 0.02 * R, mx + s * w * 0.56, my + kose + 0.05 * R); ctx.lineWidth = L * 0.6; ctx.stroke(); }
    if (T.dudak) { ctx.beginPath(); ctx.moveTo(mx - w * 0.2, my + 0.11 * R); ctx.quadraticCurveTo(mx, my + 0.15 * R, mx + w * 0.2, my + 0.11 * R); ctx.strokeStyle = rgba(T.dudak, 0.6); ctx.lineWidth = L * 0.7; ctx.stroke(); }
    return;
  }
  const gul = Math.max(0, f.gulus);
  const ust = my - h * 0.15 + kose * 0.3, alt = my + h * (0.85 + gul * 0.15);
  const yuv = (sek === 'O' || sek === 'U') ? 0.55 : 0.15;
  const p = new Path2D();
  p.moveTo(mx - w * 0.5, my + kose * 0.7);
  p.bezierCurveTo(mx - w * 0.36, ust - h * yuv * 0.3, mx + w * 0.36, ust - h * yuv * 0.3, mx + w * 0.5, my + kose * 0.7);
  p.bezierCurveTo(mx + w * (0.47 - yuv * 0.1), alt + h * 0.1, mx - w * (0.47 - yuv * 0.1), alt + h * 0.1, mx - w * 0.5, my + kose * 0.7);
  p.closePath();
  ctx.fillStyle = '#5a2128'; ctx.fill(p);
  ctx.save(); ctx.clip(p);
  ctx.beginPath(); ctx.ellipse(mx, alt + h * 0.1, w * 0.33, h * 0.45, 0, 0, TAU); ctx.fillStyle = '#d4777a'; ctx.fill();
  if (sek !== 'O' && sek !== 'U' && !(T.cocuk >= 1)) { ctx.fillStyle = '#fffaf2'; ctx.fillRect(mx - w * 0.42, ust - h, w * 0.84, h * (sek === 'S' || sek === 'F' ? 1.5 : 1.2)); }
  ctx.restore();
  ctx.lineWidth = L * 0.95; ctx.strokeStyle = KONTUR; ctx.lineJoin = 'round'; ctx.stroke(p);
}

// gözyaşı damlaları (yanaktan süzülen)
function gozyasiCiz(ctx, T, d, L, ex, ey, taraf) {
  const R = T.R, a = clamp(d.gozyasi), t = d.t || 0; if (a <= 0.05) return;
  const sx = ex + taraf * 0.1 * R, sy = ey + T.gozH * R * 0.7;
  // iz
  ctx.strokeStyle = rgba('#cfeaff', 0.45 * a); ctx.lineWidth = L * 1.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + taraf * 0.06 * R, sy + 0.25 * R * a, sx + taraf * 0.03 * R, sy + 0.5 * R * a); ctx.stroke();
  for (let i = 0; i < 2; i++) {
    const k = ((t * 0.55 + i * 0.5 + (taraf > 0 ? 0.27 : 0)) % 1);
    const yy = sy + k * 0.62 * R, xx = sx + taraf * 0.06 * R * Math.sin(k * 2.5);
    const al = a * Math.sin(Math.PI * clamp(k * 1.15)) * 0.95;
    ctx.fillStyle = rgba('#e3f4ff', al); ctx.strokeStyle = rgba('#7fb4dc', al * 0.8); ctx.lineWidth = L * 0.45;
    const r = 0.045 * R;
    ctx.beginPath(); ctx.moveTo(xx, yy - r * 2.2); ctx.quadraticCurveTo(xx + r * 1.2, yy - r * 0.2, xx, yy + r); ctx.quadraticCurveTo(xx - r * 1.2, yy - r * 0.2, xx, yy - r * 2.2); ctx.fill(); ctx.stroke();
  }
}

function yuzCiz(ctx, T, d, L, maske) {
  const R = T.R, yaw = d.yaw || 0, f = d.ifade;
  ctx.save(); ctx.clip(maske);
  const ny = (d.nod || 0) * 0.2 * R;
  // yanak allığı
  const yk = (T.yanakA ?? 0.22) + (d.kizar || 0) * 0.3;
  for (const tar of [-1, 1]) {
    const a = tar * 0.86 + yaw, v = Math.cos(a); if (v < 0.1) continue;
    const x = R * 0.86 * Math.sin(a), y = (T.gozY + 0.32) * R + ny;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 0.24 * R);
    g.addColorStop(0, rgba(T.yanak, yk * v)); g.addColorStop(1, rgba(T.yanak, 0));
    ctx.fillStyle = g; ctx.fillRect(x - 0.3 * R, y - 0.3 * R, 0.6 * R, 0.6 * R);
  }
  // yaş çizgileri
  if (T.yas > 0) {
    ctx.strokeStyle = rgba(T.tenG, 0.9 * T.yas); ctx.lineWidth = L * 0.7; ctx.lineCap = 'round';
    for (const tar of [-1, 1]) {
      const bx = tar * 0.33 * R + Math.sin(yaw) * 0.25 * R;
      ctx.beginPath(); ctx.moveTo(bx, 0.52 * R + ny); ctx.quadraticCurveTo(bx + tar * 0.08 * R, 0.68 * R + ny, bx + tar * 0.04 * R, 0.8 * R + ny); ctx.stroke();
      const ex = tar * T.gozX * R + Math.sin(yaw) * 0.3 * R;
      ctx.beginPath(); ctx.moveTo(ex - 0.12 * R, (T.gozY + 0.22) * R + ny); ctx.quadraticCurveTo(ex, (T.gozY + 0.27) * R + ny, ex + 0.12 * R, (T.gozY + 0.22) * R + ny); ctx.stroke();
    }
  }
  // sakal (ağızdan önce)
  if (T.sakal) sakalCiz(ctx, T, d, L, ny);
  // gözler + kaşlar
  for (const tar of [-1, 1]) {
    const a = tar * 0.47 + yaw, v = Math.cos(a); if (v < 0.15) continue;
    const sx = Math.pow(v, 0.75), ex = R * (T.gozX / 0.45) * 0.98 * Math.sin(a) * 0.45 / Math.sin(0.47) * 0.94, ey = T.gozY * R + ny;
    gozCiz(ctx, T, d, L, ex, ey, sx, tar);
    kasCiz(ctx, T, d, L, ex, ey, sx, tar);
  }
  // burun
  { const v = Math.cos(yaw); if (v > 0.05) {
    const nx = R * 1.02 * Math.sin(yaw), nyy = (T.gozY + 0.3 - T.cocuk * 0.04) * R + ny, yon = Math.abs(yaw) < 0.06 ? 1 : -Math.sign(yaw);
    if (T.cocuk > 0.5) { ctx.fillStyle = rgba(T.tenG, 0.85); ctx.beginPath(); ctx.ellipse(nx, nyy, 0.07 * R, 0.045 * R, 0, 0, TAU); ctx.fill(); }
    else {
      ctx.beginPath(); ctx.moveTo(nx + yon * 0.01 * R, nyy - 0.17 * R); ctx.quadraticCurveTo(nx - yon * 0.08 * R, nyy + 0.04 * R, nx + yon * 0.02 * R, nyy + 0.06 * R);
      ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = L * 0.75; ctx.lineCap = 'round'; ctx.stroke();
      ctx.fillStyle = rgba(T.tenG, 0.6); ctx.beginPath(); ctx.ellipse(nx, nyy + 0.08 * R, 0.09 * R * v, 0.03 * R, 0, 0, TAU); ctx.fill();
    }
  } }
  // ağız
  { const v = Math.cos(yaw); if (v > 0.1) agizCiz(ctx, T, d, L, R * 0.9 * Math.sin(yaw), (T.gozY + 0.53 - T.cocuk * 0.05) * R + ny, Math.pow(v, 0.7)); }
  if (T.sakal) biyikCiz(ctx, T, d, L, ny);
  ctx.restore();
  // gözyaşı (maskenin dışına taşabilir)
  if (d.gozyasi > 0.05) for (const tar of [-1, 1]) {
    const a = tar * 0.47 + yaw; if (Math.cos(a) < 0.25) continue;
    gozyasiCiz(ctx, T, d, L, R * T.gozX * 0.98 * Math.sin(a) / Math.sin(0.47), T.gozY * R + ny, tar);
  }
  if (T.gozluk) gozlukCiz(ctx, T, d, L, ny);
}

function sakalCiz(ctx, T, d, L, ny) {
  const R = T.R, sy = Math.sin(d.yaw || 0) * 0.12 * R, renk = karis(T.sakal, '#d9d4cc', T.gri || 0);
  const p = new Path2D();
  p.moveTo(-1.05 * R, -0.05 * R);
  p.lineTo(-0.9 * R, 0.25 * R + ny); p.quadraticCurveTo(-0.62 * R + sy, 0.52 * R + ny, -0.36 * R + sy, 0.6 * R + ny);
  p.quadraticCurveTo(sy, 0.53 * R + ny, 0.36 * R + sy, 0.6 * R + ny);
  p.quadraticCurveTo(0.62 * R + sy, 0.52 * R + ny, 0.9 * R, 0.25 * R + ny); p.lineTo(1.05 * R, -0.05 * R);
  p.lineTo(1.1 * R, 1.2 * R); p.lineTo(-1.1 * R, 1.2 * R); p.closePath();
  ctx.fillStyle = rgba(renk, T.sakalA ?? 0.92); ctx.fill(p);
  ctx.save(); ctx.clip(p); ctx.fillStyle = rgba(koyu(renk, 0.3), 0.5 * (T.sakalA ?? 0.92));
  for (let i = 0; i < 70; i++) { const x = (hash(i * 3.1) - 0.5) * 2 * R, y = (0.3 + hash(i * 7.3) * 0.75) * R + ny; ctx.fillRect(x, y, 0.025 * R, 0.06 * R); }
  ctx.restore();
}
function biyikCiz(ctx, T, d, L, ny) {
  const R = T.R, sx = Math.sin(d.yaw || 0) * 0.9 * R, my = (T.gozY + 0.53) * R + ny, renk = karis(T.sakal, '#d9d4cc', T.gri || 0);
  const p = new Path2D();
  p.moveTo(sx - 0.34 * R, my + 0.02 * R); p.quadraticCurveTo(sx - 0.22 * R, my - 0.16 * R, sx, my - 0.1 * R);
  p.quadraticCurveTo(sx + 0.22 * R, my - 0.16 * R, sx + 0.34 * R, my + 0.02 * R); p.quadraticCurveTo(sx, my - 0.03 * R, sx - 0.34 * R, my + 0.02 * R);
  ctx.fillStyle = rgba(renk, Math.min(1, (T.sakalA ?? 0.92) + 0.2)); ctx.fill(p);
}
function gozlukCiz(ctx, T, d, L, ny) {
  const R = T.R, yaw = d.yaw || 0;
  ctx.strokeStyle = '#6b4a3a'; ctx.lineWidth = L * 0.9;
  const pts = [];
  for (const tar of [-1, 1]) { const a = tar * 0.47 + yaw; if (Math.cos(a) < 0.15) continue; const ex = R * T.gozX * 0.98 * Math.sin(a) / Math.sin(0.47), ey = T.gozY * R + ny; pts.push(ex); ctx.beginPath(); ctx.ellipse(ex, ey + 0.02 * R, 0.25 * R * Math.pow(Math.cos(a), 0.7), 0.21 * R, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill(); }
  if (pts.length === 2) { ctx.beginPath(); ctx.moveTo(pts[0] + 0.25 * R, T.gozY * R + ny - 0.02 * R); ctx.quadraticCurveTo((pts[0] + pts[1]) / 2, T.gozY * R + ny - 0.08 * R, pts[1] - 0.25 * R, T.gozY * R + ny - 0.02 * R); ctx.stroke(); }
}

/* =========================== SAÇ =========================== */
// arka saç: kafadan önce çizilir (at kuyruğu, örgüler, topuz)
function arkaSac(ctx, T, d, L, arka) {
  const S = T.sac; if (!S) return;
  const R = T.R, sal = (d.sacSal || 0), g = { r: S.renkG, dx: 0.12 * R, dy: 0.06 * R };
  if (S.stil === 'atkuyrugu') {
    const p = new Path2D(), bx = (arka ? 0 : 0.55 * R) , by = -0.2 * R;
    p.moveTo(bx - 0.25 * R, by); p.bezierCurveTo(bx + 0.9 * R + sal * 2, by + 0.4 * R, bx + 0.7 * R + sal * 4, by + 1.6 * R, bx + 0.2 * R + sal * 5, by + 2.3 * R);
    p.bezierCurveTo(bx + 0.35 * R + sal * 3, by + 1.4 * R, bx - 0.05 * R, by + 0.7 * R, bx - 0.25 * R, by + 0.35 * R); p.closePath();
    if (arka) { ctx.save(); ctx.translate(-0.55 * R, 0); }
    boya(ctx, p, S.renk, g, KONTUR, L); if (arka) ctx.restore();
  } else if (S.stil === 'kurdele') {
    for (const tar of [-1, 1]) {
      const p = new Path2D(), bx = tar * 0.95 * R, by = 0.05 * R;
      p.moveTo(bx - tar * 0.1 * R, by - 0.3 * R); p.bezierCurveTo(bx + tar * 0.55 * R, by - 0.1 * R, bx + tar * 0.45 * R + sal * 2, by + 0.9 * R, bx + tar * 0.25 * R + sal * 3, by + 1.25 * R);
      p.bezierCurveTo(bx + tar * 0.05 * R, by + 0.9 * R, bx - tar * 0.1 * R, by + 0.3 * R, bx - tar * 0.1 * R, by - 0.3 * R); p.closePath();
      boya(ctx, p, S.renk, g, KONTUR, L);
    }
  } else if (S.stil === 'kisa' || S.stil === 'orgu' || S.stil === 'alcakTopuz') { // kafanın arkasındaki saç kütlesi
    const alt = S.stil === 'kisa' ? 1.12 : 0.55, p = new Path2D();
    p.moveTo(-1.1 * R, -0.3 * R); p.bezierCurveTo(-1.16 * R, 0.4 * R, -1.12 * R + sal, alt * R, -0.7 * R + sal, (alt + 0.06) * R);
    p.lineTo(0.7 * R + sal, (alt + 0.06) * R); p.bezierCurveTo(1.12 * R + sal, alt * R, 1.16 * R, 0.4 * R, 1.1 * R, -0.3 * R); p.closePath();
    boya(ctx, p, karis(S.renk, S.renkG, 0.45), null, KONTUR, L);
    if (S.stil === 'alcakTopuz') { const q = new Path2D(); q.ellipse(0.82 * R, 0.62 * R, 0.4 * R, 0.34 * R, 0.3, 0, TAU); boya(ctx, q, S.renk, g, KONTUR, L); ctx.strokeStyle = rgba(S.renkG, 0.9); ctx.lineWidth = L * 0.6; ctx.beginPath(); ctx.arc(0.82 * R, 0.62 * R, 0.22 * R, 2.4, 5.2); ctx.stroke(); }
  } else if (S.stil === 'topuz' || S.stil === 'hemsire') {
    const by = S.stil === 'topuz' ? -1.05 * R : -0.85 * R, bx = S.stil === 'topuz' ? 0.05 * R : 0;
    const p = new Path2D(); p.ellipse(bx, by, 0.5 * R, 0.42 * R, 0, 0, TAU);
    boya(ctx, p, S.renk, g, KONTUR, L);
    ctx.strokeStyle = rgba(S.renkG, 0.9); ctx.lineWidth = L * 0.6; ctx.beginPath(); ctx.arc(bx, by + 0.05 * R, 0.3 * R, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  }
}
// saç kütlesi (kafanın üstünde, yüz açıklığı bırakır)
function onSac(ctx, T, d, L, arka) {
  const S = T.sac; if (!S) return;
  const R = T.R, sy = Math.sin(d.yaw || 0) * 0.1 * R, g = { r: S.renkG, dx: 0.14 * R, dy: 0.08 * R };
  const p = new Path2D();
  if (arka) {
    if (S.stil === 'uzun') uzunArkaSac(ctx, T, d, L, true);
    if (S.stil === 'kisa') { const q = new Path2D(); q.moveTo(-1.12 * R, -0.2 * R); q.bezierCurveTo(-1.2 * R, 0.6 * R, -1.1 * R, 1.15 * R, 0, 1.2 * R); q.bezierCurveTo(1.1 * R, 1.15 * R, 1.2 * R, 0.6 * R, 1.12 * R, -0.2 * R); q.closePath(); boya(ctx, q, S.renk, g, KONTUR, L); }
    p.ellipse(0, -0.08 * R, 1.08 * R, 1.12 * R, 0, 0, TAU);
    boya(ctx, p, S.renk, g, KONTUR, L);
    ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(S.renkG, 0.7); ctx.lineWidth = L * 0.6;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 0.08 * R, -1.1 * R); ctx.quadraticCurveTo(i * 0.32 * R, -0.2 * R, i * 0.25 * R, 0.9 * R); ctx.stroke(); }
    ctx.restore();
    if (S.stil === 'atkuyrugu') { ctx.fillStyle = S.toka || '#e86f8a'; ctx.beginPath(); ctx.ellipse(0, -0.25 * R, 0.16 * R, 0.1 * R, 0, 0, TAU); ctx.fill(); }
    if (S.stil === 'alcakTopuz') { const q = new Path2D(); q.ellipse(0, 0.62 * R, 0.46 * R, 0.38 * R, 0, 0, TAU); boya(ctx, q, S.renk, g, KONTUR, L); }
    return;
  }
  if (S.stil === 'erkek') {
    p.moveTo(-1.02 * R + sy, 0.15 * R); p.lineTo(-0.96 * R + sy, -0.3 * R);
    p.bezierCurveTo(-0.98 * R + sy, -1.0 * R, -0.5 * R + sy, -1.2 * R, 0.05 * R + sy, -1.18 * R);
    p.bezierCurveTo(0.6 * R + sy, -1.18 * R, 1.02 * R + sy, -0.95 * R, 0.98 * R + sy, -0.3 * R);
    p.lineTo(1.02 * R + sy, 0.15 * R); p.lineTo(0.88 * R + sy, 0.12 * R); p.lineTo(0.86 * R + sy, -0.35 * R);
    p.bezierCurveTo(0.6 * R + sy, -0.62 * R, 0.1 * R + sy, -0.5 * R, -0.25 * R + sy, -0.72 * R);
    p.bezierCurveTo(-0.5 * R + sy, -0.55 * R, -0.8 * R + sy, -0.55 * R, -0.86 * R + sy, -0.35 * R);
    p.lineTo(-0.88 * R + sy, 0.12 * R); p.closePath();
  } else if (S.stil === 'bebek') {
    p.moveTo(-0.95 * R, -0.25 * R); p.bezierCurveTo(-0.9 * R, -0.95 * R, -0.4 * R, -1.1 * R, 0.05 * R, -1.08 * R);
    p.bezierCurveTo(0.6 * R, -1.08 * R, 0.95 * R, -0.85 * R, 0.95 * R, -0.25 * R);
    p.bezierCurveTo(0.7 * R, -0.62 * R, 0.4 * R, -0.66 * R, 0.15 * R, -0.6 * R);
    p.quadraticCurveTo(0.0, -0.75 * R, -0.25 * R, -0.62 * R); p.bezierCurveTo(-0.55 * R, -0.66 * R, -0.8 * R, -0.55 * R, -0.95 * R, -0.25 * R); p.closePath();
  } else if (S.stil === 'uzun' || S.stil === 'kisa') { // yüzü çerçeveleyen yan perçemler
    const ucY = (S.stil === 'uzun' ? 2.35 : 1.08) * R, dis = (S.stil === 'uzun' ? 1.22 : 1.14) * R, ic = (S.stil === 'uzun' ? 0.98 : 0.86) * R, sal = (d.sacSal || 0) * 1.5;
    p.moveTo(-dis + sy + sal, ucY);
    p.bezierCurveTo(-1.2 * R + sy, 0.9 * R, -1.16 * R + sy, -0.75 * R, -0.5 * R + sy, -1.18 * R);
    p.bezierCurveTo(0.1 * R + sy, -1.32 * R, 1.16 * R + sy, -0.9 * R, 1.16 * R + sy, -0.1 * R);
    p.bezierCurveTo(1.2 * R + sy, 0.9 * R, dis + sy * 0.5 + sal, ucY - 0.5 * R, dis + sy + sal, ucY);
    if (S.stil === 'kisa') p.quadraticCurveTo(dis * 0.95 + sy + sal, ucY + 0.12 * R, ic + sy + sal, ucY - 0.02 * R);
    else for (let i = 0; i < 3; i++) p.quadraticCurveTo(lerp(dis, ic, (i + 0.5) / 3) + sy + sal, ucY + 0.1 * R, lerp(dis, ic, (i + 1) / 3) + sy + sal, ucY - 0.03 * R);
    p.bezierCurveTo(ic + sy, ucY - 0.6 * R, 0.86 * R + sy, 0.75 * R, 0.88 * R + sy, 0.2 * R);
    p.bezierCurveTo(0.9 * R + sy, -0.3 * R, 0.62 * R + sy, -0.66 * R, 0.25 * R + sy, -0.74 * R);
    p.bezierCurveTo(-0.15 * R + sy, -0.5 * R, -0.75 * R + sy, -0.48 * R, -0.88 * R + sy, 0.2 * R);
    p.bezierCurveTo(-0.86 * R + sy, 0.75 * R, -ic + sy, ucY - 0.6 * R, -ic + sy + sal, ucY - 0.03 * R);
    if (S.stil === 'kisa') p.quadraticCurveTo(-dis * 0.95 + sy + sal, ucY + 0.12 * R, -dis + sy + sal, ucY);
    else for (let i = 0; i < 3; i++) p.quadraticCurveTo(lerp(-ic, -dis, (i + 0.5) / 3) + sy + sal, ucY + 0.1 * R, lerp(-ic, -dis, (i + 1) / 3) + sy + sal, ucY - (i < 2 ? 0.03 : 0) * R);
    p.closePath();
  } else { // kadın/kız saçı: ortadan/yandan ayrılmış, alnı kısmen örten
    const yan = S.stil === 'atkuyrugu' || S.stil === 'orgu' || S.stil === 'alcakTopuz' ? 0.35 : S.stil === 'kurdele' ? 0 : 0.08;
    p.moveTo(-1.04 * R + sy, 0.35 * R); p.bezierCurveTo(-1.1 * R + sy, -0.75 * R, -0.55 * R + sy, -1.22 * R, 0.05 * R + sy, -1.2 * R);
    p.bezierCurveTo(0.65 * R + sy, -1.2 * R, 1.1 * R + sy, -0.75 * R, 1.04 * R + sy, 0.35 * R);
    p.lineTo(0.9 * R + sy, 0.3 * R);
    if (S.stil === 'kurdele') { // kâkül
      p.bezierCurveTo(0.9 * R + sy, -0.2 * R, 0.75 * R + sy, -0.42 * R, 0.55 * R + sy, -0.42 * R);
      for (let i = 0; i < 5; i++) { const x0 = lerp(0.55, -0.55, i / 5) * R + sy, x1 = lerp(0.55, -0.55, (i + 1) / 5) * R + sy; p.quadraticCurveTo((x0 + x1) / 2, -0.36 * R, x1, -0.45 * R); }
      p.bezierCurveTo(-0.75 * R + sy, -0.42 * R, -0.9 * R + sy, -0.2 * R, -0.9 * R + sy, 0.3 * R);
    } else {
      p.bezierCurveTo(0.9 * R + sy, -0.25 * R, 0.6 * R + sy, -0.62 * R, (yan) * R + sy, -0.72 * R);
      p.bezierCurveTo((yan - 0.35) * R + sy, -0.55 * R, -0.75 * R + sy, -0.45 * R, -0.9 * R + sy, 0.3 * R);
    }
    p.closePath();
  }
  boya(ctx, p, S.renk, g, KONTUR, L);
  if (S.stil === 'erkek' && S.daginik) { // yumuşak dalgalı hacim + alna düşen perçem
    const lob = [[-0.78, -0.72, 0.34, 0.26, -0.5], [-0.42, -1.0, 0.38, 0.27, -0.25], [0.0, -1.1, 0.4, 0.28, 0.0], [0.42, -1.02, 0.38, 0.27, 0.25], [0.78, -0.76, 0.32, 0.25, 0.5]];
    for (const [x, y, rx, ry, a] of lob) { const q = new Path2D(); q.ellipse(x * R + sy, y * R, rx * R, ry * R, a, Math.PI * 1.02, Math.PI * 1.98); q.closePath(); boya(ctx, q, S.renk, { r: S.renkG, dx: 0.05 * R, dy: 0.05 * R }, KONTUR, L * 0.85); }
    ctx.strokeStyle = rgba(S.parlak, 0.8); ctx.lineWidth = L * 1.2; ctx.lineCap = 'round';
    for (const [x, y] of [[-0.45, -1.08], [0.05, -1.18], [0.45, -1.1]]) { ctx.beginPath(); ctx.arc(x * R + sy, y * R + 0.12 * R, 0.16 * R, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke(); }
    const pc = new Path2D(); pc.moveTo(-0.05 * R + sy, -0.8 * R); pc.bezierCurveTo(0.38 * R + sy, -0.78 * R, 0.46 * R + sy, -0.42 * R, 0.26 * R + sy, -0.3 * R); pc.bezierCurveTo(0.3 * R + sy, -0.5 * R, 0.16 * R + sy, -0.62 * R, -0.05 * R + sy, -0.8 * R); boya(ctx, pc, S.renk, null, KONTUR, L * 0.8);
  }
  if (S.toka === 'papatya' && !arka) papatyaCiz(ctx, (S.stil === 'topuz' ? 0.55 : -0.72) * R + sy, (S.stil === 'topuz' ? -1.15 : -0.6) * R, 0.24 * R, L);
  ctx.save(); ctx.clip(p);
  ctx.strokeStyle = rgba(S.renkG, 0.65); ctx.lineWidth = L * 0.55; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(sy + i * 0.05 * R, -1.15 * R); ctx.quadraticCurveTo(sy + i * 0.3 * R, -0.8 * R, sy + i * 0.33 * R, -0.45 * R); ctx.stroke(); }
  ctx.strokeStyle = rgba(S.parlak || acik(S.renk, 0.35), 0.8); ctx.lineWidth = L * 1.4;
  ctx.beginPath(); ctx.ellipse(sy, -0.55 * R, 0.72 * R, 0.45 * R, 0, Math.PI * 1.2, Math.PI * 1.45); ctx.stroke();
  ctx.restore();
  if (S.stil === 'uzun' || S.stil === 'kisa') { // perçem telleri
    ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(S.renkG, 0.6); ctx.lineWidth = L * 0.55;
    const ucY = (S.stil === 'uzun' ? 2.3 : 1.05) * R;
    for (const tar of [-1, 1]) for (let i = 0; i < 3; i++) { const x = tar * (0.95 + i * 0.08) * R + sy; ctx.beginPath(); ctx.moveTo(x, 0.1 * R); ctx.quadraticCurveTo(x + tar * 0.12 * R, ucY * 0.55, x + tar * 0.02 * R, ucY - 0.1 * R); ctx.stroke(); }
    ctx.restore();
  }
  if (S.stil === 'orgu') orguCiz(ctx, T, d, L);
  if (S.stil === 'kurdele') for (const tar of [-1, 1]) kurdeleCiz(ctx, tar * 0.9 * R, -0.05 * R, R * 0.32, S.kurdele || '#f07ea0', L);
  if (S.stil === 'bebek') { kurdeleCiz(ctx, 0.45 * R, -0.85 * R, R * 0.22, S.kurdele || '#f07ea0', L); ctx.strokeStyle = S.renk; ctx.lineWidth = L * 1.6; ctx.beginPath(); ctx.moveTo(0, -1.05 * R); ctx.quadraticCurveTo(0.12 * R, -1.32 * R, -0.08 * R, -1.38 * R); ctx.stroke(); }
}
// uzun saçın arkası (önden görünüşte gövdenin arkasında; arkadan görünüşte sırtın üstünde)
function uzunArkaSac(ctx, T, d, L, arka) {
  const S = T.sac, R = T.R, sal = (d.sacSal || 0) * 2, alt = 3.05 * R, p = new Path2D();
  p.moveTo(-1.05 * R, -0.6 * R);
  p.bezierCurveTo(-1.3 * R, 0.6 * R, -1.42 * R + sal, 1.9 * R, -1.32 * R + sal, alt);
  for (let i = 0; i < 6; i++) p.quadraticCurveTo(lerp(-1.32, 1.32, (i + 0.5) / 6) * R + sal, alt + (i % 2 ? 0.16 : 0.04) * R, lerp(-1.32, 1.32, (i + 1) / 6) * R + sal, alt - 0.04 * R);
  p.bezierCurveTo(1.42 * R + sal, 1.9 * R, 1.3 * R, 0.6 * R, 1.05 * R, -0.6 * R);
  p.bezierCurveTo(0.8 * R, -1.2 * R, -0.8 * R, -1.2 * R, -1.05 * R, -0.6 * R); p.closePath();
  boya(ctx, p, arka ? S.renk : karis(S.renk, S.renkG, 0.4), arka ? { r: S.renkG, dx: 0.15 * R, dy: 0 } : null, KONTUR, L);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(S.renkG, 0.7); ctx.lineWidth = L * 0.6;
  for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 0.12 * R, -0.5 * R); ctx.quadraticCurveTo(i * 0.3 * R + sal * 0.5, 1.5 * R, i * 0.28 * R + sal, alt - 0.1 * R); ctx.stroke(); }
  ctx.restore();
}
// omuzdan öne düşen yan örgü
function orguCiz(ctx, T, d, L) {
  const S = T.sac, R = T.R, sal = (d.sacSal || 0) * 1.2, sy = Math.sin(d.yaw || 0) * 0.1 * R;
  const x0 = 0.78 * R + sy, y0 = 0.45 * R, x1 = 1.02 * R + sy + sal, y1 = 2.75 * R, n = 7;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), x = lerp(x0, x1, k) + Math.sin(k * 3) * 0.06 * R, y = lerp(y0, y1, k), w = lerp(0.3, 0.2, k) * R;
    const q = new Path2D(); q.ellipse(x + (i % 2 ? 0.05 : -0.05) * R, y, w, 0.24 * R, (i % 2 ? 0.5 : -0.5), 0, TAU);
    boya(ctx, q, S.renk, { r: S.renkG, dx: 0.06 * R, dy: 0 }, KONTUR, L * 0.85);
  }
  ctx.fillStyle = S.toka || '#d77b8f'; ctx.beginPath(); ctx.ellipse(x1, y1 + 0.2 * R, 0.17 * R, 0.1 * R, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.7; ctx.stroke();
  const u = new Path2D(); u.moveTo(x1 - 0.14 * R, y1 + 0.28 * R); u.quadraticCurveTo(x1, y1 + 0.7 * R, x1 + 0.16 * R, y1 + 0.28 * R); u.closePath(); boya(ctx, u, S.renk, null, KONTUR, L * 0.8);
}
function papatyaCiz(ctx, x, y, r, L) {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 10; i++) { ctx.save(); ctx.rotate(i / 10 * TAU); const q = new Path2D(); q.ellipse(0, -r * 0.62, r * 0.2, r * 0.48, 0, 0, TAU); boya(ctx, q, '#fffdf6', { r: '#e8e2d4', dx: r * 0.05, dy: 0 }, KONTUR, L * 0.55); ctx.restore(); }
  const o = new Path2D(); o.arc(0, 0, r * 0.32, 0, TAU); boya(ctx, o, '#f6c544', { r: '#dca52a', dx: r * 0.08, dy: r * 0.05 }, KONTUR, L * 0.6);
  ctx.restore();
}
function kurdeleCiz(ctx, x, y, s, renk, L) {
  for (const tar of [-1, 1]) { const p = new Path2D(); p.moveTo(x, y); p.quadraticCurveTo(x + tar * s * 0.9, y - s * 0.7, x + tar * s, y); p.quadraticCurveTo(x + tar * s * 0.9, y + s * 0.6, x, y); boya(ctx, p, renk, { r: koyu(renk, 0.2), dx: 0, dy: s * 0.15 }, KONTUR, L * 0.8); }
  ctx.fillStyle = koyu(renk, 0.15); ctx.beginPath(); ctx.arc(x, y, s * 0.22, 0, TAU); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.7; ctx.stroke();
}

/* =========================== KAFA (bütün) =========================== */
function kafaCiz(ctx, T, d, L, omuzDy) {
  const R = T.R, yaw = d.yaw || 0, arka = d.arka;
  const g = { r: T.tenG, dx: 0.12 * R * (d.isikX || 1), dy: 0.08 * R };
  if (T.basortu) {
    const B = T.basortu, dis = basortuDis(T, yaw, omuzDy, arka);
    boya(ctx, dis, B.renk, { r: B.renkG, dx: 0.18 * R * (d.isikX || 1), dy: 0.05 * R }, KONTUR, L);
    desenCiz(ctx, dis, B.desen, R, rgba(B.desenRenk || '#ffffff', 0.55), -2 * R, -1.3 * R, 4 * R, omuzDy + 30 + 1.3 * R);
    // kıvrımlar
    ctx.save(); ctx.clip(dis); ctx.strokeStyle = rgba(B.renkG, 0.9); ctx.lineWidth = L * 0.7; ctx.lineCap = 'round';
    for (const tar of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(tar * 0.75 * R, 0.85 * R); ctx.quadraticCurveTo(tar * 1.05 * R, omuzDy * 0.6, tar * (T.omuzW * 0.7), omuzDy + 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tar * 0.3 * R, 1.1 * R); ctx.quadraticCurveTo(tar * 0.45 * R, omuzDy * 0.7, tar * (T.omuzW * 0.3), omuzDy + 17); ctx.stroke();
    }
    if (!arka) { const gg = ctx.createRadialGradient(0, 1.15 * R, 0, 0, 1.15 * R, 1.1 * R); gg.addColorStop(0, rgba(B.renkG, 0.7)); gg.addColorStop(1, rgba(B.renkG, 0)); ctx.fillStyle = gg; ctx.fillRect(-1.5 * R, 0.4 * R, 3 * R, 1.6 * R); }
    else { ctx.beginPath(); ctx.moveTo(0, -1.1 * R); ctx.quadraticCurveTo(0.08 * R, omuzDy * 0.5, 0, omuzDy + 18); ctx.stroke(); }
    ctx.restore();
    if (arka) return;
    const ac = basortuAcikligi(T, yaw);
    ctx.fillStyle = T.ten; ctx.fill(ac);
    ctx.save(); ctx.clip(ac); ctx.fillStyle = rgba(T.tenG, 0.9); ctx.translate(0.14 * R * (d.isikX || 1), 0); ctx.beginPath(); ctx.rect(-3 * R, -3 * R, 6 * R, 6 * R); ctx.translate(-0.28 * R * (d.isikX || 1), 0); ctx.restore();
    // yüzün gölgeli kenarı
    ctx.save(); ctx.clip(ac); const gk = ctx.createLinearGradient(-R, 0, R, 0); gk.addColorStop(0, rgba(T.tenG, (d.isikX || 1) > 0 ? 0.55 : 0)); gk.addColorStop(0.35, rgba(T.tenG, 0)); gk.addColorStop(0.65, rgba(T.tenG, 0)); gk.addColorStop(1, rgba(T.tenG, (d.isikX || 1) > 0 ? 0 : 0.55)); ctx.fillStyle = gk; ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4); ctx.restore();
    yuzCiz(ctx, T, d, L, ac);
    // bone (alında görünen iç başlık) + kumaş kenarı
    if (B.bone) { ctx.save(); ctx.clip(ac); ctx.strokeStyle = B.bone; ctx.lineWidth = 0.16 * R; ctx.lineCap = 'round'; ctx.stroke(ac); ctx.restore(); }
    ctx.save(); ctx.clip(ac); ctx.strokeStyle = rgba(koyu(B.renkG, 0.2), 0.35); ctx.lineWidth = 0.05 * R; ctx.translate(0, 0.05 * R); ctx.scale(0.97, 0.97); ctx.stroke(ac); ctx.restore();
    ctx.lineWidth = L * 1.0; ctx.strokeStyle = KONTUR; ctx.lineJoin = 'round'; ctx.stroke(ac);
    ctx.save(); ctx.strokeStyle = rgba(B.renkG, 0.9); ctx.lineWidth = L * 0.8; ctx.translate(0, 0.08 * R); ctx.scale(1.13, 1.08); ctx.stroke(ac); ctx.restore();
    return;
  }
  // saçlı kafa
  if (arka) { arkaSac(ctx, T, d, L, true); onSac(ctx, T, d, L, true); return; }
  arkaSac(ctx, T, d, L, false);
  const kafa = kafaYolu(T, yaw);
  // kulaklar
  if (!T.sac || T.sac.stil === 'erkek' || T.sac.stil === 'topuz' || T.sac.stil === 'hemsire' || T.sac.stil === 'atkuyrugu' || T.sac.stil === 'bebek')
    for (const tar of [-1, 1]) {
      const a = tar * Math.PI / 2 + yaw; if (Math.cos(a) < -0.4) continue;
      const kx = R * 0.97 * Math.sin(a), ky = T.gozY * R + 0.08 * R, sg = Math.sign(kx) || tar;
      const k = new Path2D(); k.ellipse(kx + sg * 0.06 * R, ky, 0.17 * R, 0.25 * R, sg * 0.15, 0, TAU);
      boya(ctx, k, T.ten, { r: T.tenG, dx: sg * 0.05 * R, dy: 0 }, KONTUR, L);
    }
  boya(ctx, kafa, T.ten, g, null, 0);
  ctx.save(); ctx.clip(kafa); const gk = ctx.createLinearGradient(0, -R, 0, R); gk.addColorStop(0, rgba(T.tenG, 0.35)); gk.addColorStop(0.35, rgba(T.tenG, 0)); ctx.fillStyle = gk; ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4); ctx.restore();
  yuzCiz(ctx, T, d, L, kafa);
  ctx.lineWidth = L; ctx.strokeStyle = KONTUR; ctx.lineJoin = 'round'; ctx.stroke(kafa);
  onSac(ctx, T, d, L, false);
}

/* =========================== EL =========================== */
function elCiz(ctx, T, L, el, ang, tar, tip) {
  const es = T.el, g = { r: T.tenG, dx: 0.1 * es * tar, dy: 0 };
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(ang - Math.PI / 2);   // +y: parmak yönü
  const kap = (x0, y0, x1, y1, w) => kapsul([x0 * es, y0 * es], [x1 * es, y1 * es], w * es, w * es * 0.9);
  const fx = [-0.27, -0.09, 0.09, 0.27].map(v => v * -tar);               // işaret parmağı başparmak tarafında
  const kapali = tip === 'yumruk' || tip === 'tut';
  let uz = [0.42, 0.49, 0.46, 0.37], ac = [-0.05, -0.015, 0.015, 0.05];
  if (tip === 'salla') { uz = [0.44, 0.52, 0.5, 0.4]; ac = [-0.3, -0.1, 0.1, 0.3]; }
  if (tip === 'isaret') uz = [0.52, 0.2, 0.19, 0.17];
  const parmak = i => { const a = ac[i] * -tar; return kap(fx[i], 0.46, fx[i] + Math.sin(a) * uz[i], 0.46 + Math.cos(a) * uz[i], 0.19); };
  if (!kapali) for (let i = 3; i >= 0; i--) boya(ctx, parmak(i), T.ten, g, KONTUR, L * 0.8);
  const avuc = new Path2D(); avuc.roundRect(-0.4 * es, -0.1 * es, 0.8 * es, 0.66 * es, 0.28 * es);
  boya(ctx, avuc, T.ten, g, KONTUR, L);
  if (kapali) {
    for (let i = 0; i < 4; i++) { const q = new Path2D(); q.roundRect(fx[i] * es - 0.105 * es, 0.34 * es, 0.21 * es, 0.32 * es, 0.1 * es); boya(ctx, q, T.ten, g, KONTUR, L * 0.75); }
  } else if (tip !== 'salla') { ctx.strokeStyle = rgba(T.tenG, 0.9); ctx.lineWidth = L * 0.5; ctx.beginPath(); ctx.moveTo(-0.22 * es, 0.42 * es); ctx.quadraticCurveTo(0, 0.48 * es, 0.22 * es, 0.42 * es); ctx.stroke(); }
  const bx = -tar * 0.34;
  const bp = tip === 'tut' ? kap(bx, 0.12, -tar * 0.02, 0.4, 0.21) : tip === 'salla' ? kap(bx, 0.1, -tar * 0.66, 0.36, 0.2) : kap(bx, 0.1, -tar * 0.5, 0.42, 0.2);
  boya(ctx, bp, T.ten, g, KONTUR, L * 0.8);
  ctx.restore();
}

/* =========================== BEDEN =========================== */
/* P: { x, y, s, yaw, egim (kafa), govdeEgim, nod, durus: 'ayakta'|'otur'|'diz'|'yat', otur(0..1), egil(0..1),
        eller: {sol:{x,y,tip,arka,onde}, sag:{...}}  (omuz eklemine göre, y aşağı +), ifade, agiz, kirp, bakX, bakY,
        gozyasi, kizar, nefes, t, arka (sırt dönük), karin (0..1), adim (yürüme fazı), yuru (0..1),
        onCiz(ctx,J) (ön kollardan önce), elNesne(ctx, el, ang, taraf) , sonCiz(ctx,J), bacakYok } */
const _kt = {};
function isikUygula(g, T, P, I) {
  const s = P.s, x0 = P.x - 60 * s, x1 = P.x + 60 * s, y0 = P.y - T.boy * s * 1.1, y1 = P.y + 6 * s;
  g.save(); g.globalCompositeOperation = 'source-atop';
  const gr = g.createLinearGradient(I.x < 0 ? x0 : x1, y0, I.x < 0 ? x1 : x0, y1);
  gr.addColorStop(0, rgba(I.sicak || '#ffd9a0', I.a1 ?? 0.16)); gr.addColorStop(0.42, rgba(I.sicak || '#ffd9a0', 0));
  gr.addColorStop(0.58, rgba(I.golge || '#3a2a55', 0)); gr.addColorStop(1, rgba(I.golge || '#3a2a55', I.a2 ?? 0.2));
  g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (I.ton) { g.fillStyle = rgba(I.ton, I.tonA ?? 0.08); g.fillRect(x0, y0, x1 - x0, y1 - y0); }
  g.restore();
}
function kisiCiz(ctx, T, P) {
  const I = P.isik === undefined ? window.ISIK : P.isik;
  if (!I) return kisiCizHam(ctx, T, P);
  const cw = ctx.canvas.width, ch = ctx.canvas.height, k = cw + 'x' + ch;
  if (!_kt[k]) _kt[k] = tuval(cw, ch);
  const c = _kt[k], g = c.getContext('2d');
  const hazir = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); g.setTransform(ctx.getTransform()); };
  const bas = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore(); };
  hazir();
  const J = kisiCizHam(g, T, P);
  isikUygula(g, T, P, I); bas();
  const ham = J.ondeCiz;
  J.ondeCiz = () => { hazir(); ham(); isikUygula(g, T, P, I); bas(); };
  return J;
}
function kisiCizHam(ctx, T, P) {
  const s = P.s, L = Math.max(0.85, 1.45 * Math.pow(s * (P.zoom || 1), 0.5)) / s;
  const K = T.kiyafet || {}, R = T.R, arka = !!P.arka;
  ctx.save(); ctx.translate(P.x, P.y); ctx.scale(s * (P.ayna ? -1 : 1), s);
  const ot = clamp(P.otur || 0), dz = clamp(P.diz || 0), yu = clamp(P.yuru || 0), faz = P.adim || 0;
  const nef = (P.nefes ?? Math.sin((P.t || 0) * TAU / 3.8)) * 0.8;
  const bob = -yu * 1.6 * Math.abs(Math.cos(faz));
  const oturY = P.oturY || T.oturY || T.dizY + 3, dizKalca = T.kalcaY - T.dizY + 4;
  let kalcaH = T.kalcaY * (1 - ot - dz) + oturY * ot + dizKalca * dz + bob;
  const govdeH = (T.omuzY - T.kalcaY) * (1 - (P.egil || 0) * 0.1);
  const omuzH = kalcaH + govdeH + nef * 0.6;
  const belH = kalcaH + (T.belY - T.kalcaY);
  const hc = omuzH + (T.boy - T.R * 1.04 - T.omuzY) + nef * 0.2;
  const ge = P.govdeEgim || 0;
  const kx = (P.kayX || 0);
  if (P.golge !== 0 && !P.bacakYok) zeminGolge(ctx, 0, 1, T.omuzW * 1.5, 5, P.golge ?? 0.22);

  // ---------- BACAKLAR ----------
  const ayakRenk = K.ayakkabi || T.ten, ayakG = K.ayakkabiG || T.tenG;
  const ayak = (x, y, buyuk) => {
    const fs = buyuk || 1, f = new Path2D();
    if (arka) { f.moveTo(x - 4.2 * fs, y - 1); f.quadraticCurveTo(x - 4.6 * fs, y + 3.5 * fs, x, y + 3.6 * fs); f.quadraticCurveTo(x + 4.6 * fs, y + 3.5 * fs, x + 4.2 * fs, y - 1); }
    else { f.moveTo(x - 4.6 * fs, y - 1.5); f.quadraticCurveTo(x - 6 * fs, y + 5 * fs, x, y + 5.4 * fs); f.quadraticCurveTo(x + 6 * fs, y + 5 * fs, x + 4.6 * fs, y - 1.5); }
    f.closePath(); boya(ctx, f, ayakRenk, { r: ayakG, dx: 1.2, dy: -1.2 }, KONTUR, L);
    if (K.tavsan && !arka) { for (const tr of [-1, 1]) { const e = new Path2D(); e.ellipse(x + tr * 2.2 * fs, y - 3.2 * fs, 1.2 * fs, 3 * fs, tr * 0.3, 0, TAU); boya(ctx, e, ayakRenk, null, KONTUR, L * 0.8); } ctx.fillStyle = KONTUR; for (const tr of [-1, 1]) { ctx.beginPath(); ctx.arc(x + tr * 1.6 * fs, y + 1.2 * fs, 0.45 * fs, 0, TAU); ctx.fill(); } ctx.fillStyle = '#f09aa8'; ctx.beginPath(); ctx.arc(x, y + 2.6 * fs, 0.6 * fs, 0, TAU); ctx.fill(); }
  };
  const bacakRenk = K.etek ? K.etek : K.alt, bacakG = K.etek ? K.etekG : K.altG;
  if (!P.bacakYok) {
    if (K.etek) { // uzun etek / elbise
      const ew = T.kalcaW + 3 + ot * 6, alt = ot > 0.5 ? -oturY + 2 : (dz > 0.5 ? -2 : -5);
      if (ot > 0.5) {
        const p = new Path2D(); p.moveTo(-T.kalcaW - 1, -kalcaH + 2); p.lineTo(T.kalcaW + 1, -kalcaH + 2); p.lineTo(T.kalcaW + 5, -kalcaH + 6); p.quadraticCurveTo(T.kalcaW + 5, -5, T.kalcaW + 3, -4); p.quadraticCurveTo(0, -1, -T.kalcaW - 3, -4); p.quadraticCurveTo(-T.kalcaW - 5, -5, -T.kalcaW - 5, -kalcaH + 6); p.closePath();
        boya(ctx, p, K.etek, { r: K.etekG, dx: 2.5, dy: 0 }, KONTUR, L);
        for (const tr of [-1, 1]) ayak(tr * 5, -3.5);
      } else {
        for (const tr of [-1, 1]) if (dz < 0.5) ayak(tr * 5 + (yu ? tr * 0 : 0), -3.5 - (yu * Math.max(0, Math.sin(faz + (tr > 0 ? Math.PI : 0))) * 2));
        const p = new Path2D(), sal = yu * Math.sin(faz) * 2.5;
        p.moveTo(-T.belW - 0.5, -belH); p.lineTo(T.belW + 0.5, -belH);
        p.bezierCurveTo(T.kalcaW + 2, -kalcaH, ew + 2 + sal, dz > 0.5 ? -8 : -18, ew + 3 + sal, alt);
        for (let i = 0; i < 6; i++) p.quadraticCurveTo(lerp(ew + 3, -ew - 3, (i + 0.5) / 6) + sal, alt + (i % 2 ? 1.6 : -0.4), lerp(ew + 3, -ew - 3, (i + 1) / 6) + sal, alt + 0.5);
        p.bezierCurveTo(-ew - 2 + sal, dz > 0.5 ? -8 : -18, -T.kalcaW - 2, -kalcaH, -T.belW - 0.5, -belH); p.closePath();
        boya(ctx, p, K.etek, { r: K.etekG, dx: 2.8, dy: 0 }, KONTUR, L);
        ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(K.etekG, 0.85); ctx.lineWidth = L * 0.7;
        for (const x of [-0.55, -0.15, 0.3, 0.65]) { ctx.beginPath(); ctx.moveTo(x * T.kalcaW, -kalcaH + 4); ctx.quadraticCurveTo(x * ew * 1.15 + sal, -kalcaH * 0.5, x * ew * 1.3 + sal, alt); ctx.stroke(); }
        desenCiz(ctx, p, K.etekDesen, R, rgba('#ffffff', 0.35), -40, -kalcaH - 10, 80, kalcaH + 10);
        ctx.restore();
      }
    } else {
      const bacak = (tr) => {
        const ph = faz + (tr > 0 ? Math.PI : 0), kald = yu * Math.max(0, Math.sin(ph)), adimX = yu * Math.cos(ph) * 3;
        const hip = [tr * T.kalcaW * 0.5, -kalcaH + 2];
        let diz, bil;
        if (ot > 0.5) { diz = [tr * (T.kalcaW * 0.66 + 1), -oturY + 9]; bil = [tr * (T.kalcaW * 0.6 + 1.5), -4]; }
        else if (dz > 0.5) { diz = [tr * (T.kalcaW * 0.55), -3]; bil = diz; }
        else { diz = [tr * T.kalcaW * 0.52 + adimX * 0.5, -T.dizY - kald * 3]; bil = [tr * T.kalcaW * 0.48 + adimX, -6 - kald * 5]; }
        return { hip, diz, bil, tr, kald };
      };
      const ofs = (a, c, w) => { const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l * w, dx / l * w]; };
      const B = [bacak(-1), bacak(1)].sort((a, b) => a.kald - b.kald);
      for (const b of B) {
        if (dz > 0.5) { // diz çökmüş: uyluk + diz kapağı
          const p = new Path2D(), w = T.uylukK * 0.55;
          p.moveTo(b.hip[0] - w, b.hip[1]); p.lineTo(b.hip[0] + w, b.hip[1]); p.lineTo(b.diz[0] + w * 1.05, b.diz[1] - 4); p.quadraticCurveTo(b.diz[0], b.diz[1] + 3, b.diz[0] - w * 1.05, b.diz[1] - 4); p.closePath();
          boya(ctx, p, bacakRenk, { r: bacakG, dx: 2, dy: 0 }, KONTUR, L);
          continue;
        }
        if (ot > 0.5) {
          const wD = T.baldirK * 0.5, p = new Path2D();
          p.moveTo(b.diz[0] - wD * 1.1, b.diz[1] + 3); p.lineTo(b.bil[0] - wD, b.bil[1]); p.lineTo(b.bil[0] + wD, b.bil[1]); p.lineTo(b.diz[0] + wD * 1.1, b.diz[1] + 3); p.closePath();
          boya(ctx, p, bacakRenk, { r: bacakG, dx: 2, dy: 0 }, KONTUR, L);
          ayak(b.bil[0], b.bil[1] + 1, 1.05);
          continue;
        }
        const wU = T.uylukK * 0.5, wD = T.baldirK * 0.5, o1 = ofs(b.hip, b.diz, wU), o2 = ofs(b.diz, b.bil, wD), p = new Path2D();
        p.moveTo(b.hip[0] + o1[0], b.hip[1] + o1[1]); p.lineTo(b.diz[0] + o1[0] * 0.85, b.diz[1] + o1[1]); p.lineTo(b.bil[0] + o2[0] * 1.08, b.bil[1] + o2[1]);
        p.lineTo(b.bil[0] - o2[0] * 1.08, b.bil[1] - o2[1]); p.lineTo(b.diz[0] - o1[0] * 0.85, b.diz[1] - o1[1]); p.lineTo(b.hip[0] - o1[0], b.hip[1] - o1[1]); p.closePath();
        boya(ctx, p, bacakRenk, { r: bacakG, dx: 2, dy: 0 }, KONTUR, L);
        if (K.altDesen) desenCiz(ctx, p, K.altDesen, R, rgba(K.altDesenRenk || '#ffffff', 0.5), -30, -kalcaH, 60, kalcaH);
        ayak(b.bil[0], b.bil[1] + 1);
      }
      // kalça birleşimi
      const p = new Path2D(), w = T.kalcaW + 1;
      p.moveTo(-w, -kalcaH - 3); p.lineTo(w, -kalcaH - 3); p.lineTo(w * 0.95, -kalcaH + 5); p.quadraticCurveTo(0, -kalcaH + (dz > 0.5 ? 9 : 11), -w * 0.95, -kalcaH + 5); p.closePath();
      boya(ctx, p, bacakRenk, { r: bacakG, dx: 2.5, dy: 0 }, KONTUR, L);
      if (ot > 0.5) for (const tr of [-1, 1]) { // oturunca: öne uzanan uyluk + diz
        const dx = tr * (T.kalcaW * 0.66 + 1), w2 = T.uylukK * 0.62, dy = -oturY + 9;
        const u = new Path2D(); u.moveTo(tr * 0.5, -kalcaH - 1); u.lineTo(tr * (T.kalcaW + 1.5), -kalcaH - 1); u.lineTo(dx + tr * w2, dy + 2); u.lineTo(dx - tr * w2, dy + 2); u.closePath();
        boya(ctx, u, bacakRenk, { r: bacakG, dx: 2, dy: 2 }, KONTUR, L);
        const q = new Path2D();
        q.moveTo(dx - w2, dy + 5); q.bezierCurveTo(dx - w2 * 1.08, dy - 3, dx - w2 * 0.6, dy - 7, dx, dy - 7); q.bezierCurveTo(dx + w2 * 0.6, dy - 7, dx + w2 * 1.08, dy - 3, dx + w2, dy + 5); q.quadraticCurveTo(dx, dy + 7.5, dx - w2, dy + 5); q.closePath();
        boya(ctx, q, karis(bacakRenk, '#ffffff', 0.08), { r: bacakG, dx: 2.5, dy: 2.5 }, KONTUR, L);
        ctx.save(); ctx.clip(u); ctx.fillStyle = rgba(bacakG, 0.55); ctx.fillRect(-40, -kalcaH - 2, 80, 4); ctx.restore();
      }
      if (K.kisaEtek) { // kısa etek (okul forması)
        const altY = -(kalcaH - (kalcaH - T.dizY) * 0.5), ew = T.kalcaW + 4, sal = yu * Math.sin(faz) * 1.5, q = new Path2D();
        q.moveTo(-T.belW, -belH); q.lineTo(T.belW, -belH); q.lineTo(ew + sal, altY);
        for (let i = 0; i < 6; i++) q.lineTo(lerp(ew, -ew, (i + 0.5) / 6) + sal, altY + (i % 2 ? 0 : 1.2));
        q.lineTo(-ew + sal, altY); q.closePath();
        boya(ctx, q, K.kisaEtek, { r: K.kisaEtekG, dx: 2, dy: 0 }, KONTUR, L);
        ctx.save(); ctx.clip(q); ctx.strokeStyle = rgba(K.kisaEtekG, 0.9); ctx.lineWidth = L * 0.7;
        for (const x of [-0.6, -0.2, 0.2, 0.6]) { ctx.beginPath(); ctx.moveTo(x * T.belW, -belH + 2); ctx.lineTo(x * ew + sal, altY); ctx.stroke(); }
        ctx.restore();
      }
    }
  }

  // ---------- GÖVDE (eğim kalçadan) ----------
  ctx.save();
  ctx.translate(kx, -kalcaH); ctx.rotate(ge); ctx.translate(0, kalcaH);
  const oY = -omuzH, bY = -belH, kY = -kalcaH;
  const kar = clamp(P.karin || T.karin || 0);
  const gW = T.gogusW, bW = T.belW + kar * 5, omz = T.omuzW;
  const etekY = kY + (K.etek ? 0 : 4) + (K.uzunUst || 0);
  const nk = R * T.boyun;
  // kollar
  const kollar = {};
  for (const tar of [-1, 1]) {
    const ad = tar < 0 ? 'sol' : 'sag';
    const e = (P.eller && P.eller[ad]) || { x: tar * 2.5, y: T.kolUst + T.kolAlt - 1.2 };
    const sx = tar * (omz - 2.6), sy = oY + 3.5;
    const ph = faz + (tar > 0 ? 0 : Math.PI);
    const tx = sx + e.x + yu * 1.5 * Math.sin(ph) * tar, ty = sy + e.y - yu * 2 * Math.sin(ph);
    const r = ik(sx, sy, tx, ty, T.kolUst, T.kolAlt, e.dis ? tar * e.dis : { tar });
    kollar[ad] = { tar, s: [sx, sy], dirsek: r.dirsek, el: r.el, ang: Math.atan2(r.el[1] - r.dirsek[1], r.el[0] - r.dirsek[0]), tip: e.tip, arka: e.arka, onde: e.onde, gizle: e.gizle };
  }
  const kolUstRenk = K.kol || K.ust, kolUstG = K.kolG || K.ustG;
  const kw = T.kolK, gol = k => ({ r: kolUstG, dx: kw * 0.22, dy: 0 }), golT = { r: T.tenG, dx: kw * 0.2, dy: 0 };
  const ara = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const ustKol = k => {
    if (k.gizle) return;
    if (K.kisaKol) { boya(ctx, kapsul(k.s, k.dirsek, kw * 1.0, kw * 0.82), T.ten, golT, KONTUR, L); boya(ctx, kapsul(k.s, ara(k.s, k.dirsek, 0.5), kw * 1.3, kw * 1.12), kolUstRenk, gol(k), KONTUR, L); }
    else boya(ctx, kapsul(k.s, k.dirsek, kw * 1.22, kw * 0.94), kolUstRenk, gol(k), KONTUR, L);
  };
  const altKol = k => {
    if (k.gizle) return;
    if (K.kisaKol) boya(ctx, kapsul(k.dirsek, ara(k.dirsek, k.el, 0.96), kw * 0.8, kw * 0.58), T.ten, golT, KONTUR, L);
    else { const m = ara(k.dirsek, k.el, 0.9); boya(ctx, kapsul(k.dirsek, m, kw * 0.92, kw * 0.7), kolUstRenk, gol(k), KONTUR, L); if (K.manset) boya(ctx, kapsul(ara(k.dirsek, k.el, 0.8), m, kw * 0.78, kw * 0.74), K.manset, null, KONTUR, L); }
    if (P.elNesne) P.elNesne(ctx, k.el, k.ang, k.tar);
    elCiz(ctx, T, L, k.el, k.ang, k.tar, k.tip);
  };
  const tamKol = k => { if (k.gizle) return; ustKol(k); altKol(k); };
  // gövde yolu
  const govde = new Path2D(), kk = kar * 4;
  govde.moveTo(-nk, oY - 1);
  govde.bezierCurveTo(-nk * 0.6, oY - 0.8, -omz * 0.7, oY - 0.4, -omz, oY + 3.2);
  govde.bezierCurveTo(-omz - 1.4, oY + 9, -gW - 0.5, oY + 13, -gW, oY + 17);
  govde.bezierCurveTo(-gW + 0.8, bY - 5, -bW - 0.5 - kk * 0.3, bY - 2, -bW - 0.3, bY);
  govde.bezierCurveTo(-bW - 0.8, etekY - 6, -T.kalcaW - 1.5, etekY - 2, -T.kalcaW - 1.8 - ot, etekY);
  govde.quadraticCurveTo(0, etekY + 2.4, T.kalcaW + 1.8 + ot, etekY);
  govde.bezierCurveTo(T.kalcaW + 1.5, etekY - 2, bW + 0.8, etekY - 6, bW + 0.3, bY);
  govde.bezierCurveTo(bW + 0.5 + kk * 0.3, bY - 2, gW - 0.8, bY - 5, gW, oY + 17);
  govde.bezierCurveTo(gW + 0.5, oY + 13, omz + 1.4, oY + 9, omz, oY + 3.2);
  govde.bezierCurveTo(omz * 0.7, oY - 0.4, nk * 0.6, oY - 0.8, nk, oY - 1);
  govde.closePath();

  // uzun saçın arka kütlesi (gövdenin ve kolların arkasında)
  const hx = (P.kafaX || 0) + Math.sin(P.egim || 0) * 2, hy = -hc + (P.kafaY || 0) + (P.egil || 0) * 4;
  if (!arka && T.sac && T.sac.stil === 'uzun') { ctx.save(); ctx.translate(hx, hy + R); ctx.rotate(P.egim || 0); ctx.translate(0, -R); uzunArkaSac(ctx, T, P, L); ctx.restore(); }
  // arka kollar + (önden görünüşte) üst kollar gövdenin arkasından çıkar
  for (const k of [kollar.sol, kollar.sag]) if (k.arka) tamKol(k);
  if (!arka) for (const k of [kollar.sol, kollar.sag]) if (!k.arka && !k.onde) ustKol(k);
  if (K.kapusonlu && !arka) { const h = new Path2D(); h.ellipse(0, oY + 1, nk * 2.6, 6, 0, 0, TAU); boya(ctx, h, K.ustG, null, KONTUR, L); }
  // gövde
  boya(ctx, govde, K.ust, { r: K.ustG, dx: 3 * (P.isikX || 1), dy: 1.2 }, KONTUR, L);
  ctx.save(); ctx.clip(govde);
  desenCiz(ctx, govde, K.ustDesen, R, rgba(K.ustDesenRenk || '#ffffff', 0.5), -30, oY - 2, 60, kalcaH);
  if (kar > 0 && !arka) { // karın
    const cy = (bY + kY) / 2 + 3, rw = 9 + kar * 5, rh = 8 + kar * 5;
    const g = ctx.createRadialGradient(-2, cy - rh * 0.3, 1, 0, cy, rw * 1.1);
    g.addColorStop(0, rgba(acik(K.ust, 0.25), 0.9)); g.addColorStop(0.6, rgba(K.ust, 0)); g.addColorStop(1, rgba(K.ustG, 0.8 * kar));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, cy, rw * 1.15, rh * 1.1, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = rgba(K.ustG, 0.9); ctx.lineWidth = L * 0.8; ctx.beginPath(); ctx.ellipse(0, cy, rw, rh, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    if (P.tekme > 0) { ctx.fillStyle = rgba(acik(K.ust, 0.3), 0.7 * P.tekme); ctx.beginPath(); ctx.ellipse(4, cy - 2, 3 * P.tekme, 2.5 * P.tekme, 0, 0, TAU); ctx.fill(); }
  }
  if (!arka) {
    // yaka
    const yaka = K.yaka || 'yuvarlak';
    ctx.fillStyle = T.ten;
    if (yaka === 'v') { ctx.beginPath(); ctx.moveTo(-nk * 1.2, oY - 1.5); ctx.lineTo(0, oY + 8); ctx.lineTo(nk * 1.2, oY - 1.5); ctx.closePath(); ctx.fill(); ctx.fillStyle = rgba(T.tenG, 0.5); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = L; ctx.beginPath(); ctx.moveTo(-nk * 1.2, oY - 1); ctx.lineTo(0, oY + 8); ctx.lineTo(nk * 1.2, oY - 1); ctx.stroke(); }
    else if (yaka !== 'yok') { ctx.beginPath(); ctx.moveTo(-nk, oY - 1); ctx.quadraticCurveTo(0, oY + 5, nk, oY - 1); ctx.lineTo(nk, oY - 3); ctx.lineTo(-nk, oY - 3); ctx.closePath(); ctx.fill(); ctx.fillStyle = rgba(T.tenG, 0.6); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = L; ctx.beginPath(); ctx.moveTo(-nk, oY - 1); ctx.quadraticCurveTo(0, oY + 5, nk, oY - 1); ctx.stroke(); }
    if (K.dugme) { ctx.fillStyle = K.dugme; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, oY + 9 + i * 7.5, 0.9, 0, TAU); ctx.fill(); } ctx.strokeStyle = rgba(K.ustG, 0.9); ctx.lineWidth = L * 0.6; ctx.beginPath(); ctx.moveTo(1.6, oY + 5); ctx.lineTo(1.6, etekY); ctx.stroke(); }
    if (K.hirka) { for (const tr of [-1, 1]) { const p = new Path2D(); p.moveTo(tr * nk * 1.1, oY - 0.5); p.lineTo(tr * 4, etekY + 2); p.lineTo(tr * (T.kalcaW + 3), etekY + 2); p.lineTo(tr * (omz + 1), oY + 3); p.closePath(); boya(ctx, p, K.hirka, { r: K.hirkaG, dx: tr * 2, dy: 0 }, KONTUR, L); } }
    if (K.kapusonlu) { ctx.strokeStyle = '#f2f2f2'; ctx.lineWidth = L * 1.2; for (const tr of [-1, 1]) { ctx.beginPath(); ctx.moveTo(tr * 2.5, oY + 3); ctx.lineTo(tr * 3, oY + 15); ctx.stroke(); } ctx.strokeStyle = rgba(K.ustG, 0.9); ctx.lineWidth = L * 0.7; ctx.beginPath(); ctx.moveTo(-9, bY + 6); ctx.quadraticCurveTo(0, bY + 3, 9, bY + 6); ctx.stroke(); }
    if (K.cep) { ctx.strokeStyle = rgba(K.ustG, 1); ctx.lineWidth = L * 0.7; ctx.strokeRect(-gW + 3, oY + 10, 6, 6); }
    if (K.isimlik) { ctx.fillStyle = '#ffffff'; ctx.fillRect(gW - 9, oY + 10, 6, 2.5); }
    // kumaş kıvrımları
    ctx.strokeStyle = rgba(K.ustG, 0.85); ctx.lineWidth = L * 0.55;
    ctx.beginPath(); ctx.moveTo(-bW + 2, bY + 1); ctx.quadraticCurveTo(-bW + 5, bY + 3, -bW + 7, bY + 2.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bW - 2.5, bY - 3); ctx.quadraticCurveTo(bW - 5, bY - 1, bW - 7.5, bY - 1.5); ctx.stroke();
  } else {
    ctx.strokeStyle = rgba(K.ustG, 0.8); ctx.lineWidth = L * 0.6; ctx.beginPath(); ctx.moveTo(0, oY + 4); ctx.lineTo(0, bY); ctx.stroke();
    if (K.kapusonlu) { const h = new Path2D(); h.moveTo(-9, oY - 1); h.quadraticCurveTo(0, oY + 16, 9, oY - 1); h.quadraticCurveTo(0, oY + 4, -9, oY - 1); boya(ctx, h, K.ustG, null, KONTUR, L); }
  }
  ctx.restore();
  if (P.sirtCanta) P.sirtCanta(ctx, { oY, bY, kY, omz, arka, L });
  // boyun
  const boyunCiz = () => {
    const bw = nk, ust = -hc + R * 0.6;
    const p = new Path2D(); p.moveTo(-bw, ust); p.lineTo(-bw * 1.05, oY + 1); p.lineTo(bw * 1.05, oY + 1); p.lineTo(bw, ust); p.closePath();
    boya(ctx, p, T.ten, { r: T.tenG, dx: 1.5, dy: 0 }, KONTUR, L);
    ctx.save(); ctx.clip(p); ctx.fillStyle = T.tenG; ctx.beginPath(); ctx.ellipse(0, -hc + R * 1.0, R * 0.66, R * 0.36, 0, 0, TAU); ctx.fill(); ctx.restore();
  };
  // kafa dönüşümü
  const J = { oY, bY, kY, hc, hx, hy, kollar, L, R, omz };
  const kafa = () => { ctx.save(); ctx.translate(hx, hy + R); ctx.rotate(P.egim || 0); ctx.translate(0, -R); kafaCiz(ctx, T, P, L, -hy + oY < 0 ? oY - hy : oY - hy); ctx.restore(); };
  if (arka) {
    for (const k of [kollar.sol, kollar.sag]) if (!k.arka && !k.onde) tamKol(k);
    if (!T.basortu) boyunCiz();
    kafa();
    if (!P.ondeAtla) for (const k of [kollar.sol, kollar.sag]) if (k.onde) tamKol(k);
  } else if (T.basortu) {
    for (const k of [kollar.sol, kollar.sag]) if (!k.arka && !k.onde) altKol(k);
    kafa();
    if (P.onCiz) P.onCiz(ctx, J);
    if (!P.ondeAtla) for (const k of [kollar.sol, kollar.sag]) if (k.onde) tamKol(k);
  } else {
    boyunCiz();
    for (const k of [kollar.sol, kollar.sag]) if (!k.arka && !k.onde) altKol(k);
    kafa();
    if (P.onCiz) P.onCiz(ctx, J);
    if (!P.ondeAtla) for (const k of [kollar.sol, kollar.sag]) if (k.onde) tamKol(k);
  }
  if (P.sonCiz) P.sonCiz(ctx, J);
  // öndeki kolları sonradan (başka bir karakterin üstüne) çizmek için
  J.ondeCiz = () => { ctx.save(); ctx.translate(P.x, P.y); ctx.scale(s * (P.ayna ? -1 : 1), s); ctx.translate(kx, -kalcaH); ctx.rotate(ge); ctx.translate(0, kalcaH); for (const k of [kollar.sol, kollar.sag]) if (k.onde) tamKol(k); ctx.restore(); };
  ctx.restore();
  ctx.restore();
  return J;
}

/* =========================== KUNDAK (yeni doğan) =========================== */
function kundakCiz(ctx, x, y, s, o = {}) {
  const renk = o.renk || '#f6c4cf', renkG = o.renkG || '#e49fae', ten = '#f8d9c8', tenG = '#ebb9a4';
  const L = Math.max(0.9, 1.4 * Math.pow(s, 0.5)) / s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.aci || 0); ctx.scale(s, s);
  // battaniye gövde
  const p = new Path2D(); p.moveTo(-9, -6); p.bezierCurveTo(-12, 6, -9, 22, 0, 26); p.bezierCurveTo(9, 22, 12, 6, 9, -6); p.bezierCurveTo(6, -14, -6, -14, -9, -6); p.closePath();
  boya(ctx, p, renk, { r: renkG, dx: 2, dy: 0 }, KONTUR, L);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(renkG, 0.9); ctx.lineWidth = L * 0.8;
  ctx.beginPath(); ctx.moveTo(-10, 2); ctx.quadraticCurveTo(0, 10, 10, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-8, 12); ctx.quadraticCurveTo(2, 16, 9, 9); ctx.stroke();
  desenCiz(ctx, p, o.desen || 'kalp', 9, rgba('#ffffff', 0.6), -12, -14, 24, 42); ctx.restore();
  // yüz
  const yz = new Path2D(); yz.ellipse(0, -5, 5.6, 5.2, 0, 0, TAU);
  boya(ctx, yz, ten, { r: tenG, dx: 0.8, dy: 0.4 }, KONTUR, L);
  // bere / başlık
  const b = new Path2D(); b.moveTo(-6.6, -4.5); b.bezierCurveTo(-7.5, -13, 7.5, -13, 6.6, -4.5); b.quadraticCurveTo(0, -8.5, -6.6, -4.5); b.closePath();
  boya(ctx, b, o.bere || '#fbe7ec', { r: renkG, dx: 1, dy: 0 }, KONTUR, L);
  // gözler (kapalı ya da açık), ağız
  ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.9; ctx.lineCap = 'round';
  const ac = o.gozAc || 0;
  for (const tr of [-1, 1]) {
    if (ac > 0.3) { ctx.fillStyle = '#2a1a16'; ctx.beginPath(); ctx.ellipse(tr * 2.1, -4.2, 0.85, 0.95 * ac, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(tr * 2.1 - 0.3, -4.5, 0.3, 0, TAU); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(tr * 2.1 - 1, -4.3); ctx.quadraticCurveTo(tr * 2.1, -3.5, tr * 2.1 + 1, -4.3); ctx.stroke(); }
  }
  const ag = o.agiz || 0;
  if (ag > 0.1) { ctx.fillStyle = '#7a2c33'; ctx.beginPath(); ctx.ellipse(0, -1.6, 1.3, 1.1 * ag + 0.2, 0, 0, TAU); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(-0.8, -1.8); ctx.quadraticCurveTo(0, -1.3, 0.8, -1.8); ctx.stroke(); }
  ctx.fillStyle = rgba('#f39a9a', 0.35); for (const tr of [-1, 1]) { ctx.beginPath(); ctx.ellipse(tr * 3.3, -2.6, 1.3, 0.8, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

/* =========================== OYUNCAK AYI =========================== */
function ayiCiz(ctx, x, y, s, o = {}) {
  const r = o.renk || '#b98352', g = o.renkG || '#94633a', L = Math.max(0.9, 1.3 * Math.pow(s, 0.5)) / s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.aci || 0); ctx.scale(s, s);
  const sekil = (p, renk) => boya(ctx, p, renk, { r: g, dx: 1.4, dy: 0.4 }, KONTUR, L);
  const e = (cx, cy, rx, ry, a = 0) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, a, 0, TAU); return p; };
  sekil(e(-8, 2, 4, 5.5, 0.5), r); sekil(e(8, 2, 4, 5.5, -0.5), r);
  sekil(e(-5, 12, 4.5, 4), r); sekil(e(5, 12, 4.5, 4), r);
  sekil(e(0, 4, 8.5, 9.5), r);
  ctx.fillStyle = acik(r, 0.35); ctx.beginPath(); ctx.ellipse(0, 6, 5, 5.5, 0, 0, TAU); ctx.fill();
  sekil(e(-6.5, -15, 3.2, 3.2), r); sekil(e(6.5, -15, 3.2, 3.2), r);
  ctx.fillStyle = acik(r, 0.4); ctx.beginPath(); ctx.arc(-6.5, -15, 1.6, 0, TAU); ctx.arc(6.5, -15, 1.6, 0, TAU); ctx.fill();
  sekil(e(0, -9, 8.5, 7.5), r);
  ctx.fillStyle = acik(r, 0.45); ctx.beginPath(); ctx.ellipse(0, -6.8, 3.6, 2.8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2a1712'; ctx.beginPath(); ctx.ellipse(0, -7.8, 1.3, 0.95, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(-3.2, -10.5, 0.9, 0, TAU); ctx.arc(3.2, -10.5, 0.9, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2a1712'; ctx.lineWidth = L * 0.7; ctx.beginPath(); ctx.moveTo(-1.2, -5.6); ctx.quadraticCurveTo(0, -4.6, 1.2, -5.6); ctx.stroke();
  if (o.kurdele) { ctx.fillStyle = o.kurdele; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(-4, -4); ctx.lineTo(-4, 0); ctx.closePath(); ctx.moveTo(0, -2); ctx.lineTo(4, -4); ctx.lineTo(4, 0); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

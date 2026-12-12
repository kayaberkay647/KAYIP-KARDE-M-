// KÖYLÜ İLE DONMUŞ YILAN — 2D düz çizgi film motoru (canvas). Karakterler, kış köyü, yılan, efektler, altyazı.
/* global ZAMAN, LOGO */
const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2;
const cv = document.getElementById('c'); let q = cv.getContext('2d');
const kis = (x) => Math.max(0, Math.min(1, x));
const yum = (x) => { x = kis(x); return x * x * (3 - 2 * x); };
const cik = (x) => { x = kis(x); return 1 - Math.pow(1 - x, 3); };
const geri = (x) => { x = kis(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, t) => a + (b - a) * t;
const gur = (t, s = 1) => Math.sin(t * 37.1 + s * 11.3) * 0.5 + Math.sin(t * 23.7 + s * 3.1) * 0.5;
const CIZ = '#2b1d16';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const renkKar = (a, b, t) => { t = kis(t); if (t <= 0) return a; const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',') + ')'; };
let T = 0, S = null, POST = {};

// ---------- çizim yardımcıları ----------
function sekil(fn, renk, lw = 8) {
  q.beginPath(); fn();
  if (renk) { q.fillStyle = renk; q.fill(); }
  if (lw) { q.lineWidth = lw; q.strokeStyle = CIZ; q.lineJoin = 'round'; q.lineCap = 'round'; q.stroke(); }
}
const rr = (x, y, w, h, r) => () => q.roundRect(x, y, w, h, r);
const el = (x, y, rx, ry, rot = 0) => () => q.ellipse(x, y, rx, ry, rot, 0, TAU);
function cizgi(pts, lw, renk = CIZ) { q.beginPath(); q.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) q.lineTo(pts[i], pts[i + 1]); q.lineWidth = lw; q.strokeStyle = renk; q.lineCap = 'round'; q.lineJoin = 'round'; q.stroke(); }
function yazi(m, x, y, o = {}) {
  q.save(); q.translate(x, y); if (o.rot) q.rotate(o.rot); if (o.s) q.scale(o.s, o.s);
  q.font = `${o.w || 900} ${o.px || 60}px Nunito`; q.textAlign = o.hiza || 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round';
  if (o.cizgi !== 0) { q.lineWidth = o.cizgi || 12; q.strokeStyle = o.cizRenk || CIZ; q.strokeText(m, 0, 0); }
  q.fillStyle = o.renk || '#fff'; q.fillText(m, 0, 0); q.restore();
}
function yildiz(x, y, r, n = 5) { q.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -PI / 2 + i * PI / n, r2 = i % 2 ? r * 0.45 : r; q.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); } q.closePath(); q.fill(); }
function damla(x, y, r, renk = '#8fd6ff') { sekil(() => { q.moveTo(x, y - r * 1.6); q.quadraticCurveTo(x + r, y - r * 0.2, x + r * 0.9, y + r * 0.3); q.arc(x, y + r * 0.3, r * 0.9, 0, PI); q.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.6); }, renk, 5); }
function kalp(x, y, r, renk = '#ff4a6a') { sekil(() => { q.moveTo(x, y + r); q.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.8, y - r * 1.8, x, y - r * 0.6); q.bezierCurveTo(x + r * 0.8, y - r * 1.8, x + r * 2, y - r * 0.4, x, y + r); }, renk, 6); }

// ---------- köylü ----------
const KAR = {
  KOYLU: { ten: '#e9b48a', sac: '#2e211a', ust: '#efe6d2', yelek: '#7a5232', alt: '#4a4e5e', ayk: '#2a1a14', boy: 1, sakal: 0.28, biyik: 1, sacTip: 'kasket', kasket: '#6e675c', kol: 'uzun', manset: '#d8ccb2', gobek: 1 },
};
function kirpiyor() { return (T % 3.1) < 0.11; }
function konusanKim(t) { for (const [a, b, k] of ZAMAN.konusan) if (t >= a && t < b) return k; return null; }
function ag(ad) { const z = ZAMAN.zarf[Math.floor(T * ZAMAN.fps)] || 0; return konusanKim(T) === ad ? z : 0; }
const IFADE = {
  normal: { ka: 0, ky: 0, goz: 'acik', agiz: 'hafif' },
  mutlu: { ka: -0.1, ky: 0.05, goz: 'acik', agiz: 'gulus' },
  keyif: { ka: -0.1, ky: 0.05, goz: 'kapali', agiz: 'gulus' },
  sasir: { ka: -0.15, ky: 0.14, goz: 'buyuk', agiz: 'o' },
  korku: { ka: -0.35, ky: 0.12, goz: 'buyuk', agiz: 'titrek' },
  kizgin: { ka: 0.38, ky: -0.04, goz: 'acik', agiz: 'duz' },
  supheli: { ka: 0, ky: 0, goz: 'yari', agiz: 'yan', tek: 1 },
  uzgun: { ka: -0.3, ky: 0.05, goz: 'acik', agiz: 'uzgun' },
  aci: { ka: -0.3, ky: 0.06, goz: 'sikili', agiz: 'titrek' },
  bayik: { ka: -0.2, ky: 0.04, goz: 'spiral', agiz: 'uzgun' },
};
function poz(o) {
  return Object.assign({ x: 540, y: 1620, s: 1, kolR: [0.12, 0.08], kolL: [0.12, 0.08], yuru: null, ifade: 'normal', agiz: 0, bak: [0, 0], titre: 0, kizar: 0, solgun: 0, otur: 0, egim: 0, basEgim: 0, zipla: 0, elR: null, elL: null, ikon: null, cevir: 1, don: 0 }, o);
}
const KISILER = [];
function kisi(ad, o) { const p = poz(o); p.ad = ad; KISILER.push(p); return p; }
function kisileriCiz() { KISILER.sort((a, b) => a.y - b.y); for (const p of KISILER) kisiCiz(p); KISILER.length = 0; }
function basKonum(p) { const K = KAR[p.ad], s = p.s * K.boy; return [p.x, p.y - (820 - p.otur * 140) * s - p.zipla, 130 * s * (K.basS || 1)]; }

function kolCiz(K, sag, kol, omX, omY, elde, dy) {
  const yn = sag ? -1 : 1, L1 = 175, L2 = 165, kal = 74;
  let ex, ey, hx, hy;
  if (Array.isArray(kol)) {
    const [a1, a2] = kol; ex = omX + yn * Math.sin(a1) * L1; ey = omY + Math.cos(a1) * L1;
    const af = a1 - a2; hx = ex + yn * Math.sin(af) * L2; hy = ey + Math.cos(af) * L2;
  } else {
    const tx = kol.h[0], ty = kol.h[1] + dy, vx = tx - omX, vy = ty - omY, d = Math.min(Math.hypot(vx, vy), L1 + L2 - 2), b0 = Math.atan2(vy, vx);
    const al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    const c1 = [omX + Math.cos(b0 + al) * L1, omY + Math.sin(b0 + al) * L1], c2 = [omX + Math.cos(b0 - al) * L1, omY + Math.sin(b0 - al) * L1];
    [ex, ey] = (yn * c1[0] > yn * c2[0]) ? c1 : c2;
    hx = ex + (tx - ex) * L2 / Math.max(1, Math.hypot(tx - ex, ty - ey)); hy = ey + (ty - ey) * L2 / Math.max(1, Math.hypot(tx - ex, ty - ey));
    if (Math.hypot(vx, vy) < L1 + L2) { hx = tx; hy = ty; }
  }
  cizgi([omX, omY, ex, ey, hx, hy], kal + 17);
  cizgi([omX, omY, ex, ey, hx, hy], kal, K.kol === 'uzun' ? K.ust : K.ten);
  cizgi([lerp(ex, hx, 0.8), lerp(ey, hy, 0.8), lerp(ex, hx, 0.83), lerp(ey, hy, 0.83)], kal + 2, K.manset || '#c85a28');
  sekil(el(hx, hy, 44, 44), K.ten, 8);
  if (elde) { q.save(); q.translate(hx, hy); elde(sag, hx, hy); q.restore(); }
}

function kisiCiz(p) {
  const K = KAR[p.ad], s = p.s * K.boy, R = 130 * (K.basS || 1);
  q.save();
  let x = p.x; if (p.titre) x += gur(T * 2.6, p.x) * p.titre * 9;
  q.translate(x, p.y);
  if (p.don) q.rotate(p.don);
  else { q.fillStyle = 'rgba(40,40,70,0.16)'; q.beginPath(); q.ellipse(0, 4, 200 * s, 32 * s, 0, 0, TAU); q.fill(); }
  q.scale(s * p.cevir, s);
  q.translate(0, -p.zipla / s);
  const dy = p.otur * 140, ph = p.yuru, sal = ph == null ? 0 : Math.sin(ph), bob = ph == null ? 0 : Math.abs(Math.cos(ph)) * 10;
  const kal = -330 + dy, om = -640 + dy - bob;
  // bacaklar (şalvar)
  if (p.otur > 0.5) {
    for (const sx of [-1, 1]) { sekil(rr(sx * 62 - 52, kal - 10, 104, 95, 40), K.alt); sekil(rr(sx * 62 - 42, kal + 60, 84, -kal - 60 - 20, 30), K.alt); sekil(el(sx * 66, -14, 64, 28), K.ayk); }
  } else {
    for (const sx of [-1, 1]) {
      const a = sx * sal * 0.32 * (p.titre ? 0 : 1) + (p.titre ? gur(T * 3, sx) * 0.05 * p.titre : 0);
      q.save(); q.translate(sx * 58, kal); q.rotate(a);
      sekil(() => { q.moveTo(-50, -10); q.lineTo(50, -10); q.quadraticCurveTo(64, -kal * 0.6, 40, -kal - 40); q.lineTo(-40, -kal - 40); q.quadraticCurveTo(-64, -kal * 0.6, -50, -10); q.closePath(); }, K.alt);
      cizgi([-30, -kal - 50, 30, -kal - 50], 6, 'rgba(0,0,0,0.25)');
      sekil(el(sx * 10, -kal - 22, 64, 28), K.ayk); q.restore();
    }
  }
  q.save(); q.translate(0, -bob); q.rotate(p.egim);
  // gövde: gömlek + yelek
  const g = K.gobek ? 22 : 0;
  const govde = () => { q.moveTo(-150, kal + 20); q.bezierCurveTo(-158 - g, kal - 60, -172 - g * 0.5, om + 120, -165, om + 40); q.quadraticCurveTo(-162, om, -118, om); q.lineTo(118, om); q.quadraticCurveTo(162, om, 165, om + 40); q.bezierCurveTo(172 + g * 0.5, om + 120, 158 + g, kal - 60, 150, kal + 20); q.closePath(); };
  sekil(rr(-36, om - 62, 72, 80, 14), K.ten);
  sekil(govde, K.ust);
  q.save(); q.beginPath(); govde(); q.clip();
  if (p.kipir) {   // gömleğin içinde kıpırdayan yılan
    const k = p.kipir, kx = Math.sin(T * 7) * 22 * k, ky = om + 190 + Math.cos(T * 5) * 30 * k;
    sekil(el(kx, ky, 46, 30, Math.sin(T * 6) * 0.6), K.ust, 6); sekil(el(-kx * 0.7, ky + 80, 40, 26, -0.5 + Math.sin(T * 8) * 0.4), K.ust, 6);
  }
  q.fillStyle = 'rgba(0,0,0,0.06)'; q.fillRect(-48, om - 10, 96, 800);
  for (let i = 0; i < 4; i++) { q.fillStyle = '#c8bca4'; q.beginPath(); q.arc(0, om + 120 + i * 75, 7, 0, TAU); q.fill(); }
  if (K.yelek) {
    q.fillStyle = K.yelek; q.fillRect(-260, om - 20, 205, 900); q.fillRect(55, om - 20, 205, 900);
    q.fillStyle = 'rgba(255,255,255,0.12)'; q.fillRect(-150, om + 60, 60, 16); q.fillRect(90, om + 60, 60, 16);
    q.strokeStyle = 'rgba(255,230,190,0.35)'; q.lineWidth = 4; q.setLineDash([12, 10]); q.strokeRect(-140, om + 180, 70, 60); q.strokeRect(70, om + 180, 70, 60); q.setLineDash([]);
    cizgi([-55, om + 4, -55, kal + 40], 7); cizgi([55, om + 4, 55, kal + 40], 7);
  }
  q.fillStyle = 'rgba(0,0,0,0.08)'; q.fillRect(60, om - 10, 200, 700);
  q.restore();
  q.beginPath(); govde(); q.lineWidth = 8; q.strokeStyle = CIZ; q.lineJoin = 'round'; q.stroke();
  // gömlek yakası
  sekil(() => { q.moveTo(-4, om + 10); q.lineTo(-48, om - 6); q.lineTo(-42, om + 46); q.closePath(); }, K.ust, 6);
  sekil(() => { q.moveTo(4, om + 10); q.lineTo(48, om - 6); q.lineTo(42, om + 46); q.closePath(); }, K.ust, 6);
  if (p.gogus) { q.save(); p.gogus(om, kal); q.restore(); }
  // baş
  const hy = om - 180;
  const basCiz = () => { q.save(); q.translate(0, hy + 120); q.rotate(p.basEgim); q.translate(0, -120); basParca(p, K, R); q.restore(); };
  if (!p.kolOnde) basCiz();
  kolCiz(K, true, p.kolR, -148, om + 38, p.elR, dy - bob);
  kolCiz(K, false, p.kolL, 148, om + 38, p.elL, dy - bob);
  if (p.kolOnde) basCiz();
  if (p.ust) { q.save(); p.ust(om, kal); q.restore(); }
  q.restore();
  q.restore();
  if (p.ikon) { const [bx, by, br] = basKonum(p); for (const ik of [].concat(p.ikon)) ikon(ik, bx, by, br, p); }
}
function basParca(p, K, R) {
  const f = IFADE[p.ifade] || IFADE.normal;
  for (const sx of [-1, 1]) sekil(el(sx * R * 0.97, 8, 30, 36), K.ten, 7);
  sekil(el(0, 0, R * 0.96, R), K.ten);
  q.save(); q.beginPath(); q.ellipse(0, 0, R * 0.96, R, 0, 0, TAU); q.clip();
  if (K.sakal) { q.fillStyle = `rgba(45,28,20,${K.sakal * 0.55})`; q.beginPath(); q.ellipse(0, R * 0.62, R * 0.92, R * 0.6, 0, 0, TAU); q.fill(); }
  if (p.kizar) { q.fillStyle = `rgba(230,40,40,${0.5 * p.kizar})`; q.fillRect(-R, -R, 2 * R, 2 * R); }
  if (p.solgun) { q.fillStyle = `rgba(120,200,160,${0.55 * p.solgun})`; q.fillRect(-R, -R, 2 * R, 2 * R); }
  if (p.mavi) { q.fillStyle = `rgba(120,170,240,${0.5 * p.mavi})`; q.fillRect(-R, -R, 2 * R, 2 * R); }
  q.fillStyle = 'rgba(240,110,110,0.25)'; q.beginPath(); q.ellipse(-R * 0.58, R * 0.28, 26, 14, 0, 0, TAU); q.ellipse(R * 0.58, R * 0.28, 26, 14, 0, 0, TAU); q.fill();
  q.restore();
  // favori + kasket
  if (K.sacTip === 'kasket') {
    for (const sx of [-1, 1]) sekil(() => { q.moveTo(sx * R * 0.95, -R * 0.45); q.lineTo(sx * R * 0.97, R * 0.08); q.lineTo(sx * R * 0.82, -R * 0.08); q.lineTo(sx * R * 0.8, -R * 0.45); q.closePath(); }, K.sac, 6);
    const kr = K.kasket, tepe = () => { q.moveTo(-R * 1.05, -R * 0.5); q.bezierCurveTo(-R * 1.16, -R * 1.36, R * 1.14, -R * 1.42, R * 1.07, -R * 0.5); q.quadraticCurveTo(0, -R * 0.7, -R * 1.05, -R * 0.5); q.closePath(); };
    sekil(tepe, kr);
    q.save(); q.beginPath(); tepe(); q.clip(); q.strokeStyle = 'rgba(0,0,0,0.14)'; q.lineWidth = 4;
    for (let i = -8; i < 9; i++) { q.beginPath(); q.moveTo(i * 30, -R * 1.5); q.lineTo(i * 30 + 60, -R * 0.4); q.stroke(); }
    q.fillStyle = 'rgba(255,255,255,0.12)'; q.beginPath(); q.ellipse(-R * 0.35, -R * 1.05, R * 0.4, R * 0.12, -0.25, 0, TAU); q.fill(); q.restore();
    sekil(() => { q.moveTo(-R * 1.0, -R * 0.52); q.quadraticCurveTo(0, -R * 0.78, R * 1.0, -R * 0.52); q.quadraticCurveTo(R * 0.94, -R * 0.36, 0, -R * 0.42); q.quadraticCurveTo(-R * 0.94, -R * 0.36, -R * 1.0, -R * 0.52); q.closePath(); }, renkKar(kr, '#000000', 0.28));
    sekil(el(0, -R * 1.07, 14, 9), renkKar(kr, '#000000', 0.3), 5);
    if (p.karli) { q.fillStyle = '#fbfdff'; q.beginPath(); q.ellipse(-R * 0.2, -R * 1.12, R * 0.5, R * 0.12, -0.1, PI, TAU); q.fill(); }
  }
  // kaşlar
  const kasY = -R * (0.33 + f.ky);
  for (const sx of [-1, 1]) {
    let a = f.ka; if (f.tek && sx === 1) a = -0.25;
    const yy = kasY - (f.tek && sx === 1 ? R * 0.1 : 0);
    q.save(); q.translate(sx * R * 0.37, yy); q.rotate(sx * a); cizgi([-R * 0.19, 0, R * 0.19, 0], 16, '#1e1410'); q.restore();
  }
  // gözler
  const gy = -R * 0.04, bx = p.bak[0] * 10, by = p.bak[1] * 8;
  const goz = (kirpiyor() && f.goz === 'acik' && !p.goz) ? 'kirp' : (p.goz || f.goz);
  for (const sx of [-1, 1]) {
    const gx = sx * R * 0.36;
    if (goz === 'kapali') { q.beginPath(); q.arc(gx, gy + 6, 22, 1.15 * PI, 1.85 * PI); q.lineWidth = 9; q.strokeStyle = CIZ; q.stroke(); continue; }
    if (goz === 'kirp') { cizgi([gx - 22, gy + 4, gx + 22, gy + 4], 9); continue; }
    if (goz === 'sikili') { cizgi([gx - sx * 20, gy - 14, gx + sx * 16, gy, gx - sx * 20, gy + 14], 9); continue; }
    if (goz === 'spiral') { q.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.45 + T * 8 * sx, r = 2 + i * 0.62; q.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r); } q.lineWidth = 6; q.strokeStyle = CIZ; q.stroke(); continue; }
    const r = goz === 'buyuk' ? 38 : 30;
    sekil(el(gx, gy, r * 0.92, r), '#fff', 7);
    q.fillStyle = CIZ; q.beginPath(); q.arc(gx + bx, gy + by + (goz === 'yari' ? 6 : 0), goz === 'buyuk' ? 10 : 13, 0, TAU); q.fill();
    q.fillStyle = '#fff'; q.beginPath(); q.arc(gx + bx + 4, gy + by - 4, 3.5, 0, TAU); q.fill();
    if (goz === 'yari') { q.save(); q.beginPath(); q.ellipse(gx, gy, r * 0.92 + 4, r + 4, 0, 0, TAU); q.clip(); q.fillStyle = K.ten; q.fillRect(gx - r - 4, gy - r - 4, 2 * r + 8, r + 2); q.restore(); cizgi([gx - r * 0.95, gy - 2, gx + r * 0.95, gy - 2], 8); }
  }
  if (p.gozyasi) for (const sx of [-1, 1]) { const gg = (T * 1.3 + (sx > 0 ? 0.5 : 0)) % 1; q.globalAlpha = 1 - gg; sekil(el(sx * R * 0.36, gy + 30 + gg * 70, 8, 12), '#6ac8ff', 0); q.globalAlpha = 1; }
  // burun
  sekil(el(0, R * 0.2, R * 0.15, R * 0.13), '#dc9a72', 7);
  // ağız
  const my = R * 0.6, a = p.agiz;
  q.lineCap = 'round';
  if (a > 0.06) {
    const rx = R * (0.16 + 0.07 * a), ry = R * (0.05 + 0.2 * a);
    sekil(el(0, my, rx, ry), '#7a1e22', 7);
    q.save(); q.beginPath(); q.ellipse(0, my, rx, ry, 0, 0, TAU); q.clip(); q.fillStyle = '#e8707a'; q.beginPath(); q.ellipse(0, my + ry * 0.8, rx * 0.7, ry * 0.55, 0, 0, TAU); q.fill(); if (a > 0.45) { q.fillStyle = '#fff'; q.fillRect(-rx, my - ry, 2 * rx, ry * 0.32); } q.restore();
  } else if (f.agiz === 'gulus') { sekil(() => { q.moveTo(-R * 0.3, my - 10); q.quadraticCurveTo(0, my + R * 0.32, R * 0.3, my - 10); q.closePath(); }, '#7a1e22', 7); q.save(); q.beginPath(); q.moveTo(-R * 0.3, my - 10); q.quadraticCurveTo(0, my + R * 0.32, R * 0.3, my - 10); q.clip(); q.fillStyle = '#fff'; q.fillRect(-R * 0.3, my - 12, R * 0.6, 14); q.restore(); }
  else if (f.agiz === 'o') sekil(el(0, my + 4, R * 0.11, R * 0.14), '#7a1e22', 7);
  else if (f.agiz === 'titrek') { const pts = []; for (let i = 0; i <= 6; i++) pts.push(-R * 0.24 + i * R * 0.08, my + (i % 2 ? -8 : 8) + Math.sin(T * 40 + i) * 3); cizgi(pts, 7); }
  else if (f.agiz === 'duz') cizgi([-R * 0.18, my + 2, R * 0.18, my + 2], 8);
  else if (f.agiz === 'yan') cizgi([-R * 0.08, my + 4, R * 0.24, my - 6], 8);
  else if (f.agiz === 'uzgun') { q.beginPath(); q.arc(0, my + R * 0.22, R * 0.2, 1.2 * PI, 1.8 * PI); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke(); }
  else { q.beginPath(); q.arc(0, my - R * 0.12, R * 0.17, 0.25 * PI, 0.75 * PI); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke(); }
  // bıyık
  if (K.biyik) for (const sx of [-1, 1]) sekil(el(sx * R * 0.2, R * 0.4, R * 0.24, R * 0.1, sx * 0.3), K.sac, 6);
  // yara bandı
  if (p.bandaj) { q.save(); q.translate(R * 0.55, -R * 0.12); for (const r of [0.7, -0.7]) { q.save(); q.rotate(r); sekil(rr(-34, -11, 68, 22, 8), '#f6dcb4', 5); q.restore(); } q.restore(); }
  if (p.ter) for (let i = 0; i < 2; i++) { const gg = (T * 0.9 + i * 0.5) % 1; q.globalAlpha = Math.min(1, (1 - gg) * 2) * p.ter; damla((i ? -1 : 1) * R * 0.95, -R * 0.4 + gg * 70, 20); q.globalAlpha = 1; }
}

// ---------- ikonlar ----------
function nota(x, y, s) { q.save(); q.translate(x, y); q.scale(s, s); q.rotate(-0.2); sekil(el(0, 0, 20, 15, -0.4), CIZ, 0); cizgi([17, -6, 17, -70], 7); cizgi([17, -70, 40, -52], 7); q.restore(); }
function ikon(tip, bx, by, br) {
  const [ad, t0 = 0] = Array.isArray(tip) ? tip : [tip, 0];
  const u = T - t0; if (u < 0) return;
  const g = geri(u / 0.3), ust = by - br * 1.6;
  q.save();
  if (ad === '!') { q.translate(bx + br * 0.95, ust + Math.sin(T * 14) * 6); q.scale(g, g); q.rotate(0.15); sekil(rr(-20, -95, 40, 120, 18), '#e8282e', 8); sekil(el(0, 60, 22, 22), '#e8282e', 8); }
  else if (ad === '?') { q.translate(bx + br * 0.95, ust); q.scale(g, g); q.rotate(0.12 + Math.sin(T * 4) * 0.08); yazi('?', 0, 0, { px: 170, renk: '#ffd23a', cizgi: 16 }); }
  else if (ad === '?!') { q.translate(bx + br * 0.6, ust - 10); q.scale(g, g); yazi('?!', 0, 0, { px: 160, renk: '#ff4a3a', cizgi: 16 }); }
  else if (ad === 'kizgin') { q.translate(bx + br * 0.85, by - br * 0.95); const k = g * (1 + 0.12 * Math.sin(T * 12)); q.scale(k, k); q.strokeStyle = '#e8282e'; q.lineWidth = 14; q.lineCap = 'round'; for (let i = 0; i < 4; i++) { q.save(); q.rotate(i * PI / 2); q.beginPath(); q.moveTo(14, -40); q.quadraticCurveTo(14, -14, 40, -14); q.stroke(); q.restore(); } }
  else if (ad === 'kalp') { for (let i = 0; i < 3; i++) { const v = (u * 0.7 + i / 3) % 1; q.globalAlpha = 1 - v; kalp(bx + (i - 1) * 90 + Math.sin(v * 9 + i) * 20, ust - v * 160, 26); } q.globalAlpha = 1; }
  else if (ad === 'nota') { for (let i = 0; i < 3; i++) { const v = (u * 0.5 + i / 3) % 1; q.globalAlpha = Math.min(1, (1 - v) * 2.5); nota(bx + br * 0.9 + v * 130 + Math.sin(v * 8 + i) * 20, by + br * 0.2 - v * 240, 1 + i * 0.15); } q.globalAlpha = 1; }
  q.restore();
}
function sesYazi(m, x, y, o = {}) { const g = geri((T - (o.t0 || 0)) / 0.25); if (g <= 0) return; yazi(m, x, y, { px: o.px || 110, renk: o.renk || '#ffd23a', cizgi: 16, rot: o.rot ?? -0.12, s: g }); }
function konusmaBalonu(m, x, y, kx, ky, o = {}) {
  const g = geri((T - (o.t0 || 0)) / 0.25); if (g <= 0) return;
  q.save(); q.translate(x, y); q.scale(g, g); q.font = `900 ${o.px || 54}px Nunito`; const w = q.measureText(m).width + 70, h = (o.px || 54) + 50;
  sekil(() => { q.roundRect(-w / 2, -h / 2, w, h, h / 2); q.moveTo(-20, h / 2 - 4); q.lineTo(kx - x, ky - y); q.lineTo(20, h / 2 - 4); }, '#fff', 8);
  q.fillStyle = '#fff'; q.fillRect(-18, h / 2 - 12, 36, 14);
  yazi(m, 0, 2, { px: o.px || 54, renk: CIZ, cizgi: 0 }); q.restore();
}
function sopa(sag, hx, hy) { cizgi([0, -70, 12, -hy - 6], 28); cizgi([0, -70, 12, -hy - 6], 16, '#8a6444'); }

// ---------- YILAN ----------
const YR = { gov: '#62b04a', koyu: '#3b8a30', acik: '#b4e47e', karin: '#f2e48e', buz: '#a9dcee', buzK: '#6fb2cc' };
function ornekle(pts, ara) {
  const out = [pts[0].slice()]; let kalan = ara;
  for (let i = 1; i < pts.length; i++) {
    let [ax, ay] = pts[i - 1]; const [bx, by] = pts[i]; let d = Math.hypot(bx - ax, by - ay);
    while (d >= kalan && d > 0) { const t = kalan / d; ax = lerp(ax, bx, t); ay = lerp(ay, by, t); out.push([ax, ay]); d -= kalan; kalan = ara; }
    kalan -= d;
  }
  const son = pts[pts.length - 1]; if (Math.hypot(son[0] - out[out.length - 1][0], son[1] - out[out.length - 1][1]) > ara * 0.3) out.push(son.slice());
  return out;
}
// gövde: noktalar baştan kuyruğa. koyu kenar bir adım önde, renk bir adım geride, desen beş adım geride çizilir
function yilanGovde(ham, w0, o = {}) {
  const pts = ornekle(ham, Math.max(5, w0 / 4)), n = pts.length; if (n < 2) return pts;
  const d = o.donuk || 0, gR = renkKar(YR.gov, YR.buz, d), kR = renkKar(YR.koyu, YR.buzK, d), aR = renkKar(YR.acik, '#f4fcff', d);
  const wf = (i) => { if (o.sabit) return w0; const f = i / (n - 1); return w0 * (f < 0.1 ? lerp(0.85, 1, f / 0.1) : lerp(1, 0.14, Math.pow((f - 0.1) / 0.9, 1.25))); };
  const sira = []; for (let i = 0; i < n; i++) sira.push(o.kuyruktan ? n - 1 - i : i);
  q.lineCap = 'round'; q.lineJoin = 'round';
  const seg = (i, j, lw, c) => { q.beginPath(); q.moveTo(pts[i][0], pts[i][1]); q.lineTo(pts[j][0], pts[j][1]); q.lineWidth = lw; q.strokeStyle = c; q.stroke(); };
  const desen = (i) => {
    if (i < 2 || i > n - 3) return;
    const a = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]), w = wf(i);
    q.save(); q.translate(pts[i][0], pts[i][1]); q.rotate(a);
    const ust = Math.cos(a) < 0 ? 1 : -1;
    q.fillStyle = aR; q.globalAlpha = 0.6; q.fillRect(-w * 0.16, ust * w * 0.3 - w * 0.06, w * 0.32, w * 0.12); q.globalAlpha = 1;
    if (i % 4 === 0) { q.fillStyle = kR; q.beginPath(); q.moveTo(-w * 0.3, 0); q.lineTo(0, -w * 0.25); q.lineTo(w * 0.3, 0); q.lineTo(0, w * 0.25); q.closePath(); q.fill(); }
    q.restore();
  };
  for (let s = 1; s <= n + 5; s++) {
    if (s < n) seg(sira[s - 1], sira[s], wf(Math.max(sira[s - 1], sira[s])) + 15, CIZ);
    if (s >= 2 && s <= n) seg(sira[s - 2], sira[s - 1], wf(Math.max(sira[s - 2], sira[s - 1])), gR);
    const k = s - 6; if (k >= 0 && k < n) desen(sira[k]);
  }
  if (d > 0.3) {   // buz sarkıtları
    q.globalAlpha = kis((d - 0.3) / 0.4);
    for (let i = 3; i < n - 3; i += 7) { const w = wf(i), [x, y] = pts[i]; sekil(() => { q.moveTo(x - w * 0.2, y + w * 0.35); q.lineTo(x + w * 0.2, y + w * 0.35); q.lineTo(x + 3, y + w * 0.35 + w * (0.5 + (i % 3) * 0.2)); q.closePath(); }, '#eafaff', 4); }
    q.fillStyle = '#ffffff'; for (let i = 2; i < n - 2; i += 5) { const w = wf(i), [x, y] = pts[i]; q.beginPath(); q.arc(x + 4, y - w * 0.18, w * 0.09, 0, TAU); q.fill(); }
    q.globalAlpha = 1;
  }
  return pts;
}
function yilanGoz(x, y, r, tip, bak, gR, d) {
  if (tip === 'kapali') { q.beginPath(); q.arc(x, y - r * 0.35, r * 0.85, 0.15 * PI, 0.85 * PI); q.lineWidth = 8; q.strokeStyle = CIZ; q.lineCap = 'round'; q.stroke(); if (d > 0.4) { cizgi([x - r * 0.6, y + r * 0.2, x - r * 0.9, y + r * 0.5], 4, '#eafaff'); } return; }
  const buyuk = tip === 'buyuk', rr2 = buyuk ? r * 1.18 : r;
  sekil(el(x, y, rr2, rr2), (tip === 'sinsi' || tip === 'kizgin') ? '#f2e050' : '#fff', 7);
  const [bx, by] = bak || [0, 0];
  q.fillStyle = CIZ;
  if (tip === 'sinsi' || tip === 'kizgin') { q.beginPath(); q.ellipse(x + bx * r * 0.25, y + by * r * 0.15, r * 0.16, r * 0.7, 0, 0, TAU); q.fill(); }
  else { q.beginPath(); q.arc(x + bx * r * 0.3, y + by * r * 0.25, buyuk ? r * 0.36 : r * 0.5, 0, TAU); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(x + bx * r * 0.3 + r * 0.18, y + by * r * 0.25 - r * 0.18, r * 0.15, 0, TAU); q.fill(); }
  if (tip === 'sinsi' || tip === 'kizgin') {   // göz kapağı
    q.save(); q.beginPath(); q.ellipse(x, y, rr2 + 4, rr2 + 4, 0, 0, TAU); q.clip();
    q.fillStyle = gR; q.beginPath(); if (tip === 'kizgin') { q.moveTo(x - r * 1.3, y - r * 1.3); q.lineTo(x + r * 1.3, y - r * 1.3); q.lineTo(x + r * 1.3, y - r * 0.05); q.lineTo(x - r * 1.3, y - r * 0.6); } else q.rect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 1.0);
    q.fill(); q.restore();
    if (tip === 'kizgin') cizgi([x - r * 1.0, y - r * 0.55, x + r * 1.0, y - r * 0.08], 7); else cizgi([x - r * 0.98, y - r * 0.3, x + r * 0.98, y - r * 0.3], 7);
  }
}
function dil(x0, y0, ang, len, w) {
  const f = Math.sin(T * 42) * w * 0.07, c = Math.cos(ang), s = Math.sin(ang), P = (a, b) => [x0 + c * a - s * b, y0 + s * a + c * b];
  const [x1, y1] = P(len, f), [x2, y2] = P(len + w * 0.32, -w * 0.2 + f), [x3, y3] = P(len + w * 0.32, w * 0.2 + f);
  for (const [lw, cr] of [[15, CIZ], [8, '#e8303a']]) { q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.lineTo(x2, y2); q.moveTo(x1, y1); q.lineTo(x3, y3); q.lineWidth = lw; q.strokeStyle = cr; q.lineCap = 'round'; q.lineJoin = 'round'; q.stroke(); }
}
// yan baş: ang = burnun yönü
function yilanBas(x, y, ang, w, o = {}) {
  const d = o.donuk || 0, gR = renkKar(YR.gov, YR.buz, d), kR = renkKar(YR.koyu, YR.buzK, d), bR = renkKar(YR.karin, '#e8f6ff', d);
  q.save(); q.translate(x, y);
  if (o.karsi) { yilanBasOn(w, o, gR, kR, bR, d); q.restore(); return; }
  q.rotate(ang); if (Math.cos(ang) < 0) q.scale(1, -1);
  const L = w * 1.3, a = kis(o.agiz || 0);
  if (o.dil > 0) dil(L * 0.92, w * 0.12, 0, o.dil * w * 0.9, w);
  // alt çene
  q.save(); q.translate(-L * 0.35, w * 0.1); q.rotate(a * 0.55); q.translate(L * 0.35, -w * 0.1);
  sekil(el(L * 0.22, w * 0.22, L * 0.74, w * 0.3), bR, 8);
  q.restore();
  if (a > 0.05) sekil(() => { q.moveTo(-L * 0.25, w * 0.12); q.lineTo(L * 1.0, -w * 0.05 - a * w * 0.25); q.lineTo(L * 0.92, w * 0.3 + a * w * 0.6); q.closePath(); }, '#7a1e22', 0);
  // üst çene + kafa
  q.save(); q.translate(-L * 0.35, 0); q.rotate(-a * 0.35); q.translate(L * 0.35, 0);
  if (o.dis && a > 0.15) for (const dx of [0.52, 0.8]) sekil(() => { q.moveTo(L * dx - 10, w * 0.3); q.lineTo(L * dx + 10, w * 0.3); q.lineTo(L * dx + 2, w * 0.3 + w * 0.42); q.closePath(); }, '#fff', 4);
  sekil(el(0, -w * 0.05, L, w * 0.52), gR, 9);
  q.save(); q.beginPath(); q.ellipse(0, -w * 0.05, L, w * 0.52, 0, 0, TAU); q.clip();
  q.fillStyle = kR; for (const [dx, dy, r] of [[-0.55, -0.35, 0.22], [-0.15, -0.5, 0.18], [0.25, -0.45, 0.14]]) { q.beginPath(); q.ellipse(L * dx, w * dy, w * r, w * r * 0.7, 0, 0, TAU); q.fill(); }
  q.fillStyle = 'rgba(255,255,255,0.18)'; q.beginPath(); q.ellipse(-L * 0.1, -w * 0.3, L * 0.6, w * 0.1, 0, 0, TAU); q.fill();
  q.restore();
  q.fillStyle = CIZ; q.beginPath(); q.ellipse(L * 0.86, -w * 0.18, w * 0.06, w * 0.04, 0.3, 0, TAU); q.fill();
  if (a <= 0.05) { q.beginPath(); q.moveTo(L * 0.1, w * 0.2); q.quadraticCurveTo(L * 0.6, w * 0.32, L * 0.95, w * 0.12); q.lineWidth = 7; q.strokeStyle = CIZ; q.lineCap = 'round'; q.stroke(); }
  q.fillStyle = 'rgba(240,110,110,0.35)'; q.beginPath(); q.ellipse(L * 0.25, w * 0.12, w * 0.16, w * 0.08, 0, 0, TAU); q.fill();
  // gözler (üstte)
  yilanGoz(L * 0.38, -w * 0.5, w * 0.26, o.goz || 'acik', o.bak, gR, d);
  yilanGoz(-L * 0.02, -w * 0.52, w * 0.3, o.goz || 'acik', o.bak, gR, d);
  q.restore();
  q.restore();
}
// karşıdan baş (konuşan, yakadan bakan)
function yilanBasOn(w, o, gR, kR, bR, d) {
  q.rotate(o.egim || 0);
  const a = kis(o.agiz || 0);
  if (o.dil > 0 && a < 0.3) dil(0, w * 0.55, PI / 2, o.dil * w * 0.7, w);
  sekil(el(0, 0, w * 1.18, w * 0.9), gR, 9);
  q.save(); q.beginPath(); q.ellipse(0, 0, w * 1.18, w * 0.9, 0, 0, TAU); q.clip();
  q.fillStyle = bR; q.beginPath(); q.ellipse(0, w * 0.82, w * 0.85, w * 0.45, 0, 0, TAU); q.fill();
  q.fillStyle = kR; for (const [dx, dy, r] of [[-0.55, -0.62, 0.17], [0, -0.78, 0.2], [0.55, -0.62, 0.17]]) { q.beginPath(); q.ellipse(dx * w, dy * w, r * w, r * w * 0.7, 0, 0, TAU); q.fill(); }
  q.fillStyle = 'rgba(255,255,255,0.18)'; q.beginPath(); q.ellipse(-w * 0.45, -w * 0.45, w * 0.35, w * 0.12, -0.4, 0, TAU); q.fill();
  q.restore();
  q.fillStyle = 'rgba(240,110,110,0.35)'; for (const sx of [-1, 1]) { q.beginPath(); q.ellipse(sx * w * 0.72, w * 0.25, w * 0.17, w * 0.09, 0, 0, TAU); q.fill(); }
  q.fillStyle = CIZ; for (const sx of [-1, 1]) { q.beginPath(); q.ellipse(sx * w * 0.15, w * 0.18, w * 0.05, w * 0.035, 0, 0, TAU); q.fill(); }
  const my = w * 0.5;
  if (a > 0.06) {
    const rx = w * (0.3 + 0.12 * a), ry = w * (0.06 + 0.28 * a);
    sekil(el(0, my, rx, ry), '#7a1e22', 7);
    q.save(); q.beginPath(); q.ellipse(0, my, rx, ry, 0, 0, TAU); q.clip();
    q.fillStyle = '#e8707a'; q.beginPath(); q.ellipse(0, my + ry * 0.85, rx * 0.6, ry * 0.5, 0, 0, TAU); q.fill();
    q.fillStyle = '#fff'; for (const sx of [-1, 1]) { q.beginPath(); q.moveTo(sx * rx * 0.5 - 8, my - ry - 2); q.lineTo(sx * rx * 0.5 + 8, my - ry - 2); q.lineTo(sx * rx * 0.5, my - ry + Math.min(ry * 0.9, w * 0.3)); q.closePath(); q.fill(); }
    q.restore();
  } else {
    q.beginPath(); q.moveTo(-w * 0.62, my - w * 0.12); q.quadraticCurveTo(-w * 0.1, my + w * 0.18, w * 0.62, my - w * 0.18); q.lineWidth = 8; q.strokeStyle = CIZ; q.lineCap = 'round'; q.stroke();
  }
  const gz = o.goz || 'acik';
  yilanGoz(-w * 0.46, -w * 0.25, w * 0.3, gz, o.bak, gR, d);
  yilanGoz(w * 0.46, -w * 0.25, w * 0.3, o.gozR || gz, o.bak, gR, d);
  if (o.kas) for (const sx of [-1, 1]) {
    const kalk = o.kas === 'kalk' && sx === 1 ? -w * 0.14 : 0;
    q.save(); q.translate(sx * w * 0.46, -w * 0.66 + kalk); q.rotate(o.kas === 'sinsi' ? sx * 0.3 : (o.kas === 'kalk' && sx === 1 ? -0.15 : sx * 0.15)); cizgi([-w * 0.22, 0, w * 0.22, 0], 10); q.restore();
  }
}
function yilan(ham, w, o = {}) {
  const pts = yilanGovde(ham, w, o);
  const [x0, y0] = ham[0], [x1, y1] = ham[1];
  yilanBas(x0, y0, o.ang ?? Math.atan2(y0 - y1, x0 - x1), w, o);
  return pts;
}
// biçimler (baştan kuyruğa)
function duzYol(x, y, ang, len, n = 12, dalga = 0, faz = 0) {
  const pts = [], c = Math.cos(ang), s = Math.sin(ang);
  for (let i = 0; i <= n; i++) { const t = i / n, l = t * len, off = Math.sin(t * TAU * 1.5 + faz) * dalga * Math.min(1, t * 3); pts.push([x - c * l - s * off, y - s * l + c * off]); }
  return pts;
}
function sarmal(cx, cy, r, hx, hy, o = {}) {   // yerde çöreklenmiş, boynu yukarıda; baş (hx,hy)
  const tur = o.tur || 2.1, N = 60, halka = [];
  for (let i = 0; i <= N; i++) { const t = i / N, a = t * tur * TAU + PI * 0.5, r2 = r * (1 - t * 0.42); halka.push([cx + Math.cos(a) * r2, cy + Math.sin(a) * r2 * 0.4 - t * r * 0.5]); }
  halka.reverse();
  const [tx, ty] = halka[0], boyun = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8, k = Math.sin(t * PI) * (o.kivir ?? 40); boyun.push([lerp(hx, tx, t) + k, lerp(hy, ty, t)]); }
  return boyun.concat(halka.slice(1));
}
// gömlek yakasından çıkan yılan (köylünün yerel koordinatında)
function yakadanYilan(om, o = {}) {
  const w = o.w || 58, bx = 4, by = om + 96;
  const hx = bx + (o.hx ?? 40), hy = by + (o.hy ?? -80);
  const mid = [lerp(bx, hx, 0.5) + (o.kivir ?? 34), lerp(by, hy, 0.55)];
  const govde = [[hx, hy + (o.karsi ? w * 0.4 : 0)], mid, [bx, by], [bx, by + 80]];
  yilanGovde(govde, w * 0.82, { donuk: o.donuk, kuyruktan: true, sabit: 1 });
  yilanBas(hx, hy, o.ang ?? Math.atan2(hy - mid[1], hx - mid[0]), w, o);
  // yılanın girdiği gömlek kenarı
  sekil(() => { q.moveTo(-50, by + 14); q.quadraticCurveTo(0, by + 40, 50, by + 14); q.lineTo(50, by + 120); q.lineTo(-50, by + 120); q.closePath(); }, KAR.KOYLU.ust, 0);
  q.beginPath(); q.moveTo(-50, by + 14); q.quadraticCurveTo(0, by + 40, 50, by + 14); q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke();
  cizgi([-55, by + 10, -55, by + 124], 7); cizgi([55, by + 10, 55, by + 124], 7);
  q.fillStyle = '#c8bca4'; q.beginPath(); q.arc(0, by + 70, 7, 0, TAU); q.fill();
  if (o.eri) for (let i = 0; i < 2; i++) { const gg = (T * 1.1 + i * 0.5) % 1; q.globalAlpha = 1 - gg; damla(hx + (i ? 30 : -26), hy + w * 0.6 + gg * 120, 10); q.globalAlpha = 1; }
}

// ---------- kış dünyası ----------
const KY = 1700, SB = 0.95, VX = 2150, YX = 2650;
let KAM = [540, 960, 1];
function gok() {
  const g = q.createLinearGradient(0, -1000, 0, 1450); g.addColorStop(0, '#7fa6cc'); g.addColorStop(0.6, '#c6d9e8'); g.addColorStop(1, '#eef3f6');
  q.fillStyle = g; q.fillRect(-2000, -1600, 7000, 3200);
  const px = (KAM[0] - 540) * 0.85;
  const gg = q.createRadialGradient(260 + px, 260, 10, 260 + px, 260, 300); gg.addColorStop(0, 'rgba(255,250,228,0.95)'); gg.addColorStop(0.25, 'rgba(255,250,228,0.4)'); gg.addColorStop(1, 'rgba(255,250,228,0)');
  q.fillStyle = gg; q.fillRect(px - 300, -300, 1200, 1200);
  for (let i = 0; i < 7; i++) { const bx = -1100 + i * 760 + px * 0.9 + T * 10, by = 120 + (i % 3) * 130; bulut(bx, by, 0.9 + (i % 2) * 0.45); }
}
function bulut(x, y, s) { q.fillStyle = 'rgba(255,255,255,0.88)'; q.beginPath(); for (const [dx, dy, r] of [[-110, 10, 70], [-30, -30, 95], [70, -10, 80], [140, 20, 55], [0, 30, 80]]) { q.moveTo(x + dx * s + r * s, y + dy * s); q.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } q.fill(); }
const TEPE = [[-1700, 1200], [-1300, 760], [-950, 990], [-560, 640], [-150, 1000], [250, 700], [620, 960], [1000, 600], [1400, 950], [1780, 690], [2180, 990], [2560, 650], [2960, 940], [3380, 700], [3800, 1000], [4220, 770], [4700, 1200]];
function daglar() {
  q.save(); q.translate((KAM[0] - 540) * 0.7, (KAM[1] - 1100) * 0.25);
  sekil(() => { q.moveTo(-1800, 1500); for (const [x, y] of TEPE) q.lineTo(x, y); q.lineTo(4800, 1500); q.closePath(); }, '#97afc8', 0);
  q.fillStyle = 'rgba(70,100,140,0.18)'; q.beginPath(); for (let i = 1; i < TEPE.length - 1; i++) { const [x, y] = TEPE[i], [x1, y1] = TEPE[i + 1]; if (y1 < y) continue; q.moveTo(x, y); q.lineTo(x1, y1); q.lineTo(x1, 1500); q.lineTo(x + (x1 - x) * 0.35, 1500); q.closePath(); } q.fill();
  q.fillStyle = '#f4f8fc';
  for (let i = 1; i < TEPE.length - 1; i++) {
    const [x, y] = TEPE[i]; if (y > 900) continue; const [x0, y0] = TEPE[i - 1], [x1, y1] = TEPE[i + 1], f = 0.3;
    q.beginPath(); q.moveTo(lerp(x, x0, f), lerp(y, y0, f)); q.lineTo(x, y); q.lineTo(lerp(x, x1, f), lerp(y, y1, f));
    q.lineTo(lerp(x, x1, f * 0.6), lerp(y, y1, f * 0.75) + 26); q.lineTo(x + 10, lerp(y, y1, f * 0.45) + 8); q.lineTo(lerp(x, x0, f * 0.55), lerp(y, y0, f * 0.8) + 30); q.closePath(); q.fill();
  }
  q.restore();
  // yakın tepeler + çamlar
  q.save(); q.translate((KAM[0] - 540) * 0.35, (KAM[1] - 1100) * 0.12);
  sekil(() => { q.moveTo(-1800, 1600); q.lineTo(-1800, 1250); for (let x = -1800; x <= 4800; x += 100) q.lineTo(x, 1230 + Math.sin(x * 0.0021) * 70 + Math.sin(x * 0.0057) * 30); q.lineTo(4800, 1600); q.closePath(); }, '#e6eff6', 0);
  for (let i = 0; i < 46; i++) { const x = -1700 + i * 140 + Math.sin(i * 7.7) * 50, y = 1290 + Math.sin(x * 0.0021) * 70 + Math.sin(i * 3.3) * 30 + 40; cam(x, y, 0.32 + (i % 3) * 0.06, '#5a7f78'); }
  q.restore();
}
function cam(x, y, s, renk = '#2f6e52') {
  q.save(); q.translate(x, y); q.scale(s, s);
  sekil(rr(-16, -60, 32, 70, 4), '#6a4a32', 6);
  for (let i = 0; i < 3; i++) {
    const yy = -50 - i * 100, w = 150 - i * 36;
    sekil(() => { q.moveTo(-w, yy); q.lineTo(0, yy - 180); q.lineTo(w, yy); q.closePath(); }, renk, 7);
    q.fillStyle = '#fbfdff'; q.beginPath(); q.moveTo(-w * 0.5, yy - 90); q.lineTo(0, yy - 184); q.lineTo(w * 0.5, yy - 90); q.quadraticCurveTo(w * 0.25, yy - 70, 0, yy - 92); q.quadraticCurveTo(-w * 0.25, yy - 70, -w * 0.5, yy - 90); q.fill();
    q.beginPath(); q.moveTo(-w - 4, yy + 2); q.quadraticCurveTo(-w * 0.5, yy - 26, 0, yy - 8); q.quadraticCurveTo(w * 0.5, yy - 26, w + 4, yy + 2); q.quadraticCurveTo(0, yy - 6, -w - 4, yy + 2); q.fill();
  }
  q.restore();
}
function ciplak(x, y, s, tohum = 1) {
  q.save(); q.translate(x, y); q.scale(s, s);
  const dal = (x0, y0, a, l, w, d) => {
    const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l;
    cizgi([x0, y0, x1, y1], w + 8); cizgi([x0, y0, x1, y1], w, '#7a5a40');
    if (w > 5) cizgi([x0, y0 - w * 0.32, x1, y1 - w * 0.32], Math.max(3, w * 0.36), '#ffffff');
    if (d > 0) { const k = Math.sin(tohum * 7 + d * 3 + x0 * 0.1) * 0.22; dal(x1, y1, a - 0.48 + k, l * 0.7, w * 0.62, d - 1); dal(x1, y1, a + 0.42 + k, l * 0.68, w * 0.6, d - 1); }
  };
  dal(0, 0, -PI / 2, 250, 36, 4);
  q.restore();
}
function duman(x, y, tohum) {
  for (let i = 0; i < 5; i++) { const v = (T * 0.32 + i / 5 + tohum) % 1; q.fillStyle = `rgba(236,240,246,${0.8 * (1 - v)})`; q.beginPath(); q.arc(x + Math.sin(v * 5 + tohum * 9) * 26 + v * 90, y - v * 300, 22 + v * 46, 0, TAU); q.fill(); }
}
function ev(x, y, w, h, o = {}) {
  const duvar = o.duvar || '#f3e8d4', cati = o.cati || '#a84e36';
  const bx = x + w * (o.baca ?? 0.72), tY = y - h, tepeY = y - h - (o.cY || 150);
  sekil(rr(bx - 28, tY - 150, 56, 150, 4), '#9c8e80'); sekil(rr(bx - 36, tY - 162, 72, 24, 4), '#8a7c70', 6);
  q.fillStyle = '#fbfdff'; q.beginPath(); q.ellipse(bx, tY - 164, 38, 12, 0, PI, TAU); q.fill();
  duman(bx, tY - 190, o.tohum || 0);
  // alınlık + duvar
  sekil(() => { q.moveTo(x, tY); q.lineTo(x + w / 2, tepeY + 20); q.lineTo(x + w, tY); q.closePath(); }, o.ahsap ? '#c89a6a' : duvar);
  sekil(el(x + w / 2, tY - (o.cY || 150) * 0.38, 26, 26), '#ffd86a', 6);
  sekil(rr(x, tY, w, h, 3), duvar);
  if (o.ahsap) { q.save(); q.beginPath(); q.rect(x, tY, w, h); q.clip(); for (let i = 1; i < 4; i++) cizgi([x + i * w / 4, tY, x + i * w / 4, y], 9, '#7a5236'); cizgi([x, tY + h * 0.45, x + w, tY + h * 0.45], 9, '#7a5236'); q.restore(); q.strokeStyle = CIZ; q.lineWidth = 8; q.strokeRect(x, tY, w, h); }
  sekil(rr(x - 6, y - 46, w + 12, 46, 4), '#b8aa98', 7);
  const pw = Math.min(84, w * 0.18);
  for (const fx of o.pencere || [0.2, 0.78]) {
    const px = x + w * fx - pw / 2, py = y - h * 0.72;
    sekil(rr(px - 24, py, 20, pw * 1.25, 3), o.kepenk || '#5a7a9a', 6); sekil(rr(px + pw + 4, py, 20, pw * 1.25, 3), o.kepenk || '#5a7a9a', 6);
    sekil(rr(px, py, pw, pw * 1.25, 4), '#ffd86a'); cizgi([px + pw / 2, py, px + pw / 2, py + pw * 1.25], 6); cizgi([px, py + pw * 0.62, px + pw, py + pw * 0.62], 6);
    q.fillStyle = '#fbfdff'; q.beginPath(); q.ellipse(px + pw / 2, py + pw * 1.25 + 6, pw * 0.75, 10, 0, PI, TAU); q.fill();
  }
  if (o.kapi !== false) { const kx = x + w * (o.kapiX ?? 0.5) - 46; sekil(rr(kx, y - 196, 92, 196, [44, 44, 0, 0]), '#7a4a2a'); cizgi([kx + 46, y - 180, kx + 46, y - 10], 5, 'rgba(0,0,0,0.3)'); sekil(el(kx + 72, y - 96, 7, 7), '#f0c040', 4); }
  // çatı kenarı + kar
  const L = [x - 54, tY + 30, x + w / 2, tepeY - 6, x + w + 54, tY + 30];
  cizgi(L, 60); cizgi(L, 44, cati);
  const K = [x - 60, tY + 8, x + w / 2, tepeY - 30, x + w + 60, tY + 8];
  cizgi(K, 46); cizgi(K, 32, '#fbfdff');
  q.fillStyle = '#fbfdff'; for (let i = 0; i < 7; i++) { const t = i / 6, xx = lerp(K[0], K[4], t), yy = lerp(K[1], K[3], 1 - Math.abs(t - 0.5) * 2) + 22; q.beginPath(); q.arc(xx, yy, 13, 0, PI); q.fill(); }
  for (const [ix, iy] of [[L[0] + 14, L[1] + 18], [L[4] - 14, L[5] + 18]]) for (let j = 0; j < 3; j++) sekil(() => { q.moveTo(ix - 8 + j * 14 * Math.sign(ix - x - w / 2), iy); q.lineTo(ix + 6 + j * 14 * Math.sign(ix - x - w / 2), iy); q.lineTo(ix + j * 14 * Math.sign(ix - x - w / 2), iy + 30 + j * 10); q.closePath(); }, '#e4f6ff', 3);
}
function cit(x0, x1, y) {
  for (const yy of [y - 64, y - 116]) { cizgi([x0, yy, x1, yy], 22); cizgi([x0, yy, x1, yy], 13, '#9a7250'); cizgi([x0, yy - 9, x1, yy - 9], 5, '#ffffff'); }
  for (let x = x0; x <= x1; x += 90) { sekil(rr(x - 13, y - 150, 26, 150, 5), '#8a6444', 6); q.fillStyle = '#fbfdff'; q.beginPath(); q.ellipse(x, y - 152, 17, 9, 0, PI, TAU); q.fill(); }
}
function tabela(x, y, m) {
  sekil(rr(x - 12, y - 300, 24, 300, 4), '#7a5a40', 7);
  q.save(); q.translate(x, y - 300); q.rotate(-0.03);
  q.font = '900 50px Nunito'; const w = q.measureText(m).width + 70;
  sekil(rr(-w / 2, -60, w, 110, 12), '#f4e6c4', 9); sekil(rr(-w / 2 + 12, -48, w - 24, 86, 8), null, 4);
  yazi(m, 0, -5, { px: 50, renk: '#7a3a22', cizgi: 0 });
  q.fillStyle = '#fbfdff'; q.beginPath(); q.ellipse(0, -62, w / 2, 14, 0, PI, TAU); q.fill();
  q.restore();
}
function kardan(x, y, s) {
  q.save(); q.translate(x, y); q.scale(s, s);
  cizgi([-80, -255, -200, -330, -230, -320], 14, '#6a4a32'); cizgi([80, -255, 200, -345], 14, '#6a4a32');
  sekil(el(0, -95, 120, 100), '#fbfdff'); sekil(el(0, -255, 88, 78), '#fbfdff'); sekil(el(0, -385, 64, 60), '#fbfdff');
  sekil(rr(-66, -335, 132, 32, 14), '#d83a3a', 7); sekil(rr(18, -322, 32, 92, 10), '#d83a3a', 7);
  q.fillStyle = CIZ; for (const sx of [-1, 1]) { q.beginPath(); q.arc(sx * 22, -398, 8, 0, TAU); q.fill(); }
  for (let i = 0; i < 5; i++) { q.beginPath(); q.arc(-26 + i * 13, -356 + Math.abs(i - 2) * -3, 4.5, 0, TAU); q.fill(); }
  for (let i = 0; i < 3; i++) { q.beginPath(); q.arc(0, -275 + i * 42, 8, 0, TAU); q.fill(); }
  sekil(() => { q.moveTo(0, -388); q.lineTo(74, -376); q.lineTo(0, -368); q.closePath(); }, '#f08a2a', 5);
  sekil(() => { q.moveTo(-52, -430); q.lineTo(52, -430); q.lineTo(42, -496); q.lineTo(-42, -496); q.closePath(); }, '#d84a3a', 7);
  q.restore();
}
function cesme(x, y) {
  sekil(rr(x - 130, y - 300, 260, 300, 8), '#cfc4b0');
  sekil(() => { q.moveTo(x - 80, y - 40); q.lineTo(x - 80, y - 180); q.arc(x, y - 180, 80, PI, 0); q.lineTo(x + 80, y - 40); q.closePath(); }, '#a89c88', 7);
  sekil(rr(x - 150, y - 322, 300, 34, 6), '#b8ac98', 7);
  q.fillStyle = '#fbfdff'; q.beginPath(); q.ellipse(x, y - 324, 152, 16, 0, PI, TAU); q.fill();
  sekil(rr(x - 10, y - 150, 20, 36, 4), '#c8a040', 5);
  sekil(() => { q.moveTo(x - 7, y - 114); q.lineTo(x + 7, y - 114); q.lineTo(x, y - 56); q.closePath(); }, '#d4f2fc', 4);
  sekil(rr(x - 110, y - 46, 220, 46, 8), '#9a8e7a', 7);
}
function minare(x, y, h) {
  sekil(rr(x - 34, y - h, 68, h, 4), '#f0ece4');
  sekil(rr(x - 54, y - h * 0.7, 108, 24, 6), '#d8d0c4', 7);
  q.fillStyle = '#fbfdff'; q.beginPath(); q.ellipse(x, y - h * 0.7 - 2, 54, 10, 0, PI, TAU); q.fill();
  sekil(() => { q.moveTo(x - 38, y - h); q.lineTo(x, y - h - 170); q.lineTo(x + 38, y - h); q.closePath(); }, '#7a8a9a');
  cizgi([x, y - h - 170, x, y - h - 210], 6);
  sekil(el(x, y - h - 222, 12, 12), '#e8c040', 5);
}
function kopek(x, y, s) {
  q.save(); q.translate(x, y); q.scale(s, s);
  const k = Math.sin(T * 14) * 0.5;
  cizgi([70, -70, 120, -120 + k * 30], 18); cizgi([70, -70, 120, -120 + k * 30], 9, '#c88a4a');
  sekil(el(20, -60, 90, 55), '#c88a4a'); sekil(el(-20, -18, 22, 26), '#c88a4a', 7); sekil(el(60, -18, 22, 26), '#c88a4a', 7);
  sekil(el(-70, -110, 55, 50), '#c88a4a'); sekil(el(-110, -95, 28, 22), '#e8c08a', 7);
  sekil(el(-36, -150, 20, 36, 0.4), '#8a5a2a', 6);
  q.fillStyle = CIZ; q.beginPath(); q.arc(-130, -100, 8, 0, TAU); q.arc(-75, -118, 7, 0, TAU); q.fill();
  q.restore();
}
function karYigini(x, y, w) {
  const b = 1800, L = x - w * 0.64, Rr = x + w * 0.64, n = 5;
  sekil(() => {
    q.moveTo(L, b); q.quadraticCurveTo(L + 30, y + 50, x - w * 0.42, y + 12);
    for (let i = 0; i < n; i++) { const a = x - w * 0.42 + i * (w * 0.84) / n; q.quadraticCurveTo(a + w * 0.084, y - 30 - (i % 2) * 22, a + w * 0.168, y + 6); }
    q.quadraticCurveTo(Rr - 30, y + 50, Rr, b); q.closePath();
  }, '#f7fbfe', 8);
  q.strokeStyle = 'rgba(140,180,220,0.4)'; q.lineWidth = 8; q.lineCap = 'round';
  for (let i = 0; i < 3; i++) { q.beginPath(); q.arc(x - w * 0.3 + i * w * 0.3, y + 120 + (i % 2) * 50, w * 0.1, 1.1 * PI, 1.9 * PI); q.stroke(); }
  q.fillStyle = 'rgba(150,185,220,0.25)'; q.beginPath(); q.ellipse(x + w * 0.2, b - 30, w * 0.5, 40, 0, 0, TAU); q.fill();
}
function yol() {
  // uzak kenar karı
  sekil(() => { q.moveTo(-2000, 1600); q.lineTo(-2000, 1500); for (let x = -2000; x <= 5000; x += 60) q.lineTo(x, 1496 + Math.sin(x * 0.013) * 10 + Math.sin(x * 0.041) * 6); q.lineTo(5000, 1600); q.closePath(); }, '#f4f8fb', 0);
  q.fillStyle = '#c7b296'; q.fillRect(-2000, 1560, 7000, 230);
  q.strokeStyle = 'rgba(120,96,70,0.4)'; q.lineWidth = 14; for (const yy of [1625, 1725]) { q.beginPath(); for (let x = -2000; x <= 5000; x += 80) q.lineTo(x, yy + Math.sin(x * 0.01) * 6); q.stroke(); }
  q.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 70; i++) { const x = -1900 + i * 100 + Math.sin(i * 5.1) * 40, y = 1580 + ((i * 37) % 190); q.beginPath(); q.ellipse(x, y, 30 + (i % 4) * 12, 7, 0, 0, TAU); q.fill(); }
  // kenar şeritleri
  sekil(() => { q.moveTo(-2000, 1560); for (let x = -2000; x <= 5000; x += 50) q.lineTo(x, 1562 + Math.sin(x * 0.05) * 5); q.lineTo(5000, 1540); q.lineTo(-2000, 1540); q.closePath(); }, '#f4f8fb', 0);
  cizgi([-2000, 1562, 5000, 1562], 5, 'rgba(120,140,170,0.35)');
  // yakın kar
  sekil(() => { q.moveTo(-2000, 2800); q.lineTo(-2000, 1790); for (let x = -2000; x <= 5000; x += 60) q.lineTo(x, 1786 - Math.abs(Math.sin(x * 0.007)) * 26 - Math.sin(x * 0.031) * 8); q.lineTo(5000, 2800); q.closePath(); }, '#f7fbfe', 0);
  q.strokeStyle = 'rgba(140,180,220,0.3)'; q.lineWidth = 7; for (let i = 0; i < 40; i++) { const x = -1900 + i * 180; q.beginPath(); q.arc(x, 1900 + (i % 3) * 120, 70, 1.15 * PI, 1.85 * PI); q.stroke(); }
}
function donukYilanYerde() { yilan(duzYol(600, 1546, PI + 0.03, 420, 14, 8), 44, { donuk: 1, goz: 'kapali' }); }
function dunya(o = {}) {
  gok(); daglar();
  // uzak çamlar ve ağaçlar (yol arkası)
  for (const [x, s] of [[-900, 0.9], [-560, 1.1], [-120, 0.85], [1640, 0.95], [3420, 1.05], [3720, 0.9]]) cam(x, 1500, s);
  for (const [x, s] of [[-330, 1.1], [180, 0.95], [1080, 1.05]]) ciplak(x, 1505, s, x);
  // köy
  minare(2250, 1470, 560);
  ev(1350, 1500, 420, 330, { tohum: 0.1 });
  cit(1800, 1880, 1520);
  ev(1910, 1500, 360, 300, { ahsap: 1, cati: '#8a4a30', tohum: 0.4, kepenk: '#6a8a5a' });
  ev(2380, 1500, 460, 360, { duvar: '#f6efe2', cati: '#b05a3a', tohum: 0.7, pencere: [0.17, 0.5, 0.83], kapiX: 0.33, kapi: true });
  cit(2860, 3040, 1520);
  cesme(3170, 1530);
  ev(3330, 1500, 400, 320, { duvar: '#e8dcc6', cati: '#9a4a34', tohum: 0.2 });
  kopek(2960, 1535, 0.7);
  tabela(1180, 1540, 'ÇAMLIK KÖYÜ');
  yol();
  if (o.donukYilan) donukYilanYerde();
  ustte(() => { kardan(1720, 1900, 0.85); ciplak(-650, 1960, 1.3, 3); cam(3980, 1960, 1.2); });
}

// ---------- gag'ler ----------
function ekranda(f) { UST.push(() => { q.setTransform(1, 0, 0, 1, 0, 0); f(); }); }
function termometre(x, y, deger, etiket, o = {}) {
  ekranda(() => {
    const g = geri((T - (o.t0 ?? -9)) / 0.3); if (g <= 0) return;
    q.translate(x, y); q.scale(g * (o.s || 1), g * (o.s || 1)); q.rotate(o.rot || -0.06);
    sekil(rr(-80, -250, 160, 400, 34), '#fffaf0', 9);
    const renk = renkKar('#3a8ae8', '#e8402e', deger);
    sekil(rr(-20, -210, 40, 290, 20), '#eef2f6', 7);
    const h = 30 + deger * 250 + Math.sin(T * 6) * 3; q.fillStyle = renk; q.fillRect(-11, 80 - h, 22, h);
    sekil(el(0, 92, 40, 40), renk, 8);
    for (let i = 0; i < 6; i++) cizgi([26, -190 + i * 48, 46, -190 + i * 48], 5);
    yazi(etiket, 0, 215, { px: 64, renk, cizgi: 12 });
    if (deger < 0.2) { q.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) yildiz(-55 + i * 50, -258, 16, 6); }
  });
}
function canBari(x, y, deger, o = {}) {
  ekranda(() => {
    const g = geri((T - (o.t0 ?? -9)) / 0.3); if (g <= 0) return;
    q.translate(x, y); q.scale(g, g);
    sekil(rr(-320, -70, 640, 140, 30), '#3a2a22', 9);
    kalp(-250, 4, 34, '#ff3a4a');
    const renk = deger > 0.5 ? '#5ac05a' : deger > 0.25 ? '#f0b030' : '#e8302e';
    q.fillStyle = '#5a463e'; q.fillRect(-195, -34, 470, 68);
    q.globalAlpha = deger < 0.25 ? 0.55 + 0.45 * Math.sin(T * 22) : 1; q.fillStyle = renk; q.fillRect(-195, -34, 470 * kis(deger), 68); q.globalAlpha = 1;
    q.strokeStyle = '#fff'; q.lineWidth = 5; q.strokeRect(-195, -34, 470, 68);
    yazi('CAN', 0, -108, { px: 60, renk: '#fff', cizgi: 12 });
  });
}
function patlama(x, y, r, renk, t0, m) {
  const g = geri((T - t0) / 0.2); if (g <= 0) return;
  q.save(); q.translate(x, y); q.scale(g, g); q.rotate(-0.1 + Math.sin(T * 30) * 0.02);
  sekil(() => { const n = 13; for (let i = 0; i < n * 2; i++) { const a = i * PI / n, r2 = i % 2 ? r * 0.6 : r * (0.92 + 0.14 * Math.sin(i * 3.7)); q.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); } q.closePath(); }, renk, 10);
  if (m) yazi(m, 0, 6, { px: r * 0.5, renk: '#fff', cizgi: 16 });
  q.restore();
}
function guvercin(x, y, s, kanat = 1) {
  q.save(); q.translate(x, y); q.scale(s, s);
  sekil(() => { q.moveTo(-80, 10); q.lineTo(-170, -14); q.lineTo(-160, 44); q.closePath(); }, '#dfe8f0', 7);
  sekil(el(0, 10, 105, 70, -0.1), '#f4f8fc', 8);
  q.save(); q.translate(-10, -6); q.rotate(-0.25 - Math.sin(T * 12) * 0.45 * kanat);
  sekil(() => { q.moveTo(0, 0); q.quadraticCurveTo(-50, -120, -140, -80); q.quadraticCurveTo(-80, -20, 0, 20); q.closePath(); }, '#dfe8f0', 7); q.restore();
  sekil(el(86, -46, 48, 44), '#f4f8fc', 8);
  sekil(() => { q.moveTo(126, -52); q.lineTo(166, -40); q.lineTo(126, -30); q.closePath(); }, '#f0a030', 6);
  q.fillStyle = CIZ; q.beginPath(); q.arc(102, -56, 8, 0, TAU); q.fill();
  q.fillStyle = 'rgba(240,120,140,0.5)'; q.beginPath(); q.ellipse(90, -28, 14, 8, 0, 0, TAU); q.fill();
  q.fillStyle = 'rgba(150,170,200,0.35)'; q.beginPath(); q.ellipse(60, -10, 30, 12, 0.4, 0, TAU); q.fill();
  cizgi([-14, 76, -14, 100], 7, '#f0a030'); cizgi([24, 74, 24, 98], 7, '#f0a030');
  q.restore();
}
function kanat(x, y, s, yon) {
  q.save(); q.translate(x, y); q.scale(s * yon, s); q.rotate(-0.3 - Math.sin(T * 9) * 0.25);
  sekil(() => { q.moveTo(0, 0); q.quadraticCurveTo(40, -110, 140, -100); q.quadraticCurveTo(120, -60, 130, -40); q.quadraticCurveTo(90, -30, 100, 0); q.quadraticCurveTo(50, 10, 0, 0); q.closePath(); }, '#ffffff', 6);
  q.restore();
}
function dusunce(x, y, w, h, kx, ky, ic, g = 1) {
  if (g <= 0) return;
  q.save(); q.translate(x, y); q.scale(g, g); q.translate(-x, -y);
  for (let i = 0; i < 3; i++) { const t = (i + 1) / 4; sekil(el(lerp(kx, x, t), lerp(ky, y + h / 2, t), 16 + i * 10, 14 + i * 9), '#fff', 7); }
  const bulutB = () => { const n = 12; for (let i = 0; i <= n; i++) { const a = i / n * TAU; const px = x + Math.cos(a) * w / 2, py = y + Math.sin(a) * h / 2; q.moveTo(px + 60, py); q.arc(px, py, 60, 0, TAU); } q.moveTo(x + w / 2, y); q.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); };
  q.beginPath(); bulutB(); q.lineWidth = 16; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = '#fff'; q.fill();
  q.save(); q.beginPath(); q.ellipse(x, y, w / 2 + 20, h / 2 + 20, 0, 0, TAU); q.clip(); ic(); q.restore();
  q.restore();
}
function parilti(x, y, r, t0 = 0) { const v = kis((T - t0) / 0.4); if (v <= 0) return; q.save(); q.translate(x, y); q.rotate(T * 2); const k = 1 - Math.abs(Math.sin(T * 6 + x)) * 0.3; q.scale(k, k); q.fillStyle = '#fff6a0'; q.strokeStyle = CIZ; q.lineWidth = 5; yildiz(0, 0, r, 4); q.stroke(); q.restore(); }
function koku(x0, y0, x1, y1) {
  for (let i = 0; i < 3; i++) {
    q.beginPath(); const n = 24;
    for (let j = 0; j <= n; j++) { const t = j / n, x = lerp(x0, x1, t), y = lerp(y0, y1, t) + (i - 1) * 22 + Math.sin(t * 12 - T * 9 + i) * 14 * Math.sin(t * PI); j ? q.lineTo(x, y) : q.moveTo(x, y); }
    q.lineWidth = 9; q.strokeStyle = 'rgba(150,200,90,0.75)'; q.setLineDash([26, 16]); q.lineDashOffset = -T * 120; q.stroke(); q.setLineDash([]);
  }
}

// ---------- kamera ----------
function kam(a, b, p, e = yum) { const t = e(p); KAM = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function kamUygula() {
  let [x, y, z] = KAM; if (POST.sars) { x += gur(T * 4, 1) * POST.sars * 30; y += gur(T * 4, 2) * POST.sars * 30; }
  q.setTransform(z, 0, 0, z, W / 2 - x * z, H / 2 - y * z);
}
const norm = (k) => k.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '');
function kz(kel, sira = 0) {
  let n = 0;
  for (const w of ZAMAN.kelime) if (w.a >= S.c.a - 0.05 && w.a < S.c.b && norm(w.k).startsWith(kel)) { if (n++ === sira) return w.a; }
  return S.c.a + S.d * 0.5;
}

// ---------- üst katman ----------
const UST = [];
const ustte = (f) => UST.push(f);
const _sar = (f) => (...a) => { UST.push(() => f(...a)); };
sesYazi = _sar(sesYazi); konusmaBalonu = _sar(konusmaBalonu); dusunce = _sar(dusunce); parilti = _sar(parilti); patlama = _sar(patlama);

// ========== ÇEKİMLER ==========
const CK = {};
const KOL = {
  yan: [[0.12, 0.08], [0.12, 0.08]],
  bel: [{ h: [-205, -410] }, { h: [205, -410] }],
  gogus: [{ h: [-60, -520] }, { h: [60, -520] }],
};
const koylu = (o = {}) => kisi('KOYLU', { s: SB, agiz: ag('KOYLU'), ...o });
const yuruX = (a, b, t0, t1) => lerp(a, b, kis((T - t0) / (t1 - t0)));
const sallan = (k = 1) => [[0.12 + Math.sin(T * 9) * 0.25 * k, 0.15], [0.12 - Math.sin(T * 9) * 0.25 * k, 0.15]];
const tutulan = (x, y, a = 0, d = 1, goz = 'kapali') => () => yilan(duzYol(x, y, a, 660, 14, 0), 46, { donuk: d, goz });

// 1 — "Köylü yolun kenarında"
CK.yol = (s) => {
  dunya({ donukYilan: 1 }); kam([240, 1060, 0.74], [400, 1080, 0.8], s.p);
  const x = yuruX(-240, 360, s.c.a, s.c.b + 0.3);
  koylu({ x, y: KY, yuru: T * 9, kolR: { h: [-215, -430 + Math.sin(T * 9) * 20] }, elR: sopa, kolL: sallan()[1], bak: [1, 0], ifade: 'mutlu', karli: 1 });
};
// 2 — "donmuş bir yılan görmüş."
CK.yilangor = (s) => {
  dunya({ donukYilan: 1 }); kam([400, 1080, 0.8], [600, 1240, 1.05], s.p);
  const tg = kz('yılan'), dur = s.c.a + 0.4, x = yuruX(360, 430, s.c.a, dur);
  koylu({ x, y: KY, yuru: T < dur ? T * 9 : null, kolR: { h: [-215, -430] }, elR: sopa, kolL: KOL.yan[1], bak: [1, 0.7], ifade: T > tg ? 'sasir' : 'normal', ikon: T > tg ? [['!', tg]] : null, basEgim: T > tg ? 0.1 : 0, karli: 1 });
  if (T > tg) { parilti(700, 1500, 22, tg); parilti(930, 1490, 18, tg + 0.2); }
};
// 3 — "Hayvan tıslamıyor bile." değnekle dürtme
CK.tislamiyor = (s) => {
  dunya({ donukYilan: 1 }); kam([800, 1470, 1.75], [800, 1460, 1.9], s.p);
  const tp = kz('tıslamıyor') - 0.25, pk = T > tp ? Math.max(0, Math.sin((T - tp) * 8)) : 0;
  ustte(() => { const ux = 640 + pk * 50, uy = 1500 + pk * 14; cizgi([300, 1150, ux, uy], 30); cizgi([300, 1150, ux, uy], 18, '#8a6444'); });
  if (T > tp) sesYazi('DÜRT!', 920, 1430, { t0: tp + 0.15, px: 60, renk: '#fff', rot: 0.12 });
  if (T > tp + 0.8) sesYazi('DÜRT!', 940, 1290, { t0: tp + 0.95, px: 60, renk: '#fff', rot: -0.1 });
  konusmaBalonu('. . .', 690, 1250, 610, 1505, { t0: kz('bile') - 0.1, px: 60 });
};
// 4 — "Hayvan donmuş, kaskatı kesilmiş." TOK TOK + termometre
CK.kaskati = (s) => {
  dunya({}); kam([540, 1140, 0.95], [540, 1120, 1.0], s.p);
  const tk = kz('kaskatı'), vurus = T > tk && T < tk + 1.0, v = vurus ? Math.max(0, Math.sin((T - tk) * 13)) : 0;
  koylu({ x: 540, y: KY, ifade: T > tk ? 'sasir' : 'supheli', bak: [0, 0.6], kolR: { h: [-260, -470] }, kolL: vurus ? { h: [70, -470 - 70 * v] } : { h: [260, -470] }, gogus: tutulan(340, -470) });
  if (T > tk + 0.05) sesYazi('TOK!', 300, 1120, { t0: tk + 0.05, rot: -0.2, px: 90, renk: '#fff' });
  if (T > tk + 0.5) sesYazi('TOK!', 790, 1100, { t0: tk + 0.5, rot: 0.15, px: 90, renk: '#fff' });
  termometre(190, 470, 0.03, '-15°C', { t0: kz('donmuş') });
};
// 5 — "'Yahu,' demiş"
CK.yahu = (s) => {
  dunya({}); kam([540, 1000, 1.4], [540, 990, 1.48], s.p);
  koylu({ x: 540, y: KY, ifade: 'uzgun', basEgim: Math.sin(T * 5) * 0.08, bak: [0, 0.8], kolR: { h: [-240, -500] }, kolL: { h: [240, -500] }, gogus: tutulan(330, -500, 0.02) });
};
// 6 — "yılan da olsa zavallı ya, ölüp gidecek burada." sarılır; düşüncede melek yılan
CK.zavalli = (s) => {
  dunya({}); kam([520, 1020, 1.05], [520, 1010, 1.1], s.p);
  const to = kz('ölüp');
  koylu({ x: 400, y: KY, ifade: 'uzgun', gozyasi: 1, bak: [0.4, 0.7], kolR: { h: [80, -545] }, kolL: { h: [-70, -515] }, gogus: () => yilan(duzYol(240, -535, 0.12, 480, 12, 0), 40, { donuk: 1, goz: 'kapali' }) });
  dusunce(770, 640, 400, 330, 600, 860, () => {
    const u = kis((T - to) / 2.2);
    q.save(); q.translate(770, 690 - u * 90);
    kanat(-30, -14, 0.8, -1); kanat(30, -14, 0.8, 1);
    yilan(duzYol(110, 0, 0, 280, 12, 20, T * 6), 42, { goz: 'kapali' });
    q.lineWidth = 10; q.strokeStyle = CIZ; q.beginPath(); q.ellipse(110, -58, 44, 12, 0, 0, TAU); q.stroke(); q.lineWidth = 6; q.strokeStyle = '#ffd23a'; q.stroke();
    q.restore();
  }, geri((T - to + 0.15) / 0.35));
};
// 7 — "Bunu,' demiş, 'koynuma sokayım,"
CK.koynuma = (s) => {
  dunya({}); kam([540, 1030, 1.2], [540, 1020, 1.28], s.p);
  const tk = kz('koynuma'), ac = yum((T - tk + 0.15) / 0.4);
  koylu({ x: 540, y: KY, ifade: 'mutlu', bak: [0.2, 0.8], kolR: ac > 0 ? { h: [-40, -590] } : { h: [-240, -480] }, kolL: { h: [300, -480] },
    gogus: (om) => { yilan(duzYol(90, -480, PI, 440, 12, 0), 44, { donuk: 1, goz: 'kapali' }); if (ac > 0) sekil(el(0, om + 62, 36 * ac, 22 * ac), '#4a3a30', 6); } });
};
// 8 — "gömleğimin içine koyayım," yılan içeri kayar, BRRR
CK.gomlek = (s) => {
  dunya({}); kam([540, 1000, 1.45], [540, 990, 1.52], s.p);
  const t0 = s.c.a, gir = yum((T - t0) / 0.6), tb = t0 + 0.75, ici = T > t0 + 0.6;
  koylu({ x: 540, y: KY, ifade: T > tb ? 'aci' : 'mutlu', mavi: T > tb ? 0.8 : 0, titre: T > tb ? 1.3 : 0, bak: [0, 0.7],
    kolR: !ici ? { h: [-40, -590] } : { h: [-110, -400] }, kolL: !ici ? { h: [lerp(300, 70, gir), lerp(-480, -560, gir)] } : { h: [110, -400] },
    gogus: (om) => {
      if (!ici) { q.save(); q.beginPath(); q.rect(-700, -3000, 1400, 3000 + om + 84); q.clip(); const hx = lerp(90, 6, gir), hy = lerp(-480, om + 560, gir); yilan(duzYol(hx, hy, lerp(PI, PI / 2, gir), 440, 12, 0), 44, { donuk: 1, goz: 'kapali' }); q.restore(); sekil(el(0, om + 62, 36, 22), '#4a3a30', 6); }
      else yakadanYilan(om, { hx: 46, hy: -58, karsi: 1, egim: 0.12, donuk: 1, goz: 'kapali' });
    } });
  if (T > tb) sesYazi('BRRR!', 740, 740, { t0: tb, px: 80, renk: '#bfe8ff' });
};
// 9 — "ısınsın," termometre yükselir, buz erir
CK.isinsin = (s) => {
  dunya({}); kam([540, 990, 1.5], [540, 980, 1.58], s.p);
  const u = yum(s.p * 1.15), pat = Math.max(0, Math.sin(T * 10));
  koylu({ x: 540, y: KY, ifade: 'mutlu', bak: [0.3, 0.9], basEgim: 0.08, kolR: { h: [-95, -470 + pat * 26] }, kolL: KOL.yan[1], gogus: (om) => yakadanYilan(om, { hx: 46, hy: -58, karsi: 1, egim: 0.12, donuk: 1 - u * 0.85, goz: 'kapali', eri: 1 }) });
  termometre(870, 560, lerp(0.03, 0.72, u), Math.round(lerp(-15, 24, u)) + '°C', { t0: s.c.a });
};
// 10 — "kendine gelsin."
CK.kendine = (s) => {
  dunya({}); kam([540, 1020, 1.28], [540, 1030, 1.22], s.p);
  koylu({ x: 540, y: KY, ifade: 'keyif', bak: [0, 0.6], kolR: { h: [-60, -520] }, kolL: { h: [60, -500] }, kolOnde: 0, ikon: [['kalp', s.c.a + 0.2]], gogus: (om) => yakadanYilan(om, { hx: 46, hy: -58, karsi: 1, egim: 0.12, donuk: 0.12, goz: 'kapali' }) });
};
// 11 — "Tam köye doğru girerken,"
CK.koyeyol = (s) => {
  dunya({}); kam([640, 1080, 0.8], [1260, 1090, 0.8], s.p);
  const x = yuruX(560, 1380, s.c.a, s.c.b);
  koylu({ x, y: KY, yuru: T * 9, kolR: sallan()[0], kolL: sallan()[1], bak: [1, 0], ifade: 'mutlu' });
};
// 12 — "tam böyle köyün içine girdiği anda"
CK.koyici = (s) => {
  dunya({}); kam([1820, 1090, 0.84], [2180, 1080, 0.9], s.p);
  const dur = s.c.b - 0.9, x = yuruX(1640, 2200, s.c.a, dur), yuru = T < dur;
  koylu({ x, y: KY, yuru: yuru ? T * 9 : null, kolR: yuru ? sallan()[0] : [2.6, 0.5], kolL: yuru ? sallan()[1] : [2.6, 0.5], bak: [yuru ? 1 : 0, 0], ifade: yuru ? 'mutlu' : 'keyif', kipir: T > s.c.b - 0.8 ? 1 : 0 });
};
// 13 — "yılana can geliyor, abi." gömlek içi yakın plan, göz açılır
CK.can = (s) => {
  q.fillStyle = KAR.KOYLU.ust; q.fillRect(-2000, -2000, 5000, 6000);
  q.strokeStyle = 'rgba(180,160,120,0.25)'; q.lineWidth = 10; for (let x = -800; x < 2000; x += 46) { q.beginPath(); q.moveTo(x, -1000); q.lineTo(x, 3000); q.stroke(); }
  for (const sx of [-1, 1]) { q.fillStyle = KAR.KOYLU.yelek; q.fillRect(sx < 0 ? -1200 : 880, -1000, 1400, 4000); cizgi([sx < 0 ? 200 : 880, -1000, sx < 0 ? 200 : 880, 3000], 10); }
  kam([540, 980, 1.0], [540, 990, 1.12], s.p);
  const tc = kz('can'), ac = T > tc - 0.05;
  const sal = ac ? Math.sin(T * 5) * 0.08 : 0;
  yilanGovde([[540, 900], [500, 1150], [560, 1400], [540, 1700]], 210, { sabit: 1, kuyruktan: 1, donuk: ac ? 0 : 0.2 });
  yilanBas(540, 830, 0, 210, { karsi: 1, egim: sal, goz: ac ? 'buyuk' : 'kapali', donuk: ac ? 0 : 0.2 });
  sekil(() => { q.moveTo(180, 1360); q.quadraticCurveTo(540, 1470, 900, 1360); q.lineTo(900, 2400); q.lineTo(180, 2400); q.closePath(); }, KAR.KOYLU.ust, 10);
  q.fillStyle = '#c8bca4'; q.beginPath(); q.arc(540, 1560, 16, 0, TAU); q.fill();
  if (ac) sesYazi('!', 860, 560, { t0: tc, px: 220, renk: '#ff4a3a' });
  POST.vin = 0.95; POST.kirmizi = ac ? 0.08 + 0.06 * Math.sin(T * 10) : 0; POST.kar = 0; POST.sars = ac && T < tc + 0.3 ? 0.4 : 0;
};
// 14 — "Tıs, tıs, tıs..." köylü ıslık çalar, yılan sinsi
CK.tis = (s) => {
  dunya({}); kam([2210, 1000, 1.35], [2210, 990, 1.42], s.p);
  const tislar = ZAMAN.kelime.filter((w) => w.a >= s.c.a - 0.05 && w.a < s.c.b && norm(w.k) === 'tıs');
  let d = 0; for (const w of tislar) if (T >= w.a && T < w.b + 0.12) d = Math.sin(kis((T - w.a) / (w.b - w.a + 0.12)) * PI);
  koylu({ x: 2200, y: KY, ifade: 'keyif', ikon: [['nota', s.c.a]], kolR: KOL.bel[0], kolL: KOL.bel[1], ust: (om) => yakadanYilan(om, { hx: 74, hy: -96, karsi: 1, egim: 0.18, goz: 'sinsi', dil: d, kas: 'sinsi', bak: [-0.6, 0] }) });
  const P = [[-270, 0], [270, -50], [-250, 130], [280, 90], [-280, 250], [250, 230]];
  tislar.forEach((w, i) => { if (T > w.a && P[i]) sesYazi('TISS', 2210 + P[i][0], 720 + P[i][1], { t0: w.a, px: 74, renk: '#8ee860', rot: i % 2 ? 0.15 : -0.15 }); });
};
// 15 — "Tam adamın kokusunu alıyor," koku çizgileri
CK.koku = (s) => {
  dunya({}); kam([2230, 1010, 1.7], [2240, 1000, 1.8], s.p);
  const kk = Math.sin(T * 16) * 4;
  koylu({ x: 2200, y: KY, ifade: 'keyif', ikon: [['nota', s.c.a - 1.7]], kolR: KOL.bel[0], kolL: KOL.bel[1], ust: (om) => { koku(-40, om - 40, 60, om - 110); yakadanYilan(om, { hx: 96, hy: -128 + kk, karsi: 1, egim: -0.3, goz: 'sinsi', kas: 'sinsi', bak: [-1, -0.3], dil: Math.max(0, Math.sin(T * 7)) * 0.8 }); } });
};
// 16 — "göğsünden ısırıyor adamı." ÇAT!
CK.isirik = (s) => {
  dunya({}); kam([2240, 1060, 1.25], [2240, 1060, 1.3], s.p);
  const tb = kz('ısırıyor') + 0.05, geriCek = kis((T - s.c.a) / (tb - 0.18 - s.c.a)), atil = kis((T - (tb - 0.18)) / 0.18), sonra = T > tb + 0.3;
  const p = koylu({ x: 2200, y: KY, ifade: T < tb ? 'keyif' : 'aci', zipla: T > tb && T < tb + 0.5 ? 70 * Math.sin((T - tb) / 0.5 * PI) : 0, kolR: T > tb ? KOL.gogus[0] : KOL.bel[0], kolL: T > tb ? KOL.gogus[1] : KOL.bel[1], ikon: T > tb ? [['!', tb]] : null,
    ust: (om) => {
      if (sonra) return;
      const by = om + 96, hx = lerp(lerp(70, 150, geriCek), 20, atil), hy = lerp(lerp(-110, -250, geriCek), 120, atil);
      const g = [[4 + hx, by + hy], [4 + lerp(70, 40, atil), by - 70], [4, by], [4, by + 80]];
      yilanGovde(g, 46, { kuyruktan: true, sabit: 1 });
      yilanBas(4 + hx, by + hy, atil > 0 ? Math.atan2(150, -60) : -PI / 2 + 0.6, 58, { goz: 'kizgin', agiz: lerp(geriCek, 0.9, atil), dis: 1 });
      sekil(() => { q.moveTo(-50, by + 14); q.quadraticCurveTo(0, by + 40, 50, by + 14); q.lineTo(50, by + 120); q.lineTo(-50, by + 120); q.closePath(); }, KAR.KOYLU.ust, 7);
    } });
  if (T > tb) { const [bx, by] = basKonum(p); patlama(2200, by + 330, 190, '#ffd23a', tb, 'ÇAT!'); }
  if (sonra) yilan(duzYol(lerp(2380, 2560, kis((T - tb - 0.3) / 1)), 1745, 0, 300, 14, 26, T * 10), 40, { goz: 'sinsi' });
  POST.sars = T > tb && T < tb + 0.35 ? 0.8 : 0; POST.kirmizi = T > tb ? 0.4 * (1 - kis((T - tb) / 0.5)) : 0;
};
// 17 — "Ya, köylü tam ölecek, bitecek." yerde, can barı
CK.olecek = (s) => {
  dunya({}); kam([2240, 1560, 0.95], [2240, 1570, 1.0], s.p);
  koylu({ x: 2620, y: KY + 30, don: -PI / 2, ifade: 'bayik', solgun: 0.9, s: 0.9, kolR: [0.3, 0.2], kolL: [0.9, 0.6] });
  canBari(540, 430, lerp(0.42, 0.06, yum(s.p * 1.3)), { t0: s.c.a + 0.05 });
  POST.kirmizi = 0.08 + 0.06 * Math.sin(T * 7);
};
const yigin = () => ustte(() => karYigini(VX, 1530, 470));
const yerdeYilan = (o = {}) => yilan(sarmal(YX, 1730, 150, YX - 10 + (o.dx || 0), 1400 + (o.dy || 0), { kivir: o.kivir ?? 44 }), o.w || 56, { kuyruktan: true, karsi: 1, goz: 'sinsi', kas: 'sinsi', bak: [-1, 0], ...o });
// 18 — "Diyor ki 'Ulan namussuz yılan,"
CK.ulan = (s) => {
  dunya({}); kam([2400, 1300, 0.95], [2400, 1290, 1.0], s.p);
  koylu({ x: VX, y: KY, otur: 1, ifade: 'kizgin', solgun: 0.45, bak: [1, 0], kolR: KOL.gogus[0], kolL: [2.4 + Math.sin(T * 16) * 0.15, 0.3], ikon: [['kizgin', s.c.a + 0.3]] });
  yigin(); yerdeYilan({ dil: Math.max(0, Math.sin(T * 5)) > 0.8 ? 0.8 : 0 });
};
// 19 — "seni,' demiş, 'donarken koynuma soktum," GERİ SARMA (sepya)
CK.donarken = (s) => {
  dunya({}); kam([540, 1020, 1.2], [540, 1010, 1.28], s.p);
  const u = kis(s.p * 1.6), gir = yum(u), ici = u >= 1;
  koylu({ x: 540, y: KY, ifade: 'mutlu', bak: [0, 0.7], kolR: !ici ? { h: [-40, -590] } : { h: [-60, -520] }, kolL: !ici ? { h: [lerp(300, 70, gir), lerp(-480, -560, gir)] } : { h: [60, -500] }, ikon: ici ? [['kalp', s.c.a + 1.9]] : null, agiz: 0,
    gogus: (om) => {
      if (!ici) { q.save(); q.beginPath(); q.rect(-700, -3000, 1400, 3000 + om + 84); q.clip(); yilan(duzYol(lerp(90, 6, gir), lerp(-480, om + 560, gir), lerp(PI, PI / 2, gir), 440, 12, 0), 44, { donuk: 1, goz: 'kapali' }); q.restore(); sekil(el(0, om + 62, 36, 22), '#4a3a30', 6); }
      else yakadanYilan(om, { hx: 46, hy: -58, karsi: 1, egim: 0.12, donuk: 0.3, goz: 'kapali' });
    } });
  POST.sepya = 1;
};
// 20 — "gömleğimin içine aldım ısın diye, yaşa diye."
CK.isindiye = (s) => {
  dunya({}); kam([2080, 1250, 1.3], [2080, 1240, 1.36], s.p);
  koylu({ x: VX, y: KY, otur: 1, ifade: 'uzgun', gozyasi: 1, solgun: 0.4, bak: [1, 0], kolR: { h: [-60, -520] }, kolL: [1.9 + Math.sin(T * 6) * 0.2, 0.9] });
  yigin();
  const ti = kz('ısın'), ty = kz('yaşa');
  if (T > ti) ustte(() => { const g = geri((T - ti) / 0.3); q.save(); q.translate(1860, 820); q.scale(g, g); sekil(el(0, 0, 90, 80), '#fff', 8); termIkon(); q.restore(); });
  if (T > ty) ustte(() => { const g = geri((T - ty) / 0.3); q.save(); q.translate(2330, 800); q.scale(g, g); sekil(el(0, 0, 90, 80), '#fff', 8); kalp(0, 4, 30); q.restore(); });
};
function termIkon() { sekil(rr(-12, -50, 24, 74, 12), '#fff', 6); q.fillStyle = '#e8402e'; q.fillRect(-6, -10, 12, 34); sekil(el(0, 30, 20, 20), '#e8402e', 6); }
// 21 — "Beni,' demiş, 'niye soktun?'"
CK.niye = (s) => {
  dunya({}); kam([2110, 1190, 1.6], [2110, 1180, 1.68], s.p);
  koylu({ x: VX, y: KY, otur: 1, ifade: 'kizgin', gozyasi: 1, solgun: 0.4, bak: [1, 0], kolR: KOL.gogus[0], kolL: [1.62, 0.05 + Math.sin(T * 12) * 0.05], ikon: [['?!', kz('niye')]] });
  yigin();
};
// 22 — "'Köylü kardeş,' demiş," yılan konuşur
CK.kardes = (s) => {
  dunya({}); kam([YX, 1490, 1.85], [YX, 1480, 1.95], s.p);
  yerdeYilan({ agiz: ag('YILAN'), egim: Math.sin(T * 2) * 0.08, dil: ag('YILAN') < 0.05 && Math.sin(T * 6) > 0.7 ? 0.7 : 0 });
};
// 23 — "ya, sen de beni güvercin bilip koynuna sokmadın herhalde."
CK.guvercin = (s) => {
  dunya({}); kam([2420, 1290, 1.0], [2430, 1280, 1.04], s.p);
  koylu({ x: VX, y: KY, otur: 1, ifade: 'sasir', solgun: 0.4, bak: [1, -0.3], kolR: KOL.gogus[0], kolL: KOL.gogus[1] });
  yigin(); yerdeYilan({ agiz: ag('YILAN'), egim: -0.1 });
  const tg = kz('güvercin'), tx = kz('herhalde') - 0.1;
  dusunce(2520, 860, 470, 360, 2620, 1290, () => {
    guvercin(2510, 880, 0.95);
    if (T > kz('koynuna')) { kalp(2420, 760, 20); kalp(2620, 740, 16); }
    if (T > tx) { const g = geri((T - tx) / 0.25); q.save(); q.translate(2520, 860); q.scale(g, g); cizgi([-150, -130, 150, 130], 44); cizgi([150, -130, -150, 130], 44); cizgi([-150, -130, 150, 130], 28, '#e8282e'); cizgi([150, -130, -150, 130], 28, '#e8282e'); q.restore(); }
  }, geri((T - tg + 0.1) / 0.35));
};
// 24 — "Bilmiyor muydun yılan olduğumu?"
CK.bilmiyor = (s) => {
  dunya({}); kam([YX, 1460, 2.15], [YX, 1440, 2.35], s.p);
  const goz = T > s.c.b - 0.45 ? 'kapali' : null;
  yerdeYilan({ agiz: ag('YILAN'), egim: 0.12 + Math.sin(T * 3) * 0.05, kas: 'kalk', goz: 'sinsi', gozR: goz || 'sinsi', dil: T > s.c.b - 0.35 ? 0.8 : 0 });
};
// 25 — kıssadan hisse
CK.ders = (s) => {
  dunya({}); kam([2420, 1180, 0.84], [2460, 1180, 0.88], s.p);
  koylu({ x: VX, y: KY, otur: 1, ifade: 'uzgun', bandaj: 1, bak: [1, 0], kolR: KOL.gogus[0], kolL: KOL.yan[1], basEgim: Math.sin(T * 4) * 0.1 });
  yigin();
  const yx = lerp(YX - 100, YX + 800, yum((T - s.c.a - 0.4) / 2.6));
  yilan(duzYol(yx, 1745, 0, 330, 16, 30, T * 9), 44, { goz: 'sinsi' });
  ekranda(() => {
    const g = geri((T - s.c.a - 0.15) / 0.35); if (g <= 0) return;
    q.translate(540, 470); q.rotate(-0.03); q.scale(g, g);
    sekil(rr(-460, -175, 920, 330, 40), '#fffaf0', 10);
    sekil(rr(-230, -215, 460, 78, 30), '#e8402e', 8); yazi('KISSADAN HİSSE', 0, -176, { px: 46, renk: '#fff', cizgi: 0 });
    yazi('HUYLU HUYUNDAN', 0, -40, { px: 82, renk: '#ffd23a', cizgi: 14 });
    yazi('VAZGEÇMEZ!', 0, 70, { px: 92, renk: '#ffd23a', cizgi: 14 });
  });
};
// 26 — ABONE OL + Çizgici Hala
CK.abone = (s) => {
  dunya({}); kam([2380, 1100, 0.86], [2380, 1100, 0.88], s.p);
  koylu({ x: VX, y: KY, otur: 1, ifade: 'mutlu', bandaj: 1, kolL: [2.7 + Math.sin(T * 9) * 0.3, 0.3], kolR: KOL.yan[0] });
  yigin();
  yilan(duzYol(YX - 40, 1745, PI, 330, 16, 20, T * 4), 44, { goz: 'acik' });
  ekranda(() => logoKart(kis((T - s.c.a - 0.1) / 0.4)));
  POST.abone = kis((T - s.c.a - 0.5) / 0.3); POST.siyah = kis((T - (s.c.b - 0.4)) / 0.35); POST.imza = 0;
};
function logoKart(a) {
  if (a <= 0) return;
  const g = geri(a);
  q.translate(540, 450); q.scale(g, g);
  q.save(); q.beginPath(); q.arc(0, 0, 170, 0, TAU); q.clip(); q.drawImage(LOGO, -170, -170, 340, 340); q.restore();
  q.beginPath(); q.arc(0, 0, 172, 0, TAU); q.lineWidth = 12; q.strokeStyle = '#fff'; q.stroke(); q.lineWidth = 5; q.strokeStyle = CIZ; q.beginPath(); q.arc(0, 0, 180, 0, TAU); q.stroke();
  yazi('ÇİZGİCİ HALA', 0, 240, { px: 84, renk: '#ffd23a', cizgi: 16 });
}

// ---------- son işlem ----------
let DOKU = null, KOPYA = null;
function dokuKur() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960; const d = c.getContext('2d'); const im = d.createImageData(540, 960);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() < 0.5 ? 14 : 0; }
  d.putImageData(im, 0, 0); DOKU = c;
  KOPYA = document.createElement('canvas'); KOPYA.width = W; KOPYA.height = H;
}
function karYag(a) {
  if (!a) return;
  q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = '#ffffff';
  for (let i = 0; i < 120; i++) {
    const h1 = (i * 0.6180339) % 1, h2 = (i * 0.7548776 + 0.3) % 1, hiz = 0.05 + h2 * 0.08, r = 2.5 + h2 * 7;
    const y = ((h1 + T * hiz) % 1) * (H + 40) - 20, x = ((h2 * 1.37 + i * 0.0131) % 1) * W + Math.sin(T * (0.7 + h1) + i) * 34;
    q.globalAlpha = a * (0.5 + h2 * 0.45); q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill();
  }
  q.globalAlpha = 1;
}
function sonIslem() {
  q.setTransform(1, 0, 0, 1, 0, 0);
  const g = q.createLinearGradient(0, 0, 900, 1200); g.addColorStop(0, 'rgba(255,250,230,0.16)'); g.addColorStop(1, 'rgba(255,250,230,0)');
  q.fillStyle = g; q.beginPath(); q.moveTo(60, -20); q.lineTo(500, -20); q.lineTo(1100, 1500); q.lineTo(560, 1600); q.closePath(); q.fill();
  q.globalCompositeOperation = 'soft-light'; q.fillStyle = 'rgba(255,200,140,0.14)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over';
  if (POST.kirmizi) { q.fillStyle = `rgba(200,0,20,${POST.kirmizi})`; q.fillRect(0, 0, W, H); }
  const v = POST.vin ?? 0.34; const vg = q.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(20,25,40,0)'); vg.addColorStop(1, `rgba(20,25,40,${v})`); q.fillStyle = vg; q.fillRect(0, 0, W, H);
  if (POST.sepya) {
    const k = KOPYA.getContext('2d'); k.clearRect(0, 0, W, H); k.drawImage(cv, 0, 0);
    q.filter = 'sepia(0.9) contrast(1.05) brightness(1.02)'; q.drawImage(KOPYA, 0, 0); q.filter = 'none';
    q.fillStyle = 'rgba(255,255,255,0.06)'; for (let y = (T * 400) % 14; y < H; y += 14) q.fillRect(0, y, W, 3);
    const bant = (T * 0.6 % 1) * H; q.fillStyle = 'rgba(255,255,255,0.12)'; q.fillRect(0, bant, W, 40);
    q.save(); q.translate(80, 200); q.fillStyle = '#fff'; q.strokeStyle = CIZ; q.lineWidth = 8;
    for (const dx of [0, 52]) { q.beginPath(); q.moveTo(dx + 50, -34); q.lineTo(dx, 0); q.lineTo(dx + 50, 34); q.closePath(); q.stroke(); q.fill(); }
    q.restore();
    yazi('GERİ SARMA', 210, 200, { px: 62, renk: '#fff', cizgi: 12, hiza: 'left' });
  }
  q.globalAlpha = 0.6; q.drawImage(DOKU, 0, 0, W, H); q.globalAlpha = 1;
}
// ---------- başlık, imza, altyazı ----------
function baslik(t) {
  if (t > 3.3) return;
  const g = geri((t - 0.1) / 0.35), a = 1 - kis((t - 2.9) / 0.4);
  if (g <= 0 || a <= 0) return;
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = a; q.translate(540, 330); q.scale(g, g); q.rotate(-0.03);
  sekil(rr(-480, -95, 960, 190, 46), '#2f7a3c', 10);
  yazi('KÖYLÜ İLE YILAN', 50, 4, { px: 84, renk: '#ffd23a', cizgi: 14 });
  q.save(); q.translate(-420, 6); q.scale(0.5, 0.5); yilan(duzYol(40, -10, -0.3, 120, 10, 14, T * 6), 34, { goz: 'acik' }); q.restore();
  q.restore();
}
function imza() {
  if (POST.imza === 0) return;
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 0.9;
  q.save(); q.beginPath(); q.arc(78, 120, 44, 0, TAU); q.clip(); q.drawImage(LOGO, 34, 76, 88, 88); q.restore();
  q.beginPath(); q.arc(78, 120, 45, 0, TAU); q.lineWidth = 5; q.strokeStyle = '#fff'; q.stroke();
  yazi('@çizgicihala', 136, 120, { px: 36, renk: '#fff', cizgi: 8, hiza: 'left' });
  q.restore();
}
function satirla(m) {
  if (m.length <= 15) return [m];
  const w = m.split(' '); if (w.length === 1) return [m];
  let best = 1, bd = 1e9;
  for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } }
  return [w.slice(0, best), w.slice(best)].map((x) => x.join(' '));
}
function altyazi(t) {
  const g = ZAMAN.grup.find((x) => t >= x.a - 0.03 && t < x.son); if (!g) return;
  const kelimeler = g.m.map((k, i) => ({ k, s: g.sari[i] }));
  const sl = satirla(g.m.join(' ')); let i0 = 0;
  const pop = 1 + 0.1 * (1 - cik((t - g.a) / 0.14));
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.translate(W / 2, 1440); q.scale(pop, pop);
  q.font = '900 70px Nunito'; q.textBaseline = 'middle'; q.lineJoin = 'round';
  const lh = 84, y0 = -(sl.length - 1) * lh / 2;
  sl.forEach((sat, li) => {
    const ks = kelimeler.slice(i0, i0 + sat.split(' ').length); i0 += ks.length;
    const bosluk = q.measureText(' ').width, gen = ks.reduce((a, k) => a + q.measureText(k.k).width, 0) + bosluk * (ks.length - 1);
    let x = -gen / 2; const y = y0 + li * lh;
    for (const k of ks) { q.textAlign = 'left'; q.lineWidth = 15; q.strokeStyle = '#1a100a'; q.strokeText(k.k, x, y); q.fillStyle = k.s ? '#ffd23a' : '#ffffff'; q.fillText(k.k, x, y); x += q.measureText(k.k).width + bosluk; }
  });
  q.restore();
}
function aboneCiz(a) {
  if (a <= 0) return;
  const s = 0.6 + 0.4 * cik(a) + Math.sin(Math.min(1, a) * PI) * 0.08;
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.translate(W / 2, 1640); q.scale(s, s); q.globalAlpha = Math.min(1, a * 2);
  sekil(rr(-290, -72, 580, 144, 36), '#e0242a', 10);
  yazi('ABONE OL', -34, 4, { px: 76, renk: '#fff', cizgi: 0 });
  q.translate(212, 0); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(-26, 22); q.quadraticCurveTo(-24, -30, 0, -32); q.quadraticCurveTo(24, -30, 26, 22); q.closePath(); q.fill(); q.beginPath(); q.arc(0, 30, 8, 0, TAU); q.fill();
  q.restore();
}
// ---------- kare ----------
function ciz(t) {
  if (!DOKU) dokuKur();
  T = t; POST = { kar: 1 }; KISILER.length = 0;
  const c = ZAMAN.cekim.find((x) => t >= x.a && t < x.b) || ZAMAN.cekim[ZAMAN.cekim.length - 1];
  S = { t, u: t - c.a, d: c.b - c.a, c }; S.p = kis(S.u / S.d);
  q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = '#000'; q.fillRect(0, 0, W, H);
  const asil = CK[c.ad];
  KAM = [540, 960, 1];
  kamOnce(asil, S);
  kamUygula();
  asil(S);
  kamUygula(); kisileriCiz();
  for (const f of UST) { kamUygula(); q.save(); f(); q.restore(); } UST.length = 0;
  karYag(POST.kar);
  sonIslem();
  baslik(t);
  imza();
  altyazi(t);
  aboneCiz(POST.abone || 0);
  if (POST.siyah) { q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = `rgba(0,0,0,${POST.siyah})`; q.fillRect(0, 0, W, H); }
  return cv.toDataURL('image/jpeg', 0.92);
}
function kamOnce(f, s) {
  const gercek = q; const sahte = new Proxy({}, { get: (o, k) => (k in gercek && typeof gercek[k] === 'function') ? () => (k === 'measureText' ? { width: 10 } : k.startsWith('create') ? { addColorStop() {} } : undefined) : undefined, set: () => true });
  const yedekQ = q; q = sahte; const yedekPost = { ...POST };
  try { f(s); } finally { q = yedekQ; KISILER.length = 0; UST.length = 0; POST = yedekPost; }
}
window.ciz = ciz;

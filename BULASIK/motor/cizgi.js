// BULAŞIK MAKİNESİ — 2D düz çizgi film motoru (canvas). Karakterler, mekânlar, efektler, altyazı.
/* global ZAMAN */
const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2;
const cv = document.getElementById("c"); let q = cv.getContext("2d");
const kis = (x) => Math.max(0, Math.min(1, x));
const yum = (x) => { x = kis(x); return x * x * (3 - 2 * x); };
const cik = (x) => { x = kis(x); return 1 - Math.pow(1 - x, 3); };
const geri = (x) => { x = kis(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };   // hafif taşan giriş
const lerp = (a, b, t) => a + (b - a) * t;
const gur = (t, s = 1) => Math.sin(t * 37.1 + s * 11.3) * 0.5 + Math.sin(t * 23.7 + s * 3.1) * 0.5;
const CIZ = '#2b1d16';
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

// ---------- karakterler ----------
const KAR = {
  BABA: { ten: '#efbf95', sac: '#2a1a14', ust: '#33415a', alt: '#3a3a44', ayk: '#2a2220', boy: 1, sakal: 0.62, sacTip: 'kisa', gobek: 1, kol: 'kisa' },
  ABI: { ten: '#f2c8a2', sac: '#6a3e22', ust: '#e8743a', alt: '#3a5a8a', ayk: '#f4f4f4', boy: 0.86, basS: 1.08, sacTip: 'daginik', kulaklik: 1, kol: 'uzun', kapus: 1 },
  KUCUK: { ten: '#f5cfa8', sac: '#1e1612', ust: '#f2c230', alt: '#4a7a4a', ayk: '#d83a3a', boy: 0.7, basS: 1.18, sacTip: 'kase', kol: 'kisa', yildiz: 1, yanak: 1 },
  ANNE: { ten: '#f2c6a0', sac: '#5a3020', ust: '#2a9a8a', alt: '#8a3a5a', ayk: '#3a2a2a', boy: 0.94, basS: 1.02, sacTip: 'topuz', etek: 1, kol: 'uzun', hirka: 1, kupe: 1, yanak: 1 },
};
const KIRPF = { BABA: 0, ABI: 1.3, KUCUK: 2.1, ANNE: 0.7 };
function kirpiyor(ad) { return ((T + KIRPF[ad]) % 3.3) < 0.11; }
function konusanKim(t) { for (const [a, b, k] of ZAMAN.konusan) if (t >= a && t < b) return k; return 'BABA'; }
function ag(ad) {
  const z = ZAMAN.zarf[Math.floor(T * ZAMAN.fps)] || 0, k = konusanKim(T);
  return (k === ad || (k === 'HEP' && ad !== 'ANNE')) ? z : 0;
}
const IFADE = {   // kaş açısı (iç uç aşağı +), kaş yüksekliği, göz tipi, ağız
  normal: { ka: 0, ky: 0, goz: 'acik', agiz: 'hafif' },
  mutlu: { ka: -0.1, ky: 0.05, goz: 'acik', agiz: 'gulus' },
  keyif: { ka: -0.1, ky: 0.05, goz: 'kapali', agiz: 'gulus' },
  sasir: { ka: -0.15, ky: 0.14, goz: 'buyuk', agiz: 'o' },
  korku: { ka: -0.35, ky: 0.12, goz: 'buyuk', agiz: 'titrek' },
  kizgin: { ka: 0.38, ky: -0.04, goz: 'acik', agiz: 'duz' },
  supheli: { ka: 0, ky: 0, goz: 'yari', agiz: 'yan', tek: 1 },
  yorgun: { ka: 0.05, ky: -0.03, goz: 'yari', agiz: 'duz' },
  uzgun: { ka: -0.3, ky: 0.05, goz: 'acik', agiz: 'uzgun' },
  gurur: { ka: 0.12, ky: 0, goz: 'kapali', agiz: 'gulus' },
};
function poz(o) {
  return Object.assign({ x: 540, y: 1620, s: 1, kolR: [0.12, 0.08], kolL: [0.12, 0.08], yuru: null, ifade: 'normal', agiz: 0, bak: [0, 0], titre: 0, ter: 0, kizar: 0, solgun: 0, otur: 0, egim: 0, basEgim: 0, zipla: 0, elR: null, elL: null, ikon: null, cevir: 1 }, o);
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
  } else {   // hedefe uzan (yerel koordinat), iki kemikli IK
    const tx = kol.h[0], ty = kol.h[1] + dy, vx = tx - omX, vy = ty - omY, d = Math.min(Math.hypot(vx, vy), L1 + L2 - 2), b0 = Math.atan2(vy, vx);
    const al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    const c1 = [omX + Math.cos(b0 + al) * L1, omY + Math.sin(b0 + al) * L1], c2 = [omX + Math.cos(b0 - al) * L1, omY + Math.sin(b0 - al) * L1];
    [ex, ey] = (yn * c1[0] > yn * c2[0]) ? c1 : c2;
    hx = ex + (tx - ex) * L2 / Math.max(1, Math.hypot(tx - ex, ty - ey)); hy = ey + (ty - ey) * L2 / Math.max(1, Math.hypot(tx - ex, ty - ey));
    if (Math.hypot(vx, vy) < L1 + L2) { hx = tx; hy = ty; }
  }
  cizgi([omX, omY, ex, ey, hx, hy], kal + 17);
  cizgi([omX, omY, ex, ey, hx, hy], kal, K.kol === 'uzun' ? K.ust : K.ten);
  if (K.kol === 'kisa') cizgi([omX, omY, lerp(omX, ex, 0.62), lerp(omY, ey, 0.62)], kal + 6, K.ust);
  else cizgi([lerp(ex, hx, 0.8), lerp(ey, hy, 0.8), lerp(ex, hx, 0.83), lerp(ey, hy, 0.83)], kal + 2, K.hirka ? '#238478' : '#c85a28');
  sekil(el(hx, hy, 44, 44), K.ten, 8);
  if (elde) { q.save(); q.translate(hx, hy); elde(sag); q.restore(); }
}

function kisiCiz(p) {
  const K = KAR[p.ad], s = p.s * K.boy, R = 130 * (K.basS || 1);
  q.save();
  let x = p.x; if (p.titre) x += gur(T * 2.6, p.x) * p.titre * 9;
  q.translate(x, p.y); q.scale(s * p.cevir, s);
  q.fillStyle = 'rgba(40,20,10,0.16)'; q.beginPath(); q.ellipse(0, 4, 200, 32, 0, 0, TAU); q.fill();
  q.translate(0, -p.zipla / s);
  const dy = p.otur * 140, ph = p.yuru, sal = ph == null ? 0 : Math.sin(ph), bob = ph == null ? 0 : Math.abs(Math.cos(ph)) * 10;
  const kal = -330 + dy, om = -640 + dy - bob;
  // bacaklar
  if (p.otur > 0.5) {
    for (const sx of [-1, 1]) { sekil(rr(sx * 62 - 52, kal - 10, 104, 95, 40), K.alt); sekil(rr(sx * 62 - 42, kal + 60, 84, -kal - 60 - 20, 30), K.alt); sekil(el(sx * 66, -14, 64, 28), K.ayk); }
  } else if (K.etek) {
    for (const sx of [-1, 1]) { const a = sx * sal * 0.25; q.save(); q.translate(sx * 45, -90); q.rotate(a); sekil(rr(-30, 0, 60, 80, 20), K.ten, 7); sekil(el(sx * 8, 84, 52, 24), K.ayk); q.restore(); }
  } else {
    for (const sx of [-1, 1]) {
      const a = sx * sal * 0.32 * (p.titre ? 0 : 1) + (p.titre ? gur(T * 3, sx) * 0.05 * p.titre : 0);
      q.save(); q.translate(sx * 58, kal); q.rotate(a);
      sekil(rr(-46, -10, 92, -kal - 6, 34), K.alt); sekil(el(sx * 10, -kal - 22, 64, 28), K.ayk); q.restore();
    }
  }
  q.save(); q.translate(0, -bob); q.rotate(p.egim);
  // gövde
  const g = K.gobek ? 22 : 0;
  const govde = () => { q.moveTo(-150, kal + 20); q.bezierCurveTo(-158 - g, kal - 60, -172 - g * 0.5, om + 120, -165, om + 40); q.quadraticCurveTo(-162, om, -118, om); q.lineTo(118, om); q.quadraticCurveTo(162, om, 165, om + 40); q.bezierCurveTo(172 + g * 0.5, om + 120, 158 + g, kal - 60, 150, kal + 20); q.closePath(); };
  if (K.etek) sekil(() => { q.moveTo(-150, kal + 10); q.lineTo(-190, -80); q.quadraticCurveTo(0, -60, 190, -80); q.lineTo(150, kal + 10); q.closePath(); }, K.alt);
  if (K.kapus) sekil(() => q.roundRect(-110, om - 40, 220, 90, 40), '#c85a28');
  sekil(rr(-36, om - 62, 72, 80, 14), K.ten);
  sekil(govde, K.ust);
  q.save(); q.beginPath(); govde(); q.clip(); q.fillStyle = 'rgba(0,0,0,0.09)'; q.fillRect(40, om - 10, 200, 700);
  if (K.hirka) { q.fillStyle = '#f4f0e6'; q.beginPath(); q.moveTo(-34, om); q.lineTo(34, om); q.lineTo(14, kal + 30); q.lineTo(-14, kal + 30); q.fill(); q.fillStyle = CIZ; for (let i = 0; i < 3; i++) { q.beginPath(); q.arc(46, om + 90 + i * 85, 9, 0, TAU); q.fill(); } }
  if (K.yildiz) { q.fillStyle = '#fff4c0'; yildiz(0, om + 150, 46); }
  if (K.kapus) { cizgi([-30, om + 10, -36, om + 120], 6); cizgi([30, om + 10, 36, om + 120], 6); q.fillStyle = 'rgba(0,0,0,0.12)'; q.fillRect(-95, kal - 90, 190, 70); }
  q.restore();
  if (!K.hirka && !K.kapus) { q.beginPath(); q.arc(0, om - 6, 44, 0.15 * PI, 0.85 * PI); q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke(); }
  if (K.kulaklik) { q.beginPath(); q.arc(0, om - 10, 78, 0.1 * PI, 0.9 * PI); q.lineWidth = 16; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 9; q.strokeStyle = '#3a3a48'; q.stroke(); sekil(rr(-96, om + 10, 40, 52, 14), '#3a3a48', 6); sekil(rr(56, om + 10, 40, 52, 14), '#3a3a48', 6); }
  // baş
  const hy = om - 180;
  const basCiz = () => {
    q.save(); q.translate(0, hy + 120); q.rotate(p.basEgim); q.translate(0, -120);
    basParca(p, K, R);
    q.restore();
  };
  const kolOnde = p.kolOnde;
  if (!kolOnde) basCiz();
  kolCiz(K, true, p.kolR, -148, om + 38, p.elR, dy - bob);
  kolCiz(K, false, p.kolL, 148, om + 38, p.elL, dy - bob);
  if (kolOnde) basCiz();
  q.restore();
  q.restore();
  // ikonlar (dünya koordinatı)
  if (p.ikon) { const [bx, by, br] = basKonum(p); for (const ik of [].concat(p.ikon)) ikon(ik, bx, by, br, p); }
}
function basParca(p, K, R) {
  const f = IFADE[p.ifade] || IFADE.normal;
  // arka saç
  if (K.sacTip === 'topuz') { sekil(() => q.roundRect(-R * 1.08, -R * 0.7, R * 2.16, R * 1.55, R * 0.5), K.sac); sekil(el(0, -R * 1.12, 56, 50), K.sac); sekil(rr(-34, -R * 0.98, 68, 22, 8), '#e8435a', 6); }
  // kulaklar
  for (const sx of [-1, 1]) { sekil(el(sx * R * 0.97, 8, 30, 36), K.ten, 7); }
  if (K.kupe) for (const sx of [-1, 1]) sekil(el(sx * R * 0.98, 52, 11, 11), '#f0c040', 5);
  // kafa
  sekil(el(0, 0, R * 0.96, R), K.ten);
  q.save(); q.beginPath(); q.ellipse(0, 0, R * 0.96, R, 0, 0, TAU); q.clip();
  if (K.sakal) { q.fillStyle = `rgba(45,28,20,${K.sakal * 0.55})`; q.beginPath(); q.ellipse(0, R * 0.62, R * 0.92, R * 0.62, 0, 0, TAU); q.fill(); q.fillStyle = `rgba(45,28,20,${K.sakal * 0.7})`; q.beginPath(); q.ellipse(0, R * 0.36, R * 0.3, R * 0.08, 0, 0, TAU); q.fill(); }
  if (p.kizar) { q.fillStyle = `rgba(230,40,40,${0.5 * p.kizar})`; q.fillRect(-R, -R, 2 * R, 2 * R); }
  if (p.solgun) { q.fillStyle = `rgba(150,210,170,${0.5 * p.solgun})`; q.fillRect(-R, -R, 2 * R, 2 * R); }
  if (K.yanak) { q.fillStyle = 'rgba(240,110,110,0.28)'; q.beginPath(); q.ellipse(-R * 0.55, R * 0.3, 26, 14, 0, 0, TAU); q.ellipse(R * 0.55, R * 0.3, 26, 14, 0, 0, TAU); q.fill(); }
  q.restore();
  // ön saç
  const sr = K.sac;
  if (K.sacTip === 'kisa') sekil(() => { q.moveTo(-R * 0.98, -R * 0.05); q.quadraticCurveTo(-R * 1.05, -R * 1.12, 0, -R * 1.12); q.quadraticCurveTo(R * 1.05, -R * 1.12, R * 0.98, -R * 0.05); q.lineTo(R * 0.86, -R * 0.12); q.quadraticCurveTo(R * 0.8, -R * 0.52, R * 0.45, -R * 0.56); q.quadraticCurveTo(0, -R * 0.66, -R * 0.45, -R * 0.56); q.quadraticCurveTo(-R * 0.8, -R * 0.52, -R * 0.86, -R * 0.12); q.closePath(); }, sr);
  else if (K.sacTip === 'daginik') sekil(() => { q.moveTo(-R * 0.98, -R * 0.1); q.lineTo(-R * 1.1, -R * 0.75); q.lineTo(-R * 0.75, -R * 0.95); q.lineTo(-R * 0.6, -R * 1.3); q.lineTo(-R * 0.2, -R * 1.08); q.lineTo(R * 0.1, -R * 1.38); q.lineTo(R * 0.35, -R * 1.05); q.lineTo(R * 0.8, -R * 1.18); q.lineTo(R * 0.8, -R * 0.85); q.lineTo(R * 1.1, -R * 0.65); q.lineTo(R * 0.95, -R * 0.1); q.lineTo(R * 0.7, -R * 0.4); q.lineTo(R * 0.4, -R * 0.42); q.lineTo(R * 0.15, -R * 0.3); q.lineTo(-R * 0.1, -R * 0.45); q.lineTo(-R * 0.45, -R * 0.38); q.lineTo(-R * 0.75, -R * 0.45); q.closePath(); }, sr);
  else if (K.sacTip === 'kase') sekil(() => { q.moveTo(-R * 1.0, R * 0.05); q.quadraticCurveTo(-R * 1.08, -R * 1.15, 0, -R * 1.15); q.quadraticCurveTo(R * 1.08, -R * 1.15, R * 1.0, R * 0.05); q.lineTo(R * 0.82, R * 0.05); q.lineTo(R * 0.8, -R * 0.38); q.lineTo(-R * 0.8, -R * 0.38); q.lineTo(-R * 0.82, R * 0.05); q.closePath(); }, sr);
  else if (K.sacTip === 'topuz') { sekil(() => { q.moveTo(-R * 1.0, R * 0.2); q.quadraticCurveTo(-R * 1.1, -R * 1.1, 0, -R * 1.08); q.quadraticCurveTo(R * 1.1, -R * 1.1, R * 1.0, R * 0.2); q.quadraticCurveTo(R * 0.82, -R * 0.4, R * 0.1, -R * 0.62); q.lineTo(0, -R * 0.5); q.lineTo(-R * 0.1, -R * 0.62); q.quadraticCurveTo(-R * 0.82, -R * 0.4, -R * 1.0, R * 0.2); q.closePath(); }, sr); }
  // kaşlar
  const kasY = -R * (0.42 + f.ky), kasRenk = K.sac === '#5a3020' ? '#3a2014' : '#1e1410';
  for (const sx of [-1, 1]) {
    let a = f.ka; if (f.tek && sx === 1) a = -0.25;
    const yy = kasY - (f.tek && sx === 1 ? R * 0.1 : 0);
    q.save(); q.translate(sx * R * 0.37, yy); q.rotate(sx * a); cizgi([-R * 0.17, 0, R * 0.17, 0], 13, kasRenk); q.restore();
  }
  // gözler
  const gy = -R * 0.06, bx = p.bak[0] * 10, by = p.bak[1] * 8;
  const goz = (kirpiyor(p.ad) && f.goz !== 'kapali') ? 'kirp' : (p.goz || f.goz);
  for (const sx of [-1, 1]) {
    const gx = sx * R * 0.36;
    if (goz === 'kapali') { q.beginPath(); q.arc(gx, gy + 6, 22, 1.15 * PI, 1.85 * PI); q.lineWidth = 9; q.strokeStyle = CIZ; q.stroke(); continue; }
    if (goz === 'kirp') { cizgi([gx - 22, gy + 4, gx + 22, gy + 4], 9); continue; }
    if (goz === 'agla') { cizgi([gx - 22, gy - 8, gx + 10, gy + 2, gx - 22, gy + 12], 9); continue; }
    const r = goz === 'buyuk' ? 38 : 30;
    sekil(el(gx, gy, r * 0.92, r), '#fff', 7);
    q.fillStyle = CIZ; q.beginPath(); q.arc(gx + bx, gy + by + (goz === 'yari' ? 6 : 0), goz === 'buyuk' ? 10 : 13, 0, TAU); q.fill();
    q.fillStyle = '#fff'; q.beginPath(); q.arc(gx + bx + 4, gy + by - 4, 3.5, 0, TAU); q.fill();
    if (goz === 'yari') { q.save(); q.beginPath(); q.ellipse(gx, gy, r * 0.92 + 4, r + 4, 0, 0, TAU); q.clip(); q.fillStyle = K.ten; q.fillRect(gx - r - 4, gy - r - 4, 2 * r + 8, r + 2); q.restore(); cizgi([gx - r * 0.95, gy - 2, gx + r * 0.95, gy - 2], 8); }
  }
  if (p.gozyasi) for (const sx of [-1, 1]) { const gg = (T * 1.3 + (sx > 0 ? 0.5 : 0)) % 1; q.globalAlpha = 1 - gg; sekil(el(sx * R * 0.36, gy + 30 + gg * 60, 8, 12), '#6ac8ff', 0); q.globalAlpha = 1; }
  // burun
  sekil(el(0, R * 0.2, R * 0.12, R * 0.11), '#e8a880', 7);
  // ağız
  const my = R * 0.52, a = p.agiz;
  q.lineCap = 'round';
  if (a > 0.06) {
    const rx = R * (0.15 + 0.07 * a), ry = R * (0.05 + 0.2 * a);
    sekil(el(0, my, rx, ry), '#7a1e22', 7);
    q.save(); q.beginPath(); q.ellipse(0, my, rx, ry, 0, 0, TAU); q.clip(); q.fillStyle = '#e8707a'; q.beginPath(); q.ellipse(0, my + ry * 0.8, rx * 0.7, ry * 0.55, 0, 0, TAU); q.fill(); if (a > 0.45) { q.fillStyle = '#fff'; q.fillRect(-rx, my - ry, 2 * rx, ry * 0.32); } q.restore();
  } else if (f.agiz === 'gulus') { sekil(() => { q.moveTo(-R * 0.3, my - 10); q.quadraticCurveTo(0, my + R * 0.32, R * 0.3, my - 10); q.closePath(); }, '#7a1e22', 7); q.save(); q.beginPath(); q.moveTo(-R * 0.3, my - 10); q.quadraticCurveTo(0, my + R * 0.32, R * 0.3, my - 10); q.clip(); q.fillStyle = '#fff'; q.fillRect(-R * 0.3, my - 12, R * 0.6, 14); q.restore(); }
  else if (f.agiz === 'o') sekil(el(0, my + 4, R * 0.1, R * 0.13), '#7a1e22', 7);
  else if (f.agiz === 'titrek') { const pts = []; for (let i = 0; i <= 6; i++) pts.push(-R * 0.24 + i * R * 0.08, my + (i % 2 ? -8 : 8)); cizgi(pts, 7); }
  else if (f.agiz === 'duz') cizgi([-R * 0.18, my + 2, R * 0.18, my + 2], 8);
  else if (f.agiz === 'yan') cizgi([-R * 0.08, my + 4, R * 0.24, my - 6], 8);
  else if (f.agiz === 'uzgun') { q.beginPath(); q.arc(0, my + R * 0.22, R * 0.2, 1.2 * PI, 1.8 * PI); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke(); }
  else { q.beginPath(); q.arc(0, my - R * 0.12, R * 0.17, 0.25 * PI, 0.75 * PI); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke(); }
  // ter
  if (p.ter) for (let i = 0; i < 2; i++) { const gg = (T * 0.9 + i * 0.5) % 1; const tx = (i ? -1 : 1) * R * 0.95, ty = -R * 0.45 + gg * 70; q.globalAlpha = Math.min(1, (1 - gg) * 2) * p.ter; damla(tx, ty, 22); q.globalAlpha = 1; }
}
function damla(x, y, r) { sekil(() => { q.moveTo(x, y - r * 1.6); q.quadraticCurveTo(x + r, y - r * 0.2, x + r * 0.9, y + r * 0.3); q.arc(x, y + r * 0.3, r * 0.9, 0, PI); q.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.6); }, '#8fd6ff', 5); }
function yildiz(x, y, r, n = 5) { q.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -PI / 2 + i * PI / n, rr2 = i % 2 ? r * 0.45 : r; q.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } q.closePath(); q.fill(); }

// ---------- ikonlar ----------
function ikon(tip, bx, by, br, p) {
  const [ad, t0 = 0] = Array.isArray(tip) ? tip : [tip, 0];
  const u = T - t0; if (u < 0) return;
  const g = geri(u / 0.3), ust = by - br * 1.55;
  q.save();
  if (ad === '!') { q.translate(bx + br * 0.9, ust + Math.sin(T * 14) * 6); q.scale(g, g); q.rotate(0.15); sekil(rr(-20, -95, 40, 120, 18), '#e8282e', 8); sekil(el(0, 60, 22, 22), '#e8282e', 8); }
  else if (ad === '?') { q.translate(bx + br * 0.95, ust); q.scale(g, g); q.rotate(0.12 + Math.sin(T * 4) * 0.08); yazi('?', 0, 0, { px: 170, renk: '#ffd23a', cizgi: 16 }); }
  else if (ad === '?!') { q.translate(bx, ust - 10); q.scale(g, g); yazi('?!', 0, 0, { px: 170, renk: '#ff4a3a', cizgi: 16 }); }
  else if (ad === 'kizgin') { q.translate(bx + br * 0.85, by - br * 0.95); const k = g * (1 + 0.12 * Math.sin(T * 12)); q.scale(k, k); q.strokeStyle = '#e8282e'; q.lineWidth = 14; q.lineCap = 'round'; for (let i = 0; i < 4; i++) { q.save(); q.rotate(i * PI / 2); q.beginPath(); q.moveTo(14, -40); q.quadraticCurveTo(14, -14, 40, -14); q.stroke(); q.restore(); } }
  else if (ad === 'ampul') { q.translate(bx, ust - 20); q.scale(g, g); q.strokeStyle = '#ffd23a'; q.lineWidth = 9; for (let i = 0; i < 7; i++) { const a = -PI + i * PI / 6; cizgi([Math.cos(a) * 85, Math.sin(a) * 85, Math.cos(a) * 115, Math.sin(a) * 115], 9, '#ffd23a'); } sekil(el(0, 0, 56, 60), '#fff27a', 8); sekil(rr(-28, 52, 56, 34, 6), '#b8b8c0', 7); }
  else if (ad === 'ter') { damla(bx + br * 1.05, by - br * 0.6 + (u * 60) % 40, 26); }
  else if (ad === 'kalp') { for (let i = 0; i < 3; i++) { const v = (u * 0.7 + i / 3) % 1; q.globalAlpha = 1 - v; kalp(bx + (i - 1) * 90 + Math.sin(v * 9 + i) * 20, ust - v * 160, 26); } q.globalAlpha = 1; }
  else if (ad === 'zzz') { for (let i = 0; i < 3; i++) { const v = (u * 0.6 + i / 3) % 1; q.globalAlpha = 1 - v; yazi('Z', bx + br + v * 80, ust + 40 - v * 140, { px: 50 + i * 12, renk: '#fff' }); } q.globalAlpha = 1; }
  q.restore();
}
function kalp(x, y, r) { sekil(() => { q.moveTo(x, y + r); q.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.8, y - r * 1.8, x, y - r * 0.6); q.bezierCurveTo(x + r * 0.8, y - r * 1.8, x + r * 2, y - r * 0.4, x, y + r); }, '#ff4a6a', 6); }
function sesYazi(m, x, y, o = {}) { const g = geri((T - (o.t0 || 0)) / 0.25); if (g <= 0) return; yazi(m, x, y, { px: o.px || 110, renk: o.renk || '#ffd23a', cizgi: 16, rot: o.rot ?? -0.12, s: g }); }
function konusmaBalonu(m, x, y, kx, ky, o = {}) {
  const g = geri((T - (o.t0 || 0)) / 0.25); if (g <= 0) return;
  q.save(); q.translate(x, y); q.scale(g, g); q.font = `900 ${o.px || 54}px Nunito`; const w = q.measureText(m).width + 70, h = (o.px || 54) + 50;
  sekil(() => { q.roundRect(-w / 2, -h / 2, w, h, h / 2); q.moveTo(-20, h / 2 - 4); q.lineTo(kx - x, ky - y); q.lineTo(20, h / 2 - 4); }, '#fff', 8);
  q.fillStyle = '#fff'; q.fillRect(-18, h / 2 - 12, 36, 14);
  yazi(m, 0, 2, { px: o.px || 54, renk: CIZ, cizgi: 0 }); q.restore();
}

// ---------- eşyalar ----------
function caybardak(sag) { q.save(); q.translate(sag ? 18 : -18, -30); sekil(() => { q.moveTo(-22, -40); q.lineTo(22, -40); q.quadraticCurveTo(8, 0, 20, 36); q.lineTo(-20, 36); q.quadraticCurveTo(-8, 0, -22, -40); }, 'rgba(200,60,30,0.85)', 6); sekil(el(0, 42, 34, 9), '#e8e8f0', 5); q.restore(); }
function telefon(sag) { q.save(); q.translate(sag ? 10 : -10, -40); q.rotate(sag ? -0.1 : 0.1); sekil(rr(-30, -55, 60, 110, 12), '#22242c', 6); q.fillStyle = '#7ad0ff'; q.fillRect(-22, -45, 44, 86); q.restore(); }
function tabak(sag) { q.save(); q.translate(sag ? 20 : -20, -20); sekil(el(0, 0, 70, 22), '#fdfdfd', 7); q.strokeStyle = '#4a8ad8'; q.lineWidth = 5; q.beginPath(); q.ellipse(0, 0, 50, 14, 0, 0, TAU); q.stroke(); q.restore(); }
function kumanda(sag) { q.save(); q.translate(sag ? 8 : -8, -30); q.rotate(0.3); sekil(rr(-14, -50, 28, 90, 8), '#2a2a30', 5); q.fillStyle = '#e8282e'; q.beginPath(); q.arc(0, -32, 6, 0, TAU); q.fill(); q.restore(); }

// ---------- mekânlar ----------
const FL = 1500;
function zemin(r1, r2, yy = FL) {
  q.fillStyle = r1; q.fillRect(-1200, yy, 3480, 1600);
  q.strokeStyle = r2; q.lineWidth = 5;
  let y = yy, h = 34; while (y < yy + 1500) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2280, y); q.stroke(); y += h; h *= 1.22; }
  for (let i = -16; i <= 16; i++) { q.beginPath(); q.moveTo(540 + i * 110, yy); q.lineTo(540 + i * 420, yy + 1600); q.stroke(); }
}
function tahtaZemin(r1, r2, yy = FL) {
  q.fillStyle = r1; q.fillRect(-1200, yy, 3480, 1600);
  q.strokeStyle = r2; q.lineWidth = 6;
  for (let i = -20; i <= 20; i++) { q.beginPath(); q.moveTo(540 + i * 140, yy); q.lineTo(540 + i * 520, yy + 1600); q.stroke(); }
  let y = yy, h = 60, k = 0; while (y < yy + 1500) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2280, y); q.lineWidth = 3; q.stroke(); y += h; h *= 1.25; k++; }
}
function pencere(x, y, w, h, gece) {
  sekil(rr(x - 18, y - 18, w + 36, h + 36, 10), '#f4efe4');
  const g = q.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, gece ? '#12203e' : '#8fd0f4'); g.addColorStop(1, gece ? '#2a3a6a' : '#d8f0ff'); q.fillStyle = g; q.fillRect(x, y, w, h);
  if (gece) { q.fillStyle = '#fff6c8'; q.beginPath(); q.arc(x + w * 0.72, y + h * 0.28, 34, 0, TAU); q.fill(); q.fillStyle = '#fff'; for (let i = 0; i < 8; i++) yildiz(x + ((i * 97) % w), y + ((i * 61) % (h * 0.8)) + 20, 6, 4); }
  cizgi([x + w / 2, y, x + w / 2, y + h], 12, '#f4efe4'); cizgi([x, y + h / 2, x + w, y + h / 2], 12, '#f4efe4');
  q.lineWidth = 7; q.strokeStyle = CIZ; q.strokeRect(x, y, w, h);
}
// bulaşık makinesi (önden). aci: kapak açısı (derece)
function bulasikOn(x, y0, w, aci, gece) {
  const h = 330, top = y0 - h, th = aci * PI / 180;
  sekil(rr(x, top - 46, w, 46, 4), '#8a9098', 7);
  for (let i = 0; i < 4; i++) { q.fillStyle = i === 0 ? '#5aff8a' : '#d8dce2'; q.beginPath(); q.arc(x + 36 + i * 30, top - 23, 7, 0, TAU); q.fill(); }
  if (th < 0.02) {
    sekil(rr(x, top, w, h, 4), '#c8ccd4', 7); sekil(rr(x + 30, top + 26, w - 60, 20, 8), '#8a9098', 6);
    q.fillStyle = 'rgba(255,255,255,0.35)'; q.fillRect(x + 20, top + 70, 26, h - 100);
    return;
  }
  // iç (karanlık) + raflar + tabaklar
  q.fillStyle = '#3a4048'; q.fillRect(x, top, w, h); q.strokeStyle = CIZ; q.lineWidth = 7; q.strokeRect(x, top, w, h);
  for (let i = 0; i < 6; i++) { const px = x + 30 + i * (w - 60) / 5; sekil(el(px, top + h * 0.62, 12, 58), '#f4f4f8', 5); }
  for (let i = 0; i < 4; i++) sekil(rr(x + 28 + i * (w - 56) / 4, top + 50, 38, 48, 6), '#a8d8f0', 5);
  cizgi([x + 10, top + 110, x + w - 10, top + 110], 6, '#9aa0a8'); cizgi([x + 10, top + h * 0.78, x + w - 10, top + h * 0.78], 6, '#9aa0a8');
  // kapak (iç yüzü görünür)
  const ky = y0 - h * Math.cos(th) + h * Math.sin(th) * 0.42, gen = w * (1 + 0.14 * Math.sin(th));
  sekil(() => { q.moveTo(x, y0); q.lineTo(x + w, y0); q.lineTo(x + w / 2 + gen / 2, ky); q.lineTo(x + w / 2 - gen / 2, ky); q.closePath(); }, '#9aa4b0', 7);
  q.fillStyle = 'rgba(255,255,255,0.25)'; q.beginPath(); q.moveTo(x + 20, y0 - 10); q.lineTo(x + w / 2 - gen / 2 + 24, ky + 12); q.lineTo(x + w / 2 - gen / 2 + 50, ky + 12); q.lineTo(x + 50, y0 - 10); q.fill();
}
let BAKACI = 45;
function mutfak(o = {}) {
  const gece = o.gece ?? true;
  q.fillStyle = '#efe2c4'; q.fillRect(-1200, -800, 3480, FL + 800);
  // fayans
  q.fillStyle = '#f6eedc'; q.fillRect(-1200, 640, 3480, 460); q.strokeStyle = '#dccaa4'; q.lineWidth = 4;
  for (let y = 640; y < 1100; y += 62) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2280, y); q.stroke(); for (let x = -1200 + ((y / 62) % 2) * 45; x < 2280; x += 90) { q.beginPath(); q.moveTo(x, y); q.lineTo(x, y + 62); q.stroke(); } }
  pencere(80, 180, 340, 400, gece);
  // üst dolaplar
  for (const [a, b] of [[-760, 40], [460, 1560]]) for (let x = a; x < b; x += 230) { sekil(rr(x + 6, 220, 218, 400, 8), '#d99a56'); sekil(el(x + (x % 460 ? 196 : 34), 560, 12, 12), '#7a4a22', 5); }
  sekil(rr(-800, 600, 2400, 34, 4), '#c88a46', 7);
  // sarkıt lamba
  cizgi([660, -800, 660, 120], 6); sekil(() => { q.moveTo(590, 200); q.lineTo(730, 200); q.lineTo(690, 120); q.lineTo(630, 120); q.closePath(); }, '#e8c050');
  // tezgâh + alt dolaplar
  for (let x = -760; x < 1600; x += 230) { if (x >= 560 && x < 790) continue; sekil(rr(x + 6, 1130, 218, 362, 8), '#d99a56'); sekil(rr(x + 30, 1160, 160, 18, 8), '#b87a3e', 5); }
  sekil(rr(-800, 1092, 2420, 42, 6), '#a8aeb8');
  // çaydanlık + meyve
  sekil(el(260, 1040, 78, 52), '#e85a3a'); sekil(el(260, 960, 52, 34), '#e85a3a'); sekil(rr(240, 908, 40, 24, 8), CIZ, 0); cizgi([330, 1030, 380, 990], 16); cizgi([330, 1030, 380, 990], 8, '#e85a3a');
  sekil(el(1000, 1060, 110, 34), '#f4f0e8'); for (const [dx, r, c] of [[-40, 34, '#e8282e'], [20, 38, '#f0a030'], [60, 30, '#8ac83a']]) sekil(el(1000 + dx, 1030, r, r), c, 6);
  // buzdolabı
  sekil(rr(1240, 300, 300, 1196, 22), '#eef2f6'); cizgi([1250, 760, 1530, 760], 7); sekil(rr(1270, 660, 22, 80, 8), '#9aa0a8', 5); sekil(rr(1270, 800, 22, 110, 8), '#9aa0a8', 5);
  sekil(rr(1330, 380, 90, 70, 6), '#ffd23a', 5);
  // bulaşık makinesi
  bulasikOn(560, FL - 8, 230, o.aci ?? BAKACI, gece);
  zemin('#e4c898', '#cfae78');
  if (o.ortam) { q.fillStyle = o.ortam; q.fillRect(-1200, -800, 3480, 3600); }
}
// yandan bulaşık makinesi yakın planı
function bulasikYan(aci, o = {}) {
  q.fillStyle = '#efe2c4'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = '#f6eedc'; q.fillRect(-1200, 520, 3480, 560); q.strokeStyle = '#dccaa4'; q.lineWidth = 4;
  for (let y = 520; y < 1080; y += 62) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2280, y); q.stroke(); }
  zemin('#e4c898', '#cfae78');
  const hx = 640, hy = FL - 6, L = 400, th = aci * PI / 180;
  // dolap yan yüzü + tezgâh
  sekil(rr(80, 1120, hx - 80, hy - 1120, 6), '#c98a48');
  sekil(rr(60, 1078, hx - 30, 46, 8), '#a8aeb8');
  sekil(rr(90, 1160, hx - 120, 40, 8), '#8a9098', 6);
  for (let i = 0; i < 3; i++) sekil(el(140 + i * 40, 1180, 8, 8), i ? '#d8dce2' : '#5aff8a', 4);
  // makinenin içi (kesit)
  q.fillStyle = '#3a4048'; q.fillRect(110, 1220, hx - 130, hy - 1230);
  for (let i = 0; i < 5; i++) sekil(rr(160 + i * 80, 1300, 22, 130, 10), '#f4f4f8', 5);
  for (let i = 0; i < 4; i++) sekil(rr(150 + i * 100, 1236, 50, 44, 6), '#a8d8f0', 5);
  // kapak
  q.save(); q.translate(hx, hy); q.rotate(th);
  sekil(rr(-8, -L, 46, L, 10), '#c8ccd4'); sekil(rr(30, -L + 30, 22, 90, 8), '#8a9098', 6);
  q.restore();
  sekil(el(hx + 4, hy, 14, 14), '#5a6068', 6);
  // açı yayı
  if (o.yay > 0) {
    const g = kis(o.yay);
    q.save(); q.setLineDash([22, 16]); q.lineWidth = 12; q.strokeStyle = o.yayRenk || '#ffd23a'; q.beginPath(); q.arc(hx, hy, 300, -PI / 2, -PI / 2 + th * g); q.stroke(); q.setLineDash([]); q.restore();
    cizgi([hx, hy, hx, hy - 340], 6, 'rgba(43,29,22,0.5)');
    const am = -PI / 2 + th / 2;
    yazi(Math.round(aci * g) + '°', hx + Math.cos(am) * 400, hy + Math.sin(am) * 400, { px: 150, renk: o.yayRenk || '#ffd23a', cizgi: 18, s: geri(o.yay * 1.4) });
  }
}
function cocukOdasi() {
  q.fillStyle = '#9cc8e8'; q.fillRect(-1200, -800, 3480, FL + 800);
  q.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = -1200; x < 2280; x += 120) q.fillRect(x, -800, 50, FL + 800);
  pencere(560, 260, 300, 340, true);
  for (const sx of [530, 880]) sekil(rr(sx - 20, 220, 50, 430, 20), '#f07a5a');
  // posterler
  sekil(rr(80, 330, 220, 290, 6), '#fff4d8'); sekil(el(190, 440, 70, 70), '#fff'); q.fillStyle = CIZ; yildiz(190, 440, 26, 5); yazi('GOL!', 190, 570, { px: 50, renk: '#e8282e', cizgi: 8 });
  sekil(rr(930, 320, 230, 200, 6), '#2a2a48'); sekil(rr(985, 390, 120, 70, 30), '#8a5ae8', 6); q.fillStyle = '#fff'; q.fillRect(1010, 418, 30, 10); q.fillRect(1020, 408, 10, 30);
  // ranza
  const bx = -120, bw = 560;
  for (const px of [bx, bx + bw]) sekil(rr(px - 22, 560, 44, 940, 10), '#b8783a');
  sekil(rr(bx - 20, 860, bw + 40, 40, 8), '#b8783a'); sekil(rr(bx, 800, bw, 70, 20), '#fff'); sekil(rr(bx + 120, 780, bw - 140, 90, 24), '#f0a040');
  sekil(rr(bx - 20, 1330, bw + 40, 44, 8), '#b8783a'); sekil(rr(bx, 1270, bw, 70, 20), '#fff'); sekil(rr(bx + 140, 1250, bw - 160, 90, 24), '#5ac08a');
  sekil(rr(bx + 20, 760, 110, 50, 20), '#fff'); sekil(rr(bx + 20, 1230, 110, 50, 20), '#fff');
  for (let y = 940; y < 1330; y += 80) cizgi([bx + bw - 60, y, bx + bw + 10, y], 12, '#8a5a2a');
  // masa + bilgisayar
  sekil(rr(700, 1100, 480, 40, 8), '#e8e0d0'); sekil(rr(720, 1140, 40, 360, 8), '#c8c0b0'); sekil(rr(1120, 1140, 40, 360, 8), '#c8c0b0');
  sekil(rr(800, 860, 300, 200, 12), '#2a2a32'); q.fillStyle = '#3ad0ff'; q.fillRect(820, 880, 260, 160); q.fillStyle = '#8affb0'; q.fillRect(860, 950, 60, 40); q.fillStyle = '#ff6a8a'; q.fillRect(980, 920, 50, 50);
  sekil(rr(930, 1060, 40, 44, 4), '#2a2a32'); sekil(rr(860, 1094, 180, 14, 4), '#2a2a32', 5);
  tahtaZemin('#c89060', '#a87040');
  sekil(el(560, 1700, 420, 90), '#e86a5a', 0); sekil(el(560, 1700, 360, 70), '#f4a050', 0);
}
function salon(o = {}) {
  q.fillStyle = '#dcc9a0'; q.fillRect(-1200, -800, 3480, FL + 800);
  q.strokeStyle = 'rgba(160,120,70,0.28)'; q.lineWidth = 4; for (let x = -1200; x < 2280; x += 90) for (let y = -800; y < FL; y += 90) { q.beginPath(); q.moveTo(x, y + 45); q.lineTo(x + 45, y); q.lineTo(x + 90, y + 45); q.lineTo(x + 45, y + 90); q.closePath(); q.stroke(); }
  pencere(-460, 300, 300, 420, true); sekil(rr(-520, 240, 420, 40, 10), '#8a4a3a');
  q.fillStyle = 'rgba(255,255,255,0.55)'; q.fillRect(-500, 280, 120, 520); q.fillRect(-240, 280, 120, 520);
  // çerçeveler + saat
  sekil(rr(200, 380, 220, 170, 6), '#8a5a3a'); q.fillStyle = '#9ad0f0'; q.fillRect(220, 400, 180, 130); q.fillStyle = '#5aa05a'; q.beginPath(); q.moveTo(220, 530); q.lineTo(290, 450); q.lineTo(360, 530); q.fill();
  sekil(rr(660, 340, 160, 210, 6), '#8a5a3a'); q.fillStyle = '#f4d0a0'; q.fillRect(678, 358, 124, 174); sekil(el(740, 430, 34, 38), '#efbf95', 5);
  saatCiz(1000, 420, 90, o.saat ?? 0.35);
  // lambader
  cizgi([1180, 700, 1180, FL], 12); sekil(() => { q.moveTo(1110, 700); q.lineTo(1250, 700); q.lineTo(1215, 600); q.lineTo(1145, 600); q.closePath(); }, '#f4d890');
  const lg = q.createRadialGradient(1180, 720, 10, 1180, 720, 420); lg.addColorStop(0, 'rgba(255,230,160,0.35)'); lg.addColorStop(1, 'rgba(255,230,160,0)'); q.fillStyle = lg; q.fillRect(760, 300, 840, 840);
  tahtaZemin('#b07848', '#8a5a32');
  sekil(el(540, 1720, 560, 110), '#8a3a4a', 0); sekil(el(540, 1720, 490, 86), '#c85a5a', 0);
  // koltuk
  const kr = '#d0882a', kk = '#b8741e';
  sekil(rr(170, 1010, 740, 300, 70), kr); sekil(rr(200, 1240, 680, 110, 30), kr);
  sekil(rr(225, 1250, 310, 90, 30), '#e0a040', 6); sekil(rr(545, 1250, 310, 90, 30), '#e0a040', 6);
  sekil(rr(120, 1130, 130, 330, 50), kk); sekil(rr(830, 1130, 130, 330, 50), kk);
  sekil(rr(200, 1340, 680, 120, 20), kk);
  for (const x of [220, 840]) sekil(rr(x, 1455, 26, 46, 6), '#5a3a1a', 5);
  sekil(rr(260, 1060, 130, 120, 40), '#e85a5a', 6);
  // sehpa + çay
  sekil(rr(990, 1300, 160, 26, 8), '#8a5a32'); sekil(rr(1060, 1326, 22, 170, 6), '#6a4022');
  q.save(); q.translate(1040, 1290); caybardak(false); q.restore();
}
function saatCiz(x, y, r, oran, tik = 1) {
  sekil(el(x, y, r + 14, r + 14), '#8a5a3a'); sekil(el(x, y, r, r), '#fffaf0', 6);
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; cizgi([x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92], i % 3 ? 5 : 9); }
  const ay = -PI / 2 + oran * TAU, sa = -PI / 2 + oran * TAU / 12 + 1.7;
  cizgi([x, y, x + Math.cos(sa) * r * 0.5, y + Math.sin(sa) * r * 0.5], 12 * tik); cizgi([x, y, x + Math.cos(ay) * r * 0.78, y + Math.sin(ay) * r * 0.78], 8 * tik);
  q.fillStyle = CIZ; q.beginPath(); q.arc(x, y, 10, 0, TAU); q.fill();
}

// ---------- ölçer (korku / sabır) ----------
function olcer(x, y, deger, baslik, o = {}) {
  const g = geri((T - (o.t0 ?? -9)) / 0.3); if (g <= 0) return;
  q.save(); q.translate(x, y); q.scale(g * (o.s || 1), g * (o.s || 1));
  sekil(rr(-190, -150, 380, 250, 26), '#fffaf0', 9);
  const renk = o.ters ? ['#e8402e', '#f0902a', '#f4d03a', '#5ac05a'] : ['#5ac05a', '#f4d03a', '#f0902a', '#e8402e'];
  for (let i = 0; i < 4; i++) { q.beginPath(); q.arc(0, 30, 130, PI + i * PI / 4, PI + (i + 1) * PI / 4); q.lineWidth = 34; q.strokeStyle = renk[i]; q.stroke(); }
  const v = kis(deger) + (deger > 0.95 ? gur(T * 2, 3) * 0.03 : 0), a = PI + v * PI;
  cizgi([0, 30, Math.cos(a) * 112, 30 + Math.sin(a) * 112], 12);
  sekil(el(0, 30, 16, 16), '#fffaf0', 7);
  yazi(baslik, 0, 78, { px: 40, renk: CIZ, cizgi: 0 });
  q.restore();
}
// düşünce balonu (içine sahne çizer)
function dusunce(x, y, w, h, kx, ky, ic, g = 1) {
  if (g <= 0) return;
  q.save(); q.translate(x, y); q.scale(g, g); q.translate(-x, -y);
  for (let i = 0; i < 3; i++) { const t = (i + 1) / 4; sekil(el(lerp(kx, x, t), lerp(ky, y + h / 2, t), 16 + i * 10, 14 + i * 9), '#fff', 7); }
  const bulut = () => { const n = 12; for (let i = 0; i <= n; i++) { const a = i / n * TAU; const px = x + Math.cos(a) * w / 2, py = y + Math.sin(a) * h / 2; q.moveTo(px + 60, py); q.arc(px, py, 70, 0, TAU); } q.moveTo(x + w / 2, y); q.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); };
  q.beginPath(); bulut(); q.lineWidth = 16; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = '#fff'; q.fill();
  q.save(); q.beginPath(); q.ellipse(x, y, w / 2 + 20, h / 2 + 20, 0, 0, TAU); q.clip(); ic(); q.restore();
  q.restore();
}
function hayalet(x, y, s, el = 0) {
  q.save(); q.translate(x, y + Math.sin(T * 3) * 12); q.scale(s, s);
  q.globalAlpha = 0.95;
  sekil(() => { q.moveTo(-90, 120); q.lineTo(-90, -20); q.arc(0, -20, 90, PI, 0); q.lineTo(90, 120); for (let i = 0; i < 4; i++) q.quadraticCurveTo(90 - 22.5 - i * 45, 150 + (i % 2) * 10 + Math.sin(T * 8 + i) * 8, 90 - 45 - i * 45, 120); q.closePath(); }, '#f4f8ff', 8);
  cizgi([80, 20, 140, -30 - Math.sin(T * 10) * 30 * el], 30); cizgi([80, 20, 140, -30 - Math.sin(T * 10) * 30 * el], 18, '#f4f8ff');
  sekil(el2(-32, -30, 16, 24), CIZ, 0); sekil(el2(32, -30, 16, 24), CIZ, 0); sekil(el2(0, 30, 22, 18), '#3a1a2a', 0);
  q.restore();
}
const el2 = el;
function parilti(x, y, r, t0 = 0) { const v = kis((T - t0) / 0.4); if (v <= 0) return; q.save(); q.translate(x, y); q.rotate(T * 2); q.scale(1 - Math.abs(Math.sin(T * 6)) * 0.3, 1 - Math.abs(Math.sin(T * 6)) * 0.3); q.fillStyle = '#fff6a0'; q.strokeStyle = CIZ; q.lineWidth = 5; yildiz(0, 0, r, 4); q.stroke(); q.restore(); }
// ön plan masa (yakın planlarda alt kısmı örter) — ekran koordinatı
function onMasa(renk = '#f4f0e6', nokta = '#d83a3a', y = 1560) {
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0);
  sekil(() => { q.moveTo(-40, y); q.lineTo(1120, y); q.lineTo(1120, y + 120); q.lineTo(-40, y + 120); q.closePath(); }, renk, 10);
  q.fillStyle = nokta; for (let x = 20; x < 1080; x += 62) { q.beginPath(); q.arc(x, y + 62, 9, 0, TAU); q.fill(); }
  q.fillStyle = '#b8783a'; q.fillRect(60, y + 124, 40, 400); q.fillRect(980, y + 124, 40, 400); q.strokeStyle = CIZ; q.lineWidth = 8; q.strokeRect(60, y + 124, 40, 400); q.strokeRect(980, y + 124, 40, 400);
  q.restore();
}

// ---------- kamera ----------
let KAM = [540, 960, 1];
function kam(a, b, p, e = yum) { const t = e(p); KAM = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function kamUygula() {
  let [x, y, z] = KAM; if (POST.sars) { x += gur(T * 4, 1) * POST.sars * 30; y += gur(T * 4, 2) * POST.sars * 30; }
  q.setTransform(z, 0, 0, z, W / 2 - x * z, H / 2 - y * z);
}
function kz(kel, sira = 0) {
  let n = 0;
  for (const w of ZAMAN.kelime) if (w.a >= S.c.a - 0.05 && w.a < S.c.b && w.k.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '').startsWith(kel)) { if (n++ === sira) return w.a; }
  return S.c.a + S.d * 0.5;
}

// ---------- üst katman (karakterlerin önünde çizilir) ----------
const UST = [];
const ustte = (f) => UST.push(f);
const _sar = (f) => (...a) => { UST.push(() => f(...a)); };
sesYazi = _sar(sesYazi); konusmaBalonu = _sar(konusmaBalonu); olcer = _sar(olcer); dusunce = _sar(dusunce); onMasa = _sar(onMasa); parilti = _sar(parilti);
function oyunKoltugu(x, y) {
  sekil(rr(x - 150, y - 600, 300, 420, 70), '#3a3a48'); sekil(rr(x - 60, y - 560, 120, 300, 40), '#e8282e', 7);
  sekil(rr(x - 175, y - 210, 350, 70, 30), '#3a3a48'); cizgi([x, y - 140, x, y - 30], 30); cizgi([x, y - 140, x, y - 30], 18, '#6a6a78');
  for (const dx of [-110, 0, 110]) sekil(el(x + dx, y - 20, 22, 18), '#2a2a30', 6);
}

// ========== ÇEKİMLER ==========
const CK = {};
const KY = 1640, SB = 0.95;   // mutfak zemin çizgisi, ölçek
const KOL = {   // hazır kol hedefleri (yerel koordinat; R = karakterin sağı = ekranda sol)
  bel: [{ h: [-205, -410] }, { h: [205, -410] }],
  gogus: [{ h: [-70, -520] }, { h: [70, -520] }],
  dua: [{ h: [-26, -560] }, { h: [26, -560] }],
  capraz: [{ h: [70, -470] }, { h: [-70, -450] }],
  yan: [[0.12, 0.08], [0.12, 0.08]],
  acik: [[0.75, -0.55], [0.75, -0.55]],
};
const baba = (o = {}) => kisi('BABA', { s: SB, agiz: ag('BABA'), ...o });
const abi = (o = {}) => kisi('ABI', { s: SB, agiz: ag('ABI'), ...o });
const kucuk = (o = {}) => kisi('KUCUK', { s: SB, agiz: ag('KUCUK'), ...o });
const anne = (o = {}) => kisi('ANNE', { s: SB, agiz: ag('ANNE'), ...o });
const yuruX = (a, b, t0, t1) => lerp(a, b, yum((T - t0) / (t1 - t0)));
const yuruyor = (t0, t1) => (T > t0 && T < t1 ? T * 9 : null);
const sallan = (k = 1) => [[0.12 + Math.sin(T * 9) * 0.25 * k, 0.15], [0.12 - Math.sin(T * 9) * 0.25 * k, 0.15]];
const MUTW = [540, 840, 0.82];   // mutfak geniş

// 1 — "Mutfağa girdim."
CK.giris = (s) => {
  mutfak({ aci: 45 }); kam(MUTW, [560, 840, 0.86], s.p);
  const x = yuruX(-220, 330, s.c.a, s.c.a + 1.2), y = yuruyor(s.c.a, s.c.a + 1.2);
  baba({ x, y: KY, yuru: y, ...(y != null ? { kolR: sallan()[0], kolL: sallan()[1] } : {}), bak: [1, 0] });
};
// 2 — "Mutfakta bulaşık makinesi 45 derece açık kapağı." (yandan yakın plan + açı ölçer)
CK.bulasik = (s) => {
  const t45 = kz('45');
  bulasikYan(45, { yay: (T - t45 + 0.05) / 0.45 }); kam([560, 1150, 1.0], [620, 1230, 1.14], s.p);
};
// 3 — sessizlik: şüpheli bakış
CK.bakis = (s) => {
  mutfak({ aci: 45 }); kam([700, 980, 1.35], [720, 1000, 1.42], s.p);
  baba({ x: 930, y: KY, ifade: 'supheli', bak: [-1, 0.6], basEgim: -0.12, kolR: KOL.bel[0], kolL: KOL.bel[1], ikon: [['?', s.c.a + 0.3]] });
};
// 4 — "Kapattım." KLAK
CK.kapat = (s) => {
  const tk = kz('kapattım') - 0.05, g = yum((T - tk) / 0.25), aci = 45 * (1 - g), th = aci * PI / 180;
  mutfak({ aci }); kam([690, 1000, 1.25], [690, 1000, 1.3], s.p);
  const ty = (1492 - 330 * Math.cos(th) + 139 * Math.sin(th) - KY) / SB, tx = (700 - 900) / SB;
  const once = T < tk - 0.5;
  baba({ x: 900, y: KY, egim: once ? 0 : -0.12, ifade: T > tk + 0.3 ? 'gurur' : 'supheli', bak: [-1, 0.5], kolR: once ? KOL.yan[0] : { h: [tx, ty] }, kolL: KOL.yan[1] });
  if (T > tk + 0.2) sesYazi('KLAK!', 560, 1080, { t0: tk + 0.2 });
  POST.sars = T > tk + 0.2 && T < tk + 0.4 ? 0.35 : 0;
};
// 5 — "Gittim, orada oğlanın odası var. Oğlanın odasına girdim,"
CK.oda = (s) => {
  cocukOdasi(); oyunKoltugu(930, 1700); kam([540, 1000, 0.8], [520, 1000, 0.84], s.p);
  abi({ x: 930, y: 1700, otur: 1, elR: telefon, kolR: { h: [-40, -470] }, kolL: { h: [40, -470] }, bak: [0, 1], ifade: 'normal', kulak: 1 });
  kucuk({ x: 200, y: 1440, otur: 1, elL: telefon, kolL: { h: [40, -460] }, kolR: KOL.yan[0], bak: [0.4, 1] });
  const t0 = kz('oğlanın', 1) - 0.4, x = yuruX(1350, 620, t0, t0 + 1.2), y = yuruyor(t0, t0 + 1.2);
  baba({ x, y: 1760, yuru: y, ...(y != null ? { kolR: sallan()[0], kolL: sallan()[1] } : {}), bak: [-1, 0] });
};
// 6 — "konuştuk falan filan."
CK.konus = (s) => {
  cocukOdasi(); oyunKoltugu(930, 1700); kam([600, 1000, 0.86], [600, 1000, 0.9], s.p);
  abi({ x: 930, y: 1700, otur: 1, kolR: { h: [-40, -470] }, kolL: { h: [40, -470] }, elR: telefon, bak: [-0.8, 0], agiz: Math.max(0, Math.sin(T * 13)) * 0.5 * (T % 0.9 < 0.45 ? 1 : 0) });
  kucuk({ x: 200, y: 1440, otur: 1, elL: telefon, kolL: { h: [40, -460] }, bak: [1, 0], ifade: 'mutlu' });
  baba({ x: 560, y: 1760, kolR: [0.5 + Math.sin(T * 7) * 0.2, 1.3], kolL: [0.35, 0.6], bak: [0.6, 0] });
  konusmaBalonu('falan...', 330, 640, 470, 800, { t0: kz('falan') - 0.1 });
  konusmaBalonu('filan!', 830, 700, 760, 840, { t0: kz('filan') });
};
// 7 — "Geldim, kapak açık."
CK.geldim = (s) => {
  mutfak({ aci: 45 }); kam(MUTW, [600, 900, 0.95], s.p);
  const ta = kz('açık'), x = yuruX(-220, 300, s.c.a, ta - 0.1), y = yuruyor(s.c.a, ta - 0.1);
  baba({ x, y: KY, yuru: y, ...(y != null ? { kolR: sallan()[0], kolL: sallan()[1] } : {}), ifade: T > ta ? 'sasir' : 'normal', bak: [1, 0.5], zipla: T > ta ? 40 * Math.max(0, Math.sin((T - ta) * 12)) * (T < ta + 0.3) : 0, ikon: T > ta ? [['!', ta]] : null });
};
// 8 — (kahkaha) şok yakın plan
CK.sok = (s) => {
  mutfak({ aci: 45 }); kam([520, 900, 1.9], [520, 880, 2.15], s.p, cik);
  baba({ x: 520, y: KY, ifade: 'sasir', bak: [0.9, 0.6], kolR: KOL.gogus[0], kolL: [0.2, 0.1], ikon: [['!', s.c.a]] });
  onMasa();
  POST.sars = T < s.c.a + 0.3 ? 0.5 : 0;
};
// 9 — korku ölçer başlıyor
CK.olcer1 = (s) => {
  mutfak({ aci: 45 }); kam([640, 900, 1.15], [640, 900, 1.2], s.p);
  baba({ x: 920, y: KY, ifade: 'korku', bak: [Math.sin(T * 3) > 0 ? -1 : 0.6, 0.3], ter: 1, kolR: KOL.bel[0], kolL: KOL.bel[1] });
  olcer(330, 460 + 0, lerp(0.1, 0.38, yum(s.p * 1.5)), 'KORKU ÖLÇER', { t0: s.c.a + 0.1, s: 1.05 });
};
// 10 — "Kapattım." (yavaşça, şüpheyle)
CK.kapat2 = (s) => {
  const tk = kz('kapattım') + 0.1, g = yum((T - tk) / 0.6), aci = 45 * (1 - g), th = aci * PI / 180;
  mutfak({ aci }); kam([690, 1000, 1.25], [690, 1000, 1.3], s.p);
  const ty = (1492 - 330 * Math.cos(th) + 139 * Math.sin(th) - KY) / SB, tx = (700 - 900) / SB;
  baba({ x: 900, y: KY, egim: -0.12, ifade: 'supheli', bak: [Math.sin(T * 2.5), 0.3], kolR: { h: [tx, ty] }, kolL: KOL.yan[1] });
  if (T > tk + 0.6) sesYazi('KLAK!', 560, 1080, { t0: tk + 0.6 });
};
// 11 — "Salona gittim."
CK.salon = (s) => {
  salon({ saat: 0.33 }); kam([540, 1020, 0.82], [540, 1020, 0.86], s.p);
  const t1 = s.c.a + 0.9;
  if (T < t1) { const x = yuruX(-200, 420, s.c.a, t1); baba({ x, y: 1620, yuru: T * 9, kolR: sallan()[0], kolL: sallan()[1], s: 0.92 }); }
  else baba({ x: 420, y: 1480, otur: 1, s: 0.92, ifade: 'keyif', elL: kumanda, kolL: { h: [80, -440] }, kolR: KOL.yan[0] });
};
// 12 — "Yarım saat, 45 dakika" saat döner
CK.saat = (s) => {
  q.fillStyle = '#dcc9a0'; q.fillRect(-1200, -800, 3480, 3600);
  q.strokeStyle = 'rgba(160,120,70,0.28)'; q.lineWidth = 4; for (let x = -1200; x < 2280; x += 90) for (let y = -800; y < 2800; y += 90) { q.beginPath(); q.moveTo(x, y + 45); q.lineTo(x + 45, y); q.lineTo(x + 90, y + 45); q.lineTo(x + 45, y + 90); q.closePath(); q.stroke(); }
  kam([540, 960, 1], [540, 960, 1.05], s.p);
  saatCiz(540, 900, 300, 0.33 + yum(s.p) * 0.75);
  const g = geri((T - s.c.a - 0.15) / 0.3);
  q.save(); q.translate(540, 470); q.rotate(-0.06); q.scale(g, g); sekil(rr(-230, -60, 460, 120, 20), '#fffaf0', 9); yazi('45 dk sonra', 0, 4, { px: 70, renk: CIZ, cizgi: 0 }); q.restore();
};
// 13 — "tekrar mutfağa geldim. Bir şey oldu."
CK.tekrar = (s) => {
  const tb = kz('bir');
  mutfak({ aci: 45, ortam: T > tb ? 'rgba(20,10,40,0.35)' : null }); kam(MUTW, [600, 900, 0.95], s.p);
  const x = yuruX(-220, 300, s.c.a, tb - 0.15), y = yuruyor(s.c.a, tb - 0.15);
  baba({ x, y: KY, yuru: y, ...(y != null ? { kolR: sallan()[0], kolL: sallan()[1] } : {}), ifade: T > tb ? 'korku' : 'normal', bak: [1, 0.4] });
  POST.vin = T > tb ? 0.75 : 0.35;
};
// 14 — "45 derece açık." korkunç yakın plan
CK.kirk5 = (s) => {
  bulasikYan(lerp(40, 45, yum(s.p)), { yay: (T - s.c.a - 0.1) / 0.4, yayRenk: '#ff4a3a' });
  q.fillStyle = 'rgba(30,10,50,0.35)'; q.fillRect(-1200, -800, 3480, 3600);
  kam([600, 1200, 1.15], [640, 1260, 1.35], s.p, cik);
  POST.vin = 0.85; POST.kirmizi = 0.18;
};
// 15 — sessizlik: titreme
CK.titre = (s) => {
  mutfak({ aci: 45, ortam: 'rgba(20,10,40,0.3)' }); kam([600, 920, 1.3], [600, 900, 1.4], s.p);
  baba({ x: 880, y: KY, ifade: 'korku', titre: 1, ter: 1, solgun: 0.8, bak: [-1, 0.6] });
  POST.vin = 0.7;
};
// 16 — "Ben korkunca memelerimi tutuyorum da."
CK.meme = (s) => {
  const tm = kz('memelerimi');
  mutfak({ aci: 45 }); kam([620, 940, 1.3], [620, 900, 1.5], s.p);
  const tut = T > tm - 0.2;
  baba({ x: 640, y: KY, ifade: 'korku', titre: 1, ter: 1, kolR: tut ? { h: [-75, -515] } : KOL.yan[0], kolL: tut ? { h: [75, -515] } : KOL.yan[1], bak: [0, 0], ikon: tut ? [['ter', tm]] : null });
};
// 17 — (kahkaha) ölçer yükseliyor
CK.olcer2 = (s) => {
  mutfak({ aci: 45 }); kam([620, 900, 1.5], [620, 880, 1.55], s.p);
  baba({ x: 640, y: KY, ifade: 'korku', titre: 1.2, ter: 1, kolR: { h: [-75, -515] }, kolL: { h: [75, -515] } });
  olcer(820, 520, lerp(0.38, 0.7, yum(s.p * 1.4)), 'KORKU ÖLÇER', { t0: s.c.a, s: 0.8 });
  onMasa();
};
// 18 — "Kapattım." (parmak ucuyla, uzaktan)
CK.kapat3 = (s) => {
  const tk = kz('kapattım'), g = yum((T - tk) / 0.5), aci = 45 * (1 - g), th = aci * PI / 180;
  mutfak({ aci }); kam([720, 1000, 1.25], [720, 1000, 1.3], s.p);
  const ty = (1492 - 330 * Math.cos(th) + 139 * Math.sin(th) - KY) / SB, tx = (705 - 990) / SB;
  baba({ x: 990, y: KY, egim: -0.06, ifade: 'korku', goz: 'kapali', titre: 0.5, kolR: { h: [tx, ty] }, kolL: [0.5, 1.2] });
  if (T > tk + 0.5) sesYazi('KLAK!', 560, 1080, { t0: tk + 0.5 });
};
// 19 — "İçeriye girdim. Dedim, 'Oğlum, siz mi açıyorsunuz oğlum bunu?'"
CK.iceri = (s) => {
  cocukOdasi(); oyunKoltugu(930, 1700); kam([560, 1000, 0.82], [560, 1000, 0.9], s.p);
  const t1 = s.c.a + 0.8, x = yuruX(1350, 620, s.c.a, t1);
  abi({ x: 930, y: 1700, otur: 1, kolR: { h: [-40, -470] }, kolL: { h: [40, -470] }, elR: telefon, bak: [-0.8, 0], ifade: T > t1 ? 'sasir' : 'normal' });
  kucuk({ x: 200, y: 1440, otur: 1, elL: telefon, kolL: { h: [40, -460] }, bak: [1, 0], ifade: T > t1 ? 'sasir' : 'normal' });
  baba({ x, y: 1760, yuru: yuruyor(s.c.a, t1), ...(T < t1 ? { kolR: sallan()[0], kolL: sallan()[1] } : { kolR: [1.5, 0.05], kolL: [0.3, 0.8] }), ifade: 'korku', bak: [T < t1 ? -1 : 0.6, 0] });
};
// 20 — "'Yooo' dedi. 'Açıktı, ben de kapattım demin.' dedi."
CK.yoo = (s) => {
  cocukOdasi(); oyunKoltugu(900, 1700); kam([880, 1180, 1.45], [880, 1160, 1.52], s.p);
  const omuz = T < s.c.a + 0.6 ? Math.sin((T - s.c.a) * 10) * 0.2 : 0;
  abi({ x: 900, y: 1700, otur: 1, ifade: 'normal', bak: [-0.6, 0], kolR: [0.9 + omuz, -0.9], kolL: [0.9 + omuz, -0.9] });
  if (T > kz('açıktı')) konusmaBalonu('?', 1080, 540, 1000, 660, { t0: kz('açıktı'), px: 70 });
};
// 21 — "'Ne diyorsun?' dedim, 'Oğlum sen.'"
CK.nediyorsun = (s) => {
  cocukOdasi(); oyunKoltugu(900, 1700); kam([640, 1020, 1.0], [640, 1020, 1.06], s.p);
  abi({ x: 900, y: 1700, otur: 1, ifade: 'sasir', bak: [-1, 0], kolR: { h: [-40, -470] }, kolL: { h: [40, -470] }, ikon: [['!', kz('oğlum') + 0.1]] });
  baba({ x: 450, y: 1760, ifade: 'sasir', bak: [1, 0], kolR: [0.3, 0.2], kolL: [1.3, 0.2], ikon: [['?!', s.c.a + 0.1]] });
};
// 22 — (kahkaha) üçü birbirine sarılıyor
CK.sarilma = (s) => {
  cocukOdasi(); kam([560, 1080, 1.0], [560, 1080, 1.08], s.p);
  baba({ x: 560, y: 1760, ifade: 'korku', titre: 1.4, ter: 1, kolR: { h: [-260, -440] }, kolL: { h: [260, -440] } });
  abi({ x: 330, y: 1750, ifade: 'korku', titre: 1.4, kolL: { h: [180, -470] }, kolR: KOL.yan[0] });
  kucuk({ x: 800, y: 1770, ifade: 'korku', titre: 1.6, kolR: { h: [-200, -420] }, kolL: KOL.yan[1], gozyasi: 1 });
  olcer(850, 430, lerp(0.7, 0.88, yum(s.p)), 'KORKU ÖLÇER', { t0: s.c.a + 0.3, s: 0.75 });
};
// 23 — "Gittik salona." parmak ucunda sıra
CK.yuruyus = (s) => {
  salon(); kam([600, 1020, 0.78], [560, 1020, 0.8], s.p);
  const ilerle = (T - s.c.a) * 560;
  for (const [ad, dx, k] of [['BABA', 0, 0.92], ['ABI', 250, 0.92], ['KUCUK', 460, 0.92]]) {
    const ph = T * 7 + dx;
    kisi(ad, { s: k, x: 820 + dx - ilerle, y: 1760, yuru: ph, ifade: 'korku', bak: [-1, 0], kolR: [1.1, 2.0], kolL: [1.1, 2.0], zipla: Math.abs(Math.sin(ph)) * 20, agiz: 0 });
  }
};
// 24 — "Karımın yanına gittik. Üç erkek."
CK.karim = (s) => {
  salon(); kam([420, 1080, 0.74], [420, 1080, 0.77], s.p);
  anne({ x: 760, y: 1480, otur: 1, ifade: 'normal', elR: telefon, kolR: { h: [-30, -470] }, kolL: { h: [40, -480] }, bak: [-0.6, 0.6] });
  const tu = kz('üç');
  const dik = T > tu;
  for (const [ad, x] of [['BABA', -60], ['ABI', 200], ['KUCUK', 430]]) kisi(ad, { s: 0.95, x, y: 1800, ifade: dik ? 'gurur' : 'korku', agiz: ad === 'BABA' ? ag('BABA') : 0, kolR: dik ? KOL.bel[0] : KOL.yan[0], kolL: dik ? KOL.bel[1] : KOL.yan[1], zipla: dik ? 14 * Math.max(0, Math.sin((T - tu) * 10)) * (T < tu + 0.35) : 0 });
  if (dik) { const g = geri((T - tu) / 0.3); ustte(() => { q.save(); q.translate(190, 700); q.scale(g, g); q.rotate(-0.08); sekil(rr(-220, -60, 440, 120, 20), '#ffd23a', 9); yazi('ÜÇ ERKEK', 0, 4, { px: 70, renk: CIZ, cizgi: 0 }); q.restore(); }); }
};
// 25 — "Dedim, 'Bu bulaşık makinesinin' dedim,"
CK.soru = (s) => {
  salon(); kam([420, 1100, 1.05], [430, 1100, 1.1], s.p);
  anne({ x: 760, y: 1480, otur: 1, elR: telefon, kolR: { h: [-30, -470] }, kolL: { h: [40, -480] }, bak: [-0.4, 0.8] });
  baba({ x: 330, y: 1800, ifade: 'korku', kolR: [1.5, 0.05], kolL: [0.4, 1.0 + Math.sin(T * 6) * 0.2], bak: [1, 0] });
  dusunce(250, 560, 360, 260, 300, 820, () => { q.save(); q.translate(250, 560); q.scale(0.42, 0.42); q.translate(-680, -1330); bulasikOn(560, 1492, 230, 45, false); q.restore(); }, geri((T - s.c.a - 0.2) / 0.3));
};
// 26 — "'kapağını sen mi açıyorsun?'" anne dinliyor
CK.soru2 = (s) => {
  salon(); kam([700, 1000, 1.5], [700, 990, 1.6], s.p);
  const g = yum((T - s.c.a) / 0.6);
  anne({ x: 700, y: 1480, otur: 1, ifade: 'supheli', elR: telefon, kolR: { h: [-30, lerp(-470, -400, g)] }, kolL: { h: [40, -480] }, bak: [-0.5, 0] });
  onMasa('#e8dcc8', '#8a5a3a');
};
// 27 — "'Ne oluyor sizce?' dedi."
CK.neoluyor = (s) => {
  salon(); kam([700, 1000, 1.65], [700, 990, 1.75], s.p);
  anne({ x: 700, y: 1480, otur: 1, ifade: 'yorgun', bak: [-0.4, 0], elL: caybardak, kolL: { h: [90, -560] }, kolR: KOL.yan[0] });
  onMasa('#e8dcc8', '#8a5a3a');
};
// 28 — (kahkaha) üç erkek birbirine bakar
CK.sabir = (s) => {
  salon(); kam([400, 1140, 0.95], [400, 1140, 1.0], s.p);
  const b = Math.sin(T * 3) > 0 ? 1 : -1;
  baba({ x: 180, y: 1800, ifade: 'sasir', bak: [b, 0], agiz: 0 });
  abi({ x: 420, y: 1800, ifade: 'sasir', bak: [-b, 0], agiz: 0, ikon: [['?', s.c.a + 0.2]] });
  kucuk({ x: 640, y: 1810, ifade: 'sasir', bak: [-1, 0], agiz: 0 });
  olcer(820, 560, lerp(0.85, 0.55, yum(s.p)), 'SABIR', { t0: s.c.a + 0.2, s: 0.75, ters: 1 });
};
// 29 — "'Ben' dedim..."
CK.bendedim = (s) => {
  salon(); kam([400, 1080, 1.5], [400, 1070, 1.6], s.p);
  baba({ x: 400, y: 1800, ifade: 'supheli', kolL: [2.5, 0.6], kolR: KOL.yan[0], bak: [0.5, -0.5] });
  onMasa('#e8dcc8', '#8a5a3a');
};
// 30 — (uzun kahkaha) hayal: gece mutfağında hayalet kapağı açıyor
CK.hayal = (s) => {
  salon(); kam([420, 1120, 1.05], [420, 1100, 1.12], s.p);
  baba({ x: 330, y: 1800, ifade: 'korku', ter: 1, kolR: [0.1, 0.1], kolL: [2.4, 0.6], bak: [0.6, -1] });
  abi({ x: 760, y: 1810, ifade: 'korku', titre: 0.6, bak: [-1, -0.6], agiz: 0 });
  const g = geri((T - s.c.a - 0.1) / 0.35);
  dusunce(560, 620, 640, 470, 420, 880, () => {
    q.save(); q.translate(560, 620); q.scale(0.5, 0.5); q.translate(-640, -1280);
    mutfak({ aci: 45 * yum((T - s.c.a - 0.6) / 1.2) }); q.fillStyle = 'rgba(20,20,60,0.45)'; q.fillRect(-500, 0, 2400, 2400);
    hayalet(900, 1180, 1.6, 1); q.restore();
  }, g);
};
// 31 — anne yüzünü kapatır (facepalm)
CK.facepalm = (s) => {
  salon(); kam([700, 1000, 1.5], [700, 990, 1.6], s.p);
  const g = yum((T - s.c.a - 0.3) / 0.5);
  anne({ x: 700, y: 1480, otur: 1, ifade: g > 0.5 ? 'yorgun' : 'sasir', goz: g > 0.5 ? 'kapali' : null, kolR: g > 0 ? { h: [lerp(-120, -10, g), lerp(-500, -850, g)] } : KOL.yan[0], kolL: KOL.yan[1], kolOnde: 1, ikon: g > 0.9 ? [['kizgin', s.c.a + 0.9]] : null });
  olcer(870, 520, lerp(0.55, 0.15, yum((T - s.c.a - 0.6) / 2)), 'SABIR', { t0: s.c.a + 0.6, s: 0.62, ters: 1 });
  onMasa('#e8dcc8', '#8a5a3a');
};
// 32 — "Üç harfliler..." fısıltı
CK.ucharf = (s) => {
  salon(); kam([400, 1100, 1.35], [400, 1090, 1.45], s.p);
  baba({ x: 360, y: 1800, ifade: 'korku', kolR: { h: [-170, -760] }, kolL: KOL.yan[1], bak: [1, 0] });
  ustte(() => hayalet(760, 620, 0.55, 1));
  onMasa('#e8dcc8', '#8a5a3a');
};
// 33 — "'Ben açıyorum.' dedi. 'Ben.'" anne ayağa kalkar
CK.benaciyorum = (s) => {
  salon(); const tb = kz('ben', 1);
  kam([620, 1080, 0.95], [640, 1070, 1.0], (T - s.c.a) / (tb - s.c.a));
  if (T > tb) kam([700, 950, 1.6], [700, 950, 1.7], (T - tb) / 0.4, cik);
  const kalk = yum((T - s.c.a) / 0.5);
  anne({ x: 700, y: lerp(1480, 1560, kalk), otur: 1 - kalk, ifade: 'kizgin', kolR: { h: [-20, -560] }, kolL: KOL.bel[1], ikon: T > tb ? [['kizgin', tb]] : null, kizar: T > tb ? 0.5 : 0 });
  if (T < tb) { baba({ x: 230, y: 1820, ifade: 'sasir', agiz: 0, bak: [1, -0.5] }); kucuk({ x: 1020, y: 1820, ifade: 'sasir', bak: [-1, -0.5] }); }
  POST.sars = T > tb && T < tb + 0.25 ? 0.5 : 0;
};
// 34 — "'O bulaşıklar' dedi,"
CK.yerlesecek = (s) => {
  salon(); kam([560, 1060, 0.92], [560, 1060, 0.96], s.p);
  anne({ x: 820, y: 1560, ifade: 'kizgin', kolR: [1.45 + Math.sin(T * 5) * 0.1, 0.2], kolL: KOL.bel[1], bak: [-1, 0] });
  baba({ x: 470, y: 1820, ifade: 'korku', agiz: 0, s: 0.9, bak: [1, -0.4] });
  kucuk({ x: 200, y: 1830, ifade: 'korku', s: 0.9, bak: [1, -0.4] });
};
// 35 — "'kendi kendine mi yerleşecek yerine?'" sihirli tabaklar
CK.sihir = (s) => {
  mutfak({ aci: 45 }); kam([620, 840, 0.85], [620, 840, 0.9], s.p);
  for (let i = 0; i < 6; i++) {
    const t = kis((T - s.c.a - i * 0.18) / 1.1), x = lerp(675, -300 + (i % 4) * 230 + 115, yum(t)), y = lerp(1300, 420, yum(t)) - Math.sin(t * PI) * 220;
    if (t > 0 && t < 1) { q.save(); q.translate(x, y); q.rotate(t * 6); tabak(false); q.restore(); parilti(x + 50, y - 40, 26); }
  }
  for (let i = 0; i < 5; i++) parilti(300 + i * 140, 900 + Math.sin(T * 3 + i) * 120, 22);
  anne({ x: 960, y: KY, ifade: 'yorgun', kolR: [1.6, 0.6 + Math.sin(T * 8) * 0.3], kolL: KOL.bel[1], bak: [-1, -0.5] });
};
// 36 — sessizlik: üç erkek anlıyor (ampul)
CK.anladik = (s) => {
  salon(); kam([420, 1140, 0.95], [420, 1140, 1.0], s.p);
  for (const [ad, x, d] of [['BABA', 150, 0.1], ['ABI', 420, 0.3], ['KUCUK', 680, 0.5]]) kisi(ad, { s: 0.95, x, y: 1820, ifade: T > s.c.a + d ? 'sasir' : 'korku', agiz: 0, bak: [0, -1], ikon: [['ampul', s.c.a + d]] });
};
// 37 — "Dedik ki 'Söyle bize, söyle.'"
CK.soyle = (s) => {
  salon(); kam([520, 1120, 0.92], [520, 1120, 0.98], s.p);
  anne({ x: 900, y: 1560, ifade: 'yorgun', kolR: KOL.capraz[0], kolL: KOL.capraz[1], agiz: 0, bak: [-1, 0] });
  for (const [ad, x] of [['BABA', 140], ['ABI', 380], ['KUCUK', 590]]) kisi(ad, { s: 0.95, x, y: 1820, ifade: 'uzgun', agiz: ag(ad), kolR: KOL.dua[0], kolL: KOL.dua[1], bak: [1, -0.4], zipla: Math.abs(Math.sin(T * 6 + x)) * 10 });
};
// 38 — "Niye bize bunu böyle anlatıyorsun?"
CK.niye = (s) => {
  salon(); kam([420, 1080, 1.4], [420, 1070, 1.5], s.p);
  baba({ x: 420, y: 1800, ifade: 'uzgun', kolR: [0.9 + Math.sin(T * 5) * 0.15, -0.6], kolL: [0.9 + Math.sin(T * 5) * 0.15, -0.6], bak: [0.6, 0] });
  onMasa('#e8dcc8', '#8a5a3a');
};
// 39 — "Ödümüz g*tümüze girdi." titreyen üçlü
CK.odumuz = (s) => {
  salon(); kam([420, 1120, 0.95], [420, 1120, 1.0], s.p);
  for (const [ad, x] of [['BABA', 150], ['ABI', 420], ['KUCUK', 680]]) kisi(ad, { s: 0.95, x, y: 1820, ifade: 'korku', agiz: ag(ad === 'BABA' ? 'BABA' : 'X'), titre: 1.6, solgun: 0.9, ter: 1, kolR: { h: [-60, -520] }, kolL: { h: [60, -520] } });
  olcer(860, 520, 1, 'KORKU ÖLÇER', { t0: s.c.a, s: 0.72 });
  POST.kirmizi = 0.12 * (0.5 + 0.5 * Math.sin(T * 12));
};
// 40 — "Neden böyle anlatıyorsun sen bize bunu?"
CK.neden = (s) => {
  salon(); kam([560, 1060, 0.95], [560, 1060, 1.0], s.p);
  anne({ x: 860, y: 1560, ifade: 'yorgun', kolR: KOL.capraz[0], kolL: KOL.capraz[1], bak: [-1, 0], agiz: 0 });
  baba({ x: 330, y: 1800, ifade: 'uzgun', kolR: [0.8, -0.5], kolL: [1.4 + Math.sin(T * 6) * 0.2, 0.2], bak: [1, -0.3] });
};
// 41 — "Bulaşıklar yerine koyun deyin."
CK.koyun = (s) => {
  salon(); kam([420, 1080, 1.4], [420, 1070, 1.48], s.p);
  baba({ x: 420, y: 1800, ifade: 'normal', elR: tabak, elL: tabak, kolR: { h: [-120, -480 + Math.sin(T * 5) * 30] }, kolL: { h: [120, -480 - Math.sin(T * 5) * 30] }, bak: [0.4, 0] });
  onMasa('#e8dcc8', '#8a5a3a');
};
// 42 — "Biz erkeğiz." güç pozu
CK.erkegiz = (s) => {
  salon(); kam([420, 1120, 0.95], [420, 1100, 1.02], s.p);
  for (const [ad, x] of [['BABA', 150], ['ABI', 420], ['KUCUK', 680]]) kisi(ad, { s: 0.95, x, y: 1820, ifade: 'gurur', agiz: ad === 'BABA' ? ag('BABA') : 0, kolR: [1.5, 2.2], kolL: [1.5, 2.2] });
  for (let i = 0; i < 6; i++) parilti(60 + i * 160, 760 + (i % 2) * 120, 26, s.c.a + i * 0.08);
};
// 43 — "Bize söyleyeceğin, yapacağız yani." mutfakta zincir
CK.yapacagiz = (s) => {
  mutfak({ aci: 45 * (1 - yum((T - s.c.b + 0.7) / 0.4)) }); kam([600, 860, 0.84], [600, 860, 0.88], s.p);
  const v = (T * 1.4) % 1;
  kucuk({ x: 660, y: KY + 20, elR: v < 0.5 ? tabak : null, kolR: { h: [-120, -480] }, kolL: { h: [180, -500] }, ifade: 'mutlu', agiz: 0 });
  abi({ x: 420, y: KY + 10, elL: v > 0.3 ? tabak : null, kolL: { h: [200, -560] }, kolR: { h: [-200, -620] }, ifade: 'mutlu', agiz: 0 });
  baba({ x: 160, y: KY, elL: tabak, kolL: { h: [200, -700] }, kolR: { h: [-60, -900] }, ifade: 'mutlu', bak: [0, -1] });
  anne({ x: 1020, y: KY, ifade: 'mutlu', kolR: KOL.capraz[0], kolL: KOL.capraz[1], agiz: 0, ikon: [['kalp', s.c.a + 1]] });
};
// 44 — ABONE OL
CK.abone = (s) => {
  mutfak({ aci: 0 }); kam([600, 860, 0.88], [600, 900, 0.92], s.p);
  baba({ x: 120, y: KY, ifade: 'gurur', kolR: [1.5, 2.2], kolL: [1.5, 2.2], agiz: 0 });
  abi({ x: 360, y: KY + 10, ifade: 'mutlu', kolL: [2.7 + Math.sin(T * 9) * 0.3, 0.3] });
  kucuk({ x: 560, y: KY + 20, ifade: 'mutlu', kolR: [2.7 + Math.sin(T * 9) * 0.3, 0.3] });
  anne({ x: 920, y: KY, ifade: 'mutlu', kolR: [2.2, 2.6], kolL: KOL.bel[1], ikon: [['kalp', s.c.a]] });
  POST.abone = kis((T - s.c.a - 0.1) / 0.3); POST.siyah = kis((T - (s.c.b - 0.35)) / 0.3);
};

// ---------- son işlem: doku, ışık, vinyet ----------
let DOKU = null;
function dokuKur() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960; const d = c.getContext('2d'); const im = d.createImageData(540, 960);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() < 0.5 ? 14 : 0; }
  d.putImageData(im, 0, 0); DOKU = c;
}
function sonIslem() {
  q.setTransform(1, 0, 0, 1, 0, 0);
  // yumuşak ışık hüzmesi
  const g = q.createLinearGradient(0, 0, 900, 1200); g.addColorStop(0, 'rgba(255,248,220,0.16)'); g.addColorStop(1, 'rgba(255,248,220,0)');
  q.fillStyle = g; q.beginPath(); q.moveTo(80, -20); q.lineTo(520, -20); q.lineTo(1100, 1500); q.lineTo(560, 1600); q.closePath(); q.fill();
  // sıcak renk
  q.globalCompositeOperation = 'soft-light'; q.fillStyle = 'rgba(255,190,120,0.22)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over';
  if (POST.kirmizi) { q.fillStyle = `rgba(200,0,20,${POST.kirmizi})`; q.fillRect(0, 0, W, H); }
  const v = POST.vin ?? 0.38; const vg = q.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(30,15,5,0)'); vg.addColorStop(1, `rgba(30,15,5,${v})`); q.fillStyle = vg; q.fillRect(0, 0, W, H);
  q.globalAlpha = 0.6; q.drawImage(DOKU, 0, 0, W, H); q.globalAlpha = 1;
}
// ---------- altyazı ----------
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
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.translate(W / 2, 1700); q.scale(s, s); q.globalAlpha = Math.min(1, a * 2);
  sekil(rr(-290, -72, 580, 144, 36), '#e0242a', 10);
  yazi('ABONE OL', -34, 4, { px: 76, renk: '#fff', cizgi: 0 });
  q.translate(212, 0); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(-26, 22); q.quadraticCurveTo(-24, -30, 0, -32); q.quadraticCurveTo(24, -30, 26, 22); q.closePath(); q.fill(); q.beginPath(); q.arc(0, 30, 8, 0, TAU); q.fill();
  q.restore();
}
// ---------- kare ----------
function ciz(t) {
  if (!DOKU) dokuKur();
  T = t; POST = {}; KISILER.length = 0;
  const c = ZAMAN.cekim.find((x) => t >= x.a && t < x.b) || ZAMAN.cekim[ZAMAN.cekim.length - 1];
  S = { t, u: t - c.a, d: c.b - c.a, c }; S.p = kis(S.u / S.d);
  q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = '#000'; q.fillRect(0, 0, W, H);
  // önce kamerayı belirlemek için çekimi bir kez "kuru" çalıştırmak yerine: kamera çekim içinde ayarlanır, çizimden önce uygulanır
  const asil = CK[c.ad];
  KAM = [540, 960, 1];
  kamOnce(asil, S);
  kamUygula();
  asil(S);
  kamUygula(); kisileriCiz();
  for (const f of UST) { kamUygula(); q.save(); f(); q.restore(); } UST.length = 0;
  sonIslem();
  altyazi(t);
  aboneCiz(POST.abone || 0);
  if (POST.siyah) { q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = `rgba(0,0,0,${POST.siyah})`; q.fillRect(0, 0, W, H); }
  return cv.toDataURL('image/jpeg', 0.92);
}
// kamerayı çizimden önce öğrenmek için çekimi çizmeden çalıştır
function kamOnce(f, s) {
  const gercek = q; const sahte = new Proxy({}, { get: (o, k) => (k in gercek && typeof gercek[k] === 'function') ? () => (k === 'measureText' ? { width: 10 } : k.startsWith('create') ? { addColorStop() {} } : undefined) : undefined, set: () => true });
  const yedekQ = q; q = sahte; const yedekPost = { ...POST };
  try { f(s); } finally { q = yedekQ; KISILER.length = 0; UST.length = 0; POST = yedekPost; }
}
window.ciz = ciz;

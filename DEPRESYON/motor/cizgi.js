// KEDİ İNSANI — 2D düz çizgi film motoru (canvas). Karakterler, kediler, köpek, mekânlar, altyazı.
/* global ZAMAN, LOGO */
const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2;
const cv = document.getElementById("c"); let q = cv.getContext("2d");
const kis = (x) => Math.max(0, Math.min(1, x));
const yum = (x) => { x = kis(x); return x * x * (3 - 2 * x); };
const cik = (x) => { x = kis(x); return 1 - Math.pow(1 - x, 3); };
const geri = (x) => { x = kis(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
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
function yildiz(x, y, r, n = 5) { q.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -PI / 2 + i * PI / n, r2 = i % 2 ? r * 0.45 : r; q.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); } q.closePath(); q.fill(); }
function damla(x, y, r, renk = '#8fd6ff') { sekil(() => { q.moveTo(x, y - r * 1.6); q.quadraticCurveTo(x + r, y - r * 0.2, x + r * 0.9, y + r * 0.3); q.arc(x, y + r * 0.3, r * 0.9, 0, PI); q.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.6); }, renk, 5); }
function kalp(x, y, r, renk = '#ff4a6a') { sekil(() => { q.moveTo(x, y + r); q.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.8, y - r * 1.8, x, y - r * 0.6); q.bezierCurveTo(x + r * 0.8, y - r * 1.8, x + r * 2, y - r * 0.4, x, y + r); }, renk, 6); }
function pati(x, y, r, renk = '#ff8aa8') { q.fillStyle = renk; q.beginPath(); q.ellipse(x, y + r * 0.35, r * 0.62, r * 0.5, 0, 0, TAU); q.fill(); for (const [dx, dy] of [[-0.62, -0.25], [-0.22, -0.6], [0.22, -0.6], [0.62, -0.25]]) { q.beginPath(); q.arc(x + dx * r, y + dy * r, r * 0.22, 0, TAU); q.fill(); } }
function renkKar(a, b, t) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join(''); }

// ---------- karakterler ----------
const KAR = {
  GENC: { ten: '#e4ac86', sac: '#1e1818', ust: '#2c2c34', manset: '#222228', alt: '#33415c', ayk: '#e8e4dc', boy: 0.98, basS: 1.02, sakal: 0.35, sacTip: 'daginik', kol: 'uzun', kisaKol: 1, gobek: 1 },
  ARK1: { ten: '#e8b894', sac: '#2a2018', ust: '#8c8e98', manset: '#767882', alt: '#3a3a44', ayk: '#2a1a14', boy: 0.96, basS: 1.02, sakal: 0.25, sacTip: 'daginik', kol: 'uzun', kisaKol: 1 },
  ARK2: { ten: '#efc4a0', sac: '#4a3226', ust: '#f0ece4', manset: '#d8d4cc', alt: '#3a4a68', ayk: '#2a1a14', boy: 0.96, basS: 1.02, sacTip: 'daginik', kol: 'uzun', kisaKol: 1, kirpik: 0 },
  DERT1: { ten: '#e4ac86', sac: '#6a3a24', ust: '#4a8a8a', manset: '#3a7070', alt: '#3a4a68', ayk: '#e8e4dc', boy: 0.97, basS: 1.02, sakal: 0.25, sacTip: 'daginik', kol: 'uzun', kisaKol: 1 },
  KASIF: { ten: '#e8b894', sac: '#3a2a20', ust: '#4f7aa8', manset: '#e8e0d0', alt: '#3a3a44', ayk: '#2a1a14', boy: 0.97, basS: 1.02, sakal: 0.3, sacTip: 'kurk', kurk: '#a89478', kol: 'uzun', kurkYaka: 1, gobek: 1 },
  UZMAN: { ten: '#efc4a0', sac: '#8e8e96', ust: '#e8e4dc', manset: '#cfcac0', alt: '#3a4a68', ayk: '#2a1a14', boy: 0.96, basS: 1.02, sacTip: 'kabarik', kol: 'uzun', gozluk: 1, yaka: 1 },
  HALK1: { ten: '#e4ac86', sac: '#2a2018', ust: '#c2873a', manset: '#a86f2a', alt: '#3a4a68', ayk: '#e8e4dc', boy: 0.98, basS: 1.02, sakal: 0.3, sacTip: 'kasket', kasket: '#6e8a64', kol: 'uzun', kisaKol: 1, biyik: 1 },
  HALK2: { ten: '#efc4a0', sac: '#5a3a2a', ust: '#b8645a', manset: '#9a4e46', alt: '#4a4a58', ayk: '#2a1a14', boy: 0.94, basS: 1.02, sacTip: 'uzun', kol: 'uzun', kisaKol: 1, kirpik: 1, ruj: 1 },
  IMAM: { ten: '#e4b08a', sac: '#3a2a20', ust: '#ece6d8', manset: '#d8d2c4', alt: '#ece6d8', ayk: '#4a3a2a', boy: 0.98, basS: 1.02, sakal: 0.55, sakalR: '120,120,124', sacTip: 'takke', takke: '#f6f2ea', kol: 'uzun', etek: 1, gobek: 1 },
  CEM1: { ten: '#d89c76', sac: '#2a2018', ust: '#8a6a4a', manset: '#6e5238', alt: '#3a3a44', ayk: '#2a1a14', boy: 0.96, basS: 1.02, sakal: 0.5, sacTip: 'takke', takke: '#f6f2ea', kol: 'uzun' },
  CEM2: { ten: '#e8b894', sac: '#2a2018', ust: '#6a7a8a', manset: '#566470', alt: '#3a3a44', ayk: '#2a1a14', boy: 0.95, basS: 1.02, sakal: 0.4, sacTip: 'dazlak', kol: 'uzun', biyik: 1 },
  TEYZE: { ten: '#e9b896', sac: '#3a2418', ust: '#a8657a', manset: '#8e5266', alt: '#4f7f78', ayk: '#2a2020', boy: 0.9, basS: 1.04, sacTip: 'esarp', esarp: '#dfae56', esarpD: '#f8efe0', kol: 'uzun', etek: 1, gobek: 1, desen: 1, kirpik: 1 },
  TEYZEK: { ten: '#e9b896', sac: '#3a2418', ust: '#566072', manset: '#454e5e', alt: '#4a5366', ayk: '#2a2424', boy: 0.9, basS: 1.04, sacTip: 'esarp', esarp: '#3c4254', esarpD: '#6a7288', kol: 'uzun', etek: 1, gobek: 1, kirpik: 1 },
  CN1: { ten: '#e3ab86', sac: '#2a2018', ust: '#6a7384', manset: '#555e6e', alt: '#3e4352', ayk: '#1e1410', boy: 0.96, basS: 1.02, sakal: 0.4, sacTip: 'dazlak', kol: 'uzun' },
  CN2: { ten: '#e8b894', sac: '#2a2018', ust: '#7a6a5e', manset: '#645448', alt: '#3e4352', ayk: '#1e1410', boy: 0.96, basS: 1.02, sakal: 0.3, sacTip: 'kasket', kasket: '#5e5a62', kol: 'uzun', biyik: 1 },
  KIZ: { ten: '#efc4a0', sac: '#4a2e22', ust: '#b8708a', manset: '#9e5c74', alt: '#5a4e7e', ayk: '#2a1a1a', boy: 0.94, basS: 1.03, sacTip: 'uzun', kol: 'uzun', etek: 1, kirpik: 1, ruj: 1 },
  ERKEK: { ten: '#e8b894', sac: '#2e2218', ust: '#3f5578', manset: '#334766', alt: '#2e3a52', ayk: '#2a1a14', boy: 0.97, basS: 1.02, sakal: 0.3, sacTip: 'daginik', kol: 'uzun', yaka: 1 },
  ANNE2: { ten: '#e9b896', sac: '#3a2418', ust: '#6f8a5a', manset: '#5c7449', alt: '#7a5a4a', ayk: '#2a2020', boy: 0.9, basS: 1.04, sacTip: 'esarp', esarp: '#c9a06a', esarpD: '#f4efe0', kol: 'uzun', etek: 1, gobek: 1, kirpik: 1 },
};
const KIRPF = { KIZ: 0.5, ERKEK: 1.6, ANNE2: 2.3, TEYZE: 0.7, TEYZEK: 1.4, CN1: 2.1, CN2: 0.4, DERT1: 1.1, GENC: 0.8, ARK1: 1.9, ARK2: 0.3, KASIF: 0.5, UZMAN: 1.1, HALK1: 2.2, HALK2: 0.9, IMAM: 1.6, CEM1: 2.6, CEM2: 0.2 };
function kirpiyor(ad) { return ((T + (KIRPF[ad] || 0)) % 3.3) < 0.11; }
function konusanKim(t) { for (const [a, b, k] of ZAMAN.konusan) if (t >= a && t < b) return k; return null; }
function ag(ad) { const z = ZAMAN.zarf[Math.floor(T * ZAMAN.fps)] || 0; return konusanKim(T) === ad ? z : 0; }
const IFADE = {
  uyku: { ka: 0, ky: 0, goz: 'kapali', agiz: 'duz' },
  normal: { ka: 0, ky: 0, goz: 'acik', agiz: 'hafif' },
  mutlu: { ka: -0.1, ky: 0.05, goz: 'acik', agiz: 'gulus' },
  keyif: { ka: -0.12, ky: 0.06, goz: 'kapali', agiz: 'gulus' },
  sasir: { ka: -0.15, ky: 0.14, goz: 'buyuk', agiz: 'o' },
  korku: { ka: -0.35, ky: 0.12, goz: 'buyuk', agiz: 'titrek' },
  kizgin: { ka: 0.38, ky: -0.04, goz: 'acik', agiz: 'duz' },
  supheli: { ka: 0, ky: 0, goz: 'yari', agiz: 'yan', tek: 1 },
  duz: { ka: 0.04, ky: -0.02, goz: 'yari', agiz: 'duz' },
  mahcup: { ka: -0.28, ky: 0.06, goz: 'acik', agiz: 'yan' },
  gurur: { ka: 0.12, ky: 0, goz: 'kapali', agiz: 'gulus' },
  uzgun: { ka: -0.3, ky: 0.05, goz: 'acik', agiz: 'uzgun' },
};
function poz(o) {
  return Object.assign({ x: 540, y: 1640, s: 1, kolR: [0.12, 0.08], kolL: [0.12, 0.08], yuru: null, ifade: 'normal', agiz: 0, bak: [0, 0], titre: 0, ter: 0, kizar: 0, otur: 0, egim: 0, basEgim: 0, zipla: 0, elR: null, elL: null, ikon: null, cevir: 1 }, o);
}
const KISILER = [];
function kisi(ad, o) { const p = poz(o); p.ad = ad; KISILER.push(p); return p; }
function kisileriCiz() { KISILER.sort((a, b) => a.y - b.y); for (const p of KISILER) kisiCiz(p); KISILER.length = 0; }
function basKonum(p) { const K = KAR[p.ad], s = p.s * K.boy; return [p.x, p.y - (820 - p.otur * 140) * s - p.zipla, 130 * s * (K.basS || 1)]; }

function kolCiz(K, sag, kol, omX, omY, elde, dy) {
  const yn = sag ? -1 : 1, L1 = 175, L2 = 165, kal = 72;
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
  if (K.kisaKol) {
    cizgi([omX, omY, ex, ey, hx, hy], kal - 6, K.ten);
    const kk = K.kolsuz ? 0.16 : 0.62, kx = lerp(omX, ex, kk), ky = lerp(omY, ey, kk);
    cizgi([omX, omY, kx, ky], kal + 22); cizgi([omX, omY, kx, ky], kal + 6, K.ust);
  } else {
    cizgi([omX, omY, ex, ey, hx, hy], kal, K.ust);
    cizgi([lerp(ex, hx, 0.8), lerp(ey, hy, 0.8), lerp(ex, hx, 0.84), lerp(ey, hy, 0.84)], kal + 2, K.manset);
  }
  sekil(el(hx, hy, 42, 42), K.ten, 8);
  if (elde) { q.save(); q.translate(hx, hy); elde(sag, hx, hy); q.restore(); }
}

function kisiCiz(p) {
  const K = KAR[p.ad], s = p.s * K.boy, R = 130 * (K.basS || 1);
  q.save();
  let x = p.x; if (p.titre) x += gur(T * 2.6, p.x) * p.titre * 9;
  q.translate(x, p.y);
  q.fillStyle = 'rgba(40,30,40,0.16)'; q.beginPath(); q.ellipse(0, 4, 190 * s, 30 * s, 0, 0, TAU); q.fill();
  q.scale(s * p.cevir, s);
  q.translate(0, -p.zipla / s);
  const dy = p.otur * 140, ph = p.yuru, sal = ph == null ? 0 : Math.sin(ph), bob = ph == null ? 0 : Math.abs(Math.cos(ph)) * 10;
  const kal = -330 + dy, om = -640 + dy - bob;
  // bacaklar
  if (K.etek) {
    for (const sx of [-1, 1]) { const a = sx * sal * 18; sekil(el(sx * 54 + a, -14, 56, 24), K.ayk); }
    const etk = () => { q.moveTo(-150, kal - 20); q.lineTo(-175, -30); q.quadraticCurveTo(0, -8, 175, -30); q.lineTo(150, kal - 20); q.closePath(); };
    sekil(etk, K.alt);
    if (K.desen) { q.save(); q.beginPath(); etk(); q.clip(); q.fillStyle = 'rgba(255,255,255,0.5)'; for (let yy = kal; yy < 0; yy += 44) for (let xx = -200 + ((yy / 44) % 2 ? 22 : 0); xx < 200; xx += 44) { q.beginPath(); q.arc(xx, yy, 6, 0, TAU); q.fill(); } q.restore(); q.beginPath(); etk(); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke(); }
    q.fillStyle = 'rgba(255,255,255,0.14)'; for (const sx of [-1, 1]) { q.beginPath(); q.moveTo(sx * 60, kal); q.lineTo(sx * 80, -40); q.lineTo(sx * 70, -40); q.closePath(); q.fill(); }
  } else if (p.otur > 0.5) {
    for (const sx of [-1, 1]) { sekil(rr(sx * 62 - 52, kal - 10, 104, 95, 40), K.alt); sekil(rr(sx * 62 - 42, kal + 60, 84, -kal - 60 - 20, 30), K.alt); sekil(el(sx * 66, -14, 64, 28), K.ayk); }
  } else {
    for (const sx of [-1, 1]) {
      const a = sx * sal * 0.32 + (p.titre ? gur(T * 3, sx) * 0.05 * p.titre : 0);
      q.save(); q.translate(sx * 58, kal); q.rotate(a);
      sekil(rr(-46, -10, 92, -kal - 6, 30), K.alt);
      if (K.ayk === '#f4f0ea') { sekil(el(sx * 10, -kal - 22, 62, 27), K.ayk); cizgi([sx * 10 - 40, -kal - 18, sx * 10 + 40, -kal - 18], 6, '#d84a4a'); }
      else sekil(el(sx * 10, -kal - 22, 64, 28), K.ayk);
      q.restore();
    }
  }
  q.save(); q.translate(0, -bob); q.rotate(p.egim);
  // gövde
  const g = K.gobek ? 20 : 0, dar = p.ad === 'KIZ' ? 14 : 0;
  const govde = () => { q.moveTo(-150 + dar, kal + 20); q.bezierCurveTo(-158 - g + dar * 2, kal - 60, -172 - g * 0.5 + dar, om + 120, -165 + dar, om + 40); q.quadraticCurveTo(-162 + dar, om, -118, om); q.lineTo(118, om); q.quadraticCurveTo(162 - dar, om, 165 - dar, om + 40); q.bezierCurveTo(172 + g * 0.5 - dar, om + 120, 158 + g - dar * 2, kal - 60, 150 - dar, kal + 20); q.closePath(); };
  sekil(rr(-34, om - 62, 68, 80, 14), K.ten);
  sekil(govde, K.ust);
  q.save(); q.beginPath(); govde(); q.clip();
  if (K.triko) { q.strokeStyle = 'rgba(0,0,0,0.1)'; q.lineWidth = 4; for (let xx = -150; xx < 160; xx += 26) { q.beginPath(); q.moveTo(xx, om + 40); q.lineTo(xx, kal + 20); q.stroke(); } q.fillStyle = 'rgba(0,0,0,0.12)'; q.fillRect(-200, kal - 20, 400, 50); }
  if (K.desen) { q.fillStyle = 'rgba(255,255,255,0.5)'; for (let yy = om + 20; yy < kal + 40; yy += 44) for (let xx = -200 + (((yy - om) / 44) % 2 ? 22 : 0); xx < 200; xx += 44) { q.beginPath(); q.arc(xx, yy, 6, 0, TAU); q.fill(); } }
  if (K.hirka) { q.fillStyle = '#e9dfcf'; q.beginPath(); q.moveTo(-40, om); q.lineTo(40, om); q.lineTo(26, kal + 30); q.lineTo(-26, kal + 30); q.fill(); q.fillStyle = 'rgba(80,40,60,0.35)'; for (let i = 0; i < 4; i++) { q.beginPath(); q.arc(0, om + 70 + i * 62, 6, 0, TAU); q.fill(); } q.fillStyle = CIZ; for (let i = 0; i < 3; i++) { q.beginPath(); q.arc(58, om + 100 + i * 80, 8, 0, TAU); q.fill(); } }
  if (K.yelek) {
    q.fillStyle = 'rgba(0,0,0,0.06)'; q.fillRect(-48, om - 10, 96, 800);
    for (let i = 0; i < 4; i++) { q.fillStyle = '#c8bca4'; q.beginPath(); q.arc(0, om + 120 + i * 75, 7, 0, TAU); q.fill(); }
    q.fillStyle = K.yelek; q.fillRect(-260, om - 20, 205, 900); q.fillRect(55, om - 20, 205, 900);
    q.fillStyle = 'rgba(255,255,255,0.12)'; q.fillRect(-150, om + 60, 60, 16); q.fillRect(90, om + 60, 60, 16);
    cizgi([-55, om + 4, -55, kal + 40], 7); cizgi([55, om + 4, 55, kal + 40], 7);
  }
  if (p.ad === 'KIZ') { q.fillStyle = 'rgba(0,0,0,0.12)'; q.fillRect(-200, kal - 10, 400, 34); }
  q.fillStyle = 'rgba(0,0,0,0.08)'; q.fillRect(60, om - 10, 200, 700);
  q.restore();
  q.beginPath(); govde(); q.lineWidth = 8; q.strokeStyle = CIZ; q.lineJoin = 'round'; q.stroke();
  // yaka
  if (K.yaka) {
    sekil(() => { q.moveTo(-4, om + 10); q.lineTo(-48, om - 6); q.lineTo(-42, om + 46); q.closePath(); }, K.yelek ? K.ust : renkKar(K.ust, '#ffffff', 0.25), 6);
    sekil(() => { q.moveTo(4, om + 10); q.lineTo(48, om - 6); q.lineTo(42, om + 46); q.closePath(); }, K.yelek ? K.ust : renkKar(K.ust, '#ffffff', 0.25), 6);
  } else if (K.triko) { q.beginPath(); q.arc(0, om - 8, 46, 0.12 * PI, 0.88 * PI); q.lineWidth = 16; q.strokeStyle = K.manset; q.stroke(); q.beginPath(); q.arc(0, om - 8, 54, 0.14 * PI, 0.86 * PI); q.lineWidth = 6; q.strokeStyle = CIZ; q.stroke(); }
  else if (!K.hirka) { q.beginPath(); q.arc(0, om - 6, 44, 0.15 * PI, 0.85 * PI); q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke(); }
  if (K.kurkYaka) sekil(rr(-120, om - 40, 240, 70, 34), K.manset, 7);
  if (K.kolye) { q.beginPath(); q.arc(0, om - 30, 56, 0.2 * PI, 0.8 * PI); q.lineWidth = 4; q.strokeStyle = '#f0c040'; q.stroke(); sekil(el(0, om + 28, 9, 11), '#f0c040', 4); }
  if (p.gogus) { q.save(); p.gogus(om, kal); q.restore(); }
  // baş
  const hy = om - 180;
  const basCiz = () => { q.save(); q.translate(0, hy + 120); q.rotate(p.basEgim); q.translate(0, -120); basParca(p, K, R); q.restore(); };
  if (!p.kolOnde) basCiz();
  kolCiz(K, true, p.kolR, -148 + dar, om + 38, p.elR, dy - bob);
  kolCiz(K, false, p.kolL, 148 - dar, om + 38, p.elL, dy - bob);
  if (p.kolOnde) basCiz();
  if (p.ust) { q.save(); p.ust(om, kal); q.restore(); }
  q.restore();
  q.restore();
  if (p.ikon) { const [bx, by, br] = basKonum(p); for (const ik of [].concat(p.ikon)) ikon(ik, bx, by, br, p); }
}
function basParca(p, K, R) {
  const f = IFADE[p.ifade] || IFADE.normal;
  const esarp = K.sacTip === 'esarp';
  // arka saç / eşarp
  if (K.sacTip === 'uzun' && !K.topuz) sekil(() => { q.moveTo(-R * 0.9, -R * 0.6); q.bezierCurveTo(-R * 1.35, -R * 0.1, -R * 1.25, R * 1.2, -R * 1.2, R * 1.75); q.quadraticCurveTo(-R * 0.9, R * 1.9, -R * 0.6, R * 1.6); q.lineTo(R * 0.6, R * 1.6); q.quadraticCurveTo(R * 0.9, R * 1.9, R * 1.2, R * 1.75); q.bezierCurveTo(R * 1.25, R * 1.2, R * 1.35, -R * 0.1, R * 0.9, -R * 0.6); q.closePath(); }, K.sac);
  if (K.topuz) { sekil(el(0, -R * 1.12, R * 0.4, R * 0.34), K.sac); cizgi([-R * 0.2, -R * 1.1, R * 0.15, -R * 1.2], 6, 'rgba(255,255,255,0.15)'); }
  if (K.sacTip === 'perma') {
    const pts = []; for (let i = 0; i <= 20; i++) { const a = PI * 0.82 + i / 20 * PI * 1.36; pts.push([Math.cos(a) * R * 1.2, R * 0.12 + Math.sin(a) * R * 1.22]); }
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) pts.push([sx * R * (1.15 - k * 0.04), R * (0.75 + k * 0.32)]);
    q.beginPath(); for (const [x, y] of pts) { q.moveTo(x + R * 0.44, y); q.arc(x, y, R * 0.44, 0, TAU); } q.lineWidth = 16; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = K.sac; q.fill();
    q.strokeStyle = 'rgba(255,220,190,0.22)'; q.lineWidth = 5; for (const [x, y] of pts) { q.beginPath(); q.arc(x, y, R * 0.2, 0.2, 4.2); q.stroke(); }
  }
  if (esarp) {
    const arka = () => { q.moveTo(-R * 1.12, R * 0.2); q.bezierCurveTo(-R * 1.3, -R * 1.25, R * 1.3, -R * 1.25, R * 1.12, R * 0.2); q.bezierCurveTo(R * 1.15, R * 0.9, R * 1.45, R * 1.3, R * 1.35, R * 1.75); q.quadraticCurveTo(0, R * 2.05, -R * 1.35, R * 1.75); q.bezierCurveTo(-R * 1.45, R * 1.3, -R * 1.15, R * 0.9, -R * 1.12, R * 0.2); q.closePath(); };
    sekil(arka, K.esarp);
    q.save(); q.beginPath(); arka(); q.clip(); q.fillStyle = K.esarpD; for (let yy = -R * 1.3; yy < R * 2.1; yy += 38) for (let xx = -R * 1.5 + ((yy / 38) % 2) * 19; xx < R * 1.5; xx += 38) { q.beginPath(); q.arc(xx, yy, 5, 0, TAU); q.fill(); }
    q.fillStyle = 'rgba(0,0,0,0.12)'; q.fillRect(R * 0.3, -R * 2, R * 2, R * 5); q.restore();
  }
  // kulaklar
  if (!esarp) for (const sx of [-1, 1]) sekil(el(sx * R * 0.97, 8, 30, 36), K.ten, 7);
  if (K.kupe && !esarp) for (const sx of [-1, 1]) { sekil(el(sx * R * 0.98, 56, 10, 10), '#f0c040', 5); }
  // kafa
  const yx = esarp ? R * 0.8 : R * 0.96, yy = esarp ? R * 0.9 : R, yc = esarp ? R * 0.06 : 0;
  sekil(el(0, yc, yx, yy), K.ten);
  q.save(); q.beginPath(); q.ellipse(0, yc, yx, yy, 0, 0, TAU); q.clip();
  if (K.sakal) { const sr = K.sakalR || '40,26,18'; q.fillStyle = `rgba(${sr},${K.sakal * 0.55})`; q.beginPath(); q.ellipse(0, R * 0.64, R * 0.92, R * 0.6, 0, 0, TAU); q.fill(); q.fillStyle = `rgba(${sr},${K.sakal * 0.6})`; q.beginPath(); q.ellipse(0, R * 0.42, R * 0.32, R * 0.09, 0, 0, TAU); q.fill(); }
  if (p.kizar) { q.fillStyle = `rgba(230,40,40,${0.45 * p.kizar})`; q.fillRect(-R, -R, 2 * R, 2 * R); }
  q.fillStyle = `rgba(240,110,110,${K.sakal ? 0.12 : 0.28})`; q.beginPath(); q.ellipse(-R * 0.55, R * 0.3, 26, 14, 0, 0, TAU); q.ellipse(R * 0.55, R * 0.3, 26, 14, 0, 0, TAU); q.fill();
  q.restore();
  // ön saç / eşarp önü
  const sr = K.sac;
  if (K.sacTip === 'kabarik') {
    sekil(() => { q.moveTo(-R * 0.98, -R * 0.02); q.bezierCurveTo(-R * 1.08, -R * 0.85, -R * 0.75, -R * 1.25, -R * 0.15, -R * 1.32); q.bezierCurveTo(R * 0.35, -R * 1.5, R * 1.0, -R * 1.35, R * 1.02, -R * 0.85); q.quadraticCurveTo(R * 1.05, -R * 0.4, R * 0.98, -R * 0.02); q.lineTo(R * 0.86, -R * 0.12); q.quadraticCurveTo(R * 0.82, -R * 0.5, R * 0.5, -R * 0.6); q.quadraticCurveTo(0, -R * 0.68, -R * 0.5, -R * 0.56); q.quadraticCurveTo(-R * 0.82, -R * 0.5, -R * 0.86, -R * 0.12); q.closePath(); }, sr);
    cizgi([-R * 0.2, -R * 1.15, R * 0.45, -R * 1.28], 7, 'rgba(255,255,255,0.18)');
  } else if (K.sacTip === 'daginik') sekil(() => { q.moveTo(-R * 0.98, -R * 0.1); q.lineTo(-R * 1.1, -R * 0.75); q.lineTo(-R * 0.75, -R * 0.95); q.lineTo(-R * 0.6, -R * 1.3); q.lineTo(-R * 0.2, -R * 1.08); q.lineTo(R * 0.1, -R * 1.38); q.lineTo(R * 0.35, -R * 1.05); q.lineTo(R * 0.8, -R * 1.18); q.lineTo(R * 0.8, -R * 0.85); q.lineTo(R * 1.1, -R * 0.65); q.lineTo(R * 0.95, -R * 0.1); q.lineTo(R * 0.7, -R * 0.4); q.lineTo(R * 0.4, -R * 0.42); q.lineTo(R * 0.15, -R * 0.3); q.lineTo(-R * 0.1, -R * 0.45); q.lineTo(-R * 0.45, -R * 0.38); q.lineTo(-R * 0.75, -R * 0.45); q.closePath(); }, sr);
  else if (K.sacTip === 'uzun') {
    sekil(() => { q.moveTo(-R * 1.0, R * 0.5); q.bezierCurveTo(-R * 1.12, -R * 0.6, -R * 0.75, -R * 1.18, 0, -R * 1.16); q.bezierCurveTo(R * 0.78, -R * 1.18, R * 1.12, -R * 0.6, R * 1.0, R * 0.5); q.quadraticCurveTo(R * 0.9, R * 0.1, R * 0.84, -R * 0.3); q.quadraticCurveTo(R * 0.6, -R * 0.55, R * 0.1, -R * 0.62); q.quadraticCurveTo(-R * 0.5, -R * 0.62, -R * 0.84, -R * 0.1); q.quadraticCurveTo(-R * 0.92, R * 0.2, -R * 1.0, R * 0.5); q.closePath(); }, sr);
    cizgi([-R * 0.5, -R * 0.95, R * 0.1, -R * 1.05], 8, 'rgba(255,255,255,0.2)');
  } else if (K.sacTip === 'kasket') {
    for (const sx of [-1, 1]) sekil(() => { q.moveTo(sx * R * 0.95, -R * 0.45); q.lineTo(sx * R * 0.97, R * 0.08); q.lineTo(sx * R * 0.82, -R * 0.08); q.lineTo(sx * R * 0.8, -R * 0.45); q.closePath(); }, sr, 6);
    const kr = K.kasket, tepe = () => { q.moveTo(-R * 1.05, -R * 0.5); q.bezierCurveTo(-R * 1.16, -R * 1.36, R * 1.14, -R * 1.42, R * 1.07, -R * 0.5); q.quadraticCurveTo(0, -R * 0.7, -R * 1.05, -R * 0.5); q.closePath(); };
    sekil(tepe, kr);
    q.save(); q.beginPath(); tepe(); q.clip(); q.strokeStyle = 'rgba(0,0,0,0.14)'; q.lineWidth = 4; for (let i = -8; i < 9; i++) { q.beginPath(); q.moveTo(i * 30, -R * 1.5); q.lineTo(i * 30 + 60, -R * 0.4); q.stroke(); } q.restore();
    sekil(() => { q.moveTo(-R * 1.0, -R * 0.52); q.quadraticCurveTo(0, -R * 0.78, R * 1.0, -R * 0.52); q.quadraticCurveTo(R * 0.94, -R * 0.36, 0, -R * 0.42); q.quadraticCurveTo(-R * 0.94, -R * 0.36, -R * 1.0, -R * 0.52); q.closePath(); }, renkKar(kr, '#000000', 0.28));
  } else if (K.sacTip === 'dazlak') {
    q.fillStyle = 'rgba(60,40,30,0.08)'; q.beginPath(); q.ellipse(0, -R * 0.55, R * 0.8, R * 0.4, 0, PI, TAU); q.fill();
    q.fillStyle = 'rgba(255,255,255,0.32)'; q.beginPath(); q.ellipse(-R * 0.32, -R * 0.74, R * 0.24, R * 0.09, -0.4, 0, TAU); q.fill();
  } else if (K.sacTip === 'kurk') {
    const kr = K.kurk;
    for (const sx of [-1, 1]) sekil(rr(sx * R * 0.96 - R * 0.24, -R * 0.42, R * 0.48, R * 1.0, R * 0.2), kr, 7);
    sekil(() => { q.moveTo(-R * 1.06, -R * 0.36); q.bezierCurveTo(-R * 1.16, -R * 1.5, R * 1.16, -R * 1.5, R * 1.06, -R * 0.36); q.closePath(); }, kr);
    sekil(rr(-R * 1.1, -R * 0.66, R * 2.2, R * 0.36, R * 0.17), renkKar(kr, '#ffffff', 0.18), 7);
    q.strokeStyle = 'rgba(0,0,0,0.18)'; q.lineWidth = 4; for (let i = -4; i <= 4; i++) { q.beginPath(); q.moveTo(i * R * 0.22, -R * 0.62); q.lineTo(i * R * 0.22 + 6, -R * 0.34); q.stroke(); }
    q.fillStyle = 'rgba(255,255,255,0.92)'; q.beginPath(); q.ellipse(-R * 0.12, -R * 1.12, R * 0.48, R * 0.1, -0.06, 0, TAU); q.fill();
  } else if (K.sacTip === 'takke') {
    for (const sx of [-1, 1]) sekil(() => { q.moveTo(sx * R * 0.95, -R * 0.4); q.lineTo(sx * R * 0.97, R * 0.02); q.lineTo(sx * R * 0.84, -R * 0.06); q.lineTo(sx * R * 0.82, -R * 0.4); q.closePath(); }, K.sac, 6);
    const tk = () => { q.moveTo(-R * 0.86, -R * 0.5); q.bezierCurveTo(-R * 0.92, -R * 1.3, R * 0.92, -R * 1.3, R * 0.86, -R * 0.5); q.quadraticCurveTo(0, -R * 0.66, -R * 0.86, -R * 0.5); q.closePath(); };
    sekil(tk, K.takke);
    q.save(); q.beginPath(); tk(); q.clip(); q.strokeStyle = 'rgba(0,0,0,0.13)'; q.lineWidth = 4; for (let i = -6; i <= 6; i++) { q.beginPath(); q.moveTo(i * 24, -R * 1.3); q.lineTo(i * 24 + 14, -R * 0.5); q.stroke(); } q.restore();
  } else if (K.sacTip === 'kel') {
    for (const sx of [-1, 1]) sekil(() => { q.moveTo(sx * R * 0.97, R * 0.05); q.quadraticCurveTo(sx * R * 1.06, -R * 0.55, sx * R * 0.72, -R * 0.78); q.lineTo(sx * R * 0.62, -R * 0.62); q.quadraticCurveTo(sx * R * 0.86, -R * 0.4, sx * R * 0.84, R * 0.02); q.closePath(); }, '#8a8078', 6);
    q.fillStyle = 'rgba(255,255,255,0.28)'; q.beginPath(); q.ellipse(-R * 0.3, -R * 0.72, R * 0.22, R * 0.09, -0.4, 0, TAU); q.fill();
  } else if (esarp) {
    sekil(() => { q.moveTo(-R * 0.98, R * 0.45); q.bezierCurveTo(-R * 1.1, -R * 1.12, R * 1.1, -R * 1.12, R * 0.98, R * 0.45); q.lineTo(R * 0.8, R * 0.3); q.bezierCurveTo(R * 0.82, -R * 0.75, -R * 0.82, -R * 0.75, -R * 0.8, R * 0.3); q.closePath(); }, K.esarp);
    q.save(); q.beginPath(); q.moveTo(-R * 0.98, R * 0.45); q.bezierCurveTo(-R * 1.1, -R * 1.12, R * 1.1, -R * 1.12, R * 0.98, R * 0.45); q.lineTo(R * 0.8, R * 0.3); q.bezierCurveTo(R * 0.82, -R * 0.75, -R * 0.82, -R * 0.75, -R * 0.8, R * 0.3); q.closePath(); q.clip();
    q.fillStyle = K.esarpD; for (let yy = -R * 1.2; yy < R * 0.6; yy += 38) for (let xx = -R * 1.2 + ((yy / 38) % 2) * 19; xx < R * 1.2; xx += 38) { q.beginPath(); q.arc(xx, yy, 5, 0, TAU); q.fill(); }
    q.restore();
    cizgi([-R * 0.72, -R * 0.42, 0, -R * 0.6, R * 0.72, -R * 0.42], 6, 'rgba(0,0,0,0.15)');
    // çene altı düğüm
    sekil(el(R * 0.2, R * 1.0, 26, 18, 0.4), K.esarp, 6); sekil(el(R * 0.42, R * 1.1, 22, 14, -0.3), K.esarp, 6);
  }
  if (K.sacTip === 'perma') {
    const on = []; for (let i = 0; i < 7; i++) { const a = PI * 1.08 + i / 6 * PI * 0.84; on.push([Math.cos(a) * R * 0.86, -R * 0.08 + Math.sin(a) * R * 0.78]); }
    q.beginPath(); for (const [x, y] of on) { q.moveTo(x + R * 0.27, y); q.arc(x, y, R * 0.27, 0, TAU); } q.lineWidth = 12; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = K.sac; q.fill();
    q.strokeStyle = 'rgba(255,220,190,0.25)'; q.lineWidth = 4; for (const [x, y] of on) { q.beginPath(); q.arc(x, y, R * 0.12, 0.3, 4.4); q.stroke(); }
  }
  if (K.kulaklik) {
    q.beginPath(); q.arc(0, -R * 0.05, R * 1.06, PI * 1.08, PI * 1.92); q.lineWidth = 30; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 16; q.strokeStyle = '#3a3a42'; q.stroke();
    if (K.kulaklikMik) { q.beginPath(); q.moveTo(-R * 0.98, R * 0.25); q.quadraticCurveTo(-R * 0.9, R * 0.75, -R * 0.32, R * 0.72); q.lineWidth = 14; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 6; q.strokeStyle = '#4a4a52'; q.stroke(); sekil(el(-R * 0.3, R * 0.72, 14, 12), '#2a2a2e', 5); }
    for (const sx of [-1, 1]) { sekil(rr(sx * R * 1.02 - R * 0.2, -R * 0.32, R * 0.4, R * 0.66, R * 0.16), '#2e2e34', 8); cizgi([sx * R * 1.02, -R * 0.2, sx * R * 1.02, R * 0.22], 7, '#b8433a'); }
  }
  // kaşlar
  const kasY = -R * (0.36 + f.ky), kasRenk = esarp ? '#4a2e22' : '#1e1410';
  for (const sx of [-1, 1]) {
    let a = f.ka; if (f.tek && sx === 1) a = -0.25;
    const yy2 = kasY - (f.tek && sx === 1 ? R * 0.1 : 0);
    q.save(); q.translate(sx * R * 0.36, yy2); q.rotate(-sx * a); cizgi([-R * 0.17, 0, R * 0.17, 0], K.kirpik ? 10 : 14, kasRenk); q.restore();
  }
  // gözler
  const gy = -R * 0.04, bx = p.bak[0] * 10, by = p.bak[1] * 8;
  const goz = (kirpiyor(p.ad) && ['acik', 'buyuk'].includes(f.goz) && !p.goz) ? 'kirp' : (p.goz || f.goz);
  for (const sx of [-1, 1]) {
    const gx = sx * R * 0.36;
    if (goz === 'kapali') { q.beginPath(); q.arc(gx, gy + 6, 22, 1.15 * PI, 1.85 * PI); q.lineWidth = 9; q.strokeStyle = CIZ; q.stroke(); continue; }
    if (goz === 'kirp') { cizgi([gx - 22, gy + 4, gx + 22, gy + 4], 9); continue; }
    const r = goz === 'buyuk' ? 37 : 30;
    sekil(el(gx, gy, r * 0.92, r), '#fff', 7);
    q.fillStyle = CIZ; q.beginPath(); q.arc(gx + bx, gy + by + (goz === 'yari' ? 7 : 0), goz === 'buyuk' ? 11 : 13, 0, TAU); q.fill();
    q.fillStyle = '#fff'; q.beginPath(); q.arc(gx + bx + 4, gy + by - 4 + (goz === 'yari' ? 7 : 0), 3.5, 0, TAU); q.fill();
    if (goz === 'yari') { q.save(); q.beginPath(); q.ellipse(gx, gy, r * 0.92 + 4, r + 4, 0, 0, TAU); q.clip(); q.fillStyle = K.ten; q.fillRect(gx - r - 4, gy - r - 4, 2 * r + 8, r + 2); q.restore(); cizgi([gx - r * 0.95, gy - 2, gx + r * 0.95, gy - 2], 8); }
    if (K.kirpik) cizgi([gx + sx * r * 0.7, gy - r * 0.62, gx + sx * r * 1.08, gy - r * 0.95], 6);
  }
  if (K.gozluk) { for (const sx of [-1, 1]) { q.beginPath(); q.arc(sx * R * 0.36, gy, 44, 0, TAU); q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke(); } cizgi([-R * 0.36 + 44, gy - 4, R * 0.36 - 44, gy - 4], 7); }
  if (p.gozyasi) for (const sx of [-1, 1]) { const gg = (T * 1.3 + (sx > 0 ? 0.5 : 0)) % 1; q.globalAlpha = 1 - gg; sekil(el(sx * R * 0.36, gy + 30 + gg * 60, 8, 12), '#6ac8ff', 0); q.globalAlpha = 1; }
  // burun
  sekil(el(0, R * 0.2, R * 0.13, R * 0.11), renkKar(K.ten, '#b06a4a', 0.35), 7);
  // ağız
  const my = R * (esarp ? 0.56 : 0.56), a = p.agiz, dud = K.ruj ? '#a8323e' : '#7a1e22';
  q.lineCap = 'round';
  if (a > 0.06) {
    const rx = R * (0.15 + 0.07 * a), ry = R * (0.05 + 0.2 * a);
    sekil(el(0, my, rx, ry), dud, 7);
    q.save(); q.beginPath(); q.ellipse(0, my, rx, ry, 0, 0, TAU); q.clip(); q.fillStyle = '#e8707a'; q.beginPath(); q.ellipse(0, my + ry * 0.8, rx * 0.7, ry * 0.55, 0, 0, TAU); q.fill(); if (a > 0.45) { q.fillStyle = '#fff'; q.fillRect(-rx, my - ry, 2 * rx, ry * 0.32); } q.restore();
  } else if (f.agiz === 'gulus') { sekil(() => { q.moveTo(-R * 0.3, my - 10); q.quadraticCurveTo(0, my + R * 0.32, R * 0.3, my - 10); q.closePath(); }, dud, 7); q.save(); q.beginPath(); q.moveTo(-R * 0.3, my - 10); q.quadraticCurveTo(0, my + R * 0.32, R * 0.3, my - 10); q.clip(); q.fillStyle = '#fff'; q.fillRect(-R * 0.3, my - 12, R * 0.6, 14); q.restore(); }
  else if (f.agiz === 'o') sekil(el(0, my + 4, R * 0.1, R * 0.13), dud, 7);
  else if (f.agiz === 'titrek') { const pts = []; for (let i = 0; i <= 6; i++) pts.push(-R * 0.24 + i * R * 0.08, my + (i % 2 ? -8 : 8)); cizgi(pts, 7); }
  else if (f.agiz === 'duz') cizgi([-R * 0.16, my + 2, R * 0.16, my + 2], 8);
  else if (f.agiz === 'yan') cizgi([-R * 0.14, my + 6, R * 0.2, my - 6], 8);
  else if (f.agiz === 'uzgun') { q.beginPath(); q.arc(0, my + R * 0.22, R * 0.2, 1.2 * PI, 1.8 * PI); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke(); }
  else { q.beginPath(); q.arc(0, my - R * 0.12, R * 0.17, 0.25 * PI, 0.75 * PI); q.lineWidth = 8; q.strokeStyle = K.ruj ? dud : CIZ; q.stroke(); }
  if (K.biyik) for (const sx of [-1, 1]) sekil(el(sx * R * 0.2, R * 0.4, R * 0.24, R * 0.1, sx * 0.3), K.sac, 6);
  if (p.pece > 0) { const o = (1 - p.pece) * R * 1.1; q.save(); q.beginPath(); q.ellipse(0, yc, yx + 3, yy + 3, 0, 0, TAU); q.clip(); sekil(() => { q.moveTo(-R * 1.1, R * 0.1 + o); q.quadraticCurveTo(0, R * 0.36 + o, R * 1.1, R * 0.1 + o); q.lineTo(R * 1.1, R * 1.4); q.lineTo(-R * 1.1, R * 1.4); q.closePath(); }, K.esarp, 7); q.restore(); }
  if (p.ter) for (let i = 0; i < 2; i++) { const gg = (T * 0.9 + i * 0.5) % 1; q.globalAlpha = Math.min(1, (1 - gg) * 2) * p.ter; damla((i ? -1 : 1) * R * 0.98, -R * 0.4 + gg * 70, 20); q.globalAlpha = 1; }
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
  else if (ad === 'kalp') { for (let i = 0; i < 3; i++) { const v = (u * 0.7 + i / 3) % 1; q.globalAlpha = 1 - v; kalp(bx + (i - 1) * 90 + Math.sin(v * 9 + i) * 20, ust - v * 160, 26); } q.globalAlpha = 1; }
  else if (ad === 'nota') { for (let i = 0; i < 3; i++) { const v = (u * 0.5 + i / 3) % 1; q.globalAlpha = Math.min(1, (1 - v) * 2.5); nota(bx + br * 0.9 + v * 130 + Math.sin(v * 8 + i) * 20, by + br * 0.2 - v * 240, 1 + i * 0.15); } q.globalAlpha = 1; }
  else if (ad === 'ter') { damla(bx + br * 1.05, by - br * 0.6 + (u * 60) % 40, 24); }
  q.restore();
}
function sesYazi(m, x, y, o = {}) { const g = geri((T - (o.t0 || 0)) / 0.25); if (g <= 0) return; yazi(m, x, y, { px: o.px || 110, renk: o.renk || '#ffd23a', cizgi: o.cizgi || 16, rot: o.rot ?? -0.1, s: g }); }
function etiket(m, x, y, o = {}) {   // yuvarlak köşeli rozet yazı
  const g = geri((T - (o.t0 || 0)) / 0.3); if (g <= 0) return;
  q.save(); q.translate(x, y); q.rotate(o.rot ?? -0.04); q.scale(g, g);
  q.font = `900 ${o.px || 64}px Nunito`; const w = q.measureText(m).width + 80, h = (o.px || 64) + 46;
  sekil(rr(-w / 2, -h / 2, w, h, h / 2), o.zemin || '#ffd23a', 9);
  yazi(m, 0, 3, { px: o.px || 64, renk: o.renk || CIZ, cizgi: 0 });
  q.restore();
}
function dusunce(x, y, w, h, kx, ky, ic, g = 1) {
  if (g <= 0) return;
  q.save(); q.translate(x, y); q.scale(g, g); q.translate(-x, -y);
  for (let i = 0; i < 3; i++) { const t = (i + 1) / 4; sekil(el(lerp(kx, x, t), lerp(ky, y + h / 2, t), 16 + i * 10, 14 + i * 9), '#fff', 7); }
  const bulut = () => { const n = 12; for (let i = 0; i <= n; i++) { const a = i / n * TAU; const px = x + Math.cos(a) * w / 2, py = y + Math.sin(a) * h / 2; q.moveTo(px + 60, py); q.arc(px, py, 70, 0, TAU); } q.moveTo(x + w / 2, y); q.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); };
  q.beginPath(); bulut(); q.lineWidth = 16; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = '#fff'; q.fill();
  q.save(); q.beginPath(); q.ellipse(x, y, w / 2 + 20, h / 2 + 20, 0, 0, TAU); q.clip(); ic(); q.restore();
  q.restore();
}
function parilti(x, y, r, t0 = 0) { const v = kis((T - t0) / 0.4); if (v <= 0) return; q.save(); q.translate(x, y); q.rotate(T * 2); const k = v * (1 - Math.abs(Math.sin(T * 6)) * 0.3); q.scale(k, k); q.fillStyle = '#fff6a0'; q.strokeStyle = CIZ; q.lineWidth = 5; yildiz(0, 0, r, 4); q.stroke(); q.restore(); }

// ---------- hayvanlar ----------
const KEDI = { turuncu: ['#f0a24a', '#c8742a'], tekir: ['#b8a890', '#6e6050'], siyah: ['#3a3438', '#22201f'], beyaz: ['#f6f2ea', '#d8d0c4'], gri: ['#9aa0aa', '#6a707a'] };
// oturan kedi (önden). x,y = taban
function kedi(x, y, s, o = {}) {
  const [r1, r2] = KEDI[o.renk || 'turuncu'], ph = T * 3 + (o.faz || 0);
  q.save(); q.translate(x, y); q.scale(s * (o.cevir || 1), s);
  if (o.golge !== 0) { q.fillStyle = 'rgba(40,30,40,0.15)'; q.beginPath(); q.ellipse(0, 2, 90, 16, 0, 0, TAU); q.fill(); }
  // kuyruk
  const kq = Math.sin(ph) * 0.5;
  q.beginPath(); q.moveTo(50, -20); q.bezierCurveTo(130, -10, 140 + kq * 30, -90, 110 + kq * 60, -150); q.lineWidth = 38; q.strokeStyle = CIZ; q.lineCap = 'round'; q.stroke(); q.lineWidth = 24; q.strokeStyle = r1; q.stroke();
  // gövde
  sekil(() => { q.moveTo(-70, 0); q.bezierCurveTo(-90, -80, -60, -150, 0, -150); q.bezierCurveTo(60, -150, 90, -80, 70, 0); q.closePath(); }, r1);
  if (o.renk === 'tekir' || o.renk === 'turuncu') { q.save(); q.beginPath(); q.moveTo(-70, 0); q.bezierCurveTo(-90, -80, -60, -150, 0, -150); q.bezierCurveTo(60, -150, 90, -80, 70, 0); q.clip(); q.strokeStyle = r2; q.lineWidth = 10; for (let i = 0; i < 3; i++) { q.beginPath(); q.moveTo(-80, -40 - i * 34); q.quadraticCurveTo(-50, -30 - i * 34, -40, -50 - i * 34); q.stroke(); q.beginPath(); q.moveTo(80, -40 - i * 34); q.quadraticCurveTo(50, -30 - i * 34, 40, -50 - i * 34); q.stroke(); } q.restore(); }
  sekil(el(0, -50, 34, 50), o.renk === 'siyah' ? '#4a4448' : '#fbf6ee', 0);
  for (const sx of [-1, 1]) sekil(el(sx * 30, -8, 24, 14), r1, 6);
  // baş
  q.save(); q.translate(0, -175); q.rotate(o.egim || Math.sin(ph * 0.4) * 0.06);
  for (const sx of [-1, 1]) { sekil(() => { q.moveTo(sx * 30, -50); q.lineTo(sx * 72, -100); q.lineTo(sx * 78, -30); q.closePath(); }, r1, 7); q.fillStyle = '#f4a0a8'; q.beginPath(); q.moveTo(sx * 42, -50); q.lineTo(sx * 68, -82); q.lineTo(sx * 70, -42); q.closePath(); q.fill(); }
  sekil(el(0, 0, 82, 68), r1);
  if (o.renk === 'tekir' || o.renk === 'turuncu') { cizgi([0, -66, 0, -40], 9, r2); cizgi([-24, -62, -18, -40], 8, r2); cizgi([24, -62, 18, -40], 8, r2); }
  const gk = o.goz || (((T + (o.faz || 0)) % 2.7) < 0.12 ? 'kapali' : 'acik');
  for (const sx of [-1, 1]) {
    if (gk === 'kapali' || gk === 'mutlu') { q.beginPath(); q.arc(sx * 30, -2, 14, 1.15 * PI, 1.85 * PI); q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke(); }
    else { sekil(el(sx * 30, -4, 17, 20), '#d8f07a', 5); q.fillStyle = CIZ; q.beginPath(); q.ellipse(sx * 30 + (o.bak || 0) * 6, -4, 6, 15, 0, 0, TAU); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(sx * 30 + 4, -10, 3.5, 0, TAU); q.fill(); }
  }
  q.fillStyle = '#f07a8a'; q.beginPath(); q.moveTo(-9, 20); q.lineTo(9, 20); q.lineTo(0, 30); q.closePath(); q.fill();
  q.beginPath(); q.moveTo(0, 30); q.quadraticCurveTo(-6, 42, -16, 38); q.moveTo(0, 30); q.quadraticCurveTo(6, 42, 16, 38); q.lineWidth = 5; q.strokeStyle = CIZ; q.stroke();
  for (const sx of [-1, 1]) for (const dy of [-6, 8]) cizgi([sx * 44, 26 + dy * 0.5, sx * 100, 20 + dy], 3, 'rgba(43,29,22,0.7)');
  q.restore();
  q.restore();
}
// yiyen kedi (yandan, başı kaba eğik)
function kediYiyor(x, y, s, o = {}) {
  const [r1, r2] = KEDI[o.renk || 'tekir'], ph = T * 3 + (o.faz || 0);
  q.save(); q.translate(x, y); q.scale(s * (o.cevir || 1), s);
  q.fillStyle = 'rgba(40,30,40,0.15)'; q.beginPath(); q.ellipse(0, 2, 120, 16, 0, 0, TAU); q.fill();
  q.beginPath(); q.moveTo(-90, -60); q.quadraticCurveTo(-170, -80, -160 + Math.sin(ph) * 20, -170); q.lineWidth = 34; q.strokeStyle = CIZ; q.lineCap = 'round'; q.stroke(); q.lineWidth = 21; q.strokeStyle = r1; q.stroke();
  for (const lx of [-70, -40, 50, 80]) sekil(rr(lx - 14, -50, 28, 52, 12), r1, 6);
  sekil(el(0, -70, 110, 50), r1);
  if (r2) { q.save(); q.beginPath(); q.ellipse(0, -70, 110, 50, 0, 0, TAU); q.clip(); q.strokeStyle = r2; q.lineWidth = 10; for (let i = -2; i <= 2; i++) { q.beginPath(); q.moveTo(i * 36, -122); q.quadraticCurveTo(i * 36 + 10, -95, i * 36, -80); q.stroke(); } q.restore(); }
  const bb = Math.sin(T * 9 + (o.faz || 0)) * 5;
  q.save(); q.translate(105, -48 + bb);
  for (const sx of [-1, 1]) sekil(() => { q.moveTo(sx * 18 - 10, -30); q.lineTo(sx * 30 - 8, -74); q.lineTo(sx * 40, -26); q.closePath(); }, r1, 6);
  sekil(el(0, 0, 50, 42), r1);
  q.beginPath(); q.arc(18, -4, 10, 1.15 * PI, 1.85 * PI); q.lineWidth = 6; q.strokeStyle = CIZ; q.stroke();
  sekil(el(44, 14, 7, 6), '#f07a8a', 0);
  q.restore();
  q.restore();
}
function mama(x, y, s = 1) { q.save(); q.translate(x, y); q.scale(s, s); sekil(() => { q.moveTo(-60, -34); q.lineTo(60, -34); q.lineTo(46, 0); q.lineTo(-46, 0); q.closePath(); }, '#e85a5a', 7); q.fillStyle = '#a8683a'; for (let i = 0; i < 9; i++) { q.beginPath(); q.arc(-44 + i * 11, -38 - (i % 3) * 4, 8, 0, TAU); q.fill(); } q.restore(); }
// köpek (yandan). x,y = taban, cevir: -1 sola bakar
function kopek(x, y, s, o = {}) {
  const ph = o.yuru ? T * 12 : 0, kuy = Math.sin(T * 22) * 0.5;
  q.save(); q.translate(x, y); q.scale(s * (o.cevir || 1), s);
  q.fillStyle = 'rgba(40,30,40,0.15)'; q.beginPath(); q.ellipse(0, 2, 150, 18, 0, 0, TAU); q.fill();
  const r1 = '#c8935a', r2 = '#8a5a30';
  // kuyruk
  q.save(); q.translate(-110, -150); q.rotate(-0.6 + kuy); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(-30, -40, -20, -80); q.lineWidth = 30; q.strokeStyle = CIZ; q.lineCap = 'round'; q.stroke(); q.lineWidth = 18; q.strokeStyle = r1; q.stroke(); q.restore();
  // bacaklar
  for (const [lx, f] of [[-80, 0], [-50, PI], [60, PI], [90, 0]]) { const a = Math.sin(ph + f) * 0.4; q.save(); q.translate(lx, -110); q.rotate(a); sekil(rr(-17, 0, 34, 104, 14), lx === -50 || lx === 60 ? r2 : r1, 7); q.restore(); }
  sekil(el(0, -140, 130, 62), r1);
  sekil(el(30, -120, 50, 34), '#f2e2c8', 0);
  // baş
  q.save(); q.translate(130, -210 + Math.sin(T * 8) * 3);
  sekil(el(0, 0, 66, 60), r1);
  sekil(el(56, 24, 48, 32), '#f2e2c8');
  sekil(el(98, 10, 16, 13), CIZ, 0);
  sekil(() => { q.moveTo(-30, -40); q.bezierCurveTo(-90, -40, -80, 40, -50, 50); q.quadraticCurveTo(-30, 10, -20, -36); q.closePath(); }, r2, 7);
  sekil(el(14, -14, 14, 16), '#fff', 5); q.fillStyle = CIZ; q.beginPath(); q.arc(18, -12, 8, 0, TAU); q.fill();
  if (o.dil !== 0) sekil(() => { q.moveTo(60, 46); q.quadraticCurveTo(70, 82 + Math.sin(T * 14) * 6, 84, 50); q.closePath(); }, '#f07a8a', 5);
  q.restore();
  q.restore();
}

// ---------- eşyalar (el içinde) ----------
function rakiBardak(sag) { q.save(); q.translate(sag ? 8 : -8, -60); sekil(rr(-20, -70, 40, 130, 8), 'rgba(250,250,245,0.95)', 6); q.fillStyle = 'rgba(200,220,240,0.6)'; q.fillRect(-14, -60, 10, 110); q.restore(); }
function bavul(sag) { q.save(); q.translate(0, 40); sekil(rr(-26, -20, 52, 26, 10), null, 8); sekil(rr(-95, 0, 190, 140, 16), '#a8472e', 8); cizgi([-95, 50, 95, 50], 6); for (const sx of [-60, 60]) sekil(rr(sx - 8, 0, 16, 140, 4), '#e8c060', 4); q.restore(); }
function kap(sag) { q.save(); q.translate(sag ? 30 : -30, 20); sekil(() => { q.moveTo(-60, -30); q.lineTo(60, -30); q.lineTo(44, 10); q.lineTo(-44, 10); q.closePath(); }, '#4a8ad8', 7); q.fillStyle = '#a8683a'; for (let i = 0; i < 8; i++) { q.beginPath(); q.arc(-38 + i * 11, -34 - (i % 3) * 4, 8, 0, TAU); q.fill(); } q.restore(); }
function ayranBardak(sag) { q.save(); q.translate(sag ? 10 : -10, -40); sekil(() => { q.moveTo(-28, -50); q.lineTo(28, -50); q.lineTo(22, 40); q.lineTo(-22, 40); q.closePath(); }, '#fbfbf4', 6); q.fillStyle = 'rgba(255,255,255,0.9)'; q.fillRect(-24, -50, 48, 12); q.restore(); }
function tabela(m, renk = '#2f6e48') { return (om) => { const y = om - 470 - Math.sin(T * 3) * 4; cizgi([-150, y - 40, 0, y - 120, 150, y - 40], 5); sekil(rr(-215, y - 40, 430, 92, 14), renk, 8); yazi(m, 0, y + 6, { px: 42, renk: '#ffd86a', cizgi: 0 }); }; }

// ---------- mekânlar ----------
function gok(ust, alt, yy = 1500) { const g = q.createLinearGradient(0, -800, 0, yy); g.addColorStop(0, ust); g.addColorStop(1, alt); q.fillStyle = g; q.fillRect(-1200, -800, 3480, yy + 800); }
function bulut(x, y, s) { q.save(); q.translate(x, y); q.scale(s, s); q.fillStyle = 'rgba(255,255,255,0.92)'; q.beginPath(); q.arc(0, 0, 60, 0, TAU); q.arc(70, -20, 75, 0, TAU); q.arc(150, 0, 55, 0, TAU); q.arc(80, 25, 60, 0, TAU); q.fill(); q.restore(); }
function agac(x, y, s, renk = '#5aa84a') { q.save(); q.translate(x, y); q.scale(s, s); sekil(rr(-26, -260, 52, 262, 14), '#8a5a32'); for (const [dx, dy, r] of [[-80, -300, 110], [80, -310, 110], [0, -400, 130], [0, -270, 110]]) sekil(el(dx, dy, r, r * 0.9), renk); q.fillStyle = 'rgba(255,255,255,0.15)'; q.beginPath(); q.arc(-40, -440, 40, 0, TAU); q.fill(); q.restore(); }
function bank(x, y) {   // park bankı; y = oturma yüzeyinin zemin hizası
  for (const dx of [-330, 330]) sekil(rr(x + dx - 16, y - 400, 32, 400, 8), '#3a3a40');
  for (let i = 0; i < 3; i++) sekil(rr(x - 380, y - 520 + i * 56, 760, 40, 10), '#c87a3a', 7);
  ustte(() => sekil(rr(x - 400, y - 214, 800, 46, 12), '#b86a2e', 7));
}
function park(o = {}) {
  gok('#8fd0f4', '#e4f4fb', 1300);
  bulut(-80 + T * 3, 180, 1); bulut(700 - T * 2, 330, 0.8);
  // uzak şehir
  q.fillStyle = '#b8cfe0'; for (const [x, w, h] of [[-300, 160, 420], [-120, 120, 520], [20, 180, 360], [230, 130, 600], [380, 200, 430], [600, 140, 540], [760, 190, 380], [970, 150, 500], [1140, 200, 420]]) { q.fillRect(x, 1250 - h, w, h + 50); }
  q.fillStyle = 'rgba(255,255,255,0.4)'; for (const [x, h] of [[-120, 520], [230, 600], [600, 540], [970, 500]]) for (let yy = 1270 - h; yy < 1200; yy += 50) for (let k = 0; k < 3; k++) q.fillRect(x + 16 + k * 34, yy, 18, 26);
  q.fillStyle = '#8cc46a'; q.fillRect(-1200, 1240, 3480, 1200);
  q.fillStyle = '#7ab85a'; q.beginPath(); q.moveTo(-1200, 1300); for (let x = -1200; x < 2300; x += 120) q.quadraticCurveTo(x + 60, 1260, x + 120, 1300); q.lineTo(2300, 1400); q.lineTo(-1200, 1400); q.fill();
  agac(-120, 1290, 0.9, '#4e9a42'); agac(1180, 1300, 1, '#5aa84a'); agac(980, 1260, 0.6, '#6ab452');
  // yol
  q.fillStyle = '#e8d6b0'; q.beginPath(); q.moveTo(-1200, 1560); q.quadraticCurveTo(540, 1500, 2300, 1560); q.lineTo(2300, 2400); q.lineTo(-1200, 2400); q.fill();
  q.strokeStyle = 'rgba(160,120,70,0.35)'; q.lineWidth = 4; for (let x = -1100; x < 2300; x += 160) { q.beginPath(); q.moveTo(x, 1620); q.lineTo(x + 70, 1625); q.stroke(); }
  // lamba direği
  cizgi([60, 1560, 60, 820], 24); cizgi([60, 1560, 60, 820], 12, '#3a4a5a'); sekil(rr(20, 760, 80, 80, 20), '#fff3b0');
  for (let i = 0; i < 6; i++) { const fx = -60 + i * 230 + ((i * 53) % 70); q.fillStyle = ['#ff7a8a', '#ffd23a', '#fff'][i % 3]; q.beginPath(); q.arc(fx, 1360 + (i % 2) * 30, 10, 0, TAU); q.fill(); }
  if (o.bank !== 0) bank(540, 1640);
}
function koyAvlu(o = {}) {
  gok('#9ad4f4', '#fff1d8', 1250);
  q.fillStyle = '#fff6c0'; q.beginPath(); q.arc(980, 200, 80, 0, TAU); q.fill();
  bulut(100 + T * 2, 160, 0.9);
  // tepeler
  q.fillStyle = '#9cc87a'; q.beginPath(); q.moveTo(-1200, 1000); q.quadraticCurveTo(-300, 700, 300, 960); q.quadraticCurveTo(800, 760, 1500, 980); q.quadraticCurveTo(2000, 800, 2300, 1000); q.lineTo(2300, 1400); q.lineTo(-1200, 1400); q.fill();
  q.fillStyle = '#86b866'; q.beginPath(); q.moveTo(-1200, 1150); q.quadraticCurveTo(0, 950, 700, 1120); q.quadraticCurveTo(1400, 980, 2300, 1150); q.lineTo(2300, 1400); q.lineTo(-1200, 1400); q.fill();
  // ev
  const ex = o.evX ?? 120;
  sekil(rr(ex, 620, 640, 620, 4), '#f4ead6');
  q.fillStyle = 'rgba(160,120,80,0.15)'; for (let i = 0; i < 6; i++) q.fillRect(ex + 30 + i * 100, 700 + (i % 3) * 140, 60, 24);
  sekil(() => { q.moveTo(ex - 60, 640); q.lineTo(ex + 320, 400); q.lineTo(ex + 700, 640); q.closePath(); }, '#c8553a');
  q.strokeStyle = 'rgba(0,0,0,0.15)'; q.lineWidth = 5; for (let i = 1; i < 5; i++) { q.beginPath(); q.moveTo(ex - 60 + i * 76, 640 - i * 48); q.lineTo(ex + 700 - i * 76, 640 - i * 48); q.stroke(); }
  sekil(rr(ex + 470, 420, 60, 120, 4), '#a8452e');
  // kapı + pencere
  sekil(rr(ex + 70, 880, 180, 360, 8), '#8a5a32'); sekil(el(ex + 220, 1070, 10, 10), '#e8c060', 4);
  cizgi([ex + 160, 890, ex + 160, 1230], 5, 'rgba(0,0,0,0.25)');
  sekil(rr(ex + 360, 760, 220, 200, 6), '#8fd0f4'); cizgi([ex + 470, 760, ex + 470, 960], 8, '#f4ead6'); cizgi([ex + 360, 860, ex + 580, 860], 8, '#f4ead6');
  sekil(rr(ex + 340, 956, 260, 56, 8), '#b06a3a');
  for (let i = 0; i < 4; i++) { sekil(el(ex + 375 + i * 60, 940, 26, 22), '#e8384a', 5); }
  if (o.kediYasak) { const g = geri((T - o.kediYasak) / 0.3); if (g > 0) { q.save(); q.translate(ex + 160, 800); q.scale(g, g); sekil(el(0, 0, 58, 58), '#fff', 8); q.save(); q.scale(0.32, 0.32); q.translate(0, 120); kediKafa(); q.restore(); q.beginPath(); q.arc(0, 0, 50, 0, TAU); q.moveTo(-35, -35); q.lineTo(35, 35); q.lineWidth = 12; q.strokeStyle = '#e8282e'; q.stroke(); q.restore(); } }
  // taş duvar
  for (let i = 0; i < 18; i++) { const xx = 800 + (i % 6) * 70, yy = 1120 + Math.floor(i / 6) * 44; sekil(rr(xx, yy, 66, 40, 12), ['#c8c0b0', '#b8b0a0', '#d4ccbc'][i % 3], 5); }
  for (let i = 0; i < 18; i++) { const xx = -560 + (i % 6) * 70, yy = 1120 + Math.floor(i / 6) * 44; sekil(rr(xx, yy, 66, 40, 12), ['#c8c0b0', '#b8b0a0', '#d4ccbc'][i % 3], 5); }
  agac(1060, 1250, 1.1, '#5a9e42');
  // avlu toprağı
  q.fillStyle = '#e2cfa2'; q.fillRect(-1200, 1240, 3480, 1300);
  q.fillStyle = 'rgba(150,110,60,0.25)'; for (let i = 0; i < 40; i++) { q.beginPath(); q.ellipse((i * 137) % 2400 - 700, 1300 + (i * 71) % 600, 14, 6, 0, 0, TAU); q.fill(); }
  q.fillStyle = '#8cc46a'; for (let i = 0; i < 14; i++) { const gx = (i * 211) % 1600 - 300, gy = 1260 + (i * 37) % 80; q.beginPath(); q.moveTo(gx, gy); q.lineTo(gx + 8, gy - 26); q.lineTo(gx + 16, gy); q.lineTo(gx + 24, gy - 20); q.lineTo(gx + 32, gy); q.fill(); }
}
function kediKafa() { sekil(el(0, -120, 80, 66), '#f0a24a', 8); for (const sx of [-1, 1]) sekil(() => { q.moveTo(sx * 30, -170); q.lineTo(sx * 72, -220); q.lineTo(sx * 78, -150); q.closePath(); }, '#f0a24a', 8); }
function daire(o = {}) {
  q.fillStyle = '#cfe2d6'; q.fillRect(-1200, -800, 3480, 2300);
  q.fillStyle = 'rgba(255,255,255,0.25)'; for (let x = -1200; x < 2300; x += 140) q.fillRect(x, -800, 70, 2300);
  // pencere (şehir)
  sekil(rr(-60, 300, 420, 560, 10), '#f4f0e6');
  const g = q.createLinearGradient(0, 320, 0, 840); g.addColorStop(0, '#8fd0f4'); g.addColorStop(1, '#e8f6ff'); q.fillStyle = g; q.fillRect(-40, 320, 380, 520);
  q.fillStyle = '#a8c4d8'; for (const [x, w, h] of [[-40, 90, 260], [60, 70, 340], [140, 110, 220], [260, 80, 300]]) q.fillRect(x, 840 - h, w, h);
  cizgi([150, 320, 150, 840], 12, '#f4f0e6'); q.lineWidth = 7; q.strokeStyle = CIZ; q.strokeRect(-40, 320, 380, 520);
  sekil(rr(-100, 250, 500, 40, 10), '#e8a8a0'); q.fillStyle = 'rgba(240,150,150,0.75)'; q.fillRect(-90, 290, 70, 640); q.fillRect(330, 290, 70, 640);
  // kitaplık
  sekil(rr(820, 340, 360, 760, 8), '#e8dcc4');
  for (let i = 0; i < 4; i++) { cizgi([830, 520 + i * 190, 1170, 520 + i * 190], 10, '#b89a6a'); for (let k = 0; k < 7; k++) { const h = 110 + ((k * 37 + i * 13) % 50); sekil(rr(850 + k * 40, 512 + i * 190 - h, 34, h, 4), ['#e0575b', '#4a8ad8', '#f0c040', '#5aa84a', '#8a5ae8'][(k + i) % 5], 5); } }
  // çerçeveler
  if (o.cerceve !== 0) { sekil(rr(470, 360, 150, 190, 6), '#8a5a3a'); q.fillStyle = '#f4d8b0'; q.fillRect(486, 376, 118, 158); sekil(el(545, 440, 30, 34), '#d8b088', 4); sekil(rr(500, 480, 90, 50, 20), '#5a5a6a', 4); }
  // bitki
  sekil(rr(-160, 1260, 150, 240, 20), '#e8e0d0'); for (const [dx, a] of [[-40, -0.6], [0, -0.1], [40, 0.5], [-20, -0.3], [20, 0.25]]) { q.save(); q.translate(-85, 1270); q.rotate(a); sekil(el(0, -150, 34, 120), '#4e9a42', 6); q.restore(); }
  // kedi ağacı
  if (o.kediAgaci !== 0) { const kx = o.kediAgaci || 980; sekil(rr(kx - 20, 1000, 40, 500, 10), '#e8d0a0'); q.strokeStyle = 'rgba(150,110,60,0.6)'; q.lineWidth = 4; for (let y = 1010; y < 1490; y += 18) { q.beginPath(); q.moveTo(kx - 20, y); q.lineTo(kx + 20, y + 8); q.stroke(); } sekil(rr(kx - 110, 990, 220, 40, 14), '#c8a8e0'); sekil(rr(kx - 130, 1460, 260, 44, 14), '#c8a8e0'); }
  // zemin (parke) + halı
  q.fillStyle = '#d9a86c'; q.fillRect(-1200, 1500, 3480, 1200);
  q.strokeStyle = '#c08a50'; q.lineWidth = 5; for (let i = -20; i <= 20; i++) { q.beginPath(); q.moveTo(540 + i * 130, 1500); q.lineTo(540 + i * 480, 2700); q.stroke(); }
  sekil(el(540, 1740, 560, 120), '#f0b8c8', 0); sekil(el(540, 1740, 480, 96), '#f8d8e0', 0);
}
function sokak(o = {}) {
  gok('#a6dcf6', '#eef8ff', 1000);
  const kx = o.kay || 0;
  q.save(); q.translate(-kx, 0);
  const renk = ['#f0c890', '#e8a08a', '#b8d0a8', '#f4e0b0', '#c8b8e0', '#f0b0a0'];
  for (let i = -4; i < 14; i++) {
    const x = i * 420, r = renk[(i + 40) % renk.length];
    sekil(rr(x, 120 + (i % 2) * 60, 420, 1300, 0), r, 7);
    for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) { sekil(rr(x + 50 + k * 190, 260 + (i % 2) * 60 + j * 200, 130, 140, 6), '#8fc8ec', 6); cizgi([x + 115 + k * 190, 260 + (i % 2) * 60 + j * 200, x + 115 + k * 190, 400 + (i % 2) * 60 + j * 200], 5, '#fff'); }
    // dükkân
    sekil(rr(x + 30, 1000, 360, 420, 4), '#6a8aa8'); q.fillStyle = 'rgba(255,255,255,0.35)'; q.fillRect(x + 50, 1030, 150, 380);
    const tente = ['#e8484a', '#3a8a5a', '#f0a030'][(i + 30) % 3];
    q.save(); q.beginPath(); q.rect(x + 10, 930, 400, 80); q.clip(); for (let k = 0; k < 8; k++) { q.fillStyle = k % 2 ? '#fff' : tente; q.fillRect(x + 10 + k * 50, 930, 50, 80); } q.restore();
    q.strokeStyle = CIZ; q.lineWidth = 7; q.strokeRect(x + 10, 930, 400, 80);
  }
  q.restore();
  q.fillStyle = '#c8c4bc'; q.fillRect(-1200, 1420, 3480, 1200);
  q.strokeStyle = 'rgba(0,0,0,0.12)'; q.lineWidth = 5; for (let x = -1200 - (kx % 160); x < 2300; x += 160) { q.beginPath(); q.moveTo(x, 1420); q.lineTo(x - 120, 2600); q.stroke(); }
  for (let y = 1500; y < 2600; y += 110) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
}
function duz(r1, r2) {
  q.fillStyle = r1; q.fillRect(-1200, -800, 3480, 3600);
  q.save(); q.translate(540, 820); q.rotate(T * 0.08); q.fillStyle = r2; for (let i = 0; i < 16; i++) { q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, 2600, i * TAU / 16, i * TAU / 16 + TAU / 32); q.closePath(); q.fill(); } q.restore();
}
function zeminSerit(renk, y = 1640) { q.fillStyle = renk; q.fillRect(-1200, y, 3480, 1400); cizgi([-1200, y, 2300, y], 8); }

// mini portre (çerçeve içi): tip 'kiz' (zengin aile) / 'koy' (bizim aile)
function minyon(x, y, s, tip) {
  q.save(); q.translate(x, y); q.scale(s, s);
  if (tip === 'baba') { sekil(rr(-60, 40, 120, 90, 30), '#3a3a48', 6); sekil(el(0, 0, 46, 50), '#efc09a', 6); sekil(() => { q.moveTo(-46, -10); q.quadraticCurveTo(-40, -58, 0, -58); q.quadraticCurveTo(40, -58, 46, -10); q.lineTo(30, -30); q.lineTo(-30, -30); q.closePath(); }, '#9a9aa0', 5); for (const sx of [-1, 1]) { q.beginPath(); q.arc(sx * 18, 0, 13, 0, TAU); q.lineWidth = 4; q.strokeStyle = CIZ; q.stroke(); } cizgi([-5, 0, 5, 0], 4); cizgi([-10, 26, 10, 26], 4); sekil(() => { q.moveTo(-8, 44); q.lineTo(8, 44); q.lineTo(4, 100); q.lineTo(-4, 100); q.closePath(); }, '#c8343a', 3); }
  else if (tip === 'hanim') { sekil(el(0, -6, 56, 62), '#c8a060', 0); sekil(rr(-60, 40, 120, 90, 30), '#5a8ac8', 6); sekil(el(0, 0, 44, 50), '#f4d0b0', 6); sekil(() => { q.moveTo(-46, 10); q.quadraticCurveTo(-44, -58, 0, -56); q.quadraticCurveTo(44, -58, 46, 10); q.lineTo(32, -26); q.lineTo(-32, -26); q.closePath(); }, '#d8b070', 5); for (const sx of [-1, 1]) { q.fillStyle = CIZ; q.beginPath(); q.arc(sx * 16, -2, 5, 0, TAU); q.fill(); } q.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { q.beginPath(); q.arc(-30 + i * 10, 52 + Math.sin(i * 0.5) * 4, 5, 0, TAU); q.fill(); } q.beginPath(); q.arc(0, 18, 12, 0.2 * PI, 0.8 * PI); q.lineWidth = 4; q.strokeStyle = CIZ; q.stroke(); }
  else if (tip === 'koyBaba') { sekil(rr(-60, 40, 120, 90, 30), '#6a4a30', 6); sekil(el(0, 0, 46, 50), '#e2a882', 6); sekil(() => { q.moveTo(-50, -16); q.bezierCurveTo(-54, -70, 54, -72, 50, -16); q.closePath(); }, '#6e675c', 5); for (const sx of [-1, 1]) { q.fillStyle = CIZ; q.beginPath(); q.arc(sx * 16, 0, 5, 0, TAU); q.fill(); sekil(el(sx * 10, 22, 13, 6, sx * 0.3), '#3a2a22', 0); } }
  else if (tip === 'koyAnne') { sekil(() => { q.moveTo(-58, 10); q.bezierCurveTo(-66, -80, 66, -80, 58, 10); q.lineTo(64, 120); q.lineTo(-64, 120); q.closePath(); }, '#4f8a5a', 6); sekil(rr(-60, 50, 120, 80, 30), '#8a4c5e', 6); sekil(el(0, 4, 38, 44), '#ebb892', 6); for (const sx of [-1, 1]) { q.fillStyle = CIZ; q.beginPath(); q.arc(sx * 14, 0, 5, 0, TAU); q.fill(); } q.beginPath(); q.arc(0, 16, 12, 0.2 * PI, 0.8 * PI); q.lineWidth = 4; q.strokeStyle = CIZ; q.stroke(); }
  q.restore();
}
function cerceve(x, y, w, h, renk, ic, o = {}) {
  sekil(rr(x - w / 2 - 22, y - h / 2 - 22, w + 44, h + 44, 10), renk, 8);
  q.fillStyle = o.zemin || '#f6ecd8'; q.fillRect(x - w / 2, y - h / 2, w, h);
  q.save(); q.beginPath(); q.rect(x - w / 2, y - h / 2, w, h); q.clip(); ic(); q.restore();
  q.lineWidth = 6; q.strokeStyle = CIZ; q.strokeRect(x - w / 2, y - h / 2, w, h);
}
function rakiSofra(x, y, s) {
  q.save(); q.translate(x, y); q.scale(s, s);
  sekil(rr(-260, -20, 520, 40, 10), '#c8874a'); cizgi([-200, 20, -220, 200], 18); cizgi([200, 20, 220, 200], 18);
  sekil(el(-60, -32, 110, 22), '#fff', 6); for (let i = 0; i < 2; i++) { q.save(); q.translate(-90 + i * 60, -46); sekil(el(0, 0, 40, 16), '#9ab8c8', 5); sekil(() => { q.moveTo(36, 0); q.lineTo(56, -14); q.lineTo(56, 14); q.closePath(); }, '#9ab8c8', 5); q.restore(); }
  for (const bx of [110, 170]) { sekil(rr(bx - 18, -150, 36, 128, 6), 'rgba(250,250,245,0.95)', 6); }
  sekil(rr(200, -220, 50, 200, 12), '#dff0e8', 6); sekil(rr(214, -262, 22, 50, 6), '#dff0e8', 6); sekil(rr(204, -150, 42, 60, 4), '#e8484a', 4);
  sekil(el(-200, -34, 40, 16), '#e85a3a', 5);
  q.restore();
}
function kolaSise(x, y, s = 1, o = {}) {
  q.save(); q.translate(x, y); q.scale(s, s); q.rotate(o.rot || 0);
  sekil(() => { q.moveTo(-14, -200); q.lineTo(14, -200); q.lineTo(16, -140); q.bezierCurveTo(44, -110, 30, -70, 34, -40); q.bezierCurveTo(40, -10, 34, 0, 30, 0); q.lineTo(-30, 0); q.bezierCurveTo(-34, 0, -40, -10, -34, -40); q.bezierCurveTo(-30, -70, -44, -110, -16, -140); q.closePath(); }, '#4a2418', 6);
  sekil(rr(-36, -96, 72, 40, 4), '#e02a2a', 5); yazi('KOLA', 0, -76, { px: 22, renk: '#fff', cizgi: 0 });
  sekil(rr(-18, -212, 36, 16, 4), '#e02a2a', 4);
  q.restore();
}
function masa(x, y) { sekil(rr(x - 230, y - 330, 460, 40, 10), '#b07a44'); for (const dx of [-190, 190]) sekil(rr(x + dx - 14, y - 292, 28, 292, 6), '#8a5a32'); q.fillStyle = 'rgba(255,255,255,0.7)'; q.fillRect(x - 230, y - 330, 460, 12); }
function tabure(x, y) { sekil(rr(x - 80, y - 200, 160, 30, 10), '#8a5a32'); for (const dx of [-60, 60]) sekil(rr(x + dx - 10, y - 172, 20, 172, 6), '#6a4022'); }
function caybardak(x, y, s = 1) { q.save(); q.translate(x, y); q.scale(s, s); sekil(() => { q.moveTo(-20, -70); q.lineTo(20, -70); q.quadraticCurveTo(8, -36, 18, 0); q.lineTo(-18, 0); q.quadraticCurveTo(-8, -36, -20, -70); }, 'rgba(200,60,30,0.85)', 6); sekil(el(0, 4, 32, 9), '#e8e8f0', 5); q.restore(); }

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
const UST = [];
const ustte = (f) => UST.push(f);
const _sar = (f) => (...a) => { UST.push(() => f(...a)); };
sesYazi = _sar(sesYazi); dusunce = _sar(dusunce); parilti = _sar(parilti); etiket = _sar(etiket);

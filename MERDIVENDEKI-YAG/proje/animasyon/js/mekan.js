/* MERDİVENDEKİ YAĞ — mekânlar: konak holü (merdiven), yatak odası, yemek odası
   Mekân birimi metre. Her mekân 3B kutu; tüm kamera açıları aynı geometriden çizilir.
   Dünya: x sağ, y yukarı, z ileri (kameradan uzağa). */
'use strict';
const MK = '#2b211d'; // mekân kontur rengi
function lwOlc(kz) { return 2.3 / Math.sqrt(kz || 1); }
function gorunur(K, p, n) { return (K.x - p[0]) * n[0] + (K.y - p[1]) * n[1] + (K.z - p[2]) * n[2] > 0; }
function polyDaire(x, y, z, r, n) { const o = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; o.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r]); } return o; }

/* ---------- ortak oda kabuğu ----------
   o: { x0,x1,z0,z1,h, duvar, duvarK (yan), desen, lambri (y), lambriR, zemin, zeminK, tavan, onDuvar (kamera ters bakarken) } */
function desenliDuvar(ctx, K, pts, eksen, sabit, a0, a1, b0, b1, renk, alfa, tip) {
  const e = K.cok(pts); if (!e) return;
  ctx.save(); cokgen(ctx, e); ctx.clip();
  ctx.fillStyle = renk; ctx.strokeStyle = renk; ctx.globalAlpha = alfa;
  const ad = 0.26;
  for (let a = a0 + ad / 2, j = 0; a < a1; a += ad, j++) for (let b = b0 + 0.16, i = 0; b < b1 - 0.06; b += 0.3, i++) {
    const aa = a + (i % 2) * ad / 2;
    const P = eksen === 'z' ? [aa, b, sabit] : [sabit, b, aa];
    const c = K.kamUzay(P[0], P[1], P[2]); if (c[2] < 0.2) continue;
    const s = K.f / c[2] * 0.03; const [x, y] = K.ekran(c);
    if (tip === 'damla') { // küçük çiçek motifi
      ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * 0.7, y, x, y + s * 0.5); ctx.quadraticCurveTo(x - s * 0.7, y, x, y - s); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y + s * 0.85, s * 0.18, 0, TAU); ctx.fill();
    } else if (tip === 'nokta') { ctx.beginPath(); ctx.arc(x, y, s * 0.22, 0, TAU); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(x, y - s * 0.8); ctx.lineTo(x + s * 0.55, y); ctx.lineTo(x, y + s * 0.8); ctx.lineTo(x - s * 0.55, y); ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
}
function odaKabuk(ctx, K, lw, o) {
  const { x0, x1, z0, z1, h } = o;
  K.ciz(ctx, [[x0, h, z0 - 1], [x0, h, z1], [x1, h, z1], [x1, h, z0 - 1]], o.tavan, MK, lw);
  K.ciz(ctx, [[x0, 0, z0 - 1], [x1, 0, z0 - 1], [x1, 0, z1], [x0, 0, z1]], o.zemin, MK, lw);
  const ze = K.cok([[x0, 0, z0 - 1], [x1, 0, z0 - 1], [x1, 0, z1], [x0, 0, z1]]);
  if (ze) {
    ctx.save(); cokgen(ctx, ze); ctx.clip();
    for (let x = x0; x <= x1; x += 0.16) K.cizgi(ctx, [x, 0, z0 - 1], [x, 0, z1], o.zeminK, lw * 0.5);
    for (let z = z0 - 1, i = 0; z < z1; z += 0.7, i++) for (let x = x0 + (i % 3) * 0.05; x < x1; x += 0.48) K.cizgi(ctx, [x, 0, z], [x + 0.16, 0, z], o.zeminK, lw * 0.45);
    ctx.restore();
  }
  const duvarlar = [
    { p: [[x0, 0, z1], [x0, h, z1], [x1, h, z1], [x1, 0, z1]], eksen: 'z', s: z1, a0: x0, a1: x1, r: o.duvar, n: [0, 0, -1] },            // arka
    { p: [[x0, 0, z0 - 1], [x0, h, z0 - 1], [x0, h, z1], [x0, 0, z1]], eksen: 'x', s: x0, a0: z0 - 1, a1: z1, r: o.duvarK, n: [1, 0, 0] }, // sol
    { p: [[x1, 0, z1], [x1, h, z1], [x1, h, z0 - 1], [x1, 0, z0 - 1]], eksen: 'x', s: x1, a0: z0 - 1, a1: z1, r: o.duvarK, n: [-1, 0, 0] }, // sağ
  ];
  if (o.onDuvar) duvarlar.push({ p: [[x1, 0, z0], [x1, h, z0], [x0, h, z0], [x0, 0, z0]], eksen: 'z', s: z0, a0: x0, a1: x1, r: o.duvar, n: [0, 0, 1] });
  for (const d of duvarlar) {
    if (!gorunur(K, d.p[0], d.n)) continue;
    if (!K.ciz(ctx, d.p, d.r, MK, lw)) continue;
    desenliDuvar(ctx, K, d.p, d.eksen, d.s, d.a0, d.a1, o.lambri || 0.05, h, o.desen, o.desenA ?? 0.5, o.desenTip);
    // lambri (alt ahşap panel) + süpürgelik + korniş
    const n = d.eksen === 'z' ? [0, 0, d.s === z1 ? -0.012 : 0.012] : [d.s === x0 ? 0.012 : -0.012, 0, 0];
    const A = d.p[0], B = d.p[3];
    const pp = (y1, y2) => [[A[0] + n[0], y1, A[2] + n[2]], [A[0] + n[0], y2, A[2] + n[2]], [B[0] + n[0], y2, B[2] + n[2]], [B[0] + n[0], y1, B[2] + n[2]]];
    if (o.lambri) {
      K.ciz(ctx, pp(0, o.lambri), o.lambriR, MK, lw * 0.8);
      K.ciz(ctx, pp(o.lambri - 0.05, o.lambri + 0.02), o.lambriA, MK, lw * 0.7);
      // panel kutuları
      const L = d.eksen === 'z' ? Math.abs(B[0] - A[0]) : Math.abs(B[2] - A[2]), nP = Math.max(1, Math.round(L / 0.62));
      for (let i = 0; i < nP; i++) {
        const k0 = (i + 0.12) / nP, k1 = (i + 0.88) / nP;
        const P0 = [lerp(A[0], B[0], k0) + n[0] * 1.5, 0, lerp(A[2], B[2], k0) + n[2] * 1.5], P1 = [lerp(A[0], B[0], k1) + n[0] * 1.5, 0, lerp(A[2], B[2], k1) + n[2] * 1.5];
        K.ciz(ctx, [[P0[0], 0.16, P0[2]], [P0[0], o.lambri - 0.14, P0[2]], [P1[0], o.lambri - 0.14, P1[2]], [P1[0], 0.16, P1[2]]], null, rgba(MK, 0.55), lw * 0.6);
      }
    } else K.ciz(ctx, pp(0, 0.1), o.lambriR || '#5b3a26', MK, lw * 0.7);
    K.ciz(ctx, pp(h - 0.08, h), o.kornis || '#efe4cf', MK, lw * 0.6);
  }
}

// Duvara düz bir resim/kart yerleştirmek için: dünya üzerindeki dikdörtgenin 3 köşesinden afin dönüşüm
function duvaraYapistir(ctx, K, sol_ust, sag_ust, sol_alt, w, h, ciz) {
  const a = K.cok([sol_ust, sol_ust, sol_ust]), b = K.cok([sag_ust, sag_ust, sag_ust]), c = K.cok([sol_alt, sol_alt, sol_alt]);
  if (!a || !b || !c) return;
  ctx.save();
  ctx.transform((b[0][0] - a[0][0]) / w, (b[0][1] - a[0][1]) / w, (c[0][0] - a[0][0]) / h, (c[0][1] - a[0][1]) / h, a[0][0], a[0][1]);
  ciz(ctx); ctx.restore();
}

/* =========================================================================
   HOL (merdivenli giriş)   x: -2.8..2.8   z: 0..5.2   h: 5.7   üst kat: y=2.95
   Merdiven arka duvara yaslı, soldan sağa yükselir; sahanlık sağda.
   ========================================================================= */
const HOL = { x0: -2.8, x1: 2.8, z0: 0, z1: 5.2, h: 5.7, kat: 2.95 };
const MRD = { x0: -1.95, n: 16, za: 4.15, zb: 5.2 };
MRD.run = 3.4 / 16; MRD.hh = HOL.kat / MRD.n; MRD.xs = MRD.x0 + (MRD.n - 1) * MRD.run; // sahanlık kenarı
const SAH = { x0: MRD.xs, x1: HOL.x1, za: 3.3, zb: HOL.z1 };
function merdivenY(x) { if (x < MRD.x0) return 0; if (x >= MRD.xs) return HOL.kat; return (Math.floor((x - MRD.x0) / MRD.run) + 1) * MRD.hh; }
function merdivenYumusak(x) { if (x < MRD.x0 - 0.1) return 0; if (x >= MRD.xs) return HOL.kat; return clamp((x - MRD.x0 + 0.1) / (MRD.xs - MRD.x0 + 0.1)) * HOL.kat; }

const HR = {
  gece: { duvar: '#d9bf98', duvarK: '#cbb08a', desen: '#b8976d', zemin: '#6e452b', zeminK: '#553420', tavan: '#cdb894', lambriR: '#6e4429', lambriA: '#82533a', kornis: '#e9dcc0' },
  gunduz: { duvar: '#ead5b1', duvarK: '#ddc6a0', desen: '#c9ab80', zemin: '#86583a', zeminK: '#694329', tavan: '#e2d2b1', lambriR: '#7d5032', lambriA: '#93613f', kornis: '#f4ead6' },
  ahsap: '#7a4c2e', ahsapK: '#5c3720', ahsapA: '#9a663f', basamak: '#8a5634', basamakA: '#a86d44', korkuluk: '#5a341d',
};

function holKabuk(ctx, K, t, lw, o) {
  const R = o.gunduz ? HR.gunduz : HR.gece;
  odaKabuk(ctx, K, lw, { ...HOL, ...R, desenTip: 'damla', lambri: 1.0, onDuvar: o.onDuvar });
  // üst kat seviyesinde ikinci korniş/çıta (arka ve yan duvarlarda)
  for (const [a, b] of [[[HOL.x0, 0, HOL.z1 - 0.012], [HOL.x1, 0, HOL.z1 - 0.012]], [[HOL.x0 + 0.012, 0, 0], [HOL.x0 + 0.012, 0, HOL.z1]], [[HOL.x1 - 0.012, 0, HOL.z1], [HOL.x1 - 0.012, 0, 0]]])
    K.ciz(ctx, [[a[0], HOL.kat + 0.02, a[2]], [a[0], HOL.kat + 0.1, a[2]], [b[0], HOL.kat + 0.1, b[2]], [b[0], HOL.kat + 0.02, b[2]]], HR.ahsap, MK, lw * 0.6);
  // sağ duvar: alt katta yemek odasına açılan kapı
  kapiCiz(ctx, K, lw, { duvar: 'x', s: HOL.x1 - 0.01, a: 1.35, b: 2.35, y1: 2.2, aci: o.sagKapiAci || 0, ic: o.gunduz ? '#f3dfb4' : '#3a2a1e', yon: -1 });
  // sol duvar: giriş kapısı (buzlu camlı)
  kapiCiz(ctx, K, lw, { duvar: 'x', s: HOL.x0 + 0.01, a: 1.1, b: 2.15, y1: 2.35, cam: true, gunduz: o.gunduz, yon: 1 });
  // sahanlıktaki kapı (arka duvar, üst kat)
  ustKapi(ctx, K, t, lw, o);
  // portre (merdiven duvarında) + aplik
  portreDuvar(ctx, K, lw, -0.98, 2.55, 0.72, 0.9);
  aplik(ctx, K, lw, HOL.x1 - 0.02, 4.15, 4.75, o.gunduz);
  aplik(ctx, K, lw, HOL.x0 + 0.02, 1.9, 2.75, o.gunduz);
  // ayakkabılık + örtülü ayna (merdiven dibinde, arka duvar)
  ayakkabilik(ctx, K, lw, o);
  ortuluAyna(ctx, K, lw, -2.68, -2.08, 0.95, 2.15, HOL.z1 - 0.03);
  // halı (kilim)
  kilim(ctx, K, lw, -1.25, 1.25, 1.2, 3.55);
}

function kapiCiz(ctx, K, lw, o) {
  const s = o.s, P = (u, y, d = 0) => o.duvar === 'x' ? [s + d * (o.yon || 1), y, u] : [u, y, s + d];
  K.ciz(ctx, [P(o.a - 0.08, 0), P(o.a - 0.08, o.y1 + 0.08), P(o.b + 0.08, o.y1 + 0.08), P(o.b + 0.08, 0)], '#efe3cc', MK, lw);
  K.ciz(ctx, [P(o.a, 0, 0.004), P(o.a, o.y1, 0.004), P(o.b, o.y1, 0.004), P(o.b, 0, 0.004)], o.ic || '#3a2a1e', MK, lw);
  const aci = o.aci || 0, gen = o.b - o.a;
  const ux = Math.cos(aci), uz = Math.sin(aci);
  // kanat: menteşe a tarafında, odanın dışına doğru açılır
  const kp = (k, y) => o.duvar === 'x' ? [s + (o.yon || 1) * uz * gen * k * 0.9, y, o.a + ux * gen * k] : [o.a + ux * gen * k, y, s - uz * gen * k];
  const kan = [kp(0, 0.01), kp(0, o.y1 - 0.01), kp(1, o.y1 - 0.01), kp(1, 0.01)];
  K.ciz(ctx, kan, HR.ahsap, MK, lw);
  for (const [y0, y1] of [[0.18, 0.95], [1.12, o.y1 - 0.15]]) {
    if (o.cam && y0 > 1) {
      const c = K.ciz(ctx, [kp(0.16, y0), kp(0.16, y1), kp(0.84, y1), kp(0.84, y0)], o.gunduz ? '#f4f0dc' : '#3d4c66', MK, lw * 0.7);
      if (c && o.gunduz) { ctx.save(); cokgen(ctx, c); ctx.clip(); ctx.fillStyle = 'rgba(255,248,220,0.5)'; ctx.fill(); ctx.restore(); }
    } else K.ciz(ctx, [kp(0.16, y0), kp(0.16, y1), kp(0.84, y1), kp(0.84, y0)], HR.ahsapK, MK, lw * 0.6);
  }
  const tk = kp(0.88, 1.0), m = K.yerles(tk[0], tk[1], tk[2]);
  if (m.d > 0.2) { ctx.fillStyle = '#d6b25a'; ctx.beginPath(); ctx.arc(m.x, m.y, Math.max(2, m.s * 0.035), 0, TAU); ctx.fill(); ctx.strokeStyle = MK; ctx.lineWidth = lw * 0.6; ctx.stroke(); }
}

// Sahanlıktaki kapı: aci>0 ise aralık; içeriden sıcak ışık sızar
const UKAPI = { a: 1.68, b: 2.48, y0: HOL.kat, y1: HOL.kat + 2.05 };
function ustKapi(ctx, K, t, lw, o) {
  const z = HOL.z1 - 0.01, { a, b, y0, y1 } = UKAPI;
  K.ciz(ctx, [[a - 0.08, y0, z], [a - 0.08, y1 + 0.08, z], [b + 0.08, y1 + 0.08, z], [b + 0.08, y0, z]], '#efe3cc', MK, lw);
  const aci = o.ustKapiAci || 0;
  const bos = K.ciz(ctx, [[a, y0, z - 0.004], [a, y1, z - 0.004], [b, y1, z - 0.004], [b, y0, z - 0.004]], aci > 0.01 ? '#f6c97a' : '#3a2a1e', MK, lw);
  if (bos && aci > 0.01) { // ışıklı oda içi
    ctx.save(); cokgen(ctx, bos); ctx.clip();
    const m = K.yerles((a + b) / 2, y0 + 1.2, z + 0.6); isikTopu(ctx, m.x, m.y, m.s * 1.6, '#ffd890', 0.5, 'source-over');
    ctx.restore();
  }
  const gen = b - a, ux = Math.cos(aci), uz = Math.sin(aci);
  const kp = (k, y) => [a + ux * gen * k, y, z + uz * gen * k];  // içeri doğru açılır
  K.ciz(ctx, [kp(0, y0 + 0.01), kp(0, y1 - 0.01), kp(1, y1 - 0.01), kp(1, y0 + 0.01)], HR.ahsap, MK, lw);
  for (const [p0, p1] of [[0.18, 0.95], [1.12, 1.9]]) K.ciz(ctx, [kp(0.16, y0 + p0), kp(0.16, y0 + p1), kp(0.84, y0 + p1), kp(0.84, y0 + p0)], HR.ahsapK, MK, lw * 0.6);
  const tk = kp(0.88, y0 + 1.0), m = K.yerles(tk[0], tk[1], tk[2]);
  if (m.d > 0.2) { ctx.fillStyle = '#d6b25a'; ctx.beginPath(); ctx.arc(m.x, m.y, Math.max(2, m.s * 0.035), 0, TAU); ctx.fill(); }
  if (aci > 0.01) { // eşikten yere düşen ışık şeridi
    const p = K.cok([[a, y0 + 0.003, z], [a + gen * (1 - ux), y0 + 0.003, z], [a + gen * (1 - ux) * 1.4, y0 + 0.003, z - 1.2], [a - 0.1, y0 + 0.003, z - 1.2]]);
    if (p) { ctx.save(); cokgen(ctx, p); ctx.fillStyle = `rgba(255,214,140,${0.35 * Math.min(1, aci * 3)})`; ctx.globalCompositeOperation = 'lighter'; ctx.fill(); ctx.restore(); }
  }
}

function aplik(ctx, K, lw, x, y, z, gunduz) {
  const yanX = Math.abs(x - HOL.x1) < 0.1 ? -1 : 1;
  K.kutu(ctx, x, x + yanX * 0.06, y - 0.12, y + 0.12, z - 0.06, z + 0.06, { on: '#b48a3c', ust: '#d2a752', yan: '#8e6a28' }, MK, lw * 0.6);
  const m = K.yerles(x + yanX * 0.16, y + 0.12, z);
  if (m.d < 0.2) return;
  const r = m.s * 0.075;
  ctx.fillStyle = gunduz ? '#f2e6c8' : '#ffe7b0'; ctx.beginPath(); ctx.moveTo(m.x - r * 0.5, m.y + r * 0.9); ctx.quadraticCurveTo(m.x - r * 1.2, m.y - r * 0.2, m.x - r * 0.9, m.y - r); ctx.lineTo(m.x + r * 0.9, m.y - r); ctx.quadraticCurveTo(m.x + r * 1.2, m.y - r * 0.2, m.x + r * 0.5, m.y + r * 0.9); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = MK; ctx.lineWidth = lw * 0.7; ctx.stroke();
}
function aplikIsik(ctx, K, x, y, z, a) {
  const m = K.yerles(x, y + 0.12, z); if (m.d < 0.2) return;
  isikTopu(ctx, m.x, m.y, Math.min(m.s * 1.3, 320), '#ffbf6a', 0.16 * a);
  isikTopu(ctx, m.x, m.y, Math.min(m.s * 0.3, 70), '#fff0c8', 0.3 * a);
}

function portreDuvar(ctx, K, lw, x, y, w, h) {
  const z = HOL.z1 - 0.02;
  duvaraYapistir(ctx, K, [x, y + h, z], [x + w, y + h, z], [x, y, z], 100, 125, g => portreCiz(g, 100, 125, lw * 0.6));
}
// Hikmet Bey'in portresi (siyah kurdeleli). Yerel 0..w, 0..h
function portreCiz(g, w, h, lw) {
  g.fillStyle = '#5a3a20'; g.fillRect(0, 0, w, h); g.strokeStyle = MK; g.lineWidth = lw * 2; g.strokeRect(0, 0, w, h);
  g.fillStyle = '#c9a45a'; g.fillRect(5, 5, w - 10, h - 10);
  const gr = g.createLinearGradient(0, 10, 0, h - 10); gr.addColorStop(0, '#6f7f86'); gr.addColorStop(1, '#3f4a52');
  g.fillStyle = gr; g.fillRect(10, 10, w - 20, h - 20);
  // adam: omuzlar, ceket, yüz, beyaz saç, bıyık, gözlük
  g.save(); g.beginPath(); g.rect(10, 10, w - 20, h - 20); g.clip();
  const cx = w / 2;
  g.fillStyle = '#2d2a2e'; g.beginPath(); g.moveTo(cx - 40, h - 10); g.quadraticCurveTo(cx - 38, h - 52, cx, h - 56); g.quadraticCurveTo(cx + 38, h - 52, cx + 40, h - 10); g.fill();
  g.fillStyle = '#f2efe8'; g.beginPath(); g.moveTo(cx - 9, h - 55); g.lineTo(cx, h - 30); g.lineTo(cx + 9, h - 55); g.fill();
  g.fillStyle = '#7c2b2b'; g.beginPath(); g.moveTo(cx - 3, h - 50); g.lineTo(cx + 3, h - 50); g.lineTo(cx + 4, h - 30); g.lineTo(cx, h - 26); g.lineTo(cx - 4, h - 30); g.fill();
  g.fillStyle = '#e2bb98'; g.fillRect(cx - 7, h - 66, 14, 14);
  g.beginPath(); g.ellipse(cx, h - 80, 19, 23, 0, 0, TAU); g.fill(); g.strokeStyle = MK; g.lineWidth = lw; g.stroke();
  g.fillStyle = '#e8e6e2'; g.beginPath(); g.ellipse(cx, h - 98, 20, 9, 0, Math.PI, TAU); g.fill();
  g.fillStyle = '#d9d6d0'; g.beginPath(); g.moveTo(cx - 10, h - 72); g.quadraticCurveTo(cx, h - 76, cx + 10, h - 72); g.quadraticCurveTo(cx, h - 67, cx - 10, h - 72); g.fill();
  g.strokeStyle = '#2a2422'; g.lineWidth = lw * 0.9; g.beginPath(); g.arc(cx - 8, h - 84, 5, 0, TAU); g.arc(cx + 8, h - 84, 5, 0, TAU); g.stroke();
  g.fillStyle = '#2a2422'; g.beginPath(); g.arc(cx - 8, h - 84, 1.4, 0, TAU); g.arc(cx + 8, h - 84, 1.4, 0, TAU); g.fill();
  g.restore();
  // siyah kurdele (sağ üst köşede çapraz)
  g.fillStyle = '#111014'; g.beginPath(); g.moveTo(w - 30, 0); g.lineTo(w, 0); g.lineTo(w, 30); g.lineTo(w - 8, 30); g.lineTo(w - 30, 8); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(w - 30, 0); g.lineTo(w - 22, 0); g.lineTo(w, 22); g.lineTo(w, 30); g.closePath(); g.fillStyle = '#26242a'; g.fill();
}

function ortuluAyna(ctx, K, lw, xa, xb, ya, yb, z) {
  duvaraYapistir(ctx, K, [xa, yb, z], [xb, yb, z], [xa, ya, z], 100, 200, g => ortuluAynaCiz(g, 100, 200, lw * 0.6));
}
function ortuluAynaCiz(g, w, h, lw) {
  g.fillStyle = '#6a4428'; g.beginPath(); g.ellipse(w / 2, 22, w / 2 - 6, 18, 0, Math.PI, TAU); g.fill(); g.strokeStyle = MK; g.lineWidth = lw * 1.5; g.stroke();
  // örtü: beyaz çarşaf, kıvrımlarla aşağı sarkar
  const p = new Path2D(); p.moveTo(2, 14); p.quadraticCurveTo(w / 2, 2, w - 2, 14); p.lineTo(w + 4, h - 12);
  for (let i = 0; i <= 5; i++) p.quadraticCurveTo(w + 4 - (i + 0.5) * (w + 8) / 6, h - 2 - (i % 2) * 8, w + 4 - (i + 1) * (w + 8) / 6, h - 12 + (i % 2 ? 0 : 4));
  p.closePath();
  g.fillStyle = '#ecebe6'; g.fill(p); g.strokeStyle = MK; g.lineWidth = lw * 1.4; g.stroke(p);
  g.save(); g.clip(p); g.strokeStyle = 'rgba(150,150,160,0.55)'; g.lineWidth = lw * 2.2;
  for (const x of [18, 38, 60, 82]) { g.beginPath(); g.moveTo(x, 20); g.quadraticCurveTo(x + 6, h * 0.55, x - 4, h - 8); g.stroke(); }
  g.fillStyle = 'rgba(120,125,140,0.18)'; g.fillRect(w * 0.6, 0, w, h);
  g.restore();
}

function kilim(ctx, K, lw, x0, x1, z0, z1) {
  const y = 0.005;
  K.ciz(ctx, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], '#8a2d2b', MK, lw);
  K.ciz(ctx, [[x0 + 0.1, y, z0 + 0.1], [x1 - 0.1, y, z0 + 0.1], [x1 - 0.1, y, z1 - 0.1], [x0 + 0.1, y, z1 - 0.1]], null, '#d6a85c', lw * 1.1);
  K.ciz(ctx, [[x0 + 0.18, y, z0 + 0.18], [x1 - 0.18, y, z0 + 0.18], [x1 - 0.18, y, z1 - 0.18], [x0 + 0.18, y, z1 - 0.18]], null, '#2f3d5c', lw * 0.8);
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (const k of [-0.32, 0, 0.32]) {
    const zz = cz + k * (z1 - z0);
    K.ciz(ctx, [[cx, y, zz - 0.32], [cx + 0.42, y, zz], [cx, y, zz + 0.32], [cx - 0.42, y, zz]], '#b9483c', '#d6a85c', lw * 0.7);
    K.ciz(ctx, [[cx, y, zz - 0.14], [cx + 0.18, y, zz], [cx, y, zz + 0.14], [cx - 0.18, y, zz]], '#2f3d5c', null, 0);
  }
  for (let x = x0; x <= x1; x += 0.07) { K.cizgi(ctx, [x, y, z0], [x, y, z0 - 0.07], '#e8d6b0', lw * 0.4); }
}

// Ayakkabılık (merdiven dibinde) + üzerinde iki çift pembe terlik
const AYK = { x0: -2.72, x1: -2.06, za: 4.72, zb: 5.16, y1: 0.62 };
function ayakkabilik(ctx, K, lw, o) {
  const { x0, x1, za, zb, y1 } = AYK;
  K.kutu(ctx, x0, x1, 0, y1, za, zb, { on: HR.ahsapA, ust: '#b07a4e', yan: HR.ahsap }, MK, lw);
  for (const y of [0.08, 0.34]) K.ciz(ctx, [[x0 + 0.03, y, za - 0.002], [x0 + 0.03, y + 0.22, za - 0.002], [x1 - 0.03, y + 0.22, za - 0.002], [x1 - 0.03, y, za - 0.002]], '#3c2616', MK, lw * 0.6);
  if (o.terlikYok) return;
  // raf içinde terlik uçları
  const terlik = (x, y, renk, ponpon) => {
    const m = K.yerles(x, y + 0.03, za + 0.02); if (m.d < 0.2) return;
    const r = m.s * 0.05;
    ctx.fillStyle = renk; ctx.strokeStyle = MK; ctx.lineWidth = lw * 0.6;
    ctx.beginPath(); ctx.ellipse(m.x, m.y, r * 1.1, r * 0.55, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (ponpon) { ctx.fillStyle = '#f9c6d8'; ctx.beginPath(); ctx.arc(m.x, m.y - r * 0.4, r * 0.45, 0, TAU); ctx.fill(); ctx.stroke(); }
  };
  terlik(x0 + 0.14, 0.34, '#e996b2'); terlik(x0 + 0.26, 0.34, '#e996b2');
  terlik(x1 - 0.24, 0.34, '#f2a6c0', true); terlik(x1 - 0.12, 0.34, '#f2a6c0', true);
  terlik(x0 + 0.18, 0.08, '#3a3236'); terlik(x1 - 0.18, 0.08, '#5a4a3e');
}

// Merdiven: basamaklar + yan kaplama + korkuluk + sahanlık
function merdivenCiz(ctx, K, t, lw, o) {
  const { x0, n, za, zb, run, hh } = MRD;
  // basamaklar (kameradan uzaktan yakına)
  const bas = [];
  for (let i = 1; i <= n - 1; i++) bas.push(i);
  bas.sort((i, j) => Math.abs(K.x - (x0 + (j - 0.5) * run)) - Math.abs(K.x - (x0 + (i - 0.5) * run)));
  const yagli = o.yagli || 0;
  for (const i of bas) {
    const xa = x0 + (i - 1) * run, xb = xa + run, y = i * hh;
    // rıht (dikey yüz, sola bakar)
    if (K.x < xa) K.ciz(ctx, [[xa, y - hh, za], [xa, y, za], [xa, y, zb], [xa, y - hh, zb]], HR.ahsap, MK, lw * 0.8);
    // basamak üstü
    const ust = K.y > y ? K.ciz(ctx, [[xa - 0.02, y, za - 0.02], [xb, y, za - 0.02], [xb, y, zb], [xa - 0.02, y, zb]], o.gunduz && o.parlak ? '#a76c43' : HR.basamak, MK, lw * 0.8) : null;
    if (ust) { // ahşap damarı
      K.cizgi(ctx, [xa + run * 0.3, y + 0.001, za + 0.1], [xa + run * 0.35, y + 0.001, zb - 0.1], rgba(HR.ahsapK, 0.6), lw * 0.5);
      if (yagli && i >= 1 && i <= 4) { // yağ: parlak birikinti
        const m = K.cok([[xa + 0.03, y + 0.002, za + 0.15 + i * 0.05], [xb - 0.03, y + 0.002, za + 0.2 + i * 0.04], [xb - 0.05, y + 0.002, za + 0.55], [xa + 0.05, y + 0.002, za + 0.5]]);
        if (m) { ctx.save(); ctx.globalAlpha = yagli; cokgen(ctx, m); ctx.fillStyle = 'rgba(214,170,70,0.45)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,240,190,0.8)'; ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.restore(); }
      }
      if (o.parlak && o.gunduz) { // yeni silinmiş: ıslak parlaklık
        const m = K.cok([[xa + 0.04, y + 0.002, za + 0.2], [xb - 0.03, y + 0.002, za + 0.2], [xb - 0.03, y + 0.002, za + 0.32], [xa + 0.04, y + 0.002, za + 0.32]]);
        if (m) { cokgen(ctx, m); ctx.fillStyle = 'rgba(255,250,230,0.35)'; ctx.fill(); }
      }
    }
    // basamak burnu
    K.kutu(ctx, xa - 0.035, xb, y - 0.03, y + 0.005, za - 0.035, zb, { on: HR.basamakA, ust: HR.basamakA, yan: HR.ahsapK }, MK, lw * 0.6);
  }
  // yan kaplama (merdiven altı): testere dişli üst kenar
  const yan = [[x0, 0, za]];
  for (let i = 1; i <= n - 1; i++) { const xa = x0 + (i - 1) * run; yan.push([xa, i * hh, za]); yan.push([xa + run, i * hh, za]); }
  yan.push([MRD.xs, HOL.kat - 0.12, za]); yan.push([MRD.xs, 0, za]);
  const ye = K.ciz(ctx, yan, HR.ahsap, MK, lw, false);
  if (ye) { // panel çizgileri
    ctx.save(); cokgen(ctx, ye); ctx.clip();
    for (let k = 1; k < 7; k++) { const x = lerp(x0, MRD.xs, k / 7); K.cizgi(ctx, [x, 0, za - 0.005], [x, merdivenY(x) - 0.05, za - 0.005], rgba(HR.ahsapK, 0.9), lw * 0.7); }
    const gr = ctx.createLinearGradient(0, ye[0][1], 0, ye[ye.length - 1][1]); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(30,15,5,0.25)');
    ctx.restore();
  }
  // sahanlık: tabla (ön alın) + üst yüz
  K.kutu(ctx, SAH.x0, SAH.x1, HOL.kat - 0.18, HOL.kat, SAH.za, SAH.zb, { on: HR.ahsapA, ust: HR.basamak, yan: HR.ahsap, alt: '#4a2c18' }, MK, lw);
}
function korkulukCiz(ctx, K, lw) {
  const { x0, za, run, hh } = MRD, z = za - 0.03, H = 0.92;
  const parmak = (x, yAlt, yUst, zz) => { K.cizgi(ctx, [x, yAlt, zz], [x, yUst, zz], MK, lw * 3.0); K.cizgi(ctx, [x, yAlt, zz], [x, yUst, zz], HR.korkuluk, lw * 1.6); };
  // merdiven boyunca
  for (let i = 1; i <= MRD.n - 1; i++) for (const k of [0.25, 0.75]) {
    const x = x0 + (i - 1 + k) * run, y = i * hh;
    parmak(x, y, merdivenYumusak(x) + H - 0.02, z);
  }
  // sahanlık ön kenarı (z = SAH.za) ve sol kenarı
  for (let x = SAH.x0 + 0.1; x < SAH.x1 - 0.05; x += 0.13) parmak(x, HOL.kat, HOL.kat + H, SAH.za - 0.03);
  for (let zz = SAH.za + 0.1; zz < za; zz += 0.13) parmak(SAH.x0 + 0.03, HOL.kat, HOL.kat + H, zz);
  // küpeşte
  const kup = (a, b) => { K.cizgi(ctx, a, b, MK, lw * 5.4); K.cizgi(ctx, a, b, '#6b3f22', lw * 3.6); K.cizgi(ctx, [a[0], a[1] + 0.012, a[2]], [b[0], b[1] + 0.012, b[2]], '#9a663f', lw * 1.2); };
  kup([x0 - 0.05, H + 0.1, z], [MRD.xs, HOL.kat + H, z]);
  kup([SAH.x0 + 0.03, HOL.kat + H, z], [SAH.x0 + 0.03, HOL.kat + H, SAH.za - 0.03]);
  kup([SAH.x0 + 0.03, HOL.kat + H, SAH.za - 0.03], [SAH.x1, HOL.kat + H, SAH.za - 0.03]);
  // başlangıç babası
  K.kutu(ctx, x0 - 0.12, x0 + 0.02, 0, H + 0.2, z - 0.07, z + 0.07, { on: '#6b3f22', ust: '#9a663f', yan: '#4e2c16' }, MK, lw * 0.8);
  const m = K.yerles(x0 - 0.05, H + 0.26, z); if (m.d > 0.2) { ctx.fillStyle = '#8a5530'; ctx.beginPath(); ctx.arc(m.x, m.y, m.s * 0.07, 0, TAU); ctx.fill(); ctx.strokeStyle = MK; ctx.lineWidth = lw * 0.8; ctx.stroke(); }
}

// Avize (holün tavanından sarkar)
function avize(ctx, K, t, lw, yanik) {
  const x = 0.1, z = 2.4, y0 = HOL.h, y1 = 4.35;
  K.cizgi(ctx, [x, y0, z], [x, y1 + 0.25, z], '#3a2a1a', lw * 1.4);
  const kol = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; kol.push([x + Math.cos(a) * 0.36, y1, z + Math.sin(a) * 0.36]); }
  kol.sort((p, q) => K.derinlik(...q) - K.derinlik(...p));
  for (const p of kol) {
    K.cizgi(ctx, [x, y1 + 0.18, z], p, '#9c7a3a', lw * 2.2);
    const m = K.yerles(p[0], p[1] + 0.07, p[2]); if (m.d < 0.2) continue;
    const r = m.s * 0.065;
    ctx.fillStyle = yanik ? '#fff1c4' : '#e9e1cf'; ctx.beginPath(); ctx.ellipse(m.x, m.y, r, r * 1.3, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = MK; ctx.lineWidth = lw * 0.6; ctx.stroke();
  }
  const m = K.yerles(x, y1 + 0.18, z); if (m.d > 0.2) { ctx.fillStyle = '#b48a3c'; ctx.beginPath(); ctx.arc(m.x, m.y, m.s * 0.07, 0, TAU); ctx.fill(); ctx.stroke(); }
}
function avizeIsik(ctx, K, a) {
  const m = K.yerles(0.1, 4.4, 2.4); if (m.d < 0.2) return;
  isikTopu(ctx, m.x, m.y, m.s * 3.2, '#ffc27a', 0.2 * a);
  isikTopu(ctx, m.x, m.y, m.s * 0.8, '#fff2cc', 0.3 * a);
}

// Kova (gündüz sahnesi)
function kovaCiz(ctx, K, lw, x, z) {
  const y = merdivenY(x);
  const c = K.yerles(x, y, z), u = K.yerles(x, y + 0.3, z);
  if (c.d < 0.2) return;
  const r = c.s * 0.15, h = c.y - u.y;
  ctx.fillStyle = '#5d7f9c'; ctx.strokeStyle = MK; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.moveTo(c.x - r * 0.8, c.y); ctx.lineTo(u.x - r, u.y); ctx.lineTo(u.x + r, u.y); ctx.lineTo(c.x + r * 0.8, c.y); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8fb4cf'; ctx.beginPath(); ctx.ellipse(u.x, u.y, r, r * 0.28, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(u.x - r * 0.3, u.y, r * 0.3, r * 0.08, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(u.x, u.y - h * 0.1, r * 1.05, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = '#3d4f60'; ctx.lineWidth = lw * 1.2; ctx.stroke();
}

/* =========================================================================
   YATAK ODASI   x: -2.3..2.3   z: 0..4.0   h: 2.8   (gece, mavi-gri duvar)
   Yatak sol duvara yaslı, uzun kenarı arka duvarda.
   ========================================================================= */
const YAT = { x0: -2.3, x1: 2.3, z0: 0, z1: 4.0, h: 2.8 };
const YATAK = { x0: -2.25, x1: -0.15, za: 2.45, zb: 3.98, y: 0.52 };
const YR = { duvar: '#7f8ca6', duvarK: '#74809a', desen: '#6a7690', zemin: '#6a4630', zeminK: '#523421', tavan: '#7a8399', lambriR: '#4f3a2c' };
function yatakOdasi(ctx, K, t, lw, o) {
  odaKabuk(ctx, K, lw, { ...YAT, ...YR, desenTip: 'nokta', desenA: 0.45, onDuvar: o.onDuvar, kornis: '#9aa3b6' });
  // pencere (arka duvar, yatağın sağında) — gece, ay
  const z = YAT.z1 - 0.01, X0 = 0.55, X1 = 1.55, Y0 = 0.95, Y1 = 2.2;
  K.ciz(ctx, [[X0 - 0.06, Y0 - 0.08, z], [X0 - 0.06, Y1 + 0.06, z], [X1 + 0.06, Y1 + 0.06, z], [X1 + 0.06, Y0 - 0.08, z]], '#e6e2d8', MK, lw);
  const cam = K.ciz(ctx, [[X0, Y0, z - 0.003], [X0, Y1, z - 0.003], [X1, Y1, z - 0.003], [X1, Y0, z - 0.003]], '#141d35', MK, lw);
  if (cam) {
    ctx.save(); cokgen(ctx, cam); ctx.clip();
    const xs = cam.map(p => p[0]), ys = cam.map(p => p[1]); const l = Math.min(...xs), r = Math.max(...xs), tp = Math.min(...ys), b = Math.max(...ys);
    const g = ctx.createLinearGradient(0, tp, 0, b); g.addColorStop(0, '#0f1730'); g.addColorStop(1, '#2b3a63'); ctx.fillStyle = g; ctx.fillRect(l, tp, r - l, b - tp);
    const ay = [lerp(l, r, 0.68), lerp(tp, b, 0.28)], ar = (r - l) * 0.1;
    isikTopu(ctx, ay[0], ay[1], ar * 4, '#cfd9ff', 0.35, 'source-over');
    ctx.fillStyle = '#f2efe0'; ctx.beginPath(); ctx.arc(ay[0], ay[1], ar, 0, TAU); ctx.fill();
    const rr = rng(5); for (let i = 0; i < 18; i++) { ctx.fillStyle = rgba('#ffffff', 0.4 + rr() * 0.5); ctx.fillRect(lerp(l, r, rr()), lerp(tp, b, rr() * 0.7), 2, 2); }
    ctx.fillStyle = '#0b0f1c'; for (let i = 0; i < 7; i++) { const x = lerp(l, r, i / 7), hh = (b - tp) * (0.12 + rr() * 0.2); ctx.fillRect(x, b - hh, (r - l) / 7 + 1, hh); }
    ctx.restore();
  }
  K.ciz(ctx, [[(X0 + X1) / 2 - 0.03, Y0, z - 0.005], [(X0 + X1) / 2 - 0.03, Y1, z - 0.005], [(X0 + X1) / 2 + 0.03, Y1, z - 0.005], [(X0 + X1) / 2 + 0.03, Y0, z - 0.005]], '#e6e2d8', MK, lw * 0.7);
  for (const [a, b] of [[X0 - 0.38, X0 + 0.08], [X1 - 0.08, X1 + 0.38]]) K.ciz(ctx, [[a, 2.42, z - 0.08], [b, 2.42, z - 0.08], [b + 0.03, 0.4, z - 0.09], [a - 0.02, 0.4, z - 0.09]], '#5c6a8c', MK, lw);
  // gardırop (sağ duvar)
  K.kutu(ctx, YAT.x1 - 0.6, YAT.x1 - 0.01, 0, 2.15, 0.6, 2.0, { on: '#6e4a30', ust: '#7e5a3e', yan: '#5c3b25', sol: '#7a5236' }, MK, lw);
  K.cizgi(ctx, [YAT.x1 - 0.6, 0.1, 1.3], [YAT.x1 - 0.6, 2.05, 1.3], MK, lw);
  // duvar lambası (yatağın başı, arka duvar)
  const yanik = o.lambaYanik ?? 1;
  K.kutu(ctx, -1.95, -1.85, 1.28, 1.36, z - 0.12, z, { on: '#b48a3c', ust: '#d2a752', yan: '#8e6a28' }, MK, lw * 0.6);
  const m = K.yerles(-1.9, 1.42, z - 0.16);
  if (m.d > 0.2) { const r = m.s * 0.11; ctx.fillStyle = yanik > 0.5 ? '#fff0c4' : '#cfc6b4'; ctx.beginPath(); ctx.moveTo(m.x - r, m.y + r * 0.7); ctx.lineTo(m.x + r, m.y + r * 0.7); ctx.lineTo(m.x + r * 0.55, m.y - r * 0.8); ctx.lineTo(m.x - r * 0.55, m.y - r * 0.8); ctx.closePath(); ctx.fill(); ctx.strokeStyle = MK; ctx.lineWidth = lw * 0.7; ctx.stroke(); }
  // komodin + çerçeve (yatağın sağ ucunda)
  K.kutu(ctx, -0.05, 0.42, 0, 0.55, 3.5, 3.98, { on: '#6e4a30', ust: '#83593b', yan: '#5c3b25' }, MK, lw);
  K.ciz(ctx, [[0.05, 0.56, 3.75], [0.05, 0.82, 3.78], [0.28, 0.82, 3.78], [0.28, 0.56, 3.75]], '#3a2a1e', MK, lw * 0.7);
  // halı
  K.ciz(ctx, [[-1.6, 0.005, 1.0], [0.9, 0.005, 1.0], [0.9, 0.005, 2.4], [-1.6, 0.005, 2.4]], '#5a6886', MK, lw);
  K.ciz(ctx, [[-1.5, 0.006, 1.1], [0.8, 0.006, 1.1], [0.8, 0.006, 2.3], [-1.5, 0.006, 2.3]], null, '#9aa6c0', lw * 0.8);
}
function yatakCiz(ctx, K, t, lw, o) {
  const { x0, x1, za, zb, y } = YATAK;
  // karyola başlığı (sol duvar)
  K.kutu(ctx, x0 - 0.05, x0 + 0.04, 0, 1.15, za - 0.04, zb, { on: '#6e4a30', ust: '#83593b', yan: '#5c3b25', sag: '#7a5236' }, MK, lw);
  K.kutu(ctx, x0, x1, 0.05, y - 0.16, za, zb, { on: '#5c3b25', ust: '#6e4a30', yan: '#4a2e1c' }, MK, lw);
  K.kutu(ctx, x0 + 0.04, x1, y - 0.16, y, za + 0.02, zb - 0.02, { on: '#eae6df', ust: '#f2efe9', yan: '#d6d1c8' }, MK, lw);
  // yastıklar
  for (const zz of [[za + 0.12, za + 0.68], [za + 0.78, zb - 0.1]]) K.kutu(ctx, x0 + 0.08, x0 + 0.48, y, y + 0.16, zz[0], zz[1], { on: '#ffffff', ust: '#fbfaf7', yan: '#e3e0d9' }, MK, lw * 0.8);
  // yorgan (lavanta)
  K.kutu(ctx, x0 + 0.42, x1 + 0.02, y - 0.24, y + 0.06, za - 0.02, zb - 0.02, { on: '#b7a6cc', ust: '#c3b3d6', yan: '#a090b8' }, MK, lw);
  K.cizgi(ctx, [x0 + 0.9, y + 0.062, za], [x0 + 0.95, y + 0.062, zb - 0.05], '#9a89b3', lw * 0.8);
  K.cizgi(ctx, [x0 + 1.5, y + 0.062, za], [x0 + 1.45, y + 0.062, zb - 0.05], '#9a89b3', lw * 0.8);
  // ayakucu tahtası
  K.kutu(ctx, x1 - 0.04, x1 + 0.05, 0, 0.72, za - 0.04, zb, { on: '#6e4a30', ust: '#83593b', yan: '#5c3b25' }, MK, lw);
}

/* =========================================================================
   YEMEK ODASI   x: -2.6..2.6   z: 0..4.4   h: 2.9   (sabah)
   ========================================================================= */
const YEM = { x0: -2.6, x1: 2.6, z0: 0, z1: 4.4, h: 2.9 };
const MASA = { x0: -1.25, x1: 1.25, za: 1.75, zb: 2.6, y: 0.76 };
const YMR = { duvar: '#efdcb4', duvarK: '#e2cda3', desen: '#d5bb8a', zemin: '#8d5d3d', zeminK: '#6f472c', tavan: '#efe3c8', lambriR: '#8a5a38', lambriA: '#a06b45' };
function yemekOdasi(ctx, K, t, lw, o) {
  odaKabuk(ctx, K, lw, { ...YEM, ...YMR, desenTip: 'damla', desenA: 0.45, lambri: 0.9, onDuvar: o.onDuvar });
  const z = YEM.z1 - 0.01;
  // pencere (arka duvar, sağ) — sabah ışığı
  const X0 = 0.55, X1 = 1.85, Y0 = 0.95, Y1 = 2.35;
  K.ciz(ctx, [[X0 - 0.07, Y0 - 0.08, z], [X0 - 0.07, Y1 + 0.07, z], [X1 + 0.07, Y1 + 0.07, z], [X1 + 0.07, Y0 - 0.08, z]], '#f6f1e6', MK, lw);
  const cam = K.ciz(ctx, [[X0, Y0, z - 0.003], [X0, Y1, z - 0.003], [X1, Y1, z - 0.003], [X1, Y0, z - 0.003]], '#cfe3ef', MK, lw);
  if (cam) {
    ctx.save(); cokgen(ctx, cam); ctx.clip();
    const xs = cam.map(p => p[0]), ys = cam.map(p => p[1]); const l = Math.min(...xs), r = Math.max(...xs), tp = Math.min(...ys), b = Math.max(...ys);
    const g = ctx.createLinearGradient(0, tp, 0, b); g.addColorStop(0, '#bfdcf0'); g.addColorStop(1, '#f3ead2'); ctx.fillStyle = g; ctx.fillRect(l, tp, r - l, b - tp);
    ctx.fillStyle = '#9fb79a'; ctx.beginPath(); ctx.ellipse(lerp(l, r, 0.25), b, (r - l) * 0.35, (b - tp) * 0.35, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#87a585'; ctx.beginPath(); ctx.ellipse(lerp(l, r, 0.8), b, (r - l) * 0.3, (b - tp) * 0.25, 0, Math.PI, TAU); ctx.fill();
    ctx.restore();
  }
  K.ciz(ctx, [[(X0 + X1) / 2 - 0.035, Y0, z - 0.005], [(X0 + X1) / 2 - 0.035, Y1, z - 0.005], [(X0 + X1) / 2 + 0.035, Y1, z - 0.005], [(X0 + X1) / 2 + 0.035, Y0, z - 0.005]], '#f6f1e6', MK, lw * 0.7);
  for (const [a, b] of [[X0 - 0.42, X0 + 0.1], [X1 - 0.1, X1 + 0.42]]) {
    const e = K.ciz(ctx, [[a, 2.55, z - 0.08], [b, 2.55, z - 0.08], [b + 0.03, 0.5, z - 0.09], [a - 0.02, 0.5, z - 0.09]], '#d98a5a', MK, lw);
    if (e) for (let i = 1; i < 4; i++) { const k = i / 4; const p1 = K.p(lerp(a, b, k), 2.55, z - 0.08), p2 = K.p(lerp(a, b, k) + 0.01, 0.5, z - 0.09); ctx.strokeStyle = '#b86c42'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); }
  }
  K.ciz(ctx, [[X0 - 0.5, 2.6, z - 0.07], [X0 - 0.5, 2.64, z - 0.07], [X1 + 0.5, 2.64, z - 0.07], [X1 + 0.5, 2.6, z - 0.07]], '#5d4a3a', MK, lw * 0.7);
  // konsol + örtülü ayna (arka duvar, sol)
  K.kutu(ctx, -2.2, -0.6, 0, 0.85, z - 0.45, z - 0.01, { on: '#7a4c2e', ust: '#93613f', yan: '#5c3720' }, MK, lw);
  for (const x of [-1.95, -1.4, -0.85]) K.cizgi(ctx, [x, 0.2, z - 0.452], [x, 0.7, z - 0.452], MK, lw * 0.8);
  duvaraYapistir(ctx, K, [-1.85, 2.3, z - 0.02], [-0.95, 2.3, z - 0.02], [-1.85, 0.98, z - 0.02], 100, 146, g => ortuluAynaCiz(g, 100, 146, lw * 0.5));
  // konsolun üstünde küçük siyah kurdeleli portre
  duvaraYapistir(ctx, K, [-0.82, 1.32, z - 0.2], [-0.62, 1.32, z - 0.18], [-0.82, 0.86, z - 0.2], 100, 125, g => portreCiz(g, 100, 125, lw * 1.6));
  // halı
  K.ciz(ctx, [[-1.9, 0.005, 0.95], [1.9, 0.005, 0.95], [1.9, 0.005, 3.5], [-1.9, 0.005, 3.5]], '#7a3a34', MK, lw);
  K.ciz(ctx, [[-1.78, 0.006, 1.07], [1.78, 0.006, 1.07], [1.78, 0.006, 3.38], [-1.78, 0.006, 3.38]], null, '#d9b27a', lw * 0.9);
}
function sandalyeCiz(ctx, K, lw, x, z, arkaYon, sirtH = 0.55) {
  // arkaYon: +1 → sırtlık z+ tarafında (kişi -z'ye bakar)
  const s = 0.22, y = 0.46;
  K.kutu(ctx, x - s, x + s, y - 0.05, y, z - s, z + s, { on: '#6b4128', ust: '#8a5a38', yan: '#553220' }, MK, lw * 0.8);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.kutu(ctx, x + a * s * 0.85 - 0.025, x + a * s * 0.85 + 0.025, 0, y - 0.05, z + b * s * 0.85 - 0.025, z + b * s * 0.85 + 0.025, { on: '#553220', ust: '#6b4128', yan: '#432818' }, MK, lw * 0.6);
  const zs = z + arkaYon * s;
  K.kutu(ctx, x - s, x + s, y, y + sirtH, zs - 0.03, zs + 0.03, { on: '#6b4128', ust: '#8a5a38', yan: '#553220' }, MK, lw * 0.8);
}
function masaCiz(ctx, K, t, lw, o) {
  const { x0, x1, za, zb, y } = MASA;
  for (const [a, b] of [[x0 + 0.1, za + 0.1], [x1 - 0.1, za + 0.1], [x0 + 0.1, zb - 0.1], [x1 - 0.1, zb - 0.1]]) K.kutu(ctx, a - 0.035, a + 0.035, 0, y, b - 0.035, b + 0.035, { on: '#5c3720', ust: '#7a4c2e', yan: '#4a2c18' }, MK, lw * 0.7);
  const sars = o.sarsinti || 0;
  // örtü: üst + sarkan kenarlar
  K.kutu(ctx, x0 - 0.06, x1 + 0.06, y - 0.28, y + 0.012, za - 0.06, zb + 0.06, { on: '#f7f4ec', ust: '#fbf9f3', yan: '#e6e1d4', arka: '#efebe1' }, MK, lw);
  K.cizgi(ctx, [x0 - 0.06, y - 0.1, za - 0.062], [x1 + 0.06, y - 0.1, za - 0.062], 'rgba(180,170,150,0.5)', lw * 0.6);
  // yemekler
  const ob = (x, z) => [x + sars * 0.004 * Math.sin(t * 60 + x * 7), y + 0.013, z];
  const tabak = (x, z, ic) => {
    const c = ob(x, z), m = K.yerles(...c); if (m.d < 0.2) return;
    const r = m.s * 0.12, ry = r * Math.max(0.18, Math.abs(K.sp_) * 0.9 + 0.1);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = MK; ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.ellipse(m.x, m.y, r, ry, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,150,190,0.6)'; ctx.beginPath(); ctx.ellipse(m.x, m.y, r * 0.75, ry * 0.75, 0, 0, TAU); ctx.stroke();
    if (ic) { ctx.fillStyle = '#e0763c'; ctx.beginPath(); ctx.ellipse(m.x, m.y, r * 0.5, ry * 0.45, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#f4d35e'; ctx.beginPath(); ctx.ellipse(m.x + r * 0.12, m.y - ry * 0.05, r * 0.18, ry * 0.16, 0, 0, TAU); ctx.fill(); }
  };
  const bardak = (x, z) => {
    const c = ob(x, z), m = K.yerles(...c), u = K.yerles(c[0], c[1] + 0.1, c[2]); if (m.d < 0.2) return;
    const r = m.s * 0.03, h = m.y - u.y;
    ctx.fillStyle = '#f2ece0'; ctx.strokeStyle = MK; ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.ellipse(m.x, m.y, r * 1.6, r * 0.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(m.x - r * 0.8, m.y); ctx.quadraticCurveTo(m.x - r * 0.4, m.y - h * 0.5, m.x - r, u.y); ctx.lineTo(m.x + r, u.y); ctx.quadraticCurveTo(m.x + r * 0.4, m.y - h * 0.5, m.x + r * 0.8, m.y); ctx.closePath();
    ctx.fillStyle = '#b5401f'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(m.x - r * 0.6, u.y + h * 0.15, r * 0.3, h * 0.5);
  };
  // ortada menemen sahanı
  if (o.sahan !== false) {
    const c = ob(0.05, 2.15), m = K.yerles(...c);
    if (m.d > 0.2) {
      const r = m.s * 0.17, ry = r * Math.max(0.2, Math.abs(K.sp_) * 0.9 + 0.12);
      ctx.fillStyle = '#3a3a3e'; ctx.strokeStyle = MK; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(m.x, m.y, r * 1.1, ry * 1.1, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9632f'; ctx.beginPath(); ctx.ellipse(m.x, m.y - ry * 0.05, r * 0.92, ry * 0.85, 0, 0, TAU); ctx.fill();
      const rr = rng(9); for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 3 ? '#f2c94c' : '#6aa84f'; ctx.beginPath(); ctx.ellipse(m.x + (rr() - 0.5) * r * 1.3, m.y + (rr() - 0.5) * ry, r * 0.13, ry * 0.12, 0, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = '#2a2a2c'; ctx.lineWidth = lw * 2.4; ctx.beginPath(); ctx.moveTo(m.x + r * 1.05, m.y); ctx.lineTo(m.x + r * 1.7, m.y - ry * 0.1); ctx.stroke();
    }
  }
  const yerler = o.yerler || [[-0.75, 2.4], [0, 2.4], [0.75, 2.4], [-0.4, 1.95], [0.4, 1.95]];
  for (const [x, z] of yerler) { tabak(x, z, true); bardak(x + 0.24, z + 0.02); }
  // ekmek sepeti + zeytin
  { const c = ob(-0.55, 2.15), m = K.yerles(...c); if (m.d > 0.2) { const r = m.s * 0.1; ctx.fillStyle = '#b07a3e'; ctx.strokeStyle = MK; ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.ellipse(m.x, m.y, r * 1.2, r * 0.45, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8c27e'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(m.x - r * 0.5 + i * r * 0.5, m.y - r * 0.25, r * 0.35, r * 0.2, 0.3, 0, TAU); ctx.fill(); ctx.stroke(); } } }
  { const c = ob(0.62, 2.12), m = K.yerles(...c); if (m.d > 0.2) { const r = m.s * 0.06; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = MK; ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.ellipse(m.x, m.y, r * 1.3, r * 0.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2e2a2a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(m.x - r * 0.6 + i * r * 0.4, m.y - r * 0.1, r * 0.2, 0, TAU); ctx.fill(); } } }
  if (o.dusenKasik) { const c = ob(-0.05, 2.36), m = K.yerles(...c); if (m.d > 0.2) { ctx.strokeStyle = '#c9ccd2'; ctx.lineWidth = lw * 2; ctx.beginPath(); ctx.moveTo(m.x - m.s * 0.08, m.y); ctx.lineTo(m.x + m.s * 0.06, m.y - m.s * 0.01); ctx.stroke(); } }
}

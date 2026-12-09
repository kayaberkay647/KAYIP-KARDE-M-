// YAYLADA AYAK İZİ 1. Bölüm — çekimler için yardımcılar: yerleşim, oturma, eller, telefon, fener, küçük nesneler
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const { W, H, P, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp } = C;

// ayakları zeminY'de olacak şekilde karakter
function ayakta(ctx, ad, x, zeminY, s, o = {}) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip];
  return O.kisi(ctx, ad, x, zeminY + b.basY * s * (k.olcek || 1), s, o);
}
function basYeri(ad, zeminY, s) { const k = Kr.K[ad], b = Kr.TIP[k.tip]; return zeminY + b.basY * s * (k.olcek || 1); }

// oturan karakter (önden): kalça oturakY'de, ayaklar zeminY'de
function oturan(ctx, ad, x, oturakY, zeminY, s, o = {}) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = s * (k.olcek || 1);
  const koken = oturakY - (b.kalcaY + 40) * ss;
  const renk = k.alt.renk;
  // baldırlar (dizden aşağı)
  for (const tr of [-1, 1]) {
    const dx = x + tr * b.kalcaW * 0.55 * ss, ay = zeminY;
    uzuv(ctx, [[dx, oturakY + 40 * ss], [dx + tr * 6 * ss, ay - 24 * ss]], b.bacakG * ss, renk, b.lw * ss);
    sekil(ctx, egri([[dx - b.bacakG * 0.65 * ss, ay], [dx - b.bacakG * 0.55 * ss, ay - 34 * ss], [dx + b.bacakG * 0.55 * ss, ay - 34 * ss], [dx + b.bacakG * 0.7 * ss, ay]]), k.ayakkabi, { lw: b.lw * ss });
  }
  const r = O.kisi(ctx, ad, x, koken + b.basY * ss, s, { ...o, bacak: false, zeminGolge: false });
  // kucak (öne uzanan uyluklar)
  sekil(ctx, yuvarlakDik(x - b.kalcaW * 1.1 * ss, oturakY - 20 * ss, b.kalcaW * 2.2 * ss, 80 * ss, 34 * ss), renk, { lw: b.lw * ss });
  cizgi(ctx, [[x, oturakY - 10 * ss], [x, oturakY + 50 * ss]], 3 * ss, rgba(KONTUR, 0.5));
  if (o.kucak) o.kucak(ctx, x, oturakY, ss);
  return r;
}

// iki eklemli kol IK: yerel hedef T'ye uzanan [üst kol açısı, dirsek bükümü]
function kolIK(tip, taraf, T, dirsekYukari = false) {
  const b = Kr.TIP[tip];
  const S = [taraf * (b.omuzW - b.kolG * 0.45), b.omuzY + b.kolG * 0.42];
  const L1 = b.kolU, L2 = b.kolA;
  const dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy);
  const dm = Math.min(Math.max(d, Math.abs(L1 - L2) + 1), L1 + L2 - 1);
  const ux = dx / (d || 1), uy = dy / (d || 1);
  const a = (L1 * L1 - L2 * L2 + dm * dm) / (2 * dm), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const Pm = [S[0] + ux * a, S[1] + uy * a]; const sg = dirsekYukari ? -1 : 1;
  const E = [Pm[0] - uy * h * sg * taraf, Pm[1] + ux * h * sg * taraf]; const El = [S[0] + ux * dm, S[1] + uy * dm];
  const r1 = Math.atan2((E[0] - S[0]) / (taraf * L1), (E[1] - S[1]) / L1);
  const r2 = Math.atan2((El[0] - E[0]) / (taraf * L2), (El[1] - E[1]) / L2);
  return [r1 * 180 / Math.PI, (r2 - r1) * 180 / Math.PI];
}
// dünya hedefi → yerel hedef
function yerel(ad, x, zeminY, s, wx, wy) { const k = Kr.K[ad]; const ss = s * (k.olcek || 1); return [(wx - x) / ss, (wy - zeminY) / ss]; }

// açık avuç (ağız kapama vb.); arka: kol (0,60)→(0,420)
function acikEl(ctx, x, y, s, rot, ten, kol) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (kol) { uzuv(ctx, [[0, 60], [0, 420]], 118, kol, 5); uzuv(ctx, [[0, 60], [0, 90]], 122, koyu(kol, 0.12), 4); }
  sekil(ctx, egri([[-54, 60], [-60, -20], [-40, -62], [40, -62], [60, -20], [54, 60]], true, 0.5), ten, { lw: 5 });
  [[-38, -0.12, 96], [-13, -0.04, 112], [13, 0.03, 108], [37, 0.1, 90]].forEach(([fx, a, L]) => { ctx.save(); ctx.translate(fx, -52); ctx.rotate(a); sekil(ctx, yuvarlakDik(-12, -L, 24, L + 10, 12), ten, { lw: 4 }); ctx.restore(); });
  sekil(ctx, egri([[-50, 20], [-84, -10], [-96, -46], [-80, -56], [-58, -26], [-40, 0]], true, 0.5), ten, { lw: 4.5 });
  ctx.restore();
}

// telefon kilit ekranı
function kilitEkrani(saat, tarih, o = {}) {
  return (c, x, y, w, h) => {
    c.fillStyle = dogrusalGrad(c, 0, y, 0, y + h, [[0, '#2a2350'], [0.6, '#4a3a6a'], [1, '#d08a6a']]); c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + w * (0.2 + i * 0.17), y + h * (0.75 - (i % 2) * 0.1), w * 0.18, 0, 7); c.fill(); }
    O.durumCubugu(c, x + w * 0.06, y + h * 0.035, w * 0.88, 2, true, '');
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `${Math.round(w * 0.075)}px Sans2`; c.fillText(tarih, x + w / 2, y + h * 0.16);
    c.font = `bold ${Math.round(w * 0.3)}px Sans2`; c.fillText(saat, x + w / 2, y + h * 0.28);
    if (o.bildirim) { sekil(c, yuvarlakDik(x + w * 0.06, y + h * 0.48, w * 0.88, h * 0.1, w * 0.05), 'rgba(255,255,255,0.75)', { lw: 0, kontur: false }); c.fillStyle = '#2a2a33'; c.textAlign = 'left'; c.font = `${Math.round(w * 0.05)}px Sans2`; c.fillText(o.bildirim, x + w * 0.12, y + h * 0.53); }
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(x + w * 0.35, y + h * 0.95, w * 0.3, h * 0.008);
  };
}
// telefonu tutan el + ekran; (x,y) telefon merkezi
function telefonluEl(ctx, x, y, s, rot, saat, tarih, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (o.kol) uzuv(ctx, [[60, 300], [120, 900]], 150, o.kol, 5);
  O.telefon(ctx, 0, 0, 300, 600, kilitEkrani(saat, tarih, o), {});
  // başparmak + parmaklar kenarda
  const ten = o.ten || '#f3d2bb';
  sekil(ctx, egri([[150, 120], [200, 60], [230, 140], [200, 300], [150, 320]], true, 0.4), ten, { lw: 5 });
  for (let i = 0; i < 3; i++) sekil(ctx, yuvarlakDik(-172, -40 + i * 70, 50, 56, 24), ten, { lw: 4 });
  sekil(ctx, egri([[-150, 200], [-60, 250], [80, 260], [160, 300], [140, 420], [-120, 420]], true, 0.4), ten, { lw: 5 });
  ctx.restore();
  isik(ctx, x, y, 520 * s * 2.2, '#9fb8ff', 0.22);
}
// fener ışığı konisi (screen)
function fener(ctx, x, y, aci, uzun, gen, g = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.globalCompositeOperation = 'screen';
  const gr = ctx.createLinearGradient(0, 0, uzun, 0); gr.addColorStop(0, `rgba(230,240,255,${0.55 * g})`); gr.addColorStop(1, 'rgba(230,240,255,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(uzun, -gen); ctx.lineTo(uzun, gen); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
  ctx.restore();
  isik(ctx, x, y, 60, '#ffffff', 0.8 * g);
}
function simit(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const p = P(); p.arc(0, 0, 70, 0, Math.PI * 2); p.arc(0, 0, 30, 0, Math.PI * 2, true);
  ctx.save(); ctx.fillStyle = '#b8642a'; ctx.fill(p, 'evenodd'); ctx.lineWidth = 5; ctx.strokeStyle = KONTUR; ctx.stroke(p); ctx.restore();
  const r = tohum(6); ctx.fillStyle = '#f3e2b0'; for (let i = 0; i < 40; i++) { const a = r() * 6.28, rr = 36 + r() * 30; ctx.beginPath(); ctx.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, 4, 2.5, a, 0, 7); ctx.fill(); }
  ctx.restore();
}
function aidatDefteri(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(-90, -130, 180, 260, 8), '#2f5a3a', { lw: 5, golge: (c) => { c.fillStyle = '#e9e1cc'; c.fillRect(70, -126, 14, 252); c.fillStyle = '#c9a14a'; c.fillRect(-60, -70, 120, 40); } });
  ctx.font = 'bold 26px Sans2'; ctx.fillStyle = '#2a2a2e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AİDAT', 0, -50);
  ctx.restore();
}
function anahtarlik(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#8a8a90'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.stroke();
  for (const [a, r] of [[0.6, '#c9a14a'], [1.3, '#b9bcc4']]) { ctx.save(); ctx.rotate(a); sekil(ctx, yuvarlakDik(-8, 14, 16, 70, 4), r, { lw: 3 }); sekil(ctx, elips(0, 20, 16, 16), r, { lw: 3 }); cizgi(ctx, [[8, 64], [18, 64], [18, 74]], 5, r); ctx.restore(); }
  ctx.restore();
}
// ter damlası
function ter(ctx, x, y, s, f) {
  if (f <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, f * 3) * (1 - Math.max(0, f - 0.8) * 5);
  const yy = y + f * 60 * s;
  sekil(ctx, egri([[x, yy - 22 * s], [x + 12 * s, yy + 4 * s], [x, yy + 14 * s], [x - 12 * s, yy + 4 * s]], true, 0.5), '#bfe0f5', { lw: 3 * s });
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - 3 * s, yy + 2 * s, 3 * s, 0, 7); ctx.fill();
  ctx.restore();
}
// alev titremesi (0.8..1)
function titre(t, hiz = 1) { return 0.84 + 0.16 * Math.sin(t * 11 * hiz) * Math.sin(t * 6.7 * hiz + 1); }
// kıvılcımlar
function kivilcim(ctx, x, y, t, t0, n = 18, g = 1) {
  const u = t - t0; if (u < 0 || u > 1.2) return;
  const r = tohum(Math.floor(t0 * 100)); ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.2, v = 260 + r() * 420, px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 300 * u * u; ctx.fillStyle = `rgba(255,${180 + Math.floor(r() * 60)},90,${(1 - u / 1.2) * g})`; ctx.beginPath(); ctx.arc(px, py, 4 + r() * 4, 0, 7); ctx.fill(); }
  ctx.restore();
}

// iki elle önde tutulan koli (onEl içinde)
function koliTut(c, eL, eR, yazi = '', w0 = 0, h = 220) {
  const w = w0 || Math.abs(eR[0] - eL[0]) + 40;
  const cx = (eL[0] + eR[0]) / 2, ust = Math.min(eL[1], eR[1]) - h * 0.55;
  require('./ortak1').koli(c, cx - w / 2, ust + h, w, h, yazi, { derin: 50 });
}
module.exports = { koliTut, ayakta, basYeri, oturan, kolIK, yerel, acikEl, kilitEkrani, telefonluEl, fener, simit, aidatDefteri, anahtarlik, ter, titre, kivilcim };

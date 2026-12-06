// KAPICI DAİRESİ 4.–5. Bölüm — ortak mekânlar ve nesneler
// Kadraj kuralı: karakterler her çekimde baştan ayağa kadrajda (kontrol: node kadraj.js).
// Bu dosyadaki yardımcılar kişileri hep Y.ayakta ile tam boy çizer; kopuk el/kol yok.
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('../b02/ortak2');
const T = require('../b03/ortak3');
const { mum, tara } = require('../mumboya');
const { W, H, sekil, uzuv, cizgi, elips, egri, cokgen, yuvarlakDik, rgba, radyalGrad, dogrusalGrad, tohum, karis, koyu, isik, kis, lerp, cikis, ioCubic, yumusak, KONTUR } = C;

const K = B.KAPI, KP1 = T.KAPI1, KZ = B.KAZAN;
const ELGRI = T.ELGRI;
const KK = { x: 1080, y: 990, w: 270, h: 510 };     // kömürlük kapısı (kazan dairesinde)
const KOMUR = { x: 600, w: 520, h: 330 };

// ---------- ışık ----------
const sabahIsik = (ctx, g = 1) => isik(ctx, 900, 700, 900, '#ffe1a8', 0.22 * g);
const geceIsik = (ctx, g = 1) => { O.gece(ctx, 0.5 * g, '#2a3a6e'); isik(ctx, 560, 300, 700, '#ffd27a', 0.14 * g); };
const nabiz = (t, hz = 7.2) => Math.pow(Math.max(0, Math.sin(t * hz)), 10);

// ---------- el nesneleri (kişinin kendi eline bağlı) ----------
const kurekSag = (dy = -170, s = 0.6, rot = 0.06) => (c, eL, eR) => B.kurek(c, eR[0] + 4, eR[1] + dy, s, rot, {});
const kurekSol = (dy = -170, s = 0.6, rot = -0.06) => (c, eL) => B.kurek(c, eL[0] - 4, eL[1] + dy, s, rot, {});
const torbaSag = (yazi, s = 0.75, dy = 205) => (c, eL, eR) => B.torba(c, eR[0] + 6, eR[1] + dy, s, { yazi });
const torbaSol = (yazi, s = 0.75, dy = 205) => (c, eL) => B.torba(c, eL[0] - 6, eL[1] + dy, s, { yazi });
const defterSol = (c, eL) => Y.aidatDefteri(c, eL[0] + 10, eL[1] - 60, 0.7, -0.2);
const anahtarlikSag = (c, eL, eR) => Y.anahtarlik(c, eR[0] + 6, eR[1] + 20, 1.6);

// ---------- tam boy kişi (ağız ve göz zamanlamasıyla) ----------
function kisi(c, s, ad, x, zy, sc, o = {}) {
  const ses = ad.split('_')[0];
  return Y.ayakta(c, ad, x, zy, sc, { t: s.t, goz: s.goz(ses), agiz: s.agiz(ses), ...o });
}
// adım adım yürüme yolu: noktalar arasında p (0..1) ile konum + zıplama
function yol(noktalar, p, ziplama = 14) {
  const f = kis(p) * (noktalar.length - 1), k = Math.min(noktalar.length - 2, Math.floor(f)), fr = f - k;
  return [lerp(noktalar[k][0], noktalar[k + 1][0], fr), lerp(noktalar[k][1], noktalar[k + 1][1], fr) - Math.abs(Math.sin(fr * Math.PI)) * ziplama];
}
// bodrum merdiveni basamakları (B.bodrumKapi, alttan üste)
const BODRUM_BASAMAK = Array.from({ length: 7 }, (_, i) => [820 + 60 * i + 50, 1470 - 70 * i]);
// sahanlık: yukarı çıkan merdiven basamakları (B.sahanlik)
const SAHANLIK_BASAMAK = Array.from({ length: 6 }, (_, i) => [760 + i * 70 + 35, 1500 - (i + 1) * 64]);

// katlanmış gri kapıcı önlüğü (elde)
function onlukKatli(ctx, x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(-70, -40, 140, 80, 10), '#8e9194', { lw: 4, golge: (c) => { c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(-70, 4, 140, 10); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(-60, -34, 120, 8); } });
  cizgi(ctx, [[-50, -38], [-64, -70], [-30, -44]], 6, '#6e7175');
  ctx.restore();
}
const onlukSol = (c, eL) => onlukKatli(c, eL[0] - 4, eL[1] + 20, 0.9, -0.1);
const onlukSag = (c, eL, eR) => onlukKatli(c, eR[0] + 4, eR[1] + 20, 0.9, 0.1);

// ---------- Rıza: siluet (gözlerde ateş) — her zaman tam boy ----------
function rizaSiluet(c, s, x, zy, sc, o = {}) {
  const basY = Y.basYeri('RIZA', zy, sc);
  T.karanlikKisi(c, 'RIZA', x, basY, sc, { t: s.t, agiz: s.agiz('RIZA', 0.8), goz: 1, bakis: o.bakis || [0, 0.2], don: o.don || 0, egim: o.egim || 0,
    ifade: { kas: 0.12 }, kolL: o.kolL || 'yan', kolR: o.kolR || 'yan', onEl: o.onEl, sonEl: o.sonEl }, o.koyu == null ? 0.9 : o.koyu, o.a == null ? 1 : o.a);
  if ((o.goz == null ? 1 : o.goz) > 0) T.gozParilti(c, 'RIZA', x, basY, sc, (o.goz == null ? 1 : o.goz) * (0.85 + 0.15 * Y.titre(s.t)), o.don || 0);
}
function rizaArka(c, s, x, zy, sc, o = {}) {
  Y.ayakta(c, 'RIZA', x, zy, sc, { t: s.t, yon: 'arka', zeminGolge: false, egim: o.egim || 0, kolL: o.kolL || 'yan', kolR: o.kolR || 'yan', onEl: o.onEl, sonEl: o.sonEl });
}

// ---------- kazan dairesi (kömürlük kapısıyla) ----------
function kazan(ctx, s, o = {}) {
  B.kazanDairesi(ctx, { t: s.t, kapak: o.kapak == null ? 1 : o.kapak, ates: o.ates, komur: KOMUR,
    arka: (c) => { T.demirKapi(c, KK.x, KK.y, KK.w, KK.h, { ac: o.ac || 0, ici: o.ici }); if (o.arka) o.arka(c); }, onPlan: o.onPlan });
}
// kazan ağzından taşan alev (o: 0..1)
function atesTasma(ctx, t, g) {
  if (g <= 0) return;
  const cx = KZ.kx + KZ.kw / 2, cy = KZ.ky + KZ.kh * 0.4;
  isik(ctx, cx, cy, 700 * g, '#ff8a2a', 0.5 * g);
  for (let i = 0; i < 7; i++) {
    const a = -0.4 + i * 0.13 + Math.sin(t * 7 + i) * 0.08, L = (220 + 160 * Math.sin(t * 9 + i * 2)) * g;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.fillStyle = dogrusalGrad(ctx, 0, 0, L * 1.6, 0, [[0, rgba('#fff0a0', 0.9 * g)], [0.4, rgba('#ff9a2a', 0.8 * g)], [1, 'rgba(255,60,0,0)']]);
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(L * 0.8, -60 - 30 * Math.sin(t * 11 + i), L * 1.6, 0); ctx.quadraticCurveTo(L * 0.8, 60, 0, 40); ctx.fill();
    ctx.restore();
  }
}
// numaralı torba sırası (zeminde)
function torbaSirasi(ctx, nums, x0, y0, dx, s = 0.6) {
  nums.forEach((n, i) => { if (n != null) B.torba(ctx, x0 + i * dx, y0 + (i % 2) * 14, s, { yazi: String(n) }); });
}

// ---------- ilan: YENİ KAPICIMIZ ----------
function ilanKapici(ctx, x, y, w, rot = 0, o = {}) {
  const h = w * 1.25, f = w / 300;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(f, f);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-144, -180, 300, 375);
  sekil(ctx, yuvarlakDik(-150, -188, 300, 375, 3), '#fbf8f0', { lw: 3 });
  // raptiyeler
  for (const [px, py, r] of [[-126, -168, '#c0392b'], [126, -168, '#2a6ab0']]) { ctx.fillStyle = r; ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2a2a33';
  ctx.font = 'bold 30px Sans2'; ctx.fillText('YENİ KAPICIMIZ:', 0, -112);
  ctx.font = 'bold 46px Serif2'; ctx.fillStyle = '#b02a20'; ctx.fillText('DEFNE', 0, -48); ctx.fillText('HANIM', 0, 4);
  ctx.strokeStyle = '#2a2a33'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-110, 42); ctx.lineTo(110, 42); ctx.stroke();
  ctx.fillStyle = '#2a2a33'; ctx.font = '23px Sans2'; ctx.fillText('Çöpler gece 23.00\'te', 0, 78); ctx.fillText('kapı önüne.', 0, 108);
  ctx.font = 'italic 24px Serif2'; ctx.fillText('— Yönetim', 50, 150);
  ctx.restore();
}
function holPano(ctx, o = {}) {
  B.hol(ctx, {});
  ilanKapici(ctx, 330, 812, 250, -0.025);
}

// ---------- 1 numaralı kapı (Necdet) ----------
function kapi1(ctx, s, o = {}) {
  T.holKapi1(ctx, { t: s.t, ac: o.ac || 0, isik: o.isik, ici: o.ici, onPlan: (c) => {
    if (o.satilik) { c.save(); c.translate(KP1.x + KP1.w * 0.5, KP1.y + 330); T.ilan(c, 0, 0, 220, -0.03, { daire: 'DAİRE 1', bilgi: 'Emlakçı Kemal', bilgiNo: 'Çarşı içi' }); c.restore(); }
    if (o.sicak) { // kapı altından turuncu ışık ve duman
      const g = o.sicak, ti = Y.titre(s.t);
      c.save(); c.globalCompositeOperation = 'screen';
      c.fillStyle = dogrusalGrad(c, 0, KP1.y + KP1.h - 10, 0, KP1.y + KP1.h + 130, [[0, rgba('#ff9a3a', 0.9 * g * ti)], [1, 'rgba(255,120,40,0)']]);
      c.fillRect(KP1.x - 40, KP1.y + KP1.h - 10, KP1.w + 80, 140);
      c.restore();
      isik(c, KP1.x + KP1.w / 2, KP1.y + KP1.h, 380 * g, '#ff7a2a', 0.35 * g * ti);
      duman(c, s.t, KP1.x + KP1.w / 2, KP1.y + KP1.h - 10, KP1.w, g);
    }
    if (o.onPlan) o.onPlan(c);
  } });
}
function duman(ctx, t, x, y, w, g) {
  const r = tohum(12);
  for (let i = 0; i < 10; i++) {
    const f = ((t * 0.35 + r()) % 1), px = x + (r() - 0.5) * w + Math.sin(t * 1.5 + i) * 30, py = y - f * 380;
    ctx.fillStyle = rgba('#6a6266', 0.28 * g * Math.sin(f * Math.PI)); ctx.beginPath(); ctx.ellipse(px, py, 50 + f * 70, 32 + f * 40, 0, 0, 7); ctx.fill();
  }
}
// sahanlık kapısının altından sızan ateş ışığı (B.KAPI)
function kapiAltiAtes(ctx, t, g) {
  if (g <= 0) return;
  const ti = Y.titre(t);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = dogrusalGrad(ctx, 0, K.y + K.h - 8, 0, K.y + K.h + 140, [[0, rgba('#ff9a3a', 0.9 * g * ti)], [1, 'rgba(255,120,40,0)']]);
  ctx.fillRect(K.x - 40, K.y + K.h - 8, K.w + 80, 150);
  ctx.restore();
  isik(ctx, K.x + K.w / 2, K.y + K.h, 360 * g, '#ff7a2a', 0.35 * g * ti);
  duman(ctx, t, K.x + K.w / 2, K.y + K.h - 10, K.w, g);
}
// merdivenden tırmanan ateş ışığı (sağ alttan sol üste dalga)
function atesDalgasi(ctx, t, p, g = 1) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen';
  const yy = lerp(2300, -300, p);
  ctx.fillStyle = dogrusalGrad(ctx, 0, yy - 500, 0, yy + 700, [[0, 'rgba(255,120,40,0)'], [0.45, rgba('#ff8a2a', 0.55 * g * Y.titre(t))], [1, rgba('#ff5a10', 0.25 * g)]]);
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ---------- Arda'nın 4. resmi: önlüklü abla kazanın başında, yanında küçük çocuk, kapı 6 kırmızı halkalı ----------
function cizimCocuk(ctx, x, y, sc, f, seed) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  tara(ctx, D.daire(0, 0, 16), f, '#f3d2bb', 5, seed, 0.9); mum(ctx, D.daire(0, 0, 17), f, '#5a4030', 4, seed + 1);
  tara(ctx, [[-17, -10], [17, -10], [14, -20], [-14, -20]], f, '#6a4228', 4, seed + 2, 0.9);
  tara(ctx, [[-16, 20], [16, 20], [18, 74], [-18, 74]], f, '#3a7ac0', 5, seed + 3, 0.9);
  mum(ctx, [[-8, 74], [-10, 112]], f, '#3a3a40', 6, seed + 4); mum(ctx, [[8, 74], [10, 112]], f, '#3a3a40', 6, seed + 5);
  mum(ctx, [[-16, 30], [-30, 60]], f, '#3a7ac0', 5, seed + 6); mum(ctx, [[16, 30], [30, 60]], f, '#3a7ac0', 5, seed + 7);
  ctx.restore();
}
function cizimKazan(ctx, x, y, w, h, f, seed, t = 0) {
  tara(ctx, [[x, y + h], [x, y + 40], [x + w * 0.2, y], [x + w * 0.8, y], [x + w, y + 40], [x + w, y + h]], f, '#2b2b30', 8, seed, 0.85);
  mum(ctx, [[x, y + h], [x, y + 40], [x + w * 0.2, y], [x + w * 0.8, y], [x + w, y + 40], [x + w, y + h]], f, '#111114', 6, seed + 1);
  const af = kis((f - 0.4) / 0.6), tt = Math.sin(t * 9) * 4;
  tara(ctx, [[x + w * 0.25, y + h * 0.75], [x + w * 0.25, y + h * 0.45], [x + w * 0.75, y + h * 0.45], [x + w * 0.75, y + h * 0.75]], af, '#ff8a2a', 6, seed + 2, 0.95);
  mum(ctx, [[x + w * 0.27, y + h * 0.75], [x + w * 0.35, y + h * 0.52 + tt], [x + w * 0.45, y + h * 0.62], [x + w * 0.55, y + h * 0.5 - tt], [x + w * 0.65, y + h * 0.62], [x + w * 0.73, y + h * 0.75]], af, '#e0331f', 5, seed + 3);
}
function resim4(c, w, h, f, t) {
  c.drawImage(C.kagitDoku(), 0, 0, w, h);
  const a = (t0, d) => kis((f - t0) / d);
  cizimKazan(c, w * 0.08, h * 0.28, w * 0.42, h * 0.5, a(0, 0.3), 10, t);
  D.cizimKiz(c, w * 0.6, h * 0.34, w / 360, a(0.2, 0.3), 30, { onluk: true });
  cizimCocuk(c, w * 0.16, h * 0.66, w / 520, a(0.4, 0.25), 50);
  D.cizimKapi(c, w * 0.74, h * 0.52, w * 0.2, h * 0.36, '6', a(0.55, 0.25), 70);
  const hl = a(0.75, 0.25); if (hl > 0) mum(c, D.daire(w * 0.84, h * 0.7, w * 0.15, 22, h * 0.21), hl, '#c0392b', 7, 90);
  mum(c, [[0, h * 0.86], [w, h * 0.86]], a(0.1, 0.2), '#6a5a3a', 5, 95);
}

// ---------- kömürlük kapısı, içeriden (3. bölümden) ; ac: 0..1 aralanma ----------
const IK = { x: 600, y: 640, w: 400, h: 860 };
function icKapi(ctx, t, o = {}) {
  const ac = o.ac || 0, ti = Y.titre(t);
  ctx.fillStyle = '#241a16'; ctx.fillRect(-W, -H, W * 3, H * 3);
  const r = tohum(53); for (let j = 0; j < 40; j++) for (let i = -6; i < 16; i++) { if (r() < 0.45) continue; ctx.fillStyle = karis('#33241c', '#46302a', r()); ctx.fillRect(i * 110 + (j % 2) * 55, -900 + j * 60, 104, 54); }
  const { x, y, w, h } = IK;
  sekil(ctx, yuvarlakDik(x - 24, y - 24, w + 48, h + 24, 3), '#1e1c1c', { lw: 5 });
  // aralıktan görünen kazan dairesi
  ctx.fillStyle = '#ff9a3a'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = dogrusalGrad(ctx, x, 0, x + w, 0, [[0, '#ffcf7a'], [1, '#c2541c']]); ctx.fillRect(x, y, w, h);
  const kw = w * (1 - 0.8 * ac);
  sekil(ctx, yuvarlakDik(x + w - kw, y, kw, h, 2), '#2c2d30', { lw: 5, golge: (c) => {
    c.fillStyle = '#18181b'; for (let i = 0; i < 7; i++) for (const yy of [y + 26, y + h * 0.5, y + h - 26]) { c.beginPath(); c.arc(x + w - kw + 24 + i * (kw - 48) / 6, yy, 8, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 10; c.beginPath(); c.moveTo(x + w - kw, y + h * 0.5 + 14); c.lineTo(x + w, y + h * 0.5 + 14); c.stroke();
  } });
  const lx = x + w - kw + 40 * (kw / w), ly = y + h * 0.56;
  if (kw > 120) { sekil(ctx, yuvarlakDik(lx, ly, 100 * (kw / w), 130, 6), '#232224', { lw: 4 }); T.anahtarDelikSekli(ctx, lx + 50 * (kw / w), ly + 58, 0.5, rgba('#ffb04a', 0.95 * ti)); }
  if (ac > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = dogrusalGrad(ctx, x, 0, x - 500, 0, [[0, rgba('#ff9a3a', 0.5 * ac)], [1, 'rgba(255,150,60,0)']]); ctx.fillRect(x - 500, y, 500, h + 400); ctx.restore(); }
  ctx.fillStyle = rgba('#ffa040', 0.9 * ti); ctx.fillRect(x + 4, y + h - 6, w - 8, 8);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = dogrusalGrad(ctx, 0, y + h, 0, y + h + 300, [[0, rgba('#ff9a3a', (0.45 + 0.4 * ac) * ti)], [1, rgba('#ff9a3a', 0)]]); ctx.fillRect(x - 300, y + h, w + 600, 300); ctx.restore();
  sekil(ctx, cokgen([[-600, 1500], [1700, 1500], [1700, 2600], [-600, 2600]]), '#17161a', { lw: 0, kontur: false });
  T.komurParcalari(ctx, [[-600, 1500], [1700, 1500]], 55, 200, 10, 24);
}

module.exports = {
  IK, icKapi,
  onlukKatli, onlukSol, onlukSag, kisi, yol, BODRUM_BASAMAK, SAHANLIK_BASAMAK,
  K, KP1, KZ, KK, KOMUR, ELGRI, sabahIsik, geceIsik, nabiz, kurekSag, kurekSol, torbaSag, torbaSol, defterSol, anahtarlikSag,
  rizaSiluet, rizaArka, kazan, atesTasma, torbaSirasi, ilanKapici, holPano, kapi1, duman, kapiAltiAtes, atesDalgasi,
  cizimCocuk, cizimKazan, resim4,
};

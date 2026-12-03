/* KAYNANAMIN MUSKASI — kare oluşturucu (tüm bölümlerde ortak)
   Bölüm dosyası (bolum_XX.js) BOLUM = { cekimler: [...], muzik: [...] } tanımlar.
   Bu dosya: zaman çizelgesi (replik sürelerinden), kamera, renk tonu, geçişler, dudak senkronu, altyazı. */
'use strict';
const ANA = document.getElementById('c');
let ALTYAZI_ACIK = true;
const FILIGRAN = '';            // kanal adı yazılırsa sağ üstte küçük filigran çıkar (ör. '@kanaladi')
const KAM = { x: 0, y: 0, z: 1 };
let ZAMAN = null;

/* ---------------- zaman çizelgesi ----------------
   cekim.rep: [[id, bekleme], ...]  bekleme: ilk replikte çekim başından, sonrakilerde önceki repliğin bitiminden itibaren (sn).
   cekim.sure: en az süre; cekim.son: son replikten sonra kalan süre (vars. 0.45). */
function zamanKur() {
  const R = window.REPLIKLER, C = BOLUM.cekimler;
  let t = 0;
  const rep = {};
  const RIT = BOLUM.ritim || 1, SC = BOLUM.sureCarpan || 1;   // bölüm temposu: kısa bekleme/kuyrukları ve sessiz çekimleri uzatır
  for (const c of C) {
    c.t0 = t;
    if (c.sure && !c.rep) c.sure *= SC;
    let yerel = 0;
    c.repZaman = {};
    (c.rep || []).forEach(([id, bek], i) => {
      if (!R[id]) { console.warn('replik yok', id); return; }
      const bas = (i === 0 ? 0 : yerel) + (bek <= 0.8 ? bek * RIT : bek);
      c.repZaman[id] = bas;
      rep[id] = { t: c.t0 + bas, kim: R[id].kim, sure: R[id].sure };
      yerel = bas + R[id].sure;
    });
    c.sure = Math.max(c.sure || 0, (c.rep && c.rep.length ? yerel + (c.son ?? 0.45) * ((c.son ?? 0.45) <= 0.8 ? RIT : 1) : 0));
    const zc = z => {  // çekim içi zaman: sayı | 'Lxx' | 'Lxx+0.3' | 'Lxx$-0.2' (replik bitimi) | 'son-0.5'
      if (typeof z === 'number') return z;
      if (z.startsWith('son')) return c.sure + (+(z.slice(3) || 0));
      const m = /^(L\d+)(\$?)([+-][\d.]+)?$/.exec(z); return c.repZaman[m[1]] + (m[2] ? R[m[1]].sure : 0) + (+(m[3] || 0));
    };
    c.zc = zc;
    const kamCoz = k => Array.isArray(k) ? k.map(([z, v, e]) => [zc(z), v, e]) : k;
    c.kamC = kamCoz(c.kam);
    if (c.kesler) c.kesZaman = c.kesler.map(([z, kam]) => [zc(z), kamCoz(kam)]);
    c.darbeC = (c.darbe || []).map(([z, g]) => [zc(z), g]);
    c.yaziC = (c.yazi || []).map(y => ({ ...y, a: zc(y.a ?? 0), b: zc(y.b ?? 'son') }));
    c.t1 = t + c.sure;
    t = c.t1;
  }
  SURE = t;
  // efekt zamanları: sayı (çekim başından) | 'Lxx+0.2' (replik başından) | 'Lxx$+0.1' (replik bitiminden)
  const efekt = [];
  for (const c of C) for (const [ad, z, db, ek] of (c.ses || [])) {
    let ta;
    if (typeof z === 'number') ta = c.t0 + z;
    else { const m = /^(L\d+)(\$?)([+-][\d.]+)?$/.exec(z); const r = rep[m[1]]; ta = r.t + (m[2] ? r.sure : 0) + (+(m[3] || 0)); }
    efekt.push({ ad, t: ta, db: db ?? 0, ...(ek || {}) });
  }
  ZAMAN = {
    sure: SURE, replikler: rep, efekt,
    cekimler: C.map(c => ({ id: c.id, t0: c.t0, t1: c.t1, ortam: c.ortam || null, ton: c.ton })),
    muzik: (BOLUM.muzik || []).map(m => ({ ...m })),
  };
  window.ZAMAN = ZAMAN;
}

/* ---------------- dudak senkronu + göz kırpma ---------------- */
function agizDurum(kim, t) {
  const R = window.REPLIKLER;
  for (const id in ZAMAN.replikler) {
    const z = ZAMAN.replikler[id], r = R[id];
    if (r.kim !== kim || r.ic) continue;
    const f = (t - z.t) * FPS, i = Math.floor(f);
    if (i >= 0 && i < r.acik.length) {
      const a = lerp(r.acik[i], r.acik[Math.min(i + 1, r.acik.length - 1)], f - i) / 99;
      return { acik: a, sekil: r.agiz[i] };
    }
  }
  return { acik: 0, sekil: 'X' };
}
// Konuşma enerjisi: son ~0.35 sn'deki ağız açıklığının ortalaması (baş ve kaş hareketi için)
function konusmaEnerjisi(kim, t) {
  let top = 0; for (let i = 0; i < 6; i++) top += agizDurum(kim, t - i * 0.06).acik;
  return clamp(top / 6 * 1.8);
}
const KIRPMA = {};
function kirpma(ad, t, ekstra = []) {
  if (!KIRPMA[ad]) {
    const r = rng(ad.length * 101 + ad.charCodeAt(0) * 7), out = [];
    let x = 0.6 + r() * 1.5;
    while (x < 400) { out.push(x); if (r() < 0.12) out.push(x + 0.32); x += 2.4 + r() * 2.8; }
    KIRPMA[ad] = out;
  }
  let v = 0;
  for (const b of KIRPMA[ad].concat(ekstra)) {
    const d = t - b; if (d < -0.01 || d > 0.25) continue;
    v = Math.max(v, d < 0.07 ? d / 0.07 : d < 0.11 ? 1 : 1 - (d - 0.11) / 0.12);
  }
  return clamp(v);
}

/* ---------------- karakter çağrısı ---------------- */
// o: { x, y, s, govde, bas, egim, nod, otur, yuru, faz, eller, ifade, bakX, bakY, kirp, agizKapali, isik, kesik, duvak, gozyasi, kiyafet, siluet, alfa, ... }
function kisi(ctx, ad, o = {}) {
  const T = o.T || TASARIM[ad];
  const t = window.SIMDI;
  const sd = ad.length * 3 + ad.charCodeAt(0) + (ad.charCodeAt(ad.length - 1) || 0);
  const mik = o.mikro ?? 1;
  const nef = (o.nefesGenlik ?? 1) * Math.sin(t * TAU / (o.nefesHiz || 3.6) + sd);
  const ifade = typeof o.ifade === 'string' ? IFADE[o.ifade] : (o.ifade || IFADE.notr);
  const agiz = o.agiz || (o.agizKapali ? { acik: 0, sekil: 'X' } : agizDurum(o.sesKim || ad, t));
  const kon = o.agiz ? 0 : konusmaEnerjisi(o.sesKim || ad, t);   // 0..1, yumuşatılmış
  const d = {
    x: o.x || 0, y: o.y || 0, s: o.s || 1, zoom: KAM.z, t,
    govdeYaw: o.govde || 0, yaw: (o.bas ?? o.govde ?? 0) + 0.025 * mik * gur2(t * 0.3, sd),
    egim: (o.egim || 0) + 0.02 * mik * gur2(t * 0.35, sd + 1) + 0.035 * kon * gur(t * 2.2, sd + 3),
    nod: (o.nod || 0) + 0.045 * mik * gur2(t * 0.3, sd + 5) + 0.09 * kon * (0.5 + 0.5 * gur(t * 3.1, sd + 6)),
    kafaY: (o.kafaY || 0) - 0.35 * kon,
    otur: o.otur || 0, yuru: o.yuru || 0, faz: o.faz || 0, adimX: o.adimX || 0,
    nefes: nef, eller: o.eller, ifade,
    bakX: (o.bakX || 0) + 0.04 * mik * gur(t * 0.8, sd + 2), bakY: o.bakY || 0,
    kirp: Math.max(o.kirpYok ? 0 : kirpma(ad, t, o.kirpEk || []), o.kirp || 0),
    agiz,
    isik: o.isik || { dx: 0.9, dy: 0.45 }, sacSal: (o.sacSal || 0) + 0.12 * gur(t * 0.7, sd + 8),
    golgeAlfa: o.golge ?? 0.2, kafaX: o.kafaX || 0, govdeEgim: o.govdeEgim || 0,
    kesik: !!o.kesik, duvak: o.duvak || 0, duvakTip: o.duvakTip, kusak: o.kusak, bilekIp: o.bilekIp, gozyasi: o.gozyasi || 0, kiyafet: o.kiyafet, yanakKizar: o.kizar || 0, etekSal: o.etekSal || 0, bosGoz: o.bosGoz,
  };
  return karakterCizEk(ctx, T, d, { siluet: o.siluet, alfa: o.alfa, renk: o.renk, kenar: o.kenar });
}

/* ---------------- kare ---------------- */
function cekimBul(t) { const C = BOLUM.cekimler; for (const c of C) if (t >= c.t0 && t < c.t1) return c; return C[C.length - 1]; }
let _onceki = null;
function cekimCiz(ctx, c, t) {
  const yt = t - c.t0, k = clamp(yt / c.sure);
  // kamera
  // kamera: ana kamera + (varsa) çekim içi ara kesmeler
  let kam, KS = c.kamC ?? c.kam, ka = 0, kb = c.kesZaman ? c.kesZaman[0][0] : c.sure, kes = 0;
  if (c.kesZaman) c.kesZaman.forEach(([tz, km], i) => { if (yt >= tz) { KS = km; ka = tz; kb = c.kesZaman[i + 1] ? c.kesZaman[i + 1][0] : c.sure; kes = i + 1; } });
  c.kesAktif = kes;
  const kk = clamp((yt - ka) / Math.max(0.01, kb - ka));
  if (Array.isArray(KS)) { // anahtar kareler: [[t, {x,y,z,r}, easing], ...]
    let i = 0; while (i < KS.length - 1 && yt > KS[i + 1][0]) i++;
    const A = KS[i], B = KS[Math.min(i + 1, KS.length - 1)];
    const e = B[0] > A[0] ? (B[2] || sio)(clamp((yt - A[0]) / (B[0] - A[0]))) : 0;
    kam = { x: lerp(A[1].x, B[1].x, e), y: lerp(A[1].y, B[1].y, e), z: lerp(A[1].z, B[1].z, e), r: lerp(A[1].r || 0, B[1].r || 0, e) };
  }
  else if (typeof KS === 'function') kam = KS(yt, k);
  else if (KS && KS.b) { const e = (KS.e || sio)(kk); kam = { x: lerp(KS.a.x, KS.b.x, e), y: lerp(KS.a.y, KS.b.y, e), z: lerp(KS.a.z, KS.b.z, e), r: lerp(KS.a.r || 0, KS.b.r || 0, e) }; }
  else kam = { ...(KS ? KS.a || KS : { x: 0, y: 0, z: 1 }) };
  const sars = c.sars ? (typeof c.sars === 'function' ? c.sars(yt) : c.sars) : 0.35;
  kam.x += sars * 0.9 * gur2(t * 0.45, 3) / Math.sqrt(kam.z) * 3; kam.y += sars * 0.9 * gur2(t * 0.4, 11) / Math.sqrt(kam.z) * 3;
  for (const [dt, g] of (c.darbeC || [])) { // korku vurgusunda sarsıntı
    const u = yt - dt; if (u < 0 || u > 0.9) continue;
    const a = g * Math.exp(-u * 5.5) * 14 / kam.z;
    kam.x += a * Math.sin(u * 47); kam.y += a * 0.7 * Math.cos(u * 39); kam.r = (kam.r || 0) + g * 0.012 * Math.exp(-u * 5) * Math.sin(u * 31);
  }
  Object.assign(KAM, kam);
  ctx.save();
  ctx.fillStyle = c.zemin || '#000'; ctx.fillRect(0, 0, W, H);
  kamera2B(ctx, kam);
  const lw = cizgiPx(kam.z) / kam.z;
  c.ciz(ctx, { t: yt, k, T: t, sure: c.sure, z: kam.z, lw, kes: c.kesAktif || 0, zc: c.zc });
  ctx.restore();
  tonUygula(ctx, c.ton, t, c);
}

function kare(t) {
  window.SIMDI = t;
  const ctx = ANA.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  const c = cekimBul(t);
  cekimCiz(ctx, c, t);
  const yt = t - c.t0;
  // giriş geçişi
  if (c.giris && yt < c.giris.sure) {
    const k = yt / c.giris.sure;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (c.giris.tip === 'karart') { ctx.globalAlpha = 1 - ss(k); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
    else if (c.giris.tip === 'beyaz') { ctx.globalAlpha = Math.pow(1 - k, 1.6); ctx.fillStyle = '#fff6e6'; ctx.fillRect(0, 0, W, H); }
    else if (c.giris.tip === 'erit') {
      const i = BOLUM.cekimler.indexOf(c), onceki = BOLUM.cekimler[i - 1];
      if (onceki) {
        if (!_onceki) _onceki = tuval(W, H);
        const g = _onceki.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
        cekimCiz(g, onceki, Math.min(t, onceki.t1 + yt));
        ctx.globalAlpha = 1 - ss(k); ctx.drawImage(_onceki, 0, 0);
      }
    }
    ctx.restore();
  }
  // çıkış geçişi
  if (c.cikis && c.t1 - t < c.cikis.sure) {
    const k = 1 - (c.t1 - t) / c.cikis.sure;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = ss(k); ctx.fillStyle = c.cikis.renk || '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  for (const y of (c.yaziC || [])) { const yt2 = t - c.t0; if (yt2 >= y.a && yt2 < y.b) yaziCiz(ctx, y, clamp((yt2 - y.a) / 0.5) * clamp((y.b - yt2) / 0.5)); }
  if (FILIGRAN) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.font = 'italic 700 26px "Merriweather", serif'; ctx.textAlign = 'right'; ctx.fillText(FILIGRAN, W - 40, 80); ctx.restore(); }
  if (ALTYAZI_ACIK && !c.altyaziYok) altyazi(ctx, t);
}

function yaziCiz(ctx, y, al) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = al; ctx.textAlign = 'center';
  ctx.font = `italic 700 ${y.boy || 44}px "Merriweather", serif`;
  const yy = y.konum === 'alt' ? 1640 : 230;
  if (!y.renk) { const g = ctx.createLinearGradient(0, yy - 160, 0, yy + 140); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, yy - 160, W, 300); }
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 18; ctx.lineJoin = 'round';
  if (!y.renk) { ctx.strokeStyle = 'rgba(20,10,6,0.8)'; ctx.lineWidth = 6; ctx.strokeText(y.metin, W / 2, yy); }
  ctx.fillStyle = y.renk || '#f6ead6'; ctx.fillText(y.metin, W / 2, yy);
  if (y.alt) { ctx.font = `italic 700 ${Math.round((y.boy || 44) * 0.62)}px "Merriweather", serif`; ctx.fillStyle = y.renk ? rgba(y.renk, 0.85) : rgba('#f3e6d0', 0.9); ctx.fillText(y.alt, W / 2, yy + (y.boy || 44) * 1.15); }
  ctx.restore();
}

/* ---------------- renk tonları ---------------- */
function tonUygula(ctx, ton, t, c) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (ton === 'sabah') {
    const g = ctx.createRadialGradient(W * 0.5, H * 0.18, 50, W * 0.5, H * 0.3, H * 0.75);
    g.addColorStop(0, 'rgba(255,240,215,0.22)'); g.addColorStop(1, 'rgba(255,240,215,0)');
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore(); vinyet(ctx, 0.32, '#1a120c'); gren(ctx, t, 0.05); return;
  }
  if (ton === 'gun') { // dış mekân öğle: parlak, hafif sıcak
    const g = ctx.createRadialGradient(W * 0.5, H * 0.1, 50, W * 0.5, H * 0.3, H * 0.8);
    g.addColorStop(0, 'rgba(255,244,220,0.25)'); g.addColorStop(1, 'rgba(255,244,220,0)');
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore(); vinyet(ctx, 0.26, '#1a120c'); gren(ctx, t, 0.04); return;
  }
  if (ton === 'aksam') { // alacakaranlık: mor-turuncu
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#b58aa6'; ctx.globalAlpha = 0.5; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.16; ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = '#ff9a50'; ctx.fillRect(0, H * 0.45, W, H * 0.55);
    ctx.globalAlpha = 1; ctx.restore(); vinyet(ctx, 0.6, '#0a0410', W, H, 0.32); gren(ctx, t, 0.07); return;
  }
  if (ton === 'gece') {
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#56648f'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(8,12,28,0.25)'; ctx.fillRect(0, 0, W, H);
    ctx.restore(); vinyet(ctx, 0.62, '#02030a', W, H, 0.3); gren(ctx, t, 0.08); return;
  }
  if (ton === 'ani') { // geçmiş: sıcak, soluk, yumuşak
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#ffd6a6'; ctx.globalAlpha = 0.55; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.18; ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 100, W / 2, H * 0.45, H * 0.7); g.addColorStop(0, 'rgba(255,190,120,0.12)'); g.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore(); vinyet(ctx, 0.55, '#1a0a04', W, H, 0.34); gren(ctx, t, 0.09); return;
  }
  if (ton === 'ani_gece') {
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#4f5d8c'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffd6a6'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(8,10,24,0.28)'; ctx.fillRect(0, 0, W, H);
    ctx.restore(); vinyet(ctx, 0.7, '#020206', W, H, 0.28); gren(ctx, t, 0.1); return;
  }
  if (ton === 'soguk') {
    ctx.globalAlpha = 0.35; ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.3; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#cdd8ea'; ctx.fillRect(0, 0, W, H);
    ctx.restore(); vinyet(ctx, 0.45, '#05080f'); gren(ctx, t, 0.06); return;
  }
  ctx.restore();
  if (ton !== 'eskiz') vinyet(ctx, 0.3, '#100a06');
}

/* ---------------- altyazı: kalın italik serif, beyaz, yumuşak gölge, ekranın %69'u ---------------- */
function satirlaraBol(ctx, metin, maks) {
  const kel = metin.split(' '), out = []; let s = '';
  for (const k of kel) { const d = s ? s + ' ' + k : k; if (ctx.measureText(d).width > maks && s) { out.push(s); s = k; } else s = d; }
  if (s) out.push(s);
  return out;
}
let _parcalar = null;
function parcalarKur() {
  const out = [];
  for (const id in ZAMAN.replikler) {
    const z = ZAMAN.replikler[id], r = window.REPLIKLER[id];
    for (const p of r.parca) out.push({ m: p.m, a: z.t + p.a - 0.05, b: z.t + p.b + 0.3, kim: r.kim });
  }
  out.sort((x, y) => x.a - y.a);
  for (let i = 0; i < out.length - 1; i++) out[i].b = Math.min(out[i].b, out[i + 1].a - 0.02);
  _parcalar = out;
}
function altyazi(ctx, t) {
  if (!_parcalar) parcalarKur();
  for (const p of _parcalar) {
    if (t < p.a || t >= p.b) continue;
    const al = clamp((t - p.a) / 0.08) * clamp((p.b - t) / 0.1);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = al;
    const px = 50;
    ctx.font = `italic 700 ${px}px "Merriweather", serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const sat = satirlaraBol(ctx, p.m, 900);
    const y0 = 1330 - (sat.length - 1) * px * 1.3;
    sat.forEach((s, j) => {
      const y = y0 + j * px * 1.3;
      ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3;
      ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(20,12,8,0.75)'; ctx.lineWidth = 5; ctx.strokeText(s, W / 2, y);
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.fillStyle = '#ffffff'; ctx.fillText(s, W / 2, y);
    });
    ctx.restore();
  }
}

async function hazirla() {
  grenHazirla();
  zamanKur();
  try { await document.fonts.load('italic 700 50px "Merriweather"'); } catch (e) { }
  await document.fonts.ready;
}

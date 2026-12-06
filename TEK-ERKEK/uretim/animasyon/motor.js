// TEK ERKEK — çizim motoru: Kapıcı Dairesi çekirdeği + karanlık düz vektör "sen" anlatı stili
// (HUD hapı, sayaçlar, kural kartları, küre, kelime kelime büyük altyazı, mutant göz ışığı)
const path = require('path');
const AK = path.join(__dirname, '..', '..', '..', 'KAPICI-DAIRESI', 'uretim', 'animasyon');
const C = require(path.join(AK, 'cekirdek'));
const Kr = require(path.join(AK, 'karakter'));
const { GlobalFonts } = require(path.join(AK, 'node_modules', '@napi-rs', 'canvas'));
const { W, H, P, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, yumusak, ioCubic, cikis } = C;

C.fontlar();
const IF = '/usr/share/fonts/opentype/inter/';
GlobalFonts.registerFromPath(IF + 'Inter-Black.otf', 'IBlack');
GlobalFonts.registerFromPath(IF + 'InterDisplay-Black.otf', 'IDBlack');
GlobalFonts.registerFromPath(IF + 'Inter-ExtraBold.otf', 'IXBold');
GlobalFonts.registerFromPath(IF + 'Inter-Bold.otf', 'IBold');
GlobalFonts.registerFromPath(IF + 'Inter-SemiBold.otf', 'ISemi');

const UP = (s) => s.toLocaleUpperCase('tr-TR');
const RENK = { lacivert: '#0e1729', gece: '#0a1120', sari: '#ffd21f', kirmizi: '#ff3b30', yesil: '#59ff6a', mavi: '#2f7bff', beyaz: '#ffffff', mutant: '#6dff5a' };

// ---------------- karakterler ----------------
Object.assign(Kr.K, {
  BURAK: { tip: 'erkek', ten: '#eac3a2', goz: '#3a2a20', kas: '#1c1616', sac: { stil: 'kisa_yetiskin', renk: '#1d1819', parlak: '#45404a' }, sakal: true,
    ust: { tur: 'mont', renk: '#c8302a', ic: '#2a2a2e' }, alt: { tur: 'pantolon', renk: '#2d3a55' }, ayakkabi: '#e9e6e0', yanak: 0.12 },
  ELA: { tip: 'cocuk', ten: '#f4d3bb', goz: '#3a2618', kas: '#3a2618', sac: { stil: 'orgu', renk: '#4a2e20', parlak: '#7a5038', toka: '#f2c14e' }, kiz: true,
    ust: { tur: 'mont', renk: '#e8b830', ic: '#f3e6c8' }, alt: { tur: 'pantolon', renk: '#5a6a8a' }, ayakkabi: '#c84a4a', yanak: 0.5 },
  MUTANT_E: { tip: 'erkek', ten: '#a6b79b', goz: RENK.mutant, kas: '#3a4a38', sac: { stil: 'kisa_yetiskin', renk: '#2b302b', parlak: '#4a524a' }, mutant: true,
    ust: { tur: 'kazak', renk: '#4a505a' }, alt: { tur: 'pantolon', renk: '#353a44' }, ayakkabi: '#26262a', yanak: 0, soluk: true },
  MUTANT_K: { tip: 'kadin', ten: '#b0c1a5', goz: RENK.mutant, kas: '#3a4a38', sac: { stil: 'uzun', renk: '#3b3430', parlak: '#5a504a' }, kiz: true, mutant: true,
    ust: { tur: 'hirka', renk: '#5f5468', ic: '#8a8a80' }, alt: { tur: 'etek', renk: '#3f3a4a' }, ayakkabi: '#2a2426', yanak: 0, soluk: true },
  MUTANT_Y: { tip: 'yasli', ten: '#a9b79f', goz: RENK.mutant, kas: '#9aa094', sac: { stil: 'kel', renk: '#9aa094', parlak: '#c0c6ba' }, mutant: true,
    ust: { tur: 'ceket', renk: '#4f4638', ic: '#8f8a7c' }, alt: { tur: 'pantolon', renk: '#3a3632' }, ayakkabi: '#26201c', biyik: '#8a9084', yanak: 0, kirisik: 0.6, soluk: true },
  MUTANT_G: { tip: 'erkek', ten: '#9fb294', goz: RENK.mutant, kas: '#2a3428', sac: { stil: 'kivircik', renk: '#2a2420', parlak: '#4a3e34' }, mutant: true,
    ust: { tur: 'mont', renk: '#3c5a6e', ic: '#2a2a2a' }, alt: { tur: 'pantolon', renk: '#2a3040' }, ayakkabi: '#2a2a2a', yanak: 0, soluk: true },
  KASIYER: { tip: 'erkek', ten: '#a6b79b', goz: RENK.mutant, kas: '#3a4a38', sac: { stil: 'kisa_yetiskin', renk: '#3a2e26', parlak: '#5a4a40' }, mutant: true, gobek: 22,
    ust: { tur: 'yelek', renk: '#2f8a4a', ic: '#dcdcd2' }, alt: { tur: 'pantolon', renk: '#34383f' }, ayakkabi: '#26262a', yanak: 0, soluk: true },
  BILIM: { tip: 'kadin', ten: '#b0c1a5', goz: RENK.mutant, kas: '#3a4a38', sac: { stil: 'atkuyrugu', renk: '#2a2420', parlak: '#4a3e34' }, kiz: true, mutant: true,
    ust: { tur: 'ceket', renk: '#e6ebe8', ic: '#8fb0c8' }, alt: { tur: 'pantolon', renk: '#3a4050' }, ayakkabi: '#e0e0e0', yanak: 0, soluk: true },
});
const MUTANTLAR = ['MUTANT_E', 'MUTANT_K', 'MUTANT_Y', 'MUTANT_G', 'MUTANT_E', 'MUTANT_K'];

// karakter: ayak tabanı (x, zemin). Mutantların gözleri yeşil parlar (o.gozGuc).
function figur(ctx, ad, x, zemin, s, o = {}) {
  const k = Kr.K[ad];
  const r = Kr.ciz(ctx, ad, { x, y: zemin, s, ...o });
  if (k.mutant && o.gozGuc !== 0 && !(o.ifade && o.ifade.uyku) && o.yon !== 'arka') gozIsik(ctx, ad, x, zemin, s, o.gozGuc == null ? 1 : o.gozGuc, o);
  return r;
}
function basMerkez(ad, x, zemin, s) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = s * (k.olcek || 1);
  return [x, zemin + (b.basY) * ss];
}
function gozIsik(ctx, ad, x, zemin, s, g, o = {}) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = s * (k.olcek || 1);
  const cocuk = b === Kr.TIP.cocuk;
  const dx = (o.don || 0) * b.bw * 0.12;
  let y = zemin + (b.basY + b.bh * 0.06) * ss;
  if (o.yuru != null) y -= Math.abs(Math.sin(o.yuru)) * 10 * ss;
  const egim = o.egim || 0, by = zemin + (b.basY + b.bh * 0.5) * ss;
  for (const tr of [-1, 1]) {
    let gx = x + (tr * b.bw * 0.205 + dx) * ss * (o.ayna ? -1 : 1), gy = y;
    // baş eğimi
    const rx = gx - x, ry = gy - by; gx = x + rx * Math.cos(egim) - ry * Math.sin(egim); gy = by + rx * Math.sin(egim) + ry * Math.cos(egim);
    const gg = Math.min(g, 1.3);
    isik(ctx, gx, gy, 70 * ss * (0.6 + gg * 0.6), RENK.mutant, Math.min(0.75, 0.55 * g));
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = rgba('#d9ffd2', Math.min(0.95, 0.9 * g)); ctx.beginPath(); ctx.ellipse(gx, gy, b.bw * (cocuk ? 0.1 : 0.085) * ss, b.bh * 0.05 * ss, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
}
// tek renk siluet (önbellekli)
const _sil = new Map();
function siluet(ctx, ad, x, zemin, s, renk, o = {}) {
  const anah = ad + s + renk + JSON.stringify(o);
  let c = _sil.get(anah);
  const k = Kr.K[ad], b = Kr.TIP[k.tip];
  const w = Math.ceil(b.bw * 3.2 * s), h = Math.ceil(b.h * 1.25 * s);
  if (!c) {
    c = C.createCanvas(w, h); const x2 = c.getContext('2d');
    Kr.ciz(x2, ad, { x: w / 2, y: h - 10 * s, s, zeminGolge: false, nefes: false, ...o });
    x2.globalCompositeOperation = 'source-in'; x2.fillStyle = renk; x2.fillRect(0, 0, w, h);
    _sil.set(anah, c);
  }
  ctx.drawImage(c, x - w / 2, zemin - h + 10 * s);
}

// ---------------- arka planlar ----------------
function arka(ctx, ust = '#152139', alt = '#0a1020') {
  ctx.fillStyle = dogrusalGrad(ctx, 0, 0, 0, H, [[0, ust], [1, alt]]); ctx.fillRect(-W, -H, W * 3, H * 3);
}
const _yildiz = (() => { const r = tohum(5); return Array.from({ length: 90 }, () => [r() * W, r() * H * 0.55, r() * 2 + 0.6, r() * 6]); })();
function yildizlar(ctx, t, a = 0.7) {
  ctx.save();
  for (const [x, y, r, f] of _yildiz) { ctx.fillStyle = `rgba(220,230,255,${a * (0.5 + 0.5 * Math.sin(t * 1.3 + f))})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.restore();
}
// şehir siluet şeridi (önbellek)
const _sehir = new Map();
function sehir(ctx, y, renk = '#1a2740', yuk = 1, tohumNo = 3, pencere = 0.25, pRenk = '#ffd88a') {
  const an = [renk, yuk, tohumNo, pencere, pRenk].join();
  let c = _sehir.get(an);
  if (!c) {
    c = C.createCanvas(W + 400, 900); const x = c.getContext('2d'); const r = tohum(tohumNo);
    let px = 0;
    while (px < W + 400) {
      const bw = 70 + r() * 130, bh = (180 + r() * 520) * yuk;
      x.fillStyle = renk; x.fillRect(px, 900 - bh, bw, bh);
      if (r() < 0.25) { x.fillRect(px + bw * 0.4, 900 - bh - 60, 6, 60); }
      if (r() < 0.15) { x.beginPath(); x.moveTo(px, 900 - bh); x.lineTo(px + bw / 2, 900 - bh - 70); x.lineTo(px + bw, 900 - bh); x.fill(); }
      for (let wy = 900 - bh + 24; wy < 880; wy += 38) for (let wx = px + 14; wx < px + bw - 20; wx += 30) {
        if (r() < pencere) { x.fillStyle = rgba(pRenk, 0.35 + r() * 0.5); x.fillRect(wx, wy, 14, 18); }
      }
      x.fillStyle = renk; px += bw + 4 + r() * 10;
    }
    _sehir.set(an, c);
  }
  ctx.drawImage(c, -200, y - 900);
}
function ay(ctx, x, y, r) {
  isik(ctx, x, y, r * 4, '#cfe0ff', 0.25);
  ctx.fillStyle = '#f4f1e2'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(180,175,150,0.35)'; for (const [a, b, c] of [[-0.3, -0.2, 0.18], [0.25, 0.15, 0.13], [-0.1, 0.35, 0.1]]) { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, c * r, 0, 7); ctx.fill(); }
}
function gunes(ctx, x, y, r) {
  isik(ctx, x, y, r * 5, '#ffe9a8', 0.35);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function zemin(ctx, y, renk = '#121b2e', cizgiRenk = 'rgba(255,255,255,0.06)') {
  ctx.fillStyle = renk; ctx.fillRect(-W, y, W * 3, H * 2);
  ctx.fillStyle = cizgiRenk; ctx.fillRect(-W, y, W * 3, 4);
}

// ---------------- HUD ----------------
function hud(ctx, metin, t, o = {}) {
  ctx.save();
  ctx.font = '600 30px ISemi'; ctx.letterSpacing = '3px';
  const m = UP(metin), w = ctx.measureText(m).width + 92, h = 62, x = W / 2 - w / 2, y = o.y || 96;
  ctx.fillStyle = 'rgba(6,10,20,0.82)'; ctx.fill(yuvarlakDik(x, y, w, h, 31));
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; ctx.stroke(yuvarlakDik(x, y, w, h, 31));
  const yan = Math.sin(t * 5) > -0.3;
  ctx.fillStyle = o.renk || RENK.kirmizi; ctx.globalAlpha = yan ? 1 : 0.35;
  ctx.beginPath(); ctx.arc(x + 34, y + h / 2, 9, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#e9edf5'; ctx.textBaseline = 'middle'; ctx.fillText(m, x + 58, y + h / 2 + 1);
  ctx.restore();
}
// sayaç kutusu: etiket + büyük sayı
function sayi(n) { return Math.round(n).toLocaleString('tr-TR'); }
function sayac(ctx, x, y, etiket, deger, o = {}) {
  ctx.save();
  ctx.font = `900 ${o.boy || 76}px IDBlack`; ctx.letterSpacing = '1px';
  const v = typeof deger === 'number' ? sayi(deger) : deger;
  const w = Math.max(ctx.measureText(v).width + 70, 360), h = (o.boy || 76) + 78;
  ctx.fillStyle = 'rgba(5,8,16,0.88)'; ctx.fill(yuvarlakDik(x - w / 2, y, w, h, 18));
  ctx.strokeStyle = o.cerceve || 'rgba(255,255,255,0.16)'; ctx.lineWidth = 3; ctx.stroke(yuvarlakDik(x - w / 2, y, w, h, 18));
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = o.renk || '#ffffff'; ctx.fillText(v, x, y + h - 26);
  ctx.font = '700 26px IBold'; ctx.letterSpacing = '4px'; ctx.fillStyle = o.etiketRenk || '#9aa7c2';
  ctx.fillText(UP(etiket), x, y + 40);
  ctx.restore();
  return w;
}
// etiket (renkli küçük kutu)
function etiket(ctx, x, y, metin, renk = RENK.kirmizi, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.s) ctx.scale(o.s, o.s);
  ctx.font = `900 ${o.boy || 40}px IBlack`; ctx.letterSpacing = '3px';
  const m = UP(metin), w = ctx.measureText(m).width + 44, h = (o.boy || 40) + 28;
  if (o.cerceve) { ctx.strokeStyle = renk; ctx.lineWidth = 6; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.fillStyle = renk; }
  else { ctx.fillStyle = renk; ctx.fill(yuvarlakDik(-w / 2, -h / 2, w, h, 8)); ctx.fillStyle = o.yazi || '#fff'; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(m, 0, 3);
  ctx.restore();
}
// kural kartı (siyah ekran, sarı "KURAL n", büyük beyaz kelime)
function kuralKart(ctx, S, n, kelime, ikon) {
  ctx.fillStyle = '#07090f'; ctx.fillRect(0, 0, W, H);
  // ince çapraz doku
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.025)'; ctx.lineWidth = 2;
  for (let i = -H; i < W + H; i += 26) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - H, H); ctx.stroke(); } ctx.restore();
  const g = cikis(S.u / 0.25), sc = 1.25 - 0.25 * g;
  ctx.save(); ctx.translate(W / 2, 760); ctx.scale(sc, sc); ctx.globalAlpha = kis(S.u / 0.12);
  ctx.fillStyle = RENK.sari; ctx.fill(yuvarlakDik(-120, -84, 240, 150, 14));
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 40px IBlack'; ctx.letterSpacing = '6px'; ctx.fillText('KURAL', 4, -44);
  ctx.font = '900 96px IDBlack'; ctx.letterSpacing = '0px'; ctx.fillText(String(n), 0, 22);
  ctx.restore();
  const g2 = cikis((S.u - 0.18) / 0.3);
  ctx.save(); ctx.globalAlpha = kis((S.u - 0.18) / 0.12); ctx.translate(W / 2, 960 + (1 - g2) * 40);
  ctx.font = '900 112px IDBlack'; ctx.letterSpacing = '4px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff'; ctx.fillText(UP(kelime), 0, 0);
  ctx.restore();
  if (ikon) { ctx.save(); ctx.globalAlpha = kis((S.u - 0.4) / 0.25); ikon(ctx, W / 2, 1200); ctx.restore(); }
}
// nişangâh köşeleri
function nisangah(ctx, x, y, w, h, renk = RENK.yesil, o = {}) {
  ctx.save(); ctx.strokeStyle = renk; ctx.lineWidth = o.lw || 8; ctx.lineCap = 'square';
  const L = o.L || Math.min(w, h) * 0.18;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const cx = x + sx * w / 2, cy = y + sy * h / 2;
    ctx.beginPath(); ctx.moveTo(cx, cy - sy * L); ctx.lineTo(cx, cy); ctx.lineTo(cx - sx * L, cy); ctx.stroke();
  }
  if (o.arti) { ctx.lineWidth = 3; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x + 20, y); ctx.moveTo(x, y - 20); ctx.lineTo(x, y + 20); ctx.stroke(); }
  ctx.restore();
}

// ---------------- kelime kelime altyazı ----------------
const _parca = new Map();
function parcalar(kelimeler) {
  if (_parca.has(kelimeler)) return _parca.get(kelimeler);
  const out = []; let cur = null;
  const son = (w) => /[.,!?…:]$/.test(w.k);
  for (const w of kelimeler) {
    // kısa kelime (≤3 harf) bir sonrakiyle aynı karede görünür: "VE SEKİZ", "O BİR"
    if (cur && cur.length === 1 && cur[0].k.length <= 3 && !son(cur[0]) && cur[0].k.length + w.k.length < 15) cur.push(w);
    else { cur = [w]; out.push(cur); }
    if (son(w)) cur = null;
  }
  const r = out.map((ws) => ({ ws }));
  _parca.set(kelimeler, r); return r;
}
function altyazi(ctx, Z, t) {
  Z.replikler.forEach((r, ri) => {
    if (t < r.a - 0.05 || t > r.b + 0.6) return;
    const sonraki = Z.replikler[ri + 1], sinir = sonraki ? sonraki.a - 0.2 : 1e9;
    const ps = parcalar(r.kelimeler);
    for (let i = 0; i < ps.length; i++) {
      const a = ps[i].ws[0].a, b = i + 1 < ps.length ? ps[i + 1].ws[0].a : Math.min(r.b + 0.45, sinir);
      if (t >= a && t < b) { yaziCiz(ctx, ps[i].ws, t - a, r.kim); return; }
    }
  });
}
function yaziCiz(ctx, ws, u, kim) {
  const pop = 1 + 0.16 * (1 - cikis(u / 0.12));
  ctx.save();
  let boy = 98; ctx.font = `900 ${boy}px IDBlack`; ctx.letterSpacing = '1px';
  const parca = ws.map((w) => ({ m: UP(w.k.replace(/["“”]/g, '')), renk: w.renk }));
  const bosluk = 28;
  let gen = parca.reduce((s, p) => s + ctx.measureText(p.m).width, 0) + bosluk * (parca.length - 1);
  if (gen > 960) { boy = Math.floor(boy * 960 / gen); ctx.font = `900 ${boy}px IDBlack`; gen = parca.reduce((s, p) => s + ctx.measureText(p.m).width, 0) + bosluk * (parca.length - 1); }
  ctx.translate(W / 2, 1690); ctx.scale(pop, pop);
  ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  let x = -gen / 2;
  const R = { sari: RENK.sari, kirmizi: RENK.kirmizi, yesil: RENK.yesil };
  for (const p of parca) {
    const w = ctx.measureText(p.m).width;
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.strokeStyle = '#000'; ctx.lineWidth = 18; ctx.strokeText(p.m, x, 0);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = R[p.renk] || (kim === 'TELSIZ' ? '#9fe8ff' : kim === 'KIZ' ? '#ffe7a8' : '#ffffff');
    ctx.fillText(p.m, x, 0);
    x += w + bosluk;
  }
  ctx.restore();
}

// ---------------- küre ----------------
const KITA = [
  [[80, 90], [230, 70], [300, 110], [262, 170], [212, 228], [172, 250], [122, 182], [70, 140]],
  [[222, 262], [292, 272], [302, 330], [262, 420], [236, 432], [214, 332]],
  [[470, 92], [565, 78], [585, 120], [548, 150], [492, 152], [468, 122]],
  [[470, 182], [582, 172], [622, 242], [582, 352], [542, 372], [502, 282], [460, 232]],
  [[560, 70], [800, 58], [902, 110], [862, 202], [762, 232], [680, 212], [598, 168], [580, 120]],
  [[800, 320], [882, 310], [902, 360], [842, 382], [800, 362]],
  [[330, 40], [400, 30], [420, 70], [370, 90], [330, 70]],
];
const IST = [566, 128];
let _harita = null, _noktalar = null;
function harita() {
  if (_harita) return _harita;
  const c = C.createCanvas(1000, 500), x = c.getContext('2d');
  for (const k of KITA) { x.fillStyle = '#3fa45a'; x.fill(egri(k, true, 0.6)); }
  _harita = c;
  const img = x.getImageData(0, 0, 1000, 500).data, r = tohum(11); _noktalar = [];
  while (_noktalar.length < 520) { const px = r() * 1000, py = r() * 500; if (img[(Math.floor(py) * 1000 + Math.floor(px)) * 4 + 3] > 0) _noktalar.push([px, py, Math.hypot(px - IST[0], (py - IST[1]) * 1.4) / 700 + r() * 0.25]); }
  return c;
}
// p: enfeksiyon ilerlemesi 0..1 (noktalar beyazdan yeşile), don: haritanın kayması
function kure(ctx, cx, cy, R, o = {}) {
  harita();
  const don = o.don || 0, p = o.p == null ? 0 : o.p;
  ctx.save();
  isik(ctx, cx, cy, R * 1.5, o.hale || '#3a7bff', 0.25);
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = radyalGrad(ctx, cx - R * 0.3, cy - R * 0.3, R * 0.1, R * 1.2, [[0, '#2f6fd0'], [1, '#13306e']]); ctx.fill();
  ctx.clip();
  const sc = (2 * R) / 500 * 1.05, mw = 1000 * sc;
  let ox = cx - (IST[0] * sc) + don * mw; ox = ((ox - cx) % mw + mw) % mw + cx - mw;
  const oy = cy - 250 * sc;
  for (const k of [0, 1, 2]) {
    const bx = ox + k * mw;
    ctx.globalAlpha = o.kitaA == null ? 1 : o.kitaA;
    ctx.drawImage(_harita, bx, oy, mw, 500 * sc);
    ctx.globalAlpha = 1;
    if (o.nokta !== false) for (const [px, py, d] of _noktalar) {
      const X = bx + px * sc, Y = oy + py * sc; if (X < cx - R || X > cx + R) continue;
      const yesil = o.sifa != null ? 1 - kis((o.sifa * 1.25 - d) / 0.08) : kis((p * 1.25 - d) / 0.08);
      ctx.fillStyle = yesil > 0.5 ? (o.yesilRenk || RENK.mutant) : '#ffffff';
      ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(X, Y, R * 0.014 * (1 + yesil * 0.3), 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
  }
  // gölge (küre hissi)
  ctx.fillStyle = radyalGrad(ctx, cx - R * 0.35, cy - R * 0.4, R * 0.2, R * 1.1, [[0, 'rgba(255,255,255,0.12)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,20,0.55)']]);
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(150,190,255,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.restore();
  let ix = ox + IST[0] * sc; while (ix < cx - mw / 2) ix += mw; while (ix > cx + mw / 2) ix -= mw;
  return [ix, oy + IST[1] * sc];
}

// ---------------- nesneler ----------------
function ekranCerceve(ctx, x, y, w, h, o = {}) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill(yuvarlakDik(x + 8, y + 12, w, h, 16));
  sekil(ctx, yuvarlakDik(x, y, w, h, 16), o.kasa || '#1a1f2b', { lw: 5 });
  ctx.save(); ctx.beginPath(); ctx.rect(x + 14, y + 14, w - 28, h - 28); ctx.clip();
  ctx.fillStyle = o.zemin || '#0b2140'; ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
  if (o.ic) o.ic(ctx, x + 14, y + 14, w - 28, h - 28);
  // tarama çizgileri
  ctx.fillStyle = 'rgba(255,255,255,0.03)'; for (let i = y + 14; i < y + h; i += 6) ctx.fillRect(x, i, w, 2);
  ctx.restore();
}
function virusIkon(ctx, x, y, r, renk = RENK.mutant, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.4);
  ctx.strokeStyle = renk; ctx.fillStyle = renk; ctx.lineWidth = r * 0.12;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7); ctx.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15); ctx.stroke(); ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, r * 0.13, 0, 7); ctx.fill(); }
  ctx.fillStyle = radyalGrad(ctx, -r * 0.2, -r * 0.2, 1, r, [[0, acik(renk, 0.5)], [1, koyu(renk, 0.35)]]);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.fill();
  ctx.fillStyle = rgba(koyu(renk, 0.5), 0.6); for (const [a, b, c] of [[-0.3, -0.2, 0.16], [0.25, 0.2, 0.12], [0.1, -0.35, 0.09]]) { ctx.beginPath(); ctx.arc(a * r, b * r, c * r, 0, 7); ctx.fill(); }
  ctx.restore();
}
function kalpIkon(ctx, x, y, r, renk = RENK.kirmizi) {
  ctx.save(); ctx.translate(x, y); ctx.scale(r / 100, r / 100);
  const p = P(); p.moveTo(0, 90); p.bezierCurveTo(-140, -10, -80, -120, 0, -50); p.bezierCurveTo(80, -120, 140, -10, 0, 90); p.closePath();
  sekil(ctx, p, renk, { lw: 6 });
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-48, -40, 18, 26, -0.6, 0, 7); ctx.fill();
  ctx.restore();
}
function ekg(ctx, x, y, w, h, t, bpm, renk = RENK.kirmizi) {
  ctx.save(); ctx.strokeStyle = renk; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.shadowColor = renk; ctx.shadowBlur = 16;
  ctx.beginPath();
  const per = 60 / bpm, hiz = w / 2.4;
  for (let i = 0; i <= w; i += 3) {
    const tt = t - (w - i) / hiz, f = ((tt % per) + per) % per / per;
    let v = 0;
    if (f > 0.1 && f < 0.14) v = -0.25; else if (f >= 0.14 && f < 0.18) v = 1; else if (f >= 0.18 && f < 0.22) v = -0.55; else if (f > 0.4 && f < 0.5) v = 0.18 * Math.sin((f - 0.4) / 0.1 * Math.PI);
    i ? ctx.lineTo(x + i, y - v * h * 0.5) : ctx.moveTo(x + i, y - v * h * 0.5);
  }
  ctx.stroke(); ctx.restore();
}
function dalga(ctx, x, y, w, h, t, renk = '#9fe8ff', guc = 1, n = 38) {
  ctx.save(); ctx.fillStyle = renk;
  for (let i = 0; i < n; i++) {
    const v = (0.15 + 0.85 * Math.abs(Math.sin(i * 1.7 + t * 9) * Math.sin(i * 0.43 + t * 4.3))) * guc;
    const bh = Math.max(6, v * h), bx = x + i * (w / n);
    ctx.fill(yuvarlakDik(bx, y - bh / 2, w / n * 0.55, bh, 4));
  }
  ctx.restore();
}
function motosiklet(ctx, x, y, s, renk = '#c8302a', t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const wx of [-120, 120]) { sekil(ctx, elips(wx, 0, 56, 56), '#1c1c22', { lw: 6 }); sekil(ctx, elips(wx, 0, 24, 24), '#9aa0aa', { lw: 4 }); }
  sekil(ctx, egri([[-150, -40], [-60, -70], [40, -90], [110, -60], [140, -20], [60, -10], [-40, -20]], true, 0.4), renk, { lw: 6 });
  sekil(ctx, yuvarlakDik(-110, -110, 120, 30, 12), '#22222a', { lw: 5 });
  cizgi(ctx, [[110, -60], [150, -130], [120, -150]], 8, '#2a2a30');
  sekil(ctx, yuvarlakDik(-200, -150, 90, 80, 10), '#d8d2c4', { lw: 5 }); // kurye çantası
  ctx.restore();
}
function sise(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(-30, -120, 60, 150, 18), 'rgba(150,210,255,0.75)', { lw: 4 });
  sekil(ctx, yuvarlakDik(-16, -146, 32, 30, 6), '#2f7bff', { lw: 4 });
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-30, -70, 60, 36);
  ctx.restore();
}
function pil(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(-50, -70, 100, 130, 10), '#e8b830', { lw: 4 });
  ctx.fillStyle = '#222'; ctx.fillRect(-50, -10, 100, 70);
  ctx.font = '900 30px IBlack'; ctx.fillStyle = '#e8b830'; ctx.textAlign = 'center'; ctx.fillText('AA', 0, 38);
  ctx.restore();
}
function telsizCihaz(ctx, x, y, s, t, konus = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(60, -470, 36, 200, 12), '#22252c', { lw: 6 });
  sekil(ctx, yuvarlakDik(-150, -300, 300, 560, 46), '#2b2f38', { lw: 7 });
  sekil(ctx, yuvarlakDik(-110, -250, 220, 150, 16), '#0f2a1f', { lw: 5 });
  ctx.save(); ctx.beginPath(); ctx.rect(-100, -240, 200, 130); ctx.clip();
  ctx.font = '700 26px IBold'; ctx.fillStyle = '#7dff9a'; ctx.textAlign = 'center'; ctx.fillText('KANAL 7', 0, -208);
  dalga(ctx, -92, -150, 184, 50 * (0.3 + konus), t, '#7dff9a', 0.4 + konus, 22);
  ctx.restore();
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { ctx.fillStyle = '#1a1d23'; ctx.beginPath(); ctx.arc(-75 + j * 50, -30 + i * 40, 12, 0, 7); ctx.fill(); }
  sekil(ctx, elips(-80, 220, 26, 26), '#c8302a', { lw: 4 });
  const yan = konus > 0.05 || Math.sin(t * 6) > 0;
  ctx.fillStyle = yan ? '#ff5a4a' : '#5a1a1a'; ctx.beginPath(); ctx.arc(90, -270, 12, 0, 7); ctx.fill(); if (yan) isik(ctx, 90, -270, 50, '#ff5a4a', 0.5);
  ctx.restore();
}
function duvarSaati(ctx, x, y, r, saat, dk) {
  ctx.save(); ctx.translate(x, y);
  sekil(ctx, elips(0, 0, r, r), '#f1ece0', { lw: 8 });
  ctx.strokeStyle = '#2a2a2a'; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.lineWidth = i % 3 ? 5 : 10; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.78, -Math.cos(a) * r * 0.78); ctx.lineTo(Math.sin(a) * r * 0.9, -Math.cos(a) * r * 0.9); ctx.stroke(); }
  const as = (saat % 12 + dk / 60) / 12 * Math.PI * 2, ad = dk / 60 * Math.PI * 2;
  ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(as) * r * 0.5, -Math.cos(as) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ad) * r * 0.75, -Math.cos(ad) * r * 0.75); ctx.stroke();
  ctx.fillStyle = '#c8302a'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill();
  ctx.restore();
}
function takvimYaprak(ctx, x, y, s, ust, buyuk, alt, renk = RENK.kirmizi) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill(yuvarlakDik(-150, -160, 310, 340, 26));
  sekil(ctx, yuvarlakDik(-160, -180, 320, 340, 26), '#f6f3ec', { lw: 6 });
  ctx.save(); ctx.clip(yuvarlakDik(-160, -180, 320, 340, 26)); ctx.fillStyle = renk; ctx.fillRect(-160, -180, 320, 96); ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 44px IBlack'; ctx.fillStyle = '#fff'; ctx.letterSpacing = '4px'; ctx.fillText(UP(ust), 0, -132);
  ctx.font = '900 170px IDBlack'; ctx.fillStyle = '#16181e'; ctx.letterSpacing = '0px'; ctx.fillText(buyuk, 0, 20);
  if (alt) { ctx.font = '800 34px IXBold'; ctx.fillStyle = '#555'; ctx.letterSpacing = '3px'; ctx.fillText(UP(alt), 0, 124); }
  for (const kx of [-90, 90]) { sekil(ctx, yuvarlakDik(kx - 10, -204, 20, 50, 10), '#8a8f98', { lw: 4 }); }
  ctx.restore();
}
// kapı (önden)
function kapi(ctx, x, zemin, w, h, o = {}) {
  ctx.save(); ctx.translate(x, zemin);
  sekil(ctx, C.yuvarlakDik(-w / 2 - 26, -h - 26, w + 52, h + 26, 6), o.kasa || '#3a3026', { lw: 6 });
  sekil(ctx, C.yuvarlakDik(-w / 2, -h, w, h, 4), o.renk || '#5a4636', { lw: 6 });
  ctx.strokeStyle = rgba('#000', 0.25); ctx.lineWidth = 5;
  ctx.strokeRect(-w / 2 + 40, -h + 50, w - 80, h * 0.38); ctx.strokeRect(-w / 2 + 40, -h * 0.5, w - 80, h * 0.38);
  sekil(ctx, elips(w / 2 - 50, -h * 0.48, 16, 16), '#d9b24a', { lw: 4 });
  sekil(ctx, C.yuvarlakDik(w / 2 - 62, -h * 0.48 + 8, 40, 14, 6), '#d9b24a', { lw: 3 });
  // kapı deliği
  sekil(ctx, elips(0, -h * 0.72, 11, 11), '#c9c2b0', { lw: 3 }); ctx.fillStyle = o.delikIsik ? '#ffe9a8' : '#111'; ctx.beginPath(); ctx.arc(0, -h * 0.72, 5, 0, 7); ctx.fill();
  if (o.delikIsik) isik(ctx, 0, -h * 0.72, 40, '#ffe9a8', 0.5);
  ctx.restore();
}
// A/B seçim kartı (kapı kemerli)
function secimKart(ctx, x, y, w, h, harf, metin, renk, ikon) {
  ctx.save(); ctx.translate(x, y);
  const p = P(); p.moveTo(-w / 2, h / 2); p.lineTo(-w / 2, -h / 2 + w / 2); p.arc(0, -h / 2 + w / 2, w / 2, Math.PI, 0); p.lineTo(w / 2, h / 2); p.closePath();
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.save(); ctx.translate(10, 14); ctx.fill(p); ctx.restore();
  ctx.fillStyle = dogrusalGrad(ctx, 0, -h / 2, 0, h / 2, [[0, acik(renk, 0.08)], [1, koyu(renk, 0.25)]]); ctx.fill(p);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(p);
  sekil(ctx, elips(0, -h / 2 + w / 2 - 6, 58, 58), '#ffffff', { lw: 0 });
  ctx.font = '900 70px IDBlack'; ctx.fillStyle = renk; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(harf, 0, -h / 2 + w / 2 - 2);
  if (ikon) ikon(ctx, 0, 20);
  ctx.font = '900 40px IBlack'; ctx.fillStyle = '#fff'; ctx.letterSpacing = '1px';
  const sat = metin.split('\n'); sat.forEach((s, i) => ctx.fillText(UP(s), 0, h / 2 - 116 + i * 50 - (sat.length - 1) * 10));
  ctx.restore();
}

module.exports = { C, Kr, W, H, RENK, UP, MUTANTLAR, figur, basMerkez, gozIsik, siluet, arka, yildizlar, sehir, ay, gunes, zemin, hud, sayac, sayi, etiket, kuralKart, nisangah, altyazi, kure, IST, ekranCerceve, virusIkon, kalpIkon, ekg, dalga, motosiklet, sise, pil, telsizCihaz, duvarSaati, takvimYaprak, kapi, secimKart };

/* İLK EVİM — kare oluşturucu: çekim, geçiş, renk düzeni, doku, altyazı */
'use strict';
const ANA = document.getElementById('c');
let ALTYAZI_ACIK = true;
let _gecis = null;
function cekimBul(t) { for (const c of CEKIMLER) if (t >= c.t0 && t < c.t1) return c; return CEKIMLER[CEKIMLER.length - 1]; }
function cekimCiz(ctx, c, t) {
  const k = c.kam(t), ek = elKamera(t, c.el ?? 0.7, c.t0);
  const hw = W / (2 * k.z), hh = H / (2 * k.z);
  const x = clamp(k.x + ek.dx, hw, W - hw), y = clamp(k.y + ek.dy, hh, H - hh);
  ctx.save(); kamera2B(ctx, { x, y, z: k.z, r: ek.r }); c.ciz(ctx, t); ctx.restore();
  if (c.ekran) c.ekran(ctx, t);
}
// kurgu: yeni zaman → ham zaman (veri/harita.js); harita yoksa ham zaman çizelgesi aynen oynar
const PARCALAR = window.HARITA || [{ ad: 'tum', eb: 0, es: ESKI_SURE, yb: 0, gecis: null, gs: 0 }];
function parcaBul(t) { for (let i = PARCALAR.length - 1; i >= 0; i--) if (t >= PARCALAR[i].yb) return i; return 0; }
function onceCiz(g) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
function kare(yt) {
  const pi = parcaBul(yt), P = PARCALAR[pi], t = P.eb + (yt - P.yb);
  window.SIMDI = t;
  const ctx = ANA.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const c = cekimBul(t);
  cekimCiz(ctx, c, t);
  // bölüm içindeki çekim geçişi
  if (c.giris && c.giris.tip === 'erit' && c.t0 > P.eb + 1e-3) {
    const k = (t - c.t0) / c.giris.sure, onceki = CEKIMLER[CEKIMLER.indexOf(c) - 1];
    if (k < 1 && onceki) {
      if (!_gecis) _gecis = tuval(W, H);
      const g = _gecis.getContext('2d'); onceCiz(g); cekimCiz(g, onceki, t);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ss(k); ctx.drawImage(_gecis, 0, 0); ctx.restore();
    }
  }
  // bölümler arası geçiş (önceki bölüm kendi zamanında akmaya devam eder)
  const gk = P.gs > 0 ? (yt - P.yb) / P.gs : 1;
  if (pi > 0 && gk < 1) {
    if (P.gecis === 'erit') {
      const O = PARCALAR[pi - 1], to = O.eb + (yt - O.yb), co = cekimBul(O.es - 0.001);
      if (!_gecis) _gecis = tuval(W, H);
      const g = _gecis.getContext('2d'); onceCiz(g); cekimCiz(g, co, to);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ss(gk); ctx.drawImage(_gecis, 0, 0); ctx.restore();
    } else if (P.gecis === 'beyaz') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ss(gk); ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  // doğum anı: beyaz ışık
  const beyaz = ss(seg(t, 27.9, 28.6)) * (1 - ss(seg(t, 28.6, 29.8)));
  if (beyaz > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = beyaz; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // genel görünüm: sıcak hafif ışık, kağıt dokusu, gren, vinyet
  renkDuzeni(ctx, null, 0, '#ffd9b0', 0.04);
  kagitDokusu(ctx, 0.2);
  gren(ctx, yt, 0.03);
  vinyet(ctx, 0.32, '#1a0f14', 0.42);
  // başlangıç / bitiş kararması
  const kara = Math.max(1 - ss(seg(yt, 0, 0.8)), ss(seg(yt, SURE - 1.4, SURE - 0.05)));
  if (kara > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = kara; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (ALTYAZI_ACIK) altyazi(ctx, yt);
}

/* ---------- altyazı ---------- */
function satirlaraBol(ctx, metin, maks) {
  const kel = metin.split(' '), out = []; let s = '';
  for (const k of kel) { const d = s ? s + ' ' + k : k; if (ctx.measureText(d).width > maks && s) { out.push(s); s = k; } else s = d; }
  if (s) out.push(s);
  if (out.length > 2) { const yari = Math.ceil(kel.length / 2); return [kel.slice(0, yari).join(' '), kel.slice(yari).join(' ')]; }
  return out;
}
function altyazi(ctx, t) {
  const D = window.DIYALOG || [];
  for (let i = 0; i < D.length; i++) {
    const r = D[i]; if (r.id === 'L28') continue;
    const sonraki = D[i + 1];
    const a = r.ybas - 0.05, b = Math.min(r.yson + 0.45, sonraki ? sonraki.ybas - 0.08 : 1e9, SURE - 0.5);
    if (t < a || t >= b) continue;
    const al = clamp((t - a) / 0.12) * clamp((b - t) / 0.15);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = al;
    const ic = r.ic, son = false, px = ic ? 54 : 50;
    ctx.font = ic ? `italic 600 ${px}px "Lora", serif` : `800 ${px}px "Nunito", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const sat = satirlaraBol(ctx, r.metin, 900);
    const y0 = (son ? 1800 : 1700) - (sat.length - 1) * px * 1.25;
    sat.forEach((s, j) => {
      const y = y0 + j * px * 1.25;
      ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3;
      ctx.strokeStyle = 'rgba(30,18,20,0.85)'; ctx.lineWidth = 7; ctx.strokeText(s, W / 2, y);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = ic ? '#fff1d6' : '#ffffff'; ctx.fillText(s, W / 2, y);
    });
    ctx.restore();
  }
}

async function hazirla() {
  dokuHazirla();
  const yukle = ['800 50px "Nunito"', '700 26px "Nunito"', 'italic 600 54px "Lora"', '600 60px "Lora"', 'italic 600 128px "Lora"'];
  for (const f of yukle) { try { await document.fonts.load(f, 'İlk Evim ğüşıöç'); } catch (e) { } }
  await document.fonts.ready;
}

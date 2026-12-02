/* ANNESİNİN KUZUSU — kare oluşturucu: çekim, geçiş, renk düzeni, doku, altyazı */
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
function kare(t) {
  const yt = t;
  window.SIMDI = t;
  const ctx = ANA.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const c = cekimBul(t);
  cekimCiz(ctx, c, t);
  if (c.giris && c.giris.tip === 'erit') {
    const k = (t - c.t0) / c.giris.sure, onceki = CEKIMLER[CEKIMLER.indexOf(c) - 1];
    if (k < 1 && onceki) {
      if (!_gecis) _gecis = tuval(W, H);
      const g = _gecis.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); cekimCiz(g, onceki, t);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ss(k); ctx.drawImage(_gecis, 0, 0); ctx.restore();
    }
  }
  // genel görünüm: sıcak hafif ışık, kağıt dokusu, gren, vinyet
  renkDuzeni(ctx, null, 0, '#ffe2c0', 0.035);
  kagitDokusu(ctx, 0.14);
  gren(ctx, yt, 0.03);
  vinyet(ctx, 0.26, '#1a0f14', 0.45);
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
  return out;
}
function altyazi(ctx, t) {
  const D = window.DIYALOG || [];
  for (let i = 0; i < D.length; i++) {
    const r = D[i]; if (r.id === 'K22') continue;
    const sonraki = D[i + 1];
    const a = r.ybas - 0.05, b = Math.min(r.yson + 0.45, sonraki ? sonraki.ybas - 0.08 : 1e9, SURE - 0.5);
    if (t < a || t >= b) continue;
    const al = clamp((t - a) / 0.12) * clamp((b - t) / 0.15);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = al;
    const ic = r.ic, son = false; let px = ic ? 54 : 50;
    let px2 = px, sat;
    do { ctx.font = ic ? `italic 600 ${px2}px "Lora", serif` : `800 ${px2}px "Nunito", sans-serif`; sat = satirlaraBol(ctx, r.metin, 920); px2 -= 3; } while (sat.length > 2 && px2 > 38);
    px = px2 + 3;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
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
  const yukle = ['700 120px "Caveat"', '800 50px "Nunito"', '700 26px "Nunito"', 'italic 600 54px "Lora"', '600 60px "Lora"', 'italic 600 128px "Lora"'];
  for (const f of yukle) { try { await document.fonts.load(f, 'İlk Evim ğüşıöç'); } catch (e) { } }
  await document.fonts.ready;
}

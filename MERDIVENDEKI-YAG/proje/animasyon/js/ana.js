/* MERDİVENDEKİ YAĞ — kare oluşturucu: çekim seçimi, geçişler, altyazı */
'use strict';
const ANA = document.getElementById('c');
let ALTYAZI_ACIK = true;
let _gecis = null;
SURE = window.TOPLAM_SURE || SURE;
CEKIMLER.sort((a, b) => a.t0 - b.t0);
CEKIMLER.forEach((c, i) => { c.t1 = CEKIMLER[i + 1] ? CEKIMLER[i + 1].t0 : SURE; });

function cekimBul(t) { for (const c of CEKIMLER) if (t >= c.t0 && t < c.t1) return c; return CEKIMLER[CEKIMLER.length - 1]; }

function kare(t) {
  window.SIMDI = t;
  const ctx = ANA.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const c = cekimBul(t);
  ctx.save(); c.ciz(ctx, t, t - c.t0, c.t1 - c.t0); ctx.restore();
  // geçişler
  if (c.giris) {
    const k = (t - c.t0) / c.giris.sure;
    if (k < 1) {
      if (c.giris.tip === 'siyah') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${1 - ss(k)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      else if (c.giris.tip === 'beyaz') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - ss(k))})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      else if (c.giris.tip === 'erit') {
        const onceki = CEKIMLER[CEKIMLER.indexOf(c) - 1];
        if (onceki) {
          if (!_gecis) _gecis = tuval(W, H);
          const g = _gecis.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
          g.save(); onceki.ciz(g, t, t - onceki.t0, onceki.t1 - onceki.t0); g.restore();
          ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ss(k); ctx.drawImage(_gecis, 0, 0); ctx.restore();
        }
      }
    }
  }
  if (c.cikis) {
    const k = (c.t1 - t) / c.cikis.sure;
    if (k < 1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c.cikis.tip === 'beyaz' ? `rgba(255,255,255,${0.85 * (1 - ss(clamp(k)))})` : `rgba(0,0,0,${1 - ss(clamp(k))})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  if (!c.kart) { vinyet(ctx, 0.3, '#06040a', W, H, 0.48); gren(ctx, t, 0.05); }
  if (ALTYAZI_ACIK && !c.kart) altyazi(ctx, t);
}

/* ---------- altyazı: referanstaki gibi ekranın 2/3'ünde, serifli.
   Konuşma: düz beyaz, siyah kontur.  İç ses: italik beyaz, karaktere göre renkli ışıltı. ---------- */
const IC_RENK = { ZEYNEP: '#a8487e', EMRE: '#4a5fc0', NEHIR: '#d08a2a', SANIYE: '#7a3040', SEVDA: '#7b4a8c' };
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
    const r = D[i], sonraki = D[i + 1];
    const a = r.bas - 0.08, b = Math.min(r.son + 0.45, sonraki ? sonraki.bas - 0.1 : 1e9, SURE - 10.2);
    if (t < a || t >= b) continue;
    const al = clamp((t - a) / 0.12) * clamp((b - t) / 0.14);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = al;
    const px = 50;
    ctx.font = `${r.ic ? 'italic ' : ''}700 ${px}px "Merriweather", Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const sat = satirlaraBol(ctx, r.metin, 900);
    const y0 = 1335 - (sat.length - 1) * px * 0.62;
    sat.forEach((s, j) => {
      const y = y0 + j * px * 1.3;
      ctx.lineJoin = 'round'; ctx.miterLimit = 2;
      if (r.ic) {
        const renk = IC_RENK[r.kim] || '#6a5acd';
        ctx.shadowColor = rgba(renk, 0.95); ctx.shadowBlur = 16;
        ctx.strokeStyle = rgba(renk, 0.9); ctx.lineWidth = 9; ctx.strokeText(s, W / 2, y);
        ctx.shadowBlur = 0; ctx.strokeStyle = rgba('#1a0f18', 0.85); ctx.lineWidth = 3.2; ctx.strokeText(s, W / 2, y);
        ctx.fillStyle = '#fffaf6'; ctx.fillText(s, W / 2, y);
      } else {
        ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
        ctx.strokeStyle = '#0c0a0a'; ctx.lineWidth = 8; ctx.strokeText(s, W / 2, y);
        ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        ctx.fillStyle = '#ffffff'; ctx.fillText(s, W / 2, y);
      }
    });
    ctx.restore();
  }
}

let HAZIR = false;
async function hazirla() {
  grenHazirla();
  try {
    await document.fonts.load('700 50px "Merriweather"'); await document.fonts.load('italic 700 50px "Merriweather"');
    await document.fonts.load('400 60px "Patrick Hand"'); await document.fonts.load('700 36px "Lora"');
    await document.fonts.load('italic 700 50px "Merriweather"', 'ğüşıöçĞÜŞİÖÇ'); await document.fonts.load('700 50px "Merriweather"', 'ğüşıöçĞÜŞİÖÇ');
    await document.fonts.load('400 60px "Patrick Hand"', 'ğüşıöçĞÜŞİÖÇ'); await document.fonts.load('700 36px "Lora"', 'ĞÜŞİÖÇ');
  } catch (e) { }
  await document.fonts.ready;
  HAZIR = true;
}

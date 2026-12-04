/* MİLYONLUK SORU — kare oluşturucu: çekim seçimi, geçişler, genel renk, altyazı */
'use strict';
const ANA = document.getElementById('c');
let ALTYAZI_ACIK = true;
let _gecis = null;

function cekimBul(t) { for (const c of CEKIMLER) if (t >= c.t0 && t < c.t1) return c; return CEKIMLER[CEKIMLER.length - 1]; }
function cekimCiz(ctx, c, t) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  c.ciz(ctx, t); ctx.restore();
}

function kare(t) {
  window.SIMDI = t;
  const ctx = ANA.getContext('2d');
  ALT_Y = 1640;
  const c = cekimBul(t);
  cekimCiz(ctx, c, t);
  const altY = ALT_Y;
  if (c.giris) {
    const k = (t - c.t0) / c.giris.sure;
    if (k < 1) {
      const onceki = CEKIMLER[CEKIMLER.indexOf(c) - 1];
      if (c.giris.tip === 'erit' && onceki) {
        if (!_gecis) _gecis = tuval(W, H);
        cekimCiz(_gecis.getContext('2d'), onceki, t);
        ctx.save(); ctx.globalAlpha = 1 - ss(k); ctx.drawImage(_gecis, 0, 0); ctx.restore();
      } else if (c.giris.tip === 'kayma' && onceki) {
        // hızlı yatay kaydırma (whip): eski çekim sola çıkar, yenisi sağdan girer, hareket bulanıklığıyla
        if (!_gecis) _gecis = tuval(W, H);
        cekimCiz(_gecis.getContext('2d'), onceki, c.t0 - 0.001);
        const yeni = tuval(W, H); yeni.getContext('2d').drawImage(ANA, 0, 0);
        const e = eio(k);
        ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
        ctx.filter = `blur(${Math.round(Math.sin(k * Math.PI) * 18)}px)`;
        ctx.drawImage(_gecis, -e * W, 0); ctx.drawImage(yeni, W - e * W, 0);
        ctx.restore();
      } else if (c.giris.tip === 'beyaz') {
        ctx.save(); ctx.fillStyle = `rgba(255,248,232,${1 - ss(k)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
      }
    }
  }
  // genel görünüm: hafif vinyet (bitiş kartı hariç)
  if (t < 142.6) vinyet(ctx, 0.3, '#02040c', W, H, 0.5);
  if (ALTYAZI_ACIK) altyazi(ctx, t, altY);
}

/* ---------- altyazı ---------- */
function satirlaraBol(ctx, metin, maks) {
  const kel = metin.split(' '), out = []; let s = '';
  for (const k of kel) { const d = s ? s + ' ' + k : k; if (ctx.measureText(d).width > maks && s) { out.push(s); s = k; } else s = d; }
  if (s) out.push(s);
  if (out.length > 2) { const yari = Math.ceil(kel.length / 2); return [kel.slice(0, yari).join(' '), kel.slice(yari).join(' ')]; }
  return out;
}
// Uzun replikleri kelime zamanlarına göre en fazla iki satırlık parçalara böler
const _parcaOnbellek = {};
function altyaziParcalari(r) {
  if (_parcaOnbellek[r.id]) return _parcaOnbellek[r.id];
  const tok = r.metin.split(' '), kel = r.kelime || [];
  let out = [{ metin: r.metin, bas: r.bas, son: r.son }];
  if (kel.length === tok.length && r.metin.length > 52) {
    out = []; let bas = 0;
    for (let i = 0; i < tok.length; i++) {
      const parca = tok.slice(bas, i + 1).join(' '), sonu = /[.!?…]$/.test(tok[i]), virgul = /,$/.test(tok[i]);
      const sonraki = i + 1 < tok.length ? tok.slice(bas, i + 2).join(' ') : null;
      if (i === tok.length - 1 || (sonu && parca.length >= 18) || (virgul && parca.length >= 30) || (sonraki && sonraki.length > 56)) {
        out.push({ metin: parca, bas: kel[bas][0], son: kel[i][1] }); bas = i + 1;
      }
    }
  }
  return (_parcaOnbellek[r.id] = out);
}
function altyazi(ctx, t, altY) {
  const D = window.DIYALOG || [];
  for (let i = 0; i < D.length; i++) {
    const r = D[i], sonrakiR = D[i + 1];
    const parcalar = altyaziParcalari(r);
    for (let j = 0; j < parcalar.length; j++) {
      const pc = parcalar[j], sonraki = parcalar[j + 1];
      const a = pc.bas - 0.06;
      const b = sonraki ? sonraki.bas - 0.06 : Math.min(r.son + 0.45, sonrakiR ? sonrakiR.bas - 0.08 : 1e9, 142.5);
      if (t < a || t >= b) continue;
      const al = clamp((t - a) / 0.08) * clamp((b - t) / 0.1);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = al;
      let px = 52; ctx.font = `700 ${px}px "Montserrat", sans-serif`;
      let sat = satirlaraBol(ctx, pc.metin, 940);
      while (sat.some(s => ctx.measureText(s).width > 980) && px > 36) { px -= 2; ctx.font = `700 ${px}px "Montserrat", sans-serif`; sat = satirlaraBol(ctx, pc.metin, 960); }
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      const y0 = altY - (sat.length - 1) * px * 1.22;
      const renk = r.id === 'L01' || r.id === 'L23' ? '#ffe9a8' : '#ffffff';  // dış ses ve hatıra sıcak sarı
      sat.forEach((s, k) => {
        const y = y0 + k * px * 1.22;
        ctx.lineJoin = 'round'; ctx.miterLimit = 2;
        ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 12; ctx.strokeText(s, W / 2, y + 3);
        ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.strokeText(s, W / 2, y);
        ctx.fillStyle = renk; ctx.fillText(s, W / 2, y);
      });
      ctx.restore();
    }
  }
}

// Hazırlık: fontlar
async function hazirla() {
  try {
    await Promise.all(['600', '700', '800', '900'].map(w => document.fonts.load(`${w} 50px "Montserrat"`, 'MİLYONLUK SORU ğüşıöç')));
    await document.fonts.load('400 40px "Permanent Marker"', 'BABA SEN YAPARSIN!');
  } catch (e) { }
  await document.fonts.ready;
}

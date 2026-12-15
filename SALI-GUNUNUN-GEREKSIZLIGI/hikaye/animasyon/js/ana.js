// SALI GÜNÜNÜN GEREKSİZLİĞİ (hikâye tarzı) — kare çizimi: çekim seçimi, ışık/vinyet, altyazı, grein
const FPS = 30, SURE = 15.1;
let ANA, CTX, ALTYAZI_ACIK = true;
const BASLIK = { a: 0, b: 0.72, m: 'Salı gününün [gereksizliği]' };

async function hazirla() {
  ANA = document.getElementById('c'); CTX = ANA.getContext('2d');
  await Promise.all(['800 72px "Baloo 2"', '700 72px "Baloo 2"'].map(f => document.fonts.load(f, 'Aa ğüşıöçİĞÜŞÖÇ')));
  await document.fonts.ready;
  dokulariHazirla();
}

// "[sarı] beyaz" biçimli metni satırlara böl
function altyaziParcala(ctx, metin, boyut, enGen) {
  const kelimeler = [];
  for (const m of metin.matchAll(/\[([^\]]+)\]|(\S+)/g)) {
    if (m[1]) m[1].split(' ').forEach(k => kelimeler.push({ k, sari: true }));
    else kelimeler.push({ k: m[2], sari: false });
  }
  ctx.font = `800 ${boyut}px ${YAZI_TIPI}`;
  const bosluk = boyut * 0.26, satirlar = [[]];
  let gen = 0;
  for (const w of kelimeler) {
    w.g = ctx.measureText(w.k).width;
    if (satirlar[satirlar.length - 1].length && gen + bosluk + w.g > enGen) { satirlar.push([]); gen = 0; }
    gen += (satirlar[satirlar.length - 1].length ? bosluk : 0) + w.g;
    satirlar[satirlar.length - 1].push(w);
  }
  return { satirlar, bosluk };
}

function altyaziCiz(ctx, t, ogeler, boyut = 74, y0 = H * 0.72) {
  for (const o of ogeler) {
    if (t < o.a || t >= o.b) continue;
    const s = 0.78 + 0.22 * geriAt((t - o.a) / 0.16);
    const cik = 1 - aralik(t, o.b - 0.06, o.b);
    const { satirlar, bosluk } = altyaziParcala(ctx, o.m, boyut, 820);
    const satirY = boyut * 1.08;
    ctx.save(); ctx.translate(W / 2, y0); ctx.scale(s, s); ctx.globalAlpha = cik;
    satirlar.forEach((sat, i) => {
      const top = sat.reduce((a, w) => a + w.g, 0) + bosluk * (sat.length - 1);
      let x = -top / 2; const y = (i - (satirlar.length - 1) / 2) * satirY;
      for (const w of sat) {
        ctx.font = `800 ${boyut}px ${YAZI_TIPI}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round'; ctx.strokeStyle = STIL.kontur; ctx.lineWidth = boyut * 0.2;
        ctx.strokeText(w.k, x, y + boyut * 0.05);
        ctx.fillStyle = w.sari ? STIL.sari : '#ffffff'; ctx.fillText(w.k, x, y + boyut * 0.05);
        x += w.g + bosluk;
      }
    });
    ctx.restore();
  }
}

function kare(t) {
  const ctx = CTX;
  t = sinirla(t, 0, SURE - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#f2e5c8'; ctx.fillRect(0, 0, W, H);
  const c = CEKIMLER.find(c => t >= c.a && t < c.b) || CEKIMLER[CEKIMLER.length - 1];
  const L = t - c.a, u = L / (c.b - c.a);
  ctx.save(); c.dunya(ctx, t, L, u); ctx.restore();
  ctx.save(); isikSeritleri(ctx, t); vinyet(ctx); ctx.restore();
  ctx.save(); c.arayuz(ctx, t, L, u); ctx.restore();
  if (ALTYAZI_ACIK) { altyaziCiz(ctx, t, [BASLIK], 82, H * 0.72); altyaziCiz(ctx, t, ALTYAZI); }
  grein(ctx, Math.round(t * FPS));
}

// ERKEĞİN HAYALİ — kare çizimi: çekim seçimi, yumuşak geçiş (çapraz geçiş), ışık/vinyet, altyazı, doku
const FPS = 30, SURE = 19.45;
const GECIS = 0.4;               // çekimler arası çapraz geçiş süresi (sn): sert kesme yok
let ANA, CTX, ARA, ARA_CTX, ALTYAZI_ACIK = true;

async function hazirla() {
  ANA = document.getElementById('c'); CTX = ANA.getContext('2d');
  ARA = document.createElement('canvas'); ARA.width = W; ARA.height = H; ARA_CTX = ARA.getContext('2d');
  await Promise.all(['800 72px "Baloo 2"', '700 72px "Baloo 2"'].map(f => document.fonts.load(f, 'Aa ğüşıöçİĞÜŞÖÇ')));
  await document.fonts.ready;
  dokulariHazirla();
}

// "[sarı] beyaz" biçimli metni satırlara böl
function altyaziParcala(ctx, metin, boyut, enGen) {
  const kelimeler = [];
  // [sarı] kısmın hemen önüne/arkasına yapışık noktalama (tırnak vb.) aynı kelimeye eklenir
  for (const m of metin.matchAll(/(\S*?)\[([^\]]+)\](\S*)|(\S+)/g)) {
    if (m[2] !== undefined) {
      const ks = m[2].split(' '); ks[0] = m[1] + ks[0]; ks[ks.length - 1] += m[3];
      ks.forEach(k => kelimeler.push({ k, sari: true }));
    } else kelimeler.push({ k: m[4], sari: false });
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

// altyazı: sert "pat" yerine hafif büyüyerek ve solarak gelir
function altyaziCiz(ctx, t, ogeler, boyut = 74, y0 = H * 0.72) {
  for (const o of ogeler) {
    if (t < o.a || t >= o.b) continue;
    const s = 0.93 + 0.07 * yumusakGeriAt((t - o.a) / 0.24);
    const alfa = aralik(t, o.a, o.a + 0.1) * (1 - aralik(t, o.b - 0.08, o.b));
    const { satirlar, bosluk } = altyaziParcala(ctx, o.m, boyut, 820);
    const satirY = boyut * 1.08;
    ctx.save(); ctx.translate(W / 2, y0); ctx.scale(s, s); ctx.globalAlpha = alfa;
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

function cekimCiz(ctx, c, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#8fb9e3'; ctx.fillRect(0, 0, W, H);
  const L = t - c.a, u = L / (c.b - c.a);
  ctx.save(); c.dunya(ctx, t, L, u); ctx.restore();
  ctx.save(); isikSeritleri(ctx, t); vinyet(ctx); ctx.restore();
  ctx.save(); c.arayuz(ctx, t, L, u); ctx.restore();
}

function kare(t) {
  const ctx = CTX;
  t = sinirla(t, 0, SURE - 1e-4);
  let i = CEKIMLER.findIndex(c => t >= c.a && t < c.b); if (i < 0) i = CEKIMLER.length - 1;
  const c = CEKIMLER[i], y = GECIS / 2;
  // geçiş: kesme anının ±0.2 sn'sinde iki çekim üst üste solar
  let diger = null, alfa = 0;
  if (i > 0 && t < c.a + y) { diger = CEKIMLER[i - 1]; alfa = 1 - yumusak((t - (c.a - y)) / GECIS); }
  else if (i < CEKIMLER.length - 1 && t > c.b - y) { diger = CEKIMLER[i + 1]; alfa = yumusak((t - (c.b - y)) / GECIS); }
  if (diger) cekimCiz(ARA_CTX, diger, t);
  cekimCiz(ctx, c, t);
  if (diger) { ctx.save(); ctx.globalAlpha = alfa; ctx.drawImage(ARA, 0, 0); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (ALTYAZI_ACIK) altyaziCiz(ctx, t, ALTYAZI);
  grein(ctx);
}

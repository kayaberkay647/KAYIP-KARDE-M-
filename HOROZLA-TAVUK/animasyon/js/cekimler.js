// HOROZLA TAVUĞUN NİKÂHI — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.k…

// ---------------------------------------------------------------- yardımcılar
const kareNo = t => Math.min(SES.acik.length - 1, Math.max(0, Math.round(t * SES.fps)));
function sesAgiz(t, carp = 1) { const i = kareNo(t); return { acik: sinirla(SES.acik[i] * carp), sekil: SES.sekil[i] }; }
// alıntılanan söz (ör. kadının "Allah'a emanet ol"u): amcanın sesinden ağız, yalnız o aralıkta
function alintiAgiz(t, a, b) { if (t < a || t > b) return { acik: 0 }; const i = kareNo(t); return { acik: sinirla(SES.acik[i] * 1.1), sekil: SES.sekil[i] }; }
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const gecis = (t, a, b) => yumusak(aralik(t, a, b));
const karN = (a, b, u) => a.map((v, i) => kar(v, b[i], u));

function kisi(x, zemin, R, t, faz = 0, cocuk = 1) {
  return {
    x, y: zemin - (1 + 4.89 * cocuk) * R, R, basEgim: Math.sin(t * 0.9 + faz) * 2, basY: 0, don: 0, cocuk,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 },
    kirp: ((t + faz * 1.37) % 3.6) < 0.11, elA: [-1.05, 3.3], elB: [1.05, 3.3],
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
function yuru(p, t, hiz, genlik) {
  const f = t * Math.PI * 2 * hiz, s = Math.sin(f);
  p.bacak = { A: [-0.5, 5.55 - 0.22 * Math.max(0, s) * genlik], B: [0.5, 5.55 - 0.22 * Math.max(0, -s) * genlik] };
  p.egim = (p.egim || 0) + 2 * s * genlik; p.y -= 0.05 * p.R * Math.abs(s) * genlik;
  p.elA = karN(p.elA, [-1.05 - 0.15 * s, 3.25], genlik); p.elB = karN(p.elB, [1.05 - 0.15 * s, 3.25], genlik);
}
const kalpler = (ctx, x, y, t, t0, alfa = 1) => {          // yavaşça yükselen kalpler
  if (t < t0) return;
  for (let k = 0; k < 4; k++) { const u = ((t - t0) * 0.45 + k / 4) % 1; kalp(ctx, x + Math.sin(u * 5 + k) * 40 + (k - 1.5) * 50, y - u * 260, 46 - k * 4, alfa * Math.sin(u * Math.PI), (k - 1.5) * 8); }
};

const gul = (p, t, g = 1, faz = 0) => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: (0.22 + 0.1 * Math.sin(t * 11 + faz)) * g, sekil: 'A', gulum: 0.9 }; p.basY = (p.basY || 0) + 0.025 * g * Math.sin(t * 9 + faz); p.kas = { yuk: 0.5, kiz: 0 }; };
function oturan(x, oturak, R, t, faz) { const p = kisi(x, 0, R, t, faz); p.y = oturak - 3.3 * R; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; return p; }
// zaman aralıklı kol pozu: [a, b, hedefA|null, hedefB|null, aciA, aciB, tipA, tipB]
function kolProgrami(p, t, liste) {
  for (const [a, b, hA, hB, aA, aB, tA, tB] of liste) {
    const g = gecis(t, a, a + 0.3) * (1 - gecis(t, b - 0.3, b)); if (g <= 0) continue;
    if (hA) { p.elA = karN(p.elA, hA, g); if (g > 0.4) { p.elTipA = tA || 'acik'; if (aA !== undefined && aA !== null) p.elAciA = derece(aA); } }
    if (hB) { p.elB = karN(p.elB, hB, g); if (g > 0.4) { p.elTipB = tB || 'acik'; if (aB !== undefined && aB !== null) p.elAciB = derece(aB); } }
  }
}

function oturanC(x, oturak, R, t, faz, cocuk = 1) { const p = kisi(x, 0, R, t, faz, cocuk); p.y = oturak - 3.3 * R * cocuk; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; return p; }
const korku = (p, t, bak = [0.8, 0]) => { p.goz = { tip: 'genis', bak }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0.08, sekil: 'O', gulum: -0.35 }; p.basY = (p.basY || 0) - 0.03; };

// @@ÖZEL
// iki erkek ses: genç (soruyu soran, anlatıcı) ve hoca; her biri yalnız kendi satırında ağız oynatır
const GENC_SATIR = [[0, 2.14], [2.84, 5.76], [6.34, 9.2]];
const HOCA_SATIR = [[10.0, 11.78], [11.92, 15.56]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);

function gencPoz(t) {
  const i = kareNo(t), p = kisi(330, AVLU.zemin, 96, t, 0.2);
  const k = konusuyor(t, GENC_SATIR);
  Object.assign(p, {
    don: 0.3, basEgim: k ? YUZ.egim[i] * 0.8 : 2, goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.5, kiz: 0 },
    agiz: satirAgiz(t, GENC_SATIR, { acik: 0, gulum: 0.2 }), kirp: YUZ.kirp[i] === '1',
    elA: [-0.45, 1.9], elTipA: 'yumruk', elB: [0.45, 1.95], elTipB: 'yumruk',
  });
  if (k) kolProgrami(p, t, GENC_SATIR.map(([a, b]) => [a + 0.15, b, [-1.6, 0.4], [1.5, 0.5], -20, 20, 'acik', 'acik']));
  return p;
}
function hocaPoz(t) {
  const i = kareNo(t), p = kisi(760, AVLU.zemin, 104, t, 1.1);
  const k = konusuyor(t, HOCA_SATIR);
  Object.assign(p, {
    don: -0.3, basEgim: k ? YUZ.egim[i] : 3, goz: { tip: 'yari', bak: [-0.8, 0] }, kas: { yuk: 0.2, kiz: 0 },
    agiz: satirAgiz(t, HOCA_SATIR, { acik: 0, gulum: 0.05 }), kirp: YUZ.kirp[i] === '1',
    elA: [-0.4, 1.95], elTipA: 'yumruk', elB: [0.4, 2.0], elTipB: 'yumruk',
  });
  return p;
}
function avluCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      camiAvlusu(ctx, t);
      const g = gencPoz(t), h = hocaPoz(t);
      if (ayar) ayar(g, h, t);
      insanCiz(ctx, KARAKTER.genc, g, t); insanCiz(ctx, KARAKTER.hoca, h, t);
      ctx.restore(); this.k = k; this.g = g; this.h = h;
    },
    arayuz: ek || (() => { }),
  };
}
// düşünce bulutu içeriği: horoz + tavuk, araya yasak halkası
const kumesIcerik = (t) => ctx => {
  kumes(ctx, -120, 0, 0.95, true, 1); kumes(ctx, 120, 10, 0.85, false, -1);
  const f = belir(t, 4.95);
  yasakHalka(ctx, 0, -40, 70, f);
};
const sinirli = (h) => { h.goz = { tip: 'sikik', bak: [-0.8, 0] }; h.kas = { yuk: -0.2, kiz: 0.9 }; };

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.8, 6.25, 9.95, 11.9, 13.7 · süre 15.9 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — "Bugün namazda hocaya bir soru sordum."
  avluCekim(0, 2.8, KD(540, 1150, 1000, 1.1, 0.04), null, function (ctx, t) {
    kart(ctx, 540, 230, 860, 150, '#2e3a4c', 'HOROZLA TAVUĞUN NİKÂHI', null, belir(t, 0.1), -2);
  }),
  // S2 — "Hocam dedim, horozla tavuğun dini nikâhı yok." → düşünce bulutunda horoz + tavuk, yasak halkası
  avluCekim(2.8, 6.25, KD(560, 1120, 1080, 1.2, 0.04), (g, h, t) => { if (t > 5.2) { h.goz = { tip: 'genis', bak: [-0.8, 0] }; h.kas = { yuk: 1, kiz: 0 }; } },
    function (ctx, t) {
      dusunceBulutu(ctx, 540, 330, 620, 340, [380, 640], belir(t, 3.7), kumesIcerik(t));
      rozet(ctx, 470, 520, 'NİKÂH YOK', '#d9534f', belir(t, 5.2), -3, 0.75);
    }),
  // S3 — "Onların yumurtasını yemek caiz midir, değil midir?" → yumurta tabağı + CAİZ Mİ?
  avluCekim(6.25, 9.95, KD(560, 1120, 1080, 1.2, 0.04), (g, h, t) => { h.goz = { tip: 'bezgin', bak: [-0.8, 0] }; h.kas = { yuk: 0.3, kiz: 0.5 }; },
    function (ctx, t) {
      yumurtaTabagi(ctx, 540, 300, belir(t, 6.9) * 0.95);
      rozet(ctx, 540, 470, 'CAİZ Mİ?', '#e0a030', belir(t, 7.7), 3, 0.85);
    }),
  // S4 — hoca yakın: "Oğlum, sen bir daha camiye gelme!" → dışarıyı gösterir
  avluCekim(9.95, 11.9, KD(720, 1000, 1080, 1.5, 0.05), (g, h, t) => {
    sinirli(h); kolProgrami(h, t, [[10.3, 11.9, null, [2.05, 1.25], null, 75, null, 'isaret']]);
  }, function (ctx, t) { rozet(ctx, 540, 300, 'GELME!', '#d9534f', belir(t, 11.3), -4, 1.1); }),
  // S5 — "Ben sevap gireyim diye uğraşıyorum," → terazi, SEVAP kefesi
  avluCekim(11.9, 13.7, KD(560, 1120, 1080, 1.2, 0.04), (g, h, t) => {
    sinirli(h); g.goz = { tip: 'genis', bak: [0.8, 0] }; g.kas = { yuk: 1, kiz: 0 };
    kolProgrami(h, t, [[12.1, 13.7, [-1.6, 0.3], null, -15, null, 'acik']]);
  }, function (ctx, t) { terazi(ctx, 540, 220, belir(t, 12.0) * 1.1, 0, belir(t, 12.45), 0); }),
  // S6 — "sen günahı sokayım diye uğraşıyorsun!" → terazi günaha eğilir; genç mahcup
  avluCekim(13.7, 15.9, KD(540, 1150, 1000, 1.15, 0.04), (g, h, t) => {
    sinirli(h); g.goz = { tip: 'mutlu', bak: [0.6, 0.3] }; g.kas = { yuk: 0.8, kiz: 0 }; g.agiz = { acik: 0, gulum: 0.4 }; g.basEgim = 6;
    g.elA = [-0.12, 1.0]; g.elTipA = 'acik'; g.elB = [0.12, 1.0]; g.elTipB = 'acik';
    kolProgrami(h, t, [[13.9, 15.9, null, [2.05, 1.25], null, 75, null, 'isaret']]);
  }, function (ctx, t) { terazi(ctx, 540, 190, 1.1, gecis(t, 13.9, 14.5), 1, belir(t, 13.95)); }),
];

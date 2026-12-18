// EN YETKİLİ KİŞİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// İki erkek ses: operatör ve amca, ikisi de yalnız kendi sözlerinde konuşur.
const OPR_SATIR = [[0, 1.98], [7.9, 9.62], [10.26, 12.66], [13.4, 19.56], [34.92, 36.3], [36.5, 40.36]];
const AMCA_SATIR = [[2.0, 4.0], [4.06, 4.86], [5.56, 7.82], [12.92, 13.2], [19.62, 23.94], [24.14, 25.64], [25.82, 30.98], [31.4, 34.86], [40.38, 42.4]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);
const kapaliAgiz = (g = 0.2) => ({ acik: 0, gulum: g });

function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz(ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
// operatör masasında (oturur, elleri klavyede)
function oprPoz(t, x = 540) {
  const i = kareNo(t), p = kisi(x, 0, 96, t, 0.4);
  p.y = OFS.oturak - 3.3 * p.R; p.bacak = { oturma: true };
  p.elA = [-0.55, 2.62]; p.elB = [0.55, 2.62];
  const k = konusuyor(t, OPR_SATIR);
  Object.assign(p, { don: -0.15, basEgim: k ? YUZ.egim[i] : 1, goz: { tip: 'acik', bak: [-0.3, 0] }, kas: { yuk: 0.2, kiz: 0 },
    agiz: satirAgiz(t, OPR_SATIR, kapaliAgiz(0.35)), kirp: YUZ.kirp[i] === '1' });
  return p;
}
function ofis(ctx, t, ayar) {
  ofisArka(ctx, t);
  const p = oprPoz(t); if (ayar) ayar(p, t);
  insanCiz(ctx, KARAKTER.opr, p, t); kulaklikBant(ctx, p); yakaKarti(ctx, p);
  ofisMasa(ctx, t);
  return { p };
}
// amca berjerde, sol elinde ahize; kablo sehpadaki telefona
function amcaPoz(t) {
  const i = kareNo(t), p = kisi(540, 0, 100, t, 1.7);
  p.y = SLN.oturak - 3.3 * p.R; p.bacak = { oturma: true };
  p.elA = [-1.08, -0.28]; p.elTipA = 'yumruk'; p.esyaA = ahizeKulak; p.elB = [0.8, 2.9];
  const k = konusuyor(t, AMCA_SATIR);
  Object.assign(p, { don: 0.15, basEgim: k ? YUZ.egim[i] : -2, goz: { tip: 'acik', bak: [0.3, 0] }, kas: { yuk: -0.3, kiz: 0.8 },
    agiz: satirAgiz(t, AMCA_SATIR, kapaliAgiz(-0.4)), kirp: YUZ.kirp[(i + 7) % YUZ.kirp.length] === '1' });
  return p;
}
function salon(ctx, t, ayar) {
  salonArka(ctx, t);
  const p = amcaPoz(t); if (ayar) ayar(p, t);
  insanCiz(ctx, KARAKTER.amca, p, t);
  salonOn(ctx, t);
  const tel = sehpa(ctx, t, 60);
  kablo(ctx, [p.x + p.elA[0] * p.R, p.y + p.elA[1] * p.R + 0.3 * p.R], tel, p.R);
  return { p };
}
const kizgin = p => { p.kas = { yuk: -0.6, kiz: 1 }; p.goz = { tip: 'acik', bak: [0.2, 0] }; };
const isaret = (a, b) => [a, b, null, [1.55, 0.2], null, 40, null, 'isaret'];
const yumrukSalla = (a, b) => [a, b, null, [1.35, 0.9], null, 20, null, 'yumruk'];
const avucAc = (a, b) => [a, b, null, [1.6, 0.9], null, 30, null, 'acik'];

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.0 5.3 7.86 10.1 12.78 15.6 19.58 24.06 27.3 31.2 34.9 36.45 38.55 40.37 42.55 · süre 45.2
const CEKIMLER = [
  // S1 — operatör: "Konuşmalar kayıt altına alınmaktadır." · başlık
  cekim(0, 2.0, KD(540, 1060, 980, 1.05, 0.03), (ctx, t) => ofis(ctx, t), function (ctx, t) { kart(ctx, 540, 230, 640, 150, '#3e6fb0', 'EN YETKİLİ KİŞİ', null, belir(t, 0.1), -2); }),
  // S2 — amca berjerde: "***, nasıl *** kaydediyorsunuz işte. Bundan güzel ne var?"
  cekim(2.0, 5.3, KD(500, 1080, 960, 1.1, 0.03), (ctx, t) => salon(ctx, t, p => { kizgin(p); kolProgrami(p, t, [yumrukSalla(2.1, 4.0), avucAc(4.1, 5.0)]); })),
  // S3 — yakın: "Lan, güzel güzel anlatayım, anlamıyorsunuz."
  cekim(5.3, 7.86, KD(520, 990, 900, 1.6, 0.04), (ctx, t) => salon(ctx, t, p => { kizgin(p); kolProgrami(p, t, [avucAc(5.5, 7.9)]); })),
  // S4 — operatör, sakin ve kendinden emin: "Biz sizin numaranızı görüyoruz şu anda."
  cekim(7.86, 10.1, KD(540, 1000, 920, 1.4, 0.04), (ctx, t) => ofis(ctx, t, p => {
    p.goz = { tip: 'yari', bak: [-0.6, 0] }; p.agiz = satirAgiz(t, OPR_SATIR, kapaliAgiz(0.5));
    kolProgrami(p, t, [[8.0, 10.1, [-1.7, 1.2], null, -30, null, 'isaret', null]]);
  })),
  // S5 — ekran: müşteri kartı, adres, harita iğnesi
  cekim(10.1, 12.78, KD(540, 960, 900, 1.0, 0.02), (ctx, t) => { ekranKarti(ctx, t, 10.1); return {}; }),
  // S6 — amca: "Tamam." sonra dinler (operatör dış ses)
  cekim(12.78, 15.6, KD(500, 1060, 960, 1.15, 0.03), (ctx, t) => salon(ctx, t, p => {
    p.goz = { tip: t > 13.4 ? 'yari' : 'acik', bak: [0.3, 0] }; p.kas = { yuk: -0.2, kiz: 0.6 };
  })),
  // S7 — operatör: "…mahkeme yoluyla dava etmek zorunda kalacağım."
  cekim(15.6, 19.58, KD(540, 1000, 920, 1.35, 0.04), (ctx, t) => ofis(ctx, t, p => {
    p.kas = { yuk: 0.1, kiz: 0.3 }; kolProgrami(p, t, [[15.8, 19.4, null, [1.3, 1.0], null, 60, null, 'isaret']]);
  }), function (ctx, t) { rozet(ctx, 760, 380, 'DAVA!', '#3e6fb0', zarfAc(t, 16.6, 19.4, 0.2, 0.3), -4, 0.95); }),
  // S8 — amca: "***, etmezsin. Benim durumumu çöz önce. Ben önce ben sizi mahkemeye vereceğim. *** kafası."
  cekim(19.58, 24.06, KD(510, 1040, 940, 1.25, 0.04), (ctx, t) => salon(ctx, t, p => {
    kizgin(p); kolProgrami(p, t, [yumrukSalla(19.7, 21.8), isaret(21.9, 24.0)]);
  }), function (ctx, t) { rozet(ctx, 330, 360, 'MAHKEME!', '#c0644e', zarfAc(t, 22.7, 24.0, 0.2, 0.3), 4, 0.95); }),
  // S9 — geniş: "Bir de beni tehdit mi ediyorsun? Ne biçim müşteri temsilcisisin?"
  cekim(24.06, 27.3, KD(430, 1120, 1000, 0.95, 0.02), (ctx, t) => salon(ctx, t, p => {
    kizgin(p); kolProgrami(p, t, [avucAc(24.2, 25.7), isaret(25.8, 27.3)]);
  }), function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o.p, 0, -2.0)); firtinaBulutu(ctx, x, y, 0.8, t, belir(t, 24.4)); }),
  // S10 — yakın: "Ben bir *** temsil edemezsin. Beni başka yetkili birine bağlasan."
  cekim(27.3, 31.2, KD(520, 990, 900, 1.6, 0.04), (ctx, t) => salon(ctx, t, p => {
    kizgin(p); kolProgrami(p, t, [yumrukSalla(27.4, 29.1), isaret(29.3, 31.1)]);
  }), function (ctx, t) { rozet(ctx, 540, 300, 'YETKİLİ!', '#e0a030', zarfAc(t, 29.9, 31.1, 0.2, 0.3), -3, 0.95); }),
  // S11 — "Ben derdimi çözüyorum, sen bana *** *** konuşuyorsun ya."
  cekim(31.2, 34.9, KD(500, 1060, 960, 1.2, 0.03), (ctx, t) => salon(ctx, t, p => {
    kizgin(p); kolProgrami(p, t, [[31.4, 33.3, null, [0.5, 1.2], null, -60, null, 'acik'], avucAc(33.4, 34.9)]);
  })),
  // S12 — operatör sakinleştirir: "İlyas Bey, bir dakika, beni dinler misiniz?"
  cekim(34.9, 36.45, KD(540, 1020, 940, 1.3, 0.03), (ctx, t) => ofis(ctx, t, p => {
    p.agiz = satirAgiz(t, OPR_SATIR, kapaliAgiz(0.3));
    kolProgrami(p, t, [[35.0, 36.4, [-1.35, 0.7], [1.35, 0.7], -60, 60, 'acik', 'acik']]);
  })),
  // S13 — yakın, ter damlası: "Şu an burada en yetki— en yetkili—"
  cekim(36.45, 38.55, KD(540, 940, 880, 1.75, 0.04), (ctx, t) => ofis(ctx, t, p => {
    p.goz = { tip: 'acik', bak: [Math.sin(t * 2.2) * 0.7, 0] }; p.kas = { yuk: 0.6, kiz: 0 };
  }), function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o.p, 1.05, -0.6)); damla(ctx, x, y, 46, '#8fd3f4', belir(t, 37.0)); damla(ctx, x - 300, y + 60, 32, '#8fd3f4', belir(t, 37.6)); }),
  // S14 — geniş: koca çağrı merkezinde tek başına (gece vardiyası) · "…en yetkili kişi benim."
  cekim(38.55, 40.37, (u) => KD(540, 1100, 960, kar(1.35, 0.92, yumusak(u)), 0)(u), (ctx, t) => bosSalon(ctx, t, 0.6),
    function (ctx, t) { rozet(ctx, 540, 300, 'GECE VARDİYASI', '#3e6fb0', belir(t, 38.9), -2, 1.25); }),
  // S15 — amca: "*** konuşmasını bilmeyen ***."
  cekim(40.37, 42.55, KD(520, 990, 900, 1.6, 0.04), (ctx, t) => salon(ctx, t, p => {
    kizgin(p); kolProgrami(p, t, [yumrukSalla(40.4, 42.4)]);
  }), function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o.p, 0, -1.9)); firtinaBulutu(ctx, x, y, 0.9, t, belir(t, 40.6)); }),
  // S16 — geniş, kapanış: boş salonda tek ışık; operatör iç çeker
  cekim(42.55, 45.2, KD(540, 1100, 960, 0.92, 0.02), (ctx, t) => bosSalon(ctx, t, 0.6, true)),
];
// boş çağrı merkezi: arka sıra, operatörün sırası (ortada, ışıklı), ön sıra
function bosSalon(ctx, t, R6, ofli) {
  bosArka(ctx, t);
  bosSira(ctx, 900, 0.45); bosMasa(ctx, 900, 0.45);
  const [x0, w] = bosSira(ctx, 1240, 0.65, 5);
  lambaIsik(ctx, x0 + 5.5 * w, 1150, 420);
  const p = kisi(x0 + 5.5 * w, 0, 58, t, 0.4); p.y = 1290 - 3.3 * p.R; p.bacak = { oturma: true };
  p.elA = [-0.55, 2.6]; p.elB = [0.55, 2.6];
  const i = kareNo(t);
  Object.assign(p, { don: 0, basEgim: ofli ? 6 : (konusuyor(t, OPR_SATIR) ? YUZ.egim[i] : 0), goz: { tip: ofli ? 'bezgin' : 'acik', bak: [0, 0.2] },
    agiz: ofli ? { acik: 0, gulum: -0.3 } : satirAgiz(t, OPR_SATIR, kapaliAgiz(0.2)), kirp: YUZ.kirp[i] === '1' });
  if (ofli) { p.elA = [-0.35, 1.0]; p.elTipA = 'acik'; p.elAciA = derece(70); }
  insanCiz(ctx, KARAKTER.opr, p, t); kulaklikBant(ctx, p);
  bosMasa(ctx, 1240, 0.65);
  bosSira(ctx, 1640, 0.9); bosMasa(ctx, 1640, 0.9);
  ctx.fillStyle = 'rgba(10,14,30,0.18)'; ctx.fillRect(-700, -700, W + 1400, 3200);
  return { p };
}

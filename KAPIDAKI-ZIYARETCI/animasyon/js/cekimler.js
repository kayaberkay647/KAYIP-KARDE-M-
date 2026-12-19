// KAPIDAKİ ZİYARETÇİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Konuşan kişi gösterilmez. Peygamber Efendimiz, Hz. Fâtıma ve melek tasvir edilmez: yalnız semboller
// (kapı, kandil, perde, eşikte bekleyen ışık, yapraklar, şafakta Medine). Hiç insan çizilmez.
const alintiAgizL = (t, L, kapali = { acik: 0, gulum: 0 }) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz.call(this, ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
const kciz = (ctx, ad, p, t) => insanCiz(ctx, KARAKTER[ad], p, t);
const elDunyaA = (p, X, Y) => [(X - p.x) / p.R, (Y - p.y) / p.R];
const terler = () => { };
const solma = (t, a, b) => 1 - gecis(t, a, b);

// ---------------------------------------------------------------- çekimler
// kesmeler: 4.85 9.6 15.65 21.1 24.05 30.0 39.0 44.9 55.2 63.9 73.95 84.05 88.4 · süre 96.0 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — gece Medine, kapı çalınır
  cekim(0, 4.85, KD(540, 1230, 1060, 0.86, 0.35), function (ctx, t) { medineGece(ctx, t, 0, 0); },
    function (ctx, t) {
      kart(ctx, 540, 250, 820, 130, '#3a4a7a', 'KAPIDAKİ ZİYARETÇİ', null, belir(t, 0.15), -2);
      const [x, y] = ekrana(this.k, [540, 1280]); tikHalka(ctx, x, y, t, 3.6, 1);
    }),
  // S2 — oda: kandil ve perde ("Yâ Fâtıma, bak o kim" / "Peygamber yatakta")
  cekim(4.85, 9.6, KD(600, 1050, 1000, 0.95, 0.04), function (ctx, t) { odaIc(ctx, t, 0); }),
  // S3 — kapı içeriden, altından ışık: "Kim o?" "Men ente?" "Ene zâirun — Ben ziyaretçiyim"
  cekim(9.6, 15.65, KD(540, 1150, 1000, 0.95, 0.04), function (ctx, t) { kapiIc(ctx, t, 0, 1, 0); },
    function (ctx, t) {
      rozet(ctx, 540, 400, 'KİM O?', '#5a5478', belir(t, 10.95) * solma(t, 13.9, 14.4), -3, 1.0);
      kart(ctx, 540, 400, 560, 130, '#3a4a7a', 'ZİYARETÇİ', null, belir(t, 14.6), -2);
    }),
  // S4 — oda: "Yâ Resûlallah, bir ziyaretçi var, kabul eder misin?" "Efendimiz yatakta."
  cekim(15.65, 21.1, KD(760, 1000, 980, 1.0, 0.04), function (ctx, t) { odaIc(ctx, t, 0); }),
  // S5 — kapı: "Kızım, o gelen ziyaretçi değil."
  cekim(21.1, 24.05, KD(540, 1170, 1000, 1.02, 0.04), function (ctx, t) { kapiIc(ctx, t, 0, 1, 0); },
    function (ctx, t) { rozet(ctx, 540, 400, 'ZİYARETÇİ DEĞİL', '#7a4a4a', belir(t, 22.6), -3, 0.95); }),
  // S6 — üç sembol: dostu dosttan ayıran (iki bardak), çocukları yetim koyan (ayakkabılar), hanımları dul koyan (iki yüzük)
  cekim(24.05, 30.0, KD(540, 960, 960, 1.0, 0.02), function (ctx, t) {
    panelZemin(ctx, t);
    sembolPanel(ctx, 540, 330, 700, 300, belir(t, 24.2), c => { cayBardagi(c, -120, 110, 1.55, 1); cayBardagi(c, 120, 110, 1.55, solma(t, 25.2, 26.1)); });
    sembolPanel(ctx, 540, 690, 700, 300, belir(t, 26.35), c => { ayakkabi(c, -130, 70, 2.1, '#6a4a34', solma(t, 27.1, 27.9)); ayakkabi(c, 170, 70, 1.25, '#c0504a', 1); });
    sembolPanel(ctx, 540, 1050, 700, 300, belir(t, 28.1), c => { yuzuk(c, -95, 10, 1.9, 1); yuzuk(c, 95, 10, 1.9, solma(t, 28.8, 29.6)); });
  }),
  // S7 — kapı açılır: kimse yok; "Melek ya, gelen ölüm meleği…" — boşlukta yumuşak ışık
  cekim(30.0, 39.0, KD(540, 1150, 1000, 0.95, 0.05), function (ctx, t) { kapiIc(ctx, t, gecis(t, 31.9, 33.1), 1, gecis(t, 36.4, 37.9)); }),
  // S8 — eşikte ışık: "Kapıyı açtım, bir ses duydum."
  cekim(39.0, 44.9, KD(540, 1150, 1000, 1.12, 0.06), function (ctx, t) { kapiIc(ctx, t, 1, 0, 1); },
    function (ctx, t) { const [x, y] = ekrana(this.k, [540, 1130]); sesDalga(ctx, x, y, t, 39.9, 1.8, 1); }),
  // S9 — oda, kapıdan gelen ışık şeridi: selâmlar
  cekim(44.9, 55.2, KD(560, 1050, 1000, 0.95, 0.05), function (ctx, t) { odaIc(ctx, t, 0.5 + 0.5 * gecis(t, 44.9, 46.0)); },
    function (ctx, t) { rozet(ctx, 540, 380, 'SELÂM', '#3a7a5a', belir(t, 45.6), -3, 1.0); }),
  // S10 — eşikte ışık: "Beni ziyarete mi geldin, görevli mi geldin?"
  cekim(55.2, 63.9, KD(540, 1100, 1000, 1.0, 0.04), function (ctx, t) { kapiIc(ctx, t, 1, 0, 0.9 + 0.1 * Math.sin(t * 0.9)); },
    function (ctx, t) {
      rozet(ctx, 290, 400, 'ZİYARET Mİ?', '#3a6a9a', belir(t, 60.2), -4, 0.85);
      rozet(ctx, 790, 540, 'GÖREV Mİ?', '#7a5a4a', belir(t, 61.3), 3, 0.85);
    }),
  // S11 — ay ışığında ağaç, yavaşça dökülen yapraklar: "kime gittiysem ruhunu aldım götürdüm"
  cekim(63.9, 73.95, KD(540, 1050, 1000, 0.95, 0.05), function (ctx, t) { tepeAgac(ctx, t); }),
  // S12 — ışık eşikte bekler, içeri girmez: "izin verirse… izin vermezse geri dön… Seni bekliyorum."
  cekim(73.95, 84.05, KD(540, 1230, 1000, 1.06, 0.05), function (ctx, t) { kapiIc(ctx, t, 1, 0, 0.85 + 0.15 * Math.sin(t * 0.8)); },
    function (ctx, t) { rozet(ctx, 540, 380, 'İZİN', '#3a7a5a', belir(t, 77.0), -3, 1.05); }),
  // S13 — evin dışı, açık kapıdan ışık: "ölüm meleği gelmiş, ondan destur istiyor"
  cekim(84.05, 88.4, KD(540, 1150, 1000, 0.95, 0.05), function (ctx, t) { evKapisi(ctx, t, 1, 1); }),
  // S14 — şafakta Medine ve yeşil kubbe: "Biz böyle bir peygamberin ümmetiyiz… Allah âhirette göstersin."
  cekim(88.4, 96.0, KD(540, 1150, 1000, 0.9, 0.06), function (ctx, t) { medineGece(ctx, t, kar(0.25, 1, gecis(t, 88.4, 93.5)), 1); }),
];

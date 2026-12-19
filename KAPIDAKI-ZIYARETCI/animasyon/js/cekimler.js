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
// Konuşan kişi gösterilmez. Peygamber Efendimiz ve melek tasvir edilmez: Efendimiz perdenin ardındaki ılık ışık,
// Azrail eşikte bekleyen ışıktır. Hz. Fâtıma yüzü peçeli ve nur hâleli çizilir. Kimse dudak oynatmaz.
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
const ZMN = 1560;
// Hz. Fâtıma: eller önde birleşik, sakin duruş
function fatimaP(x, t, don = 0.3, faz = 0.3) {
  const p = kisi(x, ZMN, 88, t, faz);
  Object.assign(p, { goz: { tip: 'acik', bak: [0.8 * Math.sign(don), 0] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.1 }, don, elA: [-0.3, 2.45], elB: [0.3, 2.45] });
  p.onKol = pece(p);
  return p;
}
const fciz = (ctx, p, t) => kciz(ctx, 'fatima', p, t);
// panel içi yarım boy insan (R 55, bel altı panelde kırpılır)
function panelKisi(ad, x, t, faz, ifade) {
  const c = KARAKTER[ad].cocuk || 1;
  const p = kisi(x, 330, 55, t, faz, c);
  Object.assign(p, { goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.4 } }, ifade || {});
  return p;
}
function panelKirp(c, w, h, fn) { c.save(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 30); c.clip(); fn(); c.restore(); }

// ---------------------------------------------------------------- çekimler
// kesmeler: 4.85 9.6 15.65 21.1 24.05 30.0 39.0 44.9 55.2 63.9 73.95 84.05 88.4 · süre 96.0 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — gece Medine, kapı çalınır
  cekim(0, 4.85, KD(540, 1230, 1060, 0.86, 0.35), function (ctx, t) { medineGece(ctx, t, 0, 0); },
    function (ctx, t) {
      kart(ctx, 540, 250, 820, 130, '#3a4a7a', 'KAPIDAKİ ZİYARETÇİ', null, belir(t, 0.15), -2);
      const [x, y] = ekrana(this.k, [540, 1280]); tikHalka(ctx, x, y, t, 3.6, 1);
    }),
  // S2 — oda: perdenin ardında ışık (Efendimiz yatakta); Hz. Fâtıma "Yâ Fâtıma, bak o kim" ile kapıya yönelir
  cekim(4.85, 9.6, KD(600, 1050, 1000, 0.95, 0.04), function (ctx, t) {
    odaIc(ctx, t, 0);
    const yur = aralik(t, 8.3, 9.6);
    const p = fatimaP(kar(470, 200, yur), t, t < 5.6 ? 0.3 : -0.3);
    if (t > 5.0 && t < 5.6) { p.basEgim = 6; }
    if (yur > 0) yuru(p, t, 0.8, 0.5), p.elA = [-0.3, 2.45], p.elB = [0.3, 2.45];
    fciz(ctx, p, t);
  }),
  // S3 — kapı içeriden, altından ışık: "Kim o?" "Men ente?" "Ene zâirun — Ben ziyaretçiyim"
  cekim(9.6, 15.65, KD(540, 1150, 1000, 0.95, 0.04), function (ctx, t) {
    kapiIc(ctx, t, 0, 1, 0);
    const p = fatimaP(220, t, 0.3);
    kolProgrami(p, t, [[10.6, 13.3, null, [1.45, 0.9], null, 30, null, 'acik']]);
    if (t > 13.3) { p.basEgim = -5; p.kas = { yuk: 0.5, kiz: 0 }; }
    fciz(ctx, p, t);
  }, function (ctx, t) {
    rozet(ctx, 540, 400, 'KİM O?', '#5a5478', belir(t, 10.95) * solma(t, 13.9, 14.4), -3, 1.0);
    kart(ctx, 540, 400, 560, 130, '#3a4a7a', 'ZİYARETÇİ', null, belir(t, 14.6), -2);
  }),
  // S4 — oda: Hz. Fâtıma perdenin önünde: "Yâ Resûlallah, bir ziyaretçi var, kabul eder misin?" "Efendimiz yatakta."
  cekim(15.65, 21.1, KD(700, 1020, 980, 1.0, 0.04), function (ctx, t) {
    odaIc(ctx, t, 0);
    const yur = aralik(t, 15.7, 17.2);
    const p = fatimaP(kar(250, 470, yumusak(yur)), t, 0.3);
    if (yur > 0 && yur < 1) yuru(p, t, 0.8, 0.5), p.elA = [-0.3, 2.45], p.elB = [0.3, 2.45];
    if (t > 17.2) { p.basY = 0.03; p.basEgim = 5; }
    fciz(ctx, p, t);
  }),
  // S5 — kapı: "Kızım, o gelen ziyaretçi değil." (Hz. Fâtıma dinler)
  cekim(21.1, 24.05, KD(540, 1170, 1000, 1.02, 0.04), function (ctx, t) {
    kapiIc(ctx, t, 0, 1, 0);
    const p = fatimaP(220, t, 0.3); p.kas = { yuk: 0.6, kiz: 0 }; p.basEgim = -4;
    kolProgrami(p, t, [[21.8, 24.05, [-0.1, 1.2], null, 0, null, 'acik']]);
    fciz(ctx, p, t);
  }, function (ctx, t) { rozet(ctx, 540, 400, 'ZİYARETÇİ DEĞİL', '#7a4a4a', belir(t, 22.6), -3, 0.95); }),
  // S6 — üç panel: dostu dosttan ayıran · çocukları yetim koyan · hanımları dul koyan (biri yavaşça solar)
  cekim(24.05, 30.0, KD(540, 960, 960, 1.0, 0.02), function (ctx, t) {
    panelZemin(ctx, t);
    const W2 = 760, H2 = 300;
    sembolPanel(ctx, 540, 330, W2, H2, belir(t, 24.2), c => panelKirp(c, W2, H2, () => {
      const g = t > 25.7;
      kciz(c, 'dost1', panelKisi('dost1', -150, t, 0.2, { don: 0.25, goz: g ? { tip: 'yari', bak: [0.6, 0.3] } : { tip: 'mutlu' }, agiz: { acik: 0, gulum: g ? -0.1 : 0.8 } }), t);
      solukCiz(c, solma(t, 25.2, 26.1), o => kciz(o, 'dost2', panelKisi('dost2', 150, t, 0.7, { don: -0.25, goz: { tip: 'mutlu' }, agiz: { acik: 0, gulum: 0.8 } }), t));
    }));
    sembolPanel(ctx, 540, 690, W2, H2, belir(t, 26.35), c => panelKirp(c, W2, H2, () => {
      solukCiz(c, solma(t, 27.1, 27.9), o => kciz(o, 'baba', panelKisi('baba', -130, t, 0.4, { don: 0.25, goz: { tip: 'acik', bak: [0.6, 0.4] }, agiz: { acik: 0, gulum: 0.6 } }), t));
      const g = t > 27.6;
      kciz(c, 'cocuk', panelKisi('cocuk', 140, t, 0.1, { don: -0.25, goz: g ? { tip: 'yari', bak: [-0.5, 0.5] } : { tip: 'acik', bak: [-0.6, -0.5] }, kas: { yuk: g ? 0.6 : 0.3, kiz: 0 }, agiz: { acik: 0, gulum: g ? -0.3 : 0.6 } }), t);
    }));
    sembolPanel(ctx, 540, 1050, W2, H2, belir(t, 28.1), c => panelKirp(c, W2, H2, () => {
      solukCiz(c, solma(t, 28.8, 29.6), o => kciz(o, 'esE', panelKisi('esE', -150, t, 0.6, { don: 0.25, goz: { tip: 'mutlu' }, agiz: { acik: 0, gulum: 0.7 } }), t));
      const g = t > 29.3;
      kciz(c, 'esK', panelKisi('esK', 150, t, 0.3, { don: -0.25, goz: g ? { tip: 'yari', bak: [-0.4, 0.5] } : { tip: 'mutlu' }, kas: { yuk: g ? 0.6 : 0.3, kiz: 0 }, agiz: { acik: 0, gulum: g ? -0.3 : 0.7 } }), t);
    }));
  }),
  // S7 — Hz. Fâtıma kapıyı açar: kimse yok; "Melek ya, gelen ölüm meleği…" — boşlukta yumuşak ışık
  cekim(30.0, 39.0, KD(540, 1150, 1000, 0.95, 0.05), function (ctx, t) {
    kapiIc(ctx, t, gecis(t, 31.9, 33.1), 1, gecis(t, 36.4, 37.9));
    const p = fatimaP(220, t, 0.3); p.goz = { tip: 'acik', bak: [0.9, 0] };
    kolProgrami(p, t, [[31.4, 33.4, null, [1.5, 1.0], null, 40, null, 'acik']]);
    if (t > 34.4) { p.kas = { yuk: 0.6, kiz: 0 }; }
    if (t > 36.6) { p.basEgim = -4; }
    fciz(ctx, p, t);
  }),
  // S8 — eşikte ışık: "Kapıyı açtım, bir ses duydum."
  cekim(39.0, 44.9, KD(540, 1150, 1000, 1.12, 0.06), function (ctx, t) {
    kapiIc(ctx, t, 1, 0, 1);
    const p = fatimaP(240, t, 0.3); p.goz = { tip: 'acik', bak: [0.9, 0] }; p.kas = { yuk: 0.5, kiz: 0 };
    kolProgrami(p, t, [[39.9, 44.9, null, [0.15, 1.15], null, 0, null, 'acik']]);
    fciz(ctx, p, t);
  }, function (ctx, t) { const [x, y] = ekrana(this.k, [540, 1130]); sesDalga(ctx, x, y, t, 39.9, 1.8, 1); }),
  // S9 — oda, kapıdan gelen ışık şeridi; Hz. Fâtıma perdenin yanında: selâmlar
  cekim(44.9, 55.2, KD(560, 1050, 1000, 0.95, 0.05), function (ctx, t) {
    odaIc(ctx, t, 0.5 + 0.5 * gecis(t, 44.9, 46.0));
    const p = fatimaP(450, t, 0.3); p.basY = 0.02;
    if (t > 48.7) { p.goz = { tip: 'acik', bak: [0.8, -0.2] }; }
    fciz(ctx, p, t);
  }, function (ctx, t) { rozet(ctx, 540, 380, 'SELÂM', '#3a7a5a', belir(t, 45.6), -3, 1.0); }),
  // S10 — eşikte ışık: "Beni ziyarete mi geldin, görevli mi geldin?"
  cekim(55.2, 63.9, KD(540, 1100, 1000, 1.0, 0.04), function (ctx, t) {
    kapiIc(ctx, t, 1, 0, 0.9 + 0.1 * Math.sin(t * 0.9));
    const p = fatimaP(200, t, 0.3); p.goz = { tip: 'acik', bak: [0.9, 0] };
    fciz(ctx, p, t);
  }, function (ctx, t) {
    rozet(ctx, 330, 400, 'ZİYARET Mİ?', '#3a6a9a', belir(t, 60.2), -4, 0.85);
    rozet(ctx, 790, 540, 'GÖREV Mİ?', '#7a5a4a', belir(t, 61.3), 3, 0.85);
  }),
  // S11 — ay ışığında ağaç, yavaşça dökülen yapraklar: "kime gittiysem ruhunu aldım götürdüm"
  cekim(63.9, 73.95, KD(540, 1050, 1000, 0.95, 0.05), function (ctx, t) { tepeAgac(ctx, t); }),
  // S12 — ışık eşikte bekler, içeri girmez: "izin verirse… izin vermezse geri dön… Seni bekliyorum."
  cekim(73.95, 84.05, KD(540, 1230, 1000, 1.06, 0.05), function (ctx, t) {
    kapiIc(ctx, t, 1, 0, 0.85 + 0.15 * Math.sin(t * 0.8));
    const p = fatimaP(220, t, 0.3); p.goz = { tip: 'acik', bak: [0.9, 0] }; p.kas = { yuk: 0.5, kiz: 0 };
    kolProgrami(p, t, [[80.5, 84.05, [-0.1, 1.2], null, 0, null, 'acik']]);
    fciz(ctx, p, t);
  }, function (ctx, t) { rozet(ctx, 540, 380, 'İZİN', '#3a7a5a', belir(t, 77.0), -3, 1.05); }),
  // S13 — evin dışı, açık kapıdan ışık: "ölüm meleği gelmiş, ondan destur istiyor"
  cekim(84.05, 88.4, KD(540, 1150, 1000, 0.95, 0.05), function (ctx, t) { evKapisi(ctx, t, 1, 1); }),
  // S14 — şafakta Medine ve yeşil kubbe; bugünün ümmeti (bir aile) bakar, "Allah âhirette göstersin" ile dua eder
  cekim(88.4, 96.0, KD(540, 1150, 1000, 0.9, 0.06), function (ctx, t) {
    medineGece(ctx, t, kar(0.25, 1, gecis(t, 88.4, 93.5)), 1);
    const dua = [[94.0, 96.0, [-1.05, 1.05], [1.05, 1.05], -20, 20, 'acik', 'acik']];
    const bak = [-0.7, -0.4];
    const b = kisi(700, 1600, 80, t, 0.2); Object.assign(b, { don: -0.3, goz: { tip: 'acik', bak }, kas: { yuk: 0.35, kiz: 0 }, agiz: { acik: 0, gulum: 0.4 } });
    const a = kisi(880, 1600, 80, t, 0.7); Object.assign(a, { don: -0.3, goz: { tip: 'acik', bak }, kas: { yuk: 0.35, kiz: 0 }, agiz: { acik: 0, gulum: 0.4 } });
    const c = kisi(1020, 1600, 80, t, 0.4, 0.62); Object.assign(c, { don: -0.3, goz: { tip: 'acik', bak: [-0.7, -0.7] }, kas: { yuk: 0.35, kiz: 0 }, agiz: { acik: 0, gulum: 0.5 } });
    for (const p of [b, a, c]) kolProgrami(p, t, dua);
    kciz(ctx, 'uBaba', b, t); kciz(ctx, 'uAnne', a, t); kciz(ctx, 'uCocuk', c, t);
  }),
];

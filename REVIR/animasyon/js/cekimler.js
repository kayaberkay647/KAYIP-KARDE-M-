// REVİR — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı. Emin ve doktor yalnız kendi alıntılarında konuşur; anlatım dış sestir (ağızlar kapalı).
const EMIN_SATIR = [[11.78, 14.54], [14.76, 16.48], [31.28, 35.2], [41.48, 42.98], [44.76, 46.24], [47.18, 48.24], [66.82, 67.14],
  [81.44, 84.1], [90.84, 91.96], [117.5, 119.2], [120.9, 121.48], [121.86, 126.62]];
const DOKTOR_SATIR = [[11.1, 11.68], [17.82, 21.42], [22.34, 23.26], [28.6, 31.12], [43.06, 44.58], [60.28, 60.88], [62.14, 65.84],
  [67.14, 67.98], [68.52, 74.44], [78.62, 79.68], [89.26, 90.5], [92.26, 93.98], [95.12, 96.24], [108.48, 110.08], [115.64, 117.22]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);
const kapaliAgiz = (g = 0.2) => ({ acik: 0, gulum: g });

function eminPoz(t, x, zemin = BKL.zemin, yon = -1) {
  const i = kareNo(t), p = kisi(x, zemin, 94, t, 0.6);
  const k = konusuyor(t, EMIN_SATIR);
  Object.assign(p, { don: 0.3 * yon, basEgim: k ? YUZ.egim[i] : 1, goz: { tip: 'acik', bak: [0.8 * yon, 0] }, kas: { yuk: 0.3, kiz: 0 },
    agiz: satirAgiz(t, EMIN_SATIR, kapaliAgiz(0.2)), kirp: YUZ.kirp[i] === '1', elA: [-0.4, 1.95], elTipA: 'yumruk', elB: [0.4, 2.0], elTipB: 'yumruk' });
  return p;
}
function doktorPoz(t, x, zemin, oturuyor, yon = 1) {
  const i = kareNo(t), p = kisi(x, zemin, 98, t, 2.1);
  if (oturuyor) { p.y = oturuyor - 3.3 * p.R; p.bacak = { oturma: true }; }
  const k = konusuyor(t, DOKTOR_SATIR);
  Object.assign(p, { don: 0.25 * yon, basEgim: k ? YUZ.egim[i] : 2, goz: { tip: 'yari', bak: [0.8 * yon, 0] }, kas: { yuk: 0.1, kiz: 0 },
    agiz: satirAgiz(t, DOKTOR_SATIR, kapaliAgiz(0.15)), kirp: YUZ.kirp[i] === '1' });
  if (oturuyor) { p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; } else { p.elA = [-0.4, 1.95]; p.elTipA = 'yumruk'; p.elB = [0.4, 2.0]; p.elTipB = 'yumruk'; }
  return p;
}
function askerPoz(t, x, faz, oturak) {
  const i = kareNo(t), p = kisi(x, BKL.zemin, 90, t, faz);
  if (oturak) { p.y = oturak - 3.3 * p.R; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; }
  Object.assign(p, { goz: { tip: 'bezgin', bak: [0.3, 0.2] }, agiz: kapaliAgiz(-0.1), kirp: YUZ.kirp[(i + Math.round(faz * 10)) % YUZ.kirp.length] === '1' });
  return p;
}
const kizgin = p => { p.goz = { tip: 'acik', bak: p.goz.bak }; p.kas = { yuk: -0.4, kiz: 1 }; };
const praying = p => { p.elA = [-0.12, 1.0]; p.elB = [0.12, 1.0]; p.elTipA = 'acik'; p.elTipB = 'acik'; p.elAciA = derece(80); p.elAciB = derece(-80); };
const gosterir = (p, t, a, b) => kolProgrami(p, t, [[a, b, null, [2.05, 1.25], null, 75, null, 'isaret']]);

// ---------------------------------------------------------------- çekim kalıbı
function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz(ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
// bekleme salonu: soba, kanepede sivil doktor + iki asker, Emin sağda ayakta
function salon(ctx, t, ayar, gizle = {}) {
  bekleme(ctx, t); soba(ctx, 90, t); kanepeArka(ctx, 220, 780);
  const d = doktorPoz(t, 340, 0, BKL.oturak, 1), a1 = askerPoz(t, 640, 0.7, BKL.oturak), a2 = null, e = eminPoz(t, 960);
  d.goz.bak = [0.9, 0]; a1.goz.bak = [0.6, 0];
  if (ayar) ayar({ d, a1, a2, e }, t);
  kanepeOn(ctx, 220, 780);
  if (!gizle.d && !d.ayakta) insanCiz(ctx, KARAKTER.doktorSivil, d, t);
  insanCiz(ctx, KARAKTER.asker1, a1, t);
  sehpa(ctx, 490, 240);
  if (!gizle.d && d.ayakta) insanCiz(ctx, KARAKTER.doktorSivil, d, t);
  if (!gizle.e) insanCiz(ctx, KARAKTER.emin, e, t);
  return { d, a1, a2, e };
}
// muayene odası: doktor masada (oturur) ya da önünde (ayakta); Emin sağda
function oda(ctx, t, ayar, oturuyor = false, paravanVar = false) {
  muayene(ctx, t);
  const d = doktorPoz(t, oturuyor ? 290 : 360, MYN.zemin, oturuyor ? MYN.oturak : 0, 1), e = eminPoz(t, 800, MYN.zemin);
  KARAKTER._dok = KARAKTER.doktor;
  if (ayar) ayar({ d, e }, t);
  if (oturuyor) { insanCiz(ctx, KARAKTER.doktor, d, t); masa(ctx, 40, 560); }
  else { masa(ctx, -300, 160); insanCiz(ctx, KARAKTER.doktor, d, t); }
  insanCiz(ctx, KARAKTER.emin, e, t);
  if (paravanVar) paravan(ctx, 800, 460, 1120);
  return { d, e };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.7 8.0 11.05 16.6 23.3 28.58 35.2 41.48 44.7 49.6 55.8 59.3 66.0 74.5 78.5 85.2 89.2 94.2 98.6 108.4 114.2 119.6 · süre 127.0
const CEKIMLER = [
  // S1 — koğuş: Emin rahatsızlanır; başlık
  cekim(0, 3.7, KD(420, 1150, 1020, 1.08, 0.04), (ctx, t) => {
    kogus(ctx, t);
    const e = kisi(330, 0, 94, t, 0.6); e.y = 1250 - 3.3 * e.R; e.bacak = { oturma: true };
    Object.assign(e, { goz: { tip: 'yari', bak: [0.3, 0.3] }, kas: { yuk: 0.8, kiz: 0 }, agiz: kapaliAgiz(-0.4), elA: [-0.3, 2.3], elB: [0.3, 2.3], elTipA: 'acik', elTipB: 'acik', basEgim: 4 });
    insanCiz(ctx, KARAKTER.emin, e, t);
    ctx.beginPath(); ctx.roundRect(-60, 1290, 740, 60, 14); boya(ctx, '#9aa0aa', KONTUR, 6);
    damla(ctx, 420, 880, 22, '#8fd3f4', belir(t, 1.3));
  }, function (ctx, t) { kart(ctx, 540, 230, 460, 150, '#5e6e3e', 'REVİR', null, belir(t, 0.1), -2); rozet(ctx, 760, 420, 'RAHATSIZ', '#d9534f', belir(t, 1.4), 4, 0.8); }),
  // S2 — revir: askerler bekliyor, doktor yok
  cekim(3.7, 8.0, KD(620, 1150, 1000, 0.95, 0.03), (ctx, t) => salon(ctx, t, ({ e }) => { e.x = kar(1300, 960, gecis(t, 3.7, 4.6)); if (t < 4.6) yuru(e, t, 1.1, 1); }),
    function (ctx, t) { rozet(ctx, 600, 420, 'DOKTOR YOK', '#d9534f', belir(t, 5.8), -3, 0.9); }),
  // S3 — sobanın başında salaş oturanlar: "Ben bunları asker zannediyorum"
  cekim(8.0, 11.05, KD(460, 1100, 960, 1.2, 0.04), (ctx, t) => salon(ctx, t, ({ d }) => { d.goz = { tip: 'yari', bak: [0.5, 0.2] }; d.agiz = kapaliAgiz(0.35); d.elB = [0.9, 2.2]; d.basEgim = 6; }),
    function (ctx, t) { dusunceBulutu(ctx, 820, 380, 300, 220, [900, 640], belir(t, 9.9), c => yaziKonturlu(c, 'ASKER?', 0, -6, 60, KONTUR, 0)); }),
  // S4 — "Neye geldin?" / "Revire geldim, rahatsızlığım var. Doktor nerede?"
  cekim(11.05, 16.6, KD(640, 1150, 1000, 1.0, 0.03), (ctx, t) => salon(ctx, t, ({ e }) => {
    kolProgrami(e, t, [[11.9, 14.5, [-1.6, 0.4], null, -20, null, 'acik'], [14.8, 16.5, [-1.95, 1.0], null, -45, null, 'acik']]);
  })),
  // S5 — sivil doktor: "Hep böyle yapıyor, milleti buraya dikiyor. Biz de sabahtan beri bekliyoruz."
  cekim(16.6, 23.3, KD(400, 1050, 960, 1.4, 0.04), (ctx, t) => salon(ctx, t, ({ d }) => {
    d.goz = { tip: 'yari', bak: [0.9, 0] }; d.agiz.gulum = 0.4;
    kolProgrami(d, t, [[17.9, 21.4, null, [1.6, 0.6], null, 30, null, 'acik'], [22.3, 23.3, [-1.6, 0.5], [1.6, 0.5], -30, 30, 'acik', 'acik']]);
  })),
  // S6 — o küfür etti, öbürü küfür etti; Emin gaza gelir
  cekim(23.3, 28.58, KD(640, 1150, 1000, 1.0, 0.03), (ctx, t) => salon(ctx, t, ({ a1, d, e }) => {
    for (const a of [a1, d]) { kizgin(a); a.goz.bak = [0.4, 0]; } if (t > 26.8) kizgin(e);
  }), function (ctx, t) {
    const [x1, y1] = ekrana(this.k, kafaDunya(this.o.a1, 0, -1.6)), [x2, y2] = ekrana(this.k, kafaDunya(this.o.d, 0, -1.6));
    ctx.save(); ctx.translate(x1, y1); ctx.scale(belir(t, 24.0), belir(t, 24.0)); hamLaf(ctx, 120); ctx.restore();
    ctx.save(); ctx.translate(x2, y2); ctx.scale(belir(t, 24.7), belir(t, 24.7)); hamLaf(ctx, 120); ctx.restore();
    rozet(ctx, 820, 420, 'GAZA GELDİM', '#e0a030', belir(t, 27.0), 4, 0.8);
  }),
  // S7 — doktor kışkırtır: "Ne yaparsın kardeş onu?" / Emin: "Çatıdan ters asarım!"
  cekim(28.58, 35.2, KD(640, 1100, 980, 1.05, 0.03), (ctx, t) => salon(ctx, t, ({ d, e }) => {
    d.goz = { tip: 'yari', bak: [0.9, 0] }; d.agiz.gulum = 0.5;
    kizgin(e); kolProgrami(e, t, [[31.3, 35.2, [-1.95, 0.2], null, -60, null, 'isaret']]);
  }), function (ctx, t) { rozet(ctx, 700, 400, 'TERS ASARIM!', '#d9534f', belir(t, 32.2), -4, 0.95); }),
  // S8 — Emin coşar, gözleri döner; doktor sakin dinler
  cekim(35.2, 41.48, KD(820, 1050, 980, 1.3, 0.04), (ctx, t) => salon(ctx, t, ({ e }) => {
    kizgin(e); e.goz = { tip: 'genis', bak: [-0.8, 0] };
    kolProgrami(e, t, [[35.5, 38.0, [-1.6, 0.2], [1.6, 0.2], -30, 30, 'yumruk', 'yumruk'], [38.3, 41.4, [-1.95, 0.6], null, -60, null, 'isaret']]);
  }), function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.o.e, 0, -1.9));
    firtinaBulutu(ctx, x, y, 0.9, t, belir(t, 36.9));
  }),
  // S9 — Emin: "Bu ***nin geleceği yok!" / sivil doktor kalkar: "Ben gideyim, yarın gelirim."
  cekim(41.48, 44.7, KD(640, 1150, 1000, 1.0, 0.03), (ctx, t) => salon(ctx, t, ({ d, e }) => {
    kizgin(e); kolProgrami(e, t, [[41.5, 43.0, [-1.95, 0.6], null, -60, null, 'isaret']]);
    const k = gecis(t, 43.0, 43.6);
    if (k > 0) { d.ayakta = true; d.y = kar(d.y, BKL.zemin - 5.89 * d.R, k); if (k > 0.5) d.bacak = { A: [-0.5, 5.55], B: [0.5, 5.55] }; d.goz = { tip: 'yari', bak: [0.9, 0] }; }
  })),
  // S10 — "İyi tamam kardeş, sen git." Doktor çıkar; "Zaten *** biri." Söve söve gider
  cekim(44.7, 49.6, KD(640, 1150, 1000, 1.0, 0.03), (ctx, t) => salon(ctx, t, ({ d, e }) => {
    d.ayakta = true; d.y = BKL.zemin - 5.89 * d.R; d.bacak = { A: [-0.5, 5.55], B: [0.5, 5.55] };
    const g = gecis(t, 45.0, 47.0); d.x = kar(340, -300, g); if (g > 0 && g < 1) yuru(d, t, 1.1, 1);
    d.don = -0.4; d.goz = { tip: 'yari', bak: [-0.8, 0] };
    kizgin(e); e.goz.bak = [-0.8, 0];
    kolProgrami(e, t, [[44.8, 46.2, [-1.6, 0.4], null, -20, null, 'acik'], [47.2, 48.3, [-1.95, 0.6], null, -60, null, 'isaret']]);
  })),
  // S11 — iki gün sonra: askerler sırayla girer; Emin kapıyı vurur
  cekim(49.6, 55.8, KD(620, 1150, 1000, 1.0, 0.03), (ctx, t) => {
    bekleme(ctx, t, true);
    const a1 = askerPoz(t, 200, 0.7), a2 = askerPoz(t, 430, 1.9), e = eminPoz(t, kar(640, 780, gecis(t, 52.5, 53.2)), BKL.zemin, 1);
    a1.don = 0.3; a2.don = 0.3; a1.goz.bak = [0.8, 0]; a2.goz.bak = [0.8, 0];
    if (t > 52.5 && t < 53.2) yuru(e, t, 1.1, 1);
    kolProgrami(e, t, [[53.3, 54.6, null, [1.9, 0.6], null, 40, null, 'yumruk']]);
    insanCiz(ctx, KARAKTER.asker1, a1, t); insanCiz(ctx, KARAKTER.asker2, a2, t); insanCiz(ctx, KARAKTER.emin, e, t);
  }, function (ctx, t) {
    kart(ctx, 540, 260, 560, 150, '#5e6e3e', '2 GÜN SONRA', null, belir(t, 49.8) * (1 - gecis(t, 52.6, 53.0)), -2);
    rozet(ctx, 560, 470, 'TAK TAK', '#c49a6a', zarfAc(t, 53.4, 54.8, 0.2, 0.3), 4, 0.85);
  }),
  // S12 — muayene odası: masada oturan doktor… "İstediğim adam!"
  cekim(55.8, 59.3, KD(560, 1150, 1000, 1.0, 0.03), (ctx, t) => oda(ctx, t, ({ d, e }) => {
    d.goz = { tip: 'yari', bak: [0.9, 0] }; d.agiz = kapaliAgiz(0.6);
    if (t > 56.9) { korku(e, t, [-0.8, 0]); e.elA = [-0.45, -0.2]; e.elTipA = 'acik'; }
  }, true), function (ctx, t) { rozet(ctx, 600, 420, 'İSTEDİĞİM ADAM!', '#d9534f', belir(t, 57.0), -3, 0.9); }),
  // S13 — doktor: "Oo kardeşim! Nerede kaldın? İki gündür seni bekliyorum!"
  cekim(59.3, 66.0, KD(300, 1000, 960, 1.5, 0.04), (ctx, t) => oda(ctx, t, ({ d }) => {
    d.goz = { tip: 'yari', bak: [0.9, 0] }; d.agiz.gulum = 0.6;
    kolProgrami(d, t, [[60.2, 61.2, [-1.6, 0.4], [1.6, 0.4], -30, 30, 'acik', 'acik'], [62.1, 65.9, null, [1.9, 1.0], null, 70, null, 'isaret']]);
  }, true), function (ctx, t) { rozet(ctx, 540, 330, 'İKİ GÜNDÜR!', '#3e6fb0', belir(t, 63.8), 3, 0.85); }),
  // S14 — Emin: "Komutan…" / "Bırak lan komutanımı! Geç şuraya! Ne yapıyordun bana?"
  cekim(66.0, 74.5, KD(580, 1150, 1000, 1.0, 0.03), (ctx, t) => oda(ctx, t, ({ d, e }) => {
    kizgin(d); d.goz.bak = [0.9, 0]; gosterir(d, t, 67.2, 74.5);
    e.goz = { tip: 'genis', bak: [-0.8, 0] }; e.kas = { yuk: 1, kiz: 0 }; praying(e); if (t < 66.8) { e.elA = [-0.4, 1.95]; e.elB = [0.4, 2.0]; e.elTipA = e.elTipB = 'yumruk'; }
  }), function (ctx, t) { rozet(ctx, 540, 380, 'GEÇ ŞURAYA!', '#d9534f', belir(t, 68.6), -4, 0.9); }),
  // S15 — eldiven takar, parmaklarını kremler
  cekim(74.5, 78.5, KD(360, 980, 960, 1.55, 0.04), (ctx, t) => oda(ctx, t, ({ d }) => {
    d.goz = { tip: 'yari', bak: [0.3, 0.5] }; d.agiz = kapaliAgiz(0.5);
    d.elA = [-0.55, 0.9]; d.elB = [0.55, 0.9]; d.elTipA = 'acik'; d.elTipB = 'acik';
    d.esyaA = eldiven; if (t > 76.3) d.esyaB = kremTup; else d.esyaB = eldiven;
  }), function (ctx, t) { rozet(ctx, 600, 330, 'ELDİVEN + KREM', '#5ab0d8', belir(t, 76.8), 3, 0.85); }),
  // S16 — "İndir lan pantolonunu!" / "Komutanım, abi ne olursun yapma!"
  cekim(78.5, 85.2, KD(580, 1150, 1000, 1.02, 0.03), (ctx, t) => oda(ctx, t, ({ d, e }) => {
    kizgin(d); d.goz.bak = [0.9, 0]; d.esyaA = eldiven; d.esyaB = eldiven; gosterir(d, t, 78.6, 80.2);
    e.goz = { tip: 'genis', bak: [-0.8, 0] }; e.kas = { yuk: 1, kiz: 0 }; if (t > 81.3) praying(e);
  }), function (ctx, t) {
    rozet(ctx, 330, 400, 'İNDİR!', '#d9534f', belir(t, 79.2), -4, 1.0);
    const [x, y] = ekrana(this.k, kafaDunya(this.o.e, 0.9, -0.6)); damla(ctx, x, y, 24, '#8fd3f4', belir(t, 82.0));
  }),
  // S17 — "Millete bunu nasıl anlatır?" "Abi bu bağırıyor…" (Emin yakın, terli)
  cekim(85.2, 89.2, KD(800, 980, 960, 1.6, 0.04), (ctx, t) => oda(ctx, t, ({ e }) => {
    e.goz = { tip: 'bezgin', bak: [-0.6, 0] }; e.kas = { yuk: 1, kiz: 0 }; e.agiz = kapaliAgiz(-0.5); praying(e);
  }), function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o.e, 0.9, -0.6)); damla(ctx, x, y, 30, '#8fd3f4', 1); }),
  // S18 — "İndir lan diyorum sana!" / "Abi ne olursun…" / "Bırak lan abiyi! Geç esas duruşa!"
  cekim(89.2, 94.2, KD(580, 1150, 1000, 1.02, 0.03), (ctx, t) => oda(ctx, t, ({ d, e }) => {
    kizgin(d); d.goz.bak = [0.9, 0]; d.esyaA = eldiven; d.esyaB = eldiven; gosterir(d, t, 89.3, 94.2);
    e.goz = { tip: 'genis', bak: [-0.8, 0] }; e.kas = { yuk: 1, kiz: 0 }; praying(e);
  }), function (ctx, t) { rozet(ctx, 540, 380, 'ESAS DURUŞ!', '#5e6e3e', belir(t, 93.2), 3, 0.9); }),
  // S19 — esas duruş; "Çabuk çöz palaskayı!" → paravanın arkasında
  cekim(94.2, 98.6, KD(600, 1150, 1000, 1.02, 0.03), (ctx, t) => oda(ctx, t, ({ d, e }) => {
    kizgin(d); d.goz.bak = [0.9, 0]; d.esyaA = eldiven; d.esyaB = eldiven; gosterir(d, t, 95.1, 96.3);
    e.goz = { tip: 'acik', bak: [0, 0] }; e.kas = { yuk: 0.8, kiz: 0 }; e.basEgim = 0;
    e.elA = [-0.75, 3.0]; e.elB = [0.75, 3.0];
    if (t > 96.5) { e.elA = [-0.3, 2.9]; e.elB = [0.3, 2.9]; e.goz.bak = [0, 0.6]; }
  }, false, true)),
  // S20 — "Yapsın, ne olacak, ikimiziz." … "Kabullendim artık."
  cekim(98.6, 108.4, KD(780, 1000, 960, 1.4, 0.04), (ctx, t) => oda(ctx, t, ({ e }) => {
    e.goz = { tip: t > 105.5 ? 'kapali' : 'yari', bak: [0, 0.3] }; e.kas = { yuk: 0.7, kiz: 0 }; e.agiz = kapaliAgiz(-0.2); e.basEgim = 3;
    e.elA = [-0.3, 2.9]; e.elB = [0.3, 2.9];
  }, false, true), function (ctx, t) {
    dusunceBulutu(ctx, 540, 360, 520, 280, [690, 600], belir(t, 99.0) * (1 - gecis(t, 102.6, 103.0)), c => { yaziKonturlu(c, 'Yapsın…', 0, -36, 56, KONTUR, 0); yaziKonturlu(c, 'ikimiziz.', 0, 36, 56, KONTUR, 0); });
    rozet(ctx, 540, 380, 'KİMSEYE ANLATMAYIN!', '#5e6e3e', belir(t, 103.2) * (1 - gecis(t, 105.2, 105.5)), -3, 0.8);
    rozet(ctx, 540, 380, 'KABULLENDİM', '#8a8e98', belir(t, 106.9), 3, 0.85);
  }),
  // S21 — "Tamam lan, kaldır!" Eldivenleri çıkarır; "Ohohoho!"
  cekim(108.4, 114.2, KD(600, 1150, 1000, 1.02, 0.03), (ctx, t) => oda(ctx, t, ({ d, e }) => {
    d.goz = { tip: 'yari', bak: [0.9, 0] }; d.agiz.gulum = 0.6; if (t < 110.5) { d.esyaA = eldiven; d.esyaB = eldiven; }
    kolProgrami(d, t, [[108.5, 110.1, [-1.6, 0.4], [1.6, 0.4], -30, 30, 'acik', 'acik']]);
    e.elA = [-0.3, 2.9]; e.elB = [0.3, 2.9];
    if (t > 112.2) { e.goz = { tip: 'mutlu' }; e.agiz = { acik: 0.2, sekil: 'O', gulum: 0.6 }; e.kas = { yuk: 0.8, kiz: 0 }; }
  }, false, t < 111.0), function (ctx, t) { rozet(ctx, 760, 400, 'OHOHOHO!', '#5a9a4a', belir(t, 112.4), -4, 0.95); }),
  // S22 — "Bir daha tanımadığın adamlara küfür edecek misin?" / "Namussuzum edersem, komutanım!"
  cekim(114.2, 119.6, KD(580, 1150, 1000, 1.02, 0.03), (ctx, t) => oda(ctx, t, ({ d, e }) => {
    d.goz = { tip: 'acik', bak: [0.9, 0] }; d.kas = { yuk: 0.3, kiz: 0.5 }; gosterir(d, t, 115.6, 117.3);
    e.goz = { tip: 'acik', bak: [-0.8, 0] }; e.kas = { yuk: 0.9, kiz: 0 };
    if (t > 117.4) { e.elA = [-0.45, 1.9]; e.elTipA = 'acik'; }
  }), function (ctx, t) { rozet(ctx, 760, 400, 'TÖVBE!', '#3e6fb0', belir(t, 118.0), 4, 0.9); }),
  // S23 — "Komutanım, burası küçük yer, çabuk laf dağılır. Ne olursun, aramızda kalsın."
  cekim(119.6, 127.0, KD(700, 1050, 980, 1.3, 0.05), (ctx, t) => oda(ctx, t, ({ d, e }) => {
    d.goz = { tip: 'yari', bak: [0.9, 0] }; d.agiz.gulum = 0.5;
    e.goz = { tip: 'acik', bak: [-0.8, 0] }; e.kas = { yuk: 1, kiz: 0 }; if (t > 121.8) praying(e);
  }), function (ctx, t) { rozet(ctx, 760, 330, 'ARAMIZDA KALSIN!', '#5e6e3e', belir(t, 125.2), -3, 0.85); }),
];

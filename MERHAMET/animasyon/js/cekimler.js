// MERHAMET — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Konuşan kişi (baba) gösterilmez; Peygamber Efendimiz ve sahâbe tasvir edilmez. Anlatım dış ses; tüm ağızlar kapalı.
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
function cocukP(ad, x, t, faz, bak = [0, 0]) {
  const c = KARAKTER[ad].cocuk;
  const p = kisi(x, ZMN, 100, t, faz, c);
  Object.assign(p, { goz: { tip: 'acik', bak }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.5 } });
  return p;
}
function yetiskin(x, t, faz, bak = [0, 0]) {
  const p = kisi(x, ZMN, 100, t, faz);
  Object.assign(p, { goz: { tip: 'acik', bak }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 } });
  return p;
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 6.0 12.3 15.1 21.6 27.3 38.0 42.95 45.0 54.2 63.05 73.9 78.6 89.5 · süre 96.8 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — akşam, boş çocuk odası: "İki yaşında bir oğlum vefat etti…"
  cekim(0, 6.0, KD(540, 1100, 1000, 0.95, 0.05), function (ctx, t) { cocukOdasi(ctx, t, 0, 0); },
    function (ctx, t) { kart(ctx, 540, 250, 560, 150, '#6a7a9a', 'MERHAMET', null, belir(t, 0.15), -2); }),
  // S2 — ibrik, leğen ve beyaz bez: "aldım, koydum, güzelce yıkadım, seve seve öptüm, kokladım, kefenledim"
  cekim(6.0, 12.3, KD(540, 1050, 1000, 0.95, 0.04), function (ctx, t) { ibrikSahne(ctx, t, gecis(t, 6.2, 6.9) * solma(t, 9.3, 9.9)); },
    function (ctx, t) { const [x, y] = ekrana(this.k, [790, 1100]); kalpler(ctx, x, y, t, 10.2, 1); }),
  // S3 — cami avlusu, cenaze namazı (cemaat arkadan): "namazını kıldım. Hem de huzuru buldum."
  cekim(12.3, 15.1, KD(540, 1150, 1000, 0.95, 0.03), function (ctx, t) { musalla(ctx, t); },
    function (ctx, t) { rozet(ctx, 540, 330, 'HUZUR', '#3a7a5a', belir(t, 14.3), -3, 1.0); }),
  // S4 — akşam Medine, düşen ışıklı gözyaşı: "Hz. Peygamber'in gözünden yaşlar akmaya başlıyor"
  cekim(15.1, 21.6, KD(540, 1150, 1000, 0.92, 0.05), function (ctx, t) {
    medineAksam(ctx, t);
    const u = aralik(t, 19.6, 21.3); if (t > 19.5) isikliDamla(ctx, 540, kar(260, 980, yumusak(u)), 2.0, belir(t, 19.5) * solma(t, 21.2, 21.55));
  }),
  // S5 — hurma direkli sade mescid (boş): "Sahâbe şaşırıyor: Yâ Resûlallah, siz de mi ağlıyorsunuz?"
  cekim(21.6, 27.3, KD(540, 1100, 1000, 0.95, 0.04), function (ctx, t) { mescid(ctx, t, 0); }),
  // S6 — iki gözyaşı: rahmet (✓) / isyan (✗)
  cekim(27.3, 38.0, KD(540, 960, 960, 1.0, 0.02), function (ctx, t) {
    const g = ctx.createLinearGradient(0, -400, 0, 2200); g.addColorStop(0, '#e8e0d4'); g.addColorStop(1, '#d4c8b8'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3400);
    sembolPanel(ctx, 540, 560, 760, 340, belir(t, 29.0), c => {
      yaziKonturlu(c, 'RAHMET', -110, -110, 56, '#4aa06a', 6);
      isikliDamla(c, -200, 30, 1.2, 1); kalp(c, -40, 40, 70, 1, 0);
      tikIsareti(c, 230, 10, 70, belir(t, 35.6));
    });
    sembolPanel(ctx, 540, 1000, 760, 340, belir(t, 32.2), c => {
      yaziKonturlu(c, 'İSYAN', -110, -110, 56, '#8a5a5a', 6);
      isyanBulutu(c, -110, 10, 1.0, t);
      yasakIsareti(c, 230, 10, 70, belir(t, 34.0));
    });
  }, function (ctx, t) { rozet(ctx, 540, 250, 'AĞLAMAK İKİ KISIM', '#6a5a7a', belir(t, 27.6), -2, 0.9); }),
  // S7 — gece penceresi, camdan süzülen iki damla: "biz de tabii iki damla gözümüze yaş gelmiştir"
  cekim(38.0, 42.95, KD(540, 1000, 960, 0.95, 0.04), function (ctx, t) {
    pencereGece(ctx, t);
    camDamla(ctx, 420, 460, 1100, aralik(t, 39.7, 41.9), 1); camDamla(ctx, 690, 520, 1120, aralik(t, 40.3, 42.5), 1);
  }),
  // S8 — şafak: "Allah Resûlü bir müjde vermiş."
  cekim(42.95, 45.0, KD(540, 1000, 960, 0.95, 0.04), function (ctx, t) { safakGok(ctx, t); },
    function (ctx, t) { kart(ctx, 540, 620, 460, 150, '#3a8a5a', 'MÜJDE', null, belir(t, 43.9), -2); }),
  // S9 — mahşer meydanı: "insanlar susayacak: Su, su!"
  cekim(45.0, 54.2, KD(540, 1100, 1000, 0.95, 0.06), function (ctx, t) { mahser(ctx, t, 0); },
    function (ctx, t) {
      const s = belir(t, 53.3); if (s > 0.01) { ctx.save(); ctx.translate(540, 420); ctx.scale(s, s); damla(ctx, 0, 0, 70, '#9fd4ee', 1); ctx.restore(); }
    }),
  // S10 — havz: ışıklı havuzdan su kabıyla gelen çocuklar
  cekim(54.2, 63.05, KD(540, 1150, 1000, 0.95, 0.04), function (ctx, t) {
    havz(ctx, t, 1);
    for (const [ad, x0, x1, faz] of [['kiz', 120, 520, 0.6], ['oglan', 470, 880, 0.1]]) {
      const yur = aralik(t, 55.6, 62.6);
      const p = cocukP(ad, kar(x0, x1, yur), t, faz, [0.8, 0]); p.don = 0.3;
      if (yur > 0 && yur < 1) yuru(p, t, 1.0, 0.6);
      p.elB = [0.4, 1.9]; p.esyaB = bardakEl; p.elTipB = 'yumruk';
      kciz(ctx, ad, p, t);
    }
  }),
  // S11 — yabancılar "ben senin annenim, babanım" der; çocuk kokusundan tanır, nazikçe başını sallar
  cekim(63.05, 73.9, KD(540, 1150, 1000, 0.95, 0.04), function (ctx, t) {
    mahser(ctx, t, 1);
    const k = yetiskin(170, t, 0.3, [0.8, 0]); k.don = 0.3; k.kas = { yuk: 0.5, kiz: 0 };
    kolProgrami(k, t, [[63.4, 67.0, null, [0.35, 1.2], null, 0, null, 'acik']]);
    kciz(ctx, 'yabanciK', k, t);
    const e = yetiskin(430, t, 0.9, [0.8, 0]); e.don = 0.3; e.kas = { yuk: 0.5, kiz: 0 };
    kolProgrami(e, t, [[63.6, 67.2, null, [1.6, 1.7], null, 60, null, 'acik']]);
    kciz(ctx, 'yabanciE', e, t);
    const c = cocukP('oglan', 850, t, 0.2, [-0.8, 0]); c.don = -0.3; c.elB = [0.4, 1.9]; c.esyaB = bardakEl; c.elTipB = 'yumruk';
    if (t > 69.3 && t < 71.2) { c.goz = { tip: 'kapali' }; c.basY = -0.03; }
    if (t > 71.3) { const s = Math.sin((t - 71.3) * 2.6) * solma(t, 73.0, 73.7); c.don = -0.3 + 0.35 * s; c.basEgim = 4 * s; c.agiz = { acik: 0, gulum: 0.2 }; }
    kciz(ctx, 'oglan', c, t); return { c };
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.o.c, -0.75, -0.05)); kokuDalgasi(ctx, x, y, t, belir(t, 69.2) * solma(t, 71.3, 71.8));
    kart(ctx, 540, 330, 800, 130, '#c0607a', 'KOKUSUNDAN TANIRIZ', null, belir(t, 69.8), -2);
  }),
  // S12 — sabah, mescid: "sahâbe-i kirâm çok sevinmiş"
  cekim(73.9, 78.6, KD(540, 1100, 1000, 0.95, 0.05), function (ctx, t) { mescid(ctx, t, 1); },
    function (ctx, t) { rozet(ctx, 540, 300, 'SEVİNÇ', '#3a8a5a', belir(t, 77.9), -3, 1.0); }),
  // S13 — çocuk kendi anne babasına su getirir: "âhirette size faydası vardır… şefkate, merhamete ihtiyacımız var"
  cekim(78.6, 89.5, KD(560, 1150, 1000, 0.95, 0.05), function (ctx, t) {
    havz(ctx, t, 1);
    const a = yetiskin(290, t, 0.5, [0.8, 0]); a.don = 0.25;
    const b = yetiskin(510, t, 0.1, [0.8, 0]); b.don = 0.3;
    const yur = aralik(t, 78.8, 81.0);
    const c = cocukP('oglan', kar(1040, 760, yumusak(yur)), t, 0.2, [-0.8, 0]); c.don = -0.3;
    if (yur > 0 && yur < 1) yuru(c, t, 1.0, 0.6);
    c.elA = [-0.4, 1.9]; c.esyaA = bardakEl; c.elTipA = 'yumruk';
    kolProgrami(c, t, [[81.2, 89.5, [-1.25, 1.2], null, -10, null, 'yumruk']]);
    if (t > 81.0) { for (const p of [a, b, c]) { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.85 }; p.kas = { yuk: 0.4, kiz: 0 }; } }
    kolProgrami(a, t, [[81.6, 89.5, [-0.25, 1.15], null, 0, null, 'acik']]);
    kolProgrami(b, t, [[82.0, 89.5, null, elDunyaA(b, 690, 1010), null, 80, null, 'acik']]);
    kciz(ctx, 'anne', a, t); kciz(ctx, 'baba', b, t); kciz(ctx, 'oglan', c, t);
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, [560, 900]); kalpler(ctx, x, y, t, 82.8, 1);
    rozet(ctx, 540, 300, 'ŞEFKAT', '#c0607a', belir(t, 83.3) * solma(t, 86.9, 87.4), -3, 1.0);
    rozet(ctx, 540, 300, 'MERHAMET', '#3a8a5a', belir(t, 88.0), -3, 1.0);
  }),
  // S14 — sabah, aynı oda: saksıdaki çiçek açar ("üzülmesin… merhamet görecek")
  cekim(89.5, 96.8, KD(560, 1050, 1000, 0.95, 0.06), function (ctx, t) { cocukOdasi(ctx, t, 1, gecis(t, 90.5, 94.5)); }),
];

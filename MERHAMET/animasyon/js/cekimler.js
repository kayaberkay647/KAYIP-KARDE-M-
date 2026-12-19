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
// Anlatılanlar insanlarla çizilir: iki yaşındaki oğul, baba, cenaze namazı, beşikteki bebek, sahâbe, mahşerdeki insanlar,
// havzdan su getiren çocuklar ve anne baba. Peygamber Efendimiz tasvir edilmez (yalnız yumuşak nur).
// Anlatım dış ses; yalnız "Yâ Resûlallah, siz de mi ağlıyorsunuz?" sözünde soran sahâbînin ağzı oynar.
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
const SORAN = [[23.66, 26.40]];
function cocukP(ad, x, t, faz, bak = [0, 0]) {
  const c = KARAKTER[ad].cocuk;
  const p = kisi(x, ZMN, 100, t, faz, c);
  Object.assign(p, { goz: { tip: 'acik', bak }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.5 } });
  return p;
}
function yetiskin(x, t, faz, bak = [0, 0], zemin = ZMN, R = 100) {
  const p = kisi(x, zemin, R, t, faz);
  Object.assign(p, { goz: { tip: 'acik', bak }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 } });
  return p;
}
// yanakta yavaşça süzülen gözyaşı
function yanakDamla(ctx, p, sg, t, t0, s = 18) {
  if (t < t0) return; const u = Math.min(1, (t - t0) / 1.6);
  const [x, y] = kafaDunya(p, sg * 0.4, 0.15 + u * 0.45); damla(ctx, x, y, s, '#bfe4f6', Math.min(1, (t - t0) * 3) * (1 - aralik(t, t0 + 2.2, t0 + 2.8)));
}
// sahâbe sırası (mescid): dört kişi sola, nura doğru bakar
function sahabeSirasi(ctx, t, durum) {
  const yer = [['sahabe1', 200, 0.1], ['sahabe2', 430, 0.6], ['sahabe3', 660, 0.3], ['sahabe4', 890, 0.9]];
  for (const [ad, x, faz] of yer) {
    const p = yetiskin(x, t, faz, [-0.8, 0], ZMN, 88); p.don = -0.3;
    if (durum === 'saskin') {
      p.goz = { tip: t < 26.5 ? 'genis' : 'acik', bak: [-0.8, 0] }; p.kas = { yuk: 0.7, kiz: 0 }; p.agiz = { acik: 0, gulum: 0 };
      if (ad === 'sahabe1') { p.agiz = alintiAgizL(t, SORAN, { acik: 0, gulum: 0 }); kolProgrami(p, t, [[23.5, 26.6, [-1.5, 1.1], null, -40, null, 'acik']]); }
      if (ad === 'sahabe3') kolProgrami(p, t, [[22.6, 27.3, null, [0.3, 1.2], null, 0, null, 'acik']]);
    } else {
      p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.4, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.9 };
      kolProgrami(p, t, [[75.2, 78.6, [-1.15, 1.6], [1.15, 1.6], -30, 30, 'acik', 'acik']]);
    }
    kciz(ctx, ad, p, t);
  }
}
function nurSol(ctx, x, y, r, alfa = 1) {
  const n = ctx.createRadialGradient(x, y, 20, x, y, r); n.addColorStop(0, `rgba(255,250,232,${0.9 * alfa})`); n.addColorStop(0.5, `rgba(255,244,214,${0.45 * alfa})`); n.addColorStop(1, 'rgba(255,244,214,0)');
  ctx.fillStyle = n; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
// panel içi yarım boy insan
function panelKisi(ad, x, t, faz, ifade) {
  const p = kisi(x, 300, 55, t, faz);
  Object.assign(p, { goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 } }, ifade || {});
  return p;
}
function panelKirp(c, w, h, fn) { c.save(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 30); c.clip(); fn(); c.restore(); }

// ---------------------------------------------------------------- çekimler
// kesmeler: 6.0 9.5 12.3 15.1 21.6 27.3 38.0 42.95 45.0 54.2 63.05 73.9 78.6 89.5 · süre 96.8 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — anı: iki yaşındaki oğul odasında tahta atıyla oynar, sonra yavaşça kaybolur; oda boş kalır
  cekim(0, 6.0, KD(540, 1100, 1000, 0.95, 0.05), function (ctx, t) {
    cocukOdasi(ctx, t, 0.25, 0);
    const p = kisi(640, ZMN, 100, t, 0.2, KARAKTER.yavru.cocuk);
    Object.assign(p, { goz: { tip: 'mutlu' }, kas: { yuk: 0.4, kiz: 0 }, agiz: { acik: 0, gulum: 0.9 }, don: 0.3, basEgim: 5 * Math.sin(t * 1.4), elB: [1.05, 2.2], elTipB: 'acik' });
    solukCiz(ctx, solma(t, 4.5, 5.8), o => kciz(o, 'yavru', p, t));
  }, function (ctx, t) { kart(ctx, 540, 250, 560, 150, '#6a7a9a', 'MERHAMET', null, belir(t, 0.15), -2); }),
  // S2a — baba ibrikten leğene su döker: "aldım, koydum, güzelce yıkadım"
  cekim(6.0, 9.5, KD(560, 1030, 1000, 0.95, 0.04), function (ctx, t) {
    const akis = gecis(t, 6.2, 6.9) * solma(t, 9.0, 9.5);
    ibrikZemin(ctx, t, akis);
    const ix = 590, iy = 800, a = 0.6 * akis, ca = Math.cos(a), sa = Math.sin(a);
    const kulp = [ix + 150 * ca + 20 * sa, iy - 150 * sa + 20 * ca];
    const r = ibrikCiz(ctx, ix, iy, akis, t); suAkisi(ctx, r.uc, akis, t);
    const p = yetiskin(900, t, 0.4, [-0.6, 0.5], 1320); p.don = -0.3; p.kas = { yuk: 0.5, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.05 }; p.goz = { tip: 'yari', bak: [-0.6, 0.5] };
    p.elA = elDunyaA(p, kulp[0], kulp[1] + 10); p.elTipA = 'yumruk'; p.elAciA = derece(-90);
    kciz(ctx, 'baba', p, t);
  }),
  // S2b — baba beyaza sarılı oğlunu kucağında tutar, alnından öper: "seve seve öptüm, kokladım, kefenledim"
  cekim(9.5, 12.3, KD(540, 1060, 1000, 1.0, 0.05), function (ctx, t) {
    ilikOda(ctx, t);
    const p = yetiskin(560, t, 0.3, [-0.4, 0.6], ZMN, 105);
    Object.assign(p, { onKol: kucakBebek, elA: [-0.85, 1.6], elB: [1.05, 1.75], kas: { yuk: 0.5, kiz: 0 }, agiz: { acik: 0, gulum: 0.05 }, goz: { tip: 'yari', bak: [-0.4, 0.7] } });
    const op = gecis(t, 10.1, 10.6) * solma(t, 11.5, 12.0);
    p.basY = 0.14 * op; p.basEgim = -12 * op; p.don = -0.25 * op; if (op > 0.5) p.goz = { tip: 'kapali' };
    kciz(ctx, 'baba', p, t);
  }),
  // S3 — cami avlusu, cenaze namazı (cemaat arkadan): "namazını kıldım. Hem de huzuru buldum."
  cekim(12.3, 15.1, KD(540, 1150, 1000, 0.95, 0.03), function (ctx, t) { musalla(ctx, t); },
    function (ctx, t) { rozet(ctx, 540, 330, 'HUZUR', '#3a7a5a', belir(t, 14.3), -3, 1.0); }),
  // S4 — Medine'de oda: beşikte bebek İbrahim; soldaki nurdan bir gözyaşı düşer (Efendimiz tasvir edilmez)
  cekim(15.1, 21.6, KD(560, 1080, 1000, 0.95, 0.05), function (ctx, t) {
    medineOda(ctx, t);
    besik(ctx, 600, 1440, 1.0, t);
    uyuyanBebek(ctx, 580, 1222, 1.0, '#f4ecdc', 0);
    const u = aralik(t, 19.6, 21.2); if (t > 19.5) isikliDamla(ctx, kar(200, 400, u), kar(820, 1180, yumusak(u)), 1.4, belir(t, 19.5) * solma(t, 21.1, 21.5));
  }),
  // S5 — mescid: sahâbe şaşırır, biri sorar: "Yâ Resûlallah, siz de mi ağlıyorsunuz?" (soldaki nura doğru)
  cekim(21.6, 27.3, KD(540, 1190, 1000, 0.95, 0.04), function (ctx, t) {
    mescid(ctx, t, 0); nurSol(ctx, -160, 1050, 620, 1);
    sahabeSirasi(ctx, t, 'saskin');
  }),
  // S6 — iki gözyaşı: rahmet (✓) / isyan (✗)
  cekim(27.3, 38.0, KD(540, 960, 960, 1.0, 0.02), function (ctx, t) {
    const g = ctx.createLinearGradient(0, -400, 0, 2200); g.addColorStop(0, '#e8e0d4'); g.addColorStop(1, '#d4c8b8'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3400);
    const W2 = 760, H2 = 340;
    sembolPanel(ctx, 540, 560, W2, H2, belir(t, 29.0), c => {
      panelKirp(c, W2, H2, () => {
        const p = panelKisi('anne', -200, t, 0.3, { goz: { tip: 'yari', bak: [0, 0.4] }, kas: { yuk: 0.6, kiz: 0 }, agiz: { acik: 0, gulum: 0 } });
        kolProgrami(p, t, [[29.2, 38.0, [-0.2, 1.1], null, 0, null, 'acik']]);
        kciz(c, 'anne', p, t);
        const u = ((t - 29.4) * 0.45) % 1; if (t > 29.4) { const [x, y] = kafaDunya(p, -0.4, 0.15 + u * 0.5); damla(c, x, y, 12, '#bfe4f6', Math.sin(u * Math.PI)); }
      });
      yaziKonturlu(c, 'RAHMET', 50, -110, 56, '#4aa06a', 6);
      kalp(c, 50, 10, 60, 1, 0);
      tikIsareti(c, 250, 10, 66, belir(t, 35.6));
    });
    sembolPanel(ctx, 540, 1000, W2, H2, belir(t, 32.2), c => {
      panelKirp(c, W2, H2, () => {
        const p = panelKisi('yabanciE', -200, t, 0.8, { goz: { tip: 'acik', bak: [0, -0.4] }, kas: { yuk: -0.6, kiz: 0.9 }, agiz: { acik: 0, gulum: -0.6 } });
        kolProgrami(p, t, [[32.4, 38.0, [-1.3, -0.5], [1.3, -0.5], 0, 0, 'yumruk', 'yumruk']]);
        kciz(c, 'yabanciE', p, t);
      });
      yaziKonturlu(c, 'İSYAN', 50, -110, 56, '#8a5a5a', 6);
      isyanBulutu(c, 50, 20, 0.75, t);
      yasakIsareti(c, 250, 10, 66, belir(t, 34.0));
    });
  }, function (ctx, t) { rozet(ctx, 540, 250, 'AĞLAMAK İKİ KISIM', '#6a5a7a', belir(t, 27.6), -2, 0.9); }),
  // S7 — gece, pencere önünde baba; iki damla gözyaşı: "biz de tabii iki damla gözümüze yaş gelmiştir"
  cekim(38.0, 42.95, KD(540, 1000, 960, 0.95, 0.04), function (ctx, t) {
    pencereGece(ctx, t);
    const p = yetiskin(700, t, 0.5, [-0.5, -0.3]); p.don = -0.25; p.kas = { yuk: 0.6, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.05 }; p.goz = { tip: 'yari', bak: [-0.5, -0.2] };
    kciz(ctx, 'baba', p, t); return { p };
  }, function (ctx, t) {
    const p = this.o.p; if (!p) return;
    const k = this.k, sx = q => ekrana(k, q);
    const kd = (dx, dy) => sx(kafaDunya(p, dx, dy));
    for (const [sg, t0] of [[-1, 39.7], [1, 40.3]]) { if (t < t0) continue; const u = Math.min(1, (t - t0) / 1.8); const [x, y] = kd(sg * 0.4, 0.15 + u * 0.5); damla(ctx, x, y, 20 * k.z, '#bfe4f6', Math.min(1, (t - t0) * 3)); }
  }),
  // S8 — şafak: "Allah Resûlü bir müjde vermiş."
  cekim(42.95, 45.0, KD(540, 1000, 960, 0.95, 0.04), function (ctx, t) { safakGok(ctx, t); },
    function (ctx, t) { kart(ctx, 540, 620, 460, 150, '#3a8a5a', 'MÜJDE', null, belir(t, 43.9), -2); }),
  // S9 — mahşer meydanı, önde susuz insanlar: "insanlar susayacak: Su, su!"
  cekim(45.0, 54.2, KD(540, 1100, 1000, 0.95, 0.06), function (ctx, t) {
    mahser(ctx, t, 0);
    const y = yetiskin(170, t, 0.2, [0.3, -0.6], 1620, 92); y.goz = { tip: 'yari', bak: [0.3, -0.6] }; y.kas = { yuk: 0.6, kiz: 0 }; y.agiz = { acik: 0, gulum: -0.3 };
    kolProgrami(y, t, [[45.3, 54.2, null, [0.35, -1.55], null, -100, null, 'acik']]);
    const k = yetiskin(540, t, 0.7, [0, 0.3], 1620, 92); k.goz = { tip: 'yari', bak: [0, 0.3] }; k.kas = { yuk: 0.6, kiz: 0 }; k.agiz = { acik: 0, gulum: -0.3 };
    const e = yetiskin(900, t, 0.5, [-0.3, -0.4], 1620, 92); e.goz = { tip: 'yari', bak: [-0.3, -0.4] }; e.kas = { yuk: 0.6, kiz: 0 }; e.agiz = { acik: 0, gulum: -0.3 };
    kolProgrami(e, t, [[46.0, 54.2, [-0.15, 0.25], null, 0, null, 'acik']]);
    kciz(ctx, 'yasli', y, t); kciz(ctx, 'yabanciK', k, t); kciz(ctx, 'yabanciE', e, t);
  }, function (ctx, t) {
    const s = belir(t, 53.3); if (s > 0.01) { ctx.save(); ctx.translate(540, 380); ctx.scale(s, s); damla(ctx, 0, 0, 70, '#9fd4ee', 1); ctx.restore(); }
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
  // S12 — sabah, mescid: sahâbe müjdeye sevinir
  cekim(73.9, 78.6, KD(540, 1190, 1000, 0.95, 0.05), function (ctx, t) {
    mescid(ctx, t, 1); nurSol(ctx, -160, 1050, 620, 0.8);
    sahabeSirasi(ctx, t, 'sevinc');
  }, function (ctx, t) { rozet(ctx, 540, 300, 'SEVİNÇ', '#3a8a5a', belir(t, 77.9), -3, 1.0); }),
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
  // S14 — sabah, aynı oda: anne baba açan çiçeğe bakar, huzurla gülümser ("üzülmesin… merhamet görecek")
  cekim(89.5, 96.8, KD(560, 1050, 1000, 0.95, 0.06), function (ctx, t) {
    cocukOdasi(ctx, t, 1, gecis(t, 90.5, 94.5));
    const b = yetiskin(230, t, 0.2, [0.8, -0.4]); b.don = 0.3; b.agiz = { acik: 0, gulum: 0.6 }; b.kas = { yuk: 0.35, kiz: 0 };
    const a = yetiskin(420, t, 0.7, [0.8, -0.4]); a.don = 0.3; a.agiz = { acik: 0, gulum: 0.6 }; a.kas = { yuk: 0.35, kiz: 0 };
    kolProgrami(a, t, [[91.0, 96.8, [-0.2, 1.15], null, 0, null, 'acik']]);
    if (t > 93.0) { a.goz = { tip: 'mutlu' }; b.goz = { tip: 'mutlu' }; }
    kciz(ctx, 'baba', b, t); kciz(ctx, 'anne', a, t);
  }),
];

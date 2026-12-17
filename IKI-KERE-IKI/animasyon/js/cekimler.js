// İKİ KERE İKİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- sahnedeki oyuncu: ses + pürüzsüz baş hareketi (tek konuşmacı)
function aktorPoz(t, x = 540, R = 118) {
  const i = kareNo(t), ag = sesAgiz(t, 1.05);
  ag.gulum = 0.05 + YUZ.gul[i] * 0.4;
  const p = kisi(x, SAH.zemin + 70, R, t, 0.4);
  Object.assign(p, {
    basEgim: YUZ.egim[i] * 1.6, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i] * 0.7, basX: YUZ.don[i] * 0.03,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.3, 0] }, kas: { yuk: 0.35, kiz: 0.1 }, agiz: ag, kirp: YUZ.kirp[i] === '1',
  });
  return p;
}
function aktorCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      tiyatro(ctx, t);
      const p = aktorPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.aktor, p, t);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
function tahtaYazi(ctx, k, metin, alfa) {
  if (alfa <= 0.01) return;
  const [x, y] = ekrana(k, [540, 600]);
  ctx.save(); ctx.globalAlpha = alfa; yaziKonturlu(ctx, metin, x, y, 150 * k.z, '#f4f0e0', 0); ctx.restore();
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.0, 6.4, 9.2, 13.8, 16.5, 20.3, 23.5 · süre 26.8 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — oyuncu: "Örneğin bir ruh hastası iki kere ikinin beş…" + başlık
  aktorCekim(0, 3.0, KD(540, 950, 900, 1.35, 0.04), (p, t) => {
    kolProgrami(p, t, [[0.3, 3.2, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik']]);
  }, (ctx, t) => {
    kart(ctx, 540, 210, 780, 150, '#2c3a4e', 'İKİ KERE İKİ', null, belir(t, 0.1), -2);
    islemKarti(ctx, 540, 420, 5, belir(t, 2.0), 3, 1.35);
  }),

  // S2 — hayal: ruh hastası "2 × 2 = 5" yazan tahtaya sarılır, mutlu → kalpler
  {
    a: 3.0, b: 6.4, kam: KD(540, 1060, 980, 1.05, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      sinifOdasi(ctx, t, '#f2e2c8');
      const p = kisi(700, SAH.zemin + 60, 104, t, 0.3);
      gul(p, t, 0.0); p.agiz = { acik: 0, gulum: 1 }; p.goz = { tip: 'mutlu' }; p.basEgim += Math.sin(t * 2.4) * 8; p.don = -0.2;
      kolProgrami(p, t, [[3.1, 6.6, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik']]);
      insanCiz(ctx, KARAKTER.mutlu, p, t);
      ctx.restore(); this.k = k; this.q = p;
    },
    arayuz(ctx, t) {
      if (!this.k) return;
      tahtaYazi(ctx, this.k, '2 × 2 = 5', 1);
      const [x, y] = ekrana(this.k, kafaDunya(this.q, 0, -1.2)); kalpler(ctx, x, y, t, 4.4, 0.9);
      rozet(ctx, 540, 250, 'RUH HASTASI: MUTLU', '#5fa05a', belir(t, 4.6), -3);
    },
  },

  // S3 — oyuncu: "Oysa bir sinir hastası iki kere ikinin…" → işaret parmağı
  aktorCekim(6.4, 9.2, KD(540, 920, 860, 1.5, 0.04), (p, t) => {
    kolProgrami(p, t, [[6.6, 9.4, null, [1.6, 0.15], null, 8, null, 'isaret']]);
    p.kas = { yuk: 0.6, kiz: 0 };
  }, (ctx, t) => islemKarti(ctx, 540, 300, 4, belir(t, 8.9), -3, 1.35)),

  // S4 — hayal: sinir hastası "2 × 2 = 4" tahtasının önünde sinirden köpürür → fırtına bulutu
  {
    a: 9.2, b: 13.8, kam: KD(600, 1000, 960, 1.2, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      sinifOdasi(ctx, t, '#dfe4ec');
      const p = kisi(700, SAH.zemin + 60, 104, t, 1.1);
      p.goz = { tip: 'sikik', bak: [0, 0] }; p.kas = { yuk: 0, kiz: 1 }; p.agiz = { acik: 0, gulum: -0.7 }; p.don = -0.15;
      p.elA = [-0.6, 2.2]; p.elB = [0.6, 2.2]; p.elTipA = p.elTipB = 'yumruk'; p.basY = 0.01 * Math.sin(t * 14);
      insanCiz(ctx, KARAKTER.sinirli, p, t);
      ctx.restore(); this.k = k; this.q = p;
    },
    arayuz(ctx, t) {
      if (!this.k) return;
      tahtaYazi(ctx, this.k, '2 × 2 = 4', 1);
      const [x, y] = ekrana(this.k, kafaDunya(this.q, 0, -1.9)); firtinaBulutu(ctx, x, y, 0.9, t, belir(t, 9.6));
      rozet(ctx, 540, 250, 'SİNİR HASTASI: SİNİRLİ', '#c0444e', belir(t, 10.9), -3);
    },
  },

  // S5 — oyuncu: "Bende her iki durum gelgitli olarak" → tahterevallide 5 ve 4 iner kalkar
  aktorCekim(13.8, 16.5, KD(540, 1000, 1000, 1.15, 0.04), (p, t) => {
    kolProgrami(p, t, [[13.9, 16.8, [-1.95, 1.0], [1.95, 1.0], -45 + 25 * Math.sin(t * 1.6), 45 + 25 * Math.sin(t * 1.6), 'acik', 'acik']]);
    p.basEgim += Math.sin(t * 1.6) * 6;
  }, (ctx, t) => tahterevalli(ctx, 540, 300, t, belir(t, 14.4))),

  // S6 — oyuncu yakın: "var olduğundan, klinik bir durumum var." → eli göğsünde, "KLİNİK VAKA"
  aktorCekim(16.5, 20.3, KD(540, 880, 820, 1.7, 0.05), (p, t) => {
    kolProgrami(p, t, [[16.7, 20.6, [-0.45, 1.9], null, 10, null, 'acik']]);
    p.kas = { yuk: 0.7, kiz: 0 };
  }, (ctx, t) => rozet(ctx, 540, 250, 'KLİNİK VAKA', '#6a4a8a', belir(t, 18.7), -3, 1.2)),

  // S7 — oyuncu: "İki kere ikinin beş etmesinden yanayım," → gülümser, "2 × 2 = 5" kartı ve kalp
  aktorCekim(20.3, 23.5, KD(540, 940, 900, 1.4, 0.04), (p, t) => {
    p.goz = { tip: 'mutlu' }; p.agiz.gulum = 0.9; p.kas = { yuk: 0.6, kiz: 0 };
    kolProgrami(p, t, [[20.5, 23.8, [-0.45, 1.9], [0.45, 1.9], 10, -10, 'acik', 'acik']]);
  }, (ctx, t) => { islemKarti(ctx, 540, 290, 5, belir(t, 21.4), -3, 1.35); kalpler(ctx, 300, 640, t, 21.6, 0.7); }),

  // S8 — oyuncu: "edememesine sinirleniyorum." → yumruklar, fırtına bulutu
  aktorCekim(23.5, 26.8, KD(540, 900, 860, 1.55, 0.05), (p, t) => {
    if (t > 23.9) { p.goz = { tip: 'sikik', bak: [0, 0] }; p.kas = { yuk: 0, kiz: 1 }; p.agiz.gulum = -0.6;
      kolProgrami(p, t, [[23.9, 27.0, [-0.7, 1.6], [0.7, 1.6], 0, 0, 'yumruk', 'yumruk']]); }
  }, (ctx, t) => {
    const k = CEKIMLER[7].k, p = CEKIMLER[7].p; if (!k) return;
    const [x, y] = ekrana(k, kafaDunya(p, 0, -1.7)); firtinaBulutu(ctx, x, y, 1.1, t, belir(t, 24.0));
    rozet(ctx, 540, 240, 'SİNİRLENİYORUM!', '#c0444e', belir(t, 25.0), 3, 1.2);
  }),
];

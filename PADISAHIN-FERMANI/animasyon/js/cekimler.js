// PADİŞAHIN FERMANI — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// tek erkek anlatıcı: kocanın sözleri → kocanın ağzı; tellal fermanı okur; karının sözleri → konuşma balonu (ağzı oynamaz)
const KOCA_ALINTI = [[12.84, 13.82], [16.58, 17.8], [25.86, 33.3]];
const TELLAL_ALINTI = [[2.0, 7.3]];
const HOCA_ALINTI = [[0, 2.0], [42.7, 50.3]];
const alintiAgizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.05) : Object.assign({}, kapali);

function hocaPoz(t) {
  const i = kareNo(t), p = oturan(540, KNK.oturak, 112, t, 0.3);
  Object.assign(p, {
    agiz: alintiAgizL(t, HOCA_ALINTI, { acik: 0, gulum: 0.3 }), goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.3, kiz: 0 },
    basEgim: YUZ.egim[i] * 0.8, kirp: YUZ.kirp[i] === '1', elA: [-0.75, 3.05], elB: [0.75, 3.05],
  });
  return p;
}
function kocaPoz(t) {
  const p = oturan(360, KNK.oturak, 104, t, 0.6);
  Object.assign(p, { agiz: alintiAgizL(t, KOCA_ALINTI, { acik: 0, gulum: -0.4 }), goz: { tip: 'yari', bak: [0.6, 0.3] }, kas: { yuk: 0.8, kiz: 0 }, don: 0.25, basEgim: 6, elB: [0.95, -0.15], elTipB: 'yumruk' });
  return p;
}
function hanimPoz(t) {
  const p = kisi(780, KNK.zemin, 96, t, 1.4);
  Object.assign(p, { agiz: { acik: 0, gulum: 0 }, goz: { tip: 'acik', bak: [-0.8, 0] }, kas: { yuk: 0.4, kiz: 0 }, don: -0.3, elA: [-0.45, 1.9], elB: [0.45, 1.95] });
  return p;
}
function evCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      konakOdasi(ctx, t, '#2e4a7a', '#3e5e92');
      const kc = kocaPoz(t), hn = hanimPoz(t); if (ayar) ayar(kc, hn, t);
      insanCiz(ctx, KARAKTER.koca, kc, t); insanCiz(ctx, KARAKTER.hanim, hn, t);
      ctx.restore(); this.k = k; this.kc = kc; this.hn = hn;
    },
    arayuz: ek || (() => { }),
  };
}
function hocaCekim(a, b, kam, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); konakOdasi(ctx, t); insanCiz(ctx, KARAKTER.hoca, hocaPoz(t), t); ctx.restore(); },
    arayuz: ek || (() => { }),
  };
}
// karının balonu: kuyruk başına
function hanimBalon(ctx, sahne, t, t0, x, y, w, h, s1, s2, boy = 50) {
  if (!sahne.hn) return;
  const [hx, hy] = ekrana(sahne.k, kafaDunya(sahne.hn, -0.2, -1.1));
  konusmaBalonu(ctx, x, y, w, h, hx, hy, belir(t, t0), c => {
    if (s2) { yaziKonturlu(c, s1, 0, -boy * 0.62, boy, '#ffffff', 10); yaziKonturlu(c, s2, 0, boy * 0.62, boy, '#ffffff', 10); }
    else yaziKonturlu(c, s1, 0, 0, boy, '#ffffff', 10);
  });
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.0, 7.6, 10.4, 14.2, 18.2, 22.0, 25.2, 33.7, 38.7, 42.6 · süre 50.5 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — hoca, konak odasında: "Padişah ferman yayınlamış:"
  hocaCekim(0, 2.0, KD(540, 1000, 1000, 1.2, 0.04), (ctx, t) => kart(ctx, 540, 240, 760, 150, '#8a2e34', 'PADİŞAHIN FERMANI', null, belir(t, 0.1), -2)),

  // S2 — tellal meydanda fermanı okur
  {
    a: 2.0, b: 7.6, kam: KD(540, 1150, 1180, 1.05, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); meydan(ctx, t);
      const p = kisi(540, MYD.zemin, 100, t, 0.8);
      Object.assign(p, { agiz: alintiAgizL(t, TELLAL_ALINTI, { acik: 0, gulum: 0 }), goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.7, kiz: 0 },
        elA: [-1.95, 1.0], elTipA: 'acik', elAciA: derece(-45), elB: [1.6, 0.15], elTipB: 'isaret', elAciB: derece(8) });
      if (t > 5.4) { p.kas = { yuk: 0, kiz: 0.8 }; p.elB = [2.05, 1.25]; p.elAciB = derece(75); }
      insanCiz(ctx, KARAKTER.tellal, p, t); ctx.restore();
    },
    arayuz(ctx, t) { fermanKagidi(ctx, 540, 400, 1.15 * belir(t, 3.4), 'Evliler de 2. kez evlenecek!', 'Evlenmeyenin boynu vurulur!', belir(t, 6.0)); },
  },

  // S3 — akşam, adam eve dönüyor: kara kara düşünür
  {
    a: 7.6, b: 10.4, kam: KD(540, 1100, 1050, 1.1, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); meydan(ctx, t, 1);
      const p = kisi(300 + (t - 7.6) * 120, MYD.zemin, 100, t, 0.2); yuru(p, t, 1.4, 0.6);
      Object.assign(p, { agiz: { acik: 0, gulum: -0.5 }, goz: { tip: 'yari', bak: [0.3, 0.6] }, kas: { yuk: 1, kiz: 0 }, basEgim: 10, elA: [-0.45, 1.9], elB: [0.45, 1.95] });
      insanCiz(ctx, KARAKTER.koca, p, t); ctx.restore(); this.k = k; this.p = p;
    },
    arayuz(ctx, t) { if (!this.p) return; const [x, y] = ekrana(this.k, kafaDunya(this.p, 0, -2.0)); firtinaBulutu(ctx, x, y, 1, t, belir(t, 8.4)); },
  },

  // S4 — ev: hanımı sorar (balon), adam: "Söyleyemem hanım."
  evCekim(10.4, 14.2, KD(560, 1100, 1000, 1.1, 0.04), (kc, hn, t) => { hn.kas = { yuk: 0.8, kiz: 0 }; },
    function (ctx, t) { hanimBalon(ctx, this, t, 11.2, 640, 430, 640, 240, 'Hayır ola herif,', 'niye üzülüyorsun?', 52); }),

  // S5 — "Ya bana söyleyemediğini kime söyleyeceksin?" (balon) / "Haber iyi değil hanım."
  evCekim(14.2, 18.2, KD(560, 1100, 1000, 1.15, 0.04), (kc, hn, t) => {
    hn.elA = [-0.62, 1.95]; hn.elB = [0.62, 2.1]; hn.kas = { yuk: 0, kiz: 0.5 };    // eller belde
    kc.goz = { tip: 'yari', bak: [0.6, 0] }; kc.elB = [0.45, 1.95];
  }, function (ctx, t) { hanimBalon(ctx, this, t, 14.4, 620, 420, 660, 240, 'Bana söyleyemediğini', 'kime söyleyeceksin?', 48); }),

  // S6 — "İyi veya kötü, bana söyle! Derdini söylemeyen dermanını bulamaz." (balon)
  evCekim(18.2, 22.0, KD(640, 1060, 1000, 1.25, 0.04), (kc, hn, t) => {
    hn.elB = [1.6, 0.15]; hn.elTipB = 'isaret'; hn.elAciB = derece(8); hn.kas = { yuk: 0.2, kiz: 0.6 };
  }, function (ctx, t) {
    hanimBalon(ctx, this, t, 18.4, 560, 400, 720, 240, 'İyi veya kötü, bana söyle!', null, 50);
    rozet(ctx, 540, 700, 'DERDİNİ SÖYLEMEYEN…', '#5a8a6a', belir(t, 20.3), -3, 1.0);
  }),

  // S7 — "Derken derken söyletmeye muvaffak olmuş." → hanım yanına oturur, adam pes eder
  evCekim(22.0, 25.2, KD(560, 1100, 1000, 1.15, 0.04), (kc, hn, t) => {
    hn.x = 780 - gecis(t, 22.2, 23.2) * 180; hn.goz = { tip: 'yari', bak: [-0.8, 0] }; hn.agiz = { acik: 0, gulum: 0.6 };
    hn.elA = [-1.6, 0.4]; hn.elTipA = 'acik'; hn.elAciA = derece(-20);
    kc.elB = [0.8, -0.6]; kc.elTipB = 'acik';
  }, (ctx, t) => rozet(ctx, 540, 360, 'SÖYLETTİ!', '#a84a5a', belir(t, 24.0), -4, 1.2)),

  // S8 — adam anlatır (kendi ağzı): "Padişah ferman yayınladı… boynunu vururum dedi…"
  evCekim(25.2, 33.7, KD(420, 1020, 1000, 1.4, 0.05), (kc, hn, t) => {
    kc.goz = { tip: 'acik', bak: [0.6, 0] }; kc.basEgim = 0; kc.kas = { yuk: 0.9, kiz: 0 };
    kolProgrami(kc, t, [[26.0, 29.4, [-1.6, 0.15], null, -8, null, 'isaret'], [30.3, 32.6, [-0.5, 0.55], null, 0, null, 'acik']]);
    hn.goz = { tip: 'acik', bak: [-0.8, 0] };
  }, function (ctx, t) {
    fermanKagidi(ctx, 540, 330, 0.95 * belir(t, 27.3), 'Evliler de 2. kez evlenecek!', 'Evlenmeyenin boynu vurulur!', belir(t, 30.3));
  }),

  // S9 — hanım: "Ana herif, bunun için mi üzülüyordun?" (balon) → adam rahatlar
  evCekim(33.7, 38.7, KD(560, 1100, 1000, 1.15, 0.04), (kc, hn, t) => {
    hn.goz = { tip: 'mutlu' }; hn.agiz = { acik: 0, gulum: 0.8 }; hn.elA = [-1.6, 0.4]; hn.elTipA = 'acik'; hn.elAciA = derece(-20);
    if (t > 36.1) { kc.goz = { tip: 'mutlu' }; kc.agiz = { acik: 0.15, sekil: 'A', gulum: 0.9 }; kc.kas = { yuk: 0.5, kiz: 0 }; kc.basEgim = 0; kc.elB = [0.45, 1.95]; }
  }, function (ctx, t) {
    hanimBalon(ctx, this, t, 33.8, 720, 400, 560, 240, 'Ana herif, bunun için', 'mi üzülüyordun?', 50);
    if (this.kc) { const [hx, hy] = ekrana(this.k, kafaDunya(this.kc, 0.4, -1.2)); dusunceBulutu(ctx, 210, 520, 360, 220, [hx, hy], belir(t, 36.5) * solar(t, 38.4), c => { kalp(c, -105, 0, 50, 1, 0); yaziKonturlu(c, '2. hanım?', 30, 0, 42, '#8a2e34', 0); }); }
  }),

  // S10 — "Bunda üzülecek ne var? Şehit olur gidersin!" (balon) → adam donakalır
  evCekim(38.7, 42.6, KD(560, 1100, 1000, 1.2, 0.04), (kc, hn, t) => {
    hn.goz = { tip: 'yari', bak: [-0.8, 0] }; hn.agiz = { acik: 0, gulum: 0.5 }; hn.elA = [-1.95, 1.0]; hn.elB = [1.95, 1.0]; hn.elTipA = hn.elTipB = 'acik'; hn.elAciA = derece(-45); hn.elAciB = derece(45);
    if (t > 40.0) { korku(kc, t, [0.6, 0]); kc.elB = [0.45, 1.95]; kc.basEgim = 0; }
  }, function (ctx, t) {
    hanimBalon(ctx, this, t, 38.8, 620, 400, 640, 240, 'Üzülecek ne var?', 'Şehit olur gidersin!', 52);
    if (this.kc) { const [x, y] = ekrana(this.k, kafaDunya(this.kc, 0.95, -0.4)); damla(ctx, x, y + aralik(t, 40.2, 42.4) * 18, 20, '#8fd3f4', belir(t, 40.2)); }
    rozet(ctx, 300, 1120, 'EYVAH!', '#3e6fb0', belir(t, 40.4), -5, 1.2);
  }),

  // S11 — hoca: "En müsaade eden böyle eder. Sen hoca sözü dinle; huzuru yavruların anasından başka yerde arama."
  hocaCekim(42.6, 50.5, KD(540, 960, 1000, 1.35, 0.05), (ctx, t) => {
    kalpler(ctx, 820, 760, t, 47.6, 1);
    rozet(ctx, 540, 300, 'HUZUR YUVADA', '#5a8a6a', belir(t, 47.6), -3, 1.3);
  }),
];

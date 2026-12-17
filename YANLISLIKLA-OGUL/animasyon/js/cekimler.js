// YANLIŞLIKLA OĞUL — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// üç ses (tek anlatıcı): kız ince sesle, baba ve oğul erkek sesiyle — her karakterin ağzı yalnız kendi satırında oynar
const KIZ_SATIR = [[0, 0.66], [1.6, 3.4], [6.0, 7.8], [10.02, 11.26]];
const BABA_SATIR = [[0.66, 1.14], [4.1, 5.46], [7.94, 10.04], [11.26, 11.94], [13.68, 14.32], [15.62, 16.9], [19.6, 22.66], [25.34, 30.45]];
const OGUL_SATIR = [[12.74, 13.32], [14.44, 15.62], [16.94, 19.6], [22.94, 25.1]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const UST = 480, ALT = 1440;          // panel merkezleri (ekran y)

function babaPoz(t, keyif = 1) {
  const p = oturan(540, SLN.oturak, 104, t, 0.5);
  Object.assign(p, {
    goz: { tip: keyif > 0.5 ? 'acik' : 'bezgin', bak: [0.2, 0] }, kas: { yuk: 0.3, kiz: 0 },
    agiz: satirAgiz(t, BABA_SATIR, { acik: 0, gulum: keyif > 0.5 ? 0.4 : -0.1 }),
    elB: [1.05, -0.5], elTipB: 'yumruk', esyaB: cepTel, elA: [-0.75, 3.05], elTipA: 'yumruk',
    basEgim: Math.sin(t * 0.8) * 3,
  });
  return p;
}
function kizPoz(t) {
  const p = kisi(540, 1560, 96, t, 0.2);
  Object.assign(p, {
    goz: { tip: 'acik', bak: [0.3, 0] }, kas: { yuk: 0.5, kiz: 0 }, agiz: satirAgiz(t, KIZ_SATIR, { acik: 0, gulum: 0.5 }),
    elB: [1.05, -0.5], elTipB: 'yumruk', esyaB: cepTel, elA: [-0.45, 1.9], elTipA: 'yumruk', basEgim: -4 + Math.sin(t * 1.3) * 3,
  });
  return p;
}
function ogulPoz(t) {
  const p = kisi(540, 1560, 98, t, 0.9);
  Object.assign(p, {
    goz: { tip: 'acik', bak: [0.3, 0] }, kas: { yuk: 0.4, kiz: 0 }, agiz: satirAgiz(t, OGUL_SATIR, { acik: 0, gulum: 0.1 }),
    elB: [1.05, -0.5], elTipB: 'yumruk', esyaB: cepTel, elA: [-1.6, 0.4], elTipA: 'acik', elAciA: derece(-20), basEgim: Math.sin(t * 1.1) * 3,
  });
  return p;
}
const babaCiz = (ctx, p, t) => { babaSalon(ctx, t); insanCiz(ctx, KARAKTER.baba, p, t); babaKoltukKol(ctx); };

// bölünmüş ekran çekimi: üstte çocuk (kiz|ogul), altta baba
function bolunmus(a, b, kim, kamU, kamA, ayar, ek) {
  return {
    a, b,
    dunya(ctx, t, L, u) {
      const c = kim === 'kiz' ? kizPoz(t) : ogulPoz(t), bb = babaPoz(t, kim === 'kiz' ? 1 : 0);
      if (ayar) ayar(c, bb, t);
      const ku = kamU(u), ka = kamA(u);
      panel(ctx, 0, 960, ku, x => { (kim === 'kiz' ? kizOdasi : ogulOdasi)(x, t); insanCiz(x, KARAKTER[kim], c, t); });
      panel(ctx, 960, 960, ka, x => babaCiz(x, bb, t));
      ayrac(ctx, 960);
      this.ku = ku; this.ka = ka; this.c = c; this.bb = bb;
    },
    arayuz: ek || (() => { }),
  };
}
const KU = (z = 0.95) => KD(540, 1000, UST, z, 0.03);
const KA = (z = 0.95) => KD(540, 1150, ALT, z, 0.03);

// ---------------------------------------------------------------- çekimler
// kesmeler: 4.0, 7.9, 12.1, 16.9, 22.9, 25.3 · süre 31.6 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — kız arar: "Babacım!" "Kızım!" "Baba bana bir 10.000 lira atar mısın?"
  bolunmus(0, 4.0, 'kiz', KU(), KA(), null, function (ctx, t) {
    kart(ctx, 540, 960, 700, 140, '#2e3a4c', 'YANLIŞLIKLA OĞUL', null, belir(t, 0.1) * solar(t, 3.6), -2);
    rozet(ctx, 820, 250, '10.000 TL?', '#d9839e', belir(t, 2.4), 6, 1.1);
  }),
  // S2 — baba tek: "15.000 yolladım." (kızın "Süpersin babam / IBAN atayım mı?" telefondan duyulur)
  {
    a: 4.0, b: 7.9, kam: KD(540, 960, 980, 1.25, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const p = babaPoz(t); p.goz = { tip: 'mutlu' }; p.agiz = satirAgiz(t, BABA_SATIR, { acik: 0, gulum: 0.7 });
      babaCiz(ctx, p, t); ctx.restore();
    },
    arayuz(ctx, t) { havaleEkrani(ctx, 230, 560, belir(t, 4.5), '15.000 TL'); },
  },
  // S3 — "Yok kızım, ezberimde benim. Attım sana." / "Aslan babam benim!" / "Canım kızım."
  bolunmus(7.9, 12.1, 'kiz', KU(1.05), KA(1.05), (c, bb, t) => {
    if (t > 10.0) { gul(c, t, 0.6); c.agiz = satirAgiz(t, KIZ_SATIR, { acik: 0, gulum: 0.8 }); c.goz = { tip: 'mutlu' }; }
    bb.goz = { tip: t > 11.2 ? 'mutlu' : 'acik', bak: [0.2, 0] };
  }, function (ctx, t) {
    kalpler(ctx, 760, 380, t, 10.1, 1); kalpler(ctx, 760, 1340, t, 11.3, 1);
    rozet(ctx, 240, 1070, 'EZBERİMDE!', '#5a9a4a', belir(t, 8.4) * solar(t, 10.6), -4);
    rozet(ctx, 300, 200, 'ASLAN BABAM', '#d9839e', belir(t, 10.2), -4);
  }),
  // S4 — oğul arar: "Alo baba?" — "Sen kimsin?" — "Oğlun baba, oğlun!" — "He, ne var lan?"
  bolunmus(12.1, 16.9, 'ogul', KU(), KA(), (c, bb, t) => { bb.goz = { tip: 'bezgin', bak: [0.2, 0] }; bb.kas = { yuk: 0.6, kiz: 0.3 }; }, function (ctx, t) {
    rozet(ctx, 830, 1070, 'SEN KİMSİN?', '#7a6a9a', belir(t, 14.0) * solar(t, 15.5), 5, 1.1);
  }),
  // S5 — "Baba bana bir 500 atar mısın ya?" "IBAN attım sana." — "İsim soy isim neydi?"
  bolunmus(16.9, 22.9, 'ogul', KU(1.05), KA(1.05), (c, bb, t) => {
    bb.goz = { tip: t > 21.3 ? 'yari' : 'bezgin', bak: [0.5, -0.3] }; bb.kas = { yuk: 0.6, kiz: 0.4 };
  }, function (ctx, t) {
    rozet(ctx, 820, 250, '500 TL?', '#5a8a5a', belir(t, 17.6), 6, 1.1);
    const [hx, hy] = ekrana(this.ka, kafaDunya(this.bb, 0.8, -1.0));
    dusunceBulutu(ctx, 820, 1090, 400, 200, [hx, hy], belir(t, 21.5), c => yaziKonturlu(c, 'Adı neydi?', 0, 0, 52, '#2e3a4c', 0));
  }),
  // S6 — oğul tek: "Baba adımı sen koydun, hatırlamıyor musun?"
  {
    a: 22.9, b: 25.3, kam: KD(540, 920, 1000, 1.35, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const p = ogulPoz(t); p.kas = { yuk: 0.2, kiz: 0.8 }; p.goz = { tip: 'acik', bak: [0, 0] };
      kolProgrami(p, t, [[23.0, 25.5, [-1.95, 1.0], null, -45, null, 'acik']]);
      ogulOdasi(ctx, t); insanCiz(ctx, KARAKTER.ogul, p, t); ctx.restore();
    },
    arayuz() { },
  },
  // S7 — baba tek: "Oğlum ben hayatta yaptığım yanlışları çabuk unutuyorum ki, içime dert olmasın. Tamam, sen onu da yaz bana."
  {
    a: 25.3, b: 31.6, kam: KD(540, 900, 1000, 1.4, 0.05),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const p = babaPoz(t); p.goz = { tip: t > 28.2 ? 'mutlu' : 'yari', bak: [0.3, 0] }; p.kas = { yuk: 0.5, kiz: 0 };
      p.agiz = satirAgiz(t, BABA_SATIR, { acik: 0, gulum: 0.6 });
      kolProgrami(p, t, [[25.5, 28.0, [-1.6, 0.15], null, -8, null, 'isaret']]);
      babaCiz(ctx, p, t); ctx.restore();
    },
    arayuz(ctx, t) {
      kart(ctx, 540, 280, 640, 150, '#8a3a4a', 'YANLIŞLARIM', null, belir(t, 26.6), -3);
      rozet(ctx, 560, 420, '1. OĞLAN', '#2e3a4c', belir(t, 27.4), 4, 1.2);
      rozet(ctx, 260, 620, 'YAZ BANA!', '#5a9a4a', belir(t, 29.6), -4, 1.1);
    },
  },
];

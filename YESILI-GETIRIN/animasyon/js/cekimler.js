// YEŞİLİ GETİRİN — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı. Ağız kuralları:
//  - hemşireler (kadın) ağız oynatmaz → sözleri balonda
//  - doktor ve çocuk yalnız kendi alıntı satırlarında; anlatıcı yalnız masa başı çekimlerinde konuşur
const COCUK_SATIR = [[1.74, 2.76], [46.3, 47.7]];
const DOKTOR_SATIR = [[14.0, 14.44], [23.1, 25.12], [30.86, 31.9], [38.14, 40.82], [41.46, 43.34]];
const ANLATICI_SATIR = [[17.54, 19.16], [33.64, 35.26], [43.5, 46.18], [47.86, 53.42]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);

// hemşire balonu: kuyruk kadının başına; ağzı kapalı kalır
function balon(ctx, k, m, x, y, w, h, alfa, s1, s2, boy = 56) {
  if (!m || alfa <= 0.01) return;
  const [hx, hy] = ekrana(k, kafaDunya(m, 0, -1.15));
  konusmaBalonu(ctx, x, y, w, h, hx, hy, alfa, c => {
    if (s2) { yaziKonturlu(c, s1, 0, -boy * 0.6, boy, KONTUR, 0); yaziKonturlu(c, s2, 0, boy * 0.6, boy, KONTUR, 0); }
    else yaziKonturlu(c, s1, 0, 0, boy, KONTUR, 0);
  });
}
const YATAN = Object.assign({}, KARAKTER.cocuk, { omuz: 0.95 });
const zarf = (t, a, b) => zarfAc(t, a, b, 0.25, 0.25);

// ---------------------------------------------------------------- pozlar
function cocukOturan(t, x = 250) {
  const i = kareNo(t), p = oturan(x, ODA.yatak, 92, t, 0.4);
  const k = konusuyor(t, COCUK_SATIR);
  Object.assign(p, { don: 0.25, basEgim: k ? YUZ.egim[i] * 0.7 : 1, goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.4, kiz: 0 },
    agiz: satirAgiz(t, COCUK_SATIR, { acik: 0, gulum: 0.25 }), kirp: YUZ.kirp[i] === '1' });
  p.elA = [-0.95, 3.0]; p.elB = [0.95, 3.0];
  return p;
}
// "tak!" diye bacak kaldırma: f 0..1
function tekme(p, f) {
  if (f <= 0.01) return;
  p.bacak = { A: [-0.62, 4.95], B: [kar(0.64, 2.75, f), kar(4.95, 2.95, f)], bukum: -1.2 * f };
  p.goz = { tip: 'acik', bak: [0.3, 0.3] }; p.agiz = { acik: 0, gulum: 0.6 };
}
function hemsirePoz(t, x, K = 0) {
  const i = kareNo(t), p = kisi(x, ODA.zemin, 86, t, 1.3 + K);
  Object.assign(p, { don: -0.3, goz: { tip: 'acik', bak: [-0.8, 0] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.2 }, kirp: YUZ.kirp[(i + 7 * K) % YUZ.kirp.length] === '1',
    elA: [-0.4, 1.95], elTipA: 'yumruk', elB: [0.4, 2.0], elTipB: 'yumruk' });
  return p;
}
function doktorPoz(t, x, solgunluk = 0) {
  const i = kareNo(t), p = kisi(x, ODA.zemin, 96, t, 2.1);
  const k = konusuyor(t, DOKTOR_SATIR);
  Object.assign(p, { don: -0.2, basEgim: k ? YUZ.egim[i] : 2, goz: { tip: 'yari', bak: [-0.8, 0] }, kas: { yuk: 0.1, kiz: 0 },
    agiz: satirAgiz(t, DOKTOR_SATIR, { acik: 0, gulum: 0 }), kirp: YUZ.kirp[i] === '1',
    elA: [-0.4, 1.95], elTipA: 'yumruk', elB: [0.4, 2.0], elTipB: 'yumruk' });
  p.solgun = solgunluk;
  return p;
}
function anlaticiPoz(t) {
  const i = kareNo(t), p = oturan(540, MASA.oturak, 112, t, 0);
  const k = konusuyor(t, ANLATICI_SATIR);
  Object.assign(p, { basEgim: YUZ.egim[i], goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.4 + (YUZ.kas ? 0 : 0), kiz: 0 },
    agiz: satirAgiz(t, ANLATICI_SATIR, { acik: 0, gulum: 0.2 }), kirp: YUZ.kirp[i] === '1' });
  p.elA = [-0.9, 2.55]; p.elB = [0.9, 2.55]; p.elTipA = 'yumruk'; p.elTipB = 'yumruk';
  if (k) kolProgrami(p, t, ANLATICI_SATIR.map(([a, b]) => [a + 0.2, b - 0.1, [-1.5, 1.2], [1.5, 1.2], -25, 25, 'acik', 'acik']));
  return p;
}
const kciz = (ctx, K, p, t) => insanCiz(ctx, p.solgun ? solgun(K, p.solgun) : K, p, t);

// ---------------------------------------------------------------- çekim kalıpları
// hazırlık odası: çocuk yatakta; diğerleri ayarla eklenir
function odaCekim(a, b, kam, kur, ek, odaAyar) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const o = odaAyar ? odaAyar(t) : {};
      hazirlikOdasi(ctx, t, o.isik || 0, o.siseYok);
      yatakArka(ctx, 40, 560);
      const s = kur(t);            // {cocuk, hemsire, hemsire2, doktor}
      yatakOn(ctx, 40, 560);
      if (s.cocuk) kciz(ctx, KARAKTER.cocuk, s.cocuk, t);
      for (const [kim, K] of [['hemsire2', KARAKTER.hemsire2], ['doktor', KARAKTER.doktor], ['hemsire', KARAKTER.hemsire]]) if (s[kim]) kciz(ctx, K, s[kim], t);
      if (s.ter) damla(ctx, s.cocuk.x + 110, s.cocuk.y - 230, 22, '#8fd3f4', s.ter);
      ctx.restore(); this.k = k; this.s = s;
    },
    arayuz: ek || (() => { }),
  };
}
function masaCekim(a, b, kam, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      anlaticiOdasi(ctx, t); const p = anlaticiPoz(t); insanCiz(ctx, KARAKTER.anlatici, p, t); masaOn(ctx);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
// koridorda sedye: çocuk uzanmış (baş solda), doktor arkada yürür
function sedyeCekim(a, b, kam, ayar, ek, doktorVar = true) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      koridor(ctx, t, doktorVar ? 60 : 0);
      tabela(ctx, 540, 520, 520, 'AMELİYATHANE →', '#ffffff', '#3f8f8a', 50);
      const d = doktorVar ? doktorPoz(t, 700, 0) : null;
      if (d) { d.don = -0.15; yuru(d, t, 0.9, 0.6); d.goz = { tip: 'acik', bak: [-0.7, 0.3] }; }
      const c = kisi(0, 0, 82, t, 0.4); c.x = 0; c.y = 0; c.bacak = null; c.basEgim = 0;
      Object.assign(c, { goz: { tip: 'genis', bak: [0.2, -0.6] }, kas: { yuk: 0.8, kiz: 0 }, agiz: satirAgiz(t, COCUK_SATIR, { acik: 0, gulum: -0.2 }), elA: [-0.3, 2.2], elB: [0.3, 2.2] });
      if (ayar) ayar(c, d, t);
      if (d) kciz(ctx, KARAKTER.doktor, d, t);
      sedye(ctx, 140, 1330, 780, c2 => { c2.save(); c2.translate(345, 1285); c2.rotate(derece(-78)); insanCiz(c2, YATAN, c, t); c2.restore(); });
      ctx.restore(); this.k = k; this.c = c; this.d = d;
    },
    arayuz: ek || (() => { }),
  };
}
// başlangıç yerleşimleri
const ilkOda = t => ({ cocuk: cocukOturan(t), hemsire: hemsirePoz(t, 760) });
const doktorlu = (t, sol = 0) => ({ cocuk: cocukOturan(t), doktor: doktorPoz(t, 560, sol), hemsire: hemsirePoz(t, 820) });
const sert = d => { d.goz = { tip: 'acik', bak: [-0.8, 0] }; d.kas = { yuk: -0.3, kiz: 0.8 }; };

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.8 6.55 10.32 14.0 17.5 19.3 23.0 25.6 30.8 33.5 35.3 36.5 40.9 43.42 46.24 47.8 · süre 53.6 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — "Kaç yaşındasın?" (balon) / "15 yaşındayız." (çocuk)
  odaCekim(0, 2.8, KD(520, 1150, 1020, 1.02, 0.03), ilkOda, function (ctx, t) {
    kart(ctx, 540, 220, 640, 150, '#4a8a6a', 'YEŞİLİ GETİRİN', null, belir(t, 0.1), -2);
    balon(ctx, this.k, this.s.hemsire, 740, 470, 500, 160, zarf(t, 0.35, 1.6), 'Kaç yaşındasın?', null, 54);
    rozet(ctx, 300, 470, '15 YAŞINDA', '#3e6fb0', belir(t, 1.9) * (1 - gecis(t, 2.6, 2.8)), -4, 0.8);
  }),
  // S2 — iğne: "Bacağını oynatabiliyor musun?"
  odaCekim(2.8, 6.55, KD(470, 1150, 1000, 1.22, 0.04), t => {
    const s = ilkOda(t), h = s.hemsire; h.x = 680;
    h.esyaA = enjektor(); kolProgrami(h, t, [[2.9, 4.1, [-1.95, 2.6], null, -60, null, 'yumruk']]); h.elTipA = 'yumruk';
    if (t > 3.5 && t < 4.3) { s.cocuk.goz = { tip: 'sikik', bak: [0.8, 0] }; s.cocuk.agiz = { acik: 0, gulum: -0.3 }; }
    return s;
  }, function (ctx, t) {
    rozet(ctx, 340, 420, 'ANESTEZİ', '#4a8a6a', belir(t, 3.6) * (1 - gecis(t, 4.2, 4.5)), -4, 0.8);
    balon(ctx, this.k, this.s.hemsire, 700, 400, 600, 220, zarf(t, 4.3, 6.55), 'Bacağını', 'oynatabiliyor musun?');
  }),
  // S3 — "Tak!" diye kaldırır; bir iğne daha, "Oynatabiliyor musun?", yine "Tak!"
  odaCekim(6.55, 10.32, KD(470, 1150, 1000, 1.22, 0.04), t => {
    const s = ilkOda(t), h = s.hemsire; h.x = 680;
    tekme(s.cocuk, Math.max(zarfAc(t, 6.95, 7.9, 0.12, 0.3), zarfAc(t, 9.2, 10.32, 0.12, 0.3)));
    h.esyaA = enjektor(); kolProgrami(h, t, [[7.9, 8.6, [-1.95, 2.6], null, -60, null, 'yumruk']]); h.elTipA = 'yumruk';
    h.kas = { yuk: 0.8, kiz: 0 };
    return s;
  }, function (ctx, t) {
    rozet(ctx, 330, 430, 'TAK!', '#e0a030', zarf(t, 7.05, 7.85), -6, 1.0);
    balon(ctx, this.k, this.s.hemsire, 720, 400, 560, 150, zarf(t, 8.5, 9.35), 'Oynatabiliyor musun?', null, 46);
    rozet(ctx, 330, 430, 'TAK!', '#e0a030', zarf(t, 9.3, 10.32), 6, 1.0);
  }),
  // S4 — yaşlı anestezi uzmanı gelir
  odaCekim(10.32, 14.0, KD(560, 1150, 1020, 0.98, 0.03), t => {
    const s = doktorlu(t), d = s.doktor, g = gecis(t, 10.3, 11.6);
    d.x = kar(1250, 560, g); if (g < 1) { yuru(d, t, 1.1, 1 - g); d.don = -0.4; }
    s.hemsire.x = kar(680, 820, gecis(t, 10.6, 11.4));
    return s;
  }, function (ctx, t) { rozet(ctx, 600, 420, 'ANESTEZİ UZMANI', '#3e6fb0', belir(t, 12.0), -3, 0.82); }),
  // S5 — "Ne oldu?" (doktor) / "Çocuk uyuşmuyor!" (hemşire, balon)
  odaCekim(14.0, 17.5, KD(600, 1150, 1000, 1.08, 0.03), t => {
    const s = doktorlu(t); s.hemsire.goz = { tip: 'acik', bak: [-0.8, 0] };
    kolProgrami(s.hemsire, t, [[15.2, 17.3, [-1.9, 1.3], null, 70, null, 'isaret']]);
    s.cocuk.agiz = { acik: 0, gulum: 0.45 }; s.cocuk.goz = { tip: 'acik', bak: [0.6, -0.2] };
    return s;
  }, function (ctx, t) {
    balon(ctx, this.k, this.s.hemsire, 760, 400, 520, 150, zarf(t, 15.15, 17.4), 'Çocuk uyuşmuyor!', null, 52);
  }),
  // S6 — anlatıcı: "Ama ne kadar vücut uyuşmuyor ya!"
  masaCekim(17.5, 19.3, KD(540, 1000, 900, 1.25, 0.03)),
  // S7 — "Adam kara kara düşündü. Ezine peyniri gibi oldu, bembeyaz oldu."
  odaCekim(19.3, 23.0, KD(560, 960, 900, 1.6, 0.04), t => {
    const s = doktorlu(t, gecis(t, 20.9, 22.0)), d = s.doktor;
    d.goz = { tip: t < 20.9 ? 'bezgin' : 'genis', bak: [0.2, -0.4] }; d.kas = { yuk: t < 20.9 ? -0.2 : 1, kiz: t < 20.9 ? 0.6 : 0 };
    d.elB = [0.35, 0.25]; d.elTipB = 'yumruk';                // eli çenede
    return s;
  }, function (ctx, t) {
    dusunceBulutu(ctx, 820, 330, 300, 220, [690, 520], belir(t, 19.6) * (1 - gecis(t, 20.7, 21.0)), c => yaziKonturlu(c, '. . .', 0, -10, 80, KONTUR, 0));
    rozet(ctx, 540, 330, 'BEMBEYAZ!', '#8a8e98', belir(t, 21.5), -3, 0.9);
  }),
  // S8 — "Dolaptan yeşili getirin." → doktor dolabı gösterir, yeşil şişe parlar
  odaCekim(23.0, 25.6, KD(700, 1150, 1000, 1.05, 0.03), t => {
    const s = doktorlu(t, 0.6), d = s.doktor; s.hemsire.x = 860;
    sert(d); kolProgrami(d, t, [[23.3, 25.6, null, [2.05, 1.25], null, 75, null, 'isaret']]);
    s.hemsire.goz = { tip: 'genis', bak: [-0.8, 0] }; s.hemsire.kas = { yuk: 1, kiz: 0 };
    return s;
  }, function (ctx, t) { rozet(ctx, 760, 400, 'YEŞİL!', '#4cae4c', belir(t, 24.0), 3, 0.95); },
  t => ({ isik: gecis(t, 23.8, 24.4) })),
  // S9 — hemşireler itiraz eder: "Hocam, emin misiniz?" / "Çocuk daha ufak!" / "Yapmayın!"
  odaCekim(25.6, 30.8, KD(630, 1150, 1020, 0.86, 0.03), t => {
    const s = doktorlu(t, 0.3); s.doktor.x = 520; s.hemsire.x = 760;
    s.hemsire2 = hemsirePoz(t, 1010, 1); s.hemsire2.esyaB = yesilSise; s.hemsire2.elB = [1.2, 1.6]; s.hemsire2.elTipB = 'yumruk';
    for (const h of [s.hemsire, s.hemsire2]) { h.kas = { yuk: 1, kiz: 0 }; h.goz = { tip: 'genis', bak: [-0.8, 0] }; }
    kolProgrami(s.hemsire, t, [[29.9, 30.8, [-1.95, 1.0], null, -45, null, 'acik']]);
    sert(s.doktor); s.ter = gecis(t, 28.8, 29.4);
    s.cocuk.goz = { tip: 'genis', bak: [0.8, 0] }; s.cocuk.kas = { yuk: 1, kiz: 0 }; s.cocuk.agiz = { acik: 0, gulum: -0.2 };
    return s;
  }, function (ctx, t) {
    balon(ctx, this.k, this.s.hemsire, 640, 360, 560, 210, zarf(t, 27.3, 28.7), 'Hocam,', 'emin misiniz?', 50);
    balon(ctx, this.k, this.s.hemsire2, 700, 380, 540, 150, zarf(t, 28.75, 29.95), 'Çocuk daha ufak!', null, 50);
    balon(ctx, this.k, this.s.hemsire, 640, 380, 400, 150, zarf(t, 29.98, 30.8), 'Yapmayın!', null, 56);
  }, t => ({ siseYok: true })),
  // S10 — "Yeşili getirin!" … "Yeşili bana bir koydu."
  odaCekim(30.8, 33.5, KD(420, 1150, 1000, 1.25, 0.04), t => {
    const s = doktorlu(t, 0.3), d = s.doktor; d.x = kar(560, 500, gecis(t, 32.0, 32.4)); sert(d);
    kolProgrami(d, t, [[30.9, 32.0, null, [2.05, 1.25], null, 75, null, 'isaret'], [32.1, 33.5, [-1.95, 2.6], null, -60, null, 'yumruk']]);
    if (t > 32.0) d.esyaA = enjektor('#6ad06a');
    s.cocuk.goz = { tip: t > 32.6 ? 'sikik' : 'genis', bak: [0.8, 0] }; s.cocuk.kas = { yuk: 1, kiz: 0 }; s.cocuk.agiz = { acik: 0, gulum: -0.3 }; s.ter = 1;
    return s;
  }, function (ctx, t) { rozet(ctx, 330, 420, 'YEŞİL', '#4cae4c', belir(t, 32.6), -4, 0.85); }, t => ({ siseYok: true })),
  // S11 — anlatıcı: "***, koyar o koyarsın!"
  masaCekim(33.5, 35.3, KD(540, 1000, 900, 1.35, 0.03)),
  // S12 — "Ben bir anda felç!" → sedyede kaskatı
  sedyeCekim(35.3, 36.5, KD(520, 1200, 1050, 1.15, 0.03), (c, d, t) => { c.goz = { tip: 'genis', bak: [0, 0] }; c.agiz = { acik: 0.05, sekil: 'O', gulum: -0.3 }; },
    function (ctx, t) { rozet(ctx, 540, 520, 'FELÇ!', '#d9534f', belir(t, 35.6), -4, 1.1); }, false),
  // S13 — doktor: "Ameliyata gidiyorum ha. Ölümle cebelleşeceğim."
  sedyeCekim(36.5, 40.9, KD(560, 1150, 1000, 1.02, 0.03), (c, d, t) => { d.kas = { yuk: 0.6, kiz: 0 }; if (t > 39.5) { d.goz = { tip: 'yari', bak: [-0.6, 0.4] }; } }),
  // S14 — "Bunu diyor: File vursam fil devrilir." → düşünce bulutunda fil devrilir
  sedyeCekim(40.9, 43.42, KD(700, 1000, 1000, 1.35, 0.04), (c, d, t) => { d.goz = { tip: 'mutlu', bak: [-0.6, 0.4] }; d.agiz.gulum = 0.5; },
    function (ctx, t) {
      dusunceBulutu(ctx, 420, 360, 520, 360, [610, 640], belir(t, 41.2), c => fil(c, -20, 10, 0.9, derece(80) * gecis(t, 42.4, 43.0)));
    }),
  // S15 — anlatıcı: "Ya ***, böyle mi moral veriyorsun hastaya?"
  masaCekim(43.42, 46.24, KD(540, 1000, 900, 1.25, 0.03)),
  // S16 — çocuk sedyede: "Sedyedeyim ya!"
  sedyeCekim(46.24, 47.8, KD(380, 1200, 1050, 1.5, 0.03), (c, d, t) => { c.goz = { tip: 'bezgin', bak: [0.3, -0.5] }; c.kas = { yuk: -0.2, kiz: 0.7 }; }, null, false),
  // S17 — anlatıcı: "Şişman adam toplumun 'freak show'udur. Kimse önemsemez: o adamın duyguları var mı?"
  masaCekim(47.8, 53.6, KD(540, 1000, 900, 1.15, 0.05), function (ctx, t) { kalpler(ctx, 540, 380, t, 52.4, belir(t, 52.4)); }),
];

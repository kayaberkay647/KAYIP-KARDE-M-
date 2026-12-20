// EVİN DENEĞİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı (baba). Anlatım cümlelerinde ağızlar kapalı; babanın ağzı yalnız kendi sözünde
// ("Lan benim midemle çöp bir mi?") oynar. Eşin ve oğlun sözleri (anlatıcı aktarır) balonda görünür, ağızları kapalı.
const BABA_S = [[26.86, 28.62]];
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const yuzHareket = (p, t, k = 0.9) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 420, h = 200) {
  if (olcek <= 0.01) return;
  const [x, y] = ekrana(k, kaynak);
  konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.25, y + dy * 0.25, olcek, icerik);
}
const yazi = (metin, renk = '#2e2420', boy = 50) => c => yaziKonturlu(c, metin, 0, 4, boy, renk, 0);
const yazi2 = (s1, s2, renk = '#2e2420', boy = 46) => c => { yaziKonturlu(c, s1, 0, 4 - boy * 0.56, boy, renk, 0); yaziKonturlu(c, s2, 0, 4 + boy * 0.56, boy, renk, 0); };
const pencere = (t, a, b, g = 0.35) => Math.min(belir(t, a, g), b === undefined ? 1 : 1 - gecis(t, b - 0.25, b));
const denekRozet = (ctx, k, p, t, t0, metin = 'DENEK') => { const [x, y] = ekrana(k, kafaDunya(p, 0, -1.75)); rozet(ctx, x, y, metin, '#e0443a', belir(t, t0), -4, 0.85 * k.z); };

// ---------------------------------------------------------------- pozlar
const BX = 400, EX = 900, OX = 740;
function babaMasa(t) {
  const p = oturan(BX, DNK.oturak, 92, t, 0.4);
  Object.assign(p, { agiz: agizL(t, BABA_S, { acik: 0, gulum: 0.1 }), goz: { tip: 'acik', bak: [0.4, 0.1] }, kas: { yuk: 0.3, kiz: 0 }, don: 0.15 });
  yuzHareket(p, t); p.elA = [-0.8, 1.95]; p.elB = [0.8, 1.95]; p.elTipA = p.elTipB = 'acik';
  return p;
}
function esPoz(x, zemin, t) {
  const p = kisi(x, zemin, 88, t, 1.3);
  Object.assign(p, { agiz: { acik: 0, gulum: 0.35 }, goz: { tip: 'acik', bak: [-0.7, 0.1] }, kas: { yuk: 0.4, kiz: 0 }, don: -0.25 });
  return p;
}
function ogulPoz(x, zemin, t) {
  const p = kisi(x, zemin, 90, t, 2.1, 0.62);
  Object.assign(p, { agiz: { acik: 0, gulum: 0.4 }, goz: { tip: 'acik', bak: [-0.7, -0.2] }, kas: { yuk: 0.5, kiz: 0 }, don: -0.2 });
  return p;
}
// mutfak: o = {es, ogul, masa(t)}; ayar(baba, es, ogul, t)
function mutfakCekim(a, b, kam, o, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); dnkMutfak(ctx, t);
      const m = babaMasa(t), e = o.es ? esPoz(o.esX || EX, DNK.zemin, t) : null, g = o.ogul ? ogulPoz(o.ogulX || OX, DNK.zemin, t) : null;
      if (ayar) ayar(m, e, g, t);
      sandalyeArka(ctx, BX);
      if (e) insanCiz(ctx, KARAKTER.es, e, t);
      insanCiz(ctx, KARAKTER.baba, m, t);
      dnkMasa(ctx, t, o.masa ? o.masa(t) : {});
      if (g) insanCiz(ctx, KARAKTER.ogul, g, t);
      ctx.restore(); this.k = k; this.m = m; this.e = e; this.g = g;
    },
    arayuz: ek || (() => { }),
  };
}
// salon (kış): baba koltukta; eş sağda; çöp kovası
const KX = 400, SEX = 820;
function babaKoltuk(t) {
  const p = oturan(KX, SLN.oturak, 92, t, 0.4);
  Object.assign(p, { agiz: agizL(t, BABA_S, { acik: 0, gulum: 0.1 }), goz: { tip: 'acik', bak: [0.5, 0.05] }, kas: { yuk: 0.3, kiz: 0 }, don: 0.15 });
  yuzHareket(p, t);
  return p;
}
function salonCekim(a, b, kam, o, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); salonKis(ctx, t);
      if (o.kova) copKovasi(ctx, 1000, SLN.zemin, o.kova(t));
      const m = babaKoltuk(t), e = o.es ? esPoz(o.esX ? o.esX(t) : SEX, SLN.zemin, t) : null;
      if (ayar) ayar(m, e, t);
      koltukArka(ctx, KX);
      insanCiz(ctx, KARAKTER.baba, m, t); koltukOn(ctx, KX);
      if (e) insanCiz(ctx, KARAKTER.es, e, t);
      ctx.restore(); this.k = k; this.m = m; this.e = e;
    },
    arayuz: ek || (() => { }),
  };
}
// mutfakta ayakta baba (son iki çekim): oğul masada oturur
function ayaktaCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); dnkMutfak(ctx, t);
      const g = oturanC(330, DNK.oturak - 10, 90, t, 2.1, 0.62);
      Object.assign(g, { agiz: { acik: 0, gulum: 0.2 }, goz: { tip: 'acik', bak: [0.6, -0.2] }, kas: { yuk: 0.4, kiz: 0 }, don: 0.2 });
      g.elA = [-0.7, 1.7]; g.elB = [0.7, 1.7]; g.elTipA = g.elTipB = 'acik';
      const e = esPoz(560, DNK.zemin, t), m = kisi(930, DNK.zemin, 92, t, 0.6);
      Object.assign(m, { agiz: { acik: 0, gulum: 0.2 }, goz: { tip: 'acik', bak: [-0.6, 0.05] }, kas: { yuk: 0.3, kiz: 0 }, don: -0.25 });
      yuzHareket(m, t);
      if (ayar) ayar(m, e, g, t);
      sandalyeArka(ctx, 330, DNK.oturak - 10);
      insanCiz(ctx, KARAKTER.es, e, t);
      insanCiz(ctx, KARAKTER.ogul, g, t);
      dnkMasa(ctx, t, {});
      insanCiz(ctx, KARAKTER.baba, m, t);
      ctx.restore(); this.k = k; this.m = m; this.e = e; this.g = g;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.5 6.4 9.0 13.2 16.8 19.7 23.3 26.6 30.2 34.0 37.1 41.0 44.4 · süre 49.3
const CEKIMLER = [
  // S1 — "Bir şey bozulmuş mu diye canlı bir insanın üstünde denenir mi ya?" (babanın başında DENEK rozeti)
  mutfakCekim(0, 3.5, KD(540, 1080, 980, 0.98, 0.03), { es: true, ogul: false, esX: 980 }, (m, e, g, t) => {
    e.x = kar(1120, 900, yumusak(aralik(t, 0.4, 2.6))); if (t < 2.6) yuru(e, t, 1.6, 1 - aralik(t, 2.2, 2.6));
    e.elA = [-0.95, 1.55]; e.elTipA = 'acik'; e.esyaA = eldeYogurt;
    m.goz = { tip: 'acik', bak: [0.7, 0.05] };
  }, function (ctx, t) {
    kart(ctx, 540, 250, 660, 150, '#2f7a72', 'EVİN DENEĞİ', null, belir(t, 0.15), -2);
    denekRozet(ctx, this.k, this.m, t, 1.4);
  }),
  // S2 — eş kâseyi uzatır: "Bak bakalım, yoğurt bozulmuş mu?"
  mutfakCekim(3.5, 6.4, KD(620, 1060, 1000, 1.3, 0.03), { es: true }, (m, e, g, t) => {
    kolProgrami(e, t, [[3.5, 6.4, [-2.6, 1.0], null, 0, null, 'acik']]); e.esyaA = eldeYogurt; e.goz = { tip: 'acik', bak: [-0.8, 0.1] }; e.agiz.gulum = 0.6;
    m.goz = { tip: 'acik', bak: [0.6, 0.3] }; m.kas = { yuk: 0.6, kiz: 0 };
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.e, 0.2, -0.8), -250, -320, pencere(t, 3.7), yazi2('Bak bakalım,', 'yoğurt bozulmuş mu?', '#2e2420', 54), 560, 240);
    denekRozet(ctx, this.k, this.m, t, -1);
  }),
  // S3 — baba koklar: "Bak, koklayın; ekşi değilse atın."
  mutfakCekim(6.4, 9.0, KD(470, 1010, 980, 1.7, 0.03), { es: true, esX: 760 }, (m, e, g, t) => {
    e.elA = [-1.7, 0.1]; e.elTipA = 'acik'; e.elAciA = derece(-10); e.esyaA = eldeYogurt; e.goz = { tip: 'acik', bak: [-0.8, 0.2] };
    m.basEgim = 6; m.goz = { tip: 'yari', bak: [0.6, 0.5] }; m.kas = { yuk: -0.2, kiz: 0.5 }; m.agiz = { acik: 0, gulum: -0.3 };
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, [this.e.x - 1.7 * this.e.R, this.e.y - 0.1 * this.e.R]);
    kokuDalga(ctx, x - 10, y - 40, t, belir(t, 6.6));
  }),
  // S4 — "Geçen önüme kaju getirdiler. Bir b*kluk var, anladım." (eş ve oğul bekler; babanın kaşı kalkar)
  mutfakCekim(9.0, 13.2, KD(540, 1080, 980, 1.0, 0.03), { es: true, ogul: true, masa: t => ({ kaju: belir(t, 9.6), kajuX: 470 }) }, (m, e, g, t) => {
    g.goz = { tip: 'acik', bak: [-0.7, 0.2] }; e.goz = { tip: 'acik', bak: [-0.8, 0.1] };
    if (t < 9.7) { kolProgrami(g, t, [[9.0, 9.9, [-1.6, 1.3], null, 0, null, 'acik']]); }
    m.goz = { tip: t > 10.8 ? 'yari' : 'acik', bak: t > 10.8 ? [0.7, 0] : [0.3, 0.5] }; if (t > 10.8) m.kas = { yuk: -0.4, kiz: 0.6 };
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.m, 0, -1.9));
    dusunceBulutu(ctx, x - 40, y - 120, 220, 170, [x - 10, y + 60], belir(t, 10.9), c => yaziKonturlu(c, '?!', 0, 6, 90, '#e0443a', 5));
  }),
  // S5 — telefonda video: "Instagram'da bir video izlemişler. Kajunun içinden kurt çıkıyor."
  { a: 13.2, b: 16.8, kam: KD(540, 960, 960, 1.0, 0.04), dunya(ctx, t, L, u) { ctx.save(); kamera(ctx, this.kam(u)); telefonKaju(ctx, t, 15.3); ctx.restore(); }, arayuz() { } },
  // S6 — "Ne olur ne olmaz diye bana yedirdiler." (baba kajuyu ağzına götürür; eş ve oğul izler)
  mutfakCekim(16.8, 19.7, KD(560, 1060, 990, 1.18, 0.03), { es: true, ogul: true, masa: t => ({ kaju: 0.8, kajuX: 470 }) }, (m, e, g, t) => {
    kolProgrami(m, t, [[17.0, 19.7, null, [0.4, -0.55], null, 0, null, 'yumruk']]); if (t > 17.3) m.esyaB = eldeKaju;
    const yer = aralik(t, 18.6, 19.0); m.goz = { tip: yer > 0 ? 'kapali' : 'acik', bak: [0.3, 0.4] }; m.agiz = { acik: yer > 0 ? 0.25 * Math.abs(Math.sin(t * 9)) : 0, gulum: -0.2 };
    e.goz = g.goz = { tip: 'genis', bak: [-0.7, 0.1] }; e.kas = g.kas = { yuk: 0.8, kiz: 0 };
    g.elA = [-0.2, 1.1]; g.elB = [0.2, 1.1]; g.elTipA = g.elTipB = 'yumruk';
  }, function (ctx, t) { denekRozet(ctx, this.k, this.m, t, 17.2); }),
  // S7 — kış, salon: "En acısını bu kış yaşadım ama. Hanım böyle yaptı." (eş mandalina kâsesiyle gelir)
  salonCekim(19.7, 23.3, KD(540, 1090, 980, 0.98, 0.03), { es: true, esX: t => kar(1150, SEX, yumusak(aralik(t, 21.6, 23.2))), kova: () => 0 }, (m, e, t) => {
    if (t < 23.2) yuru(e, t, 1.6, 1 - aralik(t, 22.8, 23.2)); e.elA = [-0.95, 1.55]; e.elTipA = 'acik'; e.esyaA = eldeMandalina;
    e.agiz.gulum = 0.1;
  }, (ctx, t) => kart(ctx, 540, 250, 500, 140, '#4a6a9a', 'BU KIŞ', null, belir(t, 19.9), -2)),
  // S8 — "Mandalinaları yemiyorsan çöpe atıyorum!" (kova kapağı açılır)
  salonCekim(23.3, 26.6, KD(640, 1080, 1000, 1.2, 0.03), { es: true, kova: t => yumusak(aralik(t, 24.3, 24.9)) }, (m, e, t) => {
    kolProgrami(e, t, [[23.3, 26.6, [1.4, 1.2], null, 0, null, 'acik']]); e.esyaA = eldeMandalina; e.goz = { tip: 'acik', bak: [-0.8, 0] }; e.kas = { yuk: 0.6, kiz: 0 }; e.agiz.gulum = 0.4; e.don = 0;
    m.goz = { tip: 'genis', bak: [0.7, 0] }; m.kas = { yuk: 0.8, kiz: 0 };
  }, function (ctx, t) { balon(ctx, this.k, kafaDunya(this.e, -0.3, -0.8), -150, -340, pencere(t, 23.4), yazi2('Mandalinaları yemiyorsan', 'çöpe atıyorum!', '#2e2420', 52), 700, 240); }),
  // S9 — baba sinirli: "Lan benim midemle çöp bir mi?" (ağzı oynar)
  salonCekim(26.6, 30.2, KD(420, 1000, 1080, 1.55, 0.03), {}, (m, e, t) => {
    m.goz = { tip: 'acik', bak: [0, 0.05] }; m.kas = { yuk: -0.5, kiz: 1 }; m.don = 0;
    kolProgrami(m, t, [[26.8, 29.8, [-1.5, 0.6], [1.5, 0.6], -30, 30, 'acik', 'acik']]);
  }, function (ctx, t) { mideCop(ctx, 540, 380, 0.85, belir(t, 27.5)); }),
  // S10 — "Geldi geçen, muzu soymuş, kararmış bir tarafı. Şunu bir ısırsana." (baba gazete okur)
  salonCekim(30.2, 34.0, KD(560, 1080, 990, 1.1, 0.03), { es: true, esX: t => kar(1150, 760, yumusak(aralik(t, 30.4, 32.2))) }, (m, e, t) => {
    if (t < 32.2) yuru(e, t, 1.6, 1 - aralik(t, 31.8, 32.2));
    kolProgrami(e, t, [[32.3, 34.0, [-1.9, 0.5], null, 0, null, 'yumruk']]); e.esyaA = eldeMuz(0); e.agiz.gulum = 0.6;
    if (t < 31.9) e.elA = [-1.0, 1.6], e.elTipA = 'yumruk';
    m.onKol = gazete; m.elA = [-1.2, 1.75]; m.elB = [1.2, 1.75]; m.elTipA = m.elTipB = 'yumruk';
    m.goz = { tip: 'yari', bak: t > 32.4 ? [0.7, 0.1] : [0, 0.6] };
  }, function (ctx, t) { balon(ctx, this.k, kafaDunya(this.e, 0, -0.8), -90, -300, pencere(t, 33.1), yazi('Şunu bir ısırsana!', '#2e2420', 56), 540, 180); }),
  // S11 — "Isırdım." · "İyi ki varsın canım!" dedi, gitti.
  salonCekim(34.0, 37.1, KD(560, 1050, 1000, 1.3, 0.03), { es: true, esX: t => kar(700, 1250, yumusak(aralik(t, 35.6, 37.1))) }, (m, e, t) => {
    const isir = yumusak(aralik(t, 34.1, 34.4));
    m.onKol = gazete; m.elA = [-1.2, 1.75]; m.elTipA = 'yumruk';
    m.elB = karN([1.2, 1.75], [0.55, -0.6], isir * (1 - gecis(t, 35.0, 35.4))); m.elTipB = 'yumruk';
    m.agiz = { acik: t > 34.2 && t < 34.9 ? 0.3 * Math.abs(Math.sin(t * 9)) : 0, gulum: -0.1 };
    e.elA = isir > 0.2 ? [-0.9, 1.6] : [-1.9, 0.5]; e.elTipA = 'yumruk'; if (isir < 0.5) e.esyaA = eldeMuz(0);
    if (isir >= 0.5 && t < 35.2) m.esyaB = eldeMuz(1);
    gul(e, t, 0.5); e.agiz = { acik: 0, gulum: 0.9 };
    if (t > 35.6) { yuru(e, t, 1.6, 1); e.don = 0.4; }
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.e, 0, -0.8), -60, -300, pencere(t, 34.5, 36.4), yazi('İyi ki varsın canım!', '#2e2420', 56), 580, 180);
    const [x, y] = ekrana(this.k, kafaDunya(this.e, 0.4, -1.2)); kalpler(ctx, x, y, t, 34.7, 1 - gecis(t, 36.2, 36.8));
  }),
  // S12 — "Muzun geri kalanını oğlana yedirdim. Oğlan da alıştı." (oğlun başında da rozet)
  mutfakCekim(37.1, 41.0, KD(560, 1080, 990, 1.05, 0.03), { ogul: true, ogulX: 760 }, (m, e, g, t) => {
    kolProgrami(m, t, [[37.2, 38.6, null, [2.8, 1.3], null, 0, null, 'yumruk']]); if (t < 38.4) m.esyaB = eldeMuz(1);
    kolProgrami(g, t, [[38.2, 41.0, [-0.2, -0.65], null, 0, null, 'yumruk']]); if (t > 38.4) g.esyaA = eldeMuz(sinirla(1 + aralik(t, 39.0, 40.6) * 0.0));
    const cig = t > 38.9 && t < 40.4; g.agiz = { acik: cig ? 0.25 * Math.abs(Math.sin(t * 8)) : 0, gulum: 0.2 }; g.goz = { tip: cig ? 'kapali' : 'acik', bak: [-0.5, 0] };
    m.goz = { tip: 'acik', bak: [0.8, 0.2] }; m.agiz.gulum = 0.5;
  }, function (ctx, t) { denekRozet(ctx, this.k, this.m, t, -1); denekRozet(ctx, this.k, this.g, t, 40.0, 'DENEK 2'); }),
  // S13 — "Geçen bir yerden organik bir domates buldum. Onlar da böyle eğri büğrü oluyor ya."
  ayaktaCekim(41.0, 44.4, KD(760, 1000, 1000, 1.25, 0.03), (m, e, g, t) => {
    kolProgrami(m, t, [[41.1, 44.4, [-1.5, 0.9], null, 0, null, 'yumruk']]); m.esyaA = eldeOrganik; m.goz = { tip: 'acik', bak: [-0.6, -0.2] }; m.agiz.gulum = 0.6;
  }, function (ctx, t) {
        buyutec(ctx, 560, 470, 1.35, belir(t, 42.9), c => { c.fillStyle = '#fbe8d8'; c.fillRect(-100, -100, 200, 200); organikDomates(c, 0, 4, 2.2); });
  }),
  // S14 — oğul annesine: "Bu ne biçim domates? Ya, bunu babam yesin!" (baba rozetle kalakalır)
  ayaktaCekim(44.4, 49.3, KD(620, 1060, 1000, 1.05, 0.03), (m, e, g, t) => {
    g.goz = { tip: 'acik', bak: [0.6, -0.3] }; kolProgrami(g, t, [[44.6, 49.3, null, [0.7, 1.05], null, 0, null, 'yumruk']]); g.esyaB = eldeOrganik;
    e.goz = { tip: 'acik', bak: [-0.6, 0.3] }; e.don = -0.2;
    const kal = gecis(t, 46.6, 47.2); m.goz = { tip: kal > 0.5 ? 'genis' : 'acik', bak: [-0.6, 0.1] }; m.kas = { yuk: kar(0.3, 0.9, kal), kiz: 0 }; m.agiz = { acik: 0, gulum: kar(0.2, -0.35, kal) };
  }, function (ctx, t) {
    balon(ctx, this.k, kafaDunya(this.g, 0.3, -0.8), 180, -320, pencere(t, 45.5, 46.45), yazi('Bu ne biçim domates?', '#2e2420', 54), 600, 180);
    balon(ctx, this.k, kafaDunya(this.g, 0.3, -0.8), 180, -320, pencere(t, 46.45), yazi('Ya, bunu babam yesin!', '#2e2420', 54), 600, 180);
    denekRozet(ctx, this.k, this.m, t, 47.0);
    const [x, y] = ekrana(this.k, kafaDunya(this.m, 0.9, -0.5)); damla(ctx, x, y + 30 * aralik(t, 47.4, 49.3), 26, '#8fd3f4', belir(t, 47.3));
  }),
];

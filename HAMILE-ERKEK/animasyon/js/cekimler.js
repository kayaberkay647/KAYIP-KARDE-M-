// HAMİLE ERKEK — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- sahnedeki komedyen: ses + pürüzsüz baş hareketi, elde mikrofon
const SAHNE_Z = 1560;
function komedyenPoz(t, x = 540, R = 118) {
  const i = kareNo(t), ag = sesAgiz(t, 1.05);
  ag.gulum = 0.1 + YUZ.gul[i] * 0.4;
  const p = kisi(x, SAHNE_Z + 70, R, t, 0.4);
  Object.assign(p, {
    basEgim: YUZ.egim[i] * 1.4, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i] * 0.7, basX: YUZ.don[i] * 0.03,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.3, 0] }, kas: { yuk: 0.25, kiz: 0.2 }, agiz: ag, kirp: YUZ.kirp[i] === '1',
    elB: [0.5, 0.7], elTipB: 'yumruk', esyaB: mikrofonEl, elA: [-1.05, 3.2],
  });
  return p;
}
function sahneCekim(a, b, kam, ayar, ek, sahneRenk) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      standupSahne(ctx, t, sahneRenk);
      const p = komedyenPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.komedyen, p, t);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
// alıntı: anlatıcının sesinden ağız, yalnız verilen aralıklarda (aynı cinsiyetten karakter için)
const alintiAgizL = (t, L, kapali = { acik: 0, gulum: 0 }) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
// Tek ses (erkek komedyen). Sahnede komedyenin ağzı kendi sesiyle oynar. Hikâyede "hamile" koca yalnız kendi
// alıntı sözlerinde konuşur (aynı ses, aynı cinsiyet); anlatım dış sestir. Eşin hiç sözü yok, ağzı kapalıdır.
const SAHNE_RENK = ['#3a2c52', '#4e3c6a', '#2a2040'];       // mor perde
const ADAM_SATIR = [[22.44, 24.32], [28.78, 32.14], [33.1, 37.52], [39.92, 43.64], [45.68, 47.26]];
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);
function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz.call(this, ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
const GOBEK_ADAM = gobek(KARAKTER.komedyen.ust.renk, KARAKTER.komedyen.ust.isik, 1.0);
const GOBEK_ES = gobek('#f0dcc0', '#fbf0e0', 0.95);
function adam(t, x, zemin, yon = 1, gulum = 0.2, R = 100) {
  const i = kareNo(t), p = kisi(x, zemin, R, t, 0.6);
  Object.assign(p, { don: 0.22 * yon, basEgim: konusuyor(t, ADAM_SATIR) ? YUZ.egim[i] : p.basEgim, goz: { tip: 'acik', bak: [0.7 * yon, 0] }, kas: { yuk: 0.25, kiz: 0 },
    agiz: alintiAgizL(t, ADAM_SATIR, { acik: 0, gulum }) });
  return p;
}
function adamOturan(t, x, yon = 1, gulum = 0.2) {
  const i = kareNo(t), p = oturan(x, EV.oturak, 100, t, 0.6);
  Object.assign(p, { don: 0.22 * yon, basEgim: konusuyor(t, ADAM_SATIR) ? YUZ.egim[i] : p.basEgim, goz: { tip: 'acik', bak: [0.7 * yon, 0] }, kas: { yuk: 0.25, kiz: 0 },
    agiz: alintiAgizL(t, ADAM_SATIR, { acik: 0, gulum }), onKol: GOBEK_ADAM, elA: [-1.3, 2.7], elB: [1.3, 2.7] });
  return p;
}
function esPoz(t, x, zemin, yon = -1, gulum = 0.35) {
  const p = kisi(x, zemin, 96, t, 1.7);
  Object.assign(p, { don: 0.22 * yon, goz: { tip: 'acik', bak: [0.7 * yon, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum } });
  return p;
}
const kciz = (ctx, ad, p, t) => insanCiz(ctx, KARAKTER[ad], p, t);
const aglar = p => { p.goz = { tip: 'kapali' }; p.kas = { yuk: 0.95, kiz: 0 }; p.agiz = Object.assign(p.agiz, { gulum: -0.7 }); };
function gozYaslari(ctx, k, p, t, alfa) {
  if (alfa <= 0.01) return;
  for (const sg of [-1, 1]) { const u = ((t * 0.9) + (sg > 0 ? 0.5 : 0)) % 1; const [x, y] = ekrana(k, kafaDunya(p, sg * 0.4, 0.3 + u * 0.6)); damla(ctx, x, y, 28, '#8fd3f4', alfa * Math.sin(u * Math.PI)); }
}
function ikonBalon(ctx, x, y, r, olcek, ciz) {          // sahnede beliren yuvarlak simge kartı
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  daire(ctx, 0, 0, r, '#ffffff', 7); ciz(ctx); ctx.restore();
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 5.06 11.9 15.2 17.4 21.75 25.3 28.6 32.7 38.9 44.4 47.9 · süre 50.6 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — sahne: "Erkeğin hamile olduğunu düşünelim. Çift çizik testi, aşerme, doğum…" + başlık
  sahneCekim(0, 5.06, KD(540, 940, 960, 1.25, 0.04), (p, t) => {
    kolProgrami(p, t, [[0.6, 2.4, [-1.5, 0.9], null, -30, null, 'acik'], [3.3, 5.0, [-1.6, 0.2], null, -10, null, 'isaret']]);
  }, (ctx, t) => {
    kart(ctx, 540, 230, 620, 150, '#7a2e3a', 'HAMİLE ERKEK', null, belir(t, 0.15), -2);
    ikonBalon(ctx, 230, 470, 95, belir(t, 3.4), c => testCubugu(c, 0, 80, 0.62, 2, 0.5));
    ikonBalon(ctx, 540, 500, 95, belir(t, 3.95), c => { erik(c, -28, -6, 0.75); karpuz(c, 30, 10, 0.5); });
    ikonBalon(ctx, 850, 470, 95, belir(t, 4.45), c => bebekCiz(c, -14, 6, 52, 'mutlu', t));
  }, SAHNE_RENK),

  // S2 — banyo: "Bak, erkek o testi bir buçuk metre öteye koyar, buradan böyle… tutturmaya çalışır."
  cekim(5.06, 11.9, KD(540, 1150, 1000, 0.95, 0.03), function (ctx, t) {
    banyo(ctx, t);
    testBardak(ctx, 840, BNY.zemin, 1.0);
    const yur = aralik(t, 6.3, 7.5);
    const p = adam(t, kar(700, 250, yur), BNY.zemin, yur > 0 && yur < 1 ? -1 : 1, 0.4);
    if (t < 6.3) { p.elB = [1.6, 1.6]; p.elTipB = 'isaret'; p.elAciB = derece(120); p.goz.bak = [0.7, 0.7]; }
    if (yur > 0 && yur < 1) yuru(p, t, 1.0, 0.6);
    if (t > 7.6) { p.elA = [-1.35, 2.55]; p.elB = [1.35, 2.55]; p.goz = { tip: 'yari', bak: [0.9, 0.3] }; p.kas = { yuk: -0.3, kiz: 0.6 }; p.agiz = { acik: 0, gulum: 0.1 }; p.basEgim = 6; }
    if (t > 10.9) { p.goz = { tip: 'genis', bak: [0.9, 0.3] }; p.kas = { yuk: 0.6, kiz: 0 }; }
    kciz(ctx, 'komedyen', p, t); return { p };
  }, function (ctx, t) {
    const [x0, y] = ekrana(this.k, [300, BNY.zemin + 260]), [x1] = ekrana(this.k, [840, 0]);
    olcuOku(ctx, x0, x1, y, belir(t, 7.0));
    const [hx, hy] = ekrana(this.k, [840, BNY.zemin - 170]);
    nisangah(ctx, hx, hy, kar(150, 80, gecis(t, 8.0, 9.6)), zarfAc(t, 7.95, 11.9, 0.3, 0.2), t > 10.9 ? 1 : 0);
  }),

  // S3 — "Sonra tutturduğuna sevinir, pozitif çıktığının bir önemi yok."
  cekim(11.9, 15.2, KD(470, 1080, 990, 1.2, 0.03), function (ctx, t) {
    banyo(ctx, t);
    testBardak(ctx, 840, BNY.zemin, 1.0);
    const p = adam(t, 330, BNY.zemin, 1, 0.9);
    p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.5, kiz: 0 }; p.agiz = { acik: 0, gulum: 1 };
    const zip = Math.abs(Math.sin((t - 12.0) * 4.2)) * zarfAc(t, 12.1, 15.0, 0.2, 0.3);
    p.y -= 18 * zip; p.elA = [-1.6, -2.2]; p.elB = [1.6, -2.2]; p.elTipA = p.elTipB = 'yumruk';
    kciz(ctx, 'komedyen', p, t); return { p };
  }, function (ctx, t) {
    konfeti(ctx, t, 12.1, 0.9);
    rozet(ctx, 330, 300, 'TUTTURDU!', '#5fb84a', belir(t, 12.3), -5, 1.05);
    const s = belir(t, 13.7);
    if (s > 0.01) {
      ctx.save(); ctx.translate(820, 470); ctx.scale(s, s);
      ctx.beginPath(); ctx.roundRect(-150, -170, 300, 340, 28); boya(ctx, '#ffffff', KONTUR, 7);
      testCubugu(ctx, 0, 110, 0.95, 2, 0); yaziKonturlu(ctx, 'POZİTİF', 0, 150, 46, '#e5383b', 6);
      ctx.restore();
    }
  }),

  // S4 — sahne: kahkaha
  sahneCekim(15.2, 17.4, KD(540, 960, 960, 1.15, 0.03), (p, t) => {
    p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.9 }; p.elA = [-1.2, 2.2];
  }, null, SAHNE_RENK),

  // S5 — "İşte kadın ne aşeriyor? Erik, karpuz… mevsimsel meyvelerden."
  cekim(17.4, 21.75, KD(470, 1110, 1000, 1.05, 0.03), function (ctx, t) {
    salon(ctx, t); kanepeArka(ctx);
    const e = oturan(380, EV.oturak, 96, t, 1.7);
    Object.assign(e, { don: 0.1, goz: { tip: 'yari', bak: [0.7, -0.6] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.5 }, onKol: GOBEK_ES, elA: [-0.7, 2.2], elB: [0.7, 2.6] });
    e.elTipA = e.elTipB = 'acik'; e.elAciA = derece(60); e.elAciB = derece(-60);
    kciz(ctx, 'es', e, t); kanepeOn(ctx); return { e };
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.o.e, 0.9, -1.1));
    dusunceBulutu(ctx, 730, 400, 460, 340, [hx, hy], belir(t, 18.2), c => {
      erik(c, -110, -10, 1.15 * belir(t, 19.1)); karpuz(c, 50, 10, 1.0 * belir(t, 19.5)); kiraz(c, 150, -30, 0.9 * belir(t, 20.4));
    });
  }),

  // S6 — "Erkek: Canım, gelirken iki kırmızı alır mısın?" — koca, karnı burnunda, kanepede telefonda
  cekim(21.75, 25.3, KD(420, 1090, 990, 1.15, 0.03), function (ctx, t) {
    salon(ctx, t); kanepeArka(ctx);
    const p = adamOturan(t, 380, 1, 0.4);
    p.elB = [0.62, -0.75]; p.elTipB = 'yumruk'; p.esyaB = cepTel; p.goz.bak = [0.6, -0.3];
    kolProgrami(p, t, [[22.5, 24.3, [-1.4, 1.2], null, -40, null, 'acik', null]]);
    kciz(ctx, 'komedyen', p, t); kanepeOn(ctx); return { p };
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.o.p, 0.9, -1.2));
    dusunceBulutu(ctx, 780, 420, 380, 320, [hx, hy], belir(t, 23.2), c => { sise(c, -45, 100, 0.85, KIRMIZI, -0.12); sise(c, 45, 100, 0.85, KIRMIZI, 0.12); });
  }),

  // S7 — "Velev ki kadın kırmızı bulamadı, sarı aldı." — eş kapıdan girer, sarı etiketliyi gösterir
  cekim(25.3, 28.6, KD(560, 1120, 1000, 0.95, 0.03), function (ctx, t) {
    salon(ctx, t, gecis(t, 25.3, 25.9)); kanepeArka(ctx);
    const p = adamOturan(t, 320, 1, 0.5); p.goz.bak = [0.9, 0]; p.elA = [-1.25, 2.6]; p.elB = [1.25, 2.6];
    if (t > 26.9) { p.goz = { tip: 'genis', bak: [0.9, 0] }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0.04, sekil: 'O', gulum: -0.3 }; }
    const yur = aralik(t, 25.5, 26.6);
    const e = esPoz(t, kar(1060, 790, yur), EV.zemin, -1, 0.5); if (yur > 0 && yur < 1) yuru(e, t, 1.0, 0.6);
    e.elB = [0.95, 2.3]; e.elTipB = 'yumruk'; e.esyaB = posetEl(SARI);
    e.elA = karN([-1.05, 3.3], [-1.55, 0.7], gecis(t, 26.7, 27.2)); e.elTipA = 'yumruk'; if (t > 26.8) e.esyaA = siseEl(SARI);
    kciz(ctx, 'komedyen', p, t); kanepeOn(ctx); kciz(ctx, 'es', e, t); return { p, e };
  }),

  // S8 — "Ben sana sarı mı dedim?!" — ağlamaklı öfke
  cekim(28.6, 32.7, KD(420, 1040, 980, 1.3, 0.03), function (ctx, t) {
    salon(ctx, t); kanepeArka(ctx);
    const p = adamOturan(t, 380, 1, -0.5);
    p.kas = { yuk: 0.9, kiz: 0.4 }; p.goz = { tip: 'acik', bak: [0.9, 0] };
    kolProgrami(p, t, [[28.8, 30.0, null, [1.5, 0.6], null, 0, null, 'isaret'], [30.0, 32.3, [-1.45, 1.0], [1.45, 1.0], -40, 40, 'acik', 'acik']]);
    kciz(ctx, 'komedyen', p, t); kanepeOn(ctx);
    sise(ctx, 690, 1300, 0.9, SARI, 0.05);
    return { p };
  }, function (ctx, t) { gozYaslari(ctx, this.k, this.o.p, t, belir(t, 29.4)); }),

  // S9 — "Bak, benim her yerim şiş, buradan bakınca … görmüyorum."
  cekim(32.7, 38.9, KD(540, 1080, 990, 1.15, 0.03), function (ctx, t) {
    salon(ctx, t);
    const p = adam(t, 540, EV.zemin, 1, -0.3); p.onKol = GOBEK_ADAM; p.don = 0;
    p.kas = { yuk: 0.8, kiz: 0 };
    kolProgrami(p, t, [[33.1, 34.8, [-1.5, 2.3], [1.5, 2.3], -60, 60, 'acik', 'acik']]);
    if (t > 35.0) { p.goz = { tip: 'acik', bak: [0, 1] }; p.basY = 0.08 * gecis(t, 35.0, 35.5); p.elA = [-1.45, 1.9]; p.elB = [1.45, 1.9]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-20); p.elAciB = derece(20); }
    kciz(ctx, 'komedyen', p, t); return { p };
  }, function (ctx, t) {
    rozet(ctx, 820, 840, 'ŞİŞ!', '#e5383b', belir(t, 34.5), 6, 0.95);
    const al = zarfAc(t, 35.3, 38.8, 0.4, 0.3);
    if (al > 0) {
      const [gx, gy] = ekrana(this.k, kafaDunya(this.o.p, 0.42, 0.12)), [bx, by] = ekrana(this.k, [this.o.p.x + 0.35 * this.o.p.R, this.o.p.y + 1.45 * this.o.p.R]);
      bakisCizgisi(ctx, [gx, gy], [kar(gx, bx, Math.min(1, (t - 35.3) / 0.6)), kar(gy, by, Math.min(1, (t - 35.3) / 0.6))], al);
      rozet(ctx, bx + 120, by + 60, '?', '#7a2e3a', belir(t, 36.2), 8, 0.9);
    }
  }),

  // S10 — "Ben bu çocuğu yalnız başıma yapmadım ya! Beni yalnız bırakır mısın?" — eş çıkar gider
  cekim(38.9, 44.4, KD(560, 1110, 1000, 1.0, 0.03), function (ctx, t) {
    salon(ctx, t, gecis(t, 43.1, 43.6)); kanepeArka(ctx);
    const p = adamOturan(t, 320, 1, -0.4); p.kas = { yuk: 0.6, kiz: 0.7 };
    kolProgrami(p, t, [[39.95, 42.0, null, [1.6, 0.9], null, 0, null, 'isaret'], [42.15, 43.7, null, [1.4, 0.4], null, 10, null, 'acik']]);
    if (t > 42.1) { p.don = -0.25; p.goz = { tip: 'yari', bak: [-0.7, 0] }; p.basEgim = -8; }
    const yur = aralik(t, 43.1, 44.4);
    const e = esPoz(t, kar(700, 1080, yur), EV.zemin, yur > 0 ? 1 : -1, t > 39.95 && t < 42.1 ? -0.3 : 0.1);
    e.kas = { yuk: 0.7, kiz: 0 }; if (t > 42.2) { e.goz = { tip: 'bezgin', bak: [0.8, 0] }; }
    if (yur > 0 && yur < 1) yuru(e, t, 1.0, 0.6);
    kciz(ctx, 'komedyen', p, t); kanepeOn(ctx); kciz(ctx, 'es', e, t); return { p, e };
  }),

  // S11 — "İki dakika sonra: Sen beni nasıl yalnız bırakırsın bu halde?"
  cekim(44.4, 47.9, KD(560, 1110, 1000, 1.0, 0.03), function (ctx, t) {
    salon(ctx, t, 0.55); kanepeArka(ctx);
    const p = adamOturan(t, 320, 1, -0.6); aglar(p); p.agiz = alintiAgizL(t, ADAM_SATIR, { acik: 0, gulum: -0.7 });
    kolProgrami(p, t, [[45.6, 47.6, [-1.5, 0.7], [1.6, 0.5], -50, 50, 'acik', 'acik']]);
    const e = esPoz(t, 1000, EV.zemin, -1, -0.1); e.goz = { tip: 'bezgin', bak: [-0.8, 0] }; e.kas = { yuk: 0.6, kiz: 0 };
    e.elA = [-0.62, 1.95]; e.elB = [0.62, 2.1];
    kciz(ctx, 'komedyen', p, t); kanepeOn(ctx); kciz(ctx, 'es', e, t); return { p };
  }, function (ctx, t) {
    rozet(ctx, 540, 300, 'İKİ DAKİKA SONRA', '#4e3c6a', belir(t, 44.8), -3, 1.0);
    gozYaslari(ctx, this.k, this.o.p, t, belir(t, 45.0));
  }),

  // S12 — sahne: "Sabaha kadar devam edebilir."
  sahneCekim(47.9, 50.6, KD(540, 940, 960, 1.25, 0.04), (p, t) => {
    kolProgrami(p, t, [[48.2, 49.8, [-1.5, 1.0], null, -40, null, 'acik']]);
    if (t > 49.8) { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.9 }; }
  }, null, SAHNE_RENK),
];

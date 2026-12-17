// CİHAZ YOK — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// alıntılar: doktorun ("Biz bunu yapamıyoruz… cihazı yok" / "…söylemek için buradayım") ve oğlun ("Sen burada ne yapıyorsun?")
const DOKTOR_ALINTI = [[16.1, 18.46], [20.16, 21.7]];
const OGUL_ALINTI = [[18.86, 20.0]];

function anneHasta(x, zemin, R, t) {
  const p = kisi(x, zemin, R, t, 1.7);
  p.goz = { tip: 'yari', bak: [0.3, 0.1] }; p.kas = { yuk: 0.7, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.3 }; p.basY = 0.03;
  return p;
}
function ogulPoz(x, zemin, R, t, ag = { acik: 0, gulum: 0.1 }) {
  const p = kisi(x, zemin, R, t, 0.9);
  p.agiz = ag; p.goz = { tip: 'acik', bak: [0.6, 0] }; p.kas = { yuk: 0.3, kiz: 0 };
  return p;
}
function doktorPoz(x, zemin, R, t) {
  const p = kisi(x, zemin, R, t, 2.3);
  p.agiz = alintiAgizL(t, DOKTOR_ALINTI, { acik: 0, gulum: 0.2 }); p.goz = { tip: 'acik', bak: [-0.6, 0] }; p.kas = { yuk: 0.2, kiz: 0 }; p.don = -0.2;
  return p;
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 1.25, 3.05, 5.84, 8.9, 11.2, 13.5, 15.05, 18.65, 20.1 · süre 23.5 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — sahne: "Annemde de hastalık çıktı." + başlık
  sahneCekim(0, 1.25, KD(540, 900, 860, 1.45, 0.03), null,
    (ctx, t) => kart(ctx, 540, 220, 700, 150, '#3e6fb0', 'CİHAZ YOK', null, belir(t, 0.1), -2)),

  // S2 — hastane önü: "Onu Muş Devlet Hastanesi'ne götürdük." → oğul hasta anneyi koluna girip kapıya götürür
  {
    a: 1.25, b: 3.05, kam: KD(540, 1030, 1000, 1.0, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      hastaneDis(ctx, t);
      const ilerle = kar(0, 140, aralik(t, 1.3, 3.05));
      const an = anneHasta(300 + ilerle, HST.zemin + 60, 92, t); an.don = 0.3; yuru(an, t, 0.9, 0.6);
      an.elA = [-0.75, 0.2]; an.elTipA = 'acik'; an.elAciA = derece(-40);       // eli alnında
      const og = ogulPoz(470 + ilerle, HST.zemin + 60, 100, t); og.don = 0.3; yuru(og, t, 0.9, 0.6);
      og.elA = [-1.5, 2.0]; og.goz.bak = [-0.6, 0.1];
      insanCiz(ctx, KARAKTER.anne, an, t); insanCiz(ctx, KARAKTER.komedyen, og, t);
      ctx.restore(); this.k = k; this.an = an;
    },
    arayuz(ctx, t) {
      if (!this.an) return;
      const [x, y] = ekrana(this.k, kafaDunya(this.an, -0.9, -0.5)); damla(ctx, x, y + aralik(t, 1.6, 3.0) * 14, 16, '#8fd3f4', belir(t, 1.5));
    },
  },

  // S3 — muayene: "O hastaneye gidiyorsun, sevkinizi başka hastaneye yazıyor." → doktor sevk kâğıdını uzatır
  {
    a: 3.05, b: 5.84, kam: KD(560, 1080, 980, 1.05, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      muayene(ctx, t, 0);
      const d = doktorPoz(790, HST.zemin + 40, 96, t);
      kolProgrami(d, t, [[3.3, 4.3, [-0.6, 2.2], null, 20, null, 'yumruk'], [4.3, 6.0, [-1.9, 1.6], null, -30, null, 'acik']]);
      insanCiz(ctx, KARAKTER.doktor, d, t);
      doktorMasasi(ctx, 560, 1100, 1260);
      const an = anneHasta(160, HST.zemin + 60, 90, t); an.don = 0.25;
      const og = ogulPoz(330, HST.zemin + 60, 100, t); og.don = 0.3; og.goz.bak = [0.8, 0];
      if (t > 4.6) { og.goz = { tip: 'genis', bak: [0.8, 0] }; og.kas = { yuk: 0.8, kiz: 0 }; }
      insanCiz(ctx, KARAKTER.anne, an, t); insanCiz(ctx, KARAKTER.komedyen, og, t);
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) { sevkKagidi(ctx, 560, 560, 1.15, belir(t, 4.4, 0.45), -6); },
  },

  // S4 — koridor: "O hastaneye, hangi hastaneye gideceğimizi öğrenmek için gidiyoruz." → yön levhası, soru işaretleri
  {
    a: 5.84, b: 8.9, kam: KD(540, 1060, 980, 1.0, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      koridor(ctx, t);
      yonLevhasi(ctx, 540, 560, t);
      const an = anneHasta(250, HST.zemin + 80, 90, t); an.goz = { tip: 'acik', bak: [0.5, -0.6] };
      const og = ogulPoz(830, HST.zemin + 80, 100, t); og.don = -0.2; og.goz = { tip: 'acik', bak: [-0.6, -0.6] }; og.kas = { yuk: 0.8, kiz: 0 };
      kolProgrami(og, t, [[6.3, 9.2, [-0.9, -0.2], null, -30, null, 'acik']]);       // başını kaşır
      insanCiz(ctx, KARAKTER.anne, an, t); insanCiz(ctx, KARAKTER.komedyen, og, t);
      ctx.restore(); this.k = k; this.an = an; this.og = og;
    },
    arayuz(ctx, t) {
      if (!this.og) return;
      const [x1, y1] = ekrana(this.k, kafaDunya(this.og, 0, -1.6)), [x2, y2] = ekrana(this.k, kafaDunya(this.an, 0, -1.6));
      soruIsareti(ctx, x1, y1, 1, belir(t, 6.6), t); soruIsareti(ctx, x2, y2, 0.9, belir(t, 6.9), t, 1.5);
      rozet(ctx, 540, 250, 'HANGİ HASTANE?', '#6a4a8a', belir(t, 7.2), -3);
    },
  },

  // S5 — sahne (kahkaha): gülümseyerek bekler
  sahneCekim(8.9, 11.2, KD(540, 960, 940, 1.2, 0.03), (p, t) => { p.agiz.gulum = 0.7; p.goz.tip = t > 9.3 ? 'mutlu' : 'acik'; p.kas = { yuk: 0.5, kiz: 0 }; }),

  // S6 — danışma: "Daha çok bir danışmanlık hizmeti veriyor bize." → doktor bankoda broşür uzatır
  {
    a: 11.2, b: 13.5, kam: KD(560, 1150, 960, 1.35, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      hastaneIc(ctx, t);
      tabela(ctx, 540, 720, 560, 'DANIŞMANLIK', '#3e6fb0', '#ffffff', 60);
      const d = doktorPoz(560, HST.zemin + 20, 96, t); d.don = 0; d.goz = { tip: 'mutlu' }; d.agiz = { acik: 0, gulum: 0.8 };
      kolProgrami(d, t, [[11.5, 13.8, null, [1.7, 1.6], null, 30, null, 'yumruk']]); d.esyaB = t > 11.7 ? brosurEl : null;
      insanCiz(ctx, KARAKTER.doktor, d, t);
      danismaBanko(ctx, 260, 860, 1230);
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) { rozet(ctx, 540, 260, 'DANIŞMANLIK HİZMETİ', '#3f8f8a', belir(t, 12.2), -3); },
  },

  // S7 — sahne (kahkaha)
  sahneCekim(13.5, 15.05, KD(540, 900, 860, 1.4, 0.03), (p, t) => { p.agiz.gulum = 0.6; p.kas = { yuk: 0.6, kiz: 0 }; kolProgrami(p, t, [[13.7, 15.3, [-1.6, 0.4], null, -20, null, 'acik']]); }),

  // S8 — muayene: "Oraya gidiyorsun, 'Biz bunu yapamıyoruz' diyor. 'Bunun cihazı yok burada.'" → duvarda cihazın boş yeri
  {
    a: 15.05, b: 18.65, kam: KD(620, 1040, 980, 1.05, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      muayene(ctx, t, belir(t, 17.4, 0.6));
      const d = doktorPoz(600, HST.zemin + 40, 100, t); d.don = -0.1;
      kolProgrami(d, t, [[16.1, 17.4, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik'], [17.45, 18.9, null, [2.05, 1.25], null, 75, null, 'isaret']]);
      if (t > 17.45) d.goz.bak = [0.8, -0.2];
      insanCiz(ctx, KARAKTER.doktor, d, t);
      const og = ogulPoz(220, HST.zemin + 60, 100, t); og.don = 0.3; og.goz.bak = [0.8, 0];
      if (t > 17.5) { og.goz = { tip: 'genis', bak: [1, -0.3] }; og.kas = { yuk: 0.9, kiz: 0 }; }
      insanCiz(ctx, KARAKTER.komedyen, og, t);
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) { rozet(ctx, 540, 250, 'CİHAZ YOK', '#c0644e', belir(t, 17.9), -3); },
  },

  // S9 — muayene, oğul sorar: "Sen burada ne yapıyorsun?"
  {
    a: 18.65, b: 20.1, kam: KD(430, 1000, 960, 1.3, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      muayene(ctx, t, 1);
      const d = doktorPoz(640, HST.zemin + 40, 100, t); d.goz = { tip: 'acik', bak: [-0.8, 0] };
      insanCiz(ctx, KARAKTER.doktor, d, t);
      const og = ogulPoz(260, HST.zemin + 60, 104, t, alintiAgizL(t, OGUL_ALINTI, { acik: 0, gulum: -0.2 })); og.don = 0.3; og.kas = { yuk: 0.1, kiz: 0.7 };
      kolProgrami(og, t, [[18.8, 20.4, null, [2.05, 1.25], null, 75, null, 'isaret']]);
      insanCiz(ctx, KARAKTER.komedyen, og, t);
      ctx.restore(); this.k = k;
    },
    arayuz() { },
  },

  // S10 — doktor gururla: "Cihazın olmadığını söylemek için buradayım." → yaka kartı, gülümseme
  {
    a: 20.1, b: 23.5, kam: KD(640, 960, 900, 1.45, 0.05),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      muayene(ctx, t, 1);
      const d = doktorPoz(640, HST.zemin + 40, 100, t); d.don = 0; d.goz = { tip: t > 21.8 ? 'mutlu' : 'acik', bak: [0, 0] }; d.agiz.gulum = 0.6; d.kas = { yuk: 0.5, kiz: 0 };
      kolProgrami(d, t, [[20.3, 23.8, [-0.45, 1.9], null, 10, null, 'acik']]);       // eli göğsünde
      insanCiz(ctx, KARAKTER.doktor, d, t);
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) { kart(ctx, 540, 250, 820, 190, '#ffd23f', 'GÖREVİM:', '"CİHAZ YOK" DEMEK', belir(t, 21.0), -2, '#c0644e'); },
  },
];

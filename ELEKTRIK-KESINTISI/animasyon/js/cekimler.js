// ELEKTRİK KESİNTİSİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// İki ses: arayan adam (erkek) ve arıza hattı görevlisi (kadın); ikisi de yalnız kendi sözlerinde konuşur.
const GOR_SATIR = [[0, 0.82], [3.22, 3.82], [6.84, 8.94], [29.22, 30.95]];
const ADAM_SATIR = [[0.96, 2.64], [4.52, 6.68], [9.16, 17.3], [17.58, 20.68], [20.78, 22.68], [23.42, 24.88], [25.2, 27.5], [27.74, 29.22]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);
const kapaliAgiz = (g = 0.2) => ({ acik: 0, gulum: g });

function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz(ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
// görevli masasında (oturur, elleri klavyede)
function gorPoz(t, x = 540) {
  const i = kareNo(t), p = kisi(x, 0, 96, t, 0.4);
  p.y = OFS.oturak - 3.3 * p.R; p.bacak = { oturma: true };
  p.elA = [-0.55, 2.62]; p.elB = [0.55, 2.62];
  const k = konusuyor(t, GOR_SATIR);
  Object.assign(p, { don: -0.15, basEgim: k ? YUZ.egim[i] : 1, goz: { tip: 'acik', bak: [-0.3, 0] }, kas: { yuk: 0.25, kiz: 0 },
    agiz: satirAgiz(t, GOR_SATIR, kapaliAgiz(0.3)), kirp: YUZ.kirp[i] === '1' });
  return p;
}
function ofis(ctx, t, ayar, ekranIsik) {
  ofisArka(ctx, t);
  const p = gorPoz(t); if (ayar) ayar(p, t);
  insanCiz(ctx, KARAKTER.gorevli, p, t); kulaklikBant(ctx, p); yakaKarti(ctx, p);
  ofisMasa(ctx, t, ekranIsik || 0);
  return { p };
}
// adam kanepede; sol elinde cep telefonu kulağında
function adamOturan(t) {
  const i = kareNo(t), p = kisi(470, 0, 100, t, 1.7);
  p.y = SAL.oturak - 3.3 * p.R; p.bacak = { oturma: true };
  p.elA = [-0.6, -0.35]; p.elTipA = 'yumruk'; p.esyaA = cepTel; p.elB = [0.8, 2.9];
  const k = konusuyor(t, ADAM_SATIR);
  Object.assign(p, { don: 0.12, basEgim: k ? YUZ.egim[i] : -1, goz: { tip: 'acik', bak: [0.25, 0] }, kas: { yuk: -0.25, kiz: 0.55 },
    agiz: satirAgiz(t, ADAM_SATIR, kapaliAgiz(-0.3)), kirp: YUZ.kirp[(i + 7) % YUZ.kirp.length] === '1' });
  return p;
}
const telNoktasi = p => p.esyaA === cepTel ? [p.x + p.elA[0] * p.R, p.y + (p.elA[1] - 0.25) * p.R] : null;
function salon(ctx, t, ayar, isik = 0, mumYanik) {
  salonArka(ctx, t, isik);
  const p = adamOturan(t); if (ayar) ayar(p, t);
  insanCiz(ctx, KARAKTER.adam, p, t);
  const my = mumYanik === undefined ? 1 - isik : mumYanik;
  salonOn(ctx, t, isik, my);
  const tel = telNoktasi(p);
  karanlik(ctx, t, isik, my > 0.05 ? [SAL.mumX, SAL.sehpa - 130] : null, tel);
  return { p, tel };
}
// ayakta (kanepenin önünde, karanlıkta)
function adamAyakta(t, x, zemin, R) {
  const i = kareNo(t), p = kisi(x, zemin, R, t, 1.7);
  p.elA = [-0.6, -0.35]; p.elTipA = 'yumruk'; p.esyaA = cepTel; p.elB = [1.0, 3.2];
  const k = konusuyor(t, ADAM_SATIR);
  Object.assign(p, { don: 0.1, basEgim: k ? YUZ.egim[i] : -1, goz: { tip: 'acik', bak: [0.2, 0] }, kas: { yuk: -0.3, kiz: 0.7 },
    agiz: satirAgiz(t, ADAM_SATIR, kapaliAgiz(-0.35)), kirp: YUZ.kirp[(i + 7) % YUZ.kirp.length] === '1' });
  return p;
}
function salonAyakta(ctx, t, ayar) {
  salonArka(ctx, t, 0); salonOn(ctx, t, 0, 1);
  const p = adamAyakta(t, 380, 1690, 100); if (ayar) ayar(p, t);
  insanCiz(ctx, KARAKTER.adam, p, t);
  const tel = telNoktasi(p);
  karanlik(ctx, t, 0, [SAL.mumX, SAL.sehpa - 130], tel);
  return { p, tel };
}
function pencereOnu(ctx, t, ayar) {
  pencereSahne(ctx, t);
  const p = adamAyakta(t, 300, PEN.zemin + 30, 104); p.don = 0.4; p.goz = { tip: 'acik', bak: [0.9, -0.1] }; if (ayar) ayar(p, t);
  insanCiz(ctx, KARAKTER.adam, p, t);
  const tel = telNoktasi(p);
  karanlik(ctx, t, 0, null, tel, 0.3);
  return { p, tel };
}
const kizgin = p => { p.kas = { yuk: -0.6, kiz: 1 }; p.goz = { tip: 'acik', bak: [0.2, 0] }; };
const isaret = (a, b) => [a, b, null, [1.55, 0.2], null, 40, null, 'isaret'];
const yumrukSalla = (a, b) => [a, b, null, [1.35, 0.9], null, 20, null, 'yumruk'];
const avucAc = (a, b) => [a, b, null, [1.6, 0.9], null, 30, null, 'acik'];
const kulakliga = (a, b) => [a, b, null, [1.0, -0.15], null, -70, null, 'isaret'];
// elektrik: geri dönüşte 13.2'de kesilir (0.45 sn'de yumuşakça kararır)
const isikAkis = t => 1 - gecis(t, 13.2, 13.65);

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.85 4.35 6.78 9.08 12.25 13.98 17.5 20.74 25.0 27.64 29.18 · süre 31.15
const CEKIMLER = [
  // S1 — karanlık salon, mum yanıyor; telefondan görevli: "İyi akşamlar." · adam: "Doğancı'ya elektriği ne saat vereceksiniz?"
  cekim(0, 2.85, KD(520, 1120, 1000, 0.95, 0.03), (ctx, t) => salon(ctx, t, p => {
    p.kas = { yuk: -0.2, kiz: 0.6 };
  }), function (ctx, t) {
    kart(ctx, 540, 250, 700, 150, '#3e5a8a', 'ELEKTRİK KESİNTİSİ', null, belir(t, 0.1), -2);
    if (this.o.tel) { const [x, y] = ekrana(this.k, this.o.tel); telSesi(ctx, x - 40, y, t, zarfAc(t, 0.0, 0.9, 0.15, 0.2)); }
  }),
  // S2 — görevli: "Neresi?"
  cekim(2.85, 4.35, KD(540, 1000, 920, 1.4, 0.03), (ctx, t) => ofis(ctx, t, p => { p.goz = { tip: 'acik', bak: [-0.1, 0] }; p.kas = { yuk: 0.45, kiz: 0 }; })),
  // S3 — yakın, sabırsız: "Doğancı'ya elektriği ne saat vereceksiniz?"
  cekim(4.35, 6.78, KD(470, 900, 900, 1.45, 0.03), (ctx, t) => salon(ctx, t, p => {
    p.kas = { yuk: -0.45, kiz: 0.85 }; kolProgrami(p, t, [avucAc(5.2, 6.7)]);
  })),
  // S4 — görevli klavyede, ekrana bakar: "10 dakika sonra verilir bölgeniz."
  cekim(6.78, 9.08, KD(540, 1020, 940, 1.3, 0.03), (ctx, t) => ofis(ctx, t, p => {
    p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.8, 0.1] };
    const y = t < 7.6 ? 0.05 * Math.sin(t * 13) : 0; p.elA = [-0.55, 2.62 + y]; p.elB = [0.55, 2.62 - y];
  }, 1), function (ctx, t) { rozet(ctx, 540, 270, '10 DAKİKA', '#3e6fb0', belir(t, 7.2), -3, 1.15); }),
  // S5 — adam: "Tamam. 10 dakika sonra verecek olan kişilere söyleyin:"
  cekim(9.08, 12.25, KD(500, 1060, 960, 1.12, 0.03), (ctx, t) => salon(ctx, t, p => {
    p.kas = { yuk: -0.5, kiz: 0.9 }; kolProgrami(p, t, [isaret(10.4, 12.25)]);
  })),
  // S6 — geri dönüş (az önce): ışıklar açık, maç izlerken elektrik gider · "bir daha … maçında elektrik kesilirse"
  cekim(12.25, 13.98, KD(700, 1150, 1000, 0.86, 0.02), (ctx, t) => {
    const isik = isikAkis(t);
    return salon(ctx, t, p => {
      p.esyaA = null; p.elA = [-0.75, 3.0]; p.elTipA = 'yumruk';
      p.don = 0.35; p.agiz = kapaliAgiz(0.4); p.basEgim = 0;
      p.goz = { tip: 'acik', bak: [0.9, 0.05] }; p.kas = { yuk: 0.3, kiz: 0 };
      kolProgrami(p, t, [[12.3, 13.3, null, [1.0, 1.7], null, 10, null, 'yumruk']]);
      if (t > 13.3) { p.goz = { tip: 'genis', bak: [0.9, 0] }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0.06, sekil: 'O', gulum: -0.3 }; p.kirp = false; }
    }, isik, 0);
  }, function (ctx, t) { rozet(ctx, 540, 300, 'AZ ÖNCE…', '#7a6a9a', belir(t, 12.4), -3, 0.85); }),
  // S7 — yakın, öfkeli: "baş üstünde baş, kelle üstünde baş bırakmayacağım, ***!"
  cekim(13.98, 17.5, KD(470, 920, 900, 1.5, 0.03), (ctx, t) => salon(ctx, t, p => {
    kizgin(p); kolProgrami(p, t, [yumrukSalla(14.1, 17.4)]);
  }), function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o.p, 0, -2.0)); firtinaBulutu(ctx, x, y, 0.8, t, belir(t, 14.4)); }),
  // S8 — görevli şaşkın dinler (adam dış ses): "Bundan sonra … maçlarında kesmeyecekler o elektriği!"
  cekim(17.5, 20.74, KD(540, 980, 900, 1.55, 0.03), (ctx, t) => ofis(ctx, t, p => {
    p.goz = { tip: 'genis', bak: [0, 0] }; p.kas = { yuk: 0.85, kiz: 0 }; p.agiz = kapaliAgiz(-0.25); p.basEgim = -3;
    kolProgrami(p, t, [[17.8, 20.74, [-1.0, -0.15], null, 70, null, 'acik', null]]);
  }), function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o.p, 1.1, -0.7)); damla(ctx, x, y, 34, '#8fd3f4', belir(t, 18.3)); }),
  // S9 — ayakta: "Yeter ya artık! Nedir bu ama? Gıcıklık yaparsınız yani, nedir?"
  cekim(20.74, 25.0, KD(470, 1110, 1000, 1.0, 0.03), (ctx, t) => salonAyakta(ctx, t, p => {
    kizgin(p); kolProgrami(p, t, [avucAc(20.9, 22.75), isaret(23.3, 25.0)]);
  })),
  // S10 — elini göğsüne koyar: "İnsan gibi konuşalım, insan gibi edelim. Budur yani."
  cekim(25.0, 27.64, KD(420, 990, 920, 1.35, 0.03), (ctx, t) => salonAyakta(ctx, t, p => {
    p.kas = { yuk: 0.1, kiz: 0.4 };
    kolProgrami(p, t, [[25.15, 26.6, null, [0.25, 1.3], null, -80, null, 'acik'], avucAc(26.6, 27.64)]);
  })),
  // S11 — pencerede, sokaktaki elektrik kabını gösterir: "Gelip mi çıkalım elektrik kabına?"
  cekim(27.64, 29.18, KD(520, 1150, 1000, 1.02, 0.02), (ctx, t) => pencereOnu(ctx, t, p => {
    kizgin(p); p.don = 0.4; p.goz = { tip: 'acik', bak: [0.9, -0.1] }; kolProgrami(p, t, [isaret(27.7, 29.18)]);
  })),
  // S12 — görevli sakin, kulaklığa dokunur: "Çağrıyı sonlandırıyorum."
  cekim(29.18, 31.15, KD(540, 1000, 920, 1.35, 0.03), (ctx, t) => ofis(ctx, t, p => {
    p.goz = { tip: 'yari', bak: [0, 0] }; p.kas = { yuk: 0.1, kiz: 0 };
    if (!konusuyor(t, GOR_SATIR)) p.agiz = kapaliAgiz(0.15);
    kolProgrami(p, t, [kulakliga(29.7, 31.15)]);
  }), function (ctx, t) { rozet(ctx, 540, 230, 'ÇAĞRI SONLANDI', '#c0644e', belir(t, 30.05), -2, 0.9); }),
];

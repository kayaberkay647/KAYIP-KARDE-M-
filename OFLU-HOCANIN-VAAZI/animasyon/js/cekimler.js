// OFLU HOCANIN VAAZI — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı. Hocanın vaazında hocanın ağzı, teşekküre gelen adamın sözlerinde adamın ağzı,
// "Rakıyı mı bıraktın?" sorusunda soran cemaatin ağzı oynar; anlatım cümlelerinde ağızlar kapalı.
const HOCA_S = [[1.82, 13.0]], ADAM_S = [[15.92, 19.94], [22.3, 23.32]], CEM_S = [[20.96, 22.02]];
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.05) : Object.assign({}, kapali);
const yuzHareket = (p, t, k = 0.9) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; };
const dizCok = (x, R, t, faz) => { const p = kisi(x, CMI.zemin, R, t, faz); p.y = CMI.zemin - 4.12 * R; p.bacak = { diz: true }; p.elA = [-0.85, 3.25]; p.elB = [0.85, 3.25]; p.elTipA = p.elTipB = 'acik'; return p; };
const ikon = (...f) => c => f.forEach(g => g(c));
const siseIkon = c => { sise(c, -40, 50, 0.42, '#d8eef2', -0.1); inceBardak(c, 40, 50, 0.8); };

function hocaPoz(t) {
  const p = oturan(CMI.kursuX, CMI.kursuOturak, 100, t, 0.3);
  Object.assign(p, { agiz: agizL(t, HOCA_S, { acik: 0, gulum: 0.25 }), goz: { tip: 'acik', bak: [0.5, 0.1] }, kas: { yuk: 0.4, kiz: 0 }, don: 0.2 });
  yuzHareket(p, t); p.elA = [-0.3, 2.55]; p.elB = [0.35, 2.55];
  return p;
}
const CEMAAT = [['cem1', 600, 0.4], ['cem2', 790, 1.3], ['cem3', 975, 2.2]];
function camiCekim(a, b, kam, ayar, ek, cemaatVar = true) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); camiIci(ctx, t); kursuArka(ctx);
      const h = hocaPoz(t), cm = cemaatVar ? CEMAAT.map(([ad, x, f]) => { const p = dizCok(x, 82, t, f); Object.assign(p, { goz: { tip: 'acik', bak: [-0.7, -0.15] }, don: -0.3, agiz: { acik: 0, gulum: 0.2 } }); return p; }) : [];
      const ek2 = {}; if (ayar) ayar(h, cm, t, ek2);
      insanCiz(ctx, KARAKTER.hoca, h, t); kursuOn(ctx);
      if (ek2.adam) insanCiz(ctx, KARAKTER.adam, ek2.adam, t);
      cm.forEach((p, i) => insanCiz(ctx, KARAKTER[CEMAAT[i][0]], p, t));
      ctx.restore(); this.k = k; this.h = h; this.cm = cm; this.ad = ek2.adam;
    },
    arayuz: ek || (() => { }),
  };
}
function yamacCekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); yamac(ctx, t);
      const m = kisi(0, YMC.zemin + 40, 96, t, 0.5);
      Object.assign(m, { goz: { tip: 'mutlu' }, agiz: { acik: 0, gulum: 0.9 }, kas: { yuk: 0.5, kiz: 0 } });
      ciz.call(this, ctx, t, m);
      ctx.restore(); this.k = k; this.m = m;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 1.75 5.0 6.85 9.1 11.0 13.3 15.85 20.3 22.03 24.2 · süre 27.1
const CEKIMLER = [
  // S1 — cami: kürsüde hoca, önünde diz çökmüş cemaat: "Şimdi Oflu Hoca vaaz ediyor."
  camiCekim(0, 1.75, KD(560, 1180, 1000, 0.92, 0.04), null, (ctx, t) => kart(ctx, 540, 250, 700, 150, '#2e5a46', 'OFLU HOCA', 'vaaz ediyor', belir(t, 0.15), -2)),
  // S2 — hoca parmağını kaldırır: "Ey cemaat-i Müslimin, o rakıyı içiyorsunuz." → düşünce bulutu: şişe + bardak; cemaat başını öne eğer
  camiCekim(1.75, 5.0, KD(430, 1100, 990, 1.12, 0.04), (h, cm, t) => {
    kolProgrami(h, t, [[1.9, 5.0, null, [1.05, -0.15], null, 0, null, 'isaret']]); h.kas = { yuk: 0.1, kiz: 0.55 };
    const e = gecis(t, 3.6, 4.2); cm.forEach(p => { p.basEgim = -8 * e; p.goz = { tip: e > 0.5 ? 'yari' : 'acik', bak: [-0.6, kar(-0.15, 0.6, e)] }; p.agiz = { acik: 0, gulum: kar(0.2, -0.3, e) }; });
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.h, 0.8, -1.0));
    dusunceBulutu(ctx, hx + 300, hy - 260, 300, 230, [hx + 40, hy - 40], belir(t, 3.55, 0.4), siseIkon);
  }),
  // S3 — meyhane: meyhaneci tezgâhın ardında, paralar kasaya akar: "Parayı kim alıyor? Meyhaneci."
  {
    a: 5.0, b: 6.85, kam: KD(540, 1150, 1000, 1.05, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); meyhaneIc(ctx, t);
      const m = kisi(560, MYI.zemin, 100, t, 0.5);
      Object.assign(m, { goz: { tip: t > 6.2 ? 'mutlu' : 'acik', bak: [-0.6, 0] }, agiz: { acik: 0, gulum: 0.8 }, kas: { yuk: 0.5, kiz: 0 }, elA: [-1.2, 2.45], elB: [1.2, 2.45], elTipA: 'acik', elTipB: 'acik' });
      kolProgrami(m, t, [[6.2, 6.85, [-1.6, 0.6], [1.6, 0.6], -30, 30, 'acik', 'acik']]);
      insanCiz(ctx, KARAKTER.meyhaneci, m, t); tezgah(ctx); kasa(ctx, 820, MYI.tezgah, 1.1, gecis(t, 5.4, 5.8));
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) {
      const [x1, y1] = ekrana(this.k, [820, MYI.tezgah - 120]);
      paraAkisi(ctx, -120, 700, x1, y1, t, 5.1, 6);
      rozet(ctx, 540, 330, 'MEYHANECİ', '#8a2e3a', belir(t, 6.25), -3, 1.1);
    },
  },
  // S4 — yamaç: kırmızı araba süzülerek gelir, meyhaneci yanında: "En iyi araba kimin oldu? Meyhanecinin."
  yamacCekim(6.85, 9.1, KD(300, 1300, 1060, 1.0, 0.03), function (ctx, t, m) {
    const g = yumusak(aralik(t, 6.9, 8.1)), ax = kar(-700, 140, g);
    araba(ctx, ax, YMC.zemin + 120, 1.75, t, g);
    m.x = 620; m.y += 0; m.goz = { tip: t > 8.4 ? 'mutlu' : 'acik', bak: [-0.7, 0.1] };
    kolProgrami(m, t, [[8.3, 9.1, null, [1.4, 0.4], null, 30, null, 'bas']]);
    insanCiz(ctx, KARAKTER.meyhaneci, m, t);
  }, (ctx, t) => rozet(ctx, 540, 330, 'EN İYİ ARABA', '#d8393f', belir(t, 8.35), -3, 1.05)),
  // S5 — yamaç: arsaya tabela dikilir: "En iyi arsa kimin oldu? Meyhanecinin."
  yamacCekim(9.1, 11.0, KD(760, 1300, 1060, 1.0, 0.03), function (ctx, t, m) {
    arsa(ctx, 930, YMC.zemin + 120, 1.45, belir(t, 9.3, 0.4), 'ARSA');
    m.x = 520; m.goz = { tip: t > 10.4 ? 'mutlu' : 'acik', bak: [0.7, -0.2] };
    kolProgrami(m, t, [[9.5, 11.0, null, [1.7, 0.6], null, 80, null, 'isaret']]);
    insanCiz(ctx, KARAKTER.meyhaneci, m, t);
  }, (ctx, t) => rozet(ctx, 540, 330, 'EN İYİ ARSA', '#c9a046', belir(t, 10.35), 3, 1.05)),
  // S6 — yamaç: büyük ev yükselir, meyhaneci kollarını açar: "En iyi ev kimin oldu? Meyhanecinin."
  yamacCekim(11.0, 13.3, KD(1250, 1250, 1060, 0.95, 0.03), function (ctx, t, m) {
    const s = yumusak(aralik(t, 11.2, 12.0));
    villa(ctx, 1430, YMC.zemin + 20, 1.75 * (0.6 + 0.4 * s), Math.min(1, belir(t, 11.15, 0.4)));
    m.x = 1000; m.goz = { tip: t > 12.4 ? 'mutlu' : 'acik', bak: [0.7, -0.3] };
    kolProgrami(m, t, [[12.3, 13.3, [-1.6, 0.5], [1.6, 0.5], -40, 40, 'acik', 'acik']]);
    insanCiz(ctx, KARAKTER.meyhaneci, m, t);
  }, (ctx, t) => rozet(ctx, 540, 330, 'EN İYİ EV', '#2e5a46', belir(t, 12.45), -3, 1.05)),
  // S7 — cami (bir hafta sonra): hoca kürsüde; kapıdan bir adam yürüyerek gelir
  camiCekim(13.3, 15.85, KD(540, 1180, 1000, 0.95, 0.03), (h, cm, t, e) => {
    h.agiz = { acik: 0, gulum: 0.3 }; h.goz = { tip: 'acik', bak: [0.7, 0.1] };
    const g = gecis(t, 13.6, 15.6), a = kisi(kar(1250, 640, g), CMI.zemin, 96, t, 0.7);
    if (g < 1) yuru(a, t, 1.4, 0.8);
    Object.assign(a, { agiz: { acik: 0, gulum: 0.7 }, goz: { tip: 'acik', bak: [-0.7, 0] }, kas: { yuk: 0.5, kiz: 0 }, don: -0.25 });
    e.adam = a;
  }, (ctx, t) => rozet(ctx, 540, 320, '1 HAFTA SONRA', '#3e6e8a', belir(t, 13.5), -3, 1.1), false),
  // S8 — adam iki elini göğsünde birleştirir: "Hocam, Allah razı olsun. Bu vaazın hayatımı kurtardı." · hoca gururlanır
  camiCekim(15.85, 20.3, KD(470, 1120, 1000, 1.18, 0.04), (h, cm, t, e) => {
    const p = gecis(t, 18.2, 19.0);
    h.agiz = { acik: 0, gulum: kar(0.3, 0.9, p) }; h.goz = p > 0.5 ? { tip: 'mutlu' } : { tip: 'acik', bak: [0.7, 0] }; h.kas = { yuk: 0.5, kiz: 0 };
    if (p > 0.5) { h.elB = [0.25, 1.2]; h.elTipB = 'acik'; h.elAciB = derece(-60); }
    const a = kisi(640, CMI.zemin, 96, t, 0.7);
    Object.assign(a, { agiz: agizL(t, ADAM_S, { acik: 0, gulum: 0.7 }), goz: { tip: 'acik', bak: [-0.7, 0] }, kas: { yuk: 0.6, kiz: 0 }, don: -0.25 });
    kolProgrami(a, t, [[16.0, 20.3, [-0.3, 1.3], [0.3, 1.3], -70, 70, 'acik', 'acik']]);
    e.adam = a;
  }, function (ctx, t) {
    if (!this.h) return; const [x, y] = ekrana(this.k, kafaDunya(this.h, 0, -1.6)); kalpler(ctx, x, y, t, 18.6, 0.9);
  }, false),
  // S9 — cemaat sorar (sorana ağız): "Rakıyı mı bıraktın?" — adam ortada, cemaat dönmüş bakar
  camiCekim(20.3, 22.03, KD(860, 1180, 1000, 1.0, 0.03), (h, cm, t, e) => {
    const a = kisi(1180, CMI.zemin, 96, t, 0.7);
    Object.assign(a, { agiz: { acik: 0, gulum: 0.7 }, goz: { tip: 'acik', bak: [-0.7, 0] }, kas: { yuk: 0.5, kiz: 0 }, don: -0.2 });
    e.adam = a; h.goz = { tip: 'acik', bak: [0.7, 0] };
    cm.forEach((p, i) => { p.goz = { tip: 'acik', bak: [0.7, -0.3] }; p.kas = { yuk: 0.8, kiz: 0 }; p.don = 0.3; });
    cm[1].agiz = agizL(t, CEM_S, { acik: 0, gulum: 0.1 });
    kolProgrami(cm[1], t, [[20.5, 22.03, null, [1.4, 1.2], null, 60, null, 'acik']]);
  }, function (ctx, t) {
    if (!this.cm) return; const [x, y] = ekrana(this.k, kafaDunya(this.cm[1], 0, -1.1));
    konusmaBalonu(ctx, x + 60, y - 280, 300, 200, x + 20, y - 90, belir(t, 20.95, 0.3), ikon(c => { c.save(); c.translate(-30, 0); siseIkon(c); c.restore(); }, c => sfxYazi(c, '?', 95, 0, 80, 8, 1, '#d8606a')));
  }, true),
  // S10 — köy sokağı: yeni dükkânın tabelası "MEYHANE", süs bayrakları; adam kollarını açar: "Yok, meyhane açtım!"
  {
    a: 22.03, b: 24.2, kam: KD(540, 1150, 1000, 1.0, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); koySokagi(ctx, t, 'MEYHANE');
      susBayrak(ctx, 90, 990, 560, t, 1);
      const a = kisi(540, SKK.zemin + 60, 104, t, 0.7);
      Object.assign(a, { agiz: agizL(t, ADAM_S, { acik: 0, gulum: 0.9 }), goz: { tip: t > 23.4 ? 'mutlu' : 'acik', bak: [0, 0] }, kas: { yuk: 0.6, kiz: 0 } });
      kolProgrami(a, t, [[22.2, 24.2, [-1.65, 0.4], [1.65, 0.4], -45, 45, 'acik', 'acik']]);
      insanCiz(ctx, KARAKTER.adam, a, t);
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) { rozet(ctx, 540, 300, 'HAYIRLI OLSUN?!', '#c84a4a', belir(t, 23.0), -4, 1.1); },
  },
  // S11 — hoca yakın: ağzı açık kalır, ter damlası (yavaş yakınlaşma)
  camiCekim(24.2, 27.1, KD(CMI.kursuX + 20, 900, 960, 1.6, 0.08), (h, cm, t) => {
    korku(h, t, [0.4, 0]); h.basEgim = 0; h.basY = -0.03;
    kolProgrami(h, t, [[24.5, 27.1, [-0.55, -0.45], [0.55, -0.45], -10, 10, 'acik', 'acik']]);
  }, function (ctx, t) {
    if (!this.h) return; const [x, y] = ekrana(this.k, kafaDunya(this.h, 0.95, -0.5));
    damla(ctx, x, y + aralik(t, 24.8, 26.8) * 30, 26, '#8fd3f4', belir(t, 24.7));
    sfxYazi(ctx, '?!', 820, 380, 120, 8, Math.min(1, belir(t, 24.6, 0.4)), '#f6d04a');
  }, false),
];

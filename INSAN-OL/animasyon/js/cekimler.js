// İNSAN OL — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Konuşan kişi gösterilmez: anlatılanlar çizilir. Tek erkek ses; Firavun yalnız kendi alıntı sözlerinde konuşur,
// diğer herkesin ağzı kapalıdır.
const FIRAVUN = [[2.48, 3.52], [23.5, 24.78]];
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
function firavunOturan(t) {
  const p = oturan(TAHT.x, TAHT.oturak, 100, t, 0.4);
  Object.assign(p, { goz: { tip: 'yari', bak: [0, 0] }, kas: { yuk: -0.3, kiz: 0.2 }, agiz: alintiAgizL(t, FIRAVUN, { acik: 0, gulum: 0.25 }), onKol: gerdanlik, elA: [-1.85, 2.2], elB: [1.85, 2.2] });
  p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-80); p.elAciB = derece(80);
  return p;
}
function patronOturan(t, gulum = 0) {
  const p = oturan(300, OFS.oturak, 100, t, 0.9);
  Object.assign(p, { goz: { tip: 'acik', bak: [0, 0.6] }, kas: { yuk: 0.1, kiz: 0.2 }, agiz: { acik: 0, gulum }, elA: [-0.9, 2.3], elB: [0.9, 2.3] });
  return p;
}
const terler = (ctx, k, p, t, alfa) => {
  if (alfa <= 0.01) return;
  for (const [sg, f] of [[-1, 0], [1, 0.5]]) { const u = (t * 0.7 + f) % 1; const [x, y] = ekrana(k, kafaDunya(p, sg * 0.95, -0.4 + u * 0.7)); damla(ctx, x, y, 26 * k.z, '#8fd3f4', alfa * Math.sin(u * Math.PI)); }
};

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.55 5.5 10.7 14.95 17.29 19.7 28.5 · süre 30.5 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — taht: "Bak, Firavun Allah'a karşı geldi, dedi: Ben ilahım ve Rabbim." + başlık
  cekim(0, 3.55, KD(540, 1150, 1000, 1.0, 0.04), function (ctx, t) {
    tahtSalonu(ctx, t, 0); tahtArka(ctx);
    const p = firavunOturan(t);
    kolProgrami(p, t, [[1.9, 3.55, null, [0.35, 1.0], null, 0, null, 'isaret']]);
    kciz(ctx, 'firavun', p, t); tahtOn(ctx);
  }, function (ctx, t) {
    kart(ctx, 540, 240, 560, 150, '#2e5aa0', 'İNSAN OL', null, belir(t, 0.15), -2);
    rozet(ctx, 540, 430, 'KİBİR', '#8a3a40', belir(t, 2.0), 3, 0.9);
  }),

  // S2 — Nil kıyısı: "Allah Firavun'dan rızkı kesmedi."
  cekim(3.55, 5.5, KD(540, 1100, 980, 0.95, 0.03), function (ctx, t) {
    nilTarlasi(ctx, t, 0);
    bolluk(ctx, 300, 1290, 1.0, 1);
  }, function (ctx, t) { rozet(ctx, 540, 380, 'RIZIK', '#5fb84a', belir(t, 4.2), -3, 1.0); }),

  // S3 — ofis: "Ama siz dünya patronu, bir gün beş dakika işe geç gelirse işten kovarsınız."
  cekim(5.5, 10.7, KD(560, 1170, 990, 0.95, 0.03), function (ctx, t) {
    const ac = gecis(t, 8.3, 8.8) * (1 - gecis(t, 9.6, 10.1));
    ofis(ctx, t, ac);
    const p = patronOturan(t);
    if (t > 8.6) { p.goz = { tip: 'acik', bak: [0.8, 0] }; p.don = 0.25; p.kas = { yuk: -0.4, kiz: 0.9 }; p.agiz = { acik: 0, gulum: -0.4 }; }
    kolProgrami(p, t, [[9.8, 10.7, null, [1.7, 0.2], null, -10, null, 'isaret']]);
    kciz(ctx, 'patron', p, t); ofisMasa(ctx);
    const yur = aralik(t, 8.5, 9.5);
    if (t > 8.45) {
      const w = kisi(kar(1010, 860, yumusak(yur)), OFS.zemin, 100, t, 1.7);
      w.don = -0.25; w.goz = { tip: 'acik', bak: [-0.8, 0] }; w.kas = { yuk: 0.8, kiz: 0 }; w.agiz = { acik: 0.04, sekil: 'O', gulum: -0.2 };
      if (yur < 1) yuru(w, t, 1.1, 0.7);
      if (t > 9.9) { w.goz = { tip: 'acik', bak: [-0.5, 0.6] }; w.basY = 0.05; }
      kciz(ctx, 'isci', w, t); this.w = w;
    } else this.w = null;
  }, function (ctx, t) {
    const [cx, cy] = ekrana(this.k, [560, 520]);
    duvarSaati(ctx, cx, cy, 80 * this.k.z, 9, t < 8.3 ? 0 : 5);
    saatKarti(ctx, 760, 360, '09:05', belir(t, 8.3));
    if (this.w) terler(ctx, this.k, this.w, t, belir(t, 8.9));
  }),

  // S4 — bina önü: "Bir daha işe almazsınız." — elinde kutuyla çıkan işçi
  cekim(10.7, 14.95, KD(540, 1150, 1000, 0.95, 0.03), function (ctx, t) {
    ofisDis(ctx, t);
    const yur = aralik(t, 10.8, 14.95);
    const w = kisi(kar(760, 240, yur), OFS.zemin, 100, t, 1.7);
    yuru(w, t, 0.8, 0.6);
    w.don = -0.2; w.goz = { tip: 'yari', bak: [-0.6, 0.5] }; w.kas = { yuk: 0.6, kiz: 0 }; w.agiz = { acik: 0, gulum: -0.5 }; w.basY = 0.05;
    w.elA = [-0.75, 1.9]; w.elB = [0.75, 1.9]; w.elTipA = w.elTipB = 'yumruk'; w.esyaB = kutuEl;
    kciz(ctx, 'isci', w, t);
  }, function (ctx, t) { rozet(ctx, 540, 380, 'KOVULDU', '#8a3a40', belir(t, 13.0), -3, 0.95); }),

  // S5 — saray terası: "Ama Firavun Allah'a meydan okudu,"
  cekim(14.95, 17.29, KD(540, 1150, 1000, 1.0, 0.03), function (ctx, t) {
    sarayTeras(ctx, t);
    const p = kisi(540, TRS.zemin, 100, t, 0.4);
    Object.assign(p, { goz: { tip: 'yari', bak: [0.2, -0.8] }, kas: { yuk: -0.4, kiz: 0.6 }, agiz: { acik: 0, gulum: 0.1 }, onKol: gerdanlik, basY: -0.04 });
    kolProgrami(p, t, [[15.3, 17.29, null, [1.55, -2.35], null, 0, null, 'yumruk']]);
    kciz(ctx, 'firavun', p, t); terasKorkuluk(ctx);
  }),

  // S6 — Nil kıyısı, bolluk sürüyor: "Allah Firavun'dan rızkı bile kesmedi."
  cekim(17.29, 19.7, KD(540, 1100, 980, 1.0, 0.03), function (ctx, t) {
    nilTarlasi(ctx, t, 0.15);
    bolluk(ctx, 300, 1290, 1.05, 1); bolluk(ctx, 820, 1310, 0.8, 1);
  }, function (ctx, t) { rozet(ctx, 540, 380, 'RIZIK KESİLMEDİ', '#5fb84a', belir(t, 18.2), -3, 0.95); }),

  // S7 — taht salonu, ışık: "Allah Firavun'a söz hakkı verdi. … ve mâ Rabbü'l-âlemîn dedi ya. Allah kendi düşmanına bile söz hakkı verdi."
  cekim(19.7, 28.5, KD(540, 1120, 1000, 1.05, -0.12), function (ctx, t) {
    tahtSalonu(ctx, t, gecis(t, 19.9, 21.0)); tahtArka(ctx);
    const p = firavunOturan(t);
    p.goz = { tip: 'acik', bak: [0, -0.3] }; p.kas = { yuk: 0.2, kiz: 0.4 };
    kolProgrami(p, t, [[22.3, 25.1, null, [1.5, 0.7], null, 30, null, 'acik']]);
    kciz(ctx, 'firavun', p, t); tahtOn(ctx);
    return { p };
  }, function (ctx, t) {
    rozet(ctx, 540, 360, 'SÖZ HAKKI', '#3a8a7a', belir(t, 21.0), -3, 1.0);
    const s = belir(t, 22.5) * (1 - gecis(t, 25.2, 25.6));
    if (s > 0.01) { const [hx, hy] = ekrana(this.k, kafaDunya(this.o.p, 0.9, -1.0)); konusmaBalonu(ctx, 800, 560, 240, 180, hx, hy, s, c => yaziKonturlu(c, '?', 0, 6, 110, '#2e5aa0', 0)); }
  }),

  // S8 — ofis: "Buyurun dedi. İnsan ol."
  cekim(28.5, 30.5, KD(560, 1170, 990, 0.95, 0.03), function (ctx, t) {
    ofis(ctx, t, 0);
    const p = patronOturan(t, 0.6);
    p.goz = { tip: 'acik', bak: [0.8, 0] }; p.don = 0.25; p.kas = { yuk: 0.3, kiz: 0 };
    kolProgrami(p, t, [[28.6, 30.5, null, [1.65, 0.9], null, 40, null, 'acik']]);
    kciz(ctx, 'patron', p, t); ofisMasa(ctx);
    const w = kisi(860, OFS.zemin, 100, t, 1.7);
    w.don = -0.25; w.goz = { tip: 'acik', bak: [-0.8, 0] }; w.kas = { yuk: 0.4, kiz: 0 }; w.agiz = { acik: 0, gulum: 0.5 };
    kciz(ctx, 'isci', w, t);
  }, function (ctx, t) {
    const [cx, cy] = ekrana(this.k, [560, 520]); duvarSaati(ctx, cx, cy, 80 * this.k.z, 9, 6);
    kart(ctx, 540, 330, 520, 140, '#3a8a7a', 'İNSAN OL', null, belir(t, 29.4), -2);
  }),
];

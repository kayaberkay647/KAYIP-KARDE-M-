// KAPIYI KAPAT — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek ses: anlatan baba. Babanın ağzı yalnız kendi konuştuğu çekimlerde oynar; annenin sözlerini de o aktarır
// (ANNE_ALINTI): o aralıkta kimsenin ağzı oynamaz. Oğlun "Anne." ve "Kapıyı kapat."ında oğlun ağzı oynar.
const ANNE_ALINTI = [[28.08, 33.14], [43.82, 50.4], [63.62, 64.36], [66.0, 76.0], [86.76, 91.62]];
const OGUL_SATIR = [[76.28, 76.75], [78.08, 79.3]];
const icinde = (t, L) => L.some(([a, b]) => t >= a && t <= b);
const babaAgiz = (t, kapali = { acik: 0, gulum: 0.3 }) => !icinde(t, ANNE_ALINTI) && !icinde(t, OGUL_SATIR) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const yuz = (p, t, k = 0) => { const i = kareNo(t); p.basEgim = YUZ.egim[(i + k) % YUZ.egim.length] * 1.2; p.basY = YUZ.egik[(i + k) % YUZ.egik.length]; p.kirp = YUZ.kirp[(i + k) % YUZ.kirp.length] === '1'; };

// ---------------------------------------------------------------- yemek odası
function babaPoz(t, konusur) {
  const p = oturan(YEM.babaX, YEM.oturak, 100, t, 0.4);
  Object.assign(p, { agiz: konusur ? babaAgiz(t) : { acik: 0, gulum: 0.3 }, goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.35, kiz: 0 }, don: 0.1 });
  if (konusur) yuz(p, t);
  p.elA = [-0.9, 2.45]; p.elB = [0.95, 2.4]; p.elTipB = 'yumruk'; p.esyaB = kasikEl;
  return p;
}
function annePoz(t) {
  const p = oturan(YEM.anneX, YEM.oturak, 94, t, 1.3);
  Object.assign(p, { agiz: { acik: 0, gulum: 0.2 }, goz: { tip: 'acik', bak: [-0.5, 0.1] }, kas: { yuk: 0.3, kiz: 0 }, don: -0.2 });
  p.elA = [-0.95, 2.4]; p.elB = [0.9, 2.45];
  return p;
}
function yemekCekim(a, b, kam, ayar, ek, opt = {}) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); yemekOdasi(ctx, t);
      const m = babaPoz(t, opt.konusur), n = annePoz(t); if (ayar) ayar(m, n, t);
      insanCiz(ctx, KARAKTER.baba, m, t); if (!n.yok) insanCiz(ctx, KARAKTER.anne, n, t);
      yemekMasasi(ctx, t, opt.masa ? opt.masa(t) : {});
      ctx.restore(); this.k = k; this.m = m; this.n = n;
    },
    arayuz: ek || (() => { }),
  };
}
// ---------------------------------------------------------------- koridor: çizim fonksiyonu kişileri ve kapıyı birlikte yönetir
function koridorCekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); koridorArka(ctx, t); ciz.call(this, ctx, t); ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
// oğul kapıdan içeri girer: yürür (x0→kapı), eşikte kapı aralığına kırpılarak küçülür, sonra kapı kapanır
function ogulGirer(ctx, t, t0, t1, tKapan0, tKapan1, x0) {
  const gir = aralik(t, t1 - 0.5, t1), x = kar(x0, KOR.kapiX + 10, yumusak(aralik(t, t0, t1 - 0.5)));
  const kapi = 1 - yumusak(aralik(t, tKapan0, tKapan1));
  const p = kisi(x, KOR.zemin + 20 - 40 * gir, 92 * (1 - 0.12 * gir), t, 0.7);
  yuru(p, t, 1.1, t < t1 - 0.5 ? 1 : 0.4 * (1 - gir));
  Object.assign(p, { goz: { tip: 'bezgin', bak: [0.6, 0] }, agiz: { acik: 0, gulum: 0 }, don: 0.45, kas: { yuk: 0.1, kiz: 0.1 } });
  const ic = gir > 0;
  if (!ic) { ogulKapisi(ctx, t, kapi); insanCiz(ctx, KARAKTER.ogul, p, t); kulaklik(ctx, p, t); }
  else if (t < t1 + 0.1) ogulKapisi(ctx, t, kapi, c => { c.globalAlpha = 1 - 0.6 * gir; insanCiz(c, KARAKTER.ogul, p, t); kulaklik(c, p, t); c.globalAlpha = 1; });
  else ogulKapisi(ctx, t, kapi);
}
// ---------------------------------------------------------------- oğlun odası
function ogulPoz(t) {
  const p = oturan(590, ODA.oturak, 100, t, 0.9);
  Object.assign(p, { agiz: icinde(t, OGUL_SATIR) ? sesAgiz(t, 1.0) : { acik: 0, gulum: 0.1 }, goz: { tip: 'yari', bak: [-0.85, 0.15] }, kas: { yuk: 0.05, kiz: 0.1 }, don: -0.15 });
  p.elA = [-0.75, 2.1]; p.elB = [0.75, 2.1]; p.elTipA = 'acik'; p.elTipB = 'acik'; p.elAciA = derece(20); p.elAciB = derece(-20);
  return p;
}
function odaCekim(a, b, kam, ayar, ek, kapiF, anneF) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const kapi = kapiF ? kapiF(t) : 0;
      ogulOdasi(ctx, t, kapi, anneF ? c => anneF(c, t) : null);
      const p = ogulPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.ogul, p, t); kulaklik(ctx, p, t, p.kay || 0);
      ogulMasasi(ctx, t, true);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
// arka kapıda başını uzatan anne (küçük, uzakta)
function anneKapida(c, t, ayar) {
  const p = kisi(ODA.kapiX + 20, ODA.kapiZ - 6, 62, t, 2.1);
  Object.assign(p, { goz: { tip: 'acik', bak: [-0.6, 0.2] }, agiz: { acik: 0, gulum: 0.35 }, kas: { yuk: 0.55, kiz: 0 }, don: -0.4, basEgim: -6 });
  p.elA = [-1.3, 1.2]; p.elTipA = 'acik';
  if (ayar) ayar(p, t);
  insanCiz(c, KARAKTER.anne, p, t);
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 4.25 6.28 7.85 10 11.5 13.3 16.9 19.4 23 24.1 28.05 33.2 36.45 39 43.7 50.6 53.5 56.2 61.4 63.55 66 67.9 76.1 79.45 83.65 86.7 91.75 · süre 97
const babaYakin = (a, b, kam, ayar, ek) => yemekCekim(a, b, kam, ayar, ek, { konusur: true });
const avuc = (a, b) => [a, b, [-1.5, 0.8], [1.5, 0.8], -25, 25, 'acik', 'acik'];
const CEKIMLER = [
  // S1 — koridor: oğul odasına girer, kapı kapanır (başlık)
  koridorCekim(0, 4.25, KD(540, 1250, 1000, 1.0, 0.03), function (ctx, t) { ogulGirer(ctx, t, 0.2, 3.3, 3.45, 4.1, 110); },
    (ctx, t) => kart(ctx, 540, 230, 620, 150, '#3a8a8a', 'KAPIYI KAPAT', null, belir(t, 0.1), -2)),
  // S2 — baba: "Her an, her saniye bir şey soruyorsun."
  babaYakin(4.25, 6.28, KD(260, 1120, 960, 1.5, 0.03), (m, n, t) => { kolProgrami(m, t, [[4.4, 6.28, null, [1.5, 0.7], null, 25, null, 'acik']]); m.esyaB = null; }),
  // S3 — kapıdan okul çantasıyla gelen oğul; baba hevesle sorar: "Okul nasıl geçti?"
  koridorCekim(6.28, 7.85, KD(540, 1200, 1000, 1.0, 0.03), function (ctx, t) {
    ogulKapisi(ctx, t, 0);
    const o = kisi(kar(60, 330, yumusak(aralik(t, 6.28, 6.95))), KOR.zemin + 20, 92, t, 0.7); yuru(o, t, 1.1, 1 - aralik(t, 6.8, 6.95));
    Object.assign(o, { goz: { tip: 'bezgin', bak: [0.7, 0] }, agiz: { acik: 0, gulum: 0 }, don: 0.35 }); o.elA = [-0.5, 1.6]; o.esyaA = cantaAski;
    sirtCantasi(ctx, o); insanCiz(ctx, KARAKTER.ogul, o, t);
    const b = kisi(820, KOR.zemin + 30, 100, t, 0.2);
    Object.assign(b, { agiz: babaAgiz(t), goz: { tip: 'genis', bak: [-0.7, 0] }, kas: { yuk: 0.85, kiz: 0 }, don: -0.35, egim: -5 }); yuz(b, t);
    kolProgrami(b, t, [[6.4, 7.85, [-1.55, 0.6], null, -25, null, 'acik', null]]);
    insanCiz(ctx, KARAKTER.baba, b, t); this.o = o;
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o, 0, 0)); soruYagmuru(ctx, x, y, t, 6.9, 1, 3, 230); }),
  // S4 — maçtan dönen oğul (kolunun altında top): "Nasıl geçti maç senin için?"
  koridorCekim(7.85, 10.0, KD(540, 1200, 1000, 1.0, 0.03), function (ctx, t) {
    ogulKapisi(ctx, t, 0);
    const o = kisi(kar(60, 330, yumusak(aralik(t, 7.85, 8.5))), KOR.zemin + 20, 92, t, 0.7); yuru(o, t, 1.1, 1 - aralik(t, 8.35, 8.5));
    Object.assign(o, { goz: { tip: 'bezgin', bak: [0.7, 0] }, agiz: { acik: 0, gulum: 0 }, don: 0.35 }); o.elA = [-1.2, 2.0]; o.esyaA = topEl;
    insanCiz(ctx, KARAKTER.ogul, o, t);
    const [hx, hy] = kafaDunya(o, 0.75, -0.3); damla(ctx, hx, hy, 0.9);
    const b = kisi(820, KOR.zemin + 30, 100, t, 0.2);
    Object.assign(b, { agiz: babaAgiz(t), goz: { tip: 'genis', bak: [-0.7, 0] }, kas: { yuk: 0.85, kiz: 0 }, don: -0.35, egim: -6 }); yuz(b, t);
    kolProgrami(b, t, [avuc(8.0, 10.0)]);
    insanCiz(ctx, KARAKTER.baba, b, t); this.o = o;
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o, 0, 0)); soruYagmuru(ctx, x, y, t, 8.7, 1, 4, 230); }),
  // S5 — oğul bezgin; etrafında soru işaretleri: "Adama sürekli bir şey soruyorsun."
  koridorCekim(10.0, 11.5, KD(330, 1060, 980, 1.55, 0.03), function (ctx, t) {
    ogulKapisi(ctx, t, 0);
    const o = kisi(330, KOR.zemin + 20, 92, t, 0.7);
    Object.assign(o, { goz: { tip: 'bezgin', bak: [0, 0.1] }, agiz: { acik: 0, gulum: -0.2 }, don: 0, kas: { yuk: -0.1, kiz: 0.2 } });
    insanCiz(ctx, KARAKTER.ogul, o, t); this.o = o;
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o, 0, 0)); soruYagmuru(ctx, x, y, t, 10.05, 1, 7, 300); }),
  // S6 — "O da odasına gelip kapısını kapatıyor."
  koridorCekim(11.5, 13.3, KD(540, 1250, 1000, 1.05, 0.03), function (ctx, t) { ogulGirer(ctx, t, 11.0, 12.35, 12.55, 13.25, 140); }),
  // S7 — baba: "'Soru sorulmasın diye kendi alanını belirliyor' dediler. 'Bunda bir problem yok' dediler." (SORUN YOK)
  babaYakin(13.3, 16.9, KD(260, 1120, 960, 1.45, 0.03), (m, n, t) => {
    kolProgrami(m, t, [[13.5, 15.6, null, [1.2, -0.3], null, 0, null, 'isaret'], [15.8, 16.9, null, [1.45, 0.7], null, 25, null, 'acik']]); m.esyaB = null;
  }, function (ctx, t) { onayRozeti(ctx, 820, 420, 1.0, belir(t, 16.0)); }),
  // S8 — baba omuz silker: "Ama karıma bunu anlatamıyorum. Hep birlikte olalım istiyor."
  babaYakin(16.9, 19.4, KD(260, 1100, 940, 1.6, 0.03), (m, n, t) => { m.kas = { yuk: 0.8, kiz: 0 }; kolProgrami(m, t, [avuc(17.0, 19.4)]); m.esyaB = null; }),
  // S9 — anne aile fotoğrafını göğsüne bastırır, kalpler: "Eskisi gibi mıç mıç mıç… Çok aşkından ölüyor ya çocuk için."
  yemekCekim(19.4, 23.0, KD(830, 1120, 960, 1.45, 0.03), (m, n, t) => {
    n.goz = { tip: 'mutlu' }; n.agiz = { acik: 0, gulum: 0.9 }; n.kas = { yuk: 0.5, kiz: 0 }; n.basEgim = -5 + 3 * Math.sin(t * 1.2);
    kolProgrami(n, t, [[19.5, 23.0, null, [0.1, 1.2], null, -70, null, 'acik']]); n.esyaB = fotoEl;
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.n, 0, -1.6)); kalpler(ctx, x, y, t, 19.9, 0.9);
    dusunceBulutu(ctx, 300, 380, 360, 260, ekrana(this.k, kafaDunya(this.n, -1.1, -1.2)), belir(t, 20.4), c => aileFoto(c, 0, 0, 1.15, -0.04));
  }),
  // S10 — sofrada ikisi; ortadaki sandalye boş: "Yemek yiyoruz böyle."
  yemekCekim(23.0, 24.1, KD(540, 1240, 1000, 1.0, 0.03), (m, n, t) => {
    m.goz = { tip: 'acik', bak: [0.2, 0.6] }; n.goz = { tip: 'acik', bak: [-0.2, 0.6] };
    m.elB = [0.95, 2.4 - 0.5 * Math.max(0, Math.sin(t * 3))]; n.esyaA = kasikEl; n.elA = [-0.95, 2.4 - 0.5 * Math.max(0, Math.sin(t * 3 + 1.5))];
  }),
  // S11 — oğul odasında bilgisayar başında, tepsiden yer: "O da almış tepsisini gitmiş abi…"
  odaCekim(24.1, 28.05, KD(600, 1260, 980, 1.1, 0.03), (p, t) => {
    const s = Math.max(0, Math.sin(t * 2.6)); p.elB = [0.95, 2.1 - 1.6 * s]; p.elTipB = 'yumruk'; p.elAciB = undefined; p.esyaB = kasikEl;
    p.agiz = { acik: 0.12 * s, gulum: 0.1 };
  }),
  // S12 — anne: "Bak gördün mü? Gene odasında yemek yiyor. Sen bir baba olarak buna hiçbir şey söyleme." (önce koridoru, sonra babayı gösterir)
  yemekCekim(28.05, 33.2, KD(540, 1200, 980, 1.15, 0.03), (m, n, t) => {
    n.kas = { yuk: -0.2, kiz: 0.8 }; n.goz = { tip: 'acik', bak: t < 31.1 ? [-0.2, -0.2] : [-0.9, 0] }; n.don = t < 31.1 ? 0 : -0.35;
    kolProgrami(n, t, [[28.2, 31.0, [-1.2, -0.6], null, 0, null, 'isaret', null], [31.2, 33.2, [-1.75, 0.75], null, -80, null, 'isaret', null]]);
    m.goz = { tip: 'acik', bak: [0.8, 0] }; m.kas = { yuk: 0.6, kiz: 0 };
  }),
  // S13 — sessiz sofra; içeriden "dın dın dın", bardaktaki su titrer
  yemekCekim(33.2, 36.45, KD(540, 1240, 1000, 1.0, 0.03), (m, n, t) => {
    m.goz = { tip: 'bezgin', bak: [-0.7, -0.4] }; n.goz = { tip: 'bezgin', bak: [-0.6, -0.4] }; m.kas = { yuk: 0.5, kiz: 0 };
  }, function (ctx, t) { [34.9, 35.12, 35.36].forEach((t0, k) => sfxYazi(ctx, 'DIN', 170 + k * 120, 260 + k * 40, 80, -8 + k * 6, belir(t, t0), '#8ad0f0', 1 - aralik(t, t0 + 0.7, t0 + 1.1))); },
  { masa: t => ({ dalga: Math.max(0, ...[34.9, 35.12, 35.36].map(a => t > a ? Math.exp(-(t - a) * 3) : 0)) }) }),
  // S14 — baba elini göğsüne koyar: "Ben dın dın dın'la da kırılıyorum bu arada, ayrı mesele."
  babaYakin(36.45, 39.0, KD(260, 1100, 940, 1.6, 0.03), (m, n, t) => {
    m.kas = { yuk: 0.7, kiz: 0 }; m.esyaB = null; kolProgrami(m, t, [[36.6, 39.0, null, [0.3, 1.05], null, -70, null, 'acik']]);
  }, function (ctx, t) { const [x, y] = ekrana(this.k, [this.m.x + 0.3 * this.m.R, this.m.y + 1.0 * this.m.R]); kirikKalp(ctx, x - 160, y - 120, 70, belir(t, 37.6)); }),
  // S15 — baba eşine döner: "Çok istiyorsan söyleyeyim diyorum. Senin kendin istemen lazım, ben istemiyorum."
  babaYakin(39.0, 43.7, KD(350, 1150, 980, 1.35, 0.03), (m, n, t) => {
    m.don = 0.35; m.goz = { tip: 'acik', bak: [0.8, 0] }; m.esyaB = null;
    kolProgrami(m, t, [[39.2, 41.0, null, [1.5, 0.7], null, 25, null, 'acik'], [41.1, 42.4, null, [1.6, 0.4], null, 60, null, 'isaret'], [42.5, 43.7, null, [0.3, 1.05], null, -70, null, 'acik']]);
    n.kas = { yuk: 0.2, kiz: 0.5 };
  }),
  // S16 — anne (ağzı kapalı, sözlerini baba aktarır): "Sana diyor, buna diyor… ben artık istemiyorum."
  yemekCekim(43.7, 50.6, KD(830, 1130, 960, 1.45, 0.03), (m, n, t) => {
    n.kas = { yuk: 0.1, kiz: 0.6 }; n.goz = { tip: 'acik', bak: [-0.6, 0] }; n.don = -0.3;
    kolProgrami(n, t, [avuc(43.9, 46.6), [46.8, 48.6, null, [0.25, 1.05], null, -70, null, 'acik'], [48.7, 50.6, [-1.45, 0.2], null, -10, null, 'isaret', null]]);
    if (t > 48.8) n.elA = [n.elA[0] + 0.18 * Math.sin(t * 9), n.elA[1]];
    if (t > 46.8 && t < 48.6) n.goz = { tip: 'kapali' };
  }),
  // S17 — baba şakağına dokunur: "O yüzden sen benim istemediğim bir şey yapıyorsun. Anlatabiliyor muyum?"
  babaYakin(50.6, 53.5, KD(260, 1100, 940, 1.6, 0.03), (m, n, t) => {
    m.esyaB = null; m.don = 0.25; m.goz = { tip: 'acik', bak: [0.6, 0] };
    kolProgrami(m, t, [[50.8, 52.5, null, [1.5, 0.7], null, 25, null, 'acik'], [52.6, 53.5, null, [0.62, -1.5], null, -10, null, 'isaret']]);
  }),
  // S18 — baba sinirli (bıp): "Anlatamıyorsun ***, anlatamıyorsun."
  babaYakin(53.5, 56.2, KD(260, 1080, 920, 1.75, 0.03), (m, n, t) => {
    m.kas = { yuk: -0.5, kiz: 1 }; m.esyaB = null; kolProgrami(m, t, [[53.7, 56.2, null, [1.25, 0.9], null, 20, null, 'yumruk']]);
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.m, 0, -2.0)); firtinaBulutu(ctx, x, y, 0.7, t, belir(t, 54.0) * 0.9); }),
  // S19 — ikisi: baba avuçlarını açar: "Ne yapayım ben şimdi, çağırayım mı çağırmayayım mı?"; anne başını çevirir
  yemekCekim(56.2, 61.4, KD(540, 1200, 980, 1.15, 0.03), (m, n, t) => {
    m.don = 0.3; m.goz = { tip: 'acik', bak: [0.8, 0] }; m.kas = { yuk: 0.8, kiz: 0 }; m.esyaB = null; yuz(m, t);
    kolProgrami(m, t, [avuc(56.4, 61.4)]);
    n.goz = { tip: 'yari', bak: [0.8, -0.3] }; n.don = 0.25; n.kas = { yuk: 0.1, kiz: 0.7 }; n.basEgim = 6;
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.m, 0, 0)); soruYagmuru(ctx, x, y, t, 57.5, 0.9, 3, 230); }, { konusur: true }),
  // S20 — baba koridoru gösterir: "Çok istiyorsan sen git, dedim, söyle."
  babaYakin(61.4, 63.55, KD(260, 1100, 940, 1.55, 0.03), (m, n, t) => {
    m.esyaB = null; m.kas = { yuk: 0.5, kiz: 0.3 }; m.goz = { tip: 'acik', bak: [-0.6, -0.2] }; m.don = -0.2;
    kolProgrami(m, t, [[61.5, 63.55, [-1.7, 0.1], null, -60, null, 'isaret', null]]);
  }),
  // S21 — anne kalkıp kararlı adımlarla gider: "Söylerim diyor." · baba: "Bak bu kadar sinirli kadın."
  yemekCekim(63.55, 66.0, KD(600, 1200, 980, 1.1, 0.03), (m, n, t) => {
    m.goz = { tip: 'genis', bak: [0.8, -0.2] }; m.kas = { yuk: 0.95, kiz: 0 }; m.esyaB = null;
    const kalk = yumusak(aralik(t, 63.7, 64.2)), git = aralik(t, 64.25, 65.9);
    if (kalk > 0) {
      const s = kisi(kar(YEM.anneX, 1300, yumusak(git)), YEM.zemin, 94, t, 1.3);
      s.y = n.y - 0.9 * n.R * kalk; if (kalk < 1) s.bacak = { oturma: true };
      Object.assign(s, { goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: -0.3, kiz: 0.9 }, agiz: { acik: 0, gulum: -0.2 }, don: 0.45 });
      if (git > 0) yuru(s, t, 1.4, 1);
      Object.assign(n, s);
    }
  }, null, { konusur: true }),
  // S22 — anne oğlun kapısını tıklatır: "Tık tık tık."
  koridorCekim(66.0, 67.9, KD(540, 1200, 980, 1.15, 0.03), function (ctx, t) {
    ogulKapisi(ctx, t, 0);
    const p = kisi(400, KOR.zemin + 10, 94, t, 1.3);
    Object.assign(p, { goz: { tip: 'acik', bak: [0.8, 0] }, agiz: { acik: 0, gulum: 0.3 }, kas: { yuk: 0.5, kiz: 0 }, don: 0.45 });
    const vur = Math.max(...[66.08, 66.3, 66.55].map(a => Math.max(0, 1 - Math.abs(t - a) / 0.09)));
    kolProgrami(p, t, [[66.0, 67.9, null, [1.75 + 0.15 * vur, -0.1], null, 80, null, 'yumruk']]);
    insanCiz(ctx, KARAKTER.anne, p, t); this.p = p;
  }, function (ctx, t) {
    [66.08, 66.3, 66.55].forEach((a, k) => { const [x, y] = ekrana(this.k, [KOR.kapiX - 120, KOR.zemin - 560 + k * 40]); sfxYazi(ctx, 'TIK', x + 40 + k * 20, y - 60, 54, -6, belir(t, a, 0.2), '#ffffff', 1 - aralik(t, a + 0.5, a + 0.9)); });
  }),
  // S23 — oğlun odası: arkada kapı açılır, anne başını uzatır: "Oğluşum. Babanla yemek yiyoruz…"
  odaCekim(67.9, 76.1, KD(640, 1220, 960, 1.05, 0.03), (p, t) => {
    p.elA = [-0.75, 2.1 - 0.06 * Math.max(0, Math.sin(t * 14))]; p.elB = [0.75, 2.1 - 0.06 * Math.max(0, Math.sin(t * 13 + 1))];
  }, null, t => yumusak(aralik(t, 68.0, 68.6)), (c, t) => anneKapida(c, t, q => {
    if (t > 75.2) { q.basEgim = -12; q.goz = { tip: 'yari', bak: [-0.4, 0.6] }; q.agiz = { acik: 0, gulum: -0.1 }; }
    if (t > 70.2 && t < 72.0) { q.elA = [-1.55, 0.6]; }
  })),
  // S24 — oğul yakın: kulaklığı kaydırır "Anne." … "Kapıyı kapat." (gözü ekranda)
  odaCekim(76.1, 79.45, KD(590, 1130, 920, 1.7, 0.03), (p, t) => {
    p.kay = yumusak(aralik(t, 76.05, 76.35)) * (1 - yumusak(aralik(t, 76.9, 77.5)));
    p.goz = { tip: 'yari', bak: t > 76.2 && t < 77.2 ? [0.6, 0.1] : [-0.85, 0.15] };
    if (t < 77.5) { p.elB = [1.15, 0.0 + 0.4 * (1 - p.kay)]; p.elTipB = 'acik'; p.elAciB = derece(20); }
  }, null, t => 1, (c, t) => anneKapida(c, t)),
  // S25 — anne kapıyı kendi yüzüne yavaşça kapatır
  koridorCekim(79.45, 83.65, KD(540, 1200, 980, 1.1, 0.03), function (ctx, t) {
    const kapi = 1 - yumusak(aralik(t, 80.1, 82.8));
    ogulKapisi(ctx, t, kapi, c => { c.fillStyle = 'rgba(90,150,255,0.18)'; c.fillRect(KOR.kapiX - 150, KOR.zemin - KOR.kapiH, KOR.kapiW, KOR.kapiH); });
    const p = kisi(420, KOR.zemin + 10, 94, t, 1.3);
    Object.assign(p, { goz: { tip: 'yari', bak: [0.8, 0.3] }, agiz: { acik: 0, gulum: -0.25 }, kas: { yuk: 0.8, kiz: 0 }, don: 0.45, basEgim: 5 });
    kolProgrami(p, t, [[79.6, 82.9, null, [kar(2.4, 1.6, aralik(t, 80.1, 82.8)), 1.2], null, 70, null, 'acik']]);
    insanCiz(ctx, KARAKTER.anne, p, t);
  }),
  // S26 — anne gözyaşlarını silerek döner
  koridorCekim(83.65, 86.7, KD(540, 1200, 980, 1.15, 0.03), function (ctx, t) {
    ogulKapisi(ctx, t, 0);
    const p = kisi(kar(560, 200, yumusak(aralik(t, 83.8, 86.6))), KOR.zemin + 10, 94, t, 1.3); yuru(p, t, 0.9, 0.8);
    Object.assign(p, { goz: { tip: 'kapali' }, agiz: { acik: 0, gulum: -0.3 }, kas: { yuk: 0.85, kiz: 0 }, don: -0.4, basEgim: -6 });
    kolProgrami(p, t, [[83.8, 86.7, null, [0.32, -1.35], null, -20, null, 'acik']]);
    insanCiz(ctx, KARAKTER.anne, p, t);
    const [gx, gy] = kafaDunya(p, -0.35, -0.1); for (let k = 0; k < 2; k++) { const u = ((t - 83.7) * 0.9 + k * 0.5) % 1; damla(ctx, gx, gy + u * 80, 0.7, '#8fd3f4', Math.sin(u * Math.PI)); }
  }),
  // S27 — anne sofraya döner, babayı gösterir: "Bu çocuğun özgürlüğe ihtiyacı var. Bunu ona vereceksin, tamam mı?"
  yemekCekim(86.7, 91.75, KD(540, 1200, 980, 1.15, 0.03), (m, n, t) => {
    n.kas = { yuk: 0.5, kiz: 0.5 }; n.goz = { tip: 'acik', bak: [-0.9, 0] }; n.don = -0.35;
    n.basY = t > 90.9 ? 0.06 * Math.sin((t - 90.9) * 12) * (1 - aralik(t, 91.0, 91.7)) : 0;
    kolProgrami(n, t, [[86.9, 88.6, null, [0.32, -1.3], null, -20, null, 'acik'], [88.7, 91.75, [-1.75, 0.75], null, -80, null, 'isaret', null]]);
    m.goz = { tip: 'genis', bak: [0.8, 0] }; m.kas = { yuk: 0.9, kiz: 0 }; m.esyaB = null;
  }, function (ctx, t) { const [gx, gy] = ekrana(this.k, kafaDunya(this.n, -0.35, -0.1)); damla(ctx, gx, gy + 30, 0.9, '#8fd3f4', 1 - aralik(t, 87.6, 88.4)); }),
  // S28 — baba: "Bu nedir oğlum ya? Öyle de dönüyor bana giriyor, böyle de dönüyor bana giriyor kardeşim."
  babaYakin(91.75, 97.0, KD(260, 1100, 940, 1.6, 0.03), (m, n, t) => {
    m.esyaB = null; m.kas = { yuk: 0.85, kiz: 0 };
    kolProgrami(m, t, [avuc(91.9, 93.4), [93.5, 95.0, null, [1.55, 0.3], null, 40, null, 'acik'], [95.1, 96.6, [-1.55, 0.3], null, -40, null, 'acik', null], avuc(96.6, 97.0)]);
  }),
];

// AKÜ SUYU — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Ağız kuralları: anlatıcı yalnız stüdyoda ve kelime aralıklarında konuşur; kahkahalar sunucuda (ağzı eliyle kapalı gülümser).
// Anılarda: baba ve oğul yalnız kendi alıntılarında, çırak "köfte al" satırında; kalan anlatım dış ses (ağızlar kapalı).
const KOM_SATIR = [[0.0, 9.54], [10.06, 57.46], [58.52, 61.0], [61.4, 63.0], [63.82, 65.7], [66.06, 74.6], [75.74, 87.12]];
const BABA_SATIR = [[1.76, 3.0], [3.28, 6.22]];
const OGUL_SATIR = [[6.52, 8.3]];
const CIRAK_SATIR = [[48.28, 50.88]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);
const kapaliAgiz = (g = 0.3) => ({ acik: 0, gulum: g });

// sunucu kıkırdar: göz mutlu, eli ağzında, omuzlar yavaşça sallanır
function kikir(p, t, g = 1) {
  p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0.05, sekil: 'A', gulum: 0.9 }; p.kas = { yuk: 0.6, kiz: 0 };
  p.basY = (p.basY || 0) + 0.02 * g * Math.sin(t * 5); p.basEgim = 4 + 3 * g * Math.sin(t * 2.5);
  p.elB = [0.1, 0.05]; p.elTipB = 'yumruk';
}
// ---------------------------------------------------------------- stüdyo
function komedyenPoz(t) {
  const i = kareNo(t), p = oturan(320, STD.oturak, 108, t, 0);
  const k = konusuyor(t, KOM_SATIR);
  Object.assign(p, { don: 0.22, basEgim: YUZ.egim[i], goz: { tip: 'acik', bak: [0.5, 0] }, kas: { yuk: 0.4, kiz: 0 },
    agiz: satirAgiz(t, KOM_SATIR, kapaliAgiz(0.4)), kirp: YUZ.kirp[i] === '1' });
  p.elA = [-0.85, 2.55]; p.elB = [0.85, 2.55];
  if (k) {      // konuşurken eller yavaşça anlatır (her 3 sn'de bir değişen poz)
    const n = Math.floor(t / 3) % 4;
    const pozlar = [[[-1.4, 1.2], [1.4, 1.3]], [[-0.85, 2.55], [1.7, 0.9]], [[-1.6, 0.8], [0.85, 2.55]], [[-1.2, 1.5], [1.2, 1.5]]];
    const u = yumusak(((t % 3) / 0.5)), [a, b] = pozlar[n], [a0, b0] = pozlar[(n + 3) % 4];
    p.elA = karN(a0, a, u); p.elB = karN(b0, b, u); p.elTipA = 'acik'; p.elTipB = 'acik'; p.elAciA = derece(-20); p.elAciB = derece(20);
  }
  return p;
}
function sunucuPoz(t, g = 1) {
  const i = kareNo(t), p = oturan(790, STD.oturak, 98, t, 1.4);
  Object.assign(p, { don: -0.25, goz: { tip: 'acik', bak: [-0.6, 0] }, agiz: kapaliAgiz(0.5), kirp: YUZ.kirp[(i + 9) % YUZ.kirp.length] === '1' });
  p.elA = [-0.85, 2.55]; p.elB = [0.85, 2.55];
  kikir(p, t, g);
  return p;
}
function studyoCekim(a, b, kam, ek, ayar) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      studyo(ctx, t); const c = komedyenPoz(t), s = sunucuPoz(t);
      if (ayar) ayar(c, s, t);
      insanCiz(ctx, KARAKTER.sunucu, s, t); insanCiz(ctx, KARAKTER.komedyen, c, t); studyoMasa(ctx);
      ctx.restore(); this.k = k; this.c = c; this.s = s;
    },
    arayuz: ek || (() => { }),
  };
}
// ---------------------------------------------------------------- anı sahneleri: genel kalıp
function aniCekim(a, b, kam, sahne, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = sahne(ctx, t); ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
function gencPoz(t, x, zemin = SNY.zemin) {
  const i = kareNo(t), p = kisi(x, zemin, 92, t, 0.6);
  Object.assign(p, { goz: { tip: 'acik', bak: [0.4, 0] }, kas: { yuk: 0.3, kiz: 0 }, agiz: satirAgiz(t, OGUL_SATIR, kapaliAgiz(0.2)), kirp: YUZ.kirp[i] === '1',
    elA: [-0.4, 1.95], elTipA: 'yumruk', elB: [0.4, 2.0], elTipB: 'yumruk' });
  return p;
}
function digerPoz(t, x, faz, zemin = SNY.zemin, R = 94) {
  const i = kareNo(t), p = kisi(x, zemin, R, t, faz);
  Object.assign(p, { goz: { tip: 'acik', bak: [-0.4, 0] }, agiz: kapaliAgiz(0.3), kirp: YUZ.kirp[(i + Math.round(faz * 10)) % YUZ.kirp.length] === '1',
    elA: [-0.4, 1.95], elTipA: 'yumruk', elB: [0.4, 2.0], elTipB: 'yumruk' });
  return p;
}
const sinsi = p => { p.goz = { tip: 'yari', bak: [-0.7, 0.2] }; p.agiz = { acik: 0, gulum: 0.8 }; p.kas = { yuk: -0.1, kiz: 0.4 }; };
function oturt(p, oturak) { p.y = oturak - 3.3 * p.R; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; }
const AKU_X = 880, AKU_UST = SNY.zemin - 190;

// ---------------------------------------------------------------- çekimler
// kesmeler: 1.48 6.45 10.0 13.0 18.0 21.0 23.7 28.0 33.1 37.3 40.9 46.5 51.5 55.5 58.4 61.3 66.0 71.8 76.7 78.7 83.6 · süre 88.3
const CEKIMLER = [
  // S1 — stüdyo: "Ben Pınarhisar sanayisinde çalışıyorum." + başlık
  studyoCekim(0, 1.48, KD(540, 1060, 980, 1.0, 0.03), function (ctx, t) { kart(ctx, 540, 230, 520, 150, '#c0502a', 'AKÜ SUYU', null, belir(t, 0.1), -2); }),
  // S2 — ev: baba kanepede: "Senden bir bok olmaz. Git yazın 3 ay sigara paranı kazan. Benim paketimden alma."
  aniCekim(1.48, 6.45, KD(520, 1150, 1000, 1.08, 0.03), (ctx, t) => {
    evSalon(ctx, t);
    const i = kareNo(t), b = oturan(250, EV.oturak, 100, t, 0.3);
    Object.assign(b, { don: 0.3, basEgim: konusuyor(t, BABA_SATIR) ? YUZ.egim[i] : 2, goz: { tip: 'yari', bak: [0.8, 0] }, kas: { yuk: -0.2, kiz: 0.6 }, agiz: satirAgiz(t, BABA_SATIR, kapaliAgiz(-0.2)), kirp: YUZ.kirp[i] === '1' });
    kolProgrami(b, t, [[1.9, 3.1, null, [1.9, 1.0], null, 70, null, 'isaret'], [3.3, 4.9, null, [1.95, 0.3], null, 60, null, 'isaret'], [5.0, 6.45, null, [1.3, 1.4], null, 0, null, 'yumruk']]);
    if (t > 5.1) b.esyaB = paketEl;
    const g = gencPoz(t, 790, EV.zemin); g.don = -0.3; g.goz = { tip: 'bezgin', bak: [-0.8, 0] };
    kanepeOn(ctx); insanCiz(ctx, KARAKTER.baba, b, t); insanCiz(ctx, KARAKTER.genc, g, t);
    return { b, g };
  }, function (ctx, t) {
    rozet(ctx, 760, 400, '3 AY YAZIN ÇALIŞ', '#3e6fb0', belir(t, 4.0) * (1 - gecis(t, 4.9, 5.2)), 3, 0.8);
    rozet(ctx, 600, 400, 'PAKETİMDEN ALMA!', '#d9534f', belir(t, 5.3), -3, 0.85);
  }),
  // S3 — oğul: "Tamam! Sana mı eyvallah edeceğim?" → iki tane yapıştırır
  aniCekim(6.45, 10.0, KD(560, 1100, 1000, 1.2, 0.04), (ctx, t) => {
    evSalon(ctx, t);
    const i = kareNo(t), b = oturan(250, EV.oturak, 100, t, 0.3);
    Object.assign(b, { don: 0.3, goz: { tip: 'sikik', bak: [0.8, 0] }, kas: { yuk: -0.4, kiz: 1 }, agiz: kapaliAgiz(-0.4), kirp: YUZ.kirp[i] === '1' });
    const g = gencPoz(t, 790, EV.zemin); g.don = -0.3; g.basEgim = konusuyor(t, OGUL_SATIR) ? YUZ.egim[i] : 0;
    g.elA = [0.62, 1.95]; g.elB = [-0.62, 2.1]; g.goz = { tip: 'acik', bak: [-0.8, 0] }; g.kas = { yuk: -0.1, kiz: 0.5 };
    if (t > 8.85) { g.goz = { tip: 'sikik', bak: [-0.8, 0] }; g.elA = [-0.55, 0.15]; g.elTipA = 'acik'; g.elB = [0.4, 2.0]; g.agiz = { acik: 0, gulum: -0.4 }; }
    kanepeOn(ctx); insanCiz(ctx, KARAKTER.baba, b, t); insanCiz(ctx, KARAKTER.genc, g, t);
    return { b, g };
  }, function (ctx, t) {
    rozet(ctx, 760, 420, 'ŞAP!', '#e0a030', zarfAc(t, 8.85, 9.4, 0.15, 0.2), -8, 0.9);
    rozet(ctx, 820, 520, 'ŞAP!', '#e0a030', zarfAc(t, 9.3, 10.0, 0.15, 0.2), 8, 0.9);
  }),
  // S4 — sanayi: "Lastikçinin yanına verdi. Aldığım para kıyafeti yıkamaz."
  aniCekim(10.0, 13.0, KD(560, 1100, 1000, 1.05, 0.03), (ctx, t) => {
    sanayi(ctx, t, 0); lastikYigini(ctx, 1000, SNY.zemin, 5);
    const u = digerPoz(t, 720, 1.1, SNY.zemin, 100); u.goz = { tip: 'acik', bak: [-0.8, 0] };
    kolProgrami(u, t, [[10.2, 11.2, [-1.9, 1.2], null, 70, null, 'isaret']]);
    const g = gencPoz(t, 330); g.don = 0.25;
    if (t > 11.3) { g.goz = { tip: 'bezgin', bak: [0, 0.4] }; g.kas = { yuk: 0.8, kiz: 0 }; g.agiz = kapaliAgiz(-0.3); g.elB = [1.2, 1.2]; g.elTipB = 'acik'; g.elAciB = derece(60); }
    insanCiz(ctx, KARAKTER.usta, u, t); insanCiz(ctx, KARAKTER.genc, g, t);
  }, function (ctx, t) {
    rozet(ctx, 330, 430, 'ÇIRAK', '#e0a030', belir(t, 10.4), -4, 0.85);
    kart(ctx, 600, 300, 560, 140, '#5a9a4a', 'HAFTALIK: 3 KURUŞ', null, belir(t, 11.9), 2);
  }),
  // S5 — stüdyo: "Sanayi de *** dolu. Bütün itleri, atmaları, yanaşmaları…"
  studyoCekim(13.0, 18.0, KD(420, 1000, 940, 1.3, 0.04)),
  // S6 — sanayi sırası: lastikçi, oto elektrikçi… önlerinde çıraklar
  aniCekim(18.0, 21.0, KD(540, 1100, 1000, 1.0, 0.0), (ctx, t) => {
    const kay = (t - 18) * 140; sanayi(ctx, t, kay);
    ctx.save(); ctx.translate(-kay, 0);
    const c1 = digerPoz(t, 300, 0.4), c2 = digerPoz(t, 860, 2.2), c3 = digerPoz(t, 1420, 3.1);
    for (const p of [c1, c2, c3]) sinsi(p);
    insanCiz(ctx, KARAKTER.cirak1, c1, t); insanCiz(ctx, KARAKTER.cirak2, c2, t); insanCiz(ctx, KARAKTER.cirak1, c3, t);
    ctx.restore();
  }),
  // S7 — stüdyo yakın: "Bu kadar *** olan yerde olağanüstü bir hâl olmaz mı? Olur."
  studyoCekim(21.0, 23.7, KD(330, 930, 900, 1.6, 0.04), function (ctx, t) { rozet(ctx, 540, 280, 'OLUR!', '#c0502a', belir(t, 23.5), -4, 1.0); }),
  // S8 — çırak etrafına bakınır, lastik tamiri öğrenir
  aniCekim(23.7, 28.0, KD(540, 1100, 1000, 1.15, 0.04), (ctx, t) => {
    sanayi(ctx, t, 0); lastikYigini(ctx, 1000, SNY.zemin, 5);
    const g = gencPoz(t, 480); g.goz = { tip: 'acik', bak: [Math.sin(t * 0.9) * 0.9, 0] }; g.agiz = kapaliAgiz(0.1);
    if (t > 26.5) { g.elA = [-1.0, 2.1]; g.elB = [1.0, 2.1]; g.elTipA = 'acik'; g.elTipB = 'acik'; g.goz = { tip: 'acik', bak: [0, 0.5] }; }
    insanCiz(ctx, KARAKTER.genc, g, t);
    if (t > 26.5) lastik(ctx, 480, g.y + 2.3 * g.R, 120);
  }, function (ctx, t) { rozet(ctx, 540, 380, 'LASTİK TAMİRİ', '#3e6fb0', belir(t, 26.7), 3, 0.85); }),
  // S9 — eski çıraklar fısıldaşır; çırak onlardan uzak durur
  aniCekim(28.0, 33.1, KD(560, 1100, 1000, 1.05, 0.03), (ctx, t) => {
    sanayi(ctx, t, 300);
    const g = gencPoz(t, 230); g.don = 0.3; g.goz = { tip: 'acik', bak: [0.8, 0] }; g.kas = { yuk: 0.6, kiz: 0 }; g.elA = [0.62, 1.95]; g.elB = [-0.62, 2.1];
    const c1 = digerPoz(t, 700, 0.4), c2 = digerPoz(t, 930, 2.2);
    sinsi(c1); sinsi(c2); c1.don = 0.3; c1.goz.bak = [0.7, 0]; c2.don = -0.3;
    c1.elB = [1.2, 0.2]; c1.elTipB = 'acik'; c1.elAciB = derece(80);    // fısıltı eli
    insanCiz(ctx, KARAKTER.genc, g, t); insanCiz(ctx, KARAKTER.cirak2, c2, t); insanCiz(ctx, KARAKTER.cirak1, c1, t);
  }, function (ctx, t) {
    dusunceBulutu(ctx, 800, 330, 420, 280, [820, 560], belir(t, 30.0), c => aku(c, 0, -60, 0.55, 0, t));
    rozet(ctx, 330, 420, 'UZAK DUR', '#5a9a4a', belir(t, 31.9), -4, 0.8);
  }),
  // S10 — stüdyo geniş: "Öğlen yemeğine gideceğiz… Çay söylediler… Gel dedi Şenol abi."
  studyoCekim(33.1, 37.3, KD(540, 1060, 980, 1.02, 0.03)),
  // S11 — karşı dükkânın önü: herkes taburelerde; çırağa kapakları açık akü bırakılmış
  aniCekim(37.3, 40.9, KD(560, 1150, 860, 1.0, 0.04), (ctx, t) => {
    sanayi(ctx, t, 560);
    const ps = [[KARAKTER.cirak1, 150, 0.4], [KARAKTER.usta, 400, 1.2], [KARAKTER.cirak2, 650, 2.2]].map(([K, x, f]) => {
      tabure(ctx, x, SNY.zemin - 260); const p = digerPoz(t, x, f, SNY.zemin, 90); oturt(p, SNY.zemin - 260); sinsi(p); p.goz.bak = [0.8, 0.3]; return [K, p];
    });
    ps[1][1].elB = [1.0, 1.6]; ps[1][1].esyaB = cayEl;
    for (const [K, p] of ps) insanCiz(ctx, K, p, t);
    aku(ctx, AKU_X, AKU_UST, 1.0, 1, t);
  }, function (ctx, t) {
    rozet(ctx, 870, 560, 'AKÜ', '#3a3e48', belir(t, 39.4), -3, 0.9);
    rozet(ctx, 760, 420, 'KAPAKLAR AÇIK', '#d9534f', belir(t, 40.2), 3, 0.8);
  }),
  // S12 — çırak aküye oturur; ötekiler biliyor
  aniCekim(40.9, 46.5, KD(620, 1150, 860, 1.05, 0.03), (ctx, t) => {
    sanayi(ctx, t, 560);
    const ps = [[KARAKTER.cirak1, 150, 0.4], [KARAKTER.usta, 400, 1.2], [KARAKTER.cirak2, 650, 2.2]].map(([K, x, f]) => {
      tabure(ctx, x, SNY.zemin - 260); const p = digerPoz(t, x, f, SNY.zemin, 90); oturt(p, SNY.zemin - 260); sinsi(p); p.goz.bak = [0.8, 0.3];
      if (t > 43.6) { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.9 }; }
      return [K, p];
    });
    for (const [K, p] of ps) insanCiz(ctx, K, p, t);
    aku(ctx, AKU_X, AKU_UST, 1.0, 1, t);
    const g = gencPoz(t, AKU_X); oturt(g, AKU_UST + 6); g.don = -0.2; g.goz = { tip: 'acik', bak: [-0.6, 0] }; g.agiz = kapaliAgiz(0.3);
    insanCiz(ctx, KARAKTER.genc, g, t);
  }, function (ctx, t) {
    kart(ctx, 540, 300, 640, 170, '#5a9a4a', 'AKÜ SUYU', 'kot pantolonu bile eritir', belir(t, 44.6), -2);
  }),
  // S13 — çay içer; çırak: "Git, Zahit abiden 5 porsiyon köfte ekmek al."
  aniCekim(46.5, 51.5, KD(720, 1100, 860, 1.2, 0.03), (ctx, t) => {
    sanayi(ctx, t, 560);
    tabure(ctx, 650, SNY.zemin - 260);
    const i = kareNo(t), c = digerPoz(t, 650, 2.2, SNY.zemin, 90); oturt(c, SNY.zemin - 260);
    Object.assign(c, { don: 0.3, goz: { tip: 'yari', bak: [0.8, 0] }, agiz: satirAgiz(t, CIRAK_SATIR, { acik: 0, gulum: 0.7 }), basEgim: konusuyor(t, CIRAK_SATIR) ? YUZ.egim[i] : 0 });
    kolProgrami(c, t, [[48.0, 50.9, null, [1.9, 1.0], null, 70, null, 'isaret']]);
    insanCiz(ctx, KARAKTER.cirak2, c, t);
    aku(ctx, AKU_X, AKU_UST, 1.0, 1, t);
    const g = gencPoz(t, AKU_X); oturt(g, AKU_UST + 6); g.don = -0.2; g.goz = { tip: 'acik', bak: [-0.7, 0] };
    g.elB = [0.9, 1.0]; g.esyaB = cayEl; if (t < 47.7) { g.elB = [0.5, 0.35]; g.goz = { tip: 'mutlu' }; }
    insanCiz(ctx, KARAKTER.genc, g, t);
  }, function (ctx, t) { kart(ctx, 600, 300, 600, 150, '#c0644e', '5 × KÖFTE EKMEK', null, belir(t, 49.7), 2); }),
  // S14 — motosiklet hazır; ayağa kalkar, bir soğukluk hisseder
  aniCekim(51.5, 55.5, KD(560, 1100, 900, 1.05, 0.03), (ctx, t) => {
    sanayi(ctx, t, 560);
    motosiklet(ctx, 260, 1260, 0.82, t, 0);
    aku(ctx, AKU_X, AKU_UST, 1.0, 1, t);
    const g = gencPoz(t, 640); const kalk = gecis(t, 51.5, 52.0);
    if (kalk < 1) { g.y -= (1 - kalk) * 0; }
    g.don = -0.1; g.goz = { tip: t > 52.6 ? 'yari' : 'acik', bak: [0, 0] }; g.kas = { yuk: t > 52.6 ? 0.8 : 0.3, kiz: 0 }; g.agiz = kapaliAgiz(t > 52.6 ? -0.2 : 0.2);
    if (t > 52.8) { g.elA = [-0.62, 2.9]; g.elB = [0.62, 2.9]; g.elTipA = 'acik'; g.elTipB = 'acik'; }
    insanCiz(ctx, KARAKTER.genc, g, t);
  }, function (ctx, t) { rozet(ctx, 640, 420, 'BİR SOĞUKLUK…', '#5ab0d8', belir(t, 52.8), -3, 0.85); }),
  // S15 — stüdyo: "Abi, arkamdaki don tülbent bezi gibi olmuş." → sunucu kahkaha
  studyoCekim(55.5, 58.4, KD(640, 1000, 940, 1.25, 0.04), null, (c, s, t) => kikir(s, t, 1.6)),
  // S16 — pantolonun arkası yakın: delikler büyür (sansürlü)
  aniCekim(58.4, 61.3, KD(540, 1100, 1000, 1.0, 0.0), (ctx, t) => {
    sanayi(ctx, t, 560); ctx.fillStyle = 'rgba(30,30,40,0.45)'; ctx.fillRect(-700, -700, W + 1400, 3200);
  }, function (ctx, t) {
    pantolonArka(ctx, 540, 900, 1.25, gecis(t, 58.6, 60.4), 1);
    rozet(ctx, 540, 330, 'PANTOLON KOMPLE GİTMİŞ', '#d9534f', belir(t, 59.4), -2, 0.75);
  }),
  // S17 — motora atlar, yola çıkar: rüzgâr, "soğuk bir yerden alıyor"
  aniCekim(61.3, 66.0, KD(540, 1100, 1000, 1.05, 0.0), (ctx, t) => {
    sanayi(ctx, t, (t - 61.3) * 520 + 560);
    const yuk = 0.03 * Math.sin(t * 20) * gecis(t, 61.6, 62.0);
    motosiklet(ctx, 520, 1250 + yuk, 0.95, t, gecis(t, 61.5, 62.2));
    const g = gencPoz(t, 470); oturt(g, 1236); g.don = 0.3; g.elB = [2.3, 0.9]; g.elTipB = 'yumruk'; g.elA = [1.6, 1.0]; g.elTipA = 'yumruk';
    g.goz = { tip: t > 63.8 ? 'sikik' : 'acik', bak: [0.9, 0] }; g.agiz = kapaliAgiz(t > 63.8 ? -0.3 : 0.4); g.kas = { yuk: t > 63.8 ? 0.9 : 0.3, kiz: 0 };
    insanCiz(ctx, KARAKTER.genc, g, t);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let k = 0; k < 5; k++) { const y = 900 + k * 110, x = 1200 - ((t * 900 + k * 260) % 1600); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 160, y); ctx.stroke(); }
  }, function (ctx, t) { rozet(ctx, 540, 400, 'BRRR!', '#5ab0d8', belir(t, 64.4), 4, 0.95); }),
  // S18 — dikiz aynasına bakar: ne pantolon kalmış ne don (sansür)
  aniCekim(66.0, 71.8, KD(470, 900, 1150, 1.5, 0.03), (ctx, t) => {
    sanayi(ctx, t, (t - 61.3) * 520 + 560);
    motosiklet(ctx, 520, 1250, 0.95, t, 1);
    const g = gencPoz(t, 470); oturt(g, 1236); g.don = 0.3; g.elB = [2.3, 0.9]; g.elTipB = 'yumruk'; g.elA = [1.6, 1.0]; g.elTipA = 'yumruk';
    g.goz = { tip: 'acik', bak: [0.9, -0.3] }; g.agiz = kapaliAgiz(0);
    if (t > 67.6) korku(g, t, [0.9, -0.3]);
    insanCiz(ctx, KARAKTER.genc, g, t);
  }, function (ctx, t) { dikizAynasi(ctx, 720, 520, 0.9, belir(t, 66.8)); }),
  // S19 — motordan atlar, yere oturur; hiç kalkmaz
  aniCekim(71.8, 76.7, KD(560, 1150, 1000, 1.05, 0.03), (ctx, t) => {
    sanayi(ctx, t, 1400);
    motosiklet(ctx, 760, 1260, 0.82, t, 0);
    const g = gencPoz(t, 400); const in_ = gecis(t, 73.1, 73.9);
    if (in_ > 0) { oturt(g, kar(SNY.zemin - 470, SNY.zemin + 40, in_)); if (in_ > 0.6) g.bacak = { diz: true }; }
    g.goz = { tip: in_ > 0.5 ? 'kapali' : 'genis', bak: [0, 0] }; g.kas = { yuk: 0.9, kiz: 0 }; g.agiz = kapaliAgiz(-0.2);
    if (in_ > 0.5) { g.elA = [-0.62, 2.9]; g.elB = [0.62, 2.9]; }
    insanCiz(ctx, KARAKTER.genc, g, t);
  }, function (ctx, t) { rozet(ctx, 400, 600, 'HİÇ KALKMADIM', '#3e6fb0', belir(t, 75.8), -3, 0.85); }),
  // S20 — sanayi yıkılıyor: herkes güler
  aniCekim(76.7, 78.7, KD(540, 1100, 1000, 1.0, 0.02), (ctx, t) => {
    sanayi(ctx, t, 0); lastikYigini(ctx, 1080, SNY.zemin, 5);
    const ps = [[KARAKTER.cirak1, 220, 0.4], [KARAKTER.usta, 540, 1.2], [KARAKTER.cirak2, 860, 2.2]].map(([K, x, f]) => { const p = digerPoz(t, x, f); gul(p, t, 0.8, f); p.elA = [-0.62, 2.9]; return [K, p]; });
    for (const [K, p] of ps) insanCiz(ctx, K, p, t);
  }, function (ctx, t) { kart(ctx, 540, 320, 520, 150, '#e0a030', 'HA HA HA!', null, belir(t, 77.0), -3); }),
  // S21 — stüdyo: "Allah'tan fotoğraf makinesi yok o zaman… logo gibi, amblem böyle!"
  studyoCekim(78.7, 83.6, KD(540, 1060, 980, 1.02, 0.03), function (ctx, t) { fotoMakinesi(ctx, 540, 330, 0.8, belir(t, 79.2) * (1 - gecis(t, 80.8, 81.2))); }, (c, s, t) => kikir(s, t, 1.4)),
  // S22 — stüdyo yakın: "Bıraktım işi… Benim illa ki bir sigara içmem şart."
  studyoCekim(83.6, 88.3, KD(330, 930, 900, 1.45, 0.05), null, (c, s, t) => { if (t > 87.2) { c.goz = { tip: 'mutlu' }; c.agiz = { acik: 0, gulum: 0.8 }; } }),
];

// UYUYAN ÖĞRENCİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı (öğretmen). Çalışma odasındaki anlatıcı çekimlerinde ağzı kendi sesiyle oynar; sınıftaki
// geçmiş hâli yalnız kendi sözünde ("Zor bir hafta mıydı?") konuşur. Öğrenci, anne, baba, kardeş konuşmaz.
const OGR_SATIR = [[15.76, 16.68]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz.call(this, ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
const kciz = (ctx, ad, p, t) => insanCiz(ctx, KARAKTER[ad], p, t);
const kirpF = (t, faz) => YUZ.kirp[(kareNo(t) + Math.round(faz * 7)) % YUZ.kirp.length] === '1';
// anlatıcı: koltukta, kendi sesiyle konuşur
function anlatici(t) {
  const i = kareNo(t), p = oturan(540, CAL.oturak, 112, t, 0.4), ag = sesAgiz(t, 1.05); ag.gulum = 0.15 + YUZ.gul[i] * 0.3;
  Object.assign(p, { basEgim: YUZ.egim[i] * 1.3, basY: YUZ.egik[i] * 0.8, don: YUZ.don[i] * 0.5, goz: { tip: 'acik', bak: [YUZ.don[i] * 0.3, 0] }, kas: { yuk: 0.3, kiz: 0.1 },
    agiz: ag, kirp: YUZ.kirp[i] === '1', elA: [-1.35, 2.55], elB: [1.35, 2.55] });
  kolProgrami(p, t, [
    [0.4, 3.1, null, [1.45, 1.4], null, 30, null, 'acik'],
    [34.6, 36.4, [-1.45, 1.3], [1.45, 1.3], -30, 30, 'acik', 'acik'],
    [37.0, 39.4, null, [0.4, 1.2], null, 70, null, 'acik'],
  ]);
  return p;
}
function anlaticiSahne(ctx, t) { calismaOdasi(ctx, t); koltukArka(ctx, 540); const p = anlatici(t); kciz(ctx, 'ogretmen', p, t); koltukOn(ctx, 540); return { p }; }
// öğretmen (sınıfta, ayakta)
function ogretmen(t, x, zemin, yon = 1, R = 104) {
  const p = kisi(x, zemin, R, t, 0.4);
  Object.assign(p, { don: 0.22 * yon, goz: { tip: 'acik', bak: [0.7 * yon, 0] }, kas: { yuk: 0.25, kiz: 0 }, agiz: satirAgiz(t, OGR_SATIR, { acik: 0, gulum: 0.15 }), kirp: kirpF(t, 0.4) });
  if (OGR_SATIR.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1)) p.basEgim = YUZ.egim[kareNo(t)];
  return p;
}
// sıradaki öğrenci; kalk: 0 başı sırada (uyuyor) … 1 dik oturuyor. Sıranın altı sıra tarafından örtülür.
function siradaOgrenci(ctx, t, x, oturak, R, kalk, ayar) {
  const p = oturan(x, oturak, R, t, 2.0), ust = p.y + 2.1 * R;
  Object.assign(p, { goz: { tip: kalk < 0.5 ? 'kapali' : 'yari', bak: [0, 0.2] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0 }, kirp: kirpF(t, 2.0),
    elA: [-0.75, 2.3], elB: [0.75, 2.3], bacak: null });
  p.y += 1.95 * R * (1 - kalk); p.basEgim = 24 * (1 - kalk); p.don = 0;
  if (ayar) ayar(p);
  ctx.save(); ctx.beginPath(); ctx.rect(-700, -700, W + 1400, ust + 720); ctx.clip(); kciz(ctx, 'ogrenci', p, t); ctx.restore();
  sira(ctx, x, ust, 2.75 * R, oturak + 1.65 * R - ust - 20);
  kavusukKollar(ctx, x, ust - 0.18 * R, R, KARAKTER.ogrenci.ust.renk);
  return p;
}
// arkadaşlar: sırada dikkatle dinler ya da kalkıp kapıya yürür
function arkadas(ctx, t, ad, x, oturak, R, kalkis, faz) {
  const ust = oturak - 3.3 * R + 2.1 * R, zemin = oturak + 1.65 * R;
  if (t < kalkis) {
    const p = oturan(x, oturak, R, t, faz);
    Object.assign(p, { goz: { tip: 'acik', bak: [-0.7, 0] }, agiz: { acik: 0, gulum: 0.25 }, kirp: kirpF(t, faz), elA: [-0.6, 2.2], elB: [0.6, 2.2], bacak: null, don: -0.15 });
    ctx.save(); ctx.beginPath(); ctx.rect(-700, -700, W + 1400, ust + 720); ctx.clip(); kciz(ctx, ad, p, t); ctx.restore();
    sira(ctx, x, ust, 2.75 * R, zemin - ust - 20);
  } else {
    sira(ctx, x, ust, 2.75 * R, zemin - ust - 20);
    const u = aralik(t, kalkis, kalkis + 2.2), p = kisi(kar(x + 1.7 * R, 1260, u), zemin, R, t, faz);
    Object.assign(p, { don: 0.25, goz: { tip: 'acik', bak: [0.8, 0] }, agiz: { acik: 0, gulum: 0.3 }, kirp: kirpF(t, faz) });
    yuru(p, t, 1.0, 0.6); kciz(ctx, ad, p, t);
  }
}
const SINIF_KAM = KD(570, 1090, 1000, 0.95, 0.02);
function sinifGenis(ctx, t, ayar) {
  sinif(ctx, t);
  const kalk = ayar.kalkis || 99, Ra = 80;
  sira(ctx, 1010, SNF.arka - 1.2 * Ra, 2.75 * Ra, 2.85 * Ra - 20);
  const s = siradaOgrenci(ctx, t, 560, SNF.arka, Ra, ayar.uyanik || 0);
  arkadas(ctx, t, 'kiz', 330, SNF.on, 94, kalk, 2.3);
  arkadas(ctx, t, 'oglan', 800, SNF.on, 94, kalk + 0.25, 0.9);
  const o = ogretmen(t, 60, 1650, 1, 108); if (ayar.ogr) ayar.ogr(o);
  kciz(ctx, 'ogretmen', o, t);
  return { s, o };
}
// yakın: tek sıra, öğrenci büyük
const YKN = { oturak: 1420, R: 100 };
function sinifYakin(ctx, t, x, kalk, ayar) { sinif(ctx, t); return siradaOgrenci(ctx, t, x, YKN.oturak, YKN.R, kalk, ayar); }
function yaslar(ctx, k, p, t, alfa, akis = true) {
  if (alfa <= 0.01) return;
  for (const sg of [-1, 1]) {
    const u = akis ? ((t * 0.8) + (sg > 0 ? 0.5 : 0)) % 1 : 0;
    const [x, y] = ekrana(k, kafaDunya(p, sg * 0.4, 0.3 + u * 0.7)); damla(ctx, x, y, 24 * k.z, '#8fd3f4', alfa * (akis ? Math.sin(u * Math.PI) : 1));
  }
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.2 6.22 7.55 10.9 14.28 16.75 22.1 28.38 33.5 39.9 48.9 · süre 56.4 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — anlatıcı: "Bir gün ders anlatıyorum. En arka sırada bir öğrenci var." + başlık
  cekim(0, 3.2, KD(540, 1050, 980, 1.2, 0.03), anlaticiSahne,
    function (ctx, t) { kart(ctx, 540, 240, 640, 150, '#3e6fb0', 'UYUYAN ÖĞRENCİ', null, belir(t, 0.15), -2); }),
  // S2 — sınıf: "Başını sıraya koymuş ve uyuyor. Durum hoşuma gitmedi tabii."
  cekim(3.2, 6.22, SINIF_KAM, function (ctx, t) {
    return sinifGenis(ctx, t, { ogr: o => { kolProgrami(o, t, [[3.3, 4.6, null, [1.5, 0.4], null, 0, null, 'isaret']]); if (t > 5.0) { o.kas = { yuk: -0.2, kiz: 0.7 }; o.goz.bak = [0.9, -0.3]; o.agiz.gulum = -0.3; } } });
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o.s, 0.6, -0.6)); zzz(ctx, x, y, t, belir(t, 4.5), 1.5); }),
  // S3 — öğretmen yakın: "Saygısızlık olarak gördüm."
  cekim(6.22, 7.55, KD(220, 1120, 1000, 1.45, 0.03), function (ctx, t) {
    return sinifGenis(ctx, t, { ogr: o => { o.elA = [-1.35, 2.55]; o.elB = [1.35, 2.55]; o.kas = { yuk: -0.3, kiz: 0.9 }; o.goz = { tip: 'acik', bak: [0.9, -0.3] }; o.agiz.gulum = -0.4; } });
  }, function (ctx, t) { rozet(ctx, 600, 330, 'SAYGISIZLIK!', '#c0444e', belir(t, 6.5), -4, 1.0); }),
  // S4 — "Ders bitti. Herkes çıkarken merak ettim."
  cekim(7.55, 10.9, SINIF_KAM, function (ctx, t) {
    return sinifGenis(ctx, t, { kalkis: 8.1, ogr: o => { o.goz.bak = [0.9, -0.3]; if (t > 9.2) { o.elB = [0.3, 0.05]; o.elTipB = 'yumruk'; o.kas = { yuk: 0.5, kiz: 0 }; o.basEgim = 6; } } });
  }, function (ctx, t) {
    rozet(ctx, 540, 280, 'DERS BİTTİ', '#5a9a4a', belir(t, 7.75), -3, 0.95);
    const [x, y] = ekrana(this.k, kafaDunya(this.o.o, 0.4, -1.9)); rozet(ctx, x, y, '?', '#e0a030', belir(t, 10.0), 6, 1.0);
    const [zx, zy] = ekrana(this.k, kafaDunya(this.o.s, 0.6, -0.6)); zzz(ctx, zx, zy, t, 1, 1.5);
  }),
  // S5 — "Gözleri kızarmış bir şekilde başını sıradan kaldırdı."
  cekim(10.9, 14.28, KD(560, 1150, 1000, 1.3, 0.03), function (ctx, t) {
    const p = sinifYakin(ctx, t, 560, gecis(t, 11.4, 13.7), p => { if (t > 13.0) p.goz = { tip: 'yari', bak: [0.3, 0] }; p.kas = { yuk: 0.5, kiz: 0 }; });
    return { p };
  }, function (ctx, t) { kizarikGoz(ctx, this.k, this.o.p, belir(t, 12.4, 0.8)); }),
  // S6 — öğretmen yanından geçerken: "Zor bir hafta mıydı?"
  cekim(14.28, 16.75, KD(560, 1080, 990, 1.05, 0.03), function (ctx, t) {
    sinif(ctx, t);
    const s = siradaOgrenci(ctx, t, 380, YKN.oturak, YKN.R, 1, p => { p.goz = { tip: 'yari', bak: [0.8, -0.5] }; p.don = 0.15; });
    const o = ogretmen(t, kar(1000, 800, gecis(t, 14.3, 15.4)), 1680, -1, 108); if (t < 15.4) yuru(o, t, 0.9, 0.5);
    o.goz.bak = [-0.8, 0.4]; o.kas = { yuk: 0.55, kiz: 0 }; o.basEgim = -5;
    kolProgrami(o, t, [[15.7, 16.7, [-1.4, 1.3], null, -40, null, 'acik', null]]);
    kciz(ctx, 'ogretmen', o, t); return { s, o };
  }, function (ctx, t) { kizarikGoz(ctx, this.k, this.o.s, 1); }),
  // S7 — "Hiçbir şey söylemedi. Gözlerimin içine baktı. Gözleri sulandı… ağlamaya başladı."
  cekim(16.75, 22.1, KD(470, 1110, 1000, 1.3, 0.03), function (ctx, t) {
    sinif(ctx, t);
    const o = ogretmen(t, 880, 1680, -1, 108); o.goz.bak = [-0.8, 0.4]; o.kas = { yuk: 0.7, kiz: 0 }; o.agiz.gulum = -0.2;
    const s = siradaOgrenci(ctx, t, 430, YKN.oturak, YKN.R, 1, p => {
      p.don = 0.15; p.goz = { tip: 'acik', bak: [0.7, -0.5] }; p.kas = { yuk: 0.55, kiz: 0 };
      if (t > 19.7) { p.goz = { tip: 'kapali' }; p.kas = { yuk: 0.95, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.8 }; p.basY = 0.03 * Math.sin(t * 9) + 0.06; p.don = 0; }
    });
    kciz(ctx, 'ogretmen', o, t); return { s, o };
  }, function (ctx, t) {
    kizarikGoz(ctx, this.k, this.o.s, t < 19.7 ? 1 : 0.6);
    if (t > 18.9 && t < 19.75) yaslar(ctx, this.k, this.o.s, t, belir(t, 18.95), false);
    if (t > 19.7) yaslar(ctx, this.k, this.o.s, t, 1);
  }),
  // S8 — "Esas hikâye şuymuş: O hafta annesi evi terk etmiş. Babası da baş edememiş, o da gitmiş."
  cekim(22.1, 28.38, KD(560, 1130, 1000, 0.95, 0.02), function (ctx, t) {
    evKoridor(ctx, t, Math.max(gecis(t, 23.6, 24.1) * (1 - gecis(t, 25.3, 25.7)), gecis(t, 26.0, 26.5)));
    const ya = aralik(t, 23.9, 25.5), yb = aralik(t, 26.1, 28.3);
    const s = kisi(110, EVK.zemin + 20, 88, t, 2.0);
    Object.assign(s, { don: 0.2, goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.75, kiz: 0 }, agiz: { acik: 0, gulum: -0.5 }, kirp: kirpF(t, 2.0) });
    kciz(ctx, 'ogrenci', s, t);
    if (ya < 1) { const a = kisi(kar(360, 1280, ya), EVK.zemin, 96, t, 1.5); Object.assign(a, { don: 0.25, goz: { tip: 'bezgin', bak: [0.8, 0.2] }, agiz: { acik: 0, gulum: -0.3 }, elB: [0.9, 2.3], elTipB: 'yumruk', esyaB: valizEl }); if (ya > 0) yuru(a, t, 0.9, 0.5); kciz(ctx, 'anne', a, t); }
    if (yb < 1) { const b = kisi(kar(560, 1280, yb), EVK.zemin, 102, t, 0.8); Object.assign(b, { don: 0.25, goz: { tip: 'bezgin', bak: [0.6, 0.6] }, basY: 0.07, kas: { yuk: 0.6, kiz: 0 }, agiz: { acik: 0, gulum: -0.4 } }); if (yb > 0) yuru(b, t, 0.7, 0.4); else { b.elA = [-0.3, 0.3]; b.elTipA = 'acik'; } kciz(ctx, 'baba', b, t); }
    loskaplama(ctx, 0.18); return { s };
  }, function (ctx, t) { rozet(ctx, 540, 300, 'ESAS HİKÂYE', '#6a5a8a', belir(t, 22.4), -3, 1.0); }),
  // S9 — "Ve bu öğrenci evde engelli kardeşiyle tek başına kalmış."
  cekim(28.38, 33.5, KD(540, 1440, 1000, 1.15, 0.03), function (ctx, t) {
    evAksam(ctx, t);
    const Rk = 88, ck = 0.62, z = 1580;
    sandalyeArka(ctx, 430, z, 70);
    const k = oturanC(430, z - 1.65 * Rk * ck, Rk, t, 2.6, ck); Object.assign(k, { goz: { tip: 'mutlu' }, agiz: { acik: 0, gulum: 0.7 }, elA: [-0.55, 2.4], elB: [0.55, 2.4] });
    kciz(ctx, 'kardes', k, t); sandalyeOn(ctx, 430, z, 70);
    const s = kisi(600, z, 98, t, 2.0); Object.assign(s, { don: -0.2, goz: { tip: 'acik', bak: [-0.7, 0.5] }, kas: { yuk: 0.6, kiz: 0 }, agiz: { acik: 0, gulum: 0.2 }, kirp: kirpF(t, 2.0), elA: [-1.62, 1.22], elTipA: 'acik', elAciA: derece(-100) });
    kciz(ctx, 'ogrenci', s, t); loskaplama(ctx, 0.1); return { k, s };
  }, function (ctx, t) {
    kalp(ctx, 290, 560, 70, belir(t, 29.6), -6);
    rozet(ctx, 540, 300, 'TEK BAŞINA', '#5a6e8a', belir(t, 30.9), -3, 1.0);
  }),
  // S10 — anlatıcı: "O gün şunu anladım: insanların doğrularını değil, algılarını anladığımızda insan oluyoruz."
  cekim(33.5, 39.9, KD(540, 1050, 980, 1.2, 0.03), anlaticiSahne,
    function (ctx, t) { kart(ctx, 540, 260, 680, 190, '#3e6fb0', 'ANLAMAK', 'doğruları değil, algıları', belir(t, 36.9), -2); }),
  // S11 — "Karşındaki insan kim olursa olsun, davranışının arkasında mutlaka bir gerekçe vardır." — buzdağı
  cekim(39.9, 48.9, KD(540, 1180, 1000, 0.9, 0.02), function (ctx, t) {
    buzdagi(ctx, t, gecis(t, 45.8, 46.8));
    const p = kisi(500, 780, 40, t, 1.2); Object.assign(p, { goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: -0.3, kiz: 0.9 }, agiz: { acik: 0, gulum: -0.5 }, elA: [0.62, 1.95], elB: [-0.62, 2.1] });
    const g = belir(t, 42.1); if (g > 0.01) { ctx.save(); ctx.globalAlpha = Math.min(1, g); kciz(ctx, 'baba', p, t); ctx.restore(); }
    return { p };
  }, function (ctx, t) {
    const [x1, y1] = ekrana(this.k, [550, 600]); rozet(ctx, x1 + 190, y1 - 60, 'DAVRANIŞ', '#c0444e', belir(t, 44.2), -4, 0.95);
    const [x2, y2] = ekrana(this.k, [540, 1400]); rozet(ctx, x2, y2, 'GEREKÇE', '#2e6a9a', belir(t, 47.9), 3, 1.35);
  }),
  // S12 — "Bu gerekçeyi anlama mücadelesi, aslında insanlığın mücadelesi olmalı." — öğretmen öğrencinin yanında
  cekim(48.9, 56.4, KD(540, 1090, 990, 1.1, 0.03), function (ctx, t) {
    sinif(ctx, t);
    const s = siradaOgrenci(ctx, t, 400, YKN.oturak, YKN.R, 1, p => { p.don = 0.15; p.goz = { tip: 'acik', bak: [0.7, -0.4] }; p.kas = { yuk: 0.4, kiz: 0 }; p.agiz = { acik: 0, gulum: kar(-0.2, 0.45, gecis(t, 51.0, 53.0)) }; });
    const o = ogretmen(t, 700, 1680, -1, 108); o.goz = { tip: 'acik', bak: [-0.8, 0.4] }; o.agiz.gulum = 0.45; o.kas = { yuk: 0.4, kiz: 0 };
    o.elA = karN([-1.05, 3.3], [-1.75, 0.85], gecis(t, 49.3, 50.1)); o.elTipA = 'acik'; o.elAciA = derece(-80);
    kciz(ctx, 'ogretmen', o, t);
    const g = ctx.createRadialGradient(550, 950, 40, 550, 950, 700); g.addColorStop(0, `rgba(255,220,150,${0.22 * gecis(t, 50, 53)})`); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3200);
    return { s, o };
  }, function (ctx, t) { kart(ctx, 540, 270, 700, 190, '#5a9a4a', 'İNSANLIĞIN', 'mücadelesi', belir(t, 53.0), -2); }),
];

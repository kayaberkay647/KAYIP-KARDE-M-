// İDEAL İLİŞKİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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

// ---------------------------------------------------------------- konuk (stüdyoda koltukta): ses + pürüzsüz baş hareketi
const KONUK = { x: 620, R: 120 }, OTURAK = 1310;
function konukPoz(t) {
  const i = kareNo(t), ag = sesAgiz(t), g = YUZ.gul[i];
  ag.gulum = 0.35 + g * 0.5;
  const p = oturan(KONUK.x, OTURAK, KONUK.R, t, 0);
  Object.assign(p, {
    basEgim: YUZ.egim[i] * 1.2, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i] * 0.8 - 0.05, basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.3, 0], kapak: 0.05 + g * 0.12 }, kas: { yuk: 0.4, kiz: 0 }, agiz: ag, kirp: YUZ.kirp[i] === '1',
  });
  return p;
}
function sunucuPoz(t) { const p = oturan(150, OTURAK, 112, t, 1.3); p.don = 0.35; p.goz = { tip: 'acik', bak: [0.7, 0] }; p.agiz = { acik: 0, gulum: 0.5 }; p.kas = { yuk: 0.4, kiz: 0 }; p.elA = [-0.6, 2.4]; p.elB = [0.6, 2.4]; return p; }
function yanKonukPoz(t) { const p = oturan(950, OTURAK, 115, t, 2.1); p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.7, 0] }; p.agiz = { acik: 0, gulum: 0.45 }; return p; }
function studyoCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      studyo(ctx, t);
      koltukArka(ctx, 430, 1110);
      const p = konukPoz(t), s = sunucuPoz(t), y = yanKonukPoz(t);
      if (ayar) ayar(p, t, s, y);
      insanCiz(ctx, KARAKTER.yanKonuk, y, t);
      insanCiz(ctx, KARAKTER.konuk, p, t);
      koltukKol(ctx, 430, 1110);
      insanCiz(ctx, KARAKTER.sunucu, s, t);
      sunucuMasasi(ctx, -160, 360, 1190);
      ctx.restore(); this.k = k; this.poz = p;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- telefon ekranındaki görüntülü arama: koltukta uyuyan yaşlı adam
function aramaEkrani(t, uyku = 1) {
  return (ctx, x, y, w, h) => {
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#5a3a4a'); g.addColorStop(1, '#2e2236'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const ls = ctx.createRadialGradient(x + w * 0.8, y + h * 0.3, 10, x + w * 0.8, y + h * 0.3, w * 0.7); ls.addColorStop(0, 'rgba(255,214,140,0.35)'); ls.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = ls; ctx.fillRect(x, y, w, h);
    ctx.save(); ctx.translate(x + w / 2, y + h * 0.05); const s = w / 760; ctx.scale(s, s);
    berjer(ctx, 0, 1000);
    const p = oturan(0, 1000, 130, t, 0.6);
    p.goz = { tip: 'kapali' }; p.basEgim = 14 + 3 * Math.sin(t * 1.2); p.basY = 0.1; p.agiz = { acik: 0.14 + 0.08 * Math.sin(t * 2.4), sekil: 'O', gulum: 0 }; p.kas = { yuk: 0, kiz: 0 };
    p.elA = [-0.85, 3.0]; p.elB = [0.85, 3.0];
    insanCiz(ctx, KARAKTER.zengin, p, t);
    const [zx, zy] = kafaDunya(p, 0.9, -0.9); zzz(ctx, zx, zy, t, uyku);
    ctx.restore();
  };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.4, 4.7, 8.7, 11.8, 15.3, 19.4, 24.2, 29.8 · süre 34.6
const CEKIMLER = [
  // S1 — stüdyo, konuk: "Arabası olmasın, evimiz kira olsun," + başlık kartı, araba (yasak) / ev (KİRA)
  studyoCekim(0, 2.4, KD(600, 900, 990, 1.3, 0.04), (p, t) => {
    kolProgrami(p, t, [[0.3, 1.3, null, [1.6, 0.4], null, 20, null, 'acik'], [1.4, 2.6, [-1.6, 0.15], null, -8, null, 'isaret']]);
    if (t > 0.3 && t < 1.3) p.elAciB = derece(20 + 14 * Math.sin(t * 8));
  }, (ctx, t) => {
    kart(ctx, 540, 210, 820, 150, '#d9534f', 'İDEAL İLİŞKİ', null, belir(t, 0.05), -2);
    ikonKart(ctx, 300, 430, 0.85 * belir(t, 0.55), c => { arabaIkon(c); yasakIsareti(c, -5, -2, 95, 1, 0.9); }, -5);
    ikonKart(ctx, 780, 430, 0.85 * belir(t, 1.55), evIkon, 4);
    rozet(ctx, 790, 560, 'KİRA', '#3e6fb0', belir(t, 1.65), 4, 0.8);
  }),

  // S2 — sade ev: "beni mutlu etsin, elimi tutsun." → sade koca ile el ele, kalpler
  {
    a: 2.4, b: 4.7, kam: KD(540, 1080, 960, 1.2, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      sadeEv(ctx, t, 0.2);
      const tut = gecis(t, 3.1, 3.6);
      const w = kisi(kar(380, 410, tut), 1660, 100, t, 0.4), m = kisi(kar(720, 690, tut), 1660, 104, t, 1.2);
      w.don = 0.3; w.goz = { tip: tut > 0.5 ? 'mutlu' : 'acik', bak: [0.8, -0.2] }; w.agiz = { acik: 0, gulum: 0.8 }; w.kas = { yuk: 0.5, kiz: 0 };
      m.don = -0.3; m.goz = { tip: tut > 0.5 ? 'mutlu' : 'acik', bak: [-0.8, -0.2] }; m.agiz = { acik: 0, gulum: 0.8 }; m.kas = { yuk: 0.5, kiz: 0 };
      w.elB = karN([1.05, 3.3], [1.4, 2.65], tut); m.elA = karN([-1.05, 3.3], [-1.4, 2.65], tut); w.elTipB = m.elTipA = 'yumruk';
      w.kizar = tut > 0.5;
      insanCiz(ctx, KARAKTER.sade, m, t); insanCiz(ctx, KARAKTER.konuk, w, t);
      ctx.restore(); this.k = k; this.w = w; this.m = m;
    },
    arayuz(ctx, t) {
      if (!this.w) return;
      const [x1, y1] = ekrana(this.k, kafaDunya(this.w, 0.6, -1.5)), [x2, y2] = ekrana(this.k, kafaDunya(this.m, -0.6, -1.5));
      kalpler(ctx, (x1 + x2) / 2, Math.min(y1, y2), t, 3.85);
    },
  },

  // S3 — lüks villa (gündüz): "Abi şimdi bak şimdi, lüks villası olmuş, gündüz bana ıstakoz yedirmiş,"
  // → kamera villadan yavaşça masaya iner; zengin yaşlı adam ıstakoz tabağını koyar
  {
    a: 4.7, b: 8.7,
    kam: u => { const f = yumusak(aralik(u, 0.05, 0.75)); return { hx: kar(540, 560, f), hy: kar(900, 1180, f), sx: 540, sy: 960, z: kar(0.82, 1.08, f) }; },
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      villa(ctx, t, 0);
      const w = kisi(330, 1720, 100, t, 0.5), z = kisi(790, 1720, 104, t, 1.6);
      w.don = 0.3; w.goz = { tip: t > 7.9 ? 'genis' : 'mutlu', bak: [0.6, 0.3] }; w.agiz = t > 7.9 ? { acik: 0.25, sekil: 'O', gulum: 0.3 } : { acik: 0, gulum: 0.8 }; w.kas = { yuk: 0.6, kiz: 0 };
      kolProgrami(w, t, [[7.9, 8.9, [-1.6, 0.4], [1.6, 0.4], -20, 20, 'acik', 'acik']]);
      z.don = -0.35; z.goz = { tip: 'mutlu', bak: [-0.7, 0.2] }; z.agiz = { acik: 0, gulum: 0.7 }; z.kas = { yuk: 0.5, kiz: 0 };
      const koy = gecis(t, 7.2, 7.75) * (1 - gecis(t, 8.1, 8.5));
      z.elA = karN([-1.05, 3.3], [-2.1, 2.7], koy); z.elTipA = 'acik';
      insanCiz(ctx, KARAKTER.zengin, z, t); insanCiz(ctx, KARAKTER.konuk, w, t);
      villaMasasi(ctx, 560, 1520);
      const ti = belir(t, 7.75); if (ti > 0.01) istakoz(ctx, 600, 1490, 0.9 * ti);
      ctx.restore(); this.k = k; this.w = w;
    },
    arayuz(ctx, t) {
      rozet(ctx, 540, 260, 'LÜKS VİLLA', '#c9a23a', belir(t, 6.25), -3);
      if (this.w) { const [x, y] = ekrana(this.k, kafaDunya(this.w, 0.9, -0.6)); isilti(ctx, x, y, 34, belir(t, 7.9) * (1 - gecis(t, 8.4, 8.7))); }
    },
  },

  // S4 — villa (gece): "gece adama bakmışım, öldü ölecek. Ben ne yapayım onu?"
  // → adam berjerde horlayarak uyur (Zzz); kadın bakar, sonra omuz silker
  {
    a: 8.7, b: 11.8, kam: KD(600, 1200, 980, 1.08, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      villa(ctx, t, 1);
      berjer(ctx, 380, 1500);
      const z = oturan(380, 1500, 105, t, 0.6);
      const hor = Math.max(gecis(t, 9.5, 9.7) * (1 - gecis(t, 10.1, 10.3)), gecis(t, 10.5, 10.7) * (1 - gecis(t, 11.1, 11.3)));
      z.goz = { tip: 'kapali' }; z.basEgim = 16 + 3 * Math.sin(t * 1.2); z.basY = 0.1 + 0.03 * hor; z.agiz = { acik: 0.12 + 0.25 * hor, sekil: 'O', gulum: 0 }; z.kas = { yuk: 0, kiz: 0 };
      insanCiz(ctx, KARAKTER.zengin, z, t);
      const w = kisi(820, 1740, 100, t, 0.9);
      const sil = gecis(t, 10.6, 10.95);
      w.don = kar(-0.35, 0, sil); w.goz = { tip: sil > 0.5 ? 'bezgin' : 'acik', bak: [kar(-0.8, 0, sil), 0.4 * (1 - sil)] }; w.kas = { yuk: 0.8, kiz: 0 };
      w.agiz = Object.assign(sesAgiz(t), { gulum: -0.1 });
      kolProgrami(w, t, [[10.6, 12.2, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik']]);
      insanCiz(ctx, KARAKTER.konuk, w, t);
      ctx.restore(); this.k = k; this.z = z; this.w = w;
    },
    arayuz(ctx, t) {
      if (!this.z) return;
      const [x, y] = ekrana(this.k, kafaDunya(this.z, 0.9, -0.9)); zzz(ctx, x, y, t, 1);
      const [dx, dy] = ekrana(this.k, kafaDunya(this.w, -0.95, -0.35)); damla(ctx, dx, dy + aralik(t, 10.0, 11.0) * 16, 20, '#8fd3f4', belir(t, 9.95));
    },
  },

  // S5 — sade ev (akşam): "Peynir ekmek yiyelim, gecemiz güzel geçsin." → sofrada gülüşürler, kalpler
  {
    a: 11.8, b: 15.3, kam: KD(540, 1200, 980, 1.15, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      sadeEv(ctx, t, 0.85);
      const w = kisi(360, 0, 100, t, 0.3), m = kisi(720, 0, 104, t, 1.4);
      w.y = 1450 - 1.9 * 100; m.y = 1450 - 1.9 * 104;
      w.don = 0.25; w.goz = { tip: 'acik', bak: [0.7, 0] }; w.agiz = Object.assign(sesAgiz(t), { gulum: 0.7 }); w.kas = { yuk: 0.5, kiz: 0 };
      m.don = -0.25; m.goz = { tip: 'mutlu', bak: [-0.7, 0] }; m.agiz = { acik: 0, gulum: 0.8 }; m.kas = { yuk: 0.5, kiz: 0 };
      w.elA = [-0.8, 2.2]; w.elB = [0.8, 2.2]; m.elA = [-0.8, 2.2]; m.elB = [0.8, 2.2];
      if (t > 13.4) { gul(m, t, 1, 1); gul(w, t, 0.8, 2); }
      insanCiz(ctx, KARAKTER.konuk, w, t); insanCiz(ctx, KARAKTER.sade, m, t);
      peynirEkmekSofrasi(ctx, 540, 1450);
      ctx.restore(); this.k = k; this.w = w; this.m = m;
    },
    arayuz(ctx, t) {
      if (!this.w) return;
      const [x1, y1] = ekrana(this.k, kafaDunya(this.w, 0, -1.5)), [x2, y2] = ekrana(this.k, kafaDunya(this.m, 0, -1.5));
      kalpler(ctx, (x1 + x2) / 2, Math.min(y1, y2), t, 13.55);
    },
  },

  // S6 — stüdyo geniş: gülüşme; "Adaylarımı arıyorum, çıkın çıkın gelin." → kameraya el eder
  studyoCekim(15.3, 19.4, u => { const f = yumusak(aralik(u, 0.2, 0.9)); return { hx: kar(560, 610, f), hy: kar(1080, 960, f), sx: 540, sy: 980, z: kar(0.92, 1.22, f) }; }, (p, t, s, y) => {
    if (t < 17.0) { gul(p, t, 0.9, 0.5); p.don = -0.25; p.goz = { tip: 'mutlu' }; }
    gul(s, t, t < 17.2 ? 1 : 0.5, 1.2); gul(y, t, t < 17.4 ? 1 : 0.4, 2.4);
    kolProgrami(p, t, [[17.0, 19.5, null, [1.55, 0.7], null, 0, null, 'acik']]);
    if (t > 17.3) { p.elAciB = derece(10 + 25 * Math.sin(t * 6)); p.goz.bak = [0, 0]; }
  }, (ctx, t) => rozet(ctx, 540, 250, 'ADAY ARANIYOR', '#c0644e', belir(t, 17.25), -3)),

  // S7 — gece odası: "Bu arada takip edin beni, 11'de yayın açıyorum, her gece koca arıyorum."
  {
    a: 19.4, b: 24.2, kam: KD(560, 1080, 980, 1.12, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      geceOda(ctx, t);
      ctx.beginPath(); ctx.ellipse(330, 1300, 170, 50, 0, 0, Math.PI * 2); boya(ctx, '#c75a8a', KONTUR, 7);         // puf
      ctx.beginPath(); ctx.rect(170, 1300, 320, 150); boya(ctx, '#b24e7a', KONTUR, 7);
      ctx.beginPath(); ctx.ellipse(330, 1300, 170, 50, 0, 0, Math.PI * 2); boya(ctx, '#d86c9a', KONTUR, 7);
      const p = oturan(330, 1300, 108, t, 0.4);
      p.don = 0.2; p.goz = { tip: 'acik', bak: [0.2, 0] }; p.agiz = Object.assign(sesAgiz(t), { gulum: 0.6 }); p.kas = { yuk: 0.5, kiz: 0 };
      kolProgrami(p, t, [[19.8, 21.8, [-1.6, 0.15], null, -8, null, 'isaret'], [22.1, 24.5, null, [1.6, 0.4], null, 20, null, 'acik']]);
      insanCiz(ctx, KARAKTER.konuk, p, t);
      // tripodda telefon (ekranı bize dönük, "CANLI")
      for (const dx of [-70, 0, 70]) tup(ctx, [[700, 1060], [700 + dx, 1450]], 10, '#2a2a30');
      telefon(ctx, 700, 930, 170, 300, (c, x, y, w, h) => {
        const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3a2a5a'); g.addColorStop(1, '#6a3a6a'); c.fillStyle = g; c.fillRect(x, y, w, h);
        daire(c, x + w / 2, y + h * 0.42, w * 0.24, '#c98f68', 4); daire(c, x + w / 2, y + h * 0.3, w * 0.16, '#2a201c', 0);
        c.beginPath(); c.ellipse(x + w / 2, y + h * 0.95, w * 0.42, h * 0.26, 0, 0, Math.PI * 2); c.fillStyle = '#34343c'; c.fill();
        if (t > 22.0) for (let k = 0; k < 3; k++) { const v = ((t - 22) * 0.5 + k / 3) % 1; kalp(c, x + w * 0.8, y + h * (0.85 - v * 0.6), 16, Math.sin(v * Math.PI)); }
      });
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz(ctx, t) {
      if (!this.k) return;
      const [x, y] = ekrana(this.k, [700, 740]); canliRozet(ctx, x, y, belir(t, 21.95));
      const [sx, sy] = ekrana(this.k, [820, 520]); rozet(ctx, sx, sy, '23:00', '#3e6fb0', belir(t, 22.1), 4, 0.8);
      rozet(ctx, 540, 250, 'KOCA ARANIYOR', '#c0644e', belir(t, 23.35), -3);
    },
  },

  // S8 — telefon ekranı: "Fakat kimi buluyorum? Yaşlı buluyorum, adam öldü. Herife diyorum ki 'Çalışıyor mu?' Herifte tık yok."
  // → görüntülü aramada koltukta uyuyan yaşlı adam; köşede kadının küçük görüntüsü; ekrana dokunma halkaları
  {
    a: 24.2, b: 29.8, kam: KD(540, 960, 940, 1.0, 0.035),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      geceOda(ctx, t); ctx.fillStyle = 'rgba(20,18,40,0.55)'; ctx.fillRect(-700, -700, W + 1400, 3200);
      telefon(ctx, 540, 900, 760, 1400, (c, x, y, w, h) => {
        aramaEkrani(t, 1)(c, x, y, w, h);
        // köşede konuğun küçük görüntüsü
        c.save(); c.beginPath(); c.roundRect(x + w - 250, y + 60, 210, 290, 24); c.clip();
        c.fillStyle = '#3c3a6a'; c.fillRect(x + w - 250, y + 60, 210, 290);
        const p = kisi(x + w - 145, 0, 62, t, 0.4); p.y = y + 220;
        p.goz = { tip: t > 27.8 && t < 29.0 ? 'yari' : 'acik', bak: [0, 0.3] }; p.agiz = Object.assign(sesAgiz(t), { gulum: 0.2 }); p.kas = { yuk: t > 27.8 ? 0.8 : 0.4, kiz: 0 };
        insanCiz(c, KARAKTER.konuk, p, t); c.restore();
        c.beginPath(); c.roundRect(x + w - 250, y + 60, 210, 290, 24); boya(c, null, '#ffffff', 6);
        // dokunma halkaları ("Çalışıyor mu?")
        for (const t0 of [28.0, 28.45]) { const v = aralik(t, t0, t0 + 0.7); if (v > 0 && v < 1) { c.beginPath(); c.arc(x + w * 0.45, y + h * 0.42, 30 + v * 110, 0, Math.PI * 2); c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - v)})`; c.lineWidth = 8; c.stroke(); } }
      });
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) {
      canliRozet(ctx, 260, 340, belir(t, 24.3) * 0.9);
      rozet(ctx, 540, 1180, 'YAŞLI', '#6a4a8a', belir(t, 25.1) * (1 - gecis(t, 27.3, 27.7)), -3);
      rozet(ctx, 540, 1180, 'TIK YOK', '#d9534f', belir(t, 29.05), 3);
    },
  },

  // S9 — stüdyo: "Ne yapayım şimdi, o da çalışmıyor, kurban olayım yani, gece biraz ilgi istiyorum." → omuz silker; sunucu güler
  studyoCekim(29.8, 34.6, u => { const f = yumusak(aralik(u, 0.1, 1)); return { hx: kar(600, 520, f), hy: kar(900, 1000, f), sx: 540, sy: 990, z: kar(1.3, 1.0, f) }; }, (p, t, s, y) => {
    kolProgrami(p, t, [[30.0, 31.8, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik'], [32.0, 33.4, [-1.6, 0.4], null, -20, null, 'acik'], [33.4, 34.9, null, [1.6, 0.15], null, 8, null, 'isaret']]);
    if (t > 30.0 && t < 31.8) { p.goz.tip = 'bezgin'; p.kas = { yuk: 0.8, kiz: 0 }; }
    gul(s, t, t > 31.0 ? 1 : 0.3, 1.2); gul(y, t, t > 31.4 ? 0.9 : 0.2, 2.4);
  }, (ctx, t) => rozet(ctx, 540, 250, 'BİRAZ İLGİ', '#c0644e', belir(t, 33.6), -3)),
];

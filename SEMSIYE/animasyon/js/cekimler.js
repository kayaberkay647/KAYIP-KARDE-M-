// ŞEMSİYE — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı. Şemsiyeyi veren ve arkadaşı yalnız kendi sözlerinde konuşur; anlatım dış sestir.
const VEREN_SATIR = [[14.48, 17.14], [20.74, 21.62], [22.08, 26.2]];
const ARK_SATIR = [[17.32, 17.84], [18.22, 19.66], [34.8, 36.98], [37.12, 39.64]];
const SATIR = { veren: VEREN_SATIR, arkadas: ARK_SATIR };
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);
function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz.call(this, ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
const FAZ = { veren: 1.3, arkadas: 0.5 };
function poz(ad, t, x, zemin, yon = 1, gulum = 0.1) {
  const i = kareNo(t), p = kisi(x, zemin, 100, t, FAZ[ad]);
  const k = konusuyor(t, SATIR[ad]);
  Object.assign(p, { don: 0.25 * yon, basEgim: k ? YUZ.egim[i] : 0, goz: { tip: 'acik', bak: [0.8 * yon, 0] }, kas: { yuk: 0.2, kiz: 0 },
    agiz: satirAgiz(t, SATIR[ad], { acik: 0, gulum }), kirp: YUZ.kirp[(i + Math.round(FAZ[ad] * 7)) % YUZ.kirp.length] === '1',
    elA: [-0.4, 1.95], elTipA: 'yumruk', elB: [0.4, 2.0], elTipB: 'yumruk' });
  return p;
}
const kciz = (ctx, ad, p, t) => insanCiz(ctx, KARAKTER[ad], p, t);
const basKorur = p => { p.elA = [-0.75, -0.9]; p.elB = [0.75, -0.9]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-150); p.elAciB = derece(150); p.goz = { tip: 'bezgin', bak: [0, -0.4] }; p.kas = { yuk: 0.8, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.4 }; };
const SEMSIYE = semsiyeEl('#c0444e');
const PARMAK = (a, b, yon) => [a, b, yon < 0 ? [-1.55, 0.5] : null, yon > 0 ? [1.55, 0.5] : null, -50, 50, 'isaret', 'isaret'];

// ---------------------------------------------------------------- çekimler
// kesmeler: 5.0 10.1 14.45 17.25 19.66 26.6 30.0 34.75 39.85 42.68 48.5 · süre 53.2
const CEKIMLER = [
  // S1 — yağmurda şemsiyesini arkadaşına verir · başlık
  cekim(0, 5.0, KD(540, 1120, 1000, 1.0, 0.03), function (ctx, t) {
    yagmurSokak(ctx, t);
    const v = poz('veren', t, 330, SOK.zemin, 1), a = poz('arkadas', t, 770, SOK.zemin, -1);
    const ver = gecis(t, 3.7, 4.5);
    if (ver < 1) { v.elB = karN([0.5, 0.8], [1.6, 0.4], ver); v.elTipB = 'yumruk'; v.esyaB = SEMSIYE; basKorur(a); }
    if (ver >= 1) { basKorur(v); v.goz = { tip: 'acik', bak: [0.8, -0.2] }; v.agiz = { acik: 0, gulum: 0.3 }; a.elA = [-0.5, 0.8]; a.elTipA = 'yumruk'; a.esyaA = SEMSIYE; a.goz = { tip: 'acik', bak: [-0.8, 0] }; a.kas = { yuk: 0.4, kiz: 0 }; }
    kciz(ctx, 'veren', v, t); kciz(ctx, 'arkadas', a, t); yagmur(ctx, t); return { v, a, ver };
  }, function (ctx, t) {
    kart(ctx, 540, 230, 520, 150, '#c0444e', 'ŞEMSİYE', null, belir(t, 0.1), -2);
    islak(ctx, this.k, this.o.ver < 1 ? this.o.a : this.o.v, t, 1);
  }),
  // S2 — arkadaş şemsiyeyle evine gider; veren yağmurda kalır
  cekim(5.0, 10.1, KD(540, 1120, 1000, 1.0, 0.03), function (ctx, t) {
    yagmurSokak(ctx, t);
    const v = poz('veren', t, 170, SOK.zemin - 20, 1); basKorur(v);
    const a = poz('arkadas', t, kar(420, 860, aralik(t, 5.0, 10.1)), SOK.zemin, 1, 0.4); yuru(a, t, 0.9, 0.6);
    a.elA = [-0.5, 0.8]; a.elTipA = 'yumruk'; a.esyaA = SEMSIYE; a.goz = { tip: 'mutlu' };
    kciz(ctx, 'veren', v, t); kciz(ctx, 'arkadas', a, t); yagmur(ctx, t); return { v, a };
  }, function (ctx, t) { islak(ctx, this.k, this.o.v, t, 1); }),
  // S3 — aradan zaman geçer: güneşli günde karşılaşırlar
  cekim(10.1, 14.45, KD(540, 1130, 1000, 1.0, 0.03), function (ctx, t) {
    gunSokak(ctx, t);
    const u = gecis(t, 10.3, 13.0);
    const v = poz('veren', t, kar(80, 360, u), SOK.zemin, 1, 0.5), a = poz('arkadas', t, kar(1000, 720, u), SOK.zemin, -1, 0.3);
    if (u < 1) { yuru(v, t, 1.0, 0.6); yuru(a, t, 1.0, 0.6); }
    if (t > 13.2) { v.goz = { tip: 'mutlu' }; v.elB = [1.4, 0.2]; v.elTipB = 'acik'; v.elAciB = derece(40); }
    kciz(ctx, 'veren', v, t); kciz(ctx, 'arkadas', a, t); return { v, a };
  }, function (ctx, t) { rozet(ctx, 540, 320, 'GÜNLER SONRA', '#e0a030', belir(t, 10.4), -3, 1.0); }),
  // S4 — veren: "O gün şemsiye çok işine yaradı, değil mi?"
  cekim(14.45, 17.25, KD(420, 1060, 960, 1.35, 0.04), function (ctx, t) {
    gunSokak(ctx, t);
    const v = poz('veren', t, 360, SOK.zemin, 1, 0.5), a = poz('arkadas', t, 720, SOK.zemin, -1, 0.3);
    kolProgrami(v, t, [[14.5, 17.1, null, [1.3, -0.2], null, 0, null, 'isaret']]); v.goz.bak = [0.8, -0.2];
    kciz(ctx, 'veren', v, t); kciz(ctx, 'arkadas', a, t); return { v, a };
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.o.v, 0.6, -1.1));
    dusunceBulutu(ctx, 330, 330, 360, 280, [hx, hy], belir(t, 14.8), c => { semsiyeEl('#c0444e', 0.6)(c, [0, 110], 70); });
  }),
  // S5 — arkadaş: "Evet, Allah razı olsun, teşekkür ederiz."
  cekim(17.25, 19.66, KD(700, 1060, 960, 1.35, 0.04), function (ctx, t) {
    gunSokak(ctx, t);
    const v = poz('veren', t, 360, SOK.zemin, 1, 0.5), a = poz('arkadas', t, 720, SOK.zemin, -1, 0.5);
    kolProgrami(a, t, [[17.3, 19.6, [-0.15, 1.1], null, 70, null, 'acik', null]]); a.goz = { tip: 'mutlu' };
    kciz(ctx, 'veren', v, t); kciz(ctx, 'arkadas', a, t); return { v, a };
  }),
  // S6 — tekrar tekrar hatırlatır: "Nasıl ıslanırdın ama… Az ıslandın, sana faydası oldu…"
  cekim(19.66, 26.6, KD(540, 1090, 970, 1.15, 0.03), function (ctx, t) {
    gunSokak(ctx, t);
    const v = poz('veren', t, 360, SOK.zemin, 1, 0.5), a = poz('arkadas', t, 720, SOK.zemin, -1, 0.3);
    kolProgrami(v, t, [PARMAK(20.7, 21.7, 1), [22.0, 26.3, null, [1.5, 0.9], null, 40, null, 'acik']]);
    const s = aralik(t, 20.0, 26.0); a.agiz = { acik: 0, gulum: kar(0.6, -0.4, s) }; a.kas = { yuk: kar(0.3, -0.2, s), kiz: kar(0, 0.8, s) }; a.goz = { tip: s > 0.6 ? 'yari' : 'acik', bak: [-0.8, 0] };
    kciz(ctx, 'veren', v, t); kciz(ctx, 'arkadas', a, t); return { v, a };
  }),
  // S7 — başa kakıyor: bir, iki, üç, beş…
  cekim(26.6, 30.0, KD(700, 1040, 950, 1.4, 0.04), function (ctx, t) {
    gunSokak(ctx, t);
    const v = poz('veren', t, 360, SOK.zemin, 1, 0.5), a = poz('arkadas', t, 720, SOK.zemin, -1, -0.4);
    v.elB = [1.5, 0.6 + 0.1 * Math.sin(t * 4)]; v.elTipB = 'acik';
    a.kas = { yuk: -0.5, kiz: 1 }; a.goz = { tip: 'yari', bak: [-0.8, 0] }; a.elA = [-0.2, 1.4]; a.elB = [0.2, 1.4];
    kciz(ctx, 'veren', v, t); kciz(ctx, 'arkadas', a, t); return { v, a };
  }, function (ctx, t) {
    [[27.7, 1], [27.98, 2], [28.22, 3], [28.52, 5]].forEach(([t0, n], i) => sayac(ctx, 260 + i * 185, 330, n, 1.35 * belir(t, t0, 0.25)));
    const [x, y] = ekrana(this.k, kafaDunya(this.o.a, 0, -1.9)); firtinaBulutu(ctx, x, y, 0.8, t, belir(t, 28.8));
  }),
  // S8 — havuzun kenarından geçerken arkadaş kendini havuza atar, çıkar
  cekim(30.0, 34.75, KD(540, 1200, 1000, 0.95, 0.02), function (ctx, t) {
    parkArka(ctx, t);
    const yur = aralik(t, 30.0, 31.9), atla = gecis(t, 32.05, 32.85), cik = gecis(t, 33.45, 34.2);
    const v = poz('veren', t, kar(160, 380, yur), PRK.yol, 1, 0.4); if (yur < 1) yuru(v, t, 1.0, 0.6);
    let ax = kar(340, 600, yur), az = PRK.yol;
    if (t > 32.0) { ax = kar(600, 560, atla); az = PRK.yol + 920 * atla * atla - 70 * Math.sin(atla * Math.PI); }
    if (t > 33.4) { ax = 760; az = kar(PRK.yol + 700, PRK.yol, cik); }
    const a = poz('arkadas', t, ax, az, 1, 0.1); if (yur < 1) yuru(a, t, 1.0, 0.6);
    if (t > 31.9 && t < 33.4) { a.elA = [-1.2, -0.6]; a.elB = [1.2, -0.6]; a.elTipA = a.elTipB = 'acik'; }
    if (t > 32.6) { v.goz = { tip: 'genis', bak: [0.6, 0.4] }; v.kas = { yuk: 1, kiz: 0 }; v.agiz = { acik: 0.07, sekil: 'O', gulum: -0.2 }; }
    kciz(ctx, 'veren', v, t);
    if (!(t > 32.9 && t < 33.45)) kciz(ctx, 'arkadas', a, t);
    havuz(ctx, t, aralik(t, 32.85, 34.4), 560);
    return { v, a };
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, [560, PRK.suUst]); sicrama(ctx, x, y, aralik(t, 32.85, 33.7));
    rozet(ctx, 540, 330, 'ŞLAP!', '#3e86b4', zarfAc(t, 32.9, 34.2, 0.15, 0.3), -4, 1.0);
    if (t > 33.9) islak(ctx, this.k, this.o.a, t, 1);
  }),
  // S9 — sırılsıklam: "En fazla bu kadar ıslanırdım, tamam mı? Bir şemsiye verdin, başıma kakıp durma!"
  cekim(34.75, 39.85, KD(600, 1060, 960, 1.3, 0.04), function (ctx, t) {
    parkArka(ctx, t);
    const v = poz('veren', t, 380, PRK.yol, 1, -0.2); v.goz = { tip: 'genis', bak: [0.8, 0] }; v.kas = { yuk: 1, kiz: 0 };
    const a = poz('arkadas', t, 760, PRK.yol, -1); a.kas = { yuk: -0.4, kiz: 0.9 };
    kolProgrami(a, t, [[34.8, 37.0, [-1.4, 1.3], [1.4, 1.3], -40, 40, 'acik', 'acik'], PARMAK(37.1, 39.7, -1)]);
    kciz(ctx, 'veren', v, t); kciz(ctx, 'arkadas', a, t); havuz(ctx, t, 0, 560); return { v, a };
  }, function (ctx, t) { islak(ctx, this.k, this.o.a, t, 1); }),
  // S10 — "İnsanlar böyle davranıyorlar çoklukla." — akşam, ayrı yönlere yürürler
  cekim(39.85, 42.68, KD(540, 1150, 1000, 0.9, 0.02), function (ctx, t) {
    aksamGok(ctx, t);
    const u = aralik(t, 39.9, 42.6);
    const v = poz('veren', t, kar(440, 120, u), 1560, -1, -0.2), a = poz('arkadas', t, kar(640, 960, u), 1560, 1, -0.2);
    yuru(v, t, 0.8, 0.5); yuru(a, t, 0.8, 0.5); v.goz = { tip: 'bezgin', bak: [-0.8, 0] }; a.goz = { tip: 'bezgin', bak: [0.8, 0] };
    kciz(ctx, 'veren', v, t); kciz(ctx, 'arkadas', a, t); return { v, a };
  }),
  // S11 — "İnsandan isteme. Verse minnet, vermese zillet."
  cekim(42.68, 48.5, KD(540, 1100, 980, 0.95, 0.02), function (ctx, t) { aksamGok(ctx, t); return {}; },
    function (ctx, t) { kart(ctx, 540, 560, 760, 220, '#6a6a84', 'İNSANDAN İSTEME', 'verse minnet, vermese zillet', belir(t, 44.4), -2); }),
  // S12 — "Allah'tan iste. Verse nimet, vermese hikmet." — yağmur sonrası gökkuşağı
  cekim(48.5, 53.2, KD(540, 1100, 980, 0.95, 0.02), function (ctx, t) { gokkusagi(ctx, t, belir(t, 48.7, 0.8)); return {}; },
    function (ctx, t) { kart(ctx, 540, 560, 760, 220, '#5a9a4a', "ALLAH'TAN İSTE", 'verse nimet, vermese hikmet', belir(t, 49.0), -2); }),
];

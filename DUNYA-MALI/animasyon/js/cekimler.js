// DÜNYA MALI — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Konuşan kişi gösterilmez: anlatılanlar çizilir. Kimse konuşmaz (tüm ağızlar kapalı); anlatım dış ses.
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
const terler = () => { };
// düşen nesne: (x0,y0) → (x1,y1) yay çizerek
const dusus = (t, a, b, x0, y0, x1, y1, tepe) => { const u = aralik(t, a, b), e = u * u; return [kar(x0, x1, u), kar(y0, y1, e) - Math.sin(u * Math.PI) * tepe]; };

// ---------------------------------------------------------------- çekimler
// kesmeler: 6.0 9.6 12.85 17.0 23.3 26.5 31.3 37.5 40.9 · süre 50.6 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — gösterişli oda: "Dünyada insan çok malı mülkü olsa, bütün dünyaya malik olsa insan," + başlık
  cekim(0, 6.0, KD(540, 1150, 1000, 0.95, 0.04), function (ctx, t) {
    zenginDuvar(ctx, t); perdeliPencere(ctx, 400, 420, 280, 380);
    hazineSandigi(ctx, 190, ZNG.zemin + 30, 0.95); altinYigini(ctx, 360, ZNG.zemin + 60, 0.8, 21);
    yerkure(ctx, 900, 1170, 120, t, gecis(t, 3.6, 4.4));
    const p = kisi(600, ZNG.zemin, 100, t, 0.2);
    Object.assign(p, { goz: { tip: 'acik', bak: [-0.5, 0.3] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.6 }, don: -0.2 });
    kolProgrami(p, t, [[0.8, 3.5, [-1.6, 1.9], null, -40, null, 'acik'], [3.8, 6.0, null, [1.75, 0.9], null, 50, null, 'acik']]);
    if (t > 3.8) { p.goz = { tip: 'acik', bak: [0.7, -0.2] }; p.don = 0.2; }
    kciz(ctx, 'zengin', p, t);
  }, function (ctx, t) { kart(ctx, 540, 250, 600, 150, '#c9a046', 'DÜNYA MALI', null, belir(t, 0.15), -2); }),

  // S2 — uzun sofra: "yapacağı şey daha fazla yemek yemektir."
  cekim(6.0, 9.6, KD(540, 1120, 1000, 1.0, 0.04), function (ctx, t) {
    zenginDuvar(ctx, t);
    const p = oturan(540, ZNG.oturak, 100, t, 0.3);
    Object.assign(p, { goz: { tip: 'acik', bak: [0, 0.6] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.4 }, esyaB: kasikEl, elA: [-0.9, 2.3], elB: [0.9, 2.3] });
    const isirma = [[6.3, 7.4], [7.9, 9.0]];
    kolProgrami(p, t, isirma.map(([a, b]) => [a, b, null, [0.6, -0.1], null, 0, null, 'yumruk']));
    if (isirma.some(([a, b]) => t > a + 0.35 && t < b - 0.2)) { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.8 }; }
    kciz(ctx, 'zengin', p, t);
    yemekMasasi(ctx, t);
  }),

  // S3 — giyinme odası: "Çok çok yapacağı daha güzel elbiseler giymektir."
  cekim(9.6, 12.85, KD(560, 1150, 1000, 0.98, 0.04), function (ctx, t) {
    giyinmeOdasi(ctx, t);
    const p = kisi(560, ZNG.zemin, 100, t, 0.6);
    Object.assign(p, { goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.6 }, don: 0.3 });
    kolProgrami(p, t, [[9.9, 12.85, null, [0.6, -0.25], null, 0, null, 'yumruk']]);
    if (t > 10.1) p.esyaB = paltoAski;
    if (t > 11.2) p.goz = { tip: 'mutlu' };
    kciz(ctx, 'zengin', p, t);
  }),

  // S4 — arka sokak, çöp konteyneri: "Çöplüktür, çöpe gider. Başka da gideceği yer yoktur."
  cekim(12.85, 17.0, KD(540, 1150, 1000, 0.95, 0.03), function (ctx, t) {
    arkaSokak(ctx, t);
    const kapak = gecis(t, 15.3, 16.2);
    copKonteyner(ctx, 540, kapak, false);
    if (t < 14.9) { const [x, y] = dusus(t, 13.0, 14.1, 150, 620, 470, 1250, 120); artikTabak(ctx, x, y, 1.0, aralik(t, 13.0, 14.1) * 1.4); }
    if (t < 15.3) { const [x, y] = dusus(t, 13.7, 14.9, 960, 560, 620, 1260, 140); eskiGiysi(ctx, x, y, 1.1, -aralik(t, 13.7, 14.9) * 1.2); }
    copKonteyner(ctx, 540, kapak, true);
  }),

  // S5 — konak: "İnsan daha güzel hanelerde oturur. Harap olmaya mahkûmdur o haneler."
  cekim(17.0, 23.3, KD(540, 1000, 960, 0.92, 0.05), function (ctx, t) {
    konak(ctx, t, gecis(t, 20.4, 22.7));
    if (t < 21.2) { ctx.save(); ctx.globalAlpha = 1 - gecis(t, 20.4, 21.2); kuslar(ctx, t, 300, 260); ctx.restore(); }
  }),

  // S6 — çölde saray kalıntıları: "Hani Karunların haneleri, sarayları nerededir?"
  cekim(23.3, 26.5, KD(540, 1050, 960, 0.95, 0.04), function (ctx, t) { colHarabe(ctx, t); },
    function (ctx, t) { rozet(ctx, 540, 380, 'NEREDE?', '#a0784a', belir(t, 24.7), -3, 1.0); }),

  // S7 — gün batımı yolu: "Durmayacaktır. İnsan gider. Dünya metaı da gider."
  cekim(26.5, 31.3, KD(540, 1150, 1000, 0.95, 0.03), function (ctx, t) {
    yolManzara(ctx, t, 0.55, 0);
    hazineSandigi(ctx, 260, YOL.zemin + 20, 0.8, 1 - gecis(t, 29.3, 30.9));
    const yur = aralik(t, 27.0, 29.6);
    if (yur < 1) {
      const p = kisi(kar(520, 1260, yur), YOL.zemin, 95, t, 0.2);
      Object.assign(p, { goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0 }, don: 0.3 });
      if (yur > 0) yuru(p, t, 0.9, 0.6);
      kciz(ctx, 'zengin', p, t);
    }
  }, function (ctx, t) { rozet(ctx, 540, 380, 'GEÇİCİ', '#8a6a5a', belir(t, 29.4), -3, 1.0); }),

  // S8 — sakin oda, rahle üstünde açık Mushaf: "Rabbü'l-âlemîn, Kur'ân-ı Azîmüşşân'da buyurur ki: Dünyadan nasibini unutma."
  cekim(31.3, 37.5, KD(540, 1150, 1000, 0.95, 0.05), function (ctx, t) {
    rahleOda(ctx, t);
    rahle(ctx, 540, 1300, 1.5);
    isikZerre(ctx, t, 320, 760, 900, 1500, 1);
  }, function (ctx, t) { kart(ctx, 540, 330, 680, 180, '#2e6a4e', 'NASİBİNİ UNUTMA', 'dünyadan', belir(t, 35.5), -2); }),

  // S9 — dünya ve terazi: "Dünya imtihan sahasıdır insanoğlu için."
  cekim(37.5, 40.9, KD(540, 1000, 960, 0.95, 0.04), function (ctx, t) {
    const g = ctx.createLinearGradient(0, -400, 0, 2000); g.addColorStop(0, '#2e3e66'); g.addColorStop(1, '#6a7aa6');
    ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3400);
    const r = rastgele(5); for (let k = 0; k < 40; k++) { const x = -300 + r() * 1700, y = -300 + r() * 1700, a = 0.4 + 0.4 * Math.sin(t * 0.7 + k); ctx.fillStyle = `rgba(255,250,230,${a})`; ctx.beginPath(); ctx.arc(x, y, 3 + r() * 3, 0, Math.PI * 2); ctx.fill(); }
    dunyaTopu(ctx, 540, 1250, 330, t);
    terazi(ctx, 540, 560, 1.0, 0.12 * Math.cos((t - 37.5) * 1.6) * Math.exp(-(t - 37.5) * 0.6), 1);
  }, function (ctx, t) { rozet(ctx, 540, 330, 'İMTİHAN', '#3a6a9a', belir(t, 38.5), -3, 1.0); }),

  // S10 — yolculuk: "Rabbü'l-âlemîn o insanoğlunu o imtihan sahasına sokar, ama insan bilir ki o imtihan sahasında durmayacaktır."
  cekim(40.9, 50.6, KD(540, 1150, 1000, 0.95, 0.04), function (ctx, t) {
    yolManzara(ctx, t, kar(0.05, 0.8, aralik(t, 40.9, 50.6)), gecis(t, 43.5, 45.5));
    const yur = aralik(t, 41.2, 49.6);
    const p = kisi(kar(-40, 760, yur), YOL.zemin, 85, t, 0.4);
    Object.assign(p, { goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.2 }, don: 0.3 });
    if (yur > 0 && yur < 1) yuru(p, t, 0.85, 0.6);
    kciz(ctx, 'sade', p, t);
  }, function (ctx, t) { kumSaati(ctx, 900, 330, 0.9, aralik(t, 46.0, 50.6), belir(t, 46.0)); }),
];

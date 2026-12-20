// DÜĞÜN YEMEĞİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek ses: hoca. Ağzı kendi çekimlerinde konuşma boyunca oynar; damadın ağzı yalnız hocanın onun ağzından söylediği sözlerde oynar.
// Peygamber Efendimiz ve Hz. Safiye anılırken kimse çizilmez: yalnız Medine akşamı ve yer sofrası gösterilir.
const DAMAT_S = [[40.96, 44.2], [53.0, 56.96]];
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const yuzHareket = (p, t, k = 0.8) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
function sahne(a, b, kam, ciz, ek) {
  return { a, b, kam, dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.k = k; ciz.call(this, ctx, t); ctx.restore(); }, arayuz: ek || (() => { }) };
}
// ---------------------------------------------------------------- hoca masada: konuşurken eller sırayla anlatır (2,2 sn'lik jest döngüsü)
const JEST = [
  [[-1.5, 1.3], [1.5, 1.3], -25, 25, 'acik', 'acik'],
  [[-0.9, 2.5], [1.3, 0.4], 0, 40, 'yumruk', 'isaret'],
  [[-1.4, 1.0], [0.9, 2.5], -40, 0, 'acik', 'yumruk'],
  [[-0.5, 1.9], [0.5, 1.9], -10, 10, 'acik', 'acik'],
];
function hocaCiz(ctx, t, o = {}) {
  hocaOdasi(ctx, t);
  const p = oturan(540, MASA.oturak, 112, t, 0);
  Object.assign(p, { agiz: sesAgiz(t, 1.1), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.35, kiz: 0 } });
  yuzHareket(p, t, 0.9);
  p.elA = [-0.9, 2.55]; p.elB = [0.9, 2.55]; p.elTipA = p.elTipB = 'yumruk';
  const n = Math.floor(t / 2.2), j = JEST[n % JEST.length], u = (t % 2.2) / 2.2;
  const g = Math.min(gecis(u, 0, 0.18), 1 - gecis(u, 0.82, 1));
  p.elA = karN(p.elA, j[0], g); p.elB = karN(p.elB, j[1], g); if (g > 0.5) { p.elAciA = derece(j[2]); p.elAciB = derece(j[3]); p.elTipA = j[4]; p.elTipB = j[5]; }
  if (o.ayar) o.ayar(p, t);
  insanCiz(ctx, KARAKTER.hoca, p, t); masaOn(ctx);
  this.hoca = p;
}
const hocaCekim = (a, b, kam, o, ek) => sahne(a, b, kam, function (ctx, t) { hocaCiz.call(this, ctx, t, o); }, ek);
const KAM_H = KD(540, 1150, 1000, 1.0, 0.03), KAM_HY = KD(540, 1060, 950, 1.32, 0.03);
const durgun = (p, ifade) => Object.assign(p, { agiz: { acik: 0, gulum: 0.2 }, goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 } }, ifade || {});
const ter = (ctx, k, p, t, t0) => { const [x, y] = ekrana(k, kafaDunya(p, 0.95, -0.4)); damla(ctx, x, y + 26 * ((t * 0.8) % 1), 24 * k.z, '#8fd3f4', belir(t, t0)); };

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — "Evlenirken düğün yemeği vermek müstehaptır. Velime yemeği denir. Sünnettir yani."
  hocaCekim(0, 3.6, KAM_H, {}, (ctx, t) => { kart(ctx, 540, 250, 620, 150, '#6a2e3a', 'DÜĞÜN YEMEĞİ', null, belir(t, 0.15) * (1 - gecis(t, 1.7, 2.0)), -2); kart(ctx, 540, 250, 560, 150, '#2f7f8a', 'VELİME', null, belir(t, 1.9), 2); }),
  // S2 — köy düğünü: "Bir koyunla dahi olsa düğün yemeği ver diyor Efendimiz (s.a.v). Allah mübarek etsin."
  sahne(3.6, 9.35, KD(540, 1330, 1000, 1.0, 0.03), function (ctx, t) {
    dugunAvlu(ctx, t);
    [['misafir', 200, 0.4], ['teyze1', 420, 1.2], ['damat', 660, 2.1], ['gelin', 860, 2.8]].forEach(([ad, x, f]) => {
      const p = oturan(x, 1500, 86, t, f); durgun(p, { agiz: { acik: 0, gulum: 0.6 }, goz: { tip: 'acik', bak: [0.3, 0.4] } });
      p.elA = [-0.6, 2.2]; p.elB = [0.6, 2.2]; p.elTipA = p.elTipB = 'acik';
      if (ad === 'damat' || ad === 'gelin') p.goz = { tip: 'mutlu' };
      insanCiz(ctx, KARAKTER[ad], p, t);
    });
    sofra(ctx, 520, 1500, 900); kazan(ctx, 540, 1470, 0.9, t);
    koyun(ctx, kar(1400, 960, gecis(t, 5.0, 6.6)), 1620, 0.85, t, 1);
  }, (ctx, t) => rozet(ctx, 540, 380, 'BİR KOYUNLA DAHİ OLSA', '#5a7a4a', belir(t, 4.0), -2, 0.95)),
  // S3 — Medine akşamı (insansız): Hz. Safiye ile evlendiğinde misafirlere hurma ve kavrulmuş un ikram edilir
  sahne(9.35, 17.4, KD(540, 1350, 1000, 1.0, 0.04), function (ctx, t) {
    medineAksam(ctx, t);
    yerSofrasi(ctx, 540, 1600, 1.2, belir(t, 14.1), belir(t, 15.0));
    for (let k = 0; k < 7; k++) isilti(ctx, 200 + k * 120, 1200 + (k % 3) * 90, 26, 0.6 * belir(t, 13.0) * (0.5 + 0.5 * Math.sin(t * 2 + k)));
  }, (ctx, t) => { rozet(ctx, 300, 520, 'HURMA', '#6a2e1e', belir(t, 14.2), -4, 0.95); rozet(ctx, 780, 600, 'KAVRULMUŞ UN', '#b8862e', belir(t, 15.0), 3, 0.95); }),
  // S4 — "Yani et verememiş. Buradan ne anlıyorsun? Efendimizin (s.a.v) geliri dalgalıdır."
  hocaCekim(17.4, 22.9, KAM_HY, {}, (ctx, t) => dalgaKart(ctx, 540, 330, 0.9, belir(t, 20.4), t)),
  // S5 — darlık / bolluk: "Müslümanlar darlıktayken darlıktadır, bolluktayken bolluktadır… misafire koyun… düğün yemeği verememiş."
  sahne(22.9, 31.45, KD(540, 960, 960, 1.0, 0.02), function (ctx, t) {
    ctx.fillStyle = '#efe4d0'; ctx.fillRect(-700, -700, W + 1400, 3200);
    ctx.fillStyle = '#e6d8c0'; for (let k = 0; k < 14; k++) ctx.fillRect(-700, k * 160 - 100, W + 1400, 70);
    const sol = t < 24.8 || t > 29.35 ? 1 : 0.35, sag = t > 24.8 && t < 29.35 ? 1 : 0.35;
    ikonKart(ctx, 290, 720, 1.25, sol, c => ikonTabak(c, false), 'DARLIK');
    ikonKart(ctx, 790, 720, 1.25, sag, c => ikonTabak(c, true), 'BOLLUK');
    ikonKart(ctx, 790, 1130, 0.8, belir(t, 27.5) * (t > 29.35 ? 0.35 : 1), ikonKoyun, 'MİSAFİRE');
    if (t > 30.4) yasakIsareti(ctx, 290, 720, 150, belir(t, 30.5));
  }, (ctx, t) => kart(ctx, 540, 300, 560, 140, '#2f7f8a', 'GELİR DALGALI', null, belir(t, 23.0), -2)),
  // S6 — "Bir tekellüf ederse ona zorlaştırılır. Zorluğa kaçmayacak. Paran yoksa bak, un vermiş Resulullah (s.a.v)."
  hocaCekim(31.45, 38.0, KAM_H, {}, (ctx, t) => ikonKart(ctx, 830, 420, 0.8, belir(t, 35.0), ikonUnCuvali, 'UN + HAMUR')),
  // S7 — "Simit dağıtmakla aynı şey bu. Et kesemiyorsun." (damat simit dağıtır)
  sahne(38.0, 40.45, KD(540, 1230, 1000, 1.0, 0.03), function (ctx, t) {
    dugunAvlu(ctx, t);
    const d = kisi(380, AVL.zemin, 96, t, 0.3); durgun(d, { agiz: { acik: 0, gulum: 0.8 }, goz: { tip: 'mutlu' } }); d.don = 0.3;
    d.elB = [1.6, 1.3]; d.elTipB = 'acik'; d.esyaB = eldeSimitTepsi; d.elA = [0.3, 1.5]; d.elTipA = 'acik'; insanCiz(ctx, KARAKTER.damat, d, t);
    const m = kisi(760, AVL.zemin, 92, t, 1.1); durgun(m, { agiz: { acik: 0, gulum: 0.7 }, goz: { tip: 'acik', bak: [-0.7, 0.2] } }); m.don = -0.3;
    if (t > 39.0) { kolProgrami(m, t, [[39.0, 40.45, [-1.6, 1.4], null, 0, null, 'yumruk']]); m.esyaA = eldeSimit; m.goz = { tip: 'mutlu' }; }
    insanCiz(ctx, KARAKTER.misafir, m, t);
  }, (ctx, t) => ikonKart(ctx, 540, 380, 0.75, belir(t, 38.3), ikonSimit, 'SİMİT')),
  // S8 — düğün salonu: damat "1 milyon lira düğün salonuna vereceğim. 2 milyon lirada şey yapayım…" · "Konu komşu kınamasın." · "Sadece et verse daha ucuza gelecek zaten."
  sahne(40.45, 47.5, KD(540, 1250, 1000, 1.0, 0.03), function (ctx, t) {
    dugunSalonu(ctx, t);
    const d = kisi(300, SLN.zemin, 100, t, 0.3); Object.assign(d, { agiz: agizL(t, DAMAT_S, { acik: 0, gulum: 0.4 }), goz: { tip: 'acik', bak: [0.6, 0] }, kas: { yuk: 0.5, kiz: 0 } }); d.don = 0.3;
    kolProgrami(d, t, [[41.0, 44.3, null, [1.8, 0.4], null, -30, null, 'acik']]);
    insanCiz(ctx, KARAKTER.damat, d, t);
    paraAkisi(ctx, t, 41.1, [d.x + 1.8 * d.R, d.y + 0.4 * d.R], [880, 900], 1 - gecis(t, 45.4, 45.8));
    if (t > 44.0) [['teyze1', 760, 0.6], ['teyze2', 960, 1.4]].forEach(([ad, x, f], i) => {
      const p = kisi(x, SLN.zemin, 92, t, f); durgun(p, { goz: { tip: 'yari', bak: [-0.8, 0] }, kas: { yuk: -0.3, kiz: 0.6 }, agiz: { acik: 0, gulum: -0.4 } }); p.don = -0.3;
      p.x += 300 * (1 - gecis(t, 44.0, 44.6)); p.elA = [-0.6, 2.0]; p.elB = [0.6, 2.0]; if (i === 0) { p.elA = [-0.55, 0.9]; p.elTipA = 'acik'; }
      insanCiz(ctx, KARAKTER[ad], p, t);
    });
  }, (ctx, t) => {
    rozet(ctx, 540, 330, '1.000.000 TL', '#d9534f', belir(t, 41.2) * (1 - gecis(t, 42.6, 42.9)), -3, 1.05);
    rozet(ctx, 540, 330, '2.000.000 TL', '#c0444e', belir(t, 42.8) * (1 - gecis(t, 45.3, 45.6)), 3, 1.15);
    ikonKart(ctx, 540, 400, 0.8, belir(t, 45.6), ikonEt, 'DAHA UCUZ');
  }),
  // S9 — kartela/belge: "Hani bir kartelayla evleniliyor bugün… Evlenebiliriz. Düğün salonunu zengin ettiğimiz için bu belgeyi kazandık."
  sahne(47.5, 57.15, KD(540, 1200, 1000, 1.0, 0.03), function (ctx, t) {
    dugunSalonu(ctx, t);
    const d = kisi(330, SLN.zemin, 100, t, 0.3), g = kisi(750, SLN.zemin, 92, t, 1.7);
    Object.assign(d, { agiz: agizL(t, DAMAT_S, { acik: 0, gulum: 0.7 }), goz: { tip: 'acik', bak: [0.2, 0] }, kas: { yuk: 0.5, kiz: 0 } });
    durgun(g, { agiz: { acik: 0, gulum: 0.8 }, goz: { tip: 'mutlu' } });
    const tut = gecis(t, 50.2, 50.8);
    d.elB = karN([1.05, 3.3], [1.9, 1.6], tut); d.elTipB = 'yumruk'; g.elA = karN([-1.05, 3.3], [-1.9, 1.6], tut); g.elTipA = 'yumruk';
    insanCiz(ctx, KARAKTER.damat, d, t); insanCiz(ctx, KARAKTER.gelin, g, t);
    belge(ctx, 540, 1310, 0.72, tut, -2);
  }, (ctx, t) => { konfeti(ctx, t, 53.0, 1 - gecis(t, 56.6, 57.1)); rozet(ctx, 540, 330, 'KARTELA', '#b8862e', belir(t, 48.8) * (1 - gecis(t, 50.0, 50.3)), -2, 1); }),
  // S10 — "Ee sonra düğün? Para yetmiyor. Paran yoksa simit dağıt. Efendimiz (s.a.v) yapmış. Daha faziletlisi değilsin."
  hocaCekim(57.15, 63.5, KAM_HY, {}, (ctx, t) => ikonKart(ctx, 840, 380, 0.75, belir(t, 59.9), ikonSimit, 'SİMİT DAĞIT')),
  // S11 — "Kastın Allah'a ise… nikâhı zorlaştıran adamda bir akıl nakısası vardır. Bu eksiktir yani."
  hocaCekim(63.5, 68.9, KAM_H, { ayar: p => { p.kas = { yuk: -0.1, kiz: 0.4 }; } }),
  // S12 — yokuş: "Yeni evlenecek iki tane adamın sırtına saçma sapan masraflar yükleyen adamın aklında nakısa vardır."
  sahne(68.9, 76.0, KD(540, 1250, 1000, 1.0, 0.03), function (ctx, t) {
    yokus(ctx, t);
    const kay = (t - 68.9) * 26;
    [['damat', 380, 1790 - kay * 0.55, 0.3], ['gelin', 680, 1680 - kay * 0.55, 1.7]].forEach(([ad, x, z, f], i) => {
      const p = kisi(x + kay, z, 92, t, f); yuru(p, t, 0.9, 1); p.egim = (p.egim || 0) + 8;
      durgun(p, { goz: { tip: 'yari', bak: [0.6, 0.3] }, kas: { yuk: 0.9, kiz: 0 }, agiz: { acik: 0.1, sekil: 'O', gulum: -0.4 } });
      p.elA = [-0.9, 0.2]; p.elB = [0.9, 0.2]; p.elTipA = p.elTipB = 'yumruk';
      const n = Math.min(4, 1 + Math.floor((t - 69.0) / 1.3)), yazi = ['SALON', 'TAKI', 'MASRAF', 'BORÇ'];
      for (let k = 0; k < n; k++) koli(ctx, p.x + (k % 2 ? 14 : -14) * (i ? -1 : 1), p.y - 0.4 * p.R - k * 105, 210 - k * 14, 100, yazi[(k + i) % 4], ['#c89a62', '#b8865a', '#d0a46a', '#c0905a'][k]);
      insanCiz(ctx, KARAKTER[ad], p, t);
      if (i === 0) this.d = p;
    });
  }, function (ctx, t) { ter(ctx, this.k, this.d, t, 71.0); rozet(ctx, 540, 330, 'SAÇMA SAPAN MASRAFLAR', '#d9534f', belir(t, 71.2), -2, 0.9); }),
  // S13 — "Bir kız babası olarak söylüyorum bunu."
  hocaCekim(76.0, 77.6, KAM_HY, { ayar: p => { p.elB = [0.5, 1.1]; p.elTipB = 'acik'; p.elAciB = 0; } }),
  // S14 — küçük ev, masa: "Çünkü yaptığın her borcun meşakkatini onlar çekecekler."
  sahne(77.6, 83.0, KD(540, 1200, 1000, 1.0, 0.03), function (ctx, t) {
    kucukEv(ctx, t);
    [['damat', 330, 0.3], ['gelin', 750, 1.7]].forEach(([ad, x, f], i) => {
      const p = oturan(x, EVM.masa + 60, 92, t, f); durgun(p, { goz: { tip: 'yari', bak: [i ? -0.5 : 0.5, 0.6] }, kas: { yuk: 0.9, kiz: 0 }, agiz: { acik: 0, gulum: -0.6 } });
      p.don = i ? -0.3 : 0.3; p.elA = [-0.7, 1.7]; p.elB = [0.7, 1.7]; p.elTipA = p.elTipB = 'acik'; p.basEgim = (i ? -1 : 1) * 6;
      insanCiz(ctx, KARAKTER[ad], p, t);
    });
    evMasa(ctx);
    faturalar(ctx, 540, EVM.masa - 16, 0.9, Math.min(8, 2 + Math.floor((t - 77.6) * 1.5)));
  }),
  // S15 — düğün gecesi: "200 tane adam tepişsin diye, 2 tane adamın sırtına 3 yıllık borç çıkaramazsın. Bir gece tepişsin diye."
  sahne(83.0, 88.5, KD(540, 1200, 1000, 1.0, 0.03), function (ctx, t) {
    dugunSalonu(ctx, t); dansKalabalik(ctx, t, SLN.zemin - 280, 1);
  }, (ctx, t) => {
    rozet(ctx, 540, 330, '200 KİŞİ, 1 GECE', '#6a2e3a', belir(t, 83.3) * (1 - gecis(t, 85.3, 85.6)), -2, 1.05);
    takvim(ctx, 540, 380, belir(t, 85.8), '3 YIL', '#d9534f', 'BORÇ', 3);
  }),
  // S16 — "Bu bir babalığa da yaraşmaz… Evladından gayrı kimi düşünüyorsun yani burada? Manyak mısın?"
  hocaCekim(88.5, 94.4, KAM_HY, { ayar: (p, t) => { if (t > 93.1) { p.elA = [-1.6, 1.0]; p.elB = [1.6, 1.0]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-35); p.elAciB = derece(35); p.kas = { yuk: 0.8, kiz: 0 }; } } }),
];

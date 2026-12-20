// YEŞİL PERİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı. Anlatıcının ağzı yalnız kendi sözlerinde, arkadaşınki yalnız kendi sözlerinde oynar; anlatımda ağızlar kapalı.
// Lastik adam reklamdaki karakter değildir: siyah lastiklerden, kendi tasarımımız.
const ANL_S = [[10.6, 11.7], [29.38, 30.25], [40.1, 42.75], [92.48, 96.6], [112.52, 116.5]];
const ARK_S = [[4.1, 5.0], [31.5, 38.15]];
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const yuzHareket = (p, t, k = 0.9) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
const eldeKadeh = d => (ctx, el, R) => kadeh(ctx, el[0], el[1] + 0.35 * R, R / 100, d);

// ---------------------------------------------------------------- gece masası
function anlMasa(t) {
  const p = oturan(DRT.adamX, DRT.oturak, 94, t, 0.4);
  Object.assign(p, { agiz: agizL(t, ANL_S, { acik: 0, gulum: 0.1 }), goz: { tip: 'acik', bak: [0.6, 0.2] }, kas: { yuk: 0.3, kiz: 0 }, don: 0.25 });
  yuzHareket(p, t); p.elB = [1.15, 2.3]; p.elA = [0.3, 2.5]; p.elTipA = p.elTipB = 'acik';
  return p;
}
function arkMasa(t) {
  const n = oturan(DRT.nesX, DRT.oturak, 94, t, 1.3);
  Object.assign(n, { agiz: agizL(t, ARK_S, { acik: 0, gulum: 0.4 }), goz: { tip: 'acik', bak: [-0.7, 0.1] }, kas: { yuk: 0.4, kiz: 0 }, don: -0.3 });
  n.elA = [-1.15, 2.3]; n.elTipA = 'acik';
  return n;
}
function masaCekim(a, b, kam, o, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); masaOdasi(ctx, t); sarkanLamba(ctx, t);
      const m = anlMasa(t), n = arkMasa(t), q = kisi(540, DRT.zemin, 86, t, 2.2);
      Object.assign(q, { agiz: { acik: 0, gulum: 0.5 }, goz: { tip: 'acik', bak: [-0.3, 0.4] }, kas: { yuk: 0.4, kiz: 0 } }); q.elA = [-0.6, 2.4]; q.elB = [0.6, 2.4];
      if (ayar) ayar(m, n, q, t);
      insanCiz(ctx, KARAKTER.arkadas2, q, t);
      insanCiz(ctx, KARAKTER.anlatici, m, t); insanCiz(ctx, KARAKTER.arkadas, n, t);
      periMasa(ctx, t, o.masa ? o.masa(t) : {});
      ctx.restore(); this.k = k; this.m = m; this.n = n; this.q = q;
    },
    arayuz: ek || (() => { }),
  };
}
const ekranCekim = (a, b, kam, ciz) => ({ a, b, kam, dunya(ctx, t, L, u) { ctx.save(); kamera(ctx, this.kam(u)); ciz(ctx, t); ctx.restore(); }, arayuz() { } });

// ---------------------------------------------------------------- yatakhane
const YAT_R = 62;
function yatanPoz(t) {
  const p = kisi(170, 0, YAT_R, t, 0.4); p.y = YTK.alt - 40 - 1.0 * YAT_R; p.egim = -90;
  Object.assign(p, { agiz: agizL(t, ANL_S, { acik: 0, gulum: 0 }), goz: { tip: 'acik', bak: [0, -0.5] }, kas: { yuk: 0.3, kiz: 0 } });
  p.elA = [-0.6, 2.2]; p.elB = [0.6, 2.2]; p.basEgim = 0;
  return p;
}
function battaniye(ctx) { ctx.beginPath(); ctx.roundRect(180, YTK.alt - 150, 370, 120, 40); boya(ctx, '#8a5a8a', KONTUR, 6); ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 8; for (const x of [260, 360, 460]) { ctx.beginPath(); ctx.moveTo(x, YTK.alt - 140); ctx.lineTo(x, YTK.alt - 40); ctx.stroke(); } }
// o = {kapi(t), adam(t) → {x, kol, kiz, yuruF, alfa}, saat, sabah, otur}
function odaCekim(a, b, kam, o, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      yatakhane(ctx, t, o.kapi ? o.kapi(t) : 0, o.sabah || 0);
      const la = o.adam ? o.adam(t) : null;
      if (la && la.alfa > 0.01) { ctx.save(); ctx.globalAlpha = la.alfa; lastikAdam(ctx, la.x, YTK.zemin, 0.92, t, la); ctx.restore(); }
      let m;
      if (o.otur) { m = oturan(300, YTK.alt - 30, YAT_R, t, 0.4); Object.assign(m, { agiz: agizL(t, ANL_S, { acik: 0, gulum: 0 }), goz: { tip: 'acik', bak: [0.3, 0.1] }, kas: { yuk: 0.3, kiz: 0 } }); yuzHareket(m, t); }
      else m = yatanPoz(t);
      if (ayar) ayar(m, t);
      insanCiz(ctx, KARAKTER.anlatici, m, t);
      if (!o.otur) battaniye(ctx);
      ranzaOn(ctx);
      ctx.save(); ctx.translate(640, YTK.zemin); ctx.scale(0.8, 0.8); ctx.translate(-640, -YTK.zemin); komodin(ctx, 640, t, o.saat || 0.05); ctx.restore();
      ctx.restore(); this.k = k; this.m = m;
    },
    arayuz: ek || (() => { }),
  };
}
const yuzYatan = (k, m) => ekrana(k, kafaDunya(m, 0, 0));
// fırlatma: lastik adamın sağ elinden ranza aralığına
const firlat = (ctx, k, t, liste) => { for (const t0 of liste) { const [x0, y0] = ekrana(k, [1010, 1100]), [x1, y1] = ekrana(k, [180, 1260]); ucanLastik(ctx, x0, y0, x1, y1, t, t0, 1.0, 1.0 * k.z, 1.6 * k.z); } };
const kolAni = (t, liste) => Math.max(0, ...liste.map(t0 => Math.sin(Math.PI * sinirla((t - t0 + 0.35) / 0.5))));

// ---------------------------------------------------------------- çekimler
const G = [4.1, 8.6, 11.7, 16.0, 24.26, 28.0, 31.5, 38.2, 42.8, 50.0, 55.0, 63.5, 72.0, 80.5, 89.4, 99.0, 104.3, 109.4, 117.1];
const F1 = [76.6, 77.7, 81.3, 82.3, 83.4], F2 = [84.6, 85.6, 86.6, 87.6, 88.6], F3 = [106.6, 107.4, 108.2, 108.9];
const CEKIMLER = [
  // S1 — "Absent. Yeşil peri. %89 muydu, %92 miydi…" (şişe yakın plan)
  masaCekim(0, G[0], KD(540, 1200, 1060, 1.9, 0.04), { masa: () => ({ kadeh: [0, 0] }) }, null, (ctx, t) => kart(ctx, 540, 250, 620, 150, '#5a9a3a', 'YEŞİL PERİ', null, belir(t, 0.15), -2)),
  // S2 — arkadaş: "Bunu alıp içelim." · "İnternette yazıyordu…"
  masaCekim(G[0], G[1], KD(540, 1080, 980, 1.0, 0.03), { masa: () => ({ kadeh: [0, 0] }) }, (m, n, q, t) => {
    kolProgrami(n, t, [[4.1, 5.2, [-1.7, 1.1], null, -60, null, 'isaret']]);
    if (t > 5.2) { m.elB = [0.9, 1.2]; m.elTipB = 'yumruk'; m.esyaB = cepTel; m.goz = { tip: 'acik', bak: [0.4, 0.6] }; }
  }),
  // S3 — haber: "Kulaklarını kesmiş, sokakta koşmuş." · "Dedim ki: Oğlum bak, bu içilmez."
  ekranCekim(G[1], G[2], KD(540, 960, 960, 1.0, 0.04), haberTel),
  // S4 — "O zamanın parasıyla 400 milyona falan aldık. Çok büyük para yani."
  masaCekim(G[2], G[3], KD(560, 1180, 1000, 1.45, 0.03), { masa: t => ({ kadeh: [0, 0], para: belir(t, 13.5) }) }, (m, n, q, t) => {
    kolProgrami(n, t, [[13.4, 15.9, [-1.6, 1.6], null, 0, null, 'acik']]); m.goz = { tip: 'genis', bak: [0.6, 0.5] };
  }, (ctx, t) => kart(ctx, 540, 300, 640, 170, '#3e7a3e', '400 MİLYON', 'o zamanın parasıyla', belir(t, 13.6), -2)),
  // S5 — hazırlık: su bardağı, kaşıkta şeker; döküyor, yakıyor, yeşil alev
  ekranCekim(G[3], G[4], KD(540, 960, 960, 1.0, 0.05), (ctx, t) => hazirlik(ctx, t, 20.6, 22.5)),
  // S6 — "Attım bir tane. İçki belli ediyor kendini, buradan aşağı giderken."
  masaCekim(G[4], G[5], KD(330, 1100, 1060, 1.6, 0.03), { masa: () => ({ kadeh: [null, 0.8] }) }, (m, n, q, t) => {
    kolProgrami(m, t, [[24.3, 25.6, null, [0.35, -0.6], null, 0, null, 'yumruk']]); if (t < 25.4) m.esyaB = eldeKadeh(1 - aralik(t, 24.7, 25.2));
    if (t > 25.6) { kolProgrami(m, t, [[25.6, 28.0, [-0.2, 0.9], null, 90, null, 'acik']]); m.goz = { tip: 'kapali' }; m.kas = { yuk: 0.6, kiz: 0 }; m.agiz = { acik: 0, gulum: -0.4 }; }
  }, function (ctx, t) {
    const a = aralik(t, 26.0, 27.9); if (a <= 0) return;
    const [x0, y0] = ekrana(this.k, kafaDunya(this.m, 0, 0.6)), y1 = y0 + 520 * a;
    ctx.save(); ctx.strokeStyle = 'rgba(255,120,60,0.7)'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0 + 40); ctx.lineTo(x0, y1); ctx.stroke(); ctx.restore();
  }),
  // S7 — "Yaptılar bir tane daha. Dedim ki bunu içmeyeceğim, ama öyle bir anlattılar ki…"
  masaCekim(G[5], G[6], KD(540, 1080, 980, 1.05, 0.03), { masa: () => ({ kadeh: [1, 0.8] }) }, (m, n, q, t) => {
    kolProgrami(m, t, [[29.3, 30.3, null, [1.5, 0.6], null, 30, null, 'acik']]); kolProgrami(n, t, [[28.1, 29.2, [-1.6, 1.6], null, 0, null, 'acik']]);
  }),
  // S8 — arkadaş anlatır: "Bunu içince yeşil peri geliyor odaya…" (düşünce bulutunda peri)
  masaCekim(G[6], G[7], KD(640, 1060, 1000, 1.2, 0.03), { masa: () => ({ kadeh: [1, 0.8] }) }, (m, n, q, t) => {
    kolProgrami(n, t, [[31.6, 38.1, [-1.5, 0.6], null, -40, null, 'acik']]); n.goz = { tip: 'yari', bak: [-0.7, -0.2] }; n.agiz.gulum = 0.7;
    m.goz = { tip: 'acik', bak: [0.7, -0.4] }; m.agiz.gulum = 0.5;
  }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.m, 0.2, -1.3));
    dusunceBulutu(ctx, x + 160, y - 280, 420, 330, [x + 20, y], belir(t, 32.6), c => yesilPeri(c, 0, 0, 1.5, t));
  }),
  // S9 — "Ben ikinciyi attım. Dedim ki: Ben bunu içmem. Bu kötü edecek adam."
  masaCekim(G[7], G[8], KD(330, 1100, 1060, 1.6, 0.03), { masa: () => ({ kadeh: [null, 0.8] }) }, (m, n, q, t) => {
    kolProgrami(m, t, [[38.3, 39.7, null, [0.35, -0.6], null, 0, null, 'yumruk']]); if (t < 39.5) m.esyaB = eldeKadeh(1 - aralik(t, 38.9, 39.4));
    if (t > 40.0) { kolProgrami(m, t, [[40.0, 42.8, [-1.3, 0.8], [1.3, 0.8], -20, 20, 'acik', 'acik']]); m.goz = { tip: 'yari', bak: [0.2, 0.1] }; m.kas = { yuk: 0.6, kiz: 0 }; }
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.m, 0, -1.2)); basDonme(ctx, x, y, 0.8 * this.k.z, t, belir(t, 39.8) * 0.85); }),
  // S10 — "Odanın kapısından giriyorsun, sol tarafta çift katlı ranza var. Alt katına uzandım, bekliyorum."
  odaCekim(G[8], G[9], KD(540, 1190, 980, 0.98, 0.03), {}, (m, t) => { m.goz = { tip: t > 49.0 ? 'acik' : 'yari', bak: [0.5, 0] }; }),
  // S11 — "Allah'ım, bayılmış mıyım, halüsinasyon mu görmüşüm…"
  odaCekim(G[9], G[10], KD(230, 1280, 1000, 1.80, 0.03), {}, (m, t) => { m.goz = { tip: 'genis', bak: [0.4, -0.2] }; m.kas = { yuk: 0.8, kiz: 0 }; }, function (ctx, t) {
    const [x, y] = yuzYatan(this.k, this.m); basDonme(ctx, x, y - 170, 0.9, t, belir(t, 51.0) * 0.8);
  }),
  // S12 — "Kanka, o kapı böyle birden açıldı. Hiç ses yok… Bekliyorum, yeşil peri gelecek diye."
  odaCekim(G[10], G[11], KD(560, 1190, 980, 1.01, 0.03), { kapi: t => yumusak(aralik(t, 56.0, 57.0)) }, (m, t) => { m.goz = { tip: 'genis', bak: [0.8, -0.2] }; m.kas = { yuk: 0.8, kiz: 0 }; }),
  // S13 — "Önceden şu lastik adamı var, beyaz, boğum boğum." Kanka içeriye bir girdi! (kendi tasarımımız: siyah lastikler)
  odaCekim(G[11], G[12], KD(700, 1290, 1000, 1.01, 0.03), { kapi: () => 1, adam: t => ({ x: kar(1250, 860, yumusak(aralik(t, 68.9, 70.8))), kiz: 1, yuruF: t > 68.9 && t < 70.8, alfa: 1 }) }, (m, t) => {
    korku(m, t, [0.9, 0]); m.basEgim = 0;
  }, (ctx, t) => rozet(ctx, 540, 300, 'LASTİK ADAM', '#2e2e34', belir(t, 66.8) * (1 - gecis(t, 71.0, 71.6)), -3, 1.0)),
  // S14 — "Lastikleri kollarına dolamış… Ranzanın iki katı arasından lastikleri fırlatıyor."
  odaCekim(G[12], G[13], KD(560, 1220, 990, 1.01, 0.03), { kapi: () => 1, adam: t => ({ x: 860, kol: kolAni(t, F1), kiz: 1, alfa: 1 }) }, (m, t) => { korku(m, t, [0.9, 0]); m.basEgim = 0; }, function (ctx, t) { firlat(ctx, this.k, t, F1); }),
  // S15 — "Ya var ya, saatlerce…" (saat hızla döner, lastikler uçuşur)
  odaCekim(G[13], G[14], KD(560, 1220, 990, 1.01, 0.03), { kapi: () => 1, saat: 0.6, adam: t => ({ x: 860, kol: kolAni(t, F2), kiz: 1, alfa: 1 }) }, (m, t) => { korku(m, t, [0.9, 0]); m.basEgim = 0; }, function (ctx, t) { firlat(ctx, this.k, t, F2); }),
  // S16 — "Saatlerce savaştım. Bağırıyorum: Git artık! Lanet olsun sana! Sen nasıl bir şeysin?" · "Kibar konuşuyorum, gitmiyor."
  odaCekim(G[14], G[15], KD(560, 1190, 990, 1.06, 0.03), { kapi: () => 1, saat: 0.3, otur: true, adam: t => ({ x: 860, kol: 0, kiz: 1, alfa: 1 }) }, (m, t) => {
    m.kas = { yuk: -0.4, kiz: 1 }; m.goz = { tip: 'acik', bak: [0.9, 0] }; m.don = 0.3;
    kolProgrami(m, t, [[92.4, 96.6, null, [1.6, 0.2], null, 60, null, 'isaret'], [96.8, 99.0, [-1.3, 0.8], [1.3, 0.8], -20, 20, 'acik', 'acik']]);
    if (t > 96.8) { m.kas = { yuk: 0.6, kiz: 0 }; m.agiz = { acik: 0, gulum: 0.3 }; }
  }),
  // S17 — "Dışarı çıkıyor, kapı kapanıyor. Aradan 5-10 dakika geçiyor."
  odaCekim(G[15], G[16], KD(600, 1190, 990, 1.06, 0.03), { kapi: t => 1 - yumusak(aralik(t, 100.0, 100.9)), saat: 0.4, otur: true, adam: t => ({ x: kar(860, 1250, yumusak(aralik(t, 99.1, 100.2))), kiz: 1, yuruF: t < 100.2, alfa: 1 - aralik(t, 99.9, 100.3) }) }, (m, t) => {
    m.goz = { tip: 'acik', bak: [0.9, 0] }; m.kas = { yuk: 0.6, kiz: 0 }; m.agiz = { acik: 0, gulum: 0.4 * aralik(t, 100.6, 101.4) };
  }),
  // S18 — "Kapıya bir tekme vuruyor, geliyor yine içeri, sinirli sinirli lastikleri fırlatıyor."
  odaCekim(G[16], G[17], KD(560, 1220, 990, 1.01, 0.03), { kapi: t => yumusak(aralik(t, 104.9, 105.4)), adam: t => ({ x: kar(1150, 860, yumusak(aralik(t, 105.3, 106.3))), kol: kolAni(t, F3), kiz: 1, yuruF: t < 106.3, alfa: 1 }) }, (m, t) => { korku(m, t, [0.9, 0]); m.basEgim = 0; }, function (ctx, t) { firlat(ctx, this.k, t, F3); }),
  // S19 — sabah: "Bir uyandım. Kendime geldim. Dedim ki: *** Bir daha böyle içki içirmeyin bana!"
  odaCekim(G[17], G[18], KD(400, 1190, 1000, 1.33, 0.03), { otur: true, sabah: 1 }, (m, t) => {
    const uyan = yumusak(aralik(t, 109.6, 110.6)); m.goz = { tip: uyan > 0.5 ? 'acik' : 'kapali', bak: [0.2, 0] };
    if (t > 112.4) { m.kas = { yuk: -0.4, kiz: 1 }; kolProgrami(m, t, [[112.5, 116.6, [-1.3, 0.8], [1.3, 0.8], -20, 20, 'yumruk', 'yumruk']]); }
  }),
  // S20 — "Öyle bir anım oldu. Yeşil periye falan gelirsen, sakın getirme!" (yeşil şişenin üstünde yasak işareti)
  masaCekim(G[18], 121.8, KD(540, 1150, 1020, 1.3, 0.03), { masa: () => ({ kadeh: [0, 0] }) }, (m, n, q, t) => {
    m.goz = { tip: 'acik', bak: [0.3, 0.05] }; m.agiz.gulum = 0.3;
    kolProgrami(m, t, [[119.4, 121.8, null, [1.6, 0.3], null, 60, null, 'isaret']]);
  }, function (ctx, t) { const [x, y] = ekrana(this.k, [540, DRT.masa - 110]); yasakIsareti(ctx, x, y, 140 * this.k.z / 1.3, belir(t, 120.6)); }),
];
